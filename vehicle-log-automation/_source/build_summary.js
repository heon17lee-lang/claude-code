// 업무차량 운행일지 자동화 — 요약본(4장, 표지 없음) 생성 스크립트
// 디자인은 build_deck.js(설계안 v0.4)와 같은 테마·구성 요소를 사용
// 실행: NODE_PATH=<node_modules> node build_summary.js <out.pptx> && zip -dq <out.pptx> '*/'
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const lu = require("react-icons/lu");
const path = require("path");
const fs = require("fs");

const SKILL = process.env.PPTX_SKILL_DIR || "/root/.claude/skills/synced/c2f2588f-b095-42de-aa94-18387afb6d19_36827189-c837-439d-96ca-e5102b96421f/pptx";
const { applyTheme } = require(path.join(SKILL, "scripts/apply_theme.js"));
const OUT = process.argv[2] || "summary.pptx";
const IMG = path.join(__dirname, "summary_img");

const THEME = {
  name: "Vehicle Log Automation", headFontFace: "Pretendard", bodyFontFace: "Pretendard",
  colors: { dk1: "475467", lt1: "FFFFFF", dk2: "0F1B3D", lt2: "F2F4F7", accent1: "3E5BF2", accent2: "0E9384", accent3: "7A5AF8", accent4: "DC6803", accent5: "079455", accent6: "D92D20", hlink: "3E5BF2", folHlink: "7A5AF8" },
};
const HEX = THEME.colors;
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "업무차량 운행일지 자동화 요약";
pres.author = "BPO지원그룹";
pres.company = "BPO지원그룹";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor, S = pres.shapes;
const MX = 0.6, CW = 12.133, XR = MX + CW;

pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: MX, y: 0.42, w: 9, h: 0.28, fontSize: 12, bold: true, color: C.accent1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.72, w: CW, h: 0.64, fontSize: 30, bold: true, color: C.text2, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "sub", type: "body", x: MX, y: 1.38, w: CW, h: 0.4, fontSize: 16, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "업무차량 운행일지 자동화  ·  BPO지원그룹", options: { x: MX, y: 7.0, w: 6, h: 0.28, fontSize: 10, color: C.text1, margin: 0, valign: "middle" } } },
  ],
  slideNumber: { x: 12.133, y: 7.0, w: 0.6, h: 0.28, fontSize: 10, color: C.text1, align: "right" },
});

