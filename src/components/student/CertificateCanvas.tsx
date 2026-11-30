'use client';

import { useRef, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import {
  SuperMushroom,
  MarioStar,
  MarioCoin,
  MarioCloud,
  MarioPipe,
  MarioCastle,
  MarioHero,
} from '@/components/ui/MarioSprites';
import { playStageClearSound } from '@/lib/sound/marioSound';

interface CertificateCanvasProps {
  studentName: string;
  studentId: string;
  className: string;
  completionDate?: string;
}

export default function CertificateCanvas({
  studentName,
  studentId,
  className,
  completionDate = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' }),
}: CertificateCanvasProps) {
  const certRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);

  const downloadPDF = async () => {
    if (!certRef.current || loading) return;
    playStageClearSound();
    setLoading(true);

    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      await document.fonts.ready;
      await new Promise((r) => setTimeout(r, 400));

      const el = certRef.current;
      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#C84C0C',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const W = pdf.internal.pageSize.getWidth();
      const H = pdf.internal.pageSize.getHeight();
      const ratio = Math.min(W / canvas.width, H / canvas.height);
      const x = (W - canvas.width * ratio) / 2;
      const y = (H - canvas.height * ratio) / 2;

      pdf.addImage(imgData, 'PNG', x, y, canvas.width * ratio, canvas.height * ratio);
      pdf.save('Logic_E-Learning_Mario_Certificate.pdf');
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาด กรุณาลองใหม่');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Printable Super Mario Bros. Certificate */}
      <div
        ref={certRef}
        className="w-full max-w-4xl mx-auto p-3 sm:p-4 rounded-2xl bg-[#C84C0C] border-4 border-black shadow-[8px_8px_0_#000] relative overflow-hidden font-sans"
        style={{ backgroundColor: '#C84C0C' }}
      >
        {/* 4 Golden [ ? ] Corner Rivets */}
        <span className="absolute top-2 left-2 w-3.5 h-3.5 bg-[#FFD93D] border-2 border-black z-20" />
        <span className="absolute top-2 right-2 w-3.5 h-3.5 bg-[#FFD93D] border-2 border-black z-20" />
        <span className="absolute bottom-2 left-2 w-3.5 h-3.5 bg-[#FFD93D] border-2 border-black z-20" />
        <span className="absolute bottom-2 right-2 w-3.5 h-3.5 bg-[#FFD93D] border-2 border-black z-20" />

        {/* Inner Certificate Board */}
        <div className="rounded-xl border-[3px] border-black overflow-hidden bg-[#FFFDF9]">
          {/* Top Super Mario Sky Banner */}
          <div className="bg-[#5C94FC] border-b-[3px] border-black px-6 pt-5 pb-4 relative overflow-hidden text-center">
            {/* Pixel Clouds Left & Right */}
            <div className="hidden sm:block absolute top-3 left-5 opacity-95">
              <MarioCloud className="w-20 h-10" />
            </div>
            <div className="hidden sm:block absolute top-4 right-5 opacity-95">
              <MarioCloud className="w-20 h-10" />
            </div>

            {/* Coins + Star Emblem */}
            <div className="relative z-10 flex items-center justify-center gap-2.5 mb-2">
              <MarioCoin className="w-5 h-6" />
              <SuperMushroom className="w-8 h-8" />
              <div className="w-14 h-14 rounded-2xl bg-[#F8B800] border-[3px] border-black shadow-[3px_3px_0_#000] flex items-center justify-center">
                <MarioStar className="w-9 h-9" />
              </div>
              <SuperMushroom className="w-8 h-8" />
              <MarioCoin className="w-5 h-6" />
            </div>

            <div className="relative z-10 inline-block bg-white px-5 py-1.5 rounded-xl border-[2.5px] border-black shadow-[3px_3px_0_#000]">
              <h1 className="font-arcade font-bold text-xl sm:text-2xl text-slate-900 tracking-wide">
                Logic <span className="text-[#E52521]">E-Learning</span>
              </h1>
            </div>
          </div>

          {/* Crisp Cream Parchment Center */}
          <div className="px-6 sm:px-12 pt-6 pb-4 text-center space-y-3 bg-[#FFFDF9]">
            <div>
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FEF08A] border-2 border-black text-slate-900 text-xs sm:text-sm font-extrabold shadow-[2px_2px_0_#000]">
                🚩 WORLD 1 COURSE CLEAR • ใบเกียรติบัตรสำเร็จหลักสูตรตรรกศาสตร์
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 font-semibold pt-1">
              ขอมอบใบเกียรติบัตรฉบับนี้เพื่อแสดงว่า
            </p>

            {/* Student Name Highlight Box */}
            <div className="py-2 px-6 inline-block max-w-full rounded-xl bg-[#FFF8E7] border-2 border-dashed border-[#C84C0C]">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#E52521] tracking-tight break-words">
                {studentName}
              </h2>
            </div>

            <div className="flex items-center justify-center gap-3 flex-wrap text-xs sm:text-sm font-bold text-slate-800">
              <span className="px-3 py-1 rounded-lg bg-slate-100 border-2 border-black">
                เลขที่: <strong className="text-[#2563EB]">{studentId}</strong>
              </span>
              <span className="px-3 py-1 rounded-lg bg-[#D9F99D] border-2 border-black">
                ห้องเรียน: <strong>{className}</strong>
              </span>
            </div>

            <p className="max-w-2xl mx-auto text-xs sm:text-sm text-slate-700 pt-1 leading-relaxed font-semibold px-2 whitespace-pre-wrap">
              ได้พิชิตภารกิจการเรียนรู้วิชาคณิตศาสตร์คอมพิวเตอร์ (ตรรกศาสตร์เบื้องต้น){'\n'}และผ่านการทดสอบวัดความรู้-ทักษะครบทุกด่านอย่างสมบูรณ์
            </p>

            {/* Date & Teacher Signature Row */}
            <div className="mt-6 pt-4 border-t-2 border-dashed border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end text-xs">
              <div className="text-center sm:text-left space-y-1">
                <div className="inline-flex items-center gap-1 mb-1">
                  <MarioStar className="w-4 h-4" />
                  <MarioStar className="w-4 h-4" />
                  <MarioStar className="w-4 h-4" />
                  <MarioStar className="w-4 h-4" />
                  <MarioStar className="w-4 h-4" />
                </div>
                <p className="text-[11px] text-slate-500 font-semibold">วันที่ออกใบเกียรติบัตร: <strong className="text-slate-800">{completionDate}</strong></p>
                <p className="text-[11px] text-slate-500 font-mono font-bold">
                  รหัสอ้างอิง: LOGIC-LE-2026-{String(studentId).padStart(4, '0')}
                </p>
              </div>

              <div className="text-center sm:text-right">
                <div className="inline-flex items-center gap-3 bg-[#FFF8E7] px-4 py-2 rounded-xl border-2 border-black">
                  <img
                    src="/images/teacher-chibi.jpg?v=mario"
                    alt="Teacher"
                    crossOrigin="anonymous"
                    className="w-11 h-11 rounded-lg border-2 border-black object-cover shrink-0"
                  />
                  <div className="text-left">
                    <div className="text-[#E52521] text-base font-arcade font-bold leading-none">Kru. Mail</div>
                    <p className="text-[11px] font-bold text-slate-800 mt-1">
                      ครูผู้สอนวิชาคณิตศาสตร์คอมพิวเตอร์
                    </p>
                    <p className="text-[10px] text-slate-500 font-semibold">Logic E-Learning</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Mario Scene Strip (Hero, Pipe, Flagpole, Castle on Grass & Bricks) */}
          <div className="bg-[#FFFDF9] pt-2">
            <div className="flex items-end justify-between px-6 sm:px-12 -mb-0.5">
              <div className="flex items-end gap-2.5">
                <MarioHero className="w-9 h-9" />
                <SuperMushroom className="w-6 h-6 mb-0.5" />
              </div>
              <div className="flex items-end gap-3">
                <MarioPipe className="w-8 h-9" />
                <MarioCastle className="w-11 h-11" />
              </div>
            </div>
            {/* Green Grass */}
            <div className="w-full h-2.5 bg-[#00A800] border-t-2 border-b-2 border-black" />
            {/* Terracotta Bricks */}
            <div
              className="w-full h-5"
              style={{
                backgroundColor: '#C84C0C',
                backgroundImage: 'linear-gradient(to right, #000 2px, transparent 2px)',
                backgroundSize: '28px 20px',
              }}
            />
          </div>
        </div>
      </div>

      {/* Download PDF Button */}
      <div className="flex justify-center mt-6">
        <button
          onClick={downloadPDF}
          disabled={loading}
          className="px-8 py-4 rounded-xl bg-[#00A800] hover:bg-[#14C414] disabled:opacity-60 border-[3px] border-black shadow-[inset_0_3px_0_#80D010,5px_5px_0_#000] active:translate-y-1 text-white text-sm sm:text-base font-bold flex items-center gap-3 cursor-pointer transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" /> กำลังสร้างไฟล์เกียรติบัตร PDF...
            </>
          ) : (
            <>
              <Download className="w-5 h-5" /> 🚩 ดาวน์โหลดใบเกียรติบัตรมาริโอ้ (PDF)
            </>
          )}
        </button>
      </div>
    </div>
  );
}
