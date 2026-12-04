/* Copyright (c) Microsoft Corporation. All rights reserved.
 * Adapted from Code-OSS GitStatusParser; see LICENSE.microsoft.txt and NOTICE.md.
 * Changes: complete-buffer NUL parsing, destination/source normalization and conflict grouping.
 */
const conflicts=new Set(['DD','AU','UD','UA','DU','AA','UU']);
function parseStatus(raw){
 const fields=raw.split('\0'), result=[];
 for(let i=0;i<fields.length;i++){
  const entry=fields[i];if(!entry)continue;
  if(entry.length<4||entry[2]!==' ')throw Error('Malformed Git status entry');
  const x=entry[0],y=entry[1],path=entry.slice(3);
  const rename=(x==='R'||y==='R'||x==='C'||y==='C')?fields[++i]:undefined;
  if(rename!==undefined&&!rename)throw Error('Malformed rename entry');
  if(x==='!'&&y==='!')continue;
  result.push({x,y,path,rename,conflict:conflicts.has(x+y),untracked:x==='?'&&y==='?'});
 }
 return result;
}
function groups(entries){
 return {conflicts:entries.filter(e=>e.conflict),staged:entries.filter(e=>!e.conflict&&!e.untracked&&e.x!==' '),changes:entries.filter(e=>!e.conflict&&(e.untracked||e.y!==' '))};
}
module.exports={parseStatus,groups};
