"use client";
import { useLanguage } from "./language";
import { useMounted } from "./use-mounted";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingCart,
  ShieldCheck,
  Check,
  Truck,
  Heart,
  Share2,
  Star,
  Minus,
  Plus,
  ArrowLeft,
  Clock,
  Sparkles,
  ThermometerSnowflake,
  AlertCircle,
  X,
  Copy,
  CheckCircle2,
  UploadCloud,
  FileText,
  BadgePercent,
  CheckSquare,
  MapPin,
  Pill,
  Eye,
  User,
  Phone,
  Mail,
} from "lucide-react";
import { FormattedProduct, CategoryItem, BankAccountInfo } from "@/services/product-service";
import { useCartStore } from "@/stores/cart-store";

import { toast } from "sonner";

interface ProductDetailClientProps {
  product: FormattedProduct;
  relatedProducts: FormattedProduct[];
  categories?: CategoryItem[];
  bankAccount?: BankAccountInfo | null;
}

export function ProductDetailClient({
  product,
  relatedProducts,
  bankAccount = null,
}: ProductDetailClientProps) {
  const { t, formatToman } = useLanguage();
  const cartStore = useCartStore();
  const mounted = useMounted();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"desc" | "usage" | "specs" | "warnings">("desc");

  // Cart & Checkout Drawer States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);

  // Checkout Form States
  const [customerFirstName, setCustomerFirstName] = useState("");
  const [customerLastName, setCustomerLastName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");

  // Step 3 Payment & Receipt Upload States
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploadedReceiptUrl, setUploadedReceiptUrl] = useState<string>("");
  const [isUploadingReceipt, setIsUploadingReceipt] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Wishlist state
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<import("./profile-client").AddressRecord[]>([]);

  useEffect(() => {
    // Fetch saved user addresses from profile
    fetch("/api/user/addresses")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && Array.isArray(d.addresses)) {
          setSavedAddresses(d.addresses);
          const def = d.addresses.find((a: { isDefault: boolean }) => a.isDefault) || d.addresses[0];
          if (def) {
            const parts = (def.fullName || "").split(" ");
            setCustomerFirstName(parts[0] || "");
            setCustomerLastName(parts.slice(1).join(" ") || "");
            setCustomerPhone(def.phone || "");
            setDeliveryAddress(def.address || "");
          }
        }
      })
      .catch(() => {});

    // Check if item is in wishlist
    const restore = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("az_wishlist");
        if (saved) {
          const list = JSON.parse(saved);
          setIsWishlisted(list.some((item: FormattedProduct) => item.id === product.id));
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(restore);
  }, [product.id]);

  const toggleWishlist = () => {
    try {
      const saved = localStorage.getItem("az_wishlist");
      let list = saved ? JSON.parse(saved) : [];
      if (isWishlisted) {
        list = list.filter((item: FormattedProduct) => item.id !== product.id);
        setIsWishlisted(false);
        toast.info(t("محصول از لیست علاقه‌مندی‌ها حذف شد"));
      } else {
        list.push(product);
        setIsWishlisted(true);
        toast.success(t("محصول به لیست علاقه‌مندی‌ها افزوده شد"));
      }
      localStorage.setItem("az_wishlist", JSON.stringify(list));
    } catch {
      toast.error(t("خطا در ذخیره علاقه‌مندی‌ها"));
    }
  };

  const handleShare = async () => {
    if (typeof window !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: t(product.name),
          text: `AZ Drug Store • ${t(product.name)}`,
          url: window.location.href,
        });
      } catch {
        // user cancelled
      }
    } else if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success(t("لینک محصول کپی شد!"));
    }
  };

  const allImages = product.images && product.images.length > 0
    ? product.images
    : [product.imageUrl];

  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice !== null && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;

  const maxStock = Math.max(1, product.stock || 1);

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > maxStock) {
        toast.warning(`${t("حداکثر موجودی قابل سفارش")} ${maxStock}`);
        return maxStock;
      }
      return next;
    });
  };

  const handleAddToCart = () => {
    if (!product.inStock || product.stock <= 0) {
      toast.error(t("متأسفانه این محصول در حال حاضر ناموجود است"));
      return;
    }
    cartStore.addItem(
      {
        id: product.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        discountPrice: product.discountPrice,
        imageUrl: product.imageUrl,
        requiresPrescription: product.requiresPrescription,
      },
      quantity
    );
    toast.success(`${quantity} × «${t(product.name)}» • ${t("به سبد خرید افزوده شد")}`);
  };

  const handleQuickCheckout = () => {
    handleAddToCart();
    setCheckoutStep(1);
    setIsCartOpen(true);
  };

  // Step 2 Validation: First name, Last name, Phone (10+ digits), Address (5+ chars)
  const isStep2Valid =
    customerFirstName.trim().length >= 2 &&
    customerLastName.trim().length >= 2 &&
    customerPhone.trim().replace(/\D/g, "").length >= 10 &&
    deliveryAddress.trim().length >= 5;

  // Handle Receipt Upload
  const handleReceiptFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    setUploadedReceiptUrl("");
    setReceiptFile(file);
    setIsUploadingReceipt(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload/receipt", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.url) {
        setUploadedReceiptUrl(data.url);
        toast.success(t("عکس فیش واریزی با موفقیت در فضای ابری ذخیره شد!"));
      } else {
        toast.error(data.error || t("خطا در آپلود فیش بانکی"));
      }
    } catch {
      toast.error(t("خطا در ارسال تصویر فیش به سرور"));
    } finally {
      setIsUploadingReceipt(false);
    }
  };

  // Submit Final Order
  const handleFinalOrderSubmit = async () => {
    if (!uploadedReceiptUrl) {
      toast.error(t("لطفاً ابتدا تصویر فیش واریزی را آپلود نمایید."));
      return;
    }

    setIsSubmittingOrder(true);
    try {
      const orderPayload = {
        customerName: `${customerFirstName.trim()} ${customerLastName.trim()}`,
        phone: customerPhone.trim(),
        email: customerEmail.trim() || undefined,
        address: deliveryAddress.trim(),
        total: cartStore.getTotalPriceToman(),
        receiptUrl: uploadedReceiptUrl,
        items: cartStore.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          price: i.discountPrice ?? i.price,
        })),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(t("سفارش شما با موفقیت ثبت شد و به واحد داروسازی ارسال گردید!"));
        cartStore.clearCart();
        setIsCartOpen(false);
        setCheckoutStep(1);
        setUploadedReceiptUrl("");
        setReceiptFile(null);
      } else {
        toast.error(data.error || t("خطا در ثبت نهایی سفارش"));
      }
    } catch {
      toast.error(t("خطای ارتباط با سرور در هنگام ثبت سفارش"));
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const totalItems = mounted ? cartStore.getTotalItems() : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col antialiased selection:bg-[#00B074] selection:text-white">
      
      {/* Top Notification Bar */}
      <div className="bg-slate-900 text-white text-[11px] sm:text-xs py-2 px-4 text-center font-bold tracking-wide flex items-center justify-center gap-2 border-b border-slate-800">
        <Sparkles className="w-3.5 h-3.5 text-[#00B074]" />
        <span>{t("ارسال رایگان سفارش‌های بالای ۵۰۰ هزار تومان در سراسر کشور با بسته‌بندی ایمن دارویی")}</span>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
          
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#00B074] to-emerald-700 flex items-center justify-center shadow-md shadow-emerald-600/25 group-hover:scale-105 transition-transform">
              <Pill className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                AZ DRUG STORE
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold text-[#00B074]">
                {t("داروخانه آنلاین و مرکز مکمل‌های سلامت")}
              </span>
            </div>
          </Link>

          {/* Quick Breadcrumbs or Title in Header */}
          <div className="hidden lg:flex items-center gap-2 text-xs font-bold text-slate-500">
            <Link href="/" className="hover:text-[#00B074] transition-colors">{t("صفحه اصلی")}</Link>
            <span>/</span>
            <Link href={`/category/${product.categoryId || "all"}`} className="hover:text-[#00B074] transition-colors">
              {t(product.category)}
            </Link>
            <span>/</span>
            <span className="text-slate-900 truncate max-w-[200px]">{t(product.name)}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Wishlist Button */}
            <button
              type="button"
              onClick={toggleWishlist}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                isWishlisted
                  ? "bg-rose-50 text-rose-600 border border-rose-200"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
              title={isWishlisted ? t("حذف از علاقه‌مندی‌ها") : t("افزودن به علاقه‌مندی‌ها")}
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? "fill-rose-500" : ""}`} />
            </button>

            {/* User Profile Link */}
            <Link
              href="/profile"
              className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-[#00B074] flex items-center justify-center transition-all cursor-pointer"
              title={t("پروفایل کاربری و سفارش‌ها")}
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Share Button */}
            <button
              type="button"
              onClick={handleShare}
              className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer"
              title={t("اشتراک‌گذاری محصول")}
            >
              <Share2 className="w-5 h-5" />
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => {
                setCheckoutStep(1);
                setIsCartOpen(true);
              }}
              className="relative w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-[#00B074] flex items-center justify-center transition-all cursor-pointer"
              title={t("مشاهده سبد خرید")}
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#00B074] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {totalItems}
                </span>
              )}
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 w-full space-y-10 sm:space-y-14">

        {/* Breadcrumb Navigation on Mobile/Tablet */}
        <nav className="flex items-center gap-2 text-xs font-bold text-slate-400 overflow-x-auto whitespace-nowrap pb-1">
          <Link href="/" className="hover:text-[#00B074] transition-colors">{t("خانه")}</Link>
          <span>/</span>
          <Link href="/category/all" className="hover:text-[#00B074] transition-colors">{t("دسته‌بندی‌ها")}</Link>
          <span>/</span>
          <Link href={`/category/${product.categoryId || "all"}`} className="hover:text-[#00B074] transition-colors">
            {t(product.category)}
          </Link>
          <span>/</span>
          <span className="text-slate-800">{t(product.name)}</span>
        </nav>

        {/* Top Product Hero Showcase (2-Column Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start bg-white rounded-[32px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 shadow-xl shadow-slate-900/5 border border-slate-200/80">
          
          {/* Side 1: Product Images Gallery (5 cols on Desktop) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            
            {/* Main Visual Frame */}
            <div className="relative w-full aspect-square rounded-[28px] overflow-hidden bg-gradient-to-b from-slate-50 via-slate-100/60 to-slate-200/40 border border-slate-200/80 shadow-inner flex items-center justify-center p-6 group">
              
              <Image
                src={allImages[selectedImageIndex] || product.imageUrl}
                alt={t(product.name)}
                fill
                priority
                className="object-contain p-6 select-none transition-transform duration-500 group-hover:scale-105"
                unoptimized
              />

              {/* Badges Overlay */}
              <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
                {hasDiscount && (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-500 text-white text-xs font-black shadow-md shadow-rose-500/25">
                    <BadgePercent className="w-3.5 h-3.5" />
                    <span>{discountPercent}{t("٪ تخفیف")}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-500/25">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t("تضمین اصالت")}</span>
                </span>
                {product.requiresPrescription ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-500/25">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t("داروی با نسخه")}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sky-500 text-white text-xs font-bold shadow-md shadow-sky-500/25">
                    <Pill className="w-3.5 h-3.5" />
                    <span>{t("مکمل بدون نسخه (OTC)")}</span>
                  </span>
                )}
              </div>

              {/* Batch & Expiry Tag at Bottom */}
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-bold text-slate-500 bg-white/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/80 shadow-2xs">
                <span>{t("شناسه بچ:")} {product.batchNumber}</span>
                <span>{t("انقضا:")} {product.expiry}</span>
              </div>
            </div>

            {/* Thumbnail Switcher (if multiple images) */}
            {allImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer ${
                      selectedImageIndex === idx
                        ? "border-[#00B074] shadow-md scale-105"
                        : "border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt={`Thumbnail ${idx + 1}`} fill className="object-cover" unoptimized />
                  </button>
                ))}
              </div>
            )}

            {/* 4 Golden Pharmacy Guarantees */}
            <div className="grid grid-cols-2 gap-2.5 pt-3">
              <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                <Truck className="w-4 h-4 text-[#00B074] shrink-0" />
                <span className="text-[11px] font-bold text-slate-700">{t("ارسال اکسپرس سراسری")}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                <ThermometerSnowflake className="w-4 h-4 text-[#00B074] shrink-0" />
                <span className="text-[11px] font-bold text-slate-700">{t("زنجیره سرمایش استاندارد")}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                <ShieldCheck className="w-4 h-4 text-[#00B074] shrink-0" />
                <span className="text-[11px] font-bold text-slate-700">{t("تأییدیه رسمی TTAC")}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                <Clock className="w-4 h-4 text-[#00B074] shrink-0" />
                <span className="text-[11px] font-bold text-slate-700">{t("مشاوره با داروساز")}</span>
              </div>
            </div>

          </div>

          {/* Side 2: Product Specifications & Purchase Box (7 cols on Desktop) */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full space-y-6 text-start">
            
            {/* Top Brand & Category Meta */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-[#00B074] border border-emerald-100/80 text-xs font-bold">
                  {t(product.category)}
                </span>
                <span className="text-xs text-slate-400 font-mono font-medium">{t("کد کالا:")} {product.sku}</span>
              </div>

              {/* Product Full Title */}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight tracking-tight">
                {t(product.name)}
              </h1>

              {/* Sub-label / Brand Name */}
              <div className="flex items-center gap-4 text-xs sm:text-sm font-bold text-slate-600">
                <span>{t("برند سازنده:")} <strong className="text-slate-900">{t(product.brand || "")}</strong></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                <div className="flex items-center gap-1 text-amber-500 font-mono">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-slate-800 font-bold">{product.rating}</span>
                  <span className="text-slate-400 text-xs">{t("(۲۸ نظر خریداران)")}</span>
                </div>
              </div>
            </div>

            {/* Price Box with Luxury Pharmacy Styling */}
            <div className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-slate-500">{t("قیمت مصرف‌کننده:")}</span>
                
                {hasDiscount && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm line-through text-slate-400 font-mono font-medium">
                      {formatToman(product.price)}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-rose-500 text-white text-[11px] font-black">
                      {discountPercent}{t("٪ تخفیف")}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <span className="text-xs sm:text-sm font-bold text-slate-700">{t("قیمت نهایی برای شما:")}</span>
                <div className="flex items-baseline gap-1.5 text-emerald-600">
                  <span className="text-2xl sm:text-3xl lg:text-4xl font-black font-mono tracking-tight text-[#00B074]">
                    {formatToman(effectivePrice)}
                  </span>
                </div>
              </div>

              {hasDiscount && (
                <p className="text-[11px] text-emerald-600 font-bold text-end pt-1 border-t border-slate-200/60">
                  {t("سود شما از این خرید:")} {formatToman(product.price - product.discountPrice!)}
                </p>
              )}
            </div>

            {/* Inventory Status with Live Pulsing Green Dot */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200/70 shadow-2xs">
              <div className="flex items-center gap-2.5">
                {product.inStock && product.stock > 0 ? (
                  <>
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00B074] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-[#00B074]"></span>
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-800">
                      {t("موجود در انبار مرکزی داروخانه (")}{product.stock} {t("عدد در دسترس)")}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                    <span className="text-xs sm:text-sm font-bold text-rose-600">
                      {t("متأسفانه این محصول در حال حاضر ناموجود است")}
                    </span>
                  </>
                )}
              </div>
              <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">{t("آماده ارسال فوری")}</span>
            </div>

            {/* Quantity Selector & Purchase Actions (Checkout + Add to Cart) */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                
                {/* Quantity Controller */}
                {product.inStock && product.stock > 0 && (
                  <div className="flex items-center justify-between sm:justify-center gap-3 h-12 px-3 rounded-2xl bg-slate-100 border border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(-1)}
                      className="w-8 h-8 rounded-xl bg-white hover:bg-slate-200 flex items-center justify-center text-slate-700 shadow-2xs transition-all active:scale-95 cursor-pointer"
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-mono font-black text-sm w-8 text-center">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(1)}
                      className="w-8 h-8 rounded-xl bg-white hover:bg-slate-200 flex items-center justify-center text-slate-700 shadow-2xs transition-all active:scale-95 cursor-pointer"
                      disabled={quantity >= maxStock}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Button 1: Add to Cart */}
                {product.inStock && product.stock > 0 ? (
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex-1 h-12 px-6 rounded-2xl bg-[#00B074] hover:bg-[#009b66] text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{t("افزودن به سبد خرید")}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex-1 h-12 px-6 rounded-2xl bg-slate-200 text-slate-400 font-bold text-xs sm:text-sm cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <span>{t("اطلاع به من در زمان موجود شدن")}</span>
                  </button>
                )}

                {/* Button 2: Quick Checkout Button (سفارش سریع و تسویه حساب) */}
                {product.inStock && product.stock > 0 && (
                  <button
                    type="button"
                    onClick={handleQuickCheckout}
                    className="h-12 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-lg shadow-slate-900/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckSquare className="w-4 h-4 text-[#00B074]" />
                    <span>{t("تسویه و خرید سریع")}</span>
                    <ArrowLeft className="w-4 h-4 text-slate-400" />
                  </button>
                )}

              </div>

              {/* Consultation Hotline Note */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <span>{t("سؤال دارویی دارید؟ با داروساز مشورت کنید:")}</span>
                <a href="tel:02188990024" className="text-[#00B074] font-bold hover:underline font-mono">
                  {t("۰۲۱-۸۸۹۹۰۰۲۴")}
                </a>
              </div>
            </div>

          </div>

        </div>

        {/* Detailed Information Tabs */}
        <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-xl shadow-slate-900/5 border border-slate-200/80 space-y-6">
          
          {/* Tab Headers */}
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab("desc")}
              className={`px-4 sm:px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "desc"
                  ? "bg-[#00B074] text-white shadow-md shadow-emerald-500/20"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t("معرفی و کاربرد")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("usage")}
              className={`px-4 sm:px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "usage"
                  ? "bg-[#00B074] text-white shadow-md shadow-emerald-500/20"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t("طریقه و دستور مصرف")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("specs")}
              className={`px-4 sm:px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "specs"
                  ? "bg-[#00B074] text-white shadow-md shadow-emerald-500/20"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t("مشخصات فنی و اصالت")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("warnings")}
              className={`px-4 sm:px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "warnings"
                  ? "bg-[#00B074] text-white shadow-md shadow-emerald-500/20"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t("شرایط نگهداری و هشدارها")}
            </button>
          </div>

          {/* Tab Content */}
          <div className="text-start text-slate-700 leading-relaxed text-sm sm:text-base pt-2">
            
            {activeTab === "desc" && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">{t("توضیحات و کاربرد تخصصی:")}</h3>
                <p className="text-slate-600 leading-8">
                  {t(product.description || "توضیحی ثبت نشده است.")}
                </p>
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-xs sm:text-sm text-emerald-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-[#00B074]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>{t("تأییدیه کنترل کیفی داروخانه:")}</span>
                  </div>
                  <p>{t("محصول دارای کد ردیابی و اصالت کالا (TTAC) و ضمانت سلامت فیزیکی هنگام تحویل است.")}</p>
                </div>
              </div>
            )}

            {activeTab === "usage" && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">{t("نحوه و دستور مصرف:")}</h3>
                <p className="text-slate-600 leading-8">
                  {t(product.dosageInstructions || "دستور مصرف ثبت نشده است.")}
                </p>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">{t("مشخصات و جدول فنی:")}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                    <span className="text-slate-400 font-bold">{t("دسته‌بندی:")}</span>
                    <span className="font-bold text-slate-800">{t(product.category)}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                    <span className="text-slate-400 font-bold">{t("برند:")}</span>
                    <span className="font-bold text-slate-800">{t(product.brand || "")}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                    <span className="text-slate-400 font-bold">{t("کد انحصاری کالا (SKU):")}</span>
                    <span className="font-mono font-bold text-slate-800">{product.sku}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                    <span className="text-slate-400 font-bold">{t("نیاز به نسخه پزشک:")}</span>
                    <span className="font-bold text-slate-800">{product.requiresPrescription ? t("بله (داروی تخصصی)") : t("خیر (OTC)")}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                    <span className="text-slate-400 font-bold">{t("شماره بچ انبار:")}</span>
                    <span className="font-mono font-bold text-slate-800">{product.batchNumber}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                    <span className="text-slate-400 font-bold">{t("تاریخ انقضا:")}</span>
                    <span className="font-mono font-bold text-slate-800">{product.expiry}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "warnings" && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">{t("شرایط نگهداری و موارد احتیاط:")}</h3>
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs sm:text-sm space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-amber-800">
                    <AlertCircle className="w-4 h-4" />
                    <span>{t("شرایط استاندارد نگهداری:")}</span>
                  </div>
                  <p>
                    {t(product.storageConditions || "شرایط نگهداری ثبت نشده است.")}
                  </p>
                </div>
                {product.sideEffects && (
                  <div className="pt-2">
                    <h4 className="font-bold text-slate-800 text-sm mb-1">{t("عوارض احتمالی و هشدارها:")}</h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-7">{t(product.sideEffects || "")}</p>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

        {/* Related Products Section (محصولات مرتبط و مکمل‌های پیشنهادی) */}
        {relatedProducts && relatedProducts.length > 0 && (
          <section className="space-y-6 pt-6">
            
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-start">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-[#00B074] text-xs font-bold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t("پیشنهاد هوشمند داروساز")}</span>
                </div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
                  {t("محصولات مرتبط و مکمل‌های پیشنهادی")}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                  {t("مشتریانی که این دارو را خریده‌اند، این محصولات را نیز به سبد سفارش خود اضافه کرده‌اند:")}
                </p>
              </div>

              <Link
                href={`/category/${product.categoryId || "all"}`}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#00B074] hover:text-[#009b66] transition-colors self-start sm:self-auto"
              >
                <span>{t("مشاهده بیشتر در دسته")} {t(product.category)}</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>

            {/* Related Products Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.slice(0, 4).map((rel) => {
                const relEffective = rel.discountPrice ?? rel.price;
                const relHasDiscount = rel.discountPrice !== null && rel.discountPrice < rel.price;
                const relDiscountPercent = relHasDiscount
                  ? Math.round(((rel.price - rel.discountPrice!) / rel.price) * 100)
                  : 0;

                return (
                  <div
                    key={rel.id}
                    className="group bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      {/* Image Frame */}
                      <Link href={`/product/${rel.id}`} className="block relative w-full aspect-square rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden mb-3 p-3">
                        <Image
                          src={rel.imageUrl}
                          alt={t(rel.name)}
                          fill
                          className="object-contain p-2 group-hover:scale-105 transition-transform duration-300 select-none"
                          unoptimized
                        />
                        {relHasDiscount && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-rose-500 text-white text-[10px] font-black shadow-xs">
                            {relDiscountPercent}{t("٪")}
                          </span>
                        )}
                      </Link>

                      {/* Category & Brand */}
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold mb-1">
                        <span>{t(rel.category)}</span>
                        <span>{t(rel.brand || "")}</span>
                      </div>

                      {/* Product Name */}
                      <Link href={`/product/${rel.id}`}>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#00B074] transition-colors line-clamp-2 leading-snug">
                          {t(rel.name)}
                        </h3>
                      </Link>
                    </div>

                    {/* Price & Add to Cart */}
                    <div className="pt-3 border-t border-slate-100 mt-3 space-y-2.5">
                      <div className="flex items-baseline justify-between text-end">
                        <span className="text-[10px] text-slate-400 font-bold">{t("قیمت:")}</span>
                        <div className="flex flex-col items-end">
                          {relHasDiscount && (
                            <span className="text-[10px] line-through text-slate-400 font-mono">
                              {formatToman(rel.price)}
                            </span>
                          )}
                          <span className="text-xs sm:text-sm font-black text-slate-900 font-mono">
                            {formatToman(relEffective)}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1.5">
                        {rel.inStock ? (
                          <button
                            type="button"
                            onClick={() => {
                              cartStore.addItem({
                                id: rel.id,
                                productId: rel.id,
                                name: rel.name,
                                slug: rel.slug,
                                price: rel.price,
                                discountPrice: rel.discountPrice,
                                imageUrl: rel.imageUrl,
                                requiresPrescription: rel.requiresPrescription,
                              });
                              toast.success(`${t(rel.name)} • ${t("به سبد خرید افزوده شد")}`);
                            }}
                            className="flex-1 h-9 rounded-xl bg-[#00B074] hover:bg-[#009b66] active:scale-95 text-white text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>{t("افزودن")}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="flex-1 h-9 rounded-xl bg-slate-100 text-slate-400 text-[11px] sm:text-xs font-bold cursor-not-allowed flex items-center justify-center"
                          >
                            {t("ناموجود")}
                          </button>
                        )}

                        <Link
                          href={`/product/${rel.id}`}
                          title={t("مشاهده مشخصات کامل دارو")}
                          className="h-9 px-2.5 rounded-xl border border-slate-200 hover:border-[#00B074] bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#00B074] flex items-center justify-center gap-1 text-[11px] font-bold transition-all active:scale-95 shadow-xs flex-shrink-0 cursor-pointer group"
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

          </section>
        )}

      </main>

      {/* Cart Drawer / Multi-Step Checkout Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsCartOpen(false)}
          />

          <div className="fixed inset-y-0 left-0 max-w-full flex pl-0 sm:pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between text-start">
              
              {/* Drawer Header & Stepper */}
              <div className="p-5 border-b border-slate-100 bg-slate-50/70">
                <div className="flex items-center justify-between pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#00B074] flex items-center justify-center font-bold">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">
                        {checkoutStep === 1 && t("سبد خرید شما")}
                        {checkoutStep === 2 && t("اطلاعات تحویل و گیرنده")}
                        {checkoutStep === 3 && t("پرداخت کارت به کارت و فیش")}
                      </h3>
                      <p className="text-[10px] text-slate-500">
                        {t("مرحله")} {checkoutStep} {t("از ۳:")} {checkoutStep === 1 ? t("بررسی اقلام") : checkoutStep === 2 ? t("ثبت نشانی") : t("انتقال وجه و آپلود رسید")}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="w-8 h-8 rounded-full bg-white hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer shadow-2xs"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center gap-2 pt-2">
                  <div className={`flex-1 h-1.5 rounded-full transition-all ${checkoutStep >= 1 ? "bg-[#00B074]" : "bg-slate-200"}`} />
                  <div className={`flex-1 h-1.5 rounded-full transition-all ${checkoutStep >= 2 ? "bg-[#00B074]" : "bg-slate-200"}`} />
                  <div className={`flex-1 h-1.5 rounded-full transition-all ${checkoutStep >= 3 ? "bg-[#00B074]" : "bg-slate-200"}`} />
                </div>
              </div>

              {/* Drawer Body by Step */}
              <div className="flex-1 overflow-y-auto p-5">
                
                {/* Step 1: Cart Items */}
                {checkoutStep === 1 && (
                  <div>
                    {cartStore.items.length === 0 ? (
                      <div className="flex flex-col items-center justify-center text-center space-y-3 py-16">
                        <ShoppingCart className="w-12 h-12 text-slate-300" />
                        <p className="text-sm font-bold text-slate-700">{t("سبد خرید شما در حال حاضر خالی است.")}</p>
                        <button
                          onClick={() => setIsCartOpen(false)}
                          className="px-6 py-2 rounded-xl bg-[#00B074] text-white text-xs font-bold cursor-pointer"
                        >
                          {t("مشاهده و افزودن کالا")}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3 divide-y divide-slate-100">
                        {cartStore.items.map((item) => (
                          <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                            <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 shrink-0 relative overflow-hidden">
                              <Image src={item.imageUrl || product.imageUrl} alt={t(item.name)} fill className="object-cover" unoptimized />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-bold text-slate-900 truncate">{t(item.name)}</h4>
                              <p className="text-[11px] text-[#00B074] font-mono font-bold mt-0.5">
                                {formatToman(item.discountPrice ?? item.price)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => cartStore.updateQuantity(item.productId, item.quantity - 1)}
                                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <span className="text-xs font-mono font-bold w-4 text-center">{item.quantity}</span>
                              <button
                                onClick={() => cartStore.updateQuantity(item.productId, item.quantity + 1)}
                                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Step 2: Shipping & Delivery Info */}
                {checkoutStep === 2 && (
                  <div className="space-y-4">
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-900 font-bold flex items-center justify-between">
                      <span>{t("مشخصات تحویل‌گیرنده را جهت ارسال دقیق بسته وارد نمایید.")}</span>
                      <Link href="/profile" target="_blank" className="text-[#00B074] hover:underline text-[11px]">
                        {t("مدیریت آدرس‌ها &larr;")}
                      </Link>
                    </div>

                    {/* Saved Addresses Quick Selection */}
                    {savedAddresses.length > 0 && (
                      <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                        <span className="text-[11px] font-bold text-slate-600 block">
                          {t("انتخاب از آدرس‌های ذخیره‌شده شما در تهران:")}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {savedAddresses.map((addr) => (
                            <button
                              key={addr.id}
                              type="button"
                              onClick={() => {
                                const parts = (addr.fullName || "").split(" ");
                                setCustomerFirstName(parts[0] || "");
                                setCustomerLastName(parts.slice(1).join(" ") || "");
                                setCustomerPhone(addr.phone || "");
                                setDeliveryAddress(addr.address || "");
                                toast.success(t("آدرس ذخیره‌شده انتخاب گردید."));
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-[#00B074] text-slate-800 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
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
                        <input
                          type="text"
                          value={customerFirstName}
                          onChange={(e) => setCustomerFirstName(e.target.value)}
                          placeholder={t("مثال: علی")}
                          className="w-full h-11 px-3.5 rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-normal outline-none transition-all duration-200 shadow-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-black text-slate-800 flex items-center gap-1 mb-1.5">
                          <User className="w-3.5 h-3.5 text-slate-500" />
                          <span>{t("نام خانوادگی")}</span>
                          <span className="text-rose-500 font-bold">*</span>
                        </label>
                        <input
                          type="text"
                          value={customerLastName}
                          onChange={(e) => setCustomerLastName(e.target.value)}
                          placeholder={t("مثال: محمدی")}
                          className="w-full h-11 px-3.5 rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-normal outline-none transition-all duration-200 shadow-xs"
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
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder={t("۰۹۱۲۳۴۵۶۷۸۹")}
                        className="w-full h-11 px-3.5 rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-mono font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-normal outline-none transition-all duration-200 shadow-xs text-end"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-black text-slate-800 flex items-center gap-1 mb-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span>{t("آدرس دقیق پستی منزل یا محل تحویل")}</span>
                        <span className="text-rose-500 font-bold">*</span>
                      </label>
                      <textarea
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder={t("استان، شهر، خیابان، کوچه، پلاک، واحد...")}
                        rows={3}
                        className="w-full p-3.5 rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-normal outline-none transition-all duration-200 shadow-xs leading-relaxed"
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
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="w-full h-11 px-3.5 rounded-xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-mono text-slate-900 placeholder:text-slate-400 placeholder:font-normal outline-none transition-all duration-200 shadow-xs text-end"
                        dir="ltr"
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Card to Card & Receipt Upload */}
                {checkoutStep === 3 && (
                  <div className="space-y-5">
                    
                    {/* Amount to pay */}
                    <div className="p-3.5 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">{t("مبلغ کل قابل انتقال:")}</span>
                      <span className="text-base font-black text-[#00B074] font-mono">
                        {formatToman(cartStore.getTotalPriceToman())}
                      </span>
                    </div>

                    {/* Luxury Medical Debit Card */}
                    <div className="relative rounded-3xl p-5 bg-gradient-to-tr from-slate-950 via-slate-900 to-emerald-950 text-white shadow-xl border border-emerald-500/20 space-y-4 overflow-hidden">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-7 rounded-md bg-gradient-to-tr from-amber-300 to-amber-500 shadow-xs" />
                        <span className="text-xs font-bold text-emerald-400">
                          {bankAccount?.bankName || "بانک سامان"}
                        </span>
                      </div>

                      {/* Card Number LTR font */}
                      <div className="text-center py-2">
                        <span className="text-[10px] text-slate-400 block mb-1">{t("شماره کارت جهت واریز:")}</span>
                        <div
                          dir="ltr"
                          className="[unicode-bidi:isolate] inline-block font-mono text-lg sm:text-xl font-black tracking-widest text-white select-all bg-black/40 px-3 py-1.5 rounded-xl border border-white/10"
                        >
                          {bankAccount?.cardNumber || "۶۲۱۹-۸۶۱۰-۱۱۱۱-۲۲۲۲"}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1 border-t border-white/10">
                        <div>
                          <span className="text-[10px] text-slate-400 block">{t("صاحب حساب:")}</span>
                          <span className="font-bold">{bankAccount?.accountHolder || t("داروخانه آنلاین AZ")}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (bankAccount?.cardNumber) {
                              navigator.clipboard.writeText(bankAccount.cardNumber.replace(/\D/g, ""));
                              toast.success(t("شماره کارت در حافظه کپی شد!"));
                            }
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{t("کپی کارت")}</span>
                        </button>
                      </div>
                    </div>

                    {/* Receipt Screenshot Upload */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 block">
                        {t("تصویر یا اسکرین‌شات رسید واریز بانکی *")}
                      </label>
                      <div className="border-2 border-dashed border-slate-300 hover:border-[#00B074] rounded-2xl p-5 text-center cursor-pointer relative bg-slate-50 transition-colors">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleReceiptFileChange}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        <UploadCloud className="w-8 h-8 text-[#00B074] mx-auto mb-2" />
                        <p className="text-xs font-bold text-slate-700">
                          {receiptFile ? receiptFile.name : t("برای انتخاب عکس فیش کلیک کنید یا فایل را بکشید")}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">{t("عکس فیش، اسکرین‌شات همراه بانک یا رسید اینترنتی")}</p>
                      </div>

                      {isUploadingReceipt && (
                        <p className="text-xs text-[#00B074] font-bold text-center animate-pulse">
                          {t("در حال آپلود ایمن فیش در فضای ابری کلودفلیر...")}
                        </p>
                      )}

                      {uploadedReceiptUrl && (
                        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                          <CheckCircle2 className="w-4 h-4 text-[#00B074]" />
                          <span>{t("فیش واریزی با موفقیت متصل شد!")}</span>
                        </div>
                      )}
                    </div>

                  </div>
                )}

              </div>

              {/* Drawer Footer Actions */}
              <div className="p-5 border-t border-slate-100 bg-white space-y-3">
                {checkoutStep === 1 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span>{t("مجموع قابل پرداخت:")}</span>
                      <span className="font-mono text-base text-[#00B074]">
                        {formatToman(cartStore.getTotalPriceToman())}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={cartStore.items.length === 0}
                      onClick={() => setCheckoutStep(2)}
                      className="w-full h-12 rounded-2xl bg-[#00B074] hover:bg-[#009b66] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
                    >
                      <span>{t("تکمیل مشخصات و آدرس تحویل")}</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {checkoutStep === 2 && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(1)}
                      className="h-12 px-5 rounded-2xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                    >
                      {t("بازگشت")}
                    </button>
                    <button
                      type="button"
                      disabled={!isStep2Valid}
                      onClick={() => setCheckoutStep(3)}
                      className="flex-1 h-12 rounded-2xl bg-[#00B074] hover:bg-[#009b66] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
                    >
                      <span>{t("ادامه به کارت به کارت")}</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {checkoutStep === 3 && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(2)}
                      className="h-12 px-5 rounded-2xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 cursor-pointer"
                    >
                      {t("ویرایش مشخصات")}
                    </button>
                    <button
                      type="button"
                      disabled={!uploadedReceiptUrl || isSubmittingOrder}
                      onClick={handleFinalOrderSubmit}
                      className="flex-1 h-12 rounded-2xl bg-[#00B074] hover:bg-[#009b66] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>{isSubmittingOrder ? t("در حال ثبت سفارش...") : t("تأیید پرداخت و ثبت سفارش")}</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 px-4 sm:px-6 border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-start">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#00B074] flex items-center justify-center text-white font-bold">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">{t("داروخانه آنلاین AZ Drug Store")}</p>
              <p className="text-xs text-slate-400">{t("سامانه خدمات دارویی و بهداشتی با استانداردهای نوین سلامت")}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            {t("تمامی حقوق این سامانه متعلق به داروخانه آنلاین AZ Drug Store می‌باشد © ۱۴۰۳")}
          </p>
        </div>
      </footer>

    </div>
  );
}
