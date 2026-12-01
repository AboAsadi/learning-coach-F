'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),fsp=fs.promises,path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),vm=require('node:vm');
const sourceDir=path.join(__dirname,'../src'),id='markdown-learning-coach-v5',names=['main.js','manifest.json','styles.css','telemetry-v4-worker.js'];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function fixture(t){
 const root=await fsp.mkdtemp(path.join(os.tmpdir(),'pkm-restart-'));
 t.after(()=>fsp.rm(root,{recursive:true,force:true}));
 const dir=path.join(root,'.obsidian','plugins',id);await fsp.mkdir(dir,{recursive:true});
 const bytes=v=>Object.fromEntries(names.map(n=>[n,Buffer.from(n==='manifest.json'?JSON.stringify({id,version:v,minAppVersion:'1.7.2',isDesktopOnly:true}):'// synthetic '+v+' '+n)]));
 const old=bytes('6.4.3'),next=bytes('6.4.4'),stage=path.join(dir,'.pkm-update-staging','fixture');await fsp.mkdir(stage,{recursive:true});
 for(const n of names){await fsp.writeFile(path.join(dir,n),old[n]);await fsp.writeFile(path.join(stage,n),next[n]);}
 await fsp.writeFile(path.join(dir,'data.json'),'{"sentinel":true}');
 const journal=path.join(dir,'.pkm-update-journal.json');
 class FileSystemAdapter{getBasePath(){return root;}}
 const modules={obsidian:{FileSystemAdapter},fs,path,https:{get(){throw Error('Network forbidden');}},crypto,vm};
 const ctx=vm.createContext({Buffer,URL,setTimeout,console,window:{hasFocus:()=>true,clearTimeout(){},clearInterval(){},removeEventListener(){}},document:{hasFocus:()=>true},require:n=>{if(!Object.hasOwn(modules,n))throw Error(n);return modules[n];}});
 vm.runInContext(fs.readFileSync(path.join(sourceDir,'08-auto-updater-core.js'),'utf8')+'\n'+fs.readFileSync(path.join(sourceDir,'09-auto-updater.js'),'utf8')+'\nglobalThis.Lab=PluginAutoUpdater;',ctx);
 let reloadCalls=0;
 const host={app:{vault:{adapter:new FileSystemAdapter(),configDir:'.obsidian'},plugins:{disablePlugin(){reloadCalls++;throw Error('Unexpected hot reload');},enablePlugin(){reloadCalls++;throw Error('Unexpected hot reload');}}},manifest:{id,version:'6.4.3',minAppVersion:'1.7.2'},data:{},saveQueued:async()=>{},stop:async()=>{},telemetry:{getUpdateSafetySnapshot:async()=>({safe:true}),resumeAfterUpdate:async()=>{}}};
 const updater=new ctx.Lab.AutoUpdater(host);updater.pluginDir=dir;
 const release={version:'6.4.4',release_id:'fixture',files:names.map(n=>({path:n,sha256:hash(next[n]),size:next[n].length}))};
 const recover=(version,opts)=>ctx.Lab.recoverInterruptedInstall({...host,manifest:{...host.manifest,version}},opts);
 const check=async expected=>{for(const n of names)assert.deepEqual(await fsp.readFile(path.join(dir,n)),expected[n]);assert.equal(await fsp.readFile(path.join(dir,'data.json'),'utf8'),'{"sentinel":true}');};
 return {dir,stage,journal,old,next,host,updater,release,recover,check,reloadCalls:()=>reloadCalls};
}
test('verified install requires full restart even with private reload API; stale manifest preserves journal and bytes',async t=>{
 const x=await fixture(t);const result=await x.updater.applyRelease(x.release,x.stage,{manual:true});
 assert.equal(result.status,'installed_pending_restart');assert.equal(x.reloadCalls(),0);assert.equal(x.host.data.updater.update_status,'installed_pending_restart');
 await x.check(x.next);assert.equal(JSON.parse(await fsp.readFile(x.journal)).phase,'installed');
 await assert.rejects(()=>x.recover('6.4.3'),/update_full_restart_required/);
 await x.check(x.next);assert.ok(fs.existsSync(x.journal));
 const pre=await x.recover('6.4.4',{finalize:false});assert.equal(pre.reason,'verified_pending_startup');assert.ok(fs.existsSync(x.journal));
 const done=await x.recover('6.4.4');assert.equal(done.reason,'committed');assert.equal(fs.existsSync(x.journal),false);
 await x.check(x.next);
});
test('tampered installed bytes restore previous files and refuse mixed-version execution',async t=>{
 const x=await fixture(t);await x.updater.applyRelease(x.release,x.stage,{manual:true});
 await fsp.writeFile(path.join(x.dir,'main.js'),'tampered');
 await assert.rejects(()=>x.recover('6.4.4'),/update_rollback_restart_required/);
 await x.check(x.old);assert.equal(fs.existsSync(x.journal),false);assert.equal(x.reloadCalls(),0);
});
test('unfinished journal prevents another installation and check from overwriting backup',async t=>{
 const x=await fixture(t);await x.updater.applyRelease(x.release,x.stage,{manual:true});
 await assert.rejects(()=>x.updater.applyRelease(x.release,x.stage,{manual:true}),/update_journal_already_exists/);
 const second=new x.updater.constructor(x.host);second.pluginDir=x.dir;
 assert.equal((await second.checkForUpdates({manual:true})).status,'installed_pending_restart');
 await x.check(x.next);assert.ok(fs.existsSync(x.journal));
});

test('after verified startup begins, later tampering cannot silently restore old code over migrated state',async t=>{
 const x=await fixture(t);await x.updater.applyRelease(x.release,x.stage,{manual:true});
 assert.equal((await x.recover('6.4.4',{finalize:false})).reason,'verified_pending_startup');
 assert.equal(JSON.parse(await fsp.readFile(x.journal)).startup_attempted,true);
 await fsp.writeFile(path.join(x.dir,'main.js'),'tampered after startup');
 await assert.rejects(()=>x.recover('6.4.4'),/update_recovery_requires_manual_restore/);
 assert.equal(JSON.parse(await fsp.readFile(path.join(x.dir,'manifest.json'))).version,'6.4.4');
 assert.ok(fs.existsSync(x.journal));
});
