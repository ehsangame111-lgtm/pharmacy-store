import { cookies } from "next/headers";
import { translate, getLocale } from "@/components/storefront/translate";
import React, { Suspense } from "react";
import { ProfileClient } from "@/components/storefront/profile-client";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = getLocale((await cookies()).get("az_lang")?.value);
  return {
    robots: { index: false, follow: false },
    title: translate(locale, "حساب کاربری و پیگیری سفارش‌ها | داروخانه آنلاین تخصصی AZ"),
    description: translate(locale, "مشاهده سوابق خرید، وضعیت تحویل سفارش‌ها و ویرایش اطلاعات کاربری"),
  };
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      <ProfileClient />
    </Suspense>
  );
}
