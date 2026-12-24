// ตัวช่วยวาดของพิกเซล 32×32 (อาหาร ของในร้าน) ให้หน้าตาเดียวกันทั้งชุด: ชิ้นส่วนเรียงหลังไปหน้า เส้นขอบน้ำตาลเข้มรอบนอก แสงจากซ้ายบน เงาใต้ของ
// ใช้วาดเมนูกระต่าย 25 รูปใน js/foodart.js (2026-12-24) · แอปไม่ได้โหลดไฟล์นี้ ใช้ตอนวาดของใหม่แล้วคัดผลลงตาราง
//   const { El, Ca, Un, L, paint, steam, toArt } = require('./tools/item-art.js');
//   const pic = paint([L(El(16, 26, 13, 3), ['#fff', '#eef1f2', '#ccd5da'], { m: 'top' }), L(El(16, 17, 8, 8), ['#ff958c', '#e0566a', '#c23e52'])]);
//   const { rows, add } = toArt(pic, FPAL);   // rows = 32 แถวของตาราง FOODART · add = สีใหม่ที่ต้องเพิ่มใน FPAL
// รูปทรง (หน่วยพิกเซล): El(กลางx, กลางy, รัศมีx, รัศมีy) วงรี · Ca(x0, y0, x1, y1, r0, r1) แท่งปลายมน · Re(x, y, กว้าง, สูง, มุมมน) · Po([[x, y], …]) หลายเหลี่ยม
//   Un(…) รวม · Mi(A, B) เจาะ B ออกจาก A · An(A, B) เฉพาะส่วนที่ทับกัน · hs(i, j) เลขสุ่มคงที่ 0–1 ใช้โรยลาย
// paint(ชิ้น, { dots: [[x, y, สี]] จุดเก็บรายละเอียดบนสุด · sh: [กลางx, กว้าง] เงาใต้ของ (0 = ไม่มี) · g: แถวของเงา · sy: เลื่อนเงา })
const OUT = '#5a3d2b', SH = '#00000022';
const El = (cx, cy, rx, ry) => { const f = (x, y) => Math.hypot((x - cx) / rx, (y - cy) / ry) - 1; f.b = [cx, cy, rx, ry]; return f; };
const Ca = (x0, y0, x1, y1, r0, r1 = r0) => { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, f = (x, y) => { const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)); return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t); }; f.b = [(x0 + x1) / 2, (y0 + y1) / 2, Math.abs(dx) / 2 + r0, Math.abs(dy) / 2 + r0]; f.c = [x0, y0, x1, y1, r0, r1]; return f; };
const Re = (x, y, w, h, r = 0) => { const cx = x + w / 2, cy = y + h / 2, f = (u, v) => { const a = Math.abs(u - cx) - w / 2 + r, b = Math.abs(v - cy) - h / 2 + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }; f.b = [cx, cy, w / 2, h / 2]; return f; };
const Po = P => { const f = (x, y) => { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins; } return ins ? -1 : 1; }; const X = P.map(p => p[0]), Y = P.map(p => p[1]); f.b = [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Y) + Math.max(...Y)) / 2, (Math.max(...X) - Math.min(...X)) / 2, (Math.max(...Y) - Math.min(...Y)) / 2]; return f; };
const Un = (...F) => { const f = (x, y) => Math.min(...F.map(g => g(x, y))); const B = F.map(g => g.b), a = Math.min(...B.map(b => b[0] - b[2])), c = Math.max(...B.map(b => b[0] + b[2])), d = Math.min(...B.map(b => b[1] - b[3])), e = Math.max(...B.map(b => b[1] + b[3])); f.b = [(a + c) / 2, (d + e) / 2, (c - a) / 2, (e - d) / 2]; return f; };
const Mi = (A, B) => { const f = (x, y) => Math.max(A(x, y), -B(x, y)); f.b = A.b; return f; }, An = (A, B) => { const f = (x, y) => Math.max(A(x, y), B(x, y)); f.b = A.b; return f; };
const hs = (i, j = 0) => { let h = (i * 7919 + j * 104729 + 17) * 2246822519 >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// L(รูป, [สว่าง, กลาง, เข้ม], ตัวเลือก): m = ball | cyl (ทรงกระบอกตั้ง) | flat | แกน [มุม] · t(x, y, สี) → สีทับ · e = ขีดเส้นรอบชิ้นนี้ตรงที่ทับชิ้นอื่น
const L = (f, r, o = {}) => ({ f, r, ...o });
const shade = (l, x, y) => { const [cx, cy, a, b] = l.f.b, r = l.r; if (l.m === 'flat') return r[1]; let v; if (l.m === 'cyl') v = (x - cx) / a; else if (l.m === 'top') v = (y - cy) / b; else if (l.f.c) { const [x0, y0, x1, y1, r0, r1] = l.f.c, dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy) || 1, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / n / n)), w = Math.max(.6, r0 + (r1 - r0) * t); let s = (-(x - x0) * dy + (y - y0) * dx) / n / w; if (-dy * .6 + dx * .8 < 0) s = -s; v = s; } else v = (x - cx) / a * .55 + (y - cy) / b * .75; return v < -.38 ? r[0] : v > .42 ? r[2] : r[1]; };
const paint = (layers, o = {}) => { const g = Array.from({ length: 32 }, () => Array(32).fill(null)), id = Array.from({ length: 32 }, () => Array(32).fill(-1)); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) layers.forEach((l, i) => { if (l.f(x + .5, y + .5) < 0) { const c = shade(l, x + .5, y + .5); g[y][x] = (l.t && l.t(x, y, c)) || c; id[y][x] = i; } });
  const N = [[1, 0], [-1, 0], [0, 1], [0, -1]], out = g.map(r => [...r]); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const me = id[y][x]; for (const [i, j] of N) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X > 31 || Y > 31) continue; const q = id[Y][X]; if (me < 0 && q >= 0 && !layers[q].no) out[y][x] = layers[q].o || OUT; if (me >= 0 && q > me && layers[q].e) out[y][x] = typeof layers[q].e === 'string' ? layers[q].e : OUT; } }
  if (o.dots) for (const [x, y, c] of o.dots) out[y][x] = c; if (o.sh !== 0) { const [a, w] = o.sh || [16, 22], b = o.g || 30; for (let k = 0; k < 2; k++) for (let x = Math.round(a - w / 2 + k * w * .16); x < a + w / 2 - k * w * .16; x++) if (!out[b + k - 1 + (o.sy || 0)][x]) out[b + k - 1 + (o.sy || 0)][x] = SH; } return out; };
