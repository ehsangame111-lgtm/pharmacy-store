import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const tables = await prisma.$queryRaw`
    SELECT relname as tablename, relrowsecurity as rls_enabled 
    FROM pg_class 
    JOIN pg_namespace ON pg_namespace.oid = pg_class.relnamespace 
    WHERE pg_namespace.nspname = 'public' 
    AND relkind = 'r'
    ORDER BY relname;
  `;
  console.log('Tables in public schema:');
  console.table(tables);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
