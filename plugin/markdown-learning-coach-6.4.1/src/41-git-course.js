// ---- 41-git-course.js ----
function buildGitLessons() {
  const branch = 'team/mascot';
  const original = 'نام ربات · هنوز انتخاب نشده';
  const changed = 'نام ربات · جرقه';
  const file = 'README.md';
  const source = 'Source Control';
  const pulls = 'GitHub Pull Requests';
  const preview = (panel = source, head = 'main', lines = [original]) => ({ panel, head, lines });
  const scene = (view, prompt, area, action, wrong, hint, feedback) => ({
    ...view, prompt, area, action, wrong, hint, feedback,
  });
  const lesson = (id, title, overview, simulation, practice, correct, wrong, explanation) => ({
    id, title, overview, simulation, practice, questionOnly: true,
    question: {
      q: practice.check,
      options: (id === 'first-commit' || id === 'publish' || id === 'bring-home')
        ? [{ ...wrong, id: 'retry' }, { label: correct, id: 'right', correct: true }]
        : [{ label: correct, id: 'right', correct: true }, { ...wrong, id: 'retry' }],
      feedback: explanation,
    },
  });
  const retry = (label, feedback) => ({ label, feedback });
  return [
    lesson('open-git', 'مأموریت آزمایشگاه ربات‌ها', 'اسم ربات باشگاه را پیشنهاد بده و تغییرت را به تیم برسان. اول برای پوشهٔ تمرینی یک تاریخچه می‌سازیم.', [
      scene(preview('Explorer', '', [original]), 'در نوار سمت چپ، Source Control را باز کن.', 'rail', source,
        retry('Extensions', 'Extensions برای نصب افزونه‌هاست.'), 'آیکون شاخه در نوار سمت چپ را پیدا کن.', 'پنل Source Control باز شد.'),
      scene(preview(source, '', [original]), 'برای همین پوشه مخزن بساز.', 'panel', 'Initialize Repository',
        retry('Publish to GitHub', 'Publish to GitHub برای انتشار است. اول یک مخزن محلی بساز.'), 'پوشهٔ تمرینی را باز کرده‌ایم. روی Initialize Repository بزن.', 'Git حالا می‌تواند تغییرات این پوشه را ثبت کند.'),
    ], {
      steps: ['در VS Code با File → Open Folder پوشه‌ای خالی به اسم club-mascot باز کن.', 'در Explorer با New File فایل README.md را بساز. داخلش یک خط بنویس و آن را ذخیره کن.', 'در Source Control روی Initialize Repository بزن.'],
      sample: original, evidence: 'فایل README.md در بخش Changes دیده می‌شود.',
      check: 'فعلاً مخزن کجاست؟',
    }, 'روی همین رایانه', retry('روی GitHub', 'تا پروژه را منتشر نکنی، مخزن روی رایانهٔ خودت است.'), 'Git تاریخچه را روی رایانه نگه می‌دارد. GitHub جایی است که نسخهٔ مشترک را نگه می‌داریم.'),
    lesson('first-commit', 'اولین نسخه را ثبت کن', 'فایل را اول ببین، بعد برای ثبت انتخابش کن و در آخر یک پیام کوتاه بنویس.', [
      scene(preview(), 'فایل تازه را در Changes باز کن و نگاهش کن.', 'panel', file,
        retry('Commit', 'اول ببین چه فایلی قرار است ثبت شود.'), 'روی نام فایل در بخش Changes کلیک کن.', 'تغییر فایل در پنجرهٔ مقایسه باز شد.'),
      scene(preview(source, 'main', ['+ ' + original]), 'فقط README.md را برای ثبت انتخاب کن.', 'file-tools', '+ Stage Changes',
        retry('Discard Changes', 'Discard تغییر را دور می‌اندازد. می‌خواهیم این فایل را نگه داریم.'), 'علامت + کنار فایل را پیدا کن.', 'فایل به Staged Changes رفت.'),
      scene({ ...preview(source, 'main', ['+ ' + original]), group: 'Staged Changes', message: 'Add club README' },
        'پیام نمونه آماده است. نسخه را ثبت کن.', 'panel', 'Commit',
        retry('Push', 'اول نسخه‌ای را روی رایانه ثبت کن تا چیزی برای فرستادن داشته باشی.'), 'دکمهٔ Commit زیر پیام است.', 'نسخهٔ اول در تاریخچهٔ محلی ثبت شد.'),
    ], {
      steps: ['در Changes روی README.md بزن و محتوایش را ببین.', 'با + کنار فایل آن را به Staged Changes ببر.', 'بالای پنل، Add club README را بنویس و Commit را بزن.', 'بعد از ثبت، روی Publish to GitHub بزن، وارد حساب تمرینی‌ات شو و گزینهٔ Private را انتخاب کن. نام شاخهٔ اصلی در این درس main است. در صورت تفاوت، از منوی شاخهٔ Source Control با Rename Branch یکسانش کن و سپس منتشر کن.'],
      evidence: 'پیام Commit را در Source Control Graph می‌بینی و README.md در مخزن تمرینی GitHub هم هست.',
      check: 'خودِ دکمهٔ Commit چه کاری انجام می‌دهد؟',
    }, 'یک نسخه در تاریخچهٔ Git ثبت می‌کند', retry('فایل را به GitHub می‌فرستد', 'فرستادن نسخه به مخزن آنلاین در مرحلهٔ Publish یا Push انجام می‌شود.'), 'Commit یعنی ثبت یک نسخه. Publish یا Push آن را به مخزن آنلاین می‌فرستد.'),
    lesson('branch-out', 'برای پیشنهادت یک شاخه بساز', 'پیشنهاد اسم ربات را روی شاخهٔ خودت آماده کن تا نسخهٔ اصلی همان‌طور بماند.', [
      scene(preview(), 'نام شاخهٔ فعلی را در نوار پایین پیدا کن.', 'status', 'main',
        retry('Ln 1, Col 1', 'این نشانگر سطر و ستون فایل است.'), 'نام main در گوشهٔ پایین کنار آیکون شاخه است.', 'منوی شاخه‌ها باز شد.'),
      scene(preview(), 'از همین نسخه یک شاخهٔ جدید بساز.', 'picker', 'Create new branch…',
        retry('Checkout main', 'با انتخاب main در همان شاخه می‌مانی.'), 'گزینه‌ای را بزن که یک شاخهٔ تازه می‌سازد.', 'برای شاخهٔ تازه باید یک نام انتخاب کنی.'),
      scene({ ...preview(), pickerLabel: 'Branch name' }, 'نام شاخهٔ تمرینی را تأیید کن.', 'picker', branch,
        retry('Cancel', 'با Cancel شاخهٔ تازه ساخته نمی‌شود.'), 'نام team/mascot را برای این تمرین انتخاب کن.', 'حالا روی شاخهٔ team/mascot هستی.'),
      scene({ ...preview(source, branch, [original]), field: { label: 'نام ربات', expected: 'جرقه' } },
        'در یادداشت، اسم «جرقه» را بنویس و ذخیره کن.', 'editor', 'Save',
        retry('Close Editor', 'اول اسم را ذخیره کن تا Git بتواند تغییر را ببیند.'), '«جرقه» را در کادر بنویس و روی Save بزن.', 'README.md تغییر کرد. Git می‌تواند نسخهٔ جدید را ببیند.'),
    ], {
      steps: ['روی نام شاخه در نوار پایین بزن. Create new branch… را انتخاب کن.', 'team/mascot را بنویس، Enter بزن و نام شاخه را در پایین پنجره بررسی کن.', 'در README.md خط نام ربات را به متن نمونه تغییر بده و فایل را ذخیره کن.'],
      sample: changed, evidence: 'در نوار پایین team/mascot را می‌بینی و README.md در Changes ظاهر شده است.',
      check: 'نام شاخه در پایین VS Code چه چیزی را نشان می‌دهد؟',
    }, 'شاخه‌ای که الان روی آن کار می‌کنم', retry('شاخه‌ای که همیشه باید در آن تغییر بدهم', 'نام نوار پایین با جابه‌جایی بین شاخه‌ها عوض می‌شود.'), 'قبل از ویرایش یا ثبت، نوار پایین را نگاه کن و شاخهٔ فعلی را بخوان.'),
    lesson('publish', 'پیشنهاد را آنلاین کن', 'فرق نسخهٔ قدیمی و تازه را ببین. بعد تغییر را ثبت کن و شاخه‌ات را به GitHub بفرست.', [
      scene(preview(source, branch, [changed]), 'در Changes تفاوت فایل را باز کن.', 'panel', file,
        retry('Publish Branch', 'تغییر جدید هنوز ثبت نشده. اول تفاوت را مرور کن.'), 'روی README.md کلیک کن تا Diff باز شود.', 'سطر حذف‌شده با − و سطر اضافه‌شده با + نشان داده می‌شوند.'),
      scene(preview(source, branch, ['− ' + original, '+ ' + changed]), 'تغییر بررسی‌شده را برای ثبت انتخاب کن.', 'file-tools', '+ Stage Changes',
        retry('Discard Changes', 'اگر تغییر را دور بیندازی، پیشنهاد اسم «جرقه» حذف می‌شود.'), 'برای انتخاب تغییر، از علامت + کنار فایل استفاده کن.', 'تغییر در Staged Changes قرار گرفت.'),
      scene({ ...preview(source, branch, ['− ' + original, '+ ' + changed]), group: 'Staged Changes', message: 'Suggest robot name' },
        'تغییر را با پیام نمونه ثبت کن.', 'panel', 'Commit',
        retry('Sync Changes', 'اول Commit را بساز تا تغییر در تاریخچه قرار بگیرد.'), 'زیر پیام Suggest robot name روی Commit بزن.', 'پیشنهاد روی شاخهٔ خودت ثبت شد.'),
      scene({ ...preview(source, branch, [changed]), group: 'Outgoing changes' }, 'برای اولین بار این شاخه را به GitHub بفرست.', 'panel', 'Publish Branch',
        retry('Pull', 'Pull تغییرهای آنلاین را می‌گیرد. الان باید شاخهٔ خودت را بفرستی.'), 'به دنبال دکمهٔ Publish Branch بگرد.', 'حالا شاخهٔ پیشنهاد روی GitHub هم وجود دارد.'),
    ], {
      steps: ['روی README.md در Changes بزن و خط قدیمی و تازه را در Diff مقایسه کن.', 'فقط همین فایل را Stage کن و با پیام Suggest robot name یک Commit بساز.', 'روی Publish Branch بزن. اگر شاخه از قبل آنلاین است، از منوی … گزینهٔ Push را بزن.'],
      evidence: 'در فهرست شاخه‌های مخزن تمرینی GitHub، team/mascot را می‌بینی.',
      check: 'بعد از Publish Branch، تغییر روی کدام شاخه در GitHub است؟',
    }, 'روی team/mascot', retry('مستقیم روی main', 'انتشار شاخه، main را عوض نمی‌کند.'), 'شاخهٔ تمرینی آنلاین است. برای آوردن پیشنهاد به main، نوبت درخواست بازبینی است.'),
    lesson('ask-for-review', 'از هم‌تیمی‌ات بازبینی بخواه', 'Pull Request یا PR از تیم می‌خواهد تغییر شاخه‌ات را ببیند و دربارهٔ اضافه‌کردنش به نسخهٔ اصلی تصمیم بگیرد.', [
      scene(preview(source, branch, [changed]), 'نمای افزونهٔ GitHub را باز کن.', 'rail', pulls,
        retry('Explorer', 'Explorer فایل‌ها را نشان می‌دهد.'), 'نمای GitHub Pull Requests در نوار کناری است.', 'نمای درخواست‌های بازبینی باز شد.'),
      scene(preview(pulls, branch, [changed]), 'یک درخواست بازبینی تازه شروع کن.', 'panel', 'Create Pull Request',
        retry('Issues', 'Issue برای طرح یک کار یا مشکل است. اینجا می‌خواهیم تغییر آماده را برای بازبینی بفرستیم.'), 'در نمای GitHub Pull Requests، Create Pull Request را انتخاب کن.', 'حالا باید بگویی تغییر از کدام شاخه به کدام شاخه می‌رود.'),
      scene({ ...preview(pulls, branch, [changed]), group: 'Branches' }, 'مسیر درست پیشنهاد را انتخاب کن.', 'panel', 'team/mascot → main',
        retry('main → team/mascot', 'جهت برعکس است. main مقصد تغییر است.'), 'Compare شاخهٔ پیشنهاد و Base شاخهٔ مقصد است.', 'Compare روی team/mascot و Base روی main است.'),
      scene({ ...preview(pulls, branch, ['− ' + original, '+ ' + changed]), group: 'Files Changed', message: 'Suggest robot name' },
        'تغییر را مرور و درخواست را ثبت کن.', 'panel', 'Create',
        retry('Cancel', 'با بستن فرم، تیم هنوز درخواستی برای بازبینی ندارد.'), 'بعد از مرور تغییر و عنوان، Create را بزن.', 'درخواست باز شد. هم‌تیمی می‌تواند تغییر را ببیند.'),
    ], {
      steps: ['افزونهٔ GitHub Pull Requests and Issues از Microsoft را در VS Code نصب کن و در همان حساب تمرینی وارد شو.', 'در نمای GitHub Pull Requests روی Create Pull Request بزن. Base را main و Compare را team/mascot بگذار.', 'عنوان Suggest robot name را بنویس و Create را بزن. اگر از مرورگر استفاده می‌کنی، در مخزن تمرینی به Pull requests → New pull request برو.'],
      evidence: 'PR باز است. در Files changed فقط تغییر خط نام ربات دیده می‌شود.',
      check: 'در این PR، Base چه مفهومی دارد؟',
    }, 'شاخهٔ مقصد تغییر', retry('شاخه‌ای که پیشنهاد در آن ساخته شده', 'شاخه‌ای که پیشنهاد در آن ساخته شده Compare است.'), 'Base روی main است چون قرار است پیشنهاد بعد از بازبینی به نسخهٔ اصلی برسد.'),
    lesson('bring-home', 'نسخهٔ تیم را بگیر', 'هم‌تیمی‌ات تغییر را دیده و مسئول تمرین PR را ادغام کرده است. حالا نسخهٔ تازهٔ تیم را روی رایانه‌ات بیاور.', [
      scene(preview(source, branch, [changed]), 'از فهرست شاخه‌های نوار پایین، به شاخهٔ اصلی برگرد.', 'picker', 'Checkout main',
        retry('Stay on team/mascot', 'برای دیدن نتیجهٔ مشترک باید روی main بروی.'), 'شاخهٔ main را در فهرست انتخاب کن.', 'الان روی main محلی هستی. شاید هنوز نسخهٔ قبلی را ببینی.'),
      scene(preview(), 'منوی کارهای بیشتر Source Control را باز کن.', 'panel-heading', '…',
        retry('Commit', 'چیزی در رایانه تغییر نداده‌ای که نیاز به Commit داشته باشد.'), 'سه‌نقطهٔ بالای پنل Source Control را باز کن.', 'منوی Pull و Push باز شد.'),
      scene(preview(source), 'نسخهٔ تازهٔ تیم را از GitHub بگیر.', 'panel-menu', 'Pull',
        retry('Push', 'Push تغییرهای محلی را می‌فرستد. این بار می‌خواهیم نسخهٔ آنلاین را بگیریم.'), 'Pull یعنی گرفتن تغییرهای مخزن آنلاین در شاخهٔ فعلی.', 'نسخهٔ تازه وارد main شد.'),
      scene(preview(source, 'main', [changed]), 'نتیجهٔ مشترک را در فایل بررسی کن.', 'editor', changed,
        retry('بستن فایل', 'پیش از بستن فایل، اسم تازه را در متن پیدا کن.'), 'در README.md دنبال نام «جرقه» بگرد.', 'نام ربات در شاخهٔ اصلی هم «جرقه» است.'),
    ], {
      steps: ['هم‌تیمی در Files changed بررسی کند که فقط نام ربات عوض شده است. مسئول مخزن تمرینی می‌تواند در GitHub روی Merge pull request و سپس Confirm merge بزند.', 'در VS Code از نوار پایین شاخهٔ main را انتخاب کن. در Source Control منوی … و سپس Pull را بزن.', 'README.md را باز کن، اسم ربات را بخوان و با نسخهٔ داخل GitHub مقایسه کن.'],
      evidence: 'روی main هر دو نسخه، نام ربات «جرقه» است. اگر ادغام انجام نشده، نتیجه را در شبیه‌ساز تمرین کن.',
      check: 'چالش آخر. وقتی هم‌تیمی نسخهٔ اصلی را به‌روز کرده، برای گرفتنش چه می‌کنی؟',
    }, 'به main برمی‌گردم و Pull می‌زنم', retry('روی شاخهٔ پیشنهاد Push می‌زنم', 'Push نسخهٔ ما را می‌فرستد. برای دیدن نسخهٔ تازهٔ تیم، از main آنلاین دریافت کن.'), 'در گراف Source Control دنبال Commit تازه بگرد و نتیجه را در خود README.md بررسی کن.'),
  ];
}

