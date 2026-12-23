// ── 카드를 그리는 도구: 글꼴 읽기, 도형 채우기, 사진 넣기 ──
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// 글꼴 파일(TTF)에서 글자 모양을 읽는다
function openFont(base64) {
  const b = Buffer.from(base64, 'base64');
  const u16 = (o) => b.readUInt16BE(o), i16 = (o) => b.readInt16BE(o), u32 = (o) => b.readUInt32BE(o);
  const at = {};
  for (let i = 0; i < u16(4); i++) at[b.toString('latin1', 12 + i * 16, 16 + i * 16)] = u32(12 + i * 16 + 8);
  if (!at.glyf || !at.cmap) throw new Error('읽을 수 없는 글꼴 형식');
  const unit = u16(at.head + 18), long = i16(at.head + 50), wide = u16(at.hhea + 34);
  const map = {};
  for (let i = 0; i < u16(at.cmap + 2); i++) {
    const s = at.cmap + u32(at.cmap + 4 + i * 8 + 4);
    if (u16(s) === 12) {
      for (let g = 0; g < u32(s + 12); g++) for (let o = s + 16 + g * 12, c = u32(o); c <= u32(o + 4); c++) map[c] = u32(o + 8) + c - u32(o);
    } else if (u16(s) === 4) {
      const n = u16(s + 6), ends = s + 14, starts = ends + n + 2;
      for (let k = 0; k < n; k += 2) {
        const shift = starts + 2 * n + k;
        for (let c = u16(starts + k); c <= u16(ends + k) && c < 65535; c++) {
          const far = u16(shift);
          const g = far ? u16(shift + far + 2 * (c - u16(starts + k))) : c;
          if (g) map[c] = (g + u16(starts + n + k)) & 65535;
        }
      }
    }
  }
  const spot = (g) => at.glyf + (long ? u32(at.loca + g * 4) : u16(at.loca + g * 2) * 2);
  function shape(g) { // 점들의 닫힌 고리 여러 개
    let o = spot(g);
    if (o === spot(g + 1)) return [];
    const count = i16(o); o += 10;
    if (count < 0) { // 다른 글자를 모아 만든 글자
      const out = [];
      for (let flag = 32; flag & 32;) {
        flag = u16(o); const part = u16(o + 2); o += 4;
        const [dx, dy] = flag & 1 ? [i16(o), i16(o + 2)] : [b.readInt8(o), b.readInt8(o + 1)]; o += flag & 1 ? 4 : 2;
        let m = [1, 0, 0, 1]; const f = () => { o += 2; return i16(o - 2) / 16384; };
        if (flag & 8) { const s = f(); m = [s, 0, 0, s]; } else if (flag & 64) m = [f(), 0, 0, f()]; else if (flag & 128) m = [f(), f(), f(), f()];
        for (const ring of shape(part)) out.push(ring.map((p) => ({ x: p.x * m[0] + p.y * m[2] + dx, y: p.x * m[1] + p.y * m[3] + dy, on: p.on })));
      }
      return out;
    }
    const ends = []; for (let i = 0; i < count; i++, o += 2) ends.push(u16(o));
    o += 2 + u16(o);
    const total = ends[count - 1] + 1, flags = [];
    while (flags.length < total) { const f = b[o++]; flags.push(f); if (f & 8) for (let r = b[o++]; r > 0; r--) flags.push(f); }
    const axis = (short, same) => { let v = 0; return flags.map((f) => { if (f & short) v += f & same ? b[o++] : -b[o++]; else if (!(f & same)) { v += i16(o); o += 2; } return v; }); };
    const xs = axis(2, 16), ys = axis(4, 32);
    return ends.map((e, i) => { const out = []; for (let k = i ? ends[i - 1] + 1 : 0; k <= e; k++) out.push({ x: xs[k], y: ys[k], on: flags[k] & 1 }); return out; });
  }
  const cache = {};
  return {
    has: (c) => c.codePointAt(0) in map,
    width: (c) => u16(at.hmtx + 4 * Math.min(map[c.codePointAt(0)] || 0, wide - 1)) / unit,
    // 곡선을 짧은 직선으로 바꾼 모양 (크기 1 기준, 위가 +)
    rings: (c) => cache[c] || (cache[c] = shape(map[c.codePointAt(0)] || 0).map((ring) => {
      const pts = [];
      ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; pts.push(p); if (!p.on && !q.on) pts.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, on: 1 }); });
      while (pts.length && !pts[0].on) pts.push(pts.shift());
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (p.on) { out.push([p.x / unit, p.y / unit]); continue; }
        const a = pts[i - 1], z = pts[(i + 1) % pts.length];
        for (let t = 0.125; t < 1; t += 0.125) { const s = 1 - t; out.push([(s * s * a.x + 2 * s * t * p.x + t * t * z.x) / unit, (s * s * a.y + 2 * s * t * p.y + t * t * z.y) / unit]); }
      }
      return out;
    })),
  };
}

