// Partial patch construction for an ordinary tracked text file. Selection
// indices are zero-based lines in the ORIGINAL hunk, excluding its header.
function selectedPatch(parts,index,selection,reverse=false){
 const h=parts?.hunks[index];if(!h)throw Error('Missing hunk');
 const lines=h.split('\n');if(lines.at(-1)==='')lines.pop();
 const header=lines.shift(),m=/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(header);
 if(!m||lines.some(l=>![' ','+','-'].includes(l[0])))throw Error('Unsupported hunk (including missing final newline); use whole-hunk staging');
 const chosen=new Set(selection);
 if(!chosen.size||[...chosen].some(i=>!Number.isInteger(i)||i<0||i>=lines.length||!['+','-'].includes(lines[i][0])))throw Error('Select changed lines');
 const out=[];
 for(let i=0;i<lines.length;i++){
  const l=lines[i],prefix=reverse?(l[0]==='+'?'-':l[0]==='-'?'+':l[0]):l[0];
  if(prefix===' ')out.push(l);
  else if(chosen.has(i))out.push(prefix+l.slice(1));
  else if(prefix==='-')out.push(' '+l.slice(1));
 }
 const oldCount=out.filter(l=>l[0]!=='+').length,newCount=out.filter(l=>l[0]!=='-').length;
 const oldStart=Number(reverse?m[3]:m[1]);
 const newStart=oldStart+(oldCount===0?1:0)-(newCount===0?1:0);
 const fileHeader=parts.header.replace(/^index .*[\r]?\n/gm,'');
 return fileHeader+'@@ -'+oldStart+','+oldCount+' +'+newStart+','+newCount+' @@\n'+out.join('\n')+'\n';
}
function parseWorktrees(raw){
 const result=[];let current=null;for(const field of raw.split('\0')){if(!field){if(current){result.push(current);current=null;}continue;}const i=field.indexOf(' '),key=i<0?field:field.slice(0,i),value=i<0?true:field.slice(i+1);if(key==='worktree'){if(current)result.push(current);current={path:value};}else if(current)current[key]=value;}if(current)result.push(current);return result;
}
function parseSubmodules(raw){return raw.split(/\r?\n/).filter(Boolean).map(l=>({state:l[0],hash:l.slice(1,41),description:l.slice(42)}));}
// Parse conventional Git conflict markers; keep all unaffected text verbatim.
function conflictBlocks(input){
 const lines=input.match(/[^\n]*\n|[^\n]+$/g)||[],parts=[];
 const marker=(line,mark)=>{const prefix=mark==='\\|'?'|||||||':mark.repeat(7);const trimmed=line.replace(/\r?\n$/,'');return trimmed===prefix||trimmed.startsWith(prefix+' ')||trimmed.startsWith(prefix+'\t');};
 for(let i=0;i<lines.length;i++){
  if(!marker(lines[i],'<')){parts.push({text:lines[i]});continue;}
  const start=i,ours=[],base=[],theirs=[];let hasBase=false;
  while(++i<lines.length&&!marker(lines[i],'=')&&!marker(lines[i],'\\|')){if(marker(lines[i],'<'))return null;ours.push(lines[i]);}
  if(i>=lines.length)return null;
  if(marker(lines[i],'\\|')){hasBase=true;while(++i<lines.length&&!marker(lines[i],'='))base.push(lines[i]);}
  if(i>=lines.length)return null;
  while(++i<lines.length&&!marker(lines[i],'>')){if(marker(lines[i],'<'))return null;theirs.push(lines[i]);}
  if(i>=lines.length)return null;
  parts.push({original:lines.slice(start,i+1).join(''),ours:ours.join(''),theirs:theirs.join(''),base:hasBase?base.join(''):null});
 }
 return parts;
}
function renderResolution(parts,choices){
 let i=0;return parts.map(p=>{if('text' in p)return p.text;const c=choices[i++];if(c==='both')return p.ours+p.theirs;if(['ours','theirs','base'].includes(c)&&p[c]!==null)return p[c];return p.original;}).join('');
}
function diffRows(patch){
 let old=null,next=null,hunk=-1,index=0;return patch.split('\n').map(line=>{
  if(line.startsWith('diff --git ')){old=null;next=null;return {kind:'header',line};}
  const m=/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
  if(m){old=Number(m[1]);next=Number(m[2]);index=0;return {kind:'hunk',line,hunk:++hunk};}
  if(old===null||next===null)return {kind:'header',line};
  const base={line,hunk,index:index++};
  if(line[0]==='-')return {...base,kind:'del',old:old++};
  if(line[0]==='+')return {...base,kind:'add',next:next++};
  if(line[0]===' ')return {...base,kind:'context',old:old++,next:next++};
  return {...base,kind:'meta'};
 });
}
module.exports={selectedPatch,parseWorktrees,parseSubmodules,conflictBlocks,renderResolution,diffRows};
