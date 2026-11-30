/**
 * useSupabaseContent — อ่าน/เขียน Supabase สำหรับ lessons, questions, labs, announcements
 * ใช้แทน useContentStore (localStorage) เมื่อเชื่อมฐานข้อมูลจริงแล้ว
 */
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { CMSLesson, LabItem } from '@/lib/store/useContentStore';
import { QuestionItem, AnnouncementItem } from '@/types';

const FALLBACK_LESSONS_WHEN_OFFLINE: CMSLesson[] = [
  {
    id: 'preview-1',
    chapter_number: 1,
    title: 'บทที่ 1: ประพจน์และค่าความจริง (Propositions)',
    description: 'ทำความรู้จักกับประโยคที่เป็นประพจน์ การจำแนกประพจน์ และการหาค่าความจริงเบื้องต้น',
    duration_mins: 15,
    objectives: [
      'อธิบายความหมายของประพจน์ได้ถูกต้อง',
      'จำแนกได้ว่าประโยคใดเป็นประพจน์หรือไม่เป็นประพจน์',
      'บอกค่าความจริง (จริง T / เท็จ F) ของประพจน์ได้',
    ],
    video_url: '',
    slide_url: '',
    reflection_question: '',
    published: true,
  },
  {
    id: 'preview-2',
    chapter_number: 2,
    title: 'บทที่ 2: การเชื่อมประพจน์ (Logical Connectives)',
    description: 'เรียนรู้ตัวเชื่อมทางตรรกศาสตร์ ได้แก่ และ (∧), หรือ (∨), ถ้า...แล้ว (→), ก็ต่อเมื่อ (↔) และนิเสธ (~)',
    duration_mins: 20,
    objectives: [
      'เข้าใจสัญลักษณ์ของตัวเชื่อมประพจน์ทั้ง 5 ชนิด',
      'แปลงประโยคภาษาไทยเป็นสัญลักษณ์ตรรกศาสตร์ได้',
    ],
    video_url: '',
    slide_url: '',
    reflection_question: '',
    published: true,
  },
  {
    id: 'preview-3',
    chapter_number: 3,
    title: 'บทที่ 3: ตารางค่าความจริง (Truth Tables)',
    description: 'การสร้างตารางค่าความจริงเพื่อวิเคราะห์ผลลัพธ์ของประพจน์เชิงประกอบในทุกกรณี',
    duration_mins: 25,
    objectives: [
      'คำนวณจำนวนกรณีในตารางค่าความจริง (2^n) ได้',
      'สร้างตารางค่าความจริงของประพจน์ย่อยและประพจน์รวมได้แม่นยำ',
    ],
    video_url: '',
    slide_url: '',
    reflection_question: '',
    published: true,
  },
  {
    id: 'preview-4',
    chapter_number: 4,
    title: 'บทที่ 4: ประพจน์ที่สมมูลกัน (Logical Equivalence)',
    description: 'ตรวจสอบความสมมูลของประพจน์และกฎการลดรูปทางตรรกศาสตร์เบื้องต้น',
    duration_mins: 20,
    objectives: [
      'ตรวจสอบได้ว่าประพจน์สองรูปแบบสมมูลกันหรือไม่',
      'ประยุกต์ใช้กฎสมมูลในการเขียนนิเสธของประพจน์ได้',
    ],
    video_url: '',
    slide_url: '',
    reflection_question: '',
    published: true,
  },
  {
    id: 'preview-5',
    chapter_number: 5,
    title: 'บทที่ 5: สัจนิรันดร์และการอ้างเหตุผล (Tautology)',
    description: 'การตรวจสอบสัจนิรันดร์ด้วยวิธีหาข้อขัดแย้ง และการตรวจสอบความสมเหตุสมผล',
    duration_mins: 25,
    objectives: [
      'ตรวจสอบสัจนิรันดร์โดยวิธีสมมติให้เป็นเท็จได้รวดเร็ว',
      'วิเคราะห์การอ้างเหตุผลว่าสมเหตุสมผลหรือไม่',
    ],
    video_url: 'https://digital-board-game-eight.vercel.app',
    slide_url: '',
    reflection_question: '',
    published: true,
  },
];

