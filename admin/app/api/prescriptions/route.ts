import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: prescriptions, error } = await supabaseAdmin
      .from("Prescription")
      .select(`
        *,
        user:User!userId(id, firstName, lastName, phone, email),
        pharmacist:User!pharmacistId(id, firstName, lastName)
      `)
      .order("createdAt", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, prescriptions });
  } catch (error: any) {
    console.error("Error fetching prescriptions:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت لیست نسخه‌ها" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, reviewNotes, pharmacistId } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: "شناسه نسخه و وضعیت جدید الزامی است." },
        { status: 400 }
      );
    }

    const { data: updated, error } = await supabaseAdmin
      .from("Prescription")
      .update({
        status,
        reviewNotes: reviewNotes || null,
        pharmacistId: pharmacistId || null,
        reviewedAt: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, prescription: updated });
  } catch (error: any) {
    console.error("Error updating prescription:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در بررسی و ثبت وضعیت نسخه" },
      { status: 500 }
    );
  }
}
