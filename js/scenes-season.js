// ของตามฤดู/เวลาของฉากแมว: ผืนต่อบน/ล่างของฉากสูง (iPad แนวตั้ง · ext) และของประจำช่วงวันในฉากเดิม 160×90 (deco · วาดท้าย live)
// เจ้าของเลือก 2026-12-18 (หน้าเทียบ https://claude.ai/artifact/Uao5PHXiTGZiT3JDemE9HA รอบสอง): ร้านสะดวกซื้อแบบ ข (ของใหญ่ใกล้ตา) · ที่อื่นแบบ ค (ฟ้าและของประจำฤดู/เวลา) · ห้องใช้ roomExt เดิม
// หลักจัดภาพ (docs/PET_PIXEL.md): ต่อฤดูของเด่น 1 ชิ้นที่อ่านออกจากรูปทรง+สี + ของรอง 1–2 ชิ้น · ไม่วางทับช่วงที่แมวนั่ง (x 60–100 y 45–90) · ผืนบน = ฟ้า/เวลา ผืนล่าง = พื้น/ฤดู
// js/scenes.js เรียก PixelScenesSeason(kit) · คืน { ext: {ที่: (c, สี, top, bot, A)}, deco: {ที่: (c, สี, A)} } · A = { ms, td, sk } ของ paint() ใน js/pixelcat.js
const PixelScenesSeason = k => {
let CUR = { se: 'spring', dk: false, td: 'day', m: 4, dd: 8 };
const use = A => { const d = new Date(A.ms); CUR = { se: k.season(A.ms), dk: A.sk === 'dark', td: A.td, m: d.getMonth() + 1, dd: d.getDate() } };
const night = () => CUR.dk, season = () => CUR.se, month = () => CUR.m, day = () => CUR.dd, tod = () => CUR.td; let SW = 160;
// MODE = วาดผืนต่อส่วนไหน: 0 ทั้งผืนของแนวตั้ง · ITEMS เฉพาะของบนพื้น (หาว่าของอยู่ตรงไหน บังตัวสัตว์) · OVER ของทุกชิ้นกับหิมะ/ใบไม้ร่วงเต็มความกว้าง วางบนพื้นและฟ้าของแนวนอน (js/scenes-wide.js)
// SIDE = ช่องที่เพิ่มข้างละ · SKYX = ระยะเลื่อนของฟ้าที่วาดเต็มความกว้าง · BELOW = แถวใต้การ์ดที่หิมะและใบไม้ต่อลงไป
const ITEMS = 1, OVER = 2; let MODE = 0, SIDE = 0, SKYX = 0, BELOW = 0;
const wideDo = (c, f) => { c.save(); c.translate(-SIDE, 0); SW = 160 + 2 * SIDE; f(); SW = 160; c.restore(); };
// ตัวสุ่มกำหนดเมล็ด (seedRng ใน js/rand.js) · ทิ้งสองค่าแรกเพราะเมล็ดเล็กให้ค่าแรกๆ ใกล้ 0
const rng = s => { const g = seedRng((Math.abs(s) * 7919 + 104729) % 2147483646 + 1); g(); g(); return g };
const r = (c, x, y, w, h, col) => { if (w <= 0 || h <= 0 || !col) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const px = (c, x, y, col) => r(c, x, y, 1, 1, col);
const blob = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) c.fillRect(x, y, 1, 1); };
const poly = (c, P, col) => { c.fillStyle = col; const ys = P.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) { const yy = y + .5, xs = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]); if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1); } } };
const line = (c, x0, y0, x1, y1, col, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2) || 1; c.fillStyle = col; for (let i = 0; i <= n; i++) c.fillRect(Math.floor(x0 + (x1 - x0) * i / n), Math.floor(y0 + (y1 - y0) * i / n), w, w); };
const hx = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const rgb = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const nt = h => { const [a, b, d] = hx(h), L = a * .3 + b * .59 + d * .11; return rgb([a * .55 - L * .22 + 10, b * .55 - L * .22 + 10, d * .55 - L * .22 + 18]); };
// ชุดสีของต้นแบบเอง: กลางวันตามที่เขียน กลางคืนแปลงให้มืดอมน้ำเงินแบบชุดสีกลางคืนของแอป
const C = o => { if (!night()) return o; const n = {}; for (const k in o) n[k] = typeof o[k] === 'string' && o[k][0] === '#' ? nt(o[k]) : o[k]; return n; };
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return rgb(A.map((v, i) => v + (B[i] - v) * t)); };
const sh = (h, f) => rgb(hx(h).map(v => v * f));
// ฟ้าบน: ต่อจากสีฟ้าแถวบนสุดของฉาก ไล่เข้มขึ้นเป็นแถบมีจุดสลับตรงรอยต่อแถบ (แบบพิกเซล ไม่ไล่สีเนียน)
function sky(c, pal, top) {
  const deep = mix(pal.sky, night() ? '#0a1124' : '#86bfe9', night() ? .55 : .5), N = 4, cols = [...Array(N)].map((_, i) => mix(pal.sky, deep, i / (N - 1)));
  for (let y = 0; y < top; y++) { const t = (top - 1 - y) / Math.max(1, top - 1) * (N - 1), b = Math.floor(t), f = t - b; for (let x = 0; x < SW; x++) px(c, x, y, cols[Math.min(N - 1, b + (f > .7 && (x + y) % 2 === 0 ? 1 : 0))]); }
}
function cloud(c, x, y, w, pal, sd = 1) {
  const R = rng(sd), hi = pal.cloud || '#ffffff', lo = pal.cloud2 || '#d5e2ee';
  const n = Math.max(3, Math.round(w / 7)); const pts = [...Array(n)].map((_, i) => [x + 4 + i * (w - 8) / (n - 1), y + 3 - Math.round(R() * 3) - (i > 0 && i < n - 1 ? 2 : 0), 3 + R() * 2.5]);
  pts.forEach(([cx, cy, rr]) => blob(c, cx, cy + 1, rr + .5, rr * .8 + .5, lo));
  r(c, x + 2, y + 3, w - 4, 3, lo);
  pts.forEach(([cx, cy, rr]) => blob(c, cx, cy, rr, rr * .8, hi));
  r(c, x + 3, y + 2, w - 6, 2, hi); r(c, x + 3, y + 5, w - 6, 1, lo);
}
function stars(c, top, n, sd = 7) { const R = rng(sd); for (let i = 0; i < n; i++) { const x = Math.floor(R() * SW), y = Math.floor(R() * (top - 3)), b = R(); px(c, x, y, b > .85 ? '#fff6d0' : b > .5 ? 'rgba(255,250,225,.75)' : 'rgba(220,228,255,.45)'); if (b > .93) { px(c, x - 1, y, 'rgba(255,250,225,.35)'); px(c, x + 1, y, 'rgba(255,250,225,.35)'); px(c, x, y - 1, 'rgba(255,250,225,.35)'); px(c, x, y + 1, 'rgba(255,250,225,.35)'); } } }
// นก (ปีกสองข้างตัววี): กลางวันสีเทาเข้ม
function bird(c, x, y, col, f = 0) { if (f) { px(c, x - 2, y + 1, col); px(c, x - 1, y, col); px(c, x, y + 1, col); px(c, x + 1, y, col); px(c, x + 2, y + 1, col); } else { px(c, x - 2, y - 1, col); px(c, x - 1, y, col); px(c, x, y + 1, col); px(c, x + 1, y, col); px(c, x + 2, y - 1, col); } }

// พื้นต่อลงล่าง: ลายเดิมของฉาก แล้วขยายตามระยะ (ใกล้ตา = ช่อง/เส้นห่างขึ้น) · gy = แถวฉาก 90 ในผืนต่อ
// สวน: กรวดคราดเป็นเส้นประคู่ทุก 4 แถว (ต่อจากแถว 87–88 ของฉาก) ใกล้ตาเส้นยาวและห่างขึ้น
function gravel(c, pal, gy, bot, sd = 3) { if (MODE) return; 
  r(c, 0, gy, SW, bot, pal.gravel); const R = rng(sd); let y = gy + 1;
  while (y < gy + bot) { const s = 1 + (y - gy) / bot * .9, per = Math.round(28 * s), dl = Math.round(5 * s), ph = Math.floor(R() * per);
    for (let row = 0; row < 2; row++) for (let x = -per + ((ph + row * Math.round(per / 2)) % per); x < SW; x += per) { r(c, x, y + row, dl, 1, pal.gravel2); r(c, x + dl + 4, y + row, Math.round(dl * 1.6), 1, pal.gravel2); }
    y += 4 + Math.floor((y - gy) / bot * 3); }
  for (let i = 0; i < bot * 3; i++) px(c, Math.floor(R() * SW), gy + 1 + Math.floor(R() * (bot - 1)), R() < .5 ? pal.gravel2 : mix(pal.gravel, '#ffffff', .4));
}
// ศาลเจ้า: แผ่นหินปู ร่องตั้งทุก 12 (x ≡ 5) แถวสูง 5 (แถวขอบบน gravel · ถัดลงมา stone3) ใกล้ตาแผ่นสูงขึ้นและร่องกางออกจากกลางภาพ
function paving(c, pal, gy, bot) { if (MODE) return; 
  r(c, 0, gy, SW, bot, pal.path); let hgt = 5, row = 0; // แถวฉาก 86 = ขอบบนของแผ่นแถวสุดท้าย · ผืนต่อเริ่มที่แผ่นนั้นแถวที่ 4
  const yy = []; { let s = gy - 4; while (s < gy + bot) { yy.push([s, hgt]); s += hgt; row++; hgt = 5 + Math.floor(row / 2); } }
  yy.forEach(([s, h], i) => { if (s >= gy) { r(c, 0, s, SW, 1, pal.gravel); r(c, 0, s + 1, SW, 1, pal.stone3); }
    const d = (s + h / 2 - gy) / bot, sp = 1 + d * .55, off = (i % 2) * 6 * sp;
    for (let gx = 5 - 12 * 8; gx < SW + 12 * 8; gx += 12) { const x = Math.round(80 + (gx - 80) * sp + off * (i >= 4 ? 1 : 0)); for (let yy2 = Math.max(s, gy); yy2 < s + h && yy2 < gy + bot; yy2++) px(c, x, yy2, yy2 === s ? pal.gravel2 : pal.path2); } });
}
// ร้านสะดวกซื้อ: พื้นตารางสลับสี ช่องกว้าง 10 สูง 5 (แถว 86–90 = ช่องเดียวกัน) ใกล้ตาช่องสูงขึ้นและกางออก
function checker(c, pal, gy, bot, A = pal.floor2, B = pal.floor) { if (MODE) return; 
  let s = 86, h = 5, i = 0; const rows = []; while (s < 90 + bot) { rows.push([s, h, i]); s += h; i++; h = 5 + Math.floor(i / 2); }
  rows.forEach(([s, h, i]) => { const d = Math.max(0, (s - 90) / bot), sp = 1 + d * .6; for (let y = Math.max(s, 90); y < s + h && y < 90 + bot; y++) for (let x = 0; x < SW; x++) { const u = Math.floor((80 + (x - 80) / sp) / 10); px(c, x, gy + y - 90, (u + i) % 2 ? B : A); } });
}
// หิมะคลุมพื้นแบบสะสมจริง (เจ้าของ 2026-12-18 "หิมะในฉากกองกันแปลกๆ"): ไม่ใช่แผ่นวงรีลอย · ใกล้ตายิ่งหนา (คลุมมากขึ้น) · ขอบหย่อมเป็นเนินนุ่มจากสัญญาณรบกวนความถี่ต่ำ
// ขอบล่างของหย่อมมีเงา sn2 (ความหนา) ขอบบนสว่าง · path = ทางกวาดหิมะกลางภาพ · banks = กองหิมะที่กวาดไปไว้ชิดสองข้าง · แถวที่ต่อกับฉาก 2 แถวแรกไม่มีหิมะ
const vnoise = sd => { const R = rng(sd), G = {}, g = (i, j) => G[i + ',' + j] ?? (G[i + ',' + j] = R()), sm = t => t * t * (3 - 2 * t);
  return (x, y, cs) => { const i = Math.floor(x / cs), j = Math.floor(y / cs), fx = sm(x / cs - i), fy = sm(y / cs - j); return (g(i, j) * (1 - fx) + g(i + 1, j) * fx) * (1 - fy) + (g(i, j + 1) * (1 - fx) + g(i + 1, j + 1) * fx) * fy; }; };
function snowCover(c, pal, gy, bot, o = {}) { if (!pal.sn || MODE === ITEMS) return; if (MODE === OVER && !o.w) { let a; wideDo(c, () => { a = snowCover(c, pal, gy, bot + BELOW, { ...o, w: 1, px: (o.px ?? 80) + SIDE }) }); return (x, y) => a(x + SIDE, y) } const SW0 = SW; const S = pal.sn, S2 = pal.sn2, hi = night() ? mix(S, '#ffffff', .15) : '#ffffff', nz = vnoise(o.sd || 13), H = gy + bot, on = new Uint8Array(SW * bot);
  for (let y = gy + 2; y < H; y++) { const d = (y - gy) / bot; for (let x = 0; x < SW; x++) { let t = (o.base ?? .28) + d * (o.grow ?? .5); const n = nz(x, y * 1.6, 9) * .75 + nz(x, y * 1.6, 4) * .25;
    if (o.path) { const hw = 9 + 20 * d, dx = Math.abs(x - (o.px ?? 80)); if (dx < hw) t *= .18 + .5 * (dx / hw) ** 3; }
    if (o.banks) { const bw = 10 + 16 * d; if (x < bw || x > SW - 1 - bw) t = Math.max(t, .95 - Math.min(x, SW - 1 - x) / bw * .3); }
    if (n < t) on[(y - gy) * SW + x] = 1; } }
  const at = (x, y) => x >= 0 && x < SW0 && y >= gy && y < H && on[(y - gy) * SW0 + x];
  for (let y = gy; y < H; y++) for (let x = 0; x < SW; x++) { if (!at(x, y)) { if (at(x, y - 1)) px(c, x, y, 'rgba(70,90,120,.16)'); continue; }
    px(c, x, y, !at(x, y + 1) && y + 1 < H ? S2 : !at(x, y - 1) ? hi : S); }
  const R = rng((o.sd || 13) + 5); for (let i = 0; i < bot * 2; i++) { const x = Math.floor(R() * SW), y = gy + 3 + Math.floor(R() * (bot - 3)); if (at(x, y) && at(x, y + 1) && at(x, y - 1)) px(c, x, y, mix(S, S2, .5)); }
  return at; }
function snowCap(c, pal, x, y, w) { if (!pal.sn) return; r(c, x, y - 1, w, 2, pal.sn); r(c, x + 1, y - 2, w - 2, 1, pal.sn); r(c, x, y + 1, w, 1, pal.sn2); }
// ของที่ร่วงตามฤดู (กลีบซากุระ/ใบไม้) บนพื้น
function fallen(c, pal, gy, bot, n, sd = 5, w) { if (MODE === ITEMS) return; if (MODE === OVER && !w) return wideDo(c, () => fallen(c, pal, gy, bot + BELOW, Math.round(n * SW / 160), sd, 1)); const se = season(), R = rng(sd); const cols = se === 'spring' ? [pal.mp1 || '#f5c4d3', pal.mp3 || '#fde3ec', pal.flower || '#f2a0b4'] : se === 'autumn' ? (night() ? ['#7a3a2a', '#8a5a2a', '#6e4a22'] : ['#d9503c', '#e8873a', '#f2c14e', '#b8452f']) : null; if (!cols) return;
  for (let i = 0; i < n; i++) { const x = Math.floor(R() * SW), y = gy + 2 + Math.floor(R() * (bot - 3)), col = cols[i % cols.length]; px(c, x, y, col); if (se === 'autumn' && R() < .5) { px(c, x + 1, y, col); px(c, x, y + 1, sh(col, .85)); } } }

