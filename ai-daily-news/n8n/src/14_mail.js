// [메일 쓰기] 사이트에 올린 오늘의 브리프로 메일을 쓴다. 받는 사람 1명이 1줄이고, 본문은 첫 줄에만 담는다(모두 같다).
//   아침 자동 실행이면 subscribers 표에서 active 인 사람 모두에게, 화면에서 직접 실행하면 tester 인 사람에게만 보낸다(제목에 [시험]).
// 양식은 아래 "메일 본문" 부분에서 고친다.
//#include _page.js
//#include _mail.js
const { auto } = $('쉬는 날 확인').first().json, list = $input.first().json.body || [];
const people = [...new Map(list.map(({ email }) => [email.trim().toLowerCase(), email.trim()])).values()];
if (!people.length && auto) return []; // 아직 받을 사람을 정하지 않았다. 사이트에만 올리고 끝낸다
if (!people.length) throw new Error('시험 메일을 받을 사람이 없음(사이트에는 올라갔음). Supabase 의 subscribers 표에 내 주소를 넣고 tester 를 켜야 함');

const written = $('카드 내용 6장').all().map((i) => i.json), [, top] = $('올릴 글').first().json.rows, { date } = top;
const site = String($('사이트 설정').first().json['사이트주소'] || '').trim().replace(/[?#].*$/, '');
const cards = written.map((c) => ({ page: c.page, title: c.title, ...(c.card ? { highlight: c.draw.highlight, category: c.category, info_type: c.draw.info_type, info: c.card.info, body: c.card.body, note: c.card.footnote, uses: c.uses, tip: c.detail.tip, source: c.source, link: c.link } : {}) }));
const html = mailPage({ date, cards, hero: top.image.replace('/02.jpg', '/hero.jpg'), to: (page) => `${site}#${date}${page > 1 ? `/${page}` : ''}`, past: `${site}#archive`, blank: true });
const subject = `${auto ? '' : '[시험] '}[DAILY AI BRIEF] ${+date.slice(5, 7)}/${+date.slice(8)} ${top.title}`;
return people.map((to, k) => ({ json: { to, subject, ...(k ? {} : { html }) } }));
