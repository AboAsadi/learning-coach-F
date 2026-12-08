# Phase 2 — آزمایش مستقل توابع واقعی Learning Coach

هارنس generic دقیقاً از DevLab commit b1bb69c0b0e42a4eff4ad5c620ee37425f8d979b کپی شده است؛ کد خصوصی به DevLab منتقل نشده. شاخه مبنا 521c5dd5011d0e54bee51893bcddd537d2294db0. این آداپتور فقط بخش خالص موتور آموزشی (validateLesson و DemoBuffer)، primitiveهای SQLite محلی و WindowStats ابزار اندازه‌گیری را اجرا می‌کند. main.js، Recorder، Vault snapshot، شبکه، updater و Obsidian بارگذاری نمی‌شوند. DB موقت و محتوا مصنوعی هستند. هیچ دسترسی به Vault یا سرور عملیاتی وجود ندارد. CI شبکه را با namespace جدا می‌کند و HOME جدا و env پاک دارد؛ بدون جداسازی، شکست محسوب می‌شود.

هر workload یک warmup، پنج اجرای بدون profiler و سه اجرای جداگانه CPU، allocation و trace دارد. خروجی عملکردی تمام پاس‌ها باید با warmup برابر باشد. CPU sample و flame graph، allocation، GC و loop delay و شمارنده منابع در artifact هستند؛ زمان کارهای ناهمسان سهم درصدی کل پلاگین نیست. حافظه فرایند مشترک Node و maxRSS بیشینه عمر همان فرایند است. هر workload DB تازه می‌سازد. یک پاس پروفایل برای تشخیص اولیه است، نه نتیجه نهایی آماری.

## محدودیت‌ها
- این‌ها توابع واقعی در Node مستقل هستند؛ هنوز هزینه UI/DOM و Electron یا سهم ماژول در کل Obsidian اندازه‌گیری نشده.
- Graph، Course Hub، Snapshot، Recovery، Compression واقعی، Transport و Updater نیازمند workloadهای مستقل و مصنوعی هستند. ثبت پژوهشی باید ابتدا کنترل رضایت و توقف و حداقل‌سازی داشته باشد؛ بدون آن، بهینه‌سازی جمع‌آوری یا اجرای کامل خارج از دامنه است.
- نتایج جدید تنها پس از اجرای واقعی CI معتبرند؛ تست‌های شکست‌خورده قبلی با این تغییرات رفع‌شده محسوب نمی‌شوند. هیچ release/deploy انجام نشده.
