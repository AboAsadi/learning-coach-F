// Synthetic educational lab, same-machine alternating comparison. No live plugin.
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {ResourceManager,summarizeDemoText}=require('../../plugin/markdown-learning-coach-6.4.1/src/resource-manager.cjs');
const text='Synthetic educational text سلام\n'.repeat(3000);
const expected=summarizeDemoText(text);
const med=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
async function workerPass(useWorker){
 const manager=new ResourceManager();let ticks=0;const timer=setInterval(()=>ticks++,1);
 const start=performance.now();
 try{const result=useWorker?await manager.summarizeDemoInWorker(text):manager.measureInteractive(()=>summarizeDemoText(text));assert.deepEqual(result,expected);return {wall_ms:performance.now()-start,timer_ticks:ticks};}
 finally{clearInterval(timer);manager.close();}
}
const before=[],after=[];
for(let i=0;i<5;i++){if(i%2){after.push(await workerPass(true));before.push(await workerPass(false));}else{before.push(await workerPass(false));after.push(await workerPass(true));}}
const dir=await mkdtemp(path.join(tmpdir(),'educational-resource-fixture-'));
try{
 const mgr=new ResourceManager();let active=0,peak=0;const payload='Synthetic fixture\n'.repeat(1024);
 const start=performance.now();
 const results=await Promise.all(Array.from({length:8},(_,i)=>mgr.schedule('education_io',async()=>{active++;peak=Math.max(peak,active);try{const f=path.join(dir,String(i));await writeFile(f,payload);assert.equal(await readFile(f,'utf8'),payload);return true;}finally{active--;}},{bytes:payload.length*4})));
 assert.ok(results.every(Boolean));assert.equal(peak,1);const ioWall=performance.now()-start;mgr.close();assert.equal(mgr.report().scheduler.active,0);
 console.log('DEVLAB_RESOURCE_BENCH '+JSON.stringify({synthetic:true,worker:{repeats:5,inline:before,worker:after,inline_median_ms:med(before.map(r=>r.wall_ms)),worker_median_ms:med(after.map(r=>r.wall_ms)),scope:'fresh worker overhead vs inline, ticks are not UI frame latency'},io:{jobs:8,peak,wall_ms:ioWall},report:mgr.report()}));
}finally{await rm(dir,{recursive:true,force:true});}
