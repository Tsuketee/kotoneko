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
  // back = เห็นจากด้านหลัง: ของบนหัวอยู่หลังก้นกับหาง ไม่มีแว่น ของที่คอถูกตัวบัง
  const dress = w => { const acc = lib.ACC, out = [], { H, N, B } = w, oma = N && lib.omaK(acc);
    if (w.back) { const at = String(acc).split(',').filter(k => k !== 'megane').flatMap(k => lib.accWear(k, { H }).map(q => k === 'hachimaki' ? { ...q, mat: () => 'acwhite' } : q)); if (lib.AH(acc, 'bow')) at.push({ ...lib.bowPart(...H.bow), bow: 1 }); return [...at.map(q => ({ ...q, z: q.z / 100 - 1.4, ...(q.bow ? { sdf: (x, y) => q.sdf(...H.T(x, y)) } : {}) })), ...dress({ B })]; }
    if (N && lib.AH(acc, 'scarf')) { out.push({ z: 1.9, R: 2.4, ground: false, sdf: C(...N.a, ...N.b, 2.4), ramp: 'scarf', contour: RAMP.scarf[4] });
      if (!N.short) out.push({ z: 1.95, R: 2, ground: false, skipUp: true, sdf: C(N.b[0] - 3, N.b[1] + 1.2, N.b[0] - 1.4, N.b[1] + 5.4, 1.9, 1.5), ramp: 'scarf', contour: RAMP.scarf[4] }); }
    if (H && lib.AH(acc, 'bow')) { const bp = lib.bowPart(...H.bow); out.push({ ...bp, sdf: (x, y) => H.sc * bp.sdf(...H.T(x, y)) }); }
    if (oma) out.push(...lib.omaP(...N.a, ...N.b, oma));
    // ป้ายชื่อของหมาเป็นรูปกระดูก (ของแมวเป็นรูปปลา · เจ้าของเลือก 2026-12-23): ก้านกับปุ่มสี่ปุ่มปลายสองข้าง ห้อยใต้สายปลอกคอ
    if (N && lib.AH(acc, 'tag')) { const mx = Math.round((N.a[0] + N.b[0]) / 2) + .5, my = Math.round((N.a[1] + N.b[1]) / 2 + 2.4) + .5, ac = { ac: 1, ground: false, cast: false };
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
    return { parts: [hd, part(1.8, 2.5, (x, y) => ear(x, y, ...fe, 1.6), F, { name: 'earFar', at: [Math.round(hx), hyI], dim: 1, ground: false })], a, hx, hy, mouth: [hx + 10.8, hy + 8], wear: { T: (x, y) => [(x - hx - .4) / .88, (y - hy - .6) / .88], sc: .88, side: 1, eyes: [[(X + .6 - hx) / .88, 1.2]], bow: FLIP ? [-5.6 - eb, -6.6, -.5] : [5.8, -9.6, .5, 2.05, .85] }, neck: (x0, y0) => C(x0, y0, hx - 2, hy + 3, 6.2, 5.4) };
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
    const wear = { H: H.wear, N: { a: nA, b: nB, ...(h.dy > 10 ? { short: 1 } : {}) }, B: { S: cloth(all, above(mix([H.hx - 9, H.hy + 2], [H.hx - 9, H.hy - 9]), mix([H.hx + 2.6, H.hy + 10.2], [H.hx + 4, H.hy + 6])), above([bk + .8, 38], [bk + 3.4, 24])), top: 0, bot: 38.4 + by, cx: cx + 5, view: 'side', pack: [rx + 1.4, bt + 1.6, 11, 8], cape: drapeC(nA, nB, bt, bk, 37.6 + by) } };
    return { wear, mouth: H.mouth, parts: [skin(all, two((x, y) => sock(x, y) || belly(x, y) < 0 || chest(x, y) < 0)), ...H.parts, farLeg(25.6 + fp, 36 + by + ch * .6, 25.6 + fp + G[1][0], G[1][1]), farLeg(10.4 + fx + hp, 36 + by, 10.4 + fx + hp + G[3][0], G[3][1]), tl.ring],
      decals: a, shadow: [22.5, 44.4, 16 + by, 2.4 + by * .15], ground: by < -1 ? 0 : 44 };
  }
  // วิ่ง 6 เฟรม: หดรวบขา → เท้าหลังลง → ถีบ → ยืดตัวลอย → เท้าหน้าลง → ถีบหน้า (จังหวะเดียวกับแมว ระยะก้าวจึงตรงกับเอนจิน)
  const RUN = [{ e: -1.6, by: -2, L: [[-3, 3], [-2.2, 3.4], [3.4, 2.4], [2.6, 2.6]] }, { e: -1.2, by: -1, L: [[-1.4, 3], [-.6, 3.2], [2.6, 0], [1.6, .8]] }, { e: .4, by: -1, L: [[2.6, 2.6], [1.6, 2.8], [-1.6, 0], [-.8, 0]] },
    { e: 2, by: -3, L: [[4, 3.4], [3.2, 3.6], [-3.4, 2.6], [-2.6, 2.8]] }, { e: 1.2, by: -1, L: [[2.6, 0], [3.4, .8], [-3, 2.2], [-2.2, 2.6]] }, { e: -.4, by: -1, L: [[-1.6, 0], [-.6, 0], [0, 2.8], [.8, 3]] }];

  // ---------- โค้งชวนเล่น / ยืดตัว ----------
  // ก้นสูง ท้องลาดลง เว้นช่องใต้ท้อง อกแตะพื้น ปลายแขนวางราบ · side = หัวมุมข้าง (ท่ายืดตัว)
  function bowDog(o = {}) {
    const a = [], hindS = x => floor(S(1.4, C(x, 35.4, x, 40.4, 3.3, 2.5), E(x + .7, 41.5, 3.1, 2.5))), armS = floor(S(1.4, C(28.6, 39.4, 34, 41, 3.4, 2.8), E(36.6, 41.5, 3.5, 2.7)));
    const bS = floor(S(4, E(13.2, 30, 8.2, 7.4), E(21, 31.6, 6.6, 5.4), E(29.4, 36.6, 6.8, 6)), 42.6), tl = maki(12.8 + Math.round(o.wag || 0), 19.6, 1.5, 1), side = o.side && headS(32 + (o.hx || 0), 28 + (o.hy || 0), o.side), all = S(2.4, S(2.2, bS, hindS(10.6), armS), tl.root(12, 27), ...(side ? [side.neck(26, 34.6)] : []));
    const heads = o.side ? side : (() => { const H = headF(31, 25 + (o.hy || 0), { ...o, z: 2, fy: -1 }); return { ...H, parts: [H.part] }; })();
    a.push(...heads.a); tl.marks(a); if (o.fx) o.fx(a);
    const white = (x, y) => x < 23 ? y > SOCK : x > 34.4 && y > 37.6, cream = (x, y) => x < 23 ? y > SOCK : x > 34.4;
    const N = o.side ? { a: [heads.hx - 10.4, heads.hy - .6], b: [heads.hx - 5.4, heads.hy + 8.4] } : { a: [heads.hx - 9.4, heads.hy + 7.4], b: [heads.hx + 6, heads.hy + 10.6] };
    const wear = { H: heads.wear, N, B: { S: cloth(all, x => x - 33.4, above([8, 39], [13, 21])), top: 0, bot: 38.6, cx: 31, view: 'side', pack: [18.6, 25.6, 10, 7], cape: [[N.a[0] - .4, N.a[1] - 2], [13, 22.4], [8.6, 36], [24, 37], [N.b[0] - 2, N.b[1]]] } };
    return { wear, mouth: side && side.mouth, parts: [skin(all, two(white), { contour: (x, y) => cream(x, y) ? RAMP[W][4] : line(3) }), part(-1, 2.9, hindS(15.6), (x, y) => y > SOCK ? W : F, { dim: 1, ground: false, contour: false }),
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
  function frontDog({ f, low, wag }) {
    const up = [[1.8, 0], [0, 0], [0, 1.8], [0, 0]][f % 4], a = [], H = headF(24, 21 + low, { z: 2, ear: low > 4 ? .25 : 0, face: { hi: true, mouth: 'open' } }), dots = [], tl = maki(38 + wag, 27, -.5, -1); tl.marks(dots); a.push(...H.a);
    const bS = floor(S(3, E(24, 31.4, 8.8, 7.6), E(24, 34.4, 8.8, 5.2)), 40), legX = i => 24 + (i ? 4 : -4), leg = i => floor(S(1.2, C(legX(i), 34, legX(i), 40.4 - up[i], 3, 2.6), E(legX(i), 41.5 - up[i], 3.2, 2.5)));
    const all = S(1.4, bS, leg(0), leg(1)), chest = E(24, 32.6, 5, 7.4);
    return { wear: { H: H.wear, N: neckF(H), B: { S: bS, top: 28, bot: 38.2, cx: 24, view: 'front', a: [16.4, 30.6], b: [31.6, 30.6], pack: [24, 30.6, 26, 9] } }, parts: [skin(all, two((x, y) => y > SOCK - up[x > 24 ? 1 : 0] || chest(x, y) < 0), { contour: soft }), H.part, tl.ring], decals: [...dots.filter(([x, y]) => Math.min(H.part.sdf(x + .5, y + .5), all(x + .5, y + .5)) > 1), ...a], shadow: [24, 44.4, 13, 2.2], ground: 44 };
  }
  // โผล่หน้าออกจากบ้าน: คอพาดธรณีประตู อุ้งเท้าวางหน้าอก ตัวอยู่ข้างใน
  function denDog({ hy, br, ...o }) {
    const a = [], H = headF(24, 29 + (hy || 0), { z: 2, ...o }), bS = floor(E(24, 37 - (br || 0), 10.6, 7), 42.6); a.push(...H.a); if (o.fx) o.fx(a);
    return { wear: { H: H.wear, N: { a: [15.8, 38.8], b: [32.2, 38.8], short: 1 }, B: { S: bS, top: 28, bot: 41.6, cx: 24, view: 'front', a: [16, 36], b: [32, 36], pack: [24, 33, 25, 9] } }, crown: [24, 13 + (hy || 0)], parts: [skin(bS, two((x, y) => E(24, 38, 6, 6)(x, y) < 0), { contour: () => line(3) }), H.part, paw(17.4, 2.3), paw(30.6, 2.31)], decals: a, shadow: null, ground: 43 };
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
    // ---------- เล่นของเล่น ----------
    rear: f => rearDog(f % 4, f > 3 ? 1 : 0), out: f => frontDog({ f, low: [7, 7, 5, 2, 0, 0][f], wag: wag4[f % 4] }),
    den: f => denDog({ face: { hi: true, look: [[0, 0, 1, 1, 0, 0, -1, -1][f], 0], mouth: 'w' } }), denZ: f => denDog({ hy: 1, br: [0, .4, .8, .4][f], ear: .1, face: { eye: 'shut', mouth: 'dot' }, fx: a => { const z = []; zz(z, 33 + (f > 1 ? 1 : 0), 11 - (f > 1 ? 1 : 0), false); if (f !== 1) zz(z, 37, 4, true); a.push(...z.map(([x, y]) => [x, y, '#fff4e2'])); } }),
    denHi: f => denDog({ hy: f % 2 ? -1 : 0, ear: .5, face: { eye: 'happy', mouth: 'open' } }), denYawn: f => denDog({ hy: [0, -1, -1, 0][f], ear: [.1, .8, .7, .1][f], face: { eye: f === 1 || f === 2 ? 'shut' : 'sleepy', mouth: ['w', 'yawn', 'yawn', 'w'][f] } }),
    denMad: () => denDog({ ear: .5, face: { eye: 'half', look: [-1, 0], mouth: 'flat' } }), denSlow: f => denDog({ face: { eye: ['sleepy', 'open', 'sleepy', 'shut', 'sleepy', 'open'][f] } }),
    // แช่ถังน้ำอุ่น: คางลอยเหนือขอบถัง อุ้งเท้าเกาะขอบ ตา ⌒ · bathZ = หลับตาพริ้ม
    bath: f => denDog({ hy: [0, 0, 1, 1][f], ear: .2, face: { eye: 'happy', mouth: 'open' } }), bathZ: f => denDog({ hy: [0, 0, 1, 1][f], ear: .35, face: { eye: 'shut', mouth: 'w' } }),
    bowR: f => bowDog({ wag: wag4[f], hy: f % 2 ? -1 : 0, side: {} }),
    pickR: f => sideDog({ chest: [1, 3][f], head: { dx: 1, dy: [6, 12][f] } }),
    fetchR: f => sideDog({ G: [-.25, -.75, 0, -.5].map(d => step8(f / 8 + d)), tw: [1, 0, -1, 0, 1, 0, -1, 0][f], head: { dy: -1, e: 'happy' } }),
    // ดึงเชือก: อุ้งเท้าเหยียบเชือก ก้นถอย หัวงัดขึ้น
    tugR: f => ({ ...bowDog({ wag: wag4[f], hx: [-1, -2, -3, -2][f], hy: [-4, -5, -6, -5][f], side: { eb: [.2, .4, .6, .4][f], e: f === 2 ? 'shut' : null } }), paw: [43, 42] }),
    // สะบัดเชือก: ยืนส่ายหัว เชือกแกว่งตาม
    shakeR: f => { const d = [1, 0, -1, 0][f]; return { ...sideDog({ tw: d, head: { dx: d * .8, dy: -1, eb: [.1, .4, .7, .4][f], e: 'happy' } }), swing: [.9, .25, -.9, -.25][f] }; },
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
    turnR: (f, face = { hi: true, look: [1, 0] }) => { const p = sideDog({ tw: wag8[f] }), H = headF(29, 23, { z: 2, face }), tl = p.parts.length - 1, tailDots = p.decals.slice(0, 13); return { ...p, wear: { H: H.wear, N: { a: [21, 31.8], b: [36.6, 33.4] }, B: { ...p.wear.B, cx: 33, pack: [16.4, 28, 10, 8] } }, parts: [p.parts[0], H.part, ...p.parts.slice(3, tl), p.parts[tl]], decals: [...tailDots, ...H.a] }; } };
  poses.turnBR = f => ({ ...poses.turnR(f, { eye: 'happy', mouth: 'none' }), mouth: [30, 30.4] }); // หันตัวโดยยังคาบของอยู่

  // ใส่เครื่องประดับทุกท่า · ท่า …L กลับด้านจาก …R ที่นี่ (ไม่ให้เอนจินทำ) เพื่อให้โบว์อยู่หูข้างเดิม
  for (const k of Object.keys(poses)) { const base = poses[k]; poses[k] = (...v) => { const p = base(...v); if (lib.ACC === 'none') return p; const on = dress(p.wear); return { ...p, parts: [...p.parts, ...on], decals: p.decals.filter(d => d[3] !== 'fur' || !on.some(q => q.wb && q.sdf(d[0] + .5, d[1] + .5) < 0)) }; }; } // เส้นบนขน (fur) ไม่ทับเสื้อ
  for (const k of Object.keys(poses).filter(k => /R$/.test(k))) poses[k.replace(/R$/, 'L')] = f => { FLIP = true; try { return lib.flipPose(poses[k](f)); } finally { FLIP = false; } };

  const slow = [500, 500, 500, 500, 500, 500, 500, 500];
  const dur = { sit: slow, standR: slow, turnR: slow, think: [500, 500, 500, 700], read: [420, 420, 420, 300], happy: [130, 110, 130, 110], sad: [450, 450, 550, 450], curl: [650, 650, 650, 650], bask: [900, 900, 900, 900], doze: [620, 480, 420, 420, 460, 640, 260, 520], eat: [300, 260, 300, 260],
    shy: [400, 400], curious: [400, 600, 600, 400], birdwatch: [240, 240, 240, 240], groom: [130, 130, 130, 130, 130, 130, 420, 420], groomLeg: [110, 110, 110, 110, 110, 110, 400, 400], paw: [260, 220, 420, 220], pet: [160, 160, 160, 160], annoyed: [420, 420, 420, 420], lash: [160, 160, 160, 160],
    slowBlink: [320, 260, 340, 1100, 380, 500], yawn: [280, 760, 400, 460], startle: [180, 260, 900, 600], belly: [330, 330, 330, 330], walkR: Array(8).fill(80), walkUpR: Array(8).fill(80), runR: Array(6).fill(60), sniffR: [220, 160, 220, 160], stretchR: [240, 300, 900, 820, 300, 240], hindR: [200, 240, 620, 480, 200, 240, 520, 220],
    rear: Array(8).fill(130), out: [140, 140, 140, 140, 140, 140], den: [900, 700, 900, 700, 900, 700, 900, 700], denZ: [650, 650, 650, 650], denHi: [160, 160, 160, 160], denYawn: [280, 760, 400, 460], denMad: [420], denSlow: [320, 260, 340, 1100, 380, 500], bath: [420, 420, 420, 420], bathZ: [700, 700, 700, 700],
    bowR: [130, 110, 130, 110], pickR: [160, 220], fetchR: Array(8).fill(44), turnBR: slow, tugR: [150, 120, 260, 120], shakeR: [90, 70, 90, 70] };
  for (const k of Object.keys(dur).filter(k => /R$/.test(k))) dur[k.replace(/R$/, 'L')] = dur[k];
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
    const base = () => { const [k, f] = C.pose(); return { k, f, d: face(k), p: poses[k.replace(/L$/, 'R')](f) }; };
    const place = ([x, y], d) => [Math.round(cat.x) + (d < 0 ? 48 - x : x), C.CY - Math.round(cat.ey || 0) + y];
    // ของที่คาบอยู่ตามจุดคาบของภาพที่กำลังวาด
    const carry = () => { const h = held(); if (!h) return null; const b = base(); at = place(b.p.mouth, b.d); if (h === 'ball') { ball.x = at[0]; ball.h = Math.max(0, GROUND - 3 - at[1]); ball.v = ball.vh = 0; } else { rope.x = at[0]; rope.h = Math.max(0, GROUND - at[1]); rope.vh = 0; } return h; };
    const say = (t, ms) => { if (!C.talking()) C.say([[t, ms]]); };
    // เดินหรือวิ่งในเส้นเวลา: ภาพเปลี่ยนตามระยะทาง เท้าจึงไม่ไถล
    const go = (k, from, to, v, step, n, o = {}) => ({ d: Math.max(60, Math.abs(to - from) / v * 1000), k, x1: to, fu: u => Math.floor(Math.abs(to - from) * u / step) % n, ...o });
    const inX = x => C.clamp(Math.round(x), C.XMIN, C.XMAX);
    // ---- ลูกเทนนิส: เลือกฝั่งที่มีที่ให้กลิ้ง ที่ไม่พอ = คาบมากลางห้องเลย ----
    // nose = ปลายจมูกตอนก้ม · bite = จุดคาบตอนก้ม (วัดจากมุมซ้ายของภาพ หันขวา)
    const nose = 50, bite = 44.4, side = (d, x) => d > 0 ? x : 48 - x;
    const plan = () => { const x = ball.x, opt = [1, -1].map(d => { const from = x - side(d, nose), room = Math.min(ROLL, d > 0 ? C.wall() - 2 - x : x - 10); return { d, from, room, ok: from >= C.XMIN && from <= C.XMAX && room >= 30 }; }).filter(o => o.ok).sort((a, b) => b.room - a.room || Math.abs(a.from - cat.x) - Math.abs(b.from - cat.x)); return opt[0] || { d: x > 56 ? 1 : -1, room: 0 }; };
    const pick = (d, m) => { const s = d > 0 ? 'R' : 'L'; return [{ d: 160, k: 'pick' + s, f: 0 }, { d: 220, k: 'pick' + s, f: 1 }, { d: 160, k: 'pick' + s, f: 1, m }, { d: 140, k: 'pick' + s, f: 0, m }]; };
    const drop = (d, m) => { const s = d > 0 ? 'R' : 'L'; return [{ d: 160, k: 'pick' + s, f: 0, m }, { d: 180, k: 'pick' + s, f: 1, m }, { d: 220, k: 'pick' + s, f: 1 }, { d: 160, k: 'pick' + s, f: 0 }]; };
    const fetch = () => { const { d, room } = cat.tb, s = d > 0 ? 'R' : 'L', t = d > 0 ? 'L' : 'R', L = []; let x = Math.round(cat.x), to = ball.x + d * room; cat.dir = d;
      if (room) { const x2 = inX(to - side(d, bite)); L.push({ d: 1100, k: 'bow' + s, go: () => say('ニャッ♪', 900) }, { d: 260, k: 'sniff' + s, f: 0 }, { d: 160, k: 'sniff' + s, f: 1, go: () => { ball.v = d * Math.sqrt(2 * SLOW * room); } }, { d: 700, k: 'bow' + s }, go('run' + s, x, x2, 84, 4.4, 6), { d: 260, k: 'stand' + s, f: 0 }); x = x2; }
      L.push(...pick(d, 'ball'), { d: 260, k: 'turnB' + s, f: 0, m: 'ball', go: () => { cat.dir = -d; } }, { d: 180, k: 'turnB' + t, f: 0, m: 'ball' });
      const x3 = inX((room ? C.clamp(to - d * (room + 12), 40, 96) : 84) - side(-d, bite)); L.push(go('fetch' + t, x, x3, 22, WL / (WD * 8), 8, { m: 'ball' }), ...drop(-d, 'ball'), { d: 900, k: 'bow' + t, go: () => say('ニャー！', 900) });
      C.play(L, () => C.setMode('turnIn', 260)); };
    // ---- เชือกดึง: คาบ → เหยียบแล้วงัด → สะบัด → วาง ----
    const tug = () => { const { d } = cat.tb, s = d > 0 ? 'R' : 'L', x = Math.round(cat.x), x2 = inX(x + d * 5); cat.dir = d; rope.d = d;
      C.play([{ d: 700, k: 'bow' + s }, ...pick(d, 'wand'), { d: 160, k: 'tug' + s, f: 0, x1: x2, m: 'wand' }, { d: 2600, k: 'tug' + s, m: 'wand', go: () => say('ンニャ…', 1300) }, { d: 200, k: 'pick' + s, f: 0, m: 'wand' }, { d: 1440, k: 'shake' + s, m: 'wand' }, ...drop(d, 'wand'), { d: 700, k: 'bow' + s, go: () => say('ニャッ♪', 900) }], () => C.setMode('turnIn', 260)); };
    // ---- บ้านหมา: ยืนหน้าประตู → หันหลังมุดเข้า → กลับตัวข้างในที่มืด → โผล่หน้าออกมา ----
    const inYard = C.FLOOR - 5, enter = () => { const s = cat.dir > 0 ? 'R' : 'L', step = (n, o) => u => o + Math.floor(u * n) % 4;
      C.play([{ d: 260, k: 'stand' + s, f: 0 }, { d: 520, k: 'rear', fu: step(4, 0), y1: inYard + 2 }, { d: 260, k: 'rear', fu: step(2, 4), y1: inYard }, { d: 700, k: 'rear', fu: step(5, 4), y1: inYard - 3, clip: 1, shade: [0, 1], go: () => { cat.on = 'tower'; } }, { d: 420, k: 'den', f: 0, clip: 1, shade: [1, 1], go: () => { cat.ey = 5; } }, { d: 420, k: 'den', f: 0, clip: 1, shade: [1, 0] }], () => { cat.dir = 1; C.setMode('sit', C.rr(4000, 8000)); }); };
    const down = then => C.play([{ d: 300, k: 'den', f: 0, clip: 1, shade: [0, 1] }, { d: 160, k: 'out', f: 1, clip: 1, shade: [1, 1] }, { d: 420, k: 'out', fu: u => Math.floor(u * 3) % 2, clip: 1, shade: [1, 0], y1: inYard }, { d: 840, k: 'out', fu: u => [0, 1, 2, 3, 4, 5][Math.floor(Math.min(.99, u) * 6)], y1: C.FLOOR, go: () => { cat.on = null; } }], () => { cat.ey = 0; then(); });
    const idle = () => { const p = C.dayPart(), n = p === 'noon' || p === 'night', q = Math.random(); if (q < (n ? .55 : .35)) return C.setMode('curl', C.rr(20000, 32000)); if (q < (n ? .8 : .7)) return C.setMode('sit', C.rr(4000, 8000)); down(() => C.setMode('sit', C.rr(2500, 5000))); };
    // ---- ถังน้ำอุ่น: กระโดดลง (ขึ้นเหนือขอบก่อนค่อยลงหลังแผ่นหน้าถัง) → โผล่ขึ้นมาแช่ → กระโดดออก → สะบัดน้ำ · tub = ช่วงที่แผ่นหน้าถังบังตัว [ตั้งแต่, ถึง] · bare = ถอดชุดไว้ในตะกร้า ----
    const air = (y0, y1, pk) => (Math.sqrt(2 * (y0 - pk) * .008 / 9.8) + Math.sqrt(2 * (y1 - pk) * .008 / 9.8)) * 1000, F = C.FLOOR, wet = { at: -1, x: 0, y: 0, soak: 0, on: 0 }, now = () => performance.now();
    const splash = (x, y) => { wet.at = now(); wet.x = x; wet.y = y; }, sitIn = drop => { wet.on = drop ? now() : 0; if (!drop) wet.at = -1; Object.assign(cat, { on: 'tub', ey: UP, x: SEAT, dir: 1, then: 'sit', sq: null }); wet.soak = 0; C.setMode('sit', C.rr(7000, 10000)); };
    const hopIn = () => { const d = cat.x < SEAT ? 1 : -1, s = d > 0 ? 'R' : 'L', pk = F - 28; cat.dir = d;
      C.play([{ d: 300, k: 'stand' + s, f: 0 }, { d: 260, k: 'bow' + s, f: 0 }, { d: air(F, F - 4, pk), k: 'run' + s, f: 3, x1: SEAT, y1: F - 4, pk, tub: [.5, 1] }, { d: 180, k: 'bath', f: 2, y1: F - 8, rim: 1, bare: 1, tub: [0, 1], go: () => { cat.on = 'tub'; wet.on = Infinity; splash(SEAT + 24, RIM); say('ワフッ♪', 900); } }, { d: 260, k: 'bath', f: 0, y1: F - UP, rim: 1, bare: 1, tub: [0, 1] }], () => sitIn(1)); };
    const hopOut = then => { const to = SEAT - 38, pk = F - 28; C.play([{ d: 220, k: 'bath', f: 2, y1: F - 8, rim: 1, bare: 1, tub: [0, 1] }, { d: air(F - 8, F, pk), k: 'runL', f: 3, x1: to, y1: F, pk, bare: 1, tub: [0, .5], go: () => { cat.on = null; cat.dir = -1; splash(SEAT + 24, RIM); } }, { d: 190, k: 'land', fu: u => u < .5 ? 0 : 1, bare: 1 },
      { d: 1100, k: 'groomLeg', fu: u => Math.floor(Math.min(.99, u) * 10) % 6, bare: 1, drops: 1 }, { d: 500, k: 'groomLeg', f: 6, bare: 1 }], () => { cat.ey = 0; then(); }); };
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
      const left = () => P.length - gone.size, frameAt = t => [end != null && t > end + 700 || t - rub < 500 ? 'denHi' : 'bath', Math.floor(t / 420) % 4];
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
  const VOICE = { 'ゴロゴロ…': 'クゥーン…', 'ゴロゴロ♪': 'ワフッ♪', 'カカカッ': 'クーン？', 'フシャー！': 'フンッ', '…ぺろぺろ': '…ブルブル', 'ムッ': 'ムゥ' };
  const voice = t => VOICE[t] || t.replace(/ンニャ/g, 'ウゥ').replace(/ニャッ/g, 'ワンッ').replace(/ニャー/g, 'ワン').replace(/ニャン/g, 'ワン').replace(/ニャ/g, 'ワン');
  return { name: 'ชิบะ', poses, dur, coats: COATS, coat: 'aka', gait: { walk: { v: 12, step: WL / (WD * 8), n: 8 }, run: { v: 84, step: 4.4, n: RUN.length } }, voice, beg: 'paw', hold: [24, 25], chase: true, toys,
    off: { daruma: 1, knead: 1 } };
});
