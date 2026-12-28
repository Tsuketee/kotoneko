// เครื่องวาดฉากผืนเดียว (เจ้าของเลือก 2026-12-27 · docs/PET_PIXEL.md ท้ายไฟล์): วาดสีพื้นเป็นชั้น (Lay) → ประกอบพร้อมเงาทอดและขอบรับแสง (Comp) → คิดแสงทีละพิกเซล (Light) → ภาพ (bake)
// พิกัดเดียวกับฉากเดิม 160×90 (เส้นพื้น y 85) แต่ผืนกว้างกว่า: x −112…271 · y −56…163 · ทุกกรอบ (iPhone · iPad แนวตั้ง · แนวนอน) ตัดจากผืนนี้ จึงมีของชุดเดียวกันและไม่มีรอยต่อ
// แต่ละฉากอยู่ js/world-<ที่>.js ลงทะเบียนที่ PixelWorld.scenes[ที่] = { get(A, to) ภาพที่สร้างแล้วของ A (to = made เอาเดี๋ยวนี้ · ahead เตรียมไว้ก่อน), back(c, A), items(A), fg(A), front(c, A), blocks(), ev(A) สิ่งที่ทำให้ภาพต่างจากปกติ, glow(A) แสงที่ตกบนตัวสัตว์ } · js/pixelcat.js (paintWorld) เป็นคนเรียก
// คิดเฉพาะกรอบที่จอเห็น (setView) เผื่อขอบ PAD ช่องให้เงาและการเกลี่ยสี ภาพในกรอบจึงเท่ากับวาดเต็มผืนทุกพิกเซล · test e2e.js "ฉากผืนเดียว"
const PixelWorld = (() => {
const X0 = -112, Y0 = -56, W = 384, H = 220, N = W * H, X1 = X0 + W, Y1 = Y0 + H, PAD = 8;
const V = { x0: 0, y0: 0, x1: W, y1: H }; // กรอบที่กำลังวาด เป็นดัชนีในผืน (x1 y1 ไม่รวม)
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t), ss = (a, b, v) => sm(clamp((v - a) / (b - a)));
// ช่วงแถว/คอลัมน์ของผืน (พิกัดฉาก) ที่อยู่ในกรอบ
const rowA = y => Math.max(V.y0, Math.floor(y) - Y0), rowB = y => Math.min(V.y1 - 1, Math.ceil(y) - Y0), colA = x => Math.max(V.x0, Math.floor(x) - X0), colB = x => Math.min(V.x1 - 1, Math.ceil(x) - X0);
// ---------- สีและสัญญาณรบกวน ----------
// ตารางจุดสลับ (Bayer 4×4) ไว้ไล่เฉดแบบพิกเซล
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), bay = (x, y) => B4[((y & 3) << 2) | (x & 3)];
const hx = s => typeof s === 'number' ? s : parseInt(s.slice(1), 16), b8 = v => v <= 0 ? 0 : v >= 255 ? 255 : v + .5 | 0;
const pack = (r, g, b) => b8(r) << 16 | b8(g) << 8 | b8(b);
const mix = (a, b, t) => { a = hx(a); b = hx(b); return pack(lerp(a >> 16, b >> 16, t), lerp(a >> 8 & 255, b >> 8 & 255, t), lerp(a & 255, b & 255, t)); };
const mul = (a, f) => { a = hx(a); return pack((a >> 16) * f, (a >> 8 & 255) * f, (a & 255) * f); };
const css = c => '#' + (c & 0xffffff).toString(16).padStart(6, '0'), ramp = (...c) => c.map(hx);
// ตัดค่าเป็นขั้น เรียบเกือบทั้งขั้น มีจุดสลับแคบๆ ตรงรอยต่อขั้น
const quant = (v, q, x, y, ed = .34) => { const t = v * q, k = Math.floor(t), f = t - k; return (k + (f > 1 - ed && bay(x, y) < (f - 1 + ed) / ed ? 1 : 0)) / q; };
// เลือกเฉดจากชุดสี (มืด → สว่าง) ตามค่า v 0–1 · d = ความกว้างของจุดสลับตรงรอยต่อเฉด
const tone = (R, v, x, y, d = .7) => R[clamp(Math.floor(v * R.length + (bay(x, y) - .5) * d), 0, R.length - 1)];
// ตัวสุ่มกำหนดเมล็ด + สัญญาณรบกวนนุ่ม (ภาพเหมือนเดิมทุกครั้ง)
const rng = s => { const g = seedRng((Math.abs(Math.floor(s)) * 7919 + 104729) % 2147483646 + 1); g(); g(); return g; };
const hash = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 101, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vn = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j); return lerp(lerp(hash(i, j, s), hash(i + 1, j, s), u), lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v); };
const fbm = (x, y, s = 0, o = 3) => { let a = 0, f = .5, t = 0; for (let i = 0; i < o; i++) { a += vn(x, y, s + i * 17) * f; t += f; x = x * 2 + 7.3; y = y * 2 + 3.1; f *= .5; } return a / t; };
// ทิศแสงหลักของภาพ (ชี้ไปหาแสง · y ลบ = ขึ้นบน) ตั้งใหม่ทุกครั้งที่วาดฉาก
const env = { sun: [-.55, -.7, .45], td: 'day', se: 'spring' };
const vol = (nx, ny, nz) => clamp(.5 + .5 * (nx * env.sun[0] + ny * env.sun[1] + nz * env.sun[2]));
// เส้นโค้งผ่านทุกจุด (Catmull–Rom)
const curve = (P, step = .35) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
  for (let j = 0; j < n; j++) { const t = j / n, q = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([q(0), q(1)]); } } o.push(P[P.length - 1].slice(0, 2)); return o; };