// ─── Lessons ─────────────────────────────────────────────────────────────────
export function useLessons() {
  const [lessons, setLessons] = useState<CMSLesson[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLessons = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('lessons')
        .select('*')
        .order('chapter_number', { ascending: true });
      if (!error && data && data.length > 0) {
        setLessons(data as CMSLesson[]);
      } else if (error) {
        // Fallback when Supabase is paused/offline so UI preview still works smoothly
        setLessons(FALLBACK_LESSONS_WHEN_OFFLINE);
      }
    } catch {
      setLessons(FALLBACK_LESSONS_WHEN_OFFLINE);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchLessons(); }, [fetchLessons]);

  const addLesson = async (lesson: CMSLesson) => {
    const { error } = await supabase.from('lessons').insert([lesson]);
    if (!error) await fetchLessons();
    return !error;
  };

  const updateLesson = async (lesson: CMSLesson) => {
    const { error } = await supabase.from('lessons').update(lesson).eq('id', lesson.id);
    if (!error) await fetchLessons();
    return !error;
  };

  const deleteLesson = async (id: string) => {
    const { error } = await supabase.from('lessons').delete().eq('id', id);
    if (!error) await fetchLessons();
    return !error;
  };

  return { lessons, loading, addLesson, updateLesson, deleteLesson, refetch: fetchLessons };
}

// ─── Questions ────────────────────────────────────────────────────────────────
export function useQuestions(testType?: 'pre_knowledge' | 'pre_skill' | 'post_knowledge' | 'post_skill') {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('questions').select('*').order('created_at', { ascending: false });
    if (testType) {
      query = query.eq('test_type', testType);
    }
    const { data, error } = await query;
    if (!error && data) setQuestions(data as QuestionItem[]);
    setLoading(false);
  }, [testType]);

  useEffect(() => { fetchQuestions(); }, [fetchQuestions]);

  const addQuestion = async (q: QuestionItem) => {
    const { error } = await supabase.from('questions').insert([q]);
    if (!error) await fetchQuestions();
    return !error;
  };

  const updateQuestion = async (q: QuestionItem) => {
    const { error } = await supabase.from('questions').update(q).eq('id', q.id);
    if (!error) await fetchQuestions();
    return !error;
  };

  const deleteQuestion = async (id: string) => {
    const { error } = await supabase.from('questions').delete().eq('id', id);
    if (!error) await fetchQuestions();
    return !error;
  };

  const deleteQuestionsBySet = async (setId: string) => {
    const { error } = await supabase.from('questions').delete().eq('test_type', setId);
    if (!error) await fetchQuestions();
    return !error;
  };

  return { questions, loading, addQuestion, updateQuestion, deleteQuestion, deleteQuestionsBySet, refetch: fetchQuestions };
}

// ─── Labs ─────────────────────────────────────────────────────────────────────
export function useLabs() {
  const [labs, setLabs] = useState<LabItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLabs = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('labs')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && data) setLabs(data as LabItem[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchLabs(); }, [fetchLabs]);

  const addLab = async (lab: LabItem) => {
    const { error } = await supabase.from('labs').insert([lab]);
    if (!error) await fetchLabs();
    return !error;
  };

  const updateLab = async (lab: LabItem) => {
    const { error } = await supabase.from('labs').update(lab).eq('id', lab.id);
    if (!error) await fetchLabs();
    return !error;
  };

  const deleteLab = async (id: string) => {
    const { error } = await supabase.from('labs').delete().eq('id', id);
    if (!error) await fetchLabs();
    return !error;
  };

  return { labs, loading, addLab, updateLab, deleteLab, refetch: fetchLabs };
}

// ─── Announcements ────────────────────────────────────────────────────────────
export function useAnnouncements() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) setAnnouncements(data as AnnouncementItem[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAnnouncements(); }, [fetchAnnouncements]);

  const addAnnouncement = async (ann: AnnouncementItem) => {
    const { error } = await supabase.from('announcements').insert([ann]);
    if (!error) await fetchAnnouncements();
    return !error;
  };

  const deleteAnnouncement = async (id: string) => {
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    if (!error) await fetchAnnouncements();
    return !error;
  };

  return { announcements, loading, addAnnouncement, deleteAnnouncement, refetch: fetchAnnouncements };
}
