import {readdir,lstat,writeFile} from 'node:fs/promises';
import path from 'node:path';
// Metadata only, never read file contents or follow symlinks. Synthetic vaults only.
const [root,out]=process.argv.slice(2);
if(!root||!out)throw Error('Usage: inventory.mjs SYNTHETIC_VAULT OUTPUT_JSON');
const base=path.resolve(root);
if(!(await lstat(base)).isDirectory())throw Error('Vault must be a real directory');
const rows=[];
async function visit(dir){
 for(const entry of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
  const p=path.join(dir,entry.name),rel=path.relative(base,p).split(path.sep).join('/');
  const s=await lstat(p);
  if(rows.length>=20000)throw Error('Inventory limit exceeded');
  rows.push({path:rel,kind:s.isSymbolicLink()?'symlink':s.isDirectory()?'directory':s.isFile()?'file':'other',size:s.isFile()?s.size:null});
  if(s.isDirectory())await visit(p);
 }
}
await visit(base);
await writeFile(out,JSON.stringify({schema:1,files:rows},null,2)+'\n');
