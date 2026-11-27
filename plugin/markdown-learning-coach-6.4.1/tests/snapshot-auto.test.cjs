'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const A = require('../src/snapshot-auto.cjs');

async function fixture({ enrollmentOk=true, recovery=true, badRecoveryUpload=false, sqlite=false }={}) {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'lc-auto-test-'));
  const vault=path.join(root,'vault');
  await fs.mkdir(path.join(vault,'.obsidian','plugins','markdown-learning-coach-v5'),{recursive:true});
  const app={
    appId:'synthetic-test-vault',
    vault:{adapter:{basePath:vault},configDir:'.obsidian',
      getFiles(){return files;}},
  };
  const files=[{path:'notes/note.md',stat:{size:100,mtime:1000,ctime:500}}];
  const captures=[];
  const uploads=[];
  const folders=['notes'];
  let counter=0;
  let recoveryArchived=false;
  const core={
    stableFileList:()=>({files}),
    stableFolders:()=>[...folders].sort(),
    readCoreRecovery:async()=>recovery?[{path:path.join(vault,'notes','note.md'),ts:1000,data:'safe sample'}]:Promise.reject(new Error('recovery_database_unavailable')),
    inspectRecoveryRows:(rows)=>({selected:rows.map(row=>({row})),stats:{unsupported:0,ambiguous_unscoped_relative_paths:0}}),
    perVaultRecoveryDatabaseConfirmed:async()=>false,
    captureLocal:async (_app,mode,{directory,incremental=false})=>{
      if (mode==='recovery' && incremental) {
        if (!recovery) throw new Error('recovery_database_unavailable');
        if (recoveryArchived) return {mode,file:null,already_captured:true};
        recoveryArchived=true;
      }
      captures.push(mode);
      const name='learning-coach-'+(mode==='recovery'&&incremental?'scoped-recovery':mode)+'-1970-01-01T00-00-00-'+String(++counter).padStart(12,'0')+'.jsonl.gz';
      await fs.writeFile(path.join(directory,name),Buffer.from('synthetic'));
      return {file:path.join(directory,name),mode};
    },
  };
  const uploader={
    listArchives:async directory=>(await fs.readdir(directory)).filter(s=>s.endsWith('.jsonl.gz')).map(name=>({
      name,filename:path.join(directory,name),modified:Number(name.match(/(\d{12})\.jsonl\.gz$/)?.[1]||0),
    })),
    uploadArchive:async args=>{
      if(badRecoveryUpload && args.filename.includes('-recovery-')) throw new Error('403_server_policy');
      assert.equal(args.endpoint,A.ENDPOINT);
      assert.equal(args.token,'T'.repeat(64));
      assert.equal(args.directory,A.privateDirectory(app.appId,root));
      uploads.push(path.basename(args.filename));
      return {status:'uploaded',sha256:require('node:crypto').createHash('sha256').update(await fs.readFile(args.filename)).digest('hex'),bytes:(await fs.stat(args.filename)).size};
    },
  };
  const states=[];
  const enrollmentCalls=[];
  const statusReports=[];
  const enrollment={
    async credential({force=false}={}){
      enrollmentCalls.push(force);
      if(!enrollmentOk) throw new Error('synthetic_enrollment_offline');
      return {token:force?'U'.repeat(64):'T'.repeat(64),client_id:'a'.repeat(32)};
    },
  };
  const agent=new A.TeamSnapshotAutoSync({app,pluginId:'markdown-learning-coach-v5',
    pluginVersion:'6.4.2-beta.6',core,uploader,enrollment,
    statusReporter:async (metadata, token)=>{
      assert.equal(token,'T'.repeat(64));
      assert.equal(metadata.last_ack_utc===null || typeof metadata.last_ack_utc==='string',true);
      assert.equal(JSON.stringify(metadata).includes('notes/note.md'),false);
      statusReports.push(metadata);
      return true;
    },
    home:root,onStatus:s=>states.push(s),intervalMs:A.MIN_INTERVAL_MS,queueFactory:sqlite?undefined:async()=>null});
  const cleanup=async()=>{agent.stop();await until(()=>!agent.busy);await fs.rm(root,{recursive:true,force:true});};
  return {app,agent,captures,uploads,states,files,folders,enrollmentCalls,statusReports,cleanup,root};
}
async function until(predicate,timeout=2000) {
  const start=Date.now();
  while(!predicate()) {
    if(Date.now()-start>timeout) throw new Error('fixture_wait_timeout');
    await new Promise(resolve=>setTimeout(resolve,10));
  }
}
test('offline automatic enrollment retains complete local backup for retries',async()=>{
  const f=await fixture({enrollmentOk:false});
  try{
    await f.agent.start();
    await until(()=>f.agent.state==='retry_pending'&&!f.agent.busy);
    assert.equal(f.agent.running,true);
    assert.deepEqual(f.captures,['vault','recovery']);
    assert.equal(f.uploads.length,0);
    assert.equal((await fs.readdir(f.agent.directory)).filter(x=>x.endsWith('.jsonl.gz')).length,2);
  }finally{await f.cleanup();}
});
test('team snapshot backup captures vault and scoped recovery automatically then confirms uploads',async()=>{
  const f=await fixture();
  try{
    await f.agent.start();
    await until(()=>f.agent.state==='ok'&&!f.agent.busy);
    assert.deepEqual(f.captures,['vault','recovery']);
    assert.equal(f.uploads.length,2);
    await f.agent.tick();
    assert.equal(f.captures.length,2);
    assert.equal(f.uploads.length,2);
    f.files[0].stat.mtime=2000;
    await f.agent.tick(); // periodic Recovery tick never takes a full Vault
    assert.deepEqual(f.captures,['vault','recovery']);
    await f.agent.tick({vaultNow:true}); // explicit user action
    assert.deepEqual(f.captures,['vault','recovery','vault']);
    assert.equal(f.uploads.length,3);
    const vaults=(await fs.readdir(f.agent.directory)).filter(x=>x.startsWith('learning-coach-vault-'));
    assert.equal(vaults.length,1,'superseded local Vault removed only after receipt');
    assert.equal((await fs.stat(f.agent.directory)).isDirectory(),true);
    assert.notEqual(f.agent.directory,f.app.vault.adapter.basePath);
  }finally{await f.cleanup();}
});

