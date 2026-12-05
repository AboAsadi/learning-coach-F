'use strict';
const path=require('node:path');
const {realpath}=require('node:fs/promises');
function within(root,file){const rel=path.relative(root,file);return rel===''||(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep));}
const guarded=new Set(['add','commit','push','stash','apply','merge','pull','rebase','cherry-pick','switch','checkout','reset','clean','rm','mv','update-index','restore','worktree']);
function needsGuard(args){
 if(args[0]==='restore'&&args.includes('--staged')&&!args.includes('--worktree'))return false;
 if(args[0]==='update-index'&&args.includes('--force-remove'))return false;
 if(args[0]==='stash'&&['list','show','drop'].includes(args[1]))return false;
 return guarded.has(args[0])||args[0]==='-c';
}
function createGuard(host){
 return async(git,args)=>{
   if(!needsGuard(args))return;
   const vault=await realpath(host.app.vault.adapter.getBasePath());
   const config=path.resolve(vault,host.app.vault.configDir);
   if(!within(vault,config)||config===vault)throw Error('Invalid Obsidian configuration path');
   const root=await realpath(git.root);
   if(within(config,root))throw Error('Git mutations inside the private Obsidian configuration are blocked');
   if(!within(root,config))return;
   const rel=path.relative(root,config).split(path.sep).join('/');
   const tracked=await git.text(['ls-files','-z','--',rel]);
   const unignored=await git.text(['ls-files','--others','--exclude-standard','-z','--',rel]);
   if(tracked||unignored)throw Error('Private Obsidian configuration is tracked or not ignored. Review .gitignore and remove private files from the index manually before Git mutations.');
   if(args[0]==='push'){
     const historical=await git.text(['log','--all','-1','--format=%H','--',rel]);
     if(historical.trim())throw Error('Private Obsidian configuration exists in repository history; review and remediate before pushing.');
   }
 };
}
module.exports={createGuard,needsGuard,within};
