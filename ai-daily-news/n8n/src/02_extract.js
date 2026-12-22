// [기사 추출] 받아온 페이지에서 기사를 뽑아 사이트당 1줄로 정리한다.
// 결과: 사이트별 상태(정상/미발행/차단/오류/구조 변경 의심), 건수, 기사 목록(articles)
const PAST_DAYS = 5; // 이미 다룬 소식인지 비교할 지난 호의 범위(일)

const targets = $('수집 대상').all().map((i) => i.json);
const pages = $input.all().map((i) => i.json);
if (targets.length !== pages.length) {
  throw new Error(`요청 ${targets.length}건인데 응답이 ${pages.length}건입니다.`);
}

// ───────── 공통 도구 ─────────
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) =>
  String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, c) => {
    if (c[0] === '#') {
      const n = /^#x/i.test(c) ? parseInt(c.slice(2), 16) : parseInt(c.slice(1), 10);
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return NAMED[c.toLowerCase()] || m;
  });
const text = (h) => decode(String(h || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const first = (s, re) => { const m = re.exec(s || ''); return m ? m[1] : ''; };
const all = (s, re) => [...String(s || '').matchAll(re)];
const TRACK = /^(utm_\w+|ref|ref_src|fbclid|gclid|mc_cid|mc_eid|st|reflink|sp)$/i;

// 추적용 꼬리표를 뗀 원문 주소
function cleanUrl(raw) {
  let u = String(raw || '').trim();
  for (let i = 0; i < 2; i++) u = decode(u); // &amp;amp; 처럼 두 번 바뀐 주소 대응
  u = u.replace(/#.*$/, '');
  const [path, query] = u.split('?');
  const kept = (query || '').split('&').filter((p) => p && !TRACK.test(p.split('=')[0]));
  return path + (kept.length ? '?' + kept.join('&') : '');
}
const rssItems = (xml) => all(xml, /<item>([\s\S]*?)<\/item>/g).map((m) => m[1]);
const cdata = (s) => (/^\s*<!\[CDATA\[/.test(s) ? s.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '') : decode(s));
const issueDate = (item) => first(first(item, /<link>([\s\S]*?)<\/link>/), /(\d{4}-\d{2}-\d{2})/);
// 제목 태그(h3) 기준으로 나누고, 바로 앞의 분류(h2)를 붙인다.
function byHeading(html) {
  const out = [];
  let category = '';
  for (const part of html.split(/(?=<h[23][^>]*>)/)) {
    if (/^<h2/.test(part)) category = text(first(part, /<h2[^>]*>([\s\S]*?)<\/h2>/));
    else if (/^<h3/.test(part)) out.push({ category, head: first(part, /<h3[^>]*>([\s\S]*?)<\/h3>/), body: part.replace(/<h3[\s\S]*?<\/h3>/, '') });
  }
  return out;
}

// ───────── 사이트별 추출 함수 ─────────
// 각 함수는 호(issue) 목록을 돌려준다: [{ date, url, articles: [{ title, url, summary, note, category }] }]
const PARSERS = {
  nextworks: (body) => rssItems(body).map((it) => ({
    date: issueDate(it),
    url: first(it, /<link>([\s\S]*?)<\/link>/),
    articles: byHeading(cdata(first(it, /<description>([\s\S]*?)<\/description>/))).map((a) => {
      const paras = all(a.body, /<p>([\s\S]*?)<\/p>/g).map((m) => m[1]);
      const src = paras.find((p) => /^\s*출처/.test(p)) || '';
      return {
        title: text(a.head),
        url: cleanUrl(first(src, /href="([^"]+)"/)),
        summary: text(paras.find((p) => !/^\s*(출처|<strong>)/.test(p))),
        note: text(paras.find((p) => /^\s*<strong>한계/.test(p))).replace(/^한계\.?\s*/, ''),
        category: a.category,
      };
    }),
  })),

  baeksang: (body) => rssItems(body).map((it) => ({
    date: issueDate(it),
    url: first(it, /<link>([\s\S]*?)<\/link>/),
    articles: byHeading(cdata(first(it, /<content:encoded>([\s\S]*?)<\/content:encoded>/))).map((a) => {
      const paras = all(a.body, /<p>([\s\S]*?)<\/p>/g).map((m) => m[1]);
      return {
        title: text(a.head),
        url: cleanUrl(first(a.head, /href="([^"]+)"/)),
        summary: text(paras.find((p) => !/^\s*<(strong|em|small)>/.test(p))),
        note: text(paras.find((p) => /^\s*<strong>얻는 것/.test(p))).replace(/^얻는 것:?\s*/, ''),
        category: a.category,
      };
    }),
  })),

  dailyaithread: (body) => rssItems(body).map((it) => ({
    date: issueDate(it),
    url: first(it, /<link>([\s\S]*?)<\/link>/),
    articles: all(cdata(first(it, /<description>([\s\S]*?)<\/description>/)), /<li>([\s\S]*?)<\/li>/g).map((m) => ({
      title: text(first(m[1], /<a [^>]*>([\s\S]*?)<\/a>/)),
      url: cleanUrl(first(m[1], /href="([^"]+)"/)),
      summary: text(first(m[1], /<br\s*\/?>([\s\S]*)$/)),
      note: '',
      category: '',
    })),
  })),

  tldr: (body, t) => {
    let category = '';
    const articles = [];
    for (const m of all(body, /<header>([\s\S]*?)<\/header>|<article[^>]*>([\s\S]*?)<\/article>/g)) {
      if (m[1] !== undefined) { category = text(first(m[1], /<h3[^>]*>([\s\S]*?)<\/h3>/)); continue; }
      const title = text(first(m[2], /<h3[^>]*>([\s\S]*?)<\/h3>/));
      if (!title || /\(Sponsor\)/i.test(title)) continue; // 광고 제외
      articles.push({
        title: title.replace(/\s*\((\d+ minute read|GitHub Repo|Website|Tool|Video|Thread)\)\s*$/i, ''),
        url: cleanUrl(first(m[2], /href="([^"]+)"/)),
        summary: text(first(m[2], /<div class="newsletter-html">([\s\S]*)<\/div>/)),
        note: '',
        category,
      });
    }
    return [{ date: t.today && t.dates.find((d) => Date.parse(d) - 86400000 === Date.parse(t.issue)), url: t.url, articles }];
  },

  // 본문이 없으므로 제목만. 여러 곳에서 다룬 소식인지 판단하는 데만 쓴다.
  ailounge: (body, t) => {
    const articles = all(body, /<url>([\s\S]*?)<\/url>/g)
      .map((m) => ({ loc: first(m[1], /<loc>([^<]*)<\/loc>/), at: first(m[1], /<lastmod>([^<]*)<\/lastmod>/) }))
      .filter((u) => /\/news\/[^/]+$/.test(u.loc));
    const pick = articles.filter((u) => u.at >= t.from && u.at < t.to).sort((a, b) => (a.at < b.at ? 1 : -1));
    if (!articles.length) return [];
    return [{
      date: pick.length ? t.today : '',
      url: 'https://ai.lounge.ai/news',
      articles: pick.map((u) => ({ title: u.loc.split('/').pop().replace(/-/g, ' '), url: u.loc, summary: '', note: '', category: '', title_only: true })),
    }];
  },
};

// ───────── 응답 상태 확인 ─────────
function problem(p) {
  if (p.error) return ['오류', String(p.error.message || p.error.description || p.error).slice(0, 200)];
  const code = Number(p.statusCode);
  if (/Security Checkpoint|Just a moment\.\.\./.test(String(p.data || '').slice(0, 5000))) return ['차단', `자동 접속 차단 화면 (HTTP ${code})`];
  if (code >= 400) return [code === 403 || code === 429 ? '차단' : '오류', `HTTP ${code}`];
  return null;
}

const { today, dates } = targets[0];
const pastFrom = new Date(Date.parse(dates[dates.length - 1]) - PAST_DAYS * 86400000).toISOString().slice(0, 10);
const out = [];
for (const site of [...new Set(targets.map((t) => t.site))]) {
  const row = { site, name: '', region: '', status: '정상', alert: false, count: 0, message: '', articles: [], past: [] };
  let issuesSeen = 0;
  let latest = '';
  const bad = [];
  const empty = [];
  targets.forEach((t, i) => {
    if (t.site !== site) return;
    row.name = t.name;
    row.region = t.region;
    const p = pages[i];
    const err = problem(p);
    if (err) { bad.push(err); return; }
    if (Number(p.statusCode) >= 300) return; // TLDR 은 발행하지 않은 날 다른 페이지로 넘긴다
    for (const issue of PARSERS[site](String(p.data || ''), t)) {
      issuesSeen++;
      if (issue.date > latest && issue.date <= today) latest = issue.date;
      const list = issue.articles.filter((a) => a.title && a.url);
      const inRange = dates.includes(issue.date);
      if (inRange && !list.length) empty.push(issue.url);
      const target = inRange ? row.articles : issue.date >= pastFrom && issue.date < dates[dates.length - 1] ? row.past : null;
      if (target) list.forEach((a, k) => target.push({ ...a, site, site_name: t.name, issue_date: issue.date, issue_url: issue.url, order: k + 1, of: list.length }));
    }
  });
  row.count = row.articles.length;
  if (bad.length) [row.status, row.message] = bad[0];
  else if (empty.length) { row.status = '구조 변경 의심'; row.message = '페이지는 받았지만 기사를 찾지 못함: ' + empty.join(', '); }
  else if (!row.count) {
    // 피드 형식은 멀쩡한데 해당 날짜 호가 없으면 미발행. 피드에서 아무 호도 못 찾으면 구조가 바뀐 것.
    const ok = site === 'tldr' || issuesSeen > 0;
    row.status = ok ? '미발행' : '구조 변경 의심';
    row.message = ok ? (latest ? `최근 발행 ${latest}` : '해당 날짜에 발행된 호 없음') : '발행 목록을 찾지 못함';
  }
  row.alert = !['정상', '미발행'].includes(row.status);
  out.push({ json: { date: today, ...row } });
}
return out;