test('creating an empty folder triggers a new automatic Vault snapshot',async()=>{
  const f=await fixture();
  try {
    await f.agent.start();
    await until(()=>f.agent.state==='ok'&&!f.agent.busy);
    assert.deepEqual(f.captures,['vault','recovery']);
    f.folders.push('notes/empty');
    await f.agent.tick();
    assert.deepEqual(f.captures,['vault','recovery'],'periodic check never takes a second Vault');
    await f.agent.tick({vaultNow:true});
    assert.deepEqual(f.captures,['vault','recovery','vault']);
    assert.equal(f.uploads.length,3);
  } finally {await f.cleanup();}
});

test('automatic fingerprint ignores attachment changes but tracks native documents',()=>{
  const core=require('../src/snapshot-core.cjs');
  const files=[
    {path:'Notes/test.md',stat:{size:10,mtime:1}},
    {path:'assets/film.mp4',stat:{size:900000000,mtime:1}},
  ];
  const folders=['Notes','assets'];
  const app={vault:{getFiles:()=>files,getAllFolders:()=>folders.map(path=>({path}))}};
  const initial=A.vaultFingerprint(core,app);
  files[1].stat.mtime=999;
  assert.equal(A.vaultFingerprint(core,app),initial);
  files[0].stat.mtime=2;
  assert.notEqual(A.vaultFingerprint(core,app),initial);
});

test('unavailable File Recovery does not block unattended Vault backup',async()=>{
  const f=await fixture({recovery:false});
  try{
    await f.agent.start();
    await until(()=>f.agent.state==='partial_recovery_unavailable'&&!f.agent.busy);
    assert.deepEqual(f.captures,['vault']);
    assert.equal(f.uploads.length,1);
    assert.match(f.agent.lastRecoveryError,/recovery_database_unavailable/);
  }finally{await f.cleanup();}
});
test('rejected Recovery uploads do not discard or block Vault archives',async()=>{
  const f=await fixture({badRecoveryUpload:true});
  try{
    await f.agent.start();
    await until(()=>f.agent.state==='retry_pending'&&!f.agent.busy);
    assert.deepEqual(f.captures,['vault','recovery']);
    assert.equal(f.uploads.length,1);
    const recovery = (await fs.readdir(f.agent.directory)).find(x=>x.includes('-recovery-'));
    assert.ok(recovery,'recovery archive must remain on disk for retry');
  }finally{await f.cleanup();}
});
test('30-day local retention removes only server-confirmed archives',async()=>{
  const f=await fixture();
  try{
    await f.agent.start();
    await until(()=>f.agent.state==='ok'&&!f.agent.busy);
    const dir=f.agent.directory;
    const files=(await fs.readdir(dir)).filter(x=>x.endsWith('.jsonl.gz'));
    assert.equal(files.length,2);
    const vault=files.find(x=>x.startsWith('learning-coach-vault-'));
    const recovery=files.find(x=>x.startsWith('learning-coach-scoped-recovery-'));
    assert.ok(vault && recovery);
    const old=(Date.now()-A.LOCAL_RETENTION_MS-60_000)/1000;
    await fs.utimes(path.join(dir,vault),old,old);
    await fs.utimes(path.join(dir,recovery),old,old);
    const removed=await f.agent.pruneConfirmedArchives();
    assert.equal(removed,1);
    assert.equal(f.uploads.length,3,'remote copy must be confirmed again before pruning');
    const kept=(await fs.readdir(dir)).filter(x=>x.endsWith('.jsonl.gz'));
    assert.deepEqual(kept,[recovery],'scoped Recovery batches remain locally for dedupe');
  }finally{await f.cleanup();}
});

