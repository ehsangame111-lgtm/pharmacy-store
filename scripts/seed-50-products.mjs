import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://bkoeqetfpziuvmgdvmzi.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  { auth: { persistSession: false } }
);

async function main() {
  console.log('--- Starting Seed of 50 Professional Pharmacy Products via Supabase ---');

  const { data: categories, error: catErr } = await supabase.from('Category').select('*');
  if (catErr) throw catErr;

  const { data: brands, error: brErr } = await supabase.from('Brand').select('*');
  if (brErr) throw brErr;

  const brandList = (brands || []).map(b => b.id);
  const firstCatId = categories[0]?.id;

  const vitaminsCat = categories.find(c => c.name.includes('ویتامین'))?.id || firstCatId;
  const skinHairCat = categories.find(c => c.name.includes('پوست'))?.id || firstCatId;
  const sportsCat = categories.find(c => c.name.includes('ورزشی'))?.id || firstCatId;
  const faceWashCat = categories.find(c => c.name.includes('شوینده'))?.id || firstCatId;
  const hydrationCat = categories.find(c => c.name.includes('آبرسان'))?.id || firstCatId;
  const painCat = categories.find(c => c.name.includes('مسکن'))?.id || firstCatId;
  const coldCat = categories.find(c => c.name.includes('سرماخوردگی'))?.id || firstCatId;
  const rxCat = categories.find(c => c.name.includes('نسخه'))?.id || firstCatId;
  const orthoCat = categories.find(c => c.name.includes('ارتوپدی'))?.id || firstCatId;
  const woundCat = categories.find(c => c.name.includes('زخم'))?.id || firstCatId;
  const generalMedsCat = categories.find(c => c.name.includes('داروهای تخصصی'))?.id || firstCatId;

  const sampleProducts = [
    // 1-8: ویتامین‌ها و مواد معدنی
    {
      name: "قرص جوشان ویتامین C ۱۰۰۰ میلی‌گرم یوروویتال",
      price: 135000,
      discountPrice: 119000,
      catId: vitaminsCat,
      desc: "تقویت سیستم ایمنی بدن، آنتی اکسیدان قوی با طعم پرتقال دلپذیر",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کپسول امگا ۳ ۱۰۰۰ میلی‌گرم بدون بو دپاپ",
      price: 320000,
      discountPrice: 285000,
      catId: vitaminsCat,
      desc: "حاوی اسیدهای چرب EPA و DHA، بهبود سلامت قلب و عروق و کاهش کلسترول",
      img: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "شربت مولتی ویتامین کیندر یوروویتال ۲۰۰ میلی‌لیتر",
      price: 260000,
      discountPrice: null,
      catId: vitaminsCat,
      desc: "مکمل رشد و اشتهای کودکان حاوی زینک و کلیه ویتامین‌های گروه B",
      img: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص کلسیم منیزیم زینک + ویتامین D3 ادورا مکس",
      price: 215000,
      discountPrice: 189000,
      catId: vitaminsCat,
      desc: "حفظ سلامت استخوان‌ها و دندان‌ها و پیشگیری از پوکی استخوان",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص ب کمپلکس مگادوز ادورا مکس ۶۰ عددی",
      price: 175000,
      discountPrice: null,
      catId: vitaminsCat,
      desc: "تأمین انرژی پایدار، رفع خستگی مفرط و بهبود متابولیسم سیستم عصبی",
      img: "https://images.unsplash.com/photo-1576075796033-848c2a5f3696?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کپسول ژلاتینی ویتامین D3 ۵۰۰۰۰ واحدی دپاپ",
      price: 95000,
      discountPrice: null,
      catId: vitaminsCat,
      desc: "مصرف ماهانه جهت تقویت ایمنی و جبران کمبود شدید ویتامین دی در بدن",
      img: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص آهن ففول اینترنشنال ۳۰ عددی با اسید فولیک",
      price: 245000,
      discountPrice: 219000,
      catId: vitaminsCat,
      desc: "پیشگیری و درمان کم‌خونی ناشی از فقر آهن با جذب گوارشی عالی",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "سافت ژل کوآنزیم Q10 ۱۰۰ میلی‌گرم یوروویتال",
      price: 490000,
      discountPrice: 440000,
      catId: vitaminsCat,
      desc: "افزایش انرژی سلولی، سلامت عضله قلب و آنتی‌اکسیدان قوی ضد پیری",
      img: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=600&auto=format&fit=crop&q=80"
    },

    // 9-16: مکمل‌های پوست، مو و ناخن
    {
      name: "کپسول زینک پلاس ۱۰ میلی‌گرم یوروویتال ۶۰ عددی",
      price: 198000,
      discountPrice: 175000,
      catId: skinHairCat,
      desc: "تقویت فوق‌العاده ریشه مو، جلوگیری از ریزش و استحکام ناخن‌های شکننده",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص هیرویت هلث اید ۳۰ عددی اصل",
      price: 420000,
      discountPrice: 385000,
      catId: skinHairCat,
      desc: "حاوی اسیدهای آمینه ضروری، ویتامین‌های گروه ب و املاح برای رویش مجدد مو",
      img: "https://images.unsplash.com/photo-1576075796033-848c2a5f3696?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "پودر کلاژن بیوتی گلد کلاژن ۳۰ ساشه‌ای",
      price: 890000,
      discountPrice: 790000,
      catId: skinHairCat,
      desc: "جوانسازی عمیق پوست، رفع خطوط ریز و افزایش الاستیسیته و رطوبت پوست",
      img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کپسول بیوتین ۵۰۰۰ میکروگرم فورت دپاپ",
      price: 165000,
      discountPrice: null,
      catId: skinHairCat,
      desc: "دوز بالای ویتامین B7 برای ضخیم شدن تارهای نازک مو و شفافیت پوست",
      img: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "سرم ضد ریزش و محرک رشد مو سینره ۱۰۰ میلی‌لیتر",
      price: 295000,
      discountPrice: 260000,
      catId: skinHairCat,
      desc: "مهارکننده آنزیم 5 آلفا ردوکتاز و تسریع گردش خون در فولیکول‌های مو",
      img: "https://images.unsplash.com/photo-1608248597359-59754f9a3f95?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کپسول پیگمانورم و روشن‌کننده پوست بایو اسکین",
      price: 540000,
      discountPrice: 480000,
      catId: skinHairCat,
      desc: "کاهش ملاسما و لک‌های ناشی از آفتاب و پیری پوست حاوی گلوتاتیون",
      img: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "روغن آرگان خالص مراکشی بایو اسکین ۵۰ میلی‌لیتر",
      price: 360000,
      discountPrice: null,
      catId: skinHairCat,
      desc: "تغذیه ساقه مو، رفع موخوره و لطافت بخش پوست خشک دست و صورت",
      img: "https://images.unsplash.com/photo-1608248597359-59754f9a3f95?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص آنتی اکسیدان سلنیوم پلاس زینک یوروویتال",
      price: 185000,
      discountPrice: 165000,
      catId: skinHairCat,
      desc: "حفاظت از سلول‌های پوست در برابر رادیکال‌های آزاد و بهبود عملکرد تیروئید",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },

    // 17-23: مراقبت، آبرسان و شوینده صورت
    {
      name: "سرم آبرسان عمیق هیالورونیک اسید بیزانس ۳۰ میلی‌لیتر",
      price: 385000,
      discountPrice: 345000,
      catId: hydrationCat,
      desc: "نفوذ به لایه‌های عمقی اپیدرم، رفع خشکی و ایجاد شادابی طولانی‌مدت",
      img: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "ژل شستشوی صورت ضد آکنه پوست چرب سینره",
      price: 178000,
      discountPrice: 155000,
      catId: faceWashCat,
      desc: "کنترل چربی پوست، پاکسازی عمقی منافذ باز و جلوگیری از جوش‌های سرسیاه",
      img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کرم مرطوب‌کننده کاسه‌ای حاوی اوره ۱۰٪ بایو اسکین",
      price: 210000,
      discountPrice: null,
      catId: hydrationCat,
      desc: "درمان خشکی شدید پوست، اگزمای دست و پا و زبری آرنج و زانو",
      img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "میسلار واتر پاک‌کننده آرایش چشم و صورت بیزانس",
      price: 195000,
      discountPrice: 170000,
      catId: faceWashCat,
      desc: "پاکسازی سریع مواد آرایشی ضد آب بدون ایجاد سوزش و قرمزی چشم",
      img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کرم ضد آفتاب فاقد چربی SPF50 رنگی بیزانس",
      price: 395000,
      discountPrice: 350000,
      catId: hydrationCat,
      desc: "پوشش‌دهی ۱۲ ساعته، مات‌کننده کرم پودری و محافظت دوگانه UVA و UVB",
      img: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "سرم ویتامین C ۲۰٪ روشن‌کننده قوی سینره",
      price: 340000,
      discountPrice: 299000,
      catId: hydrationCat,
      desc: "کاهش لک‌های تیره، تحریک ساخت کلاژن و شفافیت چشمگیر پوست صورت",
      img: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کرم دور چشم سه‌کاره ضد چروک و تیرگی سینره",
      price: 280000,
      discountPrice: null,
      catId: hydrationCat,
      desc: "رفع پف، تیرگی و خطوط پنجه کلاغی دور چشم با کمپلکس پپتیدی",
      img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80"
    },

    // 24-30: مکمل‌های ورزشی و مدیریت وزن
    {
      name: "پودر پروتئین وی ۱۰۰٪ ایزوله ادورا مکس ۲۰۰۰ گرمی",
      price: 1950000,
      discountPrice: 1790000,
      catId: sportsCat,
      desc: "حاوی ۲۴ گرم پروتئین خالص در هر اسکوپ جهت ریکاوری و رشد عضلات",
      img: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "پودر کراتین مونوهیدرات میکرونایزد ادورا مکس ۳۰۰ گرمی",
      price: 520000,
      discountPrice: 460000,
      catId: sportsCat,
      desc: "افزایش قدرت و توان انفجاری در تمرینات سنگین و حجم عضلانی خشک",
      img: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کپسول ال کارنیتین ۱۰۰۰ میلی‌گرم یوروویتال ۶۰ عددی",
      price: 310000,
      discountPrice: 275000,
      catId: sportsCat,
      desc: "تسریع چربی‌سوزی در طول تمرین، افزایش استقامت و تبدیل چربی به انرژی",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص آمینو اسید بی سی ای ای (BCAA) ۲:۱:۱ ادورا مکس",
      price: 460000,
      discountPrice: 410000,
      catId: sportsCat,
      desc: "پیشگیری از کاتابولیسم و تحلیل عضلانی پس از تمرینات فشرده ورزشی",
      img: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "پودر گلوتامین پیور ادورا مکس ۳۰۰ گرمی بدون طعم",
      price: 480000,
      discountPrice: null,
      catId: sportsCat,
      desc: "تقویت سیستم ایمنی ورزشکاران و بازسازی سریع فیبرهای آسیب‌دیده عضلانی",
      img: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کپسول هیدروکسی کات ترموژنیک چربی‌سوز ادورا مکس",
      price: 630000,
      discountPrice: 560000,
      catId: sportsCat,
      desc: "افزایش متابولیسم پایه، سرکوب اشتهای کاذب و کاهش وزن هدفمند",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص جوشان انرژی‌زا کافئین و تائورین یوروویتال",
      price: 155000,
      discountPrice: null,
      catId: sportsCat,
      desc: "افزایش تمرکز ذهنی و انرژی بدون ایجاد افت ناگهانی قند خون",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },

    // 31-38: مسکن‌ها، سرماخوردگی و داروهای عمومی
    {
      name: "قرص ناپروکسن ۵۰۰ میلی‌گرم اکسیژن فارما ۳۰ عددی",
      price: 85000,
      discountPrice: null,
      catId: painCat,
      desc: "ضد التهاب غیر استروئیدی قوی جهت تسکین دردهای مفصلی و سردرد",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کپسول کلوفناک ژل ایبوپروفن ۴۰۰ میلی‌گرم دپاپ",
      price: 78000,
      discountPrice: null,
      catId: painCat,
      desc: "جذب سریع تسکین‌بخش دردهای حاد دندان، میگرن و گرفتگی‌های عضلانی",
      img: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص استامینوفن کدوئین دار ۳۰۰/۲۰ دپاپ",
      price: 65000,
      discountPrice: null,
      catId: painCat,
      desc: "تسکین دردهای متوسط تا شدید تحت نظارت داروساز و ثبت نسخه",
      requiresPrescription: true,
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "اسپری بینی دکونژستانت نازوفرین ۰.۰۵٪",
      price: 92000,
      discountPrice: null,
      catId: coldCat,
      desc: "رفع سریع احتقان و گرفتگی بینی در سرماخوردگی و حساسیت‌های فصلی",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص آنتی هیستامین نئوتادین ۵ میلی‌گرم (دس لوراتادین)",
      price: 110000,
      discountPrice: null,
      catId: coldCat,
      desc: "ضد حساسیت قوی نسل جدید بدون خواب‌آلودگی جهت آبریزش و کهیر",
      img: "https://images.unsplash.com/photo-1576075796033-848c2a5f3696?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "شربت ضد سرفه گیاهی پروسپن ۱۰۰ میلی‌لیتر آلمانی",
      price: 235000,
      discountPrice: 205000,
      catId: coldCat,
      desc: "خلط‌آور و ضد اسپاسم مجاری تنفسی حاوی عصاره پیچک، مناسب کودکان و بزرگسالان",
      img: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "کپسول پروبیوتیک فمی لاکت زیست تخمیر ۳۰ عددی",
      price: 210000,
      discountPrice: 185000,
      catId: generalMedsCat,
      desc: "تنظیم فلور روده، رفع نفخ و سندرم روده تحریک‌پذیر و تقویت ایمنی",
      img: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص پنتوپرازول ۴۰ میلی‌گرم انتریک کوتد دپاپ",
      price: 98000,
      discountPrice: null,
      catId: generalMedsCat,
      desc: "مهارکننده پمپ پروتون جهت درمان سوزش معده و رفلاکس اسید گوارشی",
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },

    // 39-44: داروهای دیابت و تخصصی
    {
      name: "دستگاه تست قند خون آکیوچک اینستنت به همراه ۵۰ نوار",
      price: 890000,
      discountPrice: 799000,
      catId: generalMedsCat,
      desc: "دقت ۹۹٪ با تاییدیه استاندارد جهانی، اعلام نتیجه در ۴ ثانیه و بدون نیاز به کدگذاری",
      img: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "نوار تست قند خون آکیوچک اینستنت بسته ۵۰ عددی",
      price: 360000,
      discountPrice: 320000,
      catId: generalMedsCat,
      desc: "نوار با فناوری مکش سریع خون جهت اندازه‌گیری دقیق و آسان قند خون",
      img: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص متفورمین ۵۰۰ میلی‌گرم هگزال ۱۰۰ عددی",
      price: 115000,
      discountPrice: null,
      catId: rxCat,
      desc: "کنترل قند خون در دیابت نوع ۲ با تایید نسخه و دستور پزشک معالج",
      requiresPrescription: true,
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "سوزن انسولین گیج ۳۱ طول ۴ میلی‌متر بی‌دی بسته ۱۰۰ تایی",
      price: 240000,
      discountPrice: null,
      catId: generalMedsCat,
      desc: "فناوری ۵ برشه پن تراش جهت تزریق کاملاً بدون درد و ملایم انسولین",
      img: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص آتورواستاتین ۲۰ میلی‌گرم دپاپ ۳۰ عددی",
      price: 120000,
      discountPrice: null,
      catId: rxCat,
      desc: "کاهنده چربی خون و پیشگیری از حوادث قلبی عروقی با تجویز پزشک",
      requiresPrescription: true,
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "قرص لوزارتان پتاسیم ۵۰ میلی‌گرم دپاپ ۳۰ عددی",
      price: 95000,
      discountPrice: null,
      catId: rxCat,
      desc: "کنترل فشار خون بالا و محافظت از کلیه در افراد دیابتی",
      requiresPrescription: true,
      img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
    },

    // 45-50: تجهیزات ارتوپدی، زخم و بهداشت دهان
    {
      name: "پد سه انگشتی ژله‌ای فاصله‌انداز انگشت پا اوتسی",
      price: 185000,
      discountPrice: 159000,
      catId: orthoCat,
      desc: "اصلاح انحراف هالوکس والگوس و جلوگیری از سایش انگشتان پا در کفش",
      img: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "مچ‌بند آتل‌دار دست با پارچه تنفسی ضد تعریق اوتسی",
      price: 245000,
      discountPrice: null,
      catId: orthoCat,
      desc: "تثبیت مچ دست در سندروم کانال کارپال و آسیب‌های ورزشی تاندون",
      img: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "اسپری ضدعفونی‌کننده زخم سیلوسپت ۱۰۰ میلی‌لیتر کیتوتک",
      price: 138000,
      discountPrice: 119000,
      catId: woundCat,
      desc: "بدون الکل، بر پایه نانو نقره با اثر ضد میکروبی سریع و بدون سوزش زخم",
      img: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "خمیر دندان تخصصی دندان‌های حساس سنسوداین ۷۵ میلی‌لیتر",
      price: 285000,
      discountPrice: 249000,
      catId: generalMedsCat,
      desc: "تسکین سریع درد ناشی از سرما و گرما و تقویت مینای آسیب‌دیده دندان",
      img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "دهان‌شویه کلرهگزیدین ۰.۲٪ بدون الکل ۲۰۰ میلی‌لیتر",
      price: 95000,
      discountPrice: null,
      catId: generalMedsCat,
      desc: "کنترل پلاک و عفونت‌های لثه پس از جراحی‌های دندانپزشکی و جرم‌گیری",
      img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80"
    },
    {
      name: "فشارسنج دیجیتالی بازویی سخنگو گلامور مدل TMB-1112",
      price: 1450000,
      discountPrice: 1290000,
      catId: orthoCat,
      desc: "اعلام صوتی فارسی نتایج، کاف فنری بزرگ و تشخیص آریتمی قلبی با گارانتی ۵ ساله",
      img: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=600&auto=format&fit=crop&q=80"
    }
  ];

  console.log(`Inserting ${sampleProducts.length} products...`);
  let inserted = 0;

  for (let i = 0; i < sampleProducts.length; i++) {
    const item = sampleProducts[i];
    const productId = crypto.randomUUID();
    const slug = item.name
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36) + '-' + i;
    const sku = `AZ-50${String(i + 1).padStart(3, '0')}`;
    const randomBrand = brandList.length > 0 ? brandList[i % brandList.length] : null;

    // 1. Insert Product
    const { error: pErr } = await supabase.from('Product').insert({
      id: productId,
      name: item.name,
      slug,
      sku,
      description: item.desc,
      price: item.price,
      costPrice: Math.round(item.price * 0.75),
      discountPrice: item.discountPrice,
      categoryId: item.catId,
      brandId: randomBrand,
      status: 'PUBLISHED',
      isFeatured: true,
      requiresPrescription: Boolean(item.requiresPrescription),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    if (pErr) {
      console.error(`Error inserting ${item.name}:`, pErr.message);
      continue;
    }

    // 2. Insert Image
    await supabase.from('ProductImage').insert({
      id: crypto.randomUUID(),
      productId,
      imageUrl: item.img,
      isPrimary: true,
      sortOrder: 0
    });

    // 3. Insert Inventory
    await supabase.from('Inventory').insert({
      id: crypto.randomUUID(),
      productId,
      batchNumber: `BTH-2026-N${String(i + 1).padStart(3, '0')}`,
      quantity: 30 + (i * 4) % 90,
      expiryDate: new Date('2028-06-15T00:00:00Z').toISOString(),
      purchasePrice: Math.round(item.price * 0.75),
      warehouseLocation: `قفسه انبار مرکزی B-${(i % 6) + 1}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    inserted++;
  }

  console.log(`Successfully inserted ${inserted} products via Supabase!`);
}

main().catch(console.error);
