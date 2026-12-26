// ผืนรอบฉากแมวบน iPad แนวนอน (เจ้าของเลือกแบบ ค "ภาพเต็มจอ" 2026-12-23 · หน้าเทียบ https://claude.ai/artifact/BbFFjTdsgiRA7UghYa3wzn): ฉากเดิม 160×90 อยู่กลาง วาดต่อซ้าย ขวา บน ล่างจนเต็มจอ
// js/scenes.js เรียก PixelScenesWide(kit) · js/pixelcat.js extDraw เรียก draw() ทุกครั้งที่ฉากวาดใหม่ · js/place.js hWide() คำนวณขนาดผืน
// พิกัดเดียวกับฉาก: x < 0 = ซ้าย · x ≥ 160 = ขวา · y < 0 = บน · y ≥ 90 = ล่าง · n = ช่องที่เพิ่มข้างละ · n < 9 วาดเฉพาะพื้นหลังต่อ (ของชิ้นใหญ่จะเหลือเป็นเศษ)
// ฟังก์ชันวาดเดิมของแต่ละที่วาดซ้ำบนผืนนี้ (แถบเต็มความกว้างยืดเอง ของที่ขอบฉากตัดไว้วาดครบทรง) แล้ว WIDE[ที่] เติมลายที่ซ้ำเป็นคาบและของประจำข้าง
const PixelScenesWide = (k, sea) => {
const { SW, SH, rect, blob, poly, clumpPad, fall, season, mktOpen } = k;
const md = (a, b) => ((a % b) + b) % b, px = (c, x, y, col) => rect(c, x, y, 1, 1, col);
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), rgb = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return rgb(A.map((v, i) => v + (B[i] - v) * t)); };
// ชุดสีของผืนนี้เอง: กลางคืนแปลงให้มืดอมน้ำเงินแบบเดียวกับ js/scenes-season.js
const night = c => c.moon != null, nt = h => { const [a, b, d] = hx(h), L = a * .3 + b * .59 + d * .11; return rgb([a * .55 - L * .22 + 10, b * .55 - L * .22 + 10, d * .55 - L * .22 + 18]); };
const tone = (p, o) => night(p) ? Object.fromEntries(Object.entries(o).map(([i, v]) => [i, nt(v)])) : o;
const seg = (c, x0, y0, x1, y1, col) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2) || 1; for (let i = 0; i <= n; i++) px(c, Math.floor(x0 + (x1 - x0) * i / n), Math.floor(y0 + (y1 - y0) * i / n), col); };
const cvs = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return v; };
// คอลัมน์นอกฉากทั้งสองข้าง
const cols = (n, f) => { for (let x = -n; x < 0; x++) f(x); for (let x = SW; x < SW + n; x++) f(x); };
// ผืนวาดพิกัดฉาก: แถบที่กว้างเต็มฉาก (x ≤ 0 ถึง ≥ 160) ยืดเต็มผืน
function pen(v, G) { const c = v.getContext('2d'), raw = c.fillRect.bind(c); c.translate(G.n, G.top); c.fillRect = (x, y, w, h) => x <= 0 && x + w >= SW ? raw(-G.n, y, SW + 2 * G.n, h) : raw(x, y, w, h); return c; }
// ใส่เส้นขอบรอบของฉากหน้าแบบ sceneFg ใน js/pixelcat.js
function outlined(c, G, col, f) { const W = c.canvas.width, H = c.canvas.height, v = cvs(W, H), g = pen(v, G); f(g); const D = g.getImageData(0, 0, W, H).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4 + 3] > 0, o = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!on(x, y) && (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1))) o.push([x, y]);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col; o.forEach(([x, y]) => g.fillRect(x, y, 1, 1)); for (const x of [c, G.front.getContext('2d')]) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(v, 0, 0); x.restore(); } }
// ฟ้าเหนือฉากกับดาวข้างๆ
function skyTop(c, p, { n, top }) { rect(c, 0, -top, SW, top + 1, p.sky); if (!night(p)) return; const R = seedRng(1187);
  for (let i = 0; i < 5 + n / 2 + top; i++) { const x = R() < .5 ? -n + Math.floor(R() * n) : SW + Math.floor(R() * n), y = -top + 2 + Math.floor(R() * (28 + top)); px(c, x, y, R() < .3 ? '#fff6d0' : 'rgba(255,250,225,.6)'); }
  for (let i = 0; i < top; i++) px(c, Math.floor(R() * SW), -top + Math.floor(R() * top), 'rgba(255,250,225,.55)'); }
// เพดานในอาคาร: คานไม้หรือแถบบนสุด
const beam = (c, { top }, a, b) => { if (top < 3) return; const h = Math.min(4, top - 1); rect(c, 0, -top, SW, h, a); rect(c, 0, -top + h, SW, 1, b); };
const floorRows = (y0, h, G, f) => { for (let y = y0, i = 0; y < SH + G.bot; y += h, i++) f(y, i, Math.min(h, SH + G.bot - y)); };

