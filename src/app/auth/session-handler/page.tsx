'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import { PixelMascot } from '@/components/ui/PixelIcons';

export default function SessionHandlerPage() {
  const router = useRouter();
  const [status, setStatus] = useState('กำลังตรวจสอบ...');

  useEffect(() => {
    let isDone = false;

    const navigateUser = async (sessionUser: any) => {
      if (isDone) return;
      isDone = true;
      setStatus('เข้าสู่ระบบสำเร็จ! 🎉 กำลังนำไปยังหน้าหลัก...');

      try {
        const { data: student } = await supabase
          .from('students')
          .select('id')
          .eq('id', sessionUser.id)
          .maybeSingle();

        if (student) {
          router.replace('/student/dashboard');
        } else {
          window.location.replace('/student/complete-profile?refresh=' + Date.now());
        }
      } catch (e) {
        router.replace('/student/dashboard');
      }
    };

    // 1. ตรวจสอบ session ปัจจุบันทันที
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        navigateUser(session.user);
      }
    });

    // 2. ถ้ามี code query param (PKCE flow) ให้ exchange session
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
        if (data?.session?.user) {
          navigateUser(data.session.user);
        }
      });
    }

    // 3. ฟังเหตุการณ์ onAuthStateChange (รองรับ Implicit & PKCE flow ทุกกรณี)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        navigateUser(session.user);
      }
    });

    // 4. รอสูงสุด 8 วินาที หากไม่มี session จริงๆ ค่อยกลับหน้า login
    const timer = setTimeout(() => {
      if (!isDone) {
        setStatus('ไม่พบเซสชัน กำลังกลับสู่หน้าเข้าสู่ระบบ...');
        setTimeout(() => router.replace('/student/login'), 1200);
      }
    }, 8000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, [router]);

  return (
    <div className="min-h-[calc(100vh-90px)] flex items-center justify-center p-4">
      <div className="pixel-window max-w-sm w-full">
        <div className="pixel-window-bar">
          <span className="font-pixel">⏳ LOADING SAVE DATA...</span>
        </div>
        <div className="p-8 bg-white text-center space-y-5">
          <div className="w-20 h-20 rounded-xl bg-[#EEF2FF] border-[3px] border-[#2D2A4A] shadow-pixel-sm flex items-center justify-center mx-auto animate-pixel-float">
            <PixelMascot className="w-14 h-14" />
          </div>

          <div className="space-y-2">
            <Loader2 className="w-7 h-7 animate-spin text-[#6366F1] mx-auto" />
            <p className="text-sm font-extrabold text-[#2D2A4A]">{status}</p>
            <p className="text-xs font-semibold text-slate-500">Logic E-Learning กำลังตรวจสอบข้อมูลผู้เล่น...</p>
          </div>
        </div>
      </div>
    </div>
  );
}
