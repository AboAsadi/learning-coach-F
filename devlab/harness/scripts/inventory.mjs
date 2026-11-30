import {readdir,lstat,writeFile,readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
// Synthetic vault only. Hash bounded regular files; never output contents or follow symlinks.
const [root,out]=process.argv.slice(2);
if(!root||!out)throw Error('Usage: inventory.mjs SYNTHETIC_VAULT OUTPUT_JSON');
const base=path.resolve(root);
if(!(await lstat(base)).isDirectory())throw Error('Vault must be a real directory');
const rows=[];
let hashBudget=64*1024*1024;
async function visit(dir){
 for(const entry of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
  const p=path.join(dir,entry.name),rel=path.relative(base,p).split(path.sep).join('/');
  const s=await lstat(p);
  if(rows.length>=20000)throw Error('Inventory limit exceeded');
  const row={path:rel,kind:s.isSymbolicLink()?'symlink':s.isDirectory()?'directory':s.isFile()?'file':'other',size:s.isFile()?s.size:null};
  if(s.isFile()&&s.size<=5*1024*1024&&s.size<=hashBudget){
   row.sha256=createHash('sha256').update(await readFile(p)).digest('hex');
   hashBudget-=s.size;
  }
  rows.push(row);
  if(s.isDirectory())await visit(p);
 }
}
await visit(base);
await writeFile(out,JSON.stringify({schema:1,files:rows},null,2)+'\n');
