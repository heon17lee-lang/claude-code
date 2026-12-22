// 업무차량 운행일지 자동화 설계안 — pptxgenjs 생성 스크립트
// 디자인: BPO지원그룹 보고서 템플릿(AI 경비정산 검증 Agent v0.3)의 테마·레이아웃·구성 요소를 따름
// 실행: npm i pptxgenjs react-icons react react-dom sharp 후
//       NODE_PATH=<node_modules> node build_deck.js <out.pptx> && zip -dq <out.pptx> '*/'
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

// 템플릿 테마와 동일한 색상·글꼴 (Pretendard, 한글은 테마 Hang 글꼴 = 맑은 고딕)
const THEME = {
  name: "Vehicle Log Automation",
  headFontFace: "Pretendard",
  bodyFontFace: "Pretendard",
  colors: {
    dk1: "475467", lt1: "FFFFFF", dk2: "0F1B3D", lt2: "F2F4F7",
    accent1: "3E5BF2", accent2: "0E9384", accent3: "7A5AF8", accent4: "DC6803",
    accent5: "079455", accent6: "D92D20", hlink: "3E5BF2", folHlink: "7A5AF8",
  },
};
const HEX = THEME.colors;
const WHITE = "FFFFFF";
const BORDER = "E4E7EC";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "업무차량 운행일지 자동화 설계안";
pres.subject = "업무차량 9대 예약 · 반납 · 자동 기록 · 확인 · 월 마감 기반 운행일지 기록 체계 설계 및 추진 계획 (v0.4)";
pres.author = "BPO지원그룹";
pres.company = "BPO지원그룹";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const S = pres.shapes;

const MX = 0.6;
const CW = 12.133;
const XR = MX + CW; // 12.733
const FOOT = "업무차량 운행일지 자동화  ·  BPO지원그룹";

// ---------- icons ----------
const iconCache = {};
async function icon(name, hex, px = 256) {
  const key = `${name}-${hex}`;
  if (iconCache[key]) return iconCache[key];
  if (!lu[name]) throw new Error("icon not found: " + name);
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(lu[name], { size: px, color: "#" + hex }));
  const buf = await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer();
  iconCache[key] = "image/png;base64," + buf.toString("base64");
  return iconCache[key];
}

// ---------- layouts (템플릿: COVER · SECTION · CONTENT · CONTENT_DARK · END) ----------
pres.defineSlideMaster({
  title: "COVER",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.75, y: 2.35, w: 7.6, h: 0.95, fontSize: 44, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.75, y: 3.45, w: 7.4, h: 1.05, fontSize: 17, color: C.background2, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.9, y: 3.15, w: 7.4, h: 0.85, fontSize: 40, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.9, y: 4.1, w: 7.2, h: 0.9, fontSize: 16, color: C.background2, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
function contentLayout(title, dark) {
  pres.defineSlideMaster({
    title,
    background: { color: dark ? C.text2 : C.background1 },
    objects: [
      { placeholder: { options: { name: "kicker", type: "body", x: MX, y: 0.42, w: 9, h: 0.28, fontSize: 12, bold: true, color: dark ? C.background2 : C.accent1, valign: "middle", align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.7, w: CW, h: 0.62, fontSize: 28, bold: true, color: dark ? C.background1 : C.text2, valign: "middle", align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "sub", type: "body", x: MX, y: 1.32, w: CW, h: 0.4, fontSize: 15, color: dark ? C.background2 : C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
      { text: { text: FOOT, options: { x: MX, y: 7.0, w: 6, h: 0.28, fontSize: 10, color: dark ? C.background2 : C.text1, margin: 0, valign: "middle" } } },
    ],
    slideNumber: { x: 12.133, y: 7.0, w: 0.6, h: 0.28, fontSize: 10, color: dark ? C.background2 : C.text1, align: "right" },
  });
}
contentLayout("CONTENT", false);
contentLayout("CONTENT_DARK", true);
pres.defineSlideMaster({
  title: "END",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 3.25, w: CW, h: 1.0, fontSize: 28, bold: true, color: C.text2, valign: "middle", align: "center", margin: 0 }, text: "" } },
  ],
});

// ---------- helpers ----------
let N = 0;
const nm = (p) => `${p}-${++N}`;
const run = (text, options = {}) => ({ text, options });
const fillOf = (color, transparency) => ({ color, ...(transparency != null ? { transparency } : {}) });
const HAIR = () => ({ color: C.text1, transparency: 84, width: 0.75 }); // 템플릿 카드 테두리(tx1 16%)

function txt(slide, text, o) {
  slide.addText(text, { isTextBox: true, margin: 0, valign: "top", fontSize: 14, color: C.text1, objectName: nm("text"), ...o });
}
// 흰 카드 + 옅은 테두리 (템플릿 기본 카드)
function card(slide, x, y, w, h, o = {}) {
  slide.addShape(S.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: o.r != null ? o.r : 0.12,
    fill: fillOf(o.fill || C.background1, o.transparency),
    line: o.line === false ? { type: "none" } : (o.line || HAIR()),
    objectName: nm(o.name || "card"),
  });
}
// 회색 패널 (요약 행 · 핵심 메시지 바)
function panel(slide, x, y, w, h, o = {}) {
  card(slide, x, y, w, h, { fill: C.background2, line: false, r: 0.14, ...o });
}
// 색 사각 아이콘 (템플릿 모티프)
async function iconSq(slide, ic, x, y, d, fill, o = {}) {
  slide.addShape(S.ROUNDED_RECTANGLE, { x, y, w: d, h: d, rectRadius: d * 0.24, fill: fillOf(fill, o.transparency), line: { type: "none" }, objectName: nm("icon-bg") });
  const s = d * 0.54;
  slide.addImage({ data: await icon(ic, o.iconHex || WHITE), x: x + (d - s) / 2, y: y + (d - s) / 2, w: s, h: s, altText: o.alt || "아이콘", objectName: nm("icon") });
}
async function iconDot(slide, ic, x, y, d, fill, o = {}) {
  slide.addShape(S.OVAL, { x, y, w: d, h: d, fill: fillOf(fill, o.transparency), line: { type: "none" }, objectName: nm("icon-bg") });
  const s = d * 0.56;
  slide.addImage({ data: await icon(ic, o.iconHex || WHITE), x: x + (d - s) / 2, y: y + (d - s) / 2, w: s, h: s, altText: o.alt || "아이콘", objectName: nm("icon") });
}
async function iconImg(slide, ic, x, y, s, hex) {
  slide.addImage({ data: await icon(ic, hex), x, y, w: s, h: s, altText: "아이콘", objectName: nm("icon") });
}
function badge(slide, n, x, y, d, o = {}) {
  slide.addText(String(n), { x, y, w: d, h: d, shape: S.OVAL, fill: { color: o.fill || C.accent1 }, line: { type: "none" }, color: o.color || C.background1, fontSize: o.fs || 12, bold: true, align: "center", valign: "middle", margin: 0, objectName: nm("badge") });
}
function pill(slide, text, x, y, w, h, o = {}) {
  slide.addText(text, {
    x, y, w, h, shape: S.ROUNDED_RECTANGLE, rectRadius: o.r != null ? o.r : h / 2,
    fill: fillOf(o.fill || C.accent1, o.transparency), line: o.line || { type: "none" },
    color: o.color || C.background1, fontSize: o.fs || 11.5, bold: o.bold !== false,
    align: o.align || "center", valign: "middle", margin: o.margin != null ? o.margin : 0, objectName: nm(o.name || "pill"),
  });
}
// 파란 원 안 > 화살표 (템플릿 단계 연결)
async function stepArrow(slide, x, y, d = 0.3) {
  await iconDot(slide, "LuChevronRight", x, y, d, C.accent1);
}
async function chevronIcon(slide, x, y, s = 0.24) {
  await iconImg(slide, "LuChevronRight", x, y, s, HEX.dk1);
}
// 하단 핵심 메시지 바 (템플릿: 회색 바 + 색 원 아이콘 + 굵은 문장)
async function keyMsg(slide, ic, fill, text, y = 6.12) {
  panel(slide, MX, y, CW, 0.62, { name: "key-message" });
  await iconDot(slide, ic, 0.8, y + 0.13, 0.36, fill);
  txt(slide, text, { x: 1.32, y, w: 11.23, h: 0.62, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
}
function arrowR(slide, x, y, w, o = {}) {
  slide.addShape(S.LINE, { x, y, w, h: 0, line: { color: o.color || C.text1, transparency: o.transparency != null ? o.transparency : 40, width: o.width || 1.5, endArrowType: "triangle" }, objectName: nm("arrow") });
}
function arrowD(slide, x, y, h, o = {}) {
  slide.addShape(S.LINE, { x, y, w: 0, h, line: { color: o.color || C.text1, transparency: o.transparency != null ? o.transparency : 40, width: o.width || 1.5, endArrowType: "triangle" }, objectName: nm("arrow") });
}
// 표: 템플릿과 같이 남색 헤더 + 흰 본문 + E4E7EC 테두리
const TH = (t, o = {}) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 13, valign: "middle", ...o } });
const TD = (t, o = {}) => ({ text: t, options: { fontSize: 12, valign: "middle", color: C.text1, ...o } });
function table(slide, rows, o) {
  slide.addTable(rows, { border: { type: "solid", pt: 0.75, color: BORDER }, fill: { color: C.background1 }, margin: [0.04, 0.12, 0.04, 0.12], objectName: nm("table"), ...o });
}

function newContent(sectionTitle, kicker, title, sub, dark = false) {
  const s = pres.addSlide({ masterName: dark ? "CONTENT_DARK" : "CONTENT", sectionTitle });
  s.addText(kicker, { placeholder: "kicker", charSpacing: 1 });
  s.addText(title, { placeholder: "title" });
  s.addText(sub, { placeholder: "sub" });
  return s;
}

// 섹션 간지 (템플릿: SECTION 라벨 + 큰 번호 + 제목·부제 + 우측 목차)
const TOC = [["01", "현황 분석 (AS-IS)"], ["02", "To-Be 설계"], ["03", "구현 방안"], ["04", "추진 계획"]];
function sectionSlide(sectionTitle, label, num, title, sub, toc, cur) {
  const s = pres.addSlide({ masterName: "SECTION", sectionTitle });
  txt(s, label, { x: 0.9, y: 1.85, w: 3, h: 0.3, fontSize: 12, bold: true, color: C.background2, charSpacing: 3, valign: "middle" });
  txt(s, num, { x: 0.9, y: 2.1, w: 3, h: 1.0, fontSize: 66, bold: true, color: C.accent1, valign: "middle" });
  s.addText(title, { placeholder: "title" });
  s.addText(sub, { placeholder: "body" });
  toc.forEach(([n, t], i) => {
    const y = 2.05 + i * 0.92;
    const on = i === cur;
    if (on) card(s, 8.75, y, 3.98, 0.72, { fill: C.background1, transparency: 88, line: false, r: 0.12, name: "toc-current" });
    txt(s, n, { x: 9.0, y, w: 0.6, h: 0.72, fontSize: 15, bold: true, color: on ? C.accent1 : C.background1, transparency: on ? 0 : 50, valign: "middle" });
    txt(s, t, { x: 9.6, y, w: 3.0, h: 0.72, fontSize: 16, bold: on, color: C.background1, transparency: on ? 0 : 40, valign: "middle" });
  });
  return s;
}

// 위쪽 화살표 (선 시작점에 화살촉)
function arrowU(slide, x, y, h, o = {}) {
  slide.addShape(S.LINE, { x, y, w: 0, h, line: { color: o.color || C.text1, transparency: o.transparency != null ? o.transparency : 40, width: o.width || 1.5, beginArrowType: "triangle" }, objectName: nm("arrow") });
}

