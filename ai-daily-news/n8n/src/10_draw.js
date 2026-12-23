// [카드뉴스 완성] 정해진 양식에 글자를 쓰고 가운데에 AI 그림을 넣어 카드 6장(2048 × 2048 JPEG)을 만든다.
// 글자는 AI가 아니라 이 코드가 쓰므로 글꼴, 크기, 자리가 날마다 똑같다. 양식은 아래 "카드 양식" 부분에서 고친다.
// Binary 탭의 image 가 카드 이미지, 첫 줄의 page 가 모든 카드를 한 번에 보는 페이지다.
//#include _page.js
//#include _cards_page.js
// n8n 안에서는 Math 같은 기본 도구를 찾는 데 시간이 걸려, 한 번 꺼내 두고 쓴다 (그리는 시간이 크게 줄어든다)
const { Math, Array, Buffer, Float32Array, Uint8Array, Uint8ClampedArray, Uint16Array, Int32Array } = globalThis;
//#include _jpeg.js
//#include _draw.js
//#include _card.js

const cards = $('카드 내용 6장').all().map((i) => i.json);
const pictures = Object.fromEntries($input.all().map((i) => [i.json.page, i.json]));
const fonts = Object.fromEntries(Object.entries($('글꼴 받기').first().json.fonts).map(([w, list]) => [w, list.map(openFont)]));
const jpeg = (img, quality) => Buffer.from(JPEG.encode(img, quality).data).toString('base64');
const { date } = cards[0];

const made = [];
for (const c of cards) {
  await new Promise((next) => setTimeout(next, 0)); // 카드 사이에 숨을 돌려, n8n 이 멈춘 것으로 보지 않게 한다
  const p = pictures[c.page] || {};
  let picture = null, why = p.why || '';
  if (p.image) {
    const file = Buffer.from(p.image, 'base64');
    try { picture = file[0] === 0x89 ? readPng(file) : JPEG.decode(file, { useTArray: true, maxMemoryUsageInMB: 1024 }); } catch (e) { why = `받은 그림을 읽지 못함(${e.message})`; }
  }
  const { cv, cut } = drawCard(c.draw, picture, fonts), full = { width: SIZE, height: SIZE, data: cv.data };
  made.push({ ...c, why, skipped: !pictures[c.page], tries: p.tries || 0, cost: p.cost || 0, check: [c.check, ...cut].filter(Boolean).join(', '), image: jpeg(full, 95), small: jpeg(resize(full, 0, 0, SIZE, SIZE, 1080, 1080), 82) });
}

const cost = made.reduce((n, c) => n + c.cost, 0), kst = nowKst();
const page = (key) => cardsPage(date, made, {
  info: `${made.length}장 완성 · ${kst.slice(5, 10).replace('-', '/')} ${kst.slice(11, 16)} · 이미지 비용 약 $${cost.toFixed(2)}`,
  hint: '내보내기 전에 숫자와 이름이 원문과 맞는지 확인해 주세요. 이미지를 누르면 크게 보입니다.',
  picture: (c) => `data:image/jpeg;base64,${c[key]}`,
});
// 웹 페이지에는 가벼운 1080 크기를, 내려받는 파일에는 원본 크기를 넣는다
$getWorkflowStaticData('global').cards = { date, html: page('small'), done: true };

return made.map((c, k) => ({
  json: { date, page: c.page, title: c.title, ok: !c.why, why: c.why, check: c.check, look: c.look, tries: c.tries, cost: Number(c.cost.toFixed(4)), thinking: (pictures[c.page] || {}).thinking || 0, file_name: c.file_name, link: c.link || '' },
  binary: {
    image: { data: c.image, mimeType: 'image/jpeg', fileExtension: 'jpg', fileName: c.file_name },
    ...(k === 0 ? { page: { data: Buffer.from(page('image'), 'utf8').toString('base64'), mimeType: 'text/html', fileExtension: 'html', fileName: `cardnews-${date}.html` } } : {}),
  },
}));
