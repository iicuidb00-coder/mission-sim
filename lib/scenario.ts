export interface Stage {
  id: number;
  carlos: string;
  choices: {
    A: string;
    B: string;
    C: string;
  };
  fallbackResponse: {
    A: string;
  };
  badResponse: {
    B: string;
    C: string;
  };
}

export const STAGES: Stage[] = [
  {
    id: 1,
    carlos: "안녕하세요! 광고를 보고 연락드렸어요. 더 많은 정보를 알 수 있나요? 😊\n/ ¡Hola! Vi el anuncio y me comuniqué. ¿Puedo obtener más información?",
    choices: {
      A: "당신을 무료 성경 세미나에 초대합니다! / ¡Le invitamos a nuestro seminario bíblico gratuito!",
      B: "지금은 자리가 없어요 / Por ahora no hay cupo",
      C: "나중에 다시 연락드릴게요 / Le contactaremos después"
    },
    fallbackResponse: {
      A: "오, 정말요? 무료 성경 세미나요? 너무 좋아요! 어떻게 참석할 수 있나요? 😊\n/ ¡Oh, de verdad! ¿Un seminario bíblico gratuito? ¡Qué bueno! ¿Cómo puedo participar?"
    },
    badResponse: {
      B: "아, 그렇군요... 자리가 없다니 아쉽네요. 다음 기회를 기다릴게요. 😢\n/ Ah, ya veo... Qué lástima que no haya cupo. Esperaré la próxima oportunidad.",
      C: "네, 알겠어요. 연락 기다릴게요. 그런데 별로 관심이 없어지네요. 😕\n/ Está bien, esperaré. Pero ya no me interesa mucho."
    }
  },
  {
    id: 2,
    carlos: "네, 좋아요! 링크를 보내주실 수 있나요? 🙏\n/ ¡Sí, me parece bien! ¿Me pueden enviar el enlace?",
    choices: {
      A: "이 링크로 들어와서 세미나에 참석해보세요! / ¡Ingrese a este enlace y participe en el seminario!",
      B: "링크는 나중에 보내드릴게요 / Le enviaré el enlace después",
      C: "직접 찾아오셔야 해요 / Tiene que venir en persona"
    },
    fallbackResponse: {
      A: "감사합니다! 꼭 들어가볼게요! 정말 기대돼요! 🎉\n/ ¡Muchas gracias! Definitivamente entraré. ¡Estoy muy emocionado!"
    },
    badResponse: {
      B: "나중이요? 언제인지 모르겠으면 그냥 포기할게요. 😔\n/ ¿Después? Si no sé cuándo, mejor lo dejo.",
      C: "직접 가기는 좀 어려울 것 같아요. 온라인이 아닌가요? 😓\n/ Creo que es difícil ir en persona. ¿No es en línea?"
    }
  }
];

export const ENDING_MESSAGE = "정말 감사해요! 꼭 참석할게요. 줌에서 뵙겠습니다! 🙏🎉\n/ ¡Muchas gracias! Definitivamente participaré. ¡Nos vemos en Zoom!";
