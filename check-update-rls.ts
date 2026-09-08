import { loadEnvConfig } from '@next/env';
import { createClient } from '@supabase/supabase-js';
loadEnvConfig(process.cwd());
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
async function run() {
  const { error } = await supabase.from('students').update({ progress_data: { test: true } }).eq('id', '8e8e5a21-b939-4403-8b67-d80f7d1ef9be');
  console.log(error || 'Success!');
}
run();
