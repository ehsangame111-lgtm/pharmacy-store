import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: cities, error } = await supabaseAdmin
      .from("DeliveryCity")
      .select("*")
      .eq("isActive", true)
      .order("name", { ascending: true });

    if (error) throw error;
    return NextResponse.json({ success: true, cities: cities || [] });
  } catch (error: any) {
    console.error("Error fetching cities in storefront:", error);
    return NextResponse.json(
      { success: false, error: "خطا در دریافت لیست شهرها" },
      { status: 500 }
    );
  }
}
