// ── 카드 양식 (2048 × 2048) ── 모든 카드가 이 좌표와 글꼴 크기를 쓴다. 자리를 옮기려면 여기만 고친다
const SIZE = 2048, LEFT = 104, WIDE = 1840, RIGHT = LEFT + WIDE;
const COLOR = { back: '#0E162B', box: '#182538', edge: '#2A3953', line: '#2E3A54', white: '#FFFFFF', gray: '#94A3BC', blue: '#2860E7', violet: '#8D5BF2', cyan: '#4FD1E8' };
// 그림 자리: 보통 카드 / 정보 칸이 없는 카드(그만큼 그림이 커진다) / 표지
const PANEL = { x: LEFT, y: 712, w: WIDE, h: 560 }, TALL = { ...PANEL, h: 842 }, COVER = { x: LEFT, y: 1048, w: WIDE, h: 552 };
const C = Object.fromEntries(Object.entries(COLOR).map(([k, v]) => [k, rgb(v)]));

function pen(cv, fonts) { // fonts: { 500: [영문, 한글], 800: [영문, 한글] }
  const pick = (c, weight) => fonts[weight].find((f) => f.has(c));
  const clean = (s, weight) => [...String(s)].filter((c) => c === ' ' || pick(c, weight)).join('');
  const width = (s, size, weight, track = 0) => [...s].reduce((n, c) => n + (c === ' ' ? 0.26 : pick(c, weight).width(c)) * size + track, -track);
  // 글자를 쓴다. paint 는 색 또는 (몇 번째 글자) → 색. at: 0 왼쪽, 0.5 가운데, 1 오른쪽 맞춤
  function write(s, x, y, size, weight, paint, { at = 0, max = 0, track = 0 } = {}) {
    const t = clean(s, weight);
    if (max) while (size > 24 && width(t, size, weight, track) > max) size -= 1;
    const w = width(t, size, weight, track);
    let px = x - w * at;
    [...t].forEach((c, i) => {
      if (c === ' ') { px += 0.26 * size + track; return; }
      const f = pick(c, weight);
      cv.fill(f.rings(c).map((r) => r.map(([a, b]) => [px + a * size, y - b * size])), typeof paint === 'function' ? paint(i, px, w) : paint);
      px += f.width(c) * size + track;
    });
    return { w, size };
  }
  // 띄어쓰기에서 줄을 나눈다. even 이면 마지막 줄에 한두 단어만 남지 않게 한다
  function wrap(s, size, weight, max, even) {
    const words = clean(s, weight).split(' ').filter(Boolean);
    const run = (limit) => words.reduce((out, w) => { const last = out[out.length - 1]; if (last !== undefined && width(`${last} ${w}`, size, weight) <= limit) out[out.length - 1] = `${last} ${w}`; else out.push(w); return out; }, []);
    const lines = run(max);
    if (!even || lines.length < 2) return lines;
    for (let limit = max; limit > max * 0.6; limit -= 20) {
      const now = run(limit);
      if (now.length > lines.length) break;
      if (width(now[now.length - 1], size, weight) >= max * 0.25) return now;
    }
    return lines;
  }
  return { write, wrap, width, clean };
}

const box = (cv, x, y, w, h, r, inside, edge) => { if (inside) cv.fill([rect(x, y, w, h, r)], inside); if (edge) cv.fill([rect(x, y, w, h, r), rect(x + 3, y + 3, w - 6, h - 6, r - 3).reverse()], edge); };
const blend = (x0, w) => (x) => mix(C.blue, C.violet, (x - x0) / w);

