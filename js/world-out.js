// ของใช้ร่วมของฉากผืนเดียว (js/world-*.js): ชุดสีธรรมชาติ ฟ้า เมฆ นก ของปลิวตามฤดู แสงนุ่มต่อช่วงวัน และตัวช่วยประกอบฉาก
// เครื่องวาดอยู่ js/world.js · เวลา ฤดู พระจันทร์ วันหิมะ มาจาก A ที่ js/pixelcat.js ส่งให้ (ms td se P d moon snow ev)
(() => {
const { V, X0, Y0, X1, W, H, N, clamp, lerp, ss, bay, hx, pack, mix, mul, css, ramp, rng, hash, vn, fbm, Comp, bake, newCv, shot, grad, cloud, moon } = PixelWorld;
// ---------- ชุดสีที่หลายฉากใช้ ----------
const SNOW = ramp('#98b1d6', '#b7cbe8', '#d3e0f3', '#e9f0fa', '#fdfeff'), BARK = ramp('#2f201c', '#4a342a', '#6b4c39', '#8c684c', '#b28e69'), STONE = ramp('#4b4a56', '#676672', '#878590', '#a9a6a9', '#cbc7c2', '#e8e4db'), MOSS = ramp('#3c5f35', '#56803c', '#79a44a', '#a4c763');
const SAKURA = ramp('#b56a93', '#d488ab', '#eaa5bf', '#f8c2d1', '#ffdbe3', '#fff2f3'), GREEN = ramp('#2b6145', '#3c7d4a', '#569c51', '#7dbc5c', '#a9d86c', '#daf08e'), MAPLE = ramp('#6d1c2c', '#9c2a2c', '#cc402c', '#ea6433', '#fb9443', '#ffcf6e'), GINKGO = ramp('#a9701c', '#d0962a', '#f0bb3c', '#ffd968', '#fff1a8'), PINE = ramp('#16382f', '#22513d', '#377049', '#589254', '#86b565', '#bfdb88');
// สีฟ้าต่อช่วงวัน [[แถว, สี], …] · กลางวันแยกตามฤดู
const SKY = {
  day: { spring: [[-56, '#6cb0e6'], [-22, '#92c9ef'], [8, '#bde1f6'], [32, '#def1f9'], [50, '#f6f8f0']], summer: [[-56, '#3a93dd'], [-22, '#66b3ec'], [8, '#9fd6f5'], [32, '#d3eef9'], [50, '#f0f9f6']], autumn: [[-56, '#5aa3dd'], [-22, '#88c1e9'], [8, '#badcf1'], [32, '#e0eef2'], [50, '#fbf2e0']], winter: [[-56, '#7fb1dc'], [-22, '#a3c9e7'], [8, '#c8e0f0'], [32, '#e4eff5'], [50, '#f9f6f0']] },
  dawn: [[-56, '#5d6cb6'], [-30, '#847ec4'], [-6, '#b592cc'], [14, '#e5a9c3'], [30, '#ffc2b3'], [42, '#ffd9b0'], [50, '#ffeac4']],
  dusk: [[-56, '#353d7e'], [-34, '#574a94'], [-12, '#96569c'], [6, '#d66a90'], [22, '#f78d70'], [36, '#ffbc6c'], [46, '#ffdd92'], [50, '#fff0bd']],
  night: [[-56, '#090f2e'], [-24, '#101a45'], [6, '#1b2d63'], [30, '#2f4c87'], [46, '#4d6ea6'], [50, '#6484b8']] };
const CLOUDC = { day: ramp('#a9c4e0', '#c3d8ec', '#dbe8f4', '#f0f6fb', '#ffffff'), dawn: ramp('#a98fc4', '#cfa4c8', '#efb9c6', '#ffd3c6', '#fff0dc'), dusk: ramp('#6b5596', '#a86499', '#e27d8d', '#ffa878', '#ffe09c'), night: ramp('#1a2752', '#22336a', '#2e4482', '#41599a', '#6b83bd') };
const HAZE = { day: { spring: '#eef4ee', summer: '#e6f4f4', autumn: '#f6efe0', winter: '#f1f5f8' }, dawn: '#ffdcc4', dusk: '#ffc083', night: '#5876ad' };
// แสงนุ่มกลางแจ้ง (เจ้าของเลือก 2026-12-27 "แสงนุ่ม กลางคืนและพลบค่ำสว่างขึ้น"): a แสงรอบตัวบน → ล่าง · sun sa สีและแรงแดด · rim สีขอบรับแสง · sh สีในเงา · test e2e.js "ฉากผืนเดียว: แสงนุ่ม"
const OUT = {
  day: { a: [[.97, .98, 1.02], [.95, .95, .98]], sun: '#fff0cc', sa: .084, rim: '#fff4d8', sh: [.734, .776, .93] },
  dawn: { a: [[.915, .84, .94], [.905, .84, .945]], sun: '#ffc89a', sa: .182, rim: '#ffd9b4', sh: [.734, .706, .888] },
  dusk: { a: [[.84, .695, .77], [.79, .665, .76]], sun: '#ffa038', sa: .42, rim: '#ffc06a', sh: [.622, .58, .804] },
  night: { a: [[.487, .555, .81], [.46, .524, .76]], sun: '#9db8ff', sa: .042, rim: '#a9c2ff', sh: [.685, .706, .846] } };
// สีที่ย้อมของวาดสด (ของปลิว นก) ให้เข้ากับช่วงวัน
const TINT = { day: [1, 1, 1], dawn: [.98, .86, .92], dusk: [1, .76, .7], night: [.6, .68, .95] };
const tint = td => { const T = TINT[td]; return h => { h = hx(h); return css(pack((h >> 16) * T[0], (h >> 8 & 255) * T[1], (h & 255) * T[2])); }; };

// ---------- ฟ้า ----------
// o.sunAt = { dawn: [x, y], dusk: [x, y] } ตำแหน่งดวงอาทิตย์ · คืนข้อมูลภาพเต็มผืน (เฉพาะกรอบที่จอเห็น)
function paintSky(td, se, o = {}) {
  const D = new Uint8ClampedArray(N * 4), SA = { dawn: [34, 43], dusk: [132, 38], ...o.sunAt }, xa = V.x0 + X0, xb = V.x1 + X0, ya = V.y0 + Y0, yb = V.y1 + Y0; grad(D, td === 'day' ? SKY.day[se] : SKY[td], { step: 5 });
  const put = (x, y, c, a) => { x = Math.floor(x) - X0; y = Math.floor(y) - Y0; if (x < V.x0 || y < V.y0 || x >= V.x1 || y >= V.y1) return; const i = (y * W + x) * 4; D[i] = lerp(D[i], c >> 16, a); D[i + 1] = lerp(D[i + 1], c >> 8 & 255, a); D[i + 2] = lerp(D[i + 2], c & 255, a); };
  const halo = (cx, cy, R, c, a, sx = 1, sy = 1, n = 7) => { c = hx(c); for (let y = Math.max(ya, Math.ceil(cy - R * sy)); y <= Math.min(yb - 1, cy + R * sy); y++) for (let x = Math.max(xa, Math.ceil(cx - R * sx)); x <= Math.min(xb - 1, cx + R * sx); x++) { const d = Math.hypot((x - cx) / sx, (y - cy) / sy) / R; if (d < 1) { const f = Math.floor((1 - d) ** 1.5 * n + bay(x, y) * .95) / n * a; if (f > 0) put(x, y, c, f); } } };
  const disc = (cx, cy, r, c1, c2) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x + .5 - cx, y + .5 - cy) / r; if (d <= 1) put(x, y, hx(d > .78 ? c2 : c1), 1); } };
  if (td === 'night') { // ทางช้างเผือก + ดาว 3 ขนาด
    for (let y = ya; y < Math.min(40, yb); y++) for (let x = xa; x < xb; x++) { const w = Math.exp(-((((x - 40) * .42 + (y + 10) - 18) / 17) ** 2)); if (w < .03) continue; const v = w * (fbm(x / 15, y / 11, 9, 4) * 1.5 - .42); if (v > .06) put(x, y, v > .34 ? 0x8fa3dc : 0x5f78bb, clamp(Math.floor(v * 7 + bay(x, y)) / 7 * .42, 0, .4)); if (w > .4 && hash(x, y, 21) < .02 * w) put(x, y, 0xdfe8ff, .55); }
    const g = rng(5); for (let i = 0; i < 260; i++) { const x = X0 + g() * W, y = Y0 + g() ** 1.25 * 98, b = g(); put(x, y, b > .8 ? 0xfff3d4 : 0xcfdcff, b > .9 ? .95 : b > .6 ? .6 : .32); }
  }
  if (td === 'dawn') { const [x, y] = SA.dawn; halo(x, y + 2, 74, '#ffd9a0', .75, 1.5, .8); halo(x, y, 30, '#fff0c4', .8, 1.2, .9); }
  if (td === 'dusk') { const [x, y] = SA.dusk; halo(x, y + 4, 92, '#ffb45e', .7, 1.45, .7); halo(x, y + 3, 40, '#ffe7a0', .85, 1.15, .9); }
  if (td === 'day') halo(-30, -60, 120, '#ffffff', .5, 1.5, .9);
  // เมฆชั้นสูงตามฤดู (นิ่ง): ใบไม้ร่วง เมฆเกล็ดปลา · อื่นๆ ริ้วบาง
  const CC = CLOUDC[td], hi = CC[3], md = CC[2];
  if (se === 'autumn') { for (let r = 0; r < 9; r++) for (let i = 0; i < 40; i++) { const x = 52 + i * 7.4 + r * 4.2 - hash(i, r, 3) * 4, y = -46 + r * 5.2 + i * .28 + hash(i, r, 4) * 2.4, w = 2.6 + hash(i, r, 5) * 3 + r * .22, ed = ss(46, 82, x) * ss(236, 176, x) * (hash(i, r, 6) < .84 ? 1 : 0); if (ed <= .02) continue; for (let u = -w; u <= w; u++) { put(x + u, y, hi, .85 * ed * (1 - (Math.abs(u) / w) ** 3)); if (Math.abs(u) < w * .7) put(x + u + .6, y - 1, CC[4], .8 * ed); put(x + u - .3, y + 1, md, .55 * ed * (1 - Math.abs(u) / w)); } } }
  else { const g = rng(se.length * 7 + 3), k = se === 'winter' ? 9 : 6; for (let i = 0; i < k; i++) { const cx = X0 + g() * W, cy = -48 + g() * 44, L = 26 + g() * 46; for (let u = -L; u <= L; u++) { const e = 1 - (Math.abs(u) / L) ** 2, y = cy + u * .06 + Math.sin(u / 11 + i) * 1.1; if (vn(u / 5, i * 9, 3) > .32) put(cx + u, y, hi, .5 * e); if (vn(u / 7, i * 9 + 4, 3) > .5) put(cx + u, y + 1, hi, .3 * e); if (vn(u / 6, i * 9 + 7, 3) > .62) put(cx + u + 5, y - 1, CC[4], .4 * e); } } }
  if (td === 'dawn') disc(...SA.dawn, 5.5, '#fffbe6', '#ffe9b4'); if (td === 'dusk') disc(...SA.dusk, 7.5, '#fff7d6', '#ffe08c');
  return D;
}
// จุดสีลงข้อมูลภาพตรง (สีรวมหมอกแล้ว ไม่คิดแสงซ้ำ) เฉพาะในกรอบ
const setter = D => (x, y, c) => { x -= X0; y -= Y0; if (x < V.x0 || y < V.y0 || x >= V.x1 || y >= V.y1) return; const i = (y * W + x) * 4; D[i] = c >> 16; D[i + 1] = c >> 8 & 255; D[i + 2] = c & 255; D[i + 3] = 255; };
// แนวเขาไกลหลายชั้น จางตามระยะ คั่นด้วยหมอก: R = [[แถวฐาน, สูง, กว้างต่อลูก, เมล็ด, หมอก, dip(x) กดให้เตี้ยลง 0–1], …] ไกล → ใกล้ · yb แถวล่างสุดที่เติม · snow สีหิมะหน้าหนาว
const FAR = { day: ['#b3cfe0', '#9dc0cd', '#84aeb2'], dawn: ['#cfa9c8', '#b393bd', '#9584b0'], dusk: ['#c47f94', '#9c6a94', '#755a8c'], night: ['#3a5388', '#2d4474', '#223763'] };
function ridges(D, td, se, R, yb, snow) { const C = FAR[td].map(hx), hz = hx(td === 'day' ? HAZE.day[se] : HAZE[td]), wi = se === 'winter', sn = hx(snow), set = setter(D);
  R.forEach(([b, amp, wl, sd, fz, dip], k) => { for (let x = V.x0 + X0; x < V.x1 + X0; x++) { const t = b - (fbm(x / wl, 1.3, sd, 3) - .32) * amp * 1.7 * (dip ? dip(x) : 1); for (let y = Math.floor(t); y < yb; y++) { const d = y - t; let c = C[k]; if (d < 1.2 && hash(x, y, k) < .8) c = mix(c, hz, .28); if (wi && d < 1.6 + vn(x / 3, k, 2) * 2.4) c = mix(sn, c, .25 + k * .12); if (k && hash(x >> 1, y, k + 5) < .13) c = mul(c, .93); set(x, y, mix(c, hz, Math.floor(clamp(fz * ss(0, 9, d) + .08) * 9 + bay(x, y)) / 9)); } } }); }