// ---------- ชั้นภาพ: สีพื้นต่อพิกเซล (−1 = โปร่ง) กับค่าเรืองเอง e 0–255 ----------
// ฟังก์ชันสีที่ส่งเข้ามาถูกเรียกเฉพาะพิกเซลในกรอบ จึงต้องขึ้นกับตำแหน่งล้วน (hash vn fbm) ห้ามใช้ตัวสุ่มที่เลื่อนไปเรื่อยๆ (rng) ข้างใน
// หน่วยความจำของชั้นใช้ซ้ำ: Comp.put วาดลงแล้วคืนเข้ากอง FREE (ใช้ชั้นนั้นต่อหลัง put ต้องส่ง keep: 1 ไม่งั้นได้ error ทันที)
const FREE = [];
class Lay {
  constructor() { const q = FREE.pop(); this.a = q ? q.a : new Int32Array(N).fill(-1); this.e = q ? q.e : new Uint8Array(N); this.x0 = W; this.x1 = -1; this.y0 = H; this.y1 = -1; }
  free() { for (let y = this.y0; y <= this.y1; y++) this.a.fill(-1, y * W + this.x0, y * W + this.x1 + 1); FREE.push({ a: this.a, e: this.e }); this.a = this.e = null; }
  i(x, y) { x = Math.floor(x) - X0; y = Math.floor(y) - Y0; return x < V.x0 || y < V.y0 || x >= V.x1 || y >= V.y1 ? -1 : y * W + x; }
  p(x, y, c, e = 0) { x = Math.floor(x) - X0; y = Math.floor(y) - Y0; if (x < V.x0 || y < V.y0 || x >= V.x1 || y >= V.y1) return; const i = y * W + x; this.a[i] = c; this.e[i] = e; if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; }
  g(x, y) { const i = this.i(x, y); return i < 0 ? -1 : this.a[i]; }
  // c = สี หรือฟังก์ชัน (x, y, u, v) → สี (−1 = เว้น)
  r(x, y, w, h, c, e = 0) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const f = typeof c === 'function', ja = Math.max(0, V.y0 + Y0 - y), jb = Math.min(h, V.y1 + Y0 - y), ia = Math.max(0, V.x0 + X0 - x), ib = Math.min(w, V.x1 + X0 - x); for (let j = ja; j < jb; j++) for (let i = ia; i < ib; i++) { const q = f ? c(x + i, y + j, w > 1 ? i / (w - 1) : 0, h > 1 ? j / (h - 1) : 0) : c; if (q >= 0) this.p(x + i, y + j, q, e); } return this; }
  ell(cx, cy, rx, ry, c, e = 0) { const f = typeof c === 'function', xa = Math.max(Math.floor(cx - rx), V.x0 + X0), ya = Math.max(Math.floor(cy - ry), V.y0 + Y0), xb = Math.min(cx + rx, V.x1 + X0 - 1), yb = Math.min(cy + ry, V.y1 + Y0 - 1); for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (u * u + v * v > 1) continue; const q = f ? c(x, y, u, v) : c; if (q >= 0) this.p(x, y, q, e); } return this; }
  poly(P, c, e = 0) { const f = typeof c === 'function', ys = P.map(p => p[1]); for (let y = Math.max(V.y0 + Y0, Math.floor(Math.min(...ys))); y <= Math.min(V.y1 + Y0 - 1, Math.ceil(Math.max(...ys))); y++) { const yy = y + .5, xs = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(V.x0 + X0, Math.round(xs[i])); x < Math.min(V.x1 + X0, Math.round(xs[i + 1])); x++) { const q = f ? c(x, y) : c; if (q >= 0) this.p(x, y, q, e); } } return this; }
  ln(x0, y0, x1, y1, c, w = 1, e = 0) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2) || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) this.p(x + a, y + b, typeof c === 'function' ? c(i / n) : c, e); } return this; }
  path(P, c, w = 1, e = 0) { for (let i = 0; i < P.length - 1; i++) this.ln(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], c, w, e); return this; }
  // ภาพวาดมือเป็นตัวอักษร: แถวละสตริง m = { ตัวอักษร: สี } · e = ค่าเรืองเดียวหรือ { ตัวอักษร: ค่า }
  img(x, y, rows, m, e = 0, flip = 0) { rows.forEach((r, j) => { const n = r.length; for (let i = 0; i < n; i++) { const q = r[flip ? n - 1 - i : i], c = m[q]; if (c != null && c >= 0) this.p(x + i, y + j, c, typeof e === 'object' ? e[q] || 0 : e); } }); return this; }
  // แก้สีทุกพิกเซลที่วาดแล้ว (f คืน null = คงเดิม)
  each(f) { for (let y = this.y0; y <= this.y1; y++) for (let x = this.x0; x <= this.x1; x++) { const i = y * W + x; if (this.a[i] >= 0) { const q = f(x + X0, y + Y0, this.a[i], i); if (q != null) this.a[i] = q; } } return this; }
  // วาดเฉพาะบนพิกเซลที่มีอยู่แล้ว
  on(x, y, c, e) { const i = this.i(x, y); if (i >= 0 && this.a[i] >= 0) { this.a[i] = c; if (e != null) this.e[i] = e; } }
  // ให้ทั้งชั้นเรืองเองเท่ากัน (ของพื้นหน้าที่รับแสงไฟร้านนิดหนึ่งตอนกลางคืน)
  warm(e) { if (e) for (let y = this.y0; y <= this.y1; y++) for (let x = this.x0; x <= this.x1; x++) { const i = y * W + x; if (this.a[i] >= 0) this.e[i] = e; } return this; }
  // ทรงกลม/วงรีมีแสง
  ball(cx, cy, rx, ry, R, o = {}) { const d = o.d ?? .7; return this.ell(cx, cy, rx, ry, (x, y, u, v) => tone(R, vol(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) * (o.k ?? 1) + (o.b ?? 0), x, y, d), o.e || 0); }
  // แท่งตั้ง (เสา ไม้ไผ่ ถัง) มีแสงข้าง
  cyl(x, y, w, h, R, o = {}) { return this.r(x, y, w, h, (px, py, u) => { const n = w > 1 ? u * 2 - 1 : 0; return tone(R, vol(n * .95, 0, Math.sqrt(1 - n * n * .9)) + (o.b ?? 0) + (o.f ? o.f(px, py, u) : 0), px, py, o.d ?? .4); }, o.e || 0); }
  // ท่อโค้งเรียว (ลำต้น กิ่ง ราว): P จุดคุม · w0 → w1 กว้างโคน/ปลาย · R ชุดสี · tex ลายตามยาว
  tube(P, w0, w1, R, o = {}) { const xs = P.map(p => p[0]), ys = P.map(p => p[1]), m0 = Math.max(w0, w1) + 6; if (Math.max(...xs) + m0 < V.x0 + X0 || Math.min(...xs) - m0 > V.x1 + X0 || Math.max(...ys) + m0 < V.y0 + Y0 || Math.min(...ys) - m0 > V.y1 + Y0) return this;
    const C = curve(P, .3), n = C.length, D = new Map(), g = o.seed || 1; let len = 0; const Ls = C.map((p, i) => i ? len += Math.hypot(p[0] - C[i - 1][0], p[1] - C[i - 1][1]) : 0);
    C.forEach(([x, y], i) => { const t = n > 1 ? i / (n - 1) : 0, r = Math.max(.55, lerp(w0, w1, o.pow ? t ** o.pow : t) / 2), a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / m, ny = (b[0] - a[0]) / m;
      for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) { const dx = xx + .5 - x, dy = yy + .5 - y, q = Math.hypot(dx, dy) / r; if (q > 1.001 && !(r < .8 && xx === Math.floor(x) && yy === Math.floor(y))) continue; const key = (yy + 4096) * 8192 + xx + 4096, old = D.get(key); if (!old || q < old[0]) D.set(key, [q, (dx * nx + dy * ny) / r, nx, ny, Ls[i], r]); } });
    for (const [key, [, d, nx, ny, s, r]] of D) { const x = key % 8192 - 4096, y = Math.floor(key / 8192) - 4096, z = Math.sqrt(Math.max(0, 1 - d * d)); let v = vol(nx * d, ny * d, z); if (r > .9 && o.tex) v += (vn(s * (o.along ?? .35), d * 2.2 + 9, g) - .5) * o.tex; this.p(x, y, tone(R, v + (o.b ?? 0), x, y, .5)); } return this; }
  // พุ่มใบ: B = [[x, y, rx, ry, ความสว่างเพิ่ม], …] เรียงหลัง → หน้า · R ชุดสีมืด → สว่าง · o.st รูปแต้มใบ · o.den ความหนาแน่น · o.jit สุ่มเฉด
  leaves(B, R, o = {}) { const g = rng(o.seed || 1), ST = STAMP[o.st || 'round'], top = R.length - 1, m = 6;
    for (const [cx, cy, rx, ry, b = 0] of B) { const n = Math.max(4, Math.round(rx * ry * (o.den ?? 1.15))), out = cx + rx + m < V.x0 + X0 || cx - rx - m > V.x1 + X0 || cy + ry + m < V.y0 + Y0 || cy - ry - m > V.y1 + Y0;
      if (out) { for (let i = 0; i < n * 4; i++) g(); continue; } // อยู่นอกกรอบ: เดินตัวสุ่มให้พุ่มถัดไปได้ใบเดิม
      if (o.core !== 0) this.ell(cx, cy, rx * .86, ry * .84, (x, y, u, v) => u * u + v * v > .5 && hash(x, y, 5) < .35 ? -1 : R[clamp((v < -.1 ? 1 : 0) + (b > .12 ? 1 : 0), 0, top)]);
      const S = []; for (let i = 0; i < n; i++) { const a = g() * 6.2832, q = Math.sqrt(g()) * (o.edge ?? 1.03), u = Math.cos(a) * q, v = Math.sin(a) * q, z = Math.sqrt(Math.max(0, 1 - Math.min(1, q * q))); S.push([cx + u * rx, cy + v * ry, vol(u * .95, v * .95, z) * 1.12 - .1 + b + (g() - .5) * (o.jit ?? .12), g()]); }
      S.sort((p, q) => p[2] - q[2]);
      for (const [x, y, v, k] of S) { const c = R[clamp(Math.floor(v * R.length), 0, top)], s = ST[Math.floor(k * ST.length)]; for (const [dx, dy, lift] of s) this.p(x + dx, y + dy, lift ? R[clamp(Math.floor(v * R.length) + lift, 0, top)] : c); } } return this; }
  // หินเหลี่ยม: ระนาบตัดหลายหน้า แต่ละหน้ารับแสงต่างกัน · moss = ชุดสีตะไคร่บนหน้าที่หงายขึ้น
  rock(cx, cy, rx, ry, R, seed, o = {}) { const g = rng(seed), F = [[0, -.55, .95]], n = o.n || 8; for (let i = 0; i < n; i++) { const a = (i + g() * .8) / n * 6.2832; F.push([Math.cos(a) * (.8 + g() * .4), Math.sin(a) * (.8 + g() * .4), .82 + g() * .16]); }
    for (let y = Math.max(Math.floor(cy - ry), V.y0 + Y0); y <= Math.min(cy + ry, V.y1 + Y0 - 1); y++) for (let x = Math.max(Math.floor(cx - rx), V.x0 + X0); x <= Math.min(cx + rx, V.x1 + X0 - 1); x++) { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry; if (v > .72) continue; let h = 1e9, k = 0; F.forEach(([a, b, d], i) => { const q = d - a * u - b * v; if (q < h) { h = q; k = i; } }); if (h < 0) continue; const [a, b] = F[k], m = Math.hypot(a, b, .8); let v0 = vol(a / m, b / m, .8 / m) + (vn(x * .8, y * .8, seed) - .5) * .12 + (v > .45 ? -.1 : 0);
      if (o.moss && b / m < .12 && v < .1 && vn(x * .35, y * .5, seed + 3) > .42 + v * .3) { this.p(x, y, tone(o.moss, v0 + .05, x, y, .9)); continue; } if (hash(x, y, seed) < .05) v0 -= .14; this.p(x, y, tone(R, v0, x, y, .35)); } return this; }
  // เก็บจุดโดด: พิกเซลที่มีเพื่อนสีเดียวกันรอบตัวน้อยกว่า k ใช้สีที่พบมากสุดรอบๆ แทน (ได้กลุ่มสีสะอาดแบบวาดมือ)
  clean(n = 1, k = 1) { const A = this.a, C = [0, 0, 0, 0, 0, 0, 0, 0], M = [0, 0, 0, 0, 0, 0, 0, 0]; for (let q = 0; q < n; q++) { const S = A.slice(); for (let y = this.y0; y <= this.y1; y++) for (let x = this.x0; x <= this.x1; x++) { const i = y * W + x, c = S[i]; if (c < 0) continue; let same = 0, m = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const d = S[Y * W + X]; if (d === c) { same++; continue; } if (d < 0) continue; let j = 0; while (j < m && C[j] !== d) j++; if (j === m) { C[m] = d; M[m++] = 0; } M[j] += a && b ? 1 : 1.5; }
    if (same < k && m) { let bst = c, v = 0; for (let j = 0; j < m; j++) if (M[j] > v) { v = M[j]; bst = C[j]; } A[i] = bst; } } } return this; }
  // เส้นขอบรอบทรง: สีของพิกเซลข้างในที่เข้มลง (f) · fn(c) กำหนดสีเองได้
  outline(f = .5, fn) { const S = this.a, { x0, x1, y0, y1 } = this, O = [], ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && S[y * W + x] >= 0; for (let y = Math.max(0, y0 - 1); y <= Math.min(H - 1, y1 + 1); y++) for (let x = Math.max(0, x0 - 1); x <= Math.min(W - 1, x1 + 1); x++) { if (S[y * W + x] >= 0) continue; const c = ok(x, y + 1) ? S[(y + 1) * W + x] : ok(x + 1, y) ? S[y * W + x + 1] : ok(x - 1, y) ? S[y * W + x - 1] : ok(x, y - 1) ? S[(y - 1) * W + x] : -1; if (c >= 0) O.push([x + X0, y + Y0, fn ? fn(c) : mul(c, f)]); } O.forEach(([x, y, c]) => this.p(x, y, c)); return this; }
}
// แต้มใบต่อชนิดต้นไม้: [dx, dy, ยกเฉด]
const STAMP = {
  round: [[[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, -1]], [[0, 0], [0, 1], [1, 1]]],
  sakura: [[[0, 0], [1, 0], [0, 1], [1, 1], [0, -1], [1, -1]], [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]]],
  maple: [[[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1], [1, -1]], [[0, 0], [-1, 0], [0, 1], [-1, 1], [1, 0]], [[0, 0], [1, 0], [1, 1], [0, 1]]],
  pine: [[[0, 0], [0, -1], [1, -1, 1]], [[0, 0], [-1, -1], [1, -1]], [[0, 0], [1, 0], [2, -1, 1]], [[0, 0], [0, -1, 1]]],
  small: [[[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0]], [[0, 0], [1, 0], [0, 1]]],
  ginkgo: [[[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [0, -1, 1], [1, -1, 1]]] };

