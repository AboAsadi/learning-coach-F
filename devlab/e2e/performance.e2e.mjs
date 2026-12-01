import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
describe('Bounded synthetic runtime measurements',()=>{
 it('measures a small fixed workload inside Obsidian without a performance threshold',async()=>{
  const result=await browser.executeObsidian(async({app})=>{
   const p=globalThis.process;
   const mem=()=>{try{const m=p.memoryUsage();return {rss:m.rss,heapUsed:m.heapUsed};}catch{return null;}};
   const before=mem(),samples=[];
   const folder='DevLab-perf-fixture';
   if(app.vault.getAbstractFileByPath(folder))throw Error('Fixture collision');
   await app.vault.createFolder(folder);
   for(let i=0;i<10;i++){
    const name=folder+'/note-'+i+'.md';
    const start=performance.now();
    const f=await app.vault.create(name,'# Synthetic performance fixture\n');
    await app.vault.modify(f,'# Synthetic performance fixture\nEdited.\n');
    const contents=await app.vault.read(f);
    if(!contents.includes('Edited.'))throw Error('Synthetic read failed');
    samples.push(performance.now()-start);
   }
   const sorted=[...samples].sort((a,b)=>a-b);
   return {schema:1,workload:'10 sequential synthetic note create/modify/read operations',samplesMs:samples,
     medianMs:(sorted[4]+sorted[5])/2,maxMs:sorted[9],memoryBefore:before,memoryAfter:mem(),
     node:p?.versions?.node??null,electron:p?.versions?.electron??null,
     limitation:'Wall-clock in renderer with active plugin; not isolated plugin CPU or long-term benchmark'};
  });
  assert.equal(result.samplesMs.length,10);
  assert.ok(result.samplesMs.every(n=>Number.isFinite(n)&&n>=0));
  const dir=path.join(process.env.DEVLAB_ROOT,'.devlab-reports');
  mkdirSync(dir,{recursive:true});
  writeFileSync(path.join(dir,'performance.json'),JSON.stringify(result,null,2));
  writeFileSync(path.join(dir,'300-runtime-measurement.json'),JSON.stringify({title:'Measures bounded synthetic note workload',passed:true,duration:result.samplesMs.reduce((a,b)=>a+b,0)},null,2));
 });
});
