// ---- 96-snapshot-ui.js ----
// Local and unattended team snapshots. Uses the independently tested core and queue.
class VaultSnapshotConsentModal extends Modal {
  constructor(app, mode, execute) {
    super(app);
    this.mode = mode;
    this.execute = execute;
  }
  onOpen() {
    const root = this.contentEl;
    this.titleEl.setText('خروجی محلی نسخه‌های Vault و File Recovery');
    const descriptions = {
      vault: 'فایل‌های بومی Obsidian با پسوند .md و .canvas و .base و ساختار همه پوشه‌های قابل‌مشاهده ذخیره می‌شوند؛ PDF، عکس، فیلم و پیوست‌های دیگر وارد آرشیو نمی‌شوند.',
      recovery: 'تمام نسخه‌های قابل دسترس File Recovery برای مسیر همین Vault، حتی متن‌های حذف‌شده و نسخه‌های مربوط به فایل‌های حذف‌شده، استخراج می‌شوند.',
      both: 'هر دو مجموعه، یعنی فایل‌های کنونی Vault و تاریخچه File Recovery، در یک آرشیو محلی ذخیره می‌شوند.',
      'recovery-incremental': 'فقط رکوردهای جدید یا تغییرکرده در همه Storeهای File Recovery آرشیو می‌شوند. دفتر ثبت محلی جداگانه و فقط پس از موفقیت خروجی به‌روزرسانی می‌شود؛ نسخه‌های قبلی پاک نمی‌شوند. حالت اول کل دیتابیس موجود را آرشیو می‌کند.',
      'recovery-all': 'هشدار: این خروجی آرشیو خام همه Storeهای پایگاه داده فعلی File Recovery است: تمام Snapshotها (حتی مسیرهای Vaultهای دیگر/قدیمی)، کلیدهای IndexedDB، فراداده ساختار و رکوردهای کمکی. تنها روی دستگاه ذخیره می‌شود؛ هیچ داده‌ای ارسال نمی‌شود.',
    };
    root.createEl('p', { text: descriptions[this.mode] });
    root.createEl('p', { text: 'این خروجی می‌تواند داده‌های محرمانه، متن‌های حذف‌شده و مسیر کامل فایل‌ها را دربر داشته باشد. ذخیره فقط در Downloads، خارج از Vault، انجام می‌شود. هیچ ارسالی به سرور، GitHub یا Telemetry وجود ندارد.' });
    root.createEl('p', { text: 'این عملیات روی دیتابیس File Recovery و هیچ‌یک از فایل‌های Vault تغییر ایجاد نمی‌کند. خروجی یک فایل فشرده JSONL است؛ اگر فایل‌ها حین خواندن تغییر کنند یا داده‌ای ناسازگار باشد، خروجی ناقص منتشر نمی‌شود.' });
    if (this.mode === 'recovery-all' || this.mode === 'recovery-incremental') root.createEl('p', { text: 'این گزینه عمداً محدودسازی مسیر Vault را کنار می‌گذارد؛ مسیر اصلی هر رکورد حفظ می‌شود. خروجی ممکن است حاوی متن حذف‌شده و اطلاعات بسیار خصوصی باشد. تنها پس از تأیید شما روی همین دستگاه ذخیره می‌شود.' });
    new Setting(root)
      .addButton(button => button.setButtonText('لغو').onClick(() => this.close()))
      .addButton(button => button.setButtonText('تأیید و ذخیره محلی').setCta().onClick(() => {
        this.close();
        void this.execute(this.mode);
      }));
  }
  onClose() { this.contentEl.empty(); }
}

