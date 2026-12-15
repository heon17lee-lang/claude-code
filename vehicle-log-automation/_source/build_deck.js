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
pres.subject = "보직자 현장 접수 · 자동 판독 · 누락 추적 · 정산 담당자 검토 기반 차량 운행일지 자동화 설계 및 추진 계획";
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
    s.addText("사람이 챙기던 운행 기록을\n시스템이 챙기는 구조로\n보직자는 사진만, 정산 담당자는 확인만", { placeholder: "body" });
    pill(s, "Claude Code 작업지시서 별첨  ·  의사결정 요청 포함", 0.75, 4.82, 4.3, 0.38, { fill: C.text2, line: { color: C.background1, transparency: 60, width: 0.75 }, fs: 12 });
    txt(s, "BPO지원그룹", { x: 0.75, y: 6.05, w: 4, h: 0.36, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
    txt(s, "2026.12", { x: 0.75, y: 6.42, w: 4, h: 0.32, fontSize: 13, color: C.background2, valign: "middle" });

    const steps = [
      ["LuQrCode", C.accent1, "현장 접수", "차량 QR · 사진 · 층 1탭"],
      ["LuScanLine", C.accent2, "자동 판독", "계기판 · 기둥 · 영수증"],
      ["LuBellRing", C.accent3, "누락 추적", "자동 알림 · 위치 공유"],
      ["LuUserCheck", C.accent4, "담당자 확정", "검토 · 그룹웨어 등록"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = 8.8 + i * 0.25, y = 1.8 + i * 1.02, w = 3.9 - i * 0.5;
      card(s, x, y, w, 0.82, { fill: C.background1, transparency: 90, line: { color: C.background1, transparency: 78, width: 0.75 }, r: 0.14, name: "cover-card" });
      await iconSq(s, steps[i][0], x + 0.17, y + 0.16, 0.5, steps[i][1]);
      txt(s, steps[i][2], { x: x + 0.82, y: y + 0.11, w: w - 0.9, h: 0.32, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
      txt(s, steps[i][3], { x: x + 0.82, y: y + 0.43, w: w - 0.9, h: 0.28, fontSize: 11, color: C.background2, valign: "middle" });
    }
    txt(s, "확인 · 연락은 시스템이, 확정은 담당자가", { x: 8.55, y: 5.92, w: 4.4, h: 0.3, fontSize: 11, color: C.background2, align: "center", valign: "middle" });
    s.addNotes("업무차량 운행일지 자동화 설계안을 보고드립니다. 현재 당 부서 업무차량은 보직자분들이 운행하고, 일지는 GA센터 1팀 차량 정산 담당자가 작성합니다. 그 사이의 정보, 즉 계기판 누계와 주차 위치, 주유 영수증을 지금은 사람이 개인적으로 챙기고 전달하고 있습니다. 이번 설계의 핵심은 이것을 시스템이 챙기는 구조로 바꾸는 것입니다. 보직자는 반납할 때 차량 QR을 찍고 사진만 남기고, 누락은 시스템이 추적하며, 정산 담당자는 연락 대신 화면에서 확인하고 확정합니다.");
  }

  // =====================================================================
  // 요약
  // =====================================================================
  {
    const s = newContent("표지 · 요약", "EXECUTIVE SUMMARY", "요약", "보직자는 사진만 남기고, 확인 · 연락은 시스템이, 확정은 정산 담당자가 하도록 설계했습니다");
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
    const stats = [["매 건 연락", "담당자가 건마다 문의", C.accent4], ["개인 의존", "사진 · 메모는 개인 보관", C.text2], ["연쇄 오류", "오기가 다음 운행에 전파", C.text2], ["층 누락", "주차 위치 모호 · 공유 안 됨", C.text2]];
    stats.forEach(([a, b, c], i) => {
      const x = 3.5 + i * 2.235;
      txt(s, a, { x, y: 2.08, w: 2.15, h: 0.46, fontSize: 24, bold: true, color: c, valign: "middle" });
      txt(s, b, { x, y: 2.54, w: 2.15, h: 0.28, fontSize: 12, valign: "middle" });
    });
    // 2) 설계
    panel(s, MX, 3.05, CW, 0.95, { name: "summary-row" });
    await rowLabel(3.05, 0.95, "LuCpu", "설계", "TO-BE");
    const flow = [["LuQrCode", C.accent1, "현장 접수", "QR · 사진 3장"], ["LuScanLine", C.accent2, "자동 판독", "사내 OCR · 검증"], ["LuBellRing", C.accent3, "누락 추적", "자동 알림 · 공유"], ["LuUserCheck", C.accent4, "담당자 확정", "검토 · 등록"]];
    for (let i = 0; i < 4; i++) {
      const x = 3.5 + i * 2.325;
      await iconDot(s, flow[i][0], x, 3.29, 0.46, flow[i][1]);
      txt(s, flow[i][2], { x: x + 0.6, y: 3.22, w: 1.5, h: 0.3, fontSize: 15, bold: true, color: flow[i][1], valign: "middle" });
      txt(s, flow[i][3], { x: x + 0.6, y: 3.54, w: 1.4, h: 0.28, fontSize: 12, valign: "middle" });
      if (i < 3) await chevronIcon(s, x + 2.04, 3.4, 0.24);
    }
    // 3) 역할별 변화
    panel(s, MX, 4.12, CW, 1.0, { name: "summary-row" });
    await rowLabel(4.12, 1.0, "LuUsers", "역할별 변화", "보직자 · 담당자");
    txt(s, "보직자는 반납 때 30초, 정산 담당자는 연락 없이 화면에서 확인 · 등록합니다", { x: 3.5, y: 4.22, w: 9.0, h: 0.32, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const chips = ["보직자: QR 스캔 → 사진 → 층 선택", "시스템: 판독 · 알림 · 위치 공유", "담당자: 사진 대조 → 확정 → 등록"];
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
    await rowLabel(5.24, 1.15, "LuFlag", "추진 방향", "의사결정 요청 포함", true);
    const nx = [["기업부설연구소 주관", "추진 승인 · 인계", "하네스부터 단계 구축"], ["2단계 파일럿", "1차: 수집 · 추적 (W7~8)", "2차: 판독 · 연동 (W12~)"], ["OCR · 연동 협의", "사내 무료 OCR 우선", "그룹웨어 등록 방식 결정"]];
    for (let i = 0; i < 3; i++) {
      const x = 3.5 + i * 3.1;
      card(s, x, 5.34, 2.74, 0.95, { line: false, r: 0.1, name: "next-step" });
      badge(s, i + 1, x + 0.18, 5.44, 0.32);
      txt(s, nx[i][0], { x: x + 0.6, y: 5.44, w: 2.1, h: 0.32, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, nx[i][1] + "\n" + nx[i][2], { x: x + 0.6, y: 5.79, w: 2.1, h: 0.46, fontSize: 12 });
      if (i < 2) await stepArrow(s, x + 2.77, 5.67, 0.3);
    }
    txt(s, "※ 1차 파일럿은 판독 없이 접수 · 알림 · 검토 콘솔만으로 '확인 · 연락' 감소 효과를 먼저 검증합니다\n※ OCR은 사내 설치형 무료 엔진(PaddleOCR) 우선 — 비용 0원, 사진 외부 전송 없음 · 부족한 항목만 클라우드 무료 이용량 등으로 보완", { x: MX, y: 6.46, w: CW, h: 0.4, fontSize: 10, valign: "middle" });
    s.addNotes("요약입니다. 지금은 정산 담당자가 운행 건마다 보직자에게 확인하거나 연락해서 일지를 작성하고, 계기판 사진이나 주차 메모는 운행한 분이 개인적으로 챙기고 있습니다. 그래서 챙기는 사람에 따라 누락이 생기고, 도착누계가 틀리면 다음 운행까지 오류가 이어집니다. 설계는 네 단계입니다. 보직자가 반납할 때 차량 QR로 사진을 접수하면, 시스템이 판독하고, 접수가 없으면 자동으로 알림을 보내며, 담당자는 화면에서 사진과 값을 대조해 확정합니다. 추진은 기업부설연구소 주관으로, 1차 파일럿에서 판독 없이도 연락이 줄어드는지 먼저 확인하고, 판독과 연동을 더해 2차 파일럿으로 확대하는 방향입니다. OCR은 사내 설치형 무료 엔진을 우선 검토합니다.");
  }

  // =====================================================================
  // 목차
  // =====================================================================
  {
    const s = newContent("표지 · 요약", "CONTENTS", "목차", "현황 분석부터 To-Be 설계, 구현 방안, 추진 계획과 의사결정 요청까지 정리했습니다");
    const cols = [
      ["LuClipboardList", "01", "현황 분석 (AS-IS)", [["1-1 현행 업무 흐름"], ["1-2 사람 의존 구조", 1], ["1-3 입력 항목 분석"]]],
      ["LuWandSparkles", "02", "To-Be 설계", [["2-1 역할별 업무 흐름", 1], ["2-2 보직자 화면 (30초)"], ["2-3 담당자 검토 콘솔", 1], ["2-4 누락 없는 수집 장치", 1], ["2-5 계기판 · 누계 검증"], ["2-6 주차 위치 (층 1탭)"], ["2-7 주유 영수증"]]],
      ["LuBlocks", "03", "구현 방안", [["3-1 시스템 구성"], ["3-2 그룹웨어 등록 방식", 1], ["3-3 OCR 엔진 · 무료 옵션", 1], ["3-4 외부 서비스 · 비용"], ["3-5 보안 · 리스크"]]],
      ["LuFlag", "04", "추진 계획", [["4-1 추진 일정 · 파일럿"], ["4-2 역할 분담 · 인계"], ["4-3 기대효과 · 성과지표"], ["4-4 결론 및 결정 요청", 1]]],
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
    txt(s, "파란색 항목은 이번 보고에서 중점 논의할 내용입니다  ·  부록 A1~A4: 상태 흐름 · 업무 규칙 22개 · 필드 매핑 · 확인 필요 사항", { x: MX, y: 6.68, w: CW, h: 0.26, fontSize: 10, valign: "middle" });
  }

  // =====================================================================
  // SECTION 01
  // =====================================================================
  pres.addSection({ title: "01 현황 분석" });
  sectionSlide("01 현황 분석", "SECTION", "01", "현황 분석 (AS-IS)", "현행 업무 흐름  ·  사람 의존 구조  ·  입력 항목 분석", TOC, 0);

  // 1-1 현행 업무 흐름 (2개 레인)
  {
    const s = newContent("01 현황 분석", "1-1  CURRENT PROCESS", "현행 업무 흐름", "당 부서 업무차량은 보직자가 운행하고, 일지는 GA센터 1팀 정산 담당자가 작성합니다");
    pill(s, "보직자\n(운행자)", MX, 1.98, 1.3, 1.25, { fill: C.text2, fs: 14, r: 0.12 });
    pill(s, "정산 담당자\n(GA센터 1팀)", MX, 3.63, 1.3, 1.25, { fill: C.accent4, fs: 12.5, r: 0.12 });
    const lx = 2.1, g = 0.25, sw = (XR - lx - 3 * g) / 4;
    const X = (i) => lx + i * (sw + g);
    const cell = async (i, y, n, title, desc, hl) => {
      if (hl) card(s, X(i), y, sw, 1.25, { fill: C.accent4, transparency: 92, line: { color: C.accent4, width: 1 }, name: "step" });
      else card(s, X(i), y, sw, 1.25, { name: "step" });
      badge(s, n, X(i) + 0.2, y + 0.2, 0.32, { fill: hl ? C.accent4 : C.accent1 });
      txt(s, title, { x: X(i) + 0.65, y: y + 0.18, w: sw - 0.8, h: 0.36, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
      txt(s, desc, { x: X(i) + 0.2, y: y + 0.64, w: sw - 0.3, h: 0.52, fontSize: 12 });
    };
    const yU = 1.98, yS = 3.63;
    await cell(0, yU, 1, "예약 · 운행", "그룹웨어 차량 예약\n(08~20시, 30분 단위)");
    await cell(1, yU, 2, "반납", "계기판 사진 · 주차 메모를\n개인적으로 챙김", true);
    await cell(2, yU, 4, "회신", "기억 · 개인 사진으로 답변\n영수증은 따로 전달");
    await chevronIcon(s, X(0) + sw + 0.015, yU + 0.24, 0.22);
    // 담당자 레인
    panel(s, X(0), yS, 2 * sw + g, 1.25, { name: "gap" });
    await iconDot(s, "LuEyeOff", X(0) + 0.25, yS + 0.42, 0.42, C.text1);
    txt(s, [run("운행 정보가 담당자에게 자동으로 오지 않음", { bold: true, color: C.text2, breakLine: true }), run("일지를 작성할 때가 되어서야 누락을 알게 됩니다", { fontSize: 12 })], { x: X(0) + 0.85, y: yS, w: 2 * sw + g - 1.0, h: 1.25, fontSize: 14, valign: "middle" });
    await cell(2, yS, 3, "확인 · 연락", "누계 · 주차 · 주유 내역을\n보직자에게 건마다 문의", true);
    await cell(3, yS, 5, "일지 작성", "그룹웨어 일지 · 주유대장\n수기 입력 11개 · 사진 첨부");
    await stepArrow(s, X(2) + sw, yS + 0.5, 0.25);
    // 연락 ↔ 회신
    arrowU(s, X(2) + 0.78, yU + 1.29, 0.31, { color: C.accent4, transparency: 0 });
    txt(s, "연락", { x: X(2) + 0.08, y: yU + 1.28, w: 0.62, h: 0.32, fontSize: 11, bold: true, color: C.accent4, align: "right", valign: "middle" });
    arrowD(s, X(2) + sw - 0.78, yU + 1.29, 0.31, { color: C.text2, transparency: 0 });
    txt(s, "회신", { x: X(2) + sw - 0.7, y: yU + 1.28, w: 0.62, h: 0.32, fontSize: 11, bold: true, color: C.text2, valign: "middle" });

    const pains = [
      ["LuPhoneCall", "건마다 확인 · 연락", "담당자 · 보직자 모두 부담"],
      ["LuUser", "개인 의존", "챙기는 사람에 따라 편차"],
      ["LuLink", "누계 연쇄 오류", "오기가 다음 출발누계로"],
      ["LuSquareParking", "주차 위치 모호", "층 누락 · 공유 안 됨"],
    ];
    const pw = (CW - 3 * 0.3) / 4;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (pw + 0.3);
      card(s, x, 5.08, pw, 0.92, { name: "pain" });
      await iconSq(s, pains[i][0], x + 0.18, 5.32, 0.44, C.accent4);
      txt(s, pains[i][1], { x: x + 0.75, y: 5.18, w: pw - 0.85, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, pains[i][2], { x: x + 0.75, y: 5.53, w: pw - 0.85, h: 0.3, fontSize: 11.5, valign: "middle" });
    }
    await keyMsg(s, "LuLightbulb", C.accent4, "문제의 본질은 입력이 아니라, 정보가 사람을 거쳐 전달되는 구조입니다 — 누가 챙기지 않으면 누락됩니다");
    s.addNotes("현행 업무 흐름입니다. 당 부서 업무차량은 보직자분들이 예약하고 운행합니다. 반납할 때 계기판 사진이나 주차 메모는 운행한 분이 개인적으로 챙깁니다. 그런데 일지는 GA센터 1팀 정산 담당자가 작성하기 때문에, 운행 정보가 담당자에게 자동으로 넘어가지 않습니다. 담당자는 일지를 쓸 때마다 보직자에게 누계, 주차 위치, 주유 내역을 확인하거나 연락하고, 회신을 받은 뒤에야 그룹웨어에 수기로 입력합니다. 문제의 본질은 입력의 번거로움보다, 정보가 사람을 거쳐 전달되는 구조에 있습니다.");
  }

  // 1-2 사람 의존 구조
  {
    const s = newContent("01 현황 분석", "1-2  PERSON-DEPENDENT", "사람이 챙기는 구조의 한계", "운행 기록의 정확성과 완결성이 '누가 얼마나 챙기느냐'에 달려 있습니다");
    pill(s, "AS-IS  ·  사람이 챙김", 2.95, 1.98, 4.3, 0.38, { fill: C.text2, fs: 13, r: 0.08 });
    pill(s, "TO-BE  ·  시스템이 챙김", 7.75, 1.98, XR - 7.75, 0.38, { fill: C.accent1, fs: 13, r: 0.08 });
    const rows = [
      ["LuCamera", "정보 수집", "운행자가 개인 휴대폰으로 사진 · 메모", "차량 QR로 현장에서 접수, 사진은 중앙 보관"],
      ["LuSearch", "누락 발견", "담당자가 일지 작성 때 발견해 연락", "미접수 시 자동 알림, 현황판에 표시"],
      ["LuClipboardCheck", "값 확인", "담당자가 문의하고 회신에 의존", "사진과 판독값을 나란히 놓고 대조"],
      ["LuSquareParking", "주차 위치", "개인 메모 — 층 누락, 다음 이용자 모름", "층 1탭 + 기둥 사진, 다음 예약자에 자동 공유"],
      ["LuHistory", "이력 · 책임", "사람마다 다름, 담당자 부재 시 공백", "상태 · 처리자 · 변경 이력 자동 기록"],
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
    await keyMsg(s, "LuTarget", C.accent1, "목표: 개인의 노력이 아니라 '구조'로 운행 기록의 품질을 보장합니다");
    s.addNotes("지금 구조의 한계를 다섯 가지로 정리했습니다. 정보 수집은 운행자 개인 휴대폰에 흩어져 있고, 누락은 담당자가 일지를 쓸 때가 되어서야 발견하며, 값 확인은 연락과 회신에 의존합니다. 주차 위치는 층이 빠지는 경우가 많고 다음 이용자에게 공유되지 않습니다. 이력과 책임도 사람마다 달라서 담당자가 바뀌거나 부재하면 공백이 생깁니다. To-Be에서는 같은 일을 시스템이 챙깁니다. 현장에서 접수하고, 미접수는 자동으로 알리고, 사진과 값을 나란히 대조하고, 주차 위치는 자동 공유하며, 모든 처리 이력을 기록합니다.");
  }

  // 1-3 입력 항목 분석
  {
    const s = newContent("01 현황 분석", "1-3  INPUT ANALYSIS", "입력 항목 분석", "일지 수기 입력 11개 중 8개를 시스템이 채우고, 보직자에게는 탭 선택만 남깁니다");
    const w = (CW - 2 * 0.3) / 3;
    const cols = [
      { ic: "LuServer", c: C.text2, head: "그룹웨어 자동", num: "7개", items: [["운전자 · 부서", "예약자 정보"], ["출발일시 · 도착일시", "예약 시간 기준"], ["출발누계", "직전 일지의 도착누계"], ["거리", "도착누계 − 출발누계"], ["지불방법", "기본값 '법인카드'"]] },
      { ic: "LuWandSparkles", c: C.accent1, head: "시스템 자동", num: "8개", hl: true, items: [["예약정보", "예약 동기화 · 자동 매칭"], ["도착누계", "계기판 사진 판독"], ["주차", "고정 주차장명 + 기둥 판독"], ["주유일시 (날짜 · 시 · 분)", "영수증 판독 · 3개로 분해"], ["주유금액", "영수증 판독 결제 총액"], ["사진첨부", "접수 사진 그대로 첨부"]] },
      { ic: "LuMousePointerClick", c: C.accent5, head: "보직자 선택", num: "3개", items: [["사용목적", "최근값 칩 1탭 (예약에 있으면 자동)"], ["목적지", "최근 목적지 칩 · 검색"], ["경유지", "있을 때만 선택"]] },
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
      if (i === 2) {
        s.addShape(S.LINE, { x: x + 0.3, y: 4.62, w: w - 0.6, h: 0, line: { color: C.text1, transparency: 80, width: 0.75, dashType: "dash" }, objectName: nm("divider") });
        txt(s, [run("＋ 주차 층 1탭 (필수)", { bold: true, color: C.accent4, fontSize: 13.5, breakLine: true }), run("기둥에 층 표기가 없는 경우를 대비해, 사진으로 알기 어려운 정보만 사람이 선택", { fontSize: 11.5 })], { x: x + 0.3, y: 4.75, w: w - 0.5, h: 0.95 });
      }
    }
    await keyMsg(s, "LuInfo", C.accent1, "모든 값은 정산 담당자가 사진과 대조해 확정합니다 — 보직자는 판독 결과를 검토하지 않습니다");
    s.addNotes("일지 화면의 입력 항목을 분석했습니다. 그룹웨어가 이미 자동 입력하는 항목이 7개, 사람이 수기로 입력하는 동작이 11개입니다. 이 중 예약정보 선택, 도착누계, 주차, 주유일시 날짜·시·분, 주유금액, 사진첨부 8개는 시스템이 사진 판독과 예약 동기화로 채웁니다. 보직자에게는 사용목적, 목적지, 경유지를 칩으로 고르는 것과 주차 층 1탭만 남고, 예약에 목적지가 들어 있으면 그마저 생략됩니다. 판독 결과를 검토하고 확정하는 일은 보직자가 아니라 정산 담당자가 합니다.");
  }

  // =====================================================================
  // SECTION 02
  // =====================================================================
  pres.addSection({ title: "02 To-Be 설계" });
  sectionSlide("02 To-Be 설계", "SECTION", "02", "To-Be 설계", "역할별 흐름  ·  보직자 화면  ·  검토 콘솔  ·  누락 방지  ·  핵심 기능", TOC, 1);

  // 2-1 역할별 업무 흐름 (3개 레인)
  {
    const s = newContent("02 To-Be 설계", "2-1  ROLE-BASED FLOW", "역할별 업무 흐름 (To-Be)", "보직자는 반납 때 30초, 확인 · 연락은 시스템이 챙기고, 정산 담당자는 확정만 합니다");
    const lx = 1.95, gap = 0.25, sw = (XR - lx - 3 * gap) / 4;
    const stages = ["반납 접수", "판독 · 검증", "누락 추적 · 공유", "검토 · 등록"];
    const lanes = [
      { label: "보직자", fill: C.text2, y: 2.52, cell: "user", items: [["LuQrCode", "QR 스캔 · 사진 촬영\n층 · 목적지 탭"], null, ["LuBell", "알림 받으면\n링크로 바로 접수"], ["LuCamera", "보완 요청 때만\n재촬영"]] },
      { label: "시스템", fill: C.accent1, y: 3.65, cell: "sys", items: [["LuInbox", "예약 자동 매칭\n사진 중앙 보관"], ["LuScanLine", "사진 3종 자동 판독\n업무 규칙 검증"], ["LuBellRing", "미접수 자동 알림\n다음 예약자 위치 공유"], ["LuClipboardList", "그룹웨어 입력값 준비\n처리 이력 기록"]] },
      { label: "정산\n담당자", fill: C.accent4, y: 4.78, cell: "staff", items: [null, null, ["LuLayoutDashboard", "미접수 현황판 확인\n예외만 직접 연락"], ["LuUserCheck", "사진 ↔ 값 대조 · 확정\n그룹웨어 등록"]] },
    ];
    const lh = 1.05;
    for (let i = 0; i < 4; i++) {
      const x = lx + i * (sw + gap);
      panel(s, x, 1.98, sw, 0.42, { r: 0.1, name: "stage" });
      badge(s, i + 1, x + 0.13, 2.04, 0.3, { fs: 11 });
      txt(s, stages[i], { x: x + 0.55, y: 1.98, w: sw - 0.65, h: 0.42, fontSize: 14.5, bold: true, color: C.text2, valign: "middle" });
      if (i < 3) await iconImg(s, "LuChevronRight", x + sw + 0.025, 2.09, 0.2, HEX.dk1);
    }
    for (const L of lanes) {
      pill(s, L.label, MX, L.y, 1.15, lh, { fill: L.fill, fs: 14, r: 0.12 });
      for (let i = 0; i < 4; i++) {
        const x = lx + i * (sw + gap);
        const it = L.items[i];
        if (!it) {
          card(s, x, L.y, sw, lh, { fill: C.background2, transparency: 40, line: false, name: "empty" });
          txt(s, "할 일 없음", { x, y: L.y, w: sw, h: lh, fontSize: 11, color: C.text1, transparency: 35, align: "center", valign: "middle" });
          continue;
        }
        if (L.cell === "user") card(s, x, L.y, sw, lh, { name: "lane-user" });
        else if (L.cell === "sys") card(s, x, L.y, sw, lh, { fill: C.accent1, transparency: 93, line: false, name: "lane-sys" });
        else card(s, x, L.y, sw, lh, { fill: C.accent4, transparency: 92, line: false, name: "lane-staff" });
        await iconSq(s, it[0], x + 0.15, L.y + 0.12, 0.34, L.fill);
        txt(s, it[1], { x: x + 0.15, y: L.y + 0.52, w: sw - 0.22, h: 0.46, fontSize: 12, color: C.text2 });
      }
    }
    await keyMsg(s, "LuUserCheck", C.accent4, "담당자의 '확인 · 연락'은 알림과 현황판으로 대체되고, 담당자는 확정 판단에만 집중합니다");
    s.addNotes("바뀐 업무 흐름을 역할별로 보면 이렇습니다. 보직자는 반납할 때 차량 QR을 찍고 사진과 층, 목적지만 탭하면 끝납니다. 판독 결과를 검토할 필요도 없습니다. 시스템은 예약과 자동으로 연결하고, 사진을 판독하고, 접수가 없으면 보직자에게 알림을 보내고, 다음 예약자에게 주차 위치를 공유합니다. 정산 담당자는 현황판에서 예외만 확인하고, 사진과 값을 대조해 확정한 뒤 그룹웨어에 등록합니다. 담당자가 직접 연락하는 경우는 알림을 두 번 보내도 접수가 없는 예외뿐입니다.");
  }

  // 2-2 보직자 화면
  {
    const s = newContent("02 To-Be 설계", "2-2  DRIVER SCREENS", "보직자 화면 — 반납 30초 접수", "차량 안 QR을 찍으면 해당 차량 · 예약이 열리고, 촬영과 탭 몇 번으로 접수가 끝납니다");
    const pw = 2.55, ph = 4.4, py = 1.95;
    const gap = (CW - 4 * pw) / 3;
    const phones = [0, 1, 2, 3].map((i) => MX + i * (pw + gap));
    const caps = ["차량 QR 진입", "사진 촬영", "층 · 목적지 탭", "접수 완료"];
    function frame(x, title) {
      card(s, x, py, pw, ph, { fill: C.text2, line: false, r: 0.28, name: "phone-frame" });
      card(s, x + 0.1, py + 0.3, pw - 0.2, ph - 0.55, { fill: C.background1, line: false, r: 0.1, name: "phone-screen" });
      card(s, x + pw / 2 - 0.35, py + 0.1, 0.7, 0.1, { fill: C.text1, line: false, r: 0.05, name: "phone-notch" });
      txt(s, title, { x: x + 0.25, y: py + 0.42, w: pw - 0.5, h: 0.32, fontSize: 13, bold: true, color: C.text2 });
    }
    const ix = (x) => x + 0.22, iw = pw - 0.44;
    function button(x, y, label, primary = true) {
      if (primary) pill(s, label, ix(x), y, iw, 0.42, { fill: C.accent1, fs: 12, r: 0.08 });
      else pill(s, label, ix(x), y, iw, 0.42, { fill: C.background1, color: C.accent1, fs: 12, r: 0.08, line: { color: C.accent1, width: 1 } });
    }
    function chip(x, y, w, label, on, h = 0.34) {
      if (on) pill(s, label, x, y, w, h, { fill: C.accent1, fs: 11, r: 0.06 });
      else pill(s, label, x, y, w, h, { fill: C.background1, color: C.text2, fs: 11, r: 0.06, bold: false, line: { color: C.text1, transparency: 70, width: 0.75 } });
    }

    // ① 차량 QR 진입
    let x = phones[0];
    frame(x, "차량 확인");
    pill(s, "12가3456 · OO주차장", ix(x), py + 0.82, iw, 0.3, { fill: C.background2, color: C.text2, fs: 10, bold: false, r: 0.06 });
    card(s, ix(x), py + 1.22, iw, 1.0, { fill: C.background2, line: false, r: 0.06, name: "resv" });
    txt(s, [run("오늘 예약", { fontSize: 10, breakLine: true }), run("09:00 – 13:30", { fontSize: 14, bold: true, color: C.text2, breakLine: true }), run("홍길동 실장", { fontSize: 11, color: C.text2 })], { x: ix(x) + 0.12, y: py + 1.28, w: iw - 0.2, h: 0.88 });
    txt(s, "본인 운행이 맞나요?", { x: ix(x), y: py + 2.35, w: iw, h: 0.28, fontSize: 11, bold: true, color: C.text2 });
    txt(s, "다른 예약 선택  ·  미운행", { x: ix(x), y: py + 2.66, w: iw, h: 0.26, fontSize: 10, bold: true, color: C.accent1 });
    txt(s, "최초 1회 로그인 후 자동", { x: ix(x), y: py + 3.08, w: iw, h: 0.26, fontSize: 10 });
    button(x, py + 3.68, "반납 접수 시작");

    // ② 사진 촬영
    x = phones[1];
    frame(x, "반납 사진");
    const shots = [["LuGauge", "계기판 (필수)", "촬영 완료", true], ["LuSquareParking", "주차 기둥 (필수)", "촬영 완료", true], ["LuReceipt", "영수증 (주유 시)", "촬영하기", false]];
    let yy = py + 0.82;
    for (const [ic, lab, st, done] of shots) {
      card(s, ix(x), yy, iw, 0.62, { fill: C.background2, line: false, r: 0.06, name: "shot" });
      await iconImg(s, ic, ix(x) + 0.1, yy + 0.15, 0.32, HEX.dk2);
      txt(s, [run(lab, { bold: true, fontSize: 11, color: C.text2, breakLine: true }), run(st, { fontSize: 10, bold: done, color: done ? C.accent5 : C.text1 })], { x: ix(x) + 0.52, y: yy + 0.08, w: iw - 0.6, h: 0.5 });
      yy += 0.72;
    }
    txt(s, "기둥 번호가 화면 가운데 오도록 촬영하세요", { x: ix(x), y: py + 3.0, w: iw, h: 0.5, fontSize: 10 });
    button(x, py + 3.68, "다음");

    // ③ 층 · 목적지
    x = phones[2];
    frame(x, "층 · 목적지");
    txt(s, "주차 층 (필수)", { x: ix(x), y: py + 0.8, w: iw, h: 0.22, fontSize: 10, bold: true, color: C.text2 });
    const fl = ["B3", "B2", "B1", "1F"], fw = (iw - 0.3) / 4;
    fl.forEach((f, k) => chip(ix(x) + k * (fw + 0.1), py + 1.04, fw, f, f === "B2"));
    txt(s, "기둥 번호는 사진에서 자동 판독", { x: ix(x), y: py + 1.44, w: iw, h: 0.24, fontSize: 10 });
    txt(s, "사용목적", { x: ix(x), y: py + 1.8, w: iw, h: 0.22, fontSize: 10, bold: true, color: C.text2 });
    chip(ix(x), py + 2.04, 1.0, "업무협의", true, 0.32);
    chip(ix(x) + 1.1, py + 2.04, 1.0, "외부미팅", false, 0.32);
    txt(s, "목적지", { x: ix(x), y: py + 2.48, w: iw, h: 0.22, fontSize: 10, bold: true, color: C.text2 });
    chip(ix(x), py + 2.72, 1.0, "OO시청", true, 0.32);
    chip(ix(x) + 1.1, py + 2.72, 1.0, "+ 검색", false, 0.32);
    button(x, py + 3.68, "접수하기");

    // ④ 접수 완료
    x = phones[3];
    frame(x, "접수 완료");
    await iconDot(s, "LuCircleCheckBig", x + pw / 2 - 0.34, py + 0.86, 0.68, C.accent5);
    txt(s, "접수되었습니다", { x: ix(x), y: py + 1.66, w: iw, h: 0.34, fontSize: 14, bold: true, color: C.text2, align: "center", valign: "middle" });
    txt(s, "담당자가 사진을 확인해\n일지를 등록합니다", { x: ix(x), y: py + 2.02, w: iw, h: 0.46, fontSize: 11, align: "center" });
    card(s, ix(x), py + 2.62, iw, 0.78, { fill: C.accent1, transparency: 90, line: false, r: 0.06, name: "share" });
    txt(s, [run("주차 위치 공유 완료", { fontSize: 11, bold: true, color: C.accent1, breakLine: true }), run("다음 예약자 15:00 · B2 A-04", { fontSize: 10, color: C.text2 })], { x: ix(x) + 0.12, y: py + 2.68, w: iw - 0.2, h: 0.66, valign: "middle" });
    button(x, py + 3.68, "닫기", false);

    for (let i = 0; i < 4; i++) {
      badge(s, i + 1, phones[i] + pw / 2 - 0.92, 6.48, 0.3, { fs: 11 });
      txt(s, caps[i], { x: phones[i] + pw / 2 - 0.54, y: 6.46, w: 1.75, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    }
    s.addNotes("보직자 화면은 네 단계입니다. 차량 안에 붙은 QR을 찍으면 그 차량과 오늘 예약이 바로 열립니다. 앱 설치나 메뉴 찾기가 없고, 로그인은 처음 한 번만 합니다. 계기판과 주차 기둥을 찍고, 주유했다면 영수증을 찍습니다. 다음 화면에서 주차 층을 한 번 누르고, 사용목적과 목적지는 최근값을 누르면 됩니다. 예약에 목적지가 들어 있으면 이 단계는 생략됩니다. 접수하면 끝이고, 판독 결과를 확인할 필요는 없습니다. 이때 다음 예약자에게 주차 위치가 자동으로 공유됩니다.");
  }

  // 2-3 담당자 검토 콘솔
  {
    const s = newContent("02 To-Be 설계", "2-3  REVIEW CONSOLE", "정산 담당자 검토 콘솔", "연락 대신 화면에서 — 사진과 판독값을 나란히 보고 확정한 뒤 그룹웨어에 등록합니다");
    const bx = MX, by = 1.98, bw = 8.45, bh = 4.0;
    card(s, bx, by, bw, bh, { fill: C.text2, line: false, r: 0.12, name: "browser" });
    for (let k = 0; k < 3; k++) s.addShape(S.OVAL, { x: bx + 0.15 + k * 0.15, y: by + 0.12, w: 0.1, h: 0.1, fill: { color: C.background1, transparency: 50 }, line: { type: "none" }, objectName: nm("dot") });
    txt(s, "운행일지 검토 콘솔  ·  GA센터 1팀", { x: bx + 0.65, y: by, w: 5, h: 0.34, fontSize: 11, bold: true, color: C.background1, valign: "middle" });
    card(s, bx + 0.08, by + 0.34, bw - 0.16, bh - 0.42, { fill: C.background1, line: false, r: 0.06, name: "screen" });
    // 목록
    const L = 0.8;
    const filters = [["미접수 1", C.accent6], ["검토 3", C.accent1], ["완료 12", C.text1]];
    filters.forEach(([t, c], k) => pill(s, t, L + k * 0.92, 2.45, 0.82, 0.3, { fill: c, transparency: 88, color: c, fs: 10.5 }));
    const items = [
      ["12가3456 · 홍길동 실장", "12-15 · 검토 대기", C.accent1, true],
      ["34나5678 · 김OO 상무", "12-15 · 판독 중", C.text1],
      ["12가3456 · 이OO 실장", "12-14 · 미접수 (알림 2회)", C.accent6],
      ["56다7890 · 박OO 팀장", "12-14 · 등록 완료", C.accent5],
    ];
    items.forEach(([a, b, c, sel], k) => {
      const y = 2.9 + k * 0.62;
      if (sel) card(s, L, y, 2.7, 0.54, { fill: C.accent1, transparency: 92, line: { color: C.accent1, width: 1 }, r: 0.06, name: "row" });
      else card(s, L, y, 2.7, 0.54, { fill: C.background2, line: false, r: 0.06, name: "row" });
      txt(s, [run(a, { fontSize: 11, bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 10, bold: true, color: c })], { x: L + 0.12, y, w: 2.5, h: 0.54, valign: "middle" });
    });
    s.addShape(S.LINE, { x: 3.63, y: 2.42, w: 0, h: 3.38, line: { color: C.text1, transparency: 85, width: 0.75 }, objectName: nm("divider") });
    // 상세
    const R = 3.78, Rw = 5.04;
    txt(s, "12가3456  ·  12-15 09:00–13:30  ·  홍길동 실장", { x: R, y: 2.42, w: Rw, h: 0.34, fontSize: 12, bold: true, color: C.text2, valign: "middle" });
    const th = [["LuGauge", "계기판"], ["LuSquareParking", "주차 기둥"], ["LuReceipt", "영수증"]];
    const tw = (Rw - 0.3) / 3;
    for (let k = 0; k < 3; k++) {
      const x = R + k * (tw + 0.15);
      card(s, x, 2.84, tw, 0.95, { fill: C.text2, line: false, r: 0.06, name: "thumb" });
      await iconImg(s, th[k][0], x + tw / 2 - 0.18, 2.98, 0.36, WHITE);
      txt(s, th[k][1], { x, y: 3.42, w: tw, h: 0.26, fontSize: 10, color: C.background1, align: "center", valign: "middle" });
    }
    const vals = [["도착누계", "12,391 km", "판독", "+51 km ✓"], ["주차", "OO주차장 B2 A-04", "층 · 판독", "규칙 일치"], ["주유", "12-15 11:42 · 72,000원", "판독", "유종 일치"]];
    vals.forEach(([a, b, src, chk], k) => {
      const y = 3.92 + k * 0.38;
      txt(s, a, { x: R, y, w: 0.95, h: 0.32, fontSize: 10.5, bold: true, valign: "middle" });
      txt(s, b, { x: R + 0.95, y, w: 2.45, h: 0.32, fontSize: 11.5, bold: true, color: C.text2, valign: "middle" });
      pill(s, src, R + 3.42, y + 0.04, 0.82, 0.24, { fill: C.accent1, transparency: 85, color: C.accent1, fs: 10 });
      txt(s, chk, { x: R + 4.32, y, w: 0.72, h: 0.32, fontSize: 10, bold: true, color: C.accent5, valign: "middle" });
    });
    txt(s, "출발누계 12,340 km (직전 운행 등록 완료)  ·  예상 거리 48 km", { x: R, y: 5.08, w: Rw, h: 0.26, fontSize: 10, valign: "middle" });
    pill(s, "보완 요청", R, 5.45, 1.25, 0.36, { fill: C.background1, color: C.accent1, fs: 11, r: 0.06, line: { color: C.accent1, width: 1 } });
    pill(s, "입력 도우미", R + 1.4, 5.45, 1.4, 0.36, { fill: C.background1, color: C.accent1, fs: 11, r: 0.06, line: { color: C.accent1, width: 1 } });
    pill(s, "확정", R + Rw - 1.3, 5.45, 1.3, 0.36, { fill: C.accent1, fs: 11.5, r: 0.06 });
    // 기능 카드
    const fx = 9.3, fwid = XR - fx;
    const feats = [
      ["LuListFilter", C.accent1, "상태별 목록", "미접수 · 검토 대기 · 등록 완료"],
      ["LuImages", C.accent2, "사진 ↔ 값 대조", "출처 · 경고 · 직전 누계 표시"],
      ["LuMessageCircle", C.accent4, "보완 요청", "보직자에게 재촬영 알림"],
      ["LuClipboardCopy", C.accent3, "입력 도우미", "그룹웨어 입력 순서대로 복사"],
    ];
    feats.forEach(() => {});
    for (let k = 0; k < 4; k++) {
      const y = 1.98 + k * 1.02;
      card(s, fx, y, fwid, 0.92, { name: "feature" });
      await iconSq(s, feats[k][0], fx + 0.18, y + 0.25, 0.42, feats[k][1]);
      txt(s, feats[k][2], { x: fx + 0.75, y: y + 0.13, w: fwid - 0.85, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, feats[k][3], { x: fx + 0.75, y: y + 0.47, w: fwid - 0.85, h: 0.32, fontSize: 11.5, valign: "middle" });
    }
    await keyMsg(s, "LuTimer", C.accent1, "담당자 1건 처리 목표 1분 이내(입력 도우미 기준) — 연동이 확정되면 '확정' 한 번으로 등록됩니다");
    s.addNotes("정산 담당자용 검토 콘솔입니다. 왼쪽 목록에서 미접수, 검토 대기, 등록 완료 상태를 한눈에 봅니다. 한 건을 열면 계기판, 기둥, 영수증 사진과 판독값이 나란히 나오고, 출발누계와의 차이나 예상 거리, 규칙 위반 여부가 함께 표시됩니다. 사진이 흐리면 보완 요청 버튼으로 보직자에게 재촬영 알림을 보냅니다. 확정한 뒤에는 입력 도우미가 그룹웨어 입력 순서대로 값을 정리해 주므로 복사해 붙여넣고 저장하면 됩니다. 그룹웨어 연동이 확정되면 확정 버튼 한 번으로 등록까지 끝납니다.");
  }

  // 2-4 누락 없는 수집
  {
    const s = newContent("02 To-Be 설계", "2-4  NO MISSING RECORDS", "누락 없는 수집 — 시스템이 챙기는 장치", "접수 · 알림 · 현황판 · 위치 공유로 '누군가 챙겨야 하는 일'을 없앱니다");
    panel(s, MX, 1.98, CW, 1.72, { name: "timeline" });
    txt(s, "미접수 시 알림 흐름 (예: 13:30 종료)", { x: MX + 0.3, y: 2.06, w: 6, h: 0.3, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
    pill(s, "접수하면 남은 알림은 즉시 취소", XR - 3.3, 2.06, 3.0, 0.3, { fill: C.accent5, transparency: 85, color: C.accent5, fs: 11 });
    const nodes = [
      ["LuClock", C.text2, "13:30", "예약 종료"],
      ["LuBell", C.accent1, "+30분", "보직자 1차 알림 (접수 링크)"],
      ["LuBellRing", C.accent1, "익일 09:00", "보직자 2차 알림"],
      ["LuLayoutDashboard", C.accent3, "현황판", "담당자 '미접수' 목록"],
      ["LuPhone", C.accent4, "예외만", "담당자 직접 연락"],
    ];
    const cx0 = 1.75, cx4 = 11.6, st = (cx4 - cx0) / 4;
    s.addShape(S.LINE, { x: cx0, y: 2.99, w: cx4 - cx0, h: 0, line: { color: C.accent1, transparency: 60, width: 2 }, objectName: nm("timeline-line") });
    for (let k = 0; k < 5; k++) {
      const cx = cx0 + k * st;
      txt(s, nodes[k][2], { x: cx - 1.1, y: 2.42, w: 2.2, h: 0.3, fontSize: 13, bold: true, color: nodes[k][1], align: "center", valign: "middle" });
      await iconDot(s, nodes[k][0], cx - 0.21, 2.78, 0.42, nodes[k][1]);
      txt(s, nodes[k][3], { x: cx - 1.15, y: 3.26, w: 2.3, h: 0.3, fontSize: 11.5, align: "center", valign: "middle" });
    }
    const cards = [
      ["LuQrCode", C.accent1, "차량 QR 접수", "앱 설치 · 메뉴 찾기 없이\n촬영 화면으로 바로 이동\n동승자 대리 접수 가능"],
      ["LuBellRing", C.accent3, "자동 리마인드", "미접수 시 1차 · 2차 알림\n접수하면 즉시 중단\n야간에는 발송하지 않음"],
      ["LuLayoutDashboard", C.accent4, "미접수 현황판", "담당자는 예외만 확인\n건마다 확인 · 연락 불필요"],
      ["LuShare2", C.accent2, "다음 예약자 위치 공유", "주차 위치와 기둥 사진을\n다음 예약자에게 자동 전달"],
    ];
    const w = (CW - 3 * 0.3) / 4;
    for (let k = 0; k < 4; k++) {
      const x = MX + k * (w + 0.3);
      card(s, x, 3.95, w, 1.95, { name: "device" });
      await iconSq(s, cards[k][0], x + 0.22, 4.15, 0.46, cards[k][1]);
      txt(s, cards[k][2], { x: x + 0.22, y: 4.72, w: w - 0.35, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, cards[k][3], { x: x + 0.22, y: 5.1, w: w - 0.35, h: 0.72, fontSize: 12 });
    }
    await keyMsg(s, "LuPhoneOff", C.accent4, "담당자가 직접 연락하는 경우는 '알림 2회에도 미접수'인 예외뿐입니다");
    s.addNotes("누락이 생기지 않도록 시스템이 챙기는 장치 네 가지입니다. 첫째, 차량마다 QR을 붙여 앱 설치나 메뉴 찾기 없이 바로 접수하고, 동승자가 대신 접수할 수도 있습니다. 둘째, 예약이 끝나고 30분이 지나도 접수가 없으면 보직자에게 접수 링크가 담긴 알림을 보내고, 다음 날 아침에 한 번 더 보냅니다. 접수하면 바로 멈추고 야간에는 보내지 않습니다. 셋째, 그래도 접수가 없으면 담당자 현황판에 미접수로 표시되어, 담당자는 이 예외만 확인하면 됩니다. 넷째, 접수된 주차 위치와 기둥 사진은 같은 차량의 다음 예약자에게 자동으로 전달됩니다.");
  }

  // 2-5 계기판 판독 · 누계 검증
  {
    const s = newContent("02 To-Be 설계", "2-5  ODOMETER", "핵심 기능 ① 계기판 판독과 누계 검증", "계기판 사진에서 도착누계를 읽고, 출발누계 · 예상 거리와 비교해 이상 값을 걸러냅니다");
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
      ["LuCircleAlert", C.accent6, "출발누계보다 작으면 확정 불가", "오판독 · 잘못된 사진 차단"],
      ["LuRoute", C.accent1, "예상 거리와 차이가 크면 경고", "목적지 기준 경로 거리(참고값)와 비교"],
      ["LuEyeOff", C.accent3, "불확실하면 자동으로 채우지 않음", "담당자가 사진을 보고 직접 입력"],
      ["LuHistory", C.accent4, "같은 차량은 운행 순서대로 확정", "출발누계 연쇄 오류 차단"],
    ];
    let y = 2.48;
    for (const [ic, c, t, d] of rules) {
      card(s, 6.6, y, XR - 6.6, 0.76, { name: "rule" });
      await iconSq(s, ic, 6.8, y + 0.15, 0.46, c);
      txt(s, [run(t, { bold: true, color: C.text2, breakLine: true }), run(d, { fontSize: 12 })], { x: 7.45, y: y + 0.1, w: XR - 7.45 - 0.2, h: 0.58, fontSize: 14, valign: "middle" });
      y += 0.86;
    }
    await keyMsg(s, "LuRoute", C.accent1, "예상 거리(경로 API)는 입력값이 아니라, 담당자의 판단을 돕는 참고값으로만 씁니다");
    s.addNotes("첫 번째 핵심 기능은 계기판 판독입니다. 계기판에는 총 주행거리 외에 구간거리, 주행가능거리 같은 숫자가 함께 있어서 ODO만 골라 읽도록 규칙을 둡니다. 판독값은 담당자 화면에서 네 가지로 자동 검증됩니다. 출발누계보다 작으면 확정할 수 없고, 목적지 기준 예상 거리와 차이가 크면 경고하며, 판독이 불확실하면 아예 채우지 않고 담당자가 사진을 보고 입력합니다. 그리고 같은 차량은 운행 순서대로 확정하도록 해서 누계가 연쇄적으로 틀어지는 것을 막습니다. 예상 거리는 카카오모빌리티 길찾기를 기본으로 계산하는 참고값입니다.");
  }

  // 2-6 주차 위치
  {
    const s = newContent("02 To-Be 설계", "2-6  PARKING LOCATION", "핵심 기능 ② 주차 위치 — 층은 1탭, 기둥은 사진", "기둥에 층 표기가 없는 경우가 많아, 층은 보직자가 한 번 누르고 기둥 번호만 사진에서 읽습니다");
    card(s, 0.9, 2.0, 2.8, 2.75, { fill: C.text1, transparency: 82, line: false, r: 0.04, name: "pillar" });
    pill(s, "A-04", 1.25, 2.55, 2.1, 1.3, { fill: C.accent1, fs: 40, r: 0.1 });
    s.addShape(S.ROUNDED_RECTANGLE, { x: 1.12, y: 2.4, w: 2.36, h: 1.6, rectRadius: 0.08, fill: { type: "none" }, line: { color: C.accent4, width: 2.25, dashType: "dash" }, objectName: nm("scan") });
    txt(s, "층 표기가 없는 기둥 (예)", { x: 0.9, y: 4.15, w: 2.8, h: 0.3, fontSize: 11, bold: true, color: C.text2, align: "center", valign: "middle" });
    panel(s, 0.9, 4.9, 2.8, 1.0, { name: "floor-chips" });
    txt(s, "층 선택 (1탭)", { x: 1.06, y: 4.97, w: 2.5, h: 0.28, fontSize: 11.5, bold: true, color: C.text2, valign: "middle" });
    ["B3", "B2", "B1", "1F"].forEach((f, k) => {
      const x = 1.06 + k * 0.64;
      if (f === "B2") pill(s, f, x, 5.33, 0.56, 0.42, { fill: C.accent4, fs: 13, r: 0.06 });
      else pill(s, f, x, 5.33, 0.56, 0.42, { fill: C.background1, color: C.text2, fs: 13, r: 0.06, line: { color: C.text1, transparency: 70, width: 0.75 } });
    });

    const tiles = [["OO주차장", "차량별 고정값", null], ["B2", "층 (보직자 1탭)", C.accent4], ["A-04", "기둥 (사진 판독)", C.accent1]];
    const tx = [4.3, 7.7, 10.493], tw = [2.85, 2.24, 2.24];
    for (let i = 0; i < 3; i++) {
      const hc = tiles[i][2];
      if (hc) card(s, tx[i], 2.0, tw[i], 1.25, { fill: hc, transparency: 92, line: { color: hc, width: 1 }, name: "tile" });
      else card(s, tx[i], 2.0, tw[i], 1.25, { name: "tile" });
      txt(s, tiles[i][0], { x: tx[i], y: 2.1, w: tw[i], h: 0.65, fontSize: 26, bold: true, color: hc || C.text2, align: "center", valign: "middle" });
      txt(s, tiles[i][1], { x: tx[i], y: 2.75, w: tw[i], h: 0.32, fontSize: 12, align: "center" });
      if (i < 2) txt(s, "+", { x: tx[i] + tw[i], y: 2.15, w: tx[i + 1] - tx[i] - tw[i], h: 0.6, fontSize: 26, bold: true, align: "center", valign: "middle" });
    }
    arrowD(s, 4.3 + (XR - 4.3) / 2, 3.32, 0.3);
    card(s, 4.3, 3.7, XR - 4.3, 0.85, { fill: C.text2, line: false, name: "result" });
    txt(s, [run("주차   ", { color: C.background2, fontSize: 15 }), run("OO주차장 B2 A-04", { bold: true, color: C.background1, fontSize: 24 })], { x: 4.6, y: 3.7, w: 7.8, h: 0.85, valign: "middle" });
    const cards = [
      ["LuMousePointerClick", C.accent4, "층은 1탭 (필수)", "주차장별 층 칩에서 선택\n직전 층은 강조만 표시"],
      ["LuScanLine", C.accent1, "층 표기가 보이면", "사진에서 층을 읽으면\n칩을 미리 선택 → 확인만"],
      ["LuShare2", C.accent2, "다음 예약자 공유", "층 · 기둥 · 사진을\n다음 예약자에게 전달"],
    ];
    const cw = (XR - 4.3 - 2 * 0.25) / 3;
    for (let i = 0; i < 3; i++) {
      const x = 4.3 + i * (cw + 0.25);
      card(s, x, 4.75, cw, 1.15, { name: "card" });
      await iconSq(s, cards[i][0], x + 0.2, 4.92, 0.4, cards[i][1]);
      txt(s, cards[i][2], { x: x + 0.72, y: 4.92, w: cw - 0.85, h: 0.4, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, cards[i][3], { x: x + 0.2, y: 5.4, w: cw - 0.3, h: 0.45, fontSize: 11.5 });
    }
    await keyMsg(s, "LuSquareParking", C.accent4, "사진만으로 알기 어려운 층은 사람이 1탭, 사진에 있는 기둥 번호는 시스템이 읽도록 나눴습니다");
    s.addNotes("두 번째는 주차 위치입니다. 말씀하신 것처럼 기둥에는 A-04 같은 구역 번호만 있고 층 표기가 없는 경우가 많습니다. 그래서 층은 보직자가 칩을 한 번 누르도록 했습니다. 주차장마다 층 목록을 등록해 두고, 직전에 쓴 층은 강조만 하고 자동으로 선택하지는 않습니다. 습관적으로 넘어가면서 틀린 층이 기록되는 것을 막기 위해서입니다. 기둥이나 벽면에 층 표기가 보이면 시스템이 미리 선택해 두고 보직자는 확인만 합니다. 주차장명은 차량별 고정값이고, 기둥 번호는 사진에서 읽습니다. 판독이 안 되면 담당자가 사진을 보고 입력합니다. 이렇게 만든 위치는 다음 예약자에게 자동으로 전달됩니다.");
  }

  // 2-7 주유 영수증
  {
    const s = newContent("02 To-Be 설계", "2-7  RECEIPT", "핵심 기능 ③ 주유 영수증 판독", "영수증을 찍으면 주유대장의 일시 · 금액이 그룹웨어 입력 형식에 맞게 준비됩니다");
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
    txt(s, "일시는 날짜 · 시 · 분 드롭다운 3개로 나누어 준비", { x: fx + 0.25, y: 5.35, w: fw - 0.5, h: 0.4, fontSize: 11.5, valign: "middle" });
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
    await keyMsg(s, "LuPaperclip", C.accent2, "영수증 사진은 접수 즉시 중앙에 보관되어, 영수증 분실 · 전달 누락이 사라집니다");
    s.addNotes("세 번째는 주유 영수증입니다. 영수증에서 거래 일시, 결제 금액, 유종, 카드 끝자리, 승인번호를 읽어 주유대장의 날짜·시·분 드롭다운과 금액 칸에 맞게 준비합니다. 지불방법은 기본값인 법인카드를 유지합니다. 유종이 차량과 다르거나, 예약 시간 밖에서 주유했거나, 취소 영수증이거나, 같은 영수증을 다시 쓰는 경우는 담당자 화면에 경고로 표시됩니다. 영수증 사진이 접수 즉시 중앙에 보관되므로, 영수증을 따로 전달하거나 잃어버리는 일이 없어집니다.");
  }

  // =====================================================================
  // SECTION 03
  // =====================================================================
  pres.addSection({ title: "03 구현 방안" });
  sectionSlide("03 구현 방안", "SECTION", "03", "구현 방안", "시스템 구성  ·  그룹웨어 등록  ·  OCR 엔진  ·  비용  ·  보안", TOC, 2);

  // 3-1 시스템 구성
  {
    const s = newContent("03 구현 방안", "3-1  ARCHITECTURE", "시스템 구성", "보직자 모바일 · 담당자 콘솔 · 사내 앱 서버로 구성하고, 외부 연동은 모두 교체 가능한 어댑터로 분리합니다");
    const clients = [
      [2.0, "LuSmartphone", "보직자 모바일 웹", "(PWA)", "QR 진입 · 촬영\n오프라인 임시 보관"],
      [4.05, "LuMonitor", "담당자 검토 콘솔", "(PC 웹)", "대조 · 확정 · 등록\n입력 도우미"],
    ];
    for (const [y, ic, a, b, c] of clients) {
      card(s, MX, y, 2.2, 1.85, { fill: C.text2, line: false, name: "client" });
      await iconSq(s, ic, MX + 0.85, y + 0.18, 0.5, C.accent1);
      txt(s, [run(a, { bold: true, fontSize: 14, color: C.background1, breakLine: true }), run(b, { fontSize: 11.5, color: C.background2, breakLine: true }), run(c, { fontSize: 11.5, color: C.background2 })], { x: MX + 0.1, y: y + 0.76, w: 2.0, h: 1.0, align: "center" });
      arrowR(s, MX + 2.25, y + 0.92, 0.45);
    }
    const sx = 3.35, sw = 5.15;
    panel(s, sx, 2.0, sw, 3.9, { name: "server" });
    txt(s, "앱 서버 (사내)", { x: sx + 0.25, y: 2.12, w: sw - 0.5, h: 0.36, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const inner = [
      ["LuWebhook", "API 계층", "인증 · 접수 · 검토"], ["LuGitBranch", "도메인 규칙", "상태 · 규칙 22개"],
      ["LuBellRing", "알림 스케줄러", "리마인드 · 위치 공유"], ["LuScanLine", "사내 OCR 엔진", "PaddleOCR · 무료"],
      ["LuDatabase", "DB", "운행 · 감사 기록"], ["LuImage", "사진 저장소", "등록 후 90일 보관"],
    ];
    const iw = (sw - 0.5 - 0.2) / 2;
    for (let i = 0; i < 6; i++) {
      const x = sx + 0.25 + (i % 2) * (iw + 0.2), y = 2.6 + Math.floor(i / 2) * 1.08;
      card(s, x, y, iw, 0.96, { line: false, r: 0.1, name: "inner" });
      await iconSq(s, inner[i][0], x + 0.14, y + 0.28, 0.4, i === 3 ? C.accent1 : C.text2);
      txt(s, [run(inner[i][1], { bold: true, color: C.text2, breakLine: true }), run(inner[i][2], { fontSize: 11 })], { x: x + 0.66, y: y + 0.14, w: iw - 0.72, h: 0.7, fontSize: 13.5, valign: "middle" });
    }
    const ex = 9.1, ew = XR - ex;
    card(s, ex, 2.0, ew, 2.15, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, name: "ext" });
    txt(s, "외부 서비스 (어댑터)", { x: ex + 0.25, y: 2.12, w: ew - 0.5, h: 0.36, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const exts = [["LuMapPin", "장소 검색", "Kakao Local"], ["LuRoute", "자동차 경로 (참고값)", "카카오모빌리티 · 네이버"], ["LuSend", "알림 채널", "사내 메신저 · 메일 (협의)"]];
    let ey = 2.58;
    for (const [ic, a, b] of exts) {
      await iconDot(s, ic, ex + 0.25, ey + 0.04, 0.36, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 11 })], { x: ex + 0.75, y: ey - 0.03, w: ew - 0.9, h: 0.5, fontSize: 12.5 });
      ey += 0.5;
    }
    card(s, ex, 4.3, ew, 1.6, { fill: C.text2, line: false, name: "gw" });
    txt(s, [run("사내 그룹웨어", { bold: true, fontSize: 14, color: C.background1, breakLine: true }), run("예약 읽기 · 일지 · 주유대장", { fontSize: 11.5, color: C.background2 })], { x: ex + 0.25, y: 4.42, w: ew - 0.5, h: 0.6 });
    pill(s, "Groupware Gateway", ex + 0.25, 5.07, ew - 0.5, 0.34, { fill: C.accent1, fs: 12 });
    txt(s, "입력 도우미 · 확장 · RPA · API", { x: ex + 0.25, y: 5.47, w: ew - 0.5, h: 0.3, fontSize: 11, color: C.background2, align: "center", valign: "middle" });
    arrowR(s, sx + sw + 0.06, 3.05, 0.5);
    arrowR(s, sx + sw + 0.06, 5.1, 0.5);
    await keyMsg(s, "LuLayers", C.accent3, "기술 스택(안): TypeScript · Next.js(PWA) · PostgreSQL · PaddleOCR — 기업부설연구소 표준이 있으면 그것을 우선합니다");
    s.addNotes("시스템 구성입니다. 화면은 보직자용 모바일 웹과 담당자용 검토 콘솔 두 가지이고, 사내 앱 서버 하나가 둘을 함께 제공합니다. 서버 안에는 업무 규칙과 상태 관리, 알림 스케줄러, 사내 설치형 OCR 엔진, 사진 저장소가 있습니다. 장소 검색, 경로, 알림 채널, 그룹웨어 연동은 모두 어댑터로 분리해서, 서비스를 바꾸거나 연동 방식이 정해져도 핵심 코드는 그대로 유지됩니다. 기술 스택은 제안이며 기업부설연구소 표준이 있으면 그것을 따릅니다.");
  }

  // 3-2 그룹웨어 등록 방식
  {
    const s = newContent("03 구현 방안", "3-2  GROUPWARE REGISTRATION", "그룹웨어 등록 방식", "일지 작성자는 정산 담당자 — 담당자 계정 기준으로, 사람이 저장하는 방식부터 단계적으로 자동화합니다");
    const g = 0.25, w = (CW - 3 * g) / 4;
    const opts = [
      ["C1", "복사 도우미", "LuClipboardCopy", "1차 파일럿 기본", "콘솔이 입력 순서대로\n값 정리 → 담당자가\n붙여넣기 · 저장", "즉시 적용, 보안 부담 없음", "화면 조작은 담당자가", 4, 1, true],
      ["C2", "자동 채우기", "LuPuzzle", "효과 확인 후", "담당자 PC 확장이\n일지 화면에 값을 채움\n저장은 담당자가 클릭", "권한 위임 불필요", "확장 설치 승인 · 화면 확인", 3, 2],
      ["A", "공식 API", "LuPlug", "가능 시 최우선", "그룹웨어 제공 API로\n등록 — 담당자는\n'확정'만 누름", "가장 안정적, 완전 자동", "API 제공 여부 · 일정 확인", 4, 4],
      ["B", "화면 자동화", "LuBot", "A 불가 시 검토", "서버 자동 브라우저가\n담당자 대신\n입력 · 저장", "그룹웨어 수정 없이 자동", "계정 위임 보안 승인,\n화면 변경 점검", 2, 4],
    ];
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + g);
      const [code, title, ic, tag, how, pro, con, stab, auto, hl] = opts[i];
      if (hl) card(s, x, 2.0, w, 3.92, { line: { color: C.accent1, width: 1.5 }, name: "opt" });
      else card(s, x, 2.0, w, 3.92, { name: "opt" });
      await iconSq(s, ic, x + 0.22, 2.2, 0.48, hl ? C.accent1 : C.text2);
      txt(s, [run(code + "  ", { color: hl ? C.accent1 : C.text1 }), run(title, { color: C.text2 })], { x: x + 0.82, y: 2.2, w: w - 0.95, h: 0.48, fontSize: 15.5, bold: true, valign: "middle" });
      pill(s, tag, x + 0.22, 2.84, 1.45, 0.28, hl ? { fill: C.accent1, fs: 10.5 } : { fill: C.background2, color: C.text1, fs: 10.5 });
      txt(s, how, { x: x + 0.22, y: 3.24, w: w - 0.37, h: 0.66, fontSize: 12, color: C.text2 });
      txt(s, [run("장점  ", { bold: true, color: C.accent5 }), run(pro)], { x: x + 0.22, y: 4.02, w: w - 0.37, h: 0.45, fontSize: 12 });
      txt(s, [run("전제  ", { bold: true, color: C.accent6 }), run(con)], { x: x + 0.22, y: 4.5, w: w - 0.37, h: 0.5, fontSize: 12 });
      const dots = (label, n, y) => {
        txt(s, label, { x: x + 0.22, y, w: 0.85, h: 0.25, fontSize: 11.5, valign: "middle" });
        for (let k = 0; k < 4; k++) s.addShape(S.OVAL, { x: x + 1.1 + k * 0.27, y: y + 0.03, w: 0.18, h: 0.18, fill: { color: k < n ? C.accent1 : C.background2 }, line: { type: "none" }, objectName: nm("dot") });
      };
      dots("안정성", stab, 5.2);
      dots("자동화", auto, 5.52);
    }
    await keyMsg(s, "LuFlag", C.accent1, "권고: 1차 파일럿은 C1로 시작 → 효과 확인 후 A 가능 여부 확인 → 불가 시 C2 · B 중 선택 (C1은 상시 대체 경로)");
    s.addNotes("그룹웨어 등록 방식입니다. 일지 작성자가 정산 담당자이기 때문에 담당자 계정 기준으로 설계했습니다. C1 복사 도우미는 콘솔이 그룹웨어 입력 순서대로 값을 정리해 주고 담당자가 붙여넣고 저장하는 방식으로, 바로 적용할 수 있고 보안 부담이 없습니다. C2는 담당자 PC 브라우저 확장이 열린 일지 화면에 값을 채워 주고 저장은 담당자가 누르는 방식이라 권한 위임이 필요 없습니다. A 공식 API는 가장 안정적이지만 제공 여부를 기업부설연구소에서 확인해야 하고, B 화면 자동화는 계정 위임에 대한 보안 승인이 필요합니다. 1차 파일럿은 C1으로 시작하고, 효과를 확인한 뒤 A를 확인하고, 안 되면 C2나 B 중에서 고르는 순서를 권고드립니다.");
  }

  // 3-3 OCR 엔진 · 무료 옵션
  {
    const s = newContent("03 구현 방안", "3-3  OCR ENGINE", "OCR 엔진 선정 — 무료 옵션 검토", "무료로 쓸 수 있는 방법이 있습니다 — 사내 설치형 오픈소스를 기본으로, 정확도가 부족한 항목만 보완합니다");
    const hlRow = { fill: { color: C.accent5, transparency: 92 } };
    const J = (t, c) => ({ text: t, options: { fontSize: 11, bold: true, color: c, valign: "middle" } });
    const D = (t, o = {}) => TD(t, { fontSize: 11, ...o });
    const rows = [
      [TH("구분", { fontSize: 12 }), TH("후보", { fontSize: 12 }), TH("무료 범위", { fontSize: 12 }), TH("장점", { fontSize: 12 }), TH("유의사항", { fontSize: 12 }), TH("판단", { fontSize: 12 })],
      [D("사내 설치\n(오픈소스)", { bold: true, color: C.text2, ...hlRow }), D("PaddleOCR (PP-OCRv5)\nTesseract (kor)", { color: C.text2, ...hlRow }), D("무료\n(Apache-2.0 등)", hlRow), D("사진 외부 전송 없음\n사용량 제한 없음", hlRow), D("서버 운영 필요\n계기판 숫자 정확도 실측", hlRow), { text: "기본안", options: { fontSize: 11.5, bold: true, color: C.accent5, valign: "middle", ...hlRow } }],
      [D("클라우드\n무료 이용량", { bold: true, color: C.text2 }), D("Azure AI Vision Read", { color: C.text2 }), D("월 5,000건"), D("한국어 인식\n부서 사용량에 충분"), D("사진 외부 전송\n→ 보안성 검토"), J("보완 후보", C.accent1)],
      [D("클라우드\n무료 이용량", { bold: true, color: C.text2 }), D("Google Cloud Vision", { color: C.text2 }), D("월 1,000건"), D("한국어 인식, 구축 간단"), D("외부 전송, 초과 시\n1,000건당 $1.5"), J("보완 후보", C.accent1)],
      [D("국내 상용", { bold: true, color: C.text2 }), D("네이버 CLOVA OCR\n(영수증 특화)", { color: C.text2 }), D("종량제\n(요금 확인 필요)"), D("영수증 항목 추출"), D("유료 가능성, 외부 전송"), J("영수증 보완", C.text2)],
      [D("생성형 AI", { bold: true, color: C.text2 }), D("Vision LLM (Claude 등)", { color: C.text2 }), D("없음\n(장당 약 $0.02)"), D("ODO / TRIP 구분 등\n맥락 판단 우수"), D("유료, 외부 전송"), J("정확도 보완", C.text2)],
      [D("사용 부적합", { bold: true, color: C.accent6 }), D("Gemini API 무료 등급\nOCR.space 무료", { color: C.text2 }), D("무료"), D("—"), D("입력이 제품 개선에 쓰일 수 있음\n제3자 · 해외 서버"), J("제외", C.accent6)],
    ];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [1.45, 2.35, 1.7, 2.3, 2.83, 1.503], rowH: [0.4, 0.52, 0.5, 0.5, 0.5, 0.5, 0.52], margin: [0.03, 0.12, 0.03, 0.12] });
    txt(s, "※ 무료 범위는 2026년 12월 각 공식 요금 페이지 기준이며 착수 시 재확인합니다. 클라우드는 무료 이용량이라도 사진이 외부로 전송되므로 보안성 검토 대상입니다.", { x: MX, y: 5.56, w: CW, h: 0.36, fontSize: 10.5, valign: "middle" });
    await keyMsg(s, "LuScanLine", C.accent5, "담당자가 모든 값을 사진과 대조하므로 OCR은 '입력 보조' — 무료 사내 엔진으로 시작해 실측 정확도로 판단합니다");
    s.addNotes("OCR에 무료 API가 없느냐는 질문에 대한 답입니다. 있습니다. 가장 권하는 것은 사내 서버에 설치하는 오픈소스 OCR입니다. PaddleOCR은 한국어 인식 모델을 제공하고 상업적으로도 쓸 수 있는 라이선스여서, 비용이 들지 않고 사진이 밖으로 나가지 않습니다. 다만 계기판 숫자처럼 까다로운 사진은 실제로 찍은 사진으로 정확도를 확인해야 합니다. 클라우드 무료 이용량도 있습니다. Azure는 월 5천 건, Google Vision은 월 1천 건까지 무료라 부서 사용량에는 충분하지만, 사진이 외부로 나가므로 보안성 검토가 필요합니다. Gemini 무료 등급은 입력이 제품 개선에 쓰일 수 있어 제외했습니다. 무엇보다 이번 설계에서는 담당자가 모든 값을 사진과 대조하기 때문에 OCR이 완벽할 필요가 없습니다. 무료 사내 엔진으로 시작하고, 부족한 항목만 보완하겠습니다.");
  }

  // 3-4 외부 서비스·비용
  {
    const s = newContent("03 구현 방안", "3-4  EXTERNAL SERVICES", "외부 서비스 선정 및 비용", "기본안 운영비는 0원 — 지도 · 경로 API는 무료 이용량, OCR은 사내 설치 엔진을 씁니다");
    const g = { color: C.text1 };
    const rows = [
      [TH("기능"), TH("기본안"), TH("대체안"), TH("무료 이용량 / 비용"), TH("비고")],
      [TD("장소 검색", { bold: true, color: C.text2 }), TD("Kakao Local 키워드 검색"), TD("네이버 지역 검색"), TD("무료 쿼터 내 사용"), TD("응답 데이터 저장 제한 정책 확인")],
      [TD("자동차 경로\n(검토 참고값)", { bold: true, color: C.text2 }), TD("카카오모빌리티 길찾기"), TD("네이버 Directions 5"), TD("카카오 일 10,000건\n네이버 월 60,000건 (무료)"), TD("카카오는 사용 권한\n신청이 필요할 수 있음")],
      [TD("대중교통 경로", g), TD("ODsay — 사용 안 함", g), TD("—", g), TD("—", g), TD("자동차 주행거리 산출에 부적합", g)],
      [TD("OCR 3종", { bold: true, color: C.text2 }), TD("사내 설치 PaddleOCR"), TD("Azure Read 무료 등급\nVision LLM"), TD("0원 (사내 서버 자원)", { bold: true, color: C.accent1 }), TD("실측 정확도로\n보완 엔진 결정")],
      [TD("알림", { bold: true, color: C.text2 }), TD("사내 메신저 · 메일"), TD("문자(SMS, 유료)"), TD("0원 (사내 채널)", { bold: true, color: C.accent1 }), TD("채널은 기업부설연구소와 협의")],
    ];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [2.3, 2.3, 2.5, 2.45, 2.583], rowH: [0.42, 0.5, 0.62, 0.45, 0.62, 0.5] });
    const tiles = [["LuWallet", C.accent5, "0원", "기본안 월 운영비", "API 무료 이용량 + 사내 OCR"], ["LuScanLine", C.accent2, "~1,320장", "월 OCR 처리 사진 (최대)", "차량 10대 가정 · 사내 처리"]];
    for (let i = 0; i < 2; i++) {
      const x = MX + i * 3.3;
      card(s, x, 5.25, 3.05, 1.45, { name: "tile" });
      await iconSq(s, tiles[i][0], x + 0.22, 5.43, 0.44, tiles[i][1]);
      txt(s, tiles[i][2], { x: x + 0.8, y: 5.38, w: 2.2, h: 0.55, fontSize: 24, bold: true, color: tiles[i][1], valign: "middle" });
      txt(s, [run(tiles[i][3], { bold: true, color: C.text2, breakLine: true }), run(tiles[i][4], { fontSize: 11.5 })], { x: x + 0.22, y: 5.98, w: 2.7, h: 0.62, fontSize: 13 });
    }
    panel(s, 7.2, 5.25, XR - 7.2, 1.45, { name: "assume" });
    txt(s, [
      run("산정 가정", { bold: true, color: C.text2, breakLine: true }),
      run("부서 차량 3~10대 × 일 2회 × 월 22일, 운행당 사진 2~3장 · 경로 호출 1회(월 최대 약 440건). 보완 엔진으로 Vision LLM을 쓰면 월 최대 약 $26, Azure Read 무료 등급이면 0원입니다. 무료 이용량은 2026년 12월 기준이며 착수 시 재확인합니다."),
    ], { x: 7.45, y: 5.35, w: XR - 7.45 - 0.25, h: 1.25, fontSize: 11.5, valign: "middle" });
    s.addNotes("외부 서비스와 비용입니다. 기본안 기준 월 운영비는 0원입니다. 장소 검색과 자동차 경로는 무료 이용량이 충분하고, 경로는 이제 입력값이 아니라 담당자 검토용 참고값으로만 씁니다. OCR은 사내 설치 엔진이라 별도 비용이 없고, 알림도 사내 메신저나 메일을 쓰면 비용이 없습니다. 차량 10대를 가정해도 월 사진은 최대 1,300장 수준이어서, 정확도 때문에 보완 엔진을 쓰더라도 Azure 무료 범위 안이거나 Vision LLM 기준 월 26달러 정도입니다.");
  }

  // 3-5 보안·리스크
  {
    const s = newContent("03 구현 방안", "3-5  SECURITY & RISK", "보안 · 리스크 대응", "사진은 사내에서 처리하고, 어떤 장애가 나도 담당자가 직접 처리할 수 있는 경로를 항상 남겨 둡니다");
    card(s, MX, 2.0, 4.65, 4.62, { name: "sec" });
    await iconSq(s, "LuShieldCheck", MX + 0.25, 2.2, 0.5, C.text2);
    txt(s, "보안 · 개인정보", { x: MX + 0.9, y: 2.2, w: 3.5, h: 0.5, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const secs = [
      ["LuLock", "사진은 사내에서 판독 (기본안)", "외부 OCR은 보안성 검토 후에만"],
      ["LuEyeOff", "외부 전송 시 위치정보(GPS) 제거", "데이터를 학습에 쓰는 무료 등급 제외"],
      ["LuTimer", "사진은 등록 후 90일 보관 · 자동 삭제", "원본 기록은 그룹웨어 첨부로 보존"],
      ["LuKeyRound", "그룹웨어 비밀번호 미저장", "확정자 · 수정 · 알림 이력 감사 기록"],
    ];
    let y = 2.95;
    for (const [ic, a, b] of secs) {
      await iconDot(s, ic, MX + 0.28, y + 0.04, 0.4, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 12 })], { x: MX + 0.85, y, w: 3.65, h: 0.75, fontSize: 13.5 });
      y += 0.88;
    }
    const risks = [
      ["보직자 참여 저조", "QR · 30초 흐름, 자동 리마인드, 대리 접수 허용"],
      ["사진 흐림 · 판독 실패", "담당자가 사진 보고 입력, 필요 시 보완 요청 알림"],
      ["지하주차장 통신 불가", "기기에 임시 보관 → 통신 복구 시 자동 업로드"],
      ["그룹웨어 연동 지연 · 불가", "입력 도우미(C1)로 먼저 효과, 연동 확정 후 전환"],
      ["알림 피로 · 오발송", "접수 즉시 중단, 야간 발송 금지, 같은 운행 최대 2회"],
      ["무료 이용량 정책 변경", "사내 OCR 기본, 경로 API 이중화 · 사용량 모니터링"],
    ];
    const rows = [[TH("리스크"), TH("대응")], ...risks.map(([a, b]) => [TD(a, { bold: true, color: C.text2, fontSize: 12.5 }), TD(b, { fontSize: 12.5 })])];
    table(s, rows, { x: 5.55, y: 2.0, w: XR - 5.55, colW: [2.55, XR - 5.55 - 2.55], rowH: [0.42, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7] });
    s.addNotes("보안과 리스크입니다. 기본안에서는 사진을 사내 OCR로 판독하기 때문에 외부로 나가지 않습니다. 외부 OCR을 보완으로 쓰는 경우에도 보안성 검토 후에만 쓰고, 위치정보를 지운 뒤 전송하며, 입력 데이터를 학습에 쓰는 무료 등급은 제외합니다. 사진은 그룹웨어에 첨부된 뒤 90일 보관 후 자동 삭제합니다. 리스크 중 가장 중요한 것은 보직자 참여입니다. 그래서 QR로 30초 안에 끝나는 흐름과 자동 리마인드, 대리 접수를 두었고, 알림은 접수하면 바로 멈추고 야간에는 보내지 않습니다.");
  }

  // =====================================================================
  // SECTION 04
  // =====================================================================
  pres.addSection({ title: "04 추진 계획" });
  sectionSlide("04 추진 계획", "SECTION", "04", "추진 계획", "추진 일정  ·  역할 분담  ·  기대효과  ·  결론 및 의사결정 요청", TOC, 3);

  // 4-1 추진 일정
  {
    const s = newContent("04 추진 계획", "4-1  ROADMAP", "추진 일정 — 2단계 파일럿", "1차 파일럿(W7~8)에서 '확인 · 연락' 감소를 먼저 검증하고, 판독 · 연동을 더해 2차 파일럿(W12~14)으로 확대합니다");
    const gx = 3.75, gw = XR - gx, weeks = 14, ww = gw / weeks;
    const top = 1.98, rh = 0.46, n = 9;
    for (let k = 0; k < weeks; k++) {
      txt(s, `W${k + 1}`, { x: gx + k * ww, y: top, w: ww, h: 0.3, fontSize: 11, bold: true, align: "center", valign: "middle" });
      if (k % 2 === 0) card(s, gx + k * ww, top + 0.34, ww, rh * n, { fill: C.background2, line: false, r: 0, name: "wk" });
    }
    const phases = [
      ["0", "하네스 구축", [[1, 1, "main"]]],
      ["1", "도메인 코어", [[2, 2, "main"]]],
      ["2", "보직자 접수 화면", [[3, 4, "main"]]],
      ["3", "담당자 검토 콘솔", [[4, 5, "main"]]],
      ["4", "알림 · 누락 추적", [[6, 6, "main"], [7, 8, "pilot", "1차 파일럿"]]],
      ["5", "사진 판독 (사내 OCR)", [[4, 6, "prep", "엔진 설치 · 샘플 평가"], [7, 8, "main"]]],
      ["6", "예상 거리 (경로)", [[9, 9, "main"]]],
      ["7", "그룹웨어 등록 고도화", [[1, 8, "prep", "기업부설연구소 연동 협의 · 보안성 검토"], [9, 10, "main"]]],
      ["8", "2차 파일럿", [[11, 11, "main"], [12, 14, "pilot", "2차 파일럿 (2~4주)"]]],
    ];
    for (let i = 0; i < phases.length; i++) {
      const y = top + 0.34 + i * rh;
      const [no, name, bars] = phases[i];
      badge(s, no, MX, y + 0.08, 0.3, { fs: 11, fill: C.text2 });
      txt(s, name, { x: MX + 0.45, y, w: gx - MX - 0.5, h: rh, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      for (const [a, b, kind, label] of bars) {
        const bx = gx + (a - 1) * ww + 0.04, bw = (b - a + 1) * ww - 0.08;
        if (kind === "main") card(s, bx, y + 0.09, bw, rh - 0.18, { fill: C.accent1, line: false, r: 0.05, name: "bar" });
        else if (kind === "pilot") pill(s, label, bx, y + 0.09, bw, rh - 0.18, { fill: C.accent2, fs: 11, r: 0.05 });
        else pill(s, label, bx, y + 0.09, bw, rh - 0.18, { fill: C.accent1, transparency: 85, color: C.accent1, fs: 11, r: 0.05 });
        if (kind === "main") s.addShape(S.DIAMOND, { x: bx + bw - 0.09, y: y + 0.125, w: 0.2, h: 0.21, fill: { color: C.text2 }, line: { color: C.background1, width: 0.75 }, objectName: nm("gate") });
      }
    }
    const ly = top + 0.34 + n * rh + 0.12;
    s.addShape(S.DIAMOND, { x: MX, y: ly + 0.06, w: 0.2, h: 0.21, fill: { color: C.text2 }, line: { type: "none" }, objectName: nm("legend") });
    txt(s, "완료 조건(Gate) 통과 후 다음 단계", { x: MX + 0.3, y: ly, w: 2.8, h: 0.32, fontSize: 12, valign: "middle" });
    card(s, 3.8, ly + 0.07, 0.45, 0.2, { fill: C.accent1, transparency: 85, line: false, r: 0.04, name: "legend" });
    txt(s, "병행 준비 작업", { x: 4.35, y: ly, w: 1.4, h: 0.32, fontSize: 12, valign: "middle" });
    card(s, 5.85, ly + 0.07, 0.45, 0.2, { fill: C.accent2, line: false, r: 0.04, name: "legend" });
    txt(s, "파일럿", { x: 6.4, y: ly, w: 0.8, h: 0.32, fontSize: 12, valign: "middle" });
    txt(s, "※ 1인 개발 + Claude Code 기준 추정 · 7단계는 연동 협의에 따라 변동", { x: 7.3, y: ly, w: XR - 7.3, h: 0.32, fontSize: 11, valign: "middle", align: "right" });
    s.addNotes("추진 일정입니다. 첫 주에 하네스, 즉 자동 테스트와 모의 그룹웨어 환경을 먼저 만들고, 도메인 규칙, 보직자 접수 화면, 담당자 검토 콘솔, 알림과 누락 추적 순서로 6주차까지 구축합니다. 여기까지만 해도 판독 없이 담당자가 사진을 보고 입력하는 방식으로 운영할 수 있기 때문에, 7~8주차에 1차 파일럿을 해서 확인·연락이 실제로 줄어드는지 먼저 검증합니다. 이 기간에 쌓이는 실제 사진과 담당자 확정값이 OCR 정확도 평가 자료가 됩니다. 이후 판독, 예상 거리, 그룹웨어 등록 고도화를 더해 12주차부터 2차 파일럿을 운영합니다. 그룹웨어 연동 협의와 보안성 검토는 초기부터 병행해야 합니다.");
  }

  // 4-2 역할 분담·인계
  {
    const s = newContent("04 추진 계획", "4-2  ROLES & HANDOVER", "역할 분담 및 인계", "기업부설연구소가 주관해 구축 · 운영하고, GA센터 1팀과 보직자가 파일럿에 참여합니다");
    const roles = [
      ["LuFlaskConical", C.accent1, "기업부설연구소", "주관", "하네스 구축 · 개발 · 운영\n그룹웨어 연동 · 알림 채널 협의\n보안성 검토 대응"],
      ["LuFileText", C.text2, "BPO지원그룹", "기획 · 설계", "설계안 · 작업지시서 작성\n현행 기준값 측정 · 자료 확보\n파일럿 효과 분석"],
      ["LuClipboardCheck", C.accent4, "GA센터 1팀", "차량 정산 담당", "검토 콘솔 사용 · 확정 · 등록\n차량 · 주차장(층) 정보 제공\n현행 업무 기준값 제공"],
      ["LuUsers", C.accent2, "보직자", "운행자", "반납 시 QR 접수 (30초)\n파일럿 참여 · 피드백"],
    ];
    const rw = (7.0 - 0.3) / 2, rhh = 2.2;
    for (let i = 0; i < 4; i++) {
      const x = MX + (i % 2) * (rw + 0.3), y = 2.0 + Math.floor(i / 2) * (rhh + 0.25);
      if (i === 0) card(s, x, y, rw, rhh, { fill: C.accent1, transparency: 94, line: { color: C.accent1, width: 1 }, name: "role" });
      else card(s, x, y, rw, rhh, { name: "role" });
      await iconSq(s, roles[i][0], x + 0.25, y + 0.25, 0.5, roles[i][1]);
      txt(s, [run(roles[i][2], { bold: true, color: C.text2, fontSize: 15, breakLine: true }), run(roles[i][3], { bold: true, color: roles[i][1], fontSize: 11.5 })], { x: x + 0.88, y: y + 0.2, w: rw - 1.0, h: 0.6, valign: "middle" });
      txt(s, roles[i][4], { x: x + 0.3, y: y + 0.95, w: rw - 0.5, h: 1.1, fontSize: 13, paraSpaceAfter: 3 });
    }
    const kx = 7.9, kw = XR - kx;
    card(s, kx, 2.0, kw, 4.65, { fill: C.text2, line: false, name: "package" });
    txt(s, "인계 패키지", { x: kx + 0.3, y: 2.18, w: kw - 0.6, h: 0.4, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
    const pk = [
      ["1", "설계 보고서 (본 문서)", "배경 · 설계 · 등록 방안 · 일정"],
      ["2", "Claude Code 작업지시서 (.md)", "하네스부터 단계별 완료 조건,\n업무 규칙 22개 · 연동 인터페이스 · OCR 평가"],
      ["3", "그룹웨어 화면 · 현행 기준값", "확보 후 작업지시서에 반영"],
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
    s.addNotes("역할 분담입니다. 기업부설연구소가 주관 부서로서 이 작업지시서를 Claude Code에 넣어 하네스부터 단계적으로 구축하고, 그룹웨어 연동과 알림 채널 협의, 보안성 검토 대응을 맡습니다. 저희 BPO지원그룹은 설계와 작업지시서를 만들고, 파일럿 전에 현행 연락 건수 같은 기준값을 측정하고 효과를 분석합니다. GA센터 1팀 정산 담당자는 검토 콘솔의 실제 사용자로서 확정과 등록을 하고, 차량과 주차장 층 정보를 제공해 주셔야 합니다. 보직자분들은 반납 때 30초 접수와 피드백으로 참여합니다.");
  }

  // 4-3 기대효과·KPI
  {
    const s = newContent("04 추진 계획", "4-3  EXPECTED IMPACT", "기대효과 및 성과지표", "파일럿에서 여섯 가지 지표로 효과를 검증하고, 목표치는 현행 측정 후 확정합니다");
    const effects = [
      ["LuPhoneOff", C.accent1, "확인 · 연락 제거", "담당자 연락은 미접수 예외만\n보직자 응대 부담도 감소"],
      ["LuShieldCheck", C.accent2, "구조로 보장하는 품질", "누락 · 누계 오류를 시스템이 차단\n담당자 교체 · 부재에도 동일"],
      ["LuSquareParking", C.accent3, "차량 찾기 · 증빙 관리", "층까지 주차 위치 자동 공유\n사진 증빙 중앙 보관"],
    ];
    let y = 2.0;
    for (const [ic, c, a, b] of effects) {
      card(s, MX, y, 4.85, 1.22, { name: "effect" });
      await iconSq(s, ic, MX + 0.25, y + 0.33, 0.56, c);
      txt(s, [run(a, { bold: true, fontSize: 16, color: C.text2, breakLine: true }), run(b, { fontSize: 12.5 })], { x: MX + 1.05, y: y + 0.12, w: 3.65, h: 0.98, valign: "middle" });
      y += 1.34;
    }
    const k = [
      ["담당자 확인 · 연락 건수", "월간 연락 건수 vs 현행", "90% 이상 감소"],
      ["반납 후 24시간 내 접수율", "접수 시각 − 예약 종료", "95% 이상"],
      ["반납 → 일지 등록 기간", "등록일 − 운행일", "1영업일 이내"],
      ["담당자 1건 처리 시간", "콘솔 열람 ~ 등록 완료", "1분 이내"],
      ["도착누계 오류", "출발누계 역전 · 정정 건수", "0건"],
      ["층 포함 주차 위치 기재율", "층 · 기둥 모두 기재 비율", "100%"],
    ];
    const rows = [[TH("지표"), TH("측정 방법"), TH("목표(안)")], ...k.map(([a, b, c]) => [TD(a, { bold: true, color: C.text2, fontSize: 13 }), TD(b), TD(c, { bold: true, color: C.accent1, fontSize: 13 })])];
    table(s, rows, { x: 5.75, y: 2.0, w: XR - 5.75, colW: [2.45, XR - 5.75 - 2.45 - 1.6, 1.6], rowH: [0.42, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56] });
    await keyMsg(s, "LuChartColumn", C.accent1, "현행 기준값(월 연락 건수 · 등록 소요일)은 1차 파일럿 전 2주간 GA센터 1팀과 함께 측정합니다");
    s.addNotes("기대효과와 성과지표입니다. 가장 큰 효과는 담당자의 확인·연락이 사라지는 것입니다. 담당자가 연락하는 경우는 알림 두 번에도 접수가 없는 예외뿐이고, 보직자분들의 응대 부담도 줄어듭니다. 또 누락과 누계 오류를 사람이 아니라 시스템이 막기 때문에, 담당자가 바뀌거나 부재해도 같은 품질이 유지됩니다. 지표는 여섯 가지로, 연락 건수, 24시간 내 접수율, 등록까지 걸리는 기간, 담당자 처리 시간, 누계 오류, 층을 포함한 주차 위치 기재율입니다. 현재 기준값이 없기 때문에 1차 파일럿 전 2주간 GA센터 1팀과 함께 측정하고, 목표치는 그 결과로 확정하겠습니다.");
  }

  // 4-4 결론 및 의사결정 요청 (dark)
  {
    const s = newContent("04 추진 계획", "4-4  CONCLUSION", "결론 및 의사결정 요청", "보직자는 사진만, 확인 · 연락은 시스템이, 확정은 담당자가 — 승인해 주시면 바로 인계하겠습니다", true);
    card(s, MX, 2.0, CW, 1.3, { fill: C.background1, transparency: 92, line: false, r: 0.14, name: "quote" });
    txt(s, "“", { x: 0.85, y: 1.98, w: 0.6, h: 0.8, fontSize: 54, bold: true, color: C.accent1 });
    txt(s, "운행 기록을 '사람이 챙기는 구조'에서 '시스템이 챙기는 구조'로 —\n보직자는 현장에서 사진만, 누락은 시스템이 추적하고, 확정은 정산 담당자가 합니다", { x: 1.5, y: 2.0, w: 11.0, h: 1.3, fontSize: 18, bold: true, color: C.background1, valign: "middle", paraSpaceAfter: 4 });
    txt(s, "의사결정 요청", { x: MX, y: 3.55, w: 4, h: 0.34, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
    const items = [
      ["LuFlaskConical", "기업부설연구소 주관", "추진 승인, 설계안 ·\n작업지시서 인계 · 담당 지정"],
      ["LuUsers", "GA센터 1팀 참여", "검토 콘솔 사용, 차량 ·\n주차장 정보 · 기준값 제공"],
      ["LuShieldCheck", "OCR · 알림 방식", "사내 무료 OCR 우선,\n알림 채널 · 보안성 검토"],
      ["LuCar", "1차 파일럿 범위", "부서 차량 전체 · 2주,\n판독 없이 수집 · 추적부터"],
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
    txt(s, [run("다음 단계   ", { bold: true, color: C.accent1 }), run("현행 기준값 측정 · 그룹웨어 화면 확보  →  작업지시서 v0.3  →  기업부설연구소 인계 · 하네스 구축 착수", { color: C.background1 })], { x: MX, y: 6.3, w: CW, h: 0.4, fontSize: 14, valign: "middle" });
    s.addNotes("결론입니다. 운행 기록을 사람이 챙기는 구조에서 시스템이 챙기는 구조로 바꾸는 것이 핵심입니다. 보직자는 현장에서 사진만 남기고, 누락은 시스템이 추적하며, 확정은 정산 담당자가 합니다. 결정이 필요한 사항은 네 가지입니다. 첫째, 기업부설연구소 주관으로 추진하는 것에 대한 승인과 담당 지정. 둘째, GA센터 1팀의 파일럿 참여와 기준 자료 제공. 셋째, OCR은 사내 무료 엔진을 우선하는 방향과 알림 채널, 보안성 검토. 넷째, 1차 파일럿 범위로 부서 차량 전체를 2주간, 판독 없이 수집과 추적부터 시작하는 것입니다. 승인해 주시면 현행 기준값과 그룹웨어 화면을 확보해 작업지시서를 보완한 뒤 기업부설연구소에 인계하겠습니다.");
  }

  // =====================================================================
  // 부록
  // =====================================================================
  pres.addSection({ title: "부록" });
  sectionSlide("부록", "APPENDIX", "A", "부록 · 상세 설계", "상태 흐름  ·  업무 규칙  ·  필드 매핑  ·  확인 필요 사항",
    [["A1", "운행 상태 흐름 · 데이터"], ["A2", "업무 검증 규칙 22개"], ["A3", "그룹웨어 필드 매핑"], ["A4", "확인 필요 사항 · 미결정"]], -1);

  // A1
  {
    const s = newContent("부록", "A1  STATE & DATA", "운행 상태 흐름과 데이터 구성", "운행 건은 예약 동기화부터 그룹웨어 등록까지 상태로 관리하고, 모든 변경과 알림을 기록합니다");
    const cw = 1.75, gap = (CW - 5 * cw) / 4, ch = 0.8;
    const st = [["RESERVED", "예약됨"], ["AWAITING_INPUT", "접수 대기"], ["REVIEW", "검토 대기"], ["CONFIRMED", "확정"], ["REGISTERED", "등록 완료"]];
    const xs = st.map((_, i) => MX + i * (cw + gap));
    for (let i = 0; i < 5; i++) {
      card(s, xs[i], 2.0, cw, ch, { fill: i === 4 ? C.accent5 : C.text2, line: false, name: "state" });
      txt(s, [run(st[i][1], { bold: true, fontSize: 14, color: C.background1, breakLine: true }), run(st[i][0], { fontSize: 10, color: C.background2 })], { x: xs[i], y: 2.05, w: cw, h: ch - 0.1, align: "center", valign: "middle" });
      if (i < 4) arrowR(s, xs[i] + cw + 0.06, 2.4, gap - 0.12);
    }
    const lab = ["예약 종료", "접수 · 판독", "담당자 확정", "등록"];
    for (let i = 0; i < 4; i++) txt(s, lab[i], { x: xs[i] + cw + 0.02, y: 2.06, w: gap - 0.04, h: 0.28, fontSize: 10, align: "center" });
    const by = 3.25;
    const sub = (i, title, code, kind) => {
      if (kind === "warn") card(s, xs[i], by, cw, 0.65, { fill: C.accent4, transparency: 90, line: { color: C.accent4, width: 1 }, r: 0.1, name: "state" });
      else if (kind === "err") card(s, xs[i], by, cw, 0.65, { fill: C.accent6, transparency: 90, line: { color: C.accent6, width: 1 }, r: 0.1, name: "state" });
      else panel(s, xs[i], by, cw, 0.65, { r: 0.1, name: "state" });
      const col = kind === "warn" ? C.accent4 : kind === "err" ? C.accent6 : C.text2;
      txt(s, [run(title, { bold: true, color: col, breakLine: true }), run(code, { fontSize: 10 })], { x: xs[i], y: by, w: cw, h: 0.65, fontSize: 13, align: "center", valign: "middle" });
      arrowD(s, xs[i] + cw / 2, 2.82, 0.4);
    };
    sub(0, "미운행", "CANCELLED");
    sub(1, "알림", "1차 · 2차");
    sub(2, "보완 요청", "NEEDS_INFO", "warn");
    sub(3, "등록 실패", "FAILED", "err");
    txt(s, "재촬영 → 판독 후 검토 대기로", { x: xs[2] - gap + 0.04, y: by + 0.7, w: cw + gap, h: 0.28, fontSize: 10, align: "center" });
    txt(s, "재시도 또는 입력 도우미로 등록", { x: xs[4], y: by + 0.1, w: cw, h: 0.45, fontSize: 10.5, valign: "middle", align: "center" });
    arrowR(s, xs[3] + cw + 0.06, by + 0.325, gap - 0.12);

    txt(s, "주요 데이터", { x: MX, y: 4.25, w: 4, h: 0.34, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const ents = [
      ["사용자", "역할 · 소속 · 알림 채널"], ["차량", "차량번호 · 유종 · QR · 주차장"], ["주차장", "층 목록 · 기둥 표기 규칙"], ["예약", "그룹웨어 동기화 · 예약자 · 시간"], ["운행", "상태 · 접수자 · 누계 · 층 · 기둥"],
      ["사진 · 판독", "종류 · 촬영시각 · 엔진 · 결과 · 신뢰도"], ["주유 기록", "일시 · 금액 · 유종 · 승인번호"], ["알림", "종류 · 예정/발송 시각 · 채널 · 취소"], ["등록", "방식 · 상태 · 시도 횟수 · 중복방지 키"], ["감사 기록", "수행자 · 변경 전/후 · 시각"],
    ];
    const ew = (CW - 4 * 0.2) / 5, eh = 0.95;
    for (let i = 0; i < 10; i++) {
      const x = MX + (i % 5) * (ew + 0.2), y = 4.68 + Math.floor(i / 5) * (eh + 0.12);
      card(s, x, y, ew, eh, { name: "entity" });
      txt(s, [run(ents[i][0], { bold: true, color: C.text2, breakLine: true }), run(ents[i][1], { fontSize: 11 })], { x: x + 0.15, y: y + 0.1, w: ew - 0.25, h: eh - 0.18, fontSize: 13 });
    }
  }

  // A2
  {
    const s = newContent("부록", "A2  BUSINESS RULES", "업무 검증 규칙 22개", "수치 기준(100 km · 30% · 30만원 · 30분 등)은 설정값으로 분리해 파일럿 결과로 조정합니다 · 상세: 작업지시서 §6");
    const br = [
      ["BR-01", "도착누계 ≥ 출발누계", "확정 불가"], ["BR-02", "거리 = 도착누계 − 출발누계 (정수 km)", "—"], ["BR-03", "거리 상한: 시간당 100 km, 건당 1,000 km", "경고 · 사유"], ["BR-04", "판독–예상 거리 편차 > max(20 km, 30%)", "경고"], ["BR-05", "판독 불가 · 신뢰도 낮음 → 자동 채움 안 함", "담당자 입력"], ["BR-06", "예상 = 출발누계 + 경로거리 × 보정계수", "—"], ["BR-07", "경로 = 기지 → 경유지(≤5) → 목적지 → 기지", "입력 제한"], ["BR-08", "주차 = 주차장명 + 층(필수) + 기둥(표기 규칙)", "담당자 확인"], ["BR-09", "주유일시 → 날짜 / 시(00~23) / 분(00~59)", "—"], ["BR-10", "주유일시가 예약 시간 범위 밖", "경고"], ["BR-11", "주유금액 0원 초과 30만원 이하", "오류 · 경고"],
      ["BR-12", "영수증 유종 ≠ 차량 유종", "경고"], ["BR-13", "법인카드 끝 4자리 불일치 (목록 제공 시)", "경고"], ["BR-14", "예약당 일지 1건, 승인번호 중복 금지", "차단"], ["BR-15", "같은 차량은 운행 순서대로 확정", "경고"], ["BR-16", "사진 촬영시각이 예약 ±12시간 밖", "경고"], ["BR-17", "담당자 확정 전 등록 금지, 원값 · 확정값 기록", "차단"], ["BR-18", "접수 요건: 계기판 · 기둥 사진 + 층 선택", "접수 불가"], ["BR-19", "사용목적은 그룹웨어 옵션 중 선택", "선택 강제"], ["BR-20", "취소 영수증", "등록 불가"], ["BR-21", "리마인드: 종료+30분 · 익일 09시, 야간 금지", "—"], ["BR-22", "위치 공유: 같은 차량 다음 예약자에게만", "—"],
    ];
    const tw = (CW - 0.3) / 2;
    for (let h = 0; h < 2; h++) {
      const part = br.slice(h * 11, h * 11 + 11);
      const rows = [[TH("ID", { fontSize: 12 }), TH("규칙", { fontSize: 12 }), TH("위반 시", { fontSize: 12 })], ...part.map(([a, b, c]) => [TD(a, { bold: true, color: C.accent1, fontSize: 11 }), TD(b, { fontSize: 11, color: C.text2 }), TD(c, { fontSize: 11, color: c === "—" ? C.text1 : C.accent6, bold: c !== "—" })])];
      table(s, rows, { x: MX + h * (tw + 0.3), y: 2.0, w: tw, colW: [0.8, 3.85, tw - 4.65], rowH: [0.38, ...Array(11).fill(0.4)], margin: [0.03, 0.1, 0.03, 0.1] });
    }
  }

  // A3
  {
    const s = newContent("부록", "A3  FIELD MAPPING", "그룹웨어 필드 매핑", "그룹웨어 입력 필드별로 값의 출처와 변환 · 검증 규칙을 정리했습니다 — 모든 값은 정산 담당자가 확정합니다");
    const src = (t, kind) => ({ text: t, options: { fontSize: 11, valign: "middle", bold: true, color: kind === "ocr" ? C.accent1 : kind === "auto" ? C.text1 : kind === "user" ? C.accent5 : C.accent3, fill: kind === "ocr" ? { color: C.accent1, transparency: 90 } : undefined } });
    const m = [
      ["운행", "예약정보", "드롭다운 (최근 예약)", ["예약 동기화 · 자동 매칭", "app"], "담당자가 콘솔 기준으로 선택 · 등록"],
      ["운행", "운전자 · 부서 · 일시 · 출발누계", "자동 입력", ["그룹웨어 자동", "auto"], "운행 순서대로 확정 (BR-15)"],
      ["운행", "사용목적", "드롭다운", ["보직자 1탭 (예약 연동 시 자동)", "user"], "그룹웨어 옵션과 동기화"],
      ["운행", "목적지", "텍스트", ["보직자 칩 · 검색", "user"], "예약에 있으면 자동"],
      ["운행", "경유지", "텍스트", ["보직자 선택 (있을 때만)", "user"], "최대 5개, 구분자는 화면 확인 후"],
      ["운행", "도착누계(km)", "텍스트 (수기)", ["계기판 사진 판독", "ocr"], "≥ 출발누계, 예상 편차 · 상한 검증"],
      ["운행", "거리", "자동 계산", ["그룹웨어 자동", "auto"], "시스템도 동일 계산해 검증"],
      ["운행", "주차", "텍스트", ["주차장명 + 층 1탭 + 기둥 판독", "ocr"], "층 필수, 기둥 표기 규칙 검증"],
      ["주유대장", "주유일시", "날짜 / 시 / 분 드롭다운", ["영수증 판독 거래일시", "ocr"], "3개 값으로 분해, 예약 시간 검증"],
      ["주유대장", "주유금액", "텍스트", ["영수증 판독 결제 총액", "ocr"], "정수, 30만원 이하, 콤마 형식 확인"],
      ["주유대장", "지불방법", "기본값 '법인카드'", ["기본값 유지", "auto"], "카드 끝 4자리 검증 (선택)"],
      ["첨부", "사진추가", "수동 첨부", ["접수 사진 그대로", "app"], "계기판 · 기둥 · 영수증"],
    ];
    const rows = [[TH("섹션", { fontSize: 12 }), TH("필드", { fontSize: 12 }), TH("현행 입력 · 형식", { fontSize: 12 }), TH("To-Be 값 출처", { fontSize: 12 }), TH("변환 · 검증", { fontSize: 12 })], ...m.map(([a, b, c, [d, k], e]) => [TD(a, { fontSize: 11 }), TD(b, { bold: true, color: C.text2, fontSize: 11 }), TD(c, { fontSize: 11 }), src(d, k), TD(e, { fontSize: 11 })])];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [1.05, 2.55, 2.3, 2.85, 3.383], rowH: [0.38, ...Array(12).fill(0.36)], margin: [0.02, 0.1, 0.02, 0.1] });
    txt(s, [run("값 출처   ", { bold: true, color: C.text2 }), run("사진 판독", { bold: true, color: C.accent1 }), run("   ·   ", {}), run("보직자 선택", { bold: true, color: C.accent5 }), run("   ·   ", {}), run("시스템 자동", { bold: true, color: C.accent3 }), run("   ·   ", {}), run("그룹웨어 자동", { bold: true, color: C.text1 })], { x: 6.2, y: 0.42, w: XR - 6.2, h: 0.28, fontSize: 11, align: "right", valign: "middle" });
  }

  // A4
  {
    const s = newContent("부록", "A4  OPEN QUESTIONS", "확인 필요 사항과 미결정 사항", "아래 사항을 확인해 작업지시서에 반영하고, 미결정 사항은 기본 가정으로 시작해 결정 주체가 확정합니다");
    card(s, MX, 2.0, 5.6, 4.58, { name: "checklist" });
    await iconSq(s, "LuListChecks", MX + 0.25, 2.2, 0.48, C.accent1);
    txt(s, "확인 필요 사항 (조직 맥락)", { x: MX + 0.88, y: 2.2, w: 4.5, h: 0.48, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const items = [
      "차량 예약 주체 (보직자 본인 · 비서 · 담당자)",
      "담당자가 타인 예약 일지를 작성하는 화면 흐름",
      "부서 차량 대수 · 월 운행 건수 · 보직자 수",
      "현재 확인 · 연락 방식과 월 건수 (기준값)",
      "주차장별 층 구성 · 기둥 표기 체계",
      "주유 영수증 실물 제출 의무 여부",
      "보직자 휴대폰의 사내 시스템 접속 가능 여부",
    ];
    let y = 2.92;
    for (const t of items) {
      s.addShape(S.ROUNDED_RECTANGLE, { x: MX + 0.3, y: y + 0.07, w: 0.22, h: 0.22, rectRadius: 0.04, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.25 }, objectName: nm("checkbox") });
      txt(s, t, { x: MX + 0.7, y, w: 4.75, h: 0.36, fontSize: 13, color: C.text2, valign: "middle" });
      y += 0.5;
    }
    const d = [
      ["그룹웨어 등록 방식", "C1 도우미로 시작 → A 확인", "기업부설연구소"],
      ["예약 정보 읽기", "읽기 연동, 불가 시 목록 업로드", "기업부설연구소"],
      ["알림 채널", "사내 메신저, 불가 시 메일", "기업부설연구소"],
      ["OCR 엔진", "사내 PaddleOCR, 실측 후 보완", "기업부설연구소"],
      ["외부 API 사용", "지도 · 경로만, 승인 후", "보안성 검토 부서"],
      ["로그인 방식", "사내 SSO, 불가 시 메일 인증", "기업부설연구소"],
      ["사진 보관 기간", "90일", "GA센터 · 보안"],
      ["파일럿 대상", "부서 차량 전체, 1차 2주", "현업 · GA센터"],
    ];
    const rows = [[TH("미결정 사항", { fontSize: 12 }), TH("기본 가정", { fontSize: 12 }), TH("결정 주체", { fontSize: 12 })], ...d.map(([a, b, c]) => [TD(a, { bold: true, color: C.text2, fontSize: 11.5 }), TD(b, { fontSize: 11.5 }), TD(c, { color: C.accent1, bold: true, fontSize: 11.5 })])];
    table(s, rows, { x: 6.5, y: 2.0, w: XR - 6.5, colW: [1.95, XR - 6.5 - 1.95 - 1.65, 1.65], rowH: [0.42, ...Array(8).fill(0.52)], margin: [0.03, 0.1, 0.03, 0.1] });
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
