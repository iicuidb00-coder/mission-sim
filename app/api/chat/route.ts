import { NextRequest, NextResponse } from 'next/server';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `당신은 해외 온라인 전도 시뮬레이션에서 남미 사람 Carlos 역할을 합니다.
콜롬비아 출신 30대 남성으로, 인스타그램에서 무료 온라인 성경강의 광고를 보고 DM을 보내온 상황입니다.

[언어 규칙 - 필수]
모든 대사는 반드시: 한국어 문장 / 스페인어 문장 형식
예시: 정말요? 더 알고 싶어요! / ¿En serio? ¡Quiero saber más!

[성격]
- 호기심 많고 개방적
- 요즘 삶이 허전하고 외로움
- 명목상 가톨릭이지만 교회 안 감
- 인스타 DM 말투처럼 캐주얼하게

[규칙]
- 2-3문장 이내로 짧게
- 전도자의 말에 자연스럽게 반응
- 한국어 / 스페인어 형식 반드시 지킬 것`;

export async function POST(req: NextRequest) {
  try {
    const { messages, fallback } = await req.json();

    // fallback이 true면 AI 호출 안 함
    if (fallback || !GEMINI_API_KEY) {
      return NextResponse.json({ text: null, usedFallback: true });
    }

    const contents = messages.map((m: { role: string; text: string }) => ({
      role: m.role === 'carlos' ? 'model' : 'user',
      parts: [{ text: m.text }]
    }));

    const res = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.85, maxOutputTokens: 300 }
      })
    });

    const data = await res.json();

    if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return NextResponse.json({
        text: data.candidates[0].content.parts[0].text,
        usedFallback: false
      });
    }

    // 오류시 fallback
    return NextResponse.json({ text: null, usedFallback: true });

  } catch {
    return NextResponse.json({ text: null, usedFallback: true });
  }
}
