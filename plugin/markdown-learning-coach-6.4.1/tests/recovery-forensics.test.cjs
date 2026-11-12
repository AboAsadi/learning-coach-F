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
