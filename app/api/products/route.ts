import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const search = params.get("search")?.trim();
  const category = params.get("categoryId");
  const prescription = params.get("prescription");

  try {
    let query = supabaseAdmin.from("Product").select(`
      id, name, slug, sku, description, dosageInstructions, sideEffects,
      storageConditions, price, discountPrice, brandId, categoryId,
      requiresPrescription, isFeatured, status, createdAt, updatedAt,
      category:Category(id,name,slug), brand:Brand(id,name),
      images:ProductImage(id,imageUrl,isPrimary,sortOrder),
      inventory:Inventory(id,batchNumber,quantity,expiryDate)
    `).eq("status", "PUBLISHED")
      .order("createdAt", { ascending: false })
      .order("sortOrder", { referencedTable: "images" })
      .order("expiryDate", { referencedTable: "inventory" });

    if (category && category !== "all") query = query.eq("categoryId", category);
    if (prescription !== null) query = query.eq("requiresPrescription", prescription === "true");
    if (search) {
      // Quote PostgREST filter values so punctuation stays inside the search term.
      const pattern = JSON.stringify("%" + search.slice(0, 150).replace(/[\\%_*]/g, "\\$&") + "%");
      query = query.or(["name", "description", "sku"].map(field => field + ".ilike." + pattern).join(","));
    }

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ success: true, count: data.length, data });
  } catch {
    return NextResponse.json({ success: false, error: "خطا در دریافت لیست محصولات از پایگاه‌داده" }, { status: 500 });
  }
}