// ---------- ประกอบชั้นภาพจากหลังไปหน้า ----------
// c สีพื้น · e เรืองเอง · o เงาทอด (1 = ไม่มีเงา) · q ขอบรับแสง · f หมอก · x แดดตรงถึงแค่ไหน · t ป้ายของชั้น
class Comp {
  constructor() { this.c = new Int32Array(N); this.e = new Uint8Array(N); this.o = new Float32Array(N); this.q = new Float32Array(N); this.f = new Float32Array(N); this.x = new Float32Array(N); this.t = new Uint8Array(N); this.reset(); }
  reset() { this.c.fill(-1); this.o.fill(1); this.f.fill(0); this.x.fill(1); this.t.fill(0); this.tag = 0; return this; }
  // sh = [dx, dy, ฟุ้ง, เข้ม] เงาทอดลงของข้างหลัง · rim = ขอบด้านแสง · edge = ขอบด้านเงาเข้มลง · fog = หมอกบนชั้นนี้ · ex = แดดตรงถึงชั้นนี้แค่ไหน (0–1) · keep = ยังใช้ชั้น L ต่อ
  put(L, o = {}) { this.lay(L, o); if (!o.keep) L.free(); return this; }
  lay(L, o) { const A = L.a, { x0, x1, y0, y1 } = L; if (x1 < 0) return;
    if (o.sh) { const [dx, dy, bl, al] = o.sh, rad = Math.ceil(bl), ax = Math.max(V.x0, x0 + dx - rad), bx = Math.min(V.x1 - 1, x1 + dx + rad), ay = Math.max(V.y0, y0 + dy - rad), by = Math.min(V.y1 - 1, y1 + dy + rad), K = []; for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad + .5) K.push([i - dx, j - dy]);
      for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { const at = y * W + x; if (A[at] >= 0 || this.c[at] < 0) continue; let s = 0; for (const [i, j] of K) { const X = x + i, Y = y + j; if (X >= x0 && Y >= y0 && X <= x1 && Y <= y1 && A[Y * W + X] >= 0) s++; } if (s) this.o[at] *= 1 - al * s / K.length; } }
    const sx = -Math.round(env.sun[0] * 1.2), sy = -Math.round(env.sun[1] * 1.2), none = (X, Y) => X < 0 || Y < 0 || X >= W || Y >= H || A[Y * W + X] < 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (A[i] < 0) continue; this.c[i] = A[i]; this.e[i] = L.e[i]; this.o[i] = 1; this.f[i] = o.fog || 0; this.x[i] = o.ex ?? 1; this.t[i] = o.tag || this.tag; this.q[i] = o.rim && none(x - sx, y - sy) ? o.rim : o.edge && none(x + sx, y + (sy || 1)) ? -o.edge : 0; } }
  is(x, y, t) { return this.t[(Math.floor(y) - Y0) * W + Math.floor(x) - X0] === t; }
  // ทุกพิกเซลที่วาดแล้วในแถว y0–y1: fn(x, y) → ค่า
  scan(fn, y0, y1, set) { for (let y = rowA(y0); y <= rowB(y1); y++) for (let x = V.x0; x < V.x1; x++) { const i = y * W + x; if (this.c[i] >= 0) set(i, fn(x + X0, y + Y0)); } return this; }
  mist(fn, y0 = Y0, y1 = Y1) { return this.scan(fn, y0, y1, (i, a) => { if (a > 0) this.f[i] = 1 - (1 - this.f[i]) * (1 - clamp(a)); }); } // หมอกทับทุกอย่างที่วาดไปแล้ว
  shade(fn, y0 = Y0, y1 = Y1) { return this.scan(fn, y0, y1, (i, a) => { if (a > 0) this.o[i] *= 1 - clamp(a); }); } // เงาวาดเอง (ใต้ต้นไม้ ใต้โต๊ะ)
  sunny(fn, y0 = Y0, y1 = Y1) { return this.scan(fn, y0, y1, (i, a) => { this.x[i] = clamp(a); }); } // แดดตรงถึงพื้นตรงนี้แค่ไหน (0 = อยู่ในร่ม)
}
// ---------- แสง: รวมแสงรอบตัว แดด และดวงไฟ เป็นค่าคูณสีต่อพิกเซล (1 = สีพื้นเดิม) ----------
class Light {
  constructor() { for (const k of ['r', 'g', 'b', 'ar', 'ag', 'ab']) this[k] = new Float32Array(N); this.gl = []; }
  // แสงรอบตัวไล่จากบน a[0] ลงล่าง a[1] ในช่วงแถว y0–y1 · k(x, y) = ตัวคูณเฉพาะที่ (มุมภาพมืดลง) · wk = ย้อมทั้งภาพ
  amb(a, y0, y1, k = null, wk = [1, 1, 1]) { for (let y = V.y0; y < V.y1; y++) { const t = ss(y0, y1, y + Y0), r = lerp(a[0][0], a[1][0], t) * wk[0], g = lerp(a[0][1], a[1][1], t) * wk[1], b = lerp(a[0][2], a[1][2], t) * wk[2]; for (let x = V.x0; x < V.x1; x++) { const i = y * W + x, m = k ? k(x + X0, y + Y0) : 1; this.ar[i] += r * m; this.ag[i] += g * m; this.ab[i] += b * m; } } return this; }
  add(i, f, r, g, b) { this.r[i] += r * f; this.g[i] += g * f; this.b[i] += b * f; }
  // ดวงไฟ: รัศมี R สี col แรง a · sx sy ยืดวง · dn = แสงลงล่างมากกว่าขึ้น · cap = เพดานความแรง · only(x, y) = เฉพาะที่
  pt(cx, cy, R, col, a = 1, o = {}) { const c = hx(col), cr = (c >> 16) / 255 * a, cg = (c >> 8 & 255) / 255 * a, cb = (c & 255) / 255 * a, sx = o.sx || 1, sy = o.sy || 1; for (let y = rowA(cy - R * sy); y <= rowB(cy + R * sy); y++) for (let x = colA(cx - R * sx); x <= colB(cx + R * sx); x++) { const dx = (x + X0 + .5 - cx) / sx, dy = (y + Y0 + .5 - cy) / sy, d = Math.hypot(dx, dy) / R; if (d >= 1) continue; let f = (1 - d) ** (o.pow ?? 1.7); if (o.dn && dy < 0) f *= 1 - o.dn; if (o.cap) f = Math.min(f, o.cap); if (o.only) f *= o.only(x + X0, y + Y0); this.add(y * W + x, f, cr, cg, cb); } return this; }
  // พื้นที่แสง (ลำแดด แสงหน้าต่างบนพื้น): fn(x, y) → 0–1
  area(fn, col, a = 1, y0 = Y0, y1 = Y1) { const c = hx(col), cr = (c >> 16) / 255 * a, cg = (c >> 8 & 255) / 255 * a, cb = (c & 255) / 255 * a; for (let y = rowA(y0); y <= rowB(y1); y++) for (let x = V.x0; x < V.x1; x++) { const f = fn(x + X0, y + Y0); if (f > 0) this.add(y * W + x, f, cr, cg, cb); } return this; }
  // แสงฟุ้งรอบดวงไฟ (บวกทับหลังคิดแสง)
  glow(cx, cy, R, col, a = .4, o = {}) { this.gl.push([cx, cy, R, hx(col), a, o]); return this; }
}
// รวมภาพ: สีพื้น × แสง × เงา + เรืองเอง → หมอก → แสงฟุ้ง · ระดับแสงดวงไฟเป็นขั้น (o.q ขั้นต่อ 1.0) มีจุดสลับตรงรอยต่อขั้น ให้ยังเป็นพิกเซลอาร์ต
// o.sun o.sa สีและแรงแดด · o.shade สีในเงา · o.rim สีขอบรับแสง · o.fog สีหมอก · คืนภาพ D กับแสงต่อพิกเซล LR LG LB (ไว้ย้อมของที่วาดสด)
function bake(C, L, o = {}) {
  const D = new Uint8ClampedArray(N * 4), LR = new Float32Array(N), LG = new Float32Array(N), LB = new Float32Array(N), Q = o.q ?? 11, DZ = .8, sun = o.sun ? hx(o.sun) : 0, sa = o.sa ?? 0, sr = (sun >> 16) / 255 * sa, sg = (sun >> 8 & 255) / 255 * sa, sb = (sun & 255) / 255 * sa, sc = o.shade || [.74, .76, .92], fc = o.fog != null ? hx(o.fog) : -1, rc = o.rim ? hx(o.rim) : 0xffffff, rr = (rc >> 16) / 255, rg = (rc >> 8 & 255) / 255, rb = (rc & 255) / 255;
  for (let y = V.y0; y < V.y1; y++) for (let x = V.x0; x < V.x1; x++) { const i = y * W + x, c = C.c[i], s = C.o[i], X = C.x[i] * s, k = C.q[i], u = 1 - s;
    let r = L.r[i], g = L.g[i], b = L.b[i]; const m = Math.max(r, g, b); if (m > .004) { const f = quant(m + .5 / Q, Q, x, y, DZ) / m; r *= f; g *= f; b *= f; }
    r = (r + L.ar[i] + sr * X) * (1 - u * (1 - sc[0])); g = (g + L.ag[i] + sg * X) * (1 - u * (1 - sc[1])); b = (b + L.ab[i] + sb * X) * (1 - u * (1 - sc[2]));
    if (k > 0) { r += k * rr; g += k * rg; b += k * rb; } else if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k * .8; }
    LR[i] = r; LG[i] = g; LB[i] = b; if (c < 0) continue;
    const e = C.e[i] / 255; let R = (c >> 16) * lerp(r, 1.04, e), G = (c >> 8 & 255) * lerp(g, 1.04, e), B = (c & 255) * lerp(b, 1.04, e); const ov = Math.max(R, G, B) - 255; if (ov > 0) { R += ov * .35; G += ov * .35; B += ov * .35; }
    if (fc >= 0 && C.f[i] > 0) { const a = Math.floor(C.f[i] * 12 + bay(x, y)) / 12; R = lerp(Math.min(255, R), fc >> 16, a); G = lerp(Math.min(255, G), fc >> 8 & 255, a); B = lerp(Math.min(255, B), fc & 255, a); }
    const j = i * 4; D[j] = R; D[j + 1] = G; D[j + 2] = B; D[j + 3] = 255; }
  addGlow(D, L.gl, 1); return { D, LR, LG, LB }; }
