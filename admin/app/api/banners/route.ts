import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: banners, error } = await supabaseAdmin
      .from("Banner")
      .select("*")
      .order("sortOrder", { ascending: true })
      .order("createdAt", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ success: true, banners: banners || [] });
  } catch (error: any) {
    console.error("Error fetching banners:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت لیست بنرها" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      subtitle,
      badge,
      tagText,
      buttonText,
      buttonLink,
      imageUrl,
      isActive,
      sortOrder,
    } = body;

    if (!title?.trim()) {
      return NextResponse.json(
        { success: false, error: "عنوان بنر الزامی است." },
        { status: 400 }
      );
    }

    const { data: banner, error } = await supabaseAdmin
      .from("Banner")
      .insert({
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        badge: badge?.trim() || "ویژه این ماه",
        tagText: tagText?.trim() || "سلامت شما اولویت ماست",
        buttonText: buttonText?.trim() || "همین حالا خرید کنید",
        buttonLink: buttonLink?.trim() || "/category/all",
        imageUrl: imageUrl?.trim() || null,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        sortOrder: Number(sortOrder) || 0,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, banner });
  } catch (error: any) {
    console.error("Error creating banner:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ثبت بنر تبلیغاتی جدید" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      id,
      title,
      subtitle,
      badge,
      tagText,
      buttonText,
      buttonLink,
      imageUrl,
      isActive,
      sortOrder,
    } = body;

    if (!id || !title?.trim()) {
      return NextResponse.json(
        { success: false, error: "شناسه و عنوان بنر الزامی هستند." },
        { status: 400 }
      );
    }

    const updates: any = {
      title: title.trim(),
      subtitle: subtitle?.trim() || null,
      badge: badge?.trim() || "ویژه این ماه",
      tagText: tagText?.trim() || "سلامت شما اولویت ماست",
      buttonText: buttonText?.trim() || "همین حالا خرید کنید",
      buttonLink: buttonLink?.trim() || "/category/all",
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      sortOrder: Number(sortOrder) || 0,
      updatedAt: new Date().toISOString(),
    };

    if (imageUrl !== undefined) {
      updates.imageUrl = imageUrl?.trim() || null;
    }

    const { data: banner, error } = await supabaseAdmin
      .from("Banner")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, banner });
  } catch (error: any) {
    console.error("Error updating banner:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ویرایش بنر تبلیغاتی" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, isActive, sortOrder } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "شناسه بنر الزامی است." },
        { status: 400 }
      );
    }

    const updates: any = { updatedAt: new Date().toISOString() };
    if (isActive !== undefined) updates.isActive = Boolean(isActive);
    if (sortOrder !== undefined) updates.sortOrder = Number(sortOrder);

    const { data: banner, error } = await supabaseAdmin
      .from("Banner")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, banner });
  } catch (error: any) {
    console.error("Error patching banner:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در به‌روزرسانی بنر" },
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
        { success: false, error: "شناسه بنر الزامی است." },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin.from("Banner").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true, message: "بنر با موفقیت حذف شد." });
  } catch (error: any) {
    console.error("Error deleting banner:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در حذف بنر تبلیغاتی" },
      { status: 500 }
    );
  }
}
