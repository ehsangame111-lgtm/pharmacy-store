import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: coupons, error } = await supabaseAdmin
      .from("Coupon")
      .select("*")
      .order("createdAt", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, coupons });
  } catch (error: any) {
    console.error("Error fetching coupons:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت کدهای تخفیف" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, discountPercent, maxDiscount, minOrderAmount, validUntil } = body;

    if (!code || !discountPercent) {
      return NextResponse.json(
        { success: false, error: "کد تخفیف و درصد تخفیف الزامی هستند." },
        { status: 400 }
      );
    }

    const { data: newCoupon, error } = await supabaseAdmin
      .from("Coupon")
      .insert({
        id: crypto.randomUUID(),
        code: code.toUpperCase(),
        discountPercent: Number(discountPercent),
        maxDiscount: maxDiscount ? Number(maxDiscount) : null,
        minOrderAmount: minOrderAmount ? Number(minOrderAmount) : null,
        validFrom: new Date().toISOString(),
        validUntil: validUntil ? new Date(validUntil).toISOString() : new Date("2028-01-01").toISOString(),
        isActive: true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, coupon: newCoupon });
  } catch (error: any) {
    console.error("Error creating coupon:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ایجاد کد تخفیف" },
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
        { success: false, error: "شناسه کوپن الزامی است." },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin.from("Coupon").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true, message: "کد تخفیف با موفقیت حذف شد." });
  } catch (error: any) {
    console.error("Error deleting coupon:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در حذف کوپن" },
      { status: 500 }
    );
  }
}
