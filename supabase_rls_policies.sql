-- ==============================================================================
-- AZ DRUG STORE - ROW LEVEL SECURITY (RLS) POLICIES & ROLE-BASED ACCESS CONTROL
-- Compatible with Supabase Postgres & Follows Supabase Security Best Practices
-- ==============================================================================

-- 1. Helper Security Functions (STABLE, SECURITY DEFINER with search_path safety)
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS "Role" LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM "User" WHERE id::text = (SELECT auth.uid()::text) LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM "User"
    WHERE id::text = (SELECT auth.uid()::text) AND role = 'ADMIN'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_pharmacist()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM "User"
    WHERE id::text = (SELECT auth.uid()::text) AND (role = 'PHARMACIST' OR role = 'ADMIN')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM "User"
    WHERE id::text = (SELECT auth.uid()::text) 
      AND role IN ('ADMIN', 'PHARMACIST', 'INVENTORY_MANAGER', 'ORDER_MANAGER')
  );
$$;

-- Revoke execute on security helpers from public/anon
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_pharmacist() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_staff() FROM anon;

-- ==============================================================================
-- 2. Enable Row Level Security (RLS) on all 19 Tables
-- ==============================================================================
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Brand" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProductImage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Inventory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InventoryMovement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Address" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Prescription" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Wishlist" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Review" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Coupon" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ActivityLog" ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- 3. Categories & Brands (Public Read, Admin Write)
-- ==============================================================================
CREATE POLICY "Categories are viewable by everyone" ON "Category"
  FOR SELECT TO anon, authenticated
  USING ("isActive" = true OR (SELECT public.is_staff()));

CREATE POLICY "Categories manageable by admins" ON "Category"
  FOR ALL TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY "Brands are viewable by everyone" ON "Brand"
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Brands manageable by admins" ON "Brand"
  FOR ALL TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- ==============================================================================
-- 4. Products & Images (Public Read for Published, Staff Full Access)
-- ==============================================================================
CREATE POLICY "Products viewable by everyone" ON "Product"
  FOR SELECT TO anon, authenticated
  USING ("status" = 'PUBLISHED' OR (SELECT public.is_staff()));

CREATE POLICY "Products manageable by staff" ON "Product"
  FOR ALL TO authenticated
  USING ((SELECT public.is_staff()))
  WITH CHECK ((SELECT public.is_staff()));

CREATE POLICY "ProductImages viewable by everyone" ON "ProductImage"
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "ProductImages manageable by staff" ON "ProductImage"
  FOR ALL TO authenticated
  USING ((SELECT public.is_staff()))
  WITH CHECK ((SELECT public.is_staff()));

-- ==============================================================================
-- 5. Inventory & FEFO Batches (Restricted to Staff, Zero Public Exposure of Costs)
-- ==============================================================================
CREATE POLICY "Inventory accessible by staff only" ON "Inventory"
  FOR ALL TO authenticated
  USING ((SELECT public.is_staff()))
  WITH CHECK ((SELECT public.is_staff()));

CREATE POLICY "InventoryMovements accessible by staff only" ON "InventoryMovement"
  FOR ALL TO authenticated
  USING ((SELECT public.is_staff()))
  WITH CHECK ((SELECT public.is_staff()));

-- ==============================================================================
-- 6. User Profiles (Owner View/Edit, Admin Full Access)
-- ==============================================================================
CREATE POLICY "Users can view own profile" ON "User"
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()::text) = id::text OR (SELECT public.is_admin()));

CREATE POLICY "Users can update own profile" ON "User"
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()::text) = id::text)
  WITH CHECK ((SELECT auth.uid()::text) = id::text);

CREATE POLICY "Admins have full access to users" ON "User"
  FOR ALL TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- ==============================================================================
-- 7. Addresses (Owner View/Edit, Staff Order Processing)
-- ==============================================================================
CREATE POLICY "Users can view own addresses" ON "Address"
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()::text) = "userId"::text OR (SELECT public.is_staff()));

CREATE POLICY "Users can insert own addresses" ON "Address"
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()::text) = "userId"::text);

