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

test('compacted review verifies exact indexed pack and bundle, rejects modified pack and reference mismatch',opts,()=>fixture(async({root,source,dir,file,defaults})=>{
 const state=await T.read(file,defaults,vault),c=state.chunks[0],member=fs.readFileSync(path.join(dir,'chunks',c.file));
 c.raw_bytes=member.length;c.event_count=1;
 const uvar=n=>{const out=[];while(n>=128){out.push(n%128+128);n=Math.floor(n/128);}out.push(n);return Buffer.from(out);};
 const identity=require('node:crypto').createHash('sha256').update(state.participant_id+'\0'+session+'\0pack').digest().subarray(0,16);
 const pack=Buffer.concat([Buffer.from('PKM4PK01'),uvar(1),identity,uvar(1),uvar(1),Buffer.from(c.sha256,'hex'),uvar(c.bytes),uvar(c.raw_bytes),uvar(c.event_count),uvar(1),uvar(1),member]);
 const bundle=Buffer.from('synthetic-bundle'),metadata=Buffer.from('synthetic-metadata'),id=O.sha('metadata identity');
 fs.writeFileSync(path.join(dir,'forensic-archive.pkm4pack'),pack);fs.writeFileSync(path.join(dir,'final-bundle.pkm4.gz'),bundle);
 const metaDir=path.join(source,'.transport-v4','_metadata');fs.mkdirSync(metaDir);fs.writeFileSync(path.join(metaDir,id+'.json.gz'),metadata);
 state.status='uploaded';state.session_closed=true;
 state.bundle={file:'final-bundle.pkm4.gz',bytes:bundle.length,sha256:O.sha(bundle),codec:'pkm-v4-bundle-bin1',acked:true};
 state.metadata={id,file:id+'.json.gz',bytes:metadata.length,sha256:O.sha(metadata),acked:true};
 state.local_storage={compacted:true,forensic_archive:{file:'forensic-archive.pkm4pack',sha256:O.sha(pack),bytes:pack.length,chunks:1,event_count:1,raw_bytes:c.raw_bytes,codec:'pkm-v4-pack1'},final_bundle:{file:state.bundle.file,sha256:state.bundle.sha256,bytes:state.bundle.bytes,codec:state.bundle.codec},metadata_ref:id};
 await T.write(file,state,vault);fs.writeFileSync(path.join(dir,'local-storage.json'),JSON.stringify(state.local_storage));
 fs.rmSync(path.join(dir,'chunks'),{recursive:true});fs.unlinkSync(path.join(source,'forensic-raw-'+session+'.jsonl'));
 const result=R.extract(source,session,vault,{compactedReview:true});
 assert.equal(result.kind,'compacted-archive-integrity-only-not-downgrade-authorization');assert.equal(result.artifacts.pack.members[0].sha256,c.sha256);
 const C=require('../tools/build-legacy-telemetry-copy.cjs'),out=path.join(root,'compacted-candidate');
 assert.throws(()=>C.build(source,vault,out),/compacted_session_requires_separate_archive_review/);
 assert.equal(fs.existsSync(out),false);
 const built=C.build(source,vault,out,{includeCompacted:true});
 assert.equal(built.compactedSessions,1);assert.equal(built.verifiedJournalDigests,0);
 const rel=path.relative(source,dir),legacy=path.join(out,'legacy-logRoot',rel),snapshot=path.join(out,'source-snapshot',rel);
 assert.deepEqual(JSON.parse(fs.readFileSync(path.join(legacy,'state.json'))),state);
 assert.equal(fs.existsSync(path.join(legacy,'state.sqlite3')),false);
 for(const name of ['forensic-archive.pkm4pack','final-bundle.pkm4.gz','local-storage.json']){
  assert.deepEqual(fs.readFileSync(path.join(legacy,name)),fs.readFileSync(path.join(dir,name)));
  assert.deepEqual(fs.readFileSync(path.join(snapshot,name)),fs.readFileSync(path.join(dir,name)));
 }
 assert.deepEqual(fs.readFileSync(path.join(snapshot,'state.sqlite3')),fs.readFileSync(path.join(dir,'state.sqlite3')));
 const info=JSON.parse(fs.readFileSync(path.join(out,'review.json')));
 assert.equal(info.sessions[0].mode,'compacted-archive-byte-preserved');
 assert.equal(info.sessions[0].verifiedJournalDigests,null);
 assert.equal(fs.existsSync(path.join(out,'legacy-logRoot','forensic-raw-'+session+'.jsonl')),false);

 fs.writeFileSync(path.join(dir,'forensic-archive.pkm4pack'),Buffer.concat([pack,Buffer.from('bad')]));
 assert.throws(()=>R.extract(source,session,vault,{compactedReview:true}),/pack_checksum_mismatch/);
 fs.writeFileSync(path.join(dir,'forensic-archive.pkm4pack'),pack);
 fs.writeFileSync(path.join(dir,'local-storage.json'),'{}');
 assert.throws(()=>R.extract(source,session,vault,{compactedReview:true}),/local_storage_manifest_mismatch/);
}));

