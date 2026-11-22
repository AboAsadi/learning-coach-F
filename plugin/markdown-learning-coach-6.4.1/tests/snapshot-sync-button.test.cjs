'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function setup({running=true,busy=false,state='ok',tickError=null}={}) {
  const messages=[];
  const settings=[];
  let ticks=0;
  class Notice {
    constructor(message) { messages.push(String(message)); }
  }
  class Setting {
    constructor() { this.label=''; this.button=null; settings.push(this); }
    setName(name){this.label=name;return this;}
    setDesc(){return this;}
    addButton(callback){
      const button={
        disabled:false,text:'',
        setButtonText(value){this.text=value;return this;},
        setDisabled(value){this.disabled=value;return this;},
        onClick(fn){this.click=fn;return this;},
      };
      this.button=button;
      callback(button);
      return this;
    }
  }
  const app={};
  const status={state,lastError:null,lastUploadedAt:'2026-11-22T12:00:00Z'};
  const backup={
    running,busy,
    async tick(){
      ticks++;
      if(tickError) throw tickError;
      status.state='ok';
    },
  };
  const source=fs.readFileSync(path.join(__dirname,'../src/96-snapshot-ui.js'),'utf8');
  const context={
    Modal:class Modal{},Setting,Notice,
    TeamSnapshotAuto:{TeamSnapshotAutoSync:class {}},
    VaultSnapshotCore:{},SnapshotUploader:{},
    console:{error(){}},
  };
  const Manager=vm.runInNewContext(source+'\nVaultSnapshotManager',context);
  const manager=Object.create(Manager.prototype);
  manager.plugin={app};
  manager.autoBackup=backup;
  manager.autoState=status;
  const root={
    createEl(_tag, options={}) {
      return {text:options.text||'',setText(text){this.text=String(text)}};
    }
  };
  manager.renderSettings(root);
  const row=settings.find(x=>x.label==='تلاش مجدد فوری');
  assert.ok(row?.button?.click);
  return {row,settings,messages,manager,backup,get ticks(){return ticks;}};
}

test('manual sync reports stopped state instead of returning silently',async()=>{
  const s=setup({running:false});
  await s.row.button.click();
  assert.equal(s.ticks,0);
  assert.ok(s.messages.some(x=>x.includes('آماده نیست')));
  assert.equal(s.row.button.disabled,false);
});

test('manual sync reports already-running tick',async()=>{
  const s=setup({busy:true});
  await s.row.button.click();
  assert.equal(s.ticks,0);
  assert.ok(s.messages.some(x=>x.includes('در حال اجراست')));
});

test('manual sync waits for completion and reports last receipt without claiming a new upload',async()=>{
  const s=setup();
  await s.row.button.click();
  assert.equal(s.ticks,1);
  assert.ok(s.messages.some(x=>x.includes('آغاز شد')));
  assert.ok(s.messages.some(x=>x.includes('نتیجه بررسی Snapshot:')));
  assert.ok(s.messages.some(x=>x.includes('آخرین رسید تأییدشده')));
  assert.equal(s.row.button.text,'همگام‌سازی اکنون');
  assert.equal(s.row.button.disabled,false);
});

test('manual sync does not leave button disabled after unexpected failure',async()=>{
  const s=setup({tickError:new Error('synthetic')});
  await s.row.button.click();
  assert.equal(s.ticks,1);
  assert.ok(s.messages.some(x=>x.includes('با خطا مواجه شد')));
  assert.equal(s.row.button.disabled,false);
});
