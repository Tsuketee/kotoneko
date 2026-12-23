// ชิบะพิกเซล (M.pet.sp = 2): ภาพทุกท่าและค่าประจำชนิด ลงทะเบียนกับเอนจินใน js/pixelcat.js (PixelCat.species) · ฉาก ตัวควบคุม และการแตะใช้ของแมวร่วมกัน
// ทรงที่เจ้าของเลือกและกติกาการวาดอยู่ใน docs/split/pets.md หัวข้อ "ชิบะ" · ตัว ขาข้างใกล้ และโคนหางเป็นรูปทรงเดียว (skin) แสงเงาจึงไหลต่อกัน
PixelCat.species(2, lib => {
  const { sdEll, sdCap, sdTri, smin, ear, put, blush, zz, heart, sparkle, RAMP, FX, GOLD, TEAR, TONGUE, BLUSH } = lib;
  Object.assign(RAMP, {
    dgFur: ['#fac58f', '#f2ae70', '#e39855', '#cb7f42', '#a8653a'], dgWhite: ['#fffefa', '#fdf5e8', '#f5e6d2', '#e5cfb4', '#c9a784'],
    dgInner: ['#fbd9c4', '#f6c9b0', '#efb79c', '#dfa089', '#c48570'], dgPlume: ['#fff0d8', '#fbe0bd', '#f3cfa2', '#e0b383', '#bd8a5b'],
    dgBowl: ['#a9d0ee', '#84b6de', '#679bc7', '#4f7fa9', '#3d6487'], dgFood: ['#c58a58', '#a96f42', '#8f5a34', '#774828', '#5d371e'], dgBook: ['#8ccbc4', '#6ab5ad', '#4e9d96', '#3b8780', '#2d6e68'], dgPage: ['#ffffff', '#fdfaf3', '#f1ece0', '#e2dccd', '#cfc6b3'],
    dgKuro: ['#6d625f', '#554b49', '#433a39', '#352d2d', '#271f20'], dgTan: ['#f3c08a', '#e6a76b', '#d28f52', '#b67443', '#925831'], dgPlumeK: ['#f7e3c6', '#ecd0a9', '#d9b688', '#bf9769', '#96714a'],
    dgGoma: ['#b8937a', '#a07b64', '#876551', '#6f5141', '#573e32'], dgTick: ['#cfa586', '#b98c6d', '#9e745a', '#835e49', '#684938'], dgRed: ['#f3bd8c', '#e6a472', '#d28d59', '#b87446', '#965d38'],
    dgShiro: ['#fff8ea', '#faecd4', '#f1dcbd', '#e0c49e', '#c09c74'], dgPlumeS: ['#fffefa', '#fffaf0', '#fbf0de', '#eddcc2', '#cdb491'] });
  const F = 'dgFur', W = 'dgWhite', DK = '#3b2b25', MO = '#6b4636', RD = '#d9625c', SOCK = 40;
  // ลายขน: ทุกท่าวาดด้วยขนแดง F กับลายขาว W แล้วแปลงเป็นสีของลายตอนลงสี (paint) · fur ขนหลัก · tan สีคั่นระหว่างขนหลักกับลายขาว กว้าง band px (jag = ขอบเป็นปลายขนยาวสั้นไม่เท่ากัน · bridge = สีหลักลากลงสันจมูก) · tick ปลายขนเข้ม · plume ขนอ่อนใต้หาง · line/hole/fold เส้นคั่นและรอยขดหาง
  const COATS = {
    aka: { name: 'ชิบะแดง' },
    kuro: { name: 'ชิบะดำแทน', fur: 'dgKuro', tan: 'dgTan', band: 3.8, bridge: true, plume: 'dgPlumeK', hole: '#1d1617', fold: '#7d706d', line: ['#5f5451', '#857873'] },
    goma: { name: 'ชิบะงา', fur: 'dgGoma', tan: 'dgRed', band: 3.9, jag: [0, 1.2, .4, 1.6, .8, 0, 1.7, .6, 1.3], tick: 'dgTick', hole: '#4f3222', fold: '#7a5038' },
    shiro: { name: 'ชิบะขาว', fur: 'dgShiro', plume: 'dgPlumeS', hole: '#8a6547', fold: '#c8a47c' } };
  const HOLE = () => lib.CO.hole || '#6e3f22', FOLD = () => lib.CO.fold || '#a5602e', line = i => lib.CO.line ? lib.CO.line[i - 3] : RAMP[lib.CO.fur || F][i];
  const RING = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
  // ปลายขนเข้มของลายงา: ช่องละ 5×4 px มีขีดเฉียงยาว 2 px หนึ่งขีด ตำแหน่งในช่องเยื้องกัน จึงกระจายเท่ากันแต่ไม่เป็นแถว · นับจากจุดยึดของชิ้น at ลายจึงขยับไปกับตัว
  const tip = (u, v) => { const cx = Math.floor(u / 5), cy = Math.floor(v / 4), h = Math.imul(cx * 374761393 + cy * 668265263, 1274126177) >>> 13, i = u - cx * 5 - h % 4, k = v - cy * 4 - (h >> 4) % 3; return (i === 0 && k === 0) || (i === 1 && k === 1); };
  const rim = (m, x, y, b) => RING.some(([i, j]) => m(x + i * b, y + j * b) === W || m(x + i * b / 2, y + j * b / 2) === W);
  const paint = (m, at = [0, 0], bridge = null) => (x, y) => { const r = m(x, y), c = lib.CO; if (r === 'dgPlume') return c.plume || r; if (r !== F || !c.fur) return r;
    if (c.tan && !(c.bridge && bridge && bridge(x, y)) && rim(m, x, y, c.band - (c.jag ? c.jag[(Math.floor(x - at[0]) + 2 * Math.floor(y - at[1]) + 180) % 9] : 0))) return c.tan;
    if (c.tick && tip(Math.floor(x - at[0]), Math.floor(y - at[1]))) return c.tick;
    return c.fur; };

  // ---------- รูปทรง ----------
  const E = (cx, cy, rx, ry) => (x, y) => sdEll(x, y, cx, cy, rx, ry), C = (ax, ay, bx, by, r, q = r) => (x, y) => sdCap(x, y, ax, ay, bx, by, r, q);
  const S = (k, ...f) => (x, y) => f.slice(1).reduce((d, g) => smin(d, g(x, y), k), f[0](x, y)), floor = (f, y0 = 43.9) => (x, y) => Math.max(f(x, y), y - y0);
  const part = (z, R, sdf, mat, o = {}) => { const m = paint(typeof mat === 'function' ? mat : () => mat, o.at, o.bridge), q = o.contour;
    // เส้นคั่นสีขนหลักที่ตกบนขนสีแทนหรือลายขาว เปลี่ยนเป็นสีแทนเข้ม
    const contour = typeof q === 'function' && lib.CO.tan ? (x, y) => { const c = q(x, y); return (c === line(3) || c === line(4)) && [W, lib.CO.tan].includes(m(x, y)) ? RAMP[lib.CO.tan][3] : c; } : q;
    return { z, R, sdf, mat: m, ...o, ...('contour' in o ? { contour } : {}) }; }, two = f => (x, y) => f(x, y) ? W : F;
  const soft = (x, y) => y > SOCK ? RAMP[W][4] : line(3), creamLine = () => RAMP[W][4];
  const skin = (sdf, mat, o = {}) => part(0, 9, sdf, mat, { name: 'skin', contour: soft, ...o });
  // ขาอวบ เท้ากลมกว้างกว่าขานิดเดียว ถุงเท้าขาวตัดตรง · legS = รูปทรงไว้หลอมกับตัว (ขาใกล้) · farLeg = ขาไกล เป็นชิ้นแยกหลังตัว เข้มลงหนึ่งขั้น
  const legS = (x0, y0, x1, up = 0) => floor(S(1.2, C(x0, y0, x1, 40.4 - up, 2.9, 2.6), E(x1 + .5, 41.5 - up, 3.1, 2.5)));
  const farLeg = (x0, y0, x1, up = 0) => part(-1, 2.9, legS(x0, y0, x1, up), (x, y) => y > SOCK - up ? W : F, { dim: 1, ground: false, skipUp: true, shade: false, cast: false, contour: (x, y) => y > 39 - up ? soft(x, y + up) : false });
  const paw = (cx, z, rx = 3.3, cy = 41.8) => part(z, 2.2, floor(E(cx, cy, rx, 2.3)), W, { ground: false, cast: false, contour: creamLine });
  // หางม้วน (巻き尾): วงแน่นบนสะโพก ขอบนอกด้านบนเป็นขนอ่อน กลางวงเป็นรูเล็กสีเข้ม · m = 1 โคนอยู่ซ้าย, -1 กลับด้าน · ปัดเป็นพิกเซลเต็ม ลายในขดจึงไม่กะพริบ
  const maki = (cx, cy, z, m) => {
    const pol = (x, y) => { const X = (x - cx) * m, Y = y - cy; return [Math.hypot(X, Y * 1.05), Math.atan2(Y, X)]; };
    const ring = part(z, 4.6, (x, y) => pol(x, y)[0] - 5.5, (x, y) => { const [d, t] = pol(x, y); return t > -2.7 && t < .7 && d > 3.3 + (((t * 3.2) % 1 + 1) % 1 < .45 ? .9 : 0) ? 'dgPlume' : F; },
      { name: 'tail', at: [Math.round(cx), Math.round(cy)], ground: false, cast: false, shade: false, contour: (x, y) => { const t = pol(x, y)[1]; return t > 1.9 || t < -2.6 ? false : line(4); } });
    const dots = (a, L, c) => L.forEach(([u, v]) => a.push([Math.round(cx - .5 + u * m), Math.round(cy - .5 + v), c]));
    return { ring, root: (x, y) => C(x, y, cx - 2.2 * m, cy + 1.4, 4, 3.2), marks: a => { dots(a, [[-1, 0], [0, 0], [-1, 1]], HOLE()); dots(a, [[0, 1], [-1, 2], [0, 3], [1, 3], [2, 3], [3, 2], [3, 1]], FOLD()); dots(a, [[-2, -1], [-2, 0], [0, -1]], line(3)); } };
  };
  const flick = () => lib.IDLE === 'flick' ? 1 : 0;

  // ---------- หน้า (X = กลางหัว Y = แถวตา) ----------
  const eye = {
    open: (a, x, y, hi) => { for (let j = 0; j < 4; j++) a.push([x, y + j, DK], [x + 1, y + j, DK]); if (hi) a.push([x, y, '#ffffff']); },
    down: (a, x, y) => { for (let j = 1; j < 4; j++) a.push([x, y + j, DK], [x + 1, y + j, DK]); },
    shut: (a, x, y) => put(a, x - 1, y + 1, [[0, 0], [1, 1], [2, 1], [3, 0]], DK), line: (a, x, y) => put(a, x - 1, y + 2, [[0, 0], [1, 0], [2, 0], [3, 0]], DK),
    happy: (a, x, y) => { put(a, x - 1, y + 2, [[0, 1], [1, 0], [2, 0], [3, 1]], DK); put(a, x - 1, y + 2, [[1, 1], [2, 1]], RAMP[W][1]); }, sleepy: (a, x, y) => put(a, x - 1, y + 1, [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]], DK),
    half: (a, x, y) => put(a, x - 1, y, [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1], [1, 2], [2, 2]], DK),
    round: (a, x, y) => { put(a, x - 1, y, [[1, 0], [2, 0], [0, 1], [3, 1], [0, 2], [3, 2], [1, 3], [2, 3]], DK); put(a, x, y + 1, [[0, 0], [1, 0], [0, 1], [1, 1]], DK); } };
  const chevL = (a, x, y) => put(a, x, y, [[0, 0], [1, 1], [2, 2], [1, 3], [0, 4], [1, 0], [2, 1], [3, 2], [2, 3], [1, 4]], DK), chevR = (a, x, y) => put(a, x, y, [[3, 0], [2, 1], [1, 2], [2, 3], [3, 4], [2, 0], [1, 1], [0, 2], [1, 3], [2, 4]], DK);
  const nose = (a, x, y) => { put(a, x, y, [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]], DK); a.push([x + 1, y, '#7d675c']); };
  const mouth = {
    w: (a, x, y) => put(a, x, y, [[-1, 2], [0, 3], [1, 2], [2, 2], [3, 3], [4, 2]], MO), flat: (a, x, y) => put(a, x, y, [[0, 3], [1, 3], [2, 3], [3, 3]], MO), sad: (a, x, y) => put(a, x, y, [[0, 4], [1, 3], [2, 3], [3, 4]], MO),
    dot: (a, x, y) => put(a, x, y, [[1, 3], [2, 3]], MO), open: (a, x, y) => { put(a, x, y, [[-1, 2], [4, 2], [0, 3], [3, 3], [1, 4], [2, 4]], MO); put(a, x, y, [[1, 3], [2, 3]], '#ee8585'); },
    yawn: (a, x, y) => { put(a, x, y, [[0, 2], [1, 2], [2, 2], [3, 2], [-1, 3], [4, 3], [-1, 4], [4, 4], [0, 5], [1, 5], [2, 5], [3, 5]], DK); put(a, x, y, [[0, 3], [1, 3], [2, 3], [3, 3]], RD); put(a, x, y, [[0, 4], [1, 4], [2, 4], [3, 4]], TONGUE); }, none: () => {} };
  const brows = (a, X, Y, l = -6, r = 4) => put(a, 0, 0, [X + l, X + r].flatMap(x => [[x, Y - 5], [x + 1, Y - 5], [x, Y - 4], [x + 1, Y - 4]]), RAMP[W][1]);
  // หน้าดีใจใช้ตา > < และปากชุดเดียวกับแมว (เจ้าของสั่ง 2026-12-23)
  const joy = (a, X, Y) => { chevL(a, X - 8, Y - 1); chevR(a, X + 5, Y - 1); brows(a, X, Y, -7, 6); put(a, X - 1, Y + 2, [[0, 0], [1, 0], [2, 0], [1, 1]], DK); a.push([X - 1, Y + 2, '#7d675c']);
    put(a, X - 2, Y + 4, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [4, 1], [1, 2], [3, 2], [2, 3]], DK); put(a, X - 2, Y + 4, [[1, 1], [2, 1], [3, 1], [2, 2]], RD); };
  // q(x, y, w, h) = จุดวางของชิ้นขนาด w×h ที่มุมซ้ายบน (x, y) หลังเอียงหัว: หมุนเฉพาะตำแหน่ง รูปตา/จมูก/ปากจึงไม่แตก
  const face = (a, X, Y, o = {}, rot = null) => { const q = rot || ((x, y) => [x, y]), in1 = rot ? 1 : 0; // เอียงหัว: แก้มเข้าหากลางหน้า 1 px
    if (o.joy) return joy(a, X, Y), blush(a, X - 12, Y + 4), blush(a, X + 9, Y + 4);
    let e = o.eye || 'open'; if (lib.IDLE === 'blink' && (e === 'open' || e === 'down')) e = 'line'; const [ex, ey] = o.look || [0, 0], M = e === 'shut' || e === 'line' ? 0 : ex;
    if (e === 'chev') { chevL(a, X - 8, Y - 1); chevR(a, X + 5, Y - 1); } else for (const x of [X - 7, X + 5]) eye[e](a, ...q(x + M, Y - 1 + ey, 2, 4), o.hi);
    for (const x of [X - 6, X + 4]) put(a, ...q(x, Y - 5, 2, 2), [[0, 0], [1, 0], [0, 1], [1, 1]], RAMP[W][1]);
    const [nx, ny] = q(X - 2, Y + 2, 4, 3); nose(a, nx, ny); mouth[o.mouth || 'w'](a, nx, ny);
    const w = o.shy ? [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]] : [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
    put(a, ...q(X - 12 + in1, Y + 4, 3, 2), w, BLUSH); put(a, ...q(X + (o.shy ? 8 : 9) - in1, Y + 4, 3, 2), w, BLUSH);
    if (o.extra) o.extra(a, X, Y); };

  // หัวหน้าตรง: hx hy พิกเซลเต็ม (หูจึงเหมือนกันทุกท่า) · th = เอียง · earL/earR 0–1 = หูลู่ออกข้าง · คืนชิ้นหัวกับจุดสีของหน้าที่หมุนตามแล้ว
  function headF(hx, hyI, o = {}) {
    const hy = hyI - .4, th = o.th || 0, cs = Math.cos(th), sn = Math.sin(th), R = (x, y) => { const X = x - hx, Y = y - hy; return [hx + X * cs + Y * sn, hy - X * sn + Y * cs]; };
    const dr = s => Math.min(1.25, (o.ear || 0) + ((s > 0 ? o.earL : o.earR) || 0) + (lib.IDLE === (s > 0 ? 'twitchL' : 'twitchR') ? .4 : 0));
    const tri = (s, A, B) => A.map(([x, y], i) => [hx + s * (x + (B[i][0] - x) * dr(s)), hy + y + (B[i][1] - y) * dr(s)]);
    const O = [[-9, -5.4], [-7.5, -12], [-3, -8.2]], OD = [[-10.6, -3], [-13.6, -6.8], [-7.4, -6.8]], I = [[-7.4, -6.8], [-6.8, -10.2], [-4.7, -8]], ID = [[-10.2, -4.4], [-12.2, -7.6], [-8.4, -6.6]];
    const oL = tri(1, O, OD), oR = tri(-1, O, OD), iL = tri(1, I, ID), iR = tri(-1, I, ID), sk = S(3, E(hx, hy - .2, 11.4, 9), E(hx, hy + 3.4, 12.7, 6.3));
    const sdf = (x, y) => { const [u, v] = R(x, y); return smin(sk(u, v), Math.min(ear(u, v, ...oL, 1.8), ear(u, v, ...oR, 1.8)), 1); };
    const mat = (x, y) => { const [u, v] = R(x, y); if (sdTri(u, v, ...iL) < .3 || sdTri(u, v, ...iR) < .3) return 'dgInner';
      const d = Math.abs(u - hx); return sdEll(d, v, 0, hy + 5.6, 5.4, 4) < 0 || sdEll(d, v, 9.8, hy + 6, 5.6, 4.2) < 0 || v > hy + 3 ? W : F; };
    const a = [], q = (x, y, w, h) => { const X = x + w / 2 - hx, Y = y + h / 2 - hyI; return [Math.round(hx + X * cs - Y * sn - w / 2), Math.round(hyI + X * sn + Y * cs - h / 2)]; };
    face(a, hx, hyI + (o.fy || 0), o.face, th ? q : null);
    const f = o.face || {}, [lx, ly] = f.look || [0, 0], fy = o.fy || 0, dn = Math.max(0, 20.8 - hyI), eyes = (f.joy || f.eye === 'chev' ? [[-6, 1], [7, 1]] : [[-6 + lx * .5, .6 + ly], [6 + lx * .5, .6 + ly]]).map(([u, v]) => [u, v + fy - dn]); // dn = หัวอยู่สูงใกล้ขอบภาพ (ตกใจ เงยหน้า): ของบนหัวเลื่อนลงให้ไม่โดนตัดยอด
    return { wear: { T: (x, y) => { const [u, v] = R(x, y); return [u - hx, v - hy - .8 - dn]; }, sc: 1, eyes, bow: [7.2, -7.2, .5] }, hx, hy, part: part(o.z ?? 2, 8.5, o.cut ? floor(sdf, o.cut) : sdf, mat, { name: 'head', at: [hx, hyI], bridge: (x, y) => { const [u, v] = R(x, y); return Math.abs(u - hx) < 3.6 - Math.max(0, v - hy + 2) * .5; }, upright: !th && !(o.ear || o.earL || o.earR) }), a: th ? a.filter(([x, y]) => sdf(x + .5, y + .5) < -.9) : a }; // เอียงหัว: ตัดแก้มที่ล้นทับเส้นขอบหน้า
  }

  // ---------- เครื่องประดับ: ชิ้นเดียวกับแมว (accWear ใน js/pixelcat.js) ยึดกับจุดของชิบะ ----------
  // แต่ละท่าคืน wear = { H หัว, N คอ, B ตัว } ตามนิยามจุดยึดใน pixelcat.js · H.bow = [u, v, มุม, z, ขนาด] ในพิกัดหัว · โบว์อยู่หูซ้ายของหมาเสมอ: FLIP = กำลังวาดท่าหันซ้าย โบว์ย้ายไปหูใกล้
  let FLIP = false;
  // above(A, B) = ด้านบนของเส้น A→B (บวก = ตัดทิ้ง) · cloth = ทรงตัวจริงตัดด้วยแนวคอ/ชายเสื้อ เสื้อจึงเต็มตัวพอดีขอบ
  const above = ([ax, ay], [bx, by]) => { const L = Math.hypot(bx - ax, by - ay); return (x, y) => ((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L; };
  const cloth = (f, ...cut) => (x, y) => Math.max(f(x, y), ...cut.map(c => c(x, y)));
  const neckF = H => ({ a: [H.hx - 8.4, H.hy + 10], b: [H.hx + 8.4, H.hy + 10] });
  const dress = w => { const acc = lib.ACC, out = [], { H, N, B } = w, oma = lib.omaK(acc);
    if (lib.AH(acc, 'scarf')) { out.push({ z: 1.9, R: 2.4, ground: false, sdf: C(...N.a, ...N.b, 2.4), ramp: 'scarf', contour: RAMP.scarf[4] });
      if (!N.short) out.push({ z: 1.95, R: 2, ground: false, skipUp: true, sdf: C(N.b[0] - 3, N.b[1] + 1.2, N.b[0] - 1.4, N.b[1] + 5.4, 1.9, 1.5), ramp: 'scarf', contour: RAMP.scarf[4] }); }
    if (lib.AH(acc, 'bow')) { const bp = lib.bowPart(...H.bow); out.push({ ...bp, sdf: (x, y) => H.sc * bp.sdf(...H.T(x, y)) }); }
    if (oma) out.push(...lib.omaP(...N.a, ...N.b, oma));
    // ป้ายชื่อของหมาเป็นรูปกระดูก (ของแมวเป็นรูปปลา · เจ้าของเลือก 2026-12-23): ก้านกับปุ่มสี่ปุ่มปลายสองข้าง ห้อยใต้สายปลอกคอ
    if (lib.AH(acc, 'tag')) { const mx = Math.round((N.a[0] + N.b[0]) / 2) + .5, my = Math.round((N.a[1] + N.b[1]) / 2 + 2.4) + .5, ac = { ac: 1, ground: false, cast: false };
      out.push({ ...ac, z: 1.92, R: 1, sdf: C(...N.a, ...N.b, .9), ramp: 'acbrown', contour: RAMP.acbrown[4] },
        { ...ac, z: 1.97, R: 1.4, skipUp: true, sdf: (x, y) => Math.min(sdCap(x, y, mx - 2, my, mx + 2, my, 1.3, 1.3), ...[[-3, -1.3], [-3, 1.3], [3, -1.3], [3, 1.3]].map(([u, v]) => Math.hypot(x - mx - u, y - my - v) - 1.6)), ramp: 'acgold', contour: RAMP.acgold[4] }); }
    return out.concat(lib.accWear(String(acc).split(',').filter(k => k !== 'tag').join() || 'none', { H, N, B })); };
  const drapeC = (nA, nB, back, tailX, low) => [[nA[0] - .4, Math.max(nA[1] - 2, back - .9)], [tailX + 5, back - .7], [tailX + 1.4, low], [nB[0] - 7, low - .6], [nB[0] - 1, nB[1] + .8]]; // ผ้าคลุมด้านข้าง: จากคอพาดสันหลังลงมาถึงสะโพก

  // ---------- นั่งหันหน้า ----------
  // o: dy กระโดด · hx hy เลื่อนหัว · th เอียง · ear earL earR · wag หาง (px) · legs sit|scratch|book|bowl|cover · face · fx
  function sitDog(o = {}) {
    const by = o.dy || 0, legs = o.legs || 'sit', a = [], bS = floor(S(3, E(24, 35.6 + by, 11.6, 9.4), E(24, 30 + by, 8.4, 6)), 43.2 + by), chest = E(24, 33.6 + by, 7, 6.4), coat = two((x, y) => legs !== 'cover' && chest(x, y) < 0);
    const tl = maki(38.4 + Math.round((o.wag || 0) + flick()), 37.4 + by, -.5, -1); tl.marks(a);
    const H = headF(24 + (o.hx || 0), 22 + by + (o.hy || 0), { ...o, z: 2 });
    const fl = (cx, z, up = 0) => part(z, 6, S(1.1, E(cx, 39.4 + by - up, 2.9, 3.6), E(cx, 41.6 + by - up, 3.1, 2.4)), (x, y) => y > 38.6 + by - up ? W : coat(x, y), { ground: false, skipUp: true, shade: false, cast: false, contour: (x, y) => y > 38.6 + by - up ? RAMP[W][4] : false });
    const parts = [skin(bS, coat, { contour: () => line(3) }), H.part, tl.ring]; a.push(...H.a);
    if (legs === 'sit') parts.push(fl(20.8, 1.5), fl(27.2, 1.55));
    if (legs === 'scratch') { const [px, py] = o.paw; parts.push(fl(19.8, 1.5), fl(25.2, 1.55)); // ขาหลังขวาจอยกขึ้นเกาโคนหู: ต้นขาอยู่ที่สะโพก แข้งเรียวขึ้นไปหลังแก้ม
      parts.push(part(2.6, 3, S(1.4, C(32.6, 38.6, 38.6, 33.4, 4.4, 3), C(38.6, 33.4, px + .4, py + 2.6, 2.7, 2.2), E(px, py, 2.7, 2.9)), (x, y) => y < py + 2.6 ? W : F, { ground: false, cast: false, shade: false, contour: (x, y) => y > 38 ? false : y < py + 2.6 ? RAMP[W][4] : line(3) })); }
    if (legs === 'cover') for (const s of [-1, 1]) parts.push(paw(24 + s * 6, 1.5, 3.2, 41.8 + by), part(2.5 + s * .02, 2.8, S(1.4, C(24 + s * 5, 37 + by, 24 + s * 3.6, 31.4 + by, 2.8, 2.6), E(24 + s * 3.2, 28.8 + by + (o.lift || 0), 3.2, 3)), (x, y) => y < 33 + by ? W : F, { ground: false, cast: false, shade: false, contour: (x, y) => y > 32.6 + by ? false : RAMP[W][4] }));
    if (legs === 'book') { parts.push(part(2.6, 3, (x, y) => lib.sdBox(x, y, 24, 38, 9.4, 4.2), (x, y) => y > 40.4 ? 'dgPage' : 'dgBook', { ground: false, contour: RAMP.dgBook[4] }), part(2.7, 2, (x, y) => Math.min(sdEll(x, y, 15.4, 38, 2.9, 2.7), sdEll(x, y, 32.6, 38, 2.9, 2.7)), W, { ground: false, contour: creamLine })); }
    if (legs === 'bowl') { const cup = (x, y) => Math.max(sdEll(x, y, 24, 38.6, 10, 6.6), 38.4 - y, y - 43.9), rim = E(24, 38.4, 10, 2.2); // ชามขอบรี ก้นสอบ อาหารพูนกลางชาม
      parts.push(part(2.6, 5, cup, 'dgBowl', { ground: false, contour: RAMP.dgBowl[4] }), part(2.62, 3, rim, 'dgBowl', { ground: false, shade: false, contour: RAMP.dgBowl[3] }), part(2.64, 3, E(24, 37.8, 7.6, 1.9), 'dgFood', { ground: false, contour: false })); }
    if (o.fx) o.fx(a, by);
    const N = neckF(H), up = Math.max(0, -by); return { wear: { H: H.wear, N, B: { S: bS, top: 30.6 + by, bot: 39.4 + by, cx: 24, view: 'front', a: [15.6, 32 + by], b: [32.4, 32 + by], pack: [24, 31.6 + by, 28, 9] } }, parts, decals: a, shadow: [25, 44.4, 16 - up, 2.4 - up * .15], ground: up ? 0 : 44 };
  }

  // ---------- มุมข้าง (วาดหันขวา · ท่า …L เอนจินกลับด้านให้ ลายชิบะสมมาตร) ----------
  const WD = .625, WL = 4.8, step8 = p0 => { const p = ((p0 % 1) + 1) % 1; if (p < WD) return [WL / 2 - WL * p / WD, 0]; const t = (p - WD + .0625) / (1 - WD); return [-WL / 2 + WL * t, 2 * Math.sin(Math.PI * t)]; };
  // หัวมุมข้าง: hx hyI = ตำแหน่งท่ายืน 32.6, 22 · e = ตา · eb = หูเอนไปหลัง 0–1
  function headS(hx, hyI, o = {}) {
    const hy = hyI - .6, X = Math.round(hx + 3.4), Y = hyI - 1, eb = Math.min(1, (o.eb || 0) + (lib.IDLE === 'twitchL' ? .4 : 0)), ef = Math.min(1, (o.eb || 0) + (lib.IDLE === 'twitchR' ? .4 : 0)), a = [];
    const ne = [[hx - 6, hy - 5], [hx - 3.4 - eb * 4, hy - 11.9 + eb * 2.4], [hx + .8 - eb, hy - 8]], ni = [[hx - 4.4 - eb * .6, hy - 7], [hx - 3.1 - eb * 3.4, hy - 10.4 + eb * 1.8], [hx - .9 - eb, hy - 8]], fe = [[hx + 1.2, hy - 7], [hx + 4.6 - ef * 3, hy - 11.5 + ef * 1.6], [hx + 6.4 - ef, hy - 5.6]];
    const sk = S(2.4, E(hx + .4, hy - .4, 8.9, 8.6), E(hx + .6, hy + 3, 8.8, 5.8)), hd = part(2, 8.5, (x, y) => smin(smin(sk(x, y), sdEll(x, y, hx + 8.7, hy + 3.6, 3.7, 3.1), 1.6), ear(x, y, ...ne, 1.7), 1),
      (x, y) => sdTri(x, y, ...ni) < .3 ? 'dgInner' : sdEll(x, y, hx + 9.2, hy + 4.2, 5.6, 4.1) < 0 || sdEll(x, y, hx + 1, hy + 7.6, 7, 4.4) < 0 ? W : F, { name: 'headSide', at: [Math.round(hx), hyI], contour: (x, y) => y < hy + 2 ? line(3) : x < hx - 1 ? false : RAMP[W][4] });
    const e = o.e || (lib.IDLE === 'blink' ? 'line' : 'open'); if (e === 'open') eye.open(a, X, Y, true); else if (e === 'happy') eye.happy(a, X, Y); else if (e === 'line') put(a, X - 1, Y + 2, [[0, 0], [1, 0], [2, 0]], DK); else eye.shut(a, X, Y);
    put(a, X, Y - 4, [[0, 0], [1, 0], [0, 1], [1, 1]], RAMP[W][1]); put(a, Math.floor(hx + 12.45) - 2, Y + 3, [[0, 0], [1, 0], [0, 1], [1, 1]], DK);
    blush(a, X - 4, Y + 4);
    return { parts: [hd, part(1.8, 2.5, (x, y) => ear(x, y, ...fe, 1.6), F, { name: 'earFar', at: [Math.round(hx), hyI], dim: 1, ground: false })], a, hx, hy, wear: { T: (x, y) => [(x - hx - .4) / .88, (y - hy - .6) / .88], sc: .88, side: 1, eyes: [[(X + .6 - hx) / .88, 1.2]], bow: FLIP ? [-5.6 - eb, -6.6, -.5] : [5.8, -9.6, .5, 2.05, .85] }, neck: (x0, y0) => C(x0, y0, hx - 2, hy + 3, 6.2, 5.4) };
  }
  // o: G = [หน้าใกล้ หน้าไกล หลังใกล้ หลังไกล] แต่ละขา [เลื่อน, ยก] · tw หาง · by ลอยจากพื้น · e ตัวยืด/หด · head {dx, dy, ...} · chest = อกต่ำลง
  function sideDog(o = {}) {
    const G = o.G || [[0, 0], [0, 0], [0, 0], [0, 0]], by = o.by || 0, e = o.e || 0, ch = o.chest || 0, fx = o.G ? 1 : 0, h = o.head || {}, a = [];
    const rx = 20.4 - e * .8, cx = 29.4 + e * .8, bS = floor(S(3, E(rx, 33 + by, 10.8 + e * .4, 6.8 - e * .2), E(cx, 32 + by + ch, 7, 7.2 - ch * .3)), 41 + (by < 0 ? by : 0));
    const H = headS(32.6 + e * .9 + (h.dx || 0), 22 + Math.round(by + (h.dy || 0)), h), hp = -e * 1.2, fp = e * 1.2, tl = maki(12.8 + Math.round((o.tw || 0) + flick() + hp * .6), 22.8 + Math.round(by), 1.7, 1); tl.marks(a); a.push(...H.a);
    const N = [30.8 + fp, 15.4 + hp], all = S(2.4, S(2.2, bS, legS(N[0], 36 + by + ch * .6, N[0] + G[0][0], G[0][1]), legS(N[1], 35.4 + by, N[1] + G[2][0], G[2][1])), tl.root(12 + hp * .6, 31 + by), H.neck(cx - 1.4, 31 + by + ch));
    const sock = (x, y) => { const i = x > 23 ? 0 : 2, x0 = N[i / 2] + .4 + G[i][0]; return y > SOCK - G[i][1] && Math.abs(x - x0) < 4; }, chest = E(35.4 + fp, 31.4 + by + ch, 3.6, 5), belly = E(23, 40.6 + by, 5, 2);
    if (o.fx) o.fx(a);
    const sn = Math.max(0, Math.min(1, (h.dy || 0) / 9)), mix = (p, q) => p.map((v, i) => v + (q[i] - v) * sn), nA = mix([H.hx - 8.2, H.hy + 6.8], [H.hx - 10, H.hy - 5]), nB = mix([H.hx + 2.4, H.hy + 10.4], [H.hx - 8.6, H.hy + 6]), bk = rx - 10.8, bt = 26.4 + by;
    const wear = { H: H.wear, N: { a: nA, b: nB }, B: { S: cloth(all, above(mix([H.hx - 9, H.hy + 2], [H.hx - 9, H.hy - 9]), mix([H.hx + 2.6, H.hy + 10.2], [H.hx + 4, H.hy + 6])), above([bk + .8, 38], [bk + 3.4, 24])), top: 0, bot: 38.4 + by, cx: cx + 5, view: 'side', pack: [rx + 1.4, bt + 1.6, 11, 8], cape: drapeC(nA, nB, bt, bk, 37.6 + by) } };
    return { wear, parts: [skin(all, two((x, y) => sock(x, y) || belly(x, y) < 0 || chest(x, y) < 0)), ...H.parts, farLeg(25.6 + fp, 36 + by + ch * .6, 25.6 + fp + G[1][0], G[1][1]), farLeg(10.4 + fx + hp, 36 + by, 10.4 + fx + hp + G[3][0], G[3][1]), tl.ring],
      decals: a, shadow: [22.5, 44.4, 16 + by, 2.4 + by * .15], ground: by < -1 ? 0 : 44 };
  }
  // วิ่ง 6 เฟรม: หดรวบขา → เท้าหลังลง → ถีบ → ยืดตัวลอย → เท้าหน้าลง → ถีบหน้า (จังหวะเดียวกับแมว ระยะก้าวจึงตรงกับเอนจิน)
  const RUN = [{ e: -1.6, by: -2, L: [[-3, 3], [-2.2, 3.4], [3.4, 2.4], [2.6, 2.6]] }, { e: -1.2, by: -1, L: [[-1.4, 3], [-.6, 3.2], [2.6, 0], [1.6, .8]] }, { e: .4, by: -1, L: [[2.6, 2.6], [1.6, 2.8], [-1.6, 0], [-.8, 0]] },
    { e: 2, by: -3, L: [[4, 3.4], [3.2, 3.6], [-3.4, 2.6], [-2.6, 2.8]] }, { e: 1.2, by: -1, L: [[2.6, 0], [3.4, .8], [-3, 2.2], [-2.2, 2.6]] }, { e: -.4, by: -1, L: [[-1.6, 0], [-.6, 0], [0, 2.8], [.8, 3]] }];

  // ---------- โค้งชวนเล่น / ยืดตัว ----------
  // ก้นสูง ท้องลาดลง เว้นช่องใต้ท้อง อกแตะพื้น ปลายแขนวางราบ · side = หัวมุมข้าง (ท่ายืดตัว)
  function bowDog(o = {}) {
    const a = [], hindS = x => floor(S(1.4, C(x, 35.4, x, 40.4, 3.3, 2.5), E(x + .7, 41.5, 3.1, 2.5))), armS = floor(S(1.4, C(28.6, 39.4, 34, 41, 3.4, 2.8), E(36.6, 41.5, 3.5, 2.7)));
    const bS = floor(S(4, E(13.2, 30, 8.2, 7.4), E(21, 31.6, 6.6, 5.4), E(29.4, 36.6, 6.8, 6)), 42.6), tl = maki(12.8 + Math.round(o.wag || 0), 19.6, 1.5, 1), side = o.side && headS(32, 28 + (o.hy || 0), o.side), all = S(2.4, S(2.2, bS, hindS(10.6), armS), tl.root(12, 27), ...(side ? [side.neck(26, 34.6)] : []));
    const heads = o.side ? side : (() => { const H = headF(31, 25 + (o.hy || 0), { ...o, z: 2, fy: -1 }); return { ...H, parts: [H.part] }; })();
    a.push(...heads.a); tl.marks(a); if (o.fx) o.fx(a);
    const white = (x, y) => x < 23 ? y > SOCK : x > 34.4 && y > 37.6, cream = (x, y) => x < 23 ? y > SOCK : x > 34.4;
    const N = o.side ? { a: [heads.hx - 10.4, heads.hy - .6], b: [heads.hx - 5.4, heads.hy + 8.4] } : { a: [heads.hx - 9.4, heads.hy + 7.4], b: [heads.hx + 6, heads.hy + 10.6] };
    const wear = { H: heads.wear, N, B: { S: cloth(all, x => x - 33.4, above([8, 39], [13, 21])), top: 0, bot: 38.6, cx: 31, view: 'side', pack: [18.6, 25.6, 10, 7], cape: [[N.a[0] - .4, N.a[1] - 2], [13, 22.4], [8.6, 36], [24, 37], [N.b[0] - 2, N.b[1]]] } };
    return { wear, parts: [skin(all, two(white), { contour: (x, y) => cream(x, y) ? RAMP[W][4] : line(3) }), part(-1, 2.9, hindS(15.6), (x, y) => y > SOCK ? W : F, { dim: 1, ground: false, contour: false }),
      part(-1, 2.6, floor(S(1.2, C(34, 40, 40.6, 41, 2.4, 2.3), E(41.6, 41, 3.3, 3))), W, { ground: false, dim: 1, cast: false }), ...heads.parts, tl.ring], decals: a, shadow: [25, 44.4, 19, 2.4], ground: 44 };
  }

  // ---------- นอน: คางวางบนอุ้งเท้า · br = หายใจ · up = ยกหัว (อาบแดด) ----------
  function lieDog(o = {}) {
    const a = [], br = o.br || 0, bS = floor(S(3, E(28, 35.4 - br * .5, 14.4, 8.2 + br * .5), E(34, 37, 10, 6.4)), 42.8), tl = maki(36.2 + flick(), 27.6, 1.5, -1), all = S(2.4, ...(o.up ? [floor(E(16.6, 36.6, 8.2, 6.4), 42.8)] : []), bS, tl.root(39, 35));
    const H = headF(16, 32 - (o.up || 0), { ...o, z: 2, cut: 42.8 }); a.push(...H.a); tl.marks(a); if (o.fx) o.fx(a);
    const wear = { H: H.wear, N: { a: [H.hx + 11.4, H.hy - 2], b: [H.hx + 15.4, H.hy + 6.6], short: 1 }, B: { S: cloth(all, x => x - 41.6), top: 0, bot: 40.2, cx: 34, view: 'lie', pack: [31, 28.4, 9, 7], cape: [[26, 27.6], [38, 27.4], [42.4, 35.6], [27, 36.4]] } };
    return { wear, parts: [skin(all, two((x, y) => sdEll(x, y, 28, 43, 13, 3) < 0)), paw(37.4, 1.6, 4), H.part, paw(12.4, 2.3), paw(18.8, 2.31), tl.ring], decals: a, shadow: [25, 44.4, 20, 2.8], ground: 43 };
  }

  // ---------- ขอมือ: นั่งหันข้าง หน้ามองผู้ชม ขาหน้าข้างใกล้ยกจากไหล่ งอศอก ยื่นอุ้งเท้าให้ · u = อุ้งเท้าขยับขึ้นลง ----------
  function pawDog({ u, wag }) {
    const a = [], px = 41.4, py = 32.6 + u, H = headF(27, 20, { z: 2, face: { hi: true, mouth: 'open' } }), tl = maki(11 + wag, 36.4, 1.5, 1); tl.marks(a); a.push(...H.a); sparkle(a, 43, 18 + u);
    const body = S(3, E(19.6, 36.8, 7.6, 7.6), E(26.6, 31, 6.6, 7.4)), foot = E(22.8, 41.7, 3.5, 2.4), stand = S(1.2, C(30, 32, 30, 40.4, 3, 2.6), E(30.2, 41.5, 3, 2.5));
    const give = S(1, C(30.6, 32, 35.6, 34.6, 3, 2.4), C(35.6, 34.6, px - 1, py + .4, 2.4, 2.1), E(px, py, 3.4, 3.1)), chest = E(32, 30, 3.4, 5);
    const white = (x, y) => Math.hypot(x - px, y - py) < 3.7 || (y > SOCK && x > 27) || foot(x, y) < 0 || chest(x, y) < 0;
    [[0, 0], [1, 0], [2, 0], [3, 1], [4, 2], [4, 3]].forEach(([u, v]) => a.push([18 + u, 35 + v, line(3), 'fur'])); put(a, Math.round(px), Math.round(py), [[-1, 1], [-1, 2], [1, 1], [1, 2]], RAMP[W][4]);
    const wear = { H: H.wear, N: neckF(H), B: { S: cloth(S(1, body, stand, give), x => x - 35, x => 14 - x), top: 0, bot: 39, cx: 31, view: 'side', pack: [20, 31.4, 10, 8], cape: [[19, 28.6], [31, 30.6], [27, 40.6], [14.6, 40.6], [13.6, 34]] } };
    return { wear, parts: [skin(floor(S(1, S(1.4, body, tl.root(14, 38.6)), stand, give, foot)), two(white)), tl.ring, H.part], decals: a, shadow: [23, 44.4, 16, 2.4], ground: 44 };
  }

  // ---------- ถูกอุ้มใต้อก (หันหน้า · เจ้าของเลือกแบบ ก 2026-12-23) ----------
  // th = มุมแกว่งรอบจุดจับ (27, 20) · fold 1 = เพิ่งยก เท้ายังแตะพื้น ตัวยังไม่ยืด (สั้นลง 8 px) · fall = ตกเร็ว ขากางหาพื้น · mood = หน้าตามร่าง 1–3 · kick = พายขาสลับข้าง
  const HOLDF = [{ ear: 0, face: { hi: true, mouth: 'w' } }, { ear: .45, face: { look: [1, 0], mouth: 'dot' } }, { ear: .15, face: { hi: true, mouth: 'w' } }, { ear: 0, face: { eye: 'happy', mouth: 'open' } }];
  function holdDog({ fall, th, fold, mood, kick }) {
    const a = [], c = Math.cos(th), n = -Math.sin(th), at = (x, y) => [27 + (x - 27) * c - (y - 20) * n, 20 + (x - 27) * n + (y - 20) * c], on = f => (x, y) => f(27 + (x - 27) * c + (y - 20) * n, 20 - (x - 27) * n + (y - 20) * c);
    const by = -8 * fold, hipY = 37 + by, M = HOLDF[mood] || HOLDF[0], H = headF(27, 17, { z: 2, ear: M.ear, face: M.face }), torso = S(3, E(27, 29.4 + by * .3, 8.2, 6), E(27, hipY, 9.4, 6.6 + fold));
    const arm = s => { const up = kick === (s > 0 ? 1 : 2) ? 1.6 : 0, k = fall ? 1.6 : 0; return S(1.2, C(27 + s * 6, 28.6 + by * .3, 27 + s * 10.6, 31.4 + by * .4 - up - k, 2.9, 2.6), E(27 + s * 12, 32.6 + by * .4 - up - k, 2.9, 2.7)); };
    // ขาหลังห้อยตรงลงตามแรงโน้มถ่วง: โคนขาหมุนไปกับตัว ปลายขาอยู่ใต้โคน
    const leg = s => { const [x, y] = at(27 + s * 5.2, 40 + by), lift = kick === (s > 0 ? 2 : 1) ? 2 : 0, fy = Math.min(44.2 + by, y + 4.2) - lift, fx = x + s * (.4 + fall * 1.8); return S(1.2, C(x, y - 1, fx, fy - 1.6, 3.2, 2.7), E(fx + s * .2, fy, 3.2, 2.6)); }, flat = (f, y0) => (x, y) => Math.max(f(x, y), y - y0);
    const legs = [leg(-1), leg(1)].map(f => flat(f, 46.2)), arms = [arm(-1), arm(1)], belly = E(27, 33.6 + by * .7, 5.4, 7.6 + by * .35), toe = f => (x, y) => f(x, y) < 0;
    const [tx, ty] = at(36.4, 39.6 + by), tl = maki(Math.min(40, Math.round(tx)), Math.min(40.4 + by * .4, ty), -.5, -1);
    const inPaw = (x, y) => arms.some(f => f(x, y) < 0 && Math.abs(x - 27) > 10.4), sock = (x, y) => legs.some(f => f(x, y) < 0) && y > 41.4 + by - (kick ? 1 : 0);
    const body = S(1.2, on(torso), ...arms.map(on), ...legs), dots = [], pw = on(inPaw), bl = on(toe(belly));
    tl.marks(dots); a.push(...dots.filter(([x, y]) => body(x + .5, y + .5) > 0), ...H.a);
    const front = { a: [18.8, 27.4], b: [35.2, 27.4] };
    return { wear: { H: H.wear, N: front, B: { S: on(torso), top: 25.6, bot: 39 + by, cx: 27, view: 'front', ...front, pack: [27, 30, 27, 11 + by * .4] } },
      parts: [skin(body, two((x, y) => pw(x, y) || sock(x, y) || bl(x, y)), { contour: () => line(3) }), H.part, tl.ring], decals: a, shadow: null, ground: 0 };
  }

  const wag8 = [0, 1, 1, 0, 0, -1, -1, 0], wag4 = [1, 0, -1, 0];
  const arcs = (a, o) => { put(a, 5, 12 + o, [[1, 0], [0, 1], [0, 2], [1, 3]], FX); put(a, 41, 13 - o, [[0, 0], [1, 1], [1, 2], [0, 3]], FX); };
  const quest = (a, x, y) => put(a, x, y, [[1, 0], [2, 0], [0, 1], [3, 1], [3, 2], [2, 3], [2, 5]], GOLD);
  const poses = {
    sit: f => sitDog({ wag: wag8[f] }),
    think: f => sitDog({ th: .1, earR: .12, face: { look: [1, -1], hi: true, mouth: 'dot' }, fx: a => { for (let i = 0; i < [1, 2, 3, 3][f]; i++) put(a, [39, 42, 44][i], [12, 8, 4][i], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], i === 2 && f === 3 ? GOLD : FX); } }),
    read: f => sitDog({ legs: 'book', face: { eye: f === 3 ? 'line' : 'down', look: [[0, 1, 1, 0][f], 0], mouth: 'dot' }, fx: a => { put(a, 20, 36, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], '#e9f6f4'); put(a, 20, 38, [[0, 0], [1, 0], [2, 0]], '#e9f6f4'); } }),
    // ดีใจ: โค้งชวนเล่น หัวเด้ง หางกระดิก
    happy: f => bowDog({ wag: [0, 1, 0, -1][f], hy: [0, -1, 0, -1][f], face: { joy: true }, fx: a => { put(a, 0, 0, f % 2 ? [[2, 11], [1, 14], [1, 17], [18, 7], [19, 9]] : [[4, 12], [3, 14], [3, 16], [17, 8], [18, 10]], FX); sparkle(a, 44, f % 2 ? 7 : 9); } }),
    sad: f => sitDog({ hy: f === 2 ? 2 : 1, ear: 1.25, face: { eye: 'down', mouth: 'sad', extra: (a, X, Y) => { const t = f % 4; a.push([X - 7, Y + 4 + t, TEAR]); if (t) a.push([X - 7, Y + 3 + t, TEAR]); if (f % 2) a.push([X + 6, Y + 4, TEAR]); } } }),
    curl: f => lieDog({ br: [0, .5, .9, .5][f], face: { eye: 'shut' }, fx: a => { zz(a, 30 + (f > 1 ? 1 : 0), 14 - (f > 1 ? 1 : 0), false); if (f !== 1) zz(a, 36, 7, true); } }),
    bask: f => lieDog({ br: [0, .5, .9, .5][f], up: 3, face: { eye: 'line' } }),
    doze: f => sitDog({ hy: [0, 0, 1, 1, 2, 2, -1, 0][f], ear: [0, .05, .1, .15, .2, .2, 0, 0][f], face: { eye: ['sleepy', 'sleepy', 'sleepy', 'shut', 'shut', 'shut', 'open', 'sleepy'][f] }, fx: a => { if (f > 2 && f < 6) zz(a, 39, 9 - f + 3, f === 5); } }),
    // กินจากชาม: ก้มลงชาม เคี้ยว เงยหน้านิดเดียว
    eat: f => sitDog({ legs: 'bowl', hy: [4, 3, 4, 3][f], wag: wag4[f], face: { eye: 'happy', mouth: f % 2 ? 'flat' : 'w', shy: f % 2 === 1 }, fx: a => { if (f === 1 || f === 2) heart(a, 39 + (f === 2 ? 1 : 0), 13 - f); } }),
    // เขิน: อุ้งเท้าปิดจมูก
    shy: f => sitDog({ legs: 'cover', hy: 1, ear: .6, lift: f % 2 ? -.4 : 0, face: { eye: 'down', look: [1, 0], mouth: 'none', shy: true } }),
    // สงสัย: เอียงหัว (ท่าประจำของหมาเวลาฟัง)
    curious: f => sitDog({ th: [.2, .26, .26, .2][f], earL: 0, earR: .1, face: { hi: true, mouth: 'dot' }, fx: a => quest(a, 40, f === 1 || f === 2 ? 2 : 3) }),
    birdwatch: f => sitDog({ hy: -2, wag: wag4[f], ear: 0, face: { look: [1, -1], hi: true, mouth: f % 2 ? 'open' : 'w' } }),
    // เกาหูด้วยขาหลัง
    groom: f => { const n = f % 2, rest = f > 5; return sitDog({ legs: rest ? 'sit' : 'scratch', paw: n ? [36.6, 21.6] : [37.2, 23.8], th: rest ? 0 : .16 + n * .03, hy: rest ? 0 : 1, earR: rest ? 0 : .6 + n * .3, face: { eye: rest ? 'happy' : 'shut' }, fx: a => { if (!rest) put(a, 42, n ? 17 : 19, [[0, 0], [1, -1], [1, 3], [2, 4]], FX); } }); },
    // สะบัดตัวไล่ฝุ่นหลังเกา: หัวเอียงสลับ หูปลิว
    groomLeg: f => { const s = f > 5 ? 0 : f % 2 ? 1 : -1; return sitDog({ th: s * .2, hx: s, earL: s > 0 ? 1.1 : s ? .5 : 0, earR: s < 0 ? 1.1 : s ? .5 : 0, wag: s, face: { eye: s ? 'shut' : 'open', mouth: s ? 'flat' : 'w' }, fx: a => { if (s) put(a, 0, 0, s > 0 ? [[5, 15], [3, 18], [5, 21], [43, 11], [45, 14], [44, 18]] : [[4, 11], [2, 14], [3, 18], [42, 15], [44, 18], [42, 21]], FX); } }); },
    // ขอมือ (お手): ใช้ตอนขออาหาร
    paw: f => pawDog({ u: [0, -1, -1, 0][f], wag: wag4[f] }),
    // ถูกลูบ: หูแนบข้างแบบสบายใจ ตา ⌒ หางกระดิกเร็ว
    pet: f => sitDog({ hy: f === 1 || f === 2 ? -1 : 0, th: [.04, .1, .1, .04][f], ear: .8, wag: wag4[f], face: { eye: 'happy', mouth: 'open' }, fx: a => arcs(a, f % 2) }),
    // รำคาญ: เบือนหน้า ตาครึ่งปิด หางนิ่ง (ไม่ขู่ ไม่แยกเขี้ยว)
    annoyed: f => sitDog({ hx: f > 1 ? -1 : 0, ear: .5, face: { eye: 'half', look: [-1, 0], mouth: 'flat' } }),
    lash: f => sitDog({ hx: [-1, 0, 1, 0][f], ear: 1, face: { eye: 'half', mouth: 'sad' }, fx: a => { if (f % 2) put(a, 0, 0, [[4, 16], [3, 18], [43, 16], [44, 18]], FX); } }),
    slowBlink: f => sitDog({ wag: [0, 0, 1, 1, 0, 0][f], face: { eye: ['sleepy', 'open', 'sleepy', 'shut', 'sleepy', 'open'][f] } }),
    yawn: f => sitDog({ hy: [0, -1, -1, 0][f], ear: [.1, .8, .7, .1][f], face: { eye: f === 1 || f === 2 ? 'shut' : 'sleepy', mouth: ['w', 'yawn', 'yawn', 'w'][f] } }),
    startle: f => sitDog({ dy: [-3, 0, 0, 0][f], hy: [0, 1, 1, 0][f], ear: [.9, 1, .9, .3][f], face: { eye: f < 3 ? 'round' : 'open', mouth: 'dot' }, fx: (a, by) => { if (f < 2) { put(a, 39, 3, [[0, 0], [0, 1], [0, 2], [0, 4], [1, 0], [1, 1], [1, 2], [1, 4]], GOLD); if (!f) put(a, 0, by, [[5, 14], [6, 15], [3, 19], [4, 19], [43, 14], [42, 15], [44, 19], [45, 19]], FX); } } }),
    // ไว้ใจ: นอนหงายท้อง (へそ天) หน้าตรงมองผู้ชมคางแตะพื้น ท้องขาวอยู่บน ขาหน้ากับขาหลังพับชี้ฟ้าเป็นสองคู่ หางขดแตะพื้น
    belly: f => { const k = f % 2, a = [], br = [0, .3, .6, .3][f], tl = maki(41, 38, 1.5, -1), H = headF(16, 33, { ear: .1, z: 2, cut: 43.4, face: { eye: 'chev', mouth: 'open' } }); tl.marks(a); a.push(...H.a); heart(a, 30 + k, 12 - f);
      const leg = (x0, y0, x, y) => S(1.2, C(x0, y0, x, y + 2, 3.2, 2), E(x, y, 2.4, 2.4)), front = [31, 25 - k], hind = [39.8, 26 + k], tip = (x, y) => y < (x < 35 ? front : hind)[1] + 2.4;
      const body = floor(S(2.4, E(29.6, 36.8 - br * .5, 11.6, 6.8 + br * .5), leg(29.4, 35, ...front), leg(37, 36, ...hind)), 43.4), far = (x0, y0, x, y) => part(-1, 2.4, leg(x0, y0, x, y), (X, Y) => Y < y + 2.4 ? W : F, { dim: 1, ground: false, cast: false, shade: false });
      const wear = { H: H.wear, N: { a: [29.4, 32.4], b: [33, 40.2], short: 1 }, B: { S: cloth(body, (x, y) => 31.6 - y), top: 0, bot: 42.6, cx: 34, view: 'lie', pack: [35, 36.6, 8, 7], cape: [[29.4, 32], [37, 31.6], [40, 39], [30, 40.6]] } };
      return { wear, parts: [skin(body, two((x, y) => tip(x, y) || sdEll(x, y, 31.4, 32.4, 7.6, 3.8) < 0)), tl.ring, far(31.4, 35, 33.2, 26.4 + k), far(39, 36, 42.4, 27.6 - k), H.part], decals: a, shadow: [25, 44, 20, 2.2], ground: 43 }; },
    hang: (f, th = 0, fold = 0, mood = 0, kick = 0) => holdDog({ fall: f, th, fold, mood, kick }),
    // ลงพื้นหลังตก: หัวกับหูย่อตามแรง แล้วเงยกลับ
    land: f => sitDog({ hy: [3, 1][f], ear: [.7, .3][f], face: { eye: f ? 'open' : 'line', mouth: 'dot' } }),
    // ---------- มุมข้าง ----------
    standR: f => sideDog({ tw: wag8[f] }),
    walkR: f => sideDog({ G: [-.25, -.75, 0, -.5].map(d => step8(f / 8 + d)), tw: [0, .5, .9, .5, 0, -.5, -.9, -.5][f] }),
    walkUpR: f => sideDog({ G: [-.25, -.75, 0, -.5].map(d => step8(f / 8 + d)), tw: [1, 0, -1, 0, 1, 0, -1, 0][f], head: { dy: -1 } }), // เดินมาทัก: หัวเชิด หางกระดิกเร็ว
    runR: f => { const R = RUN[f]; return sideDog({ G: R.L, by: R.by, e: R.e, head: { eb: .5 }, fx: a => { if (f === 2 || f === 3) put(a, 0, 36, [[0, 0], [1, 0], [2, 0], [1, 3], [2, 3], [3, 3]], FX); if (f === 1) put(a, 5, 42, [[0, 0], [1, -1], [2, 0]], lib.DUST()); } }); },
    sniffR: f => sideDog({ chest: 2, tw: wag4[f], head: { dx: 1, dy: 9 + (f % 2) }, fx: a => put(a, 45, 38, f % 2 ? [[0, 0], [1, 2]] : [[1, 0], [0, 2]], FX) }),
    // ยืดตัว: ค่อยๆ ก้มอก เหยียดขาหน้า ก้นสูง หลับตา
    stretchR: f => f === 0 || f === 5 ? sideDog({}) : f === 1 || f === 4 ? sideDog({ chest: 3, G: [[3, 0], [4, 0], [0, 0], [0, 0]], head: { dx: 1, dy: 4, eb: .4 } }) : bowDog({ side: { e: 'shut', eb: .8 } }),
    // ยืดขาหลังทีละข้าง
    hindR: f => { const [h, l] = [[.4, 0], [.8, 0], [1, 0], [1, 0], [.3, 0], [.6, 1], [1, 1], [.4, 1]][f], G = [[0, 0], [0, 0], [0, 0], [0, 0]]; G[2 + l] = [-6 * h, 1.6 * h]; return sideDog({ G, e: .3, head: { dy: 1, eb: h * .5, e: h > .9 ? 'shut' : null } }); },
    // หันสามส่วนสี่: ตัวมุมข้าง หัวหันมาทางผู้ชม
    turnR: f => { const p = sideDog({ tw: wag8[f] }), H = headF(29, 23, { z: 2, face: { hi: true, look: [1, 0] } }), tl = p.parts.length - 1, tailDots = p.decals.slice(0, 13); return { ...p, wear: { H: H.wear, N: { a: [21, 31.8], b: [36.6, 33.4] }, B: { ...p.wear.B, cx: 33, pack: [16.4, 28, 10, 8] } }, parts: [p.parts[0], H.part, ...p.parts.slice(3, tl), p.parts[tl]], decals: [...tailDots, ...H.a] }; } };

  // ใส่เครื่องประดับทุกท่า · ท่า …L กลับด้านจาก …R ที่นี่ (ไม่ให้เอนจินทำ) เพื่อให้โบว์อยู่หูข้างเดิม
  for (const k of Object.keys(poses)) { const base = poses[k]; poses[k] = (...v) => { const p = base(...v); if (lib.ACC === 'none') return p; const on = dress(p.wear); return { ...p, parts: [...p.parts, ...on], decals: p.decals.filter(d => d[3] !== 'fur' || !on.some(q => q.wb && q.sdf(d[0] + .5, d[1] + .5) < 0)) }; }; } // เส้นบนขน (fur) ไม่ทับเสื้อ
  for (const k of Object.keys(poses).filter(k => /R$/.test(k))) poses[k.replace(/R$/, 'L')] = f => { FLIP = true; try { return lib.flipPose(poses[k](f)); } finally { FLIP = false; } };

  const slow = [500, 500, 500, 500, 500, 500, 500, 500];
  const dur = { sit: slow, standR: slow, turnR: slow, think: [500, 500, 500, 700], read: [420, 420, 420, 300], happy: [130, 110, 130, 110], sad: [450, 450, 550, 450], curl: [650, 650, 650, 650], bask: [900, 900, 900, 900], doze: [620, 480, 420, 420, 460, 640, 260, 520], eat: [300, 260, 300, 260],
    shy: [400, 400], curious: [400, 600, 600, 400], birdwatch: [240, 240, 240, 240], groom: [130, 130, 130, 130, 130, 130, 420, 420], groomLeg: [110, 110, 110, 110, 110, 110, 400, 400], paw: [260, 220, 420, 220], pet: [160, 160, 160, 160], annoyed: [420, 420, 420, 420], lash: [160, 160, 160, 160],
    slowBlink: [320, 260, 340, 1100, 380, 500], yawn: [280, 760, 400, 460], startle: [180, 260, 900, 600], belly: [330, 330, 330, 330], walkR: Array(8).fill(80), walkUpR: Array(8).fill(80), runR: Array(6).fill(60), sniffR: [220, 160, 220, 160], stretchR: [240, 300, 900, 820, 300, 240], hindR: [200, 240, 620, 480, 200, 240, 520, 220] };
  for (const k of Object.keys(dur).filter(k => /R$/.test(k))) dur[k.replace(/R$/, 'L')] = dur[k];
  // เสียงของแมวในตัวควบคุม → เสียงหมา · คำบรรยากาศที่ใช้ร่วมกันได้ (ぽかぽか… ビクッ！ ふわぁ〜) ไม่เปลี่ยน
  const VOICE = { 'ゴロゴロ…': 'クゥーン…', 'ゴロゴロ♪': 'ワフッ♪', 'カカカッ': 'クーン？', 'フシャー！': 'フンッ', '…ぺろぺろ': '…ブルブル', 'ムッ': 'ムゥ' };
  const voice = t => VOICE[t] || t.replace(/ンニャ/g, 'ウゥ').replace(/ニャッ/g, 'ワンッ').replace(/ニャー/g, 'ワン').replace(/ニャン/g, 'ワン').replace(/ニャ/g, 'ワン');
  return { name: 'ชิบะ', poses, dur, coats: COATS, coat: 'aka', gait: { walk: { v: 12, step: WL / (WD * 8), n: 8 }, run: { v: 84, step: 4.4, n: RUN.length } }, voice, beg: 'paw', hold: [24, 25], chase: true,
    off: { ball: 1, wand: 1, tower: 1, daruma: 1, knead: 1 } };
});
