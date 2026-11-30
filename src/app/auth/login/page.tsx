'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import {
  QuestionBlock,
  BrickBlock,
  MarioCastle,
  MarioCloud,
  MarioGroundStrip,
  MarioPipe,
} from '@/components/ui/MarioSprites';
import { playJumpSound, playCoinSound, playBumpSound } from '@/lib/sound/marioSound';

export default function LoginPage() {
  const router = useRouter();
  const { loginAsTeacher } = useAuthStore();

  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherError, setTeacherError] = useState('');

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (teacherUsername === 'admin' && teacherPassword === '28962160') {
      playJumpSound();
      setTeacherError('');
      loginAsTeacher('admin@logic.ac.th');
      document.cookie = 'teacher_auth=authenticated; path=/; max-age=86400; SameSite=Strict';
      router.push('/teacher/dashboard');
    } else {
      playBumpSound();
      setTeacherError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }
  };

  return (
    <div className="my-4 border-4 border-black rounded-2xl overflow-hidden shadow-[8px_8px_0_#000] bg-[#5C94FC] relative min-h-[calc(100vh-100px)] flex flex-col justify-between">
      {/* Clouds */}
      <div className="pointer-events-none select-none">
        <div className="absolute top-10 left-10 opacity-90 animate-pixel-float">
          <MarioCloud className="w-24 h-12" />
        </div>
        <div className="absolute top-16 right-12 opacity-90 animate-pixel-float" style={{ animationDelay: '500ms' }}>
          <MarioCloud className="w-28 h-14" />
        </div>
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 pt-8 space-y-5">
        <div className="flex items-center justify-center gap-1.5">
          <BrickBlock size="sm" />
          <QuestionBlock size="sm" />
          <BrickBlock size="sm" />
        </div>

        <div className="w-full max-w-md bg-[#E52521] border-4 border-black rounded-2xl p-2.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
          <div className="bg-white border-[3px] border-black rounded-xl p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-[#FEF08A] border-[3px] border-black shadow-[3px_3px_0_#000] flex items-center justify-center mx-auto mb-2">
                <MarioCastle className="w-11 h-11" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#FEF08A] border-2 border-black text-xs font-bold text-slate-900">
                <ShieldCheck className="w-3.5 h-3.5 text-[#E52521]" /> ระบบผู้ดูแลและครูผู้สอน
              </span>
              <h1 className="font-extrabold text-2xl text-slate-900 pt-1">
                Logic <span className="text-[#E52521]">E-Learning</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">เข้าสู่ระบบสำหรับครูผู้สอน</p>
            </div>

            <form onSubmit={handleTeacherSubmit} className="space-y-4 text-sm">
              <div>
                <label className="font-bold text-slate-800 block mb-1.5 text-xs">ชื่อผู้ใช้ (Username)</label>
                <input
                  type="text"
                  value={teacherUsername}
                  onChange={(e) => setTeacherUsername(e.target.value)}
                  required
                  placeholder="เช่น admin"
                  className="pixel-input w-full p-3 text-sm font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1.5 text-xs">รหัสผ่าน (Password)</label>
                <input
                  type="password"
                  value={teacherPassword}
                  onChange={(e) => setTeacherPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="pixel-input w-full p-3 text-sm font-semibold text-slate-900"
                />
              </div>

              {teacherError && (
                <div className="text-rose-700 text-xs font-bold text-center bg-rose-50 border-2 border-black p-2.5 rounded-xl">
                  ⚠️ {teacherError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,4px_4px_0_#000] active:translate-y-0.5 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <MarioPipe className="w-5 h-6" /> เข้าสู่ระบบครูผู้สอน <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-3 text-center border-t-2 border-dashed border-slate-200">
              <button 
                onClick={() => {
                  playCoinSound();
                  router.push('/student/login');
                }}
                className="text-xs text-slate-600 hover:text-[#E52521] font-bold underline cursor-pointer"
              >
                ← กลับไปหน้าเข้าเรียน (สำหรับนักเรียน)
              </button>
            </div>
          </div>
        </div>
      </div>

      <MarioGroundStrip />
    </div>
  );
}
