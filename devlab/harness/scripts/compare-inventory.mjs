import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export function compare(before,after){
 const a=new Map(before.files.map(x=>[x.path,x])),b=new Map(after.files.map(x=>[x.path,x]));
 const added=[],removed=[],changed=[];
 for(const [p,v] of b){if(!a.has(p))added.push(v);else{const old=a.get(p);if(old.kind!==v.kind||old.size!==v.size||(old.sha256&&v.sha256&&old.sha256!==v.sha256))changed.push({path:p,before:old,after:v});}}
 for(const [p,v] of a)if(!b.has(p))removed.push(v);
 return {schema:1,added,removed,changed,limitation:'Size and bounded hashes; same-size changes to unhashed files may be missed.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [a,b,out]=process.argv.slice(2);
 if(!a||!b||!out)throw Error('Usage: compare-inventory.mjs BEFORE AFTER OUT');
 writeFileSync(out,JSON.stringify(compare(JSON.parse(readFileSync(a)),JSON.parse(readFileSync(b))),null,2)+'\n');
}
