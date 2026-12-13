'use strict';
// Regression tests replace the old always-on requirements.
const test = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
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

test('opt-in outside coach never reads event text, raw keys or clipboard',async t=>{
  const sent = [];
  const {study,handlers,app,view} = setup(t, async (path,body) => {
    sent.push(body);
    if (path === '/register') return {ok:true,participant_id:JSON.parse(body).participant_id,token:'a'.repeat(43)};
    return {ok:true,sha256:createHash('sha256').update(body).digest('hex')};
  });
  study.start(app);
  study.record('open');
  await study.drain();
  assert.equal(handlers.size + sent.length,0);
  study.choose(true,app);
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
  assert.deepEqual(rows.map(r=>r[1]),['session_start','copy','edit','open']);
});

test('revocation cancels in-flight registration and clears pending data',async t=>{
  let done, signal;
  const {study,app,handlers,data} = setup(t, (_,body,token,s)=>{
    signal=s;
    return new Promise(resolve=>{done=()=>resolve({ok:true,participant_id:JSON.parse(body).participant_id,token:'b'.repeat(43)});});
  });
  study.choose(true,app);
  study.flush();
  const sending = study.drain();
  study.choose(false,app);
  assert.ok(signal.aborted);
  done();
  await sending;
  assert.deepEqual([...data.values()],['no']);
  assert.equal(study.active,false);
  assert.equal(handlers.size,0);
});

test('bad receipt retains bounded batches across reload, withdrawal clears the queue',async t=>{
  const {study,app,storage} = setup(t,async(path,body)=> path === '/register' ?
    {ok:true,token:'c'.repeat(43),participant_id:JSON.parse(body).participant_id} : {ok:true,sha256:'bad'});
  study.choose(true,app);
  study.flush();
  await study.drain();
  assert.equal(study.pending,1);
  study.stop();
  const next = new Study('test',storage,async()=>{throw Error('offline');});
  t.after(()=>next.stop());
  next.start(app);
  assert.equal(next.pending,2);
  for (let i=0;i<35000;i++) next.record('edit');
  assert.equal(next.pending,256);
  assert.equal(next.error,'full');
  next.choose(false,app);
  assert.equal(next.pending,0);
});

test('storage failure during consent cannot enable listeners',t=>{
  const {study,storage,app,handlers} = setup(t);
  storage.setItem=()=>{throw Error('quota');};
  assert.throws(()=>study.choose(true,app),/quota/);
  assert.equal(study.active,false);
  assert.equal(handlers.size,0);
});
