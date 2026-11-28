import { NextRequest, NextResponse } from "next/server";
import { uploadToR2 } from "@/lib/r2";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "فایلی برای آپلود انتخاب نشده است." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = file.name.split(".").pop() || "jpg";
    const uniqueKey = `receipts/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;

    const r2Result = await uploadToR2(buffer, uniqueKey, file.type || "image/jpeg");
    const mediaUrl = `/api/media/${uniqueKey}`;

    return NextResponse.json({
      success: true,
      url: mediaUrl,
      r2Url: r2Result.url,
      key: r2Result.key,
    });
  } catch (error: any) {
    console.error("Receipt upload to R2 failed:", error);
    return NextResponse.json(
      { success: false, error: "خطا در آپلود فیش واریزی در فضای ابری" },
      { status: 500 }
    );
  }
}