test('exact journal verification detects changed payload with identical sequence and handles group order',opts,()=>fixture(async({source,file,defaults})=>{
 const stream=path.join(source,'forensic-raw-'+session+'.jsonl');
 const research=path.join(source,'research-events-'+session+'.jsonl');
 const journal={version:1,session_id:session,groups:{research:[{q:2,sq:1,x:{value:'synthetic'}}],forensic:[{q:3,sq:2,x:{value:'original'}}]}};
 await T.beginJournal(file,defaults,vault,journal);await T.finishJournal(file,defaults,vault,journal);
 fs.appendFileSync(stream,JSON.stringify(journal.groups.forensic[0])+'\n');
 fs.writeFileSync(research,JSON.stringify(journal.groups.research[0])+'\n');
 assert.equal(R.extract(source,session,vault,{verifyPayload:true}).verifiedJournalDigests,2);
 fs.writeFileSync(research,JSON.stringify({q:2,sq:1,x:{value:'changed'}})+'\n');
 assert.equal(R.extract(source,session,vault).verifiedJournalDigests,null);
 assert.throws(()=>R.extract(source,session,vault,{verifyPayload:true}),/journal_payload_digest_mismatch/);
}));

test('legacy-format sandbox retains exact source and current ACK while refusing payload mismatch',opts,()=>fixture(async({root,source,file,state})=>{
 const C=require('../tools/build-legacy-telemetry-copy.cjs'),out=path.join(root,'candidate');
 const before=fs.readFileSync(T.dbFile(file)),marker=fs.readFileSync(file);
 const result=C.build(source,vault,out);
 assert.equal(result.sessions,1);assert.equal(result.verifiedJournalDigests,1);
 assert.equal(result.sourceUnchanged,true);
 const rel=path.relative(source,file),legacyFile=path.join(out,'legacy-logRoot',rel),snapshotFile=path.join(out,'source-snapshot',rel);
 assert.deepEqual(JSON.parse(fs.readFileSync(legacyFile)),state);
 assert.equal(fs.existsSync(T.dbFile(legacyFile)),false);
 assert.deepEqual(fs.readFileSync(T.dbFile(snapshotFile)),before);
 assert.deepEqual(fs.readFileSync(snapshotFile),marker);
 assert.deepEqual(fs.readFileSync(T.dbFile(file)),before);
 assert.deepEqual(fs.readFileSync(file),marker);
 assert.ok(fs.existsSync(path.join(out,'COMPLETE')));
 assert.throws(()=>C.build(source,vault,out),/output_must_be_new/);
 fs.writeFileSync(path.join(source,'forensic-raw-'+session+'.jsonl'),'{"q":1,"sq":1,"x":"tampered"}\n');
 const bad=path.join(root,'bad');assert.throws(()=>C.build(source,vault,bad),/journal_payload_digest_mismatch/);assert.equal(fs.existsSync(bad),false);
}));
