import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {VAULT_COUNTS,generateVault,verifyVault} from '../vault-fixtures.mjs';
import {runScenario} from '../scenario-runner.mjs';
const root=()=>mkdtemp(path.join(tmpdir(),'phase6-test-'));
test('all five vault sizes are registered',async()=>{
 assert.deepEqual(VAULT_COUNTS,[100,1000,5000,20000,50000]);
 const profiles=JSON.parse(await readFile(new URL('../profiles.json',import.meta.url),'utf8'));
 assert.deepEqual(profiles.vaultProfiles.map(x=>x.notes),VAULT_COUNTS);
});
test('vault generator creates a fresh exact synthetic vault with valid links',async()=>{
 const base=await root(),dir=path.join(base,'vault');
 try{
  const created=await generateVault(dir,100);assert.equal(created.notes,100);assert.equal(created.links,495);
  const verified=await verifyVault(dir,100);assert.equal(verified.verified,true);assert.equal(verified.notes,100);assert.equal(verified.links,495);
  await assert.rejects(generateVault(dir,100));
  await assert.rejects(generateVault(path.join(base,'invalid'),101),/invalid_vault_count/);
 }finally{await rm(base,{recursive:true,force:true});}
});
for(const scenario of ['idle','normal-usage','heavy-usage','cpu-contention','memory-pressure','slow-disk','low-disk-space','background-plugins']){
 test('scenario: '+scenario,async()=>{
  const result=await runScenario(scenario,{memoryMiB:32,latencyMs:1});
  assert.equal(result.synthetic,true);assert.equal(result.scenario,scenario);
 });
}
test('sleep resume process simulation on POSIX', {skip:process.platform==='win32'},async()=>{
 const result=await runScenario('sleep-resume');assert.equal(result.result.processResumed,true);assert.equal(result.result.wholeSystemSleep,false);
});
test('unexpected shutdown recovery from synthetic journal', {skip:process.platform==='win32'},async()=>{
 const result=await runScenario('unexpected-shutdown');assert.equal(result.result.recoveredLastSequence,5);assert.equal(result.result.hostShutdown,false);
});
test('offline scenario requires explicit isolated network container',async()=>{
 await assert.rejects(runScenario('offline'),/offline_test_requires_network_isolated_container/);
});
