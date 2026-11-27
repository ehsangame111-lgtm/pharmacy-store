import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: banners, error } = await supabaseAdmin
      .from("Banner")
      .select("*")
      .eq("isActive", true)
      .order("sortOrder", { ascending: true })
      .order("createdAt", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ success: true, banners: banners || [] });
  } catch (error: any) {
    console.error("Error fetching storefront banners:", error);
    return NextResponse.json(
      { success: false, error: "خطا در دریافت بنرهای تبلیغاتی" },
      { status: 500 }
    );
  }
}
