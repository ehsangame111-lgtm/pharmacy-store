"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import JsBarcode from "jsbarcode";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import {
  Printer,
  Barcode,
  QrCode,
  Download,
  Settings,
  Search,
  CheckSquare,
  Square,
  Scan,
  RefreshCw,
  Package,
  Calendar,
  Phone,
  MapPin,
  User,
  ShieldCheck,
  CheckCircle2,
  X,
  FileText,
  AlertCircle,
  Truck,
  Building2,
} from "lucide-react";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: {
    name: string;
    sku?: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  customerName?: string | null;
  customerPhone?: string | null;
  deliveryAddress?: string | null;
  trackingCode?: string | null;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    email?: string;
  } | null;
  items?: OrderItem[];
}

interface SenderSettings {
  storeName: string;
  senderName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  labelFormat: "thermal_100x150" | "a4";
  showItems: boolean;
  notes: string;
}

const DEFAULT_SENDER_SETTINGS: SenderSettings = {
  storeName: "داروخانه آنلاین AZ (مرکز توزیع دارویی)",
  senderName: "دکتر داروساز / واحد توزیع اکسپرس",
  phone: "۰۲۱-۸۸۸۸۹۹۰۰",
  province: "تهران",
  city: "تهران",
  address: "تهران، خیابان ولیعصر، بالاتر از ظفر، برج سپهر دارویی، طبقه ۱، داروخانه AZ",
  postalCode: "۱۹۶۸۷۱۴۵۲۱",
  labelFormat: "thermal_100x150",
  showItems: true,
  notes: "دارو و مکمل دارویی حساس - دور از تابش مستقیم آفتاب و حرارت نگهداری شود.",
};

interface ShippingLabelManagerProps {
  orders: Order[];
  onRefreshOrders?: () => void;
}

