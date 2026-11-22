'use strict';
// A local-only index of records safely archived by Learning Coach.
// Never removes/edits File Recovery snapshots; index contains SHA-256 identifiers, not note text.
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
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
  const temp = filename + '.' + crypto.randomBytes(8).toString('hex') + '.partial';
  try {
    await fs.writeFile(temp, JSON.stringify(next) + '\n', { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    await fs.rename(temp, filename);
  } catch (error) { await fs.unlink(temp).catch(() => {}); throw error; }
  return next;
}
async function withLock(filename, work) {
  const lockName = filename + '.lock';
  let handle;
  try { handle = await fs.open(lockName, 'wx', 0o600); }
  catch (error) { if (error.code === 'EEXIST') throw new Error('incremental_collection_locked_check_other_obsidian_instances'); throw error; }
  try { return await work(); }
  finally { await handle.close(); await fs.unlink(lockName).catch(() => {}); }
}
module.exports = { SCHEMA, sha256, indexLocation, readIndex, recordIdentity, plan, commit, withLock };
