import { PrismaClient, Role, ProductStatus, MovementType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting AZ Drug Store database seed...");

  // 1. Clean up existing records (in reverse relation order)
  await prisma.activityLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.address.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.inventoryMovement.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.coupon.deleteMany();

  console.log("✨ Cleaned existing database records.");

  // 2. Seed Users
  const hashedPassword = await bcrypt.hash("Password@123", 10);

  const admin = await prisma.user.create({
    data: {
      firstName: "مدیر",
      lastName: "سیستم",
      email: "admin@azdrugstore.com",
      password: hashedPassword,
      phone: "+93790123456",
      role: Role.ADMIN,
      isActive: true,
    },
  });

  const pharmacist = await prisma.user.create({
    data: {
      firstName: "دکتر احمد",
      lastName: "ذکی",
      email: "pharmacist@azdrugstore.com",
      password: hashedPassword,
      phone: "+93790654321",
      role: Role.PHARMACIST,
      isActive: true,
    },
  });

  const inventoryManager = await prisma.user.create({
    data: {
      firstName: "کریم",
      lastName: "انباردار",
      email: "inventory@azdrugstore.com",
      password: hashedPassword,
      phone: "+93790777888",
      role: Role.INVENTORY_MANAGER,
      isActive: true,
    },
  });

  const customer = await prisma.user.create({
    data: {
      firstName: "علی",
      lastName: "رحمانی",
      email: "customer@azdrugstore.com",
      password: hashedPassword,
      phone: "+989121234567",
      role: Role.CUSTOMER,
      isActive: true,
      addresses: {
        create: {
          fullName: "علی رحمانی",
          phone: "+989121234567",
          country: "ایران",
          city: "تهران",
          address: "خیابان ولیعصر، بالاتر از میدان ونک، برج نگین، طبقه ۴",
          postalCode: "1969713111",
          isDefault: true,
        },
      },
    },
  });

  console.log("👤 Created initial roles and users:", admin.email, pharmacist.email, inventoryManager.email, customer.email);

  // 3. Seed Brands
  const brandsData = [
    { name: "یوروویتال (Eurho Vital)", slug: "eurho-vital", description: "برند معتبر آلمانی در زمینه مکمل‌های تخصصی و ویتامین‌ها" },
    { name: "سینره (Cinere)", slug: "cinere", description: "تولیدکننده فرآورده‌های مراقبت پوست و مو بر پایه عصاره‌های گیاهی" },
    { name: "بیزانس (Byzance)", slug: "byzance", description: "محصولات تخصصی درماتولوژی، ضد لک و کرم‌های ضد آفتاب" },
    { name: "بایو اسکین (Bio Skin)", slug: "bio-skin", description: "محصولات درمانی و صابون‌های شفاف‌کننده پوست" },
    { name: "اوتسی (Otsie)", slug: "otsie", description: "تولیدکننده تخصصی وسایل ارتوپدی و مراقبت پا و انگشتان" },
    { name: "ادورا مکس (Edora Max)", slug: "edora-max", description: "عطرهای باکیفیت و اسانس‌های ماندگار اورجینال" },
    { name: "دپاپ (Depap)", slug: "depap", description: "اسپری‌ها و لوسیون‌های تخصصی تقویت و ترمیم مو" },
  ];

  const brands = await Promise.all(
    brandsData.map((b) =>
      prisma.brand.create({
        data: b,
      })
    )
  );
  const brandMap = new Map(brands.map((b) => [b.slug, b.id]));

  console.log(`🏷️ Created ${brands.length} medical and healthcare brands.`);

  // 4. Seed Categories (Hierarchical parent & children)
  const catSupplements = await prisma.category.create({
    data: {
      name: "مکمل‌های رژیمی و غذایی",
      slug: "dietary-supplements",
      description: "انواع مکمل‌های ویتامینی، پوست، مو و انرژی‌بخش",
      children: {
        create: [
          { name: "ویتامین و مواد معدنی", slug: "vitamins-minerals" },
          { name: "مکمل‌های پوست، مو و ناخن", slug: "skin-hair-supplements" },
          { name: "مکمل‌های ورزشی و چربی‌سوز", slug: "sports-supplements" },
        ],
      },
    },
    include: { children: true },
  });

  const catSkinHair = await prisma.category.create({
    data: {
      name: "مراقبت پوست و مو",
      slug: "skin-and-hair-care",
      description: "محصولات مراقبت فردی، آبرسان‌ها، شوینده‌ها و ضد آفتاب",
      children: {
        create: [
          { name: "آبرسان و مرطوب‌کننده", slug: "moisturizers" },
          { name: "شوینده و پاک‌کننده صورت", slug: "face-cleansers" },
          { name: "مراقبت و تقویت مو", slug: "hair-care" },
        ],
      },
    },
    include: { children: true },
  });

  const catMedicines = await prisma.category.create({
    data: {
      name: "داروهای تخصصی و عمومی",
      slug: "medicines",
      description: "داروهای مسکن، عمومی و نسخه‌ای با نظارت مستقیم دکتر داروساز",
      children: {
        create: [
          { name: "مسکن و ضد درد", slug: "pain-relief" },
          { name: "سرماخوردگی و حساسیت", slug: "cold-and-flu" },
          { name: "داروهای نیازمند نسخه پزشک", slug: "prescription-medicines" },
        ],
      },
    },
    include: { children: true },
  });

  const catOrthopedics = await prisma.category.create({
    data: {
      name: "تجهیزات پزشکی و ارتوپدی",
      slug: "medical-equipment",
      description: "تجهیزات خانگی ارتوپدی، اندازه‌گیری و پدهای درمانی",
      children: {
        create: [
          { name: "پدها و ابزار کمکی ارتوپدی", slug: "orthopedic-aids" },
          { name: "درمان و ضدعفونی زخم", slug: "wound-care" },
        ],
      },
    },
    include: { children: true },
  });

  console.log("📂 Created nested categories hierarchy.");

  // Map subcategories
  const subCats = [
    ...catSupplements.children,
    ...catSkinHair.children,
    ...catMedicines.children,
    ...catOrthopedics.children,
  ];
  const catMap = new Map(subCats.map((c) => [c.slug, c.id]));

  // 5. Seed Real Products (From Ramin24 Catalog with Toman / Rial pricing)
  const productsData = [
    {
      name: "کپسول پیگمادرم یوروویتال - ۳۰ عددی",
      slug: "eurhovital-pigmaderrm-capsules-30",
      sku: "EV-PGM-30",
      description: "کپسول پیگمادرم یوروویتال با فرمولاسیون حاوی گلوتاتیون، ویتامین C و آلفا لیپوئیک اسید، مکملی تخصصی برای روشن‌سازی، کاهش لک‌های پوستی و افزایش شفافیت چهره است.",
      dosageInstructions: "روزانه یک عدد کپسول همراه با آب کافی بعد از غذا مصرف شود.",
      storageConditions: "در دمای زیر ۲۵ درجه سانتی‌گراد و دور از تابش مستقیم آفتاب نگهداری شود.",
      price: 485000,
      costPrice: 380000,
      discountPrice: 420000,
      brandSlug: "eurho-vital",
      catSlug: "skin-hair-supplements",
      requiresPrescription: false,
      isFeatured: true,
      batchNumber: "BTH-2026-A1",
      quantity: 45,
      expiryDate: new Date("2028-06-30"),
      imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "سرم آبرسان عمیق هیالورونیک اسید بیزانس - ۳۰ میل",
      slug: "byzance-deep-hydrating-serum-30ml",
      sku: "BYZ-HYD-30",
      description: "خرید سرم آبرسان هیالورونیک اسید بیزانس ۳۰ میل با اکتوئین و رزوراترول، بافت سبک و کمک به حفظ رطوبت پوست چرب و مختلط بدون ایجاد جوش.",
      dosageInstructions: "صبح و شب چند قطره روی پوست تمیز صورت پخش نمایید.",
      storageConditions: "در جای خشک و خنک نگهداری شود.",
      price: 320000,
      costPrice: 240000,
      discountPrice: null,
      brandSlug: "byzance",
      catSlug: "moisturizers",
      requiresPrescription: false,
      isFeatured: true,
      batchNumber: "BTH-2026-B4",
      quantity: 30,
      expiryDate: new Date("2027-12-31"),
      imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "ویال خوراکی ال کارنیتین ۳۰۰۰ میلی گرم یوروویتال - ۶ عدد",
      slug: "eurhovital-l-carnitine-3000mg-vials-6",
      sku: "EV-LCARN-6",
      description: "ویال خوراکی ال کارنیتین ۳۰۰۰ یوروویتال جهت افزایش انرژی عضلانی، بهبود متابولیسم چربی‌ها و ارتقای عملکرد ورزشی ورزشکاران.",
      dosageInstructions: "روزانه یک ویال به تنهایی یا محلول در آب قبل از تمرین مصرف شود.",
      storageConditions: "در دمای اتاق و دور از دسترس اطفال قرار گیرد.",
      price: 290000,
      costPrice: 210000,
      discountPrice: 260000,
      brandSlug: "eurho-vital",
      catSlug: "sports-supplements",
      requiresPrescription: false,
      isFeatured: true,
      batchNumber: "BTH-2026-C2",
      quantity: 60,
      expiryDate: new Date("2027-09-30"),
      imageUrl: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "کپسول ایوینینگ پرایم رز اویل یوروویتال - ۳۰ عددی",
      slug: "eurhovital-evening-primrose-oil-30",
      sku: "EV-EPO-30",
      description: "کپسول ایوینینگ پرایم رز اویل یوروویتال (روغن گل مغربی) برای کاهش علائم سندرم پیش از قاعدگی (PMS)، تسکین گرگرفتگی یائسگی و سلامت پوست.",
      dosageInstructions: "روزانه یک تا دو کپسول همراه وعده اصلی غذا.",
      storageConditions: "در جای خشک و خنک، دمای زیر ۲۵ درجه.",
      price: 380000,
      costPrice: 290000,
      discountPrice: 345000,
      brandSlug: "eurho-vital",
      catSlug: "vitamins-minerals",
      requiresPrescription: false,
      isFeatured: false,
      batchNumber: "BTH-2026-D1",
      quantity: 25,
      expiryDate: new Date("2028-02-28"),
      imageUrl: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "ساشه ویتامین ب ۱۲ دایرکت یوروویتال - ۳۰ عددی",
      slug: "eurhovital-vitamin-b12-direct-30",
      sku: "EV-B12-30",
      description: "ساشه ویتامین ب ۱۲ دایرکت یوروویتال، مکملی برای کمک به تأمین ویتامین B12، کاهش خستگی، تقویت سیستم عصبی و کمک به خون‌سازی طبیعی بدون نیاز به آب.",
      dosageInstructions: "روزانه محتوای یک ساشه مستقیماً روی زبان ریخته شود.",
      storageConditions: "در دمای زیر ۲۵ درجه نگهداری شود.",
      price: 195000,
      costPrice: 150000,
      discountPrice: null,
      brandSlug: "eurho-vital",
      catSlug: "vitamins-minerals",
      requiresPrescription: false,
      isFeatured: false,
      batchNumber: "BTH-2026-E5",
      quantity: 40,
      expiryDate: new Date("2028-10-15"),
      imageUrl: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "لوسیون پاک کننده پوست سینره - ۱۵۰ میل",
      slug: "cinere-cleansing-lotion-150ml",
      sku: "CNR-CLN-150",
      description: "لوسیون پاک‌کننده پوست سینره؛ پاکسازی ملایم و موثر آلودگی و آرایش بدون نیاز به آبکشی با حفظ رطوبت و لطافت طبیعی پوست‌های حساس.",
      dosageInstructions: "با یک پد پنبه‌ای لوسیون را روی پوست بمالید.",
      storageConditions: "دور از تابش مستقیم آفتاب نگهداری شود.",
      price: 145000,
      costPrice: 105000,
      discountPrice: 128000,
      brandSlug: "cinere",
      catSlug: "face-cleansers",
      requiresPrescription: false,
      isFeatured: false,
      batchNumber: "BTH-2026-F1",
      quantity: 50,
      expiryDate: new Date("2027-11-20"),
      imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "اسپری دوفاز مو حرفه‌ای حاوی روغن آرگان و کراتین دپاپ - ۳۰۰ میل",
      slug: "depap-argan-keratin-hair-spray-300ml",
      sku: "DPP-ARG-300",
      description: "اسپری دوفاز حرفه‌ای دپاپ حاوی روغن آرگان خالص و کراتین؛ ترمیم‌کننده، گره‌بازکن و محافظت‌کننده در برابر حرارت سشوار بدون نیاز به آبکشی.",
      dosageInstructions: "قبل از مصرف تکان داده و روی ساقه موهای نم‌دار اسپری کنید.",
      storageConditions: "در دمای اتاق نگهداری شود.",
      price: 210000,
      costPrice: 160000,
      discountPrice: null,
      brandSlug: "depap",
      catSlug: "hair-care",
      requiresPrescription: false,
      isFeatured: false,
      batchNumber: "BTH-2026-G3",
      quantity: 35,
      expiryDate: new Date("2028-04-10"),
      imageUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "صابون روشن کننده شیرین بیان مناسب انواع پوست بایو اسکین - ۱۰۰ گرم",
      slug: "bioskin-licorice-brightening-soap-100g",
      sku: "BSK-LCR-100",
      description: "خرید صابون روشن‌کننده شیرین‌بیان بیواسکین امگا لایت ۱۰۰ گرم؛ حاوی عصاره شیرین‌بیان و آربوتین طبیعی جهت رفع لکه‌های پوستی و یکدست‌کردن رنگ چهره.",
      dosageInstructions: "روزانه یک تا دو بار کف صابون را روی پوست ماساژ داده و سپس آبکشی کنید.",
      storageConditions: "در جای خشک پس از مصرف قرار دهید.",
      price: 85000,
      costPrice: 58000,
      discountPrice: 74000,
      brandSlug: "bio-skin",
      catSlug: "face-cleansers",
      requiresPrescription: false,
      isFeatured: false,
      batchNumber: "BTH-2026-H2",
      quantity: 80,
      expiryDate: new Date("2028-01-15"),
      imageUrl: "https://images.unsplash.com/photo-1607006314181-4e782a2251a3?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "پد فاصله دهنده سه انگشتی اوتسی مدل TF04",
      slug: "otsie-three-toe-separator-pad-tf04",
      sku: "OTS-PAD-04",
      description: "پد فاصله‌دهنده سه‌انگشتی اوتسی TF04 با طراحی سه‌حلقه‌ای ژله‌ای برای جدا نگه‌داشتن انگشتان مجاور، کاهش سایش و درد هنگام پوشیدن کفش.",
      dosageInstructions: "انگشتان پا را درون حلقه‌ها قرار دهید.",
      storageConditions: "با آب ولرم و صابون قابل شستشو است.",
      price: 95000,
      costPrice: 65000,
      discountPrice: null,
      brandSlug: "otsie",
      catSlug: "orthopedic-aids",
      requiresPrescription: false,
      isFeatured: false,
      batchNumber: "BTH-2026-I9",
      quantity: 50,
      expiryDate: new Date("2030-12-31"),
      imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "کپسول تخصصی سلکوکسیب ۲۰۰ میلی‌گرم (فقط با نسخه پزشک)",
      slug: "celecoxib-200mg-capsules-prescription-only",
      sku: "RX-CEL-200",
      description: "داروی ضدالتهاب غیراستروئیدی برای کاهش دردهای مفاصل و آرتریت. عرضه این دارو فقط و فقط با ثبت و تأیید نسخه معتبر پزشک توسط دکتر داروساز صورت می‌گیرد.",
      dosageInstructions: "دقیقاً مطابق دستور پزشک و توصیه دکتر داروساز مصرف شود.",
      storageConditions: "در دمای ۱۵ تا ۳۰ درجه و دور از رطوبت.",
      price: 65000,
      costPrice: 42000,
      discountPrice: null,
      brandSlug: null,
      catSlug: "prescription-medicines",
      requiresPrescription: true,
      isFeatured: true,
      batchNumber: "RX-BTH-2026-01",
      quantity: 100,
      expiryDate: new Date("2027-08-31"),
      imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80",
    },
  ];

  for (const item of productsData) {
    const brandId = item.brandSlug ? brandMap.get(item.brandSlug) : null;
    const categoryId = catMap.get(item.catSlug) || catSupplements.id;

    const product = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        sku: item.sku,
        description: item.description,
        dosageInstructions: item.dosageInstructions,
        storageConditions: item.storageConditions,
        price: item.price,
        costPrice: item.costPrice,
        discountPrice: item.discountPrice,
        brandId,
        categoryId,
        requiresPrescription: item.requiresPrescription,
        status: ProductStatus.PUBLISHED,
        isFeatured: item.isFeatured,
        images: {
          create: {
            imageUrl: item.imageUrl,
            isPrimary: true,
            sortOrder: 0,
          },
        },
        inventory: {
          create: {
            batchNumber: item.batchNumber,
            quantity: item.quantity,
            expiryDate: item.expiryDate,
            purchasePrice: item.costPrice,
            warehouseLocation: "قفسه اصلی A-102",
            movements: {
              create: {
                type: MovementType.PURCHASE,
                quantity: item.quantity,
                reason: "موجودی اولیه انبار بر اساس فاکتور خرید رسمی",
                userId: admin.id,
              },
            },
          },
        },
      },
    });

    console.log(`📦 Seeded product: ${product.name} (Batch: ${item.batchNumber})`);
  }

  // 6. Seed Coupons
  await prisma.coupon.create({
    data: {
      code: "AZHEALTH10",
      discountPercent: 10,
      maxDiscount: 100000,
      minOrderAmount: 500000,
      validFrom: new Date("2026-01-01"),
      validUntil: new Date("2027-12-31"),
      isActive: true,
    },
  });

  console.log("🎟️ Seeded promotional coupons.");
  console.log("✅ AZ Drug Store database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
