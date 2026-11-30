import { useState, useEffect } from 'react';
import { StudentReportItem } from '@/types';
import { supabase } from '@/lib/supabase/client';
import { exportToCSV } from '@/lib/exportUtils';
import { resetStudentProgressInDB, deleteStudentFromDB } from '@/lib/supabase/db';
import { Search, Filter, FileSpreadsheet, Sparkles, Loader2, RotateCcw, Trash2 } from 'lucide-react';

export default function StudentReportTable() {
  const [data, setData] = useState<StudentReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('ทั้งหมด');
  const [minScore, setMinScore] = useState<number>(0);

  async function fetchData() {
    const { data: students } = await supabase.from('students').select('*').order('last_login_at', { ascending: false });
    const { data: questProgress } = await supabase.from('quest_progress').select('*');
    const { data: testResults } = await supabase.from('test_results').select('*');
    const { data: gameProgress } = await supabase.from('game_progress').select('*');

    if (students) {
      const questMap = new Map((questProgress || []).map(q => [q.student_id, q]));
      
      const reports = students.map((s) => {
        const p = s.progress_data || {};
        const q = questMap.get(s.id);
        
        const studentTests = (testResults || []).filter(t => t.student_id === s.id);
        const preK = studentTests.find(t => t.test_type === 'pre_knowledge')?.score ?? p.preKnowledgeResult?.score ?? 0;
        const preS = studentTests.find(t => t.test_type === 'pre_skill')?.score ?? p.preSkillResult?.score ?? 0;
        const postK = studentTests.find(t => t.test_type === 'post_knowledge')?.score ?? p.postKnowledgeResult?.score ?? 0;
        const postS = studentTests.find(t => t.test_type === 'post_skill')?.score ?? p.postSkillResult?.score ?? 0;

        const studentGame = (gameProgress || []).filter(g => g.student_id === s.id);
        const gScore = studentGame[0]?.points ?? p.gameResult?.score ?? 0;

        const completedLessonsCount = q?.completed_lessons?.length || p.completedLessons?.length || 0;

        return {
          id: s.id,
          student_id: s.number > 0 ? s.number : '-',
          full_name: `${s.first_name || ''} ${s.last_name || ''}`,
          class_name: s.class_name || '-',
          preKnowledge: preK,
          preSkill: preS,
          completedLessons: completedLessonsCount,
          gameScore: gScore,
          postKnowledge: postK,
          postSkill: postS,
          lastLoginAt: s.last_login_at || '',
        };
      });
      setData(reports as any);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchData();

    const channel = supabase.channel('students_table_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, () => {
        fetchData();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleResetStudent = async (studentId: string, name: string) => {
    const ok = window.confirm(`⚠️ ยืนยันการรีเซ็ตคะแนนและความคืบหน้าทั้งหมดของ "${name}" ใช่หรือไม่?\n\n(คะแนนสอบ Pre/Post, การผ่านบทเรียน, บอร์ดเกม และแบบประเมิน จะถูกล้างเป็น 0 ให้นักเรียนเริ่มใหม่ได้)`);
    if (!ok) return;

    setProcessingId(studentId);
    const res = await resetStudentProgressInDB(studentId);
    if (res.success) {
      alert(`✅ รีเซ็ตคะแนนของ "${name}" เรียบร้อยแล้ว`);
      await fetchData();
    } else {
      alert('เกิดข้อผิดพลาดในการรีเซ็ต กรุณาลองใหม่อีกครั้ง');
    }
    setProcessingId(null);
  };

  const handleDeleteStudent = async (studentId: string, name: string) => {
    const ok = window.confirm(`🛑 ยืนยันการลบนักเรียน "${name}" ออกจากระบบถาวร?`);
    if (!ok) return;

    setProcessingId(studentId);
    const res = await deleteStudentFromDB(studentId);
    if (res.success) {
      alert(`✅ ลบข้อมูลนักเรียนเรียบร้อยแล้ว`);
      await fetchData();
    } else {
      alert('เกิดข้อผิดพลาดในการลบ กรุณาลองใหม่อีกครั้ง');
    }
    setProcessingId(null);
  };

  const filteredData = data.filter((item: any) => {
    const matchesSearch =
      item.full_name.includes(searchTerm) || String(item.student_id).includes(searchTerm);
    const matchesClass = selectedClass === 'ทั้งหมด' || item.class_name === selectedClass;
    const matchesScore = (item.postKnowledge ?? 0) >= minScore;
    return matchesSearch && matchesClass && matchesScore;
  });

  const handleExportCSV = () => {
    exportToCSV(filteredData);
  };

  return (
    <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
      <div className="bg-[#00A800] border-b-[3px] border-black px-5 py-3 text-white flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-sm flex items-center gap-2">
          📋 รายชื่อและคะแนนผู้เรียน ({filteredData.length}/{data.length})
        </span>
        <button
          onClick={handleExportCSV}
          className="px-4 py-1.5 rounded-xl bg-[#F8B800] hover:bg-[#FFE047] border-2 border-black text-slate-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-[2px_2px_0_#000]"
        >
          <FileSpreadsheet className="w-4 h-4" /> Export CSV / Excel
        </button>
      </div>

      <div className="p-5 sm:p-6 bg-white space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h3 className="font-black text-sm text-[#2D2A4A] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F59E0B]" /> ตารางคะแนนและการจัดการผู้เล่นรายบุคคล
            </h3>
            <p className="text-xs text-slate-500 font-bold mt-0.5">
              แสดง {filteredData.length} จาก {data.length} รายการ (สามารถกดรีเซ็ตคะแนนหรือลบข้อมูลรายบุคคลได้)
            </p>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาชื่อ หรือ เลขที่..."
              className="pixel-input w-full pl-9 pr-3 py-2 text-xs font-bold"
            />
          </div>

          <div className="relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="pixel-input w-full pl-9 pr-3 py-2 text-xs font-bold text-[#2D2A4A]"
            >
              <option value="ทั้งหมด">ห้องเรียน: ทั้งหมด</option>
              <option value="ปวช.1 ธดท.">ปวช.1 ธดท.</option>
            </select>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#FFFDF7] border-2 border-[#2D2A4A] rounded-lg">
            <span className="text-xs text-[#2D2A4A] font-extrabold whitespace-nowrap">ขั้นต่ำ Post:</span>
            <input
              type="range"
              min="0"
              max="20"
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-full accent-[#6366F1] cursor-pointer"
            />
            <span className="text-xs font-pixel font-bold text-[#6366F1] w-6 text-right">{minScore}</span>
          </div>
        </div>

        {/* Pixel Styled Table */}
        <div className="overflow-x-auto rounded-lg border-2 border-[#2D2A4A]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#EEF2FF] text-[#2D2A4A] font-extrabold border-b-2 border-[#2D2A4A]">
                <th className="p-3">เวลาที่เข้ามา</th>
                <th className="p-3">เลขที่</th>
                <th className="p-3">ชื่อ-นามสกุล</th>
                <th className="p-3">ห้องเรียน</th>
                <th className="p-3 text-center">ก่อนเรียน</th>
                <th className="p-3 text-center">ก่อนทักษะ</th>
                <th className="p-3 text-center">ด่านบทเรียน</th>
                <th className="p-3 text-center">เกม</th>
                <th className="p-3 text-center">หลังเรียน</th>
                <th className="p-3 text-center">หลังทักษะ</th>
                <th className="p-3 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredData.map((item: any) => (
                <tr key={item.id} className="hover:bg-[#FFFDF7] transition-colors">
                  <td className="p-3 text-slate-500 font-bold">{item.lastLoginAt ? new Date(item.lastLoginAt).toLocaleString('th-TH') : '-'}</td>
                  <td className="p-3 font-pixel font-bold text-[#2D2A4A]">{item.student_id}</td>
                  <td className="p-3 font-extrabold text-[#2D2A4A]">{item.full_name}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#2D2A4A] text-[#2D2A4A] text-[10px] font-extrabold">
                      {item.class_name}
                    </span>
                  </td>
                  <td className="p-3 text-center font-pixel font-bold text-slate-700">{item.preKnowledge}</td>
                  <td className="p-3 text-center font-pixel font-bold text-slate-700">{item.preSkill}</td>
                  <td className="p-3 text-center font-pixel font-bold text-[#065F46]">{item.completedLessons}/5</td>
                  <td className="p-3 text-center font-pixel font-bold text-[#D97706]">{item.gameScore}</td>
                  <td className="p-3 text-center font-pixel font-bold text-[#6366F1]">{item.postKnowledge}</td>
                  <td className="p-3 text-center font-pixel font-bold text-[#EC4899]">{item.postSkill}</td>
                  
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => handleResetStudent(item.id, item.full_name)}
                        disabled={processingId === item.id}
                        className="px-2.5 py-1 rounded bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#2D2A4A] text-[#2D2A4A] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        title="รีเซ็ตคะแนนและความคืบหน้าทั้งหมดเป็น 0"
                      >
                        {processingId === item.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="w-3.5 h-3.5" />
                        )}
                        <span>รีเซ็ต</span>
                      </button>

                      <button
                        onClick={() => handleDeleteStudent(item.id, item.full_name)}
                        disabled={processingId === item.id}
                        className="p-1.5 rounded bg-[#FFE4E6] hover:bg-rose-200 border border-[#2D2A4A] text-[#BE123C] cursor-pointer disabled:opacity-50"
                        title="ลบนักเรียนคนนี้ออกจากระบบ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-slate-400 font-bold text-xs">
                    {loading ? 'กำลังโหลดข้อมูลนักเรียน...' : 'ไม่พบข้อมูลนักเรียนตรงตามเงื่อนไขการค้นหา'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
