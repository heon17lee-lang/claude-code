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
    s.addText("기록이 없던 업무차량 9대의 운행일지를\n시스템이 처음부터 기록하는 구조로\n운행자는 사진만, 정산 담당자는 확인만", { placeholder: "body" });
    pill(s, "Claude Code 작업지시서 v0.12 별첨  ·  의사결정 요청 포함", 0.75, 4.82, 4.75, 0.38, { fill: C.text2, line: { color: C.background1, transparency: 60, width: 0.75 }, fs: 12 });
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
    s.addNotes("업무차량 운행일지 자동화 설계안 v0.4를 보고드립니다. 대상은 DS지원사업부 7대와 ESOP사업부 2대, 모두 9대입니다. 인터뷰로 확인해 보니 9대 모두 지금은 그룹웨어를 포함해 어디에도 운행일지가 남지 않고 있습니다. 그래서 이번 설계는 있던 기록을 자동화하는 것이 아니라 기록 체계를 처음 세우는 일입니다. 업무차량은 앱에서 빈 시간만 골라 예약하고, 반납할 때 차량 공유 앱처럼 사진 두세 장과 주차 위치만 남기면, 판독과 규칙 검사를 통과한 건은 바로 운행일지에 기록됩니다. 정산 담당자 한 분은 경고가 있는 건만 사진과 대조해 확인하고 월말에 마감합니다. 구성은 사내 서버나 그룹웨어 연동 없이 웹 호스팅, Supabase, n8n, OCR API를 쓰는 개별 프로젝트입니다.");
  }

  // =====================================================================
  // 요약
  // =====================================================================
  {
    const s = newContent("표지 · 요약", "EXECUTIVE SUMMARY", "요약", "기록이 없던 9대에 기록 체계를 새로 세우고, 기록은 시스템이, 확인은 경고 건만 담당자가 하도록 설계했습니다");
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
    const stats = [["기록 0%", "9대 모두 운행일지 없음", C.accent6], ["매 건 연락", "업무차량 이용마다 확인", C.accent4], ["구분 없음", "사업부 · 구분 기록 없음", C.text2], ["개인 의존", "사진 · 메모 개인 보관", C.text2]];
    stats.forEach(([a, b, c], i) => {
      const x = 3.5 + i * 2.235;
      txt(s, a, { x, y: 2.08, w: 2.15, h: 0.46, fontSize: 22, bold: true, color: c, valign: "middle" });
      txt(s, b, { x, y: 2.54, w: 2.15, h: 0.28, fontSize: 12, valign: "middle" });
    });
    // 2) 설계
    panel(s, MX, 3.05, CW, 0.95, { name: "summary-row" });
    await rowLabel(3.05, 0.95, "LuCpu", "설계", "TO-BE");
    const flow = [["LuCalendarCheck", C.accent1, "예약", "앱 · 겹침 방지"], ["LuCamera", C.accent2, "반납", "사진 · 위치 선택"], ["LuFileCheck", C.accent3, "자동 기록", "판독 · 규칙 검사"], ["LuUserCheck", C.accent4, "확인 · 마감", "경고 건 · 월 마감"]];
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
    txt(s, "운행자는 사진만, 운전 담당은 시작 · 마침만, 정산 담당자는 경고 건과 월 마감만", { x: 3.5, y: 4.22, w: 9.0, h: 0.32, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
    const chips = ["운행자: 예약 → 사진 → 위치 선택", "시스템: 판독 · 자동 기록 · 알림", "담당자: 경고 건 확인 · 마감"];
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
    const nx = [["기업부설연구소 주관", "추진 승인 · 인계", "하네스부터 단계 구축"], ["2단계 파일럿", "1차 기흥/화성 5대 W8~9", "2차 9대 전체 W13~15"], ["클라우드 구성", "호스팅 · DB · n8n · OCR", "운영 월 약 10~16만원"]];
    for (let i = 0; i < 3; i++) {
      const x = 3.5 + i * 3.1;
      card(s, x, 5.34, 2.74, 0.95, { line: false, r: 0.1, name: "next-step" });
      badge(s, i + 1, x + 0.18, 5.44, 0.32);
      txt(s, nx[i][0], { x: x + 0.6, y: 5.44, w: 2.1, h: 0.32, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
      txt(s, nx[i][1] + "\n" + nx[i][2], { x: x + 0.6, y: 5.79, w: 2.1, h: 0.46, fontSize: 12 });
      if (i < 2) await stepArrow(s, x + 2.77, 5.67, 0.3);
    }
    txt(s, "※ 대상 9대 = DS지원사업부 7(사내물류 5 · 업무차량 2) + ESOP사업부 2(업무차량) — 그룹웨어 연동 없이 이 시스템이 기록 원본\n※ 1차 파일럿은 판독 없이 예약 · 반납 · 기록 · 추적을 먼저 검증하고, 실차 판독 테스트 3회를 거쳐 판독 자동 채움을 켭니다", { x: MX, y: 6.46, w: CW, h: 0.4, fontSize: 10, valign: "middle" });
    s.addNotes("요약입니다. 현황부터 보면, 대상 9대 모두 지금은 운행일지가 없습니다. 사업부나 사내물류·업무차량 구분도 기록에 남지 않았고, 업무차량은 이용할 때마다 정산 담당자가 확인하거나 연락해야 알 수 있으며, 계기판 사진이나 주차 메모는 운행한 분이 개인적으로 챙깁니다. 설계는 네 단계입니다. 업무차량은 앱에서 빈 시간만 골라 예약하고, 반납할 때 사진과 주차 위치를 남기면, 시스템이 판독과 규칙 검사를 해서 통과한 건은 바로 기록하고, 경고가 있는 건만 정산 담당자가 확인한 뒤 월말에 마감합니다. 사내물류 차량은 예약 없이 운전 담당이 하루 시작과 끝만 누르면 하루 한 줄로 기록됩니다. 추진은 기업부설연구소 주관으로, 1차 파일럿은 기흥/화성 5대로 판독 없이 기록 체계부터 검증하고, 2차 파일럿에서 9대 전체로 넓힙니다. 운영비는 월 10~16만원 수준입니다.");
  }

  // =====================================================================
  // 목차
  // =====================================================================
  {
    const s = newContent("표지 · 요약", "CONTENTS", "목차", "현황 분석부터 To-Be 설계, 구현 방안, 추진 계획과 의사결정 요청까지 정리했습니다");
    const cols = [
      ["LuClipboardList", "01", "현황 분석 (AS-IS)", [["1-1 차량 9대 · 기록 현황", 1], ["1-2 현행 업무 흐름"], ["1-3 사람 의존 구조", 1], ["1-4 기록 항목 · 값 출처"]]],
      ["LuWandSparkles", "02", "To-Be 설계", [["2-1 새 기록 프로세스", 1], ["2-2 업무차량 예약"], ["2-3 반납 (차량 공유 앱식)", 1], ["2-4 실물 키 인계", 1], ["2-5 관리 콘솔 · 자동 기록", 1], ["2-6 누락 없는 수집"], ["2-7 계기판 · 기준 누계"], ["2-8 주차 위치 · 주유"], ["2-9 사내물류 차량-일", 1], ["2-10 탑승 안내 · 위치 원칙"]]],
      ["LuBlocks", "03", "구현 방안", [["3-1 시스템 구성", 1], ["3-2 n8n 워크플로우"], ["3-3 OCR API 선정"], ["3-4 실차 판독 반복 테스트", 1], ["3-5 기록 원본 · 내보내기", 1], ["3-6 서비스 · 비용"], ["3-7 보안 · 리스크"]]],
      ["LuFlag", "04", "추진 계획", [["4-1 추진 일정 · 파일럿"], ["4-2 역할 분담 · 인계"], ["4-3 기대효과 · 성과지표", 1], ["4-4 결론 및 결정 요청", 1]]],
    ];
    const w = 2.84, gap = (CW - 4 * w) / 3;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + gap);
      const [ic, no, head, items] = cols[i];
      card(s, x, 2.0, w, 4.6, { name: "toc-card" });
      await iconSq(s, ic, x + 0.25, 2.25, 0.52, C.accent1);
      txt(s, no, { x: x + w - 1.1, y: 2.25, w: 0.85, h: 0.52, fontSize: 24, bold: true, color: C.accent1, transparency: 30, align: "right", valign: "middle" });
      txt(s, head, { x: x + 0.25, y: 2.95, w: w - 0.45, h: 0.4, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
      txt(s, items.map(([t, hl], k) => run(t, { bold: !!hl, color: hl ? C.accent1 : C.text1, breakLine: k < items.length - 1 })), { x: x + 0.25, y: 3.55, w: w - 0.35, h: 2.95, fontSize: 13, paraSpaceAfter: 5 });
    }
    txt(s, "파란색 항목은 이번 보고에서 중점 논의할 내용입니다  ·  부록 A1~A4: 상태 흐름 · 업무 규칙 36개 · 운행일지 항목 · 확인 필요 사항", { x: MX, y: 6.68, w: CW, h: 0.26, fontSize: 10, valign: "middle" });
  }

  // =====================================================================
  // SECTION 01
  // =====================================================================
  pres.addSection({ title: "01 현황 분석" });
  sectionSlide("01 현황 분석", "SECTION", "01", "현황 분석 (AS-IS)", "차량 9대 · 기록 현황  ·  현행 흐름  ·  사람 의존 구조  ·  기록 항목", TOC, 0);

  // 1-1 차량 9대 · 기록 현황
  {
    const s = newContent("01 현황 분석", "1-1  VEHICLES & RECORDS", "차량 9대 · 기록 현황", "사내물류 5대는 거의 매일, 업무차량 4대는 주 2~3회 운행하지만 어느 곳에도 운행일지가 없습니다");
    const F = 11.5;
    const H = (t) => TH(t, { fontSize: 12, align: "center" });
    const c = (t, o = {}) => TD(t, { fontSize: F, align: "center", ...o });
    const none = () => c("없음", { bold: true, color: C.accent6 });
    const logiFill = { fill: { color: C.accent4, transparency: 93 } };
    const bizFill = { fill: { color: C.accent1, transparency: 93 } };
    const rows = [
      [H("사업부"), H("구분"), H("차량"), H("대수"), H("사용 위치"), H("유종"), H("이용"), H("현재 일지")],
      [c("DS지원사업부", { rowspan: 5, bold: true, color: C.text2 }), c("사내물류", { rowspan: 3, bold: true, color: C.accent4, ...logiFill }), c("카니발", { color: C.text2, bold: true }), c("2"), c("기흥/화성"), c("휘발유"), c("거의 매일"), none()],
      [c("스타리아", { color: C.text2, bold: true }), c("2"), c("기흥/화성"), c("경유", { bold: true, color: C.text2 }), c("거의 매일"), none()],
      [c("레이", { color: C.text2, bold: true }), c("1"), c("평택"), c("휘발유"), c("거의 매일"), none()],
      [c("업무차량", { rowspan: 2, bold: true, color: C.accent1, ...bizFill }), c("셀토스", { color: C.text2, bold: true }), c("1"), c("기흥/화성"), c("휘발유"), c("주 2~3회"), none()],
      [c("티볼리", { color: C.text2, bold: true }), c("1"), c("평택"), c("휘발유"), c("주 2~3회*"), none()],
      [c("ESOP사업부", { bold: true, color: C.text2 }), c("업무차량", { bold: true, color: C.accent1, ...bizFill }), c("스포티지", { color: C.text2, bold: true }), c("2"), c("동탄"), c("휘발유"), c("주 2~3회*"), none()],
      [c("합계", { bold: true, color: C.text2, fill: { color: C.background2 } }), c("사내물류 5 · 업무 4", { bold: true, color: C.text2, fill: { color: C.background2 }, colspan: 2 }), c("9", { bold: true, color: C.text2, fill: { color: C.background2 } }), c("3개 위치", { fill: { color: C.background2 } }), c("경유 2", { fill: { color: C.background2 } }), c("예약 대상 4", { fill: { color: C.background2 } }), c("9대 없음", { bold: true, color: C.accent6, fill: { color: C.background2 } })],
    ];
    table(s, rows, { x: MX, y: 1.98, w: 8.0, colW: [1.3, 1.05, 1.0, 0.55, 1.1, 0.75, 1.1, 1.15], rowH: [0.38, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4], margin: [0.02, 0.06, 0.02, 0.06] });
    // 운영 방식 범례
    const ly = 5.3;
    pill(s, "사내물류", MX, ly, 0.95, 0.28, { fill: C.accent4, fs: 10.5, r: 0.06 });
    txt(s, "예약 없이 상시 운행 · 업무 이동 불가 · 고정 담당(연차 땐 백업) 운전 · 직원 간혹 탑승", { x: MX + 1.05, y: ly, w: 7.0, h: 0.28, fontSize: 11, valign: "middle" });
    pill(s, "업무차량", MX, ly + 0.34, 0.95, 0.28, { fill: C.accent1, fs: 10.5, r: 0.06 });
    txt(s, "예약 후 이용(보직자는 예약 없이 쓰기도 함) · 이용할 때마다 담당자가 연락  ·  * 이용 빈도 가정", { x: MX + 1.05, y: ly + 0.34, w: 7.0, h: 0.28, fontSize: 11, valign: "middle" });

    const tx0 = 8.85, tw = XR - tx0, th = 0.9, tg = (5.98 - 1.98 - 4 * th) / 3;
    const tiles = [
      ["LuFileX", C.accent6, "0%", "현재 운행일지 기록률", "9대 모두 그룹웨어에도 기록 없음"],
      ["LuCalendarDays", C.accent1, "월 150~160건", "운행일지", "예상 · 사내물류 110 + 업무 36~52"],
      ["LuCamera", C.accent2, "월 300~450장", "반납 사진", "계기판 · 주차 · 영수증 (실물 없음)"],
      ["LuMail", C.accent3, "메일 알림", "메신저는 폐쇄망", "회사 메일 기본 · SMS 선택"],
    ];
    for (let i = 0; i < 4; i++) {
      const x = tx0, y = 1.98 + i * (th + tg);
      card(s, x, y, tw, th, { name: "tile" });
      await iconSq(s, tiles[i][0], x + 0.18, y + (th - 0.44) / 2, 0.44, tiles[i][1]);
      txt(s, [run(tiles[i][2] + "  ", { bold: true, color: tiles[i][1], fontSize: 18 }), run(tiles[i][3], { bold: true, color: C.text2, fontSize: 12 })], { x: x + 0.78, y: y + 0.1, w: tw - 0.88, h: 0.4, valign: "middle" });
      txt(s, tiles[i][4], { x: x + 0.78, y: y + 0.5, w: tw - 0.88, h: 0.3, fontSize: 11, valign: "middle" });
    }
    await keyMsg(s, "LuTarget", C.accent6, "있던 기록을 자동화하는 일이 아니라, 기록 체계를 처음 세우는 일입니다 — 기록 시작일부터 이 시스템이 원본");
    s.addNotes("먼저 대상 차량과 기록 현황입니다. DS지원사업부는 사내물류 차량으로 기흥/화성의 카니발 2대와 스타리아 2대, 평택의 레이 1대가 있고, 업무차량으로 기흥/화성 셀토스와 평택 티볼리가 있습니다. ESOP사업부는 동탄에 업무차량 스포티지 2대가 있습니다. 유종은 스타리아만 경유이고 나머지는 휘발유입니다. 사내물류 차량은 예약 없이 거의 매일 상시 운행하고 업무 이동에는 쓸 수 없으며, 차량마다 고정 담당이 운전하다 연차 때는 백업 인원이 운전합니다. 업무차량은 예약 후 쓰지만 보직자분들은 예약 없이 쓰기도 합니다. 인터뷰 결과 9대 모두, 두 사업부와 두 구분 모두 지금은 운행일지가 없습니다. 스타리아는 담당자가 입력하는 줄 알았지만 최근 확인해 보니 기록이 없었습니다. 기록을 시작하면 운행일지는 월 150~160건, 반납 사진은 월 300~450장 정도로 예상합니다. 결국 이번 일은 기록 체계를 처음 세우는 일이고, 기록 시작일부터 이 시스템이 원본이 됩니다.");
  }

  // 1-2 현행 업무 흐름 (3개 레인)
  {
    const s = newContent("01 현황 분석", "1-2  CURRENT PROCESS", "현행 업무 흐름 — 정해진 기록 경로가 없습니다", "업무차량은 이용할 때마다 연락해야 알 수 있고, 매일 다니는 사내물류 차량은 기록 자체가 남지 않습니다");
    const lh = 1.12;
    const yU = 1.98, yS = 3.5, yL = 4.86;
    pill(s, "운행자\n(업무차량)", MX, yU, 1.3, lh, { fill: C.text2, fs: 13, r: 0.12 });
    pill(s, "정산 담당자\n(GA센터 1팀)", MX, yS, 1.3, lh, { fill: C.accent4, fs: 12.5, r: 0.12 });
    pill(s, "운전 담당\n(사내물류)", MX, yL, 1.3, lh, { fill: C.accent2, fs: 13, r: 0.12 });
    const lx = 2.1, g = 0.25, sw = (XR - lx - 3 * g) / 4;
    const X = (i) => lx + i * (sw + g);
    const cell = async (i, y, n, title, desc, kind) => {
      const col = kind === "err" ? C.accent6 : kind === "hl" ? C.accent4 : null;
      if (col) card(s, X(i), y, sw, lh, { fill: col, transparency: 92, line: { color: col, width: 1 }, name: "step" });
      else card(s, X(i), y, sw, lh, { name: "step" });
      badge(s, n, X(i) + 0.2, y + 0.18, 0.32, { fill: col || C.accent1 });
      txt(s, title, { x: X(i) + 0.65, y: y + 0.16, w: sw - 0.8, h: 0.36, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
      txt(s, desc, { x: X(i) + 0.2, y: y + 0.58, w: sw - 0.3, h: 0.48, fontSize: 12 });
    };
    await cell(0, yU, 1, "예약 · 운행", "예약하거나 바로 이용\n직전 이용자에게 키 받음");
    await cell(1, yU, 2, "반납", "계기판 사진 · 주차 메모를\n개인 휴대폰에 보관", "hl");
    await cell(2, yU, 4, "회신", "기억 · 개인 사진으로 답변\n영수증 사진은 따로 전달");
    await chevronIcon(s, X(0) + sw + 0.015, yU + 0.22, 0.22);
    // 담당자 레인
    panel(s, X(0), yS, 2 * sw + g, lh, { name: "gap" });
    await iconDot(s, "LuEyeOff", X(0) + 0.25, yS + 0.35, 0.42, C.text1);
    txt(s, [run("운행 정보가 담당자에게 자동으로 오지 않음", { bold: true, color: C.text2, breakLine: true }), run("물어봐야 알 수 있고, 예약 없이 쓴 운행은 모르고 지나감", { fontSize: 12 })], { x: X(0) + 0.85, y: yS, w: 2 * sw + g - 1.0, h: lh, fontSize: 14, valign: "middle" });
    await cell(2, yS, 3, "확인 · 연락", "업무차량 이용마다 문의\n누계 · 주차 · 주유 내역", "hl");
    await cell(3, yS, 5, "운행일지", "9대 모두 기록 없음\n사업부 · 구분도 안 남음", "err");
    await stepArrow(s, X(2) + sw, yS + 0.41, 0.25);
    // 연락 ↔ 회신
    arrowU(s, X(2) + 0.78, yU + lh + 0.04, yS - yU - lh - 0.08, { color: C.accent4, transparency: 0 });
    txt(s, "연락", { x: X(2) + 0.08, y: yU + lh + 0.04, w: 0.62, h: 0.3, fontSize: 11, bold: true, color: C.accent4, align: "right", valign: "middle" });
    arrowD(s, X(2) + sw - 0.78, yU + lh + 0.04, yS - yU - lh - 0.08, { color: C.text2, transparency: 0 });
    txt(s, "회신", { x: X(2) + sw - 0.7, y: yU + lh + 0.04, w: 0.62, h: 0.3, fontSize: 11, bold: true, color: C.text2, valign: "middle" });
    // 사내물류 레인
    panel(s, X(0), yL, 2 * sw + g, lh, { name: "gap" });
    await iconDot(s, "LuTruck", X(0) + 0.25, yL + 0.35, 0.42, C.accent2);
    txt(s, [run("거의 매일 상시 운행 — 기록 없음", { bold: true, color: C.text2, breakLine: true }), run("고정 담당 · 연차 땐 백업 운전, 누가 몰았는지도 안 남음", { fontSize: 12 })], { x: X(0) + 0.85, y: yL, w: 2 * sw + g - 1.0, h: lh, fontSize: 14, valign: "middle" });
    panel(s, X(2), yL, 2 * sw + g, lh, { name: "gap" });
    await iconDot(s, "LuUsers", X(2) + 0.25, yL + 0.35, 0.42, C.text1);
    txt(s, [run("거점 간 이동 직원이 간혹 탑승", { bold: true, color: C.text2, breakLine: true }), run("차가 언제 어느 거점에 오는지 알 방법이 없음", { fontSize: 12 })], { x: X(2) + 0.85, y: yL, w: 2 * sw + g - 1.0, h: lh, fontSize: 14, valign: "middle" });
    await keyMsg(s, "LuLightbulb", C.accent4, "문제의 본질은 입력이 아니라 정보가 사람을 거쳐야 기록되는 구조입니다 — 챙기는 사람이 없으면 기록도 없습니다");
    s.addNotes("현행 업무 흐름입니다. 업무차량은 그룹웨어로 예약하거나 예약 없이 바로 쓰고, 차 키는 직전 이용자를 찾아 직접 받습니다. 반납할 때 계기판 사진이나 주차 메모는 운행한 분이 개인적으로 챙깁니다. 정산 담당자에게는 운행 정보가 자동으로 오지 않기 때문에 이용할 때마다 누계, 주차 위치, 주유 내역을 물어봐야 하고, 예약 없이 쓴 운행은 모르고 지나갈 수도 있습니다. 그 결과 지금은 9대 모두 운행일지가 남아 있지 않고 사업부나 구분도 기록되지 않습니다. 사내물류 차량은 거의 매일 다니지만 기록이 없고, 연차 때 백업 인원이 운전한 날은 누가 몰았는지도 남지 않습니다. 또 거점 간 이동하는 직원이 가끔 함께 타는데, 차가 언제 오는지 알 방법이 없습니다. 문제의 본질은 입력이 번거로운 것보다, 정보가 사람을 거쳐야만 기록되는 구조라는 점입니다.");
  }

  // 1-3 사람 의존 구조
  {
    const s = newContent("01 현황 분석", "1-3  PERSON-DEPENDENT", "사람이 챙기는 구조의 한계", "운행 기록이 남는지 여부가 '누가 얼마나 챙기느냐'에 달려 있었고, 결과적으로 기록이 남지 않았습니다");
    pill(s, "AS-IS  ·  사람이 챙김", 2.95, 1.98, 4.3, 0.38, { fill: C.text2, fs: 13, r: 0.08 });
    pill(s, "TO-BE  ·  시스템이 챙김", 7.75, 1.98, XR - 7.75, 0.38, { fill: C.accent1, fs: 13, r: 0.08 });
    const rows = [
      ["LuCamera", "정보 수집", "운행자가 개인 휴대폰으로 사진 · 메모", "반납 화면에서 사진 · 위치를 받아 중앙 보관"],
      ["LuSearch", "누락 발견", "알 방법이 없음 — 기록 자체가 없음", "미접수 자동 알림 · 누계 공백으로 미기록 감지"],
      ["LuClipboardCheck", "기록", "담당자가 문의하고 회신에 의존", "규칙 통과 건은 자동 기록, 경고 건만 확인"],
      ["LuSquareParking", "주차 위치 · 키", "층 누락 · 키를 누가 가졌는지 모름", "층까지 위치 공유 · 키 보유자 안내"],
      ["LuHistory", "이력 · 책임", "사업부 · 구분 · 백업 운전자도 안 남음", "사업부 · 구분 · 백업 운행 · 처리 이력 기록"],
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
    await keyMsg(s, "LuTarget", C.accent1, "목표: 개인의 노력이 아니라 '구조'로 운행 기록이 남고, 그 품질이 유지되게 합니다");
    s.addNotes("지금 구조의 한계를 다섯 가지로 정리했습니다. 정보는 운행자 개인 휴대폰에 흩어져 있고, 기록 자체가 없으니 누락을 알아챌 방법도 없습니다. 값 확인은 연락과 회신에 의존하고, 주차 위치는 층이 빠지는 경우가 많고 다음 이용자에게 공유되지 않습니다. 차 키도 실물 키를 직전 이용자가 갖고 있어서, 누가 갖고 있는지부터 물어봐야 합니다. 사업부, 구분, 백업 인원이 운전한 날 같은 정보도 남지 않습니다. To-Be에서는 같은 일을 시스템이 챙깁니다. 반납 화면에서 사진과 위치를 받아 중앙에 보관하고, 미접수는 자동으로 알리며, 규칙을 통과한 건은 바로 기록하고 경고가 있는 건만 담당자가 확인합니다. 주차 위치는 다음 예약자에게 공유하고, 사업부·구분·백업 운행과 처리 이력을 모두 기록합니다.");
  }

  // 1-4 기록 항목 · 값 출처
  {
    const s = newContent("01 현황 분석", "1-4  RECORD FIELDS", "운행일지 항목 — 값은 어디서 오나", "기존 그룹웨어 일지 항목을 기준으로, 운행자에게는 선택 몇 번만 남기고 나머지는 시스템과 사진이 채웁니다");
    const w = (CW - 2 * 0.3) / 3;
    const cols = [
      { ic: "LuServer", c: C.accent3, head: "시스템 자동", tag: "입력 없음", items: [["운행자 · 부서 · 사업부 · 구분", "로그인 · 차량 기준 정보 (기록 시점 값)"], ["운행 일시", "예약 시간 / 사내물류 시작 · 반납 시각"], ["출발누계", "직전 기록 도착누계 · 첫 기록은 기준 누계"], ["거리", "도착누계 − 출발누계"], ["사용목적 · 목적지 (사내물류)", "'물품 운반' · 방문 거점"]] },
      { ic: "LuScanLine", c: C.accent1, head: "사진 판독", tag: "운행자 확인 1회", hl: true, items: [["도착누계", "계기판 사진 → 반납 직전 한 번 보고 수정"], ["주유일시 · 금액 · 유종", "영수증 사진 (주유 시)"], ["증빙 사진", "계기판 · 주차 · 영수증 중앙 보관"], ["주차 위치 대조", "사진의 층 · 기둥 표기와 입력값 비교"]] },
      { ic: "LuMousePointerClick", c: C.accent5, head: "운행자 선택", tag: "탭 · 선택만", items: [["예약: 시작 · 종료 날짜 · 시간", "드롭다운 · 예약된 시간은 비활성"], ["사용목적", "예약 땐 텍스트, 일지엔 옵션 1탭"], ["목적지 · 경유지", "최근값 칩 · 장소 검색"], ["반납 위치 (필수)", "주차장 · 층 · 구역 · 번호"]] },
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
    await keyMsg(s, "LuInfo", C.accent1, "판독값은 규칙을 모두 통과할 때만 자동 기록 — 하나라도 걸리면 정산 담당자가 사진과 대조해 확인합니다");
    s.addNotes("운행일지 항목별로 값이 어디서 오는지 정리했습니다. 항목은 기존 그룹웨어 일지 순서를 따릅니다. 운행자, 부서, 사업부, 구분, 운행 일시, 출발누계, 거리는 시스템이 채웁니다. 출발누계는 같은 차량의 직전 기록에서 가져오고, 첫 기록은 기록 시작일에 찍은 기준 누계를 씁니다. 사내물류는 사용목적과 목적지도 자동입니다. 도착누계와 주유 일시·금액·유종은 사진에서 읽고, 운행자는 반납 직전에 도착누계를 한 번 보고 틀리면 고칩니다. 운행자가 직접 고르는 것은 예약 시간, 사용목적, 목적지, 그리고 반납 위치뿐입니다. 판독값은 규칙을 모두 통과할 때만 자동으로 기록되고, 하나라도 걸리면 정산 담당자가 사진과 대조해 확인합니다.");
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
    const s = newContent("02 To-Be 설계", "2-1  NEW RECORD PROCESS", "새 기록 프로세스 — 누가 무엇을 하나", "운행자는 예약과 반납만, 운전 담당은 하루 시작 · 끝만, 기록과 추적은 시스템이, 정산 담당자는 예외만 봅니다");
    const lx = 1.95, gap = 0.25, sw = (XR - lx - 3 * gap) / 4;
    const stages = ["예약 · 운행 시작", "반납", "기록 · 추적", "확인 · 마감"];
    const lh = 0.78;
    const lanes = [
      { label: "운행자\n(업무차량)", fill: C.text2, cell: "user", items: [["LuCalendarCheck", "앱에서 빈 시간 예약\n키는 직전 이용자에게"], ["LuCamera", "사진 2~3장 촬영\n주차 위치 선택"], ["LuMail", "알림 메일 링크로\n미접수 건 반납"], null] },
      { label: "운전 담당\n(사내물류)", fill: C.accent2, cell: "logi", items: [["LuPlay", "[운행 시작] 1탭\n연차 땐 백업이 시작"], ["LuCamera", "하루 끝 반납\n계기판 · 주차 사진"], ["LuMapPin", "거점 도착 1탭\n(내부 검토 후 켬)"], null] },
      { label: "시스템\n(앱 · n8n)", fill: C.accent1, cell: "sys", items: [["LuShieldCheck", "겹침 방지 · 예약 현황\n키 인계 안내 메일"], ["LuScanLine", "사진 판독 · 규칙 검사\n(업무 규칙 36개)"], ["LuFileCheck", "통과 건 자동 기록\n미접수 자동 알림"], ["LuClipboardList", "월 마감 안내\n내보내기 파일 생성"]] },
      { label: "정산 담당자\n(1명 · 9대)", fill: C.accent4, cell: "staff", items: [null, null, ["LuLayoutDashboard", "미접수 현황판 확인\n예외만 직접 연락"], ["LuUserCheck", "경고 건만 사진 대조\n월 마감 · 내보내기"]] },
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
    await keyMsg(s, "LuUserCheck", C.accent4, "정산 담당자 1명이 9대 전체를 맡되, 보는 것은 경고 건과 월 마감뿐입니다 (기준 정보 · 배정은 관리자)");
    s.addNotes("새로 세우는 기록 프로세스를 역할별로 보면 이렇습니다. 업무차량 운행자는 앱에서 빈 시간을 골라 예약하고, 반납할 때 사진 두세 장을 찍고 주차 위치만 고르면 됩니다. 차 키는 실물 키라서 직전 이용자에게 직접 받고, 예약 없이 쓴 날은 앱에서 차량을 골라 같은 반납 화면으로 들어옵니다. 사내물류 운전 담당은 하루 시작에 한 번, 하루 끝 반납 때 한 번 누르면 되고, 고정 담당이 연차로 빠지면 백업 인원이 승인 없이 바로 시작합니다. 거점 도착 1탭은 내부 검토가 끝난 뒤에 켭니다. 시스템은 예약 겹침을 막고, 사진을 판독해 36개 업무 규칙으로 검사한 뒤, 통과한 건은 바로 운행일지에 기록하고 미접수는 자동으로 알립니다. 정산 담당자는 한 분이 9대 전체를 맡되, 미접수 현황판과 경고가 있는 건만 보고 월말에 마감과 내보내기를 합니다. 차량과 운전 담당 배정 같은 기준 정보는 관리자가 관리합니다.");
  }

  // 2-2 업무차량 예약 화면
  {
    const s = newContent("02 To-Be 설계", "2-2  RESERVATION", "운행자 화면 ① 업무차량 예약 — 빈 시간만 고를 수 있게", "입력은 이용 시작 · 종료(날짜 YYYY-MM-DD · 시간 HH:MM, 08:00~20:00 · 30분)와 사용목적 텍스트뿐입니다");
    const pw = 2.55, ph = 4.4, py = 1.95;
    const gap = (CW - 4 * pw) / 3;
    const phones = [0, 1, 2, 3].map((i) => MX + i * (pw + gap));
    const K = phoneKit(s, py, pw, ph);
    const { ix, iw } = K;
    const caps = ["차량 선택", "실시간 예약 현황", "날짜 · 시간 · 목적", "예약 완료"];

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
    txt(s, "다른 사람 예약은 3초 안에 반영\n예약자 · 사용목적은 보이지 않아요", { x: ix(x), y: py + 3.45, w: iw, h: 0.42, fontSize: 10, valign: "middle" });

    // ③ 날짜 · 시간 · 사용목적
    x = phones[2];
    K.frame(x, "시간 · 사용목적");
    txt(s, "이용 시작", { x: ix(x), y: py + 0.8, w: iw, h: 0.22, fontSize: 10, bold: true, color: C.text2 });
    K.dd(ix(x), py + 1.03, 1.3, "2026-12-23 ▾"); K.dd(ix(x) + 1.38, py + 1.03, iw - 1.38, "13:00 ▾");
    txt(s, "이용 종료", { x: ix(x), y: py + 1.48, w: iw, h: 0.22, fontSize: 10, bold: true, color: C.text2 });
    K.dd(ix(x), py + 1.71, 1.3, "2026-12-23 ▾"); K.dd(ix(x) + 1.38, py + 1.71, iw - 1.38, "15:00 ▾");
    txt(s, "사용목적", { x: ix(x), y: py + 2.16, w: iw, h: 0.22, fontSize: 10, bold: true, color: C.text2 });
    K.dd(ix(x), py + 2.39, iw, "OO시청 업무 협의", 0.38);
    pill(s, "2시간 · 예약할 수 있어요", ix(x), py + 2.9, iw, 0.28, { fill: C.accent5, transparency: 88, color: C.accent5, fs: 10, r: 0.06 });
    txt(s, "예약된 · 지난 시간은 고를 수 없어요", { x: ix(x), y: py + 3.24, w: iw, h: 0.28, fontSize: 10, valign: "middle" });
    K.button(x, "예약하기");

    // ④ 예약 완료
    x = phones[3];
    K.frame(x, "예약 완료");
    await iconDot(s, "LuCircleCheckBig", x + pw / 2 - 0.34, py + 0.86, 0.68, C.accent5);
    txt(s, "예약됐어요", { x: ix(x), y: py + 1.66, w: iw, h: 0.34, fontSize: 14, bold: true, color: C.text2, align: "center", valign: "middle" });
    txt(s, "셀토스 12가3456\n12-23 13:00 – 15:00", { x: ix(x), y: py + 2.02, w: iw, h: 0.46, fontSize: 11, align: "center" });
    card(s, ix(x), py + 2.62, iw, 0.78, { fill: C.accent1, transparency: 90, line: false, r: 0.06, name: "notice" });
    txt(s, [run("확인 메일을 보냈어요", { fontSize: 11, bold: true, color: C.accent1, breakLine: true }), run("담당자 예약 현황에도 바로 반영", { fontSize: 10, color: C.text2 })], { x: ix(x) + 0.12, y: py + 2.68, w: iw - 0.2, h: 0.66, valign: "middle" });
    K.button(x, "내 예약 보기", false);

    for (let i = 0; i < 4; i++) {
      badge(s, i + 1, phones[i] + pw / 2 - 0.92, 6.48, 0.3, { fs: 11 });
      txt(s, caps[i], { x: phones[i] + pw / 2 - 0.54, y: 6.46, w: 1.9, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    }
    s.addNotes("업무차량 예약 화면입니다. 지금 예약할 때 쓰는 항목 그대로, 이용 시작과 종료를 날짜와 시간 드롭다운으로 고르고 사용목적만 적습니다. 시간은 08시부터 20시까지 30분 단위입니다. 먼저 사용 위치 탭에서 차량을 고르는데, 사내물류 차량은 상시 운행이라 예약 대상이 아니고 업무 이동에도 쓸 수 없다는 안내만 보입니다. 차량을 고르면 그날의 예약 현황이 시간대별로 나오고, 다른 사람이 예약하거나 취소하면 새로고침 없이 3초 안에 반영됩니다. 다른 사람의 이름과 사용목적은 보이지 않습니다. 이미 예약된 시간과 지난 시간은 드롭다운에서 고를 수 없고, 저장할 때 서버와 데이터베이스 제약으로 한 번 더 막아서 같은 차량 겹침 예약은 생기지 않습니다. 예약하면 확인 메일이 가고 담당자 예약 현황에도 바로 반영됩니다.");
  }

  // 2-3 반납 화면 (차량 공유 앱식)
  {
    const s = newContent("02 To-Be 설계", "2-3  RETURN FLOW", "운행자 화면 ② 반납 — 차량 공유 앱처럼 1분", "메일 링크나 앱 홈에서 시작해 안내대로 사진을 찍고 반납 위치를 고르면 끝 — 판독 결과 검토는 요구하지 않습니다");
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
      const y = py + 0.98 + k * 0.5;
      card(s, ix(x), y, iw, 0.42, { fill: C.background2, line: false, r: 0.06, name: "check" });
      await iconImg(s, chks[k][0], ix(x) + 0.1, y + 0.09, 0.24, HEX.dk2);
      txt(s, chks[k][1], { x: ix(x) + 0.42, y, w: iw - 0.8, h: 0.42, fontSize: 10.5, bold: true, color: C.text2, valign: "middle" });
      await iconDot(s, "LuCheck", ix(x) + iw - 0.33, y + 0.09, 0.24, C.accent5);
    }
    txt(s, [run("오늘 주유했나요?  ", { fontSize: 10.5, bold: true, color: C.text2 }), run("예 · 아니오", { fontSize: 10.5, color: C.accent1, bold: true })], { x: ix(x), y: py + 3.04, w: iw, h: 0.3, valign: "middle" });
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
    const info = [["출발누계", "12,340 km"], ["도착누계", "12,391 km ✎"], ["주행", "51 km"], ["주유", "없음"], ["반납 위치", "B2 A-04"]];
    info.forEach(([a, b], k) => {
      const y = py + 0.95 + k * 0.33;
      txt(s, a, { x: ix(x), y, w: 0.9, h: 0.3, fontSize: 10.5, valign: "middle" });
      txt(s, b, { x: ix(x) + 0.9, y, w: iw - 0.9, h: 0.3, fontSize: 11, bold: true, color: k === 1 ? C.accent1 : C.text2, align: "right", valign: "middle" });
    });
    txt(s, "도착누계는 사진 판독값 · 틀리면 고칠 수 있어요", { x: ix(x), y: py + 2.6, w: iw, h: 0.3, fontSize: 9.5, valign: "middle" });
    card(s, ix(x), py + 2.95, iw, 0.62, { fill: C.accent5, transparency: 88, line: false, r: 0.06, name: "result" });
    txt(s, [run("반납 후", { fontSize: 9.5, color: C.text1, breakLine: true }), run("운행일지에 기록됐어요", { fontSize: 11, bold: true, color: C.accent5 })], { x: ix(x) + 0.12, y: py + 2.97, w: iw - 0.2, h: 0.58, valign: "middle" });
    K.button(x, "반납하기");

    for (let i = 0; i < 4; i++) {
      badge(s, i + 1, phones[i] + pw / 2 - 0.92, 6.48, 0.3, { fs: 11 });
      txt(s, caps[i], { x: phones[i] + pw / 2 - 0.54, y: 6.46, w: 1.9, h: 0.34, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    }
    s.addNotes("반납 화면은 차량 공유 앱의 반납 순서를 그대로 따랐습니다. 반납 전 확인에서 소지품, 등, 문, 키 네 가지를 체크하고 주유 여부만 고릅니다. 다음은 가이드 촬영입니다. 계기판, 주차 위치, 주유했다면 영수증 순서로 화면의 틀에 맞춰 찍고, 밝기와 흔들림은 자동으로 검사하며, 위치정보는 지운 뒤 저장합니다. 반납 위치는 운행자가 직접 고릅니다. 주차장은 직전 반납 주차장이 기본으로 잡혀 있고, 층과 구역을 누르고 기둥 번호만 필요하면 적습니다. 사진 판독값으로 미리 채우지 않습니다. 마지막으로 출발누계, 사진에서 읽은 도착누계, 주행거리를 한 번 보고 틀리면 고친 뒤 반납합니다. 규칙을 통과하면 그 자리에서 운행일지에 기록됐다고 바뀌고, 경고가 있으면 담당자가 확인 중이라고 표시됩니다. 메일 링크나 홈의 이용 중인 차량에서 바로 시작하고 앱 설치는 필요 없습니다. 키는 반납 뒤 다음 이용자에게 직접 건네는데, 이 부분은 다음 장에서 말씀드리겠습니다.");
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
    const s = newContent("02 To-Be 설계", "2-5  ADMIN CONSOLE", "관리 콘솔 — 자동 기록, 확인은 경고 건만", "규칙을 통과한 반납은 즉시 운행일지에 기록되고, 정산 담당자는 경고가 있는 건만 사진과 대조해 기록합니다");
    const bx = MX, by = 1.98, bw = 8.45, bh = 4.0;
    card(s, bx, by, bw, bh, { fill: C.text2, line: false, r: 0.12, name: "browser" });
    for (let k = 0; k < 3; k++) s.addShape(S.OVAL, { x: bx + 0.15 + k * 0.15, y: by + 0.12, w: 0.1, h: 0.1, fill: { color: C.background1, transparency: 50 }, line: { type: "none" }, objectName: nm("dot") });
    txt(s, "운행일지 관리 콘솔  ·  GA센터 1팀  ·  범위: 전체 9대", { x: bx + 0.65, y: by, w: 6, h: 0.34, fontSize: 11, bold: true, color: C.background1, valign: "middle" });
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
    txt(s, "출발누계 12,340 km (직전 기록)  ·  판독 12,381 km  ·  경고: 누계 직접 수정", { x: R, y: 5.08, w: Rw, h: 0.26, fontSize: 10, valign: "middle" });
    pill(s, "보완 요청", R, 5.45, 1.25, 0.36, { fill: C.background1, color: C.accent1, fs: 11, r: 0.06, line: { color: C.accent1, width: 1 } });
    pill(s, "운행일지 보기", R + 1.4, 5.45, 1.4, 0.36, { fill: C.background1, color: C.accent1, fs: 11, r: 0.06, line: { color: C.accent1, width: 1 } });
    pill(s, "확인하고 기록", R + Rw - 1.5, 5.45, 1.5, 0.36, { fill: C.accent1, fs: 11.5, r: 0.06 });
    // 기능 카드
    const fx = 9.3, fwid = XR - fx;
    const feats = [
      ["LuListFilter", C.accent4, "확인 필요만", "경고 건만 열어 확인"],
      ["LuImages", C.accent2, "사진 ↔ 값 대조", "출처 · 경고 · 직전 누계"],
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
    s.addNotes("정산 담당자용 관리 콘솔입니다. 규칙을 모두 통과한 반납은 이미 운행일지에 기록되어 있으므로, 담당자는 확인 필요 탭에 올라온 건만 엽니다. 예를 들어 운행자가 도착누계를 판독값과 다르게 고친 건은 확인 필요로 올라오고, 계기판·주차·영수증 사진과 판독값, 운행자가 고친 값, 직전 기록의 출발누계가 나란히 보입니다. 맞으면 확인하고 기록을 누르고, 사진이 흐리면 보완 요청으로 재촬영 메일을 보냅니다. 사내물류는 하루 한 줄로 올라오고, 백업 인원이 운전한 날은 백업 표시가 붙습니다. 월말에는 미해결이 0건일 때 마감하고, 운행일지·주유대장·업무용승용차 운행기록부 양식을 내려받습니다. 확인 필요 1건은 1분, 월 마감과 내보내기는 5분 안에 끝나는 것이 목표입니다.");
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
      ["LuLink", C.accent1, "메일 링크 · 홈에서 접수", "앱 설치 없이 반납 화면으로\n홈에 '이용 중인 차량' 표시\n동승자 대리 접수 가능"],
      ["LuBellRing", C.accent3, "자동 리마인드", "접수하면 남은 알림 즉시 취소\n야간(21~08시) 발송 없음\n같은 운행 최대 2회"],
      ["LuCalendarX", C.accent4, "예약 없는 이용", "차량 선택 → 시작 시각 · 목적지\n누계 공백은 '미기록 운행\n의심'으로 담당자 확인"],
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
    await keyMsg(s, "LuPhoneOff", C.accent4, "담당자가 직접 연락하는 경우는 '알림 2회에도 미접수'와 '미기록 운행 의심' 예외뿐입니다");
    s.addNotes("누락이 생기지 않도록 시스템이 챙기는 장치입니다. 업무차량은 예약이 끝나고 30분이 지나도 반납 접수가 없으면 운행자에게 접수 링크가 담긴 메일을 보내고, 다음 영업일 아침 9시에 한 번 더 보냅니다. 사내물류는 하루 끝인 18시를 기준으로, 그날 운행을 시작한 운전 담당에게만 보냅니다. 백업 인원이 운전한 날은 백업 인원에게 갑니다. 두 번 보내도 접수가 없으면 담당자 현황판의 미접수 목록에 올라오고, 그때만 담당자가 직접 연락합니다. 접수하면 남은 알림은 바로 취소되고 야간에는 보내지 않습니다. 예약 없이 쓴 운행은 시스템이 미리 알 수 없으므로 앱 홈에서 차량을 골라 접수하게 하고, 접수 없이 운행된 경우는 다음 접수 때 누계가 예상보다 크게 늘어난 것으로 잡아 미기록 운행 의심으로 알립니다. 주차 위치는 다음 예약자에게 자동으로 전달됩니다.");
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

  // 2-8 주차 위치 · 주유 영수증
  {
    const s = newContent("02 To-Be 설계", "2-8  PARKING & FUEL", "핵심 기능 ② 주차 위치 · 주유 영수증", "주차 위치는 운행자가 고른 값이 기준이고, 영수증은 사진에서 일시 · 금액 · 유종을 읽어 주유대장을 채웁니다");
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
    s.addNotes("두 번째는 주차 위치와 주유 영수증입니다. 주차 위치는 운행자가 고른 값이 기준입니다. 주차장은 직전에 반납한 곳이 기본으로 잡히고, 층은 필수로 한 번 누르며, 구역을 고르고 기둥 번호는 있으면 적습니다. 기둥에 층 표기가 없는 경우가 많고, 사전 판독 테스트에서도 기둥 번호 F15를 15층으로 잘못 읽은 사례가 있어서 사진 판독값으로 미리 채우지 않습니다. 기둥 표기를 읽은 경우에만 입력값과 비교해서 다르면 담당자가 봅니다. 위치 문구와 주차 사진은 같은 차량의 다음 예약자에게만 전달됩니다. 영수증은 거래 일시, 결제 금액, 유종, 리터, 카드 끝자리, 승인번호를 읽어 주유대장의 날짜·시·분과 금액을 채웁니다. 유종이 차량과 다르거나 운행 시간 밖의 주유는 확인 필요로, 취소 영수증이나 같은 승인번호를 다시 쓰는 경우는 막습니다. 영수증 실물은 따로 제출하지 않으므로 접수 즉시 중앙에 보관되는 사진이 증빙이 됩니다.");
  }

  // 2-9 사내물류 — 차량-일 · 고정/백업 운전 담당
  {
    const s = newContent("02 To-Be 설계", "2-9  LOGISTICS VEHICLE-DAY", "사내물류 — 차량-일 기록과 고정 · 백업 운전 담당", "운전 담당은 하루 시작과 끝만 누르고, 운행일지는 시스템이 하루 한 줄로 만듭니다 (1차 파일럿부터)");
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
    const rl = ["연차 땐 백업이 승인 없이 시작 · '백업' 표시", "반납 알림(18:00)은 그날 시작한 사람에게만", "키는 고정 · 백업끼리 미리 연락해 전달", "배정 밖 사람은 시작 불가 — 관리자 임시 배정"];
    for (let k = 0; k < rl.length; k++) {
      const y = 4.66 + k * 0.315;
      await iconDot(s, "LuCheck", rx + 0.2, y + 0.04, 0.24, C.accent2);
      txt(s, rl[k], { x: rx + 0.6, y, w: rw - 0.75, h: 0.32, fontSize: 12, color: C.text2, valign: "middle" });
    }
    await keyMsg(s, "LuTruck", C.accent2, "사내물류 5대는 예약 없이 상시 운행하므로, 하루 한 줄(차량-일)로 기록하고 그날 누가 운전했는지 남깁니다");
    s.addNotes("사내물류 차량입니다. 사내물류 5대는 예약 없이 거의 매일 상시 운행하고 업무 이동에는 쓸 수 없으므로, 운행일지를 운행 건이 아니라 하루 한 줄, 즉 차량-일 단위로 기록합니다. 운전 담당은 아침에 오늘 운행 시작을 한 번 누르고, 하루 끝에 계기판과 주차 위치 사진 두 장으로 반납하면 됩니다. 사용목적은 물품 운반, 목적지는 그날 방문한 거점으로 자동으로 채워집니다. 차량마다 고정 담당 1명과 백업을 배정해 두고, 고정 담당이 연차로 빠지면 백업 인원이 승인이나 연락 없이 자기 휴대폰에서 시작하며, 그날 운행일지에는 백업 표시가 붙습니다. 반납 알림도 그날 시작한 사람에게만 갑니다. 차 키는 고정 담당과 백업이 미리 연락해서 직접 전달하고, 시스템은 그날 운행을 시작한 사람을 키 보유자로 봅니다. 화면의 배정표는 가상 명단이고, 정식으로 진행할 때 받은 명단으로 바꿉니다. 거점 도착 1탭은 기능 플래그로 꺼 둔 상태로 시작합니다.");
  }

  // 2-10 탑승 안내 · 위치 정보 원칙
  {
    const s = newContent("02 To-Be 설계", "2-10  RIDE GUIDE & LOCATION", "사내물류 탑승 안내 — 위치 추적 없이", "거점 도착 1탭 기록으로 회차별 보통 도착 · 대기 권장 시각을 만들어, 거점 간 이동 직원에게 안내합니다");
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
  sectionSlide("03 구현 방안", "SECTION", "03", "구현 방안", "클라우드  ·  n8n  ·  OCR 테스트  ·  기록 원본  ·  비용 · 보안", TOC, 2);

  // 3-1 시스템 구성 (클라우드)
  {
    const s = newContent("03 구현 방안", "3-1  ARCHITECTURE", "시스템 구성 — 개별 클라우드 프로젝트", "사내 서버 · 사내 시스템 연동 없이 웹 호스팅 · Supabase · n8n · OCR API로 구성하고, 업무 규칙은 앱 코드에 둡니다");
    const clients = [
      [1.98, "LuSmartphone", "모바일 웹", "운행자 · 운전 담당\n예약 · 반납 · 탑승"],
      [4.08, "LuMonitor", "관리 콘솔", "정산 담당자 · 관리자\n확인 · 마감 · 기준 정보"],
    ];
    for (const [y, ic, a, b] of clients) {
      card(s, MX, y, 2.0, 1.9, { fill: C.text2, line: false, name: "client" });
      await iconSq(s, ic, MX + 0.74, y + 0.2, 0.52, C.accent1);
      txt(s, [run(a, { bold: true, fontSize: 13.5, color: C.background1, breakLine: true }), run(b, { fontSize: 10.5, color: C.background2 })], { x: MX + 0.08, y: y + 0.82, w: 1.84, h: 0.95, align: "center" });
    }
    arrowR(s, 2.64, 2.93, 0.27);
    arrowR(s, 2.64, 4.4, 0.27);
    // 웹 앱 (Vercel)
    const ax = 2.95, aw = 2.8, ay = 1.98, ah = 2.9;
    panel(s, ax, ay, aw, ah, { name: "app" });
    await iconImg(s, "LuGlobe", ax + 0.2, ay + 0.14, 0.3, HEX.dk2);
    txt(s, "웹 앱  ·  Vercel", { x: ax + 0.58, y: ay + 0.1, w: aw - 0.7, h: 0.38, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const appIn = [["화면 · 사용자 API", "예약 · 반납 · 콘솔 · 내보내기"], ["업무 규칙 · 상태", "규칙 36개 · 자동 기록 판단"], ["내부 API · 이벤트", "n8n과 서명 통신"]];
    for (let i = 0; i < 3; i++) {
      const y = ay + 0.6 + i * 0.75;
      card(s, ax + 0.18, y, aw - 0.36, 0.66, { line: false, r: 0.08, name: "inner" });
      txt(s, [run(appIn[i][0], { bold: true, color: i === 1 ? C.accent1 : C.text2, breakLine: true }), run(appIn[i][1], { fontSize: 11 })], { x: ax + 0.34, y, w: aw - 0.6, h: 0.66, fontSize: 13, valign: "middle" });
    }
    // n8n
    const nx = 6.35, nw = 2.9;
    card(s, nx, ay, nw, ah, { fill: C.accent3, transparency: 92, line: { color: C.accent3, width: 1 }, name: "n8n" });
    await iconImg(s, "LuWorkflow", nx + 0.2, ay + 0.14, 0.3, HEX.accent3);
    txt(s, "n8n  ·  워크플로우 8개", { x: nx + 0.58, y: ay + 0.1, w: nw - 0.7, h: 0.38, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const wfs = [["WF-01", "접수 후처리 · 자동 기록"], ["WF-02", "보완 요청 알림"], ["WF-03", "정기 점검 (30분)"], ["WF-04", "담당자 일일 요약"], ["WF-05", "보관 기간 정리"], ["WF-06", "예약 알림"], ["WF-07", "거점 도착 통계"], ["WF-08", "월 마감 안내"]];
    for (let i = 0; i < 8; i++) {
      const y = ay + 0.56 + i * 0.285;
      pill(s, wfs[i][0], nx + 0.2, y + 0.02, 0.72, 0.24, { fill: C.accent3, fs: 10, r: 0.05 });
      txt(s, wfs[i][1], { x: nx + 1.02, y, w: nw - 1.1, h: 0.28, fontSize: 11.5, color: C.text2, valign: "middle" });
    }
    // 앱 ↔ n8n
    arrowR(s, ax + aw + 0.05, 2.95, nx - ax - aw - 0.1, { color: C.accent3, transparency: 0 });
    txt(s, "이벤트", { x: ax + aw, y: 2.62, w: nx - ax - aw, h: 0.28, fontSize: 10, bold: true, color: C.accent3, align: "center", valign: "middle" });
    s.addShape(S.LINE, { x: ax + aw + 0.05, y: 3.95, w: nx - ax - aw - 0.1, h: 0, line: { color: C.text2, width: 1.5, beginArrowType: "triangle" }, objectName: nm("arrow") });
    txt(s, "API", { x: ax + aw - 0.05, y: 3.62, w: nx - ax - aw + 0.1, h: 0.28, fontSize: 10, bold: true, color: C.text2, align: "center", valign: "middle" });
    // Supabase
    const sy = 5.02, sx2 = 9.25;
    card(s, ax, sy, sx2 - ax, 0.96, { fill: C.accent5, transparency: 91, line: { color: C.accent5, width: 1 }, name: "supabase" });
    await iconSq(s, "LuDatabase", ax + 0.2, sy + 0.24, 0.48, C.accent5);
    txt(s, [run("Supabase  ·  서울 리전", { bold: true, color: C.text2, fontSize: 14 }), run("     본부별로 나뉜 데이터 · 사진", { fontSize: 11 })], { x: ax + 0.82, y: sy + 0.08, w: 5.2, h: 0.36, valign: "middle" });
    const chips = [["Postgres + RLS", 1.3], ["Auth · 메일 OTP", 1.3], ["Storage · 비공개", 1.3], ["Realtime", 0.95]];
    let cx = ax + 0.82;
    for (const [t, w] of chips) {
      pill(s, t, cx, sy + 0.52, w, 0.3, { fill: C.background1, color: C.text2, fs: 10.5, r: 0.08, line: { color: C.accent5, transparency: 40, width: 0.75 } });
      cx += w + 0.1;
    }
    arrowD(s, ax + aw / 2, ay + ah + 0.02, 0.12);
    arrowD(s, nx + nw / 2, ay + ah + 0.02, 0.12);
    // 외부 API
    const ex = 9.65, ew = XR - ex;
    card(s, ex, ay, ew, 2.42, { fill: C.accent1, transparency: 93, line: { color: C.accent1, width: 1 }, name: "ext" });
    txt(s, "외부 API (n8n · 앱이 호출)", { x: ex + 0.22, y: ay + 0.1, w: ew - 0.4, h: 0.38, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    const exts = [["LuScanLine", "OCR API", "Vision LLM · 범용 OCR"], ["LuRoute", "지도 · 경로 (참고값)", "Kakao Local · 길찾기"], ["LuMail", "알림 발송", "회사 메일 · SMS(선택)"]];
    let ey = ay + 0.58;
    for (const [ic, a, b] of exts) {
      await iconDot(s, ic, ex + 0.22, ey + 0.05, 0.36, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 11 })], { x: ex + 0.7, y: ey - 0.03, w: ew - 0.85, h: 0.55, fontSize: 12.5 });
      ey += 0.6;
    }
    arrowR(s, nx + nw + 0.05, 3.2, ex - nx - nw - 0.1, { color: C.accent1, transparency: 0 });
    // 내보내기 파일
    card(s, ex, 4.6, ew, 1.38, { fill: C.text2, line: false, name: "export" });
    txt(s, [run("내보내기 파일 (Excel · CSV)", { bold: true, fontSize: 13.5, color: C.background1, breakLine: true }), run("그룹웨어 · 총무 앱 연동 없음\n필요할 때 사람이 전달\n(감사 · 정산 · 나중에 이관)", { fontSize: 11, color: C.background2 })], { x: ex + 0.22, y: 4.66, w: ew - 0.35, h: 1.26, valign: "middle" });
    await keyMsg(s, "LuLock", C.accent5, "사진은 휴대폰 → Storage(서울)로 바로 저장, OCR API는 5분짜리 서명 URL로만 읽기 — n8n은 연결 · 재시도만");
    s.addNotes("시스템 구성입니다. 사내 서버나 사내 시스템 연동 없이 클라우드 서비스를 조합하는 개별 프로젝트입니다. 화면은 운행자와 운전 담당이 쓰는 모바일 웹과, 정산 담당자와 관리자가 쓰는 관리 콘솔이고, 둘 다 Vercel에 올린 하나의 웹 앱이 제공합니다. 업무 규칙 36개와 자동 기록 판단은 이 앱 코드에 둡니다. 데이터베이스, 로그인, 사진 저장, 예약 현황 실시간 반영은 Supabase 서울 리전을 쓰고, 본부별로 데이터를 나눠 다른 본부로 넓힐 수 있게 했습니다. n8n은 반납 후 판독 요청, 정기 점검과 리마인드, 담당자 요약, 보관 기간 정리, 예약 알림, 거점 도착 통계, 월 마감 안내까지 8개 워크플로우를 실행합니다. 판단은 앱이 하고 n8n은 실행만 합니다. 그룹웨어나 총무 앱에는 연결하지 않고, 필요할 때 내보내기 파일을 사람이 전달합니다.");
  }

  // 3-2 n8n 워크플로우
  {
    const s = newContent("03 구현 방안", "3-2  WORKFLOW AUTOMATION", "워크플로우 자동화 (n8n)", "판독 요청 · 알림 · 점검 · 통계 · 마감 안내 같은 반복 작업은 n8n이 실행하고, 판단은 앱의 업무 규칙을 따릅니다");
    const lw = 8.45;
    const D = (t, o = {}) => TD(t, { fontSize: 11, ...o });
    const wf = [
      ["WF-01", "접수 후처리", "반납 접수", "판독 → 자동 기록 / 확인 필요, 위치 공유", "~170", C.accent1],
      ["WF-02", "보완 요청 알림", "담당자 요청", "재촬영 메일 발송 · 결과 기록", "~25", C.accent4],
      ["WF-03", "정기 점검", "평일 30분마다", "리마인드 · 반납 알림 · 키 인계 안내 · 재시도", "~570", C.accent3],
      ["WF-04", "담당자 일일 요약", "평일 08:50", "확인 필요 · 미접수 요약 메일", "22", C.accent2],
      ["WF-05", "보관 기간 정리", "매일 03:00", "90일 지난 사진 · 도착 원천 삭제", "30", C.text1],
      ["WF-06", "예약 알림", "예약 · 취소", "예약자에게 확인 · 취소 메일", "~80", C.accent1],
      ["WF-07", "거점 도착 통계", "매일 02:00", "회차 × 거점 보통 도착 재계산", "30", C.accent2],
      ["WF-08", "월 마감 안내", "말일 · 1일", "미해결 건수 · 마감 안내 메일", "2", C.accent4],
    ];
    const rows = [[TH("ID", { fontSize: 11.5 }), TH("워크플로우", { fontSize: 11.5 }), TH("실행 조건", { fontSize: 11.5 }), TH("하는 일", { fontSize: 11.5 }), TH("월 실행", { fontSize: 11.5, align: "right" })],
      ...wf.map(([id, name, trig, does, cnt, c]) => [D(id, { bold: true, color: c === C.text1 ? C.text2 : c }), D(name, { bold: true, color: C.text2, fontSize: 12 }), D(trig), D(does), D(cnt, { bold: true, color: C.text2, align: "right", fontSize: 12 })])];
    table(s, rows, { x: MX, y: 1.98, w: lw, colW: [0.8, 1.75, 1.35, 3.65, 0.9], rowH: [0.38, ...Array(8).fill(0.44)], margin: [0.02, 0.1, 0.02, 0.1] });
    // 설계 원칙
    const px = 9.35, pw = XR - px;
    card(s, px, 1.98, pw, 3.92, { fill: C.text2, line: false, name: "principles" });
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
    await keyMsg(s, "LuWorkflow", C.accent3, "월 약 930회 실행(하위 포함 약 1,450회) — n8n Cloud Starter 한도(월 2,500회) 안, 70%를 넘으면 관리자 알림");
    s.addNotes("n8n 워크플로우는 8개입니다. 반납이 접수되면 WF-01이 OCR API에 판독을 요청하고, 앱이 규칙을 검사해 자동 기록이나 확인 필요로 나눈 뒤 다음 예약자에게 주차 위치를 공유합니다. WF-03은 평일 30분마다 돌면서 업무차량 리마인드와 사내물류 18시 반납 알림, 다음 예약 30분 전 키 인계 안내, 실패한 판독 재시도를 처리합니다. 그 밖에 담당자 일일 요약, 사진과 거점 도착 원천 기록의 보관 기간 정리, 예약 확인 메일, 거점 도착 통계 재계산, 월 마감 안내가 있습니다. 원칙은 판단은 앱에 두고 n8n은 실행만 한다는 것이고, 그래야 업무 규칙을 자동 테스트로 검증할 수 있습니다. 월 실행은 9대 기준 약 930회로 n8n Cloud Starter 한도 안이고, 한도의 70%를 넘으면 관리자에게 알립니다.");
  }

  // 3-3 OCR API 선정
  {
    const s = newContent("03 구현 방안", "3-3  OCR API", "OCR API 선정", "값 추출은 OCR API에 맡기고 공급자는 실차 판독 테스트로 비교해 정합니다 — 사내 OCR 모델은 장기 과제");
    const hlRow = { fill: { color: C.accent5, transparency: 92 } };
    const J = (t, c, o = {}) => ({ text: t, options: { fontSize: 11, bold: true, color: c, valign: "middle", ...o } });
    const D = (t, o = {}) => TD(t, { fontSize: 11, ...o });
    const lt = { fill: { color: C.accent3, transparency: 93 } };
    const rows = [
      [TH("구분", { fontSize: 12 }), TH("후보", { fontSize: 12 }), TH("월 비용", { fontSize: 12 }), TH("장점", { fontSize: 12 }), TH("유의사항", { fontSize: 12 }), TH("판단", { fontSize: 12 })],
      [D("생성형 AI", { bold: true, color: C.text2, ...hlRow }), D("Vision LLM\n(Gemini API 유료 등급)", { color: C.text2, ...hlRow }), D("월 $1 미만\n(추정)", hlRow), D("사전 테스트(3장)에서\n계기판 · 영수증 정답", hlRow), D("결제 연결 키로만 사용\n사진 외부 전송", hlRow), J("1순위 후보", C.accent5, hlRow)],
      [D("생성형 AI", { bold: true, color: C.text2 }), D("Vision LLM\n(Claude API)", { color: C.text2 }), D("월 최대 약 $25"), D("ODO / TRIP 구분 등\n맥락 판단 · 구조화 출력"), D("장당 과금\n사진 외부 전송"), J("비교 대상", C.accent1)],
      [D("범용 OCR", { bold: true, color: C.text2 }), D("Google Cloud Vision\nAzure AI Vision Read", { color: C.text2 }), D("무료 이용량 안\n$0~1"), D("구축 간단\n텍스트를 지어내지 않음"), D("숫자 선택은\n후처리 규칙 필요"), J("비교 대상", C.accent1)],
      [D("국내 상용", { bold: true, color: C.text2 }), D("네이버 CLOVA OCR\n(영수증 특화)", { color: C.text2 }), D("종량제\n(요금제별 기본료)"), D("한국 영수증 항목 추출"), D("요금 확인 필요"), J("영수증 대안", C.text2)],
      [D("사용 부적합", { bold: true, color: C.accent6 }), D("Gemini 무료 등급\nOCR.space 무료", { color: C.text2 }), D("무료"), D("—"), D("입력이 제품 개선에 쓰일\n수 있음 · 제3자 서버"), J("제외", C.accent6)],
      [D("장기 과제", { bold: true, color: C.accent3, ...lt }), D("사내 OCR 모델", { color: C.text2, ...lt }), D("사내 자원", lt), D("사진 외부 전송 없음", lt), D("개별 프로젝트 안정화 후\n공급자로 추가 · 같은 평가", lt), J("Backlog", C.accent3, lt)],
    ];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [1.35, 2.2, 1.95, 2.45, 2.68, 1.503], rowH: [0.4, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], margin: [0.03, 0.12, 0.03, 0.12] });
    txt(s, "※ 월 비용은 사진 300~450장(9대) 기준, 요금 · 무료 범위는 2026년 12월 공식 페이지 기준(착수 시 재확인). 실제 사진은 어떤 API든 결제를 연결한 키로만, 위치정보(EXIF)를 지운 뒤 보냅니다. 종류별로 다른 공급자를 써도 됩니다(예: 계기판은 Vision LLM, 영수증은 CLOVA).", { x: MX, y: 5.45, w: CW, h: 0.5, fontSize: 10.5, valign: "middle" });
    await keyMsg(s, "LuScanLine", C.accent5, "OCR은 '입력 보조' — 규칙을 모두 통과한 값만 자동 기록되고, 가장 엄하게 보는 지표는 확신 오답률입니다");
    s.addNotes("OCR은 API를 쓰는 것으로 정리했습니다. 1순위 후보는 Gemini API 유료 등급입니다. 현업에서 n8n 워크플로우로 예시 사진 3장을 먼저 시험해 보니 연동에 문제가 없었고 계기판과 영수증은 정답이었습니다. 다만 3장뿐이라 정확도는 앞으로의 테스트로 확인해야 합니다. 9대 기준 월 300~450장이면 월 1달러가 되지 않습니다. Claude API는 계기판의 총 주행거리와 구간거리를 구분하는 맥락 판단이 강점이라 비교 대상으로 두었고 월 최대 25달러 정도입니다. Google Vision과 Azure, 영수증용 CLOVA도 같은 사진으로 비교합니다. Gemini라도 무료 등급은 입력이 제품 개선에 쓰일 수 있어 실제 사진에는 쓰지 않고, 결제를 연결한 키로만 보냅니다. 사내 OCR 모델은 개별 프로젝트가 안정된 뒤 공급자 하나로 추가하는 장기 과제로 두었습니다. 최종 공급자는 다음 장의 실차 판독 테스트로 정합니다.");
  }

  // 3-4 실차 판독 반복 테스트
  {
    const s = newContent("03 구현 방안", "3-4  FIELD OCR TESTS", "실차 판독 반복 테스트 — 사전 1회 완료, 앞으로 3회", "계기판 사진을 실제 차량에서 여러 번 찍어 판독이 원활한지 확인하고, 기준을 넘긴 차종부터 자동 채움을 켭니다");
    const g = 0.32, w = (CW - 3 * g) / 4;
    const rounds = [
      ["사전", "12-22 완료", C.accent5, ["현업 n8n 워크플로우로 예시 사진 3장", "계기판 · 영수증은 정답", "주차는 기둥 F15를 15층으로 오독"], "주차 층은 판독하지 않고 운행자 선택이 기준", "반영  "],
      ["1회차", "W2~6 · 구축 병행", C.accent1, ["같은 워크플로우로 9대 · 차종 6종 계기판", "차량당 10장 이상 (주간 · 야간 · 각도 · 반사)", "영수증 · 주차 기둥 샘플"], "차종별 정답률 · 확신 오답률"],
      ["2회차", "W7~8 · 앱으로", C.accent3, ["반납 화면 촬영 가이드로 같은 조건 재촬영", "공급자 2곳 이상 비교"], "기준 충족 여부 · 공급자 선택 근거"],
      ["3회차", "W8~9 · 1차 파일럿", C.accent2, ["실제 반납 사진을 그림자 판독", "값은 참고로만, 기록은 담당자 입력"], "실사용 조건 정답률 · 입력값과 차이"],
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
      run("연속 2회차가 기준을 넘긴 차종 · 종류부터 켜고, 미달 차종은 담당자 입력으로 계속 운영하며 가이드 · 공급자를 바꿔 다시 테스트합니다", { fontSize: 11.5, color: C.text2, breakLine: true }),
      run("🛑 실사진(테스트 촬영 포함)은 결제를 연결한 유료 등급 키로만 외부 OCR에 전송 — 무료 등급 키 금지", { fontSize: 11, bold: true, color: C.accent6 }),
    ], { x: bx + 0.22, y: 4.76, w: bw - 0.4, h: 1.42, valign: "middle", paraSpaceAfter: 3 });
    s.addNotes("실차 판독 테스트입니다. 먼저 현업에서 만든 n8n 워크플로우로 예시 사진 3장을 시험했습니다. 계기판과 영수증은 정답이었고, 주차 위치는 기둥 번호 F15를 15층으로 읽는 오류가 있었습니다. 그래서 주차 층은 판독하지 않고 운행자가 고른 값을 기준으로 하도록 설계를 고쳤습니다. 앞으로 세 번 더 테스트합니다. 1회차는 앱을 만드는 동안 같은 워크플로우로 연구소와 정산 담당자가 9대, 차종 6종의 계기판을 차량당 10장 이상 찍습니다. 주간과 지하 주차장 야간, 시동 전후, 각도와 반사를 섞습니다. 2회차는 7~8주차에 실제 반납 화면의 촬영 가이드로 다시 찍고 공급자 두 곳 이상을 비교합니다. 3회차는 1차 파일럿 2주 동안 실제 반납 사진을 그림자 판독합니다. 판독값은 담당자 화면에 참고로만 보이고 기록은 담당자가 합니다. 연속 두 회차가 기준을 넘긴 차종과 종류부터 자동 채움을 켜고, 미달이면 담당자 입력으로 계속 운영합니다. 실사진은 결제를 연결한 유료 등급 키로만 외부에 보냅니다.");
  }

  // 3-5 기록 원본 · 월 마감 · 내보내기 · 본부 템플릿
  {
    const s = newContent("03 구현 방안", "3-5  SYSTEM OF RECORD", "기록 원본 · 월 마감 · 내보내기", "그룹웨어 연동 없이 이 시스템이 본부의 운행일지 원본이고, 월 마감 때 표준 양식 파일을 만들어 둡니다");
    const nodes = [["LuCamera", C.accent2, "반납 접수", "사진 · 위치"], ["LuFileCheck", C.accent1, "운행일지 기록", "자동 · 확인 후"], ["LuLock", C.accent3, "월 마감", "미해결 0건일 때"], ["LuDownload", C.accent4, "내보내기", "Excel · CSV"], ["LuSend", C.text2, "전달", "감사 · 정산 · 이관"]];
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
    txt(s, "마감 후 수정은 사유 필수 · '다시 내보내기' 표시, 마감 취소는 관리자만", { x: MX, y: 5.72, w: 7.0, h: 0.26, fontSize: 10.5, valign: "middle" });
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
    await keyMsg(s, "LuFileSpreadsheet", C.accent1, "그룹웨어 · 총무 앱 연동은 만들지 않고 이 시스템을 본부 기록 원본으로 — 다른 곳에는 표준 파일로 넘깁니다");
    s.addNotes("기록 원본과 마감, 내보내기입니다. 인터뷰에서 본사 부서는 이미 별도 총무 앱으로 옮겼고, 사업장과 본부 부서는 그룹웨어에 남아 있지만 이 9대는 그룹웨어에도 기록이 없다는 것을 확인했습니다. 그래서 그룹웨어 연동은 만들지 않고, 이 시스템을 본부의 운행일지 원본으로 씁니다. 반납이 들어오면 자동 또는 확인 후 기록되고, 월말에 미해결이 0건이면 마감하면서 운행일지, 주유대장, 업무용승용차 운행기록부 양식, 전체 CSV를 자동으로 만들어 보관합니다. 운행기록부는 말씀하신 대로 셀토스 등 업무차량 4대를 대상으로 만들고, 업무차량은 출퇴근에 쓸 수 없으므로 출퇴근용 거리는 0으로 고정합니다. 감사나 정산, 나중에 총무 앱으로 옮길 때는 이 파일을 전달하면 됩니다. 또 조직, 위치, 주차장, 거점, 차량, 정책, 사용자를 기준 정보로 관리하기 때문에, 다른 본부나 사업장으로 넓힐 때는 CSV만 새로 넣으면 같은 화면과 규칙을 그대로 씁니다.");
  }

  // 3-6 서비스 · 비용
  {
    const s = newContent("03 구현 방안", "3-6  SERVICES & COST", "외부 서비스 및 비용", "1차 파일럿 월 약 6.5만원, 운영 월 약 10~16만원 — 무료 등급은 상업 이용 · 일시정지 제한이 있어 운영에 쓰지 않습니다");
    const B1 = { bold: true, color: C.text2 };
    const rows = [
      [TH("구성 요소"), TH("서비스 (기본안)"), TH("1차 파일럿"), TH("운영"), TH("비고")],
      [TD("웹 호스팅", B1), TD("Vercel Pro"), TD("$20"), TD("$20"), TD("Hobby 등급은 비상업 용도 전용")],
      [TD("DB · 인증 · 사진", B1), TD("Supabase (서울 리전)"), TD("$0 (Free)"), TD("$25 (Pro)"), TD("Free는 7일 미사용 시 일시정지")],
      [TD("워크플로우", B1), TD("n8n Cloud Starter"), TD("약 €24"), TD("약 €24~"), TD("월 2,500회 · EU 보관 → 실행 기록 미저장")],
      [TD("OCR", B1), TD("OCR API (Gemini 1순위)"), TD("$0~1 (테스트)"), TD("$0~25"), TD("Gemini 월 $1 미만 · 상한은 Claude API 기준")],
      [TD("지도 · 경로", B1), TD("Kakao Local · 길찾기"), TD("$0"), TD("$0"), TD("무료 이용량 안")],
      [TD("알림", B1), TD("회사 메일 (SMS 선택)"), TD("$0"), TD("$0~"), TD("사내 메신저는 폐쇄망이라 제외")],
    ];
    table(s, rows, { x: MX, y: 2.0, w: CW, colW: [2.0, 2.75, 1.6, 1.6, 4.183], rowH: [0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42] });
    const tiles = [["LuFlaskConical", C.accent2, "약 6.5만원", "1차 파일럿 월 비용", "약 $46 · 자동 채움 끔"], ["LuWallet", C.accent1, "약 10~16만원", "운영 월 비용", "약 $70~115 · OCR · n8n 요금제"]];
    for (let i = 0; i < 2; i++) {
      const x = MX + i * 3.3;
      card(s, x, 5.15, 3.05, 1.55, { name: "tile" });
      await iconSq(s, tiles[i][0], x + 0.22, 5.33, 0.44, tiles[i][1]);
      txt(s, tiles[i][2], { x: x + 0.8, y: 5.28, w: 2.2, h: 0.55, fontSize: 20, bold: true, color: tiles[i][1], valign: "middle" });
      txt(s, [run(tiles[i][3], { bold: true, color: C.text2, breakLine: true }), run(tiles[i][4], { fontSize: 11.5 })], { x: x + 0.22, y: 5.92, w: 2.7, h: 0.66, fontSize: 13 });
    }
    panel(s, 7.2, 5.15, XR - 7.2, 1.55, { name: "assume" });
    txt(s, [
      run("산정 가정 · 절감안", { bold: true, color: C.text2, breakLine: true }),
      run("운행일지 월 150~160건 · 사진 300~450장 · n8n 월 약 930회, 1달러 1,400원 · 1유로 약 1.1달러. 절감안: n8n 자체 호스팅 + Supabase Free 유지 시 월 약 4~9만원(서버 관리 · 장기 미사용 시 일시정지 부담). 결제는 조직 명의 계정 · 법인카드."),
    ], { x: 7.42, y: 5.22, w: XR - 7.42 - 0.2, h: 1.42, fontSize: 11, valign: "middle" });
    s.addNotes("외부 서비스와 비용입니다. 웹 호스팅은 Vercel Pro로 월 20달러이고, 무료 등급은 비상업 용도라 업무에는 쓸 수 없습니다. Supabase는 1차 파일럿 동안 무료로 쓰고, 운영은 7일 동안 사용이 없으면 멈추는 제한이 없는 Pro로 월 25달러입니다. n8n Cloud는 월 24유로 정도이고 데이터가 유럽에 보관되기 때문에 성공한 실행 기록은 저장하지 않도록 설정합니다. OCR은 1차 파일럿 동안 테스트 비용 1달러 정도이고, 운영에서는 1순위인 Gemini가 월 1달러 미만, Claude API로 정해지더라도 월 25달러 이하입니다. 합계는 1차 파일럿 월 6만 5천원, 운영 월 10~16만원 정도입니다. n8n을 직접 설치하고 Supabase 무료를 유지하면 월 4~9만원까지 줄일 수 있지만 서버 관리 부담이 생깁니다. 계정은 개인이 아니라 조직 명의로 만들고 법인카드로 결제하는 것을 전제로 했습니다.");
  }

  // 3-7 보안 · 리스크
  {
    const s = newContent("03 구현 방안", "3-7  SECURITY & RISK", "보안 · 리스크 대응", "보안성 검토는 생략하고(현업 결정) 기본 수칙을 설계에 넣었으며, 장애가 나도 담당자가 콘솔에서 끝낼 수 있습니다");
    card(s, MX, 2.0, 4.65, 4.62, { name: "sec" });
    await iconSq(s, "LuShieldCheck", MX + 0.25, 2.2, 0.5, C.text2);
    txt(s, "보안 · 개인정보", { x: MX + 0.9, y: 2.2, w: 3.5, h: 0.5, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    const secs = [
      ["LuGlobe", "국내 리전 우선 · 최소 보관", "DB · 사진은 서울, n8n Cloud는 EU\n→ 실행 기록 미저장 · 필요 시 자체 호스팅"],
      ["LuEyeOff", "사진은 최소 전송 · 위치정보 제거", "EXIF · GPS 제거, 결제 연결한 유료 등급 키만"],
      ["LuMapPinOff", "거점 도착은 시각만 · 좌표 없음", "원천 90일 · 통계만 공개 · 개인별 조회 없음"],
      ["LuKeyRound", "계정 · 키는 조직 소유로 관리", "관리자 2인 · 2단계 인증 · 감사 기록"],
    ];
    let y = 2.92;
    for (const [ic, a, b] of secs) {
      await iconDot(s, ic, MX + 0.28, y + 0.04, 0.4, C.accent1);
      txt(s, [run(a, { bold: true, color: C.text2, breakLine: true }), run(b, { fontSize: 12 })], { x: MX + 0.85, y, w: 3.65, h: 0.8, fontSize: 13.5 });
      y += 0.9;
    }
    const risks = [
      ["참여 저조 · 미접수", "메일 링크 · 1분 반납, 자동 리마인드, 대리 접수"],
      ["예약 없는 이용 누락", "앱에서 차량 선택 접수, 누계 공백 감지 → 확인"],
      ["판독 오류 · OCR 장애", "실차 테스트 3회, 미달 차종은 담당자 입력 · 재시도"],
      ["위치 추적으로 비칠 우려", "1탭 · 좌표 없음, 플래그로 두고 내부 검토 후 켬"],
      ["실물 키를 못 받음", "키 보유자 표시 · 30분 전 안내, 예비 키는 확인 중"],
      ["요금 · 정책 변경", "공급자를 바꿀 수 있는 구조, 월 사용량 점검"],
    ];
    const rows = [[TH("리스크"), TH("대응")], ...risks.map(([a, b]) => [TD(a, { bold: true, color: C.text2, fontSize: 12.5 }), TD(b, { fontSize: 12.5 })])];
    table(s, rows, { x: 5.55, y: 2.0, w: XR - 5.55, colW: [2.55, XR - 5.55 - 2.55], rowH: [0.42, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7] });
    s.addNotes("보안과 리스크입니다. 운행자와 운전 담당이 개인 휴대폰으로 촬영하고 올리는 방식이라 별도 보안성 검토는 생략하기로 했고, 대신 지켜야 할 기본 수칙을 설계에 넣었습니다. 데이터베이스와 사진은 Supabase 서울 리전에 두고, n8n Cloud는 데이터가 유럽에 보관되므로 성공한 실행 기록은 저장하지 않으며 필요하면 국내에 직접 설치하는 방식으로 바꿀 수 있습니다. 외부 OCR에는 입력을 학습에 쓰지 않는 유료 등급 키만 씁니다. 사진은 위치정보를 지운 뒤 필요한 곳에만 보내고, 사내물류 거점 도착은 시각만 남기며 좌표는 저장하지 않습니다. 계정과 키는 조직 명의로 관리합니다. 리스크 중 가장 중요한 것은 운행자와 운전 담당의 참여이고, 메일 링크로 들어와 1분 안에 끝나는 흐름과 자동 리마인드로 대응합니다. 판독 오류는 실차 테스트를 세 번 거쳐 기준을 넘긴 차종만 자동으로 채우고, 거점 도착 기록이 위치 추적으로 비칠 우려는 1탭 방식과 기능 플래그, 내부 검토로 대응합니다. OCR이나 n8n에 장애가 나도 담당자가 콘솔에서 확인, 기록, 마감, 내보내기를 끝낼 수 있습니다.");
  }

  // =====================================================================
  // SECTION 04
  // =====================================================================
  pres.addSection({ title: "04 추진 계획" });
  sectionSlide("04 추진 계획", "SECTION", "04", "추진 계획", "추진 일정  ·  역할 분담  ·  기대효과  ·  결론 및 의사결정 요청", TOC, 3);

  // 4-1 추진 일정
  {
    const s = newContent("04 추진 계획", "4-1  ROADMAP", "추진 일정 — 2단계 파일럿", "1차 파일럿(W8~9, 기흥/화성 5대)에서 '기록 없음 → 시스템 기록'을 먼저 검증하고, 2차(W13~15)에서 9대로 넓힙니다");
    const gx = 3.75, gw = XR - gx, weeks = 15, ww = gw / weeks;
    const top = 1.98, rh = 0.44, n = 9;
    for (let k = 0; k < weeks; k++) {
      txt(s, `W${k + 1}`, { x: gx + k * ww, y: top, w: ww, h: 0.3, fontSize: 11, bold: true, align: "center", valign: "middle" });
      if (k % 2 === 0) card(s, gx + k * ww, top + 0.34, ww, rh * n, { fill: C.background2, line: false, r: 0, name: "wk" });
    }
    const phases = [
      ["0", "하네스 · 로컬 환경", [[1, 1, "main"]]],
      ["1", "도메인 · DB · 규칙 36개", [[2, 2, "main"]]],
      ["2", "예약 · 반납 · 사내물류 화면", [[3, 5, "main"]]],
      ["3", "관리 콘솔 · 마감 · 내보내기", [[5, 6, "main"]]],
      ["4", "n8n · 알림 · 운영 환경", [[1, 6, "prep", "클라우드 계정 · 운전 담당 명단 · 1탭 내부 검토"], [7, 7, "main"], [8, 9, "pilot", "1차 파일럿"]]],
      ["5", "OCR · 실차 판독 테스트", [[2, 6, "test", "1회 · 현업 워크플로우로 촬영"], [7, 7, "test", "2회"], [8, 9, "test", "3회 · 그림자"]]],
      ["6", "장소 · 경로 예상거리", [[10, 10, "main"]]],
      ["7", "탑승 안내 · 도착 통계", [[10, 11, "main"]]],
      ["8", "2차 파일럿 · 운영 준비", [[12, 12, "main"], [13, 15, "pilot", "2차 파일럿 · 9대"]]],
    ];
    for (let i = 0; i < phases.length; i++) {
      const y = top + 0.34 + i * rh;
      const [no, name, bars] = phases[i];
      badge(s, no, MX, y + 0.08, 0.3, { fs: 11, fill: C.text2 });
      txt(s, name, { x: MX + 0.45, y, w: gx - MX - 0.5, h: rh, fontSize: 13.5, bold: true, color: C.text2, valign: "middle" });
      for (const [a, b, kind, label] of bars) {
        const bx = gx + (a - 1) * ww + 0.04, bw = (b - a + 1) * ww - 0.08;
        if (kind === "main") card(s, bx, y + 0.09, bw, rh - 0.18, { fill: C.accent1, line: false, r: 0.05, name: "bar" });
        else if (kind === "pilot") pill(s, label, bx, y + 0.09, bw, rh - 0.18, { fill: C.accent2, fs: 11, r: 0.05 });
        else if (kind === "test") pill(s, label, bx, y + 0.09, bw, rh - 0.18, { fill: C.accent3, fs: 10.5, r: 0.05 });
        else pill(s, label, bx, y + 0.09, bw, rh - 0.18, { fill: C.accent1, transparency: 85, color: C.accent1, fs: 11, r: 0.05 });
        if (kind === "main") s.addShape(S.DIAMOND, { x: bx + bw - 0.09, y: y + 0.125, w: 0.2, h: 0.21, fill: { color: C.text2 }, line: { color: C.background1, width: 0.75 }, objectName: nm("gate") });
      }
    }
    const ly = top + 0.34 + n * rh + 0.12;
    s.addShape(S.DIAMOND, { x: MX, y: ly + 0.06, w: 0.2, h: 0.21, fill: { color: C.text2 }, line: { type: "none" }, objectName: nm("legend") });
    txt(s, "완료 조건(Gate) 통과", { x: MX + 0.3, y: ly, w: 1.75, h: 0.32, fontSize: 11.5, valign: "middle" });
    const lg = [[C.accent1, 85, "병행 준비", 1.0], [C.accent3, 0, "판독 테스트", 1.1], [C.accent2, 0, "파일럿", 0.7]];
    let lx = 2.75;
    for (const [c, tr, t, w] of lg) {
      card(s, lx, ly + 0.07, 0.42, 0.2, { fill: c, transparency: tr || undefined, line: false, r: 0.04, name: "legend" });
      txt(s, t, { x: lx + 0.5, y: ly, w, h: 0.32, fontSize: 11.5, valign: "middle" });
      lx += 0.5 + w + 0.15;
    }
    txt(s, "※ 1인 개발 + Claude Code 기준 추정 · 기록 시작 W8 5대 · W13 4대", { x: 7.4, y: ly, w: XR - 7.4, h: 0.32, fontSize: 10.5, valign: "middle", align: "right" });
    s.addNotes("추진 일정입니다. 첫 주에 하네스, 즉 자동 테스트와 Mock OCR, 로컬 Supabase와 n8n 환경을 먼저 만들고, 도메인 규칙 36개와 DB, 예약·반납·사내물류 화면, 관리 콘솔과 월 마감·내보내기, n8n 알림과 운영 환경 순서로 7주차까지 구축합니다. 여기까지만 해도 판독 없이 담당자가 사진을 보고 입력하는 방식으로 운영할 수 있으므로, 8~9주차에 기흥/화성 5대로 1차 파일럿을 하면서 기록 시작일에 기준 누계를 잡고 운행일지를 쌓기 시작합니다. 실차 판독 테스트는 현업 워크플로우를 이용해 2~6주차에 앱 구축과 나란히 1회차를 하고, 7주차부터 앱의 촬영 가이드로 2회차, 1차 파일럿 동안 3회차로 실제 반납 사진을 그림자 판독합니다. 이후 예상거리, 사내물류 탑승 안내를 더하고 12주차 준비를 거쳐 13~15주차에 평택·동탄을 포함한 9대 전체로 2차 파일럿을 합니다. 클라우드 계정과 결제 수단, 운전 담당 명단, 거점 도착 1탭의 내부 검토는 첫 주부터 병행해야 일정이 지켜집니다.");
  }

  // 4-2 역할 분담·인계
  {
    const s = newContent("04 추진 계획", "4-2  ROLES & HANDOVER", "역할 분담 및 인계", "기업부설연구소가 주관해 구축 · 운영하고, GA센터 1팀 정산 담당자 1명과 운행자 · 운전 담당이 파일럿에 참여합니다");
    const roles = [
      ["LuFlaskConical", C.accent1, "기업부설연구소", "주관 · 구축 · 운영", "하네스 구축 · 개발 · 운영\n클라우드 계정 · 결제 연결\n실차 판독 테스트 진행"],
      ["LuFileText", C.text2, "BPO지원그룹", "기획 · 설계", "설계안 · 작업지시서 · 목업\n운전 담당 명단 · 거점 자료 확보\n1탭 내부 검토 요청 · 효과 분석"],
      ["LuClipboardCheck", C.accent4, "GA센터 1팀", "정산 담당자 1명 · 확인 · 마감", "9대 전체 확인 · 월 마감\n차량 · 주차장 · 거점 정보 제공\n판독 테스트 촬영 참여"],
      ["LuUsers", C.accent2, "운행자 · 운전 담당", "현장 기록", "업무차량: 예약 · 반납 (1분)\n사내물류: 시작 · 하루 끝 반납\n파일럿 참여 · 피드백"],
    ];
    const rw = (7.0 - 0.3) / 2, rhh = 2.2;
    for (let i = 0; i < 4; i++) {
      const x = MX + (i % 2) * (rw + 0.3), y = 2.0 + Math.floor(i / 2) * (rhh + 0.25);
      if (i === 0) card(s, x, y, rw, rhh, { fill: C.accent1, transparency: 94, line: { color: C.accent1, width: 1 }, name: "role" });
      else card(s, x, y, rw, rhh, { name: "role" });
      await iconSq(s, roles[i][0], x + 0.25, y + 0.25, 0.5, roles[i][1]);
      txt(s, [run(roles[i][2], { bold: true, color: C.text2, fontSize: 15, breakLine: true }), run(roles[i][3], { bold: true, color: roles[i][1], fontSize: 11.5 })], { x: x + 0.88, y: y + 0.2, w: rw - 1.0, h: 0.6, valign: "middle" });
      txt(s, roles[i][4], { x: x + 0.3, y: y + 0.95, w: rw - 0.45, h: 1.1, fontSize: 12.5, paraSpaceAfter: 3 });
    }
    const kx = 7.9, kw = XR - kx;
    card(s, kx, 2.0, kw, 4.65, { fill: C.text2, line: false, name: "package" });
    txt(s, "인계 패키지", { x: kx + 0.3, y: 2.18, w: kw - 0.6, h: 0.4, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
    const pk = [
      ["1", "설계 보고서 v0.4 (본 문서)", "배경 · 설계 · 구현 방안 · 일정"],
      ["2", "Claude Code 작업지시서 v0.12 (.md)", "하네스부터 단계별 완료 조건,\n규칙 36개 · n8n 8개 · 실차 판독 테스트"],
      ["3", "화면 목업 (.html)", "운행자 모바일 · 관리 콘솔 · 가상 데이터"],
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
      run("AI 코딩 도구가 스스로 결과를 검증하도록\n먼저 만드는 작업 환경 (자동 테스트 · Mock\nOCR · 로컬 Supabase · n8n) — 실제 사진 ·\n사내 정보 없이도 개발 · 검증합니다", { color: C.background2, fontSize: 11.5 }),
    ], { x: kx + 0.5, y: 5.08, w: kw - 0.95, h: 1.3, fontSize: 13, valign: "middle" });
    s.addNotes("역할 분담입니다. 기업부설연구소가 주관 부서로서 작업지시서를 Claude Code에 넣어 하네스부터 단계적으로 구축하고 운영하며, 클라우드 계정과 결제 연결, 실차 판독 테스트를 맡습니다. 저희 BPO지원그룹은 설계안과 작업지시서, 목업을 만들고, 정식 운전 담당 명단과 거점 자료를 받아 오며, 거점 도착 1탭의 내부 검토를 요청하고 효과를 분석합니다. GA센터 1팀에서는 정산 담당자 한 분이 9대 전체의 확인과 월 마감을 맡고, 차량·주차장·거점 정보를 주시며, 판독 테스트 촬영에도 참여해 주셔야 합니다. 운행자와 운전 담당은 예약과 1분 반납, 하루 시작과 끝 기록으로 파일럿에 참여합니다.");
  }

  // 4-3 기대효과·KPI
  {
    const s = newContent("04 추진 계획", "4-3  EXPECTED IMPACT", "기대효과 및 성과지표", "현행 기록률이 0%이므로 사전 측정 없이 절대 목표로 보고, 1차 파일럿 결과로 목표치를 확정합니다");
    const effects = [
      ["LuFileCheck", C.accent1, "기록 체계 신설", "기록률 0% → 9대 전체 운행일지\n사업부 · 구분 · 운전자까지 기록"],
      ["LuPhoneOff", C.accent2, "확인 · 연락 제거", "매 건 연락 → 예외만 연락\n누락 · 누계 오류는 시스템이 차단"],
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
      ["운행일지 기록률 (주 지표)", "기록된 운행 / 실제 운행 (현행 0%)", "95% 이상"],
      ["사내물류 차량-일 기록률", "운행한 날 중 기록된 날 (백업 포함)", "95% 이상"],
      ["담당자 직접 연락", "알림 2회에도 미접수인 예외만", "월 5건 이하"],
      ["반납 후 24시간 내 접수율", "접수 시각 − 예약 종료 · 하루 끝", "95% 이상"],
      ["자동 기록 비율 (2차)", "자동 기록 / 전체 기록", "70% 이상"],
      ["도착누계 오류", "역전 · 정정 · 누계 공백", "0건"],
      ["판독값 수정률 (2차)", "담당자가 판독값을 고친 비율", "10% 이하"],
      ["대기 권장 적중률", "대기 권장 이후 도착 (1탭 켠 뒤)", "85% 이상"],
    ];
    const rows = [[TH("지표", { fontSize: 12 }), TH("측정 방법", { fontSize: 12 }), TH("목표(안)", { fontSize: 12 })], ...k.map(([a, b, c], i) => [TD(a, { bold: true, color: i === 0 ? C.accent1 : C.text2, fontSize: 12 }), TD(b, { fontSize: 11.5 }), TD(c, { bold: true, color: C.accent1, fontSize: 12 })])];
    const tx = 5.75, tw = XR - tx;
    table(s, rows, { x: tx, y: 2.0, w: tw, colW: [2.55, tw - 2.55 - 1.35, 1.35], rowH: [0.38, ...Array(8).fill(0.44)], margin: [0.02, 0.12, 0.02, 0.12] });
    await keyMsg(s, "LuChartColumn", C.accent1, "1차 파일럿 2주 동안 기록률 · 연락 건수 · 처리 시간을 측정해 2차 목표와 자동 기록 기준(D22)을 확정합니다");
    s.addNotes("기대효과와 성과지표입니다. 가장 큰 효과는 지금까지 없던 운행일지가 9대 모두에 생기는 것입니다. 사업부와 업무차량·사내물류 구분, 그날 실제로 운전한 사람까지 기록에 남습니다. 둘째, 정산 담당자가 건마다 하던 확인과 연락이 알림 두 번에도 접수가 없는 예외로 줄고, 누락과 누계 오류는 시스템이 막습니다. 셋째, 층까지 주차 위치가 자동으로 공유되고, 사내물류는 언제까지 나와 기다리면 되는지 안내할 수 있습니다. 주 지표는 운행일지 기록률이고, 현행이 0%이므로 사전 측정 없이 95% 이상을 절대 목표로 둡니다. 나머지는 연락 건수, 24시간 내 접수율, 자동 기록 비율, 누계 오류, 판독값 수정률, 대기 권장 적중률이고, 1차 파일럿 결과를 보고 2차 목표와 자동 기록 기준을 확정합니다.");
  }

  // 4-4 결론 및 의사결정 요청 (dark)
  {
    const s = newContent("04 추진 계획", "4-4  CONCLUSION", "결론 및 의사결정 요청", "운행자는 사진만, 기록과 추적은 시스템이, 정산 담당자는 예외와 월 마감만 — 승인해 주시면 바로 인계하겠습니다", true);
    card(s, MX, 2.0, CW, 1.3, { fill: C.background1, transparency: 92, line: false, r: 0.14, name: "quote" });
    txt(s, "“", { x: 0.85, y: 1.98, w: 0.6, h: 0.8, fontSize: 54, bold: true, color: C.accent1 });
    txt(s, "운행일지가 없던 업무차량 9대에 '시스템이 기록하는 구조'를 처음부터 —\n운행자는 사진만, 누락 · 누계는 시스템이, 정산 담당자는 예외와 월 마감만", { x: 1.5, y: 2.0, w: 11.0, h: 1.3, fontSize: 18, bold: true, color: C.background1, valign: "middle", paraSpaceAfter: 4 });
    txt(s, "의사결정 요청", { x: MX, y: 3.55, w: 4, h: 0.34, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
    const items = [
      ["LuFlaskConical", "기업부설연구소 주관", "추진 승인, 설계안 · 작업지시서\n인계 · 담당 지정"],
      ["LuCloud", "클라우드 · 외부 OCR", "월 약 10~16만원 구성 승인,\n조직 계정 · 결제 수단 연결"],
      ["LuMapPinOff", "탑승 안내 내부 검토", "거점 도착 1탭의 노사 협의 ·\n고지 창구 지정"],
      ["LuCar", "1차 파일럿 범위", "기흥/화성 5대 · 2주 · 판독 끔\n기록 시작일 · 운전 담당 배정"],
    ];
    const w = (CW - 3 * 0.3) / 4;
    for (let i = 0; i < 4; i++) {
      const x = MX + i * (w + 0.3);
      card(s, x, 3.98, w, 2.05, { fill: C.background1, transparency: 90, line: { color: C.background1, transparency: 80, width: 0.75 }, name: "decision" });
      badge(s, i + 1, x + 0.25, 4.2, 0.44, { fs: 15 });
      await iconImg(s, items[i][0], x + w - 0.62, 4.24, 0.36, WHITE);
      txt(s, items[i][1], { x: x + 0.25, y: 4.82, w: w - 0.4, h: 0.4, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
      txt(s, items[i][2], { x: x + 0.25, y: 5.28, w: w - 0.3, h: 0.65, fontSize: 12, color: C.background2 });
      if (i < 3) await stepArrow(s, x + w - 0.02, 4.85, 0.34);
    }
    txt(s, [run("다음 단계   ", { bold: true, color: C.accent1 }), run("운전 담당 명단 · 거점 자료 확보  →  인계 · 하네스 구축 착수  →  W2 판독 1회차 · W8 기록 시작", { color: C.background1 })], { x: MX, y: 6.3, w: CW, h: 0.4, fontSize: 14, valign: "middle" });
    s.addNotes("결론입니다. 지금까지 운행일지가 없던 업무차량 9대에 시스템이 기록하는 구조를 처음부터 세우는 것이 핵심입니다. 운행자는 사진만 찍고, 누락과 누계는 시스템이 챙기며, 정산 담당자는 예외와 월 마감만 봅니다. 결정이 필요한 사항은 네 가지입니다. 첫째, 기업부설연구소 주관 추진 승인과 담당 지정. 둘째, 웹 호스팅·Supabase·n8n·OCR API로 구성하는 클라우드 구성과 운영 월 10~16만원 정도의 비용, 그리고 조직 명의 계정과 결제 수단 연결. 셋째, 사내물류 거점 도착 1탭에 대한 노사 협의와 고지 창구 지정. 넷째, 1차 파일럿을 기흥/화성 5대로 2주 동안 판독 없이 시작하고, 차량별 기록 시작일과 운전 담당 배정을 정하는 것입니다. 승인해 주시면 명단과 거점 자료를 받아 기업부설연구소에 인계하겠습니다.");
  }

  // =====================================================================
  // 부록
  // =====================================================================
  pres.addSection({ title: "부록" });
  sectionSlide("부록", "APPENDIX", "A", "부록 · 상세 설계", "상태 흐름  ·  업무 규칙  ·  운행일지 항목  ·  확인 필요 사항",
    [["A1", "운행 상태 흐름 · 데이터"], ["A2", "업무 규칙 36개 (요약)"], ["A3", "운행일지 항목 · 내보내기"], ["A4", "확인 필요 사항 · 미결정"]], -1);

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
      ["조직 · 위치", "본부 · 사업장 · 주차장 · 거점"], ["차량", "구분 · 사업부 · 유종 · 키 보유자 · 운행기록부 대상"], ["사용자 · 배정", "역할 · 담당 범위 · 운전 담당(고정/백업)"], ["예약", "시작 · 종료 · 사용목적 · 겹침 방지"], ["운행", "상태 · 누계 · 주차 · 기록 방식 · 백업 표시"], ["기록 시작", "차량별 시작일 · 기준 누계 사진"],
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
    const s = newContent("부록", "A2  BUSINESS RULES", "업무 규칙 36개 (요약)", "수치 기준(100 km · 30% · 30만원 · 30분 등)은 설정값으로 분리해 파일럿 결과로 조정합니다 · 상세: 작업지시서 §6");
    const cols = [
      [["누계 · 거리", [
        ["BR-01", "도착누계 ≥ 출발누계", "불가"], ["BR-02", "거리 = 도착 − 출발 (km)", ""], ["BR-03", "거리 상한 (시간당 100 · 하루 300)", "확인"], ["BR-04", "예상 거리와 차이 > 20 km · 30%", "확인"], ["BR-05", "불확실한 판독은 채우지 않음", "확인"],
        ["BR-06", "예상 누계 = 출발 + 경로 × 보정", ""], ["BR-07", "경로 = 기지 → 경유(≤5) → 목적지", ""], ["BR-15", "같은 차량은 순서대로 기록", "확인"], ["BR-24", "운행자 수정 → 판독값과 함께 저장", "확인"], ["BR-35", "기록 시작 = 기준 누계 사진", "확인"]]],
       ["주차 · 사진", [["BR-08", "주차 = 주차장 층 구역-번호", "확인"], ["BR-16", "촬영시각이 운행 ±12시간 밖", "확인"], ["BR-18", "반납 요건: 체크 4 · 사진 · 층", "불가"]]]],
      [["주유", [
        ["BR-09", "주유일시 → 날짜 / 시 / 분", ""], ["BR-10", "운행 시간 밖 주유", "확인"], ["BR-11", "금액 0원 초과 30만원 이하", "확인"], ["BR-12", "영수증 유종 ≠ 차량 유종", "확인"], ["BR-13", "카드 끝 4자리 불일치", "확인"], ["BR-20", "취소 영수증", "불가"]]],
       ["기록 · 마감", [["BR-14", "운행당 1건 · 승인번호 1회", "차단"], ["BR-17", "경고 0 · 신뢰도 high → 자동 기록", ""], ["BR-19", "사용목적은 옵션 목록 중 선택", ""], ["BR-29", "미해결 0건일 때만 월 마감", "불가"]]]],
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
      ["운행", "목적지 · 경유지", ["반납 때 1탭 · 검색", "user"], ["그날 방문 거점 자동", "logi"], "BR-07"],
      ["운행", "출발누계", ["직전 기록 도착누계", "auto"], ["전날 반납 도착누계", "auto"], "BR-15 · 35"],
      ["운행", "도착누계 · 거리", ["계기판 사진 판독 (수정 가능)", "ocr"], ["계기판 사진 판독 (수정 가능)", "ocr"], "BR-01~05 · 24"],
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
      "판독 1회차 촬영자 · 일정 · 차량 세울 시간",
      "예비 키 유무 · 키 분실 때 처리 절차",
      "거점 도착 1탭 노사 협의 · 고지 창구 (내부 검토)",
      "사내물류 거점 목록 · 운행 순서 · 탑승 위치",
      "주차장별 층 구성 · 기둥 표기 · 차량별 기지",
      "예약 가능 기간 · 1박 · 주말 예약 허용 여부",
      "회사 메일 외부 발신 수신 · 휴대폰 확인",
      "정식 운전 담당 명단 · 조직 메일 · 결제 수단",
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
      ["OCR API (D4)", "Gemini 유료 → 테스트로 확정", "기업부설연구소"],
      ["자동 기록 기준 (D22)", "첫 2주 전수 확인 → 결과로 켬", "GA센터 · 연구소"],
      ["위치 정보 단계 (D24)", "1탭 · 플래그 끔 → 내부 검토 후", "현업 · 노사 · 법무"],
      ["n8n 운영 방식 (D8)", "Cloud Starter → 자체 호스팅 검토", "기업부설연구소"],
      ["사진 보관 기간 (D10)", "90일 · 영수증은 별도", "GA센터 · 재무"],
      ["파일럿 대상 (D13)", "1차 기흥/화성 5대 → 2차 9대", "현업"],
      ["다른 사업부 예약 (D21)", "허용 (정책값으로 막을 수 있게)", "현업 · GA센터 1팀"],
      ["예비 키 · 분실 (D28)", "예비 키 없는 것으로 보고 설계", "현업 · GA센터 1팀"],
    ];
    const tx = 6.65, tw = XR - tx;
    const rows = [[TH("미결정 사항", { fontSize: 11.5 }), TH("기본 가정", { fontSize: 11.5 }), TH("결정 주체", { fontSize: 11.5 })], ...d.map(([a, b, c]) => [TD(a, { bold: true, color: C.text2, fontSize: 11 }), TD(b, { fontSize: 11 }), TD(c, { color: C.accent1, bold: true, fontSize: 10.5 })])];
    table(s, rows, { x: tx, y: 2.0, w: tw, colW: [1.85, tw - 1.85 - 1.55, 1.55], rowH: [0.38, ...Array(8).fill(0.4)], margin: [0.03, 0.1, 0.03, 0.1] });
    card(s, tx, 5.79, tw, 0.83, { fill: C.accent5, transparency: 92, line: { color: C.accent5, width: 1 }, name: "resolved" });
    txt(s, [run("해결   ", { bold: true, color: C.accent5 }), run("D5 보안성 검토 생략  ·  D19 확인 · 마감 = 정산 담당자 1명 (9대)  ·  D26 그룹웨어 병행 · 이관 없음  ·  D27 운행기록부 = 업무차량 4대", { color: C.text2 })], { x: tx + 0.2, y: 5.79, w: tw - 0.35, h: 0.83, fontSize: 11, valign: "middle" });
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