class VaultSnapshotManager {
  constructor(plugin) {
    this.plugin = plugin;
    this.busy = false;
    this.autoState={state:'starting',lastError:null,lastUploadedAt:null};
    this.autoStatusBar=null;
    this.autoBackup=new TeamSnapshotAuto.TeamSnapshotAutoSync({
      app:plugin.app, pluginId:plugin.manifest.id, pluginVersion:plugin.manifest.version,
      core:VaultSnapshotCore,uploader:SnapshotUploader,
      // Resolve lazily: Telemetry initializes later during plugin.onload().
      // Snapshot never re-enrolls or replaces the Telemetry installation ID.
      telemetryProvider:async ({withToken=false}={})=>{
        const telemetry=plugin.telemetry || plugin.researchRecorder?.telemetry;
        if (!telemetry?.settings) throw new Error('telemetry_identity_not_ready');
        let token=null;
        if (withToken) token=await telemetry.ensureUploadCredential();
        const st=telemetry.settings;
        return {
          install_id:String(st.deviceId || ''),
          client_id:String(st.uploadClientId || ''),
          participant_id:String(st.participantId || ''),
          token,
        };
      },
      onStatus:value=>{
        this.autoState=value;
        this.refreshAutoStatusBar();
      },
    });
  }
  async startAutomatic() {
    await this.autoBackup.start();
  }
  stopAutomatic() {
    this.autoBackup.stop();
  }
  refreshAutoStatusBar() {
    if (!this.autoStatusBar) return;
    const status=this.autoState?.state || 'starting';
    const text={
      starting:'LC Backup: ...',
      ok:'LC Backup: ✓',
      partial_recovery_unavailable:'LC Backup: Vault ✓ / Recovery !',
      retry_pending:'LC Backup: ارسال در صف',
      local_quota_paused:'LC Backup: فضای محلی پر',
      enrollment_retry:'LC Backup: اتصال/ثبت‌نام در صف',
      local_storage_error:'LC Backup: خطای پوشه',
      stopped:'LC Backup: متوقف',
    };
    this.autoStatusBar.setText(text[status] || 'LC Backup: ' + status);
    this.autoStatusBar.setAttribute('title',this.autoState?.lastError || text[status] || status);
  }
  register() {
    this.autoStatusBar=this.plugin.addStatusBarItem?.() || null;
    this.refreshAutoStatusBar();
    this.plugin.addCommand({id:'team-autobackup-status',
      name:'وضعیت مشترک Telemetry و Snapshot',
      callback:()=>{
        const state=this.autoState || {};
        const tm=this.plugin.telemetry;
        const tstatus=tm?.isLogging ? 'فعال' :
          tm?.settings?.uploadToken ? 'ثبت‌شده، غیرفعال' : 'هنوز ثبت‌نام نشده';
        const shared=String(tm?.settings?.uploadClientId || 'ثبت‌نام نشده');
        new Notice('Telemetry: '+tstatus+' | Snapshot: '+String(state.state || 'نامشخص')+
          ' | شناسه مشترک: '+shared+
          (state.lastError ? ' | خطا: ' + state.lastError : '') +
          (state.lastUploadedAt ? ' | آخرین رسید: ' + state.lastUploadedAt : ''),16000);
      },
    });
    const modes = [
      ['vault', 'گرفتن Snapshot فایل‌های بومی Obsidian و پوشه‌ها (فقط روی دستگاه)'],
      ['recovery', 'استخراج نسخه‌های واقعی File Recovery (فقط روی دستگاه)'],
      ['both', 'خروجی مشترک Vault و File Recovery (فقط روی دستگاه)'],
    ];
    this.plugin.addCommand({ id: 'inspect-vault-snapshot', name: 'مشاهده آمار Vault بدون خواندن محتوا', callback: () => void this.inspect('vault') });
    this.plugin.addCommand({ id: 'inspect-core-file-recovery', name: 'مشاهده آمار File Recovery بدون خروجی', callback: () => void this.inspect('recovery') });
    this.plugin.addCommand({ id: 'diagnose-core-file-recovery-paths', name: 'تشخیص مسیر Snapshotهای File Recovery روی دستگاه', callback: () => void this.diagnoseRecovery() });
    this.plugin.addCommand({ id: 'capture-local-recovery-incremental', name: 'آرشیو افزایشی File Recovery (محلی و با تأیید)', callback: () => this.confirm('recovery-incremental') });
    this.plugin.addCommand({ id: 'capture-local-recovery-all', name: 'خروجی کامل محلی File Recovery دستگاه (نیازمند تأیید)', callback: () => this.confirm('recovery-all') });
    for (const [mode, name] of modes) {
      this.plugin.addCommand({ id: 'capture-local-' + mode, name,
        callback: () => this.confirm(mode) });
    }
  }
  confirm(mode) {
    if (this.busy || this.plugin.unloading) {
      new Notice('یک عملیات خروجی در حال انجام است.'); return;
    }
    new VaultSnapshotConsentModal(this.plugin.app, mode, selected => this.exportLocal(selected)).open();
  }
  async inspect(mode) {
    if (this.busy) { new Notice('صبر کن تا عملیات فعلی پایان یابد.'); return; }
    try {
      if (mode === 'vault') {
        const result = VaultSnapshotCore.inspectVault(this.plugin.app);
        new Notice(`Vault: ${result.files} فایل، ${result.folders} پوشه، ${result.planned_bytes} بایت. هیچ محتوایی صادر نشد.`, 14000);
      } else {
        const result = await VaultSnapshotCore.inspectRecovery(this.plugin.app);
        new Notice(`File Recovery: ${result.included} نسخه در این Vault، ${result.excluded_outside_vault_or_hidden} خارج از محدوده، ${result.unsupported} ناسازگار، ${result.ambiguous_unscoped_relative_paths} با مسیر نامطمئن. هیچ خروجی صادر نشد.`, 16000);
      }
    } catch (error) {
      console.error('[Vault Snapshot] Inspection failed:', error);
      new Notice('بررسی ناموفق بود: ' + String(error?.message || error), 18000);
    }
  }
  async diagnoseRecovery() {
    if (this.busy) { new Notice('یک عملیات دیگر در حال اجراست.'); return; }
    try {
      const result = await VaultSnapshotCore.diagnoseRecoveryPaths(this.plugin.app);
      const modal = new Modal(this.plugin.app);
      modal.titleEl.setText('تشخیص محلی مسیرهای File Recovery');
      modal.contentEl.createEl('p', { text: 'فقط مسیرها و دلیل طبقه‌بندی نمایش داده می‌شوند؛ متن Snapshotها خوانده شده ولی نمایش، ذخیره یا ارسال نمی‌شود. مسیرهای این پنجره ممکن است خصوصی باشند.' });
      modal.contentEl.createEl('p', { text: 'مسیر Vault فعلی: ' + result.base_path });
      modal.contentEl.createEl('p', { text: 'پایگاه داده: ' + result.database_name + ' | اختصاصی بودن به Vault تأیید شده: ' + (result.per_vault_database_confirmed ? 'بله' : 'خیر / نامشخص') });
      const summary = result.stats;
      modal.contentEl.createEl('p', { text: `کل: ${summary.total_records}، در Vault فعلی: ${summary.included}، خارج/مخفی: ${summary.excluded_outside_vault_or_hidden}، مسیر نامطمئن: ${summary.ambiguous_unscoped_relative_paths}` });
      const list = modal.contentEl.createEl('div');
      list.style.maxHeight = '40vh';
      list.style.overflow = 'auto';
      for (const entry of result.entries.slice(0, 100)) {
        const item = list.createEl('p');
        item.createEl('strong', { text: entry.classification + ': ' });
        item.createEl('code', { text: entry.path || '<unsupported>' });
      }
      if (result.entries.length > 100) list.createEl('p', { text: 'فقط ۱۰۰ مسیر اول نمایش داده شده‌اند.' });
      new Setting(modal.contentEl).addButton(b => b.setButtonText('بستن').onClick(() => modal.close()));
      modal.open();
    } catch (error) {
      console.error('[Vault Snapshot] Recovery path diagnosis failed:', String(error?.message || error));
      new Notice('تشخیص مسیر ناموفق بود: ' + String(error?.message || error), 14000);
    }
  }
  async exportLocal(mode) {
    if (this.busy || this.plugin.unloading) return;
    this.busy = true;
    new Notice('در حال خواندن فقط‌خواندنی و ایجاد آرشیو محلی؛ فایل‌های Vault تغییر نخواهند کرد.', 7000);
    try {
      const result = await VaultSnapshotCore.captureLocal(this.plugin.app, mode);
      if (result.already_captured) {
        new Notice(`رکورد جدیدی نیست؛ ${result.scanned_records} رکورد بررسی شد. خروجی تکراری ساخته نشد.`, 14000);
        return;
      }
      const detail = `Snapshot ذخیره شد: ${result.counts.files} فایل، ${result.counts.recovery_snapshots} نسخه بازیابی، ${result.counts.recovery_database_records} رکورد دیتابیس، ${result.compressed_bytes} بایت فشرده. پوشه Downloads.`;
      console.info('[Vault Snapshot] Local export completed. File:', result.file,
        'SHA-256:', result.compressed_sha256, 'Counts:', result.counts,
        'Excluded other-vault/hidden File Recovery records:', result.excluded_recovery_records);
      new Notice(detail, 18000);
    } catch (error) {
      console.error('[Vault Snapshot] Local export failed; no partial output retained:', error);
      new Notice('خروجی ناموفق بود، داده‌ها تغییر نکردند: ' + String(error?.message || error), 18000);
    } finally {
      this.busy = false;
    }
  }