// สวน: พุ่มอะซาเลียมุมขวาล่างของฉาก (x 127–160) ถูกตัดตรงที่แถว 89 → วาดท้องพุ่มโค้งลงมา 4 แถว + เงา
function gardenBush(c, pal, gy) { if (MODE) return; 
  blob(c, 146, gy + 4, 20, 2.5, 'rgba(60,70,40,.18)');
  for (let i = 0; i < 4; i++) { const x0 = 128 + [1, 3, 6, 10][i]; r(c, x0, gy + i, SW - x0, 1, i < 2 ? pal.az0 : sh(pal.az0, .85)); }
  [[134, 0], [141, 1], [150, 0], [156, 1]].forEach(([x, y]) => r(c, x, gy + y, 3, 1, pal.az1));
}

const SPR = (c, x, y, rows, cols) => rows.forEach((row, yy) => [...row].forEach((ch, xx) => { if (cols[ch]) px(c, x + xx, y + yy, cols[ch]); }));
const swallow = (c, x, y) => SPR(c, x, y, ['a.....a', '.a...a.', '..aba..', '...a...', '..a.a..'], { a: night() ? '#1b2234' : '#26304a', b: '#e8e2d8' });
const dragonfly = (c, x, y) => SPR(c, x, y, ['.ww.ww.', 'rrrrrrh', '.ww.ww.'], { w: 'rgba(235,245,252,.85)', r: '#d9503c', h: '#8a2a22' });
// ฟ้าตามฤดู
function seasonSky(c, pal, top) { if (MODE) return; 
  sky(c, pal, top); const se = season(), nt = night(), R = rng(top + se.length);
  if (nt) {
    stars(c, top, se === 'winter' ? 16 : 34, 5);
    const mx = 26 + SKYX, my = Math.max(7, Math.round(top * .4)), mr = se === 'autumn' ? 7 : 5.5, moon = pal.moon || '#f4e4a6';
    blob(c, mx, my, mr * 2.4, mr * 2.2, 'rgba(255,240,190,.07)'); blob(c, mx, my, mr * 1.7, mr * 1.6, se === 'spring' ? 'rgba(255,236,200,.16)' : 'rgba(255,240,190,.10)');
    blob(c, mx, my, mr, mr, moon); blob(c, mx + 1.5, my + 1, mr * .4, mr * .3, sh(moon, .9)); blob(c, mx - 2, my - 2, mr * .3, mr * .25, sh(moon, .92)); blob(c, mx + 2.5, my - 2.5, mr * .25, mr * .2, sh(moon, .93));
    if (se === 'spring') for (let i = 0; i < 3; i++) r(c, mx - 12 + i * 3, my + 2 + i * 2, 24 - i * 4, 1, 'rgba(200,190,220,.35)');
    if (se === 'winter') for (let i = 0; i < 40; i++) px(c, Math.floor(R() * SW), Math.floor(R() * top), 'rgba(235,240,255,.8)');
    return;
  }
  if (se === 'spring') { cloud(c, 70 + SKYX, Math.max(3, top - 18), 34, { cloud: mix(pal.cloud, pal.sky, .25), cloud2: mix(pal.cloud2, pal.sky, .3) }, 2); swallow(c, 30 + SKYX, Math.max(3, top - 16)); swallow(c, 44 + SKYX, Math.max(5, top - 11)); for (let i = 0; i < 16; i++) px(c, Math.floor(R() * SW), Math.floor(R() * top), i % 2 ? (pal.mp1 || '#f5c4d3') : '#fde3ec'); }
  else if (se === 'summer') { const cx = 110 + SKYX, cb = top - 2; for (let i = 0; i < 6; i++) blob(c, cx + (i % 2 ? 4 : -4), cb - i * 4, 14 - i * 1.5, 5, i % 2 ? pal.cloud : pal.cloud2); }
  else if (se === 'autumn') { const lo = mix(pal.sky, pal.cloud2, .55), hi = mix(pal.sky, pal.cloud, .75); for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const x = 58 + i * 9 + row * 5 - Math.floor(R() * 3), y = 3 + row * 4 + Math.floor(R() * 2); if (x < 136 && y < top - 8 && R() < .8) { r(c, x + SKYX, y + 1, 5, 1, lo); r(c, x + 1 + SKYX, y, 3, 1, hi); px(c, x + 1 + SKYX, y + 1, hi); } }
    dragonfly(c, 18 + SKYX, Math.max(6, top - 10)); dragonfly(c, 34 + SKYX, Math.max(4, top - 15)); dragonfly(c, 122 + SKYX, Math.max(8, top - 6)); [[14, 4], [20, 7], [26, 10], [8, 7], [2, 10]].forEach(([x, y], i) => bird(c, x + 6 + SKYX, y, '#4a5262', i % 2)); }
  else { r(c, 0, 0, SW, Math.round(top * .45), mix(pal.cloud2, '#b9c4d0', .4)); for (let x = 0; x < SW; x += 6) blob(c, x + 3, Math.round(top * .45), 5, 2.4, mix(pal.cloud2, '#c9d2dc', .3)); for (let i = 0; i < 46; i++) { const x = Math.floor(R() * SW), y = Math.floor(R() * top); px(c, x, y, '#ffffff'); if (i % 5 === 0) { px(c, x - 1, y, 'rgba(255,255,255,.6)'); px(c, x + 1, y, 'rgba(255,255,255,.6)'); } } }
}
// ของประจำฤดูที่ใช้หลายที่
const dandelion = (c, x, y) => { line(c, x, y + 3, x - 2, y + 1, '#5f9a52'); line(c, x, y + 3, x + 3, y + 2, '#4f8a46'); r(c, x, y, 1, 3, '#6fae5c'); r(c, x - 1, y - 2, 3, 2, '#f2c14e'); px(c, x, y - 3, '#f7d35c'); px(c, x, y - 1, '#d9a333'); };
const tsukushi = (c, x, y) => { r(c, x, y, 1, 5, '#c9b07a'); px(c, x - 1, y + 2, '#8a6a3a'); px(c, x + 1, y + 1, '#8a6a3a'); r(c, x, y - 3, 1, 3, '#a8875a'); px(c, x, y - 4, '#c9a06a'); };
const leafPile = (c, x, y, w, h, nt) => { if (MODE === ITEMS) return; const cols = nt ? ['#6a3226', '#7a4a22', '#5e3a1e'] : ['#d9503c', '#e8873a', '#f2c14e', '#b8452f']; const R = rng(x + y); for (let i = 0; i < w * h * 1.4; i++) { const a = R() * Math.PI, rr = Math.sqrt(R()); const xx = x + Math.cos(a) * w * rr, yy = y - Math.sin(a) * h * rr; px(c, Math.round(xx), Math.round(yy), cols[i % cols.length]); } };
const snowman = (c, x, y, pal) => { const S = pal.sn || '#fbfcfe', S2 = pal.sn2 || '#dbe4ee'; blob(c, x, y + 1, 9, 2, 'rgba(70,90,120,.18)'); blob(c, x, y - 5, 7, 6, S2); blob(c, x - .5, y - 5.5, 6.4, 5.4, S); blob(c, x, y - 15, 5, 4.6, S2); blob(c, x - .5, y - 15.4, 4.4, 4, S); r(c, x - 4, y - 21, 8, 3, '#d9503c'); r(c, x - 3, y - 23, 6, 2, '#a8382a'); px(c, x - 2, y - 16, '#2b2b2b'); px(c, x + 1, y - 16, '#2b2b2b'); r(c, x, y - 14, 2, 1, '#f08a3a'); r(c, x - 5, y - 11, 10, 2, '#3f6fb0'); r(c, x + 2, y - 10, 2, 4, '#3f6fb0'); px(c, x, y - 7, '#2b2b2b'); px(c, x, y - 4, '#2b2b2b'); line(c, x - 6, y - 8, x - 11, y - 12, '#7a5a40'); line(c, x + 6, y - 8, x + 11, y - 13, '#7a5a40'); };
const snowBunny = (c, x, y, pal) => { const S = pal.sn || '#fbfcfe', S2 = pal.sn2 || '#dbe4ee'; blob(c, x, y, 6, 3, S2); blob(c, x, y - .5, 5.5, 2.6, S); px(c, x - 3, y - 1, '#d9503c'); poly(c, [[x - 2, y - 2], [x - 5, y - 7], [x - 1, y - 3]], '#4f8a46'); poly(c, [[x, y - 2], [x + 1, y - 8], [x + 2, y - 3]], '#5f9a52'); };
const tsukimi = (c, x, y, w) => { r(c, x - 1, y, 16, 2, w.wd2); r(c, x, y + 2, 14, 5, w.wd); r(c, x + 4, y + 3, 6, 3, w.wd2); r(c, x + 1, y - 1, 12, 1, w.wd3); [[0, 4], [0, 7], [0, 10], [-2, 5.5], [-2, 8.5], [-4, 7]].forEach(([dy, dx]) => { blob(c, x + dx, y - 2 + dy, 1.6, 1.4, w.dg); px(c, x + dx - 1, y - 3 + dy, '#ffffff'); });
  const vx = x + 20; r(c, vx, y - 4, 6, 10, w.vase); r(c, vx + 1, y - 4, 2, 10, w.vase2); r(c, vx - 1, y - 5, 8, 1, w.vase2); for (let i = 0; i < 4; i++) { const a = -2.2 + i * .35; line(c, vx + 3, y - 5, vx + 3 + Math.cos(a) * 14, y - 5 + Math.sin(a) * 14, w.sus); blob(c, vx + 3 + Math.cos(a) * 14, y - 5 + Math.sin(a) * 14, 1.6, 1.2, w.sus2); } };
const kadomatsu = (c, x, y) => { const g = '#5f9a52', g2 = '#3f7040', g3 = '#b8d48a'; [[0, 18], [4, 22], [8, 15]].forEach(([dx, h]) => { r(c, x + dx, y - h, 4, h, g); r(c, x + dx, y - h, 1, h, g3); r(c, x + dx + 3, y - h, 1, h, g2); poly(c, [[x + dx, y - h], [x + dx + 4, y - h - 3], [x + dx + 4, y - h + 1]], '#e8f0c8'); });
  for (let i = 0; i < 6; i++) blob(c, x + 6 + Math.cos(i) * 7, y - 6 + Math.sin(i) * 2, 3, 1.6, i % 2 ? '#3d6b4a' : '#56895a'); r(c, x - 2, y - 5, 16, 6, '#d9c08a'); for (let xx = x - 1; xx < x + 14; xx += 3) r(c, xx, y - 5, 1, 6, '#b89c62'); r(c, x - 2, y - 3, 16, 1, '#8a6a3a'); px(c, x + 2, y - 7, '#d9503c'); px(c, x + 3, y - 7, '#d9503c'); };

const EXT = {}, DECO = {};
// ---------- สวน ----------
EXT.garden = (c, pal, top, bot) => {
  const gy = top + 90, se = season(), nt = night(); seasonSky(c, pal, top); gravel(c, pal, gy, bot); gardenBush(c, pal, gy);
  const w = C({ wd: '#b08754', wd2: '#8a6440', wd3: '#dcb888', dg: '#fbf6ea', vase: '#5a6a8a', vase2: '#3f4c66', sus: '#c9b07a', sus2: '#ecdcae', tub: '#8aa0b0', tub2: '#5f7484', wat: '#a6d6ea', mel: '#3f7a3a', mel2: '#7fb35a', smoke: 'rgba(240,240,240,.6)', pig: '#5f7a4a', ag: '#5a6fd6', ag2: '#b47ad6', agL: '#5f9a52' });
  if (se === 'spring') { const R = rng(17), pk = [pal.mp1 || '#f5c4d3', pal.mp3 || '#fde3ec', pal.flower || '#f2a0b4', pal.mp2 || '#e9a8bd'];
    if (MODE !== ITEMS) for (const [cx, cy, rw, rh, n] of [[22, gy + bot - 6, 22, 5, 120], [82, gy + 18, 14, 3, 40], [138, gy + bot - 4, 18, 4, 80]]) for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()); px(c, Math.round(cx + Math.cos(a) * rw * d), Math.round(cy + Math.sin(a) * rh * d), pk[i % 4]); }
    fallen(c, pal, gy, bot, 60, 3);
    // ดอกนะโนะฮะนะ (ผักกาดเหลือง) กอใหญ่ชิดขอบซ้าย
    for (let i = 0; i < 9; i++) { const x = 2 + i * 3 + (i % 2), h = 10 + (i * 5) % 7, y = gy + 4 + (i % 3) * 2; line(c, x, y + h, x + (i % 2 ? 1 : -1), y, '#5f9a52'); blob(c, x, y - 1, 1.8, 1.6, '#f2d34e'); px(c, x - 1, y - 2, '#fbe98a'); px(c, x + 1, y, '#d9a333'); if (i % 3 === 0) { px(c, x - 1, y + 4, '#7fb35a'); px(c, x + 1, y + 6, '#7fb35a'); } }
    [[38, gy + 10], [44, gy + 16], [118, gy + 16], [148, gy + 22], [104, gy + 30], [60, gy + 31]].forEach(([x, y]) => dandelion(c, x, y)); [[34, gy + 18], [36, gy + 19], [126, gy + 24], [128, gy + 23], [130, gy + 25]].forEach(([x, y]) => tsukushi(c, x, y));
    blob(c, 112, gy + 24, 2, 2, 'rgba(255,255,255,.9)'); for (let i = 0; i < 6; i++) px(c, 112 + Math.round(Math.cos(i) * 3), gy + 24 + Math.round(Math.sin(i) * 3), '#ffffff'); r(c, 112, gy + 26, 1, 5, '#6fae5c');
    SPR(c, 70, gy + 9, ['..gg..', '.gGgg.', 'gggggb', '.yggy.', '..y.y.'], { g: '#9cb04a', G: '#2b2b2b', b: '#c9a06a', y: '#8a6a3a' });
    SPR(c, 92, gy + 6, ['w.w', '.b.', 'w.w'], { w: '#fff6c8', b: '#5a4a3a' }); }
  else if (se === 'summer') { const tx = 120, ty = gy + 14; blob(c, tx + 10, ty + 8, 14, 2, pal.shade); r(c, tx, ty, 22, 8, w.tub2); r(c, tx + 1, ty, 20, 6, w.tub); r(c, tx + 2, ty + 1, 18, 2, w.wat); blob(c, tx + 11, ty + 1, 6, 4, w.mel); for (let i = -4; i < 5; i += 2) r(c, tx + 11 + i, ty - 2, 1, 5, w.mel2);
    for (let i = 0; i < 3; i++) { r(c, 12 + i * 6, gy + 4, 1, 18, '#a8875a'); } for (let i = 0; i < 10; i++) { const x = 10 + (i * 7) % 16, y = gy + 4 + i * 2; blob(c, x, y, 1.6, 1.4, w.agL); if (i % 3 === 0) blob(c, x + 2, y - 1, 2, 2, i % 2 ? w.ag : w.ag2); } r(c, 8, gy + 22, 16, 6, '#b8452f'); }
  else if (se === 'autumn') { leafPile(c, 24, gy + 16, 18, 7, nt); leafPile(c, 132, gy + 30, 14, 5, nt); fallen(c, pal, gy, bot, 60, 6); for (let i = 0; i < 5; i++) { blob(c, 60 + i * 9, gy + 32 + (i % 2) * 3, 1.4, 1.2, '#8a5a2a'); px(c, 60 + i * 9, gy + 30 + (i % 2) * 3, '#5e4630'); }
    const tw = C({ wd: '#b08754', wd2: '#8a6440', wd3: '#dcb888', dg: '#fbf6ea', vase: '#5a6a8a', vase2: '#3f4c66', sus: '#c9b07a', sus2: '#ecdcae' }); if (nt) blob(c, 116, gy + 12, 24, 8, 'rgba(255,240,190,.10)'); tsukimi(c, 104, gy + 14, tw); }
  else { const S2 = pal.sn2 || '#dbe4ee', snow = snowCover(c, pal, gy, bot, { base: .42, grow: .55, sd: 23 });
    // รอยเท้าแมวเดินออกจากฉาก
    for (let i = 0; i < 7; i++) { const x = 78 + (i % 2) * 5 - i * 2, y = gy + 7 + i * 4; if (!snow || !snow(x, y)) continue; px(c, x, y, S2); px(c, x + 1, y, S2); px(c, x - 1, y - 1, S2); px(c, x + 2, y - 1, S2); px(c, x, y + 1, mix(S2, '#9fb0c6', .4)); }
    snowman(c, 134, gy + bot - 4, pal); snowBunny(c, 30, gy + 26, pal); snowBunny(c, 46, gy + 29, pal); }
};

