// ---- 10-plugin-and-settings.js ----
// ============================================================================
// Plugin lifecycle, course-specific progress, native Sidebar View and Settings.
// Previous v5.8.2 data.tutorial is migrated into data.courses.markdown once.
// ============================================================================
class MarkdownLearningCoachV5Plugin extends Plugin {
  async onload() {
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
    this.snapshotIdentity = new SnapshotTelemetryIdentity(this);
    this.snapshotManager = new VaultSnapshotManager(this);
    this.snapshotManager.register();
    for(const mode of LearningCoachResources.resourceModes)this.addCommand({id:'education-resource-mode-'+mode,name:'Educational resource mode: '+mode,callback:async()=>{
      await this.setEducationalResourceMode(mode);new Notice('Educational resources: '+mode);
    }});
    this.addCommand({id:'education-resource-report',name:'گزارش منابع محلی بخش آموزش',callback:()=>{
      this.educationalResources.samplePressure();
      const modal=new Modal(this.app);modal.titleEl.setText('Learning Coach — Educational resources');
      modal.contentEl.createEl('pre',{text:JSON.stringify(this.educationalResources.report(),null,2)});modal.open();
    }});
    this.registerView(COURSE_HUB_VIEW_TYPE, leaf => new LearningCourseHubView(leaf, this));
    this.addSettingTab(new CoachSettingsTab(this.app, this));
    this.addCommand({id:'open-native-file-recovery',name:'باز کردن بازیابی محلی فایل‌ها',callback:()=>{
      const settings = this.app.setting;
      if (settings?.openTabById && settings?.open && this.app.internalPlugins?.plugins?.['file-recovery']?.enabled) {
        settings.open();
        settings.openTabById('file-recovery');
      } else new Notice('در تنظیمات Obsidian، افزونهٔ اصلی File Recovery را فعال و بخش Snapshots را باز کن.');
    }});
    this.addRibbonIcon('book-open', 'مرکز آموزش', () => this.openHub());
    this.addCommand({ id: 'open-course-library', name: 'باز کردن مرکز آموزش', callback: () => this.openHub() });
    // Keep existing commands for upgrades, shortcuts and user muscle memory.
    this.addCommand({ id: 'start-contextual-markdown-coach', name: 'شروع / ادامه آموزش Markdown', callback: () => this.startCourse('markdown') });
    this.addCommand({ id: 'restart-contextual-markdown-coach', name: 'شروع دوباره آموزش Markdown؛ یادداشت‌ها حفظ می‌شوند', callback: () => this.startCourse('markdown', true) });
    this.addCommand({ id: 'stop-contextual-markdown-coach', name: 'بستن مربی شناور', callback: () => this.stop(true) });
    this.app.workspace.onLayoutReady(async () => {
      if (this.unloading) return;
      initializeStudy(this);
      void this.snapshotManager.startAutomatic().catch(error => {
        console.error('[Learning Coach Snapshot] Automatic startup failed; queued archives remain intact.', error);
      });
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
      const controller = new TutorialController(this, state, next => {
        if (generation !== this.generation || this.unloading) return Promise.resolve();
        this.data.courses[id] = next;
        // Keep the old field up to date for backward-compatible backups.
        if (id === 'markdown') this.data.tutorial = next;
        this.data.activeCourseId = id;
        const pending = this.saveQueued(this.data);
        this.study?.record('progress');
        this.refreshHub();
        return pending;
      }, definition);
      this.controller = this.addChild(controller);
      try { await controller.start();
        this.study?.record('course_start');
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
    if (userInitiated && controller) this.study?.record('course_close');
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
  onunload() {
    this.unloading = true;
    this.educationalResources?.close();
    this.snapshotManager?.stopAutomatic();
    this.study?.stop();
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
    new Setting(containerEl).setName('مدیریت منابع بخش آموزش').setDesc('تنظیم خودکار پیش‌فرض است؛ فقط کارهای اختیاری آموزشی، بدون تغییر در ذخیره‌سازی یا ثبت رویدادها.')
      .addDropdown(d=>d.addOptions({adaptive:'Adaptive — خودکار',efficiency:'Efficiency — کم‌مصرف',balanced:'Balanced — متعادل',performance:'Performance — سریع‌تر',observe:'Observe — مشاهده'}).setValue(this.plugin.educationalResources.adaptive.mode).onChange(mode=>this.plugin.setEducationalResourceMode(mode)));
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