async function build() {
  // =====================================================================
  // 표지
  // =====================================================================
  pres.addSection({ title: "표지 · 요약" });
  {
    const s = pres.addSlide({ masterName: "COVER", sectionTitle: "표지 · 요약" });
    pill(s, "업무 자동화 설계안", 0.75, 1.72, 2.05, 0.38, { fs: 13 });
    txt(s, "차량 예약  ·  운행일지  ·  주유대장", { x: 3.0, y: 1.72, w: 5, h: 0.38, fontSize: 15, color: C.background2, valign: "middle" });
    s.addText("업무차량 운행일지 자동화", { placeholder: "title" });
    s.addText("단체톡방으로 공유하던 운행 정보를\n사진 몇 장으로 받아\n운행일지까지 자동으로 정리하는 구조", { placeholder: "body" });
    pill(s, "작업지시서 v0.13 별첨  ·  추진 방향 포함", 0.75, 4.82, 3.75, 0.38, { fill: C.text2, line: { color: C.background1, transparency: 60, width: 0.75 }, fs: 12 });
    txt(s, "BPO지원그룹", { x: 0.75, y: 6.05, w: 4, h: 0.36, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
    txt(s, "2026.12  ·  v0.4", { x: 0.75, y: 6.42, w: 4, h: 0.32, fontSize: 13, color: C.background2, valign: "middle" });

    const steps = [
      ["LuCalendarCheck", C.accent1, "예약", "빈 시간만 선택 · 겹침 방지"],
      ["LuCamera", C.accent2, "반납", "사진 2~3장 · 주차 위치 선택"],
      ["LuFileCheck", C.accent3, "자동 기록", "판독 · 규칙 통과 시 즉시"],
      ["LuUserCheck", C.accent4, "확인 · 마감", "경고 건 · 월 마감"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = 8.8 + i * 0.25, y = 1.8 + i * 1.02, w = 3.9 - i * 0.5;
      card(s, x, y, w, 0.82, { fill: C.background1, transparency: 90, line: { color: C.background1, transparency: 78, width: 0.75 }, r: 0.14, name: "cover-card" });
      await iconSq(s, steps[i][0], x + 0.17, y + 0.16, 0.5, steps[i][1]);
      txt(s, steps[i][2], { x: x + 0.82, y: y + 0.11, w: w - 0.9, h: 0.32, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
      txt(s, steps[i][3], { x: x + 0.82, y: y + 0.43, w: w - 0.9, h: 0.28, fontSize: 11, color: C.background2, valign: "middle" });
    }
    txt(s, "확인 · 연락은 시스템이, 예외 확인은 담당자가", { x: 8.55, y: 5.92, w: 4.4, h: 0.3, fontSize: 11, color: C.background2, align: "center", valign: "middle" });
    s.addNotes("업무차량 운행일지 자동화 설계안을 보고드립니다. 대상은 DS지원사업부 7대와 ESOP사업부 2대, 모두 9대입니다. 지금은 운행하는 분들이 단체톡방에서 마지막 주행거리 같은 정보를 서로 공유하고 있고, 이를 모아 관리할 전담 인원은 없는 상황입니다. 그래서 이미 공유하고 있는 정보를 사진 몇 장으로 받아 운행일지까지 자동으로 정리되게 설계했습니다. 업무차량은 앱에서 빈 시간만 골라 예약하고, 반납할 때 차량 공유 앱처럼 사진 두세 장과 주차 위치만 남기면 됩니다. 저희가 먼저 프로토타입을 만들어 검증하고, 효과가 확인된 기능만 총무타임으로 옮기는 방안을 협의하려고 합니다.");
  }

  // =====================================================================
  // 요약
  // =====================================================================
  {
    const s = newContent("표지 · 요약", "EXECUTIVE SUMMARY", "요약", "단체톡방으로 공유하던 운행 정보를 사진 몇 장으로 받아, 운행일지까지 자동으로 이어지게 설계했습니다");
    const rowLabel = async (y, h, ic, head, sub, hl) => {
      const cy = y + h / 2;
      await iconSq(s, ic, 0.85, cy - 0.26, 0.52, hl ? C.accent1 : C.text2);
      txt(s, head, { x: 1.55, y: cy - 0.33, w: 1.75, h: 0.32, fontSize: 17, bold: true, color: hl ? C.accent1 : C.text2, valign: "middle" });
      txt(s, sub, { x: 1.55, y: cy + 0.02, w: 1.75, h: 0.26, fontSize: 11, color: C.text1, valign: "middle" });
      s.addShape(S.LINE, { x: 3.22, y: cy - 0.28, w: 0, h: 0.56, line: { color: hl ? C.accent1 : C.text1, transparency: hl ? 50 : 78, width: 0.75 }, objectName: nm("divider") });
    };
    // 1) 현황
    panel(s, MX, 1.98, CW, 0.95, { name: "summary-row" });
    await rowLabel(1.98, 0.95, "LuClipboardList", "현황", "AS-IS");
    const stats = [["차량 9대", "사내물류 5 · 업무차량 4", C.text2], ["단톡방 공유", "마지막 주행거리 등 공유 중", C.accent5], ["직접 전달", "차 키는 이용자끼리 전달", C.text2], ["전담자 부재", "취합 · 확인 · 마감 역할", C.accent4]];
    stats.forEach(([a, b, c], i) => {
      const x = 3.5 + i * 2.235;
      txt(s, a, { x, y: 2.08, w: 2.15, h: 0.46, fontSize: 22, bold: true, color: c, valign: "middle" });
      txt(s, b, { x, y: 2.54, w: 2.15, h: 0.28, fontSize: 12, valign: "middle" });
    });
    // 2) 설계
    panel(s, MX, 3.05, CW, 0.95, { name: "summary-row" });
    await rowLabel(3.05, 0.95, "LuCpu", "설계", "TO-BE");
    const flow = [["LuCalendarCheck", C.accent1, "예약", "앱 · 겹침 방지"], ["LuCamera", C.accent2, "반납", "사진 · 위치 선택"], ["LuFileCheck", C.accent3, "자동 기록", "판독 · 거리 비교"], ["LuUserCheck", C.accent4, "확인 · 마감", "경고 건 · 월 마감"]];
    for (let i = 0; i < 4; i++) {
      const x = 3.5 + i * 2.325;
      await iconDot(s, flow[i][0], x, 3.29, 0.46, flow[i][1]);
      txt(s, flow[i][2], { x: x + 0.6, y: 3.22, w: 1.5, h: 0.3, fontSize: 15, bold: true, color: flow[i][1], valign: "middle" });
      txt(s, flow[i][3], { x: x + 0.6, y: 3.54, w: 1.4, h: 0.28, fontSize: 12, valign: "middle" });
      if (i < 3) await chevronIcon(s, x + 2.04, 3.4, 0.24);
    }
    // 3) 역할별 변화
    panel(s, MX, 4.12, CW, 1.0, { name: "summary-row" });
    await rowLabel(4.12, 1.0, "LuUsers", "역할별 변화", "운행자 · 담당자");
    txt(s, "운행자는 사진만, 운전 담당은 시작 · 마침만, 관리 담당자는 확인이 필요한 건과 월 마감만", { x: 3.5, y: 4.22, w: 9.0, h: 0.32, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const chips = ["운행자: 예약 → 사진 → 위치 선택", "시스템: 판독 · 자동 기록 · 알림", "관리 담당: 필요한 건만 확인"];
    const cws = [2.85, 2.65, 2.75];
    let cx = 3.5;
    for (let i = 0; i < 3; i++) {
      if (i === 1) pill(s, chips[i], cx, 4.66, cws[i], 0.32, { fill: C.background1, color: C.text2, line: { color: C.text1, transparency: 78, width: 0.75 } });
      else pill(s, chips[i], cx, 4.66, cws[i], 0.32, { fill: C.accent1, transparency: 88, color: C.accent1 });
      if (i < 2) await iconImg(s, "LuChevronRight", cx + cws[i] + 0.06, 4.72, 0.2, HEX.dk1);
      cx += cws[i] + 0.32;
    }
    // 4) 추진 방향 (강조)
    card(s, MX, 5.24, CW, 1.15, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, r: 0.14, name: "summary-row" });
    await rowLabel(5.24, 1.15, "LuFlag", "추진 방향", "3단계로 추진", true);
    const nx = [["설계 · 프로토타입", "BPO지원그룹이 먼저 제작", "단일 HTML + Supabase"], ["파일럿 검증", "1차 5대 → 2차 9대", "효과 있는 기능 선별"], ["총무타임 이관 협의", "기업부설연구소와 협의", "검증된 기능만 이관"]];
    for (let i = 0; i < 3; i++) {
      const x = 3.5 + i * 3.1;
      card(s, x, 5.34, 2.74, 0.95, { line: false, r: 0.1, name: "next-step" });
      badge(s, i + 1, x + 0.18, 5.44, 0.32);
      txt(s, nx[i][0], { x: x + 0.6, y: 5.44, w: 2.1, h: 0.32, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, nx[i][1] + "\n" + nx[i][2], { x: x + 0.6, y: 5.79, w: 2.1, h: 0.46, fontSize: 12 });
      if (i < 2) await stepArrow(s, x + 2.77, 5.67, 0.3);
    }
    txt(s, "※ 대상 9대 = DS지원사업부 7(사내물류 5 · 업무차량 2) + ESOP사업부 2(업무차량)\n※ 총무타임 = 기업부설연구소가 제작 · 관리하는 사내 총무 앱. 1 · 2단계에서는 연동하지 않고 따로 운영합니다", { x: MX, y: 6.46, w: CW, h: 0.4, fontSize: 10, valign: "middle" });
    s.addNotes("요약입니다. 현황부터 보면, 대상은 9대이고 운행하는 분들이 단체톡방에서 마지막 주행거리 같은 정보를 공유하고 있습니다. 차 키도 이용자끼리 직접 주고받습니다. 다만 공유된 정보를 모아 정리하고 확인하고 마감할 전담 인원은 현재 없습니다. 설계는 네 단계입니다. 업무차량은 앱에서 빈 시간만 골라 예약하고, 반납할 때 사진과 주차 위치를 남기면, 시스템이 판독과 규칙 검사를 해서 통과한 건은 바로 기록하고, 확인이 필요한 건만 관리 담당자가 본 뒤 월말에 마감합니다. 사내물류 차량은 예약 없이 운전 담당이 하루 시작과 끝만 누르면 됩니다. 추진은 세 단계입니다. 저희 BPO지원그룹이 먼저 설계를 마무리하고 프로토타입을 만들고, 5대에서 9대로 넓혀 가며 검증합니다. 그 결과 효과가 있는 기능만 골라, 기업부설연구소가 관리하는 총무타임으로 옮기는 방안을 3단계에서 협의합니다.");
  }

  // =====================================================================
  // 목차
  // =====================================================================
  {
    const s = newContent("표지 · 요약", "CONTENTS", "목차", "현황 분석부터 To-Be 설계, 구현 방안, 추진 계획과 요청 사항까지 정리했습니다");
    const cols = [
      ["LuClipboardList", "01", "현황 분석 (AS-IS)", [["1-1 차량 9대 · 운영 현황", 1], ["1-2 현행 업무 흐름", 1], ["1-3 이어받을 것 · 보완할 것"], ["1-4 기록 항목 · 값 출처"]]],
      ["LuWandSparkles", "02", "To-Be 설계", [["2-1 새 기록 프로세스", 1], ["2-2 업무차량 예약"], ["2-3 반납 (차량 공유 앱식)", 1], ["2-4 실물 키 인계", 1], ["2-5 관리 콘솔 · 자동 기록", 1], ["2-6 누락 없는 수집"], ["2-7 계기판 · 기준 누계"], ["2-8 예상 주행거리", 1], ["2-9 예상 · 실측 비교", 1], ["2-10 주차 위치 · 주유"], ["2-11 사내물류 차량-일"], ["2-12 탑승 안내 · 위치 원칙"]]],
      ["LuBlocks", "03", "구현 방안", [["3-1 시스템 구성", 1], ["3-2 처리 방식", 1], ["3-3 판독 API"], ["3-4 지도 API", 1], ["3-5 실차 판독 반복 테스트", 1], ["3-6 월 마감 · 내보내기"], ["3-7 보안 · 리스크"]]],
      ["LuFlag", "04", "추진 계획", [["4-1 추진 일정 (3단계)", 1], ["4-2 역할 분담 · 이관", 1], ["4-3 기대효과 · 성과지표"], ["4-4 결론 및 요청 사항", 1]]],
    ];
    const w = 2.84, gap = (CW - 4 * w) / 3;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + gap);
      const [ic, no, head, items] = cols[i];
      card(s, x, 2.0, w, 4.6, { name: "toc-card" });
      await iconSq(s, ic, x + 0.25, 2.25, 0.52, C.accent1);
      txt(s, no, { x: x + w - 1.1, y: 2.25, w: 0.85, h: 0.52, fontSize: 24, bold: true, color: C.accent1, transparency: 30, align: "right", valign: "middle" });
      txt(s, head, { x: x + 0.25, y: 2.95, w: w - 0.45, h: 0.4, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
      txt(s, items.map(([t, hl], k) => run(t, { bold: !!hl, color: hl ? C.accent1 : C.text1, breakLine: k < items.length - 1 })), { x: x + 0.25, y: 3.55, w: w - 0.35, h: 2.98, fontSize: 12, paraSpaceAfter: 3.5 });
    }
    txt(s, "파란색 항목은 이번 보고에서 중점 논의할 내용입니다  ·  부록 A1~A4: 상태 흐름 · 업무 규칙 38개 · 운행일지 항목 · 확인 필요 사항", { x: MX, y: 6.68, w: CW, h: 0.26, fontSize: 10, valign: "middle" });
  }

  // =====================================================================
  // SECTION 01
  // =====================================================================
  pres.addSection({ title: "01 현황 분석" });
  sectionSlide("01 현황 분석", "SECTION", "01", "현황 분석 (AS-IS)", "차량 9대 · 운영 현황  ·  현행 흐름  ·  보완할 것  ·  기록 항목", TOC, 0);

  // 1-1 차량 9대 · 운영 현황
  {
    const s = newContent("01 현황 분석", "1-1  VEHICLES & OPERATION", "차량 9대 · 운영 현황", "사내물류 5대는 거의 매일, 업무차량 4대는 주 2~3회 운행하며, 운행 정보는 단체톡방으로 공유하고 있습니다");
    const F = 11.5;
    const H = (t) => TH(t, { fontSize: 12, align: "center" });
    const c = (t, o = {}) => TD(t, { fontSize: F, align: "center", ...o });
    const fix = () => c("고정 · 백업"), res = () => c("예약 이용");
    const logiFill = { fill: { color: C.accent4, transparency: 93 } };
    const bizFill = { fill: { color: C.accent1, transparency: 93 } };
    const rows = [
      [H("사업부"), H("구분"), H("차량"), H("대수"), H("사용 위치"), H("유종"), H("이용 빈도"), H("운행 방식")],
      [c("DS지원사업부", { rowspan: 5, bold: true, color: C.text2 }), c("사내물류", { rowspan: 3, bold: true, color: C.accent4, ...logiFill }), c("카니발", { color: C.text2, bold: true }), c("2"), c("기흥/화성"), c("휘발유"), c("거의 매일"), fix()],
      [c("스타리아", { color: C.text2, bold: true }), c("2"), c("기흥/화성"), c("경유", { bold: true, color: C.text2 }), c("거의 매일"), fix()],
      [c("레이", { color: C.text2, bold: true }), c("1"), c("평택"), c("휘발유"), c("거의 매일"), fix()],
      [c("업무차량", { rowspan: 2, bold: true, color: C.accent1, ...bizFill }), c("셀토스", { color: C.text2, bold: true }), c("1"), c("기흥/화성"), c("휘발유"), c("주 2~3회"), res()],
      [c("티볼리", { color: C.text2, bold: true }), c("1"), c("평택"), c("휘발유"), c("주 2~3회*"), res()],
      [c("ESOP사업부", { bold: true, color: C.text2 }), c("업무차량", { bold: true, color: C.accent1, ...bizFill }), c("스포티지", { color: C.text2, bold: true }), c("2"), c("동탄"), c("휘발유"), c("주 2~3회*"), res()],
      [c("합계", { bold: true, color: C.text2, fill: { color: C.background2 } }), c("사내물류 5 · 업무 4", { bold: true, color: C.text2, fill: { color: C.background2 }, colspan: 2 }), c("9", { bold: true, color: C.text2, fill: { color: C.background2 } }), c("3개 위치", { fill: { color: C.background2 } }), c("경유 2", { fill: { color: C.background2 } }), c("상시 운행 5 · 예약 이용 4", { colspan: 2, fill: { color: C.background2 } })],
    ];
    table(s, rows, { x: MX, y: 1.98, w: 8.0, colW: [1.3, 1.05, 1.0, 0.55, 1.1, 0.75, 1.1, 1.15], rowH: [0.38, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4], margin: [0.02, 0.06, 0.02, 0.06] });
    // 운영 방식 범례
    const ly = 5.3;
    pill(s, "사내물류", MX, ly, 0.95, 0.28, { fill: C.accent4, fs: 10.5, r: 0.06 });
    txt(s, "예약 없이 상시 운행 · 업무 이동 불가 · 고정 담당(연차 땐 백업) 운전 · 직원 간혹 탑승", { x: MX + 1.05, y: ly, w: 7.0, h: 0.28, fontSize: 11, valign: "middle" });
    pill(s, "업무차량", MX, ly + 0.34, 0.95, 0.28, { fill: C.accent1, fs: 10.5, r: 0.06 });
    txt(s, "예약 후 이용(보직자는 예약 없이 쓰기도 함) · 키는 직전 이용자에게 직접 받음  ·  * 가정", { x: MX + 1.05, y: ly + 0.34, w: 7.0, h: 0.28, fontSize: 11, valign: "middle" });

    const tx0 = 8.85, tw = XR - tx0, th = 0.9, tg = (5.98 - 1.98 - 4 * th) / 3;
    const tiles = [
      ["LuMessagesSquare", C.accent5, "단체톡방", "지금의 공유 방식", "마지막 주행거리 등을 서로 공유"],
      ["LuCalendarDays", C.accent1, "월 150~160건", "예상 운행 건수", "사내물류 110 + 업무차량 36~52"],
      ["LuCamera", C.accent2, "월 300~450장", "예상 사진", "계기판 · 주차 · 영수증"],
      ["LuMail", C.accent3, "메일 알림", "메신저는 폐쇄망", "회사 메일 기본 · SMS 선택"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = tx0, y = 1.98 + i * (th + tg);
      card(s, x, y, tw, th, { name: "tile" });
      await iconSq(s, tiles[i][0], x + 0.18, y + (th - 0.44) / 2, 0.44, tiles[i][1]);
      txt(s, [run(tiles[i][2] + "  ", { bold: true, color: tiles[i][1], fontSize: 18 }), run(tiles[i][3], { bold: true, color: C.text2, fontSize: 12 })], { x: x + 0.78, y: y + 0.1, w: tw - 0.88, h: 0.4, valign: "middle" });
      txt(s, tiles[i][4], { x: x + 0.78, y: y + 0.5, w: tw - 0.88, h: 0.3, fontSize: 11, valign: "middle" });
    }
    await keyMsg(s, "LuTarget", C.accent1, "이미 공유하고 있는 정보를 한곳에 모아, 9대 모두 같은 양식의 운행일지로 이어지게 합니다");
    s.addNotes("먼저 대상 차량과 운영 현황입니다. DS지원사업부는 사내물류 차량으로 기흥/화성의 카니발 2대와 스타리아 2대, 평택의 레이 1대가 있고, 업무차량으로 기흥/화성 셀토스와 평택 티볼리가 있습니다. ESOP사업부는 동탄에 업무차량 스포티지 2대가 있습니다. 유종은 스타리아만 경유이고 나머지는 휘발유입니다. 사내물류 차량은 예약 없이 거의 매일 운행하고, 차량마다 고정 담당이 운전하다 연차 때는 백업 인원이 운전합니다. 업무차량은 예약 후 쓰고, 보직자분들은 예약 없이 쓰기도 합니다. 운행 정보는 단체톡방에서 마지막 주행거리 등을 서로 공유하고 있습니다. 이 정보를 운행일지로 정리하면 월 150~160건, 사진은 월 300~450장 정도로 예상합니다. 이미 공유하고 있는 정보를 한곳에 모아 9대 모두 같은 양식의 운행일지로 이어지게 하는 것이 이번 설계의 목표입니다.");
  }

  // 1-2 현행 업무 흐름 (이용자 2개 레인 → 단체톡방 → 관리 역할)
  {
    const s = newContent("01 현황 분석", "1-2  CURRENT PROCESS", "현행 업무 흐름 — 공유는 되고, 관리할 역할이 비어 있습니다", "운행하는 분들은 단체톡방으로 정보를 나누고 있지만, 이를 취합하고 확인할 전담 인원은 현재 없습니다");
    const lh = 1.12, y1 = 1.98, y2 = 3.22, y3 = 4.72, h3 = 1.22;
    pill(s, "운행자\n(업무차량)", MX, y1, 1.3, lh, { fill: C.text2, fs: 13, r: 0.12 });
    pill(s, "운전 담당\n(사내물류)", MX, y2, 1.3, lh, { fill: C.accent2, fs: 13, r: 0.12 });
    pill(s, "관리 담당\n(현재 부재)", MX, y3, 1.3, h3, { fill: C.background1, color: C.accent4, fs: 13, r: 0.12, line: { color: C.accent4, width: 1.25, dashType: "dash" } });
    const lx = 2.1, g = 0.25, sw = (XR - lx - 3 * g) / 4;
    const X = (i) => lx + i * (sw + g);
    const cell = async (i, y, n, title, desc) => {
      card(s, X(i), y, sw, lh, { name: "step" });
      badge(s, n, X(i) + 0.2, y + 0.18, 0.32, { fill: C.accent1 });
      txt(s, title, { x: X(i) + 0.65, y: y + 0.16, w: sw - 0.8, h: 0.36, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
      txt(s, desc, { x: X(i) + 0.2, y: y + 0.58, w: sw - 0.3, h: 0.48, fontSize: 12 });
    };
    await cell(0, y1, 1, "예약 · 운행", "예약하거나 바로 이용\n직전 이용자에게 키 받음");
    await cell(1, y1, 2, "반납", "계기판 · 주차 위치 확인\n다음 이용자에게 키 전달");
    await chevronIcon(s, X(0) + sw + 0.015, y1 + 0.22, 0.22);
    panel(s, X(0), y2, 2 * sw + g, lh, { name: "logi" });
    await iconDot(s, "LuTruck", X(0) + 0.25, y2 + 0.35, 0.42, C.accent2);
    txt(s, [run("거의 매일 상시 운행", { bold: true, color: C.text2, breakLine: true }), run("고정 담당이 운전, 연차 땐 백업이 운전\n거점 간 이동하는 직원이 간혹 함께 탑승", { fontSize: 12 })], { x: X(0) + 0.85, y: y2, w: 2 * sw + g - 1.0, h: lh, fontSize: 14.5, valign: "middle" });
    // 단체톡방 (두 레인 공통)
    const cx = X(2) + 0.12, cw = XR - cx, ch = y2 + lh - y1;
    card(s, cx, y1, cw, ch, { fill: C.accent5, transparency: 92, line: { color: C.accent5, width: 1 }, name: "chat" });
    await iconSq(s, "LuMessagesSquare", cx + 0.25, y1 + 0.24, 0.52, C.accent5);
    txt(s, [run("단체톡방 공유", { bold: true, color: C.text2, fontSize: 16, breakLine: true }), run("지금도 하고 있는 일", { bold: true, color: C.accent5, fontSize: 12 })], { x: cx + 0.92, y: y1 + 0.2, w: cw - 1.1, h: 0.6, valign: "middle" });
    const chat = ["마지막 주행거리 등 운행 정보를 서로 공유", "차 키 · 주차 위치는 이용자끼리 연락", "계기판 사진 · 영수증은 각자 보관"];
    for (let k = 0; k < 3; k++) {
      const y = y1 + 1.0 + k * 0.42;
      await iconDot(s, "LuCheck", cx + 0.3, y + 0.05, 0.26, C.accent5);
      txt(s, chat[k], { x: cx + 0.7, y, w: cw - 0.9, h: 0.36, fontSize: 13, color: C.text2, valign: "middle" });
    }
    arrowR(s, X(1) + sw + 0.05, y1 + lh / 2, g + 0.04, { color: C.accent5, transparency: 0 });
    arrowR(s, X(1) + sw + 0.05, y2 + lh / 2, g + 0.04, { color: C.accent5, transparency: 0 });
    // 관리 역할 (점선 = 맡을 사람이 정해지지 않음)
    arrowD(s, cx + cw / 2, y2 + lh + 0.04, y3 - y2 - lh - 0.08, { color: C.accent4, transparency: 0 });
    txt(s, "공유된 정보를 이어받아 관리할 역할이 필요", { x: X(0), y: y2 + lh + 0.03, w: cx + cw / 2 - X(0) - 0.15, h: 0.32, fontSize: 12, bold: true, color: C.accent4, align: "right", valign: "middle" });
    const need = [["LuInbox", "취합 · 정리", "공유 내용을 모아\n운행일지로 정리"], ["LuSearchCheck", "확인 · 보완", "빠진 운행 확인\n사진 · 영수증 요청"], ["LuCar", "차량 안내", "예약 · 주차 위치 ·\n키 문의 대응"], ["LuCalendarClock", "월 마감", "월별 마감\n증빙 보관"]];
    for (let i = 0; i < 4; i++) {
      card(s, X(i), y3, sw, h3, { fill: C.accent4, transparency: 95, line: { color: C.accent4, width: 1, dashType: "dash" }, name: "need" });
      await iconSq(s, need[i][0], X(i) + 0.18, y3 + 0.16, 0.36, C.accent4);
      txt(s, need[i][1], { x: X(i) + 0.65, y: y3 + 0.16, w: sw - 0.75, h: 0.36, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
      txt(s, need[i][2], { x: X(i) + 0.2, y: y3 + 0.62, w: sw - 0.3, h: 0.5, fontSize: 12 });
    }
    await keyMsg(s, "LuLightbulb", C.accent4, "비어 있는 관리 역할의 대부분을 시스템이 맡고, 사람은 확인이 필요한 건만 보게 설계합니다");
    s.addNotes("현행 업무 흐름입니다. 업무차량은 예약하거나 바로 이용하고, 차 키는 직전 이용자에게 직접 받아 다음 이용자에게 넘깁니다. 사내물류 차량은 고정 담당이 거의 매일 운행하고 연차 때는 백업 인원이 운전합니다. 운행하는 분들은 지금도 단체톡방에서 마지막 주행거리 같은 정보를 서로 공유하고 있습니다. 다만 이렇게 공유된 내용을 모아 운행일지로 정리하고, 빠진 운행을 확인하고, 차량 문의에 답하고, 월말에 마감할 전담 인원이 현재는 없습니다. 아래 점선으로 표시한 네 가지가 비어 있는 관리 역할입니다. 이번 설계는 이 역할의 대부분을 시스템이 맡고, 사람은 확인이 필요한 건만 보게 하는 것입니다. 단체톡방에서 어느 차량의 어떤 항목까지 공유하는지는 더 확인해서 반영하겠습니다.");
  }

  // 1-3 이어받을 것 · 보완할 것
  {
    const s = newContent("01 현황 분석", "1-3  WHAT IMPROVES", "지금 방식에서 이어받을 것, 보완할 것", "서로 공유하던 일은 그대로 이어받고, 모으고 확인하고 정리하는 일은 시스템이 맡습니다");
    pill(s, "지금  ·  서로 공유하며 챙김", 2.95, 1.98, 4.3, 0.38, { fill: C.text2, fs: 13, r: 0.08 });
    pill(s, "TO-BE  ·  시스템이 모아서 챙김", 7.75, 1.98, XR - 7.75, 0.38, { fill: C.accent1, fs: 13, r: 0.08 });
    const rows = [
      ["LuCamera", "정보 수집", "단체톡방에 마지막 주행거리 공유", "반납 화면에서 사진 · 위치를 받아 한곳에 보관"],
      ["LuSearch", "빠진 운행", "대화 내용을 다시 찾아보며 확인", "미접수 자동 알림 · 주행거리 공백 감지"],
      ["LuClipboardCheck", "일지 정리", "모아서 정리할 전담 인원 부재", "규칙 통과 건은 자동 기록, 확인할 건만 표시"],
      ["LuSquareParking", "주차 위치 · 키", "이용자끼리 연락해 확인", "층까지 위치 공유 · 키 보유자 안내"],
      ["LuHistory", "이력 관리", "대화방에 시간순으로 쌓임", "사업부 · 구분 · 백업 운행까지 항목별 정리"],
    ];
    let y = 2.5;
    for (const [ic, label, asis, tobe] of rows) {
      panel(s, MX, y, 2.2, 0.6, { r: 0.1, name: "row-label" });
      await iconDot(s, ic, MX + 0.15, y + 0.12, 0.36, C.text2);
      txt(s, label, { x: MX + 0.62, y, w: 1.5, h: 0.6, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      card(s, 2.95, y, 4.3, 0.6, { r: 0.1, name: "asis" });
      txt(s, asis, { x: 3.15, y, w: 3.95, h: 0.6, fontSize: 13, valign: "middle" });
      await chevronIcon(s, 7.39, y + 0.19, 0.22);
      card(s, 7.75, y, XR - 7.75, 0.6, { fill: C.accent1, transparency: 93, line: { color: C.accent1, transparency: 60, width: 0.75 }, r: 0.1, name: "tobe" });
      txt(s, tobe, { x: 7.95, y, w: XR - 7.95 - 0.15, h: 0.6, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
      y += 0.68;
    }
    await keyMsg(s, "LuTarget", C.accent1, "하던 공유는 사진 몇 장으로 더 간단해지고, 정리와 확인은 따로 챙기지 않아도 됩니다");
    s.addNotes("지금 방식에서 이어받을 것과 보완할 것을 다섯 가지로 정리했습니다. 지금은 단체톡방에 마지막 주행거리를 공유하고 있는데, 앞으로는 반납 화면에서 사진과 위치를 받아 한곳에 보관합니다. 빠진 운행은 대화를 다시 찾아보는 대신 시스템이 알려 줍니다. 일지 정리는 맡을 전담 인원이 없는 상태인데, 규칙을 통과한 건은 자동으로 기록하고 확인할 건만 표시합니다. 주차 위치와 키는 이용자끼리 연락하던 것을 앱에서 바로 볼 수 있게 하고, 이력은 사업부와 구분, 백업 운행까지 항목별로 정리합니다. 운행하는 분들이 하던 공유는 더 간단해지고, 정리와 확인은 시스템이 맡는 구조입니다.");
  }

  // 1-4 기록 항목 · 값 출처
  {
    const s = newContent("01 현황 분석", "1-4  RECORD FIELDS", "운행일지 항목 — 값은 어디서 오나", "기존 그룹웨어 일지 항목을 기준으로, 운행자에게는 선택 몇 번만 남기고 나머지는 시스템과 사진이 채웁니다");
    const w = (CW - 2 * 0.3) / 3;
    const cols = [
      { ic: "LuServer", c: C.accent3, head: "시스템 자동", tag: "입력 없음", items: [["운행자 · 부서 · 사업부 · 구분", "로그인 · 차량 기준 정보 (기록 시점 값)"], ["운행 일시", "예약 시간 / 사내물류 시작 · 반납 시각"], ["출발누계", "직전 기록 도착누계 · 첫 기록은 기준 누계"], ["거리 · 예상 거리", "도착 − 출발 / 목적지로 계산 (비교용)"], ["사용목적 · 목적지 (사내물류)", "'물품 운반' · 방문 거점"]] },
      { ic: "LuScanLine", c: C.accent1, head: "사진 판독", tag: "운행자 확인 1회", hl: true, items: [["도착누계", "계기판 사진 → 예상 누계와 비교해 확정"], ["주유일시 · 금액 · 유종", "영수증 사진 (주유 시)"], ["증빙 사진", "계기판 · 주차 · 영수증 중앙 보관"], ["주차 위치 대조", "사진의 층 · 기둥 표기와 입력값 비교"]] },
      { ic: "LuMousePointerClick", c: C.accent5, head: "운행자 선택", tag: "탭 · 선택만", items: [["예약: 시작 · 종료 날짜 · 시간", "드롭다운 · 예약된 시간은 비활성"], ["사용목적", "예약 땐 텍스트, 일지엔 옵션 1탭"], ["목적지 · 경유지", "최근값 1탭 · 장소 검색 → 예상 거리"], ["반납 위치 (필수)", "주차장 · 층 · 구역 · 번호"]] },
    ];
    for (let i = 0; i < 3; i++) {
      const c = cols[i];
      const x = MX + i * (w + 0.3);
      if (c.hl) card(s, x, 2.0, w, 3.92, { fill: C.accent1, transparency: 94, line: { color: C.accent1, width: 1 }, name: "col" });
      else card(s, x, 2.0, w, 3.92, { name: "col" });
      await iconSq(s, c.ic, x + 0.25, 2.22, 0.5, c.c);
      txt(s, c.head, { x: x + 0.9, y: 2.22, w: 1.6, h: 0.5, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
      pill(s, c.tag, x + w - 1.65, 2.33, 1.4, 0.28, { fill: c.c, transparency: 85, color: c.c, fs: 10.5 });
      let y = 2.95;
      for (const [k, v] of c.items) {
        txt(s, [run(k, { bold: true, color: C.text2, fontSize: 13.5, breakLine: true }), run(v, { fontSize: 11.5 })], { x: x + 0.3, y, w: w - 0.45, h: 0.5 });
        y += 0.57;
      }
    }
    await keyMsg(s, "LuInfo", C.accent1, "판독값은 규칙을 모두 통과할 때만 자동 기록 — 하나라도 걸리면 관리 담당자가 사진과 대조해 확인합니다");
    s.addNotes("운행일지 항목별로 값이 어디서 오는지 정리했습니다. 항목은 기존 그룹웨어 일지 순서를 따릅니다. 운행자, 부서, 사업부, 구분, 운행 일시, 출발누계, 거리는 시스템이 채웁니다. 출발누계는 같은 차량의 직전 기록에서 가져오고, 첫 기록은 기록 시작일에 찍은 기준 누계를 씁니다. 사내물류는 사용목적과 목적지도 자동입니다. 도착누계와 주유 일시·금액·유종은 사진에서 읽고, 운행자는 반납 직전에 예상 누계와 비교해 한 번 보고 틀리면 고칩니다. 예상 누계는 목적지로 계산한 비교용 값이고 기록에는 쓰지 않습니다. 운행자가 직접 고르는 것은 예약 시간, 사용목적, 목적지, 그리고 반납 위치뿐입니다. 판독값은 규칙을 모두 통과할 때만 자동으로 기록되고, 하나라도 걸리면 관리 담당자가 사진과 대조해 확인합니다.");
  }

  // =====================================================================
  // SECTION 02
  // =====================================================================
  pres.addSection({ title: "02 To-Be 설계" });
  sectionSlide("02 To-Be 설계", "SECTION", "02", "To-Be 설계", "새 기록 프로세스  ·  예약 · 반납 · 키  ·  관리 콘솔  ·  사내물류", TOC, 1);

  // 휴대폰 목업 도우미
  function phoneKit(s, py, pw, ph) {
    const ix = (x) => x + 0.22, iw = pw - 0.44;
    const frame = (x, title) => {
      card(s, x, py, pw, ph, { fill: C.text2, line: false, r: 0.28, name: "phone-frame" });
      card(s, x + 0.1, py + 0.3, pw - 0.2, ph - 0.55, { fill: C.background1, line: false, r: 0.1, name: "phone-screen" });
      card(s, x + pw / 2 - 0.35, py + 0.1, 0.7, 0.1, { fill: C.text1, line: false, r: 0.05, name: "phone-notch" });
      txt(s, title, { x: ix(x), y: py + 0.42, w: iw, h: 0.32, fontSize: 13, bold: true, color: C.text2 });
    };
    const button = (x, label, primary = true) => {
      const y = py + ph - 0.72;
      if (primary) pill(s, label, ix(x), y, iw, 0.42, { fill: C.accent1, fs: 12, r: 0.08 });
      else pill(s, label, ix(x), y, iw, 0.42, { fill: C.background1, color: C.accent1, fs: 12, r: 0.08, line: { color: C.accent1, width: 1 } });
    };
    const chip = (x, y, w, label, on, h = 0.32, onFill = C.accent1) => {
      if (on) pill(s, label, x, y, w, h, { fill: onFill, fs: 10.5, r: 0.06 });
      else pill(s, label, x, y, w, h, { fill: C.background1, color: C.text2, fs: 10.5, r: 0.06, bold: false, line: { color: C.text1, transparency: 70, width: 0.75 } });
    };
    const dd = (x, y, w, t, h = 0.34) => {
      card(s, x, y, w, h, { r: 0.05, line: { color: BORDER, width: 0.75 }, name: "dropdown" });
      txt(s, t, { x: x + 0.08, y, w: w - 0.12, h, fontSize: 10.5, color: C.text2, valign: "middle" });
    };
    return { ix, iw, frame, button, chip, dd };
  }

  // 2-1 새 기록 프로세스 (4개 레인)
  {
    const s = newContent("02 To-Be 설계", "2-1  NEW RECORD PROCESS", "새 기록 프로세스 — 누가 무엇을 하나", "운행자는 예약과 반납만, 운전 담당은 하루 시작 · 끝만, 기록과 추적은 시스템이, 관리 담당자는 예외만 봅니다");
    const lx = 1.95, gap = 0.25, sw = (XR - lx - 3 * gap) / 4;
    const stages = ["예약 · 운행 시작", "반납", "기록 · 추적", "확인 · 마감"];
    const lh = 0.78;
    const lanes = [
      { label: "운행자\n(업무차량)", fill: C.text2, cell: "user", items: [["LuCalendarCheck", "앱에서 빈 시간 예약\n키는 직전 이용자에게"], ["LuCamera", "목적지 · 사진 2~3장\n주차 위치 선택"], ["LuMail", "알림 메일 링크로\n미접수 건 반납"], null] },
      { label: "운전 담당\n(사내물류)", fill: C.accent2, cell: "logi", items: [["LuPlay", "[운행 시작] 1탭\n연차 땐 백업이 시작"], ["LuCamera", "하루 끝 반납\n계기판 · 주차 사진"], ["LuMapPin", "거점 도착 1탭\n(내부 검토 후 켬)"], null] },
      { label: "시스템\n(자동 처리)", fill: C.accent1, cell: "sys", items: [["LuShieldCheck", "겹침 방지 · 예약 현황\n키 인계 안내 메일"], ["LuScanLine", "사진 판독 · 거리 비교\n(업무 규칙 38개)"], ["LuFileCheck", "통과 건 자동 기록\n미접수 자동 알림"], ["LuClipboardList", "월 마감 안내\n내보내기 파일 생성"]] },
      { label: "관리 담당자\n(1명 · 9대)", fill: C.accent4, cell: "staff", items: [null, null, ["LuLayoutDashboard", "미접수 현황판 확인\n예외만 직접 연락"], ["LuUserCheck", "경고 건만 사진 대조\n월 마감 · 내보내기"]] },
    ];
    for (let i = 0; i < 4; i++) {
      const x = lx + i * (sw + gap);
      panel(s, x, 1.98, sw, 0.42, { r: 0.1, name: "stage" });
      badge(s, i + 1, x + 0.13, 2.04, 0.3, { fs: 11 });
      txt(s, stages[i], { x: x + 0.55, y: 1.98, w: sw - 0.65, h: 0.42, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
      if (i < 3) await iconImg(s, "LuChevronRight", x + sw + 0.025, 2.09, 0.2, HEX.dk1);
    }
    for (let li = 0; li < lanes.length; li++) {
      const L = lanes[li];
      const y = 2.52 + li * (lh + 0.12);
      pill(s, L.label, MX, y, 1.2, lh, { fill: L.fill, fs: 11.5, r: 0.12 });
      for (let i = 0; i < 4; i++) {
        const x = lx + i * (sw + gap);
        const it = L.items[i];
        if (!it) {
          card(s, x, y, sw, lh, { fill: C.background2, transparency: 40, line: false, name: "empty" });
          txt(s, "할 일 없음", { x, y, w: sw, h: lh, fontSize: 11, color: C.text1, transparency: 35, align: "center", valign: "middle" });
          continue;
        }
        if (L.cell === "user") card(s, x, y, sw, lh, { name: "lane-user" });
        else if (L.cell === "logi") card(s, x, y, sw, lh, { fill: C.accent2, transparency: 93, line: false, name: "lane-logi" });
        else if (L.cell === "sys") card(s, x, y, sw, lh, { fill: C.accent1, transparency: 93, line: false, name: "lane-sys" });
        else card(s, x, y, sw, lh, { fill: C.accent4, transparency: 92, line: false, name: "lane-staff" });
        await iconSq(s, it[0], x + 0.14, y + (lh - 0.36) / 2, 0.36, L.fill);
        txt(s, it[1], { x: x + 0.6, y, w: sw - 0.66, h: lh, fontSize: 11.5, color: C.text2, valign: "middle" });
      }
    }
    await keyMsg(s, "LuUserCheck", C.accent4, "관리 담당자 1명으로 9대 전체를 관리할 수 있게, 볼 일은 확인할 건과 월 마감만 남겼습니다");
    s.addNotes("새 기록 프로세스를 역할별로 보면 이렇습니다. 업무차량 운행자는 앱에서 빈 시간을 골라 예약하고, 반납할 때 목적지를 확인하고 사진 두세 장을 찍은 뒤 주차 위치만 고르면 됩니다. 차 키는 실물 키라서 직전 이용자에게 직접 받고, 예약 없이 쓴 날은 앱에서 차량을 골라 같은 반납 화면으로 들어옵니다. 사내물류 운전 담당은 하루 시작에 한 번, 하루 끝 반납 때 한 번 누르면 되고, 고정 담당이 연차로 빠지면 백업 인원이 승인 없이 바로 시작합니다. 거점 도착 1탭은 내부 검토가 끝난 뒤에 켭니다. 시스템은 예약 겹침을 막고, 사진을 판독해 예상 거리와 비교하고 38개 업무 규칙으로 검사한 뒤, 통과한 건은 바로 운행일지에 기록하고 미접수는 자동으로 알립니다. 관리 담당자는 한 분이 9대 전체를 맡되, 미접수 현황판과 경고가 있는 건만 보고 월말에 마감과 내보내기를 합니다. 차량과 운전 담당 배정 같은 기준 정보는 시스템 관리자가 관리합니다.");
  }

  // 2-2 업무차량 예약 화면
  {
    const s = newContent("02 To-Be 설계", "2-2  RESERVATION", "운행자 화면 ① 업무차량 예약 — 빈 시간만 고를 수 있게", "입력은 이용 시작 · 종료(날짜 YYYY-MM-DD · 시간 HH:MM, 08:00~20:00 · 30분)와 사용목적이고, 목적지는 선택입니다");
    const pw = 2.55, ph = 4.4, py = 1.95;
    const gap = (CW - 4 * pw) / 3;
    const phones = [0, 1, 2, 3].map((i) => MX + i * (pw + gap));
    const K = phoneKit(s, py, pw, ph);
    const { ix, iw } = K;
    const caps = ["차량 선택", "실시간 예약 현황", "시간 · 목적 · 목적지", "예약 완료"];

    // ① 차량 선택
    let x = phones[0];
    K.frame(x, "업무차량 예약");
    const tabs = [["기흥/화성", 0.85, true], ["평택", 0.55], ["동탄", 0.55]];
    let tx = ix(x);
    for (const [t, w, on] of tabs) { K.chip(tx, py + 0.82, w, t, on, 0.3); tx += w + 0.08; }
    card(s, ix(x), py + 1.24, iw, 0.72, { line: { color: C.accent1, width: 1.25 }, r: 0.08, name: "car-card" });
    await iconSq(s, "LuCarFront", ix(x) + 0.1, py + 1.4, 0.4, C.accent2);
    txt(s, [run("셀토스 12가3456", { bold: true, fontSize: 11, color: C.text2, breakLine: true }), run("업무차량 · 오늘 2건", { fontSize: 10 })], { x: ix(x) + 0.6, y: py + 1.28, w: iw - 0.65, h: 0.64, valign: "middle" });
    card(s, ix(x), py + 2.06, iw, 0.86, { fill: C.background2, line: false, r: 0.08, name: "logi-note" });
    txt(s, [run("사내물류 차량 4대", { bold: true, fontSize: 10.5, color: C.text2, breakLine: true }), run("상시 운행 · 예약하지 않아요\n업무 이동에는 쓸 수 없어요", { fontSize: 10 })], { x: ix(x) + 0.12, y: py + 2.1, w: iw - 0.2, h: 0.78, valign: "middle" });
    txt(s, "탑승 안내 보기 ›", { x: ix(x), y: py + 3.02, w: iw, h: 0.28, fontSize: 10.5, bold: true, color: C.accent1, valign: "middle" });
    K.button(x, "다음");

    // ② 실시간 예약 현황
    x = phones[1];
    K.frame(x, "셀토스 · 예약 현황");
    [["12-22", false], ["12-23", true], ["12-24", false]].forEach(([d, on], k) => K.chip(ix(x) + k * 0.71, py + 0.8, 0.65, d, on, 0.28));
    const slots = [["08:00 – 09:30", "지난 시간", "past"], ["09:30 – 12:00", "예약됨", "taken"], ["12:00 – 13:00", "비어 있음", "free"], ["13:00 – 15:00", "내 선택", "mine"], ["15:00 – 17:30", "예약됨", "taken"], ["17:30 – 20:00", "비어 있음", "free"]];
    slots.forEach(([t, st, k], j) => {
      const y = py + 1.2 + j * 0.36;
      txt(s, t, { x: ix(x), y, w: 1.2, h: 0.3, fontSize: 10.5, bold: k === "mine", color: k === "past" ? C.text1 : C.text2, transparency: k === "past" ? 40 : 0, valign: "middle" });
      if (k === "taken") pill(s, st, ix(x) + iw - 0.85, y + 0.02, 0.85, 0.26, { fill: C.text2, fs: 10, r: 0.05 });
      else if (k === "mine") pill(s, st, ix(x) + iw - 0.85, y + 0.02, 0.85, 0.26, { fill: C.accent1, fs: 10, r: 0.05 });
      else if (k === "past") pill(s, st, ix(x) + iw - 0.85, y + 0.02, 0.85, 0.26, { fill: C.background2, color: C.text1, fs: 10, r: 0.05, bold: false });
      else pill(s, st, ix(x) + iw - 0.85, y + 0.02, 0.85, 0.26, { fill: C.background1, color: C.accent5, fs: 10, r: 0.05, line: { color: C.accent5, transparency: 40, width: 0.75 } });
    });
    txt(s, "다른 사람 예약은 3초 안에 반영\n예약자 이름은 보이지 않아요", { x: ix(x), y: py + 3.45, w: iw, h: 0.42, fontSize: 10, valign: "middle" });

    // ③ 날짜 · 시간 · 사용목적
    x = phones[2];
    K.frame(x, "시간 · 사용목적");
    txt(s, "이용 시작", { x: ix(x), y: py + 0.78, w: iw, h: 0.2, fontSize: 10, bold: true, color: C.text2 });
    K.dd(ix(x), py + 0.99, 1.3, "2026-12-23 ▾", 0.3); K.dd(ix(x) + 1.38, py + 0.99, iw - 1.38, "13:00 ▾", 0.3);
    txt(s, "이용 종료", { x: ix(x), y: py + 1.36, w: iw, h: 0.2, fontSize: 10, bold: true, color: C.text2 });
    K.dd(ix(x), py + 1.57, 1.3, "2026-12-23 ▾", 0.3); K.dd(ix(x) + 1.38, py + 1.57, iw - 1.38, "15:00 ▾", 0.3);
    txt(s, "사용목적", { x: ix(x), y: py + 1.94, w: iw, h: 0.2, fontSize: 10, bold: true, color: C.text2 });
    K.dd(ix(x), py + 2.15, iw, "OO시청 업무 협의", 0.3);
    txt(s, "목적지 (선택)", { x: ix(x), y: py + 2.52, w: iw, h: 0.2, fontSize: 10, bold: true, color: C.text2 });
    K.dd(ix(x), py + 2.73, iw, "OO시청", 0.3);
    txt(s, "왕복 약 48 km", { x: ix(x), y: py + 2.73, w: iw - 0.1, h: 0.3, fontSize: 10, bold: true, color: C.accent1, align: "right", valign: "middle" });
    pill(s, "2시간 · 예약할 수 있어요", ix(x), py + 3.16, iw, 0.28, { fill: C.accent5, transparency: 88, color: C.accent5, fs: 10, r: 0.06 });
    K.button(x, "예약하기");

    // ④ 예약 완료
    x = phones[3];
    K.frame(x, "예약 완료");
    await iconDot(s, "LuCircleCheckBig", x + pw / 2 - 0.34, py + 0.86, 0.68, C.accent5);
    txt(s, "예약됐어요", { x: ix(x), y: py + 1.66, w: iw, h: 0.34, fontSize: 14, bold: true, color: C.text2, align: "center", valign: "middle" });
    txt(s, "셀토스 12가3456\n12-23 13:00 – 15:00", { x: ix(x), y: py + 2.02, w: iw, h: 0.46, fontSize: 11, align: "center" });
    card(s, ix(x), py + 2.62, iw, 0.78, { fill: C.accent1, transparency: 90, line: false, r: 0.06, name: "notice" });
    txt(s, [run("확인 메일을 보냈어요", { fontSize: 11, bold: true, color: C.accent1, breakLine: true }), run("담당자 화면에도 바로 반영", { fontSize: 10, color: C.text2 })], { x: ix(x) + 0.12, y: py + 2.68, w: iw - 0.2, h: 0.66, valign: "middle" });
    K.button(x, "내 예약 보기", false);

    for (let i = 0; i < 4; i++) {
      badge(s, i + 1, phones[i] + pw / 2 - 0.92, 6.48, 0.3, { fs: 11 });
      txt(s, caps[i], { x: phones[i] + pw / 2 - 0.54, y: 6.46, w: 1.9, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    }
    s.addNotes("업무차량 예약 화면입니다. 지금 예약할 때 쓰는 항목 그대로, 이용 시작과 종료를 날짜와 시간 드롭다운으로 고르고 사용목적을 적습니다. 목적지는 선택 항목으로 하나 더했습니다. 미리 적어 두면 예상 거리를 계산할 수 있고, 비워 두면 반납할 때 고릅니다. 시간은 08시부터 20시까지 30분 단위입니다. 먼저 사용 위치 탭에서 차량을 고르는데, 사내물류 차량은 상시 운행이라 예약 대상이 아니고 업무 이동에도 쓸 수 없다는 안내만 보입니다. 차량을 고르면 그날의 예약 현황이 시간대별로 나오고, 다른 사람이 예약하거나 취소하면 새로고침 없이 3초 안에 반영됩니다. 다른 사람의 이름과 사용목적은 보이지 않습니다. 이미 예약된 시간과 지난 시간은 드롭다운에서 고를 수 없고, 저장할 때 서버와 데이터베이스 제약으로 한 번 더 막아서 같은 차량 겹침 예약은 생기지 않습니다. 예약하면 확인 메일이 가고 담당자 예약 현황에도 바로 반영됩니다.");
  }

  // 2-3 반납 화면 (차량 공유 앱식)
  {
    const s = newContent("02 To-Be 설계", "2-3  RETURN FLOW", "운행자 화면 ② 반납 — 차량 공유 앱처럼 1분", "메일 링크나 앱 홈에서 시작해 목적지를 확인하고 사진을 찍습니다 — 마지막에 예상 누계와 사진값을 비교해 확정합니다");
    const pw = 2.55, ph = 4.4, py = 1.95;
    const gap = (CW - 4 * pw) / 3;
    const phones = [0, 1, 2, 3].map((i) => MX + i * (pw + gap));
    const K = phoneKit(s, py, pw, ph);
    const { ix, iw } = K;
    const caps = ["반납 전 확인", "가이드 촬영", "반납 위치 선택", "확인 · 반납"];
    const progress = (x, n) => {
      const sw = (iw - 0.15) / 4;
      for (let k = 0; k < 4; k++) card(s, ix(x) + k * (sw + 0.05), py + 0.78, sw, 0.06, { fill: k < n ? C.accent1 : C.background2, line: false, r: 0.03, name: "progress" });
    };

    // ① 반납 전 확인
    let x = phones[0];
    K.frame(x, "반납 전 확인");
    progress(x, 1);
    const chks = [["LuBriefcase", "소지품 챙김"], ["LuLightbulb", "전조등 · 실내등 끔"], ["LuLock", "창문 닫고 문 잠금"], ["LuKeyRound", "키 챙김"]];
    for (let k = 0; k < 4; k++) {
      const y = py + 0.94 + k * 0.41;
      card(s, ix(x), y, iw, 0.36, { fill: C.background2, line: false, r: 0.06, name: "check" });
      await iconImg(s, chks[k][0], ix(x) + 0.1, y + 0.06, 0.24, HEX.dk2);
      txt(s, chks[k][1], { x: ix(x) + 0.42, y, w: iw - 0.8, h: 0.36, fontSize: 10.5, bold: true, color: C.text2, valign: "middle" });
      await iconDot(s, "LuCheck", ix(x) + iw - 0.33, y + 0.06, 0.24, C.accent5);
    }
    card(s, ix(x), py + 2.62, iw, 0.62, { fill: C.accent1, transparency: 91, line: { color: C.accent1, width: 1 }, r: 0.06, name: "dest" });
    txt(s, [run("목적지  ", { fontSize: 10 }), run("OO시청 ✎", { fontSize: 11.5, bold: true, color: C.text2, breakLine: true }), run("왕복 48 km → 예상 12,388", { fontSize: 10, bold: true, color: C.accent1 })], { x: ix(x) + 0.12, y: py + 2.62, w: iw - 0.2, h: 0.62, valign: "middle" });
    txt(s, [run("오늘 주유했나요?  ", { fontSize: 10.5, bold: true, color: C.text2 }), run("예 · 아니오", { fontSize: 10.5, color: C.accent1, bold: true })], { x: ix(x), y: py + 3.32, w: iw, h: 0.28, valign: "middle" });
    K.button(x, "촬영 시작");

    // ② 가이드 촬영
    x = phones[1];
    K.frame(x, "촬영 1/3 · 계기판");
    progress(x, 2);
    card(s, ix(x), py + 0.95, iw, 1.62, { fill: C.text2, line: false, r: 0.06, name: "camera" });
    s.addShape(S.ROUNDED_RECTANGLE, { x: ix(x) + 0.25, y: py + 1.2, w: iw - 0.5, h: 0.62, rectRadius: 0.05, fill: { type: "none" }, line: { color: C.background1, width: 1.5, dashType: "dash" }, objectName: nm("guide") });
    txt(s, "ODO  12391 km", { x: ix(x) + 0.25, y: py + 1.2, w: iw - 0.5, h: 0.62, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
    txt(s, "계기판을 틀 안에 맞춰 주세요", { x: ix(x), y: py + 2.0, w: iw, h: 0.4, fontSize: 10, color: C.background2, align: "center", valign: "middle" });
    const th3 = [["계기판✓", true], ["주차", false], ["영수증", false]];
    th3.forEach(([t, on], k) => K.chip(ix(x) + k * ((iw - 0.12) / 3 + 0.06), py + 2.7, (iw - 0.12) / 3, t, on, 0.3, C.accent5));
    txt(s, "밝기 · 흔들림 자동 검사\n위치정보(EXIF)는 지우고 저장", { x: ix(x), y: py + 3.1, w: iw, h: 0.44, fontSize: 10, valign: "middle" });
    K.button(x, "촬영");

    // ③ 반납 위치
    x = phones[2];
    K.frame(x, "반납 위치");
    progress(x, 3);
    txt(s, "주차장", { x: ix(x), y: py + 0.92, w: 1.0, h: 0.22, fontSize: 10, bold: true, color: C.text2 });
    K.dd(ix(x), py + 1.12, iw, "K1 주차타워 ▾", 0.32);
    txt(s, "층 (필수)", { x: ix(x), y: py + 1.5, w: 1.0, h: 0.22, fontSize: 10, bold: true, color: C.text2 });
    const fw = (iw - 0.16) / 3;
    ["B2", "B1", "1F"].forEach((f, k) => K.chip(ix(x) + k * (fw + 0.08), py + 1.72, fw, f, f === "B2", 0.3, C.accent4));
    txt(s, "구역 (필수)", { x: ix(x), y: py + 2.1, w: 1.0, h: 0.22, fontSize: 10, bold: true, color: C.text2 });
    const zw = (iw - 0.16) / 3;
    ["A", "B", "C", "D", "E", "F"].forEach((z, k) => K.chip(ix(x) + (k % 3) * (zw + 0.08), py + 2.32 + Math.floor(k / 3) * 0.32, zw, z, z === "A", 0.27));
    txt(s, "번호 (선택)", { x: ix(x), y: py + 2.98, w: 1.0, h: 0.3, fontSize: 10, bold: true, color: C.text2, valign: "middle" });
    K.dd(ix(x) + 1.1, py + 2.98, iw - 1.1, "04", 0.3);
    txt(s, "→ K1 주차타워 B2 A-04", { x: ix(x), y: py + 3.34, w: iw, h: 0.26, fontSize: 10, bold: true, color: C.accent1, valign: "middle" });
    K.button(x, "다음");

    // ④ 운행 정보 확인 · 반납
    x = phones[3];
    K.frame(x, "운행 정보 확인");
    progress(x, 4);
    const info = [["출발누계", "12,340 km"], ["주유", "없음"], ["반납 위치", "B2 A-04"]];
    info.forEach(([a, b], k) => {
      const y = py + 0.92 + k * 0.29;
      txt(s, a, { x: ix(x), y, w: 0.9, h: 0.28, fontSize: 10.5, valign: "middle" });
      txt(s, b, { x: ix(x) + 0.9, y, w: iw - 0.9, h: 0.28, fontSize: 11, bold: true, color: C.text2, align: "right", valign: "middle" });
    });
    card(s, ix(x), py + 1.86, iw, 1.0, { fill: C.background2, line: false, r: 0.06, name: "compare" });
    [["예상 누계", "12,388", C.text1], ["사진 판독", "12,391 ✎", C.accent1]].forEach(([a, b, c], k) => {
      const y = py + 1.9 + k * 0.3;
      txt(s, a, { x: ix(x) + 0.12, y, w: 0.9, h: 0.3, fontSize: 10.5, valign: "middle" });
      txt(s, b, { x: ix(x) + 0.95, y, w: iw - 1.07, h: 0.3, fontSize: k ? 13 : 11.5, bold: true, color: c, align: "right", valign: "middle" });
    });
    pill(s, "차이 +3 km · 비슷해요", ix(x) + 0.1, py + 2.53, iw - 0.2, 0.26, { fill: C.accent5, transparency: 85, color: C.accent5, fs: 10.5, r: 0.05 });
    card(s, ix(x), py + 2.98, iw, 0.6, { fill: C.accent5, transparency: 88, line: false, r: 0.06, name: "result" });
    txt(s, [run("반납 후", { fontSize: 9.5, color: C.text1, breakLine: true }), run("사진값으로 기록됐어요", { fontSize: 11, bold: true, color: C.accent5 })], { x: ix(x) + 0.12, y: py + 2.99, w: iw - 0.2, h: 0.58, valign: "middle" });
    K.button(x, "반납하기");

    for (let i = 0; i < 4; i++) {
      badge(s, i + 1, phones[i] + pw / 2 - 0.92, 6.48, 0.3, { fs: 11 });
      txt(s, caps[i], { x: phones[i] + pw / 2 - 0.54, y: 6.46, w: 1.9, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    }
    s.addNotes("반납 화면은 차량 공유 앱의 반납 순서를 그대로 따랐습니다. 반납 전 확인에서 소지품, 등, 문, 키 네 가지를 체크하고 목적지와 주유 여부를 확인합니다. 예약할 때 목적지를 적었으면 그대로 나오고, 이때 예상 누계가 미리 계산됩니다. 다음은 가이드 촬영입니다. 계기판, 주차 위치, 주유했다면 영수증 순서로 화면의 틀에 맞춰 찍고, 밝기와 흔들림은 자동으로 검사하며, 위치정보는 지운 뒤 저장합니다. 반납 위치는 운행자가 직접 고릅니다. 주차장은 직전 반납 주차장이 기본으로 잡혀 있고, 층과 구역을 누르고 기둥 번호만 필요하면 적습니다. 사진 판독값으로 미리 채우지 않습니다. 마지막 화면에서 예상 누계와 사진에서 읽은 누계를 나란히 보고, 틀리면 고친 뒤 반납하면 확정됩니다. 기록되는 값은 사진에서 읽은 값입니다. 규칙을 통과하면 그 자리에서 운행일지에 기록됐다고 바뀌고, 경고가 있으면 담당자가 확인 중이라고 표시됩니다. 메일 링크나 홈의 이용 중인 차량에서 바로 시작하고 앱 설치는 필요 없습니다. 키는 반납 뒤 다음 이용자에게 직접 건네는데, 이 부분은 다음 장에서 말씀드리겠습니다.");
  }

  // 2-4 실물 키 인계
  {
    const s = newContent("02 To-Be 설계", "2-4  KEY HANDOVER", "실물 키 인계 — 누구에게 받고, 누구에게 건네나", "차량 QR이나 키함 없이 지금처럼 직접 주고받되, 키가 누구에게 있는지는 앱이 알려 줍니다");
    const pw = 2.55, ph = 3.95, py = 1.98;
    const K = phoneKit(s, py, pw, ph);
    const { ix, iw } = K;
    // ① 건네는 쪽
    let x = MX;
    K.frame(x, "반납 완료");
    await iconDot(s, "LuCircleCheckBig", x + pw / 2 - 0.26, py + 0.82, 0.52, C.accent5);
    txt(s, "셀토스 12가3456\n운행일지에 기록됐어요", { x: ix(x), y: py + 1.4, w: iw, h: 0.44, fontSize: 10.5, align: "center", valign: "middle" });
    card(s, ix(x), py + 1.96, iw, 1.14, { fill: C.accent4, transparency: 90, line: { color: C.accent4, width: 1 }, r: 0.06, name: "key-card" });
    await iconSq(s, "LuKeyRound", ix(x) + 0.12, py + 2.07, 0.32, C.accent4);
    txt(s, "키는 직접 건네 주세요", { x: ix(x) + 0.52, y: py + 2.07, w: iw - 0.56, h: 0.32, fontSize: 10.5, bold: true, color: C.text2, valign: "middle" });
    txt(s, "다음 예약 12-23 13:00\n이OO 프로", { x: ix(x) + 0.14, y: py + 2.5, w: iw - 0.24, h: 0.5, fontSize: 11, color: C.text2, valign: "middle" });
    K.button(x, "건넸어요");
    // ② 받는 쪽
    const x2 = MX + pw + 1.75;
    x = x2;
    K.frame(x, "셀토스 · 내 예약");
    const bk = [["이용 시작", "12-23 13:00"], ["이용 종료", "12-23 15:00"], ["주차 위치", "B2 A-04"]];
    bk.forEach(([a, b], k) => {
      const y = py + 0.86 + k * 0.32;
      txt(s, a, { x: ix(x), y, w: 0.8, h: 0.3, fontSize: 10.5, valign: "middle" });
      txt(s, b, { x: ix(x) + 0.8, y, w: iw - 0.8, h: 0.3, fontSize: 11, bold: true, color: C.text2, align: "right", valign: "middle" });
    });
    card(s, ix(x), py + 1.96, iw, 1.14, { fill: C.accent1, transparency: 92, line: { color: C.accent1, width: 1 }, r: 0.06, name: "key-card" });
    await iconSq(s, "LuKeyRound", ix(x) + 0.12, py + 2.07, 0.32, C.accent1);
    txt(s, "키 받을 분", { x: ix(x) + 0.52, y: py + 2.07, w: iw - 0.56, h: 0.32, fontSize: 10.5, bold: true, color: C.text2, valign: "middle" });
    txt(s, "직전 이용자 홍OO 팀장\n12-22 09:00 – 13:30 이용", { x: ix(x) + 0.14, y: py + 2.5, w: iw - 0.24, h: 0.5, fontSize: 11, color: C.text2, valign: "middle" });
    K.button(x, "받았어요");
    // 가운데: 직접 전달
    const mx = MX + pw, mw = 1.75;
    txt(s, "이용 30분 전", { x: mx, y: 2.62, w: mw, h: 0.28, fontSize: 12.5, bold: true, color: C.accent1, align: "center", valign: "middle" });
    txt(s, "두 사람에게 메일\n(서로의 이름 · 시각)", { x: mx, y: 2.9, w: mw, h: 0.44, fontSize: 11, align: "center", valign: "middle" });
    await iconDot(s, "LuKeyRound", mx + mw / 2 - 0.3, 3.6, 0.6, C.accent4);
    arrowR(s, mx + 0.15, 4.42, mw - 0.3, { width: 2.25, color: C.accent4, transparency: 0 });
    txt(s, "만나서 직접 전달", { x: mx, y: 4.5, w: mw, h: 0.3, fontSize: 12.5, bold: true, color: C.text2, align: "center", valign: "middle" });
    txt(s, "먼저 누른 쪽으로\n1건만 기록", { x: mx, y: 4.8, w: mw, h: 0.44, fontSize: 11, align: "center", valign: "middle" });
    // 오른쪽: 경우별 규칙
    const rx = 7.95, rw = XR - rx;
    const rl = [
      ["LuUserCheck", C.accent1, "다음 예약이 없으면", "마지막 이용자가 키를 보관"],
      ["LuCalendarX", C.accent4, "예약 없이 쓸 때", "앱에서 키 보유자를 확인하고 직접 받기"],
      ["LuTruck", C.accent2, "사내물류 (고정 · 백업)", "담당자끼리 미리 연락해 전달 · 알림 없음"],
      ["LuCircleHelp", C.accent3, "예비 키", "있는지 확인 중 — 없는 것으로 보고 설계"],
    ];
    for (let k = 0; k < 4; k++) {
      const y = 1.98 + k * 1.01;
      card(s, rx, y, rw, 0.92, { name: "rule" });
      await iconSq(s, rl[k][0], rx + 0.2, y + 0.23, 0.46, rl[k][1]);
      txt(s, rl[k][2], { x: rx + 0.86, y: y + 0.13, w: rw - 1.0, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, rl[k][3], { x: rx + 0.86, y: y + 0.47, w: rw - 1.0, h: 0.32, fontSize: 12, valign: "middle" });
    }
    await keyMsg(s, "LuKeyRound", C.accent4, "인계 버튼을 누르지 않아도 예약 · 반납 · 운행일지 기록은 그대로 됩니다 — 키는 안내만 하고 막지 않습니다");
    s.addNotes("실물 키 인계입니다. 지금은 차량에 QR이나 키함이 없고 실물 키를 직전 이용자에게 직접 받아야 합니다. 그래서 방식은 그대로 두고, 키가 누구에게 있는지를 앱이 알려 주도록 했습니다. 반납을 마치면 다음에 키를 건넬 분의 이름과 시각이 나오고, 다음 예약자의 예약 화면에는 키를 받을 분이 나옵니다. 이용 30분 전에는 두 분 모두에게 서로의 이름을 메일로 알립니다. 만나서 건넨 뒤에는 건넸어요나 받았어요 중 먼저 누른 쪽으로 한 번만 기록합니다. 다음 예약이 없으면 마지막 이용자가 키를 보관하고, 예약 없이 쓰실 때는 앱에서 지금 키를 가진 분을 확인해 직접 받으시면 됩니다. 사내물류는 고정 담당과 백업이 미리 연락해 전달하므로 따로 알림을 보내지 않습니다. 예비 키가 있는지는 아직 확인되지 않아 없는 것으로 보고 설계했습니다. 인계 버튼을 누르지 않아도 반납이나 운행일지 기록에는 영향이 없습니다.");
  }

  // 2-5 관리 콘솔
  {
    const s = newContent("02 To-Be 설계", "2-5  ADMIN CONSOLE", "관리 콘솔 — 자동 기록, 확인은 경고 건만", "규칙을 통과한 반납은 즉시 운행일지에 기록되고, 관리 담당자는 경고가 있는 건만 사진과 대조해 기록합니다");
    const bx = MX, by = 1.98, bw = 8.45, bh = 4.0;
    card(s, bx, by, bw, bh, { fill: C.text2, line: false, r: 0.12, name: "browser" });
    for (let k = 0; k < 3; k++) s.addShape(S.OVAL, { x: bx + 0.15 + k * 0.15, y: by + 0.12, w: 0.1, h: 0.1, fill: { color: C.background1, transparency: 50 }, line: { type: "none" }, objectName: nm("dot") });
    txt(s, "운행일지 관리 콘솔  ·  범위: 전체 9대", { x: bx + 0.65, y: by, w: 6, h: 0.34, fontSize: 11, bold: true, color: C.background1, valign: "middle" });
    card(s, bx + 0.08, by + 0.34, bw - 0.16, bh - 0.42, { fill: C.background1, line: false, r: 0.06, name: "screen" });
    // 목록
    const L = 0.8;
    const filters = [["확인 2", C.accent4], ["미접수 1", C.accent6], ["자동 23", C.accent5]];
    filters.forEach(([t, c], k) => pill(s, t, L + k * 0.92, 2.45, 0.82, 0.3, { fill: c, transparency: 88, color: c, fs: 10.5 }));
    const items = [
      ["셀토스 · 홍OO 팀장", "12-22 · 누계 직접 수정 · 확인", C.accent4, true],
      ["스타리아 1 · 윤OO 프로 (백업)", "12-22 · 차량-일 · 자동 기록", C.accent5],
      ["카니발 2 · 백OO 프로", "12-22 · 미접수 (알림 1회)", C.accent6],
      ["셀토스 · 예약 없음", "12-21 · 자동 기록 · 예약 없음", C.accent5],
    ];
    items.forEach(([a, b, c, sel], k) => {
      const y = 2.9 + k * 0.62;
      if (sel) card(s, L, y, 2.7, 0.54, { fill: C.accent4, transparency: 92, line: { color: C.accent4, width: 1 }, r: 0.06, name: "row" });
      else card(s, L, y, 2.7, 0.54, { fill: C.background2, line: false, r: 0.06, name: "row" });
      txt(s, [run(a, { fontSize: 10.5, bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 10, bold: true, color: c })], { x: L + 0.12, y, w: 2.5, h: 0.54, valign: "middle" });
    });
    s.addShape(S.LINE, { x: 3.63, y: 2.42, w: 0, h: 3.38, line: { color: C.text1, transparency: 85, width: 0.75 }, objectName: nm("divider") });
    // 상세
    const R = 3.78, Rw = 5.04;
    txt(s, "셀토스 12가3456  ·  12-22 09:00–13:30  ·  홍OO 팀장", { x: R, y: 2.42, w: Rw, h: 0.34, fontSize: 12, bold: true, color: C.text2, valign: "middle" });
    const th = [["LuGauge", "계기판"], ["LuSquareParking", "주차 위치"], ["LuReceipt", "영수증"]];
    const tw = (Rw - 0.3) / 3;
    for (let k = 0; k < 3; k++) {
      const x = R + k * (tw + 0.15);
      card(s, x, 2.84, tw, 0.95, { fill: C.text2, line: false, r: 0.06, name: "thumb" });
      await iconImg(s, th[k][0], x + tw / 2 - 0.18, 2.98, 0.36, WHITE);
      txt(s, th[k][1], { x, y: 3.42, w: tw, h: 0.26, fontSize: 10, color: C.background1, align: "center", valign: "middle" });
    }
    const vals = [["도착누계", "12,391 km", "운행자 수정", "판독 차이", C.accent4], ["주차", "K1 주차타워 B2 A-04", "운행자 선택", "사진 일치", C.accent5], ["주유", "12-22 11:42 · 72,000원", "판독", "유종 일치", C.accent5]];
    vals.forEach(([a, b, src, chk, cc], k) => {
      const y = 3.92 + k * 0.38;
      txt(s, a, { x: R, y, w: 0.95, h: 0.32, fontSize: 10.5, bold: true, valign: "middle" });
      txt(s, b, { x: R + 0.95, y, w: 2.45, h: 0.32, fontSize: 11.5, bold: true, color: C.text2, valign: "middle" });
      pill(s, src, R + 3.42, y + 0.04, 0.82, 0.24, { fill: C.accent1, transparency: 85, color: C.accent1, fs: 10 });
      txt(s, chk, { x: R + 4.32, y, w: 0.72, h: 0.32, fontSize: 10, bold: true, color: cc, valign: "middle" });
    });
    txt(s, "출발 12,340 · 예상 12,388 · 판독 12,381 km  ·  경고: 누계 직접 수정", { x: R, y: 5.08, w: Rw, h: 0.26, fontSize: 10, valign: "middle" });
    pill(s, "보완 요청", R, 5.45, 1.25, 0.36, { fill: C.background1, color: C.accent1, fs: 11, r: 0.06, line: { color: C.accent1, width: 1 } });
    pill(s, "운행일지 보기", R + 1.4, 5.45, 1.4, 0.36, { fill: C.background1, color: C.accent1, fs: 11, r: 0.06, line: { color: C.accent1, width: 1 } });
    pill(s, "확인하고 기록", R + Rw - 1.5, 5.45, 1.5, 0.36, { fill: C.accent1, fs: 11.5, r: 0.06 });
    // 기능 카드
    const fx = 9.3, fwid = XR - fx;
    const feats = [
      ["LuListFilter", C.accent4, "확인 필요만", "경고 건만 열어 확인"],
      ["LuImages", C.accent2, "사진 ↔ 값 대조", "출처 · 경고 · 예상 거리 비교"],
      ["LuCalendarRange", C.accent3, "운행일지 · 월 마감", "미해결 0건일 때 마감"],
      ["LuDownload", C.accent1, "내보내기", "운행일지 · 주유대장 · 운행기록부"],
    ];
    for (let k = 0; k < 4; k++) {
      const y = 1.98 + k * 1.02;
      card(s, fx, y, fwid, 0.92, { name: "feature" });
      await iconSq(s, feats[k][0], fx + 0.18, y + 0.25, 0.42, feats[k][1]);
      txt(s, feats[k][2], { x: fx + 0.75, y: y + 0.13, w: fwid - 0.85, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, feats[k][3], { x: fx + 0.75, y: y + 0.47, w: fwid - 0.85, h: 0.32, fontSize: 11.5, valign: "middle" });
    }
    await keyMsg(s, "LuTimer", C.accent1, "확인 필요 1건 1분 이내 · 월 마감과 내보내기 5분 이내 — 직접 연락은 알림 2회에도 미접수인 예외만");
    s.addNotes("관리 담당자용 관리 콘솔입니다. 규칙을 모두 통과한 반납은 이미 운행일지에 기록되어 있으므로, 담당자는 확인 필요 탭에 올라온 건만 엽니다. 예를 들어 운행자가 도착누계를 판독값과 다르게 고친 건은 확인 필요로 올라오고, 계기판·주차·영수증 사진과 판독값, 운행자가 고친 값, 직전 기록의 출발누계가 나란히 보입니다. 맞으면 확인하고 기록을 누르고, 사진이 흐리면 보완 요청으로 재촬영 메일을 보냅니다. 사내물류는 하루 한 줄로 올라오고, 백업 인원이 운전한 날은 백업 표시가 붙습니다. 월말에는 미해결이 0건일 때 마감하고, 운행일지·주유대장·업무용승용차 운행기록부 양식을 내려받습니다. 확인 필요 1건은 1분, 월 마감과 내보내기는 5분 안에 끝나는 것이 목표입니다.");
  }

  // 2-6 누락 없는 수집
  {
    const s = newContent("02 To-Be 설계", "2-6  NO MISSING RECORDS", "누락 없는 수집 — 시스템이 챙기는 장치", "업무차량은 예약 종료, 사내물류는 하루 끝(18:00)을 기준으로 시스템이 미접수를 챙기고 다시 알립니다");
    panel(s, MX, 1.98, CW, 2.08, { name: "timeline" });
    const cx0 = 3.05, cx4 = 11.95, st = (cx4 - cx0) / 4;
    const rowsT = [
      { y: 2.05, label: "업무차량\n예약 종료 기준", fill: C.text2, line: C.accent1, nodes: [["LuClock", C.text2, "13:30", "예약 종료"], ["LuMail", C.accent1, "+30분", "운행자 1차 메일"], ["LuMails", C.accent1, "익영업일 09:00", "운행자 2차 메일"], ["LuLayoutDashboard", C.accent3, "현황판", "담당자 '미접수' 목록"], ["LuPhone", C.accent4, "예외만", "담당자 직접 연락"]] },
      { y: 3.04, label: "사내물류\n하루 끝 기준", fill: C.accent2, line: C.accent2, nodes: [["LuClock", C.text2, "18:00", "하루 끝 (반납 기준)"], ["LuMail", C.accent2, "18:00 이후", "시작한 운전 담당에게 1차"], ["LuMails", C.accent2, "익영업일 09:00", "같은 사람에게 2차"], ["LuLayoutDashboard", C.accent3, "현황판", "담당자 '미접수' 목록"], ["LuPhone", C.accent4, "예외만", "담당자 직접 연락"]] },
    ];
    for (const R of rowsT) {
      const iy = R.y + 0.29;
      pill(s, R.label, MX + 0.2, iy - 0.13, 1.5, 0.62, { fill: R.fill, fs: 11, r: 0.1 });
      s.addShape(S.LINE, { x: cx0, y: iy + 0.18, w: cx4 - cx0, h: 0, line: { color: R.line, transparency: 60, width: 2 }, objectName: nm("timeline-line") });
      for (let k = 0; k < 5; k++) {
        const cx = cx0 + k * st;
        txt(s, R.nodes[k][2], { x: cx - 1.05, y: R.y, w: 2.1, h: 0.28, fontSize: 12.5, bold: true, color: R.nodes[k][1], align: "center", valign: "middle" });
        await iconDot(s, R.nodes[k][0], cx - 0.18, iy, 0.36, R.nodes[k][1]);
        txt(s, R.nodes[k][3], { x: cx - 1.1, y: iy + 0.4, w: 2.2, h: 0.26, fontSize: 11, align: "center", valign: "middle" });
      }
    }
    const cards = [
      ["LuLink", C.accent1, "메일 링크 · 홈에서 접수", "앱 설치 없이 반납 화면으로\n동승자 대리 접수 가능\n끝내 빠지면 초안 작성 (2-9)"],
      ["LuBellRing", C.accent3, "자동 리마인드", "접수하면 남은 알림 즉시 취소\n야간(21~08시) 발송 없음\n같은 운행 최대 2회"],
      ["LuCalendarX", C.accent4, "예약 없는 이용", "차량 선택 → 시작 시각 · 목적지\n예상보다 많이 달렸으면\n확인할 건으로 표시"],
      ["LuShare2", C.accent2, "위치 공유 · 현황판", "다음 예약자에게 주차 위치\n담당자는 미접수 예외만\n확인 (건별 연락 불필요)"],
    ];
    const w = (CW - 3 * 0.3) / 4;
    for (let k = 0; k < 4; k++) {
      const x = MX + k * (w + 0.3);
      card(s, x, 4.2, w, 1.8, { name: "device" });
      await iconSq(s, cards[k][0], x + 0.22, 4.36, 0.44, cards[k][1]);
      txt(s, cards[k][2], { x: x + 0.22, y: 4.88, w: w - 0.35, h: 0.32, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, cards[k][3], { x: x + 0.22, y: 5.24, w: w - 0.35, h: 0.7, fontSize: 12 });
    }
    await keyMsg(s, "LuPhoneOff", C.accent4, "담당자가 직접 연락하는 경우는 '알림 2회에도 미접수'뿐 — 거리 차이는 운행자가 남긴 사유로 확인합니다");
    s.addNotes("누락이 생기지 않도록 시스템이 챙기는 장치입니다. 업무차량은 예약이 끝나고 30분이 지나도 반납 접수가 없으면 운행자에게 접수 링크가 담긴 메일을 보내고, 다음 영업일 아침 9시에 한 번 더 보냅니다. 사내물류는 하루 끝인 18시를 기준으로, 그날 운행을 시작한 운전 담당에게만 보냅니다. 백업 인원이 운전한 날은 백업 인원에게 갑니다. 두 번 보내도 접수가 없으면 담당자 현황판의 미접수 목록에 올라오고, 그때만 담당자가 직접 연락합니다. 접수하면 남은 알림은 바로 취소되고 야간에는 보내지 않습니다. 예약 없이 쓴 운행은 시스템이 미리 알 수 없으므로 앱 홈에서 차량을 골라 접수하게 하고, 접수 없이 운행된 경우는 다음 접수 때 누계가 예상보다 크게 늘어난 것으로 알 수 있어 확인할 건으로 표시합니다. 예약은 했는데 끝내 접수가 없으면 예약과 목적지로 초안을 만들어 확인만 받습니다. 주차 위치는 다음 예약자에게 자동으로 전달됩니다.");
  }

  // 2-7 계기판 판독 · 누계 검증 · 기준 누계
  {
    const s = newContent("02 To-Be 설계", "2-7  ODOMETER", "핵심 기능 ① 계기판 판독 · 누계 검증", "계기판 사진에서 도착누계(ODO)만 읽고, 출발누계 · 기준 누계와 비교해 이상 값을 걸러냅니다");
    const dx = MX, dy = 2.0, dw = 5.6, dh = 2.85;
    card(s, dx, dy, dw, dh, { fill: C.text2, line: false, r: 0.3, name: "dash" });
    s.addShape(S.OVAL, { x: dx + 0.35, y: dy + 0.3, w: 1.45, h: 1.45, fill: { color: C.background1, transparency: 92 }, line: { color: C.background1, transparency: 60, width: 2 }, objectName: nm("gauge") });
    s.addShape(S.OVAL, { x: dx + dw - 1.8, y: dy + 0.3, w: 1.45, h: 1.45, fill: { color: C.background1, transparency: 92 }, line: { color: C.background1, transparency: 60, width: 2 }, objectName: nm("gauge") });
    txt(s, "km/h", { x: dx + 0.35, y: dy + 0.83, w: 1.45, h: 0.4, fontSize: 12, color: C.background2, align: "center", valign: "middle" });
    txt(s, "rpm", { x: dx + dw - 1.8, y: dy + 0.83, w: 1.45, h: 0.4, fontSize: 12, color: C.background2, align: "center", valign: "middle" });
    pill(s, "ODO만 판독", dx + dw / 2 - 0.7, dy + 0.85, 1.4, 0.34, { fill: C.accent1, fs: 11.5 });
    card(s, dx + 0.9, dy + 1.88, dw - 1.8, 0.8, { fill: C.background1, transparency: 88, line: false, r: 0.06, name: "lcd" });
    txt(s, "ODO  12391 km", { x: dx + 1.2, y: dy + 1.93, w: dw - 2.4, h: 0.42, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle" });
    s.addShape(S.ROUNDED_RECTANGLE, { x: dx + 1.2, y: dy + 1.92, w: dw - 2.4, h: 0.45, rectRadius: 0.05, fill: { type: "none" }, line: { color: C.accent1, width: 2.25, dashType: "dash" }, objectName: nm("scan") });
    txt(s, "TRIP A 51.2 km  ·  주행가능 412 km", { x: dx + 1.0, y: dy + 2.36, w: dw - 2.0, h: 0.28, fontSize: 10.5, color: C.background2, align: "center", valign: "middle" });
    card(s, dx, 5.0, dw, 0.9, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, name: "result" });
    txt(s, [run("판독 결과   ", { fontSize: 13 }), run("12,391 km", { bold: true, fontSize: 20, color: C.accent1 }), run("   출발 12,340 · +51 km", { fontSize: 12.5 })], { x: dx + 0.3, y: 5.0, w: dw - 0.5, h: 0.9, valign: "middle" });

    txt(s, "자동 검증 (담당자 화면에 표시)", { x: 6.6, y: 2.0, w: 6, h: 0.36, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const rules = [
      ["LuCircleAlert", C.accent6, "출발누계보다 작으면 기록 불가", "오판독 · 잘못된 사진 차단, 차량별로 순서대로 기록"],
      ["LuUserPen", C.accent1, "운행자가 고치면 판독값과 함께 저장", "'누계 직접 수정' 표시 → 확인 필요 (BR-24)"],
      ["LuEyeOff", C.accent3, "불확실하면 자동으로 채우지 않음", "담당자가 사진을 보고 직접 입력 (BR-05)"],
      ["LuFlag", C.accent4, "기록 시작: 기준 누계 사진 1장", "첫 출발누계 = 기준 누계, 없으면 확인 필요 (BR-35)"],
    ];
    let y = 2.48;
    for (const [ic, c, t, d] of rules) {
      card(s, 6.6, y, XR - 6.6, 0.76, { name: "rule" });
      await iconSq(s, ic, 6.8, y + 0.15, 0.46, c);
      txt(s, [run(t, { bold: true, color: C.text2, breakLine: true }), run(d, { fontSize: 12 })], { x: 7.45, y: y + 0.1, w: XR - 7.45 - 0.2, h: 0.58, fontSize: 14, valign: "middle" });
      y += 0.86;
    }
    await keyMsg(s, "LuScanLine", C.accent1, "판독 자동 채움은 실차 테스트에서 연속 2회 기준을 넘긴 차종부터 켜고, 그전엔 담당자가 사진을 보고 입력합니다");
    s.addNotes("첫 번째 핵심 기능은 계기판 판독입니다. 계기판에는 총 주행거리 외에 구간거리, 주행가능거리 같은 숫자가 함께 있어서 ODO만 골라 읽도록 합니다. 판독값은 네 가지로 검증됩니다. 출발누계보다 작으면 기록할 수 없고, 같은 차량은 순서대로 기록해서 누계가 연쇄적으로 틀어지는 것을 막습니다. 운행자가 반납 직전에 값을 고치면 고친 값을 쓰되 판독값을 함께 남기고 담당자가 확인합니다. 판독이 불확실하면 아예 채우지 않고 담당자가 사진을 보고 입력합니다. 그리고 지금은 기존 기록이 없기 때문에, 차량마다 기록 시작일 첫 운행 전에 계기판 사진 한 장으로 기준 누계를 잡고 그 값을 첫 출발누계로 씁니다. 판독 자동 채움은 실차 판독 테스트에서 연속 두 번 기준을 넘긴 차종부터 켭니다.");
  }

  // 2-8 예상 주행거리 (목적지 → 예상 누계 → 사진 비교)
  {
    const s = newContent("02 To-Be 설계", "2-8  EXPECTED DISTANCE", "핵심 기능 ② 예상 주행거리 — 목적지로 미리 계산", "목적지를 고르면 예상 누계를 먼저 채워 두고, 마지막에 찍은 계기판 사진과 비교해 확정합니다");
    const lw = 7.55, rh = 1.24, rg = 0.14, y0 = 1.98;
    const heads = [["목적지를 고르면", "지도 API가 거리 계산"], ["예상 누계를 채우고", "반납 화면에 미리 표시"], ["사진과 비교해 확정", "차이를 보고 [반납하기]"]];
    for (let i = 0; i < 3; i++) {
      const y = y0 + i * (rh + rg);
      card(s, MX, y, lw, rh, { name: "step" });
      badge(s, i + 1, MX + 0.2, y + 0.42, 0.4, { fs: 14 });
      txt(s, [run(heads[i][0], { bold: true, fontSize: 14, color: C.text2, breakLine: true }), run(heads[i][1], { fontSize: 11 })], { x: MX + 0.74, y, w: 1.72, h: rh, valign: "middle" });
      s.addShape(S.LINE, { x: MX + 2.52, y: y + 0.22, w: 0, h: rh - 0.44, line: { color: C.text1, transparency: 78, width: 0.75 }, objectName: nm("divider") });
    }
    // ① 경로
    const ax = MX + 2.72, aw = lw - 2.9;
    const stops = [["LuSquareParking", C.text2, "K1 주차타워", "출발 주차장"], ["LuMapPin", C.accent4, "OO시청", "목적지"], ["LuSquareParking", C.text2, "K1 주차타워", "반납 주차장"]];
    const cx = [ax + 0.6, ax + aw / 2, ax + aw - 0.6];
    for (let k = 0; k < 2; k++) {
      s.addShape(S.LINE, { x: cx[k] + 0.26, y: y0 + 0.4, w: cx[k + 1] - cx[k] - 0.52, h: 0, line: { color: C.accent1, width: 2, dashType: "dash", endArrowType: "triangle" }, objectName: nm("route") });
      txt(s, "24 km", { x: cx[k] + 0.3, y: y0 + 0.1, w: cx[k + 1] - cx[k] - 0.6, h: 0.26, fontSize: 11.5, bold: true, color: C.accent1, align: "center", valign: "middle" });
    }
    for (let k = 0; k < 3; k++) {
      await iconDot(s, stops[k][0], cx[k] - 0.2, y0 + 0.2, 0.4, stops[k][1]);
      txt(s, [run(stops[k][2], { bold: true, fontSize: 11.5, color: C.text2, breakLine: true }), run(stops[k][3], { fontSize: 10.5 })], { x: cx[k] - 0.7, y: y0 + 0.66, w: 1.4, h: 0.46, align: "center", valign: "middle" });
    }
    // ② · ③ 값 타일
    const tile = (x, y, w, v, l, o = {}) => {
      card(s, x, y + 0.2, w, rh - 0.4, { r: 0.08, fill: o.c || C.background2, transparency: o.c ? 91 : 0, line: o.c ? { color: o.c, width: 1.25, ...(o.dash ? { dashType: "dash" } : {}) } : false, name: "value" });
      txt(s, [run(v, { bold: true, fontSize: 17, color: o.c || C.text2, breakLine: true }), run(l, { fontSize: 10.5 })], { x, y: y + 0.2, w, h: rh - 0.4, align: "center", valign: "middle" });
    };
    const op = (t, x, y) => txt(s, t, { x, y: y + 0.2, w: 0.34, h: rh - 0.4, fontSize: 15, bold: true, align: "center", valign: "middle" });
    const tw = (aw - 0.68) / 3, y2 = y0 + rh + rg, y3 = y2 + rh + rg;
    tile(ax, y2, tw, "12,340", "출발누계"); op("+", ax + tw, y2);
    tile(ax + tw + 0.34, y2, tw, "48 km", "예상 거리"); op("=", ax + 2 * tw + 0.34, y2);
    tile(ax + 2 * tw + 0.68, y2, tw, "12,388", "예상 누계", { c: C.accent1, dash: true });
    tile(ax, y3, tw, "12,388", "예상 누계", { c: C.accent1, dash: true }); op("↔", ax + tw, y3);
    tile(ax + tw + 0.34, y3, tw, "12,391", "사진 판독", { c: C.accent1 }); op("→", ax + 2 * tw + 0.34, y3);
    tile(ax + 2 * tw + 0.68, y3, tw, "+3 km", "비슷함 · 확정", { c: C.accent5 });
    // 오른쪽: 차이에 따라
    const rx = MX + lw + 0.3, rw = XR - rx;
    card(s, rx, y0, rw, 1.24, { fill: C.accent5, transparency: 92, line: { color: C.accent5, width: 1 }, name: "ok" });
    await iconSq(s, "LuCircleCheckBig", rx + 0.2, y0 + 0.4, 0.44, C.accent5);
    txt(s, [run("차이가 작으면", { bold: true, fontSize: 14.5, color: C.text2, breakLine: true }), run("그대로 반납 → 사진값으로\n운행일지에 자동 기록", { fontSize: 12 })], { x: rx + 0.82, y: y0, w: rw - 0.95, h: 1.24, valign: "middle" });
    card(s, rx, y2, rw, 1.62, { fill: C.accent4, transparency: 92, line: { color: C.accent4, width: 1 }, name: "warn" });
    await iconSq(s, "LuMessageCircleQuestion", rx + 0.2, y2 + 0.2, 0.44, C.accent4);
    txt(s, "차이가 크면 — 1탭으로 알려 주기", { x: rx + 0.82, y: y2 + 0.2, w: rw - 0.9, h: 0.44, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
    txt(s, ["들른 곳 추가 → 거리 다시 계산", "계기판 사진 다시 찍기", "사유만 남기고 반납 → 담당자 확인"].map((t, k) => run(t, { bullet: { indent: 11 }, breakLine: k < 2 })), { x: rx + 0.84, y: y2 + 0.68, w: rw - 0.95, h: 0.84, fontSize: 12, color: C.text2, paraSpaceAfter: 3 });
    const y4 = y2 + 1.62 + rg;
    panel(s, rx, y4, rw, y3 + rh - y4, { name: "principle" });
    txt(s, [run("기준  ", { bold: true, color: C.text2 }), run("차이 20 km와 30% 중 큰 값을 넘으면 확인 필요. 파일럿 결과로 조정합니다")], { x: rx + 0.2, y: y4, w: rw - 0.4, h: y3 + rh - y4, fontSize: 12, valign: "middle" });
    await keyMsg(s, "LuScale", C.accent1, "예상값은 비교용입니다 — 반납한 운행은 계기판 사진의 값으로 기록합니다");
    s.addNotes("두 번째 핵심 기능은 예상 주행거리입니다. 운행자가 목적지를 고르면 지도 API로 직전 반납 주차장에서 목적지를 거쳐 돌아오는 자동차 거리를 계산합니다. 출발누계에 이 거리를 더한 예상 누계를 반납 화면에 미리 채워 둡니다. 운행자는 마지막에 계기판 사진을 찍고, 사진에서 읽은 값과 예상값이 얼마나 다른지 보고 확정합니다. 화면의 예는 예상이 12,388, 사진이 12,391로 3km 차이라 그대로 확정되는 경우입니다. 차이가 크면 들른 곳을 추가해 거리를 다시 계산하거나, 사진을 다시 찍거나, 사유를 한 번 눌러 남기고 반납합니다. 사유를 남긴 건은 관리 담당자가 확인합니다. 숫자 한 자리를 잘못 읽은 경우도 이 비교에서 바로 드러납니다. 중요한 점은 예상값은 비교용이고, 반납한 운행의 기록은 계기판 사진의 값으로 남는다는 것입니다. 기준값인 20km와 30%는 초안이며 파일럿 결과로 조정하겠습니다.");
  }

  // 2-9 예상과 실측 비교 활용 (빠진 운행 초안 · 차이 큰 운행만 확인)
  {
    const s = newContent("02 To-Be 설계", "2-9  EXPECTED VS ACTUAL", "핵심 기능 ③ 예상과 실측 비교 — 두 가지로 활용", "접수가 빠진 운행은 초안을 만들어 채우고, 관리 담당자는 차이가 큰 운행만 확인합니다");
    const g = 0.3, w = (CW - g) / 2, y0 = 1.98, h = 4.0;
    // 왼쪽: 빠진 운행 초안
    card(s, MX, y0, w, h, { name: "draft" });
    await iconSq(s, "LuFilePlus2", MX + 0.22, y0 + 0.18, 0.46, C.accent3);
    txt(s, [run("빠진 운행 — 초안을 만들어 확인만", { bold: true, fontSize: 15, color: C.text2, breakLine: true }), run("알림 2회에도 접수가 없고, 예약에 목적지가 있을 때", { fontSize: 11.5 })], { x: MX + 0.82, y: y0 + 0.13, w: w - 1.0, h: 0.58, valign: "middle" });
    const bx = MX + 0.25, bw = w - 0.5, by = y0 + 1.22;
    txt(s, "직전 반납 12,228 km", { x: bx, y: by - 0.32, w: 2.2, h: 0.26, fontSize: 11, bold: true, color: C.text2, valign: "middle" });
    txt(s, "다음 반납 12,340 km", { x: bx + bw - 2.2, y: by - 0.32, w: 2.2, h: 0.26, fontSize: 11, bold: true, color: C.text2, align: "right", valign: "middle" });
    const w1 = bw * 49 / 112;
    s.addShape(S.RECTANGLE, { x: bx, y: by, w: w1, h: 0.62, fill: { color: C.accent3, transparency: 80 }, line: { color: C.accent3, width: 1.25, dashType: "dash" }, objectName: nm("seg") });
    s.addShape(S.RECTANGLE, { x: bx + w1, y: by, w: bw - w1, h: 0.62, fill: { color: C.accent5 }, line: { type: "none" }, objectName: nm("seg") });
    txt(s, [run("빠진 운행  49 km", { bold: true, fontSize: 13, color: C.accent3, breakLine: true }), run("OO시청 · 예상 48", { fontSize: 10.5, color: C.text2 })], { x: bx, y: by, w: w1, h: 0.62, align: "center", valign: "middle" });
    txt(s, [run("접수된 운행  63 km", { bold: true, fontSize: 13, color: C.background1, breakLine: true }), run("고객사 B · 예상 62", { fontSize: 10.5, color: C.background1 })], { x: bx + w1, y: by, w: bw - w1, h: 0.62, align: "center", valign: "middle" });
    txt(s, [run("실측 합계 112 km", { bold: true, color: C.text2 }), run("  를 예상 거리 비율로 나눔 (합계 예상 110 km)")], { x: bx, y: by + 0.68, w: bw, h: 0.28, fontSize: 11.5, align: "center", valign: "middle" });
    const st = [["예약 · 목적지로 초안 작성", "시스템이 다음 반납 사진까지 보고 계산"], ["운행자가 메일에서 [맞아요] 1탭", "다르면 목적지 · 거리를 고쳐서 제출"], ["관리 담당자가 확인하고 기록", "운행일지에 '추정'으로 표시"]];
    st.forEach(([a, b], k) => {
      const y = y0 + 2.36 + k * 0.52;
      badge(s, k + 1, bx, y + 0.07, 0.32, { fs: 11.5, fill: C.accent3 });
      txt(s, [run(a, { bold: true, fontSize: 12.5, color: C.text2, breakLine: true }), run(b, { fontSize: 11 })], { x: bx + 0.46, y, w: bw - 0.5, h: 0.48, valign: "middle" });
    });
    // 오른쪽: 차이 큰 운행만
    const rx = MX + w + g;
    card(s, rx, y0, w, h, { name: "monitor" });
    await iconSq(s, "LuChartNoAxesColumn", rx + 0.22, y0 + 0.18, 0.46, C.accent2);
    txt(s, [run("차이가 큰 운행만 확인", { bold: true, fontSize: 15, color: C.text2, breakLine: true }), run("관리 화면에서 예상과 실측을 나란히 비교", { fontSize: 11.5 })], { x: rx + 0.82, y: y0 + 0.13, w: w - 1.0, h: 0.58, valign: "middle" });
    const cars = [["셀토스", "OO시청", 48, 51], ["티볼리", "고객사 B", 62, 64], ["스포티지 1", "협력사 A", 38, 41], ["스포티지 2", "협력사 C", 32, 78]];
    const gx = rx + 1.42, gw = w - 1.42 - 1.62, mx = 80;
    cars.forEach(([car, dst, e, a], k) => {
      const y = y0 + 0.9 + k * 0.62, warn = a - e > Math.max(20, e * 0.3), c = warn ? C.accent4 : C.accent5;
      if (k) s.addShape(S.LINE, { x: rx + 0.22, y: y - 0.03, w: w - 0.44, h: 0, line: { color: C.text1, transparency: 86, width: 0.75 }, objectName: nm("divider") });
      txt(s, [run(car, { bold: true, fontSize: 12, color: C.text2, breakLine: true }), run(dst, { fontSize: 10.5 })], { x: rx + 0.24, y, w: 1.15, h: 0.56, valign: "middle" });
      card(s, gx, y + 0.1, gw * e / mx, 0.15, { fill: C.text1, transparency: 55, line: false, r: 0.03, name: "bar-exp" });
      card(s, gx, y + 0.32, gw * a / mx, 0.15, { fill: c, line: false, r: 0.03, name: "bar-act" });
      txt(s, `${e} km`, { x: gx + gw * e / mx + 0.06, y: y + 0.06, w: 0.6, h: 0.22, fontSize: 10, valign: "middle" });
      txt(s, `${a} km`, { x: gx + gw * a / mx + 0.06, y: y + 0.28, w: 0.6, h: 0.22, fontSize: 10, bold: true, color: c, valign: "middle" });
      pill(s, warn ? "확인 필요" : "거리 비슷", rx + w - 1.05, y + 0.14, 0.85, 0.28, { fill: c, transparency: 86, color: c, fs: 10.5 });
    });
    const ly = y0 + 3.4;
    card(s, rx + 0.24, ly + 0.07, 0.22, 0.13, { fill: C.text1, transparency: 55, line: false, r: 0.03, name: "legend" });
    txt(s, "예상", { x: rx + 0.52, y: ly, w: 0.5, h: 0.27, fontSize: 10.5, valign: "middle" });
    card(s, rx + 1.02, ly + 0.07, 0.22, 0.13, { fill: C.accent5, line: false, r: 0.03, name: "legend" });
    txt(s, "실측 (계기판 사진)", { x: rx + 1.3, y: ly, w: 1.6, h: 0.27, fontSize: 10.5, valign: "middle" });
    txt(s, "사내물류는 그 차량의 평소 하루 주행거리와 비교합니다", { x: rx + 0.24, y: ly + 0.27, w: w - 0.45, h: 0.27, fontSize: 11, bold: true, color: C.accent2, valign: "middle" });
    await keyMsg(s, "LuInfo", C.accent4, "차이가 커도 잘못으로 보지 않습니다 — 우회 · 추가 방문 · 주유일 수 있어 확인할 건으로만 표시합니다");
    s.addNotes("예상 거리는 두 가지로 더 활용합니다. 첫째는 빠진 운행입니다. 예약은 했는데 알림을 두 번 보내도 접수가 없으면, 시스템이 예약과 목적지로 초안을 만듭니다. 다음 운행의 반납 사진이 들어오면 그 사이 실제로 달린 거리 합계를 알 수 있습니다. 화면의 예에서는 합계가 112km이고, 빠진 운행의 예상 48km와 다음 운행의 예상 62km를 더한 110km와 거의 같습니다. 그래서 합계 112km를 예상 거리 비율로 나눠 49km와 63km로 채웁니다. 합계는 계기판으로 확인된 값이고 나눈 값만 추정입니다. 운행자가 맞다고 한 번 누르고 관리 담당자가 확인해야 기록되며, 운행일지에는 추정이라고 표시합니다. 둘째는 확인할 운행을 골라내는 것입니다. 예상과 실측이 비슷한 운행은 볼 필요가 없고, 차이가 큰 운행만 확인 필요로 올라옵니다. 우회나 추가 방문, 주유 때문에 달라질 수 있으므로 잘못으로 단정하지 않고 확인 대상으로만 표시합니다. 사내물류는 하루에 여러 거점을 도는 방식이라 지도 거리 대신 그 차량의 평소 하루 주행거리와 비교합니다. 화면의 차량별 수치는 예시입니다.");
  }

  // 2-10 주차 위치 · 주유 영수증
  {
    const s = newContent("02 To-Be 설계", "2-10  PARKING & FUEL", "핵심 기능 ④ 주차 위치 · 주유 영수증", "주차 위치는 운행자가 고른 값이 기준이고, 영수증은 사진에서 일시 · 금액 · 유종을 읽어 주유대장을 채웁니다");
    // 왼쪽: 주차 위치
    txt(s, "주차 위치 — 운행자가 고른 값이 기준", { x: MX, y: 1.98, w: 5.7, h: 0.34, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const tiles = [["K1 주차타워", "주차장 · 직전값 기본", null], ["B2", "층 · 필수 1탭", C.accent4], ["A-04", "구역 필수 · 번호 선택", C.accent1]];
    const tx = [MX, MX + 2.05, MX + 3.95], tw = [1.75, 1.6, 1.75];
    for (let i = 0; i < 3; i++) {
      const hc = tiles[i][2];
      if (hc) card(s, tx[i], 2.42, tw[i], 1.0, { fill: hc, transparency: 92, line: { color: hc, width: 1 }, name: "tile" });
      else card(s, tx[i], 2.42, tw[i], 1.0, { name: "tile" });
      txt(s, tiles[i][0], { x: tx[i], y: 2.5, w: tw[i], h: 0.52, fontSize: i ? 22 : 17, bold: true, color: hc || C.text2, align: "center", valign: "middle" });
      txt(s, tiles[i][1], { x: tx[i], y: 3.02, w: tw[i], h: 0.3, fontSize: 11, align: "center", valign: "middle" });
      if (i < 2) txt(s, "+", { x: tx[i] + tw[i], y: 2.55, w: tx[i + 1] - tx[i] - tw[i], h: 0.5, fontSize: 22, bold: true, align: "center", valign: "middle" });
    }
    arrowD(s, MX + 2.85, 3.47, 0.28);
    card(s, MX, 3.8, 5.7, 0.7, { fill: C.text2, line: false, name: "result" });
    txt(s, [run("주차   ", { color: C.background2, fontSize: 13 }), run("K1 주차타워 B2 A-04", { bold: true, color: C.background1, fontSize: 20 })], { x: MX + 0.3, y: 3.8, w: 5.2, h: 0.7, valign: "middle" });
    const pnotes = [["LuEyeOff", C.accent3, "판독값으로 채우지 않음", "기둥 표기를 읽은 경우에만\n입력값과 비교 (BR-08)"], ["LuShare2", C.accent2, "다음 예약자에게 공유", "위치 문구 + 주차 사진 링크\n같은 차량 다음 예약자만"]];
    for (let i = 0; i < 2; i++) {
      const x = MX + i * 2.925;
      card(s, x, 4.65, 2.775, 1.3, { name: "note" });
      await iconSq(s, pnotes[i][0], x + 0.18, 4.8, 0.4, pnotes[i][1]);
      txt(s, pnotes[i][2], { x: x + 0.68, y: 4.8, w: 2.0, h: 0.4, fontSize: 13.5, bold: true, color: C.text2, valign: "middle" });
      txt(s, pnotes[i][3], { x: x + 0.18, y: 5.3, w: 2.5, h: 0.55, fontSize: 11.5 });
    }
    // 오른쪽: 주유 영수증
    const rx = 6.75;
    txt(s, "주유 영수증 — 주유대장 값 준비", { x: rx, y: 1.98, w: XR - rx, h: 0.34, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    card(s, rx, 2.42, 2.4, 3.53, { r: 0.04, name: "receipt" });
    const lines = [["OO주유소", true, 13], ["2026-12-22  11:42", false, 12, true], ["휘발유  45.2 L", false, 12, true], ["합계  72,000 원", true, 13, true], ["카드  ****-1234", false, 11.5], ["승인  12345678", false, 11.5, true]];
    let ly = 2.6;
    for (const [t, b, f, hl] of lines) {
      if (hl) s.addShape(S.ROUNDED_RECTANGLE, { x: rx + 0.13, y: ly - 0.03, w: 2.14, h: 0.4, rectRadius: 0.04, fill: { color: C.accent1, transparency: 92 }, line: { color: C.accent1, width: 1.25 }, objectName: nm("hl") });
      txt(s, t, { x: rx + 0.25, y: ly, w: 1.95, h: 0.34, fontSize: f, bold: b, color: C.text2, valign: "middle" });
      ly += 0.5;
    }
    await stepArrow(s, 9.27, 3.95, 0.36);
    const fx = 9.75, fw = XR - fx;
    panel(s, fx, 2.42, fw, 1.55, { name: "form" });
    txt(s, "주유대장", { x: fx + 0.2, y: 2.5, w: fw - 0.4, h: 0.3, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
    [["주유일시", "2026-12-22 · 11 · 42"], ["주유금액", "72,000원"], ["유종 · 리터", "휘발유 · 45.2 L"]].forEach(([a, b], k) => {
      const y = 2.86 + k * 0.36;
      txt(s, a, { x: fx + 0.2, y, w: 1.1, h: 0.32, fontSize: 10.5, valign: "middle" });
      txt(s, b, { x: fx + 1.25, y, w: fw - 1.4, h: 0.32, fontSize: 11.5, bold: true, color: C.text2, valign: "middle" });
    });
    const checks = [["유종 ≠ 차량 유종", "확인 필요", C.accent4], ["운행 시간 밖 주유", "확인 필요", C.accent4], ["취소 영수증", "등록 불가", C.accent6], ["승인번호 재사용", "차단", C.accent6]];
    checks.forEach(([a, b, c], k) => {
      const y = 4.1 + k * 0.465;
      card(s, fx, y, fw, 0.4, { r: 0.08, name: "check" });
      txt(s, a, { x: fx + 0.18, y, w: 1.9, h: 0.4, fontSize: 12, bold: true, color: C.text2, valign: "middle" });
      txt(s, b, { x: fx + fw - 1.08, y, w: 0.9, h: 0.4, fontSize: 11, bold: true, color: c, align: "right", valign: "middle" });
    });
    await keyMsg(s, "LuPaperclip", C.accent2, "영수증 실물은 제출하지 않으므로, 접수 즉시 중앙 보관되는 사진이 그대로 증빙이 됩니다 (보관 기간은 재무 확인)");
    s.addNotes("네 번째는 주차 위치와 주유 영수증입니다. 주차 위치는 운행자가 고른 값이 기준입니다. 주차장은 직전에 반납한 곳이 기본으로 잡히고, 층은 필수로 한 번 누르며, 구역을 고르고 기둥 번호는 있으면 적습니다. 기둥에 층 표기가 없는 경우가 많고, 사전 판독 테스트에서도 기둥 번호 F15를 15층으로 잘못 읽은 사례가 있어서 사진 판독값으로 미리 채우지 않습니다. 기둥 표기를 읽은 경우에만 입력값과 비교해서 다르면 담당자가 봅니다. 위치 문구와 주차 사진은 같은 차량의 다음 예약자에게만 전달됩니다. 영수증은 거래 일시, 결제 금액, 유종, 리터, 카드 끝자리, 승인번호를 읽어 주유대장의 날짜·시·분과 금액을 채웁니다. 유종이 차량과 다르거나 운행 시간 밖의 주유는 확인 필요로, 취소 영수증이나 같은 승인번호를 다시 쓰는 경우는 막습니다. 영수증 실물은 따로 제출하지 않으므로 접수 즉시 중앙에 보관되는 사진이 증빙이 됩니다.");
  }

  // 2-11 사내물류 — 차량-일 · 고정/백업 운전 담당
  {
    const s = newContent("02 To-Be 설계", "2-11  LOGISTICS VEHICLE-DAY", "사내물류 — 차량-일 기록과 고정 · 백업 운전 담당", "운전 담당은 하루 시작과 끝만 누르고, 운행일지는 시스템이 하루 한 줄로 만듭니다 (1차 파일럿부터)");
    const lw = 6.75;
    const steps = [
      ["LuPlay", C.accent2, "오늘 운행 시작 — 1탭", "고정 담당, 연차 땐 백업이 자기 휴대폰에서 시작", "08:10"],
      ["LuMapPin", C.text1, "거점 도착 1탭 (기능 플래그)", "내부 검토 후 켬 — 꺼져 있으면 이 단계 없음", "회차별", true],
      ["LuCamera", C.accent1, "하루 끝 반납 — 사진 2장", "계기판 · 주차 위치, 방문 거점 선택(플래그 끔일 때)", "~18:00"],
      ["LuFileCheck", C.accent5, "운행일지 1줄 (차량-일)", "사용목적 '물품 운반' · 목적지 = 방문 거점 자동", "자동"],
    ];
    for (let i = 0; i < 4; i++) {
      const y = 1.98 + i * 0.84;
      const [ic, c, t, d, chipT, flag] = steps[i];
      if (flag) card(s, MX, y, lw, 0.74, { fill: C.background2, line: { color: C.text1, transparency: 60, width: 0.75, dashType: "dash" }, name: "step" });
      else card(s, MX, y, lw, 0.74, { name: "step" });
      await iconSq(s, ic, MX + 0.18, y + 0.15, 0.44, c);
      txt(s, t, { x: MX + 0.8, y: y + 0.08, w: 4.7, h: 0.32, fontSize: 14, bold: true, color: flag ? C.text1 : C.text2, valign: "middle" });
      txt(s, d, { x: MX + 0.8, y: y + 0.4, w: 4.7, h: 0.28, fontSize: 11.5, valign: "middle" });
      pill(s, chipT, MX + lw - 1.2, y + 0.22, 1.0, 0.3, flag ? { fill: C.background1, color: C.text1, fs: 10.5, line: { color: C.text1, transparency: 60, width: 0.75 } } : { fill: c, transparency: 85, color: c, fs: 10.5 });
    }
    card(s, MX, 5.36, lw, 0.62, { fill: C.accent2, transparency: 92, line: { color: C.accent2, width: 1 }, r: 0.1, name: "sample" });
    txt(s, [
      run("운행일지 예   ", { bold: true, color: C.accent2, fontSize: 11.5 }), run("12-22  스타리아 1  ·  물품 운반  ·  기흥 → 화성 → 기흥", { bold: true, color: C.text2, fontSize: 12, breakLine: true }),
      run("12,340 → 12,402 km (62 km)  ·  운행자 윤OO 프로 ", { fontSize: 11.5 }), run("(백업)", { bold: true, color: C.accent4, fontSize: 11.5 }),
    ], { x: MX + 0.2, y: 5.36, w: lw - 0.3, h: 0.62, valign: "middle" });
    // 오른쪽: 운전 담당 배정
    const rx = 7.65, rw = XR - rx;
    txt(s, "운전 담당 배정", { x: rx, y: 1.98, w: 2.4, h: 0.34, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    pill(s, "가상 명단 · 정식 진행 때 교체", XR - 2.45, 2.01, 2.45, 0.28, { fill: C.accent4, transparency: 85, color: C.accent4, fs: 10.5 });
    const D = (t, o = {}) => TD(t, { fontSize: 11, ...o });
    const asg = [["카니발 1", "기흥/화성", "한OO 프로", "오OO 프로"], ["카니발 2", "기흥/화성", "백OO 프로", "신OO 프로"], ["스타리아 1", "기흥/화성", "김OO 프로", "윤OO 프로"], ["스타리아 2", "기흥/화성", "박OO 프로", "서OO 프로"], ["레이", "평택", "장OO 프로", "유OO 프로"]];
    const rows = [[TH("차량", { fontSize: 11.5 }), TH("위치", { fontSize: 11.5 }), TH("고정", { fontSize: 11.5 }), TH("백업", { fontSize: 11.5 })], ...asg.map(([a, b, c, d]) => [D(a, { bold: true, color: C.text2 }), D(b), D(c, { color: C.text2 }), D(d, { color: C.accent4, bold: true })])];
    table(s, rows, { x: rx, y: 2.42, w: rw, colW: [1.45, 1.0, 1.32, rw - 3.77], rowH: [0.36, 0.34, 0.34, 0.34, 0.34, 0.34], margin: [0.02, 0.1, 0.02, 0.1] });
    card(s, rx, 4.6, rw, 1.38, { fill: C.background2, line: false, name: "rules" });
    const rl = ["연차 땐 백업이 승인 없이 시작 · '백업' 표시", "반납 알림(18:00)은 그날 시작한 사람에게만", "키는 고정 · 백업끼리 미리 연락해 전달", "배정 밖 사람은 시작 불가 — 시스템 관리자가 배정"];
    for (let k = 0; k < rl.length; k++) {
      const y = 4.66 + k * 0.315;
      await iconDot(s, "LuCheck", rx + 0.2, y + 0.04, 0.24, C.accent2);
      txt(s, rl[k], { x: rx + 0.6, y, w: rw - 0.75, h: 0.32, fontSize: 12, color: C.text2, valign: "middle" });
    }
    await keyMsg(s, "LuTruck", C.accent2, "사내물류 5대는 예약 없이 상시 운행하므로, 하루 한 줄(차량-일)로 기록하고 그날 누가 운전했는지 남깁니다");
    s.addNotes("사내물류 차량입니다. 사내물류 5대는 예약 없이 거의 매일 상시 운행하고 업무 이동에는 쓸 수 없으므로, 운행일지를 운행 건이 아니라 하루 한 줄, 즉 차량-일 단위로 기록합니다. 운전 담당은 아침에 오늘 운행 시작을 한 번 누르고, 하루 끝에 계기판과 주차 위치 사진 두 장으로 반납하면 됩니다. 사용목적은 물품 운반, 목적지는 그날 방문한 거점으로 자동으로 채워집니다. 차량마다 고정 담당 1명과 백업을 배정해 두고, 고정 담당이 연차로 빠지면 백업 인원이 승인이나 연락 없이 자기 휴대폰에서 시작하며, 그날 운행일지에는 백업 표시가 붙습니다. 반납 알림도 그날 시작한 사람에게만 갑니다. 차 키는 고정 담당과 백업이 미리 연락해서 직접 전달하고, 시스템은 그날 운행을 시작한 사람을 키 보유자로 봅니다. 화면의 배정표는 가상 명단이고, 정식으로 진행할 때 받은 명단으로 바꿉니다. 거점 도착 1탭은 기능 플래그로 꺼 둔 상태로 시작합니다.");
  }

  // 2-12 탑승 안내 · 위치 정보 원칙
  {
    const s = newContent("02 To-Be 설계", "2-12  RIDE GUIDE & LOCATION", "사내물류 탑승 안내 — 위치 추적 없이", "거점 도착 1탭 기록으로 회차별 보통 도착 · 대기 권장 시각을 만들어, 거점 간 이동 직원에게 안내합니다");
    const pw = 2.75, ph = 4.0, py = 1.98;
    const K = phoneKit(s, py, pw, ph);
    const x = MX, ix = K.ix(x), iw = K.iw;
    K.frame(x, "탑승 안내 · 기흥/화성");
    K.chip(ix, py + 0.8, 0.98, "기흥 본관", true, 0.3, C.accent2);
    txt(s, "→", { x: ix + 0.98, y: py + 0.8, w: 0.35, h: 0.3, fontSize: 12, bold: true, align: "center", valign: "middle" });
    K.chip(ix + 1.33, py + 0.8, 0.98, "화성 물류동", false, 0.3);
    card(s, ix, py + 1.24, iw, 1.62, { fill: C.accent2, transparency: 90, line: { color: C.accent2, width: 1 }, r: 0.08, name: "ride-card" });
    pill(s, "2회차 · 오는 중", ix + 0.12, py + 1.34, 1.25, 0.26, { fill: C.accent2, fs: 10, r: 0.05 });
    txt(s, [run("10:35까지", { bold: true, fontSize: 18, color: C.accent2, breakLine: true }), run("본관 정문 앞에서 기다려 주세요", { bold: true, fontSize: 10.5, color: C.text2, breakLine: true }), run("보통 10:42 도착\n20회 중 18회는 그 뒤에 도착", { fontSize: 10 })], { x: ix + 0.12, y: py + 1.66, w: iw - 0.2, h: 1.14 });
    card(s, ix, py + 2.96, iw, 0.36, { fill: C.background2, line: false, r: 0.06, name: "next" });
    txt(s, "3회차 · 예정   14:20까지", { x: ix + 0.12, y: py + 2.96, w: iw - 0.2, h: 0.36, fontSize: 10.5, color: C.text2, valign: "middle" });
    txt(s, "위치 추적 없음 · 도착 시각만 남아요", { x: ix, y: py + 3.4, w: iw, h: 0.28, fontSize: 10, bold: true, color: C.accent2, valign: "middle" });
    // 가운데: 원칙
    const px = 3.6, pwid = 4.4;
    card(s, px, 1.98, pwid, 4.0, { name: "principles" });
    txt(s, "위치 정보 처리 원칙", { x: px + 0.2, y: 2.08, w: 2.6, h: 0.36, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
    pill(s, "모든 단계 공통", px + pwid - 1.45, 2.12, 1.25, 0.28, { fill: C.background2, color: C.text2, fs: 10.5 });
    const L = [["차량 기준", "운전자 이름은 안내 · 통계에 없음"], ["거점 도착만", "좌표 · 경로 · 속도는 저장하지 않음"], ["운행 중 · 근무 시간만", "업무차량(보직자)에는 적용 안 함"], ["통계로만 공개", "원천 90일 후 삭제 · 개인별 조회 없음"], ["목적 한정", "근무 평가 · 징계 근거로 쓰지 않음"], ["알고 쓰게", "운전 담당 사전 고지 (백업 포함)"]];
    L.forEach(([a, b], k) => {
      const y = 2.55 + k * 0.56;
      pill(s, "L" + (k + 1), px + 0.2, y + 0.1, 0.42, 0.28, { fill: C.accent2, fs: 10.5, r: 0.06 });
      txt(s, [run(a, { bold: true, fontSize: 12.5, color: C.text2, breakLine: true }), run(b, { fontSize: 11 })], { x: px + 0.75, y, w: pwid - 0.9, h: 0.52, valign: "middle" });
    });
    // 오른쪽: 단계
    const qx = 8.25, qw = XR - qx;
    card(s, qx, 1.98, qw, 4.0, { name: "phases" });
    txt(s, "단계와 켜는 조건", { x: qx + 0.2, y: 2.08, w: qw - 0.4, h: 0.36, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
    const blocks = [
      [2.55, "1단계 · 이번 범위", C.accent2, "거점 도착 1탭 — 위치 정보 사용 안 함", "기능 플래그 RIDE_TAP_ENABLED 기본 끔 → 사내 내부 검토(노사 협의 · 고지) 후 켬"],
      [3.78, "탑승 안내 공개", C.accent1, "1탭 표본이 4주 이상 쌓인 회차 · 거점부터", "대기 권장 = 최근 4주 이른 도착(10%) − 3분"],
      [4.86, "2단계 선택지", C.text1, "앱 지오펜스 · 차량 위치 단말 · 거점 QR/비콘", "1탭 기록률 80% 미만 + 노사 협의 · 법무 검토 후에만"],
    ];
    for (const [y, tag, c, a, b] of blocks) {
      pill(s, tag, qx + 0.2, y, 1.6, 0.28, { fill: c, fs: 10.5, r: 0.06 });
      txt(s, [run(a, { bold: true, fontSize: 12.5, color: C.text2, breakLine: true }), run(b, { fontSize: 11 })], { x: qx + 0.2, y: y + 0.34, w: qw - 0.4, h: 0.68 });
    }
    await keyMsg(s, "LuMapPinOff", C.accent2, "운행일지(차량-일)는 플래그와 관계없이 첫날부터 기록 — 탑승 안내만 내부 검토가 끝난 뒤 켭니다");
    s.addNotes("사내물류 탑승 안내입니다. 거점 간 이동하는 직원이 언제까지 와서 기다리면 되는지 알 수 있게 하려는 기능입니다. 운전 담당이 거점에 도착할 때 1탭으로 시각만 남기면, 최근 4주 기록으로 회차별·거점별 보통 도착 시각과 대기 권장 시각을 만들어 10시 35분까지 본관 정문 앞에서 기다려 달라는 식으로 안내합니다. 다만 운전 담당 입장에서는 근무 감시로 받아들여질 수 있어서 원칙을 여섯 가지로 정했습니다. 사람이 아니라 차량 기준이고, 거점 도착 시각만 남기며 좌표나 경로는 저장하지 않고, 원천 기록은 90일 뒤 지우고 통계만 공개하며, 근무 평가에 쓰지 않고, 사전에 고지합니다. 1단계도 GPS를 쓰지 않는 1탭이지만, 노사 협의와 고지 창구가 내부 검토 중이라 기능 플래그로 꺼 둔 상태로 배포하고 검토 후 켭니다. 앱 지오펜스나 차량 단말 같은 2단계는 기록률이 부족하고 노사 협의와 법무 검토를 마친 경우에만 검토합니다. 운행일지 기록은 이 플래그와 관계없이 첫날부터 합니다.");
  }

  // =====================================================================
  // SECTION 03
  // =====================================================================
  pres.addSection({ title: "03 구현 방안" });
  sectionSlide("03 구현 방안", "SECTION", "03", "구현 방안", "시스템 구성  ·  처리 방식  ·  판독 · 지도 API  ·  내보내기  ·  보안", TOC, 2);

  // 3-1 시스템 구성 (단일 HTML + Supabase)
  {
    const s = newContent("03 구현 방안", "3-1  ARCHITECTURE", "시스템 구성 — 단일 HTML + Supabase", "화면은 HTML 파일 하나, 서버 기능은 Supabase 한 곳에 모아 관리할 것을 최소로 줄였습니다");
    const top = 1.98, H = 4.0;
    // 화면
    panel(s, MX, top, 2.85, H, { name: "html" });
    await iconSq(s, "LuFileCode", MX + 0.2, top + 0.18, 0.46, C.text2);
    txt(s, [run("화면", { bold: true, color: C.text2, fontSize: 15, breakLine: true }), run("HTML 파일 하나로 제작", { fontSize: 11 })], { x: MX + 0.78, y: top + 0.13, w: 2.0, h: 0.56, valign: "middle" });
    const cl = [["LuSmartphone", C.accent1, "모바일", "운행자 · 운전 담당\n예약 · 반납 · 탑승 안내"], ["LuMonitor", C.accent4, "관리 화면", "관리 담당자\n확인 · 마감 · 내보내기"]];
    for (let i = 0; i < 2; i++) {
      const y = top + 0.88 + i * 1.18;
      card(s, MX + 0.18, y, 2.49, 1.06, { line: false, r: 0.1, name: "client" });
      await iconSq(s, cl[i][0], MX + 0.32, y + 0.31, 0.44, cl[i][1]);
      txt(s, [run(cl[i][2], { bold: true, color: C.text2, fontSize: 13.5, breakLine: true }), run(cl[i][3], { fontSize: 11 })], { x: MX + 0.88, y, w: 1.75, h: 1.06, valign: "middle" });
    }
    txt(s, "설치 없이 링크로 접속\n주소 하나로 휴대폰 · PC 공용", { x: MX + 0.2, y: top + 3.27, w: 2.5, h: 0.6, fontSize: 11, align: "center", valign: "middle" });
    // Supabase
    const sx = 4.0, sw = 5.05;
    card(s, sx, top, sw, H, { fill: C.accent5, transparency: 93, line: { color: C.accent5, width: 1.25 }, name: "supabase" });
    await iconSq(s, "LuDatabase", sx + 0.22, top + 0.18, 0.46, C.accent5);
    txt(s, [run("Supabase", { bold: true, color: C.text2, fontSize: 15, breakLine: true }), run("서울 리전 · 백엔드 전체", { fontSize: 11 })], { x: sx + 0.8, y: top + 0.13, w: 3.5, h: 0.56, valign: "middle" });
    const fn = [["LuScanLine", C.accent1, "판독 함수", "업로드되면 사진을\n판독해 바로 반환"], ["LuShieldCheck", C.accent3, "업무 규칙", "규칙 38개 검사\n자동 기록 판단"], ["LuClock", C.accent2, "정기 작업", "알림 · 마감 안내\n시각 맞춰 실행"]];
    const fw = (sw - 0.44 - 0.24) / 3;
    for (let i = 0; i < 3; i++) {
      const x = sx + 0.22 + i * (fw + 0.12), y = top + 0.88;
      card(s, x, y, fw, 1.6, { line: false, r: 0.1, name: "fn" });
      await iconSq(s, fn[i][0], x + 0.14, y + 0.16, 0.38, fn[i][1]);
      txt(s, fn[i][2], { x: x + 0.14, y: y + 0.62, w: fw - 0.2, h: 0.3, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
      txt(s, fn[i][3], { x: x + 0.14, y: y + 0.94, w: fw - 0.18, h: 0.56, fontSize: 11 });
    }
    const chips = [["데이터베이스", "운행 기록"], ["사진 저장소", "비공개 보관"], ["로그인", "이메일 인증 번호"], ["실시간", "예약 현황 바로 반영"]];
    const cw = (sw - 0.44 - 0.12) / 2;
    chips.forEach(([a, b], i) => {
      const x = sx + 0.22 + (i % 2) * (cw + 0.12), y = top + 2.62 + Math.floor(i / 2) * 0.62;
      card(s, x, y, cw, 0.52, { line: { color: C.accent5, transparency: 45, width: 0.75 }, r: 0.08, name: "chip" });
      txt(s, [run(a + "  ", { bold: true, color: C.text2, fontSize: 12 }), run(b, { fontSize: 10.5 })], { x: x + 0.12, y, w: cw - 0.16, h: 0.52, valign: "middle" });
    });
    // 외부 API
    const ex = 9.6, ew = XR - ex;
    card(s, ex, top, ew, 2.5, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, name: "ext" });
    txt(s, "외부 API", { x: ex + 0.22, y: top + 0.1, w: ew - 0.4, h: 0.38, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
    const exts = [["LuScanLine", "사진 판독", "Gemini 3.1 Flash-Lite"], ["LuMail", "알림 메일", "메일 발송 서비스"], ["LuRoute", "예상 거리", "네이버 지도 Directions 5"]];
    let ey = top + 0.6;
    for (const [ic, a, b] of exts) {
      await iconDot(s, ic, ex + 0.22, ey + 0.06, 0.38, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 11 })], { x: ex + 0.74, y: ey, w: ew - 0.85, h: 0.52, fontSize: 12.5, valign: "middle" });
      ey += 0.61;
    }
    card(s, ex, top + 2.68, ew, H - 2.68, { fill: C.text2, line: false, name: "stage3" });
    txt(s, [run("3단계에서 협의", { bold: true, fontSize: 11.5, color: C.accent1, breakLine: true }), run("총무타임 이관", { bold: true, fontSize: 15, color: C.background1, breakLine: true }), run("검증된 기능만 옮기고,\n그 전에는 연동하지 않습니다", { fontSize: 11.5, color: C.background2 })], { x: ex + 0.22, y: top + 2.68, w: ew - 0.35, h: H - 2.68, valign: "middle" });
    // 연결
    s.addShape(S.LINE, { x: MX + 2.9, y: top + 1.7, w: sx - MX - 2.95, h: 0, line: { color: C.accent5, width: 2, beginArrowType: "triangle", endArrowType: "triangle" }, objectName: nm("arrow") });
    s.addShape(S.LINE, { x: sx + sw + 0.05, y: top + 1.25, w: ex - sx - sw - 0.1, h: 0, line: { color: C.accent1, width: 2, beginArrowType: "triangle", endArrowType: "triangle" }, objectName: nm("arrow") });
    arrowD(s, ex + ew / 2, top + 2.52, 0.15);
    await keyMsg(s, "LuLock", C.accent5, "API 키는 HTML에 넣지 않고 Supabase 서버 함수에만 둡니다 — 화면 파일을 열어 봐도 키가 보이지 않습니다");
    s.addNotes("시스템 구성입니다. 화면은 단일 HTML 파일 하나로 만들고, 백엔드는 Supabase 한 곳에 모았습니다. 운행자와 운전 담당은 휴대폰으로, 관리 담당자는 PC로 같은 주소에 접속합니다. Supabase에는 데이터베이스, 사진 저장소, 로그인, 실시간 반영이 있고, 서버 함수가 사진 판독과 업무 규칙 검사, 알림을 처리합니다. 정해진 시각에 돌아야 하는 작업도 Supabase의 예약 실행 기능으로 처리하므로 별도의 자동화 도구 없이 시작할 수 있습니다. 한 가지 지켜야 할 점은 판독 API의 키입니다. HTML 안에 키를 넣으면 누구나 볼 수 있기 때문에, 키는 서버 함수에만 두고 화면은 서버 함수를 부르게 했습니다. 총무타임과는 파일럿이 끝날 때까지 연동하지 않고, 검증된 기능만 3단계에서 이관을 협의합니다.");
  }

  // 3-2 처리 방식 (업로드 즉시 판독 · 정기 작업)
  {
    const s = newContent("03 구현 방안", "3-2  PROCESSING", "처리 방식 — 사진이 올라오면 바로 판독", "업로드가 확인되면 서버 함수가 판독 코드를 실행해 결과를 화면으로 돌려줍니다");
    const st = [
      ["LuUpload", C.accent1, "사진 업로드", "휴대폰에서 촬영\n위치정보 제거"],
      ["LuHardDrive", C.accent5, "저장 확인", "Supabase 비공개\n저장소에 보관"],
      ["LuScanLine", C.accent3, "판독 실행", "서버 함수가\nGemini API 호출"],
      ["LuShieldCheck", C.accent2, "규칙 검사", "예상 거리와 비교\n업무 규칙 38개"],
      ["LuCircleCheckBig", C.accent4, "결과 반환", "화면에 바로 표시\n통과 건은 자동 기록"],
    ];
    const g = 0.35, w = (CW - 4 * g) / 5;
    for (let i = 0; i < 5; i++) {
      const x = MX + i * (w + g);
      card(s, x, 1.98, w, 1.62, { name: "flow" });
      await iconSq(s, st[i][0], x + 0.18, 2.14, 0.44, st[i][1]);
      txt(s, st[i][2], { x: x + 0.74, y: 2.14, w: w - 0.8, h: 0.44, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
      txt(s, st[i][3], { x: x + 0.2, y: 2.76, w: w - 0.3, h: 0.68, fontSize: 12.5 });
      if (i < 4) await stepArrow(s, x + w + (g - 0.28) / 2, 2.65, 0.28);
    }
    // 즉시 · 정기 · 그 밖
    const g2 = 0.3, w2 = (CW - 2 * g2) / 3, y0 = 3.82, h0 = 2.1;
    const cols = [
      ["LuZap", C.accent1, "바로 실행", "서버 함수", [["예상 거리 계산", "목적지를 고를 때"], ["사진 판독 · 자동 기록", "반납할 때"], ["예약 확인 · 취소 메일", "예약할 때"], ["재촬영 요청 메일", "담당자가 누를 때"]]],
      ["LuClock", C.accent2, "정해진 시각에", "Supabase Cron", [["미접수 알림 · 키 인계 안내", "평일 30분마다"], ["빠진 운행 초안 작성", "평일 30분마다"], ["확인할 건 요약 메일", "평일 아침"], ["보관 기간 정리 · 월 마감 안내", "매일 · 월말"]]],
    ];
    for (let i = 0; i < 2; i++) {
      const x = MX + i * (w2 + g2);
      const [ic, c, a, b, items] = cols[i];
      card(s, x, y0, w2, h0, { name: "mode" });
      await iconSq(s, ic, x + 0.2, y0 + 0.17, 0.42, c);
      txt(s, [run(a, { bold: true, color: C.text2, fontSize: 14.5 }), run("   " + b, { bold: true, color: c, fontSize: 11.5 })], { x: x + 0.74, y: y0 + 0.17, w: w2 - 0.85, h: 0.42, valign: "middle" });
      items.forEach(([t, when], k) => {
        const y = y0 + 0.68 + k * 0.34;
        if (k) s.addShape(S.LINE, { x: x + 0.2, y, w: w2 - 0.4, h: 0, line: { color: C.text1, transparency: 84, width: 0.75 }, objectName: nm("divider") });
        txt(s, t, { x: x + 0.2, y, w: 2.35, h: 0.34, fontSize: 12, color: C.text2, valign: "middle" });
        txt(s, when, { x: x + 2.45, y, w: w2 - 2.65, h: 0.34, fontSize: 11, align: "right", valign: "middle" });
      });
    }
    const x3 = MX + 2 * (w2 + g2);
    panel(s, x3, y0, w2, h0, { name: "n8n" });
    await iconSq(s, "LuWorkflow", x3 + 0.2, y0 + 0.17, 0.42, C.text1);
    txt(s, [run("n8n은 필요해질 때", { bold: true, color: C.text2, fontSize: 14.5 }), run("   지금은 제외", { bold: true, color: C.text1, fontSize: 11.5 })], { x: x3 + 0.74, y: y0 + 0.17, w: w2 - 0.85, h: 0.42, valign: "middle" });
    txt(s, ["여러 사내 시스템을 이어야 할 때", "알림 채널이 여러 개로 늘 때", "개발자 없이 흐름을 자주 바꿔야 할 때"].map((t, k) => run(t, { bullet: { indent: 12 }, breakLine: k < 2 })), { x: x3 + 0.22, y: y0 + 0.78, w: w2 - 0.4, h: 1.2, fontSize: 12.5, paraSpaceAfter: 7 });
    await keyMsg(s, "LuZap", C.accent1, "정기 작업까지 Supabase에서 처리하므로 n8n 없이 시작합니다 — 관리할 서비스가 하나 줄어듭니다");
    s.addNotes("처리 방식입니다. 운행자가 사진을 올리고 저장이 확인되면, 서버 함수가 판독 코드를 실행해 결과를 화면으로 바로 돌려줍니다. 예상 거리와 비교하는 규칙 검사까지 통과하면 그대로 운행일지에 기록되고, 걸리는 것이 있으면 확인할 건으로 남습니다. 판독이 실패해도 접수는 끝난 상태라 운행자가 기다릴 필요는 없습니다. 예약 확인 메일이나 재촬영 요청처럼 바로 처리할 일은 서버 함수가 하고, 미접수 알림이나 월 마감 안내처럼 정해진 시각에 돌아야 하는 일은 Supabase의 예약 실행 기능(Cron)이 맡습니다. 처음에는 n8n을 쓰는 구성이었지만 이 두 가지로 모두 처리할 수 있어 뺐습니다. 나중에 여러 사내 시스템을 이어야 하거나 알림 채널이 늘어나면 그때 다시 검토하면 됩니다.");
  }

  // 3-3 판독 API
  {
    const s = newContent("03 구현 방안", "3-3  OCR API", "판독 API — Gemini 3.1 Flash-Lite로 시작", "직접 써 보고 결과가 좋았던 모델을 무료 등급으로 먼저 쓰고, 필요하면 다른 API로 바꿀 수 있게 둡니다");
    const lw = 5.0, h = 3.95;
    card(s, MX, 1.98, lw, h, { fill: C.accent5, transparency: 93, line: { color: C.accent5, width: 1.25 }, name: "pick" });
    await iconSq(s, "LuSparkles", MX + 0.25, 2.2, 0.56, C.accent5);
    txt(s, [run("Gemini 3.1 Flash-Lite", { bold: true, color: C.text2, fontSize: 18, breakLine: true }), run("Google · 무료 등급으로 시작", { bold: true, color: C.accent5, fontSize: 12.5 })], { x: MX + 0.98, y: 2.15, w: lw - 1.15, h: 0.66, valign: "middle" });
    const pts = [
      ["LuCircleCheckBig", "사전 테스트 결과", "예시 사진 3장에서 계기판 · 영수증 모두 정답"],
      ["LuCamera", "사용량", "하루 15~20장 수준 — 무료 한도는 착수 때 확인"],
      ["LuSquareParking", "주차 층은 판독하지 않음", "기둥 번호를 층으로 읽은 사례 → 이용자가 선택"],
      ["LuEyeOff", "사진 보내는 원칙", "위치정보를 지우고 전송, 민감한 사진은 제외"],
    ];
    for (let i = 0; i < 4; i++) {
      const y = 3.05 + i * 0.7;
      await iconDot(s, pts[i][0], MX + 0.3, y + 0.07, 0.38, C.accent5);
      txt(s, [run(pts[i][1], { bold: true, color: C.text2, fontSize: 13.5, breakLine: true }), run(pts[i][2], { fontSize: 12 })], { x: MX + 0.85, y, w: lw - 1.0, h: 0.54, valign: "middle" });
    }
    const tx = 5.95, tw = XR - tx;
    txt(s, "이런 API도 있습니다 (필요할 때 교체)", { x: tx, y: 1.98, w: tw, h: 0.36, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
    const D = (t, o = {}) => TD(t, { fontSize: 12, ...o });
    const B = (t) => D(t, { bold: true, color: C.text2 });
    const rows = [[TH("API", { fontSize: 12 }), TH("특징", { fontSize: 12 }), TH("이럴 때 검토", { fontSize: 12 })],
      [B("Claude API"), D("맥락 판단에 강함\n(총 주행거리 · 구간거리 구분)"), D("계기판 정답률이\n기준에 못 미칠 때")],
      [B("Google Cloud Vision\nAzure AI Vision"), D("글자를 있는 그대로 읽는\n범용 OCR"), D("단순한 글자 인식이\n필요할 때")],
      [B("네이버 CLOVA OCR"), D("국내 영수증 항목 추출에 특화"), D("영수증 정답률이\n기준에 못 미칠 때")],
      [B("사내 OCR 모델"), D("사진이 외부로 나가지 않음"), D("총무타임 이관을\n협의할 때")]];
    table(s, rows, { x: tx, y: 2.42, w: tw, colW: [2.1, tw - 2.1 - 1.95, 1.95], rowH: [0.4, 0.76, 0.76, 0.76, 0.76], margin: [0.03, 0.12, 0.03, 0.12] });
    await keyMsg(s, "LuScanLine", C.accent5, "판독은 입력을 돕는 역할입니다 — 규칙을 모두 통과한 값만 자동 기록하고, 나머지는 사람이 사진을 보고 확인합니다");
    s.addNotes("판독 API입니다. 직접 써 본 결과가 좋았던 Gemini 3.1 Flash-Lite를 무료 등급으로 먼저 쓰겠습니다. 예시 사진 3장에서 계기판과 영수증은 모두 맞게 읽었고, 주차 사진은 기둥 번호를 층으로 읽은 사례가 있어 층은 이용자가 직접 고르게 했습니다. 하루 15장에서 20장 정도라 사용량이 많지 않습니다. 무료 등급은 보낸 내용이 구글의 제품 개선에 쓰일 수 있습니다. 계기판과 주차 사진은 민감한 정보가 아니라고 보고 진행하되, 위치정보는 지우고 보내고 영수증은 카드번호가 가려진 것만 올리도록 안내하겠습니다. 오른쪽은 다른 선택지입니다. 판독 부분만 따로 떼어 두었기 때문에, 테스트에서 기준에 못 미치는 항목이 있으면 그 항목만 다른 API로 바꿀 수 있습니다.");
  }

  // 3-4 지도 API
  {
    const s = newContent("03 구현 방안", "3-4  MAP API", "지도 API — 네이버 지도 Directions 5로 시작", "목적지까지의 자동차 거리를 받아 예상 누계를 만들고, 화면 지도나 길 안내는 넣지 않습니다");
    const lw = 5.0, h = 3.95;
    card(s, MX, 1.98, lw, h, { fill: C.accent5, transparency: 93, line: { color: C.accent5, width: 1.25 }, name: "pick" });
    await iconSq(s, "LuRoute", MX + 0.25, 2.2, 0.56, C.accent5);
    txt(s, [run("네이버 지도 Directions 5", { bold: true, color: C.text2, fontSize: 18, breakLine: true }), run("네이버 클라우드 · 무료 이용량 안에서 사용", { bold: true, color: C.accent5, fontSize: 12.5 })], { x: MX + 0.98, y: 2.15, w: lw - 1.15, h: 0.66, valign: "middle" });
    const pts = [
      ["LuCarFront", "자동차 경로 전용", "총 거리를 m 단위로 반환, 경유지 5곳까지"],
      ["LuGauge", "사용량", "월 100~200건 예상 — 무료 이용량 월 6만 건"],
      ["LuSave", "처음 계산한 값을 저장", "교통 상황에 따라 경로가 달라질 수 있어 고정"],
      ["LuEyeOff", "보내는 정보는 장소 좌표만", "이름 · 차량번호 · 예약 내용은 보내지 않음"],
    ];
    for (let i = 0; i < 4; i++) {
      const y = 3.05 + i * 0.7;
      await iconDot(s, pts[i][0], MX + 0.3, y + 0.07, 0.38, C.accent5);
      txt(s, [run(pts[i][1], { bold: true, color: C.text2, fontSize: 13.5, breakLine: true }), run(pts[i][2], { fontSize: 12 })], { x: MX + 0.85, y, w: lw - 1.0, h: 0.54, valign: "middle" });
    }
    const tx = 5.95, tw = XR - tx;
    txt(s, "함께 쓰거나 비교한 것", { x: tx, y: 1.98, w: tw, h: 0.36, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
    const D = (t, o = {}) => TD(t, { fontSize: 12, ...o });
    const B = (t) => D(t, { bold: true, color: C.text2 });
    const rows = [[TH("구분", { fontSize: 12 }), TH("특징", { fontSize: 12 }), TH("쓰임", { fontSize: 12 })],
      [B("지난 운행 기록"), D("같은 목적지를 실제로 다녀온\n거리 (3회 이상이면 중앙값)"), D("쌓이면 먼저 사용", { bold: true, color: C.accent5 })],
      [B("카카오 장소 검색"), D("장소 이름으로 찾아\n좌표를 받음"), D("목적지 검색에 사용", { bold: true, color: C.accent5 })],
      [B("카카오모빌리티\n길찾기"), D("자동차 경로 제공. 업무용\n이용 조건은 확인 필요"), D("네이버를 못 쓸 때")],
      [B("ODsay"), D("지하철 · 버스 등\n대중교통 길찾기"), D("차량 거리에 맞지 않아\n제외")]];
    table(s, rows, { x: tx, y: 2.42, w: tw, colW: [1.95, tw - 1.95 - 2.05, 2.05], rowH: [0.4, 0.76, 0.76, 0.76, 0.76], margin: [0.03, 0.12, 0.03, 0.12] });
    await keyMsg(s, "LuLifeBuoy", C.accent5, "지도 API가 멈춰도 반납은 됩니다 — 예상값 없이 계기판 사진만으로 기록을 이어 갑니다");
    s.addNotes("예상 거리를 계산할 지도 API입니다. 네이버 클라우드의 Directions 5를 먼저 쓰겠습니다. 자동차 경로 전용이고, 출발지와 목적지 좌표를 보내면 총 거리를 미터 단위로 돌려주며 경유지를 5곳까지 넣을 수 있습니다. 업무차량 4대 기준으로 한 달에 100건에서 200건 정도 호출할 것으로 보여 무료 이용량 안에서 충분합니다. 같은 목적지라도 교통 상황에 따라 경로가 달라질 수 있어, 그 운행에서 처음 계산한 값을 저장해 두고 씁니다. 목적지 이름으로 장소를 찾는 데는 카카오 장소 검색을 함께 씁니다. ODsay도 살펴봤는데 지하철과 버스 같은 대중교통 길찾기라 차량 주행거리를 구하는 데는 맞지 않아 뺐습니다. 같은 목적지를 세 번 이상 다녀오면 지도 거리보다 실제로 달린 거리가 더 정확하므로 그 값을 먼저 씁니다. 지도 API가 멈추더라도 예상값이 비어 있을 뿐, 계기판 사진으로 반납과 기록은 그대로 됩니다.");
  }

  // 3-5 실차 판독 반복 테스트
  {
    const s = newContent("03 구현 방안", "3-5  FIELD OCR TESTS", "실차 판독 반복 테스트 — 사전 1회 완료, 앞으로 3회", "계기판 사진을 실제 차량에서 여러 번 찍어 판독이 원활한지 확인하고, 기준을 넘긴 차종부터 자동 채움을 켭니다");
    const g = 0.32, w = (CW - 3 * g) / 4;
    const rounds = [
      ["사전", "12-22 완료", C.accent5, ["Gemini 3.1 Flash-Lite로 예시 사진 3장", "계기판 · 영수증은 정답", "주차는 기둥 F15를 15층으로 오독"], "주차 층은 판독하지 않고 운행자 선택이 기준", "반영  "],
      ["1회차", "W2~6 · 구축 병행", C.accent1, ["같은 모델로 9대 · 차종 6종 계기판", "차량당 10장 이상 (주간 · 야간 · 각도 · 반사)", "영수증 · 주차 기둥 샘플"], "차종별 정답률 · 확신 오답률"],
      ["2회차", "W7~8 · 앱으로", C.accent3, ["반납 화면 촬영 가이드로 같은 조건 재촬영", "기준에 못 미친 항목만 다른 API로 비교"], "기준 충족 여부 · 교체 필요 여부"],
      ["3회차", "W8~9 · 1차 파일럿", C.accent2, ["실제 반납 사진으로 판독", "값은 참고로만, 기록은 사람이 입력"], "실사용 조건 정답률 · 입력값과 차이"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + g);
      const [tag, when, c, items, see, lab] = rounds[i];
      if (i === 0) card(s, x, 1.98, w, 2.6, { fill: C.accent5, transparency: 93, line: { color: C.accent5, width: 1 }, name: "round" });
      else card(s, x, 1.98, w, 2.6, { name: "round" });
      pill(s, tag, x + 0.18, 2.12, 0.7, 0.3, { fill: c, fs: 12, r: 0.06 });
      txt(s, when, { x: x + 0.98, y: 2.12, w: w - 1.05, h: 0.3, fontSize: 12, bold: true, color: C.text2, valign: "middle" });
      txt(s, items.map((t, k) => run(t, { bullet: { indent: 10 }, breakLine: k < items.length - 1 })), { x: x + 0.18, y: 2.55, w: w - 0.3, h: 1.28, fontSize: 11.5, color: C.text2, paraSpaceAfter: 3 });
      s.addShape(S.LINE, { x: x + 0.18, y: 3.88, w: w - 0.36, h: 0, line: { color: C.text1, transparency: 80, width: 0.75, dashType: "dash" }, objectName: nm("divider") });
      txt(s, [run(lab || "보는 것  ", { bold: true, color: c }), run(see)], { x: x + 0.18, y: 3.95, w: w - 0.3, h: 0.56, fontSize: 11.5 });
      if (i < 3) await stepArrow(s, x + w + (g - 0.26) / 2, 3.12, 0.26);
    }
    // 기준
    const T = (t, o = {}) => TD(t, { fontSize: 11.5, ...o });
    const rows = [[TH("종류", { fontSize: 11.5 }), TH("자동 채움 정답률", { fontSize: 11.5 }), TH("확신 오답률", { fontSize: 11.5 })],
      [T("계기판 ODO", { bold: true, color: C.text2 }), T("90% 이상"), T("1% 이하", { bold: true, color: C.accent6 })],
      [T("영수증 (금액 · 일시)", { bold: true, color: C.text2 }), T("95% 이상"), T("1% 이하", { bold: true, color: C.accent6 })],
      [T("주차 기둥 (대조용 · 선택)", { bold: true, color: C.text2 }), T("대조 정확도 90%"), T("잘못된 '다름' 5% 이하")]];
    txt(s, "목표 기준 (초안 · 파일럿 전 확정)", { x: MX, y: 4.7, w: 6.0, h: 0.3, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
    table(s, rows, { x: MX, y: 5.02, w: 6.3, colW: [2.3, 1.9, 2.1], rowH: [0.3, 0.3, 0.3, 0.3], margin: [0.01, 0.1, 0.01, 0.1] });
    const bx = 7.2, bw = XR - bx;
    card(s, bx, 4.7, bw, 1.54, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, name: "rule" });
    txt(s, [
      run("자동 채움 켜는 기준", { bold: true, color: C.accent1, fontSize: 13, breakLine: true }),
      run("연속 2회차가 기준을 넘긴 차종 · 종류부터 켜고, 미달 차종은 사람이 사진을 보고 입력하며, 촬영 가이드나 API를 바꿔 다시 테스트합니다", { fontSize: 11.5, color: C.text2, breakLine: true }),
      run("사진은 위치정보를 지우고 보내며, 영수증은 카드번호가 가려진 것만 사용합니다", { fontSize: 11, bold: true, color: C.accent1 }),
    ], { x: bx + 0.22, y: 4.76, w: bw - 0.4, h: 1.42, valign: "middle", paraSpaceAfter: 3 });
    s.addNotes("실차 판독 테스트입니다. 먼저 Gemini 3.1 Flash-Lite로 예시 사진 3장을 시험했습니다. 계기판과 영수증은 정답이었고, 주차 위치는 기둥 번호 F15를 15층으로 읽는 오류가 있어 층은 이용자가 직접 고르게 했습니다. 3장만으로는 충분하지 않아 앞으로 세 번 더 테스트합니다. 1회차는 프로토타입을 만드는 동안 저희 담당자가 9대, 차종 6종의 계기판을 차량당 10장 이상 찍습니다. 주간과 지하 주차장 야간, 시동 전후, 각도와 반사를 섞습니다. 2회차는 7~8주차에 실제 반납 화면의 촬영 가이드로 다시 찍고, 기준에 못 미친 항목이 있으면 그 항목만 다른 API와 비교합니다. 3회차는 1차 파일럿 2주 동안 실제 반납 사진을 판독해 사람이 입력한 값과 비교합니다. 연속 두 회차가 기준을 넘긴 차종과 종류부터 자동 채움을 켜고, 미달이면 사람이 사진을 보고 입력하는 방식으로 계속 운영합니다.");
  }

  // 3-6 기록 원본 · 월 마감 · 내보내기 · 본부 템플릿
  {
    const s = newContent("03 구현 방안", "3-6  CLOSING & EXPORT", "월 마감 · 내보내기", "월 마감 때 표준 양식 파일이 자동으로 만들어져, 나중에 총무타임으로 옮길 때도 그대로 쓸 수 있습니다");
    const nodes = [["LuCamera", C.accent2, "반납 접수", "사진 · 위치"], ["LuFileCheck", C.accent1, "운행일지 기록", "자동 · 확인 후"], ["LuLock", C.accent3, "월 마감", "미해결 0건일 때"], ["LuDownload", C.accent4, "내보내기", "Excel · CSV"], ["LuSend", C.text2, "전달", "감사 · 보고 · 이관"]];
    const g = 0.35, nw = (CW - 4 * g) / 5;
    for (let i = 0; i < 5; i++) {
      const x = MX + i * (nw + g);
      card(s, x, 1.98, nw, 1.0, { name: "flow" });
      await iconSq(s, nodes[i][0], x + 0.16, 2.24, 0.42, nodes[i][1]);
      txt(s, [run(nodes[i][2], { bold: true, color: C.text2, fontSize: 14, breakLine: true }), run(nodes[i][3], { fontSize: 11 })], { x: x + 0.68, y: 1.98, w: nw - 0.72, h: 1.0, valign: "middle" });
      if (i < 4) await stepArrow(s, x + nw + (g - 0.26) / 2, 2.35, 0.26);
    }
    const D = (t, o = {}) => TD(t, { fontSize: 11, ...o });
    const rows = [[TH("양식", { fontSize: 11.5 }), TH("주요 열", { fontSize: 11.5 }), TH("대상", { fontSize: 11.5 })],
      [D("운행일지 (Excel)", { bold: true, color: C.text2 }), D("사용일자 · 차량 · 사업부 · 구분 · 운행자(백업) · 목적 · 목적지 · 누계 · 거리 · 주차 · 기록 방식"), D("9대", { bold: true, color: C.text2 })],
      [D("주유대장 (Excel)", { bold: true, color: C.text2 }), D("주유일 · 시 · 분 · 차량 · 금액 · 리터 · 유종 · 카드 끝 4자리 · 사진 링크"), D("9대", { bold: true, color: C.text2 })],
      [D("업무용승용차 운행기록부", { bold: true, color: C.accent1 }), D("사용자 · 주행 전/후 계기판 · 주행거리 · 업무용 사용거리 (출퇴근용 0)"), D("업무차량 4대", { bold: true, color: C.accent1 })],
      [D("전체 CSV", { bold: true, color: C.text2 }), D("운행일지 + 주유 + 기록 메타(상태 · 확인자 · 사진 키)"), D("이관용", { bold: true, color: C.text2 })]];
    table(s, rows, { x: MX, y: 3.22, w: 7.0, colW: [1.95, 3.85, 1.2], rowH: [0.36, 0.6, 0.5, 0.5, 0.5], margin: [0.02, 0.1, 0.02, 0.1] });
    txt(s, "마감 후 수정은 사유 필수 · '다시 내보내기' 표시, 마감 취소는 시스템 관리자만", { x: MX, y: 5.72, w: 7.0, h: 0.26, fontSize: 10.5, valign: "middle" });
    const tx = 7.9, tw = XR - tx;
    card(s, tx, 3.22, tw, 2.76, { name: "template" });
    await iconSq(s, "LuBuilding2", tx + 0.22, 3.38, 0.44, C.accent2);
    txt(s, "본부 템플릿 — 데이터만 넣으면 확대", { x: tx + 0.8, y: 3.38, w: tw - 0.95, h: 0.44, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const st = ["기준 정보 CSV: 조직 · 위치 · 주차장 · 거점 · 차량 · 정책 · 사용자", "가져오기 → 검증 미리보기 → 적용 (전부 또는 전무)", "차량별 키 보유자 입력 · 운행자 안내 메일", "2주 파일럿(전수 확인) → 자동 기록 켬"];
    st.forEach((t, k) => {
      const y = 3.96 + k * 0.4;
      badge(s, k + 1, tx + 0.25, y + 0.05, 0.26, { fs: 10, fill: C.accent2 });
      txt(s, t, { x: tx + 0.62, y, w: tw - 0.75, h: 0.36, fontSize: 11.5, color: C.text2, valign: "middle" });
    });
    pill(s, "목표: 가상 본부를 CSV만으로 1시간 안에 운영 상태로", tx + 0.22, 5.6, tw - 0.44, 0.28, { fill: C.accent2, transparency: 85, color: C.accent2, fs: 10.5 });
    await keyMsg(s, "LuFileSpreadsheet", C.accent1, "파일럿 동안은 다른 시스템과 연동하지 않고 표준 파일로 전달합니다 — 총무타임 이관은 3단계에서 협의");
    s.addNotes("월 마감과 내보내기입니다. 반납이 들어오면 자동으로, 또는 확인 후 기록되고, 월말에 확인할 건이 0건이면 마감합니다. 마감하면 운행일지, 주유대장, 업무용승용차 운행기록부 양식과 전체 CSV가 자동으로 만들어집니다. 운행기록부는 셀토스 등 업무차량 4대를 대상으로 하고, 업무차량은 출퇴근에 쓸 수 없으므로 출퇴근용 거리는 0으로 고정합니다. 파일럿 동안은 그룹웨어나 총무타임과 연동하지 않고, 필요한 곳에는 이 파일을 전달합니다. 전체 CSV는 나중에 총무타임으로 옮길 때 그대로 쓸 수 있게 항목을 정리해 두었습니다. 또 조직, 위치, 주차장, 차량 같은 기준 정보를 CSV로 관리하기 때문에 다른 본부나 사업장으로 넓힐 때도 같은 화면과 규칙을 쓸 수 있습니다.");
  }

  // 3-7 보안 · 리스크
  {
    const s = newContent("03 구현 방안", "3-7  SECURITY & RISK", "보안 · 리스크 대응", "기본 수칙을 설계에 넣었고, 판독이 멈춰도 사진을 보고 직접 입력해 기록을 이어 갈 수 있습니다");
    card(s, MX, 2.0, 4.65, 4.62, { name: "sec" });
    await iconSq(s, "LuShieldCheck", MX + 0.25, 2.2, 0.5, C.text2);
    txt(s, "보안 · 개인정보", { x: MX + 0.9, y: 2.2, w: 3.5, h: 0.5, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const secs = [
      ["LuGlobe", "국내 리전에 보관", "기록 · 사진은 Supabase 서울 리전\n본인 권한 범위의 데이터만 조회"],
      ["LuEyeOff", "사진은 위치정보를 지우고 전송", "무료 등급은 입력이 제품 개선에 쓰일 수 있어\n카드번호 등 민감한 내용은 가리고 사용"],
      ["LuMapPinOff", "거점 도착은 시각만 · 좌표 없음", "원천 90일 · 통계만 공개 · 개인별 조회 없음"],
      ["LuKeyRound", "API 키는 서버 함수에만 보관", "HTML에 넣지 않음 · 지도 API엔 좌표만 전달"],
    ];
    let y = 2.92;
    for (const [ic, a, b] of secs) {
      await iconDot(s, ic, MX + 0.28, y + 0.04, 0.4, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 12 })], { x: MX + 0.85, y, w: 3.65, h: 0.8, fontSize: 13.5 });
      y += 0.9;
    }
    const risks = [
      ["참여 저조 · 미접수", "메일 링크 · 1분 반납, 자동 리마인드, 대리 접수"],
      ["예약 없는 이용 누락", "앱에서 차량 선택 접수, 예상 거리와 차이 나면 확인"],
      ["판독 오류 · OCR 장애", "실차 테스트 3회, 미달 차종은 사람이 입력 · 재시도"],
      ["위치 추적으로 비칠 우려", "1탭 · 좌표 없음, 플래그로 두고 내부 검토 후 켬"],
      ["실물 키를 못 받음", "키 보유자 표시 · 30분 전 안내, 예비 키는 확인 중"],
      ["무료 한도 · 정책 변경", "판독 · 지도 API를 바꿀 수 있는 구조, 사용량 점검"],
    ];
    const rows = [[TH("리스크"), TH("대응")], ...risks.map(([a, b]) => [TD(a, { bold: true, color: C.text2, fontSize: 12.5 }), TD(b, { fontSize: 12.5 })])];
    table(s, rows, { x: 5.55, y: 2.0, w: XR - 5.55, colW: [2.55, XR - 5.55 - 2.55], rowH: [0.42, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7] });
    s.addNotes("보안과 리스크입니다. 운행자와 운전 담당이 개인 휴대폰으로 촬영해 올리는 방식이라 별도 보안성 검토는 생략하기로 했고, 대신 지켜야 할 기본 수칙을 설계에 넣었습니다. 기록과 사진은 Supabase 서울 리전에 두고, 각자 권한 범위의 데이터만 볼 수 있게 합니다. 판독에 쓰는 Gemini 무료 등급은 보낸 내용이 구글의 제품 개선에 쓰일 수 있습니다. 그래서 위치정보는 지우고, 영수증은 카드번호가 가려진 것만 씁니다. 사내물류 거점 도착은 시각만 남기고 좌표는 저장하지 않습니다. API 키는 HTML에 넣지 않고 서버 함수에만 둡니다. 리스크 중 가장 중요한 것은 운행자와 운전 담당의 참여이고, 메일 링크로 들어와 1분 안에 끝나는 흐름과 자동 리마인드로 대응합니다. 판독이 멈추거나 무료 한도를 넘더라도 사진을 보고 직접 입력해 기록과 마감을 이어 갈 수 있습니다.");
  }

  // =====================================================================
  // SECTION 04
  // =====================================================================
  pres.addSection({ title: "04 추진 계획" });
  sectionSlide("04 추진 계획", "SECTION", "04", "추진 계획", "추진 일정  ·  역할 분담 · 이관  ·  기대효과  ·  요청 사항", TOC, 3);

  // 4-1 추진 일정
  {
    const s = newContent("04 추진 계획", "4-1  ROADMAP", "추진 일정 — 만들고, 검증하고, 좋은 기능만 이관", "BPO지원그룹이 먼저 만들어 5대 → 9대로 검증한 뒤, 효과가 확인된 기능만 총무타임 이관을 협의합니다");
    const gx = 3.75, gw = XR - gx, cols = 16, ww = gw / cols;
    const top = 1.94, rh = 0.375, n = 10, y0 = top + 0.68;
    const stages = [[1, 7, "1단계  설계 · 프로토타입", C.accent1], [8, 15, "2단계  파일럿 검증", C.accent2], [16, 16, "3단계", C.accent3]];
    for (const [a, b, t, c] of stages) pill(s, t, gx + (a - 1) * ww + 0.03, top, (b - a + 1) * ww - 0.06, 0.32, { fill: c, fs: b === a ? 10 : 12.5, r: 0.06, name: "stage" });
    for (let k = 0; k < cols; k++) {
      txt(s, k === 15 ? "이후" : `W${k + 1}`, { x: gx + k * ww, y: top + 0.36, w: ww, h: 0.28, fontSize: 11, bold: true, align: "center", valign: "middle" });
      if (k % 2 === 0) card(s, gx + k * ww, y0, ww, rh * n, { fill: C.background2, line: false, r: 0, name: "wk" });
    }
    const phases = [
      ["개발 환경 · 자동 테스트", [[1, 1, "main"]]],
      ["DB · 업무 규칙 38개", [[2, 2, "main"]]],
      ["예약 · 반납 · 사내물류 화면", [[3, 5, "main"]]],
      ["관리 화면 · 마감 · 내보내기", [[5, 6, "main"]]],
      ["알림 · 지도 API · 운영 준비", [[1, 6, "prep", "계정 · 운전 담당 명단 · 1탭 검토"], [7, 7, "main"]]],
      ["판독 테스트", [[2, 6, "test", "1회 · 9대 계기판 촬영"], [7, 7, "test", "2회"], [8, 9, "test", "3회 · 실사용"]]],
      ["1차 파일럿 · 5대", [[8, 9, "pilot", "기흥/화성"]]],
      ["보완 · 누락 초안 · 탑승 안내", [[10, 12, "main"]]],
      ["2차 파일럿 · 9대", [[13, 15, "pilot", "평택 · 동탄 포함"]]],
      ["총무타임 이관 협의", [[16, 16, "nego", "협의"]]],
    ];
    for (let i = 0; i < n; i++) {
      const y = y0 + i * rh;
      const [name, bars] = phases[i];
      const sc = i < 6 ? C.accent1 : i < 9 ? C.accent2 : C.accent3;
      badge(s, i + 1, MX, y + 0.05, 0.28, { fs: 10.5, fill: sc });
      txt(s, name, { x: MX + 0.42, y, w: gx - MX - 0.47, h: rh, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
      for (const [a, b, kind, label] of bars) {
        const bx = gx + (a - 1) * ww + 0.04, bw = (b - a + 1) * ww - 0.08, by = y + 0.06, bh = rh - 0.12;
        if (kind === "main") {
          card(s, bx, by, bw, bh, { fill: C.accent1, line: false, r: 0.05, name: "bar" });
          s.addShape(S.DIAMOND, { x: bx + bw - 0.09, y: by + 0.022, w: 0.2, h: 0.21, fill: { color: C.text2 }, line: { color: C.background1, width: 0.75 }, objectName: nm("gate") });
        } else if (kind === "prep") pill(s, label, bx, by, bw, bh, { fill: C.accent1, transparency: 85, color: C.accent1, fs: 10.5, r: 0.05 });
        else pill(s, label, bx, by, bw, bh, { fill: kind === "pilot" ? C.accent2 : kind === "nego" ? C.accent3 : C.text1, fs: 10.5, r: 0.05 });
      }
    }
    const ly = y0 + n * rh + 0.1;
    s.addShape(S.DIAMOND, { x: MX, y: ly + 0.06, w: 0.2, h: 0.21, fill: { color: C.text2 }, line: { type: "none" }, objectName: nm("legend") });
    txt(s, "완료 조건 통과 후 다음으로", { x: MX + 0.3, y: ly, w: 2.6, h: 0.32, fontSize: 11.5, valign: "middle" });
    txt(s, "※ 1인 개발 + Claude Code 기준 추정 일정", { x: 7.4, y: ly, w: XR - 7.4, h: 0.32, fontSize: 10.5, valign: "middle", align: "right" });
    s.addNotes("추진 일정은 세 단계입니다. 1단계는 저희 BPO지원그룹 담당자가 설계를 마무리하고 프로토타입을 직접 만드는 단계로, 7주차까지입니다. 자동 테스트 환경을 먼저 갖추고, 데이터베이스와 업무 규칙, 예약·반납·사내물류 화면, 관리 화면, 알림 순서로 만듭니다. 판독 테스트는 그동안 9대의 계기판을 찍어 1회차를 하고, 앱이 되면 2회차, 1차 파일럿 때 실제 사진으로 3회차를 합니다. 2단계는 파일럿 검증입니다. 8~9주차에 기흥/화성 5대로 시작해 보완한 뒤, 13~15주차에 평택과 동탄까지 9대로 넓힙니다. 3단계에서 비로소 기업부설연구소와 협의합니다. 파일럿에서 효과가 확인된 기능만 골라 총무타임으로 옮기는 방안을 논의합니다. 일정은 한 사람이 Claude Code로 개발하는 것을 기준으로 한 추정입니다.");
  }

  // 4-2 역할 분담 · 이관
  {
    const s = newContent("04 추진 계획", "4-2  ROLES & MIGRATION", "역할 분담과 총무타임 이관", "BPO지원그룹이 먼저 설계 · 제작 · 검증하고, 기업부설연구소와는 3단계에서 이관을 협의합니다");
    const roles = [
      ["LuFileText", C.accent1, "BPO지원그룹", "1 · 2단계 주관", "설계 마무리 · 프로토타입 제작\n판독 테스트 · 파일럿 운영\n효과 정리 · 이관할 기능 선별"],
      ["LuUserPlus", C.accent4, "관리 담당자", "지정 필요 · 1명", "확인이 필요한 건 처리\n월 마감 · 내보내기\n지정 전에는 BPO지원그룹이 대행"],
      ["LuUsers", C.accent2, "운행자 · 운전 담당", "2단계 참여", "업무차량: 예약 · 반납 (1분)\n사내물류: 시작 · 하루 끝 반납\n사용 의견 전달"],
      ["LuFlaskConical", C.accent3, "기업부설연구소", "3단계 협의", "총무타임 제작 · 관리 부서\n이관 범위 · 방식 · 일정 협의\n이관 후 운영 방안 협의"],
    ];
    const rw = (7.0 - 0.3) / 2, rhh = 2.2;
    for (let i = 0; i < 4; i++) {
      const x = MX + (i % 2) * (rw + 0.3), y = 2.0 + Math.floor(i / 2) * (rhh + 0.25);
      if (i === 0) card(s, x, y, rw, rhh, { fill: C.accent1, transparency: 94, line: { color: C.accent1, width: 1 }, name: "role" });
      else if (i === 1) card(s, x, y, rw, rhh, { fill: C.accent4, transparency: 96, line: { color: C.accent4, width: 1, dashType: "dash" }, name: "role" });
      else card(s, x, y, rw, rhh, { name: "role" });
      await iconSq(s, roles[i][0], x + 0.25, y + 0.25, 0.5, roles[i][1]);
      txt(s, [run(roles[i][2], { bold: true, color: C.text2, fontSize: 15, breakLine: true }), run(roles[i][3], { bold: true, color: roles[i][1], fontSize: 11.5 })], { x: x + 0.88, y: y + 0.2, w: rw - 1.0, h: 0.6, valign: "middle" });
      txt(s, roles[i][4], { x: x + 0.3, y: y + 0.95, w: rw - 0.45, h: 1.1, fontSize: 12.5, paraSpaceAfter: 3 });
    }
    const kx = 7.9, kw = XR - kx;
    card(s, kx, 2.0, kw, 4.65, { fill: C.text2, line: false, name: "package" });
    txt(s, "3단계 협의 때 가져갈 자료", { x: kx + 0.3, y: 2.18, w: kw - 0.6, h: 0.4, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
    const pk = [
      ["1", "파일럿 결과", "기록률 · 문의 건수 · 판독 정답률"],
      ["2", "옮길 만한 기능 목록", "써 보고 효과가 있었던 기능만 추림"],
      ["3", "설계안 · 작업지시서 v0.13", "화면 · 업무 규칙 38개 · 데이터 구조"],
      ["4", "작동하는 프로토타입 · 데이터", "단일 HTML, 표준 양식(CSV)으로 뽑은 기록"],
    ];
    let y = 2.74;
    for (const [n, a, b] of pk) {
      badge(s, n, kx + 0.3, y + 0.04, 0.32, { fs: 11 });
      txt(s, [run(a, { bold: true, color: C.background1, breakLine: true }), run(b, { color: C.background2, fontSize: 11.5 })], { x: kx + 0.8, y, w: kw - 1.0, h: 0.56, fontSize: 13.5 });
      y += 0.64;
    }
    card(s, kx + 0.3, 5.42, kw - 0.6, 1.03, { fill: C.background1, transparency: 90, line: { color: C.background1, transparency: 75, width: 0.75 }, name: "until" });
    txt(s, [
      run("이관 전까지는", { bold: true, color: C.background1, breakLine: true }),
      run("총무타임과 연동하지 않고 따로 운영합니다\n연구소의 추가 작업 없이 먼저 검증합니다", { color: C.background2, fontSize: 11.5 }),
    ], { x: kx + 0.5, y: 5.42, w: kw - 0.95, h: 1.03, fontSize: 13, valign: "middle" });
    s.addNotes("역할 분담입니다. 1단계와 2단계는 저희 BPO지원그룹이 주관합니다. 담당자가 설계를 마무리하고 프로토타입을 만들어 판독 테스트와 파일럿까지 직접 진행합니다. 관리 담당자는 현재 비어 있는 역할이라 한 분을 지정해 주셔야 합니다. 시스템이 대부분을 처리하기 때문에, 확인이 필요한 건과 월 마감만 맡으시면 됩니다. 지정되기 전에는 저희가 대신하겠습니다. 운행자와 운전 담당은 파일럿에 참여해 의견을 주시면 됩니다. 기업부설연구소는 현재 사내 총무 앱인 총무타임을 제작하고 관리하고 있어, 3단계에서 검증된 기능의 이관을 협의합니다. 협의 때는 파일럿 결과, 옮길 만한 기능 목록, 설계 자료, 실제로 작동하는 프로토타입을 가져갑니다. 그 전까지는 총무타임과 연동하지 않고 따로 운영합니다.");
  }

  // 4-3 기대효과·KPI
  {
    const s = newContent("04 추진 계획", "4-3  EXPECTED IMPACT", "기대효과 및 성과지표", "아래 목표는 초안이며, 1차 파일럿 결과를 보고 확정합니다");
    const effects = [
      ["LuFileCheck", C.accent1, "공유에서 운행일지까지", "단톡방 공유 → 9대 운행일지로 정리\n사업부 · 구분 · 운전자까지 기록"],
      ["LuPhoneOff", C.accent2, "관리 부담 최소화", "전담자 없이도 자동으로 취합 · 정리\n빠진 운행 · 주행거리 오류만 확인"],
      ["LuSquareParking", C.accent3, "차량 찾기 · 탑승 안내", "층까지 주차 위치 자동 공유\n사내물류 대기 권장 시각 안내"],
    ];
    let y = 2.0;
    for (const [ic, c, a, b] of effects) {
      card(s, MX, y, 4.85, 1.22, { name: "effect" });
      await iconSq(s, ic, MX + 0.25, y + 0.33, 0.56, c);
      txt(s, [run(a, { bold: true, fontSize: 16, color: C.text2, breakLine: true }), run(b, { fontSize: 12.5 })], { x: MX + 1.05, y: y + 0.12, w: 3.65, h: 0.98, valign: "middle" });
      y += 1.34;
    }
    const k = [
      ["운행일지 기록률 (주 지표)", "기록된 운행 / 실제 운행", "95% 이상"],
      ["사내물류 차량-일 기록률", "운행한 날 중 기록된 날 (백업 포함)", "95% 이상"],
      ["담당자 직접 연락", "알림 2회에도 미접수인 예외만", "월 5건 이하"],
      ["반납 후 24시간 내 접수율", "접수 시각 − 예약 종료 · 하루 끝", "95% 이상"],
      ["자동 기록 비율 (2차)", "자동 기록 / 전체 기록", "70% 이상"],
      ["도착누계 오류", "역전 · 정정 · 누계 공백", "0건"],
      ["판독값 수정률 (2차)", "관리 담당자가 판독값을 고친 비율", "10% 이하"],
      ["예상 거리 적중률", "예상과 실측 차이가 기준 안인 운행", "80% 이상"],
      ["대기 권장 적중률", "대기 권장 이후 도착 (1탭 켠 뒤)", "85% 이상"],
    ];
    const rows = [[TH("지표", { fontSize: 12 }), TH("측정 방법", { fontSize: 12 }), TH("목표(안)", { fontSize: 12 })], ...k.map(([a, b, c], i) => [TD(a, { bold: true, color: i === 0 ? C.accent1 : C.text2, fontSize: 12 }), TD(b, { fontSize: 11.5 }), TD(c, { bold: true, color: C.accent1, fontSize: 12 })])];
    const tx = 5.75, tw = XR - tx;
    table(s, rows, { x: tx, y: 2.0, w: tw, colW: [2.55, tw - 2.55 - 1.35, 1.35], rowH: [0.38, ...Array(9).fill(0.39)], margin: [0.02, 0.12, 0.02, 0.12] });
    await keyMsg(s, "LuChartColumn", C.accent1, "1차 파일럿 2주 동안 기록률 · 연락 건수 · 처리 시간을 측정해 2차 목표와 자동 기록 기준(D22)을 확정합니다");
    s.addNotes("기대효과와 성과지표입니다. 첫째, 단체톡방으로 공유하던 정보가 9대 모두 같은 양식의 운행일지로 정리됩니다. 사업부와 구분, 그날 실제로 운전한 사람까지 남습니다. 둘째, 전담 인원이 없는 상태에서도 취합과 정리가 자동으로 되고, 관리 담당자는 빠진 운행이나 주행거리 오류만 확인하면 됩니다. 셋째, 층까지 주차 위치가 자동으로 공유되고, 사내물류는 언제까지 나와 기다리면 되는지 안내할 수 있습니다. 주 지표는 운행일지 기록률이고 95% 이상을 목표로 잡았습니다. 목표치는 모두 초안이며, 1차 파일럿 결과를 보고 확정하겠습니다. 이 지표는 3단계에서 어떤 기능을 총무타임으로 옮길지 고르는 근거로도 씁니다.");
  }

  // 4-4 결론 및 의사결정 요청 (dark)
  {
    const s = newContent("04 추진 계획", "4-4  CONCLUSION", "결론 및 요청 사항", "이미 공유하고 있는 운행 정보를 시스템이 모으게 하고, 먼저 만들어 검증한 뒤 이관을 협의하겠습니다", true);
    card(s, MX, 2.0, CW, 1.3, { fill: C.background1, transparency: 92, line: false, r: 0.14, name: "quote" });
    txt(s, "“", { x: 0.85, y: 1.98, w: 0.6, h: 0.8, fontSize: 54, bold: true, color: C.accent1 });
    txt(s, "운행자는 사진만, 모으고 챙기는 일은 시스템이, 관리 담당자는 확인이 필요한 건만 —\n작게 만들어 검증하고, 좋은 기능만 총무타임으로", { x: 1.5, y: 2.0, w: 11.0, h: 1.3, fontSize: 18, bold: true, color: C.background1, valign: "middle", paraSpaceAfter: 4 });
    txt(s, "요청 사항", { x: MX, y: 3.55, w: 4, h: 0.34, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
    const items = [
      ["LuHammer", "프로토타입 진행", "BPO지원그룹이 설계 · 제작 ·\n파일럿까지 진행"],
      ["LuUserPlus", "관리 담당자 지정", "확인 · 월 마감을 맡을 1명\n(현재 비어 있는 역할)"],
      ["LuCar", "1차 파일럿 범위", "기흥/화성 5대 · 2주\n시작일 · 운전 담당 배정"],
      ["LuMapPinOff", "탑승 안내 내부 검토", "거점 도착 1탭의 노사 협의 ·\n고지 창구 지정"],
    ];
    const w = (CW - 3 * 0.3) / 4;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + 0.3);
      card(s, x, 3.98, w, 2.05, { fill: C.background1, transparency: 90, line: { color: C.background1, transparency: 80, width: 0.75 }, name: "decision" });
      badge(s, i + 1, x + 0.25, 4.2, 0.44, { fs: 15 });
      await iconImg(s, items[i][0], x + w - 0.62, 4.24, 0.36, WHITE);
      txt(s, items[i][1], { x: x + 0.25, y: 4.82, w: w - 0.4, h: 0.4, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
      txt(s, items[i][2], { x: x + 0.25, y: 5.28, w: w - 0.3, h: 0.65, fontSize: 12, color: C.background2 });
    }
    txt(s, [run("다음 단계   ", { bold: true, color: C.accent1 }), run("프로토타입 제작  →  1차 파일럿 5대  →  2차 파일럿 9대  →  결과 보고  →  총무타임 이관 협의", { color: C.background1 })], { x: MX, y: 6.3, w: CW, h: 0.4, fontSize: 14, valign: "middle" });
    s.addNotes("결론입니다. 지금 단체톡방으로 공유하고 있는 운행 정보를 시스템이 모으게 하고, 운행자는 사진만, 관리 담당자는 확인이 필요한 건만 보게 하는 것이 핵심입니다. 처음부터 크게 만들지 않고 저희가 먼저 작게 만들어 검증한 뒤, 좋은 기능만 총무타임으로 옮기는 방안을 기업부설연구소와 협의하겠습니다. 요청드릴 사항은 네 가지입니다. 첫째, 저희 그룹이 설계부터 프로토타입, 파일럿까지 진행하는 것. 둘째, 현재 비어 있는 관리 담당자 한 분 지정. 셋째, 1차 파일럿을 기흥/화성 5대로 2주 동안 진행하는 것과 시작일, 운전 담당 배정. 넷째, 사내물류 거점 도착 1탭에 대한 노사 협의와 고지 창구 지정입니다. 파일럿이 끝나면 결과를 보고드리고 이관 협의로 넘어가겠습니다.");
  }

  // =====================================================================
  // 부록
  // =====================================================================
  pres.addSection({ title: "부록" });
  sectionSlide("부록", "APPENDIX", "A", "부록 · 상세 설계", "상태 흐름  ·  업무 규칙  ·  운행일지 항목  ·  확인 필요 사항",
    [["A1", "운행 상태 흐름 · 데이터"], ["A2", "업무 규칙 38개 (요약)"], ["A3", "운행일지 항목 · 내보내기"], ["A4", "확인 필요 사항 · 미결정"]], -1);

  // A1
  {
    const s = newContent("부록", "A1  STATE & DATA", "운행 상태 흐름과 데이터 구성", "업무차량은 예약부터, 사내물류는 운행 시작부터 기록 완료까지 상태로 관리하고, 마감은 상태가 아니라 월 단위로 관리합니다");
    const cw = 1.75, gap = (CW - 5 * cw) / 4, ch = 0.8;
    const st = [["예약됨 · 운행 중", "RESERVED · IN_USE"], ["접수 대기", "AWAITING_INPUT"], ["판독 중", "READING"], ["확인 필요", "REVIEW"], ["기록 완료", "RECORDED"]];
    const xs = st.map((_, i) => MX + i * (cw + gap));
    for (let i = 0; i < 5; i++) {
      card(s, xs[i], 2.0, cw, ch, { fill: i === 4 ? C.accent5 : C.text2, line: false, name: "state" });
      txt(s, [run(st[i][0], { bold: true, fontSize: 13.5, color: C.background1, breakLine: true }), run(st[i][1], { fontSize: 9.5, color: C.background2 })], { x: xs[i], y: 2.05, w: cw, h: ch - 0.1, align: "center", valign: "middle" });
      if (i < 4) arrowR(s, xs[i] + cw + 0.06, 2.4, gap - 0.12);
    }
    const lab = ["종료 시각", "반납 접수", "경고 있음", "담당자 확인"];
    for (let i = 0; i < 4; i++) txt(s, lab[i], { x: xs[i] + cw + 0.02, y: 2.06, w: gap - 0.04, h: 0.28, fontSize: 10, align: "center" });
    const by = 3.25;
    const sub = (i, title, code, kind) => {
      if (kind === "warn") card(s, xs[i], by, cw, 0.65, { fill: C.accent4, transparency: 90, line: { color: C.accent4, width: 1 }, r: 0.1, name: "state" });
      else if (kind === "ok") card(s, xs[i], by, cw, 0.65, { fill: C.accent5, transparency: 90, line: { color: C.accent5, width: 1 }, r: 0.1, name: "state" });
      else panel(s, xs[i], by, cw, 0.65, { r: 0.1, name: "state" });
      const col = kind === "warn" ? C.accent4 : kind === "ok" ? C.accent5 : C.text2;
      txt(s, [run(title, { bold: true, color: col, breakLine: true }), run(code, { fontSize: 9.5 })], { x: xs[i], y: by, w: cw, h: 0.65, fontSize: 12.5, align: "center", valign: "middle" });
      arrowD(s, xs[i] + cw / 2, 2.82, 0.4);
    };
    sub(0, "미운행", "CANCELLED");
    sub(1, "메일 알림 1차 · 2차", "상태 아님 · 접수 시 취소");
    sub(2, "자동 기록 (경고 0)", "→ RECORDED (AUTO)", "ok");
    sub(3, "보완 요청", "NEEDS_INFO → 재촬영", "warn");
    sub(4, "월 마감", "month_closes · 수정은 사유");
    txt(s, "예약 없는 이용은 차량을 골라 접수하면 바로 판독 중", { x: xs[0], y: by + 0.7, w: cw + gap + cw, h: 0.28, fontSize: 10, valign: "middle" });

    txt(s, "주요 데이터", { x: MX, y: 4.25, w: 4, h: 0.34, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const ents = [
      ["조직 · 위치", "본부 · 사업장 · 주차장 · 거점"], ["차량", "구분 · 사업부 · 유종 · 키 보유자 · 운행기록부 대상"], ["사용자 · 배정", "역할 · 담당 범위 · 운전 담당(고정/백업)"], ["예약", "시작 · 종료 · 사용목적 · 겹침 방지"], ["운행", "상태 · 누계 · 예상 거리 · 주차 · 기록 방식"], ["기록 시작", "차량별 시작일 · 기준 누계 사진"],
      ["사진 · 판독", "종류 · 공급자 · 결과 · 신뢰도"], ["주유 기록", "일시 · 금액 · 유종 · 승인번호"], ["키 인계", "누가 · 누구에게 · 언제 (예약당 1건)"], ["월 마감 · 내보내기", "마감자 · 파일 · 다시 내보내기"], ["거점 도착 · 통계", "시각만 · 원천 90일 · 회차 통계"], ["알림 · 감사 기록", "발송 · 취소 / 수행자 · 변경 전후"],
    ];
    const eg = 0.18, ew = (CW - 5 * eg) / 6, eh = 0.95;
    for (let i = 0; i < 12; i++) {
      const x = MX + (i % 6) * (ew + eg), y = 4.68 + Math.floor(i / 6) * (eh + 0.12);
      card(s, x, y, ew, eh, { name: "entity" });
      txt(s, [run(ents[i][0], { bold: true, color: C.text2, breakLine: true }), run(ents[i][1], { fontSize: 10.5 })], { x: x + 0.13, y: y + 0.08, w: ew - 0.2, h: eh - 0.14, fontSize: 12.5 });
    }
  }

  // A2
  {
    const s = newContent("부록", "A2  BUSINESS RULES", "업무 규칙 38개 (요약)", "수치 기준(100 km · 30% · 30만원 · 30분 등)은 설정값으로 분리해 파일럿 결과로 조정합니다 · 상세: 작업지시서 §6");
    const cols = [
      [["누계 · 거리", [
        ["BR-01", "도착누계 ≥ 출발누계", "불가"], ["BR-02", "거리 = 도착 − 출발 (km)", ""], ["BR-03", "거리 상한 (시간당 100 · 하루 300)", "확인"], ["BR-04", "예상 거리와 차이 > 20 km · 30%", "확인"], ["BR-05", "불확실한 판독은 채우지 않음", "확인"],
        ["BR-06", "예상 누계 = 출발누계 + 예상 거리", ""], ["BR-07", "직전 주차장 → 경유 → 목적지 → 반납", ""], ["BR-15", "같은 차량은 순서대로 기록", "확인"], ["BR-24", "운행자 수정 → 판독값과 함께 저장", "확인"], ["BR-35", "기록 시작 = 기준 누계 사진", "확인"], ["BR-37", "예상값은 비교용 · 기록은 사진값", "불가"]]],
       ["주차 · 사진", [["BR-08", "주차 = 주차장 층 구역-번호", "확인"], ["BR-16", "촬영시각이 운행 ±12시간 밖", "확인"], ["BR-18", "반납 요건: 체크 4 · 사진 · 층", "불가"]]]],
      [["주유", [
        ["BR-09", "주유일시 → 날짜 / 시 / 분", ""], ["BR-10", "운행 시간 밖 주유", "확인"], ["BR-11", "금액 0원 초과 30만원 이하", "확인"], ["BR-12", "영수증 유종 ≠ 차량 유종", "확인"], ["BR-13", "카드 끝 4자리 불일치", "확인"], ["BR-20", "취소 영수증", "불가"]]],
       ["기록 · 마감", [["BR-14", "운행당 1건 · 승인번호 1회", "차단"], ["BR-17", "경고 0 · 신뢰도 high → 자동 기록", ""], ["BR-19", "사용목적은 옵션 목록 중 선택", ""], ["BR-29", "미해결 0건일 때만 월 마감", "불가"], ["BR-38", "빠진 운행 초안 → 두 사람 확인", "확인"]]]],
      [["예약", [
        ["BR-23", "예약 없는 이용: 시작 · 목적지 필수", ""], ["BR-25", "날짜 · 30분 단위 · 08~20시", "불가"], ["BR-26", "같은 차량 예약 겹침 금지", "차단"], ["BR-27", "예약은 업무차량만", "불가"], ["BR-28", "다른 사람 예약은 시간대만", ""]]],
       ["알림 · 공유", [["BR-21", "리마인드 +30분 · 익일 09시 · 18시", ""], ["BR-22", "위치 공유는 다음 예약자에게만", ""], ["BR-36", "실물 키 보유자 표시 · 30분 전 안내", ""]]],
       ["사내물류 · 위치", [["BR-30", "사내물류 하루 1줄 (차량-일)", ""], ["BR-31", "거점 도착: 플래그 · 시각만", "플래그"], ["BR-32", "대기 권장 = 이른 도착 10% − 3분", ""], ["BR-33", "원천 90일 · 운전자 이름 비공개", ""], ["BR-34", "고정 · 백업 배정, 배정 밖 불가", "불가"]]]],
    ];
    const g = 0.3, w = (CW - 2 * g) / 3, lh = 0.262, hh = 0.32;
    for (let c = 0; c < 3; c++) {
      const x = MX + c * (w + g);
      let y = 2.0;
      for (const [gname, list] of cols[c]) {
        card(s, x, y, w, hh - 0.04, { fill: C.text2, line: false, r: 0.06, name: "group" });
        txt(s, [run(gname, { bold: true, color: C.background1 }), run(`  ${list.length}개`, { color: C.background2, fontSize: 10.5 })], { x: x + 0.14, y, w: w - 0.2, h: hh - 0.04, fontSize: 12, valign: "middle" });
        y += hh;
        for (const [id, t, tag] of list) {
          txt(s, id, { x, y, w: 0.66, h: lh, fontSize: 10.5, bold: true, color: C.accent1, valign: "middle", margin: [0, 0, 0, 0.06] });
          txt(s, t, { x: x + 0.66, y, w: w - 0.66 - 0.6, h: lh, fontSize: 10.5, color: C.text2, valign: "middle", margin: 0 });
          if (tag) {
            const tc = tag === "확인" ? C.accent4 : tag === "플래그" ? C.accent3 : C.accent6;
            pill(s, tag, x + w - 0.56, y + 0.05, 0.54, lh - 0.1, { fill: tc, transparency: 85, color: tc, fs: 9.5, r: 0.04 });
          }
          s.addShape(S.LINE, { x, y: y + lh, w, h: 0, line: { color: C.text1, transparency: 88, width: 0.5 }, objectName: nm("rule-line") });
          y += lh;
        }
        y += 0.06;
      }
    }
    txt(s, [run("위반 시   ", { bold: true, color: C.text2 }), run("불가 · 차단", { bold: true, color: C.accent6 }), run(" = 저장 · 기록 막음   ·   "), run("확인", { bold: true, color: C.accent4 }), run(" = 확인 필요 (담당자)   ·   "), run("표시 없음", { bold: true, color: C.text2 }), run(" = 계산 · 형식 규칙")], { x: MX, y: 6.62, w: CW, h: 0.28, fontSize: 10.5, valign: "middle" });
  }

  // A3
  {
    const s = newContent("부록", "A3  RECORD FIELDS", "운행일지 항목과 값의 출처", "업무차량(운행 건)과 사내물류(차량-일)는 같은 운행일지 양식에 기록하고, 값마다 출처와 검증 규칙이 정해져 있습니다");
    const src = (t, kind) => ({ text: t, options: { fontSize: 10.5, valign: "middle", bold: true, color: kind === "ocr" ? C.accent1 : kind === "auto" ? C.accent3 : kind === "user" ? C.accent5 : C.accent2, fill: kind === "ocr" ? { color: C.accent1, transparency: 92 } : undefined } });
    const D = (t, o = {}) => TD(t, { fontSize: 10.5, ...o });
    const m = [
      ["운행", "사용일자 · 운행 시간", ["예약 시작 · 종료", "user"], ["운행 시작 1탭 ~ 반납", "logi"], "BR-25 · 30"],
      ["운행", "차량 · 사업부 · 구분", ["기준 정보 (기록 시점 값)", "auto"], ["기준 정보 (기록 시점 값)", "auto"], "—"],
      ["운행", "운행자 · 부서", ["예약자 (로그인)", "auto"], ["그날 시작한 사람 · '(백업)'", "logi"], "BR-34"],
      ["운행", "사용목적", ["예약 텍스트 → 옵션 1탭", "user"], ["'물품 운반' 고정", "auto"], "BR-19"],
      ["운행", "목적지 · 경유지", ["예약 때 선택 · 반납 때 확인", "user"], ["그날 방문 거점 자동", "logi"], "BR-07"],
      ["운행", "출발누계", ["직전 기록 도착누계", "auto"], ["전날 반납 도착누계", "auto"], "BR-15 · 35"],
      ["운행", "도착누계 · 거리", ["계기판 사진 판독 (수정 가능)", "ocr"], ["계기판 사진 판독 (수정 가능)", "ocr"], "BR-01~06 · 24 · 37"],
      ["운행", "주차", ["운행자 선택 (층 · 구역 필수)", "user"], ["운전 담당 선택", "logi"], "BR-08 · 18"],
      ["운행", "기록 방식 · 확인자", ["자동 / 담당자 확인", "auto"], ["자동 / 담당자 확인", "auto"], "BR-17"],
      ["주유대장", "주유일 · 시 · 분 · 금액", ["영수증 사진 판독", "ocr"], ["영수증 사진 판독", "ocr"], "BR-09~11 · 20"],
      ["주유대장", "유종 · 리터 · 카드 끝 4자리", ["영수증 사진 판독", "ocr"], ["영수증 사진 판독", "ocr"], "BR-12 · 13 · 14"],
      ["운행기록부", "주행 전 · 후 계기판 · 업무 사용거리", ["운행일지에서 자동 (업무차량 4대)", "auto"], ["대상 아님", "none"], "§9.4"],
    ];
    const rows = [[TH("구분", { fontSize: 11.5 }), TH("항목", { fontSize: 11.5 }), TH("업무차량 (운행 건)", { fontSize: 11.5 }), TH("사내물류 (차량-일)", { fontSize: 11.5 }), TH("검증", { fontSize: 11.5 })],
      ...m.map(([a, b, [c, ck], [d, dk], e]) => [D(a), D(b, { bold: true, color: C.text2 }), src(c, ck), dk === "none" ? D(d) : src(d, dk), D(e)])];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [1.05, 2.75, 3.2, 3.2, 1.933], rowH: [0.36, ...Array(12).fill(0.345)], margin: [0.02, 0.1, 0.02, 0.1] });
    txt(s, [run("값 출처   ", { bold: true, color: C.text2 }), run("사진 판독", { bold: true, color: C.accent1 }), run("   ·   "), run("운행자 입력", { bold: true, color: C.accent5 }), run("   ·   "), run("운전 담당 1탭", { bold: true, color: C.accent2 }), run("   ·   "), run("시스템 자동", { bold: true, color: C.accent3 }), run("      내보내기: 운행일지 · 주유대장 (Excel) · 운행기록부 (업무차량 4대) · 전체 CSV")], { x: MX, y: 6.62, w: CW, h: 0.28, fontSize: 10.5, valign: "middle" });
  }

  // A4
  {
    const s = newContent("부록", "A4  OPEN QUESTIONS", "확인 필요 사항과 미결정 사항", "아래 사항을 확인해 작업지시서에 반영하고, 미결정 사항은 기본 가정으로 시작해 결정 주체가 확정합니다");
    card(s, MX, 2.0, 5.75, 4.62, { name: "checklist" });
    await iconSq(s, "LuListChecks", MX + 0.25, 2.18, 0.46, C.accent1);
    txt(s, "남은 확인 사항", { x: MX + 0.85, y: 2.18, w: 4.6, h: 0.46, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const items = [
      "단체톡방 공유 방식 (대상 차량 · 항목 · 양식)",
      "판독 1회차 촬영자 · 일정 · 차량 세울 시간",
      "예비 키 유무 · 키 분실 때 처리 절차",
      "거점 도착 1탭 노사 협의 · 고지 창구 (내부 검토)",
      "사내물류 거점 목록 · 운행 순서 · 탑승 위치",
      "주차장별 주소 · 층 구성 · 기둥 표기",
      "예약 가능 기간 · 1박 · 주말 예약 허용 여부",
      "정식 운전 담당 명단 · 외부 메일 수신 여부 · 발신 주소",
    ];
    let y = 2.8;
    for (const t of items) {
      s.addShape(S.ROUNDED_RECTANGLE, { x: MX + 0.3, y: y + 0.07, w: 0.22, h: 0.22, rectRadius: 0.04, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.25 }, objectName: nm("checkbox") });
      txt(s, t, { x: MX + 0.7, y, w: 4.9, h: 0.36, fontSize: 12.5, color: C.text2, valign: "middle" });
      y += 0.39;
    }
    s.addShape(S.LINE, { x: MX + 0.3, y: 5.98, w: 5.15, h: 0, line: { color: C.text1, transparency: 80, width: 0.75, dashType: "dash" }, objectName: nm("divider") });
    txt(s, [run("확인 완료 (12-22)  ", { bold: true, color: C.accent5 }), run("검토 1명 · 업무차량 출퇴근 사용 불가 · 주차장 이름 16곳 · 실물 키는 직접 인계, 다음 예약이 없으면 마지막 이용자 보관")], { x: MX + 0.3, y: 6.02, w: 5.2, h: 0.54, fontSize: 10.5, valign: "middle" });
    const d = [
      ["관리 담당자 (D29)", "지정 전 BPO지원그룹이 대행", "현업"],
      ["총무타임 이관 (D30)", "파일럿에서 검증된 기능만", "BPO · 연구소"],
      ["화면 호스팅 위치 (D31)", "정적 웹 호스팅 (무료)", "BPO지원그룹"],
      ["자동 기록 기준 (D22)", "첫 2주 전수 확인 → 결과로 켬", "BPO지원그룹"],
      ["위치 정보 단계 (D24)", "1탭 · 플래그 끔 → 내부 검토 후", "현업 · 노사 · 법무"],
      ["사진 보관 기간 (D10)", "90일 · 영수증은 별도", "현업 · 재무"],
      ["다른 사업부 예약 (D21)", "허용 (정책값으로 막을 수 있게)", "현업"],
      ["목적지 입력 (D32)", "예약 때 선택 · 반납 때 필수", "현업"],
      ["예비 키 · 분실 (D28)", "예비 키 없는 것으로 보고 설계", "현업"],
    ];
    const tx = 6.65, tw = XR - tx;
    const rows = [[TH("미결정 사항", { fontSize: 11.5 }), TH("기본 가정", { fontSize: 11.5 }), TH("결정 주체", { fontSize: 11.5 })], ...d.map(([a, b, c]) => [TD(a, { bold: true, color: C.text2, fontSize: 11 }), TD(b, { fontSize: 11 }), TD(c, { color: C.accent1, bold: true, fontSize: 10.5 })])];
    table(s, rows, { x: tx, y: 2.0, w: tw, colW: [1.85, tw - 1.85 - 1.55, 1.55], rowH: [0.36, ...Array(9).fill(0.37)], margin: [0.02, 0.1, 0.03, 0.1] });
    card(s, tx, 5.79, tw, 0.83, { fill: C.accent5, transparency: 92, line: { color: C.accent5, width: 1 }, name: "resolved" });
    txt(s, [run("해결   ", { bold: true, color: C.accent5 }), run("D4 Gemini 무료 등급  ·  D5 보안성 검토 생략  ·  D8 n8n 미사용  ·  D19 확인 · 마감 1명  ·  D26 그룹웨어 연동 없음  ·  D27 운행기록부 4대", { color: C.text2 })], { x: tx + 0.2, y: 5.79, w: tw - 0.35, h: 0.83, fontSize: 11, valign: "middle" });
  }

  // 마지막 장
  {
    const s = pres.addSlide({ masterName: "END", sectionTitle: "부록" });
    s.addText("End of Document.", { placeholder: "title" });
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  await koreanLang(OUT);
  console.log("wrote", OUT);
}

// 텍스트 언어를 ko-KR로 (맞춤법 검사 언어). 글꼴은 템플릿과 같이 테마(Pretendard + Hang=맑은 고딕)를 그대로 사용
async function koreanLang(file) {
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  for (const name of Object.keys(zip.files)) {
    if (!/^ppt\/(slides|slideLayouts|slideMasters|notesSlides)\/[^/]+\.xml$/.test(name)) continue;
    let x = await zip.file(name).async("string");
    x = x.replace(/lang="en-US"/g, 'lang="ko-KR"');
    zip.file(name, x);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

build().catch((e) => { console.error(e); process.exit(1); });
