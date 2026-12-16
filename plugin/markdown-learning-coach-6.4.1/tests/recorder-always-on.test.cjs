'use strict';
// Regression tests replace the old always-on requirements.
const test = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {EventEmitter} = require('node:events');
const https = require('node:https');
const {Study} = require('../src/study-events.cjs');

function setup(t, send) {
  const data = new Map(), handlers = new Map();
  const storage = {getItem:k => data.get(k) ?? null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const dom = {addEventListener:(k,fn)=>handlers.set(k,fn), removeEventListener:k=>handlers.delete(k)};
  const bus = {on(k,fn){handlers.set(k,fn);return k;},offref:k=>handlers.delete(k)};
  const view = {file:{path:'private.md',extension:'md'},containerEl:{contains:()=>true}};
  const app = {vault:bus,workspace:{...bus,activeLeaf:{view},containerEl:{ownerDocument:dom}}};
  const study = new Study('test',storage,send);
  t.after(()=>study.stop());
  return {study,storage,handlers,app,view,data};
}

test('activity transport accepts successful 2xx registration and reports HTTP failures',async t=>{
  const statuses=[201,503];
  t.mock.method(https,'request',(_options,callback)=>{
    const request=new EventEmitter();
    request.setTimeout=()=>{};
    request.end=()=>{
      const response=new EventEmitter();
      response.statusCode=statuses.shift();
      response.setEncoding=()=>{};
      callback(response);
      queueMicrotask(()=>{
        response.emit('data',JSON.stringify({ok:true}));
        response.emit('end');
      });
    };
    return request;
  });
  const study=new Study('transport-test',{});

  assert.deepEqual(await study.send('/register','{}',null,new AbortController().signal),{ok:true});
  await assert.rejects(
    study.send('/v4/upload/activity/study-test','{}',null,new AbortController().signal),
    /activity_upload_http_503/,
  );
});

test('automatic recording outside coach never reads event text, raw keys or clipboard',async t=>{
  const sent = [];
  const {study,handlers,app,view} = setup(t, async (path,body) => {
    sent.push(body);
    if (path === '/register') return {ok:true,participant_id:JSON.parse(body).participant_id,token:'a'.repeat(43)};
    return {ok:true,sha256:createHash('sha256').update(body).digest('hex')};
  });
  study.start(app);
  assert.equal(study.active,true);
  study.record('open');
  await study.drain();
  assert.equal(handlers.size > 0,true);
  const event = {target:{closest:()=>({})},get clipboardData(){assert.fail();},get key(){assert.fail();}};
  handlers.get('copy')(event);
  handlers.get('editor-change')({getValue(){assert.fail();}},view);
  handlers.get('file-open')(view.file);
  handlers.get('modify')({extension:'png'});
  study.record('untrusted-action');
  assert.equal(handlers.has('keydown'),false);
  study.flush();
  await study.drain();
  assert.equal(study.pending,0);
  assert.equal(sent.length,2);
  assert.doesNotMatch(sent.join(''),/private|untrusted/);
  const rows = JSON.parse(sent[1]).events;
  assert.ok(rows.every(r=>r.length===2 && Number.isInteger(r[0])));
  assert.deepEqual(rows.map(r=>r[1]),['session_start','open','copy','edit','open']);
});

test('legacy refusal does not block automatic recording on startup',t=>{
  const {study,app,storage,handlers}=setup(t);
  storage.setItem(study.prefix+'choice','no');
  study.start(app);
  assert.equal(study.active,true);
  assert.equal(handlers.size,9);
  assert.ok(study.state.id);
  assert.equal(study.buffer[0][1],'session_start');
});

test('bad receipt retains bounded batches and participant identity across reload',async t=>{
  const {study,app,storage} = setup(t,async(path,body)=> path === '/register' ?
    {ok:true,token:'c'.repeat(43),participant_id:JSON.parse(body).participant_id} : {ok:true,sha256:'bad'});
  study.start(app);
  const participant = study.state.id;
  study.flush();
  await study.drain();
  assert.equal(study.pending,1);
  study.stop();
  const next = new Study('test',storage,async()=>{throw Error('offline');});
  t.after(()=>next.stop());
  next.start(app);
  assert.equal(next.state.id,participant);
  assert.equal(next.pending,2);
  for (let i=0;i<35000;i++) next.record('edit');
  assert.equal(next.pending,256);
  assert.equal(next.error,'full');
  assert.equal(next.state.id,participant);
});

test('storage failure during automatic startup cannot enable listeners',t=>{
  const {study,storage,app,handlers} = setup(t);
  storage.setItem=()=>{throw Error('quota');};
  assert.throws(()=>study.start(app),/quota/);
  assert.equal(study.active,false);
  assert.equal(handlers.size,0);
});
