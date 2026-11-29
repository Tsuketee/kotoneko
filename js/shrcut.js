// คัตซีนเสี่ยงเซียมซี (แบบ ค มุมกว้างหลายช็อต · เจ้าของเลือก 2026-11-29 · หน้าเทียบ https://claude.ai/artifact/W6LCMTxNoUy4pPhyavBeri)
// พิกเซล 192×256 ละเอียดกว่าฉากแมว (160×90) · ยาว SHC_T วินาที 4 ช็อต: 1 มุมกว้างจากซันโด แมวกวักชุดมิโกะเขย่ากระดิ่งคางุระหน้าหอไหว้ → 2 ครึ่งตัว ถือกล่องหน้าอกเขย่ากลางฟ้า → 3 ไม้พุ่งขึ้นฟ้า บอกเลขไม้ → 4 ผลลงมาในกรอบไม้ กลีบซากุระ
// ลาง (res.rare = ลายหายาก หรือ 大吉) ขึ้นตั้งแต่ช็อต 3 เท่านั้น: ฟ้ายามเย็นมีดาว ไม้และหางแสงสีทอง · ช็อต 4 แสงพุ่งรอบกรอบ · ก่อนช็อต 3 ทุกผลเหมือนกันทุกพิกเซล (e2e "คัตซีนเซียมซี")
// shrCut(kind, res, done): kind 'kuji' เซียมซีลายขน (res.coat res.name) · 'luck' เซียมซีวันนี้ (res.luck = แถวใน SHR_LUCK) · res.no = เลขไม้ 0–9 · แตะ/กดปุ่ม = ข้าม · ปิดอนิเมชันในระบบ = เรียก done ทันที
// shrCutFrame(kind, t, res) วาดเฟรมที่เวลา t ลง canvas ใหม่ (ฟังก์ชันเดียวกับตอนเล่น · ไม่สุ่ม) · shrCutParts(kind, t, res) รายชื่อส่วนที่วาดในเฟรมนั้น
// รายละเอียดศาลเจ้าและชุดมิโกะอ้างอิงจากรายงานค้นคว้า 2026-11-29 (docs/PET_PIXEL.md หัวข้อคัตซีนเซียมซี) · ป้ายใช้คะนะเพราะคันจิเกิน N5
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
  return Object.assign(p, dk ? { roof: '#353c44', roof2: '#262b31', tree: '#2f4a3c', tree2: '#24382e', grass: '#2c3a2a', stone: '#625d57', stone2: '#4c4843', rope: '#8f7f5a', rope2: '#6e6146', cloud: '#3a4a62', hor: '#3a4a62', aozuri: '#7a9ad6', tor: '#a8402e', torK: '#1f1c1c', roofG: '#2f5a52', roofG2: '#24463f', bark: '#5a4232', hallIn: '#4a3a2a' }
    : { roof: '#5f6a70', roof2: '#4a5358', tree: '#5f9e6a', tree2: '#4b8457', grass: '#8fbf7a', stone: '#c9c3b8', stone2: '#aaa294', rope: '#d9c08a', rope2: '#b39a62', cloud: '#ffffff', hor: shcMix(p.sky, '#ffffff', .5), aozuri: '#4a6fb4', tor: '#d9503c', torK: '#3a3434', roofG: '#6fa898', roofG2: '#4f8a7a', bark: '#7a5a40', hallIn: '#e9dcc0' });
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
// แคชภาพพร้อมรายชื่อส่วนที่วาดในภาพนั้น (shrCutParts เห็นส่วนของฉากที่แคชไว้ด้วย)
function shcMemoP(key, mk) { return shcMemo(key, () => { const keep = SHC_REC; SHC_REC = new Set(); try { return { v: mk(), parts: [...SHC_REC] }; } finally { SHC_REC = keep; } }); }
const shcHallDraw = (c, K) => { const h = shcHall(K); c.drawImage(h.v, 0, 0); shcMark(...h.parts); };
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
const shcTextO = (c, str, x, y, size, col, ol) => { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) shcText(c, str, x + dx, y + dy, size, ol); shcText(c, str, x, y, size, col); };
const shcSpr = (c, v, x, y, a) => { c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(a * Math.PI / 180); c.drawImage(v, -Math.round(v.width / 2), -Math.round(v.height / 2)); c.restore(); };

