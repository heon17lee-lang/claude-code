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
    s.addNotes("업무차량 운행일지 자동화 설계안을 보고드립니다. 당 부서 업무차량은 스타리아 2대와 셀토스 1대이고, 일지는 GA센터 1팀 차량 정산 담당자가 작성합니다. 특히 보직자분들이 주로 쓰는 셀토스는 이용할 때마다 담당자가 연락해서 일지를 채우고 있습니다. 그 사이의 정보, 즉 계기판 누계와 주차 위치, 주유 영수증을 지금은 사람이 개인적으로 챙기고 전달하고 있습니다. 이번 설계의 핵심은 이것을 시스템이 챙기는 구조로 바꾸는 것입니다. 보직자는 반납할 때 차량 QR을 찍고 사진만 남기고, 누락은 시스템이 추적하며, 정산 담당자는 연락 대신 화면에서 확인하고 확정합니다. 구성은 사내 서버 없이 웹 호스팅, Supabase, n8n, OCR API를 쓰는 개별 프로젝트로 잡았습니다.");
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
    const stats = [["매 건 연락", "셀토스 이용마다 문의", C.accent4], ["개인 의존", "사진 · 메모는 개인 보관", C.text2], ["예약 없는 이용", "보직자 운행 기록 단서 없음", C.text2], ["층 누락", "주차 위치 모호 · 공유 안 됨", C.text2]];
    stats.forEach(([a, b, c], i) => {
      const x = 3.5 + i * 2.235;
      txt(s, a, { x, y: 2.08, w: 2.15, h: 0.46, fontSize: 22, bold: true, color: c, valign: "middle" });
      txt(s, b, { x, y: 2.54, w: 2.15, h: 0.28, fontSize: 12, valign: "middle" });
    });
    // 2) 설계
    panel(s, MX, 3.05, CW, 0.95, { name: "summary-row" });
    await rowLabel(3.05, 0.95, "LuCpu", "설계", "TO-BE");
    const flow = [["LuQrCode", C.accent1, "현장 접수", "QR · 사진 3장"], ["LuScanLine", C.accent2, "자동 판독", "OCR API · 검증"], ["LuBellRing", C.accent3, "누락 추적", "n8n 자동 알림"], ["LuUserCheck", C.accent4, "담당자 확정", "검토 · 등록"]];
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
    const nx = [["기업부설연구소 주관", "추진 승인 · 인계", "하네스부터 단계 구축"], ["2단계 파일럿", "1차: 수집 · 추적 (W7~8)", "2차: 판독 · 연동 (W12~)"], ["클라우드 구성", "호스팅 · Supabase · n8n", "월 약 10만원 · 보안 검토"]];
    for (let i = 0; i < 3; i++) {
      const x = 3.5 + i * 3.1;
      card(s, x, 5.34, 2.74, 0.95, { line: false, r: 0.1, name: "next-step" });
      badge(s, i + 1, x + 0.18, 5.44, 0.32);
      txt(s, nx[i][0], { x: x + 0.6, y: 5.44, w: 2.1, h: 0.32, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, nx[i][1] + "\n" + nx[i][2], { x: x + 0.6, y: 5.79, w: 2.1, h: 0.46, fontSize: 12 });
      if (i < 2) await stepArrow(s, x + 2.77, 5.67, 0.3);
    }
    txt(s, "※ 대상 차량 3대(스타리아 2 · 셀토스 1) · 1차 파일럿은 판독 없이 접수 · 알림 · 검토 콘솔만으로 '확인 · 연락' 감소 효과를 먼저 검증합니다\n※ 사내 서버 대신 개별 클라우드 구성(웹 호스팅 · Supabase · n8n · OCR API) — 사내 OCR 모델 연계는 장기 과제로 둡니다", { x: MX, y: 6.46, w: CW, h: 0.4, fontSize: 10, valign: "middle" });
    s.addNotes("요약입니다. 지금은 셀토스를 이용할 때마다 정산 담당자가 보직자에게 확인하거나 연락해서 일지를 작성하고, 계기판 사진이나 주차 메모는 운행한 분이 개인적으로 챙기고 있습니다. 보직자는 예약 없이 차량을 쓰기도 해서 운행 자체를 나중에 알게 되는 경우도 있습니다. 설계는 네 단계입니다. 보직자가 반납할 때 차량 QR로 사진을 접수하면, 시스템이 판독하고, 접수가 없으면 자동으로 알림을 보내며, 담당자는 화면에서 사진과 값을 대조해 확정합니다. 추진은 기업부설연구소 주관으로, 1차 파일럿에서 판독 없이도 연락이 줄어드는지 먼저 확인하고, 판독과 연동을 더해 2차 파일럿으로 확대하는 방향입니다. 구성은 사내 서버 대신 웹 호스팅, Supabase 데이터베이스, n8n 워크플로우, OCR API를 쓰는 개별 프로젝트로, 운영비는 월 10만원 안팎입니다.");
  }

  // =====================================================================
  // 목차
  // =====================================================================
  {
    const s = newContent("표지 · 요약", "CONTENTS", "목차", "현황 분석부터 To-Be 설계, 구현 방안, 추진 계획과 의사결정 요청까지 정리했습니다");
    const cols = [
      ["LuClipboardList", "01", "현황 분석 (AS-IS)", [["1-1 차량 · 이용 현황", 1], ["1-2 현행 업무 흐름"], ["1-3 사람 의존 구조", 1], ["1-4 입력 항목 분석"]]],
      ["LuWandSparkles", "02", "To-Be 설계", [["2-1 역할별 업무 흐름", 1], ["2-2 보직자 화면 (30초)"], ["2-3 담당자 검토 콘솔", 1], ["2-4 누락 없는 수집 장치", 1], ["2-5 계기판 · 누계 검증"], ["2-6 주차 위치 (층 1탭)"], ["2-7 주유 영수증"]]],
      ["LuBlocks", "03", "구현 방안", [["3-1 시스템 구성", 1], ["3-2 n8n 워크플로우", 1], ["3-3 OCR API 선정"], ["3-4 그룹웨어 등록 방식"], ["3-5 서비스 · 비용", 1], ["3-6 보안 · 리스크"]]],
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
    txt(s, "파란색 항목은 이번 보고에서 중점 논의할 내용입니다  ·  부록 A1~A4: 상태 흐름 · 업무 규칙 23개 · 필드 매핑 · 확인 필요 사항", { x: MX, y: 6.68, w: CW, h: 0.26, fontSize: 10, valign: "middle" });
  }

  // =====================================================================
  // SECTION 01
  // =====================================================================
  pres.addSection({ title: "01 현황 분석" });
  sectionSlide("01 현황 분석", "SECTION", "01", "현황 분석 (AS-IS)", "차량 · 이용 현황  ·  현행 흐름  ·  사람 의존 구조  ·  입력 항목", TOC, 0);

  // 1-1 차량 · 이용 현황
  {
    const s = newContent("01 현황 분석", "1-1  VEHICLES & USAGE", "차량 · 이용 현황", "업무차량 3대 — 매일 쓰는 스타리아와, 보직자가 주로 쓰고 이용할 때마다 연락이 필요한 셀토스");
    const vw = 7.0, vh = 1.92;
    const vehicles = [
      { y: 1.98, ic: "LuBus", c: C.text2, name: "스타리아", cnt: "2대", tag: "실무 담당자 이용 · 예약 후 운행",
        cols: [["이용 빈도", "매일"], ["현재 일지 작성", "담당자가 직접 입력\n(별도 연락 없음)"], ["도입 효과", "사진 · 주차 위치 중앙화\n누계 연속성 검증"]] },
      { y: 4.06, ic: "LuCarFront", c: C.accent4, name: "셀토스", cnt: "1대", tag: "보직자 이용 · 예약 없이 쓰기도", hl: true,
        cols: [["이용 빈도", "주 2~3회"], ["현재 일지 작성", "이용할 때마다\n담당자가 연락"], ["도입 효과", "건별 연락 제거\nQR · 누계 공백 감지"]] },
    ];
    for (const v of vehicles) {
      if (v.hl) card(s, MX, v.y, vw, vh, { fill: C.accent4, transparency: 93, line: { color: C.accent4, width: 1 }, name: "vehicle" });
      else card(s, MX, v.y, vw, vh, { name: "vehicle" });
      await iconSq(s, v.ic, MX + 0.25, v.y + 0.22, 0.52, v.c);
      txt(s, [run(v.name + "  ", { bold: true, color: C.text2, fontSize: 18 }), run(v.cnt, { bold: true, color: v.c, fontSize: 18 })], { x: MX + 0.95, y: v.y + 0.22, w: 2.4, h: 0.52, valign: "middle" });
      pill(s, v.tag, MX + vw - 3.35, v.y + 0.33, 3.1, 0.32, v.hl ? { fill: C.accent4, fs: 11 } : { fill: C.background2, color: C.text2, fs: 11 });
      const cw3 = (vw - 0.5 - 0.4) / 3;
      for (let k = 0; k < 3; k++) {
        const x = MX + 0.25 + k * (cw3 + 0.2);
        if (k > 0) s.addShape(S.LINE, { x: x - 0.1, y: v.y + 0.96, w: 0, h: 0.78, line: { color: C.text1, transparency: 82, width: 0.75 }, objectName: nm("divider") });
        txt(s, [run(v.cols[k][0], { fontSize: 11, breakLine: true }), run(v.cols[k][1], { fontSize: 13, bold: true, color: k === 2 && v.hl ? C.accent4 : C.text2 })], { x, y: v.y + 0.92, w: cw3, h: 0.9 });
      }
    }
    const tx0 = 7.95, tw = XR - tx0, th = 0.88, tg = (4.06 + vh - 1.98 - 4 * th) / 3;
    const tiles = [
      ["LuCalendarDays", C.accent1, "50~100건", "월 운행 (추정)", "스타리아 2대 × 일 1~2회\n+ 셀토스 월 9~13회"],
      ["LuPhoneCall", C.accent4, "9~13건", "월 확인 · 연락", "셀토스 이용 건 기준\n파일럿 전 2주 실측"],
      ["LuReceipt", C.accent2, "사진 = 증빙", "영수증 실물 제출 없음", "접수 즉시 중앙 보관\n그룹웨어에 첨부"],
      ["LuMail", C.accent3, "메일 알림", "사내 메신저는 폐쇄망", "외부 서비스 연동 불가\n회사 메일 · SMS(선택)"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = tx0, y = 1.98 + i * (th + tg);
      card(s, x, y, tw, th, { name: "tile" });
      await iconSq(s, tiles[i][0], x + 0.18, y + (th - 0.42) / 2, 0.42, tiles[i][1]);
      txt(s, tiles[i][2], { x: x + 0.74, y, w: 1.78, h: th, fontSize: 21, bold: true, color: tiles[i][1], valign: "middle" });
      txt(s, [run(tiles[i][3], { bold: true, color: C.text2, fontSize: 12.5, breakLine: true }), run(tiles[i][4], { fontSize: 11 })], { x: x + 2.55, y, w: tw - 2.65, h: th, valign: "middle" });
    }
    await keyMsg(s, "LuTarget", C.accent4, "개선 효과가 가장 큰 곳은 셀토스 — 이용할 때마다 하던 연락을, 예약 없이 쓴 경우까지 QR 접수로 대체합니다");
    s.addNotes("먼저 대상 차량과 이용 현황입니다. 업무차량은 세 대로, 스타리아 두 대는 매일 쓰고 예약 후 이용합니다. 스타리아 일지는 담당자가 직접 입력하고 있어 별도 연락은 없습니다. 셀토스는 주 2~3회 정도 주로 보직자분들이 쓰는데, 예약 없이 쓰시는 경우도 있고, 정산 담당자가 이용할 때마다 연락해서 일지를 채웁니다. 그래서 현행 확인·연락은 셀토스 이용 건수만큼, 월 9~13건 정도로 보고 있고 파일럿 전에 2주간 실측하겠습니다. 전체 운행은 월 50~100건 수준입니다. 주유 영수증은 실물을 따로 제출하지 않으므로 영수증 사진이 유일한 증빙이 되고, 사내 메신저는 폐쇄망이라 외부 서비스와 연동할 수 없어 알림은 회사 메일을 기본으로 합니다. 개선 효과가 가장 큰 곳은 셀토스입니다. 예약 없이 쓴 경우까지 QR로 접수하게 해서 건별 연락을 없애는 것이 1차 목표입니다.");
  }

  // 1-2 현행 업무 흐름 (2개 레인)
  {
    const s = newContent("01 현황 분석", "1-2  CURRENT PROCESS", "현행 업무 흐름", "셀토스는 주로 보직자가 운행하고, 일지는 GA센터 1팀 정산 담당자가 이용할 때마다 연락해 작성합니다");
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
    await cell(0, yU, 1, "예약 · 운행", "그룹웨어 예약 후 운행\n예약 없이 쓰기도 함");
    await cell(1, yU, 2, "반납", "계기판 사진 · 주차 메모를\n개인적으로 챙김", true);
    await cell(2, yU, 4, "회신", "기억 · 개인 사진으로 답변\n영수증은 따로 전달");
    await chevronIcon(s, X(0) + sw + 0.015, yU + 0.24, 0.22);
    // 담당자 레인
    panel(s, X(0), yS, 2 * sw + g, 1.25, { name: "gap" });
    await iconDot(s, "LuEyeOff", X(0) + 0.25, yS + 0.42, 0.42, C.text1);
    txt(s, [run("운행 정보가 담당자에게 자동으로 오지 않음", { bold: true, color: C.text2, breakLine: true }), run("일지를 작성할 때가 되어서야 누락을 알게 됩니다", { fontSize: 12 })], { x: X(0) + 0.85, y: yS, w: 2 * sw + g - 1.0, h: 1.25, fontSize: 14, valign: "middle" });
    await cell(2, yS, 3, "확인 · 연락", "셀토스 이용마다 문의\n누계 · 주차 · 주유 내역", true);
    await cell(3, yS, 5, "일지 작성", "그룹웨어 일지 · 주유대장\n수기 입력 11개 · 사진 첨부");
    await stepArrow(s, X(2) + sw, yS + 0.5, 0.25);
    // 연락 ↔ 회신
    arrowU(s, X(2) + 0.78, yU + 1.29, 0.31, { color: C.accent4, transparency: 0 });
    txt(s, "연락", { x: X(2) + 0.08, y: yU + 1.28, w: 0.62, h: 0.32, fontSize: 11, bold: true, color: C.accent4, align: "right", valign: "middle" });
    arrowD(s, X(2) + sw - 0.78, yU + 1.29, 0.31, { color: C.text2, transparency: 0 });
    txt(s, "회신", { x: X(2) + sw - 0.7, y: yU + 1.28, w: 0.62, h: 0.32, fontSize: 11, bold: true, color: C.text2, valign: "middle" });

    const pains = [
      ["LuPhoneCall", "건마다 확인 · 연락", "셀토스 월 약 9~13건"],
      ["LuUser", "개인 의존", "챙기는 사람에 따라 편차"],
      ["LuCalendarX", "예약 없는 이용", "누락 → 누계 오류 전파"],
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
    s.addNotes("현행 업무 흐름입니다. 셀토스 기준으로 보면, 보직자분들이 예약하고 운행하는데 예약 없이 바로 쓰시는 경우도 있습니다. 반납할 때 계기판 사진이나 주차 메모는 운행한 분이 개인적으로 챙깁니다. 그런데 일지는 GA센터 1팀 정산 담당자가 작성하기 때문에, 운행 정보가 담당자에게 자동으로 넘어가지 않습니다. 담당자는 이용할 때마다 보직자에게 누계, 주차 위치, 주유 내역을 확인하거나 연락하고, 예약 없이 쓴 운행은 다음 운행의 누계가 맞지 않을 때에야 알게 되기도 합니다. 그리고 회신을 받은 뒤에야 그룹웨어에 수기로 입력합니다. 문제의 본질은 입력의 번거로움보다, 정보가 사람을 거쳐 전달되는 구조에 있습니다.");
  }

  // 1-2 사람 의존 구조
  {
    const s = newContent("01 현황 분석", "1-3  PERSON-DEPENDENT", "사람이 챙기는 구조의 한계", "운행 기록의 정확성과 완결성이 '누가 얼마나 챙기느냐'에 달려 있습니다");
    pill(s, "AS-IS  ·  사람이 챙김", 2.95, 1.98, 4.3, 0.38, { fill: C.text2, fs: 13, r: 0.08 });
    pill(s, "TO-BE  ·  시스템이 챙김", 7.75, 1.98, XR - 7.75, 0.38, { fill: C.accent1, fs: 13, r: 0.08 });
    const rows = [
      ["LuCamera", "정보 수집", "운행자가 개인 휴대폰으로 사진 · 메모", "차량 QR로 현장에서 접수, 사진은 중앙 보관"],
      ["LuSearch", "누락 발견", "담당자가 일지 작성 때 발견해 연락", "자동 알림 · 현황판, 예약 없는 운행도 감지"],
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
    const s = newContent("01 현황 분석", "1-4  INPUT ANALYSIS", "입력 항목 분석", "일지 수기 입력 11개 중 8개를 시스템이 채우고, 보직자에게는 탭 선택만 남깁니다");
    const w = (CW - 2 * 0.3) / 3;
    const cols = [
      { ic: "LuServer", c: C.text2, head: "그룹웨어 자동", num: "7개", items: [["운전자 · 부서", "예약자 정보"], ["출발일시 · 도착일시", "예약 시간 기준"], ["출발누계", "직전 일지의 도착누계"], ["거리", "도착누계 − 출발누계"], ["지불방법", "기본값 '법인카드'"]] },
      { ic: "LuWandSparkles", c: C.accent1, head: "시스템 자동", num: "8개", hl: true, items: [["예약정보", "예약 가져오기 · 자동 매칭"], ["도착누계", "계기판 사진 판독"], ["주차", "고정 주차장명 + 기둥 판독"], ["주유일시 (날짜 · 시 · 분)", "영수증 판독 · 3개로 분해"], ["주유금액", "영수증 판독 결제 총액"], ["사진첨부", "접수 사진 그대로 첨부"]] },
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
    s.addNotes("일지 화면의 입력 항목을 분석했습니다. 그룹웨어가 이미 자동 입력하는 항목이 7개, 사람이 수기로 입력하는 동작이 11개입니다. 이 중 예약정보 선택, 도착누계, 주차, 주유일시 날짜·시·분, 주유금액, 사진첨부 8개는 시스템이 사진 판독과 예약 가져오기로 채웁니다. 보직자에게는 사용목적, 목적지, 경유지를 칩으로 고르는 것과 주차 층 1탭만 남고, 예약에 목적지가 들어 있으면 그마저 생략됩니다. 판독 결과를 검토하고 확정하는 일은 보직자가 아니라 정산 담당자가 합니다.");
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
      { label: "보직자", fill: C.text2, y: 2.52, cell: "user", items: [["LuQrCode", "QR 스캔 · 사진 촬영\n층 · 목적지 탭"], null, ["LuMail", "메일 알림의\n링크로 바로 접수"], ["LuCamera", "보완 요청 때만\n재촬영"]] },
      { label: "시스템", fill: C.accent1, y: 3.65, cell: "sys", items: [["LuInbox", "예약 매칭 · 예약 없음\n표시, 사진 중앙 보관"], ["LuScanLine", "사진 3종 자동 판독\n업무 규칙 검증"], ["LuBellRing", "미접수 자동 알림\n다음 예약자 위치 공유"], ["LuClipboardList", "그룹웨어 입력값 준비\n처리 이력 기록"]] },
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
    s.addNotes("바뀐 업무 흐름을 역할별로 보면 이렇습니다. 보직자는 반납할 때 차량 QR을 찍고 사진과 층, 목적지만 탭하면 끝납니다. 판독 결과를 검토할 필요도 없습니다. 시스템은 예약과 자동으로 연결하고, 예약 없이 쓴 운행은 예약 없음으로 표시하고, 사진을 판독하고, 접수가 없으면 보직자에게 메일 알림을 보내고, 다음 예약자에게 주차 위치를 공유합니다. 정산 담당자는 현황판에서 예외만 확인하고, 사진과 값을 대조해 확정한 뒤 그룹웨어에 등록합니다. 담당자가 직접 연락하는 경우는 알림을 두 번 보내도 접수가 없는 예외뿐입니다.");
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
    pill(s, "셀토스 12가3456 · OO주차장", ix(x), py + 0.82, iw, 0.3, { fill: C.background2, color: C.text2, fs: 10, bold: false, r: 0.06 });
    card(s, ix(x), py + 1.22, iw, 1.0, { fill: C.background2, line: false, r: 0.06, name: "resv" });
    txt(s, [run("오늘 예약", { fontSize: 10, breakLine: true }), run("09:00 – 13:30", { fontSize: 14, bold: true, color: C.text2, breakLine: true }), run("홍길동 실장", { fontSize: 11, color: C.text2 })], { x: ix(x) + 0.12, y: py + 1.28, w: iw - 0.2, h: 0.88 });
    txt(s, "본인 운행이 맞나요?", { x: ix(x), y: py + 2.35, w: iw, h: 0.28, fontSize: 11, bold: true, color: C.text2 });
    txt(s, "다른 예약  ·  예약 없이 이용", { x: ix(x), y: py + 2.66, w: iw, h: 0.26, fontSize: 10, bold: true, color: C.accent1 });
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
    s.addNotes("보직자 화면은 네 단계입니다. 차량 안에 붙은 QR을 찍으면 그 차량과 오늘 예약이 바로 열립니다. 앱 설치나 메뉴 찾기가 없고, 로그인은 처음 한 번만 합니다. 계기판과 주차 기둥을 찍고, 주유했다면 영수증을 찍습니다. 다음 화면에서 주차 층을 한 번 누르고, 사용목적과 목적지는 최근값을 누르면 됩니다. 예약에 목적지가 들어 있으면 이 단계는 생략됩니다. 접수하면 끝이고, 판독 결과를 확인할 필요는 없습니다. 이때 다음 예약자에게 주차 위치가 자동으로 공유됩니다. 예약 없이 차량을 쓰신 경우에는 첫 화면에서 예약 없이 이용을 누르고 출발 시각만 한 번 고르면, 같은 흐름으로 접수됩니다.");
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
    const filters = [["미접수 1", C.accent6], ["검토 2", C.accent1], ["완료 12", C.text1]];
    filters.forEach(([t, c], k) => pill(s, t, L + k * 0.92, 2.45, 0.82, 0.3, { fill: c, transparency: 88, color: c, fs: 10.5 }));
    const items = [
      ["셀토스 · 홍길동 실장", "12-15 · 검토 대기", C.accent1, true],
      ["셀토스 · 예약 없음", "12-14 · 예약 없는 접수 · 확인", C.accent4],
      ["스타리아 1 · 김OO 매니저", "12-14 · 미접수 (메일 2회)", C.accent6],
      ["스타리아 2 · 박OO 팀장", "12-14 · 등록 완료", C.accent5],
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
    txt(s, "셀토스 12가3456  ·  12-15 09:00–13:30  ·  홍길동 실장", { x: R, y: 2.42, w: Rw, h: 0.34, fontSize: 12, bold: true, color: C.text2, valign: "middle" });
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
      ["LuMail", C.accent4, "보완 요청", "운행자에게 재촬영 메일"],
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
    s.addNotes("정산 담당자용 검토 콘솔입니다. 왼쪽 목록에서 미접수, 검토 대기, 등록 완료 상태를 한눈에 봅니다. 한 건을 열면 계기판, 기둥, 영수증 사진과 판독값이 나란히 나오고, 출발누계와의 차이나 예상 거리, 규칙 위반 여부가 함께 표시됩니다. 예약 없이 접수된 운행은 예약 없음 표시가 붙어 담당자가 따로 확인합니다. 사진이 흐리면 보완 요청 버튼으로 운행자에게 재촬영 메일을 보냅니다. 확정한 뒤에는 입력 도우미가 그룹웨어 입력 순서대로 값을 정리해 주므로 복사해 붙여넣고 저장하면 됩니다. 그룹웨어 연동이 확정되면 확정 버튼 한 번으로 등록까지 끝납니다.");
  }

  // 2-4 누락 없는 수집
  {
    const s = newContent("02 To-Be 설계", "2-4  NO MISSING RECORDS", "누락 없는 수집 — 시스템이 챙기는 장치", "예약 건은 메일 리마인드로, 예약 없이 쓴 운행은 QR 접수와 누계 공백 감지로 챙깁니다");
    panel(s, MX, 1.98, CW, 1.72, { name: "timeline" });
    txt(s, "예약 건 미접수 시 알림 흐름 (예: 13:30 종료)", { x: MX + 0.3, y: 2.06, w: 6, h: 0.3, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
    pill(s, "접수하면 남은 알림은 즉시 취소", XR - 3.3, 2.06, 3.0, 0.3, { fill: C.accent5, transparency: 85, color: C.accent5, fs: 11 });
    const nodes = [
      ["LuClock", C.text2, "13:30", "예약 종료"],
      ["LuMail", C.accent1, "+30분", "운행자 1차 메일 (접수 링크)"],
      ["LuMails", C.accent1, "익일 09:00", "운행자 2차 메일"],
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
      ["LuQrCode", C.accent1, "차량 QR 접수", "앱 설치 없이 촬영 화면으로\n차량 키 태그에도 QR 부착\n동승자 대리 접수 가능"],
      ["LuMail", C.accent3, "자동 리마인드 (예약 건)", "미접수 시 1차 · 2차 메일\n접수하면 즉시 중단\n야간에는 발송하지 않음"],
      ["LuCalendarX", C.accent4, "예약 없는 이용", "QR → 출발 시각 1탭 접수\n누계 공백은 '미기록 운행\n의심'으로 담당자 확인"],
      ["LuShare2", C.accent2, "위치 공유 · 현황판", "다음 예약자에게 주차 위치\n담당자는 미접수 예외만\n확인 (건별 연락 불필요)"],
    ];
    const w = (CW - 3 * 0.3) / 4;
    for (let k = 0; k < 4; k++) {
      const x = MX + k * (w + 0.3);
      card(s, x, 3.95, w, 1.95, { name: "device" });
      await iconSq(s, cards[k][0], x + 0.22, 4.15, 0.46, cards[k][1]);
      txt(s, cards[k][2], { x: x + 0.22, y: 4.72, w: w - 0.35, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, cards[k][3], { x: x + 0.22, y: 5.1, w: w - 0.35, h: 0.72, fontSize: 12 });
    }
    await keyMsg(s, "LuPhoneOff", C.accent4, "담당자가 직접 연락하는 경우는 '메일 2회에도 미접수'와 '미기록 운행 의심' 예외뿐입니다");
    s.addNotes("누락이 생기지 않도록 시스템이 챙기는 장치 네 가지입니다. 첫째, 차량 안과 차량 키 태그에 QR을 붙여 앱 설치 없이 바로 접수하고, 동승자가 대신 접수할 수도 있습니다. 둘째, 예약이 있는 운행은 예약이 끝나고 30분이 지나도 접수가 없으면 운행자에게 접수 링크가 담긴 메일을 보내고, 다음 날 아침에 한 번 더 보냅니다. 사내 메신저는 폐쇄망이라 외부에서 보낼 수 없어서 회사 메일을 씁니다. 접수하면 바로 멈추고 야간에는 보내지 않습니다. 셋째, 예약 없이 쓴 운행은 시스템이 미리 알 수 없기 때문에 QR 접수를 유도하고, 접수 없이 운행된 경우는 다음 접수 때 계기판 누계가 예상보다 크게 늘어난 것으로 감지해 담당자에게 미기록 운행 의심으로 알립니다. 넷째, 주차 위치는 다음 예약자에게 자동으로 전달되고, 담당자는 현황판에서 예외만 확인합니다.");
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
      ["OO주유소", true, 15], ["2026-12-15  11:42", false, 13, true], ["휘발유  45.2 L", false, 13, true], ["단가  1,593 원", false, 12], ["합계  72,000 원", true, 15, true], ["카드  ****-1234", false, 13, true], ["승인번호  12345678", false, 12],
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
    await keyMsg(s, "LuPaperclip", C.accent2, "영수증 실물은 제출하지 않으므로, 접수 즉시 중앙 보관되는 사진이 그대로 증빙이 됩니다 (그룹웨어에 첨부)");
    s.addNotes("세 번째는 주유 영수증입니다. 영수증에서 거래 일시, 결제 금액, 유종, 카드 끝자리, 승인번호를 읽어 주유대장의 날짜·시·분 드롭다운과 금액 칸에 맞게 준비합니다. 지불방법은 기본값인 법인카드를 유지합니다. 유종이 차량과 다르거나, 예약 시간 밖에서 주유했거나, 취소 영수증이거나, 같은 영수증을 다시 쓰는 경우는 담당자 화면에 경고로 표시됩니다. 영수증 실물은 따로 제출하지 않기 때문에 영수증 사진이 유일한 증빙입니다. 접수 즉시 중앙에 보관하고 그룹웨어 일지에 첨부해 원본으로 남기므로, 영수증을 따로 전달하거나 잃어버리는 일이 없어집니다.");
  }

  // =====================================================================
  // SECTION 03
  // =====================================================================
  pres.addSection({ title: "03 구현 방안" });
  sectionSlide("03 구현 방안", "SECTION", "03", "구현 방안", "클라우드 구성  ·  n8n  ·  OCR API  ·  그룹웨어  ·  비용  ·  보안", TOC, 2);

  // 3-1 시스템 구성 (클라우드)
  {
    const s = newContent("03 구현 방안", "3-1  ARCHITECTURE", "시스템 구성 — 개별 클라우드 프로젝트", "사내 서버 없이 웹 호스팅 · Supabase · n8n · OCR API로 구성하고, 업무 규칙은 앱 코드에 둡니다");
    // 사용자 화면
    const clients = [
      [1.98, "LuSmartphone", "보직자 모바일 웹", "PWA · QR 진입 · 촬영"],
      [4.08, "LuMonitor", "담당자 검토 콘솔", "PC 웹 · 대조 · 확정"],
    ];
    for (const [y, ic, a, b] of clients) {
      card(s, MX, y, 2.0, 1.9, { fill: C.text2, line: false, name: "client" });
      await iconSq(s, ic, MX + 0.74, y + 0.22, 0.52, C.accent1);
      txt(s, [run(a, { bold: true, fontSize: 13.5, color: C.background1, breakLine: true }), run(b, { fontSize: 11, color: C.background2 })], { x: MX + 0.08, y: y + 0.88, w: 1.84, h: 0.8, align: "center" });
    }
    arrowR(s, 2.64, 2.93, 0.27);
    arrowR(s, 2.64, 4.4, 0.27);
    // 웹 앱 (Vercel)
    const ax = 2.95, aw = 2.8, ay = 1.98, ah = 2.82;
    panel(s, ax, ay, aw, ah, { name: "app" });
    await iconImg(s, "LuGlobe", ax + 0.2, ay + 0.14, 0.3, HEX.dk2);
    txt(s, "웹 앱  ·  Vercel", { x: ax + 0.58, y: ay + 0.1, w: aw - 0.7, h: 0.38, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const appIn = [["화면 · 사용자 API", "접수 · 검토 · 로그인"], ["업무 규칙 · 상태", "규칙 23개 · 상태 흐름"], ["내부 API · 이벤트", "n8n과 서명 통신"]];
    for (let i = 0; i < 3; i++) {
      const y = ay + 0.6 + i * 0.73;
      card(s, ax + 0.18, y, aw - 0.36, 0.64, { line: false, r: 0.08, name: "inner" });
      txt(s, [run(appIn[i][0], { bold: true, color: i === 1 ? C.accent1 : C.text2, breakLine: true }), run(appIn[i][1], { fontSize: 11 })], { x: ax + 0.34, y, w: aw - 0.6, h: 0.64, fontSize: 13, valign: "middle" });
    }
    // n8n
    const nx = 6.35, nw = 2.9;
    card(s, nx, ay, nw, ah, { fill: C.accent3, transparency: 92, line: { color: C.accent3, width: 1 }, name: "n8n" });
    await iconImg(s, "LuWorkflow", nx + 0.2, ay + 0.14, 0.3, HEX.accent3);
    txt(s, "n8n  ·  워크플로우", { x: nx + 0.58, y: ay + 0.1, w: nw - 0.7, h: 0.38, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const wfs = [["WF-01", "접수 후처리 (판독)"], ["WF-02", "보완 요청 메일"], ["WF-03", "정기 점검 (30분)"], ["WF-04", "담당자 일일 요약"], ["WF-05", "보관 기간 정리"]];
    for (let i = 0; i < 5; i++) {
      const y = ay + 0.62 + i * 0.42;
      pill(s, wfs[i][0], nx + 0.2, y + 0.04, 0.78, 0.28, { fill: C.accent3, fs: 10.5, r: 0.06 });
      txt(s, wfs[i][1], { x: nx + 1.08, y, w: nw - 1.2, h: 0.36, fontSize: 12, color: C.text2, valign: "middle" });
    }
    // 앱 ↔ n8n
    arrowR(s, ax + aw + 0.05, 2.95, nx - ax - aw - 0.1, { color: C.accent3, transparency: 0 });
    txt(s, "이벤트", { x: ax + aw, y: 2.62, w: nx - ax - aw, h: 0.28, fontSize: 10, bold: true, color: C.accent3, align: "center", valign: "middle" });
    s.addShape(S.LINE, { x: ax + aw + 0.05, y: 3.95, w: nx - ax - aw - 0.1, h: 0, line: { color: C.text2, width: 1.5, beginArrowType: "triangle" }, objectName: nm("arrow") });
    txt(s, "API", { x: ax + aw - 0.05, y: 3.62, w: nx - ax - aw + 0.1, h: 0.28, fontSize: 10, bold: true, color: C.text2, align: "center", valign: "middle" });
    // Supabase
    const sy = 5.0, sx2 = 9.25;
    card(s, ax, sy, sx2 - ax, 0.98, { fill: C.accent5, transparency: 91, line: { color: C.accent5, width: 1 }, name: "supabase" });
    await iconSq(s, "LuDatabase", ax + 0.2, sy + 0.25, 0.48, C.accent5);
    txt(s, [run("Supabase  ·  서울 리전", { bold: true, color: C.text2, fontSize: 14 }), run("     앱과 n8n이 함께 쓰는 데이터", { fontSize: 11 })], { x: ax + 0.82, y: sy + 0.1, w: 5.2, h: 0.36, valign: "middle" });
    const chips = ["Postgres + RLS", "Auth (메일 OTP)", "Storage (비공개 사진)"];
    const chw = [1.35, 1.4, 1.75];
    let cx = ax + 0.82;
    for (let i = 0; i < 3; i++) {
      pill(s, chips[i], cx, sy + 0.54, chw[i], 0.3, { fill: C.background1, color: C.text2, fs: 10.5, r: 0.08, line: { color: C.accent5, transparency: 40, width: 0.75 } });
      cx += chw[i] + 0.12;
    }
    arrowD(s, ax + aw / 2, ay + ah + 0.03, 0.15);
    arrowD(s, nx + nw / 2, ay + ah + 0.03, 0.15);
    // 외부 API
    const ex = 9.65, ew = XR - ex;
    card(s, ex, ay, ew, 2.42, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, name: "ext" });
    txt(s, "외부 API (n8n이 호출)", { x: ex + 0.22, y: ay + 0.1, w: ew - 0.4, h: 0.38, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const exts = [["LuScanLine", "OCR API", "Vision LLM · 범용 OCR"], ["LuRoute", "지도 · 경로 (참고값)", "Kakao Local · 길찾기"], ["LuMail", "알림 발송", "회사 메일 · SMS(선택)"]];
    let ey = ay + 0.58;
    for (const [ic, a, b] of exts) {
      await iconDot(s, ic, ex + 0.22, ey + 0.05, 0.36, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 11 })], { x: ex + 0.7, y: ey - 0.03, w: ew - 0.85, h: 0.55, fontSize: 12.5 });
      ey += 0.6;
    }
    arrowR(s, nx + nw + 0.05, 3.2, ex - nx - nw - 0.1, { color: C.accent1, transparency: 0 });
    // 그룹웨어
    card(s, ex, 4.6, ew, 1.38, { fill: C.text2, line: false, name: "gw" });
    txt(s, [run("사내 그룹웨어 (사내망)", { bold: true, fontSize: 13.5, color: C.background1, breakLine: true }), run("외부 클라우드에서 직접 접근 불가\n담당자 PC에서 C1 복사 · C2 확장으로 등록", { fontSize: 11, color: C.background2 })], { x: ex + 0.22, y: 4.68, w: ew - 0.35, h: 1.22, valign: "middle" });
    await keyMsg(s, "LuLock", C.accent5, "사진은 휴대폰 → Storage(서울)로 바로 저장, OCR API는 5분짜리 서명 URL로만 읽기 — n8n은 연결 · 재시도만");
    s.addNotes("시스템 구성입니다. 사내 서버에 설치하는 대신, 개별 프로젝트로 클라우드 서비스를 조합합니다. 화면은 보직자용 모바일 웹과 담당자용 검토 콘솔이고, 둘 다 Vercel에 올린 하나의 웹 앱이 제공합니다. 업무 규칙 23개와 상태 관리는 이 앱 코드 안에 둡니다. 데이터베이스와 로그인, 사진 저장은 Supabase 서울 리전을 씁니다. n8n은 반복 작업을 맡습니다. 접수가 들어오면 OCR API를 불러 판독하고, 30분마다 미접수를 점검해 메일을 보내고, 매일 아침 담당자 요약을 보냅니다. 다만 무엇을 언제 보낼지 같은 판단은 앱이 하고 n8n은 실행만 합니다. 사진은 휴대폰에서 Supabase 저장소로 바로 올라가고, OCR API는 5분 동안만 유효한 주소로 읽어 가기 때문에 n8n이나 다른 곳에 사진이 남지 않습니다. 사내 그룹웨어는 사내망에 있어 외부 클라우드에서 직접 접근할 수 없으므로, 등록은 담당자 PC에서 합니다.");
  }

  // 3-2 n8n 워크플로우
  {
    const s = newContent("03 구현 방안", "3-2  WORKFLOW AUTOMATION", "워크플로우 자동화 (n8n)", "판독 요청 · 알림 · 점검 · 요약 같은 반복 작업은 n8n이 실행하고, 판단은 앱의 업무 규칙을 따릅니다");
    const lw = 8.45;
    const cols = [["워크플로우", 0.2], ["실행 조건", 3.25], ["하는 일", 4.95], ["월 실행", 7.45]];
    panel(s, MX, 1.98, lw, 0.38, { r: 0.08, name: "wf-head" });
    for (const [t, ox] of cols) txt(s, t, { x: MX + ox, y: 1.98, w: ox === 7.45 ? 0.85 : 1.6, h: 0.38, fontSize: 12, bold: true, color: C.text2, valign: "middle", align: ox === 7.45 ? "right" : "left" });
    const wf = [
      ["WF-01", "접수 후처리", "접수 이벤트", "사진 판독 요청 → 결과 저장\n다음 예약자 위치 공유", "~100", C.accent1],
      ["WF-02", "보완 요청 메일", "담당자 요청", "재촬영 메일 발송\n발송 결과 기록", "~10", C.accent4],
      ["WF-03", "정기 점검", "평일 30분마다", "미접수 리마인드 · 공유 예약\n판독 실패 재시도", "~570", C.accent3],
      ["WF-04", "담당자 일일 요약", "평일 09:10", "미접수 · 검토 대기 · 경고\n요약 메일", "22", C.accent2],
      ["WF-05", "보관 기간 정리", "매일 02:30", "90일 지난 사진 삭제\n삭제 기록 남김", "30", C.text1],
    ];
    for (let i = 0; i < 5; i++) {
      const y = 2.46 + i * 0.7;
      const [id, name, trig, does, cnt, c] = wf[i];
      card(s, MX, y, lw, 0.62, { r: 0.08, name: "wf-row" });
      pill(s, id, MX + 0.2, y + 0.16, 0.8, 0.3, { fill: c, fs: 10.5, r: 0.06 });
      txt(s, name, { x: MX + 1.1, y, w: 2.0, h: 0.62, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      pill(s, trig, MX + 3.25, y + 0.16, 1.5, 0.3, { fill: C.background2, color: C.text2, fs: 10.5, r: 0.06 });
      txt(s, does, { x: MX + 4.95, y, w: 2.5, h: 0.62, fontSize: 11, valign: "middle" });
      txt(s, cnt, { x: MX + 7.45, y, w: 0.85, h: 0.62, fontSize: 14, bold: true, color: c === C.text1 ? C.text2 : c, align: "right", valign: "middle" });
    }
    // 설계 원칙
    const px = 9.35, pw = XR - px;
    card(s, px, 1.98, pw, 3.96, { fill: C.text2, line: false, name: "principles" });
    txt(s, "설계 원칙", { x: px + 0.25, y: 2.1, w: pw - 0.5, h: 0.4, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
    const pr = [
      ["LuGitBranch", "판단은 앱에", "n8n에는 규칙 · 계산을 두지 않음"],
      ["LuKeyRound", "서명 · 재전송 안전", "HMAC 서명 · 멱등 키로 중복 방지"],
      ["LuCode", "워크플로우도 코드처럼", "JSON 버전 관리 · 테스트 후 반영"],
      ["LuEyeOff", "개인정보 최소 보관", "성공 실행 기록은 저장하지 않음"],
    ];
    let py2 = 2.62;
    for (const [ic, a, b] of pr) {
      await iconDot(s, ic, px + 0.25, py2 + 0.04, 0.38, C.accent3);
      txt(s, [run(a, { bold: true, color: C.background1, fontSize: 13, breakLine: true }), run(b, { color: C.background2, fontSize: 11 })], { x: px + 0.78, y: py2 - 0.02, w: pw - 0.95, h: 0.7 });
      py2 += 0.82;
    }
    await keyMsg(s, "LuWorkflow", C.accent3, "월 약 730회 실행으로 n8n Cloud Starter(월 2,500회) 범위 — 운영이 확정되면 자체 호스팅도 선택할 수 있습니다");
    s.addNotes("n8n으로 설계한 워크플로우는 다섯 개입니다. 접수가 들어오면 WF-01이 OCR API에 판독을 요청하고 결과를 저장한 뒤 다음 예약자에게 주차 위치를 공유합니다. WF-02는 담당자가 보완 요청을 누르면 재촬영 메일을 보냅니다. WF-03은 평일 30분마다 돌면서 미접수 리마인드와 판독 실패 재시도를 처리하고, WF-04는 매일 아침 담당자에게 미접수와 검토 대기 건을 요약해 보내며, WF-05는 90일이 지난 사진을 지웁니다. 원칙은 판단은 앱에 두고 n8n은 실행만 한다는 것입니다. 그래야 업무 규칙을 자동 테스트로 검증할 수 있습니다. 앱과 n8n 사이는 서명과 멱등 키로 위조와 중복을 막고, 워크플로우도 코드처럼 버전 관리합니다. 월 실행 횟수는 약 730회로 n8n Cloud Starter 한도 안이고, 운영이 확정되면 비용이나 데이터 위치에 따라 자체 호스팅으로 옮길 수도 있습니다.");
  }

  // 3-3 OCR API 선정
  {
    const s = newContent("03 구현 방안", "3-3  OCR API", "OCR API 선정", "사진에서 값을 뽑는 일은 OCR API에 맡기고, 공급자는 같은 샘플로 비교해 정합니다 — 사내 OCR 모델은 장기 과제");
    const hlRow = { fill: { color: C.accent5, transparency: 92 } };
    const J = (t, c, o = {}) => ({ text: t, options: { fontSize: 11, bold: true, color: c, valign: "middle", ...o } });
    const D = (t, o = {}) => TD(t, { fontSize: 11, ...o });
    const lt = { fill: { color: C.accent3, transparency: 93 } };
    const rows = [
      [TH("구분", { fontSize: 12 }), TH("후보", { fontSize: 12 }), TH("월 비용", { fontSize: 12 }), TH("장점", { fontSize: 12 }), TH("유의사항", { fontSize: 12 }), TH("판단", { fontSize: 12 })],
      [D("생성형 AI", { bold: true, color: C.text2, ...hlRow }), D("Vision LLM\n(Claude API)", { color: C.text2, ...hlRow }), D("무료 없음\n월 최대 약 $15", hlRow), D("ODO / TRIP 구분 등\n맥락 판단 · 구조화 출력", hlRow), D("장당 과금\n사진 외부 전송", hlRow), J("기본 후보", C.accent5, hlRow)],
      [D("범용 OCR", { bold: true, color: C.text2 }), D("Google Cloud Vision", { color: C.text2 }), D("월 1,000건 무료\n→ $0"), D("구축 간단\n한국어 인식"), D("숫자 선택은\n후처리 규칙 필요"), J("비교 대상", C.accent1)],
      [D("범용 OCR", { bold: true, color: C.text2 }), D("Azure AI Vision Read", { color: C.text2 }), D("월 5,000건 무료\n→ $0"), D("무료 범위 넉넉"), D("후처리 규칙 필요"), J("비교 대상", C.accent1)],
      [D("국내 상용", { bold: true, color: C.text2 }), D("네이버 CLOVA OCR\n(영수증 특화)", { color: C.text2 }), D("종량제\n(요금제별 기본료)"), D("영수증 항목 추출"), D("요금 확인 필요"), J("영수증 대안", C.text2)],
      [D("사용 부적합", { bold: true, color: C.accent6 }), D("Gemini 무료 등급\nOCR.space 무료", { color: C.text2 }), D("무료"), D("—"), D("입력이 제품 개선에 쓰일\n수 있음 · 제3자 서버"), J("제외", C.accent6)],
      [D("장기 과제", { bold: true, color: C.accent3, ...lt }), D("사내 OCR 모델", { color: C.text2, ...lt }), D("사내 자원", lt), D("사진 외부 전송 없음", lt), D("개별 프로젝트 안정화 후\n공급자로 추가 연계", lt), J("Backlog", C.accent3, lt)],
    ];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [1.35, 2.2, 1.95, 2.45, 2.68, 1.503], rowH: [0.4, 0.5, 0.5, 0.46, 0.5, 0.5, 0.5], margin: [0.03, 0.12, 0.03, 0.12] });
    txt(s, "※ 월 비용은 사진 110~300장 기준, 요금 · 무료 범위는 2026년 12월 공식 페이지 기준(착수 시 재확인). 어떤 API든 실제 사진 전송은 보안성 검토 승인 후, 위치정보(EXIF)를 지운 뒤에만 합니다.", { x: MX, y: 5.5, w: CW, h: 0.4, fontSize: 10.5, valign: "middle" });
    await keyMsg(s, "LuScanLine", C.accent5, "담당자가 모든 값을 사진과 대조하므로 OCR은 '입력 보조' — 1차 파일럿 사진으로 정확도 · 비용을 비교해 고릅니다");
    s.addNotes("OCR은 API를 쓰는 것으로 정리했습니다. 기본 후보는 Claude 같은 이미지 이해 모델입니다. 계기판에는 총 주행거리 외에 구간거리 같은 숫자가 함께 있는데, 이런 맥락 구분을 잘하고 결과를 정해진 형식으로 받을 수 있습니다. 무료는 없지만 저희 사용량인 월 110~300장 기준으로 월 15달러 이하입니다. Google Vision과 Azure는 무료 이용량 안에서 쓸 수 있어 비교 대상으로 두고, 같은 샘플로 정확도와 비용을 비교해 정하겠습니다. Gemini 무료 등급은 입력이 제품 개선에 쓰일 수 있어 제외했습니다. 말씀하신 사내 OCR 모델은 이번에는 쓰지 않고, 개별 프로젝트가 안정된 뒤 공급자 하나로 추가하는 장기 과제로 두었습니다. 어떤 API든 실제 사진을 보내는 것은 보안성 검토 승인 이후입니다.");
  }

  // 3-4 그룹웨어 등록 방식
  {
    const s = newContent("03 구현 방안", "3-4  GROUPWARE REGISTRATION", "그룹웨어 등록 방식", "앱은 외부 클라우드에 있어 사내망 그룹웨어에 직접 접근할 수 없으므로, 담당자 PC에서 등록하는 방식부터 시작합니다");
    const g = 0.25, w = (CW - 3 * g) / 4;
    const opts = [
      ["C1", "복사 도우미", "LuClipboardCopy", "1차 파일럿 기본", "콘솔이 입력 순서대로\n값 정리 → 담당자가\n붙여넣기 · 저장", "즉시 적용, 보안 부담 없음", "화면 조작은 담당자가", 4, 1, "hl"],
      ["C2", "확장 프로그램", "LuPuzzle", "효과 확인 후", "담당자 PC 확장이\n일지 화면에 값을 채우고\n예약 목록도 읽어 옴", "권한 위임 불필요\n예약 자동 수집", "확장 설치 승인 · 화면 확인", 3, 3],
      ["A", "공식 API", "LuPlug", "사외 접근 가능 시", "그룹웨어 API로 등록\n— 담당자는\n'확정'만 누름", "가장 안정적, 완전 자동", "API 제공 · 사외 접근 허용", 4, 4],
      ["B", "화면 자동화", "LuBot", "범위 제외", "서버 자동 브라우저가\n담당자 대신\n입력 · 저장", "그룹웨어 수정 없이 자동", "외부 호스팅이라 사내망\n접근 불가 · 계정 위임", 2, 4, "off"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + g);
      const [code, title, ic, tag, how, pro, con, stab, auto, mode] = opts[i];
      const hl = mode === "hl", off = mode === "off";
      if (hl) card(s, x, 2.0, w, 3.92, { line: { color: C.accent1, width: 1.5 }, name: "opt" });
      else if (off) card(s, x, 2.0, w, 3.92, { fill: C.background2, line: false, name: "opt" });
      else card(s, x, 2.0, w, 3.92, { name: "opt" });
      await iconSq(s, ic, x + 0.22, 2.2, 0.48, hl ? C.accent1 : off ? C.text1 : C.text2);
      txt(s, [run(code + "  ", { color: hl ? C.accent1 : C.text1 }), run(title, { color: off ? C.text1 : C.text2 })], { x: x + 0.82, y: 2.2, w: w - 0.95, h: 0.48, fontSize: 15.5, bold: true, valign: "middle" });
      pill(s, tag, x + 0.22, 2.84, 1.55, 0.28, hl ? { fill: C.accent1, fs: 10.5 } : off ? { fill: C.accent6, transparency: 85, color: C.accent6, fs: 10.5 } : { fill: C.background2, color: C.text1, fs: 10.5 });
      txt(s, how, { x: x + 0.22, y: 3.24, w: w - 0.37, h: 0.66, fontSize: 12, color: off ? C.text1 : C.text2 });
      txt(s, [run("장점  ", { bold: true, color: C.accent5 }), run(pro)], { x: x + 0.22, y: 4.02, w: w - 0.37, h: 0.45, fontSize: 12 });
      txt(s, [run("전제  ", { bold: true, color: C.accent6 }), run(con)], { x: x + 0.22, y: 4.5, w: w - 0.37, h: 0.5, fontSize: 12 });
      const dots = (label, n, y) => {
        txt(s, label, { x: x + 0.22, y, w: 0.85, h: 0.25, fontSize: 11.5, valign: "middle" });
        for (let k = 0; k < 4; k++) s.addShape(S.OVAL, { x: x + 1.1 + k * 0.27, y: y + 0.03, w: 0.18, h: 0.18, fill: { color: k < n ? (off ? C.text1 : C.accent1) : (off ? C.background1 : C.background2) }, line: { type: "none" }, objectName: nm("dot") });
      };
      dots("안정성", stab, 5.2);
      dots("자동화", auto, 5.52);
    }
    await keyMsg(s, "LuFlag", C.accent1, "권고: C1으로 시작 → C2 확장으로 예약 수집 · 자동 채우기 → 공식 API가 사외에서 가능하면 전환 (C1은 상시 대체 경로)");
    s.addNotes("그룹웨어 등록 방식입니다. 이번 구성에서는 앱이 외부 클라우드에 있기 때문에, 사내망에 있는 그룹웨어에 서버가 직접 접속할 수 없습니다. 그래서 담당자 PC에서 등록하는 방식부터 시작합니다. C1 복사 도우미는 콘솔이 그룹웨어 입력 순서대로 값을 정리해 주고 담당자가 붙여넣고 저장하는 방식으로, 바로 적용할 수 있고 보안 부담이 없습니다. C2는 담당자 PC 브라우저 확장이 열린 일지 화면에 값을 채워 주고, 그룹웨어 예약 목록도 읽어 와서 예약 정보를 따로 올릴 필요가 없어집니다. A 공식 API는 사외에서 호출할 수 있을 때만 가능하고, B 화면 자동화는 서버가 사내망에 접근할 수 없어 이번 범위에서 제외했습니다. 1차 파일럿은 C1, 효과를 확인한 뒤 C2로 넘어가고, API가 가능하면 전환하는 순서를 권고드립니다.");
  }

  // 3-5 서비스 · 비용
  {
    const s = newContent("03 구현 방안", "3-5  SERVICES & COST", "외부 서비스 및 비용", "1차 파일럿 월 약 6.5만원, 운영 월 약 10~12만원 — 무료 등급은 상업 이용 · 일시정지 제한이 있어 운영에 쓰지 않습니다");
    const B1 = { bold: true, color: C.text2 };
    const rows = [
      [TH("구성 요소"), TH("서비스 (기본안)"), TH("1차 파일럿"), TH("운영"), TH("비고")],
      [TD("웹 호스팅", B1), TD("Vercel Pro"), TD("$20"), TD("$20"), TD("Hobby 등급은 비상업 용도 전용")],
      [TD("DB · 인증 · 사진", B1), TD("Supabase (서울 리전)"), TD("$0 (Free)"), TD("$25 (Pro)"), TD("Free는 7일 미사용 시 일시정지")],
      [TD("워크플로우", B1), TD("n8n Cloud Starter"), TD("약 €24"), TD("약 €24"), TD("월 2,500회 · 데이터는 EU(독일) 보관")],
      [TD("OCR", B1), TD("OCR API (평가 후 결정)"), TD("$0 (판독 끔)"), TD("$0~15"), TD("월 110~300장")],
      [TD("지도 · 경로", B1), TD("Kakao Local · 길찾기"), TD("$0"), TD("$0"), TD("무료 쿼터 안")],
      [TD("알림", B1), TD("회사 메일 (SMS 선택)"), TD("$0"), TD("$0~"), TD("사내 메신저는 폐쇄망이라 제외")],
    ];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [2.0, 2.75, 1.6, 1.6, 4.183], rowH: [0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42] });
    const tiles = [["LuFlaskConical", C.accent2, "약 6.5만원", "1차 파일럿 월 비용", "약 $46 · 판독 끔"], ["LuWallet", C.accent1, "약 10~12만원", "운영 월 비용", "약 $70~90 · OCR 포함"]];
    for (let i = 0; i < 2; i++) {
      const x = MX + i * 3.3;
      card(s, x, 5.15, 3.05, 1.55, { name: "tile" });
      await iconSq(s, tiles[i][0], x + 0.22, 5.33, 0.44, tiles[i][1]);
      txt(s, tiles[i][2], { x: x + 0.8, y: 5.28, w: 2.2, h: 0.55, fontSize: 22, bold: true, color: tiles[i][1], valign: "middle" });
      txt(s, [run(tiles[i][3], { bold: true, color: C.text2, breakLine: true }), run(tiles[i][4], { fontSize: 11.5 })], { x: x + 0.22, y: 5.92, w: 2.7, h: 0.66, fontSize: 13 });
    }
    panel(s, 7.2, 5.15, XR - 7.2, 1.55, { name: "assume" });
    txt(s, [
      run("산정 가정 · 절감안", { bold: true, color: C.text2, breakLine: true }),
      run("월 50~100건 · 사진 110~300장, 1달러 1,400원 · 1유로 약 1.1달러. 절감안: n8n 자체 호스팅 + Supabase Free 유지 시 월 약 4~6만원(서버 관리 · 장기 미사용 시 일시정지 부담). 결제는 조직 명의 계정 · 법인카드."),
    ], { x: 7.42, y: 5.22, w: XR - 7.42 - 0.2, h: 1.42, fontSize: 11, valign: "middle" });
    s.addNotes("외부 서비스와 비용입니다. 웹 호스팅은 Vercel Pro로 월 20달러입니다. 무료 등급은 비상업 용도로 제한되어 업무에는 쓸 수 없습니다. Supabase는 1차 파일럿 동안 무료로 쓰고, 운영은 7일간 사용이 없으면 멈추는 제한이 없는 Pro로 월 25달러입니다. n8n Cloud는 월 24유로 정도이고 데이터가 유럽에 보관되는 점은 보안성 검토 대상입니다. OCR은 1차 파일럿에서는 끄고, 운영에서도 월 15달러 이하입니다. 합계는 1차 파일럿 월 6만 5천원, 운영 월 10~12만원 정도입니다. n8n을 직접 설치해 운영하고 Supabase 무료를 유지하면 월 4~6만원까지 줄일 수 있지만, 서버 관리 부담이 생깁니다. 계정은 개인이 아니라 조직 명의로 만들고 법인카드로 결제하는 것을 전제로 했습니다.");
  }

  // 3-6 보안 · 리스크
  {
    const s = newContent("03 구현 방안", "3-6  SECURITY & RISK", "보안 · 리스크 대응", "외부 클라우드를 쓰는 만큼 보안성 검토를 먼저 받고, 장애가 나도 담당자가 직접 처리할 경로를 남겨 둡니다");
    card(s, MX, 2.0, 4.65, 4.62, { name: "sec" });
    await iconSq(s, "LuShieldCheck", MX + 0.25, 2.2, 0.5, C.text2);
    txt(s, "보안 · 개인정보", { x: MX + 0.9, y: 2.2, w: 3.5, h: 0.5, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const secs = [
      ["LuGlobe", "국내 리전 우선 · 보안성 검토", "Supabase 서울, n8n Cloud는 EU 보관\n→ 검토 결과에 따라 자체 호스팅"],
      ["LuEyeOff", "사진은 최소 전송 · 위치정보 제거", "입력을 학습에 쓰는 무료 등급 제외"],
      ["LuTimer", "사진 비공개 저장 · 90일 후 삭제", "원본은 그룹웨어 첨부로 보존"],
      ["LuKeyRound", "계정 · 키는 조직 소유로 관리", "관리자 2인 · 2단계 인증 · 감사 기록"],
    ];
    let y = 2.92;
    for (const [ic, a, b] of secs) {
      await iconDot(s, ic, MX + 0.28, y + 0.04, 0.4, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 12 })], { x: MX + 0.85, y, w: 3.65, h: 0.8, fontSize: 13.5 });
      y += 0.9;
    }
    const risks = [
      ["보직자 참여 저조", "QR · 30초 흐름, 메일 리마인드, 대리 접수 허용"],
      ["예약 없는 이용 누락", "키 태그 QR, 누계 공백 감지 → 담당자 확인"],
      ["OCR API · n8n 장애", "담당자가 사진 보고 입력, 실패 건 자동 재시도"],
      ["메일 수신 차단 · 지연", "발신 도메인 인증, 필요 시 SMS로 전환"],
      ["보안성 검토 지연", "데이터 흐름 자료 선제 준비, 1차는 OCR 끔"],
      ["요금 · 정책 변경", "공급자를 바꿀 수 있는 구조, 월 사용량 점검"],
    ];
    const rows = [[TH("리스크"), TH("대응")], ...risks.map(([a, b]) => [TD(a, { bold: true, color: C.text2, fontSize: 12.5 }), TD(b, { fontSize: 12.5 })])];
    table(s, rows, { x: 5.55, y: 2.0, w: XR - 5.55, colW: [2.55, XR - 5.55 - 2.55], rowH: [0.42, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7] });
    s.addNotes("보안과 리스크입니다. 외부 클라우드를 쓰기 때문에 착수 전에 보안성 검토를 받는 것을 전제로 했습니다. 데이터베이스와 사진은 Supabase 서울 리전에 두고, n8n Cloud는 데이터가 유럽에 보관되므로 검토 결과에 따라 국내에 직접 설치하는 방식으로 바꿀 수 있습니다. 사진은 필요한 곳에만 보내고 위치정보를 지운 뒤 전송하며, 입력을 학습에 쓰는 무료 등급은 쓰지 않습니다. 사진은 비공개로 저장하고 90일 뒤 삭제하며, 계정과 키는 조직 명의로 관리합니다. 리스크 중 가장 중요한 것은 보직자 참여이고, 이번에 새로 추가한 것은 예약 없는 이용입니다. 차량 키 태그에도 QR을 붙이고, 접수 없이 운행된 건은 누계 공백으로 잡아냅니다. OCR이나 n8n에 장애가 나도 담당자가 사진을 보고 직접 입력할 수 있습니다.");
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
      ["0", "하네스 · 로컬 환경", [[1, 1, "main"]]],
      ["1", "도메인 · DB", [[2, 2, "main"]]],
      ["2", "보직자 접수 화면", [[3, 4, "main"]]],
      ["3", "담당자 검토 콘솔", [[4, 5, "main"]]],
      ["4", "n8n 워크플로우 · 알림", [[1, 5, "prep", "클라우드 계정 · 보안성 검토 요청"], [6, 6, "main"], [7, 8, "pilot", "1차 파일럿"]]],
      ["5", "OCR API 연동 · 비교", [[4, 6, "prep", "샘플 평가 · 승인 요청"], [7, 8, "main"]]],
      ["6", "예상 거리 (경로)", [[9, 9, "main"]]],
      ["7", "그룹웨어 등록 고도화", [[1, 8, "prep", "연동 방식 협의 (C2 확장 · API 여부)"], [9, 10, "main"]]],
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
    s.addNotes("추진 일정입니다. 첫 주에 하네스, 즉 자동 테스트와 모의 그룹웨어, 로컬 Supabase와 n8n 환경을 먼저 만들고, 도메인 규칙, 보직자 접수 화면, 담당자 검토 콘솔, 알림과 누락 추적 순서로 6주차까지 구축합니다. 여기까지만 해도 판독 없이 담당자가 사진을 보고 입력하는 방식으로 운영할 수 있기 때문에, 7~8주차에 1차 파일럿을 해서 확인·연락이 실제로 줄어드는지 먼저 검증합니다. 이 기간에 쌓이는 실제 사진과 담당자 확정값이 OCR 정확도 평가 자료가 됩니다. 이후 판독, 예상 거리, 그룹웨어 등록 고도화를 더해 12주차부터 2차 파일럿을 운영합니다. 클라우드 계정 개설과 보안성 검토 요청, 그룹웨어 연동 방식 협의는 첫 주부터 병행해야 일정이 지켜집니다.");
  }

  // 4-2 역할 분담·인계
  {
    const s = newContent("04 추진 계획", "4-2  ROLES & HANDOVER", "역할 분담 및 인계", "기업부설연구소가 주관해 구축 · 운영하고, GA센터 1팀과 보직자가 파일럿에 참여합니다");
    const roles = [
      ["LuFlaskConical", C.accent1, "기업부설연구소", "주관", "하네스 구축 · 개발 · 운영\n클라우드 계정 · 보안성 검토\n그룹웨어 연동 방식 협의"],
      ["LuFileText", C.text2, "BPO지원그룹", "기획 · 설계", "설계안 · 작업지시서 작성\n현행 기준값 측정 · 자료 확보\n파일럿 효과 분석"],
      ["LuClipboardCheck", C.accent4, "GA센터 1팀", "차량 정산 담당", "검토 콘솔 사용 · 확정 · 등록\n차량 · 주차장(층) 정보 제공\n예약 목록 업로드 (1차)"],
      ["LuUsers", C.accent2, "보직자 · 실무 담당자", "운행자", "반납 시 QR 접수 (30초)\n예약 없이 써도 QR 접수\n파일럿 참여 · 피드백"],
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
      ["2", "Claude Code 작업지시서 (.md)", "하네스부터 단계별 완료 조건,\n업무 규칙 23개 · n8n 워크플로우 · OCR 평가"],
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
      run("AI 코딩 도구가 스스로 결과를 검증하도록\n먼저 만드는 작업 환경 (자동 테스트 · 모의\n그룹웨어 · 로컬 n8n · OCR 평가) — 실제\n시스템 없이도 개발 · 검증할 수 있습니다", { color: C.background2, fontSize: 11.5 }),
    ], { x: kx + 0.5, y: 5.08, w: kw - 0.95, h: 1.3, fontSize: 13, valign: "middle" });
    s.addNotes("역할 분담입니다. 기업부설연구소가 주관 부서로서 이 작업지시서를 Claude Code에 넣어 하네스부터 단계적으로 구축하고, 클라우드 계정 개설과 보안성 검토, 그룹웨어 연동 방식 협의를 맡습니다. 저희 BPO지원그룹은 설계와 작업지시서를 만들고, 파일럿 전에 현행 연락 건수 같은 기준값을 측정하고 효과를 분석합니다. GA센터 1팀 정산 담당자는 검토 콘솔의 실제 사용자로서 확정과 등록을 하고, 차량과 주차장 층 정보, 그리고 1차 파일럿 동안은 그룹웨어 예약 목록을 올려 주셔야 합니다. 보직자와 실무 담당자분들은 예약 여부와 관계없이 반납 때 30초 접수와 피드백으로 참여합니다.");
  }

  // 4-3 기대효과·KPI
  {
    const s = newContent("04 추진 계획", "4-3  EXPECTED IMPACT", "기대효과 및 성과지표", "파일럿에서 여섯 가지 지표로 효과를 검증하고, 목표치는 현행 측정 후 확정합니다");
    const effects = [
      ["LuPhoneOff", C.accent1, "확인 · 연락 제거", "셀토스 이용마다 하던 연락 제거\n예외(미접수 · 예약 없음)만 확인"],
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
      ["담당자 확인 · 연락 건수", "월 연락 건수 (현행 약 9~13건)", "90% 이상 감소"],
      ["반납 후 24시간 내 접수율", "접수 시각 − 예약 종료", "95% 이상"],
      ["반납 → 일지 등록 기간", "등록일 − 운행일", "1영업일 이내"],
      ["담당자 1건 처리 시간", "콘솔 열람 ~ 등록 완료", "1분 이내"],
      ["도착누계 오류", "역전 · 정정 · 누계 공백 건수", "0건"],
      ["층 포함 주차 위치 기재율", "층 · 기둥 모두 기재 비율", "100%"],
    ];
    const rows = [[TH("지표"), TH("측정 방법"), TH("목표(안)")], ...k.map(([a, b, c]) => [TD(a, { bold: true, color: C.text2, fontSize: 13 }), TD(b), TD(c, { bold: true, color: C.accent1, fontSize: 13 })])];
    table(s, rows, { x: 5.75, y: 2.0, w: XR - 5.75, colW: [2.45, XR - 5.75 - 2.45 - 1.6, 1.6], rowH: [0.42, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56] });
    await keyMsg(s, "LuChartColumn", C.accent1, "현행 기준값(셀토스 월 연락 건수 · 등록 소요일)은 1차 파일럿 전 2주간 GA센터 1팀과 함께 측정합니다");
    s.addNotes("기대효과와 성과지표입니다. 가장 큰 효과는 셀토스를 이용할 때마다 하던 담당자의 확인·연락이 사라지는 것입니다. 담당자가 연락하는 경우는 메일 두 번에도 접수가 없거나 미기록 운행이 의심되는 예외뿐이고, 보직자분들의 응대 부담도 줄어듭니다. 또 누락과 누계 오류를 사람이 아니라 시스템이 막기 때문에, 담당자가 바뀌거나 부재해도 같은 품질이 유지됩니다. 지표는 여섯 가지로, 연락 건수, 24시간 내 접수율, 등록까지 걸리는 기간, 담당자 처리 시간, 누계 오류, 층을 포함한 주차 위치 기재율입니다. 연락 건수는 셀토스 이용 건수 기준으로 월 9~13건 정도로 보고 있지만, 1차 파일럿 전 2주간 GA센터 1팀과 함께 실제로 측정하고, 목표치는 그 결과로 확정하겠습니다.");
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
      ["LuCloud", "클라우드 구성 승인", "호스팅 · Supabase · n8n,\n월 약 10만원 · 보안성 검토"],
      ["LuCar", "1차 파일럿 범위", "차량 3대 · 2주, 셀토스 중심\n판독 없이 수집 · 추적부터"],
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
    txt(s, [run("다음 단계   ", { bold: true, color: C.accent1 }), run("그룹웨어 화면 확보 · 보안성 검토 요청  →  작업지시서 v0.4  →  기업부설연구소 인계 · 하네스 구축 착수", { color: C.background1 })], { x: MX, y: 6.3, w: CW, h: 0.4, fontSize: 14, valign: "middle" });
    s.addNotes("결론입니다. 운행 기록을 사람이 챙기는 구조에서 시스템이 챙기는 구조로 바꾸는 것이 핵심입니다. 보직자는 현장에서 사진만 남기고, 누락은 시스템이 추적하며, 확정은 정산 담당자가 합니다. 결정이 필요한 사항은 네 가지입니다. 첫째, 기업부설연구소 주관으로 추진하는 것에 대한 승인과 담당 지정. 둘째, GA센터 1팀의 파일럿 참여와 기준 자료 제공. 셋째, 사내 서버 대신 웹 호스팅, Supabase, n8n, OCR API로 구성하는 클라우드 구성과 월 10만원 안팎의 비용, 그리고 보안성 검토 요청. 넷째, 1차 파일럿 범위로 차량 3대를 2주간, 셀토스를 중심으로 판독 없이 수집과 추적부터 시작하는 것입니다. 승인해 주시면 그룹웨어 화면을 확보하고 보안성 검토를 요청해 작업지시서를 보완한 뒤 기업부설연구소에 인계하겠습니다.");
  }

  // =====================================================================
  // 부록
  // =====================================================================
  pres.addSection({ title: "부록" });
  sectionSlide("부록", "APPENDIX", "A", "부록 · 상세 설계", "상태 흐름  ·  업무 규칙  ·  필드 매핑  ·  확인 필요 사항",
    [["A1", "운행 상태 흐름 · 데이터"], ["A2", "업무 검증 규칙 23개"], ["A3", "그룹웨어 필드 매핑"], ["A4", "확인 필요 사항 · 미결정"]], -1);

  // A1
  {
    const s = newContent("부록", "A1  STATE & DATA", "운행 상태 흐름과 데이터 구성", "운행 건은 예약 가져오기(또는 예약 없는 접수)부터 그룹웨어 등록까지 상태로 관리하고, 모든 변경을 기록합니다");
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
    sub(1, "메일 알림", "예약 건 1차 · 2차");
    sub(2, "보완 요청", "NEEDS_INFO", "warn");
    sub(3, "등록 실패", "FAILED", "err");
    txt(s, "재촬영 → 판독 후 검토 대기로", { x: xs[2] - gap + 0.04, y: by + 0.7, w: cw + gap, h: 0.28, fontSize: 10, align: "center" });
    txt(s, "재시도 또는 입력 도우미로 등록", { x: xs[4], y: by + 0.1, w: cw, h: 0.45, fontSize: 10.5, valign: "middle", align: "center" });
    arrowR(s, xs[3] + cw + 0.06, by + 0.325, gap - 0.12);

    txt(s, "주요 데이터", { x: MX, y: 4.25, w: 4, h: 0.34, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const ents = [
      ["사용자", "역할 · 소속 · 알림 채널"], ["차량", "차량번호 · 유종 · QR · 주차장"], ["주차장", "층 목록 · 기둥 표기 규칙"], ["예약", "가져오기 · 예약자 · 시간"], ["운행", "상태 · 예약 여부 · 누계 · 층 · 기둥"],
      ["사진 · 판독", "종류 · 촬영시각 · 공급자 · 결과 · 신뢰도"], ["주유 기록", "일시 · 금액 · 유종 · 승인번호"], ["알림", "종류 · 예정/발송 시각 · 채널 · 취소"], ["등록 · 이벤트", "등록 상태 · 이벤트 발행 · 중복방지 키"], ["감사 기록", "수행자 · 변경 전/후 · 시각"],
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
    const s = newContent("부록", "A2  BUSINESS RULES", "업무 검증 규칙 23개", "수치 기준(100 km · 30% · 30만원 · 30분 등)은 설정값으로 분리해 파일럿 결과로 조정합니다 · 상세: 작업지시서 §6");
    const br = [
      ["BR-01", "도착누계 ≥ 출발누계", "확정 불가"], ["BR-02", "거리 = 도착누계 − 출발누계 (정수 km)", "—"], ["BR-03", "거리 상한: 시간당 100 km, 건당 1,000 km", "경고 · 사유"], ["BR-04", "판독–예상 거리 편차 > max(20 km, 30%)", "경고"], ["BR-05", "판독 불가 · 신뢰도 낮음 → 자동 채움 안 함", "담당자 입력"], ["BR-06", "예상 = 출발누계 + 경로거리 × 보정계수", "—"], ["BR-07", "경로 = 기지 → 경유지(≤5) → 목적지 → 기지", "입력 제한"], ["BR-08", "주차 = 주차장명 + 층(필수) + 기둥(표기 규칙)", "담당자 확인"], ["BR-09", "주유일시 → 날짜 / 시(00~23) / 분(00~59)", "—"], ["BR-10", "주유일시가 예약 시간 범위 밖", "경고"], ["BR-11", "주유금액 0원 초과 30만원 이하", "오류 · 경고"],
      ["BR-12", "영수증 유종 ≠ 차량 유종", "경고"], ["BR-13", "법인카드 끝 4자리 불일치 (목록 제공 시)", "경고"], ["BR-14", "예약당 일지 1건, 승인번호 중복 금지", "차단"], ["BR-15", "같은 차량은 운행 순서대로 확정", "경고"], ["BR-16", "사진 촬영시각이 예약 ±12시간 밖", "경고"], ["BR-17", "담당자 확정 전 등록 금지, 원값 · 확정값 기록", "차단"], ["BR-18", "접수 요건: 계기판 · 기둥 사진 + 층 선택", "접수 불가"], ["BR-19", "사용목적은 그룹웨어 옵션 중 선택", "선택 강제"], ["BR-20", "취소 영수증", "등록 불가"], ["BR-21", "예약 건 리마인드: 종료+30분 · 익일 09시", "—"], ["BR-22", "위치 공유: 같은 차량 다음 예약자에게만", "—"], ["BR-23", "예약 없는 접수: 출발 시각 · 목적지 필수", "담당자 확인"],
    ];
    const tw = (CW - 0.3) / 2;
    for (let h = 0; h < 2; h++) {
      const part = h === 0 ? br.slice(0, 12) : br.slice(12);
      const rows = [[TH("ID", { fontSize: 12 }), TH("규칙", { fontSize: 12 }), TH("위반 시", { fontSize: 12 })], ...part.map(([a, b, c]) => [TD(a, { bold: true, color: C.accent1, fontSize: 11 }), TD(b, { fontSize: 11, color: C.text2 }), TD(c, { fontSize: 11, color: c === "—" ? C.text1 : C.accent6, bold: c !== "—" })])];
      table(s, rows, { x: MX + h * (tw + 0.3), y: 2.0, w: tw, colW: [0.8, 3.85, tw - 4.65], rowH: [0.38, ...Array(part.length).fill(0.37)], margin: [0.03, 0.1, 0.03, 0.1] });
    }
  }

  // A3
  {
    const s = newContent("부록", "A3  FIELD MAPPING", "그룹웨어 필드 매핑", "그룹웨어 입력 필드별로 값의 출처와 변환 · 검증 규칙을 정리했습니다 — 모든 값은 정산 담당자가 확정합니다");
    const src = (t, kind) => ({ text: t, options: { fontSize: 11, valign: "middle", bold: true, color: kind === "ocr" ? C.accent1 : kind === "auto" ? C.text1 : kind === "user" ? C.accent5 : C.accent3, fill: kind === "ocr" ? { color: C.accent1, transparency: 90 } : undefined } });
    const m = [
      ["운행", "예약정보", "드롭다운 (최근 예약)", ["예약 가져오기 · 자동 매칭", "app"], "예약 없는 이용은 담당자 확인 후 처리"],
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
    txt(s, "남은 확인 사항 (조직 맥락)", { x: MX + 0.88, y: 2.2, w: 4.5, h: 0.48, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const items = [
      "예약 없이 이용한 운행의 그룹웨어 일지 처리",
      "타인 예약 일지 작성 화면 (캡처 예정)",
      "그룹웨어 사외 접근 · 예약 내보내기 · API",
      "외부 클라우드 보안성 검토 절차 · 기준",
      "회사 메일의 외부 발신 메일 수신 여부",
      "주차장별 층 구성 · 기둥 표기 체계",
      "클라우드 계정용 조직 메일 · 결제 수단",
    ];
    let y = 2.92;
    for (const t of items) {
      s.addShape(S.ROUNDED_RECTANGLE, { x: MX + 0.3, y: y + 0.07, w: 0.22, h: 0.22, rectRadius: 0.04, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.25 }, objectName: nm("checkbox") });
      txt(s, t, { x: MX + 0.7, y, w: 4.75, h: 0.36, fontSize: 13, color: C.text2, valign: "middle" });
      y += 0.45;
    }
    s.addShape(S.LINE, { x: MX + 0.3, y: 6.05, w: 5.0, h: 0, line: { color: C.text1, transparency: 80, width: 0.75, dashType: "dash" }, objectName: nm("divider") });
    txt(s, [run("확인 완료 (12/15)  ", { bold: true, color: C.accent5 }), run("차량 3대 · 예약 주체 · 연락 기준 · 영수증 실물 없음 · 메신저 폐쇄망 · 모바일 사내 앱")], { x: MX + 0.3, y: 6.09, w: 5.05, h: 0.44, fontSize: 10.5, valign: "middle" });
    const d = [
      ["그룹웨어 등록 방식", "C1 복사 → C2 확장", "기업부설연구소"],
      ["예약 정보 읽기", "CSV 업로드 → C2 확장", "기업부설연구소"],
      ["알림 채널", "회사 메일, 필요 시 SMS", "기업부설연구소"],
      ["OCR API", "Vision LLM 기본, 비교 평가", "기업부설연구소"],
      ["n8n 운영 방식", "Cloud → 자체 호스팅 검토", "보안성 검토 부서"],
      ["호스팅 · DB", "Vercel Pro · Supabase 서울", "기업부설연구소"],
      ["사진 보관 기간", "90일", "GA센터 · 보안"],
      ["파일럿 대상", "차량 3대, 1차 2주", "현업 · GA센터"],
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
