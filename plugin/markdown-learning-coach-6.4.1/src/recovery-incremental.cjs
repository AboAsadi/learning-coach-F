'use strict';
// A local-only index of records safely archived by Learning Coach.
// Never removes/edits File Recovery snapshots; index contains SHA-256 identifiers, not note text.
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const net = require('node:net');
const os = require('node:os');
const zlib = require('node:zlib');
const { StringDecoder } = require('node:string_decoder');
const F = require('./recovery-forensics.cjs');
const SCHEMA = 'learning-coach-recovery-index-v1';
const MAX_TRACKED = 2000000;
const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');
const safeID = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);

function indexLocation(directory, appId, { scoped = false } = {}) {
  if (typeof appId !== 'string' || !appId || appId.length > 512) throw new Error('missing_stable_vault_app_id');
  return path.join(directory, (scoped ? '.learning-coach-scoped-recovery-index-' : '.learning-coach-recovery-index-') + sha256(appId).slice(0,20) + '.json');
}
async function readIndex(filename, appId, { scoped = false } = {}) {
  const archiveName = scoped
    ? /^learning-coach-scoped-recovery-[A-Za-z0-9-]+\.jsonl\.gz$/
    : /^learning-coach-recovery-incremental-[A-Za-z0-9-]+\.jsonl\.gz$/;
  let raw;
  try { raw = await fs.readFile(filename, 'utf8'); }
  catch (error) {
    if (error.code === 'ENOENT') {
      // Lost index must never silently cause duplicate collection of earlier batches.
      const orphaned = (await fs.readdir(path.dirname(filename))).some(name =>
        archiveName.test(name));
      if (orphaned) throw new Error('incremental_index_missing_but_archives_exist_refusing_reset');
      return { schema: SCHEMA, app_id_hash: sha256(appId),
        ...(scoped ? {scope:'current_vault_native_recovery'} : {}), ids: [], archives: [] };
    }
    throw error;
  }
  if (Buffer.byteLength(raw) > 150 * 1024 * 1024) throw new Error('incremental_index_exceeds_size_limit');
  let value;
  try { value = JSON.parse(raw); } catch { throw new Error('incremental_index_corrupt_refusing_reset'); }
  if (!value || value.schema !== SCHEMA || value.app_id_hash !== sha256(appId) ||
      (scoped && value.scope !== 'current_vault_native_recovery') ||
      !Array.isArray(value.ids) || !Array.isArray(value.archives) || value.ids.length > MAX_TRACKED ||
      !value.ids.every(safeID) || new Set(value.ids).size !== value.ids.length)
    throw new Error('incremental_index_incompatible_refusing_reset');
  if (value.archives.length > MAX_TRACKED || !value.archives.every(a =>
      a && typeof a.file_name === 'string' && archiveName.test(a.file_name) &&
      a.file_name === path.basename(a.file_name) && safeID(a.sha256) &&
      Number.isSafeInteger(a.bytes) && a.bytes >= 0 && Number.isSafeInteger(a.added) && a.added > 0))
    throw new Error('incremental_index_archives_invalid');
  // An index is only trustworthy while every file it claims to have archived is still present and intact.
  for (const archive of value.archives) {
    const archiveFile = path.join(path.dirname(filename), archive.file_name);
    const stat = await fs.stat(archiveFile).catch(() => null);
    if (!stat?.isFile() || stat.size !== archive.bytes)
      throw new Error('previous_incremental_archive_missing_or_modified:' + archive.file_name);
    const h = crypto.createHash('sha256');
    for await (const chunk of fsSync.createReadStream(archiveFile)) h.update(chunk);
    if (h.digest('hex') !== archive.sha256)
      throw new Error('previous_incremental_archive_hash_mismatch:' + archive.file_name);
  }
  if (value.archives.reduce((n,a)=>n+a.added,0) !== value.ids.length)
    throw new Error('incremental_index_count_mismatch');
  return value;
}
async function recordIdentity(databaseName, record) {
  if (typeof databaseName !== 'string' || !databaseName) throw new Error('incremental_database_name_unavailable');
  const key = await F.encodeStructured(record.primaryKey);
  const value = await F.encodeStructured(record.value);
  const digest = sha256(JSON.stringify(value));
  return sha256(JSON.stringify([databaseName, record.store, key, digest]));
}
async function plan(database, ledger) {
  const rows = [...database.backupRows, ...database.otherRows];
  const known = new Set(ledger.ids);
  const pending = [];
  const seenNow = new Set();
  for (const row of rows) {
    const id = await recordIdentity(database.metadata.database_name, row);
    if (seenNow.has(id)) throw new Error('duplicate_recovery_record_identity_in_database');
    seenNow.add(id);
    if (!known.has(id)) pending.push({ row, id });
  }
  if (ledger.ids.length + pending.length > MAX_TRACKED) throw new Error('incremental_index_record_limit_exceeded');
  return { pending, inspected: rows.length, alreadyArchived: rows.length - pending.length };
}
async function commit(filename, ledger, pending, archive) {
  if (!archive || !archive.file || !safeID(archive.compressed_sha256) || !Number.isInteger(archive.compressed_bytes))
    throw new Error('incremental_archive_not_complete');
  const next = { ...ledger, ids: [...ledger.ids, ...pending.map(p => p.id)],
    archives: [...ledger.archives, { file_name: path.basename(archive.file),
      sha256: archive.compressed_sha256, bytes: archive.compressed_bytes,
      committed_at_utc: new Date().toISOString(), added: pending.length }] };
  await atomicJson(filename, next);
  return next;
}
// The kernel owns the loopback listener and releases it on process exit.
// A fixed, canonical ledger-specific port is deliberately fail-closed on
// collision. Never bind a public interface, send data, or steal a live lock.
const LOCK_SCHEMA = 'learning-coach-recovery-lock-v2';
const JOURNAL_SCHEMA = 'learning-coach-recovery-transaction-v1';
const busy = () => new Error('incremental_collection_locked_check_other_obsidian_instances');
async function syncDirectory(directory) {
  // Windows does not support opening directories with Node's fs.open.
  if (process.platform === 'win32') return;
  const h = await fs.open(directory, 'r');
  try { await h.sync(); } finally { await h.close(); }
}
async function syncFile(filename) {
  const h = await fs.open(filename, 'r+');
  try { await h.sync(); } finally { await h.close(); }
}
async function atomicJson(filename, value) {
  const temp = filename + '.' + crypto.randomBytes(12).toString('hex') + '.partial';
  let handle;
  try {
    handle = await fs.open(temp, 'wx', 0o600);
    await handle.writeFile(JSON.stringify(value) + '\n', 'utf8');
    await handle.sync();
    await handle.close(); handle = null;
    await fs.rename(temp, filename);
    await syncDirectory(path.dirname(filename));
  } finally {
    if (handle) await handle.close().catch(()=>{});
    await fs.unlink(temp).catch(()=>{});
  }
}
async function readPrivateJson(filename, maxBytes) {
  const stat = await fs.lstat(filename);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size > maxBytes)
    throw new Error('incremental_private_metadata_invalid');
  return JSON.parse(await fs.readFile(filename, 'utf8'));
}
async function acquireGuard(filename) {
  let canonical = path.join(await fs.realpath(path.dirname(filename)),path.basename(filename));
  if (process.platform === 'win32' || process.platform === 'darwin') canonical=canonical.toLowerCase();
  const key=sha256(canonical);
  // A deterministic exclusive loopback port works across desktop platforms.
  // A collision delays work, never overlaps it.
  const port=32768+parseInt(key.slice(0,4),16)%16384;
  const server=net.createServer(socket=>socket.destroy());
  server.unref();
  await new Promise((resolve,reject)=>{
    const fail=error=>reject(error.code==='EADDRINUSE'?busy():error);
    server.once('error',fail);
    server.listen({host:'127.0.0.1',port,exclusive:true},()=>{
      server.removeListener('error',fail);
      resolve();
    });
  });
  return {server,key,port};
}
async function withLock(filename, work) {
  const lockName=filename+'.lock';
  const guard=await acquireGuard(filename);
  const owner={schema:LOCK_SCHEMA,key:guard.key,host:os.hostname(),
    pid:process.pid,nonce:crypto.randomBytes(16).toString('hex'),
    created_at_utc:new Date().toISOString()};
  let published=false;
  const temp=lockName+'.'+owner.nonce+'.partial';
  try {
    let old;
    try { old=await readPrivateJson(lockName,4096); }
    catch(error) {
      if(error.code!=='ENOENT') throw new Error('incremental_legacy_or_invalid_lock_requires_closed_obsidian_review');
    }
    if(old) {
      // Only this protocol's same-host marker may be reclaimed. The kernel
      // guard proves no compliant writer owns this ledger; no TTL/PID guessing.
      if(old.schema!==LOCK_SCHEMA || old.key!==guard.key || old.host!==owner.host ||
          typeof old.nonce!=='string' || !/^[a-f0-9]{32}$/.test(old.nonce))
        throw new Error('incremental_legacy_or_invalid_lock_requires_closed_obsidian_review');
      await fs.unlink(lockName);
    }
    // Publish a complete owner record atomically without replacing a legacy
    // writer's lock if it appeared during acquisition.
    await atomicJson(temp,owner);
    try { await fs.link(temp,lockName); }
    catch(error) {if(error.code==='EEXIST') throw busy(); throw error;}
    published=true;
    await syncDirectory(path.dirname(filename));
    return await work();
  } finally {
    try {
      if(published) {
        const current=await readPrivateJson(lockName,4096).catch(()=>null);
        if(current?.nonce===owner.nonce) {
          await fs.unlink(lockName);
          await syncDirectory(path.dirname(filename));
        }
      }
    } finally {
      await fs.unlink(temp).catch(()=>{});
      await new Promise(resolve=>guard.server.close(resolve));
    }
  }
}
const journalPath=filename=>filename+'.transaction.json';
const digestLedger=ledger=>sha256(JSON.stringify(ledger));
function validArchiveName(name, scoped) {
  return typeof name==='string' && path.basename(name)===name &&
    (scoped?/^learning-coach-scoped-recovery-[A-Za-z0-9-]+\.jsonl\.gz$/
      :/^learning-coach-recovery-incremental-[A-Za-z0-9-]+\.jsonl\.gz$/).test(name);
}
async function beginTransaction(filename,ledger,pending,output,{scoped=false}={}) {
  const name=path.basename(output), ids=pending.map(x=>x.id);
  if(!validArchiveName(name,scoped) || path.dirname(output)!==path.dirname(filename) ||
      !ids.length || ids.length>F.MAX_RECORDS || !ids.every(safeID) ||
      new Set(ids).size!==ids.length) throw new Error('incremental_transaction_invalid');
  // Persist the empty ledger too: a first-run crash must not look like loss of
  // an existing index. Never reset a missing index when older archives exist.
  try { await fs.lstat(filename); }
  catch(error) {if(error.code!=='ENOENT') throw error; await atomicJson(filename,ledger);}
  try { await fs.lstat(journalPath(filename)); throw new Error('incremental_transaction_already_pending'); }
  catch(error) {if(error.code!=='ENOENT') throw error;}
  await atomicJson(journalPath(filename),{schema:JOURNAL_SCHEMA,
    app_id_hash:ledger.app_id_hash,scoped,base_hash:digestLedger(ledger),archive_name:name,ids});
}
async function finishTransaction(filename) {
  await fs.unlink(journalPath(filename));
  await syncDirectory(path.dirname(filename));
}
function invalidArchive() {return new Error('incremental_interrupted_archive_invalid');}
// Validate an interrupted batch against its durable intent, not the current
// (possibly expired) Obsidian IndexedDB. Recompute record identities from
// the stored structured primary key/value; verify every line and footer.
async function verifyInterruptedArchive(file,tx,appId) {
  const stat=await fs.lstat(file);
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size<=0) throw invalidArchive();
  const input=fsSync.createReadStream(file);
  const gzip=zlib.createGunzip();
  input.on('error',e=>gzip.destroy(e));
  input.pipe(gzip);
  const decoder=new StringDecoder('utf8');
  let buffer='',total=0,header=null,footer=null,snapshots=0,rawRecords=0,bytes=0;
  const hash=crypto.createHash('sha256'),ids=new Set(),expected=new Set(tx.ids);
  const keys=new Set();
  function consume(line) {
    let row;
    try {row=JSON.parse(line);} catch(_) {throw invalidArchive();}
    if(!row||typeof row!=='object'||footer) throw invalidArchive();
    if(!header) {
      if(row.type!=='header'||row.schema!=='learning-coach-local-snapshot-v2'||
         row.vault_app_id!==appId||row.mode!==(tx.scoped?'recovery':'recovery-incremental')||
         row.recovery_incremental?.scope!==(tx.scoped?'current_vault_native_recovery':'all_recovery_stores_local_only')||
         row.recovery_incremental?.new_records!==tx.ids.length||
         typeof row.recovery_database?.database_name!=='string'||!row.recovery_database.database_name)
        throw invalidArchive();
      header=row;
    } else if(row.type==='footer') {
      footer=row; return;
    } else {
      let store;
      if(row.type==='file_recovery_snapshot') {
        store='backups'; snapshots++;
        if(typeof row.original?.data!=='string'||sha256(Buffer.from(row.original.data,'utf8'))!==row.text_sha256)
          throw invalidArchive();
        if(tx.scoped && (row.source_scope!=='current_vault'||typeof row.relative_path!=='string'||
            !/\.(md|canvas|base)$/i.test(row.relative_path)||row.relative_path.includes('\\')||
            row.relative_path.split('/').some(x=>!x||x==='..'||x.startsWith('.'))))
          throw invalidArchive();
      } else if(!tx.scoped&&row.type==='file_recovery_database_record'&&typeof row.store==='string') {
        store=row.store;rawRecords++;
      } else throw invalidArchive();
      for(const field of ['idb_key','idb_primary_key','idb_value'])
        if(row[field]?.encoding!=='idb-structured-v1'||!row[field]?.root||typeof row[field].root!=='object')
          throw invalidArchive();
      const serialized=JSON.stringify(row.idb_value), valueHash=sha256(serialized);
      const key=JSON.stringify([store,row.idb_primary_key]);
      const id=sha256(JSON.stringify([header.recovery_database.database_name,store,row.idb_primary_key,valueHash]));
      if(valueHash!==row.idb_value_sha256||keys.has(key)||!expected.has(id)||ids.has(id))
        throw invalidArchive();
      keys.add(key);ids.add(id);bytes+=Buffer.byteLength(serialized);
    }
    hash.update(line+'\n','utf8');
  }
  try {
    for await(const chunk of gzip) {
      total+=chunk.length;
      if(total>2*1024**3) throw invalidArchive();
      buffer+=decoder.write(chunk);
      let newline;
      while((newline=buffer.indexOf('\n'))!==-1) {
        const line=buffer.slice(0,newline);buffer=buffer.slice(newline+1);
        consume(line);
      }
      if(buffer.length>256*1024**2) throw invalidArchive();
    }
    buffer+=decoder.end();
    if(buffer.length||!header||!footer||footer.schema!==header.schema||
        footer.stream_sha256!==hash.digest('hex')||ids.size!==expected.size||
        footer.counts?.recovery_snapshots!==snapshots||footer.counts?.recovery_database_records!==rawRecords||
        footer.counts?.recovery_bytes!==bytes||
        ['files','folders','graph_edges','vault_bytes'].some(k=>footer.counts?.[k]!==0)) throw invalidArchive();
  } finally {input.destroy();gzip.destroy();}
  const h=crypto.createHash('sha256');
  for await(const chunk of fsSync.createReadStream(file)) h.update(chunk);
  return {file,compressed_sha256:h.digest('hex'),compressed_bytes:stat.size};
}
// A failed write may outlive Core's own retention period. Preserve intended
// record IDs until they are actually committed; never silently claim coverage.
const gapPath=filename=>filename+'.coverage-gap.json';
async function readGap(filename,appId,scoped) {
  let gap;
  try {gap=await readPrivateJson(gapPath(filename),150*1024**2);}
  catch(error) {if(error.code==='ENOENT') return null; throw new Error('incremental_coverage_gap_unreadable_preserved');}
  if(!gap||gap.schema!=='learning-coach-recovery-coverage-gap-v1'||
     gap.app_id_hash!==sha256(appId)||gap.scoped!==scoped||
     !Array.isArray(gap.ids)||gap.ids.length>MAX_TRACKED||!gap.ids.every(safeID)||
     new Set(gap.ids).size!==gap.ids.length)
    throw new Error('incremental_coverage_gap_invalid_preserved');
  return gap;
}
async function rememberGap(filename,tx,appId) {
  const old=await readGap(filename,appId,tx.scoped);
  const ids=[...new Set([...(old?.ids||[]),...tx.ids])];
  if(ids.length>MAX_TRACKED) throw new Error('incremental_coverage_gap_limit');
  await atomicJson(gapPath(filename),{schema:'learning-coach-recovery-coverage-gap-v1',
    app_id_hash:tx.app_id_hash,scoped:tx.scoped,ids});
}
async function coverageWarning(filename,appId,{scoped=false}={}) {
  const gap=await readGap(filename,appId,scoped);
  if(!gap) return null;
  const ledger=await readIndex(filename,appId,{scoped});
  const seen=new Set(ledger.ids),missing=gap.ids.filter(id=>!seen.has(id));
  if(!missing.length) {
    await fs.unlink(gapPath(filename));
    await syncDirectory(path.dirname(filename));
    return null;
  }
  if(missing.length!==gap.ids.length) await atomicJson(gapPath(filename),{...gap,ids:missing});
  return 'interrupted_recovery_records_not_yet_preserved:'+missing.length;
}
async function recoverTransaction(filename,appId,{scoped=false}={}) {
  let tx;
  try {tx=await readPrivateJson(journalPath(filename),16*1024**2);}
  catch(error) {if(error.code==='ENOENT') return false; throw new Error('incremental_transaction_unreadable_preserved');}
  if(!tx||tx.schema!==JOURNAL_SCHEMA||tx.app_id_hash!==sha256(appId)||tx.scoped!==scoped||
      !validArchiveName(tx.archive_name,scoped)||!safeID(tx.base_hash)||
      !Array.isArray(tx.ids)||!tx.ids.length||tx.ids.length>F.MAX_RECORDS||
      !tx.ids.every(safeID)||new Set(tx.ids).size!==tx.ids.length)
    throw new Error('incremental_transaction_invalid_preserved');
  const ledger=await readIndex(filename,appId,{scoped});
  const output=path.join(path.dirname(filename),tx.archive_name), partial=output+'.partial';
  const existing=ledger.archives.find(a=>a.file_name===tx.archive_name);
  if(existing) {
    // Index commit happened but journal cleanup was interrupted.
    const ids=new Set(ledger.ids);
    if(existing.added!==tx.ids.length||!tx.ids.every(id=>ids.has(id)))
      throw new Error('incremental_transaction_commit_conflict');
    const verified=await verifyInterruptedArchive(output,tx,appId);
    if(verified.compressed_sha256!==existing.sha256||verified.compressed_bytes!==existing.bytes)
      throw new Error('incremental_transaction_commit_conflict');
    await finishTransaction(filename);
    return true;
  }
  const knownIds=new Set(ledger.ids);
  if(digestLedger(ledger)!==tx.base_hash||tx.ids.some(id=>knownIds.has(id)))
    throw new Error('incremental_transaction_base_conflict');
  let file=output;
  try {await fs.lstat(output);}
  catch(error) {
    if(error.code!=='ENOENT') throw error;
    file=partial;
    try {await fs.lstat(partial);}
    catch(e) {if(e.code!=='ENOENT')throw e; await rememberGap(filename,tx,appId);await finishTransaction(filename);return false;}
  }
  let archive;
  try {archive=await verifyInterruptedArchive(file,tx,appId);}
  catch(error) {
    if(file!==partial||!(['Z_BUF_ERROR','Z_DATA_ERROR'].includes(error.code)||error.message==='incremental_interrupted_archive_invalid'))
      throw error;
    // Preserve incomplete bytes for diagnostics, never upload them or mark
    // their planned IDs collected. Retry against still-available Core history.
    await rememberGap(filename,tx,appId);
    await fs.rename(partial,partial+'.interrupted-'+crypto.randomBytes(8).toString('hex'));
    await syncDirectory(path.dirname(filename));
    await finishTransaction(filename);
    return 'incomplete_preserved';
  }
  await syncFile(file);
  if(file===partial) {await fs.rename(partial,output);await syncDirectory(path.dirname(filename));}
  archive.file=output;
  await commit(filename,ledger,tx.ids.map(id=>({id})),archive);
  await finishTransaction(filename);
  return true;
}
module.exports = { SCHEMA, sha256, indexLocation, readIndex, recordIdentity, plan, commit, withLock,
  syncDirectory,syncFile,atomicJson,readPrivateJson,readGap,verifyInterruptedArchive,
  beginTransaction,finishTransaction,recoverTransaction,coverageWarning };
