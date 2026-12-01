import {spawnSync} from 'node:child_process';
import {readFileSync,statSync,mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
if(process.env.DEVLAB_ISOLATED!=='1')throw Error('Use the isolated DevLab runner; no online fallback');
const repo=fileURLToPath(new URL('../',import.meta.url));
const plugin=path.join(repo,'plugin','markdown-learning-coach-6.4.1');
const manifest=JSON.parse(readFileSync(path.join(plugin,'manifest.json'),'utf8'));
if(manifest.id!=='markdown-learning-coach-v5'||manifest.isDesktopOnly!==true)throw Error('Unexpected plugin identity');
const run=(args)=>{const r=spawnSync(process.execPath,args,{cwd:plugin,stdio:'inherit',timeout:180000});if(r.error||r.status!==0)throw Error('Build/check failed');};
run(['build.mjs']);
run(['--check','main.js']);
for(const name of ['main.js','manifest.json','styles.css','telemetry-v4-worker.js']){
 const s=statSync(path.join(plugin,name));if(!s.isFile()||s.size<=0)throw Error('Missing runtime file: '+name);
}
console.log('Prepared private synthetic lab build '+manifest.version);

// Execute existing core regression suite inside the same offline runner, using synthetic fixtures.
const report=path.join(repo,'.devlab-reports');mkdirSync(report,{recursive:true});
const suite=spawnSync('npm',['test'],{cwd:plugin,encoding:'utf8',timeout:240000,maxBuffer:16*1024*1024});
writeFileSync(path.join(report,'core-regression.log'),(suite.stdout||'')+'\n'+(suite.stderr||''));
if(suite.stdout)console.log(suite.stdout);
if(suite.error||suite.status!==0)throw Error('Core regression suite failed; see report');

const updater=spawnSync(process.execPath,['--test',path.join(repo,'devlab/updater-contract.test.mjs'),path.join(repo,'devlab/updater-signed-synthetic.test.mjs')],{cwd:repo,encoding:'utf8',timeout:30000,maxBuffer:1024*1024});
writeFileSync(path.join(report,'updater-contract.log'),(updater.stdout||'')+'\n'+(updater.stderr||''));
if(updater.stdout)console.log(updater.stdout);
if(updater.error||updater.status!==0)throw Error('Updater contract test failed');
