import { supabaseAdmin } from "@/lib/supabase";

export interface FormattedProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  dosageInstructions?: string | null;
  storageConditions?: string | null;
  price: number; // in Toman
  discountPrice: number | null; // in Toman
  requiresPrescription: boolean;
  categoryId?: string;
  category: string;
  brand: string | null;
  badge: string;
  inStock: boolean;
  stock: number;
  batchNumber: string;
  expiry: string;
  imageUrl: string;
  rating: number;
}

export async function getFeaturedProducts(): Promise<FormattedProduct[]> {
  try {
    const { data: products, error } = await supabaseAdmin
      .from("Product")
      .select(`
        *,
        category:Category(name),
        brand:Brand(name),
        images:ProductImage(imageUrl, isPrimary),
        inventory:Inventory(batchNumber, quantity, expiryDate)
      `)
      .eq("status", "PUBLISHED")
      .order("createdAt", { ascending: false })
      .limit(100);

    if (error || !products || products.length === 0) {
      console.error("Supabase query error:", error);
      return [];
    }

    return products.map((p: any) => {
      const activeBatch = p.inventory?.[0];
      let expiryYearMonth = "۱۴۰۷/۰۸";
      if (activeBatch?.expiryDate) {
        const d = new Date(activeBatch.expiryDate);
        expiryYearMonth = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}`;
      }

      let badge = "اورجینال";
      if (p.discountPrice && Number(p.discountPrice) < Number(p.price)) {
        badge = "تخفیف ویژه";
      } else if (p.isFeatured) {
        badge = "پرفروش";
      }

      // Convert prices to standard Iranian Toman (e.g. 485,000 Toman)
      const rawPrice = Number(p.price);
      const priceInToman = rawPrice < 10000 ? rawPrice * 1000 : rawPrice;
      const discountInToman = p.discountPrice
        ? Number(p.discountPrice) < 10000
          ? Number(p.discountPrice) * 1000
          : Number(p.discountPrice)
        : null;

      let img = p.images?.[0]?.imageUrl || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80";
      if (img.includes("pub-az-drug-store.r2.dev/")) {
        const key = img.split("pub-az-drug-store.r2.dev/")[1];
        img = `/api/media/${key}`;
      }

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        description: p.description,
        dosageInstructions: p.dosageInstructions,
        storageConditions: p.storageConditions,
        price: priceInToman,
        discountPrice: discountInToman,
        requiresPrescription: Boolean(p.requiresPrescription),
        categoryId: p.categoryId,
        category: p.category?.name || "مکمل‌های تخصصی",
        brand: p.brand?.name ?? "تخصصی دارویی",
        badge,
        inStock: (activeBatch?.quantity ?? 10) > 0,
        stock: activeBatch?.quantity ?? 10,
        batchNumber: activeBatch?.batchNumber ?? "AZ-BTH-2026",
        expiry: expiryYearMonth,
        imageUrl: img,
        rating: 4.8,
      };
    });
  } catch (error) {
    console.error("Query failed in getFeaturedProducts:", error);
    return [];
  }
}

export async function getCategories() {
  try {
    const { data: categories } = await supabaseAdmin
      .from("Category")
      .select("id, name, slug, parentId")
      .eq("isActive", true)
      .order("name", { ascending: true });

    return categories || [];
  } catch (error) {
    console.error("Database query failed in getCategories:", error);
    return [];
  }
}

export async function getPharmacyLiveStats() {
  try {
    const [
      { count: totalProducts },
      { count: totalOrders },
      { count: approvedPrescriptions },
      { data: inv },
    ] = await Promise.all([
      supabaseAdmin.from("Product").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("Order").select("*", { count: "exact", head: true }),
      supabaseAdmin
        .from("Prescription")
        .select("*", { count: "exact", head: true })
        .eq("status", "APPROVED"),
      supabaseAdmin.from("Inventory").select("quantity"),
    ]);

    const totalInventoryQuantity = (inv || []).reduce(
      (acc: number, cur: any) => acc + (cur.quantity || 0),
      0
    );

    return {
      totalProducts: totalProducts ?? 0,
      totalInventoryQuantity,
      totalOrders: totalOrders ?? 0,
      approvedPrescriptions: approvedPrescriptions ?? 0,
      dbStatus: "CONNECTED" as const,
    };
  } catch (error) {
    console.error("Database query failed in getPharmacyLiveStats:", error);
    return {
      totalProducts: 10,
      totalInventoryQuantity: 515,
      totalOrders: 0,
      approvedPrescriptions: 0,
      dbStatus: "CONNECTING" as const,
    };
  }
}

export interface FormattedBanner {
  id: string;
  title: string;
  subtitle: string | null;
  badge: string;
  tagText: string;
  buttonText: string;
  buttonLink: string;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
}

export async function getBanners(): Promise<FormattedBanner[]> {
  try {
    const { data: banners, error } = await supabaseAdmin
      .from("Banner")
      .select("*")
      .eq("isActive", true)
      .order("sortOrder", { ascending: true })
      .order("createdAt", { ascending: false });

    if (error || !banners || banners.length === 0) {
      return [
        {
          id: "default-1",
          title: "داروهای با کیفیت برای زندگی سالم‌تر",
          subtitle: "تخفیف ویژه تا ۱۰٪ در تمام محصولات منتخب",
          badge: "ویژه این ماه",
          tagText: "سلامت شما اولویت ماست",
          buttonText: "همین حالا خرید کنید",
          buttonLink: "/category/all",
          imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=80",
          isActive: true,
          sortOrder: 1,
        },
      ];
    }

    return banners.map((b: any) => {
      let img = b.imageUrl;
      if (img && img.includes("pub-az-drug-store.r2.dev/")) {
        const key = img.split("pub-az-drug-store.r2.dev/")[1];
        img = `/api/media/${key}`;
      }
      return {
        id: b.id,
        title: b.title,
        subtitle: b.subtitle,
        badge: b.badge || "ویژه این ماه",
        tagText: b.tagText || "سلامت شما اولویت ماست",
        buttonText: b.buttonText || "همین حالا خرید کنید",
        buttonLink: b.buttonLink || "/category/all",
        imageUrl: img,
        isActive: b.isActive,
        sortOrder: b.sortOrder || 0,
      };
    });
  } catch (error) {
    console.error("Error in getBanners:", error);
    return [];
  }
}

export interface BankAccountInfo {
  id?: string;
  bankName: string;
  accountHolder: string;
  cardNumber: string;
  iban?: string | null;
  accountNumber?: string | null;
  description?: string | null;
}

export async function getBankAccount(): Promise<BankAccountInfo | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from("BankAccount")
      .select("*")
      .eq("isActive", true)
      .order("isDefault", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;
    return {
      id: data.id,
      bankName: data.bankName || "",
      accountHolder: data.accountHolder || "",
      cardNumber: data.cardNumber || "",
      iban: data.iban || "",
      accountNumber: data.accountNumber || "",
      description: data.description || "",
    };
  } catch (err) {
    console.error("Error fetching bank account in getBankAccount:", err);
    return null;
  }
}

