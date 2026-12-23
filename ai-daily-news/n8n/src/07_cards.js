// [카드 내용 6장] AI가 쓴 문구로 표지 1장 + 뉴스 5장에 들어갈 내용을 정리한다. 출력은 카드 1장당 1줄.
//   draw   : 정해진 양식에 그대로 써 넣을 글자 (AI가 그리지 않는다)
//   prompt : 카드 가운데 들어갈 그림만 AI에게 부탁하는 말
//#include _page.js
//#include _cards_page.js
const base = $input.first().json;
const stories = $('핵심 5건').all().map((i) => i.json);
const store = $getWorkflowStaticData('global');
const date = stories[0].date;

const fail = (message) => { throw new Error(message); };

function build() {
if (base.error) fail(base.error);
const byId = Object.fromEntries(base.cards.map((c) => [c.id, c]));

// ───────── 확인이 필요한 곳 찾기 ─────────
// AI가 쓴 숫자가 자료에 있는지 맞춰 본다. 단위를 바꿔 쓴 경우(1억 5,000만 → 1.5억)도 걸리므로, 막지는 않고 표시만 한다.
const digits = (s) => (String(s).replace(/(\d),(?=\d{3})/g, '$1').replace(/분의 ?1(?!\d)/g, '분의').match(/\d+(?:\.\d+)?/g) || []);
function check(card, story, source) {
  const known = new Set(digits(source));
  const used = digits([card.title, card.body, card.footnote, ...(card.uses || []), card.what, card.why, card.tip, ...card.info.flatMap((x) => [x.value, x.label])].join(' '));
  const out = [...new Set(used.filter((n) => !known.has(n)))].map((n) => `자료에 없는 숫자 ${n}`);
  const plain = (s) => String(s).replace(/\([^)]*\)/g, '').replace(/[^0-9A-Za-z가-힣]/g, '').toLowerCase();
  const pairs = (s) => new Set([...plain(s)].slice(1).map((c, i) => plain(s)[i] + c));
  const mine = pairs(card.title);
  const alike = (t) => { const o = pairs(t); return (2 * [...mine].filter((x) => o.has(x)).length) / (mine.size + o.size || 1); };
  if (story.sources.some((a) => alike(a.title) >= 0.75)) out.push('제목이 원문 제목과 거의 같음');
  for (const line of card.copied || []) out.push(`자료와 같은 문장 "${line}"`);
  if (!card.what || !card.why || !card.tip) out.push('뒷면 해설에 빈 곳이 있음');
  if (card.title.length > 38) out.push(`제목이 김 (${card.title.length}자)`);
  if (card.body.length > 150) out.push(`본문이 김 (${card.body.length}자)`);
  for (const [k, name, most] of [['what', '무슨 일인가요', 240], ['why', '왜 눈여겨볼까요', 180], ['tip', '업무에 참고할 점', 150]]) if (String(card[k] || '').length > most) out.push(`해설 '${name}'가 김 (${card[k].length}자)`);
  return out;
}

// ───────── 그림 아래 정보 칸 ─────────
// 자리를 채우려고 넣은 말을 걸러 낸다. 쓸 만한 것이 없으면 칸을 없애고 그림을 키운다
function facts(card) {
  const plain = (s) => String(s).replace(/[^0-9A-Za-z가-힣]/g, '').toLowerCase();
  const list = card.info.filter((x) => x.value.trim() && x.label.trim());
  if (card.info_type === '수치') {
    // 숫자가 없거나, 제목에 이미 있거나, GPT-6.2 같은 이름이면 뺀다
    const good = list.filter((x) => /\d/.test(x.value) && !/^[A-Za-z]+[ -]?\d/.test(x.value.trim()) && !plain(card.title).includes(plain(x.value)));
    if (good.length) return { type: '수치', list: good };
  }
  if (card.info_type === '변화' && list.length === 2) return { type: '변화', list };
  if (card.info_type === '순서' && list.length >= 2) return { type: '순서', list };
  return { type: '없음', list: [] };
}

