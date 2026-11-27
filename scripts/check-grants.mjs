import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const permissions = await prisma.$queryRaw`
    SELECT grantee, table_name, privilege_type 
    FROM information_schema.role_table_grants 
    WHERE table_schema = 'public' 
    AND table_name = 'Product'
    ORDER BY grantee, privilege_type;
  `;
  console.log('Product permissions:', permissions);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
