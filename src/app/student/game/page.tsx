'use client';

import { useState, useEffect } from 'react';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { useLessons } from '@/lib/hooks/useSupabaseContent';
import { useStudentAuth } from '@/lib/hooks/useStudentAuth';
import { HelpCircle, ExternalLink, BookOpen, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { saveGameResultToDB } from '@/lib/supabase/db';
import type { User } from '@supabase/supabase-js';
import Link from 'next/link';
import {
  SuperMushroom,
  MarioStar,
  MarioCloud,
  MarioCastle,
  MarioTopHUD,
  MarioGroundStrip,
} from '@/components/ui/MarioSprites';
import { playJumpSound, playPowerUpSound } from '@/lib/sound/marioSound';

function hashEmailToNumber(email: string): number {
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = (hash << 5) - hash + email.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 1000000;
}

export default function DigitalBoardGamePage() {
  const { isHydrated } = useStudentAuth();
  const { gameResult, saveGameResult, completedLessons } = useLearningStore();
  const { lessons: allLessons, loading: lessonsLoading } = useLessons();
  const publishedLessons = allLessons.filter((l) => l.published);

  const isAllLessonsCompleted = publishedLessons.length > 0
    ? publishedLessons.every((l) => completedLessons.includes(l.id))
    : completedLessons.length >= 1;

  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [realScore, setRealScore] = useState<number>(gameResult?.score || 0);
  const [previewBypass, setPreviewBypass] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('preview=1')) {
      setPreviewBypass(true);
    }
  }, []);

  useEffect(() => {
    async function loadUserAndScore() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setGoogleUser(user);

        try {
          const { createClient } = await import('@supabase/supabase-js');
          const boardGameClient = createClient(
            'https://mpquqdoccadpxjvufcud.supabase.co',
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1wcXVxZG9jY2FkcHhqdnVmY3VkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2NzMxMTQsImV4cCI6MjEwMTI0OTExNH0.9oc5PP4sNqkmZpTZJDvIQGf2-1c7WU-_AZQ0gBcNKCo'
          );

          const emailOrId = user.email || user.id;
          const studentEmail = emailOrId.includes('@') ? emailOrId : `${emailOrId}@student.local`;
          const studentNum = hashEmailToNumber(studentEmail);

          const { data: exactStudent } = await boardGameClient
            .from('students')
            .select('id, name, number')
            .eq('number', studentNum)
            .maybeSingle();

          let targetStudentId = exactStudent?.id;

          if (!targetStudentId) {
            const { data: currentStudent } = await supabase
              .from('students')
              .select('first_name, last_name')
              .eq('id', user.id)
              .single();

            if (currentStudent) {
              const fullName = `${currentStudent.first_name || ''} ${currentStudent.last_name || ''}`.trim().toLowerCase();
              const { data: bgStudents } = await boardGameClient.from('students').select('id, name');
              const matching = (bgStudents || []).filter(
                (b) => b.name && (
                  b.name.toLowerCase().includes(fullName) ||
                  fullName.includes(b.name.toLowerCase()) ||
                  b.name.toLowerCase().includes((currentStudent.first_name || '').toLowerCase())
                )
              );
              if (matching.length > 0) {
                targetStudentId = matching[0].id;
              }
            }
          }

          if (targetStudentId) {
            const { data: bgResults } = await boardGameClient
              .from('game_results')
              .select('score, level_completed, completed_at')
              .eq('student_id', targetStudentId)
              .order('completed_at', { ascending: false });

            if (bgResults && bgResults.length > 0) {
              const latestScore = Number(bgResults[0].score) || 0;
              const maxScore = Math.max(...bgResults.map((r) => Number(r.score) || 0));
              const finalScore = latestScore > 0 ? latestScore : maxScore;

              if (finalScore > 0) {
                setRealScore(finalScore);
                saveGameResultToDB(user.id, {
                  id: 'game-synced',
                  user_id: user.id,
                  score: finalScore,
                  stages_cleared: 5,
                  attempts: bgResults.length,
                  time_spent_sec: 600,
                  created_at: new Date().toISOString(),
                });
              }
            }
          }
        } catch (e) {
          // fallback
        }
      }
    }

    loadUserAndScore();
  }, []);

  const googleName = googleUser?.user_metadata?.full_name || googleUser?.user_metadata?.name || googleUser?.email?.split('@')[0] || 'นักเรียน';
  const googleId = googleUser?.id || 's-101';

  const handleSaveGameResult = async (gameObj: any) => {
    saveGameResult(gameObj);
    setRealScore(gameObj.score || 0);

    const { data: { user } } = await supabase.auth.getUser();
    const uid = user?.id || googleId;
    if (uid && uid !== 's-101') {
      await saveGameResultToDB(uid, gameObj);
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'BOARD_GAME_COMPLETED') {
        const payload = event.data.payload;
        handleSaveGameResult({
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

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <StudentSidebar />

      <div className="flex-1 flex flex-col md:h-full overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD world="1-GAME" coins={5} score={realScore || gameResult?.score || 0} />
        </div>

        <div className="pointer-events-none select-none">
          <div className="absolute top-20 right-10 opacity-90 animate-pixel-float">
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-3 sm:p-5 lg:p-6">
          <div className="w-full space-y-5 pb-8 max-w-6xl mx-auto">

            {!isHydrated || lessonsLoading ? (
              <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-white" />
                <p className="text-sm font-bold text-white">กำลังโหลดหน้าบอร์ดเกม...</p>
              </div>
            ) : !isAllLessonsCompleted && !previewBypass ? (
              <div className="bg-white border-4 border-black rounded-2xl shadow-[6px_6px_0_#000] max-w-xl mx-auto my-8 overflow-hidden">
                <div className="bg-[#C84C0C] border-b-4 border-black px-5 py-3 flex items-center justify-between text-white">
                  <span className="font-bold text-sm">🔒 ด่านบอร์ดเกมยังล็อกอยู่!</span>
                  <button
                    type="button"
                    onClick={() => {
                      playPowerUpSound();
                      setPreviewBypass(true);
                    }}
                    className="px-3.5 py-1 rounded-lg bg-[#80D010] hover:bg-[#9BE82B] border-2 border-black text-slate-900 text-xs font-bold cursor-pointer"
                  >
                    🍄 กดดูหน้าบอร์ดเกมทันที
                  </button>
                </div>
                <div className="p-8 sm:p-10 bg-white text-center space-y-6">
                  <MarioCastle className="w-20 h-20 mx-auto" />
                  <div className="space-y-2">
                    <h2 className="text-2xl font-extrabold text-slate-900">บอร์ดเกมยังถูกล็อกอยู่! 🎮</h2>
                    <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-md mx-auto">
                      ต้องเคลียร์ด่านบทเรียนตรรกศาสตร์ให้ครบทุกบทก่อน จึงจะเข้าสู่ภารกิจ <strong>Digital Board Game</strong> ได้ค่ะ (หรือกดปุ่มเก็บเห็ดมุมขวาบนเพื่อดูตัวอย่าง)
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FFF8E7] border-2 border-black text-xs sm:text-sm font-bold text-slate-800 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#00A800]" /> ความคืบหน้าด่านบทเรียน:
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#FEF08A] border-2 border-black text-slate-900">
                      {completedLessons.length} / {publishedLessons.length || 5} บท
                    </span>
                  </div>

                  <div className="pt-2">
                    <Link
                      href="/student/lessons"
                      onClick={() => playJumpSound()}
                      className="px-8 py-3.5 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,4px_4px_0_#000] text-white text-sm font-bold inline-flex items-center gap-2"
                    >
                      🟢 ไปลุยบทเรียนต่อ <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Mario Frame Briefing Header */}
                <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
                  <div className="p-5 sm:p-6 bg-white border-[3px] border-black rounded-xl space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="w-14 h-14 rounded-xl bg-[#FEF08A] border-[2.5px] border-black shadow-[3px_3px_0_#000] flex items-center justify-center shrink-0">
                          <SuperMushroom className="w-9 h-9 animate-bounce" />
                        </div>
                        <div>
                          <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900">
                            ภารกิจเกมกระดานตรรกศาสตร์ดิจิทัล (Logic Board Game)
                          </h1>
                          <p className="text-xs sm:text-sm font-medium text-slate-600">ทอยลูกเต๋า ไขรหัสตรรกะ พิชิตคะแนนสูงสุด!</p>
                        </div>
                      </div>

                      <button
                        onClick={() => window.open(`https://digital-board-game-eight.vercel.app/?student_id=${googleId}&name=${encodeURIComponent(googleName)}&autoLogin=true`, '_blank')}
                        className="px-4 py-2.5 rounded-xl bg-[#F8B800] hover:bg-[#FFE047] border-[2.5px] border-black shadow-[3px_3px_0_#000] text-slate-900 text-xs sm:text-sm font-bold inline-flex items-center gap-2 self-start sm:self-center cursor-pointer"
                      >
                        <ExternalLink className="w-4 h-4" /> เล่นแบบเต็มจอ (New Tab)
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs sm:text-sm">
                      <div className="p-3.5 rounded-xl bg-[#FFF8E7] border-2 border-black">
                        <p className="font-bold text-slate-900">🎯 เป้าหมายภารกิจ (Goal)</p>
                        <p className="text-xs text-slate-600 mt-1">พิชิตเกมกระดาน ไขรหัสตรรกะในแต่ละช่องให้ครบ 5 ด่าน</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#FFF8E7] border-2 border-black">
                        <p className="font-bold text-slate-900">💡 เทคนิคช่วยจำ (Tips)</p>
                        <p className="text-xs text-slate-600 mt-1">จำกฎ AND (จริงทั้งคู่), OR (เท็จทั้งคู่), IF-THEN ให้แม่น!</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#D9F99D] border-2 border-black">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-slate-900 flex items-center gap-1">
                            <MarioStar className="w-4 h-4" /> คะแนนที่เล่นได้จริง
                          </p>
                          <span className="text-[10px] bg-white text-slate-900 border border-black px-2 py-0.5 rounded-full font-bold">
                            ตรงกับในเกม
                          </span>
                        </div>
                        <p className="text-lg font-extrabold text-slate-900 mt-1">
                          {realScore > 0 ? `${realScore} คะแนน` : gameResult ? `${gameResult.score} คะแนน` : '0 คะแนน'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mobile Tip */}
                <div className="md:hidden p-3.5 rounded-xl bg-[#FEF08A] border-2 border-black text-slate-900 text-xs font-semibold flex items-start gap-2.5">
                  <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#C84C0C]" />
                  <p>
                    <strong>คำแนะนำ:</strong> แนะนำให้เล่นผ่าน <strong>คอมพิวเตอร์</strong> หรือ <strong>แท็บเล็ต</strong> หรือกดปุ่มเล่นแบบเต็มจอด้านบนครับ
                  </p>
                </div>

                {/* Embedded Digital Board Game Container (Game inside iframe is 100% untouched!) */}
                <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
                  <div className="bg-[#00A800] border-b-[3px] border-black px-5 py-2.5 text-white flex items-center justify-between">
                    <span className="font-bold text-xs sm:text-sm flex items-center gap-2">
                      🎲 หน้าต่างเกมกระดาน Digital Board Game
                    </span>
                    <button
                      onClick={() => window.open(`https://digital-board-game-eight.vercel.app/?student_id=${googleId}&name=${encodeURIComponent(googleName)}&autoLogin=true`, 'game_window')}
                      className="px-3 py-1 rounded-lg bg-[#FFD93D] border-2 border-black text-xs font-bold text-slate-900 hover:bg-white flex items-center gap-1 cursor-pointer"
                    >
                      เปิดหน้าต่างใหม่ <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-2 sm:p-3 bg-slate-900">
                    <div className="w-full h-[650px] sm:h-[750px] md:h-[820px] lg:h-[860px] rounded-xl overflow-hidden border-2 border-black bg-slate-900 relative">
                      <iframe
                        src={`https://digital-board-game-eight.vercel.app/?student_id=${googleId}&name=${encodeURIComponent(googleName)}&autoLogin=true`}
                        title="Digital Board Game Mission"
                        className="w-full h-full border-0 absolute inset-0 z-10"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                        allowFullScreen
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

          </div>
        </div>

        <MarioGroundStrip />
      </div>
    </div>
  );
}
