import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { notify } from "@/lib/telegram";
import { checkout, CheckoutConflict, placeOrder } from "@/lib/checkout";
import { ownsReceipt } from "@/lib/private-media";

export async function POST(request: NextRequest) {
  const input = checkout.safeParse(await request.json().catch(() => null));
  if (!input.success || !ownsReceipt(request, input.data.receiptUrl)) {
    return NextResponse.json({ success: false, error: "اطلاعات سفارش یا رسید معتبر نیست. رسید را دوباره بارگذاری کنید." }, { status: 400 });
  }
  try {
    const user = await getSessionUser();
    const order = await prisma.$transaction(tx => placeOrder(tx, input.data, user?.id),
      { isolationLevel: "Serializable", timeout: 20000 });
    const notified = await notify("سفارش", order.orderNumber);
    const response = NextResponse.json({ success: true, notified, orderNumber: order.orderNumber, orderId: order.id, total: Number(order.total) });
    response.cookies.delete("az_receipt");
    return response;
  } catch (error) {
    const conflict = error instanceof CheckoutConflict ||
      (error instanceof Error && "code" in error && error.code === "P2034");
    return NextResponse.json({ success: false, error: conflict
      ? "قیمت، موجودی یا وضعیت رسید تغییر کرده است. سبد خرید را دوباره بررسی کنید."
      : "خطا در ثبت سفارش" }, { status: conflict ? 409 : 500 });
  }
}