// 점과 선으로 이어진 구. 날짜마다 조금씩 다른 각도로 돈다
function globe(cv, cx, cy, R, turn, from, to) {
  const g = (1 + Math.sqrt(5)) / 2, base = [];
  for (const a of [-1, 1]) for (const b of [-g, g]) base.push([0, a, b], [a, b, 0], [b, 0, a]);
  const unit = (p) => { const n = Math.hypot(...p); return p.map((v) => v / n); };
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const pts = base.map(unit);
  for (let i = 0; i < 12; i++) for (let j = 0; j < i; j++) if (far(base[i], base[j]) < 2.1) pts.push(unit(base[i].map((v, k) => v + base[j][k])));
  const [s, c, t, d] = [Math.sin(turn), Math.cos(turn), Math.sin(0.42), Math.cos(0.42)];
  const spun = pts.map(([x, y, z]) => { const a = x * c + z * s, b = z * c - x * s; return [a, y * d - b * t, y * t + b * d]; });
  const color = (x) => mix(from, to, (x - cx + R) / (2 * R)), show = (z) => 0.16 + 0.84 * Math.max(0, Math.min(1, (z + 0.35) / 1.1));
  cv.fill([circle(cx, cy, R * 1.5)], (x, y) => { const k = Math.hypot(x - cx, y - cy) / (R * 1.5); return [...color(x), 0.2 * (1 - k) * (1 - k) * (k < 1 ? 1 : 0)]; });
  const lines = [];
  spun.forEach((p, i) => spun.forEach((q, j) => { if (j < i && far(p, q) < 0.64) lines.push([p, q, (p[2] + q[2]) / 2]); }));
  lines.sort((a, b) => a[2] - b[2]).forEach(([p, q, z]) => cv.fill([stroke([cx + p[0] * R, cy + p[1] * R], [cx + q[0] * R, cy + q[1] * R], 3.4)], (x) => [...color(x), 0.75 * show(z)]));
  spun.sort((a, b) => a[2] - b[2]).forEach(([x, y, z]) => { const r = 6 + 9 * show(z), px = cx + x * R, py = cy + y * R; cv.fill([circle(px, py, r)], C.back); cv.fill([circle(px, py, r)], [...color(px), show(z)]); });
}

// 그림을 자리에 맞게 가운데를 잘라 넣는다
function hang(cv, picture, { x, y, w, h }) {
  const sw = Math.min(picture.width, picture.height * (w / h)), sh = sw * (h / w), p = resize(picture, (picture.width - sw) / 2, (picture.height - sh) / 2, sw, sh, w, h);
  box(cv, x, y, w, h, 32, (a, b) => { const o = (Math.min(h - 1, b - y) * w + Math.min(w - 1, a - x)) * 4; return [p.data[o], p.data[o + 1], p.data[o + 2]]; }, C.edge);
}

// AI 그림이 없을 때 넣는 기본 무늬. 카드마다 다른 무늬가 들어간다
function pattern(cv, kind, { x, y, w, h }, from, to) {
  const cx = x + w / 2, cy = y + h / 2, tone = (px, a = 1) => [...mix(from, to, (px - x) / w), a];
  box(cv, x, y, w, h, 32, rgb('#10192F'), C.edge);
  if (kind === 0) { // 물결
    for (let k = 0; k < 11; k++) {
      const top = [], low = [];
      for (let t = 0; t <= 80; t++) { const px = x + 60 + ((w - 120) * t) / 80, py = cy + (k - 5) * 14 + Math.sin(t / 11 + k * 0.22) * h * 0.24 * Math.sin((Math.PI * t) / 80); top.push([px, py - 2]); low.unshift([px, py + 2]); }
      cv.fill([[...top, ...low]], (px) => tone(px, 0.25 + 0.7 * (1 - Math.abs(k - 5) / 6)));
    }
  } else if (kind === 1) { // 겹친 고리
    for (const c of [-1, 0, 1]) for (let k = 1; k <= 5; k++) { const R = (k * h * 0.4) / 5; cv.fill([circle(cx + c * h * 0.42, cy, R), circle(cx + c * h * 0.42, cy, R - 5).reverse()], (px) => tone(cx + (px - cx) * 2.4, 0.2 + k * 0.12)); }
  } else if (kind === 2) { // 쌓인 판
    for (let k = 0; k < 6; k++) { const py = cy + 130 - k * 52, half = 330, tall = 96; cv.fill([[[cx, py - tall], [cx + half, py], [cx, py + tall], [cx - half, py]]], (px) => tone(cx + (px - cx) * 2.4, 0.16 + k * 0.13)); }
  } else if (kind === 3) { // 막대
    for (let k = 0; k < 25; k++) { const tall = h * (0.16 + 0.5 * Math.abs(Math.sin(k * 0.62) * Math.cos(k * 0.21))), px = cx + (k - 12) * 58; cv.fill([rect(px - 13, cy - tall / 2, 26, tall, 13)], tone(px, 0.9)); }
  } else { // 점무늬
    const rows = Math.floor((h - 90) / 48);
    for (let a = 0; a < 35; a++) for (let b = 0; b < rows; b++) { const px = cx + (a - 17) * 48, py = cy + (b - (rows - 1) / 2) * 48, wave = 0.5 + 0.5 * Math.sin(a * 0.42 + b * 0.55); cv.fill([circle(px, py, 3 + 13 * wave * wave)], tone(px, 0.3 + 0.6 * wave)); }
  }
}

