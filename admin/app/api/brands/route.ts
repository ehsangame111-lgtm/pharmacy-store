import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: brands, error } = await supabaseAdmin
      .from("Brand")
      .select(`
        *,
        products:Product(count)
      `)
      .order("name", { ascending: true });

    if (error) throw error;

    const formatted = (brands || []).map((b: any) => ({
      ...b,
      productsCount: b.products?.[0]?.count ?? 0,
    }));

    return NextResponse.json({ success: true, brands: formatted });
  } catch (error: any) {
    console.error("Error fetching brands:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت لیست برندها" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, logo } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: "نام برند الزامی است." },
        { status: 400 }
      );
    }

    const generatedSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const { data: newBrand, error } = await supabaseAdmin
      .from("Brand")
      .insert({
        id: crypto.randomUUID(),
        name,
        slug: generatedSlug,
        description: description || null,
        logo: logo || null,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, brand: newBrand });
  } catch (error: any) {
    console.error("Error creating brand:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ثبت برند جدید" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "شناسه برند الزامی است." },
        { status: 400 }
      );
    }

    await supabaseAdmin.from("Product").update({ brandId: null }).eq("brandId", id);
    const { error } = await supabaseAdmin.from("Brand").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true, message: "برند با موفقیت حذف شد." });
  } catch (error: any) {
    console.error("Error deleting brand:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در حذف برند" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, slug, description, logo } = body;

    if (!id || !name) {
      return NextResponse.json(
        { success: false, error: "شناسه و نام برند الزامی هستند." },
        { status: 400 }
      );
    }

    const updates: any = {
      name,
      description: description || null,
      updatedAt: new Date().toISOString(),
    };
    if (slug) updates.slug = slug;
    if (logo) updates.logo = logo;

    const { data: updated, error } = await supabaseAdmin
      .from("Brand")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, brand: updated });
  } catch (error: any) {
    console.error("Error updating brand:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ویرایش برند" },
      { status: 500 }
    );
  }
}