// 칠할 때마다 새 메모리를 잡지 않도록 돌려 쓰는 연습장
let scratch = new Float32Array(0);
const blank = (n) => { if (scratch.length < n) scratch = new Float32Array(n); return scratch.fill(0, 0, n); };

// 정사각형 도화지. paint 는 색 하나([r,g,b,투명도]) 또는 (x, y) → 색 함수
function canvas(size, back) {
  const data = Buffer.alloc(size * size * 4, Uint8Array.from([...rgb(back), 255]));
  function dot(x, y, cover, c) {
    const o = (y * size + x) * 4, a = cover * (c[3] === undefined ? 1 : c[3]);
    for (let k = 0; k < 3; k++) data[o + k] = Math.round(data[o + k] + (c[k] - data[o + k]) * a);
  }
  // 닫힌 고리들을 매끄러운 가장자리로 채운다. 같은 방향으로 겹친 곳은 한 번만, 반대 방향은 구멍이 된다
  function fill(rings, paint) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of rings) for (const [x, y] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (!(x1 > x0)) return;
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const w = Math.ceil(x1) - x0 + 2, h = Math.ceil(y1) - y0 + 1, sum = blank(w * h);
    for (const r of rings) r.forEach((p, i) => {
      const q = r[(i + 1) % r.length];
      if (p[1] === q[1]) return;
      const dir = p[1] < q[1] ? 1 : -1, [a, z] = dir > 0 ? [p, q] : [q, p], slope = (z[0] - a[0]) / (z[1] - a[1]);
      const top = a[1] - y0, end = z[1] - y0;
      let x = a[0] - x0;
      for (let y = Math.floor(top); y < end; y++) {
        const dy = Math.min(y + 1, end) - Math.max(y, top), next = x + slope * dy, d = dy * dir, o = y * w;
        const l = Math.max(0, Math.min(x, next)), m = Math.max(x, next), li = Math.floor(l), mi = Math.ceil(m);
        if (mi <= li + 1) { const f = (l + m) / 2 - li; sum[o + li] += d * (1 - f); sum[o + li + 1] += d * f; } else {
          const s = 1 / (m - l), lf = l - li, first = 0.5 * s * (1 - lf) * (1 - lf), mf = m - mi + 1, last = 0.5 * s * mf * mf;
          sum[o + li] += d * first;
          if (mi === li + 2) sum[o + li + 1] += d * (1 - first - last); else {
            const second = s * (1.5 - lf);
            sum[o + li + 1] += d * (second - first);
            for (let k = li + 2; k < mi - 1; k++) sum[o + k] += d * s;
            sum[o + mi - 1] += d * (1 - second - (mi - li - 3) * s - last);
          }
          sum[o + mi] += d * last;
        }
        x = next;
      }
    });
    const each = typeof paint === 'function';
    for (let y = 0; y < h; y++) for (let x = 0, acc = 0; x < w; x++) {
      acc += sum[y * w + x];
      const cover = Math.min(1, Math.abs(acc)), px = x + x0, py = y + y0;
      if (cover > 0.004 && px >= 0 && py >= 0 && px < size && py < size) dot(px, py, cover, each ? paint(px, py) : paint);
    }
  }
  return { data, width: size, height: size, step: 4, row: (y) => data.subarray(y * size * 4, (y + 1) * size * 4), fill };
}

