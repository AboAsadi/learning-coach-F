'use strict';

const fs = require('node:fs/promises');
const { constants } = require('node:fs');
const { randomBytes } = require('node:crypto');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const prefix = 'learning-coach-vscode-';
const folder = 'club-mascot';
const file = 'README.md';
const feature = 'team/mascot';
const initial = '# باشگاه رباتیک\n\nنام ربات · هنوز انتخاب نشده\n';
const revised = '# باشگاه رباتیک\n\nنام ربات · جرقه\n';
const stages = ['initialize', 'stage', 'commit', 'publish', 'branch', 'push', 'review', 'pull'];
const idPattern = /^[a-f0-9]{32}$/;
const maxBytes = 8192;
const freshness = 20000;

async function readJson(filename) {
  const stat = await fs.lstat(filename);
  if (!stat.isFile() || stat.size > maxBytes) throw new Error('Invalid practice exchange file');
  const handle = await fs.open(filename, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const buffer = Buffer.alloc(maxBytes + 1);
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
    if (bytesRead > maxBytes) throw new Error('Practice exchange file is too large');
    return JSON.parse(buffer.toString('utf8', 0, bytesRead));
  } finally { await handle.close(); }
}

async function writeJson(session, file, value) {
  // Renaming a complete file lets the other process read it without locks.
  const temporary = path.join(session.root, `.${randomBytes(8).toString('hex')}.tmp`);
  try {
    await fs.writeFile(temporary, JSON.stringify(value) + '\n', { flag: 'wx', mode: 0o600 });
    await fs.rename(temporary, path.join(session.root, file));
  } finally {
    await fs.unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
}

async function openSession(id, base = os.tmpdir()) {
  if (typeof id !== 'string' || !idPattern.test(id)) throw new Error('Invalid practice ID');
  const root = path.join(await fs.realpath(base), prefix + id);
  const workspace = path.join(root, folder);
  const rootInfo = await fs.lstat(root);
  if (!rootInfo.isDirectory() || (process.platform !== 'win32' && (rootInfo.mode & 0o077))) {
    throw new Error('Practice directory must be private');
  }
  if (!(await fs.lstat(workspace)).isDirectory()) throw new Error('Invalid workspace');
  const session = await readJson(path.join(root, 'session.json'));
  if (session?.version !== 1 || session.id !== id) throw new Error('Invalid practice descriptor');
  return { id, root, workspace };
}

async function createSession(base = os.tmpdir()) {
  const id = randomBytes(16).toString('hex');
  const root = path.join(await fs.realpath(base), prefix + id);
  const workspace = path.join(root, folder);
  await fs.mkdir(root, { mode: 0o700 });
  await fs.mkdir(workspace, { mode: 0o700 });
  await fs.writeFile(path.join(workspace, file), initial, { flag: 'wx', mode: 0o600 });
  const session = { id, root, workspace };
  await writeJson(session, 'session.json', { version: 1, id });
  return session;
}

async function fromWorkspace(workspace, base = os.tmpdir()) {
  // Inspect the current folder only. Never enumerate workshops or accept a path from exchange files.
  const candidate = path.basename(path.dirname(workspace));
  if (path.basename(workspace) !== folder || !candidate.startsWith(prefix)) return null;
  const session = await openSession(candidate.slice(prefix.length), base);
  return samePath(await fs.realpath(workspace), await fs.realpath(session.workspace)) ? session : null;
}

function samePath(left, right) {
  const normalize = value => process.platform === 'win32' ? path.resolve(value).toLowerCase() : path.resolve(value);
  return normalize(left) === normalize(right);
}

function codeUri(session) {
  const url = pathToFileURL(session.workspace + path.sep);
  if (url.hostname) throw new Error('VS Code practice requires a local workspace');
  return `vscode://file${url.pathname}`;
}

function setGoal(session, stage) {
  if (!stages.includes(stage)) throw new Error('Unknown practice stage');
  return writeJson(session, 'goal.json', { version: 1, id: session.id, stage });
}

async function readGoal(session) {
  const goal = await readJson(path.join(session.root, 'goal.json'));
  if (goal?.version !== 1 || goal.id !== session.id || !stages.includes(goal.stage)) throw new Error('Invalid practice goal');
  return goal.stage;
}

function projectChecks(checks) {
  return Object.fromEntries(stages.map(stage => [stage, checks?.[stage] === true]));
}

function writeStatus(session, checks) {
  return writeJson(session, 'status.json', { version: 1, id: session.id, time: Date.now(), checks: projectChecks(checks) });
}

async function readStatus(session, now = Date.now()) {
  let payload;
  try { payload = await readJson(path.join(session.root, 'status.json')); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  if (payload?.version !== 1 || payload.id !== session.id || !Number.isSafeInteger(payload.time)) {
    throw new Error('Invalid practice status');
  }
  if (payload.time > now + 1000 || now - payload.time > freshness) return null;
  return projectChecks(payload.checks);
}

module.exports = {
  file, feature, initial, revised, stages, createSession, openSession, fromWorkspace,
  samePath, codeUri, setGoal, readGoal, writeStatus, readStatus,
};
