'use strict';
// Local-only, read-only Vault and core File Recovery capture.
// No outbound HTTP, fetch, Telemetry, GitHub or write-to-Vault APIs.
// Incremental collection uses a local kernel-owned loopback mutex.
const fs = require('node:fs');
const fsPromises = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const RecoveryForensics = require('./recovery-forensics.cjs');
const RecoveryIncremental = require('./recovery-incremental.cjs');
const RecoverySqlite = require('./recovery-store.cjs');

const SCHEMA = 'learning-coach-local-snapshot-v2';
const LIMITS = Object.freeze({ maxFiles: 25000, maxFileBytes: 512 * 1024 ** 2,
  maxVaultBytes: 2 * 1024 ** 3, maxRecoveryRows: 100000,
  maxRecoveryTextBytes: 512 * 1024 ** 2 });
const CONTENT_TYPES = new Set(['vault', 'recovery', 'both', 'recovery-all', 'recovery-incremental']);
// Only first-class Obsidian documents enter normal Vault/team snapshots.
// Media attachments remain untouched in the Vault; their folder topology and links survive.
const isObsidianNativePath = value => typeof value === 'string' && /\.(?:md|canvas|base)$/i.test(value);
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const safePath = value => typeof value === 'string' && value !== '' &&
  !value.startsWith('/') && !value.includes('\\') &&
  !value.split('/').some(part => !part || part === '.' || part === '..' || part.startsWith('.'));

function validateFolderPath(value) {
  return value === '/' || value === '' || safePath(value);
}
function basePathForVault(app) {
  const adapter = app && app.vault && app.vault.adapter;
  const raw = typeof adapter?.getBasePath === 'function' ? adapter.getBasePath() : adapter?.basePath;
  if (typeof raw !== 'string' || !raw || !path.isAbsolute(raw)) {
    // On Windows, path.isAbsolute under Linux tests does not recognize Win32 paths.
    if (typeof raw !== 'string' || !path.win32.isAbsolute(raw)) {
      throw new Error('vault_absolute_path_unavailable');
    }
  }
  return raw;
}

function choosePathOps(basePath) {
  return path.win32.isAbsolute(basePath) ? path.win32 : path.posix;
}

// Check containment on the appropriate OS path grammar. No raw prefix matching.
// Unknown/relative File Recovery paths are NOT treated as belonging to this Vault.
function recoveryRelativePath(absoluteSnapshotPath, vaultBasePath, options = {}) {
  if (typeof absoluteSnapshotPath !== 'string' || !absoluteSnapshotPath ||
      typeof vaultBasePath !== 'string' || !vaultBasePath) return null;
  const p = choosePathOps(vaultBasePath);
  if (!p.isAbsolute(absoluteSnapshotPath)) {
    // Obsidian versions storing per-vault `appId-backup` databases use relative paths.
    return options.allowRelative === true && safePath(absoluteSnapshotPath) ? absoluteSnapshotPath : null;
  }
  const base = p.resolve(vaultBasePath);
  const candidate = p.resolve(absoluteSnapshotPath);
  const rel = p.relative(base, candidate);
  if (!rel || p.isAbsolute(rel) || rel === '..' || rel.startsWith('..' + p.sep)) return null;
  const normalized = rel.split(p.sep).join('/');
  return safePath(normalized) ? normalized : null;
}

function stableFileList(vault) {
  if (!vault || typeof vault.getFiles !== 'function') throw new Error('vault_api_unavailable');
  const raw = vault.getFiles();
  if (!Array.isArray(raw)) throw new Error('vault_file_list_unavailable');
  const seen = new Set();
  const files = [];
  let plannedBytes = 0;
  for (const file of raw) {
    if (!safePath(file?.path) || !isObsidianNativePath(file.path)) continue; // Hidden files and binary attachments excluded.
    if (seen.has(file.path)) throw new Error('duplicate_vault_file_path');
    seen.add(file.path);
    const size = file.stat?.size;
    if (!Number.isSafeInteger(size) || size < 0) throw new Error('invalid_vault_file_stat:' + file.path);
    if (size > LIMITS.maxFileBytes) throw new Error('file_exceeds_per_file_limit:' + file.path);
    plannedBytes += size;
    if (plannedBytes > LIMITS.maxVaultBytes) throw new Error('vault_exceeds_total_limit');
    files.push(file);
    if (files.length > LIMITS.maxFiles) throw new Error('vault_exceeds_file_count_limit');
  }
  files.sort((a, b) => a.path.localeCompare(b.path));
  return { files, plannedBytes };
}