// แสงฟุ้งเป็นวงขั้นๆ มีจุดสลับ · solid = วางบนพิกเซลที่มีภาพเท่านั้น
function addGlow(D, G, solid) { for (const [cx, cy, R, c, a, o] of G) { const sx = o.sx || 1, sy = o.sy || 1, n = (o.n || 6) * 2.2, cr = (c >> 16) / 255, cg = (c >> 8 & 255) / 255, cb = (c & 255) / 255; for (let y = rowA(cy - R * sy); y <= rowB(cy + R * sy); y++) for (let x = colA(cx - R * sx); x <= colB(cx + R * sx); x++) { const d = Math.hypot((x + X0 + .5 - cx) / sx, (y + Y0 + .5 - cy) / sy) / R; if (d >= 1) continue; const f = quant((1 - d) ** (o.pow ?? 1.6), n, x, y, .34) * a, i = (y * W + x) * 4; if (f <= 0 || solid && !D[i + 3]) continue; D[i] += (255 - D[i]) * f * cr; D[i + 1] += (255 - D[i + 1]) * f * cg; D[i + 2] += (255 - D[i + 2]) * f * cb; } } }
// เงาสะท้อนบนพื้นใต้แถว yb: k แรง · len ยาวกี่แถว · wob ส่าย · blur เบลอแนวตั้ง · lum = ของสว่างสะท้อนชัดกว่า · mask(x, y) = พื้นตรงนั้นสะท้อนแค่ไหน
function reflect(D, yb, o = {}) { const S = D.slice(), len = o.len ?? 26, k0 = o.k ?? .2, sq = o.sq ?? 1, bl = o.blur ?? 1; for (let y = rowA(yb); y < Math.min(V.y1, yb + len - Y0); y++) { const wy = y + Y0, f = 1 - (wy - yb) / len, dx = Math.round(Math.sin(wy * 1.9) * (o.wob ?? .6) * (1 + (1 - f) * 1.4)), sy = Math.round(yb - 1 - (wy - yb) * sq) - Y0; if (sy < V.y0) break; const a = k0 * f ** (o.pow ?? 1.2);
  for (let x = V.x0; x < V.x1; x++) { const i = (y * W + x) * 4; if (!D[i + 3]) continue; let r = 0, g = 0, b = 0, n = 0; const X = clamp(x + dx, V.x0, V.x1 - 1); for (let q = -bl; q <= bl; q++) { const Y = sy + q; if (Y < 0 || Y + Y0 >= yb) continue; const j = (Y * W + X) * 4; if (!S[j + 3]) continue; r += S[j]; g += S[j + 1]; b += S[j + 2]; n++; } if (!n) continue; r /= n; g /= n; b /= n; const k = Math.min(.9, a * (o.lum ? .35 + (r + g + b) / 765 * 1.3 : 1) * (o.mask ? o.mask(x + X0, wy) : 1)); if (k <= 0) continue; D[i] = lerp(D[i], r, k); D[i + 1] = lerp(D[i + 1], g, k); D[i + 2] = lerp(D[i + 2], b, k); } } }
