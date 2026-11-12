// ---- 96-snapshot-ui.js ----
// Manual-only local snapshots. Uses the separately tested VaultSnapshotCore module.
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
      vault: 'همه فایل‌های قابل مشاهده در Vault، شامل متن، PDF و تصویر با بایت اصلی و تاریخ‌های فایل در خروجی محلی قرار می‌گیرند.',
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
    this.lastRecoverySettingsStatus = null;
  }
  register() {
    const modes = [
      ['vault', 'گرفتن Snapshot کامل Vault (فقط روی دستگاه)'],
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

  async applyAutoRecoverySettings() {
    if (this.plugin.unloading || this.plugin.data?.recoveryAutoConfigure130 !== true) return;
    try {
      const status = await RecoverySettings.tryApply(this.plugin.app);
      this.lastRecoverySettingsStatus = status;
      if (status.status === 'unsupported')
        new Notice('تنظیم خودکار File Recovery پشتیبانی نشد؛ مقدارها را از Core plugins → File recovery دستی ۱ دقیقه و ۳۰ روز قرار بده. علت: ' + status.reason, 18000);
      else if (status.status === 'applied_runtime_unverified_restart')
        new Notice('تنظیم ۱ دقیقه و ۳۰ روز اعمال شد؛ لطفاً در تنظیمات خود File Recovery و بعد از راه‌اندازی مجدد نیز تأیید کن.', 15000);
    } catch (error) {
      this.lastRecoverySettingsStatus = { status: 'error', message: String(error?.message || error) };
      new Notice('تغییر تنظیمات File Recovery ناموفق بود؛ لطفاً در تنظیمات خود Obsidian بررسی کن.', 14000);
      console.warn('[Vault Snapshot] File Recovery settings integration failed:', String(error?.message || error));
    }
  }
  enableAutoRecoverySettings() {
    const modal = new Modal(this.plugin.app);
    modal.titleEl.setText('رضایت برای تغییر File Recovery');
    modal.contentEl.createEl('p', { text: 'پس از فعال‌سازی، افزونه در هر بار راه‌اندازی تلاش می‌کند حداقل فاصله Snapshot را ۱ دقیقه و مدت نگهداری را ۳۰ روز تنظیم کند. این تنظیمات دستگاه ممکن است روی سایر Vaultها هم اثر بگذارند و متن‌های حذف‌شده را مدت بیشتری نگه دارند.' });
    modal.contentEl.createEl('p', { text: 'این کار با API داخلی و بدون تضمین سازگاری است؛ اگر روش امن و قابل‌تأیید در نسخه فعلی Obsidian پیدا نشود، چیزی تغییر نمی‌کند. هیچ Snapshotی به سرور ارسال نمی‌شود. غیرفعال‌کردن این گزینه تنظیمات قبلی را به‌صورت خودکار بازنمی‌گرداند.' });
    new Setting(modal.contentEl)
      .addButton(b => b.setButtonText('لغو').onClick(() => modal.close()))
      .addButton(b => b.setButtonText('فعال‌سازی و اعمال').setCta().onClick(async () => {
        b.setDisabled(true);
        try {
          this.plugin.data.recoveryAutoConfigure130 = true;
          await this.plugin.saveQueued(this.plugin.data);
          modal.close();
          await this.applyAutoRecoverySettings();
        } catch (error) {
          new Notice('ذخیره رضایت یا اعمال تنظیمات ناموفق بود: ' + String(error?.message || error));
        } finally { b.setDisabled(false); }
      }));
    modal.open();
  }
  async disableAutoRecoverySettings() {
    this.plugin.data.recoveryAutoConfigure130 = false;
    await this.plugin.saveQueued(this.plugin.data);
    new Notice('تلاش خودکار هنگام راه‌اندازی غیرفعال شد. تنظیمات فعلی Obsidian دست‌نخورده می‌مانند.');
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
    new Setting(containerEl).setName('گرفتن Snapshot کامل فایل‌های Vault')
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
    new Setting(containerEl).setName('تنظیم خودکار File Recovery روی ۱ دقیقه / ۳۰ روز')
      .setDesc('فقط پس از رضایت مستقل، در اجرای فعلی و راه‌اندازی‌های بعدی تلاش می‌شود. چون API رسمی ندارد، ممکن است نیاز به تنظیم دستی و تأیید مجدد باشد.')
      .addButton(button => button.setButtonText(this.plugin.data?.recoveryAutoConfigure130 === true ? 'غیرفعال‌سازی خودکار' : 'فعال‌سازی با رضایت')
        .onClick(async () => {
          if (this.plugin.data?.recoveryAutoConfigure130 === true) await this.disableAutoRecoverySettings();
          else this.enableAutoRecoverySettings();
          this.plugin.snapshotSettingsRefresh?.();
        }));
    new Setting(containerEl).setName('بررسی سازگاری تنظیمات File Recovery')
      .setDesc('فیلدهای شناخته‌شده و وضعیت ذخیره‌سازی پایدار را بررسی می‌کند؛ هیچ تغییری نمی‌دهد.')
      .addButton(button => button.setButtonText('بررسی فقط‌خواندنی').onClick(() => {
        const status = RecoverySettings.discover(this.plugin.app);
        new Notice(status.supported
          ? `رابط داخلی یافت شد؛ مقدار فعلی: ${status.current.minutes} دقیقه و ${status.current.days} روز. تغییر خودکار نیاز به فعال‌سازی دارد.`
          : 'امکان اعمال امن خودکار در این نسخه تأیید نشد: ' + status.reason, 16000);
      }));
    new Setting(containerEl).setName('آرشیو خام کامل دیتابیس File Recovery دستگاه (تمام Storeها)')
      .setDesc('شامل تمام Storeها و کلیدهای اصلی IndexedDB، ساختار و نسخه دیتابیس، تنظیمات در صورت دسترس و همه متن‌های قابل بازیابی؛ ممکن است داده دیگر Vaultها نیز در آن باشد. فقط خروجی محلی.')
      .addButton(button => button.setButtonText('بازبینی و خروجی کل دستگاه').onClick(() => this.confirm('recovery-all')));
    new Setting(containerEl).setName('آرشیو ترکیبی Vault + File Recovery')
      .setDesc('یک فایل فشرده شامل هر دو منبع، با هش‌گذاری و وضعیت قابل‌بررسی.')
      .addButton(button => button.setButtonText('بازبینی و خروجی').onClick(() => this.confirm('both')));
    containerEl.createEl('p', { text: 'محدودیت: فقط فایل‌های قابل رؤیت در Vault API و نسخه‌هایی که File Recovery هنوز در این دستگاه نگه داشته است. این خروجی، بکاپ همه تنظیمات مخفی یا تاریخچه حذف‌شده Obsidian نیست.' });
  }
}
