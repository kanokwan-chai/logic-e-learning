import { loadEnvConfig } from '@next/env';
import { createClient } from '@supabase/supabase-js';

loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  const { data, error } = await supabase.from('students').select('*');
  if (error) {
    console.error('Error fetching students:', error);
    return;
  }
  data?.forEach((d: any) => {
    console.log(d.first_name, d.progress_data?.totalStudyTimeSec, d.progress_data?.completedLessons?.length);
  });
}

run();

