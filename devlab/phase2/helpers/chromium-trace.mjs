// Disposable synthetic browser only. Never accepts arbitrary remote debugger URLs.
const allowedNames=new Set(['RunTask','FunctionCall','EvaluateScript','Layout','RecalculateStyles','UpdateLayoutTree','Paint','RasterTask','CompositeLayers','FireAnimationFrame','MinorGC','MajorGC','EventDispatch','TimerFire','ParseHTML']);
const finite=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const key=e=>e.pid+':'+e.tid;
const MAX_BYTES=32*1024*1024;
export function summarizeTrace(events){
 if(!Array.isArray(events))throw Error('trace event array missing');
 const main=new Set(events.filter(e=>e.ph==='M'&&e.name==='thread_name'&&e.args?.name==='CrRendererMain'&&Number.isInteger(e.pid)&&Number.isInteger(e.tid)).map(key));
 const groups=new Map();
 for(const e of events){
   if(e.ph!=='X'||!allowedNames.has(e.name)||!finite(e.dur))continue;
   const scope=main.has(key(e))?'renderer_main':'other_or_unidentified';
   const k=scope+':'+e.name;
   const v=groups.get(k)||{scope,name:e.name,count:0,total_us:0,max_us:0};
   v.count++;v.total_us+=e.dur;v.max_us=Math.max(v.max_us,e.dur);groups.set(k,v);
 }
 const rows=[...groups.values()].sort((a,b)=>a.scope.localeCompare(b.scope)||a.name.localeCompare(b.name));
 return {event_count:events.length,renderer_main_threads:main.size,rows,scope:'Browser-wide Chromium complete events; categories can overlap, sums are not additive or exclusive CPU time; renderer_main may include multiple renderers.'};
}
function debuggerUrl(address){
 if(typeof address!=='string'||! /^(?:127\.0\.0\.1|localhost):[0-9]{1,5}$/.test(address))return null;
 const u=new URL('http://'+address);const port=Number(u.port||80);
 return port>0&&port<=65535?u:null;
}
async function connect(browser){
 const base=debuggerUrl(browser.capabilities?.['goog:chromeOptions']?.debuggerAddress);
 if(!base)return null;
 let version;
 try{
   const res=await fetch(new URL('/json/version',base),{redirect:'error',signal:AbortSignal.timeout(5000)});
   if(!res.ok)return null;
   version=await res.json();
 }catch{return null;}
 let url;
 try{url=new URL(version.webSocketDebuggerUrl);}catch{return null;}
 if(url.protocol!=='ws:'||!['localhost','127.0.0.1'].includes(url.hostname)||Number(url.port||80)!==Number(base.port||80)||!url.pathname.startsWith('/devtools/browser/')||url.username||url.password||url.search||url.hash)return null;
 const ws=new WebSocket(url);
 try{await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('trace socket timeout')),5000);
   ws.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});
   ws.addEventListener('error',()=>{clearTimeout(timer);reject(Error('trace socket unavailable'));},{once:true});
 });}catch{try{ws.close();}catch{}return null;}
 let seq=0,closed=false;const pending=new Map(),events=new Map(),buffered=new Map();
 function rejectAll(){closed=true;for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('trace socket closed'));}pending.clear();for(const p of events.values()){clearTimeout(p.timer);p.reject(Error('trace socket closed'));}events.clear();}
 ws.addEventListener('close',rejectAll,{once:true});
 ws.addEventListener('error',rejectAll,{once:true});
 ws.addEventListener('message',ev=>{
   let m;try{m=JSON.parse(String(ev.data));}catch{return;}
   if(m.id!==undefined&&pending.has(m.id)){
     const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);
     if(m.error)p.reject(Error('CDP trace command failed'));else p.resolve(m.result||{});
   }else if(m.method==='Tracing.tracingComplete'){
     const p=events.get(m.method);if(p){events.delete(m.method);clearTimeout(p.timer);p.resolve(m.params||{});}else buffered.set(m.method,m.params||{});
   }
 });
 function call(method,params={}){
   if(closed)return Promise.reject(Error('trace socket closed'));
   const id=++seq;
   return new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>{pending.delete(id);reject(Error('trace command timeout'));},15000);
     pending.set(id,{resolve,reject,timer});
     try{ws.send(JSON.stringify({id,method,params}));}catch(e){clearTimeout(timer);pending.delete(id);reject(e);}
   });
 }
 function completion(){
   const method='Tracing.tracingComplete';if(buffered.has(method)){const v=buffered.get(method);buffered.delete(method);return Promise.resolve(v);}
   if(closed)return Promise.reject(Error('trace socket closed'));
   return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{events.delete(method);reject(Error('trace completion timeout'));},15000);events.set(method,{resolve,reject,timer});});
 }
 return {call,completion,close(){rejectAll();try{ws.close();}catch{}}};
}
async function readTrace(client,handle){
 const chunks=[];let total=0;
 try{
   while(true){
     const x=await client.call('IO.read',{handle,size:262144});
     const bytes=Buffer.from(x.data||'',x.base64Encoded?'base64':'utf8');total+=bytes.length;
     if(total>MAX_BYTES)throw Error('synthetic trace exceeds bounded memory limit');
     chunks.push(bytes);if(x.eof)break;
     if(!bytes.length)throw Error('trace stream made no progress');
   }
   const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));
   return summarizeTrace(Array.isArray(data)?data:data.traceEvents);
 }finally{await client.call('IO.close',{handle}).catch(()=>{});}
}
export async function traceRenderer(browser,work,{synthetic=false}={}){
 if(synthetic!==true)throw Error('synthetic trace authorization required');
 const client=await connect(browser);
 if(!client)return {status:'unavailable',reason:'local_debugger_unavailable',result:await work()};
 let started=false;
 try{
   try{await client.call('Tracing.start',{categories:'devtools.timeline,toplevel',options:'record-as-much-as-possible',transferMode:'ReturnAsStream'});started=true;}
   catch{return {status:'unavailable',reason:'trace_domain_unavailable',result:await work()};}
   const result=await work();
   await client.call('Tracing.end');started=false;
   const end=await client.completion();
   if(end.dataLossOccurred===true||typeof end.stream!=='string')throw Error('trace lost data or missing stream');
   const trace=await readTrace(client,end.stream);
   if(!trace.event_count||!trace.rows.length)throw Error('empty synthetic trace');
   return {status:'measured',trace,result};
 }finally{
   if(started)await client.call('Tracing.end').catch(()=>{});
   client.close();
 }
}
