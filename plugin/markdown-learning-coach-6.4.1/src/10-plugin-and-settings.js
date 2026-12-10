// ---- 10-plugin-and-settings.js ----
// ============================================================================
// Plugin lifecycle, course-specific progress, native Sidebar View and Settings.
// Previous v5.8.2 data.tutorial is migrated into data.courses.markdown once.
// ============================================================================
class MarkdownLearningCoachV5Plugin extends Plugin {
  async onload() {
    // Recover an interrupted signed update before trusting the installed runtime files.
    await PluginAutoUpdater.recoverInterruptedInstall(this);
    const loaded = await this.loadData();
    this.data = loaded && typeof loaded === 'object' && !Array.isArray(loaded) ? loaded : {};
    this.settings = normalizeSettings(this.data.settings);
    this.saveQueued = createSaveQueue(snapshot => this.saveData(snapshot));
    const savedCourses = this.data.courses;
    this.data.courses = savedCourses && typeof savedCourses === 'object' && !Array.isArray(savedCourses) ? savedCourses : {};
    if (!this.data.courses.markdown && this.data.tutorial && typeof this.data.tutorial === 'object') {
      // Only copy the old progress; never reset the user's notes or Vault.
      this.data.courses.markdown = JSON.parse(JSON.stringify(this.data.tutorial));
    }
    this.activeCourseId = isCourseAvailable(this.data.activeCourseId) ? this.data.activeCourseId : 'markdown';
    this.data.activeCourseId = this.activeCourseId;
    this.controller = null;
    this.generation = 0;
    this.unloading = false;
    this.transitioning = false;
    this.educationalResources = new LearningCoachResources.ResourceManager({concurrency:3,cpu:2},{mode:LearningCoachResources.normalizeResourceMode(this.data.educationResourceMode)});
    this.data.educationResourceMode = this.educationalResources.adaptive.mode;
    for(const mode of LearningCoachResources.resourceModes)this.addCommand({id:'education-resource-mode-'+mode,name:'Educational resource mode: '+mode,callback:async()=>{
      await this.setEducationalResourceMode(mode);new Notice('Educational resources: '+mode);
    }});
    this.addCommand({id:'education-resource-report',name:'گزارش منابع محلی بخش آموزش',callback:()=>{
      this.educationalResources.samplePressure();
      const modal=new Modal(this.app);modal.titleEl.setText('Learning Coach — Educational resources');
      modal.contentEl.createEl('pre',{text:JSON.stringify(this.educationalResources.report(),null,2)});modal.open();
    }});
    this.performanceManager = new LearningCoachPerformance.PerformanceManager({queue:()=>{
      const t=this.telemetry || this.researchRecorder?.telemetry;
      return t?.settings ? {bytes:t.queueBytes||0,limit:Number(t.settings.maxBufferedBytes),records:t.queue?.length||0,recordLimit:Number(t.settings.maxBufferedRecords)} : null;
    }});
    this.performanceManager.start();
    this.addCommand({id:'performance-report',name:'گزارش عملکرد محلی Learning Coach',callback:()=>{
      const modal=new Modal(this.app);modal.titleEl.setText('Learning Coach — Performance');
      modal.contentEl.createEl('p',{text:'آمار فرایند مشترک Obsidian است؛ زمان عملیات پلاگین جداگانه اندازه‌گیری می‌شود.'});
      modal.contentEl.createEl('pre',{text:JSON.stringify(this.getPerformanceReport(),null,2)});
      modal.open();
    }});
    for(const profile of ['observe','efficiency','balanced','performance'])this.addCommand({id:'performance-profile-'+profile,name:'Performance profile: '+profile,callback:()=>{
      this.performanceManager.setProfile(profile);new Notice('Performance: '+profile+' (until restart)');
    }});
    this.registerView(COURSE_HUB_VIEW_TYPE, leaf => new LearningCourseHubView(leaf, this));
    this.addSettingTab(new CoachSettingsTab(this.app, this));
    // Snapshot and historical recovery exports are strictly local and opt-in.
    this.snapshotManager = new VaultSnapshotManager(this);
    this.snapshotManager.register();
    // The private Obsidian File Recovery settings API is not stable.
    // Independent scheduled capture works without rewriting core settings.
    this.app.workspace.onLayoutReady(() => void this.snapshotManager.startAutomatic());
    this.addRibbonIcon('book-open', 'مرکز آموزش', () => this.openHub());
    this.addCommand({ id: 'open-course-library', name: 'باز کردن مرکز آموزش', callback: () => this.openHub() });
    // Keep existing commands for upgrades, shortcuts and user muscle memory.
    this.addCommand({ id: 'start-contextual-markdown-coach', name: 'شروع / ادامه آموزش Markdown', callback: () => this.startCourse('markdown') });
    this.addCommand({ id: 'restart-contextual-markdown-coach', name: 'شروع دوباره آموزش Markdown؛ یادداشت‌ها حفظ می‌شوند', callback: () => this.startCourse('markdown', true) });
    this.addCommand({ id: 'stop-contextual-markdown-coach', name: 'بستن مربی شناور', callback: () => this.stop(true) });
    // Telemetry is isolated: a recorder failure must not block lessons or notes.
    this.researchRecorder = new EmbeddedSchoolResearchRecorder(this);
    try { await this.researchRecorder.onload(); }
    catch (error) { console.error('[School Research Recorder] Embedded startup failed; the coach stays available.', error); }

    // Compatibility bridge: the signed updater and assignment client use the same
    // host-facing telemetry contract while the recorder remains independently hosted.
    this.telemetry = this.researchRecorder.telemetry;
    this.updater = new PluginAutoUpdater.AutoUpdater(this);
    this.managedPluginClient = new AssignedPluginsClient.Client(this);
    try { await this.updater.onload(); }
    catch (error) { console.error('[Learning Coach Updater] Startup deferred safely.', error); }

    this.app.workspace.onLayoutReady(async () => {
      if (this.unloading) return;
      const saved = this.data.courses[this.activeCourseId];
      const updaterState = this.data.updater || {};
      // A manual update records this durable marker before replacing files.
      // Restore the active lesson only after the new runtime and workspace are ready.
      if (updaterState.resume_tutorial_after_update === true && saved?.active && saved?.stage !== 'FINISHED') {
        try {
          await this.startCourse(this.activeCourseId, false);
          if (this.data.updater) {
            this.data.updater.resume_tutorial_after_update = false;
            await this.saveQueued(this.data);
          }
        } catch (error) {
          console.error('[Learning Center] Tutorial resume after update was deferred.', error);
        }
      } else if (this.settings.autoResume && saved?.active) {
        // The library opens first during ordinary restarts; the learner chooses the course.
        await this.openHub();
      }
    });
  }