// ---------- ห้อง: ซ้ายประตูโชจิ (กลางคืนไฟห้องข้างๆ ส่องผ่าน) · ขวาตู้หนังสือสูงมีพลูด่างห้อย ----------
function room(c, p, G) { const { n, top, bot } = G;
  rect(c, 0, -top, SW, top + 52, p.wall); for (let y = -top; y < 50; y++) if (md(y, 6) === 3) { const o = md(y, 12) === 3 ? 1 : 4; for (let x = -n; x < SW + n; x++) if (md(x, 6) === o) px(c, x, y, p.wall2); }
  beam(c, G, p.frame2, p.trim); rect(c, 0, 52, SW, 17, p.wall2); rect(c, 0, 51, SW, 1, p.trim); rect(c, 0, 69, SW, 2, p.trim); rect(c, 0, 71, SW, SH + bot - 71, p.floor);
  const sm = [26, 2, 30, 12]; floorRows(71, 5, G, (y, i, h) => { if (i) rect(c, 0, y, SW, 1, p.floor2); for (let x = -n; x < SW + n; x++) if (md(x, 48) === sm[i % 4]) rect(c, x, y, 1, h, p.seam); });
  if (n < 9) return;
  const dk = night(p), pap = dk ? '#e8c98a' : '#fffaf0', pap2 = dk ? '#d3b06e' : '#f3e9d6', X = -n;
  rect(c, X, 5, n - 1, 3, p.frame2); rect(c, X, 5, n - 1, 1, p.frame); rect(c, -3, 8, 2, 63, p.frame2); rect(c, -3, 8, 1, 63, p.frame); rect(c, X, 70, n - 1, 2, p.frame2);
  for (let e = -4; e > X - 26; e -= 25) { const x0 = e - 23; rect(c, x0, 8, 24, 62, p.frame); rect(c, x0 + 2, 10, 20, 45, pap); for (let y = 10; y < 55; y++) for (let x = x0 + 2; x < x0 + 22; x++) if (md(x * 3 + y * 5, 17) === 0) px(c, x, y, pap2);
    for (let x = x0 + 6; x < x0 + 22; x += 5) rect(c, x, 10, 1, 45, p.frame); for (let y = 18; y < 55; y += 9) rect(c, x0 + 2, y, 20, 1, p.frame); rect(c, x0 + 2, 55, 20, 2, p.frame2); rect(c, x0 + 2, 57, 20, 11, p.trim); rect(c, x0 + 2, 57, 20, 1, p.frame2); for (let x = x0 + 5; x < x0 + 21; x += 6) rect(c, x, 59, 1, 8, p.frame);
    rect(c, x0 + 22, 8, 1, 62, p.frame2); rect(c, x0 + 23, 36, 1, 6, p.shin); rect(c, x0 + 1, 8, 1, 62, mix(p.frame, p.frame2, .5)); }
  rect(c, X, 72, n - 1, 1, p.shade); if (dk) for (let i = 0; i < 5; i++) rect(c, X, 72 + i * 3, n + 2 - i * 2, 3, `rgba(255,190,100,${.16 - i * .028})`);
  const bx = 163, B = [p.b1, p.b2, p.b3, p.b4, p.b5]; rect(c, bx, 15, 24, 56, p.frame2); rect(c, bx - 1, 14, 26, 2, p.frame); rect(c, bx, 16, 1, 55, p.frame);
  [[17, 11], [30, 11], [43, 12], [57, 12]].forEach(([y, h], row) => { rect(c, bx + 2, y, 20, h, p.shin); rect(c, bx + 2, y, 20, 1, mix(p.shin, '#000000', .25)); rect(c, bx + 1, y + h, 23, 2, p.frame);
    const book = (x, w, hh, i) => { rect(c, x, y + h - hh, w, hh, B[i % 5]); rect(c, x, y + h - hh + 1, w, 1, p.spine); if (hh > 6) rect(c, x, y + h - 2, w, 1, p.spine); };
    if (row === 0) { [[165, 2, 9], [167, 3, 8], [170, 2, 9]].forEach(([x, w, hh], i) => book(x, w, hh, i + 1)); rect(c, 174, y + 5, 9, 6, p.note); rect(c, 174, y + 5, 9, 1, p.b2); rect(c, 177, y + 7, 3, 1, p.ink); }
    if (row === 1) { blob(c, 169, y + 5, 3.6, 3.6, p.b2); [[167, 3], [168, 4], [168, 3], [170, 5], [170, 6], [169, 7]].forEach(([x, d]) => px(c, x, y + d, p.leaf)); rect(c, 168, y + 9, 3, 1, p.frame2); rect(c, 166, y + 10, 7, 1, p.frame); [[176, 2, 8], [178, 3, 9], [181, 2, 7], [183, 2, 9]].forEach(([x, w, hh], i) => book(x, w, hh, i + 3)); }
    if (row === 2) [[165, 3, 10], [168, 2, 9], [170, 3, 11], [173, 2, 8], [176, 3, 10], [179, 2, 9], [181, 3, 10]].forEach(([x, w, hh], i) => book(x, w, hh, i));
    if (row === 3) [165, 175].forEach(x => { rect(c, x, y + 3, 9, 9, p.box); rect(c, x, y + 3, 9, 1, p.box3); for (let yy = y + 5; yy < y + 12; yy += 2) for (let xx = x + (yy % 4 ? 0 : 1); xx < x + 9; xx += 2) px(c, xx, yy, p.box2); rect(c, x + 3, y + 5, 3, 1, p.box4); }); });
  rect(c, bx + 7, 9, 7, 5, p.pilP); rect(c, bx + 6, 8, 9, 2, p.pilP2); [[-1, 7], [2, 5], [5, 5], [8, 7]].forEach(([d, y], i) => { blob(c, bx + 7 + d, y, 2.4, 1.8, i % 2 ? p.leaf : p.leaf2); px(c, bx + 6 + d, y - 1, p.leaf3); });
  [[bx + 1, 10, 34], [bx + 15, 9, 20]].forEach(([x, y0, y1]) => { for (let y = y0; y < y1; y++) px(c, x + (md(y, 6) < 3 ? 0 : 1), y, p.leaf4); for (let y = y0 + 2, i = 0; y < y1; y += 4, i++) { blob(c, x + (i % 2 ? 2.4 : -.6), y + .5, 1.8, 1.4, i % 2 ? p.leaf : p.leaf2); px(c, x + (i % 2 ? 2 : -1), y, p.leaf3); } });
  blob(c, bx + 12, 71.6, 13, 1.2, p.shade); }

// ---------- ร้านสะดวกซื้อ: ซ้ายตู้ ATM เครื่องถ่ายเอกสาร · ขวาเคาน์เตอร์ต่อ ตู้อุ่นเครื่องดื่ม ตู้โดนัต ----------
function konbini(c, p, G) { const { n, top } = G;
  rect(c, 0, 0, SW, 71, p.wall); cols(n, x => { if (md(x, 14) === 7) rect(c, x, 8, 1, 63, p.wall2); }); rect(c, 0, 0, SW, 5, p.band); rect(c, 0, 5, SW, 1, p.band2); rect(c, 0, 6, SW, 2, p.band3);
  if (top) { const ce = mix(p.wall, '#ffffff', night(p) ? .06 : .45); rect(c, 0, -top, SW, top, ce); rect(c, 0, -1, SW, 1, p.band3); for (let x = -n; x < SW + n; x++) { if (md(x, 20) === 7) rect(c, x, -top, 1, top - 1, p.frame); if (top > 4 && md(x, 40) >= 10 && md(x, 40) < 25) rect(c, x, -top + 1, 1, Math.min(3, top - 3), mix(ce, '#ffffff', .4)); } }
  floorRows(71, 5, G, (y, i, h) => { for (let x = -n; x < SW + n; x++) rect(c, x, y, 1, h, (md(Math.floor(x / 10), 2) + i) & 1 ? p.floor2 : p.floor); }); rect(c, 0, 71, SW, 1, p.floor2);
  rect(c, SW, 50, n, 3, p.ctop); rect(c, SW, 50, n, 1, p.ctop2); rect(c, SW, 53, n, 18, p.cfront); for (let x = SW; x < SW + n; x += 13) rect(c, x, 54, 1, 15, p.cfront2); rect(c, SW, 53, n, 1, p.cfront2); rect(c, SW, 68, n, 3, p.cfront2);
  if (n < 9) return; const dk = night(p), ax = -13, e = SW + n;
  blob(c, ax + 6, 71.6, 8, 1.2, p.shade); rect(c, ax, 20, 12, 51, p.fr2); rect(c, ax, 20, 11, 50, p.fr); rect(c, ax, 20, 12, 7, p.band); rect(c, ax, 26, 12, 1, p.band2); blob(c, ax + 6, 23.5, 2.2, 2.2, p.coin); px(c, ax + 5, 23, p.band3); px(c, ax + 6, 23, p.band3);
  rect(c, ax + 1, 29, 9, 10, p.reg); rect(c, ax + 2, 30, 7, 7, p.scr); rect(c, ax + 2, 30, 7, 1, '#ffffff'); rect(c, ax + 3, 32, 5, 1, p.band3); rect(c, ax + 3, 34, 2, 2, p.b3); rect(c, ax + 6, 34, 2, 2, p.b2);
  rect(c, ax, 41, 12, 2, p.fr2); rect(c, ax + 1, 43, 9, 4, p.mag); for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) px(c, ax + 2 + x * 2, 44 + y * 2, p.reg); rect(c, ax + 8, 44, 2, 1, p.b4); rect(c, ax + 1, 49, 9, 1, p.reg); rect(c, ax + 1, 52, 5, 1, p.reg); rect(c, ax + 1, 53, 5, 2, '#ffffff');
  rect(c, ax, 57, 11, 1, p.fr2); rect(c, ax, 66, 12, 5, p.reg2); rect(c, ax + 1, 60, 9, 4, mix(p.band, p.fr, .35)); px(c, ax + 2, 61, p.pop2); rect(c, ax + 4, 62, 5, 1, p.pop2); if (dk) blob(c, ax + 5, 34, 8, 8, 'rgba(159,215,201,.10)');
  if (n > 15) { const u = -31; blob(c, u + 8, 71.6, 9, 1.2, p.shade); rect(c, u, 44, 16, 27, p.fr); rect(c, u, 44, 16, 2, p.fr2); rect(c, u + 1, 40, 13, 4, p.mag); rect(c, u + 1, 40, 13, 1, p.pop2); rect(c, u + 10, 34, 5, 6, p.reg); rect(c, u + 11, 35, 3, 4, p.scr); [52, 58, 64].forEach(y => { rect(c, u + 1, y, 14, 5, p.mag); rect(c, u + 6, y + 1, 4, 1, p.fr2); }); rect(c, u + 15, 44, 1, 27, p.fr2);
    rect(c, u + 2, 16, 13, 17, p.frame2); rect(c, u + 3, 17, 11, 15, p.post); blob(c, u + 8, 23, 3.5, 3, '#fbfaf3'); rect(c, u + 4, 28, 9, 1, p.pop2); rect(c, u + 5, 30, 7, 1, p.pop2); }
  [12, 20].forEach((y, j) => { rect(c, 162, y + 7, n, 1, p.frame2); rect(c, 162, y + 8, n, 1, p.wall2); for (let x = 163, i = j; x < e; i++) { const w = 4 + (i % 3), h = 4 + (i * 2) % 3, q = [p.m1, p.m2, p.m5, p.m3, p.m4, p.b6][i % 6]; rect(c, x, y + 7 - h, w, h, q); rect(c, x, y + 7 - h, w, 1, mix(q, '#ffffff', .35)); rect(c, x + 1, y + 9 - h, w - 2, 1, p.pop2); x += w + 1; } });
  const w = 162; rect(c, w, 31, 13, 19, p.b1); rect(c, w, 31, 13, 4, p.flag); rect(c, w + 2, 32, 3, 1, p.pop2); rect(c, w + 6, 32, 5, 1, p.pop2); rect(c, w + 1, 35, 11, 14, dk ? '#ffdf9e' : '#fff0cc'); [40, 45].forEach(y => rect(c, w + 1, y, 11, 1, p.fr2));
  [[36, 4], [41, 4], [46, 3]].forEach(([y, h], j) => { for (let i = 0; i < 4; i++) { const x = w + 1 + i * 3, q = [['#7a4f34', '#d9a75a', '#7a4f34', '#4f8a46'], ['#4f8a46', '#4f8a46', '#d94a42', '#d94a42'], ['#e0883c', '#7a4f34', '#f2c14e', '#7a4f34']][j][i]; rect(c, x, y, 2, h, dk ? mix(q, '#3a2a30', .2) : q); px(c, x, y, '#e8ecef'); } }); rect(c, w + 12, 35, 1, 15, p.bask2);
  if (n > 16) { const d = 177; rect(c, d, 38, 16, 12, p.frame2); rect(c, d + 1, 39, 14, 10, p.case); rect(c, d + 1, 44, 14, 1, p.case2); [[d + 4, 42, '#c98f45'], [d + 10, 42, '#f0a6b8'], [d + 4, 47, '#7a4a2e'], [d + 10, 47, '#c98f45']].forEach(([x, y, q]) => { blob(c, x, y, 2.6, 1.8, q); px(c, x, y, p.case); }); } }

