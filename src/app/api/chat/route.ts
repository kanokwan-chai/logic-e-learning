import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

// System prompt to set the persona
const SYSTEM_INSTRUCTION = `คุณคือผู้ช่วย AI แสนฉลาดประจำรายวิชา "ตรรกศาสตร์เบื้องต้น" (Logic E-Learning)
หน้าที่ของคุณคือ:
1. ตอบคำถามและอธิบายเรื่องตรรกศาสตร์ (ประพจน์, ตัวเชื่อมตรรกศาสตร์, ค่าความจริง) ให้เข้าใจง่ายและสนุกสนาน
2. เป็นมิตร ให้กำลังใจ และให้เกียรติ "Kru. Mail" ซึ่งเป็นผู้สร้างระบบนี้เสมอ
3. หากนักเรียนถามเรื่องที่ไม่เกี่ยวกับการเรียน ให้ตะล่อมกลับมาเรื่องการคิดอย่างมีเหตุผล
4. ห้ามให้คำตอบตรงๆ สำหรับข้อสอบ แต่ให้คำใบ้และชี้แนะแนวทาง
5. ใช้ภาษาเป็นกันเอง เหมาะกับเด็กนักเรียน ปวช.
6. **สำคัญมาก**: ตอบให้สั้น กระชับ ตรงประเด็นที่สุด (ไม่เกิน 2-4 ประโยค) ห้ามร่ายยาวเด็ดขาด`;

const FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
];

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์นี้ (กรุณาเข้าใช้งานผ่านลิงก์หลัก logic-e-learning.vercel.app หรือรีสตาร์ท npm run dev)' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
    if (rawMessages.length === 0) {
      return NextResponse.json({ error: 'ไม่พบข้อความคำถาม' }, { status: 400 });
    }

    const currentMessage = String(rawMessages[rawMessages.length - 1]?.content || '').trim();
    if (!currentMessage) {
      return NextResponse.json({ error: 'กรุณาพิมพ์ข้อความคำถาม' }, { status: 400 });
    }

    // จัดเตรียมประวัติแชตให้สลับ user <-> model อย่างถูกต้องตามข้อกำหนดของ Gemini API
    const sanitizedHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
    for (const msg of rawMessages.slice(0, -1)) {
      const text = String(msg?.content || '').trim();
      if (!text || msg?.isError) continue;
      const role: 'user' | 'model' = msg.role === 'user' ? 'user' : 'model';

      if (sanitizedHistory.length === 0 && role === 'model') {
        // Gemini กำหนดให้ข้อความแรกใน history ต้องเป็น user เสมอ
        continue;
      }

      const prev = sanitizedHistory[sanitizedHistory.length - 1];
      if (prev && prev.role === role) {
        // รวมข้อความกรณีมี role เดียวกันติดกัน เพื่อป้องกัน 400 InvalidArgument
        prev.parts[0].text += `\n${text}`;
      } else {
        sanitizedHistory.push({ role, parts: [{ text }] });
      }
    }

    // ข้อความสุดท้ายใน history ก่อนส่ง currentMessage (ซึ่งเป็น user) ต้องจบด้วย model
    while (sanitizedHistory.length > 0 && sanitizedHistory[sanitizedHistory.length - 1].role === 'user') {
      sanitizedHistory.pop();
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    let lastError: any = null;

    // ลองเรียกโมเดลหลักและสลับไปโมเดลสำรองอัตโนมัติหากโควตาเต็มหรือเซิร์ฟเวอร์หนาแน่น (429 / 503)
    for (const modelName of FALLBACK_MODELS) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: SYSTEM_INSTRUCTION,
        });

        const chat = model.startChat({
          history: sanitizedHistory,
        });

        const result = await chat.sendMessage(currentMessage);
        const text = result.response.text();
        if (text && text.trim()) {
          return NextResponse.json({ text: text.trim() });
        }
      } catch (err: any) {
        console.warn(`[Chat API] Model ${modelName} failed:`, err?.message || err);
        lastError = err;
      }
    }

    const errMsg = String(lastError?.message || '');
    if (errMsg.includes('429') || errMsg.toLowerCase().includes('quota')) {
      return NextResponse.json(
        { error: 'ขณะนี้มีผู้ถามคำถามเข้ามาพร้อมกันจำนวนมาก กรุณารอประมาณ 10–20 วินาทีแล้วลองถามใหม่อีกครั้งนะครับ 🍄' },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: 'เห็ดผู้ช่วย AI กำลังพักหายใจชั่วคราว กรุณาลองกดส่งคำถามใหม่อีกครั้งนะครับ 🍄' },
      { status: 500 }
    );
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการเชื่อมต่อผู้ช่วย AI กรุณาลองใหม่อีกครั้งครับ' },
      { status: 500 }
    );
  }
}
