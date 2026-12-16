'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {SnapshotTelemetryIdentity} = require('../src/snapshot-identity.cjs');

function plugin(telemetry = {}) {
  const instance = {
    data: {telemetry},
    manifest: {id:'markdown-learning-coach-v5',version:'6.5.0'},
    saved: [],
    async saveQueued(data) {
      this.saved.push(JSON.parse(JSON.stringify(data)));
    },
  };
  return instance;
}

test('snapshot auth reuses a saved team identity and persists a valid registration',async()=>{
  const owner=plugin({deviceId:'device-existing',participantId:'P-existing',captureKeyboard:false});
  const requests=[];
  const identity=new SnapshotTelemetryIdentity(owner,async payload=>{
    requests.push(payload);
    return {status:201,json:{
      token:'t'.repeat(64),client_id:'client-'+'a'.repeat(32),participant_id:payload.participant_id,
    }};
  });

  const local=await identity.provide();
  assert.equal(local.install_id,'device-existing');
  assert.equal(owner.saved.length,0);
  const authenticated=await identity.provide({withToken:true});

  assert.equal(requests.length,1);
  assert.deepEqual(requests[0],{
    install_id:'device-existing',participant_id:'P-existing',
    plugin_id:'markdown-learning-coach-v5',plugin_version:'6.5.0',
  });
  assert.equal(authenticated.token,'t'.repeat(64));
  assert.equal(authenticated.client_id,'client-'+'a'.repeat(32));
  assert.equal(owner.data.telemetry.uploadToken,'t'.repeat(64));
  assert.equal(owner.data.telemetry.captureKeyboard,false);
  assert.equal(owner.saved.length,1);
});

test('new identity is persisted before snapshot enrollment can use it',async()=>{
  const owner=plugin();
  const identity=new SnapshotTelemetryIdentity(owner,async()=>({status:503,json:{}}));
  const local=await identity.provide();

  assert.match(local.install_id,/^device-[a-f0-9]{32}$/);
  assert.match(local.participant_id,/^P-[a-f0-9]{12}$/);
  assert.equal(owner.saved.length,1);
  assert.equal(owner.saved[0].telemetry.deviceId,local.install_id);
  await assert.rejects(identity.provide({withToken:true}),/registration_http_503/);
  assert.equal(owner.data.telemetry.uploadToken,'');
});

test('valid existing snapshot credentials do not trigger duplicate registration',async()=>{
  const owner=plugin({
    deviceId:'device-existing',participantId:'P-existing',
    uploadToken:'t'.repeat(64),uploadClientId:'client-'+'b'.repeat(32),
  });
  let requests=0;
  const identity=new SnapshotTelemetryIdentity(owner,async()=>{requests++;throw new Error('unexpected');});

  const auth=await identity.provide({withToken:true});
  assert.equal(auth.token,'t'.repeat(64));
  assert.equal(requests,0);
});
