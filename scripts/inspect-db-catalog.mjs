import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function run() {
  const pCount = await prisma.product.count();
  const cCount = await prisma.category.count();
  console.log('Total Products in DB:', pCount);
  console.log('Total Categories in DB:', cCount);
  const sampleProducts = await prisma.product.findMany({
    take: 10,
    include: { category: true, brand: true, images: true }
  });
  console.log('Products:', sampleProducts.map(p => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    category: p.category?.name,
    brand: p.brand?.name,
    image: p.images?.[0]?.imageUrl
  })));
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true }
  });
  console.log('Categories:', categories);
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
