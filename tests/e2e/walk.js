// e2e: เดินหน้า–หลังในฉาก และของในฉากแนวนอนเท่ากับแนวตั้ง (เจ้าของเลือกแบบ ก "ถอยกล้อง" 2026-12-25 · docs/split/ui.md)
// โค้ด: js/petwalk.js (เขตเดิน หาทาง) · js/pixelcat.js (paintWorld วาดทั้งกรอบ) · js/world-<ที่>.js (ของพื้นหน้า items) · hWide ใน js/place.js
const { assert, SEED, test, newPage, snap } = require('./harness');
const TALL = { width: 834, height: 1194 }, WIDE = { width: 1194, height: 834 }, G = ['garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine', 'onsen', 'market'], ALL = ['room', ...G, 'tokyo'];
async function open(b, base, viewport, { reduce = false, at = '2026-12-23T10:00:00' } = {}) {
  const p = await newPage(b, { viewport, reduce }); await p.clock.setFixedTime(new Date(at));
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, { ...SEED, tips: Object.fromEntries(ALL.map(k => [k, 1])), place: { at: 'room', got: G }, pet: { ...SEED.pet, energy: 60, bond: 64, tip: { carry: 1 } } });
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.waitForTimeout(200); return p;
}
// ไปที่ id แล้ววาดใหม่ · sp = ชนิดสัตว์ (0 แมว 1 กระต่าย 2 ชิบะ) ใส่ลงฉากโดยตรง เพราะผู้ใช้ยังเห็นเฉพาะแมว
const go = async (p, id, sp = 0) => { await p.evaluate(([id, sp]) => { M.trip = id === 'tokyo' ? { to: 'tokyo', d: dstr(new Date()), got: [], n: 1 } : null; if (id !== 'tokyo') M.place.at = id; saveM(); render(); if (sp) PixelCat.mount(document.getElementById('petcv'), { sp, place: id, stage: 2 }) }, [id, sp]); await p.waitForTimeout(120) };
const park = (p, x, fy) => p.evaluate(([x, fy]) => { const T = PixelCat._t; T.setPlaying(false); Object.assign(T.cat, { mode: 'sit', x, fy, dir: 1, ey: 0, dy: 0, t: 0, dur: 1e9, then: null, pend: null, pose: null, legs: [], leg: null, tr: null, tk: null, tol: 0, cool: 0, lv: 0, on: null }) }, [x, fy]).then(() => p.waitForTimeout(150));

for (const se of ['winter', 'summer', 'spring', 'autumn'])
  test(`ฉากแนวนอนมีของเท่าแนวตั้ง (${se}): ของบนพื้นและของด้านบนชุดเดียวกันครบทุกที่`, async (b, base) => {
    const read = async vp => { const p = await open(b, base, vp, { reduce: true }), out = {};
      await p.evaluate(se => PixelCat._t.setSeason(se), se);
      for (const id of ALL) { await go(p, id); await park(p, 57, 85); out[id] = await p.evaluate(() => { const c = document.querySelector('.scwide canvas,canvas.scext'), cv = document.getElementById('petcv').getBoundingClientRect(), q = c.getBoundingClientRect(), Z = cv.width / 160, n = Math.round((cv.left - q.left) / Z), top = Math.round((cv.top - q.top) / Z), g = c.getContext('2d');
        const cols = (x, y, w, h) => { const D = g.getImageData(x + n, y + top, w, h).data, k = {}; for (let i = 0; i < D.length; i += 4) { const v = D[i] << 16 | D[i + 1] << 8 | D[i + 2]; k[v] = (k[v] || 0) + 1 } return k };
        // ของแต่ละชิ้น: ทุกพิกเซลทึบของภาพของล้วนต้องเห็นบนผืนจริงสีเดียวกัน (flat = เขตห้ามเหยียบ เช่นบ่อน้ำ ไม่มีภาพในชั้นของ)
        const m = PixelCat._t.walk.mask(), seen = o => { const h = Math.min(o.b, 90 + c.height - top - 91) - o.t + 1, w = o.x1 - o.x0 + 1, A = m.getContext('2d').getImageData(o.x0, o.t + top, w, h).data, B = g.getImageData(o.x0 + n, o.t + top, w, h).data; let all = 0, ok = 0; for (let i = 0; i < A.length; i += 4) if (A[i + 3] === 255) { all++; if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) < 6) ok++ } return +(ok / all).toFixed(2) };
        return { top: cols(0, -top, 160, top), items: PixelCat._t.walk.items().map(o => ({ x: o.x0 + '-' + o.x1, seen: o.flat ? 1 : seen(o) })) } }) }
      assert.deepStrictEqual(p.errors, []); await p.context().close(); return out };
    const [T, W] = await Promise.all([read(TALL), read(WIDE)]);
    // สีเด่นของต้นฉบับ (≥ 3 จุด) ที่หาไม่เจอในอีกแนว
    const miss = (a, b) => { const L = Object.entries(a).filter(([, n]) => n >= 3).map(([v]) => v); return L.length ? L.filter(v => !b[v]).length / L.length : 0 }, bad = [];
    for (const id of ALL) { const t = T[id], w = W[id];
      if (t.items.map(o => o.x).join() !== w.items.map(o => o.x).join()) bad.push([id, 'ของบนพื้นคนละชุด', t.items.map(o => o.x), w.items.map(o => o.x)]);
      for (const [nm, L] of [['แนวตั้ง', t.items], ['แนวนอน', w.items]]) for (const o of L) if (o.seen < .85) bad.push([id, nm + ' ไม่ได้วาดของที่ x ' + o.x, o.seen]);
      if (miss(t.top, w.top) > .3) bad.push([id, 'ของด้านบนขาด', +miss(t.top, w.top).toFixed(2)]);
      if (!t.items.length) bad.push([id, 'หาของบนพื้นของแนวตั้งไม่เจอ']) }
    assert.deepStrictEqual(bad, []);
  });

for (const [nm, vp] of [['แนวตั้ง', TALL], ['แนวนอน', WIDE]]) for (const [sp, kind] of [[0, 'แมว'], [1, 'กระต่าย'], [2, 'ชิบะ']])
  test(`เดินหน้า–หลัง ${nm} ${kind}: เดินเองถึงพื้นด้านหน้าทุกที่ ไม่เหยียบของ ไม่ออกนอกจอ ไม่อยู่ใต้การ์ด ไม่กระโดดข้ามตำแหน่ง`, async (b, base) => {
    const p = await open(b, base, vp), bad = [];
    for (const id of ALL) { await go(p, id, sp);
      const r = await p.evaluate(() => { const T = PixelCat._t, c = T.cat, W = T.walk; T.setPlaying(true); T.setRand(7); const z = W.zone(), rows = []; let hit = 0, at = '', jump = 0, px = c.x, py = c.fy;
        for (let i = 0; i < 4200; i++) { T.step(['walk', 'run', 'play'].includes(c.mode) || c.tr ? 60 : 900); if (Math.abs(c.fy - py) > .8 * Math.abs(c.x - px) + 1 || Math.abs(c.x - px) > 14 && c.mode !== 'play') { jump++; at ||= ['กระโดด', px, py, c.x, c.fy, c.mode].join() } px = c.x; py = c.fy; rows.push(Math.round(c.fy)); if (c.mode !== 'play' && !W.free(Math.round(c.x), Math.round(c.fy), !!c.leg)) { hit++; at ||= [i, Math.round(c.x), Math.round(c.fy), c.mode, c.then, JSON.stringify(c.leg)].join() } }
        T.setRand(null); const cv = document.getElementById('petcv').getBoundingClientRect(), Z = cv.width / 160, low = cv.top + z.y1 * Z, card = document.querySelector('.hpet').getBoundingClientRect().top;
        return { hit, at, jump, front: Math.max(...rows), back: Math.min(...rows), edge: [Math.round(cv.left + (z.xl + 6) * Z), Math.round(cv.left + (z.xr + 42) * Z)], under: low > card } });
      if (r.hit || r.jump || r.front < 95 || r.back > 85 || r.under || r.edge[0] < 0 || r.edge[1] > vp.width) bad.push([id, r]) }
    assert.deepStrictEqual(bad, []); assert.deepStrictEqual(p.errors, []);
  });

