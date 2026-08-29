'use client';

import { useState, useEffect, useRef } from 'react';
import { STAGES, ENDING_MESSAGE } from '@/lib/scenario';

type Message = {
  id: string;
  sender: 'carlos' | 'user' | 'system';
  text: string;
  time: string;
};

type GameState = 'intro' | 'playing' | 'failed' | 'success' | 'free';

const CHOICE_LABELS: Record<number, Record<string, string>> = {
  1: {
    A: '네, 누구나요! / ¡Sí, cualquiera!',
    B: '성도만 가능해요 / Solo miembros',
    C: '잘 모르겠어요 / No sé'
  },
  2: {
    A: '네, 창세기부터요! / ¡Desde Génesis!',
    B: '유료도 있어요 / También hay pago',
    C: '내용은 별로요 / El contenido no importa'
  },
  3: {
    A: '하나님이 사랑하세요! / ¡Dios te ama!',
    B: '사람마다 달라요 / Depende de cada uno',
    C: '취미를 찾아보세요 / Busca un hobby'
  },
  4: {
    A: '예수님 십자가와 영생 약속! / ¡Cruz y promesa de vida eterna!',
    B: '좋은 이야기예요 / Es una buena historia',
    C: '설명하기 어려워요 / Es difícil explicar'
  },
  5: {
    A: '줌 링크 보내드릴게요! / ¡Te envío el link!',
    B: '나중에 보낼게요 / Te lo mando después',
    C: '링크가 없어요 / No tengo el link'
  }
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStage, setCurrentStage] = useState(1);
  const [gameState, setGameState] = useState<GameState>('intro');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<{ role: string; text: string }[]>([]);
  const [freeInput, setFreeInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getTime = () =>
    new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

  const addMessage = (sender: Message['sender'], text: string) => {
    const id = Date.now().toString() + Math.random();
    setMessages(m => [...m, { id, sender, text, time: getTime() }]);
  };

  const startGame = () => {
    setMessages([]);
    setCurrentStage(1);
    setGameState('playing');
    setConversationHistory([]);
    setFreeInput('');
    setTimeout(() => {
      const carlos = STAGES[0].carlos;
      addMessage('carlos', carlos);
      setConversationHistory([{ role: 'carlos', text: carlos }]);
    }, 400);
  };

  const handleChoice = (choice: 'A' | 'B' | 'C') => {
    if (isLoading) return;
    const stage = STAGES[currentStage - 1];
    const choiceText = CHOICE_LABELS[currentStage][choice];

    addMessage('user', choiceText);

    if (choice !== 'A') {
      setTimeout(() => {
        addMessage('carlos', stage.badResponse[choice]);
        setGameState('failed');
      }, 700);
      return;
    }

    // A 선택 → 고정 Carlos 답변 (1개만)
    setTimeout(() => {
      if (currentStage >= 5) {
        addMessage('carlos', ENDING_MESSAGE);
        setConversationHistory(prev => [
          ...prev,
          { role: 'user', text: choiceText },
          { role: 'carlos', text: ENDING_MESSAGE }
        ]);
        setGameState('success');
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
      const reply =
        data.text ||
        '죄송해요, 잠시 후 다시 시도해주세요. / Lo siento, inténtalo de nuevo.';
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
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-800 rounded-b-3xl z-10" />

        {/* 헤더 */}
        <div className="bg-[#07C160] pt-10 pb-3 px-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl">🌎</div>
          <div>
            <div className="text-white font-bold text-sm">Carlos Rodriguez</div>
            <div className="text-green-100 text-xs">
              {gameState === 'free' ? '🟢 자유 대화 중' : '콜롬비아 · 온라인'}
            </div>
          </div>
          <div className="ml-auto flex gap-2">
            <span className="text-white text-lg">📞</span>
            <span className="text-white text-lg">⋯</span>
          </div>
        </div>

        {/* 단계 표시 */}
        {gameState === 'playing' && (
          <div className="bg-green-50 px-4 py-2 flex justify-center gap-2 items-center">
            {STAGES.map(s => (
              <div key={s.id} className={`w-8 h-2 rounded-full transition-all ${
                s.id < currentStage ? 'bg-[#07C160]' :
                s.id === currentStage ? 'bg-green-400' : 'bg-gray-200'
              }`} />
            ))}
            <span className="text-xs text-gray-400 ml-2">{currentStage}/5</span>
          </div>
        )}

        {gameState === 'free' && (
          <div className="bg-blue-50 px-4 py-2 text-center text-xs text-blue-600 font-medium">
            🤖 AI와 자유 대화 모드
          </div>
        )}

        {/* 메시지 영역 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#EDEDEC]">

          {/* 인트로 */}
          {gameState === 'intro' && (
            <div className="flex flex-col items-center justify-center h-full gap-5 text-center">
              <div className="text-5xl">🌎</div>
              <div>
                <div className="text-lg font-bold text-gray-800">해외 전도 시뮬레이션</div>
                <div className="text-sm text-gray-500 mt-1">온라인 전도 훈련</div>
              </div>
              <div className="bg-white rounded-2xl p-4 text-left text-sm text-gray-600 shadow-sm w-full max-w-xs">
                <div className="font-bold text-gray-800 mb-2">📋 진행 방법</div>
                <div className="space-y-1.5">
                  <div>• Carlos가 인스타 광고 보고 DM을 보내왔어요</div>
                  <div>• <span className="text-green-600 font-bold">A</span> = 올바른 전도 답변 → 다음 단계</div>
                  <div>• <span className="text-red-500 font-bold">B/C</span> = 잘못된 답변 → 처음부터</div>
                  <div>• 5단계 완료 후 AI와 자유 대화 가능!</div>
                </div>
              </div>
              <button
                onClick={startGame}
                className="bg-[#07C160] text-white px-8 py-3 rounded-full font-bold text-base shadow-lg active:scale-95 transition-transform">
                시뮬레이션 시작 🚀
              </button>
            </div>
          )}

          {/* 메시지 목록 */}
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'carlos' && (
                <div className="w-8 h-8 rounded-full bg-orange-400 flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1 font-bold text-white">C</div>
              )}
              <div className={`max-w-[72%] flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-3 py-2 rounded-2xl text-sm whitespace-pre-line leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#07C160] text-white rounded-tr-sm'
                    : 'bg-white text-gray-800 rounded-tl-sm shadow-sm'
                }`}>
                  {msg.text}
                </div>
                <div className="text-xs text-gray-400 mt-1 px-1">{msg.time}</div>
              </div>
            </div>
          ))}

          {/* 로딩 */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full bg-orange-400 flex items-center justify-center text-sm mr-2 font-bold text-white">C</div>
              <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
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

        {/* 하단 영역 */}
        <div className="bg-white border-t border-gray-200 p-3">

          {/* 시나리오 선택지 */}
          {gameState === 'playing' && !isLoading && currentStageData && (
            <div className="space-y-1.5">
              <div className="text-xs text-gray-400 text-center mb-1">답장을 선택하세요</div>
              {(['A', 'B', 'C'] as const).map(choice => (
                <button
                  key={choice}
                  onClick={() => handleChoice(choice)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all active:scale-95 ${
                    choice === 'A'
                      ? 'bg-green-50 text-green-800 border border-green-200 hover:bg-green-100'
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

          {gameState === 'playing' && isLoading && (
            <div className="text-center text-sm text-gray-400 py-2">Carlos가 답장 중...</div>
          )}

          {/* 실패 */}
          {gameState === 'failed' && (
            <div className="space-y-2">
              <div className="text-center text-sm text-red-500 font-medium">😢 전도 기회를 놓쳤어요!</div>
              <button onClick={startGame}
                className="w-full bg-[#07C160] text-white py-2.5 rounded-xl font-bold text-sm active:scale-95 transition-transform">
                🔄 처음부터 다시 시작
              </button>
            </div>
          )}

          {/* 성공 */}
          {gameState === 'success' && (
            <div className="space-y-2">
              <div className="text-center text-sm text-green-600 font-bold">🎉 전도 완료! 수고하셨습니다!</div>
              <button
                onClick={() => {
                  setGameState('free');
                  setTimeout(() => addMessage('carlos',
                    '감사해요! 아직 궁금한 게 있으면 편하게 물어봐요 😊\n/ ¡Gracias! Si tienen más preguntas, ¡aquí estoy!'
                  ), 400);
                }}
                className="w-full bg-blue-500 text-white py-2.5 rounded-xl font-bold text-sm active:scale-95 transition-transform">
                💬 Carlos와 자유 대화하기
              </button>
              <button onClick={startGame}
                className="w-full bg-gray-100 text-gray-600 py-2 rounded-xl text-sm font-medium active:scale-95 transition-transform">
                🔄 처음부터 다시 시작
              </button>
            </div>
          )}

          {/* 자유 대화 */}
          {gameState === 'free' && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={freeInput}
                  onChange={e => setFreeInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleFreeChat()}
                  placeholder="Carlos에게 메시지 보내기..."
                  className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm outline-none"
                />
                <button
                  onClick={handleFreeChat}
                  disabled={isLoading}
                  className="w-10 h-10 bg-[#07C160] rounded-full flex items-center justify-center text-white disabled:opacity-50 active:scale-95 transition-transform">
                  ➤
                </button>
              </div>
              <button onClick={startGame}
                className="w-full bg-gray-100 text-gray-600 py-2 rounded-xl text-xs font-medium active:scale-95 transition-transform">
                🔄 처음부터 다시 시작
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
