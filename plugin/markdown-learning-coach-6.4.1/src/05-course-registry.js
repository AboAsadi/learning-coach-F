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
    lengthLabel: '۶ مأموریت', coachLabel: 'کارگاه Git در VS Code',
    finishTitle: 'پیشنهادت به نسخهٔ تیم رسید',
    finishText: 'برای تمرین مستقل، در مخزن تمرینی اسم دیگری پیشنهاد بده. تغییر را روی یک شاخه ثبت کن و از هم‌تیمی‌ات بخواه آن را بازبینی کند.',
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

