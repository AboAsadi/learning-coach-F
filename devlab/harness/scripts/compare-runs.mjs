import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
function read(dir,name){try{return JSON.parse(readFileSync(path.join(dir,name),'utf8'));}catch{return null;}}
export function loadRun(dir){
 const tests=readdirSync(dir).filter(n=>/^\d+-[a-zA-Z0-9_-]+\.json$/.test(n)).map(n=>read(dir,n)).filter(r=>r&&typeof r.title==='string'&&typeof r.passed==='boolean');
 const byTitle={};for(const r of tests){if(Object.hasOwn(byTitle,r.title))throw Error('Ambiguous scenario title: '+r.title);Object.defineProperty(byTitle,r.title,{value:{passed:r.passed,duration:Number.isFinite(r.duration)?r.duration:null},enumerable:true});}
 return {runtime:read(dir,'runtime.json'),tests:byTitle,performance:read(dir,'performance.json'),consent:read(dir,'consent-audit.json')};
}
export function compareRuns(a,b){
 const changes=[];
 for(const title of [...new Set([...Object.keys(a.tests),...Object.keys(b.tests)])].sort()){
  const x=Object.hasOwn(a.tests,title)?a.tests[title]:null,y=Object.hasOwn(b.tests,title)?b.tests[title]:null;
  changes.push({title,before:x,after:y,change:!x?'added':!y?'missing':x.passed===y.passed?'same':y.passed?'improved':'regression',
   durationDeltaMs:Number.isFinite(x?.duration)&&Number.isFinite(y?.duration)?y.duration-x.duration:null});
 }
 return {schema:1,beforeRuntime:a.runtime??null,afterRuntime:b.runtime??null,changes,
 limitation:'Missing scenarios are not passes; timings are descriptive, not controlled benchmarks; runtime/workload comparability must be reviewed.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [before,after,out]=process.argv.slice(2);
 if(!before||!after||!out)throw Error('Usage: compare-runs.mjs BEFORE_REPORT_DIR AFTER_REPORT_DIR OUTPUT_JSON');
 writeFileSync(out,JSON.stringify(compareRuns(loadRun(before),loadRun(after)),null,2)+'\n');
}
