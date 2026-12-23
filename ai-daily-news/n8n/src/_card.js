// ── 카드 양식 (2048 × 2048) ── 모든 카드가 이 좌표와 글꼴 크기를 쓴다. 자리를 옮기려면 여기만 고친다
const SIZE = 2048, LEFT = 104, WIDE = 1840, RIGHT = LEFT + WIDE;
const COLOR = { back: '#0E162B', box: '#182538', edge: '#2A3953', line: '#2E3A54', white: '#FFFFFF', gray: '#94A3BC', blue: '#2860E7', violet: '#8D5BF2', cyan: '#4FD1E8' };
const PANEL = { x: LEFT, y: 712, w: WIDE, h: 560 }; // 그림 자리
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
  // 띄어쓰기에서 줄을 나눈다. even 이면 줄 길이를 고르게 맞춘다
  function wrap(s, size, weight, max, even) {
    const words = clean(s, weight).split(' ').filter(Boolean);
    const run = (limit) => words.reduce((out, w) => { const last = out[out.length - 1]; if (last !== undefined && width(`${last} ${w}`, size, weight) <= limit) out[out.length - 1] = `${last} ${w}`; else out.push(w); return out; }, []);
    const lines = run(max);
    if (!even || lines.length < 2) return lines;
    let best = max;
    for (let limit = max; limit > max * 0.3 && run(limit).length === lines.length; limit -= 20) best = limit;
    return run(best);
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
    globe(cv, mid, 1322, 236, d.turn, C.cyan, C.violet);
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
  const { x, y, w, h } = PANEL;
  if (picture) {
    const sw = Math.min(picture.width, picture.height * (w / h)), sh = sw * (h / w), p = resize(picture, (picture.width - sw) / 2, (picture.height - sh) / 2, sw, sh, w, h);
    box(cv, x, y, w, h, 32, (a, b) => { const o = (Math.min(h - 1, b - y) * w + Math.min(w - 1, a - x)) * 4; return [p.data[o], p.data[o + 1], p.data[o + 2]]; }, C.edge);
  } else {
    box(cv, x, y, w, h, 32, rgb('#10192F'), C.edge);
    globe(cv, SIZE / 2, y + h / 2, 200, d.turn, accent, C.violet);
  }
  // 핵심 정보 3개
  box(cv, LEFT, 1318, WIDE, 236, 32, C.box, C.edge);
  const cell = WIDE / 3, fit = (key, big, weight) => { let s = big; while (s > 30 && d.info.some((v) => width(clean(v[key], weight), s, weight) > cell - 70)) s -= 2; return s; };
  const big = fit('value', 100, 800), small = fit('label', 42, 500);
  d.info.slice(0, 3).forEach((v, k) => {
    if (k) cv.fill([rect(LEFT + cell * k - 1.5, 1362, 3, 148)], C.edge);
    write(v.value, LEFT + cell * (k + 0.5), 1411 + big * 0.36, big, 800, k ? C.white : accent, { at: 0.5 });
    write(v.label, LEFT + cell * (k + 0.5), 1515, small, 500, C.gray, { at: 0.5 });
  });
  // 본문과 참고사항
  box(cv, LEFT, 1598, WIDE, 218, 32, C.box, C.edge);
  let font = 43;
  while (font > 34 && wrap(d.body, font, 500, WIDE - 96).length > 3) font -= 1;
  let body = wrap(d.body, font, 500, WIDE - 96);
  if (body.length > 1 && width(body[body.length - 1], font, 500) < WIDE * 0.2) body = wrap(d.body, font, 500, WIDE - 96, true);
  if (body.length > 3) cut.push('본문이 길어 다 넣지 못함');
  body = body.slice(0, 3);
  body.forEach((line, k) => write(line, LEFT + 48, 1707 + font * 0.36 + (k - (body.length - 1) / 2) * 62, font, 500, C.white));
  write(`※ ${d.note}`, LEFT, 1876, 36, 500, C.gray, { max: WIDE });
  return { cv, cut };
}
