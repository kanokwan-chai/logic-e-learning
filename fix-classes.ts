import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pdyccszaelcoikqfprmx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBkeWNjc3phZWxjb2lrcWZwcm14Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0ODMxOTIsImV4cCI6MjEwMTA1OTE5Mn0.OaSuVKdweFC5XGZUPyffYcTFU2I8V3sRuGfrqRovf4s';

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixClasses() {
  const { data, error } = await supabase.from('students').select('id, class_name');
  if (error) {
    console.error('Error fetching:', error);
    return;
  }
  
  const wrongClasses = data.filter(s => s.class_name !== 'ปวช.1 ธดท.');
  console.log(`Found ${wrongClasses.length} students with wrong classes.`);
  console.log(wrongClasses);

  for (const s of wrongClasses) {
    await supabase.from('students').update({ class_name: 'ปวช.1 ธดท.' }).eq('id', s.id);
    console.log(`Updated student ${s.id} to ปวช.1 ธดท.`);
  }
  
  console.log('Done fixing classes');
}

fixClasses();
