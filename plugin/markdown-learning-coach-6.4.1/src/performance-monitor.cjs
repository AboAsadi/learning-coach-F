'use strict';
// Bounded local-only aggregates; never stores event contents, paths or identities.
const {performance}=require('node:perf_hooks');
const LABELS=Object.freeze(['flush','graph','file_checkpoint','workspace_checkpoint','codec','transport','bundle','snapshot_capture','snapshot_upload','snapshot_cleanup','background_wait']);
const PROFILES=Object.freeze({
  observe:Object.freeze({maxDelay:0,queueThreshold:1,lagThreshold:Infinity}),
  efficiency:Object.freeze({maxDelay:10000,queueThreshold:.30,lagThreshold:20}),
  balanced:Object.freeze({maxDelay:5000,queueThreshold:.50,lagThreshold:40}),
  performance:Object.freeze({maxDelay:1000,queueThreshold:.75,lagThreshold:80}),
});
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const round=n=>Math.round(n*100)/100;
class WindowStats {
  constructor(capacity=256){this.values=new Float64Array(capacity);this.pos=0;this.length=0;this.count=0;this.total=0;this.max=0;}
  add(n){if(!finite(n))return;this.values[this.pos]=n;this.pos=(this.pos+1)%this.values.length;this.length=Math.min(this.length+1,this.values.length);this.count++;this.total+=n;this.max=Math.max(this.max,n);}
  report(){const v=Array.from(this.values.subarray(0,this.length)).sort((a,b)=>a-b);const q=p=>v.length?round(v[Math.ceil(p*v.length)-1]):null;
    return {count:this.count,recent_samples:v.length,mean_ms:this.count?round(this.total/this.count):null,p50_ms:q(.5),p95_ms:q(.95),p99_ms:q(.99),max_ms:this.count?round(this.max):null};}
}
class PerformanceManager {
  constructor({clock=()=>performance.now(),sleep=ms=>new Promise(r=>setTimeout(r,ms)),queue=()=>null,processStats=process,profile='balanced'}={}){
    this.clock=clock;this.sleep=sleep;this.queue=queue;this.processStats=processStats;this.setProfile(profile);
    this.metrics=Object.fromEntries(LABELS.map(k=>[k,new WindowStats()]));this.active=Object.fromEntries(LABELS.map(k=>[k,0]));
    this.errors=Object.fromEntries(LABELS.map(k=>[k,0]));this.lag=new WindowStats();this.lastLag=null;this.timer=null;this.stopped=false;
    this.queuePeak=0;this.queueSamples=0;this.dropCount=0;this.deferrals=0;this.deadlines=0;this.processSample=null;this.startTime=this.clock();
  }
  setProfile(name){if(!Object.hasOwn(PROFILES,name))throw Error('unknown_performance_profile');this.profile=name;}
  readQueue(){try{const q=this.queue();if(!q||!finite(q.bytes)||!finite(q.limit)||q.limit<=0)return null;return Math.max(q.bytes/q.limit,finite(q.records)&&finite(q.recordLimit)&&q.recordLimit>0?q.records/q.recordLimit:0);}catch(_){return null;}}
  sampleQueue(){const q=this.readQueue();if(q!==null){this.queueSamples++;this.queuePeak=Math.max(this.queuePeak,q);}return q;}
  sampleProcess(now){try{
    const cpu=this.processStats.cpuUsage(),mem=this.processStats.memoryUsage(),prev=this.cpuBaseline;this.cpuBaseline={now,cpu};
    const delta=prev?now-prev.now:0,used=prev?(cpu.user+cpu.system-prev.cpu.user-prev.cpu.system):0;
    this.processSample={cpu_percent_one_core:delta>0&&used>=0?round(used/(delta*1000)*100):null,rss_bytes:finite(mem.rss)?mem.rss:null,heap_used_bytes:finite(mem.heapUsed)?mem.heapUsed:null};
  }catch(_){this.processSample=null;}}
  start(){if(this.timer)return;this.stopped=false;let last=this.clock(),lastProc=last;this.sampleProcess(last);
    this.timer=setInterval(()=>{const now=this.clock();this.lastLag=Math.max(0,now-last-1000);this.lag.add(this.lastLag);last=now;
      this.sampleQueue();if(now-lastProc>=5000){this.sampleProcess(now);lastProc=now;}},1000);this.timer.unref?.();}
  stop(){this.stopped=true;if(this.timer)clearInterval(this.timer);this.timer=null;}
  noteDrop(){this.dropCount++;}
  begin(name){if(!Object.hasOwn(this.metrics,name))throw Error('unknown_metric');const t=this.clock();this.active[name]++;let ended=false;
    return (failed=false)=>{if(ended)return;ended=true;this.active[name]--;this.metrics[name].add(Math.max(0,this.clock()-t));if(failed)this.errors[name]++;};}
  measure(name,fn){const done=this.begin(name);try{const result=fn();if(result&&typeof result.then==='function'){Promise.resolve(result).then(()=>done(),()=>done(true));return result;}done();return result;}catch(e){done(true);throw e;}}
  pressure(){const p=PROFILES[this.profile],q=this.sampleQueue();return this.active.flush>0||this.active.codec>0||this.active.transport>0||(q!==null&&q>=p.queueThreshold)||(this.lastLag!==null&&this.lastLag>=p.lagThreshold);}
  // Admission only for noncritical work, never locks or waits on capture/WAL.
  async waitForBackground({cancelled=()=>false}={}){
    const limit=PROFILES[this.profile].maxDelay,start=this.clock();if(this.stopped||cancelled()||!limit||!this.pressure())return 0;
    this.deferrals++;const done=this.begin('background_wait');try{
      for(let i=0;i<Math.ceil(limit/250)&&!this.stopped&&!cancelled()&&this.pressure();i++){
        const remain=limit-(this.clock()-start);if(remain<=0)break;await this.sleep(Math.min(250,remain));
      }
      const elapsed=Math.max(0,this.clock()-start);
      if(!this.stopped&&!cancelled()&&this.pressure())this.deadlines++;
      return elapsed;
    }finally{done();}
  }
  report(){return {schema_version:'1.0.0',scope:'local_plugin_lifetime; process metrics include other Obsidian work',profile:this.profile,
      uptime_ms:round(Math.max(0,this.clock()-this.startTime)),process:this.processSample,loop_timer_delay:this.lag.report(),
      buffer:{utilization:this.readQueue(),sampled_peak:this.queueSamples?this.queuePeak:null,samples:this.queueSamples,reported_drop_calls:this.dropCount},
      background:{deferrals:this.deferrals,deadlines_reached:this.deadlines},
      operations:Object.fromEntries(LABELS.map(k=>[k,{...this.metrics[k].report(),active:this.active[k],rejections:this.errors[k]}]))};}
}
module.exports={PerformanceManager,WindowStats,PROFILES,LABELS};