const GIT_WORKBENCH_VIEWS = [
  ['Explorer', 'files'], ['Source Control', 'git-branch'],
  ['GitHub Pull Requests', 'git-pull-request'], ['Extensions', 'blocks'],
];

function workbenchIcon(parent, icon) {
  setIcon(parent.createSpan({ cls: 'mlg-icon', attr: { 'aria-hidden': 'true' } }), icon);
}

// The frame stays still while each scene introduces the parts the learner needs.
function renderGitPractice(coach, lesson) {
  const box = coach.card.createDiv({ cls: 'mlg-practice' });
  const guide = box.createEl('section', { cls: 'mlg-guide', attr: { dir: 'rtl', 'aria-label': 'راهنمای گام' } });
  const count = guide.createDiv({ cls: 'mlg-step-count' });
  const instruction = guide.createDiv();
  const live = guide.createEl('p', { cls: 'mlg-feedback', attr: { role: 'status' } });
  const tools = guide.createDiv({ cls: 'mlg-guide-actions' });
  const desk = box.createDiv({ cls: 'mlg-desk' });
  const listen = (element, event, handler) => coach.registerDomEvent(element, event, handler);
  let index = 0;
  let solved = coach.state.demoDone[lesson.id] === true;
  let replaying = false;

  function showScene(focus = false) {
    instruction.empty();
    tools.empty();
    desk.empty();
    if (solved && !replaying) {
      box.setAttribute('data-mode', 'review');
      count.setText('تمرین کلیکی انجام شد');
      const replay = tools.createEl('button', { cls: 'mlg-secondary', text: 'تکرار تمرین کلیکی', attr: { type: 'button' } });
      listen(replay, 'click', () => {
        replaying = true;
        index = 0;
        live.setText('');
        showScene(true);
      });
      if (focus) replay.focus();
      return;
    }
    const scene = lesson.simulation[index];
    const previous = lesson.simulation[index - 1];
    box.setAttribute('data-mode', 'practice');
    box.setAttribute('data-mlg-sequence', previous ? 'next' : 'entry');
    count.setText(`کلیک ${index + 1} از ${lesson.simulation.length}`);
    const prompt = instruction.createEl('h3', {
      cls: 'mlg-prompt', attr: { tabindex: '-1', 'data-mlg-reveal': 'prompt' },
    });
    // Isolate names copied from the workbench so Persian punctuation does not split them.
    const fragments = scene.prompt.split(/([A-Za-z][A-Za-z0-9._/-]*(?: [A-Za-z][A-Za-z0-9._/-]*)*)/);
    fragments.forEach((text, part) => {
      if (!text) return;
      if (part % 2) prompt.createEl('bdi', { cls: 'mlg-prompt-term', text, attr: { dir: 'ltr' } });
      else prompt.createSpan({ text });
    });
    const location = {
      rail: 'Activity Bar', panel: scene.panel, 'file-tools': scene.panel, 'panel-heading': scene.panel,
      'panel-menu': scene.panel, picker: 'Quick Pick', editor: 'Editor', status: 'Status Bar',
    }[scene.area];
    instruction.createSpan({ cls: 'mlg-guide-location', text: location, attr: { dir: 'ltr', 'data-mlg-reveal': 'rail' } });
    let field;
    let correctControl;
    let actionCount = 0;

    function choice(target, expected, { icon, compact = false, ...attributes } = {}) {
      const label = expected ? scene.action : scene.wrong.label;
      const button = target.createEl('button', {
        cls: 'mlg-choice',
        attr: { type: 'button', 'aria-label': label, 'data-mlg-reveal': actionCount++ ? 'next-control' : 'control', ...attributes },
      });
      if (icon) workbenchIcon(button, icon);
      if (compact) button.setAttribute('title', label);
      else button.createSpan({ cls: 'mlg-choice-text', text: label, attr: { dir: 'auto' } });
      if (expected) correctControl = button;
      listen(button, 'click', async () => {
        if (coach.isBusy) return;
        if (!expected) {
          live.setText(scene.wrong.feedback);
          live.setAttribute('data-result', 'retry');
          return;
        }
        if (field && field.value.trim() !== scene.field.expected) {
          live.setText('برای این مأموریت اسم «جرقه» را بنویس و دوباره Save را بزن.');
          live.setAttribute('data-result', 'retry');
          field.focus({ preventScroll: true });
          return;
        }
        live.setText(scene.feedback);
        live.setAttribute('data-result', 'ok');
        index += 1;
        if (index < lesson.simulation.length) { showScene(true); return; }
        replaying = false;
        if (solved) { showScene(true); return; }
        solved = true;
        await coach.finishPractice(lesson, scene.feedback);
      });
      return button;
    }

    const ui = desk.createDiv({ cls: 'mlg-window', attr: { dir: 'ltr', 'aria-label': 'شبیه‌ساز VS Code' } });
    const top = ui.createDiv({ cls: 'mlg-window-top' });
    const project = top.createDiv({ cls: 'mlg-project' });
    workbenchIcon(project, 'folder-open');
    project.createEl('strong', { text: 'club-mascot' });
    top.createSpan({ cls: 'mlg-lab-label', text: 'محیط تمرینی', attr: { dir: 'rtl' } });
    const rail = ui.createDiv({ cls: 'mlg-rail', attr: { role: 'group', 'aria-label': 'Activity Bar' } });
    const railIcons = rail.createDiv({ cls: 'mlg-rail-icons' });
    if (!previous) railIcons.setAttribute('data-mlg-reveal', 'rail');
    for (const [name, icon] of GIT_WORKBENCH_VIEWS) {
      if (scene.area === 'rail' && (name === scene.action || name === scene.wrong.label)) {
        choice(railIcons, name === scene.action, { icon, compact: true });
      } else {
        const tab = railIcons.createSpan({
          cls: 'mlg-rail-icon' + (scene.panel === name ? ' is-active' : ''),
          attr: { title: name, 'aria-hidden': 'true' },
        });
        workbenchIcon(tab, icon);
      }
    }

    const panel = ui.createDiv({ cls: 'mlg-panel', attr: { role: 'group', 'aria-label': scene.panel } });
    const heading = panel.createDiv({ cls: 'mlg-panel-heading' });
    heading.createEl('strong', { text: scene.panel });
    const body = panel.createDiv({ cls: 'mlg-panel-body' });
    if (!previous || previous.panel !== scene.panel || previous.group !== scene.group
      || previous.message !== scene.message || previous.area === 'panel-heading') {
      body.setAttribute('data-mlg-reveal', 'panel');
    }
    if (!previous || previous.panel !== scene.panel) heading.setAttribute('data-mlg-reveal', 'panel');
    if (scene.area === 'panel-heading') choice(heading, true, { icon: 'ellipsis', compact: true });
    if (scene.message) body.createDiv({ cls: 'mlg-message', text: scene.message });
    const committing = scene.action === 'Commit';
    if (committing) choice(body, true, { icon: 'check' });

    if (scene.panel === 'Explorer') {
      const folder = body.createDiv({ cls: 'mlg-group' });
      workbenchIcon(folder, 'chevron-down');
      folder.createEl('strong', { text: 'club-mascot' });
    } else if (scene.group || (scene.panel === 'Source Control' && scene.head)) {
      const group = body.createDiv({ cls: 'mlg-group' });
      workbenchIcon(group, 'chevron-down');
      group.createSpan({ text: scene.group || 'Changes' });
    }

    if (scene.panel === 'Explorer' || scene.area === 'file-tools' || committing
      || (scene.panel === 'Source Control' && scene.head && scene.area !== 'panel')) {
      const file = body.createDiv({ cls: 'mlg-file-row' });
      const name = file.createSpan({ cls: 'mlg-file-name' });
      workbenchIcon(name, 'file-text');
      name.createSpan({ text: 'README.md' });
      if (scene.area === 'file-tools') {
        const fileTools = file.createDiv({ cls: 'mlg-file-tools' });
        choice(fileTools, false, { icon: 'undo-2', compact: true });
        choice(fileTools, true, { icon: 'plus', compact: true });
      }
    }
    if (scene.area === 'panel') {
      if (!committing) choice(body, true, { icon: scene.action === 'README.md' ? 'file-text' : undefined });
      choice(body, false);
    }
    if (scene.area === 'panel-heading') choice(body, false);
    let menu;
    if (scene.area === 'panel-menu') {
      menu = body.createDiv({ cls: 'mlg-popup mlg-menu', attr: { 'data-mlg-reveal': 'panel' } });
      choice(menu, true, { icon: 'arrow-down' });
      choice(menu, false, { icon: 'arrow-up' });
    }

    const editor = ui.createDiv({ cls: 'mlg-editor', attr: { role: 'group', 'aria-label': 'Editor' } });
    const tabs = editor.createDiv({ cls: 'mlg-editor-tabs' });
    const tab = tabs.createSpan({ cls: 'mlg-tab' });
    const diff = scene.lines.some(line => /^([+−]) /.test(line));
    workbenchIcon(tab, diff ? 'git-compare' : 'file-text');
    tab.createSpan({ text: diff ? 'README.md · Diff' : 'README.md' });
    let picker;
    if (scene.area === 'picker') {
      picker = editor.createDiv({ cls: 'mlg-popup mlg-picker', attr: { 'data-mlg-reveal': 'panel' } });
      const search = picker.createDiv({ cls: 'mlg-picker-label' });
      workbenchIcon(search, 'git-branch');
      search.createSpan({ text: scene.pickerLabel || 'Select a branch' });
      choice(picker, true);
      choice(picker, false);
    }

    const editorBody = editor.createDiv({ cls: 'mlg-editor-body' });
    if (!previous || scene.lines.join('\n') !== previous.lines.join('\n') || scene.area === 'editor') {
      editorBody.setAttribute('data-mlg-reveal', 'editor');
    }

    if (diff) {
      const comparison = editorBody.createDiv({ cls: 'mlg-diff', attr: { 'aria-label': 'مقایسهٔ متن قبل و بعد' } });
      for (const [prefix, name, cls] of [
        ['−', 'Before', 'is-removed'], ['+', 'After', 'is-added'],
      ]) {
        const side = comparison.createDiv({ cls: 'mlg-diff-side' });
        side.createEl('strong', { text: name });
        const line = scene.lines.find(text => text.startsWith(prefix));
        const row = side.createDiv({ cls: 'mlg-line mlg-diff-row ' + (line ? cls : '') });
        if (line) row.createSpan({ cls: 'mlg-mark', text: prefix });
        row.createSpan({ text: line ? line.slice(2) : 'No tracked version', attr: { dir: 'auto' } });
      }
    } else {
      const header = editorBody.createDiv({ cls: 'mlg-line mlg-document-title' });
      header.createSpan({ cls: 'mlg-line-number', text: '1', attr: { 'aria-hidden': 'true' } });
      header.createSpan({ cls: 'mlg-mark', text: '#' });
      header.createSpan({ text: 'باشگاه رباتیک', attr: { dir: 'rtl' } });
      const row = editorBody.createDiv({ cls: 'mlg-line mlg-document-row' });
      row.createSpan({ cls: 'mlg-line-number', text: '2', attr: { 'aria-hidden': 'true' } });
      if (scene.field) {
        const label = row.createEl('label', { cls: 'mlg-field' });
        label.createSpan({ text: scene.field.label, attr: { dir: 'rtl' } });
        field = label.createEl('input', { attr: {
          type: 'text', dir: 'rtl', maxlength: '32', autocomplete: 'off', 'data-mlg-reveal': 'control',
        } });
      } else if (scene.area === 'editor') choice(row, true);
      else row.createSpan({ text: scene.lines[0], attr: { dir: 'auto' } });
      if (scene.area === 'editor') {
        const actions = editorBody.createDiv({ cls: 'mlg-editor-actions' });
        if (field) choice(actions, true, { icon: 'save' });
        choice(actions, false, { icon: 'x' });
      }
    }

    const status = ui.createDiv({ cls: 'mlg-status', attr: { role: 'group', 'aria-label': 'Status Bar' } });
    const branch = status.createDiv({ cls: 'mlg-status-branch' });
    const column = status.createDiv({ cls: 'mlg-status-column' });
    if (!previous || previous.head !== scene.head) branch.setAttribute('data-mlg-reveal', 'status');
    if (!previous) column.setAttribute('data-mlg-reveal', 'status');
    if (scene.area === 'status') {
      choice(branch, true, { icon: 'git-branch' });
      choice(column, false);
    } else {
      if (scene.head) {
        workbenchIcon(branch, 'git-branch');
        branch.createSpan({ text: scene.head });
      }
      column.createSpan({ text: 'Ln 2, Col 1' });
    }
    column.createSpan({ cls: 'mlg-language', text: 'Markdown' });

    const attention = { rail: railIcons, panel: body, 'file-tools': body, 'panel-heading': heading,
      'panel-menu': menu, picker, editor: editorBody, status: branch }[scene.area];
    attention.setAttribute('data-mlg-attention', '');
    const help = tools.createEl('button', {
      cls: 'mlg-secondary', text: 'راهنمای این کلیک', attr: { type: 'button', 'data-mlg-reveal': 'help' },
    });
    listen(help, 'click', () => {
      live.setAttribute('data-result', 'hint');
      live.setText(scene.hint);
      let target = correctControl;
      if (field && field.value.trim() !== scene.field.expected) target = field;
      target?.setAttribute('data-mlg-hinted', '');
    });
    if (focus) prompt.focus({ preventScroll: true });
  }

  showScene();
  const details = coach.card.createEl('details', { cls: 'mlg-real' });
  details.createEl('summary', { text: 'همین کار را در VS Code انجام بده' });
  const list = details.createEl('ol');
  for (const step of lesson.practice.steps) list.createEl('li', { text: step });
  if (lesson.practice.sample) details.createEl('pre', { text: lesson.practice.sample });
  const evidence = details.createEl('p');
  evidence.createEl('strong', { text: 'نشانهٔ موفقیت' });
  evidence.createSpan({ text: lesson.practice.evidence });
}