// พระจันทร์ขึ้นซ้ายตกขวาตามเวลาจริง: path = [x กลางฟ้า, y กลางฟ้า, ขึ้นซ้ายสุดไปทางซ้ายกี่ช่อง, x ตกขวาสุด, ลึกลงกี่แถว]
const moonXY = (m, [xz, yz, xe, xw, h]) => { const a = clamp(m.ha / 6, -1.05, 1.05); return [xz + a * (a < 0 ? xz - xe : xw - xz), yz + h * (1 - Math.cos(a * Math.PI / 2))]; };
const drawMoon = (c, A, path, r = 5.5) => { if (A.td === 'night' && A.moon && A.moon.up && A.moon.lit > .02) moon(c, ...moonXY(A.moon, path), r, A.moon); };
// เมฆลอยช้าๆ ซ้าย → ขวา วนรอบผืน: L = [[x, y, กว้าง, สูง, ความเร็ว, เมล็ด], …]
const clouds = (c, A, L, dir) => { const s = A.P ? A.ms / 2600 : 0, R = W + 90; for (const [x, y, w, h, z, sd] of L) c.drawImage(cloud(w, h, sd, CLOUDC[A.td], dir), Math.round(((x - X0 + 90 + s * z) % R + R) % R + X0 - 90), y); };
// นกไกลๆ บนฟ้า: ใบไม้ผลิ/ร้อน นางแอ่น · พลบค่ำ อีกากลับรัง · ใบไม้ร่วง ห่านป่าบินเป็นรูปตัววี
function birds(c, A) { if (!A.P || A.td === 'night') return; const t = A.ms / 1000, dusk = A.td === 'dusk', per = 46, u = (t % per) / per, dir = dusk ? -1 : 1, F = A.se === 'autumn' ? [[0, 0], [-6, 3], [-12, 6], [-18, 9], [6, 3], [12, 6]] : dusk ? [[0, 0], [9, 4], [17, -2], [26, 5]] : [[0, 0], [11, 5], [19, -3]]; c.fillStyle = dusk ? '#2c2148' : A.td === 'dawn' ? '#4d3f74' : '#3c4c74';
  F.forEach(([a, b], i) => { const x = Math.round((dir > 0 ? X0 - 20 + u * (W + 60) : X0 + W + 20 - u * (W + 60)) + a), y = Math.round(-20 + b + Math.sin(t * .5 + i) * 1.6 - Math.sin(u * 3.1) * 10), f = Math.floor(t * (dusk ? 3.4 : 4.6) + i * 1.3) % 4; if (f === 0) { c.fillRect(x - 3, y - 2, 1, 1); c.fillRect(x - 2, y - 1, 1, 1); c.fillRect(x - 1, y, 3, 1); c.fillRect(x + 2, y - 1, 1, 1); c.fillRect(x + 3, y - 2, 1, 1); } else if (f === 2) { c.fillRect(x - 3, y + 1, 1, 1); c.fillRect(x - 2, y, 5, 1); c.fillRect(x + 3, y + 1, 1, 1); } else { c.fillRect(x - 3, y, 7, 1); c.fillRect(x, y + (f === 1 ? 1 : 0), 1, 1); } }); }

