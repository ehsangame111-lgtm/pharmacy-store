"use client";

import { matchesCatalogSearch } from "./translate";
import { useLanguage } from "./language";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  ShoppingCart,
  User,
  Heart,
  X,
  ChevronDown,
  LayoutGrid,
  Pill,
  Sparkles,
  Activity,
  Droplets,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Filter,
  Check,
  Trash2,
  MapPin,
  Eye
} from "lucide-react";
import { FormattedProduct } from "@/services/product-service";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";

import { toast } from "sonner";

interface CategoryClientProps {
  slug: string;
  initialProducts: FormattedProduct[];
  categories: import("@/services/product-service").CategoryItem[];
}

export function CategoryClient({ slug, initialProducts, categories }: CategoryClientProps) {
  const { t, formatToman } = useLanguage();
  const [products] = useState<FormattedProduct[]>(initialProducts);
  const [selectedCat, setSelectedCat] = useState<string>(slug || "all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc" | "popular">("newest");

  // Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Wishlist
  const [wishlist, setWishlist] = useState<FormattedProduct[]>([]);

  // Cities
  const [cities, setCities] = useState([
    { id: "tehran", name: "تهران", province: "تهران", deliveryFee: 45000, estimatedHours: t("۱ الی ۳ ساعت (اکسپرس)"), isActive: true }
  ]);
  const [selectedCity, setSelectedCity] = useState("تهران");
  const [isLocationOpen, setIsLocationOpen] = useState(false);

  const cartStore = useCartStore();
  const totalItems = cartStore.items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    fetch("/api/cities")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.cities?.length > 0) {
          setCities(d.cities);
          setSelectedCity(d.cities[0].name);
        }
      })
      .catch(() => {});

    const restore = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("az_wishlist");
        if (saved) setWishlist(JSON.parse(saved));
      } catch {}
    });
    return () => cancelAnimationFrame(restore);
  }, []);

  const toggleWishlist = (product: FormattedProduct, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      let next: FormattedProduct[];
      if (exists) {
        next = prev.filter((p) => p.id !== product.id);
        toast.info(`«${t(product.name)}» ${t("از لیست علاقه‌مندی‌ها حذف شد.")}`);
      } else {
        next = [product, ...prev];
        toast.success(`«${t(product.name)}» ${t("به لیست علاقه‌مندی‌ها اضافه شد.")}`);
      }
      try {
        localStorage.setItem("az_wishlist", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleAddToCart = (product: FormattedProduct) => {
    cartStore.addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      discountPrice: product.discountPrice,
      imageUrl: product.imageUrl,
      requiresPrescription: false,
    });
    toast.success(`${t(product.name)} • ${t("به سبد خرید افزوده شد")}`, {
      description: `${t("مبلغ")}: ${formatToman(product.discountPrice ?? product.price)}`,
    });
  };

  const categoryBoxes = [
    { id: "all", name: t("همه دسته‌بندی‌ها"), desc: t("کل داروها و مکمل‌ها"), icon: LayoutGrid, matchKeywords: [] },
    { id: "vitamins", name: t("ویتامین و مواد معدنی"), desc: t("ب کمپلکس، مولتی ویتامین"), icon: Pill, matchKeywords: ["ویتامین", "معدنی", "b12"] },
    { id: "skin-hair", name: t("مکمل پوست، مو و ناخن"), desc: t("زینک، بیوتین، پیگمادرم"), icon: Sparkles, matchKeywords: ["پوست", "مو", "ناخن", "آرگان", "زینک"] },
    { id: "sports", name: t("ورزشی و چربی‌سوز"), desc: t("ال کارنیتین، آمینو اسید"), icon: Activity, matchKeywords: ["ورزش", "کارنیتین", "چربی"] },
    { id: "face-care", name: t("شوینده و آبرسان صورت"), desc: t("هیالورونیک، میسلار واتر"), icon: Droplets, matchKeywords: ["آبرسان", "شوینده", "پاک‌کننده", "صورت"] },
    { id: "orthopedic", name: t("تجهیزات و ارتوپدی"), desc: t("پد طبی، ساپورت و پانسمان"), icon: ShieldCheck, matchKeywords: ["ارتوپدی", "پد", "تجهیزات", "زخم"] },
  ];

  const currentCategory = categoryBoxes.find((b) => b.id === selectedCat) || {
    id: selectedCat,
    name: categories.find((c) => c.slug === selectedCat || c.id === selectedCat)?.name || t("دسته‌بندی دارویی"),
    desc: t("محصولات استاندارد با تأییدیه وزارت بهداشت"),
    icon: LayoutGrid,
    matchKeywords: [],
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      matchesCatalogSearch(searchQuery, p.name, p.brand, p.category);

    if (selectedCat === "all") return matchesSearch;

    const box = categoryBoxes.find((b) => b.id === selectedCat);
    if (box && box.matchKeywords.length > 0) {
      const matchesBox = box.matchKeywords.some(
        (kw) =>
          p.category.toLowerCase().includes(kw) ||
          p.name.toLowerCase().includes(kw)
      );
      return matchesSearch && matchesBox;
    }

    const matchesCategory =
      p.categoryId === selectedCat ||
      p.category === currentCategory.name;

    return matchesSearch && matchesCategory;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const priceA = a.discountPrice ?? a.price;
    const priceB = b.discountPrice ?? b.price;
    if (sortBy === "price-asc") return priceA - priceB;
    if (sortBy === "price-desc") return priceB - priceA;
    if (sortBy === "popular") return b.rating - a.rating;
    return 0; // default newest
  });

  const CategoryIcon = currentCategory.icon;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col antialiased selection:bg-[#00B074] selection:text-white">
      
      {/* 1. HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          
          {/* Logo & Delivery City */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            <Link href="/" className="flex items-center gap-2.5 group cursor-pointer">
              <div className="relative w-10 h-10 shrink-0 group-hover:scale-105 transition-transform">
                <Image src="/br_logo.png" alt="AZ Drug Store" fill className="object-contain" priority unoptimized />
              </div>
              <span className="text-xl sm:text-2xl font-black text-[#00B074] tracking-tight font-sans">
                AZ DRUG STORE
              </span>
            </Link>

            {/* City Location */}
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setIsLocationOpen(!isLocationOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-2xl hover:bg-slate-50 border border-slate-200/80 text-start cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#00B074]" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold">{t("موقعیت تحویل")}</span>
                  <span className="text-xs font-bold text-slate-800">{t(selectedCity)}</span>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isLocationOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50">
                  <p className="text-[11px] font-bold text-slate-400 px-3 py-1.5">{t("شهرهای فعال:")}</p>
                  {cities.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setSelectedCity(c.name);
                        setIsLocationOpen(false);
                      }}
                      className="w-full text-start p-2.5 rounded-xl text-xs font-bold hover:bg-slate-50 flex items-center justify-between"
                    >
                      <span>{t(c.name)} ({t(c.estimatedHours || "")})</span>
                      {selectedCity === c.name && <Check className="w-3.5 h-3.5 text-[#00B074]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl mx-2 hidden sm:block">
            <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-full h-11 px-3">
              <Search className="w-4 h-4 text-slate-400 ml-2" />
              <input
                type="text"
                placeholder={t("جستجو در این دسته‌بندی...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-800 focus:outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Cart */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
              title={t("سبد خرید")}
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#FF3B30] text-white text-[10px] font-bold flex items-center justify-center">
                {totalItems}
              </span>
            </button>

            {/* Wishlist */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="relative w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-rose-600 cursor-pointer"
              title={t("علاقه‌مندی‌ها")}
            >
              <Heart className={`w-5 h-5 ${wishlist.length > 0 ? "fill-rose-500 text-rose-500" : ""}`} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* User Profile */}
            <Link
              href="/profile"
              className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-[#00B074] transition-colors cursor-pointer"
              title={t("پروفایل کاربری و سفارش‌ها")}
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Home Back */}
            <Link
              href="/"
              className="h-10 px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span className="hidden sm:inline">{t("بازگشت به خانه")}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 2. CATEGORY HERO BANNER & BREADCRUMBS */}
      <div className="bg-gradient-to-b from-blue-50/60 to-transparent py-8 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs text-slate-400 font-bold">
            <Link href="/" className="hover:text-[#00B074] transition-colors">{t("صفحه اصلی")}</Link>
            <span>/</span>
            <span className="text-slate-600">{t("دسته‌بندی‌های کالا")}</span>
            <span>/</span>
            <span className="text-[#00B074]">{t(currentCategory.name)}</span>
          </nav>

          {/* Banner Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#00B074]/10 text-[#00B074] flex items-center justify-center shrink-0">
                <CategoryIcon className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {t(currentCategory.name)}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {currentCategory.desc} {t("— کلیه اقلام دارای بارکد اصالت و بچ ساخت معتبر می‌باشند.")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="px-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 block font-medium">{t("موجودی کاتالوگ")}</span>
                <span className="text-base font-black text-[#00B074] font-mono">
                  {filteredProducts.length} {t("محصول")}
                </span>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-2 scrollbar-none">
            {categoryBoxes.map((box) => {
              const Icon = box.icon;
              const isSelected = selectedCat === box.id;
              return (
                <button
                  key={box.id}
                  onClick={() => setSelectedCat(box.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-slate-900 text-white shadow-md shadow-slate-900/20 scale-[1.02]"
                      : "bg-white border border-slate-200 text-slate-700 hover:border-slate-400"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{box.name}</span>
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* 3. MAIN CATALOG VIEW */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Controls: Sort and Count */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <Filter className="w-4 h-4 text-slate-400" />
            <span>{t("نمایش تمام")} {sortedProducts.length} {t("کالای موجود در این بخش")}</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="text-slate-400">{t("مرتب‌سازی:")}</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-[#00B074] cursor-pointer"
            >
              <option value="newest">{t("جدیدترین محصولات")}</option>
              <option value="price-asc">{t("ارزان‌ترین قیمت")}</option>
              <option value="price-desc">{t("گران‌ترین قیمت")}</option>
              <option value="popular">{t("بیشترین امتیاز / پرفروش")}</option>
            </select>
          </div>
        </div>

        {/* Product Grid (All products in this category without limitation) */}
        {sortedProducts.length === 0 ? (
          <div className="text-center py-20 p-8 rounded-3xl bg-white border border-slate-200 space-y-3">
            <Search className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">{t("دارویی با این مشخصات یافت نشد")}</h3>
            <p className="text-xs text-slate-400">{t("لطفاً عبارت جستجو یا دسته‌بندی دیگری را امتحان کنید.")}</p>
            <button
              onClick={() => {
                setSelectedCat("all");
                setSearchQuery("");
              }}
              className="text-xs font-bold text-[#00B074] hover:underline cursor-pointer"
            >
              {t("مشاهده تمام داروها")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {sortedProducts.map((product) => {
              const effectivePrice = product.discountPrice ?? product.price;
              const isItemWishlisted = wishlist.some((w) => w.id === product.id);
              const isAvailable = product.inStock && (product.stock ?? 10) > 0;

              return (
                <div
                  key={product.id}
                  className="group rounded-3xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-300 p-3.5 flex flex-col justify-between"
                >
                  <div>
                    {/* Badge & Wishlist */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/60">
                        {t(product.badge || "").trim() || t("اورجینال")}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleWishlist(product, e)}
                        className="w-7 h-7 rounded-full bg-slate-50 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer text-slate-400 hover:text-rose-500"
                        title={t("نشان کردن در علاقه‌مندی‌ها")}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isItemWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
                      </button>
                    </div>

                    {/* Image */}
                    <Link href={`/product/${product.id}`} className="block">
                      <div className="w-full h-36 rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden mb-2.5 relative group-hover:scale-102 transition-transform duration-300 border border-slate-100 cursor-pointer">
                        <Image
                          src={product.imageUrl}
                          alt={t(product.name)}
                          fill
                          sizes="(max-width: 768px) 50vw, 20vw"
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    </Link>

                    {/* Category & Brand */}
                    <p className="text-[10px] text-slate-400 font-medium truncate mb-0.5">
                      {t(product.brand || product.category)}
                    </p>

                    {/* Title */}
                    <Link href={`/product/${product.id}`} className="block">
                      <h3 className="text-xs font-bold text-slate-800 line-clamp-2 leading-relaxed mb-2 hover:text-[#00B074] transition-colors h-9 cursor-pointer">
                        {t(product.name)}
                      </h3>
                    </Link>

                    {/* Stock Status Badge (Mandatory Requirement) */}
                    <div className="mb-2">
                      {isAvailable ? (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 w-fit">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>{t("موجودی:")} {product.stock ?? 10} {t("عدد")}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-200/60 w-fit">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          <span>{t("اتمام موجودی (ناموجود)")}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Price & Add to Cart */}
                  <div className="pt-2.5 border-t border-slate-100 space-y-2">
                    <div className="flex items-baseline justify-between text-end">
                      <span className="text-[10px] text-slate-400">{t("قیمت:")}</span>
                      <span className="text-xs sm:text-sm font-black text-slate-900 font-mono">
                        {formatToman(effectivePrice)}
                      </span>
                    </div>

                    {/* Add to Cart & Product Specifications Actions */}
                    <div className="flex items-center gap-1.5">
                      {isAvailable ? (
                        <Button
                          variant="primary"
                          size="sm"
                          className="flex-1 rounded-2xl text-[11px] sm:text-xs font-bold bg-[#00B074] hover:bg-[#009b66] text-white h-9 shadow-md shadow-emerald-500/20 active:scale-95 cursor-pointer flex items-center justify-center gap-1 transition-all"
                          onClick={() => handleAddToCart(product)}
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>{t("افزودن")}</span>
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={true}
                          className="flex-1 rounded-2xl text-[11px] sm:text-xs font-bold bg-slate-100 text-slate-400 border-slate-200 h-9 cursor-not-allowed flex items-center justify-center gap-1"
                        >
                          <span>{t("ناموجود")}</span>
                        </Button>
                      )}

                      <Link
                        href={`/product/${product.id}`}
                        title={t("مشاهده مشخصات کامل دارو")}
                        className="h-9 px-2.5 sm:px-3 rounded-2xl border border-slate-200 hover:border-[#00B074] bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#00B074] flex items-center justify-center gap-1 text-[11px] sm:text-xs font-bold transition-all active:scale-95 shadow-xs flex-shrink-0 cursor-pointer group"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#00B074] transition-colors" />
                        <span className="text-[11px] font-bold">{t("مشخصات")}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* 4. SLIDE-OVER CART DRAWER (Opens from LEFT) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />
          <div className="fixed top-0 bottom-0 left-0 w-full max-w-lg bg-white h-full shadow-2xl flex flex-col p-5 sm:p-6 animate-in slide-in-from-left duration-300 overflow-y-auto z-10">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">{t("سبد خرید داروخانه")}</h3>
                  <p className="text-[11px] text-slate-400">{totalItems} {t("قلم کالا")}</p>
                </div>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cartStore.items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 py-16">
                <ShoppingCart className="w-12 h-12 text-slate-300" />
                <p className="text-sm font-bold text-slate-700">{t("سبد خرید شما خالی است.")}</p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-6 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-bold"
                >
                  {t("ادامه خرید")}
                </button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 py-4 space-y-3">
                {cartStore.items.map((item) => (
                  <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                    <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 shrink-0 relative overflow-hidden">
                      <Image src={item.imageUrl || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200"} alt={t(item.name)} fill className="object-cover" unoptimized />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{t(item.name)}</h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {formatToman(item.discountPrice ?? item.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => cartStore.updateQuantity(item.productId, item.quantity - 1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs font-bold"
                      >
                        -
                      </button>
                      <span className="text-xs font-mono font-bold w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => cartStore.updateQuantity(item.productId, item.quantity + 1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cartStore.items.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex justify-between text-sm font-bold">
                  <span>{t("مجموع قابل پرداخت:")}</span>
                  <span className="font-mono text-base text-[#00B074]">{formatToman(cartStore.getTotalPriceToman())}</span>
                </div>
                <Link
                  href="/"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25"
                >
                  <span>{t("ادامه فرایند تسویه‌حساب در صفحه اصلی")}</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. SLIDE-OVER WISHLIST DRAWER (Opens from LEFT) */}
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in">
          <div className="absolute inset-0" onClick={() => setIsWishlistOpen(false)} />
          <div className="fixed top-0 bottom-0 left-0 w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-5 sm:p-6 animate-in slide-in-from-left duration-300 overflow-y-auto z-50">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
                  <Heart className="w-5 h-5 fill-rose-500" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">{t("لیست علاقه‌مندی‌ها")}</h3>
                  <p className="text-[10px] text-slate-400 font-mono">{wishlist.length} {t("داروی نشان‌شده")}</p>
                </div>
              </div>
              <button
                onClick={() => setIsWishlistOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {wishlist.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-16 text-center space-y-3">
                <Heart className="w-12 h-12 text-rose-300" />
                <h4 className="text-sm font-bold text-slate-800">{t("لیست علاقه‌مندی‌های شما خالی است")}</h4>
                <p className="text-xs text-slate-400">{t("داروهای مورد نظرتان را با آیکون قلب نشان کنید.")}</p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto py-4 space-y-3 divide-y divide-slate-100">
                {wishlist.map((item) => (
                  <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 shrink-0 relative overflow-hidden">
                      <Image src={item.imageUrl || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200"} alt={t(item.name)} fill className="object-cover" unoptimized />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{t(item.name)}</h4>
                      <p className="text-[10px] text-slate-400 truncate">{t(item.category)}</p>
                      <div className="text-xs font-black text-slate-900 font-mono mt-1">
                        {formatToman(item.discountPrice ?? item.price)}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        disabled={!item.inStock || (item.stock !== undefined && item.stock <= 0)}
                        onClick={() => {
                          handleAddToCart(item);
                          toast.success(`${t(item.name)} • ${t("به سبد خرید افزوده شد")}`);
                        }}
                        className="h-8 px-2.5 text-[11px] font-bold bg-[#00B074] hover:bg-emerald-600 text-white rounded-xl cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 ml-1" />
                        <span>{t("خرید")}</span>
                      </Button>
                      <button
                        onClick={() => toggleWishlist(item)}
                        className="text-[10px] text-rose-500 hover:text-rose-700 flex items-center justify-center gap-1 cursor-pointer py-0.5"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{t("حذف")}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. FOOTER */}
      <footer className="mt-auto bg-slate-900 text-slate-300 py-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <p className="text-sm font-bold text-white">{t("AZ Drug Store — داروخانه آنلاین و مرکز توزیع مکمل‌های تخصصی")}</p>
          <p className="text-xs text-slate-500">{t("تمامی داروها دارای مجوز رسمی، استعلام اصالت از سامانه تی‌تک و نظارت دکتر داروساز می‌باشند.")}</p>
        </div>
      </footer>

    </div>
  );
}