function stableFolders(vault) {
  const raw = typeof vault.getAllFolders === 'function' ? vault.getAllFolders(false) :
    typeof vault.getAllLoadedFiles === 'function' ?
      vault.getAllLoadedFiles().filter(f => Array.isArray(f?.children)) : [];
  if (!Array.isArray(raw)) throw new Error('vault_folder_list_unavailable');
  return [...new Set(raw.map(f => f.path).filter(validateFolderPath))]
    .filter(Boolean).sort((a, b) => a.localeCompare(b));
}

function inspectVault(app) {
  const {files, plannedBytes} = stableFileList(app.vault);
  const folders = stableFolders(app.vault);
  return { files: files.length, folders: folders.length, planned_bytes: plannedBytes,
    scope: 'obsidian_native_md_canvas_base_and_visible_folders' };
}

function requestToPromise(req) {
  if (req && typeof req.then === 'function') return req;
  if (req && typeof req === 'object' && 'onsuccess' in req && 'onerror' in req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('indexeddb_request_failed'));
    });
  }
  throw new Error('unsupported_indexeddb_request');
}

async function readCoreRecovery(app) {
  const core = app?.internalPlugins?.plugins?.['file-recovery'];
  if (!core?.instance) throw new Error('core_file_recovery_not_enabled');
  const db = await core.instance.db;
  if (!db || typeof db.transaction !== 'function') throw new Error('core_file_recovery_db_unavailable');
  let transaction;
  let store;
  try {
    transaction = db.transaction('backups', 'readonly');
    store = transaction?.store || transaction?.objectStore?.('backups');
  } catch (error) {
    throw new Error('unsupported_core_recovery_schema:' + String(error?.message || error));
  }
  if (!store || typeof store.getAll !== 'function') throw new Error('unsupported_core_recovery_store');
  const rows = await requestToPromise(store.getAll());
  if (!Array.isArray(rows)) throw new Error('core_recovery_not_an_array');
  if (rows.length > LIMITS.maxRecoveryRows) throw new Error('recovery_exceeds_record_limit');
  return rows;
}

function inspectRecoveryRows(rows, vaultBasePath, options = {}) {
  if (!Array.isArray(rows)) throw new Error('recovery_rows_must_be_array');
  let included = 0, foreign = 0, unsupported = 0, ambiguous = 0, bytes = 0, ignoredNonNative = 0;
  let minTs = null, maxTs = null;
  const selected = [];
  const paths = new Set();
  for (const row of rows) {
    // Scoped recovery is a history of Obsidian documents, not attachment payloads.
    // Explicit local recovery-all/incremental forensics remain intentionally unfiltered.
    if (typeof row?.path === 'string' && !isObsidianNativePath(row.path)) {
      ignoredNonNative++;
      continue;
    }
    if (!row || typeof row !== 'object' || Array.isArray(row) ||
      typeof row.path !== 'string' || !Number.isFinite(row.ts) ||
      typeof row.data !== 'string') {
      unsupported++;
      continue;
    }
    const p = choosePathOps(vaultBasePath);
    if (!p.isAbsolute(row.path) && !options.allowRelative) {
      ambiguous++;
      continue;
    }
    const rel = recoveryRelativePath(row.path, vaultBasePath, options);
    if (!rel) { foreign++; continue; }
    const size = Buffer.byteLength(row.data, 'utf8');
    bytes += size;
    if (bytes > LIMITS.maxRecoveryTextBytes) throw new Error('recovery_exceeds_text_size_limit');
    included++;
    paths.add(rel);
    minTs = minTs === null ? row.ts : Math.min(minTs, row.ts);
    maxTs = maxTs === null ? row.ts : Math.max(maxTs, row.ts);
    selected.push({ row, relativePath: rel });
  }
  return { selected, stats: {
    total_records: rows.length, included, ignored_non_native_records: ignoredNonNative,
    excluded_outside_vault_or_hidden: foreign,
    unsupported, ambiguous_unscoped_relative_paths: ambiguous,
    distinct_paths: paths.size, text_bytes: bytes,
    first_timestamp: minTs, last_timestamp: maxTs,
    path_scope: options.allowRelative ? 'per_vault_database_and_absolute_scoped_paths' : 'absolute_scoped_paths_only'
  }};
}


