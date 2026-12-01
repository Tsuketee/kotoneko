// ตลาดเช้า あさいち หน้าสถานี (เจ้าของเลือกแบบ ก รอบสอง + แถบเวลาเปิดแบบ ค 2026-12-01 · หน้าเทียบ https://claude.ai/artifact/Gz26jpXBA9b3ZZK4A1Vd3H · คำตัดสินใน docs/PET_PIXEL.md)
// แตะแผงในฉาก (กรอบ SPOTS.market ใน js/pixelcat.js · ฉาก mkBg mkLive ใน js/scenes.js · ปุ่ม ? ใน js/place.js): แผงข้าว · แผงปลาย่าง · แผงผักผลไม้
// ข้าวโรยปลาโอแห้ง/ปลาย่าง: ราคาในแมพ = FOOD ช่อง me (js/koban.js) ออกจากหมวดของเดิมในร้านออนไลน์เมื่อปลดล็อกตลาดเช้า (kbMapOpen)
// เปิด MKT_OPEN:00–MKT_CLOSE:00 ตามนาฬิกาเครื่อง · นอกเวลาแผงคลุมผ้าในฉาก ซื้อไม่ได้ · ของตามฤดูวันละ 3 อย่าง ดูอย่างเดียว (ไว้ใช้กับฟีเจอร์ทำอาหาร)
const MKT_OPEN = 5, MKT_CLOSE = 12;
const mktOpen = (ms = Date.now()) => { const h = new Date(ms).getHours(); return h >= MKT_OPEN && h < MKT_CLOSE; };
// นาทีที่เหลือจนปิด (ตอนเปิด) หรือจนเปิดครั้งหน้า (ตอนปิด)
const mktLeft = (ms = Date.now()) => { const d = new Date(ms), m = d.getHours() * 60 + d.getMinutes(), o = MKT_OPEN * 60, c = MKT_CLOSE * 60, w = m < o ? o - m : m < c ? c - m : 1440 - m + o; return { h: w / 60 | 0, m: w % 60 }; };
const MKT_SEASON = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
const MKT_SEA_TH = { spring: 'ฤดูใบไม้ผลิ', summer: 'ฤดูร้อน', autumn: 'ฤดูใบไม้ร่วง', winter: 'ฤดูหนาว' };
// ของตามฤดู: [รหัส, ชื่อคะนะ, ชื่อไทย, ทรง, [สีหลัก, สีรอง, สีใบ]] · ไม่มีตระกูลหอม/กระเทียม องุ่น อาหารทะเลดิบ (e2e ตรวจ)
const MKT_VEG = {
  spring: [['takenoko', 'たけのこ', 'หน่อไม้', 'cone', ['#c89a5e', '#8a6040', '#e8d2a0']], ['ichigo', 'いちご', 'สตรอว์เบอร์รี', 'berry', ['#e0484a', '#ffd36b', '#5f9c4f']], ['kyabetsu', 'キャベツ', 'กะหล่ำปลี', 'ball', ['#a9d48c', '#7fb36a', '#d8ecc4']], ['soramame', 'そらまめ', 'ถั่วปากอ้า', 'pod', ['#7fb36a', '#5f8f4f', '#c9e6a8']], ['asupara', 'アスパラ', 'หน่อไม้ฝรั่ง', 'stick', ['#6aa05a', '#4f8250', '#a9d48c']]],
  summer: [['tomato', 'トマト', 'มะเขือเทศ', 'round', ['#e0483a', '#ff8a6a', '#4f8a45']], ['kyuuri', 'きゅうり', 'แตงกวา', 'long', ['#4f8a45', '#7fb36a', '#3a6a35']], ['nasu', 'なす', 'มะเขือม่วง', 'long', ['#5a3a7a', '#8a6aaa', '#4f8a45']], ['toumorokoshi', 'とうもろこし', 'ข้าวโพด', 'corn', ['#f2c94e', '#d9a53a', '#7fb36a']], ['suika', 'すいか', 'แตงโม', 'stripe', ['#3f7f3f', '#8fc46f', '#2a5a2a']], ['edamame', 'えだまめ', 'ถั่วแระ', 'pod', ['#8fc46f', '#5f9c4f', '#c9e6a8']]],
  autumn: [['satsumaimo', 'さつまいも', 'มันหวาน', 'long', ['#a8405a', '#d9708a', '#f2d9a0']], ['kabocha', 'かぼちゃ', 'ฟักทอง', 'squash', ['#3f6a3a', '#f2a541', '#5f8a4f']], ['kuri', 'くり', 'เกาลัด', 'nut', ['#7a4a2a', '#a8703a', '#e8c48a']], ['shiitake', 'しいたけ', 'เห็ดหอม', 'shroom', ['#8a5a3a', '#f2e6d0', '#5a3a26']], ['kaki', 'かき', 'ลูกพลับ', 'round', ['#f28a2e', '#ffb35c', '#4f6a35']], ['nashi', 'なし', 'สาลี่ญี่ปุ่น', 'round', ['#d9c06a', '#f2df9a', '#8a6a3a']]],
  winter: [['daikon', 'だいこん', 'หัวไชเท้า', 'long', ['#f4f1e6', '#d8d2c0', '#6aa05a']], ['hakusai', 'はくさい', 'ผักกาดขาว', 'leafy', ['#f2efd8', '#a9d48c', '#7fb36a']], ['mikan', 'みかん', 'ส้มมิกัง', 'round', ['#f29a2e', '#ffc05a', '#4f8a45']], ['ringo', 'りんご', 'แอปเปิล', 'round', ['#d9383a', '#ff7a6a', '#6a4a2a']], ['hourensou', 'ほうれんそう', 'ผักโขม', 'leafy', ['#3f7f3f', '#6aa05a', '#d9708a']], ['kabu', 'かぶ', 'หัวผักกาดคะบุ', 'ball', ['#f6f3ea', '#e0dccf', '#6aa05a']]]
};
// วันนี้มีของ 3 อย่างจากฤดูของเดือนนั้น สุ่มตามวันที่ (ทุกคนเห็นเหมือนกัน ทั้งวันไม่เปลี่ยน · ไม่ใช้ Math.random)
function mktToday(ms = Date.now()) {
  const d = new Date(ms), L = MKT_VEG[MKT_SEASON[d.getMonth()]].slice(); let s = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); r();
  for (let i = L.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; }
  return L.slice(0, 3).map(([k, jp, th, sh, c]) => ({ k, jp, th, sh, c }));
}
// ---------- วาดพิกเซล (ใช้ทั้งในฉาก js/scenes.js และภาพในหน้าต่าง) ----------
const mktR = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const mktD = (c, x, y, col) => { c.fillStyle = col; c.fillRect(Math.floor(x), Math.floor(y), 1, 1); };
const mktB = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) c.fillRect(x, y, 1, 1); };
const mktP = (c, P, col) => { c.fillStyle = col; const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) { const px = x + .5, py = y + .5; let ins = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins; } if (ins) c.fillRect(x, y, 1, 1); } };
// ของตามฤดู 1 ชิ้น (กลาง x,y · z = ขนาด: ในฉาก 1 ≈ 5 px)
function mktVegPx(c, x, y, v, z = 1) { const [a, b, l] = v.c, R = (dx, dy, w, h, col) => mktR(c, x + dx * z, y + dy * z, w * z, h * z, col), B = (dx, dy, rx, ry, col) => mktB(c, x + dx * z, y + dy * z, rx * z, ry * z, col);
  switch (v.sh) {
    case 'round': B(0, 0, 2.2, 2, a); R(-1, -1, 1, 1, b); R(0, -2.6, 1, 1, l); break;
    case 'ball': B(0, 0, 2.5, 2.2, a); R(-1, -1, 2, 1, b); R(-.5, -3, 1, 1, l); break;
    case 'berry': B(0, .4, 1.8, 1.8, a); R(-1, 0, 1, 1, b); R(.6, 1, 1, 1, b); R(-1, -1.8, 2, 1, l); break;
    case 'long': R(-3, -1, 6, 2, a); R(-3, -1, 6, 1, b); R(3, -1.5, 2, 2, l); break;
    case 'corn': R(-3, -1, 5, 2.4, a); R(-2, -1, 1, 1, b); R(0, 0, 1, 1, b); R(2, -1.5, 2, 3, l); break;
    case 'stripe': B(0, 0, 3, 2.4, a); R(-2, -2, 1, 4, b); R(0, -2.4, 1, 4.8, b); R(2, -2, 1, 4, b); break;
    case 'squash': B(0, 0, 2.8, 2.2, a); R(-1, -1, 1, 1, b); R(1, 0, 1, 1, b); R(-.5, -3, 1, 1.2, l); break;
    case 'nut': B(0, .4, 1.8, 1.6, a); R(-1, -1, 2, 1, b); R(-1, 1.4, 2, .8, l); break;
    case 'shroom': B(0, -.5, 2.4, 1.4, a); R(-.5, .5, 1, 2, b); R(-1.5, -1.2, 1, 1, l); break;
    case 'cone': mktP(c, [[x - 2 * z, y + 2 * z], [x, y - 3 * z], [x + 2 * z, y + 2 * z]], a); R(-1, 0, 1, 1, b); R(0, -2, 1, 1, l); break;
    case 'pod': R(-3, -.6, 6, 1.6, a); R(-2, -.6, 1, 1, b); R(0, -.6, 1, 1, b); R(2, -.6, 1, 1, b); break;
    case 'stick': for (let i = -2; i <= 2; i += 2) R(i, -3, 1, 6, a); R(-2, -3, 5, 1, b); R(-2, 1, 5, 1, l); break;
    case 'leafy': R(-2, -3, 4, 6, a); R(-2, -3, 4, 2, b); R(-2, 2, 4, 1, l); break;
  }
}
// ภาพอาหารระยะใกล้ในหน้าต่าง (96×64 ขยายแบบพิกเซล) · สีตามธีมของแอป
const MKT_ART = {
  light: { bg: '#fbead2', bg2: '#f4dcb8', bok: 'rgba(255,255,255,.45)', noren: '#3f5f8f', wood: '#c99a68', wood2: '#b0814f', wood3: '#ddb486', cer: '#fbf9f4', cer2: '#e2ddd2', ind: '#3f5f8f', rice: '#fffdf6', rice2: '#ece5d3', hi: '#ffffff',
    fl: '#e9a98a', fl2: '#cf8668', fl3: '#f8d2bd', steam: 'rgba(255,255,255,.6)', line: '#4a3426', fishT: '#b8702f', fishM: '#df9c52', fishB: '#f6d7a4', char: '#7a4320', fishH: '#ffe6b5', leaf: '#5f9c4f', leaf2: '#3f7a3a', stick: '#e2cf9a',
    shade: 'rgba(90,58,38,.22)', zaru: '#dcb873', zaru2: '#b38d47', tent: '#f7f5f0', tent2: '#dedad2', tarp: '#4f8fd6', tarp2: '#3b6aa0', tarp3: '#7fb0e6', rope: '#e9e2c9', fac: '#efe9de', roof: '#6f6a73', plaza: '#ddd8cf', plaza2: '#cbc5bb', sign: '#d4aa7c', sign2: '#8a6040' },
  dark: { bg: '#3a2f27', bg2: '#2e2520', bok: 'rgba(255,214,150,.10)', noren: '#2a4066', wood: '#7d5a3e', wood2: '#6a4a32', wood3: '#93704f', cer: '#d9d4ca', cer2: '#b9b3a8', ind: '#5a7ab0', rice: '#ebe6da', rice2: '#cfc8b8', hi: '#ffffff',
    fl: '#d9937a', fl2: '#b87058', fl3: '#efbfa8', steam: 'rgba(240,240,250,.35)', line: '#1e1814', fishT: '#a86a34', fishM: '#c98a48', fishB: '#e6c08c', char: '#5a3218', fishH: '#f0c890', leaf: '#4f8a45', leaf2: '#3a6a35', stick: '#c9b07a',
    shade: 'rgba(0,0,0,.35)', zaru: '#9c8250', zaru2: '#7a6438', tent: '#b9b5ad', tent2: '#9a968e', tarp: '#33608f', tarp2: '#284c72', tarp3: '#4a78a8', rope: '#a9a28c', fac: '#5e5a54', roof: '#2c2a30', plaza: '#47433e', plaza2: '#3c3834', sign: '#86664a', sign2: '#523b29' }
};
const mktArtPal = () => MKT_ART[pdark() ? 'dark' : 'light'];
function mktBack(c, q, noren) { for (let y = 0; y < 44; y++) mktR(c, 0, y, 96, 1, y < 22 ? q.bg : q.bg2); [[14, 10, 7], [40, 6, 5], [70, 12, 8], [86, 4, 4], [58, 20, 4]].forEach(([x, y, r]) => mktB(c, x, y, r, r, q.bok));
  mktR(c, 0, 0, 96, 7, noren); for (let x = 0; x < 96; x += 16) mktR(c, x + 15, 0, 1, 7, q.bg2);
  mktR(c, 0, 44, 96, 20, q.wood); for (let y = 48; y < 64; y += 5) mktR(c, 0, y, 96, 1, q.wood2); mktR(c, 0, 44, 96, 1, q.wood3); for (let i = 0; i < 6; i++) mktR(c, (i * 37) % 90, 50 + (i * 3) % 12, 6, 1, q.wood2); }
