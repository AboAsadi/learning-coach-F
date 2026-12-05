'use strict';
// Metadata-only audit; reads existing canonical streams without adding capture or changing wire formats.
const streams=["forensic","research","episodes","checkpoints","errors"];
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const positive=n=>natural(n)&&n>0;
const ratio=(n,d)=>positive(d)?n/d:null;
function validBoundary(b,id){return !!b&&b.schema_version==='1.0.0'&&b.session_id===id&&natural(b.generated_q)&&streams.every(s=>natural(b.generated_sq?.[s]))&&streams.reduce((n,s)=>n+b.generated_sq[s],0)===b.generated_q;}

async function auditStreams(sources,manifest,boundary=null,hashFactory=null){
  const closed=manifest.status==='completed';
  const exact=closed&&validBoundary(boundary,manifest.session_id);
  const per={};const cursors=[];let malformed=0,readErrors=0,orderErrors=0,duplicates=0,observed=0,lastQ=0,globalGaps=0,drops=0,invalidDropMarkers=0,heartbeatCount=0,lastHeartbeat=0,maxHeartbeatGap=0,heartbeatGaps=0,heartbeatUncovered=0;
  const gaps=[];const heartbeatPeriod=Number(manifest.settings?.heartbeatSeconds);
  const heartbeatLimit=Number.isFinite(heartbeatPeriod)&&heartbeatPeriod>0?Math.max(5,heartbeatPeriod)*2500:null;
  function gap(from,to){if(to<from)return;globalGaps+=to-from+1;if(gaps.length<32)gaps.push([from,to]);}
  function heartbeat(t){if(!Number.isFinite(t)||t<lastHeartbeat)return;const d=t-lastHeartbeat;maxHeartbeatGap=Math.max(maxHeartbeatGap,d);if(heartbeatLimit!==null&&d>heartbeatLimit){heartbeatGaps++;heartbeatUncovered+=Math.max(0,d-heartbeatLimit);}lastHeartbeat=t;}
  async function advance(c){
    c.row=null;
    try{
      for(;;){
        const {value:r,done}=await c.it.next();if(done)return;
        if(!r||!positive(r.q)||!positive(r.sq)||typeof r.e!=='string'){c.stats.malformed++;malformed++;continue;}
        if(r.q<=c.lastQ||r.sq<=c.lastSq){c.stats.order_errors++;orderErrors++;}
        if(r.sq>c.lastSq+1)c.stats.observed_sq_gaps+=r.sq-c.lastSq-1;
        if(r.sq>c.lastSq)c.lastSq=r.sq;
        c.lastQ=Math.max(c.lastQ,r.q);
        c.stats.max_sq=c.lastSq;c.stats.valid_records++;c.counts.set(r.e,(c.counts.get(r.e)||0)+1);
        c.hash?.update(String(r.q)+':'+String(r.sq)+'\n');
        c.row=r;return;
      }
    }catch(_){c.stats.read_error=true;readErrors++;}
  }
  try{
    for(const s of streams){
      const source=sources[s];const stats={present:source.present,valid_records:0,malformed:0,read_error:false,order_errors:0,observed_sq_gaps:0,max_sq:0,expected_records:null,count_mismatch:null,generated_records:exact?boundary.generated_sq[s]:null,missing_records:null,sequence_sha256:null};
      per[s]=stats;
      const c={name:s,stats,it:source.rows[Symbol.asyncIterator](),counts:new Map(),lastQ:0,lastSq:0,hash:hashFactory?hashFactory():null,row:null};cursors.push(c);await advance(c);
    }
    for(;;){
      let next=null;
      for(const c of cursors)if(c.row&&(!next||c.row.q<next.row.q))next=c;
      if(!next)break;
      const r=next.row;
      if(r.q===lastQ){duplicates++;}
      else if(r.q<lastQ){orderErrors++;}
      else{
        gap(lastQ+1,r.q-1);lastQ=r.q;observed++;
        if(next.name==='errors'&&r.e==='records_dropped'){
          if(natural(r.x?.count))drops+=r.x.count;else invalidDropMarkers++;
        }
        if(next.name==='forensic'&&r.e==='heartbeat'&&Number.isFinite(r.t)&&r.t>=0){heartbeat(r.t);heartbeatCount++;}
      }
      await advance(next);
    }
  }finally{for(const c of cursors)if(typeof c.it.return==='function')await c.it.return().catch(()=>{});}
  let countMismatches=0,unknownCounts=0,missingFiles=0;
  for(const c of cursors){
    const s=c.name,st=c.stats,expected=manifest.event_counts?.[s];
    if(expected&&typeof expected==='object'&&!Array.isArray(expected)&&Object.values(expected).every(natural)){
      st.expected_records=Object.values(expected).reduce((n,x)=>n+x,0);
      st.count_mismatch=[...new Set([...Object.keys(expected),...c.counts.keys()])].some(e=>(expected[e]||0)!==(c.counts.get(e)||0));
      if(st.count_mismatch)countMismatches++;
    }else unknownCounts++;
    if(!st.present&&st.expected_records!==0)missingFiles++;
    if(exact&&st.generated_records>=st.max_sq&&!st.malformed&&!st.read_error&&!st.order_errors)st.missing_records=st.observed_sq_gaps+st.generated_records-st.max_sq;
    st.sequence_sha256=c.hash?.digest('hex')??null;
  }
  if(exact&&boundary.generated_q>=lastQ)gap(lastQ+1,boundary.generated_q);
  const reliable=exact&&!malformed&&!readErrors&&!orderErrors&&!duplicates&&boundary.generated_q>=lastQ&&streams.every(s=>per[s].max_sq<=boundary.generated_sq[s]);
  const missing=reliable?globalGaps:null;
  const streamMissing=reliable?streams.reduce((n,s)=>n+per[s].missing_records,0):null;
  const consistent=reliable&&streamMissing===missing&&observed+missing===boundary.generated_q;
  const captureComplete=consistent?ratio(observed,boundary.generated_q):null;
  const totalDuration=Number.isFinite(manifest.duration_ms)&&manifest.duration_ms>=0?manifest.duration_ms:null;
  if(heartbeatCount&&totalDuration!==null)heartbeat(totalDuration);
  const issues={malformed_records:malformed,stream_read_errors:readErrors,sequence_order_errors:orderErrors,duplicate_global_q:duplicates,manifest_count_mismatches:countMismatches,unknown_manifest_stream_counts:unknownCounts,missing_stream_files:missingFiles,invalid_drop_markers:invalidDropMarkers,drop_gap_mismatch:consistent?drops!==missing:null};
  const knownBad=malformed||readErrors||orderErrors||duplicates||countMismatches||missingFiles||invalidDropMarkers||(consistent&&(missing>0||drops!==missing));
  return {quality_schema_version:'1.0.0',session_id:manifest.session_id,session_status:manifest.status,
    status:knownBad?'incomplete':!consistent||unknownCounts?'indeterminate':'verified_local_sequences',
    plugin_version:manifest.environment?.plugin_version??null,research_schema_version:manifest.schema_version??null,consent_version:null,
    capture:{basis:'allocated record IDs; not all real-world activity',boundary_verified:exact,generated_records:exact?boundary.generated_q:null,unique_persisted_records:observed,
      completeness:captureComplete,missing_event_count:consistent?missing:null,observed_sequence_gaps:globalGaps,observed_gap_examples:gaps,highest_observed_q:lastQ,
      reported_buffer_drops:drops,reported_drops_are_complete:consistent&&drops===missing,streams:per,issues},
    timing:{duration_ms:totalDuration,heartbeat_count:heartbeatCount,heartbeat_gap_threshold_ms:heartbeatLimit,heartbeat_gap_count:heartbeatCount&&heartbeatLimit!==null?heartbeatGaps:null,max_heartbeat_gap_ms:heartbeatCount?maxHeartbeatGap:null,
      heartbeat_excess_gap_ms:heartbeatCount&&heartbeatLimit!==null?heartbeatUncovered:null,unobserved_activity_ms:null,clock_discontinuities:exact&&natural(boundary.clock_discontinuities)?boundary.clock_discontinuities:null,clock_sample_count:exact&&natural(boundary.clock_sample_count)?boundary.clock_sample_count:null,wall_monotonic_delta_ms:exact&&Number.isFinite(boundary.wall_monotonic_delta_ms)?boundary.wall_monotonic_delta_ms:null},
    learning:{completed_exercises:exact&&natural(boundary.completed_exercises)?boundary.completed_exercises:null,assisted_exercises:exact&&natural(boundary.assisted_exercises)&&boundary.assisted_exercises<=boundary.completed_exercises?boundary.assisted_exercises:null,assisted_exercise_rate:exact&&natural(boundary.assisted_exercises)&&positive(boundary.completed_exercises)&&boundary.assisted_exercises<=boundary.completed_exercises?boundary.assisted_exercises/boundary.completed_exercises:null,definition:'completion transitions during this recorded session, assistance from existing exercise or hint state'},
    upload:{status:'unknown',server_independent_validation:null}};
}

