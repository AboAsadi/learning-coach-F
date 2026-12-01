import {readFileSync,mkdirSync,writeFileSync,appendFileSync} from 'node:fs';
import path from 'node:path';
const root=process.env.DEVLAB_ROOT||process.cwd();
const configPath=path.resolve(root,process.env.DEVLAB_CONFIG_FILE||'.devlab-runtime/config.json');
const relative=path.relative(root,configPath);
if(relative.startsWith('..'+path.sep)||relative==='..'||path.isAbsolute(relative))throw Error('Config outside disposable workspace');
const settings=JSON.parse(readFileSync(configPath,'utf8'));
const testTimeoutMs=settings.testTimeoutMs??90000;
if(!Number.isInteger(testTimeoutMs)||testTimeoutMs<90000||testTimeoutMs>7320000)throw Error('Invalid bounded test timeout');
const report=settings.report;
mkdirSync(report,{recursive:true});
let sequence=0;
const timeline=(event,meta={})=>appendFileSync(path.join(report,'timeline.jsonl'),JSON.stringify({time:new Date().toISOString(),event,...meta})+'\n');
export const config={
 runner:'local',framework:'mocha',maxInstances:1,
 specs:[path.join(settings.specs,'**','*.e2e.mjs').replaceAll('\\','/')],
 capabilities:[{browserName:'obsidian',browserVersion:settings.version,'wdio:obsidianOptions':{installerVersion:settings.installerVersion||'latest',plugins:[settings.plugin],vault:settings.vault,copy:false}}],
 services:['obsidian'],
 reporters:['spec',['junit',{outputDir:report,outputFileFormat:({cid})=>'junit-'+cid+'.xml'}]],
 cacheDir:path.join(root,'.obsidian-cache'),
 logLevel:'warn',outputDir:path.join(report,'logs'),
 waitforTimeout:15000,connectionRetryTimeout:120000,connectionRetryCount:1,
 mochaOpts:{ui:'bdd',timeout:testTimeoutMs},
 before:async()=>{
  timeline('session.ready');
  await browser.setWindowSize(1440,1000);
  await browser.execute(()=>{
    window.__devlabErrors=[];
    window.addEventListener('error',e=>window.__devlabErrors.push(String(e.message)));
    window.addEventListener('unhandledrejection',e=>window.__devlabErrors.push(String(e.reason)));
  });
  writeFileSync(path.join(report,'runtime.json'),JSON.stringify({appVersion:await browser.getObsidianVersion(),installerVersion:await browser.getObsidianInstallerVersion(),plugin:settings.id,platform:process.platform,arch:process.arch},null,2));
 },
 beforeTest:async(test)=>{timeline('test.start',{title:test.title});},
 afterTest:async(test,context,result)=>{
  timeline('test.end',{title:test.title,passed:result.passed,duration:result.duration});
  const name=String(++sequence).padStart(2,'0')+'-'+test.title.replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,90);
  const failures=[];
  try {
    const probe=await browser.executeObsidian(({require})=>{
      const p=globalThis.process;
      let sqlite=false;
      try{sqlite=typeof require('node:sqlite').DatabaseSync==='function';}catch{}
      return {node:p?.versions?.node??null,electron:p?.versions?.electron??null,sqlite};
    });
    writeFileSync(path.join(report,name+'-runtime-probe.json'),JSON.stringify(probe,null,2));
  }catch(e){failures.push('runtime probe: '+String(e));}
  try{await browser.saveScreenshot(path.join(report,name+'.png'));}catch(e){failures.push(String(e));}
  try{writeFileSync(path.join(report,name+'.html'),await browser.getPageSource());}catch(e){failures.push(String(e));}
  try{const errors=await browser.execute(()=>window.__devlabErrors||[]);writeFileSync(path.join(report,name+'-errors.json'),JSON.stringify(errors,null,2));}catch(e){failures.push(String(e));}
  writeFileSync(path.join(report,name+'.json'),JSON.stringify({title:test.title,passed:result.passed,duration:result.duration,error:result.error?.message,diagnosticFailures:failures},null,2));
 }
};