// ---------- สวน: กอไผ่หลังรั้ว เจดีย์ห้าชั้นคู่กับฟูจิ พุ่มอาซาเลียวาดจบทรง ----------
const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
function gardenHills(c, p) {
  poly(c, [[128, 44], [146, 37], [160, 40], [174, 44], [190, 38], [215, 43], [215, 52], [128, 52]], p.mtn);
  for (let y = 19; y < 52; y++) { const hw = 4 + (y - 19) * 1.02 + (y - 19) ** 2 * .03; for (let x = Math.ceil(60 - hw); x < 0; x++) { const s = (x + .5 - 60) / hw, b = (B4[y & 3][md(x, 4)] + .5) / 16; px(c, x, y, s > .12 + (b - .5) * .5 ? p.fuji2 : p.fuji); } }
  poly(c, [[-45, 41], [-28, 39], [-12, 45], [0, 44], [12, 40], [12, 52], [-45, 52]], p.mtn);
  poly(c, [[-45, 46], [-24, 43], [0, 50], [30, 42], [30, 52], [-45, 52]], p.mtn2); poly(c, [[132, 50], [160, 45], [182, 49], [215, 44], [215, 52], [132, 52]], p.mtn2); }
function bamboo(c, p) { const q = tone(p, { g: '#7fae58', g2: '#5f8f42', g3: '#a9cf80', g4: '#4d7838', lf: '#8cba62', lf2: '#5a8a40' });
  const ST = [[-4, 9, 2], [-8, 2, 3], [-13, 6, 2], [-18, 0, 3], [-23, 8, 2], [-28, 3, 3], [-34, 7, 2], [-39, 1, 3]];
  ST.forEach(([x, , w], i) => { rect(c, x, -40, w, 87, i % 2 ? q.g : q.g2); rect(c, x, -40, 1, 87, i % 2 ? q.g3 : q.g); for (let y = 43 - i % 3; y > -30; y -= 8) { rect(c, x, y, w, 1, q.g4); rect(c, x, y - 1, w, 1, q.g3); } });
  ST.forEach(([x], i) => { for (let j = -3; j < 6; j++) { const y = 3 + j * 6 + (i * 5) % 5, d = (i + j) & 1 ? 1 : -1; seg(c, x + 1, y, x + 1 + d * 4, y + 1, q.g4); [[3, 0], [5, 1], [4, 2.4]].forEach(([dx, dy], z) => { const lx = x + 1 + d * dx; seg(c, lx, y + dy, lx + d * 3, y + dy + 2, z % 2 ? q.lf : q.lf2); px(c, lx + d, Math.floor(y + dy), q.g3); });
    if (p.sn && j % 2 === 0) { const sx = x + (d > 0 ? 4 : -4); rect(c, sx, y, 3, 1, p.sn); px(c, sx + 1, y - 1, p.sn); } } }); }
function pagoda(c, p, cx) { const wi = !!p.sn, dk = night(p), q = tone(p, { rf: '#5f6a74', rf2: '#48525c', rf3: '#7f8b95', rd: '#c65a45', rd2: '#a04434', wl: '#f3ead8', pl: '#8a6a4a', gd: '#d9b45a' });
  rect(c, cx, 9, 1, 9, q.gd); [10, 12, 14].forEach(y => rect(c, cx - 1, y, 3, 1, q.gd));
  [[18, 5], [24, 5.5], [30, 6], [36, 6.6], [42, 7.2]].forEach(([y, hw], i) => { const b = Math.round(hw - 2), w = Math.round(hw), L = dk ? '#f6d27a' : q.pl; rect(c, cx - b, y + 2, b * 2 + 1, 4, q.wl); rect(c, cx - b, y + 2, 1, 4, q.rd); rect(c, cx + b, y + 2, 1, 4, q.rd); rect(c, cx - b, y + 5, b * 2 + 1, 1, q.rd2); rect(c, cx, y + 3, 1, 2, dk ? L : q.rd2); if (b > 3) { px(c, cx - 2, y + 3, L); px(c, cx + 2, y + 3, L); }
    rect(c, cx - w + 2, y - 1, w * 2 - 3, 1, q.rf3); rect(c, cx - w + 1, y, w * 2 - 1, 1, q.rf); rect(c, cx - w, y + 1, w * 2 + 1, 1, q.rf2); px(c, cx - w - 1, y, q.rf2); px(c, cx + w + 1, y, q.rf2); if (wi) { rect(c, cx - w + 2, y - 1, w * 2 - 3, 1, p.sn); rect(c, cx - w + 1, y, w * 2 - 2, 1, i % 2 ? p.sn : p.sn2); } }); }