const mktSteam = (c, q, xs, y0) => xs.forEach((x, i) => { for (let y = y0; y > y0 - 18; y--) mktD(c, x + Math.round(Math.sin((y + i * 4) / 3) * 1.5), y, q.steam); });
// kind: rice = ชาม ねこまんま · fish = ปลาปิ้งบนจาน · closed = แผงคลุมผ้าใบ
function mktDish(kind) { const v = document.createElement('canvas'); v.width = 96; v.height = 64; const c = v.getContext('2d'), q = mktArtPal(), L = q.line;
  if (kind === 'rice') { mktBack(c, q, q.noren);
    mktB(c, 48, 51, 24, 3, q.shade); mktP(c, [[23, 31], [73, 31], [66, 48], [30, 48]], L); mktP(c, [[25, 32], [71, 32], [65, 47], [31, 47]], q.cer); mktP(c, [[58, 32], [71, 32], [65, 47], [60, 47]], q.cer2);
    mktR(c, 27, 35, 42, 2, q.ind); for (let x = 31; x < 64; x += 6) { mktB(c, x, 41, 2, 2, q.ind); mktB(c, x, 41, 1, 1, q.cer); } mktR(c, 34, 47, 28, 2, L); mktR(c, 35, 47, 26, 1, q.cer2);
    mktB(c, 48, 30, 23, 7.5, L); mktB(c, 48, 29.6, 22, 6.8, q.rice); mktB(c, 50, 32, 19, 3.6, q.rice2); mktB(c, 48, 29, 19, 5.4, q.rice);
    for (let i = 0; i < 22; i++) { const x = 30 + (i * 13) % 36, y = 25 + (i * 7) % 8; mktD(c, x, y, q.rice2); if (i % 3 === 0) mktD(c, x + 1, y - 1, q.hi); }
    for (let i = 0; i < 18; i++) { const x = 31 + (i * 17) % 33, y = 23 + (i * 5) % 8, col = [q.fl, q.fl3, q.fl2][i % 3]; mktD(c, x, y, col); mktD(c, x + 1, y - 1, col); mktD(c, x + 2, y - 1, q.fl3); mktD(c, x + 2, y, q.fl2); }
    mktSteam(c, q, [36, 48, 60], 20);
  } else if (kind === 'fish') { mktBack(c, q, '#c8452f');
    mktB(c, 48, 50, 34, 3, q.shade); mktR(c, 12, 36, 72, 12, L); mktR(c, 13, 37, 70, 10, q.cer2); mktR(c, 15, 37, 66, 8, q.cer); mktR(c, 13, 46, 70, 1, q.ind);
    mktP(c, [[18, 44], [40, 30], [62, 33], [44, 44]], q.leaf); mktP(c, [[22, 43], [40, 32], [44, 34], [26, 43]], q.leaf2);
    mktR(c, 10, 33, 78, 1, q.stick); mktB(c, 46, 34, 23, 7.4, L); mktB(c, 46, 34, 22, 6.6, q.fishM); mktB(c, 46, 31.4, 20, 3.4, q.fishT); mktB(c, 46, 37, 19, 2.6, q.fishB);
    for (let i = 0; i < 5; i++) { const x = 34 + i * 6; mktD(c, x, 30, q.char); mktD(c, x + 1, 31, q.char); mktD(c, x + 2, 32, q.char); }
    mktR(c, 34, 29, 20, 1, q.fishH); mktD(c, 56, 29, q.fishH);
    mktP(c, [[66, 34], [78, 26], [76, 34], [78, 42]], L); mktP(c, [[67, 34], [77, 27.5], [75, 34], [77, 40.5]], q.fishT); mktR(c, 76, 28, 1, 12, q.char);
    mktB(c, 30, 33, 2.2, 2.2, L); mktB(c, 30, 33, 1.4, 1.4, q.cer); mktD(c, 30, 33, L); mktR(c, 34, 29, 1, 9, q.fishT);
    mktSteam(c, q, [32, 46, 60], 26);
  } else { mktR(c, 0, 0, 96, 64, q.fac); mktR(c, 0, 0, 96, 6, q.roof); mktR(c, 0, 46, 96, 18, q.plaza); for (let x = 0; x < 96; x += 12) mktR(c, x, 52, 11, 1, q.plaza2);
    mktR(c, 0, 8, 96, 3, q.tent2); for (let x = 0, i = 0; x < 96; x += 8, i++) mktP(c, [[x, 11], [x + 8, 11], [x + 8, 15], [x + 4, 17], [x, 15]], i % 2 ? q.tent : q.tent2);
    mktP(c, [[4, 54], [8, 24], [88, 24], [92, 54]], q.tarp); mktR(c, 8, 24, 80, 1, q.tarp3); for (let x = 16; x < 88; x += 12) mktR(c, x, 25, 1, 29, q.tarp2); mktR(c, 4, 38, 88, 1, q.rope); mktR(c, 6, 46, 84, 1, q.rope);
    mktR(c, 40, 18, 1, 6, L); mktR(c, 54, 18, 1, 6, L); mktR(c, 36, 24, 22, 10, L); mktR(c, 37, 25, 20, 8, q.sign); mktR(c, 40, 27, 14, 1, q.sign2); mktR(c, 40, 30, 10, 1, q.sign2); }
  return v; }