// ---------- ของปลิวหน้าฉาก: 3 ระยะ (ไกลเล็กช้า ใกล้ใหญ่เร็ว) ทางเดินคิดจากเวลาล้วน ----------
const wrap = (x, k) => X0 + ((x - X0) % k + k) % k;
function petals(c, A, sakura) { const t = A.ms, C = (sakura ? ['#ffe3ec', '#ffc3d6', '#f39ab8'] : ['#ffb347', '#f0642e', '#c93a2c']).map(tint(A.td)); for (let i = 0; i < (sakura ? 46 : 32); i++) { const z = i % 3, p = (t / ((sakura ? [17000, 13000, 9500] : [13000, 10000, 8000])[z] + hash(i, 1, 81) * 5000) + hash(i, 2, 81)) % 1, f = (t / (190 + z * 40) + i | 0) % 4, X = Math.floor(wrap(X0 + hash(i, 3, 81) * W + p * (70 + z * 30) + Math.sin(t / (700 + i * 37) + i) * (2.4 + z) + Math.sin(t / 5200 + i * .05) * 7, W)), Y = Math.floor(-50 + p * (180 + z * 16)); c.fillStyle = C[(i + (f > 1 ? 1 : 0)) % 3];
  if (sakura) { if (z === 0) c.fillRect(X, Y, 1, 1); else if (z === 1) c.fillRect(X, Y, f & 1 ? 2 : 1, f & 1 ? 1 : 2); else { c.fillRect(X, Y, f & 1 ? 3 : 2, f & 1 ? 1 : 2); c.fillStyle = C[0]; c.fillRect(X, Y, 1, 1); } }
  else if (f === 0) { c.fillRect(X, Y, 3, 1); c.fillRect(X + 1, Y - 1, 1, 3); } else if (f === 1) { c.fillRect(X, Y, 2, 2); c.fillRect(X + 1, Y - 1, 1, 1); } else if (f === 2) { c.fillRect(X, Y, 3, 1); c.fillRect(X + 1, Y + 1, 1, 1); } else { c.fillRect(X, Y, 2, 2); c.fillRect(X, Y + 1, 1, 2); } } }
