'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Loader2, Save } from 'lucide-react';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { PixelMascot, PixelStar, PixelHeart } from '@/components/ui/PixelIcons';

const AVATAR_OPTIONS = [
  { id: 'google', label: 'รูปเดิม', img: '' },
  { id: 'boy', label: 'นักสืบชาย', img: '/images/student-avatar-boy.jpg?v=mario' },
  { id: 'girl', label: 'นักสืบหญิง', img: '/images/student-avatar.jpg?v=mario' }
];

export default function CompleteProfilePage() {
  const router = useRouter();
  const [googleUser, setGoogleUser] = useState<{ name: string; email: string; avatar: string } | null>(null);
  const [seatNumber, setSeatNumber] = useState('');
  const [className] = useState('ปวช.1 ธดท.');
  const [selectedAvatar, setSelectedAvatar] = useState('google');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.replace('/student/login'); return; }
      setGoogleUser({
        name: user.user_metadata?.full_name || user.user_metadata?.name || 'นักเรียน',
        email: user.email || '',
        avatar: user.user_metadata?.avatar_url || user.user_metadata?.picture || '',
      });
    });
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seatNumber || !className) { setError('กรุณากรอกข้อมูลให้ครบ'); return; }
    setSaving(true);
    setError('');

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace('/student/login'); return; }

    const finalAvatar = selectedAvatar === 'google' ? (googleUser?.avatar || '') : AVATAR_OPTIONS.find(a => a.id === selectedAvatar)?.img;

    const { data: existingStudent } = await supabase.from('students').select('progress_data').eq('id', user.id).single();

    const { error: dbError } = await supabase.from('students').upsert({
      id: user.id,
      first_name: googleUser?.name.split(' ')[0] || 'นักเรียน',
      last_name: googleUser?.name.split(' ').slice(1).join(' ') || '',
      number: parseInt(seatNumber) || 0,
      class_name: className,
      progress_data: existingStudent?.progress_data || useLearningStore.getState(),
    });

    if (dbError) {
      setError(`เกิดข้อผิดพลาด กรุณาลองใหม่: ${dbError.message}`);
      setSaving(false);
      return;
    }

    await supabase.auth.updateUser({
      data: { custom_avatar: finalAvatar }
    });

    router.replace('/student/dashboard');
  };

  if (!googleUser) {
    return (
      <div className="min-h-[calc(100vh-90px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#6366F1]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-90px)] flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-md space-y-6">

        {/* Pixel Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-xl bg-[#FEF3C7] border-[3px] border-[#2D2A4A] shadow-pixel-sm flex items-center justify-center mx-auto animate-pixel-float">
            <PixelMascot className="w-12 h-12" />
          </div>
          <h1 className="font-extrabold text-2xl text-slate-900">
            Logic <span className="text-[#E52521]">E-Learning</span>
          </h1>
          <p className="text-xs text-slate-600 font-semibold">สร้างโปรไฟล์ผู้เรียนก่อนเริ่มผจญภัย!</p>
        </div>

        {/* Character Select Window */}
        <div className="pixel-window">
          <div className="pixel-window-bar">
            <div className="pixel-dots">
              <span className="bg-[#FF6B9D]" />
              <span className="bg-[#FFD93D]" />
              <span className="bg-[#6EE7B7]" />
            </div>
            <span className="font-pixel">★ SELECT AVATAR ★</span>
            <PixelHeart className="w-3.5 h-3.5" />
          </div>

          <div className="p-6 sm:p-8 bg-white space-y-6">
            <div className="text-center space-y-0.5">
              <h2 className="font-black text-lg text-[#2D2A4A]">สวัสดีคุณ {googleUser.name}!</h2>
              <p className="text-xs text-slate-500 font-bold">เลือกรูปประจำตัวและระบุเลขที่ในห้องเรียน</p>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              {/* Pixel Character Select Slots */}
              <div>
                <label className="text-xs font-pixel font-bold text-[#6366F1] block mb-3 text-center">
                  ▼ CHOOSE YOUR CHARACTER ▼
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {AVATAR_OPTIONS.map((opt) => {
                    const active = selectedAvatar === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedAvatar(opt.id)}
                        className={`relative p-2 rounded-xl border-[3px] transition-all flex flex-col items-center gap-1.5 ${
                          active
                            ? 'bg-[#FEF3C7] border-[#2D2A4A] shadow-pixel-sm -translate-y-1'
                            : 'bg-[#FFFDF7] border-slate-200 opacity-75 hover:opacity-100 hover:border-[#2D2A4A]'
                        }`}
                      >
                        <div className="w-16 h-16 rounded-lg border-2 border-[#2D2A4A] overflow-hidden bg-white">
                          {opt.id === 'google' ? (
                            googleUser.avatar ? (
                              <img src={googleUser.avatar} alt="Google Avatar" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-[#A5B4FC] text-[#2D2A4A] flex items-center justify-center font-pixel font-bold text-xl">
                                {googleUser.name.charAt(0)}
                              </div>
                            )
                          ) : (
                            <img src={opt.img} alt={opt.label} className="w-full h-full object-cover" />
                          )}
                        </div>
                        <span className="text-[11px] font-extrabold text-[#2D2A4A]">{opt.label}</span>
                        {active && (
                          <div className="absolute -top-2 -right-2 bg-[#FFD93D] border-2 border-[#2D2A4A] rounded p-0.5 shadow-pixel-xs">
                            <PixelStar className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-[#2D2A4A] block mb-2">
                    เลขที่ในห้องเรียน <span className="text-[#FF6B9D]">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={seatNumber}
                    onChange={(e) => setSeatNumber(e.target.value)}
                    className="pixel-input w-full px-4 py-3 font-pixel font-bold text-[#2D2A4A] text-center text-lg"
                    placeholder="เช่น 15"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-[#2D2A4A] block mb-2">
                    กิลด์ / ชั้นเรียน <span className="text-[#FF6B9D]">*</span>
                  </label>
                  <div className="w-full px-4 py-3 bg-[#EEF2FF] border-[2.5px] border-[#2D2A4A] rounded-lg font-black text-[#2D2A4A] flex items-center justify-between shadow-pixel-xs">
                    <span>ปวช.1 ธดท.</span>
                    <span className="text-[11px] font-bold text-[#2D2A4A] bg-[#FFD93D] px-2.5 py-0.5 rounded border-2 border-[#2D2A4A]">
                      ธุรกิจดิจิทัล
                    </span>
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-[#FFE4E6] border-2 border-[#2D2A4A] rounded-lg text-[#BE123C] text-xs font-bold text-center">
                  ⚠️ {error}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="pixel-btn-sunny w-full flex items-center justify-center gap-2 px-6 py-4 text-sm font-extrabold disabled:opacity-70"
              >
                {saving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    <span>บันทึกตัวละคร & เริ่มผจญภัย!</span>
                    <span className="font-pixel text-xs ml-1">▶</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
