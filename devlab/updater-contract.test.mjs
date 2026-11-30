import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const ctx=vm.createContext({URL});
vm.runInContext(readFileSync(new URL('../plugin/markdown-learning-coach-6.4.1/src/08-auto-updater-core.js',import.meta.url),'utf8')+'\nglobalThis.U=AutoUpdaterCore;',ctx);
const U=ctx.U;
const id='markdown-learning-coach-v5',base='https://updates.test',version='6.4.2';
const fixture=()=>({plugin_id:id,channel:'pilot',version,release_id:'synthetic-642',rollback:false,min_app_version:'1.7.2',rollout:{percentage:0,salt:'synthetic'},files:Array.from(U.ALLOWED_FILES,path=>({path,size:1,sha256:'a'.repeat(64),url:base+'/releases/'+version+'/'+path}))});
const verify=p=>U.validateReleasePayload(p,{pluginId:id,channel:'pilot',baseUrl:base,currentMinAppVersion:'1.7.2'});
test('accepts synthetic manifest shape but rejects untrusted host, duplicate path and incompatible app',()=>{
 const p=fixture();assert.equal(verify(p).ok,true);
 const wrong=fixture();wrong.files[0].url='https://other.invalid/releases/'+version+'/'+wrong.files[0].path;assert.equal(verify(wrong).ok,false);
 const duplicate=fixture();duplicate.files[1]={...duplicate.files[0]};assert.equal(verify(duplicate).ok,false);
 const newer=fixture();newer.min_app_version='9.0.0';assert.equal(verify(newer).ok,false);
});
test('rollout zero denies and learning or unsaved state blocks idle update',()=>{
 assert.equal(U.isRolloutEligible('synthetic','test-salt',0),false);
 assert.equal(U.evaluateSafety({tutorialActive:true,telemetrySafe:true}).safe,false);
 assert.equal(U.evaluateSafety({saveQueueSafe:false,telemetrySafe:true}).safe,false);
 assert.equal(U.isIdleEligible({windowFocused:true}),false);
});