  async setEducationalResourceMode(mode) {
    if(this.unloading)return;
    this.educationalResources.setMode(mode);this.data.educationResourceMode=mode;
    try{await this.saveQueued(this.data);}catch(error){this.reportError(error);}
  }

  async setResearchEnabled(enabled) {
    if(this.unloading)return;
    const next=Boolean(enabled);
    if(next===this.settings.researchEnabled)return;
    this.settings.researchEnabled=next;
    await this.saveSettings();
    if(next)await this.researchRecorder?.enableResearch();
    else await this.researchRecorder?.disableResearch();
  }

  // Legacy public entry point: start(false) and start(true) still launch Markdown.
  async start(reset = false) { return this.startCourse('markdown', reset); }

  async openHub() {
    if (this.unloading) return;
    try {
      const existing = this.app.workspace.getLeavesOfType(COURSE_HUB_VIEW_TYPE);
      if (existing.length) {
        await this.app.workspace.revealLeaf(existing[0]);
        this.refreshHub();
        return;
      }
      const getLeaf = this.settings.librarySide === 'left' ? 'getLeftLeaf' : 'getRightLeaf';
      // true requests a new leaf so existing Sidebar views are not overwritten.
      const leaf = this.app.workspace[getLeaf]?.(true);
      if (!leaf) { new Notice('پنل کناری در این چیدمان در دسترس نیست.'); return; }
      await leaf.setViewState({ type: COURSE_HUB_VIEW_TYPE, active: true });
      await this.app.workspace.revealLeaf(leaf);
      this.refreshHub();
    } catch (error) { this.reportError(error); }
  }

  async relocateHub() {
    // Explicit user setting change: detach only this plugin's view, not other panes.
    this.app.workspace.detachLeavesOfType(COURSE_HUB_VIEW_TYPE);
    await this.openHub();
  }

  refreshHub() {
    if (this.unloading) return;
    for (const leaf of this.app.workspace.getLeavesOfType(COURSE_HUB_VIEW_TYPE) || []) {
      if (leaf.view?.getViewType?.() === COURSE_HUB_VIEW_TYPE) leaf.view.render?.();
    }
  }

