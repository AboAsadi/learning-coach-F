import {mkdirSync,writeFileSync,readFileSync,copyFileSync,existsSync,cpSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
if(process.env.DEVLAB_ISOLATED!=='1')throw Error('Requires isolated synthetic runner');
const root=process.env.DEVLAB_ROOT;
const historical='7e716f8bc4971adcd7708ff5b011bbb99aa4a544';
const source='plugin/markdown-learning-coach-6.4.1';
const expected={'main.js':'5e7800b08326c811a435a3c7c0a18bef1780358f','manifest.json':'2d351fd48d5c516721246918e9348f329edbbbc6','styles.css':'eab7e591cb977569daf8c65186c1a17ddb344893','telemetry-v4-worker.js':'e363dc5726dea5c7829d18f5dc83d9a3a6991a55'};
const mode=process.argv[2]||'6.4.1';
if(!['6.4.1','6.2.2'].includes(mode))throw Error('Unsupported historical version');
const noteOnly=process.argv[3]==='note-only';
if(noteOnly&&mode!=='6.2.2')throw Error('Note-only diagnostic is reserved for 6.2.2');
if(process.argv.length>4||(process.argv[3]&&!noteOnly))throw Error('Unknown experiment');
const suffix=(mode==='6.2.2'?'-622':'')+(noteOnly?'-note-only':'');
const dir=path.join(root,'.devlab-historical'+suffix),vault=path.join(dir,'vault'),old=path.join(dir,'old-plugin'),harness=path.join(root,'.devlab-harness'),reports=path.join(root,'.devlab-reports','historical'+suffix);
if(existsSync(dir))throw Error('Historical workspace already exists; use a fresh runner');
mkdirSync(vault,{recursive:true});mkdirSync(reports,{recursive:true});
if(mode==='6.2.2'){
 const input=path.join(root,'devlab/historical-input/6.2.2');
 const r=spawnSync(process.execPath,[path.join(root,'devlab/verify-historical-622.mjs'),input,old],{cwd:root,stdio:'inherit',timeout:30000});
 if(r.error||r.status!==0)throw Error('Historical 6.2.2 intake failed');
}else{
 mkdirSync(old,{recursive:true});
 for(const [name,sha] of Object.entries(expected)){
 const r=spawnSync('git',['show',historical+':'+source+'/'+name],{cwd:root,maxBuffer:8*1024*1024});
 if(r.status!==0)throw Error('Pinned historical artifact unavailable: '+name);
 const bytes=r.stdout;
 const actual=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 if(actual!==sha)throw Error('Historical blob mismatch: '+name);
 writeFileSync(path.join(old,name),bytes);
 }
}
const current=path.join(root,source);
const id='markdown-learning-coach-v5';
for(const [folder,version] of [[old,mode],[current,'6.4.2']]){
 const m=JSON.parse(readFileSync(path.join(folder,'manifest.json')));
 if(m.id!==id||m.version!==version)throw Error('Unexpected artifact identity');
}
writeFileSync(path.join(vault,'Welcome.md'),'# Synthetic historical upgrade fixture\n');
const dest=path.join(vault,'.obsidian','plugins',id);mkdirSync(dest,{recursive:true});
const base=JSON.parse(readFileSync(path.join(root,'.devlab-runtime','config.json')));
const run=(stage,plugin)=>{
 const report=path.join(reports,stage);mkdirSync(report,{recursive:true});
 const specs=path.join(harness,'historical-specs-'+mode+(noteOnly?'-note-only':'')+'-'+stage);mkdirSync(specs);
 copyFileSync(path.join(root,'devlab/historical/'+(noteOnly?'note-only/':'')+stage+'.e2e.mjs'),path.join(specs,stage+'.e2e.mjs'));
 // Manual four-file replacement only after previous WDIO session has exited.
 for(const name of Object.keys(expected))copyFileSync(path.join(plugin,name),path.join(dest,name));
 const cfg=path.join(dir,stage+'.json');
 writeFileSync(cfg,JSON.stringify({...base,plugin,vault,specs,report,id,testTimeoutMs:120000},null,2));
 const r=spawnSync('xvfb-run',['-a','-s','-screen 0 1440x1000x24','npm','run','test:e2e'],{cwd:harness,stdio:'inherit',timeout:180000,env:{...process.env,DEVLAB_CONFIG_FILE:path.relative(root,cfg),DEVLAB_HISTORICAL_REPORT:reports,DEVLAB_HISTORICAL_VERSION:mode}});
 if(r.error||r.status!==0)throw Error(stage+' desktop session failed');
};
run('before',old);
if(!existsSync(path.join(reports,'before-state.json')))throw Error('Missing historical evidence');
run('after',current);
if(!existsSync(path.join(reports,'after-state.json')))throw Error('Missing upgraded evidence');
writeFileSync(path.join(reports,'summary.json'),JSON.stringify({passed:true,from:mode,to:'6.4.2',historicalCommit:mode==='6.4.1'?historical:null,courseStateVerified:!noteOnly,scope:noteOnly?'Manual four-file replacement; synthetic note bytes and edits only. Historical course start remains unverified (previous timeout). Not complete data migration.':'Manual artifact replacement across two closed desktop sessions; note and course state, not signed updater or complete database migration'},null,2));
