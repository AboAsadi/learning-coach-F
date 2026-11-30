import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import path from 'node:path';
if(process.env.DEVLAB_ISOLATED!=='1')throw Error('Requires isolated synthetic runner');
const root=process.env.DEVLAB_ROOT;
if(!existsSync(path.join(root,'.devlab-reports','crash','termination.json')))throw Error('Crash termination evidence missing');
const r=spawnSync('xvfb-run',['-a','-s','-screen 0 1440x1000x24','npm','run','test:e2e'],{cwd:path.join(root,'.devlab-harness'),stdio:'inherit',timeout:150000,env:{...process.env,DEVLAB_CONFIG_FILE:'.devlab-crash/after.json'}});
if(r.error||r.status!==0)throw Error('Recovery desktop session failed');
if(!existsSync(path.join(root,'.devlab-reports','crash','recovery.json')))throw Error('Recovery evidence missing');
