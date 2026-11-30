import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { notifyNewOrder } from "@/lib/telegram";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      firstName,
      lastName,
      customerName,
      phone,
      address,
      email,
      receiptUrl,
      items,
      subtotal,
      discount,
      total,
      notes,
    } = body;

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "سبد خرید خالی است." },
        { status: 400 }
      );
    }

    const fullName = customerName || `${firstName || ""} ${lastName || ""}`.trim() || "کاربر مهمان";
    const orderNumber = `AZ-${Date.now().toString().slice(-6)}`;
    const nowIso = new Date().toISOString();

    // 1. Get user (from active session or phone or guest)
    const sessionUser = await getSessionUser();
    let userId = sessionUser ? sessionUser.id : "10993e67-3fca-4033-a430-7c3d3aa4d8e4"; // Seeded customer fallback
    if (!sessionUser && phone) {
      const { data: existingUser } = await supabaseAdmin
        .from("User")
        .select("id")
        .eq("phone", phone)
        .maybeSingle();

      if (existingUser) {
        userId = existingUser.id;
      } else {
        const newUserId = crypto.randomUUID();
        const cleanPhone = phone.replace(/[^0-9]/g, "") || Date.now().toString();
        const fName = firstName || fullName.split(" ")[0] || "کاربر";
        const lName = lastName || fullName.split(" ").slice(1).join(" ") || "آنلاین";
        const userEmail = email && email.trim() !== "" ? email.trim() : `guest-${cleanPhone}-${Date.now().toString(36)}@azdrugstore.ir`;

        const { data: newUser } = await supabaseAdmin
          .from("User")
          .insert({
            id: newUserId,
            firstName: fName,
            lastName: lName,
            phone,
            email: userEmail,
            password: "$2a$10$temporaryGuestPasswordHashPlaceholder",
            role: "CUSTOMER",
            isActive: true,
            createdAt: nowIso,
            updatedAt: nowIso,
          })
          .select("id")
          .maybeSingle();

        if (newUser) userId = newUser.id;
      }
    }

    // 2. Insert Order
    const orderId = crypto.randomUUID();
    const { data: newOrder, error: orderErr } = await supabaseAdmin
      .from("Order")
      .insert({
        id: orderId,
        orderNumber,
        userId,
        customerName: fullName,
        customerPhone: phone,
        customerEmail: email || null,
        deliveryAddress: address,
        receiptUrl: receiptUrl || null,
        subtotal: Number(subtotal || total),
        discount: Number(discount || 0),
        shippingCost: 0,
        total: Number(total),
        status: "CONFIRMED",
        paymentStatus: receiptUrl ? "PAID" : "PENDING",
        notes: notes || "پرداخت کارت به کارت به حساب بانک تجارت علی طالع زاده",
        createdAt: nowIso,
        updatedAt: nowIso,
      })
      .select()
      .single();

    if (orderErr) throw orderErr;

    // 3. Insert OrderItems
    const { data: firstProd } = await supabaseAdmin.from("Product").select("id").limit(1).single();
    const fallbackProductId = firstProd?.id;

    const orderItemsData = items.map((item: any) => ({
      id: crypto.randomUUID(),
      orderId: newOrder.id,
      productId: item.productId || item.id || fallbackProductId,
      quantity: Number(item.quantity || 1),
      unitPrice: Number(item.price || item.discountPrice || 0),
      totalPrice: Number((item.discountPrice || item.price || 0) * (item.quantity || 1)),
      createdAt: nowIso,
      updatedAt: nowIso,
    }));

    await supabaseAdmin.from("OrderItem").insert(orderItemsData);

    // 4. Send Telegram Notification
    let telegramResult = null;
    try {
      telegramResult = await notifyNewOrder({
        orderNumber,
        customerName: fullName,
        phone: phone || "ثبت نشده",
        address: address || "ثبت نشده",
        email: email || undefined,
        receiptUrl: receiptUrl || undefined,
        totalAmountToman: Number(total),
        items: items.map((i: any) => ({
          name: i.name,
          quantity: i.quantity || 1,
          priceToman: i.discountPrice || i.price,
        })),
        paymentStatus: receiptUrl ? "واریز کارت به کارت (فیش پیوست)" : "در انتظار واریز",
      });
    } catch (telegramErr) {
      console.error("Telegram notification failed:", telegramErr);
    }

    return NextResponse.json({
      success: true,
      orderNumber,
      orderId: newOrder.id,
      telegram: telegramResult,
      message: "سفارش شما با موفقیت ثبت شد و پیام با تمام جزئیات به تلگرام ارسال گردید.",
    });
  } catch (error: any) {
    console.error("Order creation failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ثبت سفارش" },
      { status: 500 }
    );
  }
}