function snowfall(c, A) { const t = A.ms, far = A.td === 'night' ? 'rgba(170,190,235,.75)' : 'rgba(255,255,255,.75)', near = tint(A.td)('#ffffff'); for (let i = 0; i < 150; i++) { const z = i % 5 ? (i % 2) : 2, p = (t / ([15000, 11000, 7600][z] + hash(i, 1, 91) * 4000) + hash(i, 2, 91)) % 1, s = z === 2 ? 2 : 1; c.fillStyle = z === 0 ? far : near; c.fillRect(Math.floor(wrap(X0 + hash(i, 3, 91) * W + p * 24 + Math.sin(t / (900 + i * 31) + i) * (1.6 + z), W)), Math.floor(-52 + p * 186), s, s); } }
function fireflies(c, A) { const t = A.ms; for (let i = 0; i < 16; i++) { const b = Math.max(0, Math.sin(t / (900 + i * 47) + i * 1.7)); if (b < .12) continue; const X = Math.floor(-56 + hash(i, 1, 95) * 260 + Math.sin(t / (2300 + i * 130) + i) * 9), Y = Math.floor(56 + hash(i, 2, 95) * 66 + Math.sin(t / (1700 + i * 90) + i * 2) * 6); for (const [r, a] of [[4, .1], [2.6, .18], [1.5, .34]]) { c.fillStyle = `rgba(214,255,120,${(a * b).toFixed(3)})`; for (let j = -Math.floor(r); j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); c.fillRect(X - w, Y + j, w * 2 + 1, 1); } } c.fillStyle = b > .5 ? '#fbffd0' : '#dcf58a'; c.fillRect(X, Y, 1, 1); } }
// ทางเดินของของปลิววนทุก W ช่อง หน้าต่างกว้างกว่าผืนจึงวาดซ้ำต่ออีกข้างละรอบได้พอดี
const tiled = (c, fn) => { for (const dx of PixelWorld.past() ? [0, -W, W] : [0]) { c.save(); c.translate(dx, 0); fn(); c.restore(); } };
// ใบไม้ผลิ กลีบซากุระ · ใบไม้ร่วง ใบเมเปิล · หนาว หิมะเฉพาะวันที่หิมะตก · o.bug = หน้าร้อนกลางคืนมีหิ่งห้อย (ที่ที่มีน้ำ)
function drift(c, A, o = {}) { if (!A.P) return; const fly = A.se === 'spring' || A.se === 'autumn' ? () => petals(c, A, A.se === 'spring') : A.se === 'winter' && A.snow ? () => snowfall(c, A) : null;
  if (fly) tiled(c, fly);
  if (o.bug && A.se === 'summer' && A.td === 'night') fireflies(c, A); }

