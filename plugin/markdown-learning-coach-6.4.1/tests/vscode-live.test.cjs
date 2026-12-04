'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const bridge = require('../../../extensions/learning-coach-vscode/bridge.cjs');
const course = require('../../../extensions/learning-coach-vscode/course.cjs');
const { githubSlug, observeRepository, verifyPullRequest } = require('../../../extensions/learning-coach-vscode/observe.cjs');

test('local practice exchanges only known stages, rejects stale status and binds to the generated workspace', async () => {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'coach bridge test '));
  try {
    assert.deepEqual(course.map(step => step.id), bridge.stages);
    const session = await bridge.createSession(base);
    assert.deepEqual(await bridge.openSession(session.id, base), session);
    assert.deepEqual(await bridge.fromWorkspace(session.workspace, base), session);
    assert.equal(await bridge.fromWorkspace(base, base), null);
    await assert.rejects(bridge.openSession('../outside', base));
    assert.deepEqual(await fs.readdir(session.workspace), ['README.md']);
    assert.equal(await fs.readFile(path.join(session.workspace, bridge.file), 'utf8'), bridge.initial);
    assert.match(bridge.codeUri(session), /^vscode:\/\/file\/.+%20.+\/club-mascot\/$/);
    await bridge.setGoal(session, 'stage');
    assert.equal(await bridge.readGoal(session), 'stage');
    assert.throws(() => bridge.setGoal(session, 'arbitrary-command'));
    assert.equal(await bridge.readStatus(session), null);
    await bridge.writeStatus(session, { stage: true, commit: 'true', foreign: '/another/workspace' });
    const data = await bridge.readStatus(session);
    assert.equal(data.stage, true);
    assert.equal(data.commit, false);
    assert.equal(data.foreign, undefined);
    assert.equal(await bridge.readStatus(session, Date.now() + 21000), null);
    const raw = JSON.parse(await fs.readFile(path.join(session.root, 'status.json'), 'utf8'));
    assert.deepEqual(Object.keys(raw), ['version', 'id', 'time', 'checks']);
    await fs.writeFile(path.join(session.root, 'status.json'), JSON.stringify({ ...raw, id: 'foreign' }));
    await assert.rejects(bridge.readStatus(session));
    if (process.platform !== 'win32') {
      await fs.rename(session.workspace, path.join(base, 'moved'));
      await fs.symlink(path.join(base, 'moved'), session.workspace);
      await assert.rejects(bridge.openSession(session.id, base));
    }
  } finally { await fs.rm(base, { recursive: true, force: true }); }
});

test('practice gates read built-in Git evidence and require the matching upstream and reviewed branch', async () => {
  const workspace = path.join(os.tmpdir(), 'coach-expected');
  const remote = { name: 'origin', fetchUrl: 'https://github.com/test-student/course.git' };
  const state = { HEAD: undefined, indexChanges: [], remotes: [remote] };
  let text = bridge.initial;
  const repo = { state, async show(commit, file) {
    assert.equal(commit, state.HEAD.commit);
    assert.equal(file, 'README.md');
    return text;
  } };
  assert.deepEqual((await observeRepository(null, workspace)).checks, {});
  const before = (await observeRepository(repo, workspace)).checks;
  assert.equal(before.initialize, true);
  assert.equal(before.stage, false);
  state.indexChanges.push({ uri: { fsPath: path.join(workspace, 'README.md') } });
  assert.equal((await observeRepository(repo, workspace)).checks.stage, true);
  const local = { name: 'main', commit: 'abc1234' };
  state.HEAD = local;
  state.indexChanges = [];
  assert.equal((await observeRepository(repo, workspace)).checks.commit, true);
  assert.equal((await observeRepository(repo, workspace)).checks.publish, false);
  state.HEAD = { ...local, ahead: 0, behind: 0, upstream: { name: 'main', remote: 'origin' } };
  assert.equal((await observeRepository(repo, workspace)).checks.publish, true);
  text = bridge.revised;
  const stillOpen = { slug: 'test-student/course', present: true, merged: false };
  assert.equal((await observeRepository(repo, workspace, stillOpen)).checks.pull, false);
  assert.equal((await observeRepository(repo, workspace, { ...stillOpen, merged: true })).checks.pull, true);
  state.HEAD.name = bridge.feature;
  state.HEAD.upstream.name = bridge.feature;
  assert.equal((await observeRepository(repo, workspace)).checks.push, true);
  state.HEAD.ahead = 1;
  assert.equal((await observeRepository(repo, workspace)).checks.push, false);
  state.HEAD.ahead = 0;
  remote.pushUrl = 'https://github.com/other/collection.git';
  assert.equal((await observeRepository(repo, workspace, stillOpen)).checks.review, false);
  assert.equal((await observeRepository(repo, workspace, stillOpen)).checks.push, false);
});

test('GitHub verification uses a fixed origin and counts only the practice repo, base, and proposal', async () => {
  assert.equal(githubSlug('git@github.com:Test-Student/Course.git'), 'Test-Student/Course');
  for (const address of ['file:///tmp/project', 'https://token@github.com/owner/repo', 'https://github.com.example/owner/repo', 'https://github.com/owner/repo?secret=1']) {
    assert.equal(githubSlug(address), null);
  }
  const repo = { full_name: 'test-student/course' };
  const candidate = { head: { ref: bridge.feature, repo }, base: { ref: 'main', repo }, state: 'open' };
  const request = async (endpoint, options) => {
    assert.equal(endpoint.origin, 'https://api.github.com');
    assert.equal(endpoint.pathname, '/repos/test-student/course/pulls');
    assert.equal(endpoint.searchParams.get('head'), 'test-student:team/mascot');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers.Authorization, 'Bearer synthetic');
    return { ok: true, json: async () => [
      { ...candidate, head: { ...candidate.head, repo: { full_name: 'foreign/course' } }, merged_at: '2025-01-01' },
      candidate,
    ] };
  };
  assert.deepEqual(await verifyPullRequest(repo.full_name, 'synthetic', request), {
    slug: repo.full_name, present: true, merged: false,
  });
  assert.equal((await verifyPullRequest(repo.full_name, 'synthetic', async () => ({
    ok: true, json: async () => [{ ...candidate, state: 'closed', merged_at: '2025-01-01T10:00:00Z' }],
  }))).merged, true);
  await assert.rejects(verifyPullRequest('../test-student/course', 'synthetic', request));
});
