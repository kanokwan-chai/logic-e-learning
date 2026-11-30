'use client';

import { use, useState, useEffect } from 'react';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { useLessons } from '@/lib/hooks/useSupabaseContent';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { useStudentAuth } from '@/lib/hooks/useStudentAuth';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { saveLessonCompletionToDB } from '@/lib/supabase/db';
import {
  ArrowLeft,
  ArrowRight,
  Video,
  Presentation,
  AlertCircle,
  Loader2,
  Gamepad2,
  ExternalLink,
} from 'lucide-react';
import {
  QuestionBlock,
  BrickBlock,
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
  playPipeSound,
  playPowerUpSound,
  playStageClearSound,
} from '@/lib/sound/marioSound';

export default function LessonDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { lessons: allLessons, loading } = useLessons();
  const { completedLessons, completeLesson, preKnowledgeResult, preSkillResult, saveGameResult } = useLearningStore();

  const lessons = allLessons.filter((l) => l.published);

  const lessonIndex = lessons.findIndex((l) => l.id === resolvedParams.id);
  const lesson = lessonIndex !== -1 ? lessons[lessonIndex] : undefined;
  const nextLesson = lessonIndex !== -1 && lessonIndex < lessons.length - 1 ? lessons[lessonIndex + 1] : undefined;

  const isCompleted = lesson ? completedLessons.includes(lesson.id) : false;
  const { isHydrated } = useStudentAuth();
  const [canFinish, setCanFinish] = useState(true);
  const [previewBypass, setPreviewBypass] = useState(false);

  const [coins, setCoins] = useState(5);
  const [score, setScore] = useState(500);
  const [hitObjectives, setHitObjectives] = useState<Record<number, boolean>>({});
  const [justCleared, setJustCleared] = useState(false);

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

  useEffect(() => {
    if (isCompleted) {
      setCanFinish(true);
    }
  }, [isCompleted]);

  const [googleUser, setGoogleUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setGoogleUser(user);
    });
  }, []);

  const googleName = googleUser?.user_metadata?.full_name || googleUser?.user_metadata?.name || googleUser?.email?.split('@')[0] || 'นักเรียน';
  const googleId = googleUser?.id || 's-101';

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'BOARD_GAME_COMPLETED') {
        const payload = event.data.payload;
        saveGameResult({
          id: `game-${Date.now()}`,
          user_id: googleId,
          score: payload.score || 0,
          time_spent_sec: payload.timeSpent || 600,
          attempts: payload.attempts || 1,
          stages_cleared: payload.stagesCleared || 5,
          created_at: new Date().toISOString(),
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [googleId, saveGameResult]);

  const handleFinishLesson = async () => {
    playStageClearSound();
    addCoin(10, 1000);
    setJustCleared(true);

    if (lesson) {
      completeLesson(lesson.id);
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        await saveLessonCompletionToDB(user.id, lesson.id);
      }
    }
  };

  const isBoardGameUrl = (url: string) => {
    if (!url) return false;
    return url.includes('digital-board-game') || url.includes('board-game');
  };

  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('canva.com') && url.includes('/view') && !url.includes('?embed')) {
      return url.split('/view')[0] + '/view?embed';
    }
    if (url.includes('drive.google.com') && url.includes('/view')) {
      return url.replace('/view', '/preview');
    }
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1].split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1].split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (isBoardGameUrl(url)) {
      const cleanUrl = url.split('?')[0].replace(/\/$/, '');
      return `${cleanUrl}/?student_id=${encodeURIComponent(googleId)}&name=${encodeURIComponent(googleName)}&autoLogin=true`;
    }
    return url;
  };

  if (loading || !isHydrated) {
    return (
      <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
        <StudentSidebar />
        <div className="flex-1 flex flex-col justify-center items-center p-12 bg-[#5C94FC] gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-white" />
          <p className="font-bold text-sm text-white">กำลังโหลดด่านบทเรียน...</p>
        </div>
      </div>
    );
  }

  if (!preSkillResult && !previewBypass) {
    return (
      <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
        <StudentSidebar />
        <div className="flex-1 overflow-y-auto p-6 bg-[#5C94FC] flex items-center justify-center">
          <div className="bg-white border-4 border-black rounded-2xl shadow-[6px_6px_0_#000] max-w-xl w-full overflow-hidden">
            <div className="bg-[#C84C0C] border-b-4 border-black px-5 py-3 flex items-center justify-between text-white">
              <span className="font-bold text-sm">🔒 ด่านนี้ยังล็อกอยู่!</span>
              <button
                type="button"
                onClick={() => {
                  playPowerUpSound();
                  setPreviewBypass(true);
                }}
                className="px-3.5 py-1 rounded-lg bg-[#80D010] border-2 border-black text-slate-900 text-xs font-bold cursor-pointer"
              >
                🍄 เปิดโหมดดูด่านนี้ทันที
              </button>
            </div>
            <div className="p-8 text-center space-y-5">
              <SuperMushroom className="w-16 h-16 mx-auto animate-bounce" />
              <h2 className="text-2xl font-extrabold text-slate-900">ด่านนี้ยังถูกล็อกอยู่!</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                ต้องทำ <strong>แบบทดสอบวัดทักษะก่อนเรียน (Pre-test)</strong> ให้เสร็จก่อน หรือกดปุ่มเก็บเห็ดมุมขวาบนเพื่อดูตัวอย่างได้เลยค่ะ
              </p>
              <Link
                href={!preKnowledgeResult ? '/student/tests/pre_knowledge' : '/student/tests/pre_skill'}
                onClick={() => playJumpSound()}
                className="px-8 py-3.5 rounded-xl bg-[#F8B800] border-[3px] border-black shadow-[4px_4px_0_#000] text-slate-900 text-sm font-bold inline-flex items-center gap-2"
              >
                {!preKnowledgeResult ? '🦘 ไปทำ Pre-test (ความรู้)' : '🦘 ไปทำ Pre-test (ทักษะ)'} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
        <StudentSidebar />
        <div className="flex-1 overflow-y-auto p-8 bg-[#5C94FC]">
          <div className="bg-white border-4 border-black rounded-xl p-6 shadow-[6px_6px_0_#000] flex items-start gap-3 text-sm text-slate-800 max-w-xl mx-auto">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#E52521]" />
            <div>
              <p className="font-bold">ไม่พบบทเรียนนี้</p>
              <p className="mt-0.5 text-slate-600">บทเรียนอาจยังไม่ได้รับการเผยแพร่จากครู</p>
              <Link
                href={previewBypass ? '/student/lessons?preview=1' : '/student/lessons'}
                onClick={() => playPipeSound()}
                className="mt-3 inline-flex items-center gap-1.5 text-[#E52521] font-bold hover:underline"
              >
                <ArrowLeft className="w-4 h-4" /> กลับสู่แผนที่บทเรียน
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isGameMedia = lesson.video_url ? isBoardGameUrl(lesson.video_url) : false;

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <StudentSidebar />

      <div className="flex-1 flex flex-col overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD
            world={`1-${lesson.chapter_number}`}
            coins={coins}
            score={score}
            onAddCoin={() => addCoin(1, 100)}
          />
        </div>

        <div className="pointer-events-none select-none">
          <div className="absolute top-20 right-8 opacity-90 animate-pixel-float">
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 px-4 sm:px-6 lg:px-10 pt-6 space-y-6 max-w-5xl w-full mx-auto">
          {/* Back Pipe Button */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <Link
              href={previewBypass ? '/student/lessons?preview=1' : '/student/lessons'}
              onClick={() => playPipeSound()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,3px_3px_0_#000] active:translate-y-0.5 text-xs sm:text-sm font-bold text-white"
            >
              <ArrowLeft className="w-4 h-4" /> 🟢 มุดท่อกลับแผนที่ WORLD 1
            </Link>

            <div className="flex items-center gap-1.5">
              <BrickBlock size="sm" />
              <QuestionBlock size="sm" onCoin={() => addCoin(1, 100)} />
              <BrickBlock size="sm" />
            </div>
          </div>

          {/* Crisp High-Contrast Stage Banner */}
          <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 sm:p-3.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
            <div className="bg-[#FFFDF9] border-[3px] border-black rounded-xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3.5 py-1 rounded-full bg-[#FEF08A] border-2 border-black text-slate-900 font-bold text-xs">
                    🍄 ด่านที่ 1-{lesson.chapter_number}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-slate-100 border-2 border-black text-slate-800 font-bold text-xs">
                    ⏱ {lesson.duration_mins} นาที
                  </span>
                  {isCompleted && (
                    <span className="px-3 py-1 rounded-full bg-[#D9F99D] border-2 border-black text-slate-900 font-bold text-xs">
                      🚩 ผ่านด่านแล้ว!
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                  {lesson.title}
                </h1>
                {lesson.description && (
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {lesson.description}
                  </p>
                )}
              </div>

              <div className="hidden sm:flex flex-col items-center shrink-0">
                <SuperMushroom className="w-14 h-14 animate-bounce" />
              </div>
            </div>
          </div>

          {/* 1. Interactive [ ? ] Block Objectives */}
          {lesson.objectives.length > 0 && (
            <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
              <div className="bg-[#FEF08A] border-b-[3px] border-black px-5 py-3 flex items-center justify-between">
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <span className="bg-[#F8B800] border-2 border-black text-slate-900 px-2 py-0.5 rounded font-bold text-xs">?</span>
                  1. วัตถุประสงค์การเรียนรู้ประจำด่าน (กดบล็อก [?] เพื่อเก็บเหรียญเช็กภารกิจ!)
                </h3>
              </div>
              <ul className="p-5 space-y-3">
                {lesson.objectives.map((obj, idx) => (
                  <li
                    key={idx}
                    className={`p-3.5 rounded-xl border-2 border-black flex items-center gap-3.5 transition-colors ${hitObjectives[idx] ? 'bg-[#ECFCCB]' : 'bg-slate-50'
                      }`}
                  >
                    <QuestionBlock
                      size="sm"
                      used={!!hitObjectives[idx]}
                      onCoin={() => {
                        addCoin(1, 100);
                        setHitObjectives((prev) => ({ ...prev, [idx]: true }));
                      }}
                    />
                    <span className="text-sm font-semibold text-slate-800 leading-relaxed">
                      {obj}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 2. Slide Block */}
          {lesson.slide_url && (
            <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
              <div className="bg-[#C84C0C] border-b-[3px] border-black px-5 py-3 text-white flex items-center gap-2">
                <Presentation className="w-5 h-5 text-[#FFD93D]" />
                <h3 className="font-bold text-sm sm:text-base">
                  2. สไลด์ประกอบการสอน
                </h3>
              </div>
              <div className="p-4">
                <div className="w-full h-[460px] rounded-xl overflow-hidden bg-slate-900 border-[3px] border-black">
                  <iframe
                    src={getEmbedUrl(lesson.slide_url)}
                    title="สไลด์การสอน"
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          )}

          {/* 3. Video / Audio / Game */}
          {lesson.video_url && (
            <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
              <div className="bg-[#00A800] border-b-[3px] border-black px-5 py-3 text-white flex items-center justify-between gap-2">
                <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                  {isGameMedia ? (
                    <>
                      <Gamepad2 className="w-5 h-5 text-[#FFD93D]" /> 3. ภารกิจเกมกระดานตรรกศาสตร์ดิจิทัล (Digital Board Game)
                    </>
                  ) : (
                    <>
                      <Video className="w-5 h-5 text-[#FFD93D]" /> 3. สื่อวิดีโอประกอบการเรียนรู้
                    </>
                  )}
                </h3>
                {isGameMedia && (
                  <button
                    type="button"
                    onClick={() => window.open(getEmbedUrl(lesson.video_url), 'board_game_window')}
                    className="px-3.5 py-1 rounded-lg bg-[#FFD93D] border-2 border-black text-xs font-bold text-slate-900 hover:bg-white flex items-center gap-1 cursor-pointer"
                  >
                    เปิดหน้าต่างใหม่ <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="p-4">
                <div className={`w-full ${isGameMedia ? 'h-[500px] sm:h-[650px] md:h-[700px]' : 'aspect-video'} rounded-xl overflow-hidden bg-black border-[3px] border-black flex items-center justify-center relative`}>
                  {lesson.video_url.toLowerCase().endsWith('.mp3') || lesson.video_url.toLowerCase().endsWith('.wav') ? (
                    <div className="w-full p-8 bg-slate-900 h-full flex flex-col items-center justify-center space-y-4">
                      <Video className="w-12 h-12 text-[#FFD93D]" />
                      <audio controls src={lesson.video_url} className="w-full max-w-md" />
                    </div>
                  ) : lesson.video_url.toLowerCase().endsWith('.mp4') || lesson.video_url.toLowerCase().endsWith('.webm') ? (
                    <video controls src={lesson.video_url} className="w-full h-full object-contain bg-black" />
                  ) : (
                    <iframe
                      src={getEmbedUrl(lesson.video_url)}
                      title={isGameMedia ? 'Digital Board Game' : 'สื่อประกอบการเรียนรู้'}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. Super Mario Goal Flagpole */}
          <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
            <div className="bg-[#FEF08A] border-b-[3px] border-black px-5 py-3 flex items-center justify-between">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                🚩 4. เส้นชัยเสาธงประจำด่าน (Course Clear!)
              </h3>
              {(isCompleted || justCleared) && (
                <span className="font-bold text-xs bg-[#80D010] border-2 border-black px-3 py-0.5 rounded-full text-slate-900">
                  +1,000 คะแนน!
                </span>
              )}
            </div>

            <div className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Flagpole Mini-Scene */}
              <div className="flex items-end gap-4 bg-[#5C94FC] border-[3px] border-black rounded-xl px-6 pt-6 pb-3 min-w-[230px] justify-center relative overflow-hidden">
                <div className="relative flex flex-col items-center">
                  <div className="w-4 h-4 rounded-full bg-[#FFD93D] border-2 border-black z-10" />
                  <div className="w-2 h-28 bg-[#80D010] border-x-2 border-black relative">
                    <div
                      className={`absolute left-1.5 px-2.5 py-0.5 bg-[#E52521] border-2 border-black text-white font-bold text-[10px] whitespace-nowrap rounded-r transition-all duration-700 ${isCompleted || justCleared ? 'top-1' : 'bottom-2'
                        }`}
                    >
                      ★ GOAL!
                    </div>
                  </div>
                  <BrickBlock size="sm" />
                </div>

                <MarioHero className={`w-12 h-12 ${(isCompleted || justCleared) ? 'animate-bounce' : ''}`} />
                <MarioCastle className="w-16 h-16" />
              </div>

              {/* Action Controls */}
              <div className="flex-1 space-y-4 text-center md:text-left">
                <div>
                  <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center justify-center md:justify-start gap-2">
                    {(isCompleted || justCleared) ? (
                      <>
                        <MarioStar className="w-7 h-7 animate-spin" /> ยินดีด้วย! คุณเคลียร์ด่านที่ 1-{lesson.chapter_number} แล้ว!
                      </>
                    ) : (
                      <>พร้อมคว้าธงผ่านด่านที่ {lesson.chapter_number} หรือยัง?</>
                    )}
                  </h4>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {(isCompleted || justCleared)
                      ? 'ระบบบันทึกการผ่านด่านเรียบร้อยแล้ว กดปุ่มท่อเขียวเพื่อลุยด่านต่อไปได้เลย!'
                      : 'เมื่อศึกษาเนื้อหาครบแล้ว กดปุ่มกระโดดแตะเสาธงด้านล่างเพื่อฟังเพลงผ่านด่านมาริโอ้และบันทึกคะแนน!'}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={handleFinishLesson}
                    disabled={!canFinish}
                    className={`w-full sm:w-auto px-6 py-3.5 rounded-xl border-[3px] border-black font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all shadow-[4px_4px_0_#000] active:translate-y-1 ${isCompleted || justCleared
                        ? 'bg-[#80D010] hover:bg-[#9BE82B] text-slate-900'
                        : 'bg-[#E52521] hover:bg-[#FF3B36] text-white'
                      }`}
                  >
                    {isCompleted || justCleared ? (
                      <>🚩 แตะเสาธงซ้ำ (ฟังเพลงผ่านด่าน!)</>
                    ) : (
                      <>🦘 กระโดดแตะเสาธงผ่านด่าน! (GOAL!)</>
                    )}
                  </button>

                  {(isCompleted || justCleared) && nextLesson && (
                    <Link
                      href={`/student/lessons/${nextLesson.id}${previewBypass ? '?preview=1' : ''}`}
                      onClick={() => playPipeSound()}
                      className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,4px_4px_0_#000] text-white text-sm font-bold flex items-center justify-center gap-2"
                    >
                      🟢 ไปด่านที่ 1-{nextLesson.chapter_number} <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <MarioGroundStrip />
      </div>
    </div>
  );
}
