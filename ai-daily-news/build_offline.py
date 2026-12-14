"""데일리 AI 브리프 시안을 HTML 파일 1개로 묶는다 (오프라인 열람용).

build_mockup.py 가 만든 mockup/ 의 메일·카드 뷰어·아카이브 페이지와 이미지를
한 파일 안에 모두 넣는다. 이미지는 data: URI 로 넣고, 페이지 이동은 주소의 #으로 처리한다.

네트워크 차단:
  - Content-Security-Policy 로 외부 요청(이미지·스크립트·글꼴·fetch·폼 전송 등)을 모두 막는다.
  - 외부 주소로 가는 링크(원문 보기 등)는 링크를 없애고 글자만 남긴다.
  - 생성 후 파일 안에 http(s) 주소로 가는 href/src 가 하나도 없는지 검사한다.

사용법: python3 build_mockup.py 2026-12-11 && python3 build_offline.py 2026-12-11
결과: offline/daily-ai-brief-<날짜>.html
"""
import base64
import html
import json
import posixpath
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MOCK = ROOT / "mockup"
e = html.escape

CSP = ("default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; "
       "font-src 'none'; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; "
       "worker-src 'none'; manifest-src 'none'; form-action 'none'; base-uri 'none'")

MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}


def data_uri(path, cache={}):
    if path not in cache:
        cache[path] = f"data:{MIME[path.suffix.lower()]};base64," + base64.b64encode(path.read_bytes()).decode()
    return cache[path]


def split_page(text):
    """페이지 HTML → (style, body 속성, body 내용). script 는 버린다(전역 스크립트가 대신함)."""
    style = "".join(re.findall(r"<style>(.*?)</style>", text, re.S))
    m = re.search(r"<body([^>]*)>(.*)</body>", text, re.S)
    body = re.sub(r"<script>.*?</script>", "", m.group(2), flags=re.S)
    return style, m.group(1), body


def main(date):
    brief = json.loads((ROOT / "data" / date / "brief.json").read_text(encoding="utf-8"))
    n = len(brief["stories"]) + 1

    # 원래 파일 경로 → 묶음 파일 안의 화면 이름
    routes = {"email/index.html": "email", "archive/index.html": "archive"}
    routes.update({f"archive/{date}/{i:02d}.html": f"card-{i:02d}" for i in range(1, n + 1)})

    def rewrite(body, page_path):
        base = posixpath.dirname(page_path)

        def fix_src(m):
            p = posixpath.normpath(posixpath.join(base, m.group(2)))
            return f'{m.group(1)}"{data_uri(MOCK / p)}"'

        def fix_href(m):
            attr_pre, url = m.group(1), m.group(2)
            if re.match(r"(?i)https?:|mailto:|//", url):
                return None  # 외부 링크: 아래에서 a 태그째 처리
            p = posixpath.normpath(posixpath.join(base, url))
            if p.endswith(".png"):
                return f'{attr_pre}"#" data-zoom="1"'
            if p in routes:
                return f'{attr_pre}"#{routes[p]}"'
            if re.search(rf"archive/{date}/\d\d\.html$", p):
                return f'{attr_pre}"#"'  # 첫 장의 '이전'·마지막 장의 '다음' (숨김 처리된 버튼)
            raise ValueError(f"알 수 없는 링크: {page_path} → {url}")

        body = re.sub(r'(<img[^>]*?\ssrc=)"([^"]+)"', fix_src, body)
        # 외부 링크는 <span> 으로 바꿔 누를 수 없게 한다.
        body = re.sub(r'<a\s[^>]*href="(?:https?:|mailto:|//)[^"]*"[^>]*>(.*?)</a>',
                      lambda m: f'<span class="ext" title="오프라인 시안: 외부 링크 비활성">{m.group(1)}</span>',
                      body, flags=re.S)
        body = re.sub(r'(\shref=)"([^"]+)"', lambda m: fix_href(m), body)
        body = body.replace(' target="_blank"', "").replace(' rel="noopener"', "")
        return body

    pages = {}
    for path, name in routes.items():
        style, body_attrs, body = split_page((MOCK / path).read_text(encoding="utf-8"))
        style = re.sub(r"\bbody\b", ".page", style)
        pages[name] = (style, body_attrs, rewrite(body, path))

    cover = data_uri(MOCK / f"archive/{date}/thumbs/01.jpg")
    hub_style = """
*{box-sizing:border-box}
.page{margin:0;background:#f4f6fb;color:#0E1630;font:16px/1.6 'Malgun Gothic','맑은 고딕',sans-serif;min-height:100vh}
header{background:#0E1630;color:#fff;padding:48px 6vw}
header .in{max-width:1000px;margin:auto;display:flex;gap:28px;align-items:center;flex-wrap:wrap}
header img{width:180px;height:180px;border-radius:14px;box-shadow:0 10px 30px #0008}
h1{font-size:40px;line-height:1.1;margin:0 0 10px}
header p{margin:0;color:#c5cde6}
main{max-width:1000px;margin:auto;padding:32px 6vw 40px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}
a.go{display:block;background:#fff;border:1px solid #dfe4f0;border-radius:14px;padding:22px;color:inherit;text-decoration:none}
a.go:hover,a.go:focus-visible{border-color:#3B6CF6;outline:none;box-shadow:0 0 0 3px #3B6CF633}
a.go b{display:block;font-size:20px;margin-bottom:6px}
a.go span{color:#55607a;font-size:15px}
a.go i{display:block;font-style:normal;color:#3B6CF6;font-weight:700;margin-top:14px}
footer{max-width:1000px;margin:auto;padding:0 6vw 40px;color:#55607a;font-size:14px}
"""
    hub_body = f"""
<header><div class="in"><img src="{cover}" alt="{e(brief["date_ko"])} 표지 카드">
<div><h1>데일리 AI 브리프 시안</h1><p>{e(brief["date_label"])} 카드 {n}장으로 만든 메일 본문과 아카이브 카드 뷰어 시안입니다.</p></div></div></header>
<main>
<a class="go" href="#email"><b>메일 본문</b><span>TOP STORY 1건을 자세히, 나머지는 제목만 보여 줍니다. 제목을 누르면 카드 뷰어로 이동합니다.</span><i>메일 시안 보기 →</i></a>
<a class="go" href="#card-01"><b>카드 뷰어</b><span>카드 {n}장을 원본 화질로 한 장씩 넘겨 봅니다. 키보드 ← → 로도 넘어갑니다. 카드를 누르면 원본 크기로 봅니다.</span><i>카드 뷰어 열기 →</i></a>
<a class="go" href="#archive"><b>아카이브 목록</b><span>날짜별 표지와 TOP 5 헤드라인을 모아 둔 목록입니다.</span><i>아카이브 보기 →</i></a>
</main>
<footer>이 파일은 인터넷 연결 없이 열리며, 외부로 데이터를 보내거나 받지 않습니다(보안 정책으로 차단).
원문 보기 등 외부 링크는 비활성화되어 있습니다. 실제 메일에서는 링크가 새 창으로 열립니다.</footer>
"""
    pages = {"home": (hub_style, "", hub_body), **pages}

    common_style = ".ext{opacity:.6;cursor:not-allowed}"
    templates = "\n".join(
        f'<template id="t-{name}"><style>{common_style}{style}</style>'
        f'<div class="page"{attrs}>{body}</div></template>'
        for name, (style, attrs, body) in pages.items())

    doc = f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>데일리 AI 브리프 시안 · {e(brief["date_label"])}</title>