const steam = X => X.flatMap(x => [[x, 1], [x + 1, 2], [x, 3], [x - 1, 4], [x, 5]].map(([a, b]) => [a, b, '#cdbfb0']));
// ตัวอักษรที่ใช้แทนสีใหม่ใน FPAL (js/foodart.js): ละติน/ตัวเลขใช้หมดแล้ว จึงต่อด้วยซีริลลิกและอาร์เมเนีย
const LETTERS = 'абвгдежзийклмнопрстуфхцчшщъыьэюяАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ';
const full = h => (h.length === 4 ? '#' + [...h.slice(1)].map(q => q + q).join('') : h).toLowerCase();
// แปลงภาพจาก paint เป็นแถวตัวอักษรของ FOODART ด้วยชุดสี pal (ไม่แก้ pal) คืน { rows, add: { อักษร: สีใหม่ } }
function toArt(pic, pal) {
  const by = {}, add = {}, free = [...LETTERS].filter(c => !(c in pal)), room = free.length;
  for (const [c, h] of Object.entries(pal)) by[full(h)] ??= c;
  const want = new Set(pic.flat().filter(Boolean).map(full).filter(h => !by[h]));
  if (want.size > room) throw new Error(`ตัวอักษรไม่พอ: ภาพมีสีใหม่ ${want.size} สี เหลือตัวอักษร ${room} ตัว · ใช้สีที่มีใน FPAL หรือเพิ่มตัวอักษรใน LETTERS`);
  for (const h of want) { by[h] = free.shift(); add[by[h]] = h; }
  return { rows: pic.map(r => r.map(h => h ? by[full(h)] : '.').join('')), add };
}

module.exports = { El, Ca, Re, Po, Un, Mi, An, hs, L, paint, steam, toArt };
