'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import {
  QuestionBlock,
  BrickBlock,
  MarioPipe,
  SuperMushroom,
  MarioStar,
  MarioCloud,
  MarioGroundStrip,
} from '@/components/ui/MarioSprites';
import { playJumpSound, playCoinSound } from '@/lib/sound/marioSound';

export default function Home() {
  const [coins, setCoins] = useState(0);

  const stages = [
    {
      world: 'WORLD 1-1',
      title: 'แบบทดสอบก่อนเรียน',
      headerBg: 'bg-[#00A800] text-white',
      desc: 'ทำแบบทดสอบก่อนเรียน (Pre-test) เพื่อวัดระดับความรู้และทักษะพื้นฐาน',
      emoji: '🍄',
    },
    {
      world: 'WORLD 1-2',
      title: 'ด่านบทเรียนตรรกศาสตร์',
      headerBg: 'bg-[#F8B800] text-slate-900',
      desc: 'ศึกษาเนื้อหาผ่านสไลด์ วิดีโอ โหม่งบล็อก [?] เก็บเหรียญและคว้าธงเส้นชัย!',
      emoji: '🚩',
    },
    {
      world: 'WORLD 1-3',
      title: 'Digital Board Game',
      headerBg: 'bg-[#C84C0C] text-white',
      desc: 'สนุกกับภารกิจเกมกระดานดิจิทัล ทอยลูกเต๋าไขปริศนาตรรกศาสตร์',
      emoji: '🎲',
    },
    {
      world: 'WORLD 1-4',
      title: 'สอบหลังเรียน & เกียรติบัตร',
      headerBg: 'bg-[#E52521] text-white',
      desc: 'พิชิตแบบทดสอบหลังเรียน ประเมินความพึงพอใจ และรับใบเกียรติบัตรออนไลน์!',
      emoji: '🏰',
    },
  ];

  return (
    <div className="my-4 border-4 border-black rounded-2xl overflow-hidden shadow-[8px_8px_0_#000] bg-[#5C94FC] relative">
      {/* Clouds */}
      <div className="pointer-events-none select-none">
        <div className="absolute top-10 left-8 opacity-95 animate-pixel-float">
          <MarioCloud className="w-28 h-14" />
        </div>
        <div className="absolute top-16 right-10 opacity-95 animate-pixel-float" style={{ animationDelay: '500ms' }}>
          <MarioCloud className="w-32 h-16" />
        </div>
      </div>

      <div className="relative z-10 px-4 sm:px-8 pt-10 space-y-12 max-w-6xl mx-auto">
        {/* Clean High-Contrast Super Mario Title Card */}
        <section className="text-center space-y-6">
          {/* Interactive [ ? ] Blocks */}
          <div className="flex items-center justify-center gap-1.5">
            <BrickBlock size="md" />
            <QuestionBlock size="md" onCoin={() => setCoins((c) => c + 1)} />
            <BrickBlock size="md" />
            <QuestionBlock size="md" onCoin={() => setCoins((c) => c + 1)} />
            <BrickBlock size="md" />
          </div>

          {/* Framed Signboard with Crisp White Inner Board for Easy Reading */}
          <div className="max-w-3xl mx-auto bg-[#C84C0C] border-4 border-black rounded-2xl p-3 sm:p-4 shadow-[inset_0_4px_0_#FCA044,8px_8px_0_#000] relative">
            <span className="absolute top-2.5 left-2.5 w-3 h-3 bg-[#FFD93D] border-2 border-black rounded-sm" />
            <span className="absolute top-2.5 right-2.5 w-3 h-3 bg-[#FFD93D] border-2 border-black rounded-sm" />
            <span className="absolute bottom-2.5 left-2.5 w-3 h-3 bg-[#FFD93D] border-2 border-black rounded-sm" />
            <span className="absolute bottom-2.5 right-2.5 w-3 h-3 bg-[#FFD93D] border-2 border-black rounded-sm" />

            <div className="bg-[#FFFDF9] border-[3px] border-black rounded-xl py-7 px-5 sm:px-10 space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEF3C7] border-2 border-black text-slate-900 font-bold text-xs sm:text-sm">
                <MarioStar className="w-4 h-4" /> วิชาคณิตศาสตร์คอมพิวเตอร์ • เหรียญสะสม ×{String(coins).padStart(2, '0')}
              </div>

              <h1 className="font-arcade font-bold text-3xl sm:text-5xl text-[#E52521] tracking-wide leading-tight">
                Logic <span className="text-[#00A800]">E-Learning</span>
              </h1>

              <p className="text-base sm:text-xl font-bold text-slate-800 leading-relaxed">
                ระบบบทเรียนตรรกศาสตร์และคณิตศาสตร์คอมพิวเตอร์ ปวช.
              </p>
            </div>
          </div>

          {/* Start Menu Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/student/login"
              onClick={() => playJumpSound()}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,4px_4px_0_#000] active:translate-y-1 text-white font-bold text-base flex items-center justify-center gap-2.5"
            >
              <MarioPipe className="w-6 h-7" /> ▶ เริ่มเรียนเลย (เข้าสู่ระบบ)
            </Link>

            <Link
              href="/student/lessons?preview=1"
              onClick={() => playCoinSound()}
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-[#F8B800] hover:bg-[#FFE047] border-[3px] border-black shadow-[inset_3px_3px_0_#FFE878,4px_4px_0_#000] active:translate-y-1 text-slate-900 font-bold text-base flex items-center justify-center gap-2"
            >
              <SuperMushroom className="w-6 h-6" /> ทดลองเข้าด่านบทเรียน
            </Link>

            <Link
              href="/auth/login"
              onClick={() => playCoinSound()}
              className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white hover:bg-[#FFF8E7] border-[3px] border-black shadow-[4px_4px_0_#000] active:translate-y-1 text-slate-900 font-bold text-base flex items-center justify-center gap-2"
            >
              🏰 สำหรับครูผู้สอน <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* World 1 Stages Overview */}
        <section className="space-y-6">
          <div className="text-center">
            <span className="inline-block px-6 py-2 rounded-full bg-white border-[3px] border-black shadow-[3px_3px_0_#000] font-bold text-sm sm:text-base text-slate-900">
              ⭐ เส้นทางผจญภัยทั้ง 4 ด่าน (World 1 Map) ⭐
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {stages.map((st) => (
              <div key={st.world} className="bg-white border-[3px] border-black rounded-xl shadow-[5px_5px_0_#000] overflow-hidden flex flex-col">
                <div className={`${st.headerBg} border-b-[3px] border-black px-4 py-2.5 font-bold text-xs sm:text-sm flex items-center justify-between`}>
                  <span>{st.world}</span>
                  <span className="text-base">{st.emoji}</span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 mb-1.5">{st.title}</h3>
                    <p className="text-sm font-medium text-slate-600 leading-relaxed">{st.desc}</p>
                  </div>
                  <div className="mt-4 pt-2.5 border-t-2 border-dashed border-slate-200 font-bold text-xs text-[#C84C0C]">
                    +1,000 คะแนน ★
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <MarioGroundStrip />
    </div>
  );
}
