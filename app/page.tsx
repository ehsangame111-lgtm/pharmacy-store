import React from "react";
import { getFeaturedProducts, getCategories, getBanners, getBankAccount } from "@/services/product-service";
import { HomeClient } from "@/components/storefront/home-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [products, categories, banners, bankAccount] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
    getBanners(),
    getBankAccount(),
  ]);
  return (
    <HomeClient
      initialProducts={products}
      initialCategories={categories}
      initialBanners={banners}
      initialBankAccount={bankAccount}
    />
  );
}