// กระดิ่งลมแก้วแกว่งตามลม: L = [[x, สีแก้ว, สีลาย], …] แขวนที่แถว y · lit = ย้อมสีตามแสงตรงนั้น (litBy)
function chimes(c, lit, A, L, y) { const t = A.P ? A.ms / 1000 : 0; L.forEach(([x, g, p], i) => { const s = Math.sin(t * 1.7 + i * 1.3) * 1.5 + Math.sin(t * .6 + i) * .8, P = (X, Y, w, h, col, k) => { c.fillStyle = lit(x, y + 6, hx(col), k); c.fillRect(Math.round(X), y + Y, w, h); }; P(x, 0, 1, 3, '#5a4a42'); P(x - 1, 3, 3, 1, g, 1.1); P(x - 2, 4, 5, 2, g, 1.05); P(x - 2, 4, 1, 1, '#ffffff', 1.15); P(x - 2, 6, 5, 1, p); P(x + s * .3, 7, 1, 2, '#f2e6cc'); P(x - 1 + s * .7, 9, 3, 2, '#fffaf0', 1.05); P(x - 1 + s, 11, 3, 3, '#fffaf0', 1.05); P(x + s, 12, 1, 1, p); }); }

// ---------- ในอาคาร: ฟ้านอกหน้าต่าง 4 ขั้นบน → ล่าง และช่องแสงหน้าต่างบนพื้น ----------
const SKYW = { day: { spring: ['#79bcec', '#a6d6f4', '#d2ecf9', '#f3f6ee'], summer: ['#4a9fe2', '#7fc2f0', '#b6e0f6', '#e6f6f8'], autumn: ['#66abdf', '#97caec', '#c6e2f0', '#f8eedb'], winter: ['#8ab8de', '#b0d0e9', '#d3e6f2', '#f5f2ec'] }, dawn: ['#7d79c0', '#b590ca', '#eaa9bf', '#ffd2ae'], dusk: ['#4c458c', '#9c5799', '#ea7a7e', '#ffc06c'], night: ['#0c1437', '#16265a', '#263f7c', '#4767a4'] };
// quad = จุดนี้อยู่ตรงไหนในสี่เหลี่ยมเบ้ [u, v] 0–1 (นอกช่อง = null) · pane = อยู่ในบานกระจก ไม่ใช่เงากรอบกลาง
const quad = (TL, TR, BR, BL) => (x, y) => { const v = (y - TL[1]) / (BL[1] - TL[1]); if (v < 0 || v > 1) return null; const a = lerp(TL[0], BL[0], v), u = (x - a) / (lerp(TR[0], BR[0], v) - a); return u < 0 || u > 1 ? null : [u, v]; };
const pane = (q, gap) => q && Math.abs(q[0] - .5) >= gap && Math.abs(q[1] - .48) >= gap * .9 ? 1 : 0;

