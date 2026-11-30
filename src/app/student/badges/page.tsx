'use client';
import { useStudentAuth } from '@/lib/hooks/useStudentAuth';

import StudentSidebar from '@/components/layout/StudentSidebar';
import { MOCK_BADGES } from '@/lib/supabase/mockData';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { Award, Lock, CheckCircle2, ShieldAlert, Crown, Table, Brain, Puzzle, Gamepad2, Sparkles } from 'lucide-react';
import {
  QuestionBlock,
  BrickBlock,
  MarioStar,
  MarioCloud,
  MarioTopHUD,
  MarioGroundStrip,
} from '@/components/ui/MarioSprites';
import { useState } from 'react';
import { playCoinSound } from '@/lib/sound/marioSound';

export default function BadgesPage() {
  useStudentAuth();
  const [coins, setCoins] = useState(5);
  const {
    preKnowledgeResult,
    preSkillResult,
    completedLessons,
    gameResult,
    postKnowledgeResult,
    postSkillResult
  } = useLearningStore();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'ShieldAlert': return ShieldAlert;
      case 'Crown': return Crown;
      case 'Table': return Table;
      case 'Award': return Award;
      case 'Brain': return Brain;
      case 'Puzzle': return Puzzle;
      case 'Gamepad2': return Gamepad2;
      default: return Sparkles;
    }
  };

  const checkIsUnlocked = (badgeId: string) => {
    switch (badgeId) {
      case 'badge-1': return preKnowledgeResult !== null;
      case 'badge-2': return preSkillResult !== null;
      case 'badge-3': return completedLessons.length >= 1;
      case 'badge-4': return gameResult !== null;
      case 'badge-5': return postKnowledgeResult !== null;
      case 'badge-6': return postSkillResult !== null;
      default: return false;
    }
  };

  const unlockedCount = MOCK_BADGES.filter(b => checkIsUnlocked(b.id)).length;
  const headerColors = [
    'bg-[#00A800] text-white',
    'bg-[#F8B800] text-slate-900',
    'bg-[#E52521] text-white',
    'bg-[#C84C0C] text-white',
    'bg-[#00A800] text-white',
    'bg-[#F8B800] text-slate-900',
  ];

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <StudentSidebar />

      <div className="flex-1 flex flex-col overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD
            world="ITEMS"
            coins={coins}
            score={unlockedCount * 300}
            onAddCoin={() => setCoins((c) => c + 1)}
          />
        </div>

        <div className="pointer-events-none select-none">
          <div className="absolute top-20 right-10 opacity-90 animate-pixel-float">
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl w-full mx-auto">
          <div className="flex items-center justify-center gap-1.5">
            <BrickBlock size="sm" />
            <QuestionBlock size="sm" onCoin={() => setCoins((c) => c + 1)} />
            <BrickBlock size="sm" />
          </div>

          <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
            <div className="bg-white border-[3px] border-black rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-[#FEF08A] border-[2.5px] border-black shadow-[3px_3px_0_#000] flex items-center justify-center shrink-0">
                  <MarioStar className="w-9 h-9 animate-bounce" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    🏅 คลังสะสมตราเกียรติยศ ({MOCK_BADGES.length} Badges)
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                    ปลดล็อกไอเทมตราสัญลักษณ์เมื่อเคลียร์ภารกิจและบทเรียนสำเร็จ!
                  </p>
                </div>
              </div>

              <span className="px-4 py-2 rounded-xl bg-[#D9F99D] border-[2.5px] border-black text-slate-900 font-bold text-xs sm:text-sm shrink-0 self-start sm:self-center shadow-[2px_2px_0_#000]">
                ★ ปลดล็อกแล้ว {unlockedCount}/{MOCK_BADGES.length} ตรา
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {MOCK_BADGES.map((badge, index) => {
              const isUnlocked = checkIsUnlocked(badge.id);
              const Icon = getIcon(badge.icon_name);
              const hColor = headerColors[index % headerColors.length];

              return (
                <div
                  key={badge.id}
                  onClick={() => isUnlocked && playCoinSound()}
                  className={`rounded-2xl border-[3px] border-black overflow-hidden transition-all flex flex-col text-center ${
                    isUnlocked
                      ? 'bg-white shadow-[5px_5px_0_#000] hover:-translate-y-1 cursor-pointer'
                      : 'bg-slate-100 opacity-75 shadow-[3px_3px_0_#000]'
                  }`}
                >
                  <div className={`${isUnlocked ? hColor : 'bg-slate-300 text-slate-700'} border-b-[3px] border-black px-4 py-2 font-bold text-xs flex items-center justify-between`}>
                    <span>ITEM #{index + 1}</span>
                    {isUnlocked ? (
                      <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> ปลดล็อกแล้ว</span>
                    ) : (
                      <span className="flex items-center gap-1"><Lock className="w-3.5 h-3.5" /> ล็อกอยู่</span>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col items-center justify-between space-y-3">
                    <div
                      className={`w-20 h-20 rounded-2xl border-[3px] border-black flex items-center justify-center ${
                        isUnlocked
                          ? 'bg-[#FEF08A] text-[#E52521] shadow-[3px_3px_0_#000]'
                          : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      <Icon className="w-10 h-10" />
                    </div>

                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">{badge.name}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{badge.description}</p>
                    </div>

                    <div className="pt-2.5 text-xs text-slate-700 font-bold border-t-2 border-dashed border-slate-200 w-full">
                      🎯 เงื่อนไข: {badge.criteria}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <MarioGroundStrip />
      </div>
    </div>
  );
}
