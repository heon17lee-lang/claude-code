// ── 메일 본문 ── TOP STORY 1건만 자세히, 나머지는 제목만 보여주고 카드로 보낸다. 사내 웹메일에서도 모양이 유지되도록 표와 인라인 스타일만 쓴다
//   cards : [표지, 뉴스...] { page, title, highlight, category, info_type, info, body, note, uses, tip, source, link }
//   hero  : TOP STORY 그림 주소
//   to    : 카드로 가는 주소를 만드는 함수 to(쪽), past : 지난 브리프 주소. blank 가 true 면 새 창으로 연다
const web = (url) => (/^https?:\/\//i.test(url || '') ? url : '');
const lit = (title, highlight, color) => esc(title).replace(esc(highlight || '') || /$^/, (m) => `<span style="color:${color}">${m}</span>`);

function mailBody({ date, cards, hero, to, past, blank }) {
  const [, top, ...rest] = cards, BLUE = '#2F5FE0', NAVY = '#0E1630', FAINT = '#667089', TINT = '#EEF2FB';
  const link = (url, text, color, more = '') => `<a href="${esc(url)}"${blank || web(url) ? ' target="_blank" rel="noopener"' : ''} style="color:${color};text-decoration:none;font-weight:bold;${more}">${text}</a>`;
  const table = (inner, more = 'width="100%"') => `<table role="presentation" ${more} cellpadding="0" cellspacing="0" border="0">${inner}</table>`;
  const row = (inner, padding, more = '') => `<tr><td class="p" ${more}style="padding:${padding};">${inner}</td></tr>`;
  // 숫자나 변화 칸 (없는 날도 있다)
  const arrow = top.info_type !== '수치', gap = arrow ? 28 : 8, cell = `${Math.floor(100 / (top.info.length || 1))}%`;
  const facts = top.info.map((x, k) => `${k ? `<td width="${gap}" align="center" style="font-size:22px;color:${BLUE};"><div style="width:${gap}px;">${arrow ? '›' : ''}</div></td>` : ''}<td width="${cell}" align="center" style="background:${TINT};padding:14px 8px;border-radius:8px;"><div style="font-size:${arrow ? 21 : 28}px;line-height:1.35;font-weight:bold;color:${NAVY};">${esc(x.value)}</div><div style="font-size:13px;color:#5B667E;padding-top:2px;">${esc(x.label)}</div></td>`).join('');
  // 업무 활용이 있으면 그것을, 없으면 해설의 참고할 점을 보여준다
  const uses = top.uses && top.uses.length ? ['업무 활용', top.uses.map(esc).join(' · ')] : top.tip ? ['업무에 참고할 점', esc(top.tip)] : null;
  const more = rest.map((c, k) => {
    const line = k < rest.length - 1 ? `border-bottom:1px solid ${TINT};` : '';
    return `<tr><td width="36" valign="top" style="color:${BLUE};font-size:16px;font-weight:bold;line-height:1.5;padding:12px 0;${line}">${String(k + 2).padStart(2, '0')}</td><td style="padding:12px 0;line-height:1.5;${line}">${link(to(c.page), esc(c.title), NAVY, 'font-size:16px;')}</td><td class="cat" align="right" style="padding:12px 0 12px 12px;${line}font-size:12px;color:${FAINT};white-space:nowrap;">${esc(c.category)}</td></tr>`;
  }).join('');
  return table([
    `<tr><td class="p" bgcolor="${NAVY}" style="background:${NAVY};padding:28px 36px 24px;">${table(`<tr><td style="font-size:22px;font-weight:bold;letter-spacing:2px;color:#FFFFFF;">DAILY AI BRIEF</td><td align="right" style="font-size:14px;color:#B9C3D9;white-space:nowrap;">${esc(label(date))}</td></tr>`)}<div style="font-size:15px;color:#C9D3EA;padding-top:12px;">오늘의 핵심 AI 뉴스 <b style="color:#FFFFFF;">${cards.length - 1}건</b></div></td></tr>`,
    row(`${table(`<tr><td style="background:${BLUE};color:#FFFFFF;font-size:12px;font-weight:bold;padding:5px 12px;border-radius:12px;">TOP STORY · ${esc(top.category)}</td></tr>`, '')}<div class="h" style="font-size:26px;font-weight:bold;line-height:1.4;padding:12px 0 16px;color:${NAVY};">${lit(top.title, top.highlight, BLUE)}</div>${hero ? link(to(top.page), `<img src="${esc(hero)}" width="688" alt="카드로 자세히 보기" style="display:block;width:100%;max-width:688px;height:auto;border:0;border-radius:12px;">`, BLUE) : ''}`, '30px 36px 0'),
    facts ? row(table(`<tr>${facts}</tr>`), '16px 36px 0') : '',
    row(`<div style="font-size:16px;line-height:1.75;">${esc(top.body)}</div><div style="font-size:13px;line-height:1.6;color:${FAINT};padding-top:8px;">※ ${esc(top.note)}</div>`, '18px 36px 0'),
    uses ? row(table(`<tr><td style="background:#F4F1FF;padding:14px 18px;border-radius:8px;font-size:15px;line-height:1.7;"><b style="color:#6B48E5;">${uses[0]}</b><br>${uses[1]}</td></tr>`), '16px 36px 0') : '',
    row(`${link(to(top.page), '카드로 자세히 보기 →', BLUE)}${web(top.link) ? `&nbsp;&nbsp;&nbsp; ${link(top.link, '원문 →', BLUE)}` : ''}&nbsp;&nbsp;&nbsp; <span style="color:${FAINT};">출처: ${esc(top.source)}</span>`, '18px 36px 26px;font-size:14px;line-height:1.8'),
    row(`<div style="font-size:13px;font-weight:bold;color:${BLUE};letter-spacing:1px;border-top:1px solid #E1E6F0;padding:22px 0 4px;">MORE NEWS</div>${table(more)}`, '0 36px 8px'),
    row(`${table(`<tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};border-radius:8px;">${link(to(1), `오늘의 카드뉴스 ${cards.length}장 넘겨보기`, '#FFFFFF', 'display:inline-block;padding:14px 32px;font-size:15px;')}</td></tr>`, '')}<div style="font-size:14px;padding-top:14px;">${link(past, '지난 브리프 모아보기 →', '#5B667E')}</div>`, '22px 36px 32px', 'align="center" '),
    `<tr><td class="p" bgcolor="#F4F6FA" style="background:#F4F6FA;padding:20px 36px;font-size:12px;line-height:1.7;color:${FAINT};">국내외 AI 큐레이션 사이트와 발표 원문을 바탕으로 AI가 자동으로 요약해 보내는 메일입니다. 사실과 다를 수 있으니 중요한 내용과 수치는 원문을 확인해 주세요.<br>그림도 AI로 만들었습니다. 받고 싶지 않으면 이 메일에 회신해 주세요.</td></tr>`,
  ].join('\n'), `width="760" style="width:100%;max-width:760px;background:#FFFFFF;font-family:'Malgun Gothic','맑은 고딕','Apple SD Gothic Neo',Arial,sans-serif;color:#1B2238;word-break:keep-all;"`);
}

// 보낼 메일 전체. 받은편지함의 제목 옆에는 나머지 뉴스 제목이 미리 보인다. 휴대폰에서는 여백을 줄이고 분류를 숨긴다
const mailPage = (mail) => `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>DAILY AI BRIEF ${esc(label(mail.date))}</title>
<style>@media (max-width:600px){.p{padding-left:20px!important;padding-right:20px!important}.h{font-size:22px!important}.cat{display:none!important}.out{padding:0!important}}</style></head>
<body style="margin:0;padding:0;background:#E9EDF5;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(mail.cards.slice(2).map((c) => c.title).join(' · '))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#E9EDF5" style="background:#E9EDF5;"><tr><td class="out" align="center" style="padding:24px 12px;">${mailBody(mail)}</td></tr></table>
</body></html>`;
