// Explicit allowlist of educational-only sources. Never builds or imports the complete plugin.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const [dest]=process.argv.slice(2);if(!dest)throw Error('new fixture directory required');
const src=path.resolve(import.meta.dirname,'../../plugin/markdown-learning-coach-6.4.1/src');
const names=['bundle-header.js','00-runtime-and-core.js','40-lessons.js','41-git-course.js','42-git-terminal-course.js','05-course-registry.js','15-course-hub.js'];
const chunks=await Promise.all(names.map(n=>readFile(path.join(src,n),'utf8')));
const resourceSource=await readFile(path.join(src,'resource-manager.cjs'),'utf8');
const resourceWrapper='const LearningCoachResources = (() => { const module = { exports: {} };\n'+resourceSource+'\nreturn module.exports; })();\n';
const wrapper=`
module.exports=class DevLabCourseOnly extends Plugin {
 onload(){
  this.data={courses:{}};this.activeCourseId=null;this.controller=null;
  this.educationalResources=new LearningCoachResources.ResourceManager();
  this.registerView(COURSE_HUB_VIEW_TYPE,leaf=>new LearningCourseHubView(leaf,this));
 }
 resetResourceFixture(){this.educationalResources?.close();this.educationalResources=new LearningCoachResources.ResourceManager();}
 resetAdaptiveFixture(){
  this.educationalResources?.close();
  const state={t:0,pressure:{level:'normal',system_cpu_busy_ratio:null,system_free_ratio:.4,event_loop_delay_ms:5},samples:0};
  this.__adaptiveFixture=state;
  this.educationalResources=new LearningCoachResources.ResourceManager({concurrency:3,cpu:2},{clock:()=>state.t,pressure:{sample:()=>{state.samples++;return state.pressure;}},navigator:{}});
 }
 async openHub(){const leaf=this.app.workspace.getLeaf(true);await leaf.setViewState({type:COURSE_HUB_VIEW_TYPE,active:true});await this.app.workspace.revealLeaf(leaf);return leaf.view;}
 startCourse(){throw Error('course launch is outside this fixture');}
 reportError(){throw Error('course fixture error');}
 onunload(){this.educationalResources?.close();this.app.workspace.detachLeavesOfType(COURSE_HUB_VIEW_TYPE);}
};
`;
await mkdir(dest);
await writeFile(path.join(dest,'main.js'),resourceWrapper+chunks.join('\n')+'\n'+wrapper,{flag:'wx'});
await writeFile(path.join(dest,'manifest.json'),JSON.stringify({id:'devlab-course-only',name:'Synthetic course hub lab',version:'0.0.1',minAppVersion:'1.7.2',description:'Isolated educational UI fixture',author:'DevLab',isDesktopOnly:true}));
const css=await readFile(path.join(src,'../styles.css'));await writeFile(path.join(dest,'styles.css'),css,{flag:'wx'});
console.log(JSON.stringify({synthetic:true,source_sha256:{...Object.fromEntries(names.map((n,i)=>[n,createHash('sha256').update(chunks[i]).digest('hex')])), 'resource-manager.cjs':createHash('sha256').update(resourceSource).digest('hex'), 'styles.css':createHash('sha256').update(css).digest('hex')}}));
