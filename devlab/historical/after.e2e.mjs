import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
describe('Upgraded 6.4.2 synthetic session',()=>{
 it('preserves historical note and persisted course progress after manual replacement',async()=>{
  const expected=JSON.parse(readFileSync(path.join(process.env.DEVLAB_HISTORICAL_REPORT,'before-state.json')));
  const state=await browser.executeObsidian(async({app})=>{
   const id='markdown-learning-coach-v5',p=app.plugins.getPlugin(id);
   if(p?.manifest?.version!=='6.4.2')throw Error('Wrong upgraded version');
   const s=p.data?.courses?.markdown;
   const note=await app.vault.read(app.vault.getAbstractFileByPath('Historical-invariant.md'));
   return {version:p.manifest.version,lessonIndex:s?.lessonIndex,active:s?.active,completed:Array.isArray(s?.completed)?s.completed.length:0,preserved:note==='# Historical synthetic invariant\n'};
  });
  assert.equal(state.version,'6.4.2');assert.equal(state.preserved,true);
  assert.equal(state.lessonIndex,expected.lessonIndex);assert.equal(state.active,expected.active);assert.equal(state.completed,expected.completed);
  writeFileSync(path.join(process.env.DEVLAB_HISTORICAL_REPORT,'after-state.json'),JSON.stringify(state,null,2));
 });
});
