'use client';

import TeacherSidebar from '@/components/layout/TeacherSidebar';
import { PrePostComparisonChart } from '@/components/teacher/AnalyticsCharts';
import {
  Users,
  CheckCircle2,
  TrendingUp,
  Clock,
  Gamepad2,
  Award,
  BarChart2,
  Info,
  MonitorPlay,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { th } from 'date-fns/locale';
import {
  QuestionBlock,
  BrickBlock,
  SuperMushroom,
  MarioStar,
  MarioCloud,
  MarioTopHUD,
  MarioGroundStrip,
} from '@/components/ui/MarioSprites';

export default function TeacherDashboardPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());
  const [coins, setCoins] = useState(10);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function fetchStudents() {
      try {
        const { data } = await supabase.from('students').select('*');
        if (data) setStudents(data);
      } catch { }
      setLoading(false);
    }
    fetchStudents();

    const channel = supabase.channel('students_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          setStudents((prev) => prev.map(s => s.id === payload.new.id ? payload.new : s));
        } else if (payload.eventType === 'INSERT') {
          setStudents((prev) => [...prev, payload.new]);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const totalStudents = students.length;
  let studentsCompleted = 0;
  let totalPreKnowledgeScore = 0;
  let preKnowledgeCount = 0;
  let totalPreSkillScore = 0;
  let preSkillCount = 0;
  let totalPostKnowledgeScore = 0;
  let postKnowledgeCount = 0;
  let totalPostSkillScore = 0;
  let postSkillCount = 0;
  let totalGameScore = 0;
  let gameCount = 0;
  let totalStudyTime = 0;
  let totalBadges = 0;

  students.forEach((s) => {
    const progress = s.progress_data;
    if (!progress) return;

    if (progress.completedLessons?.length >= 5 && progress.gameResult) {
      studentsCompleted++;
    }
    if (progress.preKnowledgeResult) {
      totalPreKnowledgeScore += progress.preKnowledgeResult.score;
      preKnowledgeCount++;
    }
    if (progress.preSkillResult) {
      totalPreSkillScore += progress.preSkillResult.score;
      preSkillCount++;
    }
    if (progress.postKnowledgeResult) {
      totalPostKnowledgeScore += progress.postKnowledgeResult.score;
      postKnowledgeCount++;
    }
    if (progress.postSkillResult) {
      totalPostSkillScore += progress.postSkillResult.score;
      postSkillCount++;
    }
    if (progress.gameResult) {
      totalGameScore += progress.gameResult.score;
      gameCount++;
    }
    if (progress.totalStudyTimeSec) {
      totalStudyTime += progress.totalStudyTimeSec;
    }
    if (progress.unlockedBadgeIds) {
      totalBadges += progress.unlockedBadgeIds.length;
    }
  });

  const avgPreKnowledge = preKnowledgeCount > 0 ? (totalPreKnowledgeScore / preKnowledgeCount).toFixed(1) : '—';
  const avgPreSkill = preSkillCount > 0 ? (totalPreSkillScore / preSkillCount).toFixed(1) : '—';
  const avgPostKnowledge = postKnowledgeCount > 0 ? (totalPostKnowledgeScore / postKnowledgeCount).toFixed(1) : '—';
  const avgPostSkill = postSkillCount > 0 ? (totalPostSkillScore / postSkillCount).toFixed(1) : '—';
  const avgGame = gameCount > 0 ? Math.round(totalGameScore / gameCount) : '—';
  const improvementKnowledge = (preKnowledgeCount > 0 && postKnowledgeCount > 0)
    ? (((totalPostKnowledgeScore / postKnowledgeCount) - (totalPreKnowledgeScore / preKnowledgeCount)) / 20 * 100).toFixed(0)
    : '—';
  const avgStudyMins = totalStudents > 0 ? Math.round((totalStudyTime / 60) / totalStudents) : '—';

  const classStats: Record<string, { preSum: number; preCount: number; postSum: number; postCount: number }> = {};
  students.forEach((s) => {
    const cls = s.class_name || 'ไม่ได้ระบุห้อง';
    if (!classStats[cls]) classStats[cls] = { preSum: 0, preCount: 0, postSum: 0, postCount: 0 };

    if (s.progress_data?.preKnowledgeResult) {
      classStats[cls].preSum += s.progress_data.preKnowledgeResult.score;
      classStats[cls].preCount++;
    }
    if (s.progress_data?.postKnowledgeResult) {
      classStats[cls].postSum += s.progress_data.postKnowledgeResult.score;
      classStats[cls].postCount++;
    }
  });

  const classData = Object.entries(classStats).map(([className, stats]) => ({
    class: className,
    pretest: stats.preCount > 0 ? parseFloat((stats.preSum / stats.preCount).toFixed(1)) : 0,
    posttest: stats.postCount > 0 ? parseFloat((stats.postSum / stats.postCount).toFixed(1)) : 0,
  }));

  const oneHourAgo = now - 60 * 60 * 1000;
  const activeStudents = [...students].filter(s => {
    return s.last_login_at && new Date(s.last_login_at).getTime() > oneHourAgo;
  }).sort((a, b) => {
    return new Date(b.last_login_at).getTime() - new Date(a.last_login_at).getTime();
  }).slice(0, 5);

  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <TeacherSidebar />

      <div className="flex-1 flex flex-col md:h-full overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD
            world="TEACHER"
            coins={coins}
            score={totalStudents * 100}
            onAddCoin={() => setCoins((c) => c + 1)}
          />
        </div>

        {/* Clouds */}
        <div className="pointer-events-none select-none">
          <div className="absolute top-20 left-10 opacity-90 animate-pixel-float">
            <MarioCloud className="w-24 h-12" />
          </div>
          <div className="absolute top-28 right-12 opacity-90 animate-pixel-float" style={{ animationDelay: '500ms' }}>
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-7">
            {/* Interactive [ ? ] Blocks */}
            <div className="flex items-center justify-center gap-1.5">
              <BrickBlock size="sm" />
              <QuestionBlock size="sm" onCoin={() => setCoins((c) => c + 1)} />
              <BrickBlock size="sm" />
              <QuestionBlock size="sm" onCoin={() => setCoins((c) => c + 1)} />
              <BrickBlock size="sm" />
            </div>

            {/* Crisp White-Board Mario Banner */}
            <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 sm:p-3.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
              <div className="bg-[#FFFDF9] border-[3px] border-black rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-3 md:max-w-[65%]">
                  <span className="inline-flex items-center gap-1.5 bg-[#FEF08A] text-slate-900 border-2 border-black px-3.5 py-1 rounded-full text-xs font-bold">
                    <MarioStar className="w-4 h-4" /> Logic E-Learning • Teacher Analytics
                  </span>
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                    แผงวิเคราะห์ผลการเรียนรู้ 🍄
                  </h1>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-md">
                    ระบบรายงานผลรายบุคคลและภาพรวมห้องเรียน — ข้อมูลอัปเดตแบบ Real-time
                  </p>
                </div>
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-[3px] border-black shadow-[5px_5px_0_#000] bg-[#FEF08A] p-1.5 shrink-0">
                  <img src="/images/teacher-chibi.jpg?v=mario" alt="Teacher Master" className="w-full h-full object-cover rounded-xl border-2 border-black" />
                </div>
              </div>
            </div>

            {totalStudents === 0 && !loading && (
              <div className="bg-white border-[3px] border-black rounded-xl p-5 shadow-[4px_4px_0_#000] flex items-center gap-4 text-slate-800">
                <div className="w-10 h-10 rounded-lg bg-[#FEF08A] border-2 border-black flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5 text-[#C84C0C]" />
                </div>
                <div>
                  <p className="font-bold text-sm">ยังไม่มีข้อมูลนักเรียน (หรือฐานข้อมูลกำลังพักอยู่)</p>
                  <p className="text-xs text-slate-600 mt-0.5">เมื่อเปิดฐานข้อมูลและมีนักเรียนเข้าเรียน ข้อมูลจะแสดงแบบ Real-time ทันที</p>
                </div>
              </div>
            )}

            {/* KPI Mario Item Box Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { icon: <Users className="w-5 h-5" />, label: 'นักเรียนทั้งหมด', value: totalStudents, suffix: 'คน', headerBg: 'bg-[#00A800] text-white' },
                { icon: <CheckCircle2 className="w-5 h-5" />, label: 'เรียนจบครบ 5 บท', value: studentsCompleted, suffix: 'คน', headerBg: 'bg-[#00A800] text-white' },
                { icon: <TrendingUp className="w-5 h-5" />, label: 'พัฒนาการความรู้', value: improvementKnowledge, suffix: '%', headerBg: 'bg-[#F8B800] text-slate-900' },
                { icon: <Gamepad2 className="w-5 h-5" />, label: 'คะแนนเกมเฉลี่ย', value: avgGame, suffix: 'แต้ม', headerBg: 'bg-[#C84C0C] text-white' },
                { icon: <BarChart2 className="w-5 h-5" />, label: 'Pre — ความรู้', value: avgPreKnowledge, suffix: '/ 20', headerBg: 'bg-[#00A800] text-white' },
                { icon: <BarChart2 className="w-5 h-5" />, label: 'Pre — ทักษะ', value: avgPreSkill, suffix: '/ 20', headerBg: 'bg-[#00A800] text-white' },
                { icon: <CheckCircle2 className="w-5 h-5" />, label: 'Post — ความรู้', value: avgPostKnowledge, suffix: '/ 20', headerBg: 'bg-[#F8B800] text-slate-900' },
                { icon: <CheckCircle2 className="w-5 h-5" />, label: 'Post — ทักษะ', value: avgPostSkill, suffix: '/ 20', headerBg: 'bg-[#E52521] text-white' },
                { icon: <Clock className="w-5 h-5" />, label: 'เวลาเรียนเฉลี่ย', value: avgStudyMins, suffix: 'นาที', headerBg: 'bg-[#F8B800] text-slate-900' },
                { icon: <Award className="w-5 h-5" />, label: 'ตราสะสมรวม', value: totalBadges, suffix: 'ตรา', headerBg: 'bg-[#E52521] text-white' },
              ].map((card, i) => (
                <div key={i} className="bg-white border-[3px] border-black rounded-xl shadow-[4px_4px_0_#000] overflow-hidden flex flex-col text-center hover:-translate-y-1 transition-transform">
                  <div className={`${card.headerBg} border-b-[2.5px] border-black py-1.5 px-2 font-bold text-xs flex items-center justify-center gap-1.5`}>
                    {card.icon}
                    <span className="truncate">{card.label}</span>
                  </div>
                  <div className="p-4 flex-1 flex items-center justify-center">
                    <div className="bg-[#FFF8E7] px-3 py-2 rounded-lg text-slate-900 font-extrabold text-base w-full border-2 border-black">
                      {card.value} <span className="text-xs font-semibold text-slate-600">{card.suffix}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Activity & Comparison Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden flex flex-col">
                <div className="bg-[#00A800] border-b-[3px] border-black px-5 py-3 text-white font-bold text-sm flex items-center justify-between">
                  <span>🟢 นักเรียนที่กำลังออนไลน์ (Live)</span>
                  <span className="bg-white text-slate-900 px-2.5 py-0.5 rounded-full text-xs border border-black">{activeStudents.length} คน</span>
                </div>
                <div className="p-5 flex-1 space-y-3">
                  {activeStudents.length > 0 ? (
                    activeStudents.map((student) => (
                      <div key={student.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#FFF8E7] border-2 border-black">
                        <div className="w-9 h-9 rounded-lg bg-[#F8B800] border-2 border-black text-slate-900 font-bold flex items-center justify-center shrink-0">
                          {student.first_name ? student.first_name.charAt(0) : '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                            {student.first_name} {student.last_name} <span className="font-medium text-slate-500 ml-1">({student.class_name})</span>
                          </h4>
                          <p className="text-xs text-[#00A800] font-semibold truncate mt-0.5 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#00A800] border border-black inline-block" />
                            {student.current_activity || 'อยู่ในระบบ'}
                          </p>
                        </div>
                        <div className="text-xs text-slate-500 font-medium text-right shrink-0">
                          {student.last_login_at && !isNaN(new Date(student.last_login_at).getTime())
                            ? formatDistanceToNow(new Date(student.last_login_at), { addSuffix: true, locale: th })
                            : 'เพิ่งเข้ามา'}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm font-medium py-10">
                      <SuperMushroom className="w-10 h-10 mb-2 opacity-80" />
                      ไม่มีนักเรียนออนไลน์ในขณะนี้
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white border-[3px] border-black rounded-2xl shadow-[6px_6px_0_#000] overflow-hidden">
                <div className="bg-[#C84C0C] border-b-[3px] border-black px-5 py-3 text-white font-bold text-sm">
                  📊 เปรียบเทียบคะแนนรายห้องเรียน (Pre vs Post)
                </div>
                <div className="p-5">
                  <PrePostComparisonChart data={classData} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <MarioGroundStrip />
      </div>
    </div>
  );
}
