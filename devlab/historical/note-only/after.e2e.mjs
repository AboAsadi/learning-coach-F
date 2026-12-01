import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import path from 'node:path';
describe('6.4.2 after historical note-only replacement',()=>{
 it('preserves exact historical synthetic revision and allows another edit',async()=>{
  const dir=process.env.DEVLAB_HISTORICAL_REPORT;
  const before=JSON.parse(readFileSync(path.join(dir,'before-state.json')));
  assert.equal(before.version,'6.2.2');assert.equal(before.bytesMatch,true);
  const state=await browser.executeObsidian(async({app})=>{
   const p=app.plugins.getPlugin('markdown-learning-coach-v5');
   if(p?.manifest?.version!=='6.4.2')throw Error('Wrong upgraded plugin');
   const f=app.vault.getAbstractFileByPath('Historical-note-only.md');
   if(!f)throw Error('Historical note missing');
   const old='# Historical synthetic note\nSecond revision.\n';
   if(await app.vault.read(f)!==old)throw Error('Historical revision changed');
   const edited=old+'Third revision after upgrade.\n';
   await app.vault.modify(f,edited);
   return {version:p.manifest.version,preserved:true,editVerified:(await app.vault.read(f))===edited};
  });
  assert.equal(state.version,'6.4.2');assert.equal(state.preserved,true);assert.equal(state.editVerified,true);
  writeFileSync(path.join(dir,'after-state.json'),JSON.stringify(state,null,2));
 });
});
