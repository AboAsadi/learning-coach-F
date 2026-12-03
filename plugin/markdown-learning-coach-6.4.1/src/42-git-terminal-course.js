// ---- 42-git-terminal-course.js ----
function buildGitTerminalLessons() {
  const step = (command, task, output, aliases = []) => ({ command, task, output, aliases });
  const lesson = (id, title, overview, simulation, setup, evidence, q, choices, correct, feedback) => ({
    id, title, overview, simulation, setup, evidence, questionOnly: true,
    question: {
      q,
      options: choices.map((label, index) => ({
        id: String(index), label, correct: index === correct,
        feedback: index === correct ? feedback : 'خروجی آخر را دوباره بخوان. ' + feedback,
      })),
      feedback,
    },
  });
  return [
    lesson('init', 'اولین مخزن را بساز', 'باشگاه مدرسه یک برنامهٔ جلسه می‌خواهد. پوشهٔ تمرینی club-terminal را در نظر بگیر. README.md اولین فایل آن است.', [
      step('git init -b main', 'تاریخچهٔ همین پوشه را با شاخهٔ main بساز. از init و گزینهٔ -b استفاده کن.', 'Initialized empty Git repository in club-terminal/.git/'),
      step('git status --short', 'با status و گزینهٔ کوتاه، فایل‌های ثبت‌نشده را پیدا کن.', '?? README.md', ['git status -s']),
    ], [
      'در VS Code یک پوشهٔ خالی به اسم club-terminal باز کن. در آن README.md را بساز، یک عنوان بنویس و ذخیره کن.',
      'ترمینال داخلی VS Code را با Terminal → New Terminal باز کن. اگر Git روی دستگاه نصب نشده، ابتدا آن را نصب کن. برای git init -b به Git 2.28 یا جدیدتر نیاز داری.',
    ], 'خروجی ?? کنار README.md نشان می‌دهد Git فایل جدید را دیده است.', 'علامت ?? چه می‌گوید؟',
    ['فایل قبلاً Commit شده است', 'فایل هنوز تحت پیگیری Git نیست'], 1, '?? یعنی فایل تازه است و هنوز برای ثبت انتخاب نشده.'),
    lesson('stage', 'انتخاب کن چه چیزی ثبت شود', 'دو فایل داریم. README.md آماده است و draft.txt برای فکرهای خام است. فقط فایل آماده را انتخاب کن.', [
      step('git add README.md', 'با add فقط README.md را انتخاب کن.', ''),
      step('git diff --staged', 'تغییرهایی را ببین که در Commit بعدی ثبت می‌شوند.', 'diff --git a/README.md b/README.md\nnew file mode 100644\n@@ -0,0 +1 @@\n+# School club', ['git diff --cached']),
      step('git rm --cached -- README.md', 'برای تمرین، فایل تازه را از فهرست ثبت بردار. چون هنوز اولین Commit را نداریم، از rm با --cached استفاده کن.', "rm 'README.md'"),
      step('git add README.md', 'فایل را دوباره برای ثبت انتخاب کن.', ''),
      step('git status --short', 'مطمئن شو فقط README.md برای Commit آماده است.', 'A  README.md\n?? draft.txt', ['git status -s']),
    ], [
      'یک فایل تمرینی draft.txt هم بساز. مرحلهٔ برداشتن از Stage فقط روی فایل جدید و دستکاری‌نشدهٔ همین تمرین است.',
      'گزینهٔ --cached فایل را از Stage کنار می‌گذارد و فایل را روی دیسک نگه می‌دارد. دقت کن همین گزینه در دستور باشد.',
    ], 'README.md در Stage است و draft.txt هنوز با ?? دیده می‌شود.', 'کدام فایل در Commit بعدی ثبت می‌شود؟',
    ['فقط README.md', 'هر دو فایل'], 0, 'Commit فقط محتویات Stage را ثبت می‌کند. draft.txt هنوز انتخاب نشده است.'),
    lesson('commit', 'یک ایستگاه در تاریخچه ثبت کن', 'Commit مثل یک نقطهٔ مشخص در تاریخچه است. با یک پیام کوتاه بگو چه چیزی اضافه کردی.', [
      step('git commit -m "Add README"', 'با commit و گزینهٔ -m نسخه‌ای با پیام Add README ثبت کن.', '[main (root-commit) 13ac02f] Add README\n 1 file changed, 1 insertion(+)', ["git commit -m 'Add README'"]),
      step('git log --oneline -1', 'فقط تازه‌ترین Commit را در یک خط نشان بده.', '13ac02f Add README', ['git log -1 --oneline']),
    ], [
      'اگر Git هویت Commit را خواست، فقط در همین پوشه نام club-student و نشانی student@example.invalid یا مقادیر حساب تمرینی مدرس را تنظیم کن.',
      'برای تنظیم جداگانهٔ همین مخزن از git config user.name "club-student" و git config user.email "student@example.invalid" استفاده کن.',
    ], 'در log پیام Add README را می‌بینی. شناسهٔ واقعی Commit روی رایانهٔ تو فرق دارد.', 'این Commit الان کجاست؟',
    ['خودکار به GitHub رسیده است', 'در تاریخچهٔ همین مخزن محلی ثبت شده است'], 1, 'Git نسخه را ابتدا محلی ثبت می‌کند. ارسال به GitHub مرحلهٔ جداگانه است.'),
    lesson('branch', 'پیشنهادت را روی یک شاخه آماده کن', 'می‌خواهیم برنامهٔ جلسه را اضافه کنیم. تا زمان بازبینی، شاخهٔ اصلی به همان شکل قبلی می‌ماند.', [
      step('git switch -c feature/announcements', 'یک شاخهٔ تازه به اسم feature/announcements بساز و به آن برو.', "Switched to a new branch 'feature/announcements'"),
      step('git branch --show-current', 'نام شاخهٔ فعلی را بررسی کن.', 'feature/announcements'),
      step('git add agenda.md', 'بعد از ساخت فایل جلسه، فقط agenda.md را برای ثبت انتخاب کن.', ''),
      step('git commit -m "Add club agenda"', 'پیشنهاد را با پیام Add club agenda ثبت کن.', '[feature/announcements 5c33e1a] Add club agenda\n 1 file changed, 1 insertion(+)', ["git commit -m 'Add club agenda'"]),
    ], [
      'بعد از ساخت شاخه، agenda.md را در ویرایشگر VS Code بساز. یک خط برای موضوع جلسه بنویس و فایل را ذخیره کن.',
      'draft.txt را به‌عنوان یادداشت ثبت‌نشده نگه دار. با نام فایل مشخص Stage کن.',
    ], 'نام شاخه feature/announcements است و Commit برنامهٔ جلسه روی آن دیده می‌شود.', 'چرا اول نام شاخه را بررسی می‌کنیم؟',
    ['تا مطمئن شویم پیشنهاد را روی شاخهٔ تمرینی ثبت می‌کنیم', 'چون دستور branch خودش فایل را ثبت می‌کند'], 0, 'نام شاخه نشان می‌دهد Commit بعدی روی کدام مسیر ثبت می‌شود.'),
    lesson('remote', 'GitHub را به مخزن وصل کن', 'Git مخزن محلی‌ات را مدیریت می‌کند. برای ساخت مخزن خصوصی و رسیدگی به PR در ترمینال از GitHub CLI یا gh استفاده می‌کنیم.', [
      step('gh auth login --web --git-protocol https', 'ورود حساب تمرینی را در مرورگر آغاز کن و HTTPS را برای Git انتخاب کن.', '✓ Browser authorization completed.'),
      step('gh auth status', 'بررسی کن با حساب درست وارد شده‌ای.', 'github.com\n  ✓ Logged in to github.com account practice-student'),
      step('gh auth setup-git', 'Git را برای استفاده از ورود gh روی HTTPS آماده کن.', ''),
      step('git switch main', 'قبل از انتشار اولیه به main برگرد.', "Switched to branch 'main'"),
      step('gh repo create club-terminal --private --source=. --remote=origin --push', 'مخزن تمرینی را خصوصی بساز، همتای راه دور را origin بنام و main را بفرست.', '✓ Created private repository practice-student/club-terminal\n✓ Pushed commits to origin'),
      step('git remote -v', 'آدرس مقصدهای خواندن و نوشتن را بررسی کن.', 'origin  https://github.com/practice-student/club-terminal.git (fetch)\norigin  https://github.com/practice-student/club-terminal.git (push)'),
    ], [
      'برای تمرین واقعی gh را نصب کن. با حساب تمرینی خودت در مرورگر وارد شو. شبیه‌ساز فقط خروجی نمونه نشان می‌دهد و جایی برای وارد کردن رمز یا کد ورود ندارد.',
      'اگر club-terminal در حساب تمرینی‌ات قبلاً وجود دارد، نام تازه‌ای انتخاب کن. پوشه را بررسی کن و فقط مخزن تمرینی خودت را خصوصی منتشر کن.',
    ], 'git remote -v آدرس همان مخزن تمرینی را نشان می‌دهد و شاخهٔ main در GitHub دیده می‌شود.', 'origin چیست؟',
    ['نام پیش‌فرض یک نشانی راه دور در تنظیمات Git', 'نام دیگری برای شاخهٔ main'], 0, 'origin نامی است که به آدرس یک مخزن راه دور داده‌ایم. نام شاخه همچنان main است.'),
    lesson('pr', 'شاخه را بفرست و بازبینی بخواه', 'حالا هم‌تیمی باید پیشنهاد جلسه را ببیند. شاخه را بفرست و برای آن Pull Request باز کن.', [
      step('git switch feature/announcements', 'به شاخهٔ پیشنهاد برگرد.', "Switched to branch 'feature/announcements'"),
      step('git push -u origin feature/announcements', 'شاخه را بفرست و ارتباط آن را با شاخهٔ آنلاین ثبت کن.', " * [new branch] feature/announcements -> feature/announcements\nbranch 'feature/announcements' set up to track 'origin/feature/announcements'."),
      step('gh pr create --base main --head feature/announcements --title "Add club agenda" --body "Adds the first club meeting agenda."', 'درخواست را از شاخهٔ پیشنهاد به main باز کن. عنوان Add club agenda و متن Adds the first club meeting agenda. را قرار بده.', 'https://github.com/practice-student/club-terminal/pull/1', ["gh pr create --base main --head feature/announcements --title 'Add club agenda' --body 'Adds the first club meeting agenda.'"]),
      step('gh pr diff', 'به هم‌تیمی نشان بده دقیقاً چه فایلی در درخواست تغییر کرده است.', 'diff --git a/agenda.md b/agenda.md\nnew file mode 100644\n@@ -0,0 +1 @@\n+# First club meeting'),
    ], [
      'صاحب مخزن می‌تواند فایل‌های PR را روی همان صفحه با هم‌تیمی مرور کند. اگر از حساب هم‌تیمی استفاده می‌کنید، او باید دسترسی به مخزن خصوصی داشته باشد.',
      'پس از تأیید هم‌تیمی، صاحب مخزن تمرینی می‌تواند از همان شاخه gh pr merge --merge را اجرا کند. اگر مخزن Merge commit را اجازه نمی‌دهد، روش ادغام مجاز را از نمای GitHub انتخاب کند.',
    ], 'PR باز است و diff فقط agenda.md را نشان می‌دهد. برای مأموریت بعد، درخواست باید ادغام شده باشد.', 'در این درخواست، Base کدام شاخه است؟',
    ['feature/announcements', 'main'], 1, 'Base جایی است که پیشنهاد بعد از ادغام وارد آن می‌شود. Head شاخهٔ پیشنهاد است.'),
    lesson('sync', 'نسخهٔ مشترک را بگیر', 'درخواست ادغام شد. اول ببین روی GitHub چه عوض شده، بعد main محلی را به‌روز کن.', [
      step('git switch main', 'به شاخهٔ اصلی برگرد.', "Switched to branch 'main'"),
      step('git fetch origin', 'اطلاعات تازهٔ GitHub را بگیر و فعلاً فایل‌های محلی را دست نزن.', '   13ac02f..8210def  main -> origin/main'),
      step('git diff main..origin/main -- agenda.md', 'با diff ببین نسخهٔ آنلاین چه چیزی به agenda.md اضافه کرده است.', 'diff --git a/agenda.md b/agenda.md\nnew file mode 100644\n@@ -0,0 +1 @@\n+# First club meeting'),
      step('git pull --ff-only origin main', 'main را تا نسخهٔ آنلاین جلو ببر. اگر تاریخچه‌ها واگرا باشند، این گزینه عملیات را متوقف می‌کند.', 'Updating 13ac02f..8210def\nFast-forward\n agenda.md | 1 +'),
      step('git log --oneline -3', 'سه Commit اخیر را ببین و دنبال ثبت برنامه بگرد.', "8210def Merge pull request #1 from feature/announcements\n5c33e1a Add club agenda\n13ac02f Add README", ['git log -3 --oneline']),
    ], [
      'این تمرین را پس از ادغام PR انجام بده. اگر pull اعلام کرد شاخه‌ها واگرا شده‌اند، اول log را با مدرس مرور کن.',
      'در پایان agenda.md را در ویرایشگر هم باز کن. اگر مدرس از Squash استفاده کرده، پیام‌های log با نمونه فرق دارند.',
    ], 'agenda.md در main محلی وجود دارد و با نسخهٔ روی GitHub یکی است.', 'پس از fetch و پیش از pull، چه چیزی به‌روز شده است؟',
    ['اطلاعات شاخهٔ آنلاین origin/main', 'خود شاخهٔ محلی main و فایل‌های آن'], 0, 'fetch آدرس‌های پیگیری از راه دور را به‌روزرسانی می‌کند. pull می‌تواند شاخه و فایل‌های محلی را هم جلو ببرد.'),
    lesson('conflict', 'تعارض را با کمک Git حل کن', 'دو گروه برای یک جلسه دو اتاق متفاوت نوشته‌اند. در یک مخزن آزمایشگاهی جدا، تفاوت را می‌بینیم و یک نسخهٔ مشترک انتخاب می‌کنیم.', [
      step('git merge lab/room-choice', 'از شاخهٔ main، پیشنهاد گروه دوم را ادغام کن.', 'Auto-merging room.txt\nCONFLICT (content): Merge conflict in room.txt\nAutomatic merge failed; fix conflicts and then commit the result.'),
      step('git status --short', 'فایل درست‌نشده را پیدا کن.', 'UU room.txt', ['git status -s']),
      step('git diff -- room.txt', 'دو پیشنهاد و خطوط نشانهٔ تعارض را ببین.', '<<<<<<< HEAD\nRoom A\n=======\nRoom B\n>>>>>>> lab/room-choice', ['git diff room.txt']),
      step('git add room.txt', 'پس از انتخاب Room B و پاک‌کردن نشانه‌ها، فایل حل‌شده را برای ثبت انتخاب کن.', ''),
      step('git commit -m "Resolve room choice"', 'نتیجهٔ مشترک را با پیام Resolve room choice ثبت کن.', '[main 4ee614b] Resolve room choice', ["git commit -m 'Resolve room choice'"]),
    ], [
      'مخزن جداگانه و قابل‌حذف conflict-lab بساز، git init -b main را اجرا کن و هویت Commit این مخزن را هم تنظیم کن. در room.txt بنویس Room TBD و پس از git add room.txt آن را Commit کن.',
      'شاخهٔ lab/room-choice را بساز. خط فایل را به Room B تغییر بده، Stage و Commit کن. به main برگرد، همان خط را به Room A تغییر بده، Stage و Commit کن.',
      'پس از دیدن تعارض، در ویرایشگر فقط Room B را نگه دار، همهٔ نشانه‌های تعارض را بردار و ذخیره کن. سپس add و commit را اجرا کن. برای لغو ادغامِ در حال اجرا، پیش از Commit از git merge --abort استفاده کن.',
    ], 'پس از Commit، git status --short باید خالی باشد و در room.txt فقط Room B بماند.', 'علامت UU یعنی چه؟',
    ['فایل از مخزن آنلاین حذف شده است', 'این فایل هنوز تعارض حل‌نشده دارد'], 1, 'Git هنوز نمی‌داند کدام متن نتیجهٔ مشترک است. نتیجه را در ویرایشگر بساز و بعد Stage کن.'),
    lesson('recover', 'بین کنار گذاشتن تغییر و برگشت Commit فرق بگذار', 'در شاخه‌ای تمرینی، نوع اشتباه تعیین می‌کند از چه دستوری استفاده کنیم. اول خروجی را ببین.', [
      step('git status --short', 'وضعیت فایل تمرینی را بررسی کن.', 'M  README.md', ['git status -s']),
      step('git restore --staged -- README.md', 'فایل را از Stage بیرون بیاور و تغییرش را روی دیسک نگه دار.', '', ['git restore --staged README.md']),
      step('git diff -- README.md', 'بررسی کن تغییر هنوز در فایل باقی مانده است.', 'diff --git a/README.md b/README.md\n@@ -1 +1 @@\n-# School club\n+# School club draft', ['git diff README.md']),
    ], [
      'در یک مخزن تمرینی با دست‌کم یک Commit، README.md را ویرایش و Stage کن. دستورهای شبیه‌ساز را اجرا کن و تغییر را با diff ببین.',
      'اگر قرار است Commit قبلیِ یک شاخهٔ مشترک برگردد، برای تمرین ساده ابتدا شناسهٔ یک Commit معمولی را با git log --oneline پیدا کن. پس از بررسی با مدرس، git revert <commit-hash> یک Commit تازه می‌سازد.',
    ], 'بعد از restore --staged، تغییر هنوز در diff دیده می‌شود. با revert، نسخهٔ قبلی در تاریخچه می‌ماند.', 'برای برگرداندن یک Commit معمولی که تیم استفاده کرده چه می‌کنی؟',
    ['با git revert یک Commit تازه می‌سازم', 'با git restore --staged تاریخچهٔ مشترک را عوض می‌کنم'], 0, 'revert تغییر معکوس را در یک Commit تازه ثبت می‌کند. restore --staged فقط انتخاب‌های Commit بعدی را تغییر می‌دهد.'),
  ];
}

