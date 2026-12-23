// ── 두 페이지가 함께 쓰는 도구와 모양 ──
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const label = (d) => `${+d.slice(5, 7)}월 ${+d.slice(8)}일 (${'일월화수목금토'[new Date(Date.parse(d)).getUTCDay()]})`;
const nowKst = () => new Date(Date.now() + 9 * 3600000).toISOString();
const shell = (title, css, body) => `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<style>
:root{--ink:#1B2238;--sub:#5B667E;--line:#DDE3EF;--blue:#2F5FE0;--navy:#0E1630;--tint:#EEF2FB;--bad:#C0323F}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:var(--ink);font:16px/1.65 'Malgun Gothic','맑은 고딕','Apple SD Gothic Neo','Noto Sans KR',sans-serif;word-break:keep-all;overflow-wrap:anywhere}
a{color:var(--blue)}
.wrap{max-width:920px;margin:0 auto;padding:0 24px}
header{background:var(--navy);color:#fff;padding:28px 0 24px}
header .wrap{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:16px}
h1{font-size:30px;line-height:1.2;margin:0}
header p{margin:6px 0 0;color:#C5CDE6;font-size:15px}
nav{display:flex;flex-wrap:wrap;gap:8px}
nav a{color:#fff;text-decoration:none;border:1px solid #46527A;border-radius:8px;padding:8px 14px;font-size:14px}
nav a:hover,nav a:focus-visible{background:#22305E}
h2{font-size:20px;margin:40px 0 0}
.hint{margin:2px 0 12px;color:var(--sub);font-size:14px}
.warn{color:var(--bad);font-size:14px}
footer{margin:44px 0 48px;color:var(--sub);font-size:13px}
@media(max-width:600px){.wrap{padding:0 16px}}
${css}</style></head><body>${body}</body></html>`;
