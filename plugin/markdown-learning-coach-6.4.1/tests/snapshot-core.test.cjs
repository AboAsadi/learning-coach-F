'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const S = require('../src/snapshot-core.cjs');

function makeVault({ mutate = false, files = null } = {}) {
  const contents = new Map([
    ['School/شیمی.md', Buffer.from('سلام\r\n# اتم\n', 'utf8')],
    ['Boards/roadmap.canvas', Buffer.from('{"nodes":[],"edges":[]}', 'utf8')],
    ['Views/tasks.base', Buffer.from('filters:\n  and: []\n', 'utf8')],
    ['Assets/exam.pdf', Buffer.from([0, 255, 100, 0, 0, 77])],
    ['.obsidian/plugins/private.json', Buffer.from('SECRET')],
  ]);
  const allFiles = files || [...contents].map(([p,b]) => ({path:p,stat:{size:b.byteLength}}));
  let checks = 0;
  return {
    getFiles() { return allFiles; },
    getAllFolders() { return [{path:'School'}, {path:'Boards'}, {path:'Views'}, {path:'Assets'}, {path:'.obsidian'}]; },
    adapter: {
      basePath: '/home/demo/My Knowledge',
      async stat(p) {
        checks++;
        if (!contents.has(p)) return null;
        return { size:contents.get(p).byteLength,mtime:mutate && checks > 1 ? 444 : 123, ctime:11 };
      },
    },
    async readBinary(file) {
      const buffer = contents.get(file.path);
      return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
    }
  };
}
function fakeRecovery(rows, native = false) {
  const calls=[];
  const store={ name:'backups', keyPath:'id', autoIncrement:false, indexNames:[], index(){ throw new Error('no such index'); },
    count() { return Promise.resolve(rows.length); },
    openCursor() { let i=0; const next=() => i < rows.length ? { key:i+1, primaryKey:i+1, value:rows[i++], continue:async()=>next() } : null; return Promise.resolve(next()); },
    getAll() {
    calls.push('getAll');
    if (!native) return Promise.resolve(rows);
    const request={onsuccess:null,onerror:null,result:null};
    process.nextTick(() => { request.result=rows; request.onsuccess?.(); });
    return request;
  }};
  const db={name:'fake-test-vault-backup',version:7,objectStoreNames:['backups'],transaction(name,mode) {calls.push([name,mode]);return native?{objectStore(){return store}}:{store,objectStore(){return store}};}};
  return {calls, internalPlugins:{plugins:{'file-recovery':{instance:{db}}}}};
}
const originalRecoveryRows=[
  {path:'/home/demo/My Knowledge/School/شیمی.md',ts:1790000000000,data:'سلام\r\nحتی متن حذف‌شده', id:1},
  {path:'/home/demo/My Knowledge/School/شیمی.md',ts:1790000000000,data:'سلام\r\nحتی متن حذف‌شده', id:2},
  {path:'/home/demo/My Knowledge/removed.md',ts:1790000000010,data:'حذف شده',id:3},
  {path:'/home/other/secret.md',ts:1790000000012,data:'DO NOT EXPORT', id:4},
];
function appWith(rows=originalRecoveryRows, options={}) {
  return {...fakeRecovery(rows, options.native),appId:'fake-test-vault',vault:makeVault(options),metadataCache:{resolvedLinks:{'School/شیمی.md':{'Assets/exam.pdf':1}}}};
}
async function unpack(file) {
  const raw = zlib.gunzipSync(await fs.readFile(file));
  return raw.toString('utf8').trimEnd().split('\n').map(line => JSON.parse(line));
}
async function tempDir() {return fs.mkdtemp(path.join(os.tmpdir(), 'lc-vault-test-'));}

const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');

