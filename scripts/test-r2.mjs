import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";

const client = new S3Client({
  region: "auto",
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT || "",
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || "",
  },
});

async function main() {
  try {
    const res = await client.send(new ListObjectsV2Command({ Bucket: "az-drug-store", MaxKeys: 5 }));
    console.log("✅ Cloudflare R2 Connection Successful! Bucket: az-drug-store");
    console.log("Bucket contents:", res.Contents ? res.Contents.length : 0, "objects");
  } catch (e) {
    console.error("❌ Cloudflare R2 error:", e.message);
  }
}

main();
