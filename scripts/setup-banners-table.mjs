import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://bkoeqetfpziuvmgdvmzi.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  { auth: { persistSession: false } }
);

async function main() {
  console.log('--- Setting up Banner table in PostgreSQL ---');

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS public."Banner" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title TEXT NOT NULL,
      subtitle TEXT,
      badge TEXT DEFAULT 'ویژه این ماه',
      "tagText" TEXT DEFAULT 'سلامت شما اولویت ماست',
      "buttonText" TEXT NOT NULL DEFAULT 'همین حالا خرید کنید',
      "buttonLink" TEXT NOT NULL DEFAULT '/category/all',
      "imageUrl" TEXT,
      "isActive" BOOLEAN NOT NULL DEFAULT true,
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await prisma.$executeRawUnsafe(`
    GRANT ALL ON TABLE public."Banner" TO postgres, anon, authenticated, service_role, supabase_admin;
  `);

  // Insert initial default slides matching the user's design
  const initialBanners = [
    {
      title: 'داروهای با کیفیت برای زندگی سالم‌تر',
      subtitle: 'تخفیف ویژه تا ۱۰٪ در تمام محصولات منتخب',
      badge: 'ویژه این ماه',
      tagText: 'سلامت شما اولویت ماست',
      buttonText: 'همین حالا خرید کنید',
      buttonLink: '/category/all',
      imageUrl: '/banners/ad-vitamins.png',
      isActive: true,
      sortOrder: 1,
    },
    {
      title: 'مکمل‌های تخصصی ورزشی و چربی‌سوز',
      subtitle: 'تضمین ۱۰۰٪ اصالت و استعلام از سامانه تی‌تک',
      badge: 'پیشنهاد ویژه',
      tagText: 'ارسال اکسپرس در تهران',
      buttonText: 'مشاهده مکمل‌ها',
      buttonLink: '/category/sports',
      imageUrl: '/banners/ad-vitamins.png',
      isActive: true,
      sortOrder: 2,
    },
    {
      title: 'ویتامین‌ها و تقویت‌کننده‌های سیستم ایمنی',
      subtitle: 'مشاوره دارویی رایگان با داروسازان مجرب',
      badge: 'پرفروش‌ترین‌های هفته',
      tagText: 'داروخانه آنلاین معتبر',
      buttonText: 'خرید ویتامین‌ها',
      buttonLink: '/category/all',
      imageUrl: '/banners/ad-vitamins.png',
      isActive: true,
      sortOrder: 3,
    },
  ];

  await prisma.$executeRawUnsafe(`DELETE FROM public."Banner" WHERE true;`);

  for (const b of initialBanners) {
    await prisma.$executeRawUnsafe(`
      INSERT INTO public."Banner" (title, subtitle, badge, "tagText", "buttonText", "buttonLink", "imageUrl", "isActive", "sortOrder")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT DO NOTHING;
    `, b.title, b.subtitle, b.badge, b.tagText, b.buttonText, b.buttonLink, b.imageUrl, b.isActive, b.sortOrder);
  }

  console.log('Banner table created and seeded. Verifying via Supabase client...');
  const { data, error } = await supabase.from('Banner').select('*').order('sortOrder', { ascending: true });
  if (error) {
    console.error('Supabase query error:', error);
  } else {
    console.log(`Successfully verified ${data?.length || 0} banners in database:`, data);
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error('Error running setup-banners-table:', err);
  process.exit(1);
});
