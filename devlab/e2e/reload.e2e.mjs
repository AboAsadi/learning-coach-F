import {browser} from '@wdio/globals';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const id='markdown-learning-coach-v5';
describe('Learning Coach synthetic reload',()=>{
 it('persists a synthetic tutorial state across plugin disable and re-enable',async()=>{
  const result=await browser.executeObsidian(async({app},id)=>{
   const plugin=app.plugins.getPlugin(id);
   if(!plugin)throw Error('Plugin not loaded');
   if(typeof app.plugins.disablePlugin!=='function'||typeof app.plugins.enablePlugin!=='function')throw Error('Plugin reload API unavailable');
   const name='DevLab-reload-invariant.md',content='# Synthetic reload invariant\n';
   if(app.vault.getAbstractFileByPath(name))throw Error('Fixture collision');
   await app.vault.create(name,content);
   await plugin.startCourse('markdown');
   if(plugin.controller?.state?.active!==true)throw Error('Course failed to start');
   await plugin.stop(true);
   const file=app.vault.configDir+'/plugins/'+id+'/data.json';
   const before=JSON.parse(await app.vault.adapter.read(file)).courses?.markdown;
   if(!before||before.active!==false||!Number.isInteger(before.lessonIndex))throw Error('Synthetic state not persisted');
   await app.plugins.disablePlugin(id);
   if(app.plugins.getPlugin(id))throw Error('Plugin remained loaded');
   await app.plugins.enablePlugin(id);
   const current=app.plugins.getPlugin(id);
   if(!current||current===plugin)throw Error('Fresh plugin instance unavailable');
   const after=current.data?.courses?.markdown;
   const note=await app.vault.read(app.vault.getAbstractFileByPath(name));
   return {freshInstance:true,sameLesson:before.lessonIndex===after?.lessonIndex,
    active:after?.active,preserved:note===content};
  },id);
  assert.deepEqual(result,{freshInstance:true,sameLesson:true,active:false,preserved:true});
  const dir=path.join(process.env.DEVLAB_ROOT,'.devlab-reports');mkdirSync(dir,{recursive:true});
  writeFileSync(path.join(dir,'310-plugin-reload.json'),JSON.stringify({title:'Persists synthetic state across plugin reload',passed:true,scope:'Plugin disable/enable; not process crash or version upgrade'},null,2));
 });
});