function drawCard(d, picture, fonts) {
  const cv = canvas(SIZE, COLOR.back), { write, wrap, width, clean } = pen(cv, fonts), cut = [];
  for (let k = LEFT; k < SIZE; k += 92) for (const r of [rect(k, 0, 2, SIZE), rect(0, k, SIZE, 2)]) cv.fill([r], [255, 255, 255, 0.035]);

  // 머리글과 바닥글: 표지와 뉴스 카드가 똑같다
  write('DAILY AI BRIEF', LEFT, 152, 50, 800, C.white);
  write(d.date, RIGHT, 152, 42, 500, C.gray, { at: 1 });
  cv.fill([rect(LEFT, 202, WIDE, 4)], C.line);
  cv.fill([rect(LEFT, 1914, WIDE, 4)], C.line);
  write(`SOURCE. ${d.source}`, LEFT, 1976, 36, 500, C.gray, { max: 1640 });
  write(d.number, RIGHT, 1976, 36, 800, C.gray, { at: 1 });

  const pill = (s, x, y, at) => { const w = width(clean(s, 800), 40, 800) + 80, left = x - w * at; box(cv, left, y, w, 84, 42, blend(left, w)); write(s, left + 40, y + 56, 40, 800, C.white); };

  if (d.kind === 'cover') {
    const mid = SIZE / 2;
    pill('AI TREND CURATION', mid, 288, 0.5);
    write('비즈니스·테크 AI 트렌드 큐레이션', mid, 474, 56, 800, C.white, { at: 0.5 });
    write('오늘의 주요 AI 뉴스', mid, 676, 164, 800, C.white, { at: 0.5, track: -4 });
    write(`TOP ${d.count}`, mid, 866, 164, 800, (i, x, w) => blend(mid - w / 2, w), { at: 0.5, track: -4 });
    write('글로벌 AI 비즈니스와 기술 핵심 동향', mid, 984, 54, 500, C.gray, { at: 0.5 });
    if (picture) hang(cv, picture, COVER); else globe(cv, mid, 1322, 236, d.turn, C.cyan, C.violet);
    const list = d.subjects.join(' · '), w = Math.min(WIDE, Math.max(868, width(clean(list, 500), 44, 500) + 120)), x = mid - w / 2;
    box(cv, x, 1646, w, 196, 32, C.box, C.edge);
    write(`${d.day}  |  주요 AI 뉴스 ${d.count}선`, mid, 1732, 48, 800, C.white, { at: 0.5 });
    write(list, mid, 1800, 44, 500, C.gray, { at: 0.5, max: w - 100 });
    return { cv, cut };
  }

  const accent = rgb(d.accent);
  pill(d.pill, LEFT, 276, 0);
  // 제목: 항상 같은 자리에 두 줄. 길면 글자만 줄인다
  let size = 112;
  while (size > 72 && wrap(d.title, size, 800, WIDE).length > 2) size -= 4;
  const whole = clean(d.title, 800).split(' ').filter(Boolean).join(' '), mark = clean(d.highlight, 800), from = whole.indexOf(mark), to = from + mark.length;
  // 두 줄의 길이가 비슷하면서 강조한 말이 갈라지지 않고, 되도록 쉼표 뒤에서 끊기는 자리를 고른다
  let title = wrap(d.title, size, 800, WIDE), least = Infinity;
  if (title.length === 2 || (title.length === 1 && whole.length > 14)) for (let i = whole.indexOf(' '); i > 0; i = whole.indexOf(' ', i + 1)) {
    const a = width(whole.slice(0, i), size, 800), b = width(whole.slice(i + 1), size, 800);
    const cost = Math.abs(a - b) + (from >= 0 && i > from && i < to ? 600 : 0) - (/[,…]/.test(whole[i - 1]) ? 200 : 0);
    if (Math.max(a, b) <= WIDE && cost < least) { least = cost; title = [whole.slice(0, i), whole.slice(i + 1)]; }
  }
  if (title.length > 2) cut.push('제목이 길어 다 넣지 못함');
  let n = 0;
  title.slice(0, 2).forEach((line, k) => {
    const start = n; n += line.length + 1;
    write(line, LEFT - 4, title.length === 1 ? 572 : 508 + k * 134, size, 800, (i) => (from >= 0 && start + i >= from && start + i < to ? accent : C.white));
  });
  // 그림
  const place = d.info.length ? PANEL : TALL;
  if (picture) hang(cv, picture, place); else pattern(cv, (parseInt(d.number, 10) + 3) % 5, place, accent, C.violet);
  // 정보 칸: 수치 1~3개(세로선으로 나눔), 변화 2개와 순서 2~3개(화살표로 이음). 쓸 내용이 없으면 칸도 없다
  if (d.info.length) {
    box(cv, LEFT, 1318, WIDE, 236, 32, C.box, C.edge);
    const flow = d.info_type !== '수치', star = d.info_type === '변화' ? 1 : flow ? -1 : 0;
    const cell = WIDE / d.info.length, fit = (key, big, weight) => { let n = big; while (n > 30 && d.info.some((v) => width(clean(v[key], weight), n, weight) > cell - (flow ? 130 : 70))) n -= 2; return n; };
    const big = fit('value', flow ? 84 : 100, 800), small = fit('label', 42, 500);
    d.info.forEach((v, k) => {
      const edge = LEFT + cell * k;
      if (k && flow) cv.fill([[[edge - 14, 1402], [edge - 4, 1392], [edge + 26, 1422], [edge - 4, 1452], [edge - 14, 1442], [edge + 6, 1422]]], accent);
      else if (k) cv.fill([rect(edge - 1.5, 1362, 3, 148)], C.edge);
      write(v.value, edge + cell / 2, 1411 + big * 0.36, big, 800, k === star ? accent : C.white, { at: 0.5 });
      write(v.label, edge + cell / 2, 1515, small, 500, C.gray, { at: 0.5 });
    });
  }
  // 본문과 참고사항
  box(cv, LEFT, 1598, WIDE, 218, 32, C.box, C.edge);
  let font = 43;
  while (font > 34 && wrap(d.body, font, 500, WIDE - 96).length > 3) font -= 1;
  let body = wrap(d.body, font, 500, WIDE - 96, true);
  if (body.length > 3) cut.push('본문이 길어 다 넣지 못함');
  body = body.slice(0, 3);
  body.forEach((line, k) => write(line, LEFT + 48, 1707 + font * 0.36 + (k - (body.length - 1) / 2) * 62, font, 500, C.white));
  write(`※ ${d.note}`, LEFT, 1876, 36, 500, C.gray, { max: WIDE });
  return { cv, cut };
}
