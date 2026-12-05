'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const {Modal,Notice}=require('obsidian');
const STEPS=[
 ['init','ساخت مخزن تمرینی','مخزن محلی را با دکمه ایجاد کن.'],
 ['stage','Stage','README.md را در Source Control با + به Staged Changes ببر.'],
 ['commit','Commit','با یک پیام، نخستین Commit را ثبت کن.'],
 ['branch','Branch','از شاخه اولیه، شاخه practice-feature را ایجاد و Checkout کن.'],
 ['change','Diff و Commit','README.md را تغییر بده، Diff را ببین و تغییر را Commit کن.'],
 ['merge','Merge','به شاخه اولیه برگرد و practice-feature را Merge کن.']
];
async function evidence(git,state,step){
 const status=await git.status();
 const head=await git.hasHead();
 if(step==='init')return true;
 if(step==='stage')return status.staged.some(e=>e.path==='README.md');
 if(step==='commit')return head&&status.branch===state.base&&(await git.text(['ls-tree','--name-only','HEAD','--','README.md'])).trim()==='README.md';
 if(step==='branch')return head&&status.branch==='practice-feature';
 if(step==='change')return head&&status.branch==='practice-feature'&&state.firstCommit&&
   (await git.text(['rev-parse','HEAD'])).trim()!==state.firstCommit&&
   (await git.text(['diff','--name-only',state.firstCommit,'HEAD','--','README.md'])).trim()==='README.md';
 if(step==='merge'){
   if(!head||status.branch!==state.base||!state.featureCommit)return false;
   return (await git.run(['merge-base','--is-ancestor',state.featureCommit,'HEAD'],{allow:[1]})).code===0&&!status.operation;
 }
 return false;
}
class PracticeModal extends Modal {
 constructor(host,Git){super(host.app);this.host=host;this.Git=Git;this.busy=false;this.closed=false;}
 onOpen(){this.closed=false;this.render();}
 onClose(){this.closed=true;this.contentEl.empty();}
 async save(value){this.host.data.scmPractice=value;await this.host.saveQueued(this.host.data);this.host.refreshHub();}
 async practiceGit(){
   const state=this.host.data.scmPractice;
   if(!state||!/^git-practice-[a-f0-9-]{36}$/.test(state.folder))throw Error('No valid practice repository');
   const vault=await this.host.scm.vaultRoot(),root=path.join(vault,state.folder);
   if(await fs.realpath(root)!==root)throw Error('Practice folder is not a direct real path');
   const g=new this.Git(root,this.host.scm.settings.git);
   if(await g.discover()!==root)throw Error('Practice repository is missing');
   return g;
 }
 async create(){
   if(this.host.data.scmPractice?.folder)throw Error('Practice already exists');
   const folder='git-practice-'+randomUUID(),root=path.join(await this.host.scm.vaultRoot(),folder);
   await fs.mkdir(root);
   const g=new this.Git(root,this.host.scm.settings.git);
   await g.init();
   await g.run(['config','--local','user.name','Learning Coach Practice']);
   await g.run(['config','--local','user.email','practice@example.invalid']);
   await g.run(['config','--local','commit.gpgsign','false']);
   await fs.writeFile(path.join(root,'README.md'),'# Git practice\n',{flag:'wx'});
   const base=(await g.status()).branch;
   if(base==='practice-feature')throw Error('Choose a different default Git branch');
   await this.save({folder,base,completed:['init']});
   await this.host.scm.activateRepo(folder);
   await this.host.scm.open();
 }
 async check(){
   const state=this.host.data.scmPractice;
   const step=STEPS.find(([id])=>!state.completed.includes(id))?.[0];
   if(!step)return;
   const g=await this.practiceGit();
   if(!await evidence(g,state,step))throw Error('هنوز نتیجه مورد انتظار در Git دیده نشده است.');
   const next={...state,completed:[...state.completed,step]};
   if(step==='commit')next.firstCommit=(await g.text(['rev-parse','HEAD'])).trim();
   if(step==='change')next.featureCommit=(await g.text(['rev-parse','HEAD'])).trim();
   await this.save(next);
   new Notice('تمرین با وضعیت واقعی Git تأیید شد.');
 }
 render(){
   const el=this.contentEl;el.empty();el.setAttribute('dir','rtl');
   el.createEl('h2',{text:'کارگاه عملی Git در Obsidian'});
   el.createEl('p',{text:'همه تمرین‌ها در یک مخزن محلی مستقل انجام می‌شوند؛ هیچ Push خودکاری وجود ندارد.'});
   const state=this.host.data.scmPractice;
   for(const [id,title,description] of STEPS){el.createEl('h4',{text:(state?.completed?.includes(id)?'✓ ':'○ ')+title});el.createEl('p',{text:description});}
   if(state?.folder)el.createEl('p',{text:'مخزن تمرینی: '+state.folder+' · شاخه اولیه: '+state.base});
   const button=(label,fn)=>{const b=el.createEl('button',{text:label});b.disabled=this.busy;b.onclick=async()=>{if(this.busy)return;this.busy=true;try{await fn();}catch(e){new Notice(String(e),8000);}finally{this.busy=false;if(!this.closed)this.render();}};};
   if(!state?.folder)button('ایجاد مخزن محلی تمرینی',()=>this.create());
   else {
     button('باز کردن Source Control',async()=>{await this.practiceGit();await this.host.scm.activateRepo(state.folder);await this.host.scm.open();this.close();});
     if(state.completed.length<STEPS.length)button('بررسی مرحله با Git',()=>this.check());
     else el.createEl('p',{text:'تمام شش مرحله انجام شد.'});
   }
 }
}
function renderPracticeCard(host,el,Git){
 if(!host.scm||host.scm.closed)return;
 const card=el.createDiv({cls:'mlh-course is-available'});
 card.createEl('h4',{text:'Git و GitHub در Obsidian · کارگاه محلی'});
 card.createEl('p',{text:'تمرین واقعی Stage، Commit، Branch، Diff و Merge با Source Control یکپارچه. بدون نیاز به GitHub آنلاین.'});
 card.createEl('p',{text:(host.data.scmPractice?.completed?.length||0)+' از '+STEPS.length+' مرحله'});
 const b=card.createEl('button',{cls:'mlh-launch',text:'باز کردن کارگاه Git'});b.onclick=()=>new PracticeModal(host,Git).open();
}
module.exports={PracticeModal,renderPracticeCard,evidence,STEPS};
