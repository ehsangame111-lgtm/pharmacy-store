import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: cities, error } = await supabaseAdmin
      .from("DeliveryCity")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw error;
    return NextResponse.json({ success: true, cities: cities || [] });
  } catch (error: any) {
    console.error("Error fetching cities:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت لیست شهرها" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, province, isActive, deliveryFee, estimatedHours } = body;

    if (!name?.trim()) {
      return NextResponse.json(
        { success: false, error: "نام شهر الزامی است." },
        { status: 400 }
      );
    }

    const { data: city, error } = await supabaseAdmin
      .from("DeliveryCity")
      .insert({
        name: name.trim(),
        province: province?.trim() || name.trim(),
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        deliveryFee: Number(deliveryFee) || 0,
        estimatedHours: estimatedHours?.trim() || "۱ الی ۳ ساعت (اکسپرس)",
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, city });
  } catch (error: any) {
    console.error("Error creating city:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ثبت شهر جدید" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, isActive, deliveryFee, estimatedHours, name, province } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "شناسه شهر الزامی است." },
        { status: 400 }
      );
    }

    const updates: any = { updatedAt: new Date().toISOString() };
    if (isActive !== undefined) updates.isActive = Boolean(isActive);
    if (deliveryFee !== undefined) updates.deliveryFee = Number(deliveryFee);
    if (estimatedHours !== undefined) updates.estimatedHours = estimatedHours;
    if (name !== undefined) updates.name = name;
    if (province !== undefined) updates.province = province;

    const { data: city, error } = await supabaseAdmin
      .from("DeliveryCity")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, city });
  } catch (error: any) {
    console.error("Error updating city:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ویرایش شهر" },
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
        { success: false, error: "شناسه شهر الزامی است." },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from("DeliveryCity")
      .delete()
      .eq("id", id);

    if (error) throw error;

    return NextResponse.json({ success: true, message: "شهر با موفقیت حذف شد." });
  } catch (error: any) {
    console.error("Error deleting city:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در حذف شهر" },
      { status: 500 }
    );
  }
}
