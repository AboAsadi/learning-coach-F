import assert from 'node:assert/strict';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(process.env.DEVLAB_ROOT);
const source = join(root, '.devlab-runtime');
const destination = join(root, '.devlab-native-import');
const config = JSON.parse(await readFile(join(source, 'config.json'), 'utf8'));
assert.equal(config.vault, join(source, 'vault'));
assert.equal(config.version, '1.15.1');
assert.equal(config.installerVersion, '1.15.1');

await mkdir(destination);
const vault = join(destination, 'vault');
const specs = join(root, '.devlab-harness', 'native-import-specs');
const report = join(root, '.devlab-reports', 'native-import');
await cp(join(root, '.devlab-snapshot-fixture', 'vault'), vault, { recursive: true, force: false, errorOnExist: true });
await mkdir(specs);
await cp(join(import.meta.dirname, 'import.e2e.mjs'), join(specs, 'import.e2e.mjs'));
await writeFile(join(destination, 'config.json'), JSON.stringify({ ...config, vault, specs, report }), { flag: 'wx' });
