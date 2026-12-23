import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { verifyPassword, createSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { emailOrPhone, password } = body;

    if (!emailOrPhone || !password) {
      return NextResponse.json(
        { success: false, error: "لطفاً ایمیل / شماره موبایل و رمز عبور را وارد نمایید." },
        { status: 400 }
      );
    }

    const cleanInput = String(emailOrPhone).trim().toLowerCase();
    const isEmail = cleanInput.includes("@");

    // Query user by email or phone
    let query = supabaseAdmin
      .from("User")
      .select("id, email, password, firstName, lastName, phone, role, isActive");

    if (isEmail) {
      query = query.eq("email", cleanInput);
    } else {
      // Clean phone numbers by removing spaces and dashes
      const phoneDigits = cleanInput.replace(/[^0-9+]/g, "");
      query = /^[+0-9۰-۹٠-٩ ()-]+$/.test(cleanInput) && phoneDigits
        ? query.or(`phone.eq.${phoneDigits},phone.eq.${cleanInput}`)
        : query.eq("phone", cleanInput);
    }

    const { data: user, error } = await query.maybeSingle();

    if (error || !user) {
      return NextResponse.json(
        { success: false, error: "کاربری با این مشخصات یافت نشد." },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { success: false, error: "حساب کاربری شما غیرفعال شده است. با پشتیبانی تماس بگیرید." },
        { status: 403 }
      );
    }

    // Verify password
    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "رمز عبور وارد شده نادرست است." },
        { status: 401 }
      );
    }

    // Create session in DB and set cookie
    await createSession(user.id);

    return NextResponse.json({
      success: true,
      message: "ورود با موفقیت انجام شد.",
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login API error:", error);
    return NextResponse.json(
      { success: false, error: "خطا در برقراری ارتباط با سامانه ورود." },
      { status: 500 }
    );
  }
}
