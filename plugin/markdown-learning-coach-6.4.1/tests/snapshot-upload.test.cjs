'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const http=require('node:http');
const zlib=require('node:zlib');
const crypto=require('node:crypto');
const U=require('../src/snapshot-uploader.cjs');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const TOKEN='unit-test-strong-token-0123456789abcdef';
async function rig(){
  const {createSnapshotReceiver}=await import('../server/snapshot-ingest/server.mjs');
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'lc-upload-integration-'));
  const receiver=createSnapshotReceiver({directory:path.join(root,'stored'),token:TOKEN});
  await new Promise(resolve=>receiver.listen(0,'127.0.0.1',resolve));
  const endpoint=`http://127.0.0.1:${receiver.address().port}/v1/snapshots`;
  const close=async()=>{await new Promise(resolve=>receiver.close(resolve));await fs.rm(root,{force:true,recursive:true});};
  return {root,receiver,endpoint,close};
}
async function fakeArchive(directory,name='learning-coach-vault-test-abc.jsonl.gz'){
  const header=JSON.stringify({type:'header',schema:'learning-coach-local-snapshot-v1',mode:'vault'})+'\n';
  const counts={files:0,folders:0,recovery_snapshots:0,graph_edges:0,vault_bytes:0,recovery_bytes:0};
  const footer=JSON.stringify({type:'footer',schema:'learning-coach-local-snapshot-v1',counts,stream_sha256:sha(header)})+'\n';
  const file=path.join(directory,name);
  await fs.writeFile(file,zlib.gzipSync(header+footer));
  return file;
}
async function post(endpoint,token,content,override={}){
  const url=new URL(endpoint),hash=sha(content);
  const headers={'Content-Type':'application/gzip','Content-Length':String(content.length),'X-Archive-SHA256':hash,'Idempotency-Key':hash,...override};
  return new Promise((resolve,reject)=>{
    const req=http.request(url,{method:'POST',headers:{Authorization:'Bearer '+token,...headers}},res=>{
      const bufs=[];res.on('data',x=>bufs.push(x));res.on('end',()=>resolve({status:res.statusCode,data:JSON.parse(Buffer.concat(bufs))}));
    });req.on('error',reject);req.end(content);
  });
}
test('validates endpoint and preserves TLS requirement off localhost',()=>{
  assert.throws(()=>U.validateEndpoint('http://example.com/v1/snapshots'),/https/);
  assert.throws(()=>U.validateEndpoint('https://example.com/upload'),/https/);
  assert.equal(U.validateEndpoint('http://127.0.0.1:1234/v1/snapshots').pathname,'/v1/snapshots');
});
test('synthetic test reaches real local receiver without actual notes',async()=>{
  const r=await rig();try{
    const result=await U.testUpload({endpoint:r.endpoint,token:TOKEN});
    assert.equal(result.status,'uploaded');
    const st=await fs.stat(path.join(r.root,'stored',result.sha256+'.jsonl.gz'));
    assert.equal(st.size,result.bytes);
  }finally{await r.close();}
});
test('manual archive upload validates remote receipt, local repeat, server duplicate',async()=>{
  const r=await rig();const downloads=path.join(r.root,'Downloads');await fs.mkdir(downloads);
  try {
    const filename=await fakeArchive(downloads);
    const params={endpoint:r.endpoint,token:TOKEN,filename,appId:'vault-A',directory:downloads};
    const first=await U.uploadArchive(params);assert.equal(first.status,'uploaded');
    const second=await U.uploadArchive(params);assert.equal(second.status,'already_acknowledged_and_confirmed');
    const another=await U.uploadArchive({...params,appId:'vault-B'});assert.equal(another.status,'duplicate_on_server');
    const receipts=await U.readReceipts(U.receiptFile(downloads,'vault-A'),'vault-A');
    assert.equal(receipts.receipts.length,1);
    await fs.unlink(path.join(r.root,'stored',first.sha256+'.jsonl.gz'));
    const repaired=await U.uploadArchive(params);assert.equal(repaired.status,'uploaded');
    const updated=await U.readReceipts(U.receiptFile(downloads,'vault-A'),'vault-A');
    assert.equal(updated.receipts.length,1);
  } finally {await r.close();}
});
test('receiver rejects bad token, hash mismatch, invalid archive',async()=>{
  const r=await rig();try{
    const zip=zlib.gzipSync(Buffer.from('not an archive'));
    assert.equal((await post(r.endpoint,'bad-token',zip)).status,401);
    assert.equal((await post(r.endpoint,TOKEN,zip,{'X-Archive-SHA256':'0'.repeat(64),'Idempotency-Key':'0'.repeat(64)})).status,422);
    assert.equal((await post(r.endpoint,TOKEN,zip)).status,422);
    assert.deepEqual(await fs.readdir(path.join(r.root,'stored')),[]);
  }finally{await r.close();}
});
test('receipt file invalid blocks upload, never resets silently',async()=>{
  const r=await rig();const downloads=path.join(r.root,'Downloads');await fs.mkdir(downloads);
  try{
    const filename=await fakeArchive(downloads);
    await fs.writeFile(U.receiptFile(downloads,'A'),'{broken');
    await assert.rejects(()=>U.uploadArchive({endpoint:r.endpoint,token:TOKEN,filename,appId:'A',directory:downloads}),/receipts_corrupt/);
    assert.deepEqual(await fs.readdir(path.join(r.root,'stored')).catch(()=>[]),[]);
  }finally{await r.close();}
});
test('local archive discovery excludes hidden, symlink and unrelated files',async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'lc-upload-list-'));
  try{
    const good=await fakeArchive(dir);
    await fs.writeFile(path.join(dir,'private.txt'),'secret');
    await fs.symlink(good,path.join(dir,'learning-coach-vault-symlink.jsonl.gz'));
    const list=await U.listArchives(dir);
    assert.equal(list.length,1);assert.equal(list[0].filename,good);
  }finally{await fs.rm(dir,{force:true,recursive:true});}
});


test('latest-only Vault upload fails closed when legacy receiver ignores policy',async()=>{
  const r=await rig();
  const dir=path.join(r.root,'Downloads');
  await fs.mkdir(dir);
  try {
    const filename=await fakeArchive(dir);
    await assert.rejects(()=>U.uploadArchive({
      endpoint:r.endpoint,token:TOKEN,filename,appId:'vault-A',directory:dir,
      latestVault:true,attempts:1
    }),/latest_policy_not_supported/);
    const ledger=await U.readReceipts(U.receiptFile(dir,'vault-A'),'vault-A');
    assert.equal(ledger.receipts.length,0,'no false receipt for outdated server');
    assert.equal((await fs.stat(filename)).isFile(),true,'local copy survives');
  } finally {await r.close();}
});
