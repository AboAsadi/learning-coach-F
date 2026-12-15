// ---- 20-tutorial-controller.js ----
// ============================================================================
// Tutorial state machine + Coach UI
// ============================================================================
class TutorialController extends Component {
  constructor(plugin, state, persist, courseDefinition = null) {
    super();
    this.plugin = plugin;
    this.app = plugin.app;
    this.state = state;
    this.persist = persist;
    this.courseDefinition = courseDefinition;
    this.lessons = courseDefinition?.lessonBuilder?.() || buildLessons();
    this.card = null;
    this.overlay = null;
    this.spotlight = null;
    this.currentTarget = null;
    this.demoHintEl = null;
    this.demoPreviewEl = null;
    this.livePreviewEpoch = 0;
    this.isBusy = false;
    this.raf = null;
    this.lastContextKey = '';
    this.resizeObserver = null;
    this.pointer = { x: -1, y: -1 };
    this.fastForwardDemo = false;
    this.demoPaused = false;
    this.demoAbort = false;
    this.demoAnchorRect = null;
    this.assistBusy = false;
    this.tickBusy = false;
    this.tickPending = false;
    this.timers = new Set();
    this.waiters = new Map();
    this.createdWhileWaiting = new Set();
    this.renderScope = null;
    this.minimized = false;
    this.positionEpoch = 0;
    this.lastPlacement = null;
    this.lastCardPosition = null;
    this.manualPosition = null;
    this.manualPositionScope = null;
    this.dragState = null;
    this.dragCleanup = null;
    this.confettiLayers = new Set();
    this.revisitHold = null;
    this.renderedStage = null;
    this.completePinnedPosition = null;
    this.demoPinnedPosition = null;
    this.exerciseCache = null;
    this.celebratedLessons = new Set();
    this.finishCelebrated = false;
  }

  get lesson() { return this.lessons[this.state.lessonIndex]; }

  async start() {
    this.buildShell();
    this.bindEvents();
    await this.normalizeState();
    if (this.isDestroyed) return;
    await this.render();
    if (this.isDestroyed) return;
    this.registerInterval(window.setInterval(() => this.requestTick(), 1500));
  }

  async normalizeState() {
    this.state = normalizeState(this.state, DEFAULT_STATE, this.lessons.map(l => l.id));
    await this.persistState();
  }

  // Removed cards release their event handlers and Markdown render children.
  resetCard() {
    if (this.renderScope) this.removeChild(this.renderScope);
    this.renderScope = this.addChild(new Component());
    this.card.empty();
    this.livePreviewEpoch++;
  }

  registerDomEvent(el, event, callback, options) {
    const guarded = (...args) => {
      if (this.isDestroyed) return;
      try { Promise.resolve(callback(...args)).catch(err => this.plugin.reportError(err)); }
      catch (err) { this.plugin.reportError(err); }
    };
    if (this.renderScope && this.card?.contains(el)) return this.renderScope.registerDomEvent(el, event, guarded, options);
    return super.registerDomEvent(el, event, guarded, options);
  }

  wait(ms) {
    if (this.isDestroyed) return Promise.resolve();
    return new Promise(resolve => {
      const timer = window.setTimeout(() => { this.timers.delete(timer); this.waiters.delete(timer); resolve(); }, ms);
      this.timers.add(timer);
      this.waiters.set(timer, resolve);
    });
  }

  requestTick(force = false) {
    if (this.isDestroyed || this.tickTimer) return;
    this.tickTimer = window.setTimeout(() => {
      this.timers.delete(this.tickTimer);
      this.tickTimer = null;
      this.tick(force).catch(err => this.plugin.reportError(err));
    }, 100);
    this.timers.add(this.tickTimer);
  }

  buildShell() {
    const root = document.body.createDiv({ cls: 'mll5-root' });
    this.root = root;
    this.spotlight = root.createDiv({ cls: 'mll5-spotlight' });
    this.card = root.createDiv({ cls: 'mll5-card' });
    this.card.setAttribute('dir', 'rtl');
    this.card.setAttribute('role', 'region');
    this.card.setAttribute('aria-label', this.courseDefinition?.title || 'مربی یادگیری Markdown');
    this.overlay = new ExerciseOverlay(this);
    this.addChild(this.overlay);

    this.resizeObserver = new ResizeObserver(() => this.scheduleReposition());
    this.resizeObserver.observe(document.body);
    this.resizeObserver.observe(this.card);
  }

