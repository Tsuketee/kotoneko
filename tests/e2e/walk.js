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

for (const [nm, vp] of [['แนวตั้ง', TALL], ['แนวนอน', WIDE]])
  test(`เดินหน้า–หลัง ${nm}: ไม่มีมุมอับ จากทุกจุดที่พักหรือวางน้องได้ เดินกลับเส้นเดิมได้ ทุกที่ทุกฤดู`, async (b, base) => {
    const p = await open(b, base, vp, { reduce: true }), bad = [];
    for (const se of ['winter', 'summer', 'spring', 'autumn']) { await p.evaluate(se => PixelCat._t.setSeason(se), se);
      for (const id of ALL) { await go(p, id); const r = await p.evaluate(() => { const W = PixelCat._t.walk, z = W.zone(), L = []; let n = 0; for (let y = z.y0; y <= z.y1; y += 8) for (let x = z.xl; x <= z.xr; x += 16) if (W.free(x, y)) { n++; if (y !== 85 && !W.path(x, y, 40, 85) && !W.path(x, y, 90, 85)) L.push(x + ',' + y) } return { n, L } }); assert(r.n > 20, id + ' มีที่เดิน ' + r.n); if (r.L.length) bad.push([id, se, r.L.join(' ')]) } }
    assert.deepStrictEqual(bad, []); assert.deepStrictEqual(p.errors, []);
  });
