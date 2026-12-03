import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

/**
 * Removes all records tagged with is_demo = true before production launch.
 * Core industries (from 0003_seed_industries.sql), FAQs, and real user records are preserved.
 *
 * Run with: npm run clean:demo
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    'Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local'
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log('Removing all DEMO records...');

  const tables = ['rfqs', 'products', 'factories', 'blog_posts'] as const;

  for (const table of tables) {
    const { error, count } = await supabase
      .from(table)
      .delete({ count: 'exact' })
      .eq('is_demo', true);

    if (error) {
      throw new Error(`Failed cleaning ${table}: ${error.message}`);
    }
    console.log(`- Deleted ${count ?? 0} DEMO rows from ${table}`);
  }

  console.log('All DEMO data cleanly removed.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
