import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format price in Iranian Toman (تومان)
 */
export function formatToman(price: number | string | null | undefined): string {
  if (price === null || price === undefined) return "۰ تومان";
  const num = typeof price === "string" ? parseFloat(price) : price;
  return new Intl.NumberFormat("fa-IR").format(num) + " تومان";
}

/**
 * Format price in Iranian Rial (ریال)
 */
export function formatRial(tomanPrice: number | string | null | undefined): string {
  if (tomanPrice === null || tomanPrice === undefined) return "۰ ریال";
  const num = typeof tomanPrice === "string" ? parseFloat(tomanPrice) : tomanPrice;
  return new Intl.NumberFormat("fa-IR").format(num * 10) + " ریال";
}

export function toPersianDigits(n: number | string): string {
  const farsiDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return n.toString().replace(/\d/g, (x) => farsiDigits[parseInt(x, 10)]);
}
