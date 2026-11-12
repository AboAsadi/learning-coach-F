import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const expected = JSON.parse(fs.readFileSync(path.join(dir,'baseline-hashes.json'),'utf8'));
for(const [name,sha] of Object.entries(expected)) {
  // The pilot intentionally changes runtime and manifest; these hashes remain
  // historical references, not expected for the new feature build.
  if (name === 'main.js' || name === 'manifest.json') continue;
  const actualFile = name === 'original-install-zip' ? 'snapshot/exact-original-upload.zip' : name;
  const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,actualFile))).digest('hex');
  assert.equal(hash,sha,`${actualFile} differs from supplied ZIP`);
  console.log(`MATCH ${actualFile}: ${hash}`);
}
console.log('Original installer and unaffected assets match the baseline; modified main.js and manifest are intentionally excluded.');
