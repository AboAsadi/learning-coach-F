import {mkdirSync,writeFileSync,readFileSync,copyFileSync,existsSync} from 'node:fs';
import path from 'node:path';
if(process.env.DEVLAB_ISOLATED!=='1')throw Error('Requires isolated synthetic runner');
const root=process.env.DEVLAB_ROOT,dir=path.join(root,'.devlab-crash'),harness=path.join(root,'.devlab-harness'),reports=path.join(root,'.devlab-reports','crash');
if(existsSync(dir))throw Error('Fresh fixture required');
const vault=path.join(dir,'vault'),plugin=path.join(root,'plugin/markdown-learning-coach-6.4.1'),id='markdown-learning-coach-v5';
const manifest=JSON.parse(readFileSync(path.join(plugin,'manifest.json')));
if(manifest.id!==id||manifest.version!=='6.4.2')throw Error('Unexpected artifact');
const dest=path.join(vault,'.obsidian','plugins',id);mkdirSync(dest,{recursive:true});
for(const f of ['main.js','manifest.json','styles.css','telemetry-v4-worker.js'])copyFileSync(path.join(plugin,f),path.join(dest,f));
writeFileSync(path.join(vault,'Welcome.md'),'# Synthetic crash fixture\n');
const base=JSON.parse(readFileSync(path.join(root,'.devlab-runtime','config.json')));
for(const stage of ['before','after']){
 const specs=path.join(harness,'crash-specs-'+stage),report=path.join(reports,stage);
 mkdirSync(specs,{recursive:true});mkdirSync(report,{recursive:true});
 copyFileSync(path.join(root,'devlab/crash/'+stage+'.e2e.mjs'),path.join(specs,stage+'.e2e.mjs'));
 writeFileSync(path.join(dir,stage+'.json'),JSON.stringify({...base,plugin,vault,specs,report,id},null,2));
}
