import http from 'node:http';
import {performance} from 'node:perf_hooks';
// Generic, synthetic loopback fixture; does not implement any production protocol.
export async function startMock(steps){
 if(process.env.DEVLAB_ISOLATED!=='1')throw Error('Isolated lab required');
 if(!Array.isArray(steps)||!steps.length||steps.length>100)throw Error('Invalid scenario');
 for(const s of steps){
  if(!['GET','POST'].includes(s.method)||!/^\/[a-zA-Z0-9/_-]{0,80}$/.test(s.path)||
     !Number.isInteger(s.status)||s.status<200||s.status>599||
     !Number.isInteger(s.delayMs??0)||(s.delayMs??0)<0||(s.delayMs??0)>2000)throw Error('Invalid step');
 }
 let index=0;
 const events=[];
 const server=http.createServer((req,res)=>{
  const t=performance.now(),step=steps[index];
  // Never record headers, query strings, bodies, tokens or remote addresses.
  let size=0;
  req.on('data',b=>{size+=b.length;if(size>65536)req.destroy();});
  req.on('end',()=>{
   const matched=!!step&&req.method===step.method&&req.url===step.path;
   const status=matched?step.status:409;
   if(matched)index++;
   const timer=setTimeout(()=>{
    events.push({sequence:events.length+1,method:req.method==='GET'||req.method==='POST'?req.method:'other',route:matched?step.path:'unexpected',status,bytes:size,elapsedMs:Math.round(performance.now()-t)});
    res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});
    res.end(JSON.stringify({ok:status<300,synthetic:true}));
   },matched?(step.delayMs??0):0);
   res.on('close',()=>clearTimeout(timer));
  });
 });
 server.requestTimeout=5000;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 return {url:'http://127.0.0.1:'+server.address().port,events,complete:()=>index===steps.length,close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();})};
}