test('remote receipt failure preserves expired archive for later retry',async()=>{
  const f=await fixture();
  try{
    await f.agent.start();
    await until(()=>f.agent.state==='ok'&&!f.agent.busy);
    const dir=f.agent.directory;
    const names=(await fs.readdir(dir)).filter(x=>x.endsWith('.jsonl.gz'));
    assert.ok(names.length>=1);
    const target=path.join(dir,names[0]);
    const old=(Date.now()-A.LOCAL_RETENTION_MS-60_000)/1000;
    await fs.utimes(target,old,old);
    f.agent.uploader.uploadArchive=async()=>{throw new Error('synthetic_network_down');};
    assert.equal(await f.agent.pruneConfirmedArchives(),0);
    assert.equal((await fs.stat(target)).isFile(),true);
  }finally{await f.cleanup();}
});

test('401 triggers independent token re-enrollment before retrying archive',async()=>{
  const f=await fixture();
  try{
    let denied=0;
    const orig=f.agent.uploader.uploadArchive;
    f.agent.uploader.uploadArchive=async args=>{
      if(args.token==='T'.repeat(64)){
        denied++;
        throw new Error('snapshot_upload_rejected_http_401');
      }
      assert.equal(args.token,'U'.repeat(64));
      return orig({...args,token:'T'.repeat(64)});
    };
    await f.agent.start();
    await until(()=>f.agent.state==='ok'&&!f.agent.busy);
    assert.ok(denied>=1);
    assert.ok(f.enrollmentCalls.includes(true));
    assert.equal(f.uploads.length,2);
  }finally{await f.cleanup();}
});

test('status heartbeat sends only queue counts and never file content',async()=>{
  const f=await fixture();
  try{
    await f.agent.start();
    await until(()=>f.statusReports.length===1&&!f.agent.busy);
    const report=f.statusReports[0];
    assert.equal(report.state,'ok');
    assert.equal(report.pending_count,0);
    assert.ok(report.last_ack_utc);
    assert.deepEqual(Object.keys(report).sort(),['last_ack_utc','pending_count','state']);
    await f.agent.tick();
    assert.equal(f.statusReports.length,1,'bounded heartbeat every five minutes');
  }finally{await f.cleanup();}
});

test('SQLite Snapshot queue persists verified receipts and retries across independent ticks',{skip:!require('../src/operational-sqlite.cjs').runtime()},async()=>{
  const f=await fixture({sqlite:true});
  try{
    await f.agent.start();
    await until(()=>f.agent.state==='ok'&&!f.agent.busy,5000);
    assert.equal(f.uploads.length,2);
    // Simulate loss of all volatile acknowledgments and retry state.
    f.agent.ackedNames.clear();f.agent.retryAfter.clear();
    await f.agent.tick();
    assert.equal(f.uploads.length,2);
    const Q=require('../src/snapshot-queue.cjs');
    const queue=await Q.open(f.agent.directory,f.app.appId);
    try{
      assert.equal(queue.pendingCount('a'.repeat(32),A.ENDPOINT),0);
      const recovery=(await f.agent.uploader.listArchives(f.agent.directory)).find(x=>x.name.includes('scoped-recovery'));
      queue.fail(recovery.name,Date.now()+60000);
    }finally{queue.close();}
    await f.agent.tick();
    assert.equal(f.agent.state,'retry_pending');
    assert.equal(f.uploads.length,2);
    assert.match(f.agent.lastError,/snapshot_queue_pending/);
  }finally{await f.cleanup();}
});