function garden(c, p, G) { const { n, bot } = G, wi = !!p.sn, se = p.season;
  gardenHills(c, p); const FAR = [[-7, 46.5, 7, 3], [-19, 45.5, 7, 4], [-32, 46, 8, 3.5], [146, 46, 8, 4], [158, 45, 6, 4], [170, 46.5, 7, 3], [183, 45.5, 8, 4], [196, 46, 7, 3.4]];
  FAR.forEach(([x, y, a, b]) => blob(c, x, y, a, b, p.far)); if (wi) FAR.forEach(([x, y, a, b]) => blob(c, x - .5, y - b * .55, a * .75, 1.2, p.sn));
  bamboo(c, p); if (n >= 9) pagoda(c, p, 167);
  rect(c, 0, 47, SW, 15, p.fence); cols(n, x => { if (md(x, 4) === 1) rect(c, x, 47, 1, 15, p.fence2); }); [46, 50, 57].forEach(y => rect(c, 0, y, SW, 1, p.fence2)); cols(n, x => { if (md(x, 20) === 10 || md(x, 20) === 11) { rect(c, x, 49, 1, 3, p.rope); rect(c, x, 56, 1, 3, p.rope); } });
  if (wi) { rect(c, 0, 45, SW, 1, p.sn); rect(c, 0, 46, SW, 1, p.sn2); }
  rect(c, 0, 62, SW, 10, p.grass); rect(c, 0, 62, SW, 1, p.grass2); [[-6, 64], [-14, 67], [-27, 65], [-36, 67], [166, 64], [175, 67], [189, 65], [197, 66]].forEach(([x, y]) => { rect(c, x, y, 1, 2, p.grass2); px(c, x + 2, y + 1, p.grass2); });
  if (wi) [[-16, 66, 9, 2.2], [-34, 68, 8, 2], [174, 67, 9, 2.2], [196, 65.6, 8, 2]].forEach(([x, y, a, b]) => { blob(c, x, y + .4, a, b, p.sn2); blob(c, x, y, a - .8, b - .6, p.sn); });
  rect(c, 0, 72, SW, SH + bot - 72, p.gravel); for (let y = 75; y < SH + bot - 1; y += 4) for (let x = -n; x < SW + n; x++) if (md(x + y, 14) < 10) px(c, x, y + (md(x, 28) < 14 ? 0 : 1), p.gravel2);
  if (se === 'autumn' || se === 'spring') { const R = seedRng(77), L = se === 'autumn' ? [p.mp1, p.mp2, p.mp3] : [p.mp1, p.mp3]; for (let i = 0; i < n * 1.5; i++) px(c, -1 - Math.floor(R() * n), 63 + Math.floor(R() * 25), L[i % L.length]); }
  if (n >= 9) [[-6, 82], [-19, 78], [-32, 83], [180, 79], [194, 84]].forEach(([x, y]) => { blob(c, x, y + .8, 6, 2.4, p.stone2); blob(c, x, y, 5.6, 2, p.stone); blob(c, x - 1.5, y - .6, 2.6, .8, p.stone3); if (wi) blob(c, x + .5, y - .5, 3.6, .9, p.sn); });
  if (bot) { blob(c, 148, 93, 22, 2.4, 'rgba(60,70,40,.18)'); [1, 3, 6, 10].forEach((a, i) => rect(c, 128 + a, 90 + i, 42 - a * 2, 1, i < 2 ? p.az0 : mix(p.az0, '#000000', .15))); [[134, 0], [141, 1], [150, 0], [156, 1], [162, 0]].forEach(([x, y]) => rect(c, x, 90 + y, 3, 1, p.az1)); }
  outlined(c, G, p.line, g => { const AZ = [[147, 77.5, 8.5, 5.6], [157, 79.5, 6.5, 4.8], [152.5, 84, 8, 4.6], [161, 85, 4.5, 3.6], [166.5, 86.5, 4.6, 3.2]];
    blob(g, 150, 86, 18, 5.6, p.az0); blob(g, 152, 88, 19, 4.4, p.az0); AZ.forEach(([x, y, a, b]) => blob(g, x, y + 1, a, b, p.az0)); AZ.forEach(([x, y, a, b]) => blob(g, x, y, a - .7, b - .7, p.az1)); AZ.forEach(([x, y, a, b]) => blob(g, x - a * .18, y - b * .22, a * .68, b * .58, p.az2)); AZ.forEach(([x, y, a, b]) => blob(g, x - a * .32, y - b * .45, a * .34, b * .28, p.az3));
    if (se === 'spring') [[163, 82], [167, 85], [161, 80]].forEach(([x, y]) => { rect(g, x, y, 2, 2, p.flower); px(g, x, y, p.flower2); px(g, x + 1, y + 1, p.flower3); });
    g.clearRect(120, 60, 40, 40); if (!wi) return; const W = g.canvas.width, D = g.getImageData(0, 0, W, g.canvas.height).data; for (let x = SW; x < Math.min(176, SW + n); x++) for (let y = 60; y < SH; y++) if (D[((y + G.top) * W + x + n) * 4 + 3]) { rect(g, x, y, 1, 2 + (md(x * 7, 5) === 0) + (md(x * 13, 7) === 0), p.sn); break; } }); }

