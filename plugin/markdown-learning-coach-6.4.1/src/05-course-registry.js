// ---- 05-course-registry.js ----
// ============================================================================
// Course catalog — add new courses here. Only enabled entries are launchable.
// A new interactive course also needs a lesson builder and its own lesson rules.
// ============================================================================
const COURSE_HUB_VIEW_TYPE = 'learning-coach-course-library';
const COURSE_CATALOG = Object.freeze([
  {
    id: 'markdown', title: 'آموزش Markdown', subtitle: 'از اولین یادداشت تا ساختاردهی حرفه‌ای',
    description: '۱۵ گام تعاملی با نمایش زنده، تمرین داخل Editor و راهنمای مرحله‌به‌مرحله.',
    icon: 'file-text', status: 'available', group: 'آموزش‌های فعال', lessonBuilder: buildLessons,
    lengthLabel: '۱۵ گام',
  },
  {
    id: 'git-vscode', title: 'Git و GitHub در VS Code', subtitle: 'مأموریت آزمایشگاه ربات‌ها',
    description: 'با کلیک روی یک محیط تمرینی، تغییرت را ثبت کن، شاخه بساز و پیشنهادت را برای تیم بفرست.',
    icon: 'git-pull-request', status: 'available', group: 'آموزش‌های فعال', lessonBuilder: buildGitLessons,
    renderPractice: renderGitPractice,
    lengthLabel: '۶ مأموریت', coachLabel: 'کارگاه Git در VS Code',
    finishTitle: 'پیشنهادت به نسخهٔ تیم رسید',
    finishText: 'برای تمرین مستقل، در مخزن تمرینی اسم دیگری پیشنهاد بده. تغییر را روی یک شاخه ثبت کن و از هم‌تیمی‌ات بخواه آن را بازبینی کند.',
  },
  {
    id: 'git-vscode-live', title: 'Git و GitHub در VS Code واقعی', subtitle: 'تمرین در نرم‌افزار روی رایانهٔ خودت',
    description: 'گام‌ها را از Obsidian دنبال کن و Git را در پنجرهٔ واقعی VS Code تمرین کن.',
    icon: 'square-terminal', status: 'available', group: 'تمرین در VS Code', lessonBuilder: buildVscodeLiveLessons,
    renderPractice: renderVscodeLivePractice, lengthLabel: '۸ گام', coachLabel: 'تمرین زندهٔ VS Code',
    finishTitle: 'نسخهٔ مشترک را در VS Code گرفتی',
    finishText: 'برای تمرین دوباره، در یک شاخهٔ تازه پیشنهاد دیگری بده و از هم‌تیمی‌ات درخواست بازبینی کن.',
  },
  {
    id: 'git-terminal', title: 'Git و GitHub با ترمینال', subtitle: 'کارگاه برنامه‌ریزی باشگاه',
    description: 'دستور بزن، خروجی Git را بخوان و از اولین Commit تا Pull Request و رفع تعارض تمرین کن.',
    icon: 'terminal', status: 'available', group: 'کارگاه ترمینال', lessonBuilder: buildGitTerminalLessons,
    renderPractice: renderGitTerminalPractice, lengthLabel: '۹ مأموریت', coachLabel: 'کارگاه Git با ترمینال',
    finishTitle: 'از اولین Commit تا کار تیمی پیش رفتی',
    finishText: 'برای تمرین مستقل، در مخزن آزمایشگاهی یک پیشنهاد تازه ثبت کن و با status، log و diff به هم‌تیمی‌ات نشان بده کجا قرار دارد.',
  },
  {
    id: 'obsidian-basics', title: 'شروع کار با Obsidian', subtitle: 'Vault، پوشه‌ها و مدیریت یادداشت',
    description: 'فضای آماده برای دوره بعدی؛ هنوز محتوای اجرایی آن منتشر نشده است.',
    icon: 'folder-open', status: 'planned', group: 'در راه', lengthLabel: 'به‌زودی',
  },
  {
    id: 'knowledge-links', title: 'لینک‌ها و نمای گراف', subtitle: 'ارتباط‌دادن ایده‌ها و دیدن شبکه دانش',
    description: 'فضای آماده برای آموزش پیوندهای داخلی و Graph View.',
    icon: 'network', status: 'planned', group: 'در راه', lengthLabel: 'به‌زودی',
  },
  {
    id: 'canvas-lab', title: 'کارگاه Canvas', subtitle: 'چیدمان بصری سؤال‌ها و مفهوم‌ها',
    description: 'فضای آماده برای یک دوره تعاملی Canvas.',
    icon: 'layout-dashboard', status: 'planned', group: 'در راه', lengthLabel: 'به‌زودی',
  },
]);
function getCourseDefinition(id) { return COURSE_CATALOG.find(course => course.id === id) || null; }
function isCourseAvailable(id) {
  const course = getCourseDefinition(id);
  return !!course && course.status === 'available' && typeof course.lessonBuilder === 'function';
}