test('เดินหน้า–หลัง: ตัวที่อยู่นอกฉากหลักวาดครบ ของที่ใกล้ตากว่าบังตัว ของที่ไกลกว่าถูกตัวบัง ทั้งสองแนวจอ', async (b, base) => {
  for (const vp of [TALL, WIDE]) { const p = await open(b, base, vp, { reduce: true }); await go(p, 'cafe');
    const px = (x, y) => p.evaluate(([x, y]) => { const c = document.querySelector('.scwide canvas,canvas.scext'), cv = document.getElementById('petcv').getBoundingClientRect(), q = c.getBoundingClientRect(), Z = cv.width / 160; return [...c.getContext('2d').getImageData(x + Math.round((cv.left - q.left) / Z), y + Math.round((cv.top - q.top) / Z), 1, 1).data].slice(0, 3).join() }, [x, y]);
    const o = await p.evaluate(() => PixelCat._t.walk.items()[0]); assert(o, 'คาเฟ่มีป้ายเมนูตั้งพื้น'); const cx = Math.round((o.x0 + o.x1) / 2), cy = Math.max(92, o.b - 8);
    await park(p, 100, 85); const sign = await px(cx, cy), floor = await px(82, 100);
    await park(p, cx - 24, o.b + 3); assert.notStrictEqual(await px(cx, cy), sign, vp.width + ' ยืนหน้าป้าย: ตัวบังป้าย');
    await park(p, cx - 24, o.b - 7); assert.strictEqual(await px(cx, cy), sign, vp.width + ' ยืนหลังป้าย: ป้ายบังตัว');
    await park(p, 58, 108); assert.notStrictEqual(await px(82, 100), floor, vp.width + ' ตัวบนพื้นด้านหน้าวาดนอกฉากหลัก'); await snap(p, 'front-' + vp.width);
    await park(p, 100, 85); assert.strictEqual(await px(82, 100), floor, vp.width + ' เดินออกแล้วไม่เหลือภาพค้าง'); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});

test('เดินหน้า–หลัง: แตะตัว หยิบย้าย และกล่องคำพูดตรงตำแหน่งเมื่ออยู่พื้นด้านหน้าและข้างฉาก', async (b, base) => {
  for (const [vp, x] of [[TALL, 58], [WIDE, 58], [WIDE, -34]]) { const p = await open(b, base, vp); await go(p, 'tokyo'); await p.evaluate(() => PixelCat._t.setStage(3)); await park(p, x, 108); const nm = vp.width + ' x ' + x + ' ';
    const at = (u, v) => p.evaluate(([u, v]) => { const r = document.getElementById('petcv').getBoundingClientRect(), Z = r.width / 160; return [r.left + u * Z, r.top + v * Z] }, [u, v]);
    const h = await p.evaluate(() => { PixelCat.say([['ニャ', 4000]]); return PixelCat._t.headAt() }); await p.waitForTimeout(700);
    const bub = await p.evaluate(() => document.querySelector('.scb').getBoundingClientRect().toJSON()), [hx, hy] = await at(h.x, h.y); assert(bub.bottom <= hy + 12 && bub.bottom > hy - 60 && hx > bub.left && hx < bub.right && bub.left >= 0 && bub.right <= vp.width, nm + 'กล่องคำพูดเหนือหัว ' + JSON.stringify([bub, hx, hy]));
    await p.evaluate(() => PixelCat._t.setPlaying(true)); const [bx, by] = await at(x + 24, 98); await p.mouse.move(bx, by); await p.mouse.down(); await p.waitForTimeout(700); assert(await p.evaluate(() => !!PixelCat._t.carry()), nm + 'กดค้างที่ตัวแล้วยกได้');
    const [tx, ty] = await at(96, 78); await p.mouse.move(tx, ty, { steps: 6 }); await p.waitForTimeout(80); await p.mouse.up(); await p.waitForFunction(() => !PixelCat._t.carry()); const e = await p.evaluate(() => [PixelCat._t.cat.x, PixelCat._t.cat.fy]);
    assert(Math.abs(e[0] - 72) <= 12 && e[1] >= 85 && e[1] < 108, nm + 'วางลงตรงที่ปล่อย ' + e); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});

test('เดินหน้า–หลัง: หมุนจอระหว่างเดิน ตัวอยู่ในเขตเดินทุกครั้ง · iPhone แนวตั้งเดินลงพื้นหน้าได้เท่าที่เห็น · จอเตี้ยที่เห็นแค่ฉากเดิมเดินแนวเดียว', async (b, base) => {
  const p = await open(b, base, WIDE); await go(p, 'garden');
  for (const [vp, x, y] of [[TALL, 150, 112], [WIDE, 20, 120], [{ width: 390, height: 797 }, -30, 112], [{ width: 844, height: 390 }, 60, 112], [WIDE, 40, 85]]) {
    await p.evaluate(([x, y]) => { PixelCat._t.setPlaying(true); PixelCat._t.walk.to(x, y) }, [x, y]); await p.waitForTimeout(500); await p.setViewportSize(vp); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const T = PixelCat._t, z = T.walk.zone(), c = T.cat; return { ok: T.walk.free(Math.round(c.x), Math.round(c.fy)), z, x: c.x, fy: c.fy } }); assert(r.ok, vp.width + ' ' + JSON.stringify(r)); if (vp.width === 390) assert(r.z.y1 >= 110 && r.z.xl >= -4 && r.z.xr <= 116, 'iPhone แนวตั้งเดินลงพื้นหน้าได้ ไม่เลยขอบจอ ' + JSON.stringify(r)); if (vp.width === 844) assert(r.fy === 85 && r.z.y0 === 85 && r.z.y1 === 85, 'iPhone แนวนอนเส้นเดียว ' + JSON.stringify(r)) }
  assert.deepStrictEqual(p.errors, []);
});

