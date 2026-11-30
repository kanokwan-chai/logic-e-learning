'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import StudentSidebar from '@/components/layout/StudentSidebar';
import { Loader2, Save } from 'lucide-react';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { PixelStar, PixelTrophy, PixelHeart } from '@/components/ui/PixelIcons';

const AVATAR_OPTIONS = [
  { id: 'google', label: 'รูปโปรไฟล์เดิม', img: '' },
  { id: 'boy', label: 'นักสืบชาย', img: '/images/student-avatar-boy.jpg?v=mario' },
  { id: 'girl', label: 'นักสืบหญิง', img: '/images/student-avatar.jpg?v=mario' }
];

export default function StudentProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [googleUser, setGoogleUser] = useState<{ name: string; email: string; avatar: string } | null>(null);
  const [studentData, setStudentData] = useState<{ id: string, number: number, class_name: string, avatar_url: string } | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState('google');

  const { completedLessons, preKnowledgeResult, postKnowledgeResult, gameResult } = useLearningStore();

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace('/student/login'); return; }

      setGoogleUser({
        name: user.user_metadata?.full_name || user.user_metadata?.name || 'นักเรียน',
        email: user.email || '',
        avatar: user.user_metadata?.avatar_url || user.user_metadata?.picture || '',
      });

      const currentAvatar = user.user_metadata?.custom_avatar;
      if (currentAvatar?.startsWith('/images/student-avatar-boy.jpg')) {
        setSelectedAvatar('boy');
      } else if (currentAvatar?.startsWith('/images/student-avatar.jpg')) {
        setSelectedAvatar('girl');
      } else {
        setSelectedAvatar('google');
      }

      const { data: student } = await supabase
        .from('students')
        .select('*')
        .eq('id', user.id)
        .single();
        
      if (student) {
        setStudentData(student);
      }
      setLoading(false);
    }
    loadData();
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentData) return;
    setSaving(true);
    setError('');
    setSuccess('');

    const finalAvatar = selectedAvatar === 'google' ? (googleUser?.avatar || '') : AVATAR_OPTIONS.find(a => a.id === selectedAvatar)?.img;

    const { error: authError } = await supabase.auth.updateUser({
      data: { custom_avatar: finalAvatar }
    });

    if (authError) {
      console.error("Supabase Error:", authError);
      setError(`เกิดข้อผิดพลาดในการบันทึกข้อมูล: ${authError.message}`);
    } else {
      setSuccess('★ อัปเดตข้อมูลตัวละครสำเร็จ!');
      setTimeout(() => setSuccess(''), 3000);
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-84px)] my-2 pixel-window flex items-center justify-center pixel-polka-bg">
        <Loader2 className="w-8 h-8 animate-spin text-[#6366F1]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 pixel-window md:flex md:h-[calc(100vh-96px)] md:overflow-hidden">
      <StudentSidebar />

      <div className="flex-1 flex flex-col h-full overflow-hidden pixel-polka-bg">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto space-y-6">

            {/* Header */}
            <div className="pixel-window">
              <div className="pixel-window-bar">
                <span className="font-pixel">👤 CHARACTER SHEET • PLAYER PROFILE</span>
                <PixelHeart className="w-3.5 h-3.5" />
              </div>
              <div className="p-6 bg-white">
                <h1 className="text-2xl sm:text-3xl font-black text-[#2D2A4A]">ข้อมูลตัวละครผู้เล่น</h1>
                <p className="text-xs sm:text-sm text-slate-600 font-bold mt-1">จัดการรูปตัวละครและดูสรุปผลงานสะสมของคุณ</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left Column: Character Sheet Form */}
              <div className="md:col-span-2">
                <div className="pixel-window">
                  <div className="pixel-window-bar">
                    <span className="font-pixel">✨ CUSTOMIZE AVATAR</span>
                  </div>
                  <form onSubmit={handleSave} className="p-6 bg-white space-y-6">
                    <div>
                      <label className="text-xs font-pixel font-bold text-[#6366F1] block mb-3">SELECT CHARACTER SKIN</label>
                      <div className="grid grid-cols-3 gap-3">
                        {AVATAR_OPTIONS.map((option) => {
                          const active = selectedAvatar === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() => setSelectedAvatar(option.id)}
                              className={`relative p-2.5 rounded-xl border-[3px] transition-all flex flex-col items-center gap-2 ${
                                active
                                  ? 'bg-[#FEF3C7] border-[#2D2A4A] shadow-pixel-sm -translate-y-1'
                                  : 'bg-[#FFFDF7] border-slate-200 opacity-75 hover:opacity-100 hover:border-[#2D2A4A]'
                              }`}
                            >
                              <div className="w-20 h-20 rounded-lg border-2 border-[#2D2A4A] overflow-hidden bg-white">
                                {option.id === 'google' ? (
                                  googleUser?.avatar ? (
                                    <img src={googleUser.avatar} alt="Google" className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full bg-[#A5B4FC] flex items-center justify-center font-pixel font-bold text-2xl text-[#2D2A4A]">
                                      {googleUser?.name?.[0]}
                                    </div>
                                  )
                                ) : (
                                  <img src={option.img} alt={option.label} className="w-full h-full object-cover bg-white" />
                                )}
                              </div>
                              <span className="text-xs font-extrabold text-[#2D2A4A]">{option.label}</span>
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

                    <div className="border-t-2 border-dashed border-slate-200" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-extrabold text-slate-500 block mb-1.5">ชื่อผู้เล่น (Google)</label>
                        <div className="w-full p-3.5 rounded-lg border-2 border-[#2D2A4A] bg-[#FFFDF7] text-xs sm:text-sm font-extrabold text-[#2D2A4A]">
                          {googleUser?.name}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-extrabold text-slate-500 block mb-1.5">อีเมล (Google)</label>
                        <div className="w-full p-3.5 rounded-lg border-2 border-[#2D2A4A] bg-[#FFFDF7] text-xs sm:text-sm font-bold text-[#2D2A4A] truncate">
                          {googleUser?.email}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-extrabold text-slate-500 block mb-1.5">เลขที่</label>
                        <div className="w-full p-3.5 rounded-lg border-2 border-[#2D2A4A] bg-[#EEF2FF] font-pixel text-sm font-bold text-[#2D2A4A]">
                          #{studentData?.number}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-extrabold text-slate-500 block mb-1.5">กิลด์ / ระดับชั้น</label>
                        <div className="w-full p-3.5 rounded-lg border-2 border-[#2D2A4A] bg-[#EEF2FF] text-xs sm:text-sm font-extrabold text-[#2D2A4A]">
                          {studentData?.class_name}
                        </div>
                      </div>
                    </div>

                    {error && (
                      <p className="text-xs text-[#BE123C] font-bold bg-[#FFE4E6] border-2 border-[#2D2A4A] p-3 rounded-lg">
                        ⚠️ {error}
                      </p>
                    )}
                    {success && (
                      <p className="text-xs text-[#065F46] font-extrabold bg-[#D1FAE5] border-2 border-[#2D2A4A] p-3 rounded-lg">
                        {success}
                      </p>
                    )}

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="pixel-btn-sunny py-3 px-6 text-xs sm:text-sm font-extrabold flex items-center gap-2"
                      >
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {saving ? 'กำลังเซฟข้อมูล...' : 'บันทึกตัวละคร'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Column: Stats Box */}
              <div className="space-y-4">
                <div className="pixel-window">
                  <div className="pixel-window-bar">
                    <span className="font-pixel">📊 RECORD</span>
                    <PixelTrophy className="w-4 h-4" />
                  </div>
                  <div className="p-5 bg-gradient-to-br from-[#EEF2FF] via-[#FFF0F6] to-[#FEF3C7] space-y-3">
                    <div className="flex justify-between items-center bg-white rounded-lg p-3 border-2 border-[#2D2A4A] shadow-pixel-xs">
                      <span className="text-xs font-extrabold text-[#2D2A4A]">ด่านที่เคลียร์</span>
                      <span className="text-lg font-pixel font-bold text-[#6366F1]">{completedLessons.length}</span>
                    </div>
                    <div className="flex justify-between items-center bg-white rounded-lg p-3 border-2 border-[#2D2A4A] shadow-pixel-xs">
                      <span className="text-xs font-extrabold text-[#2D2A4A]">สอบความรู้</span>
                      <span className="text-lg font-pixel font-bold text-[#EC4899]">
                        {[preKnowledgeResult, postKnowledgeResult].filter(Boolean).length}/2
                      </span>
                    </div>
                    <div className="flex justify-between items-center bg-white rounded-lg p-3 border-2 border-[#2D2A4A] shadow-pixel-xs">
                      <span className="text-xs font-extrabold text-[#2D2A4A]">คะแนนเกม</span>
                      <span className="text-lg font-pixel font-bold text-[#D97706]">{gameResult?.score || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
