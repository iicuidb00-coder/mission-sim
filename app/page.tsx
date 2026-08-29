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
    A: '무료 성경 세미나에 초대합니다! / ¡Le invitamos al seminario gratuito!',
    B: '지금은 자리가 없어요 / No hay cupo ahora',
    C: '나중에 다시 연락드릴게요 / Le contactamos después'
  },
  2: {
    A: '이 링크로 참석해보세요! / ¡Ingrese a este enlace!',
    B: '링크는 나중에 보낼게요 / El link lo enviamos después',
    C: '직접 찾아오셔야 해요 / Tiene que venir en persona'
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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F11') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const getTime = () =>
    new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

  const addMessage = (sender: Message['sender'], text: string, isLink = false) => {
    const id = Date.now().toString() + Math.random();
    setMessages(m => [...m, { id, sender, text, time: getTime(), isLink }]);
  };

  const handlePostAd = () => {
    setShowNotify(true);
    setTimeout(() => setAppState('dm_notify'), 2200);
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
      if (currentStage >= STAGES.length) {
        // 마지막 단계 A 선택 → 줌링크 전송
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
    <div ref={containerRef} className={`bg-gray-100 flex items-center justify-center ${isFullscreen ? 'w-screen h-screen' : 'min-h-screen p-4'}`}>
      {/* 전체화면 버튼 */}
      <button
        onClick={toggleFullscreen}
        className="fixed bottom-4 right-4 z-50 bg-gray-800 text-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:bg-gray-700 active:scale-95 transition-all text-sm"
        title={isFullscreen ? '전체화면 종료 (F11)' : '전체화면 (F11)'}
      >
        {isFullscreen ? '⊠' : '⛶'}
      </button>

      <div className={`bg-white overflow-hidden flex flex-col border-8 border-gray-800 relative transition-all ${
        isFullscreen
          ? 'w-full h-full rounded-none border-0'
          : 'w-[390px] h-[844px] rounded-[50px] shadow-2xl'
      }`}>

        {/* 노치 */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-800 rounded-b-3xl z-20" />

        {/* ───── 인스타그램 피드 ───── */}
        {appState === 'instagram' && (
          <div className="flex flex-col h-full">
            <div className="bg-white pt-9 pb-2 px-4 border-b border-gray-200 flex items-center justify-between">
              <span className="text-xl font-bold italic">Instagram</span>
              <div className="flex gap-4 text-xl">
                <span>➕</span>
                <span>💬</span>
              </div>
            </div>

            {/* 스토리 - 부서명 변경 */}
            <div className="flex gap-3 px-4 py-3 overflow-x-auto border-b border-gray-100">
              {[
                { name: '내 스토리', icon: '➕', isMe: true },
                { name: '광복부', icon: '🌎', isMe: false },
                { name: '봉교부', icon: '🌎', isMe: false },
                { name: '해선부', icon: '🌎', isMe: false },
              ].map((s, i) => (
                <div key={i} className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                    s.isMe ? 'bg-gray-200' : 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-0.5'
                  }`}>
                    <div className={`w-full h-full rounded-full flex items-center justify-center text-lg ${s.isMe ? '' : 'bg-white'}`}>
                      {s.icon}
                    </div>
                  </div>
                  <span className="text-xs text-gray-600 w-14 text-center truncate">{s.name}</span>
                </div>
              ))}
            </div>

            {/* 피드 */}
            <div className="flex-1 overflow-y-auto">
              <div className="flex items-center gap-3 px-4 py-2">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-yellow-400 to-pink-500 p-0.5">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-sm">🌎</div>
                </div>
                <div>
                  <div className="text-sm font-bold">global_mission_kr</div>
                  <div className="text-xs text-gray-400">보고타, 콜롬비아</div>
                </div>
                <span className="ml-auto text-gray-400 text-lg">⋯</span>
              </div>

              {/* 포스터 */}
              <div className="relative w-full bg-gradient-to-b from-blue-900 via-blue-800 to-yellow-800 overflow-hidden" style={{ aspectRatio: '3/4' }}>
                <div className="absolute inset-0 bg-gradient-to-b from-sky-400/20 to-transparent" />
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-yellow-400 text-blue-900 font-black text-xs px-5 py-1 rounded-full tracking-widest">
                  ✦ GRATUITO ✦
                </div>
                <div className="absolute top-12 left-0 right-0 text-center px-4">
                  <div className="text-white font-black text-4xl leading-tight drop-shadow-lg">SEMINARIO</div>
                  <div className="text-white font-black text-4xl leading-tight drop-shadow-lg">BÍBLICO</div>
                  <div className="text-yellow-300 italic font-bold text-2xl mt-1 drop-shadow">en línea</div>
                  <div className="text-blue-200 text-xs mt-2">¡Estudia la Biblia de principio a fin</div>
                  <div className="text-blue-200 text-xs">y fortalece tu fe!</div>
                </div>
                <div className="absolute bottom-28 left-4 right-4 space-y-2">
                  <div className="bg-blue-950/80 backdrop-blur rounded-xl px-4 py-2 flex items-center gap-3">
                    <span className="text-yellow-400 text-lg">📍</span>
                    <div>
                      <div className="text-yellow-400 text-xs font-bold">LUGAR:</div>
                      <div className="text-yellow-300 font-black text-sm">BOGOTÁ - SUBA</div>
                    </div>
                    <span className="ml-auto text-3xl">🇨🇴</span>
                  </div>
                  <div className="bg-blue-950/80 backdrop-blur rounded-xl px-4 py-2 flex items-center gap-3">
                    <span className="text-blue-300 text-lg">🕐</span>
                    <div>
                      <div className="text-blue-300 text-xs font-bold">HORARIO:</div>
                      <div className="text-white text-xs font-semibold">7:30 a.m. | 2:30 p.m. | 6:30 p.m.</div>
                    </div>
                  </div>
                  <div className="bg-blue-950/80 backdrop-blur rounded-xl px-4 py-2 flex items-center gap-3">
                    <span className="text-blue-300 text-lg">📖</span>
                    <div>
                      <div className="text-blue-300 text-xs font-bold">CONTENIDO:</div>
                      <div className="text-red-400 font-bold text-xs">Toda la Biblia</div>
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-blue-950 py-3 flex items-center justify-center gap-3">
                  <span className="text-yellow-400 text-xl">📞</span>
                  <div className="text-center">
                    <div className="text-yellow-400 font-black text-sm">¡CONTÁCTANOS!</div>
                    <div className="text-blue-300 text-xs">¡LA PALABRA DE DIOS SE MULTIPLICA!</div>
                  </div>
                  <span className="text-yellow-400 text-xl">📖</span>
                </div>
              </div>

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

              <div className="px-4 pb-6">
                <button
                  onClick={handlePostAd}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-3 rounded-xl font-bold text-sm shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2">
                  📢 이 광고 인스타에 올리기!
                </button>
              </div>
            </div>

            <div className="border-t border-gray-200 py-3 px-8 flex justify-between text-2xl bg-white">
              <span>🏠</span><span>🔍</span><span>➕</span><span>🎬</span>
              <div className="w-7 h-7 rounded-full bg-gray-300" />
            </div>
          </div>
        )}

        {/* ───── DM 알림 화면 ───── */}
        {appState === 'dm_notify' && (
          <div className="flex flex-col h-full">
            <div className="bg-white pt-9 pb-2 px-4 border-b border-gray-200 flex items-center justify-between">
              <span className="text-xl font-bold italic">Instagram</span>
              <div className="flex gap-4 text-xl">
                <span>➕</span>
                <span className="relative">
                  💬
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">1</span>
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6">
              <div className="w-full bg-white border border-gray-200 rounded-2xl p-5 shadow-md">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-orange-400 flex items-center justify-center text-white font-bold text-lg">C</div>
                  <div>
                    <div className="font-bold text-gray-800 text-sm">carlos_rodriguez_co</div>
                    <div className="text-xs text-gray-400">방금 · 인스타그램 DM</div>
                  </div>
                  <div className="ml-auto w-3 h-3 bg-blue-500 rounded-full" />
                </div>
                {/* 한글+스페인어 미리보기 */}
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                  <div className="text-sm text-gray-700">안녕하세요! 광고 보고 연락드렸어요.</div>
                  <div className="text-xs text-gray-400 mt-0.5 italic">¡Hola! Vi el anuncio y me comuniqué.</div>
                </div>
              </div>

              <div className="text-center">
                <div className="text-3xl mb-2">📩</div>
                <div className="text-gray-800 font-bold text-lg">Carlos가 DM을 보냈어요!</div>
                <div className="text-sm text-gray-500 mt-1">콜롬비아에서 광고를 보고 연락했어요</div>
              </div>

              <button
                onClick={startDM}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3.5 rounded-xl font-bold text-base shadow-lg active:scale-95 transition-transform">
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

        {/* ───── DM 채팅 ───── */}
        {(appState === 'dm_chat' || appState === 'failed' || appState === 'success' || appState === 'free') && (
          <div className="flex flex-col h-full">
            <div className="bg-white pt-9 pb-2 px-4 border-b border-gray-200 flex items-center gap-3">
              <button onClick={restartAll} className="text-gray-600 text-lg font-bold">←</button>
              <div className="w-9 h-9 rounded-full bg-orange-400 flex items-center justify-center text-white font-bold">C</div>
              <div>
                <div className="font-bold text-sm">carlos_rodriguez_co</div>
                <div className="text-xs text-gray-400">{appState === 'free' ? '🟢 온라인' : '콜롬비아'}</div>
              </div>
              <div className="ml-auto flex gap-3 text-gray-500 text-lg">
                <span>📞</span><span>📹</span>
              </div>
            </div>

            {/* 단계 표시 (2단계) */}
            {appState === 'dm_chat' && (
              <div className="bg-gray-50 px-4 py-2 flex justify-center gap-3 items-center border-b border-gray-100">
                {STAGES.map(s => (
                  <div key={s.id} className={`h-2 rounded-full transition-all ${
                    s.id < currentStage ? 'w-16 bg-green-500' :
                    s.id === currentStage ? 'w-16 bg-blue-400' : 'w-16 bg-gray-200'
                  }`} />
                ))}
                <span className="text-xs text-gray-400 ml-1">{currentStage}/{STAGES.length}</span>
              </div>
            )}

            {appState === 'free' && (
              <div className="bg-blue-50 px-4 py-1.5 text-center text-xs text-blue-600 font-medium border-b border-blue-100">
                🤖 AI와 자유 대화 모드
              </div>
            )}

            {/* 메시지 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-white">
              <div className="text-center text-xs text-gray-400 py-2">오늘 · Hoy</div>
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} items-end gap-2`}>
                  {msg.sender === 'carlos' && (
                    <div className="w-7 h-7 rounded-full bg-orange-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">C</div>
                  )}
                  <div className={`max-w-[72%] flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    {msg.isLink ? (
                      <a href={ZOOM_LINK} target="_blank" rel="noopener noreferrer"
                        className="px-4 py-3 rounded-2xl rounded-tl-none bg-blue-500 text-white text-sm font-bold shadow-sm flex items-center gap-2">
                        🎥 줌 세미나 참석하기 →
                      </a>
                    ) : (
                      <div className={`px-3 py-2 rounded-2xl text-sm whitespace-pre-line leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-blue-500 text-white rounded-tr-none'
                          : 'bg-gray-100 text-gray-800 rounded-tl-none'
                      }`}>{msg.text}</div>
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

            {/* 하단 */}
            <div className="bg-white border-t border-gray-100 p-3">
              {appState === 'dm_chat' && !isLoading && currentStageData && (
                <div className="space-y-1.5">
                  <div className="text-xs text-gray-400 text-center mb-1">답장 선택 · Elige tu respuesta</div>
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
                <div className="text-center text-xs text-gray-400 py-2">Carlos가 답장 중... / Carlos está respondiendo...</div>
              )}

              {appState === 'failed' && (
                <div className="space-y-2">
                  <div className="text-center text-sm text-red-500 font-medium">😢 전도 기회를 놓쳤어요 / Se perdió la oportunidad</div>
                  <button onClick={restartAll}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-2.5 rounded-xl font-bold text-sm active:scale-95 transition-transform">
                    🔄 처음부터 다시 시작
                  </button>
                </div>
              )}

              {appState === 'success' && (
                <div className="space-y-2">
                  <div className="text-center text-sm text-green-600 font-bold">🎉 전도 완료! / ¡Evangelización completada!</div>
                  <button
                    onClick={() => {
                      setAppState('free');
                      setTimeout(() => addMessage('carlos',
                        '감사해요! 더 궁금한 게 있으면 물어봐요 😊\n/ ¡Gracias! Si tienen más preguntas, ¡aquí estoy!'
                      ), 400);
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

              {appState === 'free' && (
                <div className="space-y-2">
                  <div className="flex gap-2 items-center">
                    <span className="text-xl">😊</span>
                    <input type="text" value={freeInput}
                      onChange={e => setFreeInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleFreeChat()}
                      placeholder="메시지 보내기 / Enviar mensaje..."
                      className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm outline-none border border-gray-200" />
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

        {/* 알림 토스트 */}
        {showNotify && appState === 'instagram' && (
          <div className="absolute top-12 left-4 right-4 bg-gray-900 text-white rounded-2xl p-4 shadow-2xl z-30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-400 flex items-center justify-center font-bold text-white">C</div>
              <div>
                <div className="font-bold text-sm">carlos_rodriguez_co</div>
                <div className="text-xs text-gray-300">DM을 보냈습니다 · Envió un mensaje</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
