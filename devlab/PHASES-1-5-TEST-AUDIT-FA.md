# ممیزی پوشش تست فازهای ۱ تا ۵ — Learning Coach

تاریخ ممیزی: 2026-12-13  
مخزن: `AboAsadi/learning-coach-F`  
شاخه بررسی‌شده: `feature/phase5-integrated-education`  
Commit بررسی‌شده: `da9eea8ef68fd15f0a61f2facea5fe188777448c`

## خلاصه مدیریتی

این ممیزی به معنی تأیید کامل همه قابلیت‌های پلاگین نیست. شواهد فعلی نشان می‌دهند مجموعه مشخصی از تست‌های واحد، benchmarkهای مصنوعی، regression فازهای ۳ تا ۵ و یک Renderer آموزشی واقعی در Obsidian ویندوز موفق شده‌اند. با این حال:

- در شاخه و مستندات بررسی‌شده، تعریف رسمی و قابل ردیابی برای «فاز ۱» پیدا نشد؛ بنابراین وضعیت آن **نامشخص/نیازمند تعیین دامنه** است، نه تکمیل‌شده.
- فاز ۲ شواهد تاریخی و محدود برای توابع خالص، برخی ماژول‌های محلی و Course Hub دارد؛ اما این‌ها معادل تست کل پلاگین یا همه ماژول‌ها نیستند.
- فاز ۳ در CI یکپارچه با تست‌های خالص آموزشی و benchmarkهای تعریف‌شده پاس شده است؛ این شواهد به‌تنهایی اثبات‌کننده سرعت کل برنامه نیستند.
- فاز ۴، Resource Manager و Renderer آموزشی را در ویندوز واقعی پوشش داده است؛ fixture هنوز آموزشی/مصنوعی و محدود است.
- فاز ۵، سیاست تطبیقی و شبیه‌سازی سیگنال‌ها را پوشش داده است؛ تست UI تنظیمات/ماندگاری پس از restart و یکپارچگی سایر عملیات اختیاری هنوز باز هستند. رابط رضایت‌گیری/opt-out عمداً خارج از دامنه محصول است.
- تست‌های مقایسه کامل، endurance و crash recovery در DevLab به‌صورت Linux-specific و غیرفعال/منتظر انتقال به Windows هستند.

## وضعیت فازها

| فاز | ارزیابی | شواهد موجود | محدودیت اصلی |
|---|---|---|---|
| ۱ | نامشخص؛ نیازمند تعریف رسمی | درخت فعلی مخزن، سند یا workflow با عنوان/دامنه مشخص Phase 1 نشان نداد | باید دامنه، معیار پذیرش و تست‌های اختصاصی Phase 1 مشخص شود |
| ۲ | شواهد جزئی/تاریخی | پروفایل توابع خالص، SQLite محلی، WindowStats، backup مصنوعی و Course Hub | main.js کامل، Recorder، Vault snapshot، شبکه، updater و Obsidian کامل در تست ماژول‌ها بارگذاری نمی‌شوند؛ تست ۲۰هزار یادداشت قبلاً با session_not_closed شکست خورده |
| ۳ | تست‌های CI تعریف‌شده و پاس‌شده | DemoBuffer، validation، validation scaling، DOM callback benchmark و regression یکپارچه | بخش‌هایی pure-source/VM یا Fake DOM هستند؛ DOM واقعی فقط در fixture مجزا و نه کل پلاگین |
| ۴ | Resource Manager و Renderer آموزشی پاس‌شده | محدودیت صف/حافظه، lifecycle، worker، cancellation، renderer و adaptive policy در Obsidian ویندوز | fixture مصنوعی آموزشی؛ نه بار کامل پلاگین، نه Recorder/Snapshot/Telemetry و نه سنجش کل startup |
| ۵ | تست سیاست و regression پاس‌شده؛ خروج نهایی باز | تست adaptive، شبیه‌سازی، modeها، hysteresis، sampling، worker و cleanup | UI تنظیمات و ماندگاری بعد از restart و دامنه عملیات اختیاری دیگر هنوز باز هستند؛ UI رضایت‌گیری/opt-out در دامنه نیست |

## اجرای CI تأییدشده روی Commit بررسی‌شده

تمام اجراهای زیر در GitHub برای Commit `da9eea8` با نتیجه Success ثبت شده‌اند:

| Workflow | نتیجه | لینک |
|---|---|---|
| Performance tests | Success | https://github.com/AboAsadi/learning-coach-F/actions/runs/49106224135 |
| Phase 5 adaptive resources | Success | https://github.com/AboAsadi/learning-coach-F/actions/runs/49106224290 |
| Phases 3–5 integrated regression | Success | https://github.com/AboAsadi/learning-coach-F/actions/runs/49106224098 |
| Snapshot pilot tests | Success | https://github.com/AboAsadi/learning-coach-F/actions/runs/49106224078 |
| Phase 4 Resource Manager | Success | https://github.com/AboAsadi/learning-coach-F/actions/runs/49106224082 |
| Phase 4 Windows actual renderer | Success | https://github.com/AboAsadi/learning-coach-F/actions/runs/49106224092 |

