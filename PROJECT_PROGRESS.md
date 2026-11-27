# رودمپ و گزارش پیشرفت پروژه AZ Drug Store (Online Pharmacy Platform)

این سند مراحل پیاده‌سازی گام‌به‌گام سامانه داروخانه آنلاین **AZ Drug Store** را مستندسازی و پیگیری می‌کند.

---

## 📊 جدول پیشرفت فازهای توسعه

| فاز | عنوان مرحله | وضعیت | خروجی‌های کلیدی |
|---|---|:---:|---|
| **Phase 1** | **Project Initialization** |  تکمیل شد | ساختاربندی پوشه‌ها، تایپ‌اسکریپت، تیل‌ویند سه‌بعدی (آبی آسمانی و سفید گرادیانت)، کامپوننت‌های پایه UI، استیت‌منیجمنت Zustand، پکیج‌ها |
| **Phase 2** | **Database, RLS Policies & Real Data Binding** |  تکمیل شد | طراحی تمام ۱۹ مدل دیتابیس در Prisma 6، تولید اسکریپت جامع [supabase_schema.sql](file:///c:/Users/lapzoom/Documents/pharmacy-store/supabase_schema.sql) با **پالیسی‌های کامل RLS برای تمام ۱۹ جدول**، حذف کامل دیتای دمو، اتصال مستقیم به دیتابیس از طریق سرور کامپوننت‌ها و APIها (`/api/products`, `/api/categories`, `/api/stats`) |
| **Phase 3** | **Authentication & Role-Based Access Control** | ⏳ فاز بعدی | ورود، ثبت‌نام و مدیریت دسترسی‌ها بر پایه نشست‌های ایمن |
| **Phase 4** | **Customer Storefront Experience** | ⏳ در نوبت | صفحه اصلی، کاتالوگ، جزئیات محصول، فیلترها، جستجوی پیشرفته و کارت‌های ۳بعدی |
| **Phase 5** | **Admin Dashboard** | ⏳ در نوبت | پنل مدیریت، آمار، مدیریت کالا، برند و دسته‌بندی‌ها با Recharts |
| **Phase 6** | **Inventory Management** | ⏳ در نوبت | سیستم FEFO، مدیریت بچ‌ها (سری ساخت)، هشدارهای انقضا و حرکات انبار |
| **Phase 7** | **E-Commerce & Checkout** | ⏳ در نوبت | سبد خرید، اعتبارسنجی آدرس‌ها، ایجاد سفارش و رهگیری |
| **Phase 8** | **Payments** | ⏳ در نوبت | معماری پرداخت و تأیید تراکنش‌ها |
| **Phase 9** | **Prescription System** | ⏳ در نوبت | ثبت و آپلود نسخه توسط کاربر و کارتابل بررسی و تأیید داروساز |
| **Phase 10** | **Testing, Optimization & Deployment**| ⏳ در نوبت | بررسی امنیت، تست تراکنش‌ها و آماده‌سازی دیپلوی نهایی |

---

## 🔒 پالیسی‌ها و قوانین امنیتی پیاده‌سازی‌شده (Row Level Security - RLS)
- **فعال‌سازی RLS روی تمام ۱۹ جدول:** جدول‌های User, Account, Session, Category, Brand, Product, ProductImage, Inventory, InventoryMovement, Order, OrderItem, Payment, Address, Prescription, Wishlist, Review, Coupon, Notification, ActivityLog همگی با دستور `ENABLE ROW LEVEL SECURITY` قفل شدند.
- **توابع امنیتی:** توابع `is_admin()`, `is_pharmacist()`, `is_staff()` بر اساس توصیه‌های Supabase با ویژگی‌های `SECURITY DEFINER` و تنظیم صریح `search_path = public` ایجاد شدند.
- **دسترسی عمومی ایمن:** کاتالوگ محصولات (`Product`)، تصاویر (`ProductImage`)، برندها (`Brand`) و دسته‌بندی‌های فعال (`Category`) برای نقش‌های عمومی (`anon`, `authenticated`) قابل مشاهده است اما تغییر آن‌ها فقط در انحصار ادمین و کادر مجاز است.
- **محرمانگی اطلاعات بیماران و نسخه‌ها:** جدول‌های `Prescription`, `Address`, `Order`, `Payment`, `Wishlist`, `Notification` منحصراً توسط خودِ کاربر صاحب حساب (`auth.uid() = userId`) یا دکتر داروساز و ادمین قابل دسترسی هستند.
- **حفاظت از انبار و قیمت‌های خرید:** جدول‌های انبارداری `Inventory` و `InventoryMovement` برای کاربران عادی مسدود بوده و فقط در دسترس مدیر انبار، دکتر داروساز و ادمین قرار دارد تا قیمت‌های خرید و موجودی‌های در گردش افشا نشوند.
- **فایل یکپارچه آماده اجرا:** تمام کدهای SQL ساخت تیبل‌ها و پالیسی‌های RLS در فایل **[supabase_schema.sql](file:///c:/Users/lapzoom/Documents/pharmacy-store/supabase_schema.sql)** با حجم ۲۸ کیلوبایت ذخیره شدند.

---

## ⚡ اتصال کامل سایت به دیتابیس (حذف کامل دیتای دمو)
- پیاده‌سازی لایه سرویس در [product-service.ts](file:///c:/Users/lapzoom/Documents/pharmacy-store/src/services/product-service.ts) با متدهای `getFeaturedProducts()`, `getCategories()`, `getPharmacyLiveStats()`.
- تبدیل [app/page.tsx](file:///c:/Users/lapzoom/Documents/pharmacy-store/app/page.tsx) به Server Component پویا جهت اجرای کوئری‌های زنده از Prisma/PostgreSQL.
- ایجاد اندپوینت‌های اختصاصی API:
  - `GET /api/products`: فیلتر، جستجو و دریافت محصولات مستقیماً از PostgreSQL
  - `GET /api/categories`: دریافت دسته‌بندی‌های فعال
  - `GET /api/stats`: گزارش‌گیری بلادرنگ از تعداد کالاها، حجم انبار FEFO و نسخه‌های تأییدشده
- موفقیت ۱۰۰٪ در تست تایپ‌اسکریپت، لینتینگ و بیلد داینامیک Next.js (`npm run build`).
