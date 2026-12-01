// Verify a separately obtained historical update artifact. Never downloads or signs.
import {readFileSync,lstatSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createPublicKey,verify,createHash} from 'node:crypto';
import path from 'node:path';
const [source,dest]=process.argv.slice(2);
if(!source||!dest)throw Error('Usage: node verify-historical-622.mjs INPUT_FOLDER NEW_OUTPUT_FOLDER');
if(existsSync(dest))throw Error('Output must not exist');
const names=['main.js','manifest.json','styles.css','telemetry-v4-worker.js'];
const regular=(name,max)=>{
 const f=path.join(source,name),s=lstatSync(f);
 if(!s.isFile()||s.size<1||s.size>max)throw Error('Invalid input file: '+name);
 return readFileSync(f);
};
const env=JSON.parse(regular('channel-envelope.json',128*1024));
if(env.format!=='pkm-plugin-update-manifest-v1'||env.signature_alg!=='Ed25519')throw Error('Unexpected envelope');
for(const k of ['payload_b64','signature_b64'])if(typeof env[k]!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(env[k]))throw Error('Invalid base64');
const bytes=Buffer.from(env.payload_b64,'base64'),signature=Buffer.from(env.signature_b64,'base64');
const publicKey=createPublicKey('-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAN2FC7tTv6sTtNrtniefQ2rL+v3zFr3CgwB95cRDxFP4=\n-----END PUBLIC KEY-----\n');
if(bytes.length>65536||signature.length!==64||!verify(null,bytes,publicKey,signature))throw Error('Historical signature invalid');
const payload=JSON.parse(bytes);
if(payload.version!=='6.2.2'||payload.plugin_id!=='markdown-learning-coach-v5'||!['pilot','stable'].includes(payload.channel)||payload.rollback!==false||payload.min_app_version!=='1.7.2'||!Array.isArray(payload.files)||payload.files.length!==4)throw Error('Unexpected historical identity');
const verified=new Map();
for(const f of payload.files){
 if(!names.includes(f.path)||verified.has(f.path)||!Number.isInteger(f.size)||f.size<1||f.size>5*1024*1024||!/^[a-f0-9]{64}$/.test(f.sha256))throw Error('Invalid file metadata');
 const u=new URL(f.url);
 if(u.origin!=='https://updates.biotron.ir'||u.pathname!=='/releases/6.2.2/'+f.path||u.search||u.hash||u.username||u.password)throw Error('Unexpected historical artifact URL');
 const content=regular(f.path,5*1024*1024);
 if(content.length!==f.size||createHash('sha256').update(content).digest('hex')!==f.sha256)throw Error('Historical hash mismatch: '+f.path);
 verified.set(f.path,content);
}
const manifest=JSON.parse(verified.get('manifest.json'));
if(manifest.id!==payload.plugin_id||manifest.version!=='6.2.2'||manifest.minAppVersion!==payload.min_app_version||manifest.isDesktopOnly!==true)throw Error('Manifest identity mismatch');
mkdirSync(dest,{recursive:false});
for(const [name,content] of verified)writeFileSync(path.join(dest,name),content,{flag:'wx'});
writeFileSync(path.join(dest,'verified.json'),JSON.stringify({version:'6.2.2',pluginId:payload.plugin_id,sourceChannel:payload.channel,files:payload.files.map(x=>({path:x.path,sha256:x.sha256,size:x.size})),scope:'Offline artifact signature/hash check only'},null,2),{flag:'wx'});
console.log('Verified four historical files. No network or signing operation.');
