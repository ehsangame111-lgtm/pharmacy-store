"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import type { FormattedProduct } from "@/services/product-service";
import { useLanguage } from "./language";
import { ProductVisual } from "./product-visual";

type Props = {
  query: string;
  onChange: (value: string) => void;
  results: FormattedProduct[];
  placeholder: string;
};

export function ProductSearch({query, onChange, results, placeholder}: Props) {
  const {t, formatToman} = useLanguage();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const items = results.slice(0, 5);
  const visible = open && !!query.trim();
  const selected = visible && items[active] ? id + "-" + active : undefined;

  function close() {
    setOpen(false);
    setActive(-1);
  }
  function showResults() {
    close();
    input.current?.blur();
    document.getElementById("products-section")?.scrollIntoView({block: "start"});
  }

  return (
    <div className="flex min-w-0 flex-1 items-center"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}>
      <input ref={input} role="combobox" aria-label={placeholder} autoComplete="off"
        aria-autocomplete="list" aria-controls={visible ? id : undefined}
        aria-expanded={visible} aria-activedescendant={selected}
        placeholder={placeholder} value={query}
        className="min-w-0 flex-1 bg-transparent px-2 text-xs font-medium text-slate-800 outline-none placeholder:text-slate-400 sm:text-sm"
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
        onChange={event => {
          onChange(event.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape") close();
          if (event.key === "Enter") {
            event.preventDefault();
            if (selected) document.getElementById(selected)?.click();
            else showResults();
          }
          if (query.trim() && items.length && ["ArrowDown","ArrowUp"].includes(event.key)) {
            event.preventDefault();
            const next = event.key === "ArrowDown" ? (active+1)%items.length
              : active <= 0 ? items.length-1 : active-1;
            setOpen(true);
            setActive(next);
            requestAnimationFrame(() => document.getElementById(id+"-"+next)?.scrollIntoView({block:"nearest"}));
          }
        }}
      />
      {query && <button type="button" className="p-2 text-slate-500" aria-label={t("پاک کردن جستجو")}
        onClick={() => { onChange(""); close(); input.current?.focus(); }}><X size={16}/></button>}
      <button type="button" onClick={showResults} aria-label={t("جستجو")}
        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-[#00B074] text-white hover:bg-emerald-700 sm:size-9">
        <Search size={16}/>
      </button>
      {visible && <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-start shadow-xl"
        onMouseDown={event => event.preventDefault()}>
        <div id={id} role="listbox" aria-label={t("نتایج جستجو")} className="max-h-[42dvh] overflow-y-auto overscroll-contain p-1">
          {items.map((p,i) => (
            <Link key={p.id} href={"/product/"+p.id} prefetch={false} onClick={close}
              id={id+"-"+i} role="option" aria-selected={active===i} tabIndex={-1}
              className="flex items-center gap-3 rounded-xl p-2 text-sm text-slate-800 hover:bg-slate-50 aria-selected:bg-emerald-50">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-white">
                <ProductVisual key={p.imageUrl} src={p.imageUrl} name={t(p.name)}/>
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold">{t(p.name)}</span>
                <span className="text-xs text-emerald-700">{formatToman(p.discountPrice ?? p.price)}</span>
              </span>
            </Link>
          ))}
        </div>
        {items.length ? <button type="button" onClick={showResults}
          className="w-full cursor-pointer bg-emerald-50 py-3 text-sm font-bold text-emerald-800">
          {t("نتایج جستجو")} ({results.length})
        </button> : <p role="status" className="p-4 text-sm text-slate-600">{t("دارویی در این دسته‌بندی یافت نشد.")}</p>}
      </div>}
    </div>
  );
}