// ---------- ศาลเจ้า ----------
EXT.shrine = (c, pal, top, bot) => {
  const gy = top + 90, se = season(), nt = night(); seasonSky(c, pal, top); paving(c, pal, gy, bot);
  const k = C({ felt: '#d9503c', felt2: '#a8382a', felt3: '#ef7a62', leg: '#6e4a2e', um: '#d9503c', um2: '#a8382a', um3: '#f4b8a8', pole: '#8a6a4a', cup: '#efe6d2', tea: '#9fb86a', mochi: '#f4b8c8', leaf: '#5f9a52', bam: '#7bab4a', bam2: '#5a8a3a', bam3: '#a9c46a', broom: '#c9b07a', broom2: '#a8875a' });
  if (se === 'spring') { fallen(c, pal, gy, bot, 90, 7); if (MODE !== ITEMS) { const R = rng(29), pk = [pal.mp1 || '#f5c4d3', pal.mp3 || '#fde3ec', '#f2a0b4']; for (const [cx, cy, rw, rh, n] of [[18, gy + bot - 5, 20, 4, 90], [70, gy + bot - 10, 14, 3, 50], [62, gy + 10, 10, 2, 30]]) for (let i = 0; i < n; i++) { const t = R() * 6.283, d = Math.sqrt(R()); px(c, Math.round(cx + Math.cos(t) * rw * d), Math.round(cy + Math.sin(t) * rh * d), pk[i % 3]); } }
    // ม้านั่งปูผ้าแดง กับร่มกระดาษแดง (โนดะเตะงาสะ) ชาและขนมโมจิ
    const bx = 102, by = gy + Math.max(24, bot - 10); blob(c, bx + 20, by + 9, 26, 2.4, pal.shade); r(c, bx, by, 40, 3, k.felt); r(c, bx, by, 40, 1, k.felt3); r(c, bx, by + 3, 40, 2, k.felt2); [bx + 2, bx + 36].forEach(x => r(c, x, by + 5, 2, 5, k.leg)); r(c, bx + 6, by - 3, 4, 3, k.cup); r(c, bx + 6, by - 3, 4, 1, k.tea); blob(c, bx + 16, by - 1.5, 2.6, 1.6, k.mochi); blob(c, bx + 21, by - 1.5, 2.6, 1.6, k.mochi); r(c, bx + 14, by - 1, 10, 1, k.leaf);
    const ux = bx + 32, uy = Math.max(gy + 2, by - 21); r(c, ux, uy, 1, by + 8 - uy, k.pole); for (let y = 0; y < 8; y++) { const hw = Math.round(4 + y * 2.3); r(c, ux - hw, uy + y, hw * 2 + 1, 1, y % 3 === 2 ? k.um2 : k.um); } r(c, ux - 20, uy + 8, 41, 1, k.um2); for (let i = -18; i <= 18; i += 6) line(c, ux, uy, ux + i, uy + 8, k.um3); r(c, ux - 1, uy - 1, 3, 1, k.pole); }
  else if (se === 'summer') { const tx = 120; r(c, tx, gy + 2, 2, bot - 4, k.bam2); for (let i = 0; i < 12; i++) { const y = gy + 3 + i * 2, x = tx + (i % 2 ? 4 : -5); line(c, tx + 1, y, x, y + 2, k.bam); r(c, x - 1, y + 2, 2, 5, ['#d9503c', '#f2c14e', '#5aa0d6', '#7bc47f', '#b58ad6'][i % 5]); } }
  else if (se === 'autumn') { leafPile(c, 40, gy + 22, 20, 8, nt); leafPile(c, 112, gy + 14, 12, 5, nt); fallen(c, pal, gy, bot, 70, 9);
    const bx = 60; line(c, bx, gy + 26, bx + 22, gy + 4, k.broom2); line(c, bx + 1, gy + 26, bx + 23, gy + 4, k.broom); for (let i = 0; i < 9; i++) line(c, bx - 1 + i, gy + 26, bx - 6 + i * 2, gy + 33, i % 2 ? k.broom : k.broom2);
    const tw = C({ wd: '#b08754', wd2: '#8a6440', wd3: '#dcb888', dg: '#fbf6ea', vase: '#5a6a8a', vase2: '#3f4c66', sus: '#c9b07a', sus2: '#ecdcae' }); tsukimi(c, 124, gy + 24, tw); }
  else { snowCover(c, pal, gy, bot, { path: 1, banks: 1, base: .2, grow: .55, sd: 9 }); kadomatsu(c, 12, gy + 28); kadomatsu(c, 134, gy + 28);
    // เชือกผูกใบเซียมซี (โอมิกุจิ) กลางลาน
    const ox = 62; r(c, ox, gy + 8, 2, 16, '#8a6a4a'); r(c, ox + 34, gy + 8, 2, 16, '#8a6a4a'); r(c, ox, gy + 9, 36, 1, '#5e4630'); r(c, ox, gy + 14, 36, 1, '#5e4630'); for (let x = ox + 3; x < ox + 34; x += 3) { r(c, x, gy + 10, 2, 3, '#fbf6ea'); px(c, x, gy + 9, '#ffffff'); r(c, x + 1, gy + 15, 2, 3, '#fbf6ea'); } snowCap(c, pal, ox, gy + 8, 36); }
};

// ---------- ร้านสะดวกซื้อ: ยืนถือตะกร้าอยู่หน้าตู้ไอศกรีม มีป้ายลดราคาห้อยใกล้ตา ----------
EXT.konbini = (c, pal, top, bot) => {
  const gy = top + 90, nt = night(), k = C({ ceil: '#f1f2ef', grid: '#cfd5d4', str: '#8f959c' });
  r(c, 0, 0, 160, top, k.ceil); r(c, 0, top - 4, 160, 4, pal.band); r(c, 0, top - 4, 160, 1, sh(pal.band3, .8)); r(c, 0, top - 3, 160, 1, pal.band3);
  for (let y = top - 9; y > 0; y -= 7) r(c, 0, y, 160, 1, k.grid);
  // ธงสามเหลี่ยมลดราคาห้อยเป็นแนว (ใกล้ตา ใหญ่)
  const fl = [pal.b1, pal.b3, pal.b2, '#ffffff', pal.b4], fy = x => 1 + Math.round(3 * Math.sin(Math.PI * x / 160));
  for (let x = 0; x < 160; x++) px(c, x, fy(x), k.str);
  for (let i = 0; i < 11; i++) { const x = 1 + i * 15, y = fy(x + 5) + 1; if (x > 130 && x < 160 && top < 30) continue; const col = fl[i % 5]; poly(c, [[x, y], [x + 11, y], [x + 5.5, y + 11]], sh(col, .82)); poly(c, [[x, y], [x + 10, y], [x + 5, y + 10]], col); r(c, x + 3, y + 2, 5, 1, col === '#ffffff' ? pal.b1 : '#ffffff'); px(c, x + 5, y + 4, col === '#ffffff' ? pal.b1 : '#ffffff'); }
  // ป้าย POP ใหญ่ห้อยใกล้ตา (ตกขอบบน): ของประจำฤดูกับตัวเลขราคา ดาวแตก · ร้านโฆษณาของตามฤดู (ใบไม้ผลิ ดังโงะสามสี · ร้อน น้ำแข็งไส · ใบไม้ร่วง โอเด้ง · หนาว ซาลาเปา)
  const bx = 44, bw = 66, bh = Math.min(top - 6, 22), byy = top - 5 - bh, se = season(); r(c, bx, byy, bw, bh, '#b83a33'); r(c, bx + 2, byy, bw - 4, bh - 2, '#ffffff'); r(c, bx + 2, byy + bh - 6, bw - 4, 4, pal.b1);
  const oy = byy + bh - 17, ix = bx + 12, iy = oy + 6;
  if (se === 'spring') { line(c, ix - 6, iy + 5, ix + 6, iy - 4, '#c8a868'); [['#f4b8c8', -3, 2.4], ['#fbf8f0', 0, 0], ['#9cc579', 3, -2.4]].forEach(([col, dx, dy]) => { blob(c, ix + dx, iy + dy, 2.6, 2.4, sh(col, .85)); blob(c, ix + dx - .3, iy + dy - .3, 2.2, 2, col); }); }
  else if (se === 'summer') { poly(c, [[ix - 5, iy], [ix + 5, iy], [ix + 3, iy + 5], [ix - 3, iy + 5]], '#bfe3f2'); r(c, ix - 3, iy + 5, 6, 1, '#9fc4d6'); blob(c, ix, iy - 1, 5, 3.4, '#ffffff'); blob(c, ix - 1, iy - 2, 3, 2, '#e86b5a'); px(c, ix + 2, iy - 3, '#7bc47f'); }
  else if (se === 'autumn') { r(c, ix - 6, iy + 2, 12, 4, '#9aa0a6'); r(c, ix - 5, iy + 2, 10, 2, '#d9a75a'); r(c, ix, iy - 7, 1, 10, '#c8a868'); poly(c, [[ix - 2, iy - 1], [ix, iy - 5], [ix + 2, iy - 1]], '#8a7a70'); blob(c, ix + .5, iy - 6, 2, 1.6, '#f4ead0'); blob(c, ix + .5, iy + 1, 2, 1.4, '#f3d79a'); px(c, ix, iy + 1, '#f2c14e'); }
  else { blob(c, ix, iy + 1, 5, 4, '#e8e4da'); blob(c, ix - .3, iy + .6, 4.4, 3.4, '#fbfaf3'); for (let i = -2; i <= 2; i++) px(c, ix + i, iy - 2 + Math.abs(i) * .5, '#e2ddd0'); px(c, ix - 2, iy, '#ffffff'); px(c, ix + 3, iy - 4, 'rgba(255,255,255,.8)'); px(c, ix + 1, iy - 6, 'rgba(255,255,255,.6)'); }
  const dig = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
  let nx = bx + 23; for (const d of { spring: '128', summer: '298', autumn: '100', winter: '150' }[se]) { dig[d].forEach((row, yy) => [...row].forEach((b, xx) => { if (b === '1') r(c, nx + xx * 2, oy + 2 + yy * 2, 2, 2, '#b83a33'); })); nx += 8; }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(c, bx + bw - 7, oy + 4, bx + bw - 7 + Math.cos(a) * 6, oy + 4 + Math.sin(a) * 5, pal.b3); } blob(c, bx + bw - 7, oy + 4, 3.4, 3, pal.b3); r(c, bx + bw - 8, oy + 2, 2, 3, '#b83a33'); px(c, bx + bw - 8, oy + 6, '#b83a33');
  checker(c, pal, gy, bot);
  // ซ้าย: ตู้ไอศกรีมแบบนอน ฝากระจกเลื่อน มองเห็นไอศกรีมสีต่างๆ
  const f = C({ body: '#eef2f4', body2: '#cfd6db', body3: '#aab2b9', gl: '#cfe8f2', gl2: '#ffffff', in: '#e3f1f6', ic1: '#f08a5d', ic2: '#f2c8d8', ic3: '#8fcf7a', ic4: '#f7d35c', ic5: '#6fb7e0', ic6: '#7a4a2e', cone: '#d9a75a', frost: '#f6fbfd' });
  const fx = 0, fyy = gy + Math.max(9, Math.round(bot * .3)), fw = 70; blob(c, fx + fw / 2, gy + bot - 1, fw / 2 + 4, 3, pal.shade);
  r(c, fx, fyy, fw, 3, f.body3); r(c, fx, fyy, fw, 1, f.body); r(c, fx, fyy + 3, fw, 10, f.in);
  const R = rng(4); for (let i = 0; i < 18; i++) { const x = fx + 3 + (i % 9) * 7 + Math.floor(R() * 2), y = fyy + 4 + Math.floor(i / 9) * 4, t = i % 6; const col = [f.ic1, f.ic2, f.ic3, f.ic4, f.ic5, f.ic6][t];
    if (t === 0 || t === 3) { r(c, x, y, 5, 3, col); r(c, x, y, 5, 1, mix(col, '#ffffff', .4)); } else if (t === 2) { r(c, x + 1, y, 3, 3, col); r(c, x + 2, y + 3, 1, 1, f.cone); } else if (t === 5) { blob(c, x + 2, y + 1, 2, 1.6, col); poly(c, [[x, y + 2], [x + 4, y + 2], [x + 2, y + 5]], f.cone); } else { r(c, x, y + 1, 5, 2, col); r(c, x + 1, y, 3, 1, mix(col, '#ffffff', .5)); } }
  r(c, fx, fyy + 3, fw, 1, f.frost); for (let i = 0; i < 4; i++) line(c, fx + 8 + i * 17, fyy + 12, fx + 14 + i * 17, fyy + 4, 'rgba(255,255,255,.55)');
  r(c, fx + fw / 2, fyy + 3, 1, 10, f.body3); r(c, fx, fyy + 13, fw, 2, f.body3); r(c, fx, fyy + 15, fw, gy + bot - fyy - 15, f.body); r(c, fx + fw - 1, fyy, 1, gy + bot - fyy, f.body3);
  r(c, fx, fyy + 18, fw, 3, pal.band); r(c, fx, fyy + 21, fw, 1, pal.band2); for (let i = 0; i < 6; i++) blob(c, fx + 6 + i * 11, fyy + 26, 3, 1.6, mix(f.ic2, f.body, .4));
  // ขวา: ตะกร้าของเราใกล้ตา ใส่ขวดชา ข้าวปั้น ขนมปัง พุดดิ้ง
  const B = C({ tea: '#7bc47f', tea2: '#5a9a5e', tea3: '#e8f2ea', cap: '#4f8a46', on: '#fbf8f0', nori: '#2b2b2b', bun: '#e8b86a', bun2: '#c98f45', bag: '#f6efe0', pud: '#f3d79a', pud2: '#8a5a2a', pudC: '#ffffff' });
  const kx = 100, ky = gy + Math.max(8, Math.round(bot * .26)), kw = 64;
  for (let t = 0; t <= 3.14; t += .02) { px(c, kx + 14 + Math.cos(t) * 10, ky - 1 - Math.sin(t) * 8, pal.bask2); px(c, kx + 14 + Math.cos(t) * 10, ky - 2 - Math.sin(t) * 8, pal.bask); px(c, kx + 44 + Math.cos(t) * 10, ky - 1 - Math.sin(t) * 8, pal.bask2); px(c, kx + 44 + Math.cos(t) * 10, ky - 2 - Math.sin(t) * 8, pal.bask); }
  r(c, kx + 4, ky - 12, 4, 10, B.tea2); r(c, kx + 5, ky - 12, 3, 10, B.tea); r(c, kx + 5, ky - 14, 2, 2, B.cap); r(c, kx + 4, ky - 8, 4, 3, B.tea3);
  r(c, kx + 10, ky - 6, 16, 6, B.bag); r(c, kx + 12, ky - 9, 12, 4, B.bun); r(c, kx + 12, ky - 9, 12, 1, B.bun2); r(c, kx + 14, ky - 4, 8, 2, pal.b2);
  poly(c, [[kx + 28, ky], [kx + 33, ky - 9], [kx + 38, ky]], B.on); r(c, kx + 31, ky - 3, 5, 3, B.nori); r(c, kx + 29, ky - 1, 9, 1, '#e86b5a');
  // ของประจำฤดูในตะกร้า: ซากุระโมจิ · ไอติมแท่ง · มันหวานเผา · กาแฟกระป๋องร้อน
  const qx = kx + 41, qy = ky - 6;
  if (se === 'spring') { blob(c, qx + 3, qy + 3, 3.4, 2.6, '#f4b8c8'); r(c, qx, qy + 4, 7, 2, '#5f9a52'); px(c, qx + 2, qy + 2, '#fde3ec'); }
  else if (se === 'summer') { r(c, qx + 1, qy - 2, 5, 7, '#f08a6e'); r(c, qx + 1, qy - 2, 5, 2, '#f7d35c'); r(c, qx + 3, qy + 5, 1, 2, '#e8d6a8'); }
  else if (se === 'autumn') { poly(c, [[qx - 1, qy + 4], [qx + 2, qy], [qx + 7, qy + 1], [qx + 8, qy + 5]], '#8a3a6a'); px(c, qx + 3, qy + 1, '#a84a7a'); r(c, qx + 1, qy + 5, 7, 1, '#f2d7a0'); }
  else { r(c, qx + 1, qy - 1, 5, 7, '#d9503c'); r(c, qx + 1, qy - 1, 5, 1, '#c9ccd0'); r(c, qx + 1, qy + 2, 5, 1, '#f2c14e'); px(c, qx + 3, qy - 3, 'rgba(255,255,255,.7)'); }
  r(c, kx, ky, kw, gy + bot - ky, pal.bask2); r(c, kx, ky, kw, 2, pal.bask3); r(c, kx + 1, ky + 2, kw - 2, gy + bot - ky - 2, pal.bask);
  for (let y = ky + 4; y < gy + bot - 1; y += 4) for (let x = kx + 3; x < kx + kw - 3; x += 5) r(c, x, y, 3, 2, pal.bask2);
  r(c, kx + 20, ky + 4, 20, 4, '#ffffff'); r(c, kx + 22, ky + 5, 16, 2, pal.band);
  if (nt) blob(c, 80, 0, 90, 8, 'rgba(255,250,230,.06)');
};
// ---------- พื้นต่อ: ลายเดิมของฉาก ใกล้ตาช่องสูงขึ้นและกางออกจากกลางภาพ ----------
// rows(s0, ph): ขอบช่องแถวแรกที่ฉากเริ่มไว้ (แถวฉาก) และความสูงช่องเดิม → [[แถวเริ่ม, สูง, ลำดับ]] ถึงขอบล่าง (แถวฉาก)
const rows = (s0, ph, end) => { const o = []; let s = s0, h = ph, i = 0; while (s < end) { o.push([s, h, i]); s += h; i++; h = ph + Math.floor(i / 2); } return o; };
const fan = (x, s, gy, bot) => { const d = Math.max(0, (s - 90) / bot); return 80 + (x - 80) * (1 + d * .55); };
// คาเฟ่: ตารางหมากรุก 8×5 (แถว 86–90 ช่องเดียวกัน · x 0–7 = floor2)
function cafeFloor(c, pal, gy, bot) { if (MODE) return;  rows(86, 5, 90 + bot).forEach(([s, h, i]) => { const sp = 1 + Math.max(0, (s - 90) / bot) * .55; for (let y = Math.max(s, 90); y < s + h && y < 90 + bot; y++) for (let x = 0; x < SW; x++) { const u = Math.floor((80 + (x - 80) / sp) / 8); px(c, x, gy + y - 90, (u + i) % 2 ? pal.floor : pal.floor2); } }); }
// ห้องเรียน: ไม้กระดาน สูง 4 (ร่อง floor2 ที่แถว 87, 91, …) รอยต่อหัวไม้เลื่อน +2 ทุกแผ่น คาบ 26
function planks(c, pal, gy, bot) { if (MODE) return;  r(c, 0, gy, SW, bot, pal.floor); rows(87, 4, 90 + bot).forEach(([s, h, i]) => { if (s >= 90) r(c, 0, gy + s - 90, SW, 1, pal.floor2); const off = 11 + 2 * (i + 1); for (let x = off - 26 * 4; x < SW + 26 * 4; x += 26) { const xx = Math.round(fan(x, s + h / 2, gy, bot)); for (let y = Math.max(s + 1, 90); y < s + h && y < 90 + bot; y++) px(c, xx, gy + y - 90, pal.seam); } if (i % 3 === 1) for (let x = (i * 37) % 50; x < SW; x += 50) r(c, x, gy + Math.max(0, s + 2 - 90), 6 + (i % 4), 1, mix(pal.floor, pal.floor2, .5)); }); }
// พื้นหินปู/ลานกระเบื้อง: ร่องนอน grout ทุก ph แถว ร่องตั้งทุก vp (x ≡ vx) · hl = แถวไฮไลต์ใต้ร่อง
function stones(c, gy, bot, base, grout, s0, ph, vx, vp, hl, stag) { if (MODE) return;  r(c, 0, gy, SW, bot, base); rows(s0, ph, 90 + bot).forEach(([s, h, i]) => { if (s >= 90) { r(c, 0, gy + s - 90, SW, 1, grout); if (hl) r(c, 0, gy + s - 89, SW, 1, hl); } const off = stag && i % 2 ? vp / 2 : 0; for (let x = vx - vp * 8 + off; x < SW + vp * 8; x += vp) { const xx = Math.round(fan(x, s + h / 2, gy, bot)); for (let y = Math.max(s + 1, 90); y < s + h && y < 90 + bot; y++) px(c, xx, gy + y - 90, grout); } }); }
const shadow = (c, x, y, rx) => blob(c, x, y, rx, Math.max(1.4, rx / 7), 'rgba(60,45,30,.18)');
const lights = (c, x0, x1, y, col) => { for (let x = x0; x < x1; x++) px(c, x, y + Math.round(2 * Math.sin((x - x0) / (x1 - x0) * Math.PI)), '#5a4a3a'); for (let x = x0 + 3; x < x1; x += 6) { const yy = y + Math.round(2 * Math.sin((x - x0) / (x1 - x0) * Math.PI)) + 1; if (night()) blob(c, x, yy, 2.4, 2, 'rgba(255,210,130,.25)'); px(c, x, yy, night() ? '#ffe6a0' : col); } };