// ---------- คาเฟ่: ซ้ายประตูกระจกมีกระดิ่ง · ขวาเคาน์เตอร์ต่อ เครื่องชงเอสเปรสโซ โต๊ะกลมวาดจบทรง ----------
function cafe(c, p, G) { const { n, top } = G; if (top) { rect(c, 0, -top, SW, top, p.wall); rect(c, 94, -top, 1, top, p.trim); }
  for (let x = -n; x < SW + n; x++) { if (md(x, 10) === 9) rect(c, x, -top, 1, x < 0 || x >= SW ? 51 + top : top, p.wall2); if ((x < 0 || x >= SW) && md(x, 20) === 19) rect(c, x, 53, 1, 16, p.wains2); } beam(c, G, p.frame, p.trim); rect(c, 0, 51, SW, 1, p.trim);
  floorRows(71, 5, G, (y, i, h) => { for (let x = -n; x < SW + n; x++) if (y >= SH || x < 0 || x >= SW) rect(c, x, y, 1, h, (md(Math.floor(x / 8), 2) + i) & 1 ? p.floor2 : p.floor); });
  rect(c, SW, 48, n, 3, p.ctop); rect(c, SW, 48, n, 1, p.ctop2); rect(c, SW, 51, n, 18, p.cfront); for (let x = SW; x < SW + n; x++) if (md(x, 13) === 4) rect(c, x, 52, 1, 16, p.cfront2); rect(c, SW, 51, n, 1, p.cfront2); rect(c, SW, 68, n, 3, p.cfront2); rect(c, SW, 71, n, 1, p.floor2);
  if (n >= 9) { rect(c, -26, 7, 25, 64, p.frame); rect(c, -26, 7, 25, 1, p.trim); rect(c, -2, 7, 1, 64, p.frame2); rect(c, -23, 11, 19, 38, p.sky); rect(c, -23, 32, 19, 17, p.sky2); rect(c, -23, 34, 9, 15, p.bldg); rect(c, -13, 29, 9, 20, p.bldg2); [[-21, 37], [-17, 37], [-11, 32], [-7, 32], [-11, 38], [-7, 38]].forEach(([x, y]) => rect(c, x, y, 3, 3, p.bwin)); if (p.sn) { rect(c, -23, 34, 9, 1, p.sn); rect(c, -13, 29, 9, 1, p.sn); }
    rect(c, -14, 11, 1, 38, p.frame); rect(c, -23, 49, 19, 2, p.frame2); rect(c, -21, 54, 15, 13, p.frame2); rect(c, -20, 55, 13, 11, p.trim); rect(c, -6, 44, 2, 7, p.metal); [0, 1, 2, 3].forEach(i => px(c, -10 + i * 2, 14 + (i & 1), p.tin)); rect(c, -10, 12, 8, 1, p.tin); rect(c, -12, 20, 7, 5, p.bed3); rect(c, -11, 21, 5, 1, p.beans); rect(c, -11, 23, 3, 1, p.beans);
    [17, 30].forEach(y => { rect(c, 162, y, n, 2, p.shelf); rect(c, 162, y, n, 1, p.shelfH); rect(c, 162, y + 2, n, 1, p.wall2); }); [[164, p.kraft], [170, p.kraft2], [176, p.kraft], [182, p.tin2]].forEach(([x, q]) => { rect(c, x, 9, 5, 8, q); rect(c, x + 1, 12, 3, 3, p.bed3); px(c, x + 2, 13, p.beans); }); [[164, p.cup], [169, p.mug3], [174, p.cup], [179, p.potR]].forEach(([x, q]) => { rect(c, x, 26, 4, 4, q); px(c, x + 4, 27, q); });
    rect(c, 163, 36, 16, 12, p.metal2); rect(c, 163, 36, 16, 3, p.metal); rect(c, 164, 40, 14, 5, p.cup2); [166, 172].forEach(x => { rect(c, x, 40, 4, 2, p.metal2); rect(c, x + 1, 42, 2, 1, p.beans); rect(c, x, 45, 3, 3, p.cup); }); [[165, 34], [169, 34], [173, 34]].forEach(([x, y]) => rect(c, x, y, 3, 2, p.cup)); px(c, 177, 38, p.lamp); }
  outlined(c, G, p.line, g => { rect(g, 160, 63, 4, 3, p.table); rect(g, 160, 66, 3, 1, p.table2); }); }

// ---------- สถานี: ซ้ายเสาชานชาลาติดโปสเตอร์ · ขวาตารางเวลารถไฟ ----------
const STN = [[-12, 30, 11, 1], [-26, 36, 12, 2], [-39, 28, 11, 3], [163, 34, 12, 2], [177, 27, 11, 0], [190, 37, 13, 3]];
const tower = (c, p, [x, y, w, i], C4, base, R) => { rect(c, x, y, w, base - y, C4[i]); rect(c, x, y, w, 1, p.btop); for (let wy = y + 2; wy < base - 1; wy += 3) for (let wx = x + 1; wx < x + w - 2; wx += 3) rect(c, wx, wy, 2, 2, p.cwin && R() < .42 ? p.cwin : p.win); rect(c, x + w - 1, y, 1, base - y, p.bsh); };
function stationMid(c, p, { n }) { const R = seedRng(43); STN.forEach(b => tower(c, p, b, [p.c1, p.c2, p.c3, p.c4], 47, R));
  rect(c, 0, 41, SW, 1, p.fen); cols(n, x => { if (md(x, 10) === 4) rect(c, x, 41, 1, 6, p.fen); }); rect(c, 0, 47, SW, 2, p.opl); rect(c, 0, 47, SW, 1, p.sn || p.white); rect(c, 0, 49, SW, 4, p.opf); rect(c, 0, 53, SW, 17, p.bal);
  cols(n, x => { for (let y = 54; y < 70; y += 2) if (md(x, 3) === (y % 4 ? 1 : 0)) px(c, x, y, p.bal2); if (md(x, 6) >= 2 && md(x, 6) < 5) rect(c, x, 57, 1, 10, p.slp); if (md(x, 14) === 6) rect(c, x, 21, 1, 5, p.wire); }); if (p.sn) for (let i = 0; i < n * .9; i++) px(c, R() < .5 ? -1 - Math.floor(R() * n) : SW + Math.floor(R() * n), 54 + Math.floor(R() * 15), R() < .7 ? p.sn : p.sn2);
  [59, 64].forEach(y => { rect(c, 0, y, SW, 1, p.rail2); rect(c, 0, y + 1, SW, 1, p.rail); }); [20, 26].forEach(y => rect(c, 0, y, SW, 1, p.wire)); }
function station(c, p, G) { const { n, top, bot } = G; const eave = Math.min(6, top); if (top) { rect(c, 0, -eave, SW, eave, p.roof); for (let y = -3; y > -eave; y -= 4) rect(c, 0, y, SW, 1, p.roof2); }
  rect(c, 0, SH, SW, bot, p.plat); cols(n, x => { if (md(x, 3) === 1) px(c, x, 74, p.edge2); }); for (let x = -n; x < SW + n; x++) if (md(x, 32) === 31) rect(c, x, 77, 1, SH + bot - 77, p.plat2);
  if (p.sn) cols(n, x => { const h = md(x * 7, 5); if (md(x, 3) !== 0 && h) rect(c, x, 9, 1, h, md(x, 2) ? p.sn : p.sn2); }); // น้ำแข็งย้อยใต้หลังคา
  if (n < 9) return; outlined(c, G, p.line, g => { rect(g, -11, 9, 8, 81, p.pil); rect(g, -11, 9, 2, 81, p.pil3); rect(g, -5, 9, 2, 81, p.pil2); rect(g, -12, 86, 10, 4, p.pil2); rect(g, -12, 34, 10, 15, p.sign); rect(g, -11, 35, 8, 8, p.sgn3); blob(g, -7, 39, 2.4, 2, p.white); rect(g, -11, 44, 8, 1, p.signb); rect(g, -11, 46, 5, 1, p.signb); });
  rect(c, 163, 34, 20, 27, p.ink); rect(c, 164, 35, 18, 25, p.sign); rect(c, 164, 35, 18, 4, p.signb); for (let y = 41; y < 59; y += 3) { rect(c, 166, y, 3, 1, p.ink); for (let x = 171; x < 181; x += 3) if ((x * 5 + y * 3) % 7) rect(c, x, y, 2, 1, (x + y) % 5 ? p.city2 : p.sgn1); } [165, 180].forEach(x => rect(c, x, 61, 1, 19, p.pil2)); blob(c, 173, 80.4, 11, 1, p.shade); }

