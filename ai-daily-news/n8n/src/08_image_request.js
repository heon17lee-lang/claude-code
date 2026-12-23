// [이미지 요청] 카드 가운데 들어갈 그림을 이미지 모델에 부탁한다. 그림 1장이 요청 1건이고, 만들 때마다 요금이 든다.
const cards = $('이미지 설정').all().map((i) => i.json);
const pick = String(cards[0].그림그릴카드).split(/\D+/).filter(Boolean).map(Number);
const jobs = cards.filter((c) => c.prompt && pick.includes(c.page));
if (!jobs.length) throw new Error('"이미지 설정" 노드의 그림그릴카드에 1~6 가운데 하나 이상을 적어 주세요');
return jobs.map((c, n) => ({ json: {
  n,
  page: c.page,
  model: c.이미지모델,
  started: Date.now(),
  body: {
    contents: [{ role: 'user', parts: [{ text: c.prompt }] }],
    generationConfig: { responseModalities: ['IMAGE'], thinkingConfig: { thinkingLevel: c.생각수준 }, imageConfig: { aspectRatio: '21:9', imageSize: c.해상도 } },
  },
} }));