  renderSettings(containerEl) {
    containerEl.createEl('h3', { text: 'Snapshot محلی Vault و File Recovery (آزمایشی)' });
    containerEl.createEl('p', { text: 'تمام عملیات این بخش دستی و فقط‌خواندنی هستند. خروجی پس از تأیید جداگانه، فقط در Downloads ذخیره می‌شود و به سامانه پژوهشی ارسال نمی‌شود.' });
    new Setting(containerEl).setName('فهرست فایل‌های Vault')
      .setDesc('فقط شمارش فایل‌ها، پوشه‌ها و اندازه؛ بدون خواندن محتوا.')
      .addButton(button => button.setButtonText('بررسی').onClick(() => this.inspect('vault')));
    new Setting(containerEl).setName('فهرست نسخه‌های File Recovery')
      .setDesc('بررسی تعداد نسخه‌های قابل انتساب به مسیر فعلی Vault؛ ممکن است API خصوصی Obsidian در نسخه‌های جدید تغییر کند.')
      .addButton(button => button.setButtonText('بررسی').onClick(() => this.inspect('recovery')));
    new Setting(containerEl).setName('گرفتن Snapshot یادداشت‌ها، کنواس‌ها و ساختار پوشه‌های Vault')
      .setDesc('فایل‌های Markdown، Canvas و پیوست‌ها به صورت بایت‌به‌بایت؛ پیکربندی مخفی .obsidian مستثناست.')
      .addButton(button => button.setButtonText('بازبینی و خروجی').onClick(() => this.confirm('vault')));
    new Setting(containerEl).setName('تشخیص مسیر هفتۀ File Recovery')
      .setDesc('نمایش مسیر اصلی و دلیل قرارنگرفتن رکوردها در Vault فعلی، فقط روی همین دستگاه. هیچ فایل خروجی ساخته نمی‌شود.')
      .addButton(button => button.setButtonText('نمایش مسیرها').onClick(() => this.diagnoseRecovery()));
    new Setting(containerEl).setName('استخراج کامل File Recovery موجود')
      .setDesc('تمام رکوردهای قابل انتساب به مسیر فعلی Vault، حتی مربوط به یادداشت‌های حذف‌شده، با زمان و متن اصلی.')
      .addButton(button => button.setButtonText('بازبینی و خروجی').onClick(() => this.confirm('recovery')));
    new Setting(containerEl).setName('آرشیو افزایشی File Recovery (بدون بازجمع‌آوری)')
      .setDesc('تمام Storeها را فقط‌خواندنی بررسی و فقط رکوردهای جدید/تغییرکرده را ذخیره می‌کند. شناسه‌های SHA-256 در دفتر ثبت محلی کنار خروجی‌ها نگهداری می‌شوند؛ داده به سرور ارسال نمی‌شود.')
      .addButton(button => button.setButtonText('جمع‌آوری افزایشی').onClick(() => this.confirm('recovery-incremental')));
    containerEl.createEl('p',{text:'پشتیبان‌گیری خودکار تیمی: نسخهٔ کامل Vault در شروع بازشدن آن گرفته می‌شود و با «همگام‌سازی اکنون» دوباره قابل ارسال است؛ هر ۶۰ ثانیه فقط رکوردهای تازهٔ File Recovery همان Vault بررسی می‌شوند و صف ارسال مجدداً تلاش می‌کند. این افزونه تنظیمات Core File Recovery آبسیدین را تغییر نمی‌دهد.'});
    new Setting(containerEl).setName('آرشیو خام کامل دیتابیس File Recovery دستگاه (تمام Storeها)')
      .setDesc('شامل تمام Storeها و کلیدهای اصلی IndexedDB، ساختار و نسخه دیتابیس، تنظیمات در صورت دسترس و همه متن‌های قابل بازیابی؛ ممکن است داده دیگر Vaultها نیز در آن باشد. فقط خروجی محلی.')
      .addButton(button => button.setButtonText('بازبینی و خروجی کل دستگاه').onClick(() => this.confirm('recovery-all')));
    new Setting(containerEl).setName('آرشیو ترکیبی Vault + File Recovery')
      .setDesc('یک فایل فشرده شامل هر دو منبع، با هش‌گذاری و وضعیت قابل‌بررسی.')
      .addButton(button => button.setButtonText('بازبینی و خروجی').onClick(() => this.confirm('both')));
    containerEl.createEl('h3',{text:'پشتیبان‌گیری خودکار تیمی'});
    const state=this.autoState || {};
    const names={
      inactive:'آماده‌سازی نشده',starting:'در حال راه‌اندازی',
      enrollment_retry:'ثبت‌نام خودکار دستگاه هنوز انجام نشده؛ پس از اتصال دوباره تلاش می‌شود',
      local_storage_error:'پوشه پشتیبان محلی در دسترس نیست',
      ok:'ثبت و ارسال خودکار فعال است',
      partial_recovery_unavailable:'Vault فعال است اما File Recovery در این نسخه/دستگاه قابل خواندن نیست',
      retry_pending:'ارسال یا آرشیوگیری ناموفق است؛ داده‌های محلی نگهداری می‌شوند و دوباره تلاش می‌شود',
      local_quota_paused:'فضای صف محلی به سقف امن رسید؛ ثبت جدید متوقف است ولی ارسال آرشیوهای قبلی ادامه دارد',
      stopped:'متوقف',
    };
    const statusLine=containerEl.createEl('p');
    const refreshStatusLine=()=>{
      const latest=this.autoState || {};
      statusLine.setText((names[latest.state] || latest.state || 'نامشخص') +
        (latest.lastUploadedAt ? ' | آخرین رسید: '+latest.lastUploadedAt : '') +
        (latest.lastError ? ' | خطا: '+latest.lastError : ''));
    };
    refreshStatusLine();
    containerEl.createEl('p',{text:'Telemetry و Snapshot از یک شناسه دستگاه و یک client_id مشترک استفاده می‌کنند. سرورها دو توکن مستقل و دو مسیر پردازش جدا دارند. هیچ URL یا توکنی وارد نمی‌شود. صف آرشیو خارج از Vault نگهداری می‌شود.'});
    new Setting(containerEl).setName('تلاش مجدد فوری')
      .setDesc('نسخهٔ فعلی Vault را در صورت تغییر ثبت و صف Recovery را دوباره ارسال می‌کند؛ نیازی به انتخاب فایل ندارد.')
      .addButton(button=>button.setButtonText('همگام‌سازی اکنون').onClick(async ()=>{
        // The underlying tick silently returns when stopped or busy. Give the
        // operator explicit feedback instead of implying a sync was performed.
        if (!this.autoBackup.running) {
          refreshStatusLine();
          new Notice('پشتیبان‌گیری خودکار آماده نیست. وضعیت را در همین بخش یا از دستور «وضعیت مشترک Telemetry و Snapshot» بررسی کن.',8000);
          return;
        }
        if (this.autoBackup.busy) {
          new Notice('پشتیبان‌گیری یا ارسال قبلاً در حال اجراست؛ پس از پایان دوباره وضعیت را بررسی کن.',7000);
          return;
        }
        button.setDisabled(true);
        button.setButtonText('در حال همگام‌سازی...');
        new Notice('بررسی تغییرات Vault و صف Snapshot آغاز شد...',5000);
        try {
          await this.autoBackup.tick({vaultNow:true});
          refreshStatusLine();
          const latest=this.autoState || {};
          const label=names[latest.state] || latest.state || 'نامشخص';
          const receipt=latest.lastUploadedAt
            ? ' | آخرین رسید تأییدشده: '+latest.lastUploadedAt
            : ' | هنوز رسید آپلود ثبت نشده است';
          // "ok" includes the no-change path; never claim an archive uploaded.
          new Notice('نتیجه بررسی Snapshot: '+label+receipt,12000);
        } catch (error) {
          console.error('[Vault Snapshot] Manual sync failed:',error);
          refreshStatusLine();
          new Notice('اجرای دستی Snapshot با خطا مواجه شد. وضعیت و خطای درج‌شده در همین بخش را بررسی کن.',10000);
        } finally {
          button.setButtonText('همگام‌سازی اکنون');
          button.setDisabled(false);
        }
      }));
    containerEl.createEl('p', { text: 'محدودیت: فقط فایل‌های قابل رؤیت در Vault API و نسخه‌هایی که File Recovery هنوز در این دستگاه نگه داشته است. این خروجی، بکاپ همه تنظیمات مخفی یا تاریخچه حذف‌شده Obsidian نیست.' });
  }
}
