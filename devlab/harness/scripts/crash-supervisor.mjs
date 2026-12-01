import {spawn} from 'node:child_process';
import {existsSync,readFileSync,writeFileSync,lstatSync,mkdirSync} from 'node:fs';
import path from 'node:path';
// PID 1 in a fresh PID namespace only. Exiting namespace init causes kernel
// termination of descendants. No kill of arbitrary PIDs or host processes.
if(process.pid!==1||process.getuid?.()===0||process.env.DEVLAB_ISOLATED!=='1')throw Error('Requires unprivileged isolated PID namespace init');
const root=process.env.DEVLAB_ROOT;
if(!root)throw Error('Missing workspace');
const dir=path.join(root,'.devlab-crash'),ready=path.join(dir,'ready.json'),out=path.join(root,'.devlab-reports','crash','termination.json');
if(existsSync(ready)||existsSync(out))throw Error('Stale crash evidence');
mkdirSync(path.dirname(out),{recursive:true});
const child=spawn('xvfb-run',['-a','-s','-screen 0 1440x1000x24','npm','run','test:e2e'],{cwd:path.join(root,'.devlab-harness'),stdio:'inherit',env:process.env});
let done=false;
child.once('error',()=>{if(!done)process.exit(1);});
child.once('exit',()=>{if(!done){console.error('Session exited before deliberate interruption');process.exit(1);}});
const deadline=Date.now()+120000;
setInterval(()=>{
 if(Date.now()>deadline){console.error('Crash readiness timeout');process.exit(1);}
 if(!existsSync(ready))return;
 try{
  const stat=lstatSync(ready);
  if(!stat.isFile()||stat.size>4096)throw Error('Invalid marker');
  const r=JSON.parse(readFileSync(ready,'utf8'));
  if(r.kind!=='synthetic-crash-ready'||r.persisted!==true||r.version!=='6.4.2')throw Error('Unexpected marker');
  if(child.exitCode!==null||child.signalCode!==null)throw Error('Session no longer running');
  done=true;
  writeFileSync(out,JSON.stringify({schema:1,method:'exit of dedicated PID namespace init',ready:r,gracefulShutdown:false},null,2),{flag:'wx'});
  console.log('Deliberate interruption of isolated PID namespace after readiness evidence.');
  process.exit(0);
 }catch(e){console.error(String(e));process.exit(1);}
},100);
