"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useMounted } from "./use-mounted";
import { Languages } from "lucide-react";
import { translate, type Locale } from "./translate";
import { formatToman as original } from "@/lib/utils";

const Language = createContext<Locale>("fa");
export function useLanguage() {
  const locale = useContext(Language);
  function t(value: string) {
    return translate(locale, value);
  }
  function formatToman(price: Parameters<typeof original>[0]) {
    if (locale === "fa") return original(price);
    return new Intl.NumberFormat(locale).format(Number(price ?? 0)) + (locale === "ar" ? " تومان" : " Toman");
  }
  return { locale, t, formatToman };
}

export function LanguageProvider({initial, children}: {initial: Locale; children: ReactNode}) {
  const router = useRouter();
  const ready = useMounted();
  const [locale, setLocale] = useState(initial);
  return <Language.Provider value={locale}>
    <div className="flex justify-end border-b border-emerald-100 bg-emerald-50 px-4 py-1 text-emerald-900 sm:px-[5%]">
      <label className="flex items-center gap-1 text-sm font-semibold">
        <Languages size={16} aria-hidden="true" />
        <select disabled={!ready} className="min-h-8 cursor-pointer rounded-lg bg-transparent px-2 focus-visible:outline-emerald-700"
          aria-label={{fa:"زبان", en:"Language", ar:"اللغة"}[locale]} value={locale}
          onChange={event => {
            const next = event.target.value as Locale;
            document.cookie = "az_lang=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax";
            document.documentElement.lang = next;
            document.documentElement.dir = next === "en" ? "ltr" : "rtl";
            setLocale(next);
            router.refresh();
          }}>
          <option value="fa" lang="fa">فارسی</option>
          <option value="en" lang="en">English</option>
          <option value="ar" lang="ar">العربية</option>
        </select>
      </label>
    </div>
    {children}
  </Language.Provider>;
}
