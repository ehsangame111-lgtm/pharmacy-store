import { cookies } from "next/headers";
import { translate, getLocale } from "@/components/storefront/translate";
import React, { Suspense } from "react";
import { LoginClient } from "@/components/storefront/login-client";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = getLocale((await cookies()).get("az_lang")?.value);
  return {
    robots: { index: false, follow: false },
    title: translate(locale, "ورود یا عضویت | داروخانه آنلاین تخصصی AZ"),
    description: translate(locale, "ورود و ثبت‌نام در سامانه رسمی دارویی و بهداشتی AZ Drug Store"),
  };
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
