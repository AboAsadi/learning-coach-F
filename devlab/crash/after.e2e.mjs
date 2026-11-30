import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
describe('Synthetic desktop crash recovery',()=>{
 it('reopens the vault after deliberate interruption and checks persisted invariants',async()=>{
  const report=path.join(process.env.DEVLAB_ROOT,'.devlab-reports','crash');
  const termination=JSON.parse(readFileSync(path.join(report,'termination.json')));
  assert.equal(termination.gracefulShutdown,false);
  const state=await browser.executeObsidian(async({app})=>{
   const p=app.plugins.getPlugin('markdown-learning-coach-v5'),s=p?.data?.courses?.markdown;
   const f=app.vault.getAbstractFileByPath('Crash-invariant.md');
   return {version:p?.manifest?.version,active:s?.active,lessonIndex:s?.lessonIndex,preserved:!!f&&(await app.vault.read(f))==='# Synthetic crash invariant\n'};
  });
  assert.equal(state.version,'6.4.2');assert.equal(state.preserved,true);assert.equal(state.active,false);
  assert.equal(state.lessonIndex,termination.ready.lessonIndex);
  writeFileSync(path.join(report,'recovery.json'),JSON.stringify({passed:true,scope:'Abrupt process termination after persisted synthetic note and course state; no guarantee for pending writes',state},null,2));
 });
});
