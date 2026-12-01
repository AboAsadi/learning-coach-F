// Manual lab only: foreground, disconnected disposable VM, synthetic metadata.
import {readdirSync,lstatSync,readFileSync,mkdirSync,writeFileSync,appendFileSync,existsSync} from 'node:fs';
import {networkInterfaces} from 'node:os';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
export function inventory(root){
 if(!lstatSync(root).isDirectory()||lstatSync(root).isSymbolicLink())throw Error('Synthetic vault directory required');
 const rows=new Map();
 function walk(dir){
  for(const name of readdirSync(dir).sort()){
   const p=path.join(dir,name),s=lstatSync(p);
   if(rows.size>=5000)throw Error('Synthetic inventory limit exceeded');
   const kind=s.isSymbolicLink()?'symlink':s.isDirectory()?'directory':s.isFile()?'file':'other';
   const rel=path.relative(root,p).split(path.sep).join('/');
   rows.set(rel,{kind,size:s.isFile()?s.size:null,mtimeMs:s.isFile()?s.mtimeMs:null});
   if(kind==='directory')walk(p);
  }
 }
 walk(root);return rows;
}
export function delta(before,after){
 const result={added:0,removed:0,modified:0};
 for(const [k,v] of after){if(!before.has(k))result.added++;else if(JSON.stringify(before.get(k))!==JSON.stringify(v))result.modified++;}
 for(const k of before.keys())if(!after.has(k))result.removed++;
 return result; // no paths or note contents in live output
}
const disconnected=()=>!Object.values(networkInterfaces()).flat().some(x=>x&&!x.internal);
async function main(){
 const args=process.argv.slice(2);
 if(args.length!==3||args[0]!=='--confirm-disconnected-synthetic-vm'||args[1]!=='--seconds')throw Error('Usage: node manual-observer.mjs --confirm-disconnected-synthetic-vm --seconds 60');
 const seconds=Number(args[2]);
 if(!Number.isInteger(seconds)||seconds<5||seconds>1800)throw Error('Choose 5..1800 seconds');
 if(!disconnected())throw Error('Non-loopback addresses detected; disconnect disposable VM at hypervisor');
 const root=fileURLToPath(new URL('.',import.meta.url)),vault=path.join(root,'vault'),report=path.join(root,'manual-diagnostics');
 if(existsSync(report))throw Error('Use a fresh synthetic bundle; no overwriting reports');
 const bundle=JSON.parse(readFileSync(path.join(root,'SHA256.json'),'utf8'));
 if(Object.keys(bundle.files??{}).length!==5)throw Error('Manual bundle manifest required');
 for(const [n,h] of Object.entries(bundle.files)){
  if(!/^vault\/(?:Welcome\.md|\.obsidian\/plugins\/markdown-learning-coach-v5\/(?:main\.js|manifest\.json|styles\.css|telemetry-v4-worker\.js))$/.test(n))throw Error('Unexpected artifact path');
  const p=path.join(root,n);
  if(!lstatSync(p).isFile()||createHash('sha256').update(readFileSync(p)).digest('hex')!==h)throw Error('Start with verified fresh synthetic bundle');
 }
 let previous=inventory(vault);
 mkdirSync(report);
 const started=Date.now();let stopped=false,samples=0,status='completed';
 process.once('SIGINT',()=>{stopped=true;status='stopped_by_operator';});
 console.log('Foreground synthetic metadata observer started. Use VM console to open Obsidian; Ctrl+C stops. No network or note contents logged.');
 try{
  while(!stopped&&Date.now()-started<seconds*1000){
   await new Promise(resolve=>setTimeout(resolve,1000));
   if(!disconnected()){status='network_detected';throw Error('Network interface appeared; observer stopped');}
   const current=inventory(vault),change=delta(previous,current);previous=current;samples++;
   const row={elapsedMs:Date.now()-started,entries:current.size,...change};
   appendFileSync(path.join(report,'timeline.jsonl'),JSON.stringify(row)+'\n');
   console.log(JSON.stringify(row));
  }
 }catch(e){if(status!=='network_detected')status='error';throw e;}
 finally{writeFileSync(path.join(report,'summary.json'),JSON.stringify({status,samples,elapsedMs:Date.now()-started,scope:'Foreground aggregate file metadata changes in disposable synthetic VM; not full plugin trace or proof of isolation'},null,2));}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
