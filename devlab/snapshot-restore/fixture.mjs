import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export const seed = 'lc-vault-restore-v1-01';

export function makeFixture(value = seed) {
  if (!/^[a-z0-9][a-z0-9-]{0,47}$/.test(value)) throw new Error('Invalid synthetic seed');
  const label = (name) => sha256(`${value}:${name}`).slice(0, 16);
  const lesson = 'آموزش/درس یک.md';
  const removed = 'آموزش/بایگانی/نسخه قبلی.md';
  const canvas = 'Board with spaces.canvas';
  const renamed = 'آموزش/بایگانی/Relocated board.canvas';
  const created = 'آموزش/New note.md';
  const note = (name) => Buffer.from(`# Synthetic ${name}\n\n${label(name)}\n`, 'utf8');
  const before = new Map([
    [lesson, note('original')],
    [removed, note('removed')],
    [canvas, Buffer.from(JSON.stringify({ nodes: [], edges: [] }) + '\n')],
    ['آموزش/بایگانی/View.base', Buffer.from('views: []\n')]
  ]);
  const after = new Map(before);
  after.set(lesson, note('edited'));
  after.delete(removed);
  after.set(renamed, after.get(canvas));
  after.delete(canvas);
  after.set(created, note('created'));
  const excluded = new Map([
    ['آموزش/بایگانی/attachment.bin', Buffer.from(label('attachment'), 'hex')],
    ['.devlab-hidden.md', note('hidden')]
  ]);
  return { schema: 1, seed: value, before, after, excluded, actions: { lesson, removed, canvas, renamed, created } };
}

export function evidenceFor(files) {
  return [...files].sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)
    .map(([path, bytes]) => ({ path, bytes: bytes.length, sha256: sha256(bytes) }));
}

export async function writeVault(directory, files) {
  await mkdir(directory, { mode: 0o700 });
  for (const [relative, bytes] of files) {
    const target = join(directory, ...relative.split('/'));
    await mkdir(dirname(target), { recursive: true, mode: 0o700 });
    await writeFile(target, bytes, { flag: 'wx', mode: 0o600 });
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  if (process.argv.length < 3 || process.argv.length > 4) {
    throw new Error('Usage: node fixture.mjs <new-workspace> [seed]');
  }
  const workspace = resolve(process.argv[2]);
  const fixture = makeFixture(process.argv[3]);
  await mkdir(workspace, { mode: 0o700 });
  await writeVault(join(workspace, 'vault'), new Map([...fixture.before, ...fixture.excluded]));
  await writeFile(join(workspace, 'manifest.json'), JSON.stringify({
    schema: fixture.schema,
    seed: fixture.seed,
    profile: 'complex-synthetic-vault',
    before: evidenceFor(fixture.before),
    after: evidenceFor(fixture.after),
    excluded: evidenceFor(fixture.excluded)
  }, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
}
