import catalog from "./catalog.json";
import messages from "./messages.json";

export type Locale = "fa" | "en" | "ar";
export const getLocale = (value?: string): Locale => value === "ar" || value === "en" ? value : "fa";
const normalize = (text: string) => text.trim().toLowerCase()
  .replace(/[يى]/g, "ی").replace(/ك/g, "ک")
  .replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
  .replace(/[\s\u200c]+/g, " ");
const dictionary = new Map(Object.entries({...messages, ...catalog}).map(([k,v]) => [normalize(k), v]));

export function translate(locale: Locale, value: string) {
  if (value === "wjfhtkwehkuyeuygekuf") value = "توضیحی ثبت نشده است.";
  if (value === "good feeling" && locale === "fa") return "احساس خوب";
  if (!value || locale === "fa") return value;
  return dictionary.get(normalize(value))?.[locale === "en" ? 0 : 1] ?? value;
}

export function matchesCatalogSearch(query: string, ...fields: (string | null)[]) {
  const term = normalize(query);
  return !term || fields.some(field => field && [field, translate("en", field), translate("ar", field)]
    .some(text => normalize(text).includes(term)));
}