<style>
html,body{{margin:0;padding:0}}
#zoom{{position:fixed;inset:0;background:rgba(5,8,18,.92);overflow:auto;display:none;cursor:zoom-out;z-index:10}}
#zoom.on{{display:block}}
#zoom img{{display:block;margin:24px auto;max-width:none}}
#zoom p{{position:fixed;top:10px;right:18px;margin:0;color:#c5cde6;font:14px 'Malgun Gothic',sans-serif}}
</style>
</head>
<body>
<div id="view"></div>
<div id="zoom"><p>원본 크기 · 누르거나 Esc 로 닫기</p><img alt=""></div>
{templates}
<script>
{{
  // 화면 전환: 주소의 #이름 에 맞는 template 을 shadow DOM 에 그린다 (외부 통신 없음).
  var host = document.getElementById('view');
  var root = host.attachShadow({{mode: 'open'}});
  var zoom = document.getElementById('zoom');
  var N = {n};
  function current() {{ return (location.hash || '#home').slice(1); }}
  function show() {{
    var t = document.getElementById('t-' + current()) || document.getElementById('t-home');
    root.replaceChildren(t.content.cloneNode(true));
    window.scrollTo(0, 0);
  }}
  root.addEventListener('click', function (ev) {{
    var a = ev.target.closest('a');
    if (!a) return;
    if (a.dataset.zoom) {{
      ev.preventDefault();
      var img = root.querySelector('.card img');
      zoom.querySelector('img').src = img.src;
      zoom.classList.add('on');
    }}
  }});
  zoom.addEventListener('click', function () {{ zoom.classList.remove('on'); }});
  document.addEventListener('keydown', function (ev) {{
    if (ev.key === 'Escape') {{ zoom.classList.remove('on'); return; }}
    var m = current().match(/^card-(\\d+)$/);
    if (!m || zoom.classList.contains('on')) return;
    var i = +m[1] + (ev.key === 'ArrowLeft' ? -1 : ev.key === 'ArrowRight' ? 1 : 0);
    if (i !== +m[1] && i >= 1 && i <= N) location.hash = 'card-' + String(i).padStart(2, '0');
  }});
  window.addEventListener('hashchange', show);
  show();
}}
</script>
</body>
</html>
"""
    # 검사: 외부로 나가는 href/src/url() 이 남아 있으면 실패
    leaks = re.findall(r'(?:href|src)\s*=\s*"(?:https?:)?//[^"]*"|url\(\s*["\']?(?:https?:)?//', doc)
    assert not leaks, f"외부 주소가 남아 있음: {leaks[:3]}"

    out = ROOT / "offline" / f"daily-ai-brief-{date}.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(doc, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size / 1e6:.1f} MB)")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "2026-12-11")