function uploadQuality(report,state){
  const unavailable={status:'unknown',server_independent_validation:null,acknowledged_forensic_records:null,transport_record_coverage:null};
  if(!state||state.session_id!==report.session_id||!Array.isArray(state.chunks))return unavailable;
  const chunks=state.chunks;
  if(chunks.some(c=>!c||typeof c.id!=='string'&&!Number.isSafeInteger(c.id)||!natural(c.event_count))||new Set(chunks.map(c=>String(c.id))).size!==chunks.length)return {...unavailable,status:state.status??'unknown'};
  const total=chunks.reduce((n,c)=>n+c.event_count,0),acked=chunks.filter(c=>c.acked===true).reduce((n,c)=>n+c.event_count,0);
  const f=report.capture?.streams?.forensic?.valid_records;
  const semantic=streams.filter(s=>s!=='forensic').reduce((n,s)=>n+(report.capture?.streams?.[s]?.valid_records??0),0);
  const finalAck=state.status==='uploaded'&&state.session_closed===true&&state.bundle?.acked===true&&/^[a-f0-9]{64}$/.test(state.bundle?.sha256||'');
  const comparable=natural(f)&&total===f&&!report.capture?.issues?.stream_read_errors&&!report.capture?.issues?.malformed_records&&!report.capture?.issues?.missing_stream_files;
  return {status:state.status??'unknown',acknowledged_chunks:chunks.filter(c=>c.acked===true).length,expected_chunks:chunks.length,
    acknowledged_forensic_records:acked,staged_forensic_records:total,final_bundle_acknowledged:finalAck,final_bundle_sha256:finalAck?state.bundle.sha256:null,
    transport_record_coverage:comparable?ratio((finalAck?f:acked)+(finalAck?semantic:0),f+semantic):null,
    coverage_basis:'acknowledged chunk counts and final bundle receipt; not independent server record verification',
    server_independent_validation:null};
}

