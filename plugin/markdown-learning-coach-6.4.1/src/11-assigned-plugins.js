// ---- 11-assigned-plugins.js ----
// Optional client for per-user Obsidian plugin assignments.
// It NEVER silently installs, enables, disables, or removes a plugin.
// The current Learning Coach's own updates must still use its signed updater.
const AssignedPluginsClient = (() => {
  const https = require('https');
  const path = require('path');
  const fs = require('fs/promises');
  const crypto = require('crypto');
  const os = require('os');
  const ID = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,79}$/;
  const VERSION = /^\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?$/;
  const MAX_BINARY = 8 * 1024 * 1024;
  const FILES = ['manifest.json','main.js','styles.css','telemetry-v4-worker.js'];

  async function request(pathname, token, maxBytes = 512*1024) {
    if (!/^\/client\/(?:assigned-plugins|plugins\/[a-zA-Z0-9-]+\/[a-zA-Z0-9.-]+\/files\/[a-zA-Z0-9.-]+)$/.test(pathname)) {
      throw new Error('invalid_assignment_path');
    }
    if (!token) throw new Error('consent_or_registration_required');
    const url = new URL(pathname,'https://telemetry.biotron.ir');
    if (url.origin !== 'https://telemetry.biotron.ir') throw new Error('invalid_assignment_origin');
    return await new Promise((resolve,reject)=>{
      let settled=false;
      const req=https.request(url,{method:'GET',headers:{Authorization:'Bearer '+token,Accept:'application/json, application/octet-stream'},timeout:12000},res=>{
        if (res.statusCode!==200) {
          res.resume();return reject(new Error('assignment_http_'+res.statusCode));
        }
        let size=0;const blocks=[];
        res.on('data',chunk=>{
          size+=chunk.length;
          if (size>maxBytes) {req.destroy(new Error('assignment_response_too_large'));return;}
          blocks.push(chunk);
        });
        res.on('end',()=>resolve({bytes:Buffer.concat(blocks),headers:res.headers}));
        res.on('error',reject);
      });
      req.on('timeout',()=>req.destroy(new Error('assignment_timeout')));
      req.on('error',reject);
      req.end();
    });
  }
  function sha256(bytes){return crypto.createHash('sha256').update(bytes).digest('hex');}

  class Client {
    constructor(host){this.host=host;}
    token(){
      if (!this.host.hasTelemetryConsent()) throw new Error('telemetry_consent_required');
      return this.host.telemetry?.settings?.uploadToken || '';
    }
    async list(){
      const token=this.token();
      const result=await request('/client/assigned-plugins',token,256*1024);
      const data=JSON.parse(result.bytes.toString('utf8'));
      if (!data.ok || !Array.isArray(data.assigned_plugins) || data.assigned_plugins.length>100) {
        throw new Error('invalid_assignments_response');
      }
      return data.assigned_plugins;
    }
    async file(pluginId,version,filename){
      const token=this.token();
      const result=await request(`/client/plugins/${pluginId}/${version}/files/${filename}`,token,MAX_BINARY);
      const expected=String(result.headers['x-content-sha256']||'');
      if (!/^[a-f0-9]{64}$/.test(expected)||sha256(result.bytes)!==expected){
        throw new Error('download_sha256_mismatch');
      }
      return result.bytes;
    }
    async receipt(info){
      const token=this.token();
      const payload=Buffer.from(JSON.stringify({plugin_id:info.plugin_id,version:info.version,status:'files_installed_pending_restart'}));
      const url=new URL('https://telemetry.biotron.ir/client/plugin-receipt');
      await new Promise((resolve,reject)=>{
        const req=https.request(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','Content-Length':payload.length},timeout:12000},res=>{
          res.resume();if(res.statusCode===200)res.on('end',resolve);else reject(new Error('assignment_receipt_http_'+res.statusCode));
        });
        req.on('timeout',()=>req.destroy(new Error('assignment_receipt_timeout')));
        req.on('error',reject);req.end(payload);
      });
    }
    async install(info){
      if (!info || info.desired_state!=='install'||!ID.test(info.plugin_id)||!VERSION.test(info.version)) {
        throw new Error('invalid_assigned_plugin');
      }
      if (info.plugin_id===this.host.manifest.id) {
        throw new Error('self_plugin_must_use_signed_updater');
      }
      if (!this.host.hasTelemetryConsent()) throw new Error('telemetry_consent_required');
      const adapter=this.host.app.vault.adapter;
      if (!adapter?.basePath) throw new Error('managed_plugins_desktop_only');
      const pluginsRoot=path.join(adapter.basePath,this.host.app.vault.configDir||'.obsidian','plugins');
      const destination=path.join(pluginsRoot,info.plugin_id);
      const currentManifest=path.join(destination,'manifest.json');
      const existing=this.host.app.plugins?.manifests?.[info.plugin_id];
      if (existing) {
        // Obsidian may install plugins under folders not matching plugin ID. Refuse a conflicting copy.
        try {await fs.access(currentManifest);}catch{throw new Error('existing_plugin_in_different_folder');}
      }
      const bytes={};
      for (const filename of ['manifest.json','main.js']) {
        bytes[filename]=await this.file(info.plugin_id,info.version,filename);
      }
      const manifest=JSON.parse(bytes['manifest.json'].toString('utf8'));
      if (manifest.id!==info.plugin_id || manifest.version!==info.version) {
        throw new Error('manifest_identity_mismatch');
      }
      for (const optional of ['styles.css','telemetry-v4-worker.js']) {
        try {bytes[optional]=await this.file(info.plugin_id,info.version,optional);}
        catch(e){if (e.message!=='assignment_http_404')throw e;}
      }
      // Do not let admins erase unrelated existing files (especially data.json).
      // Preserve old optional files where the new release omits them.
      const stage=await fs.mkdtemp(path.join(os.tmpdir(),'pkm-plugin-assign-'));
      const backup=path.join(stage,'backup');
      const oldFiles=new Map(); let hasDestination=false; let writesStarted=false;
      try {
        await fs.mkdir(backup,{recursive:true});
        for (const filename of FILES) {
          try {
            const original=await fs.readFile(path.join(destination,filename));
            oldFiles.set(filename,original);
          } catch(e) {if (e.code!=='ENOENT')throw e;}
        }
        for (const [filename,buffer] of Object.entries(bytes)){
          await fs.writeFile(path.join(stage,filename),buffer,{flag:'wx'});
        }
        await fs.mkdir(destination,{recursive:true}); hasDestination=true;
        writesStarted=true;
        for (const [filename,buffer] of Object.entries(bytes)) {
          const target=path.join(destination,filename),tmp=target+'.pkm-install-new';
          await fs.writeFile(tmp,buffer,{flag:'w'});
          await fs.rename(tmp,target);
        }
        try {await this.receipt(info);} catch(error){console.error('[PKM Managed Plugins] receipt deferred',error);}
        return {plugin_id:info.plugin_id,version:info.version,needs_restart:true};
      } catch(error) {
        if (writesStarted) {
          for (const filename of FILES) {
            try {
              const target=path.join(destination,filename);
              if (oldFiles.has(filename)) await fs.writeFile(target,oldFiles.get(filename));
              else if (Object.hasOwn(bytes,filename)) await fs.rm(target,{force:true});
              await fs.rm(target+'.pkm-install-new',{force:true});
            }catch(restoreError){console.error('[PKM Managed Plugins] restoration failed',filename,restoreError);}
          }
        }
        throw error;
      } finally {
        await fs.rm(stage,{recursive:true,force:true});
      }
    }
  }
  return {Client};
})();

