import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {appendFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
describe('Time-bounded synthetic desktop soak',()=>{
 it('keeps the plugin responsive and preserves a synthetic invariant for the configured duration',async function(){
  const seconds=Number(process.env.DEVLAB_SOAK_SECONDS),report=process.env.DEVLAB_SOAK_REPORT;
  if(![20,1800,7200].includes(seconds)||!report)throw Error('Invalid soak configuration');
  this.timeout((seconds+120)*1000);
  await browser.executeObsidian(async({app})=>{
   const p=app.plugins.getPlugin('markdown-learning-coach-v5');
   if(p?.manifest?.version!=='6.4.2')throw Error('Wrong plugin');
   await app.vault.create('Soak-invariant.md','# Synthetic soak invariant\n');
  });
  const start=performance.now();let batches=0,maxMs=0,last=null,checkpoint=false;
  do{
   const sample=await browser.executeObsidian(async({app},n)=>{
    const start=performance.now(),p=app.plugins.getPlugin('markdown-learning-coach-v5');
    if(!p||p.unloading)throw Error('Plugin not available');
    const f=await app.vault.create('Soak-temporary-'+n+'.md','# Synthetic temporary\n');
    await app.vault.modify(f,'# Synthetic temporary\nEdited.\n');
    if((await app.vault.read(f))!=='# Synthetic temporary\nEdited.\n')throw Error('Read failed');
    await app.vault.delete(f);
    const invariant=app.vault.getAbstractFileByPath('Soak-invariant.md');
    if(!invariant||(await app.vault.read(invariant))!=='# Synthetic soak invariant\n')throw Error('Invariant changed');
    let memory=null;
    try{const m=globalThis.process.memoryUsage();memory={rss:m.rss,heapUsed:m.heapUsed};}catch{}
    return {durationMs:performance.now()-start,memory};
   },batches);
   batches++;maxMs=Math.max(maxMs,sample.durationMs);last=sample;
   appendFileSync(path.join(report,'samples.jsonl'),JSON.stringify({batch:batches,elapsedMs:Math.round(performance.now()-start),...sample})+'\n');
   if(!checkpoint&&performance.now()-start>=1800*1000){
    checkpoint=true;
    writeFileSync(path.join(report,'checkpoint-30min.json'),JSON.stringify({passed:true,elapsedMs:Math.round(performance.now()-start),batches,scope:'30-minute checkpoint within continuous synthetic session'},null,2));
   }
   await new Promise(resolve=>setTimeout(resolve,Math.min(5000,Math.max(0,seconds*1000-(performance.now()-start)))));
  }while(performance.now()-start<seconds*1000);
  const elapsedMs=Math.round(performance.now()-start);
  assert.ok(batches>0);assert.ok(elapsedMs>=seconds*1000);
  writeFileSync(path.join(report,'summary.json'),JSON.stringify({passed:true,requestedSeconds:seconds,elapsedMs,batches,maxOperationMs:maxMs,lastSample:last,scope:'Repeated synthetic create/edit/read/delete plus persistent invariant; no production traffic, no guarantee of memory stability or complete plugin coverage'},null,2));
 });
});
