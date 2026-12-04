const {execFile,spawn}=require('node:child_process');
const {promisify}=require('node:util');
const fs=require('node:fs/promises');
const {createReadStream}=require('node:fs');
const {randomUUID,createHash}=require('node:crypto');
const path=require('node:path');
const {parseStatus,groups}=require('./status.cjs');
const {selectedPatch,parseWorktrees,parseSubmodules}=require('./advanced.cjs');
const exec=promisify(execFile);
const LIMIT=16*1024*1024;
// Do not let a parent shell redirect Git to an unrelated repository.
function gitEnv(){
 const env={...process.env};
 for(const k of Object.keys(env))if(/^GIT_(DIR|WORK_TREE|COMMON_DIR|INDEX_FILE|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|NAMESPACE|PREFIX|CONFIG|CONFIG_COUNT|CONFIG_KEY_\d+|CONFIG_VALUE_\d+|CONFIG_PARAMETERS|CEILING_DIRECTORIES|DISCOVERY_ACROSS_FILESYSTEM)$/i.test(k))delete env[k];
 return {...env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never',GIT_OPTIONAL_LOCKS:'0',GIT_PAGER:'cat',GIT_EDITOR:'true',GIT_SEQUENCE_EDITOR:'true',LC_ALL:'C.UTF-8'};
}
function gitArgs(args){return ['--literal-pathspecs','-c','color.ui=false','-c','protocol.ext.allow=never',...args];}
function splitHunks(patch){
 // A single, ordinary tracked text file only. Renames, binary/mode changes,
 // new/deleted files and multi-file patches require whole-file staging.
 if(!patch.startsWith('diff --git '))return null;
 const matches=[...patch.matchAll(/^diff --git /gm)];if(matches.length!==1)return null;
 if(/^(?:new file mode|deleted file mode|old mode|new mode|rename from|rename to|copy from|copy to|GIT binary patch|Binary files )/m.test(patch))return null;
 const hunks=[...patch.matchAll(/^@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@[^\n]*\n/gm)];
 if(!hunks.length)return null;
 return {header:patch.slice(0,hunks[0].index),hunks:hunks.map((m,i)=>patch.slice(m.index,hunks[i+1]?.index??patch.length))};
}
function within(root,p){const r=path.relative(root,p);return r===''||(!path.isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+path.sep));}
function validatePath(p){if(typeof p!=='string'||!p||p.includes('\0')||path.isAbsolute(p)||path.win32.isAbsolute(p)||(process.platform==='win32'&&p.includes(':'))||p.split(/[\\/]/).some(s=>!s||s==='.'||s==='..'||s.toLowerCase()==='.git'))throw Error('Invalid repository path');return p;}
function validateRef(s){if(typeof s!=='string'||!s||s.startsWith('-')||/[\0\r\n]/.test(s))throw Error('Invalid ref');return s;}
function paths(e){return [...new Set([e.path,e.rename].filter(Boolean).map(validatePath))];}
function safeRemote(s){if(typeof s!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(s)||s.includes('..'))throw Error('Invalid remote name');return s;}
class Git{
 constructor(root,executable='git'){this.root=root;this.executable=executable;this.tail=Promise.resolve();}
 async run(args,{allow=[0],cwd=this.root,timeout=60000,extraEnv={}}={}){
  const started=Date.now();let code=0;try{const r=await exec(this.executable,gitArgs(args),{cwd,encoding:'utf8',maxBuffer:LIMIT,timeout,windowsHide:true,env:{...gitEnv(),...extraEnv}});return {out:r.stdout,err:r.stderr,code:0};}
  catch(e){code=typeof e.code==='number'?e.code:'error';if(typeof e.code==='number'&&allow.includes(e.code))return {out:e.stdout||'',err:e.stderr||'',code:e.code};throw Error((e.stderr||e.message||'Git failed').trim().slice(0,6000));}finally{try{Git.trace?.({command:args[0]==='-c'?'configured command':args[0],code,duration:Date.now()-started});}catch{}}
 }
 async text(args,opts){return (await this.run(args,opts)).out;}
 async discover(){const r=await this.run(['rev-parse','--show-toplevel'],{allow:[128]});if(r.code){if(/not a git repository/i.test(r.err))return null;throw Error(r.err.trim()||'Git repository discovery failed');}return fs.realpath(r.out.trim());}
 async init(){await this.run(['init']);}
 async hasHead(){return (await this.run(['rev-parse','--verify','HEAD'],{allow:[128]})).code===0;}
 async status(){
  const entries=parseStatus(await this.text(['status','--porcelain=v1','-z','--untracked-files=all']));
  const symbolic=(await this.text(['symbolic-ref','--quiet','--short','HEAD'],{allow:[1,128]})).trim();const branch=symbolic||'Detached HEAD';
  const upstream=(await this.text(['rev-parse','--abbrev-ref','--symbolic-full-name','@{upstream}'],{allow:[128]})).trim();
  let ahead=0,behind=0;
  if(upstream){const s=(await this.text(['rev-list','--left-right','--count','HEAD...@{upstream}'])).trim().split(/\s+/);ahead=Number(s[0])||0;behind=Number(s[1])||0;}
  const gitdir=(await this.text(['rev-parse','--absolute-git-dir'])).trim();
  const exists=async p=>{try{await fs.access(path.join(gitdir,p));return true;}catch{return false;}};
  const operation=await exists('MERGE_HEAD')?'merge':await exists('rebase-merge')||await exists('rebase-apply')?'rebase':await exists('CHERRY_PICK_HEAD')?'cherry-pick':null;
  return {branch,detached:!symbolic,upstream,ahead,behind,entries,...groups(entries),operation};
 }
 async stage(e){await this.run(['add','-A','--',...paths(e)]);}
 async stageAll(){await this.run(['add','-A','--','.']);}
 async unstage(e){if(await this.hasHead())await this.run(['restore','--staged','--',...paths(e)]);else await this.run(['update-index','--force-remove','--',...paths(e)]);}
 async unstageAll(){if(await this.hasHead())await this.run(['restore','--staged','--','.']);else {const entries=(await this.status()).staged;for(const e of entries)await this.unstage(e);}}
 async discard(e){if(e.untracked||e.conflict||e.rename)throw Error('Discard is limited to ordinary tracked working-tree changes; use Git for conflicts, renames and untracked deletion.');await this.run(['restore','--worktree','--',validatePath(e.path)]);}
 async commit(message){if(typeof message!=='string'||!message.trim()||message.includes('\0'))throw Error('Enter a commit message');await this.run(['commit','-m',message]);}
 async amend(message){if(!message.trim())throw Error('Enter a commit message');await this.run(['commit','--amend','-m',message]);}
 async diff(e,staged=false){
  if(e.untracked&&!staged){const full=path.resolve(this.root,validatePath(e.path));const resolved=await fs.realpath(full);if(!within(this.root,resolved))throw Error('File resolves outside repository');return (await this.run(['diff','--no-index','--no-ext-diff','--no-textconv','--','/dev/null',full],{allow:[1]})).out;}
  return this.text(['diff','--no-ext-diff','--no-textconv',...(staged?['--cached']:[]),'--',...paths(e)]);
 }
 async applyHunk(entry,staged,original,index){
  if(entry.untracked||entry.conflict||entry.rename)throw Error('Use whole-file staging for this change');
  const current=await this.diff(entry,staged);
  if(current!==original)throw Error('Diff changed; reopen the diff before staging');
  const parts=splitHunks(current);
  if(!parts||!Number.isInteger(index)||!parts.hunks[index])throw Error('This change cannot be staged by hunk');
  const patch=parts.header+parts.hunks[index];
  await this.applyPatch(patch,staged);
 }
 async applyLines(entry,staged,original,index,selection){
  if(entry.untracked||entry.conflict||entry.rename)throw Error('Use whole-file staging for this change');
  const current=await this.diff(entry,staged);if(current!==original)throw Error('Diff changed; reopen the diff before staging');
  const patch=selectedPatch(splitHunks(current),index,selection,staged);await this.applyPatch(patch,false);
 }
 async revertLines(entry,original,index,selection){
  if(entry.untracked||entry.conflict||entry.rename)throw Error('Use whole-file discard for this change');await this.safeFile(entry.path);
  const current=await this.diff(entry,false);if(current!==original)throw Error('Diff changed; reopen the diff before discarding');
  const patch=selectedPatch(splitHunks(current),index,selection,true);await this.applyPatch(patch,false,false);
 }
 async applyPatch(patch,staged,cached=true){
  await new Promise((resolve,reject)=>{
   const child=spawn(this.executable,gitArgs(['apply',...(cached?['--cached']:[]),...(staged?['--reverse']:[]),'--whitespace=nowarn','-']),{cwd:this.root,windowsHide:true,env:gitEnv(),stdio:['pipe','ignore','pipe']});
   let err='';const timer=setTimeout(()=>{child.kill();reject(Error('Git apply timed out'));},30000);
   child.stderr.on('data',d=>{if(err.length<6000)err+=d;});child.stdin.on('error',()=>{});
   child.on('error',e=>{clearTimeout(timer);reject(e);});child.on('close',code=>{clearTimeout(timer);code===0?resolve():reject(Error(err.trim()||'Git apply failed'));});child.stdin.end(patch);
  });
 }
 async conflictSnapshot(file){
  validatePath(file);const entry=(await this.status()).conflicts.find(e=>e.path===file);if(!entry)throw Error('No current conflict for this file');
  const canonicalRoot=await fs.realpath(this.root),full=path.resolve(canonicalRoot,file),parent=await fs.realpath(path.dirname(full));
  if(!within(canonicalRoot,parent)||path.relative(parent,path.dirname(full))!=='')throw Error('Symbolic-link parent is not supported');
  let working=null;try{const st=await fs.lstat(full);if(!st.isFile()||st.isSymbolicLink()||st.size>2*1024*1024)throw Error('Merge editor supports regular text files up to 2 MB');const real=await fs.realpath(full);if(path.relative(full,real)!=='')throw Error('Symbolic links are not supported');working=await fs.readFile(full,'utf8');}catch(e){if(e.code!=='ENOENT')throw e;}
  const index=await this.text(['ls-files','-u','-z','--',file]);
  const stages=new Map();for(const line of index.split('\0').filter(Boolean)){const m=/^(100644|100755) ([0-9a-f]{40,64}) ([123])\t/.exec(line);if(!m)throw Error('Only regular-file conflicts are supported; use Git for symlinks and submodules');stages.set(Number(m[3]),m[2]);}
  if(!stages.size)throw Error('Conflict changed');
  const content=async n=>stages.has(n)?this.text(['cat-file','blob',stages.get(n)]):null;
  const [base,ours,theirs]=await Promise.all([content(1),content(2),content(3)]);
  if([base,ours,theirs,working].some(s=>s!==null&&(s.includes('\0')||s.includes('\ufffd')||s.length>2*1024*1024)))throw Error('Binary or non-UTF-8 merge is not supported');
  return {file,index,base,ours,theirs,working};
 }
 async resolveConflict(snapshot,result){
  if(result!==null&&(typeof result!=='string'||result.includes('\0')||/^(?:<{7}|={7}|>{7}|\|{7})(?: |$)/m.test(result)))throw Error('Remove conflict markers before saving');
  const now=await this.conflictSnapshot(snapshot.file);
  if(now.index!==snapshot.index||now.working!==snapshot.working)throw Error('Conflict changed externally; reopen merge editor');
  const full=path.resolve(await fs.realpath(this.root),snapshot.file);
  if(result===null){if(now.working!==null)await fs.unlink(full);}else await fs.writeFile(full,result,'utf8');
  await this.stage({path:snapshot.file});
 }
 async binaryConflictSnapshot(file){
  validatePath(file);if(!(await this.status()).conflicts.some(e=>e.path===file))throw Error('No current conflict');
  const root=await fs.realpath(this.root),full=path.resolve(root,file),parent=await fs.realpath(path.dirname(full));
  if(!within(root,parent)||path.relative(parent,path.dirname(full))!=='')throw Error('Symbolic-link parent is not supported');
  const max=32*1024*1024,sha=b=>createHash('sha256').update(b).digest('hex');
  let working=null;try{const st=await fs.lstat(full);if(!st.isFile()||st.isSymbolicLink()||st.size>max)throw Error('Only regular files up to 32 MB are supported');const b=await fs.readFile(full);working={size:b.length,sha256:sha(b)};}catch(e){if(e.code!=='ENOENT')throw e;}
  const index=await this.text(['ls-files','-u','-z','--',file]),stages={};
  for(const line of index.split('\0').filter(Boolean)){
   const m=/^(100644|100755) ([0-9a-f]{40,64}) ([123])\t/.exec(line);if(!m)throw Error('Symlink and submodule conflicts require Git CLI');
   const size=Number((await this.text(['cat-file','-s',m[2]])).trim());if(!Number.isSafeInteger(size)||size>max)throw Error('Conflict blob exceeds 32 MB');
   const b=await this.readBlobBytes(m[2]);stages[m[3]]={mode:m[1],oid:m[2],size,sha256:sha(b),preview:b.subarray(0,32).toString('hex').match(/../g)?.join(' ')||''};
  }
  if(!Object.keys(stages).length)throw Error('Conflict changed');
  return {file,index,working,stages,binary:true};
 }
 async readBlobBytes(oid){
  if(!/^[a-f0-9]{40,64}$/.test(oid))throw Error('Invalid blob');
  const r=await exec(this.executable,gitArgs(['cat-file','blob',oid]),{cwd:this.root,encoding:'buffer',maxBuffer:33*1024*1024,timeout:60000,windowsHide:true,env:gitEnv()});return r.stdout;
 }
 async resolveBinaryConflict(snapshot,side){
  if(!['base','ours','theirs','delete'].includes(side))throw Error('Invalid binary resolution');
  const now=await this.binaryConflictSnapshot(snapshot.file);
  if(now.index!==snapshot.index||JSON.stringify(now.working)!==JSON.stringify(snapshot.working))throw Error('Conflict changed externally; reopen merge editor');
  const stage=now.stages[{base:1,ours:2,theirs:3}[side]],full=path.resolve(await fs.realpath(this.root),snapshot.file);
  if(side==='delete'){if(now.working!==null)await fs.unlink(full);await this.run(['update-index','--force-remove','--',snapshot.file]);return;}
  if(!stage)throw Error('This side has no file; choose deletion explicitly');
  const b=await this.readBlobBytes(stage.oid);
  if(createHash('sha256').update(b).digest('hex')!==stage.sha256)throw Error('Blob changed');
  await fs.writeFile(full,b);if(process.platform!=='win32')await fs.chmod(full,stage.mode==='100755'?0o755:0o644);
  await this.run(['update-index','--add','--cacheinfo',stage.mode,stage.oid,snapshot.file]);
 }
 async planRebase(ref){
  const state=await this.status();if(state.operation||state.entries.length||state.branch==='Detached HEAD')throw Error('Interactive rebase requires a clean branch with no operation in progress');
  const upstream=(await this.text(['rev-parse','--verify','--end-of-options',validateRef(ref)+'^{commit}'])).trim();
  const head=(await this.text(['rev-parse','HEAD'])).trim();
  if((await this.run(['merge-base','--is-ancestor',upstream,head],{allow:[1]})).code!==0)throw Error('Choose an ancestor of the current branch for interactive rebase');
  const range=upstream+'..'+head;
  if((await this.text(['rev-list','--merges',range])).trim())throw Error('Interactive rebase of merge commits is not supported');
  const raw=await this.text(['log','--reverse','--format=%H%x09%s','-n','101',range,'--']);
  const commits=raw.split('\n').filter(Boolean).map(line=>({hash:line.slice(0,line.indexOf('\t')),subject:line.slice(line.indexOf('\t')+1)}));
  if(!commits.length||commits.length>100)throw Error('Choose a range of 1–100 commits');
  return {upstream,head,branch:state.branch,commits};
 }
 async interactiveRebase(snapshot,plan){
  const now=await this.planRebase(snapshot.upstream);
  if(now.head!==snapshot.head||now.branch!==snapshot.branch||JSON.stringify(now.commits)!==JSON.stringify(snapshot.commits))throw Error('Branch changed; reopen the interactive rebase plan');
  const expected=new Set(now.commits.map(c=>c.hash));
  if(!Array.isArray(plan)||plan.length!==expected.size||new Set(plan.map(c=>c.hash)).size!==expected.size||plan.some(c=>!expected.has(c.hash)||!['pick','edit','squash','fixup','drop','reword'].includes(c.action)))throw Error('Invalid rebase plan');
  const first=plan.find(c=>c.action!=='drop');if(!first||!['pick','edit','reword'].includes(first.action))throw Error('The first retained commit must be pick, edit or reword');
  const todo=plan.map(c=>{
   if(c.action!=='reword')return c.action+' '+c.hash;
   if(typeof c.message!=='string'||!c.message.trim()||c.message.includes('\0')||Buffer.byteLength(c.message,'utf8')>8192)throw Error('Reword needs a non-empty message up to 8 KB');
   // The only dynamic shell token is base64, not the original message.
   const encoded=Buffer.from(c.message,'utf8').toString('base64');
   return 'pick '+c.hash+'\nexec printf %s '+encoded+' | base64 -d | git commit --amend -F - --cleanup=verbatim';
  }).join('\n')+'\n';
  if(Buffer.byteLength(todo,'utf8')>24000)throw Error('Rebase plan exceeds the portable environment size limit');
  // Static shell command: no commit message, path or user input is interpolated.
  // Git supplies the todo file as $1; the validated plan travels via environment.
  const backup='refs/heads/hsc-backup/'+randomUUID();
  await this.run(['update-ref',backup,now.head]);
  try{await this.run(['rebase','-i','--no-autosquash','--no-rebase-merges','--no-update-refs','--no-autostash','--reapply-cherry-picks',now.upstream],{timeout:120000,extraEnv:{GIT_SEQUENCE_EDITOR:"sh -c 'printf \"%s\" \"$HSC_REBASE_TODO\" > \"$1\"' --",HSC_REBASE_TODO:todo}});}
  catch(e){throw Error(String(e)+'\nBackup branch: '+backup);}
  return backup;
 }
 async diffContents(entry,staged,original){
  if(entry.conflict||entry.rename)throw Error('Use patch view for conflicts and renames');
  const file=validatePath(entry.path),canonical=await fs.realpath(this.root);
  const readBlob=async(ref)=>{const r=await this.run(['show',ref+':'+file],{allow:[128]});if(r.code){if(!await this.hasHead()&&ref==='HEAD')return '';if(/does not exist|exists on disk|not in the index|Path .*not/.test(r.err))return '';throw Error(r.err.trim());}return r.out;};
  let before=entry.untracked?'':await readBlob(staged?'HEAD':'');
  let after;
  if(staged){after=entry.x==='D'?'':await readBlob('');}
  else if(entry.y==='D'){after='';}
  else{const full=path.resolve(canonical,file),real=await fs.realpath(full);if(!within(canonical,real)||path.relative(full,real)!=='')throw Error('Use patch view for symbolic links');const stat=await fs.lstat(full);if(!stat.isFile()||stat.size>2*1024*1024)throw Error('Not a small regular text file');after=await fs.readFile(full,'utf8');}
  if([before,after].some(t=>t.includes('\0')||t.includes('\ufffd')||t.length>2*1024*1024))throw Error('Binary or non-UTF-8 diff; use patch view');
  if(await this.diff(entry,staged)!==original)throw Error('Diff changed; reopen it');
  return {before,after,file};
 }
 async rebase(ref){await this.run(['rebase','--',validateRef(ref)],{timeout:120000});}
 async continueOperation(op){if(!['merge','rebase','cherry-pick'].includes(op))throw Error('No supported operation');await this.run([op,'--continue']);}
 async skipRebase(){
  const dir=(await this.text(['rev-parse','--absolute-git-dir'])).trim();let todo='';try{todo=await fs.readFile(path.join(dir,'rebase-merge','git-rebase-todo'),'utf8');}catch(e){if(e.code!=='ENOENT')throw e;}
  const first=todo.split(/\r?\n/).find(l=>l.trim()&&!l.startsWith('#'))||'';
  if(first.startsWith('exec printf %s '))throw Error('Skipping this Reword commit would leave its message step pending. Abort the rebase or resolve and continue instead.');
  await this.run(['rebase','--skip']);
 }
 async worktrees(){const trees=parseWorktrees(await this.text(['worktree','list','--porcelain','-z']));for(const t of trees)try{t.path=await fs.realpath(t.path);}catch{}return trees;}
 async addWorktree(target,branch){await this.run(['worktree','add','--',target,validateRef(branch)]);}
 async removeWorktree(target){await this.run(['worktree','remove','--',target]);}
 async submodules(){return parseSubmodules(await this.text(['submodule','status','--recursive']));}
 async updateSubmodules(){await this.run(['submodule','update','--init','--recursive'],{timeout:120000});}
 async fileHistory(file){validatePath(file);if(!await this.hasHead())return '';return this.text(['log','--follow','--format=%h %ad %an %s','--date=short','-n','100','--',file]);}
 async blame(file){validatePath(file);if(!await this.hasHead())return '';return this.text(['blame','--date=short','--',file]);}
 async chooseConflict(entry,side){if(!entry.conflict||!['ours','theirs'].includes(side))throw Error('Invalid conflict action');await this.run(['checkout','--'+side,'--',validatePath(entry.path)]);}
 async cherryPick(hash){if(!/^[a-f0-9]{40,64}$/.test(hash))throw Error('Invalid commit');await this.run(['cherry-pick',hash]);}
 async tags(){return (await this.text(['tag','--list'])).split(/\r?\n/).filter(Boolean);}
 async createTag(name){await this.run(['check-ref-format','refs/tags/'+validateRef(name)]);await this.run(['tag',name]);}
 async clone(url,target,recursive=false){if(!/^(https:\/\/|ssh:\/\/|git@)/i.test(url)||/[\0\r\n]/.test(url))throw Error('Use an HTTPS or SSH repository URL');await this.run(['clone',...(recursive?['--recurse-submodules']:[]),'--',url,target],{timeout:120000});}
 async safeFile(file,missing=false){
  validatePath(file);const root=await fs.realpath(this.root),full=path.resolve(root,file);const parent=await fs.realpath(path.dirname(full));if(!within(root,parent)||path.relative(parent,path.dirname(full))!=='')throw Error('Unsafe parent path');
  try{const st=await fs.lstat(full);if(!st.isFile()||st.isSymbolicLink())throw Error('Only regular files are supported');}catch(e){if(!missing||e.code!=='ENOENT')throw e;}
  return full;
 }
 async ignoreFile(file){
  validatePath(file);if(/[\r\n]/.test(file))throw Error('Newline paths are unsupported in ignore rules');const ignore=await this.safeFile('.gitignore',true);let prior='';try{prior=await fs.readFile(ignore,'utf8');}catch(e){if(e.code!=='ENOENT')throw e;}
  const pattern='/'+file.replace(/[\\*?\[\]#! ]/g,'\\$&');if(prior.split(/\r?\n/).includes(pattern))return;await fs.appendFile(ignore,(prior&&!prior.endsWith('\n')?'\n':'')+pattern+'\n');
 }
 async discardSnapshot(entries){
  const current=(await this.status()).changes,head=await this.hasHead()?await this.resolveRef('HEAD'):null,files=[];
  for(const entry of entries){
   const e=current.find(x=>x.path===entry.path);if(!e||e.x!==entry.x||e.y!==entry.y||e.conflict||e.rename)throw Error('Changes changed; review again');
   const file=await this.safeFile(e.path,e.y==='D');let hash=null;
   if(e.y!=='D'){const digest=createHash('sha256');for await(const data of createReadStream(file))digest.update(data);hash=digest.digest('hex');}
   const index=await this.text(['ls-files','--stage','-z','--',e.path]);files.push({path:e.path,x:e.x,y:e.y,index,hash});
  }
  return {head,files};
 }
 async discardSelected(entries,snapshot){
  if(snapshot&&JSON.stringify(snapshot)!==JSON.stringify(await this.discardSnapshot(entries)))throw Error('Files or index changed since confirmation; review again');
  const current=(await this.status()).changes;for(const e of entries){const now=current.find(x=>x.path===e.path);if(!now||now.x!==e.x||now.y!==e.y||now.conflict||now.rename)throw Error('Changes changed; review again');if(now.untracked)await this.safeFile(now.path);else if(now.y!=='D')await this.safeFile(now.path);}
  for(const e of entries){if(e.untracked)await this.run(['clean','-f','--',validatePath(e.path)]);else await this.discard(e);}
 }
 async renameFile(file,target){const old=await this.safeFile(file),next=await this.safeFile(target,true);try{await fs.lstat(next);throw Error('Destination exists');}catch(e){if(e.code!=='ENOENT')throw e;}const tracked=await this.run(['ls-files','--error-unmatch','--',file],{allow:[1]});if(!tracked.code)await this.run(['mv','--',file,target]);else await fs.rename(old,next);}
 async deleteFile(file){await this.safeFile(file);const tracked=await this.run(['ls-files','--error-unmatch','--',file],{allow:[1]});if(!tracked.code)await this.run(['rm','--',file]);else {const st=await this.status();if(!st.changes.some(e=>e.untracked&&e.path===file))throw Error('Only non-ignored untracked files can be deleted');await this.run(['clean','-f','--',file]);}}
 async refs(){
  const raw=await this.text(['for-each-ref','--sort=-committerdate','--format=%(refname)%00%(HEAD)%00%(objectname)%00%(upstream:short)%00%(symref)%00%(subject)','refs/heads','refs/remotes','refs/tags']);
  const refs=[];for(const line of raw.split(/\r?\n/)){if(!line)continue;const [ref,head,hash,upstream,sym,subject]=line.split('\0');if(sym)continue;const kind=ref.startsWith('refs/heads/')?'branch':ref.startsWith('refs/remotes/')?'remote':'tag';refs.push({ref,name:ref.slice(kind==='branch'?11:kind==='remote'?13:10),kind,current:head==='*',hash,upstream,subject});}
  return refs.sort((a,b)=>Number(b.current)-Number(a.current)||['branch','remote','tag'].indexOf(a.kind)-['branch','remote','tag'].indexOf(b.kind));
 }
 async resolveRef(ref){const hash=(await this.text(['rev-parse','--verify','--end-of-options',validateRef(ref)+'^{commit}'])).trim();if(!/^[a-f0-9]{40,64}$/.test(hash))throw Error('Not a commit');return hash;}
 async checkoutDetached(ref){await this.run(['switch','--detach',await this.resolveRef(ref)]);}
 async createBranchFrom(name,ref){await this.run(['check-ref-format','--branch',validateRef(name)]);await this.run(['switch','-c',name,await this.resolveRef(ref)]);}
 async switchRef(ref){
  const refs=await this.refs(),item=refs.find(r=>r.ref===ref);if(!item)throw Error('Reference no longer exists');
  if(item.kind==='branch'){if(!item.current)await this.checkout(item.name);return;}
  if(item.kind==='tag'){await this.checkoutDetached(item.ref);return;}
  const existing=refs.find(r=>r.kind==='branch'&&r.upstream===item.name);if(existing){if(!existing.current)await this.checkout(existing.name);return;}
  const name=item.name.split('/').slice(1).join('/');if(refs.some(r=>r.kind==='branch'&&r.name===name))throw Error('Local branch exists without matching upstream; choose a different name');
  await this.checkoutRemote(item.ref,name);
 }
 async commitVariant(message,{all=false,amend=false,signoff=false,empty=false,noVerify=false}={}){
  if(typeof message!=='string'||!message.trim()||message.includes('\0'))throw Error('Enter a commit message');
  if((await this.status()).conflicts.length)throw Error('Resolve merge conflicts first');
  if(all)await this.stageAll();
  await this.run(['commit',...(amend?['--amend']:[]),...(signoff?['--signoff']:[]),...(empty?['--allow-empty']:[]),...(noVerify?['--no-verify']:[]),'-m',message]);
 }
 async stageGroup(kind){
  const st=await this.status();const entries=kind==='merge'?st.conflicts:st.changes.filter(e=>kind==='untracked'?e.untracked:!e.untracked);for(const e of entries)await this.stage(e);
 }
 async undoCommit(){
  if(!(await this.hasHead()))throw Error('No commit to undo');const st=await this.status();if(st.operation||st.conflicts.length)throw Error('Finish the current operation first');
  const head=await this.resolveRef('HEAD'),parent=await this.run(['rev-parse','--verify','HEAD^'],{allow:[128]});if(parent.code)throw Error('Undo initial commit is not supported');
  const backup='refs/heads/hsc-backup/'+randomUUID();await this.run(['update-ref',backup,head]);await this.run(['reset','--soft',parent.out.trim()]);return backup;
 }
 async deleteTag(name){await this.run(['tag','-d','--',validateRef(name)]);}
 async stashVariant(message,mode){if(!['tracked','untracked','staged'].includes(mode))throw Error('Invalid stash mode');await this.run(['stash','push',...(mode==='untracked'?['--include-untracked']:mode==='staged'?['--staged']:[]),...(message?['-m',message]:[])]);}
 async stashShow(ref){if(!/^stash@\{\d+\}$/.test(ref))throw Error('Invalid stash');return this.text(['stash','show','-p','--include-untracked',ref]);}
 async fetchVariant(mode){if(!['default','prune','all'].includes(mode))throw Error('Invalid fetch mode');await this.run(['fetch',...(mode==='all'?['--all']:mode==='prune'?['--prune']:[])],{timeout:120000});}
 async pullFrom(remote,branch,rebase=false){await this.run(['pull',rebase?'--rebase':'--ff-only','--',safeRemote(remote),validateRef(branch)],{timeout:120000});}
 async pushTo(remote,branch,force=false){await this.run(['push',...(force?['--force-with-lease']:[]),'--',safeRemote(remote),'HEAD:refs/heads/'+validateRef(branch)],{timeout:120000});}
 async removeRemoteRef(remote,kind,name){if(!['heads','tags'].includes(kind))throw Error('Invalid ref kind');const ref='refs/'+kind+'/'+validateRef(name);await this.run(['check-ref-format',ref]);await this.run(['push','--delete','--',safeRemote(remote),ref],{timeout:120000});}
 async compareRefs(left,right){const a=await this.resolveRef(left),b=await this.resolveRef(right);return this.text(['diff','--no-ext-diff','--no-textconv',a,b,'--']);}
 async branches(){const raw=await this.text(['for-each-ref','--format=%(refname:short)%09%(HEAD)%09%(upstream:short)','refs/heads']);return raw.trimEnd().split('\n').filter(Boolean).map(s=>{const [name,head,upstream]=s.split('\t');return {name,head:head==='*',upstream};});}
 async remoteBranches(){const raw=await this.text(['for-each-ref','--format=%(refname)%09%(symref)','refs/remotes']);return raw.trimEnd().split('\n').filter(Boolean).map(l=>l.split('\t')).filter(([ref,sym])=>!sym&&ref.startsWith('refs/remotes/')).map(([ref])=>({ref,name:ref.slice(13)}));}
 async checkoutRemote(ref,name){const available=await this.remoteBranches();if(!available.some(r=>r.ref===ref))throw Error('Remote branch no longer exists');await this.run(['check-ref-format','--branch',validateRef(name)]);await this.run(['switch','-c',name,'--track',ref]);}
 async renameBranch(oldName,newName){await this.run(['check-ref-format','--branch',validateRef(newName)]);await this.run(['branch','-m','--',validateRef(oldName),newName]);}
 async setUpstream(ref){const available=await this.remoteBranches();if(!available.some(r=>r.ref===ref))throw Error('Remote branch no longer exists');await this.run(['branch','--set-upstream-to='+ref]);}
 async unsetUpstream(){await this.run(['branch','--unset-upstream']);}
 async checkout(name){await this.run(['switch','--no-guess','--',validateRef(name)]);}
 async createBranch(name){await this.run(['check-ref-format','--branch',validateRef(name)]);await this.run(['switch','-c',name]);}
 async deleteBranch(name){await this.run(['branch','-d','--',validateRef(name)]);}
 async remotes(){return (await this.text(['remote'])).split(/\r?\n/).filter(Boolean);}
 async addRemote(name,url){safeRemote(name);if(typeof url!=='string'||!url.trim()||url.startsWith('-')||/[\0\r\n]/.test(url)||/^[a-z][a-z0-9+.-]*::/i.test(url))throw Error('Invalid remote URL');await this.run(['remote','add',name,url]);}
 async remoteDetails(){const result=[];for(const name of await this.remotes()){const fetch=(await this.text(['remote','get-url',safeRemote(name)])).trim(),push=(await this.text(['remote','get-url','--push',safeRemote(name)])).trim();result.push({name,fetch,push});}return result;}
 async removeRemote(name){await this.run(['remote','remove',safeRemote(name)]);}
 async changeRemote(name,url){safeRemote(name);if(typeof url!=='string'||!url.trim()||url.startsWith('-')||/[\0\r\n]/.test(url)||/^[a-z][a-z0-9+.-]*::/i.test(url))throw Error('Invalid remote URL');await this.run(['remote','set-url',name,url]);}
 async fetch(){await this.run(['fetch','--all','--prune'],{timeout:120000});}
 async pull(){await this.run(['pull','--ff-only'],{timeout:120000});}
 async push(){await this.run(['push'],{timeout:120000});}
 async publish(remote,branch){await this.run(['push','--set-upstream',safeRemote(remote),validateRef(branch)],{timeout:120000});}
 async stash(message=''){await this.run(['stash','push','--include-untracked',...(message?['-m',message]:[])]);}
 async stashes(){return (await this.text(['stash','list','--format=%gd%x09%gs'])).split('\n').filter(Boolean).map(l=>{const i=l.indexOf('\t');return {ref:l.slice(0,i),message:l.slice(i+1)};});}
 async stashApply(ref,pop=false){if(!/^stash@\{\d+\}$/.test(ref))throw Error('Invalid stash');await this.run(['stash',pop?'pop':'apply',ref]);}
 async stashDrop(ref){if(!/^stash@\{\d+\}$/.test(ref))throw Error('Invalid stash');await this.run(['stash','drop',ref]);}
 async history(limit=100,ref=''){if(!await this.hasHead())return [];const count=Math.max(1,Math.min(1000,Number(limit)||100));const resolved=ref?(await this.text(['rev-parse','--verify',validateRef(ref)+'^{commit}'])).trim():'';const raw=await this.text(['log',...(resolved?[resolved]:['--all']),'--topo-order','-n',String(count),'--format=%H%x00%P%x00%an%x00%aI%x00%D%x00%s%x00','--']);return raw.split(/\x00\r?\n/).filter(x=>x.trim()).map(x=>{const [hash,parents,author,date,refs,subject]=x.trimStart().split('\0');return {hash,parents:parents?parents.split(' '):[],author,date,refs,subject};}).filter(x=>/^[a-f0-9]{40,64}$/.test(x.hash));}
 async graph(){if(!await this.hasHead())return '';return this.text(['log','--all','--graph','--oneline','--decorate','-n','100']);}
 async show(hash){if(!/^[a-f0-9]{40,64}$/.test(hash))throw Error('Invalid commit');return this.text(['show','--format=fuller','--no-ext-diff','--no-textconv',hash,'--']);}
 async merge(name){await this.run(['merge','--no-edit','--',validateRef(name)]);}
 async abort(operation){if(!['merge','rebase','cherry-pick'].includes(operation))throw Error('No supported operation');await this.run([operation,'--abort']);}
}
module.exports={Git,within,validatePath,validateRef,splitHunks};