// ───────── 카드에 들어갈 내용과 그림 프롬프트 ─────────
const { looks, sources } = $('카드 문구 요청').first().json;
const look = (k) => ({ 표현이름: looks[k].name, 표현: looks[k].how, 구도: looks[k].view });
// 그림 자리는 보통 가로로 길어 위아래가 잘린다. 정보 칸이 없는 카드는 자리가 높아 거의 잘리지 않는다
const ROOM = { low: '위와 아래는 잘려 나가므로 각각 화면 높이의 15%는 배경만 남겨줘.', high: '양쪽 끝은 조금 잘려 나가므로 각각 화면 너비의 6%는 배경만 남겨줘.' };
const fill = (template, values) => String(template).replace(/\{([가-힣]+)\}/g, (all, k) => (k in values ? values[k] : all)).trim();
const two = (n) => String(n).padStart(2, '0'), line = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const day = new Date(Date.parse(date)).getUTCDay();
const dots = date.replace(/-/g, '.');
const total = stories.length + 1;
const upper = (list) => [...new Set(list.map((s) => s.trim().toUpperCase()))].join(' · ');
const curators = (s) => s.sources.filter((a) => a.summary).map((a) => a.site);
// 포인트 색은 정해진 색에서만 고르고, 앞 카드와 겹치면 남은 색으로 바꾼다
const ACCENT = { 시안: '#22BEDC', 오렌지: '#FB9A4B', 그린: '#2DD4A0', 핑크: '#F472B6', 옐로: '#F5C84B', 블루: '#5BA3FF', 바이올렛: '#A78BFA' };
const left = Object.keys(ACCENT);
const accent = (want) => left.splice(Math.max(0, left.indexOf(want)), 1)[0] || '시안';
const frame = (k) => ({ date: `${dots} ${'SUN MON TUE WED THU FRI SAT'.split(' ')[day]}`, number: `${two(k)} / ${two(total)}`, turn: (Date.parse(date) / 86400000 + k) % 6.28 });

const cards = [{
  title: `오늘의 주요 AI 뉴스 TOP ${stories.length}`,
  check: [],
  look: looks[0].name,
  prompt: fill(base.표지, { ...look(0), 여백: ROOM.low, 사물목록: stories.map((s, k) => `- ${byId[k + 1].object}`).join('\n') }),
  draw: { ...frame(1), kind: 'cover', day: `${dots} (${'일월화수목금토'[day]})`, count: stories.length, subjects: [...new Set(stories.map((s, k) => byId[k + 1].subject.trim()))], source: upper(stories.flatMap(curators)) },
}, ...stories.map((s, k) => {
  const c = byId[k + 1], color = accent(c.accent_color), note = c.footnote.replace(/^※\s*/, ''), info = facts(c);
  return {
    title: c.title,
    check: check({ ...c, info: info.list }, s, sources[k]),
    look: looks[k + 1].name,
    prompt: fill(base.그림, { ...look(k + 1), 여백: info.list.length ? ROOM.low : ROOM.high, 장면: [].concat(c.scene).join('\n'), 스타일: c.category === 'AI SCIENCE' ? '과학 전문 저널' : '비즈니스·테크 매거진', 포인트색: color, 색상값: ACCENT[color] }),
    draw: { ...frame(k + 2), kind: 'news', accent: ACCENT[color], pill: `${two(k + 1)} / ${c.category}`, title: c.title, highlight: c.title.includes(c.highlight) ? c.highlight : c.title.split(',')[0], info_type: info.type, info: info.list, body: c.body, note, source: upper([...curators(s), c.source]) },
    card: { info: info.list, body: c.body, footnote: note },
    // 카드 뒷면에 넣을 해설
    detail: { what: line(c.what), why: line(c.why), tip: line(c.tip), terms: (Array.isArray(c.terms) ? c.terms : []).filter((t) => t && t.term && t.meaning).map((t) => ({ term: line(t.term), meaning: line(t.meaning) })) },
    category: c.category,
    uses: (Array.isArray(c.uses) ? c.uses : []).filter((x) => String(x).trim()),
    source: c.source,
    link: s.official_url || s.original_urls[0] || '',
  };
})].map((c, k) => ({ date, page: k + 1, file_name: `${date}-card-${two(k + 1)}.jpg`, ...c, check: c.check.join(', ') }));

// 이미지가 나오기 전까지 보여줄 페이지. 이미지가 완성되면 [카드뉴스 완성] 노드가 바꿔 놓는다
const kst = nowKst();
const html = cardsPage(date, cards, {
  info: `문구 준비됨 · ${kst.slice(5, 10).replace('-', '/')} ${kst.slice(11, 16)}`,
  hint: $('수집 대상').first().json.by_page ? '이 페이지에서 새로 모은 결과라 이미지는 만들지 않았습니다. 이미지는 아침 자동 실행에서 만듭니다.' : '이미지를 완성하지 못해 문구만 보여드립니다. n8n 실행 기록에서 이유를 확인해 주세요.',
});
store.cards = { date, html };
delete store.cards_error;
return cards.map((c) => ({ json: c }));
}

// 실패하면 이유를 저장해 카드뉴스 페이지에 보여주고, 뒤의 [카드 문구 실패 알림]으로 넘긴다.
try {
  return build();
} catch (e) {
  store.cards_error = { date, message: e.message };
  const sites = $('기사 추출').all().map((i) => i.json).filter((s) => s.alert).map((s) => `${s.name} - ${s.status}`);
  return [{ json: { error: `${e.message}${sites.length ? ` / 수집 이상: ${sites.join(', ')}` : ''}` } }];
}