// ---------- คาเฟ่ ----------
EXT.cafe = (c, pal, top, bot) => {
  const gy = top + 90, se = season(), nt = night(), m = month();
  // บน: ผนังลายเส้นตั้งต่อ บัวเพดานไม้ คานเพดาน ชั้นวางสูงมีของประจำฤดู ไฟประดับ
  r(c, 0, 0, SW, top, pal.wall); for (let x = -10 * Math.ceil(SIDE / 10); x < SW + SIDE; x += 10) r(c, x + 9, 0, 1, top, pal.wall2);
  r(c, 0, 0, SW, 4, pal.trim); r(c, 0, 4, SW, 1, sh(pal.trim, .8)); for (let x = 6 - 30 * Math.ceil(SIDE / 30); x < SW + SIDE; x += 30) { r(c, x, 0, 8, 5, sh(pal.trim, .9)); r(c, x, 5, 8, 1, sh(pal.trim, .7)); }
  const sy = top - 9; r(c, 96, sy, 58, 2, pal.shelf); r(c, 96, sy + 2, 58, 1, sh(pal.shelf, .75)); [100, 148].forEach(x => { r(c, x, sy + 3, 2, 3, pal.shelf); });
  const k = C({ vase: '#5a7fa8', vase2: '#3f5f85', sak: '#f5c4d3', sak2: '#e9a8bd', br: '#7a5a40', gl: '#d8eef6', gl2: '#a9d0e2', glR: '#d9503c', tz: '#9fd0ef', kaki: '#e8873a', kaki2: '#c96a26', pk: '#e8873a', pk2: '#c96a26', st: '#5f9a52', wr: '#3f7a4a', wr2: '#5f9a5a', rb: '#d9503c', mochi: '#f6f3ea', dai: '#f08a3a' });
  if (se === 'spring') { r(c, 106, sy - 6, 5, 6, k.vase); r(c, 107, sy - 6, 1, 6, sh(k.vase, 1.2)); line(c, 108, sy - 6, 102, sy - 16, k.br); line(c, 108, sy - 6, 116, sy - 15, k.br); line(c, 108, sy - 7, 110, sy - 19, k.br); [[102, sy - 16], [104, sy - 13], [116, sy - 15], [114, sy - 12], [110, sy - 19], [109, sy - 15], [100, sy - 14], [118, sy - 13]].forEach(([x, y], i) => { blob(c, x, y, 1.6, 1.4, i % 2 ? k.sak : k.sak2); px(c, x, y, '#fff3c0'); }); r(c, 124, sy - 3, 14, 3, '#f4efe6'); [126, 130, 134].forEach(x => { blob(c, x + 1, sy - 4, 1.8, 1.4, '#f4b8c8'); px(c, x, sy - 3, '#5f9a52'); }); }
  else if (se === 'summer') { for (const [fx, col] of [[108, k.glR], [124, '#3f7fc4'], [140, '#5f9a52']]) { const fy = 6; r(c, fx + 2, 5, 1, 2, '#5a4a3a'); blob(c, fx + 2.5, fy + 3, 3.6, 3, k.gl2); blob(c, fx + 2.5, fy + 2.6, 3, 2.4, k.gl); r(c, fx + 1, fy + 2, 1, 1, col); r(c, fx + 3, fy + 3, 2, 1, col); r(c, fx + 2, fy + 6, 1, 2, '#5a4a3a'); r(c, fx + 1, fy + 8, 3, Math.min(7, sy - fy - 9), k.tz); }
    r(c, 128, sy - 7, 8, 7, '#bfe3f2'); r(c, 129, sy - 6, 6, 5, '#e6f6fc'); blob(c, 132, sy - 8, 4, 2.4, '#ffffff'); r(c, 131, sy - 10, 2, 2, '#d9503c'); }
  else if (se === 'autumn') { for (let i = 0; i < 2; i++) { const hx = 104 + i * 12; r(c, hx + 2, 5, 1, sy - 6 - 5 - 12, '#8a6a3a'); for (let j = 0; j < 5; j++) { blob(c, hx + 2.5, sy - 16 + j * 3 - 6, 2, 1.4, j % 2 ? k.kaki : k.kaki2); } }
    [[130, sy - 3, 4], [138, sy - 3, 3], [144, sy - 2, 2.4]].forEach(([x, y, rr]) => { blob(c, x, y, rr, rr * .8, k.pk2); blob(c, x - .4, y - .4, rr - .6, rr * .7, k.pk); r(c, x - .5, y - rr * .8 - 1, 1, 2, k.st); }); }
  else { if (m === 12) { blob(c, 114, sy - 7, 6, 6, k.wr2); blob(c, 114, sy - 7, 3, 3, pal.wall); for (let a = 0; a < 6.28; a += .9) px(c, Math.round(114 + Math.cos(a) * 5), Math.round(sy - 7 + Math.sin(a) * 5), k.rb); r(c, 112, sy - 1, 4, 2, k.rb); }
    else { r(c, 108, sy - 3, 14, 3, '#d9c08a'); blob(c, 115, sy - 6, 6, 2.6, '#e8e4da'); blob(c, 115, sy - 6.4, 5.4, 2.2, k.mochi); blob(c, 115, sy - 9.5, 4.4, 2, '#e8e4da'); blob(c, 115, sy - 9.8, 3.8, 1.6, k.mochi); blob(c, 115, sy - 12.4, 2.2, 1.8, k.dai); px(c, 116, sy - 14, '#5f9a52'); }
    for (let i = 0; i < 4; i++) { const x = 128 + i * 6, y = sy - 8 + (i % 2) * 3; px(c, x, y, '#ffffff'); px(c, x - 1, y, '#e8eef4'); px(c, x + 1, y, '#e8eef4'); px(c, x, y - 1, '#e8eef4'); px(c, x, y + 1, '#e8eef4'); } }
  lights(c, 4, 90, 7, ['#f2c14e', '#e8735a', '#7bc47f', '#5aa0d6'][['spring', 'summer', 'autumn', 'winter'].indexOf(se)]);
  // ล่าง: พื้นหมากรุกต่อ · ป้ายเมนูกระดานดำตั้งพื้น (รูปเมนูประจำฤดู) · ของประจำฤดู · พรมหน้าเคาน์เตอร์
  cafeFloor(c, pal, gy, bot);
  const bx = 14, by = gy + 6; shadow(c, bx + 9, by + 22, 12); poly(c, [[bx, by + 22], [bx + 3, by], [bx + 15, by], [bx + 18, by + 22]], pal.frame); r(c, bx + 4, by + 2, 10, 15, pal.board); r(c, bx + 2, by + 18, 14, 1, pal.frame);
  r(c, bx + 5, by + 3, 8, 1, pal.chalk); r(c, bx + 5, by + 14, 6, 1, pal.chalk); r(c, bx + 5, by + 16, 4, 1, sh(pal.chalk, .8));
  const ic = bx + 9, iy = by + 9;
  if (se === 'spring') { r(c, ic - 2, iy - 1, 5, 5, '#f5c4d3'); r(c, ic - 2, iy - 2, 5, 1, '#ffffff'); r(c, ic + 3, iy, 1, 2, '#f5c4d3'); px(c, ic, iy - 4, '#f2a0b4'); }
  else if (se === 'summer') { poly(c, [[ic - 3, iy - 1], [ic + 4, iy - 1], [ic + 2, iy + 4], [ic - 1, iy + 4]], '#bfe3f2'); blob(c, ic + .5, iy - 2, 3.2, 2, '#ffffff'); r(c, ic - 1, iy - 3, 3, 1, '#e86b5a'); }
  else if (se === 'autumn') { poly(c, [[ic - 3, iy + 4], [ic, iy - 3], [ic + 3, iy + 4]], '#c99a62'); for (let y = iy - 2; y < iy + 4; y += 2) r(c, ic - 2, y, 5, 1, '#a8703a'); px(c, ic, iy - 4, '#e8873a'); }
  else { r(c, ic - 2, iy, 5, 4, '#ffffff'); r(c, ic + 3, iy + 1, 1, 2, '#ffffff'); r(c, ic - 1, iy - 1, 3, 1, '#c99a62'); px(c, ic - 1, iy - 3, '#ffffff'); px(c, ic + 1, iy - 4, '#ffffff'); }
  if (se === 'spring') { const px0 = 128, py0 = gy + 10; shadow(c, px0 + 8, py0 + 14, 10); r(c, px0, py0 + 5, 16, 9, pal.pot); r(c, px0, py0 + 5, 16, 2, pal.potR); r(c, px0 + 12, py0 + 7, 2, 7, pal.pot2); for (let i = 0; i < 5; i++) { const x = px0 + 2 + i * 3; line(c, x + 1, py0 + 5, x + (i % 2), py0 - 2, pal.stem); blob(c, x + (i % 2), py0 - 3, 1.6, 2, ['#e86b5a', '#f2c14e', '#f28aa0', '#ffffff', '#e86b5a'][i]); } }
  else if (se === 'summer') { const fx = 126, fy = gy + 4; shadow(c, fx + 8, fy + 24, 9); r(c, fx + 7, fy + 10, 2, 13, pal.metal2); r(c, fx + 3, fy + 22, 10, 2, pal.metal2); blob(c, fx + 8, fy + 5, 7, 7, pal.metal2); blob(c, fx + 8, fy + 5, 6, 6, '#e8eef2'); for (let a = 0; a < 6.28; a += 1.57) line(c, fx + 8, fy + 5, fx + 8 + Math.cos(a + .4) * 5, fy + 5 + Math.sin(a + .4) * 5, '#9fd0ef'); blob(c, fx + 8, fy + 5, 1.4, 1.4, pal.metal2); }
  else if (se === 'autumn') { leafPile(c, 138, gy + 24, 12, 4, nt); [[126, gy + 16, 4], [134, gy + 18, 3]].forEach(([x, y, rr]) => { shadow(c, x, y + rr, rr + 1); blob(c, x, y, rr, rr * .8, '#c96a26'); blob(c, x - .4, y - .4, rr - .6, rr * .7, '#e8873a'); r(c, x, y - rr, 1, 2, '#5f7a4a'); }); }
  else { const hx = 124, hy = gy + 8; shadow(c, hx + 9, hy + 20, 11); r(c, hx, hy + 4, 18, 16, '#d0d6da'); r(c, hx + 1, hy + 5, 16, 14, '#e8ecee'); r(c, hx + 3, hy + 9, 12, 7, '#3a3f46'); for (let x = hx + 4; x < hx + 14; x += 2) r(c, x, hy + 10, 1, 5, nt ? '#ff9a4a' : '#ff8a3c'); blob(c, hx + 9, hy + 12, 6, 4, 'rgba(255,150,80,.25)');
    r(c, hx + 4, hy - 1, 10, 5, '#5b6168'); r(c, hx + 5, hy - 2, 8, 1, '#868d93'); r(c, hx + 13, hy, 3, 1, '#5b6168'); px(c, hx + 9, hy - 4, 'rgba(255,255,255,.8)'); px(c, hx + 8, hy - 6, 'rgba(255,255,255,.6)'); }
  const mx = 54, my = gy + bot - 8; r(c, mx, my, 52, 6, sh(pal.bed, .85)); r(c, mx + 1, my + 1, 50, 4, pal.bed); for (let x = mx + 4; x < mx + 50; x += 6) r(c, x, my + 2, 3, 2, pal.bed3);
  if (se === 'spring') fallen(c, pal, gy, bot, 6, 4);
};

