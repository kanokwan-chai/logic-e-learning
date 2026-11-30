'use client';

import { useStudentAuth } from '@/lib/hooks/useStudentAuth';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { useLessons } from '@/lib/hooks/useSupabaseContent';
import { useLearningStore } from '@/lib/store/useLearningStore';
import Link from 'next/link';
import { Clock, ArrowRight, Info, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import LockedAlertModal from '@/components/ui/LockedAlertModal';
import {
  QuestionBlock,
  BrickBlock,
  MarioPipe,
  SuperMushroom,
  MarioStar,
  MarioCloud,
  MarioCastle,
  MarioTopHUD,
  MarioGroundStrip,
  MarioHero,
} from '@/components/ui/MarioSprites';
import {
  playJumpSound,
  playPowerUpSound,
  playBumpSound,
} from '@/lib/sound/marioSound';

export default function LessonsListPage() {
  const { isHydrated } = useStudentAuth();
  const { lessons: allLessons, loading } = useLessons();
  const { completedLessons, preKnowledgeResult, preSkillResult } = useLearningStore();
  const [showLockedAlert, setShowLockedAlert] = useState(false);
  const [previewBypass, setPreviewBypass] = useState(false);

  const [coins, setCoins] = useState(5);
  const [score, setScore] = useState(500);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.location.search.includes('preview=1')) {
        setPreviewBypass(true);
      }
      setCoins(Number(localStorage.getItem('mario_coins') || '5'));
      setScore(Number(localStorage.getItem('mario_score') || '500'));
    }
  }, []);

  const addCoin = (amount = 1, pts = 100) => {
    setCoins((prev) => {
      const next = prev + amount;
      localStorage.setItem('mario_coins', String(next));
      return next;
    });
    setScore((prev) => {
      const next = prev + pts;
      localStorage.setItem('mario_score', String(next));
      return next;
    });
  };

  const lessons = allLessons.filter((l) => l.published);
  const isUnlocked = !!preSkillResult || previewBypass;

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <StudentSidebar />

      {/* Super Mario Sky Blue Overworld */}
      <div className="flex-1 flex flex-col overflow-y-auto bg-[#5C94FC] relative">
        {/* Top Mario HUD */}
        <div className="sticky top-0 z-30">
          <MarioTopHUD
            world="1-MAP"
            coins={coins}
            score={score}
            onAddCoin={() => addCoin(1, 100)}
          />
        </div>

        {/* Clouds */}
        <div className="pointer-events-none select-none overflow-hidden">
          <div className="absolute top-20 left-8 opacity-95 animate-pixel-float">
            <MarioCloud className="w-24 h-12 sm:w-28 sm:h-14" />
          </div>
          <div className="absolute top-28 right-10 opacity-95 animate-pixel-float" style={{ animationDelay: '500ms' }}>
            <MarioCloud className="w-28 h-14 sm:w-32 sm:h-16" />
          </div>
        </div>

        {/* Main Content */}
        <div className="relative z-10 flex-1 px-4 sm:px-6 lg:px-10 pt-6 space-y-7 max-w-5xl w-full mx-auto">
          {/* Interactive Floating Brick & [ ? ] Question Blocks */}
          <div className="flex flex-col items-center gap-2 pt-1">
            <div className="flex items-center justify-center gap-1 sm:gap-1.5">
              <BrickBlock size="md" />
              <QuestionBlock size="md" onCoin={() => addCoin(1, 100)} />
              <BrickBlock size="md" />
              <QuestionBlock size="md" onCoin={() => addCoin(1, 100)} />
              <BrickBlock size="md" />
              <QuestionBlock size="md" onCoin={() => addCoin(1, 100)} />
              <BrickBlock size="md" />
            </div>
            <span className="px-4 py-1 rounded-full bg-white border-2 border-black shadow-[2px_2px_0_#000] text-slate-800 text-xs font-bold">
              👆 ลองกดโหม่งบล็อก [ ? ] ด้านบนเพื่อเก็บเหรียญ & ฟังเสียงมาริโอ้!
            </span>
          </div>

          {/* Crisp, Easy-to-Read Mario Title Card */}
          <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 sm:p-3.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
            <div className="bg-[#FFFDF9] border-[3px] border-black rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
                <div className="w-16 h-16 rounded-xl bg-[#FEF3C7] border-[3px] border-black shadow-[3px_3px_0_#000] flex items-center justify-center shrink-0">
                  <SuperMushroom className="w-11 h-11 animate-bounce" />
                </div>
                <div>
                  <span className="inline-block px-3 py-0.5 rounded-full bg-[#FEF3C7] border-2 border-black text-xs font-bold text-slate-900">
                    🍄 Logic E-Learning • WORLD 1
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
                    แผนที่ด่านบทเรียนตรรกศาสตร์
                  </h1>
                  <p className="text-sm text-slate-600 font-medium mt-1">
                    ตะลุยด่าน WORLD 1-1 ถึง 1-{lessons.length || 5} เก็บเหรียญความรู้และคว้าธงเส้นชัย!
                  </p>
                </div>
              </div>

              <div className="bg-[#D9F99D] border-[3px] border-black px-5 py-2.5 rounded-xl text-center shrink-0 shadow-[3px_3px_0_#000]">
                <div className="text-xs font-bold text-slate-700">ผ่านด่านแล้ว</div>
                <div className="text-xl font-extrabold text-slate-900">
                  {completedLessons.length} / {lessons.length}
                </div>
              </div>
            </div>
          </div>

          {/* Loading */}
          {!isHydrated || loading ? (
            <div className="bg-white border-4 border-black rounded-xl p-10 text-center space-y-3 shadow-[6px_6px_0_#000]">
              <Loader2 className="w-9 h-9 animate-spin text-[#E52521] mx-auto" />
              <p className="font-bold text-sm text-slate-700">กำลังโหลดแผนที่ด่าน WORLD 1...</p>
            </div>
          ) : !isUnlocked ? (
            <div className="bg-white border-4 border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden max-w-2xl mx-auto">
              <div className="bg-[#C84C0C] border-b-4 border-black px-5 py-3 flex items-center justify-between text-white">
                <span className="font-bold text-sm">🔒 ประตูด่าน WORLD 1 ล็อกอยู่!</span>
                <button
                  type="button"
                  onClick={() => {
                    playPowerUpSound();
                    addCoin(5, 500);
                    setPreviewBypass(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#80D010] hover:bg-[#9BE82B] border-2 border-black text-slate-900 text-xs font-bold shadow-[2px_2px_0_#000] cursor-pointer"
                >
                  🍄 กดเก็บเห็ดดูตัวอย่างด่านทันที
                </button>
              </div>

              <div className="p-8 text-center space-y-5">
                <div className="flex justify-center items-center gap-3">
                  <BrickBlock size="md" />
                  <QuestionBlock size="lg" onCoin={() => addCoin(1, 100)} />
                  <BrickBlock size="md" />
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-slate-900">ด่านบทเรียนยังถูกล็อกอยู่!</h2>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-md mx-auto">
                    ต้องผ่านด่าน <strong>แบบทดสอบก่อนเรียน (Pre-test)</strong> ทั้ง 2 ชุดก่อน หรือกดปุ่ม <strong>🍄 เก็บเห็ดดูตัวอย่าง</strong> มุมขวาบนเพื่อเข้าชมหน้าบทเรียนได้เลยค่ะ
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto text-sm font-bold">
                  <div className={`p-3.5 rounded-xl border-[2.5px] border-black ${preKnowledgeResult ? 'bg-[#D9F99D] text-slate-900' : 'bg-slate-50 text-slate-700'}`}>
                    1. Pre-test ความรู้ {preKnowledgeResult ? '✓ ผ่านแล้ว' : '⏳ ยังไม่ทำ'}
                  </div>
                  <div className={`p-3.5 rounded-xl border-[2.5px] border-black ${preSkillResult ? 'bg-[#D9F99D] text-slate-900' : 'bg-slate-50 text-slate-700'}`}>
                    2. Pre-test ทักษะ {preSkillResult ? '✓ ผ่านแล้ว' : '⏳ ยังไม่ทำ'}
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href={!preKnowledgeResult ? '/student/tests/pre_knowledge' : '/student/tests/pre_skill'}
                    onClick={() => playJumpSound()}
                    className="px-7 py-3.5 rounded-xl bg-[#F8B800] hover:bg-[#FFD93D] border-[3px] border-black shadow-[4px_4px_0_#000] active:translate-y-1 text-slate-900 font-bold text-sm inline-flex items-center gap-2"
                  >
                    {!preKnowledgeResult ? '🦘 ไปทำ Pre-test (ความรู้)' : '🦘 ไปทำ Pre-test (ทักษะ)'} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ) : lessons.length === 0 ? (
            <div className="bg-white border-4 border-black rounded-xl p-8 shadow-[6px_6px_0_#000] flex items-start gap-3 text-sm text-slate-800">
              <Info className="w-5 h-5 shrink-0 mt-0.5 text-[#E52521]" />
              <div>
                <p className="font-bold">ยังไม่มีด่านบทเรียนในระบบ</p>
                <p className="text-slate-600 mt-0.5">กรุณารอคุณครูเพิ่มด่านใหม่เร็วๆ นี้</p>
              </div>
            </div>
          ) : (
            /* Connected Stage Nodes */
            <div className="relative space-y-6 pb-4">
              <div className="hidden sm:block absolute left-10 top-8 bottom-8 border-l-[6px] border-dotted border-[#FFD93D] z-0" />

              {lessons.map((lesson, idx) => {
                const isCompleted = completedLessons.includes(lesson.id);
                const isFinalStage = idx === lessons.length - 1;
                const isCurrentHeroStage =
                  !isCompleted &&
                  (idx === 0 || completedLessons.includes(lessons[idx - 1]?.id));

                return (
                  <div
                    key={lesson.id}
                    className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
                  >
                    {/* Left Map Node */}
                    <div className="hidden sm:flex flex-col items-center justify-center w-20 shrink-0">
                      {isCurrentHeroStage && (
                        <div className="-mb-1 animate-bounce">
                          <MarioHero className="w-10 h-10" />
                        </div>
                      )}
                      <div
                        className={`w-14 h-14 rounded-xl border-[3px] border-black shadow-[4px_4px_0_#000] flex flex-col items-center justify-center font-bold text-xs ${
                          isCompleted
                            ? 'bg-[#80D010] text-slate-900'
                            : isFinalStage
                              ? 'bg-[#E52521] text-white'
                              : 'bg-[#F8B800] text-slate-900'
                        }`}
                      >
                        <span>1-{lesson.chapter_number}</span>
                        <span className="text-sm">{isCompleted ? '★' : isFinalStage ? '🏰' : '●'}</span>
                      </div>
                    </div>

                    {/* Crisp White Stage Card */}
                    <div className="flex-1 bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden hover:-translate-y-1 transition-transform">
                      <div
                        className={`px-5 py-2.5 border-b-[3px] border-black flex flex-wrap items-center justify-between gap-2 font-bold text-xs sm:text-sm ${
                          isCompleted
                            ? 'bg-[#00A800] text-white'
                            : isFinalStage
                              ? 'bg-[#C84C0C] text-white'
                              : 'bg-[#FEF08A] text-slate-900'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-0.5 bg-white text-slate-900 border-2 border-black font-bold text-xs rounded-full">
                            ด่านที่ 1-{lesson.chapter_number}
                          </span>
                          {isCompleted && (
                            <span className="px-2.5 py-0.5 bg-[#FFD93D] text-slate-900 border-2 border-black font-bold text-xs rounded-full">
                              🚩 ผ่านด่านแล้ว!
                            </span>
                          )}
                          {isFinalStage && !isCompleted && (
                            <span className="px-2.5 py-0.5 bg-[#FFD93D] text-slate-900 border-2 border-black font-bold text-xs rounded-full">
                              🏰 ด่านปราสาท
                            </span>
                          )}
                        </div>

                        <span className="font-bold text-xs flex items-center gap-1">
                          <Clock className="w-4 h-4" /> {lesson.duration_mins} นาที
                        </span>
                      </div>

                      <div className="p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          <div className="shrink-0 mt-0.5">
                            {isCompleted ? (
                              <MarioStar className="w-11 h-11 animate-pixel-float" />
                            ) : isFinalStage ? (
                              <MarioCastle className="w-12 h-12" />
                            ) : (
                              <QuestionBlock size="md" onCoin={() => addCoin(1, 100)} />
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <h3 className="font-extrabold text-lg sm:text-xl text-slate-900">
                              {lesson.title}
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {lesson.description}
                            </p>
                          </div>
                        </div>

                        <Link
                          href={`/student/lessons/${lesson.id}${previewBypass ? '?preview=1' : ''}`}
                          onClick={() => {
                            playJumpSound();
                            addCoin(1, 50);
                          }}
                          className="w-full md:w-auto px-6 py-3.5 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,4px_4px_0_#000] active:translate-y-0.5 text-white font-bold text-sm shrink-0 flex items-center justify-center gap-2 transition-all"
                        >
                          <MarioPipe className="w-5 h-6 shrink-0" />
                          <span>{isCompleted ? 'ทบทวนด่านนี้' : 'มุดท่อเข้าด่าน!'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <MarioGroundStrip />
      </div>

      <LockedAlertModal
        isOpen={showLockedAlert}
        onClose={() => {
          playBumpSound();
          setShowLockedAlert(false);
        }}
      />
    </div>
  );
}