// Local-only diagnostics: expose paths only inside the user's Obsidian UI, never
// in telemetry, GitHub, the server, or an automatic console log.
async function diagnoseRecoveryPaths(app) {
  const rows = await readCoreRecovery(app);
  const base = basePathForVault(app);
  const db = await app?.internalPlugins?.plugins?.['file-recovery']?.instance?.db;
  const allowRelative = await perVaultRecoveryDatabaseConfirmed(app);
  const stats = inspectRecoveryRows(rows, base, { allowRelative }).stats;
  const entries = rows.map(row => {
    if (!row || typeof row !== 'object' || Array.isArray(row) ||
        typeof row.path !== 'string' || !Number.isFinite(row.ts) ||
        typeof row.data !== 'string') {
      return { path: null, classification: 'unsupported_record' };
    }
    const rel = recoveryRelativePath(row.path, base, { allowRelative });
    if (rel) return { path: row.path, classification: 'current_vault' };
    const p = choosePathOps(base);
    if (!p.isAbsolute(row.path))
      return { path: row.path, classification: 'relative_path_not_verified' };
    const rawRelative = p.relative(p.resolve(base), p.resolve(row.path));
    if (rawRelative && !p.isAbsolute(rawRelative) && rawRelative !== '..' &&
        !rawRelative.startsWith('..' + p.sep) && !safePath(rawRelative.split(p.sep).join('/')))
      return { path: row.path, classification: 'hidden_or_unsafe_path' };
    return { path: row.path, classification: 'different_or_historical_vault_path' };
  });
  return { base_path: base, database_name: typeof db?.name === 'string' ? db.name : '<unavailable>',
    per_vault_database_confirmed: allowRelative, stats, entries };
}

// A separately and explicitly confirmed LOCAL ONLY rescue export. Unlike the
// normal 'recovery' mode, it includes records outside the current Vault path.
// Each record retains its original absolute path and a classification; no path
// is silently remapped to the open Vault.
function selectAllRecoveryRows(rows, base, options = {}) {
  const filtered = inspectRecoveryRows(rows, base, options);
  if (filtered.stats.unsupported) throw new Error('unsupported_recovery_records_export_refused');
  let totalBytes = 0;
  const selected = rows.map(row => {
    totalBytes += Buffer.byteLength(row.data, 'utf8');
    if (totalBytes > LIMITS.maxRecoveryTextBytes) throw new Error('recovery_exceeds_text_size_limit');
    const relativePath = recoveryRelativePath(row.path, base, options);
    return { row, relativePath, sourceScope: relativePath ? 'current_vault' : 'unscoped_device_history' };
  });
  return { selected, stats: {
    ...filtered.stats, included: rows.length, excluded_outside_vault_or_hidden: 0,
    ambiguous_unscoped_relative_paths: 0, text_bytes: totalBytes,
    path_scope: 'entire_accessible_file_recovery_database_local_only',
    source_current_vault: filtered.stats.included,
    source_unscoped: rows.length - filtered.stats.included,
  } };
}

async function perVaultRecoveryDatabaseConfirmed(app) {
  const db = await app?.internalPlugins?.plugins?.['file-recovery']?.instance?.db;
  return typeof db?.name === 'string' && typeof app?.appId === 'string' &&
    db.name === app.appId + '-backup';
}

async function inspectRecovery(app) {
  const rows = await readCoreRecovery(app);
  const { stats } = inspectRecoveryRows(rows, basePathForVault(app),
    { allowRelative: await perVaultRecoveryDatabaseConfirmed(app) });
  return stats;
}

async function readStableVaultFile(vault, file) {
  const before = await vault.adapter.stat(file.path);
  if (!before || !Number.isFinite(before.mtime) || !Number.isFinite(before.size))
    throw new Error('cannot_stat_file:' + file.path);
  if (before.size > LIMITS.maxFileBytes) throw new Error('file_exceeds_per_file_limit:' + file.path);
  const data = Buffer.from(await vault.readBinary(file));
  const after = await vault.adapter.stat(file.path);
  if (!after || after.mtime !== before.mtime || after.size !== before.size ||
      data.byteLength !== before.size) throw new Error('file_changed_during_capture:' + file.path);
  return { bytes: data.byteLength, sha256: hash(data), base64: data.toString('base64'),
    ctime: Number.isFinite(before.ctime) ? before.ctime : null, mtime: before.mtime };
}

