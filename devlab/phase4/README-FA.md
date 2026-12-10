# فاز ۴ — Resource Manager آموزشی و محلی

این PR روی 37ec215b4b4783a3e1e02b88d9d0b1509a927876 است و مستقل از PRهای فاز ۳ باقی می‌ماند. هفت بخش واقعاً پیاده شده‌اند: PerformanceMonitor آمار ثابت مدت/خطا، SystemPressureMonitor نمونه فشار حافظه آزاد سیستم و تأخیر حلقه (در زمان انتظار صف)، TaskScheduler صف محدود با دو اولویت و مهلت، WorkerManager thread واقعی با تابع ثابت خلاصه آموزشی، MemoryManager LRU با بودجه تخمینی، IOCoordinator یک عملیات I/O اختیاری هم‌زمان، HealthMonitor شمارنده‌های ثابت. هیچ پایش محتوایی یا ارسال بیرونی اضافه نشده است.

## سیاست اولیه ثابت، نه تطبیقی
حداکثر ۲ عملیات اختیاری (۱ CPU و ۱ IO)، ۳۲ مورد انتظار، ۱ worker، ۸ MiB بودجه تخمینی cache/reservation و ۳۲ entry. آستانه فشار: حافظه آزاد سیستم زیر ۸٪ یا تأخیر نمونه حلقه ۴۰ms؛ کار اختیاری در فشار بالا منتظر می‌ماند و پس از ۵s (حد پیش‌فرض) با خطای deadline رد می‌شود، نه شروع اجباری. فشار نامعلوم گزارش می‌شود؛ حد صف/حافظه همچنان برقرار است. هزینه CPU فرایند مشترک فقط توصیفی است. cache حد حقیقی RAM یا GPU نیست. هیچ زمان‌سنج دوره‌ای جدید در حالت بدون صف وجود ندارد؛ در unload صف رد و کارهای فعال اختیاری به‌صورت cooperative لغو می‌شوند، رزرو تا پایان واقعی کار آزاد نمی‌شود.

## ادغام محدود
Course Hub واقعی بدون تأخیر، به‌صورت inline اندازه‌گیری می‌شود و گزارش محلی جداگانه از command palette قابل دسترسی است. PerformanceManager قبلی و پروفایل‌های آن دست‌نخورده هستند. صف، Worker و I/O صرفاً در fixture آموزشی مصنوعی و API opt-in تست می‌شوند؛ هیچ کاری از Recorder، Snapshot خودکار، transport، ذخیره پیشرفت، WAL، نصب updater یا I/O حیاتی به آن منتقل نشده. هیچ پیش‌فرض اجرایی worker جدیدی ایجاد نمی‌شود. بهینه‌سازی قطعی Worker مستلزم آزمون زمان واقعی کار و هزینه راه‌اندازی است.

## معیار پذیرش
تست واقعی thread، تطابق خروجی، سقف concurrency و cache، اولویت/مهلت، لغو صف/close، مسیر خطا، عدم توقف UI و نبود داده محتوایی در report. Benchmark پنج تکرار متناوب worker vs inline و ۸ عملیات فایل موقت با کنترل تداخل. نتیجه worker startup را نیز دربرمی‌گیرد؛ tick یک شاخص آزمایشگاهی است نه latency فیزیکی UI. گزارش JSON کوچک در log؛ بدون Artifact خام. نتیجه CI قبل از ادعای تکمیل باید بررسی شود. این فاز پایه محدود و واقعی است؛ سیاست Adaptive (فاز ۵)، ادغام وسیع ماژول‌ها و آزمایش سخت‌افزار/دوام هنوز انجام نشده‌اند.

## Renderer واقعی
fixture فقط بخش آموزشی را با ResourceManager واقعی بارگذاری می‌کند. پنج پاس متناوب هر حالت (۱۵۰ render بدون manager و ۱۵۰ render با inline monitor) در همان Obsidian 1.15.1؛ DOM و آمار و idle/close بررسی می‌شوند؛ یک Worker ثابت با متن مصنوعی اجرا می‌شود. هیچ ارسال شبکه‌ای در اجرای fixture یا داده واقعی نیست. شواهد کوچک در log و بدون Artifact خام. این آزمون سربار پایش inline است، نه بهبود سرعت کلی برنامه.

