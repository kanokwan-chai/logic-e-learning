'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import TeacherSidebar from '@/components/layout/TeacherSidebar';
import { QuestionItem } from '@/types';
import { useQuestions } from '@/lib/hooks/useSupabaseContent';
import QuestionEditorModal from '@/components/teacher/QuestionEditorModal';
import BulkImportModal from '@/components/teacher/BulkImportModal';
import { FileQuestion, Plus, Trash2, Edit3, Filter, CheckCircle2, Info, Loader2, Wand2, Brain, Puzzle, Crown, Sparkles } from 'lucide-react';
import { MarioCloud, MarioGroundStrip, MarioTopHUD, SuperMushroom } from '@/components/ui/MarioSprites';
import { playCoinSound, playJumpSound } from '@/lib/sound/marioSound';

function QuestionBankContent() {
  const { questions, loading, addQuestion, updateQuestion, deleteQuestion, deleteQuestionsBySet } = useQuestions();
  const [selectedChapter, setSelectedChapter] = useState<number>(0);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('ทั้งหมด');
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedView = searchParams.get('set');
  const [modalQuestion, setModalQuestion] = useState<QuestionItem | null | undefined>(undefined);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const filteredQuestions = questions.filter((q) => {
    const matchChapter = selectedChapter === 0 || q.chapter_number === selectedChapter;
    const matchDiff = selectedDifficulty === 'ทั้งหมด' || q.difficulty === selectedDifficulty;
    const matchTest = selectedView ? q.test_type === selectedView : true;
    return matchChapter && matchDiff && matchTest;
  });

  const handleSaveQuestion = async (newQ: QuestionItem) => {
    const exists = questions.some((q) => q.id === newQ.id);
    if (exists) await updateQuestion(newQ);
    else await addQuestion(newQ);
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!confirm('ลบข้อสอบนี้ใช่ไหม?')) return;
    setDeleting(id);
    await deleteQuestion(id);
    setDeleting(null);
  };

  const testSets = [
    { 
      id: 'pre_knowledge', 
      world: 'WORLD 1-1',
      title: 'ก่อนเรียน (ความรู้)', 
      desc: 'แบบทดสอบวัดระดับความรู้พื้นฐานก่อนเข้าเรียน',
      icon: <Brain className="w-7 h-7 text-[#00A800]" />,
      headerBg: 'bg-[#00A800] text-white',
    },
    { 
      id: 'pre_skill', 
      world: 'WORLD 1-2',
      title: 'ก่อนเรียน (ทักษะ)', 
      desc: 'แบบทดสอบประเมินทักษะกระบวนการคิดเชิงตรรกะ',
      icon: <Puzzle className="w-7 h-7 text-[#C84C0C]" />,
      headerBg: 'bg-[#F8B800] text-slate-900',
    },
    { 
      id: 'post_knowledge', 
      world: 'WORLD 1-5',
      title: 'หลังเรียน (ความรู้)', 
      desc: 'แบบทดสอบวัดผลสัมฤทธิ์ด้านความรู้หลังเรียนจบ',
      icon: <Crown className="w-7 h-7 text-blue-600" />,
      headerBg: 'bg-[#C84C0C] text-white',
    },
    { 
      id: 'post_skill', 
      world: 'WORLD 1-6',
      title: 'หลังเรียน (ทักษะ)', 
      desc: 'แบบทดสอบวัดผลสัมฤทธิ์ด้านทักษะหลังเรียนจบ',
      icon: <Sparkles className="w-7 h-7 text-[#E52521]" />,
      headerBg: 'bg-[#E52521] text-white',
    },
  ];

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <TeacherSidebar />
      <div className="flex-1 flex flex-col overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD world="QUIZ-HQ" coins={questions.length} score={questions.length * 100} />
        </div>

        <div className="pointer-events-none select-none">
          <div className="absolute top-20 right-10 opacity-90 animate-pixel-float">
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl w-full mx-auto">
          {/* Header */}
          <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
            <div className="bg-white border-[3px] border-black rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-xl bg-[#FEF08A] border-[2.5px] border-black flex items-center justify-center shrink-0">
                  <SuperMushroom className="w-9 h-9" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                    <FileQuestion className="w-6 h-6 text-[#E52521]" /> คลังข้อสอบตรรกศาสตร์
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">ข้อสอบทั้งหมดในระบบ {questions.length} ข้อ</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => {
                    playCoinSound();
                    setShowBulkImport(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#F8B800] hover:bg-[#FFE047] border-[2.5px] border-black shadow-[3px_3px_0_#000] text-slate-900 font-bold text-xs sm:text-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Wand2 className="w-4 h-4" /> นำเข้าด่วน (Smart Paste)
                </button>
                <button
                  onClick={() => {
                    playJumpSound();
                    setModalQuestion(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#00A800] hover:bg-[#14C414] border-[2.5px] border-black shadow-[3px_3px_0_#000] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> เพิ่มข้อสอบใหม่
                </button>
              </div>
            </div>
          </div>

          {selectedView === null ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {testSets.map(set => {
                const count = questions.filter(q => q.test_type === set.id).length;
                return (
                  <div 
                    key={set.id}
                    onClick={() => {
                      playCoinSound();
                      router.push(`?set=${set.id}`);
                    }}
                    className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] hover:-translate-y-1 transition-transform cursor-pointer overflow-hidden flex flex-col"
                  >
                    <div className={`${set.headerBg} border-b-[3px] border-black px-5 py-3 font-bold text-xs sm:text-sm flex items-center justify-between`}>
                      <span>{set.world}</span>
                      <span>ชุดข้อสอบ</span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col items-start">
                      <div className="w-14 h-14 rounded-xl bg-[#FFF8E7] border-2 border-black flex items-center justify-center mb-4">
                        {set.icon}
                      </div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-1">{set.title}</h2>
                      <p className="text-sm text-slate-600 mb-5">{set.desc}</p>
                      <div className="mt-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FEF08A] border-2 border-black text-slate-900 text-xs sm:text-sm font-bold">
                        <FileQuestion className="w-4 h-4" />
                        <span>มีข้อสอบ {count} ข้อ ▶</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => {
                      playCoinSound();
                      router.push('/teacher/question-bank');
                    }}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-[#FEF08A] border-[2.5px] border-black shadow-[3px_3px_0_#000] text-slate-900 font-bold text-xs sm:text-sm cursor-pointer"
                  >
                    ← ย้อนกลับ
                  </button>
                  <span className="px-4 py-2 rounded-xl bg-white border-[2.5px] border-black font-extrabold text-sm sm:text-base text-slate-900 shadow-[3px_3px_0_#000]">
                    ชุดข้อสอบ: {testSets.find(s => s.id === selectedView)?.title}
                  </span>
                </div>
                <button
                  onClick={async () => {
                    if (confirm(`คุณต้องการลบข้อสอบทั้งหมดในชุดนี้ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`)) {
                      await deleteQuestionsBySet(selectedView!);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs border-[2.5px] border-black shadow-[3px_3px_0_#000] flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> ลบทั้งชุด
                </button>
              </div>

              <div className="bg-white border-[3px] border-black rounded-xl p-4 shadow-[4px_4px_0_#000] flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#00A800] shrink-0" />
                  <select value={selectedChapter} onChange={(e) => setSelectedChapter(Number(e.target.value))}
                    className="pixel-input p-2.5 text-xs sm:text-sm font-semibold min-w-[160px]">
                    <option value={0}>ทุกบทเรียน</option>
                    <option value={1}>บทที่ 1 (เนื้อหาทั้งหมด)</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm text-slate-800 font-bold whitespace-nowrap">ระดับความยาก:</span>
                  <select value={selectedDifficulty} onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="pixel-input p-2.5 text-xs sm:text-sm font-semibold min-w-[120px]">
                    <option value="ทั้งหมด">ทั้งหมด</option>
                    <option value="easy">ง่าย</option>
                    <option value="medium">ปานกลาง</option>
                    <option value="hard">ยาก</option>
                  </select>
                </div>
              </div>

              {loading && (
                <div className="bg-white border-[3px] border-black rounded-xl p-12 text-center font-bold text-slate-700 flex items-center justify-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-[#E52521]" /> กำลังโหลดข้อมูล...
                </div>
              )}

              {!loading && filteredQuestions.length === 0 && (
                <div className="bg-white border-[3px] border-black rounded-2xl p-12 shadow-[5px_5px_0_#000] text-center space-y-3">
                  <FileQuestion className="w-10 h-10 text-[#E52521] mx-auto" />
                  <p className="font-bold text-slate-800">ยังไม่มีข้อสอบในชุดนี้</p>
                  <button onClick={() => setModalQuestion(null)} className="pixel-btn px-5 py-2.5 text-xs">
                    + เพิ่มข้อสอบใหม่
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredQuestions.map((q, idx) => (
                  <div key={q.id} className="bg-white border-[3px] border-black rounded-2xl shadow-[5px_5px_0_#000] p-5 flex flex-col h-full">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="text-xs font-bold text-slate-900 bg-[#FEF08A] border-2 border-black px-2.5 py-0.5 rounded-full">
                          ข้อ {idx + 1}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full border-2 border-black text-xs font-bold ${
                          q.difficulty === 'easy' ? 'bg-[#D9F99D] text-slate-900' :
                          q.difficulty === 'medium' ? 'bg-[#FEF08A] text-slate-900' : 'bg-rose-100 text-rose-900'}`}>
                          {q.difficulty}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => setModalQuestion(q)} className="p-1.5 rounded-lg bg-slate-50 border border-black text-blue-600 hover:bg-blue-50 cursor-pointer">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteQuestion(q.id)} disabled={deleting === q.id}
                          className="p-1.5 rounded-lg bg-slate-50 border border-black text-rose-600 hover:bg-rose-50 disabled:opacity-50 cursor-pointer">
                          {deleting === q.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                    <p className="font-bold text-sm text-slate-900 leading-relaxed mb-4 flex-1">{q.question_text}</p>
                    <div className="space-y-1.5 mt-auto">
                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} className={`p-2.5 rounded-xl border-2 text-xs flex items-center justify-between ${
                          optIdx === q.correct_option_index
                            ? 'bg-[#ECFCCB] border-black text-slate-900 font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                          <span className="line-clamp-2">{String.fromCharCode(65 + optIdx)}. {opt}</span>
                          {optIdx === q.correct_option_index && <CheckCircle2 className="w-4 h-4 text-[#00A800] shrink-0 ml-2" />}
                        </div>
                      ))}
                    </div>
                    {q.explanation && <p className="text-xs text-slate-600 pt-3 mt-3 border-t-2 border-dashed border-slate-200">💡 {q.explanation}</p>}
                  </div>
                ))}
              </div>
            </>
          )}

          {modalQuestion !== undefined && (
            <QuestionEditorModal question={modalQuestion} onClose={() => setModalQuestion(undefined)} onSave={handleSaveQuestion} />
          )}

          {showBulkImport && (
            <BulkImportModal
              onClose={() => setShowBulkImport(false)}
              onSave={async (qs) => {
                for (const q of qs) {
                  await addQuestion(q);
                }
              }}
            />
          )}
        </div>

        <MarioGroundStrip />
      </div>
    </div>
  );
}

export default function QuestionBankPage() {
  return (
    <Suspense fallback={<div className="p-8 font-bold text-center">กำลังโหลดคลังข้อสอบ...</div>}>
      <QuestionBankContent />
    </Suspense>
  );
}
