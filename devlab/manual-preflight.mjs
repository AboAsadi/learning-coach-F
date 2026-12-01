import {readFileSync,lstatSync} from 'node:fs';
import {networkInterfaces} from 'node:os';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
const active=Object.values(networkInterfaces()).flat().filter(x=>x&&!x.internal);
if(active.length)throw Error('Non-loopback addresses detected; disconnect disposable VM at hypervisor first');
const p=JSON.parse(readFileSync(path.join(root,'SHA256.json')));
for(const [name,sha] of Object.entries(p.files)){
 if(!/^vault\/(?:Welcome\.md|\.obsidian\/plugins\/markdown-learning-coach-v5\/(?:main\.js|manifest\.json|styles\.css|telemetry-v4-worker\.js))$/.test(name))throw Error('Unexpected bundle path');
 const file=path.join(root,name);
 if(!lstatSync(file).isFile()||createHash('sha256').update(readFileSync(file)).digest('hex')!==sha)throw Error('Bundle verification failed');
}
if(Object.keys(p.files).length!==5)throw Error('Incomplete manifest');
console.log('Bundle integrity and local interface heuristic passed. Operator must independently confirm disconnected disposable VM, no shared folders or real profile. No application was launched.');
