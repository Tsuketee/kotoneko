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
    rbTw: ['#cfa274', '#b58456', '#976a43', '#785033', '#583924'], rbTi: ['#fff3da', '#f7e3bf', '#e9cc9d', '#d3b07c', '#a98658'],
    rbBa: ['#f0cf95', '#e0b878', '#cb9d5c', '#ad8045', '#7d5830'], rbBd: ['#d9b173', '#c4975a', '#ab7e45', '#8d6535', '#6b4a26'], rbLn: ['#fff8ee', '#fdeee0', '#f3dccb', '#dcc0ae', '#b08f7c'], rbLr: ['#f2a7a0', '#e78f88', '#d87771', '#bd5f5b', '#944644'],
    rbCl: ['#6fa680', '#578f6a', '#447a57', '#356446', '#234631'], rbCw: ['#f4faf0', '#e4efdf', '#cfdfca', '#b2c6ae', '#8aa088'], rbPd: ['#f8c4bb', '#f2afa6', '#e79a92', '#d1827c', '#a8625e'],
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
  // dy = กระโดดลอย · GRIP = อุ้งเท้าหน้าเกาะขอบทุกท่า · legs: book ถือหนังสือ · arms [ซ้ายจอ, ขวาจอ] = จุดที่อุ้งเท้าหน้ายกไปถึง (ยกจากไหล่) · pull [ซ้าย, ขวา] = หูที่ถูกดึงลงมาข้างแก้ม [กลาง, ปลาย] · fx
  let GRIP = null;
  function sitBun(o = {}) {
    const hy = o.hy || 0, by = o.dy || 0, H = headF(24 + (o.hx || 0), 25 + by + hy, o), foot = s => C([24 + s * 7, 41.9 + by], [24 + s * 11, 41.9 + by], 2.1, 2), feet = (x, y) => Math.min(foot(-1)(x, y), foot(1)(x, y)), A = o.arms || GRIP || [], chest = A[0] ? E(24, 36.6 + by, 5.4, 5) : E(24, 38 + by, 6.4, 7.6), a = [];
    const fl = (cx, z) => part(z, 6, S(1.1, E(cx, 38.6 + by, 2.4, 3.6), E(cx, 41.4 + by, 2.7, 2.4)), 'rbLeg', { at: (x, y) => ['leg', x - cx, y - 41 - by], ground: false, skipUp: true, shade: false, cast: false, contour: (x, y) => y > 38 + by ? cream() : false });
    const bS = S(3, E(24, 36.4 + by, 12, 8), E(24, 32 + by, 9, 6)), wear = { H: H.wear, N: neckF(H), B: { S: bS, top: 28 + by, bot: 39.6 + by, cx: 24, view: 'front', a: [13.6, 34.8 + by], b: [34.4, 34.8 + by], pack: [24, 32.4 + by, 28, 9] } };
    const up = Math.max(0, -by), parts = [skin(floor(S(1.6, bS, foot(-1), foot(1)), 43.9 + by), two((x, y) => feet(x, y) < .2 && y > 39.6 + by ? V : chest(x, y) < 0 && 'rbChest'), (x, y) => ['sit', x - 24, y - 36.4 - by]), H.part];
    if (o.legs === 'book') parts.push(part(2.6, 3, (x, y) => lib.sdBox(x, y, 24, 39, 9.4, 3.8), (x, y) => y > 41 ? 'rbPage' : 'rbBook', { ground: false, contour: RAMP.rbBook[4] }), ...[-1, 1].map(s => part(2.7 + s * .01, 2, E(24 + s * 8.6, 39, 2.8, 2.6), 'rbPaw', { ground: false, contour: cream })));
    else { [[21.6, 1.5], [26.4, 1.55]].forEach(([cx, z], i) => { if (!A[i]) parts.push(fl(cx, z)); }); A.forEach((p, i) => { if (p) parts.push(arm(i ? 1 : -1, p, o.armZ || 2.5)); }); }
    (o.pull || []).forEach((p, i) => { if (p) parts.push(pulled(H.hx + (i ? 1 : -1) * 7, H.hy - 5.4, ...p)); });
    a.push(...H.a.filter(([x, y]) => !parts.some(q => (q.name === 'arm' || q.name === 'earDown') && q.sdf(x + .5, y + .5) < 0))); if (o.leaf) parts.push(...greens(...o.leaf)); if (o.fx) o.fx(a, by);
    return { wear, crown: [H.hx, H.hy - 9], parts, decals: a, shadow: [24, 44.4, 16 - up, 2.4 - up * .15], ground: up ? 0 : 44 };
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
    return { wear, mouth: q.face ? [H.hx, H.hy + 6] : [H.hx + 10.6, H.hy + 6], parts: [skin(all, white, at), ...(q.face ? [H.part] : H.parts), far(hind(fh, .7), F), far(fore(...q.ff), 'rbArm')], decals: a, shadow: [22.5, 44.4, 16 - q.up * .7, 2.4 - q.up * .12], ground: q.up > 1 ? 0 : 44 };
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
  // ---------- ท่าเล่นของเล่น (เจ้าของเลือกครบทุกท่า 2026-12-24) ----------
  // กิ่งไม้ในมือ: กลาง (x, y) เอียง t · eat = ปลายขวาหดไปแล้วกี่ px · กลางกิ่งถูกแทะจนเห็นเนื้อไม้
  const twig = (x, y, t, eat) => { const c = Math.cos(t), s = Math.sin(t), uv = f => (X, Y) => f((X - x) * c + (Y - y) * s, -(X - x) * s + (Y - y) * c);
    return [part(2.45, 2.4, uv((u, v) => Math.min(sdCap(u, v, -14, 0, 14 - eat, 0, 2, 2), sdCap(u, v, 7, -1, 9.4, -4.4, 1.2, 1))), uv((u, v) => u > 13 - eat || Math.abs(u) < 2.4 && v < -.2 ? 'rbTi' : 'rbTw'), { ground: false, contour: RAMP.rbTw[4] }),
      part(2.44, 2, uv((u, v) => Math.min(sdEll(u, v, -15, -4, 2.2, 3.2), sdEll(u, v, -18.4, .4, 3, 2))), 'rbLeaf', { ground: false, contour: RAMP.rbLeaf[4] })]; };
  // หันหลังมุดเข้าช่อง: ก้นกลม หาง ฝ่าเท้าสองข้าง หูโผล่ข้างหลัง · ก้นส่ายตามเฟรม
  function rearLow(f) { const sw = f % 2 ? 1 : -1, foot = s => E(24 + s * 8.4, 41.4, 3.6, 2.6), feet = (x, y) => Math.min(foot(-1)(x, y), foot(1)(x, y)), bS = S(3, E(24 + sw * .6, 35, 12.6, 9), E(24, 38, 11, 6)), tail = E(24 + sw, 33, 3.8, 3.5), L = leaf(18, 28, -.5, 11), Q = leaf(30, 28, .5, 11);
    return { wear: { back: 1, H: { T: (x, y) => [24 - x, y - 33], sc: 1, bow: [6.4, -7.6, .35, 3, 1.05] }, B: { S: cloth(bS, (x, y) => 27.6 - y), top: 27, bot: 39.6, cx: 60, view: 'side', pack: [24, 31, 13, 9], cape: [[17, 27.6], [31, 27.6], [35.4, 39.6], [12.6, 39.6]] } },
      parts: [part(-1, 3, (x, y) => Math.min(L[0](x, y), Q[0](x, y)), 'rbEar', { name: 'headBack', ground: false, contour: line }), skin(floor(S(1.4, bS, foot(-1), foot(1))), two((x, y) => feet(x, y) < .2 && V), (x, y) => ['rear', x - 24, y - 36.4]), part(1.5, 3.6, tail, 'rbTail', { name: 'tail', ground: false, cast: false, contour: cream })], decals: [], shadow: [24, 44.4, 14, 2.2], ground: 44 }; }
  Object.assign(poses, {
    gnaw: f => { const p = sitBun({ hy: f % 2 ? 1 : 2, arms: [[16.6, 37.4], [31.4, 36]], ears: [-.12 - (f % 2) * .05, .12], face: { eye: f === 7 ? 'line' : 'open', mouth: f % 2 ? 'flat' : 'dot', wig: f % 2 === 1 }, fx: a => { for (const [x, y] of [[[15, 41], [33, 43]], [[14, 43], [32, 41]]][f % 2]) a.push([x, y, RAMP.rbTi[2]]); } }); p.parts.push(...twig(24.4, 35.4, -.1, f % 2)); return p; },
    nudgeR: f => sideBun([{ c: [28, 36.4], h: [34, 33], fp: [28.6, 41.8], ff: [3.6, 0], eb: .3 }, { r: [18.8, 33], c: [29.4, 35.8], h: [35.6, 32], fp: [31.4, 41.8], ff: [3, 0], eb: .55, wig: 1 }][f]),
    digR: f => sideBun({ r: [18.4, 32.2], c: [28, 36], h: [34, 31 + (f % 2)], fp: [[39.4, 35], [37, 40], [29, 41.8], [32, 38]][f % 4], ff: [[-8, 5], [-3, -3], [9.4, -6.4], [5, 2]][f % 4], eb: .35 + (f % 2) * .08, e: f > 3 ? 'line' : null }),
    // โยน: ก้มคาบ → ตั้งท่า → สะบัดขึ้น → มองตาม
    tossR: f => sideBun([{ c: [28.2, 35.6], h: [34, 31], eb: .2 }, { c: [27.8, 35], h: [32.6, 27], eb: .45 }, { c: [28.6, 32.6], h: [33.4, 20.6], eb: .8, fp: [31.4, 41.8] }, { c: [28.4, 33.4], h: [33.8, 23], eb: .3 }][f]),
    reachR: f => sideBun({ r: [19, 34.4], c: [25.6, 27.6], h: [30.8, 18.4 - f], heel: [13, 42], toe: [20, 42.1], fp: [[35.6, 27.6], [36, 26.6]][f], ff: [1.6, 3], tail: [8.2, 37.4], eb: .92, up: 1.5, wig: f }),
    rearIn: f => rearLow(f), hugR: f => lieBun([0, .5, .9, .5][f], f === 2),
    // หลับในบ้าน ในอุโมงค์ และบนปราสาท (ท่านั่งหลับ ตัว z วาดนอกช่องประตูโดยช่อง toys) · low = ก้มออกจากช่องประตู
    nest: f => sitBun({ hy: [2, 2, 3, 3][f], ears: [[-.34, .34], [-.36, .36], [-.42, .42], [-.38, .38]][f], face: { eye: 'line', mouth: 'dot', wig: f === 1 } }),
    low: f => sitBun({ hy: [6, 3][f], ears: [[-.8, .8], [-.4, .4]][f], face: { wig: f === 1 } }) });
  // เกาะขอบกำแพง: ท่าหน้าตรงเดิมแต่อุ้งเท้าหน้ายกมาวางบนขอบ (ชื่อท่า + Up)
  for (const k of ['sit', 'pet', 'curious', 'yawn', 'slowBlink', 'annoyed', 'nest']) { const base = poses[k]; poses[k + 'Up'] = f => { GRIP = [[17.4, 36.6], [30.6, 36.6]]; try { return base(f); } finally { GRIP = null; } }; }
  // ---------- ถูกอุ้ม 3 แบบ (เจ้าของ 2026-12-24: ค ขดกลมเป็นท่าปกติ · ก ตะกร้า ข ห่อผ้า ได้จากการสุ่มด้วยโคบัง) ----------
  // รองก้นและเก็บเท้าหลังทุกแบบ ไม่ห้อยขา ไม่หิ้วหูหรือหนังคอ (RSPCA PDSA: กระดูกสันหลังบอบบาง ดิ้นแล้วบาดเจ็บ)
  // cx = กลางตัว · b = ขอบล่าง: fold 1 (เพิ่งยก ก้นยังแตะพื้น) สูงกว่า fold 0 อยู่ 7 px ตัวจึงอยู่กับพื้นจนนิ้วยกพ้น · hy = แถวหน้า · ภาพแกว่งน้อยกว่ามุมจริง (sw) ให้อยู่ในกรอบ 48 px · mood = หน้าตามร่าง 1–3 · kick = ขยับตัวสลับข้าง · fall = กำลังตก หูลู่ขึ้น
  const HOLDF = [{ e: 0, face: {} }, { e: .2, face: { mouth: 'dot', look: [1, 0] } }, { e: 0, face: { mouth: 'w' } }, { e: .08, face: { eye: 'happy', mouth: 'open' } }];
  function heldBun(kind, { th = 0, fold = 0, mood = 0, kick = 0, fall = 0, cx = 27, base = 47, face, ears }) {
    const A = -th * (kind ? .5 : .75), c = Math.cos(A), n = Math.sin(A), py = base - 27, low = base - .4, inv = (x, y) => [cx + (x - cx) * c + (y - py) * n, py - (x - cx) * n + (y - py) * c], on = f => (x, y) => Math.max(f(...inv(x, y)), y - low), pt = (x, y) => [cx + (x - cx) * c - (y - py) * n, py + (x - cx) * n + (y - py) * c];
    const b = base - 7 * fold, hy = base - 26 + ({ basket: 3, furo: 2.4 }[kind] || 5) * (1 - fold), M = HOLDF[mood] || HOLDF[0], w = kick ? 3 - 2 * kick : 0, lag = -th * .9, e0 = ears || { basket: .16, furo: .94 }[kind] || .18, up = fall ? .12 : 0;
    const H = headF(...pt(cx + (kind ? w : 0), hy), { ears: [-e0 - M.e + lag + up, e0 + M.e + lag - up], bend: kind === 'furo' ? [-.3, .3] : [0, 0], len: kind === 'furo' ? 12.4 : 13.4 - fold * 1.6, face: face || { ...M.face, wig: !!kick } });
    const P = (z, R, f, mat, o = {}) => part(z, R, on(f), typeof mat === 'function' ? (x, y) => mat(...inv(x, y)) : mat, { ground: false, cast: false, ...o }), paws = (dx, y) => [-1, 1].map(s => P(2.6 + s * .01, 2.4, E(cx + s * dx + w, y, 2.8, 2.5), 'rbPaw', { name: 'arm', contour: cream }));
    const wear = { H: H.wear, N: neckF(H) }, done = (parts, more = {}) => ({ wear: { ...wear, ...more }, crown: [H.hx, H.hy - 9], parts, decals: H.a.filter(([x, y]) => !parts.some(q => q.z > 2 && q.sdf(x + .5, y + .5) < 0)), shadow: null, ground: 0 }), chest = (y, z) => P(z, 8, (x, y1) => Math.max(S(3, E(cx, y, 10, 7.4), E(cx, hy + 8.6, 8.2, 6))(x, y1), y1 - b + 2), (x, y1) => E(cx, y, 6, 8)(x, y1) < 0 ? 'rbChest' : F, { contour: line });
    if (kind === 'basket') { // ตะกร้าหวาย: หูหิ้วอยู่หลังหัว ขอบบุผ้าลายทาง อุ้งเท้าเกาะขอบ
      const rim = b - 12.4 + fold * 4, yc = rim - 12.8, body = (x, y) => Math.max(Math.abs(x - cx) - 15.4 + (y - rim) * .24, rim - y, y - b + .6), ring = (x, y) => Math.max(Math.abs(Math.hypot((x - cx) / 14.6, (y - yc) / (yc - 3.6)) - 1) * 14.6 - 1.35, y - rim - 1), cane = v => v % 2 ? 'rbBa' : 'rbBd';
      return done([P(-2, 1.6, ring, (x, y) => cane(Math.floor((Math.atan2(y - yc, x - cx) + 9) * 7)), { contour: RAMP.rbBa[4] }), chest(rim + 1, -.5), H.part, P(1.4, 4, body, (x, y) => { const j = Math.floor((y - rim) / 2.4); return cane(Math.floor((x - cx + 40 + (j % 2) * 2) / 4)); }, { contour: RAMP.rbBa[4] }),
        P(1.5, 1.6, (x, y) => Math.max(rim - 1.8 - y, y - rim - 1.6 - 1.7 * Math.abs(Math.sin((x - cx) * .62)), Math.abs(x - cx) - 16), x => Math.floor((x - cx + 40) / 2.6) % 2 ? 'rbLr' : 'rbLn', { contour: RAMP.rbLr[4] }), ...paws(6.4 + fold * 1.8, rim - .6)]); }
    if (kind === 'furo') { // ห่อผ้าฟุโรชิกิลายคาราคุสะ: ก้นอยู่ในถุงผ้า ชายผ้ารวบขึ้นไปผูกเหนือหัว หูพาดออกข้าง
      const k0 = base - 41, bag = S(3, E(cx, b - 8.4, 14.2, 7.8), E(cx, b - 12.4, 14.6, 5.4)), hole = E(cx, hy - 2.6, 12.6, 14.4), side = s => S(1.4, C([cx + s * 13.4, b - 13], [cx + s * 13.2, hy - 1], 2.4, 2), C([cx + s * 13.2, hy - 1], [cx + s * 2, k0 + 1], 2, 1.6)), bow = s => S(1, C([cx + s * 2, k0 - .4], [cx + s * 6.6, k0 - 1.8], 1.5, 2), C([cx + s * 2, k0 + .4], [cx + s * 5.6, k0 + 2.6], 1.2, 1.4)), dk = RAMP.rbCl[4];
      const mat = (x, y) => { const X = x - cx + 60, u = X % 8 - 4, v = (y - b + 95 + (Math.floor(X / 8) % 2) * 4) % 8 - 4, r = Math.hypot(u, v), t = Math.atan2(v, u); return Math.abs(r - 2.3) < .62 && !(t > .2 && t < 1.5) || r < .8 ? 'rbCw' : 'rbCl'; };
      return done([P(-2.2, 1.8, S(1.2, side(-1), side(1)), mat, { contour: dk }), chest(b - 12, -1), H.part, P(2.5, 7, (x, y) => Math.max(bag(x, y), -hole(x, y) - .4), mat, { contour: dk }), P(2.8, 1.8, S(.6, E(cx, k0, 2.9, 2.5), bow(-1), bow(1)), 'rbCl', { contour: dk }), ...paws(necked() ? 7.4 : 4, hy + (necked() ? 9.8 : 10.6)).map(q => ({ ...q, z: q.z + .2 }))]); }
    // ขดกลม: เท้าหลังพับมาข้างหน้าเห็นฝ่าเท้า อุ้งเท้าหน้าประกบอก
    const bS = S(3, E(cx, hy + 11.6, 11.6, 8.4), E(cx, hy + 7, 8.8, 6)), fy = s => b - 3.9 - (kick === (s > 0 ? 1 : 2) ? 1.6 : 0), foot = s => E(cx + s * 7.2, fy(s), 3.9, 3.5), flat = f => (x, y) => Math.max(f(x, y), y - b + .4), feet = (x, y) => Math.min(foot(-1)(x, y), foot(1)(x, y)), belly = E(cx, hy + 11.4, 6.2, 7), pad = s => { const x = cx + s * 7.2, y = fy(s); return S(.01, E(x, y + 1, 1.7, 1.3), E(x - 1.9, y - 1.2, .8, .8), E(x, y - 1.8, .8, .8), E(x + 1.9, y - 1.2, .8, .8)); };
    const [hx, hd] = necked() ? [6, 14.6] : [3.2, 11.4], hand = s => S(1, C([cx + s * (hx > 4 ? 9.6 : 7), hy + 8], [cx + s * (hx + .8), hy + hd - .4], 2.4, 2.2), E(cx + s * hx, hy + hd, 2.6, 2.4)), isPaw = s => (x, y) => Math.hypot(x - cx - s * hx, y - hy - hd) < 2.9;
    return done([skin(on(flat(S(1.2, bS, foot(-1), foot(1)))), (x, y) => { const q = inv(x, y); return feet(...q) < .2 ? V : belly(...q) < 0 ? 'rbChest' : F; }, (x, y) => { const [X, Y] = inv(x, y); return ['sit', X - cx, Y - hy - 11.4]; }), H.part, ...[-1, 1].flatMap(s => [P(1.8, 3, flat(foot(s)), V, { name: 'foot', contour: cream }), P(1.9, .6, flat(pad(s)), 'rbPd', { contour: false }), P(2.2 + s * .01, 2.2, hand(s), (x, y) => isPaw(s)(x, y) ? 'rbPaw' : 'rbArm', { name: 'arm', contour: cream })])],
      { B: { S: on(flat(bS)), top: hy + 3, bot: hy + 15, cx, view: 'front', a: [cx - 10.4, hy + 9.8], b: [cx + 10.4, hy + 9.8], pack: [cx, hy + 7.6, 28, 9] } });
  }
  // ลงพื้น: ย่อตัวรับแรง → คืนตัว · แบบที่มีของ (land_basket land_furo) ของแตะพื้นก่อนแล้วหายไปตอนคืนตัว
  const puff = a => put(a, 0, 0, [[4, 40], [5, 39], [3, 42], [43, 40], [42, 39], [44, 42]], FX), landBun = f => sitBun({ hy: [3, 1][f], ears: [[-.55, .55], [-.25, .25]][f], face: { eye: f ? 'open' : 'line', mouth: 'dot' }, fx: puff }), landIn = (kind, e) => f => f ? landBun(1) : { ...heldBun(kind, { cx: 24, base: 51.6, fold: 1, face: { eye: 'line', mouth: 'dot' }, ears: e }), shadow: [24, 44.4, 15, 2.3] };
  Object.assign(poses, { hang: (f, th, fold, mood, kick, kind) => heldBun(kind, { fall: f, th, fold, mood, kick }), land: landBun, land_basket: landIn('basket', .4), land_furo: landIn('furo', 1.1) });
  // ใส่เครื่องประดับทุกท่า · ท่า …L กลับด้านจาก …R ที่นี่ (ไม่ให้เอนจินทำ) เพื่อให้โบว์อยู่หูข้างเดิม · เส้นบนขน (fur) ไม่ทับเสื้อ แก้มแดงไม่ทับกรอบแว่น
  for (const k of Object.keys(poses)) { const base = poses[k]; poses[k] = (f, ...q) => { const p = base(f, ...q); if (lib.ACC === 'none') return p; const on = dress(p.wear); return { ...p, parts: [...p.parts, ...on], decals: p.decals.filter(d => !(d[3] === 'fur' ? on.some(q => q.wb && q.sdf(d[0] + .5, d[1] + .5) < 0) : d[2] === BLUSH && on.some(q => q.wh && q.sdf(d[0] + .5, d[1] + .5) < 0))) }; }; }
  for (const k of Object.keys(poses).filter(k => /R$/.test(k))) poses[k.replace(/R$/, 'L')] = f => { FLIP = true; try { return lib.flipPose(poses[k](f)); } finally { FLIP = false; } };
  const slow = Array(8).fill(300);
  const dur = { sit: [420, 140, 140, 140, 700, 700, 700, 700], curl: [900, 900, 900, 900], happy: [150, 60, 80, 110, 80, 80, 130, 330], standR: [300, 140, 140, 140, 300, 300, 300, 300], walkR: HOP.walk.hop.map(q => q.d), walkUpR: HOP.walk.hop.map(q => q.d), runR: HOP.run.hop.map(q => q.d), turnR: slow,
    think: [500, 500, 500, 700], read: [420, 420, 420, 300], sad: [450, 450, 550, 450], bask: [900, 900, 900, 900], doze: [620, 480, 420, 420, 460, 640, 260, 520], eat: [260, 200, 260, 200, 260, 200, 300, 420], shy: [400, 400], curious: [400, 600, 600, 400], birdwatch: [260, 180, 260, 180], beg: [260, 240, 380, 240],
    groom: [140, 140, 140, 140, 140, 140, 420, 420], groomLeg: [180, 160, 160, 200, 160, 160, 180, 180, 420, 420], pet: [260, 260, 260, 260], annoyed: [420, 420, 420, 420], lash: [420, 200, 420, 420], slowBlink: [320, 260, 340, 1100, 380, 500], yawn: [280, 760, 400, 460], startle: [180, 260, 900, 600], belly: [330, 330, 330, 330],
    sniffR: [220, 160, 220, 160], stretchR: [240, 300, 900, 820, 300, 240], hindR: [200, 240, 620, 480, 200, 240, 520, 220] };
  Object.assign(dur, { gnaw: [130, 110, 130, 110, 130, 110, 130, 110], nudgeR: [160, 200], digR: Array(8).fill(70), tossR: [160, 140, 200, 260], reachR: [190, 170], rearIn: [140, 140], hugR: [900, 900, 900, 900], nest: [900, 900, 900, 900], low: [200, 200] });
  for (const k of Object.keys(poses).filter(k => /Up$/.test(k) && !dur[k])) dur[k] = dur[k.replace(/Up$/, '')];
  for (const k of Object.keys(dur).filter(k => /R$/.test(k))) dur[k.replace(/R$/, 'L')] = dur[k];
  // ---------- ของเล่นในห้องของกระต่าย (เจ้าของ 2026-12-24 เห็นต้นแบบ 9 ชิ้น: "เอาทุกท่าเลย แล้วสุ่มพฤติกรรมเอา") ----------
  // ใช้คีย์ของที่ซื้อชุดเดียวกับแมว ช่องละ 3 แบบ (KIND): สุ่มวันละแบบ ไม่ซ้ำเมื่อวาน อยู่แบบเดิมทั้งวัน · กระต่ายสุ่มเองว่าเล่นกี่รอบ เล่นแบบไหน จบอย่างไร
  // เส้นเวลาของ play() ใช้ฟิลด์เพิ่ม: m = ของที่คาบหรือถือ · clip = ช่องที่เห็นตัว (door ประตู · hole ช่องอุโมงค์ · open ปากอุโมงค์ · top เหนือกำแพง) · shade [a, b] = ความมืดต้นถึงปลายช่วง · inbox = ตัวอยู่หลังแผ่นหน้ากระบะ · dig = เศษกระดาษกระจาย · hug = แครอทเลื่อนลงใต้คาง · scrap = เศษกระดาษบนหัว
  const KIND = { ball: ['hay', 'cups', 'carrot'], wand: ['twig', 'dig', 'hang'], tower: ['hut', 'tunnel', 'castle'] };
  const TOYC = { light: { o: '#4f372b', shade: 'rgba(90,60,40,.18)', w: '#d9a56a', wL: '#ecc08a', wD: '#b9824a', wDD: '#9c6a3a', in: '#4a2f22', in2: '#6b4632', hO: '#8a6a1e', h: '#dcb950', hL: '#f6e08e', hD: '#b8922f', tw: '#976a43', twL: '#b58456', twO: '#583924', ti: '#f7e3bf', lf: '#7bb554', lfL: '#a9d67f', lfO: '#47762f',
      c1: '#e88f8a', c1L: '#f7b9b2', c1D: '#c86a68', c2: '#f2c65a', c2L: '#fbe19a', c2D: '#cf9c33', c3: '#79b6cf', c3L: '#abd7e6', c3D: '#5590ab', t1: '#9ccfb5', t1L: '#c2e6d2', t1D: '#74ab90', t2: '#fff4e2', t2D: '#e6d2b4', p: ['#f7b9b2', '#fbe19a', '#abd7e6', '#c2e6d2', '#fffaf2'], ca: '#ee9447', caL: '#ffb873', caD: '#cc7230', caO: '#8f4a1c', k: '#cf9f68', kL: '#e3bb88', kD: '#ab7a48', kE: '#f1d5a8', tape: '#f3e6c8', red: '#d9625c', wh: '#fff8ec', sd: ['#ecd2a2', '#f8e7c4', '#d6b680'], sO: '#97764a', st: 'rgba(255,255,255,.72)', dy: '#4d6fa6', dyL: '#7d9acb' },
    dark: { o: '#1f1714', shade: 'rgba(0,0,0,.3)', w: '#7d6240', wL: '#957852', wD: '#664d30', wDD: '#533d26', in: '#150e0a', in2: '#2b1d14', hO: '#4f3d12', h: '#8f7a3a', hL: '#ada064', hD: '#6d5a24', tw: '#5f4630', twL: '#77593c', twO: '#2e1f15', ti: '#a89572', lf: '#4a7040', lfL: '#6d9058', lfO: '#2b4a22',
      c1: '#92605e', c1L: '#ad7f7a', c1D: '#74494a', c2: '#9a8343', c2L: '#b5a068', c2D: '#7a652c', c3: '#4f7a8d', c3L: '#7199a8', c3D: '#3a5d6e', t1: '#5f8573', t1L: '#7ea090', t1D: '#486a5a', t2: '#a89e90', t2D: '#8b7f6e', p: ['#ad7f7a', '#b5a068', '#7199a8', '#7ea090', '#b3a99a'], ca: '#a3683a', caL: '#bd8452', caD: '#834f29', caO: '#4b2a14', k: '#806344', kL: '#957652', kD: '#64492f', kE: '#a88e68', tape: '#a3987f', red: '#8f3f38', wh: '#a89e90', sd: ['#a08a62', '#b49e76', '#87724e'], sO: '#57452b', st: 'rgba(230,236,245,.4)', dy: '#34496e', dyL: '#4f6488' } };
  // ช่องทีละแถว [x, y, กว้าง]: ประตูบ้านไม้ทรงหัวกระต่ายมีช่องหูสองข้าง · ประตูโค้งของปราสาท · MID = กลางของช่องที่มุด (ตัวอยู่ที่ x = HOME)
  const arch = (y, y0, r, h) => y < y0 + h ? Math.round(r * Math.sqrt(Math.max(0, 1 - ((y0 + h - y - .5) / (h + .4)) ** 2))) : r, MID = 27, HOME = MID - 24, BASE = 80;
  const HUTDOOR = Array.from({ length: 31 }, (_, i) => 48 + i).flatMap(y => [...(y < 58 ? [-1, 1].map(s => { const w = arch(y, 48, 3.5, 3); return [Math.round(MID + s * 6 - w), y, Math.max(3, Math.round(w * 2))]; }) : []), ...(y > 54 ? [[MID - arch(y, 55, 14, 11), y, arch(y, 55, 14, 11) * 2]] : [])]), ARCH = Array.from({ length: 20 }, (_, i) => [MID - arch(59 + i, 59, 11, 10), 59 + i, arch(59 + i, 59, 11, 10) * 2]);
  const HOLE = { x: 24, y: 66, r: 12.4 }, OPEN = { x: 59, y: 67, a: 6.4, b: 14.4 }, WALLTOP = 52, ROOF = 44, STAIR = 64, POT = 90; // POT = ยืนขวาสุดที่หัวยังไม่ถูกกระถางหน้าฉากบัง
  // กระบะทรายอุ่นที่ออนเซ็น (เจ้าของเลือกแบบ ค 2026-12-24): x ซ้าย w กว้าง b ฐาน h สูง · RIM = ขอบกระบะ · SEAT = ตำแหน่งภาพกระต่าย · UP = สูงจากพื้นให้คางอยู่เหนือเนินทรายพอดี
  const SAND = { x: 81, w: 50, b: 85, h: 11 }, RIM = SAND.b - SAND.h, SEAT = SAND.x + SAND.w / 2 - 24, UP = 13;
  const toys = C => {
    const { cat, rect, blob, dot, rr, clamp } = C, F = C.FLOOR, G = 84, rnd = () => Math.random();
    // ---- ของวันนี้: เดินสะสมทีละวันจากวันแรก วันละ 1 หรือ 2 ขั้น จึงไม่ซ้ำเมื่อวาน ----
    const dayNo = () => { const d = new Date(C.now()); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5); };
    const hash = (i, s) => { let h = (i * 7919 + s * 104729 + 17) * 2246822519 >>> 0; h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0; return (h ^ h >>> 16) >>> 0; };
    const forDay = n => Object.fromEntries(Object.entries(KIND).map(([k, L], s) => { let v = s; for (let i = Math.min(1, n); i <= n; i++) v += 1 + hash(i, s) % 2; return [k, L[v % 3]]; }));
    // ของที่กลิ้งหรือโยนได้: x กลาง · h สูงจากพื้น · a มุม · cy ความสูงของกลางตัว · hx hy = จุดกลางของเทียบปากตอนคาบ · ha มุมตอนคาบ · up = ถ้วยยังอยู่บนยอดกอง · low = เลื่อนลงใต้คาง
    const mk = (cy, hx, hy, ha, x) => ({ cy, hx, hy, ha, x0: x, x, h: 0, v: 0, vh: 0, a: 0, va: 0, d: 1, up: 0, low: 0 }), O = { hay: mk(5, 5, 0, 0, 72), cups: mk(3, 4, 0, 0, 77), carrot: mk(4, 8.6, 4.6, .45, 78) }, TOP = 13;
    const sway = { a: 0, v: 0, bite: 0 }, twigS = { bit: 0 }, bits = []; let now = null, day = null, spot = null, dug = 0;
    const seg = () => cat.mode === 'play' && cat.sq ? cat.sq[cat.sqI] : null, on = () => cat.on === 'tower', busy = () => on() || cat.mode === 'play' || !!KIND[cat.then];
    const lay = () => { for (const k in O) Object.assign(O[k], { x: O[k].x0, h: 0, v: 0, vh: 0, a: 0, va: 0, d: 1, up: 0, low: 0 }); Object.assign(O.cups, { up: 1, h: TOP }); Object.assign(sway, { a: 0, v: 0, bite: 0 }); twigS.bit = 0; bits.length = 0; };
    const today = () => { const n = dayNo(); if (n !== day && !(day != null && busy())) { day = n; now = forDay(n); lay(); } return now; }, use = o => { today(); now = { ...now, ...o }; lay(); };
    const item = () => O[today().ball], held = () => (seg() || {}).m || null, face = k => /L$/.test(k) ? -1 : 1, side = (d, x) => d > 0 ? x : 48 - x, say = (t, ms) => { if (!C.talking()) C.say([[t, ms]]); };
    // จุดปากของภาพที่กำลังวาด · ของที่คาบตามปาก ปล่อยแล้วตกจากตรงนั้น
    const mouthAt = (k, f) => { const d = face(k), p = poses[k.replace(/L$/, 'R')](f); return p.mouth && { d, x: Math.round(cat.x) + side(d, p.mouth[0]), y: C.CY - Math.round(cat.ey || 0) + p.mouth[1] }; };
    const carry = () => { const h = held(), o = O[h]; if (!o) return; const m = mouthAt(...C.pose()); if (m) Object.assign(o, { x: m.x + m.d * o.hx, h: Math.max(0, G - o.cy - m.y - o.hy), v: 0, vh: 0, va: 0, a: o.ha, d: m.d, up: 0 }); };
    const wall = () => C.wall(), inX = x => clamp(Math.round(x), C.XMIN, C.XMAX), S = d => d > 0 ? 'R' : 'L', spots = () => ({ twig: wall() < 130 ? 107 : 110, box: wall() < 130 ? 82 : 89, hang: wall() < 130 ? 106 : 116 });
    // ยืนตรงไหนให้คาบโดนพอดี (ท่า k เฟรม f ฝั่ง d) · เลือกฝั่งที่ยืนได้และใกล้กว่า
    const bite = (o, d, k = 'nudge', f = 0) => Math.round(o.x - d * o.hx - side(d, poses[k + 'R'](f).mouth[0])), okX = x => x >= C.XMIN && x <= C.XMAX;
    const near = (o, k, f) => { const L = [1, -1].filter(d => okX(bite(o, d, k, f))).sort((a, b) => Math.abs(bite(o, a, k, f) - cat.x) - Math.abs(bite(o, b, k, f) - cat.x)); return L[0]; };
    // ---- เส้นเวลา ----
    // กระโดดไปตามจังหวะ HOP เดียวกับตอนเดินเล่น เท้าที่แตะพื้นไม่ไถล
    const hops = (kind, from, to, o = {}) => { const len = Math.abs(to - from); if (len < 1) return []; const H0 = HOP[kind], T = H0.hop, n = Math.max(1, Math.round(len / H0.len)), s = len / n, d = Math.sign(to - from) || 1, k = Math.min(1, s / H0.len), L = [], i0 = T.findIndex(q => q.a == null), i1 = T.findIndex(q => q.z != null), xa = T[i0 - 1].a * k, xz = s - T[i1].z * k, air = T.slice(i0, i1).reduce((m, q) => m + q.d, 0);
      for (let h = 0; h < n; h++) { const b = from + d * s * h; let t = 0; T.forEach((q, i) => { const e = { d: q.d, k: kind + S(d), f: i, ...o }; if (q.a != null || q.z != null) e.go = () => { cat.dir = d; cat.x = b + d * (q.a != null ? q.a * k : s - q.z * k); }; else { t += q.d; e.x1 = b + d * (xa + (xz - xa) * t / air); } L.push(e); }); } return L; };
    const airT = (y0, y1, pk) => (Math.sqrt(2 * (y0 - pk) * .008 / 9.8) + Math.sqrt(2 * (y1 - pk) * .008 / 9.8)) * 1000;
    // กระโดดขึ้นลงที่สูง: ย่อ → ลอย → ลง · box = [ก่อนลอย, หลังลง] อยู่หลังแผ่นหน้ากระบะไหม
    const jump = (d, x1, y0, y1, pk, box) => [{ d: 120, k: 'run' + S(d), f: 0, inbox: box && box[0], go: () => { cat.dir = d; } }, { d: airT(y0, y1, pk), k: 'run' + S(d), fu: u => u < .5 ? 2 : u < .85 ? 3 : 4, x1, y1, pk, inbox: box && 1 }, { d: 90, k: 'run' + S(d), f: 5, inbox: box && box[1] }];
    const turn = d => [{ d: 160, k: 'turn' + S(-d), f: 0 }, { d: 160, k: 'turn' + S(d), f: 0, go: () => { cat.dir = d; } }], facing = d => cat.dir === d ? [] : turn(d);
    const glad = { k: 'groom', fu: u => 6 + Math.floor(u * 6) % 2 }, rest = () => C.setMode('sit', rr(2500, 5000));
    // จบการเล่น: กระโดดบิดตัวดีใจ · นั่งยิ้ม · นั่งเฉยๆ
    const fin = () => { const q = rnd(); if (q < .45) return C.play([{ d: 1020, k: 'happy', go: () => say('ニャッ♪', 1000) }], rest); if (q < .75) return C.play([{ d: 1500, ...glad, go: () => say('ニャー♪', 1000) }], rest); rest(); };
    const grab = (d, m) => [{ d: 220, k: 'nudge' + S(d), f: 0 }, { d: 200, k: 'nudge' + S(d), f: 0, m }];
    // โยนให้ตกที่ to: เวลาลอยคิดจากความสูงตอนปล่อย ของหมุนครบรอบตอนถึงพื้นพอดี
    const fling = (o, m, d, to, word) => [{ d: 180, k: 'toss' + S(d), f: 1, m }, { d: 90, k: 'toss' + S(d), f: 2, m }, { d: 260, k: 'toss' + S(d), f: 2, go: () => { const vh = rr(108, 126), t = (vh + Math.sqrt(vh * vh + 760 * o.h)) / 380; Object.assign(o, { vh, v: (to - o.x) / t, a: 0, va: Math.sign(to - o.x || 1) * 2 * Math.PI / t }); } }, { d: 1100, k: 'toss' + S(d), f: 3, go: () => say(word, 900) }];
    // จุดตก: ไปข้างหน้าเป็นส่วนใหญ่ บางทีโยนข้ามหัวไปข้างหลัง · ห่างจากเดิมพอให้ต้องตามไป และห่างผนัง
    const landing = (o, d) => { const L = 20, R = wall() - 12, w = rr(24, 44), fwd = o.x + d * w, back = o.x - d * (w + 14); const fits = [fwd, fwd, fwd, back].filter(v => v > L && v < R); return fits.length ? fits[Math.floor(rnd() * fits.length)] : o.x - L > R - o.x ? L : R; };
    // ไปหาของที่ตกอยู่ แล้วทำต่อด้วย next(ฝั่ง)
    const chase = (o, kind, next) => { const d = near(o), x = Math.round(cat.x), to = bite(o, d), way = Math.sign(to - x) || cat.dir; C.play([...facing(way), ...hops(kind, x, to), ...(way !== d ? turn(d) : [])], () => { cat.x = to; next(d); }); };
    // ลูกบอลหญ้าสาน: ดันด้วยจมูกให้กลิ้งไปฝั่งที่มีที่ กระโดดตาม 1–3 รอบ · ติดมุมห้อง = คาบโยนกลับมากลางห้อง
    const push = (o, d) => Math.round(o.x - d * 6.5 - side(d, 45.5)), roomOf = (o, d) => d > 0 ? wall() - 4 - o.x : o.x - 14, pushDir = o => [1, -1].filter(d => okX(push(o, d)) && roomOf(o, d) >= 22).sort((a, b) => roomOf(o, b) - roomOf(o, a))[0];
    const playHay = () => { const o = O.hay, d = cat.tb.d; if (cat.tb.grab) return C.play([...facing(d), ...grab(d, 'hay'), ...fling(o, 'hay', d, wall() / 2, 'ポイッ')], fin); let n = 1 + Math.floor(rnd() * 3);
      const roll = () => { const room = roomOf(o, d), len = Math.min(rr(22, 34), room), x = Math.round(cat.x), to = push({ x: o.x + d * len }, d); C.play([{ d: 180, k: 'nudge' + S(d), f: 0 }, { d: 240, k: 'nudge' + S(d), f: 1, go: () => { o.v = d * Math.sqrt(80 * len); } }, { d: 420, k: 'stand' + S(d), f: 0 }, ...(okX(to) ? hops('run', x, to) : []), { d: 500, k: 'sniff' + S(d) }], () => --n > 0 && okX(to) && okX(push(o, d)) && roomOf(o, d) >= 22 ? roll() : fin()); }; C.play(facing(d), roll); };
    // ถ้วยซ้อน: คาบใบบนสุดออกจากกอง โยน แล้วตามไปโยนอีก 0–2 รอบ
    const playCups = () => { const o = O.cups; let n = Math.floor(rnd() * 3), d = cat.tb.d; const again = () => n-- > 0 ? chase(o, 'run', e => { d = e; C.play([...grab(d, 'cups'), ...fling(o, 'cups', d, landing(o, d), 'コロン♪')], again); }) : fin();
      C.play([...facing(d), { d: 420, k: 'stand' + S(d) }, ...(o.up ? [{ d: 240, k: 'toss' + S(d), f: 3 }, { d: 200, k: 'toss' + S(d), f: 3, m: 'cups' }] : grab(d, 'cups')), ...fling(o, 'cups', d, landing(o, d), 'ポイッ')], again); };
    // ตุ๊กตาแครอท: โยน 0–2 รอบ แล้วคาบไปอวดและนอนกอด (หรือโยนเสร็จแล้วดีใจเลย)
    const playCarrot = () => { const o = O.carrot, r = rnd(); let n = r < .3 ? 0 : r < .7 ? 1 : 2, d = cat.tb.d; const hug = r < .8;
      const nap = () => { const e = (d > 0 ? POT - cat.x : cat.x - C.XMIN) >= 24 ? d : -d, x = Math.round(cat.x), to = Math.min(POT, inX(x + e * rr(22, 34))), hx = side(e, 15); C.play([...(e !== d ? turn(e).map(q => ({ ...q, m: 'carrot' })) : []), ...hops('walk', x, to, { m: 'carrot' }), { d: 200, k: 'turn' + S(e), f: 0, m: 'carrot' },
        { d: rr(3600, 9000), k: 'hug' + S(-e), hug: 1, go: () => { Object.assign(o, { x: Math.round(cat.x) + hx, h: 0, v: 0, vh: 0, va: 0, a: 0, d: e }); say('ンニャ…', 1800); } }, { d: 500, k: 'turn' + S(e), f: 0 }], fin); };
      const step1 = () => n-- > 0 ? C.play([...grab(d, 'carrot'), ...fling(o, 'carrot', d, landing(o, d), 'ポイッ')], () => n > 0 || hug ? chase(o, 'walk', e => { d = e; step1(); }) : fin()) : C.play(grab(d, 'carrot'), nap); C.play([...facing(d), { d: 400, k: 'sniff' + S(d) }], step1); };
    // กิ่งไม้แทะ: กระโดดไปนั่งตรงกิ่ง หยิบขึ้นมาแทะ 1–2 ยก วางคืนที่เดิม แล้วจบแบบสุ่ม
    const playTwig = () => { const X = spots().twig - 24, x = Math.round(cat.x), g = () => ({ d: rr(2200, 3800), k: 'gnaw', m: 'twig', go: () => say('カジカジ…', 1800) }); C.play([...facing(1), { d: 560, k: 'sniffR' }, ...hops('walk', x, X), { d: 220, k: 'turnR', f: 0 }, g(), ...(rnd() < .5 ? [{ d: 700, k: 'gnaw', f: 1, m: 'twig' }, g()] : []), { d: 260, k: 'turnR', f: 0, go: () => { twigS.bit = 1; } }], fin); };
    // กระบะขุด: กระโดดลงไป ขุด 1–3 ยก โผล่หน้ามีเศษกระดาษบนหัว (บางทีงีบในกระบะ) แล้วกระโดดออก
    const DEEP = 70, playDig = () => { const X = spots().box - 3, n = 1 + Math.floor(rnd() * 3), L = []; for (let i = 0; i < n; i++) L.push({ d: rr(900, 1600), k: 'digR', inbox: 1, dig: 1, go: i ? null : () => say('ホリホリ', 1400) }, { d: 420, k: 'nudgeR', f: 0, inbox: 1 });
      C.play([...facing(1), { d: 400, k: 'sniffR' }, ...jump(1, X, F, DEEP, 54, [0, 1]), ...L, { d: 200, k: 'turnR', f: 0, inbox: 1 }, { d: rr(1600, 2600), ...glad, inbox: 1, scrap: 1, go: () => say('ニャッ♪', 1100) }, ...(rnd() < .3 ? [{ d: rr(4000, 7000), k: 'nest', inbox: 1, scrap: 1 }] : []),
        { d: 200, k: 'turnL', f: 0, inbox: 1, go: () => { cat.dir = -1; } }, ...jump(-1, X - 46, DEEP, F, 54, [1, 0])], () => { cat.ey = 0; rnd() < .5 ? fin() : rest(); }); };
    // ราวแขวนผัก: ยืนสองขาแทะ 2–5 คำ ผักแกว่งตามแรงดึง (บางทีลงมาพักแล้วยืนกินต่อ) แล้วถอยออกมานั่งเคี้ยว
    const nib = () => { sway.v += .9; sway.bite = Math.min(4, sway.bite + .4); }, playHang = () => { const x = Math.round(cat.x), feed = n => [{ d: 240, k: 'reachR', f: 0, eat: 1, go: () => say('スンスン', 900) }, ...Array.from({ length: n }, () => ({ d: 460, k: 'reachR', fu: u => Math.floor(u * 4) % 2, eat: 1, go: nib }))], n = 2 + Math.floor(rnd() * 4); 
      C.play([...facing(1), { d: 260, k: 'standR', f: 0 }, ...feed(n), ...(rnd() < .4 ? [{ d: 700, k: 'standR' }, ...feed(2)] : []), { d: 200, k: 'standR', f: 0 }, ...turn(-1), ...hops('walk', x, x - 21), { d: 200, k: 'turnL', f: 0 }, { d: rr(1300, 2200), ...glad, go: () => say('もぐもぐ♪', 1200) }], rnd() < .6 ? fin : rest); };
    // ---- ที่มุดหรือปีน: spot = in ในบ้านไม้ · roof บนหลังคา · hole ช่องอุโมงค์ · top บนปราสาท ----
    const AT = { in: { x: HOME, ey: 5, clip: 'door' }, roof: { x: HOME, ey: F - ROOF }, hole: { x: HOLE.x - 22, ey: 0, clip: 'hole' }, top: { x: HOME, ey: 26, clip: 'top' } }, LOW = { hole: 36, top: 36 };
    const settle = (s, ms = rr(4000, 8000)) => { spot = s; Object.assign(cat, { on: 'tower', x: AT[s].x, ey: AT[s].ey, dir: 1 }); C.setMode('sit', ms); }, put = s => { spot = s; Object.assign(cat, { on: 'tower', x: AT[s].x, dir: 1 }); };
    const backIn = () => [{ d: 200, k: 'turnL', f: 0 }, { d: 260, k: 'rearIn', f: 0 }, { d: 420, k: 'rearIn', fu: u => Math.floor(u * 3), y1: BASE + 1 }, { d: 620, k: 'rearIn', fu: u => Math.floor(u * 5), y1: BASE - 2, clip: 'door', shade: [0, 1] }];
    const outDoor = () => [{ d: 240, k: 'low', f: 0, clip: 'door', shade: [1, 0], go: () => { cat.x = HOME; cat.ey = 5; } }, { d: 220, k: 'low', f: 1, y1: F, pk: BASE - 2, go: () => { cat.on = spot = null; } }, { d: 160, k: 'sit', f: 0 }];
    // โผล่: หูขึ้นก่อน หยุดมอง แล้วค่อยขึ้นทั้งหน้า · หดกลับลงไป
    const up = s => [{ d: 420, k: 'sit', f: 0, clip: s, go: () => { put(s); cat.ey = AT[s].ey - LOW[s]; } }, { d: 240, k: 'sit', f: 1, clip: s, y1: F - AT[s].ey + 14 }, { d: 420, k: 'sit', f: 1, clip: s }, { d: 200, k: 'sit', f: 2, clip: s, y1: F - AT[s].ey }], duck = s => [{ d: 200, k: 'sit', f: 0, clip: s, y1: F - AT[s].ey + LOW[s] }];
    const climb = () => [...hops('walk', Math.round(cat.x), 45), { d: 200, k: 'turnL', f: 0, go: () => { cat.dir = -1; } }, ...jump(-1, 38, F, STAIR, 58), ...jump(-1, HOME, STAIR, ROOF, 36), { d: 240, k: 'turnL', f: 0 }], offRoof = () => [{ d: 200, k: 'turnR', f: 0, go: () => { cat.dir = 1; } }, ...jump(1, 38, ROOF, STAIR, 40), ...jump(1, 52, STAIR, F, 60)];
    const intoTube = () => hops('run', Math.round(cat.x), 4, { clip: 'open' }), outTube = () => [{ d: 360, k: 'runR', f: 0, clip: 'open', go: () => { Object.assign(cat, { x: 4, ey: 0, dir: 1 }); } }, ...hops('run', 4, Math.round(rr(64, 86)), { clip: 'open' })];
    const enter = () => { const k = today().tower; cat.dir = -1; if (k === 'hut') return cat.x > 20 ? C.play(climb(), () => settle('roof')) : C.play([...backIn(), { d: 420, k: 'sit', f: 0, clip: 'door', shade: [1, 0], go: () => { put('in'); cat.ey = 5; } }], () => { settle('in'); say('スンスン', 1100); });
      if (k === 'tunnel') return C.play([{ d: 400, k: 'sniffL' }, ...intoTube(), ...(rnd() < .4 ? [{ d: 300, k: 'sniffR', f: 0, clip: 'open', go: () => { cat.dir = 1; } }, { d: 320, k: 'sniffR', clip: 'open', x1: 30 }, { d: 1400, k: 'sniffR', clip: 'open' }, { d: 260, k: 'sniffR', f: 0, clip: 'open', x1: 4 }] : []), ...up('hole')], () => { settle('hole'); say('スンスン', 1100); });
      C.play([...backIn(), ...up('top')], () => { settle('top'); say('ニャッ♪', 1100); }); };
    const door = () => { if (!spot) spot = { hut: 'in', tunnel: 'hole', castle: 'top' }[today().tower]; return spot; }, down = then => { door(); const end = () => { cat.on = spot = null; cat.ey = 0; then(); }; if (spot === 'roof') return C.play(offRoof(), end); if (spot === 'hole') return C.play([...duck('hole'), ...outTube()], end); C.play([...(spot === 'top' ? duck('top') : [{ d: 200, k: 'sit', f: 0, clip: 'door', shade: [0, 1] }]), ...outDoor()], end); };
    const idle = () => { door(); const p = C.dayPart(), n = p === 'noon' || p === 'night', q = rnd(), sit = () => C.setMode('sit', rr(4000, 8000)); if (q < (n ? .45 : .28)) return C.setMode('curl', rr(20000, 32000)); if (q < (n ? .6 : .5)) return sit();
      if (spot === 'roof') return q < .68 ? C.groom() : down(q < .84 ? () => C.goTo(HOME, 'tower') : rest); if (spot === 'in') return down(q < .8 ? () => C.play(climb(), () => settle('roof')) : rest);
      if (q < .72) { const s = spot; return C.play([...duck(s), ...up(s)], () => settle(s)); } down(q < .88 ? fin : rest); };
    // ท่าที่ทำได้โดยไม่ต้องออกมา · บนหลังคาเห็นทั้งตัวทำได้ทุกท่าที่ไม่ใช่กิน · ในช่องเห็นแค่หน้า
    const PEEK = { sit: 'sit', pet: 'pet', curious: 'curious', yawn: 'yawn', slowBlink: 'slowBlink', annoyed: 'annoyed', lash: 'annoyed', shy: 'pet', happy: 'pet', curl: 'nest', doze: 'nest' };
    const inside = k => spot === 'roof' ? k !== 'eat' && k !== 'beg' : !!PEEK[k], pose = k => spot === 'roof' ? k : (PEEK[k] || 'sit') + (spot === 'top' ? 'Up' : '');

    // ---- วาด: ของอยู่หลังกระต่าย ยกเว้นตอนคาบ ตอนโยนไปข้างหน้า และตอนนอนกอด (front) จึงไม่บังหน้า · stamp = รูปหมุนทีละพิกเซล fn(u, v, x, y) → สี · d = กลับซ้ายขวา ----
    const stamp = (c, X, Y, a, R, fn, d = 1) => { const cs = Math.cos(a), sn = Math.sin(a), x0 = Math.round(X), y0 = Math.round(Y); for (let j = -R; j < R; j++) for (let i = -R; i < R; i++) { const u = (i + .5) * d, v = j + .5, col = fn(u * cs + v * sn, -u * sn + v * cs, u, v); if (col) dot(c, x0 + i, y0 + j, col); } };
    const pal = sk => TOYC[sk === 'dark' ? 'dark' : 'light'], floorShade = (c, K, o, w) => { if (!held()) blob(c, o.x, G + 1.4 + o.low, w, 1.3, K.shade); };
    const drawHay = (c, K, o) => { floorShade(c, K, o, 6); stamp(c, o.x, G - o.cy - o.h, o.a, 8, (u, v, X, Y) => { const r = Math.hypot(u, v); if (r > 6) return Math.abs(v - 1) < .6 && u > 0 && u < 7.4 || Math.abs(u + 2) < .6 && v < 0 && v > -7.4 ? K.hD : null; if (r > 5.1) return K.hO; return Math.floor(u + v * .5 + 40) % 4 === 0 || Math.floor(v - u * .5 + 40) % 4 === 0 ? K.hD : X + Y < -2.4 ? K.hL : K.h; }); };
    const cup = (c, K, x, y, w, h, n, a = 0) => { const [m, l, d] = [[K.c1, K.c1L, K.c1D], [K.c2, K.c2L, K.c2D], [K.c3, K.c3L, K.c3D]][n]; stamp(c, x, y, a, 9, (u, v) => { const hw = w / 2 + (v + h / 2) / h * 1.2; if (Math.abs(v) > h / 2 || Math.abs(u) > hw) return null; if (Math.abs(v) > h / 2 - 1 || Math.abs(u) > hw - 1) return K.o; return v > h / 2 - 2.4 ? d : u < -hw + 2.4 ? l : m; }); };
    const drawPile = (c, K) => { const x = O.cups.x0; blob(c, x, G + 1.2, 9, 1.4, K.shade); cup(c, K, x, G - 4, 13, 8, 2); cup(c, K, x, G - 10, 10, 7, 1); }, drawCup = (c, K, o) => { if (!o.up) floorShade(c, K, o, 5); cup(c, K, o.x, G - o.cy - o.h, 7.2, 6.4, 0, o.a); };
    const drawCarrot = (c, K, o) => { floorShade(c, K, o, 11); stamp(c, o.x, G - o.cy - o.h + Math.round(o.low), o.a, 15, (u, v) => { const lf = u < -7.5 && u > -13 && Math.abs(v) < 3.6 && (Math.abs(v) < 1 || Math.abs(Math.abs(v) + (u + 7.5) * .55) < 1.5), t = u > -2 ? 4.6 * (1 - ((u + 2) / 13.4) ** 1.7) : 4.6 * Math.sqrt(Math.max(0, 1 - ((u + 2) / 7) ** 2));
      if (!(u > -9 && u < 11.2 && Math.abs(v) < t)) return lf ? (Math.abs(v) < 1 ? K.lfL : K.lf) : null; if (Math.abs(v) > t - 1.05 || u < -7.6 || u > 10) return K.caO; if (Math.abs(u + 1) < .6 && v > .4 && v < 3 || Math.abs(u - 4) < .6 && v < -.2 && v > -2.6) return K.caD; if (u > -6 && u < -4.4 && (Math.abs(v + 1.4) < .7 || Math.abs(v - 1.6) < .7)) return K.o; return v < -1.6 ? K.caL : v > 2 ? K.caD : K.ca; }, o.d); };
    const drawItem = (c, K) => ({ hay: drawHay, cups: drawCup, carrot: drawCarrot })[now.ball](c, K, item());
    const drawTwig = (c, K) => { const X = spots().twig, e = twigS.bit * 3, cap = (u, v, x0, y0, x1, y1, r) => sdCap(u, v, x0, y0, x1, y1, r, r); blob(c, X, G + 1.8, 14, 1.2, K.shade); stamp(c, X, G - 1, -.1, 21, (u, v) => { const l1 = ((u + 15) / 2.6) ** 2 + ((v + 4) / 3.6) ** 2, l2 = ((u + 18) / 3.4) ** 2 + ((v - .2) / 2.4) ** 2, l = Math.min(l1, l2), w = Math.min(cap(u, v, -13.5, 0, 13.5 - e, 0, 2.2), cap(u, v, 7, -1, 9.6, -5, 1.4)); if (w > 0) return l > 1 ? null : l > .5 ? K.lfO : u < -16 ? K.lfL : K.lf; if (w > -.95) return K.twO; return u > 12.4 - e || e && Math.abs(u) < 3.6 ? K.ti : v < -.4 ? K.twL : Math.abs((u + 40) % 7 - 3) < .6 ? K.twO : K.tw; }); if (e) for (const i of [2, 7, 13, 17]) dot(c, X - 12 + i, G + 1 + i % 2, K.ti); };
    // กระบะไม้: y = ขอบบนของแผ่นหน้า · เศษกระดาษสีพูนกลาง
    const BW = 43, BY = 68, paper = (c, K, X, back) => { for (let i = 0; i < BW - 2; i++) { const e = Math.min(i, BW - 3 - i), top = back ? 3 : Math.round(Math.min(5, 1 + e * .6) + Math.sin(i * .9) * .8), x = X + 1 + i; for (let j = 0; j < top; j++) dot(c, x, BY - j, K.p[(Math.floor((i + j * 2) / 3) * 7 + Math.floor((i - j + 9) / 4) * 3 + j) % 5]); dot(c, x, BY - top, K.hO); } if (!back) for (const [u, v, n] of [[4, 5, 0], [13, 7, 2], [24, 7, 1], [33, 6, 3]]) { rect(c, X + u, BY - v, 4, 1, K.p[n]); dot(c, X + u + 4, BY - v - 1, K.p[n]); } };
    const boxBack = (c, K) => { const X = spots().box; blob(c, X + BW / 2, BY + 13, 25, 2, K.shade); rect(c, X, BY - 5, BW, 8, K.o); rect(c, X + 1, BY - 4, BW - 2, 6, K.wDD); paper(c, K, X, 1); }, boxFront = (c, K) => { const X = spots().box, m = X + 22, y = BY + 7; paper(c, K, X, 0); rect(c, X - 1, BY, BW + 2, 13, K.o); rect(c, X, BY + 1, BW, 11, K.w); rect(c, X, BY + 1, BW, 2, K.wL); rect(c, X, BY + 6, BW, 1, K.wD); rect(c, X, BY + 11, BW, 1, K.wD);
      blob(c, m, y, 3.4, 2.6, K.wh); for (const s of [-1, 1]) rect(c, m + s * 2 - 1, y - 6, 2, 4, K.wh); dot(c, m - 2, y - 1, K.o); dot(c, m + 1, y - 1, K.o); for (const s of [6, 37]) for (const q of [4, 9]) dot(c, X + s, BY + q, K.wDD); }; // ตราหน้ากระต่ายกับหัวตะปู
    // ราวไม้: เสา ฐาน คาน · ผักมัดรวมแกว่งรอบจุดแขวน สั้นลงตามที่แทะ
    const RAIL = 28, hangBack = (c, K) => { const X = spots().hang; blob(c, X + 13, BASE + 1.6, 9, 1.6, K.shade); rect(c, X + 11, RAIL, 4, BASE - RAIL, K.o); rect(c, X + 12, RAIL + 1, 2, BASE - RAIL - 2, K.w); rect(c, X + 12, RAIL + 1, 1, BASE - RAIL - 2, K.wL); rect(c, X - 5, RAIL, 20, 4, K.o); rect(c, X - 4, RAIL + 1, 18, 2, K.wL); rect(c, X + 5, BASE - 3, 16, 4, K.o); rect(c, X + 6, BASE - 2, 14, 2, K.w); };
    const veg = (c, K) => { const X = spots().hang, a = sway.a, n = Math.floor(sway.bite), at = (r, s = 0) => [X + Math.sin(a) * r + Math.cos(a) * s, RAIL + 4 + Math.cos(a) * r - Math.sin(a) * s]; for (let r = 0; r < 14; r++) dot(c, ...at(r), K.twO); const [x, y] = at(14).map(Math.round); rect(c, x - 4, y - 1, 8, 3, K.o); rect(c, x - 3, y, 6, 1, K.red);
      for (const [s, L, t] of [[-5, 13, 0], [5, 12, 0], [0, 17, 1]]) { const [bx, by] = at(16, s * .5); stamp(c, bx, by, 0, 18, (u, v) => { const w0 = u * Math.cos(a) - v * Math.sin(a) - s * .5 * (v / 8), len = L - (t ? n * 1.2 : 0); if (v < 0 || v > len) return null; const w = t ? 4.2 * Math.sqrt(Math.max(0, 1 - (v / 18) ** 2)) : 3.6 * Math.sin(Math.min(1, (v + 1.5) / (L + 1)) * Math.PI) + .4; if (Math.abs(w0) > w) return null; if (!t) return Math.abs(w0) > w - .9 ? K.lfO : Math.abs(w0) < .5 ? K.lfL : K.lf; return Math.abs(w0) > w - 1 ? K.caO : w0 < -.6 ? K.caL : v % 4 < 1 && w0 > 0 ? K.caD : K.ca; }); } };
    const rows = (c, L, col, g = 0) => L.forEach(([x, y, w]) => rect(c, x - g, y - g, w + g * 2, 1 + g * 2, col));
    const drawHut = (c, K) => { blob(c, 32, BASE, 36, 2, K.shade); rect(c, 3, 46, 48, 34, K.o); rect(c, 4, 47, 46, 32, K.w); for (let y = 51; y < 79; y += 7) rect(c, 4, y, 46, 1, K.wD); rect(c, 4, 47, 2, 32, K.wL); for (const [x, y] of [[8, 50], [44, 55], [7, 62], [45, 69], [9, 75]]) rect(c, x, y, 3, 1, K.wD);
      rect(c, 0, 41, 55, 6, K.o); rect(c, 1, 42, 53, 4, K.wL); rect(c, 1, 45, 53, 1, K.wD); for (const x of [13, 27, 41]) rect(c, x, 42, 1, 3, K.wD); rows(c, HUTDOOR, K.o, 1); rows(c, HUTDOOR, K.in); rect(c, 53, 62, 16, 18, K.o); rect(c, 54, 63, 14, 3, K.wL); rect(c, 54, 66, 14, 13, K.w); rect(c, 54, 66, 14, 1, K.wD); rect(c, 54, 72, 14, 1, K.wD); }; // หลังคาเรียบ ประตูหูกระต่าย กล่องขั้นบันได
    const bedding = (c, K) => { for (let i = 0; i < 26; i++) { const x = 13 + Math.floor(i * 1.12), h = [2, 3, 1, 4, 2, 3][i % 6]; rect(c, x, 79 - h, 1, h, i % 3 ? K.h : K.hL); if (i % 5 === 0) dot(c, x + 1, 79 - h, K.hD); } rect(c, 12, 79, 31, 1, K.o); };
    const inE = (x, y, g = 0) => ((x + .5 - OPEN.x) / (OPEN.a + g)) ** 2 + ((y + .5 - OPEN.y) / (OPEN.b + g)) ** 2 <= 1, inC = (x, y, g = 0) => Math.hypot(x + .5 - HOLE.x, y + .5 - HOLE.y) <= HOLE.r + g;
    // อุโมงค์ผ้าลายทาง: ข้างใน → (กระต่าย) → ผ้าด้านหน้ามีช่องกลม → ขอบปากด้านนอก
    const tubeBack = (c, K) => { blob(c, 31, 82, 36, 2.2, K.shade); blob(c, OPEN.x, OPEN.y, OPEN.a + 1, OPEN.b + 1, K.o); blob(c, OPEN.x, OPEN.y, OPEN.a, OPEN.b, K.in); blob(c, OPEN.x + 1.6, OPEN.y, OPEN.a - 2.4, OPEN.b - 2.4, K.in2); blob(c, OPEN.x - .6, OPEN.y, OPEN.a - 2, OPEN.b - 2, K.in); blob(c, HOLE.x, HOLE.y, HOLE.r + 1, HOLE.r + 1, K.in); };
    const tubeFront = (c, K) => { for (let y = 51; y < 83; y++) for (let x = 0; x < 60; x++) { const v = (y + .5 - 67) / 15.6; if (Math.abs(v) > 1 || inE(x, y) || inC(x, y)) continue; const w = x - 7.6 * Math.sqrt(1 - v * v) + 40, edge = Math.abs(v) > .94 || inE(x, y, 1.2) && x < OPEN.x || inC(x, y, 1), rim = inE(x, y, 3.6) || inC(x, y, 3.2);
      dot(c, x, y, edge ? K.o : rim ? (v < -.2 ? K.c2L : v > .5 ? K.c2D : K.c2) : Math.abs(w % 9 - .4) < .5 ? K.t1D : Math.floor(w / 9) % 2 ? (v < -.5 ? K.t1L : v > .62 ? K.t1D : K.t1) : v > .62 ? K.t2D : K.t2); } };
    const tubeRim = (c, K) => { for (let y = 50; y < 85; y++) for (let x = OPEN.x; x < 70; x++) if (inE(x, y, 2.6) && !inE(x, y)) dot(c, x, y, inE(x, y, 1.6) ? (y < 62 ? K.c2L : y > 74 ? K.c2D : K.c2) : K.o); };
    const drawCastle = (c, K) => { blob(c, 28, BASE, 32, 2, K.shade); rect(c, 13, WALLTOP - 1, 28, BASE - WALLTOP + 1, K.o); rect(c, 14, WALLTOP, 26, 79 - WALLTOP, K.k); rect(c, 14, WALLTOP, 26, 2, K.kE); for (let x = 15; x < 40; x += 3) dot(c, x, WALLTOP + 1, K.kD);
      for (const x of [0, 39]) { rect(c, x, 38, 15, 42, K.o); rect(c, x + 1, 39, 13, 40, K.k); rect(c, x + 1, 39, 2, 40, K.kL); rect(c, x + 12, 39, 2, 40, K.kD); for (const u of [4, 9]) rect(c, x + u, 38, 2, 3, K.o); rect(c, x + 5, 47, 5, 8, K.o); rect(c, x + 6, 48, 3, 6, K.in); rect(c, x + 7, 30, 1, 8, K.o); rect(c, x + 8, 30, 6, 4, K.o); rect(c, x + 8, 31, 5, 2, x ? K.c3 : K.red); }
      rows(c, ARCH, K.o, 1); rows(c, ARCH, K.in); rect(c, 3, 60, 9, 3, K.tape); rect(c, 42, 68, 9, 3, K.tape); blob(c, 7.5, 70, 3, 2.4, K.red); for (const s of [-1, 1]) rect(c, 7 + s * 1.5 - .5, 65, 1, 4, K.red); }; // หอสองข้างติดธง เทปกาว ตราหน้ากระต่ายวาดด้วยสีเทียน
    const art = {}, still = (k, sk, f) => { const id = k + (sk === 'dark' ? 'D' : 'L'); if (!art[id]) f((art[id] = C.canv()).getContext('2d'), pal(sk)); return art[id]; };
    const clipOf = () => { const q = seg(); return q ? q.clip || null : on() && spot ? AT[spot].clip || null : null; }, shade = () => { const q = seg(); return q && q.shade ? Math.round((q.shade[0] + (q.shade[1] - q.shade[0]) * Math.min(1, cat.t / q.d)) * 6) / 6 : 0; }, front = () => { const o = item(); return !!held() || o.low > 0 || o.h > 0 && !o.up && o.v * cat.dir > 0; };
    const asleep = () => { const k = C.pose()[0]; return /^nest/.test(k) && !(seg() || {}).m; };

    // ---- ทรายอุ่นที่ออนเซ็น 砂風呂 (ไม่ใช้น้ำ): กระโดดลง ขุดสองฝั่ง → ทรายกลบถึงคอ ผ้าหล่นวางบนหัว → พัก → สะบัดทราย ----
    // เส้นเวลาใช้ฟิลด์เพิ่ม: sand [ตั้งแต่, ถึง] = ช่วงที่แผ่นหน้ากระบะบังตัว · rim = ตัดตัวที่ขอบ · mound [ต้น, ปลาย] = เนินทราย 0–1 · bare = ถอดชุดไว้ในตะกร้า · hot = ผ้าบนหัว
    const top = F - UP, IN = { sand: [0, 1], rim: 1, bare: 1 }, inSand = () => cat.on === 'tub', soaking = () => inSand() && !(seg() || {}).k; let soak = 0;
    const grains = (x, y, n, v, w, push = 0) => { for (let i = 0; i < n; i++) bits.push({ s: 1, x: x + (rnd() - .5) * w, y: y - rnd() * 3, vx: push + (rnd() - .5) * v * 1.5, vy: -v * (.6 + rnd() * .7), n: Math.floor(rnd() * 3), w: 1, g: BASE + 4 + rnd() * 4, t: 0 }); }, spill = (n, v, w) => grains(cat.x + 24, RIM - 4, n, v, w);
    const sitSand = () => { Object.assign(cat, { on: 'tub', ey: UP, x: SEAT, dir: 1, then: 'sit', sq: null }); soak = 0; C.setMode('sit', rr(7000, 10000)); };
    const hopIn = () => { const d = cat.x < SEAT ? 1 : -1, J = jump(d, SEAT, F, top, top - 9), dig = e => ({ d: 900, k: 'dig' + S(e), dig: 1, ...IN, go: () => { cat.dir = e; if (e === d) say('ホリホリ', 1200); } });
      C.play([{ d: 420, k: 'sniff' + S(d), go: () => say('スンスン', 900) }, J[0], { ...J[1], sand: [.5, 1] }, { ...J[2], ...IN, go: () => { cat.on = 'tub'; spill(12, 60, 12); } }, { d: 170, k: 'turn' + S(d), f: 0, ...IN }, dig(d), { d: 200, k: 'turn' + S(-d), f: 0, ...IN }, dig(-d), { d: 260, k: 'sit', f: 0, ...IN, go: () => { cat.dir = 1; } }, { d: 300, k: 'nest', f: 0, ...IN },
        { d: 1900, k: 'sit', f: 1, ...IN, mound: [0, 1], go: () => spill(8, 34, 30) }, { d: 500, k: 'nest', f: 1, ...IN, mound: [1, 1], hot: 1, go: () => say('ホカホカ…', 1500) }], sitSand); };
    const hopOut = then => { const J = jump(-1, SEAT - 40, top, F, top - 10); C.play([{ d: 260, k: 'curious', f: 1, ...IN, mound: [1, 1], hot: 2 }, { d: 300, k: 'sit', f: 1, ...IN, mound: [1, 0], go: () => { spill(20, 74, 30); say('プルプルッ', 900); } }, { d: 170, k: 'turnL', f: 0, ...IN, go: () => { cat.dir = -1; } }, { ...J[0], ...IN }, { ...J[1], sand: [0, .45], bare: 1, go: () => { cat.on = null; spill(8, 50, 12); } }, { ...J[2], bare: 1 },
      { d: 700, k: 'groomLeg', fu: u => Math.floor(Math.min(.99, u) * 6), bare: 1, go: () => grains(cat.x + 24, F - 14, 9, 46, 22) }], () => { cat.ey = 0; then(); }); };
    const soakIdle = () => { const q = rnd(); if (++soak > 3 || q > .75) return hopOut(fin); C.setMode(q < .4 ? 'curl' : 'sit', rr(7000, 11000)); };
    const sandOn = () => { const q = seg() || {}, u = q.d ? cat.t / q.d : 0; return soaking() || !!q.sand && u >= q.sand[0] && u <= q.sand[1]; }, mound = () => { const q = seg() || {}; return q.mound ? q.mound[0] + (q.mound[1] - q.mound[0]) * Math.min(1, cat.t / q.d) : soaking() ? 1 : 0; }, hot = () => { const q = seg() || {}; return q.hot === 1 ? Math.min(1, cat.t / 300) : q.hot || soaking() ? 1 : 0; };
    // รูปของกระบะใช้ทั้งในฉากและในหน้าต่างใหญ่: ขอบหลังกับทราย → (กระต่าย) → เนินทรายกับแผ่นหน้า · lo hi = ความสูงเนินตอนไม่กลบและกลบเต็ม
    const h01 = (i, s) => hash(i, s) / 4294967296, sandBack = (c, K, x, b) => { const { w, h } = SAND, y = b - h; blob(c, x + w / 2, b, w / 2 + 2, 2, K.shade); rect(c, x + 1, y - 6, w - 2, 7, K.o); rect(c, x + 2, y - 5, w - 4, 6, K.wD); rect(c, x + 2, y - 5, w - 4, 1, K.wL); rect(c, x + 3, y - 3, w - 6, 4, K.sd[0]); for (let i = 0; i < w - 8; i += 6) rect(c, x + 4 + i, y - 3, 3, 1, K.sd[1]); };
    const sandFront = (c, K, x, b, m, lo = 4, hi = 10.5) => { const { w, h } = SAND, y = b - h, H = lo + m * (hi - lo); for (let i = 0; i < w - 4; i++) { const u = (i + 2.5 - w / 2) / (w / 2 - 3), n = Math.round(Math.max(1 + h01(i >> 1, 3) * 1.2, H * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 3 * 1.1)))); for (let j = 0; j < n; j++) dot(c, x + 2 + i, y - j, K.sd[h01(i * 3 + j * 17, 7) > .9 || (i - w / 2) * .5 - j >= -6 && u > .45 ? 2 : (i - w / 2) * .5 - j < -6 ? 1 : 0]); dot(c, x + 2 + i, y - n, K.sO); }
      rect(c, x, y, w, h, K.o); rect(c, x + 1, y + 1, w - 2, h - 2, K.w); rect(c, x + 1, y + 1, w - 2, 2, K.wL); rect(c, x + 1, y + 6, w - 2, 1, K.wD); for (const u of [3, w - 5]) { rect(c, x + u, y + 1, 2, h - 2, K.wD); dot(c, x + u, y + 3, K.o); dot(c, x + u, y + 8, K.o); } };
    const steam = (c, K, x, y, t) => { for (let i = 0; i < 4; i++) { const u = ((t || 900) / 3400 + i / 4) % 1; if (u < .85) blob(c, x + [2, 47, 6, 43][i] + Math.sin(u * 6 + i) * 1.5, y - 2 - u * 18, 1.3 + u * 1.6, 1 + u, K.st); } }; // ไอร้อนขึ้นสองข้าง ไม่ผ่านหน้า
    const headTowel = (c, K, x, y) => { rect(c, x - 5, y, 10, 5, K.o); rect(c, x - 4, y + 1, 8, 3, K.wh); rect(c, x - 4, y + 3, 8, 1, K.t2D); rect(c, x + 1, y + 1, 1, 3, K.c3); };
    const clothes = (c, K) => { const x = SAND.x - 17, b = SAND.b + 1; blob(c, x + 7, b, 9, 1.2, K.shade); rect(c, x + 1, b - 10, 12, 4, K.o); rect(c, x + 2, b - 9, 10, 3, K.dy); rect(c, x + 2, b - 9, 5, 1, K.dyL); rect(c, x, b - 7, 14, 7, K.o); for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) dot(c, x + 1 + i, b - 6 + j, ((i >> 1) + j) % 2 ? K.w : K.wL); };
    const onsen = () => C.place() === 'onsen', bared = () => inSand() || !!(seg() || {}).bare, clock = A => A && A.P ? A.t : 0, drawBits = (c, K) => { for (const p of bits) rect(c, Math.round(p.x), Math.round(p.y), p.w, 1, (p.s ? K.sd : K.p)[p.n]); };
    const sandOver = (c, K, t) => { const [P, f] = C.pose(), X = Math.round(cat.x), Y = C.CY - Math.round(cat.ey || 0), cr = poses[P](f).crown, e = hot(); if (sandOn()) sandFront(c, K, SAND.x, SAND.b, mound()); if (e && cr) headTowel(c, K, X + Math.round(cr[0]), Math.round(Y + cr[1] - 2 - 14 * (1 - e * e))); steam(c, K, SAND.x, RIM - 6, t); drawBits(c, K); };
    // ---- หน้าต่างโกยทราย (ผืนผ้าใบ 48×48): ลากช้อนบนตัว ฝุ่นหลุดตลอดเส้นที่ลาก ทรายสูงขึ้นถึงคอ → towel() ผ้าวางบนหัว พักอุ่น สะบัดทราย หัวใจลอย ----
    // ค่าที่รับและคืนเหมือนหน้าต่างอาบน้ำของชิบะ: o = { coat, dust, gone, onRub(gone, เหลือ) } → { left(), towel(ทำต่อเมื่อจบ), stop(), points() } · mound() = ทรายสูงแค่ไหน 0–1 · ฝุ่นไม่อยู่บนหน้าและหู
    const wash = (cv, o) => { cv.width = 48; cv.height = 48; cv.style.touchAction = 'none'; if (!cv.hasAttribute('tabindex')) cv.tabIndex = 0;
      const c = cv.getContext('2d'), K = TOYC.light, rim = 43, want = o.dust || 0, fur = C.frame('sit', 0, 'light', o.coat, 'none', null, 1).map((r, y) => r.map((v, x) => y < 17 || y > rim - 5 || x > 12 && x < 35 && y > 21 && y < 34 ? null : v)), all = C.dustPts(fur, 160, 'sand|' + o.coat), P = [4.4, 3.4, 2.6, 0].map(g => all.reduce((L, p) => L.length < want && L.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > g) ? [...L, p] : L, [])).find(L => L.length >= want) || all;
      const gone = new Set(o.gone || []), left = () => P.length - gone.size, t0 = performance.now(), T = () => performance.now() - t0, pops = [], art = {}, ratio = () => P.length ? gone.size / P.length : 1; let pile = ratio(), shown = pile, raf = 0, end = null, cb = null, rub = -1e4, hand = null, last = 0, seed = 0;
      const body = (k, f) => { const id = k + f; if (!art[id]) { art[id] = document.createElement('canvas'); art[id].width = art[id].height = 48; C.draw(art[id].getContext('2d'), C.frame(k, f, 'light', o.coat, 'none', null, 1)); } return art[id]; };
      const spray = (x, y, n, v, t) => { for (let i = 0; i < n; i++) { const a = h01(++seed, 1) * Math.PI * 2, r = v * (.4 + h01(seed, 2)); pops.push({ x, y, t, vx: Math.cos(a) * r, vy: Math.sin(a) * r - v * .5, col: K.sd[seed % 3], w: 1 + seed % 2 }); } };
      const paint = () => { const live = C.playing(), t = live ? T() : 0, e = end == null ? -1 : live ? t - end : 1e4, dt = Math.min(.05, (t - last) / 1000); last = t; shown = live ? Math.min(pile, shown + dt * 1.6) : pile;
        let k = live && t - rub < 450 ? 'pet' : 'sit', f = Math.floor(t / 420) % 4, dx = 0, m = shown; if (e >= 0 && e < 1800) k = 'nest'; else if (e >= 0 && e < 2500) { k = 'sit'; f = 1; dx = Math.floor(t / 45) % 2 ? 1 : -1; m = 1 - (e - 1800) / 700; if (pops.length < 60) spray(12 + h01(++seed, 4) * 24, 34, 2, 46, t); } else if (e >= 0) { k = 'groom'; f = 6 + Math.floor(t / 220) % 2; m = 0; }
        const cr = poses[k](f).crown, hy = cr[1] - poses.sit(0).crown[1]; c.clearRect(0, 0, 48, 48); sandBack(c, K, -1, rim + SAND.h); c.save(); c.beginPath(); c.rect(0, 0, 48, rim + 1); c.clip(); c.translate(dx, 0); c.drawImage(body(k, f), 0, 0); if (end == null) P.forEach(([x, y], i) => { if (!gone.has(i)) C.dustAt(c, x, Math.round(y + hy), i); }); c.restore(); sandFront(c, K, -1, rim + SAND.h, m, 2, 7);
        if (e >= 0 && e < 1800) { const u = Math.min(1, e / 300); headTowel(c, K, 24, Math.round(cr[1] - 2 - 14 * (1 - u * u))); steam(c, K, -1, 36, t); }
        for (let i = pops.length; i--;) { const p = pops[i], u = (t - p.t) / 1000; if (u > .9) pops.splice(i, 1); else rect(c, Math.round(p.x + p.vx * u), Math.round(p.y + p.vy * u + 45 * u * u), p.w, 1, p.col); }
        if (hand && end == null) { const { x, y } = hand; rect(c, x - 4, y - 2, 9, 6, K.o); rect(c, x - 3, y - 1, 7, 4, K.w); rect(c, x - 2, y - 3, 5, 1, K.sO); rect(c, x - 3, y - 2, 7, 1, K.sd[0]); rect(c, x - 3, y - 1, 7, 1, K.sd[1]); rect(c, x + 5, y - 1, 6, 3, K.o); rect(c, x + 5, y, 5, 1, K.wL); } // ช้อนไม้ตักทราย
        if (live && e > 2500) for (const [x, d, y] of [[4, 0, 26], [42, 220, 20], [3, 520, 26]]) { const v = (e - 2500 - d) / 1100, H = []; if (v > 0 && v < 1) { heart(H, x, Math.round(y - v * 14)); H.forEach(([a, q, col]) => dot(c, a, q, col)); } }
        if (cb && e > 3400) { const go = cb; cb = null; go(); } };
      const loop = () => { if (!cv.isConnected) return stop(); paint(); raf = requestAnimationFrame(loop); }, still = () => { if (!C.playing()) paint(); }, hit = i => { if (gone.has(i) || end != null) return; gone.add(i); pile = Math.max(pile, ratio()); rub = T(); if (o.onRub) o.onRub([...gone], left()); still(); };
      // นิ้วที่ปัดเร็วส่งจุดมาห่างกัน จึงตรวจทุก 2 px ตลอดเส้นจากจุดก่อนหน้า
      const at = e => { if (end != null) return; const r = cv.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width * 48, 4, 43), y = clamp((e.clientY - r.top) / r.height * 48, 4, 44), a = hand || { u: x, v: y }, len = Math.hypot(x - a.u, y - a.v), n = Math.max(1, Math.ceil(len / 2)); hand = { x: Math.round(x), y: Math.round(y), u: x, v: y };
        if (len) { pile = left() ? Math.min(.96, pile + len * .0052) : 1; rub = T(); if (len > 1 && pops.length < 46) spray(x, y + 2, 2, 24, T()); } for (let j = 0; j <= n; j++) { const u = a.u + (x - a.u) * j / n, v = a.v + (y - a.v) * j / n; P.forEach(([p, q], i) => { if (Math.abs(p + .5 - u) < 4 && Math.abs(q + .5 - v) < 4) hit(i); }); } P.forEach(([, q], i) => { if (q > rim - 2 - pile * 5) hit(i); }); still(); };
      const dn = e => { if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); hand = null; at(e); }, mv = e => { if (e.buttons || e.pointerType !== 'mouse') at(e); }, up = () => { hand = null; still(); }, kd = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const i = P.findIndex((_, j) => !gone.has(j)); if (i >= 0) hit(i); } }, EV = { pointerdown: dn, pointermove: mv, pointerup: up, pointercancel: up, keydown: kd };
      const stop = () => { cancelAnimationFrame(raf); for (const k in EV) cv.removeEventListener(k, EV[k]); }; for (const k in EV) cv.addEventListener(k, EV[k]); paint(); if (C.playing()) raf = requestAnimationFrame(loop);
      return { left, stop, mound: () => pile, points: () => P.map(q => [...q]), towel: f => { if (left() || end != null) return false; end = T(); hand = null; cb = f || (() => {}); still(); return true; } }; };

    lay();
    return { O, KIND, SAND, SEAT, RIM, mound, wash, today, use, held, bits, sway, spot: () => spot, spots, AT, HUTDOOR, ARCH, HOLE, OPEN, WALLTOP,
      go: k => { const t = today()[k]; if (k === 'ball') { const o = O[t]; if (t === 'hay') { const d = pushDir(o); cat.tb = d ? { d } : { d: near(o), grab: 1 }; return C.goTo(d ? push(o, d) : bite(o, cat.tb.d), 'ball'); } const f = o.up ? ['toss', 3] : ['nudge', 0], d = near(o, ...f); cat.tb = { d }; return C.goTo(bite(o, d, ...f), 'ball'); }
        if (k === 'wand') return C.goTo({ twig: spots().twig - 54, dig: spots().box - 49, hang: spots().hang - 47 }[t], 'wand'); if (k === 'tower' && !cat.on) return C.goTo(t === 'tunnel' ? 74 : t === 'hut' && rnd() < .5 ? 45 : HOME, 'tower'); rest(); },
      bath: at => { if (at) { sitSand(); C.redraw(); return true; } cat.str = 0; C.goTo(cat.x > SEAT + 10 ? SEAT + 34 : SEAT - 36, 'tub'); return true; },
      arrive: k => k === 'tub' ? hopIn() : k === 'tower' ? enter() : ({ hay: playHay, cups: playCups, carrot: playCarrot, twig: playTwig, dig: playDig, hang: playHang })[today()[k]](), idle: () => inSand() ? soakIdle() : idle(), down: then => inSand() ? hopOut(then) : down(then), reset: () => { spot = null; for (let i = bits.length; i--;) if (bits[i].s) bits.splice(i, 1); }, acc: a => bared() ? 'none' : a, inside: k => inSand() ? !!PEEK[k] : inside(k), pose: k => inSand() ? PEEK[k] || 'sit' : pose(k),
      step: dt => { const s = dt / 1000, o = item(), R = wall(), q = seg() || {}; if (cat.on !== 'tower') spot = seg() ? spot : null; carry();
        if (!O[held()]) { if (!o.up && (o.h > 0 || o.vh)) { o.vh -= 380 * s; o.h += o.vh * s; o.x += o.v * s; o.a += o.va * s; if (o.h <= 0) { const n = now.ball === 'hay'; Object.assign(o, { h: 0, a: n ? o.a : 0, va: 0, vh: o.vh < -50 ? -o.vh * .38 : 0 }); o.v = o.vh || n ? o.v * .5 : 0; } }
          else if (o.v) { const v = o.v, n = Math.sign(v) * Math.max(0, Math.abs(v) - 40 * s), dx = (v + n) / 2 * s; o.x += dx; o.a += dx / 6; o.v = n; } if (!o.up && (o.x < 8 || o.x > R)) { o.x = clamp(o.x, 8, R); o.v *= -.5; } }
        const L = q.hug ? 5 : 0; o.low += clamp(L - o.low, -20 * s, 40 * s); sway.v += (-38 * sway.a - 1.6 * sway.v) * s; sway.a += sway.v * s; if (Math.abs(sway.a) < .004 && Math.abs(sway.v) < .02) sway.a = sway.v = 0;
        if (q.dig) for (dug += dt; dug > 60; dug -= 60) if (q.sand) grains(cat.x + 24 + cat.dir * 8, RIM - 2, 1, 70, 8, -cat.dir * 24); else bits.push({ x: cat.x + 30, y: 65, vx: (rnd() < .72 ? -1 : .7) * (8 + rnd() * 62), vy: -46 - rnd() * 62, n: Math.floor(rnd() * 5), w: 1 + Math.floor(rnd() * 3), g: BASE + 1 + rnd() * 4, t: 0 });
        for (const p of bits) { p.t += s; if (p.y < p.g) { p.vy += 300 * s; p.x += p.vx * s; p.y = Math.min(p.g, p.y + p.vy * s); } } for (let i = bits.length; i--;) if (bits[i].t > 6) bits.splice(i, 1); },
      key: A => { if (onsen()) return ['sand', sandOn(), Math.round(mound() * 12), Math.round(hot() * 9), bared(), bits.length ? Math.floor(bits[0].t * 40) + bits.length * 1000 : 0, A && A.P ? Math.floor(A.t / 150) : 0, soaking() && asleep() && A && A.P ? Math.floor(A.t / 700) % 2 : ''].join('|'); today(); carry(); const o = item(), q = seg() || {}; return [now.ball, now.wand, now.tower, spot, clipOf(), C.has('ball') ? [Math.round(o.x), Math.round(o.h), Math.round(o.a * 6), Math.round(o.low), o.d, o.up, front()].join('.') : '', C.has('wand') ? [held() === 'twig', twigS.bit, Math.round(sway.a * 60), Math.floor(sway.bite), !!q.inbox, !!q.eat, !!q.scrap, bits.length ? Math.floor(bits[0].t * 40) + bits.length * 1000 : 0].join('.') : '', C.has('tower') ? shade() : '', asleep() && A && A.P ? Math.floor(A.t / 700) % 2 : ''].join('|'); },
      back: (c, sk) => { if (onsen()) { const K = pal(sk); sandBack(c, K, SAND.x, SAND.b); if (!sandOn()) sandFront(c, K, SAND.x, SAND.b, 0); if (bared() && C.wearing() !== 'none') clothes(c, K); return; } today(); const K = pal(sk), t = now.tower, w = now.wand, q = seg() || {}; if (C.has('tower')) { if (t === 'hut') { c.drawImage(still('hut', sk, drawHut), 0, 0); if (clipOf() !== 'door') bedding(c, K); } if (t === 'tunnel') { c.drawImage(still('tubeB', sk, tubeBack), 0, 0); if (clipOf() !== 'open') c.drawImage(still('tubeF', sk, tubeFront), 0, 0); c.drawImage(still('rim', sk, tubeRim), 0, 0); } if (t === 'castle') c.drawImage(still('castle', sk, drawCastle), 0, 0); }
        if (C.has('wand')) { if (w === 'twig' && held() !== 'twig') drawTwig(c, K); if (w === 'dig') { boxBack(c, K); if (!q.inbox) boxFront(c, K); } if (w === 'hang') { hangBack(c, K); if (!q.eat) veg(c, K); } } if (C.has('ball')) { if (now.ball === 'cups') drawPile(c, K); if (!front()) drawItem(c, K); } },
      clip: c => { if (onsen()) { if (!soaking() && !(seg() || {}).rim) return false; c.save(); c.beginPath(); c.rect(0, 0, 160, RIM + 1); c.clip(); return true; } const k = clipOf(); if (!k) return false; c.save(); c.beginPath(); if (k === 'door') (now.tower === 'castle' ? ARCH : HUTDOOR).forEach(([x, y, w]) => c.rect(x, y, w, 1)); if (k === 'top') { c.rect(14, 0, 26, WALLTOP); c.rect(0, 0, 160, 38); if (/Up$/.test(C.pose()[0])) for (const x of [17, 30]) c.rect(HOME + x - 3, WALLTOP, 7, 3); }
        if (k === 'hole') { c.rect(0, 0, 160, HOLE.y); for (let y = HOLE.y; y < HOLE.y + 13; y++) { const w = Math.round(Math.sqrt(Math.max(0, HOLE.r ** 2 - (y + .5 - HOLE.y) ** 2))); if (w) c.rect(HOLE.x - w, y, w * 2, 1); } } if (k === 'open') { c.rect(OPEN.x, 0, 160, 90); for (let y = 52; y < 82; y++) { const w = Math.round(OPEN.a * Math.sqrt(Math.max(0, 1 - ((y + .5 - OPEN.y) / OPEN.b) ** 2))); if (w) c.rect(OPEN.x - w, y, w, 1); } } c.clip(); return true; },
      unclip: (c, sk) => { const a = shade(); if (a) { c.globalAlpha = a; rect(c, 0, 0, 70, 90, pal(sk).in); } c.restore(); },
      front: (c, sk, A) => { const K = pal(sk), q = seg() || {}, k = clipOf(); if (onsen()) sandOver(c, K, clock(A)); if (C.has('tower')) { if (now.tower === 'hut' && k === 'door') bedding(c, K); if (k === 'open') c.drawImage(still('tubeF', sk, tubeFront), 0, 0); }
        if (C.has('wand')) { if (q.inbox && now.wand === 'dig') boxFront(c, K); if (q.eat && now.wand === 'hang') veg(c, K); } if (C.has('ball') && front()) drawItem(c, K); if (!onsen()) drawBits(c, K);
        const [P, f] = C.pose(), X = Math.round(cat.x), Y = C.CY - Math.round(cat.ey || 0); if (q.scrap && C.wearing() === 'none') { const [u, v] = poses[P](f).crown; rect(c, X + u - 3, Y + v - 1, 5, 1, K.p[2]); rect(c, X + u + 1, Y + v - 2, 3, 1, K.p[2]); rect(c, X + u - 2, Y + v, 4, 1, K.p[1]); }
        if (asleep()) { const L = [], t = A && A.P ? Math.floor(A.t / 700) % 2 : 0; zz(L, 40 + t, 14 - t, false); if (t) zz(L, 45, 7, true); L.forEach(([x, y, col]) => dot(c, X + x, Y + y, col)); } } };
  };

  // เสียงของแมวในตัวควบคุม → เสียงกระต่าย: กระต่ายแทบไม่ร้อง ใช้เสียงจมูก ぷぅ (พอใจ) ブッ (ไม่พอใจ) · คำบรรยากาศที่ใช้ร่วมกันได้ไม่เปลี่ยน
  const VOICE = { 'ゴロゴロ…': 'ぷぅぷぅ…', 'ゴロゴロ♪': 'ぷぅ♪', 'カカカッ': 'スンスン', 'フシャー！': 'ブッ', '…ぺろぺろ': '…ごしごし', 'ムッ': 'ブッ' };
  const voice = t => VOICE[t] || t.replace(/ンニャ/g, 'ぷ').replace(/ニャッ/g, 'ぷっ').replace(/ニャー/g, 'ぷぅ').replace(/ニャン/g, 'ぷぅ').replace(/ニャ/g, 'ぷ');
  return { name: 'กระต่าย', poses, dur, coats: COATS, coat: 'nousagi', gait: HOP, voice, beg: 'beg', hold: [24, 24], holds: { basket: 'ตะกร้าหวาย', furo: 'ห่อผ้าฟุโรชิกิ' }, chase: true, toys, off: { daruma: 1, knead: 1 } };
});
