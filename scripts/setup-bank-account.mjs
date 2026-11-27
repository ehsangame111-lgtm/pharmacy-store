import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Creating BankAccount table in PostgreSQL...');
  
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS public."BankAccount" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      "bankName" TEXT NOT NULL,
      "accountHolder" TEXT NOT NULL,
      "cardNumber" TEXT NOT NULL,
      iban TEXT,
      "accountNumber" TEXT,
      "isActive" BOOLEAN NOT NULL DEFAULT true,
      "isDefault" BOOLEAN NOT NULL DEFAULT true,
      description TEXT,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  // Add columns to Order if not exists
  await prisma.$executeRawUnsafe(`
    ALTER TABLE public."Order" 
    ADD COLUMN IF NOT EXISTS "receiptUrl" TEXT,
    ADD COLUMN IF NOT EXISTS "customerName" TEXT,
    ADD COLUMN IF NOT EXISTS "customerPhone" TEXT,
    ADD COLUMN IF NOT EXISTS "customerEmail" TEXT,
    ADD COLUMN IF NOT EXISTS "deliveryAddress" TEXT;
  `);

  // Grant permissions
  await prisma.$executeRawUnsafe(`
    GRANT ALL ON TABLE public."BankAccount" TO postgres, anon, authenticated, service_role, supabase_admin;
  `);

  // Seed default bank account provided by user
  await prisma.$executeRawUnsafe(`
    DELETE FROM public."BankAccount" WHERE "cardNumber" = '5859831840895576';
  `);

  await prisma.$executeRawUnsafe(`
    INSERT INTO public."BankAccount" (
      "bankName", "accountHolder", "cardNumber", iban, "isActive", "isDefault", description
    ) VALUES (
      'بانک تجارت',
      'علی طالع زاده',
      '5859831840895576',
      'IR680180000000279011133614',
      true,
      true,
      'حساب اصلی کارت به کارت سفارش‌های داروخانه AZ'
    );
  `);

  const accounts = await prisma.$queryRaw`SELECT * FROM public."BankAccount";`;
  console.log('Seeded BankAccounts:');
  console.table(accounts);

  // Reload postgrest cache
  await prisma.$executeRawUnsafe(`NOTIFY pgrst, 'reload schema';`);
  console.log('PostgreSQL BankAccount table created and seeded successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
