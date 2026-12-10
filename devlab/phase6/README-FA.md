# فاز ششم — شبیه‌سازی سخت‌افزار و شرایط اجرا در DevLab

## تصمیم معماری
GitHub Actions بستر اصلی CI و اجرای ماتریس آزمایش است؛ اما «Runner ابری» را با یک کامپیوتر واقعی مشخص یکی نمی‌گیریم. این مخزن خصوصی است: Runner استاندارد خصوصی GitHub در مستندات فعلی ۲ vCPU و ۸ GB RAM دارد؛ دیسک مجازی SSD است. پس پروفایل Low را می‌توان روی Runner استاندارد سنجید و Very Low را با Docker/cgroup محدود کرد. پروفایل‌های ۴/۱۶ و ۸/۳۲ فقط در صورت تعریف Runner بزرگ‌تر/خودمیزبان در متغیرهای Repository/Organization اجرا می‌شوند. اگر Runner موجود نباشد، این بخش‌ها صریحاً unavailable هستند، نه اینکه نتیجه ساختگی ثبت شود.

## پروفایل‌های سخت‌افزاری
| پروفایل | هدف | اجرای GitHub |
|---|---|---|
| Very Low | ۲ CPU، ۴ GiB، HDD-like | Docker با سقف ۲ CPU و ۴ GiB؛ I/O تأخیردار مصنوعی |
| Low | ۲ CPU، ۸ GiB، SSD | Runner استاندارد خصوصی؛ مشخصات واقعی هر اجرا ثبت می‌شود |
| Medium | ۴ CPU، ۸ GiB، SSD | Runner ۴/۱۶ و Docker با سقف ۴ CPU و ۸ GiB |
| High | ۴ CPU، ۱۶ GiB، SSD | Runner ۴/۱۶ واقعی |
| Very High | ۸ CPU، ۳۲ GiB، NVMe | Runner ۸/۳۲؛ NVMe فقط با تأیید مستقل دستگاه |

متغیرهای اختیاری GitHub:
- `DEVLAB_4CPU_16GB_RUNNER`: label یک Runner لینوکسی خودمیزبان ۴/۱۶ برای Medium و High. این مخزن اکنون private و متعلق به حساب شخصی است؛ GitHub-hosted Larger Runner برای این مالک در دسترس نیست. اگر مخزن به Organization با GitHub Team یا Enterprise Cloud منتقل شود، می‌توان از Larger Runner سازمانی هم استفاده کرد.
- `DEVLAB_NVME_8CPU_32GB_RUNNER`: label یک Runner خودمیزبان لینوکسی ۸/۳۲ با NVMe واقعی؛ وجود دستگاه NVMe نیز با lsblk بررسی می‌شود.

Larger runners مدیریت‌شده فقط برای Organization/Enterprise واجد شرایط هستند. برای این مخزن خصوصی، ماتریس پیش‌فرض بر Runner استاندارد تکیه دارد. Runner بزرگ‌تر ممکن است هزینه مصرفی داشته باشد؛ هیچ Runner پولی به‌طور خودکار ساخته یا فعال نمی‌شود.

## پروفایل Vault
اسکریپت اصلی موجود DevLab اکنون ۱۰۰، ۱٬۰۰۰، ۵٬۰۰۰، ۲۰٬۰۰۰ و ۵۰٬۰۰۰ یادداشت مصنوعی را پشتیبانی می‌کند. فایل‌ها فقط در مسیر تازه و اختصاصی ساخته می‌شوند؛ هیچ Vault موجود یا فایل شخصی بازنویسی نمی‌شود. هر یادداشت پنج لینک داخلی مصنوعی دارد. شمارش، لینک‌های شکسته، حجم و SHA-256 مستقل بررسی می‌شوند.

