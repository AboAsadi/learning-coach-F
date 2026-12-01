import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import path from 'node:path';
describe('Historical synthetic session',()=>{
 it('creates note and persists course state using original plugin',async function(){
  this.timeout(120000);
  const version=process.env.DEVLAB_HISTORICAL_VERSION||'6.4.1';
  await browser.setTimeout({script:60000});
  const evidence=path.join(process.env.DEVLAB_HISTORICAL_REPORT,'before-progress.json');
  const log=(step)=>{writeFileSync(evidence,JSON.stringify({version,step},null,2));console.log('Historical step: '+step);};
  const identity=await browser.executeObsidian(({app})=>{
   const p=app.plugins.getPlugin('markdown-learning-coach-v5');
   return {version:p?.manifest?.version,startCourse:typeof p?.startCourse==='function',start:typeof p?.start==='function',stop:typeof p?.stop==='function'};
  });
  assert.equal(identity.version,version);assert.ok(identity.startCourse||identity.start);assert.ok(identity.stop);
  log('identity checked');
  await browser.executeObsidian(async({app})=>{
   const name='Historical-invariant.md',content='# Historical synthetic invariant\n';
   const existing=app.vault.getAbstractFileByPath(name);
   if(existing){
    if(await app.vault.read(existing)!==content)throw Error('Historical fixture collision with different bytes');
   }else await app.vault.create(name,content);
  });
  log('note created and checked');
  await browser.executeObsidian(async({app})=>{
   const p=app.plugins.getPlugin('markdown-learning-coach-v5');
   if(p.controller?.state?.active===true)return;
   if(typeof p.startCourse==='function')await p.startCourse('markdown');
   else await p.start(false);
   if(p.controller?.state?.active!==true)throw Error('Course failed to start');
  });
  log('course active');
  await browser.executeObsidian(async({app})=>{
   const p=app.plugins.getPlugin('markdown-learning-coach-v5');
   await p.stop(true);
  });
  log('course stopped');
  const state=await browser.executeObsidian(async({app})=>{
   const id='markdown-learning-coach-v5',p=app.plugins.getPlugin(id);
   const d=JSON.parse(await app.vault.adapter.read(app.vault.configDir+'/plugins/'+id+'/data.json'));
   const s=d.courses?.markdown??d.tutorial;
   const note=await app.vault.read(app.vault.getAbstractFileByPath('Historical-invariant.md'));
   return {version:p.manifest.version,lessonIndex:s?.lessonIndex,active:s?.active,completed:Array.isArray(s?.completed)?s.completed.length:0,preserved:note==='# Historical synthetic invariant\n'};
  });
  assert.equal(state.version,version);assert.equal(state.active,false);assert.equal(state.preserved,true);assert.ok(Number.isInteger(state.lessonIndex));
  writeFileSync(path.join(process.env.DEVLAB_HISTORICAL_REPORT,'before-state.json'),JSON.stringify(state,null,2));
  log('persisted state verified');
 });
});
