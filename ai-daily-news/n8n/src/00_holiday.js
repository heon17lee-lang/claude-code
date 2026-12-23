// [쉬는 날 확인] 공휴일이면 아침 자동 실행을 여기서 끝낸다. "직접 실행"은 공휴일에도 그대로 진행한다.
// 연휴가 끝난 날에는 [수집 대상]이 쉬는 동안 나온 뉴스까지 한꺼번에 모은다.
const SKIP = []; // 공휴일은 아니지만 쉴 날. 예: ['2027-06-04']
const WORK = []; // 공휴일이지만 보낼 날. 예: ['2027-05-03']

// 정부 월력요항 기준 공휴일 (대체공휴일 포함, 주말과 겹치는 날은 뺌)
const HOLIDAYS = [
  '2026-12-25',
  '2027-01-01', '2027-02-08', '2027-02-09', '2027-03-01', '2027-05-03', '2027-05-05', '2027-05-13', '2027-07-19', '2027-08-16',
  '2027-09-14', '2027-09-15', '2027-09-16', '2027-10-04', '2027-10-11', '2027-12-27',
];

// 임시공휴일처럼 나중에 정해진 날과 다음 해 공휴일은 구글의 '대한민국의 휴일' 캘린더에서 더한다. 받지 못하면 위 목록만 쓴다
const CALENDAR = 'https://calendar.google.com/calendar/ical/ko.south_korea%23holiday%40group.v.calendar.google.com/public/basic.ics';
function readCalendar(ics) {
  const out = [];
  for (const event of String(ics).replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1)) {
    const field = (name) => ((new RegExp(`^${name}[^:\\r\\n]*:(.*)$`, 'm').exec(event) || [])[1] || '').trim();
    if (!/^(공휴일|public holiday)/i.test(field('DESCRIPTION'))) continue; // 식목일, 어버이날처럼 쉬지 않는 기념일은 뺀다
    const day = (s) => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
    const from = field('DTSTART'), to = field('DTEND');
    if (!/^\d{8}/.test(from)) continue;
    const end = /^\d{8}/.test(to) ? Math.min(day(to), day(from) + 10 * 86400000) : day(from) + 86400000;
    for (let t = day(from); t < end; t += 86400000) out.push(new Date(t).toISOString().slice(0, 10));
  }
  return out;
}
let extra = [], calendar = '받지 못함';
try {
  extra = readCalendar(await this.helpers.httpRequest({ url: CALENDAR, timeout: 10000, encoding: 'text', headers: { 'User-Agent': 'DailyAIBrief/1.0 (n8n)' } }));
  calendar = `공휴일 ${extra.length}일 받음`;
} catch (e) { /* 위 목록만으로 이어 간다 */ }

const holidays = [...new Set([...HOLIDAYS, ...extra, ...SKIP])].filter((d) => !WORK.includes(d)).sort();
const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10); // 한국 시간 기준 날짜
const input = $input.first().json;
if (input.Timezone && holidays.includes(today)) { // Timezone 은 "평일 09:00" 으로 시작했을 때만 들어 있다
  $getWorkflowStaticData('global').day_off = today; // 결과 페이지를 열었을 때, 오늘 것이 없다고 새로 모으지 않게 한다
  return [];
}
// auto: 아침 자동 실행이면 true. 메일을 모두에게 보낼지 정한다. 편집 화면에서 "평일 09:00" 을 눌러 시험할 때는 false 다
const auto = Boolean(input.Timezone) && $execution.mode === 'production';
return [{ json: { ...input, auto, holidays, calendar } }];
