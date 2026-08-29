'use client';

import { useState, useEffect, useRef } from 'react';
import { STAGES, ENDING_MESSAGE } from '@/lib/scenario';

type Message = {
  id: string;
  sender: 'carlos' | 'user';
  text: string;
  time: string;
  isLink?: boolean;
};

type AppState = 'instagram' | 'dm_notify' | 'dm_chat' | 'failed' | 'success' | 'free';

const ZOOM_LINK = 'https://zoom.us/j/98827184346?pwd=m3Ip6MkKBbjSnyRHHSLztUvrbF9DKb.1';

const CHOICE_LABELS: Record<number, Record<string, string>> = {
  1: {
    A: '네, 누구나 가능해요! / ¡Sí, cualquiera puede!',
    B: '성도만 참여할 수 있어요 / Solo para miembros',
    C: '잘 모르겠어요 / No lo sé bien'
  },
  2: {
    A: '창세기부터 요한계시록까지요! / ¡Desde Génesis hasta Apocalipsis!',
    B: '유료 과정도 있어요 / También hay cursos de pago',
    C: '내용보다 참석이 중요해요 / Lo importante es asistir'
  },
  3: {
    A: '하나님이 Carlos를 사랑하세요! / ¡Dios te ama, Carlos!',
    B: '꾸준히 하다 보면 달라져요 / Con constancia cambia',
    C: '취미활동도 도움이 돼요 / Los hobbies también ayudan'
  },
  4: {
    A: '예수님이 십자가로 죄를 지시고 부활로 영생을 약속하셨어요! / ¡Jesús cargó nuestros pecados y prometió vida eterna con su resurrección!',
    B: '사랑과 선행에 관한 이야기예요 / Es sobre amor y buenas obras',
    C: '워낙 깊은 내용이라 설명이 어려워요 / Es muy profundo, difícil de explicar'
  },
  5: {
    A: '줌 링크 보내드릴게요! 꼭 들어오세요! / ¡Te envío el link de Zoom! ¡No faltes!',
    B: '나중에 따로 연락드릴게요 / Te contactaré después',
    C: '일정 확인 후 다시 알려드릴게요 / Te aviso después de revisar el horario'
  }
};

