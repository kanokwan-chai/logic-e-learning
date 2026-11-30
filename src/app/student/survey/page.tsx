'use client';

import { useState, useEffect } from 'react';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { Star, Send, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { saveSurveyToDB } from '@/lib/supabase/db';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { useLessons } from '@/lib/hooks/useSupabaseContent';
import { useStudentAuth } from '@/lib/hooks/useStudentAuth';
import { INITIAL_SURVEY_CONFIG, SurveyConfig, SurveyQuestionItem } from '@/lib/constants/surveyData';
import Link from 'next/link';
import { PixelLock, PixelStar, PixelTrophy } from '@/components/ui/PixelIcons';

const RATING_LABELS: Record<number, string> = {
  5: 'ดีมาก',
  4: 'ดี',
  3: 'ปานกลาง',
  2: 'น้อย',
  1: 'ควรปรับปรุง',
};

export default function StudentSurveyPage() {
  const { isHydrated } = useStudentAuth();
  const { 
    surveyCompleted, 
    completeSurvey,
    preKnowledgeResult,
    preSkillResult,
    completedLessons,
    gameResult,
    postKnowledgeResult,
    postSkillResult,
  } = useLearningStore();

  const { lessons: allLessons, loading: lessonsLoading } = useLessons();
  const publishedLessons = allLessons.filter((l) => l.published);

  const isPreTestsCompleted = !!preKnowledgeResult && !!preSkillResult;
  const allLessonsDone = publishedLessons.length > 0 
    ? publishedLessons.every((l) => completedLessons.includes(l.id))
    : completedLessons.length >= 1;
  const isAllActivitiesCompleted =
    isPreTestsCompleted &&
    allLessonsDone &&
    !!gameResult &&
    !!postKnowledgeResult &&
    !!postSkillResult;

  const [config, setConfig] = useState<SurveyConfig>(INITIAL_SURVEY_CONFIG);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [feedbackText, setFeedbackText] = useState('');
  const [studentProfile, setStudentProfile] = useState<any>(null);

  useEffect(() => {
    async function fetchConfigAndProfile() {
      setLoadingConfig(true);
      try {
        const { data: qData } = await supabase
          .from('survey_questions')
          .select('*')
          .eq('id', 'survey_global_config')
          .maybeSingle();

        if (qData?.question_text) {
          const parsed = JSON.parse(qData.question_text);
          if (parsed.dimensions && parsed.dimensions.length > 0) {
            setConfig(parsed);
          }
        }
      } catch (e) {}

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: pData } = await supabase.from('students').select('*').eq('id', user.id).single();
        if (pData) setStudentProfile(pData);
      }
      setLoadingConfig(false);
    }
    fetchConfigAndProfile();
  }, []);

  const handleRatingChange = (qId: string, rating: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: rating }));
  };

  const allQuestions: SurveyQuestionItem[] = config.dimensions.flatMap((d) => d.questions);
  const answeredCount = Object.keys(answers).length;
  const totalQuestionsCount = allQuestions.length;

  const handleSubmit = async () => {
    if (answeredCount < totalQuestionsCount) {
      alert(`กรุณาตอบแบบประเมินให้ครบทุกข้อก่อนส่งนะคะ (ตอบแล้ว ${answeredCount}/${totalQuestionsCount} ข้อ)`);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    const user_id = user?.id || studentProfile?.id || 's-guest';

    setIsSubmitting(true);
    const submissionPayload = {
      ...answers,
      feedback_text: feedbackText.trim(),
    };

    try {
      await saveSurveyToDB(user_id, submissionPayload);
    } catch (e) {}

    completeSurvey();
    setIsSubmitting(false);
  };

  const getNextStepHref = () => {
    if (!preKnowledgeResult) return '/student/tests/pre_knowledge';
    if (!preSkillResult) return '/student/tests/pre_skill';
    if (!allLessonsDone) return '/student/lessons';
    if (!gameResult) return '/student/game';
    if (!postKnowledgeResult) return '/student/tests/post_knowledge';
    if (!postSkillResult) return '/student/tests/post_skill';
    return '/student/dashboard';
  };

  const getNextStepLabel = () => {
    if (!preKnowledgeResult) return 'ไปทำ Pre-test (ความรู้)';
    if (!preSkillResult) return 'ไปทำ Pre-test (ทักษะ)';
    if (!allLessonsDone) return 'ไปเรียนบทเรียนตรรกศาสตร์';
    if (!gameResult) return 'ไปเล่น Digital Board Game';
    if (!postKnowledgeResult) return 'ไปทำ Post-test (ความรู้)';
    if (!postSkillResult) return 'ไปทำ Post-test (ทักษะ)';
    return 'กลับสู่แดชบอร์ด';
  };

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 pixel-window md:flex md:h-[calc(100vh-96px)] md:overflow-hidden">
      <StudentSidebar />

      <div className="flex-1 flex flex-col md:h-full overflow-hidden pixel-polka-bg">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto space-y-6 pb-20">
            
            {!isHydrated || lessonsLoading || loadingConfig ? (
              <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#6366F1]" />
                <p className="text-xs font-pixel font-bold text-[#2D2A4A]">LOADING SURVEY...</p>
              </div>
            ) : !isAllActivitiesCompleted && !surveyCompleted ? (
              <div className="pixel-window max-w-xl mx-auto my-8">
                <div className="pixel-window-bar">
                  <span className="font-pixel">🔒 FINAL STAGE LOCKED!</span>
                </div>
                <div className="p-8 sm:p-10 bg-white text-center space-y-6">
                  <div className="w-20 h-20 rounded-xl bg-[#FEF3C7] border-[3px] border-[#2D2A4A] shadow-pixel-sm mx-auto flex items-center justify-center animate-pixel-float">
                    <PixelLock className="w-10 h-10" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black text-[#2D2A4A]">ด่านประเมินความพึงพอใจยังล็อกอยู่! ⭐</h2>
                    <p className="text-sm text-slate-600 font-bold leading-relaxed max-w-md mx-auto">
                      ด่านนี้เป็น <strong>ด่านสุดท้าย</strong> กรุณาเคลียร์ภารกิจทั้ง 6 ด่านด้านล่างให้ครบก่อนนะคะ
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left text-xs font-extrabold pt-1">
                    {[
                      { label: '1. Pre-test ความรู้', done: !!preKnowledgeResult },
                      { label: '2. Pre-test ทักษะ', done: !!preSkillResult },
                      { label: '3. บทเรียนตรรกศาสตร์', done: allLessonsDone },
                      { label: '4. Digital Board Game', done: !!gameResult },
                      { label: '5. Post-test ความรู้', done: !!postKnowledgeResult },
                      { label: '6. Post-test ทักษะ', done: !!postSkillResult },
                    ].map((st) => (
                      <div
                        key={st.label}
                        className={`p-3 rounded-lg border-2 border-[#2D2A4A] flex items-center justify-between ${
                          st.done ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#FFFDF7] text-slate-500'
                        }`}
                      >
                        <span>{st.label}</span>
                        <span className="font-pixel text-[10px]">{st.done ? '✓ CLEAR' : '⏳'}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <Link
                      href={getNextStepHref()}
                      className="pixel-btn-sunny inline-flex items-center gap-2 px-8 py-3.5 text-sm font-extrabold"
                    >
                      ▶ {getNextStepLabel()} <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ) : surveyCompleted ? (
              <div className="pixel-window max-w-2xl mx-auto my-6">
                <div className="pixel-window-bar">
                  <span className="font-pixel">🎉 ALL QUESTS COMPLETE!</span>
                </div>
                <div className="p-10 bg-white text-center space-y-6">
                  <div className="w-20 h-20 rounded-xl bg-[#FEF3C7] border-[3px] border-[#2D2A4A] shadow-pixel-sm flex items-center justify-center mx-auto animate-pixel-float">
                    <PixelTrophy className="w-11 h-11" />
                  </div>
                  <h2 className="text-2xl font-black text-[#2D2A4A]">ขอบคุณสำหรับการประเมินครับ! ★</h2>
                  <p className="text-slate-600 font-bold max-w-md mx-auto text-sm leading-relaxed">
                    เคลียร์ครบทุกด่านแล้ว! ไปกดรับใบเกียรติบัตรออนไลน์ของคุณได้เลยครับ
                  </p>
                  <div className="pt-2">
                    <Link 
                      href="/student/certificate" 
                      className="pixel-btn-sunny inline-flex items-center gap-2 px-8 py-3.5 font-extrabold text-sm"
                    >
                      ▶ ไปรับเกียรติบัตรออนไลน์ <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Survey Header Window */}
                <div className="pixel-window">
                  <div className="pixel-window-bar">
                    <span className="font-pixel">⭐ STAGE 07 • FINAL SURVEY</span>
                    <span className="font-pixel text-[10px]">{answeredCount}/{totalQuestionsCount}</span>
                  </div>
                  <div className="p-6 sm:p-8 bg-white space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="pixel-badge bg-[#FFD93D] text-[#2D2A4A]">
                        <PixelStar className="w-3.5 h-3.5" /> ขั้นตอนสุดท้าย
                      </span>
                      <span className="text-xs text-slate-500 font-bold">
                        ตอบแล้ว {answeredCount} จาก {totalQuestionsCount} ข้อ
                      </span>
                    </div>

                    <h1 className="text-xl sm:text-2xl font-black text-[#2D2A4A]">{config.title}</h1>

                    <div className="p-4 rounded-lg bg-[#EEF2FF] border-2 border-[#2D2A4A] text-xs font-bold text-[#2D2A4A] leading-relaxed">
                      {config.description}
                    </div>
                  </div>
                </div>

                {/* 5 Dimension Windows */}
                {config.dimensions.map((dim) => (
                  <div key={dim.id} className="pixel-window">
                    <div className="pixel-window-bar">
                      <span className="font-pixel">PART 0{dim.id}</span>
                      <span className="font-sans font-extrabold text-xs truncate max-w-[240px]">{dim.title}</span>
                    </div>

                    <div className="p-5 sm:p-6 bg-white space-y-4">
                      <div>
                        <h2 className="text-base font-black text-[#2D2A4A]">{dim.title}</h2>
                        {dim.subtitle && <p className="text-xs text-slate-500 font-bold mt-0.5">{dim.subtitle}</p>}
                      </div>

                      <div className="space-y-4">
                        {dim.questions.map((q) => {
                          const currentRating = answers[q.id];
                          return (
                            <div key={q.id} className="space-y-3 p-4 rounded-lg bg-[#FFFDF7] border-2 border-[#2D2A4A] shadow-pixel-xs">
                              <p className="font-extrabold text-[#2D2A4A] text-xs sm:text-sm leading-relaxed">
                                {q.text}
                              </p>

                              {/* 5-Star Pixel Buttons */}
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <div className="flex items-center gap-1.5 sm:gap-2">
                                  {[1, 2, 3, 4, 5].map((star) => {
                                    const isSelected = (currentRating || 0) >= star;
                                    return (
                                      <button
                                        key={star}
                                        type="button"
                                        onClick={() => handleRatingChange(q.id, star)}
                                        className={`p-2 rounded-lg border-2 border-[#2D2A4A] transition-all cursor-pointer ${
                                          isSelected 
                                            ? 'bg-[#FFD93D] shadow-pixel-xs -translate-y-0.5' 
                                            : 'bg-white text-slate-300 hover:bg-[#FEF3C7]'
                                        }`}
                                        title={`${star} คะแนน (${RATING_LABELS[star]})`}
                                      >
                                        <Star className={`w-5 h-5 sm:w-6 sm:h-6 ${isSelected ? 'fill-[#2D2A4A] text-[#2D2A4A]' : ''}`} />
                                      </button>
                                    );
                                  })}
                                </div>

                                {currentRating ? (
                                  <span className="text-xs font-extrabold text-[#2D2A4A] bg-[#D1FAE5] px-3 py-1 rounded border-2 border-[#2D2A4A] font-pixel">
                                    {currentRating}/5 ★ ({RATING_LABELS[currentRating]})
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-bold text-slate-400">
                                    เลือกดาว 1-5 ★
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Additional Suggestions */}
                <div className="pixel-card bg-white p-6 space-y-3">
                  <h3 className="text-sm font-black text-[#2D2A4A]">
                    💬 ข้อเสนอแนะเพิ่มเติม (Optional)
                  </h3>
                  <textarea
                    rows={4}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="พิมพ์ข้อเสนอแนะหรือความคิดเห็นเพิ่มเติมเพื่อการพัฒนาระบบที่ดียิ่งขึ้น..."
                    className="pixel-input w-full p-4 text-xs font-bold text-[#2D2A4A] leading-relaxed resize-none"
                  />
                </div>

                {/* Sticky Pixel Submit Bar */}
                <div className="sticky bottom-6 z-20 bg-[#FFFDF7] rounded-xl p-4 border-[3px] border-[#2D2A4A] shadow-pixel flex items-center justify-between gap-4">
                  <div className="text-xs font-extrabold text-[#2D2A4A]">
                    ความคืบหน้า: <span className="text-[#6366F1] font-pixel">{answeredCount}/{totalQuestionsCount}</span> ข้อ
                  </div>

                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className={`px-7 py-3 text-xs sm:text-sm font-extrabold flex items-center gap-2 ${
                      answeredCount === totalQuestionsCount
                        ? 'pixel-btn-sunny'
                        : 'bg-slate-200 border-2 border-slate-400 rounded-lg text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> กำลังส่งข้อมูล...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" /> ส่งแบบประเมิน ★
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
