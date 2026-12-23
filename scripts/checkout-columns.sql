-- Additive upgrade for databases created from older copies of supabase_schema.sql.
-- Run on the same PostgreSQL database used by Supabase and Prisma.
BEGIN;
ALTER TABLE public."Order"
  ADD COLUMN IF NOT EXISTS "receiptUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "customerName" TEXT,
  ADD COLUMN IF NOT EXISTS "customerPhone" TEXT,
  ADD COLUMN IF NOT EXISTS "customerEmail" TEXT,
  ADD COLUMN IF NOT EXISTS "deliveryAddress" TEXT;
COMMIT;
