import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID || "";
const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "";
const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "";
export const R2_BUCKET = process.env.CLOUDFLARE_R2_BUCKET_NAME || "az-drug-store";

export const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId,
    secretAccessKey,
  },
});

/**
 * Upload a file directly to Cloudflare R2
 */
export async function uploadToR2(
  fileBuffer: Buffer | Uint8Array,
  key: string,
  contentType: string = "image/jpeg"
): Promise<{ success: boolean; key: string; url: string }> {
  try {
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
    });

    await r2Client.send(command);

    const publicBase = process.env.CLOUDFLARE_R2_PUBLIC_URL || `https://${R2_BUCKET}.${accountId}.r2.dev`;
    const url = `${publicBase}/${key}`;

    return { success: true, key, url };
  } catch (error) {
    console.error("Cloudflare R2 upload error:", error);
    throw error;
  }
}

/**
 * Retrieve a file buffer directly from Cloudflare R2 using S3Client
 */
export async function getFileBufferFromR2(key: string): Promise<Buffer | null> {
  try {
    const cleanKey = key
      .replace(/^https?:\/\/[^/]+\//, "")
      .replace(/^\/+/, "")
      .replace(/^api\/media\//, "")
      .replace(/^uploads\//, "");

    const command = new GetObjectCommand({
      Bucket: R2_BUCKET,
      Key: cleanKey,
    });

    const response = await r2Client.send(command);
    if (!response.Body) return null;
    const byteArray = await response.Body.transformToByteArray();
    return Buffer.from(byteArray);
  } catch (error) {
    console.warn("Cloudflare R2 GetObject warning:", error);
    return null;
  }
}

/**
 * Generate a pre-signed URL for direct client-side upload to Cloudflare R2
 */
export async function getPresignedR2UploadUrl(
  key: string,
  contentType: string,
  expiresInSeconds: number = 3600
): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: R2_BUCKET,
    Key: key,
    ContentType: contentType,
  });

  return await getSignedUrl(r2Client, command, { expiresIn: expiresInSeconds });
}

/**
 * Generate a pre-signed URL for private viewing (e.g., patient prescriptions)
 */
export async function getPresignedR2ViewUrl(
  key: string,
  expiresInSeconds: number = 7200
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: R2_BUCKET,
    Key: key,
  });

  return await getSignedUrl(r2Client, command, { expiresIn: expiresInSeconds });
}

/**
 * Test Cloudflare R2 connection
 */
export async function testR2Connection(): Promise<boolean> {
  try {
    const command = new ListObjectsV2Command({
      Bucket: R2_BUCKET,
      MaxKeys: 1,
    });
    await r2Client.send(command);
    return true;
  } catch (err) {
    console.error("Cloudflare R2 test connection failed:", err);
    return false;
  }
}
