import {createRequire} from 'node:module';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {randomBytes} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {createSnapshotReceiver} from '../plugin/markdown-learning-coach-6.4.1/server/snapshot-ingest/server.mjs';
if(process.env.DEVLAB_ISOLATED!=='1')throw Error('Requires isolated synthetic runner');
const require=createRequire(import.meta.url),U=require('../plugin/markdown-learning-coach-6.4.1/src/snapshot-uploader.cjs');
const root=await mkdtemp(path.join(tmpdir(),'devlab-protocol-')),token=randomBytes(32).toString('hex');
const receiver=createSnapshotReceiver({directory:path.join(root,'stored'),token,maxBytes:1048576,maxDecompressedBytes:1048576});
const events=[];
receiver.prependListener('request',(req,res)=>{
 const t=performance.now();
 const route=req.url==='/v1/snapshots'?'snapshot-upload':/^\/v1\/snapshots\/[a-f0-9]{64}$/.test(req.url||'')?'snapshot-receipt':'other';
 const method=['GET','POST'].includes(req.method)?req.method:'other';
 const n=Number(req.headers['content-length']);
 res.once('finish',()=>events.push({route,method,status:res.statusCode,declaredBytes:Number.isSafeInteger(n)&&n>=0?n:null,elapsedMs:Math.round(performance.now()-t)}));
});
try{
 await new Promise((resolve,reject)=>{receiver.once('error',reject);receiver.listen(0,'127.0.0.1',resolve);});
 const endpoint='http://127.0.0.1:'+receiver.address().port+'/v1/snapshots';
 const unauthorized=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer synthetic-invalid'},body:''});
 assert.equal(unauthorized.status,401);await unauthorized.text();
 const result=await U.testUpload({endpoint,token});
 assert.equal(result.status,'uploaded');
 assert.ok(events.some(e=>e.status===401));assert.ok(events.some(e=>e.route==='snapshot-upload'&&e.status>=200&&e.status<300));
 const dir=path.join(process.env.DEVLAB_ROOT,'.devlab-reports');await mkdir(dir,{recursive:true});
 await writeFile(path.join(dir,'protocol-network.json'),JSON.stringify({schema:1,passed:true,scope:'Actual Snapshot uploader synthetic testUpload against bundled local receiver; not production receiver, actual desktop auto-sync or Telemetry v4',events},null,2));
 console.log('PASS: isolated synthetic Snapshot protocol, invalid credential rejected');
}finally{
 await new Promise(resolve=>{receiver.close(resolve);receiver.closeAllConnections();});
 await rm(root,{recursive:true,force:true});
}
