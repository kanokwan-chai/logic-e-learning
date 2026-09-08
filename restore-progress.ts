import { loadEnvConfig } from '@next/env';
import { createClient } from '@supabase/supabase-js';

loadEnvConfig(process.cwd());
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

async function run() {
  const { data: students } = await supabase.from('students').select('id').limit(1);
  if (!students || students.length === 0) return;
  const userId = students[0].id;

  const mockProgress = {
    isHydrated: true,
    completedLessons: [
      'les-1786197159022',
      'les-1786198122768',
      'les-1786198592857',
      'les-1786198937736',
      'les-1786199342791'
    ],
    preKnowledgeResult: {
      id: 'pre-k-1',
      user_id: userId,
      test_type: 'pre_knowledge',
      score: 8,
      total_questions: 10,
      time_spent_sec: 120,
      created_at: new Date().toISOString()
    },
    preSkillResult: {
      id: 'pre-s-1',
      user_id: userId,
      test_type: 'pre_skill',
      score: 4,
      total_questions: 5,
      time_spent_sec: 120,
      created_at: new Date().toISOString()
    },
    postKnowledgeResult: null,
    postSkillResult: null,
    gameResult: null,
    labResults: {},
    unlockedBadgeIds: ['logic_master'],
    totalStudyTimeSec: 1500,
    surveyCompleted: false,
    partialTestAnswers: {}
  };

  const { error } = await supabase
    .from('students')
    .update({ progress_data: mockProgress })
    .eq('id', userId);
    
  console.log('Restored progress:', error ? error : 'Success!');
}

run();
