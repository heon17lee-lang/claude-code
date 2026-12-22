// [결과 페이지 만들기] 결과를 브라우저에서 보기 좋은 한 페이지로 만든다.
const sites = $('기사 추출').all().map((i) => i.json);
const stories = $input.all().map((i) => i.json).filter((s) => s.title);
const date = sites[0].date;

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const link = (url, label, cls) => (/^https?:\/\//i.test(url) ? `<a${cls ? ` class="${cls}"` : ''} href="${esc(url)}">${esc(label)}</a>` : esc(label));
const host = (u) => String(u).replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
const DAY = 86400000;
const shift = (d, n) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10);
const weekday = (d) => new Date(Date.parse(d)).getUTCDay();
const label = (d) => `${+d.slice(5, 7)}월 ${+d.slice(8)}일 (${'일월화수목금토'[weekday(d)]})`;
const kst = new Date(Date.now() + 9 * 3600000).toISOString();
const today = kst.slice(0, 10);

const top = stories.filter((s) => s.selected);
const rest = stories.filter((s) => !s.selected && !s.already_covered && !s.title_only);
const shared = rest.filter((s) => s.mentions > 1);
const single = rest.filter((s) => s.mentions === 1);
const covered = stories.filter((s) => s.already_covered);
const titleOnly = stories.filter((s) => s.title_only && !s.already_covered);
const total = sites.reduce((n, s) => n + s.count, 0);

const chips = (s) => s.sites.split(', ').map((n) => `<span class="chip">${esc(n)}</span>`).join('');
const sources = (s) => `<ul class="src">${s.sources.map((a) => `<li><span>${esc(a.site)}</span>${link(a.url, a.title)}</li>`).join('')}</ul>`;

const topCard = (s) => {
  const main = s.official_url || s.original_urls[0] || '';
  return `<article class="top"><div class="no">${s.rank}</div><div>
<h3>${esc(s.title)}</h3>
<div class="meta">${chips(s)}<span class="score">${s.score}점</span></div>
<p>${esc(s.summary)}</p>
${s.note ? `<p class="note"><b>한계</b> ${esc(s.note)}</p>` : ''}
<div class="links">${main ? link(main, `${s.official_url ? '공식 발표' : '원문 기사'} 보기 (${host(main)})`, 'main') : ''}</div>
${s.sources.length > 1 ? `<details><summary>묶인 기사 ${s.sources.length}건</summary>${sources(s)}</details>` : ''}
</div></article>`;
};
const row = (s) => `<details class="row"><summary><b>${esc(s.title)}</b><span class="by">${esc(s.sites)}</span></summary>
<div class="body">${s.already_covered ? `<p class="note">${esc(label(s.already_covered))} 호에서 이미 다룸</p>` : ''}${s.summary ? `<p>${esc(s.summary)}</p>` : ''}${sources(s)}</div></details>`;
const section = (title, hint, list) => (list.length ? `<section><h2>${title} <small>${list.length}건</small></h2><p class="hint">${hint}</p>${list.map(row).join('')}</section>` : '');
const fold = (title, hint, list) => (list.length ? `<details class="fold"><summary>${title} <small>${list.length}건</small></summary><p class="hint">${hint}</p>${list.map(row).join('')}</details>` : '');

const prev = shift(date, weekday(date) === 1 ? -3 : -1);
const next = shift(date, weekday(date) === 5 ? 3 : 1);
const period = weekday(date) === 1 ? ' · 주말 포함 3일치' : '';

