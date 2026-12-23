// [카드뉴스 완성] 오늘의 사이트와 담당자 확인용 페이지를 만든다. Binary 탭의 첫 줄에 들어 있다.
//   site  : 구독자가 볼 사이트 (홈, 메일 본문, 카드 뷰어, 지난 브리프)
//   check : 담당자만 볼 페이지 (확인할 곳, 표현 방식, 비용, 그림 프롬프트)
//   image : 카드 이미지 2048 원본 (줄마다 1장). web, thumb 는 사이트에 올릴 크기
const KEEP = 21; // 지난 브리프에 남길 호 수 (평일 약 한 달). 표지와 제목, 요약만 남기고 카드 이미지는 오늘 것만 넣는다
//#include _page.js
//#include _cards_page.js
//#include _mail.js
//#include _site.js
const items = $input.all(), written = $('카드 내용 6장').all().map((i) => i.json), store = $getWorkflowStaticData('global');
const made = items.map(({ json }, k) => ({ ...json, prompt: written[k].prompt, card: written[k].card, detail: written[k].detail })), { date } = made[0];
const shots = {};
for (let run = 0; run <= $('진행 상황만 넘기기').last().json.run; run++) for (const m of $('카드 그리기').all(0, run)[0].json.made) shots[m.page] = m;

// 지난 브리프. 같은 날짜를 다시 만들면 새것으로 바꾼다. 화면에서 직접 실행한 결과는 n8n 이 저장하지 않으므로 아침 자동 실행분만 쌓인다
const today = { date, thumb: jpg(shots[1].thumb), stories: written.slice(1).map((c) => ({ title: c.title, body: c.card.body, link: c.link })) };
const issues = [today, ...(store.issues || []).filter((d) => d.date !== date)].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, KEEP);

const html = sitePage({
  date, issues, hero: jpg(shots[2].hero),
  // 1440 크기를 넣는다. 2048 원본 6장을 한 파일에 합치면 그 순간 메모리가 치솟아 n8n 이 꺼질 수 있다
  cards: written.map((c) => ({ page: c.page, title: c.title, file_name: c.file_name, src: jpg(shots[c.page].small), thumb: jpg(shots[c.page].thumb), ...(c.card ? { highlight: c.draw.highlight, accent: c.draw.accent, category: c.category, info_type: c.draw.info_type, info: c.card.info, body: c.card.body, note: c.card.footnote, uses: c.uses, tip: c.detail.tip, source: c.source, link: c.link } : {}) })),
});
const cost = made.reduce((n, c) => n + c.cost, 0), kst = nowKst();
const check = cardsPage(date, made, {
  info: `${made.length}장 완성 · ${kst.slice(5, 10).replace('-', '/')} ${kst.slice(11, 16)} · 이미지 비용 약 $${cost.toFixed(2)}`,
  hint: '담당자용 페이지입니다. 내보내기 전에 숫자와 이름이 원문과 맞는지 확인해 주세요. 카드 이미지 2048 원본은 n8n의 [카드뉴스 완성] 노드 Binary 탭에 있습니다.',
  picture: (c) => jpg(shots[c.page].thumb),
});
store.issues = issues;
store.cards = { date, html, check, done: true };
const file = (text, fileName) => ({ data: Buffer.from(text, 'utf8').toString('base64'), mimeType: 'text/html', fileExtension: 'html', fileName });
return items.map((item, k) => ({ json: item.json, binary: { ...(k === 0 ? { site: file(html, `daily-ai-brief-${date}.html`), check: file(check, `check-${date}.html`) } : {}), ...item.binary } }));