const newCv = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return v; }, canvasOf = (D, w, h) => { const v = newCv(w, h); v.getContext('2d').putImageData(new ImageData(D, w, h), 0, 0); return v; };
// ข้อมูลภาพเต็มผืน → ภาพเฉพาะกรอบ { v ผืนผ้าใบ, x y มุมซ้ายบนในฉาก } · blit วาดลงที่เดิม
const shot = D => { const v = newCv(V.x1 - V.x0, V.y1 - V.y0); v.getContext('2d').putImageData(new ImageData(D, W, H), -V.x0, -V.y0); return { v, x: V.x0 + X0, y: V.y0 + Y0 }; }, put = (c, s) => c.drawImage(s.v, s.x, s.y), blit = (c, s) => { put(c, s); if (MIR) for (const [m, a, b] of MIR) { c.save(); c.beginPath(); c.rect(X0 - W, a, 3 * W, b - a); c.clip(); c.transform(...m); put(c, s); c.restore(); } };
// เก็บภาพที่สร้างแล้วของแต่ละที่/ช่วงวัน/ฤดู/กรอบ ใช้ซ้ำ (เก็บ KEEP ชุดล่าสุด) · gen = build() ของฉาก เป็น generator ที่พักได้ระหว่างชิ้นงาน (yield)
// made = เอาภาพเดี๋ยวนี้: มีแล้วใช้เลย · กำลังเตรียมค้างอยู่ทำต่อให้จบ · ยังไม่มีสร้างรวดเดียว
// ahead = เตรียมไว้ก่อนใช้ ทำครั้งละราว SLICE ms แล้วพัก REST ms ให้จอวาดและรับนิ้วได้ · มีงานเดียว งานใหม่แทนงานเก่า · test e2e.js "ฉากผืนเดียว: เตรียม"
const KEEP = 5, SLICE = 6, REST = 10, MADE = new Map(); let JOB = null, TICK = 0;
const stat = { now: 0, ahead: 0 }; // จำนวนภาพที่สร้างตอนต้องใช้ทันที (จอรอ) · ที่เตรียมเสร็จก่อนใช้
const keyOf = id => [id, V.x0, V.x1, V.y0, V.y1].join('|'), keep = (k, G) => { MADE.delete(k); MADE.set(k, G); while (MADE.size > KEEP) MADE.delete(MADE.keys().next().value); return G; };
const job = (k, gen) => ({ k, it: gen(), V: { ...V }, env: { ...env } });
// ทำงาน J ต่อราว ms · กรอบ V กับแสง env เป็นของงานนั้นเฉพาะช่วงที่ทำ แล้วคืนของฉากที่จอวาดอยู่ · คืน true เมื่อเสร็จ
function run(J, ms) { const v = { ...V }, e = { ...env }, t = performance.now(); let r; Object.assign(V, J.V); Object.assign(env, J.env); try { do r = J.it.next(); while (!r.done && performance.now() - t < ms); } finally { J.env = { ...env }; Object.assign(V, v); Object.assign(env, e); } if (r.done) keep(J.k, r.value); return r.done; }
function made(id, gen) { const k = keyOf(id); if (MADE.has(k)) return keep(k, MADE.get(k)); const J = JOB && JOB.k === k ? JOB : job(k, gen); if (J === JOB) JOB = null; run(J, Infinity); stat.now++; return MADE.get(k); }
function ahead(id, gen) { const k = keyOf(id); if (MADE.has(k) || JOB && JOB.k === k) return; JOB = job(k, gen); rest(); }
function rest() { clearTimeout(TICK); TICK = setTimeout(() => { const J = JOB; JOB = null; if (!J) return; if (run(J, SLICE)) stat.ahead++; else { JOB = J; rest(); } }, REST); }
// กรอบที่จอเห็น: ฉาก 160×90 เพิ่มข้างละ n ช่อง บน top ล่าง bot แถว · ปัดออกทีละ 16 ช่อง หน้าต่างขยับนิดหน่อยไม่ต้องสร้างใหม่
// กรอบใหญ่กว่าผืน (หน้าต่างโน้ตบุ๊กเตี้ยๆ จอคอมกว้างมากหรือตั้งขึ้น): ส่วนที่เกินเป็นภาพสะท้อนของขอบผืน MIR = [การกลับด้าน, แถวบน, แถวล่าง] ที่ blit วาดเพิ่ม (พื้น ผนัง ฟ้า) · แนวตั้งสะท้อนไปกลับเฉพาะแถบ SKYB แถวบนสุดกับ FLRB แถวล่างสุด ผนังและร้านจึงไม่กลับหัว · ของพื้นหน้ากับฉากหน้าใช้ put ไม่สะท้อน · ของที่ขยับวาดเลยขอบผืนได้ข้างละ OVER ช่อง · test e2e.js "ฉากผืนเดียว: หน้าต่างใหญ่กว่าผืน"
const OVER = 64, SKYB = 24, FLRB = 40; let MIR = null;
function setView(n = 0, top = 0, bot = 0) { const up = v => Math.ceil((v + PAD) / 16) * 16; V.x0 = Math.max(0, -up(n) - X0); V.x1 = Math.min(W, 160 + up(n) - X0); V.y0 = Math.max(0, -up(top) - Y0); V.y1 = Math.min(H, 90 + up(bot) - Y0);
  const X = [[1, 0]], Y = [[1, 0, Y0, Y1]]; if (-n < X0) X.push([-1, 2 * X0]); if (160 + n > X1) X.push([-1, 2 * X1]);
  for (let k = 0; Y0 - k * SKYB > -top; k++) Y.push([k % 2 ? 1 : -1, k % 2 ? -(k + 1) * SKYB : 2 * Y0 - k * SKYB, Y0 - (k + 1) * SKYB, Y0 - k * SKYB]);
  for (let k = 0; Y1 + k * FLRB < 90 + bot; k++) Y.push([k % 2 ? 1 : -1, k % 2 ? (k + 1) * FLRB : 2 * Y1 + k * FLRB, Y1 + k * FLRB, Y1 + (k + 1) * FLRB]);
  MIR = X.length + Y.length > 2 ? X.flatMap(([a, e]) => Y.map(([b, f, p, q]) => [[a, 0, 0, b, e, f], p, q])).slice(1) : null; }