// ---------- สถานี ----------
EXT.station = (c, pal, top, bot) => {
  const gy = top + 90, se = season(), nt = night();
  // บน: ฟ้าตามฤดูเหนือหลังคาชานชาลา · หลังคาหนาต่อ (ขอบ รางน้ำ) · เสาสายไฟเหนือราง สายไฟมีนกกระจอกเกาะ
  seasonSky(c, pal, top - 6);
  const P = C({ pole: '#8b8590', wire: '#4a4650' }); for (const x of SIDE ? [-62, 28, 118, 208] : [28, 118]) { r(c, x, 0, 2, top - 6, P.pole); r(c, x - 6, 4, 14, 2, P.pole); r(c, x - 5, 6, 1, 2, P.pole); r(c, x + 6, 6, 1, 2, P.pole); }
  for (const y of [5, 11]) for (let x = -SIDE; x < SW + SIDE; x++) px(c, x, y + Math.round(2 * Math.sin(((x + 132) % 90) / 90 * Math.PI)), P.wire);
  if (!nt) { const sp = C({ b: '#8a6a4a', b2: '#c9a679', w: '#efe6d2', k: '#2b2b2b' }); [[52, 0], [57, 1], [61, 1], [72, 2]].forEach(([x], i) => { const y = 5 + Math.round(2 * Math.sin(((x + 42) % 90) / 90 * Math.PI)) - 3; SPR(c, x, y, ['.bb.', 'bkbb', 'wbbb', '.ww.'], { b: sp.b, k: sp.k, w: sp.w }); px(c, x + (i % 2 ? 3 : 0), y + 2, sp.b2); }); }
  r(c, 0, top - 6, SW, 6, pal.roof); r(c, 0, top - 6, SW, 1, sh(pal.roof, 1.25)); r(c, 0, top - 4, SW, 1, pal.roof2); for (let x = 4 - 16 * Math.ceil(SIDE / 16); x < SW + SIDE; x += 16) r(c, x, top - 3, 8, 1, pal.beam);
  if (pal.sn) { r(c, 0, top - 8, SW, 2, pal.sn); for (let x = 3; x < SW; x += 7) r(c, x, top - 1 - 6 + 6, 1, 2 + (x % 3), '#e8f2fa'); }
  if (se === 'summer') for (const fx of [40, 70, 100, 130]) { r(c, fx + 2, top - 1, 1, 0, '#5a4a3a'); }
  // ล่าง: พื้นชานชาลาต่อ (แผ่นกระเบื้อง) · ป้ายโปสเตอร์เที่ยวตามฤดูบนขาตั้ง · ม้านั่ง · ของประจำฤดู
  stones(c, gy, bot, pal.plat, sh(pal.plat2, .97), 80, 10, 31, 40, null, true);
  snowCover(c, pal, gy, bot, { banks: 1, base: .05, grow: .25, sd: 3 });
  const pt = C({ fr: '#5b6168', fr2: '#868d93', paper: '#fbf8f0' }); const ax = 12, ay = gy + 4; shadow(c, ax + 12, ay + 26, 14); r(c, ax + 1, ay, 2, 26, pt.fr); r(c, ax + 21, ay, 2, 26, pt.fr); r(c, ax, ay, 24, 18, pt.fr); r(c, ax + 1, ay + 1, 22, 16, pt.paper);
  const pp = (bgc, draw) => { r(c, ax + 2, ay + 2, 20, 12, bgc); draw(ax + 2, ay + 2); r(c, ax + 3, ay + 15, 12, 1, '#5b6168'); };
  if (se === 'spring') pp('#cfe9f7', (x, y) => { r(c, x, y + 8, 20, 4, '#b9dc95'); [[5, 5], [14, 4]].forEach(([dx, dy]) => { r(c, x + dx, y + dy + 3, 1, 4, '#7a5a40'); blob(c, x + dx, y + dy + 1, 3.4, 2.4, '#f5c4d3'); blob(c, x + dx + .5, y + dy + 1, 2, 1.4, '#fde3ec'); }); });
  else if (se === 'summer') pp('#7fc4e8', (x, y) => { r(c, x, y + 7, 20, 5, '#4f8fd6'); r(c, x, y + 7, 20, 1, '#ffffff'); blob(c, x + 15, y + 3, 2.6, 2.6, '#ffd987'); r(c, x + 3, y + 9, 6, 1, '#f2e2b0'); });
  else if (se === 'autumn') pp('#f0d9b0', (x, y) => { blob(c, x + 6, y + 6, 6, 4, '#d9503c'); blob(c, x + 14, y + 5, 5, 4, '#e8873a'); r(c, x + 9, y + 7, 2, 4, '#d9503c'); r(c, x + 9, y + 4, 3, 1, '#3a3434'); r(c, x, y + 10, 20, 2, '#a99360'); });
  else pp('#dce8f2', (x, y) => { poly(c, [[x + 2, y + 11], [x + 10, y + 2], [x + 18, y + 11]], '#c9d6e0'); poly(c, [[x + 7, y + 6], [x + 10, y + 2], [x + 13, y + 6]], '#ffffff'); r(c, x + 13, y + 7, 4, 3, '#d9503c'); r(c, x + 14, y + 8, 2, 1, '#ffffff'); });
  const bx = 104, by = gy + 12; shadow(c, bx + 18, by + 12, 20); r(c, bx, by, 36, 3, pal.seat2); r(c, bx, by, 36, 1, pal.seat3); r(c, bx, by - 7, 36, 6, pal.seat); r(c, bx, by - 7, 36, 1, pal.seat3); for (let x = bx + 9; x < bx + 36; x += 9) r(c, x, by - 7, 1, 10, pal.seat2); [bx + 2, bx + 32].forEach(x => r(c, x, by + 3, 2, 8, pal.pil2));
  if (se === 'summer') { r(c, bx + 6, by - 3, 6, 3, '#f2c14e'); r(c, bx + 7, by - 5, 4, 2, '#7bc47f'); blob(c, bx + 26, by - 2, 3, 1.6, '#e8eef2'); r(c, bx + 25, by - 5, 2, 3, '#9fd0ef'); }
  else if (se === 'winter') { r(c, bx + 8, by - 3, 8, 3, '#d9503c'); r(c, bx + 9, by - 4, 6, 1, '#ffffff'); r(c, bx + 22, by - 4, 4, 4, '#c9a06a'); px(c, bx + 24, by - 6, 'rgba(255,255,255,.7)'); }
  else if (se === 'spring') { r(c, bx + 8, by - 5, 10, 5, '#f4efe6'); r(c, bx + 8, by - 5, 10, 1, '#d9503c'); r(c, bx + 10, by - 3, 6, 2, '#e8b86a'); }
  else { r(c, bx + 8, by - 4, 9, 4, '#8a5a2a'); r(c, bx + 9, by - 3, 7, 2, '#c99a62'); }
  if (se === 'autumn') { fallen(c, pal, gy, bot, 24, 2); for (let i = 0; i < 12; i++) { const R = rng(i + 40)(); px(c, 40 + Math.floor(R * 60), gy + 6 + i * 2, '#f2c14e'); } }
  if (se === 'spring') fallen(c, pal, gy, bot, 30, 2);
  if (pal.sn) { const sx = 70, sy = gy + 26; line(c, sx, sy, sx + 10, sy - 14, '#8a6a4a'); r(c, sx - 3, sy, 8, 4, '#d9503c'); r(c, sx - 3, sy, 8, 1, '#ef7a62'); }
};

