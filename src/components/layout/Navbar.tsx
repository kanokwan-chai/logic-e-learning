'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { Bell, LogOut, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { useAnnouncements } from '@/lib/hooks/useSupabaseContent';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { SuperMushroom, MarioStar } from '@/components/ui/MarioSprites';
import {
  playCoinSound,
  playJumpSound,
  toggleMarioBGM,
  toggleSfxMute,
  isBgmPlaying,
  isSfxMuted,
  initMarioAudioSettings,
} from '@/lib/sound/marioSound';

export default function Navbar() {
  const pathname = usePathname();
  const { logout } = useAuthStore();
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const { announcements } = useAnnouncements();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [bgm, setBgm] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    initMarioAudioSettings();
    setBgm(isBgmPlaying());
    setMuted(isSfxMuted());
    const syncAudio = () => {
      setBgm(isBgmPlaying());
      setMuted(isSfxMuted());
    };
    window.addEventListener('mario-audio-change', syncAudio);

    const saved = localStorage.getItem('dismissed_announcements');
    if (saved) {
      try {
        setDismissedIds(JSON.parse(saved));
      } catch (e) { }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) setGoogleUser(session.user);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setGoogleUser(session?.user ?? null);
    });

    return () => {
      window.removeEventListener('mario-audio-change', syncAudio);
      listener.subscription.unsubscribe();
    };
  }, []);

  const displayName = googleUser?.user_metadata?.full_name
    || googleUser?.user_metadata?.name
    || googleUser?.email?.split('@')[0]
    || 'นักเรียน';

  const isTeacher = pathname.startsWith('/teacher');

  const avatarUrl = googleUser?.user_metadata?.custom_avatar
    || (isTeacher ? '/images/teacher-avatar.jpg?v=mario' : null)
    || googleUser?.user_metadata?.avatar_url
    || googleUser?.user_metadata?.picture
    || `https://api.dicebear.com/7.x/initials/svg?seed=${displayName}`;

  const handleLogout = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const currentState = useLearningStore.getState();
      if (currentState.isHydrated && (currentState.completedLessons.length > 0 || currentState.preKnowledgeResult !== null)) {
        await supabase.from('students').update({
          progress_data: currentState,
        }).eq('id', session.user.id);
      }
    }

    await supabase.auth.signOut();
    logout();
    window.location.href = '/student/login';
  };

  const activeAnnouncements = announcements.filter(a => !dismissedIds.includes(a.id));
  const recentAnnouncements = activeAnnouncements.slice(0, 3);

  const handleDismiss = (id: string) => {
    const newDismissed = [...dismissedIds, id];
    setDismissedIds(newDismissed);
    localStorage.setItem('dismissed_announcements', JSON.stringify(newDismissed));
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#E52521] border-b-4 border-black shadow-[inset_0_4px_0_#FF7370,0_4px_0_#000]">
      <div className="w-full h-20 flex items-center justify-between gap-2 px-4 sm:px-6 max-w-[1600px] mx-auto">
        {/* Clean, Easy-to-Read Brand Logo: Logic E-Learning */}
        <Link
          href="/"
          onClick={() => playCoinSound()}
          className="flex items-center gap-3 group min-w-0"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-[#F8B800] border-[3px] border-black shadow-[inset_3px_3px_0_#FFE878,3px_3px_0_#000] flex items-center justify-center group-hover:-translate-y-0.5 transition-transform">
            <SuperMushroom className="w-8 h-8 sm:w-9 sm:h-9" />
          </div>
          <div className="min-w-0 flex-1 bg-white px-3.5 py-1.5 rounded-xl border-[2.5px] border-black shadow-[3px_3px_0_#000]">
            <div className="flex items-center gap-2">
              <span className="font-arcade font-bold text-base sm:text-xl text-slate-900 tracking-tight whitespace-nowrap leading-none">
                Logic <span className="text-[#E52521]">E-Learning</span>
              </span>
              <span className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 bg-[#80D010] border-2 border-black rounded-full text-[11px] font-bold text-slate-900">
                <MarioStar className="w-3.5 h-3.5" /> {isTeacher ? 'TEACHER' : 'WORLD 1'}
              </span>
            </div>
            <span className="text-[11px] text-slate-600 font-semibold block truncate mt-0.5">
              ระบบเรียนรู้ตรรกศาสตร์ ปวช.
            </span>
          </div>
        </Link>

        {/* Right Global Audio + Profile Controls */}
        <div className="flex items-center gap-2 shrink-0 pr-12 md:pr-0">
          <button
            type="button"
            onClick={() => setBgm(toggleMarioBGM())}
            className={`px-3 py-2 rounded-xl border-[2.5px] border-black font-bold text-xs flex items-center gap-1 cursor-pointer shadow-[2px_2px_0_#000] active:translate-y-0.5 ${bgm ? 'bg-[#80D010] text-slate-900' : 'bg-[#F8B800] text-slate-900 hover:bg-[#FFE047]'
              }`}
            title="เปิด/ปิดเพลงมาริโอ้"
          >
            <span>{bgm ? '🎵 เพลง: เปิด' : '🎵 เปิดเพลง'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMuted(toggleSfxMute())}
            className={`p-2 rounded-xl border-[2.5px] border-black font-bold text-xs cursor-pointer shadow-[2px_2px_0_#000] active:translate-y-0.5 ${muted ? 'bg-slate-700 text-white' : 'bg-white text-slate-900 hover:bg-[#FFD93D]'
              }`}
            title={muted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงเอฟเฟกต์'}
          >
            {muted ? '🔇' : '🔊'}
          </button>

          {googleUser && (
            <div className="relative shrink-0">
              <button
                onClick={() => {
                  playCoinSound();
                  setShowNotifications(!showNotifications);
                }}
                className="p-2 rounded-xl bg-[#F8B800] border-[2.5px] border-black shadow-[2px_2px_0_#000] hover:bg-[#FFE047] text-slate-900 relative flex items-center justify-center cursor-pointer"
                title="ประกาศ"
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                {recentAnnouncements.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 px-1.5 min-w-[18px] h-[18px] rounded-full bg-[#00A800] border-2 border-black text-white font-bold text-[10px] flex items-center justify-center">
                    {recentAnnouncements.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-72 sm:w-80 bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden z-50">
                  <div className="bg-[#C84C0C] border-b-[3px] border-black px-4 py-2.5 flex items-center justify-between text-white">
                    <span className="font-bold text-xs">📢 ประกาศจากครู</span>
                    <button onClick={() => setShowNotifications(false)} className="hover:text-[#FFD93D]">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-3.5 space-y-2.5">
                    {recentAnnouncements.length === 0 ? (
                      <p className="text-xs text-slate-500 font-semibold text-center py-4">ยังไม่มีประกาศใหม่</p>
                    ) : (
                      recentAnnouncements.map((ann) => (
                        <div key={ann.id} className="p-3 rounded-xl bg-[#FFF8E7] border-2 border-black text-xs relative pr-8">
                          <button
                            onClick={() => handleDismiss(ann.id)}
                            className="absolute top-2 right-2 p-1 rounded bg-white border border-black text-rose-700"
                            title="รับทราบ/ปิด"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          <p className="font-bold text-slate-900">{ann.title}</p>
                          <p className="text-slate-600 text-xs mt-0.5 line-clamp-2">{ann.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {googleUser ? (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={isTeacher ? '/teacher/dashboard' : '/student/profile'}
                onClick={() => playCoinSound()}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white border-[2.5px] border-black shadow-[2px_2px_0_#000] hover:bg-[#FEF08A] transition-colors"
              >
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-8 h-8 shrink-0 rounded-lg bg-[#5C94FC] border-2 border-black object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="hidden md:block text-left">
                  <p className="text-xs font-bold text-slate-900 line-clamp-1 max-w-[110px]">{displayName}</p>
                  <p className="text-[10px] text-[#E52521] font-bold">{isTeacher ? 'ครูผู้สอน' : 'นักเรียน'}</p>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="hidden sm:flex p-2 rounded-xl bg-slate-900 hover:bg-black border-2 border-white text-white transition-all shrink-0 cursor-pointer"
                title="ออกจากระบบ"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/student/login"
              onClick={() => playJumpSound()}
              className="px-4 py-2 rounded-xl bg-[#F8B800] hover:bg-[#FFE047] border-[2.5px] border-black shadow-[3px_3px_0_#000] text-slate-900 text-xs font-bold shrink-0 whitespace-nowrap"
            >
              ▶ เข้าเรียน
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
