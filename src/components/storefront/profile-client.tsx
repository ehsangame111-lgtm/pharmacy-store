"use client";
import { useLanguage } from "./language";
import { useMounted } from "./use-mounted";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Package,
  MapPin,
  LogOut,
  ChevronLeft,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  ShoppingBag,
  ExternalLink,
  Save,
  Check,
  KeyRound,
  Eye,
  EyeOff,
  Calendar,
  Phone,
  Mail,
  Home,
  RefreshCw,
  Plus,
  Trash2,
  X,
  Compass,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";

import { TEHRAN_DISTRICTS } from "@/data/tehran-districts";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: {
    id: string;
    name: string;
    slug: string;
    imageUrl?: { imageUrl: string; isPrimary: boolean }[];
  };
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  status: string;
  paymentStatus: string;
  receiptUrl?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  deliveryAddress?: string | null;
  trackingCode?: string | null;
  notes?: string | null;
  createdAt: string;
  items?: OrderItem[];
}

export interface AddressRecord {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  postalCode?: string | null;
  isDefault: boolean;
  createdAt: string;
}

export function ProfileClient() {
  const { t, formatToman, locale } = useLanguage();
  const router = useRouter();
  const { user, checkAuth, logout, updateProfile } = useAuthStore();
  const mounted = useMounted();
  const [activeTab, setActiveTab] = useState<"orders" | "addresses" | "profile" | "security">("orders");

  // Orders State
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);

  // Addresses State
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);

  // Address Form Fields (Specialized for Tehran)
  const [addrFullName, setAddrFullName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState<number>(2); // Default to منطقه ۲
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>("سعادت‌آباد");
  const [customNeighborhood, setCustomNeighborhood] = useState<string>("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrAlley, setAddrAlley] = useState("");
  const [addrPlaque, setAddrPlaque] = useState("");
  const [addrFloor, setAddrFloor] = useState("");
  const [addrUnit, setAddrUnit] = useState("");
  const [addrPostalCode, setAddrPostalCode] = useState("");
  const [addrIsDefault, setAddrIsDefault] = useState(true);
  const [isSubmittingAddress, setIsSubmittingAddress] = useState(false);

  // Edit Profile Form
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Change Password Form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);

  const fetchOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const res = await fetch("/api/user/orders", {
        method: "GET",
        headers: { "Cache-Control": "no-cache" },
      });
      const data = await res.json();
      if (data?.success && Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const fetchAddresses = async () => {
    setIsLoadingAddresses(true);
    try {
      const res = await fetch("/api/user/addresses", {
        method: "GET",
        headers: { "Cache-Control": "no-cache" },
      });
      const data = await res.json();
      if (data?.success && Array.isArray(data.addresses)) {
        setAddresses(data.addresses);
      }
    } catch (err) {
      console.error("Error fetching addresses:", err);
    } finally {
      setIsLoadingAddresses(false);
    }
  };

  useEffect(() => {
    checkAuth().then((currentUser) => {
      if (!currentUser) {
        router.push("/login?callbackUrl=/profile");
      } else {
        setEditFirstName(currentUser.firstName || "");
        setEditLastName(currentUser.lastName || "");
        setEditPhone(currentUser.phone || "");

        // Set default receiver name & phone in address form
        setAddrFullName(`${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim());
        setAddrPhone(currentUser.phone || "");

        fetchOrders();
        fetchAddresses();
      }
    });
  }, [checkAuth, router]);

  const currentDistrict = TEHRAN_DISTRICTS.find((d) => d.id === selectedDistrictId);
  const activeNeighborhood = customNeighborhood.trim() || selectedNeighborhood;

  // Realtime address preview
  const previewAddressString = [
    "تهران",
    currentDistrict?.name,
    activeNeighborhood ? `محله ${activeNeighborhood}` : null,
    addrStreet ? addrStreet : null,
    addrAlley ? addrAlley : null,
    addrPlaque ? `پلاک ${addrPlaque}` : null,
    addrFloor ? `طبقه ${addrFloor}` : null,
    addrUnit ? `واحد ${addrUnit}` : null,
  ]
    .filter(Boolean)
    .join("، ");

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!addrFullName.trim() || !addrPhone.trim() || !addrStreet.trim() || !addrPlaque.trim()) {
      toast.error(t("لطفاً نام تحویل‌گیرنده، شماره تماس، خیابان اصلی و پلاک را وارد فرمایید."));
      return;
    }

    if (addrPostalCode.trim() && addrPostalCode.trim().length !== 10) {
      toast.error(t("کد پستی تهران باید دقیقاً ۱۰ رقمی باشد."));
      return;
    }

    setIsSubmittingAddress(true);

    try {
      const res = await fetch("/api/user/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: addrFullName.trim(),
          phone: addrPhone.trim(),
          district: currentDistrict?.name || "تهران",
          neighborhood: activeNeighborhood,
          street: addrStreet.trim(),
          alley: addrAlley.trim() || null,
          plaque: addrPlaque.trim(),
          floor: addrFloor.trim() || null,
          unit: addrUnit.trim() || null,
          postalCode: addrPostalCode.trim() || null,
          isDefault: addrIsDefault,
          formattedAddress: previewAddressString,
        }),
      });

      const data = await res.json();
      setIsSubmittingAddress(false);

      if (data?.success) {
        toast.success(t("آدرس تحویل تهران با موفقیت ثبت شد."));
        setIsAddAddressOpen(false);
        // Reset specific address inputs
        setAddrStreet("");
        setAddrAlley("");
        setAddrPlaque("");
        setAddrFloor("");
        setAddrUnit("");
        setAddrPostalCode("");
        fetchAddresses();
      } else {
        toast.error(data?.error || t("خطا در ثبت آدرس."));
      }
    } catch {
      setIsSubmittingAddress(false);
      toast.error(t("خطا در ارتباط با سرور."));
    }
  };

  const handleSetDefaultAddress = async (addressId: string) => {
    try {
      const res = await fetch("/api/user/addresses", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: addressId, isDefault: true }),
      });
      const data = await res.json();
      if (data?.success) {
        toast.success(t("آدرس به عنوان پیش‌فرض تنظیم شد."));
        fetchAddresses();
      } else {
        toast.error(data?.error || t("خطا در تنظیم آدرس پیش‌فرض."));
      }
    } catch {
      toast.error(t("خطا در برقراری ارتباط."));
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    if (!window.confirm(t("آیا از حذف این آدرس اطمینان دارید؟"))) return;

    try {
      const res = await fetch(`/api/user/addresses?id=${addressId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data?.success) {
        toast.info(t("آدرس با موفقیت حذف شد."));
        fetchAddresses();
      } else {
        toast.error(data?.error || t("خطا در حذف آدرس."));
      }
    } catch {
      toast.error(t("خطا در برقراری ارتباط."));
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);

    const res = await updateProfile({
      firstName: editFirstName.trim(),
      lastName: editLastName.trim(),
      phone: editPhone.trim() || undefined,
    });

    setIsSavingProfile(false);
    if (res.success) {
      toast.success(t("اطلاعات پروفایل شما با موفقیت به‌روز شد."));
    } else {
      toast.error(res.error || t("خطا در ذخیره اطلاعات."));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error(t("لطفاً رمز عبور فعلی را وارد نمایید."));
      return;
    }
    if (newPassword.length < 6) {
      toast.error(t("رمز عبور جدید باید حداقل ۶ کاراکتر باشد."));
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(t("تکرار رمز عبور با رمز عبور جدید مطابقت ندارد."));
      return;
    }

    setIsChangingPass(true);
    const res = await updateProfile({
      currentPassword,
      newPassword,
    });

    setIsChangingPass(false);
    if (res.success) {
      toast.success(t("کلمه عبور شما با موفقیت تغییر یافت."));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      toast.error(res.error || t("خطا در تغییر رمز عبور."));
    }
  };

  const handleLogout = async () => {
    if (window.confirm(t("آیا مطمئن هستید که می‌خواهید از حساب کاربری خارج شوید؟"))) {
      await logout();
      toast.info(t("با موفقیت از حساب کاربری خارج شدید."));
      router.push("/");
    }
  };

  if (!mounted || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-3 border-emerald-500 border-t-transparent animate-spin" />
          <span className="text-xs font-bold text-slate-500">{t("در حال بارگذاری اطلاعات حساب کاربری...")}</span>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
      case "DELIVERED":
        return {
          label: t("تأیید و نهایی شده"),
          color: "bg-emerald-50 text-emerald-800 border-emerald-200/60",
          icon: CheckCircle2,
        };
      case "PROCESSING":
      case "READY_FOR_SHIPMENT":
        return {
          label: t("در حال بسته‌بندی"),
          color: "bg-amber-50 text-amber-800 border-amber-200/60",
          icon: Clock,
        };
      case "SHIPPED":
        return {
          label: t("تحویل به پیک / پست"),
          color: "bg-blue-50 text-blue-800 border-blue-200/60",
          icon: Truck,
        };
      case "CANCELLED":
        return {
          label: t("لغو شده"),
          color: "bg-rose-50 text-rose-800 border-rose-200/60",
          icon: AlertCircle,
        };
      default:
        return {
          label: t("در حال بررسی"),
          color: "bg-slate-100 text-slate-700 border-slate-200",
          icon: Clock,
        };
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-6 sm:py-10 px-3 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <nav className="flex items-center gap-2 text-xs font-bold text-slate-400">
            <Link href="/" className="hover:text-slate-700 transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>{t("خانه")}</span>
            </Link>
            <span>/</span>
            <span className="text-slate-800">{t("پروفایل کاربری و آدرس‌ها")}</span>
          </nav>

          <Link
            href="/"
            className="text-xs font-bold text-[#00B074] hover:text-[#009b66] transition-colors flex items-center gap-1"
          >
            <span>{t("بازگشت به داروخانه")}</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        {/* User Identity Banner Card */}
        <div className="rounded-[32px] bg-white border border-slate-200/80 p-5 sm:p-8 shadow-xl shadow-slate-900/5 relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          
          {/* Subtle Ambient Background Gradient */}
          <div className="absolute top-0 right-0 w-80 h-32 bg-gradient-to-l from-emerald-100/60 via-teal-50/40 to-transparent pointer-events-none" />

          {/* User Info Left side (in RTL) */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-start relative z-10">
            {/* Avatar */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-[#00B074] to-emerald-400 flex items-center justify-center text-white shadow-xl shadow-emerald-500/25 border-4 border-white text-2xl font-black">
              {user.firstName?.charAt(0) || "U"}
            </div>

            {/* Names & Contact */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {user.firstName} {user.lastName}
                </h1>
                <span className="px-3 py-0.5 rounded-full bg-emerald-50 text-[#00B074] border border-emerald-200/60 text-[10px] font-black flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{t("عضو رسمی داروخانه")}</span>
                </span>
                {user.role === "ADMIN" && (
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/60 text-[10px] font-black">
                    {t("مدیر سیستم")}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-xs font-bold text-slate-500 pt-1">
                <div className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span dir="ltr">{user.email}</span>
                </div>
                {user.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span dir="ltr">{user.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Logout Action */}
          <div className="relative z-10 flex-shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              className="h-10 px-4 rounded-2xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <LogOut className="w-4 h-4" />
              <span>{t("خروج از حساب")}</span>
            </button>
          </div>

        </div>

        {/* Profile Statistics Quick Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          
          <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-900/2 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#00B074] flex items-center justify-center flex-shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400">{t("سفارش‌های ثبت شده")}</p>
              <p className="text-lg sm:text-xl font-black text-slate-900 font-mono mt-0.5">
                {orders.length}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-900/2 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400">{t("آدرس‌های ثبت‌شده تهران")}</p>
              <p className="text-lg sm:text-xl font-black text-slate-900 font-mono mt-0.5">
                {addresses.length}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-900/2 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400">{t("سفارش‌های جاری")}</p>
              <p className="text-lg sm:text-xl font-black text-slate-900 font-mono mt-0.5">
                {orders.filter((o) => o.status !== "DELIVERED" && o.status !== "CANCELLED").length}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-900/2 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400">{t("تحویل اکسپرس تهران")}</p>
              <p className="text-xs font-black text-emerald-700 mt-1">
                {t("۱ تا ۳ ساعت با پیک موتوری")}
              </p>
            </div>
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-200 flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === "orders"
                ? "bg-[#00B074] text-white shadow-md shadow-emerald-500/20"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/60"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>{t("تاریخچه سفارش‌ها (")}{orders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("addresses")}
            className={`px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-200 flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === "addresses"
                ? "bg-[#00B074] text-white shadow-md shadow-emerald-500/20"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/60"
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>{t("آدرس‌های تحویل در تهران (")}{addresses.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-200 flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === "profile"
                ? "bg-[#00B074] text-white shadow-md shadow-emerald-500/20"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/60"
            }`}
          >
            <User className="w-4 h-4" />
            <span>{t("اطلاعات فردی و تماس")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={`px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-200 flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === "security"
                ? "bg-[#00B074] text-white shadow-md shadow-emerald-500/20"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/60"
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>{t("امنیت و رمز عبور")}</span>
          </button>
        </div>

        {/* ================= TAB 1: ORDERS HISTORY ================= */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                {t("لیست سفارش‌های شما در سامانه AZ")}
              </h2>
              <button
                type="button"
                onClick={fetchOrders}
                disabled={isLoadingOrders}
                className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingOrders ? "animate-spin" : ""}`} />
                <span>{t("به‌روزرسانی")}</span>
              </button>
            </div>

            {isLoadingOrders ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
                <div className="w-8 h-8 rounded-full border-3 border-emerald-500 border-t-transparent animate-spin mx-auto mb-3" />
                <p className="text-xs font-bold text-slate-500">{t("در حال فراخوانی سفارش‌ها از دیتابیس...")}</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="p-12 sm:p-16 text-center bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Package className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-800">{t("هنوز سفارشی ثبت نکرده‌اید")}</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    {t("می‌توانید از بین صدها داروی تخصصی، مکمل‌ها و محصولات سلامت داروخانه سفارش خود را ثبت نمایید.")}
                  </p>
                </div>
                <Link
                  href="/category/all"
                  className="inline-flex items-center gap-2 px-6 h-11 rounded-2xl bg-[#00B074] hover:bg-[#009b66] text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all cursor-pointer active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t("مشاهده محصولات داروخانه")}</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const statusInfo = getStatusBadge(order.status);
                  const StatusIcon = statusInfo.icon;
                  const orderDate = new Date(order.createdAt).toLocaleDateString(locale === "fa" ? "fa-IR" : locale, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-md hover:shadow-lg transition-all duration-300 space-y-4"
                    >
                      {/* Order Header Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-black text-slate-900">
                            {t("کد سفارش:")} {order.orderNumber}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1.5 ${statusInfo.color}`}
                          >
                            <StatusIcon className="w-3.5 h-3.5" />
                            <span>{statusInfo.label}</span>
                          </span>
                        </div>

                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{orderDate}</span>
                        </div>
                      </div>

                      {/* Order Details & Items Summary */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        
                        {/* Address & Tracking */}
                        <div className="md:col-span-8 space-y-2 text-xs">
                          {order.deliveryAddress && (
                            <div className="flex items-start gap-2 text-slate-600">
                              <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                              <span>{t("آدرس تحویل:")} {order.deliveryAddress}</span>
                            </div>
                          )}

                          {order.trackingCode && (
                            <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 w-fit">
                              <Truck className="w-3.5 h-3.5" />
                              <span>{t("کد رهگیری پستی / پیک:")} {order.trackingCode}</span>
                            </div>
                          )}

                          {/* Items Preview */}
                          {order.items && order.items.length > 0 && (
                            <div className="pt-2 flex flex-wrap items-center gap-2">
                              {order.items.map((it) => (
                                <span
                                  key={it.id}
                                  className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-bold"
                                >
                                  {t(it.product?.name || "") || t("داروی سفارش داده شده")} ({it.quantity} {t("عدد)")}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Amount & Actions */}
                        <div className="md:col-span-4 flex flex-col md:items-end justify-center space-y-2">
                          <div className="flex items-baseline gap-2">
                            <span className="text-xs text-slate-400 font-bold">{t("مبلغ کل فاکتور:")}</span>
                            <span className="text-base sm:text-lg font-black text-[#00B074] font-mono">
                              {formatToman(order.total)}
                            </span>
                          </div>

                          {order.receiptUrl && (
                            <a
                              href={order.receiptUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>{t("مشاهده تصویر فیش واریزی بانک")}</span>
                            </a>
                          )}
                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* ================= TAB 2: TEHRAN ADDRESSES ================= */}
        {activeTab === "addresses" && (
          <div className="space-y-6">
            
            {/* Header & Add Button */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                    {t("آدرس‌های منتخب تحویل سفارش در شهر تهران")}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#00B074] border border-emerald-200 text-[10px] font-bold">
                    {t("پوشش کامل مناطق ۲۲‌گانه")}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {t("برای تحویل سریع اکسپرس، آدرس دقیق خود را در مناطق ۲۲‌گانه تهران ذخیره فرمایید.")}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddAddressOpen(!isAddAddressOpen)}
                className="h-11 px-5 rounded-2xl bg-[#00B074] hover:bg-[#009b66] text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                {isAddAddressOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{isAddAddressOpen ? t("بستن فرم ثبت آدرس") : t("ثبت آدرس جدید در تهران")}</span>
              </button>
            </div>

            {/* ================= ADD NEW TEHRAN ADDRESS FORM ================= */}
            {isAddAddressOpen && (
              <div className="bg-white rounded-3xl border border-emerald-200/80 p-6 sm:p-8 shadow-xl shadow-emerald-900/5 space-y-6 animate-in slide-in-from-top-4 duration-300">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#00B074] flex items-center justify-center">
                      <Compass className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-slate-900">
                      {t("ثبت آدرس جدید با مشخصات کامل مناطق تهران")}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddAddressOpen(false)}
                    className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleAddAddress} className="space-y-5">
                  
                  {/* Step 1: Tehran District Selector */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                      <span>{t("۱. انتخاب منطقه شهرداری تهران *")}</span>
                      <span className="text-[11px] text-[#00B074] font-normal">
                        {t("منطقه انتخاب شده:")} {currentDistrict?.name} ({currentDistrict?.label})
                      </span>
                    </label>

                    <select
                      value={selectedDistrictId}
                      onChange={(e) => {
                        const newId = Number(e.target.value);
                        setSelectedDistrictId(newId);
                        const dist = TEHRAN_DISTRICTS.find((d) => d.id === newId);
                        if (dist && dist.neighborhoods.length > 0) {
                          setSelectedNeighborhood(dist.neighborhoods[0]);
                          setCustomNeighborhood("");
                        }
                      }}
                      className="w-full h-12 px-4 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs sm:text-sm font-bold text-slate-800 bg-slate-50/80 hover:bg-white focus:bg-white outline-none cursor-pointer transition-all shadow-xs"
                    >
                      {TEHRAN_DISTRICTS.map((dist) => (
                        <option key={dist.id} value={dist.id}>
                          {dist.name} — {dist.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Step 2: Popular Neighborhoods chips in this District */}
                  {currentDistrict && currentDistrict.neighborhoods.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-slate-500 block">
                        {t("۲. انتخاب سریع محله در")} {currentDistrict.name}:
                      </span>
                      <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 border border-slate-100 rounded-2xl bg-slate-50/60">
                        {currentDistrict.neighborhoods.map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => {
                              setSelectedNeighborhood(n);
                              setCustomNeighborhood("");
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              selectedNeighborhood === n && !customNeighborhood
                                ? "bg-[#00B074] text-white shadow-xs"
                                : "bg-white text-slate-700 hover:bg-slate-200 border border-slate-200/80"
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>

                      {/* Or custom neighborhood input */}
                      <div className="pt-1">
                        <input
                          type="text"
                          placeholder={t("یا اگر نام محله در لیست نیست، اینجا بنویسید...")}
                          value={customNeighborhood}
                          onChange={(e) => setCustomNeighborhood(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-800 placeholder:text-slate-400 outline-none transition-all shadow-xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* Step 3: Detailed Street, Alley, Plaque, Floor, Unit */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-800 block">
                      {t("۳. جزئیات دقیق معبر و ساختمان:")}
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600 block">
                          {t("خیابان اصلی / بلوار / میدان *")}
                        </label>
                        <input
                          type="text"
                          placeholder={t("مثال: بلوار دریا، خیابان صرافها")}
                          value={addrStreet}
                          onChange={(e) => setAddrStreet(e.target.value)}
                          required
                          className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 outline-none transition-all shadow-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600 block">
                          {t("خیابان فرعی / کوچه / بن‌بست")}
                        </label>
                        <input
                          type="text"
                          placeholder={t("مثال: کوچه بیست و سوم غربی")}
                          value={addrAlley}
                          onChange={(e) => setAddrAlley(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 outline-none transition-all shadow-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600 block">
                          {t("پلاک ساختمان *")}
                        </label>
                        <input
                          type="text"
                          placeholder={t("مثال: ۲۴")}
                          value={addrPlaque}
                          onChange={(e) => setAddrPlaque(e.target.value)}
                          required
                          className="w-full h-11 px-3 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs text-slate-900 font-mono font-bold text-center outline-none transition-all shadow-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600 block">
                          {t("طبقه")}
                        </label>
                        <input
                          type="text"
                          placeholder={t("مثال: ۳")}
                          value={addrFloor}
                          onChange={(e) => setAddrFloor(e.target.value)}
                          className="w-full h-11 px-3 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs text-slate-900 font-mono font-bold text-center outline-none transition-all shadow-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600 block">
                          {t("واحد")}
                        </label>
                        <input
                          type="text"
                          placeholder={t("مثال: ۶")}
                          value={addrUnit}
                          onChange={(e) => setAddrUnit(e.target.value)}
                          className="w-full h-11 px-3 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs text-slate-900 font-mono font-bold text-center outline-none transition-all shadow-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Step 4: Postal Code & Receiver details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-600 block">
                        {t("کد پستی ۱۰ رقمی تهران")}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        maxLength={10}
                        placeholder="1987654321"
                        value={addrPostalCode}
                        onChange={(e) => setAddrPostalCode(e.target.value.replace(/[^0-9]/g, ""))}
                        className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-mono font-bold text-end outline-none transition-all shadow-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-600 block">
                        {t("نام تحویل‌گیرنده *")}
                      </label>
                      <input
                        type="text"
                        placeholder={t("نام و نام خانوادگی")}
                        value={addrFullName}
                        onChange={(e) => setAddrFullName(e.target.value)}
                        required
                        className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 outline-none transition-all shadow-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-600 block">
                        {t("شماره تماس هماهنگی تحویل *")}
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        placeholder="09121234567"
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        required
                        className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-mono font-bold text-end outline-none transition-all shadow-xs"
                      />
                    </div>
                  </div>

                  {/* Realtime Courier Preview Card */}
                  <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 space-y-1.5">
                    <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#00B074]" />
                      <span>{t("پیش‌نمایش آدرس کامل ثبت‌شده روی بسته پستی / پیک دارویی:")}</span>
                    </span>
                    <p className="text-xs font-bold text-slate-800 leading-relaxed font-sans">
                      {previewAddressString}
                    </p>
                  </div>

                  {/* Default Checkbox */}
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="addr-default"
                      checked={addrIsDefault}
                      onChange={(e) => setAddrIsDefault(e.target.checked)}
                      className="w-4 h-4 text-[#00B074] rounded accent-[#00B074] cursor-pointer"
                    />
                    <label htmlFor="addr-default" className="text-xs font-bold text-slate-700 cursor-pointer">
                      {t("تنظیم به عنوان آدرس پیش‌فرض جهت سفارش‌های بعدی")}
                    </label>
                  </div>

                  {/* Submit Button */}
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAddAddressOpen(false)}
                      className="h-11 px-5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold cursor-pointer"
                    >
                      {t("انصراف")}
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingAddress}
                      className="flex-1 h-11 rounded-2xl bg-[#00B074] hover:bg-[#009b66] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSubmittingAddress ? t("در حال ثبت آدرس...") : t("تأیید و ذخیره آدرس در تهران")}</span>
                    </button>
                  </div>

                </form>
              </div>
            )}

            {/* Address List */}
            {isLoadingAddresses ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
                <div className="w-8 h-8 rounded-full border-3 border-emerald-500 border-t-transparent animate-spin mx-auto mb-3" />
                <p className="text-xs font-bold text-slate-500">{t("در حال دریافت آدرس‌های ثبت‌شده...")}</p>
              </div>
            ) : addresses.length === 0 ? (
              <div className="p-10 sm:p-14 text-center bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#00B074] flex items-center justify-center mx-auto">
                  <MapPin className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-800">{t("هیچ آدرسی در تهران ذخیره نکرده‌اید")}</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    {t("با ذخیره آدرس خود در مناطق ۲۲‌گانه تهران، در خریدهای بعدی تنها با یک کلیک سفارش دارویی خود را در سریع‌ترین زمان با پیک اکسپرس دریافت فرمایید.")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddAddressOpen(true)}
                  className="inline-flex items-center gap-2 px-6 h-11 rounded-2xl bg-[#00B074] hover:bg-[#009b66] text-white text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t("ثبت اولین آدرس در تهران")}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`rounded-3xl p-5 sm:p-6 bg-white border transition-all duration-300 space-y-3.5 relative flex flex-col justify-between ${
                      addr.isDefault
                        ? "border-[#00B074] shadow-md shadow-emerald-500/10 ring-2 ring-emerald-500/10"
                        : "border-slate-200/80 shadow-sm hover:shadow-md"
                    }`}
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                            {t("شهر تهران")}
                          </span>
                          {addr.isDefault && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#00B074] text-[10px] font-black flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              <span>{t("آدرس پیش‌فرض تحویل")}</span>
                            </span>
                          )}
                        </div>

                        {/* Delete action */}
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="w-8 h-8 rounded-full hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                          title={t("حذف این آدرس")}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Full Address Text */}
                      <div className="flex items-start gap-2.5 text-slate-800 text-xs sm:text-sm font-bold leading-relaxed mb-3">
                        <MapPin className="w-4 h-4 text-[#00B074] flex-shrink-0 mt-0.5" />
                        <span>{addr.address}</span>
                      </div>

                      {/* Recipient Details */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold">{t("تحویل‌گیرنده:")}</span>
                          <span className="font-bold text-slate-800">{addr.fullName}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold">{t("شماره تماس:")}</span>
                          <span className="font-bold text-slate-800 font-mono" dir="ltr">{addr.phone}</span>
                        </div>
                        {addr.postalCode && (
                          <div className="col-span-2 pt-1">
                            <span className="text-[10px] text-slate-400 block font-bold">{t("کد پستی ۱۰ رقمی:")}</span>
                            <span className="font-mono text-xs font-bold text-slate-700" dir="ltr">
                              {addr.postalCode}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Default Setter */}
                    {!addr.isDefault && (
                      <div className="pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => handleSetDefaultAddress(addr.id)}
                          className="w-full h-9 rounded-xl border border-slate-200 hover:border-[#00B074] hover:bg-emerald-50 text-slate-600 hover:text-[#00B074] text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{t("انتخاب به عنوان آدرس پیش‌فرض")}</span>
                        </button>
                      </div>
                    )}

                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* ================= TAB 3: EDIT PROFILE ================= */}
        {activeTab === "profile" && (
          <div className="max-w-xl bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-md">
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mb-4">
              {t("ویرایش مشخصات هویتی و شماره تماس")}
            </h2>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">{t("نام")}</label>
                  <input
                    type="text"
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 outline-none transition-all shadow-xs"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">{t("نام خانوادگی")}</label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 outline-none transition-all shadow-xs"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{t("آدرس ایمیل (غیرقابل ویرایش)")}</label>
                <input
                  type="email"
                  dir="ltr"
                  disabled
                  value={user.email}
                  className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200 bg-slate-100 text-xs font-bold text-slate-500 outline-none cursor-not-allowed font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{t("شماره موبایل جهت هماهنگی تحویل")}</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="09121234567"
                  className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 font-mono text-end outline-none transition-all shadow-xs"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="w-full h-11 mt-4 rounded-2xl bg-[#00B074] hover:bg-[#009b66] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingProfile ? t("در حال ذخیره‌سازی...") : t("ذخیره تغییرات پروفایل")}</span>
              </button>

            </form>
          </div>
        )}

        {/* ================= TAB 4: SECURITY ================= */}
        {activeTab === "security" && (
          <div className="max-w-xl bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-md">
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mb-2">
              {t("تغییر رمز عبور حساب کاربری")}
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              {t("جهت ارتقای امنیت حساب خود، توصیه می‌شود از رمز عبور ترکیبی شامل حروف و اعداد استفاده فرمایید.")}
            </p>

            <form onSubmit={handleChangePassword} className="space-y-4">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{t("رمز عبور فعلی")}</label>
                <div className="relative">
                  <input
                    type={showCurrentPass ? "text" : "password"}
                    dir="ltr"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full h-11 pr-3.5 pl-10 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-mono font-bold text-slate-900 outline-none transition-all shadow-xs"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass(!showCurrentPass)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 p-1"
                  >
                    {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{t("رمز عبور جدید")}</label>
                <div className="relative">
                  <input
                    type={showNewPass ? "text" : "password"}
                    dir="ltr"
                    placeholder={t("حداقل ۶ نویسه")}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-11 pr-3.5 pl-10 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-mono font-bold text-slate-900 outline-none transition-all shadow-xs"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 p-1"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">{t("تکرار رمز عبور جدید")}</label>
                <input
                  type={showNewPass ? "text" : "password"}
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 hover:border-slate-300 bg-slate-50/80 hover:bg-white focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-mono font-bold text-slate-900 outline-none transition-all shadow-xs"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isChangingPass}
                className="w-full h-11 mt-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" />
                <span>{isChangingPass ? t("در حال تغییر رمز...") : t("به‌روزرسانی رمز عبور")}</span>
              </button>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}
