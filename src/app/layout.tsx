import './globals.css';
import Navbar from '@/components/layout/Navbar';
import type { Metadata, Viewport } from 'next';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: 'Logic E-Learning - ระบบเรียนรู้ตรรกศาสตร์ ปวช.',
  description: 'ระบบเรียนรู้ตรรกศาสตร์และคณิตศาสตร์คอมพิวเตอร์ สำหรับนักเรียนระดับประกาศนียบัตรวิชาชีพ (ปวช.)',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Kanit:wght@300;400;500;600;700;800&family=Prompt:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="pixel-bg text-slate-800 antialiased min-h-screen flex flex-col font-sans selection:bg-[#FFD93D] selection:text-black">
        <Navbar />
        <main className="flex-1 w-full max-w-[1600px] mx-auto px-2 sm:px-4">{children}</main>
      </body>
    </html>
  );
}