const rect = (x, y, w, h, r = 0) => { // 모서리가 둥근 상자
  if (!r) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const out = [];
  [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].forEach(([cx, cy, from]) => {
    for (let k = 0; k <= 12; k++) { const t = ((from + k * 7.5) * Math.PI) / 180; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  });
  return out;
};
const circle = (x, y, r) => Array.from({ length: 40 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 20), y + r * Math.sin((k * Math.PI) / 20)]);
const stroke = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = (w / 2) / Math.hypot(dx, dy); return [[a[0] - dy * n, a[1] + dx * n], [a[0] + dy * n, a[1] - dx * n], [b[0] + dy * n, b[1] - dx * n], [b[0] - dy * n, b[1] + dx * n]]; };
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * Math.max(0, Math.min(1, t)));

// 사진의 일부를 원하는 크기로 줄이거나 늘린다. 그림을 통째로 펼치지 않고 한 줄씩(row) 읽어 메모리를 아낀다
function resize(img, sx, sy, sw, sh, w, h) {
  const plan = (from, span, n, max) => Array.from({ length: n }, (_, i) => {
    const scale = span / n, reach = Math.max(1, scale), c = from + (i + 0.5) * scale - 0.5, at = [], part = [];
    let total = 0;
    for (let k = Math.ceil(c - reach); k <= c + reach; k++) { const v = 1 - Math.abs(k - c) / reach; if (v > 0) { at.push(Math.max(0, Math.min(max - 1, k))); part.push(v); total += v; } }
    return [at, part.map((v) => v / total)];
  });
  const cols = plan(sx, sw, w, img.width), rows = plan(sy, sh, h, img.height), data = Buffer.alloc(w * h * 4, 255), step = img.step;
  const kept = new Map(), spare = []; // 가로로 줄여 둔 줄. 다음 줄에서 다시 쓸 것만 남긴다
  const line = (y) => {
    if (kept.has(y)) return kept.get(y);
    const from = img.row(y), out = spare.pop() || new Float32Array(w * 3);
    for (let x = 0; x < w; x++) {
      const [at, part] = cols[x]; let a = 0, b = 0, c = 0;
      for (let k = 0; k < at.length; k++) { const o = at[k] * step, v = part[k]; a += from[o] * v; b += from[o + 1] * v; c += from[o + 2] * v; }
      out[x * 3] = a; out[x * 3 + 1] = b; out[x * 3 + 2] = c;
    }
    kept.set(y, out);
    return out;
  };
  const sum = new Float32Array(w * 3);
  for (let y = 0; y < h; y++) {
    const [at, part] = rows[y];
    for (const [k, buf] of kept) if (k < at[0]) { kept.delete(k); spare.push(buf); }
    sum.fill(0);
    for (let k = 0; k < at.length; k++) { const from = line(at[k]), v = part[k]; for (let x = 0; x < sum.length; x++) sum[x] += from[x] * v; }
    for (let x = 0, o = y * w * 4; x < sum.length; x += 3, o += 4) { data[o] = Math.round(sum[x]); data[o + 1] = Math.round(sum[x + 1]); data[o + 2] = Math.round(sum[x + 2]); }
  }
  return { width: w, height: h, data };
}

