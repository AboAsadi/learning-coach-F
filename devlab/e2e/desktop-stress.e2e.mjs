import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
describe('Bounded synthetic desktop stress',()=>{
 it('runs 50 note lifecycles in five batches without losing retained fixture notes',async()=>{
  const result=await browser.executeObsidian(async({app})=>{
   const folder='DevLab-bounded-stress';
   if(app.vault.getAbstractFileByPath(folder))throw Error('Fixture collision');
   await app.vault.createFolder(folder);
   const times=[];
   for(let batch=0;batch<5;batch++){
    const t=performance.now();
    for(let i=0;i<10;i++){
     const n=batch*10+i;
     const f=await app.vault.create(folder+'/note-'+n+'.md','# Synthetic stress\n');
     for(let j=0;j<3;j++)await app.vault.modify(f,'# Synthetic stress\nRevision '+j+'\n');
     if((await app.vault.read(f))!=='# Synthetic stress\nRevision 2\n')throw Error('Read invariant failed');
     if(n%2===0)await app.vault.delete(f);
    }
    await new Promise(resolve=>setTimeout(resolve,100));
    times.push(performance.now()-t);
   }
   const retained=app.vault.getMarkdownFiles().filter(f=>f.path.startsWith(folder+'/'));
   return {created:50,edits:150,deleted:25,retained:retained.length,batchMs:times};
  });
  assert.equal(result.retained,25);assert.equal(result.batchMs.length,5);
  const dir=path.join(process.env.DEVLAB_ROOT,'.devlab-reports');mkdirSync(dir,{recursive:true});
  writeFileSync(path.join(dir,'desktop-stress.json'),JSON.stringify({passed:true,scope:'Bounded synthetic desktop workload; not a multi-hour soak test',...result},null,2));
 });
});