function exactSerializableMetadata(record) {
  // Some Obsidian versions have additional JSON primitive metadata fields.
  // Avoid masking incompatible storage shapes as a successful exact export.
  const keys = Object.keys(record);
  for (const key of keys) {
    const item = record[key];
    if (typeof item === 'function' || typeof item === 'symbol' || typeof item === 'bigint' ||
        item === undefined) throw new Error('unsupported_recovery_metadata_field:' + key);
  }
  let encoded;
  try { encoded = JSON.stringify(record); }
  catch { throw new Error('recovery_record_not_json_serializable'); }
  if (!encoded) throw new Error('recovery_record_not_json_serializable');
  const decoded = JSON.parse(encoded);
  if (Object.keys(decoded).length !== keys.length) throw new Error('recovery_record_metadata_loss');
  return decoded;
}

function graphSnapshotRecords(app) {
  const cache = app?.metadataCache;
  const resolved = cache?.resolvedLinks;
  const unresolved = cache?.unresolvedLinks;
  const records = [];
  for (const [kind, graph] of [['resolved', resolved], ['unresolved', unresolved]]) {
    if (!graph || typeof graph !== 'object') continue;
    for (const [source, targets] of Object.entries(graph)) {
      if (!safePath(source) || !isObsidianNativePath(source) || !targets || typeof targets !== 'object') continue;
      for (const [target, count] of Object.entries(targets)) {
        if (!Number.isFinite(count) || count <= 0) continue;
        records.push({ kind, source, target, count });
      }
    }
  }
  records.sort((a, b) => [a.kind,a.source,a.target].join('\0').localeCompare([b.kind,b.source,b.target].join('\0')));
  return records;
}

