import {browser,$,expect} from '@wdio/globals';
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
const id='markdown-learning-coach-v5';
const command=name=>browser.executeObsidianCommand(id+':'+name);
const getCourse=()=>browser.executeObsidian(async({app},id)=>{
 const p=app.plugins.getPlugin(id);
 const file=app.vault.configDir+'/plugins/'+id+'/data.json';
 let saved=null;
 if(await app.vault.adapter.exists(file)){
  try{saved=JSON.parse(await app.vault.adapter.read(file)).courses?.markdown??null;}catch{}
 }
 return {active:p?.controller?.state?.active===true,controller:!!p?.controller,savedActive:saved?.active??null,
   lessonIndex:Number.isInteger(saved?.lessonIndex)?saved.lessonIndex:null};
},id);
describe('Learning Coach synthetic course lifecycle and local diagnostics',()=>{
 let sequence=0;
 afterEach(function(){
  const t=this.currentTest;
  const dir=path.join(process.env.DEVLAB_ROOT,'.devlab-reports');
  mkdirSync(dir,{recursive:true});
  writeFileSync(path.join(dir,'20'+(++sequence)+'-course-scenario.json'),JSON.stringify({
    title:t.title,passed:t.state==='passed',duration:t.duration,source:'explicit scenario hook'
  },null,2));
 });
 it('starts and closes the actual tutorial and persists active state',async()=>{
  try{
   await command('start-contextual-markdown-coach');
   await browser.waitUntil(async()=>{const v=await getCourse();return v.active&&v.savedActive===true;},{timeout:20000,timeoutMsg:'Tutorial active state not persisted'});
   await expect($('.mll5-card')).toBeDisplayed();
  }finally{await command('stop-contextual-markdown-coach');}
  await browser.waitUntil(async()=>{const v=await getCourse();return !v.controller&&v.savedActive===false;},{timeout:20000,timeoutMsg:'Tutorial stop state not persisted'});
  const state=await getCourse();
  assert.ok(Number.isInteger(state.lessonIndex));
 });
 it('restarts the tutorial without changing a synthetic existing note',async()=>{
  const name='DevLab-preserve.md',contents='# DevLab synthetic invariant\nKeep this exact text.\n';
  await browser.executeObsidian(async({app},name,contents)=>{
   if(app.vault.getAbstractFileByPath(name))throw Error('Fixture collision');
   await app.vault.create(name,contents);
  },name,contents);
  try{
   await command('restart-contextual-markdown-coach');
   await browser.waitUntil(async()=>{const v=await getCourse();return v.active&&v.savedActive===true;},{timeout:20000});
   const read=await browser.executeObsidian(async({app},name)=>app.vault.read(app.vault.getAbstractFileByPath(name)),name);
   assert.equal(read,contents);
  }finally{await command('stop-contextual-markdown-coach');}
  await browser.waitUntil(async()=>{const v=await getCourse();return !v.controller&&v.savedActive===false;},{timeout:20000});
 });
 it('runs the local Vault inspection command and displays the no-export notice',async()=>{
  await command('inspect-vault-snapshot');
  await browser.waitUntil(async()=>browser.execute(()=>Array.from(document.querySelectorAll('.notice')).some(n=>n.textContent.includes('Vault:')&&n.textContent.includes('هیچ محتوایی صادر نشد'))),{timeout:15000,timeoutMsg:'Expected local inspection notice not displayed'});
 });
 it('creates a separate synthetic SQLite fixture using the actual Electron runtime',async()=>{
  const result=await browser.executeObsidian(async({app,require})=>{
   const fs=require('node:fs'),path=require('node:path');
   let SQLite;
   try{SQLite=require('node:sqlite');}catch{return {supported:false};}
   const root=app.vault.adapter.getBasePath();
   const file=path.join(root,'devlab-runtime-fixture.sqlite3');
   if(fs.existsSync(file))throw Error('Fixture collision');
   const db=new SQLite.DatabaseSync(file);
   try{
    db.exec("CREATE TABLE sample (id INTEGER PRIMARY KEY, label TEXT); INSERT INTO sample VALUES (1, 'synthetic');");
    const count=db.prepare('SELECT count(*) AS n FROM sample').get().n;
    return {supported:true,count};
   }finally{db.close();}
  });
  assert.equal(result.supported,true,'Runtime SQLite unavailable (not proof of plugin migration)');
  assert.equal(result.count,1);
 });
});