// ---------- ฟ้า เมฆ พระจันทร์ ----------
// ไล่สีหลายช่วง [[y, สี], …] เป็นขั้นมีจุดสลับ
function grad(D, S, o = {}) { const P = S.map(([y, c]) => [y, hx(c)]), st = o.step ?? 5, ed = o.edge ?? .5, at = y => { if (y <= P[0][0]) return P[0][1]; for (let i = 0; i < P.length - 1; i++) if (y <= P[i + 1][0]) return mix(P[i][1], P[i + 1][1], (y - P[i][0]) / (P[i + 1][0] - P[i][0])); return P[P.length - 1][1]; };
  for (let y = V.y0; y < V.y1; y++) { const t = (y + Y0) / st, k = Math.floor(t), f = t - k, c0 = at((k + .5) * st), c1 = at((k + 1.5) * st); for (let x = V.x0; x < V.x1; x++) { const c = f > 1 - ed && bay(x, y) < (f - 1 + ed) / ed ? c1 : c0, i = (y * W + x) * 4; D[i] = c >> 16; D[i + 1] = c >> 8 & 255; D[i + 2] = c & 255; D[i + 3] = 255; } } }
// เมฆก้อนมีปริมาตร: รวมทรงกลม คิดแสงจากผิวโค้ง · R ชุดสี เงา → สว่าง · dir ทิศแสง
const CL = {};
function cloud(w, h, seed, R, dir) { const id = [w, h, seed, R.join('.'), dir.join()].join('|'); if (CL[id]) return CL[id]; const g = rng(seed), D = new Uint8ClampedArray(w * h * 4), S = [], bs = h - 1;
  // แถวฐาน: ก้อนเล็กริม ใหญ่กลาง (ยอดสูงสุดเยื้องศูนย์กลาง) · ชั้นสอง สาม: ก้อนซ้อนขึ้นไปบนยอด
  const pk = .36 + g() * .28, env2 = u => Math.exp(-(((u - pk) / .3) ** 2)), RM = h > 28 ? 9.5 : 14, KM = h > 28 ? 10 : 5; let x = 0; while (x < w - 2) { const u = x / w, r = clamp(h * (.17 + .27 * env2(u)) * (.85 + g() * .35), 2, RM); if (x + r * 1.1 > w) break; S.push([clamp(x + r * .9, r, w - r), bs - r * .62, r]); x += r * (1.05 + g() * .3); }
  for (const [a, b, r] of S.slice()) { const top = bs - h * (.3 + .68 * env2(a / w)); let y = b - r * .55, q = r * .86, k = 0; while (y - q > top && k < KM && q > 1.8) { S.push([clamp(a + (g() - .5) * r * (1.1 + k * .16), q, w - q), y, q]); y -= q * .8; q *= h > 28 ? .93 : .84; k++; } }
  S.sort((p, q) => p[1] - q[1]); for (const [a, b, r] of S) for (let y = Math.max(0, Math.floor(b - r)); y <= Math.min(bs - 1, b + r); y++) for (let x = Math.max(0, Math.floor(a - r)); x <= Math.min(w - 1, a + r); x++) { const dx = (x + .5 - a) / r, dy = (y + .5 - b) / r, q = dx * dx + dy * dy; if (q > 1) continue; const z = Math.sqrt(1 - q), t = .52 + .5 * (dx * .8 * dir[0] + dy * .95 * dir[1] + (z - .5) * dir[2] * .8) + (.5 - y / h) * .26, k = tone(R, t, x, y, .22), i = (y * w + x) * 4; D[i] = k >> 16; D[i + 1] = k >> 8 & 255; D[i + 2] = k & 255; D[i + 3] = 255; }
  return CL[id] = canvasOf(D, w, h); }
