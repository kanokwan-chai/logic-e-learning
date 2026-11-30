'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import {
  QuestionBlock,
  BrickBlock,
  SuperMushroom,
  MarioCloud,
  MarioGroundStrip,
} from '@/components/ui/MarioSprites';
import { playJumpSound, playCoinSound } from '@/lib/sound/marioSound';

export default function StudentLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.replace('/student/dashboard');
      }
    });
  }, [router]);

  const handleGoogleLogin = async () => {
    playJumpSound();
    setError('');
    setLoading(true);
    const fallback = setTimeout(() => setLoading(false), 5000);

    try {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/session-handler`,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account',
          },
        },
      });
      if (authError) {
        clearTimeout(fallback);
        setError(`เกิดข้อผิดพลาด: ${authError.message}`);
        setLoading(false);
      }
    } catch (e) {
      clearTimeout(fallback);
      setError(`ไม่สามารถเชื่อมต่อได้: ${String(e)}`);
      setLoading(false);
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
                <SuperMushroom className="w-10 h-10 animate-bounce" />
              </div>
              <h1 className="font-extrabold text-2xl sm:text-3xl text-slate-900">
                Logic <span className="text-[#E52521]">E-Learning</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                เข้าสู่ระบบนักเรียนด้วยบัญชี Google เพื่อบันทึกความคืบหน้า
              </p>
            </div>

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-[#F8B800] hover:bg-[#FFE047] border-[3px] border-black shadow-[4px_4px_0_#000] active:translate-y-0.5 text-slate-900 text-sm font-bold disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-slate-900" />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-white border-2 border-black flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                </div>
              )}
              <span>{loading ? 'กำลังเชื่อมต่อ...' : 'เข้าสู่ระบบด้วย Google'}</span>
              {!loading && <span className="ml-auto font-bold">▶</span>}
            </button>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border-2 border-black text-xs text-rose-700 font-bold">
                ⚠️ {error}
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: '🍄', label: 'ด่านบทเรียน', bg: 'bg-[#FEF08A]' },
                { icon: '🎲', label: 'บอร์ดเกม', bg: 'bg-[#D9F99D]' },
                { icon: '🏆', label: 'เกียรติบัตร', bg: 'bg-[#FFF8E7]' },
              ].map((item) => (
                <div key={item.label} className={`p-3 rounded-xl ${item.bg} border-2 border-black text-center space-y-1`}>
                  <span className="text-lg block">{item.icon}</span>
                  <p className="text-xs font-bold text-slate-900">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 text-center border-t-2 border-dashed border-slate-200">
              <button
                onClick={() => {
                  playCoinSound();
                  router.push('/auth/login');
                }}
                className="text-xs text-slate-600 hover:text-[#E52521] font-bold underline cursor-pointer"
              >
                สำหรับคุณครูผู้สอน (Teacher Login) →
              </button>
            </div>
          </div>
        </div>
      </div>

      <MarioGroundStrip />
    </div>
  );
}
