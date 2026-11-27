import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const tables = [
    'Product',
    'Brand',
    'Category',
    'Inventory',
    'ProductImage',
    'Coupon',
    'Order',
    'OrderItem',
    'Prescription',
    'User',
    'Review',
    'Address',
    'Wishlist',
    'Notification',
    'ActivityLog',
    'InventoryMovement'
  ];

  console.log('--- Checking column defaults for tables ---');
  for (const table of tables) {
    try {
      const res = await prisma.$queryRawUnsafe(`
        SELECT column_name, data_type, column_default, is_nullable
        FROM information_schema.columns
        WHERE table_name = '${table}' AND column_name = 'id';
      `);
      console.log(`${table}:`, res);
    } catch (err) {
      console.error(`Error querying ${table}:`, err.message);
    }
  }

  console.log('\n--- Ensuring gen_random_uuid() default on all tables ---');
  for (const table of tables) {
    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE public."${table}" 
        ALTER COLUMN id SET DEFAULT gen_random_uuid();
      `);
      console.log(`Successfully added DEFAULT gen_random_uuid() to ${table}`);
    } catch (err) {
      console.warn(`Note on ${table}:`, err.message);
    }
  }

  console.log('\n--- Re-verifying column defaults ---');
  for (const table of tables) {
    try {
      const res = await prisma.$queryRawUnsafe(`
        SELECT column_name, column_default
        FROM information_schema.columns
        WHERE table_name = '${table}' AND column_name = 'id';
      `);
      console.log(`${table}:`, res);
    } catch (err) {
      console.error(`Error verifying ${table}:`, err.message);
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
