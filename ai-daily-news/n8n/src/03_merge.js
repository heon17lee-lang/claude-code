// [중복 통합·점수] 같은 소식을 하나로 묶고 점수순으로 정렬한다. 결과는 소식 1건당 1줄.
// ───────── 조정값 ─────────
const TOP_N = 5; // 핵심 기사 수
const SAME = 0.18; // 같은 소식으로 볼 유사도. 엉뚱하게 묶이면 올리고, 덜 묶이면 내린다 (0.15~0.30)
const SAME_ISSUE = 0.25; // 같은 사이트의 같은 호 안에서는 더 엄격하게 본다
const SAME_PAST = 0.3; // 지난 호에서 이미 다룬 소식으로 볼 유사도
const SCORE = { site: 30, order: 20, official: 10 }; // 사이트 1곳 추가 언급 / 실린 순서(위쪽일수록) / 공식 발표 원문

const sites = $input.all().map((i) => i.json);
const today = sites[0].date;
const articles = sites.flatMap((s) => s.articles);
const past = sites.flatMap((s) => s.past);

// ───────── 단어 정리: 한글 표기와 영문 표기를 같은 단어로 맞춘다 ─────────
const ALIAS = {
  오픈ai: 'openai', 오픈에이아이: 'openai', 챗gpt: 'chatgpt', 앤트로픽: 'anthropic', 앤스로픽: 'anthropic', 클로드: 'claude', 오퍼스: 'opus',
  소넷: 'sonnet', 하이쿠: 'haiku', 구글: 'google', 딥마인드: 'deepmind', 제미나이: 'gemini', 제미니: 'gemini', 메타: 'meta', 뮤즈: 'muse',
  마이크로소프트: 'microsoft', 코파일럿: 'copilot', 엔비디아: 'nvidia', 애플: 'apple', 아마존: 'amazon', 퍼플렉시티: 'perplexity',
  미스트랄: 'mistral', 딥시크: 'deepseek', 알리바바: 'alibaba', 큐웬: 'qwen', 허깅페이스: 'huggingface', 깃허브: 'github', 코덱스: 'codex',
  그록: 'grok', 테슬라: 'tesla', 네이버: 'naver', 카카오: 'kakao', 삼성전자: 'samsung', 삼성: 'samsung', 유튜브: 'youtube', 크롬: 'chrome',
  에이전트: 'agent', 모델: 'model', 보안: 'security', 연구: 'research', 음성: 'voice', 영상: 'video', 수학: 'math',
};
// 본문에 "보이저(Voyager)"처럼 병기된 표기는 자동으로 짝을 배운다.
for (const a of [...articles, ...past]) {
  for (const m of `${a.title} ${a.summary}`.matchAll(/((?:[가-힣A-Za-z0-9.\-]+ ){0,3}[가-힣A-Za-z0-9.\-]+)\(([A-Za-z][A-Za-z0-9 .\-]*)\)/g)) {
    const en = m[2].toLowerCase().split(/[\s\-]+/);
    const ko = m[1].toLowerCase().split(/[\s\-]+/).slice(-en.length);
    if (ko.length === en.length) ko.forEach((k, i) => { if (/^[가-힣]{2,}$/.test(k) && /^[a-z]/.test(en[i]) && !ALIAS[k]) ALIAS[k] = en[i]; });
  }
}
const STOP = new Set(('the a an of to in for and or with on at by is are was be its it as from that this new how what why can will has have into you your ' +
  'ai 있는 없는 위한 대한 통해 이번 올해 지난 가장 모두 함께 직접 새로 따르면 밝혔다 공개했다 출시했다 공개 출시 발표 했다 한다 에서 으로 까지 부터 또는 그리고 모델을 기능을').split(' '));
