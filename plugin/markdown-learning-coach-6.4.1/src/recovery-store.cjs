'use strict';
// Scoped automatic Recovery metadata only. No note text, credentials, or
// outbound network access. Archive format and original Core IDB stay unchanged.
const fs=require('node:fs/promises');
const fsSync=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const Legacy=require('./recovery-incremental.cjs');
const SCHEMA=1, MARKER='learning-coach-recovery-sqlite-v1';
const MAX_TRACKED=2000000, MAX_BATCH=100000, SLICE=250;
const AUDIT_INTERVAL=24*60*60*1000;
const hash=Legacy.sha256, safeID=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const validName=n=>typeof n==='string'&&/^learning-coach-scoped-recovery-[A-Za-z0-9-]+\.jsonl\.gz$/.test(n);
const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
const dbName=index=>index+'.sqlite3';
const markerError=()=>new Error('recovery_sqlite_migration_marker_or_database_mismatch');
let cachedRuntime;
function runtime() {
  if(cachedRuntime!==undefined) return cachedRuntime;
  try {
    const {DatabaseSync}=require('node:sqlite');
    const probe=new DatabaseSync(':memory:');
    try {probe.prepare('SELECT 1 AS n').get();} finally {probe.close();}
    cachedRuntime=DatabaseSync;
  } catch(error) {
    // Only feature detection may choose JSON; failures opening a real database
    // must never be classified as runtime incompatibility.
    cachedRuntime=null;
  }
  return cachedRuntime;
}
async function exists(file) {
  try {
    const st=await fs.lstat(file);
    if(!st.isFile()||st.isSymbolicLink())throw Error('recovery_sqlite_unsafe_metadata_path');
    return true;
  } catch(e){if(e.code==='ENOENT')return false;throw e;}
}
async function readMarker(index) {
  if(!await exists(index))return null;
  const st=await fs.stat(index);
  // Legacy v1 can be large; inspect its short canonical prefix instead of
  // loading the whole ledger each minute. Unrecognized JSON is checked by v1.
  if(st.size>4096)return null;
  let raw;
  try {raw=await Legacy.readPrivateJson(index,4096);}
  catch(error) {if(error instanceof SyntaxError)return null;throw error;}
  return raw?.schema===MARKER?raw:null;
}
async function hasSqliteState(index) {
  const present=await exists(dbName(index));
  // A missing main DB must not allow SQLite to create a new empty database.
  if(present)return true;
  if(await readMarker(index))return true;
  for(const suffix of ['-wal','-shm','-journal'])
    if(await exists(dbName(index)+suffix))return true;
  return false;
}
function init(db) {
  db.exec('PRAGMA foreign_keys=ON; PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=50; PRAGMA synchronous=FULL;');
}
const DDL=`
CREATE TABLE metadata(key TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;
CREATE TABLE archives(
  name TEXT PRIMARY KEY, sha256 TEXT NOT NULL UNIQUE CHECK(length(sha256)=64),
  bytes INTEGER NOT NULL CHECK(bytes>0), added INTEGER NOT NULL CHECK(added>0),
  committed_at TEXT NOT NULL, mtime REAL NOT NULL, ctime REAL NOT NULL,
  verified_at INTEGER NOT NULL
) STRICT;
CREATE TABLE recovery_records(
  record_id TEXT PRIMARY KEY CHECK(length(record_id)=64),
  archive_name TEXT NOT NULL REFERENCES archives(name)
) STRICT, WITHOUT ROWID;
CREATE INDEX records_by_archive ON recovery_records(archive_name);
CREATE INDEX archives_by_verification ON archives(verified_at,name);
CREATE TABLE pending_batches(
  singleton INTEGER PRIMARY KEY CHECK(singleton=1), archive_name TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
) STRICT;
CREATE TABLE pending_records(
  record_id TEXT PRIMARY KEY CHECK(length(record_id)=64),
  batch INTEGER NOT NULL DEFAULT 1 REFERENCES pending_batches(singleton) ON DELETE CASCADE
) STRICT, WITHOUT ROWID;
CREATE TABLE coverage_gaps(record_id TEXT PRIMARY KEY CHECK(length(record_id)=64)) STRICT, WITHOUT ROWID;
CREATE TABLE upload_receipts(
  client_id TEXT NOT NULL, endpoint TEXT NOT NULL, sha256 TEXT NOT NULL REFERENCES archives(sha256),
  bytes INTEGER NOT NULL CHECK(bytes>0), received_at TEXT NOT NULL, status TEXT NOT NULL,
  PRIMARY KEY(client_id,endpoint,sha256)
) STRICT, WITHOUT ROWID;
PRAGMA user_version=1;`;
function meta(db,key){return db.prepare('SELECT value FROM metadata WHERE key=?').get(key)?.value;}
async function transaction(db,work) {
  db.exec('BEGIN IMMEDIATE');
  try {const result=await work();db.exec('COMMIT');return result;}
  catch(e){try{db.exec('ROLLBACK');}catch(_){}throw e;}
}
async function insertIDs(stmt,ids,...args) {
  for(let i=0;i<ids.length;i++){
    if(!safeID(ids[i]))throw Error('recovery_sqlite_invalid_record_id');
    stmt.run(ids[i],...args);
    if((i+1)%SLICE===0)await yieldUI();
  }
}
async function statArchive(directory,name) {
  if(!validName(name))throw Error('recovery_sqlite_invalid_archive_name');
  let stat;
  try {stat=await fs.lstat(path.join(directory,name));}
  catch(e){if(e.code==='ENOENT')throw Error('previous_incremental_archive_missing_or_modified:'+name);throw e;}
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size<=0)
    throw Error('previous_incremental_archive_missing_or_modified:'+name);
  return stat;
}
async function archiveDigest(file) {
  const h=crypto.createHash('sha256');
  for await(const chunk of fsSync.createReadStream(file))h.update(chunk);
  return h.digest('hex');
}
const putArchive=db=>db.prepare('INSERT INTO archives VALUES (?,?,?,?,?,?,?,?)');
function addArchive(db,archive,stat,added,committedAt) {
  if(!validName(path.basename(archive.file))||!safeID(archive.compressed_sha256)||
     !Number.isSafeInteger(archive.compressed_bytes)||archive.compressed_bytes!==stat.size)
    throw Error('recovery_sqlite_invalid_completed_archive');
  putArchive(db).run(path.basename(archive.file),archive.compressed_sha256,stat.size,added,
    committedAt||new Date().toISOString(),stat.mtimeMs,stat.ctimeMs,Date.now());
}
async function legacySource(index,appId) {
  const ledger=await Legacy.readIndex(index,appId,{scoped:true});
  const gap=await Legacy.readGap(index,appId,true);
  return {ledger,gap,digest:hash(JSON.stringify([ledger,gap]))};
}
async function legacyReceipts(index,appId) {
  const file=path.join(path.dirname(index),'.learning-coach-upload-receipts-'+hash(appId).slice(0,20)+'.json');
  if(!await exists(file))return [];
  const data=await Legacy.readPrivateJson(file,20*1024**2);
  if(data?.schema!=='learning-coach-snapshot-upload-receipts-v1'||data.vault_hash!==hash(appId)||
     !Array.isArray(data.receipts)||data.receipts.length>50000||
     !data.receipts.every(r=>safeID(r.sha256)&&typeof r.endpoint==='string'&&
       Number.isSafeInteger(r.bytes)&&r.bytes>0&&typeof r.received_at_utc==='string'))
    throw Error('recovery_sqlite_legacy_receipts_invalid');
  return data.receipts;
}
function validate(db,appId) {
  if(db.prepare('PRAGMA user_version').get().user_version!==SCHEMA||
     meta(db,'vault_hash')!==hash(appId)||meta(db,'scope')!=='current_vault_native_recovery'||
     meta(db,'migration_complete')!=='yes'||!safeID(meta(db,'legacy_digest'))||
     !safeID(meta(db,'migration_id')))throw markerError();
  // Prepare all tables now, not only when first used.
  for(const table of ['archives','recovery_records','pending_batches','pending_records','coverage_gaps','upload_receipts'])
    db.prepare('SELECT 1 FROM '+table+' LIMIT 1').get();
}
async function migrate(index,appId,DatabaseSync) {
  // Caller holds the same kernel mutex/legacy marker as beta.7.
  await Legacy.recoverTransaction(index,appId,{scoped:true});
  const source=await legacySource(index,appId), {ledger,gap}=source;
  const receipts=await legacyReceipts(index,appId);
  const backup=index+'.legacy-v1-'+source.digest+'.json';
  if(!await exists(backup))await Legacy.atomicJson(backup,{ledger,gap});
  else {
    const saved=await Legacy.readPrivateJson(backup,300*1024**2);
    if(hash(JSON.stringify([saved.ledger,saved.gap]))!==source.digest)
      throw Error('recovery_sqlite_legacy_backup_mismatch');
  }
  const dest=dbName(index), temp=dest+'.migration-'+crypto.randomBytes(12).toString('hex');
  const fh=await fs.open(temp,'wx',0o600);await fh.close();
  let db;
  try {
    db=new DatabaseSync(temp);
    init(db);
    db.exec('PRAGMA journal_mode=DELETE');
    await transaction(db,async()=>{
      db.exec(DDL);
      const put=db.prepare('INSERT INTO metadata VALUES (?,?)');
      for(const [k,v] of Object.entries({vault_hash:hash(appId),scope:'current_vault_native_recovery',
        legacy_digest:source.digest,migration_id:crypto.randomBytes(32).toString('hex')}))put.run(k,v);
      let offset=0;
      const directory=path.dirname(index);
      const insert=db.prepare('INSERT INTO recovery_records VALUES (?,?)');
      for(const a of ledger.archives) {
        const ids=ledger.ids.slice(offset,offset+a.added);
        const file=path.join(directory,a.file_name);
        const archive=await Legacy.verifyInterruptedArchive(file,{scoped:true,ids},appId);
        if(archive.compressed_sha256!==a.sha256||archive.compressed_bytes!==a.bytes)
          throw Error('recovery_sqlite_migration_archive_mismatch');
        const stat=await statArchive(directory,a.file_name);
        addArchive(db,archive,stat,ids.length,a.committed_at_utc);
        await insertIDs(insert,ids,a.file_name);
        offset+=ids.length;
      }
      if(offset!==ledger.ids.length||db.prepare('SELECT count(*) AS n FROM recovery_records').get().n!==ledger.ids.length)
        throw Error('recovery_sqlite_migration_count_mismatch');
      const receipt=db.prepare('INSERT OR REPLACE INTO upload_receipts VALUES (?,?,?,?,?,?)');
      const match=db.prepare('SELECT bytes FROM archives WHERE sha256=?');
      for(let i=0;i<receipts.length;i++){
        const r=receipts[i];
        if(match.get(r.sha256)?.bytes===r.bytes)
          // The old receipt format had no client ID. It is a historical hint
          // only; a GET authenticated as the current client must confirm it.
          receipt.run('',r.endpoint,r.sha256,r.bytes,r.received_at_utc,'legacy_unverified');
        if((i+1)%SLICE===0)await yieldUI();
      }
      await insertIDs(db.prepare('INSERT INTO coverage_gaps VALUES (?)'),gap?.ids||[]);
      db.exec('DELETE FROM coverage_gaps WHERE record_id IN (SELECT record_id FROM recovery_records)');
      put.run('migration_complete','yes');
    });
    if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||
       db.prepare('PRAGMA foreign_key_check').all().length)throw Error('recovery_sqlite_migration_integrity_failed');
    db.close();db=null;
    await Legacy.syncFile(temp);
    // Never replace a previously published database.
    await fs.link(temp,dest);await Legacy.syncDirectory(path.dirname(dest));
  } finally {
    if(db)db.close();
    await fs.unlink(temp).catch(()=>{});
    await fs.unlink(temp+'-journal').catch(()=>{});
  }
}
class RecoveryStore {
  constructor(db,index,appId){this.db=db;this.index=index;this.appId=appId;this.directory=path.dirname(index);}
  close(){this.db.close();}
  async auditArchives(now=Date.now()) {
    // Every run checks existence/size/metadata; only changed files and up to
    // four oldest overdue archives need content hashing. Never prune history.
    let cursor='', periodic=0;
    const get=this.db.prepare('SELECT * FROM archives WHERE name>? ORDER BY name LIMIT 250');
    const update=this.db.prepare('UPDATE archives SET mtime=?,ctime=?,verified_at=? WHERE name=?');
    for(;;){
      const rows=get.all(cursor);
      if(!rows.length)break;
      for(const a of rows){
        const st=await statArchive(this.directory,a.name);
        if(st.size!==a.bytes)throw Error('previous_incremental_archive_missing_or_modified:'+a.name);
        if(st.mtimeMs!==a.mtime||st.ctimeMs!==a.ctime){
          if(await archiveDigest(path.join(this.directory,a.name))!==a.sha256)
            throw Error('previous_incremental_archive_hash_mismatch:'+a.name);
          update.run(st.mtimeMs,st.ctimeMs,now,a.name);
        }
        cursor=a.name;
      }
      await yieldUI();
    }
    for(const a of this.db.prepare('SELECT * FROM archives WHERE verified_at<=? ORDER BY verified_at,name LIMIT 4').all(now-AUDIT_INTERVAL)){
      if(await archiveDigest(path.join(this.directory,a.name))!==a.sha256)
        throw Error('previous_incremental_archive_hash_mismatch:'+a.name);
      const st=await statArchive(this.directory,a.name);
      if(st.size!==a.bytes)throw Error('previous_incremental_archive_missing_or_modified:'+a.name);
      update.run(st.mtimeMs,st.ctimeMs,now,a.name);periodic++;
    }
    return periodic;
  }
  async plan(database){
    const rows=[...database.backupRows,...database.otherRows], seen=new Set(),pending=[];
    const lookup=this.db.prepare('SELECT 1 FROM recovery_records WHERE record_id=?');
    for(let i=0;i<rows.length;i++){
      const row=rows[i],id=await Legacy.recordIdentity(database.metadata.database_name,row);
      if(seen.has(id))throw Error('duplicate_recovery_record_identity_in_database');
      seen.add(id);
      if(!lookup.get(id))pending.push({row,id});
      if((i+1)%SLICE===0)await yieldUI();
    }
    if(pending.length>MAX_BATCH||this.db.prepare('SELECT count(*) AS n FROM recovery_records').get().n+pending.length>MAX_TRACKED)
      throw Error('incremental_index_record_limit_exceeded');
    return {pending,inspected:rows.length,alreadyArchived:rows.length-pending.length};
  }
  async begin(pending,output){
    const name=path.basename(output),ids=pending.map(x=>x.id);
    if(!validName(name)||path.dirname(output)!==this.directory||!ids.length||ids.length>MAX_BATCH||
       new Set(ids).size!==ids.length)throw Error('recovery_sqlite_invalid_pending_batch');
    await transaction(this.db,async()=>{
      this.db.prepare('INSERT INTO pending_batches VALUES (1,?,?)').run(name,new Date().toISOString());
      await insertIDs(this.db.prepare('INSERT INTO pending_records(record_id) VALUES (?)'),ids);
    });
  }
  pending(){
    const b=this.db.prepare('SELECT archive_name FROM pending_batches WHERE singleton=1').get();
    if(!b)return null;
    const ids=this.db.prepare('SELECT record_id FROM pending_records ORDER BY record_id').all().map(x=>x.record_id);
    if(!validName(b.archive_name)||!ids.length||ids.length>MAX_BATCH)throw Error('recovery_sqlite_invalid_pending_batch');
    return {scoped:true,archive_name:b.archive_name,ids};
  }
  async commit(archive){
    const tx=this.pending();
    if(!tx||path.basename(archive.file)!==tx.archive_name)throw Error('recovery_sqlite_pending_batch_mismatch');
    const verified=await Legacy.verifyInterruptedArchive(archive.file,tx,this.appId);
    if(verified.compressed_sha256!==archive.compressed_sha256||verified.compressed_bytes!==archive.compressed_bytes)
      throw Error('recovery_sqlite_completed_archive_mismatch');
    const st=await statArchive(this.directory,tx.archive_name);
    await transaction(this.db,async()=>{
      addArchive(this.db,verified,st,tx.ids.length);
      await insertIDs(this.db.prepare('INSERT INTO recovery_records VALUES (?,?)'),tx.ids,tx.archive_name);
      this.db.exec('DELETE FROM coverage_gaps WHERE record_id IN (SELECT record_id FROM pending_records); DELETE FROM pending_batches;');
    });
  }
  async rememberGap(){
    await transaction(this.db,async()=>{
      this.db.exec('INSERT OR IGNORE INTO coverage_gaps SELECT record_id FROM pending_records');
      if(this.db.prepare('SELECT count(*) AS n FROM coverage_gaps').get().n>MAX_TRACKED)
        throw Error('recovery_sqlite_coverage_gap_limit');
    });
  }
  async recover(){
    const tx=this.pending();
    if(!tx)return false;
    const output=path.join(this.directory,tx.archive_name),partial=output+'.partial';
    const file=await exists(output)?output:await exists(partial)?partial:null;
    if(!file){
      await this.rememberGap();
      this.db.exec('DELETE FROM pending_batches');return false;
    }
    let archive;
    try {archive=await Legacy.verifyInterruptedArchive(file,tx,this.appId);}
    catch(e){
      if(file!==partial||!(['Z_BUF_ERROR','Z_DATA_ERROR'].includes(e.code)||e.message==='incremental_interrupted_archive_invalid'))throw e;
      await this.rememberGap();
      await fs.rename(partial,partial+'.interrupted-'+crypto.randomBytes(8).toString('hex'));
      await Legacy.syncDirectory(this.directory);
      this.db.exec('DELETE FROM pending_batches');return 'incomplete_preserved';
    }
    await Legacy.syncFile(file);
    if(file===partial){await fs.rename(partial,output);await Legacy.syncDirectory(this.directory);}
    archive.file=output;
    await this.commit(archive);return true;
  }
  warning(){
    const n=this.db.prepare('SELECT count(*) AS n FROM coverage_gaps').get().n;
    return n?'interrupted_recovery_records_not_yet_preserved:'+n:null;
  }
  // Explicit offline export for controlled downgrade. Verify all archived
  // content, not only metadata; do not activate the exported ledger or delete DB.
  async exportLegacy(output){
    if(this.pending())throw Error('recovery_sqlite_rollback_pending_batch');
    const ids=[],archives=[];
    const lookup=this.db.prepare('SELECT record_id FROM recovery_records WHERE archive_name=? ORDER BY record_id');
    for(const a of this.db.prepare('SELECT * FROM archives ORDER BY committed_at,name').iterate()){
      const batchIds=lookup.all(a.name).map(x=>x.record_id);
      if(batchIds.length!==a.added||batchIds.length>MAX_BATCH)throw Error('recovery_sqlite_rollback_count_mismatch');
      const verified=await Legacy.verifyInterruptedArchive(path.join(this.directory,a.name),{scoped:true,ids:batchIds},this.appId);
      if(verified.compressed_sha256!==a.sha256||verified.compressed_bytes!==a.bytes)
        throw Error('recovery_sqlite_rollback_archive_mismatch');
      for(const id of batchIds)ids.push(id);
      archives.push({file_name:a.name,sha256:a.sha256,bytes:a.bytes,committed_at_utc:a.committed_at,added:a.added});
    }
    if(ids.length!==this.db.prepare('SELECT count(*) AS n FROM recovery_records').get().n)
      throw Error('recovery_sqlite_rollback_count_mismatch');
    const ledger={schema:Legacy.SCHEMA,app_id_hash:hash(this.appId),scope:'current_vault_native_recovery',ids,archives};
    const gaps=this.db.prepare('SELECT record_id FROM coverage_gaps ORDER BY record_id').all().map(x=>x.record_id);
    const originalReceipts=await legacyReceipts(this.index,this.appId);
    const byKey=new Map(originalReceipts.map(r=>[JSON.stringify([r.endpoint,r.sha256]),r]));
    for(const r of this.db.prepare("SELECT endpoint,sha256,bytes,received_at,status FROM upload_receipts WHERE client_id<>'' ORDER BY received_at").iterate())
      byKey.set(JSON.stringify([r.endpoint,r.sha256]),{endpoint:r.endpoint,sha256:r.sha256,bytes:r.bytes,
        received_at_utc:r.received_at,receipt_status:r.status});
    const receipts=[...byKey.values()];
    if(receipts.length>50000)throw Error('recovery_sqlite_rollback_receipt_limit');
    // Old readers cap the JSON index at 150 MiB; never export a file they
    // cannot read. Export in a newly created directory to avoid overwrites.
    if(Buffer.byteLength(JSON.stringify(ledger))>150*1024**2)
      throw Error('recovery_sqlite_rollback_index_too_large');
    await fs.mkdir(output,{mode:0o700});
    await Legacy.atomicJson(path.join(output,path.basename(this.index)),ledger);
    if(gaps.length)await Legacy.atomicJson(path.join(output,path.basename(this.index)+'.coverage-gap.json'),
      {schema:'learning-coach-recovery-coverage-gap-v1',app_id_hash:hash(this.appId),scoped:true,ids:gaps});
    await Legacy.atomicJson(path.join(output,'.learning-coach-upload-receipts-'+hash(this.appId).slice(0,20)+'.json'),
      {schema:'learning-coach-snapshot-upload-receipts-v1',vault_hash:hash(this.appId),receipts});
    const result={record_count:ids.length,archive_count:archives.length,unresolved_gaps:gaps.length,receipt_count:receipts.length};
    await Legacy.atomicJson(path.join(output,'EXPORT-COMPLETE.json'),result);
    return result;
  }
  receiptAdapter(filename,clientId){
    if(typeof clientId!=='string'||!clientId||clientId.length>512)throw Error('recovery_sqlite_receipt_client_identity_required');
    const a=this.db.prepare('SELECT sha256,bytes FROM archives WHERE name=?').get(path.basename(filename));
    if(!a)throw Error('recovery_sqlite_archive_not_committed');
    return {expected:a,
      find:(endpoint,sha,bytes)=>!!this.db.prepare('SELECT 1 FROM upload_receipts WHERE client_id IN (?,?) AND endpoint=? AND sha256=? AND bytes=?').get(clientId,'',endpoint,sha,bytes),
      save:r=>{
        if(r.sha256!==a.sha256||r.bytes!==a.bytes)throw Error('recovery_sqlite_receipt_archive_mismatch');
        this.db.prepare('INSERT OR REPLACE INTO upload_receipts VALUES (?,?,?,?,?,?)').run(clientId,r.endpoint,r.sha256,r.bytes,r.received_at_utc,r.receipt_status);
      }};
  }
}
// Must be called under Legacy.withLock(index,...). No fallback after any
// database/marker exists. If publication was interrupted, compare the source
// exactly before finishing the marker, never overwrite an advanced v1 index.
async function open(index,appId,{enable=true}={}){
  const existing=await hasSqliteState(index), DatabaseSync=runtime();
  if(!existing&&!enable)return null;
  if(!DatabaseSync){
    if(existing)throw Error('recovery_sqlite_runtime_required_after_migration');
    return null;
  }
  const dest=dbName(index);
  let marker=await readMarker(index);
  if(!await exists(dest)){
    if(existing||marker)throw markerError();
    await migrate(index,appId,DatabaseSync);
  }
  for(const suffix of ['-wal','-shm','-journal'])await exists(dest+suffix);
  // A disappeared main file is never intentionally recreated.
  if(!await exists(dest))throw markerError();
  const db=new DatabaseSync(dest);
  try {
    init(db);validate(db,appId);
    if(marker){
      if(marker.vault_hash!==hash(appId)||marker.database!==path.basename(dest)||
         marker.migration_id!==meta(db,'migration_id'))throw markerError();
    }else{
      const source=await legacySource(index,appId);
      if(source.digest!==meta(db,'legacy_digest')||await exists(index+'.transaction.json'))throw markerError();
      await Legacy.atomicJson(index,{schema:MARKER,vault_hash:hash(appId),
        database:path.basename(dest),migration_id:meta(db,'migration_id')});
    }
    if(db.prepare('PRAGMA journal_mode=WAL').get().journal_mode!=='wal')
      throw Error('recovery_sqlite_wal_unavailable');
    return new RecoveryStore(db,index,appId);
  }catch(e){db.close();throw e;}
}
async function withReceiptStore(index,appId,filename,clientId,work){
  if(!await hasSqliteState(index))return work(null);
  return Legacy.withLock(index,async()=>{
    const store=await open(index,appId,{enable:false});
    if(!store)throw markerError();
    try {return await work(store.receiptAdapter(filename,clientId));}
    finally {store.close();}
  });
}
module.exports={open,hasSqliteState,withReceiptStore,dbName,runtime,SCHEMA,MARKER};
