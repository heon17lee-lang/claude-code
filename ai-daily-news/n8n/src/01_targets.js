// [수집 대상] 오늘 받아올 주소 목록을 만든다.
// 사이트를 추가할 때: 아래 목록에 한 줄 추가 + [기사 추출] 노드의 PARSERS 에 같은 id 로 추출 함수 추가.

// 결과 페이지에서 날짜를 골라 열면 그 날짜, 아니면 오늘(한국 시간) 기준으로 모은다.
const asked = $input.first().json.date || '';

// 자동 실행인데 시간대가 한국이 아니면 9시가 엉뚱한 시각이 된다. n8n 화면에서 파일을 가져오면 시간대 설정이 빠지므로 여기서 확인한다.
const zone = String($input.first().json.Timezone || '');
if (zone && !zone.includes('Asia/Seoul')) throw new Error(`시간대가 한국이 아닙니다(${zone.split(' ')[0]}). 워크플로우 오른쪽 위 ⋯ > Settings > Timezone 을 Asia/Seoul 로 바꾸고 저장하세요.`);

const DAY = 86400000;
const fmt = (ms) => new Date(ms).toISOString().slice(0, 10);
const today = asked || fmt(Date.now() + 9 * 3600000); // 한국 시간 기준 날짜
const base = Date.parse(today + 'T00:00:00Z');

// 보통은 하루치, 월요일이나 공휴일 다음 날은 쉬는 동안 밀린 날까지 모은다 (월요일이면 토·일·월 3일치).
const holidays = $input.first().json.holidays || [];
const resting = (ms) => [0, 6].includes(new Date(ms).getUTCDay()) || holidays.includes(fmt(ms));
let days = 1;
if (!resting(base)) while (days < 10 && resting(base - days * DAY)) days++;
const dates = [];
for (let i = 0; i < days; i++) dates.push(fmt(base - i * DAY));
const oldest = dates[dates.length - 1];

// AI Lounge 는 발행 날짜 대신 등록 시각이 있어서 시간 범위로 고른다 (전날 08시 ~ 당일 24시, 한국 시간).
const from = new Date(Date.parse(oldest + 'T08:00:00+09:00') - DAY).toISOString();
const to = new Date(Date.parse(today + 'T00:00:00+09:00') + DAY).toISOString();

const targets = [
  { site: 'nextworks', name: 'Nextworks', region: '국내', url: 'https://blog.nextworks.dev/rss.xml' },
  { site: 'baeksang', name: 'Mrbaeksang', region: '국내', url: 'https://baeksang.dev/rss.xml' },
  { site: 'dailyaithread', name: 'Daily AI Thread', region: '국내', url: 'https://www.dailyaithread.com/feed.xml' },
  // TLDR 은 미국 날짜로 발행되어 한국 아침에는 전날 호가 최신이다.
  ...dates.map((d) => {
    const issue = fmt(Date.parse(d + 'T00:00:00Z') - DAY);
    return { site: 'tldr', name: 'TLDR AI', region: '해외', url: 'https://tldr.tech/ai/' + issue, issue };
  }),
  // AI Lounge 기사 페이지는 자동 접속을 막아 두어, 공개 사이트맵에서 제목과 시각만 쓴다.
  { site: 'ailounge', name: 'AI Lounge', region: '해외', url: 'https://ai.lounge.ai/sitemap.xml' },
];

const by_page = $input.first().json.use_saved === false; // 누군가 결과 페이지를 열어 기다리는 중인지
return targets.map((t) => ({ json: { ...t, today, dates, from, to, by_page } }));
