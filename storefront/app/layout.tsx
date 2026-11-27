import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "AZ Drug Store | داروخانه آنلاین و مرکز مکمل‌های سلامت",
  description: "داروخانه آنلاین AZ Drug Store؛ مرجع تخصصی خرید مکمل‌های غذایی و ورزشی اورجینال، ویتامین‌ها و فرآورده‌های مراقبت سلامت خانواده با ارسال سریع به سراسر کشور",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans selection:bg-sky-200 selection:text-sky-900">
        <Toaster position="top-center" richColors closeButton />
        {children}
      </body>
    </html>
  );
}
