// ---- 43-live-vscode-course.js ----
function buildVscodeLiveLessons() {
  return VscodePracticeCourse.map((step, index) => {
    const right = { id: 'right', label: step.right, correct: true };
    const wrong = { id: 'retry', label: step.wrong, feedback: step.feedback };
    return {
      ...step, overview: step.action, questionOnly: true,
      question: { q: step.question, options: index % 2 ? [wrong, right] : [right, wrong], feedback: step.feedback },
    };
  });
}

function renderVscodeLivePractice(coach, lesson) {
  const box = coach.card.createDiv({ cls: 'mlv-practice' });
  const result = box.createEl('p', { cls: 'mlv-status', attr: { role: 'status' } });
  const controls = box.createDiv({ cls: 'mlv-controls' });
  const button = text => controls.createEl('button', { text, attr: { type: 'button' } });
  const create = button('آماده‌کردن پوشهٔ تمرینی');
  const launch = button('باز کردن VS Code');
  const copy = button('کپی مسیر پوشه');
  const check = button('تأیید قدم و ادامه');
  const help = box.createEl('details', { cls: 'mlg-real' });
  help.createEl('summary', { text: 'آماده‌سازی VS Code' });
  help.createEl('p', { text: 'افزونهٔ همراه Learning Coach را از فایل VSIX نصب کن و VS Code دسکتاپ را روی همین دستگاه باز کن. پوشهٔ ساختگی تمرین را به‌عنوان یک پوشهٔ جدا باز کن.' });
  help.createEl('p', { text: 'اگر دکمهٔ باز کردن کار نکرد، مسیر را کپی کن و با File → Open Folder پوشه را باز کن. بعد از اتصال، Learning Coach در نوار پایین VS Code راهنمای قدم فعلی را نشان می‌دهد.' });
  let session;
  let polling = false;
  const scope = coach.renderScope;
  const active = () => !coach.isDestroyed && coach.renderScope === scope;

  function showControls() {
    create.hidden = Boolean(session);
    launch.hidden = copy.hidden = !session;
    check.hidden = coach.state.demoDone[lesson.id] === true;
  }
  showControls();
  check.disabled = true;
  result.setText('یک پوشهٔ تمرینی بساز تا ارتباط با VS Code شروع شود.');

  async function refresh() {
    if (!active() || polling || !session) return;
    polling = true;
    try {
      const flags = await VscodePracticeBridge.readStatus(session);
      if (!active()) return;
      check.disabled = flags?.[lesson.id] !== true;
      const label = !flags ? 'منتظر VS Code هستیم. پوشهٔ تمرین و افزونهٔ همراه را در VS Code باز کن.'
        : check.disabled ? 'VS Code متصل است. کار این قدم را در همان پنجره انجام بده.'
          : lesson.evidence;
      if (result.textContent !== label) result.setText(label);
    } catch {
      if (!active()) return;
      check.disabled = true;
      result.setText('وضعیت تمرین خوانده نشد. پوشهٔ تمرینی را دوباره در VS Code باز کن.');
    } finally { polling = false; }
  }

  async function attach(next) {
    if (!active()) return;
    await VscodePracticeBridge.setGoal(next, lesson.id);
    if (!active()) return;
    session = next;
    showControls();
    await refresh();
  }

  coach.registerDomEvent(create, 'click', async () => {
    if (create.disabled || session) return;
    create.disabled = true;
    try {
      const prepared = await VscodePracticeBridge.createSession();
      if (!active()) return;
      coach.state.vscodePracticeId = prepared.id;
      await coach.persistState();
      await attach(prepared);
    } catch {
      if (active()) result.setText('پوشهٔ تمرینی آماده نشد. دوباره تلاش کن.');
    } finally { create.disabled = false; }
  });
  coach.registerDomEvent(launch, 'click', async () => {
    if (!session) return;
    const uri = VscodePracticeBridge.codeUri(session);
    let shell;
    try { shell = require('electron').shell; } catch { /* The desktop URL fallback is below. */ }
    if (shell?.openExternal) {
      try { await shell.openExternal(uri); return; } catch { /* The copied path is also available. */ }
    }
    window.open(uri, '_blank', 'noopener');
  });
  coach.registerDomEvent(copy, 'click', async () => {
    if (session) await navigator.clipboard.writeText(session.workspace);
  });
  coach.registerDomEvent(check, 'click', async () => {
    if (check.disabled || !session) return;
    const flags = await VscodePracticeBridge.readStatus(session);
    if (active() && flags?.[lesson.id]) await coach.finishPractice(lesson, lesson.evidence);
    else await refresh();
  });

  if (coach.state.vscodePracticeId) {
    result.setText('در حال بررسی پوشهٔ تمرینی قبلی…');
    create.disabled = true;
    VscodePracticeBridge.openSession(coach.state.vscodePracticeId).then(attach).catch(() => {
      if (active()) result.setText('پوشهٔ قبلی در دسترس نیست. می‌توانی پوشهٔ تازه بسازی و کارهای قبلی را با دکمهٔ برگشت مرور کنی.');
    }).finally(() => { create.disabled = false; });
  }
  scope.registerInterval(window.setInterval(() => void refresh(), 1000));
}
