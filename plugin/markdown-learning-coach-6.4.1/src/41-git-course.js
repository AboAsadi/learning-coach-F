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
      scene(preview('Explorer', '', [original]), 'پنل کنترل نسخه را باز کن.', 'rail', source,
        retry('Extensions', 'Extensions برای نصب افزونه‌هاست.'), 'آیکون شاخه در نوار سمت چپ را پیدا کن.', 'پنل Source Control باز شد.'),
      scene(preview(source, '', [original]), 'برای همین پوشه مخزن بساز.', 'panel', 'Initialize Repository',
        retry('Clone Repository', 'Clone یک مخزن موجود را کپی می‌کند.'), 'پوشهٔ تمرینی را باز کرده‌ایم. روی Initialize Repository بزن.', 'Git حالا می‌تواند تغییرات این پوشه را ثبت کند.'),
    ], {
      steps: ['در VS Code با File → Open Folder پوشه‌ای خالی به اسم club-mascot باز کن.', 'در Explorer با New File فایل README.md را بساز. داخلش یک خط بنویس و آن را ذخیره کن.', 'در Source Control روی Initialize Repository بزن.'],
      sample: original, evidence: 'فایل README.md در بخش Changes دیده می‌شود.',
      check: 'فعلاً مخزن کجاست؟',
    }, 'روی همین رایانه', retry('روی GitHub', 'تا پروژه را منتشر نکنی، مخزن روی رایانهٔ خودت است.'), 'Git تاریخچه را روی رایانه نگه می‌دارد. GitHub جایی است که نسخهٔ مشترک را نگه می‌داریم.'),
    lesson('first-commit', 'اولین نسخه را ثبت کن', 'فایل را اول ببین، بعد برای ثبت انتخابش کن و در آخر یک پیام کوتاه بنویس.', [
      scene(preview(), 'فایل تازه را در Changes باز کن و نگاهش کن.', 'panel', file,
        retry('Commit', 'اول ببین چه فایلی قرار است ثبت شود.'), 'روی نام فایل در بخش Changes کلیک کن.', 'تغییر فایل در پنجرهٔ مقایسه باز شد.'),
      scene(preview(source, 'main', ['+ ' + original]), 'فقط README.md را برای ثبت انتخاب کن.', 'panel', '+ Stage Changes',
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
      scene(preview('Branches'), 'از همین نسخه یک شاخهٔ جدید بساز.', 'panel', 'Create new branch…',
        retry('Checkout main', 'با انتخاب main در همان شاخه می‌مانی.'), 'گزینه‌ای را بزن که یک شاخهٔ تازه می‌سازد.', 'برای شاخهٔ تازه باید یک نام انتخاب کنی.'),
      scene(preview('Branch name'), 'نام شاخهٔ تمرینی را تأیید کن.', 'panel', branch,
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
      scene(preview(source, branch, ['− ' + original, '+ ' + changed]), 'تغییر بررسی‌شده را برای ثبت انتخاب کن.', 'panel', '+ Stage Changes',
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
      scene({ ...preview(source, branch, [changed]), group: 'Branch selector' }, 'از فهرست شاخه‌های نوار پایین، به شاخهٔ اصلی برگرد.', 'panel', 'Checkout main',
        retry('Stay on team/mascot', 'برای دیدن نتیجهٔ مشترک باید روی main بروی.'), 'شاخهٔ main را در فهرست انتخاب کن.', 'الان روی main محلی هستی. شاید هنوز نسخهٔ قبلی را ببینی.'),
      scene(preview(), 'منوی کارهای بیشتر Source Control را باز کن.', 'panel', '…',
        retry('Commit', 'چیزی در رایانه تغییر نداده‌ای که نیاز به Commit داشته باشد.'), 'سه‌نقطهٔ بالای پنل Source Control را باز کن.', 'منوی Pull و Push باز شد.'),
      scene({ ...preview(source), group: 'More Actions' }, 'نسخهٔ تازهٔ تیم را از GitHub بگیر.', 'panel', 'Pull',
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

function renderGitPractice(coach, lesson) {
  const box = coach.card.createDiv({ cls: 'mlg-practice' });
  const title = box.createDiv({ cls: 'mlg-heading' });
  title.createEl('strong', { text: 'تمرین کلیکی' });
  const live = box.createEl('p', { cls: 'mlg-feedback', attr: { role: 'status' } });
  const stage = box.createDiv();
  let index = 0;
  let solved = coach.state.demoDone[lesson.id] === true;
  let replaying = false;
  const listen = (element, event, handler) => coach.registerDomEvent(element, event, handler);
  const iconFor = {
    'Explorer': 'files', 'Source Control': 'git-branch', 'Extensions': 'blocks',
    'GitHub Pull Requests': 'git-pull-request',
  };

  function showScene(focus = false) {
    title.querySelector('span')?.remove();
    stage.empty();
    if (solved && !replaying) {
      title.createSpan({ text: 'انجام شد' });
      const replay = stage.createEl('button', { cls: 'mlg-secondary', text: 'تکرار تمرین کلیکی', attr: { type: 'button' } });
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
    title.createSpan({ text: `${index + 1} از ${lesson.simulation.length} کلیک` });
    const prompt = stage.createEl('p', { cls: 'mlg-prompt', text: scene.prompt, attr: { tabindex: '-1' } });
    const ui = stage.createDiv({ cls: 'mlg-window', attr: { dir: 'ltr', 'aria-label': 'شبیه‌ساز VS Code' } });
    const top = ui.createDiv({ cls: 'mlg-window-top' });
    top.createSpan({ text: '● ● ●', attr: { 'aria-hidden': 'true' } });
    top.createSpan({ text: 'club-mascot · VS Code' });
    const rail = ui.createDiv({ cls: 'mlg-rail' });
    const panel = ui.createDiv({ cls: 'mlg-panel' });
    panel.createDiv({ cls: 'mlg-panel-title', text: scene.panel });
    const editor = ui.createDiv({ cls: 'mlg-editor' });
    editor.createDiv({ cls: 'mlg-tab', text: 'README.md' });
    const status = ui.createDiv({ cls: 'mlg-status' });

    let field;
    if (scene.field) {
      const row = editor.createEl('label', { cls: 'mlg-field' });
      row.createSpan({ text: scene.field.label });
      field = row.createEl('input', { attr: { type: 'text', dir: 'rtl', maxlength: '32', autocomplete: 'off' } });
    }

    function drawChoices(target) {
      const choices = [[scene.action, true], [scene.wrong.label, false]];
      if (index % 2 === 0) choices.reverse();
      for (const [label, expected] of choices) {
        const button = target.createEl('button', { cls: 'mlg-choice', attr: { type: 'button', 'aria-label': label } });
        if (iconFor[label]) setIcon(button.createSpan({ attr: { 'aria-hidden': 'true' } }), iconFor[label]);
        if (scene.area !== 'rail') button.createSpan({ text: label, attr: { dir: 'auto' } });
        else button.setAttribute('title', label);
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
          coach.isBusy = true;
          coach.state.demoDone[lesson.id] = true;
          try {
            await coach.persistState();
            if (coach.isDestroyed) return;
            await coach.render();
            const announcement = coach.card.querySelector('.mlg-feedback');
            announcement?.setText(scene.feedback);
            announcement?.setAttribute('data-result', 'ok');
            coach.card.querySelector('.mll5-quick-check')?.scrollIntoView?.({ block: 'nearest' });
            coach.card.querySelector('.mll5-option')?.focus({ preventScroll: true });
          } finally { coach.isBusy = false; }
        });
      }
    }

    if (scene.area === 'rail') drawChoices(rail);
    else for (const name of ['Explorer', 'Source Control', 'Extensions']) {
      const placeholder = rail.createSpan({ cls: `mlg-rail-icon${scene.panel === name ? ' is-active' : ''}`, attr: { 'aria-hidden': 'true' } });
      setIcon(placeholder, iconFor[name]);
    }
    if (scene.message) panel.createDiv({ cls: 'mlg-message', text: scene.message });
    if (scene.group || (scene.panel === 'Source Control' && scene.head && scene.area === 'panel')) {
      panel.createDiv({ cls: 'mlg-group', text: scene.group || 'Changes' });
    }
    if (scene.area === 'panel') drawChoices(panel);
    if (scene.area === 'editor') drawChoices(editor);
    else scene.lines.forEach(line => {
      const cls = line.startsWith('+ ') ? ' is-added' : line.startsWith('− ') ? ' is-removed' : '';
      editor.createDiv({ cls: 'mlg-line' + cls, text: line, attr: { dir: 'auto' } });
    });
    if (scene.area === 'status') drawChoices(status);
    else if (scene.head) {
      setIcon(status.createSpan({ attr: { 'aria-hidden': 'true' } }), 'git-branch');
      status.createSpan({ text: scene.head });
    }
    const help = stage.createEl('button', { cls: 'mlg-secondary', text: 'راهنمای این کلیک', attr: { type: 'button' } });
    listen(help, 'click', () => {
      live.setAttribute('data-result', 'hint');
      live.setText(scene.hint);
    });
    if (focus) (field || prompt).focus({ preventScroll: true });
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
