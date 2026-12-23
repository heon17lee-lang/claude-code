// ── 카드뉴스 페이지 (결과 페이지 주소 뒤에 ?view=cards) ── picture(c) 가 이미지 주소를 주면 카드 이미지를, 없으면 문구만 보여준다
function cardsPage(date, cards, { info, hint, picture = () => '' }) {
  const css = `.card{padding:32px 0;border-bottom:1px solid var(--line)}
.done{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:32px}
.wide{max-width:1180px}
.card img{display:block;width:100%;height:auto;border-radius:10px;cursor:zoom-in}
.card h2{margin:0;line-height:1.4}
.card h2 span{color:var(--blue);margin-right:8px}
.card p{margin:10px 0 0}
.facts{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:10px;font-size:14px;color:var(--sub)}
.facts b{color:var(--ink)}
.foot{color:var(--sub);font-size:14px}
details{margin-top:14px}
summary{cursor:pointer;color:var(--sub);font-size:14px}
textarea{display:block;width:100%;height:220px;margin:10px 0;padding:12px 14px;border:1px solid var(--line);border-radius:8px;background:var(--tint);color:var(--ink);font-family:inherit;font-size:14px;line-height:1.6;resize:vertical}
.do{display:inline-block;border:0;border-radius:8px;background:var(--blue);color:#fff;text-decoration:none;font-family:inherit;font-size:14px;font-weight:700;line-height:1;padding:12px 16px;cursor:pointer}
.do:hover,.do:focus-visible{background:#1F47B5}
.top{margin:24px 0 0}
dialog{border:0;padding:0;background:none;max-width:100vw;max-height:100vh}
dialog::backdrop{background:rgba(8,12,28,.88)}
dialog img{display:block;max-width:96vw;max-height:96vh;cursor:zoom-out}
@media(max-width:760px){.done{grid-template-columns:1fr;gap:16px}}
`;
  const section = (c) => {
    const src = picture(c), text = c.card;
    return `<section class="card${src ? ' done' : ''}">${src ? `<div><img src="${src}" alt="${c.page}번 카드. ${esc(c.title)}"></div>` : ''}
<div><h2><span>${c.page}</span>${esc(c.title)}</h2>${c.why ? `<p class="warn"><b>AI 그림 없음</b> ${esc(c.why)}. 기본 그림을 넣었습니다.</p>` : ''}${c.skipped ? '<p class="foot">이미지 설정의 그림그릴카드에 없어, AI 그림 대신 기본 그림을 넣었습니다.</p>' : ''}${c.check ? `<p class="warn"><b>확인 필요</b> ${esc(c.check)}</p>` : ''}
${text && !src ? `<div class="facts">${text.info.map((x) => `<span><b>${esc(x.value)}</b> ${esc(x.label)}</span>`).join('')}</div><p>${esc(text.body)}</p><p class="foot">※ ${esc(text.footnote)}</p>` : ''}
${/^https?:/.test(c.link || '') ? `<p><a href="${esc(c.link)}" target="_blank" rel="noopener">원문 보기</a></p>` : ''}${src ? `<p><a class="do" download="${esc(c.file_name)}">이미지 저장</a></p>` : ''}${c.cost ? `<p class="foot">${c.look ? `표현 방식 ${esc(c.look)} · ` : ''}그림 비용 약 $${c.cost.toFixed(3)}</p>` : ''}
${c.prompt ? `<details><summary>그림 프롬프트</summary><textarea id="p${c.page}" readonly aria-label="${c.page}번 그림 프롬프트">${esc(c.prompt)}</textarea><button class="do" type="button" data-for="p${c.page}">프롬프트 복사</button></details>` : ''}</div></section>`;
  };
  const wide = cards.some(picture) ? ' wide' : '';
  return shell(`카드뉴스 ${label(date)}`, css, `
<header><div class="wrap${wide}"><div><h1>카드뉴스 · ${esc(label(date))}</h1><p>${esc(info)}</p></div><nav><a href="?">뉴스 결과</a></nav></div></header>
<main class="wrap${wide}"><!--notice--><p class="top">${esc(hint)}</p>
${cards.map(section).join('\n')}
<footer>카드 문구와 그림은 AI가 만들었습니다.</footer></main><dialog><img alt=""></dialog>
<script>
var d = document.querySelector('dialog');
document.querySelectorAll('a[download]').forEach(function (a) { a.href = a.closest('.card').querySelector('img').src; });
document.addEventListener('click', function (e) {
  if (e.target.closest('dialog')) return d.close();
  var i = e.target.closest('.card img');
  if (i) { d.firstChild.src = i.src; d.firstChild.alt = i.alt; return d.showModal(); }
  var b = e.target.closest('button[data-for]'); if (!b) return;
  var t = document.getElementById(b.dataset.for); t.focus(); t.select();
  b.textContent = document.execCommand('copy') ? '복사됨' : '직접 복사해 주세요';
  setTimeout(function () { b.textContent = '프롬프트 복사'; }, 2000);
});
</script>`);
}