class AssignedPluginsModal extends Modal {
  constructor(app,host){super(app);this.host=host;}
  async onOpen(){
    const content=this.contentEl;content.empty();content.setAttribute('dir','rtl');
    content.createEl('h2',{text:'پلاگین‌های اختصاص‌یافته'});
    content.createEl('p',{text:'این فهرست توسط مدیر تنظیم شده است. هیچ نصب یا غیرفعال‌سازی بدون تأیید خود شما انجام نمی‌شود.'});
    if (!this.host.hasTelemetryConsent()) {
      content.createEl('p',{text:'برای دریافت فهرست، ابتدا رضایت ثبت پژوهشی باید فعال باشد.'});
      return;
    }
    try {
      const list=await this.host.managedPluginClient.list();
      if (!list.length){content.createEl('p',{text:'افزونه‌ای برای این حساب تخصیص داده نشده است.'});return;}
      for (const item of list){
        if (!item || !/^[a-zA-Z0-9][a-zA-Z0-9-]{1,79}$/.test(item.plugin_id))continue;
        const section=content.createDiv({cls:'mll5-managed-assigned'});
        section.createEl('h4',{text:String(item.name||item.plugin_id)+' · '+String(item.version||'')});
        if (item.desired_state==='disable') {
          section.createEl('p',{text:'مدیر درخواست غیرفعال‌سازی داده است. برای انجام آن به Settings → Community plugins بروید؛ این برنامه خودش افزونه را غیرفعال نمی‌کند.'});
        } else if (item.plugin_id===this.host.manifest.id){
          section.createEl('p',{text:'این همان مربی فعلی است؛ تغییر نسخه آن فقط از مسیر به‌روزرسان امضاشده انجام می‌شود.'});
        } else {
          section.createEl('p',{text:'نصب این افزونه شامل اجرای کد جدید پس از فعال‌سازی آن در Obsidian است. تنها در صورت اعتماد به مدیر و افزونه، ادامه دهید.'});
          const b=section.createEl('button',{text:'دانلود و نصب با تأیید من'});
          b.addEventListener('click',async()=>{
            if (!window.confirm('نصب افزونه '+item.plugin_id+' نسخه '+item.version+' را تأیید می‌کنید؟'))return;
            b.disabled=true;
            try{
              await this.host.managedPluginClient.install(item);
              new Notice('فایل‌های افزونه نصب شد. Obsidian را راه‌اندازی مجدد کنید و افزونه را از Community plugins فعال کنید.');
              b.textContent='فایل‌ها نصب شدند؛ راه‌اندازی مجدد لازم است';
            }catch(error){new Notice('نصب انجام نشد: '+String(error.message||error));b.disabled=false;}
          });
        }
      }
    }catch(error){
      content.createEl('p',{text:'دریافت پیشنهادها ناموفق بود: '+String(error?.message||error)});
    }
  }
  onClose(){this.contentEl.empty();}
}