// พระจันทร์ตามเฟสจริง: m = { lit ส่วนที่สว่าง 0–1, k ทิศด้านสว่าง 8 ทิศ } (moonAt ใน js/pixelcat.js) · r รัศมี · o.hr = วงแสงกว้างกี่เท่า
const MC = {}; function moon(c, cx, cy, r, m, o = {}) { const id = [r, m.k, Math.round(m.lit * 24), o.hr].join(), R0 = Math.ceil(r * (o.hr || 5.2)) + 1; let v = MC[id]; if (!v) { v = MC[id] = newCv(R0 * 2, R0 * 2); moonArt(v.getContext('2d'), R0, R0, r, m, r * (o.hr || 5.2)); } c.drawImage(v, Math.round(cx) - R0, Math.round(cy) - R0); }
function moonArt(c, cx, cy, r, m, R) { const a = m.k * Math.PI / 4, ux = Math.cos(a), uy = Math.sin(a), P = (x, y, col, al) => { c.fillStyle = `rgba(${col >> 16},${col >> 8 & 255},${col & 255},${al})`; c.fillRect(x, y, 1, 1); }, n = 7; for (let y = -Math.ceil(R); y <= R; y++) for (let x = -Math.ceil(R); x <= R; x++) { const d = Math.hypot(x + .5, y + .5) / R; if (d < 1) { const f = Math.floor((1 - d) ** 2 * n + bay(cx + x + 72, cy + y + 72) * .9) / n * (.12 + .5 * m.lit); if (f > .01) P(cx + x, cy + y, 0xcfdcff, +f.toFixed(3)); } }
  for (let y = -Math.ceil(r); y < r; y++) for (let x = -Math.ceil(r); x < r; x++) { const u = (x + .5) / r, v = (y + .5) / r, d = u * u + v * v; if (d > 1) continue; const p = u * ux + v * uy, q = -u * uy + v * ux, t = (1 - 2 * m.lit) * Math.sqrt(Math.max(0, 1 - q * q)); if (p > t - .04) { const mar = Math.hypot(u + .3, v + .28) < .34 || Math.hypot(u - .28, v - .02) < .27 || Math.hypot(u + .12, v - .5) < .2; P(cx + x, cy + y, mar ? 0xece2c0 : 0xfffbe6, 1); } else P(cx + x, cy + y, 0x5a6ea6, +(.1 + .34 * (1 - m.lit) ** 2).toFixed(2)); } }
return { V, X0, Y0, X1, Y1, W, H, N, OVER, past: () => !!MIR, clamp, lerp, sm, ss, bay, hx, pack, mix, mul, css, ramp, quant, tone, rng, hash, vn, fbm, env, vol, curve, Lay, Comp, Light, bake, addGlow, reflect, newCv, canvasOf, shot, put, blit, made, ahead, stat, setView, grad, cloud, moon, scenes: {} };
})();
