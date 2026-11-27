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

  console.log('--- Checking & fixing createdAt and updatedAt defaults ---');
  for (const table of tables) {
    // Check columns
    const cols = await prisma.$queryRawUnsafe(`
      SELECT column_name, data_type, column_default, is_nullable
      FROM information_schema.columns
      WHERE table_name = '${table}' AND column_name IN ('createdAt', 'updatedAt');
    `);
    console.log(`${table} timestamps:`, cols);

    for (const c of cols) {
      if (!c.column_default) {
        try {
          await prisma.$executeRawUnsafe(`
            ALTER TABLE public."${table}"
            ALTER COLUMN "${c.column_name}" SET DEFAULT now();
          `);
          console.log(`Set DEFAULT now() on ${table}."${c.column_name}"`);
        } catch (e) {
          console.warn(`Failed setting default on ${table}."${c.column_name}":`, e.message);
        }
      }
    }
  }

  // Also create a trigger or ensure updatedAt is updated on row update if needed
  console.log('Done checking and setting defaults for timestamps.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
