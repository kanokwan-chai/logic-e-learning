'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FileQuestion,
  BookMarked,
  Megaphone,
  Menu,
  X,
  Star,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { MarioPipe, MarioCastle } from '@/components/ui/MarioSprites';
import { playCoinSound } from '@/lib/sound/marioSound';

export default function TeacherSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const navItems = [
    { step: 'HQ', label: 'Dashboard ครู', href: '/teacher/dashboard', icon: LayoutDashboard },
    { step: '1-1', label: 'รายงานนักเรียน', href: '/teacher/reports', icon: Users, badge: 'Export' },
    { step: '1-2', label: 'คลังข้อสอบ', href: '/teacher/question-bank', icon: FileQuestion },
    { step: '1-3', label: 'จัดการบทเรียน', href: '/teacher/lessons', icon: BookMarked },
    { step: '1-4', label: 'ประกาศข่าวสาร', href: '/teacher/announcements', icon: Megaphone },
    { step: '1-5', label: 'แบบประเมิน', href: '/teacher/survey', icon: Star },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-4 right-4 z-50 p-2 bg-[#F8B800] border-[2.5px] border-black rounded-xl shadow-[3px_3px_0_#000] text-slate-900"
      >
        <Menu className="w-5 h-5" />
      </button>

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mario Teacher Sidebar */}
      <aside 
        className={`fixed md:static inset-y-0 left-0 z-50 md:z-30 w-64 bg-[#FFF8E7] border-r-4 border-black shrink-0 flex flex-col transition-transform duration-200 ${
          isOpen ? 'translate-x-0 shadow-[6px_6px_0_#000]' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 bg-[#C84C0C] border-b-4 border-black text-white shadow-[inset_0_3px_0_#FCA044]">
          <Link
            href="/teacher/dashboard"
            onClick={() => playCoinSound()}
            className="flex items-center gap-2.5 group"
          >
            <MarioPipe className="w-6 h-7 shrink-0" />
            <div className="flex flex-col">
              <span className="font-bold text-sm text-[#FFD93D] leading-none">
                Logic E-Learning
              </span>
              <span className="text-xs text-white font-semibold mt-0.5">
                เมนูจัดการครูผู้สอน
              </span>
            </div>
          </Link>
          <button onClick={() => setIsOpen(false)} className="md:hidden p-1 bg-white border-2 border-black rounded text-slate-900">
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 flex flex-col justify-between">
          <div className="space-y-2">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/teacher/dashboard' && pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => playCoinSound()}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl border-[2.5px] transition-all font-bold text-xs sm:text-sm ${
                    isActive
                      ? 'bg-[#00A800] text-white border-black shadow-[inset_0_3px_0_#80D010,3px_3px_0_#000] -translate-y-0.5'
                      : 'bg-white text-slate-800 border-black/40 hover:border-black hover:bg-[#FEF08A]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#FFD93D]' : 'text-[#E52521]'}`} />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border-2 border-black font-bold ${
                        isActive ? 'bg-[#FFD93D] text-slate-900' : 'bg-[#D9F99D] text-slate-900'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="mt-6 p-3.5 rounded-xl bg-[#5C94FC] border-[2.5px] border-black shadow-[3px_3px_0_#000] flex items-center gap-3 text-white">
            <MarioCastle className="w-10 h-10 shrink-0" />
            <div>
              <p className="text-xs font-extrabold">Teacher Castle</p>
              <p className="text-[11px] text-white/90">จัดการด่าน & ข้อสอบ</p>
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}
