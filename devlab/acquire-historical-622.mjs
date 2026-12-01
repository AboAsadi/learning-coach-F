// Read-only historical artifact acquisition, before private plugin execution.
import {mkdir,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {createPublicKey,verify,createHash} from 'node:crypto';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const base='https://updates.biotron.ir',root=process.cwd();
const dest=path.join(root,'devlab/historical-input/6.2.2');
if(process.env.GITHUB_ACTIONS!=='true'||process.env.RUNNER_ENVIRONMENT!=='github-hosted'||process.env.DEVLAB_ISOLATED==='1')throw Error('Requires disposable hosted acquisition stage');
if(existsSync(dest))throw Error('Fresh historical input required');
async function get(url,limit){
 const u=new URL(url);
 if(u.origin!==base||u.username||u.password||u.search||u.hash)throw Error('Unexpected artifact origin');
 const response=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(60000)});
 if(response.status!==200)throw Error('Historical artifact HTTP '+response.status);
 const declared=response.headers.get('content-length');
 if(declared!==null&&Number(declared)>limit)throw Error('Historical artifact too large');
 const chunks=[];let size=0;
 for await(const part of response.body){size+=part.length;if(size>limit)throw Error('Historical artifact too large');chunks.push(Buffer.from(part));}
 return Buffer.concat(chunks,size);
}
const names=['main.js','manifest.json','styles.css','telemetry-v4-worker.js'];
const envelope=await get(base+'/v1/channels/stable.json',128*1024),env=JSON.parse(envelope);
if(env.format!=='pkm-plugin-update-manifest-v1'||env.signature_alg!=='Ed25519')throw Error('Unknown envelope');
for(const k of ['payload_b64','signature_b64'])if(typeof env[k]!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(env[k]))throw Error('Invalid base64');
const bytes=Buffer.from(env.payload_b64,'base64'),sig=Buffer.from(env.signature_b64,'base64');
const key=createPublicKey('-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAN2FC7tTv6sTtNrtniefQ2rL+v3zFr3CgwB95cRDxFP4=\n-----END PUBLIC KEY-----\n');
if(!bytes.length||bytes.length>65536||sig.length!==64||!verify(null,bytes,key,sig))throw Error('Historical signature invalid');
const payload=JSON.parse(bytes);
if(payload.version!=='6.2.2'||payload.plugin_id!=='markdown-learning-coach-v5'||payload.channel!=='stable'||payload.rollback!==false||payload.min_app_version!=='1.7.2'||!Array.isArray(payload.files)||payload.files.length!==4)throw Error('Stable does not carry exact 6.2.2; provide saved signed envelope');
const entries=new Map();
for(const f of payload.files){
 if(!names.includes(f.path)||entries.has(f.path)||!Number.isInteger(f.size)||f.size<1||f.size>5*1024*1024||!/^[a-f0-9]{64}$/.test(f.sha256)||f.url!==base+'/releases/6.2.2/'+f.path)throw Error('Unexpected signed metadata');
 entries.set(f.path,f);
}
const contents=new Map();
for(const [name,f] of entries){
 const content=await get(f.url,f.size);
 if(content.length!==f.size||createHash('sha256').update(content).digest('hex')!==f.sha256)throw Error('Historical hash mismatch: '+name);
 contents.set(name,content);
}
await mkdir(dest,{recursive:true});
await writeFile(path.join(dest,'channel-envelope.json'),envelope,{flag:'wx'});
for(const [name,content] of contents)await writeFile(path.join(dest,name),content,{flag:'wx'});
const v=spawnSync(process.execPath,['devlab/verify-historical-622.mjs',dest,path.join(root,'.devlab-622-intake-verified')],{cwd:root,stdio:'inherit',timeout:30000});
if(v.error||v.status!==0)throw Error('Independent artifact verifier failed');
console.log('Read-only acquisition verified exact historical 6.2.2; no downloaded code executed.');