// ---------- ตัวช่วยประกอบฉาก ----------
// เส้นขอบเข้มรอบทรง · ของที่มีหิมะ (wi) ขอบหิมะเป็นฟ้าอ่อน ไม่จมหายบนพื้นขาว
const snowy = c => (c & 255) > 200 && (c >> 16) > 150 ? 0x8fa9d2 : mul(c, .52), OL = (L, wi) => L.outline(.52, wi ? snowy : null);
// ชั้นย่อยที่รับแสงชุดเดียวกับพื้น (ของพื้นหน้า ฉากหน้า) → ภาพโปร่ง
let SUB = null; const layer = (fn, L, o) => { SUB = SUB ? SUB.reset() : new Comp(); fn(SUB); return shot(bake(SUB, L, o).D); };
// ย้อมสีของที่วาดสดด้วยแสงตรงตำแหน่งนั้น: lit(x, y, สี, คูณ) → สี css
const litBy = B => (x, y, c, k = 1) => { const i = clamp(Math.floor(y) - Y0, 0, H - 1) * W + clamp(Math.floor(x) - X0, 0, W - 1); return css(pack((c >> 16) * B.LR[i] * k, (c >> 8 & 255) * B.LG[i] * k, (c & 255) * B.LB[i] * k)); };
// เงารีใต้ของพื้นหน้า ลงเฉพาะบนพื้นที่วาดแล้ว: s ภาพพื้น · L = [[x, y, รัศมีกว้าง, รัศมีสูง], …]
const pools = (s, col, al, L) => { const c = s.v.getContext('2d'); c.save(); c.translate(-s.x, -s.y); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = al; c.fillStyle = col; for (const [x, y, a, b] of L) for (let j = Math.floor(y - b); j <= y + b; j++) for (let i = Math.floor(x - a); i <= x + a; i++) if (((i + .5 - x) / a) ** 2 + ((j + .5 - y) / b) ** 2 <= 1) c.fillRect(i, j, 1, 1); c.restore(); };
// เงาใบไม้โปรยบนพื้นตอนกลางวัน: E = [[x, y, รัศมีกว้าง, รัศมีสูง, แรง], …]
const dapple = (E, sd = 61) => (x, y) => { let k = 0; for (const [cx, cy, rx, ry, a = 1] of E) k = Math.max(k, ss(1, .35, Math.hypot((x - cx) / rx, (y - cy) / ry)) * a); if (k <= 0) return 0; const n = vn(x / 8 + y / 11, y / 3.6, sd) * .58 + vn(x / 3.4, y / 1.9, sd + 1) * .42; return ss(.5 - k * .16, .56 - k * .16, n) * Math.min(1, k * 1.7) * .4; };
// หิมะบนขอบบนของทรง ลึกราว dep แถว
const snowTop = (L, dep = 2.2, sd = 2) => L.each((x, y) => { for (let d = 1; d <= 4; d++) if (L.g(x, y - d) < 0) return d <= dep * (.55 + .8 * vn(x / 3, 1, sd)) ? SNOW[clamp(Math.floor((.95 - d * .12) * 5 + (bay(x, y) - .5) * .7), 0, 4)] : null; return null; });
// ---------- ไอน้ำและควัน ----------
// ก้อนไอน้ำสามขนาด ขอบเป็นจุดสลับ (สร้างครั้งเดียวต่อช่วงวัน)
function puffs(td) { const c = hx({ day: '#ffffff', dawn: '#ffeef0', dusk: '#ffe4cc', night: '#cfdcf6' }[td]); return [4, 6.5, 9].map((r, k) => { const n = Math.ceil(r * 2) + 2, v = newCv(n, n), g = v.getContext('2d'), I = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot((x + .5 - n / 2) / r, (y + .5 - n / 2) / (r * .82)) + (vn(x / 3, y / 3, k + 40) - .5) * .5, a = d < .45 ? .62 : d < .75 ? .42 : d < 1 ? .22 : 0; if (a) I.data.set([c >> 16, c >> 8 & 255, c & 255, a * 255], (y * n + x) * 4); } g.putImageData(I, 0, 0); return { v, n }; }); }
// L = จุดปล่อยไอ [[x, y, จำนวน, สูงลอยถึง, ขนาดเริ่ม, รอบ (วิ), แรง], …] · หน้าหนาวไอหนาขึ้น
function steam(c, P, A, L, k = 1) { const t = A.P ? A.ms / 1000 : 2.4, w = A.se === 'winter' ? 1.3 : 1; for (const [i, [x, y, n, h, s, T, a]] of L.entries()) for (let j = 0; j < n; j++) { const p = (t / T + j / n + i * .37) % 1, S = P[clamp(s + Math.floor(p * 2.6), 0, 2)]; c.globalAlpha = Math.min(1, Math.sin(Math.min(1, p * 1.5 + .12) * Math.PI * .5) * (1 - p) * a * w * k * 1.6); c.drawImage(S.v, Math.round(x + Math.sin(p * 5 + i * 2 + j) * 3 + p * 5 - S.n / 2), Math.round(y - p * h - S.n / 2)); } c.globalAlpha = 1; }
// โคมกระดาษแขวน: (x, y) หัวโคม · e ความสว่าง · r รัศมี · red โคมแดง
const LK = ramp('#1e1a20', '#37323a'), paper = (L, x, y, e, r = 3.4, red) => { L.r(x, y - 2, 1, 2, LK[0]); L.r(x - 1, y, 3, 1, LK[1]); L.ell(x + .5, y + r + 1, r, r + .6, (X, Y, u) => mix(red ? (Y % 3 === 0 ? '#c23a28' : '#ec5f46') : (Y % 3 === 0 ? '#f0c98a' : '#fff1cc'), '#8a3a24', u > .55 ? .28 : 0), e); L.r(x - 1, y + r * 2 + 1.6, 3, 1, LK[1]); };
// โคมหิน 19×31 (เลข = เฉดใน STONE · L กระดาษสว่าง · p ซี่กรอบ)
const LANTERN = ['.........43........', '........4432.......', '........3321.......', '.........32........', '......34443322.....', '....345544433322...', '4..34555444433322.3', '4434555544443332223', '.33444443333222221.', '...11111111111111..', '....43333333221....', '....432LLpLL221....', '....432LLpLL221....', '....432pppppp21....', '....432LLpLL221....', '....432LLpLL221....', '...4443333332221...', '..344444333333221..', '...23333222222111..', '......4332221......', '.......43321.......', '.......43321.......', '.......43321.......', '......4433221......', '.......33221.......', '.......43321.......', '.......43321.......', '......4433221......', '....44443332221....', '..34444433332222...', '..23333322222211...'];
PixelWorld.kit = { LANTERN, SKYW, quad, pane, SNOW, BARK, STONE, MOSS, SAKURA, GREEN, MAPLE, GINKGO, PINE, SKY, CLOUDC, HAZE, OUT, TINT, tint, paintSky, setter, ridges, moonXY, drawMoon, clouds, birds, petals, tiled, drift, chimes, wrap, OL, layer, litBy, pools, dapple, snowTop, puffs, steam, paper, X1 };
})();
