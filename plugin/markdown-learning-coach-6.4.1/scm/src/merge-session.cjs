const {conflictBlocks}=require('./advanced.cjs');
// Track the result ranges; edits crossing a block make it manually resolved.
// Conservative for disjoint edits: never replace manually edited text silently.
class MergeSession{
 constructor(value){this.value=value;this.blocks=[];let offset=0;
  for(const p of conflictBlocks(value)||[]){if('text' in p){offset+=p.text.length;continue;}this.blocks.push({...p,start:offset,end:offset+p.original.length,choice:'',dirty:false});offset+=p.original.length;}
 }
 edit(value){if(value===this.value)return;
  const old=this.value;let start=0;while(start<old.length&&start<value.length&&old[start]===value[start])start++;
  let end=old.length,newEnd=value.length;while(end>start&&newEnd>start&&old[end-1]===value[newEnd-1]){end--;newEnd--;}
  const delta=newEnd-end;
  for(const b of this.blocks){
   if(b.start===b.end&&b.start===start&&end===start){b.dirty=true;b.choice='manual';b.end+=delta;continue;}
   if(b.end<=start)continue;
   if(b.start>=end){b.start+=delta;b.end+=delta;continue;}
   b.dirty=true;b.choice='manual';b.start=Math.min(b.start,start);b.end=b.end<=end?newEnd:b.end+delta;
  }
  this.value=value;
 }
 choose(index,choice){
  const b=this.blocks[index];if(!b)throw Error('Missing conflict block');if(b.dirty)throw Error('This block was manually edited; keep your edits or reset all explicitly.');
  const value=choice==='both'?b.ours+b.theirs:choice===''?b.original:b[choice];
  if(typeof value!=='string'||!['','ours','theirs','both','base'].includes(choice))throw Error('Invalid resolution');
  const delta=value.length-(b.end-b.start);this.value=this.value.slice(0,b.start)+value+this.value.slice(b.end);b.end=b.start+value.length;b.choice=choice;
  for(let i=index+1;i<this.blocks.length;i++){this.blocks[i].start+=delta;this.blocks[i].end+=delta;}return this.value;
 }
 get unresolved(){return this.blocks.filter(b=>!b.choice).length;}
}
module.exports={MergeSession};