// PNG 로 온 그림도 읽는다 (이미지 모델은 보통 JPEG 로 준다)
function readPng(b) {
  let width, height, type; const parts = [];
  for (let o = 8; o < b.length;) {
    const n = b.readUInt32BE(o), name = b.toString('latin1', o + 4, o + 8);
    if (name === 'IHDR') { width = b.readUInt32BE(o + 8); height = b.readUInt32BE(o + 12); type = b[o + 17]; if (b[o + 16] !== 8 || ![2, 6].includes(type) || b[o + 20]) throw new Error('읽을 수 없는 PNG 형식'); }
    if (name === 'IDAT') parts.push(b.subarray(o + 8, o + 8 + n));
    o += n + 12;
  }
  const step = type === 6 ? 4 : 3, line = width * step, raw = inflate(Buffer.concat(parts), (line + 1) * height), row = (y) => raw.subarray(y * (line + 1) + 1, (y + 1) * (line + 1));
  for (let y = 0; y < height; y++) { // 앞 점, 윗 점과의 차이로 적힌 값을 제자리에서 되돌린다
    const f = raw[y * (line + 1)], now = row(y), prev = y ? row(y - 1) : new Uint8Array(line);
    for (let x = 0; x < line; x++) {
      const a = x >= step ? now[x - step] : 0, up = prev[x], c = x >= step ? prev[x - step] : 0;
      if (f === 1) now[x] += a; else if (f === 2) now[x] += up; else if (f === 3) now[x] += (a + up) >> 1; else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); now[x] += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
    }
  }
  return { width, height, step, row };
}
function inflate(b, size) {
  const out = new Uint8Array(size); let o = 2, bit = 0, n = 0;
  const bits = (k) => { let v = 0; for (let i = 0; i < k; i++) { v |= ((b[o] >> bit) & 1) << i; if (++bit === 8) { bit = 0; o++; } } return v; };
  const table = (lens) => { const count = new Uint16Array(16), first = new Uint16Array(16), list = []; lens.forEach((l) => count[l]++); count[0] = 0; for (let i = 1; i < 16; i++) first[i] = first[i - 1] + count[i - 1]; lens.forEach((l, s) => { if (l) list[first[l]++] = s; }); return { count, list }; };
  const next = ({ count, list }) => { let code = 0, first = 0, at = 0; for (let l = 1; l < 16; l++) { code |= (b[o] >> bit) & 1; if (++bit === 8) { bit = 0; o++; } const c = count[l]; if (code - c < first) return list[at + code - first]; at += c; first = (first + c) << 1; code <<= 1; } throw new Error('깨진 PNG'); };
  const LEN = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DIST = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  for (let last = 0; !last;) {
    last = bits(1); const kind = bits(2);
    if (kind === 0) { if (bit) { bit = 0; o++; } const len = b[o] | (b[o + 1] << 8); o += 4; out.set(b.subarray(o, o + len), n); o += len; n += len; continue; }
    let lit, dist;
    if (kind === 1) { lit = table(Array.from({ length: 288 }, (_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8))); dist = table(Array(30).fill(5)); } else {
      const a = bits(5) + 257, d = bits(5) + 1, c = bits(4) + 4, order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], first = Array(19).fill(0), lens = [];
      for (let i = 0; i < c; i++) first[order[i]] = bits(3);
      const t = table(first);
      while (lens.length < a + d) { const s = next(t); if (s < 16) lens.push(s); else { const v = s === 16 ? lens[lens.length - 1] : 0; for (let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); r > 0; r--) lens.push(v); } }
      lit = table(lens.slice(0, a)); dist = table(lens.slice(a));
    }
    for (let s = next(lit); s !== 256; s = next(lit)) {
      if (s < 256) { out[n++] = s; continue; }
      let len = LEN[s - 257] + bits(LX[s - 257]); const d = next(dist), back = DIST[d] + bits(DX[d]);
      for (; len > 0; len--, n++) out[n] = out[n - back];
    }
  }
  return out;
}
