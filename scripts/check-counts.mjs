import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const brands = await prisma.brand.findMany();
  console.log('Brands count:', brands.length);
  brands.forEach(b => console.log(b.id, b.name));
  await prisma.$disconnect();
}

main().catch(console.error);
