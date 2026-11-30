'use client';

import { useState } from 'react';
import TeacherSidebar from '@/components/layout/TeacherSidebar';
import { CMSLesson } from '@/lib/store/useContentStore';
import { useLessons } from '@/lib/hooks/useSupabaseContent';
import {
  BookMarked, Plus, Edit3, Trash2, Eye, EyeOff, Clock,
  Video, Presentation, CheckCircle2, Info, X, Save, Loader2, Gamepad2
} from 'lucide-react';
import { MarioCloud, MarioGroundStrip, MarioTopHUD, QuestionBlock, SuperMushroom } from '@/components/ui/MarioSprites';
import { playCoinSound, playJumpSound } from '@/lib/sound/marioSound';

function LessonModal({
  lesson, onClose, onSave,
}: {
  lesson: CMSLesson | null;
  onClose: () => void;
  onSave: (l: CMSLesson) => Promise<boolean>;
}) {
  const isEdit = lesson !== null;
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CMSLesson>(
    lesson ?? {
      id: `les-${Date.now()}`,
      chapter_number: 1,
      title: '',
      description: '',
      duration_mins: 15,
      objectives: [''],
      video_url: '',
      slide_url: '',
      reflection_question: '',
      published: true,
    }
  );

  const set = (field: keyof CMSLesson, val: unknown) =>
    setForm((f) => ({ ...f, [field]: val }));

  const handleObjectiveChange = (idx: number, val: string) => {
    const updated = [...form.objectives];
    updated[idx] = val;
    setForm((f) => ({ ...f, objectives: updated }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    playCoinSound();
    const ok = await onSave({ ...form, objectives: form.objectives.filter((o) => o.trim()) });
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-white border-4 border-black rounded-2xl shadow-[8px_8px_0_#000] w-full max-w-2xl my-8 overflow-hidden">
        <div className="bg-[#C84C0C] border-b-4 border-black px-5 py-3.5 flex items-center justify-between text-white">
          <span className="font-bold text-sm flex items-center gap-2">
            🍄 {isEdit ? 'แก้ไขด่านบทเรียน' : 'เพิ่มด่านบทเรียนใหม่'}
          </span>
          <button onClick={onClose} className="w-7 h-7 rounded-lg bg-white border-2 border-black text-slate-900 flex items-center justify-center hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 bg-white space-y-4 text-sm">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">บทที่ *</label>
              <input type="number" min={1} max={20} value={form.chapter_number}
                onChange={(e) => set('chapter_number', Number(e.target.value))}
                className="pixel-input w-full p-2.5 text-sm font-semibold" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">เวลา (นาที)</label>
              <input type="number" min={1} value={form.duration_mins}
                onChange={(e) => set('duration_mins', Number(e.target.value))}
                className="pixel-input w-full p-2.5 text-sm font-semibold" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">สถานะ</label>
              <select value={form.published ? 'published' : 'draft'}
                onChange={(e) => set('published', e.target.value === 'published')}
                className="pixel-input w-full p-2.5 text-sm font-semibold">
                <option value="published">✅ เผยแพร่</option>
                <option value="draft">📝 Draft (ซ่อน)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-800 block mb-1">ชื่อบทเรียน *</label>
            <input required value={form.title} onChange={(e) => set('title', e.target.value)}
              placeholder="เช่น บทที่ 1: ประพจน์ (Propositions)"
              className="pixel-input w-full p-3 text-sm font-semibold" />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-800 block mb-1">คำอธิบายบทเรียน</label>
            <textarea rows={2} value={form.description} onChange={(e) => set('description', e.target.value)}
              placeholder="อธิบายสั้นๆ ว่าบทเรียนนี้เรียนรู้อะไร..."
              className="pixel-input w-full p-3 text-sm resize-none" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-800">วัตถุประสงค์การเรียนรู้</label>
              <button type="button" onClick={() => setForm((f) => ({ ...f, objectives: [...f.objectives, ''] }))}
                className="text-xs font-bold text-[#00A800] hover:underline flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> เพิ่มข้อ
              </button>
            </div>
            <div className="space-y-2">
              {form.objectives.map((obj, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input value={obj} onChange={(e) => handleObjectiveChange(idx, e.target.value)}
                    placeholder={`วัตถุประสงค์ข้อที่ ${idx + 1}`}
                    className="pixel-input flex-1 p-2.5 text-sm" />
                  <button type="button" onClick={() => setForm((f) => ({ ...f, objectives: f.objectives.filter((_, i) => i !== idx) }))}
                    className="p-1.5 rounded-lg bg-rose-50 border border-black text-rose-600 hover:bg-rose-100"><X className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-1">
              <Video className="w-4 h-4 text-[#E52521]" /> สื่อประกอบการสอน (วิดีโอ YouTube / MP3 / Digital Board Game)
            </label>
            <input value={form.video_url} onChange={(e) => set('video_url', e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... หรือ https://digital-board-game-eight.vercel.app"
              className="pixel-input w-full p-3 text-xs font-mono" />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-1">
              <Presentation className="w-4 h-4 text-blue-600" /> ลิงก์สไลด์ (Canva / Google Slides)
            </label>
            <input value={form.slide_url} onChange={(e) => set('slide_url', e.target.value)}
              placeholder="https://docs.google.com/presentation/d/.../embed"
              className="pixel-input w-full p-3 text-xs font-mono" />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t-2 border-dashed border-slate-200">
            <button type="button" onClick={onClose}
              className="pixel-btn-white px-5 py-2.5 text-xs">ยกเลิก</button>
            <button type="submit" disabled={saving}
              className="pixel-btn px-5 py-2.5 text-xs flex items-center gap-2 disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มบทเรียน'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TeacherLessonsPage() {
  const { lessons, loading, addLesson, updateLesson, deleteLesson } = useLessons();
  const [modal, setModal] = useState<CMSLesson | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleSave = async (lesson: CMSLesson) => {
    const exists = lessons.some((l) => l.id === lesson.id);
    return exists ? updateLesson(lesson) : addLesson(lesson);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ลบบทเรียนนี้ใช่ไหม? นักเรียนจะไม่เห็นบทเรียนนี้อีก')) return;
    setDeleting(id);
    await deleteLesson(id);
    setDeleting(null);
  };

  const togglePublish = (lesson: CMSLesson) => {
    playCoinSound();
    updateLesson({ ...lesson, published: !lesson.published });
  };

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <TeacherSidebar />
      <div className="flex-1 flex flex-col overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD world="STAGES" coins={lessons.length} score={lessons.length * 200} />
        </div>

        <div className="pointer-events-none select-none">
          <div className="absolute top-20 right-10 opacity-90 animate-pixel-float">
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl w-full mx-auto">
          <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
            <div className="bg-white border-[3px] border-black rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-xl bg-[#FEF08A] border-[2.5px] border-black flex items-center justify-center shrink-0">
                  <SuperMushroom className="w-9 h-9" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                    <BookMarked className="w-6 h-6 text-[#E52521]" /> จัดการด่านบทเรียน
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">เพิ่ม/แก้ไข/ซ่อนเนื้อหาบทเรียนสำหรับนักเรียน</p>
                </div>
              </div>
              <button
                onClick={() => {
                  playJumpSound();
                  setModal(null);
                }}
                className="px-5 py-3 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[3px] border-black shadow-[inset_0_3px_0_#80D010,4px_4px_0_#000] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> เพิ่มบทเรียนใหม่
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border-[3px] border-black shadow-[4px_4px_0_#000] flex items-center gap-3 text-xs sm:text-sm text-slate-800">
            <Info className="w-5 h-5 shrink-0 text-[#00A800]" />
            <p className="font-semibold">ขณะนี้มี <strong>{lessons.length} ด่านบทเรียน</strong> ในระบบ Logic E-Learning</p>
          </div>

          {loading && (
            <div className="bg-white border-[3px] border-black rounded-xl p-12 text-center font-bold text-slate-700 flex items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#E52521]" /> กำลังโหลดข้อมูล...
            </div>
          )}

          <div className="space-y-4">
            {lessons.map((les) => (
              <div key={les.id}
                className={`bg-white border-[3px] border-black rounded-2xl shadow-[5px_5px_0_#000] overflow-hidden ${les.published ? '' : 'opacity-80'}`}>
                <div className={`px-5 py-2.5 border-b-[3px] border-black flex items-center justify-between gap-3 flex-wrap ${les.published ? 'bg-[#FEF08A]' : 'bg-slate-200'}`}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-0.5 rounded-full bg-white border-2 border-black text-slate-900 font-bold text-xs">
                      ด่านที่ 1-{les.chapter_number}
                    </span>
                    <span className="text-xs text-slate-800 font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {les.duration_mins} นาที
                    </span>
                    {les.published
                      ? <span className="px-2.5 py-0.5 rounded-full bg-[#80D010] border-2 border-black text-slate-900 font-bold text-xs flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> เผยแพร่แล้ว</span>
                      : <span className="px-2.5 py-0.5 rounded-full bg-white border-2 border-black text-slate-700 font-bold text-xs">📝 ซ่อนไว้ (Draft)</span>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => togglePublish(les)} title={les.published ? 'ซ่อน' : 'เผยแพร่'}
                      className="p-2 rounded-lg bg-white border-2 border-black text-slate-800 hover:bg-[#FEF08A] cursor-pointer">
                      {les.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button onClick={() => { playCoinSound(); setModal(les); }} className="p-2 rounded-lg bg-white border-2 border-black text-blue-600 hover:bg-blue-50 cursor-pointer">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(les.id)} disabled={deleting === les.id}
                      className="p-2 rounded-lg bg-white border-2 border-black text-rose-600 hover:bg-rose-50 disabled:opacity-50 cursor-pointer">
                      {deleting === les.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="p-5 flex items-start gap-4">
                  <QuestionBlock size="sm" />
                  <div className="space-y-2 flex-1">
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900">{les.title}</h3>
                    {les.description && <p className="text-sm text-slate-600 leading-relaxed">{les.description}</p>}
                    <div className="flex items-center gap-2 flex-wrap pt-1">
                      {les.video_url && (
                        les.video_url.includes('digital-board-game') || les.video_url.includes('board-game') ? (
                          <span className="px-3 py-1 rounded-full bg-[#FEF08A] border-2 border-black text-slate-900 text-xs font-bold flex items-center gap-1">
                            <Gamepad2 className="w-3.5 h-3.5" /> บอร์ดเกม
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-rose-100 border-2 border-black text-rose-900 text-xs font-bold flex items-center gap-1">
                            <Video className="w-3.5 h-3.5" /> วิดีโอ
                          </span>
                        )
                      )}
                      {les.slide_url && (
                        <span className="px-3 py-1 rounded-full bg-blue-100 border-2 border-black text-blue-900 text-xs font-bold flex items-center gap-1">
                          <Presentation className="w-3.5 h-3.5" /> สไลด์
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <MarioGroundStrip />
      </div>
      {modal !== undefined && <LessonModal lesson={modal} onClose={() => setModal(undefined)} onSave={handleSave} />}
    </div>
  );
}
