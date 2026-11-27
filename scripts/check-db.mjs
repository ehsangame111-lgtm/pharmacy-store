import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testSupabase() {
  console.log('Testing Supabase REST API on URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  const tables = ['Product', 'Order', 'Category', 'Brand', 'User', 'Prescription', 'product', 'orders', 'users'];
  for (const t of tables) {
    const { data, error } = await supabase.from(t).select('*').limit(2);
    if (error) {
      console.log(`Table "${t}": ERROR -> ${error.message} (code: ${error.code})`);
    } else {
      console.log(`Table "${t}": SUCCESS -> count=${data?.length}`);
    }
  }
}

testSupabase().catch(console.error);