// ---------- ห้องเรียน ----------
EXT.classroom = (c, pal, top, bot) => {
  const gy = top + 90, se = season(), nt = night();
  // บน: ผนังต่อ เพดานแผ่นฝ้ากับไฟนีออน ลำโพงประกาศ กรอบคติประจำห้อง (学級目標) ของประดับตามฤดู
  r(c, 0, 0, SW, top, pal.wall); r(c, 0, 0, SW, 6, '#f6f3ec'); for (let x = -20 * Math.ceil(SIDE / 20); x < SW + SIDE; x += 20) r(c, x, 0, 1, 6, '#e2ddd2'); r(c, 0, 6, SW, 1, pal.trim);
  for (const x of SIDE ? [-80, -30, 20, 70, 120, 170, 220] : [20, 70, 120]) { r(c, x, 1, 22, 3, nt ? '#fffbe8' : '#ffffff'); r(c, x, 4, 22, 1, '#d6dbdb'); }
  r(c, 6, 9, 9, 8, '#d8d3ca'); r(c, 7, 10, 7, 6, '#bdb6aa'); for (let y = 11; y < 16; y += 2) r(c, 8, y, 5, 1, '#8f8a80');
  const str = (y0, n, cols, shape) => { for (let x = 0; x < SW; x++) px(c, x, y0 + Math.round(2 * Math.sin(x / 26 * Math.PI) ** 2), '#8a7a6a'); for (let i = 0; i < n; i++) { const x = 4 + i * Math.floor(SW / n), y = y0 + 1 + Math.round(2 * Math.sin(x / 26 * Math.PI) ** 2); shape(x, y, cols[i % cols.length], i); } };
  const dy0 = 7; if (se === 'spring') { str(dy0, 12, ['#f5c4d3', '#ffffff', '#fde3ec', '#f2a0b4'], (x, y, col) => { blob(c, x + 2, y + 2, 2.6, 2.4, col); px(c, x + 2, y + 2, '#f2d36b'); }); }
  else if (se === 'summer') { str(dy0, 14, ['#d9503c', '#f2c14e', '#5aa0d6', '#7bc47f', '#b58ad6'], (x, y, col, i) => { r(c, x + 1, y, 3, 5 + (i % 3), col); px(c, x + 2, y, sh(col, .8)); }); }
  else if (se === 'autumn') { str(dy0, 16, ['#d9503c', '#ffffff', '#3f6fb0', '#f2c14e', '#4f8a46', '#e8873a'], (x, y, col, i) => { r(c, x, y, 6, 4, col); if (i % 3 === 1) blob(c, x + 3, y + 2, 1.2, 1.2, '#d9503c'); else if (i % 3 === 2) r(c, x, y + 1, 6, 1, '#ffffff'); }); }
  else { for (let x = 0; x < SW; x++) px(c, x, dy0, '#8a7a6a'); for (const [i, x] of [[0, 20], [1, 32], [2, 44], [3, 108], [4, 120]].map(([i, x]) => [i, x])) { const y = dy0 + 1; r(c, x, y, 9, 15, '#e8e2d2'); r(c, x, y, 8, 14, '#fbf8f0'); r(c, x + 2, y - 1, 1, 2, '#d9503c');
    const st = [['.x..', 'xxx.', '.x..', '.xx.', 'x.x.'], ['xxx.', '..x.', '.xx.', 'x...', 'xxx.'], ['.x..', 'x.x.', 'xxx.', 'x.x.', 'x.x.']][i % 3]; st.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === 'x') r(c, x + 2 + xx, y + 2 + yy * 2, 1, 2, '#2b2b2b'); })); r(c, x + 1, y + 12, 2, 1, '#2b2b2b'); r(c, x + 5, y + 12, 1, 1, '#d9503c'); } }
  const fx = 56, fy = Math.min(top - 15, 13), fw = 48; r(c, fx, fy, fw, 13, pal.boardF2); r(c, fx + 1, fy + 1, fw - 2, 11, '#fbf8f0'); for (let i = 0; i < 4; i++) { r(c, fx + 5 + i * 10, fy + 4, 6, 5, i % 2 ? '#3a3434' : '#4a4444'); r(c, fx + 6 + i * 10, fy + 5, 4, 3, '#fbf8f0'); r(c, fx + 7 + i * 10, fy + 5, 2, 3, i % 2 ? '#3a3434' : '#4a4444'); } r(c, fx + 2, fy + 1, 2, 2, '#d9503c');
  // ล่าง: พื้นไม้ต่อ · โต๊ะนักเรียนแถวหน้า (มุมบนเห็นของบนโต๊ะตามฤดู) · กระเป๋านักเรียน
  planks(c, pal, gy, bot);
  const desk = (x, y, w) => { shadow(c, x + w / 2, y + 24, w / 2 + 2); poly(c, [[x + 3, y], [x + w - 3, y], [x + w, y + 6], [x, y + 6]], pal.desk2); poly(c, [[x + 3, y], [x + w - 3, y], [x + w - 1, y + 5], [x + 1, y + 5]], pal.desk); r(c, x + 3, y, w - 6, 1, pal.desk3); r(c, x, y + 6, w, 2, pal.desk2);
    r(c, x + 2, y + 8, w - 4, 5, pal.metal2); r(c, x + 3, y + 8, w - 6, 4, '#8a9098'); r(c, x + 4, y + 9, w - 8, 2, '#6b7178'); [x + 2, x + w - 4].forEach(xx => r(c, xx, y + 13, 2, 20, pal.metal)); r(c, x + w - 5, y + 9, 3, 1, pal.metal); };
  const d1x = 2, d1y = gy + 12, d2x = 116, d2y = gy + 12; desk(d1x, d1y, 42); desk(d2x, d2y, 42);
  const k = C({ rb: '#c0453a', rb2: '#8a2a22', rb3: '#e86b5a', rbK: '#2f3438', rbK2: '#4a5058', pot: '#5aa0d6', pot2: '#3f7fc4', vine: '#5f9a52', ag: '#5a6fd6', ag2: '#b47ad6', bot: '#9fd0ef', ink: '#2b2b2b', paper: '#fbf8f0', wt: '#8a8f96', cap: '#d9503c', capW: '#ffffff', book: '#5aa0d6', book2: '#f2c14e' });
  if (se === 'spring') { r(c, d1x + 4, d1y - 3, 10, 3, k.book); r(c, d1x + 5, d1y - 5, 9, 2, k.book2); r(c, d1x + 18, d1y - 2, 7, 2, '#7bc47f');
    const bx = d2x + 40, by = d2y + 8; r(c, bx + 6, by - 2, 1, 2, pal.metal); r(c, bx, by, 14, 10, k.rb2); r(c, bx + 1, by, 12, 9, k.rb); r(c, bx + 1, by, 12, 3, k.rb3); r(c, bx + 6, by + 3, 2, 2, '#f2c14e'); r(c, bx + 2, by - 2, 2, 3, k.rb2); r(c, bx + 10, by - 2, 2, 3, k.rb2); }
  else if (se === 'summer') { const px0 = d1x + 6, py0 = d1y - 8; r(c, px0, py0, 10, 8, k.pot2); r(c, px0 + 1, py0, 8, 7, k.pot); r(c, px0 + 4, py0 - 12, 1, 12, '#a8875a'); for (let i = 0; i < 8; i++) { const yy = py0 - 11 + i * 1.5; px(c, px0 + 4 + (i % 2 ? 1 : -1), yy, k.vine); if (i % 3 === 0) { blob(c, px0 + 4 + (i % 2 ? 3 : -3), yy, 1.8, 1.6, i % 2 ? k.ag : k.ag2); px(c, px0 + 4 + (i % 2 ? 3 : -3), yy, '#ffffff'); } }
    r(c, d2x + 6, d2y - 7, 4, 7, k.bot); r(c, d2x + 7, d2y - 9, 2, 2, '#5b6168'); r(c, d2x + 14, d2y - 4, 10, 4, k.paper); r(c, d2x + 15, d2y - 3, 4, 2, '#7bc47f'); }
  else if (se === 'autumn') { const cx = d1x + 8, cy = d1y - 4; blob(c, cx + 3, cy, 4, 2.4, k.cap); r(c, cx - 1, cy + 1, 9, 2, k.cap); r(c, cx + 4, cy - 2, 4, 3, k.capW); r(c, d1x + 18, d1y - 2, 8, 2, '#f2c14e');
    [[d2x + 8, d2y - 3, '#8a5a2a'], [d2x + 12, d2y - 2, '#a8703a'], [d2x + 16, d2y - 3, '#8a5a2a']].forEach(([x, y, col]) => { blob(c, x, y, 1.6, 1.4, col); px(c, x, y - 2, '#5e4630'); }); r(c, d2x + 20, d2y - 4, 6, 4, '#d9503c'); }
  else { r(c, d1x + 3, d1y - 2, 24, 2, '#2b2b2b'); r(c, d1x + 4, d1y - 2, 15, 2, k.paper); r(c, d1x + 6, d1y - 2, 1, 1, k.ink); r(c, d1x + 9, d1y - 2, 3, 1, k.ink); r(c, d1x + 14, d1y - 2, 2, 1, k.ink); r(c, d1x + 4, d1y - 3, 15, 1, k.wt); r(c, d1x + 21, d1y - 3, 5, 3, '#3a3f46'); r(c, d1x + 22, d1y - 2, 3, 1, '#2b2b2b'); line(c, d1x + 20, d1y - 1, d1x + 25, d1y - 6, '#c9a06a'); px(c, d1x + 25, d1y - 6, '#2b2b2b');
    r(c, d2x + 6, d2y - 3, 8, 3, '#fbf8f0'); r(c, d2x + 7, d2y - 4, 6, 1, '#d9503c'); r(c, d2x + 16, d2y - 4, 6, 4, '#f2c14e'); r(c, d2x + 17, d2y - 3, 4, 1, '#ffffff'); }
  if (nt && !MODE) { r(c, 0, gy, SW, bot, 'rgba(20,24,40,.12)'); }
};

// ---------- ออนเซ็น ----------
EXT.onsen = (c, pal, top, bot) => {
  const gy = top + 90, se = season(), nt = night(), m = month();
  seasonSky(c, pal, top);
  // ไอน้ำจากปล่องไฟอิฐ (ปล่องอยู่ x≈46 ในฉาก) ลอยขึ้นต่อในฟ้า หนาวไอหนากว่า
  const R = rng(5), thick = se === 'winter' ? 1.4 : 1; for (let i = 0; i < 9; i++) { const y = top - 3 - i * 3.2, x = 48 + Math.sin(i * .8) * 3 + i * .9, rr = (2.2 + i * .45) * thick; if (y > 0) { blob(c, x, y, rr, rr * .7, nt ? 'rgba(210,220,240,.32)' : 'rgba(255,255,255,.55)'); blob(c, x - .6, y - .4, rr * .6, rr * .45, nt ? 'rgba(230,235,250,.35)' : 'rgba(255,255,255,.7)'); } }
  // ล่าง: หินปูต่อ · ถังไม้กับขันอาบน้ำซ้อน เก้าอี้ไม้ · ผ้าขนหนู · ของประจำฤดู (ใบโชบุ/ส้มยูซุ/โคมหิ่งห้อย/ใบไม้)
  stones(c, gy, bot, pal.stone3, pal.stone2, 87, 5, 4, 10, null, false);
  snowCover(c, pal, gy, bot, { path: 1, px: 84, banks: 1, base: .3, grow: .55, sd: 21 });
  const k = C({ tub: '#c79b6b', tub2: '#a8784e', tub3: '#dcb888', hoop: '#6e5a48', buc: '#f2c14e', buc2: '#d9a333', buc3: '#f7d35c', stool: '#c79b6b', towel: '#ffffff', towel2: '#dfe7ee', geta: '#c9a06a', geta2: '#8a6440', hana: '#2f4f86', iris: '#4f8a46', iris2: '#3f7040', yuzu: '#f2c14e', yuzu2: '#d9a333', wat: '#8fd0d6', wat2: '#bfe8ea' });
  const tx = 14, ty = gy + 10; shadow(c, tx + 12, ty + 16, 14); r(c, tx, ty, 24, 15, k.tub2); r(c, tx + 1, ty, 22, 14, k.tub); for (let x = tx + 3; x < tx + 24; x += 4) r(c, x, ty + 1, 1, 13, k.tub2); r(c, tx, ty + 3, 24, 1, k.hoop); r(c, tx, ty + 11, 24, 1, k.hoop); r(c, tx, ty, 24, 2, k.tub3); r(c, tx + 1, ty, 22, 1, mix(k.tub3, '#ffffff', .3));
  if (se === 'spring' || m === 5) { r(c, tx + 2, ty, 20, 2, k.wat); for (let i = 0; i < 7; i++) { line(c, tx + 4 + i * 3, ty + 1, tx + 1 + i * 3 + (i % 2) * 6, ty - 10 - (i % 3) * 2, i % 2 ? k.iris : k.iris2); } }
  else if (se === 'winter') { r(c, tx + 2, ty, 20, 2, k.wat); [[5, 0], [10, -1], [15, 0], [19, -1], [8, -2], [14, -3]].forEach(([dx, dy]) => { blob(c, tx + dx, ty + dy, 2, 1.8, k.yuzu2); blob(c, tx + dx - .3, ty + dy - .3, 1.6, 1.4, k.yuzu); px(c, tx + dx - 1, ty + dy - 1, '#fff3c0'); }); if (!nt) for (let i = 0; i < 3; i++) blob(c, tx + 6 + i * 6, ty - 6 - i * 2, 2.4, 1.4, 'rgba(255,255,255,.55)'); }
  else if (se === 'summer') { r(c, tx + 2, ty, 20, 2, k.wat); blob(c, tx + 12, ty - 3, 6, 4, '#3f7a3a'); for (let i = -4; i <= 4; i += 2) r(c, tx + 12 + i, ty - 6, 1, 6, '#7fb35a'); }
  else { leafPile(c, tx + 12, ty + 1, 10, 3, nt); }
  const bx = 46, by = gy + 16; shadow(c, bx + 8, by + 9, 10); for (let i = 0; i < 3; i++) { r(c, bx + i, by - i * 3, 14 - i * 2, 3, k.buc2); r(c, bx + i, by - i * 3, 14 - i * 2, 1, k.buc3); r(c, bx + 1 + i, by + 1 - i * 3, 12 - i * 2, 1, k.buc); } r(c, bx, by + 3, 14, 4, k.buc2); r(c, bx + 1, by + 3, 12, 3, k.buc);
  const sx = 64, sy = gy + 18; shadow(c, sx + 6, sy + 7, 8); r(c, sx, sy, 12, 3, k.stool); r(c, sx, sy, 12, 1, k.tub3); r(c, sx + 1, sy + 3, 2, 4, k.tub2); r(c, sx + 9, sy + 3, 2, 4, k.tub2); r(c, sx + 2, sy - 3, 8, 3, k.towel); r(c, sx + 2, sy - 1, 8, 1, k.towel2);
  for (const gx of [102, 110]) { r(c, gx, gy + 28, 5, 3, k.geta); r(c, gx, gy + 31, 1, 1, k.geta2); r(c, gx + 4, gy + 31, 1, 1, k.geta2); px(c, gx + 2, gy + 28, k.hana); px(c, gx + 1, gy + 29, k.hana); px(c, gx + 3, gy + 29, k.hana); }
  // ขวา: ธงร้านขนมตามฤดู (ร้อน = ธงน้ำแข็งไส "氷") บนเสาไม้ + ม้านั่งเล็ก
  const fxx = 134, fyy = gy + 2; r(c, fxx, fyy, 2, 30, '#8a6a4a'); shadow(c, fxx + 1, fyy + 30, 6);
  if (se === 'summer') { r(c, fxx + 2, fyy + 1, 14, 16, '#ffffff'); r(c, fxx + 2, fyy + 13, 14, 4, '#5aa0d6'); for (let x = fxx + 2; x < fxx + 16; x += 4) px(c, x + 1, fyy + 12, '#5aa0d6'); r(c, fxx + 6, fyy + 3, 6, 1, '#d9503c'); r(c, fxx + 8, fyy + 3, 2, 8, '#d9503c'); r(c, fxx + 5, fyy + 6, 3, 1, '#d9503c'); r(c, fxx + 10, fyy + 6, 3, 1, '#d9503c'); r(c, fxx + 5, fyy + 9, 2, 1, '#d9503c'); r(c, fxx + 11, fyy + 9, 2, 1, '#d9503c'); }
  else { const fc = se === 'spring' ? '#f2a0b4' : se === 'autumn' ? '#c96a26' : '#8a2a22'; r(c, fxx + 2, fyy + 1, 12, 18, fc); r(c, fxx + 2, fyy + 1, 12, 2, '#ffffff'); r(c, fxx + 5, fyy + 5, 6, 1, '#ffffff'); r(c, fxx + 7, fyy + 5, 2, 10, '#ffffff'); r(c, fxx + 5, fyy + 10, 6, 1, '#ffffff'); blob(c, fxx + 8, fyy + 15, 2, 1.4, '#ffffff'); }
  if (se === 'summer' && nt) for (let i = 0; i < 9; i++) { const x = 20 + Math.floor(R() * 120), y = gy + 2 + Math.floor(R() * (bot - 6)); blob(c, x, y, 2.4, 2.4, 'rgba(220,255,140,.18)'); px(c, x, y, '#e6ff9a'); }
  if (se === 'autumn') fallen(c, pal, gy, bot, 30, 7); if (se === 'spring') fallen(c, pal, gy, bot, 20, 7);
  if (pal.sn) snowman(c, 116, gy + bot - 4, pal);
};

