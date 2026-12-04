const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const code=fs.readFileSync(path.join(root,'src/scm-integration.cjs'),'utf8');
function load(){const module={exports:{}};vm.runInNewContext(code,{module,require:n=>n==='obsidian'?{normalizePath:s=>s,Notice:class{},Setting:class{}}:require(n),console});return module.exports;}
test('migration preserves course and recorder data and does not delete the old file',async()=>{
 const api=load(),data={courses:{markdown:{completed:['one']}},telemetry:{example:'preserve'}};
 const writes=[];const host={data,app:{vault:{configDir:'.obsidian',adapter:{exists:async()=>true,read:async()=>JSON.stringify({repo:'project',repos:['project','../outside'],allowForcePush:true})}}},saveQueued:async v=>writes.push(JSON.parse(JSON.stringify(v)))};
 const s=await api.loadScmSettings(host);assert.equal(s.repo,'project');assert.equal(s.repos.length,1);assert.equal(s.allowForcePush,false);
 await api.saveScmSettings(host,{...s,repo:'.'});
 assert.equal(writes.length,2);assert.equal(writes[1].courses.markdown.completed[0],'one');assert.equal(writes[1].telemetry.example,'preserve');
});
test('existing settings win over legacy migration',async()=>{
 const api=load();const host={data:{scm:{repo:'current'}},app:{vault:{adapter:{exists:async()=>{throw Error('must not read legacy');}}}}};
 assert.equal((await api.loadScmSettings(host)).repo,'current');
});
test('embedded source is a service, not another Plugin instance',async()=>{
 const {embedScm}=await import('../scm/embedded-transform.mjs');const text=embedScm(fs.readFileSync(path.join(root,'scm/src/main.cjs'),'utf8'));new vm.Script(text);
 assert.ok(text.includes('this.host.registerView'));assert.ok(!text.includes('class SCMPlugin extends Plugin'));assert.ok(text.includes('this.settingsTab=tab'));
});
test('standalone conflict is detected',()=>{assert.equal(load().legacyEnabled({app:{plugins:{enabledPlugins:new Set(['helli-source-control'])}}}),true);});
