// 업무차량 운행일지 자동화 설계안 — pptxgenjs 생성 스크립트
// 실행: npm i pptxgenjs react-icons react react-dom sharp 후
//       NODE_PATH=<node_modules> node build_deck.js <out.pptx> && zip -dq <out.pptx> '*/'
// 한글 글꼴: 맑은 고딕 (테마 동아시아 글꼴로 지정)
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const lu = require("react-icons/lu");
const path = require("path");
const fs = require("fs");

// pptx 스킬 디렉터리(apply_theme.js 위치). 다른 환경에서는 PPTX_SKILL_DIR로 지정
const SKILL = process.env.PPTX_SKILL_DIR || "/root/.claude/skills/synced/c2f2588f-b095-42de-aa94-18387afb6d19_36827189-c837-439d-96ca-e5102b96421f/pptx";
const { applyTheme } = require(path.join(SKILL, "scripts/apply_theme.js"));

const OUT = process.argv[2] || "deck.pptx";

const THEME = {
  name: "Vehicle Log",
  headFontFace: "맑은 고딕",
  bodyFontFace: "맑은 고딕",
  colors: {
    dk1: "1B2430", lt1: "FFFFFF", dk2: "26323F", lt2: "EEF2F5",
    accent1: "F2B200", accent2: "1F7A8C", accent3: "5B6B7B", accent4: "D9534F",
    accent5: "3E8E5E", accent6: "AEB8C2", hlink: "1F7A8C", folHlink: "5B6B7B",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "업무차량 운행일지 자동화 설계안";
pres.subject = "모바일 웹앱·경로 예측·사진 OCR 기반 차량 일지 자동화 설계 및 추진 계획";
pres.author = "기획/설계 담당";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const S = pres.shapes;

const MX = 0.6;
const CW = 12.133;
const FOOT = "업무차량 운행일지 자동화 설계안";

// ---------- icons ----------
const iconCache = {};
async function icon(name, hex, px = 256) {
  const key = `${name}-${hex}`;
  if (iconCache[key]) return iconCache[key];
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(lu[name], { size: px, color: "#" + hex }));
  const buf = await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer();
  iconCache[key] = "image/png;base64," + buf.toString("base64");
  return iconCache[key];
}

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "COVER",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.35, w: 6.9, h: 1.5, fontSize: 44, bold: true, color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.95, w: 6.9, h: 0.9, fontSize: 18, color: C.background2, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.82, w: CW, h: 0.72, fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: MX, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.accent3, margin: 0 } } },
  ],
  slideNumber: { x: 12.233, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent3, align: "right" },
});
pres.defineSlideMaster({
  title: "DIVIDER",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.6, w: 11.7, h: 1.1, fontSize: 40, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.8, w: 11.7, h: 1.2, fontSize: 16, color: C.background2, valign: "top", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.233, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "CLOSING",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.82, w: CW, h: 0.72, fontSize: 30, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.233, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
});

// ---------- helpers ----------
let N = 0;
const nm = (p) => `${p}-${++N}`;

function txt(slide, text, o) {
  slide.addText(text, { isTextBox: true, margin: 0, valign: "top", fontSize: 14, color: C.text1, objectName: nm("text"), ...o });
}
function box(slide, o) {
  const { x, y, w, h, fill = C.background2, transparency, line, r = 0.08, shadow, name } = o;
  const opts = { x, y, w, h, rectRadius: r, fill: { color: fill, ...(transparency != null ? { transparency } : {}) }, line: line || { type: "none" }, objectName: nm(name || "box") };
  if (shadow) opts.shadow = { type: "outer", color: "000000", blur: 8, offset: 2, angle: 90, opacity: 0.14 };
  slide.addShape(S.ROUNDED_RECTANGLE, opts);
}
function rect(slide, o) {
  const { x, y, w, h, fill = C.background2, transparency, line, name } = o;
  slide.addShape(S.RECTANGLE, { x, y, w, h, fill: { color: fill, ...(transparency != null ? { transparency } : {}) }, line: line || { type: "none" }, objectName: nm(name || "rect") });
}
// 주차 기둥 표지 모티프: 앰버 바탕 + 진한 굵은 글씨
function tag(slide, text, x, y, w = 0.5, h = 0.3, fs = 11, o = {}) {
  slide.addText(text, { x, y, w, h, shape: S.ROUNDED_RECTANGLE, rectRadius: 0.05, fill: { color: o.fill || C.accent1 }, color: o.color || C.text1, fontSize: fs, bold: true, align: "center", valign: "middle", margin: 0, objectName: nm("tag") });
}
function chip(slide, text, x, y, w, h, fill, color, fs = 11, o = {}) {
  slide.addText(text, { x, y, w, h, shape: S.ROUNDED_RECTANGLE, rectRadius: o.r != null ? o.r : 0.05, fill: { color: fill, ...(o.transparency != null ? { transparency: o.transparency } : {}) }, line: o.line || { type: "none" }, color, fontSize: fs, bold: o.bold !== false, align: o.align || "center", valign: "middle", margin: o.margin != null ? o.margin : 0, objectName: nm("chip") });
}
function section(slide, no, name) {
  tag(slide, no, MX, 0.42, no.length > 2 ? 0.7 : 0.5, 0.3, 11);
  txt(slide, name, { x: MX + (no.length > 2 ? 0.82 : 0.62), y: 0.42, w: 6, h: 0.3, fontSize: 12, bold: true, color: C.accent3, valign: "middle", objectName: nm("section-name") });
}
async function iconCircle(slide, iconName, x, y, d, bg, iconHex, o = {}) {
  slide.addShape(S.OVAL, { x, y, w: d, h: d, fill: { color: bg, ...(o.transparency != null ? { transparency: o.transparency } : {}) }, line: { type: "none" }, objectName: nm("icon-bg") });
  const s = d * 0.56;
  slide.addImage({ data: await icon(iconName, iconHex), x: x + (d - s) / 2, y: y + (d - s) / 2, w: s, h: s, altText: "아이콘", objectName: nm("icon") });
}
async function iconImg(slide, iconName, x, y, s, hex) {
  slide.addImage({ data: await icon(iconName, hex), x, y, w: s, h: s, altText: "아이콘", objectName: nm("icon") });
}
function arrowR(slide, x, y, w, color = C.accent3, width = 1.75) {
  slide.addShape(S.LINE, { x, y, w, h: 0, line: { color, width, endArrowType: "triangle" }, objectName: nm("arrow") });
}
function arrowD(slide, x, y, h, color = C.accent3, width = 1.75) {
  slide.addShape(S.LINE, { x, y, w: 0, h, line: { color, width, endArrowType: "triangle" }, objectName: nm("arrow") });
}
function chevron(slide, x, y, w, h, color = C.accent6) {
  slide.addShape(S.CHEVRON, { x, y, w, h, fill: { color }, line: { type: "none" }, objectName: nm("chevron") });
}
function newContent(sectionTitle, no, secName, title) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle });
  section(s, no, secName);
  s.addText(title, { placeholder: "title" });
  return s;
}
const run = (text, options = {}) => ({ text, options });

