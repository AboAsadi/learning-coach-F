import {spawnSync} from 'node:child_process';
import {readFileSync,statSync} from 'node:fs';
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
