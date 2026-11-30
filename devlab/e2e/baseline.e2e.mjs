import {browser,$,expect} from '@wdio/globals';
import assert from 'node:assert/strict';
const id='markdown-learning-coach-v5';
describe('Learning Coach private isolated baseline',()=>{
 it('loads the expected desktop plugin and worker in a disposable vault',async()=>{
  const result=await browser.executeObsidian(async({app,require},id)=>{
   const plugin=app.plugins.getPlugin(id);
   const p=globalThis.process;
   let sqlite=false;
   try{sqlite=typeof require('node:sqlite').DatabaseSync==='function';}catch{}
   const folder=app.vault.configDir+'/plugins/'+id;
   return {loaded:!!plugin,version:plugin?.manifest?.version,
    worker:await app.vault.adapter.exists(folder+'/telemetry-v4-worker.js'),
    sqlite,node:p?.versions?.node??null,electron:p?.versions?.electron??null,
    command:!!app.commands.commands[id+':open-course-library']};
  },id);
  assert.equal(result.loaded,true);
  assert.match(result.version,/^\d+\.\d+\.\d+/);
  assert.equal(result.worker,true);
  assert.equal(result.command,true);
  console.log('Runtime feature probe (synthetic): '+JSON.stringify(result));
 });
 it('opens the actual course hub and shows a course',async()=>{
  await browser.executeObsidianCommand(id+':open-course-library');
  await expect($('.mlh-header')).toBeDisplayed();
  await expect($('.mlh-course')).toExist();
 });
 it('creates and edits a synthetic markdown note using Obsidian APIs',async()=>{
  const result=await browser.executeObsidian(async({app})=>{
   const name='DevLab-generated.md';
   if(app.vault.getAbstractFileByPath(name))throw Error('Fixture collision');
   const note=await app.vault.create(name,'# Synthetic lab note\n');
   await app.vault.modify(note,'# Synthetic lab note\nEdited in disposable vault.\n');
   const contents=await app.vault.read(note);
   return {exists:!!app.vault.getAbstractFileByPath(name),edited:contents.includes('Edited in disposable vault.')};
  });
  assert.equal(result.exists,true);
  assert.equal(result.edited,true);
 });
});
