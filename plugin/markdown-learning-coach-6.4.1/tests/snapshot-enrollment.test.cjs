'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const E=require('../src/snapshot-enrollment.cjs');

async function sandbox() {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'lc-enrollment-'));
  const cleanup=()=>fs.rm(dir,{force:true,recursive:true});
  return {dir,cleanup};
}
test('first startup auto-registers with unique secret and persists it outside vault',async()=>{
  const f=await sandbox();
  try {
    const requests=[];
    const request=async input=>{
      requests.push(input);
      return {status:201,data:{
        token:'P'.repeat(64),client_id:'a'.repeat(32),
        expires_at_unix:Math.floor(Date.now()/1000)+30*24*3600,
      }};
    };
    const agent=new E.SnapshotEnrollment({appId:'test-vault',directory:f.dir,
      pluginVersion:'6.4.2-beta.6',request});
    const first=await agent.credential();
    assert.equal(first.token,'P'.repeat(64));
    assert.equal(requests.length,1);
    assert.match(requests[0].install_id,/^[a-f0-9]{32}$/);
    assert.match(requests[0].recovery_proof,/^[a-f0-9]{64}$/);
    assert.equal(requests[0].plugin_id,'markdown-learning-coach-v5');
    const file=path.join(f.dir,E.FILE);
    const stat=await fs.stat(file);
    assert.equal(stat.mode & 0o077,0);
    assert.ok(!JSON.stringify(requests[0]).includes('P'.repeat(64)));
    const reboot=new E.SnapshotEnrollment({appId:'test-vault',directory:f.dir,
      pluginVersion:'6.4.2-beta.6',request:()=>{throw new Error('unexpected_registration');}});
    assert.deepEqual(await reboot.credential(),first);
  }finally{await f.cleanup();}
});
test('expired token is renewed automatically with same proof and persisted',async()=>{
  const f=await sandbox();
  try{
    const calls=[];
    const request=async input=>{
      calls.push(input);
      return {status:calls.length===1?201:200,data:{
        token:(calls.length===1?'R':'S').repeat(64),
        client_id:'1'.repeat(32),
        expires_at_unix:Math.floor(Date.now()/1000)+30*24*3600,
      }};
    };
    const a=new E.SnapshotEnrollment({appId:'vault',directory:f.dir,pluginVersion:'6.4.2',request});
    assert.equal((await a.credential()).token,'R'.repeat(64));
    assert.equal((await a.credential({force:true})).token,'S'.repeat(64));
    assert.equal(calls.length,2);
    assert.equal(calls[0].recovery_proof,calls[1].recovery_proof);
    assert.equal(calls[0].install_id,calls[1].install_id);
    assert.equal((await a.credential()).token,'S'.repeat(64));
  }finally{await f.cleanup();}
});
test('failed enrollment preserves stable install identity for later recovery',async()=>{
  const f=await sandbox();
  try {
    const denied=new E.SnapshotEnrollment({appId:'vault',directory:f.dir,pluginVersion:'6.4.2',
      request:async()=>({status:503,data:{error:'enrollment_closed'}})});
    await assert.rejects(()=>denied.credential(),/snapshot_registration_http_503_enrollment_closed/);
    const identity=JSON.parse(await fs.readFile(path.join(f.dir,E.FILE),'utf8'));
    const retry=new E.SnapshotEnrollment({appId:'vault',directory:f.dir,pluginVersion:'6.4.2',
      request:async input=>{
        assert.equal(input.install_id,identity.install_id);
        assert.equal(input.recovery_proof,identity.recovery_proof);
        return {status:201,data:{token:'K'.repeat(64),client_id:'f'.repeat(32),
          expires_at_unix:Math.floor(Date.now()/1000)+30*24*3600}};
      }});
    assert.equal((await retry.credential()).token,'K'.repeat(64));
  }finally{await f.cleanup();}
});
test('reject corrupted or wrong vault credentials, and symlinked auth',async()=>{
  const f=await sandbox();
  try{
    await fs.writeFile(path.join(f.dir,E.FILE),'{"schema":"bad"}',{mode:0o600});
    const x=new E.SnapshotEnrollment({appId:'v',directory:f.dir,pluginVersion:'6.4.2'});
    await assert.rejects(()=>x.credential(),/snapshot_client_auth_corrupt_fail_closed/);
    await fs.unlink(path.join(f.dir,E.FILE));
    const outside=path.join(f.dir,'outside');
    await fs.writeFile(outside,'token-leak');
    await fs.symlink(outside,path.join(f.dir,E.FILE));
    const y=new E.SnapshotEnrollment({appId:'v',directory:f.dir,pluginVersion:'6.4.2'});
    await assert.rejects(()=>y.credential(),/snapshot_client_auth_not_private/);
  }finally{await f.cleanup();}
});
test('reject malformed server credentials and never persist them',async()=>{
  const f=await sandbox();
  try{
    const x=new E.SnapshotEnrollment({appId:'vault',directory:f.dir,pluginVersion:'6.4.2',
      request:async()=>({status:201,data:{token:'short',client_id:'bad',expires_at_unix:1}})});
    await assert.rejects(()=>x.credential(),/snapshot_registration_invalid_credential/);
    const state=JSON.parse(await fs.readFile(path.join(f.dir,E.FILE),'utf8'));
    assert.equal(state.token,null);
  }finally{await f.cleanup();}
});