  async startCourse(id, reset = false) {
    if (this.unloading || this.transitioning) return;
    const definition = getCourseDefinition(id);
    if (!isCourseAvailable(id)) { new Notice('این دوره هنوز آماده نشده است.'); return; }
    if (this.controller && this.activeCourseId === id && !reset) {
      this.controller.minimized = false;
      this.controller.card?.removeClass('is-minimized');
      this.controller.scheduleReposition();
      this.refreshHub();
      return;
    }
    this.transitioning = true;
    try {
      // Persist the old course before switching. One floating Coach runs at a time.
      if (this.controller) {
        this.controller.state.active = false;
        await this.controller.persistState();
        this.controller.destroy();
        this.controller = null;
      }
      const generation = ++this.generation;
      this.activeCourseId = id;
      this.data.activeCourseId = id;
      const lessons = definition.lessonBuilder();
      const saved = reset ? DEFAULT_STATE : this.data.courses[id];
      const state = normalizeState(saved, DEFAULT_STATE, lessons.map(lesson => lesson.id));
      state.active = true;
      let previousCompleted=new Set(state.completed||[]);
      const controller = new TutorialController(this, state, next => {
        if (generation !== this.generation || this.unloading) return Promise.resolve();
        const completed=new Set(next.completed||[]);
        for(const lessonId of completed)if(!previousCompleted.has(lessonId)){
          const assistance=next.assisted?.[lessonId]||[];
          this.researchRecorder?.telemetry?.rQualityExercise?.(assistance.some(kind=>kind==='exercise'||kind==='hint'||kind==='question'));
        }
        previousCompleted=completed;
        this.data.courses[id] = next;
        // Keep the old field up to date for backward-compatible backups.
        if (id === 'markdown') this.data.tutorial = next;
        this.data.activeCourseId = id;
        const pending = this.saveQueued(this.data);
        // Course milestones are semantic telemetry, only while logging.
        this.researchRecorder?.recordLearningEvent('learning_progress', {
          course_id: id, lesson_id: lessons[next.lessonIndex]?.id ?? null,
          stage: next.stage, completed_count: next.completed?.length ?? 0,
        });
        this.refreshHub();
        return pending;
      }, definition);
      this.controller = this.addChild(controller);
      try { await controller.start();
        this.researchRecorder?.recordLearningEvent('learning_course_started', {course_id: id, restarted: Boolean(reset)});
      }
      catch (error) { this.reportError(error); controller.destroy(); }
      this.refreshHub();
    } finally { this.transitioning = false; }
  }

  async stop(userInitiated = true) {
    const controller = this.controller;
    let saving = Promise.resolve();
    if (userInitiated) {
      if (controller) {
        controller.state.active = false;
        saving = controller.persistState();
      } else if (this.data.courses?.[this.activeCourseId]) {
        this.data.courses[this.activeCourseId].active = false;
        if (this.activeCourseId === 'markdown') this.data.tutorial = this.data.courses.markdown;
        saving = this.saveQueued(this.data);
      }
    }
    controller?.destroy();
    if (userInitiated) this.researchRecorder?.recordLearningEvent('learning_course_closed', {course_id: this.activeCourseId});
    this.controller = null;
    ++this.generation;
    try { await saving; } catch (error) { this.reportError(error); }
    this.refreshHub();
  }

  async saveSettings() {
    this.data.settings = { ...this.settings };
    try { await this.saveQueued(this.data); } catch (error) { this.reportError(error); }
  }

  reportError(error) {
    console.error('[Learning Center]', error);
    new Notice('اجرای این عمل ناموفق بود؛ داده‌های قبلی را پاک نکردم. دوباره تلاش کن.');
  }
  getPerformanceReport() { return this.performanceManager?.report() ?? null; }
  onunload() {
    this.unloading = true;
    this.educationalResources?.close();
    this.performanceManager?.stop();
    this.snapshotManager?.stopAutomatic();
    try { this.updater?.onunload(); } catch (error) { console.error('[Learning Coach Updater] Shutdown cleanup failed.', error); }
    try { this.researchRecorder?.onunload(); }
    catch (error) { console.error('[School Research Recorder] Embedded shutdown failed.', error); }
    this.stop(false);
    this.app.workspace.detachLeavesOfType(COURSE_HUB_VIEW_TYPE);
  }
}

