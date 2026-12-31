import React from "react";
import { cookies } from "next/headers";
import { getLocale, translate } from "@/components/storefront/translate";
import { sections, pageSEO } from "@/lib/seo";
import { getFeaturedProducts, getCategories } from "@/services/product-service";
import { CategoryClient } from "@/components/storefront/category-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const locale = getLocale((await cookies()).get("az_lang")?.value);
  const section = Object.hasOwn(sections, slug) ? sections[slug] : undefined;
  if (!section) return { robots: { index: false, follow: true } };
  const name = translate(locale, section);
  return pageSEO("/category/" + slug, name + " | AZ Drug Store", {
    fa: "مشاهده قیمت، موجودی و مشخصات محصولات " + name + " در AZ Drug Store",
    en: "Browse " + name + " at AZ Drug Store. Compare product details, prices and availability.",
    ar: "تصفح " + name + " في AZ Drug Store وقارن المواصفات والأسعار والتوفر.",
  }[locale]);
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  const [products, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  return (
    <CategoryClient
      slug={decodedSlug}
      initialProducts={products}
      categories={categories}
    />
  );
}
