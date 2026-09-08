import { loadEnvConfig } from '@next/env';
import { createClient } from '@supabase/supabase-js';
loadEnvConfig(process.cwd());
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
async function run() {
  const ids = ['42218f74-4123-4e5e-9643-04229d878780', 'd2b474c1-0661-4881-850b-e188a98286dc', '8e8e5a21-b939-4403-8b67-d80f7d1ef9be'];
  const { data } = await supabase.from('students').select('*').in('id', ids);
  console.dir(data, { depth: null });
}
run();
