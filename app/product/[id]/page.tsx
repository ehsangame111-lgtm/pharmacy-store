import { cookies } from "next/headers";
import { translate, getLocale } from "@/components/storefront/translate";
import React from "react";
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
  return {
    title: name + " | " + translate(locale, "داروخانه آنلاین AZ"),
    description: translate(locale, product?.description || "") || name,
  };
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

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
      categories={categories}
      bankAccount={bankAccount}
    />
  );
}
