import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {writeFileSync,renameSync} from 'node:fs';
import path from 'node:path';
describe('Deliberate interruption of a synthetic desktop session',()=>{
 it('persists a note and course state then signals the isolated supervisor',async()=>{
  const ready=await browser.executeObsidian(async({app})=>{
   const id='markdown-learning-coach-v5',p=app.plugins.getPlugin(id);
   if(p?.manifest?.version!=='6.4.2')throw Error('Unexpected plugin version');
   const f=await app.vault.create('Crash-invariant.md','# Synthetic crash invariant\n');
   await p.startCourse('markdown');if(p.controller?.state?.active!==true)throw Error('Course failed');
   await p.stop(true);
   const s=JSON.parse(await app.vault.adapter.read(app.vault.configDir+'/plugins/'+id+'/data.json')).courses?.markdown;
   return {kind:'synthetic-crash-ready',version:p.manifest.version,persisted:(await app.vault.read(f))==='# Synthetic crash invariant\n'&&s?.active===false&&Number.isInteger(s?.lessonIndex),lessonIndex:s?.lessonIndex};
  });
  assert.equal(ready.persisted,true);
  const marker=path.join(process.env.DEVLAB_ROOT,'.devlab-crash','ready.json');
  writeFileSync(marker+'.tmp',JSON.stringify(ready),{flag:'wx'});
  renameSync(marker+'.tmp',marker);
  // Never finish gracefully: dedicated PID namespace supervisor terminates it.
  await new Promise(resolve=>setTimeout(resolve,75000));
  throw Error('Supervisor failed to interrupt session');
 });
});