جزئیات گام‌های اجرا نیز بررسی شد: `npm run check`، verify bundle، تست‌های Resource Manager/Adaptive/Recorder، benchmarkهای فاز ۳، شبیه‌سازی adaptive و اسکریپت Renderer همگی در workflowهای مربوطه موفق بوده‌اند.

## شواهد دقیق Renderer ویندوز

Artifact موفق `learning-coach-windows-renderer` از اجرای 49106224092 دریافت و محتوای JSON آن بررسی شد.

- سیستم‌عامل: Windows x64، Runner با نام `LearningCoach-Win11`
- Obsidian app version: `1.15.1`
- Obsidian installer version گزارش‌شده: `1.5.8`
- سیاست شبکه: قانون Windows Defender Firewall برای مسدودسازی خروجی executable دقیق Obsidian؛ قانون تأیید شده است.
- نتیجه renderer: `status: passed`
- تعداد نمونه‌ها: ۵۰۰ اندازه‌گیری در هر گروه Baseline و Managed
- شمارنده داخلی `measured_renders=520` است؛ این شمارنده instrumentation شامل warm-up/فعال‌سازی اولیه است و با تعداد نمونه‌های نهایی هر گروه یکی نیست.
- Worker: backend برابر `web_worker`، probe موفق، worker پس از پایان بسته شده، رزرو حافظه صفر.
- Adaptive: حالت‌های Efficiency، Balanced، Performance، Observe و Adaptive بررسی شده‌اند؛ فشار و ساعت تزریق‌شده مصنوعی‌اند، نه فشار فیزیکی سیستم.
- DOM آموزشی ثابت مانده و Scheduler پس از idle/close متوقف شده است.

### اعداد ثبت‌شده

| معیار | Baseline | Managed |
|---|---:|---:|
| Render median | 1.4 ms | 1.5 ms |
| Render P95 | 3.4 ms | 3.3 ms |
| Callback median | 16.6 ms | 16.6 ms |
| Callback P95 | 20.7 ms | 21.1 ms |

تغییر P95 رندر حدود ۲٫۹٪ به نفع Managed است، اما median رندر حدود ۰٫۱ ms بدتر شده و P95 callback نیز حدود ۰٫۴ ms بدتر شده است. بنابراین نتیجه **خنثی/مختلط و کوچک** است؛ ادعای بهبود محسوس یا سریع‌تر شدن کل پلاگین از این benchmark قابل دفاع نیست.

توجه: مقدار نسخه installer (1.5.8) با نسخه app (1.15.1) متفاوت گزارش شده است. این موضوع لزوماً خطای اجرا نیست، اما باید منشأ و معنای این دو مقدار در اسکریپت launcher روشن شود تا گزارش نسخه‌ها مبهم نباشد.

## تست‌هایی که نباید با تست کامل محصول اشتباه گرفته شوند

1. Phase 2 صراحتاً بعضی ماژول‌ها را خارج از دامنه گذاشته است: Graph کامل، Course Hub کامل، Snapshot، Recovery، Compression واقعی، Transport و Updater عملیاتی.
2. تست Course Hub از fixture آموزشی مصنوعی استفاده می‌کند و main کامل، ثبت پژوهشی، Snapshot و شبکه را اجرا نمی‌کند.
3. Phase 3 benchmarkهای pure-source و Fake DOM دارد؛ Fake DOM اثبات کاهش layout/paint واقعی مرورگر نیست.
4. Phase 4/5 Renderer فقط بخش آموزشی و Resource Manager را در Obsidian آزمایشی اجرا می‌کند؛ کل افزونه و Vault واقعی در آن بارگذاری نمی‌شوند.
5. Adaptive با clock و pressure تزریق‌شده تست می‌شود؛ این آزمون، پایداری تصمیم‌گیری روی سخت‌افزارهای واقعی متنوع را اثبات نمی‌کند.
6. Windows Firewall فقط executable دقیق Obsidian را مسدود می‌کند؛ این معادل network namespace کامل سیستم‌عامل نیست. fixture فعلی فرایند فرزند خارجی ایجاد نمی‌کند.
7. تست‌های مقایسه کامل، stress و crash DevLab در حال حاضر در workflowهای Linux-specific غیرفعال‌اند تا انتقال Windows انجام شود.
8. مستند Phase 2 یک اجرای stress روی ۲۰هزار یادداشت را با `session_not_closed` و علت نامشخص ثبت کرده است؛ تست‌های کوچک‌تر موفق بودن، این شکست را رفع نمی‌کند.
9. هیچ‌یک از این CIها به‌تنهایی انتشار، نصب روی Vault واقعی یا تأیید آمادگی release را انجام نداده‌اند.