## شرایط اجرا
| سناریو | روش | سطح ادعا |
|---|---|---|
| Idle | اندازه‌گیری CPU/RSS فرایند در حالت بیکار | نه کل سیستم |
| Normal / Heavy Usage | بار مصنوعی کنترل‌شده | workload آزمایشگاهی |
| CPU Contention | Worker Threadهای رقیب داخل cgroup | فشار CPU در همان کانتینر |
| Memory Pressure | تخصیص محدود و لمس صفحات حافظه | فشار فرایند، نه تخلیه کل RAM |
| Slow Disk | تأخیر تزریقی I/O | HDD فیزیکی نیست |
| Low Disk Space | Storage quota و خطای ENOSPC | بدون پرکردن دیسک Runner |
| Offline | Docker `--network none` | قطع شبکه کانتینر |
| Background Plugins | بار مصنوعی CPU/RAM/I/O | افزونه واقعی ثالث نیست |
| Sleep / Resume | توقف و ادامه فرایند با SIGSTOP/SIGCONT | Sleep واقعی VM/لپ‌تاپ نیست |
| Unexpected Shutdown | SIGKILL فرایند آزمایشی و بازیابی Journal | قطع برق یا خاموشی Host نیست |

## چه چیزهایی واقعاً در GitHub شدنی نیست؟
- GitHub-hosted Runner اجازه کنترل فیزیکی HDD/NVMe، SMART، firmware یا cache دیسک میزبان را نمی‌دهد.
- Sleep/Resume کل VM، قطع برق و خاموشی ناگهانی Host در Runner اشتراکی/مدیریت‌شده قابل تضمین نیست.
- شبیه‌سازی دقیق RAM/CPU بالاتر از ظرفیت میزبان ممکن نیست؛ پروفایل‌های بزرگ‌تر نیازمند Runner مناسب‌اند.
- Windows و macOS در این مرحله ماتریس سازگاری و اجرای سناریوهای عادی هستند؛ اعمال سقف cgroup فقط روی Linux انجام می‌شود.
- نتایج Runner مجازی، شواهد مقایسه‌ای هستند، نه گواهی کارایی پنج لپ‌تاپ واقعی.

## خروجی و معیار پذیرش
هر سناریو یک سطر JSON با `synthetic:true`، سیستم‌عامل، معماری، CPU قابل‌استفاده، RAM گزارش‌شده، cgroup limit (در صورت وجود)، زمان اجرا و دامنه شبیه‌سازی تولید می‌کند. نتیجه به log و Step Summary می‌رود؛ فایل Vault و داده خام کاربر artifact نمی‌شوند.

فاز ششم زمانی قابل تکمیل است که:
1. پنج اندازه Vault در CI تولید و مستقل اعتبارسنجی شوند.
2. تمام سناریوهای مصنوعی مورد انتظار پاس شوند یا محدودیت Runner با برچسب unavailable ثبت شود.
3. Runnerهای واقعی برای Medium/High/Very High جداگانه پیکربندی و ظرفیتشان بررسی شود.
4. حداقل یک اجرای واقعی Obsidian Renderer با Vaultهای بزرگ در Linux و ماتریس سازگاری Windows/macOS ثبت شود.
5. محدودیت‌های HDD، NVMe، Sleep و power-loss در گزارش صریح بمانند.

این فاز به Recorder، Snapshot، Telemetry، شبکه محصول یا Vault واقعی دست نمی‌زند.

## تنظیم Runner خودمیزبان
برای اجرای Medium/High یک Runner لینوکسی ۴ هسته/۱۶ GiB و Docker نصب‌شده ثبت کن و label دلخواهی مانند `devlab-4cpu-16gb` بده؛ سپس Repository → Settings → Secrets and variables → Actions → Variables، متغیر `DEVLAB_4CPU_16GB_RUNNER` را برابر همان label قرار بده. برای Very High یک Runner لینوکسی ۸ هسته/۳۲ GiB با دیسک NVMe واقعی و `lsblk` نصب‌شده ثبت کن و label آن را در `DEVLAB_NVME_8CPU_32GB_RUNNER` بگذار. این دو job برای PRهای fork اجرا نمی‌شوند تا کد غیرقابل‌اعتماد روی Runner شخصی اجرا نشود. Runnerهای خودمیزبان را اختصاصی و به‌روز نگه دار؛ اجرای job روی آن‌ها از منابع و امنیت همان میزبان استفاده می‌کند.