export function ShippingLabelManager({ orders, onRefreshOrders }: ShippingLabelManagerProps) {
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [scanQuery, setScanQuery] = useState<string>("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [activePreviewOrderId, setActivePreviewOrderId] = useState<string | null>(null);

  // Settings State persisted in localStorage
  const [settings, setSettings] = useState<SenderSettings>(DEFAULT_SENDER_SETTINGS);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("az_shipping_sender_settings");
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (e) {
      console.warn("Could not load shipping settings from localStorage", e);
    }
  }, []);

  const saveSettings = (newSettings: SenderSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem("az_shipping_sender_settings", JSON.stringify(newSettings));
      toast.success("تنظیمات فرستنده و فرمت لیبل ذخیره شد.");
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered orders
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const customer = (o.customerName || `${o.user?.firstName || ""} ${o.user?.lastName || ""}`).toLowerCase();
    const phone = (o.customerPhone || o.user?.phone || "").toLowerCase();
    const orderNum = (o.orderNumber || "").toLowerCase();
    const tracking = (o.trackingCode || "").toLowerCase();

    const matchesSearch =
      !q ||
      customer.includes(q) ||
      phone.includes(q) ||
      orderNum.includes(q) ||
      tracking.includes(q);

    return matchesStatus && matchesSearch;
  });

  // Select / Deselect all visible
  const isAllSelected =
    filteredOrders.length > 0 &&
    filteredOrders.every((o) => selectedOrderIds.includes(o.id));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedOrderIds([]);
    } else {
      setSelectedOrderIds(filteredOrders.map((o) => o.id));
    }
  };

  const toggleSelectOrder = (id: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Barcode Scanner Handler
  const handleBarcodeScan = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanScan = scanQuery.trim();
    if (!cleanScan) return;

    // Search among all orders for orderNumber or trackingCode
    const matched = orders.find(
      (o) =>
        o.orderNumber.toLowerCase() === cleanScan.toLowerCase() ||
        (o.trackingCode && o.trackingCode.toLowerCase() === cleanScan.toLowerCase()) ||
        (o.customerPhone && o.customerPhone.includes(cleanScan))
    );

    if (matched) {
      if (!selectedOrderIds.includes(matched.id)) {
        setSelectedOrderIds((prev) => [...prev, matched.id]);
      }
      setActivePreviewOrderId(matched.id);
      toast.success(`سفارش #${matched.orderNumber} با اسکن بارکد شناسایی و انتخاب شد!`);
      setScanQuery("");
    } else {
      toast.error(`سفارشی با بارکد "${cleanScan}" یافت نشد.`);
    }
  };

  // Selected Orders Objects
  const selectedOrders = orders.filter((o) => selectedOrderIds.includes(o.id));

  // Trigger Native Print Dialog (Thermal 100x150mm or A4)
  const handlePrint = (singleOrder?: Order) => {
    const ordersToPrint = singleOrder ? [singleOrder] : selectedOrders;
    if (ordersToPrint.length === 0) {
      toast.warning("لطفاً حداقل یک سفارش را برای چاپ لیبل انتخاب کنید.");
      return;
    }

    window.print();
  };

  // Download Bulk PDF using html2canvas + jsPDF
  const handleDownloadPdf = async () => {
    if (selectedOrders.length === 0) {
      toast.warning("لطفاً حداقل یک سفارش را برای ساخت PDF انتخاب کنید.");
      return;
    }

    setIsGeneratingPdf(true);
    toast.info("در حال تولید فایل PDF با کیفیت برداری و بارکدها...");

    try {
      // 100mm x 150mm standard thermal label dimensions
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: settings.labelFormat === "a4" ? "a4" : [100, 150],
      });

      const labelElements = document.querySelectorAll<HTMLElement>(".printable-shipping-label");

      for (let i = 0; i < labelElements.length; i++) {
        const el = labelElements[i];
        const canvas = await html2canvas(el, {
          scale: 2.5, // High resolution for thermal crispness
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });

        const imgData = canvas.toDataURL("image/png");

        if (i > 0) {
          doc.addPage(settings.labelFormat === "a4" ? "a4" : [100, 150], "portrait");
        }

        if (settings.labelFormat === "a4") {
          // Fit comfortably on A4
          doc.addImage(imgData, "PNG", 15, 15, 180, 267);
        } else {
          // Exact 100x150 mm
          doc.addImage(imgData, "PNG", 0, 0, 100, 150);
        }
      }

      const fileName = `AZ-Shipping-Labels-${Date.now().toString().slice(-6)}.pdf`;
      doc.save(fileName);
      toast.success(`فایل PDF (${selectedOrders.length} لیبل) با موفقیت دانلود شد.`);
    } catch (err: any) {
      console.error("PDF generation failed:", err);
      toast.error("خطا در تولید فایل PDF لیبل‌ها");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* ================= 1. ACTION & TOOLBAR HEADER ================= */}
      <div className="p-5 rounded-3xl bg-slate-800/90 border border-slate-700/80 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#0B5CFF]/20 text-[#0B5CFF] flex items-center justify-center border border-blue-500/30">
            <Printer className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>سامانه چاپ گروهی لیبل‌های پستی و بارکد</span>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40">
                Code 128 + QR
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              تولید مکانیزه بارکد استاندارد پستی، کیوآرکد رهگیری، مشخصات فرستنده/گیرنده و چاپ روی رول ۱۰۰×۱۵۰ یا A4
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 border border-slate-600 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-sky-400" />
            <span>تنظیمات فرستنده و فرمت</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={selectedOrders.length === 0 || isGeneratingPdf}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              selectedOrders.length > 0 && !isGeneratingPdf
                ? "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25 active:scale-95"
                : "bg-slate-700/50 text-slate-500 cursor-not-allowed"
            }`}
          >
            <Download className="w-4 h-4" />
            <span>
              {isGeneratingPdf ? "در حال ایجاد PDF..." : `دانلود PDF (${selectedOrders.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handlePrint()}
            disabled={selectedOrders.length === 0}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              selectedOrders.length > 0
                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 active:scale-95"
                : "bg-slate-700/50 text-slate-500 cursor-not-allowed"
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>چاپ گروهی لیبل‌ها ({selectedOrders.length})</span>
          </button>
        </div>
      </div>

      {/* ================= 2. BARCODE SCANNER & FILTER BAR ================= */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Hardware / Keyboard Wedge Barcode Scanner Box */}
        <div className="md:col-span-5 p-4 rounded-2xl bg-gradient-to-r from-sky-950/70 to-slate-900 border border-sky-800/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-sky-300 flex items-center gap-2">
                <Scan className="w-4 h-4 text-sky-400 animate-pulse" />
                <span>ورودی اسکنر بارکدخوان (فیزیکی یا دستی)</span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">USB / Bluetooth Scanner Ready</span>
            </div>
            <form onSubmit={handleBarcodeScan} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="بارکد رهگیری، شماره سفارش یا موبایل را اسکن کنید..."
                  value={scanQuery}
                  onChange={(e) => setScanQuery(e.target.value)}
                  className="w-full h-10 bg-slate-900 border border-sky-700/70 text-xs text-white rounded-xl px-3 font-mono placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
                />
                <Barcode className="w-4 h-4 text-sky-400 absolute left-3 top-3" />
              </div>
              <button
                type="submit"
                className="px-4 h-10 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shrink-0 cursor-pointer shadow-md shadow-sky-600/25"
              >
                یافتن و انتخاب
              </button>
            </form>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
            دستگاه بارکدخوان را روی جعبه یا برگه فاکتور بگیرید؛ سفارش فوراً علامت‌گذاری و به صف چاپ افزوده می‌شود.
          </p>
        </div>

        {/* Search & Status Filters */}
        <div className="md:col-span-7 p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="جستجو بر اساس نام خریدار، شماره تماس، کد رهگیری..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 bg-slate-900 border border-slate-700 text-xs text-white rounded-xl pr-9 pl-3 placeholder:text-slate-500 focus:outline-none focus:border-slate-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
            </div>

            {onRefreshOrders && (
              <button
                onClick={onRefreshOrders}
                className="h-10 px-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                title="بروزرسانی داده‌ها"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">بروزرسانی</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              {[
                { id: "all", label: "همه وضعیت‌ها" },
                { id: "PROCESSING", label: "در حال بسته‌بندی" },
                { id: "CONFIRMED", label: "تأیید شده" },
                { id: "SHIPPED", label: "ارسال شده" },
                { id: "PENDING", label: "در انتظار پرداخت" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                    statusFilter === tab.id
                      ? "bg-[#0B5CFF] text-white"
                      : "bg-slate-900/60 text-slate-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
              <span>انتخاب شده:</span>
              <span className="font-bold text-white bg-slate-700 px-2 py-0.5 rounded-md">
                {selectedOrderIds.length} از {filteredOrders.length}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* ================= 3. ORDERS SELECTION TABLE & LIVE PREVIEW ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Orders Table (Left / 7 cols) */}
        <div className="xl:col-span-7 rounded-2xl bg-slate-800/80 border border-slate-700/80 overflow-hidden shadow-lg flex flex-col justify-between">
          <div>
            <div className="p-4 border-b border-slate-700/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                >
                  {isAllSelected ? (
                    <CheckSquare className="w-5 h-5 text-[#0B5CFF]" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-500" />
                  )}
                  <span>انتخاب همه موارد این لیست</span>
                </button>
              </div>

              <span className="text-xs text-slate-400">
                فرمت چاپ فعال:{" "}
                <span className="text-sky-400 font-bold font-mono">
                  {settings.labelFormat === "thermal_100x150" ? "لیبل حرارتی ۱۰۰×۱۵۰" : "برگه معمولی A4"}
                </span>
              </span>
            </div>

            <div className="overflow-x-auto max-h-[620px] overflow-y-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-900/70 text-slate-400 sticky top-0 z-10 border-b border-slate-700">
                  <tr>
                    <th className="py-3 px-3 w-10 text-center">انتخاب</th>
                    <th className="py-3 px-3">سفارش / رهگیری</th>
                    <th className="py-3 px-3">گیرنده و مقصد</th>
                    <th className="py-3 px-3">تعداد اقلام</th>
                    <th className="py-3 px-3">وضعیت</th>
                    <th className="py-3 px-3 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50 text-slate-300">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-slate-500">
                        سفارشی با این شرایط پیدا نشد.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const isSelected = selectedOrderIds.includes(order.id);
                      const customer = order.customerName || `${order.user?.firstName || ""} ${order.user?.lastName || ""}` || "مشتری گرامی";
                      const phone = order.customerPhone || order.user?.phone || "-";
                      const tracking = order.trackingCode || `AZ-TRK-${order.orderNumber}`;
                      const isPreviewActive = activePreviewOrderId === order.id;

                      return (
                        <tr
                          key={order.id}
                          className={`transition-colors cursor-pointer ${
                            isSelected ? "bg-blue-950/30" : "hover:bg-slate-700/30"
                          } ${isPreviewActive ? "border-l-4 border-l-sky-400" : ""}`}
                          onClick={() => setActivePreviewOrderId(order.id)}
                        >
                          <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => toggleSelectOrder(order.id)}
                              className="text-slate-400 hover:text-white cursor-pointer"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-[#0B5CFF]" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-600" />
                              )}
                            </button>
                          </td>

                          <td className="py-3 px-3">
                            <div className="font-mono font-bold text-white text-xs">#{order.orderNumber}</div>
                            <div className="font-mono text-[10px] text-sky-400 mt-0.5">{tracking}</div>
                          </td>

                          <td className="py-3 px-3 max-w-[200px]">
                            <div className="font-bold text-white truncate">{customer}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                              {order.deliveryAddress || "تهران - تحویل اکسپرس"}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">{phone}</div>
                          </td>

                          <td className="py-3 px-3 font-mono">
                            <span className="px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 text-[11px]">
                              {order.items?.length || 1} قلم دارو
                            </span>
                          </td>

                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                order.status === "DELIVERED"
                                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                  : order.status === "PROCESSING"
                                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                  : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              }`}
                            >
                              {order.status === "PROCESSING"
                                ? "در حال بسته‌بندی"
                                : order.status === "DELIVERED"
                                ? "تحویل شده"
                                : order.status === "SHIPPED"
                                ? "تحویل پست"
                                : order.status}
                            </span>
                          </td>

                          <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => {
                                if (!isSelected) toggleSelectOrder(order.id);
                                handlePrint(order);
                              }}
                              className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors cursor-pointer"
                              title="چاپ فوری این لیبل"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Live Label Preview Panel (Right / 5 cols) */}
        <div className="xl:col-span-5 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Barcode className="w-5 h-5 text-sky-400" />
              <h3 className="text-sm font-bold text-white">پیش‌نمایش زنده لیبل استاندارد پستی</h3>
            </div>
            {selectedOrders.length > 0 && (
              <span className="text-[11px] text-emerald-400 font-mono font-bold">
                {selectedOrders.length} لیبل آماده چاپ
              </span>
            )}
          </div>

          {/* Active Preview Card */}
          {(() => {
            const previewOrder =
              orders.find((o) => o.id === activePreviewOrderId) ||
              selectedOrders[0] ||
              filteredOrders[0];

            if (!previewOrder) {
              return (
                <div className="p-12 text-center rounded-2xl bg-slate-800/50 border border-slate-700 text-slate-500 text-xs">
                  هیچ سفارشی جهت پیش‌نمایش یافت نشد.
                </div>
              );
            }

            return (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="text-slate-400">
                    نمایش لیبل سفارش: <span className="text-white font-mono font-bold">#{previewOrder.orderNumber}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handlePrint(previewOrder)}
                    className="text-emerald-400 hover:underline flex items-center gap-1 font-bold cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>چاپ فقط همین لیبل</span>
                  </button>
                </div>

                {/* Render Label Component */}
                <div className="border border-slate-700 rounded-2xl overflow-hidden shadow-2xl bg-white max-w-sm mx-auto">
                  <SingleShippingLabel order={previewOrder} settings={settings} />
                </div>
              </div>
            );
          })()}
        </div>

      </div>

      {/* ================= 4. HIDDEN PRINT CONTAINER (Rendered ONLY in print dialog) ================= */}
      <div id="shipping-labels-print-area" className="hidden print:block">
        <style dangerouslySetInnerHTML={{
          __html: `
            @media print {
              body * {
                visibility: hidden !important;
              }
              #shipping-labels-print-area, #shipping-labels-print-area * {
                visibility: visible !important;
              }
              #shipping-labels-print-area {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                background: white !important;
              }
              .printable-shipping-label {
                page-break-after: always !important;
                break-after: page !important;
                margin: 0 auto !important;
              }
              @page {
                size: ${settings.labelFormat === "a4" ? "A4 portrait" : "100mm 150mm"};
                margin: 0mm;
              }
            }
          `
        }} />

        {(selectedOrders.length > 0 ? selectedOrders : orders.slice(0, 1)).map((order) => (
          <div key={`print-${order.id}`} className="printable-shipping-label bg-white p-2 text-black">
            <SingleShippingLabel order={order} settings={settings} />
          </div>
        ))}
      </div>

      {/* ================= 5. SENDER SETTINGS MODAL ================= */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">تنظیمات لیبل پستی و اطلاعات مبدا</h3>
                  <p className="text-[11px] text-slate-400">تنظیم مشخصات فرستنده و سایز پرینت برای بارکدها</p>
                </div>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveSettings(settings);
                setIsSettingsOpen(false);
              }}
              className="space-y-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">نام فروشگاه / داروخانه</label>
                  <input
                    type="text"
                    value={settings.storeName}
                    onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                    className="w-full h-9 bg-slate-800 border border-slate-700 text-white rounded-xl px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">مسئول فنی / فرستنده</label>
                  <input
                    type="text"
                    value={settings.senderName}
                    onChange={(e) => setSettings({ ...settings, senderName: e.target.value })}
                    className="w-full h-9 bg-slate-800 border border-slate-700 text-white rounded-xl px-2.5 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">تلفن فرستنده</label>
                  <input
                    type="text"
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="w-full h-9 bg-slate-800 border border-slate-700 text-white rounded-xl px-2.5 text-xs font-mono text-left"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">استان</label>
                  <input
                    type="text"
                    value={settings.province}
                    onChange={(e) => setSettings({ ...settings, province: e.target.value })}
                    className="w-full h-9 bg-slate-800 border border-slate-700 text-white rounded-xl px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">کد پستی فرستنده</label>
                  <input
                    type="text"
                    value={settings.postalCode}
                    onChange={(e) => setSettings({ ...settings, postalCode: e.target.value })}
                    className="w-full h-9 bg-slate-800 border border-slate-700 text-white rounded-xl px-2.5 text-xs font-mono text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">آدرس کامل پستی فرستنده</label>
                <textarea
                  rows={2}
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">فرمت کاغذ چاپگر</label>
                  <select
                    value={settings.labelFormat}
                    onChange={(e) => setSettings({ ...settings, labelFormat: e.target.value as any })}
                    className="w-full h-9 bg-slate-800 border border-slate-700 text-white rounded-xl px-2 text-xs"
                  >
                    <option value="thermal_100x150">لیبل پرینتر حرارتی (100×150 mm)</option>
                    <option value="a4">کاغذ معمولی پرینتر (A4 Sheet)</option>
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer pb-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={settings.showItems}
                      onChange={(e) => setSettings({ ...settings, showItems: e.target.checked })}
                      className="rounded accent-[#0B5CFF]"
                    />
                    <span>درج لیست داروهای بسته در لیبل</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0B5CFF] hover:bg-blue-600 text-white font-bold shadow-md shadow-blue-500/25"
                >
                  ذخیره تنظیمات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// ================= INDIVIDUAL 100x150MM SHIPPING LABEL COMPONENT =================
function SingleShippingLabel({ order, settings }: { order: Order; settings: SenderSettings }) {
  const barcodeRef = useRef<SVGSVGElement | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  const trackingNumber = order.trackingCode || `AZ-TRK-${order.orderNumber}`;
  const customerName = order.customerName || (order.user ? `${order.user.firstName || ""} ${order.user.lastName || ""}`.trim() : "") || "مشتری گرامی";
  const customerPhone = order.customerPhone || order.user?.phone || "-";
  const customerAddress = order.deliveryAddress || "تهران، تحویل اکسپرس درب منزل";

  // Persian date format
  const formattedDate = new Date(order.createdAt).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  // Generate Code 128 Barcode & QR Code
  useEffect(() => {
    if (barcodeRef.current) {
      try {
        JsBarcode(barcodeRef.current, trackingNumber, {
          format: "CODE128",
          width: 1.8,
          height: 48,
          displayValue: true,
          font: "monospace",
          fontSize: 12,
          margin: 4,
          background: "#ffffff",
          lineColor: "#000000",
        });
      } catch (err) {
        console.error("Barcode render error:", err);
      }
    }

    // QR Code data payload
    const qrData = JSON.stringify({
      app: "AZ Drug Store",
      order: order.orderNumber,
      tracking: trackingNumber,
      recipient: customerName,
      phone: customerPhone,
      date: formattedDate,
    });

    QRCode.toDataURL(qrData, { width: 140, margin: 1, errorCorrectionLevel: "M" })
      .then((url) => setQrCodeUrl(url))
      .catch((err) => console.error("QR Code render error:", err));
  }, [trackingNumber, order.orderNumber, customerName, customerPhone, formattedDate]);

  return (
    <div
      style={{ width: "100mm", minHeight: "145mm", boxSizing: "border-box" }}
      className="bg-white text-slate-900 p-3 font-sans text-right select-none flex flex-col justify-between border border-slate-300"
      dir="rtl"
    >
      <div>
        {/* Label Header */}
        <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 relative rounded-lg bg-slate-900 p-1 flex items-center justify-center text-white font-black text-xs">
              AZ
            </div>
            <div>
              <span className="text-xs font-black tracking-tight text-slate-900 block font-sans">
                {settings.storeName}
              </span>
              <span className="text-[9px] font-bold text-slate-600 block">
                سامانه توزیع دارویی و پیک اکسپرس
              </span>
            </div>
          </div>
          <div className="text-left font-mono">
            <span className="text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded">
              EXPRESS
            </span>
            <div className="text-[9px] text-slate-600 mt-0.5">{formattedDate}</div>
          </div>
        </div>

        {/* Barcode & Tracking Number (Code 128) */}
        <div className="text-center my-1 border border-slate-300 p-1 rounded-lg bg-slate-50">
          <div className="text-[9px] font-bold text-slate-500 mb-0.5">بارکد استاندارد مرسوله پستی (Code 128)</div>
          <div className="flex justify-center overflow-hidden">
            <svg ref={barcodeRef} className="max-w-full h-12" />
          </div>
        </div>

        {/* Sender (فرستنده) */}
        <div className="border border-slate-800 rounded-lg p-2 mb-1.5 bg-slate-50/60 text-[10px]">
          <div className="flex items-center justify-between font-bold border-b border-slate-300 pb-1 mb-1">
            <span className="flex items-center gap-1 text-slate-900">
              <Building2 className="w-3 h-3 text-slate-700" />
              <span>فرستنده: {settings.senderName}</span>
            </span>
            <span className="font-mono text-slate-700">تلفن: {settings.phone}</span>
          </div>
          <p className="text-[9.5px] text-slate-700 leading-tight">
            {settings.province} - {settings.address} | کد پستی: <span className="font-mono">{settings.postalCode}</span>
          </p>
        </div>

        {/* Recipient (گیرنده) */}
        <div className="border-2 border-slate-900 rounded-lg p-2.5 mb-2 bg-white text-[10px]">
          <div className="flex items-center justify-between font-black text-xs border-b border-slate-300 pb-1 mb-1">
            <span className="flex items-center gap-1.5 text-slate-950">
              <User className="w-3.5 h-3.5 text-slate-900" />
              <span>گیرنده: {customerName}</span>
            </span>
            <span className="font-mono font-bold text-slate-950 text-xs">{customerPhone}</span>
          </div>
          <div className="text-[10px] font-medium text-slate-800 leading-snug mt-1">
            <span className="font-bold">نشانی تحویل: </span>
            <span>{customerAddress}</span>
          </div>
        </div>

        {/* Order Details & Summary */}
        <div className="grid grid-cols-3 gap-1 text-[9.5px] border border-slate-300 rounded-lg p-1.5 bg-slate-50 mb-1.5 font-mono">
          <div>
            <span className="text-slate-500 block text-[8.5px]">شماره سفارش:</span>
            <span className="font-bold text-slate-900">#{order.orderNumber}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[8.5px]">مبلغ مرسوله:</span>
            <span className="font-bold text-slate-900">{Number(order.total || 0).toLocaleString("fa-IR")} تومان</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[8.5px]">وضعیت مالی:</span>
            <span className="font-bold text-emerald-800">تسویه شده</span>
          </div>
        </div>

        {/* Optional Items Checklist */}
        {settings.showItems && order.items && order.items.length > 0 && (
          <div className="border border-slate-200 rounded-lg p-1.5 mb-1.5 text-[9px] bg-slate-50/50">
            <span className="font-bold text-slate-700 block mb-0.5">محتویات دارویی بسته:</span>
            <div className="space-y-0.5 max-h-12 overflow-hidden">
              {order.items.slice(0, 3).map((item, idx) => (
                <div key={idx} className="flex justify-between text-slate-600 truncate">
                  <span className="truncate">- {item.product?.name || "داروی تخصصی"}</span>
                  <span className="font-mono shrink-0">×{item.quantity}</span>
                </div>
              ))}
              {order.items.length > 3 && (
                <div className="text-[8px] text-slate-500 text-left font-mono">
                  + {order.items.length - 3} قلم داروی دیگر
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer with QR Code & Urgent Medical Alert */}
      <div>
        <div className="flex items-center justify-between border-t border-slate-300 pt-1.5">
          <div className="flex-1 pr-1 text-[8.5px] leading-tight text-slate-600">
            <p className="font-bold text-rose-900 flex items-center gap-1">
              <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
              <span>محتویات دارویی و حساس - در دمای ۱۵ الی ۲۵ درجه نگهداری شود.</span>
            </p>
            <p className="text-[8px] text-slate-500 mt-0.5">
              جهت استعلام اصالت بسته دارویی کیوآرکد را اسکن فرمایید.
            </p>
          </div>
          {qrCodeUrl && (
            <div className="w-14 h-14 relative shrink-0 border border-slate-300 rounded p-0.5 bg-white">
              <img src={qrCodeUrl} alt="QR Code" className="w-full h-full object-contain" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
