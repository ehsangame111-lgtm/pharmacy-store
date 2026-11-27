import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: categories, error } = await supabaseAdmin
      .from("Category")
      .select(`
        *,
        parent:Category!parentId(id, name),
        children:Category!parentId(id, name),
        products:Product(count)
      `)
      .order("name", { ascending: true });

    if (error) throw error;

    const formatted = (categories || []).map((c: any) => ({
      ...c,
      productsCount: c.products?.[0]?.count ?? 0,
    }));

    return NextResponse.json({ success: true, categories: formatted });
  } catch (error: any) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت لیست دسته‌بندی‌ها" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, image, parentId } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: "نام دسته‌بندی الزامی است." },
        { status: 400 }
      );
    }

    const generatedSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const { data: newCategory, error } = await supabaseAdmin
      .from("Category")
      .insert({
        id: crypto.randomUUID(),
        name,
        slug: generatedSlug,
        description: description || null,
        image: image || null,
        parentId: parentId && parentId !== "root" ? parentId : null,
        isActive: true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, category: newCategory });
  } catch (error: any) {
    console.error("Error creating category:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ثبت دسته‌بندی جدید" },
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
        { success: false, error: "شناسه دسته‌بندی الزامی است." },
        { status: 400 }
      );
    }

    // Check if category has products
    const { count: productCount } = await supabaseAdmin
      .from("Product")
      .select("*", { count: "exact", head: true })
      .eq("categoryId", id);

    if (productCount && productCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `این دسته‌بندی دارای ${productCount} قلم داروست. ابتدا محصولات آن را انتقال دهید.`,
        },
        { status: 400 }
      );
    }

    // Unlink children
    await supabaseAdmin.from("Category").update({ parentId: null }).eq("parentId", id);
    const { error } = await supabaseAdmin.from("Category").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true, message: "دسته‌بندی با موفقیت حذف شد." });
  } catch (error: any) {
    console.error("Error deleting category:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در حذف دسته‌بندی" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, slug, description, image, parentId } = body;

    if (!id || !name) {
      return NextResponse.json(
        { success: false, error: "شناسه و نام دسته‌بندی الزامی هستند." },
        { status: 400 }
      );
    }

    const updates: any = {
      name,
      description: description || null,
      parentId: parentId && parentId !== "root" && parentId !== id ? parentId : null,
      updatedAt: new Date().toISOString(),
    };
    if (slug) updates.slug = slug;
    if (image !== undefined) updates.image = image;

    const { data: updated, error } = await supabaseAdmin
      .from("Category")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, category: updated });
  } catch (error: any) {
    console.error("Error updating category:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ویرایش دسته‌بندی" },
      { status: 500 }
    );
  }
}
