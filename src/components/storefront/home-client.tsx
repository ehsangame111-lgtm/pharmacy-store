"use client";
import { matchesCatalogSearch } from "./translate";
import { useLanguage } from "./language";
import { ProductVisual } from "./product-visual";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  ShoppingCart,
  User,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  CheckCircle,
  Plus,
  Minus,
  X,
  Pill,
  Droplets,
  Activity,
  Award,
  Truck,
  Building2,
  Copy,
  UploadCloud,
  Check,
  ShieldCheck,
  PhoneCall,
  HeartPulse,
  LayoutGrid,
  Thermometer,
  Clock,
  MapPin,
  Store,
  ChevronDown,
  Heart,
  Menu,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Tag,
  Shield,
  Phone,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/stores/cart-store";
import { useAuthStore } from "@/stores/auth-store";
import { FormattedProduct, FormattedBanner, BankAccountInfo } from "@/services/product-service";

import { toast } from "sonner";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
}

interface HomeClientProps {
  initialProducts: FormattedProduct[];
  initialCategories?: CategoryItem[];
  initialBanners?: FormattedBanner[];
  initialBankAccount?: BankAccountInfo | null;
}

export function HomeClient({
  initialProducts,
  initialCategories = [],
  initialBanners = [],
  initialBankAccount = null,
}: HomeClientProps) {
  const { t, formatToman } = useLanguage();
  const [products] = useState<FormattedProduct[]>(initialProducts);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [categories] = useState<CategoryItem[]>(initialCategories);
  const [banners] = useState<FormattedBanner[]>(
    initialBanners && initialBanners.length > 0
      ? initialBanners
      : [
        {
          id: "default-1",
          title: "داروهای با کیفیت برای زندگی سالم‌تر",
          subtitle: "تخفیف ویژه تا ۱۰٪ در تمام محصولات منتخب",
          badge: "ویژه این ماه",
          tagText: "سلامت شما اولویت ماست",
          buttonText: "همین حالا خرید کنید",
          buttonLink: "/category/all",
          imageUrl: "/banners/ad-vitamins.png",
          isActive: true,
          sortOrder: 1,
        },
      ]
  );
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // Auto-advance banner carousel every 6 seconds
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [banners.length]);

  const handlePrevBanner = () => {
    setCurrentBannerIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNextBanner = () => {
    setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
  };

  const banner = banners[currentBannerIndex] || banners[0];
  const activeBanner = { ...banner, title: t(banner.title), subtitle: t(banner.subtitle || ""), badge: t(banner.badge || ""), tagText: t(banner.tagText || ""), buttonText: t(banner.buttonText || "") };
  const titleParts = activeBanner.title.match(/^(.+?) (برای .{2,24})$/u);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Header States & Wishlist
  const [, setSelectedLocation] = useState("تهران");
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);

  // Delivery Cities from Database (Currently only Tehran)
  const [cities, setCities] = useState([
    { id: "tehran", name: "تهران", province: "تهران", deliveryFee: 45000, estimatedHours: t("۱ الی ۳ ساعت (اکسپرس)"), isActive: true }
  ]);
  const [selectedCity, setSelectedCity] = useState("تهران");

  // Wishlist States (Persisted in localStorage)
  const [wishlist, setWishlist] = useState<FormattedProduct[]>([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  useEffect(() => {
    fetch("/api/cities")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.cities && d.cities.length > 0) {
          setCities(d.cities);
          setSelectedCity(d.cities[0].name);
          setSelectedLocation(d.cities[0].name);
        }
      })
      .catch(() => { });

    const restore = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("az_wishlist");
        if (saved) setWishlist(JSON.parse(saved));
      } catch { }
    });
    return () => cancelAnimationFrame(restore);
  }, []);

  const toggleWishlist = (product: FormattedProduct, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      let updated: FormattedProduct[];
      if (exists) {
        updated = prev.filter((p) => p.id !== product.id);
        toast.info(`«${t(product.name)}» ${t("از لیست علاقه‌مندی‌ها حذف شد.")}`);
      } else {
        updated = [product, ...prev];
        toast.success(`«${t(product.name)}» ${t("به لیست علاقه‌مندی‌ها اضافه شد.")}`);
      }
      try {
        localStorage.setItem("az_wishlist", JSON.stringify(updated));
      } catch { }
      return updated;
    });
  };

  // Detailed Checkout States
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3 | 4>(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [completedTotal, setCompletedTotal] = useState(0);
  const [completedOrderNumber, setCompletedOrderNumber] = useState<string | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<import("./profile-client").AddressRecord[]>([]);

  useEffect(() => {
    fetch("/api/user/addresses")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && Array.isArray(d.addresses)) {
          setSavedAddresses(d.addresses);
          const def = d.addresses.find((a: { isDefault: boolean }) => a.isDefault) || d.addresses[0];
          if (def) {
            const parts = (def.fullName || "").split(" ");
            setFirstName(parts[0] || "");
            setLastName(parts.slice(1).join(" ") || "");
            setCustomerPhone(def.phone || "");
            setCustomerAddress(def.address || "");
          }
        }
      })
      .catch(() => {});
  }, []);

  const isStep2Valid = Boolean(
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    customerPhone.trim().length >= 10 &&
    customerAddress.trim().length >= 5
  );

  // Bank Account & Receipt States (Directly From Database)
  const [bankAccount, setBankAccount] = useState<BankAccountInfo>(
    initialBankAccount || {
      bankName: "",
      accountHolder: "",
      cardNumber: "",
      iban: "",
      description: "",
    }
  );
  const [copiedCard, setCopiedCard] = useState(false);
  const [copiedIban, setCopiedIban] = useState(false);

  // Receipt Upload States
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [isUploadingReceipt, setIsUploadingReceipt] = useState(false);
  const [uploadedReceiptUrl, setUploadedReceiptUrl] = useState<string | null>(null);
  const isStep3Valid = Boolean(uploadedReceiptUrl && !isUploadingReceipt);

  // Auth Store integration
  const { user, login: authLogin, register: authRegister, checkAuth } = useAuthStore();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authPhone, setAuthPhone] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authEmail] = useState("");
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

  const cartStore = useCartStore();
  const totalItems = cartStore.getTotalItems();
  const totalToman = cartStore.getTotalPriceToman();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Fetch live bank account from database
  useEffect(() => {
    fetch("/api/bank-account")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data?.bankAccount) {
          setBankAccount(data.bankAccount);
        }
      })
      .catch(() => { });
  }, []);

  const handleCopyCard = () => {
    if (!bankAccount.cardNumber) return;
    navigator.clipboard.writeText(bankAccount.cardNumber);
    setCopiedCard(true);
    toast.success(t("شماره کارت در حافظه کپی شد"));
    setTimeout(() => setCopiedCard(false), 2500);
  };

  const handleCopyIban = () => {
    if (bankAccount.iban) {
      navigator.clipboard.writeText(bankAccount.iban);
      setCopiedIban(true);
      toast.success(t("شماره شبا کپی شد"));
      setTimeout(() => setCopiedIban(false), 2500);
    }
  };

  const handleReceiptUpload = async (file: File) => {
    setUploadedReceiptUrl(null);
    if (receiptPreview) URL.revokeObjectURL(receiptPreview);
    const previewUrl = URL.createObjectURL(file);
    setReceiptPreview(previewUrl);

    setIsUploadingReceipt(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload/receipt", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setUploadedReceiptUrl(data.url);
        toast.success(t("رسید واریزی با موفقیت بارگذاری شد!"));
      } else {
        toast.error(data.error || t("خطا در بارگذاری رسید. لطفاً مجدداً امتحان کنید."));
      }
    } catch {
      toast.error(t("خطا در ارتباط با سرور آپلود رسید."));
    } finally {
      setIsUploadingReceipt(false);
    }
  };

  // Pre-selected Main Category Boxes (Large Box View)
  const categoryBoxes = [
    {
      id: "all",
      name: t("همه دسته‌بندی‌ها"),
      desc: t("مشاهده تمام محصولات موجود"),
      icon: LayoutGrid,
      textColor: "text-slate-900",
      bgColor: "bg-slate-100",
    },
    {
      id: "vitamins",
      matchKeywords: ["ویتامین", "معدنی", "b12"],
      name: t("ویتامین و مواد معدنی"),
      desc: t("ب کمپلکس، ایوینینگ پرایم"),
      icon: Pill,
      textColor: "text-amber-700",
      bgColor: "bg-amber-50",
    },
    {
      id: "skin-hair",
      matchKeywords: ["پوست", "مو", "ناخن", "آرگان", "زینک"],
      name: t("مکمل پوست، مو و ناخن"),
      desc: t("زینک پلاس، پیگمادرم"),
      icon: Sparkles,
      textColor: "text-rose-700",
      bgColor: "bg-rose-50",
    },
    {
      id: "sports",
      matchKeywords: ["ورزش", "کارنیتین", "چربی"],
      name: t("ورزشی و چربی‌سوز"),
      desc: t("ال کارنیتین ۳۰۰۰"),
      icon: Activity,
      textColor: "text-emerald-700",
      bgColor: "bg-emerald-50",
    },
    {
      id: "face-care",
      matchKeywords: ["آبرسان", "شوینده", "پاک‌کننده", "صورت"],
      name: t("شوینده و آبرسان صورت"),
      desc: t("هیالورونیک اسید بیزانس"),
      icon: Droplets,
      textColor: "text-teal-700",
      bgColor: "bg-teal-50",
    },
    {
      id: "orthopedic",
      matchKeywords: ["ارتوپدی", "پد", "تجهیزات"],
      name: t("تجهیزات و ارتوپدی"),
      desc: t("پد سه انگشتی اوتسی"),
      icon: ShieldCheck,
      textColor: "text-purple-700",
      bgColor: "bg-purple-50",
    },
  ];

  const currentCategoryLabel =
    selectedCategoryId === "all"
      ? t("همه دسته‌بندی‌ها")
      : categoryBoxes.find((b) => b.id === selectedCategoryId)?.name ||
      categories.find((c) => c.id === selectedCategoryId)?.name ||
      t("دسته‌بندی‌ها");

  // Filter and strictly pick ONLY 5 Best Sellers
  const allFiltered = products.filter((p) => {
    const matchesSearch =
      matchesCatalogSearch(searchQuery, p.name, p.brand, p.category);

    if (selectedCategoryId === "all") return matchesSearch;

    const box = categoryBoxes.find((b) => b.id === selectedCategoryId);
    if (box && box.matchKeywords) {
      const matchesBox = box.matchKeywords.some(
        (kw) =>
          p.category.toLowerCase().includes(kw) ||
          p.name.toLowerCase().includes(kw)
      );
      return matchesSearch && matchesBox;
    }

    const selectedCatObj = categories.find((c) => c.id === selectedCategoryId);
    const matchesCategory =
      p.categoryId === selectedCategoryId ||
      (selectedCatObj && p.category === selectedCatObj.name);

    return matchesSearch && matchesCategory;
  });

  // Displayed Products: Strictly at most 10 products per category on homepage
  const displayedProducts = allFiltered.slice(0, 10);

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

  const handleCompleteOrder = async () => {
    if (cartStore.items.length === 0) return;
    if (!firstName.trim() || !lastName.trim()) {
      toast.error(t("لطفاً نام و نام خانوادگی خود را وارد نمایید."));
      setCheckoutStep(2);
      return;
    }
    if (!customerPhone.trim() || customerPhone.length < 10) {
      toast.error(t("لطفاً شماره تماس همراه معتبر وارد نمایید."));
      setCheckoutStep(2);
      return;
    }
    if (!customerAddress.trim()) {
      toast.error(t("لطفاً آدرس دقیق محل تحویل سفارش را وارد نمایید."));
      setCheckoutStep(2);
      return;
    }

    setIsSubmittingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          customerName: `${firstName.trim()} ${lastName.trim()}`,
          phone: customerPhone.trim(),
          address: customerAddress.trim(),
          email: customerEmail.trim() || undefined,
          receiptUrl: uploadedReceiptUrl || undefined,
          items: cartStore.items,
          total: totalToman,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCompletedOrderNumber(data.orderNumber);
        setCompletedTotal(data.total);
        setUploadedReceiptUrl(null);
        if (receiptPreview) URL.revokeObjectURL(receiptPreview);
        setReceiptPreview(null);
        setCheckoutStep(4);
        cartStore.clearCart();
        toast.success(`${t("سفارش شما با موفقیت ثبت شد!")} #${data.orderNumber}`, {
          description: t("رسید پرداخت در انتظار بررسی است."),
        });
      } else {
        toast.error(data.error || t("خطا در ثبت سفارش"));
      }
    } catch {
      toast.error(t("خطا در برقراری ارتباط با سرور"));
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-800 antialiased selection:bg-slate-900 selection:text-white">

      {/* ================= 1. HEADER (Doccure Luxury Reference Design) ================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between flex-wrap py-2 gap-y-2 md:flex-nowrap md:h-20 md:gap-4">

            {/* Left: Brand Logo & Persian Title + Location Selector */}
            <div className="flex items-center gap-3 sm:gap-6 shrink-0">
              <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group">
                <div className="w-10 h-10 sm:w-12 sm:h-12 relative shrink-0 transition-transform group-hover:scale-105">
                  <Image
                    src="/br_logo.png"
                    alt={t("داروخانه آنلاین AZ")}
                    fill
                    className="object-contain"
                    priority
                    unoptimized
                  />
                </div>
                <div className="flex items-center">
                  <h1 dir="ltr" className="text-sm sm:text-2xl font-black tracking-tight font-sans uppercase">
                    <span className="text-[#00B074]">AZ</span>{" "}
                    <span className="max-[379px]:sr-only text-slate-900">Drug Store</span>
                  </h1>
                </div>
              </Link>

              {/* Location Selector (matching Doccure reference: Pin + Select Location + City) */}
              <div className="relative hidden xl:block">
                <button
                  type="button"
                  onClick={() => {
                    setIsLocationOpen(!isLocationOpen);
                    setIsCategoryMenuOpen(false);
                  }}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl hover:bg-slate-50 border border-slate-200/80 transition-all cursor-pointer text-start group"
                  title={t("انتخاب موقعیت تحویل")}
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-50 text-[#00B074] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-semibold leading-tight">{t("موقعیت تحویل")}</span>
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1 leading-tight mt-0.5">
                      <span className="max-w-[110px] truncate">{t(selectedCity)}</span>
                      <ChevronDown className={`w-3 h-3 text-slate-400 group-hover:text-[#00B074] transition-transform ${isLocationOpen ? "rotate-180" : ""}`} />
                    </span>
                  </div>
                </button>

                {isLocationOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in zoom-in-95">
                    <p className="text-[11px] font-bold text-slate-400 px-3 py-1.5">{t("شهرهای تحت پوشش ارسال دارو:")}</p>
                    {cities.map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => {
                          setSelectedCity(city.name);
                          setSelectedLocation(city.name);
                          setIsLocationOpen(false);
                          toast.success(`${t("موقعیت تحویل")} • ${t(city.name)}`);
                        }}
                        className={`w-full text-start p-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-between ${selectedCity === city.name ? "bg-emerald-50 text-[#00B074]" : "text-slate-700 hover:bg-slate-50"
                          }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#00B074]" />
                            <span>{t(city.name)}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-normal block mt-0.5">
                            {t(city.estimatedHours || "") || t("ارسال اکسپرس ۱ تا ۳ ساعت")}
                          </span>
                        </div>
                        {selectedCity === city.name && <Check className="w-4 h-4 text-[#00B074] shrink-0" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Center: Search Bar with Store Icon + Category Dropdown + Input + Green Circular Search Button */}
            <div className="order-last basis-full min-w-0 md:order-none md:flex-1 md:max-w-2xl md:mx-4">
              <div className="relative flex items-center bg-white border border-slate-200 hover:border-slate-300 focus-within:border-[#00B074] focus-within:ring-4 focus-within:ring-emerald-500/10 rounded-full h-11 sm:h-12 px-2 sm:px-2.5 shadow-xs transition-all">

                {/* Store outline icon */}
                <div className="hidden sm:flex items-center justify-center pr-2 text-slate-400 shrink-0">
                  <Store className="w-4 h-4" />
                </div>

                {/* Category Dropdown (All Categories) */}
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCategoryMenuOpen(!isCategoryMenuOpen);
                      setIsLocationOpen(false);
                    }}
                    className="flex items-center gap-1 px-1.5 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold text-slate-700 hover:text-[#00B074] transition-colors cursor-pointer"
                  >
                    <span className="max-w-[70px] sm:max-w-[120px] truncate">{t(currentCategoryLabel)}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isCategoryMenuOpen ? "rotate-180 text-[#00B074]" : ""}`} />
                  </button>

                  {/* Category Dropdown Menu */}
                  {isCategoryMenuOpen && (
                    <div className="absolute right-0 top-full mt-3 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in zoom-in-95">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategoryId("all");
                          setIsCategoryMenuOpen(false);
                        }}
                        className={`w-full text-start px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-between ${selectedCategoryId === "all" ? "bg-emerald-50 text-[#00B074]" : "text-slate-700 hover:bg-slate-50"
                          }`}
                      >
                        <span>{t("همه دسته‌بندی‌ها")}</span>
                        {selectedCategoryId === "all" && <Check className="w-3.5 h-3.5 text-[#00B074]" />}
                      </button>
                      {categoryBoxes.filter((b) => b.id !== "all").map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCategoryId(cat.id);
                            setIsCategoryMenuOpen(false);
                          }}
                          className={`w-full text-start px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-between ${selectedCategoryId === cat.id ? "bg-emerald-50 text-[#00B074]" : "text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                          <span className="truncate">{t(cat.name)}</span>
                          {selectedCategoryId === cat.id && <Check className="w-3.5 h-3.5 text-[#00B074] shrink-0" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Vertical Divider */}
                <div className="w-px h-5 bg-slate-200 shrink-0 mx-1" />

                {/* Search Input */}
                <input
                  type="text"
                  placeholder={t("جستجوی نام دارو، مکمل، برند یا ویتامین...")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent border-none outline-none px-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 font-medium min-w-0"
                />

                {/* Emerald Circular Search Button matching Hero CTA */}
                <button
                  type="button"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#00B074] hover:bg-[#009b66] active:scale-95 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/25 transition-all cursor-pointer"
                  title={t("جستجو")}
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right: 4 Action Icons (Cart with badge, Heart with dot, User, Emerald Hamburger Menu) */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">

              {/* 1. Shopping Cart with red counter badge */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-[#00B074] transition-colors cursor-pointer"
                title={t("سبد خرید")}
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#FF3B30] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {totalItems}
                </span>
              </button>

              {/* 2. Wishlist / Heart with item count badge */}
              <button
                type="button"
                onClick={() => setIsWishlistOpen(true)}
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-rose-600 transition-colors cursor-pointer"
                title={t("علاقه‌مندی‌ها")}
              >
                <Heart className={`w-5 h-5 ${wishlist.length > 0 ? "text-rose-500 fill-rose-500" : ""}`} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* 3. User Profile */}
              {user ? (
                <Link
                  href="/profile"
                  className="h-9 sm:h-10 px-2 sm:px-3 rounded-full bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/60 flex items-center gap-1.5 text-slate-800 hover:text-[#00B074] transition-all cursor-pointer group shadow-2xs"
                  title={`${t("پروفایل")} ${user.firstName} ${user.lastName}`}
                >
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#00B074] text-white flex items-center justify-center text-xs font-bold">
                    {user.firstName?.charAt(0) || "U"}
                  </div>
                  <span className="hidden md:inline text-xs font-bold group-hover:text-[#00B074]">
                    {user.firstName}
                  </span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-[#00B074] transition-colors cursor-pointer"
                  title={t("ورود یا ثبت‌نام در داروخانه")}
                >
                  <User className="w-5 h-5" />
                </Link>
              )}

              {/* 4. Menu Hamburger Button (Emerald circle matching Hero) */}
              <button
                type="button"
                onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#00B074] hover:bg-[#009b66] active:scale-95 text-white flex items-center justify-center shadow-md shadow-emerald-500/25 transition-all cursor-pointer"
                title={t("منوی دسترسی سریع")}
              >
                <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* ================= 2. HERO SECTION (Persian Luxury HD Banner with Fixed Ad Slider) ================= */}
      <section className="py-4 sm:py-6 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">

          {/* Main Hero Card Container - pb-0 to let doctor anchor seamlessly to bottom border */}
          <div className="relative rounded-[32px] sm:rounded-[40px] pt-4 sm:pt-6 lg:pt-8 px-4 sm:px-6 lg:px-8 pb-0 overflow-hidden border border-slate-100 shadow-xl shadow-slate-900/5 min-h-[500px] sm:min-h-[550px] lg:min-h-[590px] xl:min-h-[620px] flex flex-col justify-end">

            {/* Background Image: banner.png from public folder */}
            <div className="absolute inset-0 z-0">
              <Image
                src="/banner.png?v=5"
                alt="AZ Drug Store Banner Background"
                fill
                className="object-cover object-center"
                priority
                unoptimized
              />
              {/* Subtle gentle overlay to preserve pharmacy photo details while keeping text readable */}
              <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[0.5px]" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-end relative z-10">

              <div className="relative z-20 flex min-w-0 justify-center pt-2 lg:col-span-7 lg:self-center lg:justify-start lg:pt-0 lg:pb-8">
                <div
                  role="region"
                  aria-label={t("پیشنهادهای فروشگاه")}
                  className="w-full max-w-[660px] rounded-[28px] border border-white/90 bg-[radial-gradient(ellipse_at_55%_0%,#d1f6e8,transparent_45%),radial-gradient(ellipse_at_100%_100%,#e0f6eb,transparent_40%),linear-gradient(125deg,#f6fffb,#fffdf8)] p-3 shadow-2xl shadow-slate-900/10 backdrop-blur-xl sm:rounded-[36px] sm:p-5 lg:p-6"
                >
                  <div className="grid min-h-[310px] grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-stretch gap-3 sm:min-h-[380px] sm:grid-cols-2 sm:gap-6 lg:min-h-[400px]">
                    <div className="relative isolate flex min-w-0 flex-col justify-center gap-5 py-3 text-start [overflow-wrap:anywhere] sm:gap-7 sm:px-2">
                      <svg aria-hidden="true" viewBox="0 0 120 112" className="pointer-events-none absolute -top-3 -left-3 -z-10 w-[43%] max-w-32 sm:-top-5 sm:-left-6">
                        <g fill="#4ab599" fillOpacity=".22" stroke="#288770" strokeOpacity=".44" strokeWidth="1.1" strokeLinecap="round">
                          <path d="M0 94Q33 74 53 24M17 81Q24 62 18 42M32 65Q51 49 75 55" fill="none" />
                          <path d="M41 49Q32 17 70 4Q68 36 41 49Z" />
                          <path d="M21 68Q-3 52 13 24Q30 42 21 68Z" />
                          <path d="M44 58Q70 36 91 61Q65 74 44 58Z" />
                          <path d="M5 91Q26 68 51 84Q32 101 5 91Z" />
                          <path d="M41 49L61 16M21 68L15 37M44 58L78 59M5 91L39 85" fill="none" />
                        </g>
                        <path fill="#d2a35a" d="M89 14Q89 24 98 25Q89 26 89 36Q88 26 79 25Q88 24 89 14M65 76Q66 83 72 83Q66 84 65 91Q64 84 58 83Q64 82 65 76" />
                      </svg>
                      {activeBanner.badge && (
                        <div className="flex items-center gap-3">
                          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1.5 text-[11px] font-bold text-emerald-900 shadow-sm shadow-emerald-900/10 ring-1 ring-emerald-200/70 sm:px-3.5 sm:text-sm">
                            <Tag aria-hidden="true" className="size-3.5 shrink-0 fill-emerald-100 text-emerald-700 sm:size-4" />
                            {activeBanner.badge}
                          </span>
                        </div>
                      )}

                      <div className="space-y-2 sm:space-y-3">
                        <h2 className="text-[clamp(1rem,4.7vw,1.35rem)] leading-[1.65] font-black text-balance text-slate-900 sm:text-[26px] lg:text-[clamp(1.375rem,2.1vw,1.75rem)]">
                          {titleParts ? (
                            <>
                              {titleParts[1]}{" "}
                              <span className="relative block w-fit max-w-full pb-1 text-emerald-700">
                                {titleParts[2]}
                                <svg aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2 w-full" viewBox="0 0 180 9" preserveAspectRatio="none">
                                  <path fill="#69d9af" d="M0 8Q78 -5 178 4L180 8Q84 2 0 8Z" />
                                </svg>
                              </span>
                            </>
                          ) : activeBanner.title}
                        </h2>
                        {activeBanner.subtitle && (
                          <p className="text-xs leading-[1.95] font-medium text-pretty text-slate-600 sm:text-base">
                            {activeBanner.subtitle}
                          </p>
                        )}
                      </div>

                      <a
                        href={activeBanner.buttonLink || "#products-section"}
                        className="group inline-flex min-h-11 w-full items-center justify-between gap-1.5 rounded-full bg-gradient-to-l from-[#008862] to-[#006353] py-2 pr-2.5 pl-2 text-xs font-bold text-white shadow-[0_8px_18px_-6px_#007c5866,inset_0_1px_0_#ffffff40] transition-transform motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 sm:min-h-13 sm:pr-5 sm:pl-3 sm:text-base"
                      >
                        <span className="flex items-center gap-1.5 sm:gap-2.5">
                          <ShoppingCart aria-hidden="true" className="size-4 shrink-0 sm:size-5" />
                          {activeBanner.buttonText || t("خرید آنلاین")}
                        </span>
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-emerald-800 sm:size-8">
                          <ArrowLeft aria-hidden="true" className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5 sm:size-5" />
                        </span>
                      </a>
                    </div>

                    {/* Left Side (in RTL): Dedicated Full-Height Vertical Portrait Photo */}
                    <div className="relative min-w-0 rounded-[22px] sm:rounded-[26px] overflow-hidden bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100/90 border border-slate-200/70 shadow-inner group flex items-center justify-center">
                      
                      {/* Portrait Visual: Covers entire portrait container without distortion */}
                      <Image fill unoptimized
                        src={activeBanner.imageUrl || "/banners/ad-vitamins.png"}
                        alt={activeBanner.title}
                        className="w-full h-full object-cover object-center select-none transition-transform duration-700 ease-out group-hover:scale-105"
                      />

                      {/* Floating Glassmorphic Trust Shield Badge on Portrait */}
                      <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-10 hidden sm:inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-white/80 shadow-md text-slate-800">
                        <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#00B074] flex items-center justify-center text-white shadow-2xs">
                          <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white" />
                        </div>
                        <div className="text-start leading-tight">
                          <span className="text-[9px] sm:text-[11px] font-black text-[#00B074] block">{t("سلامت شما")}</span>
                          <span className="text-[7px] sm:text-[9px] font-bold text-slate-600 block">{activeBanner.tagText || t("اولویت ماست")}</span>
                        </div>
                      </div>

                      {/* Subtle Ambient Vignette at Bottom */}
                      <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-950/20 via-slate-950/5 to-transparent pointer-events-none" />

                    </div>

                  </div>

                  {banners.length > 1 && (
                    <div className="mt-3 flex items-center justify-center gap-3">
                      <button type="button" onClick={handlePrevBanner} aria-label={t("اسلاید قبلی")}
                        className="grid size-11 cursor-pointer place-items-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-800">
                        <ChevronRight className="size-5" />
                      </button>
                      <div className="flex min-w-0 flex-wrap justify-center">
                        {banners.map((banner, idx) => (
                          <button key={banner.id || idx} type="button" onClick={() => setCurrentBannerIndex(idx)}
                            aria-label={`${t("رفتن به اسلاید")} ${idx + 1}`} aria-current={idx === currentBannerIndex ? "true" : undefined}
                            className="grid min-h-10 min-w-6 cursor-pointer place-items-center px-1">
                            <span className={`h-2 rounded-full transition-all ${idx === currentBannerIndex ? "w-6 bg-emerald-700" : "w-2 bg-slate-300"}`} />
                          </button>
                        ))}
                      </div>
                      <button type="button" onClick={handleNextBanner} aria-label={t("اسلاید بعدی")}
                        className="grid size-11 cursor-pointer place-items-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-800">
                        <ChevronLeft className="size-5" />
                      </button>
                    </div>
                  )}

                </div>
              </div>

              {/* Left Column (in RTL): Transparent Doctor Visual anchored directly to bottom border - enlarged per user request */}
              <div className="lg:col-span-5 xl:col-span-5 relative flex items-end justify-center self-end h-full">
                <div className="relative w-full max-w-[440px] sm:max-w-[500px] lg:max-w-[560px] xl:max-w-[620px] h-[min(100vw,450px)] sm:h-[530px] lg:h-[590px] xl:h-[630px] flex items-end justify-center -mb-0.5 lg:scale-105 origin-bottom">
                  <Image
                    src="/hero.png?v=6"
                    alt="AZ Drug Store Hero Doctor"
                    fill
                    className="object-contain object-bottom drop-shadow-2xl select-none"
                    priority
                    unoptimized
                  />
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ================= 3. COMPACT MAIN: CATEGORIES & 5 DRUGS ================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">

        {/* ۱. اول: دسته‌بندی‌ها به صورت باکس‌های بزرگ */}
        <section id="categories-section" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <LayoutGrid aria-hidden="true" className="size-9 rounded-xl bg-emerald-100 p-2 text-emerald-700" />
              <span>{t("دسته‌بندی‌های اصلی")}</span>
            </h2>
            <span className="hidden text-xs text-slate-500 sm:block">{t("برای دیدن محصولات، یک دسته را انتخاب کنید")}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 xl:gap-4">
            {categoryBoxes.map((box) => {
              const IconComp = box.icon;
              const isSelected = selectedCategoryId === box.id;

              return (
                <button
                  key={box.id}
                  onClick={() => setSelectedCategoryId(box.id)}
                  type="button"
                  aria-pressed={isSelected}
                  className={`group flex min-w-0 flex-col gap-3 rounded-[20px] border p-3 text-start shadow-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 xl:p-4 ${isSelected
                    ? "bg-gradient-to-bl from-emerald-700 to-teal-900 text-white border-emerald-700 shadow-md shadow-emerald-900/15"
                    : "bg-white border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40"
                    }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div
                      className={`size-11 rounded-2xl flex items-center justify-center motion-safe:transition-transform motion-safe:group-hover:scale-105 ${isSelected ? "bg-white/20 text-white" : `${box.bgColor} ${box.textColor}`
                        }`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    {isSelected ? (
                      <Check aria-hidden="true" className="size-5 rounded-full bg-white p-1 text-emerald-800" strokeWidth={3} />
                    ) : (
                      <ArrowLeft aria-hidden="true" className="size-4 text-slate-400 group-hover:text-emerald-700" />
                    )}
                  </div>

                  <div>
                    <h3 className={`text-[13px] xl:text-sm font-bold leading-6 ${isSelected ? "text-white" : "text-slate-900"
                      }`}>
                      {box.name}
                    </h3>
                    <p className={`text-[11px] mt-1 leading-5 ${isSelected ? "text-emerald-50" : "text-slate-500"
                      }`}>
                      {box.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ۲. دوم: محصولات و داروهای تخصصی داروخانه (نمایش حداکثر ۱۰ قلم و لینک به صفحه دسته‌بندی) */}
        <section id="products-section" className="space-y-4 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="size-9 shrink-0 rounded-xl bg-emerald-100 text-[#00B074] flex items-center justify-center">
                <Store className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                  {t("محصولات تخصصی")} {t(currentCategoryLabel)}
                </h2>

              </div>
            </div>

            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full shadow-xs">
              {displayedProducts.length} {t("از")} {allFiltered.length} {t("محصول")}
            </span>
          </div>

          {displayedProducts.length === 0 ? (
            <div className="text-center py-16 p-8 rounded-3xl bg-white border border-slate-200 space-y-2">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">{t("دارویی در این دسته‌بندی یافت نشد.")}</p>
              <button
                onClick={() => setSelectedCategoryId("all")}
                className="text-xs font-bold text-[#00B074] hover:underline cursor-pointer"
              >
                {t("نمایش تمام محصولات")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {displayedProducts.map((product) => {
                const effectivePrice = product.discountPrice ?? product.price;
                const isItemWishlisted = wishlist.some((w) => w.id === product.id);
                const isAvailable = product.inStock && (product.stock ?? 10) > 0;

                return (
                  <div
                    key={product.id}
                    className="group min-w-0 rounded-[20px] bg-white border border-slate-200 hover:border-emerald-300 shadow-xs hover:shadow-md transition-shadow p-2.5 sm:p-3.5 flex flex-col justify-between"
                  >
                    <div>
                      {/* Badge, Stock & Wishlist Heart */}
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/60">
                          {t(product.badge || "").trim() || t("اورجینال")}
                        </span>

                        {/* Wishlist Heart Button */}
                        <button
                          type="button"
                          onClick={(e) => toggleWishlist(product, e)}
                          className="w-7 h-7 rounded-full bg-slate-50 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer text-slate-400 hover:text-rose-500"
                          title={t("نشان کردن در علاقه‌مندی‌ها")}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 transition-colors ${isItemWishlisted ? "fill-rose-500 text-rose-500" : ""
                              }`}
                          />
                        </button>
                      </div>

                      {/* Image from Database / R2 */}
                      <Link href={`/product/${product.id}`} className="block">
                        <div className="relative mb-3 aspect-square overflow-hidden rounded-xl border border-slate-100 bg-white">
                          <ProductVisual key={product.imageUrl} src={product.imageUrl} name={t(product.name)} />
                        </div>
                      </Link>

                      {/* Category & Brand */}
                      <p className="text-[11px] text-slate-500 font-medium truncate mb-0.5">
                        {t(product.brand || product.category)}
                      </p>

                      {/* Title */}
                      <Link href={`/product/${product.id}`} className="block">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2 leading-6 mb-2 hover:text-emerald-700 transition-colors h-12 cursor-pointer">
                          {t(product.name)}
                        </h3>
                      </Link>

                      {/* Real-time Inventory / Stock Badge (Mandatory Requirement) */}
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
                      <div className="flex flex-wrap items-baseline justify-between text-end">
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
                            className="min-w-0 px-1 flex-1 rounded-xl text-[11px] sm:text-xs font-bold bg-[#00B074] hover:bg-[#009b66] text-white h-9 shadow-md shadow-emerald-500/20 active:scale-95 cursor-pointer flex items-center justify-center gap-1 transition-all"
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
                          className="h-9 px-2 sm:px-3 rounded-xl border border-slate-200 hover:border-[#00B074] bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#00B074] flex items-center justify-center gap-1 text-[11px] sm:text-xs font-bold transition-all active:scale-95 shadow-xs flex-shrink-0 cursor-pointer group"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#00B074] transition-colors" />
                          <span className="sr-only sm:not-sr-only text-[11px] font-bold">{t("مشخصات")}</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Button to view all products in the selected category */}
          {allFiltered.length > 0 && (
            <div className="text-center pt-6 pb-2">
              <a
                href={
                  selectedCategoryId === "all"
                    ? "/category/all"
                    : `/category/${selectedCategoryId}`
                }
                className="inline-flex items-center justify-center gap-3 px-8 py-3.5 rounded-2xl bg-[#00B074] hover:bg-[#009b66] text-white font-bold text-sm shadow-lg shadow-emerald-500/25 active:scale-98 transition-all cursor-pointer group"
              >
                <span>{t("مشاهده تمام محصولات")} {t(currentCategoryLabel)}</span>
                <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold">
                  {allFiltered.length} {t("محصول")}
                </span>
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              </a>
            </div>
          )}
        </section>

      </main>

      {/* ================= 4. LUXURY 3D ANIMATED FOOTER (حرفه‌ای با لوگوی بدون پس‌زمینه) ================= */}
      <footer className="mt-auto bg-gradient-to-b from-slate-900 via-[#071328] to-slate-950 text-slate-300 pt-14 pb-8 border-t border-slate-800 relative overflow-hidden">
        {/* Subtle Ambient Background Light */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">

          {/* Top 3D Feature Cards in Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-10 border-b border-slate-800/80">

            <div className="p-5 rounded-2xl bg-slate-800/60 backdrop-blur-md border border-slate-700/60 hover:border-emerald-500/60 hover:-translate-y-1 transition-all duration-300 shadow-xl shadow-black/20 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{t("ضمانت ۱۰۰٪ اصالت دارو")}</h4>
                <p className="text-[11px] text-slate-400">{t("تأییدیه رسمی سازمان غذا و دارو")}</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-800/60 backdrop-blur-md border border-slate-700/60 hover:border-cyan-500/60 hover:-translate-y-1 transition-all duration-300 shadow-xl shadow-black/20 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
                <Thermometer className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{t("زنجیره سرمایش ۲ تا ۸ درجه")}</h4>
                <p className="text-[11px] text-slate-400">{t("بسته‌بندی در محفظه استاندارد")}</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-800/60 backdrop-blur-md border border-slate-700/60 hover:border-emerald-500/60 hover:-translate-y-1 transition-all duration-300 shadow-xl shadow-black/20 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{t("پاسخگویی سریع و مطمئن")}</h4>
                <p className="text-[11px] text-slate-400">{t("مشاوره و پیگیری سفارش‌ها")}</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-800/60 backdrop-blur-md border border-slate-700/60 hover:border-indigo-500/60 hover:-translate-y-1 transition-all duration-300 shadow-xl shadow-black/20 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{t("ارسال اکسپرس به سراسر کشور")}</h4>
                <p className="text-[11px] text-slate-400">{t("بسته‌بندی کاملاً ایمن و بهداشتی")}</p>
              </div>
            </div>

          </div>

          {/* Main Footer Links & Info */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800/80">

            {/* Column 1: Brand & Logo */}
            <div className="space-y-4 md:col-span-1">
              <div className="flex items-center gap-3 text-white">
                <div className="w-12 h-12 relative shrink-0">
                  <Image
                    src="/br_logo.png"
                    alt={t("داروخانه آنلاین AZ")}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-black text-white">{t("داروخانه آنلاین AZ")}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{t("مرکز تخصصی مکمل‌ها و سلامت")}</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {t("داروخانه آنلاین AZ Drug Store به عنوان یکی از مراکز پیشرو در ارائه مکمل‌های تخصصی، ویتامین‌ها و تجهیزات با تضمین اصالت و سلامت کالا فعالیت می‌نماید. سلامت شما اولویت ماست.")}
              </p>
              <div className="flex items-center gap-2 text-xs text-[#00B074] font-bold">
                <PhoneCall className="w-4 h-4 text-[#00B074]" />
                <span>{t("پشتیبانی تلفنی: ۰۲۱-۸۸۹۹۰۰۲۴")}</span>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00B074]" />
                <span>{t("دسترسی سریع")}</span>
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="#categories-section" className="hover:text-[#00B074] transition-colors">{t("دسته‌بندی‌های اصلی داروخانه")}</a></li>
                <li><a href="#products-section" className="hover:text-[#00B074] transition-colors">{t("۵ داروی پرفروش")}</a></li>
                <li><button onClick={() => setIsAuthModalOpen(true)} className="hover:text-[#00B074] transition-colors text-start cursor-pointer">{t("ورود به حساب و ثبت‌نام")}</button></li>
                <li><button onClick={() => setIsCartOpen(true)} className="hover:text-[#00B074] transition-colors text-start cursor-pointer">{t("پیگیری سبد خرید")}</button></li>
              </ul>
            </div>

            {/* Column 3: Quality Standards */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#00B074]" />
                <span>{t("استانداردهای سلامت")}</span>
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><span className="text-slate-400">{t("کنترل دقیق تاریخ انقضا و سری ساخت")}</span></li>
                <li><span className="text-slate-400">{t("پروتکل نگهداری در زنجیره سرمایش")}</span></li>
                <li><span className="text-slate-400">{t("بسته‌بندی بهداشتی، عایق و پلمپ")}</span></li>
                <li><span className="text-slate-400">{t("تضمین اصالت صددرصدی TTAC")}</span></li>
              </ul>
            </div>

            {/* Column 4: Official Certificates */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#00B074]" />
                <span>{t("مجوزها و نمادهای اعتماد")}</span>
              </h4>
              <p className="text-xs text-slate-400">{t("دارای تاییدیه رسمی دانشگاه علوم پزشکی و سازمان غذا و دارو")}</p>

              <div className="grid grid-cols-3 gap-2">
                <div className="h-16 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col items-center justify-center p-2 text-center text-[10px] text-slate-300 shadow-md">
                  <ShieldCheck className="w-5 h-5 text-[#00B074] mb-1" />
                  <span>{t("سیب سلامت")}</span>
                </div>
                <div className="h-16 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col items-center justify-center p-2 text-center text-[10px] text-slate-300 shadow-md">
                  <Award className="w-5 h-5 text-[#00B074] mb-1" />
                  <span>{t("پروانه رسمی")}</span>
                </div>
                <div className="h-16 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col items-center justify-center p-2 text-center text-[10px] text-slate-300 shadow-md">
                  <HeartPulse className="w-5 h-5 text-rose-400 mb-1" />
                  <span>{t("غذا و دارو")}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Copyright */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>{t("تمامی حقوق این سامانه متعلق به داروخانه آنلاین AZ Drug Store می‌باشد © ۱۴۰۳ - ۲۰۲۶")}</p>
            <p className="text-[11px] text-slate-500">{t("سامانه خدمات دارویی و بهداشتی با استانداردهای نوین سلامت")}</p>
          </div>

        </div>
      </footer>

      {/* ================= SLIDE-OVER CART & MULTI-STEP CHECKOUT DRAWER ================= */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity">
          {/* Click backdrop to close */}
          <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />

          {/* Drawer pinned strictly to LEFT edge (Matching Left Header Cart Button) */}
          <div className="fixed top-0 bottom-0 left-0 w-full max-w-lg bg-white h-full shadow-2xl flex flex-col p-5 sm:p-6 animate-in slide-in-from-left duration-300 overflow-y-auto z-10">

            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {checkoutStep === 1 && t("سبد خرید شما")}
                    {checkoutStep === 2 && t("اطلاعات تحویل و گیرنده")}
                    {checkoutStep === 3 && t("پرداخت کارت به کارت و فیش")}
                    {checkoutStep === 4 && t("تأیید نهایی سفارش")}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {checkoutStep === 1 && `${totalItems} قلم کالای انتخابی`}
                    {checkoutStep === 2 && t("مرحله ۲ از ۳: ثبت آدرس دقیق")}
                    {checkoutStep === 3 && t("مرحله ۳ از ۳: انتقال وجه و آپلود فیش")}
                    {checkoutStep === 4 && t("سفارش شما با موفقیت ثبت شد")}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsCartOpen(false);
                  if (checkoutStep === 4) setCheckoutStep(1);
                }}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Stepper Progress Indicator */}
            {cartStore.items.length > 0 && checkoutStep < 4 && (
              <div className="py-3 border-b border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-500">
                <button
                  onClick={() => setCheckoutStep(1)}
                  className={`flex items-center gap-1 cursor-pointer ${checkoutStep >= 1 ? "text-slate-900" : "text-slate-400"
                    }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${checkoutStep >= 1 ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-600"
                    }`}>{t("۱")}</span>
                  <span>{t("اقلام")}</span>
                </button>
                <div className={`h-0.5 flex-1 mx-2 ${checkoutStep >= 2 ? "bg-slate-900" : "bg-slate-200"}`} />
                <button
                  onClick={() => setCheckoutStep(2)}
                  className={`flex items-center gap-1 cursor-pointer ${checkoutStep >= 2 ? "text-slate-900" : "text-slate-400"
                    }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${checkoutStep >= 2 ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-600"
                    }`}>{t("۲")}</span>
                  <span>{t("مشخصات و آدرس")}</span>
                </button>
                <div className={`h-0.5 flex-1 mx-2 ${checkoutStep >= 3 ? "bg-slate-900" : "bg-slate-200"}`} />
                <button
                  onClick={() => {
                    if (isStep2Valid) {
                      setCheckoutStep(3);
                    } else {
                      toast.error(t("لطفاً ابتدا تمام فیلدهای ستاره‌دار مشخصات و آدرس را تکمیل کنید."));
                    }
                  }}
                  className={`flex items-center gap-1 cursor-pointer ${checkoutStep >= 3 ? "text-slate-900" : "text-slate-400"
                    }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${checkoutStep >= 3 ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-600"
                    }`}>{t("۳")}</span>
                  <span>{t("کارت به کارت و فیش")}</span>
                </button>
              </div>
            )}

            {/* STEP 1: CART ITEMS REVIEW */}
            {checkoutStep === 1 && (
              <div className="flex-1 flex flex-col justify-between py-4">
                <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                  {cartStore.items.length === 0 ? (
                    <div className="text-center py-16 text-slate-400 space-y-2">
                      <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm font-bold text-slate-600">{t("سبد خرید شما خالی است.")}</p>
                      <p className="text-xs text-slate-400">{t("می‌توانید از اقلام پرفروش بالا، کالاهای مورد نظر خود را اضافه نمایید.")}</p>
                    </div>
                  ) : (
                    cartStore.items.map((item) => (
                      <div
                        key={item.productId}
                        className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/90 hover:border-slate-300 transition-all flex items-center justify-between gap-3 shadow-xs"
                      >
                        <div className="space-y-1 flex-1">
                          <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{t(item.name)}</h4>
                          <p className="text-xs font-black text-slate-900 font-mono">
                            {formatToman((item.discountPrice ?? item.price) * item.quantity)}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {t("فی:")} {formatToman(item.discountPrice ?? item.price)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => cartStore.updateQuantity(item.productId, item.quantity - 1)}
                            className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-rose-600 transition-colors cursor-pointer"
                            title={t("کاهش تعداد")}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold w-5 text-center font-mono text-slate-800">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => cartStore.updateQuantity(item.productId, item.quantity + 1)}
                            className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                            title={t("افزایش تعداد")}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {cartStore.items.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 space-y-3 mt-4">
                    <div className="flex items-center justify-between text-sm font-bold text-slate-900 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                      <span>{t("مبلغ کل فاکتور:")}</span>
                      <span className="text-base font-black text-slate-900 font-mono">
                        {formatToman(totalToman)}
                      </span>
                    </div>

                    <Button
                      variant="primary"
                      onClick={() => setCheckoutStep(2)}
                      className="w-full h-12 rounded-2xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-2 cursor-pointer shadow-md"
                    >
                      <span>{t("تکمیل مشخصات و آدرس تحویل")}</span>
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: CUSTOMER & DELIVERY ADDRESS DETAILS */}
            {checkoutStep === 2 && (
              <div className="flex-1 flex flex-col justify-between py-4 space-y-4">
                <div className="space-y-4 overflow-y-auto flex-1 pr-1">

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{t("مشخصات تحویل‌گیرنده را جهت ارسال دقیق بسته وارد نمایید.")}</span>
                    </div>
                    <Link href="/profile" target="_blank" className="text-[#00B074] hover:underline text-[11px] font-bold">
                      {t("مدیریت آدرس‌ها &larr;")}
                    </Link>
                  </div>

                  {/* Saved Addresses Selector */}
                  {savedAddresses.length > 0 && (
                    <div className="space-y-1.5 p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                      <span className="text-[11px] font-bold text-slate-700 block">
                        {t("انتخاب از آدرس‌های ذخیره‌شده شما در تهران:")}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {savedAddresses.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => {
                              const parts = (addr.fullName || "").split(" ");
                              setFirstName(parts[0] || "");
                              setLastName(parts.slice(1).join(" ") || "");
                              setCustomerPhone(addr.phone || "");
                              setCustomerAddress(addr.address || "");
                              toast.success(t("آدرس انتخاب گردید."));
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-100 border border-slate-200 hover:border-[#00B074] text-slate-800 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
                          >
                            <MapPin className="w-3 h-3 text-[#00B074]" />
                            <span className="truncate max-w-[200px]">{addr.address}</span>
                            {addr.isDefault && (
                              <span className="text-[9px] bg-emerald-100 text-[#00B074] px-1 rounded">{t("پیش‌فرض")}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-black text-slate-800 flex items-center gap-1 mb-1.5">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                        <span>{t("نام")}</span>
                        <span className="text-rose-500 font-bold">*</span>
                      </label>
                      <Input
                        type="text"
                        placeholder={t("مثال: علی")}
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        className="h-11 text-xs rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-slate-900 font-bold placeholder:text-slate-400 placeholder:font-normal transition-all duration-200 shadow-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-800 flex items-center gap-1 mb-1.5">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                        <span>{t("نام خانوادگی")}</span>
                        <span className="text-rose-500 font-bold">*</span>
                      </label>
                      <Input
                        type="text"
                        placeholder={t("مثال: طالع زاده")}
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        className="h-11 text-xs rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-slate-900 font-bold placeholder:text-slate-400 placeholder:font-normal transition-all duration-200 shadow-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-black text-slate-800 flex items-center justify-between mb-1.5">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        <span>{t("شماره تماس همراه")}</span>
                        <span className="text-rose-500 font-bold">*</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">{t("(جهت هماهنگی پیک)")}</span>
                    </label>
                    <Input
                      type="tel"
                      placeholder={t("۰۹۱۲۳۴۵۶۷۸۹")}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                      dir="ltr"
                      className="h-11 text-xs rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-slate-900 font-mono font-bold placeholder:text-slate-400 placeholder:font-normal transition-all duration-200 shadow-xs text-end"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-slate-800 flex items-center gap-1 mb-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      <span>{t("آدرس دقیق پستی منزل یا محل تحویل")}</span>
                      <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <textarea
                      placeholder={t("استان، شهر، خیابان، کوچه، پلاک، واحد...")}
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      required
                      rows={3}
                      className="w-full text-xs p-3.5 rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:outline-none focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-slate-900 font-bold placeholder:text-slate-400 placeholder:font-normal transition-all duration-200 shadow-xs leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-slate-800 flex items-center justify-between mb-1.5">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <span>{t("آدرس ایمیل")}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">{t("(اختیاری جهت ارسال فاکتور)")}</span>
                    </label>
                    <Input
                      type="email"
                      placeholder="ali.talezadeh@example.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      dir="ltr"
                      className="h-11 text-xs rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-slate-900 font-mono placeholder:text-slate-400 placeholder:font-normal transition-all duration-200 shadow-xs text-end"
                    />
                  </div>

                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                  {!isStep2Valid && (
                    <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200/80 p-2.5 rounded-xl text-center font-medium">
                      {t("⚠️ برای فعال شدن دکمه مرحله بعد، نام، نام خانوادگی، شماره همراه (حداقل ۱۰ رقم) و آدرس تحویل را وارد کنید.")}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(1)}
                      className="h-12 px-4 rounded-2xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      {t("بازگشت")}
                    </button>
                    <Button
                      variant="primary"
                      disabled={!isStep2Valid}
                      onClick={() => {
                        if (!isStep2Valid) {
                          toast.error(t("لطفاً تمامی فیلدهای ستاره‌دار را تکمیل نمایید."));
                          return;
                        }
                        setCheckoutStep(3);
                      }}
                      className={`flex-1 h-12 rounded-2xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all ${
                        isStep2Valid
                          ? "bg-[#00B074] hover:bg-[#009b66] text-white shadow-emerald-500/20 cursor-pointer"
                          : "bg-slate-200 text-slate-400 cursor-not-allowed opacity-60 shadow-none"
                      }`}
                    >
                      <span>{t("ادامه به کارت به کارت")}</span>
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: CARD-TO-CARD PAYMENT & RECEIPT UPLOAD */}
            {checkoutStep === 3 && (
              <div className="flex-1 flex flex-col justify-between py-4 space-y-4">
                <div className="space-y-4 overflow-y-auto flex-1 pr-1">

                  {/* Amount to pay */}
                  <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">{t("مبلغ کل قابل انتقال:")}</span>
                    <span className="text-base font-black text-slate-900 font-mono">
                      {formatToman(totalToman)}
                    </span>
                  </div>

                  {/* 3D Realistic Bank Debit Card (Ultra-Luxury Medical Edition) */}
                  <div className="relative rounded-3xl p-6 bg-gradient-to-tr from-emerald-950 via-slate-900 to-teal-950 text-white shadow-2xl border border-emerald-500/40 space-y-5 overflow-hidden">
                    {/* Subtle medical / pharmacy cross & pills watermark pattern */}
                    <div className="absolute -right-8 -bottom-8 w-44 h-44 opacity-10 pointer-events-none select-none text-emerald-400">
                      <svg viewBox="0 0 100 100" fill="currentColor">
                        <path d="M40 10 H60 V40 H90 V60 H60 V90 H40 V60 H10 V40 H40 Z" />
                      </svg>
                    </div>
                    <div className="absolute -left-6 -top-6 w-32 h-32 opacity-10 pointer-events-none select-none text-emerald-300">
                      <svg viewBox="0 0 100 100" fill="currentColor">
                        <circle cx="50" cy="50" r="40" />
                      </svg>
                    </div>

                    {/* Card Top Row: Bank name & Contactless EMV Chip */}
                    <div className="flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-sm font-extrabold tracking-wide text-white block">
                            {bankAccount.bankName || "بانک تجارت"}
                          </span>
                          <span className="text-[10px] text-emerald-300 font-semibold tracking-wider font-mono">
                            AZ DRUG STORE • ACCOUNT
                          </span>
                        </div>
                      </div>

                      {/* Realistic EMV Gold Chip + Contactless NFC Wave */}
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-7 rounded-md bg-gradient-to-br from-amber-300 via-amber-200 to-amber-500 border border-amber-600/60 shadow-xs flex items-center justify-center relative overflow-hidden">
                          <div className="w-7 h-4 border-t border-b border-amber-700/60" />
                          <div className="absolute inset-y-0 w-3 border-l border-r border-amber-700/60" />
                        </div>
                        <span className="text-emerald-400 font-mono text-xs opacity-75">)))</span>
                      </div>
                    </div>

                    {/* Card Number - STRICT LTR to prevent number jumbling in RTL */}
                    <div className="space-y-1.5 relative z-10 pt-1">
                      <div className="text-[11px] font-medium text-emerald-200/80 flex items-center justify-between">
                        <span>{t("شماره کارت جهت واریز وجه:")}</span>
                        <span className="text-[10px] text-slate-400">{t("بانکداری آنلاین")}</span>
                      </div>
                      <div className="flex items-center justify-between bg-black/50 backdrop-blur-sm p-3 rounded-2xl border border-emerald-500/30">
                        <span
                          dir="ltr"
                          className="text-base sm:text-xl font-mono font-bold tracking-widest text-emerald-300 select-all [unicode-bidi:isolate] inline-block text-end"
                        >
                          {bankAccount.cardNumber
                            ? bankAccount.cardNumber.replace(/\s+/g, "").replace(/(\d{4})/g, "$1 ").trim()
                            : "---"}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyCard}
                          className="px-3 py-1.5 rounded-xl bg-[#00B074] hover:bg-[#009b66] active:scale-95 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-500/20"
                          title={t("کپی شماره کارت")}
                        >
                          {copiedCard ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-white" />
                              <span>{t("کپی شد")}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t("کپی کارت")}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Account Holder & Sheba */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs relative z-10 pt-1 border-t border-white/10">
                      <div>
                        <span className="text-[10px] text-slate-400 block mb-0.5">{t("صاحب حساب:")}</span>
                        <span className="font-bold text-white text-sm">
                          {bankAccount.accountHolder || "علی طالع زاده"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block mb-0.5">{t("شماره شبا (IBAN):")}</span>
                        <div className="flex items-center gap-1.5 bg-black/30 px-2 py-1 rounded-lg border border-white/5">
                          <span
                            dir="ltr"
                            className="truncate font-mono text-[11px] text-emerald-200 select-all [unicode-bidi:isolate] text-end"
                          >
                            {bankAccount.iban || "---"}
                          </span>
                          {bankAccount.iban && (
                            <button
                              type="button"
                              onClick={handleCopyIban}
                              className="text-emerald-400 hover:text-white p-1 cursor-pointer"
                              title={t("کپی شماره شبا")}
                            >
                              {copiedIban ? (
                                <Check className="w-3.5 h-3.5 text-emerald-300" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Upload Receipt Section */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <UploadCloud className="w-4 h-4 text-sky-600" />
                        <span>{t("تصویر یا اسکرین‌شات رسید واریز بانکی")}</span>
                      </label>
                      <span className="text-[10px] text-slate-400">{t("آپلود در فضای ابری")}</span>
                    </div>

                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:bg-white transition-colors cursor-pointer relative bg-white">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleReceiptUpload(e.target.files[0]);
                          }
                        }}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      {receiptPreview ? (
                        <div className="space-y-2">
                          <div className="w-20 h-20 relative mx-auto rounded-lg overflow-hidden border border-slate-200 shadow-sm">
                            <Image
                              src={receiptPreview}
                              alt={t("پیش‌نمایش رسید واریز")}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <p className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            {isUploadingReceipt ? t("در حال ذخیره در فضای ابری...") : t("رسید با موفقیت انتخاب شد")}
                          </p>
                          <p className="text-[10px] text-slate-400">{t("برای تغییر عکس کلیک کنید")}</p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <UploadCloud className="w-8 h-8 text-slate-400 mx-auto" />
                          <p className="text-xs font-bold text-slate-700">
                            {t("برای انتخاب عکس رسید کلیک کنید یا فایل را بکشید")}
                          </p>
                          <p className="text-[10px] text-slate-400">{t("عکس فیش، اسکرین‌شات اپ بانکی یا رسید اینترنتی")}</p>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                  {!uploadedReceiptUrl && (
                    <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200/80 p-2.5 rounded-xl text-center font-medium">
                      {t("⚠️ جهت تکمیل ثبت سفارش، لطفاً تصویر فیش یا اسکرین‌شات واریزی را در کادر بالا بارگذاری نمایید.")}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(2)}
                      className="h-12 px-4 rounded-2xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      {t("ویرایش مشخصات")}
                    </button>
                    <Button
                      variant="primary"
                      disabled={!isStep3Valid || isSubmittingOrder}
                      onClick={handleCompleteOrder}
                      className={`flex-1 h-12 rounded-2xl text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all ${
                        isStep3Valid && !isSubmittingOrder
                          ? "bg-[#00B074] hover:bg-[#009b66] text-white shadow-emerald-500/25 cursor-pointer"
                          : "bg-slate-200 text-slate-400 cursor-not-allowed opacity-60 shadow-none"
                      }`}
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>
                        {isSubmittingOrder
                          ? t("در حال ثبت نهایی...")
                          : !uploadedReceiptUrl
                          ? t("لطفاً ابتدا عکس فیش را بارگذاری کنید")
                          : t("تأیید پرداخت و ثبت نهایی سفارش")}
                      </span>
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: ORDER CONFIRMED SUCCESS RECEIPT */}
            {checkoutStep === 4 && (
              <div className="flex-1 flex flex-col justify-between py-6 text-center space-y-6">
                <div className="space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900">{t("سفارش شما با موفقیت ثبت گردید!")}</h3>
                    <p className="text-xs text-slate-500">
                      {t("سفارش ثبت شد و رسید پرداخت در انتظار بررسی است.")}
                    </p>
                  </div>

                  {/* Order Tracking Box */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-start">
                    <div className="flex items-center justify-between text-xs border-b border-slate-200/80 pb-2">
                      <span className="text-slate-500">{t("کد رهگیری فاکتور:")}</span>
                      <span className="font-mono font-bold text-slate-900 text-sm break-all max-w-[65%]">
                        #{completedOrderNumber}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs border-b border-slate-200/80 pb-2">
                      <span className="text-slate-500">{t("تحویل‌گیرنده:")}</span>
                      <span className="font-bold text-slate-800">{firstName} {lastName}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs border-b border-slate-200/80 pb-2">
                      <span className="text-slate-500">{t("شماره تماس:")}</span>
                      <span className="font-mono text-slate-800">{customerPhone}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">{t("مبلغ سفارش:")}</span>
                      <span className="font-bold text-emerald-700 font-mono">
                        {formatToman(completedTotal)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                    {t("پس از تأیید پرداخت، وضعیت سفارش به‌روزرسانی می‌شود.")}
                  </p>
                </div>

                <Button
                  variant="primary"
                  onClick={() => {
                    setIsCartOpen(false);
                    setCheckoutStep(1);
                  }}
                  className="w-full h-12 rounded-2xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-md cursor-pointer"
                >
                  {t("بستن و ادامه خرید در داروخانه")}
                </Button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ================= SLIDE-OVER WISHLIST DRAWER (Opens from LEFT) ================= */}
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in">
          {/* Click backdrop to close */}
          <div className="absolute inset-0" onClick={() => setIsWishlistOpen(false)} />

          <div className="fixed top-0 bottom-0 left-0 w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-5 sm:p-6 animate-in slide-in-from-left duration-300 overflow-y-auto z-50">
            {/* Header */}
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

            {/* List */}
            {wishlist.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-16 text-center space-y-3">
                <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-400 flex items-center justify-center">
                  <Heart className="w-8 h-8" />
                </div>
                <h4 className="text-sm font-bold text-slate-800">{t("لیست علاقه‌مندی‌های شما خالی است")}</h4>
                <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                  {t("داروها و مکمل‌های مورد نظر خود را با کلیک روی آیکون قلب نشان کنید تا در این بخش سریع به آن‌ها دسترسی داشته باشید.")}
                </p>
                <button
                  onClick={() => setIsWishlistOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {t("مشاهده کاتالوگ داروها")}
                </button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto py-4 space-y-3 divide-y divide-slate-100">
                {wishlist.map((item) => (
                  <div key={item.id} className="pt-3 first:pt-0 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-100 shrink-0 relative overflow-hidden">
                      <Image src={item.imageUrl} alt={t(item.name)} fill className="object-cover" unoptimized />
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

      {/* ================= AUTHENTICATION MODAL (LOGIN & SIGN UP) ================= */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute top-5 left-5 text-slate-400 hover:text-slate-700 transition-colors p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2 pt-1">
              <div className="w-12 h-12 relative mx-auto mb-2">
                <Image
                  src="/br_logo.png"
                  alt={t("داروخانه آنلاین AZ")}
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {authMode === "login" ? t("ورود به حساب کاربری") : t("ثبت‌نام در داروخانه AZ")}
              </h3>
              <p className="text-xs text-slate-500">
                {authMode === "login"
                  ? t("شماره موبایل و رمز عبور خود را وارد نمایید")
                  : t("اطلاعات خود را جهت عضویت و ثبت سفارش وارد کنید")}
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${authMode === "login"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
                  }`}
              >
                {t("ورود به حساب")}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("signup")}
                className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${authMode === "signup"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
                  }`}
              >
                {t("ثبت‌نام جدید")}
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!authPhone || !authPassword) {
                  toast.error(t("لطفاً شماره تماس / ایمیل و رمز عبور را وارد نمایید."));
                  return;
                }

                setIsAuthSubmitting(true);
                if (authMode === "login") {
                  const res = await authLogin(authPhone, authPassword);
                  setIsAuthSubmitting(false);
                  if (res.success) {
                    setIsAuthModalOpen(false);
                    toast.success(t("ورود با موفقیت انجام شد!"));
                  } else {
                    toast.error(res.error || t("اطلاعات ورود نادرست است."));
                  }
                } else {
                  const parts = (authName || "کاربر جدید").trim().split(" ");
                  const fName = parts[0] || "کاربر";
                  const lName = parts.slice(1).join(" ") || "جدید";
                  const cleanEmail = authEmail && authEmail.includes("@")
                    ? authEmail.trim()
                    : `${authPhone.replace(/[^0-9]/g, "") || Date.now()}@azdrugstore.ir`;

                  const res = await authRegister({
                    firstName: fName,
                    lastName: lName,
                    email: cleanEmail,
                    phone: authPhone,
                    password: authPassword,
                  });
                  setIsAuthSubmitting(false);
                  if (res.success) {
                    setIsAuthModalOpen(false);
                    toast.success(t("ثبت‌نام شما با موفقیت در سیستم انجام شد!"));
                  } else {
                    toast.error(res.error || t("خطا در ثبت‌نام کاربر."));
                  }
                }
              }}
              className="space-y-4"
            >
              {authMode === "signup" && (
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {t("نام و نام خانوادگی *")}
                  </label>
                  <Input
                    type="text"
                    placeholder={t("مثال: علی طالع زاده")}
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    required
                    className="h-11 rounded-xl text-xs bg-slate-50/80 border-2 border-slate-200/90 hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {t("شماره موبایل *")}
                </label>
                <Input
                  type="tel"
                  placeholder={t("مثال: 09123456789")}
                  value={authPhone}
                  onChange={(e) => setAuthPhone(e.target.value)}
                  required
                  dir="ltr"
                  className="h-11 rounded-xl text-xs bg-slate-50/80 border-2 border-slate-200/90 hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 font-mono text-end"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {t("رمز عبور *")}
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required
                  dir="ltr"
                  className="h-11 rounded-xl text-xs bg-slate-50/80 border-2 border-slate-200/90 hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 font-mono text-end"
                />
              </div>

              <Button
                type="submit"
                disabled={isAuthSubmitting}
                variant="primary"
                size="lg"
                className="w-full rounded-xl bg-[#00B074] hover:bg-[#009b66] text-white font-bold text-xs h-11 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isAuthSubmitting
                  ? t("در حال پردازش...")
                  : authMode === "login"
                  ? t("ورود به حساب کاربری")
                  : t("تکمیل ثبت‌نام و ورود")}
              </Button>

              <div className="text-center pt-2">
                <Link
                  href="/login"
                  onClick={() => setIsAuthModalOpen(false)}
                  className="text-[11px] font-bold text-slate-500 hover:text-[#00B074] transition-colors"
                >
                  {t("انتقال به صفحه اختصاصی ورود و عضویت &larr;")}
                </Link>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= 5. QUICK MENU DRAWER / HAMBURGER MODAL ================= */}
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-[120] animate-in fade-in duration-200">
          {/* Backdrop overlay: click to close */}
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity cursor-pointer"
            onClick={() => setIsMobileNavOpen(false)}
          />

          {/* Drawer Panel: pinned strictly to LEFT edge with 100% opaque luxury background */}
          <div className="fixed top-0 bottom-0 left-0 w-[310px] sm:w-[350px] max-w-[85vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-[0_25px_70px_rgba(0,0,0,0.5)] p-5 sm:p-6 flex flex-col justify-between z-[121] overflow-y-auto animate-in slide-in-from-left duration-300">
            <div className="space-y-6">
              {/* Header with Logo & Close Button */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 relative rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 p-1.5 shadow-xs border border-emerald-200 dark:border-emerald-800">
                    <Image src="/br_logo.png" alt="AZ Drug Store" fill className="object-contain" unoptimized />
                  </div>
                  <div>
                    <span className="text-sm font-black text-slate-900 dark:text-white block font-sans">AZ DRUG STORE</span>
                    <span className="text-[11px] text-[#00B074] font-bold">{t("داروخانه آنلاین و مکمل‌های سلامت")}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer shadow-xs"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId("all");
                    setIsMobileNavOpen(false);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="w-full text-start p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/80 border border-slate-200/80 hover:border-emerald-300 text-slate-800 hover:text-[#00B074] font-bold text-xs flex items-center justify-between shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#00B074] shadow-xs group-hover:scale-105 transition-transform">
                      <Store className="w-4 h-4" />
                    </div>
                    <span>{t("صفحه اصلی فروشگاه")}</span>
                  </div>
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMobileNavOpen(false);
                    const el = document.getElementById("categories-section");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full text-start p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/80 border border-slate-200/80 hover:border-emerald-300 text-slate-800 hover:text-[#00B074] font-bold text-xs flex items-center justify-between shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-emerald-600 shadow-xs group-hover:scale-105 transition-transform">
                      <LayoutGrid className="w-4 h-4" />
                    </div>
                    <span>{t("دسته‌بندی‌های دارویی")}</span>
                  </div>
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMobileNavOpen(false);
                    setIsWishlistOpen(true);
                  }}
                  className="w-full text-start p-3 rounded-2xl bg-slate-50 hover:bg-rose-50/80 border border-slate-200/80 hover:border-rose-300 text-slate-800 hover:text-rose-600 font-bold text-xs flex items-center justify-between shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-rose-500 shadow-xs group-hover:scale-105 transition-transform">
                      <Heart className="w-4 h-4 fill-rose-100" />
                    </div>
                    <span>{t("لیست علاقه‌مندی‌ها")}</span>
                  </div>
                  {wishlist.length > 0 ? (
                    <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-bold">
                      {wishlist.length} {t("کالا")}
                    </span>
                  ) : (
                    <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMobileNavOpen(false);
                    setIsCartOpen(true);
                  }}
                  className="w-full text-start p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/80 border border-slate-200/80 hover:border-emerald-300 text-slate-800 hover:text-[#00B074] font-bold text-xs flex items-center justify-between shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#00B074] shadow-xs group-hover:scale-105 transition-transform">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                    <span>{t("سبد خرید و تسویه‌حساب")}</span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-[#00B074] px-2.5 py-0.5 rounded-full font-bold">
                    {totalItems} {t("مورد")}
                  </span>
                </button>

                <Link
                  href={user ? "/profile" : "/login"}
                  onClick={() => setIsMobileNavOpen(false)}
                  className="w-full text-start p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/80 border border-slate-200/80 hover:border-emerald-300 text-slate-800 hover:text-[#00B074] font-bold text-xs flex items-center justify-between shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-xs group-hover:scale-105 transition-transform">
                      <User className="w-4 h-4 text-[#00B074]" />
                    </div>
                    <span>{user ? `${t("پروفایل")}: ${user.firstName} ${user.lastName}` : t("ورود یا عضویت در داروخانه")}</span>
                  </div>
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Quick Categories List */}
              <div className="pt-2">
                <span className="text-[11px] font-bold text-slate-400 block mb-2 px-1">{t("دسترسی سریع به گروه‌ها:")}</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {categoryBoxes.slice(0, 6).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategoryId(cat.id);
                        setIsMobileNavOpen(false);
                        const el = document.getElementById("products-catalog-section");
                        el?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={`text-start px-2.5 py-2 rounded-xl text-[11px] font-bold truncate transition-colors ${
                        selectedCategoryId === cat.id
                          ? "bg-[#00B074] text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                    >
                      {t(cat.name)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Support Call Box */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-3.5 mt-4">
              <p className="text-[11px] text-slate-500 font-medium">{t("مشاوره تخصصی و سفارش تلفنی دارو")}</p>
              <a
                href="tel:02188990024"
                className="text-sm font-black text-[#00B074] dir-ltr flex items-center justify-center gap-2 font-mono hover:underline"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{t("۰۲۱-۸۸۹۹۰۰۲۴")}</span>
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
