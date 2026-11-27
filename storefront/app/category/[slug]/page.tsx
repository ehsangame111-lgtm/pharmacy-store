import React from "react";
import { getFeaturedProducts, getCategories } from "@/services/product-service";
import { CategoryClient } from "@/components/storefront/category-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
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
