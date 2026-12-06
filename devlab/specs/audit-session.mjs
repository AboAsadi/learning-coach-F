// Read-only bounded-memory audit of disposable test data. No payload exported.
import {createReadStream} from 'node:fs';
import {lstat,readFile} from 'node:fs/promises';
import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import path from 'node:path';
const prefixes={forensic:'forensic-raw',research:'research-events',episodes:'research-episodes',checkpoints:'checkpoints',errors:'errors'};
const positive=n=>Number.isSafeInteger(n)&&n>0;
async function regular(p){try{const s=await lstat(p);if(!s.isFile()||s.isSymbolicLink())throw Error('unsafe_audit_file');return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}}
async function* records(file,gzip,stats,issues){
  if(!file)return;
  const source=createReadStream(file),input=gzip?createGunzip():source;
  if(gzip){source.on('error',e=>input.destroy(e));source.pipe(input);}
  const lines=createInterface({input,crlfDelay:Infinity});
  let q=0,sq=0;
  try{
    for await(const line of lines){
      if(!line.trim())continue;stats.rows++;
      let r;try{r=JSON.parse(line);}catch(_){issues.malformed++;continue;}
      if(!r||!positive(r.q)||!positive(r.sq)||typeof r.e!=='string'){issues.malformed++;continue;}
      if(r.q<=q||r.sq<=sq)issues.stream_order++;
      q=Math.max(q,r.q);sq=Math.max(sq,r.sq);
      stats.events.set(r.e,(stats.events.get(r.e)||0)+1);
      yield {q:r.q,sq:r.sq,e:r.e,drop:r.e==='records_dropped'&&Number.isSafeInteger(r.x?.count)&&r.x.count>=0?r.x.count:0};
    }
  }finally{lines.close();input.destroy();source.destroy();}
}
export async function auditSession(logDir,sid,{allocatedBeforeStop=null,insertedChars=null}={}){
  if(typeof sid!=='string'||!/^[A-Za-z0-9._-]{1,240}$/.test(sid)||sid==='.'||sid==='..')throw Error('invalid_session_id');
  const mf=path.join(logDir,'session-'+sid+'.json');
  if(!await regular(mf))throw Error('session_manifest_missing');
  const manifest=JSON.parse(await readFile(mf,'utf8'));
  if(manifest.session_id!==sid)throw Error('session_manifest_mismatch');
  const issues={duplicates:0,malformed:0,stream_order:0,manifest_count_mismatches:0,unknown_manifest_counts:0,boundary_invalid:0};
  const boundaryPath=path.join(logDir,'quality-boundary-'+sid+'.json');
  const boundary=await regular(boundaryPath)?JSON.parse(await readFile(boundaryPath,'utf8')):null;
  const cursors=[];let highest=0,unique=0,gaps=0,drops=0,pointers=0,editorUpdates=0;
  try{
    for(const [name,prefix] of Object.entries(prefixes)){
      const plain=path.join(logDir,prefix+'-'+sid+'.jsonl'),gz=plain+'.gz';
      const hasPlain=await regular(plain),hasGzip=name==='forensic'&&await regular(gz);
      if(hasPlain&&hasGzip)throw Error('ambiguous_canonical_stream');
      const stats={rows:0,events:new Map()},it=records(hasPlain?plain:hasGzip?gz:null,hasGzip,stats,issues);
      const c={name,stats,it,row:null};cursors.push(c);c.row=(await it.next()).value??null;
    }
    for(;;){
      let next=null;
      for(const c of cursors)if(c.row&&(!next||c.row.q<next.row.q))next=c;
      if(!next)break;
      const r=next.row;
      if(r.q===highest)issues.duplicates++;
      else if(r.q<highest)issues.stream_order++;
      else{gaps+=r.q-highest-1;highest=r.q;unique++;
        if(next.name==='errors')drops+=r.drop;
        if(next.name==='forensic'&&r.e==='pointermove')pointers++;
        if(next.name==='forensic'&&r.e==='editor_update')editorUpdates++;
      }
      next.row=(await next.it.next()).value??null;
    }
  }finally{for(const c of cursors)await c.it.return?.();}
  for(const c of cursors){
    const expected=manifest.event_counts?.[c.name];
    if(!expected||typeof expected!=='object'||Array.isArray(expected)||!Object.values(expected).every(n=>Number.isSafeInteger(n)&&n>=0)){issues.unknown_manifest_counts++;continue;}
    if([...new Set([...Object.keys(expected),...c.stats.events.keys()])].some(e=>(expected[e]||0)!==(c.stats.events.get(e)||0)))issues.manifest_count_mismatches++;
  }
  const reliable=!issues.duplicates&&!issues.malformed&&!issues.stream_order;
  const observedMissing=reliable?gaps+Math.max(0,(positive(allocatedBeforeStop)?allocatedBeforeStop:0)-highest):null;
  let exactMissing=null,exactCompleteness=null,boundaryQ=null;
  if(boundary){
    const valid=boundary.schema_version==='1.0.0'&&boundary.session_id===sid&&Number.isSafeInteger(boundary.generated_q)&&boundary.generated_q>=highest&&boundary.generated_sq&&Object.keys(prefixes).every(k=>Number.isSafeInteger(boundary.generated_sq[k])&&boundary.generated_sq[k]>=0)&&Object.keys(prefixes).reduce((s,k)=>s+boundary.generated_sq[k],0)===boundary.generated_q;
    if(!valid)issues.boundary_invalid++;
    else if(reliable&&manifest.status==='completed'){boundaryQ=boundary.generated_q;exactMissing=boundaryQ-unique;exactCompleteness=boundaryQ?unique/boundaryQ:null;}
  }
  const bad=manifest.status!=='completed'||Object.values(issues).some(Boolean)||observedMissing!==0||(exactMissing!==null&&exactMissing!==0)||drops>0||editorUpdates===0||pointers===0;
  return {status:bad?'incomplete':'observed_sequences_ok',observed_missing:observedMissing,highest_observed_q:highest,
    allocated_before_stop:allocatedBeforeStop,unique_records:reliable?unique:null,stream_counts:Object.fromEntries(cursors.map(c=>[c.name,c.stats.rows])),
    issues,reported_drops:drops,pointer_records:pointers,editor_updates:editorUpdates,inserted_chars_before_stop:insertedChars,
    manifest_status:manifest.status,boundary_generated_q:boundaryQ,exact_missing:exactMissing,exact_capture_completeness:exactCompleteness};
}
