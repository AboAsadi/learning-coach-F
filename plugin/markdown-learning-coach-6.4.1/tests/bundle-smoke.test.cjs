'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const bundle = fs.readFileSync(__dirname + '/../main.js','utf8');

function desktop() {
  const local = new Map(), buttons = new Map(), hooks = new Set(), timers = new Set();
  const storage = {
    getItem:k => local.get(k) ?? null, setItem:(k,v) => local.set(k,v), removeItem:k => local.delete(k)
  };
  let prompts = 0;
  class Plugin {
    loadData(){ return {telemetry:{enabled:true},study:{choice:'yes'},courses:{}}; }
    addCommand(){} registerView(){} addSettingTab(t){ this.tab = t; } addRibbonIcon(){} registerDomEvent(){}
  }
  class Modal {
    constructor(){
      this.titleEl = {setText(){}};
      this.contentEl = {empty(){},setAttribute(){},createEl(){}};
    }
    open(){ prompts++; this.onOpen(); }
    close(){ this.onClose(); }
  }
  class Setting {
    addButton(fn) {
      let label;
      fn({setButtonText(s){label=s;return this;},onClick(f){buttons.set(label,f);}});
      return this;
    }
  }
  const obs = {Plugin,Modal,Setting,ItemView:class{},Component:class{},PluginSettingTab:class{},
    Notice:class {constructor(msg){throw Error(msg);}}};
  const source = {on(name,cb){ hooks.add(cb);return cb; }, offref(cb){hooks.delete(cb);} };
  const ctx = {module:{},window:{localStorage:storage},console,process,AbortController,Buffer,
    setInterval(fn){ timers.add(fn);return fn; },clearInterval(fn){ timers.delete(fn); },
    setTimeout,clearTimeout,require(id){
      if (id === 'obsidian') return obs;
      assert.ok(['node:crypto','node:os','node:perf_hooks'].includes(id), id);
      return require(id);
    }};
  vm.runInNewContext(bundle,ctx,{timeout:3000});
  async function launch(base) {
    const p = new ctx.module.exports();
    p.app = {vault:{...source,adapter:{getBasePath:()=>base}},
      workspace:{...source,detachLeavesOfType(){},onLayoutReady(fn){this.ready = fn;}}};
    await p.onload();
    assert.equal(hooks.size,0);
    await p.app.workspace.ready();
    return p;
  }
  return {launch,buttons,hooks,timers,prompts:()=>prompts};
}

test('runtime excludes legacy graph, raw recorder, unattended backups and enrollment', () => {
  assert.doesNotMatch(bundle,/captureGraphCheckpoint|IntegratedTelemetry|TeamSnapshotAuto|VaultSnapshotCore|EmbeddedSchoolResearchRecorder|metadataCache\.resolvedLinks|registerGlobalDomEvents|snapshotManager/);
});

for (const answer of ['موافقم','شرکت نمی‌کنم','dismiss']) {
  test('first-run decision survives reload and stays scoped to one Vault: '+answer,async()=>{
    const d = desktop();
    let p = await d.launch('A');
    assert.equal(d.prompts(),1);
    assert.equal(d.hooks.size + d.timers.size,0);
    if (answer==='dismiss') p.studyDialog.close(); else d.buttons.get(answer)();
    const yes = answer==='موافقم';
    assert.equal(p.study.active,yes);
    assert.equal(d.hooks.size,yes?6:0);
    p.onunload();
    assert.equal(d.hooks.size + d.timers.size,0);
    p = await d.launch('A');
    assert.equal(d.prompts(),1);
    assert.equal(p.study.active,yes);
    p.onunload();
    p = await d.launch('B');
    assert.equal(d.prompts(),2);
    assert.equal(p.study.active,false);
    p.onunload();
  });
}
