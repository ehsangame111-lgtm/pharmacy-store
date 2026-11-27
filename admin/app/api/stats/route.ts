import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [
      { count: totalProducts },
      { count: totalBrands },
      { count: totalCategories },
      { count: totalUsers },
      { count: totalOrders },
      { count: pendingPrescriptions },
      { data: inventoryData },
      { count: expiringBatches },
    ] = await Promise.all([
      supabaseAdmin.from("Product").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("Brand").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("Category").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("User").select("*", { count: "exact", head: true }),
      supabaseAdmin.from("Order").select("*", { count: "exact", head: true }),
      supabaseAdmin
        .from("Prescription")
        .select("*", { count: "exact", head: true })
        .eq("status", "PENDING"),
      supabaseAdmin
        .from("Inventory")
        .select("quantity, purchasePrice, product:Product(price)"),
      supabaseAdmin
        .from("Inventory")
        .select("*", { count: "exact", head: true })
        .lte("expiryDate", new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString()),
    ]);

    let totalStockUnits = 0;
    let totalInventoryValueToman = 0;

    if (inventoryData) {
      for (const item of inventoryData as any[]) {
        const qty = Number(item.quantity || 0);
        totalStockUnits += qty;
        const price = Number(item.purchasePrice || item.product?.price || 0);
        totalInventoryValueToman += price * qty;
      }
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts: totalProducts ?? 0,
        totalBrands: totalBrands ?? 0,
        totalCategories: totalCategories ?? 0,
        totalUsers: totalUsers ?? 0,
        totalOrders: totalOrders ?? 0,
        totalStockUnits,
        pendingPrescriptions: pendingPrescriptions ?? 0,
        expiringBatches: expiringBatches ?? 0,
        totalInventoryValueToman,
      },
    });
  } catch (error: any) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت آمار سیستم" },
      { status: 500 }
    );
  }
}