class CoachSettingsTab extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.setAttribute('dir', 'rtl');
    containerEl.createEl('h2', { text: 'مرکز آموزش' });
    new Setting(containerEl).setName('محل فهرست دوره‌ها').setDesc('مرکز آموزش در کدام Sidebar باز شود؟')
      .addDropdown(dropdown => dropdown.addOptions({ right: 'پنل راست', left: 'پنل چپ' })
        .setValue(this.plugin.settings.librarySide)
        .onChange(async value => {
          if (value === this.plugin.settings.librarySide) return;
          this.plugin.settings.librarySide = value === 'left' ? 'left' : 'right';
          await this.plugin.saveSettings();
          await this.plugin.relocateHub();
        }));
    new Setting(containerEl).setName('باز کردن مرکز آموزش').setDesc('فهرست دوره‌ها را در پنل کناری نشان بده.')
      .addButton(button => button.setButtonText('نمایش دوره‌ها').onClick(() => this.plugin.openHub()));
    new Setting(containerEl).setName('سرعت نمایش نمونه').addDropdown(dropdown => dropdown
      .addOptions({ slow: 'آهسته', normal: 'معمولی', instant: 'بدون انیمیشن' }).setValue(this.plugin.settings.demoSpeed)
      .onChange(async value => { this.plugin.settings.demoSpeed = value; await this.plugin.saveSettings(); }));
    new Setting(containerEl).setName('نمایش مرکز آموزش پس از بازشدن آبسیدین').setDesc('اگر آخرین دوره ناتمام باز مانده باشد، ابتدا فهرست دوره‌ها باز می‌شود؛ خود مربی با انتخاب دوره ظاهر می‌شود.')
      .addToggle(toggle => toggle.setValue(this.plugin.settings.autoResume)
        .onChange(async value => { this.plugin.settings.autoResume = value; await this.plugin.saveSettings(); }));
    new Setting(containerEl).setName('جای ثابت مربی').setDesc('اگر خاموش باشد، مربی متناسب با فضای آزاد حرکت می‌کند.')
      .addToggle(toggle => toggle.setValue(this.plugin.settings.fixedPosition)
        .onChange(async value => { this.plugin.settings.fixedPosition = value; await this.plugin.saveSettings(); this.plugin.controller?.scheduleReposition(); }));
    new Setting(containerEl).setName('ثبت پژوهشی').setDesc('با خاموش‌کردن، ثبت جدید، Retry و ارسال خودکار متوقف و درخواست‌های فعال لغو می‌شوند؛ داده‌های قبلی حذف یا پس‌گرفته نمی‌شوند. با روشن‌کردن دوباره، جلسه تازه آغاز و ارسال داده‌های قبلی دوباره مجاز می‌شود.')
      .addToggle(toggle=>toggle.setValue(this.plugin.settings.researchEnabled).onChange(async value=>{await this.plugin.setResearchEnabled(value);}));
    new Setting(containerEl).setName('مدیریت منابع بخش آموزش').setDesc('تنظیم خودکار پیش‌فرض است؛ فقط کارهای اختیاری آموزشی، بدون تغییر در ذخیره‌سازی یا ثبت پژوهشی.')
      .addDropdown(d=>d.addOptions({adaptive:'Adaptive — خودکار',efficiency:'Efficiency — کم‌مصرف',balanced:'Balanced — متعادل',performance:'Performance — سریع‌تر',observe:'Observe — مشاهده'}).setValue(this.plugin.educationalResources.adaptive.mode).onChange(mode=>this.plugin.setEducationalResourceMode(mode)));
    // Keep recorder settings accessible without a second settings page.

