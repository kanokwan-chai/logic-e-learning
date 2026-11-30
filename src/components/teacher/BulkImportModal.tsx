'use client';

import { useState } from 'react';
import { QuestionItem } from '@/types';
import { X, Save, Sparkles, Wand2, CheckCircle2 } from 'lucide-react';

interface BulkImportModalProps {
  onClose: () => void;
  onSave: (questions: QuestionItem[]) => void;
}

export default function BulkImportModal({ onClose, onSave }: BulkImportModalProps) {
  const [rawText, setRawText] = useState('');
  const [parsedQuestions, setParsedQuestions] = useState<QuestionItem[]>([]);
  const [isParsed, setIsParsed] = useState(false);
  
  const [defaultChapter, setDefaultChapter] = useState<number>(1);
  const [defaultTestType, setDefaultTestType] = useState<'pre_knowledge' | 'pre_skill' | 'post_knowledge' | 'post_skill'>('pre_knowledge');
  const [defaultDifficulty, setDefaultDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  const parseText = () => {
    const lines = rawText.split('\n').map(l => l.trim()).filter(l => l !== '');
    
    const questions: QuestionItem[] = [];
    let currentQuestion: Partial<QuestionItem> | null = null;
    let currentOptions: string[] = [];

    const isQuestionStart = (line: string) => /^\d+[\.\)]\s+/.test(line);
    const isOptionKo = (line: string) => /^[ก]\.\s+/.test(line);
    const isOptionKho = (line: string) => /^[ข]\.\s+/.test(line);
    const isOptionKhoKwai = (line: string) => /^[ค]\.\s+/.test(line);
    const isOptionNgo = (line: string) => /^[ง]\.\s+/.test(line);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (isQuestionStart(line)) {
        if (currentQuestion && currentOptions.length > 0) {
          while (currentOptions.length < 4) currentOptions.push('-');
          currentQuestion.options = currentOptions;
          questions.push(currentQuestion as QuestionItem);
        }

        const qText = line.replace(/^\d+[\.\)]\s+/, '').trim();
        currentQuestion = {
          id: `q-${Date.now()}-${i}`,
          question_text: qText,
          correct_option_index: 0,
          chapter_number: defaultChapter,
          test_type: defaultTestType,
          difficulty: defaultDifficulty,
          explanation: '',
        };
        currentOptions = [];
      } 
      else if (isOptionKo(line)) {
        currentOptions[0] = line.replace(/^[ก]\.\s+/, '').trim();
      }
      else if (isOptionKho(line)) {
        currentOptions[1] = line.replace(/^[ข]\.\s+/, '').trim();
      }
      else if (isOptionKhoKwai(line)) {
        currentOptions[2] = line.replace(/^[ค]\.\s+/, '').trim();
      }
      else if (isOptionNgo(line)) {
        currentOptions[3] = line.replace(/^[ง]\.\s+/, '').trim();
      }
      else {
        if (currentQuestion && currentOptions.length === 0) {
          currentQuestion.question_text += ' ' + line;
        } else if (currentOptions.length > 0) {
          currentOptions[currentOptions.length - 1] += ' ' + line;
        }
      }
    }

    if (currentQuestion && currentOptions.length > 0) {
      while (currentOptions.length < 4) currentOptions.push('-');
      currentQuestion.options = currentOptions;
      questions.push(currentQuestion as QuestionItem);
    }

    setParsedQuestions(questions);
    setIsParsed(true);
  };

  const handleUpdateParsed = (idx: number, field: keyof QuestionItem, value: any) => {
    const updated = [...parsedQuestions];
    updated[idx] = { ...updated[idx], [field]: value };
    setParsedQuestions(updated);
  };

  const handleSave = () => {
    onSave(parsedQuestions);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2D2A4A]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="pixel-window max-w-4xl w-full h-[90vh] flex flex-col">
        
        <div className="pixel-window-bar py-3 px-5 shrink-0">
          <h3 className="font-pixel text-xs sm:text-sm text-[#2D2A4A] flex items-center gap-2">
            <Wand2 className="w-4 h-4" /> SMART PASTE • BULK IMPORT
          </h3>
          <button onClick={onClose} className="w-7 h-7 rounded bg-white border-2 border-[#2D2A4A] flex items-center justify-center hover:bg-rose-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 pixel-polka-bg">
          {!isParsed ? (
            <div className="space-y-4">
              <div className="bg-[#EEF2FF] border-2 border-[#2D2A4A] shadow-pixel-xs p-4 rounded-lg text-xs text-[#2D2A4A]">
                <p className="font-extrabold mb-1">💡 รูปแบบที่รองรับ (ก๊อปปี้จาก Word แปะได้เลย)</p>
                <p className="font-bold text-slate-600">1. ข้อความคำถาม<br/>ก. ตัวเลือกที่ 1<br/>ข. ตัวเลือกที่ 2<br/>ค. ตัวเลือกที่ 3<br/>ง. ตัวเลือกที่ 4</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold text-[#2D2A4A] mb-1 block">นำเข้าเป็นข้อสอบชุด</label>
                  <select value={defaultTestType} onChange={(e) => setDefaultTestType(e.target.value as any)}
                    className="pixel-input w-full p-2.5 text-xs font-bold">
                    <option value="pre_knowledge">ก่อนเรียน (ความรู้)</option>
                    <option value="pre_skill">ก่อนเรียน (ทักษะ)</option>
                    <option value="post_knowledge">หลังเรียน (ความรู้)</option>
                    <option value="post_skill">หลังเรียน (ทักษะ)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-extrabold text-[#2D2A4A] mb-1 block">สำหรับบทเรียนที่</label>
                  <select value={defaultChapter} onChange={(e) => setDefaultChapter(Number(e.target.value))}
                    className="pixel-input w-full p-2.5 text-xs font-bold">
                    <option value={1}>บทที่ 1 (เนื้อหาทั้งหมด)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-extrabold text-[#2D2A4A] mb-1 block">ระดับความยากเริ่มต้น</label>
                  <select value={defaultDifficulty} onChange={(e) => setDefaultDifficulty(e.target.value as any)}
                    className="pixel-input w-full p-2.5 text-xs font-bold">
                    <option value="easy">ง่าย</option>
                    <option value="medium">ปานกลาง</option>
                    <option value="hard">ยาก</option>
                  </select>
                </div>
              </div>

              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="วางข้อสอบที่นี่..."
                className="pixel-input w-full h-72 p-4 bg-white text-xs resize-none font-mono"
              />
              
              <button
                onClick={parseText}
                disabled={!rawText.trim()}
                className="pixel-btn-sunny w-full py-3.5 font-extrabold text-xs disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> วิเคราะห์ข้อสอบอัตโนมัติ
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-[#D1FAE5] text-[#065F46] p-4 rounded-lg border-2 border-[#2D2A4A] shadow-pixel-xs">
                <div className="flex items-center gap-2 text-sm font-extrabold">
                  <CheckCircle2 className="w-5 h-5" /> ตรวจพบข้อสอบทั้งหมด {parsedQuestions.length} ข้อ
                </div>
                <button onClick={() => setIsParsed(false)} className="text-xs font-extrabold underline">
                  แก้ไขข้อความต้นฉบับ
                </button>
              </div>

              <div className="space-y-4 pb-10">
                {parsedQuestions.map((q, idx) => (
                  <div key={idx} className="pixel-card bg-white p-5 space-y-3">
                    <p className="font-extrabold text-[#2D2A4A] text-sm">
                      <span className="text-[#6366F1] font-pixel mr-1">#{idx + 1}</span> {q.question_text}
                    </p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                      {q.options.map((opt, optIdx) => (
                        <div 
                          key={optIdx} 
                          onClick={() => handleUpdateParsed(idx, 'correct_option_index', optIdx)}
                          className={`p-3 rounded-lg border-2 cursor-pointer transition-all text-xs flex items-center gap-2 ${
                            q.correct_option_index === optIdx 
                              ? 'border-[#2D2A4A] bg-[#D1FAE5] text-[#065F46] font-extrabold shadow-pixel-xs' 
                              : 'border-slate-200 bg-[#FFFDF7] hover:border-[#2D2A4A] font-bold'
                          }`}
                        >
                          <div className={`w-6 h-6 rounded border border-[#2D2A4A] flex items-center justify-center text-[10px] font-bold ${
                            q.correct_option_index === optIdx ? 'bg-[#10B981] text-white' : 'bg-white text-slate-600'
                          }`}>
                            {['ก', 'ข', 'ค', 'ง'][optIdx]}
                          </div>
                          <span className="line-clamp-2 leading-relaxed">{opt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {isParsed && (
          <div className="p-4 border-t-[3px] border-[#2D2A4A] shrink-0 bg-white">
            <button
              onClick={handleSave}
              className="pixel-btn-mint w-full py-3.5 font-extrabold text-sm flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" /> บันทึกเข้าคลังข้อสอบทั้งหมด ({parsedQuestions.length} ข้อ)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
