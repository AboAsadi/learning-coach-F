import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRuns} from '../scripts/compare-runs.mjs';
test('compares by scenario name and never treats missing tests as passing',()=>{
 const r=compareRuns({tests:{a:{passed:true,duration:20},b:{passed:false,duration:5}}},{tests:{a:{passed:false,duration:30},c:{passed:true,duration:2}}});
 assert.deepEqual(r.changes.map(x=>[x.title,x.change]),[['a','regression'],['b','missing'],['c','added']]);
 assert.equal(r.changes[0].durationDeltaMs,10);
 assert.equal(r.changes[1].durationDeltaMs,null);
});