test('เดินหน้า–หลัง: กล่องพัสดุมาถึงหรือถูกเปิดตอนเปิดแอปอยู่ ที่ใต้กล่องเดินไม่ได้ทันทีและกลับมาเดินได้ทันที · น้องที่ยืนอยู่ตรงนั้นย้ายไปจุดว่างใกล้สุด', async (b, base) => {
  const p = await open(b, base, TALL); await go(p, 'room'); await p.evaluate(() => { PixelCat._t.setBox(false); PixelCat.parcel(false) });
  const shut = () => p.evaluate(() => { PixelCat.show(); const W = PixelCat._t.walk, z = W.zone(), L = []; for (let y = z.y0; y <= z.y1; y++) for (let x = z.xl; x <= z.xr; x++) if (!W.free(x, y)) L.push(x + ',' + y); return L }), parcel = v => p.evaluate(v => PixelCat.parcel(v), v);
  const none = await shut(); await parcel(true); const box = await shut(), under = box.filter(q => !none.includes(q)); assert(under.length > 100, 'กล่องต้องกันที่ใต้กล่อง ' + under.length);
  await parcel(false); assert.deepStrictEqual(await shut(), none, 'เปิดกล่องแล้วเดินตรงนั้นได้เหมือนเดิม');
  const [x, y] = under[Math.floor(under.length / 2)].split(',').map(Number); await park(p, x, y); await parcel(true); await shut(); const r = await p.evaluate(() => { const T = PixelCat._t, c = T.cat; return { x: c.x, y: c.fy, mode: c.mode, free: T.walk.free(Math.round(c.x), Math.round(c.fy)) } });
  assert(r.free && r.mode === 'sit' && Math.hypot(r.x - x, r.y - y) < 40, `น้องยืนที่ ${x},${y} แล้วกล่องมา ` + JSON.stringify(r)); assert.deepStrictEqual(p.errors, []);
});
test('เดินหน้า–หลัง: หมุนจอตอนน้องกำลังหันตัวหรือลุก (สั่งแล้วแต่ยังไม่ออกเดิน) น้องไม่เดินต่อไปที่หมายเดิมซึ่งอยู่นอกจอ', async (b, base) => {
  const p = await open(b, base, WIDE);
  for (const [mode, run, x, y, u, w] of [['turnOut', false, 130, 100, 165, 100], ['rise', false, 130, 100, 165, 100], ['rise', false, 100, 112, 160, 112], ['turnOut', true, 130, 100, 165, 100]]) { const nm = `${mode}${run ? ' (วิ่ง)' : ''} ${x},${y} → ${u},${w}`; await p.setViewportSize(WIDE); await go(p, 'konbini'); await park(p, x, y);
    assert.strictEqual(await p.evaluate(([mode, run, u, w]) => { const T = PixelCat._t, c = T.cat; T.setJit(false); T.setNow(+new Date('2026-12-23T10:00:00')); T.setRand(4); T.setPlaying(true); T.walk.to(u, w, run); for (let i = 0; i < 60 && c.mode !== mode; i++) T.step(16.7); T.setPlaying(false); return c.mode }, [mode, run, u, w]), mode, nm);
    await p.setViewportSize(TALL); await p.waitForFunction(() => PixelCat._t.walk.zone().xr < 130); await p.waitForTimeout(150);
    const r = await p.evaluate(() => { const T = PixelCat._t, c = T.cat, z = T.walk.zone(); T.setPlaying(true); let out = 0, i = 0; for (; i < 900 && c.mode !== 'sit'; i++) { T.step(16.7); const X = Math.round(c.x), Y = Math.round(c.fy); if (X < z.xl || X > z.xr || Y < z.y0 || Y > z.y1) out++ } T.setPlaying(false); return { out, mode: c.mode, x: c.x, fy: c.fy, free: T.walk.free(Math.round(c.x), Math.round(c.fy)), z } });
    assert(r.out === 0 && r.mode === 'sit' && r.free, `${nm}: เดินออกนอกเขต ${JSON.stringify(r)}`) }
  assert.deepStrictEqual(p.errors, []);
});

for (const [nm, vp] of [['แนวตั้ง', TALL], ['แนวนอน', WIDE]])
  test(`เดินหน้า–หลัง ${nm}: ไม่มีมุมอับ จากทุกจุดที่พักหรือวางน้องได้ เดินกลับเส้นเดิมได้ ทุกที่ทุกฤดู`, async (b, base) => {
    const p = await open(b, base, vp, { reduce: true }), bad = [];
    for (const se of ['winter', 'summer', 'spring', 'autumn']) { await p.evaluate(se => PixelCat._t.setSeason(se), se);
      for (const id of ALL) { await go(p, id); const r = await p.evaluate(() => { const W = PixelCat._t.walk, z = W.zone(), L = []; let n = 0; for (let y = z.y0; y <= z.y1; y += 8) for (let x = z.xl; x <= z.xr; x += 16) if (W.free(x, y)) { n++; if (y !== 85 && !W.path(x, y, 40, 85) && !W.path(x, y, 90, 85)) L.push(x + ',' + y) } return { n, L } }); assert(r.n > 20, id + ' มีที่เดิน ' + r.n); if (r.L.length) bad.push([id, se, r.L.join(' ')]) } }
    assert.deepStrictEqual(bad, []); assert.deepStrictEqual(p.errors, []);
  });

// ---------- เดิน 8 ทิศ (เจ้าของ 2026-12-28 "เราเพิ่มมุมเดินของสัตว์เลี้ยงเป็น 8 ทิศทางเลยดีกว่า" · แมวก่อน แล้วชิบะ กระต่าย) ----------
const W8 = ['walkR', 'walkSR', 'walkS', 'walkSL', 'walkL', 'walkNL', 'walkN', 'walkNR'], D8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
// ตัวช่วยในหน้า: put = วางแมวนั่งนิ่งที่จุดหนึ่ง · face = ทิศที่ภาพนี้หันอยู่ (0–7 · ภาพหันตัวครึ่งแรกนับเป็นหน้าตรง ครึ่งหลังเฉียงหน้า · null = ท่าอื่น) · room = จุดที่เดินตรงได้ครบแปดทิศ ทิศละ n ช่อง
const KIT = D8 => { const T = PixelCat._t, c = T.cat, W = 'walkR walkSR walkS walkSL walkL walkNL walkN walkNR'.split(' '); PixelCat.unmount(); window.requestAnimationFrame = () => 0;
  window.K8 = { W, put: (x, fy, o = {}) => Object.assign(c, { x, fy, mode: 'sit', t: 0, dur: 1e9, then: null, pend: null, pose: null, tk: null, tr: null, tv: null, legs: [], leg: null, dir: 1, on: null, ey: 0, str: 0, cool: 0, tol: 0, stay: 0, ...o }),
    face: (k, f) => { const t = /^(turn|settle)([RL])$/.exec(k); if (t) return (t[1] === 'turn' ? f : 3 - f) > 1 ? t[2] === 'R' ? 1 : 3 : 2; const m = /^(walkUp|walk|stand|stretch|hind|sniff)(S|N|SR|SL|NR|NL|R|L)$/.exec(k); return m ? W.indexOf('walk' + m[2]) : null },
    room: n => { const z = T.walk.zone(); for (let y = z.y0 + n; y <= z.y1 - n; y++) for (let x = z.xl + n; x <= z.xr - n; x++) if (D8.every(([u, v]) => { const L = T.walk.path8(x, y, x + u * n, y + v * n); return L && L.length === 1 })) return { X: x, Y: y } } } };