// ---------- ห้องเรียน: ซ้ายหน้าต่างบานถัดไป · ขวาช่องเก็บของต่อ ตู้ไม้กวาด ----------
function classroom(c, p, G) { const { n, top } = G; if (top) rect(c, 0, -top, SW, top, p.wall); for (let y = 4; y > -top; y -= 8) if (y < 0) for (let x = -n; x < SW + n; x++) if (md(x, 8) === (md(y, 16) === 4 ? 2 : 6)) px(c, x, y, p.wall2);
  cols(n, x => { for (let y = 4; y < 50; y += 8) if (md(x, 8) === (y % 16 === 4 ? 2 : 6)) px(c, x, y, p.wall2); if (md(x, 16) === 15) rect(c, x, 53, 1, 16, p.wains2); }); beam(c, G, p.boardF, p.trim);
  floorRows(71, 4, G, (y, i, h) => { if (y >= SH) rect(c, 0, y, SW, h, p.floor); rect(c, 0, y, SW, 1, p.floor2); for (let x = -n; x < SW + n; x++) if (md(x - y * 7, 26) === 0 && (y >= SH || x < 0 || x >= SW)) rect(c, x, y + 1, 1, h - 1, p.seam); });
  const X = -n; rect(c, X, 5, n - 2, 46, p.frame); rect(c, X, 7, n - 4, 42, p.sky); rect(c, X, 26, n - 4, 12, p.sky2); rect(c, X, 29, n - 4, 3, p.mtnF); [[31, 2, 0], [33, 2, 1], [35, 3, 0]].forEach(([y, h, i]) => rect(c, X, y, n - 4, h, i ? p.pad1 : p.pad0)); rect(c, X, 38, n - 4, 11, p.yard); rect(c, X, 37, n - 4, 1, p.fence); for (let x = X; x < -4; x++) if (md(x, 3) === 1) rect(c, x, 34, 1, 4, p.fence);
  if (n > 18) rect(c, -18, 7, 2, 42, p.frame); rect(c, X, 26, n - 4, 1, p.frame2); rect(c, X, 49, n, 3, p.frame2); rect(c, X, 49, n, 1, p.frame);
  rect(c, SW, 44, 11, 25, p.cub3); for (let r = 0; r < 2; r++) { const y = 45 + r * 12, q = r ? p.g3 : p.g5; rect(c, 161, y, 8, 11, p.cub2); rect(c, 161, y, 8, 1, p.cub3); rect(c, 162, y + 4, 6, 7, q); rect(c, 163, y + 3, 4, 1, q); px(c, 164, y + 6, p.n1); }
  if (n >= 9) { rect(c, 172, 18, 14, 53, p.metal2); rect(c, 172, 18, 13, 52, p.frame2); rect(c, 173, 20, 5, 49, p.frame); rect(c, 179, 20, 5, 49, p.frame); [23, 25, 27].forEach(y => { rect(c, 174, y, 3, 1, p.metal2); rect(c, 180, y, 3, 1, p.metal2); }); rect(c, 177, 42, 1, 5, p.metal2); rect(c, 179, 42, 1, 5, p.metal2); blob(c, 179, 70.8, 8, 1, p.shade); } }

// ---------- ศาลเจ้า: ป่าต่อสองข้าง หอสักการะวาดต่อจนชายคาขวา · ซ้ายโคมหิน ----------
function shrineMid(c, p) { const wi = !!p.sn; rect(c, 0, 42, SW, 12, p.for0); [[-20, 28, 13], [-34, 31, 13], [-46, 27, 13], [166, 28, 13], [180, 25, 14], [194, 30, 13], [-14, 41, 11], [-30, 40, 12], [-44, 42, 11], [160, 40, 12], [176, 42, 11], [190, 40, 12]].forEach(([x, y, r], i) => { clumpPad(c, x + r / 2, y + r * .5, r, r * .9, [p.for0, p.for1, p.for2, p.for3], 151 + i * 7); if (wi) blob(c, x + r / 2, y, r * .6, 1.2, p.sn); }); }
function shrine(c, p, G) { const { n, bot } = G, wi = !!p.sn, X = SW;
  rect(c, 0, SH, SW, bot, p.gravel); for (let y = 57; y < SH + bot; y += 4) for (let x = -n; x < SW + n; x++) if ((y >= SH || x < 0 || x >= SW) && md(x * 3 + y, 17) < 4) px(c, x, y + md(x, 2), p.gravel2);
  for (let y = 72; y < SH + bot; y += 5) for (let x = -96 + (y % 10 ? -6 : 0); x < SW + 96; x += 12) if (x + 12 > -n && x < SW + n && (y > 86 || x < 1 || x > SW - 12)) { rect(c, x, y, 11, 4, p.path); rect(c, x, y, 11, 1, p.stone3); rect(c, x + 11, y, 1, 4, p.path2); }
  rect(c, X, 64, 22, 8, p.stone2); rect(c, X, 64, 22, 1, p.stone3); rect(c, X, 40, 16, 24, p.dark); rect(c, X, 40, 16, 2, p.wood2); for (let x = 164; x < 176; x += 5) rect(c, x, 46, 1, 12, p.wood2); rect(c, X, 58, 16, 2, p.wood); rect(c, X, 46, 16, 1, p.wood); rect(c, 172, 40, 4, 24, p.wood); rect(c, 172, 40, 1, 24, p.wood3); rect(c, 175, 40, 1, 24, p.wood2); rect(c, X, 36, 16, 4, p.wood); rect(c, X, 36, 16, 1, p.wood3); rect(c, X, 39, 16, 1, p.wood2);
  poly(c, [[160, 16], [164, 16], [182, 26], [190, 30], [178, 33], [160, 33]], p.roof); poly(c, [[160, 33], [178, 33], [190, 30], [188, 32], [180, 35], [160, 35]], p.eave); for (let x = 162; x < 182; x += 4) { const y = x < 165 ? 17 : 17 + Math.round((x - 164) * .56); rect(c, x, y, 1, 30 - y, p.roof2); } rect(c, X, 15, 4, 2, p.roof3); rect(c, 186, 29, 4, 2, p.roof3);
  if (wi) { poly(c, [[160, 15], [164, 15], [181, 25], [189, 29], [180, 27], [163, 18], [160, 18]], p.sn); rect(c, X, 33, 18, 1, p.sn2); } blob(c, 172, 72.2, 12, 1.2, p.shade);
  if (n >= 9) { const d = -8; if (p.glow) blob(c, d, 48, 9, 8, p.glow); rect(c, d - 6, 69, 12, 3, p.stone2); rect(c, d - 2, 60, 4, 9, p.stone); rect(c, d - 5, 58, 10, 2, p.stone2); rect(c, d - 4, 52, 8, 6, p.stone); rect(c, d - 2, 54, 4, 3, p.lwin); poly(c, [[d - 7, 53], [d, 48], [d + 7, 53]], p.stone2); rect(c, d - 1, 46, 2, 2, p.stone2); rect(c, d - 4, 52, 1, 6, p.stone3); if (wi) { poly(c, [[d - 6, 52.6], [d, 47.6], [d + 6, 52.6], [d, 50]], p.sn); rect(c, d - 5, 57, 10, 1, p.sn); } blob(c, d, 72.2, 8, 1, p.shade); } }

// ---------- ออนเซ็น: ภูเขากับป่าต่อสองข้าง · ซ้ายรั้วไผ่กับโคมตั้ง · ขวากอไผ่ ----------
function onsenMid(c, p) { const wi = !!p.sn; poly(c, [[-50, 30], [-30, 18], [-12, 30], [0, 42], [0, 52], [-50, 52]], p.mtn); poly(c, [[160, 26], [176, 17], [196, 30], [214, 24], [214, 52], [160, 52]], p.mtn); poly(c, [[-50, 40], [-24, 34], [2, 48], [2, 56], [-50, 56]], p.mtn2); poly(c, [[158, 37], [180, 40], [214, 33], [214, 56], [158, 56]], p.mtn2);
  rect(c, 0, 50, SW, 7, p.for0); const R = seedRng(19); for (let i = 0; i < 20; i++) { const x = i < 10 ? -6 - i * 7.4 + R() * 3 : 162 + (i - 10) * 7.4 + R() * 3, y = 44 + R() * 5, r = 5 + R() * 2; blob(c, x, y + 1, r, r * .8, p.for0); blob(c, x - .4, y, r - .8, r * .7 - .6, p.for1); blob(c, x - 1, y - 1, r * .5, r * .35, p.for2); px(c, Math.floor(x - 1), Math.floor(y - r * .6), p.for3); if (wi) blob(c, x, y - r * .5, r * .55, 1, p.sn); } }
