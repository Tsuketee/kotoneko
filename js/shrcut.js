// คัตซีนเสี่ยงเซียมซี (แบบ ค มุมกว้างหลายช็อต · เจ้าของเลือก 2026-11-29 · หน้าเทียบ https://claude.ai/artifact/W6LCMTxNoUy4pPhyavBeri)
// พิกเซล 192×256 ละเอียดกว่าฉากแมว (160×90) · ยาว SHC_T วินาที 4 ช็อต: 1 แมวกวักสั่นกระดิ่งหน้าหอ → 2 มุมต่ำ ชูกล่องเขย่ากลางฟ้า → 3 ไม้พุ่งขึ้นฟ้า บอกเลขไม้ → 4 ผลลงมาในกรอบไม้ กลีบซากุระ
// ลาง (res.rare = ลายหายาก หรือ 大吉) ขึ้นตั้งแต่ช็อต 3 เท่านั้น: ฟ้ายามเย็นมีดาว ไม้และหางแสงสีทอง · ช็อต 4 แสงพุ่งรอบกรอบ · ก่อนช็อต 3 ทุกผลเหมือนกันทุกพิกเซล (e2e "คัตซีนเซียมซี")
// shrCut(kind, res, done): kind 'kuji' เซียมซีลายขน (res.coat res.name) · 'luck' เซียมซีวันนี้ (res.luck = แถวใน SHR_LUCK) · res.no = เลขไม้ 0–9 · แตะ/กดปุ่ม = ข้าม · ปิดอนิเมชันในระบบ = เรียก done ทันที
// shrCutFrame(kind, t, res) วาดเฟรมที่เวลา t ลง canvas ใหม่ (ฟังก์ชันเดียวกับตอนเล่น · ไม่สุ่ม)
const SHC_W = 192, SHC_H = 256, SHC_T = 3, SHC_CUT = [0, .9, 1.9, 2.5, 3];
const SHC_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'], SHC_NUMR = ['いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう'];
const SHC_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const shcSeg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const shcOut = x => 1 - Math.pow(1 - x, 3);
const shcBack = x => { const k = 1.7; return 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
const shcHex = h => { const s = h.replace('#', ''), f = s.length === 3 ? s.split('').map(c => c + c).join('') : s; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) || 0); };
const shcMix = (a, b, t) => { const x = shcHex(a), y = shcHex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function shcPal() {
  const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue('--sh' + n).trim() || '#888888', dk = typeof pdark === 'function' && pdark();
  const p = { sky: v('sky'), red: v('red'), red2: v('red2'), wood: v('wood'), wood2: v('wood2'), paper: v('paper'), ink: v('ink'), gold: v('gold'), white: v('white'), line: v('line'), pink: v('pink'), gravel: v('gravel'), dk };
  return Object.assign(p, dk ? { roof: '#353c44', roof2: '#262b31', tree: '#2f4a3c', tree2: '#24382e', grass: '#2c3a2a', stone: '#625d57', stone2: '#4c4843', rope: '#8f7f5a', rope2: '#6e6146', cloud: '#3a4a62', hor: '#3a4a62' }
    : { roof: '#5f6a70', roof2: '#4a5358', tree: '#5f9e6a', tree2: '#4b8457', grass: '#8fbf7a', stone: '#c9c3b8', stone2: '#aaa294', rope: '#d9c08a', rope2: '#b39a62', cloud: '#ffffff', hor: shcMix(p.sky, '#ffffff', .5) });
}
// ---------- ตัวช่วยวาดพิกเซล (พิกัดปัดลงเป็นจุด) ----------
const shcR = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function shcE(c, cx, cy, rx, ry, col) { c.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const d = 1 - ((y + .5 - cy) / ry) ** 2; if (d < 0) continue; const hw = rx * Math.sqrt(d), x0 = Math.round(cx - hw), x1 = Math.round(cx + hw); if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1); } }
const shcEo = (c, cx, cy, rx, ry, col, ln) => { shcE(c, cx, cy, rx + 1, ry + 1, ln); shcE(c, cx, cy, rx, ry, col); };
function shcP(c, P, col) {
  c.fillStyle = col; const ys = P.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) { const yc = y + .5, xs = []; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length]; if ((ay <= yc) !== (by <= yc)) xs.push(ax + (yc - ay) / (by - ay) * (bx - ax)); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) c.fillRect(a, y, b - a, 1); } }
}
const shcPo = (c, P, col, ln) => { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) shcP(c, P.map(([x, y]) => [x + dx, y + dy]), ln); shcP(c, P, col); };
function shcLine(c, x0, y0, x1, y1, w, col, col2) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) { const f = i / n; shcE(c, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, w / 2, w / 2, col2 && (i >> 2) % 2 ? col2 : col); } }
function shcGrad(c, y0, y1, a, b) { for (let y = y0; y < y1; y++) { const f = (y - y0) / Math.max(1, y1 - y0 - 1); for (let x = 0; x < SHC_W; x++) { c.fillStyle = SHC_BAYER[(y % 4) * 4 + x % 4] / 16 < f ? b : a; c.fillRect(x, y, 1, 1); } } }
const shcStar = (c, x, y, z, col) => { x = Math.round(x); y = Math.round(y); shcR(c, x - z, y, z * 2 + 1, 1, col); shcR(c, x, y - z, 1, z * 2 + 1, col); if (z > 1) shcR(c, x - 1, y - 1, 3, 3, col); };
const shcCv = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; const g = v.getContext('2d'); g.imageSmoothingEnabled = false; return [v, g]; };
const SHC_MEMO = new Map();
const shcMemo = (key, mk) => { if (!SHC_MEMO.has(key)) { if (SHC_MEMO.size > 60) SHC_MEMO.clear(); SHC_MEMO.set(key, mk()); } return SHC_MEMO.get(key); };
// ตัวหนังสือญี่ปุ่นแบบพิกเซล: วาดด้วยฟอนต์แล้วตัดขอบเป็นจุดทึบ
function shcTxt(str, size, col) {
  return shcMemo(`t|${str}|${size}|${col}`, () => {
    const font = `700 ${size}px "Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif`, [, mg] = shcCv(1, 1); mg.font = font;
    const w = Math.ceil(mg.measureText(str).width) + 2, h = size + 4, [v, g] = shcCv(w, h);
    g.font = font; g.textBaseline = 'top'; g.fillStyle = '#000'; g.fillText(str, 1, 1);
    const d = g.getImageData(0, 0, w, h).data; g.clearRect(0, 0, w, h); g.fillStyle = col;
    for (let i = 3; i < d.length; i += 4) if (d[i] >= 110) g.fillRect(((i - 3) / 4) % w, Math.floor((i - 3) / 4 / w), 1, 1);
    return v;
  });
}
const shcText = (c, str, x, y, size, col, center) => { const v = shcTxt(str, size, col); c.drawImage(v, Math.round(center ? x - v.width / 2 : x), Math.round(y)); };
const shcSpr = (c, v, x, y, a) => { c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(a * Math.PI / 180); c.drawImage(v, -Math.round(v.width / 2), -Math.round(v.height / 2)); c.restore(); };

