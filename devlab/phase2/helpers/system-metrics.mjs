// Synthetic lab only. Metrics describe the renderer/process, not a plugin's exclusive cost.
import os from 'node:os';
export function hostConditions(){
  const cpus=os.cpus();
  return {platform:process.platform,arch:process.arch,os_release:os.release(),
    cpu_model:cpus[0]?.model??null,logical_cpus:cpus.length||null,
    available_parallelism:os.availableParallelism(),ram_bytes:os.totalmem(),
    machine_class:process.env.DEVLAB_MACHINE_CLASS||null,runner_class:process.env.RUNNER_ENVIRONMENT||null};
}
export function deltaCounter(a,b){return Number.isFinite(a)&&Number.isFinite(b)&&a>=0&&b>=a?b-a:null;}
export function rendererDelta(a,b){
  const elapsed=deltaCounter(a?.time_ms,b?.time_ms);
  const user=deltaCounter(a?.cpu?.user,b?.cpu?.user),system=deltaCounter(a?.cpu?.system,b?.cpu?.system);
  return {elapsed_ms:elapsed,cpu_time_us:user===null||system===null?null:user+system,
    cpu_percent_one_core:elapsed>0&&user!==null&&system!==null?(user+system)/(elapsed*10):null,
    rss_start_bytes:a?.memory?.rss??null,rss_end_bytes:b?.memory?.rss??null,
    heap_start_bytes:a?.memory?.heapUsed??null,heap_end_bytes:b?.memory?.heapUsed??null,
    disk_read_bytes:deltaCounter(a?.io?.read_bytes,b?.io?.read_bytes),
    disk_write_bytes:deltaCounter(a?.io?.write_bytes,b?.io?.write_bytes),
    disk_io_latency_ms:null,battery_impact:null};
}
export async function sampleRenderer(browser){
  return browser.execute(()=>{
    const out={time_ms:performance.now(),cpu:null,memory:null,io:null};
    try{if(typeof process!=='undefined'&&process.type==='renderer'){
      out.cpu=process.cpuUsage?.()??null;out.memory=process.memoryUsage?.()??null;
      // Linux physical I/O counters for this PID only. Unsupported/denied is null.
      if(process.platform==='linux'&&typeof require==='function'){
        const s=require('node:fs').readFileSync('/proc/self/io','utf8');
        const fields=Object.fromEntries(s.trim().split('\n').map(l=>{const [k,v]=l.split(':');return [k,Number(v)];}));
        out.io={read_bytes:fields.read_bytes,write_bytes:fields.write_bytes};
      }
    }}catch{}
    return out;
  });
}
