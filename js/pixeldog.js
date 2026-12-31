// ชิบะพิกเซล (M.pet.sp = 2): ภาพทุกท่าและค่าประจำชนิด ลงทะเบียนกับเอนจินใน js/pixelcat.js (PixelCat.species) · ฉาก ตัวควบคุม และการแตะใช้ของแมวร่วมกัน
// รุ่นนุ่มที่เจ้าของอนุมัติ 2026-12-25 และคำตัดสินทุกข้ออยู่ใน docs/split/shiba.md · ตัว ขาข้างใกล้ และโคนหางเป็นรูปทรงเดียว (skin) แสงเงาจึงไหลต่อกัน
PixelCat.species(2, lib => {
  const { sdEll, sdCap, sdTri, smin, ear, put, blush, zz, heart, sparkle, RAMP, FX, GOLD, TEAR, TONGUE } = lib;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, mixA = (A, B, k) => A.map((v, i) => lerp(v, B[i], k)), ez = q => .5 - .5 * Math.cos(Math.PI * clamp(q, 0, 1)), TAU = Math.PI * 2, wv = t => Math.sin(TAU * t), breath = t => ez(1 - Math.abs((((t % 1) + 1) % 1) * 2 - 1));
  const smax = (a, b, k) => -smin(-a, -b, k);
  Object.assign(RAMP, {
    dgFur: ['#fac58f', '#f2ae70', '#e39855', '#cb7f42', '#a8653a'], dgWhite: ['#fffefa', '#fdf5e8', '#f5e6d2', '#e5cfb4', '#c9a784'],
    dgInner: ['#fbd9c4', '#f6c9b0', '#efb79c', '#dfa089', '#c48570'], dgPlume: ['#fff0d8', '#fbe0bd', '#f3cfa2', '#e0b383', '#bd8a5b'],
    dgBowl: ['#a9d0ee', '#84b6de', '#679bc7', '#4f7fa9', '#3d6487'], dgFood: ['#c58a58', '#a96f42', '#8f5a34', '#774828', '#5d371e'], dgBook: ['#8ccbc4', '#6ab5ad', '#4e9d96', '#3b8780', '#2d6e68'], dgPage: ['#ffffff', '#fdfaf3', '#f1ece0', '#e2dccd', '#cfc6b3'],
    dgKuro: ['#6d625f', '#554b49', '#433a39', '#352d2d', '#271f20'], dgTan: ['#f3c08a', '#e6a76b', '#d28f52', '#b67443', '#925831'], dgPlumeK: ['#f7e3c6', '#ecd0a9', '#d9b688', '#bf9769', '#96714a'],
    dgGoma: ['#b8937a', '#a07b64', '#876551', '#6f5141', '#573e32'], dgTick: ['#cfa586', '#b98c6d', '#9e745a', '#835e49', '#684938'], dgRed: ['#f3bd8c', '#e6a472', '#d28d59', '#b87446', '#965d38'],
    dgTwig: ['#c4935c', '#a8733f', '#8a5a34', '#6b4326', '#573620'], dgLeaf: ['#a9d48a', '#8cbf68', '#76a957', '#65985a', '#4a7040'],
    dgShiro: ['#fff8ea', '#faecd4', '#f1dcbd', '#e0c49e', '#c09c74'], dgPlumeS: ['#fffefa', '#fffaf0', '#fbf0de', '#eddcc2', '#cdb491'] });
  const F = 'dgFur', W = 'dgWhite', DK = '#3b2b25', MO = '#6b4636', RD = '#d9625c', SOCK = 40;
  // ลายขน: ทุกท่าวาดด้วยขนแดง F กับลายขาว W แล้วแปลงเป็นสีของลายตอนลงสี (paint) · fur ขนหลัก · tan สีคั่นระหว่างขนหลักกับลายขาว กว้าง band px (jag = ขอบเป็นปลายขนยาวสั้นไม่เท่ากัน · bridge = สีหลักลากลงสันจมูก · บนหัวกว้างเพิ่ม wide ให้ตาอยู่บนสีแทน ไม่จมในขนเข้ม) · tick ปลายขนเข้ม · plume ขนอ่อนใต้หาง · line/hole/fold เส้นคั่นและรอยขดหาง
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
  const paint = (m, at = [0, 0], bridge = null, wide = 0) => (x, y) => { const r = m(x, y), c = lib.CO; if (r === 'dgPlume') return c.plume || r; if (r !== F || !c.fur) return r;
    if (c.tan && !(c.bridge && bridge && bridge(x, y)) && rim(m, x, y, c.band + wide - (c.jag ? c.jag[(Math.floor(x - at[0]) + 2 * Math.floor(y - at[1]) + 180) % 9] : 0))) return c.tan;
    if (c.tick && tip(Math.floor(x - at[0]), Math.floor(y - at[1]))) return c.tick;
    return c.fur; };

  // ---------- รูปทรง ----------
  const E = (cx, cy, rx, ry) => (x, y) => sdEll(x, y, cx, cy, rx, ry), C = (ax, ay, bx, by, r, q = r) => (x, y) => sdCap(x, y, ax, ay, bx, by, r, q);
  const S = (k, ...f) => (x, y) => f.slice(1).reduce((d, g) => smin(d, g(x, y), k), f[0](x, y)), floor = (f, y0 = 43.9) => (x, y) => Math.max(f(x, y), y - y0);
  const part = (z, R, sdf, mat, o = {}) => { const m = paint(typeof mat === 'function' ? mat : () => mat, o.at, o.bridge, o.wide), q = o.contour;
    // เส้นคั่นสีขนหลักที่ตกบนขนสีแทนหรือลายขาว เปลี่ยนเป็นสีแทนเข้ม
    const contour = typeof q === 'function' && lib.CO.tan ? (x, y) => { const c = q(x, y); return (c === line(3) || c === line(4)) && [W, lib.CO.tan].includes(m(x, y)) ? RAMP[lib.CO.tan][3] : c; } : q;
    return { z, R, sdf, mat: m, soft: 1, ...o, ...('contour' in o ? { contour } : {}) }; }, two = f => (x, y) => f(x, y) ? W : F;
  const soft = (x, y) => y > SOCK ? RAMP[W][4] : line(3), creamLine = () => RAMP[W][4];
  const skin = (sdf, mat, o = {}) => part(0, 9, sdf, mat, { name: 'skin', at: [24, 34], contour: soft, ...o });
  // ขาอวบ เท้ากลมกว้างกว่าขานิดเดียว ถุงเท้าขาวตัดตรง · legS = รูปทรงไว้หลอมกับตัว (ขาใกล้) · farLeg = ขาไกล เป็นชิ้นแยกหลังตัว เข้มลงหนึ่งขั้น
  const legS = (x0, y0, x1, up = 0) => floor(S(1.2, C(x0, y0, x1, 40.4 - up, 2.9, 2.6), E(x1 + .5, 41.5 - up, 3.1, 2.5)));
  const farLeg = (x0, y0, x1, up = 0) => part(-1, 2.9, legS(x0, y0, x1, up), (x, y) => y > SOCK - up ? W : F, { dim: 1, ground: false, skipUp: true, shade: false, cast: false, contour: (x, y) => y > 39 - up ? soft(x, y + up) : false });
  const paw = (cx, z, rx = 3.3, cy = 41.8) => part(z, 2.2, floor(E(cx, cy, rx, 2.3)), W, { ground: false, cast: false, contour: creamLine });
  // หางม้วน (巻き尾): วงแน่นบนสะโพก ขอบนอกด้านบนเป็นขนอ่อน กลางวงเป็นรูเล็กสีเข้ม · m = 1 โคนอยู่ซ้าย, -1 กลับด้าน · ปัดเป็นพิกเซลเต็ม ลายในขดจึงไม่กะพริบ
  const maki = (cx, cy, z, m, all) => { cx = Math.floor(cx) + .4; cy = Math.floor(cy) + .6;
    const pol = (x, y) => { const X = (x - cx) * m, Y = y - cy; return [Math.hypot(X, Y * 1.05), Math.atan2(Y, X)]; };
    const ring = part(z, 4.6, (x, y) => pol(x, y)[0] - 5.5, (x, y) => { const [d, t] = pol(x, y); return t > -2.7 && t < .7 && d > 3.3 + (((t * 3.2) % 1 + 1) % 1 < .45 ? .9 : 0) ? 'dgPlume' : F; },
      { name: 'tail', at: [Math.round(cx), Math.round(cy)], ground: false, cast: false, shade: false, contour: (x, y) => { const t = pol(x, y)[1]; return !all && (t > 1.9 || t < -2.6) ? false : line(4); } });
    const dots = (a, L, c) => L.forEach(([u, v]) => a.push([Math.round(cx - .5 + u * m), Math.round(cy - .5 + v), c]));
    return { ring, root: (x, y) => C(x, y, cx - 2.2 * m, cy + 1.4, 4, 3.2), marks: A => { const a = []; dots(a, [[-1, 0], [0, 0], [-1, 1]], HOLE()); dots(a, [[0, 1], [-1, 2], [0, 3], [1, 3], [2, 3], [3, 2], [3, 1]], FOLD()); dots(a, [[-2, -1], [-2, 0], [0, -1]], line(3)); A.push(...tag(a, 'tail')); } };
  };
  const flick = () => lib.IDLE === 'flick' ? 1 : 0;
  const tag = (L, t) => L.map(([x, y, c]) => [x, y, c, t]);

  // ---------- หน้า (X = กลางหัว Y = แถวบนของตา) · โครงหน้าเดียวกับกระต่าย: ตาไม่มีจุดขาว หัวกลม ลายขาวอยู่ใต้ตา จมูกสามเหลี่ยมแบบหมา (เจ้าของเลือก 2026-12-23) ----------
  const eye = {
    open: (a, x, y) => { for (let j = 0; j < 4; j++) a.push([x, y + j, DK], [x + 1, y + j, DK]); },
    down: (a, x, y) => { for (let j = 1; j < 4; j++) a.push([x, y + j, DK], [x + 1, y + j, DK]); },
    low: (a, x, y) => put(a, x, y + 1, [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], DK), sm: (a, x, y) => put(a, x, y + 2, [[0, 0], [1, 0], [0, 1], [1, 1]], DK), line: (a, x, y) => put(a, x - 1, y + 2, [[0, 0], [1, 0], [2, 0], [3, 0]], DK),
    happy: (a, x, y) => put(a, x - 1, y + 2, [[0, 1], [1, 0], [2, 0], [3, 1]], DK),
    half: (a, x, y) => put(a, x - 1, y, [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1], [1, 2], [2, 2]], DK),
    round: (a, x, y) => { put(a, x - 1, y, [[1, 0], [2, 0], [0, 1], [3, 1], [0, 2], [3, 2], [1, 3], [2, 3]], DK); put(a, x, y + 1, [[0, 0], [1, 0], [0, 1], [1, 1]], DK); } };
  // ตา > < เส้นบางขนาดเล็ก (แบบ ก ของแมว)
  const chevL = (a, x, y) => put(a, x, y, [[0, 0], [1, 1], [2, 2], [1, 3], [0, 4]], DK), chevR = (a, x, y) => put(a, x, y, [[2, 0], [1, 1], [0, 2], [1, 3], [2, 4]], DK);
  const nose = (a, x, y) => put(a, x, y, [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]], DK);
  const mouth = {
    w: (a, x, y) => put(a, x, y, [[-1, 2], [0, 3], [1, 2], [2, 2], [3, 3], [4, 2]], MO), flat: (a, x, y) => put(a, x, y, [[0, 4], [1, 4], [2, 4], [3, 4]], MO), sad: (a, x, y) => put(a, x, y, [[0, 5], [1, 4], [2, 4], [3, 5]], MO),
    dot: (a, x, y) => put(a, x, y, [[1, 4], [2, 4]], MO), open: (a, x, y) => { put(a, x, y, [[-1, 3], [4, 3], [0, 4], [3, 4], [1, 5], [2, 5]], MO); put(a, x, y, [[1, 4], [2, 4]], '#ee8585'); },
    joy: (a, x, y) => { put(a, x, y, [[-1, 3], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [0, 4], [3, 4], [0, 5], [3, 5], [1, 6], [2, 6]], MO); put(a, x, y, [[1, 4], [2, 4]], RD); put(a, x, y, [[1, 5], [2, 5]], TONGUE); },
    y1: (a, x, y) => { put(a, x, y, [[1, 3], [2, 3], [0, 4], [3, 4], [1, 5], [2, 5]], DK); put(a, x, y, [[1, 4], [2, 4]], RD); }, lick: (a, x, y) => { mouth.w(a, x, y); put(a, x, y, [[1, 4], [2, 4], [1, 5], [2, 5]], TONGUE); },
    twig: (a, x, y) => put(a, x, y, [[-1, 3], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [0, 6], [1, 6], [2, 6], [3, 6]], MO),
    yawn: (a, x, y) => { put(a, x, y, [[0, 2], [1, 2], [2, 2], [3, 2], [-1, 3], [4, 3], [-1, 4], [4, 4], [0, 5], [1, 5], [2, 5], [3, 5]], DK); put(a, x, y, [[0, 3], [1, 3], [2, 3], [3, 3]], RD); put(a, x, y, [[0, 4], [1, 4], [2, 4], [3, 4]], TONGUE); }, none: () => {} };
  // หน้าเป็นก้อนเดียวตั้งตรง: เอียงหัวน้อยกว่า .17 ไม่หมุนตำแหน่งตา จมูก ปาก · q(x, y, w, h) = จุดวางชิ้นขนาด w×h หลังเอียงหัว
  // ป้ายของจุด (ช่องที่ 4): e-1 e1 ตาซ้ายขวาจอ · n จมูก · m ปาก · f คิ้ว แก้ม น้ำตา
  const face = (A, X, Y, o = {}, rot = null) => { const q = rot || ((x, y) => [x, y]), idle = lib.IDLE, lk = idle === 'lookL' ? -1 : idle === 'lookR' ? 1 : 0, add = (t, f) => { const a = []; f(a); A.push(...tag(a, t)); };
    let e = o.joy ? 'chev' : o.eye || 'open'; if (/^blink/.test(idle || '') && ['open', 'down', 'low'].includes(e)) e = idle === 'blink' ? 'line' : 'sm'; let [ex, ey] = o.look || [0, 0]; ex += lk; const T = o.turn || 0, M = ['open', 'down', 'low', 'round'].includes(e) ? ex : 0; X += T;
    for (const s of [-1, 1]) add('e' + s, a => { if (e === 'chev') (s < 0 ? chevL : chevR)(a, ...q(s < 0 ? X - 8 : X + 5, Y - 1, 3, 5)); else eye[e](a, ...q((s < 0 ? X - 7 : X + 5) + M, Y + (M || e === 'open' ? ey : 0), 2, 4)); });
    const [nx, ny] = q(X - 2, Y + 3, 4, 3), cheek = f => { for (const x of [X - (rot ? 10 : 11), X + (rot ? 7 : 8)]) f(q(x, Y + 4, 3, 2)); };
    add('f', a => { for (const x of [X - 6, X + 4]) put(a, ...q(x, Y - 5, 2, 2), [[0, 0], [1, 0], [0, 1], [1, 1]], RAMP[W][1]); }); add('n', a => nose(a, nx, ny)); add('m', a => mouth[o.joy && !o.mouth ? 'joy' : o.mouth || 'w'](a, nx, ny));
    add('f', a => { if (o.bl !== 0) cheek(([x, y]) => blush(a, x, y)); if (o.shy) cheek(([x, y]) => put(a, x, y, [[0, 1], [1, 0], [2, 1]], '#e7847f')); if (o.extra) o.extra(a, X, Y); }); };

  // หัวหน้าตรง: hx hy พิกเซลเต็ม (หูจึงเหมือนกันทุกท่า) · th = เอียง · earL/earR 0–1 = หูลู่ออกข้าง · คืนชิ้นหัวกับจุดสีของหน้าที่หมุนตามแล้ว
  // หูลู่แล้วกางออกข้างแบบปีกเครื่องบิน ปลายหูเดินเป็นเส้นโค้ง (arc) · lx = หันมองข้าง (px เต็ม) · flapL flapR = แก้มพลิ้วออกข้างตอนสะบัดหัว (px)
  function headF(hx, hyI, o = {}) {
    hx = Math.round(hx); hyI = Math.round(hyI); const idle = lib.IDLE || '', hy = hyI - .4, th = Math.abs(o.th || 0) < .04 ? 0 : o.th, lev = Math.abs(th) < .17, cs = Math.cos(th), sn = Math.sin(th), R = (x, y) => { const X = x - hx, Y = y - hy; return [hx + X * cs + Y * sn, hy - X * sn + Y * cs]; }, lx = Math.round(o.lx || 0);
    // s 1 = หูซ้ายจอ · ท่าย่อยหูกระดิก twitchL2 = กำลังกลับ · tw = กระดิกแค่ไหน (ท่าที่หัวชิดขอบภาพกระดิกน้อยลง)
    const dr = s => clamp((o.ear || 0) + ((s > 0 ? o.earL : o.earR) || 0) + (idle === (s > 0 ? 'twitchL' : 'twitchR') ? o.tw || .45 : idle === (s > 0 ? 'twitchL2' : 'twitchR2') ? (o.tw ? o.tw / 2 : .2) : 0), 0, 1.25);
    const far = s => lx * s > 0 ? 1 - Math.abs(lx) * .07 : 1, arc = [[-.6, .6], [-1.9, -1.1], [-1.4, .8]], tri = (s, A, B) => { const d = dr(s), b = 4 * d * Math.max(0, 1 - d); return A.map(([x, y], i) => [hx + s * far(s) * (x + (B[i][0] - x) * d + arc[i][0] * b) - lx * .5, hy + y + (B[i][1] - y) * d + (i === 1 ? (d - .5) * b * 2.6 : arc[i][1] * b)]); };
    const O = [[-9, -5.4], [-7.5, -12], [-3, -8.2]], OD = [[-9.8, .2], [-14.6, -3.6], [-7.4, -6]], I = [[-7.4, -6.8], [-6.8, -10.2], [-4.7, -8]], ID = [[-10, -2], [-13, -4], [-8.6, -5.2]];
    const oL = tri(1, O, OD), oR = tri(-1, O, OD), iL = tri(1, I, ID), iR = tri(-1, I, ID), sk0 = S(2, E(hx, hy + .1, 11.6, 9.8), E(hx, hy + 2.5, 12.3, 7)), fl = [[-1, o.flapL || 0], [1, o.flapR || 0]].filter(q => q[1]);
    const sk = fl.length ? (x, y) => fl.reduce((d, [s, k]) => smin(d, sdEll(x, y, hx + s * (8.4 + k), hy + 4.6, 4.6, 3.8 - k * .2), 2), sk0(x, y)) : sk0;
    const sdf = (x, y) => { const [u, v] = R(x, y); return smin(sk(u, v), Math.min(ear(u, v, ...oL, 1.8), ear(u, v, ...oR, 1.8)), 1); };
    const mat = (x, y) => { const [ru, rv] = R(x, y); if (sdTri(ru, rv, ...iL) < .3 || sdTri(ru, rv, ...iR) < .3) return 'dgInner';
      const u = (lev ? x : ru) - lx, v = lev ? y : rv, d = Math.abs(u - hx); return sdEll(d, v, 0, hy + 5.6, 5.2, 3.3) < 0 || sdEll(d, v, 9.6, hy + 8, 6, 3.8) < 0 || v > hy + 6 ? W : F; };
    const a = [], q = (x, y, w, h) => { const X = x + w / 2 - hx, Y = y + h / 2 - hyI; return [Math.round(hx + X * cs - Y * sn - w / 2), Math.round(hyI + X * sn + Y * cs - h / 2)]; };
    face(a, hx + (lev ? Math.round(th * 6) : 0), hyI + (o.fy || 0), { ...o.face, turn: lx }, lev ? null : q);
    const f = o.face || {}, [px, ly] = f.look || [0, 0], kx = px * .5 + lx, fy = o.fy || 0, dn = Math.max(0, 20.8 - hyI), eyes = (f.joy || f.eye === 'chev' ? [[-6 + lx, 1], [6 + lx, 1]] : [[-6 + kx, 1.6 + ly], [6 + kx, 1.6 + ly]]).map(([u, v]) => { if (!th || !lev) return [u, v + fy - dn]; const [p, q] = R(hx + u + Math.round(th * 6), hy + .8 + v + fy); return [p - hx, q - hy - .8 - dn]; }); // หัวเอียงน้อย ตาไม่หมุนตามหัว จึงแปลงตำแหน่งตาเป็นพิกัดหัวให้แว่นตรงตา · dn = หัวอยู่สูงใกล้ขอบภาพ (ตกใจ เงยหน้า): ของบนหัวเลื่อนลงให้ไม่โดนตัดยอด
    // FLIP = ภาพนี้จะถูกกลับด้านเป็นท่าหันซ้าย: สลับซ้ายขวาของที่ใส่ไว้ก่อน กลับด้านแล้วของที่มีข้างเดียวจึงอยู่หูข้างเดิม
    const m = FLIP ? -1 : 1, lens = FLIP ? eyes.map(([u, v]) => [-u, v]).reverse() : eyes;
    return { wear: { T: (x, y) => { const [u, v] = R(x, y); return [(u - hx) * m, v - hy - .8 - dn]; }, sc: 1, eyes: lens, bow: [7.2, -7.2, .5] }, hx, hy, part: part(o.z ?? 2, 8.5, o.cut ? (x, y) => smax(sdf(x, y), y - o.cut, 1.4) : sdf, mat, { name: 'head', at: [hx, hyI], wide: 1.4, bridge: (x, y) => { const [u, v] = lev ? [x, y] : R(x, y); return Math.abs(u - lx - hx) < 3.6 - Math.max(0, v - fy - hy + 2) * .64; }, upright: !th && !lx && !fl.length && !(o.ear || o.earL || o.earR) }), a: a.filter(([x, y]) => sdf(x + .5, y + .5) < -.7) }; // แก้มที่ล้นทับเส้นขอบหน้าไม่วาด
  }

  // ---------- เครื่องประดับ: ชิ้นเดียวกับแมว (accWear ใน js/pixelcat.js) ยึดกับจุดของชิบะ ----------
  // แต่ละท่าคืน wear = { H หัว, N คอ, B ตัว } ตามนิยามจุดยึดใน pixelcat.js · H.bow = [u, v, มุม, z, ขนาด] ในพิกัดหัว · โบว์อยู่หูซ้ายของหมาเสมอ: FLIP = กำลังวาดท่าหันซ้าย โบว์ย้ายไปหูใกล้
  let FLIP = false;
  // above(A, B) = ด้านบนของเส้น A→B (บวก = ตัดทิ้ง) · cloth = ทรงตัวจริงตัดด้วยแนวคอ/ชายเสื้อ เสื้อจึงเต็มตัวพอดีขอบ
  const above = ([ax, ay], [bx, by]) => { const L = Math.hypot(bx - ax, by - ay); return (x, y) => ((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L; };
  const cloth = (f, ...cut) => (x, y) => Math.max(f(x, y), ...cut.map(c => c(x, y)));
  const neckF = H => ({ a: [H.hx - 8.4, H.hy + 10], b: [H.hx + 8.4, H.hy + 10] });
  // back = เห็นจากด้านหลัง: ของบนหัวอยู่หลังก้นกับหาง ไม่มีแว่น ของที่คอถูกตัวบัง
  // nape = นั่งหันหลังเห็นท้ายทอย: ของที่คอเหลือแค่ส่วนที่คาดรอบคอ NAPE [สี, ครึ่งความหนา] ส่วนที่ห้อยหน้าอกมองไม่เห็น · N.low = โบว์หูกระต่ายเลื่อนลงกี่ px ให้พ้นอุ้งเท้าที่ยกบัง
  const NAPE = { suzu: ['acred', .95], tag: ['acbrown', .9], yodare: ['acwhite', .8], bowtie: ['acnavy', .8], tenugui: ['acblue', 1.5] }, NECK = /^(oma-|scarf|muffler|tenugui|suzu|tag|yodare|bowtie)/, list = acc => String(acc).split(',');
  const band = (N, ramp, r, R = 1.2) => ({ z: 1.9, R, ground: false, sdf: C(...N.a, ...N.b, r), ramp, contour: RAMP[ramp][4] }), scarf = N => band(N, 'scarf', 2.4, 2.4);
  const nape = N => list(lib.ACC).flatMap(k => k === 'scarf' ? [scarf(N)] : k === 'muffler' ? lib.accWear(k, { N }) : k.startsWith('oma-') ? [band(N, 'omacord', .8)] : NAPE[k] ? [band(N, ...NAPE[k])] : []);
  const dress = w => { const { H, N, B } = w, acc = w.nape ? list(lib.ACC).filter(k => !NECK.test(k)).join() || 'none' : lib.ACC, out = w.nape && N ? nape(N) : [], oma = N && lib.omaK(acc);
    if (w.back) { const at = list(acc).filter(k => k !== 'megane').flatMap(k => lib.accWear(k, { H }).map(q => k === 'hachimaki' ? { ...q, mat: () => 'acwhite' } : q)); if (lib.AH(acc, 'bow')) at.push({ ...lib.bowPart(...H.bow), bow: 1 }); return [...out, ...at.map(q => ({ ...q, z: w.back === 2 ? q.z : q.z / 100 - 1.4, ...(q.bow ? { sdf: (x, y) => q.sdf(...H.T(x, y)) } : {}) })), ...dress({ B })]; }
    if (N && lib.AH(acc, 'scarf')) { out.push(scarf(N));
      if (!N.short) out.push({ z: 1.95, R: 2, ground: false, skipUp: true, sdf: C(N.b[0] - 3, N.b[1] + 1.2, N.b[0] - 1.4, N.b[1] + 5.4, 1.9, 1.5), ramp: 'scarf', contour: RAMP.scarf[4] }); }
    if (H && lib.AH(acc, 'bow')) { const bp = lib.bowPart(...H.bow); out.push({ ...bp, sdf: (x, y) => H.sc * bp.sdf(...H.T(x, y)) }); }
    if (oma) out.push(...lib.omaP(...N.a, ...N.b, oma));
    // ป้ายชื่อของหมาเป็นรูปกระดูก (ของแมวเป็นรูปปลา · เจ้าของเลือก 2026-12-23): ก้านกับปุ่มสี่ปุ่มปลายสองข้าง ห้อยใต้สายปลอกคอ
    if (N && lib.AH(acc, 'tag')) { const mx = Math.round((N.a[0] + N.b[0]) / 2) + .5, my = Math.round((N.a[1] + N.b[1]) / 2 + 2.4) + .5, ac = { ac: 1, ground: false, cast: false };
      out.push({ ...ac, z: 1.92, R: 1, sdf: C(...N.a, ...N.b, .9), ramp: 'acbrown', contour: RAMP.acbrown[4] },
        { ...ac, z: 1.97, R: 1.4, skipUp: true, sdf: (x, y) => Math.min(sdCap(x, y, mx - 2, my, mx + 2, my, 1.3, 1.3), ...[[-3, -1.3], [-3, 1.3], [3, -1.3], [3, 1.3]].map(([u, v]) => Math.hypot(x - mx - u, y - my - v) - 1.6)), ramp: 'acgold', contour: RAMP.acgold[4] }); }
    if (N && N.low && lib.AH(acc, 'bowtie')) out.push(...lib.accWear('bowtie', { N: { ...N, a: [N.a[0], N.a[1] + N.low], b: [N.b[0], N.b[1] + N.low] } })); return out.concat(lib.accWear(list(acc).filter(k => k !== 'tag' && !(N && N.low && k === 'bowtie')).join() || 'none', { H, N, B })); };
  const drapeC = (nA, nB, back, tailX, low) => [[nA[0] - .4, Math.max(nA[1] - 2, back - .9)], [tailX + 5, back - .7], [tailX + 1.4, low], [nB[0] - 7, low - .6], [nB[0] - 1, nB[1] + .8]]; // ผ้าคลุมด้านข้าง: จากคอพาดสันหลังลงมาถึงสะโพก
  // ---------- นั่งหันหน้า ----------
  // o: dy กระโดด · sq ย่อ · br หายใจ 0–1 (อกพอง หัวนิ่ง) · hx hy เลื่อนหัว · th เอียง · lx หันมอง · ear earL earR · wag หาง (px) · tk 0–1 หางเก็บหลังตัว · legs sit|scratch|book|bowl|cover · face · fx
  const TUFT = [0, 1, .2, 1.1, .1, .9];
  const bibF = (cx, cy, rx, ry, S0) => (x, y) => Math.max(sdEll(x, y, cx, cy, rx, ry + TUFT[((Math.floor(x + .5) % 6) + 6) % 6] * .9), S0(x, y) + .7);
  function sitDog(o = {}) {
    const by = o.dy || 0, sq = o.sq || 0, br = o.br || 0, legs = o.legs || 'sit', a = [], bx = 24 + (o.bx || 0), bS = floor(S(3, E(bx, 35.6 + by + sq * .8, 11.6 + br * .35 + sq * .9, 9.4 - sq * .8), E(24 + (o.hx || 0) * .4, 30 + by - br * .5 + sq * 1.6, 8.4 + br * .8, 6)), 43.2 + by);
    const wag = Math.round((o.wag || 0) + flick()), tk = o.tk || 0, tl = maki(38.4 + wag - Math.round(tk * 8), 37.4 + by - (Math.abs(wag) > 1 ? 1 : 0) - Math.round(tk * 3), -.5, -1); tl.marks(a);
    const H = headF(24 + (o.hx || 0), 22 + by + (o.hy || 0) + sq * 2, { ...o, z: 2 });
    const bibS = bibF(24 + (o.hx || 0) * .3, 33.4 + by - br * .4, 6.9 + br * .3, 5.8, bS), bib = part(1.2, 6.5, bibS, W, { at: [24, 33 + by], ground: false, contour: false, cast: false, shade: false });
    const fl = (cx, z) => part(z, 3.4, S(1.1, E(cx, 38.4 + by, 2.7, 4.2), E(cx, 41.6 + by, 3.1, 2.4)), W, { at: [Math.round(cx), 40], ground: false, skipUp: true, shade: false, cast: false, contour: (x, y) => y > 37.6 + by ? RAMP[W][4] : false });
    // เท้าหลังโผล่ข้างลำตัว: หมานั่งหน้าตรงเห็นปลายเท้าสองข้าง
    const hf = s => part(1.1, 2, (x, y) => Math.max(sdEll(x, y, bx + s * (9.8 + sq), 42.1 + by, 2.9, 1.8), y - (43.2 + by)), W, { at: [24 + s * 10, 42], ground: false, cast: false, shade: false, contour: (x, y) => y < 41.6 + by ? RAMP[lib.CO.tan || lib.CO.fur || F][3] : creamLine() });
    // อกและขาหน้าสีขาวเป็นชิ้นแยกทับตัว: ลายของตัวข้างใต้เป็นสีขาวด้วย ลายที่มีสีแทนจึงได้ขอบแทนบางๆ คั่นขาวกับขนเข้ม
    const r = o.r ?? 1, legX = legs === 'sit' ? [20.8, 27.2] : legs === 'scratch' ? [lerp(20.8, 19.8, r), lerp(27.2, 25.2, r)] : [], fore = legX.map((x, i) => fl(x, 1.5 + i * .05)), front = (x, y) => legs !== 'cover' && (bibS(x, y) < 0 || fore.some(q => q.sdf(x, y) < 0));
    const parts = [skin(bS, two(front), { at: [24, 36 + by], contour: () => line(3), wide: -2 }), H.part, tl.ring]; a.push(...H.a);
    const toes = cx => a.push([Math.round(cx) - 1, 42 + by, RAMP[W][3]], [Math.round(cx) + 1, 42 + by, RAMP[W][3]]);
    if (legs !== 'cover') parts.push(bib);
    if (legs === 'sit' || legs === 'bowl' || legs === 'book') parts.push(hf(-1), hf(1));
    parts.push(...fore); for (const x of legX) toes(x);
    if (legs === 'scratch') { // เกา: ต้นขากางออก เข่าชี้ข้าง แข้งพับกลับเข้าหาหลังหู เท้าโค้งมีร่องนิ้ว หางเก็บหลังตัว
      const up = o.up || 0, [px, py] = mixA([33.4, 41.4], [38.2, 22.6 + up], r), [kx, ky] = mixA([35, 38.6], [41.6, 33.4 + up * .4], r); parts.push(hf(-1));
      const thigh = C(32, 38.4, kx, ky, 5.2, 3.3), shin = C(kx, ky, px + .6, py + 2.4 * r, 2.7, 1.9), foot = S(1, E(px, py, 2.5, 2.9), E(px - 1.2 * r, py - 1.4 * r, 2.1, 2));
      parts.push(part(2.6, 3.4, floor(S(1.3, thigh, shin, foot), 43.1), (x, y) => foot(x, y) < .3 ? W : F, { at: [Math.round(kx), Math.round(ky)], ground: false, cast: false, shade: false, contour: (x, y) => y > 38 && x < 33 ? false : foot(x, y) < .6 ? RAMP[W][4] : line(3) }));
      if (r > .9) a.push(...tag([[Math.round(px - 2.6), Math.round(py - 1), RAMP[W][4]], [Math.round(px - 1.6), Math.round(py - 1), RAMP[W][4]], [Math.round(px - 1.6), Math.round(py + 1), RAMP[W][4]]], 'over')); }
    if (legs === 'cover') { const k = o.k ?? 1; // เขิน: อุ้งเท้าแตะใต้จมูก ตากับจมูกเห็นครบ
      for (const s of [-1, 1]) { parts.push(hf(s)); const sx = lerp(3.2, 5.4, k), top = lerp(41.6, 32 + (o.lift || 0), k), tx = lerp(3.2, 3.4, k); parts.push(part(2.5 + s * .02, 2.8, S(1.4, C(24 + s * sx, 38 + by, 24 + s * lerp(3.2, 4.6, k), lerp(39, 34.4, k) + by, 2.9, 2.7), E(24 + s * tx, top + by, 3.4, 2.9)), (x, y) => k < .5 || sdEll(x, y, 24 + s * tx, top + by, 3.4, 2.9) < 1 ? W : F, { at: [24 + s * 4, 34], ground: false, cast: false, shade: false, contour: (x, y) => k > .5 && sdEll(x, y, 24 + s * tx, top + by, 3.4, 2.9) > 1 ? false : RAMP[W][4] })); } }
    if (legs === 'book') { parts.push(part(2.6, 3, (x, y) => lib.sdBox(x, y, 24, 38, 9.4, 4.2), (x, y) => y > 40.4 ? 'dgPage' : 'dgBook', { ground: false, contour: RAMP.dgBook[4] }), part(2.7, 2, (x, y) => Math.min(sdEll(x, y, 15.4, 38, 2.9, 2.7), sdEll(x, y, 32.6 - (o.turnPage || 0), 38 - (o.turnPage || 0) * .3, 2.9, 2.7)), W, { ground: false, contour: creamLine })); }
    if (legs === 'bowl') { const cup = (x, y) => Math.max(sdEll(x, y, 24, 38.6, 10, 6.6), 38.4 - y, y - 43.9), rm = E(24, 38.4, 10, 2.2); // ชามขอบรี ก้นสอบ อาหารพูนกลางชาม
      const n = o.food ?? 1; parts.push(part(2.6, 5, cup, 'dgBowl', { ground: false, contour: RAMP.dgBowl[4] }), part(2.62, 3, rm, 'dgBowl', { ground: false, shade: false, contour: RAMP.dgBowl[3] }), part(2.64, 3, E(24, 38 - n * .4, 6.6 + n, 1.5 + n * .4), 'dgFood', { ground: false, contour: false })); }
    if (o.more) o.more(parts, a, H, by); if (o.fx) o.fx(a, by, H);
    const N = { ...neckF(H), low: legs === 'cover' ? 2 : 0 }, up = Math.max(0, -by); return { wear: { H: H.wear, N, B: { S: bS, top: 30.6 + by, bot: 39.4 + by, cx: 24, view: 'front', a: [15.6, 32 + by], b: [32.4, 32 + by], pack: [24, 31.6 + by, 28, 9] } }, parts, decals: a, shadow: [25, 44.4, 16 - up, 2.4 - up * .15], ground: up ? 0 : 44 };
  }

  // ---------- นั่งหันหลัง 柴尻: ก้นกลม หางม้วนเด่น หันมามองข้ามไหล่ ----------
  // look 0 = หัวหันไปทางเดิม (เห็นแค่หูกับท้ายทอย) · 1 = หันหน้ากลับมา · k 0–1 กำลังหันตัว
  function backDog(o = {}) {
    const br = o.br || 0, a = [], w = Math.round((o.wag || 0) + flick()), bS = floor(S(3, E(24 + w * .3, 35.8, 12 + br * .3, 9.2), E(24, 29.4 - br * .5, 8.6 + br * .6, 6)), 43.2), tl = maki(24 + w, 34.4 - (Math.abs(w) > 1 ? 1 : 0), 1.7, 1, true); tl.marks(a);
    const face = o.look > 0, H = headF(24 + (face ? -2 : 0), 21, { ear: o.ear, earL: o.earL, earR: o.earR, face: face ? { look: [1, 0], ...o.face } : { eye: 'line' }, z: 1, lx: face ? -2 - Math.round((1 - o.look) * 5) : 0 });
    if (face) a.push(...H.a); const hd = face ? H.part : part(1, 8.5, H.part.sdf, F, { name: 'headBack', at: [24, 22], contour: () => line(3) });
    const rump = E(24 + w * .3, 41.6, 5.4, 3), hf = s => part(1.1, 2, (x, y) => Math.max(sdEll(x, y, 24 + s * 9, 42.1, 3.4, 1.9), y - 43.2), W, { at: [24 + s * 9, 42], ground: false, cast: false, shade: false, contour: (x, y) => y < 41.8 ? line(3) : creamLine() });
    // เส้นสะโพกสองข้างเป็นเงาโค้ง
    for (const s of [-1, 1]) [[6, -4], [5, -3], [4, -2], [4, -1], [4, 0]].forEach(([u, v]) => a.push([Math.round(23.5 + s * (u + 1.5)), 41 + v, line(3), 'fur']));
    if (o.fx) o.fx(a);
    const wear = face ? { H: H.wear, N: { ...neckF(H), short: 1 } } : { back: 2, N: { ...neckF(H), short: 1 }, H: { T: (x, y) => [24 - x, y - 21.4], sc: 1, eyes: [[-6, .6], [6, .6]], bow: [7.2, -7.2, .5] } };
    return { wear: { ...wear, nape: 1, B: { S: cloth(bS, (x, y) => 29 - y), top: 28, bot: 39.4, cx: 60, view: 'side', pack: [24, 31, 12, 10], cape: [[16, 28], [32, 28], [35.4, 40], [12.6, 40]] } }, parts: [skin(bS, two((x, y) => rump(x, y) < 0), { at: [24, 36], contour: () => line(3) }), hd, hf(-1), hf(1), tl.ring], decals: a, shadow: [24, 44.4, 15, 2.4], ground: 44 };
  }

  // ---------- มุมข้าง (วาดหันขวา · ท่า …L เอนจินกลับด้านให้ ลายชิบะสมมาตร) ----------
  // ก้าวละ 8 จุดต่อรอบ เท้าที่แตะพื้นถอยเฟรมละ 1 จุดพอดีกับตัวที่เลื่อนไป เท้าจึงไม่ไถล
  const WD = .625, WL = 5, step8 = p0 => { const p = ((p0 % 1) + 1) % 1; if (p < WD) return [WL / 2 - WL * p / WD, 0]; const t = (p - WD + .0625) / (1 - WD); return [-WL / 2 + WL * t, 2 * Math.sin(Math.PI * t)]; };
  // หัวมุมข้าง: x0 hyI = ตำแหน่งท่ายืน 32.6, 22 (ปัดเป็นพิกเซลเต็ม รูปหัวจึงเหมือนกันทุกเฟรม) · e = ตา · eb = หูเอนไปหลัง 0–1
  function headS(x0, hyI, o = {}) {
    hyI = Math.round(hyI); const idle = lib.IDLE || '', tw = s => idle === 'twitch' + s ? .4 : idle === 'twitch' + s + '2' ? .2 : 0, hx = Math.round(x0 - .6) + .6, hy = hyI - .6, X = Math.round(hx + 3.4), Y = hyI, eb = Math.min(1, (o.eb || 0) + tw('L')), ef = Math.min(1, (o.eb || 0) + tw('R'));
    const ne = [[hx - 7, hy - 4.4], [hx - 4.2 - eb * 4.4, hy - 12 + eb * 3.4], [hx + .6 - eb, hy - 7.8]], ni = [[hx - 5.2 - eb * .8, hy - 6.6], [hx - 3.9 - eb * 3.6, hy - 10.2 + eb * 2.4], [hx - 1.2 - eb, hy - 7.8]], fe = [[hx + 1.4, hy - 7], [hx + 4.4 - ef * 3.4, hy - 11.8 + ef * 2.4], [hx + 6.6 - ef, hy - 5.4]];
    const sk = S(2.2, E(hx - .2, hy + .1, 9.8, 9.2), E(hx - .2, hy + 3, 10, 6.8)), mz = E(hx + 8.6, hy + 4.4, 3.9, 3.5);
    const hd = part(2, 8.5, (x, y) => smin(smin(sk(x, y), mz(x, y), 1.1), ear(x, y, ...ne, 1.7), 1),
      (x, y) => sdTri(x, y, ...ni) < .3 ? 'dgInner' : sdEll(x, y, hx + 9.4, hy + 6, 5.2, 3.6) < 0 || sdEll(x, y, hx + 1, hy + 8.6, 7.4, 4) < 0 ? W : F, { name: 'headSide', wide: 1.4, at: [Math.round(hx), hyI], contour: (x, y) => y < hy + 2 ? line(3) : x < hx - 1 ? false : RAMP[W][4] });
    let e = o.e || 'open'; if (/^blink/.test(idle) && e === 'open') e = idle === 'blink' ? 'line' : 'sm'; const ea = [], na = [], fa = [], lk = idle === 'lookR' ? 1 : 0;
    if (e === 'open' || e === 'low' || e === 'sm') eye[e](ea, X + lk, Y); else if (e === 'happy') eye.happy(ea, X, Y); else if (e === 'chev') chevR(ea, X - 1, Y - 1); else put(ea, X - 1, Y + 2, [[0, 0], [1, 0], [2, 0]], DK);
    put(fa, X, Y - 5, [[0, 0], [1, 0], [0, 1], [1, 1]], RAMP[W][1]); put(na, Math.floor(hx + 12.45) - 2, Y + 2, [[0, 0], [1, 0], [0, 1], [1, 1]], DK); blush(fa, X - 4, Y + 4);
    return { parts: [hd, part(1.8, 2.5, (x, y) => ear(x, y, ...fe, 1.6), F, { name: 'earFar', at: [Math.round(hx), hyI], dim: 1, ground: false })], a: [...tag(ea, 'e1'), ...tag(fa, 'f'), ...tag(na, 'n')], hx, hy, mouth: [hx + 10.8, hy + 8], wear: { T: (x, y) => [(x - hx - .4) / .88, (y - hy - .6) / .88], sc: .88, side: 1, eyes: [[(X + 1 - hx - .4) / .88, ...(e === 'happy' ? [2.9, 3.4] : [2.34])]], bow: FLIP ? [-5.6 - eb, -6.6, -.5] : [5.8, -9.6, .5, 2.05, .85] }, neck: (x0, y0) => C(x0, y0, hx - 2, hy + 3, 6.2, 5.4) };
  }
  // หันสามส่วนสี่: ตัวมุมข้าง หัวหน้าตรง · rump = ก้นยังต่ำอยู่ (กำลังลุก/นั่ง) px
  // o: G = [หน้าใกล้ หน้าไกล หลังใกล้ หลังไกล] แต่ละขา [เลื่อน, ยก] · tw หาง · by ลอยจากพื้น · e ตัวยืด/หด · br หายใจ · head {dx, dy, ...} · front = หัวหน้าตรง {x, y, ...} · chest = อกต่ำลง
  function sideDog(o = {}) {
    const G = o.G || [[0, 0], [0, 0], [0, 0], [0, 0]], by = o.by || 0, e = o.e || 0, ch = o.chest || 0, fx = o.G ? 1 : 0, h = o.head || {}, a = [], br = o.br || 0, rp = o.rump || 0;
    const rx = 20.4 - e * .8, cx = 29.4 + e * .8, bS = floor(S(3, E(rx, 33 + by - br * .3 + rp * .6, 10.8 + e * .4 - rp * .3, 6.8 - e * .2 + br * .4), E(cx, 32 + by + ch - br * .3, 7 + br * .3, 7.2 - ch * .3 + br * .4)), 41 + (by < 0 ? by : 0));
    const hp = -e * 1.2, fp = e * 1.2, w = Math.round((o.tw || 0) + flick()), tl = maki(12.8 + w + Math.round(hp * .6), 22.8 + Math.round(by) - (Math.abs(w) > 1 ? 1 : 0) + Math.round(rp), 1.7, 1); tl.marks(a);
    const H = o.front ? headF(o.front.x, o.front.y, { z: 2, ...o.front }) : headS(32.6 + e * .9 + (h.dx || 0), 22 + Math.round(by) + Math.round(h.dy || 0), h); a.push(...H.a);
    const neck = o.front ? C(cx - 1.4, 31 + by + ch, H.hx, H.hy + 5, 6.2, 5.4) : H.neck(cx - 1.4, 31 + by + ch);
    const N = [30.8 + fp, 15.4 + hp], all = S(2.4, S(2.2, bS, legS(N[0], 36 + by + ch * .6, N[0] + G[0][0], G[0][1]), legS(N[1], 35.4 + by, N[1] + G[2][0], G[2][1])), tl.root(12 + hp * .6, 31 + by + rp * .8), neck);
    const sock = (x, y) => { const i = x > 23 ? 0 : 2, x0 = N[i / 2] + .4 + G[i][0]; return y > SOCK - G[i][1] && Math.abs(x - x0) < 4; }, chest = E(35.4 + fp, 31.4 + by + ch, 3.6, 5), belly = E(23, 40.6 + by, 5, 2);
    if (o.fx) o.fx(a);
    const sn = o.front ? 0 : Math.max(0, Math.min(1, (h.dy || 0) / 9)), mix = (p, q) => mixA(p, q, sn), nA = o.front ? [H.hx - 8, H.hy + 9.2] : mix([H.hx - 8.2, H.hy + 6.8], [H.hx - 10, H.hy - 5]), nB = o.front ? [H.hx + 7.6, H.hy + 10.8] : mix([H.hx + 2.4, H.hy + 10.4], [H.hx - 8.6, H.hy + 6]), bk = rx - 10.8, bt = 26.4 + by;
    const ring = () => { const q = a => a * Math.PI / 180, m = q(lerp(108.6, 177, sn)), d = q(lerp(18.8, 82.7, sn)), r = lerp(9.1, 9.3, sn), h = lerp(5.6, 5.55, sn), x = H.hx + Math.cos(m) * r, y = H.hy + Math.sin(m) * r; return { a: [x - Math.cos(d) * h, y - Math.sin(d) * h], b: [x + Math.cos(d) * h, y + Math.sin(d) * h] }; };
    const cl = o.front ? all : cloth(all, above(mix([H.hx - 9, H.hy + 2], [H.hx - 9, H.hy - 9]), mix([H.hx + 2.6, H.hy + 10.2], [H.hx + 4, H.hy + 6])), above([bk + .8, 38], [bk + 3.4, 24]));
    const wear = { H: H.wear, N: { ...(sn > 0 && sn < 1 ? ring() : { a: nA, b: nB }), ...(h.dy > 10 ? { short: 1 } : {}) }, B: { S: o.front ? cloth(all, above([bk + .8, 38], [bk + 3.4, 24])) : cl, top: 0, bot: 38.4 + by, cx: cx + 5, view: 'side', pack: o.front ? [16.4, 28 + rp, 10, 8] : [rx + 1.4, bt + 1.6, 11, 8], cape: drapeC(nA, nB, bt, bk, 37.6 + by) } };
    return { wear, mouth: o.front ? [H.hx + 1, H.hy + 7.4] : H.mouth, parts: [skin(all, two((x, y) => sock(x, y) || belly(x, y) < 0 || chest(x, y) < 0), { at: [Math.round(rx), Math.round(33 + by)] }), ...(o.front ? [H.part] : H.parts), farLeg(25.6 + fp, 36 + by + ch * .6, 25.6 + fp + G[1][0], G[1][1]), farLeg(10.4 + fx + hp, 36 + by, 10.4 + fx + hp + G[3][0], G[3][1]), tl.ring],
      decals: a, shadow: [22.5, 44.4, 16 + by, 2.4 + by * .15], ground: by < -1 ? 0 : 44 };
  }
  // วิ่ง 6 เฟรม: หดรวบขา → เท้าหลังลง → ถีบ → ยืดตัวลอย → เท้าหน้าลง → ถีบหน้า (จังหวะเดียวกับแมว ระยะก้าวจึงตรงกับเอนจิน)
  const RUN = [{ e: -1.6, by: -2, L: [[-3, 3], [-2.2, 3.4], [3.4, 2.4], [2.6, 2.6]] }, { e: -1.2, by: -1, L: [[-1.4, 3], [-.6, 3.2], [2.6, 0], [1.6, .8]] }, { e: .4, by: -1, L: [[2.6, 2.6], [1.6, 2.8], [-1.6, 0], [-.8, 0]] },
    { e: 2, by: -2, L: [[4, 3.4], [3.2, 3.6], [-3.4, 2.6], [-2.6, 2.8]] }, { e: 1.2, by: -1, L: [[2.6, 0], [3.4, .8], [-3, 2.2], [-2.2, 2.6]] }, { e: -.4, by: -1, L: [[-1.6, 0], [-.6, 0], [0, 2.8], [.8, 3]] }];

  // ---------- โค้งชวนเล่น / ยืดตัว ----------
  // k 0–1 = จากยืนลงไปจนอกแตะพื้น · ก้นสูง เว้นช่องใต้ท้อง ปลายแขนวางราบ · side = หัวมุมข้าง (ท่ายืดตัว) ไม่ใส่ = หัวหน้าตรง
  function bowDog(o = {}) {
    const k = o.k ?? 1, L = (p, q) => lerp(p, q, k), a = [], br = o.br || 0, hindS = x => floor(S(1.4, C(x, 35.4, x, 40.4, L(2.9, 3.3), L(2.6, 2.5)), E(x + .6, 41.5, 3.1, 2.5))), arm = (x0, x1, f) => floor(S(1.4, C(L(x0, 28.6), L(35, 39.4), L(x0, 34) + (f ? 1 : 0), L(40.4, 41), L(2.9, 3.4), L(2.6, 2.8)), E(L(x0 + .5, x1), 41.5, L(3.1, 3.5), L(2.5, 2.7))));
    const sw = Math.round(o.sway || 0), bS = floor(S(4, E(L(17, 13.2) + sw, L(32.4, 30), L(8.6, 8.2), L(7, 7.4) + br * .3), E(21, L(33, 31.6) - br * .3, 6.6, L(6.4, 5.4)), E(29.4, L(32, 36.6), L(7, 6.8), L(7.2, 6))), L(41, 42.6)), w = Math.round((o.wag || 0) + flick()), tl = maki(12.8 + w, L(22.8, 19.6) - (Math.abs(w) > 1 ? 1 : 0), 1.5, 1);
    const side = o.side && headS(L(32.6, 32) + (o.hx || 0), L(22, 28) + (o.hy || 0), o.side), armN = arm(30.8, 36.6), all = S(2.4, S(2.2, bS, hindS(L(15.4, 10.6)), armN), tl.root(12, L(31, 27)), ...(side ? [side.neck(L(28, 26), L(31, 34.6))] : [C(L(28, 27), L(31, 35), L(29, 31), L(28, 31), 6, 5.4)]));
    const heads = o.side ? side : (() => { const H = headF(L(29, 31) + (o.hx || 0), L(23, 25) + (o.hy || 0), { ...o, z: 2, fy: k > .6 ? -1 : 0 }); return { ...H, parts: [H.part] }; })();
    a.push(...heads.a); tl.marks(a); if (o.fx) o.fx(a);
    const toeX = L(28, 34.4), white = (x, y) => x < 23 ? y > SOCK : k < .5 ? y > SOCK : x > toeX && y > 37.6, cream = (x, y) => x < 23 ? y > SOCK : k < .5 ? y > SOCK : x > toeX;
    const N = o.side ? { a: [heads.hx - 10.4, heads.hy - .6], b: [heads.hx - 5.4, heads.hy + 8.4] } : { a: [heads.hx - 9.4, heads.hy + 7.4], b: [heads.hx + 6, heads.hy + 10.6] };
    const wear = { H: heads.wear, N, B: { S: cloth(all, x => x - 33.4, above([8, 39], [13, 21])), top: 0, bot: 38.6, cx: 31, view: 'side', pack: [18.6, L(28, 25.6), 10, 7], cape: [[N.a[0] - .4, N.a[1] - 2], [13, L(25.7, 22.4)], [8.6, 36], [24, 37], [N.b[0] - 2, N.b[1]]] } };
    const farA = k < .5 ? farLeg(25.6, 36, 25.6 + k * 8) : part(-1, 2.6, floor(S(1.2, C(34, 40, L(36, 40.6), 41, 2.4, 2.3), E(L(36, 41.6), 41, 3.3, 3))), W, { dim: 1, ground: false, cast: false });
    return { wear, mouth: side && side.mouth, parts: [skin(all, two(white), { at: [18, 31], contour: (x, y) => cream(x, y) ? RAMP[W][4] : line(3) }), part(-1, 2.9, hindS(L(10.4, 15.6)), (x, y) => y > SOCK ? W : F, { dim: 1, ground: false, contour: false }), farA, ...heads.parts, tl.ring], decals: a, shadow: [25, 44.4, 19, 2.4], ground: 44 };
  }

  // ---------- นอน: คางวางบนอุ้งเท้า ----------
  // k 0–1 = จากนั่งลงไปหมอบ (ขาหน้าเลื่อนไปข้างหน้า ก้นกับหางย้ายไปขวา) · up = ยกหัว (px) · br หายใจ · sp 0–1 = เหยียดขาหลังไปข้างหลัง (sploot) เห็นฝ่าเท้า
  const PAD = '#f0a39c';
  const pads = (a, x, y) => a.push(...tag([[x, y - 1, PAD], [x + 1, y - 1, PAD], [x + 1, y, PAD], [x, y + 1, PAD], [x + 1, y + 1, PAD]], 'over'));
  function lieDog(o = {}) {
    const k = o.k ?? 1, L = (p, q) => lerp(p, q, k), a = [], br = o.br || 0, up = o.up || 0, sp = o.sp || 0, dream = lib.IDLE === 'dream' ? 1 : 0;
    const e1 = mixA([24, 35.6, 11.6, 9.4], [28 + sp, 35.4 + sp, 14.4, 8.2 - sp], k), e2 = mixA([24, 30, 8.4, 6], [16.6, 36.6, 8.2, 6.4], k), e3 = mixA([25, 37, 9, 6.2], [34, 37, 10, 6.4], k), Ee = (e, b = 0) => E(e[0], e[1] - b * .5, e[2] + b * .2, e[3] + b * .5);
    const tp = k < .5 ? mixA([38.4, 37.6], [41.4, 33.6], k * 2) : mixA([41.4, 33.6], [36.4 - sp * 2, 27.6 + sp], k * 2 - 1), tl = maki(tp[0] + Math.round(flick() + (o.wag || 0)), tp[1], k < .2 ? -.5 : 1.5, -1), bS = floor(S(3, Ee(e1, br), Ee(e3), ...(k < 1 || up || o.keep ? [Ee(e2)] : [])), 42.9);
    const hind = sp ? S(1.2, C(36, 39.4, 40.4, 40.8, 3, 2.2), E(42.8, 41, 2.6, 2.3)) : null, all = S(2.4, bS, ...(k > .4 ? [tl.root(L(36, 39) - sp * 2, L(37, 35) + sp)] : []), ...(sp > .5 ? [floor(hind, 43)] : []));
    const H = headF(L(24, 16) + (o.hx || 0), L(22, 32 - up), { ...o, z: 2, cut: 42.8 }); a.push(...H.a); tl.marks(a); if (o.fx) o.fx(a);
    const strip = (x, y) => k > .5 ? sdEll(x, y, 28 + sp * 6, 43, 13, 3 + sp * .6) < 0 : false, sole = (x, y) => sp > .5 && E(43, 41, 2.6, 2.6)(x, y) < 0;
    const fp = (x0, x1, z, lf = 0) => { const cx = L(x0, x1), tall = L(4.2, 1.7); return part(k > .7 ? z + .8 : z, 2.6, floor(S(1.1, E(cx, L(38.4, 41.4) - lf, 2.8, tall), E(cx, 41.7 - lf, 3.2, 2.3))), W, { at: [Math.round(cx), 41], ground: false, skipUp: k < .6, cast: false, shade: false, contour: (x, y) => k > .6 || y > 37.6 ? RAMP[W][4] : false }); };
    const parts = [skin(all, two((x, y) => strip(x, y) || sole(x, y)), { at: [Math.round(e1[0]), 35], contour: () => line(3) }), H.part, tl.ring, fp(20.8, 12.4 - sp, 1.5), fp(27.2, 18.8, 1.55, dream)];
    if (k < .6) parts.push(part(1.2, 6.5, bibF(H.hx, 33.4 + k * 3, 6.9, 5.8, bS), W, { at: [H.hx, 33], ground: false, contour: false, cast: false, shade: false }));
    if (k > .6 && !sp) parts.push(paw(37.4, 1.6, 4)); if (sp > .5) { parts.push(part(1.6, 2.2, E(43, 38, 2.4, 1.9), W, { at: [43, 38], ground: false, cast: false, shade: false, contour: () => RAMP[W][4] })); pads(a, 43, 41); }
    const wear = { H: H.wear, N: k < .6 ? neckF(H) : { a: [H.hx + 11.4, H.hy - 2], b: [H.hx + 15.4, H.hy + 6.6], short: 1 }, B: k < .6 ? { S: bS, top: 30.6 + k * 4, bot: 39.4, cx: H.hx, view: 'front', a: [H.hx - 8.4, 32 + k * 4], b: [H.hx + 8.4, 32 + k * 4], pack: [24, 31.6, 28, 9] } : { S: cloth(all, x => x - 41.6), top: 0, bot: 40.2, cx: 34, view: 'lie', pack: [31, 28.4, 9, 7], cape: [[26, 27.6], [38, 27.4], [42.4, 35.6], [27, 36.4]] } };
    return { wear, parts, decals: a, shadow: [25, 44.4, L(16, 20), 2.8], ground: 43 };
  }

  // ---------- ขดนอน จมูกซุกหาง: ตัวกลมเป็นวง หางม้วนวางชิดแก้ม เท้าหลังรองคาง · k 0–1 = จากหมอบ ----------
  function ballDog(o = {}) {
    const k = o.k ?? 1, L = (p, q) => lerp(p, q, k), br = o.br || 0, a = [], H = headF(L(16, 17), L(32, 33), { ear: .15 + (o.ear || 0), z: 2, cut: 42.8, face: { eye: 'line', mouth: k > .5 ? 'none' : 'w', ...o.face } }); a.push(...H.a);
    const bS = floor(S(4, E(L(28, 26.6), L(35.4, 33.4) - br * .5, L(14.4, 15), L(8.2, 9.6) + br * .5), E(L(34, 32), 37, 10, 6.8)), 43), tp = k < .5 ? mixA([36.4, 27.6], [40.4, 33.6], k * 2) : mixA([40.4, 33.6], [31.4, 38.4], k * 2 - 1), tl = maki(tp[0] + flick(), tp[1], 2.4, -1); tl.marks(a);
    const dream = lib.IDLE === 'dream' ? 1 : 0, foot = part(2.3, 2.2, floor(E(L(18.8, 18), 42 - dream, L(3.3, 5), 2.3), 43.6), W, { at: [18, 42], ground: false, cast: false, contour: creamLine });
    // สันหลังโค้ง: เส้นสะโพกในวงขด
    if (k > .6) a.push(...[[36, 28], [37, 29], [38, 30], [38, 31], [39, 32]].map(([x, y]) => [x, y, line(3), 'fur']));
    if (o.fx) o.fx(a);
    const wear = { H: H.wear, N: { a: [H.hx + 9.4, H.hy - 7], b: [H.hx + 13.6, H.hy + .6], short: 1 }, B: { S: cloth(bS, x => x - 41.6), top: 0, bot: 41, cx: 34, view: 'lie', pack: [32, 25.4, 9, 7], cape: [[25, 24.4], [35, 24.4], [41.6, 33], [26, 35]] } };
    return { wear, parts: [skin(bS, F, { at: [28, 33], contour: () => line(3) }), H.part, foot, tl.ring], decals: a, shadow: [25, 44.4, 19, 2.6], ground: 43 };
  }

  // ---------- นอนหงายโชว์พุง へそ天 ขาชี้ฟ้า · k 0–1 พลิกตัว · kick [หน้า, หลัง] เท้าขยับ px ----------
  function bellyDog(o = {}) {
    const k = o.k ?? 1, a = [], br = o.br || 0, [k0, k1] = o.kick || [0, 0], H = headF(16 + (o.hx || 0), 33 - (o.up || 0), { ear: o.ear ?? .1, earL: o.earL, earR: o.earR, z: 2, cut: 43.4, face: o.face || { joy: true, mouth: 'open' } });
    a.push(...H.a); if (o.fx) o.fx(a);
    // หงาย: โคนขางอกจากตัวเป็นเนื้อเดียว ข้อเท้าห้อยพับลง พุงขาวกว้าง
    const tl = maki(40.4, 38 - flick(), 1.5, -1); tl.marks(a); const h = (y0, y1) => lerp(y0, y1, k), bx = 29.8;
    // เท้าหน้างอข้อพับห้อย เท้าหลังกางเข่า ปลายเท้าชี้ฟ้าเห็นฝ่าเท้า
    const fP = (dx, dy) => [29.4 + dx, h(35.4, 26) + dy], hP = (dx, dy) => [40.8 + dx, h(35.4, 25.6) + dy];
    const fore = (dx, dy) => { const [x, y] = fP(dx, dy); return S(1, C(27 + dx, 35, x - 2.2, y + .9, 2.7, 2), E(x, y + .3, 2.6, 2.1)); }, hind = (dx, dy) => { const [x, y] = hP(dx, dy); return S(1.1, C(36.6 + dx * .6, 36.4, x - 1.2, y + 4, 4, 2.3), E(x, y, 2.4, 2.9)); };
    const fN = fore(0, -k0), hN = hind(0, -k1), body = floor(S(1.8, E(bx, 37.4 - br * .5, 12, 6.2 + br * .5), fN, hN), 43.4), pw = ([x, y], r) => E(x, y, r, r), tipF = pw(fP(.4, -k0), 2.9), tipH = pw(hP(0, -k1), 3.2), bel = E(32, h(28, 33.6), 7, 4.2);
    const far = (f, t) => part(-1, 2.4, f, (x, y) => t(x, y) < 0 ? W : F, { dim: 1, ground: false, cast: false, shade: false });
    if (k > .8) { const [x, y] = hP(0, -k1); pads(a, Math.round(x), Math.round(y)); }
    const wear = { H: H.wear, N: { a: [29.4, 32.4], b: [33, 40.2], short: 1 }, B: { S: cloth(body, (x, y) => 31.6 - y), top: 0, bot: 42.6, cx: 34, view: 'lie', pack: [35, 36.6, 8, 7], cape: [[29.4, 32], [37, 31.6], [40, 39], [30, 40.6]] } };
    return { wear, parts: [skin(body, two((x, y) => tipF(x, y) < 0 || tipH(x, y) < 0 || bel(x, y) < 0), { at: [30, 36], contour: () => line(3) }), tl.ring, far(fore(4.4, 1 - k1), pw(fP(4.8, 1 - k1), 2.9)), far(hind(2.2, 2 - k0), pw(hP(2.2, 2 - k0), 3.2)), H.part], decals: a, shadow: [25, 44, 20, 2.2], ground: 43 };
  }

  // ---------- ขอมือ: นั่งหันข้าง หน้ามองผู้ชม ขาหน้าข้างใกล้ยกจากไหล่ งอศอก ยื่นอุ้งเท้าให้ · u = อุ้งเท้าขยับขึ้นลง (บวก = ลง) · tk 0–1 หางยังเก็บหลังตัว ----------
  function pawDog({ u = 0, wag = 0, tk = 0, br = 0, hx = 0, hy = 0, face: fc, fx }) {
    const a = [], low = clamp(u / 8, 0, 1), px = lerp(41.4, 36, low), py = 32.6 + u, H = headF(27 + hx, 20 + hy, { z: 2, face: { mouth: 'open', ...fc } }), tl = maki(11 + Math.round(wag + flick() + tk * 7), 36.4, tk > .3 ? -1 : 1.5, 1); tl.marks(a); a.push(...H.a); if (fx) fx(a);
    const body = S(3, E(19.6, 36.8, 7.6, 7.6), E(26.6, 31 - br * .4, 6.6 + br * .4, 7.4)), foot = E(22.8, 41.7, 3.5, 2.4), stand = S(1.2, C(30, 32, 30, 40.4, 3, 2.6), E(30.2, 41.5, 3, 2.5));
    const give = S(1, C(30.6, 32, 35.6 - low * 2, 34.6 + low * 2, 3, 2.4), C(35.6 - low * 2, 34.6 + low * 2, px - 1, py + .4, 2.4, 2.1), E(px, py, 3.4, 3.1)), chest = E(32, 30, 3.4, 5);
    const white = (x, y) => Math.hypot(x - px, y - py) < 3.7 || (y > SOCK && x > 27) || foot(x, y) < 0 || chest(x, y) < 0;
    [[0, 0], [1, 0], [2, 0], [3, 1], [4, 2], [4, 3]].forEach(([p, v]) => a.push([18 + p, 35 + v, line(3), 'fur'])); if (low < .6) a.push(...[[-1, 1], [-1, 2], [1, 1], [1, 2]].map(([u, v]) => [Math.round(px) + u, Math.round(py) + v, RAMP[W][4]]).filter(([x, y]) => give(x + .5, y + .5) < 0));
    const wear = { H: H.wear, N: neckF(H), B: { S: cloth(S(1, body, stand, give), x => x - 35, x => 14 - x), top: 0, bot: 39, cx: 31, view: 'side', pack: [20, 31.4, 10, 8], cape: [[19, 28.6], [31, 30.6], [27, 40.6], [14.6, 40.6], [13.6, 34]] } };
    return { wear, parts: [skin(floor(S(1, S(1.4, body, ...(tk < .5 ? [tl.root(14, 38.6)] : [])), stand, give, foot)), two(white), { at: [24, 34] }), tl.ring, H.part], decals: a, shadow: [23, 44.4, 16, 2.4], ground: 44 };
  }

  // ---------- ถูกอุ้มใต้อก (หันหน้า · เจ้าของเลือกแบบ ก 2026-12-23) ----------
  // th = มุมแกว่งรอบจุดจับ (27, 20) · fold 1 = เพิ่งยก เท้ายังแตะพื้น ตัวยังไม่ยืด (สั้นลง 8 px) · fall = ตกเร็ว ขากางหาพื้น · mood = หน้าตามร่าง 1–3 · kick = พายขาสลับข้าง
  const HOLDF = [{ ear: 0, face: { mouth: 'w' } }, { ear: .45, face: { look: [1, 0], mouth: 'dot' } }, { ear: .15, face: { mouth: 'w' } }, { ear: 0, face: { eye: 'happy', mouth: 'open' } }];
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
    tl.marks(dots); a.push(...dots, ...H.a);
    const front = { a: [18.8, 27.4], b: [35.2, 27.4] };
    return { wear: { H: H.wear, N: front, B: { S: on(torso), top: 25.6, bot: 39 + by, cx: 27, view: 'front', ...front, pack: [27, 30, 27, 11 + by * .4] } },
      parts: [skin(body, two((x, y) => pw(x, y) || sock(x, y) || bl(x, y)), { contour: () => line(3) }), H.part, tl.ring], decals: a, shadow: null, ground: 0 };
  }

  // ---------- ท่าเล่นของเล่น (เจ้าของเลือกแบบ ก คลาสสิก 2026-12-23) · mouth = จุดที่ฟันคาบของ ----------
  // เห็นจากด้านหลังตอนมุดเข้าบ้าน: ก้นกับหางม้วนอยู่หน้า หัวก้มอยู่อีกฝั่งเห็นแค่ใบหู ขาหลังก้าวสลับ
  function rearDog(f, duck) {
    const w = [.8, 0, -.8, 0][f], a = [], up = [[0, 1.6], [0, 0], [1.6, 0], [0, 0]][f], tl = maki(24 + Math.round(w), 25, 1.7, 1), hy = 22.6 + duck * 7;
    const bS = floor(S(3, E(24 + w * .6, 33.6, 10.6, 8.4), E(24 + w * .3, 28.6, 8.6, 5.6)), 41), leg = i => { const x = 24 + (i ? 5.6 : -5.6); return floor(S(1.2, C(x, 36, x, 40.4 - up[i], 3.4, 2.8), E(x, 41.5 - up[i], 3.2, 2.5))); };
    const all = S(1.6, bS, leg(0), leg(1)), rump = E(24 + w * .6, 36.6, 4.4, 5), sock = (x, y) => y > SOCK - up[x > 24 ? 1 : 0], O = s => [[24 + s * 8.6, hy - 4], [24 + s * 7.4, hy - 10], [24 + s * 2.8, hy - 6.6]];
    const back = part(-1.5, 7, (x, y) => smin(sdEll(x, y, 24, hy, 9.8, 7), Math.min(ear(x, y, ...O(1), 1.8), ear(x, y, ...O(-1), 1.8)), 1), F, { name: 'headBack', at: [24, 23], dim: 1, ground: false, contour: () => line(3) });
    tl.marks(a);
    return { wear: { back: 1, H: { T: (x, y) => [24 - x, y - hy - .8], sc: 1, eyes: [[-6, .6], [6, .6]], bow: [7.2, -7.2, .5] }, B: { S: cloth(bS, (x, y) => 26 - y), top: 25, bot: 38.4, cx: 60, view: 'side', pack: [24, 31.4, 12, 10], cape: [[17, 25.6], [31, 25.6], [34.4, 37.6], [13.6, 37.6]] } }, parts: [skin(all, two((x, y) => sock(x, y) || rump(x, y) < 0), { contour: (x, y) => y > 39 ? RAMP[W][4] : line(3) }), back, tl.ring], decals: a, shadow: [24, 44.4, 13, 2.2], ground: 44 };
  }
  // เดินเข้าหาผู้ชม: หัวก้มลอดประตู (low) แล้วเงยขึ้น ขาหน้าก้าวสลับ
  function frontDog({ f, low, wag, hx = 0, eye = 'open', mouth: mo = 'open', tailX }) {
    const up = [[1.8, 0], [0, 0], [0, 1.8], [0, 0]][f % 4], a = [], H = headF(24 + hx, 21 + low, { z: 2, ear: low > 4 ? .25 : 0, lx: Math.sign(hx), face: { mouth: mo, eye } }), dots = [], tl = maki(tailX ?? 38 + wag, 27, -.5, -1); tl.marks(dots); a.push(...H.a);
    const bS = floor(S(3, E(24, 31.4, 8.8, 7.6), E(24, 34.4, 8.8, 5.2)), 40), legX = i => 24 + (i ? 4 : -4), leg = i => floor(S(1.2, C(legX(i), 34, legX(i), 40.4 - up[i], 3, 2.6), E(legX(i), 41.5 - up[i], 3.2, 2.5)));
    const all = S(1.4, bS, leg(0), leg(1)), chest = E(24, 32.6, 5, 7.4);
    return { mouth: [H.hx + 1, H.hy + 7.4], wear: { H: H.wear, N: neckF(H), B: { S: bS, top: 28, bot: 38.2, cx: 24, view: 'front', a: [16.4, 30.6], b: [31.6, 30.6], pack: [24, 30.6, 26, 9] } }, parts: [skin(all, two((x, y) => y > SOCK - up[x > 24 ? 1 : 0] || chest(x, y) < 0), { contour: soft }), H.part, tl.ring], decals: [...dots, ...a], shadow: [24, 44.4, 13, 2.2], ground: 44 };
  }
  // โผล่หน้าออกจากบ้าน: คอพาดธรณีประตู อุ้งเท้าวางหน้าอก ตัวอยู่ข้างใน
  function denDog({ hy, br, ...o }) {
    const a = [], H = headF(24, 29 + (hy || 0), { z: 2, ...o }), bS = floor(E(24, 37 - (br || 0), 10.6, 7), 42.6); a.push(...H.a); if (o.fx) o.fx(a);
    return { wear: { H: H.wear, N: { a: [15.8, 38.8], b: [32.2, 38.8], short: 1 }, B: { S: bS, top: 28, bot: 41.6, cx: 24, view: 'front', a: [16, 36], b: [32, 36], pack: [24, 33, 25, 9] } }, crown: [24, 13 + (hy || 0)], parts: [skin(bS, two((x, y) => E(24, 38, 6, 6)(x, y) < 0), { contour: () => line(3) }), H.part, paw(17.4, 2.3), paw(30.6, 2.31)], decals: a, shadow: null, ground: 43 };
  }

  // ---------- เดิน 8 ทิศ (เจ้าของสั่ง 2026-12-28 · คำตัดสินท้าย docs/PET_PIXEL.md) ----------
  // เดินซ้ายขวาใช้ท่าเดิม (sideDog) · เพิ่มหน้าตรง southDog หลังตรง northDog เฉียงหน้า seDog เฉียงหลัง neDog · จังหวะก้าวชุดเดียวกับเดินข้าง · G = [หน้าขวา หน้าซ้าย หลังขวา หลังซ้าย] ของตัวหมา
  // ขา: โคน (sx, sy) · (x, y) กลางเท้าตอนก้าวไปครึ่งทาง · g = step8 [ระยะไปหน้า, ยก] · v = [ข้าง, ลึก] เท้าเลื่อนบนจอกี่ส่วนของระยะก้าว (น้อยกว่า 1 ขาสั้นจึงไม่ยืดหด) เท้าขึ้นลงบนจอไม่เกิน 2 จุด · ปัดเป็นพิกเซลเต็ม ทรงเท้าจึงเหมือนกันทุกเฟรม
  const VS = .4, VD = [.8, .25], STAND = [0, 0, 0, 0].map(() => [0, 0]);
  const legV = (sx, sy, x, y, [d, up], v) => { const px = x + Math.round(d * v[0] - .01), py = y + Math.max(-1, Math.round(d * v[1]) - Math.round(up)); return { px, py, sdf: S(1.2, C(sx, sy, px, py - 1.2, 3, 2.6), E(px, py, 3.1, 2.4)), sock: (u, w) => w > py - 1.5 && Math.abs(u - px) < 4 }; };
  const nearV = (bS, L, white, wide) => { const mat = (x, y) => white(x, y) < 0 || L.some(q => q.sock(x, y) && q.sdf(x, y) < 1); return skin(floor(S(1.4, bS, ...L.map(q => q.sdf))), two(mat), { wide, contour: (x, y) => mat(x, y) ? creamLine() : line(3) }); };
  const farV = (q, z = -1) => part(z, 2.9, floor(q.sdf), (x, y) => q.sock(x, y) ? W : F, { dim: 1, ground: false, skipUp: true, shade: false, cast: false, contour: (x, y) => q.sock(x, y) ? creamLine() : line(3) });
  // เดินเข้าหาคนดู: หางม้วนอยู่ตรงกับตัว จึงซ่อนหลังหัวกับตัวพอดี (เจ้าของ 2026-12-30 "ทำให้หางมันตรงกับตัว")
  function southDog({ G = STAND } = {}) {
    const a = [], H = headF(24, 22, { z: 2 }), v = [0, VS], bS = floor(S(3, E(24, 31.6, 8.8, 7.4), E(24, 34.4, 9.2, 5.2)), 40), tl = maki(24, 27, -2, 1); a.push(...H.a);
    const body = nearV(bS, [legV(20, 34, 20, 40.5, G[0], v), legV(28, 34, 28, 40.5, G[1], v)], bibF(24, 32, 5.4, 5, bS), -1.4);
    return { wear: { H: H.wear, N: neckF(H), B: { S: bS, top: 28, bot: 38.2, cx: 24, view: 'front', a: [16.4, 30.6], b: [31.6, 30.6], pack: [24, 30.6, 26, 9] } }, parts: [body, H.part, farV(legV(21, 35, 21, 39, G[2], v)), farV(legV(27, 35, 27, 39, G[3], v)), tl.ring], decals: a, shadow: [24, 44.4, 13, 2.2], ground: 44 };
  }
  // เดินออกไป: ก้นกับหางม้วนอยู่กลางตัวใกล้ตา หัวอยู่ไกลโผล่เหนือหลัง
  // หัวเห็นจากหลัง · side = หันไปทางขวา เห็นแก้มกับปลายปากข้างเดียว
  const headB = (H, z, side) => { const mz = E(H.hx + 11, H.hy + 3.8, 2.6, 2.2); return part(z, 8.5, side ? (x, y) => smin(H.part.sdf(x, y), mz(x, y), 1.6) : H.part.sdf, side ? two((x, y) => x > H.hx + 7 && y > H.hy + 4.2) : F, { name: 'headBack', at: [H.hx, H.hy + .4], contour: () => line(3) }); };
  const backH = (x0, y0) => ({ T: (x, y) => [x0 - x, y - y0 - .4], sc: 1, eyes: [[-6, .6], [6, .6]], bow: [7.2, -7.2, .5] }); // ช่อง wear.H ของหัวที่เห็นจากหลัง
  function northDog({ t = 0, G = STAND } = {}) {
    const a = [], w = Math.round(wv(t)), v = [0, -VS], H = headF(24, 22), bS = floor(S(3, E(24, 34.2, 11.2, 7.4), E(24, 29.6, 8.8, 6)), 40.4), tl = maki(24 + w, 29.4, 3, 1, true); tl.marks(a);
    const body = nearV(bS, [legV(29.2, 36, 29, 40.5, G[2], v), legV(18.8, 36, 19, 40.5, G[3], v)], E(24, 37.6, 3.8, 4));
    return { wear: { back: 1, nape: 1, N: { a: [16.6, 26.2], b: [31.4, 26.2], short: 1 }, H: backH(24, 22), B: { S: cloth(bS, (x, y) => 26 - y), top: 25, bot: 38.4, cx: 60, view: 'side', pack: [24, 31.4, 12, 10], cape: [[17, 25.6], [31, 25.6], [34.4, 37.6], [13.6, 37.6]] } }, parts: [headB(H, -1.5), body, farV(legV(27, 35, 27, 39, G[0], v), -1.6), farV(legV(21, 35, 21, 39, G[1], v), -1.6), tl.ring], decals: a, shadow: [24, 44.4, 13, 2.2], ground: 44 };
  }
  // เฉียงเข้าหาคนดู (วาดหันขวา): อกกับหัวอยู่ใกล้ตา ก้นอยู่ไกล หางม้วนโผล่เหนือสะโพก
  function seDog({ t = 0, G = STAND } = {}) {
    const a = [], v = VD, H = headF(28, 23, { z: 2, lx: 2 }), hp = [17, 32.8], ch = [25.6, 33], bS = floor(S(3, E(hp[0], hp[1], 8.8, 7), E(ch[0], ch[1], 8, 7.2)), 40.2), tl = maki(13.4 + Math.round(wv(t)), 23, 1.7, 1); tl.marks(a); a.push(...H.a);
    const body = nearV(S(2.4, bS, tl.root(12.6, 30.6)), [legV(23.6, 35, 23, 41.4, G[0], v), legV(12.6, 34.6, 12, 40.5, G[2], v)], E(28.6, 33.4, 4.6, 5.4));
    return { wear: { H: H.wear, N: neckF(H), B: { S: cloth(bS, above([9.2, 38], [11.8, 24])), top: 30, cut: 0, bot: 38.2, cx: 28.6, view: 'side', pack: [15.8, 29, 10, 8], cape: [[H.hx - 8.4, 31], [14, 26.4], [9.6, 37.4], [22, 37.8], [27.4, 34.8]] } }, parts: [body, H.part, farV(legV(29.6, 35, 30, 40.4, G[1], v)), farV(legV(18.4, 35, 19, 39.5, G[3], v)), tl.ring], decals: a, shadow: [22.5, 44.4, 14.5, 2.3], ground: 44 };
  }
  // เฉียงออกไป (วาดหันขวา): ก้นกับหางอยู่ใกล้ตา หัวอยู่ไกลมุมขวาบน เห็นแก้มกับปลายปากข้างเดียว
  function neDog({ t = 0, G = STAND } = {}) {
    const a = [], v = [VD[0], -VD[1]], H = headF(27, 22, { lx: 2 }), hp = [17.4, 34], ch = [25.6, 31.6], bS = floor(S(3, E(hp[0], hp[1], 9.6, 7.2), E(ch[0], ch[1], 7.6, 6.8)), 40.4), tl = maki(15.4 + Math.round(wv(t)), 26.6, 3, 1, true); tl.marks(a);
    const body = nearV(bS, [legV(21.4, 36, 21, 41.4, G[2], v), legV(12.6, 36, 13, 40.5, G[3], v)], E(15, 36.8, 3.2, 3.8));
    return { wear: { back: 1, nape: 1, N: { a: [20.4, 26], b: [32.6, 27], short: 1 }, H: backH(27, 22), B: { S: cloth(bS, (x, y) => 26 - y), top: 25, bot: 38.4, cx: 60, view: 'side', pack: [17, 32, 12, 10], cape: [[17, 25.8], [31.4, 27], [26.6, 37.8], [7.4, 37.4], [9.4, 29]] } }, parts: [headB(H, -1.5, 1), body, farV(legV(29.2, 35, 29, 40.4, G[0], v), -1.4), farV(legV(24, 35, 24, 39.5, G[1], v), -1.6), tl.ring], decals: a, shadow: [22.5, 44.4, 14.5, 2.3], ground: 44 };
  }

  // ภาพคั่นตอนเลี้ยวระหว่างมุมข้างกับมุมเฉียง (ปากชิบะยื่น หัวสองมุมนี้ห่างกัน 5.5 จุด): ตัวหันข้างแล้ว หัวยังหันหาคนดู (หน้าเดียวกับ tqR) หรือยังหันออกไป (back)
  function halfDog({ t = 0, G, back } = {}) {
    const x = back ? 30 : 31, p = sideDog({ G, tw: Math.round(wv(t)), front: { x, y: 22, lx: 2 } }); if (!back) return p;
    return { ...p, wear: { ...p.wear, back: 2, nape: 1, N: { ...p.wear.N, short: 1 }, H: backH(x, 22) }, parts: p.parts.map(q => q.name === 'head' ? headB(headF(x, 22, { lx: 2 }), 1.8, 1) : q), decals: p.decals.filter(d => d[3] === 'tail') };
  }

  // ---------- ท่าทั้งหมด: def(ชื่อ, [ms ต่อเฟรม], (t 0–1, เฟรม) → รูปทรง) ----------
  const poses = {}, dur = {}, EV = (n, ms) => Array(n).fill(ms), def = (k, d, fn) => { dur[k] = d; const n = d.length; poses[k] = f => { const i = ((f % n) + n) % n; return fn(i / n, i, n); }; };
  const key = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) { const [a, u] = K[i - 1], [b, v] = K[i]; if (t <= b) return lerp(u, v, ez((t - a) / (b - a || 1))); } return K[K.length - 1][1]; };
  const arcs = (a, o) => { put(a, 5, 14 + o, [[1, 0], [0, 1], [0, 2], [1, 3]], FX); put(a, 41, 15 - o, [[0, 0], [1, 1], [1, 2], [0, 3]], FX); };
  const quest = (a, x, y) => put(a, x, y, [[1, 0], [2, 0], [0, 1], [3, 1], [3, 2], [2, 3], [2, 5]], GOLD);
  const zzz = (a, t, x = 31, y = 15) => { const u = t * 1.25; if (u < 1) zz(a, x + Math.round(u * 6), y - Math.round(u * 9), u > .5); };
  const fast = f => [0, 1, 1, 0, -1, -1][f % 6], full = f => [0, 1, 2, 1, 0, -1, -2, -1][f % 8];

  const HALF = .65; // หูพับครึ่ง: กางเลยยอดหัวลงไป หัวจึงมน ไม่เป็นกล่อง (เจ้าของเลือก "ข กางออกข้าง" 2026-12-25)

  // ---- นั่ง ----
  def('sit', EV(20, 160), t => sitDog({ br: breath(t), wag: wv(t) * 1.2 }));
  def('think', EV(16, 150), (t, f) => sitDog({ br: breath(t), th: .1, earR: .12, face: { look: [1, -1], mouth: 'dot', eye: f === 10 ? 'line' : 'open' }, fx: a => { const n = Math.min(3, 1 + (f >> 2)); for (let i = 0; i < n; i++) put(a, [39, 42, 44][i], [12, 8, 4][i], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], i === 2 && f > 11 ? GOLD : FX); } }));
  def('read', EV(20, 150), (t, f) => sitDog({ legs: 'book', br: breath(t), turnPage: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 4, 7, 4, 1, 0][f], face: { eye: f === 9 ? 'line' : 'low', look: [f < 3 ? 0 : f < 8 ? 1 : f < 13 ? 0 : f < 16 ? 1 : 0, 0], mouth: 'dot' }, fx: a => { put(a, 20, 36, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], '#e9f6f4'); put(a, 20, 38, [[0, 0], [1, 0], [2, 0]], '#e9f6f4'); } }));
  def('sad', EV(20, 150), (t, f) => sitDog({ br: breath(t), hy: f > 7 && f < 14 ? 2 : 1, ear: 1.1, face: { eye: f === 16 ? 'line' : 'low', mouth: 'sad', extra: (a, X, Y) => { const d = Math.floor(t * 10) % 5; a.push([X - 7, Y + 4 + d, TEAR]); if (d) a.push([X - 7, Y + 3 + d, TEAR]); if (d > 1) a.push([X + 6, Y + 2 + d, TEAR]); } } }));
  // สัปหงก: ตาค่อยๆ หรี่ คอตกทีละนิด แล้วสะดุ้งเงยขึ้น
  const DZ = [['low', 0, 300], ['sm', 0, 260], ['line', 0, 240], ['sm', 0, 240], ['sm', 1, 260], ['line', 1, 260], ['line', 1, 280], ['line', 2, 300], ['line', 2, 300], ['line', 3, 320], ['line', 3, 340], ['line', 3, 340], ['line', 4, 360], ['line', 4, 200], ['sm', 2, 60], ['open', 0, 220], ['open', 0, 320], ['line', 0, 130], ['low', 0, 340]];
  def('doze', DZ.map(q => q[2]), (t, f) => { const [e, hy] = DZ[f]; return sitDog({ br: breath(t * 2), hy, ear: hy / 4 * HALF, face: { eye: e }, fx: a => { if (f > 6 && f < 13) zz(a, 39 + (f > 9 ? 1 : 0), 13 - (f - 6), f > 9); } }); });
  def('eat', EV(18, 130), (t, f) => { const c = f > 13, chew = [4, 4, 3, 3][f % 4]; return sitDog({ legs: 'bowl', hy: c ? 2 : chew, wag: full(f), food: 1 - t * .5, face: { eye: 'happy', mouth: c ? (f % 2 ? 'lick' : 'w') : f % 4 > 1 ? 'flat' : 'w' }, fx: a => { if (f > 3 && f < 11) heart(a, 39 + (f > 7 ? 1 : 0), 14 - Math.floor((f - 3) * .8)); } }); });
  def('shy', EV(16, 140), (t, f) => sitDog({ legs: 'cover', hy: 1, br: breath(t), ear: .6, lift: f % 8 < 4 ? 0 : -.4, lx: f > 4 && f < 13 ? 1 : 0, face: { eye: f === 3 || f === 13 ? 'line' : f > 7 && f < 12 ? 'open' : 'low', mouth: 'none', shy: true } }));
  // สงสัย: เอียงหัวฟัง ค้างนิ่ง กะพริบตา (หมาจริงเอียงข้างเดิมเสมอ)
  def('curious', [120, 80, 70, 70, 90, 150, 160, 160, 90, 160, 160, 160, 160, 110, 90, 90], (t, f) => sitDog({ th: [0, .06, .12, .2, .26, .24, .24, .24, .24, .24, .24, .24, .24, .2, .12, .05][f], wag: f > 8 && f < 13 ? fast(f) : 0, earR: f > 5 && f < 8 ? .2 : 0, face: { mouth: 'dot', eye: f === 8 ? 'line' : 'open' }, fx: a => { if (f > 3 && f < 14) quest(a, 40, f % 6 < 3 ? 3 : 2); } }));
  def('birdwatch', EV(16, 120), (t, f) => sitDog({ hy: -2, wag: fast(f), lx: f > 2 && f < 13 ? 1 : 0, face: { look: [0, -1], mouth: f % 8 < 3 ? 'open' : 'w' } }));
  // เกาหูด้วยขาหลัง ราว 4 ครั้งต่อวินาที: หัวนิ่ง ขยับเฉพาะแข้งกับเท้า แล้วพักเท้ายิ้ม
  const SCR = (r, up, rest) => sitDog({ legs: 'scratch', r, up, tk: Math.min(1, r * 1.6), th: .12 * r, hy: Math.round(r), earR: .55 * r, face: { eye: r < .6 ? 'open' : rest ? 'happy' : 'line' }, fx: a => { if (r > .95 && !rest) put(a, 43, 17 + Math.round(up), [[0, 0], [1, -1], [1, 3], [2, 4]], FX); } });
  def('groom', [...EV(20, 60), 160, 240, 240], (t, f) => f < 20 ? SCR(1, [0, 1.4, 0, -1.4][f % 4]) : SCR(1, 1.4, 1));
  // 柴ドリル: หัวหมุนไปมาราว 4.5 รอบต่อวินาที แก้มพลิ้วตามหลัง ตัวกับหางตามทีหลัง แล้วนิ่ง
  const DRL = [0, .5, 0, -.8, 0, 1, 0, -1, 0, 1, 0, -1, 0, .7, 0, -.4, 0, 0, 0, 0];
  def('groomLeg', [100, 60, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 60, 65, 75, 90, 160, 120, 240], (t, f) => { const s = DRL[f], p = f ? DRL[f - 1] : 0, on = f > 0 && f < 16, v = Math.abs(p) > .3 && !s; return sitDog({ hy: on ? 1 : 0, lx: Math.round(s * 2), bx: Math.round((f > 1 ? DRL[f - 2] : 0) * .6), wag: f > 2 && on ? -DRL[f - 2] * 1.4 : 0, flapL: s > .3 ? 2.6 * s : v && p > 0 ? 1.6 : 0, flapR: s < -.3 ? -2.6 * s : v && p < 0 ? 1.6 : 0, earL: on ? .35 + s * .35 : 0, earR: on ? .35 - s * .35 : 0, face: { eye: on ? 'chev' : f === 18 ? 'line' : 'open', mouth: on ? 'flat' : 'w' }, fx: a => { if (f > 3 && f < 14) put(a, 0, 0, f % 4 < 2 ? [[5, 15], [3, 18], [5, 22], [43, 12], [45, 15], [44, 19]] : [[4, 12], [2, 15], [3, 19], [42, 15], [44, 18], [42, 22]], FX); } }); });
  const PW = [6, 3, 0, -1, 0, 0, 0, -1, -2, -1, 0, 0, 0, 0, 2, 5];
  def('paw', [80, 80, 90, 110, 120, 200, 120, 90, 110, 90, 160, 160, 160, 120, 90, 90], (t, f) => pawDog({ u: PW[f], wag: fast(f), br: breath(t), fx: a => { if (f > 2 && f < 14) sparkle(a, 43, f % 6 < 3 ? 18 : 17); } }));
  // ถูกลูบ: หูลู่ข้างแบบสบายใจ เคลิ้มเอนหาเบาๆ หางกระดิกเร็ว
  def('pet', EV(16, 90), (t, f) => sitDog({ br: breath(t), th: wv(t) * .1, ear: .8, wag: full(f), face: { eye: 'chev', mouth: 'open' }, fx: a => arcs(a, f % 8 < 4 ? 0 : 1) }));
  // งอน: เบือนหน้าหนี ตาครึ่งปิด หางนิ่ง (ไม่ขู่ ไม่แยกเขี้ยว)
  def('annoyed', EV(14, 110), (t, f) => sitDog({ br: breath(t), lx: -Math.round(key(t, [[0, 0], [.2, 2], [1, 2]])), ear: HALF, face: { eye: f === 8 ? 'line' : 'half', mouth: 'flat' }, fx: a => { if (f > 3 && f < 9) put(a, 4 - (f > 6 ? 1 : 0), 27, [[1, 0], [0, 1], [2, 2]], FX); } }));
  def('lash', EV(12, 100), (t, f) => sitDog({ lx: Math.round(wv(t) * 2), ear: .9, face: { eye: 'half', mouth: 'sad' }, fx: a => { if (f % 6 < 3) put(a, 0, 0, [[4, 16], [3, 18], [43, 16], [44, 18]], FX); } }));
  const SB = ['open', 'open', 'low', 'sm', 'line', 'line', 'line', 'sm', 'low', 'low', 'sm', 'line', 'sm', 'open'];
  def('slowBlink', [260, 200, 130, 130, 260, 700, 260, 140, 160, 260, 130, 420, 160, 320], (t, f) => sitDog({ br: breath(t), wag: f > 3 && f < 10 ? 1 : 0, face: { eye: SB[f] } }));
  const YW = [['low', 'w', 0, 0], ['sm', 'dot', 0, .1], ['line', 'y1', 0, .3], ['line', 'y1', -1, .5], ['line', 'yawn', -1, .7], ['line', 'yawn', -1, .8], ['line', 'yawn', -1, .8], ['line', 'yawn', -1, .7], ['line', 'y1', 0, .5], ['line', 'dot', 0, .3], ['sm', 'w', 0, .15], ['line', 'lick', 0, .1], ['sm', 'w', 0, 0], ['open', 'w', 0, 0]];
  def('yawn', [180, 130, 100, 110, 120, 420, 300, 130, 110, 160, 150, 160, 120, 240], (t, f) => { const [e, m, hy, ear] = YW[f]; return sitDog({ br: f > 2 && f < 8 ? 1 : 0, hy, ear, face: { eye: e, mouth: m } }); });
  // ตกใจ: ย่อ เด้งลอย ลงพื้น แล้วจ้องนิ่ง มองซ้ายขวา คลายตัว
  const ST_ = [[0, .3, .5, 'round', 50], [-2, 0, .9, 'round', 60], [-3, 0, 1, 'round', 90], [-2, 0, 1, 'round', 50], [0, .6, 1, 'round', 110], [0, 0, .9, 'round', 460], [0, 0, .8, 'round', 260, -1], [0, 0, .8, 'round', 260, 1], [0, 0, .5, 'open', 200], [0, 0, .2, 'line', 130], [0, 0, 0, 'open', 300]];
  def('startle', ST_.map(q => q[4]), (t, f) => { const [dy, sq, ear, eye, , lx = 0] = ST_[f]; return sitDog({ dy, sq, ear, lx, face: { eye, mouth: 'dot' }, fx: (a, by) => { if (f > 0 && f < 6) { put(a, 40, 3, [[0, 0], [0, 1], [0, 2], [0, 4], [1, 0], [1, 1], [1, 2], [1, 4]], GOLD); if (f < 4) put(a, 0, by, [[5, 14], [6, 15], [3, 19], [4, 19], [43, 14], [42, 15], [44, 19], [45, 19]], FX); } } }); });
  poses.land = f => sitDog({ sq: [.9, .3][f], ear: [.7, .3][f], face: { eye: f ? 'open' : 'line', mouth: 'dot' } });
  poses.hang = (f, th = 0, fold = 0, mood = 0, kick = 0) => holdDog({ fall: f, th, fold, mood, kick });

  // ---- ลูกเล่นใหม่ ----
  // เอียงหัวฟังทั้งสองข้าง ช้าๆ มีจังหวะหยุดคิด
  const TL = [0, .1, .2, .26, .24, .24, .24, .24, .16, .06, -.06, -.16, -.26, -.24, -.24, -.24, -.24, -.16, -.06, 0];
  def('tilt', [140, 70, 70, 100, 180, 200, 200, 160, 70, 70, 70, 70, 100, 180, 200, 200, 160, 80, 80, 160], (t, f) => sitDog({ th: TL[f], wag: f > 12 && f < 18 ? fast(f) : 0, face: { mouth: 'dot', eye: f === 9 ? 'line' : 'open' }, fx: a => { if (f > 2 && f < 9) quest(a, 41, 3); if (f > 12 && f < 18) quest(a, 4, 3); } }));
  // จาม: คันจมูก …ฮะ …ฮะ ชิ้ว หัวพุ่งลงทั้งก้อน แล้วงงๆ
  const SNZ = [['open', 'dot', 0, 0, 200], ['sm', 'dot', 0, .1, 160], ['line', 'y1', 0, .2, 200], ['sm', 'dot', 0, .15, 120], ['line', 'y1', -1, .3, 140], ['line', 'y1', -1, .4, 280], ['chev', 'flat', 1, .6, 50, 1], ['chev', 'flat', 3, .8, 90, 1], ['chev', 'flat', 3, .8, 130, 2], ['chev', 'flat', 2, .6, 150, 3], ['line', 'dot', 1, .3, 160], ['open', 'dot', 0, .1, 260], ['line', 'lick', 0, 0, 160], ['open', 'w', 0, 0, 240]];
  def('achoo', SNZ.map(q => q[4]), (t, f) => { const [eye, mo, hy, ear, , hit] = SNZ[f]; return sitDog({ hy, ear, sq: hit ? .2 : 0, br: f === 4 || f === 5 ? 1 : 0, wag: hit ? 1 : 0, face: { eye, mouth: mo }, fx: (a, by, H) => { if (hit) { const d = hit - 1, y = H.hy + 6; for (const s of [-1, 1]) for (const [u, v, n] of [[16, -1, 2], [16, 2, 3], [15, 5, 2]]) for (let i = 0; i < n; i++) a.push([Math.round(24 + s * (u + d * 1.4 + i) - (s < 0 ? 1 : 0)), Math.round(y + v), FX]); } } }); });
  // กิ่งไม้ มีใบสองใบที่ปลายขวา · x y = กลางปาก
  const twig = (x, y) => { const rod = S(.6, C(x - 11.6, y + 1.8, x - 7, y + 1, .95), C(x - 7, y + 1, x + 8, y + 1, .95), C(x + 8, y + 1, x + 13.4, y, .95)), leaf = (u, v) => Math.min(sdEll(u, v, x + 14.6, y - 2.8, 1.6, 2.1), sdEll(u, v, x + 16.8, y + .6, 2, 1.4));
    return part(2.9, 1.4, (u, v) => Math.min(rod(u, v), leaf(u, v)), (u, v) => leaf(u, v) < rod(u, v) ? 'dgLeaf' : 'dgTwig', { name: 'twig', soft: 0, ground: false, cast: false, shade: false, contour: false }); };
  // คาบกิ่งไม้มาอวด: ก้มลงคาบ เงยขึ้นยิ้ม หางกระดิก
  const SHW = [0, 2, 4, 6, 6, 4, 2, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 3, 5, 6, 4, 2];
  def('show', [120, 80, 80, 120, 140, 80, 70, 80, 110, ...EV(9, 100), 90, 80, 90, 130, 80, 80], (t, f) => sitDog({ hy: SHW[f], wag: f > 6 && f < 19 ? full(f) : 0, th: f > 9 && f < 14 ? .1 : f > 13 && f < 18 ? -.1 : 0, face: { eye: SHW[f] > 2 ? 'low' : f > 8 && f < 18 ? 'happy' : 'open', mouth: f > 3 && f < 21 ? 'twig' : 'w' }, more: (parts, a, H) => { if (f > 3 && f < 21) parts.push(twig(H.hx, Math.round(H.hy + .4) + 7)); }, fx: a => { if (f > 8 && f < 18) { sparkle(a, 5, f % 6 < 3 ? 15 : 13); sparkle(a, 41, f % 6 < 3 ? 11 : 13); } } }));
  // 柴尻: นั่งหันหลัง หางม้วนกระดิก หันมามองข้ามไหล่
  def('shiri', EV(28, 120), (t, f) => backDog({ br: breath(t * 2), look: f < 11 || f > 24 ? 0 : f === 11 || f === 24 ? .15 : f === 12 || f === 23 ? .55 : 1, ear: 0, earL: f > 3 && f < 6 ? .4 : 0, wag: f > 12 && f < 24 ? full(f) : f > 6 && f < 9 ? 1 : 0, face: { eye: f === 15 ? 'line' : 'open', mouth: 'w' }, fx: a => { if (f > 15 && f < 23) heart(a, 38, 14 - ((f - 15) >> 1)); } }));

  // ---- นอน ----
  def('bask', EV(20, 180), t => lieDog({ br: breath(t), up: 3, wag: 0, face: { eye: 'line' } }));
  def('curl', EV(20, 165), t => lieDog({ br: breath(t), face: { eye: 'line', mouth: lib.IDLE === 'dream' ? 'dot' : 'w' }, fx: a => zzz(a, t) }));
  def('coil', EV(20, 175), t => ballDog({ br: breath(t), fx: a => zzz(a, t, 30, 14) }));
  def('sploot', EV(20, 175), t => lieDog({ br: breath(t), sp: 1, ear: .3, tw: .2, face: { eye: 'line' }, fx: a => zzz(a, t) }));
  const JB = { joy: true, mouth: 'open' };
  def('belly', EV(20, 130), (t, f) => bellyDog({ br: breath(t), kick: [f > 3 && f < 8 ? 1 : 0, f > 10 && f < 16 ? 1 : 0], face: JB, fx: a => { const u = (t * 1.3) % 1; if (u < .8) heart(a, 30, 17 - Math.round(u * 9)); } }));
  // ท่าเชื่อมตอนนอน
  const LI = [.1, .25, .42, .58, .72, .85, .95, 1];
  def('lieIn', [80, 80, 80, 80, 80, 90, 100, 140], (t, f) => lieDog({ k: LI[f], up: 3, keep: 1, face: { eye: f < 5 ? 'open' : 'low' } }));
  def('lieC', [140, 140, 180], (t, f) => lieDog({ up: 2 - f, keep: 1, face: { eye: ['sm', 'line', 'line'][f] } }));
  def('coilIn', EV(6, 110), (t, f) => ballDog({ k: (f + 1) / 6 }));
  def('splIn', EV(4, 110), (t, f) => lieDog({ up: 3 - f, keep: 1, sp: [.3, .55, .8, 1][f], ear: f * .1, face: { eye: f < 2 ? 'low' : 'sm' } }));
  const FL = [() => sitDog({ sq: .6, hx: -1, face: { eye: 'happy' }, ear: .1 }), () => lieDog({ k: .35, up: 3, keep: 1, face: { eye: 'happy' } }), () => lieDog({ k: .7, up: 2, keep: 1, face: { eye: 'happy' } }), () => lieDog({ up: 0, keep: 1, ear: .2, face: { eye: 'chev' } }), () => bellyDog({ k: .15, br: -.6, ear: .3, face: JB }), () => bellyDog({ k: .5, ear: .25, face: JB }), () => bellyDog({ k: .85, ear: .15, face: JB }), () => bellyDog({ k: 1.12, face: JB }), () => bellyDog({ face: JB })];
  def('rollIn', [90, 80, 80, 90, 80, 80, 80, 90, 110], (t, f) => FL[f]());

  // ---- เล่นของเล่น บ้าน ถังน้ำ ----
  def('rear', EV(8, 130), (t, f) => rearDog(f % 4, f > 3 ? 1 : 0)); def('out', EV(6, 140), (t, f) => frontDog({ f, low: [7, 7, 5, 2, 0, 0][f], wag: fast(f) }));
  def('den', EV(20, 220), (t, f) => denDog({ br: breath(t * 2) * .8, face: { look: [f > 4 && f < 9 ? 1 : f > 13 && f < 18 ? -1 : 0, 0], mouth: 'w' } }));
  def('denZ', EV(20, 170), t => denDog({ hy: 1, br: breath(t), ear: .1, face: { eye: 'line', mouth: 'dot' }, fx: a => { const z = []; zzz(z, t, 34, 12); a.push(...z.map(([x, y]) => [x, y, '#fff4e2'])); } }));
  def('denHi', EV(12, 90), (t, f) => denDog({ hy: f % 6 < 3 ? 0 : -1, ear: HALF, face: { eye: 'happy', mouth: 'open' } }));
  def('denYawn', dur.yawn, (t, f) => { const [e, m, hy, ear] = YW[f]; return denDog({ hy, ear, face: { eye: e, mouth: m } }); });
  def('denMad', EV(12, 120), (t, f) => denDog({ ear: HALF, lx: -Math.round(key(t, [[0, 0], [.2, 2], [1, 2]])), face: { eye: f === 7 ? 'line' : 'half', mouth: 'flat' } }));
  def('denSlow', dur.slowBlink, (t, f) => denDog({ br: breath(t), face: { eye: SB[f] } }));
  def('bath', EV(16, 140), (t, f) => denDog({ hy: f > 5 && f < 13 ? 1 : 0, ear: HALF, face: { eye: 'happy', mouth: 'open' } })); def('bathZ', EV(20, 170), (t, f) => denDog({ hy: f > 6 && f < 16 ? 1 : 0, ear: HALF, face: { eye: 'line', mouth: 'w' } }));

  // ---- มุมข้าง ----
  const LEGS = f => [-.25, -.75, 0, -.5].map(d => step8(f / 8 + d));
  def('standR', EV(20, 160), t => sideDog({ br: breath(t), tw: wv(t) * 1.2 }));
  def('walkR', EV(16, 83), (t, f) => sideDog({ G: LEGS(f), tw: Math.round(wv(t)) }));
  def('walkUpR', EV(16, 83), (t, f) => sideDog({ G: LEGS(f), tw: full(f), head: { dy: -1 } }));
  for (const [d, fn] of [['S', southDog], ['N', northDog], ['SR', seDog], ['NR', neDog], ['HR', halfDog], ['BR', o => halfDog({ ...o, back: 1 })]]) { def('walk' + d, EV(16, 83), (t, f) => fn({ t, G: LEGS(f) })); def('stand' + d, [160], () => fn({})); }
  def('fetchR', EV(16, 45), (t, f) => sideDog({ G: LEGS(f), tw: full(f), head: { dy: -1, e: 'happy' } }));
  def('runR', EV(6, 60), (t, f) => { const R = RUN[f]; return sideDog({ G: R.L, by: R.by, e: R.e, head: { eb: .45, dy: R.by === -2 ? 1 : 0 }, fx: a => { if (f === 2 || f === 3) put(a, 0, 36, [[0, 0], [1, 0], [2, 0], [1, 3], [2, 3], [3, 3]], FX); if (f === 1) put(a, 5, 42, [[0, 0], [1, -1], [2, 0]], lib.DUST()); } }); });
  // เบรก: เท้าหน้ายันพื้น ตัวเอนหลัง → ตั้งหลัก · เฟรม 2 = ย่อก่อนออกวิ่ง
  def('brkR', [70, 70, 70], (t, f) => sideDog([{ G: [[3, 0], [2.4, 0], [2, 0], [1.4, 0]], e: .4, head: { dx: -1, eb: .3 }, fx: a => put(a, 40, 43, [[0, 0], [2, -1], [3, 0]], lib.DUST()) }, { G: [[1.4, 0], [1, 0], [1, 0], [.6, 0]], head: { eb: .1 } }, { G: [[-1, 0], [-.6, 0], [1.6, 0], [1, 0]], e: -.8, chest: .8, head: { dy: 1, eb: .3 } }][f]));
  def('sniffR', EV(12, 110), (t, f) => sideDog({ chest: 2, tw: fast(f), head: { dx: 1, dy: f % 6 < 3 ? 9 : 10 }, fx: a => put(a, 45, 38, f % 6 < 3 ? [[0, 0], [1, 2]] : [[1, 0], [0, 2]], FX) }));
  def('snInR', EV(3, 80), (t, f) => sideDog({ chest: [.5, 1.1, 1.7][f], head: { dx: [0, 1, 1][f], dy: [2, 4, 7][f] } }));
  def('pickR', [90, 90, 90, 130], (t, f) => sideDog({ chest: [.8, 1.6, 2.4, 3][f], head: { dx: 1, dy: [3, 6, 9, 12][f] } }));
  // ยืดตัว: ก้มอก เหยียดขาหน้า ก้นสูง ค้างหลับตา แล้วดันตัวกลับขึ้น
  const STR = [0, .25, .5, .75, .95, 1, 1, 1, 1, .8, .55, .28, 0];
  def('stretchR', [110, 90, 90, 90, 110, 260, 300, 260, 160, 90, 90, 90, 160], (t, f) => STR[f] ? bowDog({ k: STR[f], wag: f > 4 && f < 9 ? fast(f) : 0, br: f > 4 && f < 9 ? 1 : 0, side: { e: STR[f] > .9 ? 'line' : 'open', eb: STR[f] * .7 } }) : sideDog({}));
  const HN = [.2, .5, .8, 1, 1, .7, .3, .2, .5, .8, 1, 1, .7, .3];
  def('hindR', [100, 90, 100, 260, 260, 100, 100, 100, 90, 100, 260, 260, 100, 110], (t, f) => { const h = HN[f], G = [[0, 0], [0, 0], [0, 0], [0, 0]]; G[2 + (f > 6 ? 1 : 0)] = [-6 * h, 1.6 * h]; return sideDog({ G, e: .3 * h, head: { dy: h > .4 ? 1 : 0, eb: h * .4, e: h > .9 ? 'line' : 'open' } }); });
  // หันตัว: ลุกจากนั่ง → สามส่วนสี่ก้นยังต่ำ → ยืนสามส่วนสี่ → หัวหันข้าง
  const Q34 = (o = {}) => sideDog({ ...o, front: { x: 30, y: 23, lx: 1, ...o.front } });
  def('turnR', EV(4, 65), (t, f) => [() => sitDog({ hx: 2, lx: 1, tk: .6 }), () => Q34({ rump: 4, front: { x: 27 } }), () => Q34({ front: { x: 30, lx: 2 } }), () => sideDog({ head: { dx: -1 } })][f]()); poses.settleR = f => poses.turnR(3 - f); dur.settleR = dur.turnR;
  def('tqR', EV(20, 160), t => Q34({ br: breath(t), tw: wv(t) * 1.2 })); def('turnBR', EV(20, 160), t => Q34({ br: breath(t), tw: wv(t) * 1.2, front: { face: { eye: 'happy', mouth: 'none' } } }));
  def('ut', EV(6, 60), (t, f) => [() => Q34({ front: { x: 30, lx: 2 } }), () => Q34({ front: { x: 28 } }), () => frontDog({ f: 1, low: 1, wag: 0, tailX: 28, hx: 2, mouth: 'w' })][Math.min(f, 5 - f)]()); // เฟรม 3–5 กลับด้านจาก 2–0 ตอนลงทะเบียน
  // โค้งชวนเล่น
  const HOPH = [0, 0, -1, -1, -1, 0];
  def('happy', EV(24, 62), (t, f) => bowDog({ wag: full(f), sway: Math.round(wv(f / 8) * .8), hy: HOPH[(f >> 1) % 6], face: { joy: true }, fx: a => { put(a, 0, 0, f % 12 < 6 ? [[2, 11], [1, 14], [1, 17], [18, 7], [19, 9]] : [[4, 12], [3, 14], [3, 16], [17, 8], [18, 10]], FX); sparkle(a, 44, f % 12 < 6 ? 7 : 9); } }));
  def('hpIn', EV(3, 60), (t, f) => bowDog({ k: [.3, .6, .85][f], face: { eye: f > 1 ? 'chev' : 'open', mouth: 'open' } }));
  def('bowR', EV(16, 80), (t, f) => bowDog({ wag: full(f), hy: f % 8 > 4 ? -1 : 0, side: {} })); def('bowInR', EV(3, 65), (t, f) => bowDog({ k: [.3, .6, .85][f], side: { eb: .2 } }));
  // ดึงเชือก: อุ้งเท้าเหยียบเชือก ก้นถอย หัวงัดขึ้น
  def('tugR', [90, 80, 80, 90, 130, 130, 90, 80], (t, f) => ({ ...bowDog({ wag: fast(f), hx: [-1, -1, -2, -2, -3, -3, -2, -2][f], hy: [-4, -4, -5, -5, -6, -6, -5, -4][f], side: { eb: [.2, .3, .4, .5, .6, .6, .5, .3][f], e: f > 3 && f < 6 ? 'line' : null } }), paw: [43, 42] }));
  // สะบัดเชือก: ยืนส่ายหัว เชือกแกว่งตาม
  def('shakeR', EV(8, 45), t => { const d = wv(t + .25); return { ...sideDog({ tw: Math.round(d), head: { dx: Math.round(d), dy: -1, eb: .4 - d * .3, e: 'happy' } }), swing: .9 * wv(t + .17) }; });
  // ขุดที่นอนก่อนหมอบ ホリホリ
  const DG = [[3, 1.6], [3.4, 0], [1.4, 0], [-.6, 0], [-2, 0], [-1.4, 1.4], [0, 2.4], [1.8, 2.2]];
  const dig = (f, k) => sideDog({ chest: 2 * k, G: k < 1 ? undefined : [DG[f % 8], DG[(f + 4) % 8], [0, 0], [0, 0]], tw: k < 1 ? 0 : fast(f), head: { dx: 0, dy: Math.round(8 * k), eb: .15 }, fx: a => { if (k === 1) put(a, 24 - (f % 4), 43, [[0, 0], [-2, -1]], lib.DUST()); } });
  def('knead', EV(8, 62), (t, f) => dig(f, 1)); def('knIn', EV(2, 80), (t, f) => dig(0, [.35, .7][f]));
  // ท่าเชื่อมอื่น
  def('grIn', EV(4, 65), (t, f) => SCR([.22, .5, .78, .95][f], 0)); def('shIn', EV(3, 70), (t, f) => sitDog({ legs: 'cover', k: [.3, .6, .85][f], hy: f ? 1 : 0, ear: f * .2, face: { eye: 'low', mouth: 'none', shy: f > 0 } }));
  def('pwIn', EV(3, 65), (t, f) => f < 2 ? sitDog({ hx: 1 + f, hy: -f, lx: 1, tk: [.6, 1][f] }) : pawDog({ u: 8, tk: 1, face: { mouth: 'w' } })); def('etIn', EV(2, 80), (t, f) => sitDog({ legs: 'bowl', hy: f + 1, face: { eye: 'low', mouth: f ? 'open' : 'w' } })); def('rdIn', [90], () => sitDog({ legs: 'book', face: { eye: 'low', mouth: 'dot' } }));
  def('srIn', EV(3, 70), (t, f) => f < 2 ? sitDog({ hx: 1, lx: [2, 5][f], tk: [.5, 1][f], bx: f }) : backDog({ look: 0, wag: 1 })); def('nod', EV(4, 70), (t, f) => sitDog({ hy: f + 1, ear: (f + 1) / 4 * HALF, face: { eye: f > 1 ? 'line' : 'sm' } }));

  function flipD(p) { const q = lib.flipPose(p); if (p.mouth) q.mouth = [48 - p.mouth[0], p.mouth[1]]; return q; }
  // จุดของหน้าและลายขดหางที่มีชิ้นอื่นบังอยู่ไม่วาด · จุดหน้าอยู่ชั้นหัว ลายหางอยู่ชั้นวงหาง · จุดบนเท้าที่ยกอยู่หน้าสุด (over)
  const FACE = ['e-1', 'e1', 'n', 'm', 'f'];
  const veil = p => { const zOf = L => (p.parts.find(q => L.includes(q.name)) || {}).z, head = zOf(['head', 'headSide']), tail = zOf(['tail']);
    return p.decals.filter(([x, y, , t]) => { const face = FACE.includes(t), z = face ? head : t === 'tail' ? tail : undefined; return z === undefined || !p.parts.some(q => !q.ac && !q.wh && q.z > z && !(face && !q.soft) && q.sdf(Math.round(x) + .5, Math.round(y) + .5) < 0); }); };
  // ใส่เครื่องประดับทุกท่า · ท่า …L กลับด้านจาก …R ที่นี่ (ไม่ให้เอนจินทำ) เพื่อให้โบว์อยู่หูข้างเดิม
  for (const k of Object.keys(poses)) { const base = poses[k]; poses[k] = (...v) => { const p = base(...v), on = lib.ACC === 'none' ? [] : dress(p.wear), q = { ...p, soft: 1, parts: [...p.parts, ...on] }; q.decals = veil(q).filter(d => d[3] !== 'fur' || !on.some(w => w.wb && w.sdf(d[0] + .5, d[1] + .5) < 0)); return q; }; } // เส้นบนขน (fur) ไม่ทับเสื้อ
  const mirror = fn => { FLIP = true; try { return flipD(fn()); } finally { FLIP = false; } }, { ut } = poses; poses.ut = f => f % 6 < 3 ? ut(f) : mirror(() => ut(f));
  for (const k of Object.keys(poses).filter(k => /R$/.test(k))) { poses[k.replace(/R$/, 'L')] = f => mirror(() => poses[k](f)); dur[k.replace(/R$/, 'L')] = dur[k]; }

  // ---------- ท่าเชื่อม (รูปแบบแถวดู navOf ใน js/pixelcat.js) · H หมอบเงยหัว · ท่าในบ้าน ในถัง และตอนถูกอุ้มเปลี่ยนทันที ----------
  const row = (n, k, at, par = 'F') => [n, par, [[k]], null, [at]], side = D => (...L) => L.map(k => k + D);
  const links = [...['R', 'L'].flatMap(D => { const on = side(D); return [[D, 'F', [['turn' + D]], null, on('walk', 'walkUp', 'fetch', 'stand', 'tq', 'turnB', 'stretch', 'hind', 'shake', ...['S', 'N', 'H', 'B'].flatMap(d => ['walk' + d, 'stand' + d]))], ['rn' + D, D, [['brk' + D, 2, 2]], [['brk' + D, 0, 1]], on('run', 'brk')], row('sn' + D, 'snIn' + D, 'sniff' + D, D), ['pk' + D, D, [['snIn' + D, 0, 0]], null, on('pick')], ['bw' + D, D, [['bowIn' + D]], null, on('bow', 'tug')]]; }),
    row('H', 'lieIn', 'bask'), row('C', 'lieC', 'curl', 'H'), row('B', 'coilIn', 'coil', 'C'), row('G', 'splIn', 'sploot', 'H'), row('P', 'rollIn', 'belly'), ['hp', 'F', [['turnR', 0, 1], ['hpIn']], null, ['happy']], row('kn', 'knIn', 'knead', 'R'),
    ['dz', 'F', [], null, ['doze']], row('gr', 'grIn', 'groom'), row('sh', 'shIn', 'shy'), row('et', 'etIn', 'eat'), row('rd', 'rdIn', 'read'), row('pw', 'pwIn', 'paw'), row('sr', 'srIn', 'shiri'), ['-', null, [], null, 'den denZ denHi denYawn denMad denSlow bath bathZ rear out land hang'.split(' ')]];
  // สัปหงก: เงยหัวขึ้นก่อน (ถูกแตะระหว่างเงยก็เงยต่อจนสุด) · นั่งหันหลังแล้วหันหน้ามาอยู่: หันกลับก่อน · ถูกเรียกกลางท่ายืดตัว: ยืดตัวกลับขึ้นก่อน · ก้มคาบของ: เงยหัวกลับทีละภาพ · ดึงเชือกจนสุดหรือสะบัดไปสุดข้าง: กลับมาตรงก่อน
  const leave = (k, f) => k === 'doze' || k === 'nod' ? [3, 2, 1].filter(h => h < (k === 'nod' ? f + 1 : DZ[f][1])).map(h => ['nod', h - 1, 70]) : k === 'shiri' && f > 12 && f < 23 ? [['shiri', 23, 70], ['shiri', 24, 70]] : /^stretch/.test(k) && f > 0 && f < 12 ? (f < 5 ? [4, 3, 2, 1].filter(h => h < f) : [9, 10, 11].filter(h => h > f)).map(h => [k, h, 60]) : /^pick/.test(k) ? [2, 1, 0].filter(h => h < f).map(h => [k, h, 50]) : /^tug/.test(k) && (f === 4 || f === 5) ? [[k, 3, 50]] : /^shake/.test(k) && (f < 2 || f > 6) ? [['turn' + k.slice(-1), 3, 50]] : [];
  const still = { curious: 6, slowBlink: 5, doze: 5, paw: 5, tilt: 5, show: 12, shiri: 17, yawn: 5 }, naps = { doze: 34, bask: 22, sploot: 26, belly: 18 }, rest = { coil: ['twitch', 'flick', 'dream'], sploot: ['twitch', 'flick'] }, prog = { rollIn: [0, 1, 2, 3, 4, 5, 6, 7, 7] }; // prog: ถูกแตะตอนโชว์พุง ข้ามเฟรมเด้งท้ายท่า
  // ลูกเล่นที่เจ้าของอนุมัติ 2026-12-25 (ไม่เอาท่าถูหลังกับพื้น): พลิกโชว์พุง · สะบัดตัว · เอียงหัวฟัง · คาบกิ่งไม้มาอวด · หันก้นให้ · จาม
  const tricks = {
    flop: { w: C => (C.stage() > 1 ? 3 : 1) * (1 - C.wary()), go: C => { C.act('belly', C.rr(4200, 6800), C.sit0); C.mutter(['ゴロン♪', 1300]); } },
    drill: { w: 2.4, go: C => { C.act('groomLeg', C.GT('groomLeg'), C.sit0); C.mutter(['ブルブルッ', 1100]); } },
    tilt: { w: 2.4, go: C => { C.act('tilt', C.GT('tilt'), C.sit0); C.mutter(['ワン？', 1100]); } },
    show: { w: 2, go: C => { C.act('show', C.GT('show'), C.sit0); C.mutter(['ワフッ♪', 1300]); } },
    shiri: { w: 2, go: C => C.act('shiri', C.GT('shiri') * 2, C.sit0) },
    achoo: { w: 1.4, go: C => { C.act('achoo', C.GT('achoo'), C.sit0); C.mutter(['ふぁ…', 620], ['くしゅん！', 1000]); } } };

  // ---------- ของเล่นในห้องของชิบะ (เจ้าของเลือกแบบ ก คลาสสิก 2026-12-23) ----------
  // ใช้คีย์ของที่ซื้อชุดเดียวกับแมว: ball = ลูกเทนนิส · wand = เชือกดึง · tower = บ้านหมา · เอนจินเรียกผ่านช่อง toys (js/pixelcat.js)
  // เส้นเวลาของ play() ใช้ฟิลด์เพิ่ม: m = ของที่คาบอยู่ในช่วงนั้น · clip = วาดเฉพาะในช่องประตู · shade [a, b] = ความมืดในบ้านต้นช่วงถึงปลายช่วง
  const TOYC = { light: { o: '#4f372b', shade: 'rgba(90,60,40,.18)', bO: '#8a6a12', b: '#e9cf3f', bH: '#fff1a6', bL: '#fffbe0', r1: '#d9574a', r2: '#fff4e2', r3: '#6a94c9', kn: '#f0dcc0', knH: '#fff9ee', w: '#d9a56a', wL: '#ecc08a', wD: '#b9824a', in: '#5a3a28', roof: '#d65a48', roofH: '#f08a72', roofD: '#b8463a', roofE: '#a83a2c', sg: '#fff4e2', bone: '#c98a4e',
      t: '#dba768', tL: '#f0c890', tD: '#a8703a', hp: '#8a8f98', hpL: '#b9bec6', wa: '#8fd0d6', waL: '#d8f2f2', fo: '#a9c4d4', fw: '#ffffff', fs: '#e2eef5', yO: '#c98a12', y: '#f7c94a', yL: '#fde68a', lf: '#65985a', tw: '#ffffff', twS: '#dfe9f0', twB: '#7fb0d8', st: 'rgba(255,255,255,.6)', bk: '#c98f52', bkL: '#e0ad70', cl: '#e58f7d', dr: '#7fc4e8' },
    dark: { o: '#1f1714', shade: 'rgba(0,0,0,.3)', bO: '#4f3d12', b: '#a8953a', bH: '#c9bb78', bL: '#cfc9a8', r1: '#8f3f38', r2: '#a89e90', r3: '#46607f', kn: '#9a8b76', knH: '#b3a692', w: '#7d6240', wL: '#957852', wD: '#664d30', in: '#1a120e', roof: '#7d3a32', roofH: '#96544a', roofD: '#6a2e27', roofE: '#59251f', sg: '#a89e90', bone: '#6e4f30',
      t: '#806240', tL: '#977a54', tD: '#5f4526', hp: '#5a5f67', hpL: '#787e87', wa: '#3f6f7a', waL: '#6fa3ad', fo: '#5f7686', fw: '#c3cdd6', fs: '#a3b0bb', yO: '#7a5a14', y: '#b8953e', yL: '#cbb06a', lf: '#4a7040', tw: '#c9c6bc', twS: '#a9a69c', twB: '#56789a', st: 'rgba(230,236,245,.35)', bk: '#75542f', bkL: '#8a6a44', cl: '#8f5a4f', dr: '#6fa8c4' } };
  const HOUSE = { x: 3, w: 50, b: 80, h: 30, door: 28 }, DOOR = Array.from({ length: 26 }, (_, i) => { const y = HOUSE.b - 27 + i, hw = y < 66 ? Math.floor(14 * Math.sqrt(Math.max(0, 1 - ((66 - y - .5) / 13) ** 2))) : 14; return [HOUSE.door - hw, y, hw * 2]; }); // DOOR = ช่องประตูทีละแถว [x, y, กว้าง]
  // ถังไม้น้ำอุ่นที่ออนเซ็น (เจ้าของเลือกแบบ ข 2026-12-23): x ซ้าย w กว้าง b ฐาน h สูง · RIM = ขอบถัง · SEAT = ตำแหน่งภาพหมาตอนแช่ · UP = สูงจากพื้นให้อุ้งเท้าเกาะขอบพอดี
  const TUB = { x: 84, w: 44, b: 84, h: 17 }, RIM = TUB.b - TUB.h, SEAT = TUB.x + TUB.w / 2 - 24, UP = 17, FOAM = [[1, 0, 3.3], [8, 1, 2.3], [35, 1, 2.3], [41, 0, 3.3]];
  const ROLL = 64, SLOW = 38, ROPE = { near: 9, far: 20 }, GROUND = 84, HOME = HOUSE.door - 24;
  const toys = C => {
    const { cat, rect, blob, dot } = C, ball = { x: 72, h: 0, v: 0, vh: 0, roll: 0 }, rope = { x: 104, h: 0, vh: 0, d: 1 }; const art = {}; let at = [0, 0];
    const seg = () => cat.mode === 'play' && cat.sq ? cat.sq[cat.sqI] : null, held = () => (seg() || {}).m || null, face = k => /L$/.test(k) ? -1 : 1;
    const base = () => { const [k, f] = C.pose(); return { k, f, d: face(k), p: poses[k === 'ut' ? k : k.replace(/L$/, 'R')](f) }; };
    const place = ([x, y], d) => [Math.round(cat.x) + (d < 0 ? 48 - x : x), C.CY - Math.round(cat.ey || 0) + y];
    // ของที่คาบอยู่ตามจุดคาบของภาพที่กำลังวาด
    const carry = () => { const h = held(); if (!h) return null; const b = base(); if (b.p.mouth) at = place(b.p.mouth, b.k === 'ut' ? 1 : b.d); if (h === 'ball') { ball.x = at[0]; ball.h = Math.max(0, GROUND - 3 - at[1]); ball.v = ball.vh = 0; } else { rope.x = at[0]; rope.h = Math.max(0, GROUND - at[1]); rope.vh = 0; } return h; };
    const say = (t, ms) => { if (!C.talking()) C.say([[t, ms]]); };
    // เดินหรือวิ่งในเส้นเวลา: ภาพเปลี่ยนตามระยะทาง เท้าจึงไม่ไถล
    const go = (k, from, to, v, step, n, o = {}) => ({ d: Math.max(60, Math.abs(to - from) / v * 1000), k, x1: to, fu: u => Math.floor(Math.abs(to - from) * u / step) % n, ...o });
    const inX = x => C.clamp(Math.round(x), C.XMIN, C.XMAX);
    // ---- ลูกเทนนิส: เลือกฝั่งที่มีที่ให้กลิ้ง ที่ไม่พอ = คาบมากลางห้องเลย ----
    // nose = ปลายจมูกตอนก้ม · bite = จุดคาบตอนก้ม (วัดจากมุมซ้ายของภาพ หันขวา)
    const nose = 50, bite = 44.4, side = (d, x) => d > 0 ? x : 48 - x;
    const plan = () => { const x = ball.x, opt = [1, -1].map(d => { const from = x - side(d, nose), room = Math.min(ROLL, d > 0 ? C.wall() - 2 - x : x - 10); return { d, from, room, ok: from >= C.XMIN && from <= C.XMAX && room >= 30 }; }).filter(o => o.ok).sort((a, b) => b.room - a.room || Math.abs(a.from - cat.x) - Math.abs(b.from - cat.x)); return opt[0] || { d: x > 56 ? 1 : -1, room: 0 }; };
    const dn4 = u => Math.min(3, Math.floor(u * 4)), up4 = u => 3 - dn4(u);
    const pick = (d, m) => { const s = d > 0 ? 'R' : 'L'; return [{ d: 330, k: 'pick' + s, fu: dn4 }, { d: 160, k: 'pick' + s, f: 3, m }, { d: 280, k: 'pick' + s, fu: up4, m }]; };
    const drop = (d, m) => { const s = d > 0 ? 'R' : 'L'; return [{ d: 330, k: 'pick' + s, fu: dn4, m }, { d: 200, k: 'pick' + s, f: 3 }, { d: 280, k: 'pick' + s, fu: up4 }]; };
    const fetch = () => { const { d, room } = cat.tb, s = d > 0 ? 'R' : 'L', t = d > 0 ? 'L' : 'R', L = []; let x = Math.round(cat.x), to = ball.x + d * room; cat.dir = d;
      if (room) { const x2 = inX(to - side(d, bite)); L.push({ d: 1100, k: 'bow' + s, go: () => say('ニャッ♪', 900) }, { d: 260, k: 'sniff' + s, f: 0 }, { d: 160, k: 'sniff' + s, f: 1, go: () => { ball.v = d * Math.sqrt(2 * SLOW * room); } }, { d: 700, k: 'bow' + s }, go('run' + s, x, x2, 84, 4.4, 6), { d: 260, k: 'stand' + s, f: 0 }); x = x2; }
      L.push(...pick(d, 'ball'), { d: 160, k: 'turnB' + s, f: 0, m: 'ball', go: () => { cat.dir = -d; } }, { d: 160, k: 'turnB' + t, f: 0, m: 'ball' });
      const x3 = inX((room ? C.clamp(to - d * (room + 12), 40, 96) : 84) - side(-d, bite)); L.push(go('fetch' + t, x, x3, 22, 1, 16, { m: 'ball' }), ...drop(-d, 'ball'), { d: 900, k: 'bow' + t, go: () => say('ニャー！', 900) });
      C.play(L, () => C.setMode('turnIn', 260)); };
    // ---- เชือกดึง: คาบ → เหยียบแล้วงัด → สะบัด → วาง ----
    const tug = () => { const { d } = cat.tb, s = d > 0 ? 'R' : 'L', x = Math.round(cat.x), x2 = inX(x + d * 5); cat.dir = d; rope.d = d;
      C.play([{ d: 700, k: 'bow' + s }, ...pick(d, 'wand'), { d: 160, k: 'tug' + s, f: 0, x1: x2, m: 'wand' }, { d: 2600, k: 'tug' + s, m: 'wand', go: () => say('ンニャ…', 1300) }, { d: 1440, k: 'shake' + s, m: 'wand' }, ...drop(d, 'wand'), { d: 700, k: 'bow' + s, go: () => say('ニャッ♪', 900) }], () => C.setMode('turnIn', 260)); };
    // ---- บ้านหมา: ยืนหน้าประตู → หันหลังมุดเข้า → กลับตัวข้างในที่มืด → โผล่หน้าออกมา ----
    const inYard = C.FLOOR - 5, enter = () => { const s = cat.dir > 0 ? 'R' : 'L', step = (n, o) => u => o + Math.floor(u * n) % 4;
      C.play([{ d: 260, k: 'stand' + s, f: 0 }, { d: 520, k: 'rear', fu: step(4, 0), y1: inYard + 2 }, { d: 260, k: 'rear', fu: step(2, 4), y1: inYard }, { d: 700, k: 'rear', fu: step(5, 4), y1: inYard - 3, clip: 1, shade: [0, 1], go: () => { cat.on = 'tower'; } }, { d: 420, k: 'den', f: 0, clip: 1, shade: [1, 1], go: () => { cat.ey = 5; } }, { d: 420, k: 'den', f: 0, clip: 1, shade: [1, 0] }], () => { cat.dir = 1; C.setMode('sit', C.rr(4000, 8000)); }); };
    const down = then => C.play([{ d: 300, k: 'den', f: 0, clip: 1, shade: [0, 1] }, { d: 160, k: 'out', f: 1, clip: 1, shade: [1, 1] }, { d: 420, k: 'out', fu: u => Math.floor(u * 3) % 2, clip: 1, shade: [1, 0], y1: inYard }, { d: 840, k: 'out', fu: u => [0, 1, 2, 3, 4, 5][Math.floor(Math.min(.99, u) * 6)], y1: C.FLOOR, go: () => { cat.on = null; } }], () => { cat.ey = 0; then(); });
    const idle = () => { const p = C.dayPart(), n = p === 'noon' || p === 'night', q = Math.random(); if (q < (n ? .55 : .35)) return C.setMode('curl', C.rr(20000, 32000)); if (q < (n ? .8 : .7)) return C.setMode('sit', C.rr(4000, 8000)); down(() => C.setMode('sit', C.rr(2500, 5000))); };
    // ---- ถังน้ำอุ่น: กระโดดลง (ขึ้นเหนือขอบก่อนค่อยลงหลังแผ่นหน้าถัง) → โผล่ขึ้นมาแช่ → กระโดดออก → สะบัดน้ำ · tub = ช่วงที่แผ่นหน้าถังบังตัว [ตั้งแต่, ถึง] · bare = ถอดชุดไว้ในตะกร้า ----
    const air = (y0, y1, pk) => (Math.sqrt(2 * (y0 - pk) * .008 / 9.8) + Math.sqrt(2 * (y1 - pk) * .008 / 9.8)) * 1000, F = C.FLOOR, wet = { at: -1, x: 0, y: 0, soak: 0, on: 0 }, now = () => performance.now();
    const splash = (x, y) => { wet.at = now(); wet.x = x; wet.y = y; }, sitIn = drop => { wet.on = drop ? now() : 0; if (!drop) wet.at = -1; Object.assign(cat, { on: 'tub', ey: UP, x: SEAT, dir: 1, then: 'sit', sq: null }); wet.soak = 0; C.setMode('sit', C.rr(7000, 10000)); };
    const hopIn = () => { const d = cat.x < SEAT ? 1 : -1, s = d > 0 ? 'R' : 'L', pk = F - 28; cat.dir = d;
      C.play([{ d: 300, k: 'stand' + s, f: 0 }, { d: 260, k: 'bow' + s, f: 0 }, { d: air(F, F - 4, pk), k: 'run' + s, f: 3, x1: SEAT, y1: F - 4, pk, tub: [.5, 1] }, { d: 180, k: 'bath', f: 8, y1: F - 8, rim: 1, bare: 1, tub: [0, 1], go: () => { cat.on = 'tub'; wet.on = Infinity; splash(SEAT + 24, RIM); say('ワフッ♪', 900); } }, { d: 260, k: 'bath', f: 0, y1: F - UP, rim: 1, bare: 1, tub: [0, 1] }], () => sitIn(1)); };
    const hopOut = then => { const to = SEAT - 38, pk = F - 28; C.play([{ d: 220, k: 'bath', f: 8, y1: F - 8, rim: 1, bare: 1, tub: [0, 1] }, { d: air(F - 8, F, pk), k: 'runL', f: 3, x1: to, y1: F, pk, bare: 1, tub: [0, .5], go: () => { cat.on = null; cat.dir = -1; splash(SEAT + 24, RIM); } }, { d: 190, k: 'land', fu: u => u < .5 ? 0 : 1, bare: 1 },
      { d: 1100, k: 'groomLeg', fu: u => 4 + Math.floor(Math.min(.99, u) * 20) % 8, bare: 1, drops: 1 }, { d: 620, k: 'groomLeg', fu: u => 13 + Math.floor(Math.min(.99, u) * 7), bare: 1 }], () => { cat.ey = 0; then(); }); };
    const soakIdle = () => { const q = Math.random(); if (++wet.soak > 3 || q > .75) return hopOut(() => C.setMode('sit', C.rr(2500, 5000))); C.setMode(q < .4 ? 'curl' : 'sit', C.rr(7000, 11000)); };
    const TUBP = { curl: 'bathZ', doze: 'bathZ' };
    const DEN = { curl: 'denZ', doze: 'denZ', pet: 'denHi', happy: 'denHi', shy: 'denHi', yawn: 'denYawn', annoyed: 'denMad', lash: 'denMad', slowBlink: 'denSlow' };

    // ---- วาด ----
    const drawBall = (c, K) => { const x = Math.round(ball.x), y = Math.round(GROUND - 3 - ball.h), a = ball.roll / 3.5, cs = Math.cos(a), sn = Math.sin(a); if (held() !== 'ball') blob(c, x, GROUND + 1.4, 4.6, 1.2, K.shade);
      for (let j = -5; j < 5; j++) for (let i = -5; i < 5; i++) { const u = i + .5, v = j + .5, r = Math.hypot(u, v); if (r > 4) continue; const p = u * cs + v * sn, q = -u * sn + v * cs; // ตะเข็บสองเส้นโค้งเข้าหากัน หมุนไปกับลูก
        dot(c, x + i, y + j, r > 3.2 ? K.bO : Math.abs(Math.hypot(p - 4.2, q) - 3) < .5 || Math.abs(Math.hypot(p + 4.2, q) - 3) < .5 ? K.bL : u + v < -2.4 ? K.bH : K.b); } };
    // เส้นเชือกจากจุดคาบ: ห้อยตามมุม phi ถึงพื้นแล้วทอดไปทาง d
    const strand = ([x, y], n, phi, d) => { const P = [[x, y]]; for (let i = 0; i < n; i++) { let a = phi * (1 + .5 * i / n); let u = x + Math.sin(a), v = y + Math.cos(a); if (v > GROUND) { v = GROUND; u = x + d; } x = u; y = v; P.push([x, y]); } return P; };
    const drawRope = (c, K) => { const h = held() === 'wand', b = h ? base() : null, M = h ? at : [rope.x, GROUND - rope.h], d = rope.d; let A = strand(M, ROPE.near, 0, -d), B = strand(M, ROPE.far, 0, d);
      if (b && b.p.paw) { const p = place(b.p.paw, b.d), phi = Math.atan2(p[0] - M[0], p[1] - M[1]), q = strand(M, Math.round(Math.hypot(p[0] - M[0], p[1] - M[1])), phi, d); A = strand(M, ROPE.near, d * [1, 1.25, 1.5, 1.25][b.f], d); B = [...q, ...strand(p, ROPE.far - q.length + 1, d * 1.4, d)]; }
      else if (b && b.p.swing != null) { A = strand(M, ROPE.near, d * b.p.swing * 1.2 + d * .3, -d); B = strand(M, ROPE.far, d * b.p.swing, d); }
      if (!h) blob(c, M[0] + d * 4.5, GROUND + 2.6, 18, 1.2, K.shade);
      const L = [...A.slice().reverse(), ...B.slice(1)], put1 = (x, y, r, col) => blob(c, Math.floor(x) + .5, Math.floor(y) + .5, r, r, col), E2 = [L[0], L[L.length - 1]];
      L.forEach(([x, y]) => put1(x, y, 2.3, K.o)); E2.forEach(([x, y]) => put1(x, y, 3.3, K.o)); L.forEach(([x, y], i) => put1(x, y, 1.3, [K.r1, K.r1, K.r2, K.r2, K.r3, K.r3][i % 6])); E2.forEach(([x, y]) => { put1(x, y, 2.3, K.kn); dot(c, x - 1, y - 1, K.knH); dot(c, x, y - 1, K.knH); }); };
    const drawHouse = (c, K) => { const { x, w, h, b } = HOUSE, m = x + w / 2; blob(c, m, b, w / 2 + 3, 2, K.shade); rect(c, x + 3, b - h, w - 6, h, K.o); rect(c, x + 4, b - h + 1, w - 8, h - 2, K.w); for (let i = 0; i < 4; i++) rect(c, x + 4, b - h + 7 + i * 7, w - 8, 1, K.wD); rect(c, x + 4, b - h + 1, 2, h - 2, K.wL);
      for (let i = 0; i < 20; i++) { const q = 4 + i * 1.25, l = Math.max(0, Math.round(m - q - 2)); rect(c, l, b - h - 19 + i, Math.round(m + q + 2) - l, 1, K.o); if (i) rect(c, l + 1, b - h - 19 + i, Math.round(m + q + 2) - l - 2, 1, i < 3 ? K.roofH : i > 16 ? K.roofE : i % 5 === 4 ? K.roofD : K.roof); } rect(c, 0, b - h + 1, x + w + 3, 2, K.o);
      DOOR.forEach(([u, y, n]) => rect(c, u - 1, y, n + 2, 1, K.o)); rect(c, DOOR[0][0], DOOR[0][1] - 1, DOOR[0][2], 1, K.o); DOOR.forEach(([u, y, n]) => rect(c, u, y, n, 1, K.in));
      rect(c, x + 1, b - 2, w - 2, 2, K.o); rect(c, x + 2, b - 2, w - 4, 1, K.wL);
      const sx = Math.floor(m), sy = b - h - 7; rect(c, sx - 6, sy - 3, 12, 7, K.o); rect(c, sx - 5, sy - 2, 10, 5, K.sg); rect(c, sx - 3, sy, 6, 1, K.bone); for (const [u, v] of [[-4, -1], [-4, 1], [3, -1], [3, 1]]) dot(c, sx + u, sy + v, K.bone); }; // ป้ายกระดูกเหนือประตู
    // ถัง: ขอบหลังกับผิวน้ำ → (ตัวหมา) → แผ่นหน้า ฟอง ยูซุ · foam 0 = ถังว่าง มีแค่ยูซุลอย · t = มิลลิวินาที (0 = นิ่ง)
    const bob = (t, i) => t && Math.sin(t / 520 + i * 1.7) > .35 ? 1 : 0, clock = A => A && A.P ? A.t : 0;
    const puff = (c, K, X, Y, q) => { const x = Math.floor(X) + .5, y = Math.floor(Y) + .5; blob(c, x, y, q + 1, q + 1, K.fo); blob(c, x, y, q, q, K.fw); if (q > 1.6) blob(c, x + 1, y + 1, q * .5, q * .45, K.fs); };
    const yuzu = (c, K, x, y) => { const X = Math.floor(x) + .5, Y = Math.floor(y) + .5; blob(c, X, Y, 3.2, 3.2, K.yO); blob(c, X, Y, 2.3, 2.3, K.y); dot(c, X - 1, Y - 1, K.yL); dot(c, X, Y - 2, K.lf); };
    const tubBack = (c, K, x, b, t, empty) => { const y = b - TUB.h, w = TUB.w; blob(c, x + w / 2, b, w / 2 + 2, 2, K.shade); rect(c, x + 2, y - 4, w - 4, 1, K.o); rect(c, x + 1, y - 3, w - 2, 3, K.o); rect(c, x + 2, y - 3, w - 4, 1, K.tD); rect(c, x + 2, y - 2, w - 4, 2, K.wa); for (const u of [6, 19, 31]) rect(c, x + u + bob(t, u), y - 2, 5, 1, K.waL); if (empty) yuzu(c, K, x + 25, y - 2 - bob(t, 9)); };
    const tubFront = (c, K, x, b, t, foam) => { const y0 = b - TUB.h; for (let y = 0; y < TUB.h; y++) { const i = Math.floor(y / 6), w = TUB.w - i * 2; rect(c, x + i, y0 + y, w, 1, K.o); if (y && y < TUB.h - 1) for (let u = 1; u < w - 1; u++) dot(c, x + i + u, y0 + y, (u + i) % 6 === 0 ? K.tD : y < 3 ? K.tL : K.t); }
      for (const y of [y0 + 4, y0 + 12]) { const i = Math.floor((y - y0) / 6); rect(c, x + 1 + i, y, TUB.w - 2 - i * 2, 2, K.hp); rect(c, x + 1 + i, y, TUB.w - 2 - i * 2, 1, K.hpL); }
      if (foam) { FOAM.forEach(([u, v, q], i) => puff(c, K, x + u, y0 + v - bob(t, i), q)); yuzu(c, K, x + 21.5, y0 + 1 - bob(t, 9)); } };
    const steam = (c, K, x, y, t) => { for (let i = 0; i < 4; i++) { const u = ((t || 900) / 3600 + i / 4) % 1; if (u < .85) blob(c, x + [-1, 6, 38, 45][i] + Math.sin(u * 6 + i) * 2, y - 5 - u * 20, 1.6 + u * 1.8, 1.1 + u, K.st); } };
    // ฟองสบู่ลอยขึ้นข้างตัว แตกหายตอนสูงสุด
    const bubbles = (c, K, x, y, t) => { if (t) for (let i = 0; i < 4; i++) { const u = (t / 2900 + i * .27) % 1, q = 1.4 + (i % 2) * .7; if (u < .8) { const X = x + [-1, 45, 3, 41][i] + Math.sin(u * 7 + i) * 2, Y = y - 4 - u * 24; blob(c, X, Y, q + .6, q + .6, K.fo); blob(c, X, Y, q - .2, q - .2, K.fs); dot(c, X - 1, Y - 1, K.fw); } } };
    const towel = (c, K, x, y) => { rect(c, x - 6, y, 12, 6, K.o); rect(c, x - 5, y + 1, 10, 4, K.tw); rect(c, x - 5, y + 4, 10, 1, K.twS); rect(c, x + 1, y + 1, 2, 4, K.twB); }; // ผ้าพับวางระหว่างหู
    const basket = (c, K) => { const x = TUB.x - 17, b = 86; blob(c, x + 7, b, 9, 1.2, K.shade); rect(c, x + 1, b - 10, 12, 4, K.o); rect(c, x + 2, b - 9, 10, 3, K.cl); rect(c, x + 2, b - 9, 5, 1, K.sg); rect(c, x, b - 7, 14, 7, K.o); for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) dot(c, x + 1 + i, b - 6 + j, ((i >> 1) + j) % 2 ? K.bk : K.bkL); }; // ตะกร้าใส่ชุดที่ถอดไว้
    const drops = (c, K, x, y, u, n) => { for (let i = 0; i < n; i++) { const a = Math.PI * (1 + (i + .5) / n), v = 15 + (i * 7) % 9, X = x + Math.cos(a) * (11 + v * u * 1.5), Y = y + Math.sin(a) * (7 + v * u) + 22 * u * u; dot(c, X, Y, K.dr); if (i % 2) dot(c, X, Y - 1, K.waL); } };
    const front = () => { const q = seg() || {}, u = q.d ? cat.t / q.d : 0; return cat.on === 'tub' && !q.k ? 1 : q.tub && u >= q.tub[0] && u <= q.tub[1] ? 1 : 0; };
    const tubOver = (c, K, t) => { const q = seg() || {}, inn = cat.on === 'tub'; if (inn) { const b = base(); const e = Math.min(1, (now() - wet.on) / 320); if (b.p.crown && e >= 0) { const [x, y] = place(b.p.crown, 1); if (y < RIM - 6) towel(c, K, x, Math.round(y - 14 * (1 - e * e))); } } if (front()) tubFront(c, K, TUB.x, TUB.b, t, inn ? 1 : 0); if (inn) bubbles(c, K, TUB.x, RIM, t); steam(c, K, TUB.x, RIM, t);
      const w = (now() - wet.at) / 520; if (wet.at > 0 && w < 1) drops(c, K, wet.x, wet.y - 2, w, 11); if (q.drops) for (const o of [0, .5]) drops(c, K, Math.round(cat.x) + 24, C.CY + 16, (cat.t / 420 + o) % 1, 9); };
    // ---- หน้าต่างอาบน้ำ (ผืนผ้าใบ 48×48): ลากนิ้วบนตัว ฝุ่นแต่ละจุดกลายเป็นฟอง → towel() ล้างฟอง ผ้าหล่นลงบนหัว หัวใจลอย ----
    // o = { coat, dust จำนวนจุดฝุ่น, gone เลขจุดที่ถูแล้ว, onRub(gone, เหลือ) } · คืน { left() เหลือกี่จุด, towel(ทำต่อเมื่อจบ), stop() } · จุดฝุ่นไม่อยู่บนตา จมูก ปาก และใต้ขอบถัง
    const wash = (cv, o) => { cv.width = 48; cv.height = 48; cv.style.touchAction = 'none'; if (!cv.hasAttribute('tabindex')) cv.tabIndex = 0;
      const c = cv.getContext('2d'), K = TOYC.light, oy = -12, rim = 31, fur = C.frame('bath', 0, 'light', o.coat, 'none', null, 2).map((r, y) => r.map((v, x) => y > 38 || (x > 13 && x < 34 && y > 25 && y < 38) ? null : v)), all = C.dustPts(fur, 160, 'wash|' + o.coat), P = [4.4, 3.4, 2.6, 0].map(g => all.reduce((L, p) => L.length < (o.dust || 0) && L.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > g) ? [...L, p] : L, [])).find(L => L.length >= (o.dust || 0)) || all, gone = new Set(o.gone || []), suds = [...gone].map(i => ({ i, t: -1e4 })), pops = [], t0 = now();
      let raf = 0, end = null, cb = null, rub = -1e4; const art = {}, body = (k, f) => { const id = k + f; if (!art[id]) { art[id] = document.createElement('canvas'); art[id].width = art[id].height = 48; C.draw(art[id].getContext('2d'), C.frame(k, f, 'light', o.coat, 'none', null, 2)); } return art[id]; };
      const left = () => P.length - gone.size, frameAt = t => [end != null && t > end + 700 || t - rub < 500 ? 'denHi' : 'bath', 0].map((k, i, A) => i ? Math.floor(t / dur[A[0]][0]) % dur[A[0]].length : k);
      const paint = () => { const t = now() - t0, live = C.playing() ? t : 0, [k, f] = C.playing() ? frameAt(t) : ['bath', 0], hy = poses[k](f).crown[1] - 13; c.clearRect(0, 0, 48, 48); tubBack(c, K, 2, 48, live); c.save(); c.translate(0, oy); c.drawImage(body(k, f), 0, 0); P.forEach(([x, y], i) => { if (!gone.has(i)) C.dustAt(c, x, y + hy, i); });
        const e = end == null ? 0 : C.playing() ? t - end : 1000; suds.forEach(({ i, t: s }, j) => { const g = Math.min(1, (t - s) / 180), out = end != null && e > 60 + j * 45; if (!out) puff(c, K, P[i][0] + 1, P[i][1] + hy + 1, .6 + 1.8 * g); }); c.restore();
        if (end != null) { const u = Math.min(1, Math.max(0, (e - 420) / 320)), top = 13 + hy + oy, b = e > 740 && e < 900 ? 1 : 0; if (e > 420) towel(c, K, 24, Math.round(top - 14 * (1 - u * u)) + b); if (e > 740 && e < 2400) for (const [x, d] of [[4, 0], [41, 220], [3, 520]]) { const v = (e - 740 - d) / 1100, H = []; if (v > 0 && v < 1) { heart(H, x, Math.round(20 - v * 14)); H.forEach(([a, q, col]) => dot(c, a, q, col)); } } }
        tubFront(c, K, 2, 48, live, 1); if (live) { bubbles(c, K, 2, rim, t); } for (const q of pops) { const v = (t - q.t) / 520; if (v < 1) puff(c, K, q.x + Math.sin(v * 5 + q.x) * 2, q.y - v * 9, 1.2); }
        if (end != null && cb && (e > 1500 || !C.playing())) { const go = cb; cb = null; go(); } };
      const loop = () => { if (!cv.isConnected) return stop(); paint(); raf = requestAnimationFrame(loop); };
      const hit = i => { if (gone.has(i) || end != null) return; gone.add(i); rub = now() - t0; suds.push({ i, t: rub }); if (o.onRub) o.onRub([...gone], left()); if (!C.playing()) paint(); };
      const at2 = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 48, y = (e.clientY - r.top) / r.height * 48; P.forEach(([u, v], i) => { if (Math.abs(u + .5 - x) < 3.5 && Math.abs(v + .5 + oy - y) < 3.5) hit(i); }); const n = pops[pops.length - 1], t = now() - t0, g = fur[Math.floor(y - oy)]; if (end == null && y < rim && g && g[Math.floor(x)] && (!n || t - n.t > 90)) { pops.push({ x, y, t }); if (pops.length > 8) pops.shift(); } };
      const dn = e => { if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); at2(e); }, mv = e => { if (e.buttons || e.pointerType !== 'mouse') at2(e); }, kd = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const i = P.findIndex((_, j) => !gone.has(j)); if (i >= 0) hit(i); } };
      const stop = () => { cancelAnimationFrame(raf); cv.removeEventListener('pointerdown', dn); cv.removeEventListener('pointermove', mv); cv.removeEventListener('keydown', kd); };
      cv.addEventListener('pointerdown', dn); cv.addEventListener('pointermove', mv); cv.addEventListener('keydown', kd); paint(); if (C.playing()) raf = requestAnimationFrame(loop);
      return { left, stop, points: () => P.map(([x, y]) => [x, y + oy]), towel: f => { if (left() || end != null) return false; end = now() - t0; cb = f || (() => {}); if (!C.playing()) paint(); return true; } }; };
    const pal = sk => TOYC[sk === 'dark' ? 'dark' : 'light'], house = sk => { const id = sk === 'dark' ? 'dark' : 'light'; if (!art[id]) drawHouse((art[id] = C.canv()).getContext('2d'), pal(sk)); return art[id]; };
    const shade = () => { const q = seg(); if (!q || !q.shade) return 0; const u = Math.min(1, cat.t / q.d); return Math.round((q.shade[0] + (q.shade[1] - q.shade[0]) * u) * 6) / 6; };

    return { ball, rope, held, HOUSE, TUB, SEAT, RIM, wash,
      go: k => { if (k === 'ball') { const o = plan(); cat.tb = o; return C.goTo(o.room ? o.from : ball.x - side(o.d, bite), 'ball'); }
        if (k === 'wand') { const d = rope.x - bite >= C.XMIN + 1 && (rope.x < 76 || cat.x < rope.x - 24) ? 1 : -1; cat.tb = { d }; return C.goTo(rope.x - side(d, bite), 'wand'); }
        if (k === 'tower' && !cat.on) return C.goTo(HOME, 'tower'); C.setMode('sit', C.rr(2500, 5000)); },
      arrive: k => k === 'ball' ? fetch() : k === 'wand' ? tug() : k === 'tub' ? hopIn() : enter(), idle: () => cat.on === 'tub' ? soakIdle() : idle(), down: then => cat.on === 'tub' ? hopOut(then) : down(then), reset: () => { wet.at = -1; wet.on = 0; },
      bath: at => { if (at) { sitIn(); C.redraw(); return true; } cat.str = 0; C.goTo(cat.x > SEAT + 10 ? SEAT + 32 : SEAT - 36, 'tub'); return true; },
      acc: a => cat.on === 'tub' || (seg() || {}).bare ? 'none' : a,
      inside: k => !!DEN[k] || k === 'curious', pose: k => cat.on === 'tub' ? TUBP[k] || (DEN[k] && k !== 'curl' && k !== 'doze' ? DEN[k] : 'bath') : DEN[k] || 'den',
      step: dt => { const s = dt / 1000, h = carry();
        if (h !== 'ball') { if (ball.h > 0 || ball.vh) { ball.vh -= 1225 * s; ball.h += ball.vh * s; if (ball.h <= 0) { ball.h = 0; ball.vh = ball.vh < -60 ? -ball.vh * .45 : 0; } } // ตกแล้วเด้งเบาๆ
          if (ball.v) { const v = ball.v, n = Math.sign(v) * Math.max(0, Math.abs(v) - SLOW * s), dx = (v + n) / 2 * s; ball.x += dx; ball.roll += dx; ball.v = n; }
          const R = C.wall(); if (ball.x < 8 || ball.x > R) { ball.x = C.clamp(ball.x, 8, R); ball.v *= -.5; } }
        if (h !== 'wand') { if (rope.h > 0) { rope.vh -= 1225 * s; rope.h = Math.max(0, rope.h + rope.vh * s); if (!rope.h) rope.vh = 0; } const R = C.wall() - 6 - (rope.d > 0 ? ROPE.far : ROPE.near); rope.x = C.clamp(rope.x, 8 + (rope.d > 0 ? ROPE.near : ROPE.far), R); } },
      key: A => (carry(), [C.place() === 'onsen' ? 'tub' + (A && A.P ? Math.floor(A.t / 150) : 0) + front(1) : '', C.has('ball') ? Math.round(ball.x) + '.' + Math.round(ball.h) + '.' + Math.round(ball.roll) : '', C.has('wand') ? Math.round(rope.x) + '.' + Math.round(rope.h) + '.' + (held() === 'wand' ? at.map(Math.round) : rope.d) : '', C.has('tower') ? shade() + '.' + ((seg() || {}).clip || 0) : ''].join('|')),
      back: (c, sk, A) => { if (C.place() === 'onsen') { tubBack(c, pal(sk), TUB.x, TUB.b, clock(A), cat.on !== 'tub'); if (!front()) tubFront(c, pal(sk), TUB.x, TUB.b, clock(A), 0); if (C.wearing() !== 'none' && (cat.on === 'tub' || (seg() || {}).bare)) basket(c, pal(sk)); return; } if (C.has('tower')) c.drawImage(house(sk), 0, 0); if (C.has('wand') && held() !== 'wand') drawRope(c, pal(sk)); },
      clip: c => { const q = seg() || {}; if (q.rim) { c.save(); c.beginPath(); c.rect(0, 0, 160, RIM + 1); c.clip(); return true; } if (!q.clip) return false; c.save(); c.beginPath(); DOOR.forEach(([x, y, w]) => c.rect(x, y, w, 1)); c.clip(); return true; },
      unclip: (c, sk) => { const a = shade(); if (a) { c.globalAlpha = a; rect(c, 0, 0, 64, 90, pal(sk).in); } c.restore(); },
      front: (c, sk, A) => { const K = pal(sk); if (C.place() === 'onsen') return tubOver(c, K, clock(A)); if (held() === 'wand') drawRope(c, K); if (C.has('ball')) drawBall(c, K); } };
  };

  // เสียงของแมวในตัวควบคุม → เสียงหมา · คำบรรยากาศที่ใช้ร่วมกันได้ (ぽかぽか… ビクッ！ ふわぁ〜) ไม่เปลี่ยน
  const VOICE = { 'ふみふみ…': 'ホリホリ…', 'ゴロゴロ…': 'クゥーン…', 'ゴロゴロ♪': 'ワフッ♪', 'カカカッ': 'クーン？', 'フシャー！': 'フンッ', '…ぺろぺろ': '…ブルブル', 'ムッ': 'ムゥ' };
  const voice = t => VOICE[t] || t.replace(/ンニャ/g, 'ウゥ').replace(/ニャッ/g, 'ワンッ').replace(/ニャー/g, 'ワン').replace(/ニャン/g, 'ワン').replace(/ニャ/g, 'ワン');
  return { name: 'ชิบะ', soft: 1, links, leave, tricks, naps, tight: 'coil', sulk: 'shiri', calm: ['belly', 'shiri', 'tilt'], bare: ['belly'], rest, still, prog, poses, dur, coats: COATS, coat: 'aka', gait: { walk: { v: 12, step: 1, n: 16 }, run: { v: 84, step: 4.4, n: RUN.length } }, up8: [4, 2, 0, 2, 4, 4, 4, 4], voice, beg: 'paw', hold: [24, 25], chase: true, toys,
    off: { daruma: 1 } };
});
