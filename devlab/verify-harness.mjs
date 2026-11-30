import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
const root=process.argv[2];if(!root)throw Error('Harness path required');
const p=JSON.parse(readFileSync(new URL('./harness-provenance.json',import.meta.url)));
for(const [name,sha] of Object.entries(p.files)){
 const b=readFileSync(path.join(root,name));
 const h=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 if(h!==sha)throw Error('Harness file differs: '+name);
}
console.log('Verified '+Object.keys(p.files).length+' pinned Git blobs from '+p.commit);
