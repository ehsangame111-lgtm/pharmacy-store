"use client";
import { useLanguage } from "./language";
import { useMounted } from "./use-mounted";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  Phone,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Pill,
  ArrowRight,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";

export function LoginClient() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const target = searchParams.get("callbackUrl");
  const callbackUrl = target && /^\/(?![\/\\])[^\s]*$/.test(target) ? target : "/profile";

  const { user, login, register, checkAuth, isLoading } = useAuthStore();
  const mounted = useMounted();

  // Mode: "login" | "register"
  const [mode, setMode] = useState<"login" | "register">("login");

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Register form state
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regError, setRegError] = useState("");

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // If already logged in, redirect to callbackUrl
  useEffect(() => {
    if (mounted && user) {
      router.push(callbackUrl);
    }
  }, [mounted, user, callbackUrl, router]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!loginIdentifier.trim() || !loginPassword) {
      setLoginError(t("لطفاً ایمیل / شماره موبایل و کلمه عبور را وارد فرمایید."));
      return;
    }

    const res = await login(loginIdentifier.trim(), loginPassword);
    if (res.success) {
      toast.success(t("خوش آمدید! ورود با موفقیت انجام شد."));
      router.push(callbackUrl);
    } else {
      setLoginError(res.error || t("ورود به سیستم ناموفق بود."));
      toast.error(res.error || t("اطلاعات ورود نادرست است."));
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");

    if (!regFirstName.trim() || !regLastName.trim() || !regEmail.trim() || !regPassword) {
      setRegError(t("لطفاً کلیه فیلدهای دارای علامت ستاره (*) را تکمیل نمایید."));
      return;
    }

    if (!regEmail.includes("@") || !regEmail.includes(".")) {
      setRegError(t("لطفاً یک آدرس ایمیل معتبر وارد کنید."));
      return;
    }

    if (regPassword.length < 6) {
      setRegError(t("رمز عبور باید حداقل ۶ کاراکتر باشد."));
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError(t("تکرار رمز عبور با رمز عبور وارد شده مطابقت ندارد."));
      return;
    }

    const res = await register({
      firstName: regFirstName.trim(),
      lastName: regLastName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim() || undefined,
      password: regPassword,
    });

    if (res.success) {
      toast.success(t("حساب کاربری شما با موفقیت ایجاد شد! خوش آمدید."));
      router.push(callbackUrl);
    } else {
      setRegError(res.error || t("خطا در ایجاد حساب کاربری."));
      toast.error(res.error || t("ثبت‌نام انجام نشد."));
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-100/60 to-emerald-50/20 py-8 sm:py-12 px-4 sm:px-6 flex flex-col justify-center items-center font-sans antialiased">
      
      {/* Brand Header */}
      <div className="w-full max-w-md text-center mb-6">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00B074] to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25 group-hover:scale-105 transition-transform">
            <Pill className="w-6 h-6" />
          </div>
          <div className="text-start">
            <span className="text-xl font-black text-slate-900 tracking-tight block">AZ DRUG STORE</span>
            <span className="text-[11px] font-bold text-[#00B074] block">{t("سامانه دارویی و بهداشتی تخصصی")}</span>
          </div>
        </Link>
      </div>

      {/* Main Glass Card */}
      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-3xl shadow-2xl shadow-slate-900/10 p-6 sm:p-8 relative overflow-hidden">
        
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-teal-400/15 rounded-full blur-3xl pointer-events-none" />

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl mb-6 relative">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setLoginError("");
            }}
            className={`py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
              mode === "login"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {t("ورود به حساب")}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setRegError("");
            }}
            className={`py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
              mode === "register"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {t("عضویت در داروخانه")}
          </button>
        </div>

        {/* ================= LOGIN FORM ================= */}
        {mode === "login" && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            
            {loginError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            {/* Email or Phone Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                {t("ایمیل یا شماره موبایل")}
              </label>
              <div className="relative">
                <input
                  type="text"
                  dir="ltr"
                  placeholder={t("ali@example.com یا 0912...")}
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full h-12 pr-10 pl-4 rounded-2xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs sm:text-sm text-slate-900 font-sans outline-none transition-all placeholder:text-slate-400 placeholder:text-start shadow-xs font-bold"
                  required
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 block">
                  {t("رمز عبور")}
                </label>
              </div>
              <div className="relative">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  dir="ltr"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full h-12 pr-10 pl-11 rounded-2xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs sm:text-sm text-slate-900 font-mono outline-none transition-all placeholder:text-slate-400 shadow-xs font-bold"
                  required
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-1"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 mt-2 rounded-2xl bg-gradient-to-r from-[#00B074] to-emerald-600 hover:from-[#009b66] hover:to-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{isLoading ? t("در حال اعتبارسنجی...") : t("ورود به حساب کاربری")}</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            {/* Fast Demo Accounts */}
            <div className="pt-3 border-t border-slate-100 text-center">
              <p className="text-[11px] text-slate-400 mb-2">{t("حساب‌های آزمایشی فعال جهت بررسی سریع:")}</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginIdentifier("customer@azdrugstore.com");
                    setLoginPassword("Password@123");
                  }}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer transition-colors"
                >
                  {t("حساب مشتری (علی رحمانی)")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginIdentifier("admin@azdrugstore.com");
                    setLoginPassword("Password@123");
                  }}
                  className="px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-bold cursor-pointer transition-colors"
                >
                  {t("حساب مدیر داروخانه")}
                </button>
              </div>
            </div>

          </form>
        )}

        {/* ================= REGISTER FORM ================= */}
        {mode === "register" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            
            {regError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{regError}</span>
              </div>
            )}

            {/* Names Row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">
                  {t("نام")} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder={t("مثال: علی")}
                  value={regFirstName}
                  onChange={(e) => setRegFirstName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 outline-none transition-all placeholder:text-slate-400 shadow-xs"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">
                  {t("نام خانوادگی")} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder={t("مثال: رحمانی")}
                  value={regLastName}
                  onChange={(e) => setRegLastName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 outline-none transition-all placeholder:text-slate-400 shadow-xs"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">
                {t("ایمیل")} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  dir="ltr"
                  placeholder="user@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full h-11 pr-10 pl-3.5 rounded-2xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 outline-none transition-all placeholder:text-slate-400 placeholder:text-start shadow-xs"
                  required
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">
                {t("شماره تماس همراه (جهت هماهنگی و ارسال پیک)")}
              </label>
              <div className="relative">
                <input
                  type="tel"
                  dir="ltr"
                  placeholder="09121234567"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full h-11 pr-10 pl-3.5 rounded-2xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 outline-none transition-all placeholder:text-slate-400 placeholder:text-start shadow-xs font-mono"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Phone className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">
                {t("رمز عبور")} <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showRegPassword ? "text" : "password"}
                  dir="ltr"
                  placeholder={t("حداقل ۶ کاراکتر")}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full h-11 pr-10 pl-11 rounded-2xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 font-mono outline-none transition-all placeholder:text-slate-400 shadow-xs"
                  required
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-1"
                >
                  {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">
                {t("تکرار رمز عبور")} <span className="text-rose-500">*</span>
              </label>
              <input
                type={showRegPassword ? "text" : "password"}
                dir="ltr"
                placeholder={t("تکرار همان رمز")}
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-2xl border-2 border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 focus:bg-white focus:border-[#00B074] focus:ring-4 focus:ring-emerald-500/15 text-xs font-bold text-slate-900 font-mono outline-none transition-all placeholder:text-slate-400 shadow-xs"
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 mt-3 rounded-2xl bg-gradient-to-r from-[#00B074] to-emerald-600 hover:from-[#009b66] hover:to-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{isLoading ? t("در حال ایجاد حساب...") : t("تأیید و ایجاد حساب کاربری")}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>

          </form>
        )}

        {/* Security & Health Trust Badge */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-slate-400 text-[11px] font-medium text-center">
          <ShieldCheck className="w-4 h-4 text-[#00B074] flex-shrink-0" />
          <span>{t("امنیت کامل اطلاعات هویتی و سلامت با رمزنگاری پیشرفته دیتابیس")}</span>
        </div>

      </div>

      {/* Return to Home Link */}
      <div className="mt-6 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>{t("بازگشت به صفحه اصلی فروشگاه")}</span>
        </Link>
      </div>

    </div>
  );
}