// กระจาดของตามฤดู 1 ใบ (40×30)
function mktTile(v) { const c = document.createElement('canvas'); c.width = 40; c.height = 30; const g = c.getContext('2d'), q = mktArtPal();
  mktR(g, 0, 0, 40, 30, q.bg); mktB(g, 20, 24, 17, 5, q.zaru2); mktB(g, 20, 23, 16, 4, q.zaru); for (let x = 6; x < 35; x += 4) mktD(g, x, 25, q.zaru2);
  [[-8, 0], [0, 0], [8, 0], [-4, -5], [4, -5]].forEach(([dx, dy]) => mktVegPx(g, 20 + dx, 19 + dy, v, 1.7)); return c.toDataURL(); }
// ---------- หน้าต่าง ----------
SPOT_UI.market = { pre: 'mkt', lab: { rice: 'ข้าวโรยปลาโอ', fish: 'ปลาย่าง', veg: 'ผักผลไม้ตามฤดู' }, go: mktSpot, tip: 'แตะแผงในตลาดเช้าได้เลย · แตะ ? เพื่อดูชื่อ', hint: 'ดูว่าแตะอะไรในตลาดเช้าได้บ้าง' };
function mktSpot(id) { ({ rice: () => mktShop('katsuo'), fish: () => mktShop('fish'), veg: mktVeg })[id](); }
const MKT_TXT = { katsuo: ['แผงข้าว', 'ข้าวสวยหุงเช้านี้ โรยปลาโอแห้งขูดสดๆ', 'rice'], fish: ['แผงปลาย่าง', 'ปลาปิ้งเตาถ่าน หนังกรอบ ไม่ใส่เกลือ', 'fish'] };
const mktFood = k => FOOD.find(f => f.k === k && f.map === 'market');
const mktWhy = f => { const p = M.pet; return !mktOpen() ? 'ตลาดปิดแล้ว' : ((p.food || {})[f.k] || 0) >= FMAX ? 'ตู้เต็ม' : p.energy < f.me ? 'Energy ไม่พอ' : ''; };
const mktChip = () => { const o = mktOpen(); return `<span class="mkt-chip${o ? '' : ' mkt-off'}">${o ? `เปิดอยู่ · ถึง ${MKT_CLOSE}:00` : `ปิดแล้ว · เปิดพรุ่งนี้ ${MKT_OPEN}:00`}</span>`; };
// แถบเวลา 0–24 ชม. (แบบ ค): ช่วงเปิดสีเขียว เส้น "ตอนนี้" และบรรทัดบอกเวลาที่เหลือ
function mktHours() { const d = new Date(), h = d.getHours() + d.getMinutes() / 60, L = mktLeft(), pc = v => v / 24 * 100 + '%';
  return `<div class="mkt-hours" data-testid="mkt-hours"><div class="mkt-tl" role="img" aria-label="เปิด ${MKT_OPEN}:00–${MKT_CLOSE}:00">
<span class="mkt-tlo" data-testid="mkt-tl-open" style="left:${pc(MKT_OPEN)};width:${pc(MKT_CLOSE - MKT_OPEN)}">เปิด</span><span class="mkt-tln" data-testid="mkt-tl-now" style="left:${pc(h)}"><b>ตอนนี้ ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}</b></span>
${[[0, '0'], [MKT_OPEN, MKT_OPEN + ':00'], [MKT_CLOSE, MKT_CLOSE + ':00'], [24, '24']].map(([v, t]) => `<span class="mkt-tk" style="left:${pc(v)}">${t}</span>`).join('')}</div>
<p class="mkt-left">${mktOpen() ? `ปิดในอีก ${L.h} ชม. ${L.m} นาที` : `<b>ปิดแล้ว</b> · เปิดอีกใน ${L.h} ชม. ${L.m} นาที`}</p></div>`; }
const mktCv = kind => `<canvas class="mkt-dish" data-dish="${kind}" width="96" height="64" role="img" aria-label="${{ rice: 'ข้าวโรยปลาโอแห้ง', fish: 'ปลาย่าง', closed: 'แผงคลุมผ้าใบ' }[kind]}"></canvas>`;
function mktView(h) { const o = shOpen(h + '<div class="btns"><button class="sec" data-testid="mkt-close" data-x="1">ปิด</button></div>', { tid: 'market' });
  o.querySelectorAll('canvas.mkt-dish').forEach(cv => cv.getContext('2d').drawImage(mktDish(cv.dataset.dish), 0, 0)); }
