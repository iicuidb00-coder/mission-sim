'use client';

import { useState, useEffect, useRef } from 'react';
import { STAGES, ENDING_MESSAGE } from '@/lib/scenario';

type Message = {
  id: number;
  sender: 'carlos' | 'user' | 'system';
  text: string;
  time: string;
};

type GameState = 'intro' | 'playing' | 'failed' | 'success';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStage, setCurrentStage] = useState(1);
  const [gameState, setGameState] = useState<GameState>('intro');
  const [isLoading, setIsLoading] = useState(false);
  const [msgId, setMsgId] = useState(0);
  const [conversationHistory, setConversationHistory] = useState<{role: string; text: string}[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getTime = () => {
    return new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  };

  const addMessage = (sender: Message['sender'], text: string): number => {
    const id = msgId + 1;
    setMsgId(id);
    setMessages(prev => [...prev, { id, sender, text, time: getTime() }]);
    return id;
  };

  const startGame = () => {
    setMessages([]);
    setCurrentStage(1);
    setGameState('playing');
    setConversationHistory([]);

    setTimeout(() => {
      const stage = STAGES[0];
      addMessage('carlos', stage.carlos);
      setConversationHistory([{ role: 'carlos', text: stage.carlos }]);
    }, 500);
  };

  const handleChoice = async (choice: 'A' | 'B' | 'C') => {
   if (isLoading) return;
   const stage = STAGES[currentStage - 1];
   const choiceText = stage.choices[choice];

  addMessage('user', choiceText);

   if (choice !== 'A') {
     setIsLoading(true);
     setTimeout(() => {
       addMessage('carlos', stage.badResponse[choice]);
       setGameState('failed');
       setIsLoading(false);
     }, 800);
     return;
   }

   // A 선택 - AI 또는 fallback
   setIsLoading(true);
   const newHistory = [...conversationHistory, { role: 'user', text: choiceText }];

   try {
     const res = await fetch('/api/chat', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ messages: newHistory })
     });
     const data = await res.json();

     let carlosReply = '';
     let aiSuccess = false;

     if (data.text) {
       carlosReply = data.text;
       aiSuccess = true;
     } else {
       // AI 실패 → fallback 고정 텍스트
       carlosReply = currentStage >= 5 ? ENDING_MESSAGE : stage.fallbackResponse.A;
     }

     setTimeout(() => {
       addMessage('carlos', carlosReply);
       const updatedHistory = [...newHistory, { role: 'carlos', text: carlosReply }];
       setConversationHistory(updatedHistory);

       if (currentStage >= 5) {
         setGameState('success');
       } else {
         const nextStage = currentStage + 1;
         setCurrentStage(nextStage);
 
         // AI 성공시: 다음 Carlos 멘트 없이 선택지만 바꿈
         // AI 실패(fallback)시: 다음 단계 Carlos 멘트 표시
         if (!aiSuccess) {
           setTimeout(() => {
             addMessage('carlos', STAGES[nextStage - 1].carlos);
           }, 800);
         }
       }
       setIsLoading(false);
     }, 800);

   } catch {
     const carlosReply = currentStage >= 5 ? ENDING_MESSAGE : stage.fallbackResponse.A;
     setTimeout(() => {
       addMessage('carlos', carlosReply);
       if (currentStage >= 5) {
         setGameState('success');
       } else {
         const nextStage = currentStage + 1;
         setCurrentStage(nextStage);
         setTimeout(() => {
           addMessage('carlos', STAGES[nextStage - 1].carlos);
         }, 800);
       }
       setIsLoading(false);
     }, 800);
   }
 };

  const currentStageData = STAGES[currentStage - 1];

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      {/* 스마트폰 프레임 */}
      <div className="w-[390px] h-[844px] bg-white rounded-[50px] shadow-2xl overflow-hidden flex flex-col border-8 border-gray-800 relative">

        {/* 상단 노치 */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-800 rounded-b-3xl z-10" />

        {/* 헤더 */}
        <div className="bg-[#07C160] pt-10 pb-3 px-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl">🌎</div>
          <div>
            <div className="text-white font-bold text-sm">Carlos Rodriguez</div>
            <div className="text-green-100 text-xs">콜롬비아 · 온라인</div>
          </div>
          <div className="ml-auto flex gap-2">
            <span className="text-white text-lg">📞</span>
            <span className="text-white text-lg">⋯</span>
          </div>
        </div>

        {/* 단계 표시 */}
        {gameState === 'playing' && (
          <div className="bg-green-50 px-4 py-2 flex justify-center gap-2">
            {STAGES.map((s) => (
              <div
                key={s.id}
                className={`w-8 h-2 rounded-full transition-all ${
                  s.id < currentStage ? 'bg-[#07C160]' :
                  s.id === currentStage ? 'bg-green-400' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        )}

        {/* 메시지 영역 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#EDEDEC]">

          {/* 인트로 화면 */}
          {gameState === 'intro' && (
            <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
              <div className="text-6xl">🌎</div>
              <div>
                <div className="text-lg font-bold text-gray-800">해외 전도 시뮬레이션</div>
                <div className="text-sm text-gray-500 mt-1">온라인 전도 훈련</div>
              </div>
              <div className="bg-white rounded-2xl p-4 text-left text-sm text-gray-600 shadow-sm max-w-xs">
                <div className="font-bold text-gray-800 mb-2">📋 진행 방법</div>
                <div className="space-y-1">
                  <div>• Carlos가 인스타 광고를 보고 DM을 보내왔어요</div>
                  <div>• 3가지 선택지 중 하나를 골라 답장하세요</div>
                  <div>• <span className="text-green-600 font-bold">A</span> = 올바른 전도 응답</div>
                  <div>• <span className="text-red-500 font-bold">B/C</span> = 잘못된 응답 (처음부터)</div>
                  <div>• 5단계까지 통과하면 전도 완료!</div>
                </div>
              </div>
              <button
                onClick={startGame}
                className="bg-[#07C160] text-white px-8 py-3 rounded-full font-bold text-base shadow-lg active:scale-95 transition-transform"
              >
                시뮬레이션 시작 🚀
              </button>
            </div>
          )}

          {/* 메시지들 */}
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : msg.sender === 'system' ? 'justify-center' : 'justify-start'}`}>
              {msg.sender === 'carlos' && (
                <div className="w-8 h-8 rounded-full bg-orange-400 flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1">C</div>
              )}
              {msg.sender === 'system' ? (
                <div className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full">{msg.text}</div>
              ) : (
                <div className={`max-w-[72%] ${msg.sender === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div className={`px-3 py-2 rounded-2xl text-sm whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-[#07C160] text-white rounded-tr-sm'
                      : 'bg-white text-gray-800 rounded-tl-sm shadow-sm'
                  }`}>
                    {msg.text}
                  </div>
                  <div className="text-xs text-gray-400 mt-1 px-1">{msg.time}</div>
                </div>
              )}
            </div>
          ))}

          {/* 로딩 */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full bg-orange-400 flex items-center justify-center text-sm mr-2">C</div>
              <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}} />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* 하단 선택지 */}
        <div className="bg-white border-t border-gray-200 p-3">

          {/* 게임 중 선택지 */}
          {gameState === 'playing' && !isLoading && currentStageData && (
            <div className="space-y-2">
              <div className="text-xs text-gray-400 text-center mb-2">답장을 선택하세요</div>
              {(['A', 'B', 'C'] as const).map((choice) => (
                <button
                  key={choice}
                  onClick={() => handleChoice(choice)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95 ${
                    choice === 'A'
                      ? 'bg-green-50 text-green-800 border border-green-200 hover:bg-green-100'
                      : choice === 'B'
                      ? 'bg-red-50 text-red-800 border border-red-200 hover:bg-red-100'
                      : 'bg-yellow-50 text-yellow-800 border border-yellow-200 hover:bg-yellow-100'
                  }`}
                >
                  <span className="font-bold mr-2">{choice})</span>
                  {currentStageData.choices[choice]}
                </button>
              ))}
            </div>
          )}

          {/* 로딩 중 */}
          {gameState === 'playing' && isLoading && (
            <div className="text-center text-sm text-gray-400 py-2">Carlos가 답장 중...</div>
          )}

          {/* 실패 */}
          {gameState === 'failed' && (
            <div className="space-y-2">
              <div className="text-center text-sm text-red-500 font-medium">😢 전도 기회를 놓쳤어요</div>
              <button
                onClick={startGame}
                className="w-full bg-[#07C160] text-white py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform"
              >
                🔄 처음부터 다시 시작
              </button>
            </div>
          )}

          {/* 성공 */}
          {gameState === 'success' && (
            <div className="space-y-2">
              <div className="text-center text-sm text-green-600 font-bold">🎉 전도 완료! 수고하셨습니다!</div>
              <button
                onClick={startGame}
                className="w-full bg-[#07C160] text-white py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform"
              >
                🔄 다시 시작하기
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
