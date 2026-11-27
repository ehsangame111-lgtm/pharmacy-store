import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
try {
  const r = await prisma.$queryRawUnsafe('SELECT 1 as res');
  console.log('Prisma connected:', r);
} catch (e) {
  console.error('Prisma connection failed:', e.message);
} finally {
  await prisma.$disconnect();
}