function makeExportLines(app, mode, config, summary) {
  const started = new Date().toISOString();
  const runningHash = crypto.createHash('sha256');
  const count = { files: 0, folders: 0, recovery_snapshots: 0, recovery_database_records: 0, graph_edges: 0, vault_bytes: 0, recovery_bytes: 0 };
  async function* lines() {
    function serialize(row) {
      const line = JSON.stringify(row) + '\n';
      runningHash.update(line, 'utf8');
      return line;
    }
    yield serialize({ type: 'header', schema: SCHEMA, mode, started_at_utc: started,
      vault_app_id: String(app.appId || ''),
      scope: mode === 'recovery-all' || mode === 'recovery-incremental'
        ? 'ALL locally accessible File Recovery stores including outside current Vault (explicit opt-in)'
        : 'Obsidian native .md/.canvas/.base files and visible folders (not hidden/.obsidian); File Recovery scoped to native document paths',
      format: 'gzip_compressed_jsonl',
      restrictions: LIMITS,
      obsidian_version: typeof app.getVersion === 'function' ? app.getVersion() : (app.version || null),
      recovery_stats: config.recovery?.stats || null,
      recovery_database: config.recovery?.database?.metadata || null,
      recovery_settings: config.recovery?.settings || null,
      recovery_incremental: config.recovery?.incremental || null });
    if (config.vault) {
      for (const folder of config.vault.folders) {
        count.folders++;
        yield serialize({ type: 'folder', path: folder });
      }
      for (const file of config.vault.files) {
        const record = await readStableVaultFile(app.vault, file);
        count.files++;
        count.vault_bytes += record.bytes;
        if (count.vault_bytes > LIMITS.maxVaultBytes) throw new Error('vault_exceeds_total_limit');
        yield serialize({ type: 'file', path: file.path, ...record });
      }
      const currentPaths = stableFileList(app.vault).files.map(f => f.path);
      if (currentPaths.join('\0') !== config.vault.files.map(f=>f.path).join('\0'))
        throw new Error('vault_files_changed_during_capture');
      for (const edge of graphSnapshotRecords(app)) {
        count.graph_edges++;
        yield serialize({ type: 'graph_edge', ...edge, source_tag: 'obsidian_metadata_cache' });
      }
    }
    if (config.recovery) {
      if (mode !== 'recovery-all' && mode !== 'recovery-incremental' && config.recovery.stats.unsupported) throw new Error('unsupported_recovery_records_export_refused');
      for (const { row, relativePath, rawOnly } of config.recovery.selected) {
        const entry = config.recovery.entryByValue.get(row);
        if (!entry) throw new Error('file_recovery_cursor_entry_missing');
        const structured = await RecoveryForensics.encodeStructured(row);
        const structuredHash = hash(Buffer.from(JSON.stringify(structured), 'utf8'));
        const key = await RecoveryForensics.encodeStructured(entry.key);
        const primaryKey = await RecoveryForensics.encodeStructured(entry.primaryKey);
        count.recovery_bytes += Buffer.byteLength(JSON.stringify(structured), 'utf8');
        if (count.recovery_bytes > RecoveryForensics.MAX_ENCODED_BYTES)
          throw new Error('file_recovery_export_exceeds_encoded_byte_limit');
        if (rawOnly) {
          count.recovery_database_records++;
          yield serialize({ type: 'file_recovery_database_record', store: 'backups',
            idb_key: key, idb_primary_key: primaryKey,
            idb_value: structured, idb_value_sha256: structuredHash });
          continue;
        }
        let copy, originalFormat = 'json_projection';
        try { copy = exactSerializableMetadata(row); }
        catch { copy = { path: row.path, ts: row.ts, data: row.data }; originalFormat = 'display_fields_only'; }
        count.recovery_snapshots++;
        yield serialize({ type: 'file_recovery_snapshot', relative_path: relativePath,
          source_scope: relativePath ? 'current_vault' : 'unscoped_device_history',
          idb_store: 'backups', idb_key: key, idb_primary_key: primaryKey,
          idb_value: structured, idb_value_sha256: structuredHash,
          original_format: originalFormat, original: copy,
          text_sha256: hash(Buffer.from(row.data, 'utf8')) });
      }
      for (const entry of config.recovery.database.otherRows) {
        const value = await RecoveryForensics.encodeStructured(entry.value);
        const valueHash = hash(Buffer.from(JSON.stringify(value), 'utf8'));
        const key = await RecoveryForensics.encodeStructured(entry.key);
        const primaryKey = await RecoveryForensics.encodeStructured(entry.primaryKey);
        count.recovery_bytes += Buffer.byteLength(JSON.stringify(value), 'utf8');
        if (count.recovery_bytes > RecoveryForensics.MAX_ENCODED_BYTES)
          throw new Error('file_recovery_export_exceeds_encoded_byte_limit');
        count.recovery_database_records++;
        yield serialize({ type: 'file_recovery_database_record', store: entry.store,
          idb_key: key, idb_primary_key: primaryKey,
          idb_value: value, idb_value_sha256: valueHash });
      }
    }
    summary.counts = { ...count };
    yield JSON.stringify({ type: 'footer', schema: SCHEMA, completed_at_utc: new Date().toISOString(),
      counts: count, stream_sha256: runningHash.digest('hex') }) + '\n';
  }
  return lines();
}

