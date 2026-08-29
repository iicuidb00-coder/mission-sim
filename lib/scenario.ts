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
    carlos: "안녕하세요! 인스타그램에서 무료 성경 강의 광고를 보고 연락드렸어요. 혹시 누구나 참여할 수 있나요? 😊\n/ ¡Hola! Vi el anuncio del curso bíblico gratis en Instagram. ¿Cualquiera puede participar?",
    choices: {
      A: "네, 누구나 참여할 수 있어요! 반가워요 😊",
      B: "저희 성도만 들을 수 있어요.",
      C: "글쎄요, 잘 모르겠어요."
    },
    fallbackResponse: {
      A: "오, 정말요? 누구나 들을 수 있군요! 이 강의가 완전 무료예요? 어떤 내용인지 궁금해요! 🙏\n/ ¡De verdad! ¿Es completamente gratis? ¡Tengo curiosidad sobre el contenido!"
    },
    badResponse: {
      B: "아, 성도만 들을 수 있군요... 저는 아직 성도가 아니라서 참여하기 어렵겠네요. 😢\n/ Ah, solo para miembros... Como yo no soy miembro, creo que no puedo participar.",
      C: "잘 모르신다면 저도 잘 모르겠어요. 다음에 다시 알아볼게요. 😅\n/ Si no sabe, yo tampoco sé. Lo averiguaré otro día."
    }
  },
  {
    id: 2,
    carlos: "이 강의가 완전 무료예요? 어떤 내용을 배우는지 조금 더 알려주실 수 있어요? 🙏\n/ ¿Es completamente gratis? ¿Me pueden contar un poco más sobre el contenido?",
    choices: {
      A: "네! 창세기부터 요한계시록까지 성경 전체를 배워요.",
      B: "유료 과정도 있고 무료도 있어요.",
      C: "내용은 별로 안 중요해요."
    },
    fallbackResponse: {
      A: "와, 성경 전체를 배울 수 있군요! 사실 저는 어릴 때 교회를 다녔는데 오랫동안 안 갔어요. 요즘 마음이 많이 허전하거든요. 😔\n/ ¡Toda la Biblia! La verdad es que fui a la iglesia de niño pero hace mucho que no voy. Últimamente me siento muy vacío."
    },
    badResponse: {
      B: "유료면 저는 좀 부담스러워서요... 무료인 줄 알았는데 실망이에요. 😞\n/ Si es de pago, me parece costoso... Pensé que era gratis, me decepcioné.",
      C: "내용이 안 중요하다니... 그러면 왜 배우는 건가요? 🤔\n/ ¿Si el contenido no importa, entonces para qué se aprende?"
    }
  },
  {
    id: 3,
    carlos: "사실 요즘 마음이 많이 허전하고 외로워요. 성경을 배우면 정말 위로가 될까요? 😔\n/ La verdad es que últimamente me siento muy vacío y solo. ¿Estudiar la Biblia realmente puede consolarme?",
    choices: {
      A: "네, 하나님 말씀은 마음에 진정한 평안을 줘요. 하나님이 Carlos를 사랑하세요!",
      B: "글쎄요, 사람마다 달라요.",
      C: "종교보다 취미를 찾아보세요."
    },
    fallbackResponse: {
      A: "하나님이 저를 사랑하신다고요? 그 말이 정말 위로가 되네요. 복음이 정확히 뭔지 더 알고 싶어요! ❤️\n/ ¿Dios me ama? Esas palabras me consuelan mucho. ¡Quiero saber más sobre el evangelio!"
    },
    badResponse: {
      B: "사람마다 다르다면 저한테는 안 맞을 수도 있겠네요. 😕\n/ Si depende de cada persona, quizás no sea para mí.",
      C: "취미로는 제 마음의 허전함이 채워지지 않을 것 같아요. 😶\n/ Creo que un hobby no llenará mi vacío interior."
    }
  },
  {
    id: 4,
    carlos: "복음이 뭔지 더 알고 싶어요! 예수님에 대해 더 알려주세요! ❤️\n/ ¡Quiero saber más sobre el evangelio! ¡Cuéntenme más sobre Jesús!",
    choices: {
      A: "예수님이 십자가에서 우리 죄를 대신 지셨고, 부활하셔서 신약의 약속인 영생을 주셨어요!",
      B: "복음은 그냥 좋은 이야기예요.",
      C: "너무 어려운 내용이라 설명하기 힘들어요."
    },
    fallbackResponse: {
      A: "예수님이 십자가에서 제 죄를 대신 지시고, 부활로 영생을 약속하셨군요... 정말 감동이에요! 줌 강의에서 더 자세히 배울 수 있나요? 😭\n/ ¡Jesús cargó mis pecados y prometió la vida eterna con su resurrección! ¡Estoy muy conmovido! ¿Puedo aprender más en la clase de Zoom?"
    },
    badResponse: {
      B: "그냥 좋은 이야기라면 굳이 배울 필요가 없겠네요. 😐\n/ Si solo es una historia bonita, no creo que necesite aprenderla.",
      C: "너무 어렵다면 저한테는 맞지 않는 것 같아요. 😓\n/ Si es muy difícil, creo que no es para mí."
    }
  },
  {
    id: 5,
    carlos: "줌 강의에서 더 자세히 배우고 싶어요! 줌 링크를 보내주실 수 있어요? 🎉\n/ ¡Quiero aprender más en la clase de Zoom! ¿Me pueden enviar el link?",
    choices: {
      A: "물론이죠! zoom.us/j/12345678 — 함께 해요! 🙏",
      B: "링크는 나중에 보내드릴게요.",
      C: "링크가 있는지 모르겠어요."
    },
    fallbackResponse: {
      A: "감사합니다! 꼭 참석할게요. 성경을 통해 하나님을 더 알아가고 싶어요! 🙏\n/ ¡Muchas gracias! Definitivamente asistiré. ¡Quiero conocer más a Dios a través de la Biblia!"
    },
    badResponse: {
      B: "나중에요? 언제인지 모르겠으면 그냥 포기할게요. 😔\n/ ¿Más tarde? Si no sé cuándo, mejor lo dejo.",
      C: "링크가 없다면 어떻게 참석해요? 그냥 포기할게요. 😑\n/ ¿Sin link cómo participo? Mejor lo dejo."
    }
  }
];

export const ENDING_MESSAGE = "정말 감사해요! 꼭 참석할게요. 성경 말씀을 통해 하나님을 더 깊이 알아가고 싶어요! 줌에서 뵙겠습니다! 🙏🎉\n/ ¡Muchas gracias! Definitivamente participaré. ¡Quiero conocer a Dios más profundamente! ¡Nos vemos en Zoom!";
