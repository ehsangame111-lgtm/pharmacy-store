import { NextRequest, NextResponse } from "next/server";
import { uploadToR2 } from "@/lib/r2";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "products";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "فایلی برای آپلود ارسال نشده است." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = file.name.split(".").pop() || "jpg";
    const filenameOnly = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const key = `${folder}/${filenameOnly}`;

    // Upload directly and purely to Cloudflare R2
    const r2Result = await uploadToR2(buffer, key, file.type || "image/jpeg");

    // Unified media proxy URL that works seamlessly across domains and localhost
    const mediaUrl = `/api/media/${key}`;

    return NextResponse.json({
      success: true,
      url: mediaUrl,
      r2Url: r2Result.url,
      key,
      bucket: "az-drug-store",
    });
  } catch (error: any) {
    console.error("Cloudflare R2 upload error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در آپلود فایل در فضای ابری Cloudflare R2" },
      { status: 500 }
    );
  }
}
