import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: batches, error } = await supabaseAdmin
      .from("Inventory")
      .select(`
        *,
        product:Product(id, name, sku, price, category:Category(name))
      `)
      .order("expiryDate", { ascending: true }); // FEFO (First Expired First Out)

    if (error) throw error;

    return NextResponse.json({ success: true, batches });
  } catch (error: any) {
    console.error("Error fetching inventory batches:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت موجودی انبار" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      productId,
      batchNumber,
      quantity,
      expiryDate,
      purchasePrice,
      warehouseLocation,
    } = body;

    if (!productId || !batchNumber || !quantity || !expiryDate) {
      return NextResponse.json(
        { success: false, error: "شناسه دارو، شماره سری ساخت، تعداد و تاریخ انقضا الزامی هستند." },
        { status: 400 }
      );
    }

    const { data: newBatch, error } = await supabaseAdmin
      .from("Inventory")
      .insert({
        id: crypto.randomUUID(),
        productId,
        batchNumber,
        quantity: Number(quantity),
        expiryDate: new Date(expiryDate).toISOString(),
        purchasePrice: purchasePrice ? Number(purchasePrice) : 0,
        warehouseLocation: warehouseLocation || "قفسه انبار مرکزی",
      })
      .select(`
        *,
        product:Product(name)
      `)
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, batch: newBatch });
  } catch (error: any) {
    console.error("Error adding inventory batch:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ثبت سری ساخت جدید" },
      { status: 500 }
    );
  }
}
