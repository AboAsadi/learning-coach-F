// ---- 06-course-package-runner.js ----
const COURSE_PACKAGE_GROUP = 'دوره‌های افزوده‌شده';

function packagedCourse(pack) {
  return {
    id: CoursePackages.key(pack.id), title: pack.title, description: pack.description,
    icon: 'book-copy', status: 'available', group: COURSE_PACKAGE_GROUP,
    lengthLabel: `${pack.lessons.length} گام`, lessonBuilder: () => pack.lessons,
    coachLabel: pack.title, finishTitle: 'دوره کامل شد',
    finishText: 'برای مرور، از آخرین گام برگرد یا دوباره از مرکز آموزش دوره را باز کن.',
    renderLesson(coach, lesson) {
      renderPackagedStep(coach.card, lesson, {
        completed: coach.state.completed.includes(lesson.id),
        listen: (element, event, handler) => coach.registerDomEvent(element, event, handler),
        finish: () => coach.advanceQuestion(lesson),
      });
    },
  };
}

function renderPackagedStep(parent, lesson, { completed = false, listen, finish }) {
  const section = parent.createDiv({ cls: 'mlp-step', attr: { 'data-step-type': lesson.type } });
  if (lesson.body) section.createEl('p', { cls: 'mlp-step-text', text: lesson.body, attr: { dir: 'auto' } });
  if (lesson.example) section.createEl('pre', { text: lesson.example, attr: { dir: 'auto' } });
  const activity = section.createDiv();
  const status = section.createEl('p', { cls: 'mlp-step-status', attr: { role: 'status' } });
  const next = section.createEl('button', { cls: 'mll5-primary mlp-next', text: 'ادامه', attr: { type: 'button' } });
  next.disabled = !completed && lesson.type !== 'read';
  listen(next, 'click', async () => {
    if (next.disabled) return;
    next.disabled = true;
    try { await finish(); }
    finally { if (next.isConnected) next.disabled = false; }
  });
  const button = (target, label, cls = '') => target.createEl('button', { cls, text: label, attr: { type: 'button' } });
  const allow = (ready, message) => {
    next.disabled = !ready && !completed;
    status.setText(message);
    status.toggleClass('is-error', !ready);
  };

  if (lesson.type === 'walkthrough') {
    const pages = activity.createEl('ol', { cls: 'mlp-walkthrough' });
    let count = 0;
    const reveal = button(activity, 'نمایش قدم بعد', 'mlp-reveal');
    const show = () => {
      pages.createEl('li', { text: lesson.pages[count++], attr: { dir: 'auto' } });
      if (count === lesson.pages.length) {
        reveal.disabled = true;
        allow(true, 'همهٔ قدم‌ها را دیدی.');
      }
    };
    listen(reveal, 'click', show);
    show();
  }

  if (lesson.type === 'quiz') {
    activity.createEl('p', { cls: 'mlp-step-prompt', text: lesson.prompt, attr: { dir: 'auto' } });
    const options = activity.createDiv({ cls: 'mlp-options' });
    const choices = lesson.options.map(label => button(options, label, 'mll5-option mlp-option'));
    choices.forEach((choice, index) => {
      choice.setAttribute('aria-pressed', 'false');
      listen(choice, 'click', () => {
        for (const candidate of choices) candidate.setAttribute('aria-pressed', String(candidate === choice));
        const correct = index === lesson.correctIndex;
        allow(correct, correct ? lesson.feedback || 'پاسخ درست است.' : 'این گزینه درست نیست. دوباره امتحان کن.');
      });
    });
  }

  if (lesson.type === 'practice') {
    const label = activity.createEl('label', { cls: 'mlp-practice-label' });
    label.createSpan({ cls: 'mlp-step-prompt', text: lesson.prompt, attr: { dir: 'auto' } });
    const response = label.createEl('textarea', { cls: 'mlp-answer', attr: {
      dir: 'auto', maxlength: String(CoursePackages.MAX_INPUT), spellcheck: 'false',
    } });
    response.value = lesson.starter;
    const validate = button(activity, 'بررسی پاسخ', 'mlp-check');
    if (lesson.hint) {
      const hint = activity.createEl('details', { cls: 'mlp-hint' });
      hint.createEl('summary', { text: 'راهنما' });
      hint.createEl('p', { text: lesson.hint, attr: { dir: 'auto' } });
    }
    listen(validate, 'click', () => {
      const correct = CoursePackages.checkAnswer(lesson, response.value);
      allow(correct, correct ? 'پاسخ شرایط تمرین را دارد.' : 'پاسخ هنوز شرایط تمرین را ندارد. متن سؤال و راهنما را بررسی کن.');
    });
    listen(response, 'input', () => {
      next.disabled = !completed;
      status.setText('');
    });
  }
}
