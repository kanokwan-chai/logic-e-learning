'use client';

import { useState } from 'react';
import { QuestionItem } from '@/types';
import { X, Save, Sparkles } from 'lucide-react';

interface QuestionEditorModalProps {
  question?: QuestionItem | null;
  onClose: () => void;
  onSave: (q: QuestionItem) => void;
}

export default function QuestionEditorModal({ question, onClose, onSave }: QuestionEditorModalProps) {
  const [chapterNumber, setChapterNumber] = useState<number>(question?.chapter_number || 1);
  const [questionText, setQuestionText] = useState<string>(question?.question_text || '');
  const [options, setOptions] = useState<string[]>(
    question?.options || ['ตัวเลือก 1', 'ตัวเลือก 2', 'ตัวเลือก 3', 'ตัวเลือก 4']
  );
  const [correctIndex, setCorrectIndex] = useState<number>(question?.correct_option_index || 0);
  const [explanation, setExplanation] = useState<string>(question?.explanation || '');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>(question?.difficulty || 'medium');
  const [testType, setTestType] = useState<'pre_knowledge' | 'pre_skill' | 'post_knowledge' | 'post_skill'>(
    question?.test_type || 'pre_knowledge'
  );

  const handleOptionChange = (idx: number, val: string) => {
    const updated = [...options];
    updated[idx] = val;
    setOptions(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    const newQuestion: QuestionItem = {
      id: question?.id || `q-${Date.now()}`,
      chapter_number: chapterNumber,
      question_text: questionText,
      options,
      correct_option_index: correctIndex,
      explanation,
      difficulty,
      test_type: testType,
    };

    onSave(newQuestion);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2D2A4A]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="pixel-window max-w-xl w-full">
        <div className="pixel-window-bar">
          <h3 className="font-pixel text-xs text-[#2D2A4A] flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            {question ? 'EDIT QUESTION' : 'NEW QUESTION'}
          </h3>
          <button onClick={onClose} className="w-6 h-6 rounded bg-white border-2 border-[#2D2A4A] flex items-center justify-center hover:bg-rose-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 bg-white space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-extrabold text-[#2D2A4A] block mb-1">ชุดข้อสอบ</label>
              <select
                value={testType}
                onChange={(e) => setTestType(e.target.value as any)}
                className="pixel-input w-full p-2.5 text-xs font-bold"
              >
                <option value="pre_knowledge">ก่อนเรียน (ความรู้)</option>
                <option value="pre_skill">ก่อนเรียน (ทักษะ)</option>
                <option value="post_knowledge">หลังเรียน (ความรู้)</option>
                <option value="post_skill">หลังเรียน (ทักษะ)</option>
              </select>
            </div>

            <div>
              <label className="font-extrabold text-[#2D2A4A] block mb-1">บทที่</label>
              <select
                value={chapterNumber}
                onChange={(e) => setChapterNumber(Number(e.target.value))}
                className="pixel-input w-full p-2.5 text-xs font-bold"
              >
                <option value={1}>บทที่ 1 (เนื้อหาทั้งหมด)</option>
              </select>
            </div>
            
            <div>
              <label className="font-extrabold text-[#2D2A4A] block mb-1">ระดับความยาก</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="pixel-input w-full p-2.5 text-xs font-bold"
              >
                <option value="easy">ง่าย (Easy)</option>
                <option value="medium">ปานกลาง (Medium)</option>
                <option value="hard">ยาก (Hard)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-extrabold text-[#2D2A4A] block mb-1">โจทย์คำถาม</label>
            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              required
              rows={3}
              placeholder="กรอกโจทย์คำถามตรรกศาสตร์..."
              className="pixel-input w-full p-3 text-xs font-bold resize-none"
            />
          </div>

          <div>
            <label className="font-extrabold text-[#2D2A4A] block mb-1.5">ตัวเลือกคำตอบ (ติ๊กข้อที่ถูกต้อง)</label>
            <div className="space-y-2">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctIndex"
                    checked={correctIndex === idx}
                    onChange={() => setCorrectIndex(idx)}
                    className="accent-[#6366F1] w-4 h-4 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    required
                    placeholder={`ตัวเลือกที่ ${idx + 1}`}
                    className="pixel-input flex-1 p-2 text-xs font-bold"
                  />
                  {correctIndex === idx && (
                    <span className="text-[10px] bg-[#D1FAE5] border border-[#2D2A4A] text-[#065F46] font-extrabold px-2 py-0.5 rounded shrink-0">
                      ✓ เฉลย
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="font-extrabold text-[#2D2A4A] block mb-1">คำอธิบายเฉลย (Explanation)</label>
            <input
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="พิมพ์คำอธิบายประกอบเฉลย..."
              className="pixel-input w-full p-2.5 text-xs font-bold"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t-2 border-dashed border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="pixel-btn-white px-4 py-2 text-xs"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="pixel-btn-sunny px-5 py-2 text-xs font-extrabold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" /> บันทึกข้อสอบ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
