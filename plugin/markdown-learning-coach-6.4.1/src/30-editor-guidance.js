// ---- 30-editor-guidance.js ----
// ============================================================================
// Editor guidance overlay: exercise zone, ghost text and Caret beacon
// ============================================================================
class ExerciseOverlay extends Component {
  constructor(controller) {
    super();
    this.controller = controller;
    this.el = null;
    this.label = null;
    this.ghost = null;
    this.hover = false;
    this.focus = false;
    this.beacon = null;
    this.caretTip = null;
  }

  onload() {
    this.el = document.body.createDiv({ cls: 'mll5-exercise-zone' });
    this.el.setAttribute('dir', 'rtl');
    this.label = this.el.createDiv({ cls: 'mll5-exercise-label', text: '✍️ حالا تو' });
    this.ghost = this.el.createDiv({ cls: 'mll5-ghost' });
    this.beacon = document.body.createDiv({ cls: 'mll5-caret-beacon' });
    this.caretTip = document.body.createDiv({ cls: 'mll5-caret-tip', text: 'از اینجا شروع کن' });
    this.caretTip.setAttribute('dir', 'rtl');
  }

  getProtectedElement() { return this.el; }

  async showForCurrentExercise(forceCursor = false) {
    if (!this.el) return;
    this.el.addClass('is-visible');
    const l = this.controller.lesson;
    this.ghost.setText(l.ghost || 'اینجا بنویس…');
    if (this.caretTip) this.caretTip.setText(l.caretGuide || l.task || 'از اینجا شروع کن');
    const ex = this.controller.state.exercise;
    const view = getActiveMarkdownView(this.controller.app);
    if (forceCursor && ex && view && getActiveFile(this.controller.app)?.path === ex.notePath) {
      try { view.editor.setCursor(view.editor.offsetToPos(ex.start)); view.editor.focus(); } catch (_) {}
    }
    await this.refresh();
  }

  hide() {
    this.el?.removeClass('is-visible', 'has-text', 'is-focus', 'is-hover');
    if (this.el) this.el.style.visibility = 'visible';
    this.beacon?.removeClass('is-visible');
    this.caretTip?.removeClass('is-visible');
  }

  async refresh() {
    if (!this.el || this.controller.isDestroyed || this.controller.state.stage !== 'EXERCISE') { this.hide(); return; }
    const ex = this.controller.state.exercise;
    const view = getActiveMarkdownView(this.controller.app);
    const active = getActiveFile(this.controller.app);
    if (!ex || !view || active?.path !== ex.notePath || view.getMode() !== 'source') { this.hide(); return; }
    this.el.addClass('is-visible');
    const entry = this.controller.readExercise(view.editor, ex);
    const { region } = entry;
    if (!region.valid) { this.hide(); return; }
    const start = region.start;
    ex.start = start;
    const text = region.text;
    const cursorOffset = view.editor.posToOffset(view.editor.getCursor());
    this.focus = cursorOffset >= start && cursorOffset <= region.end;
    const hasText = text.trim().length > 0;
    this.el.toggleClass('has-text', hasText);
    this.el.toggleClass('is-focus', this.focus);
    this.ghost.toggleClass('is-hidden', hasText);
    const result = this.controller.lesson?.validate ? (entry.guide ??= this.controller.lesson.validate(text)) : null;
    if (this.caretTip) this.caretTip.setText(getAdaptiveCaretGuide(this.controller.lesson, text, result));
    this.caretTip?.toggleClass('is-dimmed', !!result?.complete);
    this.reposition(region);
  }

  updateHover(pointer) {
    if (!this.el?.hasClass('is-visible')) return;
    const r = this.el.getBoundingClientRect();
    this.hover = pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom;
    this.el.toggleClass('is-hover', this.hover);
  }

  reposition(currentRegion) {
    if (!this.el?.hasClass('is-visible')) return;
    const ex = this.controller.state.exercise;
    const view = getActiveMarkdownView(this.controller.app);
    const active = getActiveFile(this.controller.app);
    if (!ex || !view || active?.path !== ex.notePath) return;
    const editorDom = findActiveEditor();
    if (!editorDom) return;
    const editorRect = editorDom.getBoundingClientRect();
    const region = currentRegion ?? this.controller.readExercise(view.editor, ex).region;
    if (!region.valid) { this.hide(); return; }
    const start = region.start;
    let top = editorRect.top + 80;
    let left = editorRect.left + 28;
    let right = editorRect.right - 28;
    let height = 74;
    try {
      const cm = view.editor.cm;
      if (cm?.coordsAtPos) {
        const a = cm.coordsAtPos(start);
        const b = cm.coordsAtPos(region.end);
        if (a) {
          if (a.bottom < editorRect.top || a.top > editorRect.bottom) {
            this.el.style.visibility = 'hidden';
            this.beacon?.removeClass('is-visible');
            this.caretTip?.removeClass('is-visible');
            return;
          }
          this.el.style.visibility = 'visible';
          top = a.top - 8;
          left = Math.max(editorRect.left + 18, a.left - 18);
          right = editorRect.right - 24;
          if (b) height = clamp((b.bottom - a.top) + 48, 74, 220);
        }
      }
    } catch (_) {}
    if (!Number.isFinite(top) || !Number.isFinite(left)) { this.hide(); return; }
    const width = Math.max(40, Math.min(right - left, editorRect.right - left - 8));
    this.el.style.left = `${left}px`;
    this.el.style.top = `${top}px`;
    this.el.style.width = `${width}px`;
    this.el.style.minHeight = `${height}px`;

    // A visual-only Caret guide: no marker or helper text is written to Markdown.
    try {
      const cm = view.editor.cm;
      const cursorOffset = view.editor.posToOffset(view.editor.getCursor());
      const guideOffset = this.focus ? cursorOffset : start;
      const caret = cm?.coordsAtPos?.(guideOffset);
      if (caret && caret.bottom > editorRect.top && caret.top < editorRect.bottom && this.beacon && this.caretTip) {
        const x = clamp(caret.left, editorRect.left + 8, editorRect.right - 8);
        const y = clamp(caret.top, editorRect.top + 8, editorRect.bottom - 26);
        this.beacon.style.left = `${x - 7}px`;
        this.beacon.style.top = `${y + 2}px`;
        this.beacon.addClass('is-visible');
        const tipWidth = 170;
        const gap = 44;
        const placeRight = x + tipWidth + gap < editorRect.right;
        const tipLeft = placeRight ? x + gap : Math.max(editorRect.left + 8, x - tipWidth - gap);
        this.caretTip.style.left = `${tipLeft}px`;
        this.caretTip.style.top = `${Math.max(editorRect.top + 8, y - 12)}px`;
        this.caretTip.toggleClass('is-right-of-caret', placeRight);
        this.caretTip.toggleClass('is-left-of-caret', !placeRight);
        this.caretTip.addClass('is-visible');
      } else {
        this.beacon?.removeClass('is-visible');
        this.caretTip?.removeClass('is-visible');
      }
    } catch (_) {}
  }

  onunload() {
    this.el?.remove();
    this.beacon?.remove();
    this.caretTip?.remove();
  }
}

