import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: users, error } = await supabaseAdmin
      .from("User")
      .select(`
        id, firstName, lastName, email, phone, role, isActive, createdAt,
        orders:Order(count),
        prescriptions:Prescription!Prescription_userId_fkey(count)
      `)
      .order("createdAt", { ascending: false });

    if (error) throw error;

    const formatted = (users || []).map((u: any) => ({
      ...u,
      ordersCount: u.orders?.[0]?.count ?? 0,
      prescriptionsCount: u.prescriptions?.[0]?.count ?? 0,
    }));

    return NextResponse.json({ success: true, users: formatted });
  } catch (error: any) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت کاربران" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, role, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "شناسه کاربر الزامی است." },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (role) updateData.role = role;
    if (typeof isActive === "boolean") updateData.isActive = isActive;

    const { data: updated, error } = await supabaseAdmin
      .from("User")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, user: updated });
  } catch (error: any) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ویرایش کاربر" },
      { status: 500 }
    );
  }
}
