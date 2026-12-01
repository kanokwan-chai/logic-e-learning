'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Send, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { SuperMushroom, MarioHero, MarioStar } from '@/components/ui/MarioSprites';
import { playCoinSound, playPowerUpSound } from '@/lib/sound/marioSound';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
}

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: 'ยาฮู้ว! 🍄 สวัสดีครับนักผจญภัย! ติดด่านตรรกศาสตร์ตรงไหน ถามเห็ดผู้ช่วย 1-UP ได้เลยครับ!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true);
    window.addEventListener('open-chatbot', handleOpenChat);
    return () => window.removeEventListener('open-chatbot', handleOpenChat);
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    playCoinSound();
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const history = messages
        .filter(m => !m.isError)
        .map(m => ({
          role: m.role,
          content: m.content,
        }))
        .concat({ role: 'user', content: userMessage });

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'เห็ดผู้ช่วย AI ตอบกลับไม่สำเร็จ กรุณาลองใหม่อีกครั้งนะครับ 🍄');
      }

      playCoinSound();
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: data.text }]);
    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'assistant', 
        isError: true,
        content: error?.message || 'ขออภัยครับ สัญญาณเชื่อมต่อขัดข้องชั่วคราว ลองพิมพ์ถามใหม่อีกครั้งนะครับ 🍄'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Mario [ ? ] / Mushroom Helper Block */}
      {!isOpen && (
        <button
          onClick={() => {
            playPowerUpSound();
            setIsOpen(true);
          }}
          className="fixed bottom-6 right-6 w-16 h-16 bg-[#F8B800] border-4 border-black rounded-xl shadow-[inset_-4px_-4px_0_#C87000,inset_4px_4px_0_#FFE878,5px_5px_0_#000] flex items-center justify-center hover:-translate-y-1 active:translate-y-0.5 transition-all z-50 cursor-pointer"
          title="ถามเห็ดผู้ช่วย AI (1-UP Helper)"
        >
          <SuperMushroom className="w-10 h-10 animate-bounce" />
        </button>
      )}

      {/* Mario Toad House Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[410px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-6rem)] bg-[#FFF8E7] border-4 border-black rounded-xl shadow-[8px_8px_0_#000] flex flex-col z-50 overflow-hidden">
          {/* Mario Red Header */}
          <div className="bg-[#E52521] border-b-4 border-black py-3 px-4 flex items-center justify-between shrink-0 shadow-[inset_0_3px_0_#FF7370]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-[#F8B800] rounded-lg border-2 border-black flex items-center justify-center shadow-[2px_2px_0_#000]">
                <SuperMushroom className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-arcade text-white text-xs drop-shadow-[2px_2px_0_#000] flex items-center gap-1.5">
                  TOAD HOUSE AI <MarioStar className="w-4 h-4" />
                </h3>
                <p className="text-[#FFF59D] text-[11px] font-extrabold drop-shadow-[1px_1px_0_#000]">ผู้ช่วยใบ้ความรู้วิชาตรรกศาสตร์</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded bg-[#F8B800] hover:bg-white border-2 border-black flex items-center justify-center text-black cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#5C94FC] scroll-smooth">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-9 h-9 rounded-lg border-2 border-black flex items-center justify-center shrink-0 shadow-[2px_2px_0_#000] ${
                  msg.role === 'user' ? 'bg-[#F8B800]' : 'bg-white'
                }`}>
                  {msg.role === 'user' ? <MarioHero className="w-7 h-7" /> : <SuperMushroom className="w-6 h-6" />}
                </div>
                
                <div className={`px-3.5 py-2.5 rounded-lg max-w-[82%] text-xs sm:text-[13px] font-bold leading-relaxed border-[3px] border-black shadow-[3px_3px_0_#000] ${
                  msg.role === 'user' 
                    ? 'bg-[#00A800] text-white' 
                    : 'bg-[#FFF8E7] text-black'
                }`}>
                  {msg.role === 'user' ? (
                    msg.content
                  ) : (
                    <div className="prose prose-sm max-w-none prose-p:leading-relaxed">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-white border-2 border-black flex items-center justify-center shrink-0 shadow-[2px_2px_0_#000]">
                  <SuperMushroom className="w-6 h-6 animate-bounce" />
                </div>
                <div className="px-4 py-3 rounded-lg bg-[#FFF8E7] border-[3px] border-black shadow-[3px_3px_0_#000] flex items-center gap-1.5 font-arcade text-[10px] text-black">
                  THINKING...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-2" />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-[#C84C0C] border-t-4 border-black shrink-0">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
                placeholder="พิมพ์ถามข้อสงสัยได้เลย..."
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#FFF8E7] border-[3px] border-black text-xs sm:text-sm font-extrabold text-black focus:outline-none"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="px-4 py-2.5 rounded-lg bg-[#F8B800] hover:bg-[#FFE047] border-[3px] border-black shadow-[2px_2px_0_#000] text-black font-extrabold flex items-center justify-center disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
