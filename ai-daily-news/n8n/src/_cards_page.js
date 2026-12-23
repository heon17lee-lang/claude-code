// ── 담당자용 페이지 (결과 페이지 주소 뒤에 ?view=check) ── 확인할 곳, 표현 방식, 비용, 그림 프롬프트. picture(c) 가 이미지 주소를 주면 작은 카드도 함께 보여준다
function cardsPage(date, cards, { info, hint, picture = () => '' }) {
  const css = `.card{padding:32px 0;border-bottom:1px solid var(--line)}
.done{display:grid;grid-template-columns:240px minmax(0,1fr);gap:28px}
.card img{display:block;width:100%;height:auto;border-radius:8px}
.card h2{margin:0;line-height:1.4}
.card h2 span{color:var(--blue);margin-right:8px}
.card p{margin:10px 0 0}
.facts{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:10px;font-size:14px;color:var(--sub)}
.facts b{color:var(--ink)}
.foot{color:var(--sub);font-size:14px}
.back{margin:14px 0 0;padding:14px 18px;border-radius:8px;background:var(--tint);font-size:15px}
.back dt{font-weight:700}
.back dd{margin:0 0 8px}
.back dd:last-child{margin:0}
details{margin-top:14px}
summary{cursor:pointer;color:var(--sub);font-size:14px}
textarea{display:block;width:100%;height:220px;margin:10px 0;padding:12px 14px;border:1px solid var(--line);border-radius:8px;background:var(--tint);color:var(--ink);font-family:inherit;font-size:14px;line-height:1.6;resize:vertical}
.do{display:inline-block;border:0;border-radius:8px;background:var(--blue);color:#fff;text-decoration:none;font-family:inherit;font-size:14px;font-weight:700;line-height:1;padding:12px 16px;cursor:pointer}
.do:hover,.do:focus-visible{background:#1F47B5}
.top{margin:24px 0 0}
@media(max-width:600px){.done{grid-template-columns:1fr;gap:16px}}
`;
  const section = (c) => {
    const src = picture(c), text = c.card;
    return `<section class="card${src ? ' done' : ''}">${src ? `<div><img src="${src}" alt="${c.page}번 카드. ${esc(c.title)}"></div>` : ''}
<div><h2><span>${c.page}</span>${esc(c.title)}</h2>${c.why ? `<p class="warn"><b>AI 그림 없음</b> ${esc(c.why)}. 기본 그림을 넣었습니다.</p>` : ''}${c.skipped ? '<p class="foot">이미지 설정의 그림그릴카드에 없어, AI 그림 대신 기본 그림을 넣었습니다.</p>' : ''}${c.check ? `<p class="warn"><b>확인 필요</b> ${esc(c.check)}</p>` : ''}
${text ? `<div class="facts">${text.info.map((x) => `<span><b>${esc(x.value)}</b> ${esc(x.label)}</span>`).join('')}</div><p>${esc(text.body)}</p><p class="foot">※ ${esc(text.footnote)}</p>` : ''}
${c.detail ? `<dl class="back">${[['무슨 일인가요', c.detail.what], ['왜 눈여겨볼까요', c.detail.why], ['업무에 참고할 점', c.detail.tip], ...c.detail.terms.map((t) => [t.term, t.meaning])].filter((x) => x[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
${/^https?:/.test(c.link || '') ? `<p><a href="${esc(c.link)}" target="_blank" rel="noopener">원문 보기</a></p>` : ''}${c.cost ? `<p class="foot">${c.look ? `표현 방식 ${esc(c.look)} · ` : ''}그림 비용 약 $${c.cost.toFixed(3)}</p>` : ''}
${c.prompt ? `<details><summary>그림 프롬프트</summary><textarea id="p${c.page}" readonly aria-label="${c.page}번 그림 프롬프트">${esc(c.prompt)}</textarea><button class="do" type="button" data-for="p${c.page}">프롬프트 복사</button></details>` : ''}</div></section>`;
  };
  return shell(`카드 확인 ${label(date)}`, css, `
<header><div class="wrap"><div><h1>카드 확인 · ${esc(label(date))}</h1><p>${esc(info)}</p></div><nav><a href="?">뉴스 결과</a><a href="?view=cards">카드뉴스</a></nav></div></header>
<main class="wrap"><!--notice--><p class="top">${esc(hint)}</p>
${cards.map(section).join('\n')}
<footer>카드 문구와 그림은 AI가 만들었습니다.</footer></main>
<script>
if (!/^http/.test(location.protocol)) document.querySelector('nav').remove(); // 파일로 내려받아 열면 다른 페이지로 갈 수 없다
document.addEventListener('click', function (e) {
  var b = e.target.closest('button[data-for]'); if (!b) return;
  var t = document.getElementById(b.dataset.for); t.focus(); t.select();
  b.textContent = document.execCommand('copy') ? '복사됨' : '직접 복사해 주세요';
  setTimeout(function () { b.textContent = '프롬프트 복사'; }, 2000);
});
</script>`);
}