function onsen(c, p, G) { const { n, bot } = G, L = p.line, wi = !!p.sn; rect(c, 0, 56, SW, 2, p.stone);
  for (let y = 58; y < SH + bot; y += 5) { if (y >= SH) rect(c, 0, y, SW, 5, p.stone); for (let x = -90 + (y % 10 ? -5 : 0); x < SW + 90; x += 10) if (x + 10 > -n && x < SW + n && (y > 86 || x < 1 || x > SW - 10)) { rect(c, x, y, 10, 5, p.stone); rect(c, x, y, 9, 4, p.stone3); rect(c, x + 9, y, 1, 4, p.stone2); rect(c, x, y + 4, 10, 1, p.stone2); } }
  rect(c, -n, 42, n - 3, 18, p.bamboo2); for (let x = -n; x < -3; x++) { if (md(x, 3) !== 0) rect(c, x, 41, 1, 19, md(x, 3) === 1 ? p.bamboo : mix(p.bamboo, p.bamboo2, .5)); } rect(c, -n, 45, n - 3, 1, p.wood2); rect(c, -n, 55, n - 3, 1, p.wood2); if (wi) rect(c, -n, 40, n - 3, 1, p.sn);
  if (n >= 9) { if (p.glow) blob(c, -9, 54, 10, 10, p.glow); rect(c, -14, 46, 10, 20, L); rect(c, -13, 47, 8, 18, p.wood); rect(c, -12, 49, 6, 11, night(p) ? '#ffe3a0' : p.norT); rect(c, -10, 51, 2, 7, p.nor); px(c, -11, 53, p.nor); px(c, -8, 55, p.nor); rect(c, -15, 45, 12, 1, p.wood2); rect(c, -13, 66, 2, 2, L); rect(c, -7, 66, 2, 2, L); blob(c, -9, 68.4, 8, 1, p.shade); }
  rect(c, SW, 42, 1, 20, L); if (n >= 9) { const q = [p.bamboo, p.bamboo2]; [[166, 3], [171, 2], [175, 3], [181, 2], [186, 3]].forEach(([x, w], i) => { rect(c, x, 8 + i % 3 * 4, w, 54, q[i % 2]); rect(c, x, 8 + i % 3 * 4, 1, 54, mix(p.bamboo, '#ffffff', night(p) ? .1 : .3)); for (let y = 56; y > 10; y -= 8) rect(c, x, y - i, w, 1, mix(p.bamboo2, '#000000', .25)); for (let j = 0; j < 5; j++) { const y = 10 + j * 8 + i * 2, d = (i + j) & 1 ? 1 : -1; [[2, 0], [4, 1], [3, 2]].forEach(([dx, dy], z) => seg(c, x + 1 + d * dx, y + dy, x + 1 + d * (dx + 3), y + dy + 2, z % 2 ? p.for2 : p.for1)); if (wi) rect(c, x + (d > 0 ? 3 : -5), y - 1, 3, 1, p.sn); } }); blob(c, 176, 62, 14, 2, p.for0); blob(c, 175, 61.4, 12, 1.4, p.for1); } }
function onsenFront(c, p, { n }) { for (let x = SW; x < SW + Math.min(n, 9); x++) if (md(x, 3) === 1) { rect(c, x, 78, 1, 8, p.bamboo2); px(c, x, 77, p.bamboo); } }

// ---------- ตลาดเช้า: หน้าอาคารต่อ · ซ้ายแผงดอกไม้ · ขวาแผงขนมปัง ----------
function stall(c, p, x0, x1, A, B) { const w = x1 - x0; rect(c, x0 + 1, 43, 1, 29, p.wd2); rect(c, x1 - 2, 43, 1, 29, p.wd2); poly(c, [[x0 - 2, 44], [x0 + 3, 38], [x1 - 3, 38], [x1 + 2, 44]], p.tent); rect(c, x0 + 3, 38, w - 6, 1, p.tent2);
  for (let x = x0 - 2, i = 0; x < x1 + 2; x += 4, i++) poly(c, [[x, 44], [x + 4, 44], [x + 4, 47], [x + 2, 48], [x, 47]], i % 2 ? B : A); rect(c, x0 - 2, 44, w + 4, 1, A); poly(c, [[x0, 72], [x1, 72], [x1 + 9, 76], [x0 + 9, 76]], p.shade); rect(c, x0, 61, w, 2, p.wd3); rect(c, x0 + 1, 63, w - 2, 9, p.wd); for (let x = x0 + 5; x < x1; x += 6) rect(c, x, 63, 1, 9, p.wd2); }
function market(c, p, G) { const { n, bot } = G; [[-n, n - 2, p.c3], [162, n, p.c2]].forEach(([x, w, wall]) => { if (w < 1) return; rect(c, x, 27, w, 27, wall); rect(c, x, 25, w, 3, p.froof2); rect(c, x, 25, w, 1, p.sn || p.froof); rect(c, x, 40, w, 1, p.balc); // อาคารข้างสถานี
    for (let u = x; u < x + w; u++) if (md(u, 6) > 1) { rect(c, u, 31, 1, 5, p.cwin && md(u, 12) > 5 ? p.cwin : p.win); rect(c, u, 43, 1, 7, p.win); } }); rect(c, 0, 54, SW, 36 + bot, p.plaza);
  for (let y = 56; y < SH + bot; y += 6) for (let x = -96 + (y % 12 ? -6 : 0); x < SW + 96; x += 12) if (x + 12 > -n && x < SW + n && (y > 85 || x < 1 || x > SW - 12)) { rect(c, x, y, 11, 1, p.plaza2); rect(c, x + 11, y - 5, 1, 6, p.plaza2); rect(c, x + 1, y + 1, 9, 1, p.plaza3); }
  if (n < 9) return; const o = mktOpen(G.A.ms); stall(c, p, -33, -5, p.b5 || p.rd, p.aiS); stall(c, p, 165, 193, p.edge, p.tent); const q = tone(p, { r: '#e0607a', y: '#f2c94e', w: '#fff6ea', v: '#a98ad0', g: '#5f9a52', br: '#d99a4e', br2: '#b87430' });
  if (o) { [-30, -24, -18, -12].forEach((x, i) => { rect(c, x, 57, 5, 4, p.tub); rect(c, x, 57, 5, 1, p.band); for (let j = 0; j < 4; j++) { rect(c, x + 1 + j, 54 - (j & 1), 1, 3, q.g); blob(c, x + 1.5 + j, 53 - (j & 1) * 1.5, 1.2, 1.1, [q.r, q.y, q.w, q.v][(i + j) % 4]); } }); [168, 175, 182].forEach((x, i) => { rect(c, x - 1, 59, 7, 2, p.zaru); for (let j = 0; j < 3; j++) { blob(c, x + .5 + j * 2, 57.6 - (j & 1), 1.8, 1.4, i & 1 ? q.br2 : q.br); px(c, x + j * 2, 57 - (j & 1), p.tent); } }); }
  else [[-32, -6], [166, 192]].forEach(([a, b]) => { poly(c, [[a, 72], [a + 1, 57], [b - 1, 57], [b, 72]], p.tarp); rect(c, a + 1, 57, b - a - 2, 1, p.tarp3); for (let x = a + 6; x < b - 2; x += 10) rect(c, x, 57, 1, 15, p.tarp2); rect(c, a, 64, b - a, 1, p.rope); }); }

