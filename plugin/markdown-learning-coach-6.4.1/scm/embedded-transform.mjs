// Explicit, fail-closed source adaptation. Keep upstream source unchanged.
export function replaceOnce(s,from,to){if(s.split(from).length!==2)throw new Error('SCM integration anchor changed: '+from.slice(0,100));return s.replace(from,to);}
export function embedScm(s){
  s=replaceOnce(s,'class SCMPlugin extends Plugin{',`class SCMPlugin{
 constructor(host,settings,save){this.host=host;this.app=host.app;this.initialSettings=settings;this.persistSettings=save;}
 loadData(){return Promise.resolve(this.initialSettings);}
 saveData(value){return this.persistSettings(value);}
 registerView(...a){return this.host.registerView(...a);}
 addRibbonIcon(...a){return this.host.addRibbonIcon(...a);}
 addCommand(...a){return this.host.addCommand(...a);}
 addStatusBarItem(...a){return this.host.addStatusBarItem(...a);}
 registerEvent(...a){return this.host.registerEvent(...a);}
 registerInterval(...a){return this.host.registerInterval(...a);}
 register(...a){return this.host.register(...a);}
 addSettingTab(tab){this.settingsTab=tab;}
 `);
  s=replaceOnce(s,'new Settings(this.app,this)','new Settings(this.app,this.host,this)');
  s=replaceOnce(s,'constructor(app,p){super(app,p);this.p=p;}display(){this.containerEl.empty();','constructor(app,host,p){super(app,host);this.p=p;}display(){this.containerEl.empty();this.render(this.containerEl);}render(container){');
  s=s.replaceAll('new Setting(this.containerEl)','new Setting(container)');
  s=replaceOnce(s,'this.app.workspace.getLeftLeaf(false)','this.app.workspace.getLeftLeaf(true)');
  s=replaceOnce(s,'module.exports=SCMPlugin;','SCMPlugin.Git=Git;module.exports=SCMPlugin;');
  s=replaceOnce(s,'if(this.closed||this.busy){new Notice(\'Git operation is already in progress.\');','if(this.closed||this.busy||this.host.updater?.busy){new Notice(\'Git or update operation is already in progress.\');');
  return s;
}
export function embedGit(s){
  s=replaceOnce(s,'  const started=Date.now();let code=0;', '  await Git.privacyGuard?.(this,args);\n  const started=Date.now();let code=0;');
  s=replaceOnce(s,' async applyPatch(patch,staged,cached=true){',' async applyPatch(patch,staged,cached=true){\n  await Git.privacyGuard?.(this,[\'apply\']);');
  return s;
}

