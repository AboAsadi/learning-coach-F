// Offline verifier for both legacy v1 and forensic v2 archives. Read-only.
import fs from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import readline from 'node:readline';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const validSchemas = new Set(['learning-coach-local-snapshot-v1','learning-coach-local-snapshot-v2']);

function assertIdb(value, label) {
  if (!value || value.encoding !== 'idb-structured-v1' || !value.root || typeof value.root !== 'object')
    throw new Error('Missing or invalid structured IDB ' + label);
}

export async function verifySnapshotArchive(inputPath) {
  const stream = fs.createReadStream(inputPath).pipe(zlib.createGunzip());
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
  const digest = crypto.createHash('sha256');
  const counts = { files: 0, folders: 0, recovery_snapshots: 0, recovery_database_records: 0,
    graph_edges: 0, vault_bytes: 0, recovery_bytes: 0 };
  let header = null, footer = null, lineNumber = 0;
  const filePaths = new Set();
  const primaryKeys = new Set();
  const recordsPerStore = new Map();
  try {
    for await (const line of rl) {
      lineNumber++;
      if (footer) throw new Error('Unexpected data after footer at line ' + lineNumber);
      if (!line) throw new Error('Empty line at ' + lineNumber);
      let record;
      try { record = JSON.parse(line); }
      catch { throw new Error('Invalid JSON line ' + lineNumber); }
      if (record.type === 'footer') { footer = record; continue; }
      digest.update(line + '\n', 'utf8');
      if (record.type === 'header') {
        if (header || lineNumber !== 1 || !validSchemas.has(record.schema))
          throw new Error('Invalid/multiple archive header');
        header = record;
        if (header.schema.endsWith('-v2') && header.mode !== 'vault') {
          if (!header.recovery_database || !Array.isArray(header.recovery_database.object_stores) ||
              !header.recovery_database.primary_keys_captured || !header.recovery_settings)
            throw new Error('Forensic database metadata missing');
        }
        continue;
      }
      if (!header) throw new Error('No header before data');
      const v2 = header.schema.endsWith('-v2');
      const validateIdbRecord = (idbStore) => {
        assertIdb(record.idb_key, 'key');
        assertIdb(record.idb_primary_key, 'primary key');
        assertIdb(record.idb_value, 'value');
        const serial = JSON.stringify(record.idb_value);
        if (sha256(Buffer.from(serial, 'utf8')) !== record.idb_value_sha256)
          throw new Error('IDB value SHA-256 mismatch at ' + lineNumber);
        const keyId = idbStore + '\u0000' + JSON.stringify(record.idb_primary_key);
        if (primaryKeys.has(keyId)) throw new Error('Duplicate IndexedDB primary key in store ' + idbStore);
        primaryKeys.add(keyId);
        recordsPerStore.set(idbStore, (recordsPerStore.get(idbStore) || 0) + 1);
        return Buffer.byteLength(serial, 'utf8');
      };
      switch (record.type) {
        case 'folder':
          counts.folders++;
          break;
        case 'file': {
          if (filePaths.has(record.path)) throw new Error('Duplicate Vault file path');
          filePaths.add(record.path);
          const buf = Buffer.from(record.base64, 'base64');
          if (buf.length !== record.bytes || sha256(buf) !== record.sha256)
            throw new Error('Vault content hash/size mismatch: ' + record.path);
          counts.files++;
          counts.vault_bytes += buf.length;
          break;
        }
        case 'graph_edge':
          counts.graph_edges++;
          break;
        case 'file_recovery_snapshot': {
          if (typeof record.original?.data !== 'string' ||
              sha256(Buffer.from(record.original.data, 'utf8')) !== record.text_sha256)
            throw new Error('Recovery content hash mismatch');
          counts.recovery_snapshots++;
          counts.recovery_bytes += v2 ? validateIdbRecord('backups') :
            Buffer.byteLength(record.original.data, 'utf8');
          break;
        }
        case 'file_recovery_database_record': {
          if (!v2) throw new Error('Database records unsupported in v1 archive');
          if (typeof record.store !== 'string') throw new Error('Missing IDB store name');
          counts.recovery_database_records++;
          counts.recovery_bytes += validateIdbRecord(record.store);
          break;
        }
        default: throw new Error('Unknown record type at line ' + lineNumber);
      }
    }
  } finally { rl.close(); }
  if (!header || !footer) throw new Error('Incomplete archive (missing header or footer)');
  if (footer.schema !== header.schema || footer.stream_sha256 !== digest.digest('hex'))
    throw new Error('Archive stream integrity check failed');
  if (header.schema.endsWith('-v1')) delete counts.recovery_database_records;
  for (const [key, value] of Object.entries(counts)) if (footer.counts?.[key] !== value)
    throw new Error('Count mismatch for ' + key);
  if (header.schema.endsWith('-v2') && header.mode !== 'vault') {
    const database = header.recovery_database;
    const list = database.object_stores.map(store => store.name);
    const extraStores = [...recordsPerStore.keys()].filter(name => !list.includes(name));
    if (extraStores.length) throw new Error('Unexpected IDB stores in archive');
    if (header.mode === 'recovery-incremental') {
      const inc = header.recovery_incremental;
      const exported = counts.recovery_snapshots + counts.recovery_database_records;
      if (!inc || inc.full_database_scanned !== true || !Number.isSafeInteger(inc.scanned_records) ||
          !Number.isSafeInteger(inc.skipped_archived_records) ||
          inc.new_records !== exported || inc.scanned_records !== exported + inc.skipped_archived_records ||
          !database.all_stores_read || database.stores_read.length !== database.stores_present.length ||
          !database.idb_count_verified ||
          database.object_stores.reduce((sum,s) => sum + s.record_count,0) !== inc.scanned_records)
        throw new Error('Incremental scan/export counts or store inventory mismatch');
      for (const store of database.object_stores) {
        if (!store.idb_count_verified || (recordsPerStore.get(store.name) || 0) > store.record_count)
          throw new Error('Incremental store count mismatch: ' + store.name);
      }
    }
    if (header.mode === 'recovery-all') {
      if (!database.all_stores_read || database.stores_read.length !== database.stores_present.length)
        throw new Error('Full database export did not include every store');
      for (const store of database.object_stores) {
        if (!store.idb_count_verified || (recordsPerStore.get(store.name) || 0) !== store.record_count)
          throw new Error('IDB store count mismatch: ' + store.name);
      }
    }
  }
  const stat = await fs.promises.stat(inputPath);
  return { valid: true, schema: header.schema, mode: header.mode,
    file: path.resolve(inputPath), compressed_bytes: stat.size,
    compressed_sha256: await new Promise((resolve, reject) => {
      const h = crypto.createHash('sha256');
      const input = fs.createReadStream(inputPath);
      input.on('data', chunk => h.update(chunk));
      input.on('error', reject);
      input.on('end', () => resolve(h.digest('hex')));
    }), counts, stores_verified: Object.fromEntries(recordsPerStore),
    finished_at_utc: footer.completed_at_utc };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const filename = process.argv[2];
  if (!filename) {
    console.error('Usage: node tools/verify-snapshot.mjs path/to/archive.jsonl.gz');
    process.exitCode = 2;
  } else {
    verifySnapshotArchive(filename).then(result => {
      console.log(JSON.stringify(result, null, 2));
    }).catch(error => {
      console.error('VERIFICATION FAILED:', error.message);
      process.exitCode = 1;
    });
  }
}
