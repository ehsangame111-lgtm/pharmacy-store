import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: orders, error } = await supabaseAdmin
      .from("Order")
      .select(`
        *,
        user:User(id, firstName, lastName, phone, email),
        items:OrderItem(id, quantity, unitPrice, totalPrice, product:Product(name, sku))
      `)
      .order("createdAt", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, orders });
  } catch (error: any) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت لیست سفارش‌ها" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, paymentStatus, trackingCode } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "شناسه سفارش الزامی است." },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (trackingCode) updateData.trackingCode = trackingCode;

    const { data: updated, error } = await supabaseAdmin
      .from("Order")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, order: updated });
  } catch (error: any) {
    console.error("Error updating order:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در بروزرسانی وضعیت سفارش" },
      { status: 500 }
    );
  }
}
