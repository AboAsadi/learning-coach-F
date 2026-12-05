import {build} from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {embedScm,embedGit} from './scm/embedded-transform.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url));
const out=path.join(dir,'dist','markdown-learning-coach-v5');
const temp=path.join(dir,'.scm-build');
await fs.rm(temp,{recursive:true,force:true});await fs.mkdir(temp,{recursive:true});
try{
  execFileSync(process.execPath,[path.join(dir,'build.mjs')],{cwd:dir,stdio:'inherit'});
  await fs.rm(out,{recursive:true,force:true});await fs.mkdir(out,{recursive:true});
  const worker=await build({absWorkingDir:dir,entryPoints:['node_modules/monaco-editor/esm/vs/editor/editor.worker.js'],bundle:true,platform:'browser',format:'iife',target:'es2022',write:false});
  await build({absWorkingDir:dir,entryPoints:['scm/src/main.cjs'],bundle:true,platform:'node',format:'cjs',target:'es2022',external:['obsidian','electron'],loader:{'.ttf':'dataurl'},outfile:path.join(temp,'scm.js'),plugins:[
    {name:'embed-scm',setup(b){b.onLoad({filter:/[\\/]scm[\\/]src[\\/]main\.cjs$/},async a=>({contents:embedScm(await fs.readFile(a.path,'utf8')),loader:'js'}));}},
    {name:'protect-private-config',setup(b){b.onLoad({filter:/[\\/]scm[\\/]src[\\/]git\.cjs$/},async a=>({contents:embedGit(await fs.readFile(a.path,'utf8')),loader:'js'}));}},
    {name:'inline-monaco-worker',setup(b){b.onResolve({filter:/^hsc:editor-worker$/},()=>({path:'editor-worker',namespace:'hsc'}));b.onLoad({filter:/.*/,namespace:'hsc'},()=>({contents:'export const source = '+JSON.stringify(worker.outputFiles[0].text),loader:'js'}));}}
  ]});
  const read=f=>fs.readFile(path.join(dir,f),'utf8');
  const wrap=(name,source)=>'const '+name+'=(()=>{const module={exports:{}};const exports=module.exports;\n'+source+'\nreturn module.exports;})();\n';
  const base=await read('main.js');
  const scm=await fs.readFile(path.join(temp,'scm.js'),'utf8');
  const adapter=await read('src/scm-integration.cjs');
  const practice=await read('src/scm-practice.cjs');
  const privacy=await read('src/scm-privacy.cjs');
  const license=(await read('scm/LICENSE.microsoft.txt'))+'\n'+(await read('node_modules/monaco-editor/LICENSE'))+'\n'+(await read('scm/NOTICE.md'));
  const bundle='/*\\n'+license.replaceAll('*/','* /')+'\\n*/\n'+base+'\n'+wrap('__IntegratedSCM',scm)+wrap('__SCMAdapter',adapter)+wrap('__SCMPractice',practice)+wrap('__SCMPrivacy',privacy)+'\nmodule.exports=__SCMAdapter.integrate(module.exports,__IntegratedSCM,__SCMPractice,__SCMPrivacy);\n';
  await fs.writeFile(path.join(out,'main.js'),bundle);
  const css=(await read('styles.css'))+'\n'+(await read('scm/styles.css'))+'\n'+(await fs.readFile(path.join(temp,'scm.css'),'utf8'));
  await fs.writeFile(path.join(out,'styles.css'),css);
  const manifest=JSON.parse(await read('manifest.json'));
  Object.assign(manifest,{version:'7.0.0-beta.1',minAppVersion:'1.8.0',description:'Learning Coach with integrated Helli Source Control, local Git and offline Monaco.'});
  await fs.writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
  await fs.copyFile(path.join(dir,'telemetry-v4-worker.js'),path.join(out,'telemetry-v4-worker.js'));
  execFileSync(process.execPath,['--check',path.join(out,'main.js')],{stdio:'inherit'});
  console.log('Integrated preview built:',out,Buffer.byteLength(bundle),'bytes');
}finally{await fs.rm(temp,{recursive:true,force:true});}
