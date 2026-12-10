# فاز پنجم — دروازه خروج و تکمیل

## پیاده‌سازی انجام‌شده
- Adaptive پیش‌فرض برای منابع آموزشی و چهار حالت دستی پایدار.
- Hysteresis، downshift محافظه‌کارانه، سه نمونه سالم و dwell پنج‌ثانیه‌ای.
- محدودیت نمونه‌برداری یک‌بار در ثانیه و عدم polling هنگام بیکاری.
- بودجه Cache تطبیقی و حفظ reservation کارهای فعال.
- سیگنال فعالیت از رویداد موجود تمرین، Battery Hint اختیاری و I/O wall-time EWMA.
- تنظیمات و Command Palette؛ ثبت پژوهشی دارای کلید opt-out پایدار است: خاموش‌کردن، شروع جلسه/Retry/Upload جدید را متوقف و درخواست‌های شبکه فعال را abort می‌کند؛ داده‌های قبلی حذف نمی‌شوند و جلسه فعال فقط محلی finalize می‌شود.

## شواهد موجود (محدود)
- اجرای مستقل منطق دقیق policy در V8 با dependencyهای شبیه‌سازی‌شده: ۶/۶ بررسی.
- شبیه‌سازی سیاست ۳۱ ثانیه مجازی.
- مقایسه pure-source در شاخه یکپارچه: ۵۴۴ validation و ۵۱۲ عملیات DemoBuffer مطابق baseline.
- این موارد جایگزین Node، Electron/Chromium یا CI سه‌سیستم‌عاملی نیستند.

## موارد مسدودکننده پیش از اعلام «تکمیل نهایی»
- [ ] Node CI روی Linux، Windows و macOS با Runner واقعی و تمام تست‌ها سبز.
- [ ] Build reproducibility: `node build.mjs`, `node --check main.js`, بدون diff.
- [ ] تست Web Worker واقعی در Chromium/Obsidian و بررسی close/timeout/revoke.
- [ ] Renderer واقعی: DOM unchanged، idle/close، هیچ leak.
- [ ] تست UI تنظیمات و ماندگاری پروفایل پس از restart.
- [ ] بررسی گزارش بدون متن یا داده محتوایی.
- [ ] اجرای تست واقعی UI برای opt-out و re-enable، و تأیید abort درخواست‌ها در Chromium/Electron.
- [ ] تصمیم محصولی درباره اتصال Resource Manager به سایر عملیات اختیاری؛ فعلاً Adaptive فقط منابع بخش آموزش را کنترل می‌کند.

## وضعیت زیرساخت CI
دو بار retry روی jobهای Phase 5 و Renderer در ۱۰ دسامبر ۲۰۲۶ نیز پیش از اجرای step شکست خوردند؛ log endpoint برای jobها `BlobNotFound` برگرداند. این شکست، نه پاس تست است و نه شاهد خطای source. تا اجرای واقعی jobها، فاز پنجم «پیاده‌سازی‌شده ولی از نظر CI/Renderer تأییدنشده» می‌ماند.