const fs=require('node:fs');
const fsp=require('node:fs/promises');
const path=require('node:path');
const zlib=require('node:zlib');
const crypto=require('node:crypto');
const readline=require('node:readline');
const prefixes={forensic:'forensic-raw',research:'research-events',episodes:'research-episodes',checkpoints:'checkpoints',errors:'errors'};
const safeId=id=>typeof id==='string'&&/^[A-Za-z0-9._-]{1,240}$/.test(id)&&id!=='.'&&id!=='..';
async function regular(filename){
  try{const st=await fsp.lstat(filename);if(!st.isFile()||st.isSymbolicLink())throw Error('unsafe_audit_input');return true;}
  catch(e){if(e.code==='ENOENT')return false;throw e;}
}
async function readJson(filename){
  if(!await regular(filename))return null;
  const st=await fsp.stat(filename);if(st.size>16*1024*1024)throw Error('audit_metadata_too_large');
  return JSON.parse(await fsp.readFile(filename,'utf8'));
}
async function* rows(filename,gzip){
  if(!filename)return;
  const file=fs.createReadStream(filename);
  const input=gzip?zlib.createGunzip():file;
  if(gzip){file.on('error',e=>input.destroy(e));file.pipe(input);}
  const lines=readline.createInterface({input,crlfDelay:Infinity});
  try{for await(const line of lines){if(!line.trim())continue;try{yield JSON.parse(line);}catch(_){yield null;}}}
  finally{lines.close();input.destroy();file.destroy();}
}
async function auditDirectory(dir,id){
  if(!safeId(id))throw Error('invalid_session_id');
  const manifest=await readJson(path.join(dir,'session-'+id+'.json'));
  if(!manifest||manifest.session_id!==id)throw Error('session_manifest_missing_or_mismatch');
  if(!['completed','interrupted'].includes(manifest.status))throw Error('session_not_closed');
  const boundary=await readJson(path.join(dir,'quality-boundary-'+id+'.json'));
  const sources={};
  for(const s of streams){
    const plain=path.join(dir,prefixes[s]+'-'+id+'.jsonl');
    const exists=await regular(plain);const gz=!exists&&s==='forensic'&&await regular(plain+'.gz');
    sources[s]={present:exists||gz,rows:rows(exists?plain:gz?plain+'.gz':null,gz)};
  }
  const compacted=await readJson(path.join(dir,'.transport-v4',id,'local-storage.json'));
  if(compacted?.compacted===true||(!Object.values(sources).some(s=>s.present)&&Object.values(manifest.event_counts||{}).some(g=>Object.values(g||{}).some(n=>n>0))))throw Error('canonical_streams_unavailable_use_retained_report_or_reconstruct');
  return auditStreams(sources,manifest,boundary,()=>crypto.createHash('sha256'));
}
// Claims contain only aggregate quality metadata and sequence hashes, never event payloads.
function makeClaim(report,boundary){
  if(!report||!validBoundary(boundary,report.session_id)||report.session_status!=='completed')return null;
  const c=report.capture;
  if(!c||!c.boundary_verified||!streams.every(s=>typeof c.streams?.[s]?.sequence_sha256==='string'&&/^[a-f0-9]{64}$/.test(c.streams[s].sequence_sha256))||c.issues?.stream_read_errors||c.issues?.malformed_records||c.issues?.sequence_order_errors||c.issues?.duplicate_global_q||c.issues?.manifest_count_mismatches||c.issues?.unknown_manifest_stream_counts||c.issues?.missing_stream_files||c.missing_event_count===null)return null;
  return {schema_version:'1.0.0',session_id:report.session_id,generated_q:boundary.generated_q,generated_sq:{...boundary.generated_sq},
    streams:Object.fromEntries(streams.map(s=>[s,{records:c.streams[s].valid_records,sequence_sha256:c.streams[s].sequence_sha256}])),
    reported_buffer_drops:c.reported_buffer_drops,
    diagnostics:{clock_discontinuities:report.timing.clock_discontinuities,clock_sample_count:report.timing.clock_sample_count,
      heartbeat_excess_gap_ms:report.timing.heartbeat_excess_gap_ms,completed_exercises:report.learning.completed_exercises,assisted_exercises:report.learning.assisted_exercises},
    consent_version:null};
}
module.exports={auditStreams,auditDirectory,uploadQuality,validBoundary,makeClaim};