async function captureLocal(app, mode, options = {}) {
  if (!CONTENT_TYPES.has(mode)) throw new Error('invalid_snapshot_mode');
  // Lock a complete incremental run from scan until durable index commit.
  const scopedIncremental = mode === 'recovery' && options.incremental === true;
  const incrementalRequested = mode === 'recovery-incremental' || scopedIncremental;
  if (incrementalRequested && !options.__lockOwned) {
    const directory = options.directory || path.join(os.homedir(), 'Downloads');
    const existing = await fsPromises.stat(directory).catch(() => null);
    if (!existing?.isDirectory()) throw new Error('export_directory_missing');
    const filename = RecoveryIncremental.indexLocation(directory, app?.appId,
      { scoped: scopedIncremental });
    return RecoveryIncremental.withLock(filename, async () => {
      // Only automatic scoped Recovery opts in; a migrated scoped ledger
      // always stays on SQLite, even if an older runtime lacks node:sqlite.
      const store=scopedIncremental?await RecoverySqlite.open(filename,app.appId,{enable:options.storage==='auto'}):null;
      if(store) {
        try {
          await store.recover();
          await store.auditArchives();
          const result=await captureLocal(app,mode,{...options,__lockOwned:true,__ledgerFile:filename,__store:store});
          const gap=store.warning();
          if(gap)result.recovery_warning=gap;
          result.recovery_storage='sqlite';
          return result;
        } finally {store.close();}
      }
      // Recover a previous transaction even when the source IDB is unavailable.
      const recovered=await RecoveryIncremental.recoverTransaction(filename,app.appId,{scoped:scopedIncremental});
      const result=await captureLocal(app, mode,
        { ...options, __lockOwned: true, __ledgerFile: filename });
      const gap=await RecoveryIncremental.coverageWarning(filename,app.appId,{scoped:scopedIncremental});
      if(gap) result.recovery_warning=gap;
      else if(recovered==='incomplete_preserved') result.recovery_warning='interrupted_partial_preserved_all_intended_records_recovered';
      result.recovery_storage='json';
      return result;
    });
  }
  const vault = app?.vault;
  if (!vault || (mode === 'vault' || mode === 'both') &&
      (typeof vault.readBinary !== 'function' || !vault.adapter?.stat))
    throw new Error('vault_binary_read_unavailable');
  const config = {};
  if (mode === 'vault' || mode === 'both') {
    const { files, plannedBytes } = stableFileList(vault);
    config.vault = { files, folders: stableFolders(vault), plannedBytes };
  }
  if (mode !== 'vault') {
    const includeOtherStores = mode === 'recovery-all' || mode === 'recovery-incremental';
    const database = await RecoveryForensics.scanDatabase(app, { includeOtherStores });
    let incremental = null;
    if (scopedIncremental) {
      // Automatic uploads must be limited to native documents in this Vault.
      // The separate local-only forensic incremental mode remains unscoped.
      const rows = database.backupRows.map(entry => entry.value);
      const selected = inspectRecoveryRows(rows, basePathForVault(app),
        { allowRelative: await perVaultRecoveryDatabaseConfirmed(app) });
      if (selected.stats.unsupported || selected.stats.ambiguous_unscoped_relative_paths)
        throw new Error('automatic_scoped_recovery_records_unverifiable');
      const allowed = new Set(selected.selected.map(entry => entry.row));
      database.backupRows = database.backupRows.filter(entry => allowed.has(entry.value));
      database.otherRows = [];
    }
    if (incrementalRequested) {
      const ledger = options.__store?null:await RecoveryIncremental.readIndex(options.__ledgerFile,
        app.appId, { scoped: scopedIncremental });
      const plan = options.__store?await options.__store.plan(database):await RecoveryIncremental.plan(database, ledger);
      incremental = { ledger, pending: plan.pending, scanned: plan.inspected,
        skipped: plan.alreadyArchived, added: plan.pending.length };
      if (!plan.pending.length) return { mode, file: null, already_captured: true,
        scanned_records: plan.inspected, skipped_records: plan.alreadyArchived, new_records: 0,
        counts: {files:0, folders:0, recovery_snapshots:0, recovery_database_records:0,
          graph_edges:0, vault_bytes:0, recovery_bytes:0} };
    }
    const base = basePathForVault(app);
    const recoveryOptions = { allowRelative: await perVaultRecoveryDatabaseConfirmed(app) };
    if (incremental) {
      const additions = new Set(incremental.pending.map(x => x.row));
      database.backupRows = database.backupRows.filter(row => additions.has(row));
      database.otherRows = database.otherRows.filter(row => additions.has(row));
    }
    const rows = database.backupRows.map(entry => entry.value);
    const entryByValue = new Map(database.backupRows.map(entry => [entry.value, entry]));
    let selected;
    let stats;
    if (includeOtherStores) {
      // Full-database mode never drops unclassified backup values or other stores.
      const compatible = rows.filter(row => row && typeof row === 'object' && !Array.isArray(row) &&
        typeof row.path === 'string' && Number.isFinite(row.ts) && typeof row.data === 'string');
      const classified = selectAllRecoveryRows(compatible, base, recoveryOptions);
      const compatibleSet = new Set(compatible);
      selected = rows.map(row => compatibleSet.has(row)
        ? classified.selected.find(x => x.row === row)
        : { row, relativePath: null, rawOnly: true });
      stats = { ...classified.stats, total_records: rows.length,
        included: rows.length, unsupported: rows.length - compatible.length,
        database_other_store_records: database.otherRows.length };
    } else {
      const selection = inspectRecoveryRows(rows, base, recoveryOptions);
      selected = selection.selected;
      stats = selection.stats;
      if (stats.unsupported) throw new Error('unsupported_recovery_records_export_refused');
      if (stats.ambiguous_unscoped_relative_paths)
        throw new Error('relative_recovery_paths_cannot_be_attributed_to_current_vault');
    }
    config.recovery = { selected, stats, entryByValue, database,
      incremental: incremental ? { scanned_records: incremental.scanned,
        skipped_archived_records: incremental.skipped,
        new_records: incremental.added,
        identity: 'sha256(database_name,store,structured_primary_key,sha256(structured_value))',
        scope: scopedIncremental ? 'current_vault_native_recovery' : 'all_recovery_stores_local_only',
        index_schema: RecoveryIncremental.SCHEMA, full_database_scanned: !scopedIncremental } : null,
      settings: RecoveryForensics.inspectRecoverySettings(app) };
    if (incremental) config.incrementalPlan = incremental;
  }
  const directory = options.directory || path.join(os.homedir(), 'Downloads');
  const stat = await fsPromises.stat(directory).catch(() => null);
  if (!stat?.isDirectory()) throw new Error('export_directory_missing');
  const filename = 'learning-coach-' + (scopedIncremental ? 'scoped-recovery' : mode) + '-' + new Date().toISOString().replace(/[:.]/g, '-') +
    '-' + crypto.randomBytes(6).toString('hex') + '.jsonl.gz';
  const output = path.join(directory, filename);
  const temp = output + '.partial';
  const summary = { mode, counts: null, file: output };
  try {
    if (config.incrementalPlan) {
      if(options.__store) await options.__store.begin(config.incrementalPlan.pending,output);
      else await RecoveryIncremental.beginTransaction(
        options.__ledgerFile,config.incrementalPlan.ledger,config.incrementalPlan.pending,output,
        {scoped:scopedIncremental});
    }
    const input = Readable.from(makeExportLines(app, mode, config, summary), { encoding: 'utf8' });
    const zip = zlib.createGzip({ level: 6 });
    await pipeline(input, zip, fs.createWriteStream(temp, { flags: 'wx', mode: 0o600 }));
    if(config.incrementalPlan) await RecoveryIncremental.syncFile(temp);
    await fsPromises.rename(temp, output);
    if(config.incrementalPlan) await RecoveryIncremental.syncDirectory(directory);
    const compressedInfo = await fsPromises.stat(output);
    const archiveHash = crypto.createHash('sha256');
    for await (const chunk of fs.createReadStream(output)) archiveHash.update(chunk);
    const archive = { ...summary, compressed_bytes: compressedInfo.size,
      compressed_sha256: archiveHash.digest('hex'),
      excluded_recovery_records: config.recovery?.stats.excluded_outside_vault_or_hidden || 0 };
    if (config.incrementalPlan) {
      // Commit only after the archive is durable. The journal allows the next
      // run to replay this exact batch without consulting expired IDB history.
      if(options.__store) await options.__store.commit(archive);
      else {
        await RecoveryIncremental.commit(options.__ledgerFile, config.incrementalPlan.ledger,
          config.incrementalPlan.pending, archive);
        await RecoveryIncremental.finishTransaction(options.__ledgerFile);
      }
      archive.new_records = config.incrementalPlan.added;
      archive.skipped_records = config.incrementalPlan.skipped;
      archive.scanned_records = config.incrementalPlan.scanned;
    }
    return archive;
  } catch (error) {
    // Incremental intent and any partial bytes survive failures for replay.
    if(!config.incrementalPlan) await fsPromises.unlink(temp).catch(() => {});
    throw error;
  }
}

async function withRecoveryReceiptStore(appId,directory,filename,clientId,work){
  const index=RecoveryIncremental.indexLocation(directory,appId,{scoped:true});
  return RecoverySqlite.withReceiptStore(index,appId,filename,clientId,work);
}
module.exports = {
  withRecoveryReceiptStore, SCHEMA, LIMITS, safePath, isObsidianNativePath, recoveryRelativePath, stableFileList, stableFolders,
  inspectVault, readCoreRecovery, inspectRecoveryRows, inspectRecovery, diagnoseRecoveryPaths, selectAllRecoveryRows, perVaultRecoveryDatabaseConfirmed,
  readStableVaultFile, graphSnapshotRecords, captureLocal, RecoveryForensics, RecoveryIncremental,
};
