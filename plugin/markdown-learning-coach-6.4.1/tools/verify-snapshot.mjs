// Offline validator; never writes to the source Vault or to any server.
import fs from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import readline from 'node:readline';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
export async function verifySnapshotArchive(inputPath) {
  const stream = fs.createReadStream(inputPath).pipe(zlib.createGunzip());
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
  const digest = crypto.createHash('sha256');
  const counts = { files: 0, folders: 0, recovery_snapshots: 0, graph_edges: 0, vault_bytes: 0, recovery_bytes: 0 };
  let header = null, footer = null, lineNumber = 0;
  const filePaths = new Set();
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
        if (header || lineNumber !== 1 || record.schema !== 'learning-coach-local-snapshot-v1')
          throw new Error('Invalid/multiple archive header');
        header = record;
      } else {
        if (!header) throw new Error('No header before data');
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
            counts.recovery_bytes += Buffer.byteLength(record.original.data, 'utf8');
            break;
          }
          default: throw new Error('Unknown record type at line ' + lineNumber);
        }
      }
    }
  } finally { rl.close(); }
  if (!header || !footer) throw new Error('Incomplete archive (missing header or footer)');
  if (footer.schema !== header.schema || footer.stream_sha256 !== digest.digest('hex'))
    throw new Error('Archive stream integrity check failed');
  for (const [k, v] of Object.entries(counts)) if (footer.counts?.[k] !== v)
    throw new Error('Count mismatch for ' + k);
  const stat = await fs.promises.stat(inputPath);
  return { valid: true, schema: header.schema, mode: header.mode,
    file: path.resolve(inputPath), compressed_bytes: stat.size,
    compressed_sha256: await new Promise((resolve, reject) => {
      const h = crypto.createHash('sha256');
      const input = fs.createReadStream(inputPath);
      input.on('data', chunk => h.update(chunk));
      input.on('error', reject);
      input.on('end', () => resolve(h.digest('hex')));
    }), counts, finished_at_utc: footer.completed_at_utc };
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
