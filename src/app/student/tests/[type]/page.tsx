'use client';

import { useState, useMemo, useEffect } from 'react';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { useStudentAuth } from '@/lib/hooks/useStudentAuth';
import { useQuestions } from '@/lib/hooks/useSupabaseContent';
import { Clock, ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { saveTestResultToDB } from '@/lib/supabase/db';
import {
  SuperMushroom,
  MarioStar,
  MarioCloud,
  MarioCastle,
  MarioTopHUD,
  MarioGroundStrip,
} from '@/components/ui/MarioSprites';
import {
  playCoinSound,
  playJumpSound,
  playStageClearSound,
} from '@/lib/sound/marioSound';

const testTitles = {
  pre_knowledge: 'แบบทดสอบก่อนเรียน (วัดความรู้)',
  pre_skill: 'แบบทดสอบก่อนเรียน (วัดทักษะ)',
  post_knowledge: 'แบบทดสอบหลังเรียน (วัดความรู้)',
  post_skill: 'แบบทดสอบหลังเรียน (วัดทักษะ)',
};

const lockConfig: Record<string, { reason: string; ctaLabel: string; ctaHref: string }> = {
  pre_skill: {
    reason: 'ต้องทำแบบทดสอบก่อนเรียน (ความรู้) ให้เสร็จก่อนค่ะ',
    ctaLabel: 'ไปทำ Pre-test ความรู้',
    ctaHref: '/student/tests/pre_knowledge',
  },
  post_knowledge: {
    reason: 'ต้องเล่น Digital Board Game ให้ผ่านก่อนค่ะ',
    ctaLabel: 'ไปเล่นบอร์ดเกม',
    ctaHref: '/student/game',
  },
  post_skill: {
    reason: 'ต้องทำแบบทดสอบหลังเรียน (ความรู้) ให้เสร็จก่อนค่ะ',
    ctaLabel: 'ไปทำ Post-test ความรู้',
    ctaHref: '/student/tests/post_knowledge',
  },
};

export default function TestPage() {
  const params = useParams();
  const router = useRouter();
  const { isHydrated } = useStudentAuth();
  const testTypeStr = params.type as string;

  const isValidType =
    testTypeStr === 'pre_knowledge' ||
    testTypeStr === 'pre_skill' ||
    testTypeStr === 'post_knowledge' ||
    testTypeStr === 'post_skill';
  const testType = testTypeStr as 'pre_knowledge' | 'pre_skill' | 'post_knowledge' | 'post_skill';

  const {
    preKnowledgeResult,
    preSkillResult,
    postKnowledgeResult,
    postSkillResult,
    gameResult,
    saveTestResult,
    partialTestAnswers,
    savePartialTestAnswers,
  } = useLearningStore();

  useEffect(() => {
    if (isHydrated && !isValidType) {
      router.push('/student/dashboard');
    }
  }, [isHydrated, isValidType, router]);

  const existingResult = useMemo(() => {
    if (testType === 'pre_knowledge') return preKnowledgeResult;
    if (testType === 'pre_skill') return preSkillResult;
    if (testType === 'post_knowledge') return postKnowledgeResult;
    if (testType === 'post_skill') return postSkillResult;
    return null;
  }, [testType, preKnowledgeResult, preSkillResult, postKnowledgeResult, postSkillResult]);

  const isLocked = useMemo(() => {
    if (!isHydrated) return false;
    if (testType === 'pre_skill' && !preKnowledgeResult) return true;
    if (testType === 'post_knowledge' && !gameResult) return true;
    if (testType === 'post_skill' && !postKnowledgeResult) return true;
    return false;
  }, [isHydrated, testType, preKnowledgeResult, gameResult, postKnowledgeResult]);

  const { questions: allQuestions, loading } = useQuestions(isValidType ? testType : undefined);

  const questions = useMemo(() => {
    return allQuestions.slice(0, 20).map((q, idx) => ({
      ...q,
      id: `${testType}-q-${idx + 1}`,
      question_text: `ข้อที่ ${idx + 1}: ${q.question_text}`,
    }));
  }, [allQuestions, testType]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [coins, setCoins] = useState(5);
  const [score, setScore] = useState(500);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCoins(Number(localStorage.getItem('mario_coins') || '5'));
      setScore(Number(localStorage.getItem('mario_score') || '500'));
    }
  }, []);

  useEffect(() => {
    if (questions.length > 0 && userAnswers.length === 0) {
      const savedAnswers = partialTestAnswers[testType];
      if (savedAnswers && savedAnswers.length === questions.length) {
        setUserAnswers(savedAnswers);
        const firstUnanswered = savedAnswers.findIndex((a) => a === null);
        if (firstUnanswered !== -1) setCurrentIndex(firstUnanswered);
      } else {
        setUserAnswers(Array(questions.length).fill(null));
      }
    }
  }, [questions.length, userAnswers.length, partialTestAnswers, testType]);

  const handleSelectOption = (optionIndex: number) => {
    if (submitted) return;
    playCoinSound();
    const updated = [...userAnswers];
    updated[currentIndex] = optionIndex;
    setUserAnswers(updated);
    savePartialTestAnswers(testType, updated);
  };

  const [submitting, setSubmitting] = useState(false);

  const answeredCount = userAnswers.filter((a) => a !== null).length;
  const isAllAnswered = answeredCount === questions.length;
  const title = isValidType ? testTitles[testType] : '';

  const handleSubmitTest = async () => {
    const unansweredIdx = userAnswers.findIndex((a) => a === null);
    if (unansweredIdx !== -1) {
      setCurrentIndex(unansweredIdx);
      alert(`คุณยังไม่ได้ตอบข้อที่ ${unansweredIdx + 1} ค่ะ กรุณาเลือกคำตอบให้ครบก่อนส่งนะคะ (เหลืออีก ${questions.length - answeredCount} ข้อ)`);
      return;
    }

    playStageClearSound();
    setSubmitting(true);
    setSubmitted(true);

    let calculatedScore = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correct_option_index) calculatedScore += 1;
    });

    const { data: { user } } = await supabase.auth.getUser();
    const studentId = user?.id || 's-001';
    const resultObj = {
      id: `${testType}-${Date.now()}`,
      user_id: studentId,
      score: calculatedScore,
      total_questions: questions.length,
      answers: userAnswers.map((a) => a ?? -1),
      time_spent_sec: 0,
      completed_at: new Date().toISOString(),
    };

    saveTestResult(testType, resultObj);
    savePartialTestAnswers(testType, []);

    if (user?.id) {
      await saveTestResultToDB(user.id, testType as any, resultObj);
    }
  };

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <StudentSidebar />

      <div className="flex-1 flex flex-col overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD world="QUIZ" coins={coins} score={score} />
        </div>

        <div className="pointer-events-none select-none">
          <div className="absolute top-20 right-10 opacity-90 animate-pixel-float">
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl w-full mx-auto">
          {!isHydrated && (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-[#F8B800]" />
              <p className="text-sm font-arcade text-white drop-shadow-[2px_2px_0_#000]">LOADING QUIZ...</p>
            </div>
          )}

          {isHydrated && isLocked && isValidType && (
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
              <div className="bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[6px_6px_0_#000] max-w-md w-full overflow-hidden">
                <div className="bg-[#C84C0C] border-b-4 border-black px-4 py-3 text-white font-arcade text-xs">
                  🔒 CASTLE LOCKED!
                </div>
                <div className="p-8 text-center space-y-5">
                  <MarioCastle className="w-20 h-20 mx-auto" />
                  <h2 className="text-xl font-black text-black">ด่านทดสอบนี้ยังล็อกอยู่ค่ะ</h2>
                  <p className="text-xs sm:text-sm text-slate-700 font-bold leading-relaxed">
                    {lockConfig[testType]?.reason}
                  </p>
                  <Link
                    href={lockConfig[testType]?.ctaHref ?? '/student/dashboard'}
                    onClick={() => playJumpSound()}
                    className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-lg bg-[#00A800] border-[3px] border-black shadow-[4px_4px_0_#000] text-white font-extrabold text-sm"
                  >
                    🟢 {lockConfig[testType]?.ctaLabel} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {isHydrated && !isLocked && isValidType && (
            <>
              {/* Mario Quiz Castle Header */}
              <div className="bg-[#E52521] border-4 border-black rounded-xl p-6 sm:p-8 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000] text-white flex items-center justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-black text-[#FFD93D] font-arcade text-[10px]">
                    <Clock className="w-3.5 h-3.5" /> NO TIME LIMIT • {questions.length} QUESTIONS
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black drop-shadow-[3px_3px_0_#000]">{title}</h1>
                  <p className="text-xs sm:text-sm font-bold text-[#FFF59D]">
                    เลือกบล็อกคำตอบที่ถูกต้องให้ครบทุกข้อเพื่อพิชิตปราสาท!
                  </p>
                </div>
                <MarioCastle className="hidden sm:block w-16 h-16 shrink-0" />
              </div>

              {loading ? (
                <div className="bg-black/75 border-4 border-black rounded-xl p-10 text-center text-[#F8B800] font-arcade text-xs">
                  LOADING QUESTIONS...
                </div>
              ) : existingResult ? (
                <div className="bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[6px_6px_0_#000] max-w-2xl mx-auto overflow-hidden">
                  <div className="bg-[#00A800] border-b-4 border-black px-5 py-3 text-white font-arcade text-xs">
                    🚩 COURSE CLEAR!
                  </div>
                  <div className="p-8 sm:p-10 text-center space-y-6">
                    <MarioStar className="w-20 h-20 mx-auto animate-bounce" />
                    <h2 className="text-2xl font-black text-black">ส่งคำตอบเรียบร้อย! ★</h2>
                    <div className="p-6 rounded-xl bg-[#F8B800] border-4 border-black shadow-[4px_4px_0_#000]">
                      <p className="text-xs font-arcade text-black mb-1">YOUR SCORE</p>
                      <p className="text-4xl sm:text-5xl font-arcade text-black">
                        {existingResult.score} / {existingResult.total_questions}
                      </p>
                    </div>
                    <Link
                      href="/student/dashboard"
                      onClick={() => playJumpSound()}
                      className="inline-flex items-center justify-center w-full py-4 rounded-lg bg-[#00A800] border-[3px] border-black shadow-[4px_4px_0_#000] text-white font-extrabold text-sm"
                    >
                      🟢 กลับสู่หน้าหลัก WORLD 1
                    </Link>
                  </div>
                </div>
              ) : questions.length === 0 ? (
                <div className="bg-[#FFF8E7] border-4 border-black rounded-xl p-8 text-center shadow-[6px_6px_0_#000]">
                  <SuperMushroom className="w-12 h-12 mx-auto mb-2" />
                  <p className="font-extrabold text-black">ยังไม่มีข้อสอบในชุดนี้ (หรือฐานข้อมูลกำลังพักอยู่)</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  <div className="lg:col-span-3 space-y-4">
                    <div className="bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[6px_6px_0_#000] overflow-hidden">
                      <div className="bg-[#C84C0C] border-b-4 border-black px-5 py-3 text-white font-arcade text-xs flex justify-between">
                        <span>QUESTION {currentIndex + 1} / {questions.length}</span>
                        <span className="text-[#FFD93D]">{userAnswers[currentIndex] !== null ? '★ SELECTED' : 'PICK 1'}</span>
                      </div>
                      <div className="p-6 space-y-5">
                        <p className="text-base sm:text-lg font-extrabold text-black leading-relaxed p-4 rounded-lg bg-white border-[3px] border-black">
                          {questions[currentIndex].question_text}
                        </p>

                        <div className="space-y-3">
                          {questions[currentIndex].options.map((opt, idx) => {
                            const selected = userAnswers[currentIndex] === idx;
                            return (
                              <button
                                key={idx}
                                onClick={() => handleSelectOption(idx)}
                                disabled={submitted}
                                className={`w-full text-left p-4 rounded-lg border-[3px] border-black transition-all font-extrabold text-xs sm:text-sm flex items-center gap-3 cursor-pointer ${
                                  selected
                                    ? 'bg-[#F8B800] text-black shadow-[4px_4px_0_#000] -translate-y-0.5'
                                    : 'bg-white hover:bg-[#FEF08A] text-black shadow-[2px_2px_0_#000]'
                                }`}
                              >
                                <span className="w-8 h-8 rounded border-2 border-black bg-black text-[#FFD93D] font-arcade text-xs flex items-center justify-center shrink-0">
                                  {String.fromCharCode(65 + idx)}
                                </span>
                                <span className="flex-1">{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[4px_4px_0_#000]">
                      <button
                        onClick={() => {
                          playCoinSound();
                          setCurrentIndex((prev) => Math.max(0, prev - 1));
                        }}
                        disabled={currentIndex === 0 || submitted}
                        className="px-5 py-2.5 rounded-lg bg-white border-2 border-black font-extrabold text-xs disabled:opacity-40 cursor-pointer"
                      >
                        ← ข้อก่อนหน้า
                      </button>
                      <span className="font-arcade text-xs text-black">{currentIndex + 1}/{questions.length}</span>
                      <button
                        onClick={() => {
                          playCoinSound();
                          setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
                        }}
                        disabled={currentIndex === questions.length - 1 || submitted}
                        className="px-5 py-2.5 rounded-lg bg-white border-2 border-black font-extrabold text-xs disabled:opacity-40 cursor-pointer"
                      >
                        ข้อถัดไป →
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[6px_6px_0_#000] overflow-hidden sticky top-20">
                      <div className="bg-[#00A800] border-b-4 border-black px-4 py-2.5 text-white font-arcade text-[10px] flex justify-between">
                        <span>STAGE BLOCKS</span>
                        <span>{answeredCount}/{questions.length}</span>
                      </div>
                      <div className="p-4 space-y-4">
                        <div className="grid grid-cols-5 gap-2">
                          {questions.map((_, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                playCoinSound();
                                setCurrentIndex(idx);
                              }}
                              disabled={submitted}
                              className={`aspect-square rounded border-2 border-black font-arcade text-[10px] cursor-pointer ${
                                currentIndex === idx
                                  ? 'bg-[#E52521] text-white scale-105'
                                  : userAnswers[idx] !== null
                                    ? 'bg-[#80D010] text-black'
                                    : 'bg-[#F8B800] text-black'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={handleSubmitTest}
                          disabled={submitting}
                          className={`w-full py-3.5 rounded-lg border-[3px] border-black shadow-[3px_3px_0_#000] text-xs sm:text-sm font-extrabold cursor-pointer ${
                            isAllAnswered ? 'bg-[#00A800] text-white' : 'bg-[#F8B800] text-black'
                          }`}
                        >
                          {submitting
                            ? 'กำลังบันทึก...'
                            : !isAllAnswered
                              ? `ส่งคำตอบ (${answeredCount}/${questions.length})`
                              : '🚩 คว้าธงส่งคำตอบ!'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <MarioGroundStrip />
      </div>
    </div>
  );
}
