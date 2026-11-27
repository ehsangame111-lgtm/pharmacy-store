import { NextRequest, NextResponse } from "next/server";
import { uploadToR2 } from "@/lib/r2";
import fs from "fs/promises";
import path from "path";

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

    // 1. Save locally to admin and storefront public directories
    try {
      const adminUploadDir = path.join(process.cwd(), "public", "uploads", folder);
      await fs.mkdir(adminUploadDir, { recursive: true });
      await fs.writeFile(path.join(adminUploadDir, filenameOnly), buffer);

      const storefrontUploadDir = path.join(process.cwd(), "..", "storefront", "public", "uploads", folder);
      await fs.mkdir(storefrontUploadDir, { recursive: true });
      await fs.writeFile(path.join(storefrontUploadDir, filenameOnly), buffer);
    } catch (fsErr) {
      console.warn("Local storage write warning:", fsErr);
    }

    // 2. Also upload to Cloudflare R2 backup
    let r2Url = "";
    try {
      const result = await uploadToR2(buffer, key, file.type || "image/jpeg");
      r2Url = result.url;
    } catch (r2Err) {
      console.warn("R2 upload warning:", r2Err);
    }

    // Return the reliable direct static upload URL
    const localUrl = `/uploads/${key}`;

    return NextResponse.json({
      success: true,
      url: localUrl,
      r2Url,
      key,
      bucket: "az-drug-store",
    });
  } catch (error: any) {
    console.error("Admin upload error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در پردازش و ذخیره تصویر" },
      { status: 500 }
    );
  }
}
