// กระต่ายพิกเซล (M.pet.sp = 1): ภาพและค่าประจำชนิด ลงทะเบียนกับเอนจินใน js/pixelcat.js (PixelCat.species) · ฉาก ตัวควบคุม และการแตะใช้ของแมวร่วมกัน
// ทรงที่เจ้าของเลือก (หูตั้ง สีน้ำตาลป่า) และกติกาการวาดอยู่ใน docs/split/pets.md หัวข้อ "กระต่าย" · ตัว ขาข้างใกล้ และหางเป็นรูปทรงเดียว (skin) แสงเงาจึงไหลต่อกัน
PixelCat.species(1, lib => {
  const { sdEll, sdCap, smin, put, blush, zz, sparkle, RAMP, FX } = lib;
  Object.assign(RAMP, { rbFur: ['#d9b690', '#c79f77', '#b28861', '#98704d', '#77553a'], rbWhite: ['#fffaf2', '#f8ecdb', '#ead8c1', '#d5bd9f', '#b69a7b'], rbFoot: ['#fffaf2', '#fdf4e6', '#f6e9d6', '#e6d2b8', '#b69a7b'], rbInner: ['#fac6bf', '#f5b3ab', '#ee9f98', '#de8b85', '#c56a65'] });
  const F = 'rbFur', W = 'rbWhite', V = 'rbFoot', DK = '#3b2b25', MO = '#5d4334', NP = '#d86a6e', RD = '#d9625c';
  const COATS = { nousagi: { name: 'กระต่ายป่า' } };

  // ---------- รูปทรง ----------
  const E = (cx, cy, rx, ry) => (x, y) => sdEll(x, y, cx, cy, rx, ry), C = (a, b, r, q = r) => (x, y) => sdCap(x, y, a[0], a[1], b[0], b[1], r, q);
  const S = (k, ...f) => (x, y) => f.slice(1).reduce((d, g) => smin(d, g(x, y), k), f[0](x, y)), floor = (f, y0 = 43.9) => (x, y) => Math.max(f(x, y), y - y0);
  const part = (z, R, sdf, mat, o = {}) => ({ z, R, sdf, mat: typeof mat === 'function' ? mat : () => mat, ...o }), two = f => (x, y) => f(x, y) ? V : F;
  const line = () => RAMP[F][3], cream = () => RAMP[W][4], skin = (sdf, mat) => part(0, 9, sdf, mat, { name: 'skin', contour: (x, y) => mat(x, y) === V ? cream() : line() });
  // หูทรงใบไม้: โคนแคบ กว้างสุดเหนือกลาง ปลายมน · an = มุมจากแนวตั้ง (บวก = เอนขวา) · bend = ปลายงอเพิ่ม · คืน [รูปหู, ในหูสีชมพู] · ปลายหูปัดเป็นครึ่งพิกเซล ไม่งั้นมีติ่งแหลม 1 จุด
  const leaf = (x, y, an, len, bend = 0) => { const at = (p, t, l) => [p[0] + Math.sin(t) * l, p[1] - Math.cos(t) * l], b = [x, y], m = at(b, an, len * .55).map(v => Math.round(v * 2) / 2), t = at(m, an + bend, len * .45).map(v => Math.round(v * 2) / 2), i0 = at(b, an, len * .3), i1 = at(m, an + bend, len * .3);
    return [(u, v) => Math.min(C(b, m, 2.2, 3)(u, v), C(m, t, 3, 2.3)(u, v)), (u, v) => Math.min(C(i0, m, 1, 1.5)(u, v), C(m, i1, 1.5, 1)(u, v))]; };

  // ---------- หน้า (X = กลางหัว Y = แถวบนของตา) · ตาเม็ดถั่วล้วนไม่มีจุดขาว ระยะตาและหัวกลมใกล้เคียงแมว (เจ้าของสั่ง 2026-12-23) ----------
  const eye = {
    open: (a, x, y) => { for (let j = 0; j < 4; j++) a.push([x, y + j, DK], [x + 1, y + j, DK]); },
    line: (a, x, y) => put(a, x - 1, y + 2, [[0, 0], [1, 0], [2, 0], [3, 0]], DK), happy: (a, x, y) => put(a, x - 1, y + 1, [[0, 1], [1, 0], [2, 0], [3, 1]], DK) };
  const mouth = { w: (a, x, y) => put(a, x, y, [[-1, 1], [0, 2], [1, 1], [2, 1], [3, 2], [4, 1]], MO), dot: (a, x, y) => put(a, x, y, [[1, 2], [2, 2]], MO),
    open: (a, x, y) => { put(a, x, y, [[-1, 1], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 2], [3, 2], [1, 3], [2, 3]], DK); put(a, x, y, [[1, 2], [2, 2]], RD); } };
  // wig = จมูกขยับขึ้น 1 px (กระต่ายสบายใจขยับจมูกตลอด) · q(x, y, w, h) = จุดวางหลังเอียงหัว รูปตา จมูก ปากตั้งตรงเสมอ
  const face = (a, X, Y, o, q) => { let e = o.eye || 'open'; if (lib.IDLE === 'blink' && e === 'open') e = 'line'; const [ex, ey] = o.look || [0, 0];
    for (const x of [X - 7, X + 5]) eye[e](a, ...q(x + ex, Y + ey, 2, 4)); const [nx, ny] = q(X - 2, Y + 3, 4, 3);
    mouth[o.mouth || 'w'](a, nx, ny); put(a, nx, ny - (o.wig ? 1 : 0), [[1, 0], [2, 0]], NP); blush(a, ...q(X - 11, Y + 3, 3, 2)); blush(a, ...q(X + 8, Y + 3, 3, 2)); };

  // หัวหน้าตรง: ปัดตำแหน่งเป็นพิกเซลเต็ม รูปหัวจึงเหมือนกันทุกเฟรม · th = เอียง · ears = มุมหู [ซ้ายจอ, ขวาจอ] · bend = ปลายหูงอ · muzzle = ขนาดขนขาวรอบปาก
  function headF(x0, y0, o = {}) {
    const hx = Math.round(x0), hyI = Math.round(y0), hy = hyI, th = o.th || 0, cs = Math.cos(th), sn = Math.sin(th), R = (x, y) => { const X = x - hx, Y = y - hy; return [hx + X * cs + Y * sn, hy - X * sn + Y * cs]; }, [eL, eR] = o.ears || [-.09, .09], [bL, bR] = o.bend || [0, 0], len = o.len || 14.6;
    const L = leaf(hx - 5, hy - 5.8, eL - (lib.IDLE === 'twitchR' ? .22 : 0), len, bL), Q = leaf(hx + 5, hy - 5.8, eR + (lib.IDLE === 'twitchL' ? .22 : 0), len, bR), sk = S(2, E(hx, hy, 11.8, 9.4), E(hx, hy + 2, 12.2, 7.2));
    const f = (x, y) => { const [u, v] = R(x, y); return smin(sk(u, v), Math.min(L[0](u, v), Q[0](u, v)), 1.4); };
    const mat = (x, y) => { const [u, v] = R(x, y); return sk(u, v) > .4 && Math.min(L[1](u, v), Q[1](u, v)) < 0 ? 'rbInner' : sdEll(u, v, hx, hy + 5, ...(o.muzzle || [5, 2.9])) < 0 ? V : F; };
    const a = [], q = (x, y, w, h) => { const X = x + w / 2 - hx, Y = y + h / 2 - hyI; return [Math.round(hx + X * cs - Y * sn - w / 2), Math.round(hyI + X * sn + Y * cs - h / 2)]; }; face(a, hx, hyI, o.face || {}, q);
    return { hx, hy, part: part(2, 8, o.cut ? floor(f, o.cut) : f, mat, { name: 'head', contour: line }), a };
  }
  // หัวหันข้าง (ปัดตำแหน่งเช่นกัน ไม่งั้นปลายจมูกมีติ่งบางเฟรม): eb = หูเอนไปหลัง 0–1 · wig = จมูกขยับ · มีแค่ตากับจมูก ไม่มีเส้นปาก
  function headS(x0, y0, o = {}) {
    const hx = Math.round(x0 - .6) + .6, hyI = Math.round(y0), hy = hyI, eb = o.eb || 0, X = Math.round(hx + 3), Y = Math.round(hyI) - 1, a = [], an = -.2 - eb * 1.05, N = leaf(hx - 2.4, hy - 5, an - (lib.IDLE === 'twitchL' ? .2 : 0), 15.4, eb * -.12), B = leaf(hx + 1.4, hy - 5.4, an + .2 - (lib.IDLE === 'twitchR' ? .2 : 0), 14.6, eb * -.12)[0];
    const sk = S(2.6, E(hx - .2, hy, 10.4, 9.2), E(hx + 7, hy + 3, 4, 3.6)), e = o.e || (lib.IDLE === 'blink' ? 'line' : 'open'), nx = Math.floor(hx + 10.95) - 1;
    const hd = part(2, 8, (x, y) => smin(sk(x, y), N[0](x, y), 1.4), (x, y) => sk(x, y) > .4 && N[1](x, y) < 0 ? 'rbInner' : sdEll(x, y, hx + 8, hy + 5, 4.4, 3) < 0 ? V : F, { name: 'headSide', contour: line });
    eye[e](a, X, Y); const w = o.wig ? 1 : 0; put(a, nx, Y + 3 - w, [[0, 0], [0, 1]], NP); blush(a, X - 3, Y + 3);
    return { hx, hy, a, parts: [hd, part(1.7, 2.6, B, F, { name: 'earFar', dim: 1, ground: false })] };
  }

  // ---------- นั่งหันหน้า: ตัวรูปไข่ ก้นใหญ่ เท้าหลังแบนยาวโผล่สองข้าง ขาหน้าสั้นชิดกัน ----------
  function sitBun(o = {}) {
    const hy = o.hy || 0, H = headF(24 + (o.hx || 0), 25 + hy, o), foot = s => C([24 + s * 7, 41.9], [24 + s * 11, 41.9], 2.1, 2), feet = (x, y) => Math.min(foot(-1)(x, y), foot(1)(x, y)), chest = E(24, 38, 6.4, 7.6), a = [];
    const fl = (cx, z) => part(z, 6, S(1.1, E(cx, 38.6, 2.4, 3.6), E(cx, 41.4, 2.7, 2.4)), V, { ground: false, skipUp: true, shade: false, cast: false, contour: (x, y) => y > 38 ? cream() : false }); a.push(...H.a);
    return { parts: [skin(floor(S(1.6, S(3, E(24, 36.4, 12, 8), E(24, 32, 9, 6)), foot(-1), foot(1))), two((x, y) => feet(x, y) < .2 && y > 39.6 || chest(x, y) < 0)), fl(21.6, 1.5), fl(26.4, 1.55), H.part], decals: a, shadow: [24, 44.4, 16, 2.4], ground: 44 };
  }

  // ---------- มุมข้าง (วาดหันขวา · ท่า …L เอนจินกลับด้านให้) ----------
  // r = สะโพก c = อก h = หัว [x, y] · hip โคนขาหลัง · heel ส้น toe ปลายเท้าหลัง · fp อุ้งเท้าหน้า · hf ff = เท้าข้างไกลเลื่อนจากข้างใกล้ · face = หัวหันหาผู้ชม
  const REST = { r: [18.4, 33.4], c: [28.4, 34], h: [33.6, 26], heel: [12, 42], toe: [18.8, 42.1], fp: [31, 41.8], hf: [2.6, 0], ff: [4.6, 0], up: 0 };
  function sideBun(o = {}) {
    const q = { ...REST, ...o }, a = [], [rx, ry] = q.r, [cx, cy] = q.c, hip = q.hip || [rx - 2.4, ry + 2.2], tail = q.tail || [rx - 11.4, ry + 1.4];
    const hind = (dx, dy, k) => S(1.6, C([hip[0], hip[1]], [q.heel[0] + dx, q.heel[1] + dy - .4], 5 * k, 2.4), C([q.heel[0] + dx, q.heel[1] + dy], [q.toe[0] + dx, q.toe[1] + dy], 2, 1.9));
    const fore = (dx, dy) => S(1.2, C([cx + 1.4, cy + 1.6], [q.fp[0] + dx - .6, q.fp[1] + dy - 1], 3, 2.2), E(q.fp[0] + dx, q.fp[1] + dy, 2.8, 2.1)), H = q.face ? headF(q.h[0], q.h[1], q.face) : headS(q.h[0], q.h[1], q);
    const neck = C([cx - 1, cy - 2], [q.h[0] - 1.4, q.h[1] + 4], 6.4, 5), all = floor(S(2.8, S(3, E(rx, ry, 11, 8), E(cx, cy, 7.6, 6.4)), neck, hind(0, 0, 1), fore(0, 0), E(tail[0] + .4, tail[1], 2.9, 2.7)));
    const sole = C(q.heel, q.toe, 2, 1.9), tw = E(tail[0] - .2, tail[1] + .6, 3, 2.7), belly = E((rx + cx) / 2 + 2, Math.max(ry, cy) + 7, 6.6, 1.8), paw = (x, y) => Math.hypot(x - q.fp[0], y - q.fp[1]) < 3.3;
    const white = two((x, y) => sole(x, y) < .2 || tw(x, y) < 0 || q.up > 1 && belly(x, y) < 0 || paw(x, y)), farM = (x, y) => Math.min(C([q.heel[0] + q.hf[0], q.heel[1] + q.hf[1]], [q.toe[0] + q.hf[0], q.toe[1] + q.hf[1]], 2, 1.9)(x, y) - .35, Math.hypot(x - q.fp[0] - q.ff[0], y - q.fp[1] - q.ff[1]) - 3.2) < 0 ? V : F;
    const far = f => part(-1, 2.6, floor(f), farM, { dim: 1, ground: false, cast: false, shade: false });
    if (q.thigh !== false && !q.face) put(a, Math.round(rx), Math.round(ry), [[-4, -2], [-3, -3], [-2, -3], [-1, -3], [0, -3], [1, -2], [2, -1], [3, 0], [3, 1], [4, 2], [4, 3]], line());
    a.push(...H.a); if (q.fx) q.fx(a);
    return { parts: [skin(all, white), ...(q.face ? [H.part] : H.parts), far(hind(...q.hf, .7)), far(fore(...q.ff))], decals: a, shadow: [22.5, 44.4, 16 - q.up * .7, 2.4 - q.up * .12], ground: q.up > 1 ? 0 : 44 };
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
  function lieBun(br, wig) {
    const a = [], hx = 15, H = headF(hx, 32, { ears: [.86, 1.34], bend: [.24, .16], len: 14.6, cut: 42.8, muzzle: [4, 2.7], face: { eye: 'line', mouth: 'dot', wig } }), foot = C([38.4, 41.8], [43.4, 42], 2, 1.9), tail = E(41, 33, 2.8, 2.6);
    const all = floor(S(2, S(3, E(25, 37.6 - br * .3, 10, 6 + br * .3), E(34, 36.8 - br * .5, 7.8, 6.6 + br * .5)), foot, tail), 43.4), paw = (cx, z) => part(z, 2.2, floor(E(cx, 42, 3.1, 2)), V, { ground: false, cast: false, contour: cream });
    put(a, 34, 36, [[-5, 2], [-5, 1], [-4, 0], [-3, -1], [-2, -2], [-1, -2], [0, -2], [1, -2]], line()); a.push(...H.a);
    return { parts: [skin(all, two((x, y) => foot(x, y) < .2 || E(41.8, 33.2, 2.8, 2.6)(x, y) < 0)), part(-1, 2.2, floor(C([39, 40.6], [44.4, 40.4], 1.9, 1.8)), V, { dim: 1, ground: false, cast: false }), H.part, paw(hx - 4, 2.3), paw(hx + 4, 2.31)], decals: a, shadow: [25, 44.4, 20, 2.8], ground: 43 };
  }

  const wig8 = [0, 1, 0, 1, 0, 0, 0, 0];
  const poses = {
    sit: f => sitBun({ face: { wig: wig8[f] } }),
    curl: f => { const p = lieBun([0, .5, .9, .5][f], f === 2); zz(p.decals, 32 + (f > 1 ? 1 : 0), 14 - (f > 1 ? 1 : 0), false); if (f !== 1) zz(p.decals, 38, 7, true); return p; },
    happy: f => sideBun({ ...BINKY[f], fx: a => { if (f > 1 && f < 5) { sparkle(a, 5, 9); sparkle(a, 44, 38); } if (f === 2 || f === 3) put(a, 14, 40, [[0, 0], [1, 0], [2, 0], [7, 1], [8, 1], [9, 1]], FX); } }),
    standR: f => sideBun({ wig: wig8[f] }), walkR: f => sideBun(WALK[f]), walkUpR: f => sideBun({ ...WALK[f], eb: (WALK[f].eb || 0) * .75 }), runR: f => sideBun(RUN[f]),
    turnR: f => sideBun({ h: [30, 27], face: { ears: [-.12, .06], face: { look: [1, 0], wig: wig8[f] } } }) };
  const dur = { sit: [420, 140, 140, 140, 700, 700, 700, 700], curl: [900, 900, 900, 900], happy: [150, 60, 80, 110, 80, 80, 130, 330], standR: [300, 140, 140, 140, 300, 300, 300, 300], walkR: HOP.walk.hop.map(q => q.d), walkUpR: HOP.walk.hop.map(q => q.d), runR: HOP.run.hop.map(q => q.d), turnR: Array(8).fill(300) };
  return { name: 'กระต่าย', draft: true, poses, dur, coats: COATS, coat: 'nousagi', gait: HOP, off: {} };
});
