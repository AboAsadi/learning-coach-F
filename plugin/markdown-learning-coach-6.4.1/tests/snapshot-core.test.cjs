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
    ['Assets/exam.pdf', Buffer.from([0, 255, 100, 0, 0, 77])],
    ['.obsidian/plugins/private.json', Buffer.from('SECRET')],
  ]);
  const allFiles = files || [...contents].map(([p,b]) => ({path:p,stat:{size:b.byteLength}}));
  let checks = 0;
  return {
    getFiles() { return allFiles; },
    getAllFolders() { return [{path:'School'}, {path:'Assets'}, {path:'.obsidian'}]; },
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
    files:2,folders:2,planned_bytes:Buffer.byteLength('سلام\r\n# اتم\n')+6,
    scope:'obsidian_visible_files_excluding_hidden_dotpaths'});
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
test('vault bytes and File Recovery contents preserve CRLF, Unicode, PDF, duplicates and hashes', async () => {
  const dir=await tempDir();
  try {
    const app=appWith();
    const result=await S.captureLocal(app,'both',{directory:dir});
    assert.equal(result.counts.files,2);
    assert.equal(result.counts.folders,2);
    assert.equal(result.counts.recovery_snapshots,3);
    assert.equal(result.counts.graph_edges,1);
    assert.equal(result.excluded_recovery_records,1);
    const rows=await unpack(result.file);
    assert.equal(rows[0].type,'header');
    assert.equal(rows.at(-1).type,'footer');
    const md=rows.find(x=>x.type==='file'&&x.path.endsWith('شیمی.md'));
    assert.equal(Buffer.from(md.base64,'base64').toString('utf8'),'سلام\r\n# اتم\n');
    assert.equal(md.sha256,sha(Buffer.from(md.base64,'base64')));
    const pdf=rows.find(x=>x.type==='file'&&x.path.endsWith('.pdf'));
    assert.deepEqual([...Buffer.from(pdf.base64,'base64')],[0,255,100,0,0,77]);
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
    assert.equal(result.counts.files,2);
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
    const file={path:'huge.pdf',stat:{size:S.LIMITS.maxFileBytes+1}};
    const vault=makeVault({files:[file]});
    await assert.rejects(()=>S.captureLocal({vault},'vault',{directory:dir}),/per_file_limit/);
    assert.deepEqual(await fs.readdir(dir),[]);
  } finally {await fs.rm(dir,{recursive:true,force:true});}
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
