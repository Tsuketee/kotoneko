// เขตเดินของสัตว์ในฉาก: เดินซ้ายขวาและหน้า–หลังบนพื้นที่เห็นจริง หลบของในฉาก (เจ้าของเลือกแบบ ก "ถอยกล้อง" 2026-12-25 · docs/split/ui.md)
// js/pixelcat.js เรียก PixelWalk(kit) · พิกัดเดียวกับฉาก 160×90: x = มุมซ้ายของภาพตัว 48 ช่อง · fy = แถวที่เท้าแตะพื้น (เส้นเดิม FLOOR = 85 · มากขึ้น = ใกล้ตา)
// ไม่มีผืนต่อใต้ฉาก (iPhone) = เดินเส้นเดียวที่ FLOOR ในช่วง XMIN–XMAX · test e2e.js "เดินหน้า–หลัง"
const PixelWalk = k => {
const { cat, FLOOR, XMIN, XMAX, SW, SH, clamp, rr, is8 } = k;
// แถวหลังสุดที่ยืนได้ของแต่ละที่ (ต่ำกว่าฐานเฟอร์นิเจอร์และแผงในฉาก)
const BACK = { room: 78, garden: 77, cafe: 78, station: 82, konbini: 78, classroom: 78, shrine: 77, onsen: 78, market: 79, tokyo: 80 };
// เท้าอยู่ช่วง x+10 ถึง x+38 ของภาพ · SLIM = เบียดผ่านช่องแคบระหว่างของ ใช้เฉพาะเมื่อทางปกติไปไม่ถึง · STEEP = เดินเฉียงชันได้เท่านี้ (ท่าเดินหันข้าง เท้าจึงไม่ไถลขึ้นลง) · GX GY = ช่องตารางหาทาง · TURN = ค่าใช้จ่ายของการกลับทิศ
const FEET = [10, 38], SLIM = [17, 31], STEEP = .76, GX = 4, GY = 3, TURN = 26;
const Z = { xl: XMIN, xr: XMAX, y0: FLOOR, y1: FLOOR };
let items = [], front = [], last8 = null; const OPEN = new Map(); // OPEN = ช่องไหนยืนได้ · last8 = ทางที่หาครั้งล่าสุด (pick หาแล้ว plan ใช้ต่อ) · จำไว้จนของในฉากเปลี่ยน
// ของบนผืนโปร่งใส v ตั้งแต่แถว y0: กลุ่มพิกเซลติดกัน (เว้นได้ 2 ช่อง) → { x0, x1, t บนสุด, b ฐาน, cut = เลยขอบล่างของผืน } · ของเตี้ยกว่า 8 แถว (ดอกหญ้า) และของแบน (พรม เบาะ) เดินทับได้ ไม่นับ
function solids(v, y0, min = 14) {
  const w = v.width, h = v.height, D = v.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => D[(y * w + x) * 4 + 3] > 190, seen = new Uint8Array(w * h), out = [];
  for (let y = y0; y < h; y++) for (let x = 0; x < w; x++) {
    if (seen[y * w + x] || !on(x, y)) continue;
    const Q = [[x, y]], o = { x0: x, x1: x, t: y, b: y }; let area = 0; seen[y * w + x] = 1;
    while (Q.length) { const [u, q] = Q.pop(); area++; o.x0 = Math.min(o.x0, u); o.x1 = Math.max(o.x1, u); o.t = Math.min(o.t, q); o.b = Math.max(o.b, q);
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const X = u + i, Y = q + j; if (X >= 0 && Y >= y0 && X < w && Y < h && !seen[Y * w + X] && on(X, Y)) { seen[Y * w + X] = 1; Q.push([X, Y]); } } }
    const oh = o.b - o.t + 1, ow = o.x1 - o.x0 + 1; if (area >= min && oh >= 8 && !(oh <= 12 && ow >= 2.6 * oh)) out.push({ ...o, cut: o.b >= h - 1 });
  }
  return out.sort((a, b) => a.x0 - b.x0 || a.t - b.t);
}
// L = ของบนพื้นหน้า · F = ของฉากหน้าเดิม (กระถาง พุ่มไม้ เสา) · ext = ผืนต่อ { n ข้างละ, bot, vb แถวใต้ฉากที่เห็น } หรือ null
function set(place, ext, L, F) {
  OPEN.clear(); last8 = null; items = L; front = F.filter(o => o.b > 82); const deep = !!ext && ext.vb >= 8;
  Object.assign(Z, { xl: ext && ext.n ? 2 - 6 - ext.n : XMIN, xr: ext && ext.n ? SW + ext.n - 44 : XMAX, y0: deep ? BACK[place] : FLOOR, y1: deep ? SH + ext.vb - 3 : FLOOR });
  if (Z.y1 === FLOOR) front = [];
}
function free(x, y, f = FEET) {
  if (x < Z.xl || x > Z.xr || y < Z.y0 || y > Z.y1) return false; if (Z.y1 === FLOOR) return true;
  const id = (y * 1024 + x) * 2 + (f === SLIM ? 1 : 0), v = OPEN.get(id); if (v !== undefined) return v; const o = bare(x, y, f); OPEN.set(id, o); return o;
}
function bare(x, y, f) {
  const a = x + f[0], b = x + f[1], over = o => a <= o.x1 && b >= o.x0;
  return !items.some(o => over(o) && y >= o.b - 5 && (o.cut || y - 3 <= o.b)) && !front.some(o => over(o) && y > FLOOR && y - 2 <= Math.max(o.b, 88));
}
// ที่พักได้: ของที่อยู่ใกล้ตากว่าบังตัวไม่เกิน 12%
function rest(x, y) {
  if (!free(x, y)) return false; const a = x + 6, b = x + 42, t = y - 38; let hid = 0;
  for (const o of [...items, ...(y < 89 ? front : [])]) if (o.b > y) { const w = Math.min(b, o.x1) - Math.max(a, o.x0), h = Math.min(y, o.b) - Math.max(t, o.t); if (w > 0 && h > 0) hid += w * h; }
  return hid < 36 * 38 * .12;
}
function near(x, y) {
  x = clamp(Math.round(x), Z.xl, Z.xr); y = clamp(Math.round(y), Z.y0, Z.y1); if (free(x, y)) return { x, y };
  let best = { x: clamp(x, XMIN, XMAX), y: FLOOR }, d = 1e9;
  for (let j = Z.y0; j <= Z.y1; j++) for (let i = Z.xl; i <= Z.xr; i++) if (free(i, j)) { const e = (i - x) ** 2 + 3 * (j - y) ** 2; if (e < d) { d = e; best = { x: i, y: j }; } }
  return best;
}
// เส้นตรงว่างทั้งเส้น (ทุกแถวที่การปัดเศษอาจตกลงไป)
const clear = (a, b, f) => { const n = Math.max(1, Math.ceil(Math.abs(b.x - a.x) * 2), Math.ceil(Math.abs(b.y - a.y) * 2)); for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; for (const u of [Math.floor(x), Math.ceil(x)]) for (const v of [Math.floor(y), Math.ceil(y)]) if (!free(u, v, f)) return false; } return true; };
const gentle = (a, b) => Math.abs(b.y - a.y) <= STEEP * Math.abs(b.x - a.x) + .01;
// ทางจาก (x0,y0) ถึง (x1,y1) เป็นช่วงตรง [{ x, y }] · null = ไปไม่ถึง
const path = (x0, y0, x1, y1) => route(x0, y0, x1, y1, FEET) || route(x0, y0, x1, y1, SLIM);
function route(x0, y0, x1, y1, f) {
  const A = { x: Math.round(x0), y: Math.round(y0) }, B = { x: x1, y: y1 }; if (gentle(A, B) && clear(A, B, f)) return [B]; if (!free(B.x, B.y)) return null;
  const P = (i, j) => ({ x: A.x + i * GX, y: A.y + j * GY }), id = (i, j, d) => i + ',' + j + ',' + d, cost = new Map([[id(0, 0, 0), 0]]), from = new Map(), Q = [[0, 0, 0, 0]]; let end = null;
  while (Q.length && !end) {
    let m = 0; for (let q = 1; q < Q.length; q++) if (Q[q][0] < Q[m][0]) m = q;
    const [c, i, j, d] = Q.splice(m, 1)[0], key = id(i, j, d), p = P(i, j); if (c > cost.get(key)) continue;
    if (Math.abs(B.x - p.x) < 40 && B.x !== p.x && gentle(p, B) && clear(p, B, f)) { end = key; break; }
    for (const [a, b] of [[1, 0], [1, 1], [1, -1], [-1, 0], [-1, 1], [-1, -1]]) { const q = P(i + a, j + b); if (!clear(p, q, f)) continue; const n = c + Math.hypot(a * GX, b * GY) + (d && d !== a ? TURN : 0), to = id(i + a, j + b, a); if (n < (cost.get(to) ?? 1e9)) { cost.set(to, n); from.set(to, key); Q.push([n, i + a, j + b, a]); } }
  }
  if (!end) return null;
  const L = [B]; for (let q = end; q; q = from.get(q)) { const [i, j] = q.split(',').map(Number); L.unshift(P(i, j)); }
  const out = []; let i = 0;
  while (i < L.length - 1) { let j = L.length - 1; for (; j > i + 1; j--) { const s = Math.sign(L[j].x - L[i].x); if (s && L.slice(i, j).every((q, u) => Math.sign(L[i + u + 1].x - q.x) === s) && gentle(L[i], L[j]) && clear(L[i], L[j], f)) break; } out.push(L[j]); i = j; }
  return out;
}
// ---------- ทางเดิน 8 ทิศ (สัตว์ที่มีท่าครบทุกมุม) ----------
// D8 = ทิศ 0–7 ตามเข็มจากขวา (มุมขวาล่าง = 1) · ทางเป็นช่วงตรงหรือเฉียง 45 องศา ทุกก้าวขยับ 1 ช่องในแกนที่ไปพร้อมกัน จังหวะจึงเท่ากันทุกทิศ
// SLIP = ต่างกันไม่ถึงเท่านี้ในแกนหนึ่ง เดินตรงแล้วค่อยๆ เลื่อนทีละช่องระหว่างทาง ไม่แตะท่าเฉียงแวบเดียว
const D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], SLIP = 5, G8 = 4;
const dirOf = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, ax = Math.abs(dx), ay = Math.abs(dy), u = ax < SLIP && ay > ax ? 0 : Math.sign(dx), v = ay < SLIP && ax > ay ? 0 : Math.sign(dy); return D8.findIndex(q => q[0] === u && q[1] === v); };
// แบ่ง a → b เป็นเฉียงเท่าด้านสั้น ที่เหลือตรง เรียงแบบที่ชอบก่อน: เฉียงก่อน · ตรงก่อน · ตรง เฉียง ตรง
function oct(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, ax = Math.abs(dx), ay = Math.abs(dy), m = Math.min(ax, ay), sx = Math.sign(dx), sy = Math.sign(dy); if (ax === ay || m < 3 || m < SLIP && Math.max(ax, ay) >= 12) return [[b]];
  const h = { x: a.x + sx * Math.round((ax - m) / 2), y: a.y + sy * Math.round((ay - m) / 2) };
  return [[{ x: a.x + sx * m, y: a.y + sy * m }, b], [{ x: b.x - sx * m, y: b.y - sy * m }, b], [h, { x: h.x + sx * m, y: h.y + sy * m }, b]];
}
const octOk = (a, b, f) => oct(a, b).find(L => L.every((q, i) => clear(i ? L[i - 1] : a, q, f)));
// ทางจาก (x0,y0) ถึง (x1,y1): ตรงไปได้เลย หรือหาทางอ้อมของบนตาราง G8 ช่อง (หันมากเสียค่าใช้จ่ายมาก) · null = ไปไม่ถึง
const path8 = (x0, y0, x1, y1) => { const A = { x: Math.round(x0), y: Math.round(y0) }, B = { x: x1, y: y1 }, k = [A.x, A.y, x1, y1].join(); if (last8 && last8.k === k) return last8.L; const L = octOk(A, B, FEET) || around(A, B, FEET) || octOk(A, B, SLIM) || around(A, B, SLIM); last8 = { k, L: L && tidy(A, L) }; return last8.L; };
// A* · ค่าใช้จ่าย = ก้าว (เฉียง 1.25) + ค่าหันตัว BEND ตามมุม 0 45 90 135 180 องศา · ทุกจุดลองต่อถึงที่หมายเลย (far = จุดปลายพร้อมช่วงที่เหลือ) เอาทางที่ถูกที่สุดทั้งเส้น
const BEND = [0, 4, 12, 24, 30], bend = (a, b) => a < 0 ? 0 : BEND[Math.min((b - a + 8) % 8, (a - b + 8) % 8)], span = (dx, dy) => { const a = Math.abs(dx), b = Math.abs(dy); return Math.max(a, b) + Math.min(a, b) / 4; };
function around(A, B, f) {
  if (!free(B.x, B.y)) return null;
  const P = (i, j) => ({ x: A.x + i * G8, y: A.y + j * G8 }), id = (i, j, d) => i + ',' + j + ',' + d, cost = new Map([[id(0, 0, -1), 0]]), from = new Map(), Q = [{ i: 0, j: 0, d: -1, g: 0, n: 0 }], seen = new Map();
  const at = (i, j) => { const k = i + ',' + j; let v = seen.get(k); if (!v) { const p = P(i, j); seen.set(k, v = { L: octOk(p, B, f), go: D8.map(([a, b]) => clear(p, P(i + a, j + b), f)) }); } return v; }; // จุดเดียวกันเข้าได้หลายทิศ คิดทางไปต่อครั้งเดียว
  while (Q.length) {
    let m = 0; for (let q = 1; q < Q.length; q++) if (Q[q].n < Q[m].n) m = q;
    const { i, j, d, g, far } = Q[m], z = Q.pop(); if (m < Q.length) Q[m] = z; const key = id(i, j, d), p = P(i, j);
    if (far) { const L = far.slice(); for (let q = key; from.has(q); q = from.get(q)) { const [u, v] = q.split(',').map(Number); L.unshift(P(u, v)); } return L; }
    if (g > cost.get(key)) continue;
    const { L, go } = at(i, j); if (L) { let n = g, a = p, e = d; for (const q of L) { const k = dirOf(a, q); n += span(q.x - a.x, q.y - a.y) + (k < 0 ? 0 : bend(e, k)); a = q; if (k >= 0) e = k; } Q.push({ i, j, d, g, n, far: L }); }
    D8.forEach(([a, b], k) => { if (!go[k]) return; const q = P(i + a, j + b), n = g + span(a * G8, b * G8) + bend(d, k), to = id(i + a, j + b, k); if (n < (cost.get(to) ?? 1e9)) { cost.set(to, n); from.set(to, key); Q.push({ i: i + a, j: j + b, d: k, g: n, n: n + span(B.x - q.x, B.y - q.y) }); } });
  }
  return null;
}
// รวมช่วงที่ไปทางเดียวกันพอดี และตัดช่วงที่ไม่ได้ขยับ
function tidy(A, L) {
  const out = [A]; for (const q of L) { const p = out[out.length - 1], o = out[out.length - 2]; if (q.x === p.x && q.y === p.y) continue;
    if (o && (p.x - o.x) * (q.y - p.y) === (p.y - o.y) * (q.x - p.x) && Math.sign(p.x - o.x) === Math.sign(q.x - p.x) && Math.sign(p.y - o.y) === Math.sign(q.y - p.y)) out.pop(); out.push(q); }
  return out.slice(1);
}
// ยืนทับของอยู่ (ตำแหน่งถูกตั้งจากที่อื่น): ออกมาที่ว่างใกล้สุดก่อนเดิน
const unstick = () => { if (free(Math.round(cat.x), Math.round(cat.fy), SLIM)) return; const q = near(cat.x, cat.fy); cat.x = q.x; cat.fy = q.y; };
// สุ่มที่พักในกรอบ ห่างจากที่อยู่อย่างน้อย min และเดิน (run = วิ่ง) ไปถึงได้ · null = ไม่มี
function pick(xa, xb, ya, yb, min = 0, run = false) {
  const way = is8() && !run ? path8 : path; unstick();
  for (let i = 0, far = 0; i < 60 && far < 4; i++) { const x = Math.round(rr(xa, xb)), y = Math.round(rr(ya, yb)); if (Math.abs(x - cat.x) + 1.5 * Math.abs(y - cat.fy) < min || !rest(x, y)) continue; if (way(cat.x, cat.fy, x, y)) return { x, y }; far++; }
  return null;
}
const stop = () => { cat.legs = []; cat.leg = null; cat.pv = null; };
// ตั้งช่วงที่กำลังเดิน · แบบ 8 ทิศมี d = ทิศ n = จำนวนก้าว (แกนที่ไกลกว่า ก้าวละ 1 ช่อง)
const go = p => { const L = cat.leg = { x0: cat.x, y0: cat.fy, x1: p.x, y1: p.y }; cat.target = p.x; if (!cat.by8) return; L.x0 = Math.round(L.x0); L.y0 = Math.round(L.y0); L.d = dirOf({ x: L.x0, y: L.y0 }, p); L.n = Math.max(Math.abs(p.x - L.x0), Math.abs(p.y - L.y0)); cat.u = 0; };
// ตั้งทางเดินไป (tx, ty) คืน false = ไปไม่ถึง อยู่ที่เดิม · ty null = เส้นเดิม FLOOR (ของในฉากเดิมทุกชิ้นอยู่แถวนี้) · by8 = เดินครบ 8 ทิศ
function plan(tx, ty, by8 = false) {
  cat.by8 = by8; stop(); unstick(); const deep = ty != null, x = Math.round(clamp(tx, deep ? Z.xl : XMIN, deep ? Z.xr : XMAX)), y = deep ? Math.round(ty) : FLOOR;
  if (x === Math.round(cat.x) && y === Math.round(cat.fy)) { cat.target = x; return true; }
  const L = (by8 ? path8 : path)(cat.x, cat.fy, x, y); if (L) { cat.legs = L.slice(1); go(L[0]); return true; }
  cat.target = Math.round(cat.x); return false;
}
// จบช่วงนี้แล้ว: ตั้งช่วงถัดไป คืนทิศใหม่ (1 ขวา · −1 ซ้าย) หรือ 0 เมื่อถึงที่หมาย
function next() { if (cat.leg) { cat.x = cat.leg.x1; cat.fy = cat.leg.y1; } const p = cat.legs.shift(); if (!p) { cat.leg = null; return 0; } go(p); return p.x > cat.x ? 1 : -1; }
// ที่ยืนอยู่และทางที่เหลือยังว่างไหม (ของในฉากเปลี่ยนระหว่างเดิน: ย้ายที่ เปลี่ยนฤดู หมุนจอ)
const valid = () => { const at = { x: Math.round(cat.x), y: Math.round(cat.fy) }; return free(at.x, at.y, cat.leg ? SLIM : FEET) && (!cat.leg || [at, { x: cat.leg.x1, y: cat.leg.y1 }, ...cat.legs].every((p, i, L) => !i || clear(L[i - 1], p, SLIM))); };
// แถวเท้าตามระยะที่เดินไปแล้ว
function sync() { const L = cat.leg; if (L && !L.n && (cat.mode === 'walk' || cat.mode === 'run') && L.x1 !== L.x0) cat.fy = L.y0 + (L.y1 - L.y0) * clamp((cat.x - L.x0) / (L.x1 - L.x0), 0, 1); }
return { D8, path8, zone: () => ({ ...Z }), items: () => items, solids, set, free: (x, y, slim) => free(x, y, slim ? SLIM : FEET), rest, near, path, pick, plan, next, sync, stop, valid };
};
