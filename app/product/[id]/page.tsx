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

  if (!product) {
    return {
      title: "محصول یافت نشد | داروخانه آنلاین AZ",
    };
  }

  return {
    title: `${product.name} | داروخانه آنلاین تخصصی AZ`,
    description:
      product.description ||
      `خرید اینترنتی ${product.name} با تضمین ۱۰۰٪ اصالت دارو و ارسال سریع از داروخانه آنلاین AZ`,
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
