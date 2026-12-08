// Explicit synthetic workloads only. Never attach to a user's live Obsidian.
// CPU, heap sampling and trace are separate passes to reduce observer interference.
import {Session} from 'node:inspector';
import {performance, PerformanceObserver, monitorEventLoopDelay} from 'node:perf_hooks';
import {writeFile} from 'node:fs/promises';
import {writeHeapSnapshot} from 'node:v8';
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const clean=v=>String(v||'(anonymous)').replace(/[^a-zA-Z0-9_$ .<>():/-]/g,'?').slice(0,100);
function label(frame={}){
  const u=String(frame.url||'').replaceAll('\\','/');
  // Strip directories, queries and fragments. No input text or absolute paths.
  const source=u.startsWith('node:')?'node:'+u.split('/').at(-1).split(/[?#]/)[0].replace(/^node:/,''):u?u.split('/').at(-1).split(/[?#]/)[0]:'runtime';
  return clean(source)+':'+clean(frame.functionName)+'@'+(Number.isInteger(frame.lineNumber)?frame.lineNumber+1:0);
}
export function summarizeCpu(profile){
  const nodes=new Map((profile.nodes||[]).map(n=>[n.id,n])),parents=new Map();
  for(const n of nodes.values())for(const id of n.children||[])parents.set(id,n.id);
  const stacks=new Map(),self=new Map();let total=0,idle=0,unattributed=0;
  if(!Array.isArray(profile.samples)||profile.samples.length!==profile.timeDeltas?.length)throw Error('CPU profile has no aligned samples');
  for(let i=0;i<profile.samples.length;i++){
    const weight=profile.timeDeltas[i],id=profile.samples[i],node=nodes.get(id);
    if(!finite(weight))throw Error('invalid sample duration');
    total+=weight;if(!node){unattributed+=weight;continue;}
    if(node.callFrame?.functionName==='(idle)')idle+=weight;
    const chain=[];let cur=id;const seen=new Set();
    while(nodes.has(cur)&&!seen.has(cur)&&chain.length<256){seen.add(cur);chain.push(label(nodes.get(cur).callFrame));cur=parents.get(cur);}
    const stack=chain.reverse().join(';'),leaf=label(node.callFrame);
    stacks.set(stack,(stacks.get(stack)||0)+weight);self.set(leaf,(self.get(leaf)||0)+weight);
  }
  const sorted=m=>[...m].sort((a,b)=>b[1]-a[1]);
  return {sample_count:profile.samples.length,sampled_interval_us:total,idle_sampled_us:idle,unattributed_sampled_us:unattributed,
    top_self:sorted(self).slice(0,40).map(([function_label,sampled_us])=>({function_label,sampled_us})),
    folded:sorted(stacks).map(([stack,sampled_us])=>({stack,sampled_us}))};
}
export function summarizeAlloc(profile){
  const byFrame=new Map();let total=0;const todo=[profile.head].filter(Boolean);
  while(todo.length){const n=todo.pop();const size=finite(n.selfSize)?n.selfSize:0;const k=label(n.callFrame);byFrame.set(k,(byFrame.get(k)||0)+size);total+=size;for(const child of n.children||[])todo.push(child);}
  return {sampled_bytes:total,top_frames:[...byFrame].sort((a,b)=>b[1]-a[1]).slice(0,40).map(([function_label,sampled_bytes])=>({function_label,sampled_bytes})),scope:'sampled allocations retained at sampling stop; not total allocation or leak proof'};
}
const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function flameSvg(folded){
  const root={name:'all sampled intervals',weight:0,children:new Map()};let depth=0;
  for(const {stack,sampled_us:w} of folded){if(!finite(w)||w===0)continue;let n=root;n.weight+=w;const frames=stack.split(';');depth=Math.max(depth,frames.length);for(const name of frames){if(!n.children.has(name))n.children.set(name,{name,weight:0,children:new Map()});n=n.children.get(name);n.weight+=w;}}
  const width=1200,height=70+(depth+1)*20,parts=[];
  function draw(n,x,w,level){
    const y=height-25-level*20;const color='hsl('+((level*47+28)%70)+',72%,72%)';
    if(w>=0.5){parts.push('<g><title>'+xml(n.name)+' — '+n.weight.toFixed(0)+' µs sampled</title><rect x="'+x.toFixed(2)+'" y="'+y+'" width="'+w.toFixed(2)+'" height="19" fill="'+color+'" stroke="#fff"/>');if(w>50)parts.push('<text x="'+(x+3).toFixed(2)+'" y="'+(y+13)+'">'+xml(n.name.slice(0,Math.floor(w/7)))+'</text>');parts.push('</g>');}
    let offset=x;for(const child of n.children.values()){const cw=n.weight?w*child.weight/n.weight:0;if(cw>=0.5)draw(child,offset,cw,level+1);offset+=cw;}
  }
  if(root.weight)draw(root,0,width,0);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'" font-family="monospace" font-size="11"><rect width="100%" height="100%" fill="white"/><text x="12" y="20" font-size="15">Synthetic CPU profile — sampled intervals (not exact CPU time)</text>'+parts.join('')+'</svg>';
}
function procSample(){return {cpu:process.cpuUsage(),mem:process.memoryUsage(),usage:process.resourceUsage()};}
function procDelta(a,b){
  return {cpu_us:b.cpu.user-a.cpu.user+b.cpu.system-a.cpu.system,rss_start_bytes:a.mem.rss,rss_end_bytes:b.mem.rss,heap_start_bytes:a.mem.heapUsed,heap_end_bytes:b.mem.heapUsed,max_rss_kib:b.usage.maxRSS,fs_read_operations:b.usage.fsRead-a.usage.fsRead,fs_write_operations:b.usage.fsWrite-a.usage.fsWrite};
}
const tick=()=>new Promise(r=>setImmediate(r));
export async function profileWorkload(work,{mode='plain',heapSnapshotPath=null}={}){
  if(!['plain','cpu','allocation','trace','heap-snapshot'].includes(mode))throw Error('invalid mode');
  if(mode==='heap-snapshot'&&!heapSnapshotPath)throw Error('local snapshot destination required');
  let session,post,observer,hist,started=false;const gc=[];
  try{
    if(mode==='cpu'||mode==='allocation'){
      session=new Session();session.connect();post=(method,params={})=>new Promise((resolve,reject)=>session.post(method,params,(err,res)=>err?reject(err):resolve(res)));
      if(mode==='cpu'){await post('Profiler.enable');await post('Profiler.setSamplingInterval',{interval:1000});await post('Profiler.start');}
      else{await post('HeapProfiler.enable');await post('HeapProfiler.startSampling',{samplingInterval:32768});}
      started=true;
    }
    if(mode==='trace'){
      hist=monitorEventLoopDelay({resolution:10});hist.enable();
      observer=new PerformanceObserver(list=>{for(const e of list.getEntries())if(gc.length<10000)gc.push(e.duration);});observer.observe({entryTypes:['gc']});
      await new Promise(r=>setTimeout(r,20));
    }
    const before=procSample(),start=performance.now();
    const result=await work();const elapsed=performance.now()-start,after=procSample();
    if(mode==='trace'){await tick();await new Promise(r=>setTimeout(r,20));}
    const report={mode,wall_ms:elapsed,resources:procDelta(before,after),result};
    if(mode==='cpu'){const {profile}=await post('Profiler.stop');started=false;report.cpu=summarizeCpu(profile);}
    if(mode==='allocation'){const {profile}=await post('HeapProfiler.stopSampling');started=false;report.allocation=summarizeAlloc(profile);}
    if(mode==='trace'){
      const ms=n=>finite(n)&&n<Number.MAX_SAFE_INTEGER?n/1e6:null;
      report.trace={event_loop_delay:{count:hist.count,p95_ms:hist.count?ms(hist.percentile(95)):null,p99_ms:hist.count?ms(hist.percentile(99)):null,max_ms:hist.count?ms(hist.max):null},gc_count:gc.length,gc_total_ms:gc.reduce((a,b)=>a+b,0),gc_sample_cap_reached:gc.length>=10000,scope:'Node event-loop delay and GC; not Electron paint or Chromium trace'};
    }
    if(mode==='heap-snapshot'){writeHeapSnapshot(heapSnapshotPath);report.heap_snapshot_written=true;}
    return report;
  }finally{
    if(started&&post)try{await post(mode==='cpu'?'Profiler.stop':'HeapProfiler.stopSampling');}catch{}
    session?.disconnect();observer?.disconnect();hist?.disable();
  }
}
export async function writeProfileReports(dir,name,reports){
  if(!/^[a-z0-9-]{1,60}$/.test(name))throw Error('invalid workload ID');
  for(const [i,report] of reports.entries()){
    if(report.cpu)await writeFile(dir+'/'+name+'-'+i+'.svg',flameSvg(report.cpu.folded),{flag:'wx'});
  }
  await writeFile(dir+'/'+name+'.json',JSON.stringify({schema_version:'1.0.0',synthetic:true,workload:name,reports},null,2)+'\n',{flag:'wx'});
}
