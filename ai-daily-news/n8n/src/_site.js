// ── 카드뉴스 사이트 ── 홈, 메일 본문, 카드 뷰어, 지난 브리프 네 화면을 HTML 파일 1개에 담는다. 구독자가 보는 것이라 비용이나 프롬프트는 넣지 않는다
// 화면은 주소 끝의 #으로 바뀐다: #home, #mail, #card-03, #archive. 파일 스스로는 인터넷으로 아무것도 주고받지 않는다(CSP 로 막음)
//   cards  : [표지, 뉴스...] { page, src(카드 이미지), thumb, file_name, title, highlight, accent, category, info_type, info, body, note, uses, source, link }
//   issues : 지난 브리프 목록에 넣을 호 { date, thumb, stories: [{ title, body, link }] }
const jpg = (data) => `data:image/jpeg;base64,${data}`;
const web = (url) => (/^https?:\/\//i.test(url || '') ? url : '');
const hash = (page) => `#card-${String(page).padStart(2, '0')}`;
const lit = (title, highlight, color) => esc(title).replace(esc(highlight || '') || /$^/, (m) => `<span style="color:${color}">${m}</span>`);

// 메일 본문. 사내 웹메일에서도 모양이 유지되도록 표와 인라인 스타일만 쓴다. base 는 카드 뷰어의 주소(사이트 안에서는 비워 둔다)
function mailBody({ date, cards, hero }, base = '') {
  const [, top, ...rest] = cards, BLUE = '#2F5FE0', NAVY = '#0E1630', FAINT = '#667089', TINT = '#EEF2FB';
  const link = (to, text, color, more = '') => `<a href="${esc(to)}"${base || web(to) ? ' target="_blank" rel="noopener"' : ''} style="color:${color};text-decoration:none;font-weight:bold;${more}">${text}</a>`;
  const table = (inner, more = 'width="100%"') => `<table role="presentation" ${more} cellpadding="0" cellspacing="0" border="0">${inner}</table>`;
  const arrow = top.info_type !== '수치', gap = arrow ? 28 : 8, cell = Math.floor((688 - gap * (top.info.length - 1)) / (top.info.length || 1));
  const facts = top.info.map((x, k) => `${k ? `<td width="${gap}" align="center" style="font-size:22px;color:${BLUE};">${arrow ? '›' : ''}</td>` : ''}<td width="${cell}" align="center" style="background:${TINT};padding:14px 8px;border-radius:8px;"><div style="font-size:${arrow ? 21 : 28}px;line-height:1.35;font-weight:bold;color:${NAVY};">${esc(x.value)}</div><div style="font-size:13px;color:#5B667E;padding-top:2px;">${esc(x.label)}</div></td>`).join('');
  const uses = top.uses.length ? `<td width="28"></td><td width="220" valign="top" style="background:#F4F1FF;padding:16px 18px;border-radius:8px;font-size:14px;line-height:1.7;"><b style="color:#6B48E5;">업무 활용</b><br>${top.uses.map((u) => `· ${esc(u)}`).join('<br>')}</td>` : '';
  const more = rest.map((c, k) => { const line = k < rest.length - 1 ? `border-bottom:1px solid ${TINT};` : ''; return `<tr><td width="36" style="color:${BLUE};font-weight:bold;padding:12px 0;${line}">${String(k + 2).padStart(2, '0')}</td><td style="padding:12px 0;${line}">${link(base + hash(c.page), esc(c.title), NAVY, 'font-size:16px;')}</td><td align="right" style="padding:12px 0 12px 12px;${line}font-size:12px;color:${FAINT};white-space:nowrap;">${esc(c.category)}</td></tr>`; }).join('');
  return table(`
<tr><td style="background:${NAVY};padding:28px 36px 24px;">${table(`<tr><td style="font-size:22px;font-weight:bold;letter-spacing:2px;color:#FFFFFF;">DAILY AI BRIEF</td><td align="right" style="font-size:14px;color:#B9C3D9;">${esc(label(date))}</td></tr>`)}<div style="font-size:15px;color:#C9D3EA;padding-top:12px;">오늘의 핵심 AI 뉴스 <b style="color:#FFFFFF;">${cards.length - 1}건</b></div></td></tr>
<tr><td style="padding:30px 36px 0;">${table(`<tr><td style="background:${BLUE};color:#FFFFFF;font-size:12px;font-weight:bold;padding:5px 12px;border-radius:12px;">TOP STORY · ${esc(top.category)}</td></tr>`, '')}<div style="font-size:26px;font-weight:bold;line-height:1.4;padding:12px 0 16px;color:${NAVY};">${lit(top.title, top.highlight, BLUE)}</div>${hero ? link(base + hash(top.page), `<img src="${hero}" width="688" alt="${esc(top.title)} 그림 (AI 생성)" style="display:block;width:100%;max-width:688px;height:auto;border:0;border-radius:12px;">`, BLUE) : ''}</td></tr>
${facts ? `<tr><td style="padding:16px 36px 0;">${table(`<tr>${facts}</tr>`)}</td></tr>` : ''}
<tr><td style="padding:18px 36px 0;">${table(`<tr><td valign="top" style="font-size:15px;line-height:1.75;">${esc(top.body)}<div style="font-size:13px;color:${FAINT};padding-top:8px;">※ ${esc(top.note)}</div></td>${uses}</tr>`)}</td></tr>
<tr><td style="padding:16px 36px 26px;font-size:14px;color:${FAINT};">${link(base + hash(top.page), '카드로 자세히 보기 →', BLUE)}${web(top.link) ? `&nbsp;&nbsp;&nbsp;${link(top.link, '원문 →', BLUE)}` : ''}&nbsp;&nbsp;&nbsp;출처: ${esc(top.source)}</td></tr>
<tr><td style="padding:0 36px 8px;"><div style="font-size:13px;font-weight:bold;color:${BLUE};letter-spacing:1px;border-top:1px solid #E1E6F0;padding:22px 0 4px;">MORE NEWS</div>${table(more)}</td></tr>
<tr><td align="center" style="padding:22px 36px 32px;">${table(`<tr><td align="center" style="background:${NAVY};border-radius:8px;">${link(`${base}${hash(1)}`, `오늘의 카드뉴스 ${cards.length}장 넘겨보기`, '#FFFFFF', 'display:inline-block;padding:14px 32px;font-size:15px;')}</td></tr>`, '')}<div style="font-size:14px;padding-top:14px;">${link(`${base}#archive`, '지난 브리프 모아보기 →', '#5B667E')}</div></td></tr>
<tr><td style="background:#F4F6FA;padding:20px 36px;font-size:12px;line-height:1.7;color:${FAINT};">국내외 AI 큐레이션 사이트를 바탕으로 AI가 요약하고 담당자가 확인해 보내는 메일입니다. 자세한 내용과 수치는 원문을 확인해 주세요.<br>카드뉴스 이미지는 AI로 만들었습니다. 받고 싶지 않으면 이 메일에 회신해 주세요.</td></tr>`,
  `width="760" style="width:100%;max-width:760px;background:#FFFFFF;font-family:'Malgun Gothic','맑은 고딕','Apple SD Gothic Neo',Arial,sans-serif;color:#1B2238;"`);
}

function sitePage({ date, cards, hero, issues }) {
  const [cover, ...news] = cards, total = cards.length, two = (n) => String(n).padStart(2, '0');
  const day = `${+date.slice(5, 7)}월 ${+date.slice(8)}일 ${'일월화수목금토'[new Date(Date.parse(date)).getUTCDay()]}요일`;
  const css = `:root{--bg:#0A1022;--panel:#121A35;--line:#222D50;--ink:#E9EDF8;--sub:#A3AFCB;--link:#8FB0FF;--blue:#3B6CF6}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;min-height:100vh;background:var(--bg);color:var(--ink);font:16px/1.65 Pretendard,'Malgun Gothic','맑은 고딕','Apple SD Gothic Neo','Noto Sans KR',sans-serif;word-break:keep-all;overflow-wrap:anywhere}
a{color:inherit;text-decoration:none}
:focus-visible{outline:3px solid var(--link);outline-offset:3px;border-radius:6px}
img{display:block}
.bar{display:flex;align-items:center;justify-content:space-between;gap:4px 24px;padding:0 32px;min-height:56px;border-bottom:1px solid var(--line)}
.brand{font-weight:700;letter-spacing:2px;white-space:nowrap}
.brand small{margin-left:14px;color:var(--sub);font-size:14px;font-weight:400;letter-spacing:0}
.bar nav{display:flex;gap:24px}
.bar nav a{color:var(--sub);font-size:15px;line-height:56px;border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
.bar nav a:hover,.bar nav a[aria-current]{color:#fff}
.bar nav a[aria-current]{border-color:var(--blue)}
.warn{margin:0;padding:12px 32px;background:#4A1D2B;color:#FFD9DF;font-size:14px}
.home{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:56px;align-items:center;max-width:1200px;min-height:calc(100vh - 57px);margin:0 auto;padding:40px 32px}
.home .cover img{width:100%;height:auto;border-radius:12px;box-shadow:0 0 0 1px var(--line)}
.home h1{margin:0;font-size:40px;line-height:1.25;letter-spacing:-.5px}
.home h1+p{margin:6px 0 20px;color:var(--sub)}
.home ol{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.home li a{display:grid;grid-template-columns:40px minmax(0,1fr);padding:15px 0;border-bottom:1px solid var(--line)}
.home li b{font-size:19px;line-height:1.45}
.home li i{font-style:normal;font-weight:700;color:var(--sub);line-height:1.75}
.home li a:hover{background:var(--panel)}
.go{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.go a{padding:12px 20px;border-radius:8px;border:1px solid #3A4775;font-weight:700;font-size:15px}
.go a:hover{background:var(--panel)}
.go a:first-child{background:var(--blue);border-color:var(--blue)}
.go a:first-child:hover{background:#2857DC}
.mail{padding:28px 12px 48px;background:#E9EDF5;min-height:calc(100vh - 57px)}
.mail>table{margin:0 auto}
.stage{display:flex;align-items:center;justify-content:center;gap:28px;padding:22px 32px 0}
.arrow{flex:none;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;background:#1B2546;font-size:28px;line-height:1}
.arrow:hover{background:var(--blue)}
.arrow.off{visibility:hidden}
.slide{padding:0;border:0;background:none;cursor:zoom-in}
.slide img{width:max(340px,min(1024px,100vh - 296px,100vw - 232px));height:auto;border-radius:10px}
.about{padding:14px 32px 0;text-align:center}
.about p{margin:0;color:var(--sub);font-size:14px}
.about h2{margin:2px 0 6px;font-size:20px;line-height:1.4}
.about .links a{display:inline-block;margin:0 10px;color:var(--link);font-size:15px}
.about .links a:hover{text-decoration:underline}
.strip{display:flex;justify-content:center;gap:10px;padding:16px 32px 28px}
.strip a{border:2px solid transparent;border-radius:8px;opacity:.5}
.strip a:hover,.strip a[aria-current]{opacity:1}
.strip a[aria-current]{border-color:var(--blue)}
.strip img{width:76px;height:76px;border-radius:5px}
.past{max-width:960px;margin:0 auto;padding:36px 32px 64px}
.past h1{margin:0 0 8px;font-size:28px;line-height:1.3}
.issue{display:grid;grid-template-columns:200px minmax(0,1fr);gap:28px;padding:28px 0;border-bottom:1px solid var(--line)}
.issue>img,.issue>a img{width:100%;height:auto;border-radius:8px}
.issue h2{margin:0 0 6px;font-size:19px}
.issue h2 small{margin-left:8px;color:var(--link);font-size:14px;font-weight:400}
.issue ol{margin:0;padding:0;list-style:none}
.issue li a.t,.issue summary{display:block;padding:6px 0;cursor:pointer}
.issue li a.t:hover,.issue summary:hover,.issue [open] summary{color:var(--link)}
.issue details p{margin:0 0 8px;color:var(--sub);font-size:15px}
.issue details a{color:var(--link)}
.note{color:var(--sub);font-size:14px;margin:0}
dialog{width:100vw;height:100vh;max-width:none;max-height:none;margin:0;border:0;padding:0;background:rgba(5,8,18,.94);overflow:auto;cursor:zoom-out}
dialog img{width:min(100%,1440px);height:auto;margin:0 auto}
@media(max-width:860px){
.home{grid-template-columns:1fr;gap:28px;min-height:0;padding:20px 20px 40px}
.home h1{font-size:30px}
}
@media(max-width:700px){
.bar{flex-wrap:wrap;padding:10px 20px 0}
.brand{width:100%;display:flex;justify-content:space-between;align-items:baseline}
.bar nav a{line-height:42px}
.stage{flex-wrap:wrap;justify-content:space-between;gap:12px;padding:16px 16px 0}
.slides{order:-1;flex:0 0 100%}
.slide{width:100%}.slide img{width:100%}
.arrow{width:48px;height:48px}
.about{margin-top:-46px;padding:0 72px}
.about h2{margin-top:6px;font-size:18px}
.about .links a{margin:4px 8px}
.strip{gap:6px;padding:16px 16px 28px}
.strip a{flex:1;max-width:76px}.strip img{width:100%;height:auto}
.mail{padding:0;overflow-x:auto}
.mail>table{min-width:640px}
.past{padding:24px 20px 48px}
.issue{grid-template-columns:96px minmax(0,1fr);gap:16px}
}`;
  const slides = cards.map((c) => `<button class="slide" type="button" data-page="${c.page}" aria-label="${c.page}번 카드 크게 보기" hidden><img src="${c.src}" alt="${esc(`${c.title}. ${c.body || ''}`)}"></button>`).join('');
  const about = cards.map((c) => `<div data-page="${c.page}" hidden><p>${two(c.page)} / ${two(total)}${c.category ? ` · ${esc(c.category)}` : ''}</p><h2>${esc(c.title)}</h2><div class="links">${web(c.link) ? `<a href="${esc(c.link)}" target="_blank" rel="noopener noreferrer">원문 보기 ↗</a>` : ''}<a href="#" download="${esc(c.file_name)}" data-save="${c.page}">이미지 저장</a></div></div>`).join('');
  const issue = (d) => (d.date === date
    ? `<section class="issue"><a href="${hash(1)}"><img src="${d.thumb}" alt="${esc(label(date))} 표지"></a><div><h2><a href="${hash(1)}">${esc(label(date))}<small>카드 ${total}장 보기</small></a></h2><ol>${news.map((c) => `<li><a class="t" href="${hash(c.page)}">${c.page - 1}. ${esc(c.title)}</a></li>`).join('')}</ol></div></section>`
    : `<section class="issue"><img src="${d.thumb}" alt="${esc(label(d.date))} 표지"><div><h2>${esc(label(d.date))}</h2><ol>${d.stories.map((s, k) => `<li><details><summary>${k + 1}. ${esc(s.title)}</summary><p>${esc(s.body)}${web(s.link) ? ` <a href="${esc(s.link)}" target="_blank" rel="noopener noreferrer">원문 보기 ↗</a>` : ''}</p></details></li>`).join('')}</ol></div></section>`);
  const past = issues.some((d) => d.date !== date);
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<title>DAILY AI BRIEF · ${esc(label(date))}</title>
<style>${css}</style></head><body>
<header class="bar"><a class="brand" href="#home">DAILY AI BRIEF<small>${esc(label(date))}</small></a><nav><a href="${hash(1)}" data-to="cards">카드뉴스</a><a href="#mail" data-to="mail">메일 본문</a><a href="#archive" data-to="archive">지난 브리프</a></nav></header>
<!--notice--><main>
<section data-screen="home"><div class="home"><a class="cover" href="${hash(1)}"><img src="${cover.src}" alt="${esc(cover.title)} 표지"></a>
<div><h1>${day}</h1><p>오늘의 핵심 AI 뉴스 ${news.length}건</p>
<ol>${news.map((c) => `<li><a href="${hash(c.page)}"><i>${c.page - 1}</i><b>${lit(c.title, c.highlight, c.accent)}</b></a></li>`).join('')}</ol>
<div class="go"><a href="${hash(1)}">카드 ${total}장 넘겨보기</a><a href="#mail">메일 본문</a><a href="#archive">지난 브리프</a></div></div></div></section>
<section data-screen="mail" hidden><div class="mail">${mailBody({ date, cards, hero })}</div></section>
<section data-screen="cards" hidden><div class="stage"><a class="arrow" id="prev" href="#" aria-label="이전 카드">‹</a><div class="slides">${slides}</div><a class="arrow" id="next" href="#" aria-label="다음 카드">›</a></div>
<div class="about">${about}</div><div class="strip">${cards.map((c) => `<a href="${hash(c.page)}" data-page="${c.page}" aria-label="${c.page}번 카드. ${esc(c.title)}"><img src="${c.thumb}" alt=""></a>`).join('')}</div></section>
<section data-screen="archive" hidden><div class="past"><h1>지난 브리프</h1><p class="note">${past ? '지난 날짜는 제목을 누르면 요약과 원문 링크가 펼쳐집니다.' : '발행한 날짜가 여기에 차례로 쌓입니다.'}</p>${issues.map(issue).join('')}</div></section>
</main><dialog aria-label="카드 크게 보기"><img alt=""></dialog>
<script>
(function () {
  var N = ${total}, $ = function (q) { return document.querySelector(q); }, all = function (q) { return [].slice.call(document.querySelectorAll(q)); };
  var zoom = $('dialog'), from = null, pad = function (n) { return '#card-' + (n < 10 ? '0' : '') + n; };
  function card() { var m = /^#card-(\\d+)$/.exec(location.hash); return m && +m[1] > 0 && +m[1] <= N ? +m[1] : 0; }
  function mark(a, on) { if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  function show() {
    var n = card(), name = n ? 'cards' : location.hash.slice(1);
    if (!all('[data-screen]').some(function (s) { return s.dataset.screen === name; }) || (name === 'cards' && !n)) name = 'home';
    var moved = $('main').dataset.now !== name; $('main').dataset.now = name;
    all('[data-screen]').forEach(function (s) { s.hidden = s.dataset.screen !== name; });
    all('.bar nav a').forEach(function (a) { mark(a, a.dataset.to === name); });
    if (n) {
      all('.slide,.about>div').forEach(function (x) { x.hidden = +x.dataset.page !== n; });
      all('.strip a').forEach(function (a) { mark(a, +a.dataset.page === n); });
      $('#prev').href = pad(Math.max(1, n - 1)); $('#prev').classList.toggle('off', n === 1);
      $('#next').href = pad(Math.min(N, n + 1)); $('#next').classList.toggle('off', n === N);
    }
    if (moved) window.scrollTo(0, 0);
  }
  // 카드끼리 넘길 때는 방문 기록을 쌓지 않아, 뒤로 가기를 한 번 누르면 카드를 열기 전 화면으로 돌아간다
  function turn(n) { if (n >= 1 && n <= N) { location.replace(pad(n)); } }
  document.addEventListener('click', function (e) {
    if (e.target.closest('dialog')) return zoom.close();
    var a = e.target.closest('.arrow,.strip a'); if (a) { e.preventDefault(); return turn(+a.hash.slice(6)); }
    var s = e.target.closest('.slide'); if (s) { zoom.firstChild.src = s.firstChild.src; zoom.firstChild.alt = s.firstChild.alt; zoom.showModal(); }
  });
  all('[data-save]').forEach(function (a) { a.href = $('.slide[data-page="' + a.dataset.save + '"] img').src; });
  document.addEventListener('keydown', function (e) {
    var n = card(); if (!n || zoom.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') turn(n - 1); if (e.key === 'ArrowRight') turn(n + 1);
  });
  var stage = $('.stage');
  stage.addEventListener('touchstart', function (e) { from = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (!from) return; var x = e.changedTouches[0].clientX - from.clientX, y = e.changedTouches[0].clientY - from.clientY; from = null;
    if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) turn(card() + (x < 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener('hashchange', show); show();
})();
</script></body></html>`;
}