  bindEvents() {
    this.registerEvent(this.app.vault.on('create', file => {
      let changed = false;
      const contextKey = this.state.stage === 'CONTEXT' ? this.resolveContext()?.key : '';
      if (file instanceof TFile && file.extension === 'md' && contextKey === 'new-note' && !this.state.createdCandidate) {
        this.createdWhileWaiting.add(file.path);
      }
      if (file instanceof TFolder && contextKey === 'create-folder' && file.parent?.path === '/') {
        this.state.courseFolderPath = file.path;
        changed = true;
      }
      if (changed) this.persistState().catch(err => this.plugin.reportError(err));
      this.requestTick(true);
    }));
    this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
      const folder = file instanceof TFolder;
      if (this.createdWhileWaiting.delete(oldPath)) this.createdWhileWaiting.add(file.path);
      this.state.createdCandidate = remapPath(this.state.createdCandidate, oldPath, file.path, folder);
      this.state.courseFolderPath = remapPath(this.state.courseFolderPath, oldPath, file.path, folder);
      if (this.state.exercise) this.state.exercise.notePath = remapPath(this.state.exercise.notePath, oldPath, file.path, folder);
      for (const key of Object.keys(this.state.bindings)) this.state.bindings[key] = remapPath(this.state.bindings[key], oldPath, file.path, folder);
      this.persistState().catch(err => this.plugin.reportError(err));
      this.requestTick(true);
    }));
    this.registerEvent(this.app.vault.on('delete', file => {
      const gone = file.path;
      const isDeletedPath = path => path === gone || (file instanceof TFolder && path?.startsWith(`${gone}/`));
      if (isDeletedPath(this.state.createdCandidate)) { this.state.createdCandidate = null; this.state.candidateVerified = false; }
      if (isDeletedPath(this.state.courseFolderPath)) this.state.courseFolderPath = null;
      for (const [key, value] of Object.entries(this.state.bindings || {})) {
        if (isDeletedPath(value)) delete this.state.bindings[key];
      }
      this.createdWhileWaiting.delete(gone);
      if (isDeletedPath(this.state.exercise?.notePath)) this.overlay?.hide();
      this.persistState().catch(err => this.plugin.reportError(err));
      this.requestTick(true);
    }));
    this.registerEvent(this.app.vault.on('modify', file => {
      if (file.path === this.state.exercise?.notePath) this.requestTick(true);
    }));
    this.registerEvent(this.app.workspace.on('editor-change', (_editor, view) => {
      if (view.file?.path === this.state.exercise?.notePath) { this.plugin.educationalResources?.noteInteractive(); this.requestTick(true); }
    }));
    this.registerEvent(this.app.workspace.on('file-open', file => {
      if (file instanceof TFile && this.state.stage === 'CONTEXT' && !this.state.createdCandidate &&
          this.createdWhileWaiting.has(file.path) && this.resolveContext()?.key === 'new-note') {
        this.state.createdCandidate = file.path;
        this.state.candidateVerified = true;
        this.createdWhileWaiting.clear();
        this.persistState().catch(err => this.plugin.reportError(err));
      }
      this.requestTick(true);
    }));
    for (const event of ['active-leaf-change', 'layout-change']) {
      this.registerEvent(this.app.workspace.on(event, () => this.requestTick(true)));
    }


    this.registerDomEvent(window, 'resize', () => {
      // Re-score position on a genuine viewport change; do not remain pinned off-screen.
      this.demoPinnedPosition = null;
      this.completePinnedPosition = null;
      this.scheduleReposition();
    });
    this.registerDomEvent(document, 'scroll', () => this.scheduleReposition(), true);
    this.registerDomEvent(document, 'pointermove', e => {
      this.pointer = { x: e.clientX, y: e.clientY };
      this.overlay?.updateHover(this.pointer);
    });
    this.registerDomEvent(document, 'keyup', () => this.overlay?.refresh());
    this.registerDomEvent(document, 'click', () => this.requestTick(true));
  }

  async tick(force = false) {
    if (this.isDestroyed || !this.state.active || this.isBusy || !this.lesson) return;
    if (this.tickBusy) { this.tickPending = true; return; }
    this.tickBusy = true;
    const lessonId = this.lesson.id;
    try {
      if (this.state.stage === 'CONTEXT') {
        // Some Obsidian versions emit file-open before our create listener completes.
        // Promote only a path observed by the create event, never an arbitrary active file.
        if (!this.state.createdCandidate) {
          const active = getActiveFile(this.app);
          if (active instanceof TFile && this.createdWhileWaiting.has(active.path)) {
            this.state.createdCandidate = active.path;
            this.state.candidateVerified = true;
            this.createdWhileWaiting.delete(active.path);
            await this.persistState();
          }
        }
        const ctx = this.resolveContext();
        const key = JSON.stringify([ctx.done, ctx.key, ctx.text, ctx.detail]);
        if (ctx.done) {
          if (this.isRevisitHeld('CONTEXT')) {
            this.renderHeldContextIfNeeded();
            return;
          }
          this.state.stage = 'DEMO_READY';
          this.lastContextKey = '';
          await this.persistState();
          if (!this.isDestroyed) await this.render();
          return;
        }
        if (key !== this.lastContextKey) { this.lastContextKey = key; await this.renderContext(ctx); }
        this.updateTarget(ctx.target);
      } else if (this.state.stage === 'EXERCISE') {
        const result = await this.validateCurrentExercise();
        if (this.isDestroyed || this.lesson.id !== lessonId || this.state.stage !== 'EXERCISE') return;
        this.overlay?.refresh();
        if (result.complete) {
          if (this.isRevisitHeld('EXERCISE')) {
            this.updateExerciseStatus({ next: 'این تمرین قبلاً کامل شده؛ اگر خواستی مرورش کن و بعد «ادامه» را بزن.' });
            return;
          }
          this.completePinnedPosition = this.captureCardPosition();
          this.state.stage = 'COMPLETE';
          if (!this.state.completed.includes(lessonId)) this.state.completed.push(lessonId);
          this.overlay?.hide();
          await this.persistState();
          if (!this.isDestroyed) await this.render();
        } else this.updateExerciseStatus(result);
      }
      this.scheduleReposition();
    } finally {
      this.tickBusy = false;
      if (this.tickPending) { this.tickPending = false; this.requestTick(true); }
    }
  }

  async render() {
    if (this.isDestroyed || !this.card || !this.lesson) return;
    const restoreFocus = this.card.contains(document.activeElement);
    const scope = this.positionScopeKey();
    if (this.manualPositionScope && this.manualPositionScope !== scope) {
      this.manualPosition = null;
      this.manualPositionScope = null;
    }
    if (this.renderedStage && this.renderedStage !== this.state.stage && this.state.stage !== 'COMPLETE') this.completePinnedPosition = null;
    if (!['DEMO_RUNNING','DEMO_REVIEW'].includes(this.state.stage)) this.demoPinnedPosition = null;
    this.renderedStage = this.state.stage;
    this.resetCard();
    this.card.className = `mll5-card mll5-stage-${this.state.stage.toLowerCase()}`;
    this.card.toggleClass('mlg-course-card', Boolean(this.lesson.simulation));
    this.card.toggleClass('mlg-vscode-card', this.courseDefinition?.id === 'git-vscode' && this.state.stage === 'QUESTION');
    if (this.state.stage !== 'DEMO_RUNNING') this.demoAnchorRect = null;
    this.spotlight.removeClass('is-visible');
    this.updateTarget(null);

    if (this.state.stage === 'QUESTION') this.renderQuestion();
    else if (this.state.stage === 'CONTEXT') {
      const ctx = this.resolveContext();
      if (ctx.done && this.isRevisitHeld('CONTEXT')) this.renderHeldContext();
      else await this.renderContext(ctx);
    }
    else if (this.state.stage === 'DEMO_READY') this.renderDemoReady();
    else if (this.state.stage === 'DEMO_RUNNING') this.renderDemoRunning();
    else if (this.state.stage === 'DEMO_REVIEW') await this.renderDemoReview();
    else if (this.state.stage === 'EXERCISE') await this.renderExercise();
    else if (this.state.stage === 'COMPLETE') this.renderComplete();
    else if (this.state.stage === 'FINISHED') this.renderFinished();

    this.card.toggleClass('is-minimized', this.minimized);
    this.restartCardEntranceAnimation();
    const workbenchPrompt = this.minimized ? null : this.card.querySelector('.mlg-prompt');
    if (!this.isDestroyed && workbenchPrompt) workbenchPrompt.focus({ preventScroll: true });
    else if (restoreFocus && !this.isDestroyed) this.card.querySelector('.mll5-primary:not([disabled]), .mll5-option:not([disabled]), .mll5-close')?.focus({ preventScroll: true });
    this.scheduleReposition();
  }


  renderTop(label) {
    const top = this.card.createDiv({ cls: 'mll5-top mll5-drag-handle', attr: { title: 'برای جابه‌جایی مربی، این نوار را بکش' } });
    const meta = top.createDiv({ cls: 'mll5-top-meta' });
    const mascot = meta.createDiv({ cls: 'mll5-mascot', attr: { 'aria-hidden': 'true' } });
    mascot.createEl('img', { cls: 'mll5-mascot-img', attr: { src: MLL_COACH_LOGO_DATA_URL, alt: '' } });
    const kickerWrap = meta.createDiv({ cls: 'mll5-kicker-wrap' });
    const grip = kickerWrap.createSpan({ cls: 'mll5-grip', attr: { 'aria-hidden': 'true' } });
    try { setIcon(grip, 'grip-horizontal'); } catch (_) { grip.setText('⋮⋮'); }
    kickerWrap.createDiv({ cls: 'mll5-kicker', text: label });
    kickerWrap.createDiv({ cls: 'mll5-kicker-sub', text: this.courseDefinition?.coachLabel || 'مربی تعاملی Markdown' });
    meta.createDiv({ cls: 'mll5-count', text: `${this.state.lessonIndex + 1} از ${this.lessons.length}` });
    this.registerDomEvent(top, 'pointerdown', event => this.beginCoachDrag(event, top));

    const actions = top.createDiv({ cls: 'mll5-top-actions' });
    if (this.canGoBack()) {
      const back = actions.createEl('button', { cls: 'mll5-nav-icon', attr: { type: 'button', 'aria-label': 'برگشت کامل به مرحلهٔ قبل', title: 'مرحلهٔ قبل' } });
      try { setIcon(back, 'arrow-right'); } catch (_) { back.setText('↩'); }
      this.registerDomEvent(back, 'click', () => this.goBack());
    }
    const minimize = actions.createEl('button', { cls: 'mll5-nav-icon', attr: { type: 'button', 'aria-label': 'کوچک یا بزرگ کردن مربی', 'aria-expanded': String(!this.minimized), title: 'کوچک / بزرگ' } });
    minimize.setText(this.minimized ? '+' : '−');
    this.registerDomEvent(minimize, 'click', () => {
      this.minimized = !this.minimized;
      this.card.toggleClass('is-minimized', this.minimized);
      minimize.setText(this.minimized ? '+' : '−');
      minimize.setAttribute('aria-expanded', String(!this.minimized));
      this.scheduleReposition();
    });
    const close = actions.createEl('button', { cls: 'mll5-nav-icon mll5-close', attr: { type: 'button', 'aria-label': 'بستن آموزش؛ پیشرفت حفظ می‌شود', title: 'بستن آموزش؛ پیشرفت حفظ می‌شود' } });
    close.setText('×');
    this.registerDomEvent(close, 'click', () => this.plugin.stop(true));

    const count = this.state.completed.length;
    const progress = this.card.createDiv({ cls: 'mll5-progress', attr: { role: 'progressbar', 'aria-label': 'درس‌های تکمیل‌شده', 'aria-valuenow': String(count), 'aria-valuemin': '0', 'aria-valuemax': String(this.lessons.length) } });
    progress.createDiv({ cls: 'mll5-progress-fill', attr: { style: `width:${count / this.lessons.length * 100}%` } });
  }

  positionScopeKey() {
    return `${this.lesson?.id || 'none'}:${this.state.stage}`;
  }

  captureCardPosition() {
    if (!this.card?.isConnected) return null;
    const r = this.card.getBoundingClientRect();
    return isRectVisible(r) ? { left: r.left, top: r.top, scope: this.positionScopeKey() } : null;
  }

  beginCoachDrag(event, handle) {
    if (event.button !== 0 || event.target.closest('button, a, input, select, textarea')) return;
    this.dragCleanup?.();
    const rect = this.card.getBoundingClientRect();
    this.dragState = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, startLeft: rect.left, startTop: rect.top };
    this.manualPositionScope = this.positionScopeKey();
    this.manualPosition = { left: rect.left, top: rect.top };
    this.completePinnedPosition = null;
    this.demoPinnedPosition = null;
    this.card.addClass('is-dragging');
    handle.setPointerCapture?.(event.pointerId);
    event.preventDefault();

    const move = e => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const cardRect = this.card.getBoundingClientRect();
      const left = clamp(this.dragState.startLeft + e.clientX - this.dragState.startX, 8, Math.max(8, window.innerWidth - cardRect.width - 8));
      const top = clamp(this.dragState.startTop + e.clientY - this.dragState.startY, 8, Math.max(8, window.innerHeight - cardRect.height - 8));
      this.manualPosition = { left, top };
      this.card.style.left = `${left}px`;
      this.card.style.top = `${top}px`;
      this.card.dataset.placement = 'manual';
      this.lastCardPosition = { left, top };
    };
    const cleanupDrag = () => {
      this.dragState = null;
      this.card?.removeClass('is-dragging');
      document.removeEventListener('pointermove', move, true);
      document.removeEventListener('pointerup', end, true);
      document.removeEventListener('pointercancel', end, true);
      this.dragCleanup = null;
    };
    const end = e => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      try { handle.releasePointerCapture?.(e.pointerId); } catch (_) {}
      cleanupDrag();
    };
    this.dragCleanup = cleanupDrag;
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', end, true);
    document.addEventListener('pointercancel', end, true);
  }

  restartCardEntranceAnimation() {
    if (!this.card || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    this.card.removeClass('mll5-animate-in');
    void this.card.offsetWidth;
    this.card.addClass('mll5-animate-in');
  }

  isRevisitHeld(stage = this.state.stage) {
    return !!this.revisitHold && this.revisitHold.lessonId === this.lesson?.id && this.revisitHold.stage === stage;
  }

  holdCurrentStageAfterBack() {
    this.revisitHold = { lessonId: this.lesson?.id, stage: this.state.stage };
  }

  clearRevisitHold() { this.revisitHold = null; }

  renderHeldContextIfNeeded() {
    if (this.state.stage === 'CONTEXT' && this.isRevisitHeld('CONTEXT')) this.renderHeldContext();
  }

  renderHeldContext() {
    this.resetCard();
    this.card.className = 'mll5-card mll5-stage-context';
    this.renderTop('مرور مرحله');
    this.card.createEl('h2', { text: 'این قدم قبلاً انجام شده' });
    this.card.createEl('p', { cls: 'mll5-short', text: 'برگشتی تا این بخش را مرور کنی. وقتی آماده‌ای، خودت ادامه بده.' });
    const next = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
    this.registerDomEvent(next, 'click', async () => {
      this.clearRevisitHold();
      this.state.stage = 'DEMO_READY';
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    });
    this.updateTarget(null);
  }

  canGoBack() {
    return !(this.state.lessonIndex === 0 && this.state.stage === 'QUESTION');
  }

  async goBack() {
    if ((this.isBusy && this.state.stage !== 'DEMO_RUNNING') || this.isDestroyed || !this.state.active || !this.canGoBack()) return;
    const alreadyBusy = this.isBusy;
    if (!alreadyBusy) this.isBusy = true;
    try {
      if (this.state.stage === 'DEMO_RUNNING') {
        this.demoAbort = true;
        this.demoPaused = false;
        this.fastForwardDemo = false;
        this.state.stage = 'DEMO_READY';
      } else if (this.state.stage === 'FINISHED') {
        this.state.lessonIndex = Math.max(0, this.lessons.length - 1);
        this.state.stage = this.lesson.simulation ? 'QUESTION' : 'COMPLETE';
      } else if (this.state.stage === 'COMPLETE') {
        // Reviewing a previous stage must not erase completion or immediately auto-forward.
        this.state.stage = this.state.exercise?.lessonId === this.lesson.id ? 'EXERCISE' : (this.state.demoDone[this.lesson.id] ? 'DEMO_REVIEW' : 'DEMO_READY');
      } else if (this.state.stage === 'EXERCISE') {
        this.overlay?.hide();
        this.state.stage = this.state.demoDone[this.lesson.id] ? 'DEMO_REVIEW' : 'DEMO_READY';
      } else if (this.state.stage === 'DEMO_REVIEW') {
        this.state.stage = 'DEMO_READY';
      } else if (this.state.stage === 'DEMO_READY' || this.state.stage === 'CONTEXT') {
        this.state.stage = 'QUESTION';
      } else if (this.state.stage === 'QUESTION' && this.state.lessonIndex > 0) {
        this.state.lessonIndex -= 1;
        const prev = this.lessons[this.state.lessonIndex];
        this.state.stage = !prev.simulation && this.state.completed.includes(prev.id) ? 'COMPLETE' : 'QUESTION';
        this.state.createdCandidate = null;
        this.state.candidateVerified = false;
        if (this.state.exercise?.lessonId !== prev.id) this.state.exercise = null;
      }
      if (this.state.stage !== 'DEMO_READY') this.demoAbort = false;
      this.holdCurrentStageAfterBack();
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { if (!alreadyBusy) this.isBusy = false; }
  }


  renderQuestion() {
    const l = this.lesson;
    this.renderTop('آماده شو');
    if (!l.simulation && this.state.lessonIndex === 0 && !this.state.completed.length) {
      const welcome = this.card.createDiv({ cls: 'mll5-welcome' });
      welcome.createDiv({ cls: 'mll5-welcome-emblem', text: '✦', attr: { 'aria-hidden': 'true' } });
      welcome.createDiv({ cls: 'mll5-welcome-eyebrow', text: 'به کارگاه یادگیری خوش آمدی' });
      welcome.createEl('p', { text: '۱۵ قدم کوتاه؛ هر بار فقط یک کار.' });
    }
    this.card.createEl('h2', { text: l.title });
    this.card.createEl('p', { cls: 'mll5-overview', text: l.overview || l.explain || '' });
    if (l.simulation) {
      this.courseDefinition.renderPractice(this, l);
      if (!this.state.demoDone[l.id]) return;
    }
    const check = this.card.createDiv({ cls: 'mll5-quick-check' });
    check.createDiv({ cls: 'mll5-quick-check-label', text: 'یک سؤال کوتاه' });
    check.createEl('p', { cls: 'mll5-quick-check-question', text: l.question.q });
    const options = this.card.createDiv({ cls: 'mll5-options' });
    const selected = this.state.answers[l.id];
    const answered = l.question.options.some(opt => opt.id === selected && opt.correct);
    l.question.options.forEach(opt => {
      const btn = options.createEl('button', { cls: 'mll5-option', text: opt.label, attr: { type: 'button' } });
      if (selected === opt.id) btn.addClass(opt.correct ? 'is-correct' : 'is-wrong');
      btn.disabled = answered;
      this.registerDomEvent(btn, 'click', async () => {
        if (this.isBusy || this.state.stage !== 'QUESTION') return;
        this.isBusy = true;
        try {
          this.state.answers[l.id] = opt.id;
          await this.persistState();
          if (this.isDestroyed) return;
          await this.render();
          this.showInlineFeedback(opt.correct ? l.question.feedback : opt.feedback || 'یک بار دیگر از زاویهٔ کاربرد به سؤال نگاه کن.', opt.correct);
        } finally { this.isBusy = false; }
      });
    });
    this.card.createDiv({ cls: 'mll5-inline-feedback', attr: { 'aria-live': 'polite' } });
    if (answered) {
      this.showInlineFeedback(l.question.feedback, true);
      const next = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
      this.registerDomEvent(next, 'click', () => this.continueQuestion());
    } else if (!l.simulation) this.renderAssistButton('پاسخ را نشان بده', 'question');
  }

  async finishPractice(lesson, feedback, transcript = '') {
    if (this.isBusy || this.isDestroyed || this.lesson !== lesson || this.state.stage !== 'QUESTION') return;
    this.isBusy = true;
    this.state.demoDone[lesson.id] = true;
    try {
      await this.persistState();
      if (this.isDestroyed) return;
      await this.render();
      const announcement = this.card.querySelector('.mlg-feedback');
      announcement?.setText(feedback);
      announcement?.setAttribute('data-result', 'ok');
      if (transcript) this.card.querySelector('.mlt-transcript')?.setText(transcript);
      this.card.querySelector('.mll5-quick-check')?.scrollIntoView?.({ block: 'nearest' });
      this.card.querySelector('.mll5-option')?.focus({ preventScroll: true });
    } finally { this.isBusy = false; }
  }

  async continueQuestion() {
    if (this.isBusy || this.state.stage !== 'QUESTION') return;
    const l = this.lesson;
    if (l.simulation && !this.state.demoDone[l.id]) return;
    if (!l.question.options.some(opt => opt.correct && opt.id === this.state.answers[l.id])) return;
    this.clearRevisitHold();
    this.isBusy = true;
    try {
      if (l.questionOnly) {
        if (!this.state.completed.includes(l.id)) this.state.completed.push(l.id);
        if (this.state.lessonIndex === this.lessons.length - 1) this.state.stage = 'FINISHED';
        else {
          this.state.lessonIndex += 1;
          this.state.stage = 'QUESTION';
        }
        this.state.createdCandidate = null;
        this.state.candidateVerified = false;
      } else this.state.stage = 'CONTEXT';
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { this.isBusy = false; }
  }

  renderAssistButton(label, mode) {
    const wrap = this.card.createDiv({ cls: 'mll5-assist-wrap' });
    const btn = wrap.createEl('button', { cls: 'mll5-assist', attr: { type: 'button' } });
    const icon = btn.createSpan({ cls: 'mll5-assist-icon' });
    try { setIcon(icon, mode === 'fast-forward' ? 'fast-forward' : 'mouse-pointer-click'); } catch (_) {}
    btn.createSpan({ text: label });
    btn.disabled = this.assistBusy;
    this.registerDomEvent(btn, 'click', async () => {
      if (this.assistBusy) return;
      this.assistBusy = true;
      btn.disabled = true;
      btn.addClass('is-busy');
      try { await this.assistCurrentStep(mode); }
      catch (err) {
        console.error('[MLL v5.1] assist error', err);
        new Notice('نتوانستم این گام را خودکار انجام بدهم؛ می‌توانی خودت ادامه بدهی.');
      }
      finally {
        this.assistBusy = false;
        if (btn.isConnected) { btn.disabled = false; btn.removeClass('is-busy'); }
      }
    });
  }

  async assistCurrentStep(mode) {
    if (!this.lesson || !this.state.active) return;
    if (mode === 'question' || this.state.stage === 'QUESTION') return this.assistQuestion();
    if (mode === 'context' || this.state.stage === 'CONTEXT') return this.assistContext(this.resolveContext());
    if (mode === 'demo' || this.state.stage === 'DEMO_READY') {
      await this.markAssisted('demo');
      return this.runDemo();
    }
    if (mode === 'fast-forward' || this.state.stage === 'DEMO_RUNNING') {
      this.fastForwardDemo = true;
      await this.markAssisted('demo-fast-forward');
      this.setDemoHint('»', 'نمونه را سریع‌تر کامل می‌کنم.');
      return;
    }
    if (mode === 'exercise' || this.state.stage === 'EXERCISE') return this.assistExercise();
  }

  async assistQuestion() {
    if (this.isBusy || this.state.stage !== 'QUESTION') return;
    const correct = this.lesson.question.options.find(option => option.correct);
    if (!correct) return;
    this.isBusy = true;
    try {
      this.state.answers[this.lesson.id] = correct.id;
      await this.markAssisted('question');
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { this.isBusy = false; }
  }

  async assistContext(ctx) {
    if (!ctx || ctx.done) {
      this.state.stage = 'DEMO_READY';
      await this.persistState();
      await this.render();
      return;
    }
    await this.markAssisted(`context:${ctx.key}`);
    await this.persistState();
    if (this.isDestroyed || !this.state.active) return;
    const key = ctx.key || '';

    if (key === 'open-left-sidebar') {
      await this.openLeftSidebar();
    } else if (key === 'show-file-explorer' || key === 'open-explorer') {
      await this.openFileExplorer();
    } else if (key === 'create-folder') {
      if (!this.getCourseFolderPath()) {
        await this.app.vault.createFolder(COURSE_FOLDER);
        this.state.courseFolderPath = COURSE_FOLDER;
      }
    } else if (key === 'new-note') {
      await this.createUntitledCandidate();
    } else if (key === 'rename-note') {
      await this.renameCandidateForLesson();
    } else if (key === 'move-note') {
      await this.moveCandidateToCourseFolder();
    } else if (key === 'open-target-note' || key.startsWith('open:')) {
      const path = key.startsWith('open:') ? key.slice(5) : this.resolveBoundPath(this.lesson.notePath);
      await this.openNotePath(path);
    } else if (key === 'edit-mode') {
      await this.ensureEditMode();
    } else if (key === 'missing-seed') {
      const seeded = await ensureSeedNotes(this.app, this.getCourseFolderPath() || COURSE_FOLDER, () => !this.isDestroyed);
      Object.assign(this.state.bindings, seeded);
    } else {
      new Notice('برای این گام اقدام خودکار ایمن تعریف نشده است؛ لطفاً خودت آن را انجام بده.');
    }

    await this.wait(120);
    await this.tick(true);
  }

  async openLeftSidebar() {
    if (isLeftSidebarOpen()) return;
    if (this.app.workspace.leftSplit?.expand) { this.app.workspace.leftSplit.expand(); return; }
    const toggle = findLeftSidebarToggle(true);
    if (toggle instanceof HTMLElement && typeof toggle.click === 'function') {
      toggle.click();
      await this.wait(240);
    }
  }

  async openFileExplorer() {
    if (findVisibleFileExplorer()) return;
    if (!isLeftSidebarOpen()) {
      await this.openLeftSidebar();
      if (this.isDestroyed || !isLeftSidebarOpen()) return;
    }
    const opener = findFileExplorerOpener();
    if (opener instanceof HTMLElement && typeof opener.click === 'function') {
      opener.click();
      await this.wait(260);
      if (this.isDestroyed || findVisibleFileExplorer()) return;
    }
    try {
      const leaves = this.app.workspace.getLeavesOfType?.('file-explorer') || [];
      if (leaves.length && this.app.workspace.revealLeaf) {
        await this.app.workspace.revealLeaf(leaves[0]);
        return;
      }
      const leaf = this.app.workspace.getLeftLeaf?.(false);
      if (leaf?.setViewState) {
        await leaf.setViewState({ type: 'file-explorer', active: true });
        if (this.app.workspace.revealLeaf) await this.app.workspace.revealLeaf(leaf);
      }
    } catch (err) { console.debug('[MLL v5.2] open explorer fallback failed', err); }
  }

  getCourseFolderPath() {
    const saved = this.state.courseFolderPath;
    if (saved && this.app.vault.getAbstractFileByPath(saved) instanceof TFolder) return saved;
    const exact = this.app.vault.getAbstractFileByPath(COURSE_FOLDER);
    if (exact instanceof TFolder) { this.state.courseFolderPath = exact.path; return exact.path; }
    const flexible = findFlexibleFolder(this.app, COURSE_FOLDER);
    if (flexible) { this.state.courseFolderPath = flexible.path; return flexible.path; }
    return null;
  }

  resolveBoundPath(canonicalPath) {
    if (!canonicalPath) return null;
    const bound = this.state.bindings?.[canonicalPath];
    if (bound && this.app.vault.getAbstractFileByPath(bound) instanceof TFile) return bound;
    const base = canonicalPath?.split('/').pop()?.replace(/\.md$/i, '');
    const folderPath = this.getCourseFolderPath();
    const scopedPath = folderPath ? `${folderPath}/${canonicalPath.split('/').pop()}` : canonicalPath;
    if (this.app.vault.getAbstractFileByPath(scopedPath) instanceof TFile) return scopedPath;
    const flexible = base ? findFlexibleFile(this.app, base, folderPath) : null;
    if (flexible) {
      if (!this.state.bindings) this.state.bindings = {};
      this.state.bindings[canonicalPath] = flexible.path;
      return flexible.path;
    }
    return canonicalPath;
  }

  bindCanonical(canonicalPath, actualPath) {
    if (!canonicalPath || !actualPath) return;
    if (!this.state.bindings) this.state.bindings = {};
    this.state.bindings[canonicalPath] = actualPath;
  }

  // Only files created while this tutorial step was active may become candidates.
  // Never infer ownership from a filename, location, or whichever note happens to be active.
  getCreationCandidateFile() {
    const path = this.state.createdCandidate;
    const file = path ? this.app.vault.getAbstractFileByPath(path) : null;
    return this.state.candidateVerified === true && file instanceof TFile && file.extension === 'md' ? file : null;
  }

  desiredTargetInfo() {
    if (this.lesson.context === 'CREATE_FIRST_NOTE') return { path: NOTES.structure, base: 'آموزش 01 - ساختار متن' };
    if (this.lesson.context === 'CREATE_FINAL_NOTE') return { path: NOTES.final, base: 'سؤال‌های مرور من' };
    return { path: this.lesson.notePath, base: this.lesson.notePath?.split('/').pop()?.replace(/\.md$/i, '') || 'یادداشت' };
  }

  async createUntitledCandidate() {
    let n = 0, path;
    do {
      const name = n === 0 ? 'بدون نام.md' : `بدون نام ${n + 1}.md`;
      path = name;
      n += 1;
    } while (this.app.vault.getAbstractFileByPath(path));
    const file = await this.app.vault.create(path, '');
    this.state.createdCandidate = file.path;
    this.state.candidateVerified = true;
    await this.persistState();
    if (!this.isDestroyed) await this.app.workspace.getLeaf(false).openFile(file);
  }

  async renameCandidateForLesson() {
    const info = this.desiredTargetInfo();
    const candidate = this.getCreationCandidateFile();
    if (!(candidate instanceof TFile)) { new Notice('Note مربوط به این مرحله پیدا نشد. Note تازه را فعال کن و دوباره بزن.'); return; }
    const parent = candidate.parent?.path && candidate.parent.path !== '/' ? `${candidate.parent.path}/` : '';
    const newPath = `${parent}${info.base}.md`;
    if (candidate.path === newPath) return;
    if (this.app.vault.getAbstractFileByPath(newPath)) { new Notice('یادداشتی با این نام وجود دارد؛ نام دیگری انتخاب کن.'); return; }
    if (this.app.fileManager?.renameFile) await this.app.fileManager.renameFile(candidate, newPath);
    else if (this.app.vault.rename) await this.app.vault.rename(candidate, newPath);
    this.state.createdCandidate = newPath;
    await this.persistState();
  }

  async moveCandidateToCourseFolder() {
    const info = this.desiredTargetInfo();
    const candidate = this.getCreationCandidateFile();
    if (!(candidate instanceof TFile)) { new Notice('Note مربوط به این مرحله پیدا نشد. Note تازه را فعال کن و دوباره بزن.'); return; }
    let folderPath = this.getCourseFolderPath();
    if (!folderPath) {
      await this.app.vault.createFolder(COURSE_FOLDER);
      folderPath = COURSE_FOLDER;
      this.state.courseFolderPath = folderPath;
    }
    if (this.isDestroyed || !this.state.active) return;
    const destination = `${folderPath}/${candidate.name}`;
    if (candidate.path !== destination && this.app.vault.getAbstractFileByPath(destination)) { new Notice('در پوشهٔ تمرین یادداشتی با این نام وجود دارد. نام را تغییر بده.'); return; }
    if (candidate.path !== destination) {
      if (this.app.fileManager?.renameFile) await this.app.fileManager.renameFile(candidate, destination);
      else if (this.app.vault.rename) await this.app.vault.rename(candidate, destination);
      this.state.createdCandidate = destination;
    }
    this.bindCanonical(info.path, this.state.createdCandidate || destination);
    await this.persistState();
    const movedPath = this.state.createdCandidate || destination;
    if (!this.isDestroyed && getActiveFile(this.app)?.path !== movedPath) await this.openNotePath(movedPath);
  }

  async openNotePath(path) {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) return;
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file);
    try { this.app.workspace.setActiveLeaf?.(leaf, { focus: true }); } catch (_) {}
  }

  async ensureEditMode() {
    const view = getActiveMarkdownView(this.app);
    if (!view || view.getMode() === 'source') return;
    await view.leaf.setViewState({ ...view.leaf.getViewState(), state: { ...view.getState(), mode: 'source' } });
    if (!this.isDestroyed) view.editor?.focus();
  }

  async assistExercise() {
    if (this.isBusy || this.isDestroyed) return;
    const l = this.lesson, ex = this.state.exercise;
    const view = getActiveMarkdownView(this.app);
    if (!ex || ex.lessonId !== l.id || view?.file?.path !== ex.notePath || view.getMode() !== 'source') {
      new Notice('برای افزودن نمونه، یادداشت تمرین را در حالت ویرایش باز کن.'); return;
    }
    const { region, length } = this.readExercise(view.editor, ex);
    if (!region.valid) { new Notice('محدودهٔ تمرین پیدا نشد؛ از «فضای تمرین تازه» استفاده کن.'); return; }
    const sample = getAssistExerciseText(l.id);
    if (!sample) return;
    const at = view.editor.offsetToPos(region.end);
    const hasFollowingSection = region.end < length;
    const prefix = region.text.trim() ? (region.text.endsWith('\n') ? '\n' : '\n\n') : '';
    view.editor.replaceRange(prefix + sample + (hasFollowingSection ? '\n\n' : ''), at);
    await this.markAssisted('exercise');
    await this.persistState();
    this.requestTick(true);
  }

  async markAssisted(kind) {
    const id = this.lesson?.id || 'unknown';
    if (!this.state.assisted) this.state.assisted = {};
    if (!Array.isArray(this.state.assisted[id])) this.state.assisted[id] = [];
    if (!this.state.assisted[id].includes(kind)) this.state.assisted[id].push(kind);
  }

  showInlineFeedback(text, good) {
    const el = this.card.querySelector('.mll5-inline-feedback');
    if (!el) return;
    el.textContent = text || '';
    el.className = `mll5-inline-feedback ${good ? 'is-good' : 'is-soft'}`;
  }

  async renderContext(ctx) {
    if (this.isDestroyed || !this.card) return;
    this.resetCard();
    this.card.className = 'mll5-card mll5-stage-context';
    this.card.toggleClass('is-minimized', this.minimized);
    this.lastContextKey = JSON.stringify([ctx.done, ctx.key, ctx.text, ctx.detail]);
    this.renderTop('یک قدم');
    this.card.createEl('h2', { text: ctx.title || 'محیط را آماده کن' });
    const action = this.card.createDiv({ cls: 'mll5-one-action' });
    action.createDiv({ cls: 'mll5-action-icon', text: '→' });
    action.createDiv({ cls: 'mll5-action-text', text: ctx.text });
    if (ctx.detail) this.card.createDiv({ cls: 'mll5-note', text: ctx.detail });
    this.renderAssistButton('این گام را برایم انجام بده', 'context');
    this.updateTarget(ctx.target);
  }

  renderDemoReady() {
    const l = this.lesson;
    this.renderTop('نگاه کن');
    this.card.createEl('h2', { text: l.title });
    this.card.createEl('p', { cls: 'mll5-short', text: l.explain });
    if (l.syntaxFacts?.length) {
      const facts = this.card.createDiv({ cls: 'mll5-syntax-facts' });
      l.syntaxFacts.slice(0, 3).forEach(f => {
        const row = facts.createDiv({ cls: 'mll5-syntax-row' });
        row.createEl('code', { text: f.token });
        row.createSpan({ text: f.meaning });
      });
    }
    const btn = this.card.createEl('button', { cls: 'mll5-primary', text: l.demoLabel || 'نمونه را ببین', attr: { type: 'button' } });
    this.registerDomEvent(btn, 'click', () => this.runDemo());
    const practice = this.card.createEl('button', { cls: 'mll5-help', text: 'خودم از حافظه تمرین می‌کنم', attr: { type: 'button' } });
    this.registerDomEvent(practice, 'click', () => this.insertExercise(false));
    this.card.createDiv({ cls: 'mll5-note', text: 'نمونه ابتدا اینجا نمایش داده می‌شود؛ افزودن آن به یادداشت با انتخاب توست.' });
    this.updateTarget(findActiveEditor());
  }

  renderDemoRunning() {
    this.renderTop('نگاه کن');
    this.card.createEl('h2', { text: 'علامت‌ها را دنبال کن' });
    this.demoHintEl = this.card.createDiv({ cls: 'mll5-demo-hint', attr: { 'aria-live': 'polite' } });
    this.demoHintEl.createEl('code', { text: '…' });
    this.demoHintEl.createSpan({ text: 'Syntax آهسته‌تر نوشته می‌شود؛ به علامت‌ها نگاه کن.' });
    const panels = this.card.createDiv({ cls: 'mll5-demo-panels' });
    const sourcePanel = panels.createDiv({ cls: 'mll5-panel mll5-panel-source' });
    sourcePanel.createDiv({ cls: 'mll5-panel-title', text: 'Markdown' });
    this.demoSourceEl = sourcePanel.createEl('pre', { cls: 'mll5-demo-source', attr: { dir: 'auto', tabindex: '0', 'aria-label': 'متن Markdown نمونه' } });
    this.demoPreviewEl = panels.createDiv({ cls: 'mll5-demo-preview mll5-panel mll5-panel-preview' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-panel-title mll5-demo-preview-title', text: 'پیش‌نمایش' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-demo-preview-body' });
    const controls = this.card.createDiv({ cls: 'mll5-demo-controls' });
    const pause = controls.createEl('button', { cls: 'mll5-demo-control', text: this.demoPaused ? 'ادامه' : 'توقف', attr: { type: 'button' } });
    const skip = controls.createEl('button', { cls: 'mll5-demo-control', text: 'نمایش کامل', attr: { type: 'button' } });
    this.registerDomEvent(pause, 'click', () => {
      this.demoPaused = !this.demoPaused;
      pause.setText(this.demoPaused ? 'ادامه' : 'توقف');
    });
    this.registerDomEvent(skip, 'click', async () => {
      this.fastForwardDemo = true;
      this.demoPaused = false;
      await this.markAssisted('demo-fast-forward');
      this.setDemoHint('»', 'باقی نمونه را یک‌جا کامل می‌کنم.');
    });
    this.updateTarget(null);
  }

  setDemoHint(token, meaning) {
    if (!this.demoHintEl) return;
    this.demoHintEl.empty();
    if (token) this.demoHintEl.createEl('code', { text: token });
    this.demoHintEl.createSpan({ text: meaning || 'به شکل ساخته‌شدن Markdown نگاه کن.' });
  }

  // Render at semantic segment boundaries, not every character (avoids flicker and heavy DOM work).
  async updateLiveDemoPreview(markdown) {
    const preview = this.demoPreviewEl;
    const body = preview?.querySelector('.mll5-demo-preview-body');
    if (!(body instanceof HTMLElement) || !markdown?.trim()) return;
    const epoch = ++this.livePreviewEpoch;
    body.empty();
    try {
      await MarkdownRenderer.render(this.app, markdown, body, this.resolveBoundPath(this.lesson.notePath) || '', this.renderScope);
      if (epoch !== this.livePreviewEpoch || this.isDestroyed || !body.isConnected) return;
      preview.addClass('is-visible');
    } catch (_) {
      if (epoch === this.livePreviewEpoch && body.isConnected) { body.setText(markdown); preview.addClass('is-visible'); }
    }
  }

  async showDemoPreview() {
    const markdown = this.lesson.demo.filter(seg => seg.kind !== 'pause').map(seg => seg.text || '').join('');
    if (!markdown || !this.demoPreviewEl) return;
    const body = this.demoPreviewEl.querySelector('.mll5-demo-preview-body');
    if (!(body instanceof HTMLElement)) return;
    body.empty?.();
    try {
      await MarkdownRenderer.render(this.app, markdown, body, this.resolveBoundPath(this.lesson.notePath) || '', this.renderScope);
      if (this.isDestroyed || !body.isConnected) return;
      this.demoPreviewEl.addClass('is-visible');
      this.scheduleReposition();
    } catch (_) { body.setText(markdown); this.demoPreviewEl?.addClass('is-visible'); }
  }

  updateDemoAnchor() {
    this.scheduleReposition();
  }

  async waitForDemoResume() {
    while (this.demoPaused && !this.fastForwardDemo && this.state.active && this.state.stage === 'DEMO_RUNNING' && !this.isDestroyed) {
      await this.wait(80);
    }
  }

  async renderExercise() {
    const l = this.lesson;
    this.renderTop('حالا تو');
    this.card.createEl('h2', { text: l.exerciseTitle || 'همین کار را خودت انجام بده' });
    this.card.createEl('p', { cls: 'mll5-short', text: l.task });
    const status = this.card.createDiv({ cls: 'mll5-exercise-status', attr: { 'aria-live': 'polite' } });
    const result = await this.validateCurrentExercise();
    if (this.isDestroyed || !status.isConnected) return;
    status.setText(this.isRevisitHeld('EXERCISE') && result.complete
      ? 'این تمرین قبلاً کامل شده؛ می‌توانی مرورش کنی یا خودت ادامه بدهی.'
      : (result.next || 'در همان فضای مشخص‌شده بنویس.'));
    if (this.isRevisitHeld('EXERCISE') && result.complete) {
      const continueBtn = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
      this.registerDomEvent(continueBtn, 'click', async () => {
        this.clearRevisitHold();
        if (!this.state.completed.includes(this.lesson.id)) this.state.completed.push(this.lesson.id);
        this.state.stage = 'COMPLETE';
        await this.persistState();
        if (!this.isDestroyed) await this.render();
      });
    }
    const help = this.card.createEl('button', { cls: 'mll5-help', text: 'اگر گیر کردم', attr: { type: 'button' } });
    this.registerDomEvent(help, 'click', async () => {
      await this.markAssisted('hint');
      await this.persistState();
      if (this.isDestroyed) return;
      const guide = getHelpGuide(l);
      const box = document.createElement('div');
      box.className = 'mll5-help-text';
      const title = document.createElement('strong');
      title.textContent = 'این را تایپ کن:';
      box.appendChild(title);
      const text = document.createElement('p');
      text.textContent = guide.text;
      box.appendChild(text);
      if (guide.example) {
        const code = document.createElement('code');
        code.textContent = guide.example;
        box.appendChild(code);
      }
      help.replaceWith(box);
      this.scheduleReposition();
    });
    this.renderAssistButton('یک نمونه برایم بنویس', 'exercise');
    const open = this.card.createEl('button', { cls: 'mll5-help', text: 'باز کردن یادداشت تمرین', attr: { type: 'button' } });
    this.registerDomEvent(open, 'click', async () => { await this.openNotePath(this.state.exercise.notePath); if (!this.isDestroyed) await this.ensureEditMode(); });
    const fresh = this.card.createEl('button', { cls: 'mll5-help', text: 'فضای تمرین تازه', attr: { type: 'button' } });
    this.registerDomEvent(fresh, 'click', () => this.insertExercise(false));
    this.overlay?.showForCurrentExercise();
    this.updateTarget(this.overlay?.getProtectedElement() || findActiveEditor());
  }

  updateExerciseStatus(result) {
    const el = this.card?.querySelector('.mll5-exercise-status');
    if (el && result?.next) el.textContent = result.next;
  }

  renderComplete() {
    this.renderTop('عالیه!');
    if (!this.celebratedLessons.has(this.lesson.id)) {
      this.celebratedLessons.add(this.lesson.id);
      this.launchConfetti(false);
    }
    const badge = this.card.createDiv({ cls: 'mll5-success-eyebrow', text: 'یک قدم جلوتر' });
    const box = this.card.createDiv({ cls: 'mll5-success' });
    const icon = box.createDiv({ cls: 'mll5-success-icon' }); setIcon(icon, 'check');
    box.createDiv({ cls: 'mll5-success-text', text: this.state.assisted[this.lesson.id]?.includes('exercise') ? 'ساختار نمونه درست است. این تمرین با کمک انجام شد؛ برای سنجش یادگیری، یک بار هم از حافظه تکرارش کن.' : this.lesson.success || 'ساختار درست است؛ معنای نوشته‌ات را هم خودت بررسی کن.' });
    const next = this.card.createEl('button', { cls: 'mll5-primary', text: 'ادامه', attr: { type: 'button' } });
    this.registerDomEvent(next, 'click', () => this.advanceAfterSuccess());
    const retry = this.card.createEl('button', { cls: 'mll5-help', text: 'دوباره از حافظه تمرین می‌کنم', attr: { type: 'button' } });
    this.registerDomEvent(retry, 'click', () => this.insertExercise(false, true));
  }

  renderFinished() {
    this.resetCard();
    this.card.className = 'mll5-card mll5-finish mll5-finish-screen';
    if (!this.finishCelebrated) {
      this.finishCelebrated = true;
      this.launchConfetti(true);
    }
    const close = this.card.createEl('button', { cls: 'mll5-close mll5-close-finish', text: '×', attr: { type: 'button', 'aria-label': 'بستن آموزش' } });
    this.registerDomEvent(close, 'click', () => this.plugin.stop(true));
    this.card.createDiv({ cls: 'mll5-finish-eyebrow', text: 'پایان کارگاه · شروع تمرین مستقل' });
    const icon = this.card.createDiv({ cls: 'mll5-finish-icon' }); setIcon(icon, 'sparkles');
    this.card.createEl('h2', { text: this.courseDefinition?.finishTitle || 'حالا Markdown فقط علامت نیست.' });
    this.card.createEl('p', { text: this.courseDefinition?.finishText || 'دوره را تمام کردی. این بررسی، شکل Markdown را می‌سنجد؛ برای سنجش یادگیری، بعداً بدون دیدن نمونه یک یادداشت تازه بساز.' });
    const helped = Object.keys(this.state.assisted).filter(id => this.state.assisted[id]?.some(kind => ['exercise', 'question', 'hint'].includes(kind))).length;
    this.card.createEl('p', { text: this.lesson.simulation
      ? `${this.state.completed.length} مأموریت تمرینی کامل شد.`
      : `${this.state.completed.length} درس تکمیل شد؛ در ${helped} درس از پاسخ یا راهنمایی استفاده کردی.` });
    if (this.lesson.simulation) {
      const review = this.card.createEl('button', { cls: 'mll5-help', text: 'مرور آخرین مأموریت', attr: { type: 'button' } });
      this.registerDomEvent(review, 'click', () => this.goBack());
    }
    const btn = this.card.createEl('button', { cls: 'mll5-primary', text: 'تمام', attr: { type: 'button' } });
    this.registerDomEvent(btn, 'click', () => this.plugin.stop(true));
  }

  launchConfetti(big = false) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const layer = document.body.createDiv({ cls: `mll5-confetti-layer ${big ? 'is-big' : 'is-small'}` });
    this.confettiLayers.add(layer);
    const palette = ['#8b5cf6','#22c55e','#f59e0b','#06b6d4','#ec4899','#f43f5e'];
    const total = big ? 72 : 18;
    const origin = this.card?.getBoundingClientRect?.();
    const ox = origin ? origin.left + origin.width / 2 : window.innerWidth / 2;
    const oy = origin ? origin.top + Math.min(origin.height * .45, 90) : window.innerHeight / 2;
    for (let i = 0; i < total; i++) {
      const bit = layer.createDiv({ cls: 'mll5-confetti-bit' });
      const angle = (Math.PI * 2 * i / total) + (Math.random() - .5) * .7;
      const distance = (big ? 170 : 85) + Math.random() * (big ? 300 : 95);
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - (big ? 90 : 35);
      bit.style.left = `${ox}px`;
      bit.style.top = `${oy}px`;
      bit.style.setProperty('--dx', `${dx}px`);
      bit.style.setProperty('--dy', `${dy}px`);
      bit.style.setProperty('--spin', `${(Math.random() * 720 - 360).toFixed(0)}deg`);
      bit.style.setProperty('--delay', `${(Math.random() * (big ? 180 : 80)).toFixed(0)}ms`);
      bit.style.setProperty('--mll-confetti-color', palette[i % palette.length]);
      bit.style.width = `${5 + Math.random() * 6}px`;
      bit.style.height = `${8 + Math.random() * 10}px`;
      if (i % 5 === 0) bit.addClass('is-round');
    }
    const confettiTimer = window.setTimeout(() => {
      this.timers.delete(confettiTimer);
      layer.remove();
      this.confettiLayers.delete(layer);
    }, big ? 2100 : 1250);
    this.timers.add(confettiTimer);
  }

  resolveContext() {
    const l = this.lesson;
    if (l.context === 'NONE') return { done: true, key: 'none', text: '' };
    if (l.context === 'CREATE_FIRST_NOTE') return this.resolveCreateNoteContext(NOTES.structure, 'آموزش 01 - ساختار متن', false);
    if (l.context === 'CREATE_FINAL_NOTE') return this.resolveCreateNoteContext(NOTES.final, 'سؤال‌های مرور من', true);
    return this.resolveExistingNoteContext(l.notePath);
  }

  resolveCreateNoteContext(targetPath, desiredBase, finalNote) {
    const readyPath = this.resolveBoundPath(targetPath);
    const readyView = getActiveMarkdownView(this.app);
    if (readyView?.file?.path === readyPath && readyView.getMode() === 'source') return { done: true, key: 'ready', text: '' };
    if (!isLeftSidebarOpen()) return {
      done: false, key: 'open-left-sidebar', title: 'اول نوار فایل‌ها را باز کن',
      text: 'نوار سمت چپ بسته است. آن را باز کن.',
      target: findLeftSidebarToggle(true),
      detail: 'فعلاً فقط همین یک کار را انجام بده.'
    };

    const explorer = findVisibleFileExplorer();
    if (!explorer) return {
      done: false, key: 'show-file-explorer', title: 'اول Files را انتخاب کن',
      text: 'از تب‌های نوار کناری، Files را باز کن.',
      target: findFileExplorerOpener(),
      detail: 'بعد از انتخاب Files، دکمه ساخت پوشه مشخص می‌شود.'
    };

    let folderPath = this.getCourseFolderPath();
    if (!folderPath) return {
      done: false, key: 'create-folder', title: 'یک پوشه برای تمرین بساز',
      text: `یک پوشه بساز؛ اسمش می‌تواند مثلاً «${COURSE_FOLDER}» باشد.`,
      target: findNewFolderButton(),
      detail: 'نام دقیق مهم نیست؛ فقط یک پوشه مشخص برای تمرین‌ها داشته باش.'
    };

    let actualPath = this.resolveBoundPath(targetPath);
    let targetFile = this.app.vault.getAbstractFileByPath(actualPath);
    const candidate = this.getCreationCandidateFile();

    if (!(targetFile instanceof TFile)) {
      if (candidate instanceof TFile && candidate.extension === 'md') {
        if (isPlaceholderNoteName(candidate.basename)) return {
          done: false, key: 'rename-note', title: 'برای Note یک اسم بگذار',
          text: finalNote ? 'یک اسم معنادار برای Note انتخاب کن.' : `یک اسم معنادار بگذار؛ مثلاً «${desiredBase}».`,
          target: getActiveFile(this.app)?.path === candidate.path ? (findActiveNoteTitleElement() || findFileNode(candidate.path)) : findFileNode(candidate.path),
          detail: 'کادر بنفش باید روی عنوان خود Note باشد. لازم نیست دقیقاً همان نمونه را تایپ کنی.'
        };
        if (candidate.parent?.path !== folderPath) return {
          done: false, key: 'move-note', title: 'Note را داخل پوشه تمرین ببر',
          text: `از File Explorer خودِ Note را بگیر و داخل پوشه «${folderPath.split('/').pop()}» رها کن.`,
          target: findFileNode(candidate.path),
          detail: 'اگر Note را در Explorer نمی‌بینی، پوشه‌ای که داخلش است را باز کن.'
        };
        this.bindCanonical(targetPath, candidate.path);
        actualPath = candidate.path;
        targetFile = candidate;
      } else {
        return {
          done: false, key: 'new-note', title: finalNote ? 'یک Note برای خودت بساز' : 'یک Note جدید بساز',
          text: 'روی New note کلیک کن.',
          target: findNewNoteButton(),
        };
      }
    }

    const active = getActiveFile(this.app);
    if (!active || active.path !== actualPath) return {
      done: false, key: `open:${actualPath}`, title: 'حالا خودت پیدایش کن',
      text: `از File Explorer یادداشت «${targetFile.basename}» را پیدا کن و بازش کن.`,
      target: findFileNode(actualPath),
      detail: 'اگر همین Note همین حالا باز است، آموزش باید خودکار این قدم را رد کند.',
    };

    if (getActiveMarkdownView(this.app)?.getMode() !== 'source') return {
      done: false, key: 'edit-mode', title: 'برای نوشتن آماده شو',
      text: 'Note را در حالت ویرایش قرار بده.',
      target: findModeToggle() || activeLeafContent(),
    };

    return { done: true, key: 'ready', text: '' };
  }

  resolveExistingNoteContext(canonicalPath) {
    const actualPath = this.resolveBoundPath(canonicalPath);
    const file = this.app.vault.getAbstractFileByPath(actualPath);
    const readyView = getActiveMarkdownView(this.app);
    if (file instanceof TFile && readyView?.file?.path === file.path && readyView.getMode() === 'source') return { done: true, key: 'ready', text: '' };
    if (!(file instanceof TFile)) return { done: false, key: 'missing-seed', title: 'یک لحظه', text: 'یادداشت تمرین آماده نیست. می‌توانی از گزینه «برایم انجام بده» استفاده کنی.', target: null };

    if (!isLeftSidebarOpen()) return {
      done: false, key: 'open-left-sidebar', title: 'نوار سمت چپ را باز کن',
      text: 'برای پیدا کردن Note بعدی، ابتدا نوار سمت چپ را باز کن.',
      target: findLeftSidebarToggle(true),
    };

    const active = getActiveFile(this.app);
    if (!active || active.path !== actualPath) {
      const explorer = findVisibleFileExplorer();
      if (!explorer) return {
        done: false, key: 'show-file-explorer', title: 'اول Files را انتخاب کن',
        text: 'از تب‌های نوار کناری، Files را باز کن تا یادداشت‌ها دیده شوند.',
        target: findFileExplorerOpener(),
      };
      return {
        done: false, key: `open:${actualPath}`, title: 'یادداشت بعدی را پیدا کن',
        text: `از File Explorer یادداشت «${file.basename}» را پیدا کن و بازش کن.`,
        target: findFileNode(actualPath),
        detail: 'کادر بنفش باید روی خود نام Note قرار بگیرد، نه کل Files.',
      };
    }

    if (getActiveMarkdownView(this.app)?.getMode() !== 'source') return {
      done: false, key: 'edit-mode', title: 'حالت ویرایش',
      text: 'Note را در حالت ویرایش قرار بده.',
      target: findModeToggle() || activeLeafContent()
    };
    return { done: true, key: 'ready', text: '' };
  }

  async typeDemoSyntax(editor, seg, reduced) {
    const text = seg.text || '';
    if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
    const start = editor.getCursor();
    this.setDemoHint('', seg.meaning || 'این علامت بخشی از syntax است.');
    if (reduced || this.fastForwardDemo) {
      editor.replaceRange(text, start);
      const end = advanceCursor(start, text);
      editor.setSelection(start, end);
      this.setDemoHint(text, seg.meaning || 'این علامت بخشی از syntax است.');
      this.updateDemoAnchor();
      await this.wait(reduced ? 0 : 160);
      editor.setCursor(end);
      return;
    }
    let end = start;
    for (const ch of [...text]) {
      await this.waitForDemoResume();
      if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
      if (this.fastForwardDemo) {
        const typedLen = editor.posToOffset(end) - editor.posToOffset(start);
        const remaining = text.slice(typedLen);
        editor.setCursor(end);
        editor.replaceRange(remaining, end);
        end = advanceCursor(end, remaining);
        break;
      }
      editor.setCursor(end);
      editor.replaceRange(ch, end);
      end = advanceCursor(end, ch);
      editor.setSelection(start, end);
      this.setDemoHint(editor.getRange(start, end), seg.meaning || 'به این علامت‌ها دقت کن.');
      this.updateDemoAnchor();
      await this.wait(seg.charPause || 165);
    }
    editor.setSelection(start, end);
    this.setDemoHint(text, seg.meaning || 'این علامت بخشی از syntax است.');
    this.updateDemoAnchor();
    await this.waitForDemoResume();
    if (!this.fastForwardDemo) await this.wait(seg.pause || 1050);
    editor.setCursor(end);
  }

  async typeDemoText(editor, text, speed, reduced) {
    if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
    if (reduced || this.fastForwardDemo || !speed) {
      const p = editor.getCursor();
      editor.replaceRange(text, p);
      editor.setCursor(advanceCursor(p, text));
      this.updateDemoAnchor();
      return;
    }
    const chars = [...text];
    for (let i = 0; i < chars.length; i++) {
      await this.waitForDemoResume();
      if (this.isDestroyed || this.demoAbort || !this.state.active) throw new Error('MLL_DEMO_ABORT');
      const p = editor.getCursor();
      if (this.fastForwardDemo) {
        const remaining = chars.slice(i).join('');
        editor.replaceRange(remaining, p);
        editor.setCursor(advanceCursor(p, remaining));
        this.updateDemoAnchor();
        return;
      }
      const ch = chars[i];
      editor.replaceRange(ch, p);
      editor.setCursor(advanceCursor(p, ch));
      this.updateDemoAnchor();
      let delay = speed;
      if (ch === '\n') delay *= 3.2;
      else if (/[،؛.!؟?]/.test(ch)) delay *= 2.1;
      await this.wait(delay);
    }
  }

  async runDemo() {
    if (this.isBusy || this.isDestroyed || this.state.stage !== 'DEMO_READY') return;
    this.clearRevisitHold();
    this.isBusy = true;
    this.demoAbort = false;
    this.fastForwardDemo = false;
    this.demoPaused = false;
    try {
      this.state.stage = 'DEMO_RUNNING';
      await this.persistState();
      if (this.isDestroyed) return;
      await this.render();
      let lastPaint = null;
      const editor = new DemoBuffer(buffer => {
        if (this.isDestroyed || !this.demoSourceEl?.isConnected) return;
        const el = this.demoSourceEl;
        const selection = buffer.selection;
        const from = selection ? selection[0] : null;
        const to = selection ? selection[1] : null;
        // A cursor-only update often follows insertion. If the displayed value
        // and highlight are identical, do not recreate text and mark nodes.
        if (!lastPaint || lastPaint.el !== el || lastPaint.value !== buffer.value ||
            lastPaint.selected !== !!selection || lastPaint.from !== from || lastPaint.to !== to) {
          el.empty();
          if (selection) {
            el.appendText(buffer.value.slice(0, from));
            el.createEl('mark', { text: buffer.value.slice(from, to) });
            el.appendText(buffer.value.slice(to));
          } else el.setText(buffer.value);
          lastPaint = { el, value: buffer.value, selected: !!selection, from, to };
        }
        // Preserve the original scroll behavior, including cursor-only updates.
        el.scrollTop = el.scrollHeight;
      });
      const reduced = this.plugin.settings.demoSpeed === 'instant' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const factor = this.plugin.settings.demoSpeed === 'normal' ? 0.45 : 1;
      for (const seg of this.lesson.demo) {
        await this.waitForDemoResume();
        if (this.isDestroyed || this.demoAbort || !this.state.active) return;
        if (seg.kind === 'pause') { if (!reduced && !this.fastForwardDemo) await this.wait((seg.ms || 650) * factor); }
        else if (seg.kind === 'syntax') await this.typeDemoSyntax(editor, { ...seg, charPause: (seg.charPause || 165) * factor, pause: (seg.pause || 1050) * factor }, reduced);
        else {
          this.setDemoHint('', seg.meaning || 'حالا متن معمولی نوشته می‌شود.');
          await this.typeDemoText(editor, seg.text, (seg.speed || 68) * factor, reduced);
        }
        if (this.isDestroyed || this.demoAbort) return;
        if (seg.kind !== 'pause') await this.updateLiveDemoPreview(editor.getValue());
      }
      if (this.isDestroyed || !this.state.active) return;
      this.state.stage = 'DEMO_REVIEW';
      this.state.demoDone[this.lesson.id] = true;
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } catch (err) {
      if (this.isDestroyed || err?.message === 'MLL_DEMO_ABORT') return;
      this.state.stage = 'DEMO_READY';
      this.plugin.reportError(err);
      await this.render();
    } finally { this.isBusy = false; }
  }

  async renderDemoReview() {
    this.renderTop('نمونه را بررسی کن');
    this.card.createEl('h2', { text: this.lesson.title });
    const markdown = this.lesson.demo.filter(seg => seg.kind !== 'pause').map(seg => seg.text || '').join('');
    const panels = this.card.createDiv({ cls: 'mll5-demo-panels' });
    const sourcePanel = panels.createDiv({ cls: 'mll5-panel mll5-panel-source' });
    sourcePanel.createDiv({ cls: 'mll5-panel-title', text: 'Markdown' });
    sourcePanel.createEl('pre', { cls: 'mll5-demo-source', text: markdown, attr: { dir: 'auto', tabindex: '0', 'aria-label': 'متن Markdown نمونه' } });
    this.demoPreviewEl = panels.createDiv({ cls: 'mll5-demo-preview mll5-panel mll5-panel-preview' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-panel-title mll5-demo-preview-title', text: 'نتیجهٔ همین Markdown' });
    this.demoPreviewEl.createDiv({ cls: 'mll5-demo-preview-body' });
    const insert = this.card.createEl('button', { cls: 'mll5-primary', text: 'افزودن نمونه و شروع تمرین', attr: { type: 'button' } });
    this.registerDomEvent(insert, 'click', () => this.insertExercise(true));
    const practice = this.card.createEl('button', { cls: 'mll5-help', text: 'فقط فضای تمرین؛ از حافظه می‌نویسم', attr: { type: 'button' } });
    this.registerDomEvent(practice, 'click', () => this.insertExercise(false));
    await this.showDemoPreview();
  }

  async insertExercise(includeDemo, retry = false) {
    if (this.isBusy || this.isDestroyed || !this.state.active) return;
    this.clearRevisitHold();
    this.isBusy = true;
    try {
      const l = this.lesson;
      const path = this.state.exercise?.notePath || this.resolveBoundPath(l.notePath);
      const view = getActiveMarkdownView(this.app);
      if (!path || view?.file?.path !== path || view.getMode() !== 'source') {
        new Notice('ابتدا یادداشت تمرین را در حالت ویرایش باز کن.');
        return;
      }
      const editor = view.editor, content = editor.getValue();
      if (splitFences(content).openFence) {
        new Notice('یک بلوک کد در یادداشت باز مانده است؛ ابتدا آن را با علامت پایانی ببند، سپس تمرین را اضافه کن.');
        return;
      }
      const markdown = l.demo.filter(seg => seg.kind !== 'pause').map(seg => seg.text || '').join('');
      const demo = includeDemo ? `${content ? '\n\n' : ''}## نمونه · ${l.demoName || l.title}\n\n${markdown}\n\n` : '';
      const section = createExerciseSection(content + demo, l);
      // A single synchronous insertion preserves all existing text and the undo boundary.
      editor.replaceRange(demo + section.addition, editor.offsetToPos(content.length));
      this.state.exercise = { lessonId: l.id, notePath: view.file.path, start: section.start, anchor: section.anchor };
      this.bindCanonical(l.notePath, view.file.path);
      if (retry) {
        this.state.completed = this.state.completed.filter(id => id !== l.id);
        this.state.assisted[l.id] = (this.state.assisted[l.id] || []).filter(kind => !['exercise', 'hint'].includes(kind));
      }
      this.state.stage = 'EXERCISE';
      editor.setCursor(editor.offsetToPos(section.start));
      editor.focus();
      await this.persistState();
      if (!this.isDestroyed) { await this.render(); this.overlay?.showForCurrentExercise(true); }
    } finally { this.isBusy = false; }
  }

  readExercise(editor, exercise) {
    // CodeMirror 6 replaces its immutable Text object on each document edit.
    // Without that version marker always read from the editor again.
    const doc = editor.cm?.state?.doc;
    const cached = this.exerciseCache;
    if (doc && cached?.doc === doc && cached.anchor === exercise.anchor && cached.lesson === this.lesson) {
      return cached;
    }
    const value = editor.getValue();
    const region = locateExercise(value, exercise);
    const entry = { doc, anchor: exercise.anchor, lesson: this.lesson, region, length: value.length };
    this.exerciseCache = doc ? entry : null;
    return entry;
  }

  async validateCurrentExercise() {
    const ex = this.state.exercise, l = this.lesson;
    if (!ex || ex.lessonId !== l.id) return { complete: false, next: l.task };
    const file = this.app.vault.getAbstractFileByPath(ex.notePath);
    if (!(file instanceof TFile)) return { complete: false, next: 'یادداشت تمرین پیدا نشد؛ آن را بازیابی کن یا دوره را دوباره شروع کن.' };
    const view = getActiveMarkdownView(this.app);
    if (view?.file?.path !== ex.notePath || view.getMode() !== 'source') return { complete: false, next: 'برای ادامه، یادداشت تمرین را در حالت ویرایش باز کن.' };
    const entry = this.readExercise(view.editor, ex);
    const { region } = entry;
    if (!region.valid) return { complete: false, next: ex.anchor ? 'عنوان محدودهٔ تمرین تغییر کرده یا تکراری است. «فضای تمرین تازه» را بزن و پاسخ را آنجا بنویس.' : 'این تمرین از نسخهٔ قدیمی است. «فضای تمرین تازه» را بزن و پاسخ قبلی را به آن منتقل کن.' };
    ex.start = region.start;
    entry.result ??= validateLesson(l.id, region.text);
    return entry.result;
  }

  async advanceAfterSuccess() {
    if (this.isDestroyed || this.isBusy || !this.state.active || this.state.stage !== 'COMPLETE') return;
    this.clearRevisitHold();
    this.isBusy = true;
    try {
      if (this.state.exercise) {
        const result = await this.validateCurrentExercise();
        if (this.isDestroyed) return;
        if (!result.complete) {
          // A closed note or switched view does not invalidate an already completed exercise.
          // Return to the exercise with a recoverable message instead of erasing progress.
          const file = this.app.vault.getAbstractFileByPath(this.state.exercise.notePath);
          if (!(file instanceof TFile)) {
            new Notice('یادداشت تمرین در دسترس نیست. فایل را بازیابی کن؛ پیشرفت قبلی حفظ شد.');
            return;
          }
          const activeView = getActiveMarkdownView(this.app);
          if (activeView?.file?.path !== file.path || activeView.getMode() !== 'source') {
            new Notice('برای بررسی دوباره، یادداشت تمرین را در حالت ویرایش باز کن.');
            return;
          }
          this.state.stage = 'EXERCISE';
          this.state.completed = this.state.completed.filter(id => id !== this.lesson.id);
          await this.persistState();
          if (!this.isDestroyed) await this.render();
          return;
        }
      }
      if (this.lesson.id === 'note') {
        const seeded = await ensureSeedNotes(this.app, this.getCourseFolderPath() || COURSE_FOLDER, () => !this.isDestroyed);
        if (this.isDestroyed) return;
        Object.assign(this.state.bindings, seeded);
      }
      this.overlay?.hide();
      this.state.exercise = null;
      if (this.state.lessonIndex >= this.lessons.length - 1) this.state.stage = 'FINISHED';
      else {
        this.state.lessonIndex += 1;
        this.state.stage = 'QUESTION';
        this.state.createdCandidate = null;
        this.state.candidateVerified = false;
      }
      await this.persistState();
      if (!this.isDestroyed) await this.render();
    } finally { this.isBusy = false; }
  }

  async persistState() {
    if (this.isDestroyed) return;
    await this.persist({
      active: this.state.active,
      lessonIndex: this.state.lessonIndex,
      stage: this.state.stage,
      answers: { ...(this.state.answers || {}) },
      completed: [...(this.state.completed || [])],
      demoDone: { ...(this.state.demoDone || {}) },
      exercise: this.state.exercise ? { ...this.state.exercise } : null,
      createdCandidate: this.state.createdCandidate || null,
      candidateVerified: this.state.candidateVerified === true,
      assisted: { ...(this.state.assisted || {}) },
      bindings: { ...(this.state.bindings || {}) },
      courseFolderPath: this.state.courseFolderPath || null,
    });
  }

  updateTarget(target) {
    const normalized = normalizeTargetElement(target);
    if (this.currentTarget && this.currentTarget !== normalized) this.currentTarget.classList.remove('mll5-target');
    this.currentTarget = normalized;
    if (this.currentTarget) this.currentTarget.classList.add('mll5-target');
    this.scheduleReposition();
  }

  scheduleReposition() {
    if (this.isDestroyed || !this.card || this.raf) return;
    this.raf = window.requestAnimationFrame(() => {
      this.raf = null;
      this.reposition();
      this.overlay?.reposition();
    });
  }

  reposition() {
    if (this.isDestroyed || !this.card || this.dragState) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    const margin = 12;
    const cardRect = this.card.getBoundingClientRect();
    const protectedRects = collectProtectedRects(this);
    const elementRect = this.currentTarget?.getBoundingClientRect?.() || null;
    const stageAnchor = getStageAnchorRect(this);
    const targetRect = isRectVisible(elementRect) ? elementRect : (isRectVisible(this.demoAnchorRect) ? this.demoAnchorRect : stageAnchor);
    if (targetRect) protectedRects.push(expandRect(targetRect, this.state.stage === 'DEMO_RUNNING' ? 58 : 14));

    let best = null;
    if (this.manualPosition && this.manualPositionScope === this.positionScopeKey()) {
      best = { ...this.manualPosition, kind: 'manual', penalty: -1e12 };
    } else if (this.card.hasClass('mlg-vscode-card') && !this.minimized) {
      best = { left: (vw - cardRect.width) / 2, top: (vh - cardRect.height) / 2, kind: 'workshop' };
    } else if (this.plugin.settings.fixedPosition) {
      best = { left: vw - cardRect.width - margin, top: margin, kind: 'fixed', penalty: -1e11 };
    } else if (['DEMO_RUNNING','DEMO_REVIEW'].includes(this.state.stage) && this.demoPinnedPosition) {
      best = { left: this.demoPinnedPosition.left, top: this.demoPinnedPosition.top, kind: 'demo-pinned', penalty: -1e10 };
    } else if (this.state.stage === 'COMPLETE' && this.completePinnedPosition) {
      best = { left: this.completePinnedPosition.left, top: this.completePinnedPosition.top, kind: 'complete-pinned', penalty: -1e10 };
    } else {
      const candidates = buildCoachCandidates(cardRect.width, cardRect.height, vw, vh, targetRect);
      for (const c of candidates) {
        const rect = { left: c.left, top: c.top, right: c.left + cardRect.width, bottom: c.top + cardRect.height, width: cardRect.width, height: cardRect.height };
        let penalty = 0;
        protectedRects.forEach(r => { penalty += overlapArea(rect, r) * 45; });
        if (targetRect) penalty += distancePenalty(rect, targetRect) * 0.62;
        if (!targetRect && c.kind === 'sidebar') penalty -= 1200;
        if (targetRect && ['left','right','top','bottom','editor-gutter'].includes(c.kind)) penalty -= 1250;
        if (this.state.stage === 'EXERCISE' && c.kind === 'bottom') penalty -= 380;
        if (this.state.stage === 'DEMO_RUNNING' && ['left','right'].includes(c.kind)) penalty -= 420;
        // Hysteresis: staying near the previous placement is preferable to small up/down jumps.
        if (this.lastPlacement === c.kind) penalty -= 260;
        if (this.lastCardPosition) penalty += Math.hypot(c.left - this.lastCardPosition.left, c.top - this.lastCardPosition.top) * 0.12;
        if (rect.left < margin || rect.top < margin || rect.right > vw - margin || rect.bottom > vh - margin) penalty += 1e9;
        if (!best || penalty < best.penalty) best = { ...c, penalty };
      }
    }
    if (!best) best = { left: margin, top: margin, kind: 'fallback' };

    const left = clamp(best.left, margin, Math.max(margin, vw - cardRect.width - margin));
    const top = clamp(best.top, margin, Math.max(margin, vh - cardRect.height - margin));
    this.card.style.left = `${left}px`;
    this.card.style.top = `${top}px`;
    this.card.dataset.placement = best.kind;
    this.lastPlacement = best.kind;
    this.lastCardPosition = { left, top };
    if (['DEMO_RUNNING','DEMO_REVIEW'].includes(this.state.stage) && !this.demoPinnedPosition && best.kind !== 'manual') {
      this.demoPinnedPosition = { left, top };
    }

    if (elementRect && isRectVisible(elementRect)) {
      const target = normalizeSpotlightRect(this.currentTarget, elementRect);
      const pad = 6;
      this.spotlight.addClass('is-visible');
      this.spotlight.style.left = `${target.left - pad}px`;
      this.spotlight.style.top = `${target.top - pad}px`;
      this.spotlight.style.width = `${target.width + pad * 2}px`;
      this.spotlight.style.height = `${target.height + pad * 2}px`;
    } else {
      this.spotlight.removeClass('is-visible');
    }
  }

  destroy() {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.demoAbort = true;
    if (this.plugin.controller === this) this.plugin.controller = null;
    this.plugin.removeChild(this);
  }

  onunload() {
    this.isDestroyed = true;
    this.exerciseCache = null;
    this.demoAbort = true;
    this.dragCleanup?.();
    for (const layer of this.confettiLayers) layer.remove();
    this.confettiLayers.clear();
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers.clear();
    for (const resolve of this.waiters.values()) resolve();
    this.waiters.clear();
    this.createdWhileWaiting.clear();
    this.overlay?.hide();
    this.currentTarget?.classList.remove('mll5-target');
    this.resizeObserver?.disconnect();
    if (this.raf) window.cancelAnimationFrame(this.raf);
    this.root?.remove();
  }
}