async function build() {
  // =====================================================================
  // 1. 표지
  // =====================================================================
  pres.addSection({ title: "보고 개요" });
  {
    const s = pres.addSlide({ masterName: "COVER", sectionTitle: "보고 개요" });
    tag(s, "설계안 보고", 0.8, 1.75, 1.35, 0.36, 13);
    s.addText("업무차량 운행일지 자동화", { placeholder: "title" });
    s.addText("모바일 웹앱 · 경로 예측 · 사진 OCR 기반\n설계안 및 추진 계획", { placeholder: "body" });
    txt(s, "2026. 12. 15   |   OO본부 OO팀", { x: 0.8, y: 5.55, w: 6.5, h: 0.35, fontSize: 14, color: C.accent6 });

    // 휴대폰 모형 + 사진 3장 판독 카드
    const px = 8.75, py = 0.95, pw = 3.3, ph = 5.65;
    box(s, { x: px, y: py, w: pw, h: ph, fill: C.text1, r: 0.35, name: "phone-frame" });
    box(s, { x: px + 0.14, y: py + 0.4, w: pw - 0.28, h: ph - 0.75, fill: C.background1, r: 0.12, name: "phone-screen" });
    box(s, { x: px + pw / 2 - 0.45, y: py + 0.14, w: 0.9, h: 0.13, fill: C.accent3, r: 0.06, name: "phone-notch" });
    txt(s, "확인 후 제출", { x: px + 0.35, y: py + 0.55, w: 2.6, h: 0.35, fontSize: 14, bold: true });
    const cards = [
      ["LuGauge", "계기판", "12,391 km", "도착누계"],
      ["LuSquareParking", "주차 기둥", "OO주차장 B2 A-04", "주차"],
      ["LuReceipt", "주유 영수증", "72,000원 · 11:42", "주유대장"],
    ];
    let cy = py + 1.05;
    for (const [ic, label, val, field] of cards) {
      box(s, { x: px + 0.3, y: cy, w: pw - 0.6, h: 1.05, fill: C.background2, r: 0.08, name: "cover-card" });
      await iconCircle(s, ic, px + 0.42, cy + 0.2, 0.62, C.accent1, HEX.dk1);
      txt(s, [run(label, { fontSize: 11, color: C.accent3, breakLine: true }), run(val, { fontSize: 13, bold: true })], { x: px + 1.15, y: cy + 0.2, w: 1.95, h: 0.7 });
      cy += 1.2;
    }
    chip(s, "그룹웨어에 제출", px + 0.3, py + ph - 1.0, pw - 0.6, 0.48, C.accent1, C.text1, 14);
    s.addNotes("업무차량 운행일지 자동화 설계안을 보고드립니다. 핵심은 운전자가 휴대폰으로 출발 때 목적지만 입력하고, 반납 때 계기판·주차 기둥·주유 영수증 사진을 찍으면 일지가 채워지는 구조입니다. 오늘은 설계안과 추진 계획, 그리고 결정이 필요한 사항을 말씀드리겠습니다.");
  }

  // =====================================================================
  // 2. 보고 요약
  // =====================================================================
  {
    const s = newContent("보고 개요", "00", "보고 요약", "사진 3장과 확인 한 번으로 차량 일지를 끝냅니다");
    const rows = [
      ["LuCircleAlert", HEX.accent4, "문제", "도착누계·주차 위치·주유 내역을 운행이 끝난 뒤\n사무실에서 수기로 옮겨 적습니다. 도착누계를 잘못 적으면\n다음 사용자의 출발누계까지 함께 틀어집니다."],
      ["LuWandSparkles", HEX.accent2, "해결", "출발 때 목적지를 입력하면 도착누계를 미리 계산하고,\n반납 때 계기판·기둥·영수증을 찍으면 OCR이 값을 채웁니다.\n사용자가 확인하면 그룹웨어에 바로 등록됩니다."],
      ["LuGavel", HEX.dk2, "요청", "① 추진 승인 및 개발 부서 지정   ② 그룹웨어 연동 방식 IT 협의\n③ 지도·OCR 외부 API 보안성 검토   ④ 파일럿 대상 선정"],
    ];
    const ys = [1.85, 3.55, 5.25];
    for (let i = 0; i < 3; i++) {
      const [ic, hx, head, body] = rows[i];
      await iconCircle(s, ic, MX, ys[i] + 0.05, 0.62, C.background2, hx);
      txt(s, head, { x: 1.45, y: ys[i] + 0.05, w: 6.3, h: 0.36, fontSize: 18, bold: true });
      txt(s, body, { x: 1.45, y: ys[i] + 0.48, w: 6.3, h: 0.95, fontSize: 14, color: C.text1, paraSpaceAfter: 2 });
    }
    const stats = [
      ["11 → 3", "사용자가 직접 입력하는 항목", "사용목적·목적지·경유지만 남김"],
      ["3장", "반납 시 촬영 사진", "계기판 · 주차 기둥 · 주유 영수증"],
      ["월 4만원 이내", "예상 OCR 비용 (가정: 차량 10대)", "지도·경로 API는 무료 이용량 범위"],
    ];
    for (let i = 0; i < 3; i++) {
      box(s, { x: 8.3, y: ys[i], w: 4.433, h: 1.45, fill: C.background2, name: "stat" });
      txt(s, stats[i][0], { x: 8.55, y: ys[i] + 0.14, w: 4.0, h: 0.62, fontSize: 32, bold: true, color: C.accent2 });
      txt(s, [run(stats[i][1], { bold: true, breakLine: true }), run(stats[i][2], { color: C.accent3, fontSize: 12 })], { x: 8.55, y: ys[i] + 0.78, w: 4.0, h: 0.6, fontSize: 13 });
    }
    s.addNotes("요약입니다. 현재는 운행이 끝난 뒤 사무실에서 도착누계, 주차 위치, 주유 내역을 수기로 옮겨 적고 있어 오기재가 다음 사용자에게 연쇄됩니다. 모바일 웹앱으로 출발 시 목적지만 입력하면 도착누계를 미리 예측하고, 반납 시 사진 3장을 OCR로 판독해 값을 채웁니다. 최종 확인은 사람이 합니다. 사용자가 직접 입력하는 항목은 11개에서 3개로 줄고, 운영비는 지도 API 무료 범위와 OCR 월 4만원 이내로 예상합니다. 결정 요청 사항은 마지막 장에서 다시 말씀드리겠습니다.");
  }

  // =====================================================================
  // 3. 현행 프로세스
  // =====================================================================
  pres.addSection({ title: "현황" });
  {
    const s = newContent("현황", "01", "현황 분석", "일지는 운행이 끝난 뒤 수기로 몰아서 작성합니다");
    const steps = [
      ["01", "차량 예약", "그룹웨어 예약 메뉴에서\n날짜·시간 드롭다운 선택\n08:00~20:00, 30분 단위"],
      ["02", "운행", "계기판 누적거리와\n주차 위치는 기억이나\n메모에 의존"],
      ["03", "차량 일지 등록", "예약정보 선택 → 일부 자동\n사용목적·목적지·경유지\n도착누계·주차는 수기 입력"],
      ["04", "주유대장·사진", "주유일시(날짜·시·분)와\n금액을 영수증 보며 입력\n사진추가 후 저장"],
    ];
    const w = 2.7, gap = (CW - 4 * w) / 3;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + gap);
      box(s, { x, y: 1.8, w, h: 2.25, fill: C.background2, name: "step" });
      tag(s, steps[i][0], x + 0.22, 2.0, 0.5, 0.3, 11);
      txt(s, steps[i][1], { x: x + 0.22, y: 2.42, w: w - 0.4, h: 0.4, fontSize: 17, bold: true });
      txt(s, steps[i][2], { x: x + 0.22, y: 2.88, w: w - 0.35, h: 1.1, fontSize: 13, color: C.accent3 });
      if (i < 3) chevron(s, x + w + gap / 2 - 0.13, 2.75, 0.26, 0.38, C.accent6);
    }
    txt(s, "문제점", { x: MX, y: 4.35, w: 3, h: 0.35, fontSize: 15, bold: true, color: C.accent4 });
    const pains = [
      ["누계 연쇄 오류", "직전 일지의 도착누계가\n다음 사용자 출발누계로\n그대로 이어짐"],
      ["주차 위치 누락", "자유 텍스트라 생략·모호\n다음 이용자가 차량을\n직접 찾아야 함"],
      ["주유 입력 번거로움", "드롭다운 3개와 금액을\n영수증 보며 직접 입력"],
      ["작성 지연·미제출", "복귀 후 몰아서 작성\n출발누계 공백·사진 생략"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + gap);
      box(s, { x, y: 4.8, w, h: 1.95, fill: C.background1, line: { color: HEX.accent6, width: 0.75 }, name: "pain" });
      await iconCircle(s, "LuTriangleAlert", x + 0.22, 5.0, 0.48, C.accent4, HEX.lt1, { transparency: 0 });
      txt(s, pains[i][0], { x: x + 0.82, y: 5.0, w: w - 0.95, h: 0.48, fontSize: 15, bold: true, valign: "middle" });
      txt(s, pains[i][1], { x: x + 0.22, y: 5.65, w: w - 0.4, h: 0.95, fontSize: 13, color: C.accent3 });
    }
    s.addNotes("현행 프로세스입니다. 그룹웨어에서 예약하고, 운행한 뒤, 차량 일지와 주유대장을 등록합니다. 예약정보를 선택하면 운전자·부서·일시·출발누계는 자동으로 들어가지만, 사용목적·목적지·경유지·도착누계·주차·주유 내역은 모두 수기입니다. 특히 출발누계는 직전 사용자의 도착누계를 그대로 가져오기 때문에 한 번 잘못 적으면 연쇄적으로 틀어집니다.");
  }

  // =====================================================================
  // 4. 입력 항목 분석
  // =====================================================================
  {
    const s = newContent("현황", "01", "현황 분석", "수기 입력 11개 중 8개를 자동으로 채웁니다");
    const w = (CW - 2 * 0.35) / 3;
    const cols = [
      { x: MX, fill: C.background2, tFill: C.accent3, tColor: C.background1, head: "그룹웨어가 이미 자동 입력", num: "7개", numColor: C.accent3,
        items: [["운전자", "예약자 정보"], ["부서", "예약자 소속"], ["출발일시 · 도착일시", "예약 시간 기준"], ["출발누계", "직전 일지 도착누계"], ["거리", "도착누계 − 출발누계"], ["지불방법", "기본값 '법인카드'"]] },
      { x: MX + w + 0.35, fill: C.accent1, transparency: 85, tFill: C.accent1, tColor: C.text1, head: "앱이 자동으로 채움", num: "8개", numColor: C.text1,
        items: [["예약정보", "오늘 내 예약 자동 매칭"], ["도착누계", "경로 예측 → 계기판 OCR"], ["주차", "고정 주차장명 + 기둥 OCR"], ["주유일시 (날짜·시·분)", "영수증 OCR 일시 분해"], ["주유금액", "영수증 OCR 결제 총액"], ["사진첨부", "촬영 사진 자동 첨부"]] },
      { x: MX + 2 * (w + 0.35), fill: C.background2, tFill: C.accent5, tColor: C.background1, head: "사용자 입력 (간소화)", num: "3개", numColor: C.accent5,
        items: [["사용목적", "최근 선택값을 기본으로"], ["목적지", "장소 검색 1회"], ["경유지", "있을 때만 장소 검색"]] },
    ];
    for (const c of cols) {
      box(s, { x: c.x, y: 1.8, w, h: 4.85, fill: c.fill, transparency: c.transparency, name: "col" });
      chip(s, c.head, c.x + 0.25, 2.0, w - 0.5, 0.42, c.tFill, c.tColor, 14);
      txt(s, c.num, { x: c.x + 0.25, y: 2.55, w: 2, h: 0.75, fontSize: 40, bold: true, color: c.numColor });
      let y = 3.45;
      for (const [k, v] of c.items) {
        if (v) {
          txt(s, [run(k, { bold: true, breakLine: true }), run(v, { fontSize: 12, color: C.accent3 })], { x: c.x + 0.3, y, w: w - 0.55, h: 0.5, fontSize: 14 });
        } else {
          txt(s, k, { x: c.x + 0.3, y, w: w - 0.55, h: 0.5, fontSize: 14, bold: true, valign: "top" });
        }
        y += 0.53;
      }
    }
    txt(s, "※ '주유일시'는 날짜·시·분 드롭다운 3개를 1개 항목으로 표시 (자동화 대상 8개 = 예약정보·도착누계·주차·주유 날짜·시·분·금액·사진)", { x: MX, y: 6.72, w: CW, h: 0.24, fontSize: 10, color: C.accent3 });
    s.addNotes("일지 화면의 입력 항목을 분석했습니다. 그룹웨어가 이미 자동 입력하는 항목이 7개, 사람이 수기로 입력하는 동작이 11개입니다. 이 중 예약정보 선택, 도착누계, 주차, 주유일시 날짜·시·분, 주유금액, 사진첨부 8개를 앱이 자동으로 채웁니다. 사용자에게는 사용목적·목적지·경유지 3개만 남고, 그마저 선택과 검색으로 간소화됩니다.");
  }

  // =====================================================================
  // 5. To-Be 사용자 여정
  // =====================================================================
  pres.addSection({ title: "To-Be 설계" });
  {
    const s = newContent("To-Be 설계", "02", "To-Be 설계", "운전자는 출발과 반납 때 두 번만 휴대폰을 엽니다");
    const lx = 1.95, sw = (12.733 - lx - 3 * 0.2) / 4;
    const stages = [
      ["01", "출발 체크인", "LuMapPin", "사용목적 선택\n목적지 검색", "LuRoute", "경로 API로 왕복 거리 산출\n예상 도착누계 미리 입력"],
      ["02", "운행 중", "LuFuel", "주유했다면\n영수증 촬영 (선택)", "LuScanLine", "영수증 OCR\n주유대장 값 준비"],
      ["03", "반납 촬영", "LuCamera", "계기판·주차 기둥\n사진 촬영", "LuScanLine", "도착누계·주차 위치 판독\n검증 규칙 자동 적용"],
      ["04", "확인·제출", "LuMousePointerClick", "값 확인 후\n[제출] 한 번", "LuClipboardCheck", "일지·주유대장 등록\n사진 자동 첨부"],
    ];
    // 레인 라벨
    chip(s, "운전자", MX, 2.6, 1.15, 1.6, C.text2, C.background1, 15, { r: 0.08 });
    chip(s, "시스템", MX, 4.4, 1.15, 1.85, C.accent2, C.background1, 15, { r: 0.08 });
    for (let i = 0; i < 4; i++) {
      const x = lx + i * (sw + 0.2);
      const [no, name, ic1, t1, ic2, t2] = stages[i];
      s.addShape(i === 0 ? S.PENTAGON : S.CHEVRON, { x, y: 1.8, w: sw + 0.12, h: 0.6, fill: { color: C.background2 }, line: { type: "none" }, objectName: nm("stage") });
      tag(s, no, x + (i === 0 ? 0.2 : 0.38), 1.95, 0.45, 0.3, 11);
      txt(s, name, { x: x + (i === 0 ? 0.75 : 0.93), y: 1.8, w: sw - 0.95, h: 0.6, fontSize: 15, bold: true, valign: "middle" });
      box(s, { x, y: 2.6, w: sw, h: 1.6, fill: C.background2, name: "lane-user" });
      await iconImg(s, ic1, x + 0.2, 2.78, 0.42, HEX.dk2);
      txt(s, t1, { x: x + 0.2, y: 3.3, w: sw - 0.35, h: 0.85, fontSize: 14, bold: true });
      box(s, { x, y: 4.4, w: sw, h: 1.85, fill: C.accent2, transparency: 88, name: "lane-sys" });
      await iconImg(s, ic2, x + 0.2, 4.58, 0.42, HEX.accent2);
      txt(s, t2, { x: x + 0.2, y: 5.1, w: sw - 0.3, h: 1.05, fontSize: 13, color: C.text1 });
    }
    txt(s, "※ 모든 자동값은 '제안값'이며 사용자가 확인해야 제출됩니다. OCR 실패·통신 불가 시에도 직접 입력으로 업무를 끝낼 수 있습니다.", { x: MX, y: 6.45, w: CW, h: 0.4, fontSize: 12, color: C.accent3 });
    s.addNotes("바뀐 업무 흐름입니다. 운전자는 출발할 때 사용목적과 목적지를 입력하고, 반납할 때 사진을 찍고 확인 버튼을 누르는 것이 전부입니다. 그 사이 시스템은 경로 API로 예상 거리를 계산하고, 사진을 OCR로 판독하고, 검증 규칙을 적용한 뒤 그룹웨어에 등록합니다. 자동으로 채운 값은 모두 제안값이고, 사람이 확인해야만 제출되도록 설계했습니다.");
  }

  // =====================================================================
  // 6. 화면 설계(안)
  // =====================================================================
  {
    const s = newContent("To-Be 설계", "02", "To-Be 설계", "화면은 4단계, 한 손으로 끝나도록 설계했습니다");
    const pw = 2.55, ph = 4.7, py = 1.75;
    const gap = (CW - 4 * pw) / 3;
    const phones = [];
    for (let i = 0; i < 4; i++) phones.push(MX + i * (pw + gap));
    const caps = ["① 출발 체크인", "② 운행 중", "③ 반납 촬영", "④ 확인·제출"];

    function frame(x, title) {
      box(s, { x, y: py, w: pw, h: ph, fill: C.text1, r: 0.28, name: "phone-frame" });
      box(s, { x: x + 0.1, y: py + 0.3, w: pw - 0.2, h: ph - 0.55, fill: C.background1, r: 0.1, name: "phone-screen" });
      box(s, { x: x + pw / 2 - 0.35, y: py + 0.1, w: 0.7, h: 0.1, fill: C.accent3, r: 0.05, name: "phone-notch" });
      txt(s, title, { x: x + 0.25, y: py + 0.42, w: pw - 0.5, h: 0.32, fontSize: 13, bold: true });
    }
    const ix = (x) => x + 0.22, iw = pw - 0.44;
    function field(x, y, label, value, o = {}) {
      txt(s, label, { x: ix(x), y, w: iw, h: 0.2, fontSize: 10, color: C.accent3 });
      box(s, { x: ix(x), y: y + 0.22, w: iw, h: 0.36, fill: o.fill || C.background2, transparency: o.transparency, r: 0.05, name: "field" });
      txt(s, value, { x: ix(x) + 0.1, y: y + 0.22, w: iw - 0.2, h: 0.36, fontSize: 11, bold: !!o.bold, valign: "middle", color: o.color || C.text1 });
    }
    function button(x, y, label, primary = true) {
      chip(s, label, ix(x), y, iw, 0.42, primary ? C.accent1 : C.background1, C.text1, 12, primary ? {} : { line: { color: HEX.dk2, width: 1 } });
    }

    // ① 체크인
    let x = phones[0];
    frame(x, "운행 시작");
    chip(s, "12가3456 · 오늘 09:00–13:30", ix(x), py + 0.82, iw, 0.32, C.background2, C.text1, 10, { bold: false });
    field(x, py + 1.2, "사용목적", "업무협의   ▾");
    field(x, py + 1.85, "목적지", "OO시청");
    txt(s, "+ 경유지 추가", { x: ix(x), y: py + 2.52, w: 1.1, h: 0.25, fontSize: 10, color: C.accent2, bold: true });
    txt(s, "왕복 ON", { x: ix(x) + iw - 1.0, y: py + 2.52, w: 1.0, h: 0.25, fontSize: 10, color: C.accent2, bold: true, align: "right" });
    box(s, { x: ix(x), y: py + 2.85, w: iw, h: 0.75, fill: C.accent2, transparency: 85, r: 0.06, name: "estimate" });
    txt(s, [run("예상 거리 48 km", { fontSize: 10, color: C.accent3, breakLine: true }), run("도착누계 12,388 km", { fontSize: 12, bold: true })], { x: ix(x) + 0.1, y: py + 2.95, w: iw - 0.2, h: 0.6 });
    button(x, py + 3.8, "운행 시작");

    // ② 운행 중
    x = phones[1];
    frame(x, "운행 중");
    field(x, py + 0.82, "출발누계 (그룹웨어)", "12,340 km", { bold: true });
    field(x, py + 1.47, "예상 도착누계", "12,388 km", { bold: true, fill: C.accent2, transparency: 85 });
    field(x, py + 2.12, "목적지", "OO시청             수정");
    button(x, py + 2.95, "주유 영수증 등록", false);
    button(x, py + 3.8, "반납하기");

    // ③ 반납 촬영
    x = phones[2];
    frame(x, "반납 촬영");
    const shots = [["LuGauge", "계기판 (필수)", "촬영 완료", true], ["LuSquareParking", "주차 기둥 (필수)", "촬영 완료", true], ["LuReceipt", "주유 영수증 (선택)", "촬영하기", false]];
    let yy = py + 0.85;
    for (const [ic, lab, st, done] of shots) {
      box(s, { x: ix(x), y: yy, w: iw, h: 0.62, fill: C.background2, r: 0.06, name: "shot" });
      await iconImg(s, ic, ix(x) + 0.1, yy + 0.15, 0.32, HEX.dk2);
      txt(s, [run(lab, { bold: true, fontSize: 11, breakLine: true }), run(st, { fontSize: 10, color: done ? C.accent5 : C.accent3 })], { x: ix(x) + 0.52, y: yy + 0.08, w: iw - 0.6, h: 0.5 });
      yy += 0.72;
    }
    txt(s, "기둥 번호가 화면 가운데 오도록 촬영하세요", { x: ix(x), y: py + 3.05, w: iw, h: 0.5, fontSize: 10, color: C.accent3 });
    button(x, py + 3.8, "판독하기");

    // ④ 확인·제출
    x = phones[3];
    frame(x, "확인 후 제출");
    const rowsR = [["도착누계", "12,391 km", "OCR"], ["거리", "51 km", "자동"], ["주차", "OO주차장 B2 A-04", "OCR"], ["주유", "12-15 11:42 · 72,000원", "OCR"]];
    yy = py + 0.82;
    for (const [lab, val, src] of rowsR) {
      txt(s, lab, { x: ix(x), y: yy, w: 1.0, h: 0.2, fontSize: 10, color: C.accent3 });
      chip(s, src, ix(x) + iw - 0.5, yy, 0.5, 0.22, src === "OCR" ? C.accent1 : C.accent6, C.text1, 10);
      txt(s, val, { x: ix(x), y: yy + 0.23, w: iw, h: 0.26, fontSize: 11, bold: true });
      yy += 0.55;
    }
    chip(s, "예측 대비 +3 km · 정상 범위", ix(x), py + 3.08, iw, 0.32, C.accent5, C.text1, 10, { transparency: 80 });
    button(x, py + 3.8, "그룹웨어에 제출");

    for (let i = 0; i < 4; i++) txt(s, caps[i], { x: phones[i], y: 6.55, w: pw, h: 0.32, fontSize: 14, bold: true, align: "center" });
    s.addNotes("화면은 네 단계입니다. 첫째 출발 체크인에서 사용목적과 목적지를 입력하면 예상 거리와 예상 도착누계가 바로 보입니다. 둘째 운행 중 화면에서는 주유 영수증을 등록할 수 있습니다. 셋째 반납 시 계기판과 주차 기둥을 촬영합니다. 넷째 판독 결과를 출처 표시와 함께 확인하고 제출합니다. 실제 디자인은 개발 부서에서 확정합니다.");
  }

  // =====================================================================
  // 7. 핵심기능 ① 예상 주행거리
  // =====================================================================
  {
    const s = newContent("To-Be 설계", "02", "핵심 기능 ① 예상 주행거리", "목적지만 입력하면 도착누계를 미리 계산해 둡니다");
    const nodes = [
      ["LuSearch", "목적지 입력", "'OO시청' 키워드"],
      ["LuMapPin", "장소 검색", "장소명·주소·좌표 확정\n(Kakao Local)"],
      ["LuRoute", "자동차 경로 계산", "기지 → 경유지 → 목적지 → 기지\n(카카오모빌리티 / 네이버)"],
      ["LuNavigation", "예상 거리", "왕복 48 km"],
    ];
    const w = (CW - 3 * 0.4) / 4;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + 0.4);
      box(s, { x, y: 1.8, w, h: 1.35, fill: i === 3 ? C.accent2 : C.background2, transparency: i === 3 ? 85 : undefined, name: "flow" });
      await iconImg(s, nodes[i][0], x + 0.2, 1.97, 0.38, i === 3 ? HEX.accent2 : HEX.dk2);
      txt(s, nodes[i][1], { x: x + 0.7, y: 1.95, w: w - 0.85, h: 0.42, fontSize: 15, bold: true, valign: "middle" });
      txt(s, nodes[i][2], { x: x + 0.2, y: 2.45, w: w - 0.3, h: 0.65, fontSize: 12, color: C.accent3 });
      if (i < 3) arrowR(s, x + w + 0.06, 2.475, 0.28);
    }
    // 계산 카드
    box(s, { x: MX, y: 3.5, w: 7.2, h: 3.25, fill: C.background2, name: "calc" });
    txt(s, "예상 도착누계 계산 (예시)", { x: MX + 0.3, y: 3.68, w: 6, h: 0.35, fontSize: 15, bold: true });
    const parts = [["12,340", "출발누계 (그룹웨어)", C.text1], ["+ 48", "왕복 예상 거리", C.text1], ["= 12,388", "예상 도착누계", C.accent2]];
    const pxs = [MX + 0.3, MX + 2.45, MX + 4.25];
    const pws = [2.0, 1.65, 2.75];
    for (let i = 0; i < 3; i++) {
      txt(s, parts[i][0], { x: pxs[i], y: 4.2, w: pws[i], h: 0.75, fontSize: 34, bold: true, color: parts[i][2] });
      txt(s, parts[i][1], { x: pxs[i], y: 4.95, w: pws[i], h: 0.3, fontSize: 12, color: C.accent3 });
    }
    txt(s, [
      run("반납 시 계기판 OCR 값으로 대체됩니다.", { bold: true, breakLine: true }),
      run("예측값은 오판독을 걸러내는 기준으로 쓰입니다 — OCR 값이 예측과 20 km 또는 30% 넘게 차이 나면 재확인을 요청합니다.", { color: C.accent3 }),
    ], { x: MX + 0.3, y: 5.5, w: 6.6, h: 1.1, fontSize: 13 });
    // 오른쪽: API 선택 이유
    box(s, { x: 8.15, y: 3.5, w: 4.583, h: 3.25, fill: C.background1, line: { color: HEX.accent6, width: 0.75 }, name: "why" });
    txt(s, "경로 API 선택", { x: 8.45, y: 3.68, w: 4, h: 0.35, fontSize: 15, bold: true });
    txt(s, [
      run("ODsay는 대중교통 경로 API", { bold: true, breakLine: true }),
      run("자동차 주행거리 산출에 부적합해 제외", { color: C.accent3, breakLine: true }),
      run(" ", { fontSize: 6, breakLine: true }),
      run("기본: 카카오모빌리티 길찾기", { bold: true, breakLine: true }),
      run("무료 일 10,000건 · 경유지 지원", { color: C.accent3, breakLine: true }),
      run(" ", { fontSize: 6, breakLine: true }),
      run("대체: 네이버 Directions 5", { bold: true, breakLine: true }),
      run("무료 월 60,000건 · 1차 장애 시 자동 전환", { color: C.accent3 }),
    ], { x: 8.45, y: 4.1, w: 4.1, h: 2.55, fontSize: 13 });
    s.addNotes("첫 번째 핵심 기능은 예상 주행거리입니다. 목적지를 검색하면 장소 좌표를 얻고, 차량 기지에서 경유지와 목적지를 거쳐 다시 기지로 돌아오는 자동차 경로 거리를 계산합니다. 출발누계에 이 거리를 더해 예상 도착누계를 미리 넣어 둡니다. 말씀하신 ODsay는 대중교통 전용이라 자동차 거리에는 맞지 않아, 카카오모빌리티를 기본으로, 네이버 Directions를 대체로 두었습니다. 둘 다 무료 이용량 안에서 충분합니다. 예측값은 반납 시 OCR 값을 검증하는 기준으로도 쓰입니다.");
  }

  // =====================================================================
  // 8. 핵심기능 ② 계기판 OCR
  // =====================================================================
  {
    const s = newContent("To-Be 설계", "02", "핵심 기능 ② 계기판 OCR", "계기판 사진 한 장으로 도착누계를 확정합니다");
    // 계기판 모형
    const dx = MX, dy = 1.8, dw = 5.6, dh = 3.45;
    box(s, { x: dx, y: dy, w: dw, h: dh, fill: C.text1, r: 0.3, name: "dash" });
    s.addShape(S.OVAL, { x: dx + 0.35, y: dy + 0.35, w: 1.75, h: 1.75, fill: { color: C.text2 }, line: { color: HEX.accent6, width: 2 }, objectName: nm("gauge") });
    s.addShape(S.OVAL, { x: dx + dw - 2.1, y: dy + 0.35, w: 1.75, h: 1.75, fill: { color: C.text2 }, line: { color: HEX.accent6, width: 2 }, objectName: nm("gauge") });
    txt(s, "km/h", { x: dx + 0.35, y: dy + 1.0, w: 1.75, h: 0.4, fontSize: 12, color: C.accent6, align: "center", valign: "middle" });
    txt(s, "rpm", { x: dx + dw - 2.1, y: dy + 1.0, w: 1.75, h: 0.4, fontSize: 12, color: C.accent6, align: "center", valign: "middle" });
    box(s, { x: dx + 0.9, y: dy + 2.15, w: dw - 1.8, h: 1.1, fill: C.text2, r: 0.06, name: "lcd" });
    txt(s, "ODO  12391 km", { x: dx + 1.2, y: dy + 2.24, w: dw - 2.4, h: 0.46, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle" });
    s.addShape(S.ROUNDED_RECTANGLE, { x: dx + 1.2, y: dy + 2.22, w: dw - 2.4, h: 0.5, rectRadius: 0.05, fill: { type: "none" }, line: { color: HEX.accent1, width: 2.25, dashType: "dash" }, objectName: nm("scan") });
    txt(s, "TRIP A 51.2 km  ·  주행가능 412 km", { x: dx + 1.0, y: dy + 2.8, w: dw - 2.0, h: 0.35, fontSize: 11, color: C.accent6, align: "center", valign: "middle" });
    chip(s, "판독 대상: ODO(총 주행거리)만", dx + 1.4, dy + dh + 0.12, dw - 2.8, 0.36, C.accent1, C.text1, 12);
    box(s, { x: dx, y: 5.85, w: dw, h: 0.9, fill: C.accent2, transparency: 85, name: "result" });
    txt(s, [run("판독 결과  ", { color: C.accent3 }), run("12,391 km", { bold: true, fontSize: 20 }), run("   신뢰도 높음 · 예측 대비 +3 km", { color: C.accent3 })], { x: dx + 0.3, y: 5.85, w: dw - 0.5, h: 0.9, fontSize: 13, valign: "middle" });

    // 검증 규칙
    txt(s, "자동 검증 규칙", { x: 6.75, y: 1.8, w: 5, h: 0.4, fontSize: 17, bold: true });
    const rules = [
      ["LuCircleAlert", C.accent4, "출발누계보다 작으면 저장 불가", "숫자 오판독·잘못된 사진 차단"],
      ["LuRoute", C.accent2, "예측 거리와 차이가 크면 재확인", "20 km 또는 30% 초과 시 경고"],
      ["LuEyeOff", C.accent3, "불확실하면 자동 입력하지 않음", "직접 입력 유도, 사진은 증빙 첨부"],
      ["LuClock", C.accent3, "촬영 시각이 예약과 동떨어지면 경고", "지난 사진 재사용 방지"],
    ];
    let y = 2.35;
    for (const [ic, bg, t, d] of rules) {
      await iconCircle(s, ic, 6.75, y, 0.56, bg, HEX.lt1);
      txt(s, [run(t, { bold: true, breakLine: true }), run(d, { color: C.accent3, fontSize: 13 })], { x: 7.5, y: y - 0.02, w: 5.2, h: 0.75, fontSize: 15 });
      y += 0.92;
    }
    box(s, { x: 6.75, y: 6.05, w: 5.983, h: 0.7, fill: C.background2, name: "note" });
    txt(s, "최종 값은 항상 사용자가 확인합니다 · OCR 원값과 확정값은 모두 기록", { x: 6.95, y: 6.05, w: 5.6, h: 0.7, fontSize: 13, bold: true, valign: "middle" });
    s.addNotes("두 번째는 계기판 OCR입니다. 계기판에는 총 주행거리 외에도 구간거리, 주행가능거리 같은 숫자가 함께 표시되기 때문에 ODO만 골라 읽도록 설계했습니다. 판독값은 네 가지 규칙으로 자동 검증합니다. 출발누계보다 작으면 저장할 수 없고, 예측과 차이가 크면 재확인을 요청하고, 확신이 없으면 아예 자동 입력하지 않으며, 촬영 시각이 예약과 동떨어지면 경고합니다. 최종 값은 사람이 확인합니다.");
  }

  // =====================================================================
  // 9. 핵심기능 ③ 주차 위치
  // =====================================================================
  {
    const s = newContent("To-Be 설계", "02", "핵심 기능 ③ 주차 위치 인식", "기둥 번호를 읽어 주차 위치를 자동으로 적습니다");
    // 기둥 모형
    rect(s, { x: 1.05, y: 1.8, w: 2.6, h: 4.95, fill: C.accent6, transparency: 45, name: "pillar" });
    chip(s, "B2", 1.6, 2.2, 1.5, 0.55, C.text2, C.background1, 22, { r: 0.05 });
    chip(s, "A-04", 1.3, 2.95, 2.1, 1.35, C.accent1, C.text1, 40, { r: 0.08 });
    s.addShape(S.ROUNDED_RECTANGLE, { x: 1.15, y: 2.05, w: 2.4, h: 2.4, rectRadius: 0.08, fill: { type: "none" }, line: { color: HEX.accent2, width: 2.25, dashType: "dash" }, objectName: nm("scan") });
    txt(s, "촬영 가이드 프레임", { x: 1.05, y: 4.55, w: 2.6, h: 0.3, fontSize: 11, color: C.text1, align: "center", bold: true });

    // 조합식
    const tiles = [["OO주차장", "차량별 고정값", C.background2, C.text1], ["B2", "층 (OCR)", C.accent1, C.text1], ["A-04", "기둥 (OCR)", C.accent1, C.text1]];
    const tx = [4.35, 7.35, 9.85], tw = [2.55, 2.05, 2.05];
    for (let i = 0; i < 3; i++) {
      box(s, { x: tx[i], y: 1.8, w: tw[i], h: 1.35, fill: tiles[i][2], transparency: tiles[i][2] === C.accent1 ? 70 : undefined, name: "tile" });
      txt(s, tiles[i][0], { x: tx[i], y: 1.92, w: tw[i], h: 0.7, fontSize: 26, bold: true, align: "center", valign: "middle" });
      txt(s, tiles[i][1], { x: tx[i], y: 2.65, w: tw[i], h: 0.35, fontSize: 12, color: C.accent3, align: "center" });
      if (i < 2) txt(s, "+", { x: tx[i] + tw[i], y: 2.0, w: tx[i + 1] - tx[i] - tw[i], h: 0.7, fontSize: 26, bold: true, align: "center", valign: "middle", color: C.accent3 });
    }
    arrowD(s, 8.15, 3.25, 0.35);
    box(s, { x: 4.35, y: 3.7, w: 7.55, h: 0.95, fill: C.text2, name: "result" });
    txt(s, [run("주차   ", { color: C.accent6, fontSize: 15 }), run("OO주차장 B2 A-04", { bold: true, color: C.background1, fontSize: 24 })], { x: 4.65, y: 3.7, w: 7.1, h: 0.95, valign: "middle" });

    const cards = [
      ["LuListChecks", "표기 규칙으로 재검증", "주차장별 표기 규칙\n(예: A~F-01~20)과 다르면\n후보를 제시"],
      ["LuHistory", "실패해도 막히지 않게", "최근 기둥 목록에서 선택\n또는 직접 입력"],
      ["LuCar", "다음 이용자가 바로 찾음", "그룹웨어 '주차'란에\n같은 형식으로 기록"],
    ];
    const cw = (12.733 - 4.35 - 2 * 0.25) / 3;
    for (let i = 0; i < 3; i++) {
      const x = 4.35 + i * (cw + 0.25);
      box(s, { x, y: 4.95, w: cw, h: 1.8, fill: C.background2, name: "card" });
      await iconImg(s, cards[i][0], x + 0.2, 5.12, 0.38, HEX.dk2);
      txt(s, cards[i][1], { x: x + 0.2, y: 5.58, w: cw - 0.35, h: 0.35, fontSize: 14, bold: true });
      txt(s, cards[i][2], { x: x + 0.2, y: 5.95, w: cw - 0.3, h: 0.75, fontSize: 12, color: C.accent3 });
    }
    s.addNotes("세 번째는 주차 위치 인식입니다. 주차장 이름은 차량마다 정해져 있으니 고정값으로 두고, 기둥 사진에서 층과 기둥 번호만 읽어 'OO주차장 B2 A-04'처럼 조합합니다. 기둥 번호판은 글자가 크고 대비가 높아 인식 난도가 낮은 편입니다. 다만 주차장마다 표기 규칙을 등록해 두고, 규칙에 맞지 않으면 후보를 보여주거나 직접 입력하게 해서 잘못된 값이 들어가지 않도록 했습니다.");
  }

  // =====================================================================
  // 10. 핵심기능 ④ 주유 영수증
  // =====================================================================
  {
    const s = newContent("To-Be 설계", "02", "핵심 기능 ④ 주유 영수증 OCR", "영수증을 찍으면 주유대장이 채워집니다");
    // 영수증 모형
    const rx = 0.9, ry = 1.8, rw = 3.1, rh = 4.95;
    box(s, { x: rx, y: ry, w: rw, h: rh, fill: C.background1, line: { color: HEX.accent6, width: 0.75 }, r: 0.04, shadow: true, name: "receipt" });
    const lines = [
      ["OO주유소", true, 15], ["2026-12-15  11:42", false, 13, true], ["경유  45.2 L", false, 13, true], ["단가  1,593 원", false, 12], ["합계  72,000 원", true, 15, true], ["카드  ****-1234", false, 13, true], ["승인번호  12345678", false, 12],
    ];
    let ly = ry + 0.3;
    for (const [t, b, f, hl] of lines) {
      if (hl) s.addShape(S.ROUNDED_RECTANGLE, { x: rx + 0.15, y: ly - 0.04, w: rw - 0.3, h: 0.44, rectRadius: 0.04, fill: { type: "none" }, line: { color: HEX.accent1, width: 2 }, objectName: nm("hl") });
      txt(s, t, { x: rx + 0.3, y: ly, w: rw - 0.6, h: 0.36, fontSize: f, bold: b, valign: "middle" });
      ly += 0.62;
    }
    arrowR(s, 4.2, 4.25, 0.6, C.accent3, 2.25);

    // 주유대장 폼 모형
    const fx = 5.0, fw = 4.3;
    box(s, { x: fx, y: 1.8, w: fw, h: 4.95, fill: C.background2, name: "form" });
    txt(s, "주유대장 (그룹웨어)", { x: fx + 0.25, y: 1.98, w: fw - 0.5, h: 0.36, fontSize: 15, bold: true });
    function dd(x, y, w, t) {
      box(s, { x, y, w, h: 0.42, fill: C.background1, line: { color: HEX.accent6, width: 0.75 }, r: 0.04, name: "dd" });
      txt(s, t, { x: x + 0.08, y, w: w - 0.12, h: 0.42, fontSize: 12, valign: "middle" });
    }
    txt(s, "주유일시", { x: fx + 0.25, y: 2.6, w: 2, h: 0.3, fontSize: 12, color: C.accent3, bold: true });
    dd(fx + 0.25, 2.92, 1.75, "2026-12-15  ▾");
    dd(fx + 2.08, 2.92, 0.62, "11 ▾");
    txt(s, "시", { x: fx + 2.73, y: 2.92, w: 0.25, h: 0.42, fontSize: 12, valign: "middle" });
    dd(fx + 3.0, 2.92, 0.62, "42 ▾");
    txt(s, "분", { x: fx + 3.65, y: 2.92, w: 0.25, h: 0.42, fontSize: 12, valign: "middle" });
    txt(s, "주유금액", { x: fx + 0.25, y: 3.6, w: 2, h: 0.3, fontSize: 12, color: C.accent3, bold: true });
    dd(fx + 0.25, 3.92, fw - 0.5, "72000");
    txt(s, "지불방법", { x: fx + 0.25, y: 4.6, w: 2, h: 0.3, fontSize: 12, color: C.accent3, bold: true });
    dd(fx + 0.25, 4.92, fw - 0.5, "법인카드 (기본값)");
    txt(s, "일시는 날짜·시·분 드롭다운 3개로 나누어 입력\n원본 사진은 일지 첨부에도 자동 등록", { x: fx + 0.25, y: 5.6, w: fw - 0.5, h: 0.95, fontSize: 12, color: C.accent3 });

    // 자동 검증
    const vx = 9.65, vw = 3.083;
    txt(s, "자동 검증", { x: vx, y: 1.8, w: vw, h: 0.4, fontSize: 17, bold: true });
    const checks = [
      ["유종 ≠ 차량 유종", "경고 (오주유·오판독)"],
      ["예약 시간 밖 주유", "경고"],
      ["취소 영수증", "등록 불가"],
      ["같은 승인번호 재사용", "중복 차단"],
      ["법인카드 끝 4자리 불일치", "경고 (목록 제공 시)"],
    ];
    let cy = 2.35;
    for (const [a, b] of checks) {
      box(s, { x: vx, y: cy, w: vw, h: 0.75, fill: C.background1, line: { color: HEX.accent6, width: 0.75 }, name: "check" });
      txt(s, [run(a, { bold: true, breakLine: true }), run(b, { color: C.accent4, fontSize: 12 })], { x: vx + 0.2, y: cy + 0.08, w: vw - 0.3, h: 0.62, fontSize: 13 });
      cy += 0.88;
    }
    s.addNotes("네 번째는 주유 영수증입니다. 영수증에서 거래 일시, 결제 금액, 유종, 카드 끝자리, 승인번호를 읽어 주유대장의 날짜·시·분 드롭다운과 금액 칸에 맞게 변환합니다. 지불방법은 기본값인 법인카드를 유지합니다. 유종이 차량과 다르거나, 예약 시간 밖에서 주유했거나, 취소 영수증이거나, 같은 영수증을 다시 쓰는 경우를 자동으로 걸러냅니다.");
  }

  // =====================================================================
  // 11. 시스템 구성도
  // =====================================================================
  pres.addSection({ title: "구현 방안" });
  {
    const s = newContent("구현 방안", "03", "구현 방안", "외부 연동은 모두 교체 가능한 어댑터로 분리합니다");
    // 휴대폰
    box(s, { x: MX, y: 2.45, w: 2.1, h: 3.05, fill: C.text2, name: "node-phone" });
    await iconImg(s, "LuSmartphone", MX + 0.75, 2.7, 0.6, HEX.lt1);
    txt(s, [run("모바일 웹앱", { bold: true, fontSize: 15, color: C.background1, breakLine: true }), run("(PWA)", { fontSize: 12, color: C.accent6, breakLine: true }), run(" ", { fontSize: 6, breakLine: true }), run("촬영·이미지 축소\n통신 불가 시 임시 보관", { fontSize: 12, color: C.background2 })], { x: MX + 0.15, y: 3.45, w: 1.8, h: 1.9, align: "center" });
    arrowR(s, MX + 2.15, 3.97, 0.5, C.accent3, 2);

    // 앱 서버
    const sx = 3.35, sw = 5.15;
    box(s, { x: sx, y: 1.8, w: sw, h: 4.6, fill: C.background2, name: "server" });
    txt(s, "앱 서버 (사내 또는 승인된 클라우드)", { x: sx + 0.25, y: 1.92, w: sw - 0.5, h: 0.36, fontSize: 14, bold: true });
    const inner = [
      ["API 계층", "인증 · 운행 · 사진 · 제출"], ["도메인 규칙", "상태 관리 · 규칙 20개"],
      ["제출 큐", "중복 방지 · 자동 재시도"], ["DB", "운행 · 감사 기록"],
      ["사진 저장소", "첨부 후 90일 보관"], ["관리자 화면", "차량 · 주차장 · 옵션 설정"],
    ];
    const iw = (sw - 0.5 - 0.2) / 2;
    for (let i = 0; i < 6; i++) {
      const x = sx + 0.25 + (i % 2) * (iw + 0.2), y = 2.45 + Math.floor(i / 2) * 1.27;
      box(s, { x, y, w: iw, h: 1.1, fill: C.background1, name: "inner" });
      txt(s, [run(inner[i][0], { bold: true, breakLine: true }), run(inner[i][1], { fontSize: 12, color: C.accent3 })], { x: x + 0.18, y: y + 0.15, w: iw - 0.3, h: 0.85, fontSize: 14 });
    }

    // 외부 서비스
    const ex = 9.15, ew = 3.583;
    box(s, { x: ex, y: 1.8, w: ew, h: 2.45, fill: C.accent2, transparency: 88, name: "ext" });
    txt(s, "외부 서비스 (어댑터)", { x: ex + 0.25, y: 1.92, w: ew - 0.5, h: 0.36, fontSize: 14, bold: true });
    const exts = [["LuMapPin", "장소 검색", "Kakao Local"], ["LuRoute", "자동차 경로", "카카오모빌리티 · 네이버"], ["LuScanLine", "OCR", "Vision LLM (평가 후 확정)"]];
    let ey = 2.4;
    for (const [ic, a, b] of exts) {
      await iconImg(s, ic, ex + 0.25, ey + 0.06, 0.34, HEX.accent2);
      txt(s, [run(a, { bold: true, breakLine: true }), run(b, { color: C.accent3, fontSize: 12 })], { x: ex + 0.72, y: ey - 0.04, w: ew - 0.9, h: 0.52, fontSize: 13 });
      ey += 0.58;
    }
    // 그룹웨어
    box(s, { x: ex, y: 4.45, w: ew, h: 1.95, fill: C.text2, name: "gw" });
    txt(s, [run("사내 그룹웨어", { bold: true, fontSize: 14, color: C.background1, breakLine: true }), run("차량 예약 · 일지 · 주유대장", { fontSize: 12, color: C.accent6 })], { x: ex + 0.25, y: 4.58, w: ew - 0.5, h: 0.65 });
    chip(s, "Groupware Gateway", ex + 0.25, 5.3, ew - 0.5, 0.36, C.accent1, C.text1, 12);
    txt(s, "Mock · 입력 도우미 · RPA · API 중 선택", { x: ex + 0.25, y: 5.75, w: ew - 0.5, h: 0.5, fontSize: 12, color: C.background2, align: "center" });
    arrowR(s, sx + sw + 0.07, 3.0, 0.55, C.accent3, 2);
    arrowR(s, sx + sw + 0.07, 5.4, 0.55, C.accent3, 2);
    txt(s, "기술 스택(안): TypeScript · Next.js(PWA) · PostgreSQL · Playwright · Zod — 개발 부서 표준이 있으면 그것을 우선합니다", { x: MX, y: 6.55, w: CW, h: 0.35, fontSize: 12, color: C.accent3 });
    s.addNotes("시스템 구성입니다. 휴대폰의 모바일 웹앱이 앱 서버와 통신하고, 서버는 업무 규칙과 상태를 관리하며 제출 큐를 통해 그룹웨어에 등록합니다. 장소 검색, 경로, OCR, 그룹웨어 연동은 모두 어댑터로 분리했기 때문에 서비스를 바꾸거나 연동 방식이 정해져도 핵심 코드는 그대로 유지됩니다. 기술 스택은 제안이며 개발 부서 표준이 있으면 그것을 따릅니다.");
  }

  // =====================================================================
  // 12. 그룹웨어 연동 방안
  // =====================================================================
  {
    const s = newContent("구현 방안", "03", "구현 방안", "그룹웨어 연동 방식은 IT 협의로 결정이 필요합니다");
    const w = (CW - 2 * 0.35) / 3;
    const opts = [
      ["A안", "공식 API 연동", "그룹웨어 제공 API 또는\nIT가 열어주는 연동으로 등록", "가장 안정적, 화면 변경 영향 없음", "제공 여부·일정 불확실,\nIT 확인 필요", 4, 1, "1순위 확인"],
      ["B안", "화면 자동화 (RPA)", "서버의 자동 브라우저가\n그룹웨어 화면에 대신 입력·저장", "그룹웨어 수정 없이 완전 자동", "권한 위임 방식 보안 승인 필수,\n화면 변경 시 점검 필요", 2, 3, "A 불가 시"],
      ["C안", "반자동 (입력 도우미)", "앱이 값을 모두 준비하면\n사용자가 그룹웨어에 붙여넣기", "즉시 적용 가능, 보안 부담 최소", "그룹웨어 화면을 한 번 열어야 함\n(자동화 효과 일부)", 4, 4, "상시 대체 경로"],
    ];
    for (let i = 0; i < 3; i++) {
      const x = MX + i * (w + 0.35);
      const [code, title, how, pro, con, stab, speed, badge] = opts[i];
      box(s, { x, y: 1.8, w, h: 3.95, fill: C.background2, name: "opt" });
      tag(s, code, x + 0.25, 2.0, 0.6, 0.32, 12);
      chip(s, badge, x + w - 1.65, 2.0, 1.4, 0.32, i === 0 ? C.accent2 : C.accent6, i === 0 ? C.background1 : C.text1, 11);
      txt(s, title, { x: x + 0.25, y: 2.45, w: w - 0.5, h: 0.42, fontSize: 18, bold: true });
      txt(s, how, { x: x + 0.25, y: 2.92, w: w - 0.45, h: 0.62, fontSize: 13, color: C.accent3 });
      txt(s, [run("장점  ", { bold: true, color: C.accent5 }), run(pro)], { x: x + 0.25, y: 3.62, w: w - 0.45, h: 0.6, fontSize: 13 });
      txt(s, [run("전제  ", { bold: true, color: C.accent4 }), run(con)], { x: x + 0.25, y: 4.25, w: w - 0.45, h: 0.7, fontSize: 13 });
      const dots = (label, n, y) => {
        txt(s, label, { x: x + 0.25, y, w: 1.1, h: 0.25, fontSize: 12, color: C.accent3, valign: "middle" });
        for (let k = 0; k < 4; k++) s.addShape(S.OVAL, { x: x + 1.4 + k * 0.28, y: y + 0.03, w: 0.19, h: 0.19, fill: { color: k < n ? C.accent2 : C.background1 }, line: { color: HEX.accent2, width: 0.75 }, objectName: nm("dot") });
      };
      dots("안정성", stab, 5.08);
      dots("즉시 적용", speed, 5.38);
    }
    box(s, { x: MX, y: 6.0, w: CW, h: 0.75, fill: C.text2, name: "reco" });
    tag(s, "권고", MX + 0.25, 6.2, 0.65, 0.35, 13);
    txt(s, "A안 가능 여부를 먼저 확인 → 불가 시 B안(보안 승인 전제) · C안은 모든 경우의 대체 경로로 항상 함께 구현", { x: MX + 1.1, y: 6.0, w: CW - 1.3, h: 0.75, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
    s.addNotes("가장 중요한 결정 사항인 그룹웨어 연동 방식입니다. A안은 공식 API 연동으로 가장 안정적이지만 제공 여부를 IT에 확인해야 합니다. B안은 서버가 그룹웨어 화면에 대신 입력하는 방식으로, 그룹웨어 수정 없이 완전 자동이 되지만 사용자 권한 위임에 대한 보안 승인이 필요합니다. C안은 앱이 값을 모두 준비하고 사용자가 붙여넣는 반자동 방식입니다. A를 먼저 확인하고, 안 되면 B, 그리고 C는 장애 대비용으로 항상 함께 두는 것을 권고드립니다.");
  }

  // =====================================================================
  // 13. 외부 서비스 선정안
  // =====================================================================
  {
    const s = newContent("구현 방안", "03", "구현 방안", "지도 API는 무료 범위, OCR은 월 수만 원 수준입니다");
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 13, valign: "middle" } });
    const cell = (t, o = {}) => ({ text: t, options: { fontSize: 12, valign: "middle", color: C.text1, ...o } });
    const rows = [
      [hdr("기능"), hdr("기본안"), hdr("대체안"), hdr("무료 이용량 / 비용"), hdr("비고")],
      [cell("장소 검색", { bold: true }), cell("Kakao Local 키워드 검색"), cell("네이버 지역 검색"), cell("무료 쿼터 내 사용"), cell("응답 데이터 저장 제한 정책 확인")],
      [cell("자동차 경로", { bold: true }), cell("카카오모빌리티 길찾기"), cell("네이버 Directions 5"), cell("카카오 일 10,000건\n네이버 월 60,000건 (무료)"), cell("카카오는 사용 권한\n신청이 필요할 수 있음")],
      [cell("대중교통 경로", { bold: true, color: C.accent3 }), cell("ODsay — 사용 안 함", { color: C.accent3 }), cell("—", { color: C.accent3 }), cell("—", { color: C.accent3 }), cell("자동차 주행거리 산출에 부적합", { color: C.accent3 })],
      [cell("OCR 3종\n(계기판·기둥·영수증)", { bold: true }), cell("Vision LLM (Claude)"), cell("CLOVA OCR 영수증 특화\n사내 설치형 오픈소스 OCR"), cell("장당 약 $0.02\n→ 월 약 $26 (가정)"), cell("사진 외부 전송\n→ 보안성 검토 필요")],
    ];
    s.addTable(rows, { x: MX, y: 1.8, w: CW, colW: [1.95, 2.55, 2.5, 2.45, 2.683], rowH: [0.45, 0.6, 0.7, 0.6, 0.8], border: { type: "solid", pt: 0.75, color: "D5DCE3" }, fill: { color: C.background1 }, margin: [0.05, 0.12, 0.05, 0.12], objectName: nm("table") });
    const tiles = [["월 ~900건", "예상 경로 API 호출", "무료 일 10,000건 대비 충분"], ["월 ~1,320장", "예상 OCR 처리 사진", "장당 약 $0.02 (추정)"]];
    for (let i = 0; i < 2; i++) {
      const x = MX + i * 3.25;
      box(s, { x, y: 5.15, w: 3.0, h: 1.6, fill: C.background2, name: "tile" });
      txt(s, tiles[i][0], { x: x + 0.25, y: 5.28, w: 2.6, h: 0.6, fontSize: 28, bold: true, color: C.accent2 });
      txt(s, [run(tiles[i][1], { bold: true, breakLine: true }), run(tiles[i][2], { color: C.accent3, fontSize: 12 })], { x: x + 0.25, y: 5.92, w: 2.6, h: 0.75, fontSize: 13 });
    }
    box(s, { x: 7.1, y: 5.15, w: 5.633, h: 1.6, fill: C.background1, line: { color: HEX.accent6, width: 0.75 }, name: "assume" });
    txt(s, [
      run("산정 가정", { bold: true, breakLine: true }),
      run("차량 10대 × 일 2회 × 월 22일, 운행당 사진 3장·경로 호출 2회. 무료 이용량은 2026년 12월 조사 기준이며 착수 시 재확인합니다. OCR 엔진은 실사진 정확도 평가 후 최종 선택합니다.", { color: C.accent3 }),
    ], { x: 7.35, y: 5.28, w: 5.2, h: 1.4, fontSize: 12 });
    s.addNotes("외부 서비스 선정안입니다. 장소 검색과 자동차 경로는 무료 이용량이 충분합니다. 예상 호출은 월 900건 수준인데 카카오모빌리티 무료 한도는 하루 1만 건입니다. OCR은 Vision LLM을 기본으로 보고 있으며, 장당 약 2센트, 월 26달러 정도로 추정합니다. 사진이 외부로 전송되므로 보안성 검토가 필요하고, 엔진은 실제 사진으로 정확도를 평가한 뒤 확정합니다.");
  }

  // =====================================================================
  // 14. 보안·리스크
  // =====================================================================
  {
    const s = newContent("구현 방안", "03", "구현 방안", "주요 리스크는 사람 확인과 대체 경로로 통제합니다");
    box(s, { x: MX, y: 1.8, w: 4.65, h: 4.95, fill: C.background2, name: "sec" });
    await iconCircle(s, "LuShieldCheck", MX + 0.25, 1.98, 0.55, C.text2, HEX.lt1);
    txt(s, "보안 · 개인정보", { x: MX + 0.95, y: 1.98, w: 3.5, h: 0.55, fontSize: 17, bold: true, valign: "middle" });
    const secs = [
      ["LuLock", "외부 API는 보안성 검토 후 사용", "승인 전에는 샘플·합성 데이터만"],
      ["LuEyeOff", "사진 위치정보(GPS) 제거 후 전송", "OCR에 필요한 이미지만 외부로"],
      ["LuTimer", "사진은 90일 보관 후 자동 삭제", "원본 기록은 그룹웨어 첨부로 보존"],
      ["LuKeyRound", "그룹웨어 비밀번호 미저장", "모든 수정·제출 이력 감사 기록"],
    ];
    let y = 2.8;
    for (const [ic, a, b] of secs) {
      await iconImg(s, ic, MX + 0.3, y + 0.04, 0.36, HEX.dk2);
      txt(s, [run(a, { bold: true, breakLine: true }), run(b, { color: C.accent3, fontSize: 12 })], { x: MX + 0.85, y, w: 3.65, h: 0.8, fontSize: 13 });
      y += 0.95;
    }
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 13, valign: "middle" } });
    const cell = (t, o = {}) => ({ text: t, options: { fontSize: 12, valign: "middle", color: C.text1, ...o } });
    const risks = [
      ["그룹웨어 연동 지연·불가", "입력 도우미(C안)로 먼저 효과 제공, 연동 확정 후 전환"],
      ["OCR 오판독", "사람 최종 확인 + 자동 검증 규칙 + 사진 증빙 첨부"],
      ["지하주차장 통신 불가", "사진을 기기에 임시 보관 → 통신 복구 시 자동 업로드"],
      ["그룹웨어 화면 변경 (RPA)", "매일 화면 구조 자동 점검, 이상 시 제출 보류·알림"],
      ["무료 이용량 정책 변경", "경로 API 이중화(카카오↔네이버), 사용량 모니터링"],
      ["직전 사용자 일지 미제출", "출발누계 불확실 경고, 미제출자 알림(선택)"],
    ];
    const rows = [[hdr("리스크"), hdr("대응")], ...risks.map(([a, b]) => [cell(a, { bold: true }), cell(b)])];
    s.addTable(rows, { x: 5.6, y: 1.8, w: 7.133, colW: [2.55, 4.583], rowH: [0.45, 0.75, 0.75, 0.75, 0.75, 0.75, 0.75], border: { type: "solid", pt: 0.75, color: "D5DCE3" }, fill: { color: C.background1 }, margin: [0.05, 0.12, 0.05, 0.12], objectName: nm("table") });
    s.addNotes("보안과 리스크입니다. 외부 API는 보안성 검토 후에만 실제 데이터를 쓰고, 사진의 위치정보는 제거한 뒤 전송합니다. 사진은 그룹웨어에 첨부된 뒤 90일 보관 후 자동 삭제하고, 그룹웨어 비밀번호는 저장하지 않습니다. 리스크별 대응은 표와 같으며, 핵심은 어떤 장애가 나도 사람이 직접 입력해 업무를 끝낼 수 있는 경로를 항상 남겨두는 것입니다.");
  }

  // =====================================================================
  // 15. 추진 일정
  // =====================================================================
  pres.addSection({ title: "추진 계획" });
  {
    const s = newContent("추진 계획", "04", "추진 계획", "하네스 구축부터 파일럿까지 약 12~14주 일정입니다");
    const gx = 3.75, gw = 12.733 - gx, weeks = 14, ww = gw / weeks;
    const top = 1.8, rh = 0.53;
    for (let k = 0; k < weeks; k++) {
      txt(s, `W${k + 1}`, { x: gx + k * ww, y: top, w: ww, h: 0.32, fontSize: 11, bold: true, color: C.accent3, align: "center", valign: "middle" });
      if (k % 2 === 0) rect(s, { x: gx + k * ww, y: top + 0.38, w: ww, h: rh * 8, fill: C.background2, name: "wk" });
    }
    const phases = [
      ["0", "하네스 구축", [[1, 1, "main"]]],
      ["1", "도메인 코어", [[2, 2, "main"]]],
      ["2", "모바일 UI·체크인", [[3, 4, "main"]]],
      ["3", "장소·경로 연동", [[4, 5, "main"]]],
      ["4", "OCR 3종", [[2, 4, "prep", "실사진 수집"], [5, 6, "main"]]],
      ["5", "반납·검토·제출", [[7, 8, "main"]]],
      ["6", "그룹웨어 실연동", [[1, 7, "prep", "IT 연동 협의 · 보안성 검토"], [8, 9, "main"]]],
      ["7", "파일럿", [[10, 10, "main"], [11, 14, "pilot", "파일럿 운영 (2~4주)"]]],
    ];
    for (let i = 0; i < phases.length; i++) {
      const y = top + 0.38 + i * rh;
      const [no, name, bars] = phases[i];
      tag(s, no, MX, y + 0.11, 0.38, 0.3, 11);
      txt(s, name, { x: MX + 0.5, y, w: gx - MX - 0.55, h: rh, fontSize: 14, bold: true, valign: "middle" });
      for (const [a, b, kind, label] of bars) {
        const bx = gx + (a - 1) * ww + 0.04, bw = (b - a + 1) * ww - 0.08;
        const fill = kind === "main" ? C.accent1 : kind === "pilot" ? C.accent2 : C.accent6;
        const tr = kind === "prep" ? 40 : undefined;
        if (label) chip(s, label, bx, y + 0.1, bw, rh - 0.2, fill, kind === "pilot" ? C.background1 : C.text1, 11, { transparency: tr });
        else box(s, { x: bx, y: y + 0.1, w: bw, h: rh - 0.2, fill, r: 0.05, name: "bar" });
        if (kind === "main") s.addShape(S.DIAMOND, { x: bx + bw - 0.09, y: y + 0.16, w: 0.2, h: 0.21, fill: { color: C.text1 }, line: { color: HEX.lt1, width: 0.75 }, objectName: nm("gate") });
      }
    }
    const ly = top + 0.38 + 8 * rh + 0.18;
    s.addShape(S.DIAMOND, { x: MX, y: ly + 0.06, w: 0.2, h: 0.21, fill: { color: C.text1 }, line: { type: "none" }, objectName: nm("legend") });
    txt(s, "Phase 완료 조건(Gate) 통과 후 다음 단계 진행", { x: MX + 0.3, y: ly, w: 4.4, h: 0.32, fontSize: 12, color: C.accent3, valign: "middle" });
    box(s, { x: 5.2, y: ly + 0.07, w: 0.45, h: 0.2, fill: C.accent6, transparency: 40, r: 0.04, name: "legend" });
    txt(s, "병행 준비 작업", { x: 5.75, y: ly, w: 2.0, h: 0.32, fontSize: 12, color: C.accent3, valign: "middle" });
    txt(s, "※ 1인 개발 + Claude Code 기준 추정 · Phase 6은 IT 협의에 따라 변동", { x: 7.6, y: ly, w: 5.133, h: 0.32, fontSize: 11, color: C.accent3, valign: "middle", align: "right" });
    s.addNotes("추진 일정입니다. 첫 주에 하네스, 즉 자동 테스트와 모의 그룹웨어 환경을 먼저 구축하고, 도메인 규칙, 모바일 화면, 경로 연동, OCR, 반납·제출 흐름 순서로 진행합니다. 실제 사진 수집과 IT 연동 협의는 초기부터 병행해야 일정이 지켜집니다. 그룹웨어 실연동은 9주차까지, 이후 파일럿 2~4주를 거쳐 확대 여부를 판단하는 일정으로 약 12~14주를 예상합니다. 각 단계는 완료 조건을 통과해야 다음으로 넘어갑니다.");
  }

  // =====================================================================
  // 16. 역할 분담·인계
  // =====================================================================
  {
    const s = newContent("추진 계획", "04", "추진 계획", "설계는 저희가, 구축과 테스트는 개발 부서가 맡습니다");
    const roles = [
      ["LuFileText", "기획·설계 (저희)", "설계안·작업지시서 작성\n그룹웨어 화면·옵션 자료 확보\n의사결정 지원"],
      ["LuBot", "개발 부서", "하네스 구축·프로토타입 개발\n테스트·파일럿 운영\n정확도·성과지표 측정"],
      ["LuShieldCheck", "IT · 보안", "그룹웨어 연동 방식 결정\n외부 API 보안성 검토\nAPI 키·서버 제공"],
      ["LuCar", "차량 관리 · 현업", "차량·주차장 정보 제공\n계기판·영수증 샘플 수집\n파일럿 참여·피드백"],
    ];
    const rw = (7.0 - 0.3) / 2, rhh = 2.35;
    for (let i = 0; i < 4; i++) {
      const x = MX + (i % 2) * (rw + 0.3), y = 1.8 + Math.floor(i / 2) * (rhh + 0.25);
      box(s, { x, y, w: rw, h: rhh, fill: C.background2, name: "role" });
      await iconCircle(s, roles[i][0], x + 0.25, y + 0.25, 0.55, i === 1 ? C.accent1 : C.background1, HEX.dk2);
      txt(s, roles[i][1], { x: x + 0.95, y: y + 0.25, w: rw - 1.1, h: 0.55, fontSize: 16, bold: true, valign: "middle" });
      txt(s, roles[i][2], { x: x + 0.3, y: y + 1.0, w: rw - 0.5, h: 1.25, fontSize: 13, color: C.text1, paraSpaceAfter: 3 });
    }
    // 인계 패키지
    const kx = 7.95, kw = 12.733 - kx;
    box(s, { x: kx, y: 1.8, w: kw, h: 4.95, fill: C.text2, name: "package" });
    txt(s, "인계 패키지", { x: kx + 0.3, y: 1.98, w: kw - 0.6, h: 0.4, fontSize: 17, bold: true, color: C.background1 });
    const pk = [
      ["1", "설계 보고서 (본 문서)", "배경·설계·연동 방안·일정"],
      ["2", "Claude Code 작업지시서 (.md)", "하네스부터 단계별 완료 조건, 업무 규칙 20개,\n연동 인터페이스, OCR 평가 기준"],
      ["3", "그룹웨어 화면 캡처·옵션 목록", "확보 후 작업지시서에 반영"],
    ];
    let y = 2.55;
    for (const [n, a, b] of pk) {
      tag(s, n, kx + 0.3, y + 0.03, 0.36, 0.3, 11);
      txt(s, [run(a, { bold: true, color: C.background1, breakLine: true }), run(b, { color: C.accent6, fontSize: 12 })], { x: kx + 0.8, y, w: kw - 1.05, h: 0.85, fontSize: 14 });
      y += n === "2" ? 1.05 : 0.8;
    }
    box(s, { x: kx + 0.3, y: 5.15, w: kw - 0.6, h: 1.45, fill: C.accent1, transparency: 80, name: "harness" });
    txt(s, [
      run("하네스(Harness)란?", { bold: true, color: C.accent1, breakLine: true }),
      run("AI 코딩 도구가 스스로 결과를 검증하도록\n먼저 만드는 작업 환경입니다.\n자동 테스트 · 모의 그룹웨어 · OCR 정확도 평가\n→ 실제 그룹웨어 없이도 개발·검증 가능", { color: C.background1, fontSize: 12 }),
    ], { x: kx + 0.45, y: 5.24, w: kw - 0.9, h: 1.3, fontSize: 13 });
    s.addNotes("역할 분담입니다. 저희는 설계안과 작업지시서를 만들고 그룹웨어 화면과 옵션 자료를 확보합니다. 개발 부서는 이 작업지시서를 Claude Code에 넣고 하네스부터 단계적으로 구축·테스트합니다. 하네스는 AI가 스스로 결과를 검증할 수 있게 먼저 만드는 자동 테스트와 모의 그룹웨어 환경으로, 실제 그룹웨어에 접속하지 않고도 개발을 진행할 수 있게 해 줍니다. IT·보안과 현업의 협조 사항도 함께 정리했습니다.");
  }

  // =====================================================================
  // 17. 기대효과·KPI
  // =====================================================================
  {
    const s = newContent("추진 계획", "04", "추진 계획", "파일럿에서 다섯 가지 지표로 효과를 검증합니다");
    const effects = [
      ["LuTarget", "데이터 정확도", "도착누계 연쇄 오류 차단\n출발누계 신뢰도 확보"],
      ["LuSquareParking", "차량 찾기 시간 단축", "기둥 번호까지 주차 위치를\n빠짐없이 기록"],
      ["LuClipboardCheck", "증빙·관리 효율", "계기판·영수증 사진 자동 첨부\n주유 내역 자동 검증"],
    ];
    let y = 1.8;
    for (const [ic, a, b] of effects) {
      box(s, { x: MX, y, w: 4.9, h: 1.5, fill: C.background2, name: "effect" });
      await iconCircle(s, ic, MX + 0.25, y + 0.42, 0.66, C.accent1, HEX.dk1);
      txt(s, [run(a, { bold: true, fontSize: 16, breakLine: true }), run(b, { color: C.accent3, fontSize: 13 })], { x: MX + 1.1, y: y + 0.25, w: 3.65, h: 1.05, valign: "middle" });
      y += 1.725;
    }
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 13, valign: "middle" } });
    const cell = (t, o = {}) => ({ text: t, options: { fontSize: 13, valign: "middle", color: C.text1, ...o } });
    const k = [
      ["일지 작성 소요시간", "반납 촬영~제출 시간 vs 현행", "50% 이상 단축"],
      ["도착누계 오류", "출발누계 역전·정정 건수", "0건"],
      ["주차 위치 기재율", "주차란 유효 기재 비율", "100%"],
      ["OCR 값 수정률", "사용자가 OCR 값을 고친 비율", "10% 이하"],
      ["당일 제출률", "운행 당일 일지 등록 비율", "90% 이상"],
    ];
    const rows = [[hdr("지표"), hdr("측정 방법"), hdr("목표(안)")], ...k.map(([a, b, c]) => [cell(a, { bold: true }), cell(b, { color: C.accent3, fontSize: 12 }), cell(c, { bold: true, color: C.accent2 })])];
    s.addTable(rows, { x: 5.85, y: 1.8, w: 6.883, colW: [2.2, 2.983, 1.7], rowH: [0.45, 0.72, 0.72, 0.72, 0.72, 0.72], border: { type: "solid", pt: 0.75, color: "D5DCE3" }, fill: { color: C.background1 }, margin: [0.05, 0.12, 0.05, 0.12], objectName: nm("table") });
    txt(s, "※ 현행 기준값은 파일럿 전 2주간 측정하고, 목표치는 파일럿 결과로 확정합니다.", { x: 5.85, y: 6.2, w: 6.883, h: 0.4, fontSize: 12, color: C.accent3 });
    s.addNotes("기대효과와 성과지표입니다. 정성적으로는 데이터 정확도, 차량 찾기 시간 단축, 증빙 관리 효율이 좋아집니다. 정량적으로는 작성 소요시간, 도착누계 오류, 주차 위치 기재율, OCR 수정률, 당일 제출률 다섯 가지로 측정하겠습니다. 현재 기준값이 없기 때문에 파일럿 전 2주간 현행 수치를 먼저 측정하고, 목표치는 파일럿 결과로 확정하겠습니다.");
  }

  // =====================================================================
  // 18. 의사결정 요청
  // =====================================================================
  {
    const s = pres.addSlide({ masterName: "CLOSING", sectionTitle: "추진 계획" });
    tag(s, "05", MX, 0.42, 0.5, 0.3, 11);
    txt(s, "의사결정 요청", { x: MX + 0.62, y: 0.42, w: 5, h: 0.3, fontSize: 12, bold: true, color: C.accent6, valign: "middle" });
    s.addText("결정이 필요한 사항", { placeholder: "title" });
    const items = [
      ["01", "추진 승인 및 개발 담당 부서 지정", "본 설계안과 작업지시서를 인계할 부서와 담당자"],
      ["02", "그룹웨어 연동 방식 IT 협의 착수", "A안(공식 연동) 가능 여부 확인 → 불가 시 B안 보안 승인 절차"],
      ["03", "외부 API 보안성 검토 요청", "장소 검색·경로·OCR — 사진과 목적지 정보의 외부 전송 범위"],
      ["04", "파일럿 대상 선정", "차량 1~2대, 사용자 5~10명, 기간 2~4주"],
    ];
    let y = 1.85;
    for (const [n, a, b] of items) {
      box(s, { x: MX, y, w: CW, h: 0.95, fill: C.background1, transparency: 92, name: "decision" });
      tag(s, n, MX + 0.3, y + 0.25, 0.6, 0.45, 16);
      txt(s, [run(a, { bold: true, fontSize: 18, color: C.background1, breakLine: true }), run(b, { fontSize: 13, color: C.accent6 })], { x: MX + 1.15, y: y + 0.1, w: CW - 1.4, h: 0.78, valign: "middle" });
      y += 1.1;
    }
    txt(s, [run("다음 단계   ", { bold: true, color: C.accent1 }), run("그룹웨어 화면 캡처 확보 → 작업지시서 v0.2 갱신 → 개발 부서 인계", { color: C.background1 })], { x: MX, y: 6.4, w: CW, h: 0.4, fontSize: 15, valign: "middle" });
    s.addNotes("마지막으로 결정이 필요한 네 가지입니다. 첫째 추진 승인과 개발 담당 부서 지정, 둘째 그룹웨어 연동 방식에 대한 IT 협의 착수, 셋째 외부 API 사용에 대한 보안성 검토, 넷째 파일럿 대상 선정입니다. 승인해 주시면 그룹웨어 화면을 확보해 작업지시서를 보완한 뒤 개발 부서에 인계하겠습니다.");
  }

  // =====================================================================
  // 부록
  // =====================================================================
  pres.addSection({ title: "부록" });
  {
    const s = pres.addSlide({ masterName: "DIVIDER", sectionTitle: "부록" });
    tag(s, "부록", 0.8, 2.05, 0.8, 0.36, 13);
    s.addText("상세 설계 자료", { placeholder: "title" });
    s.addText("A1  운행 상태 흐름과 데이터 구성\nA2  업무 검증 규칙 20개\nA3  그룹웨어 입력 필드 매핑\nA4  인계 전 확보 자료와 미결정 사항", { placeholder: "body" });
  }

  // A1
  {
    const s = newContent("부록", "A1", "부록 · 데이터 설계", "운행 건은 상태 흐름에 따라 관리합니다");
    const cw = 1.75, gap = (CW - 5 * cw) / 4, ch = 0.8;
    const st = [["RESERVED", "예약 동기화"], ["IN_USE", "운행 중"], ["REVIEW", "검토 대기"], ["QUEUED", "제출 대기"], ["SUBMITTED", "등록 완료"]];
    const xs = st.map((_, i) => MX + i * (cw + gap));
    for (let i = 0; i < 5; i++) {
      box(s, { x: xs[i], y: 1.8, w: cw, h: ch, fill: i === 4 ? C.accent5 : C.text2, name: "state" });
      txt(s, [run(st[i][1], { bold: true, fontSize: 14, color: C.background1, breakLine: true }), run(st[i][0], { fontSize: 10, color: C.accent6 })], { x: xs[i], y: 1.85, w: cw, h: ch - 0.1, align: "center", valign: "middle" });
      if (i < 4) arrowR(s, xs[i] + cw + 0.06, 2.2, gap - 0.12);
    }
    const lab = ["체크인", "반납·판독", "사용자 확정", "등록 성공"];
    for (let i = 0; i < 4; i++) txt(s, lab[i], { x: xs[i] + cw + 0.02, y: 1.86, w: gap - 0.04, h: 0.28, fontSize: 10, color: C.accent3, align: "center" });
    // 분기
    const by = 3.05;
    box(s, { x: xs[0], y: by, w: cw, h: 0.65, fill: C.background2, name: "state" });
    txt(s, [run("취소 ", { bold: true }), run("CANCELLED", { fontSize: 10, color: C.accent3 })], { x: xs[0], y: by, w: cw, h: 0.65, fontSize: 13, align: "center", valign: "middle" });
    arrowD(s, xs[0] + cw / 2, 2.62, 0.4);
    box(s, { x: xs[3], y: by, w: cw, h: 0.65, fill: C.accent4, transparency: 80, name: "state" });
    txt(s, [run("실패 ", { bold: true }), run("FAILED", { fontSize: 10, color: C.accent3 })], { x: xs[3], y: by, w: cw, h: 0.65, fontSize: 13, align: "center", valign: "middle" });
    arrowD(s, xs[3] + cw / 2, 2.62, 0.4);
    txt(s, "재시도 시 제출 대기로 복귀", { x: xs[3] - 1.85, y: by + 0.15, w: 1.8, h: 0.35, fontSize: 10, color: C.accent3, align: "right" });
    box(s, { x: xs[4], y: by, w: cw, h: 0.65, fill: C.background2, name: "state" });
    txt(s, [run("수동 완료 ", { bold: true }), run("MANUAL_DONE", { fontSize: 10, color: C.accent3 })], { x: xs[4], y: by, w: cw, h: 0.65, fontSize: 13, align: "center", valign: "middle" });
    arrowR(s, xs[3] + cw + 0.06, by + 0.325, gap - 0.12);
    // 엔티티
    txt(s, "주요 데이터", { x: MX, y: 4.0, w: 4, h: 0.35, fontSize: 15, bold: true });
    const ents = [
      ["사용자", "사번·이름·부서·권한"], ["차량", "차량번호·유종·고정 주차장·보정계수"], ["주차장", "이름·좌표·기둥 표기 규칙"], ["운행", "예약키·상태·목적지·누계(예측/OCR/확정)"], ["주유 기록", "일시·금액·유종·카드 끝4자리·승인번호"],
      ["사진", "종류·저장키·촬영시각·삭제 예정일"], ["OCR 실행", "엔진·프롬프트 버전·결과·신뢰도"], ["경로 예측", "제공자·거리·소요시간"], ["제출", "방식·상태·시도 횟수·중복방지 키"], ["감사 기록", "수행자·변경 전/후·시각"],
    ];
    const ew = (CW - 4 * 0.2) / 5, eh = 1.1;
    for (let i = 0; i < 10; i++) {
      const x = MX + (i % 5) * (ew + 0.2), y = 4.45 + Math.floor(i / 5) * (eh + 0.15);
      box(s, { x, y, w: ew, h: eh, fill: C.background2, name: "entity" });
      txt(s, [run(ents[i][0], { bold: true, breakLine: true }), run(ents[i][1], { fontSize: 11, color: C.accent3 })], { x: x + 0.15, y: y + 0.12, w: ew - 0.25, h: eh - 0.2, fontSize: 13 });
    }
  }

  // A2
  {
    const s = newContent("부록", "A2", "부록 · 업무 규칙", "업무 검증 규칙 20개를 자동으로 적용합니다");
    const br = [
      ["BR-01", "도착누계 ≥ 출발누계", "저장 불가"], ["BR-02", "거리 = 도착누계 − 출발누계 (정수 km)", "—"], ["BR-03", "거리 상한: 시간당 100 km, 건당 1,000 km", "경고·사유"], ["BR-04", "OCR–예측 편차 > max(20 km, 30%)", "재확인"], ["BR-05", "OCR 판독 불가·신뢰도 낮음", "자동입력 안 함"],
      ["BR-06", "예측 = 출발누계 + 경로거리 × 보정계수", "—"], ["BR-07", "경로 = 기지 → 경유지 → 목적지 → 기지", "—"], ["BR-08", "기둥 번호는 주차장 표기 규칙 통과", "후보 제시"], ["BR-09", "주유일시 → 날짜 / 시(00~23) / 분(00~59)", "—"], ["BR-10", "주유일시가 예약 시간 범위 밖", "경고"],
      ["BR-11", "주유금액 0원 초과 30만원 이하", "오류·경고"], ["BR-12", "영수증 유종 ≠ 차량 유종", "경고"], ["BR-13", "법인카드 끝 4자리 불일치 (목록 제공 시)", "경고"], ["BR-14", "예약당 1회 제출, 승인번호 중복 금지", "차단"], ["BR-15", "같은 차량 직전 일지 미제출", "불확실 경고"],
      ["BR-16", "사진 촬영시각이 예약 ±12시간 밖", "경고"], ["BR-17", "사용자 확인 전 제출 금지, 원값·확정값 기록", "차단"], ["BR-18", "목적지 필수, 경유지 최대 5개", "입력 제한"], ["BR-19", "사용목적은 그룹웨어 옵션 중 선택", "선택 강제"], ["BR-20", "취소 영수증", "등록 불가"],
    ];
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 12, valign: "middle" } });
    const cell = (t, o = {}) => ({ text: t, options: { fontSize: 11, valign: "middle", color: C.text1, ...o } });
    const tw = (CW - 0.35) / 2;
    for (let h = 0; h < 2; h++) {
      const part = br.slice(h * 10, h * 10 + 10);
      const rows = [[hdr("ID"), hdr("규칙"), hdr("위반 시")], ...part.map(([a, b, c]) => [cell(a, { bold: true, color: C.accent2 }), cell(b), cell(c, { color: c === "—" ? C.accent3 : C.accent4, bold: c !== "—" })])];
      s.addTable(rows, { x: MX + h * (tw + 0.35), y: 1.8, w: tw, colW: [0.8, 3.85, tw - 4.65], rowH: [0.4, ...Array(10).fill(0.44)], border: { type: "solid", pt: 0.75, color: "D5DCE3" }, fill: { color: C.background1 }, margin: [0.03, 0.1, 0.03, 0.1], objectName: nm("table") });
    }
    txt(s, "수치 기준(100 km, 30%, 30만원 등)은 설정값으로 분리해 파일럿 결과로 조정합니다 · 상세: 작업지시서 §6", { x: MX, y: 6.65, w: CW, h: 0.3, fontSize: 11, color: C.accent3 });
  }

  // A3
  {
    const s = newContent("부록", "A3", "부록 · 필드 매핑", "그룹웨어 입력 필드별 값 출처와 변환 규칙");
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 12, valign: "middle" } });
    const cell = (t, o = {}) => ({ text: t, options: { fontSize: 11, valign: "middle", color: C.text1, ...o } });
    const src = (t, kind) => ({ text: t, options: { fontSize: 11, valign: "middle", bold: true, color: kind === "ocr" ? C.text1 : kind === "auto" ? C.accent3 : kind === "user" ? C.accent5 : C.accent2, fill: kind === "ocr" ? { color: C.accent1, transparency: 75 } : undefined } });
    const m = [
      ["운행", "예약정보", "드롭다운 (최근 예약)", ["오늘 예약 자동 매칭", "app"], "예약 키로 옵션 선택"],
      ["운행", "운전자·부서·일시·출발누계", "자동 입력", ["그룹웨어 자동", "auto"], "앱은 조회·표시, 직전 일지 미제출 경고"],
      ["운행", "사용목적", "드롭다운", ["사용자 선택 (최근값 기본)", "user"], "그룹웨어 옵션과 동기화"],
      ["운행", "목적지", "텍스트", ["장소 검색 결과 명칭", "user"], "필수"],
      ["운행", "경유지", "텍스트", ["장소 검색 결과 명칭", "user"], "최대 5개, 구분자는 화면 확인 후 확정"],
      ["운행", "도착누계(km)", "텍스트 (수기)", ["예측 → 계기판 OCR → 확정", "ocr"], "≥ 출발누계, 예측 편차·상한 검증"],
      ["운행", "거리", "자동 계산", ["그룹웨어 자동", "auto"], "앱도 동일 계산해 검증"],
      ["운행", "주차", "텍스트", ["고정 주차장명 + 기둥 OCR", "ocr"], "주차장별 표기 규칙 검증"],
      ["주유대장", "주유일시", "날짜 / 시(00~23) / 분(00~59)", ["영수증 OCR 거래일시", "ocr"], "3개 값으로 분해, 예약 시간 검증"],
      ["주유대장", "주유금액", "텍스트", ["영수증 OCR 결제 총액", "ocr"], "정수, 30만원 이하, 콤마 형식 확인"],
      ["주유대장", "지불방법", "기본값 '법인카드'", ["기본값 유지", "auto"], "카드 끝 4자리 검증 (선택)"],
      ["첨부", "사진추가", "수동 첨부", ["촬영 사진 자동 첨부", "app"], "계기판 · 기둥 · 영수증"],
    ];
    const rows = [[hdr("섹션"), hdr("필드"), hdr("현행 입력·형식"), hdr("To-Be 값 출처"), hdr("변환·검증")], ...m.map(([a, b, c, [d, k], e]) => [cell(a, { color: C.accent3 }), cell(b, { bold: true }), cell(c), src(d, k), cell(e, { color: C.accent3 })])];
    s.addTable(rows, { x: MX, y: 1.75, w: CW, colW: [1.05, 2.7, 2.45, 2.85, 3.083], rowH: [0.38, ...Array(12).fill(0.385)], border: { type: "solid", pt: 0.75, color: "D5DCE3" }, fill: { color: C.background1 }, margin: [0.02, 0.1, 0.02, 0.1], objectName: nm("table") });
    txt(s, [run("출처 색상  ", { bold: true }), run("OCR ", { bold: true, color: C.text1, highlight: HEX.accent1 }), run("  사용자 입력  ", { bold: true, color: C.accent5 }), run("  앱 자동  ", { bold: true, color: C.accent2 }), run("  그룹웨어 자동", { bold: true, color: C.accent3 })], { x: 6.2, y: 0.42, w: 6.533, h: 0.3, fontSize: 11, align: "right", valign: "middle" });
  }

  // A4
  {
    const s = newContent("부록", "A4", "부록 · 인계 준비", "인계 전 확보할 자료와 미결정 사항");
    box(s, { x: MX, y: 1.8, w: 5.7, h: 4.95, fill: C.background2, name: "checklist" });
    txt(s, "인계 전 확보 자료", { x: MX + 0.3, y: 1.98, w: 5, h: 0.4, fontSize: 16, bold: true });
    const items = [
      "그룹웨어 화면 캡처 (예약·일지·주유대장·저장 후)",
      "사용목적 · 지불방법 드롭다운 옵션 목록",
      "차량 목록 (차량번호 · 차종 · 유종 · 고정 주차장)",
      "주차장별 기둥 표기 체계 (사진 + 규칙)",
      "차종별 계기판 사진, 주유 영수증 샘플",
      "법인카드 끝 4자리 목록 (선택)",
      "IT 담당자 연락처, 보안성 검토 요청 경로",
    ];
    let y = 2.55;
    for (const t of items) {
      s.addShape(S.ROUNDED_RECTANGLE, { x: MX + 0.32, y: y + 0.06, w: 0.24, h: 0.24, rectRadius: 0.03, fill: { color: C.background1 }, line: { color: HEX.dk2, width: 1.25 }, objectName: nm("checkbox") });
      txt(s, t, { x: MX + 0.75, y, w: 4.75, h: 0.55, fontSize: 13 });
      y += 0.59;
    }
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 12, valign: "middle" } });
    const cell = (t, o = {}) => ({ text: t, options: { fontSize: 12, valign: "middle", color: C.text1, ...o } });
    const d = [
      ["연동 방식", "A안 확인 → 불가 시 B안, C안 상시", "IT · 보안"],
      ["외부 API 사용", "승인 전에는 샘플 데이터만", "보안"],
      ["호스팅·외부망 접근", "사내 서버 + 허용된 모바일 접근", "IT"],
      ["로그인 방식", "사내 SSO, 불가 시 사번+메일 인증", "IT"],
      ["OCR 엔진", "Vision LLM, 정확도 평가 후 확정", "개발 부서"],
      ["사진 보관 기간", "90일", "총무 · 보안"],
      ["경유지·금액 입력 형식", "화면 확인 후 확정", "현업"],
      ["파일럿 대상", "차량 1~2대, 사용자 5~10명", "현업"],
    ];
    const rows = [[hdr("미결정 사항"), hdr("기본 가정"), hdr("결정 주체")], ...d.map(([a, b, c]) => [cell(a, { bold: true }), cell(b), cell(c, { color: C.accent2, bold: true })])];
    s.addTable(rows, { x: 6.65, y: 1.8, w: 6.083, colW: [1.9, 2.9, 1.283], rowH: [0.4, ...Array(8).fill(0.55)], border: { type: "solid", pt: 0.75, color: "D5DCE3" }, fill: { color: C.background1 }, margin: [0.03, 0.1, 0.03, 0.1], objectName: nm("table") });
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  await koreanFonts(OUT);
  console.log("wrote", OUT);
}

// 한글: 테마 동아시아 글꼴을 맑은 고딕으로, 텍스트 언어를 ko-KR로
async function koreanFonts(file) {
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const theme = "ppt/theme/theme1.xml";
  let t = await zip.file(theme).async("string");
  t = t.replace(/<a:ea typeface=""\/>/g, '<a:ea typeface="맑은 고딕"/>');
  zip.file(theme, t);
  for (const name of Object.keys(zip.files)) {
    if (!/^ppt\/(slides|slideLayouts|slideMasters|notesSlides)\/[^/]+\.xml$/.test(name)) continue;
    let x = await zip.file(name).async("string");
    x = x.replace(/lang="en-US"/g, 'lang="ko-KR"');
    zip.file(name, x);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

build().catch((e) => { console.error(e); process.exit(1); });
