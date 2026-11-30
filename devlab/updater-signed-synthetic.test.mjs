// Real updater helpers in an isolated VM, with dummy four-file payload and throwaway trust.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {Readable} from 'node:stream';
import {EventEmitter} from 'node:events';
if(process.env.DEVLAB_ISOLATED!=='1')throw Error('Isolated synthetic runner required');
const source=new URL('../plugin/markdown-learning-coach-6.4.1/src/',import.meta.url);
const id='markdown-learning-coach-v5',base='https://updates.devlab.test';
const files=['main.js','manifest.json','styles.css','telemetry-v4-worker.js'];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=v=>({id,version:v,minAppVersion:'1.7.2',isDesktopOnly:true});
const fixture=v=>Object.fromEntries(files.map(n=>[n,Buffer.from(n==='manifest.json'?JSON.stringify(manifest(v)):'/* synthetic inert fixture '+v+' '+n+' */\n')]));
const initial=fixture('6.4.2'),next=fixture('6.4.3');
async function setup(t){
 const root=await fsp.mkdtemp(path.join(os.tmpdir(),'devlab-updater-'));
 t.after(()=>fsp.rm(root,{recursive:true,force:true}));
 const directory=path.join(root,'.obsidian','plugins',id);await fsp.mkdir(directory,{recursive:true});
 for(const n of files)await fsp.writeFile(path.join(directory,n),initial[n]);
 await fsp.writeFile(path.join(directory,'data.json'),'{"synthetic":true}\n');
 const pair=crypto.generateKeyPairSync('ed25519'),key=pair.publicKey.export({type:'spki',format:'pem'});
 const release={plugin_id:id,channel:'stable',version:'6.4.3',release_id:'synthetic-643',rollback:false,min_app_version:'1.7.2',
   rollout:{percentage:0,salt:'synthetic-lab'},files:files.map(n=>({path:n,size:next[n].length,sha256:hash(next[n]),url:base+'/releases/6.4.3/'+n}))};
 const payload=Buffer.from(JSON.stringify(release));
 const envelope={format:'pkm-plugin-update-manifest-v1',signature_alg:'Ed25519',payload_b64:payload.toString('base64'),signature_b64:crypto.sign(null,payload,pair.privateKey).toString('base64')};
 const responses=new Map([[base+'/v1/channels/stable.json',Buffer.from(JSON.stringify(envelope))],...release.files.map(f=>[f.url,next[f.path]])]);
 let requests=0;
 const fakeHttps={get(url,opts,cb){
   const u=String(url);assert.ok(u.startsWith(base+'/'),'Unexpected network destination');
   const body=responses.get(u);assert.ok(body,'Unexpected fixture request');
   requests++;
   const req=new EventEmitter();req.setTimeout=()=>req;req.destroy=e=>{if(e)req.emit('error',e);return req;};
   queueMicrotask(()=>{const response=Readable.from([body]);response.statusCode=200;response.headers={'content-length':String(body.length)};cb(response);});
   return req;
 }};
 class FileSystemAdapter{getBasePath(){return root;}}
 const modules={obsidian:{FileSystemAdapter},fs,path,https:fakeHttps,crypto,vm};
 const ctx=vm.createContext({Buffer,URL,setTimeout,console:{warn(){},error(){},debug(){}},window:{hasFocus:()=>true,clearTimeout(){},clearInterval(){},removeEventListener(){}},document:{hasFocus:()=>true},require:n=>{if(!Object.hasOwn(modules,n))throw Error('Unexpected module '+n);return modules[n];}});
 const original=fs.readFileSync(new URL('09-auto-updater.js',source),'utf8');
 const trust=/const UPDATE_(?:LEGACY_)?PUBLIC_KEY_PEM = "[^"\n]*";/g;
 assert.equal([...original.matchAll(trust)].length,2,'Source trust declaration changed; review lab adapter');
 const adapted=original.replace(trust,s=>s.slice(0,s.indexOf('=' )+1)+' '+JSON.stringify(key)+';').replaceAll('updates.biotron.ir','updates.devlab.test');
 assert.ok(!adapted.includes('updates.biotron.ir'));
 vm.runInContext(fs.readFileSync(new URL('08-auto-updater-core.js',source),'utf8')+'\n'+adapted+'\nglobalThis.Lab=PluginAutoUpdater;',ctx,{timeout:1000});
 const host={app:{vault:{adapter:new FileSystemAdapter(),configDir:'.obsidian'},plugins:{}},manifest:manifest('6.4.2'),data:{},saveQueued:async()=>{},stop:async()=>{}};
 const updater=new ctx.Lab.AutoUpdater(host);updater.pluginDir=directory;
 return {root,directory,ctx,host,updater,release,envelope,responses,requests:()=>requests};
}
async function assertFiles(directory,expected){
 for(const n of files)assert.deepEqual(await fsp.readFile(path.join(directory,n)),expected[n]);
 assert.equal(await fsp.readFile(path.join(directory,'data.json'),'utf8'),'{"synthetic":true}\n');
}
test('real verifier accepts throwaway signature, rejects tampered manifest and hash-mismatched dummy download',async t=>{
 const x=await setup(t);
 assert.equal((await x.updater.fetchSignedManifest()).version,'6.4.3');
 const bad={...x.envelope,payload_b64:Buffer.from(JSON.stringify({...x.release,release_id:'tampered'})).toString('base64')};
 x.responses.set(base+'/v1/channels/stable.json',Buffer.from(JSON.stringify(bad)));
 await assert.rejects(()=>x.updater.fetchSignedManifest(),/manifest_signature_invalid/);
 x.responses.set(x.release.files[0].url,Buffer.alloc(next['main.js'].length,88));
 await assert.rejects(()=>x.updater.downloadAndVerifyRelease(x.release),/file_hash_mismatch_main.js/);
 await assertFiles(x.directory,initial);
});
test('verified inert four-file install and restart journal commit preserve synthetic data.json',async t=>{
 const x=await setup(t);
 const release=await x.updater.fetchSignedManifest();
 const stage=await x.updater.downloadAndVerifyRelease(release);
 const result=await x.updater.applyRelease(release,stage,{manual:true});
 assert.equal(result.status,'installed_pending_restart');
 await assertFiles(x.directory,next);
 const journal=JSON.parse(await fsp.readFile(path.join(x.directory,'.pkm-update-journal.json'),'utf8'));
 assert.equal(journal.phase,'installed');
 const recovered=await x.ctx.Lab.recoverInterruptedInstall({...x.host,manifest:manifest('6.4.3')});
 assert.equal(recovered.reason,'committed');
 assert.equal(fs.existsSync(path.join(x.directory,'.pkm-update-journal.json')),false);
 assert.ok(x.requests()>=5);
 await assertFiles(x.directory,next);
});
test('applying journal restores four inert files after simulated interrupted install',async t=>{
 const x=await setup(t),backup='.pkm-update-backups/synthetic';
 await fsp.mkdir(path.join(x.directory,backup),{recursive:true});
 for(const n of files)await fsp.copyFile(path.join(x.directory,n),path.join(x.directory,backup,n));
 await fsp.writeFile(path.join(x.directory,'main.js'),next['main.js']);
 await fsp.writeFile(path.join(x.directory,'.pkm-update-journal.json'),JSON.stringify({schema:1,phase:'applying',from_version:'6.4.2',to_version:'6.4.3',release_id:'synthetic-643',backup_dir:backup}));
 const r=await x.ctx.Lab.recoverInterruptedInstall(x.host);
 assert.equal(r.reason,'rolled_back');
 await assertFiles(x.directory,initial);
 assert.equal(x.requests(),0);
});
