// Lazy standalone Monaco integration. No network resources or language workers.
let monaco,environment,previous,workerUrl;const workers=new Set();
function getMonaco(){
 if(monaco)return monaco;
 previous=globalThis.MonacoEnvironment;
 if(previous)throw Error('Another plugin already owns MonacoEnvironment; use the built-in patch editor.');
 const source=require('hsc:editor-worker').source;
 workerUrl=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
 environment={getWorker(){const w=new Worker(workerUrl);workers.add(w);return w;}};
 globalThis.MonacoEnvironment=environment;
 try{monaco=require('monaco-editor/esm/vs/editor/editor.api.js');return monaco;}
 catch(e){shutdown();throw e;}
}
function theme(){return document.body.classList.contains('theme-dark')?'vs-dark':'vs';}
function language(file){return ({js:'javascript',ts:'typescript',py:'python',json:'json',md:'markdown',css:'css',html:'html',yml:'yaml',yaml:'yaml',sh:'shell'})[file.split('.').at(-1)?.toLowerCase()]||'plaintext';}
function diff(host,snapshot){
 const m=getMonaco();m.editor.setTheme(theme());const models=[m.editor.createModel(snapshot.before,language(snapshot.file)),m.editor.createModel(snapshot.after,language(snapshot.file))];
 const editor=m.editor.createDiffEditor(host,{readOnly:true,originalEditable:false,automaticLayout:true,renderSideBySide:true,useInlineViewWhenSpaceIsLimited:false,renderSideBySideInlineBreakpoint:0,enableSplitViewResizing:true,minimap:{enabled:false},scrollBeyondLastLine:false,renderOverviewRuler:true,ignoreTrimWhitespace:false});
 editor.setModel({original:models[0],modified:models[1]});
 return {setSideBySide(value){editor.updateOptions({renderSideBySide:value});},dispose(){editor.dispose();for(const model of models)model.dispose();}};
}
function result(host,file,value,onChange){
 const m=getMonaco();m.editor.setTheme(theme());const model=m.editor.createModel(value,language(file));
 const editor=m.editor.create(host,{model,automaticLayout:true,minimap:{enabled:false},scrollBeyondLastLine:false});const sub=model.onDidChangeContent(()=>onChange(model.getValue()));
 return {revealOffset(offset){const p=model.getPositionAt(offset);editor.revealPositionInCenter(p);editor.setPosition(p);editor.focus();},setValue(v){if(model.getValue()!==v)model.setValue(v);},dispose(){sub.dispose();editor.dispose();model.dispose();}};
}
function inputs(host,snapshot){
 const m=getMonaco();m.editor.setTheme(theme());const models=[],editors=[],subscriptions=[];let syncing=false;
 for(const [label,value] of [['Base',snapshot.base],['Current / Ours',snapshot.ours],['Incoming / Theirs',snapshot.theirs]]){
  const pane=host.createDiv({cls:'hsc-monaco-input-pane'});pane.createDiv({cls:'hsc-group-title',text:label});const slot=pane.createDiv({cls:'hsc-monaco-input-slot'});const model=m.editor.createModel(value??'(No file on this side)',language(snapshot.file));models.push(model);
  const editor=m.editor.create(slot,{model,readOnly:true,automaticLayout:true,minimap:{enabled:false},scrollBeyondLastLine:false});editors.push(editor);
 }
 for(const editor of editors)subscriptions.push(editor.onDidScrollChange(e=>{if(syncing||!e.scrollTopChanged)return;syncing=true;try{const max=Math.max(1,editor.getScrollHeight()-editor.getLayoutInfo().height),fraction=e.scrollTop/max;for(const other of editors)if(other!==editor)other.setScrollTop(Math.max(0,other.getScrollHeight()-other.getLayoutInfo().height)*fraction);}finally{syncing=false;}}));
 return {dispose(){for(const s of subscriptions)s.dispose();for(const e of editors)e.dispose();for(const m of models)m.dispose();}};
}
function updateTheme(){if(monaco)monaco.editor.setTheme(theme());}
function shutdown(){for(const w of workers)w.terminate();workers.clear();if(workerUrl)URL.revokeObjectURL(workerUrl);workerUrl=undefined;if(globalThis.MonacoEnvironment===environment){if(previous===undefined)delete globalThis.MonacoEnvironment;else globalThis.MonacoEnvironment=previous;}monaco=undefined;environment=undefined;}
module.exports={diff,result,inputs,shutdown,updateTheme};
