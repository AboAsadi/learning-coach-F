'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),fsp=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const T=require('../src/telemetry-state-store.cjs'),O=require('../src/operational-sqlite.cjs');
const R=require('../tools/export-telemetry-offline.cjs');
const vault='synthetic-vault',session='synthetic-session';
async function fixture(work){
 const tmp=await fsp.mkdtemp(path.join(os.tmpdir(),'lc-offline-review-'));
 try{
  const root=fs.realpathSync(tmp),source=path.join(root,'source'),dir=path.join(source,'.transport-v4',session),file=path.join(dir,'state.json');
  fs.mkdirSync(dir,{recursive:true});
  const defaults={schema_version:'4.0.0',transport_version:4,session_id:session,participant_id:'synthetic',status:'open',next_chunk_id:1,chunks:[],bundle:null,metadata:null};
  const state=await T.read(file,defaults,vault),bytes=Buffer.from('synthetic-chunk');
  fs.mkdirSync(path.join(dir,'chunks'));fs.writeFileSync(path.join(dir,'chunks/00000001.pkt4.gz'),bytes);
  state.chunks=[{id:'00000001',file:'00000001.pkt4.gz',sha256:O.sha(bytes),bytes:bytes.length,first_q:1,last_q:1,acked:true}];state.next_chunk_id=2;await T.write(file,state,vault);
  const journal={version:1,session_id:session,groups:{forensic:[{q:1,sq:1}]}};
  await T.beginJournal(file,defaults,vault,journal);await T.finishJournal(file,defaults,vault,journal);
  fs.writeFileSync(path.join(source,'forensic-raw-'+session+'.jsonl'),'{"q":1,"sq":1}\n');
  await work({root,source,dir,file,defaults,state,journal});
 }finally{await fsp.rm(tmp,{recursive:true,force:true});}
}
const opts={skip:!O.runtime()};
test('offline review preserves latest post-migration ACK and source bytes, refuses overwrite',opts,()=>fixture(async({root,source,file,state})=>{
 const output=path.join(root,'review.json'),before=fs.readFileSync(T.dbFile(file)),marker=fs.readFileSync(file);
 const summary=R.writeCandidate(source,session,vault,output);
 assert.equal(summary.chunkCount,1);
 const result=JSON.parse(fs.readFileSync(output,'utf8'));
 assert.deepEqual(result.legacyState,state);assert.equal(result.legacyState.chunks[0].acked,true);
 assert.deepEqual(fs.readFileSync(T.dbFile(file)),before);assert.deepEqual(fs.readFileSync(file),marker);
 for(const suffix of ['-wal','-shm','-journal'])assert.equal(fs.existsSync(T.dbFile(file)+suffix),false);
 assert.throws(()=>R.writeCandidate(source,session,vault,output),/output_must_be_new/);
 assert.throws(()=>R.writeCandidate(source,session,vault,path.join(source,'new.json')),/output_must_be_new/);
 assert.throws(()=>R.extract(source,session,'other-vault'),/identity_mismatch/);
}));
test('offline review fails closed on tampered artifact, missing coverage or pending intent',opts,()=>fixture(async({root,source,dir,file,defaults})=>{
 const output=path.join(root,'review.json'),chunk=path.join(dir,'chunks/00000001.pkt4.gz');
 fs.writeFileSync(chunk,'tampered');assert.throws(()=>R.writeCandidate(source,session,vault,output),/artifact_checksum_mismatch/);assert.equal(fs.existsSync(output),false);
 fs.writeFileSync(chunk,'synthetic-chunk');const stream=path.join(source,'forensic-raw-'+session+'.jsonl');
 fs.unlinkSync(stream);assert.throws(()=>R.extract(source,session,vault),/canonical_batch_coverage_mismatch/);
 fs.writeFileSync(stream,'{"q":1,"sq":1}\n');
 await T.beginJournal(file,defaults,vault,{version:1,session_id:session,groups:{forensic:[{q:2,sq:2}]}});
 assert.throws(()=>R.extract(source,session,vault),/pending_sqlite_intent/);
 assert.equal(fs.existsSync(output),false);
}));
test('offline review refuses raw WAL, SQLite sidecars and compacted session',opts,()=>fixture(async({source,file,defaults})=>{
 const wal=path.join(source,'wal-'+session+'.json');fs.writeFileSync(wal,'{}');
 assert.throws(()=>R.extract(source,session,vault),/raw_journal_present/);fs.unlinkSync(wal);
 const side=T.dbFile(file)+'-wal';fs.writeFileSync(side,'x');
 assert.throws(()=>R.extract(source,session,vault),/sqlite_sidecars_present/);fs.unlinkSync(side);
 const state=await T.read(file,defaults,vault);state.local_storage={compacted:true};await T.write(file,state,vault);
 assert.throws(()=>R.extract(source,session,vault),/compacted_session/);
}));