## ماتریس شکاف‌ها و کارهای باقی‌مانده

| شناسه | کار باقی‌مانده | اولویت | معیار بسته‌شدن |
|---|---|---|---|
| A1 | تعریف دقیق Phase 1 و اتصال آن به commit/test/workflow | بحرانی | سند دامنه و معیار پذیرش + workflow یا شواهد تست قابل تکرار |
| A2 | ساخت ماتریس قابلیت به تست برای همه ۵ فاز | بالا | هر قابلیت به تست، workflow و نتیجه commit مشخص متصل شود |
| A3 | تعیین تکلیف stress ۲۰هزار یادداشت | بالا | علت `session_not_closed` مشخص و اجرای تکرارپذیر موفق یا محدودیت رسمی مستند شود |
| A4 | انتقال comparison، endurance و crash workflows از Linux به Windows | بالا | اجرای واقعی در Windows self-hosted با جداسازی شبکه و artifact پاک‌سازی‌شده |
| A5 | تست UI تنظیمات Adaptive و حفظ mode پس از restart | بالا | تست Electron/Obsidian واقعی برای انتخاب، ذخیره و بازیابی تنظیم |
| A6 | بررسی همه مسیرهای عملیات اختیاری خارج از آموزش | بالا | مشخص شود کدام عملیات تحت Resource Manager هستند و کدام عمداً مستقل‌اند |
| A7 | تست یکپارچه کل پلاگین در Obsidian واقعی | بحرانی | نصب candidate کامل در Vault مصنوعی، سناریوهای اصلی و regression بدون داده شخصی |
| A8 | benchmark کل محصول قبل/بعد | بالا | workload یکسان، چندین تکرار، median/P95، cold/warm، startup و interaction؛ گزارش قابل تکرار |
| A9 | روشن‌سازی app version در برابر installer version | متوسط | ثبت منبع هر دو مقدار و تطبیق نسخه مورد انتظار در artifact |

## ترتیب اجرای پیشنهادی

1. **بستن A1 و A2:** ابتدا Phase 1 را تعریف و تست‌های هر فاز را قابل ردیابی می‌کنیم؛ تا آن زمان ادعای تکمیل پنج فاز نکنیم.
2. **بستن A5:** تست واقعی UI تنظیمات و ماندگاری پروفایل پس از restart.
3. **بستن A3 و A4:** انتقال stress/comparison/crash به Windows و رفع یا مستندسازی شکست ۲۰هزار یادداشت.
4. **بستن A6 و A7:** اجرای سناریوهای کامل پلاگین در Obsidian واقعی با Vault کاملاً مصنوعی و بررسی مرز Resource Manager.
5. **بستن A8 و A9:** فقط پس از پایداری functional، نتیجه‌گیری درباره سرعت کل محصول و تمیز کردن provenance نسخه‌ها.

## تصمیم محصولی درباره رضایت‌گیری
درخواست maintainer ثبت شد: به دلیل ماهیت خصوصی مخزن و مخاطب توسعه‌دهنده، رابط رضایت‌گیری و opt-out درون برنامه حذف/خارج از دامنه است. در کد فعلی هیچ toggle یا runtime gate رضایت وجود ندارد؛ ردیف اطلاع‌رسانی تنظیمات نیز حذف می‌شود. Recorder و ارسال خودکار فعلی بدون تغییر می‌مانند. بنابراین تست UI رضایت‌گیری یک شکاف یا مانع خروج محسوب نمی‌شود.

## حکم نهایی ممیزی

- **CIهای مشخص فازهای ۳ تا ۵ روی Commit فعلی:** سبز.
- **Renderer آموزشی در Obsidian ویندوز:** سبز.
- **فاز ۱:** نامشخص، نیازمند تعیین دامنه و شواهد.
- **فاز ۲:** دارای شواهد محدود و تاریخی، نه پوشش کامل.
- **تکمیل نهایی فازهای ۱ تا ۵:** هنوز قابل اعلام نیست.
- **آمادگی انتشار نسخه نهایی:** از این شواهد نتیجه نمی‌شود.
- **ادعای افزایش محسوس سرعت کل پلاگین:** فعلاً اثبات نشده است.

این سند فقط وضعیت شواهد را ثبت می‌کند؛ هیچ تستی را صرفاً با تغییر مستندات «پاس» اعلام نمی‌کند و هیچ کد اجرایی یا رفتار پلاگین را تغییر نمی‌دهد.
