// [저장본 확인] 결과 페이지 주소를 열었을 때, 저장해 둔 페이지를 바로 보여줄지 새로 모을지 정한다.
//   주소 그대로        → 마지막으로 모은 결과 (아침 자동 실행분). 저장본이 없으면 새로 모은다.
//   주소?refresh=1     → 지금 새로 모은다. 단, 5분 안에 모은 것이 있으면 그것을 보여준다(사이트에 부담을 주지 않기 위해).
//   주소?date=날짜     → 그 날짜 기준으로 다시 모은다.
const query = $input.first().json.query || {};
const saved = $getWorkflowStaticData('global').page;
const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
let date = String(query.date || '');
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)) || date >= today) date = '';

const recent = saved && Date.now() - saved.at < 5 * 60000;
const useSaved = Boolean(saved && !date && (!query.refresh || recent));
return [{ json: useSaved ? { use_saved: true, html: saved.html } : { use_saved: false, date } }];
