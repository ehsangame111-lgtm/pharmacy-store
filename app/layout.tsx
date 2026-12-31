import { cookies } from "next/headers";
import { translate, getLocale } from "@/components/storefront/translate";
import { LanguageProvider } from "@/components/storefront/language";
import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = getLocale((await cookies()).get("az_lang")?.value);
  return {
    title: translate(locale, "AZ Drug Store | داروخانه آنلاین و مرکز مکمل‌های سلامت"),
    description: translate(locale, "داروخانه آنلاین AZ Drug Store؛ مرجع تخصصی خرید مکمل‌های غذایی و ورزشی اورجینال، ویتامین‌ها و فرآورده‌های مراقبت سلامت خانواده با ارسال سریع به سراسر کشور"),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = (await cookies()).get("az_lang")?.value;
  const locale = lang === "en" || lang === "ar" ? lang : "fa";
  return (
    <html lang={locale} dir={locale === "en" ? "ltr" : "rtl"} className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans selection:bg-sky-200 selection:text-sky-900">
        <Toaster position="top-center" richColors closeButton />
        <LanguageProvider initial={locale}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