Worker runtime فقط هنگام درخواست صریح load می‌شود تا نبود worker_threads در Electron باعث شکست startup آموزشی نشود. دو اجرای renderer اولیه شکست خوردند و گزارش علت کافی نبود؛ runner جدید tail محدود و پاک‌سازی‌شده محیط مصنوعی را تنها هنگام شکست گزارش می‌کند. این شکست‌ها با تغییر ابزار گزارش‌گیری رفع‌شده محسوب نمی‌شوند.

تشخیص اجرای a4e09bd: WebDriverError: call function result missing int 'status' در execute/sync؛ علت داخلی Electron هنوز اثبات نشده است. آزمایش به دو تست مستقل (inline render و worker) و فرمان‌های کوتاه‌تر تقسیم شد؛ worker با شروع مستقل و polling نتیجه آزمایش می‌شود. هیچ assertion حذف نشده و هر دو باید برای موفقیت Workflow پاس شوند.

## اصلاح ناسازگاری Worker در Renderer
دو اجرای fbf5397، اندازه‌گیری inline و lifecycle را پاس کردند؛ Worker Node در Electron با resource_worker_start_failed شکست خورد. اکنون backend محیط Renderer، Web Worker استاندارد Chromium با کد ثابت محلی و Blob URL است؛ در Node همان worker_threads باقی است. هیچ CSP یا محدودیت امنیتی Electron تغییر نمی‌کند. داده ورودی فقط پارامتر صریح تابع آموزشی است و در source تزریق نمی‌شود. سقف ورودی و هم‌زمانی و timeout اجرای ۱۰s، لغو، terminate و revoke URL وجود دارد. Web Worker محدودیت heap مستقل Node را ندارد؛ رزرو همچنان تخمینی است. تست واقعی Renderer باید backend web_worker و خروجی صحیح را تأیید کند؛ شکست Worker همچنان شکست CI است.

## اجرای واقعی Renderer روی Windows Self-hosted
Workflow اصلی این آزمایش اکنون فقط روی برچسب‌های `[self-hosted, windows, x64]` اجرا می‌شود و از `devlab/phase4/run-resource-renderer.ps1` استفاده می‌کند. قبل از اجرای fixture آموزشی، یک warm-up با افزونه no-op انجام می‌شود تا Obsidian 1.15.1 و installer همان نسخه دریافت شوند. سپس مسیر دقیق Obsidian.exe از cache پیدا می‌شود و یک قانون موقت Windows Defender Firewall برای مسدودکردن ترافیک خروجی همان executable ساخته و صحت آن بررسی می‌شود. فقط بعد از تأیید قانون، fixture مصنوعی Learning Coach اجرا می‌شود. Runner باید در یک نشست دسکتاپ تعاملی ویندوز (نه Windows Service در Session 0) و با دسترسی Administrator اجرا شود. اگر نشست تعاملی، دسترسی Administrator، سرویس Firewall، پروفایل فعال یا امکان اعمال قانون محلی Firewall وجود نداشته باشد، اجرا fail-closed می‌شود و هیچ fallback آنلاین ندارد. قانون Firewall در `finally` حذف می‌شود.

این کنترل ویندوزی، مسدودسازی خروجی برای خود Obsidian.exe است؛ معادل کامل Linux network namespace برای هر برنامه فرزند احتمالی نیست. Fixture فعلی صرفاً کد آموزشی مصنوعی را داخل Obsidian اجرا می‌کند و فرایند خارجی فرزند ایجاد نمی‌کند. Artifact فقط aggregateهای JSON و hash منابع fixture را نگه می‌دارد؛ log خام، DOM و screenshot از scratch پاک می‌شوند. نسخه اپ و installer در این آزمایش هر دو 1.15.1 هستند.

اسکریپت `run-resource-renderer.sh` فقط نسخه قدیمی Linux است و دیگر توسط Workflow ویندوزی فراخوانی نمی‌شود. هنوز Comparison و Stress به Windows منتقل نشده‌اند؛ این تغییر فقط دروازه Renderer واقعی را پوشش می‌دهد.
