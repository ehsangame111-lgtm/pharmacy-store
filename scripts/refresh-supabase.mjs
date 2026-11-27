import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Running grants & schema cache refresh one by one...');
  
  const commands = [
    `GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role, supabase_admin;`,
    `GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role, supabase_admin;`,
    `GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role, supabase_admin;`,
    `GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role, supabase_admin;`,
    `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role, supabase_admin;`,
    `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role, supabase_admin;`,
    `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO postgres, anon, authenticated, service_role, supabase_admin;`,
    `NOTIFY pgrst, 'reload schema';`,
    `NOTIFY pgrst, 'reload config';`
  ];

  for (const cmd of commands) {
    try {
      await prisma.$executeRawUnsafe(cmd);
      console.log('Executed:', cmd.slice(0, 45) + '...');
    } catch (e) {
      console.error('Failed command:', cmd, e.message);
    }
  }

  console.log('Successfully completed schema grants and notifications!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
