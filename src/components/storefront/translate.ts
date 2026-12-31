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
  const clean = (s: string) => normalize(s).replace(/[\u064B-\u065Fـ]/g, "").replace(/[أإآ]/g, "ا");
  const term = clean(query);
  if (!term) return true;
  const values = fields.flatMap(field => field
    ? [field, translate("en", field), translate("ar", field)].map(clean)
    : []);
  return term.split(" ").every(word => values.some(value => value.includes(word)))
    || values.some(value => value.replaceAll(" ", "").includes(term.replaceAll(" ", "")));
}
