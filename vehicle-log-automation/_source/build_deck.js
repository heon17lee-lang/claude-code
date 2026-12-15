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
pres.subject = "모바일 웹앱·경로 예측·사진 OCR 기반 차량 일지 자동화 설계 및 추진 계획";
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
    s.addText("출발 때 목적지, 반납 때 사진 3장으로\n차량 일지를 휴대폰에서 끝내는\n모바일 웹앱 설계안 및 추진 계획", { placeholder: "body" });
    pill(s, "Claude Code 작업지시서 별첨  ·  의사결정 요청 포함", 0.75, 4.82, 4.3, 0.38, { fill: C.text2, line: { color: C.background1, transparency: 60, width: 0.75 }, fs: 12 });
    txt(s, "BPO지원그룹", { x: 0.75, y: 6.05, w: 4, h: 0.36, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
    txt(s, "2026.12", { x: 0.75, y: 6.42, w: 4, h: 0.32, fontSize: 13, color: C.background2, valign: "middle" });

    // 우측 계단식 카드: 단계를 거칠수록 사람이 할 일이 줄어드는 구조
    const steps = [
      ["LuRoute", C.accent1, "경로 예측", "목적지 → 예상 도착누계"],
      ["LuScanLine", C.accent2, "사진 OCR", "계기판 · 기둥 · 영수증"],
      ["LuShieldCheck", C.accent3, "자동 검증", "업무 규칙 20개 적용"],
      ["LuUserCheck", C.accent4, "사용자 확인", "최종 확인 · 제출"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = 8.8 + i * 0.25, y = 1.8 + i * 1.02, w = 3.9 - i * 0.5;
      card(s, x, y, w, 0.82, { fill: C.background1, transparency: 90, line: { color: C.background1, transparency: 78, width: 0.75 }, r: 0.14, name: "cover-card" });
      await iconSq(s, steps[i][0], x + 0.17, y + 0.16, 0.5, steps[i][1]);
      txt(s, steps[i][2], { x: x + 0.82, y: y + 0.11, w: w - 0.9, h: 0.32, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
      txt(s, steps[i][3], { x: x + 0.82, y: y + 0.43, w: w - 0.9, h: 0.28, fontSize: 11, color: C.background2, valign: "middle" });
    }
    txt(s, "값은 시스템이 채우고, 확정은 사람이 하는 구조", { x: 8.55, y: 5.92, w: 4.4, h: 0.3, fontSize: 11, color: C.background2, align: "center", valign: "middle" });
    s.addNotes("업무차량 운행일지 자동화 설계안을 보고드립니다. 핵심은 운전자가 휴대폰으로 출발 때 목적지만 입력하고, 반납 때 계기판·주차 기둥·주유 영수증 사진을 찍으면 일지가 채워지는 구조입니다. 값은 경로 예측과 OCR, 검증 규칙이 채우고, 확정은 사람이 합니다. 오늘은 설계안과 추진 계획, 그리고 결정이 필요한 사항을 말씀드리겠습니다.");
  }

  // =====================================================================
  // 요약
  // =====================================================================
  {
    const s = newContent("표지 · 요약", "EXECUTIVE SUMMARY", "요약", "출발 때 목적지, 반납 때 사진 3장 — 차량 일지를 휴대폰 하나로 끝내도록 설계했습니다");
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
    const stats = [["11개", "일지·주유대장 수기 입력", C.text2], ["연쇄 오류", "다음 사용자까지 전파", C.accent4], ["누락·모호", "주차 위치는 자유 텍스트", C.text2], ["사후 작성", "복귀 후 몰아서 입력", C.text2]];
    stats.forEach(([a, b, c], i) => {
      const x = 3.5 + i * 2.235;
      txt(s, a, { x, y: 2.08, w: 2.15, h: 0.46, fontSize: 24, bold: true, color: c, valign: "middle" });
      txt(s, b, { x, y: 2.54, w: 2.15, h: 0.28, fontSize: 12, valign: "middle" });
    });
    // 2) 설계
    panel(s, MX, 3.05, CW, 0.95, { name: "summary-row" });
    await rowLabel(3.05, 0.95, "LuCpu", "설계", "TO-BE");
    const flow = [["LuRoute", C.accent1, "경로 예측", "도착누계 미리 계산"], ["LuScanLine", C.accent2, "사진 OCR", "사진 3장 판독"], ["LuShieldCheck", C.accent3, "자동 검증", "업무 규칙 20개"], ["LuUserCheck", C.accent4, "사람", "최종 확인 · 제출"]];
    for (let i = 0; i < 4; i++) {
      const x = 3.5 + i * 2.325;
      await iconDot(s, flow[i][0], x, 3.29, 0.46, flow[i][1]);
      txt(s, flow[i][2], { x: x + 0.6, y: 3.22, w: 1.5, h: 0.3, fontSize: 15, bold: true, color: flow[i][1], valign: "middle" });
      txt(s, flow[i][3], { x: x + 0.6, y: 3.54, w: 1.55, h: 0.28, fontSize: 12, valign: "middle" });
      if (i < 3) await chevronIcon(s, x + 2.04, 3.4, 0.24);
    }
    // 3) 모바일 웹앱
    panel(s, MX, 4.12, CW, 1.0, { name: "summary-row" });
    await rowLabel(4.12, 1.0, "LuSmartphone", "모바일 웹앱", "출발 · 반납 2회 사용");
    txt(s, "운전자는 출발과 반납 때 두 번만 휴대폰을 열고, 그룹웨어 등록까지 앱에서 끝냅니다", { x: 3.5, y: 4.22, w: 9.0, h: 0.32, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const chips = ["목적지 입력 · 경로 예측", "계기판 · 기둥 · 영수증 촬영", "판독 · 검증 자동 처리", "확인 · 제출"];
    const cws = [2.15, 2.35, 2.05, 1.35];
    let cx = 3.5;
    for (let i = 0; i < 4; i++) {
      if (i === 0) pill(s, chips[i], cx, 4.66, cws[i], 0.32, { fill: C.background1, color: C.text2, line: { color: C.text1, transparency: 78, width: 0.75 } });
      else pill(s, chips[i], cx, 4.66, cws[i], 0.32, { fill: C.accent1, transparency: 88, color: C.accent1 });
      if (i < 3) await iconImg(s, "LuChevronRight", cx + cws[i] + 0.06, 4.72, 0.2, HEX.dk1);
      cx += cws[i] + 0.32;
    }
    // 4) 추진 방향 (강조)
    card(s, MX, 5.24, CW, 1.15, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, r: 0.14, name: "summary-row" });
    await rowLabel(5.24, 1.15, "LuFlag", "추진 방향", "의사결정 요청 포함", true);
    const nx = [["추진 승인·부서 지정", "설계안·작업지시서 인계", "하네스부터 단계별 구축"], ["그룹웨어 연동 협의", "A안(공식 API) 우선 확인", "불가 시 B안, C안 상시"], ["보안 검토·파일럿", "외부 API 보안성 검토", "차량 1~2대 · 2~4주"]];
    for (let i = 0; i < 3; i++) {
      const x = 3.5 + i * 3.1;
      card(s, x, 5.34, 2.74, 0.95, { line: false, r: 0.1, name: "next-step" });
      badge(s, i + 1, x + 0.18, 5.44, 0.32);
      txt(s, nx[i][0], { x: x + 0.6, y: 5.44, w: 2.1, h: 0.32, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, nx[i][1] + "\n" + nx[i][2], { x: x + 0.6, y: 5.79, w: 2.1, h: 0.46, fontSize: 12 });
      if (i < 2) await stepArrow(s, x + 2.77, 5.67, 0.3);
    }
    txt(s, "※ 수기 입력 11개 = 예약정보 선택 · 사용목적 · 목적지 · 경유지 · 도착누계 · 주차 · 주유 날짜/시/분 · 주유금액 · 사진첨부\n※ 운영비(가정: 차량 10대 × 일 2회 × 월 22일): 지도·경로 API는 무료 이용량 범위, OCR은 월 약 $26 (장당 약 $0.02 추정)", { x: MX, y: 6.46, w: CW, h: 0.4, fontSize: 10, valign: "middle" });
    s.addNotes("요약입니다. 현재는 운행이 끝난 뒤 사무실에서 도착누계, 주차 위치, 주유 내역을 수기로 옮겨 적고 있어 오기재가 다음 사용자에게 연쇄됩니다. 모바일 웹앱으로 출발 시 목적지만 입력하면 도착누계를 미리 예측하고, 반납 시 사진 3장을 OCR로 판독해 값을 채웁니다. 검증 규칙을 거친 뒤 최종 확인은 사람이 합니다. 사용자가 직접 입력하는 항목은 11개에서 3개로 줄고, 운영비는 지도 API 무료 범위와 OCR 월 4만원 이내로 예상합니다. 추진 방향과 결정 요청 사항은 마지막 장에서 다시 말씀드리겠습니다.");
  }

  // =====================================================================
  // 목차
  // =====================================================================
  {
    const s = newContent("표지 · 요약", "CONTENTS", "목차", "현황 분석부터 To-Be 설계, 구현 방안, 추진 계획과 의사결정 요청까지 정리했습니다");
    const cols = [
      ["LuClipboardList", "01", "현황 분석 (AS-IS)", [["1-1 현행 업무 프로세스"], ["1-2 입력 항목 분석"]]],
      ["LuWandSparkles", "02", "To-Be 설계", [["2-1 사용자 여정"], ["2-2 화면 설계(안)"], ["2-3 예상 주행거리", 1], ["2-4 계기판 OCR", 1], ["2-5 주차 위치 인식", 1], ["2-6 주유 영수증 OCR", 1]]],
      ["LuBlocks", "03", "구현 방안", [["3-1 시스템 구성"], ["3-2 그룹웨어 연동 방안", 1], ["3-3 외부 서비스 · 비용"], ["3-4 보안 · 리스크"]]],
      ["LuFlag", "04", "추진 계획", [["4-1 추진 일정"], ["4-2 역할 분담 · 인계"], ["4-3 기대효과 · 성과지표"], ["4-4 결론 및 결정 요청", 1]]],
    ];
    const w = 2.84, gap = (CW - 4 * w) / 3;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + gap);
      const [ic, no, head, items] = cols[i];
      card(s, x, 2.0, w, 4.6, { name: "toc-card" });
      await iconSq(s, ic, x + 0.25, 2.25, 0.52, C.accent1);
      txt(s, no, { x: x + w - 1.1, y: 2.25, w: 0.85, h: 0.52, fontSize: 24, bold: true, color: C.accent1, transparency: 30, align: "right", valign: "middle" });
      txt(s, head, { x: x + 0.25, y: 2.95, w: w - 0.45, h: 0.4, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
      txt(s, items.map(([t, hl], k) => run(t, { bold: !!hl, color: hl ? C.accent1 : C.text1, breakLine: k < items.length - 1 })), { x: x + 0.25, y: 3.6, w: w - 0.4, h: 2.85, fontSize: 14, paraSpaceAfter: 6 });
    }
    txt(s, "파란색 항목은 이번 보고에서 중점 논의할 내용입니다  ·  부록 A1~A4: 상태 흐름 · 업무 규칙 20개 · 필드 매핑 · 인계 준비", { x: MX, y: 6.68, w: CW, h: 0.26, fontSize: 10, valign: "middle" });
  }

  // =====================================================================
  // SECTION 01
  // =====================================================================
  pres.addSection({ title: "01 현황 분석" });
  sectionSlide("01 현황 분석", "SECTION", "01", "현황 분석 (AS-IS)", "현행 업무 프로세스  ·  입력 항목 분석", TOC, 0);

  // 1-1 현행 프로세스
  {
    const s = newContent("01 현황 분석", "1-1  CURRENT PROCESS", "현행 업무 프로세스", "차량 일지는 운행이 끝난 뒤 사무실에서 수기로 몰아서 작성하고 있습니다");
    const steps = [
      ["차량 예약", "그룹웨어 예약 메뉴\n날짜 · 시간 드롭다운\n08~20시, 30분 단위"],
      ["운행", "누적거리 · 주차 위치를\n기억이나 메모에 의존"],
      ["차량 일지 등록", "예약정보로 일부 자동\n목적지 · 도착누계 · 주차\n등은 직접 수기 입력"],
      ["주유대장 · 사진", "일시 드롭다운 3개와\n금액을 영수증 보며 입력\n사진 추가 후 저장"],
    ];
    const w = (CW - 3 * 0.3) / 4;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + 0.3);
      card(s, x, 2.0, w, 1.8, { name: "step" });
      badge(s, i + 1, x + 0.25, 2.22, 0.36);
      txt(s, steps[i][0], { x: x + 0.75, y: 2.2, w: w - 0.95, h: 0.4, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
      txt(s, steps[i][1], { x: x + 0.25, y: 2.8, w: w - 0.4, h: 0.9, fontSize: 13 });
      if (i < 3) await stepArrow(s, x + w, 2.75, 0.3);
    }
    txt(s, "현행의 문제점", { x: MX, y: 3.98, w: 4, h: 0.32, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const pains = [
      ["LuLink", "누계 연쇄 오류", "도착누계 오기가 다음\n사용자 출발누계로 이어짐"],
      ["LuSquareParking", "주차 위치 누락", "자유 텍스트라 생략·모호\n다음 이용자가 차를 찾음"],
      ["LuFuel", "주유 입력 번거로움", "드롭다운 3개와 금액을\n영수증을 보며 직접 입력"],
      ["LuClock", "작성 지연 · 미제출", "복귀 후 몰아서 작성\n출발누계 공백 · 사진 생략"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + 0.3);
      card(s, x, 4.4, w, 1.5, { name: "pain" });
      await iconSq(s, pains[i][0], x + 0.22, 4.6, 0.46, C.accent4);
      txt(s, pains[i][1], { x: x + 0.82, y: 4.6, w: w - 0.95, h: 0.46, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
      txt(s, pains[i][2], { x: x + 0.22, y: 5.2, w: w - 0.35, h: 0.62, fontSize: 12.5 });
    }
    await keyMsg(s, "LuLightbulb", C.accent4, "일지 작성의 대부분은 '판단'이 아니라, 계기판 · 기둥 · 영수증을 보고 '옮겨 적는' 일입니다");
    s.addNotes("현행 프로세스입니다. 그룹웨어에서 예약하고, 운행한 뒤, 차량 일지와 주유대장을 등록합니다. 예약정보를 선택하면 운전자·부서·일시·출발누계는 자동으로 들어가지만, 사용목적·목적지·경유지·도착누계·주차·주유 내역은 모두 수기입니다. 특히 출발누계는 직전 사용자의 도착누계를 그대로 가져오기 때문에 한 번 잘못 적으면 연쇄적으로 틀어집니다. 결국 일지 작성의 대부분은 판단이 아니라 옮겨 적는 일이라는 점에서 자동화 여지가 큽니다.");
  }

  // 1-2 입력 항목 분석
  {
    const s = newContent("01 현황 분석", "1-2  INPUT ANALYSIS", "입력 항목 분석", "수기 입력 11개 중 8개를 앱이 자동으로 채우고, 사용자에게는 3개만 남깁니다");
    const w = (CW - 2 * 0.3) / 3;
    const cols = [
      { ic: "LuServer", c: C.text2, head: "그룹웨어 자동", num: "7개", items: [["운전자 · 부서", "예약자 정보"], ["출발일시 · 도착일시", "예약 시간 기준"], ["출발누계", "직전 일지의 도착누계"], ["거리", "도착누계 − 출발누계"], ["지불방법", "기본값 '법인카드'"]] },
      { ic: "LuWandSparkles", c: C.accent1, head: "앱 자동 입력", num: "8개", hl: true, items: [["예약정보", "오늘 내 예약 자동 매칭"], ["도착누계", "경로 예측 → 계기판 OCR"], ["주차", "고정 주차장명 + 기둥 OCR"], ["주유일시 (날짜 · 시 · 분)", "영수증 OCR 일시 분해"], ["주유금액", "영수증 OCR 결제 총액"], ["사진첨부", "촬영 사진 자동 첨부"]] },
      { ic: "LuUserPen", c: C.accent5, head: "사용자 입력", num: "3개", items: [["사용목적", "최근 선택값을 기본으로"], ["목적지", "장소 검색 1회"], ["경유지", "있을 때만 장소 검색"]] },
    ];
    for (let i = 0; i < 3; i++) {
      const c = cols[i];
      const x = MX + i * (w + 0.3);
      if (c.hl) card(s, x, 2.0, w, 3.92, { fill: C.accent1, transparency: 94, line: { color: C.accent1, width: 1 }, name: "col" });
      else card(s, x, 2.0, w, 3.92, { name: "col" });
      await iconSq(s, c.ic, x + 0.25, 2.22, 0.5, c.c);
      txt(s, c.head, { x: x + 0.9, y: 2.22, w: w - 2.0, h: 0.5, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
      txt(s, c.num, { x: x + w - 1.15, y: 2.17, w: 0.9, h: 0.6, fontSize: 28, bold: true, color: c.c, align: "right", valign: "middle" });
      let y = 3.0;
      for (const [k, v] of c.items) {
        txt(s, [run(k, { bold: true, color: C.text2, fontSize: 13.5, breakLine: true }), run(v, { fontSize: 11.5 })], { x: x + 0.3, y, w: w - 0.5, h: 0.46 });
        y += 0.47;
      }
    }
    await keyMsg(s, "LuInfo", C.accent1, "앱 자동 8개 = 예약정보 · 도착누계 · 주차 · 주유일시(날짜·시·분 3개) · 주유금액 · 사진첨부");
    s.addNotes("일지 화면의 입력 항목을 분석했습니다. 그룹웨어가 이미 자동 입력하는 항목이 7개, 사람이 수기로 입력하는 동작이 11개입니다. 이 중 예약정보 선택, 도착누계, 주차, 주유일시 날짜·시·분, 주유금액, 사진첨부 8개를 앱이 자동으로 채웁니다. 사용자에게는 사용목적·목적지·경유지 3개만 남고, 그마저 선택과 검색으로 간소화됩니다.");
  }

  // =====================================================================
  // SECTION 02
  // =====================================================================
  pres.addSection({ title: "02 To-Be 설계" });
  sectionSlide("02 To-Be 설계", "SECTION", "02", "To-Be 설계", "사용자 여정  ·  화면 설계  ·  핵심 기능 4종", TOC, 1);

  // 2-1 사용자 여정
  {
    const s = newContent("02 To-Be 설계", "2-1  USER JOURNEY", "사용자 여정 (To-Be)", "운전자는 출발과 반납 때 두 번만 휴대폰을 열면 됩니다");
    const lx = 1.95, gap = 0.25, sw = (XR - lx - 3 * gap) / 4;
    const stages = [
      ["출발 체크인", "LuMapPin", "사용목적 선택\n목적지 검색", "LuRoute", "경로 API로 왕복 거리 산출\n예상 도착누계 미리 입력"],
      ["운행 중", "LuFuel", "주유했다면\n영수증 촬영 (선택)", "LuScanLine", "영수증 OCR\n주유대장 값 준비"],
      ["반납 촬영", "LuCamera", "계기판 · 주차 기둥\n사진 촬영", "LuScanLine", "도착누계 · 주차 위치 판독\n검증 규칙 자동 적용"],
      ["확인 · 제출", "LuMousePointerClick", "값 확인 후\n[제출] 한 번", "LuClipboardCheck", "일지 · 주유대장 등록\n사진 자동 첨부"],
    ];
    pill(s, "운전자", MX, 2.65, 1.15, 1.5, { fill: C.text2, fs: 15, r: 0.12 });
    pill(s, "시스템", MX, 4.3, 1.15, 1.6, { fill: C.accent1, fs: 15, r: 0.12 });
    for (let i = 0; i < 4; i++) {
      const x = lx + i * (sw + gap);
      const [name, ic1, t1, ic2, t2] = stages[i];
      panel(s, x, 2.0, sw, 0.5, { r: 0.1, name: "stage" });
      badge(s, i + 1, x + 0.15, 2.09, 0.32);
      txt(s, name, { x: x + 0.6, y: 2.0, w: sw - 0.7, h: 0.5, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
      card(s, x, 2.65, sw, 1.5, { name: "lane-user" });
      await iconSq(s, ic1, x + 0.2, 2.82, 0.44, C.text2);
      txt(s, t1, { x: x + 0.2, y: 3.38, w: sw - 0.3, h: 0.7, fontSize: 14, bold: true, color: C.text2 });
      card(s, x, 4.3, sw, 1.6, { fill: C.accent1, transparency: 93, line: false, name: "lane-sys" });
      await iconSq(s, ic2, x + 0.2, 4.47, 0.44, C.accent1);
      txt(s, t2, { x: x + 0.2, y: 5.03, w: sw - 0.25, h: 0.8, fontSize: 13 });
      if (i < 3) {
        await iconImg(s, "LuChevronRight", x + sw + 0.025, 2.13, 0.2, HEX.dk1);
      }
    }
    await keyMsg(s, "LuUserCheck", C.accent4, "자동값은 모두 '제안값'입니다 — 사용자가 확인해야 제출되고, 실패해도 직접 입력으로 끝낼 수 있습니다");
    s.addNotes("바뀐 업무 흐름입니다. 운전자는 출발할 때 사용목적과 목적지를 입력하고, 반납할 때 사진을 찍고 확인 버튼을 누르는 것이 전부입니다. 그 사이 시스템은 경로 API로 예상 거리를 계산하고, 사진을 OCR로 판독하고, 검증 규칙을 적용한 뒤 그룹웨어에 등록합니다. 자동으로 채운 값은 모두 제안값이고, 사람이 확인해야만 제출되도록 설계했습니다. OCR이 실패하거나 통신이 안 되어도 직접 입력으로 업무를 끝낼 수 있습니다.");
  }

  // 2-2 화면 설계(안)
  {
    const s = newContent("02 To-Be 설계", "2-2  SCREEN DESIGN", "화면 설계(안)", "출발 체크인부터 제출까지 4개 화면, 한 손으로 끝나도록 설계했습니다");
    const pw = 2.55, ph = 4.4, py = 1.95;
    const gap = (CW - 4 * pw) / 3;
    const phones = [0, 1, 2, 3].map((i) => MX + i * (pw + gap));
    const caps = ["출발 체크인", "운행 중", "반납 촬영", "확인 · 제출"];

    function frame(x, title) {
      card(s, x, py, pw, ph, { fill: C.text2, line: false, r: 0.28, name: "phone-frame" });
      card(s, x + 0.1, py + 0.3, pw - 0.2, ph - 0.55, { fill: C.background1, line: false, r: 0.1, name: "phone-screen" });
      card(s, x + pw / 2 - 0.35, py + 0.1, 0.7, 0.1, { fill: C.text1, line: false, r: 0.05, name: "phone-notch" });
      txt(s, title, { x: x + 0.25, y: py + 0.42, w: pw - 0.5, h: 0.32, fontSize: 13, bold: true, color: C.text2 });
    }
    const ix = (x) => x + 0.22, iw = pw - 0.44;
    function field(x, y, label, value, o = {}) {
      txt(s, label, { x: ix(x), y, w: iw, h: 0.2, fontSize: 10 });
      card(s, ix(x), y + 0.22, iw, 0.36, { fill: o.fill || C.background2, transparency: o.transparency, line: false, r: 0.05, name: "field" });
      txt(s, value, { x: ix(x) + 0.1, y: y + 0.22, w: iw - 0.2, h: 0.36, fontSize: 11, bold: !!o.bold, valign: "middle", color: o.color || C.text2 });
    }
    function button(x, y, label, primary = true) {
      if (primary) pill(s, label, ix(x), y, iw, 0.42, { fill: C.accent1, fs: 12, r: 0.08 });
      else pill(s, label, ix(x), y, iw, 0.42, { fill: C.background1, color: C.accent1, fs: 12, r: 0.08, line: { color: C.accent1, width: 1 } });
    }

    // ① 체크인
    let x = phones[0];
    frame(x, "운행 시작");
    pill(s, "12가3456 · 오늘 09:00–13:30", ix(x), py + 0.82, iw, 0.3, { fill: C.background2, color: C.text2, fs: 10, bold: false, r: 0.06 });
    field(x, py + 1.2, "사용목적", "업무협의   ▾");
    field(x, py + 1.85, "목적지", "OO시청");
    txt(s, "+ 경유지 추가", { x: ix(x), y: py + 2.5, w: 1.1, h: 0.25, fontSize: 10, color: C.accent1, bold: true });
    txt(s, "왕복 ON", { x: ix(x) + iw - 1.0, y: py + 2.5, w: 1.0, h: 0.25, fontSize: 10, color: C.accent1, bold: true, align: "right" });
    card(s, ix(x), py + 2.82, iw, 0.72, { fill: C.accent1, transparency: 90, line: false, r: 0.06, name: "estimate" });
    txt(s, [run("예상 거리 48 km", { fontSize: 10, breakLine: true }), run("도착누계 12,388 km", { fontSize: 12, bold: true, color: C.accent1 })], { x: ix(x) + 0.1, y: py + 2.9, w: iw - 0.2, h: 0.58 });
    button(x, py + 3.68, "운행 시작");

    // ② 운행 중
    x = phones[1];
    frame(x, "운행 중");
    field(x, py + 0.82, "출발누계 (그룹웨어)", "12,340 km", { bold: true });
    field(x, py + 1.47, "예상 도착누계", "12,388 km", { bold: true, fill: C.accent1, transparency: 90, color: C.accent1 });
    field(x, py + 2.12, "목적지", "OO시청             수정");
    button(x, py + 2.95, "주유 영수증 등록", false);
    button(x, py + 3.68, "반납하기");

    // ③ 반납 촬영
    x = phones[2];
    frame(x, "반납 촬영");
    const shots = [["LuGauge", "계기판 (필수)", "촬영 완료", true], ["LuSquareParking", "주차 기둥 (필수)", "촬영 완료", true], ["LuReceipt", "주유 영수증 (선택)", "촬영하기", false]];
    let yy = py + 0.82;
    for (const [ic, lab, st, done] of shots) {
      card(s, ix(x), yy, iw, 0.62, { fill: C.background2, line: false, r: 0.06, name: "shot" });
      await iconImg(s, ic, ix(x) + 0.1, yy + 0.15, 0.32, HEX.dk2);
      txt(s, [run(lab, { bold: true, fontSize: 11, color: C.text2, breakLine: true }), run(st, { fontSize: 10, bold: done, color: done ? C.accent5 : C.text1 })], { x: ix(x) + 0.52, y: yy + 0.08, w: iw - 0.6, h: 0.5 });
      yy += 0.72;
    }
    txt(s, "기둥 번호가 화면 가운데 오도록 촬영하세요", { x: ix(x), y: py + 3.0, w: iw, h: 0.5, fontSize: 10 });
    button(x, py + 3.68, "판독하기");

    // ④ 확인·제출
    x = phones[3];
    frame(x, "확인 후 제출");
    const rowsR = [["도착누계", "12,391 km", "OCR"], ["거리", "51 km", "자동"], ["주차", "OO주차장 B2 A-04", "OCR"], ["주유", "12-15 11:42 · 72,000원", "OCR"]];
    yy = py + 0.8;
    for (const [lab, val, src] of rowsR) {
      txt(s, lab, { x: ix(x), y: yy, w: 1.0, h: 0.2, fontSize: 10 });
      pill(s, src, ix(x) + iw - 0.5, yy, 0.5, 0.22, src === "OCR" ? { fill: C.accent1, fs: 9.5 } : { fill: C.background2, color: C.text1, fs: 9.5 });
      txt(s, val, { x: ix(x), y: yy + 0.23, w: iw, h: 0.26, fontSize: 11, bold: true, color: C.text2 });
      yy += 0.55;
    }
    pill(s, "예측 대비 +3 km · 정상 범위", ix(x), py + 3.06, iw, 0.32, { fill: C.accent5, transparency: 88, color: C.accent5, fs: 10, r: 0.06 });
    button(x, py + 3.68, "그룹웨어에 제출");

    for (let i = 0; i < 4; i++) {
      badge(s, i + 1, phones[i] + pw / 2 - 0.85, 6.48, 0.3, { fs: 11 });
      txt(s, caps[i], { x: phones[i] + pw / 2 - 0.47, y: 6.46, w: 1.6, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    }
    s.addNotes("화면은 네 단계입니다. 첫째 출발 체크인에서 사용목적과 목적지를 입력하면 예상 거리와 예상 도착누계가 바로 보입니다. 둘째 운행 중 화면에서는 주유 영수증을 등록할 수 있습니다. 셋째 반납 시 계기판과 주차 기둥을 촬영합니다. 넷째 판독 결과를 출처 표시와 함께 확인하고 제출합니다. 실제 디자인은 개발 부서에서 확정합니다.");
  }

  // 2-3 예상 주행거리
  {
    const s = newContent("02 To-Be 설계", "2-3  ROUTE ESTIMATION", "핵심 기능 ① 예상 주행거리", "목적지만 입력하면 경로 API로 거리를 계산해 도착누계를 미리 채워 둡니다");
    const nodes = [
      ["LuSearch", C.text2, "목적지 입력", "'OO시청' 키워드"],
      ["LuMapPin", C.accent2, "장소 검색", "장소명 · 주소 · 좌표 확정\n(Kakao Local)"],
      ["LuRoute", C.accent1, "자동차 경로 계산", "기지 → 경유지 → 목적지 → 기지\n(카카오모빌리티 / 네이버)"],
      ["LuNavigation", C.accent3, "예상 거리", "왕복 48 km"],
    ];
    const w = (CW - 3 * 0.3) / 4;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + 0.3);
      card(s, x, 2.0, w, 1.3, { name: "flow" });
      await iconSq(s, nodes[i][0], x + 0.22, 2.18, 0.44, nodes[i][1]);
      txt(s, nodes[i][2], { x: x + 0.8, y: 2.18, w: w - 0.95, h: 0.44, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
      txt(s, nodes[i][3], { x: x + 0.22, y: 2.72, w: w - 0.3, h: 0.5, fontSize: 11.5 });
      if (i < 3) await stepArrow(s, x + w, 2.5, 0.3);
    }
    // 계산 카드
    panel(s, MX, 3.5, 7.2, 2.4, { name: "calc" });
    txt(s, "예상 도착누계 계산 (예시)", { x: MX + 0.3, y: 3.68, w: 6, h: 0.35, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const parts = [["12,340", "출발누계 (그룹웨어)", C.text2], ["+ 48", "왕복 예상 거리", C.text2], ["= 12,388", "예상 도착누계", C.accent1]];
    const pxs = [MX + 0.3, MX + 2.45, MX + 4.25], pws = [2.0, 1.65, 2.75];
    for (let i = 0; i < 3; i++) {
      txt(s, parts[i][0], { x: pxs[i], y: 4.15, w: pws[i], h: 0.7, fontSize: 32, bold: true, color: parts[i][2], valign: "middle" });
      txt(s, parts[i][1], { x: pxs[i], y: 4.88, w: pws[i], h: 0.3, fontSize: 12 });
    }
    const tags = ["왕복 기본", "경유지 최대 5개", "차량별 보정계수"];
    let tx = MX + 0.3;
    for (const t of tags) {
      const tw = 0.3 + t.length * 0.12;
      pill(s, t, tx, 5.38, tw, 0.32, { fill: C.background1, color: C.text2, line: { color: C.text1, transparency: 78, width: 0.75 }, fs: 11 });
      tx += tw + 0.15;
    }
    // API 선택
    card(s, 8.1, 3.5, XR - 8.1, 2.4, { name: "why" });
    txt(s, "경로 API 선택", { x: 8.35, y: 3.68, w: 4, h: 0.35, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const apis = [
      ["LuCircleX", C.accent6, "ODsay — 제외", "대중교통 경로 전용, 자동차 거리 부적합"],
      ["LuCircleCheck", C.accent1, "기본: 카카오모빌리티 길찾기", "무료 일 10,000건 · 경유지 지원"],
      ["LuRefreshCw", C.accent2, "대체: 네이버 Directions 5", "무료 월 60,000건 · 장애 시 자동 전환"],
    ];
    let ay = 4.15;
    for (const [ic, c, a, b] of apis) {
      await iconDot(s, ic, 8.35, ay + 0.03, 0.36, c);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 11.5 })], { x: 8.85, y: ay - 0.02, w: XR - 8.85 - 0.2, h: 0.52, fontSize: 13 });
      ay += 0.56;
    }
    await keyMsg(s, "LuGauge", C.accent1, "예측값은 반납 시 계기판 OCR 값으로 대체되고, 오판독을 걸러내는 기준(20 km 또는 30% 초과 시 재확인)으로 쓰입니다");
    s.addNotes("첫 번째 핵심 기능은 예상 주행거리입니다. 목적지를 검색하면 장소 좌표를 얻고, 차량 기지에서 경유지와 목적지를 거쳐 다시 기지로 돌아오는 자동차 경로 거리를 계산합니다. 출발누계에 이 거리를 더해 예상 도착누계를 미리 넣어 둡니다. 말씀하신 ODsay는 대중교통 전용이라 자동차 거리에는 맞지 않아, 카카오모빌리티를 기본으로, 네이버 Directions를 대체로 두었습니다. 둘 다 무료 이용량 안에서 충분합니다. 예측값은 반납 시 OCR 값을 검증하는 기준으로도 쓰입니다.");
  }

  // 2-4 계기판 OCR
  {
    const s = newContent("02 To-Be 설계", "2-4  ODOMETER OCR", "핵심 기능 ② 계기판 OCR", "계기판 사진 한 장으로 도착누계를 읽고, 업무 규칙으로 한 번 더 검증합니다");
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
    txt(s, [run("판독 결과   ", { fontSize: 13 }), run("12,391 km", { bold: true, fontSize: 20, color: C.accent1 }), run("   신뢰도 높음 · 예측 +3 km", { fontSize: 12.5 })], { x: dx + 0.3, y: 5.0, w: dw - 0.5, h: 0.9, valign: "middle" });

    txt(s, "자동 검증 규칙", { x: 6.6, y: 2.0, w: 5, h: 0.36, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const rules = [
      ["LuCircleAlert", C.accent6, "출발누계보다 작으면 저장 불가", "숫자 오판독 · 잘못된 사진 차단"],
      ["LuRoute", C.accent1, "예측 거리와 차이가 크면 재확인", "20 km 또는 30% 초과 시 경고"],
      ["LuEyeOff", C.accent3, "불확실하면 자동 입력하지 않음", "직접 입력 유도, 사진은 증빙 첨부"],
      ["LuClock", C.accent4, "촬영 시각이 예약과 동떨어지면 경고", "지난 사진 재사용 방지"],
    ];
    let y = 2.48;
    for (const [ic, c, t, d] of rules) {
      card(s, 6.6, y, XR - 6.6, 0.76, { name: "rule" });
      await iconSq(s, ic, 6.8, y + 0.15, 0.46, c);
      txt(s, [run(t, { bold: true, color: C.text2, breakLine: true }), run(d, { fontSize: 12 })], { x: 7.45, y: y + 0.1, w: XR - 7.45 - 0.2, h: 0.58, fontSize: 14, valign: "middle" });
      y += 0.86;
    }
    await keyMsg(s, "LuUserCheck", C.accent4, "최종 값은 항상 사용자가 확인합니다 — OCR 원값과 확정값을 모두 기록해 사후 검증이 가능합니다");
    s.addNotes("두 번째는 계기판 OCR입니다. 계기판에는 총 주행거리 외에도 구간거리, 주행가능거리 같은 숫자가 함께 표시되기 때문에 ODO만 골라 읽도록 설계했습니다. 판독값은 네 가지 규칙으로 자동 검증합니다. 출발누계보다 작으면 저장할 수 없고, 예측과 차이가 크면 재확인을 요청하고, 확신이 없으면 아예 자동 입력하지 않으며, 촬영 시각이 예약과 동떨어지면 경고합니다. 최종 값은 사람이 확인합니다.");
  }

  // 2-5 주차 위치
  {
    const s = newContent("02 To-Be 설계", "2-5  PARKING LOCATION", "핵심 기능 ③ 주차 위치 인식", "주차장명은 차량별 고정값으로 두고, 층 · 기둥 번호만 사진에서 읽어 조합합니다");
    // 기둥 모형
    card(s, 1.0, 2.0, 2.6, 3.9, { fill: C.text1, transparency: 82, line: false, r: 0.04, name: "pillar" });
    pill(s, "B2", 1.55, 2.4, 1.5, 0.55, { fill: C.text2, fs: 22, r: 0.06 });
    pill(s, "A-04", 1.25, 3.15, 2.1, 1.3, { fill: C.accent1, fs: 40, r: 0.1 });
    s.addShape(S.ROUNDED_RECTANGLE, { x: 1.12, y: 2.25, w: 2.36, h: 2.35, rectRadius: 0.08, fill: { type: "none" }, line: { color: C.accent4, width: 2.25, dashType: "dash" }, objectName: nm("scan") });
    txt(s, "촬영 가이드 프레임", { x: 1.0, y: 4.75, w: 2.6, h: 0.3, fontSize: 11, bold: true, color: C.text2, align: "center" });

    const tiles = [["OO주차장", "차량별 고정값", false], ["B2", "층 (OCR)", true], ["A-04", "기둥 (OCR)", true]];
    const tx = [4.3, 7.7, 10.493], tw = [2.85, 2.24, 2.24];
    for (let i = 0; i < 3; i++) {
      if (tiles[i][2]) card(s, tx[i], 2.0, tw[i], 1.25, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, name: "tile" });
      else card(s, tx[i], 2.0, tw[i], 1.25, { name: "tile" });
      txt(s, tiles[i][0], { x: tx[i], y: 2.1, w: tw[i], h: 0.65, fontSize: 26, bold: true, color: tiles[i][2] ? C.accent1 : C.text2, align: "center", valign: "middle" });
      txt(s, tiles[i][1], { x: tx[i], y: 2.75, w: tw[i], h: 0.32, fontSize: 12, align: "center" });
      if (i < 2) txt(s, "+", { x: tx[i] + tw[i], y: 2.15, w: tx[i + 1] - tx[i] - tw[i], h: 0.6, fontSize: 26, bold: true, align: "center", valign: "middle" });
    }
    arrowD(s, 4.3 + (XR - 4.3) / 2, 3.32, 0.3);
    card(s, 4.3, 3.7, XR - 4.3, 0.85, { fill: C.text2, line: false, name: "result" });
    txt(s, [run("주차   ", { color: C.background2, fontSize: 15 }), run("OO주차장 B2 A-04", { bold: true, color: C.background1, fontSize: 24 })], { x: 4.6, y: 3.7, w: 7.8, h: 0.85, valign: "middle" });

    const cards = [
      ["LuListChecks", C.accent1, "표기 규칙 재검증", "주차장별 표기 규칙과 다르면\n후보 제시 또는 재촬영"],
      ["LuHistory", C.accent2, "실패 시 직접 선택", "최근 기둥 목록에서 선택\n또는 직접 입력"],
      ["LuCar", C.accent3, "같은 형식으로 기록", "다음 이용자가 차량을\n바로 찾을 수 있게"],
    ];
    const cw = (XR - 4.3 - 2 * 0.25) / 3;
    for (let i = 0; i < 3; i++) {
      const x = 4.3 + i * (cw + 0.25);
      card(s, x, 4.75, cw, 1.15, { name: "card" });
      await iconSq(s, cards[i][0], x + 0.2, 4.92, 0.4, cards[i][1]);
      txt(s, cards[i][2], { x: x + 0.72, y: 4.92, w: cw - 0.85, h: 0.4, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, cards[i][3], { x: x + 0.2, y: 5.4, w: cw - 0.3, h: 0.45, fontSize: 11.5 });
    }
    await keyMsg(s, "LuSquareParking", C.accent1, "기둥 번호판은 글자가 크고 대비가 높아 인식 난도가 낮고, 규칙 검증으로 잘못된 위치 기록을 막습니다");
    s.addNotes("세 번째는 주차 위치 인식입니다. 주차장 이름은 차량마다 정해져 있으니 고정값으로 두고, 기둥 사진에서 층과 기둥 번호만 읽어 'OO주차장 B2 A-04'처럼 조합합니다. 기둥 번호판은 글자가 크고 대비가 높아 인식 난도가 낮은 편입니다. 다만 주차장마다 표기 규칙을 등록해 두고, 규칙에 맞지 않으면 후보를 보여주거나 직접 입력하게 해서 잘못된 값이 들어가지 않도록 했습니다.");
  }

  // 2-6 주유 영수증
  {
    const s = newContent("02 To-Be 설계", "2-6  RECEIPT OCR", "핵심 기능 ④ 주유 영수증 OCR", "영수증을 찍으면 주유대장의 일시 · 금액이 그룹웨어 입력 형식에 맞게 채워집니다");
    const rx = MX, ry = 2.0, rw = 3.3, rh = 3.9;
    card(s, rx, ry, rw, rh, { r: 0.04, name: "receipt" });
    const lines = [
      ["OO주유소", true, 15], ["2026-12-15  11:42", false, 13, true], ["경유  45.2 L", false, 13, true], ["단가  1,593 원", false, 12], ["합계  72,000 원", true, 15, true], ["카드  ****-1234", false, 13, true], ["승인번호  12345678", false, 12],
    ];
    let ly = ry + 0.22;
    for (const [t, b, f, hl] of lines) {
      if (hl) s.addShape(S.ROUNDED_RECTANGLE, { x: rx + 0.15, y: ly - 0.03, w: rw - 0.3, h: 0.42, rectRadius: 0.04, fill: { color: C.accent1, transparency: 92 }, line: { color: C.accent1, width: 1.5 }, objectName: nm("hl") });
      txt(s, t, { x: rx + 0.3, y: ly, w: rw - 0.6, h: 0.36, fontSize: f, bold: b, color: C.text2, valign: "middle" });
      ly += 0.51;
    }
    await stepArrow(s, 4.15, 3.8, 0.4);

    const fx = 4.75, fw = 4.3;
    panel(s, fx, 2.0, fw, 3.9, { name: "form" });
    txt(s, "주유대장 (그룹웨어)", { x: fx + 0.25, y: 2.15, w: fw - 0.5, h: 0.36, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    function dd(x, y, w, t) {
      card(s, x, y, w, 0.42, { r: 0.05, line: { color: BORDER, width: 0.75 }, name: "dd" });
      txt(s, t, { x: x + 0.08, y, w: w - 0.12, h: 0.42, fontSize: 12, color: C.text2, valign: "middle" });
    }
    txt(s, "주유일시", { x: fx + 0.25, y: 2.7, w: 2, h: 0.28, fontSize: 12, bold: true });
    dd(fx + 0.25, 3.0, 1.75, "2026-12-15  ▾");
    dd(fx + 2.08, 3.0, 0.62, "11 ▾");
    txt(s, "시", { x: fx + 2.73, y: 3.0, w: 0.25, h: 0.42, fontSize: 12, valign: "middle" });
    dd(fx + 3.0, 3.0, 0.62, "42 ▾");
    txt(s, "분", { x: fx + 3.65, y: 3.0, w: 0.25, h: 0.42, fontSize: 12, valign: "middle" });
    txt(s, "주유금액", { x: fx + 0.25, y: 3.6, w: 2, h: 0.28, fontSize: 12, bold: true });
    dd(fx + 0.25, 3.9, fw - 0.5, "72000");
    txt(s, "지불방법", { x: fx + 0.25, y: 4.5, w: 2, h: 0.28, fontSize: 12, bold: true });
    dd(fx + 0.25, 4.8, fw - 0.5, "법인카드 (기본값)");
    txt(s, "일시는 날짜 · 시 · 분 드롭다운 3개로 나누어 입력", { x: fx + 0.25, y: 5.35, w: fw - 0.5, h: 0.4, fontSize: 11.5, valign: "middle" });

    const vx = 9.35, vw = XR - vx;
    txt(s, "자동 검증", { x: vx, y: 2.0, w: vw, h: 0.36, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const checks = [
      ["유종 ≠ 차량 유종", "경고 (오주유 · 오판독)", C.accent4],
      ["예약 시간 밖 주유", "경고", C.accent4],
      ["취소 영수증", "등록 불가", C.accent6],
      ["같은 승인번호 재사용", "중복 차단", C.accent6],
      ["법인카드 끝 4자리 불일치", "경고 (목록 제공 시)", C.accent4],
    ];
    let cy = 2.46;
    for (const [a, b, c] of checks) {
      card(s, vx, cy, vw, 0.6, { name: "check" });
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 11, bold: true, color: c })], { x: vx + 0.2, y: cy, w: vw - 0.35, h: 0.6, fontSize: 12.5, valign: "middle" });
      cy += 0.69;
    }
    await keyMsg(s, "LuPaperclip", C.accent2, "원본 영수증 사진은 일지 첨부에도 자동 등록되어, 별도로 증빙을 올리는 작업이 필요 없습니다");
    s.addNotes("네 번째는 주유 영수증입니다. 영수증에서 거래 일시, 결제 금액, 유종, 카드 끝자리, 승인번호를 읽어 주유대장의 날짜·시·분 드롭다운과 금액 칸에 맞게 변환합니다. 지불방법은 기본값인 법인카드를 유지합니다. 유종이 차량과 다르거나, 예약 시간 밖에서 주유했거나, 취소 영수증이거나, 같은 영수증을 다시 쓰는 경우를 자동으로 걸러냅니다. 원본 사진은 일지 첨부로도 자동 등록됩니다.");
  }

  // =====================================================================
  // SECTION 03
  // =====================================================================
  pres.addSection({ title: "03 구현 방안" });
  sectionSlide("03 구현 방안", "SECTION", "03", "구현 방안", "시스템 구성  ·  그룹웨어 연동  ·  외부 서비스  ·  보안 · 리스크", TOC, 2);

  // 3-1 시스템 구성
  {
    const s = newContent("03 구현 방안", "3-1  ARCHITECTURE", "시스템 구성", "장소 검색 · 경로 · OCR · 그룹웨어 연동은 모두 교체 가능한 어댑터로 분리합니다");
    card(s, MX, 2.5, 2.1, 2.9, { fill: C.text2, line: false, name: "node-phone" });
    await iconSq(s, "LuSmartphone", MX + 0.75, 2.72, 0.6, C.accent1);
    txt(s, [run("모바일 웹앱", { bold: true, fontSize: 15, color: C.background1, breakLine: true }), run("(PWA)", { fontSize: 12, color: C.background2, breakLine: true }), run(" ", { fontSize: 6, breakLine: true }), run("촬영 · 이미지 축소\n통신 불가 시 임시 보관", { fontSize: 12, color: C.background2 })], { x: MX + 0.15, y: 3.48, w: 1.8, h: 1.8, align: "center" });
    arrowR(s, MX + 2.15, 3.95, 0.5);

    const sx = 3.35, sw = 5.15;
    panel(s, sx, 2.0, sw, 3.9, { name: "server" });
    txt(s, "앱 서버 (사내 또는 승인된 클라우드)", { x: sx + 0.25, y: 2.12, w: sw - 0.5, h: 0.36, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const inner = [
      ["LuWebhook", "API 계층", "인증·운행·제출"], ["LuGitBranch", "도메인 규칙", "상태·규칙 20개"],
      ["LuListOrdered", "제출 큐", "중복 방지·재시도"], ["LuDatabase", "DB", "운행·감사 기록"],
      ["LuImage", "사진 저장소", "첨부 후 90일 보관"], ["LuSettings", "관리자 화면", "차량·주차장·옵션"],
    ];
    const iw = (sw - 0.5 - 0.2) / 2;
    for (let i = 0; i < 6; i++) {
      const x = sx + 0.25 + (i % 2) * (iw + 0.2), y = 2.6 + Math.floor(i / 2) * 1.08;
      card(s, x, y, iw, 0.96, { line: false, r: 0.1, name: "inner" });
      await iconSq(s, inner[i][0], x + 0.14, y + 0.28, 0.4, C.text2);
      txt(s, [run(inner[i][1], { bold: true, color: C.text2, breakLine: true }), run(inner[i][2], { fontSize: 11 })], { x: x + 0.66, y: y + 0.14, w: iw - 0.72, h: 0.7, fontSize: 13.5, valign: "middle" });
    }

    const ex = 9.1, ew = XR - ex;
    card(s, ex, 2.0, ew, 2.15, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, name: "ext" });
    txt(s, "외부 서비스 (어댑터)", { x: ex + 0.25, y: 2.12, w: ew - 0.5, h: 0.36, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const exts = [["LuMapPin", "장소 검색", "Kakao Local"], ["LuRoute", "자동차 경로", "카카오모빌리티 · 네이버"], ["LuScanLine", "OCR", "Vision LLM (평가 후 확정)"]];
    let ey = 2.58;
    for (const [ic, a, b] of exts) {
      await iconDot(s, ic, ex + 0.25, ey + 0.04, 0.36, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 11 })], { x: ex + 0.75, y: ey - 0.03, w: ew - 0.9, h: 0.5, fontSize: 12.5 });
      ey += 0.5;
    }
    card(s, ex, 4.3, ew, 1.6, { fill: C.text2, line: false, name: "gw" });
    txt(s, [run("사내 그룹웨어", { bold: true, fontSize: 14, color: C.background1, breakLine: true }), run("차량 예약 · 일지 · 주유대장", { fontSize: 11.5, color: C.background2 })], { x: ex + 0.25, y: 4.42, w: ew - 0.5, h: 0.6 });
    pill(s, "Groupware Gateway", ex + 0.25, 5.07, ew - 0.5, 0.34, { fill: C.accent1, fs: 12 });
    txt(s, "Mock · 입력 도우미 · RPA · API", { x: ex + 0.25, y: 5.47, w: ew - 0.5, h: 0.3, fontSize: 11, color: C.background2, align: "center", valign: "middle" });
    arrowR(s, sx + sw + 0.06, 3.05, 0.5);
    arrowR(s, sx + sw + 0.06, 5.1, 0.5);
    await keyMsg(s, "LuLayers", C.accent3, "기술 스택(안): TypeScript · Next.js(PWA) · PostgreSQL · Playwright · Zod — 개발 부서 표준이 있으면 그것을 우선합니다");
    s.addNotes("시스템 구성입니다. 휴대폰의 모바일 웹앱이 앱 서버와 통신하고, 서버는 업무 규칙과 상태를 관리하며 제출 큐를 통해 그룹웨어에 등록합니다. 장소 검색, 경로, OCR, 그룹웨어 연동은 모두 어댑터로 분리했기 때문에 서비스를 바꾸거나 연동 방식이 정해져도 핵심 코드는 그대로 유지됩니다. 기술 스택은 제안이며 개발 부서 표준이 있으면 그것을 따릅니다.");
  }

  // 3-2 그룹웨어 연동
  {
    const s = newContent("03 구현 방안", "3-2  GROUPWARE INTEGRATION", "그룹웨어 연동 방안", "등록 방식은 IT 협의로 결정이 필요합니다 — A안을 먼저 확인하고, C안은 항상 함께 둡니다");
    const w = (CW - 2 * 0.3) / 3;
    const opts = [
      ["A안", "공식 API 연동", "LuPlug", "그룹웨어 제공 API 또는\nIT가 열어주는 연동으로 등록", "가장 안정적, 화면 변경 영향 없음", "제공 여부 · 일정 불확실,\nIT 확인 필요", 4, 1, "1순위 확인"],
      ["B안", "화면 자동화 (RPA)", "LuBot", "서버의 자동 브라우저가\n그룹웨어 화면에 대신 입력 · 저장", "그룹웨어 수정 없이 완전 자동", "권한 위임 방식 보안 승인 필수,\n화면 변경 시 점검 필요", 2, 3, "A 불가 시"],
      ["C안", "반자동 입력 도우미", "LuClipboardCopy", "앱이 값을 모두 준비하면\n사용자가 그룹웨어에 붙여넣기", "즉시 적용 가능, 보안 부담 최소", "그룹웨어 화면을 한 번 열어야 함\n(자동화 효과 일부)", 4, 4, "상시 대체 경로"],
    ];
    for (let i = 0; i < 3; i++) {
      const x = MX + i * (w + 0.3);
      const [code, title, ic, how, pro, con, stab, speed, tagT] = opts[i];
      if (i === 0) card(s, x, 2.0, w, 3.9, { line: { color: C.accent1, width: 1.5 }, name: "opt" });
      else card(s, x, 2.0, w, 3.9, { name: "opt" });
      await iconSq(s, ic, x + 0.25, 2.22, 0.5, i === 0 ? C.accent1 : C.text2);
      txt(s, [run(code + "  ", { color: i === 0 ? C.accent1 : C.text1 }), run(title, { color: C.text2 })], { x: x + 0.9, y: 2.22, w: w - 1.1, h: 0.5, fontSize: 16.5, bold: true, valign: "middle" });
      pill(s, tagT, x + 0.25, 2.9, 1.3, 0.3, i === 0 ? { fill: C.accent1, fs: 11 } : { fill: C.background2, color: C.text1, fs: 11 });
      txt(s, how, { x: x + 0.25, y: 3.32, w: w - 0.45, h: 0.5, fontSize: 12.5 });
      txt(s, [run("장점  ", { bold: true, color: C.accent5 }), run(pro, { color: C.text2 })], { x: x + 0.25, y: 3.95, w: w - 0.45, h: 0.3, fontSize: 12.5 });
      txt(s, [run("전제  ", { bold: true, color: C.accent6 }), run(con, { color: C.text2 })], { x: x + 0.25, y: 4.35, w: w - 0.45, h: 0.6, fontSize: 12.5 });
      const dots = (label, n, y) => {
        txt(s, label, { x: x + 0.25, y, w: 1.1, h: 0.25, fontSize: 12, valign: "middle" });
        for (let k = 0; k < 4; k++) s.addShape(S.OVAL, { x: x + 1.4 + k * 0.28, y: y + 0.03, w: 0.19, h: 0.19, fill: { color: k < n ? C.accent1 : C.background2 }, line: { type: "none" }, objectName: nm("dot") });
      };
      dots("안정성", stab, 5.1);
      dots("즉시 적용", speed, 5.42);
    }
    await keyMsg(s, "LuFlag", C.accent1, "권고: A안 가능 여부를 먼저 확인 → 불가 시 B안(보안 승인 전제) · C안은 모든 경우의 대체 경로로 항상 구현");
    s.addNotes("가장 중요한 결정 사항인 그룹웨어 연동 방식입니다. A안은 공식 API 연동으로 가장 안정적이지만 제공 여부를 IT에 확인해야 합니다. B안은 서버가 그룹웨어 화면에 대신 입력하는 방식으로, 그룹웨어 수정 없이 완전 자동이 되지만 사용자 권한 위임에 대한 보안 승인이 필요합니다. C안은 앱이 값을 모두 준비하고 사용자가 붙여넣는 반자동 방식입니다. A를 먼저 확인하고, 안 되면 B, 그리고 C는 장애 대비용으로 항상 함께 두는 것을 권고드립니다.");
  }

  // 3-3 외부 서비스·비용
  {
    const s = newContent("03 구현 방안", "3-3  EXTERNAL SERVICES", "외부 서비스 선정 및 비용", "지도 · 경로 API는 무료 이용량 안에서, OCR은 월 수만 원 수준으로 운영할 수 있습니다");
    const g = { color: C.text1 };
    const rows = [
      [TH("기능"), TH("기본안"), TH("대체안"), TH("무료 이용량 / 비용"), TH("비고")],
      [TD("장소 검색", { bold: true, color: C.text2 }), TD("Kakao Local 키워드 검색"), TD("네이버 지역 검색"), TD("무료 쿼터 내 사용"), TD("응답 데이터 저장 제한 정책 확인")],
      [TD("자동차 경로", { bold: true, color: C.text2 }), TD("카카오모빌리티 길찾기"), TD("네이버 Directions 5"), TD("카카오 일 10,000건\n네이버 월 60,000건 (무료)"), TD("카카오는 사용 권한\n신청이 필요할 수 있음")],
      [TD("대중교통 경로", g), TD("ODsay — 사용 안 함", g), TD("—", g), TD("—", g), TD("자동차 주행거리 산출에 부적합", g)],
      [TD("OCR 3종\n(계기판·기둥·영수증)", { bold: true, color: C.text2 }), TD("Vision LLM (Claude)"), TD("CLOVA OCR 영수증 특화\n사내 설치형 오픈소스 OCR"), TD("장당 약 $0.02\n→ 월 약 $26 (가정)", { bold: true, color: C.accent1 }), TD("사진 외부 전송\n→ 보안성 검토 필요")],
    ];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [2.3, 2.3, 2.5, 2.45, 2.583], rowH: [0.42, 0.55, 0.66, 0.5, 0.76] });
    const tiles = [["LuRoute", C.accent1, "월 ~900건", "예상 경로 API 호출", "무료 일 10,000건 대비 충분"], ["LuScanLine", C.accent2, "월 ~1,320장", "예상 OCR 처리 사진", "장당 약 $0.02 (추정)"]];
    for (let i = 0; i < 2; i++) {
      const x = MX + i * 3.3;
      card(s, x, 5.15, 3.05, 1.55, { name: "tile" });
      await iconSq(s, tiles[i][0], x + 0.22, 5.35, 0.44, tiles[i][1]);
      txt(s, tiles[i][2], { x: x + 0.8, y: 5.3, w: 2.2, h: 0.55, fontSize: 24, bold: true, color: tiles[i][1], valign: "middle" });
      txt(s, [run(tiles[i][3], { bold: true, color: C.text2, breakLine: true }), run(tiles[i][4], { fontSize: 11.5 })], { x: x + 0.22, y: 5.95, w: 2.7, h: 0.65, fontSize: 13 });
    }
    panel(s, 7.2, 5.15, XR - 7.2, 1.55, { name: "assume" });
    txt(s, [
      run("산정 가정", { bold: true, color: C.text2, breakLine: true }),
      run("차량 10대 × 일 2회 × 월 22일, 운행당 사진 3장 · 경로 호출 2회. 무료 이용량은 2026년 12월 조사 기준이며 착수 시 재확인합니다. OCR 엔진은 실사진 정확도 평가 후 최종 선택합니다."),
    ], { x: 7.45, y: 5.3, w: XR - 7.45 - 0.25, h: 1.3, fontSize: 12 });
    s.addNotes("외부 서비스 선정안입니다. 장소 검색과 자동차 경로는 무료 이용량이 충분합니다. 예상 호출은 월 900건 수준인데 카카오모빌리티 무료 한도는 하루 1만 건입니다. OCR은 Vision LLM을 기본으로 보고 있으며, 장당 약 2센트, 월 26달러 정도로 추정합니다. 사진이 외부로 전송되므로 보안성 검토가 필요하고, 엔진은 실제 사진으로 정확도를 평가한 뒤 확정합니다.");
  }

  // 3-4 보안·리스크
  {
    const s = newContent("03 구현 방안", "3-4  SECURITY & RISK", "보안 · 리스크 대응", "어떤 장애가 나도 사람이 직접 입력해 업무를 끝낼 수 있는 경로를 항상 남겨 둡니다");
    card(s, MX, 2.0, 4.65, 4.62, { name: "sec" });
    await iconSq(s, "LuShieldCheck", MX + 0.25, 2.2, 0.5, C.text2);
    txt(s, "보안 · 개인정보", { x: MX + 0.9, y: 2.2, w: 3.5, h: 0.5, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const secs = [
      ["LuLock", "외부 API는 보안성 검토 후 사용", "승인 전에는 샘플 · 합성 데이터만"],
      ["LuEyeOff", "사진 위치정보(GPS) 제거 후 전송", "OCR에 필요한 이미지만 외부로"],
      ["LuTimer", "사진은 90일 보관 후 자동 삭제", "원본 기록은 그룹웨어 첨부로 보존"],
      ["LuKeyRound", "그룹웨어 비밀번호 미저장", "모든 수정 · 제출 이력 감사 기록"],
    ];
    let y = 2.95;
    for (const [ic, a, b] of secs) {
      await iconDot(s, ic, MX + 0.28, y + 0.04, 0.4, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 12 })], { x: MX + 0.85, y, w: 3.65, h: 0.75, fontSize: 13.5 });
      y += 0.88;
    }
    const risks = [
      ["그룹웨어 연동 지연 · 불가", "입력 도우미(C안)로 먼저 효과 제공, 연동 확정 후 전환"],
      ["OCR 오판독", "사람 최종 확인 + 자동 검증 규칙 + 사진 증빙 첨부"],
      ["지하주차장 통신 불가", "사진을 기기에 임시 보관 → 통신 복구 시 자동 업로드"],
      ["그룹웨어 화면 변경 (RPA)", "매일 화면 구조 자동 점검, 이상 시 제출 보류 · 알림"],
      ["무료 이용량 정책 변경", "경로 API 이중화(카카오↔네이버), 사용량 모니터링"],
      ["직전 사용자 일지 미제출", "출발누계 불확실 경고, 미제출자 알림(선택)"],
    ];
    const rows = [[TH("리스크"), TH("대응")], ...risks.map(([a, b]) => [TD(a, { bold: true, color: C.text2, fontSize: 12.5 }), TD(b, { fontSize: 12.5 })])];
    table(s, rows, { x: 5.55, y: 2.0, w: XR - 5.55, colW: [2.55, XR - 5.55 - 2.55], rowH: [0.42, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7] });
    s.addNotes("보안과 리스크입니다. 외부 API는 보안성 검토 후에만 실제 데이터를 쓰고, 사진의 위치정보는 제거한 뒤 전송합니다. 사진은 그룹웨어에 첨부된 뒤 90일 보관 후 자동 삭제하고, 그룹웨어 비밀번호는 저장하지 않습니다. 리스크별 대응은 표와 같으며, 핵심은 어떤 장애가 나도 사람이 직접 입력해 업무를 끝낼 수 있는 경로를 항상 남겨두는 것입니다.");
  }

  // =====================================================================
  // SECTION 04
  // =====================================================================
  pres.addSection({ title: "04 추진 계획" });
  sectionSlide("04 추진 계획", "SECTION", "04", "추진 계획", "추진 일정  ·  역할 분담  ·  기대효과  ·  결론 및 의사결정 요청", TOC, 3);

  // 4-1 추진 일정
  {
    const s = newContent("04 추진 계획", "4-1  ROADMAP", "추진 일정", "하네스 구축부터 파일럿까지 약 12~14주 — 단계별 완료 조건(Gate)을 통과해야 다음으로 넘어갑니다");
    const gx = 3.75, gw = XR - gx, weeks = 14, ww = gw / weeks;
    const top = 2.0, rh = 0.5;
    for (let k = 0; k < weeks; k++) {
      txt(s, `W${k + 1}`, { x: gx + k * ww, y: top, w: ww, h: 0.3, fontSize: 11, bold: true, align: "center", valign: "middle" });
      if (k % 2 === 0) card(s, gx + k * ww, top + 0.36, ww, rh * 8, { fill: C.background2, line: false, r: 0, name: "wk" });
    }
    const phases = [
      ["0", "하네스 구축", [[1, 1, "main"]]],
      ["1", "도메인 코어", [[2, 2, "main"]]],
      ["2", "모바일 UI · 체크인", [[3, 4, "main"]]],
      ["3", "장소 · 경로 연동", [[4, 5, "main"]]],
      ["4", "OCR 3종", [[2, 4, "prep", "실사진 수집"], [5, 6, "main"]]],
      ["5", "반납 · 검토 · 제출", [[7, 8, "main"]]],
      ["6", "그룹웨어 실연동", [[1, 7, "prep", "IT 연동 협의 · 보안성 검토"], [8, 9, "main"]]],
      ["7", "파일럿", [[10, 10, "main"], [11, 14, "pilot", "파일럿 운영 (2~4주)"]]],
    ];
    for (let i = 0; i < phases.length; i++) {
      const y = top + 0.36 + i * rh;
      const [no, name, bars] = phases[i];
      badge(s, no, MX, y + 0.1, 0.3, { fs: 11, fill: C.text2 });
      txt(s, name, { x: MX + 0.45, y, w: gx - MX - 0.5, h: rh, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      for (const [a, b, kind, label] of bars) {
        const bx = gx + (a - 1) * ww + 0.04, bw = (b - a + 1) * ww - 0.08;
        if (kind === "main") card(s, bx, y + 0.1, bw, rh - 0.2, { fill: C.accent1, line: false, r: 0.05, name: "bar" });
        else if (kind === "pilot") pill(s, label, bx, y + 0.1, bw, rh - 0.2, { fill: C.accent2, fs: 11, r: 0.05 });
        else pill(s, label, bx, y + 0.1, bw, rh - 0.2, { fill: C.accent1, transparency: 85, color: C.accent1, fs: 11, r: 0.05 });
        if (kind === "main") s.addShape(S.DIAMOND, { x: bx + bw - 0.09, y: y + 0.145, w: 0.2, h: 0.21, fill: { color: C.text2 }, line: { color: C.background1, width: 0.75 }, objectName: nm("gate") });
      }
    }
    const ly = top + 0.36 + 8 * rh + 0.2;
    s.addShape(S.DIAMOND, { x: MX, y: ly + 0.06, w: 0.2, h: 0.21, fill: { color: C.text2 }, line: { type: "none" }, objectName: nm("legend") });
    txt(s, "완료 조건(Gate) 통과 후 다음 단계", { x: MX + 0.3, y: ly, w: 2.8, h: 0.32, fontSize: 12, valign: "middle" });
    card(s, 3.8, ly + 0.07, 0.45, 0.2, { fill: C.accent1, transparency: 85, line: false, r: 0.04, name: "legend" });
    txt(s, "병행 준비 작업", { x: 4.35, y: ly, w: 1.4, h: 0.32, fontSize: 12, valign: "middle" });
    card(s, 5.85, ly + 0.07, 0.45, 0.2, { fill: C.accent2, line: false, r: 0.04, name: "legend" });
    txt(s, "파일럿", { x: 6.4, y: ly, w: 0.8, h: 0.32, fontSize: 12, valign: "middle" });
    txt(s, "※ 1인 개발 + Claude Code 기준 추정 · Phase 6은 IT 협의에 따라 변동", { x: 7.3, y: ly, w: XR - 7.3, h: 0.32, fontSize: 11, valign: "middle", align: "right" });
    s.addNotes("추진 일정입니다. 첫 주에 하네스, 즉 자동 테스트와 모의 그룹웨어 환경을 먼저 구축하고, 도메인 규칙, 모바일 화면, 경로 연동, OCR, 반납·제출 흐름 순서로 진행합니다. 실제 사진 수집과 IT 연동 협의는 초기부터 병행해야 일정이 지켜집니다. 그룹웨어 실연동은 9주차까지, 이후 파일럿 2~4주를 거쳐 확대 여부를 판단하는 일정으로 약 12~14주를 예상합니다. 각 단계는 완료 조건을 통과해야 다음으로 넘어갑니다.");
  }

  // 4-2 역할 분담·인계
  {
    const s = newContent("04 추진 계획", "4-2  ROLES & HANDOVER", "역할 분담 및 인계", "설계는 BPO지원그룹이, 구축과 테스트는 개발 부서가 맡고 작업지시서로 인계합니다");
    const roles = [
      ["LuFileText", C.text2, "BPO지원그룹", "기획 · 설계안 · 작업지시서 작성\n그룹웨어 화면 · 옵션 자료 확보\n의사결정 지원"],
      ["LuBot", C.accent1, "개발 부서", "하네스 구축 · 프로토타입 개발\n테스트 · 파일럿 운영\n정확도 · 성과지표 측정"],
      ["LuShieldCheck", C.accent3, "IT · 보안", "그룹웨어 연동 방식 결정\n외부 API 보안성 검토\nAPI 키 · 서버 제공"],
      ["LuCar", C.accent2, "차량 관리 · 현업", "차량 · 주차장 정보 제공\n계기판 · 영수증 샘플 수집\n파일럿 참여 · 피드백"],
    ];
    const rw = (7.0 - 0.3) / 2, rhh = 2.2;
    for (let i = 0; i < 4; i++) {
      const x = MX + (i % 2) * (rw + 0.3), y = 2.0 + Math.floor(i / 2) * (rhh + 0.25);
      if (i === 1) card(s, x, y, rw, rhh, { fill: C.accent1, transparency: 94, line: { color: C.accent1, width: 1 }, name: "role" });
      else card(s, x, y, rw, rhh, { name: "role" });
      await iconSq(s, roles[i][0], x + 0.25, y + 0.25, 0.5, roles[i][1]);
      txt(s, roles[i][2], { x: x + 0.9, y: y + 0.25, w: rw - 1.05, h: 0.5, fontSize: 15.5, bold: true, color: C.text2, valign: "middle" });
      txt(s, roles[i][3], { x: x + 0.3, y: y + 0.95, w: rw - 0.5, h: 1.1, fontSize: 13, paraSpaceAfter: 3 });
    }
    const kx = 7.9, kw = XR - kx;
    card(s, kx, 2.0, kw, 4.65, { fill: C.text2, line: false, name: "package" });
    txt(s, "인계 패키지", { x: kx + 0.3, y: 2.18, w: kw - 0.6, h: 0.4, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
    const pk = [
      ["1", "설계 보고서 (본 문서)", "배경 · 설계 · 연동 방안 · 일정"],
      ["2", "Claude Code 작업지시서 (.md)", "하네스부터 단계별 완료 조건,\n업무 규칙 20개 · 연동 인터페이스 · OCR 평가"],
      ["3", "그룹웨어 화면 캡처 · 옵션 목록", "확보 후 작업지시서에 반영"],
    ];
    let y = 2.72;
    for (const [n, a, b] of pk) {
      badge(s, n, kx + 0.3, y + 0.02, 0.32, { fs: 11 });
      txt(s, [run(a, { bold: true, color: C.background1, breakLine: true }), run(b, { color: C.background2, fontSize: 11.5 })], { x: kx + 0.8, y, w: kw - 1.0, h: 0.8, fontSize: 13.5 });
      y += n === "2" ? 0.98 : 0.72;
    }
    card(s, kx + 0.3, 5.0, kw - 0.6, 1.45, { fill: C.background1, transparency: 90, line: { color: C.background1, transparency: 75, width: 0.75 }, name: "harness" });
    txt(s, [
      run("하네스(Harness)란?", { bold: true, color: C.background1, breakLine: true }),
      run("AI 코딩 도구가 스스로 결과를 검증하도록\n먼저 만드는 작업 환경 (자동 테스트 · 모의\n그룹웨어 · OCR 평가) — 실제 그룹웨어 없이도\n개발 · 검증할 수 있습니다", { color: C.background2, fontSize: 11.5 }),
    ], { x: kx + 0.5, y: 5.08, w: kw - 0.95, h: 1.3, fontSize: 13, valign: "middle" });
    s.addNotes("역할 분담입니다. 저희 BPO지원그룹은 설계안과 작업지시서를 만들고 그룹웨어 화면과 옵션 자료를 확보합니다. 개발 부서는 이 작업지시서를 Claude Code에 넣고 하네스부터 단계적으로 구축·테스트합니다. 하네스는 AI가 스스로 결과를 검증할 수 있게 먼저 만드는 자동 테스트와 모의 그룹웨어 환경으로, 실제 그룹웨어에 접속하지 않고도 개발을 진행할 수 있게 해 줍니다. IT·보안과 현업의 협조 사항도 함께 정리했습니다.");
  }

  // 4-3 기대효과·KPI
  {
    const s = newContent("04 추진 계획", "4-3  EXPECTED IMPACT", "기대효과 및 성과지표", "파일럿에서 다섯 가지 지표로 효과를 검증하고, 목표치는 결과로 확정합니다");
    const effects = [
      ["LuTarget", C.accent1, "데이터 정확도", "도착누계 연쇄 오류 차단\n출발누계 신뢰도 확보"],
      ["LuSquareParking", C.accent2, "차량 찾기 시간 단축", "기둥 번호까지 주차 위치를\n빠짐없이 기록"],
      ["LuClipboardCheck", C.accent3, "증빙 · 관리 효율", "계기판 · 영수증 사진 자동 첨부\n주유 내역 자동 검증"],
    ];
    let y = 2.0;
    for (const [ic, c, a, b] of effects) {
      card(s, MX, y, 4.85, 1.22, { name: "effect" });
      await iconSq(s, ic, MX + 0.25, y + 0.33, 0.56, c);
      txt(s, [run(a, { bold: true, fontSize: 16, color: C.text2, breakLine: true }), run(b, { fontSize: 12.5 })], { x: MX + 1.05, y: y + 0.12, w: 3.65, h: 0.98, valign: "middle" });
      y += 1.34;
    }
    const k = [
      ["일지 작성 소요시간", "반납 촬영~제출 시간 vs 현행", "50% 이상 단축"],
      ["도착누계 오류", "출발누계 역전 · 정정 건수", "0건"],
      ["주차 위치 기재율", "주차란 유효 기재 비율", "100%"],
      ["OCR 값 수정률", "사용자가 OCR 값을 고친 비율", "10% 이하"],
      ["당일 제출률", "운행 당일 일지 등록 비율", "90% 이상"],
    ];
    const rows = [[TH("지표"), TH("측정 방법"), TH("목표(안)")], ...k.map(([a, b, c]) => [TD(a, { bold: true, color: C.text2, fontSize: 13 }), TD(b), TD(c, { bold: true, color: C.accent1, fontSize: 13 })])];
    table(s, rows, { x: 5.75, y: 2.0, w: XR - 5.75, colW: [2.2, XR - 5.75 - 2.2 - 1.7, 1.7], rowH: [0.42, 0.66, 0.66, 0.66, 0.66, 0.66] });
    await keyMsg(s, "LuChartColumn", C.accent1, "현행 기준값은 파일럿 전 2주간 측정하고, 목표치는 파일럿 결과로 확정합니다");
    s.addNotes("기대효과와 성과지표입니다. 정성적으로는 데이터 정확도, 차량 찾기 시간 단축, 증빙 관리 효율이 좋아집니다. 정량적으로는 작성 소요시간, 도착누계 오류, 주차 위치 기재율, OCR 수정률, 당일 제출률 다섯 가지로 측정하겠습니다. 현재 기준값이 없기 때문에 파일럿 전 2주간 현행 수치를 먼저 측정하고, 목표치는 파일럿 결과로 확정하겠습니다.");
  }

  // 4-4 결론 및 의사결정 요청 (dark)
  {
    const s = newContent("04 추진 계획", "4-4  CONCLUSION", "결론 및 의사결정 요청", "값은 시스템이 채우고 확정은 사람이 합니다 — 승인해 주시면 화면 자료 확보 후 바로 인계하겠습니다", true);
    card(s, MX, 2.0, CW, 1.3, { fill: C.background1, transparency: 92, line: false, r: 0.14, name: "quote" });
    txt(s, "“", { x: 0.85, y: 1.98, w: 0.6, h: 0.8, fontSize: 54, bold: true, color: C.accent1 });
    txt(s, "운전자는 출발 때 목적지, 반납 때 사진 3장만 남기고,\n값을 채우고 검증하는 일은 시스템이, 최종 확정과 책임은 사용자가 갖는다", { x: 1.5, y: 2.0, w: 11.0, h: 1.3, fontSize: 18, bold: true, color: C.background1, valign: "middle", paraSpaceAfter: 4 });
    txt(s, "의사결정 요청", { x: MX, y: 3.55, w: 4, h: 0.34, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
    const items = [
      ["LuCircleCheck", "추진 승인 · 부서 지정", "설계안 · 작업지시서를\n인계할 개발 부서와 담당자"],
      ["LuServer", "그룹웨어 연동 IT 협의", "공식 연동(A안) 가능 여부,\n불가 시 B안 보안 승인 절차"],
      ["LuShieldCheck", "외부 API 보안성 검토", "장소 · 경로 · OCR — 사진과\n목적지 정보의 외부 전송 범위"],
      ["LuCar", "파일럿 대상 선정", "차량 1~2대, 사용자 5~10명,\n기간 2~4주"],
    ];
    const w = (CW - 3 * 0.3) / 4;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + 0.3);
      card(s, x, 3.98, w, 2.05, { fill: C.background1, transparency: 90, line: { color: C.background1, transparency: 80, width: 0.75 }, name: "decision" });
      badge(s, i + 1, x + 0.25, 4.2, 0.44, { fs: 15 });
      await iconImg(s, items[i][0], x + w - 0.62, 4.24, 0.36, WHITE);
      txt(s, items[i][1], { x: x + 0.25, y: 4.82, w: w - 0.4, h: 0.4, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
      txt(s, items[i][2], { x: x + 0.25, y: 5.28, w: w - 0.35, h: 0.65, fontSize: 12.5, color: C.background2 });
      if (i < 3) await stepArrow(s, x + w - 0.02, 4.85, 0.34);
    }
    txt(s, [run("다음 단계   ", { bold: true, color: C.accent1 }), run("그룹웨어 화면 캡처 확보  →  작업지시서 v0.2 갱신  →  개발 부서 인계 · 하네스 구축 착수", { color: C.background1 })], { x: MX, y: 6.3, w: CW, h: 0.4, fontSize: 14, valign: "middle" });
    s.addNotes("결론입니다. 운전자는 출발 때 목적지, 반납 때 사진 3장만 남기고, 값을 채우고 검증하는 일은 시스템이, 최종 확정은 사람이 하는 구조입니다. 결정이 필요한 사항은 네 가지입니다. 첫째 추진 승인과 개발 담당 부서 지정, 둘째 그룹웨어 연동 방식에 대한 IT 협의 착수, 셋째 외부 API 사용에 대한 보안성 검토, 넷째 파일럿 대상 선정입니다. 승인해 주시면 그룹웨어 화면을 확보해 작업지시서를 보완한 뒤 개발 부서에 인계하겠습니다.");
  }

  // =====================================================================
  // 부록
  // =====================================================================
  pres.addSection({ title: "부록" });
  sectionSlide("부록", "APPENDIX", "A", "부록 · 상세 설계", "상태 흐름  ·  업무 규칙  ·  필드 매핑  ·  인계 준비",
    [["A1", "운행 상태 흐름 · 데이터"], ["A2", "업무 검증 규칙 20개"], ["A3", "그룹웨어 필드 매핑"], ["A4", "확보 자료 · 미결정 사항"]], -1);

  // A1
  {
    const s = newContent("부록", "A1  STATE & DATA", "운행 상태 흐름과 데이터 구성", "운행 건은 예약 동기화부터 등록 완료까지 상태로 관리하고, 모든 변경을 기록합니다");
    const cw = 1.75, gap = (CW - 5 * cw) / 4, ch = 0.8;
    const st = [["RESERVED", "예약 동기화"], ["IN_USE", "운행 중"], ["REVIEW", "검토 대기"], ["QUEUED", "제출 대기"], ["SUBMITTED", "등록 완료"]];
    const xs = st.map((_, i) => MX + i * (cw + gap));
    for (let i = 0; i < 5; i++) {
      card(s, xs[i], 2.0, cw, ch, { fill: i === 4 ? C.accent5 : C.text2, line: false, name: "state" });
      txt(s, [run(st[i][1], { bold: true, fontSize: 14, color: C.background1, breakLine: true }), run(st[i][0], { fontSize: 10, color: C.background2 })], { x: xs[i], y: 2.05, w: cw, h: ch - 0.1, align: "center", valign: "middle" });
      if (i < 4) arrowR(s, xs[i] + cw + 0.06, 2.4, gap - 0.12);
    }
    const lab = ["체크인", "반납 · 판독", "사용자 확정", "등록 성공"];
    for (let i = 0; i < 4; i++) txt(s, lab[i], { x: xs[i] + cw + 0.02, y: 2.06, w: gap - 0.04, h: 0.28, fontSize: 10, align: "center" });
    const by = 3.25;
    panel(s, xs[0], by, cw, 0.65, { r: 0.1, name: "state" });
    txt(s, [run("취소 ", { bold: true, color: C.text2 }), run("CANCELLED", { fontSize: 10 })], { x: xs[0], y: by, w: cw, h: 0.65, fontSize: 13, align: "center", valign: "middle" });
    arrowD(s, xs[0] + cw / 2, 2.82, 0.4);
    card(s, xs[3], by, cw, 0.65, { fill: C.accent6, transparency: 90, line: { color: C.accent6, width: 1 }, r: 0.1, name: "state" });
    txt(s, [run("실패 ", { bold: true, color: C.accent6 }), run("FAILED", { fontSize: 10 })], { x: xs[3], y: by, w: cw, h: 0.65, fontSize: 13, align: "center", valign: "middle" });
    arrowD(s, xs[3] + cw / 2, 2.82, 0.4);
    txt(s, "재시도 시 제출 대기로 복귀", { x: xs[3] - 1.85, y: by + 0.15, w: 1.8, h: 0.35, fontSize: 10, align: "right" });
    panel(s, xs[4], by, cw, 0.65, { r: 0.1, name: "state" });
    txt(s, [run("수동 완료 ", { bold: true, color: C.text2 }), run("MANUAL_DONE", { fontSize: 10 })], { x: xs[4], y: by, w: cw, h: 0.65, fontSize: 13, align: "center", valign: "middle" });
    arrowR(s, xs[3] + cw + 0.06, by + 0.325, gap - 0.12);

    txt(s, "주요 데이터", { x: MX, y: 4.15, w: 4, h: 0.34, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const ents = [
      ["사용자", "사번 · 이름 · 부서 · 권한"], ["차량", "차량번호 · 유종 · 고정 주차장 · 보정계수"], ["주차장", "이름 · 좌표 · 기둥 표기 규칙"], ["운행", "예약키 · 상태 · 목적지 · 누계(예측/OCR/확정)"], ["주유 기록", "일시 · 금액 · 유종 · 카드 끝4자리 · 승인번호"],
      ["사진", "종류 · 저장키 · 촬영시각 · 삭제 예정일"], ["OCR 실행", "엔진 · 프롬프트 버전 · 결과 · 신뢰도"], ["경로 예측", "제공자 · 거리 · 소요시간"], ["제출", "방식 · 상태 · 시도 횟수 · 중복방지 키"], ["감사 기록", "수행자 · 변경 전/후 · 시각"],
    ];
    const ew = (CW - 4 * 0.2) / 5, eh = 0.98;
    for (let i = 0; i < 10; i++) {
      const x = MX + (i % 5) * (ew + 0.2), y = 4.6 + Math.floor(i / 5) * (eh + 0.12);
      card(s, x, y, ew, eh, { name: "entity" });
      txt(s, [run(ents[i][0], { bold: true, color: C.text2, breakLine: true }), run(ents[i][1], { fontSize: 11 })], { x: x + 0.15, y: y + 0.1, w: ew - 0.25, h: eh - 0.18, fontSize: 13 });
    }
  }

  // A2
  {
    const s = newContent("부록", "A2  BUSINESS RULES", "업무 검증 규칙 20개", "수치 기준(100 km · 30% · 30만원 등)은 설정값으로 분리해 파일럿 결과로 조정합니다 · 상세: 작업지시서 §6");
    const br = [
      ["BR-01", "도착누계 ≥ 출발누계", "저장 불가"], ["BR-02", "거리 = 도착누계 − 출발누계 (정수 km)", "—"], ["BR-03", "거리 상한: 시간당 100 km, 건당 1,000 km", "경고 · 사유"], ["BR-04", "OCR–예측 편차 > max(20 km, 30%)", "재확인"], ["BR-05", "OCR 판독 불가 · 신뢰도 낮음", "자동입력 안 함"],
      ["BR-06", "예측 = 출발누계 + 경로거리 × 보정계수", "—"], ["BR-07", "경로 = 기지 → 경유지 → 목적지 → 기지", "—"], ["BR-08", "기둥 번호는 주차장 표기 규칙 통과", "후보 제시"], ["BR-09", "주유일시 → 날짜 / 시(00~23) / 분(00~59)", "—"], ["BR-10", "주유일시가 예약 시간 범위 밖", "경고"],
      ["BR-11", "주유금액 0원 초과 30만원 이하", "오류 · 경고"], ["BR-12", "영수증 유종 ≠ 차량 유종", "경고"], ["BR-13", "법인카드 끝 4자리 불일치 (목록 제공 시)", "경고"], ["BR-14", "예약당 1회 제출, 승인번호 중복 금지", "차단"], ["BR-15", "같은 차량 직전 일지 미제출", "불확실 경고"],
      ["BR-16", "사진 촬영시각이 예약 ±12시간 밖", "경고"], ["BR-17", "사용자 확인 전 제출 금지, 원값 · 확정값 기록", "차단"], ["BR-18", "목적지 필수, 경유지 최대 5개", "입력 제한"], ["BR-19", "사용목적은 그룹웨어 옵션 중 선택", "선택 강제"], ["BR-20", "취소 영수증", "등록 불가"],
    ];
    const tw = (CW - 0.3) / 2;
    for (let h = 0; h < 2; h++) {
      const part = br.slice(h * 10, h * 10 + 10);
      const rows = [[TH("ID", { fontSize: 12 }), TH("규칙", { fontSize: 12 }), TH("위반 시", { fontSize: 12 })], ...part.map(([a, b, c]) => [TD(a, { bold: true, color: C.accent1, fontSize: 11 }), TD(b, { fontSize: 11, color: C.text2 }), TD(c, { fontSize: 11, color: c === "—" ? C.text1 : C.accent6, bold: c !== "—" })])];
      table(s, rows, { x: MX + h * (tw + 0.3), y: 2.0, w: tw, colW: [0.8, 3.85, tw - 4.65], rowH: [0.4, ...Array(10).fill(0.44)], margin: [0.03, 0.1, 0.03, 0.1] });
    }
  }

  // A3
  {
    const s = newContent("부록", "A3  FIELD MAPPING", "그룹웨어 필드 매핑", "그룹웨어 입력 필드별로 값의 출처와 변환 · 검증 규칙을 정리했습니다");
    const src = (t, kind) => ({ text: t, options: { fontSize: 11, valign: "middle", bold: true, color: kind === "ocr" ? C.accent1 : kind === "auto" ? C.text1 : kind === "user" ? C.accent5 : C.accent3, fill: kind === "ocr" ? { color: C.accent1, transparency: 90 } : undefined } });
    const m = [
      ["운행", "예약정보", "드롭다운 (최근 예약)", ["오늘 예약 자동 매칭", "app"], "예약 키로 옵션 선택"],
      ["운행", "운전자 · 부서 · 일시 · 출발누계", "자동 입력", ["그룹웨어 자동", "auto"], "앱은 조회만, 직전 일지 미제출 경고"],
      ["운행", "사용목적", "드롭다운", ["사용자 선택 (최근값 기본)", "user"], "그룹웨어 옵션과 동기화"],
      ["운행", "목적지", "텍스트", ["장소 검색 결과 명칭", "user"], "필수"],
      ["운행", "경유지", "텍스트", ["장소 검색 결과 명칭", "user"], "최대 5개, 구분자는 화면 확인 후 확정"],
      ["운행", "도착누계(km)", "텍스트 (수기)", ["예측 → 계기판 OCR → 확정", "ocr"], "≥ 출발누계, 예측 편차 · 상한 검증"],
      ["운행", "거리", "자동 계산", ["그룹웨어 자동", "auto"], "앱도 동일 계산해 검증"],
      ["운행", "주차", "텍스트", ["고정 주차장명 + 기둥 OCR", "ocr"], "주차장별 표기 규칙 검증"],
      ["주유대장", "주유일시", "날짜 / 시 / 분 드롭다운", ["영수증 OCR 거래일시", "ocr"], "3개 값으로 분해, 예약 시간 검증"],
      ["주유대장", "주유금액", "텍스트", ["영수증 OCR 결제 총액", "ocr"], "정수, 30만원 이하, 콤마 형식 확인"],
      ["주유대장", "지불방법", "기본값 '법인카드'", ["기본값 유지", "auto"], "카드 끝 4자리 검증 (선택)"],
      ["첨부", "사진추가", "수동 첨부", ["촬영 사진 자동 첨부", "app"], "계기판 · 기둥 · 영수증"],
    ];
    const rows = [[TH("섹션", { fontSize: 12 }), TH("필드", { fontSize: 12 }), TH("현행 입력 · 형식", { fontSize: 12 }), TH("To-Be 값 출처", { fontSize: 12 }), TH("변환 · 검증", { fontSize: 12 })], ...m.map(([a, b, c, [d, k], e]) => [TD(a, { fontSize: 11 }), TD(b, { bold: true, color: C.text2, fontSize: 11 }), TD(c, { fontSize: 11 }), src(d, k), TD(e, { fontSize: 11 })])];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [1.05, 2.55, 2.3, 2.85, 3.383], rowH: [0.38, ...Array(12).fill(0.36)], margin: [0.02, 0.1, 0.02, 0.1] });
    txt(s, [run("값 출처   ", { bold: true, color: C.text2 }), run("OCR", { bold: true, color: C.accent1 }), run("   ·   ", {}), run("사용자 입력", { bold: true, color: C.accent5 }), run("   ·   ", {}), run("앱 자동", { bold: true, color: C.accent3 }), run("   ·   ", {}), run("그룹웨어 자동", { bold: true, color: C.text1 })], { x: 6.2, y: 0.42, w: XR - 6.2, h: 0.28, fontSize: 11, align: "right", valign: "middle" });
  }

  // A4
  {
    const s = newContent("부록", "A4  HANDOVER CHECKLIST", "인계 전 확보 자료와 미결정 사항", "아래 자료를 확보해 작업지시서에 반영하고, 미결정 사항은 기본 가정으로 시작해 결정 주체가 확정합니다");
    card(s, MX, 2.0, 5.6, 4.58, { name: "checklist" });
    await iconSq(s, "LuListChecks", MX + 0.25, 2.2, 0.48, C.accent1);
    txt(s, "인계 전 확보 자료", { x: MX + 0.88, y: 2.2, w: 4, h: 0.48, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const items = [
      "그룹웨어 화면 캡처 (예약 · 일지 · 주유대장 · 저장 후)",
      "사용목적 · 지불방법 드롭다운 옵션 목록",
      "차량 목록 (차량번호 · 차종 · 유종 · 고정 주차장)",
      "주차장별 기둥 표기 체계 (사진 + 규칙)",
      "차종별 계기판 사진, 주유 영수증 샘플",
      "법인카드 끝 4자리 목록 (선택)",
      "IT 담당자 연락처, 보안성 검토 요청 경로",
    ];
    let y = 2.92;
    for (const t of items) {
      s.addShape(S.ROUNDED_RECTANGLE, { x: MX + 0.3, y: y + 0.07, w: 0.22, h: 0.22, rectRadius: 0.04, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.25 }, objectName: nm("checkbox") });
      txt(s, t, { x: MX + 0.7, y, w: 4.75, h: 0.36, fontSize: 13, color: C.text2, valign: "middle" });
      y += 0.5;
    }
    const d = [
      ["연동 방식", "A안 확인 → 불가 시 B안, C안 상시", "IT · 보안"],
      ["외부 API 사용", "승인 전에는 샘플 데이터만", "보안"],
      ["호스팅 · 외부망 접근", "사내 서버 + 허용된 모바일 접근", "IT"],
      ["로그인 방식", "사내 SSO, 불가 시 사번+메일 인증", "IT"],
      ["OCR 엔진", "Vision LLM, 정확도 평가 후 확정", "개발 부서"],
      ["사진 보관 기간", "90일", "총무 · 보안"],
      ["경유지 · 금액 입력 형식", "화면 확인 후 확정", "현업"],
      ["파일럿 대상", "차량 1~2대, 사용자 5~10명", "현업"],
    ];
    const rows = [[TH("미결정 사항", { fontSize: 12 }), TH("기본 가정", { fontSize: 12 }), TH("결정 주체", { fontSize: 12 })], ...d.map(([a, b, c]) => [TD(a, { bold: true, color: C.text2 }), TD(b), TD(c, { color: C.accent1, bold: true })])];
    table(s, rows, { x: 6.5, y: 2.0, w: XR - 6.5, colW: [2.2, XR - 6.5 - 2.2 - 1.2, 1.2], rowH: [0.42, ...Array(8).fill(0.52)], margin: [0.03, 0.1, 0.03, 0.1] });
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