CREATE POLICY "Users can update own addresses" ON "Address"
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()::text) = "userId"::text)
  WITH CHECK ((SELECT auth.uid()::text) = "userId"::text);

CREATE POLICY "Users can delete own addresses" ON "Address"
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()::text) = "userId"::text);

-- ==============================================================================
-- 8. Prescriptions (Patient Privacy & Pharmacist Review)
-- ==============================================================================
CREATE POLICY "Patients view own prescriptions" ON "Prescription"
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()::text) = "userId"::text OR (SELECT public.is_pharmacist()));

CREATE POLICY "Patients can upload prescriptions" ON "Prescription"
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()::text) = "userId"::text);

CREATE POLICY "Pharmacists can review and update prescriptions" ON "Prescription"
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_pharmacist()))
  WITH CHECK ((SELECT public.is_pharmacist()));

-- ==============================================================================
-- 9. Orders & Order Items (Customer Access & Staff Fulfillment)
-- ==============================================================================
CREATE POLICY "Customers view own orders" ON "Order"
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()::text) = "userId"::text OR (SELECT public.is_staff()));

CREATE POLICY "Customers create own orders" ON "Order"
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()::text) = "userId"::text);

CREATE POLICY "Staff can update orders" ON "Order"
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_staff()))
  WITH CHECK ((SELECT public.is_staff()));

CREATE POLICY "Customers view own order items" ON "OrderItem"
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Order"
      WHERE "Order".id = "OrderItem"."orderId"
        AND ("Order"."userId"::text = (SELECT auth.uid()::text) OR (SELECT public.is_staff()))
    )
  );

CREATE POLICY "Order items insertable during checkout" ON "OrderItem"
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM "Order"
      WHERE "Order".id = "OrderItem"."orderId"
        AND "Order"."userId"::text = (SELECT auth.uid()::text)
    )
  );

-- ==============================================================================
-- 10. Payments (Customer view, Staff Audit)
-- ==============================================================================
CREATE POLICY "Customers view own payments" ON "Payment"
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "Order"
      WHERE "Order".id = "Payment"."orderId"
        AND ("Order"."userId"::text = (SELECT auth.uid()::text) OR (SELECT public.is_staff()))
    )
  );

CREATE POLICY "Payments manageable by staff" ON "Payment"
  FOR ALL TO authenticated
  USING ((SELECT public.is_staff()))
  WITH CHECK ((SELECT public.is_staff()));

-- ==============================================================================
-- 11. Wishlists (User Exclusive)
-- ==============================================================================
CREATE POLICY "Users manage own wishlist" ON "Wishlist"
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()::text) = "userId"::text)
  WITH CHECK ((SELECT auth.uid()::text) = "userId"::text);

-- ==============================================================================
-- 12. Reviews (Public Read of Approved, User Creation, Admin Moderation)
-- ==============================================================================
CREATE POLICY "Approved reviews viewable by everyone" ON "Review"
  FOR SELECT TO anon, authenticated
  USING ("isApproved" = true OR (SELECT auth.uid()::text) = "userId"::text OR (SELECT public.is_admin()));

CREATE POLICY "Users can create reviews" ON "Review"
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()::text) = "userId"::text);

CREATE POLICY "Admins can moderate reviews" ON "Review"
  FOR ALL TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- ==============================================================================
-- 13. Coupons (Active Public View, Admin Manage)
-- ==============================================================================
CREATE POLICY "Coupons viewable for checkout" ON "Coupon"
  FOR SELECT TO anon, authenticated
  USING ("isActive" = true OR (SELECT public.is_admin()));

CREATE POLICY "Coupons manageable by admin" ON "Coupon"
  FOR ALL TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- ==============================================================================
-- 14. Notifications & Activity Logs
-- ==============================================================================
CREATE POLICY "Users view own notifications" ON "Notification"
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()::text) = "userId"::text);

CREATE POLICY "Users mark own notifications as read" ON "Notification"
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()::text) = "userId"::text)
  WITH CHECK ((SELECT auth.uid()::text) = "userId"::text);

CREATE POLICY "ActivityLogs viewable by admins only" ON "ActivityLog"
  FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY "ActivityLogs insertable by staff" ON "ActivityLog"
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_staff()));