export default function Home() {
  const [appState, setAppState] = useState<AppState>('instagram');
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStage, setCurrentStage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showNotify, setShowNotify] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<{ role: string; text: string }[]>([]);
  const [freeInput, setFreeInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getTime = () =>
    new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

  const addMessage = (sender: Message['sender'], text: string, isLink = false) => {
    const id = Date.now().toString() + Math.random();
    setMessages(m => [...m, { id, sender, text, time: getTime(), isLink }]);
  };

  const handlePostAd = () => {
    setShowNotify(true);
    setTimeout(() => {
      setAppState('dm_notify');
    }, 2000);
  };

  const startDM = () => {
    setAppState('dm_chat');
    setMessages([]);
    setCurrentStage(1);
    setConversationHistory([]);
    setTimeout(() => {
      const carlos = STAGES[0].carlos;
      addMessage('carlos', carlos);
      setConversationHistory([{ role: 'carlos', text: carlos }]);
    }, 500);
  };

  const restartAll = () => {
    setAppState('instagram');
    setMessages([]);
    setCurrentStage(1);
    setShowNotify(false);
    setConversationHistory([]);
    setFreeInput('');
  };

  const handleChoice = (choice: 'A' | 'B' | 'C') => {
    if (isLoading) return;
    const stage = STAGES[currentStage - 1];
    const choiceText = CHOICE_LABELS[currentStage][choice];

    addMessage('user', choiceText);

    if (choice !== 'A') {
      setTimeout(() => {
        addMessage('carlos', stage.badResponse[choice]);
        setTimeout(() => setAppState('failed'), 800);
      }, 700);
      return;
    }

    setTimeout(() => {
      if (currentStage >= 5) {
        addMessage('carlos', ENDING_MESSAGE);
        setTimeout(() => {
          addMessage('carlos', ZOOM_LINK, true);
          setTimeout(() => setAppState('success'), 600);
        }, 800);
      } else {
        const carlosReply = stage.fallbackResponse.A;
        addMessage('carlos', carlosReply);
        const nextStage = currentStage + 1;
        setCurrentStage(nextStage);
        setConversationHistory(prev => [
          ...prev,
          { role: 'user', text: choiceText },
          { role: 'carlos', text: carlosReply }
        ]);
      }
    }, 700);
  };

  const handleFreeChat = async () => {
    if (!freeInput.trim() || isLoading) return;
    const userText = freeInput.trim();
    setFreeInput('');
    addMessage('user', userText);
    setIsLoading(true);
    const newHistory = [...conversationHistory, { role: 'user', text: userText }];
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newHistory })
      });
      const data = await res.json();
      const reply = data.text || '죄송해요, 잠시 후 다시 시도해주세요. / Lo siento, inténtalo de nuevo.';
      addMessage('carlos', reply);
      setConversationHistory([...newHistory, { role: 'carlos', text: reply }]);
    } catch {
      addMessage('carlos', '연결 오류가 발생했어요. / Error de conexión.');
    }
    setIsLoading(false);
  };

  const currentStageData = STAGES[currentStage - 1];

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-[390px] h-[844px] bg-white rounded-[50px] shadow-2xl overflow-hidden flex flex-col border-8 border-gray-800 relative">
        {/* 노치 */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-800 rounded-b-3xl z-20" />

        {/* ───── 인스타그램 화면 ───── */}
        {appState === 'instagram' && (
          <div className="flex flex-col h-full">
            {/* 인스타 헤더 */}
            <div className="bg-white pt-9 pb-2 px-4 border-b border-gray-200 flex items-center justify-between">
              <span className="text-xl font-bold" style={{fontFamily:'serif'}}>Instagram</span>
              <div className="flex gap-4 text-2xl">
                <span>➕</span>
                <span>💬</span>
              </div>
            </div>
            {/* 스토리 */}
            <div className="flex gap-3 px-4 py-3 overflow-x-auto border-b border-gray-100">
              {['내 스토리','선교부','교통부','청년부'].map((s,i) => (
                <div key={i} className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div className={`w-14 h-14 rounded-full ${i===0?'bg-gray-200':'bg-gradient-to-tr from-yellow-400 to-pink-500 p-0.5'}`}>
                    <div className="w-full h-full rounded-full bg-gray-300 flex items-center justify-center text-lg">
                      {i===0?'➕':'🌎'}
                    </div>
                  </div>
                  <span className="text-xs text-gray-600 w-14 text-center truncate">{s}</span>
                </div>
              ))}
            </div>

            {/* 피드 - 포스터 */}
            <div className="flex-1 overflow-y-auto">
              {/* 게시물 헤더 */}
              <div className="flex items-center gap-3 px-4 py-2">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-yellow-400 to-pink-500 p-0.5">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-sm">🌎</div>
                </div>
                <div>
                  <div className="text-sm font-bold">global_mission_kr</div>
                  <div className="text-xs text-gray-400">보고타, 콜롬비아</div>
                </div>
                <span className="ml-auto text-gray-400">⋯</span>
              </div>

              {/* 포스터 이미지 (CSS로 재현) */}
              <div className="relative w-full bg-gradient-to-b from-blue-900 via-blue-800 to-yellow-700 overflow-hidden" style={{aspectRatio:'3/4'}}>
                {/* 배경 빛 효과 */}
                <div className="absolute inset-0 bg-gradient-to-b from-blue-400/30 to-transparent" />

                {/* GRATUITO 배지 */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-yellow-400 text-blue-900 font-black text-xs px-4 py-1 rounded-full tracking-widest">
                  ✦ GRATUITO ✦
                </div>

                {/* 메인 텍스트 */}
                <div className="absolute top-10 left-0 right-0 text-center px-4">
                  <div className="text-white font-black text-3xl leading-tight drop-shadow-lg">SEMINARIO</div>
                  <div className="text-white font-black text-3xl leading-tight drop-shadow-lg">BÍBLICO</div>
                  <div className="text-yellow-300 italic font-bold text-2xl mt-1">en línea</div>
                  <div className="text-blue-100 text-xs mt-2">¡Estudia la Biblia de principio a fin</div>
                  <div className="text-blue-100 text-xs">y fortalece tu fe!</div>
                </div>

                {/* 정보 카드들 */}
                <div className="absolute bottom-24 left-4 right-4 space-y-2">
                  <div className="bg-blue-900/80 backdrop-blur rounded-xl px-4 py-2 flex items-center gap-3">
                    <span className="text-yellow-400 text-lg">📍</span>
                    <div>
                      <div className="text-yellow-400 text-xs font-bold">LUGAR:</div>
                      <div className="text-yellow-300 font-black text-sm">BOGOTÁ - SUBA</div>
                    </div>
                    <span className="ml-auto text-3xl">🇨🇴</span>
                  </div>
                  <div className="bg-blue-900/80 backdrop-blur rounded-xl px-4 py-2 flex items-center gap-3">
                    <span className="text-blue-300 text-lg">🕐</span>
                    <div>
                      <div className="text-blue-300 text-xs font-bold">HORARIO:</div>
                      <div className="text-white font-bold text-xs">7:30 a.m. | 2:30 p.m. | 6:30 p.m.</div>
                    </div>
                  </div>
                  <div className="bg-blue-900/80 backdrop-blur rounded-xl px-4 py-2 flex items-center gap-3">
                    <span className="text-blue-300 text-lg">📖</span>
                    <div>
                      <div className="text-blue-300 text-xs font-bold">CONTENIDO:</div>
                      <div className="text-red-400 font-bold text-xs">Toda la Biblia</div>
                    </div>
                  </div>
                </div>

                {/* 하단 배너 */}
                <div className="absolute bottom-0 left-0 right-0 bg-blue-900 py-3 flex items-center justify-center gap-2">
                  <span className="text-yellow-400 text-lg">📞</span>
                  <div className="text-center">
                    <div className="text-yellow-400 font-black text-sm">¡CONTÁCTANOS!</div>
                    <div className="text-blue-300 text-xs">¡LA PALABRA DE DIOS SE MULTIPLICA!</div>
                  </div>
                  <span className="text-yellow-400 text-lg">📖</span>
                </div>
              </div>

              {/* 좋아요/댓글 */}
              <div className="px-4 pt-2 pb-1 flex gap-4 text-xl">
                <span>🤍</span><span>💬</span><span>📤</span>
                <span className="ml-auto">🔖</span>
              </div>
              <div className="px-4 pb-1 text-sm font-bold">좋아요 1,204개</div>
              <div className="px-4 pb-1 text-sm">
                <span className="font-bold">global_mission_kr</span>
                <span className="text-gray-600"> 무료 온라인 성경강의! 콜롬비아를 향한 하나님의 말씀 🇨🇴 #성경강의 #전도</span>
              </div>
              <div className="px-4 pb-3 text-xs text-gray-400">3시간 전</div>

              {/* 광고 올리기 버튼 */}
              <div className="px-4 pb-4">
                <button
                  onClick={handlePostAd}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-3 rounded-xl font-bold text-sm shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                  📢 이 광고 인스타에 올리기!
                </button>
              </div>
            </div>

            {/* 인스타 하단 네비 */}
            <div className="border-t border-gray-200 py-3 px-8 flex justify-between text-2xl bg-white">
              <span>🏠</span><span>🔍</span><span>➕</span><span>🎬</span>
              <div className="w-7 h-7 rounded-full bg-gray-300" />
            </div>
          </div>
        )}

        {/* ───── DM 알림 화면 ───── */}
        {appState === 'dm_notify' && (
          <div className="flex flex-col h-full">
            {/* 인스타 헤더 */}
            <div className="bg-white pt-9 pb-2 px-4 border-b border-gray-200 flex items-center justify-between">
              <span className="text-xl font-bold" style={{fontFamily:'serif'}}>Instagram</span>
              <div className="flex gap-4 text-2xl">
                <span>➕</span>
                <span className="relative">💬<span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">1</span></span>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6">
              {/* 알림 카드 */}
              <div className="w-full bg-blue-50 border border-blue-200 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-orange-400 flex items-center justify-center text-white font-bold text-lg">C</div>
                  <div>
                    <div className="font-bold text-gray-800">carlos_rodriguez_co</div>
                    <div className="text-xs text-gray-500">방금 • 인스타그램 DM</div>
                  </div>
                  <div className="ml-auto w-3 h-3 bg-blue-500 rounded-full" />
                </div>
                <div className="bg-white rounded-xl p-3 border border-gray-100">
                  <div className="text-sm text-gray-600 italic">&ldquo;안녕하세요! 광고 보고 연락드렸어요...&rdquo;</div>
                </div>
              </div>

              <div className="text-center">
                <div className="text-2xl mb-2">📩</div>
                <div className="text-gray-700 font-bold">Carlos가 DM을 보냈어요!</div>
                <div className="text-sm text-gray-500 mt-1">콜롬비아에서 광고를 보고 연락했어요</div>
              </div>

              <button
                onClick={startDM}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3.5 rounded-xl font-bold text-base shadow-lg active:scale-95 transition-transform"
              >
                💬 DM 확인하기
              </button>
              <button onClick={restartAll} className="text-sm text-gray-400 underline">
                처음으로 돌아가기
              </button>
            </div>

            <div className="border-t border-gray-200 py-3 px-8 flex justify-between text-2xl bg-white">
              <span>🏠</span><span>🔍</span><span>➕</span><span>🎬</span>
              <div className="w-7 h-7 rounded-full bg-gray-300" />
            </div>
          </div>
        )}

        {/* ───── DM 채팅 화면 ───── */}
        {(appState === 'dm_chat' || appState === 'failed' || appState === 'success' || appState === 'free') && (
          <div className="flex flex-col h-full">
            {/* DM 헤더 */}
            <div className="bg-white pt-9 pb-2 px-4 border-b border-gray-200 flex items-center gap-3">
              <button onClick={restartAll} className="text-gray-600 text-lg">←</button>
              <div className="w-9 h-9 rounded-full bg-orange-400 flex items-center justify-center text-white font-bold">C</div>
              <div>
                <div className="font-bold text-sm">carlos_rodriguez_co</div>
                <div className="text-xs text-gray-400">
                  {appState === 'free' ? '🟢 온라인' : '콜롬비아'}
                </div>
              </div>
              <div className="ml-auto flex gap-3 text-gray-600 text-lg">
                <span>📞</span><span>📹</span>
              </div>
            </div>

            {/* 단계 표시 */}
            {appState === 'dm_chat' && (
              <div className="bg-gray-50 px-4 py-1.5 flex justify-center gap-1.5 items-center border-b border-gray-100">
                {STAGES.map(s => (
                  <div key={s.id} className={`h-1.5 rounded-full transition-all ${
                    s.id < currentStage ? 'w-8 bg-green-500' :
                    s.id === currentStage ? 'w-8 bg-blue-400' : 'w-8 bg-gray-200'
                  }`} />
                ))}
                <span className="text-xs text-gray-400 ml-1">{currentStage}/5</span>
              </div>
            )}

            {appState === 'free' && (
              <div className="bg-blue-50 px-4 py-1.5 text-center text-xs text-blue-600 font-medium border-b border-blue-100">
                🤖 AI와 자유 대화 모드
              </div>
            )}

            {/* 메시지 영역 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-white">
              {/* 날짜 표시 */}
              <div className="text-center text-xs text-gray-400 py-2">오늘</div>

              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} items-end gap-2`}>
                  {msg.sender === 'carlos' && (
                    <div className="w-7 h-7 rounded-full bg-orange-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">C</div>
                  )}
                  <div className={`max-w-[70%] flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    {msg.isLink ? (
                      <a
                        href={ZOOM_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-2xl text-sm bg-blue-500 text-white underline rounded-tl-sm shadow-sm break-all"
                      >
                        🎥 줌 강의 참석하기 →
                      </a>
                    ) : (
                      <div className={`px-3 py-2 rounded-2xl text-sm whitespace-pre-line leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-blue-500 text-white rounded-tr-none'
                          : 'bg-gray-100 text-gray-800 rounded-tl-none'
                      }`}>
                        {msg.text}
                      </div>
                    )}
                    <div className="text-xs text-gray-400 mt-0.5 px-1">{msg.time}</div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start items-end gap-2">
                  <div className="w-7 h-7 rounded-full bg-orange-400 flex items-center justify-center text-white text-xs font-bold">C</div>
                  <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-tl-none">
                    <div className="flex gap-1">
                      {[0, 150, 300].map(d => (
                        <div key={d} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* 하단 입력/버튼 영역 */}
            <div className="bg-white border-t border-gray-100 p-3">

              {/* 시나리오 선택지 */}
              {appState === 'dm_chat' && !isLoading && currentStageData && (
                <div className="space-y-1.5">
                  <div className="text-xs text-gray-400 text-center mb-1">답장 선택</div>
                  {(['A', 'B', 'C'] as const).map(choice => (
                    <button key={choice} onClick={() => handleChoice(choice)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all active:scale-95 ${
                        choice === 'A'
                          ? 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100'
                          : choice === 'B'
                          ? 'bg-red-50 text-red-800 border border-red-200 hover:bg-red-100'
                          : 'bg-yellow-50 text-yellow-800 border border-yellow-200 hover:bg-yellow-100'
                      }`}>
                      <span className="font-bold mr-1">{choice})</span>
                      {CHOICE_LABELS[currentStage]?.[choice]}
                    </button>
                  ))}
                </div>
              )}

              {appState === 'dm_chat' && isLoading && (
                <div className="text-center text-xs text-gray-400 py-2">Carlos가 답장 중...</div>
              )}

              {/* 실패 */}
              {appState === 'failed' && (
                <div className="space-y-2">
                  <div className="text-center text-sm text-red-500 font-medium">😢 전도 기회를 놓쳤어요!</div>
                  <button onClick={restartAll}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-2.5 rounded-xl font-bold text-sm active:scale-95 transition-transform">
                    🔄 처음부터 다시 시작
                  </button>
                </div>
              )}

              {/* 성공 */}
              {appState === 'success' && (
                <div className="space-y-2">
                  <div className="text-center text-sm text-green-600 font-bold">🎉 전도 완료! 수고하셨습니다!</div>
                  <button
                    onClick={() => {
                      setAppState('free');
                      setTimeout(() => addMessage('carlos', '감사해요! 더 궁금한 게 있으면 편하게 물어봐요 😊\n/ ¡Gracias! Si tienen más preguntas, ¡aquí estoy!'), 400);
                    }}
                    className="w-full bg-blue-500 text-white py-2.5 rounded-xl font-bold text-sm active:scale-95 transition-transform">
                    💬 Carlos와 자유 대화하기
                  </button>
                  <button onClick={restartAll}
                    className="w-full bg-gray-100 text-gray-600 py-2 rounded-xl text-sm font-medium active:scale-95 transition-transform">
                    🔄 처음부터 다시 시작
                  </button>
                </div>
              )}

              {/* 자유 대화 */}
              {appState === 'free' && (
                <div className="space-y-2">
                  <div className="flex gap-2 items-center">
                    <span className="text-xl">😊</span>
                    <input
                      type="text"
                      value={freeInput}
                      onChange={e => setFreeInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleFreeChat()}
                      placeholder="메시지 보내기..."
                      className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm outline-none border border-gray-200"
                    />
                    <button onClick={handleFreeChat} disabled={isLoading}
                      className="w-9 h-9 bg-blue-500 rounded-full flex items-center justify-center text-white disabled:opacity-50 active:scale-95 transition-transform text-sm">
                      ➤
                    </button>
                  </div>
                  <button onClick={restartAll}
                    className="w-full bg-gray-100 text-gray-500 py-1.5 rounded-xl text-xs font-medium active:scale-95 transition-transform">
                    🔄 처음부터 다시 시작
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 광고 올리기 후 알림 토스트 */}
        {showNotify && appState === 'instagram' && (
          <div className="absolute top-12 left-4 right-4 bg-gray-900 text-white rounded-2xl p-4 shadow-2xl z-30 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-400 flex items-center justify-center font-bold">C</div>
              <div>
                <div className="font-bold text-sm">carlos_rodriguez_co</div>
                <div className="text-xs text-gray-300">DM을 보냈습니다 · 지금</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
