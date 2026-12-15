// Consent and queue belong to this desktop profile and Vault. Never read a
// grant out of synced data.json, including on upgrade from the previous recorder.
const STUDY_DESCRIPTION = 'با موافقت تو، زمان رضایت و زمان و نوع فعالیت در این والت، حتی بیرون از مربی، با شناسهٔ تصادفی ذخیره و به ' + CoachStudy.host + ' ارسال می‌شود. این فعالیت‌ها شامل کار با یادداشت‌ها، کپی، برش، چسباندن و پیشرفت دوره‌اند. نام و متن فایل، کلیدها، محتوای کلیپ‌بورد و تاریخچهٔ بازیابی ارسال نمی‌شوند. آموزش بدون مشارکت هم در دسترس است.';
const STUDY_CONTROL = 'در تنظیمات مربی می‌توانی مشارکت را متوقف کنی. با توقف، صف محلی پاک می‌شود و داده‌های قبلاً دریافت‌شده روی سرور باقی می‌مانند.';

function decideStudy(plugin, yes) {
  try {
    plugin.study.choose(yes, plugin.app);
    return true;
  } catch {
    plugin.study.stop(false);
    new Notice('ثبت پژوهشی متوقف است. ذخیرهٔ انتخاب ممکن نشد. فضای ذخیره‌سازی دستگاه را بررسی کن.');
    return false;
  }
}

class StudyChoice extends Modal {
  constructor(plugin) { super(plugin.app); this.plugin = plugin; }
  onOpen() {
    this.contentEl.setAttribute('dir','rtl');
    this.titleEl.setText('آیا در پژوهش آموزشی شرکت می‌کنی؟');
    this.contentEl.createEl('p',{text:STUDY_DESCRIPTION});
    this.contentEl.createEl('p',{text:STUDY_CONTROL});
    const choose = yes => {
      if (this.plugin.unloading || this.done) return;
      this.done = true;
      decideStudy(this.plugin, yes);
      this.close();
    };
    new Setting(this.contentEl)
      .addButton(b => b.setButtonText('شرکت نمی‌کنم').onClick(() => choose(false)))
      .addButton(b => b.setButtonText('موافقم').onClick(() => choose(true)));
  }
  onClose() {
    if (!this.done && !this.plugin.unloading) decideStudy(this.plugin,false);
    this.plugin.studyDialog = null;
    this.contentEl.empty();
  }
}

function initializeStudy(plugin) {
  if (plugin.unloading || plugin.study) return;
  try {
    const base = plugin.app.vault.adapter.getBasePath();
    if (!base) return;
    const study = new CoachStudy.Study(base, window.localStorage);
    plugin.study = study;
    plugin.registerDomEvent(window,'storage',event => {
      if (study.active && (event.key === null || event.key === study.prefix + 'choice')) study.stop(false);
    });
    if (study.choice === null) {
      plugin.studyDialog = new StudyChoice(plugin);
      plugin.studyDialog.open();
    } else study.start(plugin.app);
  } catch {
    plugin.study?.stop(false);
    new Notice('ثبت پژوهشی فعال نشد. آموزش در دسترس است.');
  }
}

function renderStudy(tab) {
  const {plugin,containerEl} = tab;
  const study = plugin.study;
  containerEl.createEl('h3',{text:'مشارکت در پژوهش'});
  if (!study) {
    containerEl.createEl('p',{text:'ثبت پژوهشی خاموش است. حافظهٔ محلی این والت در دسترس نیست.'});
    return;
  }
  containerEl.createEl('p',{text:STUDY_DESCRIPTION});
  new Setting(containerEl).setName('ثبت و ارسال رویدادهای پژوهشی').setDesc(STUDY_CONTROL)
    .addToggle(t => t.setValue(study.active).onChange(yes => {
      decideStudy(plugin, yes);
      tab.display();
    }));
  if (study.active) {
    const status = study.error === 'full' ? 'حافظه یا صف پر شده و ممکن است رویدادهایی از دست رفته باشند.' :
      study.error === 'network' ? 'دریافت تأیید نشده است. ارسال دوباره خودکار است.' : '';
    containerEl.createEl('p',{text:'بسته‌های در انتظار ارسال ' + study.pending + (status ? ' · ' + status : '')});
    containerEl.createEl('p',{text:'شناسهٔ پیگیری پژوهش study-' + study.state.id});
  }
}
