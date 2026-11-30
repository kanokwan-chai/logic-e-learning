import { X } from 'lucide-react';
import { PixelLock } from '@/components/ui/PixelIcons';

export default function LockedAlertModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-[100] bg-[#2D2A4A]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="pixel-window max-w-sm w-full">
        <div className="pixel-window-bar">
          <span className="font-pixel">🔒 STAGE LOCKED!</span>
          <button onClick={onClose} className="w-6 h-6 rounded bg-white border-2 border-[#2D2A4A] flex items-center justify-center hover:bg-rose-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="p-6 sm:p-7 bg-[#FFFDF7] flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-[#FEF3C7] border-[3px] border-[#2D2A4A] rounded-xl flex items-center justify-center mb-4 shadow-pixel-sm animate-pixel-float">
            <PixelLock className="w-9 h-9" />
          </div>
          <h3 className="text-lg font-extrabold text-[#2D2A4A] mb-2">ด่านนี้ยังถูกล็อกอยู่!</h3>
          <p className="text-xs sm:text-sm font-bold text-slate-600 mb-6 leading-relaxed">
            กรุณาเคลียร์ภารกิจก่อนหน้าตามลำดับ<br/>ให้สำเร็จก่อนเข้าสู่ด่านนี้นะคะ ✦
          </p>
          <button onClick={onClose} className="pixel-btn-sunny w-full py-3 text-sm font-pixel">
            ▶ OK! รับทราบ
          </button>
        </div>
      </div>
    </div>
  );
}
