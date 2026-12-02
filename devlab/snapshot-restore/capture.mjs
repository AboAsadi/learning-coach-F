import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

export const plugin = 'markdown-learning-coach-v5';
export async function captureArchive(browser, mode) {
  assert.ok(['vault', 'recovery'].includes(mode));
  const prefix = 'learning-coach-' + mode + '-';
  const downloads = await browser.executeObsidian(({ require }) => {
    const fs = require('node:fs');
    const path = require('node:path');
    const location = path.join(require('node:os').homedir(), 'Downloads');
    fs.mkdirSync(location, { recursive: true, mode: 0o700 });
    return location;
  });
  const listCompleted = () => browser.executeObsidian(({ require }, location, prefix) =>
    require('node:fs').readdirSync(location).filter(
      (name) => name.startsWith(prefix) && name.endsWith('.jsonl.gz')
    ), downloads, prefix);
  const old = new Set(await listCompleted());
  await browser.executeObsidianCommand(`${plugin}:capture-local-${mode}`);
  let added;
  await browser.waitUntil(async () => {
    added = (await listCompleted()).filter((name) => !old.has(name));
    return added.length > 0;
  }, { timeout: 20000, interval: 200, timeoutMsg: 'Snapshot command did not publish a completed local Snapshot' });
  assert.equal(added.length, 1, 'Expected exactly one completed snapshot for the command');
  assert.match(added[0].slice(prefix.length), /^[0-9TZ-]+-[a-f0-9]{12}\.jsonl\.gz$/);
  const file = join(downloads, added[0]);
  assert.equal(dirname(file), downloads);
  return { file, bytes: await readFile(file) };
}

