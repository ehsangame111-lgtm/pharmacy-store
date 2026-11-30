import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { hashPassword, createSession, recordAccountProvider } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, phone, password } = body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { success: false, error: "لطفاً تمامی فیلدهای الزامی (نام، نام خانوادگی، ایمیل، کلمه عبور) را تکمیل نمایید." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      return NextResponse.json(
        { success: false, error: "آدرس ایمیل وارد شده معتبر نمی‌باشد." },
        { status: 400 }
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { success: false, error: "رمز عبور باید حداقل شامل ۶ نویسه (کاراکتر) باشد." },
        { status: 400 }
      );
    }

    // Check if email already registered
    const { data: existingEmail } = await supabaseAdmin
      .from("User")
      .select("id")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (existingEmail) {
      return NextResponse.json(
        { success: false, error: "این آدرس ایمیل قبلاً در سیستم ثبت شده است. لطفاً وارد شوید." },
        { status: 409 }
      );
    }

    // Check phone if provided
    let cleanPhone = phone ? String(phone).trim() : null;
    if (cleanPhone) {
      const { data: existingPhone } = await supabaseAdmin
        .from("User")
        .select("id")
        .eq("phone", cleanPhone)
        .maybeSingle();

      if (existingPhone) {
        return NextResponse.json(
          { success: false, error: "این شماره تماس قبلاً ثبت شده است. لطفاً وارد شوید." },
          { status: 409 }
        );
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);
    const userId = crypto.randomUUID();
    const nowIso = new Date().toISOString();

    // Insert user into Supabase
    const { data: newUser, error: insertErr } = await supabaseAdmin
      .from("User")
      .insert({
        id: userId,
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        email: cleanEmail,
        phone: cleanPhone,
        password: hashedPassword,
        role: "CUSTOMER",
        isActive: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      })
      .select("id, email, firstName, lastName, phone, role")
      .single();

    if (insertErr || !newUser) {
      console.error("User registration insert error:", insertErr);
      return NextResponse.json(
        { success: false, error: "خطا در ثبت‌نام کاربر در پایگاه داده." },
        { status: 500 }
      );
    }

    // Record credentials provider in Account table
    await recordAccountProvider(newUser.id, "credentials", "credentials");

    // Automatically create session and sign user in
    await createSession(newUser.id);

    return NextResponse.json({
      success: true,
      message: "حساب کاربری شما با موفقیت ایجاد شد.",
      user: newUser,
    });
  } catch (error: any) {
    console.error("Register API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ایجاد حساب کاربری." },
      { status: 500 }
    );
  }
}
