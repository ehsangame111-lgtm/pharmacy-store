import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, error: "احراز هویت انجام نشده است." },
        { status: 401 }
      );
    }

    // Fetch user orders with their items
    const { data: orders, error } = await supabaseAdmin
      .from("Order")
      .select(`
        id,
        orderNumber,
        subtotal,
        discount,
        shippingCost,
        total,
        status,
        paymentStatus,
        receiptUrl,
        customerName,
        customerPhone,
        deliveryAddress,
        trackingCode,
        notes,
        createdAt,
        items:OrderItem(
          id,
          quantity,
          unitPrice,
          totalPrice,
          product:Product(
            id,
            name,
            slug,
            imageUrl:ProductImage(imageUrl, isPrimary)
          )
        )
      `)
      .eq("userId", sessionUser.id)
      .order("createdAt", { ascending: false });

    if (error) {
      console.error("User orders query error:", error);
      return NextResponse.json(
        { success: false, error: "خطا در دریافت لیست سفارش‌های کاربر." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      orders: orders || [],
    });
  } catch (error: any) {
    console.error("User orders API error:", error);
    return NextResponse.json(
      { success: false, error: "خطای ناشناخته در ارتباط با سرور." },
      { status: 500 }
    );
  }
}
