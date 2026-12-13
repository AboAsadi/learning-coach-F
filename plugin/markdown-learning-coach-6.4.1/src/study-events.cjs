'use strict';
// A separate format and namespace. Never import previous recordings, settings or credentials.
const {createHash, randomBytes} = require('node:crypto');
const host = 'telemetry.biotron.ir';
const kinds = new Set(['open','create','modify','rename','delete','edit','copy','cut','paste',
  'course_start','progress','course_close','session_start','session_end']);
const digest = value => createHash('sha256').update(value).digest('hex');
const randomId = () => randomBytes(16).toString('hex');
const capacity = 256, batchSize = 128;

function post(path, body, token, signal) {
  return new Promise((resolve, reject) => {
    const headers = {'Content-Type':'application/json','Content-Length': Buffer.byteLength(body)};
    if (token) headers.Authorization = 'Bearer ' + token;
    const req = require('node:https').request({hostname: host, path, method:'POST', headers, signal}, res => {
      let text = '';
      res.setEncoding('utf8');
      res.on('error', reject);
      res.on('data', chunk => {
        if (text.length + chunk.length > 4096) res.destroy(new Error('oversize receipt'));
        else text += chunk;
      });
      res.on('end', () => {
        try {
          if (res.statusCode !== 200) throw new Error('receipt unavailable');
          resolve(JSON.parse(text));
        } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.setTimeout(15000, () => req.destroy(new Error('timeout')));
    req.end(body);
  });
}

// Revalidate persisted batches before transport. No strings from an event object,
// local settings, clipboard or file may become part of a research event.
function valid(body) {
  const b = JSON.parse(body);
  return b?.v === 1 && Number.isSafeInteger(b.seq) && b.seq >= 0 &&
    Number.isSafeInteger(b.consented) && b.consented > 0 &&
    Array.isArray(b.events) && b.events.length > 0 && b.events.length <= batchSize &&
    b.events.every(row => Array.isArray(row) && row.length === 2 &&
      Number.isSafeInteger(row[0]) && row[0] >= 0 && kinds.has(row[1])) &&
    body === JSON.stringify({v:1,consented:b.consented,seq:b.seq,events:b.events});
}

class Study {
  constructor(scope, storage, send = post) {
    if (!scope) throw new Error('missing local scope');
    this.prefix = 'lc.study.1.' + digest(scope) + '.';
    this.storage = storage;
    this.send = send;
    this.active = false;
    this.cleanups = [];
    this.buffer = [];
    this.error = '';
    this.run = 0;
    this.ticks = 0;
  }
  get choice() { return this.storage.getItem(this.prefix + 'choice'); }
  get pending() { return this.state ? this.state.next - this.state.first : 0; }
  key(index) { return this.prefix + 'batch.' + (index % capacity); }
  save(state) {
    this.storage.setItem(this.prefix + 'state', JSON.stringify(state));
    this.state = state;
  }
  choose(yes, app) {
    this.stop(false);
    // Drop the previous grant first, even if a full quota prevents new writes.
    this.storage.removeItem(this.prefix + 'choice');
    this.storage.removeItem(this.prefix + 'state');
    for (let i=0; i<capacity; i++) this.storage.removeItem(this.key(i));
    this.state = null;
    this.error = '';
    if (yes) this.save({id:randomId(), install:randomId(), consented:Math.floor(Date.now()/1000), first:0, next:0});
    this.storage.setItem(this.prefix + 'choice', yes ? 'yes' : 'no');
    if (yes) this.start(app);
  }
  start(app) {
    if (this.active || this.choice !== 'yes') return;
    const s = JSON.parse(this.storage.getItem(this.prefix + 'state'));
    if (!s || ![s.id,s.install].every(x => typeof x === 'string' && /^[a-f0-9]{32}$/.test(x)) ||
        !Number.isSafeInteger(s.consented) || s.consented <= 0 ||
        ![s.first,s.next].every(n => Number.isSafeInteger(n) && n >= 0) || s.next < s.first ||
        s.next - s.first > capacity || (s.token !== undefined && !/^[A-Za-z0-9_-]{43}$/.test(s.token)))
      throw new Error('invalid local consent state');
    this.state = s;
    this.active = true;
    const run = ++this.run;
    this.abort = new AbortController();
    const listen = (source, name, fn) => {
      const ref = source.on(name, (...args) => { if (this.active && this.run === run) fn(...args); });
      this.cleanups.push(() => source.offref(ref));
    };
    try {
      const md = f => f?.extension === 'md';
      for (const kind of ['create','modify','rename','delete'])
        listen(app.vault, kind, file => { if (md(file)) this.record(kind); });
      listen(app.workspace, 'file-open', file => { if (md(file)) this.record('open'); });
      listen(app.workspace, 'editor-change', (_, view) => { if (md(view?.file)) this.record('edit'); });
      // Only the event type in this Vault's active Markdown editor. No key listeners.
      const doc = app.workspace.containerEl?.ownerDocument;
      if (doc) for (const kind of ['copy','cut','paste']) {
        const handle = event => {
          const leaf = app.workspace.activeLeaf?.view;
          const editor = event.target?.closest?.('.markdown-source-view .cm-content');
          if (editor && md(leaf?.file) && leaf.containerEl?.contains(editor)) this.record(kind);
        };
        doc.addEventListener(kind, handle, true);
        this.cleanups.push(() => doc.removeEventListener(kind, handle, true));
      }
      this.record('session_start');
      this.timer = setInterval(() => this.tick(), 5000);
      if (this.pending) void this.drain();
    } catch (err) { this.stop(false); throw err; }
  }
  record(kind) {
    if (!this.active || !kinds.has(kind)) return;
    if (this.buffer.length >= batchSize) {
      this.error = 'full';
      return;
    }
    this.buffer.push([Math.floor(Date.now()/1000), kind]);
    if (this.buffer.length === batchSize) this.flush();
  }
  flush() {
    if (!this.active || !this.buffer.length) return;
    if (this.pending >= capacity) { this.error = 'full'; return; }
    try {
      const seq = this.state.next;
      this.storage.setItem(this.key(seq), JSON.stringify({v:1,consented:this.state.consented,seq,events:this.buffer}));
      this.save({...this.state, next:seq+1});
      this.buffer = [];
    } catch { this.error = 'full'; }
  }
  tick() {
    if (!this.active) return;
    this.flush();
    if (this.ticks++ % 6 === 0 || this.pending >= 4) void this.drain();
  }
  async drain() {
    if (!this.active || !this.pending || this.busy || Date.now() < (this.retryAt || 0)) return;
    const run = this.run, signal = this.abort.signal;
    this.busy = true;
    try {
      const participant = 'study-' + this.state.id;
      if (!this.state.token) {
        const result = await this.send('/register', JSON.stringify({
          participant_id: participant, install_id:'study-' + this.state.install,
          plugin_id:'markdown-learning-coach-v5', plugin_version:'6.5.0'
        }), null, signal);
        if (run !== this.run) return;
        if (!result?.ok || result.participant_id !== participant ||
            typeof result.token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(result.token)) throw new Error('registration');
        this.save({...this.state,token:result.token});
      }
      for (let n=0; n<4 && this.pending && run === this.run; n++) {
        const i = this.state.first;
        const body = this.storage.getItem(this.key(i));
        if (!body || !valid(body) || JSON.parse(body).seq !== i ||
            JSON.parse(body).consented !== this.state.consented) throw new Error('invalid queue');
        const result = await this.send('/v4/upload/activity/' + participant, body, this.state.token, signal);
        if (run !== this.run) return;
        if (!result?.ok || result.sha256 !== digest(body)) throw new Error('receipt');
        this.save({...this.state,first:i+1});
        this.storage.removeItem(this.key(i));
      }
      if (this.error === 'network') this.error = '';
    } catch {
      if (run === this.run) {
        if (!this.error) this.error = 'network';
        this.retryAt = Date.now()+60000;
      }
    } finally { if (run === this.run) this.busy = false; }
  }
  stop(keep = true) {
    if (this.active && keep) { this.record('session_end'); this.flush(); }
    this.active = false;
    this.run++;
    clearInterval(this.timer);
    this.abort?.abort();
    this.busy = false;
    this.retryAt = this.ticks = 0;
    for (const fn of this.cleanups.splice(0)) { try { fn(); } catch {} }
    this.buffer = [];
  }
}
module.exports = {Study,host};
