"""데일리 AI 브리프 시안 생성기.

data/<날짜>/brief.json 과 카드 이미지(card-01~06.png)를 읽어 다음을 만든다.
  mockup/email/index.html          메일 본문 (PC 전용, table + 인라인 스타일)
  mockup/email/hero.jpg            TOP 기사 카드에서 잘라낸 일러스트
  mockup/archive/index.html        아카이브 목록
  mockup/archive/<날짜>/01~06.html  카드 뷰어 페이지 (외부 리소스 없음)

사용법: python3 build_mockup.py 2026-12-11
실제 운영에서는 ARCHIVE_BASE 를 아카이브 사이트 주소로 바꾼다.
"""
import html
import json
import shutil
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "mockup"
# 메일에서 아카이브로 거는 링크의 기준 주소. 시안에서는 상대 경로를 쓴다.
ARCHIVE_BASE = "../archive"
# 카드(2048px 기준) 안 일러스트 영역. 기사 카드 5장 모두 같은 위치에 있음을 확인함.
HERO_BOX = (175, 615, 1875, 1135)

NAVY, BLUE, VIOLET = "#0E1630", "#3B6CF6", "#7B5CF5"
TEXT, MUTED, FAINT, LINE, TINT = "#1B2238", "#5B667E", "#8A93A8", "#E1E6F0", "#EEF2FB"
FONT = "'Malgun Gothic','맑은 고딕',Arial,sans-serif"

e = html.escape


def accent(i):
    return BLUE if i < 3 else VIOLET


def headline(story):
    """제목에서 highlight 문구만 강조색으로."""
    t, hl = e(story["title"]), story.get("highlight")
    if hl:
        t = t.replace(e(hl), f'<span style="color:{BLUE};">{e(hl)}</span>', 1)
    return t


def viewer_href(brief, card_no):
    return f'{ARCHIVE_BASE}/{brief["date"]}/{card_no:02d}.html'


# ───────────────────────────── 메일 ─────────────────────────────
def build_email(brief, src):
    out = OUT / "email"
    out.mkdir(parents=True, exist_ok=True)
    top, rest = brief["stories"][0], brief["stories"][1:]

    im = Image.open(src / top["card"]).convert("RGB").crop(HERO_BOX)
    im = im.resize((1376, round(1376 * im.height / im.width)), Image.LANCZOS)
    im.save(out / "hero.jpg", quality=90)

    link = lambda href, label, color: (
        f'<a href="{e(href)}" target="_blank" style="color:{color};text-decoration:none;font-weight:bold;">{label}</a>')
    sep = f'<span style="color:#C9D0DE;">&nbsp;|&nbsp;</span>'

    top5 = []
    for i, s in enumerate(brief["stories"]):
        last = i == len(brief["stories"]) - 1
        bb = "" if last else f"border-bottom:1px solid {TINT};"
        top5.append(
            f'<tr><td width="30" style="color:{accent(i)};font-weight:bold;padding:7px 0;{bb}">{s["no"]}</td>'
            f'<td style="padding:7px 0;{bb}"><a href="{e(viewer_href(brief, i + 2))}" target="_blank" style="color:{TEXT};text-decoration:none;font-weight:bold;">{e(s["title"])}</a></td>'
            f'<td align="right" style="padding:7px 0;{bb}font-size:12px;color:{FAINT};white-space:nowrap;">{e(s["category"])}</td></tr>')

    metrics = []
    for j, (big, small) in enumerate(top["metrics"]):
        if j:
            metrics.append('<td width="8"></td>')
        metrics.append(
            f'<td width="224" align="center" style="background:{TINT};padding:14px 4px;border-radius:8px;">'
            f'<div style="font-size:28px;font-weight:bold;color:{NAVY};">{e(big)}</div>'
            f'<div style="font-size:12px;color:{MUTED};padding-top:2px;">{e(small)}</div></td>')

    uses = "<br>".join(f"· {e(u)}" for u in top.get("use_cases", []))

    def grid_cell(i, s):
        kw = " · ".join(e(m[0]) for m in s["metrics"])
        return (
            f'<td width="336" valign="top" style="border:1px solid {LINE};border-radius:8px;padding:18px;">'
            f'<div style="font-size:12px;font-weight:bold;color:{accent(i)};">{s["no"]} · {e(s["category"])}</div>'
            f'<div style="font-size:17px;font-weight:bold;line-height:1.45;color:{NAVY};padding-top:6px;">{e(s["title"])}</div>'
            f'<div style="font-size:12px;font-weight:bold;color:{VIOLET};padding-top:8px;letter-spacing:0.5px;">{kw}</div>'
            f'<div style="font-size:14px;line-height:1.7;color:{MUTED};padding-top:6px;">{e(s["summary"])}</div>'
            f'<div style="font-size:12px;line-height:1.6;color:{FAINT};padding-top:6px;">※ {e(s["note"])}</div>'
            f'<div style="font-size:13px;padding-top:10px;">{link(viewer_href(brief, i + 2), "카드로 자세히 보기 →", BLUE)}'
            f'&nbsp;&nbsp;{link(brief["curation_url"], "원문 →", FAINT)}</div></td>')

    rows = []
    for k in range(0, len(rest), 2):
        pair = rest[k:k + 2]
        cells = [grid_cell(k + 1 + n, s) for n, s in enumerate(pair)]
        if len(cells) == 1:
            cells.append('<td width="336"></td>')
        if k:
            rows.append('<tr><td colspan="3" height="16" style="font-size:0;line-height:0;">&nbsp;</td></tr>')
        rows.append(f'<tr>{cells[0]}<td width="16"></td>{cells[1]}</tr>')

    titles = " · ".join(s["sources"][-1] for s in brief["stories"])
    page = f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>DAILY AI BRIEF {e(brief["date_label"])}</title>
