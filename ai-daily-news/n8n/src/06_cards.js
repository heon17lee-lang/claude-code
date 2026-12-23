// [카드 프롬프트 6장] AI가 쓴 문구를 기본 프롬프트에 끼워 표지 1장 + 뉴스 5장의 이미지 프롬프트를 완성한다.
// 출력: 카드 1장당 1줄. 다음 단계(이미지 생성)는 이 줄의 prompt 를 그대로 보내면 된다.
//#include _page.js
const base = $input.first().json;
const reply = $('AI 카드 문구 작성').first().json;
const stories = $('핵심 5건').all().map((i) => i.json);
const store = $getWorkflowStaticData('global');
const date = stories[0].date;

const fail = (message) => { throw new Error(message); };

function build() {
// ───────── AI 답 읽기 ─────────
if (reply.error) {
  const why = String(reply.error.description || reply.error.message || reply.error).replace(/key=[^&\s"]+/g, 'key=***');
  if (/credentials not found|does not have any credentials/i.test(why)) fail('"AI 카드 문구 작성" 노드에 Gemini API 키가 연결되지 않음');
  fail(`Gemini 호출 오류 (${((why.match(/"message\W+([^"\\]+)/) || [])[1] || why).slice(0, 200)})`);
}
const answer = (reply.candidates || [])[0] || {};
const raw = ((answer.content || {}).parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
let written = [];
try { written = JSON.parse(raw).cards || []; } catch (e) { fail(`AI 답을 읽지 못함 (${answer.finishReason || (reply.promptFeedback || {}).blockReason || '빈 답'})`); }
const byId = Object.fromEntries(written.map((c) => [c.id, c]));
if (stories.some((s, i) => !byId[i + 1] || !Array.isArray(byId[i + 1].info) || byId[i + 1].info.length !== 3)) fail('AI 답에 빠진 카드가 있음');

// ───────── 확인이 필요한 곳 찾기 ─────────
// AI가 쓴 숫자가 자료에 있는지 맞춰 본다. 단위를 바꿔 쓴 경우(1억 5,000만 → 1.5억)도 걸리므로, 막지는 않고 표시만 한다.
const digits = (s) => (String(s).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || []);
function check(card, story) {
  const known = new Set(digits([story.title, story.summary, story.note, ...story.sources.flatMap((a) => [a.title, a.summary])].join(' ')));
  const used = digits([card.title, card.body, card.footnote, ...card.info.flatMap((x) => [x.value, x.label])].join(' '));
  const out = [...new Set(used.filter((n) => !known.has(n)))].map((n) => `자료에 없는 숫자 ${n}`);
  if (card.title.length > 38) out.push(`제목이 김 (${card.title.length}자)`);
  if (card.body.length > 150) out.push(`본문이 김 (${card.body.length}자)`);
  card.info.forEach((x) => { if (x.value.length > 14) out.push(`${card.info_type}가 김 (${x.value})`); });
  return out;
}

// ───────── 기본 프롬프트 채우기 ─────────
const fill = (template, values) => String(template).replace(/\{([가-힣]+)\}/g, (all, k) => (k in values ? values[k] : all)).trim();
const two = (n) => String(n).padStart(2, '0');
const day = new Date(Date.parse(date)).getUTCDay();
const dots = date.replace(/-/g, '.');
const total = stories.length + 1;
const upper = (list) => [...new Set(list.map((s) => s.toUpperCase()))].join(' · ');
const curators = (s) => s.sources.filter((a) => a.summary).map((a) => a.site);
const common = { 날짜: `${dots} ${'SUN MON TUE WED THU FRI SAT'.split(' ')[day]}`, 날짜한글: `${dots} (${'일월화수목금토'[day]})`, 뉴스수: String(stories.length) };

const cards = [{
  title: `오늘의 주요 AI 뉴스 TOP ${stories.length}`,
  check: [],
  prompt: fill(base.표지, {
    ...common,
    주체목록: [...new Set(stories.map((s, i) => byId[i + 1].subject.trim()))].join(' · '),
    출처: upper(stories.flatMap(curators)),
    쪽번호: `01 / ${two(total)}`,
  }),
}, ...stories.map((s, i) => {
  const c = byId[i + 1];
  const values = {
    ...common,
    순서: ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'][i] || String(i + 1),
    번호: two(i + 1),
    분류: c.category,
    제목: c.title,
    강조: c.title.includes(c.highlight) ? c.highlight : c.title.split(',')[0],
    포인트색: c.accent_color.replace(/\s*(컬러|색상|색)$/, ''),
    스타일: c.category === 'AI SCIENCE' ? '과학 전문 저널' : '비즈니스 뉴스레터',
    장면: [].concat(c.scene).join('\n\n'),
    정보종류: c.info_type,
    정보: c.info.map((x) => `- ${x.value} | ${x.label}`).join('\n'),
    핵심정보: c.info[0].value,
    본문: c.body,
    참고: c.footnote.replace(/^※\s*/, ''),
    출처: upper([...curators(s), c.source]),
    쪽번호: `${two(i + 2)} / ${two(total)}`,
  };
  return { title: c.title, check: check(c, s), prompt: fill(base.뉴스, values), card: c, link: s.official_url || s.original_urls[0] || '' };
})].map((c, i) => ({ date, page: i + 1, file_name: `card-${two(i + 1)}.png`, aspect_ratio: '1:1', image_size: '2K', ...c, check: c.check.join(', ') }));

// ───────── 보기 편한 페이지로도 저장한다 (결과 페이지 주소 뒤에 ?view=cards) ─────────
const css = `.card{padding:26px 0;border-bottom:1px solid var(--line)}
.head{display:flex;gap:16px;align-items:start;justify-content:space-between}
.card h2{margin:0;line-height:1.4}
.card h2 span{color:var(--blue);margin-right:8px}
.card p{margin:8px 0 0}
.facts{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:8px;font-size:14px;color:var(--sub)}
.facts b{color:var(--ink)}
.foot{color:var(--sub);font-size:14px}
textarea{display:block;width:100%;height:190px;margin-top:14px;padding:12px 14px;border:1px solid var(--line);border-radius:8px;background:var(--tint);color:var(--ink);font-family:inherit;font-size:14px;line-height:1.6;resize:vertical}
button{flex:none;min-width:116px;border:0;border-radius:8px;background:var(--blue);color:#fff;font-family:inherit;font-size:14px;font-weight:700;line-height:1;padding:12px 16px;cursor:pointer}
button:hover,button:focus-visible{background:#1F47B5}
@media(max-width:600px){.head{display:block}button{margin-top:10px}}
`;
const section = (c) => `<section class="card"><div class="head"><h2><span>${c.page}</span>${esc(c.title)}</h2><button type="button" data-for="p${c.page}">프롬프트 복사</button></div>
${c.check ? `<p class="warn"><b>확인 필요</b> ${esc(c.check)}</p>` : ''}${c.card ? `<div class="facts">${c.card.info.map((x) => `<span><b>${esc(x.value)}</b> ${esc(x.label)}</span>`).join('')}</div>
<p>${esc(c.card.body)}</p><p class="foot">※ ${esc(c.card.footnote.replace(/^※\s*/, ''))}${/^https?:/.test(c.link) ? ` · <a href="${esc(c.link)}">원문 보기</a>` : ''}</p>` : ''}
<textarea id="p${c.page}" readonly aria-label="${c.page}번 카드 프롬프트">${esc(c.prompt)}</textarea></section>`;
const kst = nowKst();
const html = shell(`카드 프롬프트 ${label(date)}`, css, `
<header><div class="wrap"><div><h1>카드 프롬프트 · ${esc(label(date))}</h1>
<p>표지 1장과 뉴스 ${stories.length}장 · ${kst.slice(5, 10).replace('-', '/')} ${kst.slice(11, 16)}에 만듦</p></div><nav><a href="?">뉴스 결과</a></nav></div></header>
<main class="wrap"><!--notice-->
${cards.map(section).join('\n')}
<footer>카드 문구는 AI가 썼습니다. 이미지를 만들기 전에 원문과 맞는지 확인해 주세요.</footer></main>
<script>
document.addEventListener('click', function (e) {
  var b = e.target.closest('button[data-for]'); if (!b) return;
  var t = document.getElementById(b.dataset.for); t.focus(); t.select();
  b.textContent = document.execCommand('copy') ? '복사됨' : '직접 복사해 주세요';
  setTimeout(function () { b.textContent = '프롬프트 복사'; }, 2000);
});
</script>`);
store.cards = { date, html };
delete store.cards_error;

return cards.map((c, i) => ({
  json: c,
  // 첫 줄에 페이지 파일을 붙여 둔다. n8n 화면에서 바로 내려받아 볼 수 있다.
  ...(i === 0 ? { binary: { data: { data: Buffer.from(html, 'utf8').toString('base64'), mimeType: 'text/html', fileExtension: 'html', fileName: `card-prompts-${date}.html` } } } : {}),
}));
}

// 실패하면 이유를 저장해 프롬프트 페이지에 보여주고, 뒤의 [프롬프트 실패 알림]으로 넘긴다.
try {
  return build();
} catch (e) {
  store.cards_error = { date, message: e.message };
  const sites = $('기사 추출').all().map((i) => i.json).filter((s) => s.alert).map((s) => `${s.name} - ${s.status}`);
  return [{ json: { error: `${e.message}${sites.length ? ` / 수집 이상: ${sites.join(', ')}` : ''}` } }];
}