test('เดิน 8 ทิศ: ทุกทิศใช้ท่าของทิศนั้น ทุกก้าวขยับ 1 ช่องในทุกแกนที่ไปพร้อมกัน ห่างกันเท่าท่าเดินเดิม (83–84 ms) และเปลี่ยนภาพพร้อมก้าว', async (b, base) => {
  const p = await open(b, base, TALL); await go(p, 'tokyo'); await p.evaluate(KIT, D8);
  const r = await p.evaluate(D => { const T = PixelCat._t, c = T.cat, K = window.K8, { X, Y } = K.room(12); T.setJit(false); T.setNow(+new Date('2026-12-23T10:00:00'));
    return D.map(([u, v]) => { K.put(X, Y); T.setRand(5); T.walk.to(X + u * 12, Y + v * 12); const L = [], kinds = new Set(); let t = 0;
      for (let i = 0; i < 700; i++) { T.step(1000 / 60); t += 1000 / 60; if (c.mode === 'sit' && L.length) break; if (c.mode !== 'walk') continue; const [k, f] = T.catPose(), s = [Math.round(c.x), Math.round(c.fy), f]; kinds.add(k); if (!L.length || L[L.length - 1].slice(1, 3).join() !== s.slice(0, 2).join()) L.push([t, ...s]) }
      const g = L.slice(1).map((q, i) => [q[0] - L[i][0], q[1] - L[i][1], q[2] - L[i][2], (q[3] - L[i][3] + 16) % 16]); return { end: [Math.round(c.x) - X, Math.round(c.fy) - Y], kinds: [...kinds], step: [...new Set(g.map(q => q[1] + ',' + q[2]))], frame: [...new Set(g.map(q => q[3]))], ms: g.slice(1).map(q => Math.round(q[0])) } }) }, D8);
  D8.forEach(([u, v], i) => { const q = r[i], nm = W8[i] + ' ' + JSON.stringify(q); assert.deepStrictEqual(q.end, [u * 12, v * 12], 'ไม่ถึงที่หมาย ' + nm); assert.deepStrictEqual(q.kinds, [W8[i]], 'ใช้ท่าผิดทิศ ' + nm); assert.deepStrictEqual(q.step, [`${u},${v}`], 'สองแกนไม่ขยับพร้อมกัน ' + nm); assert.deepStrictEqual(q.frame, [1], 'ภาพไม่เปลี่ยนพร้อมก้าว ' + nm); assert(q.ms.length >= 9 && q.ms.every(m => m >= 66 && m <= 101) && Math.abs(q.ms.reduce((a, c) => a + c, 0) / q.ms.length - 83.5) < 3, 'จังหวะก้าวไม่เท่ากัน ' + nm) });
  assert.deepStrictEqual(p.errors, []);
});
test('เดิน 8 ทิศ: ขายาวใกล้เคียงกันทุกภาพ (เจ้าของ "ตรงขาตอนเดิน ยังดูแปลกๆ"): เท้าขึ้นลงบนจอไม่เกิน 2 ช่อง ทรงเท้าไม่แหลม · หัวนิ่งตลอดรอบก้าว', async (b, base) => {
  const p = await open(b, base, TALL, { reduce: true });
  const r = await p.evaluate(() => { const T = PixelCat._t, out = {}, clear = c => !c || /rgba|^#[0-9a-f]{8}$/i.test(c); for (const d of ['S', 'N', 'SR', 'NR', 'SL', 'NL']) for (const coat of ['cream', 'black']) { const k = 'walk' + d, F = [...Array(8)].map((_, f) => T.frame(k, f, 'light', coat, 'none')), low = (g, a = 0, z = 48) => Math.max(...g.map((r, y) => r.slice(a, z).some(c => !clear(c)) ? y : 0));
      // half = แถวล่างสุดของเท้าครึ่งซ้ายกับครึ่งขวาของตัว สูงสุดถึงต่ำสุดใน 8 ภาพ (ต้นแบบรอบแรก 41–45 ขาจึงยืดหด) · toe = พิกเซลติดกันยาวสุดของแถวล่างสุด · head = จำนวนแบบของภาพหัวใน 8 ภาพ (ตัดช่องที่หางผ่านออก: มุมเฉียงอยู่ข้างหัว เดินขึ้นอยู่กลางหัว)
      const toe = g => { let m = 0, n = 0; for (const c of g[low(g)]) { n = clear(c) ? 0 : n + 1; m = Math.max(m, n) } return m }, see = d === 'S' ? [[10, 38]] : d === 'N' ? [[10, 19], [29, 38]] : d[1] === 'L' ? [[2, 30]] : [[18, 46]], head = g => g.slice(0, 28).map(r => see.map(q => r.slice(...q).map(c => clear(c) ? 0 : c).join()).join()).join('|');
      out[k + ' ' + coat] = { half: [[4, 24], [24, 44]].map(([a, z]) => { const L = F.map(g => low(g, a, z)); return [Math.min(...L), Math.max(...L)] }), toe: Math.min(...F.map(toe)), head: new Set(F.map(head)).size } } return out });
  assert.strictEqual(Object.keys(r).length, 12);
  for (const [k, q] of Object.entries(r)) { assert(q.half.every(([a, z]) => z - a <= 2 && z <= 45), `${k} เท้าขึ้นลงมากไป ขาจึงยืดหด ` + JSON.stringify(q)); assert(q.toe >= 4, `${k} ปลายเท้าแหลม ` + JSON.stringify(q)); assert(q.head === 1, `${k} หัวขยับระหว่างเดิน ` + JSON.stringify(q)) } assert.deepStrictEqual(p.errors, []);
});
test('เดิน 8 ทิศ: เดินขึ้นและเดินลงหางตรงกับตัว (เจ้าของ 2026-12-30 "หางมันเบี้ยวออกมา ทำให้หางมันตรงกับตัว"): เดินขึ้นหางตั้งกลางหลัง แกว่งสองข้างเท่ากัน · เดินลงไม่มีหางยื่นข้างตัว · ภาพสมมาตรทั้งคู่', async (b, base) => {
  const p = await open(b, base, TALL, { reduce: true });
  const r = await p.evaluate(() => { const T = PixelCat._t, solid = c => !!c && c[0] === '#' && c.length === 7, out = {}; for (const k of ['walkN', 'standN', 'walkS', 'standS']) { const F = T.DUR[k].map((_, f) => f), L = F.map(f => { const g = T.frame(k, f, 'light', 'white', 'none'), t = T.POSES[k](f).parts.find(q => q.name === 'tail'), X = []; if (t) for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (t.sdf(x + .5, y + .5) < 0) X.push([x + .5, y + .5]);
        // edge = ขอบซ้ายและขวาของตัวเทียบกับกลางภาพ (24) · mid = กลางหาง · top = ปลายหาง
        const xs = g.flatMap(r => r.map((c, x) => solid(c) ? x : null).filter(x => x != null)), low = Math.min(...X.map(q => q[1])), tip = X.filter(q => q[1] < low + 2); return { edge: 24 - Math.min(...xs) - (Math.max(...xs) + 1 - 24), n: X.length, mid: X.length ? X.reduce((s, q) => s + q[0], 0) / X.length - 24 : 0, tip: tip.length ? tip.reduce((s, q) => s + q[0], 0) / tip.length - 24 : 0, top: X.length ? low : null } });
      out[k] = { edge: Math.max(...L.map(q => Math.abs(q.edge))), n: Math.min(...L.map(q => q.n)), mid: Math.max(...L.map(q => Math.abs(q.mid))), tip: [Math.min(...L.map(q => q.tip)), Math.max(...L.map(q => q.tip))].map(v => +v.toFixed(1)), top: Math.min(...L.map(q => q.top ?? 99)) } } return out });
  for (const k of ['walkN', 'standN']) { const q = r[k], at = k + ' ' + JSON.stringify(q); assert(q.n > 60, 'ไม่เห็นหาง ' + at); assert(q.mid <= 1.5, 'หางไม่อยู่กลางตัว ' + at); assert(Math.abs(q.tip[0] + q.tip[1]) <= 1 && q.tip[1] >= 1 && q.tip[1] <= 4, 'ปลายหางแกว่งสองข้างไม่เท่ากัน ' + at); assert(q.top >= 15, 'หางยาวเกินหัว ' + at); assert(q.edge <= 1, 'ตัวไม่สมมาตร ' + at) }
  for (const k of ['walkS', 'standS']) assert(r[k].n === 0 && r[k].edge <= 1, 'เดินลงมีหางยื่นข้างตัว ' + k + ' ' + JSON.stringify(r[k])); assert.deepStrictEqual(p.errors, []);
});
// จุดที่เคยได้ช่วงยาว 0 (ปลายทางตรงช่องตารางหาทางพอดี ต้นแบบหมุนไม่จบจนแอปค้าง): [ที่, จาก x, y, ถึง x, y] ตามความกว้างจอ
const GRID0 = { 1194: [['room', 110, 110, 138, 78], ['garden', 110, 110, 138, 78], ['cafe', 126, 95, 122, 79], ['station', 138, 103, 106, 83], ['konbini', 134, 101, 118, 81], ['classroom', 85, 115, 149, 83], ['onsen', 133, 115, 141, 79]], 390: [['room', 35, 81, 31, 125], ['garden', 103, 133, 55, 109], ['station', 106, 138, 54, 94], ['shrine', 56, 86, 20, 134]] }, SIDE = ['cafe', 44, 86, 111, 123]; // SIDE = เดินถึงแต่วิ่ง (ซ้ายขวา) ไม่ถึง ที่จอ TALL
test('เดิน 8 ทิศ: หาทางถึงทุกจุดที่ยืนได้ ไม่มีช่วงที่ไม่ได้ขยับ ไม่วกวน ไม่หักกลับเกิน 90 องศา ไม่เหยียบของ · จุดพักที่สุ่มได้ไปถึงจริงทั้งเดินและวิ่ง', async (b, base) => {
  const run = async vp => { const p = await open(b, base, vp, { reduce: true }), bad = [], known = GRID0[vp.width] || []; let pairs = 0, round = 0, zig = 0, hard = 0;
    for (const id of ALL) { await go(p, id); const r = await p.evaluate(([D, known, side]) => { const T = PixelCat._t, W = T.walk, c = T.cat, z = W.zone(), bad = [], ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); let n = 0, m = 0, zig = 0, hard = 0; T.setRand(11);
        { const f = { x: z.xl + 4, y: z.y1 - 2 }, e = { x: z.xr - 4, y: 92 }; let p = f; for (const q of W.path8(f.x, f.y, e.x, e.y) || []) { const N = Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)); for (let s = 1; s <= N; s++) if (!W.free(Math.round(p.x + (q.x - p.x) * s / N), Math.round(p.y + (q.y - p.y) * s / N), true)) { bad.push('ใช้ทางเดิมของที่ก่อนหน้า ' + JSON.stringify([f, e])); break } p = q } } // คู่เดียวกับที่ถามเป็นครั้งสุดท้ายในที่ก่อนหน้า
        const dirOf = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, ax = Math.abs(dx), ay = Math.abs(dy), u = ax < 5 && ay > ax ? 0 : Math.sign(dx), v = ay < 5 && ax > ay ? 0 : Math.sign(dy); return D.findIndex(q => q[0] === u && q[1] === v) };
        for (let i = -known.length; i < 260; i++) { const q = known[i + known.length], a = q ? { x: q[0], y: q[1] } : { x: ri(z.xl, z.xr), y: ri(z.y0, z.y1) }, g = q ? { x: q[2], y: q[3] } : i % 2 ? { x: a.x + 4 * ri(-12, 12), y: a.y + 4 * ri(-9, 9) } : { x: ri(z.xl, z.xr), y: ri(z.y0, z.y1) };
          if (!W.free(a.x, a.y) || !W.free(g.x, g.y) || a.x === g.x && a.y === g.y) continue; const L = W.path8(a.x, a.y, g.x, g.y), at = JSON.stringify([a, g, L]); if (!L) { if (W.path(a.x, a.y, g.x, g.y)) bad.push('ไปไม่ถึงทั้งที่มีทาง ' + at); continue }
          n++; if (q) hard++; if (L.length > 2) m++; const e = L[L.length - 1]; if (e.x !== g.x || e.y !== g.y) bad.push('ปลายทางผิด ' + at); let p = a, d = -1, all = 0;
          for (const q of L) { const k = dirOf(p, q), N = Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)); if (!N || k < 0) bad.push('ช่วงที่ไม่ได้ขยับ ' + at); const t = d < 0 ? 0 : Math.min((k - d + 8) % 8, (d - k + 8) % 8); all += t; if (t > 2) bad.push('หักกลับ ' + at); for (let s = 1; s <= N; s++) if (!W.free(Math.round(p.x + (q.x - p.x) * s / N), Math.round(p.y + (q.y - p.y) * s / N), true)) { bad.push('เหยียบของ ' + at); break } p = q; d = k } if (all > 4) zig++ }
        for (const run of [false, true]) for (let i = 0; i < 25; i++) { const s = W.pick(z.xl, z.xr, z.y0, z.y1, 0); if (!s) continue; Object.assign(c, { x: s.x, fy: s.y, leg: null, legs: [] }); const q = W.pick(z.xl, z.xr, z.y0, z.y1, 30, run); if (q && !(run ? W.path : W.path8)(c.x, c.fy, q.x, q.y)) bad.push((run ? 'วิ่ง' : 'เดิน') + 'ไปจุดพักที่สุ่มไม่ได้ ' + JSON.stringify([s, q])) } if (side) { const [x, y, u, v] = side, at = run => { Object.assign(c, { x, fy: y, leg: null, legs: [] }); return !!W.pick(u, u, v, v, 0, run) }; if (!W.path8(x, y, u, v) || W.path(x, y, u, v)) bad.push('เขตเดินเปลี่ยนไปแล้ว หาคู่จุดใหม่ใส่ SIDE ที่เดินถึง (path8) แต่วิ่งไม่ถึง (path)'); else if (!at(false) || at(true)) bad.push('จุดที่วิ่งไปไม่ถึง: เดินต้องสุ่มได้ วิ่งต้องสุ่มไม่ได้ ' + [at(false), at(true)]) }
        W.path8(z.xl + 4, z.y1 - 2, z.xr - 4, 92); T.setRand(null); return { n, m, zig, hard, bad: bad.slice(0, 4) } }, [D8, known.filter(q => q[0] === id).map(q => q.slice(1)), vp === TALL && id === SIDE[0] ? SIDE.slice(1) : null]); pairs += r.n; round += r.m; zig += r.zig; hard += r.hard; bad.push(...r.bad.map(q => id + ' ' + q)) }
    assert.deepStrictEqual(p.errors, []); await p.context().close(); return { pairs, round, zig, hard, want: known.length, bad } };
  const L = await Promise.all([run(TALL), run(WIDE), run({ width: 390, height: 844 })]); for (const q of L) { assert.deepStrictEqual(q.bad, []); assert(q.pairs > 700 && q.round > 40, 'ลองน้อยไป ' + JSON.stringify(q)); assert.strictEqual(q.hard, q.want, 'เขตเดินเปลี่ยนไปแล้ว จุดใน GRID0 บางคู่ยืนไม่ได้ หาคู่ใหม่'); assert(q.zig <= q.pairs / 100, 'ทางวกวน หันรวมเกิน 180 องศา ' + JSON.stringify(q)) }
});
test('เดิน 8 ทิศ: ใช้ชีวิตเองทุกที่ ทุกภาพที่ต่อกันหันไม่เกิน 45 องศา ขยับไม่เกิน 1 ช่องต่อแกนพร้อมกับที่ภาพเปลี่ยน ภาพก้าวเรียงต่อกัน ไม่ค้าง ไม่ออกนอกเขต และได้ใช้ครบทุกทิศ', async (b, base) => {
  const run = async vp => { const p = await open(b, base, vp), out = { bad: [], dirs: {}, walks: 0 };
    for (const id of ALL) { await go(p, id); await p.evaluate(KIT, D8); const r = await p.evaluate(() => { const T = PixelCat._t, K = window.K8, c = T.cat, z = T.walk.zone(), bad = [], dirs = {}; let ms = +new Date('2026-12-23T17:30:00'), pm = '', pk = '', pf = null, pn = 0, px = 0, py = 0, still = 0, walks = 0; T.setNow(ms); T.setJit(false); T.setPart('tw'); T.setTrait(9); T.setRand(9); K.put(57, 85, { dur: 500 });
        for (let i = 0; i < 26000 && bad.length < 4; i++) { ms += 16.7; if (i % 6 === 0) T.setNow(ms); T.step(16.7); const [k, f] = T.catPose(), d = K.face(k, f), X = Math.round(c.x), Y = Math.round(c.fy), at = `${pk} → ${k} (${pm} → ${c.mode}) ที่ ${X},${Y}`;
          if (d != null && pf != null) { const t = Math.min((d - pf + 8) % 8, (pf - d + 8) % 8); if (t > 1) bad.push(`หัน ${t * 45} องศาในภาพเดียว ${at}`) }
          if (c.mode === 'walk' && pm === 'walk') { if ((f - pn + 16) % 16 > 1) bad.push(`ภาพก้าวข้าม ${pn} → ${f} ${at}`); if (f === pn && (X !== px || Y !== py)) bad.push(`ตัวเลื่อนโดยภาพไม่เปลี่ยน ${px},${py} ${at}`); if (Math.abs(X - px) > 1 || Math.abs(Y - py) > 1) bad.push(`ก้าวกระโดด ${px},${py} ${at}`); still = X === px && Y === py ? still + 1 : 0; if (still > 40) bad.push('ค้าง ' + at) } else still = 0;
          if (X < z.xl || X > z.xr || Y < z.y0 || Y > z.y1) bad.push('ออกนอกเขต ' + at); if (c.mode === 'walk') { if (pm !== 'walk') walks++; dirs[k] = (dirs[k] || 0) + 1 } pm = c.mode; pk = k; pf = d; pn = f; px = X; py = Y }
        T.setRand(null); T.setPart(null); return { bad, dirs, walks } }); out.bad.push(...r.bad.map(q => id + ' ' + q)); out.walks += r.walks; for (const k in r.dirs) out.dirs[k] = (out.dirs[k] || 0) + r.dirs[k] }
    assert.deepStrictEqual(p.errors, []); await p.context().close(); return out };
  const L = await Promise.all([run(TALL), run(WIDE)]), all = {}; for (const q of L) { assert.deepStrictEqual(q.bad, []); for (const k in q.dirs) all[k] = (all[k] || 0) + q.dirs[k] }
  assert(L[0].walks + L[1].walks > 60, 'เดินน้อยไป ' + JSON.stringify(L.map(q => q.walks))); for (const k of W8) assert(all[k] > 100, `แทบไม่ได้ใช้ท่า ${k} ` + JSON.stringify(all));
});
// ลำดับคำสั่ง [ทิศ, รอกี่ภาพก่อนสั่งต่อ] · 0 = สั่งซ้อนก่อนจอวาดภาพถัดไป · slow = ภาพแรกหลังสั่งช้า 100 ms (เครื่องค้างชั่วครู่ · เพดานของ loop · ภาพนั้นข้ามได้ ภาพต่อจากนั้นต้องต่อเนื่อง) · str = คำสั่งแรกยืดตัวก่อน (กลับเข้าแอปแล้วน้องมาทัก)
test('เดิน 8 ทิศ: สั่งไปที่ใหม่ได้ทุกจังหวะ (ลุก ยืน เดิน เลี้ยว หยุด นั่งลง ยืดตัว ดม หมอบ นอน เลียขน) ครบทุกคู่ทิศ รวมถึงที่ที่ยืนอยู่แล้ว แม้สั่งซ้อนก่อนจอวาดภาพถัดไปหรือเครื่องช้าจนภาพหาย: ไม่มี error ไปถึงที่หมาย ทุกภาพหันไม่เกิน 45 องศา หัวเลื่อนไม่เกิน 4 ช่อง', async (b, base) => {
  const p = await open(b, base, TALL); await go(p, 'tokyo'); await p.evaluate(KIT, D8);
  const r = await p.evaluate(D => { const T = PixelCat._t, K = window.K8, c = T.cat, W = T.walk, X = T.speciesOf(0), { X: CX, Y: CY } = K.room(14), bad = {}, at = {}; let n = 0, last = null; T.setJit(false); T.setNow(+new Date('2026-12-23T10:00:00')); T.setRand(2);
    const mid = (k, f) => at[k + f] ||= (() => { const q = X.poses[k](f).parts.find(q => /^head/.test(q.name)), L = [99, -1, 99, -1]; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < -2) { L[0] = Math.min(L[0], x); L[1] = Math.max(L[1], x); L[2] = Math.min(L[2], y); L[3] = Math.max(L[3], y) } return [(L[0] + L[1] + 1) / 2, (L[2] + L[3] + 1) / 2] })();
    const look = (dt, tag) => { T.step(dt); const [k, f] = T.catPose(), h = mid(k, f), now = { k, f, a: K.face(k, f), x: Math.round(c.x) + h[0], y: Math.round(c.fy) + h[1] }; if (last) { const t = now.a == null || last.a == null ? 0 : Math.min((now.a - last.a + 8) % 8, (last.a - now.a + 8) % 8), d = Math.max(Math.abs(now.x - last.x), Math.abs(now.y - last.y)); if (dt < 50 && (t > 1 || d > 4)) bad[`${last.k} ${last.f} → ${k} ${f} หัน ${t * 45} หัว ${d}`] ||= tag } last = now };
    const orders = (L, o = {}) => { const tag = JSON.stringify([L, o]); try { K.put(CX, CY, { dir: o.sd || 1 }); last = null; if (o.base != null) { T.goTo(CX + D[o.base][0] * 14, 'sit', false, CY + D[o.base][1] * 14); for (let j = 0; j < 30; j++) look(20, tag) } let x, y;
        L.forEach(([d, wait], u) => { x = Math.round(c.x) + D[d][0] * 9; y = Math.round(c.fy) + D[d][1] * 9; if (!W.free(x, y)) { x = null; return } n++; c.str = o.str && !u ? 1 : 0; T.goTo(x, 'sit', false, y); for (let j = 0; j < (wait ?? 160) && !(wait == null && c.mode === 'sit'); j++) look(o.slow && !j ? 100 : 20, tag) });
        if (x != null && (c.mode !== 'sit' || Math.round(c.x) !== x || Math.round(c.fy) !== y)) bad['ไปไม่ถึง ' + c.mode] ||= tag } catch (e) { bad['error ' + e.message] ||= tag } };
    for (let a = 0; a < 8; a++) for (let z = 0; z < 8; z++) { for (let i = 1; i < 62; i += 4) orders([[a, i + (a + z) % 4], [z]], { sd: (a + z + i) % 2 ? 1 : -1 });
      for (const base of [0, 4]) { for (let i = 1; i < 16; i += 3) for (const str of [0, 1]) orders([[a, i + (a + z) % 3], [z]], { base, str, slow: 1 }); for (let i = 4; i < 150; i += 8) orders([[a, i + (a + z) % 8], [z]], { base, str: 1 }); for (const w of [2, 6]) for (let i = 1; i < 13; i += 3) orders([[a, 0], [z, i + (a + z) % 3], [w]], { base }) } }
    for (const [base, back] of [[0, [3, 4, 5]], [4, [7, 0, 1]]]) for (const o of back) for (const w of [2, 6]) for (let i = 1; i < 20; i += 2) orders([[o, 0], [o, 0], [o, i], [w]], { base }); // แตะซ้ำสามครั้งก่อนจอวาดภาพถัดไป
    // ที่ที่ยืนอยู่แล้ว: หมุนกลับมานั่ง · ท่าอื่น: ท่าเชื่อมเล่นจบก่อนค่อยหันไป ภาพแรกช้า (slow) ก็ไม่ข้ามภาพหันตัว
    const follow = (tag, slow, x, y) => { for (let j = 0; j < 400 && !(j && c.mode === 'sit' && !c.tr); j++) look(slow && !j ? 100 : 20, tag); if (c.mode !== 'sit' || Math.round(c.x) !== x || Math.round(c.fy) !== y) bad['ไปไม่ถึง ' + c.mode] ||= tag };
    for (let a = 0; a < 8; a++) for (let i = 1; i < 60; i += 2) { const tag = `ที่เดิม ${a} ${i}`; K.put(CX, CY); last = null; T.goTo(CX + D[a][0] * 9, 'sit', false, CY + D[a][1] * 9); for (let j = 0; j < i; j++) look(20, tag); const x = Math.round(c.x), y = Math.round(c.fy); T.goTo(x, 'sit', false, y); n++; follow(tag, i % 4 === 1, x, y) }
    for (let a = 0; a < 8; a++) for (let z = 0; z < 8; z++) for (let i = 1; i < 20; i += 3) { const tag = `ที่เดิมตอนเลี้ยว ${a} ${z} ${i}`; K.put(CX, CY, { dir: (a + z) % 2 ? 1 : -1 }); last = null; T.goTo(CX + D[a][0] * 9, 'sit', false, CY + D[a][1] * 9); for (let j = 0; j < 24 + (a + z + i) % 14; j++) look(20, tag); T.goTo(CX + D[z][0] * 9, 'sit', false, CY + D[z][1] * 9); for (let j = 0; j < i; j++) look(20, tag); const x = Math.round(c.x), y = Math.round(c.fy); T.goTo(x, 'sit', false, y); n++; follow(tag, false, x, y) }
    for (const m of ['sniff', 'crouch', 'curl', 'nap', 'groom', 'bask', 'knead', 'yawn', 'pet', 'sblink']) for (const dir of [1, -1]) for (let a = 0; a < 8; a++) for (const slow of [0, 1]) { const tag = [m, dir, a, slow].join(' '); K.put(CX, CY, { dir, sd: dir }); T.setMode(m, 1e9); last = null; for (let j = 0; j < 110; j++) look(20, tag); const x = CX + D[a][0] * 9, y = CY + D[a][1] * 9; T.goTo(x, 'sit', false, y); n++; follow(tag, slow, x, y) }
    T.setRand(null); return { bad, n } }, D8);
  assert(r.n > 5000, 'ต้องสั่งซ้อนจริง ' + r.n); assert.deepStrictEqual(r.bad, {}, 'สั่งซ้อน: ภาพกระโดด ค้าง หรือ error'); assert.deepStrictEqual(p.errors, []);
});
test('เดิน 8 ทิศ: เปลี่ยนที่หมายกลางทาง เลี้ยวต่อจากท่าเดินได้เลย · ยืดตัวเสร็จหมุนไปทิศที่จะเดิน · เดินมาทักหางตั้งตอนเดินข้างแบบเดิม · ถึงของแล้วหันข้างดม ซุ่ม ถูแก้ม หรือเล่นลูกบอลกับดารุมะเลย ไม่ว่าเดินมาทางไหน · สั่งตอนดมหรือหมอบอยู่ ลุกแล้วหมุนจากข้างนั้นไปเลย ไม่หันหน้ามาก่อน', async (b, base) => {
  const p = await open(b, base, TALL); await go(p, 'tokyo'); await p.evaluate(KIT, D8);
  const r = await p.evaluate(D => { const T = PixelCat._t, K = window.K8, c = T.cat, { X, Y } = K.room(14), out = { re: [], up: [], str: [], near: [], side: [], n: 0 };
    // เดินจนจบ (หรือ till เป็นจริง) คืนชื่อท่าที่เห็นตามลำดับ · turn = หันในภาพเดียวเกิน 45 องศา
    const run = (till = () => false, on = () => {}) => { const L = []; let pf = null, pn = null, i = 0; for (; i < 1500; i++) { T.step(1000 / 60); const [k, f] = T.catPose(), d = K.face(k, f), w = c.mode === 'walk'; if (d != null && pf != null && Math.min((d - pf + 8) % 8, (pf - d + 8) % 8) > 1) L.push('หันเกิน'); if (w && pn != null && (f - pn + 16) % 16 > 1) L.push('ภาพก้าวข้าม'); pf = d; pn = w ? f : null; if (L[L.length - 1] !== k) L.push(k); on(k); if (till() || c.mode === 'sit') break } return L };
    T.setJit(false); T.setNow(+new Date('2026-12-23T10:00:00')); T.setRand(3);
    for (let a = 0; a < 8; a++) for (let z = 0; z < 8; z++) { K.put(X, Y); T.goTo(X + D[a][0] * 12, 'sit', false, Y + D[a][1] * 12); run(() => c.mode === 'walk' && c.u > 5); const x = Math.round(c.x), y = Math.round(c.fy); T.goTo(X + D[z][0] * 9, 'sit', false, Y + D[z][1] * 9); const L = run(() => c.mode !== 'walk'), end = L.pop(), ok = L.length && L.every(k => /^walk/.test(k)) && /^stand/.test(end) && Math.abs(c.x - X - D[z][0] * 9) < 1 && Math.abs(c.fy - Y - D[z][1] * 9) < 1; out.n++; if (!ok) out.re.push([a, z, x - X, y - Y, L.join(' '), end]) }
    for (let a = 0; a < 8; a++) { K.put(X, Y); const seen = new Set(); T.goTo(X + D[a][0] * 12, 'come', false, Y + D[a][1] * 12); run(() => c.mode === 'halt', k => { if (c.mode === 'walk') seen.add(k) }); out.up.push([...seen].join()) }
    for (let a = 0; a < 8; a++) { K.put(X, Y, { str: 1 }); T.goTo(X + D[a][0] * 12, 'sit', false, Y + D[a][1] * 12); out.str.push(run(() => c.mode === 'halt').filter(k => /^(stretch|hind|walk|stand|หัน)/.test(k)).join(' ')) }
    for (const [then, end, see] of [['sniff', 'sniff', 'sniff'], ['stalk', 'crouch', 'crouch'], ['do', 'crouch', 'crouch'], ['ball', 'play', 'crouch'], ['daruma', 'play', 'crouch']]) for (const sd of [1, -1]) for (let a = 0; a < 8; a++) { K.put(X, Y); c.sd = sd; c.tb = { d: sd, XL: X }; c.doing = [sd, () => Object.assign(c, { mode: 'crouch', t: 0, dur: 1e9 })]; T.goTo(X + D[a][0] * 12, then, false, Y + D[a][1] * 12); const L = run(() => c.mode === end && c.t > 400), want = 'stand' + ((then === 'daruma' ? 1 : then === 'stalk' ? c.dir : sd) > 0 ? 'R' : 'L'); out.near.push([then, a, sd, L.filter(k => /^stand/.test(k)).pop() === want && L[L.length - 1].startsWith(see) && !L.includes('หันเกิน') && !L.includes('ut'), L.join(' ')]) }
    for (const mode of ['sniff', 'crouch']) for (const dir of [1, -1]) for (let a = 0; a < 8; a++) for (const slow of [0, 100]) { K.put(X, Y, { mode, dir, sd: dir }); run(() => c.t > 900); const from = T.catPose()[0]; T.goTo(X + D[a][0] * 12, 'sit', false, Y + D[a][1] * 12); if (slow) { T.step(slow); T.catPose() } const L = run(() => c.mode === 'halt'); out.side.push([mode, dir, a + (slow ? ' ภาพแรกช้า' : ''), from === mode + (dir > 0 ? 'R' : 'L') && L.filter(k => /^walk/.test(k)).pop() === K.W[a] && !L.some(k => /^(turn|settle|sit|wrap|ut|หัน)/.test(k)), L.join(' ')]) } T.setRand(null); return out }, D8);
  assert.strictEqual(r.n, 64); assert.deepStrictEqual(r.re, [], 'เปลี่ยนที่หมายกลางทางแล้วหยุดหรือหันหน้ามาก่อน');
  assert.deepStrictEqual(r.up, W8.map(k => /walk[RL]$/.test(k) ? k.replace('walk', 'walkUp') : k), 'เดินมาหา: หางตั้งเฉพาะตอนเดินข้าง (เจ้าของ 2026-12-30 "หางยาวไปเอาเหมือนเดิม")');
  r.str.forEach((q, i) => { assert(/^stretch([RL]) (hind\1 )?walk\1 /.test(q + ' ') && q.split(' ').slice(-2).includes(W8[i]) && !/หันเกิน/.test(q), `ยืดตัวแล้วเดินไปทิศ ${W8[i]}: ${q}`) });
  assert.strictEqual(r.near.length, 80); assert.deepStrictEqual(r.near.filter(q => !q[3]), [], 'ถึงของแล้วต้องหันข้างเข้าหาของก่อนดม หมอบซุ่ม ถูแก้ม หรือเล่นของเล่น'); assert.strictEqual(r.side.length, 64); assert.deepStrictEqual(r.side.filter(q => !q[3]), [], 'สั่งตอนดมหรือหมอบอยู่ ต้องหมุนจากข้างนั้นไปเลย ไม่หันหน้ามาก่อน'); assert.deepStrictEqual(p.errors, []);
});

