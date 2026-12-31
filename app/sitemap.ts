import type { MetadataRoute } from "next";
import { origin, sections } from "@/lib/seo";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = [
    { url: origin + "/" },
    ...Object.keys(sections).map(slug => ({ url: origin + "/category/" + slug })),
  ];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabaseAdmin.from("Product").select("id,updatedAt")
      .eq("status", "PUBLISHED").order("id").range(offset, offset + 499);
    if (error) throw new Error("Could not read public catalog for sitemap");
    for (const product of data) {
      // Supabase returns timestamps without a timezone. Use the W3C date-only form.
      const lastModified = product.updatedAt?.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
      urls.push({ url: origin + "/product/" + product.id, lastModified });
    }
    if (data.length < 500) return urls;
  }
}
