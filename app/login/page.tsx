import React, { Suspense } from "react";
import { LoginClient } from "@/components/storefront/login-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ورود یا عضویت | داروخانه آنلاین تخصصی AZ",
  description: "ورود و ثبت‌نام در سامانه رسمی دارویی و بهداشتی AZ Drug Store",
};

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
