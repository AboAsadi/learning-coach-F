import {readFile,writeFile,appendFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
const [dir]=process.argv.slice(2);
const groups={baseline:[],candidate:[]};let identity,states,hashes;
for(let i=0;i<10;i++){
 const root=path.join(dir,'case-'+i);
 const src=JSON.parse(await readFile(path.join(root,'source.json'),'utf8'));
 const r=JSON.parse(await readFile(path.join(root,'course-hub-profile.json'),'utf8'));
 assert.equal(src.synthetic,true);assert.equal(r.synthetic,true);assert.ok(groups[src.variant]);assert.equal(r.plain.length,5);
 const sameSource={...src.source_sha256};delete sameSource['15-course-hub.js'];
 const key=JSON.stringify([r.appVersion,r.installerVersion,sameSource]);
 if(identity===undefined){identity=key;states=r.states;hashes={};}
 assert.equal(key,identity);assert.deepEqual(r.states,states);
 assert.ok(r.plain.every(p=>p.result.render_ms.count===30&&p.result.cards===6&&p.result.available===3));
 if(hashes[src.variant])assert.equal(hashes[src.variant],src.source_sha256['15-course-hub.js']);else hashes[src.variant]=src.source_sha256['15-course-hub.js'];
 groups[src.variant].push({open_view_ms:r.open_view_ms,render_p95_ms:r.plain.map(p=>p.result.render_ms.p95_ms),render_to_callback_p95_ms:r.plain.map(p=>p.result.render_to_callback_ms.p95_ms)});
}
assert.equal(groups.baseline.length,5);assert.equal(groups.candidate.length,5);assert.notEqual(hashes.baseline,hashes.candidate);
const median=values=>{const a=[...values].sort((a,b)=>a-b);return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2;};
const result={synthetic:true,scope:'course-only renderer, five independent fresh sessions per variant and five 30-render passes each; no whole-plugin claim',identical_dom_state:true,hashes,groups};
for(const [k,v] of Object.entries(groups)){
 result[k+'_median_pass_p95_ms']=median(v.flatMap(r=>r.render_p95_ms));
 result[k+'_median_session_p95_ms']=median(v.map(r=>median(r.render_p95_ms)));
 result[k+'_median_session_callback_p95_ms']=median(v.map(r=>median(r.render_to_callback_p95_ms)));
 result[k+'_median_open_view_ms']=median(v.map(r=>r.open_view_ms));
}
result.interpretation='Descriptive only; require improvement in relevant end-to-end metrics, no release gate pass implied.';
await writeFile(path.join(dir,'comparison.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log('DEVLAB_COURSE_CACHE_BENCH '+JSON.stringify(result));
if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,'## Course-only comparison\n\n```json\n'+JSON.stringify(result,null,2)+'\n```\n');
