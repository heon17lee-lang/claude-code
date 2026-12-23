// [메일 쓰기] Supabase 에 저장된 글로 메일을 쓴다. 뉴스 수집과 카드 만들기는 하지 않으므로 AI 비용이 들지 않는다
// tester 를 켠 사람에게만 보낸다. 양식은 실제 메일과 같지만, 숫자 칸과 업무 활용은 저장하지 않으므로 나오지 않는다
//#include _page.js
//#include _mail.js
const people = [...new Map(($input.first().json.body || []).map(({ email }) => [email.trim().toLowerCase(), email.trim()])).values()];
if (!people.length) throw new Error('시험 메일을 받을 사람이 없음. Supabase 의 subscribers 표에 내 주소를 넣고 tester 를 켜야 함');
const saved = $('저장된 글 읽기').first().json.body || [];
if (!saved.length) throw new Error('저장된 글이 없음. "시험 설정" 의 날짜를 비우면 가장 최근 글을 씀');

const { date } = saved[0], rows = saved.filter((r) => r.date === date).sort((a, b) => a.page - b.page), top = rows[1];
const site = $('시험 설정').first().json['사이트주소'].trim().replace(/[?#].*$/, '');
const full = (path) => (/^https:/.test(path) ? path : site + path);
const cards = rows.map((r) => ({ ...r, info: [], uses: [], tip: r.detail_tip }));
const html = mailPage({ date, cards, hero: full(top.image).replace('/02.jpg', '/hero.jpg'), to: (page) => `${site}#${date}${page > 1 ? `/${page}` : ''}`, past: `${site}#archive`, blank: true });
return people.map((to, k) => ({ json: { to, subject: `[시험] [DAILY AI BRIEF] ${+date.slice(5, 7)}/${+date.slice(8)} ${top.title}`, ...(k ? {} : { html }) } }));
