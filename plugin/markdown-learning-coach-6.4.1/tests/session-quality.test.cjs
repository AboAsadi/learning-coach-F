'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const zlib=require('node:zlib');
const {auditStreams,auditDirectory,uploadQuality}=require('../src/session-quality.cjs');
const names=['forensic','research','episodes','checkpoints','errors'];
const sources=data=>Object.fromEntries(names.map(s=>[s,{present:true,rows:(async function*(){yield*(data[s]||[]);})()}]));
const manifest={session_id:'s1',status:'completed',event_counts:{forensic:{heartbeat:2},research:{x:1},episodes:{},checkpoints:{},errors:{records_dropped:1}},settings:{heartbeatSeconds:30},duration_ms:100000};
const boundary={schema_version:'1.0.0',session_id:'s1',generated_q:5,generated_sq:{forensic:3,research:1,episodes:0,checkpoints:0,errors:1}};
const data={forensic:[{q:1,sq:1,e:'heartbeat',t:30000},{q:4,sq:3,e:'heartbeat',t:90000}],research:[{q:2,sq:1,e:'x'}],errors:[{q:5,sq:1,e:'records_dropped',x:{count:1}}]};
test('interleaved streams, internal gap, cumulative drops',async()=>{
  const r=await auditStreams(sources(data),manifest,boundary);
  assert.equal(r.capture.missing_event_count,1);assert.equal(r.capture.completeness,.8);
  assert.equal(r.capture.reported_buffer_drops,1);assert.deepEqual(r.capture.observed_gap_examples,[[3,3]]);
  assert.equal(r.capture.streams.forensic.missing_records,1);assert.equal(r.status,'incomplete');
});
test('legacy and interrupted sessions never claim exact capture completeness',async()=>{
  for(const m of [manifest,{...manifest,status:'interrupted'}]){
    const r=await auditStreams(sources(data),m,m.status==='completed'?null:boundary);
    assert.equal(r.capture.completeness,null);assert.equal(r.capture.missing_event_count,null);
    assert.equal(r.capture.observed_sequence_gaps,1);
  }
});
test('duplicate global IDs and out-of-order IDs are not healthy',async()=>{
  const dup=await auditStreams(sources({...data,research:[{q:1,sq:1,e:'x'}]}),manifest,boundary);
  assert.equal(dup.capture.issues.duplicate_global_q,1);assert.equal(dup.status,'incomplete');
  const wrong=await auditStreams(sources({...data,forensic:[...data.forensic].reverse()}),manifest,boundary);
  assert.equal(wrong.capture.completeness,null);assert.equal(wrong.status,'incomplete');
});
test('trailing allocated IDs and corrupt rows',async()=>{
  const b={...boundary,generated_q:6,generated_sq:{...boundary.generated_sq,research:2}};
  const r=await auditStreams(sources(data),manifest,b);assert.equal(r.capture.missing_event_count,2);
  const bad=await auditStreams(sources({...data,research:[null]}),manifest,boundary);
  assert.equal(bad.capture.completeness,null);assert.equal(bad.capture.issues.malformed_records,1);
});
test('transport receipt is distinct from independently verified server rows',async()=>{
  const r=await auditStreams(sources(data),manifest,boundary);
  const state={session_id:'s1',status:'pending',session_closed:true,chunks:[{id:'a',event_count:2,acked:true}]};
  assert.equal(uploadQuality(r,state).transport_record_coverage,.5);
  const complete=uploadQuality(r,{...state,status:'uploaded',bundle:{acked:true,sha256:'a'.repeat(64)}});
  assert.equal(complete.transport_record_coverage,1);assert.equal(complete.server_independent_validation,null);
  assert.equal(r.capture.completeness,.8);
});
test('closed gzip canonical audit and compacted/absent data rejection',async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'lc-quality-'));
  try{
    await fs.writeFile(path.join(dir,'session-s1.json'),JSON.stringify(manifest));
    await fs.writeFile(path.join(dir,'quality-boundary-s1.json'),JSON.stringify(boundary));
    const lines=a=>a.map(x=>JSON.stringify(x)+'\n').join('');
    await fs.writeFile(path.join(dir,'forensic-raw-s1.jsonl.gz'),zlib.gzipSync(lines(data.forensic)));
    await fs.writeFile(path.join(dir,'research-events-s1.jsonl'),lines(data.research));
    await fs.writeFile(path.join(dir,'errors-s1.jsonl'),lines(data.errors));
    const r=await auditDirectory(dir,'s1');
    assert.equal(r.capture.missing_event_count,1);assert.match(r.capture.streams.forensic.sequence_sha256,/^[a-f0-9]{64}$/);
    await fs.rm(path.join(dir,'forensic-raw-s1.jsonl.gz'));await fs.rm(path.join(dir,'research-events-s1.jsonl'));await fs.rm(path.join(dir,'errors-s1.jsonl'));
    await assert.rejects(auditDirectory(dir,'s1'),/canonical_streams_unavailable/);
    await assert.rejects(auditDirectory(dir,'../s1'),/invalid_session_id/);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});


test('quality claim includes only sequence evidence and bounded diagnostics',async()=>{
  const {makeClaim}=require('../src/session-quality.cjs');
  const b={...boundary,clock_discontinuities:2,clock_sample_count:5,completed_exercises:4,assisted_exercises:1};
  const r=await auditStreams(sources(data),manifest,b,()=>require('node:crypto').createHash('sha256'));
  assert.equal(r.timing.clock_discontinuities,2);assert.equal(r.learning.assisted_exercise_rate,.25);
  const c=makeClaim(r,b);
  assert.equal(c.generated_q,5);assert.equal(c.streams.forensic.records,2);
  assert.match(c.streams.forensic.sequence_sha256,/^[a-f0-9]{64}$/);
  assert.equal(Object.hasOwn(c,'consent_version'),false);assert.equal(c.diagnostics.assisted_exercises,1);
  assert.equal(makeClaim(r,null),null);
});
test('all-dropped stream with expected zero is not a missing file',async()=>{
  const m={...manifest,event_counts:{forensic:{},research:{},episodes:{},checkpoints:{},errors:{records_dropped:1}}};
  const b={...boundary,generated_q:2,generated_sq:{forensic:1,research:0,episodes:0,checkpoints:0,errors:1}};
  const src=sources({errors:[{q:2,sq:1,e:'records_dropped',x:{count:1}}]});src.forensic.present=false;
  const r=await auditStreams(src,m,b);assert.equal(r.capture.missing_event_count,1);assert.equal(r.capture.issues.missing_stream_files,0);
});