test('metadata inventory counts visible vault files and folders only', () => {
  assert.deepEqual(S.inspectVault(appWith()),{
    files:3,folders:4,planned_bytes:Buffer.byteLength('سلام\r\n# اتم\n')+
      Buffer.byteLength('{"nodes":[],"edges":[]}')+Buffer.byteLength('filters:\n  and: []\n'),
    scope:'obsidian_native_md_canvas_base_and_visible_folders'});
});
test('rejects unsafe paths and path prefix collisions; windows and POSIX', () => {
  assert.equal(S.recoveryRelativePath('/vault/notebook.md','/vault'), 'notebook.md');
  assert.equal(S.recoveryRelativePath('/vault2/notebook.md','/vault'), null);
  assert.equal(S.recoveryRelativePath('../notebook.md','/vault'), null);
  assert.equal(S.recoveryRelativePath('School/note.md','/vault',{allowRelative:true}), 'School/note.md');
  assert.equal(S.recoveryRelativePath('School/note.md','/vault'), null);
  assert.equal(S.recoveryRelativePath('/vault/.obsidian/data.json','/vault'), null);
  assert.equal(S.recoveryRelativePath('C:\\Vault\\note.md','C:\\Vault'), 'note.md');
  assert.equal(S.recoveryRelativePath('C:\\Vault-other\\note.md','C:\\Vault'), null);
  assert.equal(S.recoveryRelativePath('c:\\vault\\sub\\a.canvas','C:\\VAULT'), 'sub/a.canvas');
});
test('File Recovery only read with readonly transaction, Promise-style', async () => {
  const app=appWith();
  const rows=await S.readCoreRecovery(app);
  assert.equal(rows.length,4);
  assert.deepEqual(app.calls,[['backups','readonly'],'getAll']);
});
test('File Recovery native IndexedDB request is supported without writes', async () => {
  const app=appWith(originalRecoveryRows,{native:true});
  assert.equal((await S.readCoreRecovery(app)).length,4);
  assert.deepEqual(app.calls,[['backups','readonly'],'getAll']);
});
test('File Recovery absent / unsupported fails closed', async () => {
  await assert.rejects(()=>S.readCoreRecovery({}),/not_enabled/);
  await assert.rejects(()=>S.readCoreRecovery({internalPlugins:{plugins:{'file-recovery':{instance:{db:{}}}}}}),/db_unavailable/);
});
test('foreign vault and hidden records are not exported, deleted local notes remain', () => {
  const result=S.inspectRecoveryRows(originalRecoveryRows,'/home/demo/My Knowledge');
  assert.equal(result.stats.included,3);
  assert.equal(result.stats.excluded_outside_vault_or_hidden,1);
  assert.equal(result.stats.distinct_paths,2);
  assert.deepEqual(result.selected.map(x=>x.relativePath),['School/شیمی.md','School/شیمی.md','removed.md']);
});
test('recovery non-serializable and invalid records are not silently dropped', async () => {
  const rows=[...originalRecoveryRows,{path:'/home/demo/My Knowledge/n.md',ts:12,data:null}];
  const dir=await tempDir();
  try {
    await assert.rejects(()=>S.captureLocal(appWith(rows),'recovery',{directory:dir}),/unsupported_recovery_records/);
    assert.deepEqual(await fs.readdir(dir),[]);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});
test('Vault archives preserve native file bytes without scanning the link graph', async () => {
  const dir=await tempDir();
  try {
    const app=appWith();
    Object.defineProperty(app, 'metadataCache', {
      get() { throw new Error('Vault export must not read the link cache'); },
    });
    const result=await S.captureLocal(app,'both',{directory:dir});
    assert.equal(result.counts.files,3);
    assert.equal(result.counts.folders,4);
    assert.equal(result.counts.recovery_snapshots,3);
    assert.equal(result.counts.graph_edges,0);
    assert.equal(result.excluded_recovery_records,1);
    const rows=await unpack(result.file);
    assert.equal(rows[0].type,'header');
    assert.equal(rows.at(-1).type,'footer');
    assert.equal(rows.some(x=>x.type==='graph_edge'),false);
    const md=rows.find(x=>x.type==='file'&&x.path.endsWith('شیمی.md'));
    assert.equal(Buffer.from(md.base64,'base64').toString('utf8'),'سلام\r\n# اتم\n');
    assert.equal(md.sha256,sha(Buffer.from(md.base64,'base64')));
    const canvas=rows.find(x=>x.type==='file'&&x.path.endsWith('.canvas'));
    const base=rows.find(x=>x.type==='file'&&x.path.endsWith('.base'));
    assert.equal(Buffer.from(canvas.base64,'base64').toString('utf8'),'{"nodes":[],"edges":[]}');
    assert.equal(Buffer.from(base.base64,'base64').toString('utf8'),'filters:\n  and: []\n');
    assert.equal(rows.some(x=>x.type==='file'&&x.path.endsWith('.pdf')),false);
    assert.ok(rows.some(x=>x.type==='folder'&&x.path==='Assets'),'attachment-only folders survive');
    assert.equal(rows.filter(x=>x.type==='file_recovery_snapshot').length,3);
    assert.equal(rows.find(x=>x.type==='file_recovery_snapshot').original.data,'سلام\r\nحتی متن حذف‌شده');
    assert.ok(rows.some(x=>x.type==='file_recovery_snapshot'&&x.relative_path==='removed.md'));
    assert.ok(!JSON.stringify(rows).includes('DO NOT EXPORT'));
    assert.ok(!JSON.stringify(rows).includes('SECRET'));
    const lines=zlib.gunzipSync(await fs.readFile(result.file)).toString('utf8').trimEnd().split('\n');
    assert.equal(rows.at(-1).stream_sha256,sha(Buffer.from(lines.slice(0,-1).join('\n')+'\n')));
    assert.equal(result.compressed_sha256,sha(await fs.readFile(result.file)));
  } finally { await fs.rm(dir,{recursive:true,force:true}); }
});
test('vault-only archive succeeds without File Recovery plugin', async () => {
  const dir=await tempDir();
  try {
    const app={vault:makeVault()};
    const result=await S.captureLocal(app,'vault',{directory:dir});
    assert.equal(result.counts.recovery_snapshots,0);
    assert.equal(result.counts.files,3);
  } finally { await fs.rm(dir,{recursive:true,force:true}); }
});
test('recovery-only export does not read any vault file contents', async () => {
  const dir=await tempDir();
  try {
    const app=appWith();
    app.vault.readBinary=()=>{throw new Error('must not be called');};
    const result=await S.captureLocal(app,'recovery',{directory:dir});
    assert.equal(result.counts.files,0);
    assert.equal(result.counts.recovery_snapshots,3);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});
test('file modified during export aborts and cleans temporary archive', async () => {
  const dir=await tempDir();
  try {
    await assert.rejects(()=>S.captureLocal(appWith(originalRecoveryRows,{mutate:true}),'vault',{directory:dir}),/file_changed_during_capture/);
    assert.deepEqual(await fs.readdir(dir),[]);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});
test('oversized file fails before creating any output', async () => {
  const dir=await tempDir();
  try {
    const file={path:'huge.md',stat:{size:S.LIMITS.maxFileBytes+1}};
    const vault=makeVault({files:[file]});
    await assert.rejects(()=>S.captureLocal({vault},'vault',{directory:dir}),/per_file_limit/);
    assert.deepEqual(await fs.readdir(dir),[]);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});


test('large binary attachments are neither read nor counted; native documents still capture', async () => {
  const dir=await tempDir();
  try {
    const md=Buffer.byteLength('سلام\r\n# اتم\n');
    const vault=makeVault({files:[
      {path:'Assets/huge.pdf',stat:{size:S.LIMITS.maxFileBytes+1,mtime:100}},
      {path:'School/شیمی.md',stat:{size:md,mtime:100}},
    ]});
    const original=vault.readBinary;
    vault.readBinary=async file=>{
      if(file.path.endsWith('.pdf')) throw new Error('PDF must never be read');
      return original(file);
    };
    const result=await S.captureLocal({vault},'vault',{directory:dir});
    const rows=await unpack(result.file);
    assert.equal(result.counts.files,1);
    assert.equal(rows.some(x=>x.type==='file'&&x.path.endsWith('.pdf')),false);
    assert.ok(rows.some(x=>x.type==='folder'&&x.path==='Assets'));
    const {verifySnapshotArchive}=await import('../tools/verify-snapshot.mjs');
    assert.equal((await verifySnapshotArchive(result.file)).valid,true);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('scoped recovery ignores attachment history but preserves deleted native notes', async () => {
  const dir=await tempDir();
  try {
    const rows=[...originalRecoveryRows,
      {path:'/home/demo/My Knowledge/Assets/deleted.pdf',ts:1790000000014,data:'binary placeholder',id:5},
      {path:'/home/demo/My Knowledge/Boards/deleted.canvas',ts:1790000000015,data:'{"nodes":[]}',id:6},
    ];
    const inspected=S.inspectRecoveryRows(rows,'/home/demo/My Knowledge');
    assert.equal(inspected.stats.ignored_non_native_records,1);
    assert.equal(inspected.stats.included,4);
    const archive=await S.captureLocal(appWith(rows),'recovery',{directory:dir});
    const output=await unpack(archive.file);
    assert.equal(archive.counts.recovery_snapshots,4);
    assert.equal(output.some(x=>x.type==='file_recovery_snapshot' && x.relative_path?.endsWith('.pdf')),false);
    assert.equal(output.some(x=>x.type==='file_recovery_snapshot' && x.relative_path==='Boards/deleted.canvas'),true);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('native file extension predicate accepts Obsidian documents only', () => {
  assert.equal(S.isObsidianNativePath('x.md'),true);
  assert.equal(S.isObsidianNativePath('Board/one.CANVAS'),true);
  assert.equal(S.isObsidianNativePath('Views/list.base'),true);
  for (const path of ['assets/photo.png','film.mp4','manual.pdf','archive.zip','file.md.backup']) {
    assert.equal(S.isObsidianNativePath(path),false);
  }
});

test('relative File Recovery paths require proof that its DB belongs to this vault', async () => {
  const dir=await tempDir();
  const rows=[{path:'School/note.md',ts:10,data:'historical'}];
  const app=appWith(rows);
  try {
    const result=await S.captureLocal(app,'recovery',{directory:dir});
    assert.equal(result.counts.recovery_snapshots,1);
    const output=await unpack(result.file);
    assert.equal(output.find(x=>x.type==='file_recovery_snapshot').relative_path,'School/note.md');
    app.internalPlugins.plugins['file-recovery'].instance.db.name='unrelated-db';
    await assert.rejects(()=>S.captureLocal(app,'recovery',{directory:dir}),/cannot_be_attributed/);
  } finally { await fs.rm(dir,{recursive:true,force:true}); }
});

test('offline archive verifier accepts a valid capture and detects tampering', async () => {
  const dir=await tempDir();
  try {
    const app=appWith();
    const result=await S.captureLocal(app,'both',{directory:dir});
    const { verifySnapshotArchive } = await import('../tools/verify-snapshot.mjs');
    const checked=await verifySnapshotArchive(result.file);
    assert.equal(checked.valid,true);
    assert.deepEqual(checked.counts,result.counts);
    const bytes=await fs.readFile(result.file);
    bytes[bytes.length-8] ^= 1;
    await fs.writeFile(result.file,bytes);
    await assert.rejects(()=>verifySnapshotArchive(result.file));
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});


test('seven absolute historical records remain excluded by default and visible in local diagnostics', async () => {
  const rows=Array.from({length:7},(_,i)=>({path:'/old/location/My Knowledge/Note'+i+'.md',ts:1790000000000+i,data:'private-'+i}));
  const app=appWith(rows);
  const result=await S.inspectRecovery(app);
  assert.equal(result.included,0);
  assert.equal(result.excluded_outside_vault_or_hidden,7);
  const diag=await S.diagnoseRecoveryPaths(app);
  assert.equal(diag.entries.length,7);
  assert.ok(diag.entries.every(x=>x.classification==='different_or_historical_vault_path'));
  assert.equal(JSON.stringify(diag).includes('private-'),false);
});

test('historical paths are never silently remapped; separate local-only export can preserve all seven', async () => {
  const rows=Array.from({length:7},(_,i)=>({path:'/old/location/My Knowledge/Note'+i+'.md',ts:1790000000000+i,data:'old text-'+i}));
  const dir=await tempDir();
  try {
    const app=appWith(rows);
    const scoped=await S.captureLocal(app,'recovery',{directory:dir});
    assert.equal(scoped.counts.recovery_snapshots,0);
    const entire=await S.captureLocal(app,'recovery-all',{directory:dir});
    assert.equal(entire.counts.recovery_snapshots,7);
    const records=await unpack(entire.file);
    assert.equal(records[0].mode,'recovery-all');
    assert.ok(records[0].scope.includes('ALL locally accessible'));
    const copies=records.filter(r=>r.type==='file_recovery_snapshot');
    assert.ok(copies.every(r=>r.relative_path===null && r.source_scope==='unscoped_device_history'));
    assert.equal(copies[0].original.path,rows[0].path);
    assert.equal(copies[0].original.data,'old text-0');
    const {verifySnapshotArchive}=await import('../tools/verify-snapshot.mjs');
    assert.equal((await verifySnapshotArchive(entire.file)).valid,true);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});

test('full-device mode retains unclassified backup records instead of silently dropping them', async () => {
  const rows=[{path:'/old/path/n.md',ts:1,data:'one'},{path:'/old/path/b.md',ts:2,data:null,extra:{x:1}}];
  const dir=await tempDir();
  try {
    const result=await S.captureLocal(appWith(rows),'recovery-all',{directory:dir});
    const entries=await unpack(result.file);
    assert.equal(entries.filter(x=>x.type==='file_recovery_snapshot').length,1);
    assert.equal(entries.filter(x=>x.type==='file_recovery_database_record').length,1);
    assert.equal((await import('../tools/verify-snapshot.mjs')).verifySnapshotArchive instanceof Function,true);
    assert.equal((await (await import('../tools/verify-snapshot.mjs')).verifySnapshotArchive(result.file)).valid,true);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});


test('automated scoped Recovery captures only new native-document history for this Vault',async()=>{
  const dir=await tempDir();
  const records=[...originalRecoveryRows];
  const app=appWith(records);
  try {
    const first=await S.captureLocal(app,'recovery',{directory:dir,incremental:true});
    assert.equal(first.new_records,3);
    assert.equal(first.counts.recovery_snapshots,3);
    assert.match(path.basename(first.file),/^learning-coach-scoped-recovery-/);
    const firstRows=await unpack(first.file);
    assert.equal(firstRows[0].mode,'recovery');
    assert.equal(firstRows[0].recovery_incremental.scope,'current_vault_native_recovery');
    assert.ok(!JSON.stringify(firstRows).includes('DO NOT EXPORT'));
    assert.equal((await S.captureLocal(app,'recovery',{directory:dir,incremental:true})).already_captured,true);
    records.push({path:'/home/demo/My Knowledge/deleted-again.md',
      ts:1790000001010,data:'new-scoped-history',id:5});
    records.push({path:'/home/other/private.md',
      ts:1790000001011,data:'DO NOT EXPORT NEW',id:6});
    const second=await S.captureLocal(app,'recovery',{directory:dir,incremental:true});
    assert.equal(second.new_records,1);
    assert.equal(second.counts.recovery_snapshots,1);
    const delta=await unpack(second.file);
    assert.ok(!JSON.stringify(delta).includes('DO NOT EXPORT NEW'));
    assert.equal(delta.find(x=>x.type==='file_recovery_snapshot').relative_path,'deleted-again.md');
    const verifier=await import('../tools/verify-snapshot.mjs');
    assert.equal((await verifier.verifySnapshotArchive(first.file)).valid,true);
    assert.equal((await verifier.verifySnapshotArchive(second.file)).valid,true);
    await fs.unlink(first.file);
    await assert.rejects(()=>S.captureLocal(app,'recovery',{directory:dir,incremental:true}),
      /previous_incremental_archive_missing_or_modified/);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
});


const RI=require('../src/recovery-incremental.cjs');
const RS=require('../src/recovery-store.cjs');
const sqliteTest=(name,work)=>test(name,{skip:!RS.runtime(),timeout:30000},work);
const sqlCapture=(app,dir)=>S.captureLocal(app,'recovery',{directory:dir,incremental:true,storage:'auto'});
const scopedIndex=(dir,app)=>RI.indexLocation(dir,app.appId,{scoped:true});
function inspectDb(index,work){
  const db=new (RS.runtime())(RS.dbName(index));
  try{return work(db);}finally{db.close();}
}
sqliteTest('SQLite migration validates multiple legacy archives and keeps exact IDs, bytes and scope',async()=>{
  const dir=await tempDir(), rows=[...originalRecoveryRows],app=appWith(rows),index=scopedIndex(dir,app);
  try{
    const first=await S.captureLocal(app,'recovery',{directory:dir,incremental:true});
    rows.push({path:'/home/demo/My Knowledge/new.md',ts:42,data:'new',id:5});
    const second=await S.captureLocal(app,'recovery',{directory:dir,incremental:true});
    const ledger=await RI.readIndex(index,app.appId,{scoped:true});
    const before=await Promise.all([first.file,second.file].map(x=>fs.readFile(x)));
    const result=await sqlCapture(app,dir);
    assert.equal(result.recovery_storage,'sqlite');
    assert.equal(result.already_captured,true);
    assert.equal(result.new_records,0);
    assert.equal(JSON.parse(await fs.readFile(index,'utf8')).schema,RS.MARKER);
    const data=inspectDb(index,db=>({
      ids:db.prepare('SELECT record_id FROM recovery_records ORDER BY record_id').all().map(x=>x.record_id),
      archives:db.prepare('SELECT name,sha256,bytes,added FROM archives ORDER BY name').all(),
      integrity:db.prepare('PRAGMA integrity_check').get().integrity_check
    }));
    assert.deepEqual(data.ids,[...ledger.ids].sort());
    assert.equal(data.archives.length,2);
    for(const a of ledger.archives)assert.ok(data.archives.some(x=>x.name===a.file_name&&x.sha256===a.sha256&&x.bytes===a.bytes&&x.added===a.added));
    assert.equal(data.integrity,'ok');
    assert.deepEqual(await Promise.all([first.file,second.file].map(x=>fs.readFile(x))),before);
    assert.ok((await fs.readdir(dir)).some(x=>x.includes('.legacy-v1-')));
    await assert.rejects(()=>RI.readIndex(index,app.appId,{scoped:true}),/index_incompatible/);
    rows.push({path:'/home/demo/My Knowledge/next.base',ts:43,data:'next',id:6});
    const delta=await sqlCapture(app,dir);
    assert.equal(delta.new_records,1);
    assert.ok(!JSON.stringify(await unpack(delta.file)).includes('DO NOT EXPORT'));
    assert.equal((await S.captureLocal(app,'recovery',{directory:dir,incremental:true})).recovery_storage,'sqlite');
    assert.equal(inspectDb(index,db=>db.prepare('SELECT count(*) AS n FROM recovery_records').get().n),5);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});
sqliteTest('migration interrupted after database publication resumes only if legacy state is unchanged',async()=>{
  const dir=await tempDir(),app=appWith(),index=scopedIndex(dir,app);
  try{
    await S.captureLocal(app,'recovery',{directory:dir,incremental:true});
    const legacy=await fs.readFile(index);
    await sqlCapture(app,dir);
    // Recreate the exact safe crash window before marker publication.
    await fs.writeFile(index,legacy);
    assert.equal((await sqlCapture(app,dir)).already_captured,true);
    await fs.writeFile(index,legacy);
    const changed=JSON.parse(legacy);changed.extra='different legacy state';
    await fs.writeFile(index,JSON.stringify(changed));
    await assert.rejects(()=>sqlCapture(app,dir),/marker_or_database_mismatch/);
    assert.equal(inspectDb(index,db=>db.prepare('SELECT count(*) AS n FROM recovery_records').get().n),3);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});
sqliteTest('migrated marker refuses lost SQLite database and never resets history',async()=>{
  const dir=await tempDir(),app=appWith(),index=scopedIndex(dir,app);
  try{
    await sqlCapture(app,dir);
    const mark=await fs.readFile(index);
    await fs.unlink(RS.dbName(index));
    await assert.rejects(()=>sqlCapture(app,dir),/marker_or_database_mismatch/);
    assert.deepEqual(await fs.readFile(index),mark);
    await assert.rejects(()=>fs.stat(RS.dbName(index)),{code:'ENOENT'});
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});
sqliteTest('corrupt or missing legacy archives stop migration without replacing the original ledger',async()=>{
  const dir=await tempDir(),app=appWith(),index=scopedIndex(dir,app);
  try{
    const a=await S.captureLocal(app,'recovery',{directory:dir,incremental:true});
    const original=await fs.readFile(index);
    await fs.truncate(a.file,5);
    await assert.rejects(()=>sqlCapture(app,dir),/previous_incremental_archive_missing_or_modified/);
    assert.deepEqual(await fs.readFile(index),original);
    await assert.rejects(()=>fs.stat(RS.dbName(index)),{code:'ENOENT'});
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});
sqliteTest('SQLite archive audits detect same-size edits and missing local archives',async()=>{
  const dir=await tempDir(),app=appWith();
  try{
    const a=await sqlCapture(app,dir),original=await fs.readFile(a.file);
    const corrupt=Buffer.from(original);corrupt[10]^=1;
    await fs.writeFile(a.file,corrupt);
    await fs.utimes(a.file,new Date(),new Date(Date.now()+1000));
    await assert.rejects(()=>sqlCapture(app,dir),/previous_incremental_archive_hash_mismatch/);
    await fs.writeFile(a.file,original);
    assert.equal((await sqlCapture(app,dir)).already_captured,true);
    await fs.unlink(a.file);
    await assert.rejects(()=>sqlCapture(app,dir),/previous_incremental_archive_missing_or_modified/);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});
sqliteTest('SQLite replay survives process termination after archive publication and preserves exact IDs',async()=>{
  const dir=await tempDir(),app=appWith(),index=scopedIndex(dir,app);
  const {spawn}=require('node:child_process'),{once}=require('node:events');
  // Intercept the durable commit boundary in a child, not just a thrown error.
  const script=[
    "const assert=require('node:assert/strict');const S=require(process.argv[1]);const RS=require(process.argv[2]);",
    "const makeVault="+makeVault.toString()+";const fakeRecovery="+fakeRecovery.toString()+";",
    "const originalRecoveryRows="+JSON.stringify(originalRecoveryRows)+";",
    "const appWith="+appWith.toString()+";",
    "const open=RS.open;RS.open=async(...a)=>{const s=await open(...a);s.commit=async()=>{console.log('PUBLISHED');await new Promise(()=>{});};return s;};",
    "S.captureLocal(appWith(),'recovery',{directory:process.argv[3],incremental:true,storage:'auto'}).catch(e=>{console.error(e);process.exit(1);});setInterval(()=>{},1000);"
  ].join('\n');
  const child=spawn(process.execPath,['-e',script,require.resolve('../src/snapshot-core.cjs'),require.resolve('../src/recovery-store.cjs'),dir],{stdio:['ignore','pipe','pipe']});
  const exited=once(child,'exit');
  try{
    const [chunk]=await Promise.race([once(child.stdout,'data'),exited.then(x=>{throw Error('child exited '+x);})]);
    assert.match(chunk.toString(),/PUBLISHED/);
    child.kill('SIGKILL');await exited;
    assert.equal(inspectDb(index,db=>db.prepare('SELECT count(*) AS n FROM pending_records').get().n),3);
    assert.equal((await sqlCapture(app,dir)).already_captured,true);
    const counts=inspectDb(index,db=>['archives','recovery_records','pending_records'].map(t=>db.prepare('SELECT count(*) AS n FROM '+t).get().n));
    assert.deepEqual(counts,[1,3,0]);
  }finally{
    if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited.catch(()=>{});}
    await fs.rm(dir,{recursive:true,force:true});
  }
});
sqliteTest('SQLite partial batch warning persists until missing historical record can be recovered',async()=>{
  const dir=await tempDir(),rows=[...originalRecoveryRows],app=appWith(rows),index=scopedIndex(dir,app);
  const open=RS.open;
  try{
    RS.open=async(...args)=>{const st=await open(...args);st.commit=async()=>{throw Error('synthetic_interrupt');};return st;};
    await assert.rejects(()=>sqlCapture(app,dir),/synthetic_interrupt/);
  }finally{RS.open=open;}
  try{
    const name=inspectDb(index,db=>db.prepare('SELECT archive_name FROM pending_batches').get().archive_name);
    const output=path.join(dir,name);
    await fs.rename(output,output+'.partial');await fs.truncate(output+'.partial',5);
    // Last record is out-of-scope; remove final in-scope record without shifting its primary key.
    const expired=rows.splice(2,1)[0];
    const result=await sqlCapture(app,dir);
    assert.equal(result.new_records,2);
    assert.match(result.recovery_warning,/records_not_yet_preserved:1/);
    assert.equal((await sqlCapture(app,dir)).recovery_warning,result.recovery_warning);
    rows.splice(2,0,expired);
    const restored=await sqlCapture(app,dir);
    assert.equal(restored.new_records,1);assert.equal(restored.recovery_warning,undefined);
    assert.ok((await fs.readdir(dir)).some(x=>x.includes('.partial.interrupted-')));
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});
sqliteTest('legacy receipts import as unverified hints; authenticated confirmations are client-specific',async()=>{
  const dir=await tempDir(),app=appWith(),index=scopedIndex(dir,app);
  const U=require('../src/snapshot-uploader.cjs');
  const endpoint='https://example.test/v1/snapshots';
  try{
    const a=await S.captureLocal(app,'recovery',{directory:dir,incremental:true});
    const receipt={endpoint,sha256:a.compressed_sha256,bytes:a.compressed_bytes,received_at_utc:new Date().toISOString(),receipt_status:'stored'};
    await fs.writeFile(U.receiptFile(dir,app.appId),JSON.stringify({schema:U.RECEIPT_SCHEMA,vault_hash:RI.sha256(app.appId),receipts:[receipt]}));
    await sqlCapture(app,dir);
    assert.equal(inspectDb(index,db=>db.prepare('SELECT status FROM upload_receipts').get().status),'legacy_unverified');
    await S.withRecoveryReceiptStore(app.appId,dir,a.file,'client-A',async store=>{
      assert.ok(store.find(endpoint,receipt.sha256,receipt.bytes));
      store.save({...receipt,receipt_status:'confirmed'});
    });
    const statuses=inspectDb(index,db=>db.prepare('SELECT client_id,status FROM upload_receipts ORDER BY client_id').all().map(x=>[x.client_id,x.status]));
    assert.deepEqual(statuses,[['','legacy_unverified'],['client-A','confirmed']]);
    const bogus=path.join(dir,'learning-coach-scoped-recovery-uncommitted.jsonl.gz');
    await fs.writeFile(bogus,'fake');
    await assert.rejects(()=>S.withRecoveryReceiptStore(app.appId,dir,bogus,'client-A',async()=>{}),/archive_not_committed/);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('runtime without node:sqlite keeps JSON for unmigrated users, fails closed after migration', {timeout:30000},async()=>{
  const {spawnSync}=require('node:child_process');
  const dir=await tempDir(),app=appWith(),index=scopedIndex(dir,app);
  try{
    const script=[
      "const Module=require('node:module'),load=Module._load;Module._load=function(id,...a){if(id==='node:sqlite')throw Error('unavailable');return load.call(this,id,...a);};",
      "const S=require(process.argv[1]);const makeVault="+makeVault.toString()+";const fakeRecovery="+fakeRecovery.toString()+";",
      "const originalRecoveryRows="+JSON.stringify(originalRecoveryRows)+";const appWith="+appWith.toString()+";",
      "S.captureLocal(appWith(),'recovery',{directory:process.argv[2],incremental:true,storage:'auto'}).then(r=>console.log(r.recovery_storage)).catch(e=>{console.error(e.message);process.exitCode=1;});"
    ].join('\n');
    const run=()=>spawnSync(process.execPath,['-e',script,require.resolve('../src/snapshot-core.cjs'),dir],{encoding:'utf8',timeout:10000});
    const first=run();assert.equal(first.status,0,first.stderr);assert.match(first.stdout,/json/);
    if(RS.runtime()){
      await sqlCapture(app,dir);
      const second=run();assert.equal(second.status,1);assert.match(second.stderr,/runtime_required_after_migration/);
      assert.equal(JSON.parse(await fs.readFile(index,'utf8')).schema,RS.MARKER);
    }
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});


sqliteTest('SQLite scoped receipt adapter verifies real local receiver and repairs missing server copy',async()=>{
  const dir=await tempDir(),app=appWith(),index=scopedIndex(dir,app);
  const U=require('../src/snapshot-uploader.cjs');
  const {createSnapshotReceiver}=await import('../server/snapshot-ingest/server.mjs');
  const serverDir=path.join(dir,'receiver'),token='synthetic-local-receiver-token-0123456789';
  const receiver=createSnapshotReceiver({directory:serverDir,token});
  await new Promise(resolve=>receiver.listen(0,'127.0.0.1',resolve));
  const endpoint='http://127.0.0.1:'+receiver.address().port+'/v1/snapshots';
  try{
    const a=await sqlCapture(app,dir);
    const send=clientId=>S.withRecoveryReceiptStore(app.appId,dir,a.file,clientId,receiptStore=>
      U.uploadArchive({endpoint,token,filename:a.file,appId:app.appId,directory:dir,receiptStore,attempts:1}));
    assert.equal((await send('client-A')).status,'uploaded');
    assert.equal((await send('client-A')).status,'already_acknowledged_and_confirmed');
    assert.equal((await send('client-B')).status,'duplicate_on_server');
    assert.equal(inspectDb(index,db=>db.prepare('SELECT count(*) AS n FROM upload_receipts').get().n),2);
    await fs.unlink(path.join(serverDir,a.compressed_sha256+'.jsonl.gz'));
    assert.equal((await send('client-A')).status,'uploaded');
    const original=await fs.readFile(a.file),tampered=Buffer.from(original);tampered[10]^=1;
    await fs.writeFile(a.file,tampered);
    await assert.rejects(()=>send('client-A'),/sqlite_archive_hash_or_size_mismatch/);
    assert.equal(inspectDb(index,db=>db.prepare('SELECT count(*) AS n FROM upload_receipts').get().n),2);
  }finally{
    await new Promise(resolve=>receiver.close(resolve));
    await fs.rm(dir,{recursive:true,force:true});
  }
});
sqliteTest('offline legacy export reconstructs the latest index, not the pre-migration backup',async()=>{
  const dir=await tempDir(),rows=[...originalRecoveryRows],app=appWith(rows),index=scopedIndex(dir,app);
  try{
    await S.captureLocal(app,'recovery',{directory:dir,incremental:true});
    await sqlCapture(app,dir);
    rows.push({path:'/home/demo/My Knowledge/new.md',ts:99,data:'after migration',id:5});
    await sqlCapture(app,dir);
    const out=path.join(dir,'export-only');
    await RI.withLock(index,async()=>{
      const store=await RS.open(index,app.appId,{enable:false});
      try{const result=await store.exportLegacy(out);assert.equal(result.record_count,4);assert.equal(result.archive_count,2);}
      finally{store.close();}
    });
    const ledger=JSON.parse(await fs.readFile(path.join(out,path.basename(index)),'utf8'));
    assert.equal(ledger.schema,RI.SCHEMA);
    assert.deepEqual([...ledger.ids].sort(),inspectDb(index,db=>db.prepare('SELECT record_id FROM recovery_records ORDER BY record_id').all().map(x=>x.record_id)));
    assert.equal(JSON.parse(await fs.readFile(index,'utf8')).schema,RS.MARKER);
    for(const a of ledger.archives)await fs.copyFile(path.join(dir,a.file_name),path.join(out,a.file_name));
    assert.equal((await RI.readIndex(path.join(out,path.basename(index)),app.appId,{scoped:true})).ids.length,4);
    assert.equal((await S.captureLocal(app,'recovery',{directory:out,incremental:true})).already_captured,true);
  }finally{await fs.rm(dir,{recursive:true,force:true});}
});
sqliteTest('uncommitted SQLite write transaction is rolled back after real process kill',async()=>{
  const dir=await tempDir(),app=appWith(),index=scopedIndex(dir,app);
  const {spawn}=require('node:child_process'),{once}=require('node:events');
  let child,exited;
  try{
    await sqlCapture(app,dir);
    const script="const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(process.argv[1]);db.exec('PRAGMA foreign_keys=ON;BEGIN IMMEDIATE');db.prepare('INSERT INTO pending_batches VALUES (1,?,?)').run('learning-coach-scoped-recovery-not-committed.jsonl.gz',new Date().toISOString());db.prepare('INSERT INTO pending_records(record_id) VALUES (?)').run('f'.repeat(64));console.log('OPEN_TRANSACTION');setInterval(()=>{},1000);";
    child=spawn(process.execPath,['-e',script,RS.dbName(index)],{stdio:['ignore','pipe','pipe']});
    exited=once(child,'exit');
    const [chunk]=await Promise.race([once(child.stdout,'data'),exited.then(x=>{throw Error('child exited '+x);})]);
    assert.match(chunk.toString(),/OPEN_TRANSACTION/);
    child.kill('SIGKILL');await exited;
    assert.equal((await sqlCapture(app,dir)).already_captured,true);
    assert.equal(inspectDb(index,db=>db.prepare('SELECT count(*) AS n FROM pending_batches').get().n),0);
    assert.equal(inspectDb(index,db=>db.prepare('PRAGMA integrity_check').get().integrity_check),'ok');
  }finally{
    if(child&&child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await exited.catch(()=>{});}
    await fs.rm(dir,{recursive:true,force:true});
  }
});
