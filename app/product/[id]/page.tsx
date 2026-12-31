import { cookies } from "next/headers";
import { translate, getLocale } from "@/components/storefront/translate";
import React from "react";
import { origin, pageSEO, jsonLd } from "@/lib/seo";
import { notFound } from "next/navigation";
import {
  getProductByIdOrSlug,
  getRelatedProducts,
  getCategories,
  getBankAccount,
} from "@/services/product-service";
import { ProductDetailClient } from "@/components/storefront/product-detail-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const product = await getProductByIdOrSlug(decodedId);

  const locale = getLocale((await cookies()).get("az_lang")?.value);
  const name = translate(locale, product?.name || "محصول یافت نشد");
  if (!product) return { title: name, robots: { index: false } };
  return pageSEO("/product/" + product.id, name + " | AZ Drug Store",
    translate(locale, product.description || "") || name,
    product.imageUrl.includes("images.unsplash.com") ? undefined : product.imageUrl);
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  const product = await getProductByIdOrSlug(decodedId);

  if (!product) {
    notFound();
  }

  const [relatedProducts, categories, bankAccount] = await Promise.all([
    getRelatedProducts(product.id, product.categoryId, 6),
    getCategories(),
    getBankAccount(),
  ]);

  const locale = getLocale((await cookies()).get("az_lang")?.value);
  const url = origin + "/product/" + product.id;
  const name = translate(locale, product.name);
  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
      "@type": "Product", name, url, sku: product.sku,
      description: translate(locale, product.description || "") || name,
      image: product.imageUrl.includes("images.unsplash.com") ? undefined : new URL(product.imageUrl, origin).href,
      offers: {
        "@type": "Offer", url, priceCurrency: "IRR",
        price: Math.round((product.discountPrice ?? product.price) * 10),
        availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    })} />
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
      categories={categories}
      bankAccount={bankAccount}
    />
    </>
  );
}
