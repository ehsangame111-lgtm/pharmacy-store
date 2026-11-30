import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, hashPassword, verifyPassword } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function PUT(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, error: "ابتدا باید وارد حساب کاربری خود شوید." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { firstName, lastName, phone, currentPassword, newPassword } = body;

    const updates: any = {
      updatedAt: new Date().toISOString(),
    };

    if (firstName && typeof firstName === "string") {
      updates.firstName = firstName.trim();
    }
    if (lastName && typeof lastName === "string") {
      updates.lastName = lastName.trim();
    }
    if (phone !== undefined) {
      updates.phone = phone ? String(phone).trim() : null;
    }

    // If changing password
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { success: false, error: "جهت تغییر کلمه عبور، وارد کردن رمز عبور فعلی الزامی است." },
          { status: 400 }
        );
      }

      if (String(newPassword).length < 6) {
        return NextResponse.json(
          { success: false, error: "رمز عبور جدید باید حداقل دارای ۶ نویسه باشد." },
          { status: 400 }
        );
      }

      // Fetch stored hash
      const { data: dbUser } = await supabaseAdmin
        .from("User")
        .select("password")
        .eq("id", sessionUser.id)
        .single();

      if (!dbUser || !(await verifyPassword(currentPassword, dbUser.password))) {
        return NextResponse.json(
          { success: false, error: "کلمه عبور فعلی نادرست است." },
          { status: 400 }
        );
      }

      updates.password = await hashPassword(newPassword);
    }

    const { data: updatedUser, error: updateErr } = await supabaseAdmin
      .from("User")
      .update(updates)
      .eq("id", sessionUser.id)
      .select("id, email, firstName, lastName, phone, role")
      .single();

    if (updateErr || !updatedUser) {
      console.error("Profile update error:", updateErr);
      return NextResponse.json(
        { success: false, error: "خطا در به‌روزرسانی مشخصات کاربری." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "مشخصات حساب کاربری با موفقیت به‌روزرسانی شد.",
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Profile API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ویرایش اطلاعات پروفایل." },
      { status: 500 }
    );
  }
}
