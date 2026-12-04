import {browser,$,expect} from '@wdio/globals';
import path from 'node:path';
async function pluginState(){return browser.executeObsidian(({app})=>app.plugins.plugins['helli-source-control']?.state);}
async function waitState(fn){await browser.waitUntil(async()=>{const s=await pluginState();return !!s&&fn(s);},{timeout:20000});}
describe('Real Obsidian Git SCM',()=>{
 it('registers Git commands and initializes branch status before opening SCM',async()=>{
  await waitState(s=>!!s.branch);
  const cmds=await browser.executeObsidian(({app})=>Object.values(app.commands.commands).filter(c=>c.id.startsWith('helli-source-control:')).map(c=>({id:c.id,name:c.name})));
  expect(cmds.length).toBeGreaterThanOrEqual(70);expect(cmds.some(c=>c.id==='helli-source-control:checkout'&&c.name.includes('Git: Checkout to'))).toBe(true);
  await browser.executeObsidianCommand('command-palette:open');
  const input=$('.prompt-input');await input.waitForDisplayed();await input.setValue('Git: Checkout to');
  await browser.waitUntil(async()=> (await $('.prompt-results').getText()).includes('Checkout to'),{timeout:10000});
  await browser.saveScreenshot(path.resolve('.devlab-reports','git-command-palette.png'));
  await browser.keys('Escape');
  await expect($('.hsc-status-branch')).toBeDisplayed();await expect($('.hsc-status-branch')).not.toHaveText('Source Control');
 });

 it('opens the source control sidebar and displays real repository status',async()=>{
  await browser.executeObsidianCommand('helli-source-control:open');
  await expect($('.hsc-title')).toHaveText('SOURCE CONTROL');
  await waitState(s=>s.changes.some(e=>e.path==='Welcome.md')&&s.changes.some(e=>e.path==='New note.md'));
  await expect($('.hsc-file-row')).toBeDisplayed();
 });
 it('opens a real diff and stages, unstages and commits through UI',async()=>{
  const row=async name=>{const rows=await $$('.hsc-file-row');for(const r of rows)if((await r.getText()).includes(name))return r;throw Error('Missing row '+name);};
  let r=await row('Welcome.md');await r.$('.hsc-file-name').click();
  await expect($('.hsc-diff-body')).toBeDisplayed();await expect($('.hsc-diff-body')).toHaveText(expect.stringContaining('Changed note'));
  r=await row('Welcome.md');await r.$('button[aria-label="Stage"]').click();await waitState(s=>s.staged.some(e=>e.path==='Welcome.md'));
  r=await row('Welcome.md');await r.$('button[aria-label="Unstage"]').click();await waitState(s=>s.changes.some(e=>e.path==='Welcome.md')&&!s.staged.length);
  r=await row('Welcome.md');await r.$('button[aria-label="Stage"]').click();await waitState(s=>s.staged.length===1);
  await $('.hsc-commit textarea').setValue('Commit from UI');await $('.hsc-commit button.mod-cta').click();await waitState(s=>!s.staged.length&&!s.changes.some(e=>e.path==='Welcome.md'));
  await expect($('.hsc-graph')).toHaveText(expect.stringContaining('Commit from UI'));
 });
 it('disables and re-enables plugin without leaving view',async()=>{
  await browser.executeObsidian(async({app})=>{await app.plugins.disablePlugin('helli-source-control');});
  await browser.waitUntil(async()=>browser.execute(()=>!document.querySelector('.hsc-title')),{timeout:10000});
  await browser.executeObsidian(async({app})=>{await app.plugins.enablePlugin('helli-source-control');});
  await browser.executeObsidianCommand('helli-source-control:open');await waitState(s=>s.changes.some(e=>e.path==='New note.md'));
 });
 it('stages and unstages selected changed lines and leaves the other edit untouched',async()=>{
  await waitState(s=>s.changes.some(e=>e.path==='Partial.md'));
  const find=async(name)=>{for(const r of await $$('.hsc-file-row'))if((await r.getText()).includes(name))return r;throw Error('Missing '+name);};
  await (await find('Partial.md')).$('.hsc-file-name').click();
  const leaf=$('.workspace-leaf.mod-active .hsc-diff');
  await leaf.waitForDisplayed();const rows=await leaf.$$('.hsc-line-select');
  let chosen=0;for(const row of rows){const t=await row.getAttribute('data-line');if(t==='-b'||t==='+B'){await row.$('input').click();chosen++;}}
  expect(chosen).toBe(2);await leaf.$('button[aria-label="Stage selected"]').click();
  await waitState(s=>s.staged.some(e=>e.path==='Partial.md')&&s.changes.some(e=>e.path==='Partial.md'));
  const staged=await browser.executeObsidian(async({app})=>{const p=app.plugins.plugins['helli-source-control'];return p.git.diff(p.state.staged.find(e=>e.path==='Partial.md'),true);});
  expect(staged).toContain('+B');expect(staged).not.toContain('+D');
  await browser.executeObsidian(async({app})=>{const p=app.plugins.plugins['helli-source-control'];await p.action('Unstage test fixture',()=>p.git.unstage(p.state.staged.find(e=>e.path==='Partial.md')));});
  await waitState(s=>!s.staged.some(e=>e.path==='Partial.md'));
 });
 it('lists multiple repositories and resolves a real three-way conflict in the editor',async()=>{
  await $('button[aria-label="Add repository"]').click();
  const modal=$('.modal');await modal.waitForDisplayed();await modal.$('input').setValue('second-repo');await modal.$('button=Continue').click();
  await waitState(s=>s.conflicts.some(e=>e.path==='Conflict.md'));
  await browser.waitUntil(async()=> (await $$('.hsc-repository-row')).length===2,{timeout:10000});
  const rows=await $$('.hsc-file-row');let found;for(const row of rows)if((await row.getText()).includes('Conflict.md'))found=row;
  if(!found)throw Error('Missing merge row');await found.$('button[aria-label="Open merge editor"]').click();
  const merge=$('.workspace-leaf.mod-active .hsc-merge');await merge.waitForDisplayed();
  expect(await merge.$('textarea[aria-label="Base"]').getValue()).toContain('base');
  expect(await merge.$('textarea[aria-label="Ours"]').getValue()).toContain('main');
  expect(await merge.$('textarea[aria-label="Theirs"]').getValue()).toContain('side');
  await merge.$('button[aria-label="Monaco result editor"]').click();
  await browser.waitUntil(async()=>{const error=await merge.getAttribute('data-hsc-error');if(error)throw Error(error);return merge.$('.hsc-monaco-result .monaco-editor').isDisplayed();},{timeout:20000,timeoutMsg:'Monaco result editor not visible'});
  await merge.$('button[aria-label="Monaco inputs"]').click();await browser.waitUntil(async()=> (await merge.$$('.hsc-monaco-input-slot .monaco-editor')).length===3,{timeout:15000});
  await merge.$('select[aria-label="Resolution for conflict 1"]').selectByAttribute('value','theirs');
  await merge.$('select[aria-label="Resolution for conflict 2"]').selectByAttribute('value','ours');
  await browser.waitUntil(async()=> (await merge.$('.hsc-conflict-controls').getText()).includes('0 unresolved'),{timeout:10000});
  await browser.saveScreenshot(path.resolve('.devlab-reports','monaco-merge-blocks.png'));
  await merge.$('button[aria-label="Monaco inputs"]').click();
  await merge.$('button[aria-label="Use theirs"]').click();await browser.waitUntil(async()=> (await merge.$('.hsc-monaco-result').getText()).includes('side'),{timeout:10000});
  await browser.saveScreenshot(path.resolve('.devlab-reports','monaco-merge.png'));
  await merge.$('button[aria-label="Monaco result editor"]').click();
  await merge.$('textarea[aria-label="Merge result"]').setValue('resolved\n');await merge.$('button[aria-label="Save result and stage"]').click();
  await waitState(s=>!s.conflicts.length&&s.staged.some(e=>e.path==='Conflict.md'));
  const root=await $$('.hsc-repository-row');for(const r of root){if((await r.getText()).startsWith('. ·')){await r.$('button').click();break;}}
  await waitState(s=>s.changes.some(e=>e.path==='Partial.md'));
 });
 it('renders Git graph and file explorer decoration for changed notes',async()=>{
  await expect($('.hsc-graph-svg')).toBeDisplayed();
  await browser.executeObsidian(async({app})=>{const l=app.workspace.getLeavesOfType('file-explorer')[0];if(l)await app.workspace.revealLeaf(l);});
  await browser.waitUntil(async()=>browser.execute(()=>!!document.querySelector('.nav-file-title[data-path="Partial.md"] > .hsc-explorer-mark')),{timeout:10000,timeoutMsg:'File explorer status badge missing'});
 });

 it('opens the actual Monaco diff editor from Git text snapshots',async()=>{
  await browser.executeObsidianCommand('helli-source-control:open');
  await waitState(s=>s.changes.some(e=>e.path==='Partial.md'));
  let row;for(const r of await $$('.hsc-file-row'))if((await r.getText()).includes('Partial.md')){row=r;break;}if(!row)throw Error('Partial.md missing');
  await row.$('.hsc-file-name').click();const diff=$('.workspace-leaf.mod-active .hsc-diff');await diff.waitForDisplayed();const toggle=diff.$('button[aria-label="Monaco Diff"]');await toggle.waitForClickable();await toggle.click();if(await diff.getAttribute('data-monaco-state')==='patch'){await browser.pause(150);if(await diff.getAttribute('data-monaco-state')==='patch'){await toggle.waitForClickable();await toggle.click();}}await browser.waitUntil(async()=>{const error=await diff.getAttribute('data-hsc-error');if(error)throw Error(error);return diff.$('.monaco-diff-editor').isDisplayed();},{timeout:20000,timeoutMsg:'Monaco editor did not open after physical click'});await browser.waitUntil(async()=>{const t=await diff.$('.hsc-monaco-diff').getText();return t.includes('B')&&t.includes('D');},{timeout:15000,timeoutMsg:'Monaco did not render changed text'});
  const getTheme=()=>browser.execute(()=>document.body.classList.contains('theme-dark')?'dark':'light');const initial=await getTheme();
  try{for(const t of ['light','dark']){
   if(await getTheme()!==t)await browser.executeObsidianCommand('theme:toggle-light-dark');
   await browser.waitUntil(async()=>await getTheme()===t,{timeout:10000});
   await browser.waitUntil(async()=>browser.execute(expected=>{const els=[...document.querySelectorAll('.workspace-leaf.mod-active .hsc-monaco-diff .original-in-monaco-diff-editor, .workspace-leaf.mod-active .hsc-monaco-diff .modified-in-monaco-diff-editor')];return els.length===2&&els.every(el=>el.classList.contains(expected==='dark'?'vs-dark':'vs')&&el.getBoundingClientRect().height>100&&el.getBoundingClientRect().width>100);},t),{timeout:10000,timeoutMsg:'Monaco theme or geometry incorrect: '+t});
   await browser.saveScreenshot(path.resolve('.devlab-reports','monaco-diff-'+t+'.png'));
  }}finally{if(await getTheme()!==initial)await browser.executeObsidianCommand('theme:toggle-light-dark');}
  await diff.$('button[aria-label="Monaco Diff"]').click();await expect(diff.$('.hsc-diff-body')).toBeDisplayed();
 });

 async function selectRepository(name,condition){
  await browser.executeObsidianCommand('helli-source-control:open');
  await $('button[aria-label="Add repository"]').click();const modal=$('.modal');await modal.waitForDisplayed();await modal.$('input').setValue(name);await modal.$('button=Continue').click();await browser.waitUntil(async()=>browser.executeObsidian(({app},n)=>{const p=app.plugins.plugins['helli-source-control'];return p.settings.repo===n&&!!p.git&&p.repositories.some(r=>r.relative===n&&r.git.root===p.git.root)&&!p.busy;},name),{timeout:25000,timeoutMsg:'Could not activate repository '+name});await waitState(condition);
 }
 it('resolves a real binary conflict by selecting the exact incoming blob',async()=>{
  await selectRepository('binary-repo',s=>s.conflicts.some(e=>e.path==='data.bin'));
  let row;for(const r of await $$('.hsc-file-row'))if((await r.getText()).includes('data.bin')){row=r;break;}if(!row)throw Error('binary row missing');await row.$('button[aria-label="Open merge editor"]').click();
  const merge=$('.workspace-leaf.mod-active .hsc-merge');await expect(merge.$('.hsc-binary-list')).toBeDisplayed();await expect(merge.$('.hsc-binary-list')).toHaveText(expect.stringContaining('00 fe 7f 09'));
  await browser.saveScreenshot(path.resolve('.devlab-reports','binary-conflict.png'));
  const oid=await browser.executeObsidian(async({app})=>(await app.plugins.plugins['helli-source-control'].git.binaryConflictSnapshot('data.bin')).stages[3].oid);
  await merge.$('button[aria-label="Accept theirs"]').click();const modal=$('.modal');await modal.waitForDisplayed();await modal.$('button[aria-label="Confirm"]').click();
  await waitState(s=>!s.conflicts.length&&s.staged.some(e=>e.path==='data.bin'));
  const staged=await browser.executeObsidian(async({app})=>(await app.plugins.plugins['helli-source-control'].git.text(['rev-parse',':data.bin'])).trim());expect(staged).toBe(oid);
 });
 it('rewrites a commit message using the actual interactive rebase UI',async()=>{
  await selectRepository('reword-repo',s=>!s.entries.length&&!s.operation);
  await browser.executeObsidianCommand('helli-source-control:interactive-rebase');
  let modal=$('.modal');await modal.waitForDisplayed();await modal.$('input').setValue('HEAD~1');await modal.$('button=Continue').click();
  await browser.waitUntil(async()=>$('.hsc-rebase-row select').isDisplayed(),{timeout:15000});
  await $('.hsc-rebase-row select').selectByAttribute('value','reword');await $('.hsc-rebase-row textarea').setValue('Reword from UI');
  await browser.saveScreenshot(path.resolve('.devlab-reports','interactive-reword.png'));
  await $('button[aria-label="Start interactive rebase"]').click();modal=$('.modal');await modal.waitForDisplayed();await modal.$('button[aria-label="Confirm"]').click();
  await browser.waitUntil(async()=>browser.executeObsidian(async({app})=>{const p=app.plugins.plugins['helli-source-control'];return !p.busy&&(await p.git.text(['log','-1','--format=%s'])).trim()==='Reword from UI';}),{timeout:30000,timeoutMsg:'Reword did not update HEAD message'});
 });

 it('honors gitignore before and after a UI commit and keeps previously tracked files visible',async()=>{
  await selectRepository('ignore-repo',s=>s.changes.some(e=>e.path==='.gitignore')&&s.changes.some(e=>e.path==='Tracked.log'));
  const visible=async()=> (await $$('.hsc-groups .hsc-file-row')).map(async r=>r.getText());
  const rows=await Promise.all(await visible());expect(rows.some(t=>t.includes('.gitignore'))).toBe(true);expect(rows.some(t=>t.includes('Ignored.log'))).toBe(false);expect(rows.some(t=>t.includes('Tracked.log'))).toBe(true);
  let ignoreRow;for(const r of await $$('.hsc-groups .hsc-file-row'))if((await r.getText()).includes('.gitignore'))ignoreRow=r;
  if(!ignoreRow)throw Error('Missing .gitignore row');await ignoreRow.$('button[aria-label="Stage"]').click();await waitState(s=>s.staged.some(e=>e.path==='.gitignore'));
  await $('.hsc-commit textarea').setValue('Commit ignore rules');await $('.hsc-commit button.mod-cta').click();await waitState(s=>!s.entries.some(e=>e.path==='.gitignore')&&s.changes.some(e=>e.path==='Tracked.log'));
  await browser.executeObsidian(async({app})=>{const p=app.plugins.plugins['helli-source-control'];await app.vault.adapter.write('ignore-repo/Later.log','ignored after commit');await p.refresh();});
  const after=await pluginState();expect(after.entries.some(e=>e.path==='Later.log'||e.path==='Ignored.log')).toBe(false);
  const post=await Promise.all(await visible());expect(post.some(t=>t.includes('Tracked.log'))).toBe(true);expect(post.some(t=>t.includes('.gitignore')||t.includes('Ignored.log')||t.includes('Later.log'))).toBe(false);
 });

 it('clicking the bottom branch opens searchable refs and switches a real branch',async()=>{
  await selectRepository('palette-repo',s=>!s.entries.length);
  const branch=$('.hsc-status-branch');await branch.waitForClickable();await branch.click();
  const picker=$('.hsc-quick-pick');await picker.waitForDisplayed();
  await expect(picker.$('[data-hsc-pick="refs/heads/feature-picker"]')).toBeDisplayed();
  await expect(picker.$('[data-hsc-pick="refs/remotes/origin/remote-picker"]')).toBeDisplayed();
  await expect(picker.$('[data-hsc-pick="refs/tags/v-picker"]')).toBeDisplayed();
  await browser.saveScreenshot(path.resolve('.devlab-reports','branch-picker.png'));
  await picker.$('input').setValue('feature-picker');
  await picker.$('[data-hsc-pick="refs/heads/feature-picker"]').click();await waitState(s=>s.branch==='feature-picker');await expect(branch).toHaveText(expect.stringContaining('feature-picker'));
  await branch.click();await picker.waitForDisplayed();await picker.$('input').setValue('remote-picker');await picker.$('[data-hsc-pick="refs/remotes/origin/remote-picker"]').click();await waitState(s=>s.branch==='remote-picker'&&s.upstream==='origin/remote-picker');
 });
 it('creates a branch and commits through the registered palette handlers',async()=>{
  await browser.executeObsidianCommand('helli-source-control:branch');const modal=$('.modal');await modal.waitForDisplayed();await modal.$('input').setValue('palette-created');await modal.$('button=Continue').click();await waitState(s=>s.branch==='palette-created');
  await browser.executeObsidian(async({app})=>{await app.vault.adapter.write('palette-repo/Palette.md','from palette\n');await app.plugins.plugins['helli-source-control'].refresh();});
  await waitState(s=>s.changes.some(e=>e.path==='Palette.md'));await browser.executeObsidianCommand('helli-source-control:stage');
  const picker=$('.hsc-quick-pick');await picker.waitForDisplayed();await picker.$('[data-hsc-pick="Palette.md"]').click();await waitState(s=>s.staged.some(e=>e.path==='Palette.md'));
  await browser.executeObsidianCommand('helli-source-control:commit-staged');await modal.waitForDisplayed();await modal.$('textarea').setValue('Palette commit');await modal.$('button=Continue').click();await waitState(s=>!s.entries.length);
  expect(await browser.executeObsidian(async({app})=>(await app.plugins.plugins['helli-source-control'].git.text(['log','-1','--format=%s'])).trim())).toBe('Palette commit');
 });

});
