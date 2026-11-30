'use client';

import TeacherSidebar from '@/components/layout/TeacherSidebar';
import StudentReportTable from '@/components/teacher/StudentReportTable';
import { Users } from 'lucide-react';
import { MarioCloud, MarioGroundStrip, MarioTopHUD, SuperMushroom } from '@/components/ui/MarioSprites';

export default function TeacherReportsPage() {
  return (
    <div className="min-h-[calc(100vh-84px)] my-2 border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0_#000] md:flex md:h-[calc(100vh-96px)]">
      <TeacherSidebar />

      <div className="flex-1 flex flex-col overflow-y-auto bg-[#5C94FC] relative">
        <div className="sticky top-0 z-30">
          <MarioTopHUD world="REPORT" coins={10} score={1000} />
        </div>

        <div className="pointer-events-none select-none">
          <div className="absolute top-20 right-10 opacity-90 animate-pixel-float">
            <MarioCloud className="w-28 h-14" />
          </div>
        </div>

        <div className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          <div className="bg-[#E52521] border-4 border-black rounded-2xl p-2.5 shadow-[inset_0_4px_0_#FF7370,6px_6px_0_#000]">
            <div className="bg-white border-[3px] border-black rounded-xl p-5 sm:p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[#FEF08A] border-[2.5px] border-black flex items-center justify-center shrink-0">
                <SuperMushroom className="w-9 h-9" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Users className="w-6 h-6 text-[#E52521]" /> รายงานผลการเรียนรู้นักเรียน
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                  ค้นหา กรองห้องเรียน ดูผลคะแนน Pre/Post-test พัฒนาการ และ Export ข้อมูลเป็นไฟล์ CSV / Excel
                </p>
              </div>
            </div>
          </div>

          <StudentReportTable />
        </div>

        <MarioGroundStrip />
      </div>
    </div>
  );
}