// ---------- ตัวละครและของ ----------
// ส่วนที่วาดในเฟรม (shrCutParts ใช้ตรวจว่าฉากและชุดมิโกะครบ) · ฉากที่เก็บไว้ในแคชจำส่วนของตัวเองไว้ด้วย
let SHC_REC = null;
const shcMark = (...n) => { if (SHC_REC) n.forEach(x => SHC_REC.add(x)); };
// แมวกวักประจำศาลเจ้าในชุดมิโกะ ยืนสองขา ตัวกลมหัวกว้าง แขนสั้น เส้นขอบหนา ตาจุด ปาก ω (เจ้าของขอให้น่ารักเป็นมิตร สมส่วน + ส่งภาพตัวอย่างแนวทาง 2026-11-29)
// จุดอ้างอิง = กลางเท้า · สูงราว 112 หน่วย × s
// ชุด: 白衣 แขนเสื้อกว้างทรงสี่เหลี่ยม ปกไขว้ซ้ายทับขวา ขอบปกแดง · 緋袴 ยาวถึงเท้า จีบกลาง โบว์เชือกหน้า · 千早 ลายน้ำเงิน (青摺) · 丈長 กระดาษขาว + 水引 แดง ผูกที่หาง (แมวไม่มีผมยาว) · 花簪 ที่หูซ้าย · เท้าขาว = ทาบิ
// pose 'dance' มือซ้ายวางหน้าท้อง มือขวาชูกระดิ่งคางุระ (神楽鈴 3-5-7 ลูก ผ้า 5 สี) · 'box' สองมือจับข้างกล่องหน้าอก (ผู้เรียกวาดกล่องทับ) · 'bow' ประสานมือโค้ง · eyes 'dot' ตาจุด / 'happy' ตายิ้ม ^ ^
const SHC_GOSHIKI = ['#3a6fc4', '#d9503c', '#f2c14e', '#ffffff', '#5aa06a'];
// รูปทรงมีเส้นขอบหนา ow จุด
const shcEw = (c, cx, cy, rx, ry, col, ln, ow) => { shcE(c, cx, cy, rx + ow, ry + ow, ln); shcE(c, cx, cy, rx, ry, col); };
function shcPw(c, P, col, ln, ow) { for (let dx = -ow; dx <= ow; dx++) for (let dy = -ow; dy <= ow; dy++) if (dx * dx + dy * dy <= ow * ow + 1 && (dx || dy)) shcP(c, P.map(([x, y]) => [x + dx, y + dy]), ln); shcP(c, P, col); }
// แขนเสื้อกว้างทรงสี่เหลี่ยมมุมมน ห้อยจากไหล่ (มีลายชิฮายะ) · sd = ซ้าย -1 / ขวา 1
function shcSleeveW(c, K, X, Y, sd, ow, s, lift) {
  const top = -60 - (lift || 0), P = [[16 * sd, top], [34 * sd, top + 4], [36 * sd, top + 26], [30 * sd, top + 30], [14 * sd, top + 26]].map(([u, v]) => [X(u), Y(v)]);
  shcPw(c, P, K.white, K.line, ow);
  shcP(c, [[X(18 * sd), Y(top + 20)], [X(35 * sd), Y(top + 20)], [X(35 * sd), Y(top + 26)], [X(30 * sd), Y(top + 29)], [X(15 * sd), Y(top + 25)]], shcMix(K.white, K.line, .1));
  for (const [du, dv] of [[22, 8], [29, 15]]) { const x = X(du * sd), y = Y(top + dv); shcR(c, x, y, Math.max(2, 2 * s), Math.max(1, s * .7), K.aozuri); shcR(c, x + 1, y - 1, 1, Math.max(2, 2 * s), K.aozuri); }
}
function shcMiko(c, K, x, y, s, o = {}) {
  const pose = o.pose || 'dance', bow = o.bow || 0, X = u => x + u * s, Y = u => y + u * s, Yh = u => y + (u + bow) * s, L = K.line, W = K.white, R = K.red, Rd = shcMix(K.red, L, .3), ow = Math.max(1, Math.round(1.3 * s)), px1 = Math.max(1, Math.round(1.6 * s));
  shcMark('miko:hakui', 'miko:chihaya', 'miko:takenaga', 'miko:hibakama');
  // หางชี้ขึ้นด้านหลังซ้าย มี 丈長 + 水引 ผูก
  const T = [[-14, -40], [-26, -46], [-32, -60], [-30, -72]];
  for (let i = 0; i < 3; i++) shcLine(c, X(T[i][0]), Y(T[i][1]), X(T[i + 1][0]), Y(T[i + 1][1]), 8 * s + ow * 2, L);
  for (let i = 0; i < 3; i++) shcLine(c, X(T[i][0]), Y(T[i][1]), X(T[i + 1][0]), Y(T[i + 1][1]), 8 * s, W);
  shcE(c, X(-31), Y(-69), 4 * s, 4 * s, '#f2a541');
  shcPw(c, [[X(-36), Y(-58)], [X(-24), Y(-54)], [X(-24), Y(-50)], [X(-36), Y(-54)]], '#ffffff', L, ow);
  shcLine(c, X(-30), Y(-54), X(-40), Y(-44), Math.max(2, 2.4 * s), L); shcLine(c, X(-30), Y(-54), X(-40), Y(-44), Math.max(1, 1.4 * s), '#ffffff');
  shcLine(c, X(-29), Y(-53), X(-35), Y(-42), Math.max(1, 1.2 * s), K.red);
  // 緋袴 ยาวถึงเท้า บานเล็กน้อย จีบกลาง
  shcPw(c, [[X(-17), Y(-46)], [X(17), Y(-46)], [X(21), Y(-5)], [X(-21), Y(-5)]], R, L, ow);
  shcR(c, X(-.5), Y(-38), Math.max(1, s), 32 * s, Rd); shcR(c, X(-11), Y(-30), Math.max(1, s * .8), 24 * s, Rd); shcR(c, X(10), Y(-30), Math.max(1, s * .8), 24 * s, Rd);
  shcEw(c, X(-8), Y(-3), 6 * s, 3.5 * s, W, L, ow); shcEw(c, X(8), Y(-3), 6 * s, 3.5 * s, W, L, ow);
  // ลำตัว 白衣 + ปกไขว้ ขอบปกแดง + เชือกฮากามะ
  shcPw(c, [[X(-14), Y(-62)], [X(14), Y(-62)], [X(17), Y(-46)], [X(-17), Y(-46)]], W, L, ow);
  shcLine(c, X(-8), Y(-63), X(3), Y(-50), px1, L); shcLine(c, X(8), Y(-63), X(-1), Y(-53), px1, L);
  shcLine(c, X(-5), Y(-63), X(2), Y(-53), Math.max(1, s), R);
  shcR(c, X(-17), Y(-48), 34 * s, Math.max(2, 3 * s), R);
  shcPw(c, [[X(-7), Y(-50)], [X(0), Y(-47)], [X(-6), Y(-43)]], R, L, Math.max(1, ow - 1)); shcPw(c, [[X(7), Y(-50)], [X(0), Y(-47)], [X(6), Y(-43)]], R, L, Math.max(1, ow - 1));
  shcLine(c, X(-1), Y(-46), X(-3), Y(-36), Math.max(1, 1.4 * s), R); shcLine(c, X(1), Y(-46), X(3), Y(-37), Math.max(1, 1.4 * s), R);
  // แขนเสื้อ + มือ
  if (pose === 'dance') { shcSleeveW(c, K, X, Y, -1, ow, s); shcEw(c, X(-12), Y(-44), 5 * s, 4.5 * s, W, L, ow); }
  if (pose === 'bow') { shcSleeveW(c, K, X, Y, -1, ow, s); shcSleeveW(c, K, X, Y, 1, ow, s); shcEw(c, X(-4), Y(-45), 5 * s, 4.5 * s, W, L, ow); shcEw(c, X(4), Y(-45), 5 * s, 4.5 * s, W, L, ow); }
  if (pose === 'box') { shcSleeveW(c, K, X, Y, -1, ow, s, -4); shcSleeveW(c, K, X, Y, 1, ow, s, -4); }
  // หัวกว้าง หูสามเหลี่ยม ลายสามสี
  for (const sd of [-1, 1]) { shcPw(c, [[X(28 * sd), Yh(-88)], [X(22 * sd), Yh(-112)], [X(6 * sd), Yh(-100)]], W, L, ow); shcP(c, [[X(22 * sd), Yh(-93)], [X(20 * sd), Yh(-106)], [X(12 * sd), Yh(-99)]], K.pink); }
  shcEw(c, X(0), Yh(-80), 31 * s, 23 * s, W, L, ow);
  shcE(c, X(-12), Yh(-96), 12 * s, 6 * s, '#f2a541'); shcE(c, X(16), Yh(-95), 7 * s, 5 * s, '#3a3434');
  // หน้า: ตาจุดดำ (หรือตายิ้ม) · ปาก ω · แก้มชมพูอ่อน
  for (const sd of [-1, 1]) {
    const ex = X(11 * sd), ey = Yh(-80);
    if (o.eyes === 'happy') { shcLine(c, ex - 3.5 * s, ey + 1.5 * s, ex, ey - 2 * s, px1, L); shcLine(c, ex, ey - 2 * s, ex + 3.5 * s, ey + 1.5 * s, px1, L); }
    else shcE(c, ex, ey, 2.8 * s, 3 * s, L);
    shcE(c, X(19 * sd), Yh(-73), 4 * s, 2.4 * s, shcMix(K.pink, W, .3));
  }
  for (const [a, b, d] of [[-5, -2, 1], [-2, 0, -1], [0, 2, 1], [2, 5, -1]]) shcLine(c, X(a), Yh(-73 + (d < 0 ? 2 : 0)), X(b), Yh(-73 + (d < 0 ? 0 : 2)), px1, L);
  for (const [du, dv] of [[0, -3.5], [3.5, 0], [0, 3.5], [-3.5, 0]]) shcE(c, X(-21 + du), Yh(-97 + dv), 2.8 * s, 2.8 * s, K.pink);
  shcE(c, X(-21), Yh(-97), 1.6 * s, 1.6 * s, K.gold);
  if (pose === 'dance') {
    // แขนขวาสั้นชูกระดิ่งคางุระข้างตัว เขย่าตาม o.shake
    const sk = o.shake || 0, Px = 30 + 3 * Math.sin(sk * Math.PI * 2), Py = -62 + 2 * Math.cos(sk * Math.PI * 4);
    shcSleeveW(c, K, X, Y, 1, ow, s, 6);
    shcSuzu(c, K, X(Px), Y(Py - 4), s * .9, sk); shcEw(c, X(Px), Y(Py), 5 * s, 4.5 * s, W, L, ow);
  }
}
// 神楽鈴: ด้ามสั้น กระดิ่ง 3 ชั้น (ล่าง 7 กลาง 5 บน 3) ผ้า 5 สีห้อยจากโคนด้าม
function shcSuzu(c, K, x, y, s, sk) {
  shcMark('kagura-suzu');
  const L = K.line, G = K.gold, Gd = shcMix(K.gold, L, .35);
  for (let i = 0; i < 5; i++) { const sw = 6 * Math.sin(sk * Math.PI * 4 + i * .7); shcLine(c, x + (i - 2) * 1.6 * s, y + 8 * s, x + (i - 2) * 3 * s + sw * s, y + 34 * s, Math.max(1, 1.6 * s), SHC_GOSHIKI[i]); }
  shcR(c, x - s, y - 26 * s, Math.max(1, 2 * s), 30 * s, K.wood);
  [[7, -10, 7], [5, -18, 5.2], [3, -25, 3.4]].forEach(([n, dy, w]) => { for (let i = 0; i < n; i++) { const bx = x + (i - (n - 1) / 2) * w * 2 * s / (n - 1 || 1), by = y + dy * s + Math.abs(i - (n - 1) / 2) * s; shcE(c, bx, by, 2.2 * s + .6, 2.2 * s + .6, L); shcE(c, bx, by, 2.2 * s, 2.2 * s, G); shcR(c, bx, by + 1, 1, 1, Gd); } });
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
// ชิเมนาวะ (เชือกเกลียว) ตามเส้นโค้ง + ชิเดะกระดาษขาวพับซิกแซก
function shcRope(c, K, x0, x1, y, sag, w, shide) {
  shcMark('shimenawa');
  for (let x = x0; x <= x1; x++) { const yy = y + sag * Math.sin(Math.PI * (x - x0) / (x1 - x0)); shcE(c, x, yy, w / 2 + .6, w / 2 + .6, K.rope2); shcE(c, x, yy, w / 2, w / 2, ((x >> 1) + (yy | 0)) % 3 ? K.rope : K.rope2); }
  for (const sx of shide) { const yy = y + sag * Math.sin(Math.PI * (sx - x0) / (x1 - x0)) + w / 2; for (let i = 0; i < 4; i++) { shcR(c, sx + (i % 2 ? 2 : 0) - 1, yy + i * 3 - 1, 5, 4, shcMix('#ffffff', K.line, .25)); shcR(c, sx + (i % 2 ? 2 : 0), yy + i * 3, 3, 3, '#ffffff'); } }
}
// โคมหิน 灯籠: 宝珠 笠 火袋(หน้าต่างมีไฟ) 中台 竿 基礎
function shcToro(c, K, x, y) {
  shcMark('toro');
  const S = K.stone, D = K.stone2, L = shcMix(K.stone2, K.line, .4);
  shcR(c, x - 9, y - 4, 18, 4, L); shcR(c, x - 8, y - 4, 16, 3, D);
  shcR(c, x - 3, y - 22, 6, 18, L); shcR(c, x - 2, y - 22, 4, 18, S); shcR(c, x - 2, y - 22, 1, 18, shcMix(S, '#ffffff', .3));
  shcR(c, x - 7, y - 26, 14, 4, L); shcR(c, x - 6, y - 25, 12, 2, S);
  shcR(c, x - 6, y - 36, 12, 10, L); shcR(c, x - 5, y - 35, 10, 8, S); shcR(c, x - 2, y - 33, 4, 4, K.dk ? '#f6d27a' : '#fff1c4');
  shcPo(c, [[x - 12, y - 36], [x - 4, y - 42], [x + 4, y - 42], [x + 12, y - 36], [x + 12, y - 38], [x - 12, y - 38]], S, L);
  shcR(c, x - 13, y - 38, 2, 2, L); shcR(c, x + 11, y - 38, 2, 2, L);
  shcEo(c, x, y - 45, 2.5, 3, S, L);
}
// โคมะอินุ 狛犬 คู่บนแท่น · หันเข้าหากลาง · open = ตัวอ้าปาก (阿) อยู่ขวาเมื่อมองจากหน้า
function shcKoma(c, K, x, y, dir, open) {
  shcMark('komainu');
  const S = K.stone, D = K.stone2, L = shcMix(K.stone2, K.line, .45);
  shcR(c, x - 10, y - 12, 20, 12, L); shcR(c, x - 9, y - 11, 18, 11, D); shcR(c, x - 11, y - 14, 22, 3, L); shcR(c, x - 10, y - 13, 20, 2, S);
  const X = u => x + u * dir;
  shcEo(c, X(-1), y - 21, 7, 6, S, L); shcEo(c, X(4), y - 19, 3, 5, S, L);
  shcEo(c, X(3), y - 30, 6, 6, S, L);
  for (const [u, v] of [[-2, -35], [-3, -30], [-2, -25], [0, -37]]) shcR(c, X(u), y + v, 2, 2, D);
  shcR(c, X(6), y - 32, 1, 1, K.line); shcR(c, X(7) - (dir < 0 ? 1 : 0), y - 28, 2, open ? 2 : 1, open ? '#5a3a30' : L);
  shcLine(c, X(-7), y - 22, X(-11), y - 30, 2, L);
}
// ธงโนโบริ ほうのう (奉納 ไม่อยู่ใน N5 จึงเขียนคะนะ · เสารูป L กลับหัว)
function shcNobori(c, K, x, y0, y1, red) {
  shcMark('nobori');
  shcR(c, x - 1, y0, 2, y1 - y0, K.wood); shcR(c, x - 1, y0, 11, 2, K.wood);
  const bg = red ? K.red : '#ffffff', fg = red ? '#ffffff' : K.red;
  shcR(c, x + 1, y0 + 2, 9, 48, K.line); shcR(c, x + 2, y0 + 2, 7, 47, bg); shcR(c, x + 2, y0 + 2, 7, 3, red ? '#ffffff' : K.red);
  [...'ほうのう'].forEach((ch, i) => shcText(c, ch, x + 5.5, y0 + 8 + i * 8, 7, fg, true));
}
// แผงแขวนเอมะ 絵馬掛け
function shcEmaRack(c, K, x, y, w) {
  shcMark('ema');
  shcPo(c, [[x - 2, y - 26], [x + w / 2, y - 32], [x + w + 2, y - 26]], K.wood, K.line);
  shcR(c, x, y - 26, 2, 26, K.wood); shcR(c, x + w - 2, y - 26, 2, 26, K.wood);
  for (const by of [y - 21, y - 11]) { shcR(c, x, by, w, 1, K.wood); for (let i = 0; i < Math.floor((w - 4) / 5); i++) { const ex = x + 2 + i * 5, ey = by + 1 + (i % 2); shcP(c, [[ex, ey + 1], [ex + 2, ey], [ex + 4, ey + 1], [ex + 4, ey + 6], [ex, ey + 6]], K.wood2); shcR(c, ex + 1, ey + 3, 2, 1, i % 3 ? K.red : K.line); } }
}
// ราวผูกเซียมซี おみくじ掛け (เชือกขึงหลายเส้น กระดาษขาวผูกแน่น)
function shcKujiRack(c, K, x, y, w) {
  shcMark('omikuji-kake');
  shcR(c, x, y - 18, 2, 18, K.wood); shcR(c, x + w - 2, y - 18, 2, 18, K.wood); shcR(c, x - 1, y - 19, w + 2, 2, K.wood);
  for (const ly of [y - 14, y - 8]) { shcR(c, x + 2, ly, w - 4, 1, K.rope2); for (let i = 0; i < (w - 6) / 3; i++) if ((i * 7 + ly) % 5) { shcR(c, x + 3 + i * 3, ly - 1, 2, 3, '#ffffff'); shcR(c, x + 3 + i * 3, ly + 2, 2, 1, shcMix('#ffffff', K.line, .25)); } }
}
// ต้นไม้ศักดิ์สิทธิ์ 御神木 + ชิเมนาวะพันรอบลำต้น
function shcTree(c, K, x, y) {
  shcMark('goshinboku');
  const B = K.bark, Bd = shcMix(K.bark, K.line, .45);
  shcP(c, [[x - 10, y], [x - 6, y - 8], [x - 6, y - 96], [x + 7, y - 96], [x + 7, y - 8], [x + 12, y]], Bd);
  shcR(c, x - 5, y - 96, 11, 92, B); for (let i = 0; i < 9; i++) shcR(c, x - 3 + (i % 3) * 3, y - 90 + i * 10, 1, 6, Bd);
  for (const [dx, dy, r] of [[-4, -118, 30], [22, -106, 22], [-24, -100, 18], [8, -136, 20]]) { shcE(c, x + dx, y + dy, r, r * .8, K.tree2); shcE(c, x + dx - 3, y + dy - 4, r * .75, r * .55, K.tree); }
  shcRope(c, K, x - 8, x + 9, y - 50, 2, 4, [x - 2, x + 5]);
}
function shcHall(K) {
  return shcMemoP(`hall|${K.sky}|${K.red}`, () => {
    const [v, c] = shcCv(SHC_W, SHC_H), L = K.line;
    shcGrad(c, 0, 120, K.sky, K.hor); shcCloud(c, K, 120, 44, 1); shcCloud(c, K, 170, 64, .7);
    for (let i = 0; i < 16; i++) shcE(c, i * 13 + 2, 108 + (i % 3) * 4, 11, 16, i % 2 ? K.tree : K.tree2);
    shcR(c, 0, 112, SHC_W, 70, K.tree2);
    // ลานกรวด + ซันโดปูหิน (เดินริมทาง กลางทางเป็นทางของเทพ)
    shcMark('sando');
    shcR(c, 0, 176, SHC_W, 80, K.gravel); for (let i = 0; i < 110; i++) shcR(c, (i * 53 + (i >> 3)) % SHC_W, 178 + (i * 29) % 60, 1, 1, shcMix(K.gravel, L, .22));
    shcP(c, [[84, 178], [108, 178], [134, 240], [58, 240]], K.stone); shcP(c, [[84, 178], [86, 178], [61, 240], [58, 240]], K.stone2); shcP(c, [[106, 178], [108, 178], [134, 240], [131, 240]], K.stone2);
    for (let j = 0, yy = 182; yy < 240; j++, yy += 4 + j * 1.5) { const f = (yy - 178) / 62; shcR(c, 84 - 26 * f, yy, 24 + 52 * f, 1, K.stone2); }
    shcR(c, 95, 178, 2, 62, shcMix(K.stone, K.stone2, .5));
    // หอไหว้ 拝殿 หลังคาทองแดงเขียว
    shcMark('haiden');
    shcR(c, 48, 104, 96, 66, L); shcR(c, 50, 104, 8, 66, K.red); shcR(c, 134, 104, 8, 66, K.red); shcR(c, 58, 104, 76, 66, K.red2);
    shcR(c, 62, 112, 68, 52, shcMix(K.hallIn, L, .2)); shcR(c, 64, 114, 64, 50, K.hallIn);
    for (let xx = 64; xx < 128; xx += 8) shcR(c, xx, 114, 1, 50, shcMix(K.hallIn, L, .35));
    shcR(c, 82, 122, 28, 30, shcMix(K.hallIn, '#000000', .35)); shcR(c, 88, 128, 16, 14, K.dk ? '#f6d27a' : '#e8c070');
    shcPo(c, [[30, 108], [44, 94], [72, 84], [96, 80], [120, 84], [148, 94], [162, 108], [140, 104], [96, 98], [52, 104]], K.roofG, L);
    for (let xx = 46; xx < 148; xx += 4) shcLine(c, xx, 96 + Math.abs(xx - 96) * .08, xx + (xx - 96) * .05, 104 - Math.abs(xx - 96) * .02, 1, shcMix(K.roofG, L, .25));
    shcR(c, 62, 76, 68, 6, L); shcR(c, 63, 77, 66, 4, K.roofG2); for (const kx of [72, 86, 100, 114]) { shcR(c, kx, 72, 6, 4, L); shcR(c, kx + 1, 73, 4, 2, K.wood); shcR(c, kx + 4, 73, 1, 2, K.gold); }
    for (const sd of [-1, 1]) { shcLine(c, 96 + sd * 34, 82, 96 + sd * 42, 68, 2, L); shcLine(c, 96 + sd * 38, 82, 96 + sd * 30, 68, 2, L); }
    shcR(c, 44, 104, 104, 5, K.wood); shcR(c, 44, 109, 104, 1, L);
    shcRope(c, K, 52, 140, 112, 5, 5, [62, 80, 112, 130]);
    // 鈴 + 鈴緒 (เชือกแดงขาวบิด) · 賽銭箱 ตราอุ้งเท้าแมว (ตราสมมติ)
    shcMark('suzu');
    shcEo(c, 96, 124, 8, 7, K.gold, L); shcR(c, 91, 126, 10, 1, L); shcR(c, 93, 120, 3, 2, shcMix(K.gold, '#ffffff', .5));
    for (let yy = 131; yy < 168; yy++) { shcR(c, 94, yy, 4, 1, ((yy >> 1) % 2) ? K.red : '#ffffff'); shcR(c, 93, yy, 1, 1, L); shcR(c, 98, yy, 1, 1, L); }
    shcR(c, 92, 164, 8, 4, K.red);
    shcR(c, 66, 170, 60, 10, L); shcR(c, 64, 176, 64, 6, shcMix(K.stone, L, .2)); shcR(c, 60, 180, 72, 2, L);
    shcMark('saisen');
    shcR(c, 70, 158, 52, 16, L); shcR(c, 71, 159, 50, 14, K.wood); for (let xx = 73; xx < 120; xx += 4) shcR(c, xx, 159, 2, 5, K.wood2);
    shcE(c, 96, 167, 4, 4, K.gold); for (const [dx, dy] of [[-4, -5], [-1, -6], [2, -6], [5, -5]]) shcR(c, 96 + dx - 1, 167 + dy, 2, 2, K.gold);
    // ซ้าย: ต้นไม้ศักดิ์สิทธิ์ ราวผูกเซียมซี โคมะอินุ (吽) · ขวา: ธงโนโบริ แผงเอมะ โคมะอินุ (阿)
    shcTree(c, K, 16, 190);
    shcKujiRack(c, K, 26, 172, 22);
    shcNobori(c, K, 150, 84, 170, true); shcNobori(c, K, 162, 90, 170, false);
    shcEmaRack(c, K, 160, 168, 28);
    shcKoma(c, K, 44, 194, 1, false); shcKoma(c, K, 148, 194, -1, true);
    shcToro(c, K, 22, 232); shcToro(c, K, 170, 232);
    // โทริอิแบบเมียวจิน (สีชาด ปลายคานงอน คานบนดำ) กรอบหน้าภาพ + ป้ายชื่อสมมติ
    shcMark('torii');
    shcR(c, 2, 24, 11, 220, L); shcR(c, 3, 24, 9, 220, K.tor); shcR(c, 3, 24, 2, 220, shcMix(K.tor, '#ffffff', .25)); shcR(c, 179, 24, 11, 220, L); shcR(c, 180, 24, 9, 220, K.tor);
    shcR(c, 0, 64, SHC_W, 7, L); shcR(c, 0, 65, SHC_W, 5, K.tor);
    shcR(c, 0, 29, SHC_W, 6, L); shcR(c, 0, 30, SHC_W, 4, K.tor);
    shcP(c, [[-6, 16], [20, 22], [96, 24], [172, 22], [198, 16], [198, 26], [172, 30], [96, 30], [20, 30], [-6, 26]], K.torK);
    shcR(c, 86, 33, 20, 34, L); shcR(c, 88, 35, 16, 30, K.torK); shcR(c, 89, 36, 14, 28, shcMix(K.torK, K.gold, .12)); [...'ねこまち'].forEach((ch, i) => shcText(c, ch, 96, 36 + i * 7, 8, K.gold, true));
    return v;
  });
}
function shcBars(c) { shcR(c, 0, 0, SHC_W, 18, '#0d0a08'); shcR(c, 0, SHC_H - 18, SHC_W, 18, '#0d0a08'); }
// ช็อต 1: มุมกว้างจากซันโด แมวมิโกะร่ายรำเขย่ากระดิ่งคางุระหน้าหอไหว้
function shcCut1(c, K, p) {
  shcHallDraw(c, K);
  shcMiko(c, K, 92, 238, .62, { pose: 'dance', shake: p * 3, bow: p > .78 ? 10 * shcSeg(p, .78, 1) : 0 });
  if (p < .78) shcTextO(c, 'しゃんしゃん', 124, 206, 9, K.ink, K.paper);
}
// ช็อต 2: มุมต่ำเล็กน้อย ครึ่งตัว แมวมิโกะถือกล่องเซียมซีหน้าอกด้วยแขนสั้นๆ เขย่า ตายิ้ม · คานโทริอิเฉียงมุมบน กิ่งต้นไม้มีชิเดะ
function shcCut2(c, K, p) {
  shcGrad(c, 0, SHC_H, K.sky, K.hor); shcCloud(c, K, -30 + 230 * p, 64, 1.2); shcCloud(c, K, 220 - 160 * p, 112, .9);
  shcMark('torii'); shcP(c, [[-10, 30], [120, -10], [130, 8], [-10, 52]], K.torK); shcP(c, [[-10, 50], [126, 8], [128, 16], [-10, 60]], K.tor);
  for (const [dx, dy, r] of [[176, 40, 26], [150, 26, 18], [190, 70, 18]]) { shcE(c, dx, dy, r, r * .7, K.tree2); shcE(c, dx - 3, dy - 3, r * .7, r * .45, K.tree); }
  for (const sx of [150, 168]) for (let i = 0; i < 4; i++) shcR(c, sx + (i % 2 ? 2 : 0) + Math.round(2 * Math.sin(p * 9 + sx)), 56 + i * 3, 3, 3, '#ffffff');
  shcP(c, [[0, 214], [SHC_W, 200], [SHC_W, SHC_H], [0, SHC_H]], K.grass);
  const w = Math.sin(p * Math.PI * 6), a = 18 * w, sway = 3 * w, ms = 1.45, mx = 96 + sway, my = 262, bx = mx + 2 * w, by = my - 52 * ms + 2 * Math.abs(w);
  shcMiko(c, K, mx, my, ms, { pose: 'box', eyes: 'happy' });
  shcMark('box'); shcSpr(c, shcBox(K, .8), bx, by, a);
  for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const q = i / 6 - .5; shcR(c, 96 + sd * (66 + 6 * Math.cos(q * 2.4)), 190 + q * 40, 2, 2, K.line); }
  shcTextO(c, 'からから', 100, 60, 11, K.ink, K.paper);
}
// ช็อต 3: ไม้พุ่งขึ้นฟ้า · ล่างเป็นเงาหลังคาหอและคานโทริอิ · ลาง = ยามเย็นมีดาว ไม้ทอง
function shcCut3(c, K, p, res) {
  const rare = res.rare, up = shcOut(p), y = 280 - 160 * up, spin = 720 * (1 - up), sil = rare ? '#2a2440' : shcMix(K.sky, K.line, .45);
  if (rare) { shcGrad(c, 0, SHC_H, '#2a2f5a', '#b36a7a'); [[22, 40], [60, 84], [150, 46], [128, 104], [84, 30], [172, 132], [18, 150], [40, 170], [166, 160]].forEach(([x, yy], i) => shcStar(c, x, yy, (i + Math.floor(p * 8)) % 3 ? 0 : 1, '#fff6d0')); }
  else { shcGrad(c, 0, SHC_H, K.sky, K.hor); shcCloud(c, K, 48, 60, 1); shcCloud(c, K, 146, 112, .8); }
  shcP(c, [[0, 214], [40, 200], [96, 192], [152, 200], [192, 214], [192, 240], [0, 240]], sil); shcR(c, 0, 222, SHC_W, 18, sil);
  shcLine(c, 96, SHC_H, 96, y + 30, rare ? 6 : 4, rare ? K.gold : K.cloud); if (rare) { shcLine(c, 96, SHC_H, 96, y + 30, 2, '#fff6d0'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + p * 4; shcStar(c, 96 + Math.cos(a) * 26, y + Math.sin(a) * 26, 1 + (i % 2), '#fff6d0'); } }
  shcSpr(c, shcStick(K, res.no, rare, 1.6), 96, y, spin);
  if (p > .62) { shcR(c, 52, 26, 88, 30, K.line); shcR(c, 53, 27, 86, 28, K.paper); shcText(c, SHC_NUM[res.no], 76, 30, 20, K.ink, true); shcText(c, SHC_NUMR[res.no], 112, 36, 10, K.ink, true); }
}
// ช็อต 4: ผลลงมาในกรอบไม้หน้าหอ · แมวมิโกะโค้งให้ที่มุมขวาล่าง · ลาง = แสงพุ่งรอบกรอบ
function shcCut4(c, K, p, res, t) {
  const rare = res.rare, cy = 30 + 94 * shcBack(shcSeg(p, 0, .7));
  shcHallDraw(c, K); c.globalAlpha = K.dk ? .45 : .4; shcR(c, 0, 0, SHC_W, SHC_H, K.dk ? '#0d0a08' : rare ? '#fff3c4' : '#ffffff'); c.globalAlpha = 1;
  if (rare) { c.globalAlpha = .75; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * .6, b = a + .16; shcP(c, [[96, cy], [96 + Math.cos(a) * 170, cy + Math.sin(a) * 170], [96 + Math.cos(b) * 170, cy + Math.sin(b) * 170]], i % 2 ? '#ffd987' : '#ffe9b0'); } c.globalAlpha = 1; }
  shcEo(c, 96, cy, 55, 55, K.wood, K.line); shcE(c, 96, cy, 49, 49, rare ? K.gold : K.red); shcE(c, 96, cy, 46, 46, K.paper);
  if (res.coat) shcCoat(c, K, res.coat, 96, cy); else if (res.luck) shcSlip(c, K, res.luck, 96, cy);
  if (rare) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * 1.3; shcStar(c, 96 + Math.cos(a) * 66, cy + Math.sin(a) * 66, 1 + ((i + Math.floor(t * 9)) % 3 ? 0 : 1), K.gold); }
  shcMiko(c, K, 158, 236, .36, { pose: 'bow', bow: 8 * shcSeg(p, .3, .7) });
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
// ส่วนที่วาดในเฟรมที่เวลา t (ใช้ใน test)
function shrCutParts(kind, t, res) { SHC_REC = new Set(); try { shrCutFrame(kind, t, res); return [...SHC_REC]; } finally { SHC_REC = null; } }
function shrCutFrame(kind, t, res) { const [v, g] = shcCv(SHC_W, SHC_H); shcDraw(g, shcPal(), kind, t, res); return v; }
const shcCap = (s, res) => s === 1 ? 'มิโกะแมวกวักร่ายรำกระดิ่งคางุระ' : s === 2 ? 'เขย่ากล่องเซียมซี' : s === 3 ? `ไม้เลข ${SHC_NUM[res.no]} (${SHC_NUMR[res.no]})` : res.coat ? `ได้ลาย${res.name || res.coat}${res.rare ? ' · หายาก!' : ''}` : `${res.luck.jp} ${res.luck.n}`;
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
