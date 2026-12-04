// ---- 16-course-studio.js ----
class CourseStudioModal extends Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.draft = null;
    this.original = null;
    this.index = 0;
  }

  onOpen() {
    this.modalEl.addClass('mlcs-modal');
    this.containerEl.addClass('mlcs-container');
    this.contentEl.setAttribute('dir', 'rtl');
    this.showLibrary();
  }

  onClose() {
    this.contentEl.empty();
    if (this.plugin.courseStudio === this) this.plugin.courseStudio = null;
  }

  view(title) {
    this.contentEl.empty();
    this.contentEl.createEl('h2', { text: title });
    this.status = this.contentEl.createEl('p', { cls: 'mlcs-message', attr: { role: 'status' } });
    return this.contentEl;
  }

  message(text, error = false) {
    this.status.setText(text);
    this.status.toggleClass('is-error', error);
  }

  button(parent, title, action, { primary = false, cls = '' } = {}) {
    const button = parent.createEl('button', { cls: primary ? `mod-cta ${cls}` : cls, text: title, attr: { type: 'button' } });
    button.addEventListener('click', () => action(button));
    return button;
  }

  toolbar(parent) { return parent.createDiv({ cls: 'mlcs-actions' }); }

  showLibrary(message = '') {
    const el = this.view('مدیریت دوره‌ها');
    if (message) this.message(message);
    const actions = this.toolbar(el);
    this.button(actions, 'ساخت دوره', () => this.newCourse(), { primary: true, cls: 'mlcs-new' });
    const input = actions.createEl('input', { cls: 'mlcs-file', attr: { type: 'file', accept: '.json,application/json', 'aria-label': 'فایل دوره' } });
    input.hidden = true;
    const upload = this.button(actions, 'وارد کردن فایل', () => input.click(), { cls: 'mlcs-import' });
    this.button(actions, 'دانلود نمونه', () => this.download(COURSE_PACKAGE_EXAMPLE));
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      upload.disabled = true;
      try {
        if (file.size > CoursePackages.MAX_FILE_BYTES) throw new Error('حجم فایل دوره باید کمتر از ۲۵۶ کیلوبایت باشد.');
        const pack = CoursePackages.parse(await file.text());
        if (!input.isConnected) return;
        this.edit(pack, true);
      } catch (error) {
        if (input.isConnected) this.message(error.message, true);
      } finally {
        if (input.isConnected) { input.value = ''; upload.disabled = false; }
      }
    });

    const list = el.createDiv({ cls: 'mlcs-list' });
    if (!this.plugin.coursePackages.length) {
      list.createEl('p', { cls: 'mlcs-empty', text: 'هنوز دوره‌ای اضافه نشده است. دوره‌ای بساز یا یک فایل .mlc.json وارد کن.' });
    }
    for (const pack of this.plugin.coursePackages) {
      const row = list.createDiv({ cls: 'mlcs-course', attr: { 'data-package-id': pack.id } });
      const heading = row.createDiv();
      heading.createEl('h3', { text: pack.title, attr: { dir: 'auto' } });
      heading.createEl('p', { cls: 'mlcs-muted', text: `${pack.lessons.length} گام` });
      const tools = this.toolbar(row);
      this.button(tools, 'ویرایش', () => this.edit(pack), { cls: 'mlcs-edit' });
      this.button(tools, 'خروجی فایل', () => this.download(pack), { cls: 'mlcs-export' });
      this.button(tools, 'حذف', () => this.confirmRemove(pack), { cls: 'mlcs-remove' });
    }
  }

  newCourse() {
    const occupied = new Set(this.plugin.coursePackages.map(pack => pack.id));
    let number = 1;
    while (occupied.has(`course-${number}`)) number += 1;
    this.edit({
      format: CoursePackages.FORMAT, version: CoursePackages.VERSION, id: `course-${number}`,
      title: '', description: '', lessons: [{ id: 'step-1', type: 'read', title: '', body: '', example: '' }],
    });
  }

  edit(pack, imported = false) {
    this.original = this.plugin.coursePackages.find(item => item.id === pack.id) || null;
    this.draft = JSON.parse(JSON.stringify(pack));
    this.index = 0;
    if (imported) this.showPreview(pack);
    else this.showEditor();
  }

  field(parent, label, value, change, { multiline = false, max = 6000, dir = 'auto', readonly = false, path = '' } = {}) {
    const row = parent.createEl('label', { cls: 'mlcs-field' });
    row.createSpan({ text: label });
    const input = row.createEl(multiline ? 'textarea' : 'input', { attr: {
      ...(multiline ? { rows: '3' } : { type: 'text' }),
      maxlength: String(max), dir, 'data-package-field': path,
    } });
    input.value = value ?? '';
    input.readOnly = readonly;
    input.addEventListener('input', () => change(input.value));
    input.addEventListener('input', () => input.removeAttribute('aria-invalid'));
    return input;
  }

  select(parent, label, choices, value, change, path = '') {
    const row = parent.createEl('label', { cls: 'mlcs-field' });
    row.createSpan({ text: label });
    const input = row.createEl('select', { attr: { 'data-package-field': path } });
    for (const [id, text] of choices) input.createEl('option', { text, attr: { value: id } });
    input.value = String(value);
    input.addEventListener('change', () => change(input.value));
    return input;
  }

  showEditor() {
    const pack = this.draft;
    const step = pack.lessons[this.index];
    const el = this.view(this.original ? 'ویرایش دوره' : 'طراحی دوره');
    const info = el.createDiv({ cls: 'mlcs-info' });
    this.field(info, 'عنوان دوره', pack.title, value => { pack.title = value; }, { max: 120, path: 'title' });
    this.field(info, 'شناسهٔ دوره', pack.id, value => { pack.id = value; }, { max: 48, dir: 'ltr', readonly: Boolean(this.original), path: 'id' });
    this.field(el, 'توضیح کوتاه', pack.description, value => { pack.description = value; }, { max: 600, path: 'description' });
    const editor = el.createDiv({ cls: 'mlcs-editor' });
    const picker = editor.createDiv({ cls: 'mlcs-picker' });
    this.select(picker, 'گام دوره', pack.lessons.map((item, index) => [String(index), `${index + 1} · ${item.title || 'گام بدون عنوان'}`]), this.index, value => {
      this.index = Number(value);
      this.showEditor();
    });
    const stepActions = this.toolbar(picker);
    const add = this.button(stepActions, 'افزودن گام', () => {
      const used = new Set(pack.lessons.map(item => item.id));
      let number = 1;
      while (used.has(`step-${number}`)) number += 1;
      pack.lessons.push({ id: `step-${number}`, type: 'read', title: '', body: '', example: '' });
      this.index = pack.lessons.length - 1;
      this.showEditor();
    }, { cls: 'mlcs-add-step' });
    add.disabled = pack.lessons.length >= CoursePackages.MAX_LESSONS;
    const move = offset => {
      const target = this.index + offset;
      [pack.lessons[this.index], pack.lessons[target]] = [pack.lessons[target], step];
      this.index = target;
      this.showEditor();
    };
    this.button(stepActions, 'جلوتر', () => move(-1)).disabled = this.index === 0;
    this.button(stepActions, 'عقب‌تر', () => move(1)).disabled = this.index === pack.lessons.length - 1;
    this.button(stepActions, 'برداشتن گام', () => {
      pack.lessons.splice(this.index, 1);
      this.index = Math.min(this.index, pack.lessons.length - 1);
      this.showEditor();
    }).disabled = pack.lessons.length === 1;

    const field = `lessons[${this.index}]`;
    const common = editor.createDiv({ cls: 'mlcs-info' });
    this.field(common, 'عنوان گام', step.title, value => { step.title = value; }, { max: 100, path: `${field}.title` });
    this.select(common, 'نوع گام', Object.entries(CoursePackages.TYPES), step.type, type => {
      const shared = { id: step.id, title: step.title, body: step.body, example: step.example, type };
      const defaults = {
        walkthrough: { pages: ['', ''] },
        quiz: { prompt: '', options: ['', ''], correctIndex: 0, feedback: '' },
        practice: { prompt: '', starter: '', checks: [{ kind: 'includes', value: '' }], hint: '' },
      };
      pack.lessons[this.index] = { ...shared, ...defaults[type] };
      this.showEditor();
    }, `${field}.type`);
    this.field(editor, step.type === 'read' ? 'متن گام' : 'توضیح گام (اختیاری)', step.body, value => { step.body = value; }, { multiline: true, path: `${field}.body` });
    this.field(editor, 'نمونه (اختیاری)', step.example, value => { step.example = value; }, { multiline: true, max: 3000, path: `${field}.example` });
    this.stepFields(editor, step, field);

    const actions = this.toolbar(el);
    this.button(actions, 'بررسی و پیش‌نمایش', () => {
      try { this.showPreview(CoursePackages.validate(pack)); }
      catch (error) { this.showValidation(error); }
    }, { primary: true, cls: 'mlcs-preview' });
    this.button(actions, 'انصراف از پیش‌نویس', () => this.showLibrary());
  }

  stepFields(editor, step, field) {
    if (step.type === 'walkthrough') {
      step.pages.forEach((value, i) => this.field(editor, `قدم ${i + 1}`, value, next => { step.pages[i] = next; },
        { multiline: true, max: 1600, path: `${field}.pages[${i}]` }));
      this.button(editor, 'افزودن قدم', () => { step.pages.push(''); this.showEditor(); }).disabled = step.pages.length >= 12;
      this.button(editor, 'برداشتن قدم آخر', () => { step.pages.pop(); this.showEditor(); }).disabled = step.pages.length <= 2;
    }
    if (step.type === 'quiz' || step.type === 'practice') {
      this.field(editor, step.type === 'quiz' ? 'پرسش' : 'دستور تمرین', step.prompt, value => { step.prompt = value; },
        { max: 600, path: `${field}.prompt` });
    }
    if (step.type === 'quiz') {
      step.options.forEach((value, i) => this.field(editor, `گزینهٔ ${i + 1}`, value, next => { step.options[i] = next; },
        { max: 240, path: `${field}.options[${i}]` }));
      const row = this.toolbar(editor);
      this.button(row, 'افزودن گزینه', () => { step.options.push(''); this.showEditor(); }).disabled = step.options.length >= 6;
      this.button(row, 'برداشتن گزینهٔ آخر', () => {
        step.options.pop();
        if (step.correctIndex >= step.options.length) step.correctIndex = 0;
        this.showEditor();
      }).disabled = step.options.length <= 2;
      this.select(editor, 'پاسخ درست', step.options.map((_, i) => [String(i), `گزینهٔ ${i + 1}`]), step.correctIndex,
        value => { step.correctIndex = Number(value); }, `${field}.correctIndex`);
      this.field(editor, 'بازخورد پاسخ درست (اختیاری)', step.feedback, value => { step.feedback = value; }, { max: 600 });
    }
    if (step.type === 'practice') {
      this.field(editor, 'متن شروع (اختیاری)', step.starter, value => { step.starter = value; }, { multiline: true });
      step.checks.forEach((check, i) => {
        const rule = editor.createDiv({ cls: 'mlcs-info mlcs-check-rule' });
        this.select(rule, `شرط ${i + 1}`, Object.entries(CoursePackages.CHECKS), check.kind, value => { check.kind = value; });
        this.field(rule, 'متن شرط', check.value, value => { check.value = value; }, { max: 600, path: `${field}.checks[${i}].value` });
      });
      const row = this.toolbar(editor);
      this.button(row, 'افزودن شرط', () => { step.checks.push({ kind: 'includes', value: '' }); this.showEditor(); }).disabled = step.checks.length >= 6;
      this.button(row, 'برداشتن شرط آخر', () => { step.checks.pop(); this.showEditor(); }).disabled = step.checks.length === 1;
      this.field(editor, 'راهنمای تمرین (اختیاری)', step.hint, value => { step.hint = value; }, { max: 600 });
    }
  }

  showValidation(error) {
    const match = /^lessons\[(\d+)\]/.exec(error.field || '');
    if (match && this.index !== Number(match[1])) {
      this.index = Number(match[1]);
      this.showEditor();
    }
    this.message(error.message, true);
    const control = [...this.contentEl.querySelectorAll('[data-package-field]')].find(input => input.getAttribute('data-package-field') === error.field);
    if (control) {
      control.setAttribute('aria-invalid', 'true');
      control.focus();
    }
  }

  showPreview(pack) {
    const replacement = this.plugin.coursePackages.find(item => item.id === pack.id) || null;
    const el = this.view('پیش‌نمایش دوره');
    el.createEl('h3', { text: pack.title, attr: { dir: 'auto' } });
    if (pack.description) el.createEl('p', { text: pack.description, attr: { dir: 'auto' } });
    if (replacement) {
      const saved = this.plugin.data.courses[CoursePackages.key(pack.id)];
      const current = new Set(saved?.completed || []);
      const kept = CoursePackages.reconcileProgress(replacement, pack, saved).completed.length;
      el.createEl('p', { cls: 'mlcs-replace', text: `این فایل جای دورهٔ «${replacement.title}» را می‌گیرد. ${kept} از ${current.size} گامِ کامل‌شده حفظ می‌شود.` });
    }
    let preview;
    const draw = value => {
      preview.empty();
      const step = pack.lessons[Number(value)];
      preview.createEl('h4', { text: step.title, attr: { dir: 'auto' } });
      renderPackagedStep(preview, step, {
        listen: (element, event, handler) => element.addEventListener(event, handler),
        finish: () => this.message('این گام در پیش‌نمایش کامل شد.'),
      });
    };
    this.select(el, 'گام پیش‌نمایش', pack.lessons.map((step, index) => [String(index), `${index + 1} · ${step.title}`]), 0, draw);
    preview = el.createDiv({ cls: 'mlcs-preview-panel' });
    draw(0);
    const actions = this.toolbar(el);
    this.button(actions, replacement ? 'به‌روزرسانی دوره' : 'افزودن به آموزش‌ها', button => this.commit(button, pack.id, replacement, pack),
      { primary: true, cls: 'mlcs-save' });
    this.button(actions, 'برگشت به ویرایش', () => this.showEditor());
    this.button(actions, 'خروجی فایل', () => this.download(pack));
  }

  confirmRemove(pack) {
    const el = this.view('حذف دوره');
    el.createEl('p', { text: `دورهٔ «${pack.title}» و پیشرفت آن از این افزونه پاک می‌شود.` });
    const actions = this.toolbar(el);
    this.button(actions, 'حذف دوره و پیشرفت', button => this.commit(button, pack.id, pack, null), { cls: 'mod-warning mlcs-confirm-remove' });
    this.button(actions, 'انصراف', () => this.showLibrary());
  }

  async commit(button, id, existing, pack) {
    button.disabled = true;
    this.message('در حال ذخیره…');
    try {
      await this.plugin.reviseCoursePackage(id, existing, pack);
      if (button.isConnected) this.showLibrary(pack ? 'دوره در مرکز آموزش ذخیره شد.' : 'دوره حذف شد.');
    } catch (error) {
      if (button.isConnected) this.message(error.message, true);
    } finally { button.disabled = false; }
  }

  download(pack) {
    const url = URL.createObjectURL(new Blob([CoursePackages.serialize(pack)], { type: 'application/json' }));
    const anchor = this.contentEl.createEl('a', { attr: { href: url, download: `${pack.id}.mlc.json` } });
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