// ---------- ตลาดเช้า ----------
EXT.market = (c, pal, top, bot) => {
  const gy = top + 90, se = season(), nt = night(), m = month();
  seasonSky(c, pal, top);
  // ธงปลาคาร์ป (โคยโนโบริ) เม.ย.–พ.ค. ปลิวบนเสาเหนือตลาด · หน้าร้อนสายโคมเทศกาล · หนาวพวงเชือกปีใหม่ (ม.ค.)
  if (m === 4 || m === 5) { const px0 = 22; r(c, px0, 2, 2, top, '#e8e4da'); blob(c, px0 + 1, 2, 2, 2, '#f2c14e'); const koi = (y, col, col2, L) => { poly(c, [[px0 + 2, y], [px0 + 2 + L, y + 1], [px0 + 2 + L + 3, y - 1], [px0 + 2 + L + 3, y + 5], [px0 + 2 + L, y + 3], [px0 + 2, y + 4]], col); for (let x = px0 + 5; x < px0 + L; x += 3) px(c, x, y + 2, col2); blob(c, px0 + 4, y + 2, 1.4, 1.4, '#ffffff'); px(c, px0 + 4, y + 2, '#2b2b2b'); };
    for (let x = px0 + 2; x < px0 + 30; x++) px(c, x, 5 + (x % 2), ['#d9503c', '#f2c14e', '#5aa0d6', '#7bc47f', '#ffffff'][Math.floor((x - px0) / 6) % 5]); koi(8, '#2f3438', '#5b6168', 24); koi(15, '#d9503c', '#f08a6e', 20); koi(21, '#3f7fc4', '#7fb0e6', 16); }
  if (se === 'summer') { for (let x = 0; x < SW; x++) px(c, x, top - 15 + Math.round(3 * Math.sin(x / 40 * Math.PI) ** 2), '#5a4a3a'); for (let i = 0; i < 10; i++) { const x = 6 + i * 16, y = top - 14 + Math.round(3 * Math.sin(x / 40 * Math.PI) ** 2); if (nt) blob(c, x + 2, y + 3, 5, 4, 'rgba(255,190,100,.2)'); r(c, x, y + 1, 5, 1, '#3a3434'); r(c, x - 1, y + 2, 7, 4, nt ? '#ffd98a' : (i % 2 ? '#d9503c' : '#fbf3e3')); r(c, x, y + 6, 5, 1, '#3a3434'); r(c, x + 2, y + 3, 1, 2, nt ? '#d9503c' : (i % 2 ? '#fbf3e3' : '#d9503c')); } }
  // ล่าง: ลานกระเบื้องต่อ · ลังผัก/ผลไม้ประจำฤดูใกล้ตา ป้ายราคาเขียนมือ · จักรยานแม่บ้านจอดมีตะกร้า
  stones(c, gy, bot, pal.plaza, pal.plaza2, 86, 6, 5, 12, pal.plaza3, false);
  snowCover(c, pal, gy, bot, { path: 1, px: 72, banks: 1, base: .12, grow: .4, sd: 7 });
  const k = C({ cr: '#b98c60', cr2: '#8a6040', cr3: '#d4aa7c', tag: '#fff6c8', tagI: '#3a3434', zaru: '#dcb873', zaru2: '#b38d47' });
  const crate = (x, y, w, fill) => { shadow(c, x + w / 2, y + 12, w / 2 + 3); r(c, x, y, w, 11, k.cr2); r(c, x + 1, y + 1, w - 2, 9, k.cr); r(c, x + 1, y + 4, w - 2, 1, k.cr2); r(c, x, y, w, 1, k.cr3); fill(x, y, w); };
  const tag = (x, y, n) => { r(c, x, y, 11, 7, k.tag); r(c, x, y, 11, 1, '#d9503c'); const dg = { 1: ['010', '110', '010', '010'], 0: ['111', '101', '101', '111'], 5: ['111', '110', '001', '110'], 8: ['111', '111', '101', '111'], 3: ['111', '011', '001', '111'] }; let xx = x + 1; for (const d of String(n)) { (dg[d] || dg[0]).forEach((row, yy) => [...row].forEach((b, i) => { if (b === '1') px(c, xx + i, y + 2 + yy, k.tagI); })); xx += 3.4; } };
  const L = 10, Ry = gy + 8;
  if (se === 'spring') { crate(L, Ry, 30, (x, y) => { for (let i = 0; i < 5; i++) { const tx = x + 3 + i * 5; poly(c, [[tx, y], [tx + 2, y - 7], [tx + 4, y]], '#c9a06a'); poly(c, [[tx + 1, y], [tx + 2, y - 5], [tx + 3, y]], '#e8d6a8'); px(c, tx + 2, y - 7, '#5f9a52'); } }); tag(L + 32, Ry + 2, 300);
    crate(L + 8, Ry + 16, 26, (x, y) => { for (let i = 0; i < 9; i++) { const sx = x + 3 + (i % 5) * 4 + (i > 4 ? 2 : 0), sy = y - 1 - (i > 4 ? 2 : 0); blob(c, sx, sy, 1.8, 1.6, '#e0403c'); px(c, sx, sy - 2, '#5f9a52'); px(c, sx - 1, sy, '#ff8a80'); } }); }
  else if (se === 'summer') { crate(L, Ry, 30, (x, y) => { [[8, 0], [20, -1]].forEach(([dx, dy]) => { blob(c, x + dx, y + dy - 3, 6, 4.4, '#3f7a3a'); for (let i = -5; i <= 5; i += 2) r(c, x + dx + i, y + dy - 7, 1, 8, '#7fb35a'); px(c, x + dx - 2, y + dy - 6, '#a9d48c'); }); }); tag(L + 32, Ry + 2, 800);
    crate(L + 8, Ry + 16, 26, (x, y) => { for (let i = 0; i < 4; i++) { r(c, x + 3 + i * 6, y - 4, 4, 5, '#f2c14e'); r(c, x + 3 + i * 6, y - 4, 4, 1, '#f7d35c'); r(c, x + 2 + i * 6, y - 2, 1, 3, '#7fb35a'); r(c, x + 7 + i * 6, y - 2, 1, 3, '#5f9a52'); } }); }
  else if (se === 'autumn') { crate(L, Ry, 30, (x, y) => { for (let i = 0; i < 6; i++) { const sx = x + 4 + (i % 3) * 8 + (i > 2 ? 4 : 0), sy = y - 2 - (i > 2 ? 3 : 0); blob(c, sx, sy, 3, 2.4, '#e8873a'); blob(c, sx - .5, sy - .5, 2, 1.6, '#f2a85a'); r(c, sx - 1, sy - 3, 3, 1, '#4f7a3a'); } }); tag(L + 32, Ry + 2, 350);
    crate(L + 8, Ry + 16, 26, (x, y) => { for (let i = 0; i < 4; i++) { const sx = x + 4 + i * 6; poly(c, [[sx - 3, y - 1], [sx - 1, y - 4], [sx + 3, y - 3], [sx + 3, y]], '#8a3a6a'); px(c, sx, y - 3, '#a84a7a'); } for (let i = 0; i < 4; i++) { blob(c, x + 6 + i * 5, y - 6, 1.6, 1.4, '#8a5a2a'); px(c, x + 6 + i * 5, y - 8, '#5e4630'); } }); }
  else { crate(L, Ry, 30, (x, y) => { for (let i = 0; i < 4; i++) { const sx = x + 4 + i * 7; r(c, sx, y - 3, 3, 4, '#f4ead0'); r(c, sx - 1, y - 8, 5, 5, '#7fb35a'); r(c, sx, y - 9, 3, 1, '#5f9a52'); } }); tag(L + 32, Ry + 2, 150);
    crate(L + 8, Ry + 16, 26, (x, y) => { for (let i = 0; i < 9; i++) { const sx = x + 3 + (i % 5) * 4 + (i > 4 ? 2 : 0), sy = y - 1 - (i > 4 ? 2 : 0); blob(c, sx, sy, 2, 1.8, '#f08a3a'); px(c, sx - 1, sy - 1, '#ffb46a'); } }); }
  // จักรยานแม่บ้าน (มะมะจาริ) มีตะกร้าหน้า ใส่ถุงผัก
  const bx = 112, by = gy + 24, wh = C({ fr: '#5aa0d6', fr2: '#3f7fc4', tire: '#3a3434', rim: '#aab2b9', bk: '#c9ccd0', bag: '#fbf8f0' });
  shadow(c, bx + 16, by + 7, 18); for (const cx of [bx + 4, bx + 28]) { for (let a = 0; a < 6.28; a += .12) px(c, Math.round(cx + Math.cos(a) * 6), Math.round(by + Math.sin(a) * 6), wh.tire); for (let a = 0; a < 6.28; a += .8) line(c, cx, by, cx + Math.cos(a) * 5, by + Math.sin(a) * 5, wh.rim); }
  line(c, bx + 4, by, bx + 14, by, wh.fr); line(c, bx + 14, by, bx + 22, by - 8, wh.fr); line(c, bx + 22, by - 8, bx + 28, by, wh.fr); line(c, bx + 14, by, bx + 12, by - 9, wh.fr); line(c, bx + 4, by, bx + 12, by - 9, wh.fr2); line(c, bx + 22, by - 8, bx + 24, by - 12, wh.fr); r(c, bx + 21, by - 13, 7, 1, '#3a3434'); r(c, bx + 10, by - 11, 6, 2, '#3a3434');
  r(c, bx + 25, by - 12, 9, 7, wh.bk); for (let x = bx + 26; x < bx + 34; x += 2) r(c, x, by - 11, 1, 5, '#9aa0a6'); r(c, bx + 26, by - 17, 6, 6, wh.bag); px(c, bx + 28, by - 19, '#5f9a52'); px(c, bx + 29, by - 20, '#7fb35a'); r(c, bx + 0, by - 7, 6, 2, wh.bk);
  if (se === 'spring') fallen(c, pal, gy, bot, 18, 2); if (se === 'autumn') fallen(c, pal, gy, bot, 22, 2);
};
// อีกาบินกลับรังตอนพลบค่ำ (夕焼け小焼け) · 3 ตัวเรียงเฉียง ปีกสลับท่า
const crows = (c, x, y) => { if (tod() !== 'dusk') return; [[0, 0, 0], [9, 3, 1], [17, 1, 0]].forEach(([dx, dy, f]) => SPR(c, x + dx, y + dy, f ? ['k...k', '.k.k.', '..k..'] : ['.....', 'kk.kk', '..k..'], { k: '#2b2833' })); };
// กระดิ่งลม: แก้วใส ลายสี กระดาษห้อย
const furin = (c, x, y, col, tz) => { const g = C({ gl: '#d8eef6', gl2: '#a9d0e2', s: '#5a4a3a' }); r(c, x + 2, y, 1, 2, g.s); blob(c, x + 2.5, y + 4, 3, 2.6, g.gl2); blob(c, x + 2.5, y + 3.6, 2.4, 2, g.gl); r(c, x, y + 5, 6, 1, g.gl2); px(c, x + 1, y + 3, col); px(c, x + 3, y + 4, col); px(c, x + 1, y + 2, '#ffffff'); r(c, x + 2, y + 6, 1, 2, g.s); r(c, x + 1, y + 8, 3, 5, tz); };
const icicles = (c, x0, x1, y, sd, hm = 4) => { const R = rng(sd); for (let x = x0; x < x1; x += 2 + Math.floor(R() * 3)) { const h = 1 + Math.floor(R() * hm); r(c, x, y, 1, h, night() ? '#9fb0c8' : '#e6f4fc'); px(c, x, y, night() ? '#c3cddc' : '#ffffff'); } };
const lantern = (c, x, y, lit) => { const k = C({ red: '#d9503c', red2: '#a8382a', cap: '#3a3434' }); if (lit) blob(c, x + 2.5, y + 4, 6, 5, 'rgba(255,190,100,.22)'); r(c, x + 2, y - 2, 1, 2, k.cap); r(c, x, y, 6, 1, k.cap); r(c, x - 1, y + 1, 8, 6, lit ? '#ffcf7a' : k.red); r(c, x - 1, y + 2, 8, 1, lit ? '#f0a84a' : k.red2); r(c, x - 1, y + 5, 8, 1, lit ? '#f0a84a' : k.red2); r(c, x, y + 7, 6, 1, k.cap); if (lit) r(c, x + 1, y + 3, 4, 2, '#fff2c8'); };

// ---------- สวน: เชือกยูกิซึริบนสน (พ.ย.–มี.ค.) · ไฮเดรนเยียริมรั้ว (มิ.ย.–ส.ค.) · หิ่งห้อยหน้าร้อนกลางคืน · ฟางพันโคนสน (โคโมมากิ พ.ย.–มี.ค.) ----------
DECO.garden = (c, k, A) => {
  const m = month(), nt = night();
  if (m >= 11 || m <= 3) { const rope = C({ r: '#e0c88e', r2: '#b89c62', pole: '#7a5a40' }), ax = 124, ay = 4; r(c, ax, ay, 1, 16, rope.pole); r(c, ax - 1, ay - 1, 3, 1, rope.r2); blob(c, ax + .5, ay - 2, 1.4, 1.4, rope.r);
    [[101, 37], [106, 30], [111, 24], [117, 19], [131, 19], [137, 23], [142, 27], [146, 29], [104, 44], [139, 40]].forEach(([x, y], i) => line(c, ax, ay, x, y, i % 2 ? rope.r : rope.r2));
    const kx = 121, ky = 44; r(c, kx, ky, 7, 7, rope.r2); r(c, kx, ky, 7, 1, rope.r); for (let y = ky + 2; y < ky + 7; y += 2) r(c, kx, y, 7, 1, rope.r); r(c, kx, ky + 3, 7, 1, '#8a6a3a'); }
  if (m >= 6 && m <= 8) { const H = C({ lf: '#4f8a46', lf2: '#6fae5c', b1: '#6f8fe0', b2: '#9a7ad6', b3: '#b8c8f0', p1: '#e88ab0', p2: '#f5c4d3' });
    blob(c, 46, 66, 10, 4, H.lf); blob(c, 44, 64, 6, 3, H.lf2); [[38, 62, H.b1, H.b3], [46, 60, H.b2, H.b3], [53, 63, H.p1, H.p2], [42, 66, H.b1, H.b3]].forEach(([x, y, a, b]) => { blob(c, x, y, 3.4, 3, a); for (let i = 0; i < 6; i++) px(c, x - 2 + (i * 7) % 5, y - 2 + (i * 3) % 4, b); px(c, x - 1, y - 2, '#ffffff'); });
    if (nt) { const R = rng(9), t = (A.ms / 1000) | 0; for (let i = 0; i < 7; i++) { const x = 4 + Math.floor(R() * 40) + Math.round(Math.sin(t * .7 + i) * 2), y = 50 + Math.floor(R() * 22) + Math.round(Math.cos(t * .5 + i) * 2); if ((t + i) % 3) { blob(c, x, y, 2.2, 2.2, 'rgba(220,255,140,.22)'); px(c, x, y, '#e6ff9a'); } } } }
  crows(c, 30, 8);
};

// ---------- ศาลเจ้า: คะโดะมัตสึคู่หน้าโทริอิ (1–7 ม.ค.) · ชิโนะวะใต้โทริอิ (25–30 มิ.ย.) · โคมถวายแขวนใต้คานโทริอิ (ก.ค.–ส.ค. กลางคืนติดไฟ) · กระถางเบญจมาศ (ต.ค.–พ.ย.) ----------
DECO.shrine = c => {
  const m = month(), d = day(), nt = night(), dk = tod() === 'dusk';
  if (m === 1 && d <= 7) { const km = (x, y) => { const g = C({ g: '#5f9a52', g2: '#3f7040', g3: '#b8d48a', cut: '#e8f0c8', p: '#3d6b4a', p2: '#56895a', st: '#d9c08a', st2: '#b89c62', rp: '#8a6a3a', ume: '#e86b8a' });
      [[0, 16], [3, 20], [6, 13]].forEach(([dx, h]) => { r(c, x + dx, y - h, 3, h, g.g); r(c, x + dx, y - h, 1, h, g.g3); px(c, x + dx + 2, y - h + 2, g.g2); poly(c, [[x + dx, y - h], [x + dx + 3, y - h - 2], [x + dx + 3, y - h + 1]], g.cut); });
      for (let i = 0; i < 6; i++) blob(c, x + 4 + Math.cos(i) * 4, y - 6 + Math.sin(i) * 2, 2.2, 1.4, i % 2 ? g.p : g.p2); px(c, x + 1, y - 9, g.ume); px(c, x + 8, y - 8, g.ume); r(c, x - 1, y - 4, 12, 5, g.st); for (let xx = x; xx < x + 11; xx += 3) r(c, xx, y - 4, 1, 5, g.st2); r(c, x - 1, y - 2, 12, 1, g.rp); };
    km(3, 70); km(49, 70); }
  if (m === 6 && d >= 25) { const g = C({ a: '#6f9a4a', b: '#a9c46a', c2: '#4f7a3a' }); for (let t = 0; t < 6.283; t += .04) { const x = 32 + Math.cos(t) * 12, y = 48 + Math.sin(t) * 17; blob(c, x, y, 1.6, 1.6, Math.sin(t * 9) > 0 ? g.a : g.b); px(c, Math.round(x), Math.round(y), g.c2); } }
  if (m === 7 || m === 8) { for (const x of [21, 29, 37]) { r(c, x + 2, 28, 1, 3, '#3a3434'); lantern(c, x, 31, nt || dk); } }
  if (m === 10 || m === 11) { const K = C({ pot: '#8a6040', pot2: '#6e4a2e', lf: '#4f7a3a', y: '#f2c14e', y2: '#d9a333', w: '#fbf8f0', w2: '#e2ddd0', pu: '#a86ac9', pu2: '#86509f', st: '#b98a63' });
    r(c, 104, 70, 32, 2, K.st); r(c, 104, 72, 2, 3, K.st); r(c, 134, 72, 2, 3, K.st);
    [[107, K.y, K.y2], [115, K.w, K.w2], [123, K.pu, K.pu2], [131, K.y, K.y2]].forEach(([x, a, b]) => { r(c, x - 2, 66, 5, 4, K.pot); r(c, x - 2, 66, 5, 1, K.pot2); px(c, x - 1, 65, K.lf); px(c, x + 1, 64, K.lf); blob(c, x, 62, 3, 2.6, b); blob(c, x - .3, 61.6, 2.4, 2, a); px(c, x, 62, b); }); }
  crows(c, 64, 6);
};

