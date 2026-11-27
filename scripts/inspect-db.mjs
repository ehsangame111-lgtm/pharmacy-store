import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Querying PostgreSQL via Prisma...');
  const tables = await prisma.$queryRaw`
    SELECT schemaname, tablename, tableowner 
    FROM pg_catalog.pg_tables 
    WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
    ORDER BY schemaname, tablename;
  `;
  console.log('Tables found in database:');
  console.table(tables);

  const schemas = await prisma.$queryRaw`SELECT schema_name FROM information_schema.schemata;`;
  console.log('Schemas:', schemas);

  const productCount = await prisma.product.count();
  const orderCount = await prisma.order.count();
  const userCount = await prisma.user.count();
  const categoryCount = await prisma.category.count();
  const brandCount = await prisma.brand.count();

  console.log({
    productCount,
    orderCount,
    userCount,
    categoryCount,
    brandCount
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
