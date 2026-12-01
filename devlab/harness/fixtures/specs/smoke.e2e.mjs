import {browser,$,expect} from '@wdio/globals';
import {mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
describe('DevLab reference smoke test',()=>{
 it('launches Obsidian and executes the fixture plugin command',async()=>{
  await browser.executeObsidianCommand('devlab-smoke:ping');
  await expect($('.notice')).toHaveText(expect.stringContaining('DEVLAB_PONG'));
 });
 it('records resolved app and installer versions in the requested workspace',async()=>{
  const root=process.env.DEVLAB_ROOT;
  if(!root)throw Error('DEVLAB_ROOT required');
  const appVersion=await browser.getObsidianVersion();
  const installerVersion=await browser.getObsidianInstallerVersion();
  for(const version of [appVersion,installerVersion]){
   if(typeof version!=='string'||!/^\d+\.\d+\.\d+(?:[-.][a-zA-Z0-9.-]+)?$/.test(version))throw Error('Version API did not return a concrete version');
  }
  const report=path.join(root,'.devlab-reports');
  mkdirSync(report,{recursive:true});
  writeFileSync(path.join(report,'warm-versions.json'),JSON.stringify({appVersion,installerVersion},null,2));
 });
});