function renderGitTerminalPractice(coach, lesson) {
  const box = coach.card.createDiv({ cls: 'mlt-practice' });
  const title = box.createDiv({ cls: 'mlg-heading' });
  title.createEl('strong', { text: 'ترمینال تمرینی' });
  const count = title.createSpan();
  const live = box.createEl('p', { cls: 'mlg-feedback', attr: { role: 'status' } });
  const stage = box.createDiv();
  const listen = (element, event, handler) => coach.registerDomEvent(element, event, handler);
  let index = 0;

  function showResult(focus = false) {
    count.setText('انجام شد');
    stage.empty();
    stage.createEl('pre', { cls: 'mlt-transcript', attr: { dir: 'ltr', tabindex: '0' } });
    const replay = stage.createEl('button', { text: 'تکرار تمرین ترمینال', attr: { type: 'button' } });
    listen(replay, 'click', () => {
      index = 0;
      live.setText('');
      showTerminal(true);
    });
    if (focus) replay.focus();
  }

  function showTerminal(focus = false) {
    stage.empty();
    const terminal = stage.createDiv({ cls: 'mlt-terminal', attr: { dir: 'ltr' } });
    terminal.createDiv({ cls: 'mlt-name', text: 'Git Lab · Practice shell' });
    const output = terminal.createEl('pre', {
      cls: 'mlt-output', attr: { tabindex: '0', role: 'log', 'aria-label': 'خروجی ترمینال تمرینی' },
    });
    const form = terminal.createEl('form', { cls: 'mlt-command' });
    form.createSpan({ text: '$', attr: { 'aria-hidden': 'true' } });
    const field = form.createEl('input', { attr: {
      type: 'text', 'aria-label': 'دستور تمرینی Git', maxlength: '280', autocomplete: 'off',
      spellcheck: 'false', autocapitalize: 'off',
    } });
    form.createEl('button', { text: 'اجرا', attr: { type: 'submit' } });
    const prompt = stage.createEl('p', { cls: 'mlt-prompt' });
    const hint = stage.createEl('button', { cls: 'mlg-secondary', text: 'دیدن دستور این قدم', attr: { type: 'button' } });
    const help = stage.createEl('code', { cls: 'mlt-hint', attr: { dir: 'ltr' } });
    help.hidden = true;

    const refresh = () => {
      count.setText(`${index + 1} از ${lesson.simulation.length} دستور`);
      prompt.setText(lesson.simulation[index].task);
      help.hidden = true;
    };
    listen(hint, 'click', () => {
      help.setText(lesson.simulation[index].command);
      help.hidden = false;
      field.focus();
    });
    listen(form, 'submit', async event => {
      event.preventDefault();
      if (coach.isBusy) return;
      const typed = field.value.trim().replace(/\s+/g, ' ');
      if (!typed) { field.focus(); return; }
      const step = lesson.simulation[index];
      if (typed !== step.command && !step.aliases.includes(typed)) {
        live.setAttribute('data-result', 'retry');
        live.setText('این دستور برای این قدم جواب نمی‌دهد. پیام تمرین را بخوان یا نمونهٔ دستور را ببین.');
        field.focus();
        return;
      }
      const log = `$ ${typed}\n${step.output}`.trimEnd();
      output.setText(output.textContent ? `${output.textContent}\n\n${log}` : log);
      output.scrollTop = output.scrollHeight;
      field.value = '';
      index += 1;
      live.setAttribute('data-result', 'ok');
      const done = index === lesson.simulation.length;
      live.setText(done ? 'تمرین کامل شد. خروجی را مرور کن و به سؤال جواب بده.' : 'دستور درست بود. یک قدم جلوتر رفتی.');
      if (done) {
        field.disabled = true;
        form.querySelector('button').disabled = true;
        hint.hidden = true;
        help.hidden = true;
        prompt.setText('خروجی‌ها را مرور کن.');
        if (coach.state.demoDone[lesson.id]) {
          count.setText('انجام شد');
          const replay = stage.createEl('button', { text: 'تکرار تمرین ترمینال', attr: { type: 'button' } });
          listen(replay, 'click', () => { index = 0; showTerminal(true); });
          replay.focus();
        } else await coach.finishPractice(lesson, live.textContent, output.textContent);
      } else {
        refresh();
        field.focus();
      }
    });
    refresh();
    if (focus) field.focus();
  }

  if (coach.state.demoDone[lesson.id]) showResult();
  else showTerminal();

  const details = coach.card.createEl('details', { cls: 'mlg-real' });
  details.createEl('summary', { text: 'تمرین همین مرحله در ترمینال واقعی' });
  const list = details.createEl('ol');
  for (const step of lesson.setup) list.createEl('li', { text: step });
  const commands = details.createEl('ol', { cls: 'mlt-real-commands' });
  for (const step of lesson.simulation) {
    const item = commands.createEl('li');
    item.createEl('p', { text: step.task });
    item.createEl('code', { attr: { dir: 'ltr' }, text: step.command });
  }
  const evidence = details.createEl('p');
  evidence.createEl('strong', { text: 'نشانهٔ موفقیت' });
  evidence.createSpan({ text: lesson.evidence });
}
