# اتصال Learning Coach به DevLab

هارنس generic از commit ثابت `helliprojects/obsidian-devlab@1b99fca0ecb8cc86f639010bac1920a8ebf08a10` در `devlab/harness` کپی شده است؛ نیازی به توکن خواندن مخزن خصوصی دوم نیست. کد Learning Coach در DevLab اصلی کپی نشده است. هنگام به‌روزرسانی هارنس، provenance و تست‌ها را بازبینی کنید.

Workflow **Learning Coach real Obsidian comparison** چهار حالت reference (افزونه خنثی، بدون Learning Coach)، baseline (commit ثابت main)، observe و balanced را روی ماشین یکسان اجرا می‌کند. ابتدا فقط افزونه خنثی به‌صورت آنلاین ابزارهای عمومی را cache می‌کند. سپس هر چهار حالت در network namespace جدید، فقط loopback، HOME جدا و بدون متغیرهای محیطی/توکن‌های runner اجرا می‌شوند. اگر cache یا جداسازی آماده نباشد، تست شکست می‌خورد و هرگز به اجرای آنلاین پلاگین برنمی‌گردد.

حجم پیش‌فرض ۱۰۰ یادداشت و یک دور برای smoke است. در اجرای دستی می‌توان ۵٬۰۰۰ یا ۲۰٬۰۰۰ یادداشت و ۵ تکرار را انتخاب کرد. زمان تایپ WebDriver، callback فریم، lag تایمر و شمارنده‌های محلی و وضعیت manifest گزارش می‌شوند. تست pointer از DOM مصنوعی استفاده می‌کند و معادل ورودی فیزیکی نیست. مقایسه فقط روی نسخه و بار یکسان انجام می‌شود. هیچ درصد بهبود قبل از مشاهده نتیجه واقعی ادعا نمی‌شود.

اجرای محلی روی Linux اختصاصی/VM آزمایشی دارای sudo/unshare:
```bash
bash devlab/run-comparison.sh 100 5 0
# endurance هشت‌ساعته در هر حالت (مجموعاً بیش از ۳۲ ساعت؛ خارج از سقف runner میزبانی‌شده)
bash devlab/run-comparison.sh 100 1 28800
```
پوشه `devlab-comparison-results` باید جدید باشد. خروجی فقط JSON تجمیعی است، فایل raw، screenshot و DOM به artifact منتقل نمی‌شود. تست پوشش کامل trailing q را در baseline قدیمی اثبات نمی‌کند؛ exact_capture_completeness=null است. تست Crash ناگهانی و مقایسه با سرور آزمایشی به سناریوی مستقل نیاز دارند. هیچ سرور عملیاتی یا Vault واقعی در آزمایش استفاده نمی‌شود.

## شاخه ترکیبی کیفیت و عملکرد
`feature/performance-quality-integration` کد دو PR را در محیط جدا ترکیب کرده است. با `DEVLAB_REQUIRE_QUALITY=1` آزمون candidate علاوه بر بررسی مستقل q/sq، مرز نهایی و شمارش و نسبت ثبت گزارش خود پلاگین را با ممیزی مستقل DevLab مقایسه می‌کند. baseline همچنان مرز نهایی ندارد. هیچ field مدیریت رضایت در قابلیت جدید وجود ندارد. اجرای محلی طولانی تنها برای Balanced:
```bash
DEVLAB_ONLY_CASE=balanced DEVLAB_REQUIRE_QUALITY=1 bash devlab/run-comparison.sh 100 1 28800
``
این فرمان باید روی VM آزمایشی اختصاصی اجرا شود و مدت ۸ ساعت واقعاً سپری شود؛ اجرای کوتاه جایگزین آن نیست. گزارش شامل حافظه ابتدا/انتها و بیشینه نمونه‌برداری است. Memory leak از یک نمونه یا یک اجرای کوتاه نتیجه نمی‌شود.

## آزمایش قطع ناگهانی Recorder
Workflow مستقل **Real Obsidian abrupt renderer recovery** فقط در محیط مصنوعی و شبکه ایزوله یک WAL معتبر را در فاصله بین نوشتن journal و append ایجاد می‌کند، Renderer همان Obsidian آزمایشی را با SIGKILL متوقف می‌کند و پیش از بازکردن مجدد، وجود WAL و manifest با وضعیت running و شواهد قطع Renderer را بررسی می‌کند. سپس همان Vault باز می‌شود و replay دقیقاً یک‌بار، interrupted، عدم ادعای completeness دقیق و شروع Session جدید آزموده می‌شود. این fault injection جایگزین آزمون قطع برق فیزیکی نیست. اجرای محلی: `DEVLAB_CRASH_ONLY=1 DEVLAB_REQUIRE_QUALITY=1 bash devlab/run-comparison.sh 100 1 0`.


## Windows self-hosted renderer gate
دروازه Renderer واقعی فاز ۴ از مخزن Learning Coach اجرا می‌شود و به مخزن جداگانه `helliprojects/obsidian-devlab` در زمان CI وابسته نیست؛ نسخه ثابت هارنس در `devlab/harness` همین مخزن قرار دارد. Workflow مربوطه فقط از `[self-hosted, windows, x64]` استفاده می‌کند و اسکریپت `devlab/phase4/run-resource-renderer.ps1` را اجرا می‌کند.

اسکریپت ابتدا Obsidian 1.15.1 و installer همان نسخه را با افزونه مرجع no-op آماده می‌کند. سپس مسیر دقیق executable ذخیره‌شده در cache را پیدا کرده و پیش از اجرای fixture آموزشی، قانون موقت Windows Defender Firewall برای مسدودکردن ترافیک خروجی همان `Obsidian.exe` می‌سازد و بررسی می‌کند. Runner باید در نشست دسکتاپ تعاملی ویندوز (نه Windows Service در Session 0) و با دسترسی Administrator اجرا شود. نبود نشست تعاملی، دسترسی Administrator، سرویس Firewall یا امکان اعمال قانون محلی باعث توقف fail-closed می‌شود؛ fallback آنلاین وجود ندارد. قانون موقت در بخش cleanup حذف می‌شود. این کنترل در سطح executable است، نه network namespace کامل سیستم‌عامل؛ fixture مصنوعی Renderer فرایند خارجی فرزند ایجاد نمی‌کند.

این Workflow فقط Renderer، Adaptive policy و Web Worker واقعی را پوشش می‌دهد. اسکریپت‌های Comparison، endurance و crash که در بالا آمده‌اند هنوز Linux-specific هستند و تا زمان انتقال جداگانه، جزو آزمایش Windows Renderer محسوب نمی‌شوند. Artifact این Workflow فقط گزارش aggregate و hash منابع fixture را نگه می‌دارد؛ log خام، DOM و screenshot از پوشه موقت پاک می‌شوند.