const JOSA = /(으로부터|에게서|이라고|에서는|으로는|에서|에게|으로|이라|라고|까지|부터|처럼|보다|와의|과의|은|는|이|가|을|를|의|에|도|로|와|과)$/;
function words(s) {
  const out = [];
  for (let w of String(s || '').toLowerCase().replace(/[’‘']s\b/g, '').match(/[a-z]+|\d+(?:\.\d+)*|[가-힣]+(?:ai|gpt)?|챗gpt/g) || []) {
    if (/[가-힣]/.test(w) && !ALIAS[w]) { const cut = w.replace(JOSA, ''); if (cut.length >= 2) w = cut; }
    w = ALIAS[w] || w;
    if (/^[a-z]{4,}s$/.test(w)) w = w.replace(/s$/, ''); // 영어 복수형
    if (w.length < 2 && !/\d/.test(w)) continue;
    if (STOP.has(w) || /^20\d\d$/.test(w)) continue;
    // 제품명+버전("opus 5.6", "gpt 6.2")은 한 단어로도 넣어 강한 단서로 쓴다
    if (/^\d/.test(w) && /^[a-z]/.test(out[out.length - 1] || '')) out.push(out[out.length - 1] + ' ' + w);
    out.push(w);
  }
  return out;
}

// ───────── 유사도: 드문 단어가 겹칠수록 높다 (TF-IDF 코사인) ─────────
const docs = [...articles, ...past].map((a) => {
  const title = a.title_only ? a.title.replace(/\b(\d) (\d)\b/g, '$1.$2') : a.title; // 주소에서 온 "5 6" → "5.6"
  const w = {};
  for (const t of words(title)) w[t] = Math.max(w[t] || 0, 1);
  for (const t of words(a.summary.slice(0, 220))) w[t] = Math.max(w[t] || 0, 0.5);
  return { a, w, url: a.url.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') };
});
const df = {};
docs.forEach((d) => Object.keys(d.w).forEach((t) => { df[t] = (df[t] || 0) + 1; }));
docs.forEach((d) => {
  let sum = 0;
  for (const t of Object.keys(d.w)) { d.w[t] *= Math.log(1 + docs.length / df[t]); sum += d.w[t] ** 2; }
  d.len = Math.sqrt(sum) || 1;
});
function similar(x, y) {
  if (x.url === y.url) return 1;
  let dot = 0;
  for (const t of Object.keys(x.w)) if (y.w[t]) dot += x.w[t] * y.w[t];
  return dot / (x.len * y.len);
}

// ───────── 묶기: 가장 비슷한 묶음부터 차례로 합친다 ─────────
const now = docs.slice(0, articles.length);
const before = docs.slice(articles.length);
let groups = now.map((d) => [d]);
const sameIssue = (x, y) => x.url !== y.url && x.a.site === y.a.site && x.a.issue_date === y.a.issue_date;
function link(g, h) {
  let sum = 0;
  let within = true; // 비교하는 기사가 모두 같은 호인지
  for (const x of g) for (const y of h) {
    const s = similar(x, y);
    if (s === 1) return 1;
    if (!sameIssue(x, y)) within = false;
    sum += s;
  }
  const avg = sum / (g.length * h.length);
  return within && avg < SAME_ISSUE ? 0 : avg;
}
for (;;) {
  let best = [SAME, -1, -1];
  for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) {
    const s = link(groups[i], groups[j]);
    if (s >= best[0]) best = [s, i, j];
  }
  if (best[1] < 0) break;
  groups[best[1]] = [...groups[best[1]], ...groups[best[2]]];
  groups.splice(best[2], 1);
}

// ───────── 점수와 결과 ─────────
const OFFICIAL = /(^|\.)(openai\.com|anthropic\.com|claude\.com|blog\.google|deepmind\.google|antigravity\.google|google\.com|meta\.ai|fb\.com|microsoft\.com|nvidia\.com|apple\.com|amazon\.com|mistral\.ai|deepseek\.com|x\.ai|perplexity\.ai|huggingface\.co|navercorp\.com|kakaocorp\.com|samsung\.com|korea\.kr|go\.kr)$/;
const host = (u) => u.replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '');
const PREFER = ['nextworks', 'dailyaithread', 'baeksang', 'tldr', 'ailounge']; // 대표 제목을 고르는 순서
const stories = groups.map((g) => {
  const list = g.map((d) => d.a).sort((a, b) => PREFER.indexOf(a.site) - PREFER.indexOf(b.site) || a.order - b.order);
  const names = [...new Set(list.map((a) => a.site_name))];
  const urls = [...new Set(list.filter((a) => !a.title_only).map((a) => a.url))];
  const official = urls.find((u) => OFFICIAL.test(host(u))) || '';
  const order = Math.max(0, ...list.filter((a) => !a.title_only).map((a) => 1 - (a.order - 1) / a.of));
  const old = before.filter((p) => g.some((d) => similar(d, p) >= SAME_PAST)).map((p) => p.a.issue_date).sort()[0] || '';
  const main = list[0];
  return {
    date: today,
    rank: 0,
    selected: false,
    score: Math.round(SCORE.site * (names.length - 1) + SCORE.order * order + (official ? SCORE.official : 0)),
    mentions: names.length,
    sites: names.join(', '),
    title: main.title,
    summary: (list.find((a) => a.summary) || {}).summary || '',
    note: (list.find((a) => a.note && a.site === 'nextworks') || {}).note || '',
    official_url: official,
    original_urls: urls,
    already_covered: old, // 지난 호에서 이미 다룬 소식이면 그 날짜
    title_only: list.every((a) => a.title_only),
    sources: list.map((a) => ({ site: a.site_name, title: a.title, summary: a.summary, url: a.url, issue_url: a.issue_url, issue_date: a.issue_date })),
  };
});
// 이미 다룬 소식과 본문 없는 소식은 목록에는 남기되 핵심 기사로는 고르지 않는다.
const ok = (s) => !s.already_covered && !s.title_only;
stories.sort((a, b) => ok(b) - ok(a) || b.score - a.score || b.mentions - a.mentions);
stories.forEach((s, i) => { s.rank = i + 1; s.selected = i < TOP_N && ok(s); });
return stories.map((s) => ({ json: s }));
