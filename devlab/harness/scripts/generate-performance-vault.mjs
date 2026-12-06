// Fresh synthetic fixtures only. Existing directories are never modified.
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const [output,countText]=process.argv.slice(2);
const count=Number(countText);
if(!output||![100,5000,20000].includes(count))throw Error('Usage: node scripts/generate-performance-vault.mjs NEW_DIRECTORY 100|5000|20000');
const dest=path.resolve(output);
await mkdir(dest,{recursive:false});
const filename=i=>'Note-'+String(i).padStart(5,'0');
await writeFile(path.join(dest,'Welcome.md'),'# Synthetic performance fixture\n\nType here.\n',{flag:'wx'});
for(let i=0;i<count-1;i++){
  const links=Array.from({length:5},(_,j)=>'[['+filename((i+j+1)%(count-1))+']]').join(' ');
  await writeFile(path.join(dest,filename(i)+'.md'),'# '+filename(i)+'\n\n'+links+'\n',{flag:'wx'});
}
console.log(JSON.stringify({notes:count,links:5*(count-1),synthetic:true}));