let N = 0;
const nm = (p) => `${p}-${++N}`;
const run = (text, options = {}) => ({ text, options });
const cache = {};
async function icon(name, hex) {
  const k = name + hex;
  if (!cache[k]) {
    if (!lu[name]) throw new Error("icon not found: " + name);
    const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(lu[name], { size: 256, color: "#" + hex }));
    cache[k] = "image/png;base64," + (await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer()).toString("base64");
  }
  return cache[k];
}
const txt = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, valign: "middle", fontSize: 14, color: C.text1, objectName: nm("text"), ...o });
function box(s, x, y, w, h, o = {}) {
  s.addShape(S.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: o.r != null ? o.r : 0.14,
    fill: { color: o.fill || C.background1, ...(o.transparency != null ? { transparency: o.transparency } : {}) },
    line: o.line === false ? { type: "none" } : o.line || { color: C.text1, transparency: 84, width: 0.75 },
    objectName: nm(o.name || "card"),
  });
}
async function iconSq(s, ic, x, y, d, fill, o = {}) {
  s.addShape(o.dot ? S.OVAL : S.ROUNDED_RECTANGLE, { x, y, w: d, h: d, ...(o.dot ? {} : { rectRadius: d * 0.24 }), fill: { color: fill }, line: { type: "none" }, objectName: nm("icon-bg") });
  const k = d * 0.54;
  s.addImage({ data: await icon(ic, HEX.lt1), x: x + (d - k) / 2, y: y + (d - k) / 2, w: k, h: k, altText: o.alt || "아이콘", objectName: nm("icon") });
}
const pill = (s, t, x, y, w, h, o = {}) => s.addText(t, { x, y, w, h, shape: S.ROUNDED_RECTANGLE, rectRadius: h / 2, fill: { color: o.fill || C.accent1, ...(o.transparency != null ? { transparency: o.transparency } : {}) }, line: { type: "none" }, color: o.color || C.background1, fontSize: o.fs || 12, bold: true, align: "center", valign: "middle", margin: 0, objectName: nm("pill") });
const badge = (s, n, x, y, d, fill) => s.addText(String(n), { x, y, w: d, h: d, shape: S.OVAL, fill: { color: fill || C.accent1 }, line: { type: "none" }, color: C.background1, fontSize: 14, bold: true, align: "center", valign: "middle", margin: 0, objectName: nm("badge") });
function slide(kicker, title, sub, notes) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "요약" });
  s.addText("업무차량 운행일지 자동화  ·  " + kicker, { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  s.addText(sub, { placeholder: "sub" });
  s.addNotes(notes);
  return s;
}

async function build() {
  pres.addSection({ title: "요약" });

  // 1. 배경
  {
    const s = slide("배경", "공유하던 운행 정보를 운행일지로 자동 정리합니다", "AI 사진 판독을 결합한 업무 자동화로, 차량 9대의 기록을 한곳에 모읍니다",
      "지금도 운행하는 분들이 단체톡방에 마지막 주행거리 같은 정보를 공유하고 있습니다. 다만 이를 모아 정리할 전담 인원이 현재 없습니다. 그래서 반납할 때 사진 몇 장만 남기면 운행일지까지 자동으로 정리되게 하려고 합니다. 대상은 사내물류 5대와 업무차량 4대, 모두 9대입니다.");
    const y = 2.05, h = 2.95, w = 5.62, x2 = XR - w;
    const cols = [
      [MX, "지금", C.text2, { fill: C.background2, line: false }, [["LuMessagesSquare", "단체톡방에 마지막 주행거리 등을 공유"], ["LuKeyRound", "차 키와 주차 위치는 이용자끼리 연락"], ["LuClipboardList", "모아서 정리할 전담 인원은 현재 없음"]]],
      [x2, "앞으로", C.accent1, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1.25 } }, [["LuCamera", "반납할 때 사진 2~3장과 주차 위치만"], ["LuFileCheck", "규칙을 통과하면 운행일지에 자동 기록"], ["LuUserCheck", "담당자는 확인이 필요한 건과 월 마감만"]]],
    ];
    for (const [x, head, col, o, items] of cols) {
      box(s, x, y, w, h, { ...o, name: "compare" });
      txt(s, head, { x: x + 0.3, y: y + 0.2, w: 3, h: 0.42, fontSize: 20, bold: true, color: col });
      for (let i = 0; i < 3; i++) {
        const iy = y + 0.78 + i * 0.68;
        await iconSq(s, items[i][0], x + 0.3, iy, 0.5, col);
        txt(s, items[i][1], { x: x + 1.0, y: iy, w: w - 1.15, h: 0.5, fontSize: 16, bold: true, color: C.text2 });
      }
    }
    await iconSq(s, "LuChevronRight", 6.667 - 0.22, y + h / 2 - 0.22, 0.44, C.accent1, { dot: true });

    txt(s, "대상 차량", { x: MX, y: 5.28, w: 2.2, h: 0.32, fontSize: 14, bold: true, color: C.text2 });
    txt(s, [run("9", { fontSize: 48, bold: true, color: C.accent1 }), run(" 대", { fontSize: 20, bold: true, color: C.text2 })], { x: MX, y: 5.62, w: 1.9, h: 0.95 });
    const kinds = [["LuTruck", C.accent4, "사내물류 5대", "카니발 2 · 스타리아 2 · 레이 1", "거의 매일 운행"], ["LuCar", C.accent2, "업무차량 4대", "스포티지 2 · 셀토스 1 · 티볼리 1", "예약해서 이용"]];
    for (let i = 0; i < 2; i++) {
      const cx = 2.7 + i * 5.1165, cw = 4.9165;
      const [ic, col, a, b, c] = kinds[i];
      box(s, cx, 5.28, cw, 1.32, { name: "fleet" });
      await iconSq(s, ic, cx + 0.28, 5.62, 0.64, col);
      txt(s, a, { x: cx + 1.18, y: 5.44, w: 2.1, h: 0.38, fontSize: 18, bold: true, color: C.text2 });
      txt(s, b, { x: cx + 1.18, y: 5.82, w: 3.6, h: 0.3, fontSize: 14 });
      txt(s, c, { x: cx + 1.18, y: 6.12, w: 3.6, h: 0.3, fontSize: 14 });
    }
  }

  // 2. 새 방식
  {
    const s = slide("새 방식", "운행자는 사진만 남기고, 정리는 시스템이 합니다", "사내물류 차량은 예약 없이, 운전 담당이 하루 시작과 끝만 남기면 됩니다",
      "업무차량은 네 단계로 이어집니다. 빈 시간만 골라 예약하고, 반납할 때 계기판과 주차 사진을 찍습니다. 시스템이 사진 속 숫자를 읽고 규칙으로 검사해 자동으로 기록하고, 관리 담당자는 확인이 필요한 건만 봅니다. 주행거리는 목적지로 미리 계산한 예상값과 사진값을 비교해 확인합니다. 기록에는 항상 사진값을 씁니다.");
    const steps = [
      ["LuCalendarCheck", C.accent1, "예약", "운행자", "빈 시간만 골라\n겹치지 않게 예약"],
      ["LuCamera", C.accent2, "반납", "운행자", "계기판 · 주차 사진 찍고\n주차 위치 선택"],
      ["LuFileCheck", C.accent3, "자동 기록", "시스템", "AI가 사진 속 값을 읽고\n규칙으로 검사해 기록"],
      ["LuUserCheck", C.accent4, "확인 · 마감", "관리 담당자", "확인이 필요한 건만 보고\n월말에 마감"],
    ];
    const w = 2.76, gap = (CW - 4 * w) / 3, y = 2.05, h = 2.35;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + gap), [ic, col, a, who, d] = steps[i];
      box(s, x, y, w, h, { name: "step" });
      await iconSq(s, ic, x + 0.24, y + 0.24, 0.62, col);
      pill(s, who, x + w - 1.36, y + 0.38, 1.12, 0.34, { fill: col, transparency: 88, color: col });
      txt(s, `${i + 1}. ${a}`, { x: x + 0.24, y: y + 1.02, w: w - 0.4, h: 0.42, fontSize: 20, bold: true, color: C.text2 });
      txt(s, d, { x: x + 0.24, y: y + 1.48, w: w - 0.34, h: 0.64, fontSize: 14, valign: "top" });
      if (i < 3) s.addImage({ data: await icon("LuChevronRight", HEX.dk1), x: x + w + (gap - 0.26) / 2, y: y + h / 2 - 0.13, w: 0.26, h: 0.26, altText: "다음 단계", objectName: nm("icon") });
    }
    box(s, MX, 4.68, CW, 1.98, { fill: C.background2, line: false, name: "example" });
    txt(s, [run("예시  ", { bold: true, color: C.accent1 }), run("주행거리는 목적지로 계산한 예상값과 사진값을 비교해 확인합니다", { bold: true, color: C.text2 })], { x: 0.9, y: 4.82, w: 11.5, h: 0.36, fontSize: 16 });
    const eq = [["12,340", "출발 누계", C.text2, 1.75], ["+", 0], ["48 km", "예상 거리", C.text2, 1.75], ["=", 0], ["12,388", "예상 누계", C.accent1, 1.75], ["비교", 1], ["12,391", "사진 판독", C.accent2, 1.75], ["→", 0], ["차이 3 km", "비슷하므로 자동 기록", C.accent5, 2.713]];
    let x = 0.9;
    for (const e of eq) {
      if (e.length === 2) { const ow = e[1] ? 0.62 : 0.4; txt(s, e[0], { x, y: 5.32, w: ow, h: 0.8, fontSize: e[1] ? 14 : 20, bold: true, align: "center" }); x += ow; continue; }
      const [a, b, col, bw] = e;
      box(s, x, 5.32, bw, 0.8, { r: 0.1, name: "value", ...(col === C.accent5 ? { line: { color: C.accent5, width: 1.25 } } : {}) });
      txt(s, a, { x, y: 5.36, w: bw, h: 0.42, fontSize: 20, bold: true, color: col, align: "center" });
      txt(s, b, { x, y: 5.76, w: bw, h: 0.28, fontSize: 12, align: "center" });
      x += bw;
    }
    txt(s, "차이가 20 km와 예상 거리의 30% 중 큰 값을 넘으면 관리 담당자가 확인합니다. 기록에는 항상 사진값을 씁니다.", { x: 0.9, y: 6.24, w: 11.5, h: 0.3, fontSize: 12 });
  }

  // 3. 화면
  {
    const s = slide("화면 예시", "휴대폰으로 예약 · 반납하고, PC에서 확인합니다", "앱 설치 없이 웹 주소로 접속합니다",
      "실제 화면 시안입니다. 휴대폰에서 빈 시간을 골라 예약하고, 반납할 때 계기판을 찍으면 숫자를 읽어 줍니다. 마지막에 예상값과 사진값을 비교해 확정합니다. 관리 담당자는 PC에서 차량별 운행일지를 확인하고 월 마감과 엑셀 내보내기를 합니다. 화면 속 인물과 차량번호, 수치는 모두 가상입니다.");
    const ph = 4.05, pw = ph * 902 / 1930, y = 2.0;
    box(s, MX, 1.98, 6.46, 4.76, { fill: C.background2, line: false, name: "stage" });
    const cap = ["예약", "계기판 촬영", "확인 · 반납"], g = (6.46 - 3 * pw) / 4;
    for (let i = 0; i < 3; i++) {
      const x = MX + g + i * (pw + g);
      s.addImage({ path: path.join(IMG, `phone${i + 1}.png`), x, y: y + 0.14, w: pw, h: ph, altText: `휴대폰 화면 시안: ${cap[i]}`, objectName: nm("screen") });
      txt(s, cap[i], { x: x - 0.1, y: 6.28, w: pw + 0.2, h: 0.36, fontSize: 14, bold: true, color: C.text2, align: "center" });
    }
    const bx = MX + 6.46 + 0.24, bw = XR - bx;
    box(s, bx, 1.98, bw, 4.76, { fill: C.background2, line: false, name: "stage" });
    const iw = bw - 0.52, ih = iw * 1392 / 2078, bar = 0.32, wy = y + 0.14 + (ph - ih - bar - 0.08) / 2;
    box(s, bx + 0.18, wy, bw - 0.36, ih + bar + 0.08, { fill: C.text2, line: false, r: 0.1, name: "window" });
    txt(s, "운행일지 관리 화면", { x: bx + 0.34, y: wy, w: 3, h: bar, fontSize: 11, bold: true, color: C.background1 });
    s.addImage({ path: path.join(IMG, "console.png"), x: bx + 0.26, y: wy + bar, w: iw, h: ih, altText: "PC 관리 화면 시안: 월별 운행일지", objectName: nm("screen") });
    txt(s, "운행일지 확인 · 월 마감 · 엑셀 내보내기", { x: bx, y: 6.28, w: bw, h: 0.36, fontSize: 14, bold: true, color: C.text2, align: "center" });
    txt(s, "※ 화면 시안이며 인물 · 차량번호 · 수치는 가상 데이터입니다", { x: 7.0, y: 7.0, w: 5.0, h: 0.28, fontSize: 10, align: "right" });
  }

  // 4. 추진 계획
  {
    const s = slide("추진 계획", "먼저 만들어 5대로 검증하고, 9대로 넓힙니다", "효과가 확인된 기능만 골라 사내 총무 앱 '총무타임'으로 옮기는 방안을 협의합니다",
      "추진은 세 단계입니다. BPO지원그룹이 먼저 프로토타입을 만들고, 기흥/화성 5대로 2주 동안 검증한 뒤 9대로 넓힙니다. 효과가 확인된 기능만 골라 기업부설연구소와 총무타임 이관을 협의하겠습니다. 요청드릴 사항은 세 가지입니다. 프로토타입 제작 진행, 확인과 월 마감을 맡을 관리 담당자 한 분 지정, 그리고 1차 파일럿 대상 확정입니다.");
    const st = [
      ["1단계", C.accent1, "설계 · 프로토타입", "약 7주", "BPO지원그룹이\n설계하고 직접 제작"],
      ["2단계", C.accent2, "파일럿 검증", "약 8주", "1차 기흥/화성 5대 2주\n→ 2차 9대 전체"],
      ["3단계", C.accent3, "총무타임 이관 협의", "파일럿 이후", "기업부설연구소와\n검증된 기능만 협의"],
    ];
    const w = 3.75, gap = (CW - 3 * w) / 2, y = 2.05, h = 1.98;
    for (let i = 0; i < 3; i++) {
      const x = MX + i * (w + gap), [n, col, a, t, d] = st[i];
      box(s, x, y, w, h, { name: "phase" });
      pill(s, n, x + 0.24, y + 0.22, 0.86, 0.34, { fill: col, fs: 13 });
      txt(s, t, { x: x + w - 1.74, y: y + 0.22, w: 1.5, h: 0.34, fontSize: 14, bold: true, color: col, align: "right" });
      txt(s, a, { x: x + 0.24, y: y + 0.7, w: w - 0.4, h: 0.42, fontSize: 20, bold: true, color: C.text2 });
      txt(s, d, { x: x + 0.24, y: y + 1.17, w: w - 0.4, h: 0.6, fontSize: 14, valign: "top" });
      if (i < 2) await iconSq(s, "LuChevronRight", x + w + (gap - 0.34) / 2, y + h / 2 - 0.17, 0.34, C.accent1, { dot: true });
    }
    box(s, MX, 4.32, CW, 2.34, { fill: C.text2, line: false, name: "ask-panel" });
    txt(s, "요청 사항", { x: 0.9, y: 4.5, w: 4, h: 0.4, fontSize: 18, bold: true, color: C.background1 });
    const ask = [["프로토타입 제작 진행", "BPO지원그룹이 설계부터\n파일럿까지 맡아 진행"], ["관리 담당자 1명 지정", "확인과 월 마감 담당\n(현재 비어 있는 역할)"], ["1차 파일럿 대상 확정", "기흥/화성 5대 · 2주\n시작일과 운전 담당 배정"]];
    const aw = 3.7, ag = (CW - 0.6 - 3 * aw) / 2;
    for (let i = 0; i < 3; i++) {
      const x = 0.9 + i * (aw + ag);
      box(s, x, 5.04, aw, 1.38, { fill: C.background1, transparency: 90, line: false, r: 0.12, name: "ask" });
      badge(s, i + 1, x + 0.2, 5.2, 0.38);
      txt(s, ask[i][0], { x: x + 0.72, y: 5.2, w: aw - 0.8, h: 0.38, fontSize: 16, bold: true, color: C.background1 });
      txt(s, ask[i][1], { x: x + 0.72, y: 5.64, w: aw - 0.8, h: 0.6, fontSize: 14, color: C.background2, valign: "top" });
    }
    txt(s, "※ 기간은 1인 제작 기준 추정이며, 운행 일정에 따라 달라질 수 있습니다", { x: 5.6, y: 7.0, w: 6.4, h: 0.28, fontSize: 10, align: "right" });
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  // 맞춤법 검사 언어를 한국어로
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const zip = await JSZip.loadAsync(fs.readFileSync(OUT));
  for (const name of Object.keys(zip.files)) {
    if (/^ppt\/(slides|slideLayouts|slideMasters|notesSlides)\/[^/]+\.xml$/.test(name)) zip.file(name, (await zip.file(name).async("string")).replace(/lang="en-US"/g, 'lang="ko-KR"'));
  }
  fs.writeFileSync(OUT, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("wrote", OUT);
}
build().catch((e) => { console.error(e); process.exit(1); });