</head>
<!-- 메일 본문 시안 (PC 웹메일 전용, 폭 760px). table + 인라인 스타일만 사용. 이미지는 TOP 기사 일러스트 1장. -->
<body style="margin:0;padding:0;background:#E9EDF5;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">{e(top["title"])} 외 {len(rest)}건 · {e(titles)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#E9EDF5;">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="760" cellpadding="0" cellspacing="0" border="0" style="width:760px;background:#FFFFFF;font-family:{FONT};color:{TEXT};">

  <tr><td style="background:{NAVY};padding:28px 36px 24px 36px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td style="font-size:22px;font-weight:bold;letter-spacing:2px;color:#FFFFFF;">DAILY AI BRIEF</td>
      <td align="right" style="font-size:14px;color:#A9B4CC;">{e(brief["date_label"])}</td>
    </tr></table>
    <div style="font-size:15px;color:#C9D3EA;padding-top:12px;">오늘의 핵심 AI 뉴스 <b style="color:#FFFFFF;">{len(brief["stories"])}건</b> · 읽는 데 약 3분</div>
  </td></tr>

  <tr><td style="padding:26px 36px 6px 36px;">
    <div style="font-size:12px;font-weight:bold;color:{BLUE};letter-spacing:1px;padding-bottom:8px;">TODAY'S TOP 5</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:15px;line-height:1.5;">
      {"".join(top5)}
    </table>
  </td></tr>

  <tr><td style="padding:26px 36px 0 36px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td style="background:{BLUE};color:#FFFFFF;font-size:12px;font-weight:bold;padding:5px 12px;border-radius:12px;">TOP STORY · {e(top["category"])}</td>
    </tr></table>
    <div style="font-size:26px;font-weight:bold;line-height:1.4;padding:12px 0 16px 0;color:{NAVY};">{headline(top)}</div>
    <a href="{e(viewer_href(brief, 2))}" target="_blank"><img src="hero.jpg" width="688" alt="{e(top["title"])} 일러스트 (AI 생성)" style="display:block;width:688px;height:auto;border:0;border-radius:8px;"></a>
  </td></tr>
  <tr><td style="padding:16px 36px 0 36px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>{"".join(metrics)}</tr></table>
  </td></tr>
  <tr><td style="padding:18px 36px 0 36px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td width="420" valign="top" style="font-size:15px;line-height:1.75;padding-right:20px;">
        {e(top["summary"])}
        <div style="font-size:12px;color:{FAINT};padding-top:8px;">※ {e(top["note"])}</div>
      </td>
      <td valign="top" style="background:#F4F1FF;padding:16px 18px;border-radius:8px;font-size:14px;line-height:1.7;">
        <b style="color:{VIOLET};">업무 활용</b><br>{uses}
      </td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:14px 36px 26px 36px;font-size:13px;">
    {link(viewer_href(brief, 2), "카드로 자세히 보기 →", BLUE)}{sep}{link(brief["curation_url"], "원문 →", VIOLET)}{sep}<span style="color:{FAINT};">출처: {e(" · ".join(top["sources"]))}</span>
  </td></tr>

  <tr><td style="padding:0 36px 8px 36px;">
    <div style="font-size:12px;font-weight:bold;color:{BLUE};letter-spacing:1px;border-top:1px solid {LINE};padding:22px 0 12px 0;">MORE NEWS</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      {"".join(rows)}
    </table>
  </td></tr>

  <tr><td align="center" style="padding:24px 36px 32px 36px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td align="center" style="background:{NAVY};border-radius:8px;">
        <a href="{e(viewer_href(brief, 1))}" target="_blank" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:bold;color:#FFFFFF;text-decoration:none;">오늘의 카드뉴스 {len(brief["stories"]) + 1}장 넘겨보기</a>
      </td>
    </tr></table>
    <div style="font-size:13px;padding-top:14px;">{link(ARCHIVE_BASE + "/index.html", "지난 브리프 모아보기 →", MUTED)}</div>
  </td></tr>

  <tr><td style="background:#F4F6FA;padding:20px 36px;font-size:12px;line-height:1.7;color:{FAINT};">
    본 메일은 국내외 AI 큐레이션 사이트를 바탕으로 AI가 요약하고 담당자가 검수해 발송합니다. 수치와 세부 내용은 원문을 확인해 주세요.<br>
    카드뉴스 이미지는 AI로 생성했습니다. 수신을 원하지 않으면 회신으로 알려주세요.
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>
"""
    (out / "index.html").write_text(page, encoding="utf-8")


# ─────────────────────────── 아카이브 ───────────────────────────
VIEWER_CSS = """
*{box-sizing:border-box}
body{margin:0;background:#0A1022;color:#E6EAF5;font-family:'Malgun Gothic','맑은 고딕',Arial,sans-serif}
a{color:inherit}
.top{display:flex;align-items:center;justify-content:space-between;padding:14px 32px;border-bottom:1px solid #1E2848}
.brand{font-weight:bold;letter-spacing:2px;text-decoration:none}
.date{color:#8F9BB8;font-size:14px;margin-left:14px}
.toplink{color:#A9B4CC;font-size:14px;text-decoration:none}
.stage{display:flex;align-items:center;justify-content:center;gap:24px;padding:24px 32px 8px}
.nav{display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;background:#18213F;color:#E6EAF5;text-decoration:none;font-size:26px;flex:none}
.nav:hover{background:#3B6CF6}
.nav.off{visibility:hidden}
.card img{display:block;height:calc(100vh - 290px);min-height:420px;max-height:1024px;width:auto;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.45)}
.meta{text-align:center;padding:6px 32px 0}
.count{color:#8F9BB8;font-size:13px;letter-spacing:1px}
.title{font-size:20px;font-weight:bold;margin:6px 0 8px}
.links a{color:#8FB0FF;font-size:14px;text-decoration:none;margin:0 10px}
.strip{display:flex;justify-content:center;gap:10px;padding:18px 32px 28px}
.strip a{opacity:.45;border:2px solid transparent;border-radius:6px;overflow:hidden;line-height:0}
.strip a.on{opacity:1;border-color:#3B6CF6}
.strip a:hover{opacity:1}
.strip img{width:84px;height:84px}
"""


def build_archive(brief, src):
    day = OUT / "archive" / brief["date"]
    (day / "cards").mkdir(parents=True, exist_ok=True)
    (day / "thumbs").mkdir(parents=True, exist_ok=True)

    cards = [("표지", brief["cover"]["title"], brief["cover"]["card"], None)]
    cards += [(f'뉴스 {s["no"]} · {s["category"]}', s["title"], s["card"], brief["curation_url"]) for s in brief["stories"]]
    n = len(cards)
    for i, (_, _, fn, _) in enumerate(cards, 1):
        shutil.copyfile(src / fn, day / "cards" / f"{i:02d}.png")
        Image.open(src / fn).convert("RGB").resize((168, 168), Image.LANCZOS).save(day / "thumbs" / f"{i:02d}.jpg", quality=85)

    for i, (label, title, _, origin) in enumerate(cards, 1):
        prev_cls = "nav" if i > 1 else "nav off"
        next_cls = "nav" if i < n else "nav off"
        strip = "".join(
            f'<a href="{k:02d}.html" class="{"on" if k == i else ""}" title="{e(cards[k - 1][1])}"><img src="thumbs/{k:02d}.jpg" alt=""></a>'
            for k in range(1, n + 1))
        origin_link = f'<a href="{e(origin)}" target="_blank">원문 보기 ↗</a>' if origin else ""
        page = f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>{e(title)} · DAILY AI BRIEF {e(brief["date_ko"])}</title>
<style>{VIEWER_CSS}</style>
</head>
<body>
<div class="top">
  <div><a class="brand" href="../index.html">DAILY AI BRIEF</a><span class="date">{e(brief["date_ko"])}</span></div>
  <a class="toplink" href="../index.html">지난 브리프 목록</a>
</div>
<div class="stage">
  <a class="{prev_cls}" href="{i - 1:02d}.html" id="prev" aria-label="이전 카드">‹</a>
  <a class="card" href="cards/{i:02d}.png" target="_blank" title="원본 크기로 보기"><img src="cards/{i:02d}.png" alt="{e(title)}"></a>
  <a class="{next_cls}" href="{i + 1:02d}.html" id="next" aria-label="다음 카드">›</a>
</div>
<div class="meta">
  <div class="count">{i:02d} / {n:02d} · {e(label)}</div>
  <div class="title">{e(title)}</div>
  <div class="links">{origin_link}<a href="cards/{i:02d}.png" target="_blank">원본 이미지 ↗</a></div>
</div>
<div class="strip">{strip}</div>
<script>
// 키보드 ←/→ 로 넘기기 (페이지 안에서만 동작, 외부 통신 없음)
document.addEventListener('keydown', function (ev) {{
  var id = ev.key === 'ArrowLeft' ? 'prev' : ev.key === 'ArrowRight' ? 'next' : null;
  var a = id && document.getElementById(id);
  if (a && !a.classList.contains('off')) location.href = a.getAttribute('href');
}});
</script>
</body>
</html>
"""
        (day / f"{i:02d}.html").write_text(page, encoding="utf-8")

    items = "".join(f'<li><a href="{brief["date"]}/{k + 2:02d}.html">{e(s["title"])}</a></li>' for k, s in enumerate(brief["stories"]))
    index = f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>DAILY AI BRIEF · 지난 브리프</title>
<style>{VIEWER_CSS}
.wrap{{max-width:960px;margin:0 auto;padding:28px 32px}}
h1{{font-size:22px;margin:0 0 18px}}
.day{{display:flex;gap:24px;background:#121A35;border-radius:12px;padding:20px}}
.day img{{width:200px;height:200px;border-radius:8px}}
.day h2{{margin:0 0 10px;font-size:18px}}
.day ol{{margin:0;padding-left:20px;line-height:1.9}}
.day ol a{{text-decoration:none;color:#E6EAF5}}
.day ol a:hover{{color:#8FB0FF}}
</style>
</head>
<body>
<div class="top"><a class="brand" href="index.html">DAILY AI BRIEF</a><span class="toplink">지난 브리프</span></div>
<div class="wrap">
  <h1>지난 브리프</h1>
  <div class="day">
    <a href="{brief["date"]}/01.html"><img src="{brief["date"]}/thumbs/01.jpg" alt="{e(brief["date_ko"])} 표지"></a>
    <div><h2><a href="{brief["date"]}/01.html" style="text-decoration:none">{e(brief["date_ko"])}</a></h2><ol>{items}</ol></div>
  </div>
</div>
</body>
</html>
"""
    (OUT / "archive" / "index.html").write_text(index, encoding="utf-8")


if __name__ == "__main__":
    date = sys.argv[1] if len(sys.argv) > 1 else "2026-12-11"
    src = ROOT / "data" / date
    brief = json.loads((src / "brief.json").read_text(encoding="utf-8"))
    build_email(brief, src)
    build_archive(brief, src)
    print("built", OUT)
