"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Package,
  Layers,
  FileCheck2,
  TrendingUp,
  AlertTriangle,
  Plus,
  Search,
  UploadCloud,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ShieldCheck,
  Stethoscope,
  Boxes,
  Eye,
  Calendar,
  Cloud,
  Tag,
  FolderTree,
  Users,
  Ticket,
  LogOut,
  RefreshCw,
  Trash2,
  Filter,
  Sparkles,
  Clock,
  ArrowUpDown,
  ChevronRight,
  Menu,
  X,
  ShoppingBag,
  Check,
  AlertCircle,
  CreditCard,
  Send,
  MapPin,
  Percent,
  Printer,
  Pencil
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatToman, formatRial } from "@/lib/utils";
import { toast } from "sonner";
import { ShippingLabelManager } from "@/components/shipping-labels/shipping-label-manager";

function getSafeMediaUrl(url?: string | null): string {
  if (!url) return "";
  return url
    .replace(/^https?:\/\/pub-az-drug-store\.r2\.dev\//, "/api/media/")
    .replace(/^https?:\/\/[^/]+\.r2\.dev\//, "/api/media/")
    .replace(/^\/uploads\//, "/api/media/");
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "products"
    | "brands"
    | "categories"
    | "inventory"
    | "prescriptions"
    | "orders"
    | "shipping-labels"
    | "banners"
    | "bank"
    | "users"
    | "coupons"
    | "cities"
    | "r2"
  >("dashboard");

  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Live Data States
  const [stats, setStats] = useState<any>({
    totalProducts: 10,
    totalBrands: 7,
    totalCategories: 15,
    totalUsers: 4,
    totalOrders: 0,
    totalStockUnits: 515,
    pendingPrescriptions: 0,
    expiringBatches: 0,
    totalInventoryValueToman: 73090000,
  });

  const [products, setProducts] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [inventoryBatches, setInventoryBatches] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);

  // Bank Account State
  const [bankAccount, setBankAccount] = useState<any>(null);
  const [bankName, setBankName] = useState("بانک تجارت");
  const [accountHolder, setAccountHolder] = useState("علی طالع زاده");
  const [cardNumber, setCardNumber] = useState("5859831840895576");
  const [iban, setIban] = useState("IR680180000000279011133614");
  const [isBankSaving, setIsBankSaving] = useState(false);

  // Selected Receipt Modal
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);

  // Modals
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isAddBrandOpen, setIsAddBrandOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isAddBatchOpen, setIsAddBatchOpen] = useState(false);
  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);
  const [isAddCityOpen, setIsAddCityOpen] = useState(false);
  const [isAddBannerOpen, setIsAddBannerOpen] = useState(false);
  const [selectedRx, setSelectedRx] = useState<any | null>(null);

  // Editing States
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [editingCity, setEditingCity] = useState<any | null>(null);
  const [editingBrand, setEditingBrand] = useState<any | null>(null);
  const [editingBanner, setEditingBanner] = useState<any | null>(null);

  // Form States - Add/Edit Banner
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerSubtitle, setBannerSubtitle] = useState("");
  const [bannerBadge, setBannerBadge] = useState("ویژه این ماه");
  const [bannerTagText, setBannerTagText] = useState("سلامت شما اولویت ماست");
  const [bannerButtonText, setBannerButtonText] = useState("همین حالا خرید کنید");
  const [bannerButtonLink, setBannerButtonLink] = useState("/category/all");
  const [bannerSortOrder, setBannerSortOrder] = useState("0");
  const [bannerIsActive, setBannerIsActive] = useState(true);
  const [bannerImageFile, setBannerImageFile] = useState<File | null>(null);
  const [bannerImageUrl, setBannerImageUrl] = useState("");

  // Form States - Add City
  const [cityName, setCityName] = useState("");
  const [cityProvince, setCityProvince] = useState("");
  const [cityFee, setCityFee] = useState("45000");
  const [cityHours, setCityHours] = useState("۱ الی ۳ ساعت (اکسپرس)");

  // Form States - Add Product
  const [pName, setPName] = useState("");
  const [pSku, setPSku] = useState("");
  const [pCategoryId, setPCategoryId] = useState("");
  const [pBrandId, setPBrandId] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pCostPrice, setPCostPrice] = useState("");
  const [pDiscountPrice, setPDiscountPrice] = useState("");
  const [pDiscountPercent, setPDiscountPercent] = useState("");
  const [pRequiresRx, setPRequiresRx] = useState(false);
  const [pDescription, setPDescription] = useState("");
  const [pDosage, setPDosage] = useState("");
  const [pStorage, setPStorage] = useState("");
  const [pBatchNumber, setPBatchNumber] = useState("BTH-2026-NEW");
  const [pQuantity, setPQuantity] = useState("50");
  const [pExpiryDate, setPExpiryDate] = useState("2028-12-31");
  const [pLocation, setPLocation] = useState("قفسه انبار مرکزی");
  const [pImageFile, setPImageFile] = useState<File | null>(null);
  const [pUploadedUrl, setPUploadedUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form States - Add Brand
  const [bName, setBName] = useState("");
  const [bSlug, setBSlug] = useState("");
  const [bDesc, setBDesc] = useState("");
  const [bLogoFile, setBLogoFile] = useState<File | null>(null);

  // Form States - Add Category
  const [cName, setCName] = useState("");
  const [cSlug, setCSlug] = useState("");
  const [cParentId, setCParentId] = useState("root");
  const [cDesc, setCDesc] = useState("");

  // Form States - Add Batch
  const [bthProductId, setBthProductId] = useState("");
  const [bthNumber, setBthNumber] = useState("");
  const [bthQty, setBthQty] = useState("");
  const [bthExpiry, setBthExpiry] = useState("2028-06-30");
  const [bthLocation, setBthLocation] = useState("قفسه A-201");

  // Form States - Add Coupon
  const [cpnCode, setCpnCode] = useState("");
  const [cpnPercent, setCpnPercent] = useState("15");
  const [cpnMax, setCpnMax] = useState("100000");
  const [cpnMin, setCpnMin] = useState("300000");
  const [cpnExpiry, setCpnExpiry] = useState("2027-12-31");

  // Rx review form
  const [rxNotes, setRxNotes] = useState("");

  // Fetch all data
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [stRes, prRes, brRes, ctRes, inRes, rxRes, usRes, cpRes, orRes, bkRes, citRes, bnRes] =
        await Promise.all([
          fetch("/api/stats").then((r) => r.json()).catch(() => ({ stats: {} })),
          fetch("/api/products").then((r) => r.json()).catch(() => ({ products: [] })),
          fetch("/api/brands").then((r) => r.json()).catch(() => ({ brands: [] })),
          fetch("/api/categories").then((r) => r.json()).catch(() => ({ categories: [] })),
          fetch("/api/inventory").then((r) => r.json()).catch(() => ({ batches: [] })),
          fetch("/api/prescriptions").then((r) => r.json()).catch(() => ({ prescriptions: [] })),
          fetch("/api/users").then((r) => r.json()).catch(() => ({ users: [] })),
          fetch("/api/coupons").then((r) => r.json()).catch(() => ({ coupons: [] })),
          fetch("/api/orders").then((r) => r.json()).catch(() => ({ orders: [] })),
          fetch("/api/bank-account").then((r) => r.json()).catch(() => ({ accounts: [] })),
          fetch("/api/cities").then((r) => r.json()).catch(() => ({ cities: [] })),
          fetch("/api/banners").then((r) => r.json()).catch(() => ({ banners: [] })),
        ]);

      if (stRes.success) setStats(stRes.stats);
      if (prRes.success) setProducts(prRes.products);
      if (brRes.success) setBrands(brRes.brands);
      if (ctRes.success) {
        setCategories(ctRes.categories);
        if (ctRes.categories.length > 0 && !pCategoryId) {
          setPCategoryId(ctRes.categories[0].id);
        }
      }
      if (inRes.success) setInventoryBatches(inRes.batches);
      if (rxRes.success) setPrescriptions(rxRes.prescriptions);
      if (usRes.success) setUsers(usRes.users);
      if (cpRes.success) setCoupons(cpRes.coupons);
      if (citRes.success) setCities(citRes.cities);
      if (bnRes.success) setBanners(bnRes.banners);
      if (orRes.success) setOrders(orRes.orders);
      if (bkRes.success && bkRes.accounts && bkRes.accounts.length > 0) {
        const acc = bkRes.accounts[0];
        setBankAccount(acc);
        if (acc.bankName) setBankName(acc.bankName);
        if (acc.accountHolder) setAccountHolder(acc.accountHolder);
        if (acc.cardNumber) setCardNumber(acc.cardNumber);
        if (acc.iban) setIban(acc.iban);
      }
    } catch (e) {
      console.error(e);
      toast.error("خطا در همگام‌سازی با پایگاه داده");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Upload handler for Cloudflare R2
  const uploadFileToR2 = async (file: File, folder: string): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        return data.url;
      }
      toast.error("خطا در پاسخ کلودفلر R2");
      return null;
    } catch {
      toast.error("خطا در ارسال فایل به Cloudflare R2");
      return null;
    }
  };

  // Open Edit Product Modal
  const handleOpenEditProduct = (product: any) => {
    setEditingProduct(product);
    setPName(product.name || "");
    setPSku(product.sku || "");
    setPCategoryId(product.categoryId || product.category?.id || (categories[0]?.id ?? ""));
    setPBrandId(product.brandId || product.brand?.id || "none");
    setPPrice(product.price ? String(product.price) : "");
    setPCostPrice(product.costPrice ? String(product.costPrice) : "");

    if (product.discountPrice && product.price && Number(product.discountPrice) < Number(product.price)) {
      const pct = Math.round(((Number(product.price) - Number(product.discountPrice)) / Number(product.price)) * 100);
      setPDiscountPercent(String(pct));
    } else {
      setPDiscountPercent("");
    }
    setPDiscountPrice(product.discountPrice ? String(product.discountPrice) : "");
    setPRequiresRx(Boolean(product.requiresPrescription));
    setPDescription(product.description || "");
    setPDosage(product.dosageInstructions || "");
    setPStorage(product.storageConditions || "");

    const activeBatch = product.inventory?.[0];
    setPBatchNumber(activeBatch?.batchNumber || "BTH-2026-F1");
    setPQuantity(activeBatch?.quantity !== undefined ? String(activeBatch.quantity) : "50");
    setPExpiryDate(activeBatch?.expiryDate ? activeBatch.expiryDate.split("T")[0] : "2028-12-31");
    setPLocation(activeBatch?.warehouseLocation || "قفسه انبار مرکزی");

    const img = product.images?.[0]?.imageUrl || "";
    setPUploadedUrl(img);
    setPImageFile(null);
    setIsAddProductOpen(true);
  };

  // Open Edit Category Modal
  const handleOpenEditCategory = (cat: any) => {
    setEditingCategory(cat);
    setCName(cat.name || "");
    setCSlug(cat.slug || "");
    setCParentId(cat.parentId || "root");
    setCDesc(cat.description || "");
    setIsAddCategoryOpen(true);
  };

  // Open Edit Brand Modal
  const handleOpenEditBrand = (brand: any) => {
    setEditingBrand(brand);
    setBName(brand.name || "");
    setBSlug(brand.slug || "");
    setBDesc(brand.description || "");
    setBLogoFile(null);
    setIsAddBrandOpen(true);
  };

  // Open Edit City Modal
  const handleOpenEditCity = (city: any) => {
    setEditingCity(city);
    setCityName(city.name || "");
    setCityProvince(city.province || "");
    setCityFee(city.deliveryFee !== undefined ? String(city.deliveryFee) : "45000");
    setCityHours(city.estimatedHours || "۱ الی ۳ ساعت (اکسپرس)");
    setIsAddCityOpen(true);
  };

  // Submit Product (Create or Edit)
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName || !pPrice || !pCategoryId) {
      toast.error("نام دارو، قیمت و دسته‌بندی الزامی هستند.");
      return;
    }

    setIsSubmitting(true);
    let imageUrl = pUploadedUrl;

    if (pImageFile) {
      toast.info("در حال ذخیره و بارگذاری عکس دارو...");
      const uploaded = await uploadFileToR2(pImageFile, "products");
      if (uploaded) imageUrl = uploaded;
    }

    try {
      const isEdit = Boolean(editingProduct);
      const method = isEdit ? "PUT" : "POST";
      const payload: any = {
        name: pName,
        sku: pSku,
        categoryId: pCategoryId,
        brandId: pBrandId || null,
        price: Number(pPrice),
        costPrice: pCostPrice ? Number(pCostPrice) : null,
        discountPrice:
          pDiscountPercent && Number(pDiscountPercent) > 0
            ? Math.round(Number(pPrice) * (1 - Number(pDiscountPercent) / 100))
            : pDiscountPrice
            ? Number(pDiscountPrice)
            : null,
        requiresPrescription: pRequiresRx,
        description: pDescription,
        dosageInstructions: pDosage,
        storageConditions: pStorage,
        imageUrl: imageUrl || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600",
        batchNumber: pBatchNumber,
        quantity: Number(pQuantity),
        expiryDate: pExpiryDate,
        warehouseLocation: pLocation,
      };
      if (isEdit) {
        payload.id = editingProduct.id;
      }

      const res = await fetch("/api/products", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(isEdit ? "دارو با موفقیت ویرایش شد!" : "داروی جدید با موفقیت ثبت و به انبار اضافه شد!");
        setIsAddProductOpen(false);
        setEditingProduct(null);
        // Reset form
        setPName("");
        setPSku("");
        setPPrice("");
        setPCostPrice("");
        setPDiscountPrice("");
        setPDiscountPercent("");
        setPDescription("");
        setPImageFile(null);
        setPUploadedUrl("");
        fetchData();
      } else {
        toast.error(data.error || "خطا در ثبت دارو");
      }
    } catch {
      toast.error("خطا در برقراری ارتباط با سرور");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Brand (Create or Edit)
  const handleCreateBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName) {
      toast.error("نام برند الزامی است.");
      return;
    }

    setIsSubmitting(true);
    let logoUrl = null;
    if (bLogoFile) {
      logoUrl = await uploadFileToR2(bLogoFile, "brands");
    }

    try {
      const isEdit = Boolean(editingBrand);
      const method = isEdit ? "PUT" : "POST";
      const payload: any = {
        name: bName,
        slug: bSlug,
        description: bDesc,
      };
      if (logoUrl) {
        payload.logo = logoUrl;
      } else if (editingBrand?.logo) {
        payload.logo = editingBrand.logo;
      }
      if (isEdit) {
        payload.id = editingBrand.id;
      }

      const res = await fetch("/api/brands", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(isEdit ? "برند با موفقیت ویرایش شد!" : "برند جدید با موفقیت ثبت شد!");
        setIsAddBrandOpen(false);
        setEditingBrand(null);
        setBName("");
        setBSlug("");
        setBDesc("");
        setBLogoFile(null);
        fetchData();
      } else {
        toast.error(data.error || "خطا در ثبت برند");
      }
    } catch {
      toast.error("خطا در ذخیره برند");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Category (Create or Edit)
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName) {
      toast.error("نام دسته‌بندی الزامی است.");
      return;
    }

    setIsSubmitting(true);
    try {
      const isEdit = Boolean(editingCategory);
      const method = isEdit ? "PUT" : "POST";
      const payload: any = {
        name: cName,
        slug: cSlug,
        parentId: cParentId === "root" ? null : cParentId,
        description: cDesc,
      };
      if (isEdit) {
        payload.id = editingCategory.id;
      }

      const res = await fetch("/api/categories", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(isEdit ? "دسته‌بندی با موفقیت ویرایش شد!" : "دسته‌بندی جدید با موفقیت ایجاد شد!");
        setIsAddCategoryOpen(false);
        setEditingCategory(null);
        setCName("");
        setCSlug("");
        setCDesc("");
        fetchData();
      } else {
        toast.error(data.error || "خطا در ذخیره دسته‌بندی");
      }
    } catch {
      toast.error("خطا در ذخیره دسته‌بندی");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Batch
  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bthProductId || !bthNumber || !bthQty) {
      toast.error("دارو، سری ساخت و تعداد را مشخص کنید.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: bthProductId,
          batchNumber: bthNumber,
          quantity: Number(bthQty),
          expiryDate: bthExpiry,
          warehouseLocation: bthLocation,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("سری ساخت جدید به انبار FEFO افزوده شد!");
        setIsAddBatchOpen(false);
        setBthNumber("");
        setBthQty("");
        fetchData();
      } else {
        toast.error(data.error || "خطا در ثبت سری ساخت");
      }
    } catch {
      toast.error("خطا در ثبت موجودی انبار");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Coupon
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpnCode || !cpnPercent) {
      toast.error("کد و درصد تخفیف الزامی هستند.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: cpnCode,
          discountPercent: Number(cpnPercent),
          maxDiscount: Number(cpnMax),
          minOrderAmount: Number(cpnMin),
          validUntil: cpnExpiry,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("کد تخفیف با موفقیت ایجاد شد!");
        setIsAddCouponOpen(false);
        setCpnCode("");
        fetchData();
      } else {
        toast.error(data.error || "خطا در ثبت کوپن");
      }
    } catch {
      toast.error("خطا در ایجاد کوپن");
    } finally {
      setIsSubmitting(false);
    }
  };



  // City Handlers (Create or Edit)
  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityName.trim()) {
      toast.error("نام شهر الزامی است.");
      return;
    }

    setIsSubmitting(true);
    const isEdit = Boolean(editingCity);
    const method = isEdit ? "PATCH" : "POST";
    const payload: any = {
      name: cityName.trim(),
      province: cityProvince.trim() || cityName.trim(),
      deliveryFee: Number(cityFee) || 0,
      estimatedHours: cityHours.trim() || "۱ الی ۳ ساعت (اکسپرس)",
      isActive: editingCity ? editingCity.isActive : true,
    };
    if (isEdit) {
      payload.id = editingCity.id;
    }

    try {
      const res = await fetch("/api/cities", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(isEdit ? `شهر ${cityName} با موفقیت ویرایش شد!` : `شهر ${cityName} با موفقیت به لیست اضافه شد!`);
        setIsAddCityOpen(false);
        setEditingCity(null);
        setCityName("");
        setCityProvince("");
        setCityFee("45000");
        fetchData();
      } else {
        toast.error(data.error || "خطا در ثبت شهر جدید");
      }
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleCity = async (city: any) => {
    try {
      const res = await fetch("/api/cities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: city.id,
          isActive: !city.isActive,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`وضعیت شهر ${city.name} به‌روز شد.`);
        fetchData();
      } else {
        toast.error(data.error || "خطا در تغییر وضعیت");
      }
    } catch {
      toast.error("خطا در تغییر وضعیت شهر");
    }
  };

  const handleDeleteCity = async (id: string, name: string) => {
    if (!confirm(`آیا از حذف شهر «${name}» اطمینان دارید؟`)) return;
    try {
      const res = await fetch(`/api/cities?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success(`شهر «${name}» با موفقیت حذف گردید.`);
        fetchData();
      } else {
        toast.error(data.error || "خطا در حذف شهر");
      }
    } catch {
      toast.error("خطا در حذف شهر");
    }
  };

  // Banner Handlers
  const handleOpenAddBanner = () => {
    setEditingBanner(null);
    setBannerTitle("");
    setBannerSubtitle("");
    setBannerBadge("ویژه این ماه");
    setBannerTagText("سلامت شما اولویت ماست");
    setBannerButtonText("همین حالا خرید کنید");
    setBannerButtonLink("/category/all");
    setBannerSortOrder("0");
    setBannerIsActive(true);
    setBannerImageFile(null);
    setBannerImageUrl("");
    setIsAddBannerOpen(true);
  };

  const handleOpenEditBanner = (b: any) => {
    setEditingBanner(b);
    setBannerTitle(b.title || "");
    setBannerSubtitle(b.subtitle || "");
    setBannerBadge(b.badge || "ویژه این ماه");
    setBannerTagText(b.tagText || "سلامت شما اولویت ماست");
    setBannerButtonText(b.buttonText || "همین حالا خرید کنید");
    setBannerButtonLink(b.buttonLink || "/category/all");
    setBannerSortOrder(String(b.sortOrder || 0));
    setBannerIsActive(b.isActive !== undefined ? b.isActive : true);
    setBannerImageFile(null);
    setBannerImageUrl(b.imageUrl || "");
    setIsAddBannerOpen(true);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle.trim()) {
      toast.error("عنوان بنر تبلیغاتی الزامی است.");
      return;
    }

    setIsSubmitting(true);
    let finalImageUrl = bannerImageUrl;

    if (bannerImageFile) {
      toast.info("در حال بارگذاری عکس تبلیغ...");
      const uploaded = await uploadFileToR2(bannerImageFile, "banners");
      if (uploaded) finalImageUrl = uploaded;
    }

    const isEdit = Boolean(editingBanner);
    const method = isEdit ? "PUT" : "POST";
    const payload: any = {
      title: bannerTitle.trim(),
      subtitle: bannerSubtitle.trim() || null,
      badge: bannerBadge.trim() || "ویژه این ماه",
      tagText: bannerTagText.trim() || "سلامت شما اولویت ماست",
      buttonText: bannerButtonText.trim() || "همین حالا خرید کنید",
      buttonLink: bannerButtonLink.trim() || "/category/all",
      imageUrl: finalImageUrl || null,
      sortOrder: Number(bannerSortOrder) || 0,
      isActive: bannerIsActive,
    };
    if (isEdit) {
      payload.id = editingBanner.id;
    }

    try {
      const res = await fetch("/api/banners", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(isEdit ? "بنر تبلیغاتی با موفقیت ویرایش شد!" : "بنر تبلیغاتی جدید با موفقیت ثبت شد!");
        setIsAddBannerOpen(false);
        setEditingBanner(null);
        fetchData();
      } else {
        toast.error(data.error || "خطا در ذخیره بنر");
      }
    } catch {
      toast.error("خطا در برقراری ارتباط با سرور");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleBanner = async (b: any) => {
    try {
      const res = await fetch("/api/banners", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: b.id,
          isActive: !b.isActive,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`وضعیت بنر به ${!b.isActive ? "فعال" : "غیرفعال"} تغییر یافت.`);
        fetchData();
      } else {
        toast.error(data.error || "خطا در تغییر وضعیت بنر");
      }
    } catch {
      toast.error("خطا در تغییر وضعیت بنر");
    }
  };

  const handleDeleteBanner = async (id: string, title: string) => {
    if (!confirm(`آیا از حذف بنر «${title}» اطمینان دارید؟`)) return;
    try {
      const res = await fetch(`/api/banners?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("بنر با موفقیت حذف شد.");
        fetchData();
      } else {
        toast.error(data.error || "خطا در حذف بنر");
      }
    } catch {
      toast.error("خطا در حذف بنر");
    }
  };


  // Delete handlers
  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`آیا از حذف داروی «${name}» اطمینان دارید؟`)) return;
    try {
      const res = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("دارو با موفقیت حذف شد.");
        fetchData();
      } else {
        toast.error(data.error);
      }
    } catch {
      toast.error("خطا در حذف");
    }
  };

  const handleDeleteBrand = async (id: string, name: string) => {
    if (!confirm(`آیا از حذف برند «${name}» اطمینان دارید؟`)) return;
    try {
      const res = await fetch(`/api/brands?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("برند با موفقیت حذف شد.");
        fetchData();
      } else {
        toast.error(data.error);
      }
    } catch {
      toast.error("خطا در حذف برند");
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`آیا از حذف دسته‌بندی «${name}» اطمینان دارید؟`)) return;
    try {
      const res = await fetch(`/api/categories?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("دسته‌بندی با موفقیت حذف شد.");
        fetchData();
      } else {
        toast.error(data.error);
      }
    } catch {
      toast.error("خطا در حذف دسته‌بندی");
    }
  };

  // Rx review action
  const handleUpdateRxStatus = async (status: "APPROVED" | "REJECTED") => {
    if (!selectedRx) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/prescriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedRx.id,
          status,
          reviewNotes: rxNotes,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(
          status === "APPROVED"
            ? "نسخه تأیید و به بخش بسته‌بندی ارجاع شد."
            : "نسخه رد شد و علت برای بیمار ثبت گردید."
        );
        setSelectedRx(null);
        setRxNotes("");
        fetchData();
      } else {
        toast.error(data.error);
      }
    } catch {
      toast.error("خطا در ثبت وضعیت نسخه");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Telegram Test Handler
  const handleTestTelegram = async () => {
    toast.info("در حال ارسال پیام تست به ربات تلگرام...");
    try {
      const res = await fetch("/api/telegram/test");
      const data = await res.json();
      if (data.success) {
        toast.success(`پیام تست با موفقیت به تلگرام شما ارسال شد! (شناسه چت: ${data.chatId})`);
      } else {
        toast.error(data.message || "خطا در اتصال به تلگرام", {
          description: "ابتدا در تلگرام وارد آدرس t.me/azdrug_bot شوید و روی Start کلیک کنید.",
          action: {
            label: "باز کردن ربات",
            onClick: () => window.open("https://t.me/azdrug_bot", "_blank"),
          },
        });
      }
    } catch {
      toast.error("خطا در برقراری ارتباط با سرور");
    }
  };

  // Save Bank Account Handler
  const handleSaveBankAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName || !accountHolder || !cardNumber) {
      toast.error("نام بانک، نام صاحب حساب و شماره کارت الزامی هستند");
      return;
    }
    setIsBankSaving(true);
    try {
      const res = await fetch("/api/bank-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: bankAccount?.id,
          bankName,
          accountHolder,
          cardNumber: cardNumber.replace(/\s+/g, ""),
          iban,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("اطلاعات کارت و حساب بانکی ذخیره و در سبد خرید فروشگاه فعال گردید.");
        setBankAccount(data.bankAccount);
      } else {
        toast.error(data.error || "خطا در ثبت اطلاعات بانکی");
      }
    } catch {
      toast.error("خطا در ارتباط با سرور");
    } finally {
      setIsBankSaving(false);
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId: string, status: string, paymentStatus?: string) => {
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: orderId,
          status,
          ...(paymentStatus ? { paymentStatus } : {}),
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("وضعیت سفارش با موفقیت بروزرسانی شد.");
        fetchData();
        if (selectedReceipt && selectedReceipt.id === orderId) {
          setSelectedReceipt((prev: any) => ({
            ...prev,
            status,
            paymentStatus: paymentStatus || prev.paymentStatus,
          }));
        }
      } else {
        toast.error(data.error || "خطا در تغییر وضعیت سفارش");
      }
    } catch {
      toast.error("خطا در ثبت تغییرات سفارش");
    }
  };

  return (
    <div className="h-screen flex bg-slate-950 text-slate-100 font-sans antialiased selection:bg-sky-500 selection:text-white overflow-hidden" dir="rtl">
      {/* 1. Sleek Fixed Right Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-72" : "w-20"
        } transition-all duration-300 bg-slate-900 border-l border-slate-800 flex flex-col shrink-0 h-screen select-none z-30`}
      >
        {/* Sidebar Brand Header */}
        {sidebarOpen ? (
          <div className="h-20 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
            <Link href="/" className="flex items-center gap-3 overflow-hidden">
              <div className="w-11 h-11 relative shrink-0">
                <Image
                  src="/br_logo.png"
                  alt="AZ Drug Store"
                  fill
                  className="object-contain"
                  priority
                  unoptimized
                />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-black text-white font-sans tracking-tight truncate">
                  AZ Drug Store
                </span>
                <span className="text-[10px] text-sky-400 font-mono font-bold">
                  پنل تخصصی مدیریت دارویی
                </span>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors"
              title="بستن سایدبار"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="h-24 py-3 flex flex-col items-center justify-center gap-2 border-b border-slate-800 shrink-0">
            <div className="w-10 h-10 relative">
              <Image
                src="/br_logo.png"
                alt="AZ Drug Store"
                fill
                className="object-contain"
                priority
                unoptimized
              />
            </div>
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              title="باز کردن سایدبار"
            >
              <Menu className="w-4 h-4 text-sky-400" />
            </button>
          </div>
        )}

        {/* Doctor Pharmacist Profile Pill */}
        {sidebarOpen ? (
          <div className="m-4 p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/30 text-sky-300 flex items-center justify-center font-bold text-sm shrink-0">
              <Stethoscope className="w-5 h-5 text-sky-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-bold text-white truncate">دکتر احمد ذکی</h4>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-[10px] text-slate-400 truncate">داروساز ارشد و مدیر سیستم</p>
            </div>
          </div>
        ) : (
          <div className="py-3 flex justify-center border-b border-slate-800 shrink-0">
            <div
              className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/30 text-sky-300 flex items-center justify-center font-bold text-sm"
              title="دکتر احمد ذکی (آنلاین)"
            >
              <Stethoscope className="w-5 h-5 text-sky-400" />
            </div>
          </div>
        )}

        {/* Sidebar Navigation Items */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto no-scrollbar text-xs">
          {[
            { id: "dashboard", label: "داشبورد و آمار زنده", icon: TrendingUp, count: null },
            { id: "products", label: "کاتالوگ داروها و مکمل‌ها", icon: Package, count: stats.totalProducts },
            { id: "brands", label: "مدیریت برندها", icon: Tag, count: stats.totalBrands },
            { id: "categories", label: "دسته‌بندی‌های دارویی", icon: FolderTree, count: stats.totalCategories },
            { id: "inventory", label: "انبارداری و سری ساخت (FEFO)", icon: Boxes, count: stats.totalStockUnits },
            {
              id: "prescriptions",
              label: "کارتابل دکتر داروساز (نسخه‌ها)",
              icon: FileCheck2,
              count: stats.pendingPrescriptions,
              urgent: stats.pendingPrescriptions > 0,
            },
            { id: "orders", label: "سفارش‌ها و فاکتورها", icon: ShoppingBag, count: stats.totalOrders },
            { id: "shipping-labels", label: "لیبل پستی و چاپ بارکد", icon: Printer, count: orders.length },
            { id: "banners", label: "بنرها و تبلیغات هیرو", icon: Sparkles, count: banners.length },
            { id: "bank", label: "اطلاعات حساب و کارت بانکی", icon: CreditCard, count: bankAccount?.bankName || "تجارت" },
            { id: "users", label: "مدیریت کادر و کاربران", icon: Users, count: stats.totalUsers },
            { id: "coupons", label: "کدهای تخفیف", icon: Ticket, count: coupons.length },
            { id: "cities", label: "موقعیت‌های تحویل و شهرها", icon: MapPin, count: cities.length },
            { id: "r2", label: "باکت ابری Cloudflare R2", icon: Cloud, count: "فعال" },
          ].map((item: any) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-sky-600 text-white shadow-lg shadow-sky-600/30 font-bold"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/80"
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                </div>
                {sidebarOpen && item.count !== null && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : item.urgent
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Links */}
        <div className="p-3 border-t border-slate-800 space-y-2 text-xs">
          <Link
            href="http://localhost:3000"
            target="_blank"
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-sky-950/60 border border-sky-800/60 text-sky-300 hover:bg-sky-900/60 transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span className="truncate font-semibold">مشاهده فروشگاه (Port 3000)</span>}
          </Link>
          {sidebarOpen && (
            <div className="px-2 pt-1 flex items-center justify-between text-[10px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Supabase PostgreSQL
              </span>
              <span>Port: 3001</span>
            </div>
          )}
        </div>
      </aside>

      {/* 2. Main Content Area with Independent Scroll */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-900 h-screen overflow-y-auto">
        {/* Top Header */}
        <header className="h-20 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-20 px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-black text-white">
              {activeTab === "dashboard" && "داشبورد عمومی و وضعیت سلامت سیستم"}
              {activeTab === "products" && "مدیریت کاتالوگ داروها و مکمل‌ها"}
              {activeTab === "brands" && "مدیریت برندهای دارویی و بهداشتی"}
              {activeTab === "categories" && "مدیریت دسته‌بندی‌های کالاها"}
              {activeTab === "inventory" && "انبارداری پیشرفته و سری ساخت FEFO"}
              {activeTab === "prescriptions" && "کارتابل بررسی و تأیید نسخه‌های پزشکی"}
              {activeTab === "orders" && "لیست سفارش‌ها و صدور فاکتور"}
              {activeTab === "shipping-labels" && "سامانه چاپ گروهی لیبل‌های پستی و بارکد"}
              {activeTab === "banners" && "مدیریت بنرها و اسلایدر تبلیغاتی هیرو"}
              {activeTab === "bank" && "تنظیمات حساب بانکی و کارت به کارت"}
              {activeTab === "users" && "کاربران و پرسنل داروخانه"}
              {activeTab === "coupons" && "کدهای تخفیف و پروموشن‌ها"}
              {activeTab === "cities" && "مدیریت موقعیت‌های تحویل و شهرهای تحت پوشش"}
              {activeTab === "r2" && "تنظیمات فضای ابری Cloudflare R2"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestTelegram}
              className="border-sky-700/80 bg-sky-950/60 text-sky-300 hover:bg-sky-900 hover:text-white rounded-xl gap-1.5 text-xs font-bold transition-all"
            >
              <Send className="w-3.5 h-3.5 text-sky-400" />
              <span>ارسال تست به تلگرام</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchData}
              disabled={isLoading}
              className="border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white rounded-xl gap-1.5 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span>همگام‌سازی دیتابیس</span>
            </Button>

            {/* Quick Action according to active tab */}
            {activeTab === "products" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddProductOpen(true)}
                className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl gap-1.5 text-xs font-bold shadow-lg shadow-sky-600/30"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن داروی جدید</span>
              </Button>
            )}

            {activeTab === "brands" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddBrandOpen(true)}
                className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl gap-1.5 text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن برند جدید</span>
              </Button>
            )}

            {activeTab === "categories" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddCategoryOpen(true)}
                className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl gap-1.5 text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن دسته‌بندی جدید</span>
              </Button>
            )}

            {activeTab === "inventory" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddBatchOpen(true)}
                className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl gap-1.5 text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>ورود کالا / سری ساخت جدید</span>
              </Button>
            )}

            {activeTab === "coupons" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddCouponOpen(true)}
                className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl gap-1.5 text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                <span>ایجاد کد تخفیف</span>
              </Button>
            )}

            {activeTab === "cities" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddCityOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl gap-1.5 text-xs font-bold shadow-lg shadow-emerald-600/30"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن شهر جدید</span>
              </Button>
            )}

            {activeTab === "banners" && (
              <Button
                variant="primary"
                size="sm"
                onClick={handleOpenAddBanner}
                className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl gap-1.5 text-xs font-bold shadow-lg shadow-emerald-600/30 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن بنر تبلیغاتی جدید</span>
              </Button>
            )}
          </div>
        </header>

        {/* 3. Tab Body Views */}
        <div className="p-6 space-y-6">
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* 4 Hero KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 shadow-lg">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-slate-400 font-semibold">ارزش کل موجودی انبار</span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-white font-mono">
                    {formatToman(stats.totalInventoryValueToman)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    معادل: {formatRial(stats.totalInventoryValueToman)}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 shadow-lg">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-slate-400 font-semibold">کل اقلام در گردش</span>
                    <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                      <Boxes className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-white font-mono">
                    {stats.totalStockUnits.toLocaleString()} عدد
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    در {stats.totalProducts} عنوان داروی ثبت‌شده
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 shadow-lg">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-slate-400 font-semibold">نسخه‌های در انتظار بررسی</span>
                    <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                      <FileCheck2 className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-white font-mono">
                    {stats.pendingPrescriptions} نسخه
                  </div>
                  <button
                    onClick={() => setActiveTab("prescriptions")}
                    className="text-[11px] text-sky-400 hover:text-sky-300 font-bold mt-1 flex items-center gap-1"
                  >
                    ورود به کارتابل داروساز <ChevronRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 shadow-lg">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-slate-400 font-semibold">سری‌های ساخت FEFO</span>
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-white font-mono">
                    {inventoryBatches.length} سری فعال
                  </div>
                  <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                    ۱۰۰٪ استاندارد تاریخ انقضا و زنجیره سرد
                  </div>
                </div>
              </div>

              {/* Quick Actions Bar */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-sky-950 via-slate-900 to-slate-900 border border-sky-800/50 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-sky-400" />
                    دسترسی سریع مدیریت داروخانه
                  </h3>
                  <p className="text-xs text-slate-400">
                    ثبت آنی کالا با آپلود عکس در باکت ابری، تعریف دسته‌بندی و پایش نسخه‌ها
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Button
                    variant="primary"
                    onClick={() => setIsAddProductOpen(true)}
                    className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> افزودن دارو
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddBatchOpen(true)}
                    className="border-slate-700 bg-slate-800 text-slate-200 rounded-xl text-xs font-bold gap-1.5"
                  >
                    <Boxes className="w-4 h-4" /> ورود به انبار
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddBrandOpen(true)}
                    className="border-slate-700 bg-slate-800 text-slate-200 rounded-xl text-xs font-bold gap-1.5"
                  >
                    <Tag className="w-4 h-4" /> افزودن برند
                  </Button>
                </div>
              </div>

              {/* Recent Products Snapshot */}
              <div className="rounded-2xl bg-slate-800/80 border border-slate-700/80 overflow-hidden">
                <div className="p-4 border-b border-slate-700/80 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Package className="w-4 h-4 text-sky-400" />
                    آخرین داروهای ثبت‌شده در سیستم
                  </h3>
                  <button
                    onClick={() => setActiveTab("products")}
                    className="text-xs text-sky-400 hover:underline"
                  >
                    مشاهده کاتالوگ کامل ({products.length})
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-700/80">
                      <tr>
                        <th className="py-3 px-4">نام دارو</th>
                        <th className="py-3 px-4">برند</th>
                        <th className="py-3 px-4">دسته‌بندی</th>
                        <th className="py-3 px-4">قیمت فروش (تومان)</th>
                        <th className="py-3 px-4">موجودی</th>
                        <th className="py-3 px-4">نوع</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50 text-slate-300">
                      {products.slice(0, 5).map((p) => (
                        <tr key={p.id} className="hover:bg-slate-700/30">
                          <td className="py-3 px-4 font-bold text-white">{p.name}</td>
                          <td className="py-3 px-4 text-slate-400">{p.brand?.name || "عمومی"}</td>
                          <td className="py-3 px-4 text-slate-400">{p.category?.name}</td>
                          <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                            {formatToman(p.price)}
                          </td>
                          <td className="py-3 px-4 font-mono">
                            {p.inventory?.[0]?.quantity ?? "موجود"}
                          </td>
                          <td className="py-3 px-4">
                            {p.requiresPrescription ? (
                              <Badge variant="prescription" className="text-[10px]">
                                نیازمند نسخه
                              </Badge>
                            ) : (
                              <Badge variant="default" className="text-[10px]">
                                آزاد (OTC)
                              </Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS CATALOG */}
          {activeTab === "products" && (
            <div className="space-y-4">
              {/* Search & Filter Bar */}
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex flex-wrap items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Input
                    type="text"
                    placeholder="جستجوی نام دارو، کد SKU یا برند..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10 h-10 bg-slate-900 border-slate-700 text-xs text-white rounded-xl"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">تعداد کل:</span>
                  <span className="font-mono font-bold text-white">{products.length} قلم دارو</span>
                </div>
              </div>

              {/* Products Table */}
              <div className="rounded-2xl bg-slate-800/80 border border-slate-700/80 overflow-hidden shadow-lg">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-700">
                      <tr>
                        <th className="py-3.5 px-4">تصویر</th>
                        <th className="py-3.5 px-4">نام دارو و فرآورده</th>
                        <th className="py-3.5 px-4">کد SKU</th>
                        <th className="py-3.5 px-4">برند</th>
                        <th className="py-3.5 px-4">دسته‌بندی</th>
                        <th className="py-3.5 px-4">قیمت (تومان)</th>
                        <th className="py-3.5 px-4">موجودی</th>
                        <th className="py-3.5 px-4">سری / انقضا</th>
                        <th className="py-3.5 px-4">وضعیت</th>
                        <th className="py-3.5 px-4 text-center">عملیات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50 text-slate-300">
                      {products
                        .filter(
                          (p) =>
                            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.sku.toLowerCase().includes(searchQuery.toLowerCase())
                        )
                        .map((product) => {
                          const activeBatch = product.inventory?.[0];
                          const rawImg = product.images?.[0]?.imageUrl;
                          let image = rawImg || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200";
                          if (rawImg && rawImg.includes("pub-az-drug-store.r2.dev/")) {
                            const key = rawImg.split("pub-az-drug-store.r2.dev/")[1];
                            image = `/api/media/${key}`;
                          }

                          return (
                            <tr key={product.id} className="hover:bg-slate-700/30 transition-colors">
                              <td className="py-3 px-4">
                                <div className="w-12 h-12 rounded-xl bg-slate-900 overflow-hidden relative border border-slate-700">
                                  <Image
                                    src={image}
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                    unoptimized
                                  />
                                </div>
                              </td>
                              <td className="py-3 px-4 font-bold text-white max-w-xs">
                                <div className="truncate">{product.name}</div>
                              </td>
                              <td className="py-3 px-4 font-mono text-slate-400">{product.sku}</td>
                              <td className="py-3 px-4 text-slate-300">{product.brand?.name || "تخصصی"}</td>
                              <td className="py-3 px-4 text-slate-400">{product.category?.name}</td>
                              <td className="py-3 px-4 font-mono font-bold text-sky-400">
                                {formatToman(product.price)}
                              </td>
                              <td className="py-3 px-4 font-mono font-bold">
                                {activeBatch?.quantity ?? 0}
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                                <div>{activeBatch?.batchNumber || "-"}</div>
                                <div className="text-emerald-400">
                                  {activeBatch?.expiryDate
                                    ? new Date(activeBatch.expiryDate).toLocaleDateString("fa-IR")
                                    : "-"}
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                {product.requiresPrescription ? (
                                  <Badge variant="prescription" className="text-[10px]">
                                    نیازمند نسخه
                                  </Badge>
                                ) : (
                                  <Badge variant="default" className="text-[10px]">
                                    آزاد (OTC)
                                  </Badge>
                                )}
                              </td>
                              <td className="py-3 px-4 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => handleOpenEditProduct(product)}
                                    className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 hover:bg-sky-500 hover:text-white transition-colors cursor-pointer"
                                    title="ویرایش دارو"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(product.id, product.name)}
                                    className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                                    title="حذف دارو"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: BRANDS */}
          {activeTab === "brands" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {brands.map((brand) => (
                  <div
                    key={brand.id}
                    className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-base">
                          {brand.name.slice(0, 1)}
                        </div>
                        <span className="text-[10px] font-mono bg-slate-900 px-2 py-0.5 rounded-md text-slate-400">
                          {brand.productsCount} محصول
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mb-1">{brand.name}</h4>
                      <p className="text-[11px] text-slate-400 font-mono mb-2">{brand.slug}</p>
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                        {brand.description || "توضیحاتی برای این برند ثبت نشده است."}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-700/60 flex items-center justify-between">
                      <span className="text-[10px] text-emerald-400 font-semibold">برند تأیید شده</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditBrand(brand)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-slate-700/50 transition-colors cursor-pointer"
                          title="ویرایش برند"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBrand(brand.id, brand.name)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="حذف برند"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: CATEGORIES */}
          {activeTab === "categories" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] bg-sky-950 text-sky-300 border border-sky-800 px-2 py-0.5 rounded-md font-mono">
                          {cat.parent ? `زیردسته: ${cat.parent.name}` : "دسته‌بندی اصلی"}
                        </span>
                        <span className="text-xs font-mono text-slate-400 font-bold">
                          {cat.productsCount} کالا
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mb-1">{cat.name}</h4>
                      <p className="text-[11px] font-mono text-slate-400 mb-2">{cat.slug}</p>
                      {cat.description && (
                        <p className="text-xs text-slate-400 line-clamp-2">{cat.description}</p>
                      )}
                    </div>

                    <div className="pt-3 mt-3 border-t border-slate-700/60 flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEditCategory(cat)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-slate-700/50 transition-colors cursor-pointer"
                        title="ویرایش دسته‌بندی"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="حذف دسته‌بندی"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: INVENTORY & FEFO */}
          {activeTab === "inventory" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-800/50 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    سامانه پایش انقضا و اولویت مصرف دارویی (FEFO)
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    سری‌های ساخت بر اساس نزدیک‌ترین تاریخ انقضا جهت خروج و مصرف مرتب شده‌اند.
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAddBatchOpen(true)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold gap-1"
                >
                  <Plus className="w-4 h-4" /> ورود کالا به انبار
                </Button>
              </div>

              <div className="rounded-2xl bg-slate-800/80 border border-slate-700 overflow-hidden shadow-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-700">
                    <tr>
                      <th className="py-3.5 px-4">سری ساخت (Batch)</th>
                      <th className="py-3.5 px-4">نام دارو</th>
                      <th className="py-3.5 px-4">موجودی فعلی</th>
                      <th className="py-3.5 px-4">تاریخ انقضا</th>
                      <th className="py-3.5 px-4">موقعیت قفسه</th>
                      <th className="py-3.5 px-4">وضعیت ایمنی انقضا</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50 text-slate-300">
                    {inventoryBatches.map((batch) => {
                      const expDate = new Date(batch.expiryDate);
                      const monthsRemaining = (expDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30);

                      let badgeText = "استاندارد (بیش از ۲ سال)";
                      let badgeClass = "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";

                      if (monthsRemaining < 6) {
                        badgeText = "هشدار: کمتر از ۶ ماه!";
                        badgeClass = "bg-rose-500/20 text-rose-300 border-rose-500/30 animate-pulse";
                      } else if (monthsRemaining < 12) {
                        badgeText = "تحت پایش (کمتر از ۱ سال)";
                        badgeClass = "bg-amber-500/20 text-amber-300 border-amber-500/30";
                      }

                      return (
                        <tr key={batch.id} className="hover:bg-slate-700/30">
                          <td className="py-3.5 px-4 font-mono font-bold text-white">
                            {batch.batchNumber}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-sky-300">
                            {batch.product?.name}
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-white">
                            {batch.quantity} عدد
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-300">
                            {expDate.toLocaleDateString("fa-IR")}
                          </td>
                          <td className="py-3.5 px-4 text-slate-400">
                            {batch.warehouseLocation || "قفسه عمومی"}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold ${badgeClass}`}>
                              {badgeText}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: PHARMACIST PRESCRIPTIONS STATION */}
          {activeTab === "prescriptions" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-sky-400" />
                    کارتابل ارزیابی بالینی نسخه‌های ارسالی بیماران
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    نسخه‌های ثبت‌شده در فروشگاه از فضای امن ابری Cloudflare R2 واکشی و در انتظار تأیید شما هستند.
                  </p>
                </div>
                <Badge variant="secondary" className="border-sky-500 text-sky-300">
                  {prescriptions.length} نسخه کل
                </Badge>
              </div>

              {prescriptions.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-slate-800/50 border border-slate-700/60">
                  <FileCheck2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-400">نسخه جدیدی در صف بررسی وجود ندارد.</p>
                  <p className="text-xs text-slate-500 mt-1">
                    بیماران می‌توانند از صفحه اصلی فروشگاه (Port 3000) نسخه خود را ارسال نمایند.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {prescriptions.map((rx) => (
                    <div
                      key={rx.id}
                      className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                              rx.status === "PENDING"
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse"
                                : rx.status === "APPROVED"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            }`}
                          >
                            {rx.status === "PENDING" && "در انتظار بررسی"}
                            {rx.status === "APPROVED" && "تأیید داروساز"}
                            {rx.status === "REJECTED" && "رد شده"}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {new Date(rx.createdAt).toLocaleDateString("fa-IR")}
                          </span>
                        </div>

                        <div className="w-full h-44 rounded-xl bg-slate-900 overflow-hidden mb-3 border border-slate-700 relative">
                          <Image
                            src={rx.imageUrl}
                            alt="تصویر نسخه"
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>

                        <div className="space-y-1 text-xs">
                          <p className="text-white font-bold">
                            بیمار: {rx.user?.firstName || "کاربر مهمان"} {rx.user?.lastName || ""}
                          </p>
                          <p className="text-slate-400 font-mono">تماس: {rx.user?.phone || "۰۹۱۲۳۴۵۶۷۸۹"}</p>
                        </div>
                      </div>

                      <div className="pt-3 mt-3 border-t border-slate-700/60 flex items-center gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setSelectedRx(rx);
                            setRxNotes(rx.reviewNotes || "");
                          }}
                          className="w-full bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold"
                        >
                          بررسی بالینی نسخه
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 7: ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-sky-400" />
                    مدیریت سفارش‌ها و ثبت فاکتور
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    سفارش‌های ثبت‌شده توسط مشتریان از سراسر کشور با مبالغ تومان و ریال
                  </p>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-slate-800/50 border border-slate-700/60">
                  <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-400">هنوز سفارشی ثبت نشده است.</p>
                  <p className="text-xs text-slate-500 mt-1">
                    با افزودن کالا به سبد خرید در فروشگاه مشتریان، سفارش‌ها در این جدول نمایش داده می‌شوند.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-800/80 border border-slate-700 overflow-hidden shadow-lg overflow-x-auto">
                  <table className="w-full text-right text-xs min-w-[850px]">
                    <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-700">
                      <tr>
                        <th className="py-3.5 px-4">کد سفارش</th>
                        <th className="py-3.5 px-4">مشتری و تماس</th>
                        <th className="py-3.5 px-4">آدرس تحویل</th>
                        <th className="py-3.5 px-4">مبلغ کل (تومان)</th>
                        <th className="py-3.5 px-4">فیش واریزی</th>
                        <th className="py-3.5 px-4">وضعیت سفارش</th>
                        <th className="py-3.5 px-4">تاریخ ثبت</th>
                        <th className="py-3.5 px-4 text-center">اقدامات داروخانه</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50 text-slate-300">
                      {orders.map((ord) => {
                        const customerDisplayName =
                          ord.customerName ||
                          (ord.user ? `${ord.user.firstName} ${ord.user.lastName}` : "مشتری آنلاین");
                        const customerPhone = ord.customerPhone || ord.user?.phone || "-";
                        const customerAddress = ord.deliveryAddress || "ثبت‌نشده (تحویل حضوری یا هماهنگی تلفنی)";
                        return (
                          <tr key={ord.id} className="hover:bg-slate-700/30 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-sky-400">
                              #{ord.orderNumber}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-white text-xs">{customerDisplayName}</p>
                              <p className="font-mono text-slate-400 text-[11px] mt-0.5" dir="ltr">
                                {customerPhone}
                              </p>
                              {ord.customerEmail && (
                                <p className="font-mono text-slate-500 text-[10px] truncate max-w-[150px]">
                                  {ord.customerEmail}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 max-w-[200px]">
                              <p className="text-slate-300 text-[11px] truncate" title={customerAddress}>
                                {customerAddress}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                              {formatToman(ord.total)}
                            </td>
                            <td className="py-3.5 px-4">
                              {ord.receiptUrl ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedReceipt(ord)}
                                  className="inline-flex items-center gap-2 px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold transition-all shadow-xs cursor-pointer group"
                                >
                                  <div className="w-8 h-8 rounded-lg overflow-hidden relative shrink-0 border border-emerald-500/40 bg-slate-950">
                                    <Image
                                      src={getSafeMediaUrl(ord.receiptUrl)}
                                      alt="فیش"
                                      fill
                                      className="object-cover group-hover:scale-110 transition-transform"
                                      unoptimized
                                    />
                                  </div>
                                  <div className="flex flex-col text-right">
                                    <span>مشاهده فیش</span>
                                    <span className="text-[9px] text-emerald-400 font-normal">کلیک بزرگ‌نمایی</span>
                                  </div>
                                  <Eye className="w-3.5 h-3.5 text-emerald-400 mr-1 shrink-0" />
                                </button>
                              ) : (
                                <span className="text-[10px] text-slate-500 px-2 py-0.5 rounded bg-slate-800">
                                  بدون فیش
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-col gap-1">
                                <span
                                  className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold text-center ${
                                    ord.status === "CONFIRMED" || ord.status === "DELIVERED"
                                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                      : ord.status === "PROCESSING"
                                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                      : "bg-sky-500/20 text-sky-300 border border-sky-500/30"
                                  }`}
                                >
                                  {ord.status === "PENDING"
                                    ? "در انتظار تأیید"
                                    : ord.status === "CONFIRMED"
                                    ? "تأیید فاکتور"
                                    : ord.status === "PROCESSING"
                                    ? "آماده‌سازی دارو"
                                    : ord.status === "SHIPPED"
                                    ? "تحویل به پست/پیک"
                                    : ord.status}
                                </span>
                                <span className="text-[9px] text-slate-400 text-center">
                                  {ord.paymentStatus === "PAID" ? "پرداخت تأیید شد" : "کارت به کارت"}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                              {new Date(ord.createdAt).toLocaleDateString("fa-IR")}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-center gap-1.5">
                                {ord.status === "PENDING" && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleUpdateOrderStatus(ord.id, "CONFIRMED", "PAID")}
                                    className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg px-2.5 py-1 text-[11px] h-7 font-bold shadow-xs"
                                  >
                                    تأیید فیش و فاکتور
                                  </Button>
                                )}
                                {ord.status === "CONFIRMED" && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleUpdateOrderStatus(ord.id, "PROCESSING")}
                                    className="bg-amber-600 hover:bg-amber-500 text-white rounded-lg px-2.5 py-1 text-[11px] h-7 font-bold shadow-xs"
                                  >
                                    ارسال به انبارداری
                                  </Button>
                                )}
                                {ord.status === "PROCESSING" && (
                                  <Button
                                    size="sm"
                                    onClick={() => handleUpdateOrderStatus(ord.id, "SHIPPED")}
                                    className="bg-sky-600 hover:bg-sky-500 text-white rounded-lg px-2.5 py-1 text-[11px] h-7 font-bold shadow-xs"
                                  >
                                    تحویل به پست
                                  </Button>
                                )}
                                {ord.status === "SHIPPED" && (
                                  <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    تکمیل شد
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: BULK SHIPPING LABELS & BARCODE PRINTING */}
          {activeTab === "shipping-labels" && (
            <ShippingLabelManager orders={orders} onRefreshOrders={fetchData} />
          )}

          {/* TAB: BANNERS & PROMOTIONAL ADS */}
          {activeTab === "banners" && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">تعداد کل بنرها و اسلایدرها</p>
                      <h4 className="text-lg font-bold text-white font-mono">{banners.length} بنر</h4>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">بنرهای فعال در صفحه اصلی</p>
                      <h4 className="text-lg font-bold text-emerald-400 font-mono">
                        {banners.filter((b) => b.isActive).length} بنر فعال
                      </h4>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">جابجایی خودکار اسلایدها</p>
                      <h4 className="text-sm font-bold text-purple-300">هر ۵ ثانیه + دکمه‌های کنترل</h4>
                    </div>
                  </div>
                </div>
              </div>

              {/* Banners Table & Cards */}
              <div className="rounded-2xl bg-slate-800/80 border border-slate-700/80 overflow-hidden shadow-lg">
                <div className="p-4 border-b border-slate-700/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-sky-400" />
                    <h3 className="text-sm font-bold text-white">لیست بنرهای تبلیغاتی و اسلایدر صفحه اصلی</h3>
                  </div>
                  <Button
                    size="sm"
                    onClick={handleOpenAddBanner}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن بنر تبلیغاتی جدید</span>
                  </Button>
                </div>

                {banners.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 text-xs">
                    هنوز بنر تبلیغاتی ثبت نشده است. روی دکمه «افزودن بنر تبلیغاتی جدید» کلیک کنید.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs min-w-[750px]">
                      <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-700">
                        <tr>
                          <th className="py-3.5 px-4">تصویر تبلیغ</th>
                          <th className="py-3.5 px-4">عنوان و متن بنر</th>
                          <th className="py-3.5 px-4">بج و نشان</th>
                          <th className="py-3.5 px-4">دکمه و لینک</th>
                          <th className="py-3.5 px-4 text-center">اولویت</th>
                          <th className="py-3.5 px-4 text-center">وضعیت در سایت</th>
                          <th className="py-3.5 px-4 text-center">عملیات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700/50 text-slate-300">
                        {banners.map((b) => {
                          const bannerImg = b.imageUrl || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200";
                          return (
                            <tr key={b.id} className="hover:bg-slate-700/30 transition-colors">
                              <td className="py-3 px-4">
                                <div className="w-16 h-12 rounded-xl bg-slate-900 overflow-hidden relative border border-slate-700">
                                  <Image
                                    src={bannerImg}
                                    alt={b.title}
                                    fill
                                    className="object-cover"
                                    unoptimized
                                  />
                                </div>
                              </td>
                              <td className="py-3 px-4 max-w-xs">
                                <div className="font-bold text-white text-xs">{b.title}</div>
                                {b.subtitle && (
                                  <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{b.subtitle}</div>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                  {b.badge || "ویژه این ماه"}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-bold text-slate-200">{b.buttonText}</div>
                                <div className="text-[10px] text-sky-400 font-mono mt-0.5 truncate max-w-[150px]">
                                  {b.buttonLink}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-center font-mono font-bold text-slate-300">
                                {b.sortOrder ?? 0}
                              </td>
                              <td className="py-3 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleToggleBanner(b)}
                                  className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-all ${
                                    b.isActive
                                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30"
                                      : "bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30"
                                  }`}
                                >
                                  {b.isActive ? "فعال در اسلایدر" : "غیرفعال"}
                                </button>
                              </td>
                              <td className="py-3 px-4 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => handleOpenEditBanner(b)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-slate-700/50 transition-colors cursor-pointer"
                                    title="ویرایش بنر تبلیغاتی"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteBanner(b.id, b.title)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                    title="حذف بنر"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: BANK ACCOUNT MANAGEMENT */}
          {activeTab === "bank" && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-sky-400" />
                    تنظیمات حساب بانکی و کارت به کارت
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    شماره کارت، شماره شبا و نام صاحب حساب را در این بخش تعیین کنید. تمامی خریداران این مشخصات را در مرحله پرداخت سبد خرید مشاهده می‌کنند.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    متصل به درگاه کارت به کارت
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Visual Card Preview */}
                <div className="lg:col-span-5 space-y-4">
                  <h4 className="text-xs font-bold text-slate-300">پیش‌نمایش زنده کارت بانکی (در سبد خرید مشتری):</h4>
                  
                  <div className="relative overflow-hidden rounded-3xl p-6 shadow-2xl border border-sky-500/30 text-white transition-all bg-gradient-to-br from-sky-800 via-indigo-900 to-slate-900">
                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-56 h-56 rounded-full bg-sky-400/10 blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-56 h-56 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

                    <div className="flex items-center justify-between mb-8 relative z-10">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-6 h-6 text-sky-300" />
                        <span className="font-extrabold text-sm tracking-wide text-sky-200">
                          {bankName || "بانک تجارت"}
                        </span>
                      </div>
                      <span className="text-[10px] px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white font-mono font-bold">
                        شبکه شتاب بانکی
                      </span>
                    </div>

                    {/* Chip Simulation */}
                    <div className="w-12 h-9 rounded-lg bg-gradient-to-tr from-amber-300 to-amber-500 border border-amber-200/50 shadow-inner mb-6 relative overflow-hidden flex items-center justify-center">
                      <div className="w-full h-[1px] bg-amber-700/40 absolute" />
                      <div className="h-full w-[1px] bg-amber-700/40 absolute" />
                    </div>

                    {/* Card Number */}
                    <div className="mb-6 relative z-10">
                      <p className="text-[10px] text-sky-200/70 mb-1">شماره کارت ۱۶ رقمی:</p>
                      <p className="text-lg md:text-xl font-mono font-black tracking-widest text-white drop-shadow-sm" dir="ltr">
                        {cardNumber
                          ? cardNumber.replace(/\D/g, "").replace(/(\d{4})/g, "$1 ").trim()
                          : "۵۸۵۹ - ۸۳۱۸ - ۴۰۸۹ - ۵۵۷۶"}
                      </p>
                    </div>

                    {/* Card Footer */}
                    <div className="flex items-end justify-between pt-4 border-t border-white/10 relative z-10">
                      <div>
                        <p className="text-[10px] text-sky-200/70">صاحب حساب:</p>
                        <p className="text-sm font-bold text-white mt-0.5">{accountHolder || "علی طالع زاده"}</p>
                      </div>
                      <div className="text-left font-mono text-[10px] text-sky-200">
                        AZ DRUG STORE
                      </div>
                    </div>
                  </div>

                  {/* Sheba Box */}
                  <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
                    <p className="text-[11px] text-slate-400 font-bold">شماره شبا (IBAN) متصل:</p>
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-between">
                      <span className="font-mono text-xs text-sky-300 font-bold tracking-wider" dir="ltr">
                        {iban || "IR680180000000279011133614"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Edit Form */}
                <div className="lg:col-span-7">
                  <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700 shadow-xl space-y-5">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-700">
                      <Sparkles className="w-4 h-4 text-sky-400" />
                      ویرایش و تغییر اطلاعات حساب بانکی
                    </h4>

                    <form onSubmit={handleSaveBankAccount} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1.5">
                            نام بانک:
                          </label>
                          <Input
                            type="text"
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                            placeholder="مثال: بانک تجارت"
                            className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 rounded-xl"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1.5">
                            نام صاحب حساب:
                          </label>
                          <Input
                            type="text"
                            value={accountHolder}
                            onChange={(e) => setAccountHolder(e.target.value)}
                            placeholder="مثال: علی طالع زاده"
                            className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 rounded-xl"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          شماره کارت ۱۶ رقمی (بدون خط فاصله):
                        </label>
                        <Input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="5859831840895576"
                          maxLength={19}
                          className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 rounded-xl font-mono text-sm tracking-wider"
                          dir="ltr"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          شماره شبا (IBAN):
                        </label>
                        <Input
                          type="text"
                          value={iban}
                          onChange={(e) => setIban(e.target.value)}
                          placeholder="IR680180000000279011133614"
                          className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 rounded-xl font-mono text-sm tracking-wider"
                          dir="ltr"
                        />
                      </div>

                      <div className="pt-3">
                        <Button
                          type="submit"
                          disabled={isBankSaving}
                          className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl py-3 shadow-lg shadow-sky-600/30 transition-all flex items-center justify-center gap-2"
                        >
                          {isBankSaving ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              در حال ذخیره در دیتابیس...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              ذخیره و اعمال در کل سایت و سبد خرید
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: USERS */}
          {activeTab === "users" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-800/80 border border-slate-700 overflow-hidden shadow-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-700">
                    <tr>
                      <th className="py-3.5 px-4">نام و نام خانوادگی</th>
                      <th className="py-3.5 px-4">ایمیل</th>
                      <th className="py-3.5 px-4">شماره تماس</th>
                      <th className="py-3.5 px-4">نقش سیستمی</th>
                      <th className="py-3.5 px-4">وضعیت حساب</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50 text-slate-300">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-700/30">
                        <td className="py-3.5 px-4 font-bold text-white">
                          {u.firstName} {u.lastName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-400">{u.email}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-300">{u.phone || "-"}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                              u.role === "ADMIN"
                                ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                : u.role === "PHARMACIST"
                                ? "bg-sky-500/20 text-sky-300 border border-sky-500/30"
                                : u.role === "INVENTORY_MANAGER"
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                : "bg-slate-700 text-slate-300"
                            }`}
                          >
                            {u.role === "ADMIN" && "مدیر کل"}
                            {u.role === "PHARMACIST" && "دکتر داروساز"}
                            {u.role === "INVENTORY_MANAGER" && "مسئول انبار"}
                            {u.role === "CUSTOMER" && "مشتری"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            فعال
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 9: COUPONS */}
          {activeTab === "coupons" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {coupons.map((cpn) => (
                  <div
                    key={cpn.id}
                    className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-mono font-black text-amber-400 tracking-wider">
                          {cpn.code}
                        </span>
                        <span className="text-xs bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full font-bold">
                          {cpn.discountPercent}٪ تخفیف
                        </span>
                      </div>
                      <div className="space-y-1 text-xs text-slate-400">
                        <p>سقف تخفیف: {formatToman(cpn.maxDiscount || 0)}</p>
                        <p>حداقل سفارش: {formatToman(cpn.minOrderAmount || 0)}</p>
                        <p className="text-[11px] font-mono">
                          اعتبار تا: {new Date(cpn.validUntil).toLocaleDateString("fa-IR")}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 10: CLOUDFLARE R2 */}
          {activeTab === "r2" && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Cloud className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      اتصال فعال به Cloudflare R2 Object Storage
                    </h3>
                    <p className="text-xs text-slate-400">
                      کلیه تصاویر داروها و فایل‌های نسخه در باکت امن ذخیره و با CDN توزیع می‌گردند.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-700/80 text-xs">
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <span className="text-slate-400">نام باکت اختصاصی:</span>
                    <p className="text-sm font-mono font-bold text-white">az-drug-store</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <span className="text-slate-400">Account ID:</span>
                    <p className="text-sm font-mono font-bold text-white truncate">
                      ••••••••••••••••••••••••••••••••
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <span className="text-slate-400">S3 API Endpoint:</span>
                    <p className="text-xs font-mono font-bold text-emerald-400 truncate">
                      https://[account-id].r2.cloudflarestorage.com
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <span className="text-slate-400">وضعیت اتصال:</span>
                    <p className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      متصل و آماده دریافت فایل (Verified)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 11: DELIVERY CITIES MANAGEMENT */}
          {activeTab === "cities" && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">تعداد شهرهای ثبت‌شده</p>
                      <h4 className="text-lg font-bold text-white font-mono">{cities.length} شهر</h4>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">شهرهای فعال برای ارسال</p>
                      <h4 className="text-lg font-bold text-emerald-400 font-mono">
                        {cities.filter((c) => c.isActive).length} شهر
                      </h4>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">پوشش فعلی تحویل</p>
                      <h4 className="text-sm font-bold text-purple-300">تهران (اکسپرس فوری)</h4>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cities Table */}
              <div className="rounded-2xl bg-slate-800/80 border border-slate-700/80 overflow-hidden shadow-lg">
                <div className="p-4 border-b border-slate-700/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-sky-400" />
                    <h3 className="text-sm font-bold text-white">لیست شهرهای تحت پوشش ارسال دارو</h3>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setIsAddCityOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن شهر جدید</span>
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-700">
                      <tr>
                        <th className="py-3.5 px-4">نام شهر</th>
                        <th className="py-3.5 px-4">استان</th>
                        <th className="py-3.5 px-4">هزینه ارسال (تومان)</th>
                        <th className="py-3.5 px-4">زمان تحویل</th>
                        <th className="py-3.5 px-4 text-center">وضعیت سرویس‌دهی</th>
                        <th className="py-3.5 px-4 text-center">عملیات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50 text-slate-300">
                      {cities.map((city) => (
                        <tr key={city.id} className="hover:bg-slate-700/30 transition-colors">
                          <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-sky-400" />
                            <span>{city.name}</span>
                          </td>
                          <td className="py-3 px-4 text-slate-300">{city.province}</td>
                          <td className="py-3 px-4 font-mono font-bold text-sky-400">
                            {formatToman(city.deliveryFee)}
                          </td>
                          <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">
                            {city.estimatedHours}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleToggleCity(city)}
                              className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-all ${
                                city.isActive
                                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30"
                                  : "bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30"
                              }`}
                            >
                              {city.isActive ? "فعال برای سفارش" : "غیرفعال"}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleOpenEditCity(city)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-slate-700/50 transition-colors cursor-pointer"
                                title="ویرایش شهر"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCity(city.id, city.name)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                title="حذف شهر"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ================= MODAL: ADD PRODUCT ================= */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-6 my-8 text-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-sky-400" />
                <h3 className="text-base font-bold text-white">
                  {editingProduct ? `ویرایش مشخصات دارو: ${editingProduct.name}` : "ثبت داروی جدید در کاتالوگ و انبار"}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsAddProductOpen(false);
                  setEditingProduct(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">نام دارو یا مکمل *</label>
                  <Input
                    type="text"
                    placeholder="مثال: کپسول زینک پلاس ب کمپلکس"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">کد SKU محصول</label>
                  <Input
                    type="text"
                    placeholder="مثال: AZ-ZNC-50"
                    value={pSku}
                    onChange={(e) => setPSku(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">دسته‌بندی *</label>
                  <select
                    value={pCategoryId}
                    onChange={(e) => setPCategoryId(e.target.value)}
                    required
                    className="w-full h-10 bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">برند تولیدکننده</label>
                  <select
                    value={pBrandId}
                    onChange={(e) => setPBrandId(e.target.value)}
                    className="w-full h-10 bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3"
                  >
                    <option value="none" className="bg-slate-900 text-white">بدون برند / عمومی</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id} className="bg-slate-900 text-white">
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">قیمت فروش (تومان) *</label>
                  <Input
                    type="number"
                    placeholder="مثال: 350000"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">قیمت خرید (تومان)</label>
                  <Input
                    type="number"
                    placeholder="مثال: 270000"
                    value={pCostPrice}
                    onChange={(e) => setPCostPrice(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300 font-bold block">درصد تخفیف (%)</label>
                    {pDiscountPercent && Number(pDiscountPercent) > 0 && pPrice && (
                      <span className="text-[10px] text-emerald-400 font-mono font-bold">
                        {Math.round(Number(pPrice) * (1 - Number(pDiscountPercent) / 100)).toLocaleString("fa-IR")} ت
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="مثال: 15 (درصدی)"
                      value={pDiscountPercent}
                      onChange={(e) => setPDiscountPercent(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono pr-3 pl-8"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">%</span>
                  </div>
                  {pDiscountPercent && Number(pDiscountPercent) > 0 && pPrice && (
                    <p className="text-[10px] text-slate-400 mt-1">
                      قیمت نهایی با {pDiscountPercent}% تخفیف: <span className="text-emerald-400 font-bold font-mono">{Math.round(Number(pPrice) * (1 - Number(pDiscountPercent) / 100)).toLocaleString("fa-IR")} تومان</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Rx Checkbox */}
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 flex items-center gap-3">
                <input
                  type="checkbox"
                  id="rx-checkbox"
                  checked={pRequiresRx}
                  onChange={(e) => setPRequiresRx(e.target.checked)}
                  className="w-4 h-4 rounded text-sky-600 bg-slate-700 border-slate-600"
                />
                <label htmlFor="rx-checkbox" className="text-slate-200 font-bold cursor-pointer">
                  این دارو نیازمند نسخه معتبر پزشک است (فروش فقط با تأیید داروساز)
                </label>
              </div>

              {/* Initial FEFO Batch Info */}
              <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700 space-y-3">
                <h4 className="font-bold text-sky-400 flex items-center gap-1.5">
                  <Boxes className="w-4 h-4" /> اطلاعات انبارداری و سری ساخت اولیه (FEFO)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">سری ساخت (Batch)</label>
                    <Input
                      type="text"
                      value={pBatchNumber}
                      onChange={(e) => setPBatchNumber(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-9 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">تعداد موجودی</label>
                    <Input
                      type="number"
                      value={pQuantity}
                      onChange={(e) => setPQuantity(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-9 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">تاریخ انقضا</label>
                    <Input
                      type="date"
                      value={pExpiryDate}
                      onChange={(e) => setPExpiryDate(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-9 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">موقعیت قفسه</label>
                    <Input
                      type="text"
                      value={pLocation}
                      onChange={(e) => setPLocation(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-9"
                    />
                  </div>
                </div>
              </div>

              {/* Image Upload with Cloudflare R2 */}
              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  تصویر دارو (آپلود مستقیم در Cloudflare R2)
                </label>
                <div className="border border-dashed border-slate-700 hover:border-sky-500 rounded-xl p-4 text-center cursor-pointer relative bg-slate-800/40">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setPImageFile(e.target.files[0]);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <UploadCloud className="w-6 h-6 text-sky-400 mx-auto mb-1" />
                  <p className="text-slate-300 font-semibold">
                    {pImageFile ? pImageFile.name : "برای انتخاب عکس کلیک کنید یا فایل را بکشید"}
                  </p>
                  <p className="text-[10px] text-slate-500">ذخیره در باکت az-drug-store</p>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">توضیحات و مشخصات دارو</label>
                <textarea
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  placeholder="موارد مصرف، ترکیبات و ویژگی‌های محصول..."
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 text-xs rounded-xl p-3"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddProductOpen(false);
                    setEditingProduct(null);
                  }}
                  className="border-slate-700 text-slate-300 rounded-xl"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-bold px-6"
                >
                  {isSubmitting ? "در حال ذخیره..." : editingProduct ? "ذخیره تغییرات دارو" : "ثبت داروی جدید"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD BRAND ================= */}
      {isAddBrandOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-sky-400" />
                {editingBrand ? `ویرایش برند: ${editingBrand.name}` : "افزودن برند دارویی جدید"}
              </h3>
              <button
                onClick={() => {
                  setIsAddBrandOpen(false);
                  setEditingBrand(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBrand} className="space-y-3">
              <div>
                <label className="text-slate-300 font-bold block mb-1">نام برند (فارسی و انگلیسی) *</label>
                <Input
                  type="text"
                  placeholder="مثال: یوروویتال (Eurho Vital)"
                  value={bName}
                  onChange={(e) => setBName(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                />
              </div>
              <div>
                <label className="text-slate-300 font-bold block mb-1">اسلاگ (Slug)</label>
                <Input
                  type="text"
                  placeholder="مثال: eurho-vital"
                  value={bSlug}
                  onChange={(e) => setBSlug(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 font-bold block mb-1">کشور مبدأ / توضیحات برند</label>
                <textarea
                  value={bDesc}
                  onChange={(e) => setBDesc(e.target.value)}
                  placeholder="برند تخصصی مکمل‌های دارویی آلمان..."
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 text-xs rounded-xl p-3"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddBrandOpen(false);
                    setEditingBrand(null);
                  }}
                  className="border-slate-700 text-slate-300 rounded-xl"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-bold"
                >
                  {isSubmitting ? "در حال ثبت..." : editingBrand ? "ذخیره تغییرات برند" : "ثبت برند"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD CATEGORY ================= */}
      {isAddCategoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FolderTree className="w-4 h-4 text-sky-400" />
                {editingCategory ? `ویرایش دسته‌بندی: ${editingCategory.name}` : "ایجاد دسته‌بندی جدید"}
              </h3>
              <button
                onClick={() => {
                  setIsAddCategoryOpen(false);
                  setEditingCategory(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-3">
              <div>
                <label className="text-slate-300 font-bold block mb-1">نام دسته‌بندی *</label>
                <Input
                  type="text"
                  placeholder="مثال: مکمل‌های قلب و عروق"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                />
              </div>
              <div>
                <label className="text-slate-300 font-bold block mb-1">اسلاگ (Slug)</label>
                <Input
                  type="text"
                  placeholder="مثال: cardio-supplements"
                  value={cSlug}
                  onChange={(e) => setCSlug(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 font-bold block mb-1">دسته‌بندی والد</label>
                <select
                  value={cParentId}
                  onChange={(e) => setCParentId(e.target.value)}
                  className="w-full h-10 bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3"
                >
                  <option value="root" className="bg-slate-900 text-white">-- دسته‌بندی اصلی (ریشه) --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddCategoryOpen(false);
                    setEditingCategory(null);
                  }}
                  className="border-slate-700 text-slate-300 rounded-xl"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className="bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-bold"
                >
                  {isSubmitting ? "در حال ثبت..." : editingCategory ? "ذخیره تغییرات دسته‌بندی" : "ثبت دسته‌بندی"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD BATCH ================= */}
      {isAddBatchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Boxes className="w-4 h-4 text-emerald-400" />
                ورود کالا به انبار / ثبت سری ساخت (FEFO)
              </h3>
              <button onClick={() => setIsAddBatchOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-3">
              <div>
                <label className="text-slate-300 font-bold block mb-1">انتخاب دارو *</label>
                <select
                  value={bthProductId}
                  onChange={(e) => setBthProductId(e.target.value)}
                  required
                  className="w-full h-10 bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3"
                >
                  <option value="">-- لطفاً یک دارو انتخاب کنید --</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">شماره سری ساخت (Batch) *</label>
                  <Input
                    type="text"
                    placeholder="مثال: BTH-2026-F5"
                    value={bthNumber}
                    onChange={(e) => setBthNumber(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">تعداد ورودی *</label>
                  <Input
                    type="number"
                    placeholder="مثال: 100"
                    value={bthQty}
                    onChange={(e) => setBthQty(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">تاریخ انقضا *</label>
                  <Input
                    type="date"
                    value={bthExpiry}
                    onChange={(e) => setBthExpiry(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">موقعیت قفسه</label>
                  <Input
                    type="text"
                    value={bthLocation}
                    onChange={(e) => setBthLocation(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddBatchOpen(false)}
                  className="border-slate-700 text-slate-300 rounded-xl"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold"
                >
                  {isSubmitting ? "در حال ثبت..." : "ورود کالا به انبار"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD COUPON ================= */}
      {isAddCouponOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Ticket className="w-4 h-4 text-amber-400" />
                ایجاد کد تخفیف جدید
              </h3>
              <button onClick={() => setIsAddCouponOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-3">
              <div>
                <label className="text-slate-300 font-bold block mb-1">کد تخفیف (لاتین) *</label>
                <Input
                  type="text"
                  placeholder="مثال: AZHEALTH20"
                  value={cpnCode}
                  onChange={(e) => setCpnCode(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono uppercase"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">درصد تخفیف *</label>
                  <Input
                    type="number"
                    placeholder="مثال: 15"
                    value={cpnPercent}
                    onChange={(e) => setCpnPercent(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">سقف تخفیف (تومان)</label>
                  <Input
                    type="number"
                    placeholder="مثال: 100000"
                    value={cpnMax}
                    onChange={(e) => setCpnMax(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">حداقل خرید (تومان)</label>
                  <Input
                    type="number"
                    placeholder="مثال: 300000"
                    value={cpnMin}
                    onChange={(e) => setCpnMin(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">تاریخ انقضا</label>
                  <Input
                    type="date"
                    value={cpnExpiry}
                    onChange={(e) => setCpnExpiry(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddCouponOpen(false)}
                  className="border-slate-700 text-slate-300 rounded-xl"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className="bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold"
                >
                  {isSubmitting ? "در حال ثبت..." : "ثبت کد تخفیف"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: PRESCRIPTION REVIEW ================= */}
      {selectedRx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-sky-400" />
                بررسی بالینی نسخه بیمار (کارتابل داروساز)
              </h3>
              <button onClick={() => setSelectedRx(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full h-64 rounded-2xl bg-slate-950 overflow-hidden relative border border-slate-800">
              <Image
                src={selectedRx.imageUrl}
                alt="نسخه بیمار"
                fill
                className="object-contain"
                unoptimized
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 space-y-1">
              <p className="text-white font-bold">
                نام بیمار: {selectedRx.user?.firstName || "کاربر مهمان"} {selectedRx.user?.lastName || ""}
              </p>
              <p className="text-slate-400 font-mono">شماره تماس: {selectedRx.user?.phone || "۰۹۱۲۳۴۵۶۷۸۹"}</p>
            </div>

            <div>
              <label className="text-slate-300 font-bold block mb-1">
                یادداشت بالینی یا دستورات دکتر داروساز برای بیمار:
              </label>
              <textarea
                value={rxNotes}
                onChange={(e) => setRxNotes(e.target.value)}
                placeholder="توضیحات در مورد دوز مصرفی، تداخلات احتمالی یا علت عدم تأیید اقلام..."
                rows={3}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl p-3"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <Button
                variant="outline"
                onClick={() => setSelectedRx(null)}
                className="border-slate-700 text-slate-300 rounded-xl"
              >
                بستن
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => handleUpdateRxStatus("REJECTED")}
                  disabled={isSubmitting}
                  className="bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold gap-1 text-xs"
                >
                  <XCircle className="w-4 h-4" /> رد نسخه
                </Button>
                <Button
                  onClick={() => handleUpdateRxStatus("APPROVED")}
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold gap-1 text-xs"
                >
                  <CheckCircle2 className="w-4 h-4" /> تأیید نسخه و صدور فاکتور
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: PAYMENT RECEIPT INSPECTION ================= */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-sky-400" />
                بررسی فیش واریزی کارت به کارت (سفارش #{selectedReceipt.orderNumber})
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt Image */}
            <div className="w-full h-80 rounded-2xl bg-slate-950 overflow-hidden relative border border-slate-800 flex items-center justify-center">
              {selectedReceipt.receiptUrl ? (
                <Image
                  src={getSafeMediaUrl(selectedReceipt.receiptUrl)}
                  alt="فیش واریزی"
                  fill
                  className="object-contain"
                  unoptimized
                />
              ) : (
                <p className="text-slate-500">تصویر فیش یافت نشد</p>
              )}
            </div>

            {/* Order & Customer Summary */}
            <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">نام مشتری:</span>
                <span className="text-white font-bold">
                  {selectedReceipt.customerName ||
                    (selectedReceipt.user
                      ? `${selectedReceipt.user.firstName} ${selectedReceipt.user.lastName}`
                      : "مشتری")}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">شماره تماس:</span>
                <span className="text-white font-mono" dir="ltr">
                  {selectedReceipt.customerPhone || selectedReceipt.user?.phone || "-"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">آدرس تحویل:</span>
                <span className="text-slate-300">
                  {selectedReceipt.deliveryAddress || "ثبت‌نشده"}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-700/60">
                <span className="text-slate-400">مبلغ سفارش:</span>
                <span className="text-emerald-400 font-mono font-bold text-sm">
                  {formatToman(selectedReceipt.total)} تومان
                </span>
              </div>
              {selectedReceipt.receiptUrl && (
                <div className="pt-2 text-left">
                  <a
                    href={getSafeMediaUrl(selectedReceipt.receiptUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 text-[11px] text-emerald-400 border border-emerald-500/30 hover:bg-slate-700 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    مشاهده تصویر فیش با سایز اصلی در فضای ابری
                  </a>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <Button
                variant="outline"
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="border-slate-700 text-slate-300 rounded-xl"
              >
                بستن
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    handleUpdateOrderStatus(selectedReceipt.id, "CONFIRMED", "PAID");
                    setSelectedReceipt(null);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold gap-1 text-xs"
                >
                  <Check className="w-4 h-4" />
                  تأیید فیش و صدور فاکتور نهایی
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD CITY ================= */}
      {isAddCityOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">
                  {editingCity ? `ویرایش شهر و زمان تحویل: ${editingCity.name}` : "افزودن موقعیت / شهر جدید تحویل"}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsAddCityOpen(false);
                  setEditingCity(null);
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCity} className="space-y-4">
              <div>
                <label className="text-slate-300 font-bold block mb-1">نام شهر *</label>
                <Input
                  type="text"
                  placeholder="مثال: کرج، مشهد، اصفهان..."
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">استان</label>
                <Input
                  type="text"
                  placeholder="مثال: البرز، خراسان رضوی..."
                  value={cityProvince}
                  onChange={(e) => setCityProvince(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">هزینه ارسال (تومان)</label>
                <Input
                  type="number"
                  placeholder="مثال: 45000"
                  value={cityFee}
                  onChange={(e) => setCityFee(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">مدت زمان تخمینی تحویل</label>
                <Input
                  type="text"
                  placeholder="مثال: ۱ الی ۳ ساعت (اکسپرس)"
                  value={cityHours}
                  onChange={(e) => setCityHours(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddCityOpen(false);
                    setEditingCity(null);
                  }}
                  className="border-slate-700 text-slate-300 hover:bg-slate-800 rounded-xl h-10 text-xs cursor-pointer"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl h-10 px-5 text-xs font-bold cursor-pointer"
                >
                  {isSubmitting ? "در حال ثبت..." : editingCity ? "ذخیره تغییرات شهر" : "ثبت شهر جدید"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT BANNER ================= */}
      {isAddBannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-5 my-8 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">
                  {editingBanner ? `ویرایش بنر تبلیغاتی: ${editingBanner.title}` : "افزودن بنر تبلیغاتی جدید به اسلایدر"}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsAddBannerOpen(false);
                  setEditingBanner(null);
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="space-y-4">
              <div>
                <label className="text-slate-300 font-bold block mb-1">عنوان اصلی بنر تبلیغاتی *</label>
                <Input
                  type="text"
                  placeholder="مثال: داروهای با کیفیت برای زندگی سالم‌تر"
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1">متن توضیحات / تخفیف ویژه</label>
                <Input
                  type="text"
                  placeholder="مثال: تخفیف ویژه تا ۱۰٪ در تمام محصولات منتخب"
                  value={bannerSubtitle}
                  onChange={(e) => setBannerSubtitle(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">بج بالای عنوان</label>
                  <Input
                    type="text"
                    placeholder="مثال: ویژه این ماه، پیشنهاد طلایی..."
                    value={bannerBadge}
                    onChange={(e) => setBannerBadge(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-bold block mb-1">بج جانبی روی تصویر</label>
                  <Input
                    type="text"
                    placeholder="مثال: سلامت شما اولویت ماست"
                    value={bannerTagText}
                    onChange={(e) => setBannerTagText(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="text-slate-300 font-bold block mb-1">متن دکمه</label>
                  <Input
                    type="text"
                    placeholder="مثال: همین حالا خرید کنید"
                    value={bannerButtonText}
                    onChange={(e) => setBannerButtonText(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-slate-300 font-bold block mb-1">لینک هدایت دکمه</label>
                  <Input
                    type="text"
                    placeholder="مثال: /category/all یا /category/sports"
                    value={bannerButtonLink}
                    onChange={(e) => setBannerButtonLink(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl h-10 font-mono text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Image Upload for Banner Ad */}
              <div>
                <label className="text-slate-300 font-bold block mb-1">
                  تصویر تبلیغ / محصولات بنر
                </label>
                <div className="border border-dashed border-slate-700 hover:border-emerald-500 rounded-xl p-4 text-center cursor-pointer relative bg-slate-800/40">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setBannerImageFile(e.target.files[0]);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <UploadCloud className="w-6 h-6 text-emerald-400 mx-auto mb-1" />
                  <p className="text-slate-300 font-semibold text-xs">
                    {bannerImageFile
                      ? bannerImageFile.name
                      : bannerImageUrl
                      ? "تصویر فعلی انتخاب شده (برای تغییر کلیک کنید)"
                      : "برای انتخاب عکس تبلیغ کلیک کنید یا فایل را بکشید"}
                  </p>
                  <p className="text-[10px] text-slate-500">ذخیره خودکار در پوشه سرور و فضای ابری</p>
                </div>
                {bannerImageUrl && !bannerImageFile && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">پیش‌نمایش:</span>
                    <div className="w-12 h-10 rounded-lg relative overflow-hidden border border-slate-700">
                      <Image src={bannerImageUrl} alt="Banner" fill className="object-cover" unoptimized />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                <div>
                  <label className="text-slate-300 font-bold block mb-1">اولویت ترتیب نمایش (Sort Order)</label>
                  <Input
                    type="number"
                    value={bannerSortOrder}
                    onChange={(e) => setBannerSortOrder(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-xs text-white rounded-xl h-10 font-mono"
                  />
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer pb-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={bannerIsActive}
                      onChange={(e) => setBannerIsActive(e.target.checked)}
                      className="rounded accent-emerald-500 w-4 h-4"
                    />
                    <span className="font-bold">بنر در اسلایدر صفحه اصلی فعال باشد</span>
                  </label>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddBannerOpen(false);
                    setEditingBanner(null);
                  }}
                  className="border-slate-700 text-slate-300 hover:bg-slate-800 rounded-xl h-10 text-xs cursor-pointer"
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl h-10 px-6 text-xs font-bold cursor-pointer"
                >
                  {isSubmitting ? "در حال ذخیره..." : editingBanner ? "ذخیره تغییرات بنر" : "ثبت بنر جدید"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
