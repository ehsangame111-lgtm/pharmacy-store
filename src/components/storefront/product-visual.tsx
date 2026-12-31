import { useLanguage } from "./language";
import Image from "next/image";
import { useState } from "react";
import { Pill, Syringe, HeartPulse, Droplets, Bandage, Cross, SprayCan, Stethoscope } from "lucide-react";

const styles = [
  [/فشارسنج|قلب/, HeartPulse, "text-rose-600 bg-rose-50"],
  [/سوزن|سرنگ|انسولین/, Syringe, "text-sky-700 bg-sky-50"],
  [/اسپری/, SprayCan, "text-teal-700 bg-teal-50"],
  [/دهان|دندان|شوینده|ژل|کرم|شامپو/, Droplets, "text-blue-600 bg-blue-50"],
  [/بند|پد |آتل|پانسمان/, Bandage, "text-violet-600 bg-violet-50"],
  [/قرص|کپسول|ویتامین|مکمل/, Pill, "text-emerald-700 bg-emerald-50"],
  [/تجهیزات|سنج/, Stethoscope, "text-indigo-600 bg-indigo-50"],
  [/.*/, Cross, "text-teal-700 bg-teal-50"],
] as const;

export function ProductVisual({src, name}: {src: string; name: string}) {
  const { t } = useLanguage();
  const [failed, setFailed] = useState(false);
  if (!failed && src && !src.includes("images.unsplash.com/")) {
    return <Image src={src} alt={name} fill sizes="(max-width: 640px) 50vw, 240px"
      className="object-contain p-1.5 motion-safe:transition-transform motion-safe:group-hover:scale-105"
      unoptimized onError={() => setFailed(true)} />;
  }
  const [, Icon, color] = styles.find(([pattern]) => pattern.test(name))!;
  return (
    <div className={`flex h-full flex-col items-center justify-center gap-2 ${color}`}>
      <div className="grid aspect-square w-1/2 place-items-center rounded-full bg-white/80 shadow-sm ring-4 ring-white/40">
        <Icon aria-hidden="true" className="size-1/2" strokeWidth={1.6} />
      </div>
      <span className="text-[10px] text-slate-600">{t("نماد محصول")}</span>
    </div>
  );
}
