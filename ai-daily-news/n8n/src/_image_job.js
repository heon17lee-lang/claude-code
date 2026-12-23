// ── 그림 1장을 부탁하는 요청 ──
const cards = $('이미지 설정').all().map((i) => i.json);
const pick = String(cards[0].그림그릴카드).split(/\D+/).filter(Boolean).map(Number);
const wanted = cards.filter((c) => c.prompt && pick.includes(c.page)).map((c) => c.page); // AI 가 그릴 카드
const ask = (page, { tries = 1, cost = 0, started, plain = false }) => {
  const c = cards.find((x) => x.page === page);
  return { page, tries, cost, started, plain, model: c.이미지모델, body: {
    contents: [{ role: 'user', parts: [{ text: c.prompt }] }],
    generationConfig: { responseModalities: ['IMAGE'], ...(plain ? {} : { thinkingConfig: { thinkingLevel: c.생각수준 } }), imageConfig: { aspectRatio: '21:9', imageSize: c.해상도 } },
  } };
};
