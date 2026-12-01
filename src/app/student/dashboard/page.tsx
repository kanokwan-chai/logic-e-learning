'use client';

import { useEffect, useState } from 'react';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { useLessons } from '@/lib/hooks/useSupabaseContent';
import { useStudentAuth } from '@/lib/hooks/useStudentAuth';
import { supabase } from '@/lib/supabase/client';
import { fetchStudentDashboardData, DashboardStudentData } from '@/lib/supabase/db';
import Link from 'next/link';
import {
  BookOpen,
  Gamepad2,
  FileCheck2,
  Target,
  FileBadge,
  Loader2,
  Lock,
} from 'lucide-react';
import LockedAlertModal from '@/components/ui/LockedAlertModal';
import {
  QuestionBlock,
  BrickBlock,
  MarioPipe,
  SuperMushroom,
  MarioStar,
  MarioCloud,
  MarioTopHUD,
  MarioGroundStrip,
  MarioHero,
} from '@/components/ui/MarioSprites';
import {
  playCoinSound,
  playJumpSound,
  playBumpSound,
} from '@/lib/sound/marioSound';

export default function StudentDashboardPage() {
  const [displayName, setDisplayName] = useState('');
  const [className, setClassName] = useState('');
  const [seatNumber, setSeatNumber] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [showLockedAlert, setShowLockedAlert] = useState(false);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [coins, setCoins] = useState(5);
  const [score, setScore] = useState(500);

  const { isHydrated } = useStudentAuth();
  const { completedLessons, preKnowledgeResult, preSkillResult, postKnowledgeResult, postSkillResult, gameResult } = useLearningStore();
  const [dbData, setDbData] = useState<DashboardStudentData | null>(null);

  const { lessons: allLessons, loading } = useLessons();
  const publishedLessons = allLessons.filter((l) => l.published);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCoins(Number(localStorage.getItem('mario_coins') || '5'));
      setScore(Number(localStorage.getItem('mario_score') || '500'));
    }

    async function loadUser() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const user = session?.user;
        if (!user) {
          setIsUserLoading(false);
          return;
        }
        const name = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'นักเรียน';
        setDisplayName(name);
        setAvatarUrl(user.user_metadata?.custom_avatar || user.user_metadata?.avatar_url || user.user_metadata?.picture || '/images/logic-avatar.jpg?v=mario');

        const data = await Promise.race([
          fetchStudentDashboardData(user.id),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
        ]);

        if (data) {
          setDbData(data);
          if (data.className) setClassName(data.className);
          if (data.seatNumber) setSeatNumber(data.seatNumber);
        }
      } catch {
        // Safe fallback so dashboard never hangs
      }
      setIsUserLoading(false);
    }
    loadUser();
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

  const preKnowledgeScore = dbData?.preKnowledgeScore ?? preKnowledgeResult?.score ?? null;
  const preSkillScore = dbData?.preSkillScore ?? preSkillResult?.score ?? null;
  const postKnowledgeScore = dbData?.postKnowledgeScore ?? postKnowledgeResult?.score ?? null;
  const postSkillScore = dbData?.postSkillScore ?? postSkillResult?.score ?? null;
  const gameScore = dbData?.gameScore ?? gameResult?.score ?? null;
  const currentCompletedLessons = dbData?.completedLessons?.length ? dbData.completedLessons : completedLessons;

  const totalTimeSpent = dbData?.totalMinutes ? dbData.totalMinutes * 60 : useLearningStore.getState().totalStudyTimeSec;

  const isPreTestsDone = preKnowledgeScore !== null && preSkillScore !== null;
  const isAllLessonsCompleted = publishedLessons.length > 0
    ? publishedLessons.every((l) => currentCompletedLessons.includes(l.id))
    : currentCompletedLessons.length >= 1;

  const quests = [
    { title: 'ก่อนเรียน (ความรู้)', isDone: preKnowledgeScore !== null, href: '/student/tests/pre_knowledge', isLocked: false },
    { title: 'ก่อนเรียน (ทักษะ)', isDone: preSkillScore !== null, href: '/student/tests/pre_skill', isLocked: preKnowledgeScore === null },
    { title: 'บทเรียนตรรกศาสตร์', isDone: isAllLessonsCompleted, href: '/student/lessons', isLocked: preSkillScore === null },
    { title: 'Digital Board Game Mission', isDone: gameScore !== null, href: '/student/game', isLocked: !isAllLessonsCompleted },
    { title: 'หลังเรียน (ความรู้)', isDone: postKnowledgeScore !== null, href: '/student/tests/post_knowledge', isLocked: gameScore === null },
    { title: 'หลังเรียน (ทักษะ)', isDone: postSkillScore !== null, href: '/student/tests/post_skill', isLocked: postKnowledgeScore === null },
    { title: 'ประเมินความพึงพอใจ', isDone: useLearningStore.getState().surveyCompleted, href: '/student/survey', isLocked: postSkillScore === null },
  ];

  const completedQuestsCount = quests.filter((q) => q.isDone).length;
  const isAllQuestsDone = completedQuestsCount === quests.length;
  const expPercent = Math.round((completedQuestsCount / quests.length) * 100);

  if (!isHydrated || isUserLoading) {
    return (
      <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
        <StudentSidebar />
        <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] gap-4 bg-[#5C94FC]">
          <Loader2 className="w-10 h-10 animate-spin text-[#F8B800]" />
          <p className="text-sm font-arcade text-white drop-shadow-[2px_2px_0_#000]">LOADING WORLD 1...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <StudentSidebar />

      <div className="flex-1 flex flex-col md:h-full overflow-y-auto bg-[#5C94FC] relative">
        {/* Top Mario HUD */}
        <div className="sticky top-0 z-30">
          <MarioTopHUD
            world={`1-${completedQuestsCount + 1}`}
            coins={coins}
            score={score}
            onAddCoin={() => addCoin(1, 100)}
          />
        </div>

        {/* Sky Clouds */}
        <div className="pointer-events-none select-none">
          <div className="absolute top-20 left-10 opacity-90 animate-pixel-float">
            <MarioCloud className="w-24 h-12" />
          </div>
          <div className="absolute top-28 right-12 opacity-90 animate-pixel-float" style={{ animationDelay: '500ms' }}>
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-7">

            {/* Interactive Floating [ ? ] Blocks */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex items-center justify-center gap-1.5">
                <BrickBlock size="sm" />
                <QuestionBlock size="sm" onCoin={() => addCoin(1, 100)} />
                <BrickBlock size="sm" />
                <QuestionBlock size="sm" onCoin={() => addCoin(1, 100)} />
                <BrickBlock size="sm" />
              </div>
              <span className="px-3 py-0.5 rounded bg-black/70 text-[#FFD93D] text-[11px] font-bold">
                👆 กดโหม่งบล็อก [ ? ] เพื่อเก็บเหรียญฟังเสียงมาริโอ้!
              </span>
            </div>

            {/* Super Mario Hero Signboard — Crisp White Inner Card for Easy Reading */}
            <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 sm:p-3.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
              <div className="bg-[#FFFDF9] border-[3px] border-black rounded-xl p-6 sm:p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="w-full md:w-[64%] space-y-4">
                  <div className="inline-flex items-center gap-2 bg-[#FEF08A] text-slate-900 border-2 border-black px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold">
                    <SuperMushroom className="w-4 h-4" />
                    <span>ผู้เล่น: {displayName || 'นักผจญภัย'}</span>
                    {seatNumber && <span>• เลขที่ {seatNumber}</span>}
                    {className && <span>({className})</span>}
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                    Logic <span className="text-[#E52521]">E-Learning</span> ★ แดชบอร์ดนักเรียน
                  </h1>

                  <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-lg">
                    ตะลุยเควสเก็บดาวให้ครบทั้ง 7 ด่าน สะสมเหรียญคะแนนและคว้าธงปลดล็อกเกียรติบัตร!
                  </p>

                  {/* Mario Star Power Meter */}
                  <div className="max-w-md bg-slate-900 p-3 rounded-xl border-[3px] border-black text-white">
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span className="text-[#FFD93D] flex items-center gap-1.5">
                        <MarioStar className="w-4 h-4" /> ความคืบหน้าภารกิจ (STAR POWER)
                      </span>
                      <span className="text-[#80D010]">{completedQuestsCount}/{quests.length} ({expPercent}%)</span>
                    </div>
                    <div className="w-full h-3.5 bg-slate-700 border border-white/40 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#80D010] to-[#F8B800] transition-all duration-300"
                        style={{ width: `${Math.max(expPercent, 8)}%` }}
                      />
                    </div>
                  </div>

                  {/* Mario Action Pipe Buttons */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href={
                        preKnowledgeScore === null
                          ? '/student/tests/pre_knowledge'
                          : preSkillScore === null
                            ? '/student/tests/pre_skill'
                            : !isAllLessonsCompleted
                              ? '/student/lessons'
                              : '/student/game'
                      }
                      onClick={() => playJumpSound()}
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,4px_4px_0_#000] active:translate-y-0.5 text-white font-bold text-sm"
                    >
                      <MarioPipe className="w-5 h-6" />
                      {preKnowledgeScore === null ? (
                        <>มุดท่อไปทำ Pre-test (ความรู้) 📝</>
                      ) : preSkillScore === null ? (
                        <>มุดท่อไปทำ Pre-test (ทักษะ) ✏️</>
                      ) : !isAllLessonsCompleted ? (
                        <>ลุยด่านบทเรียนต่อ 📖</>
                      ) : (
                        <>เข้าเล่น Board Game 🎮</>
                      )}
                    </Link>
                    <Link
                      href={!isPreTestsDone ? '#' : '/student/lessons'}
                      onClick={(e) => {
                        if (!isPreTestsDone) {
                          e.preventDefault();
                          playBumpSound();
                          setShowLockedAlert(true);
                        } else {
                          playCoinSound();
                        }
                      }}
                      className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border-[3px] border-black font-bold text-sm ${
                        !isPreTestsDone
                          ? 'bg-slate-200 text-slate-500 border-dashed cursor-not-allowed'
                          : 'bg-[#F8B800] hover:bg-[#FFE047] shadow-[inset_3px_3px_0_#FFE878,4px_4px_0_#000] active:translate-y-0.5 text-slate-900'
                      }`}
                    >
                      {!isPreTestsDone ? <Lock className="w-4 h-4 text-[#C84C0C]" /> : '🍄'} ดูด่านบทเรียน (Mario Map)
                    </Link>
                  </div>
                </div>

                {/* Player Character Frame */}
                <div className="relative w-36 h-36 sm:w-44 sm:h-44 shrink-0">
                  <div className="w-full h-full rounded-2xl overflow-hidden border-[3px] border-black shadow-[5px_5px_0_#000] bg-[#FEF08A] p-1.5">
                    <img
                      src={avatarUrl || '/images/logic-avatar.jpg?v=mario'}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/images/logic-avatar.jpg?v=mario'; }}
                      alt="Player 1"
                      className="w-full h-full object-cover rounded-xl border-2 border-black"
                    />
                  </div>
                  <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#80D010] text-slate-900 border-2 border-black shadow-[2px_2px_0_#000] px-3 py-0.5 rounded-full font-bold text-xs whitespace-nowrap">
                    ★ PLAYER 1
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col xl:flex-row gap-7">
              {/* Center Column */}
              <div className="flex-1 space-y-6">
                {/* Mario Block Tabs */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link href="/student/dashboard" onClick={() => playCoinSound()} className="px-4 py-2 rounded-lg bg-[#F8B800] border-[3px] border-black shadow-[3px_3px_0_#000] font-extrabold text-xs text-black flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" /> สรุปผลผู้เล่น
                  </Link>
                  <Link
                    href={!isPreTestsDone ? '#' : '/student/lessons'}
                    onClick={(e) => {
                      if (!isPreTestsDone) {
                        e.preventDefault();
                        playBumpSound();
                        setShowLockedAlert(true);
                      } else {
                        playCoinSound();
                      }
                    }}
                    className={`px-4 py-2 rounded-lg border-[3px] border-black shadow-[3px_3px_0_#000] font-extrabold text-xs flex items-center gap-1.5 ${
                      !isPreTestsDone ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-[#00A800] text-white'
                    }`}
                  >
                    {!isPreTestsDone ? <Lock className="w-3.5 h-3.5 text-[#C84C0C]" /> : '🍄'} ด่านบทเรียน
                  </Link>
                  <Link href="/student/tests/pre_knowledge" onClick={() => playCoinSound()} className="px-4 py-2 rounded-lg bg-[#FFF8E7] hover:bg-[#FFD93D] border-[3px] border-black shadow-[3px_3px_0_#000] font-extrabold text-xs text-black flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4 text-[#E52521]" /> แบบทดสอบ
                  </Link>
                  <Link href="/student/badges" onClick={() => playCoinSound()} className="px-4 py-2 rounded-lg bg-[#FFF8E7] hover:bg-[#FFD93D] border-[3px] border-black shadow-[3px_3px_0_#000] font-extrabold text-xs text-black flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-[#C84C0C]" /> ตราสะสม
                  </Link>
                </div>

                {/* 6 Mario Item Box Stat Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { href: '/student/tests/pre_knowledge', emoji: '📝', tag: 'WORLD 1-1', title: 'Pre — ความรู้', value: preKnowledgeScore !== null ? `${preKnowledgeScore}/20` : '—', headerBg: 'bg-[#00A800] text-white' },
                    { href: '/student/tests/pre_skill', emoji: '✏️', tag: 'WORLD 1-2', title: 'Pre — ทักษะ', value: preSkillScore !== null ? `${preSkillScore}/20` : '—', headerBg: 'bg-[#00A800] text-white' },
                    { href: '/student/tests/post_knowledge', emoji: '🏆', tag: 'WORLD 1-5', title: 'Post — ความรู้', value: postKnowledgeScore !== null ? `${postKnowledgeScore}/20` : '—', headerBg: 'bg-[#F8B800] text-black' },
                    { href: '/student/tests/post_skill', emoji: '🎯', tag: 'WORLD 1-6', title: 'Post — ทักษะ', value: postSkillScore !== null ? `${postSkillScore}/20` : '—', headerBg: 'bg-[#E52521] text-white' },
                    { href: '/student/game', emoji: '🎮', tag: 'BONUS GAME', title: 'แต้มบอร์ดเกม', value: gameScore !== null ? `${gameScore} PTS` : '—', headerBg: 'bg-[#C84C0C] text-white' },
                    { href: '/student/badges', emoji: '⭐', tag: 'STARS', title: 'เวลา / เควส', value: `${Math.floor(totalTimeSpent / 60)}m • ${dbData?.questsCompleted ?? completedQuestsCount}/${quests.length}`, headerBg: 'bg-[#F8B800] text-black' },
                  ].map((item) => (
                    <Link
                      key={item.title}
                      href={item.href}
                      onClick={() => playCoinSound()}
                      className="bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[4px_4px_0_#000] hover:-translate-y-1 transition-transform overflow-hidden flex flex-col text-center"
                    >
                      <div className={`${item.headerBg} border-b-[3px] border-black py-1.5 px-2 font-arcade text-[9px]`}>
                        {item.tag}
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col items-center justify-between">
                        <div className="text-2xl mb-1">{item.emoji}</div>
                        <h4 className="font-extrabold text-black text-xs mb-2">{item.title}</h4>
                        <div className="bg-white px-2.5 py-1.5 rounded border-2 border-black font-arcade text-black text-[11px] w-full">
                          {item.value}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Next Quest Mario Box */}
                <div className="bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[6px_6px_0_#000] overflow-hidden">
                  <div className="bg-[#C84C0C] border-b-4 border-black px-5 py-2.5 text-white font-arcade text-[10px] flex items-center justify-between">
                    <span>🚩 NEXT QUEST TARGET</span>
                    <span className="text-[#FFD93D]">GO! ▶</span>
                  </div>
                  <div className="p-5 flex items-center gap-4">
                    <MarioHero className="w-14 h-14 shrink-0 animate-bounce" />
                    <div>
                      <p className="text-black font-black text-base sm:text-lg">
                        &ldquo;{quests.find((q) => !q.isDone && !q.isLocked)?.title || 'เคลียร์ครบทุกด่านแล้ว! 🎉'}&rdquo;
                      </p>
                      <p className="text-xs font-bold text-slate-700 mt-1">
                        สถานะ: <strong>{isAllQuestsDone ? '★ COURSE CLEAR!' : 'กำลังตะลุยด่าน'}</strong> • รางวัลใหญ่: <strong>ใบเกียรติบัตรออนไลน์</strong>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: World 1 Stages & Bonus */}
              <div className="w-full xl:w-[330px] shrink-0 space-y-6">
                <div className="bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[6px_6px_0_#000] overflow-hidden">
                  <div className="bg-[#00A800] border-b-4 border-black px-4 py-2.5 text-white font-arcade text-[10px] flex items-center justify-between">
                    <span>🟢 WORLD 1 STAGES</span>
                    <span>{publishedLessons.length} STAGES</span>
                  </div>
                  <div className="p-4 space-y-2">
                    {loading ? (
                      <div className="flex justify-center p-4">
                        <Loader2 className="w-5 h-5 animate-spin text-[#E52521]" />
                      </div>
                    ) : (
                      publishedLessons.map((les, index) => {
                        const isCompleted = currentCompletedLessons.includes(les.id);
                        const isLocked = !isPreTestsDone;
                        return (
                          <Link
                            key={les.id}
                            href={isLocked ? '#' : `/student/lessons/${les.id}`}
                            onClick={(e) => {
                              if (isLocked) {
                                e.preventDefault();
                                playBumpSound();
                                setShowLockedAlert(true);
                              } else {
                                playJumpSound();
                              }
                            }}
                            className={`flex items-center justify-between p-2.5 rounded-lg border-[2.5px] transition-all ${
                              isLocked
                                ? 'bg-slate-100 border-dashed border-slate-400 text-slate-500 cursor-not-allowed opacity-75'
                                : isCompleted
                                  ? 'bg-[#D9F99D] border-black text-black'
                                  : 'bg-white hover:bg-[#FEF08A] border-black text-black shadow-[2px_2px_0_#000]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`px-1.5 py-0.5 rounded border-2 border-black font-arcade text-[9px] shrink-0 ${
                                  isLocked
                                    ? 'bg-slate-200 text-slate-600'
                                    : isCompleted
                                      ? 'bg-[#80D010] text-black'
                                      : 'bg-[#F8B800] text-black'
                                }`}
                              >
                                {isCompleted ? '★' : `1-${index + 1}`}
                              </span>
                              <span className="text-xs font-extrabold truncate">{les.title}</span>
                            </div>
                            {isLocked ? (
                              <Lock className="w-3.5 h-3.5 text-[#C84C0C] shrink-0 ml-1" />
                            ) : (
                              <span className="font-arcade text-[9px] text-[#00A800] shrink-0 ml-1">▶</span>
                            )}
                          </Link>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Bonus Box */}
                <div className="bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[6px_6px_0_#000] overflow-hidden">
                  <div className="bg-[#F8B800] border-b-4 border-black px-4 py-2.5 text-black font-arcade text-[10px]">
                    🎁 BONUS ITEMS
                  </div>
                  <div className="p-4 space-y-3">
                    <Link
                      href="/student/certificate"
                      onClick={() => playCoinSound()}
                      className="flex items-center gap-3 p-3 rounded-lg bg-white hover:bg-[#FEF08A] border-[2.5px] border-black shadow-[3px_3px_0_#000] transition-all"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#F8B800] border-2 border-black text-black flex items-center justify-center shrink-0">
                        <FileBadge className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-black">รับใบเกียรติบัตร</p>
                        <p className="text-[10px] font-bold text-slate-600">
                          {isAllQuestsDone ? '★ ปลดล็อกแล้ว!' : `สำเร็จแล้ว ${completedQuestsCount}/${quests.length} เควส`}
                        </p>
                      </div>
                    </Link>

                    <Link
                      href="/student/game"
                      onClick={() => playCoinSound()}
                      className="flex items-center gap-3 p-3 rounded-lg bg-white hover:bg-[#FEF08A] border-[2.5px] border-black shadow-[3px_3px_0_#000] transition-all"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#E52521] border-2 border-black text-white flex items-center justify-center shrink-0">
                        <Gamepad2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-black">Digital Board Game</p>
                        <p className="text-[10px] font-bold text-slate-600">ท้าดวลบอร์ดเกมตรรกศาสตร์!</p>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
