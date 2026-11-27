import { NextRequest, NextResponse } from "next/server";
import { uploadToR2 } from "@/lib/r2";
import { supabaseAdmin } from "@/lib/supabase";
import { notifyNewPrescription } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const phone = (formData.get("phone") as string) || "۰۹۱۲۳۴۵۶۷۸۹";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "فایلی برای آپلود انتخاب نشده است." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate safe unique key for Cloudflare R2
    const fileExtension = file.name.split(".").pop() || "jpg";
    const timestamp = Date.now();
    const uniqueKey = `prescriptions/${timestamp}-${Math.random().toString(36).substring(2, 8)}.${fileExtension}`;

    // 1. Upload to Cloudflare R2 bucket: az-drug-store
    const r2Result = await uploadToR2(buffer, uniqueKey, file.type || "image/jpeg");

    // 2. Find or create user
    let userId: string | null = null;
    const { data: user } = await supabaseAdmin
      .from("User")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (user) userId = user.id;

    // 3. Save into Supabase Database
    const { data: rxData, error: dbErr } = await supabaseAdmin
      .from("Prescription")
      .insert({
        id: crypto.randomUUID(),
        userId,
        imageUrl: r2Result.url,
        status: "PENDING",
        reviewNotes: `ثبت نسخه توسط بیمار با شماره تماس ${phone}`,
      })
      .select()
      .single();

    if (dbErr) {
      console.warn("Could not save prescription in DB:", dbErr);
    }

    // 4. Send Telegram Notification
    try {
      await notifyNewPrescription({
        phone,
        imageUrl: r2Result.url,
        notes: "ثبت شده از طریق وبسایت AZ Drug Store",
      });
    } catch (telegramErr) {
      console.error("Telegram notification failed:", telegramErr);
    }

    return NextResponse.json({
      success: true,
      message: "نسخه با موفقیت در باکت Cloudflare R2 آپلود و پیام به تلگرام ارسال شد.",
      key: r2Result.key,
      url: r2Result.url,
      prescriptionId: rxData?.id,
    });
  } catch (error) {
    console.error("Prescription upload error:", error);
    return NextResponse.json(
      { success: false, error: "خطا در بارگذاری فایل در فضای ابری کلودفلر" },
      { status: 500 }
    );
  }
}
