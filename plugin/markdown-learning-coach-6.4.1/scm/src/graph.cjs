// Layout a bounded topological Git history into lanes. Parents outside the
// visible page are represented by dangling lanes, not fabricated commits.
function layoutGraph(commits){
 let lanes=[],colors=[],next=0;const rows=[];
 for(const commit of commits){
  let col=lanes.indexOf(commit.hash);
  if(col<0){col=lanes.length;lanes.push(commit.hash);colors.push(next++);}
  const before=lanes.slice(),beforeColors=colors.slice(),nodeColor=colors[col];
  lanes.splice(col,1);colors.splice(col,1);
  let at=col;
  for(let i=0;i<commit.parents.length;i++){
   const parent=commit.parents[i];if(lanes.includes(parent))continue;
   const pos=Math.min(at++,lanes.length);lanes.splice(pos,0,parent);colors.splice(pos,0,i===0?nodeColor:next++);
  }
  const lines=[];
  for(let i=0;i<before.length;i++){
   if(i===col)continue;
   const to=lanes.indexOf(before[i]);if(to>=0)lines.push({from:i,to,color:beforeColors[i],kind:'through'});
  }
  for(const p of commit.parents){const to=lanes.indexOf(p);if(to>=0)lines.push({from:col,to,color:colors[to],kind:'parent'});}
  rows.push({commit,col,color:nodeColor,lines,width:Math.max(before.length,lanes.length,1)});
 }
 return rows;
}
module.exports={layoutGraph};