const recorder = this.plugin.researchRecorder;
if (recorder) {
    new Setting(containerEl).setName('تلاش دوبارهٔ ارسال')
        .addButton(button => button.setButtonText('ارسال').onClick(async () => {
            button.setDisabled(true);
            try { await recorder.telemetry?.retryPendingUploads({ showNotice: false }); }
            catch (error) { console.error('[School Research Recorder] Manual retry failed.', error); }
            finally { button.setDisabled(false); }
        }));
}

    this.plugin.snapshotManager?.renderSettings(containerEl);

    containerEl.createEl('h3', { text: 'افزونه‌های تخصیص‌یافته از سرور' });
    new Setting(containerEl)
      .setName('مشاهده پیشنهادهای مدیر')
      .setDesc('فهرست افزونه‌های اختصاص‌داده‌شده را ببین. هیچ افزونه‌ای بدون تأیید صریح تو نصب یا غیرفعال نمی‌شود.')
      .addButton(button => button.setButtonText('مشاهده پیشنهادها').onClick(() => {
        new AssignedPluginsModal(this.app, this.plugin).open();
      }));

    containerEl.createEl('h3', { text: 'به‌روزرسان امن افزونه' });
    const updater = this.plugin.updater;
    const updaterState = this.plugin.data?.updater || {};
    const updaterStatusLabels = {
      unknown: 'بررسی نشده',
      checking: 'در حال بررسی',
      available: 'نسخه جدید موجود است',
      downloading: 'در حال دریافت و نصب',
      deferred: 'به تعویق افتاده',
      up_to_date: 'آخرین نسخه نصب است',
      outside_rollout: 'هنوز در گروه انتشار نیست',
      installed_pending_restart: 'نصب شد؛ راه‌اندازی مجدد لازم است',
      reloading: 'در حال بارگذاری مجدد',
      installed: 'نصب موفق',
      rolled_back: 'بازگشت به نسخه قبلی',
      rollback_failed: 'خطای بازگردانی',
    };
    const updateStatus = updaterStatusLabels[updaterState.update_status] || updaterState.update_status || 'بررسی نشده';
    const updateDetails = [
      `نسخه نصب‌شده: ${this.plugin.manifest?.version || 'نامشخص'}`,
      `کانال: ${updaterState.channel || updater?.channel || 'stable'}`,
      `وضعیت: ${updateStatus}`,
      updaterState.pending_version ? `نسخه در انتظار: ${updaterState.pending_version}` : null,
      updaterState.last_check_utc ? `آخرین بررسی: ${new Date(updaterState.last_check_utc).toLocaleString()}` : null,
      updaterState.last_error_code ? `کد خطا: ${updaterState.last_error_code}` : null,
    ].filter(Boolean).join(' · ');
    containerEl.createEl('p', { text: updateDetails });

    new Setting(containerEl)
      .setName('کانال انتشار')
      .setDesc('Stable برای انتشار عمومی؛ Pilot برای آزمایش نسخه‌های آزمایشی.')
      .addDropdown(dropdown => dropdown
        .addOptions({ stable: 'Stable', pilot: 'Pilot' })
        .setValue(['stable', 'pilot'].includes(updater?.channel) ? updater.channel : 'stable')
        .onChange(async value => {
          if (!updater || !['stable', 'pilot'].includes(value)) return;
          updater.channel = value;
          await updater.persistState({ channel: value, pending_version: null, update_status: 'unknown' });
          this.display();
        }));

    new Setting(containerEl)
      .setName('بررسی و نصب به‌روزرسانی')
      .setDesc('نسخه‌ها با امضای Ed25519 و SHA-256 بررسی می‌شوند. ثبت پژوهشی پیش از نصب به‌صورت امن متوقف و پس از آن بازیابی می‌شود.')
      .addButton(button => {
        button.setButtonText('بررسی و به‌روزرسانی');
        button.setDisabled(!updater);
        button.onClick(async () => {
          if (!updater) { new Notice('به‌روزرسان در این محیط در دسترس نیست.'); return; }
          button.setDisabled(true);
          button.setButtonText('در حال بررسی...');
          try {
            const result = await updater.checkForUpdates({ manual: true });
            if (result?.status === 'updated') new Notice(`نسخه ${result.version || ''} با موفقیت نصب شد.`);
            else if (result?.status === 'installed_pending_restart') new Notice('فایل‌های نسخه جدید نصب شدند؛ Obsidian را راه‌اندازی مجدد کن.');
            else if (result?.status === 'up_to_date') new Notice('نسخه فعلی آخرین نسخه است.');
            else if (result?.status === 'outside_rollout') new Notice('این نصب هنوز در گروه انتشار این نسخه قرار ندارد.');
            else if (result?.status === 'deferred') new Notice(`به‌روزرسانی ایمن به تعویق افتاد: ${result.error || 'خطای نامشخص'}`);
            else if (result?.status === 'already_handled') new Notice('این انتشار قبلاً پردازش شده است.');
            else if (result?.status === 'busy' || result?.status === 'already_checking') new Notice('یک عملیات به‌روزرسانی دیگر در حال اجراست.');
            else if (result?.status === 'unavailable') new Notice('به‌روزرسان در این محیط در دسترس نیست.');
            else new Notice(`وضعیت بررسی: ${result?.status || 'نامشخص'}`);
          } catch (error) {
            new Notice(`بررسی به‌روزرسانی ناموفق بود: ${String(error?.message || error)}`);
          } finally {
            if (!this.plugin.unloading) this.display();
          }
        });
      });

    new Setting(containerEl).setName('شروع دوباره آموزش Markdown')
      .setDesc('فقط پیشرفت این دوره از ابتدا شروع می‌شود؛ یادداشت‌های ساخته‌شده حذف نمی‌شوند.')
      .addButton(button => {
        button.setButtonText('ری‌استارت دوره');
        button.buttonEl?.addClass('mod-warning');
        button.onClick(async () => {
          await this.plugin.startCourse('markdown', true);
          new Notice('آموزش Markdown از ابتدا شروع شد؛ یادداشت‌ها حفظ شدند.');
        });
      });
  }
}

