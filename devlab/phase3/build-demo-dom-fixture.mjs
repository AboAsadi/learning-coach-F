// Builds the educational-only fixture, then exposes the two reviewed source callbacks.
import {execFileSync} from 'node:child_process';
import {readFile,appendFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const [dest]=process.argv.slice(2);if(!dest)throw Error('fixture destination required');
const baseline='18aa18eb747ca91883040749a048c3109c1f2456',source='plugin/markdown-learning-coach-6.4.1/src/20-tutorial-controller.js';
const before=execFileSync('git',['show',baseline+':'+source],{encoding:'utf8'}),after=await readFile(source,'utf8');
function extract(s,candidate){
 const marker=candidate?'      let lastPaint = null;\n      const editor = new DemoBuffer(buffer => {':'      const editor = new DemoBuffer(buffer => {';
 const start=s.indexOf(marker),end=s.indexOf('\n      const reduced',start);
 if(start<0||end<=start||s.indexOf(marker,start+1)>=0)throw Error('reviewed callback boundary changed');
 const block=s.slice(start,end);
 if(!block.includes('this.demoSourceEl')||!block.endsWith('});')||block.length>3000)throw Error('unexpected callback');
 return block;
}
const old=extract(before,false),next=extract(after,true);
execFileSync(process.execPath,['devlab/phase2/build-course-fixture.mjs',dest],{stdio:'inherit'});
await appendFile(path.join(dest,'main.js'),'\nmodule.exports.prototype.makeBaselinePaint = function(){\n'+old+'\nreturn editor.onChange;};\nmodule.exports.prototype.makeCandidatePaint = function(){\n'+next+'\nreturn editor.onChange;};\n');
console.log(JSON.stringify({synthetic:true,baseline,callback_sha256:[old,next].map(x=>createHash('sha256').update(x).digest('hex'))}));
