'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const E=require('../src/snapshot-enrollment.cjs');

const TELEMETRY_ID='device-01234567-89ab-4def-89ab-0123456789ab';
const CANONICAL_CLIENT='client-'+'1'.repeat(32);
const PARTICIPANT='P-1234';
const TELEMETRY_TOKEN='T'.repeat(64);
const ISSUE=()=>({status:201,data:{token:'S'.repeat(64),
  client_id:CANONICAL_CLIENT,expires_at_unix:Math.floor(Date.now()/1000)+30*24*3600}});
async function sandbox() {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'lc-shared-identity-'));
  return {dir,cleanup:()=>fs.rm(dir,{force:true,recursive:true})};
}
function makeProvider(overrides={}) {
  const calls=[];
  const provider=async ({withToken=false}={})=>{
    calls.push(withToken);
    return {
      install_id: TELEMETRY_ID,
      client_id: CANONICAL_CLIENT,
      participant_id: PARTICIPANT,
      token:withToken? TELEMETRY_TOKEN:null,
      ...overrides,
    };
  };
  return {provider,calls};
}
function agent(f,provider,request=async()=>ISSUE(),appId='vault') {
  return new E.SnapshotEnrollment({appId,directory:f.dir,
    pluginVersion:'6.4.2-beta.6',telemetryProvider:provider,request});
}
test('shares Telemetry install and client IDs but uses distinct scoped bearer',async()=>{
  const f=await sandbox();
  try{
    const inputs=[];
    const t=makeProvider();
    const x=agent(f,t.provider,async input=>{inputs.push(input);return ISSUE();});
    const got=await x.credential();
    assert.equal(got.client_id,CANONICAL_CLIENT);
    assert.equal(got.token,'S'.repeat(64));
    assert.equal(inputs.length,1);
    assert.equal(inputs[0].install_id,TELEMETRY_ID);
    assert.equal(inputs[0].telemetry_token,TELEMETRY_TOKEN);
    assert.notEqual(inputs[0].telemetry_token,got.token);
    assert.match(inputs[0].recovery_proof,/^[a-f0-9]{64}$/);
    const file=path.join(f.dir,E.FILE);
    const stat=await fs.stat(file);
    if(process.platform!=='win32') assert.equal(stat.mode&0o077,0);
    const saved=await fs.readFile(file,'utf8');
    assert.ok(!saved.includes(TELEMETRY_TOKEN),'Telemetry bearer must never be stored in Snapshot auth');
    const state=JSON.parse(saved);
    assert.equal(state.install_id,TELEMETRY_ID);
    assert.equal(state.client_id,CANONICAL_CLIENT);
    assert.equal(state.participant_id,PARTICIPANT);
    const reboot=agent(f,t.provider,()=>{throw Error('unnecessary_enrollment');});
    assert.deepEqual(await reboot.credential(),got);
    assert.deepEqual(t.calls,[false,true,false]);
  }finally{await f.cleanup();}
});
test('automatic token refresh preserves canonical IDs and recovery proof',async()=>{
  const f=await sandbox();
  try{
    const t=makeProvider();
    const inputs=[];
    const x=agent(f,t.provider,async body=>{
      inputs.push(body);
      const r=ISSUE();r.status=inputs.length===1?201:200;
      r.data.token=(inputs.length===1?'R':'Q').repeat(64);
      return r;
    });
    assert.equal((await x.credential()).token,'R'.repeat(64));
    assert.equal((await x.credential({force:true})).token,'Q'.repeat(64));
    assert.equal(inputs.length,2);
    assert.equal(inputs[0].install_id,inputs[1].install_id);
    assert.equal(inputs[0].recovery_proof,inputs[1].recovery_proof);
  }finally{await f.cleanup();}
});
test('offline registration keeps linked identity and can retry without reset',async()=>{
  const f=await sandbox();
  try{
    const t=makeProvider();
    const denied=agent(f,t.provider,async()=>({status:503,data:{error:'telemetry_identity_unavailable'}}));
    await assert.rejects(()=>denied.credential(),/snapshot_registration_http_503/);
    const before=JSON.parse(await fs.readFile(path.join(f.dir,E.FILE),'utf8'));
    assert.equal(before.token,null);
    const restored=agent(f,t.provider,async input=>{
      assert.equal(input.recovery_proof,before.recovery_proof);
      assert.equal(input.install_id,TELEMETRY_ID);
      return ISSUE();
    });
    assert.equal((await restored.credential()).client_id,CANONICAL_CLIENT);
  }finally{await f.cleanup();}
});
test('canonical Telemetry identity changes fail closed and do not overwrite proof',async()=>{
  const f=await sandbox();
  try{
    const t=makeProvider();
    await agent(f,t.provider).credential();
    const changed=makeProvider({install_id:'device-changed'});
    const wrong=agent(f,changed.provider);
    await assert.rejects(()=>wrong.credential(),/snapshot_linked_identity_mismatch_fail_closed/);
    const changedClient=makeProvider({client_id:'client-'+'2'.repeat(32)});
    await assert.rejects(()=>agent(f,changedClient.provider).credential(),/telemetry_client_identity_changed_fail_closed/);
    const file=JSON.parse(await fs.readFile(path.join(f.dir,E.FILE),'utf8'));
    assert.equal(file.install_id,TELEMETRY_ID);
    assert.equal(file.client_id,CANONICAL_CLIENT);
  }finally{await f.cleanup();}
});
test('server cannot claim a different Telemetry client ID',async()=>{
  const f=await sandbox();
  try{
    const t=makeProvider();
    const malicious=agent(f,t.provider,async()=>{
      const r=ISSUE();r.data.client_id='client-'+'f'.repeat(32);return r;
    });
    await assert.rejects(()=>malicious.credential(),/snapshot_registration_invalid_credential/);
    const saved=JSON.parse(await fs.readFile(path.join(f.dir,E.FILE),'utf8'));
    assert.equal(saved.token,null);
  }finally{await f.cleanup();}
});
test('corrupt and symlinked Snapshot auth fail closed; previous V1 file is preserved',async()=>{
  const f=await sandbox();
  try{
    const t=makeProvider();
    const old=path.join(f.dir,'.snapshot-client-auth.json');
    await fs.writeFile(old,'{"legacy":"keep"}',{mode:0o600});
    await fs.writeFile(path.join(f.dir,E.FILE),'{"schema":"corrupt"}',{mode:0o600});
    await assert.rejects(()=>agent(f,t.provider).credential(),/snapshot_linked_identity_mismatch_fail_closed/);
    await fs.unlink(path.join(f.dir,E.FILE));
    const outside=path.join(f.dir,'unrelated');
    await fs.writeFile(outside,'data');
    await fs.symlink(outside,path.join(f.dir,E.FILE));
    await assert.rejects(()=>agent(f,t.provider).credential(),/snapshot_client_auth_not_private/);
    assert.equal(await fs.readFile(old,'utf8'),'{"legacy":"keep"}');
  }finally{await f.cleanup();}
});
