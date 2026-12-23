// [저장본 확인] 결과 페이지 주소를 열었을 때, 저장해 둔 페이지를 바로 보여줄지 새로 모을지 정한다.
//   주소 그대로        → 마지막으로 모은 결과 (아침 자동 실행분). 저장본이 없거나, 평일 9시 20분이 지났는데 오늘 것이 없으면 새로 모은다.
//   주소?refresh=1     → 지금 새로 모으고 카드 문구도 다시 쓴다(오늘 카드뉴스가 완성돼 있으면 카드는 그대로). 단, 5분 안에 모은 것이 있으면 그것을 보여준다.
//   주소?date=날짜     → 그 날짜 기준으로 다시 모은다. 카드는 만들지 않는다.
//   주소?view=cards    → 마지막으로 만든 카드뉴스 사이트
//   주소?view=check    → 그 카드뉴스의 담당자용 확인 페이지
//#include _page.js
const query = $input.first().json.query || {};
const { page, cards, cards_error: failed, day_off } = $getWorkflowStaticData('global');

if (['cards', 'check'].includes(query.view)) {
  const notice = failed ? `<p class="warn"><b>${esc(label(failed.date))} 카드뉴스를 만들지 못했습니다.</b> ${esc(failed.message)}</p>` : '';
  const html = cards ? ((query.view === 'check' && cards.check) || cards.html).replace('<!--notice-->', () => notice) : shell('카드뉴스', '', `
<header><div class="wrap"><div><h1>카드뉴스</h1></div><nav><a href="?">뉴스 결과</a></nav></div></header>
<main class="wrap"><h2>아직 만든 카드가 없습니다</h2>${notice}
<p>평일 아침 9시에 자동으로 만들어집니다.</p></main>`);
  return [{ json: { use_saved: true, html } }];
}

const today = nowKst().slice(0, 10);
let date = String(query.date || '');
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)) || date >= today) date = '';

const recent = page && Date.now() - page.at < 5 * 60000;
const now = nowKst();
const weekend = [0, 6].includes(new Date(Date.parse(today)).getUTCDay());
const missed = page && !weekend && day_off !== today && now.slice(11, 16) >= '09:20' && new Date(page.at + 9 * 3600000).toISOString().slice(0, 10) < today;
const useSaved = Boolean(page && !date && !missed && (!query.refresh || recent));
return [{ json: useSaved ? { use_saved: true, html: page.html } : { use_saved: false, date } }];
