import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function run() {
  const cat = await prisma.category.findFirst();
  console.log('Category:', cat?.id);

  const testId = crypto.randomUUID();
  const prod = await prisma.product.create({
    data: {
      id: testId,
      name: 'تست درج دارو در دیتابیس',
      slug: 'test-drug-' + Date.now(),
      sku: 'SKU-' + Date.now().toString().slice(-5),
      price: 150000,
      categoryId: cat.id
    }
  });

  console.log('Product created successfully with id:', prod.id);
  await prisma.product.delete({ where: { id: prod.id } });
  console.log('Test product deleted successfully.');
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
