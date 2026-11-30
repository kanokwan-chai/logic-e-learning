'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Gamepad2, FileCheck2, Menu, X, Lock, Sparkles, Star, ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useLearningStore } from '@/lib/store/useLearningStore';
import { useLessons } from '@/lib/hooks/useSupabaseContent';
import LockedAlertModal from '@/components/ui/LockedAlertModal';
import StudentActivityTracker from '@/components/student/StudentActivityTracker';
import FloatingChatbot from '@/components/student/FloatingChatbot';
import { SuperMushroom, MarioPipe } from '@/components/ui/MarioSprites';
import { playCoinSound, playBumpSound, playPowerUpSound } from '@/lib/sound/marioSound';

export default function StudentSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showLockedAlert, setShowLockedAlert] = useState(false);

  const { lessons: allLessons } = useLessons();
  const publishedLessons = allLessons.filter((l) => l.published);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const saved = localStorage.getItem('student_sidebar_collapsed');
    if (saved !== null) {
      setIsCollapsed(saved === 'true');
    }
  }, []);

  const toggleCollapse = () => {
    playCoinSound();
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem('student_sidebar_collapsed', String(next));
  };

  const {
    preKnowledgeResult,
    preSkillResult,
    completedLessons,
    gameResult,
    postKnowledgeResult,
    postSkillResult,
    surveyCompleted,
  } = useLearningStore();

  const allLessonsDone = publishedLessons.length > 0 
    ? publishedLessons.every((l) => completedLessons.includes(l.id))
    : completedLessons.length >= 1;

  const quests = [
    { step: 'MAP', label: 'หน้าหลัก WORLD 1', href: '/student/dashboard', icon: Home, isLocked: false, isDone: false, isHome: true },
    { step: '1-1', label: 'ก่อนเรียน (ความรู้)', href: '/student/tests/pre_knowledge', icon: FileCheck2, isLocked: false, isDone: !!preKnowledgeResult },
    { step: '1-2', label: 'ก่อนเรียน (ทักษะ)', href: '/student/tests/pre_skill', icon: FileCheck2, isLocked: !preKnowledgeResult, isDone: !!preSkillResult },
    { step: '1-3', label: 'บทเรียนตรรกศาสตร์', href: '/student/lessons', icon: BookOpen, isLocked: !preSkillResult, isDone: allLessonsDone },
    { step: '1-4', label: 'Digital Board Game', href: '/student/game', icon: Gamepad2, isLocked: !allLessonsDone, isDone: !!gameResult },
    { step: '1-5', label: 'หลังเรียน (ความรู้)', href: '/student/tests/post_knowledge', icon: FileCheck2, isLocked: !gameResult, isDone: !!postKnowledgeResult },
    { step: '1-6', label: 'หลังเรียน (ทักษะ)', href: '/student/tests/post_skill', icon: FileCheck2, isLocked: !postKnowledgeResult, isDone: !!postSkillResult },
    { step: '1-7', label: 'ประเมินความพึงพอใจ', href: '/student/survey', icon: Star, isLocked: !postSkillResult, isDone: !!surveyCompleted },
  ];

  return (
    <>
      <StudentActivityTracker />

      {/* Mobile Hamburger Toggle Button */}
      <button 
        onClick={() => setIsOpen(true)} 
        className="md:hidden fixed top-4 right-4 z-50 p-2 bg-[#F8B800] border-[3px] border-black rounded-lg shadow-[3px_3px_0_#000] text-black"
        aria-label="เปิดเมนู"
      >
        <Menu className="w-5 h-5" />
      </button>

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-40 md:hidden" 
          onClick={() => setIsOpen(false)} 
        />
      )}

      {/* Mario Warp Zone Sidebar */}
      <aside 
        className={`fixed md:static inset-y-0 left-0 z-50 md:z-30 bg-[#FFF8E7] border-r-4 border-black shrink-0 flex flex-col transition-all duration-200 ${
          isOpen ? 'translate-x-0 shadow-[6px_6px_0_#000]' : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'md:w-20' : 'md:w-64'}`}
      >
        {/* Brick Header */}
        <div className={`h-16 flex bg-[#C84C0C] border-b-4 border-black text-white shadow-[inset_0_3px_0_#FCA044] ${
          isCollapsed ? 'flex-col items-center justify-center gap-1 py-1' : 'items-center px-4 justify-between'
        }`}>
          <Link
            href="/student/dashboard"
            onClick={() => playCoinSound()}
            className={`flex items-center gap-2 group overflow-hidden ${isCollapsed ? 'justify-center w-full' : ''}`}
            title="WARP ZONE"
          >
            <MarioPipe className="w-6 h-7 shrink-0" />
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-arcade text-[10px] text-[#FFD93D] drop-shadow-[1px_1px_0_#000] leading-none truncate">
                  WARP ZONE
                </span>
                <span className="text-[11px] font-extrabold text-white mt-0.5 truncate">
                  ท่อวาร์ปเลือกด่าน
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={toggleCollapse}
            className="hidden md:flex items-center justify-center w-7 h-7 rounded bg-[#F8B800] border-2 border-black shadow-[2px_2px_0_#000] text-black hover:bg-[#FFE047] transition-colors cursor-pointer"
            title={isCollapsed ? 'ขยายแถบเมนู' : 'พับเก็บแถบเมนู'}
            aria-label="Toggle sidebar"
          >
            {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>

          <button 
            onClick={() => setIsOpen(false)} 
            className={`md:hidden p-1 bg-white border-2 border-black text-black hover:bg-rose-100 rounded ${isCollapsed ? 'mt-1' : 'ml-auto'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto p-2.5 flex flex-col">
          <div className="space-y-2">
            {quests.map((item) => {
              const isActive = item.isHome
                ? pathname === '/student/dashboard'
                : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.isLocked ? '#' : item.href}
                  onClick={(e) => { 
                    if (item.isLocked) { 
                      e.preventDefault();
                      playBumpSound();
                      setShowLockedAlert(true); 
                    } else {
                      playCoinSound();
                    }
                  }}
                  title={item.label}
                  className={`relative flex items-center transition-all font-extrabold text-xs rounded-lg border-[2.5px] ${
                    isCollapsed 
                      ? 'justify-center p-2.5' 
                      : 'gap-2.5 px-3 py-2.5'
                  } ${
                    item.isLocked 
                      ? 'bg-slate-200/70 border-dashed border-slate-400 text-slate-500 cursor-not-allowed opacity-70' 
                      : isActive 
                        ? 'bg-[#00A800] border-black text-white shadow-[inset_0_3px_0_#80D010,3px_3px_0_#000] -translate-y-0.5'
                        : item.isDone
                          ? 'bg-[#D9F99D] border-black text-black hover:bg-[#BEF264]'
                          : 'bg-white border-black/40 hover:border-black hover:bg-[#FEF08A] text-black'
                  }`}
                >
                  {isCollapsed ? (
                    <Icon className="w-5 h-5 shrink-0" />
                  ) : (
                    <>
                      <span className={`font-arcade text-[8px] px-1.5 py-0.5 rounded border-2 border-black ${
                        isActive
                          ? 'bg-[#F8B800] text-black'
                          : item.isDone
                            ? 'bg-[#80D010] text-black'
                            : 'bg-[#FFF8E7] text-black'
                      }`}>
                        {item.isDone ? '★' : item.step}
                      </span>
                      <span className="truncate flex-1">{item.label}</span>
                      {isActive && !item.isLocked && <span className="font-arcade text-[9px]">◀</span>}
                      {item.isLocked && <Lock className="w-3.5 h-3.5 ml-auto shrink-0 text-[#C84C0C]" />}
                    </>
                  )}
                </Link>
              );
            })}
          </div>

          {/* 1-UP Mushroom AI Helper */}
          {pathname.includes('/student/lessons') && (
            <div className={`mt-auto pt-4 ${isCollapsed ? 'px-0.5' : ''}`}>
              {isCollapsed ? (
                <button
                  onClick={() => {
                    playPowerUpSound();
                    window.dispatchEvent(new CustomEvent('open-chatbot'));
                  }}
                  className="w-full aspect-square rounded-lg bg-[#F8B800] border-[3px] border-black text-black flex items-center justify-center shadow-[3px_3px_0_#000] hover:-translate-y-0.5 cursor-pointer"
                  title="ถามเห็ดผู้ช่วย AI"
                >
                  <SuperMushroom className="w-7 h-7" />
                </button>
              ) : (
                <div className="p-3.5 rounded-xl bg-[#5C94FC] border-[3px] border-black shadow-[4px_4px_0_#000] space-y-2.5 text-white">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg bg-[#F8B800] border-2 border-black flex items-center justify-center shrink-0">
                      <SuperMushroom className="w-7 h-7 animate-bounce" />
                    </div>
                    <div>
                      <h4 className="font-arcade text-[#FFD93D] text-[10px] drop-shadow-[1px_1px_0_#000]">1-UP AI HELPER</h4>
                      <p className="text-[11px] text-white font-extrabold drop-shadow-[1px_1px_0_#000]">ติดด่านไหนถามเห็ดน้อยได้!</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      playPowerUpSound();
                      window.dispatchEvent(new CustomEvent('open-chatbot'));
                    }}
                    className="w-full py-2 rounded-lg bg-[#F8B800] hover:bg-[#FFE047] border-2 border-black shadow-[2px_2px_0_#000] active:translate-y-0.5 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> เรียกเห็ดผู้ช่วย AI
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>
      </aside>

      <LockedAlertModal isOpen={showLockedAlert} onClose={() => setShowLockedAlert(false)} />
      {pathname.includes('/student/lessons') && <FloatingChatbot />}
    </>
  );
}