function mktShop(k) { const f = mktFood(k), why = mktWhy(f), [h, d, art] = MKT_TXT[k], n = (M.pet.food || {})[k] || 0;
  mktView(`<div class="mkt-hero">${mktCv(mktOpen() ? art : 'closed')}${mktChip()}</div>
<div class="mkt-head"><span class="st">${h}</span><h2>${f.n} <span lang="ja">${f.mjp}</span></h2><p class="st">${d} · <span class="mkt-pr"><b data-testid="mkt-price">${f.me}</b> ${icx('bolt', 14)}</span></p></div>
${mktHours()}<button class="mkt-buy" data-testid="mkt-buy-${k}" ${why ? 'disabled' : ''} onclick="mktBuy('${k}')">${why || 'ซื้อ'}</button>
<p class="st mkt-sub">Energy ${M.pet.energy}${n ? ` · ในตู้กับข้าว ${n} ชิ้น` : ''}</p>`); }
function mktBuy(k) { const p = M.pet, f = mktFood(k); if (!f || mktWhy(f)) return; p.energy -= f.me; p.food = p.food || {}; p.food[k] = (p.food[k] || 0) + 1; saveM(); render(); mktShop(k); toast(IC.rice + ' ได้' + f.n + 'แล้ว · เข้าตู้กับข้าว'); }
function mktVeg() { const se = MKT_SEASON[new Date().getMonth()];
  mktView(`${mktOpen() ? '' : `<div class="mkt-hero">${mktCv('closed')}${mktChip()}</div>`}<div class="mkt-head"><span class="st">แผงผักผลไม้</span><h2>ของสด${MKT_SEA_TH[se]}วันนี้</h2><p class="st">เปลี่ยนทุกเช้า</p></div>
${mktOpen() ? `<div class="mkt-veg">${mktToday().map(v => `<div class="mkt-vc" data-testid="mkt-veg-${v.k}"><img src="${mktTile(v)}" width="40" height="30" alt=""><b lang="ja">${v.jp}</b><span>${v.th}</span></div>`).join('')}</div>` : ''}
${mktHours()}<p class="st mkt-sub">ดูอย่างเดียว · ไว้ใช้ทำอาหาร เร็วๆ นี้</p>`); }
