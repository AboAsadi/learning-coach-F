'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const F = require('../src/recovery-forensics.cjs');
const S = require('../src/snapshot-core.cjs');
const I = require('../src/recovery-incremental.cjs');
const Settings = require('../src/recovery-settings.cjs');

function makeApp({ native = false, withoutCounts = false, withoutCursor = false, invalid = false }={}) {
  const calls = [];
  const records = {
    backups: [
      {key:'b1',value:{path:'/home/research/Vault/School/a.md',ts:100,data:'قبل\r\nبعد',extra:new Date('2026-11-01T01:00:00Z')}},
      {key:'b2',value:invalid ? {path:'/home/research/Vault/School/b.md',ts:110,data:undefined} :
        {path:'/home/research/Vault/School/b.md',ts:110,data:'نسخه قدیمی'}}
    ],
    settings: [ {key:['preferences',1],value:{historyDays:30,blob:new Blob(['abc'],{type:'text/plain'}),nested:new Map([[1,new Set(['ok'])]])}} ]
  };
  function store(name) {
    const list = records[name];
    const out = {
      name, keyPath:name==='backups'?'path':null, autoIncrement:false,
      indexNames:name==='backups'?['path']:[],
      index(indexName){assert.equal(indexName,'path');return {keyPath:'path',unique:false,multiEntry:false};},
    };
    if (!withoutCounts) out.count=()=>native ? nativeRequest(list.length) : Promise.resolve(list.length);
    if (!withoutCursor) out.openCursor=()=>{
      let index=0;
      const nextCursor=()=>index>=list.length?null:{key:list[index].key,primaryKey:list[index].key,
        value:list[index++].value, continue:()=> native?advanceNative():Promise.resolve(nextCursor())};
      if (!native) return Promise.resolve(nextCursor());
      const req={onsuccess:null,onerror:null,error:null,result:null};
      function advanceNative(){process.nextTick(()=>{req.result=nextCursor();req.onsuccess?.();});}
      advanceNative();
      return req;
    };
    return out;
  }
  function nativeRequest(value){const req={onsuccess:null,onerror:null,result:null};process.nextTick(()=>{req.result=value;req.onsuccess?.();});return req;}
  const db={name:'research-vault-backup',version:9,objectStoreNames:['backups','settings'],transaction(names,mode){
    calls.push([names,mode]); assert.equal(mode,'readonly');
    return {objectStore(name){ assert.ok(names.includes(name)); return store(name); }};
  }};
  return { calls, records, app: {appId:'research-vault',vault:{adapter:{basePath:'/home/research/Vault'}},
    getVersion(){return '1.13.0';},internalPlugins:{plugins:{'file-recovery':{instance:{db, settings:{snapshotInterval:5, keepDays:30}}}}}} };
}
async function tempDir(){return fs.mkdtemp(path.join(os.tmpdir(),'lc-forensic-test-'));}
async function unpack(file){return zlib.gunzipSync(await fs.readFile(file)).toString('utf8').trim().split('\n').map(JSON.parse);}

test('complete DB scan inventories both stores, indexes, version, primary keys under readonly transaction', async()=>{
  const {app,calls}=makeApp();
  const result=await F.scanDatabase(app,{includeOtherStores:true});
  assert.deepEqual(calls,[[['backups','settings'],'readonly']]);
  assert.equal(result.metadata.database_name,'research-vault-backup');
  assert.equal(result.metadata.database_version,9);
  assert.equal(result.metadata.primary_keys_captured,true);
  assert.equal(result.metadata.record_count,3);
  assert.equal(result.metadata.object_stores[0].indexes[0].name,'path');
  assert.deepEqual(result.otherRows[0].key,['preferences',1]);
});

test('native IDBRequest cursor reads each key/value and calls continue from success', async()=>{
  const result=await F.scanDatabase(makeApp({native:true}).app,{includeOtherStores:true});
  assert.equal(result.backupRows.length,2);
  assert.deepEqual(result.otherRows[0].primaryKey,['preferences',1]);
});

