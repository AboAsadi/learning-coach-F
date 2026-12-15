// ---- 15-course-hub.js ----
// ============================================================================
// Native Obsidian Sidebar View — course library, separate from the floating Coach.
// No markup or script is written to a learner's Markdown notes by this view.
// ============================================================================
class LearningCourseHubView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.courseMetadata = new Map();
  }
  getViewType() { return COURSE_HUB_VIEW_TYPE; }
  getDisplayText() { return 'مرکز آموزش'; }
  getIcon() { return 'book-open'; }
  async onOpen() {
    this.contentEl.setAttribute('dir', 'rtl');
    this.contentEl.addClass('mlh-library');
    this.registerDomEvent(this.contentEl, 'click', async event => {
      const button = event.target?.closest?.('button[data-course-id]');
      if (!button || !this.contentEl.contains(button) || button.disabled) return;
      const id = button.getAttribute('data-course-id');
      if (!isCourseAvailable(id)) return;
      button.disabled = true;
      try { await this.plugin.startCourse(id); }
      catch (error) { this.plugin.reportError(error); }
      finally { if (button.isConnected) button.disabled = false; }
    });
    this.render();
  }
  async onClose() {
    this.courseMetadata.clear();
    this.contentEl.removeClass('mlh-library');
  }
  render() {
    const resources=this.plugin.educationalResources;
    return resources ? resources.measureInteractive(()=>this.renderContent()) : this.renderContent();
  }
  renderContent() {
    const el = this.contentEl;
    if (!el) return;
    el.empty();
    const header = el.createDiv({ cls: 'mlh-header' });
    const brand = header.createDiv({ cls: 'mlh-brand' });
    brand.createEl('img', { cls: 'mlh-logo', attr: { src: MLL_COACH_LOGO_DATA_URL, alt: '' } });
    const names = brand.createDiv({ cls: 'mlh-brand-copy' });
    names.createDiv({ cls: 'mlh-eyebrow', text: 'LEARNING CENTER' });
    names.createEl('h2', { text: 'مرکز آموزش' });
    header.createEl('p', { cls: 'mlh-header-desc', text: 'یک آموزش را انتخاب کن؛ مربی در همان محیط آبسیدین همراهت می‌شود.' });

    for (const group of new Set(COURSE_CATALOG.map(course => course.group))) {
      const groupEl = el.createDiv({ cls: 'mlh-group' });
      groupEl.createEl('h3', { text: group });
      for (const course of COURSE_CATALOG.filter(course => course.group === group)) {
        const available = isCourseAvailable(course.id);
        const card = groupEl.createDiv({ cls: `mlh-course ${available ? 'is-available' : 'is-planned'}` });
        const top = card.createDiv({ cls: 'mlh-course-top' });
        const icon = top.createSpan({ cls: 'mlh-course-icon', attr: { 'aria-hidden': 'true' } });
        try { setIcon(icon, course.icon); } catch (_) { icon.setText('✦'); }
        const title = top.createDiv({ cls: 'mlh-course-copy' });
        title.createEl('h4', { text: course.title });
        title.createDiv({ cls: 'mlh-course-subtitle', text: course.subtitle });
        top.createSpan({ cls: 'mlh-course-length', text: course.lengthLabel });
        card.createEl('p', { cls: 'mlh-course-description', text: course.description });
        if (available) {
          if (!this.courseMetadata.has(course.id)) {
            const lessons = course.lessonBuilder();
            this.courseMetadata.set(course.id, { length: lessons.length, validIds: new Set(lessons.map(lesson => lesson.id)) });
          }
          const { length, validIds } = this.courseMetadata.get(course.id);
          const state = this.plugin.data.courses?.[course.id];
          const completed = new Set(Array.isArray(state?.completed) ? state.completed : []);
          const done = [...completed].filter(id => validIds.has(id)).length;
          const percent = Math.round(100 * done / Math.max(1, length));
          const progress = card.createDiv({ cls: 'mlh-progress' });
          const label = progress.createDiv({ cls: 'mlh-progress-label' });
          label.createSpan({ text: `${done} از ${length} گام` });
          label.createSpan({ text: `${percent}٪` });
          const rail = progress.createDiv({ cls: 'mlh-progress-rail', attr: { role: 'progressbar', 'aria-label': `پیشرفت ${course.title}`, 'aria-valuemin': '0', 'aria-valuemax': String(length), 'aria-valuenow': String(done) } });
          rail.createDiv({ cls: 'mlh-progress-fill', attr: { style: `width:${percent}%` } });
          const isCurrent = this.plugin.controller && this.plugin.activeCourseId === course.id;
          card.createEl('button', { cls: 'mlh-launch', text: done >= length ? 'مرور دوره' : isCurrent ? 'باز کردن مربی' : done || state?.lessonIndex ? 'ادامه آموزش' : 'شروع آموزش', attr: { type: 'button', 'data-course-id': course.id, 'aria-label': `${course.title}، ${done} گام انجام شده` } });
        } else card.createDiv({ cls: 'mlh-coming', text: 'به‌زودی' });
      }
    }
    el.createDiv({ cls: 'mlh-footnote', text: 'پیشرفت دوره‌ها جدا ذخیره می‌شود؛ بستن مربی آن را پاک نمی‌کند.' });
  }
}

