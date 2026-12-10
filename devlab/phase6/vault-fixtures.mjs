import {mkdir,writeFile,readdir,readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
export const VAULT_COUNTS=Object.freeze([100,1000,5000,20000,50000]);
const noteName=i=>'Note-'+String(i).padStart(5,'0');
export async function generateVault(output,count){
 if(!VAULT_COUNTS.includes(count))throw new Error('invalid_vault_count');
 if(typeof output!=='string'||!output.trim())throw new Error('vault_output_required');
 const dest=path.resolve(output);
 await mkdir(dest,{recursive:false});
 await writeFile(path.join(dest,'Welcome.md'),'# Synthetic performance fixture\n\nType here.\n',{flag:'wx'});
 for(let i=0;i<count-1;i++){
  const links=Array.from({length:5},(_,j)=>'[['+noteName((i+j+1)%(count-1))+']]').join(' ');
  await writeFile(path.join(dest,noteName(i)+'.md'),'# '+noteName(i)+'\n\n'+links+'\n',{flag:'wx'});
 }
 return {notes:count,synthetic:true,links:5*(count-1),directory:dest};
}
export async function verifyVault(directory,count){
 if(!VAULT_COUNTS.includes(count))throw new Error('invalid_vault_count');
 const root=path.resolve(directory),entries=await readdir(root),files=entries.filter(x=>x.endsWith('.md'));
 if(files.length!==count||!files.includes('Welcome.md'))throw new Error('vault_note_count_mismatch');
 const names=new Set(files.map(x=>x.slice(0,-3))),hash=createHash('sha256');let links=0,bytes=0;
 for(const filename of files.sort()){
  const data=await readFile(path.join(root,filename));bytes+=data.length;hash.update(filename);hash.update(data);
  const text=data.toString('utf8'),found=[...text.matchAll(/\[\[(Note-\d{5})\]\]/g)];
  if(filename==='Welcome.md'){if(found.length!==0)throw new Error('welcome_link_mismatch');}
  else{
   if(found.length!==5)throw new Error('note_link_count_mismatch:'+filename);
   for(const match of found){if(!names.has(match[1]))throw new Error('dangling_synthetic_link:'+match[1]);links++;}
  }
 }
 if(links!==5*(count-1))throw new Error('vault_link_total_mismatch');
 return {notes:files.length,links,bytes,sha256:hash.digest('hex'),verified:true,synthetic:true};
}
