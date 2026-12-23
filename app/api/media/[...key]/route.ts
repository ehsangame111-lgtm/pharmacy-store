import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { imageType, open } from "@/lib/private-media";
import { NextRequest, NextResponse } from "next/server";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID || "";
const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "";
const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "";
const R2_BUCKET = process.env.CLOUDFLARE_R2_BUCKET_NAME || "az-drug-store";

const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId, secretAccessKey },
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ key: string[] }> }
) {
  try {
    const { key: keySegments } = await params;
    const key = keySegments.join("/");

    const denied = () => new NextResponse(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
    if (keySegments.some(part => !part || part === "." || part === ".." || /[\\/:%\x00]/.test(part) || /[. ]$/.test(part))) return denied();
    const [folder] = keySegments;
    const receipt = folder.toLowerCase() === "receipts";
    const restricted = receipt || folder.toLowerCase() === "prescriptions";
    if (restricted) {
      const user = await getSessionUser();
      if (!user) return denied();
      const url = "/api/media/" + key;
      const staff = user.role === "ADMIN" || user.role === (receipt ? "ORDER_MANAGER" : "PHARMACIST");
      const owner = staff || (receipt
        ? await prisma.order.findFirst({ where: { userId: user.id, receiptUrl: url }, select: { id: true } })
        : await prisma.prescription.findFirst({ where: { userId: user.id, imageUrl: url }, select: { id: true } }));
      if (!owner) return denied();
    }

    // 1. Check if file exists locally in public/uploads/
    const localPath = path.join(process.cwd(), "public", "uploads", key);
    if (!restricted) try {
      const fileBuffer = await fs.readFile(localPath);
      const ext = key.split(".").pop()?.toLowerCase() || "jpg";
      const contentType = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
      return new NextResponse(fileBuffer, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      // Local not found, fallback to R2
    }

    // 2. Stream from Cloudflare R2 via authenticated S3 client
    const command = new GetObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
    });

    const response = await r2Client.send(command);
    if (!response.Body) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    const byteArray = await response.Body.transformToByteArray();
    if (restricted) {
      const bytes = key.endsWith(".bin") ? open(Buffer.from(byteArray), key) : Buffer.from(byteArray);
      const type = imageType(bytes);
      if (!type) return denied();
      return new NextResponse(new Uint8Array(bytes), { headers: {
        "Content-Type": type, "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "sandbox",
      } });
    }
    return new NextResponse(Buffer.from(byteArray), {
      headers: {
        "Content-Type": response.ContentType || "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Media proxy error:", error);
    return NextResponse.json({ error: "Failed to load media" }, { status: 404 });
  }
}
