import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const policies = await prisma.$queryRaw`
    SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check 
    FROM pg_policies 
    WHERE schemaname = 'public'
    ORDER BY tablename, policyname;
  `;
  console.log('Total policies:', policies.length);
  console.table(policies.map(p => ({
    table: p.tablename,
    policy: p.policyname,
    roles: p.roles,
    cmd: p.cmd
  })));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
