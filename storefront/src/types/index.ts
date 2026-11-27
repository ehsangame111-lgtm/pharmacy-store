export type Role =
  | "CUSTOMER"
  | "ADMIN"
  | "PHARMACIST"
  | "INVENTORY_MANAGER"
  | "ORDER_MANAGER";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_SHIPMENT"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export type PrescriptionStatus = "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  discountPrice?: number | null;
  requiresPrescription: boolean;
  categoryName?: string;
  brandName?: string;
  primaryImage?: string | null;
  stock: number;
  rating?: number;
  reviewsCount?: number;
}
