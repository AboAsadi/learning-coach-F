import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { once } from 'node:events';
import fs from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { gzipSync } from 'node:zlib';
import transport from '../../plugin/markdown-learning-coach-6.4.1/src/telemetry-state-store.cjs';

const src = new URL('../../plugin/markdown-learning-coach-6.4.1/src/', import.meta.url);
const participant = 'synthetic-v4-participant';
const session = 'synthetic-v4-session';
const vault = 'synthetic-v4-vault';
const initialToken = 'synthetic-v4-token-before-rotation';
const rotatedToken = 'synthetic-v4-token-after-rotation';
const route = '/v4/upload/chunks';
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');

function part(source, first, last) {
  const start = source.indexOf(first);
  const end = source.indexOf(last, start + first.length);
  assert.ok(start >= 0 && end > start, 'Reviewed transport source boundaries have changed');
  return source.slice(start, end);
}

async function buildClient(origin, folder, defaults) {
  class V4Telemetry {
    constructor() {
      this.settings = { uploadTimeoutSeconds: 1 };
      this.manifest = { version: '0.0.0-lab' };
      this.token = initialToken;
      this.credentialResets = 0;
    }
    normalizeUploadUrl() { return new URL(origin); }
    ensureUploadCredential() { return this.token; }
    resetUploadCredential() { this.credentialResets++; this.token = rotatedToken; }
    v4ChunkDir() { return folder; }
    v4FullPath(name) { return name; }
    v4WriteState(state) { return transport.write(join(folder, 'state.json'), state, vault); }
    readState() { return transport.read(join(folder, 'state.json'), defaults, vault); }
  }
  const input = {
    Agent: http.Agent,
    request(url, options, callback) {
      assert.equal(url.origin, origin);
      assert.equal(url.pathname, route);
      return http.request(url, options, callback);
    }
  };
  const uploadSource = await readFile(new URL('92-telemetry-07-telemetry-transport-v4.js', src), 'utf8');
  const codec = await readFile(new URL('91-telemetry-06-telemetry-codec-v4.js', src), 'utf8');
  const settings = uploadSource.split('\n').filter(line => /^const V4_(MAX_BATCH_COMPRESSED_BYTES|MIN_PACK_BYTES|MAX_RESPONSE_BYTES) = /.test(line));
  assert.equal(settings.length, 3);
  const { encode, encodeBundle } = vm.runInNewContext([
    codec, settings.join('\n'),
    part(uploadSource, 'function v4ProtocolError', 'IntegratedTelemetry.DEFAULT_SETTINGS.'),
    part(uploadSource, 'function v4Sha256Buffer', 'async function v4Sha256File'),
    part(uploadSource, 'V4Telemetry.prototype.v4NormalizeUrl', 'V4Telemetry.prototype.v4MetadataExistsRemotely'),
    part(uploadSource, 'V4Telemetry.prototype.v4BuildChunkPackBuffer', 'V4Telemetry.prototype.v4GetServerStatus'),
    '({ encode: v4cEncodeRecordSet, encodeBundle: v4cEncodeBundle });'
  ].join('\n'), {
    require(name) {
      assert.equal(name, 'crypto');
      return crypto;
    },
    Buffer, V4Telemetry, V4_http: input, V4_fs: fs, V4_crypto: crypto,
    V4_https: { request() { throw new Error('HTTPS transport unavailable in loopback fixture'); } }
  }, { filename: 'learning-coach-v4-transport-fixture', timeout: 1000 });
  return { client: new V4Telemetry(), encode, encodeBundle };
}

function inspectPack(payload, chunks) {
  const magic = Buffer.from('PKM4PK01', 'ascii');
  assert.deepEqual(payload.subarray(0, 8), magic);
  let offset = magic.length;
  const uvar = () => {
    let value = 0;
    let factor = 1;
    for (let n = 0; n < 7; n++) {
      const byte = payload[offset++];
      assert.notEqual(byte, undefined);
      value += (byte & 127) * factor;
      if (!(byte & 128)) return value;
      factor *= 128;
    }
    throw new Error('Unexpected descriptor length');
  };
  assert.equal(uvar(), 1);
  assert.equal(payload.subarray(offset, offset + 16).toString('hex'),
    hash(`${participant}\0${session}\0pack`).slice(0, 32));
  offset += 16;
  assert.equal(uvar(), chunks.length);
  for (const { meta } of chunks) {
    assert.equal(uvar(), Number(meta.id));
    assert.equal(payload.subarray(offset, offset + 32).toString('hex'), meta.sha256);
    offset += 32;
    assert.deepEqual([uvar(), uvar(), uvar(), uvar(), uvar()],
      [meta.bytes, meta.raw_bytes, meta.event_count, meta.first_q, meta.last_q]);
  }
  assert.deepEqual(payload.subarray(offset), Buffer.concat(chunks.map(x => x.bytes)));
}

