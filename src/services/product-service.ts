import { toman } from "@/lib/pricing";
import { supabaseAdmin } from "@/lib/supabase";

export interface FormattedProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  dosageInstructions?: string | null;
  sideEffects?: string | null;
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
  images?: string[];
  rating: number;
}

function formatImageUrl(imgUrl?: string | null): string {
  if (!imgUrl) return "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80";
  const base = process.env.CLOUDFLARE_R2_PUBLIC_URL?.replace(/\/+$/, "");
  if (base && imgUrl.startsWith(base + "/")) {
    return "/api/media/" + imgUrl.slice(base.length + 1);
  }
  return imgUrl;
}

type CatalogRow = Pick<FormattedProduct, "id" | "name" | "slug" | "sku" | "description" | "dosageInstructions" | "sideEffects" | "storageConditions" | "categoryId"> & {
  price: number | string; discountPrice?: number | string | null;
  isFeatured?: boolean; requiresPrescription?: boolean; imageUrl?: string;
  images?: { imageUrl: string; isPrimary?: boolean; sortOrder?: number }[];
  inventory?: { expiryDate: string; batchNumber: string; quantity: number }[];
  category?: { name: string } | null; brand?: { name: string } | null;
};
export function formatProductRow(p: CatalogRow): FormattedProduct {
  const batches = (p.inventory ?? []).filter(b => b.quantity > 0 && Date.parse(b.expiryDate) > Date.now())
    .sort((a,b) => Date.parse(a.expiryDate) - Date.parse(b.expiryDate));
  const activeBatch = batches[0];
  const stock = batches.reduce((sum,b) => sum + b.quantity, 0);
  let expiryYearMonth = "—";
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
  const priceInToman = toman(Number(p.price));
  const discountInToman = p.discountPrice == null ? null : toman(Number(p.discountPrice));

  const rawImages: string[] = [];
  if (Array.isArray(p.images) && p.images.length > 0) {
    [...p.images].sort((a,b) => Number(!!b.isPrimary) - Number(!!a.isPrimary) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0)).forEach((im) => {
      if (im?.imageUrl) rawImages.push(formatImageUrl(im.imageUrl));
    });
  }

  const primaryImg = rawImages.find(url => !url.includes("images.unsplash.com/")) || (p.imageUrl && !p.imageUrl.includes("images.unsplash.com/") ? formatImageUrl(p.imageUrl) : rawImages[0] || formatImageUrl(p.imageUrl));

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    description: p.description,
    dosageInstructions: p.dosageInstructions,
    sideEffects: p.sideEffects,
    storageConditions: p.storageConditions,
    price: priceInToman,
    discountPrice: discountInToman,
    requiresPrescription: Boolean(p.requiresPrescription),
    categoryId: p.categoryId,
    category: p.category?.name || "مکمل‌های تخصصی",
    brand: p.brand?.name ?? "تخصصی دارویی",
    badge,
    inStock: stock > 0,
    stock,
    batchNumber: activeBatch?.batchNumber ?? "—",
    expiry: expiryYearMonth,
    imageUrl: primaryImg,
    images: rawImages.length > 0 ? rawImages : [primaryImg],
    rating: 4.8,
  };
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

    return products.map(formatProductRow);
  } catch (error) {
    console.error("Query failed in getFeaturedProducts:", error);
    return [];
  }
}

export async function getProductByIdOrSlug(idOrSlug: string): Promise<FormattedProduct | null> {
  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    let query = supabaseAdmin
      .from("Product")
      .select(`
        *,
        category:Category(id, name, slug),
        brand:Brand(name),
        images:ProductImage(imageUrl, isPrimary, sortOrder),
        inventory:Inventory(batchNumber, quantity, expiryDate)
      `);

    if (isUuid) {
      query = query.eq("id", idOrSlug);
    } else {
      query = query.eq("slug", idOrSlug);
    }

    const { data: product, error } = await query.eq("status", "PUBLISHED").maybeSingle();

    if (error || !product) {
      // Fallback: try alternate field
      const fallbackQuery = isUuid
        ? supabaseAdmin.from("Product").select(`*, category:Category(id, name, slug), brand:Brand(name), images:ProductImage(imageUrl, isPrimary, sortOrder), inventory:Inventory(batchNumber, quantity, expiryDate)`).eq("slug", idOrSlug)
        : supabaseAdmin.from("Product").select(`*, category:Category(id, name, slug), brand:Brand(name), images:ProductImage(imageUrl, isPrimary, sortOrder), inventory:Inventory(batchNumber, quantity, expiryDate)`).eq("id", idOrSlug);
      const { data: fbData } = await fallbackQuery.eq("status", "PUBLISHED").maybeSingle();
      if (fbData) return formatProductRow(fbData);
      return null;
    }

    return formatProductRow(product);
  } catch (error) {
    console.error("Error in getProductByIdOrSlug:", error);
    return null;
  }
}

export async function getRelatedProducts(
  productId: string,
  categoryId?: string,
  limit = 6
): Promise<FormattedProduct[]> {
  try {
    let query = supabaseAdmin
      .from("Product")
      .select(`
        *,
        category:Category(name),
        brand:Brand(name),
        images:ProductImage(imageUrl, isPrimary),
        inventory:Inventory(batchNumber, quantity, expiryDate)
      `)
      .eq("status", "PUBLISHED")
      .neq("id", productId)
      .limit(limit);

    if (categoryId) {
      query = query.eq("categoryId", categoryId);
    }

    const { data: products, error } = await query;

    if (!error && products && products.length >= 2) {
      return products.map(formatProductRow);
    }

    const { data: allProducts } = await supabaseAdmin
      .from("Product")
      .select(`
        *,
        category:Category(name),
        brand:Brand(name),
        images:ProductImage(imageUrl, isPrimary),
        inventory:Inventory(batchNumber, quantity, expiryDate)
      `)
      .eq("status", "PUBLISHED")
      .neq("id", productId)
      .limit(limit);

    return (allProducts || []).map(formatProductRow);
  } catch (error) {
    console.error("Error in getRelatedProducts:", error);
    return [];
  }
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
}

export async function getCategories(): Promise<CategoryItem[]> {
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
      (acc: number, cur: { quantity: number }) => acc + (cur.quantity || 0),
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

    return banners.map((b) => {
      const img = b.imageUrl ? formatImageUrl(b.imageUrl) : b.imageUrl;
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

