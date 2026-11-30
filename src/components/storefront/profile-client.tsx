"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  User,
  Package,
  FileText,
  MapPin,
  Lock,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  Pill,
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
} from "lucide-react";
import { useAuthStore, AuthUser } from "@/stores/auth-store";
import { formatToman } from "@/lib/utils";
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
    imageUrl?: any[];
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

export function ProfileClient() {
  const router = useRouter();
  const { user, checkAuth, logout, updateProfile, isLoading } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"orders" | "profile" | "security">("orders");

  // Orders State
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);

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

  // Selected Order for detail modal
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    setMounted(true);
    checkAuth().then((currentUser) => {
      if (!currentUser) {
        router.push("/login?callbackUrl=/profile");
      } else {
        setEditFirstName(currentUser.firstName || "");
        setEditLastName(currentUser.lastName || "");
        setEditPhone(currentUser.phone || "");
        fetchOrders();
      }
    });
  }, [checkAuth, router]);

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
      toast.success("اطلاعات پروفایل شما با موفقیت به‌روز شد.");
    } else {
      toast.error(res.error || "خطا در ذخیره اطلاعات.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("لطفاً رمز عبور فعلی را وارد نمایید.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("رمز عبور جدید باید حداقل ۶ کاراکتر باشد.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("تکرار رمز عبور با رمز عبور جدید مطابقت ندارد.");
      return;
    }

    setIsChangingPass(true);
    const res = await updateProfile({
      currentPassword,
      newPassword,
    });

    setIsChangingPass(false);
    if (res.success) {
      toast.success("کلمه عبور شما با موفقیت تغییر یافت.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      toast.error(res.error || "خطا در تغییر رمز عبور.");
    }
  };

  const handleLogout = async () => {
    if (window.confirm("آیا مطمئن هستید که می‌خواهید از حساب کاربری خارج شوید؟")) {
      await logout();
      toast.info("با موفقیت از حساب کاربری خارج شدید.");
      router.push("/");
    }
  };

  if (!mounted || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-3 border-emerald-500 border-t-transparent animate-spin" />
          <span className="text-xs font-bold text-slate-500">در حال بارگذاری اطلاعات حساب کاربری...</span>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
      case "DELIVERED":
        return {
          label: "تأیید و نهایی شده",
          color: "bg-emerald-50 text-emerald-800 border-emerald-200/60",
          icon: CheckCircle2,
        };
      case "PROCESSING":
      case "READY_FOR_SHIPMENT":
        return {
          label: "در حال بسته‌بندی",
          color: "bg-amber-50 text-amber-800 border-amber-200/60",
          icon: Clock,
        };
      case "SHIPPED":
        return {
          label: "تحویل به پیک / پست",
          color: "bg-blue-50 text-blue-800 border-blue-200/60",
          icon: Truck,
        };
      case "CANCELLED":
        return {
          label: "لغو شده",
          color: "bg-rose-50 text-rose-800 border-rose-200/60",
          icon: AlertCircle,
        };
      default:
        return {
          label: "در حال بررسی",
          color: "bg-slate-100 text-slate-700 border-slate-200",
          icon: Clock,
        };
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-6 sm:py-10 px-3 sm:px-6 lg:px-8 font-sans antialiased" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <nav className="flex items-center gap-2 text-xs font-bold text-slate-400">
            <Link href="/" className="hover:text-slate-700 transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>خانه</span>
            </Link>
            <span>/</span>
            <span className="text-slate-800">پروفایل کاربری و سفارش‌ها</span>
          </nav>

          <Link
            href="/"
            className="text-xs font-bold text-[#00B074] hover:text-[#009b66] transition-colors flex items-center gap-1"
          >
            <span>بازگشت به داروخانه</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        {/* User Identity Banner Card */}
        <div className="rounded-[32px] bg-white border border-slate-200/80 p-5 sm:p-8 shadow-xl shadow-slate-900/5 relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          
          {/* Subtle Ambient Background Gradient */}
          <div className="absolute top-0 right-0 w-80 h-32 bg-gradient-to-l from-emerald-100/60 via-teal-50/40 to-transparent pointer-events-none" />

          {/* User Info Left side (in RTL) */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 text-center sm:text-right relative z-10">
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
                  <span>عضو رسمی داروخانه</span>
                </span>
                {user.role === "ADMIN" && (
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/60 text-[10px] font-black">
                    مدیر سیستم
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
              <span>خروج از حساب</span>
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
              <p className="text-[11px] font-bold text-slate-400">سفارش‌های ثبت شده</p>
              <p className="text-lg sm:text-xl font-black text-slate-900 font-mono mt-0.5">
                {orders.length}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-900/2 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center flex-shrink-0">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400">مجموع خریدها</p>
              <p className="text-xs sm:text-sm font-black text-slate-900 font-mono mt-1">
                {formatToman(orders.reduce((acc, o) => acc + Number(o.total || 0), 0))}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-900/2 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400">سفارش‌های جاری</p>
              <p className="text-lg sm:text-xl font-black text-slate-900 font-mono mt-0.5">
                {orders.filter((o) => o.status !== "DELIVERED" && o.status !== "CANCELLED").length}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-md shadow-slate-900/2 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400">وضعیت اصالت و سلامت</p>
              <p className="text-xs font-black text-emerald-700 mt-1">
                ۱۰۰٪ مورد تأیید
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
            <span>تاریخچه سفارش‌ها ({orders.length})</span>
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
            <span>اطلاعات فردی و تماس</span>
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
            <span>امنیت و رمز عبور</span>
          </button>
        </div>

        {/* ================= TAB 1: ORDERS HISTORY ================= */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                لیست سفارش‌های شما در سامانه AZ
              </h2>
              <button
                type="button"
                onClick={fetchOrders}
                disabled={isLoadingOrders}
                className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingOrders ? "animate-spin" : ""}`} />
                <span>به‌روزرسانی</span>
              </button>
            </div>

            {isLoadingOrders ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
                <div className="w-8 h-8 rounded-full border-3 border-emerald-500 border-t-transparent animate-spin mx-auto mb-3" />
                <p className="text-xs font-bold text-slate-500">در حال فراخوانی سفارش‌ها از دیتابیس...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="p-12 sm:p-16 text-center bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <Package className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-800">هنوز سفارشی ثبت نکرده‌اید</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    می‌توانید از بین صدها داروی تخصصی، مکمل‌ها و محصولات سلامت داروخانه سفارش خود را ثبت نمایید.
                  </p>
                </div>
                <Link
                  href="/category/all"
                  className="inline-flex items-center gap-2 px-6 h-11 rounded-2xl bg-[#00B074] hover:bg-[#009b66] text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all cursor-pointer active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>مشاهده محصولات داروخانه</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const statusInfo = getStatusBadge(order.status);
                  const StatusIcon = statusInfo.icon;
                  const orderDate = new Date(order.createdAt).toLocaleDateString("fa-IR", {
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
                            کد سفارش: {order.orderNumber}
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
                              <span>آدرس تحویل: {order.deliveryAddress}</span>
                            </div>
                          )}

                          {order.trackingCode && (
                            <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 w-fit">
                              <Truck className="w-3.5 h-3.5" />
                              <span>کد رهگیری پستی / پیک: {order.trackingCode}</span>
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
                                  {it.product?.name || "داروی سفارش داده شده"} ({it.quantity} عدد)
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Amount & Actions */}
                        <div className="md:col-span-4 flex flex-col md:items-end justify-center space-y-2">
                          <div className="flex items-baseline gap-2">
                            <span className="text-xs text-slate-400 font-bold">مبلغ کل فاکتور:</span>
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
                              <span>مشاهده تصویر فیش واریزی بانک</span>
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

        {/* ================= TAB 2: EDIT PROFILE ================= */}
        {activeTab === "profile" && (
          <div className="max-w-xl bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-md">
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mb-4">
              ویرایش مشخصات هویتی و شماره تماس
            </h2>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">نام</label>
                  <input
                    type="text"
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full h-11 px-3 rounded-2xl border border-slate-200 focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/10 text-xs font-bold text-slate-900 outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">نام خانوادگی</label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full h-11 px-3 rounded-2xl border border-slate-200 focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/10 text-xs font-bold text-slate-900 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">آدرس ایمیل (غیرقابل ویرایش)</label>
                <input
                  type="email"
                  dir="ltr"
                  disabled
                  value={user.email}
                  className="w-full h-11 px-3 rounded-2xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-500 outline-none cursor-not-allowed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">شماره موبایل جهت هماهنگی تحویل</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="09121234567"
                  className="w-full h-11 px-3 rounded-2xl border border-slate-200 focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/10 text-xs font-bold text-slate-900 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="w-full h-11 mt-4 rounded-2xl bg-[#00B074] hover:bg-[#009b66] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingProfile ? "در حال ذخیره‌سازی..." : "ذخیره تغییرات پروفایل"}</span>
              </button>

            </form>
          </div>
        )}

        {/* ================= TAB 3: SECURITY ================= */}
        {activeTab === "security" && (
          <div className="max-w-xl bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-md">
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mb-2">
              تغییر رمز عبور حساب کاربری
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              جهت ارتقای امنیت حساب خود، توصیه می‌شود از رمز عبور ترکیبی شامل حروف و اعداد استفاده فرمایید.
            </p>

            <form onSubmit={handleChangePassword} className="space-y-4">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">رمز عبور فعلی</label>
                <div className="relative">
                  <input
                    type={showCurrentPass ? "text" : "password"}
                    dir="ltr"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full h-11 pr-3 pl-10 rounded-2xl border border-slate-200 focus:border-[#00B074] text-xs font-mono outline-none"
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
                <label className="text-xs font-bold text-slate-700 block">رمز عبور جدید</label>
                <div className="relative">
                  <input
                    type={showNewPass ? "text" : "password"}
                    dir="ltr"
                    placeholder="حداقل ۶ نویسه"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-11 pr-3 pl-10 rounded-2xl border border-slate-200 focus:border-[#00B074] text-xs font-mono outline-none"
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
                <label className="text-xs font-bold text-slate-700 block">تکرار رمز عبور جدید</label>
                <input
                  type={showNewPass ? "text" : "password"}
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-11 px-3 rounded-2xl border border-slate-200 focus:border-[#00B074] text-xs font-mono outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isChangingPass}
                className="w-full h-11 mt-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" />
                <span>{isChangingPass ? "در حال تغییر رمز..." : "به‌روزرسانی رمز عبور"}</span>
              </button>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}
