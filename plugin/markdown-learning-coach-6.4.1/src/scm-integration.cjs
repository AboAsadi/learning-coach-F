'use strict';
// A single Obsidian Plugin owns all registrations. SCM is a plain service.
const path = require('node:path');
const {normalizePath, Notice, Setting} = require('obsidian');
function cleanSettings(input) {
  const x = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const rel = v => typeof v === 'string' && v.length <= 1024 && !path.isAbsolute(v) && !path.win32.isAbsolute(v) && !v.split(/[\\/]/).includes('..');
  return {
    git: typeof x.git === 'string' && x.git.trim() ? x.git.trim() : 'git',
    repo: x.repo === null ? null : rel(x.repo) ? x.repo : '.',
    repos: Array.isArray(x.repos) ? [...new Set(x.repos.filter(rel))].slice(0,20) : [],
    refreshMs: Math.max(3000,Math.min(60000,Number(x.refreshMs)||5000)),
    allowForcePush: x.allowForcePush === true, allowNoVerify: x.allowNoVerify === true
  };
}
async function loadScmSettings(host) {
  if (host.data.scm && typeof host.data.scm === 'object') return cleanSettings(host.data.scm);
  const adapter = host.app.vault.adapter;
  const legacy = normalizePath(host.app.vault.configDir + '/plugins/helli-source-control/data.json');
  let result = cleanSettings();
  if (await adapter.exists(legacy)) {
    result = cleanSettings(JSON.parse(await adapter.read(legacy)));
    // A migration must not delete legacy files or re-enable risky options.
    result.allowForcePush = false; result.allowNoVerify = false;
  }
  host.data.scm = result;
  await host.saveQueued(host.data);
  return result;
}
async function saveScmSettings(host, value) {
  host.data.scm = cleanSettings(value);
  await host.saveQueued(host.data);
}
function legacyEnabled(host) {
  return !!host.app.plugins?.enabledPlugins?.has('helli-source-control');
}
function renderScmSettings(host, container) {
  const area=container.createDiv({cls:'lc-scm-settings',attr:{dir:'ltr'}});
  area.createEl('h3',{text:'Git · Source Control'});
  if(!host.scm || host.scm.closed){
    area.createEl('p',{text:'Source Control is unavailable. Disable standalone Helli Source Control and reload Learning Coach.'});return;
  }
  area.createEl('p',{text:'Git is local until you explicitly run a remote operation. Ignore private Obsidian configuration and review every staged file before committing.'});
  host.scm.settingsTab.render(area);
  new Setting(area).setName('Open Source Control').addButton(b=>b.setButtonText('Open').onClick(()=>host.scm.open()));
}
function integrate(Coach, SCM, practice, privacy) {
  return class IntegratedLearningCoach extends Coach {
    registerView(type,creator) {
      if(type==='learning-coach-course-library'){
        const original=creator;
        creator=leaf=>{const view=original(leaf),render=view.render.bind(view);
          view.render=()=>{render();practice.renderPracticeCard(this,view.contentEl,SCM.Git);};
          return view;};
      }
      return super.registerView(type,creator);
    }
    addSettingTab(tab) {
      const original=tab.display.bind(tab);
      tab.display=()=>{original();renderScmSettings(this,tab.containerEl);};
      return super.addSettingTab(tab);
    }
    async onload() {
      await super.onload();
      if(this.unloading)return;
      if(legacyEnabled(this)){new Notice('Disable standalone Helli Source Control and reload Learning Coach to activate integrated Git.');return;}
      try{
        const settings=await loadScmSettings(this);
        if(this.unloading)return;
        SCM.Git.privacyGuard=privacy.createGuard(this);
        this.scm=new SCM(this,settings, value=>saveScmSettings(this,value));
        await this.scm.onload();
        this.addCommand({id:'open-git-practice',name:'کارگاه عملی Git در Obsidian',callback:()=>new practice.PracticeModal(this,SCM.Git).open()});
        this.refreshHub();
      }catch(error){
        try{this.scm?.onunload();}catch{}
        this.scm=null;
        console.error('[Learning Coach / SCM] Startup failed',error);
        new Notice('Git startup failed; the learning center remains available.');
      }
    }
    onunload(){
      try{this.scm?.onunload();}catch(error){console.error('[Learning Coach / SCM] Shutdown failed',error);}
      finally{SCM.Git.privacyGuard=undefined;super.onunload();}
    }
  };
}
module.exports={integrate,cleanSettings,loadScmSettings,saveScmSettings,legacyEnabled};