test('real v4 chunk transport retains pending bytes through failures and reconciles duplicate receipts', { timeout: 30000 }, async t => {
  assert.equal(process.env.DEVLAB_ISOLATED, '1');
  const folder = await mkdtemp(join(tmpdir(), 'lc-v4-loopback-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const stateFile = join(folder, 'state.json');
  const defaults = {
    schema_version: '4.0.0', transport_version: 4, participant_id: participant, session_id: session,
    status: 'pending', session_closed: false, next_chunk_id: 3, chunks: []
  };
  const steps = ['401', '429', '500', 'disconnect', 'invalid-hash', 'repeated-ack', 'partial', 'retry', 'duplicate'];
  const seen = [];
  const stored = new Map();
  let handlerError;
  let chunks;
  let wirePack;
  const receiver = http.createServer(async (req, res) => {
    try {
      const step = steps[seen.length];
      assert.ok(step);
      seen.push(step);
      assert.equal(req.method, 'POST');
      assert.equal(req.url, route);
      assert.equal(req.headers.authorization, 'Bearer ' + (step === '401' ? initialToken : rotatedToken));
      assert.equal(req.headers['x-participant-id'], participant);
      assert.equal(req.headers['x-session-id'], session);
      const send = (status, body, headers = {}) => {
        res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
        res.end(JSON.stringify(body));
      };
      if (step === 'disconnect') {
        req.socket.destroy();
        return;
      }
      const parts = [];
      let bytes = 0;
      for await (const part of req) {
        bytes += part.length;
        assert.ok(bytes < 65536, 'Synthetic transport body exceeded bounds');
        parts.push(part);
      }
      const packed = Buffer.concat(parts);
      assert.equal(req.headers['x-content-sha256'], hash(packed));
      const requested = step === 'retry' ? chunks.slice(1) : chunks;
      inspectPack(packed, requested);
      if (step === 'duplicate') wirePack = packed;
      if (step === '401' || step === '429' || step === '500') {
        send(Number(step), { ok: false }, step === '429' ? { 'Retry-After': '2' } : {});
        return;
      }
      const selected = ['invalid-hash', 'repeated-ack', 'partial'].includes(step) ? requested.slice(0, 1) : requested;
      const accepted = [];
      const duplicates = [];
      const receipts = selected.map(({ meta, bytes }) => {
        if (step === 'invalid-hash') {
          accepted.push(meta.id);
          return { id: meta.id, sha256: '0'.repeat(64) };
        }
        if (step === 'repeated-ack') {
          accepted.push(meta.id, meta.id);
          return { id: meta.id, sha256: meta.sha256 };
        }
        if (stored.has(meta.id)) {
          assert.deepEqual(stored.get(meta.id), bytes);
          duplicates.push(meta.id);
        } else {
          stored.set(meta.id, bytes);
          accepted.push(meta.id);
        }
        return { id: meta.id, sha256: meta.sha256 };
      });
      send(200, { ok: true, participant_id: participant, session_id: session, accepted, duplicates, receipts });
    } catch (error) {
      handlerError ??= error;
      res.writeHead(500);
      res.end();
    }
  });
  receiver.listen(0, '127.0.0.1');
  await once(receiver, 'listening');
  t.after(() => new Promise(resolve => {
    receiver.close(resolve);
    receiver.closeAllConnections();
  }));
  const { client, encode, encodeBundle } = await buildClient('http://127.0.0.1:' + receiver.address().port, folder, defaults);
  t.after(() => client.v4HttpAgent?.destroy());
  chunks = [1, 2].map(n => {
    const id = String(n).padStart(8, '0');
    const events = [n * 2 - 1, n * 2].map(q => ({
      v: 2, q, sq: q, t: q, e: 'synthetic-lesson', c: 'lab', s: 'fixture'
    }));
    const raw = events.map(e => JSON.stringify(e)).join('\n') + '\n';
    const rawBytes = Buffer.byteLength(raw);
    const bytes = gzipSync(encode(events, 'event', { identity: `${participant}\0${session}\0${id}`, rawBytes }));
    return { bytes, events, meta: { id, file: id + '.pkt4.gz', sha256: hash(bytes), bytes: bytes.length,
      raw_bytes: rawBytes, event_count: events.length, first_q: events[0].q, last_q: events.at(-1).q, acked: false } };
  });
  for (const { meta, bytes } of chunks) await writeFile(join(folder, meta.file), bytes);
  await writeFile(stateFile, JSON.stringify({ ...defaults, chunks: chunks.map(x => x.meta) }));

  const attempt = async (select = state => state.chunks) => {
    const state = await client.readState();
    return client.v4UploadChunkBatch(state, select(state));
  };
  const acknowledged = async () => (await client.readState()).chunks.map(x => x.acked);
  await assert.rejects(attempt, { httpStatus: 429, retryAfterMs: 2000 });
  assert.equal(client.credentialResets, 1);
  await assert.rejects(attempt, { httpStatus: 500 });
  await assert.rejects(attempt, /socket hang up|ECONNRESET/);
  await assert.rejects(attempt, /receipt checksum mismatch/);
  await assert.rejects(attempt, /unknown or repeated chunk acknowledgement/);
  assert.deepEqual(await acknowledged(), [false, false]);
  assert.equal(stored.size, 0);
  await assert.rejects(attempt, /Partial chunk acknowledgement/);
  assert.deepEqual(await acknowledged(), [true, false]);
  assert.equal(stored.size, 1);
  await attempt(state => state.chunks.filter(chunk => !chunk.acked));
  assert.deepEqual(await acknowledged(), [true, true]);
  await attempt();
  assert.equal(stored.size, 2);
  assert.equal(handlerError, undefined);
  assert.deepEqual(seen, steps);
  for (const { meta, bytes } of chunks) {
    assert.deepEqual(await readFile(join(folder, meta.file)), bytes);
    assert.deepEqual(stored.get(meta.id), bytes);
  }
  if (process.env.DEVLAB_WIRE_FIXTURE) {
    const environment = { platform: 'synthetic-linux', fixture: 'devlab-v4' };
    const environmentJson = Buffer.from(JSON.stringify(environment));
    const metadata = gzipSync(environmentJson);
    const metadataId = hash(environmentJson);
    const summary = { session_id: session, fixture: 'devlab-v4' };
    const sessionState = { session_id: session, status: 'completed', environment_ref: metadataId };
    const streams = {
      research: [{ v: 2, q: 1, sq: 1, t: 1, e: 'synthetic-lesson', c: 'lab', s: 'fixture' }],
      episodes: [], checkpoints: [], errors: []
    };
    const counts = { forensic: { 'synthetic-lesson': 4 }, research: { 'synthetic-lesson': 1 },
      episodes: {}, checkpoints: {}, errors: {} };
    const bundle = gzipSync(encodeBundle({ participantId: participant, sessionId: session,
      environmentRef: metadataId, streams, summary, session: sessionState, expectedEventCounts: counts }));
    await writeFile(process.env.DEVLAB_WIRE_FIXTURE, JSON.stringify({
      schema: 2, participant, session, packSha256: hash(wirePack),
      packBase64: wirePack.toString('base64'),
      metadata: { id: metadataId, sha256: hash(metadata), base64: metadata.toString('base64'), environment },
      bundle: { sha256: hash(bundle), base64: bundle.toString('base64'), streams, summary, counts },
      chunks: chunks.map(({ meta, events }) => ({
        id: meta.id, sha256: meta.sha256, bytes: meta.bytes, rawBytes: meta.raw_bytes, events
      }))
    }, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  }
  t.diagnostic('v4 real client created 9 loopback requests, 2 distinct stored chunks, 2 durable ACKs and 0 lost payloads');
});
