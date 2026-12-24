// กระต่ายพิกเซล (M.pet.sp = 1): ภาพและค่าประจำชนิด ลงทะเบียนกับเอนจินใน js/pixelcat.js (PixelCat.species) · ฉาก ตัวควบคุม และการแตะใช้ของแมวร่วมกัน
// ทรงที่เจ้าของเลือก (หูตั้ง สีน้ำตาลป่า) และกติกาการวาดอยู่ใน docs/split/pets.md หัวข้อ "กระต่าย" · ตัว ขาข้างใกล้ และหางเป็นรูปทรงเดียว (skin) แสงเงาจึงไหลต่อกัน
PixelCat.species(1, lib => {
  const { sdEll, sdCap, smin, put, blush, zz, heart, sparkle, RAMP, FX, GOLD, TEAR, TONGUE, BLUSH } = lib;
  Object.assign(RAMP, { rbFur: ['#d9b690', '#c79f77', '#b28861', '#98704d', '#77553a'], rbWhite: ['#fffaf2', '#f8ecdb', '#ead8c1', '#d5bd9f', '#b69a7b'], rbFoot: ['#fffaf2', '#fdf4e6', '#f6e9d6', '#e6d2b8', '#b69a7b'], rbInner: ['#fac6bf', '#f5b3ab', '#ee9f98', '#de8b85', '#c56a65'],
    rbLeaf: ['#b5dc8c', '#97cb6c', '#7bb554', '#5f973f', '#47762f'], rbRib: ['#e4f3c4', '#d8ecb2', '#c6de9b', '#aecb82', '#8fae66'], rbBook: ['#f3c6a0', '#e5a878', '#cf8b5c', '#b27146', '#915835'], rbPage: ['#ffffff', '#fdfaf3', '#f1ece0', '#e2dccd', '#cfc6b3'] });
  // ส่วนของตัว: หัว หู ขาหน้า = ขนหลัก · ปาก อก หาง ขาหน้าท่านั่ง อุ้งเท้าที่ยก = ขนขาว · ลายกระต่ายป่าใช้สีเดียวกันทุกส่วน ลายอื่นแปลงสีตามส่วน (tint)
  Object.assign(RAMP, { rbHead: RAMP.rbFur, rbEar: RAMP.rbFur, rbArm: RAMP.rbFur, rbMuz: RAMP.rbFoot, rbChest: RAMP.rbFoot, rbTail: RAMP.rbFoot, rbLeg: RAMP.rbFoot, rbPaw: RAMP.rbFoot,
    rbOr: ['#f9d3a2', '#f0b676', '#e29a58', '#c67d41', '#9c5d2e'], rbGr: ['#c9ccd3', '#adb1bb', '#9296a3', '#777b89', '#595c69'], rbGrW: ['#ffffff', '#f8f7f6', '#eeedec', '#dbd9da', '#aaa7ac'],
    rbSn: ['#fffefb', '#fdf6ee', '#f4e9de', '#e3d3c6', '#bba798'], rbSnW: ['#ffffff', '#fffbf6', '#faf2e9', '#ecdfd3', '#c4b1a2'],
    rbKu: ['#93888f', '#7b7078', '#685e66', '#524950', '#383138'], rbKuH: ['#93888f', '#80757d', '#766b73', '#6e636b', '#383138'], rbKuF: ['#a89c9f', '#94888c', '#7f7479', '#685e64', '#4f464c'], rbKuW: ['#fff6e6', '#fbead2', '#f1dbbd', '#e0c4a0', '#b5946f'],
    rbSe: ['#a08a7e', '#86705f', '#6f5b4f', '#5a4940', '#443730'], rbSm: ['#b79f91', '#a88f81', '#977e71', '#806a5f', '#665349'] });

  const F = 'rbFur', W = 'rbWhite', V = 'rbFoot', DK = '#3b2b25', MO = '#5d4334', NP = '#d86a6e', RD = '#d9625c';
  const LIGHT = new Set(['rbFoot', 'rbMuz', 'rbChest', 'rbTail', 'rbLeg', 'rbPaw']), FURS = new Set(['rbFur', 'rbHead', 'rbEar', 'rbArm']);
  // ลายขน (เจ้าของเลือกครบ 2026-12-24): fur ขนหลัก · white ขนขาว · map สีเฉพาะส่วน · mark(ส่วน, มุม, u, v) แถบหรือแต้ม พิกัดนับจากกลางหัวหรือกลางตัว (มุมข้าง u = ทางหัว) · eye สีตาบนขนเข้ม
  const oval = (u, v, x, y, a, b) => ((u - x) / a) ** 2 + ((v - y) / b) ** 2 < 1;
  const DUTCH = { head: (u, v) => v > -8.4 && Math.abs(u) < 2.6 + (v - 2) * (v > 2 ? 1.1 : .17), headSide: (u, v) => u > 8.6 - Math.max(0, v - 1) * .9,
    side: u => u > 5.4, sit: (u, v) => Math.abs(u) < 7.4 || v < -1.6 && Math.abs(u) < 8.6, stand: (u, v) => Math.abs(u) < 6 || v < -1.6, lie: u => u < 1, flop: u => u < 2 };
  const SPOTS = { head: (u, v) => oval(Math.abs(u), v, 7.2, -.4, 4.4, 4.8), headSide: (u, v) => oval(u, v, 2.6, -.6, 4.6, 4.8), side: (u, v) => oval(u, v, -3, -4, 6, 4.4), sit: (u, v) => oval(u, v, 10, 1.4, 4, 4.2) || oval(u, v, -10.4, -1, 2.6, 2.6),
    stand: (u, v) => oval(u, v, 8.6, 1, 3.6, 4.6), rear: (u, v) => oval(u, v, 5, -3, 5, 4) || oval(u, v, -7, 2.6, 3, 2.6), lie: (u, v) => oval(u, v, 8.4, -4, 6, 4.4), flop: (u, v) => oval(u, v, 5.4, -5, 6, 4) };
  const SMUT = { head: (u, v) => oval(u, v, 0, 2, 2.6, 2.4), headSide: (u, v) => oval(u, v, 11, 2.4, 2.8, 2.2) }, on = (T, k, u, v) => !!T[k] && T[k](u, v);
  const COATS = {
    nousagi: { name: 'กระต่ายป่า' },
    shiro: { name: 'ขาวล้วน', fur: 'rbSn', white: 'rbSnW' },
    chin: { name: 'เทาชินชิลล่า', fur: 'rbGr', white: 'rbGrW' },
    orange: { name: 'ส้มครีม', fur: 'rbOr', white: 'rbFoot' },
    dutch: { name: 'ดัตช์แพนด้า', fur: 'rbKu', white: 'rbSnW', eye: '#1d1518', map: { rbHead: 'rbKuH', rbArm: 'rbSn', rbTail: 'rbKuF' }, mark: (t, k, u, v) => (t === 'rbHead' || t === 'rbFur') && on(DUTCH, k, u, v) ? t === 'rbHead' ? 'rbSnW' : 'rbSn' : null },
    broken: { name: 'ขาวแต้มน้ำตาล', fur: 'rbSn', white: 'rbSnW', map: { rbEar: 'rbFur' }, mark: (t, k, u, v) => (t === 'rbHead' || t === 'rbFur') && on(SPOTS, k, u, v) ? 'rbFur' : null },
    hima: { name: 'หิมาลายัน', fur: 'rbSn', white: 'rbSnW', map: { rbEar: 'rbSe', rbFoot: 'rbSe', rbPaw: 'rbSe', rbTail: 'rbSe' }, mark: (t, k, u, v) => t === 'rbLeg' && v > -.6 ? 'rbSe' : (t === 'rbMuz' || t === 'rbHead') && on(SMUT, k, u, v) ? 'rbSm' : null },
    otter: { name: 'ดำพุงครีม', fur: 'rbKu', white: 'rbKuW', eye: '#1d1518', map: { rbHead: 'rbKuH', rbFoot: 'rbKuF', rbLeg: 'rbKuF' } } };
  // เส้นคั่นในตัว: ขนเข้มใช้ขั้นสว่างสุด ขนขาวใช้ขั้นเข้มสุด ขนอื่นใช้ขั้นเงา · crease = เส้นโคนขาหลัง สีตามขนตรงจุดนั้น
  const STEP = { rbKu: 0, rbKuH: 0, rbKuF: 0, rbSe: 0, rbFoot: 4, rbSn: 4, rbSnW: 4, rbGrW: 4, rbKuW: 4 }, edge = r => RAMP[r][STEP[r] ?? 3], EY = () => lib.CO.eye || DK;
  const tint = (t, k = '', u = 0, v = 0) => { const c = lib.CO; return c.mark && c.mark(t, k, u, v) || c.map && c.map[t] || (LIGHT.has(t) ? c.white : FURS.has(t) ? c.fur : t); };
  const paint = (m, at) => (x, y) => { const t = m(x, y); return !lib.CO.fur ? t : at ? tint(t, ...at(x, y)) : tint(t); }, crease = (a, at, x0, y0, L) => L.forEach(([i, j]) => a.push([x0 + i, y0 + j, lib.CO.fur ? edge(tint(F, ...at(x0 + i + .5, y0 + j + .5))) : RAMP[F][3], 'fur']));

  // ---------- รูปทรง ----------
  const E = (cx, cy, rx, ry) => (x, y) => sdEll(x, y, cx, cy, rx, ry), C = (a, b, r, q = r) => (x, y) => sdCap(x, y, a[0], a[1], b[0], b[1], r, q);
  const S = (k, ...f) => (x, y) => f.slice(1).reduce((d, g) => smin(d, g(x, y), k), f[0](x, y)), floor = (f, y0 = 43.9) => (x, y) => Math.max(f(x, y), y - y0);
  const part = (z, R, sdf, mat, o = {}) => { const m = typeof mat === 'function' ? mat : () => mat, p = paint(m, o.at), q = o.contour, seam = (c, t, r) => c === RAMP[W][4] ? edge(LIGHT.has(t) ? r : tint('rbPaw')) : c === RAMP[F][3] ? edge(r) : c;
    return { z, R, sdf, ...o, mat: p, contour: lib.CO.fur ? (x, y) => { const c = typeof q === 'function' ? q(x, y) : q; return c && seam(c, m(x, y), p(x, y)); } : q }; };
  const two = f => (x, y) => f(x, y) || F;
  const line = () => RAMP[F][3], cream = () => RAMP[W][4], skin = (sdf, mat, at) => part(0, 9, sdf, mat, { name: 'skin', at, contour: (x, y) => LIGHT.has(mat(x, y)) ? cream() : line() });
  // หูทรงใบไม้: โคนแคบ กว้างสุดเหนือกลาง ปลายมน · an = มุมจากแนวตั้ง (บวก = เอนขวา) · bend = ปลายงอเพิ่ม · คืน [รูปหู, ในหูสีชมพู] · ปลายหูปัดเป็นครึ่งพิกเซล ไม่งั้นมีติ่งแหลม 1 จุด
  const leaf = (x, y, an, len, bend = 0) => { const at = (p, t, l) => [p[0] + Math.sin(t) * l, p[1] - Math.cos(t) * l], b = [x, y], m = at(b, an, len * .55).map(v => Math.round(v * 2) / 2), t = at(m, an + bend, len * .45).map(v => Math.round(v * 2) / 2), i0 = at(b, an, len * .3), i1 = at(m, an + bend, len * .3);
    return [(u, v) => Math.min(C(b, m, 2.2, 3)(u, v), C(m, t, 3, 2.3)(u, v)), (u, v) => Math.min(C(i0, m, 1, 1.5)(u, v), C(m, i1, 1.5, 1)(u, v))]; };

  // ---------- หน้า (X = กลางหัว Y = แถวบนของตา) · ตาเม็ดถั่วล้วนไม่มีจุดขาว ระยะตาและหัวกลมใกล้เคียงแมว (เจ้าของสั่ง 2026-12-23) ----------
  const eye = {
    open: (a, x, y) => { for (let j = 0; j < 4; j++) a.push([x, y + j, EY()], [x + 1, y + j, EY()]); },
    line: (a, x, y) => put(a, x - 1, y + 2, [[0, 0], [1, 0], [2, 0], [3, 0]], EY()), happy: (a, x, y) => put(a, x - 1, y + 1, [[0, 1], [1, 0], [2, 0], [3, 1]], EY()),
    down: (a, x, y) => { for (let j = 1; j < 4; j++) a.push([x, y + j, EY()], [x + 1, y + j, EY()]); }, sleepy: (a, x, y) => put(a, x - 1, y + 1, [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]], EY()), half: (a, x, y) => put(a, x - 1, y, [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1], [1, 2], [2, 2]], EY()),
    round: (a, x, y) => put(a, x - 1, y, [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2], [1, 3], [2, 3]], EY()) };
  const mouth = { w: (a, x, y) => put(a, x, y, [[-1, 1], [0, 2], [1, 1], [2, 1], [3, 2], [4, 1]], MO), dot: (a, x, y) => put(a, x, y, [[1, 2], [2, 2]], MO), flat: (a, x, y) => put(a, x, y, [[0, 2], [1, 2], [2, 2], [3, 2]], MO), sad: (a, x, y) => put(a, x, y, [[0, 3], [1, 2], [2, 2], [3, 3]], MO), none: () => {},
    yawn: (a, x, y) => { put(a, x, y, [[0, 1], [3, 1], [-1, 2], [4, 2], [-1, 3], [4, 3], [0, 4], [1, 4], [2, 4], [3, 4]], MO); put(a, x, y, [[1, 1], [2, 1]], '#ffffff'); put(a, x, y, [[0, 2], [1, 2], [2, 2], [3, 2]], RD); put(a, x, y, [[0, 3], [1, 3], [2, 3], [3, 3]], TONGUE); },
    open: (a, x, y) => { put(a, x, y, [[-1, 1], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 2], [3, 2], [1, 3], [2, 3]], DK); put(a, x, y, [[1, 2], [2, 2]], RD); } };
  // wig = จมูกขยับขึ้น 1 px (กระต่ายสบายใจขยับจมูกตลอด) · q(x, y, w, h) = จุดวางหลังเอียงหัว รูปตา จมูก ปากตั้งตรงเสมอ
  const face = (a, X, Y, o, q) => { let e = o.eye || 'open'; if (lib.IDLE === 'blink' && e === 'open') e = 'line'; const [ex, ey] = o.look || [0, 0];
    for (const x of [X - 7, X + 5]) eye[e](a, ...q(x + ex, Y + ey, 2, 4)); const [nx, ny] = q(X - 2, Y + 3, 4, 3);
    mouth[o.mouth || 'w'](a, nx, ny); put(a, nx, ny - (o.wig ? 1 : 0), [[1, 0], [2, 0]], NP); blush(a, ...q(X - 11, Y + 3, 3, 2)); blush(a, ...q(X + 8, Y + 3, 3, 2)); if (o.extra) o.extra(a, X, Y); };

  // หัวหน้าตรง: ปัดตำแหน่งเป็นพิกเซลเต็ม รูปหัวจึงเหมือนกันทุกเฟรม · th = เอียง · ears = มุมหู [ซ้ายจอ, ขวาจอ] · bend = ปลายหูงอ · muzzle = ขนาดขนขาวรอบปาก · noEars = ไม่วาดหู (ถูกดึงลงมาข้างหน้า)
  function headF(x0, y0, o = {}) {
    const hx = Math.round(x0), hyI = Math.round(y0), hy = hyI, th = o.th || 0, cs = Math.cos(th), sn = Math.sin(th), R = (x, y) => { const X = x - hx, Y = y - hy; return [hx + X * cs + Y * sn, hy - X * sn + Y * cs]; }, [eL, eR] = o.ears || [-.09, .09], [bL, bR] = o.bend || [0, 0], len = o.len || 14.6;
    const L = leaf(hx - 5, hy - 5.8, eL - (lib.IDLE === 'twitchR' ? .22 : 0), len, bL), Q = leaf(hx + 5, hy - 5.8, eR + (lib.IDLE === 'twitchL' ? .22 : 0), len, bR), sk = S(2, E(hx, hy, 11.8, 9.4), E(hx, hy + 2, 12.2, 7.2));
    const nE = o.noEars === true ? [1, 1] : o.noEars || [0, 0], none = () => 99, eL0 = nE[0] ? none : L[0], eR0 = nE[1] ? none : Q[0], iL = nE[0] ? none : L[1], iR = nE[1] ? none : Q[1];
    const f = (x, y) => { const [u, v] = R(x, y); return smin(sk(u, v), Math.min(eL0(u, v), eR0(u, v)), 1.4); };
    const mat = (x, y) => { const [u, v] = R(x, y); return sk(u, v) > .4 && Math.min(iL(u, v), iR(u, v)) < 0 ? 'rbInner' : sdEll(u, v, hx, hy + 5, ...(o.muzzle || [5, 2.9])) < 0 ? 'rbMuz' : sk(u, v) > .4 ? 'rbEar' : 'rbHead'; };
    const a = [], q = (x, y, w, h) => { const X = x + w / 2 - hx, Y = y + h / 2 - hyI; return [Math.round(hx + X * cs - Y * sn - w / 2), Math.round(hyI + X * sn + Y * cs - h / 2)]; }; face(a, hx, hyI, o.face || {}, q);
    const [lx, ly] = (o.face && o.face.look) || [0, 0], at = dx => { const [x, y] = q(hx + dx + lx, hyI + ly, 2, 4), [u, v] = R(x + 1, y + 2); return [u - hx, v - hy]; };
    return { wear: { T: (x, y) => { const [u, v] = R(x, y); return [u - hx, v - hy]; }, sc: 1, eyes: [at(-7), at(5)], bow: [6.4, -7.6, .35, 3, 1.05] }, hx, hy, part: part(2, 8, o.cut ? floor(f, o.cut) : f, mat, { name: 'head', contour: line, at: (x, y) => { const [u, v] = R(x, y); return ['head', u - hx, v - hy]; } }), a };
  }
  // หัวหันข้าง (ปัดตำแหน่งเช่นกัน ไม่งั้นปลายจมูกมีติ่งบางเฟรม): eb = หูเอนไปหลัง 0–1 · wig = จมูกขยับ · มีแค่ตากับจมูก ไม่มีเส้นปาก
  function headS(x0, y0, o = {}) {
    const hx = Math.round(x0 - .6) + .6, hyI = Math.round(y0), hy = hyI, eb = o.eb || 0, X = Math.round(hx + 3), Y = Math.round(hyI) - 1, a = [], an = -.2 - eb * 1.05, N = leaf(hx - 2.4, hy - 5, an - (lib.IDLE === 'twitchL' ? .2 : 0), 15.4, eb * -.12), B = leaf(hx + 1.4, hy - 5.4, an + .2 - (lib.IDLE === 'twitchR' ? .2 : 0), 14.6, eb * -.12)[0];
    const sk = S(2.6, E(hx - .2, hy, 10.4, 9.2), E(hx + 7, hy + 3, 4, 3.6)), e = o.e || (lib.IDLE === 'blink' ? 'line' : 'open'), nx = Math.floor(hx + 10.95) - 1;
    const hd = part(2, 8, (x, y) => smin(sk(x, y), N[0](x, y), 1.4), (x, y) => sk(x, y) > .4 && N[1](x, y) < 0 ? 'rbInner' : sdEll(x, y, hx + 8, hy + 5, 4.4, 3) < 0 ? 'rbMuz' : sk(x, y) > .4 ? 'rbEar' : 'rbHead', { name: 'headSide', contour: line, at: (x, y) => ['headSide', x - hx, y - hy] });
    eye[e](a, X, Y); const w = o.wig ? 1 : 0; put(a, nx, Y + 3 - w, [[0, 0], [0, 1]], NP); blush(a, X - 3, Y + 3);
    return { wear: { T: (x, y) => [(x - hx) / .88, (y - hy) / .9], sc: .88, side: 1, eyes: [[(X + 1 - hx) / .88, (Y + 2 - hy) / .9]], bow: FLIP ? [-3.6 - eb * 2.4, -7.4, -.4] : [2.6 - eb * 1.6, -9.6, .3, 2.05, .85] }, hx, hy, a, parts: [hd, part(1.7, 2.6, B, 'rbEar', { name: 'earFar', dim: 1, ground: false })] };
  }

  // ---------- เครื่องประดับ: ชิ้นเดียวกับแมว (accWear ใน js/pixelcat.js) ยึดกับจุดของกระต่าย ----------
  // แต่ละท่าคืน wear = { H หัว, N คอ, B ตัว } ตามนิยามจุดยึดใน pixelcat.js · H.bow = [u, v, มุม, z, ขนาด] ในพิกัดหัว · โบว์อยู่หูซ้ายของกระต่ายเสมอ: FLIP = กำลังวาดท่าหันซ้าย โบว์ย้ายไปหูใกล้
  let FLIP = false;
  const cloth = (f, ...cut) => (x, y) => Math.max(f(x, y), ...cut.map(c => c(x, y)));
  const neckF = H => ({ a: [H.hx - 8.4, H.hy + 9.6], b: [H.hx + 8.4, H.hy + 9.6] }), neckL = H => ({ a: [H.hx + 11, H.hy + 1], b: [H.hx + 16, H.hy + 7.6], short: 1 });
  // หัวกระต่ายกลมกว่าและมีหูยาว: FIT[ของ][หน้าตรง 0 · ข้าง 1] = พิกัดหัวกระต่าย → พิกัดหัวแมว ทีละชิ้นย่อย (ไม่ใส่ = ใช้พิกัดเดิม) · หมวกเป็นใบเล็กวางหน้าหู หมวกไหมพรมมีหูโผล่ขึ้นมา
  const at = (u0, v0, su, sv, cu, cv) => (u, v) => [(u - u0) / su + cu, (v - v0) / sv + cv];
  const FIT = {
    straw: [[at(0, -7.4, .64, .64, 0, -10.4)], [at(3, -7.6, .66, .66, -1.2, -10.4)]],
    knit: [[at(0, -6.4, .74, .56, 0, -7.6), at(0, -5.8, .74, .95, 0, -7.8), at(0, -13.2, 1, 1, 0, -17.4)], [at(-.2, -6.6, .68, .56, -1, -7.6), at(-.2, -6, .68, .95, -1, -7.8), at(.6, -13.4, 1, 1, -1, -17.4)]],
    sakura: [[at(7.4, -7, 1, 1, 7, -8.6)], [at(-3.4, -6.4, 1.2, 1.2, -3.8, -8.6)]], momiji: [[at(-8.5, -7.5, 1.1, 1.1, -8, -8.6)], [at(-4.6, -7, 1.28, 1.24, -5.6, -8.4)]], megane: [0, [(u, v, [[x, y]]) => [(u - x) / 1.35 + x, (v - y) / 1.3 + y]]],
    kitsune: [[at(9.2, -6.8, .92, .92, 9.6, -10.6)], [at(-6.6, -5.8, .95, .95, -7.6, -9.4)]], hachimaki: [[at(0, -5.8, .86, .9, 0, -6.6)], [at(-.2, -6, .86, .9, 0, -6.6)]],
    hanakan: [[(u, v) => [u / .92, (v + 7.4 - u * u * .032) / 1.3 - 10]], [(u, v) => [(u - .6) / 1.02, (v + 7.6 - (u + .4) * (u + .4) * .028) / 1.35 - 10]]] };
  const hat = (k, H) => { const fit = (FIT[k] || [])[H.side ? 1 : 0]; return !fit ? lib.accWear(k, { H }) : lib.accWear(k, { H }).map((q, i) => lib.accWear(k, { H: { ...H, T: (x, y) => (fit[i] || fit[0])(...H.T(x, y), H.eyes) } })[i]); };
  const necked = () => /(^|,)(scarf|suzu|yodare|bowtie|muffler|tenugui|tag|oma-)/.test(lib.ACC); // ใส่ของที่คอ: ตอนกินลดอุ้งเท้าลงให้เห็นของ
  // back = เห็นจากด้านหลัง: ของบนหัวอยู่บนท้ายทอยแต่หลังก้น ไม่มีแว่น ของที่คอถูกตัวบัง
  const dress = w => { const acc = String(lib.ACC).split(','), out = [], { H, N, B } = w, oma = N && lib.omaK(lib.ACC), bow = () => { const p = lib.bowPart(...H.bow); return { ...p, sdf: (x, y) => H.sc * p.sdf(...H.T(x, y)) }; };
    if (H) { for (const k of acc) if (!w.back || k !== 'megane') out.push(...hat(k, H).map(q => w.back && k === 'hachimaki' ? { ...q, mat: () => 'acwhite' } : q)); if (acc.includes('bow')) out.push(bow()); }
    if (w.back) return [...out.map(q => ({ ...q, z: q.z / 100 - .38 })), ...lib.accWear(lib.ACC, { B })];
    const hats = out.length;
    if (N && acc.includes('scarf')) { out.push({ z: 1.9, R: 2.4, ground: false, sdf: C(N.a, N.b, 2.4), ramp: 'scarf', contour: RAMP.scarf[4] });
      if (!N.short) out.push({ z: 1.95, R: 2, ground: false, skipUp: true, sdf: C([N.b[0] - 3, N.b[1] + 1.2], [N.b[0] - 1.4, N.b[1] + 5.4], 1.9, 1.5), ramp: 'scarf', contour: RAMP.scarf[4] }); }
    if (oma) out.push(...lib.omaP(...N.a, ...N.b, oma));
    // ป้ายชื่อของกระต่ายเป็นรูปแครอท (แมว = ปลา หมา = กระดูก): หัวแครอทเฉียง ปลายแหลม ใบเขียวสองแฉก ห้อยใต้สายปลอกคอ
    if (N && acc.includes('tag')) { const mx = Math.round((N.a[0] + N.b[0]) / 2) + .5, my = Math.round((N.a[1] + N.b[1]) / 2 + 2.4) + .5, ac = { ac: 1, ground: false, cast: false };
      out.push({ ...ac, z: 1.92, R: 1, sdf: C(N.a, N.b, .9), ramp: 'acbrown', contour: RAMP.acbrown[4] }, { ...ac, z: 1.96, R: 1, skipUp: true, sdf: (x, y) => Math.min(C([mx + 1.6, my - .6], [mx + 4.4, my - 1.6], .9)(x, y), C([mx + 1.6, my - .2], [mx + 4.2, my + 1], .9)(x, y)), ramp: 'acgreen', contour: RAMP.acgreen[4] },
        { ...ac, z: 1.97, R: 1.6, skipUp: true, sdf: C([mx + 1, my], [mx - 3.6, my + 1], 2, .9), ramp: 'acmaple', contour: RAMP.acmaple[4] }); }
    const big = (q, k) => ({ ...q, sdf: (x, y) => k * q.sdf(N.m[0] + (x - N.m[0]) / k, N.m[1] + (y - N.m[1]) / k), mat: (x, y) => q.mat(N.m[0] + (x - N.m[0]) / k, N.m[1] + (y - N.m[1]) / k) });
    const neck = out.splice(hats).concat(lib.accWear(acc.filter(k => k !== 'tag').join() || 'none', { N }).map(q => acc.includes('bowtie') && q.ramp === 'acnavy' ? big(q, 1.2) : q));
    return [...out, ...neck.map(q => ({ ...q, sdf: cloth(q.sdf, (x, y) => y - 43.4, x => x - 46.4) })), ...lib.accWear(lib.ACC, { B })]; };

  // ---------- นั่งหันหน้า: ตัวรูปไข่ ก้นใหญ่ เท้าหลังแบนยาวโผล่สองข้าง ขาหน้าสั้นชิดกัน ----------
  // dy = กระโดดลอย · legs: book ถือหนังสือ · arms [ซ้ายจอ, ขวาจอ] = จุดที่อุ้งเท้าหน้ายกไปถึง (ยกจากไหล่) · pull [ซ้าย, ขวา] = หูที่ถูกดึงลงมาข้างแก้ม [กลาง, ปลาย] · fx
  function sitBun(o = {}) {
    const hy = o.hy || 0, by = o.dy || 0, H = headF(24 + (o.hx || 0), 25 + by + hy, o), foot = s => C([24 + s * 7, 41.9 + by], [24 + s * 11, 41.9 + by], 2.1, 2), feet = (x, y) => Math.min(foot(-1)(x, y), foot(1)(x, y)), chest = o.arms && o.arms[0] ? E(24, 36.6 + by, 5.4, 5) : E(24, 38 + by, 6.4, 7.6), a = [];
    const fl = (cx, z) => part(z, 6, S(1.1, E(cx, 38.6 + by, 2.4, 3.6), E(cx, 41.4 + by, 2.7, 2.4)), 'rbLeg', { at: (x, y) => ['leg', x - cx, y - 41 - by], ground: false, skipUp: true, shade: false, cast: false, contour: (x, y) => y > 38 + by ? cream() : false });
    const bS = S(3, E(24, 36.4 + by, 12, 8), E(24, 32 + by, 9, 6)), wear = { H: H.wear, N: neckF(H), B: { S: bS, top: 28 + by, bot: 39.6 + by, cx: 24, view: 'front', a: [13.6, 34.8 + by], b: [34.4, 34.8 + by], pack: [24, 32.4 + by, 28, 9] } };
    const up = Math.max(0, -by), parts = [skin(floor(S(1.6, bS, foot(-1), foot(1)), 43.9 + by), two((x, y) => feet(x, y) < .2 && y > 39.6 + by ? V : chest(x, y) < 0 && 'rbChest'), (x, y) => ['sit', x - 24, y - 36.4 - by]), H.part];
    if (o.legs === 'book') parts.push(part(2.6, 3, (x, y) => lib.sdBox(x, y, 24, 39, 9.4, 3.8), (x, y) => y > 41 ? 'rbPage' : 'rbBook', { ground: false, contour: RAMP.rbBook[4] }), ...[-1, 1].map(s => part(2.7 + s * .01, 2, E(24 + s * 8.6, 39, 2.8, 2.6), 'rbPaw', { ground: false, contour: cream })));
    else { const A = o.arms || []; [[21.6, 1.5], [26.4, 1.55]].forEach(([cx, z], i) => { if (!A[i]) parts.push(fl(cx, z)); }); A.forEach((p, i) => { if (p) parts.push(arm(i ? 1 : -1, p, o.armZ || 2.5)); }); }
    (o.pull || []).forEach((p, i) => { if (p) parts.push(pulled(H.hx + (i ? 1 : -1) * 7, H.hy - 5.4, ...p)); });
    a.push(...H.a.filter(([x, y]) => !parts.some(q => (q.name === 'arm' || q.name === 'earDown') && q.sdf(x + .5, y + .5) < 0))); if (o.leaf) parts.push(...greens(...o.leaf)); if (o.fx) o.fx(a, by);
    return { wear, parts, decals: a, shadow: [24, 44.4, 16 - up, 2.4 - up * .15], ground: up ? 0 : 44 };
  }
  // แขนหน้ายกจากไหล่ งอศอก ปลายเป็นอุ้งเท้ากลมสีครีม
  const arm = (s, [px, py], z) => { const sh = [24 + s * 6.4, 38.4], el = [(sh[0] + px) / 2 + s * 1.6, Math.max(py + 2, (sh[1] + py) / 2 + 1)], pw = E(px, py, 2.8, 2.7);
    return part(z + s * .02, 2.8, S(1.2, C(sh, el, 2.6, 2.4), C(el, [px, py + .4], 2.3, 2.1), pw), (x, y) => pw(x, y) < .6 ? 'rbPaw' : 'rbArm', { name: 'arm', ground: false, cast: false, shade: false, contour: (x, y) => pw(x, y) < .8 ? cream() : y > 37 ? false : line() }); };
  // หูที่ถูกดึงลงมาข้างหน้า: เห็นด้านในสีชมพู
  const pulled = (x0, y0, m, t) => part(2.4, 2.8, (x, y) => Math.min(C([x0, y0], m, 2.2, 2.9)(x, y), C(m, t, 2.9, 2.1)(x, y)), (x, y) => Math.min(C([x0, y0 + 2], m, .9, 1.4)(x, y), C(m, t, 1.4, .8)(x, y)) < 0 ? 'rbInner' : 'rbEar', { name: 'earDown', ground: false, contour: line });
  // ใบผักยื่นจากปากเฉียงลง: ก้านสั้น ใบรีมีเส้นกลางใบ · eaten = ระยะที่กินไปแล้ว (px) ใบเลื่อนเข้าปาก ส่วนที่เลยปากหายไป
  const greens = (x, y, eaten) => { const c = .8, n = .6, uv = (X, Y) => [(X - x) * c + (Y - y) * n + eaten, -(X - x) * n + (Y - y) * c];
    return eaten > 14 ? [] : [part(2.62, 2.4, (X, Y) => { const [u, v] = uv(X, Y); return Math.max(Math.min(sdCap(u, v, 0, 0, 5, 0, 1, 1), smin(sdEll(u, v, 8.4, 0, 4.6, 3.7), sdEll(u, v, 12, 0, 3.6, 2.6), 1.6)), eaten - u); }, (X, Y) => { const [u, v] = uv(X, Y); return Math.abs(v) < .55 && u < 13 ? 'rbRib' : 'rbLeaf'; }, { ground: false, contour: RAMP.rbLeaf[4] })]; };
  // ---------- ยืนสองขา: เท้าหลังรับน้ำหนัก ตัวยืด อุ้งเท้าหน้าห้อยหรือประกบกันที่อก ----------
  function standBun(o = {}) {
    const a = [], H = headF(24 + (o.hx || 0), 22 + (o.hy || 0), { len: 11.6, ...o }), foot = s => C([24 + s * 4.6, 41.9], [24 + s * 8, 41.9], 2.1, 2), feet = (x, y) => Math.min(foot(-1)(x, y), foot(1)(x, y)), belly = E(24, 35, 5.6, 8.2), bS = S(3, E(24, 37, 10, 7), E(24, 31, 7.8, 7)), [px, py] = o.paws || [3.4, 34]; a.push(...H.a); if (o.fx) o.fx(a);
    return { wear: { H: H.wear, N: neckF(H), B: { S: bS, top: 27, bot: 39.6, cx: 24, view: 'front', a: [16.8, 31.4], b: [31.2, 31.4], pack: [24, 31, 25, 9] } }, parts: [skin(floor(S(1.6, bS, foot(-1), foot(1))), two((x, y) => feet(x, y) < .2 && y > 39.6 ? V : belly(x, y) < 0 && 'rbChest'), (x, y) => ['stand', x - 24, y - 37]), H.part,
      ...[-1, 1].map(s => part(1.6 + s * .02, 2.6, S(1.1, C([24 + s * 6.6, 32.4], [24 + s * (px + 1), py], 2.4, 2.1), E(24 + s * px, py + .8, 2.4, 2.3)), (x, y) => Math.hypot(x - 24 - s * px, y - py - .8) < 2.9 ? 'rbPaw' : 'rbArm', { ground: false, cast: false, shade: false, contour: (x, y) => Math.hypot(x - 24 - s * px, y - py - .8) < 3.1 ? cream() : y < 33 ? false : line() }))], decals: a, shadow: [24, 44.4, 13, 2.2], ground: 44 };
  }
  // ---------- หันหลังงอน: เห็นก้น หางกลมกลางตัว หูจากด้านหลัง (ไม่เห็นหน้า) · turn = หูข้างหนึ่งบิดมาฟัง ----------
  function rearBun(turn) {
    const foot = s => C([24 + s * 8, 42], [24 + s * 10.4, 42], 2, 1.9), feet = (x, y) => Math.min(foot(-1)(x, y), foot(1)(x, y)), L = leaf(19, 20.4, -.12 - turn * .3, 14.6), Q = leaf(29, 20.4, .12, 14.6), sk = S(2, E(24, 26, 11.6, 9), E(24, 28, 12, 7)), tail = E(24, 38, 3.8, 3.5), bS = S(3, E(24, 36.4, 12.2, 8), E(24, 32, 9.4, 6));
    return { wear: { back: 1, H: { T: (x, y) => [24 - x, y - 26], sc: 1, bow: [6.4, -7.6, .35, 3, 1.05] }, B: { S: cloth(bS, (x, y) => 27.6 - y), top: 27, bot: 39.6, cx: 60, view: 'side', pack: [24, 31, 13, 9], cape: [[17, 27.6], [31, 27.6], [35.4, 39.6], [12.6, 39.6]] } }, parts: [skin(floor(S(1.6, bS, foot(-1), foot(1))), two((x, y) => feet(x, y) < .2 && y > 39.8 && V), (x, y) => ['rear', x - 24, y - 36.4]), part(-.4, 8, (x, y) => smin(sk(x, y), Math.min(L[0](x, y), Q[0](x, y)), 1.4), (x, y) => sk(x, y) > .4 ? 'rbEar' : 'rbHead', { name: 'headBack', at: (x, y) => ['headBack', x - 24, y - 26], ground: false, contour: line }), part(1.5, 3.6, tail, 'rbTail', { name: 'tail', ground: false, cast: false, contour: cream })], decals: [], shadow: [24, 44.4, 16, 2.4], ground: 44 };
  }

  // ---------- มุมข้าง (วาดหันขวา · ท่า …L เอนจินกลับด้านให้) ----------
  // r = สะโพก c = อก h = หัว [x, y] · hip โคนขาหลัง · heel ส้น toe ปลายเท้าหลัง · fp อุ้งเท้าหน้า · hf ff = เท้าข้างไกลเลื่อนจากข้างใกล้ (far = [ส้น, ปลายเท้า] ของเท้าหลังข้างไกลเอง) · face = หัวหันหาผู้ชม
  const REST = { r: [18.4, 33.4], c: [28.4, 34], h: [33.6, 26], heel: [12, 42], toe: [18.8, 42.1], fp: [31, 41.8], hf: [2.6, 0], ff: [4.6, 0], up: 0 };
  function sideBun(o = {}) {
    const q = { ...REST, ...o }, fh = q.far || [[q.heel[0] + q.hf[0], q.heel[1] + q.hf[1]], [q.toe[0] + q.hf[0], q.toe[1] + q.hf[1]]], a = [], [rx, ry] = q.r, [cx, cy] = q.c, hip = q.hip || [rx - 2.4, ry + 2.2], tail = q.tail || [rx - 11.4, ry + 1.4];
    const hind = ([e, t], k) => S(1.6, C([hip[0], hip[1]], [e[0], e[1] - .4], 5 * k, 2.4), C(e, t, 2, 1.9));
    const fore = (dx, dy) => S(1.2, C([cx + 1.4, cy + 1.6], [q.fp[0] + dx - .6, q.fp[1] + dy - 1], 3, 2.2), E(q.fp[0] + dx, q.fp[1] + dy, 2.8, 2.1)), H = q.face ? headF(q.h[0], q.h[1], q.face) : headS(q.h[0], q.h[1], q);
    const neck = C([cx - 1, cy - 2], [q.h[0] - 1.4, q.h[1] + 4], 6.4, 5), all = floor(S(2.8, S(3, E(rx, ry, 11, 8), E(cx, cy, 7.6, 6.4)), neck, hind([q.heel, q.toe], 1), fore(0, 0), E(tail[0] + .4, tail[1], 2.9, 2.7)));
    const sole = C(q.heel, q.toe, 2, 1.9), tw = E(tail[0] - .2, tail[1] + .6, 3, 2.7), belly = E((rx + cx) / 2 + 2, Math.max(ry, cy) + 7, 6.6, 1.8), paw = (x, y) => Math.hypot(x - q.fp[0], y - q.fp[1]) < 3.3;
    const ln = Math.hypot(cx - rx, cy - ry) || 1, ax = (cx - rx) / ln, ay = (cy - ry) / ln, at = (x, y) => ['side', (x - rx) * ax + (y - ry) * ay, -(x - rx) * ay + (y - ry) * ax];
    const white = two((x, y) => sole(x, y) < .2 ? V : tw(x, y) < 0 ? 'rbTail' : q.up > 1 && belly(x, y) < 0 ? 'rbChest' : paw(x, y) && V), farM = fur => (x, y) => Math.min(C(...fh, 2, 1.9)(x, y) - .35, Math.hypot(x - q.fp[0] - q.ff[0], y - q.fp[1] - q.ff[1]) - 3.2) < 0 ? V : fur;
    const far = (f, fur) => part(-1, 2.6, floor(f), farM(fur), { dim: 1, ground: false, cast: false, shade: false });
    if (q.thigh !== false && !q.face) crease(a, at, Math.round(rx), Math.round(ry), [[-4, -2], [-3, -3], [-2, -3], [-1, -3], [0, -3], [1, -2], [2, -1], [3, 0], [3, 1], [4, 2], [4, 3]]);
    a.push(...H.a); if (q.fx) q.fx(a);
    const nA = q.face ? [H.hx - 8.2, H.hy + 9.2] : [H.hx - 11, H.hy + 3.8], nB = q.face ? [H.hx + 8.2, H.hy + 9.2] : [H.hx - 3, H.hy + 10.8], low = Math.max(ry, cy) + 5.4, w = (u, v) => [rx + u * ax - v * ay, ry + u * ay + v * ax];
    const wear = { H: H.wear, N: { a: nA, b: nB }, B: { S: cloth(S(3, E(rx, ry, 11, 8), E(cx, cy, 7.6, 6.4)), (x, y) => at(x, y)[2] - 5.2, (x, y) => -8 - at(x, y)[1]), top: 0, bot: low, cx: cx + 3, view: 'side', pack: [rx + 1.6, ry - 7, 10, 8], cape: [w(6, -8.2), w(-1, -8.2), w(-6.4, -6.6), w(-9.8, -2), w(-9.4, 5), w(ln + 1, 5.6), w(ln + 3, 0)] } };
    return { wear, parts: [skin(all, white, at), ...(q.face ? [H.part] : H.parts), far(hind(fh, .7), F), far(fore(...q.ff), 'rbArm')], decals: a, shadow: [22.5, 44.4, 16 - q.up * .7, 2.4 - q.up * .12], ground: q.up > 1 ? 0 : 44 };
  }

  // ---------- จังหวะกระโดด: ย่อ → ถีบส้นยก → ลอยยืดตัว → เท้าหน้าลง → เท้าหลังตวัดมาลงชิดเท้าหน้า → เก็บตัว ----------
  // เท้าที่แตะพื้นอยู่กับที่ในฉาก: ตำแหน่งเท้าในภาพ = ตำแหน่งตอนพัก − ระยะที่ตัวเลื่อนไปแล้ว (a) หรือ + ระยะที่เหลือก่อนถึงจุดลง (z) ตามค่าใน HOP
  const HOP = { walk: { len: 14, hop: [{ d: 90, a: 0 }, { d: 70, a: 2 }, { d: 60, a: 4 }, { d: 80 }, { d: 80 }, { d: 70, z: 3 }, { d: 80, z: 1 }, { d: 170, z: 0 }] },
    run: { len: 24, hop: [{ d: 45, a: 0 }, { d: 45, a: 4 }, { d: 65 }, { d: 65 }, { d: 45, z: 5 }, { d: 45, z: 1 }] } };
  const hops = (up, eb) => [
    { r: [18, 34.2], c: [27.6, 35.4], h: [33, 28 - up], eb: eb * .3 },
    { r: [18.4, 32.2], c: [28.6, 31.6], h: [34, 24.4 - up], heel: [12, 39.4], toe: [16.8, 42.1], fp: [34, 37.6], ff: [2.6, .8], eb: eb * .6, thigh: false },
    { r: [18.6, 30.4], c: [29, 28.8], h: [34.2, 22.6], heel: [10, 37.4], toe: [14.8, 42.1], fp: [36, 33.8], ff: [2, 1.4], eb: eb * .9, thigh: false, tail: [7.8, 28.6], up: 2 },
    { r: [18.8, 27.6], c: [29, 27.8], h: [34.2, 22], heel: [9, 35], toe: [4.6, 38.4], fp: [37, 33], hf: [3, .8], ff: [1.6, 1.8], eb, thigh: false, tail: [8, 24.6], up: 6 },
    { r: [18.8, 27.4], c: [28.6, 29.6], h: [34, 24], heel: [12.4, 35.6], toe: [9.6, 39.4], fp: [36, 37.4], hf: [3, .4], ff: [1.8, -1], eb, thigh: false, tail: [7.8, 25.4], up: 5 }];
  const WALK = [...hops(0, .55), { r: [18.8, 29.2], c: [28.4, 32.8], h: [33.6, 26], heel: [15.4, 37], toe: [20.8, 39.6], fp: [34, 41.8], hf: [2.4, .2], ff: [3, 0], eb: .35, thigh: false, tail: [7.8, 28.4], up: 1 }, { r: [18.6, 32], c: [28.2, 34.2], h: [33.4, 27], heel: [13.4, 41], toe: [19.8, 42.1], fp: [32, 41.8], ff: [3.8, 0], eb: .15 }, {}];
  const [r0, , r2, r3, r4] = hops(1, 1), RUN = [{ ...r0, eb: .8 }, { ...r2, r: [18.6, 31], c: [29, 29.4], up: 2 }, { ...r3, r: [18, 27], c: [29.4, 27.2], h: [34.4, 21.6], heel: [8, 33.4], toe: [3.8, 36.6], fp: [38, 31.8], tail: [7.4, 24], up: 7 }, { ...r4, up: 6 },
    { r: [18.8, 28.6], c: [28.2, 33], h: [33.6, 25.4], heel: [18.6, 36.8], toe: [24.4, 38.8], fp: [36, 41.8], ff: [2.4, 0], hf: [2, .2], eb: .8, thigh: false, tail: [7.8, 27.6], up: 1 }, { r: [18.8, 31.6], c: [28, 34], h: [33.2, 26.2], heel: [13.4, 41], toe: [19.8, 42.1], fp: [32, 41.8], ff: [3.8, 0], eb: .7 }];

  // ---------- ดีใจ: บิงกี้ (ビンキー) กระโดดบิดตัวกลางอากาศ สะโพกกับหัวหันคนละทาง ตาเปิด ไม่หยีตา ----------
  const glad = { mouth: 'open' };
  const BINKY = [
    { r: [18.4, 34.4], c: [28, 35.8], h: [31, 30], face: { ears: [-.3, .1], face: glad } },
    { r: [18.2, 31.2], c: [27.4, 29], h: [31, 23], heel: [10.4, 37.8], toe: [15.4, 42.1], fp: [34, 35.4], ff: [3, .6], thigh: false, tail: [7.4, 29], up: 2, face: { ears: [-.75, -.4], len: 13.6, face: glad } },
    { r: [18, 26.6], c: [27, 24.6], h: [30.6, 19], heel: [8.6, 33], toe: [4.4, 36.4], hf: [4, 1.4], fp: [33.4, 31], ff: [3.6, -.8], thigh: false, tail: [7.6, 22.4], up: 9, face: { th: -.14, ears: [-1.05, -.62], len: 11.4, face: glad } },
    { r: [18.6, 25.8], c: [27, 25], h: [29.6, 20], heel: [8.6, 29.2], toe: [3.8, 27], hf: [1.4, 4.6], fp: [32, 32.4], ff: [4, -1.6], thigh: false, tail: [9.4, 19.8], up: 10, face: { th: .16, ears: [-1.1, .3], len: 11.4, face: glad } },
    { r: [18.2, 27], c: [27.4, 27.6], h: [31, 21.6], heel: [11, 34.2], toe: [7.6, 37.8], hf: [3, .6], fp: [34.6, 35.6], ff: [2.8, .4], thigh: false, tail: [7.4, 25], up: 7, face: { th: .06, ears: [-.55, .4], len: 13, face: glad } },
    { r: [18.6, 30.6], c: [28, 33.6], h: [31.4, 27], heel: [14.4, 38.2], toe: [20, 40.6], fp: [34, 41.8], ff: [3, 0], thigh: false, tail: [7.6, 29.6], up: 1, face: { ears: [-.15, .3], len: 14.6, face: glad } },
    { r: [18.4, 34], c: [28, 35.2], h: [31, 29], face: { ears: [-.2, .2], face: { eye: 'happy', mouth: 'open' } } },
    { h: [31, 27], face: { ears: [-.09, .09], face: { eye: 'happy', mouth: 'open', wig: true } } }];

  // ---------- หลับ: นอนเหยียด ขาหลังเหยียดออกข้างหลัง คางวางบนอุ้งเท้า หูพักหลวมๆ ไปทางหลัง ไม่แนบแน่น (หูแนบแน่น = เครียด) · ตาเป็นขีด - - (เจ้าของสั่ง 2026-12-23) ----------
  function lieBun(br, wig, o = {}) {
    const a = [], hx = 15, H = headF(hx, 32, { ears: [.86, 1.34], bend: [.24, .16], len: 14.6, cut: 42.8, muzzle: [4, 2.7], face: { eye: 'line', mouth: 'dot', wig }, ...o }), foot = C([38.4, 41.8], [43.4, 42], 2, 1.9), tail = E(41, 33, 2.8, 2.6);
    const all = floor(S(2, S(3, E(25, 37.6 - br * .3, 10, 6 + br * .3), E(34, 36.8 - br * .5, 7.8, 6.6 + br * .5)), foot, tail), 43.4), paw = (cx, z) => part(z, 2.2, floor(E(cx, 42, 3.1, 2)), V, { ground: false, cast: false, contour: cream });
    crease(a, (x, y) => ['lie', x - 25, y - 37.6], 34, 36, [[-5, 2], [-5, 1], [-4, 0], [-3, -1], [-2, -2], [-1, -2], [0, -2], [1, -2]]); a.push(...H.a);
    const wear = { H: H.wear, N: neckL(H), B: { S: cloth(S(3, E(25, 37.6 - br * .3, 10, 6 + br * .3), E(34, 36.8 - br * .5, 7.8, 6.6 + br * .5)), x => x - 39.4), top: 0, bot: 41.4, cx: 60, view: 'lie', pack: [33.4, 29.6 - br, 9, 7], cape: [[26, 31.4], [36, 30.2 - br], [40.4, 35], [39, 41.2], [27, 41.2]] } };
    return { wear, parts: [skin(all, two((x, y) => foot(x, y) < .2 ? V : E(41.8, 33.2, 2.8, 2.6)(x, y) < 0 && 'rbTail'), (x, y) => ['lie', x - 25, y - 37.6]), part(-1, 2.2, floor(C([39, 40.6], [44.4, 40.4], 1.9, 1.8)), V, { dim: 1, ground: false, cast: false }), H.part, paw(hx - 4, 2.3), paw(hx + 4, 2.31)], decals: a, shadow: [25, 44.4, 20, 2.8], ground: 43 };
  }

  // ---------- ไว้ใจ: ล้มตัวนอนตะแคงโชว์พุง (バタン) หน้าตรง คางแตะพื้น ขาเหยียดมาข้างหน้า ----------
  function flopBun(f) {
    const a = [], k = [0, 1, 0, -1][f], br = [0, .4, .7, .4][f], H = headF(15, 32, { ears: [.7, 1.2], bend: [.3, .2], cut: 42.8, face: { eye: 'happy', mouth: 'open', wig: f === 1 } }); a.push(...H.a); heart(a, 38 + (f % 2), 17 - f);
    const leg = (x0, y0, x, y, w) => S(1.4, C([x0, y0], [x, y], w, 2), E(x, y, 2.8, 2)), F1 = [25.4, 41.6], H1 = [43, 41.4 - (k > 0 ? 1 : 0)], pawAt = (x, y) => Math.hypot(x - F1[0], y - F1[1]) < 2.9 || x > 40.4 && y > 38.8, belly = E(33, 40.4, 4.2, 2.4);
    const body = floor(S(2, E(29.4, 36.8 - br * .5, 11.6, 6.8 + br * .5), leg(24.6, 38.6, ...F1, 2.6), leg(36.6, 37.6, ...H1, 4)), 43.4);
    crease(a, (x, y) => ['flop', x - 29.4, y - 36.8], 36, 36, [[-3, 2], [-3, 1], [-2, 0], [-1, -1], [0, -1], [1, -1]]);
    const wear = { H: H.wear, N: neckL(H), B: { S: cloth(E(29.4, 36.8 - br * .5, 11.6, 6.8 + br * .5), x => x - 38.6), top: 0, bot: 39.6, cx: 60, view: 'lie', pack: [33, 30 - br, 9, 7], cape: [[26, 31.4], [34, 30.4 - br], [39, 34.4], [37.4, 39.6], [27, 39.6]] } };
    return { wear, parts: [skin(body, two((x, y) => pawAt(x, y) ? V : belly(x, y) < 0 && 'rbChest'), (x, y) => ['flop', x - 29.4, y - 36.8]), part(-1, 2.2, floor(leg(37, 35.4, 44, 37.6, 2.6), 43.4), x => x > 41.2 ? V : F, { dim: 1, ground: false, cast: false }), H.part], decals: a, shadow: [25, 44.2, 20, 2.6], ground: 43 };
  }

  const wig8 = [0, 1, 0, 1, 0, 0, 0, 0];
  const arcs = (a, o) => { put(a, 6, 19 + o, [[1, 0], [0, 1], [0, 2], [1, 3]], FX); put(a, 40, 20 - o, [[0, 0], [1, 1], [1, 2], [0, 3]], FX); }, quest = (a, x, y) => put(a, x, y, [[1, 0], [2, 0], [0, 1], [3, 1], [3, 2], [2, 3], [2, 5]], GOLD);
  const mix = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
  // ล้างหน้า: อุ้งเท้าถูปิดตาแล้วรูดลงมาถึงคาง สลับซ้ายขวา (แขนบังตามิด เจ้าของสั่ง 2026-12-24) · เช็ดหู: ดึงหูขวาจอลงมาข้างแก้ม รูดจากโคนถึงปลาย
  const WASH = [[30, 27.6], [30, 29.2], [28.4, 32.6], [29.4, 34.8], [32.4, 33.6], [33.2, 31.6]], EARW = [0, .35, .7, 1, .7, .35, 0, .5];
  const poses = {
    sit: f => sitBun({ face: { wig: wig8[f] } }),
    think: f => sitBun({ th: .1, ears: [-.35, .06], bend: [-.9, 0], face: { look: [1, -1], mouth: 'dot', wig: f === 1 }, fx: a => { for (let i = 0; i < [1, 2, 3, 3][f]; i++) put(a, [39, 42, 44][i], [15, 10, 5][i], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], i === 2 && f === 3 ? GOLD : FX); } }),
    read: f => sitBun({ legs: 'book', ears: [-.16, .16], face: { eye: f === 3 ? 'line' : 'down', look: [[0, 1, 1, 0][f], 0], mouth: 'dot', wig: f === 1 }, fx: a => { put(a, 20, 37, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], '#fff1e2'); put(a, 20, 39, [[0, 0], [1, 0], [2, 0]], '#fff1e2'); } }),
    // เสียใจ: หูพับตกข้างหัว น้ำตาไหล (หูตก ไม่แนบแน่น)
    sad: f => sitBun({ hy: f === 2 ? 2 : 1, ears: [-.7, .7], bend: [-1.7, 1.7], face: { eye: 'down', mouth: 'sad', extra: (a, X, Y) => { const t = f % 4; a.push([X - 7, Y + 4 + t, TEAR]); if (t) a.push([X - 7, Y + 3 + t, TEAR]); if (f % 2) a.push([X + 6, Y + 4, TEAR]); } } }),
    curl: f => { const p = lieBun([0, .5, .9, .5][f], f === 2); zz(p.decals, 32 + (f > 1 ? 1 : 0), 14 - (f > 1 ? 1 : 0), false); if (f !== 1) zz(p.decals, 38, 7, true); return p; },
    // อาบแดด: นอนเหยียดเหมือนท่าหลับแต่เงยหน้า หูตั้งเอนสบาย
    bask: f => lieBun([0, .5, .9, .5][f], f === 1, { ears: [.12, .5], bend: [.1, .2], muzzle: [5, 2.9], face: { eye: 'line', mouth: 'w', wig: f === 1 } }),
    doze: f => sitBun({ hy: [0, 0, 1, 1, 2, 2, -1, 0][f], ears: [.12, .2, .32, .42, .55, .55, .06, .1].map(v => [-v, v])[f], face: { eye: ['sleepy', 'sleepy', 'sleepy', 'line', 'line', 'line', 'open', 'sleepy'][f], mouth: 'dot' }, fx: a => { if (f > 2 && f < 6) zz(a, 42, 11 - f, false); } }),
    // กิน: แทะใบผักจากปลายก้าน ใบหดเข้าปากทีละนิด แก้มขยับ
    eat: f => sitBun({ hy: f % 2 ? 0 : 1, arms: necked() ? [[19.6, 39.6], [27.4, 39.6]] : [[20.6, 37], [27, 37.4]], leaf: [25, 31.4 + (f % 2 ? 0 : 1), [0, 2, 4, 6, 8, 10, 12, 15][f]], ears: [-.14, .14 + (f % 2) * .05], face: { eye: f > 5 ? 'happy' : 'open', mouth: f % 2 ? 'flat' : 'dot', wig: f % 2 === 1 } }),
    // เขิน: ดึงหูสองข้างลงมาแนบแก้ม มองหลบ แก้มแดงลามถึงหู
    shy: f => sitBun({ hy: 1, ears: [-.2, .2], noEars: true, pull: [[[12.6, 26], [13.6 + (f % 2) * .4, 33.4]], [[35.4, 26], [34.4 - (f % 2) * .4, 33.4]]], arms: [[16, 35], [32, 35]], face: { eye: 'down', look: [1, 0], mouth: 'dot' }, fx: a => { for (const [x, y] of [[13, 29], [32, 29], [15, 30], [30, 30]]) put(a, x, y, [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], BLUSH); } }),
    curious: f => sitBun({ th: [.14, .2, .2, .14][f], ears: [-.3, .02], bend: [f === 1 || f === 2 ? -1.1 : -.7, 0], face: { mouth: 'dot', wig: f === 1 || f === 3 }, fx: a => quest(a, 41, f === 1 || f === 2 ? 2 : 3) }),
    birdwatch: f => standBun({ ears: [-.1, .1 + (f % 2) * .1], face: { look: [1, -1], mouth: f % 2 ? 'open' : 'w', wig: f % 2 === 1 } }),
    // ขออาหาร: ยืนสองขา อุ้งเท้าประกบกัน จมูกฟุดฟิด
    beg: f => standBun({ hy: [0, -1, -1, 0][f], paws: [2.5, [34, 33, 33, 34][f]], face: { mouth: f === 1 || f === 2 ? 'open' : 'w', wig: f % 2 === 1 }, fx: a => { if (f === 1 || f === 2) sparkle(a, 41, 20 - f); } }),
    groom: f => f > 5 ? sitBun({ face: { eye: 'happy', wig: f === 7 } }) : sitBun({ hy: 1, arms: [[48 - WASH[(f + 3) % 6][0], WASH[(f + 3) % 6][1]], WASH[f]], ears: [-.3 - (f % 2) * .06, .3 + (f % 2) * .06], face: { eye: 'line', mouth: 'dot' }, fx: a => put(a, 0, 0, f % 2 ? [[6, 26], [5, 29], [42, 26], [43, 29]] : [[5, 24], [6, 31], [43, 24], [42, 31]], FX) }),
    groomLeg: f => f > 7 ? sitBun({ face: { eye: f === 8 ? 'happy' : 'open', wig: true } }) : (u => sitBun({ hy: 1, th: .1, ears: [-.24, .1], noEars: [0, 1], pull: [null, [[36.6, 26.4], [33.6, 34.4]]], arms: [null, mix([36.6, 29.4], [33.8, 35.4], u)], face: { eye: 'line', mouth: u > .5 ? 'open' : 'dot' } }))(EARW[f]),
    pet: f => sitBun({ hy: f === 1 || f === 2 ? 2 : 1, th: [0, .1, .1, 0][f], ears: [-.72, .72], bend: [-.35, .35], face: { eye: 'happy', mouth: 'w', wig: f % 2 === 1 }, fx: a => arcs(a, f % 2) }),
    annoyed: f => sitBun({ hx: f > 1 ? -1 : 0, ears: [-.5, .5], face: { eye: 'half', look: [-1, 0], mouth: 'flat' } }),
    lash: f => rearBun([0, 1, 0, 0][f]),
    slowBlink: f => sitBun({ face: { eye: ['sleepy', 'open', 'sleepy', 'line', 'sleepy', 'open'][f] } }),
    yawn: f => sitBun({ hy: [0, -1, -1, 0][f], ears: [[-.12, .12], [-.5, .5], [-.45, .45], [-.12, .12]][f], face: { eye: f === 1 || f === 2 ? 'line' : 'sleepy', mouth: ['w', 'yawn', 'yawn', 'w'][f] } }),
    startle: f => sitBun({ dy: [-3, 0, 0, 0][f], hy: [0, 1, 1, 0][f], ears: [[-.3, .3], [-.02, .02], [-.02, .02], [-.09, .09]][f], len: f ? 14.6 : 12, face: { eye: f < 3 ? 'round' : 'open', mouth: 'dot', wig: f === 2 }, fx: (a, by) => { if (f < 2) { put(a, 40, 3, [[0, 0], [0, 1], [0, 2], [0, 4], [1, 0], [1, 1], [1, 2], [1, 4]], GOLD); if (!f) put(a, 0, by, [[5, 17], [6, 18], [3, 22], [4, 22], [43, 17], [42, 18], [44, 22], [45, 22]], FX); } } }),
    belly: f => flopBun(f),
    happy: f => sideBun({ ...BINKY[f], fx: a => { if (f > 1 && f < 5) { sparkle(a, 5, 9); sparkle(a, 44, 38); } if (f === 2 || f === 3) put(a, 14, 40, [[0, 0], [1, 0], [2, 0], [7, 1], [8, 1], [9, 1]], FX); } }),
    // ---------- มุมข้าง ----------
    standR: f => sideBun({ wig: wig8[f] }), walkR: f => sideBun(WALK[f]), walkUpR: f => sideBun({ ...WALK[f], eb: (WALK[f].eb || 0) * .75 }), runR: f => sideBun(RUN[f]),
    turnR: f => sideBun({ h: [30, 27], face: { ears: [-.12, .06], face: { look: [1, 0], wig: wig8[f] } } }),
    sniffR: f => sideBun({ c: [28, 36.4], h: [34, 33 + (f % 2)], fp: [28.6, 41.8], ff: [3.6, 0], eb: .2, wig: f % 2 === 1, fx: a => put(a, 45, 38, f % 2 ? [[0, 0], [1, 2]] : [[1, 0], [0, 2]], FX) }),
    // ยืดตัว: อกต่ำ ขาหน้าเหยียดไปข้างหน้า ก้นโด่ง หลับตาตอนยืดสุด
    stretchR: f => { const u = [0, .5, 1, 1, .5, 0][f]; return sideBun({ r: mix(REST.r, [16.8, 29.4], u), c: mix(REST.c, [27, 34.9], u), h: mix(REST.h, [31, 30.6], u), fp: mix(REST.fp, [40, 41.9], u), ff: mix(REST.ff, [2.6, 0], u), heel: mix(REST.heel, [11.6, 41], u), toe: mix(REST.toe, [17, 42.1], u), tail: mix([7, 34.8], [6.4, 27.4], u), eb: u * .8, e: u === 1 ? 'line' : null }); },
    // ยืดขาหลังทีละข้าง: ข้างใกล้ (l = 0) แล้วข้างไกล (l = 1)
    hindR: f => { const [h, l] = [[.4, 0], [.8, 0], [1, 0], [1, 0], [.3, 0], [.6, 1], [1, 1], [.4, 1]][f], heel = mix(REST.heel, [6.6, 38.6], h), toe = mix(REST.toe, [3.4, 41], h), back = h * 2, o = { r: [REST.r[0] + back * .6, REST.r[1] - back * .8], c: [REST.c[0] + back * .4, REST.c[1]], eb: h * .5, e: h > .9 ? 'line' : null, tail: [8.6, 32] };
      return sideBun(l ? { ...o, far: [heel, toe] } : { ...o, heel, toe, far: [[REST.heel[0] + 2.6, 42], [REST.toe[0] + 2.6, 42.1]] }); } };
  // ใส่เครื่องประดับทุกท่า · ท่า …L กลับด้านจาก …R ที่นี่ (ไม่ให้เอนจินทำ) เพื่อให้โบว์อยู่หูข้างเดิม · เส้นบนขน (fur) ไม่ทับเสื้อ แก้มแดงไม่ทับกรอบแว่น
  for (const k of Object.keys(poses)) { const base = poses[k]; poses[k] = f => { const p = base(f); if (lib.ACC === 'none') return p; const on = dress(p.wear); return { ...p, parts: [...p.parts, ...on], decals: p.decals.filter(d => !(d[3] === 'fur' ? on.some(q => q.wb && q.sdf(d[0] + .5, d[1] + .5) < 0) : d[2] === BLUSH && on.some(q => q.wh && q.sdf(d[0] + .5, d[1] + .5) < 0))) }; }; }
  for (const k of Object.keys(poses).filter(k => /R$/.test(k))) poses[k.replace(/R$/, 'L')] = f => { FLIP = true; try { return lib.flipPose(poses[k](f)); } finally { FLIP = false; } };
  const slow = Array(8).fill(300);
  const dur = { sit: [420, 140, 140, 140, 700, 700, 700, 700], curl: [900, 900, 900, 900], happy: [150, 60, 80, 110, 80, 80, 130, 330], standR: [300, 140, 140, 140, 300, 300, 300, 300], walkR: HOP.walk.hop.map(q => q.d), walkUpR: HOP.walk.hop.map(q => q.d), runR: HOP.run.hop.map(q => q.d), turnR: slow,
    think: [500, 500, 500, 700], read: [420, 420, 420, 300], sad: [450, 450, 550, 450], bask: [900, 900, 900, 900], doze: [620, 480, 420, 420, 460, 640, 260, 520], eat: [260, 200, 260, 200, 260, 200, 300, 420], shy: [400, 400], curious: [400, 600, 600, 400], birdwatch: [260, 180, 260, 180], beg: [260, 240, 380, 240],
    groom: [140, 140, 140, 140, 140, 140, 420, 420], groomLeg: [180, 160, 160, 200, 160, 160, 180, 180, 420, 420], pet: [260, 260, 260, 260], annoyed: [420, 420, 420, 420], lash: [420, 200, 420, 420], slowBlink: [320, 260, 340, 1100, 380, 500], yawn: [280, 760, 400, 460], startle: [180, 260, 900, 600], belly: [330, 330, 330, 330],
    sniffR: [220, 160, 220, 160], stretchR: [240, 300, 900, 820, 300, 240], hindR: [200, 240, 620, 480, 200, 240, 520, 220] };
  for (const k of Object.keys(dur).filter(k => /R$/.test(k))) dur[k.replace(/R$/, 'L')] = dur[k];
  // เสียงของแมวในตัวควบคุม → เสียงกระต่าย: กระต่ายแทบไม่ร้อง ใช้เสียงจมูก ぷぅ (พอใจ) ブッ (ไม่พอใจ) · คำบรรยากาศที่ใช้ร่วมกันได้ไม่เปลี่ยน
  const VOICE = { 'ゴロゴロ…': 'ぷぅぷぅ…', 'ゴロゴロ♪': 'ぷぅ♪', 'カカカッ': 'スンスン', 'フシャー！': 'ブッ', '…ぺろぺろ': '…ごしごし', 'ムッ': 'ブッ' };
  const voice = t => VOICE[t] || t.replace(/ンニャ/g, 'ぷ').replace(/ニャッ/g, 'ぷっ').replace(/ニャー/g, 'ぷぅ').replace(/ニャン/g, 'ぷぅ').replace(/ニャ/g, 'ぷ');
  return { name: 'กระต่าย', poses, dur, coats: COATS, coat: 'nousagi', gait: HOP, voice, beg: 'beg', chase: true, off: { ball: 1, wand: 1, tower: 1, daruma: 1, knead: 1, lift: 1 } };
});