// ---------- คาเฟ่: เมนูพิเศษประจำฤดูบนกระดาน (ชอล์กสี) · ของบนขอบหน้าต่างตามฤดู · ร้อนมีกระดิ่งลมที่หน้าต่าง · หนาวกระจกเป็นฝ้ามุม ----------
DECO.cafe = (c, k) => {
  const se = season(), m = month();
  const bx = 72, by = 24; r(c, bx, by, 13, 11, k.board); r(c, bx, by, 13, 1, k.chalk); r(c, bx, by + 10, 13, 1, k.chalk); r(c, bx, by, 1, 11, k.chalk); r(c, bx + 12, by, 1, 11, k.chalk); const ix = bx + 6, iy = by + 5;
  if (se === 'spring') { r(c, ix - 3, iy - 1, 5, 5, '#f5c4d3'); r(c, ix - 3, iy - 2, 5, 1, '#ffffff'); r(c, ix + 2, iy, 1, 2, '#f5c4d3'); blob(c, ix + 3, iy - 3, 1.2, 1.2, '#f2a0b4'); }
  else if (se === 'summer') { poly(c, [[ix - 4, iy - 1], [ix + 3, iy - 1], [ix + 1, iy + 4], [ix - 2, iy + 4]], '#9fd0ef'); blob(c, ix - .5, iy - 2, 3.4, 1.8, '#ffffff'); r(c, ix - 2, iy - 3, 3, 1, '#e86b5a'); px(c, ix + 1, iy - 3, '#7bc47f'); }
  else if (se === 'autumn') { poly(c, [[ix - 4, iy + 4], [ix - 1, iy - 3], [ix + 2, iy + 4]], '#d9a75a'); for (let y = iy - 2; y < iy + 4; y += 2) r(c, ix - 3, y, 5, 1, '#a8703a'); blob(c, ix - 1, iy - 4, 1.2, 1.2, '#e8873a'); }
  else { r(c, ix - 3, iy, 5, 4, '#ffffff'); r(c, ix + 2, iy + 1, 1, 2, '#ffffff'); r(c, ix - 2, iy - 1, 3, 1, '#c99a62'); px(c, ix - 2, iy - 3, '#ffffff'); px(c, ix, iy - 4, '#ffffff'); }
  const sx = 18, sy = 47;
  if (se === 'spring') { r(c, sx + 2, sy - 6, 4, 6, '#5a7fa8'); line(c, sx + 4, sy - 6, sx - 1, sy - 14, '#7a5a40'); line(c, sx + 4, sy - 6, sx + 9, sy - 13, '#7a5a40'); [[sx - 1, sy - 14], [sx + 1, sy - 11], [sx + 9, sy - 13], [sx + 7, sy - 10], [sx + 4, sy - 12]].forEach(([x, y], i) => { blob(c, x, y, 1.5, 1.3, i % 2 ? '#f5c4d3' : '#e9a8bd'); }); }
  else if (se === 'summer') { furin(c, 30, 7, '#d9503c', '#9fd0ef'); r(c, sx, sy - 6, 6, 6, '#bfe3f2'); r(c, sx + 1, sy - 5, 4, 2, '#f08a6e'); r(c, sx + 3, sy - 9, 1, 3, '#7bc47f'); }
  else if (se === 'autumn') { blob(c, sx + 3, sy - 3, 3.4, 2.8, '#c96a26'); blob(c, sx + 2.6, sy - 3.4, 2.8, 2.2, '#e8873a'); r(c, sx + 3, sy - 7, 1, 2, '#5f7a3a'); blob(c, sx + 10, sy - 2, 2, 1.8, '#e8873a'); }
  else { if (m === 1) { r(c, sx - 1, sy - 2, 12, 2, '#d9c08a'); blob(c, sx + 5, sy - 4, 5, 2, '#e8e4da'); blob(c, sx + 5, sy - 4.4, 4.4, 1.6, '#fbf8f0'); blob(c, sx + 5, sy - 6.6, 3.4, 1.6, '#e8e4da'); blob(c, sx + 5, sy - 7, 2.8, 1.2, '#fbf8f0'); blob(c, sx + 5, sy - 9, 1.8, 1.4, '#f08a3a'); px(c, sx + 6, sy - 11, '#5f9a52'); }
    for (const [x, y] of [[6, 9], [7, 10], [8, 9], [5, 11], [39, 43], [40, 42], [38, 44], [41, 44], [24, 9], [25, 10], [20, 44], [21, 43]]) px(c, x, y, 'rgba(255,255,255,.75)'); }
};

// ---------- ห้องเรียน: ดอกไม้กระดาษรอบกระดาน (เม.ย. 入学) · ตุ๊กตาไล่ฝนที่หน้าต่าง (มิ.ย.) · กระถางผักบุ้งญี่ปุ่นริมหน้าต่าง (ก.ค.–ส.ค.) · บอร์ดตามฤดู · พู่กันคัดลายมือ (ม.ค.) ----------
DECO.classroom = (c, k) => {
  const se = season(), m = month();
  if (m === 4) { [[40, 8], [44, 10], [48, 7], [112, 8], [116, 10], [120, 7], [80, 7]].forEach(([x, y], i) => { const col = ['#f5c4d3', '#ffffff', '#f2d36b', '#f2a0b4'][i % 4]; blob(c, x, y, 2.6, 2.4, col); for (let a = 0; a < 6.28; a += 1.26) px(c, Math.round(x + Math.cos(a) * 2), Math.round(y + Math.sin(a) * 2), sh(col, .88)); px(c, x, y, '#f2c14e'); }); }
  if (m === 6) { r(c, 15, 4, 1, 3, '#8a7a6a'); blob(c, 15.5, 9, 3, 3, '#ffffff'); r(c, 13, 11, 6, 4, '#f4f4f4'); px(c, 14, 9, '#2b2b2b'); px(c, 16, 9, '#2b2b2b'); px(c, 15, 10, '#e86b8a'); }
  if (m === 7 || m === 8) { const px0 = 4; r(c, px0, 42, 10, 7, '#3f7fc4'); r(c, px0 + 1, 42, 8, 6, '#5aa0d6'); r(c, px0 + 4, 20, 1, 22, '#a8875a'); r(c, px0 + 1, 22, 7, 1, '#a8875a');
    for (let i = 0; i < 14; i++) { const y = 41 - i * 1.5, x = px0 + 4 + (i % 2 ? 1 : -1) * (1 + (i % 3)); px(c, x, y, '#5f9a52'); if (i % 2) blob(c, x + (i % 4 ? 1 : -1), y, 1.4, 1.2, '#6fae5c'); if (i % 4 === 1) { blob(c, x + 2, y - 1, 1.8, 1.6, i % 8 === 1 ? '#5a6fd6' : '#b47ad6'); px(c, x + 2, y - 1, '#ffffff'); } } }
  const cx = 129, cy = 26; r(c, cx, cy, 11, 8, '#fffaf0'); px(c, cx + 5, cy - 1, k.pin);
  if (se === 'spring') { blob(c, cx + 5, cy + 4, 2.4, 2.2, '#f2a0b4'); px(c, cx + 5, cy + 4, '#f2d36b'); r(c, cx + 5, cy + 6, 1, 2, '#5f9a52'); }
  else if (se === 'summer') { blob(c, cx + 5, cy + 3, 2.6, 2.6, '#f2c14e'); blob(c, cx + 5, cy + 3, 1.2, 1.2, '#8a5a2a'); r(c, cx + 5, cy + 6, 1, 2, '#5f9a52'); }
  else if (se === 'autumn') { poly(c, [[cx + 5, cy + 1], [cx + 8, cy + 4], [cx + 6, cy + 4], [cx + 5, cy + 7], [cx + 4, cy + 4], [cx + 2, cy + 4]], '#d9503c'); }
  else { blob(c, cx + 5, cy + 5, 2.4, 2, '#dbe4ee'); blob(c, cx + 5, cy + 2, 1.8, 1.6, '#dbe4ee'); px(c, cx + 4, cy + 2, '#2b2b2b'); px(c, cx + 6, cy + 2, '#2b2b2b'); }
  if (m === 1 || m === 2) for (const x of [142, 150]) { r(c, x, 13, 6, 18, '#fbf8f0'); r(c, x, 13, 6, 1, '#e2ddd0'); px(c, x + 2, 12, k.pin); r(c, x + 2, 15, 2, 1, '#2b2b2b'); r(c, x + 3, 16, 1, 4, '#2b2b2b'); r(c, x + 1, 21, 4, 1, '#2b2b2b'); r(c, x + 2, 23, 1, 3, '#2b2b2b'); r(c, x + 3, 25, 2, 1, '#2b2b2b'); px(c, x + 4, 28, '#d9503c'); }
};

// ---------- ร้านสะดวกซื้อ: ตู้ซาลาเปา (ก.ย.–มี.ค.) บนเคาน์เตอร์ · ชุดดอกไม้ไฟห้อยขาย (ก.ค.–ส.ค.) ----------
DECO.konbini = (c, k, A) => {
  const m = month();
  if (m >= 9 || m <= 3) { const x = 110, y = 36; r(c, x, y, 15, 14, '#9aa0a6'); r(c, x + 1, y + 1, 13, 12, '#eef6fa'); r(c, x, y + 6, 15, 1, '#9aa0a6'); r(c, x, y + 13, 15, 2, '#d9503c'); r(c, x + 1, y, 13, 1, '#c3ccd3');
    for (let i = 0; i < 3; i++) { blob(c, x + 3.5 + i * 4, y + 4, 1.8, 1.5, '#fbfaf3'); px(c, x + 3 + i * 4, y + 3, '#ffffff'); blob(c, x + 3.5 + i * 4, y + 10, 1.8, 1.5, i === 1 ? '#f2d7a0' : '#fbfaf3'); }
    for (let i = 0; i < 3; i++) px(c, x + 3 + i * 4, y - 1 - (((A.ms / 400) | 0) + i) % 3, 'rgba(255,255,255,.7)'); }
  if (m === 7 || m === 8) { const x = 6; r(c, x, 42, 34, 1, '#8f959c'); [['#d9503c', '#f2c14e'], ['#5aa0d6', '#f2c14e'], ['#7bc47f', '#e86b8a'], ['#b58ad6', '#f2c14e'], ['#f08a3a', '#5aa0d6']].forEach(([a, b], i) => { const xx = x + 1 + i * 7; r(c, xx, 43, 6, 9, a); r(c, xx + 1, 44, 4, 3, '#ffffff'); r(c, xx + 2, 45, 2, 1, b); for (let j = 0; j < 3; j++) r(c, xx + 1 + j * 2, 48, 1, 4, b); }); }
};

// ---------- ออนเซ็น: ส้มยูซุลอยในบ่อแช่เท้า + น้ำแข็งย้อยชายคา (ธ.ค.–ก.พ.) · ธงน้ำแข็งไสที่แผงขนม (ก.ค.–ส.ค.) · พลับตากแห้งห้อยชายคาโรงอาบน้ำ (ต.ค.–ธ.ค.) ----------
DECO.onsen = c => {
  const m = month(), nt = night();
  if (m === 12 || m <= 2) { [[101, 60], [104, 59], [102, 61], [105, 61]].forEach(([x, y]) => { blob(c, x, y, 1.6, 1.2, nt ? '#b8902a' : '#f2c14e'); px(c, x - 1, y - 1, nt ? '#d9b04a' : '#fff3a0'); }); icicles(c, 2, 58, 29, 3); icicles(c, 60, 104, 42, 5, 2); }
  if (m === 7 || m === 8) { const x = 113, y = 39; r(c, x + 1, 37, 1, 2, '#5a4a3a'); r(c, x, y, 11, 11, '#ffffff'); r(c, x, y + 8, 11, 3, '#5aa0d6'); for (let i = 0; i < 11; i += 3) px(c, x + i + 1, y + 7, '#5aa0d6'); r(c, x + 3, y + 1, 5, 1, '#d9503c'); r(c, x + 5, y + 1, 1, 6, '#d9503c'); r(c, x + 2, y + 3, 3, 1, '#d9503c'); r(c, x + 7, y + 3, 2, 1, '#d9503c'); r(c, x + 2, y + 5, 2, 1, '#d9503c'); r(c, x + 7, y + 5, 2, 1, '#d9503c'); }
  if (m >= 10 && m <= 12) for (const x of [4, 9, 52]) { r(c, x + 1, 29, 1, 12, '#8a6a3a'); for (let j = 0; j < 4; j++) { blob(c, x + 1.5, 31 + j * 3, 1.6, 1.3, j % 2 ? '#c96a26' : '#b8582a'); px(c, x, 30 + j * 3, '#e8873a'); } }
  crows(c, 70, 4);
};

// ---------- สถานี: กระดิ่งลมเรียงใต้ชายคาหลังคา (ก.ค.–ส.ค.) · น้ำแข็งย้อยขอบหลังคา (ธ.ค.–ก.พ.) ----------
DECO.station = c => {
  const m = month();
  if (m === 7 || m === 8) [[6, '#d9503c', '#9fd0ef'], [16, '#3f7fc4', '#f2a0b4'], [70, '#5f9a52', '#f2d36b'], [80, '#d9503c', '#b8e0a8'], [138, '#3f7fc4', '#f2a0b4']].forEach(([x, col, tz]) => furin(c, x, 5, col, tz));
  if (m === 12 || m <= 2) icicles(c, 0, 160, 5, 8);
  crows(c, 96, 8);
};
DECO.market = c => { crows(c, 40, 4) };
const wrap = (o, f) => Object.fromEntries(Object.entries(o).map(([id, g]) => [id, f(g)]));
const run = (id, c, pal, top, bot, A, mode, n, below = 0) => { use(A); MODE = mode; SIDE = n; BELOW = below; try { EXT[id](c, pal, top, bot) } finally { MODE = 0; SIDE = 0 } };
// ที่ที่มีฟ้าตามฤดูเหนือฉาก: แถวหลังคาที่ฟ้าไม่ลงมาถึง
const SKY = { garden: 0, shrine: 0, onsen: 0, market: 0, station: 6 };
return { hasItems: id => !!EXT[id], over: (id, c, pal, top, bot, A, n, below) => run(id, c, pal, top, bot, A, OVER, n, below), items: (id, c, pal, top, bot, A) => run(id, c, pal, top, bot, A, ITEMS, 0),
  skyWide: (id, c, pal, top, A, n) => { if (!(id in SKY) || top < 9) return false; use(A); SW = 160 + 2 * n; SKYX = n; seasonSky(c, pal, top - SKY[id]); SW = 160; SKYX = 0; return true }, ext: wrap(EXT, g => (c, pal, top, bot, A) => { use(A); g(c, pal, top, bot) }), deco: wrap(DECO, g => (c, pal, A) => { use(A); g(c, pal, A) }) };
};