test('lossless typed serialization preserves dates, blobs, maps, typed arrays, undefined and cycles', async()=>{
  const value={date:new Date('2026-11-01T00:00:00Z'), blob:new Blob(['مرحبا']),
    array:new Uint8Array([0, 255, 3]), map:new Map([[1,new Set([true])]]), missing:undefined};
  value.self=value;
  const encoded=await F.encodeStructured(value);
  const entries=Object.fromEntries(encoded.root.entries);
  assert.equal(entries.date.t,'Date');
  assert.equal(entries.blob.t,'Blob');
  assert.equal(Buffer.from(entries.blob.b64,'base64').toString('utf8'),'مرحبا');
  assert.equal(entries.array.t,'ArrayBufferView');
  assert.equal(entries.missing.t,'undefined');
  assert.equal(entries.self.ref,encoded.root.id);
  assert.equal(entries.map.t,'Map');
});

test('full recovery-only export contains no Vault files, all store values and validates per-store counts', async()=>{
  const dir=await tempDir();
  try {
    const {app}=makeApp();
    const result=await S.captureLocal(app,'recovery-all',{directory:dir});
    const rows=await unpack(result.file);
    assert.equal(result.counts.files,0);
    assert.equal(result.counts.recovery_snapshots,2);
    assert.equal(result.counts.recovery_database_records,1);
    assert.deepEqual(rows[0].recovery_database.stores_present,['backups','settings']);
    assert.equal(rows[0].obsidian_version,'1.13.0');
    assert.equal(rows[0].recovery_settings.values.length,2);
    assert.equal(rows.filter(r=>r.type==='file').length,0);
    assert.equal(rows.filter(r=>r.type==='file_recovery_database_record').length,1);
    const {verifySnapshotArchive}=await import('../tools/verify-snapshot.mjs');
    const check=await verifySnapshotArchive(result.file);
    assert.equal(check.valid,true);
    assert.equal(check.stores_verified.settings,1);
    assert.equal(check.stores_verified.backups,2);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('scoped mode reads backups store only, does not leak secondary store', async()=>{
  const dir=await tempDir();
  try {
    const {app}=makeApp();
    const result=await S.captureLocal(app,'recovery',{directory:dir});
    const rows=await unpack(result.file);
    assert.equal(result.counts.recovery_snapshots,2);
    assert.equal(result.counts.recovery_database_records,0);
    assert.deepEqual(rows[0].recovery_database.stores_read,['backups']);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('complete export fails closed if a cursor or count is missing', async()=>{
  const dir=await tempDir();
  try{
    await assert.rejects(()=>S.captureLocal(makeApp({withoutCursor:true}).app,'recovery-all',{directory:dir}),/cursor_not_supported/);
    await assert.rejects(()=>S.captureLocal(makeApp({withoutCounts:true}).app,'recovery-all',{directory:dir}),/count_verification_unavailable/);
    assert.deepEqual(await fs.readdir(dir),[]);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('unclassified backup records are retained in full export, never silently dropped', async()=>{
  const dir=await tempDir();
  try{
    const result=await S.captureLocal(makeApp({invalid:true}).app,'recovery-all',{directory:dir});
    assert.equal(result.counts.recovery_snapshots,1);
    assert.equal(result.counts.recovery_database_records,2);
    const {verifySnapshotArchive}=await import('../tools/verify-snapshot.mjs');
    assert.equal((await verifySnapshotArchive(result.file)).valid,true);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('v1 historical archives remain verifiable', async()=>{
  const crypto=require('node:crypto');
  const dir=await tempDir();
  const file=path.join(dir,'legacy.jsonl.gz');
  try{
    const header={type:'header',schema:'learning-coach-local-snapshot-v1',mode:'recovery'};
    const snapshot={type:'file_recovery_snapshot',original:{path:'note.md',ts:1,data:'legacy'},text_sha256:F.sha256('legacy')};
    const body=[header,snapshot].map(x=>JSON.stringify(x)+'\n').join('');
    const digest=crypto.createHash('sha256').update(body).digest('hex');
    const footer={type:'footer',schema:header.schema,counts:{files:0,folders:0,recovery_snapshots:1,graph_edges:0,vault_bytes:0,recovery_bytes:6},stream_sha256:digest};
    await fs.writeFile(file,zlib.gzipSync(body+JSON.stringify(footer)+'\n'));
    const {verifySnapshotArchive}=await import('../tools/verify-snapshot.mjs');
    assert.equal((await verifySnapshotArchive(file)).valid,true);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('v2 verifier detects tampering with IDB key/value hash and full-store count', async()=>{
  const dir=await tempDir();
  try {
    const result=await S.captureLocal(makeApp().app,'recovery-all',{directory:dir});
    const records=await unpack(result.file);
    const tamper=async action=>{
      const changed=structuredClone(records);
      action(changed);
      const crypto=require('node:crypto');
      const body=changed.slice(0,-1).map(row=>JSON.stringify(row)+'\n').join('');
      changed.at(-1).stream_sha256=crypto.createHash('sha256').update(body).digest('hex');
      const candidate=path.join(dir,'modified-'+Math.random().toString(36).slice(2)+'.jsonl.gz');
      await fs.writeFile(candidate,zlib.gzipSync(body+JSON.stringify(changed.at(-1))+'\n'));
      return candidate;
    };
    const {verifySnapshotArchive}=await import('../tools/verify-snapshot.mjs');
    await assert.rejects(()=>tamper(rows=>{rows[1].idb_value_sha256='0'.repeat(64);}).then(verifySnapshotArchive),/IDB value SHA-256 mismatch/);
    await assert.rejects(()=>tamper(rows=>{rows.splice(1,1);}).then(verifySnapshotArchive),/Count mismatch|IDB store count mismatch/);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('incremental initial scan captures all stores; next run has zero output and no duplicate', async()=>{
  const dir=await tempDir();
  try {
    const {app}=makeApp();
    const first=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(first.scanned_records,3);
    assert.equal(first.new_records,3);
    assert.equal(first.counts.recovery_snapshots,2);
    assert.equal(first.counts.recovery_database_records,1);
    const {verifySnapshotArchive}=await import('../tools/verify-snapshot.mjs');
    const checked=await verifySnapshotArchive(first.file);
    assert.equal(checked.valid,true);
    const next=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(next.already_captured,true);
    assert.equal(next.file,null);
    assert.equal(next.new_records,0);
    assert.equal((await fs.readdir(dir)).filter(x=>x.endsWith('.jsonl.gz')).length,1);
    const indexPath=I.indexLocation(dir,app.appId);
    const index=await I.readIndex(indexPath,app.appId);
    assert.equal(index.ids.length,3);
    assert.ok(!JSON.stringify(index).includes('نسخه قدیمی'));
    assert.ok(!JSON.stringify(index).includes('/home/research/Vault'));
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('incremental export keeps new primary keys with identical note text and changed values at old key', async()=>{
  const dir=await tempDir();
  try {
    const {app,records}=makeApp();
    await S.captureLocal(app,'recovery-incremental',{directory:dir});
    records.backups.push({key:'b3',value:{path:'/home/research/Vault/School/b.md',ts:110,data:'نسخه قدیمی'}});
    let second=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(second.new_records,1);
    assert.equal(second.skipped_records,3);
    assert.equal(second.counts.recovery_snapshots,1);
    records.backups[0].value.data='متن تغییر کرد';
    const third=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(third.new_records,1);
    assert.equal(third.skipped_records,3); // second record plus third, old version of first no longer present
    assert.equal(third.counts.recovery_snapshots,1);
    const checked=await (await import('../tools/verify-snapshot.mjs')).verifySnapshotArchive(third.file);
    assert.equal(checked.valid,true);
    const ledger=await I.readIndex(I.indexLocation(dir,app.appId),app.appId);
    assert.equal(ledger.ids.length,5);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('index corruption and missing or tampered archives fail closed, without resetting seen records', async()=>{
  const dir=await tempDir();
  try {
    const {app}=makeApp();
    const saved=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    const indexName=I.indexLocation(dir,app.appId);
    const valid=await fs.readFile(indexName);
    await fs.writeFile(indexName,'{corrupted');
    await assert.rejects(()=>S.captureLocal(app,'recovery-incremental',{directory:dir}),/index_corrupt/);
    await fs.writeFile(indexName,valid);
    const bytes=await fs.readFile(saved.file);
    bytes[0]^=1;
    await fs.writeFile(saved.file,bytes);
    await assert.rejects(()=>S.captureLocal(app,'recovery-incremental',{directory:dir}),/archive_hash_mismatch/);
    await fs.writeFile(saved.file,Buffer.alloc(0));
    await assert.rejects(()=>S.captureLocal(app,'recovery-incremental',{directory:dir}),/missing_or_modified/);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('an existing incremental archive with a lost index cannot silently reset deduplication', async()=>{
  const dir=await tempDir();
  try {
    const {app}=makeApp();
    await S.captureLocal(app,'recovery-incremental',{directory:dir});
    await fs.unlink(I.indexLocation(dir,app.appId));
    await assert.rejects(()=>S.captureLocal(app,'recovery-incremental',{directory:dir}),/index_missing_but_archives_exist/);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('failed scan never advances incremental ledger or creates completed archive', async()=>{
  const dir=await tempDir();
  try {
    const app=makeApp({withoutCursor:true}).app;
    await assert.rejects(()=>S.captureLocal(app,'recovery-incremental',{directory:dir}),/cursor_not_supported/);
    assert.deepEqual(await fs.readdir(dir),[]);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('auto settings only applies recognized minute/day fields with a persistence method', async()=>{
  const settings={ snapshotInterval:5, historyLength:7 };
  let calls=0;
  const app={ internalPlugins:{ plugins:{'file-recovery':{instance:{settings,
    async saveSettings(){calls++;}}}}}};
  assert.equal(Settings.discover(app).supported,true);
  const first=await Settings.tryApply(app);
  assert.equal(first.status,'applied_runtime_unverified_restart');
  assert.deepEqual(settings,{snapshotInterval:1,historyLength:30});
  assert.equal(calls,1);
  assert.equal((await Settings.tryApply(app)).status,'already_configured');
  assert.equal(calls,1);
});

test('settings unsupported units/keys fail closed and persistence errors restore runtime values', async()=>{
  const ambiguous={snapshotInterval:300000,historyLength:7};
  const app={internalPlugins:{plugins:{'file-recovery':{instance:{settings:ambiguous,
    async saveSettings(){throw new Error('unexpected');}}}}}};
  assert.equal((await Settings.tryApply(app)).status,'unsupported');
  assert.equal(ambiguous.snapshotInterval,300000);
  const val={snapshotInterval:5,historyLength:7};
  app.internalPlugins.plugins['file-recovery'].instance.settings=val;
  await assert.rejects(()=>Settings.tryApply(app),/recovery_settings_apply_failed/);
  assert.deepEqual(val,{snapshotInterval:5,historyLength:7});
  const withoutSave={internalPlugins:{plugins:{'file-recovery':{instance:{settings:{snapshotInterval:5,historyLength:7}}}}}};
  assert.equal((await Settings.tryApply(withoutSave)).status,'unsupported');
  assert.equal(withoutSave.internalPlugins.plugins['file-recovery'].instance.settings.historyLength,7);
});


test('forensic settings metadata includes historyLength when exposed at runtime', () => {
  const app={internalPlugins:{plugins:{'file-recovery':{instance:{settings:{snapshotInterval:1,historyLength:30}}}}}};
  const fields=F.inspectRecoverySettings(app).values;
  assert.equal(fields.length,2);
  assert.equal(fields.find(x=>x.key==='historyLength').value,30);
});


test('kernel-owned Recovery lock is released after real forced child-process termination', {timeout:15000}, async()=>{
  const {spawn}=require('node:child_process');
  const {once}=require('node:events');
  const dir=await tempDir();
  const filename=I.indexLocation(dir,'crash-vault');
  const child=spawn(process.execPath,['-e',
    'const I=require(process.argv[1]); I.withLock(process.argv[2],async()=>{console.log("LOCKED");await new Promise(()=>{});}).catch(e=>{console.error(e);process.exit(1);});setInterval(()=>{},1000);',
    require.resolve('../src/recovery-incremental.cjs'),filename],{stdio:['ignore','pipe','pipe']});
  const exited=once(child,'exit');
  try {
    const [chunk]=await once(child.stdout,'data');
    assert.match(chunk.toString(),/LOCKED/);
    await assert.rejects(()=>I.withLock(filename,()=>assert.fail('concurrent ownership')),/collection_locked/);
    child.kill('SIGKILL');
    await exited;
    assert.ok((await fs.stat(filename+'.lock')).isFile(),'crash leaves marker');
    let ran=false;
    await I.withLock(filename,async()=>{ran=true;});
    assert.equal(ran,true);
    await assert.rejects(()=>fs.stat(filename+'.lock'),{code:'ENOENT'});
  } finally {
    if(child.exitCode===null&&child.signalCode===null) {child.kill('SIGKILL');await exited.catch(()=>{});}
    await fs.rm(dir,{recursive:true,force:true});
  }
});

test('legacy empty lock is not automatically stolen; operator can review after all instances close',async()=>{
  const dir=await tempDir(), filename=I.indexLocation(dir,'legacy-vault');
  try {
    await fs.writeFile(filename+'.lock','');
    await assert.rejects(()=>I.withLock(filename,()=>assert.fail('legacy lock stolen')),/legacy_or_invalid_lock/);
    assert.equal((await fs.stat(filename+'.lock')).size,0);
    await fs.rename(filename+'.lock',filename+'.lock.reviewed');
    assert.equal(await I.withLock(filename,async()=>42),42);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('normal exceptions release lock and do not block next invocation',async()=>{
  const dir=await tempDir(), filename=I.indexLocation(dir,'exception-vault');
  try {
    await assert.rejects(()=>I.withLock(filename,async()=>{throw Error('synthetic failure');}),/synthetic failure/);
    assert.equal(await I.withLock(filename,async()=>7),7);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

async function interruptedBatch(dir,app,method='commit',scoped=false) {
  const original=I[method];
  I[method]=async()=>{throw new Error('synthetic_interrupted_batch');};
  try {
    await assert.rejects(()=>S.captureLocal(app,scoped?'recovery':'recovery-incremental',
      {directory:dir,incremental:scoped}),/synthetic_interrupted_batch/);
  } finally { I[method]=original; }
  const index=I.indexLocation(dir,app.appId,{scoped});
  const journal=JSON.parse(await fs.readFile(index+'.transaction.json','utf8'));
  return {index,journal,output:path.join(dir,journal.archive_name)};
}

test('completed archive survives interruption before ledger commit and is replayed once',async()=>{
  const dir=await tempDir();
  const {app,records}=makeApp();
  try {
    const {index,journal,output}=await interruptedBatch(dir,app);
    const original=await fs.readFile(output);
    // Core may expire old records before restart; intent and complete archive
    // are sufficient to recover all captured IDs.
    records.backups.length=0;
    records.settings.length=0;
    const result=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(result.already_captured,true);
    const ledger=await I.readIndex(index,app.appId);
    assert.deepEqual(ledger.ids,journal.ids);
    assert.equal(ledger.archives.length,1);
    assert.deepEqual(await fs.readFile(output),original);
    await assert.rejects(()=>fs.stat(index+'.transaction.json'),{code:'ENOENT'});
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('a complete partial archive is recovered and no records are collected twice',async()=>{
  const dir=await tempDir(), {app}=makeApp();
  try {
    const {index,output}=await interruptedBatch(dir,app);
    await fs.rename(output,output+'.partial');
    const result=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(result.already_captured,true);
    assert.ok((await fs.stat(output)).isFile());
    assert.equal((await I.readIndex(index,app.appId)).archives.length,1);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('truncated partial archive is preserved outside upload queue and available Core rows retry',async()=>{
  const dir=await tempDir(), {app}=makeApp();
  try {
    const {index,output}=await interruptedBatch(dir,app);
    await fs.rename(output,output+'.partial');
    await fs.truncate(output+'.partial',5);
    const result=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(result.new_records,3);
    assert.notEqual(result.file,output);
    const files=await fs.readdir(dir);
    assert.ok(files.some(x=>x.includes('.partial.interrupted-')));
    assert.equal((await I.readIndex(index,app.appId)).archives.length,1);
    await assert.rejects(()=>fs.stat(index+'.transaction.json'),{code:'ENOENT'});
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('journal cleanup interruption after successful commit is idempotent',async()=>{
  const dir=await tempDir(), {app}=makeApp();
  try {
    const {index,output}=await interruptedBatch(dir,app,'finishTransaction');
    assert.ok((await fs.stat(output)).isFile());
    const result=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(result.already_captured,true);
    assert.equal((await I.readIndex(index,app.appId)).archives.length,1);
    await assert.rejects(()=>fs.stat(index+'.transaction.json'),{code:'ENOENT'});
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('corrupted completed archive and its intent are preserved, never silently marked seen',async()=>{
  const dir=await tempDir(), {app}=makeApp();
  try {
    const {index,output}=await interruptedBatch(dir,app);
    await fs.truncate(output,5);
    await assert.rejects(()=>S.captureLocal(app,'recovery-incremental',{directory:dir}));
    assert.ok((await fs.stat(index+'.transaction.json')).isFile());
    assert.equal((await I.readIndex(index,app.appId)).ids.length,0);
    assert.equal((await fs.stat(output)).size,5);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('scoped automated Recovery also replays committed content before source scan',async()=>{
  const dir=await tempDir(), {app}=makeApp();
  try {
    const {index,journal,output}=await interruptedBatch(dir,app,'commit',true);
    const rows=await unpack(output);
    assert.equal(rows[0].mode,'recovery');
    const result=await S.captureLocal(app,'recovery',{directory:dir,incremental:true});
    assert.equal(result.already_captured,true);
    assert.deepEqual((await I.readIndex(index,app.appId,{scoped:true})).ids,journal.ids);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});


test('actual process kill after archive publication replays intent on restart', {timeout:15000}, async()=>{
  const {spawn}=require('node:child_process');
  const {once}=require('node:events');
  const dir=await tempDir();
  const script=[
    "const assert=require('node:assert/strict');",
    "const I=require(process.argv[1]);const S=require(process.argv[2]);",
    "const makeApp="+makeApp.toString()+";",
    "I.commit=async()=>{console.log('READY_TO_KILL');await new Promise(()=>{});};",
    "S.captureLocal(makeApp().app,'recovery-incremental',{directory:process.argv[3]}).catch(e=>{console.error(e);process.exit(1);});",
    "setInterval(()=>{},1000);"
  ].join('\n');
  const child=spawn(process.execPath,['-e',script,require.resolve('../src/recovery-incremental.cjs'),
    require.resolve('../src/snapshot-core.cjs'),dir],{stdio:['ignore','pipe','pipe']});
  const exited=once(child,'exit');
  try {
    const [chunk]=await once(child.stdout,'data');
    assert.match(chunk.toString(),/READY_TO_KILL/);
    child.kill('SIGKILL');
    await exited;
    const {app}=makeApp(),index=I.indexLocation(dir,app.appId);
    assert.ok((await fs.stat(index+'.lock')).isFile());
    assert.ok((await fs.stat(index+'.transaction.json')).isFile());
    const result=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(result.already_captured,true);
    assert.equal((await I.readIndex(index,app.appId)).archives.length,1);
    assert.equal((await I.readIndex(index,app.appId)).ids.length,3);
    await assert.rejects(()=>fs.stat(index+'.transaction.json'),{code:'ENOENT'});
  } finally {
    if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited.catch(()=>{});}
    await fs.rm(dir,{recursive:true,force:true});
  }
});

test('missing interrupted records remain a durable coverage warning until recovered',async()=>{
  const dir=await tempDir(), {app,records}=makeApp();
  try {
    const {index,output}=await interruptedBatch(dir,app);
    await fs.rename(output,output+'.partial');
    await fs.truncate(output+'.partial',5);
    const expired=records.backups.pop();
    const result=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(result.new_records,2);
    assert.match(result.recovery_warning,/records_not_yet_preserved:1/);
    const repeat=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(repeat.already_captured,true);
    assert.equal(repeat.recovery_warning,result.recovery_warning);
    records.backups.push(expired);
    const repaired=await S.captureLocal(app,'recovery-incremental',{directory:dir});
    assert.equal(repaired.new_records,1);
    assert.equal(repaired.recovery_warning,undefined);
    await assert.rejects(()=>fs.stat(index+'.coverage-gap.json'),{code:'ENOENT'});
    assert.equal((await I.readIndex(index,app.appId)).ids.length,3);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});
