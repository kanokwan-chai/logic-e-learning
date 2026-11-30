'use client';

import { useState } from 'react';
import TeacherSidebar from '@/components/layout/TeacherSidebar';
import { useAnnouncements } from '@/lib/hooks/useSupabaseContent';
import { AnnouncementItem } from '@/types';
import { Megaphone, Sparkles, Send, Trash2, Info, Loader2 } from 'lucide-react';
import { MarioCloud, MarioGroundStrip, MarioTopHUD, SuperMushroom } from '@/components/ui/MarioSprites';
import { playCoinSound } from '@/lib/sound/marioSound';

export default function AnnouncementsPage() {
  const { announcements, loading, addAnnouncement, deleteAnnouncement } = useAnnouncements();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetClass, setTargetClass] = useState('ทั้งหมด');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    playCoinSound();
    setIsSaving(true);
    try {
      const newItem: AnnouncementItem = {
        id: `ann-${Date.now()}`,
        title,
        content,
        target_class: targetClass,
        created_at: new Date().toISOString(),
      };

      await addAnnouncement(newItem);
      setTitle('');
      setContent('');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <TeacherSidebar />

      <div className="flex-1 flex flex-col overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD world="NEWS" coins={announcements.length} score={announcements.length * 100} />
        </div>

        <div className="pointer-events-none select-none">
          <div className="absolute top-20 right-10 opacity-90 animate-pixel-float">
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl w-full mx-auto">
          <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
            <div className="bg-white border-[3px] border-black rounded-xl p-5 sm:p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[#FEF08A] border-[2.5px] border-black flex items-center justify-center shrink-0">
                <SuperMushroom className="w-9 h-9" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Megaphone className="w-6 h-6 text-[#E52521]" /> ประกาศข่าวสารให้นักเรียน
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                  ประกาศจะแจ้งเตือนขึ้นที่ไอคอนกระดิ่งบนแถบเมนูของนักเรียนทันที
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border-[3px] border-black shadow-[4px_4px_0_#000] flex items-center gap-3 text-xs sm:text-sm text-slate-800">
            <Info className="w-5 h-5 shrink-0 text-[#00A800]" />
            <p className="font-semibold">
              ประกาศที่โพสต์จะบันทึกไว้ในระบบตลอดจนกว่าจะลบออก นักเรียนทุกคนจะเห็นทันที
            </p>
          </div>

          <form onSubmit={handleCreateAnnouncement} className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
            <div className="bg-[#FEF08A] border-b-[3px] border-black px-5 py-3 font-bold text-sm text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C84C0C]" /> โพสต์ประกาศใหม่
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-800 block mb-1 text-xs">หัวข้อประกาศ *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="เช่น กำหนดการสอบ Post-test สัปดาห์หน้า"
                    className="pixel-input w-full p-3 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-800 block mb-1 text-xs">กลุ่มเป้าหมาย</label>
                  <select
                    value={targetClass}
                    onChange={(e) => setTargetClass(e.target.value)}
                    className="pixel-input w-full p-3 text-sm font-semibold"
                  >
                    <option value="ทั้งหมด">ทั้งหมดทุกห้อง</option>
                    <option value="ปวช.1 ธดท.">ปวช.1 ธดท.</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1 text-xs">รายละเอียดประกาศ *</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  rows={3}
                  placeholder="พิมพ์เนื้อหาประกาศที่ต้องการแจ้งให้นักเรียนทราบ..."
                  className="pixel-input w-full p-3 text-sm resize-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-3 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,4px_4px_0_#000] text-white font-bold text-xs sm:text-sm flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} โพสต์ประกาศ
                </button>
              </div>
            </div>
          </form>

          {loading ? (
            <div className="bg-white border-[3px] border-black rounded-xl p-8 text-center"><Loader2 className="w-8 h-8 animate-spin text-[#E52521] mx-auto" /></div>
          ) : announcements.length === 0 && (
            <div className="bg-white border-[3px] border-black rounded-2xl p-8 shadow-[5px_5px_0_#000] text-center text-sm text-slate-600 font-semibold">
              ยังไม่มีประกาศ — โพสต์ประกาศแรกด้านบนได้เลย!
            </div>
          )}

          <div className="space-y-3">
            {announcements.map((ann) => (
              <div key={ann.id} className="bg-white border-[3px] border-black rounded-2xl p-5 shadow-[5px_5px_0_#000] space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-0.5 rounded-full bg-[#FEF08A] border-2 border-black text-slate-900 text-xs font-bold">
                      {ann.target_class}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {new Date(ann.created_at).toLocaleDateString('th-TH', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                    </span>
                  </div>
                  <button
                    onClick={async () => {
                      setDeletingId(ann.id);
                      await deleteAnnouncement(ann.id);
                      setDeletingId(null);
                    }}
                    disabled={deletingId === ann.id}
                    className="p-1.5 rounded-lg bg-rose-50 border border-black text-rose-600 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                  >
                    {deletingId === ann.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </button>
                </div>

                <h4 className="font-extrabold text-base text-slate-900">{ann.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>

        <MarioGroundStrip />
      </div>
    </div>
  );
}
