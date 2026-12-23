// [카드뉴스 완성] 카드 6장을 한 번에 보는 페이지를 만든다. Binary 탭의 image 가 카드 이미지, 첫 줄의 page 가 그 페이지다.
//#include _page.js
//#include _cards_page.js
const items = $input.all(), prompts = $('카드 내용 6장').all().map((i) => i.json.prompt);
const made = items.map(({ json }, k) => ({ ...json, prompt: prompts[k] })), { date } = made[0];
const small = {};
for (let run = 0; run <= $('진행 상황만 넘기기').last().json.run; run++) for (const m of $('카드 그리기').all(0, run)[0].json.made) small[m.page] = m.small;

const cost = made.reduce((n, c) => n + c.cost, 0), kst = nowKst();
const html = cardsPage(date, made, {
  info: `${made.length}장 완성 · ${kst.slice(5, 10).replace('-', '/')} ${kst.slice(11, 16)} · 이미지 비용 약 $${cost.toFixed(2)}`,
  hint: '내보내기 전에 숫자와 이름이 원문과 맞는지 확인해 주세요. 이미지를 누르면 크게 보입니다. 여기서 저장하는 이미지는 1440 크기이고, 2048 원본은 n8n의 [카드뉴스 완성] 노드 Binary 탭에 있습니다.',
  picture: (c) => `data:image/jpeg;base64,${small[c.page]}`,
});
// 페이지에는 1440 크기를 넣는다. 2048 원본 6장을 한 파일에 합치면 그 순간 메모리가 치솟아 n8n 이 꺼질 수 있다
$getWorkflowStaticData('global').cards = { date, html, done: true };
const file = { data: Buffer.from(html, 'utf8').toString('base64'), mimeType: 'text/html', fileExtension: 'html', fileName: `cardnews-${date}.html` };
return items.map((item, k) => ({ json: item.json, binary: { image: item.binary.image, ...(k === 0 ? { page: file } : {}) } }));
