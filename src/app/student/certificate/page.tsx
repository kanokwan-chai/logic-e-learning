'use client';
import { useStudentAuth } from '@/lib/hooks/useStudentAuth';

import StudentSidebar from '@/components/layout/StudentSidebar';
import CertificateCanvas from '@/components/student/CertificateCanvas';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { useLearningStore } from '@/lib/store/useLearningStore';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import {
  QuestionBlock,
  BrickBlock,
  SuperMushroom,
  MarioStar,
  MarioCloud,
  MarioCastle,
  MarioTopHUD,
  MarioGroundStrip,
} from '@/components/ui/MarioSprites';
import { playCoinSound, playJumpSound, playPowerUpSound } from '@/lib/sound/marioSound';

export default function CertificatePage() {
  useStudentAuth();
  const { user: authUser } = useAuthStore();
  const { completedLessons, preKnowledgeResult, preSkillResult, postKnowledgeResult, postSkillResult, gameResult, surveyCompleted } = useLearningStore();

  const [studentProfile, setStudentProfile] = useState<{ first_name: string; last_name: string; number: number; class_name: string } | null>(null);
  const [coins, setCoins] = useState(5);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.location.search.includes('preview=1')) {
        setDemoBypass(true);
      }
      setCoins(Number(localStorage.getItem('mario_coins') || '5'));
    }

    async function fetchProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data } = await supabase.from('students').select('*').eq('id', user.id).single();
          if (data) {
            setStudentProfile(data);
          }
        }
      } catch {}
    }
    fetchProfile();
  }, []);

  const quests = [
    { id: 1, world: '1-1', title: 'สอบก่อนเรียน (ความรู้)', isDone: preKnowledgeResult !== null, href: '/student/tests/pre_knowledge' },
    { id: 2, world: '1-2', title: 'สอบก่อนเรียน (ทักษะ)', isDone: preSkillResult !== null, href: '/student/tests/pre_skill' },
    { id: 3, world: '1-3', title: 'เรียนผ่านบทเรียนตรรกศาสตร์', isDone: completedLessons.length >= 1, href: '/student/lessons' },
    { id: 4, world: '1-4', title: 'เคลียร์ Digital Board Game', isDone: gameResult !== null, href: '/student/game' },
    { id: 5, world: '1-5', title: 'สอบหลังเรียน (ความรู้)', isDone: postKnowledgeResult !== null, href: '/student/tests/post_knowledge' },
    { id: 6, world: '1-6', title: 'สอบหลังเรียน (ทักษะ)', isDone: postSkillResult !== null, href: '/student/tests/post_skill' },
    { id: 7, world: '1-7', title: 'แบบประเมินความพึงพอใจ', isDone: surveyCompleted === true, href: '/student/survey' },
  ];

  const completedQuestsCount = quests.filter((q) => q.isDone).length;
  const isAllQuestsDone = completedQuestsCount === 7;

  const [demoBypass, setDemoBypass] = useState(false);
  const showCert = isAllQuestsDone || demoBypass;

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <StudentSidebar />

      <div className="flex-1 flex flex-col overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD
            world="REWARD"
            coins={coins}
            score={completedQuestsCount * 500}
            onAddCoin={() => setCoins((c) => c + 1)}
          />
        </div>

        {/* Clouds */}
        <div className="pointer-events-none select-none">
          <div className="absolute top-20 left-8 opacity-90 animate-pixel-float">
            <MarioCloud className="w-24 h-12" />
          </div>
          <div className="absolute top-24 right-10 opacity-90 animate-pixel-float" style={{ animationDelay: '500ms' }}>
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl w-full mx-auto">
          {/* Interactive [ ? ] Blocks */}
          <div className="flex items-center justify-center gap-1.5">
            <BrickBlock size="sm" />
            <QuestionBlock size="sm" onCoin={() => setCoins((c) => c + 1)} />
            <BrickBlock size="sm" />
          </div>

          {/* Header Banner */}
          <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
            <div className="bg-white border-[3px] border-black rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-[#FEF08A] border-[2.5px] border-black shadow-[3px_3px_0_#000] flex items-center justify-center shrink-0">
                  <MarioStar className="w-9 h-9 animate-bounce" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    🎓 เควสปลดล็อกเกียรติบัตร (Certificate Quest)
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                    เคลียร์เควสให้ครบทั้ง {quests.length} ด่านเพื่อรับใบเกียรติบัตรมาริโอ้ออนไลน์พร้อมดาวน์โหลด PDF
                  </p>
                </div>
              </div>

              <div className="bg-[#D9F99D] border-[2.5px] border-black px-4 py-2 rounded-xl font-bold text-xs sm:text-sm text-slate-900 shrink-0 self-start sm:self-center shadow-[2px_2px_0_#000]">
                ★ สำเร็จ {completedQuestsCount}/{quests.length} ด่าน
              </div>
            </div>
          </div>

          {/* 7 Quests Checklist Card */}
          <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
            <div className="bg-[#FEF08A] border-b-[3px] border-black px-5 py-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                🍄 รายการภารกิจทั้ง 7 ด่าน (World 1 Checklist)
              </span>

              <button
                onClick={() => {
                  playPowerUpSound();
                  setDemoBypass(!demoBypass);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#80D010] hover:bg-[#9BE82B] border-2 border-black text-slate-900 text-xs font-bold shadow-[2px_2px_0_#000] cursor-pointer"
              >
                {demoBypass ? '🔒 ปิดตัวอย่างเกียรติบัตร' : '🍄 กดดูตัวอย่างเกียรติบัตรมาริโอ้'}
              </button>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-3">
              {quests.map((q) => (
                <Link
                  key={q.id}
                  href={q.href}
                  onClick={() => playCoinSound()}
                  className={`p-3.5 rounded-xl border-[2.5px] border-black transition-all flex items-center justify-between ${
                    q.isDone
                      ? 'bg-[#ECFCCB] text-slate-900'
                      : 'bg-slate-50 text-slate-800 hover:bg-[#FEF08A] shadow-[2px_2px_0_#000]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded-lg border-2 border-black font-bold text-xs ${
                        q.isDone ? 'bg-[#80D010] text-slate-900' : 'bg-[#F8B800] text-slate-900'
                      }`}
                    >
                      {q.isDone ? '★' : q.world}
                    </span>
                    <span className="text-xs sm:text-sm font-bold">{q.title}</span>
                  </div>
                  <span className="text-xs font-bold text-[#00A800] shrink-0">
                    {q.isDone ? 'ผ่านแล้ว ✓' : 'ลุยด่าน ▶'}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Certificate Display Area */}
          {showCert ? (
            <CertificateCanvas
              studentName={studentProfile ? `${studentProfile.first_name} ${studentProfile.last_name}` : authUser?.full_name || 'สมชาย รักการเรียน'}
              studentId={studentProfile?.number?.toString() || '1'}
              className={studentProfile?.class_name || 'ปวช.1 ธดท.'}
            />
          ) : (
            <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
              <div className="bg-[#C84C0C] border-b-[3px] border-black px-5 py-3 text-white font-bold text-sm">
                🔒 ปราสาทเกียรติบัตรยังล็อกอยู่!
              </div>
              <div className="p-10 text-center space-y-4">
                <MarioCastle className="w-20 h-20 mx-auto" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">ทำเควสให้ครบเพื่อปลดล็อกเกียรติบัตรมาริโอ้!</h2>
                <p className="text-sm text-slate-600 font-medium max-w-md mx-auto leading-relaxed">
                  คุณเคลียร์ภารกิจไปแล้ว <strong className="text-[#E52521]">{completedQuestsCount} จาก 7 ด่าน</strong> (หรือกดปุ่ม <strong>🍄 กดดูตัวอย่างเกียรติบัตรมาริโอ้</strong> ด้านบนเพื่อชมหน้าตาเกียรติบัตรได้เลย!)
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href={quests.find((q) => !q.isDone)?.href || '/student/lessons'}
                    onClick={() => playJumpSound()}
                    className="px-6 py-3.5 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,4px_4px_0_#000] text-white font-bold text-sm inline-flex items-center gap-2"
                  >
                    🟢 ไปลุยด่านถัดไปเลย <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      playPowerUpSound();
                      setDemoBypass(true);
                    }}
                    className="px-6 py-3.5 rounded-xl bg-[#F8B800] hover:bg-[#FFE047] border-[3px] border-black shadow-[4px_4px_0_#000] text-slate-900 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <SuperMushroom className="w-5 h-5" /> ดูตัวอย่างใบเกียรติบัตร
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <MarioGroundStrip />
      </div>
    </div>
  );
}
