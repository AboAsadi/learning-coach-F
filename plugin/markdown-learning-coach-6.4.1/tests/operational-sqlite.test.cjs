'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs/promises'),nativeFs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const {spawn,spawnSync}=require('node:child_process'),{once}=require('node:events');
const O=require('../src/operational-sqlite.cjs'),T=require('../src/telemetry-state-store.cjs'),Q=require('../src/snapshot-queue.cjs');
const vault='synthetic-vault',session='synthetic-session',endpoint='https://example.test/v1/snapshots';
const defaults=()=>({schema_version:'4.0.0',transport_version:4,participant_id:'synthetic-participant',session_id:session,status:'open',session_closed:false,next_chunk_id:1,chunks:[],bundle:null,metadata:null,attempt_count:0,failure_count:0,next_retry_at_ms:0,blocked_reason:null,last_attempt_utc:null,uploaded_at_utc:null,last_error:null});
const chunk=(n,q=n)=>({id:String(n).padStart(8,'0'),file:String(n).padStart(8,'0')+'.pkt4.gz',sha256:O.sha('chunk-'+n),bytes:100,first_q:q,last_q:q,event_count:1,acked:false,codec:'pkm-v4-bin1'});
const sqlTest=(name,work)=>test(name,{skip:!O.runtime(),timeout:30000},async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'lc-operational-test-'));
  try{await work(dir);}finally{await fs.rm(dir,{recursive:true,force:true});}
});
const fileOf=dir=>path.join(dir,'state.json');
function inspect(file,work){const db=new (O.runtime())(T.dbFile(file));try{return work(db);}finally{db.close();}}
sqlTest('legacy transport state migrates without changing any metadata or payload',async dir=>{
  const file=fileOf(dir),old=defaults();old.chunks=[chunk(1)];old.next_chunk_id=2;old.chunks[0].acked=true;old.status='pending';
  const raw=JSON.stringify(old);await fs.writeFile(file,raw);
  const state=await T.read(file,defaults(),vault);
  assert.deepEqual(state,old);
  assert.equal(await fs.readFile(file+'.legacy-'+O.sha('present:'+raw),'utf8'),raw);
  assert.match(await fs.readFile(file,'utf8'),/^LC-SQLITE-TRANSPORT-V1/);
  assert.throws(()=>JSON.parse(nativeFs.readFileSync(file,'utf8'))); // old reader must fail closed
  assert.deepEqual(inspect(file,db=>db.prepare('SELECT id,acked FROM chunks').all().map(r=>[r.id,r.acked])),[['00000001',1]]);
  assert.equal(inspect(file,db=>db.prepare('PRAGMA integrity_check').get().integrity_check),'ok');
});
sqlTest('interrupted migration finishes only with unchanged source; missing database never recreates',async dir=>{
  const file=fileOf(dir),raw=JSON.stringify(defaults());await fs.writeFile(file,raw);
  await T.read(file,defaults(),vault);
  await fs.writeFile(file,raw); // crash window before marker
  const state=await T.read(file,defaults(),vault);state.status='pending';await T.write(file,state,vault);
  await fs.writeFile(file,raw);
  await assert.rejects(()=>T.read(file,defaults(),vault),/legacy_state_changed/);
  // A separate session demonstrates fail-closed DB loss with the marker still present.
  const other=path.join(dir,'other','state.json');await T.read(other,defaults(),vault);
  await fs.unlink(T.dbFile(other));
  await assert.rejects(()=>T.read(other,defaults(),vault),/database_missing/);
  await assert.rejects(()=>fs.stat(T.dbFile(other)),{code:'ENOENT'});
});
sqlTest('concurrent ACK and new chunk writes merge without stale overwrites; true conflicts fail',async dir=>{
  const file=fileOf(dir),initial=await T.read(file,defaults(),vault);
  initial.chunks=[chunk(1)];initial.next_chunk_id=2;await T.write(file,initial,vault);
  const sealing=await T.read(file,defaults(),vault),sending=await T.read(file,defaults(),vault);
  sealing.chunks.push(chunk(2));sealing.next_chunk_id=3;
  sending.chunks[0].acked=true;
  await T.write(file,sealing,vault);await T.write(file,sending,vault);
  const latest=await T.read(file,defaults(),vault);
  assert.equal(latest.chunks.length,2);assert.equal(latest.chunks[0].acked,true);assert.equal(latest.next_chunk_id,3);
  const a=await T.read(file,defaults(),vault),b=await T.read(file,defaults(),vault);
  a.status='pending';b.status='blocked';
  await T.write(file,a,vault);
  await assert.rejects(()=>T.write(file,b,vault),/concurrent_state_conflict/);
  const c=await T.read(file,defaults(),vault);c.chunks[0].sha256=O.sha('different');
  await assert.rejects(()=>T.write(file,c,vault),/chunk_identity_conflict/);
  assert.equal((await T.read(file,defaults(),vault)).status,'pending');
});
sqlTest('journal index stores only hashes and sequence ranges, and missing pending payload fails closed',async dir=>{
  const file=fileOf(dir),journal={version:1,session_id:session,groups:{forensic:[{q:1,sq:1,secret:'synthetic-payload-only'},{q:4,sq:3}],research:[{q:2,sq:1}]}};
  const digest=await T.beginJournal(file,defaults(),vault,journal);
  assert.equal(await T.beginJournal(file,defaults(),vault,journal),digest);
  await assert.rejects(()=>T.assertNoPending(file,defaults(),vault),/payload_missing/);
  await assert.rejects(()=>T.beginJournal(file,defaults(),vault,{...journal,groups:{forensic:[{q:9,sq:9}]}}),/journal_conflict/);
  assert.deepEqual(inspect(file,db=>db.prepare('SELECT stream,records,first_q,last_q,first_sq,last_sq FROM stream_batches ORDER BY stream').all().map(r=>Object.values(r))),[['forensic',2,1,4,1,3],['research',1,2,2,1,1]]);
  await T.finishJournal(file,defaults(),vault,journal);
  assert.equal(await T.assertNoPending(file,defaults(),vault),true);
  assert.equal((await fs.readFile(T.dbFile(file))).includes(Buffer.from('synthetic-payload-only')),false);
});
sqlTest('real process kill rolls back unfinished SQLite metadata transaction',async dir=>{
  const file=fileOf(dir);await T.read(file,defaults(),vault);
  const script="const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(process.argv[1]);db.exec('BEGIN IMMEDIATE');db.prepare('UPDATE session_state SET revision=99,body=?').run('{}');console.log('LOCKED');setInterval(()=>{},1000);";
  const child=spawn(process.execPath,['-e',script,T.dbFile(file)],{stdio:['ignore','pipe','pipe']});
  const exited=once(child,'exit');
  try{
    const [data]=await Promise.race([once(child.stdout,'data'),exited.then(()=>{throw Error('child exited');})]);
    assert.match(data.toString(),/LOCKED/);child.kill('SIGKILL');await exited;
    assert.deepEqual(await T.read(file,defaults(),vault),defaults());
    assert.equal(inspect(file,db=>db.prepare('PRAGMA integrity_check').get().integrity_check),'ok');
  }finally{if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited.catch(()=>{});}}
});
sqlTest('real resilience functions replay raw WAL exactly once across partial append',async dir=>{
  const v4=nativeFs.readFileSync(path.join(__dirname,'../src/92-telemetry-07-telemetry-transport-v4.js'),'utf8');
  const res=nativeFs.readFileSync(path.join(__dirname,'../src/93-telemetry-08-resilience.js'),'utf8');
  class Fake{
    constructor(){this.app={appId:vault};this.settings={participantId:'synthetic-participant'};this.sessionId=session;this.logRoot=dir;}
    v4FullPath(p){return p;}
    v4StatePath(){return path.join(dir,'state.json');}
    streamPath(stream){return path.join(dir,stream+'.jsonl');}
  }
  const sandbox={R_Telemetry:Fake,V4Telemetry:Fake,R_fs:nativeFs,R_path:path,V4_fs:nativeFs,Buffer,OperationalSqlite:O,TelemetryStateStore:T,V4_STATE_SCHEMA:'4.0.0',V4_TRANSPORT_VERSION:4,console};
  const v4part=v4.slice(v4.indexOf('V4Telemetry.prototype.v4DefaultState'),v4.indexOf('V4Telemetry.prototype.v4WithSpoolLock'));
  const resPart=res.slice(res.indexOf('R_Telemetry.prototype.rFull'),res.indexOf('// An unclean shutdown'));
  vm.runInNewContext(v4part+resPart,sandbox);
  const f=new Fake(),journal={version:1,session_id:session,groups:{forensic:[{q:1,sq:1,text:'synthetic-one'},{q:2,sq:2,text:'synthetic-two'}]}};
  await f.rAtomicJson(f.rJournal(),journal);
  await T.beginJournal(...f.rJournalIndexArgs(session),journal);
  await f.rAppendOnce('forensic',[journal.groups.forensic[0]],session);
  await fs.appendFile(f.streamPath('forensic'),'{bad-torn-line');
  assert.equal(await f.rReplayJournal(session),true);
  assert.equal(await f.rReplayJournal(session),false);
  const rows=(await fs.readFile(f.streamPath('forensic'),'utf8')).trim().split('\n').map(JSON.parse);
  assert.deepEqual(rows,journal.groups.forensic);
  assert.equal(await T.assertNoPending(...f.rJournalIndexArgs(session)),true);
});
sqlTest('snapshot receipt cache is identity-scoped, expires, retries persist, detects changed or missing files',async dir=>{
  const name='learning-coach-vault-test.jsonl.gz',filename=path.join(dir,name);
  await fs.writeFile(filename,'synthetic');
  let queue=await Q.open(dir,vault);
  try{
    await queue.reconcile([{name,filename},{name:'learning-coach-recovery-all-private.jsonl.gz',filename:path.join(dir,'not-read')}]);
    assert.equal(queue.pendingCount('A',endpoint),1);
    const now=Date.now(),receipt={status:'uploaded',sha256:O.sha('synthetic'),bytes:9,client_id:'A'};
    await queue.ack(name,receipt,endpoint,now);
    assert.ok(queue.confirmed(name,'A',endpoint,now));
    assert.equal(queue.confirmed(name,'B',endpoint,now),false);
    assert.equal(queue.confirmed(name,'A',endpoint,now+Q.CHECK_MS),false);
    queue.fail(name,now+50000);queue.close();queue=await Q.open(dir,vault);
    assert.equal(queue.get(name).retry_at,now+50000);
    await fs.writeFile(filename,'synthetic-changed');await queue.reconcile([{name,filename}]);
    assert.equal(queue.get(name).retry_at,0);
    assert.equal(queue.confirmed(name,'A',endpoint),false);
    await assert.rejects(()=>queue.ack(name,receipt,endpoint),/receipt_invalid/);
    await fs.unlink(filename);await queue.reconcile([]);
    assert.equal(queue.pendingCount('A',endpoint),1);
    queue.removed(name);assert.equal(queue.pendingCount('A',endpoint),0);
  }finally{queue.close();}
});
test('unsupported runtime preserves legacy JSON and refuses a migrated marker',{timeout:30000},async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'lc-no-sqlite-'));
  try{
    const file=fileOf(dir);await fs.writeFile(file,JSON.stringify(defaults()));
    const script="const M=require('node:module'),load=M._load;M._load=function(id,...a){if(id==='node:sqlite')throw Error('unavailable');return load.call(this,id,...a);};const T=require(process.argv[1]);T.read(process.argv[2],JSON.parse(process.argv[3]),process.argv[4]).then(v=>console.log(JSON.stringify(v))).catch(e=>{console.error(e.message);process.exitCode=1;});";
    const run=()=>spawnSync(process.execPath,['-e',script,require.resolve('../src/telemetry-state-store.cjs'),file,JSON.stringify(defaults()),vault],{encoding:'utf8',timeout:10000});
    const first=run();assert.equal(first.status,0,first.stderr);assert.equal(first.stdout.trim(),'null');
    if(O.runtime()){
      await T.read(file,defaults(),vault);
      const second=run();assert.equal(second.status,1);assert.match(second.stderr,/runtime_required_after_migration/);
    }
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});
