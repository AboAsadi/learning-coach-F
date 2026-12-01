import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSamples,html} from '../scripts/manual-dashboard.mjs';
test('local report accepts only bounded aggregate rows',()=>{
 const row={elapsedMs:1000,entries:6,added:1,removed:0,modified:2};
 const rows=parseSamples(JSON.stringify(row)+'\n');
 assert.equal(rows.length,1);
 assert.match(html(rows),/Changes per sample/);
 assert.match(html(rows),/Samples<strong>1/);
 assert.throws(()=>parseSamples(JSON.stringify({...row,path:'synthetic.md'})));
 assert.throws(()=>parseSamples(JSON.stringify({...row,added:-1})));
 assert.throws(()=>parseSamples(JSON.stringify(row)+'\n'+JSON.stringify({...row,elapsedMs:0})));
});