const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>AI 뉴스 후보 ${esc(label(date))}</title>
<style>
:root{--ink:#1B2238;--sub:#5B667E;--line:#DDE3EF;--blue:#2F5FE0;--navy:#0E1630;--tint:#EEF2FB}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:var(--ink);font:16px/1.65 'Malgun Gothic','맑은 고딕','Apple SD Gothic Neo','Noto Sans KR',sans-serif;word-break:keep-all;overflow-wrap:anywhere}
a{color:var(--blue)}
.wrap{max-width:920px;margin:0 auto;padding:0 24px}
header{background:var(--navy);color:#fff;padding:28px 0 24px}
header .wrap{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:16px}
h1{font-size:30px;line-height:1.2;margin:0}
header p{margin:6px 0 0;color:#C5CDE6;font-size:15px}
nav{display:flex;flex-wrap:wrap;gap:8px}
nav a{color:#fff;text-decoration:none;border:1px solid #46527A;border-radius:8px;padding:8px 14px;font-size:14px}
nav a:hover,nav a:focus-visible{background:#22305E}
.status{display:flex;flex-wrap:wrap;gap:6px 22px;padding:14px 24px;border-bottom:1px solid var(--line);font-size:14px;color:var(--sub)}
.status b{color:var(--ink)}
.status .bad{color:#C0323F}.status .bad b{color:#C0323F}
h2{font-size:20px;margin:40px 0 0}
h2 small,.fold>summary small{font-size:14px;font-weight:400;color:var(--sub);margin-left:4px}
.hint{margin:2px 0 12px;color:var(--sub);font-size:14px}
.top{display:grid;grid-template-columns:52px minmax(0,1fr);padding:22px 0;border-bottom:1px solid var(--line)}
.no{font-size:32px;font-weight:700;line-height:1.1;color:var(--blue)}
.top h3{font-size:20px;line-height:1.4;margin:0 0 8px}
.top p{margin:10px 0 0}
.meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.chip{background:var(--tint);border-radius:6px;padding:2px 9px;font-size:13px}
.score{color:var(--sub);font-size:13px;margin-left:4px}
.note{color:var(--sub);font-size:14px}
.links{margin-top:12px}
.main{font-weight:700}
.top details{margin-top:10px}
summary{cursor:pointer}
.top summary{color:var(--sub);font-size:14px}
.src{list-style:none;margin:8px 0 0;padding:0;font-size:14px}
.src li{display:grid;grid-template-columns:122px minmax(0,1fr);gap:8px;padding:4px 0}
.src span{color:var(--sub)}
.row{border-bottom:1px solid var(--line)}
.row>summary{display:flex;gap:16px;justify-content:space-between;align-items:baseline;padding:11px 0;list-style:none}
.row>summary::-webkit-details-marker{display:none}
.row>summary:hover b,.row[open]>summary b{color:var(--blue)}
.row b{font-weight:400}
.row[open]>summary b{font-weight:700}
.by{flex:none;color:var(--sub);font-size:13px;max-width:45%;text-align:right}
.body{padding:0 0 16px}
.body p{margin:0 0 8px}
.fold{margin-top:28px;border-top:1px solid var(--line);padding-top:16px}
.fold>summary{font-weight:700}
footer{margin:44px 0 48px;color:var(--sub);font-size:13px}
@media(max-width:600px){.wrap{padding:0 16px}.status{padding:14px 16px}.top{grid-template-columns:36px minmax(0,1fr)}.no{font-size:24px}.row>summary{display:block}.by{display:block;max-width:none;text-align:left}.src li{display:block}.src span{display:block}}
</style></head><body>
<header><div class="wrap"><div><h1>AI 뉴스 후보 · ${esc(label(date))}</h1>
<p>기사 ${total}건을 소식 ${stories.length}개로 정리${period} · ${kst.slice(5, 10).replace('-', '/')} ${kst.slice(11, 16)}에 모음</p></div>
<nav><a href="?date=${prev}">← ${esc(label(prev))}</a>${next < today ? `<a href="?date=${next}">${esc(label(next))} →</a>` : ''}${date < today ? '<a href="?">최신 결과</a>' : '<a href="?refresh=1">지금 다시 모으기</a>'}</nav></div></header>
<div class="wrap status">${sites.map((s) => `<span${s.alert ? ' class="bad"' : ''}>${esc(s.name)} <b>${s.status === '정상' ? s.count + '건' : esc(s.status)}</b>${s.alert ? ' ' + esc(s.message) : ''}</span>`).join('')}</div>
<main class="wrap">
<section><h2>핵심 ${top.length}건</h2><p class="hint">여러 사이트가 함께 다룬 소식, 위쪽에 실린 소식, 공식 발표가 있는 소식을 우선해 고른 초안입니다.</p>
${top.map(topCard).join('') || '<p>고를 수 있는 소식이 없습니다.</p>'}</section>
${section('2곳 이상이 다룬 다른 소식', '핵심 기사 교체 후보입니다. 제목을 누르면 요약과 원문 링크가 펼쳐집니다.', shared)}
${section('한 곳에서만 다룬 소식', '제목을 누르면 요약과 원문 링크가 펼쳐집니다.', single)}
${fold('최근에 이미 다룬 소식', '최근 5일 안에 국내 사이트가 다룬 소식이라 핵심 기사에서 뺐습니다.', covered)}
${fold('AI Lounge에만 있는 제목', '본문을 받을 수 없어 핵심 기사에서 뺐습니다.', titleOnly)}
<footer>요약은 각 사이트가 작성한 글입니다. 발행할 때는 원문을 확인하고 다시 써 주세요.</footer>
</main></body></html>`;

// 자동 실행이나 "지금 다시 모으기" 결과를 저장해 두고, 결과 페이지 주소를 열면 바로 보여준다. 0건이면 이전 저장본을 지키려고 저장하지 않는다.
if (date === today && stories.length) $getWorkflowStaticData('global').page = { at: Date.now(), html };

return [{
  json: { date, html },
  binary: { data: { data: Buffer.from(html, 'utf8').toString('base64'), mimeType: 'text/html', fileExtension: 'html', fileName: `ai-news-${date}.html` } },
}];