// ---------- ตัวละครและของ ----------
// แมวกวัก (จุดอ้างอิง = กลางเท้า · สูงราว 125 หน่วย × s) · paw = มุมแขนที่กวัก · hold = ชูสองมือถือกล่อง (ไม่วาดแขนกวัก) · bow = ก้มหัว (หน่วย)
function shcNeko(c, K, x, y, s, o = {}) {
  const X = u => x + u * s, Y = u => y + (u + (o.bow || 0) * (u < -60 ? 1 : 0)) * s, L = K.line, W = K.white;
  const tail = [[22, -14], [34, -16], [40, -26], [38, -36]]; for (let i = 0; i < 3; i++) shcLine(c, X(tail[i][0]), Y(tail[i][1]), X(tail[i + 1][0]), Y(tail[i + 1][1]), 7 * s + 2, L);
  for (let i = 0; i < 3; i++) shcLine(c, X(tail[i][0]), Y(tail[i][1]), X(tail[i + 1][0]), Y(tail[i + 1][1]), 7 * s, W);
  shcEo(c, X(0), Y(-36), 33 * s, 35 * s, W, L);
  shcEo(c, X(-14), Y(-3), 10 * s, 5 * s, W, L); shcEo(c, X(14), Y(-3), 10 * s, 5 * s, W, L);
  shcEo(c, X(0), Y(-22), 11 * s, 9 * s, K.gold, L); shcR(c, X(-4), Y(-23), 8 * s, Math.max(1, s * 1.5), shcMix(K.gold, L, .5));
  for (const sd of [-1, 1]) { shcPo(c, [[X(25 * sd), Y(-96)], [X(22 * sd), Y(-122)], [X(5 * sd), Y(-107)]], W, L); shcP(c, [[X(21 * sd), Y(-101)], [X(19.5 * sd), Y(-115)], [X(10 * sd), Y(-106)]], K.pink); }
  shcEo(c, X(0), Y(-82), 29 * s, 28 * s, W, L);
  shcE(c, X(-16), Y(-98), 10 * s, 7 * s, '#f2a541'); shcE(c, X(19), Y(-101), 7 * s, 6 * s, '#3a3434');
  for (const sd of [-1, 1]) { const ex = X(10 * sd), ey = Y(-85); if (o.blink) shcR(c, ex - 4 * s, ey, 8 * s, Math.max(1, 1.6 * s), L); else { shcR(c, ex - 4 * s, ey - 1 * s, Math.max(1, 2 * s), Math.max(1, 2 * s), L); shcR(c, ex - 2 * s, ey + 1 * s, 4 * s, Math.max(1, 2 * s), L); shcR(c, ex + 2 * s, ey - 1 * s, Math.max(1, 2 * s), Math.max(1, 2 * s), L); } shcE(c, X(17 * sd), Y(-74), 5 * s, 3 * s, K.pink); }
  shcR(c, X(-2), Y(-78), Math.max(1, 4 * s), Math.max(1, 3 * s), K.pink);
  shcR(c, X(-25), Y(-61), 50 * s, 8 * s, L); shcR(c, X(-24), Y(-60), 48 * s, 6 * s, K.red);
  shcEo(c, X(0), Y(-50), 6.5 * s, 6.5 * s, K.gold, L); shcR(c, X(-4), Y(-50), 8 * s, Math.max(1, s), L);
  if (!o.hold) { const a = ((o.paw || 0) - 20) * Math.PI / 180, ax = X(-24), ay = Y(-54), hx = ax + Math.sin(a) * 30 * s, hy = ay - Math.cos(a) * 30 * s; shcLine(c, ax, ay, hx, hy, 12 * s + 2, L); shcLine(c, ax, ay, hx, hy, 12 * s, W); shcEo(c, hx, hy, 8 * s, 8 * s, W, L); }
}
// กล่องเซียมซีหกเหลี่ยม (สไปรต์ · รูอยู่ด้านบน) · s = ขนาด (1 = กว้าง 44 สูง 66)
function shcBox(K, s) {
  return shcMemo(`box|${s}|${K.red}`, () => {
    const w = Math.ceil(70 * s), h = Math.ceil(84 * s), [v, g] = shcCv(w, h), cx = w / 2, cy = h / 2 + 4 * s, X = u => cx + u * s, Y = u => cy + u * s, L = K.line;
    shcPo(g, [[X(-22), Y(-26)], [X(22), Y(-26)], [X(22), Y(30)], [X(-22), Y(30)]], K.red, L);
    shcPo(g, [[X(-22), Y(-26)], [X(-15), Y(-35)], [X(15), Y(-35)], [X(22), Y(-26)]], K.red2, L);
    shcR(g, X(-8), Y(-25), Math.max(1, s), 54 * s, shcMix(K.red, L, .35)); shcR(g, X(8), Y(-25), Math.max(1, s), 54 * s, shcMix(K.red, L, .35));
    shcR(g, X(-4), Y(-37), 8 * s, 3 * s, L);
    shcR(g, X(-8), Y(-16), 16 * s, 38 * s, L); shcR(g, X(-7), Y(-15), 14 * s, 36 * s, K.paper);
    [...'みくじ'].forEach((ch, i) => { const t = shcTxt(ch, Math.max(7, Math.round(9 * s)), L); g.drawImage(t, Math.round(cx - t.width / 2), Math.round(Y(-14 + i * 11.5))); });
    for (const sd of [-1, 1]) shcEo(g, X(24 * sd), Y(6), 8 * s, 8 * s, K.white, L);
    return v;
  });
}
// ไม้เซียมซี (สไปรต์ · เลขอยู่ปลายบน) · gold = ลาง
function shcStick(K, no, gold, s) {
  return shcMemo(`stk|${no}|${gold}|${s}|${K.line}`, () => {
    const w = Math.ceil(14 * s), h = Math.ceil(66 * s), [v, g] = shcCv(w, h), body = gold ? '#f7d774' : K.wood2;
    shcR(g, w / 2 - 4 * s - 1, 1, 8 * s + 2, h - 2, K.line); shcR(g, w / 2 - 4 * s, 2, 8 * s, h - 4, body); shcR(g, w / 2 - 4 * s, 2, 2 * s, h - 4, shcMix(body, '#ffffff', .35));
    shcR(g, w / 2 - 4 * s, h - 12 * s, 8 * s, 3 * s, K.red);
    const t = shcTxt(SHC_NUM[no], Math.round(9 * s), K.line); g.drawImage(t, Math.round(w / 2 - t.width / 2), Math.round(4 * s));
    return v;
  });
}
// ใบเซียมซีวันนี้ (ดวงตัวตั้ง)
function shcSlip(c, K, L, cx, cy) {
  shcR(c, cx - 19, cy - 40, 38, 80, K.line); shcR(c, cx - 18, cy - 39, 36, 78, K.paper); shcR(c, cx - 14, cy - 35, 28, 1, K.red); shcR(c, cx - 14, cy + 34, 28, 1, K.red); shcR(c, cx - 14, cy - 35, 1, 70, K.red); shcR(c, cx + 13, cy - 35, 1, 70, K.red);
  const ch = [...L.jp]; ch.forEach((x, i) => shcText(c, x, cx, cy - 12 * ch.length + i * 24, 20, K.red, true));
}
// แมวลายขนที่ได้: ใช้ภาพแมวพิกเซลตัวจริงของแอป (ท่านั่ง 48×48) ขยาย 2 เท่า
function shcCoat(c, K, coat, cx, cy) {
  const T = window.PixelCat && PixelCat._t; if (!T) return;
  const v = shcMemo(`coat|${coat}|${K.dk}`, () => { const [cv, g] = shcCv(48, 48); try { T.draw(g, T.frame('sit', 0, K.dk ? 'dark' : 'light', coat, 'none')); } catch (e) { console.warn('วาดลายขนในคัตซีนไม่ได้', coat, e); } return cv; });
  c.drawImage(v, Math.round(cx - 48), Math.round(cy - 56), 96, 96);
}
// ---------- ฉาก ----------
function shcCloud(c, K, x, y, s) { for (const [dx, dy, r] of [[0, 0, 12], [11, -5, 9], [-10, -2, 7], [20, 1, 6]]) shcE(c, x + dx * s, y + dy * s, r * s * 1.3, r * s * .8, K.cloud); }
function shcHall(K) {
  return shcMemo(`hall|${K.sky}|${K.red}`, () => {
    const [v, c] = shcCv(SHC_W, SHC_H), L = K.line;
    shcGrad(c, 0, 128, K.sky, K.hor); shcCloud(c, K, 36, 44, 1); shcCloud(c, K, 150, 58, .8);
    for (let i = 0; i < 14; i++) shcE(c, i * 15 + 2, 116 + (i % 3) * 3, 12, 15, i % 2 ? K.tree : K.tree2);
    shcR(c, 0, 120, SHC_W, 70, K.tree2);
    shcR(c, 0, 186, SHC_W, 70, K.gravel); shcR(c, 74, 186, 44, 70, shcMix(K.gravel, L, .08));
    for (let i = 0; i < 70; i++) shcR(c, (i * 53) % SHC_W, 190 + (i * 29) % 46, 1, 1, shcMix(K.gravel, L, .25));
    for (const lx of [16, 176]) { shcR(c, lx - 7, 176, 14, 4, K.stone2); shcR(c, lx - 3, 152, 6, 24, K.stone); shcR(c, lx - 7, 140, 14, 12, K.stone); shcR(c, lx - 3, 143, 6, 6, K.dk ? '#f6d27a' : '#fff3c4'); shcP(c, [[lx - 10, 140], [lx, 132], [lx + 10, 140]], K.stone2); }
    shcR(c, 30, 96, 132, 84, L); shcR(c, 34, 98, 8, 80, K.red); shcR(c, 150, 98, 8, 80, K.red); shcR(c, 42, 98, 108, 80, K.red2);
    shcR(c, 48, 106, 96, 62, K.paper); for (let x = 48; x <= 144; x += 8) shcR(c, x, 106, 1, 62, K.wood2); for (let y = 106; y <= 168; y += 8) shcR(c, 48, y, 96, 1, K.wood2);
    shcPo(c, [[6, 96], [22, 82], [58, 72], [96, 68], [134, 72], [170, 82], [186, 96], [152, 92], [96, 88], [40, 92]], K.roof, L);
    shcR(c, 62, 64, 68, 5, K.roof2); shcR(c, 24, 92, 144, 6, K.wood); shcR(c, 24, 98, 144, 1, L);
    for (let x = 36; x <= 156; x += 2) { const y = 104 + 5 * Math.sin(Math.PI * (x - 36) / 120); shcE(c, x, y, 2.6, 2.6, (x >> 2) % 2 ? K.rope : K.rope2); }
    for (const sx of [56, 78, 114, 136]) { const y = 108 + 5 * Math.sin(Math.PI * (sx - 36) / 120); for (let i = 0; i < 4; i++) shcR(c, sx + (i % 2 ? 2 : 0), y + i * 3, 3, 3, '#ffffff'); }
    shcR(c, 68, 172, 56, 16, L); shcR(c, 69, 173, 54, 14, K.wood); for (let x = 72; x < 122; x += 5) shcR(c, x, 175, 2, 9, K.wood2);
    return v;
  });
}
function shcBars(c) { shcR(c, 0, 0, SHC_W, 18, '#0d0a08'); shcR(c, 0, SHC_H - 18, SHC_W, 18, '#0d0a08'); }
function shcCut1(c, K, p) {
  c.drawImage(shcHall(K), 0, 0);
  const sw = 16 * Math.sin(p * Math.PI * 5) * (1 - p) * Math.PI / 180, bx = 96 + Math.sin(sw) * 6;
  shcEo(c, bx, 112, 8, 7, K.gold, K.line); shcR(c, bx - 5, 114, 10, 1, K.line);
  shcLine(c, bx, 119, 96 + Math.sin(sw) * 72, 119 + Math.cos(sw) * 72, 4, K.red, '#ffffff');
  shcNeko(c, K, 104, 236, .46, { paw: -10 + 24 * Math.sin(p * Math.PI * 5), bow: p > .7 ? 14 * shcSeg(p, .7, 1) : 0 });
  if (p < .75) shcText(c, 'がらんがらん', 8, 24, 11, K.ink);
}
function shcCut2(c, K, p) {
  shcGrad(c, 0, SHC_H, K.sky, K.hor); shcCloud(c, K, -30 + 230 * p, 54, 1.2); shcCloud(c, K, 220 - 160 * p, 120, .9);
  shcP(c, [[0, 214], [SHC_W, 196], [SHC_W, SHC_H], [0, SHC_H]], K.grass);
  const a = 30 * Math.sin(p * Math.PI * 6), by = 74 + 6 * Math.abs(Math.sin(p * Math.PI * 6)), r = a * Math.PI / 180, s = 1.25;
  shcNeko(c, K, 96, 336, 1.55, { hold: true, blink: true });
  for (const sd of [-1, 1]) { const px = 96 + Math.cos(r) * sd * 24 * s - Math.sin(r) * 6 * s, py = by + Math.sin(r) * sd * 24 * s + Math.cos(r) * 6 * s, sx = 96 + sd * 34, sy = 228; shcLine(c, sx, sy, px, py, 20, K.line); shcLine(c, sx, sy, px, py, 17, K.white); }
  shcSpr(c, shcBox(K, s), 96, by, a);
  for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) { const q = i / 8 - .5; shcR(c, 96 + sd * (58 + 8 * Math.cos(q * 2.4)), 60 + q * 50, 2, 2, K.line); }
  shcText(c, 'からから', 112, 24, 11, K.ink);
}
function shcCut3(c, K, p, res) {
  const rare = res.rare, up = shcOut(p), y = 280 - 160 * up, spin = 720 * (1 - up);
  if (rare) { shcGrad(c, 0, SHC_H, '#2a2f5a', '#b36a7a'); [[22, 40], [60, 84], [150, 46], [128, 104], [84, 30], [172, 132], [18, 150], [40, 200], [166, 190]].forEach(([x, yy], i) => shcStar(c, x, yy, (i + Math.floor(p * 8)) % 3 ? 0 : 1, '#fff6d0')); }
  else { shcGrad(c, 0, SHC_H, K.sky, K.hor); shcCloud(c, K, 48, 60, 1); shcCloud(c, K, 146, 112, .8); }
  shcLine(c, 96, SHC_H, 96, y + 30, rare ? 6 : 4, rare ? K.gold : K.cloud); if (rare) { shcLine(c, 96, SHC_H, 96, y + 30, 2, '#fff6d0'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + p * 4; shcStar(c, 96 + Math.cos(a) * 26, y + Math.sin(a) * 26, 1 + (i % 2), '#fff6d0'); } }
  shcSpr(c, shcStick(K, res.no, rare, 1.6), 96, y, spin);
  if (p > .62) { shcR(c, 52, 26, 88, 30, K.line); shcR(c, 53, 27, 86, 28, K.paper); shcText(c, SHC_NUM[res.no], 76, 30, 20, K.ink, true); shcText(c, SHC_NUMR[res.no], 112, 36, 10, K.ink, true); }
}
function shcCut4(c, K, p, res, t) {
  const rare = res.rare, cy = 30 + 96 * shcBack(shcSeg(p, 0, .7));
  c.drawImage(shcHall(K), 0, 0); c.globalAlpha = K.dk ? .45 : .4; shcR(c, 0, 0, SHC_W, SHC_H, K.dk ? '#0d0a08' : rare ? '#fff3c4' : '#ffffff'); c.globalAlpha = 1;
  if (rare) { c.globalAlpha = .75; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * .6, b = a + .16; shcP(c, [[96, cy], [96 + Math.cos(a) * 170, cy + Math.sin(a) * 170], [96 + Math.cos(b) * 170, cy + Math.sin(b) * 170]], i % 2 ? '#ffd987' : '#ffe9b0'); } c.globalAlpha = 1; }
  shcEo(c, 96, cy, 55, 55, K.wood, K.line); shcE(c, 96, cy, 49, 49, rare ? K.gold : K.red); shcE(c, 96, cy, 46, 46, K.paper);
  if (res.coat) shcCoat(c, K, res.coat, 96, cy); else if (res.luck) shcSlip(c, K, res.luck, 96, cy);
  if (rare) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * 1.3; shcStar(c, 96 + Math.cos(a) * 66, cy + Math.sin(a) * 66, 1 + ((i + Math.floor(t * 9)) % 3 ? 0 : 1), K.gold); }
  [[24, 0], [58, .3], [132, .15], [168, .5], [92, .7], [150, .85], [10, .6]].forEach(([x, o], i) => { const q = (p * .9 + o) % 1, px = x + 8 * Math.sin(q * 6 + i), py = 20 + 216 * q; shcR(c, px, py, 3, 2, K.pink); shcR(c, px + (i % 2 ? 1 : 0), py + 2, 2, 1, shcMix(K.pink, '#ffffff', .4)); });
}
const shcShot = t => t < SHC_CUT[1] ? 1 : t < SHC_CUT[2] ? 2 : t < SHC_CUT[3] ? 3 : 4;
function shcDraw(c, K, kind, t, res) {
  c.imageSmoothingEnabled = false; c.clearRect(0, 0, SHC_W, SHC_H);
  const s = shcShot(t), p = shcSeg(t, SHC_CUT[s - 1], SHC_CUT[s]);
  if (s === 1) shcCut1(c, K, p); else if (s === 2) shcCut2(c, K, p); else if (s === 3) shcCut3(c, K, p, res); else shcCut4(c, K, p, res, t);
  shcBars(c);
  const fl = SHC_CUT.slice(1, 4).reduce((m, x) => Math.max(m, 1 - Math.min(1, Math.abs(t - x) / .06)), 0);
  if (fl > 0) { c.globalAlpha = fl * .85; shcR(c, 0, 0, SHC_W, SHC_H, '#ffffff'); c.globalAlpha = 1; }
}
function shrCutFrame(kind, t, res) { const [v, g] = shcCv(SHC_W, SHC_H); shcDraw(g, shcPal(), kind, t, res); return v; }
const shcCap = (s, res) => s === 1 ? 'แมวกวักสั่นกระดิ่งขอพร' : s === 2 ? 'เขย่ากล่องเซียมซี' : s === 3 ? `ไม้เลข ${SHC_NUM[res.no]} (${SHC_NUMR[res.no]})` : res.coat ? `ได้ลาย${res.name || res.coat}${res.rare ? ' · หายาก!' : ''}` : `${res.luck.jp} ${res.luck.n}`;
function shrCut(kind, res, done) {
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
  const o = document.createElement('div'), K = shcPal();
  o.className = 'cov shov shr-cut'; o.dataset.testid = 'shr-anim'; o.dataset.rare = res.rare ? '1' : '0'; o.dataset.shot = '1'; o.tabIndex = 0;
  o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'คัตซีนเสี่ยงเซียมซี แตะเพื่อข้าม');
  o.innerHTML = `<canvas class="shr-cutc" data-testid="shr-cut" width="${SHC_W}" height="${SHC_H}" aria-hidden="true"></canvas><p class="shr-cutcap" data-testid="shr-cut-cap" aria-live="polite"></p><span class="shr-cutsk">แตะเพื่อข้าม</span>`;
  document.body.appendChild(o); o.focus();
  const g = o.querySelector('canvas').getContext('2d'), cap = o.querySelector('p');
  let t0 = 0, end = false, last = 0;
  const fin = () => { if (end) return; end = true; o.remove(); done(); };
  o.addEventListener('click', fin); o.addEventListener('keydown', e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); fin(); } });
  const step = ts => {
    if (end) return; if (!t0) t0 = ts;
    const t = Math.min(SHC_T, (ts - t0) / 1000), s = shcShot(t);
    shcDraw(g, K, kind, t, res);
    if (s !== last) { last = s; o.dataset.shot = String(s); cap.textContent = shcCap(s, res); }
    if (t >= SHC_T) setTimeout(fin, 300); else requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
