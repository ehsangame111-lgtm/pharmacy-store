import React from "react";
import { cookies } from "next/headers";
import { getLocale, translate } from "@/components/storefront/translate";
import { jsonLd, origin, pageSEO } from "@/lib/seo";
import { getFeaturedProducts, getCategories, getBanners, getBankAccount } from "@/services/product-service";
import { HomeClient } from "@/components/storefront/home-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata() {
  const locale = getLocale((await cookies()).get("az_lang")?.value);
  return pageSEO("/", translate(locale, "AZ Drug Store | داروخانه آنلاین و مرکز مکمل‌های سلامت"), {
    fa: "در داروخانه آنلاین ای زد دراگ استور (AZ Drug Store) قیمت و موجودی مکمل‌ها، ویتامین‌ها، محصولات پوست و مو و تجهیزات پزشکی را بررسی کنید.",
    en: "Browse AZ Drug Store for vitamins, supplements, skin and hair care, and medical supplies. Check prices and availability.",
    ar: "تصفح صيدلية AZ Drug Store للفيتامينات والمكملات والعناية بالبشرة والشعر والمستلزمات الطبية وتحقق من الأسعار والتوفر.",
  }[locale]);
}

export default async function HomePage() {
  const [products, categories, banners, bankAccount] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
    getBanners(),
    getBankAccount(),
  ]);
  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
      "@graph": [
        { "@type": "WebSite", name: "AZ Drug Store", alternateName: "ای زد دراگ استور", url: origin + "/", inLanguage: ["fa","en","ar"], publisher: { "@id": origin + "/#store" } },
        { "@type": "Organization", "@id": origin + "/#store", name: "AZ Drug Store", url: origin + "/", logo: origin + "/br_logo.png" },
      ],
    })} />
    <HomeClient
      initialProducts={products}
      initialCategories={categories}
      initialBanners={banners}
      initialBankAccount={bankAccount}
    />
    </>
  );
}