// ---------- โตเกียว: ตึกและทางเท้าต่อสองข้าง · ซ้ายร้านกาแฟ · ขวาร้านหนังสือ ----------
function tokyoMid(c, p) { const R = seedRng(79); [[-13, 30, 12, 2], [-26, 37, 12, 1], [-39, 27, 11, 0], [161, 29, 12, 1], [174, 38, 13, 2], [188, 31, 11, 3]].forEach(([x, y, w, i]) => { rect(c, x, y, w, 58 - y, [p.tb1, p.tb2, p.tb3, p.tb4][i]); rect(c, x, y, w, 1, p.tbt); for (let wy = y + 2; wy < 56; wy += 3) for (let wx = x + 1; wx < x + w - 1; wx += 2) if (R() < .5) rect(c, wx, wy, 1, 2, p.cwin && R() < .55 ? p.cwin : p.tbw); }); }
function tokyo(c, p, G) { const { n, bot } = G; rect(c, 0, SH, SW, bot, p.walk); for (let y = 88; y < SH + bot; y += 5) rect(c, 0, y, SW, 1, p.walk2); for (let y = 74, r = 0; y < SH + bot; y += 5, r++) for (let x = -n; x < SW + n; x++) if (md(x, 12) === (r % 2) * 6 && (y >= SH || x < 0 || x >= SW)) rect(c, x, y, 1, 4, p.walk2);
  if (n < 9) return; rect(c, -32, 40, 30, 34, p.sw); rect(c, -32, 40, 30, 1, p.sw2); rect(c, -29, 42, 24, 5, p.nr); for (let x = -26; x < -7; x += 4) rect(c, x, 44, 2, 1, p.sg); rect(c, -14, 51, 10, 23, p.crc); rect(c, -12, 53, 6, 11, p.swin); rect(c, -7, 65, 1, 3, p.sg); rect(c, -30, 51, 14, 13, p.swin); rect(c, -30, 64, 14, 10, p.sw2);
  rect(c, 163, 38, 32, 36, p.crw); rect(c, 163, 38, 32, 1, p.sw2); rect(c, 165, 40, 28, 6, p.sr); for (let x = 168; x < 191; x += 4) rect(c, x, 42, 2, 2, p.sg); rect(c, 165, 49, 17, 15, p.swin); for (let y = 0; y < 2; y++) for (let i = 0; i < 6; i++) rect(c, 167 + i * 2.5 | 0, 51 + y * 6, 2, 5, [p.tw1, p.nr, p.crs, p.cr1, p.pb][(i + y * 2) % 5]); rect(c, 165, 64, 17, 10, p.crc); rect(c, 184, 49, 9, 25, p.crc); rect(c, 186, 51, 5, 12, p.swin); }

// ลำดับชั้น: far (หลังเมฆ) → เมฆ → mid (หลังรถไฟ) → รถไฟ → bg · draw วาดเฉพาะของที่นิ่งลงแคช แล้วประกอบกับเมฆ รถไฟ หิมะ ทุกครั้งที่ฉากวาดใหม่
const WIDE = {
  room: { own: 1, bg: room }, konbini: { own: 1, bg: konbini }, cafe: { bg: cafe }, classroom: { bg: classroom },
  garden: { own: 1, bg: garden, drop: 1 }, shrine: { mid: shrineMid, bg: shrine, drop: 1 }, onsen: { mid: onsenMid, bg: onsen, front: onsenFront, drop: 1 },
  station: { mid: stationMid, bg: station }, market: { bg: market }, tokyo: { mid: tokyoMid, bg: tokyo },
};
let KEY = '', LAY = null;
// ฟ้าตามฤดูเหนือฉาก (js/scenes-season.js skyWide) · ที่ที่ไม่มีฟ้าตามฤดูใช้ skyTop
const seasonTop = (c, id, p, G) => { const g = c.canvas.getContext('2d'), v = cvs(c.canvas.width, c.canvas.height); if (!sea.skyWide(id, v.getContext('2d'), p, G.top, G.A, G.n)) return skyTop(c, p, G); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(v, 0, 0); g.restore(); };
const layers = (id, s, p, G) => { const W = WIDE[id], H = SH + G.top + G.bot; G.front = cvs(SW + 2 * G.n, H); const mk = f => { const v = cvs(SW + 2 * G.n, H); f(pen(v, G)); return v; };
  return { front: G.front, far: s.far && mk(c => { seasonTop(c, id, p, G); s.far(c, p); rect(c, 0, 35, SW, 1, p.sky2 + '99'); }), mid: s.mid && !W.own && mk(c => { if (W.mid) W.mid(c, p, G); s.mid(c, p); }),
    bg: mk(c => { if (!W.own) s.bg(c, p); W.bg(c, p, G); if (W.own) return; outlined(c, G, p.line, g => { s.fg(g, p); if (W.front) W.front(g, p, G); }); }) }; };
// over = ของตามฤดูชุดเดียวกับแนวตั้ง (ผืนโปร่งใสขนาดเท่า c) · c = ผืนผ้าใบ · id = ที่ · s = ฉากใน SCENES · p = ชุดสี · A = เวลา/ช่วงวันของ paint() · G = { n, top, bot } · scene = ผืนฉากที่วาดเสร็จ · warm = สีแสงอุ่น · key = รหัสช่วงวันของฉาก
function draw(c, id, s, p, A, G, scene, warm, key, over) { if (!WIDE[id]) return; const W = SW + 2 * G.n, H = SH + G.top + G.bot, day = id === 'market' ? mktOpen(A.ms) : ''; G = { ...G, A };
  const k2 = [id, key, new Date(A.ms).toDateString(), season(A.ms), G.n, G.top, G.bot, night(p), day].join('|'); if (k2 !== KEY) { KEY = k2; LAY = layers(id, s, p, G); }
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  if (LAY.far) g.drawImage(LAY.far, 0, 0); g.translate(G.n, G.top);
  if (s.air) s.air({ drawImage: (im, x, y) => { const P = SW + im.width; [x - P, x, x + P].forEach(q => g.drawImage(im, q, y)); } }, p, A); // เมฆวนรอบฉากที่คาบ 160 + ความกว้างเมฆ จึงต่อกันพอดีทั้งสองข้าง
  if (LAY.mid) g.drawImage(LAY.mid, -G.n, -G.top); if (s.back) { s.back(g, p, A); if (season(A.ms) === 'winter') fall(g, A, 'winter', [-G.n, 9, W, 64], Math.round(26 * W / SW)); } g.drawImage(LAY.bg, -G.n, -G.top); if (over) g.drawImage(over, -G.n, -G.top);
  if (WIDE[id].drop) { const se = season(A.ms); fall(g, A, se, se === 'winter' ? [-G.n, -G.top - 3, W, H] : [-G.n, 10, W, 80], Math.round((se === 'winter' ? 30 : 11) * W / SW)); }
  if (warm) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = warm; g.fillRect(-G.n, -G.top, W, H); g.restore(); }
  g.drawImage(scene, 0, 0); }
// front = ของฉากหน้าของผืนนี้ (เสา พุ่มไม้ กระถาง) ใช้บังตัวสัตว์
return { draw, front: () => LAY && LAY.front, has: id => !!WIDE[id] };
};
