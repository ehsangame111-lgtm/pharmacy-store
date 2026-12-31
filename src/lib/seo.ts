import type { Metadata } from "next";

export const origin = "https://pharmacy-store-pharmacy-store.netlify.app";
export const sections: Record<string,string> = {
  all: "همه دسته‌بندی‌ها", vitamins: "ویتامین و مواد معدنی",
  "skin-hair": "مکمل پوست، مو و ناخن", sports: "ورزشی و چربی‌سوز",
  "face-care": "شوینده و آبرسان صورت", orthopedic: "تجهیزات و ارتوپدی",
};

export function pageSEO(path: string, title: string, description: string, image = "/br_logo.png"): Metadata {
  const url = origin + path;
  const images = [new URL(image, origin).href];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "website", siteName: "AZ Drug Store", title, description, url, images },
    twitter: { card: "summary", title, description, images },
  };
}

export function jsonLd(data: object) {
  return { __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") };
}
