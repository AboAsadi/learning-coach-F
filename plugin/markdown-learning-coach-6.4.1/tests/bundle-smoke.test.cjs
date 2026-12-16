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
  let snapshotStarts = 0;
  class Plugin {
    loadData(){ return {telemetry:{},courses:{}}; }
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
      assert.ok([
        'node:crypto','node:os','node:perf_hooks','node:fs','node:fs/promises','node:path',
        'node:https','node:http','node:zlib','node:stream','node:stream/promises','node:net',
        'node:string_decoder'
      ].includes(id), id);
      return require(id);
    }};
  vm.runInNewContext(bundle,ctx,{timeout:3000});
  async function launch(base) {
    const p = new ctx.module.exports();
    p.manifest = {id:'markdown-learning-coach-v5',version:'6.5.0'};
    p.app = {vault:{...source,adapter:{getBasePath:()=>base}},
      workspace:{...source,detachLeavesOfType(){},onLayoutReady(fn){this.ready = fn;}}};
    await p.onload();
    assert.equal(hooks.size,0);
    p.snapshotManager = {
      async startAutomatic(){ snapshotStarts++; },
      stopAutomatic(){},
    };
    return p;
  }
  return {launch,buttons,hooks,timers,prompts:()=>prompts,snapshotStarts:()=>snapshotStarts};
}

test('runtime keeps verified snapshots but excludes legacy graph analysis and recorder', () => {
  assert.doesNotMatch(bundle,/captureGraphCheckpoint|IntegratedTelemetry|EmbeddedSchoolResearchRecorder|metadataCache\.resolvedLinks|registerGlobalDomEvents/);
  assert.match(bundle,/TeamSnapshotAutoSync/);
  assert.match(bundle,/VaultSnapshotCore/);
  assert.match(bundle,/X-Archive-SHA256/);
  assert.doesNotMatch(bundle,/StudyChoice|STUDY_DESCRIPTION|renderStudy|آیا در پژوهش آموزشی شرکت می‌کنی/);
});

test('study logging and snapshots start at workspace-ready without a consent prompt',async()=>{
  const d = desktop();
  let p = await d.launch('A');
  assert.equal(d.prompts(),0);
  assert.equal(d.hooks.size + d.timers.size,0);
  assert.equal(d.snapshotStarts(),0);
  await p.app.workspace.ready();
  assert.equal(p.study.active,true);
  assert.equal(d.hooks.size,6);
  assert.equal(d.timers.size,1);
  assert.equal(d.snapshotStarts(),1);
  const firstParticipant=p.study.state.id;
  p.onunload();
  assert.equal(d.hooks.size + d.timers.size,0);

  p = await d.launch('A');
  await p.app.workspace.ready();
  assert.equal(p.study.active,true);
  assert.equal(p.study.state.id,firstParticipant);
  assert.equal(d.prompts(),0);
  p.onunload();

  p = await d.launch('B');
  await p.app.workspace.ready();
  assert.equal(p.study.active,true);
  assert.notEqual(p.study.state.id,firstParticipant);
  assert.equal(d.snapshotStarts(),3);
  p.onunload();
});
