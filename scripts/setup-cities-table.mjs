import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://bkoeqetfpziuvmgdvmzi.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  { auth: { persistSession: false } }
);

async function main() {
  console.log('--- Setting up DeliveryCity table in PostgreSQL ---');

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS public."DeliveryCity" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL UNIQUE,
      province TEXT NOT NULL,
      "isActive" BOOLEAN NOT NULL DEFAULT true,
      "deliveryFee" INTEGER NOT NULL DEFAULT 45000,
      "estimatedHours" TEXT NOT NULL DEFAULT '۱ الی ۳ ساعت (اکسپرس)',
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await prisma.$executeRawUnsafe(`
    GRANT ALL ON TABLE public."DeliveryCity" TO postgres, anon, authenticated, service_role, supabase_admin;
  `);

  // Insert Tehran if not exists
  await prisma.$executeRawUnsafe(`
    INSERT INTO public."DeliveryCity" (name, province, "isActive", "deliveryFee", "estimatedHours")
    VALUES ('تهران', 'تهران', true, 45000, '۱ الی ۳ ساعت (اکسپرس)')
    ON CONFLICT (name) DO NOTHING;
  `);

  console.log('Table created. Verifying via Supabase client over HTTPS...');
  const { data, error } = await supabase.from('DeliveryCity').select('*');
  if (error) {
    console.error('Supabase query error:', error);
  } else {
    console.log('Delivery cities in Supabase:', data);
  }

  await prisma.$disconnect();
}

main().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
