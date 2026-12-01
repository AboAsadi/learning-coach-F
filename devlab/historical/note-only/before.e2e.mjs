import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import path from 'node:path';
describe('Historical 6.2.2 note-only diagnostic (independent of course startup)',()=>{
 it('creates and edits a synthetic note using the verified historical plugin session',async()=>{
  const state=await browser.executeObsidian(async({app})=>{
   const p=app.plugins.getPlugin('markdown-learning-coach-v5');
   if(p?.manifest?.version!=='6.2.2')throw Error('Wrong historical plugin');
   const name='Historical-note-only.md';
   if(await app.vault.adapter.exists(name))throw Error('Unexpected fixture collision');
   const f=await app.vault.create(name,'# Historical synthetic note\n');
   const edited='# Historical synthetic note\nSecond revision.\n';
   await app.vault.modify(f,edited);
   return {version:p.manifest.version,bytesMatch:(await app.vault.read(f))===edited};
  });
  assert.equal(state.version,'6.2.2');assert.equal(state.bytesMatch,true);
  writeFileSync(path.join(process.env.DEVLAB_HISTORICAL_REPORT,'before-state.json'),JSON.stringify(state,null,2));
 });
});
