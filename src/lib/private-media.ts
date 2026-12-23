import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { uploadToR2 } from "./r2";

function key(context: string) {
  const secret = process.env.PRIVATE_MEDIA_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Missing private media secret");
  return createHmac("sha256", secret).update(context).digest();
}

export function receiptProof(url: string) {
  return createHmac("sha256", key("receipt")).update(url).digest("hex");
}

export function ownsReceipt(request: NextRequest, url: string) {
  const proof = request.cookies.get("az_receipt")?.value;
  return !!proof && proof === receiptProof(url);
}

export function seal(bytes: Buffer, path: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key("media-v1"), iv);
  cipher.setAAD(Buffer.from(path));
  const body = Buffer.concat([cipher.update(bytes), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
}

export function open(bytes: Buffer, path: string) {
  const cipher = createDecipheriv("aes-256-gcm", key("media-v1"), bytes.subarray(0,12));
  cipher.setAAD(Buffer.from(path));
  cipher.setAuthTag(bytes.subarray(12,28));
  return Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]);
}

export function imageType(bytes: Buffer) {
  if (bytes.subarray(0,8).toString("hex") === "89504e470d0a1a0a") return "image/png";
  if (bytes.subarray(0,3).toString("hex") === "ffd8ff") return "image/jpeg";
  if (bytes.toString("ascii",0,4) === "RIFF" && bytes.toString("ascii",8,12) === "WEBP") return "image/webp";
  return null;
}

export async function uploadPrivate(file: FormDataEntryValue | null, folder: "receipts" | "prescriptions") {
  if (!(file instanceof File) || file.size > 5 * 1024 * 1024) return null;
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!imageType(bytes) || imageType(bytes) !== file.type) return null;
  const path = folder + "/" + crypto.randomUUID() + ".bin";
  await uploadToR2(seal(bytes, path), path, "application/octet-stream");
  return "/api/media/" + path;
}