// กรอบฉากที่หน้าแรกส่งให้ตัวควบคุมในแต่ละขนาดจอ (PixelCat.ext) ไว้เปลี่ยนเขตเดินกลางภาพได้ทันทีแบบเดียวกับตอนหมุนจอ
const frameOf = async (b, base, vp) => { const p = await open(b, base, vp, { reduce: true }), a = await p.evaluate(() => { let a = null; const f = PixelCat.ext; PixelCat.ext = (...q) => { a = q[0] ? q.slice(1) : null; return f(...q) }; render(); PixelCat.ext = f; return a }); await p.context().close(); return a };
test('เดิน 8 ทิศ: หมุนจอได้ทุกจังหวะ (หันตัว ลุก เดิน เลี้ยว หยุด ยืดตัว วิ่ง ลุกจากดม) น้องอยู่ในเขตใหม่ทุกภาพ หันไม่เกิน 45 องศาต่อภาพ แล้วนั่งลง · กำลังเดินมาทักก็มาทักจนจบ', async (b, base) => {
  const F = { wide: await frameOf(b, base, WIDE), tall: await frameOf(b, base, TALL) }, p = await open(b, base, WIDE); await go(p, 'konbini'); await p.evaluate(KIT, D8);
  const r = await p.evaluate(F => { const T = PixelCat._t, K = window.K8, c = T.cat, W = T.walk, cx = document.querySelector('.scwide canvas') || document.querySelector('canvas.scext'), cv = document.getElementById('petcv'), bad = {}, n = {}; let moved = 0, met = 0;
    const set = k => { PixelCat.ext(cx, ...F[k]); PixelCat.show() }, spot = z => { for (;;) { const x = Math.round(z.xl + Math.random() * (z.xr - z.xl)), y = Math.round(z.y0 + Math.random() * (z.y1 - z.y0)); if (W.free(x, y)) return { x, y } } }; T.setJit(false); T.setNow(+new Date('2026-12-23T10:00:00')); T.setRand(6);
    PixelCat.mount(cv, { sp: 0, place: 'konbini', stage: 2, later: true });
    // ครึ่งหนึ่งของที่หมายอยู่ตรงขึ้นไปหรือตรงลงมา (ทิศที่หมุนไกลสุดจากท่านั่ง)
    for (const [from, to] of [['wide', 'tall'], ['tall', 'wide']]) for (const [m, str, run] of [['turnOut'], ['rise'], ['walk'], ['เลี้ยว'], ['halt'], ['stretch', 1], ['run', 0, 1], ['greet'], ['ดม']]) for (let e = 0; e < (m === 'เลี้ยว' ? 240 : 90); e++) { set(from); const z = W.zone(), a = spot(z), g = e % 2 ? spot(z) : { x: a.x, y: e % 4 ? z.y0 + 2 : z.y1 - 2 }, tag = `${m} ${from} ${JSON.stringify([a, g])}`; if (!W.free(g.x, g.y)) continue; K.put(a.x, a.y, { str: str || 0, target: a.x, dir: e & 2 ? 1 : -1, sd: e & 2 ? 1 : -1 }); if (m === 'ดม') { T.setMode('sniff', 1e9); for (let j = 0; j < 50; j++) { T.step(16.7); T.catPose() } } T.catPose(); m === 'greet' ? PixelCat.greet(2e6) : T.goTo(g.x, 'sit', !!run, g.y);
      const at = m === 'greet' ? ['turnOut', 'rise', 'walk'][e % 3] : m === 'เลี้ยว' ? 'walk' : m === 'ดม' ? 'rise' : m, more = e % 9; let i = 0; for (; i < 3000 && c.mode !== at && !(i && c.mode === 'sit'); i++) { T.step(16.7); T.catPose() } if (m === 'เลี้ยว') { for (let j = 0; j < 20; j++) { T.step(16.7); T.catPose() } const q = spot(z); T.goTo(q.x, 'sit', false, q.y) } for (let j = 0; j < more && c.mode === at; j++) { T.step(16.7); T.catPose() } if (c.mode !== at || !c.leg && at !== 'halt' || m === 'เลี้ยว' && !c.pv) continue;
      n[m] = (n[m] || 0) + 1; const was = [c.x, c.fy]; let pf = K.face(...c.tv), pk = c.tv[0]; set(to); const Z = W.zone(); if (was[0] !== c.x || was[1] !== c.fy) moved++;
      for (i = 0; i < 3000; i++) { T.step(16.7); const [k, f] = T.catPose(), d = K.face(k, f), x = Math.round(c.x), y = Math.round(c.fy); if (d != null && pf != null && c.mode !== 'run' && Math.min((d - pf + 8) % 8, (pf - d + 8) % 8) > 1) bad[`หันเกิน ${pk} → ${k}`] ||= tag; if (x < Z.xl || x > Z.xr || y < Z.y0 || y > Z.y1) bad['นอกเขต'] ||= tag; pf = d; pk = k; if (m === 'greet' ? c.pose === 'happy' && c.mode === 'pose' : c.mode === 'sit' && !c.tr) break }
      if (m === 'greet') { if (c.mode === 'pose') met++; else bad['ไม่ได้มาทัก ' + c.mode] ||= tag } else if (c.mode !== 'sit') bad['ไม่นั่ง ' + c.mode] ||= tag }
    T.setRand(null); PixelCat.ext(null); return { bad, n, moved, met } }, F);
  assert(Object.keys(r.n).length === 9 && Object.values(r.n).every(v => v > 60) && r.moved > 150, 'ต้องหมุนจอจริงทุกจังหวะ ' + JSON.stringify(r)); assert.strictEqual(r.met, r.n.greet, 'ทุกครั้งที่กำลังมาทักต้องมาทักจนจบ'); assert.deepStrictEqual(r.bad, {}); assert.deepStrictEqual(p.errors, []);
});
test('เดิน 8 ทิศ: ออกเดินทางตอนน้องกำลังไปหาของในห้อง (คอนโด กล่อง ลูกบอล) หรือกำลังปีนอยู่ ถึงที่ใหม่แล้วนั่งบนพื้น ไม่ปีนหรือมุดของที่ไม่มีที่นั่น', async (b, base) => {
  const p = await open(b, base, TALL);
  for (const [what, mode] of [['tower', 'walk'], ['tower', 'play'], ['tower', 'บนคอนโด'], ['box', 'walk'], ['box', 'box'], ['ball', 'walk'], ['ball', 'play']]) { await go(p, 'room');
    const r = await p.evaluate(([what, mode]) => { const T = PixelCat._t, c = T.cat; window.requestAnimationFrame = () => 0; T.setJit(false); T.setNow(+new Date('2026-12-23T10:00:00')); T.setRand(3); T.setBox(false); PixelCat.parcel(false); PixelCat.toys([]); Object.assign(c, { mode: 'sit', x: 100, fy: 85, dir: 1, t: 0, dur: 1e9, then: null, legs: [], leg: null, str: 0, stay: 0, on: null, ey: 0, tr: null, tk: null, pend: null });
      if (what === 'box') { PixelCat.parcel(true); T.goTo(T.BOX.cx, 'box') } else { PixelCat.toys([what]); T.toyGo(what) } const there = () => mode === 'บนคอนโด' ? c.on && c.mode !== 'play' : c.mode === mode; let i = 0; for (; i < 3000 && !there(); i++) { T.step(16.7); T.catPose() } for (let j = 0; j < 20 && there(); j++) { T.step(16.7); T.catPose() } const ok = there();
      M.place.at = 'garden'; saveM(); render(); const now = [c.mode, c.on, c.ey, Math.round(c.dy || 0)], seen = []; for (i = 0; i < 1500; i++) { T.step(16.7); T.catPose(); if (c.on || c.ey || c.dy) seen.push(c.mode) } PixelCat.parcel(false); T.setRand(null); return { ok, now, seen: seen[0] || '' } }, [what, mode]);
    assert(r.ok, `${what} ${mode} ต้องเกิดจริงก่อนออกเดินทาง`); assert.deepStrictEqual([r.now, r.seen], [['sit', null, 0, 0], ''], `${what} ตอน ${mode}: ` + JSON.stringify(r)) }
  assert.deepStrictEqual(p.errors, []);
});
