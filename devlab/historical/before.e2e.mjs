import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import path from 'node:path';
describe('Historical synthetic session',()=>{
 it('creates note and persists course state using original plugin',async()=>{
  const version=process.env.DEVLAB_HISTORICAL_VERSION||'6.4.1';
  const state=await browser.executeObsidian(async({app},version)=>{
   const id='markdown-learning-coach-v5',p=app.plugins.getPlugin(id);
   if(p?.manifest?.version!==version)throw Error('Wrong historical version');
   await app.vault.create('Historical-invariant.md','# Historical synthetic invariant\n');
   if(typeof p.startCourse==='function')await p.startCourse('markdown');
   else if(typeof p.start==='function')await p.start();
   else throw Error('Historical course start API unavailable');
   if(p.controller?.state?.active!==true)throw Error('Course failed to start');
   await p.stop(true);
   const d=JSON.parse(await app.vault.adapter.read(app.vault.configDir+'/plugins/'+id+'/data.json'));
   const s=d.courses?.markdown??d.tutorial;
   return {version:p.manifest.version,lessonIndex:s?.lessonIndex,active:s?.active,completed:Array.isArray(s?.completed)?s.completed.length:0};
  },version);
  assert.equal(state.version,version);assert.equal(state.active,false);assert.ok(Number.isInteger(state.lessonIndex));
  writeFileSync(path.join(process.env.DEVLAB_HISTORICAL_REPORT,'before-state.json'),JSON.stringify(state,null,2));
 });
});
