import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { browser } from '@wdio/globals';

const pluginId = 'markdown-learning-coach-v5';
const plan = Object.freeze({ schema: 1, scenario: 'markdown-course-edit-close', participant: 'devlab-synthetic-desktop',
  course: 'markdown', note: 'DevLab-Telemetry-Probe.md', initial: '# Synthetic telemetry probe\n',
  inserted: 'DevLab tracked edit 7c1d\n' });
const digest = value => createHash('sha256').update(value).digest('hex');

function state() {
  return browser.executeObsidian(({ app }, id) => {
    const plugin = app.plugins.getPlugin(id);
    return { recording: plugin?.telemetry?.isLogging === true, vault: app.vault.adapter.getBasePath(),
      session: plugin?.telemetry?.sessionId, participant: plugin?.telemetry?.settings?.participantId,
      credentialConfigured: Boolean(plugin?.telemetry?.settings?.uploadToken),
      active: plugin?.controller?.state?.active === true, closed: plugin?.controller === null,
      transition: plugin?.transitioning === true };
  }, pluginId);
}

describe('Learning Coach desktop behavior and actual telemetry capture', () => {
  it('records a Markdown course start, a real editor change, and a course close in one session', async () => {
    assert.equal(process.env.DEVLAB_ISOLATED, '1');
    assert.equal(await browser.getObsidianVersion(), '1.15.1');
    const root = process.env.DEVLAB_ROOT;
    const out = join(root, '.devlab-reports', 'telemetry-session');
    await mkdir(out, { recursive: false });
    const write = (name, value) => writeFile(join(out, name), JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
    await write('scenario.json', plan);

    await browser.waitUntil(async () => (await state()).recording, { timeout: 20000 });
    const before = await state();
    assert.equal(before.vault, join(root, '.devlab-runtime', 'vault'));
    assert.equal(before.participant, plan.participant);
    assert.equal(before.credentialConfigured, false);
    assert.equal(before.closed, true);
    assert.match(before.session, /^devlab-synthetic-desktop-[0-9]{8}-[0-9]{6}-[a-z0-9]{8}$/);

    // Keep the genuine local recorder and codec enabled. The offline runner blocks egress.
    // Defer final transfer until the captured packet is replayed against the real receiver.
    await browser.executeObsidian(({ app }, id) => {
      const { telemetry } = app.plugins.getPlugin(id);
      telemetry.settings.uploadOnSessionStop = false;
      telemetry.stopPendingRetryWorker();
    }, pluginId);

    await browser.executeObsidianCommand(`${pluginId}:start-contextual-markdown-coach`);
    await browser.waitUntil(async () => { const s = await state(); return s.active && !s.transition; }, { timeout: 20000 });
    assert.equal((await state()).session, before.session);

    await browser.executeObsidian(async ({ app }, name, initial) => {
      if (app.vault.getAbstractFileByPath(name)) throw new Error('Synthetic note already exists');
      const file = await app.vault.create(name, initial);
      await app.workspace.getLeaf('tab').openFile(file);
    }, plan.note, plan.initial);
    const actualText = plan.initial + plan.inserted;
    const editorText = await browser.executeObsidian(({ app, obsidian }, name, initial, inserted) => {
      const view = app.workspace.getActiveViewOfType(obsidian.MarkdownView);
      if (view?.file?.path !== name || view.editor.getValue() !== initial) throw new Error('Unexpected editor target or initial contents');
      const finish = view.editor.offsetToPos(initial.length);
      view.editor.replaceRange(inserted, finish, finish);
      return view.editor.getValue();
    }, plan.note, plan.initial, plan.inserted);
    assert.equal(editorText, actualText);
    await browser.waitUntil(async () => await browser.executeObsidian(async ({ app }, name, text) =>
      await app.vault.adapter.read(name) === text, plan.note, actualText), { timeout: 15000 });

    await browser.executeObsidianCommand(`${pluginId}:stop-contextual-markdown-coach`);
    await browser.waitUntil(async () => (await state()).closed, { timeout: 10000 });
    assert.equal((await state()).session, before.session);
    await write('ui-witness.json', { schema: 1, scenario: plan.scenario, session: before.session,
      actions: ['course_started', 'note_created', 'note_edited', 'course_closed'],
      obsidian: await browser.getObsidianVersion(), initialSha256: digest(plan.initial), finalSha256: digest(editorText) });

    const packet = await browser.executeObsidian(async ({ app, require }, id, session) => {
      const { telemetry: t } = app.plugins.getPlugin(id);
      if (t.sessionId !== session || !t.isLogging) throw new Error('Synthetic recorder session changed');
      await t.stopLogging('devlab_scripted_session_end');
      const identity = await t.v4ReadJsonIfExists(t.sessionPath(session));
      const summary = await t.v4ReadJsonIfExists(t.summaryPath(session));
      if (identity?.status !== 'completed' || t.queue.length || t.droppedRecords || t.storageSuspended) {
        throw new Error('Recorder did not durably complete the session');
      }
      const participant = t.settings.participantId;
      // Avoid background uploads during packaging, without altering recorded events or source files.
      t.settings.uploadEnabled = false;
      const state = await t.v4RecoverSession(session, participant);
      if (!state.chunks?.length || state.chunks.length > 32) throw new Error('Invalid bounded chunk inventory');
      const pack = await t.v4BuildChunkPack(state, state.chunks);
      const final = await t.v4BuildFinalBundle(session, participant);
      const fs = require('node:fs');
      const binary = path => fs.readFileSync(t.v4FullPath(path)).toString('base64');
      const streams = { forensic: (await t.v4ReadCanonicalForensicText(session)).trim().split('\n').map(line => JSON.parse(line)) };
      for (const kind of ['research', 'episodes', 'checkpoints', 'errors']) {
        streams[kind] = await t.v4ReadJsonlIfExists(t.streamPath(kind, session));
      }
      return { participant, session, identity, summary, streams, chunks: state.chunks.map(({ id, sha256 }) => ({ id, sha256 })),
        pack: pack.toString('base64'), bundle: binary(t.v4BundlePath(session)), bundleSha256: final.bundle.sha256,
        metadata: binary(`${t.v4MetadataDir()}/${final.metadata.file}`), metadataId: final.metadata.id, metadataSha256: final.metadata.sha256 };
    }, pluginId, before.session);

    const raw = JSON.stringify(packet);
    assert.ok(Buffer.byteLength(raw) < 2 * 1024 * 1024);
    assert.equal(packet.participant, plan.participant);
    assert.equal(packet.session, before.session);
    assert.equal(packet.identity.settings.uploadTokenConfigured, false);
    const checksum = value => digest(Buffer.from(value, 'base64'));
    assert.equal(checksum(packet.bundle), packet.bundleSha256);
    assert.equal(checksum(packet.metadata), packet.metadataSha256);
    await write('desktop-packet.json', { schema: 1, ...packet, packSha256: checksum(packet.pack) });
  });
});
