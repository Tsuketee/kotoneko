// e2e: ฉากผืนเดียว (js/world.js + js/world-<ที่>.js · เจ้าของเลือก 2026-12-27 docs/PET_PIXEL.md "ยกเครื่องฉากสถานที่ทุกฉาก") · รันผ่าน node tests/e2e.js "ฉากผืนเดียว"
const { assert, test, fresh } = require('./harness');
// ที่ที่ใช้ฉากผืนเดียวแล้ว · ev = ของที่ขึ้นเฉพาะช่วงวันที่ [วันที่มี, วันที่ไม่มี (ฤดูเดียวกัน)]
const WORLD = { garden: { ev: [['2026-11-10T12:00', '2026-10-10T12:00'], ['2027-03-10T12:00', '2027-04-10T12:00']] } };
const SEASONS = ['spring', 'summer', 'autumn', 'winter'], TODS = ['dawn', 'day', 'dusk', 'night'];
// ตัวช่วยในหน้า: วาดฉาก pl ลงผืน w×h ที่มุม (x, y) · layers = ชั้นที่วาด · full = คิดเต็มผืนไม่จำกัดกรอบ
const kit = p => p.evaluate(() => { const K = PixelWorld, DAY = { spring: [2026, 3, 15], summer: [2026, 6, 15], autumn: [2026, 9, 15], winter: [2027, 0, 15] }, HR = { dawn: 6, day: 10, dusk: 17, night: 21 };
  window.ctxOf = (pl, td, se, o = {}) => { const d = o.at ? new Date(o.at) : new Date(...DAY[se], HR[td], 40), w = K.scenes[pl]; return { ms: +d + (o.dt || 0), d, td, se, P: !!o.P, snow: 1, moon: { p: .42, lit: .94, ha: -1.2, up: true, k: 1 }, ev: w.ev ? w.ev(+d, se) : '', sk: td } };
  window.shotOf = (pl, A, [x, y, w, h], layers = ['back', 'items', 'fg', 'front'], full) => { const S = K.scenes[pl], v = document.createElement('canvas'); v.width = w; v.height = h; const c = v.getContext('2d', { willReadFrequently: true }); c.translate(-x, -y); if (full) Object.assign(K.V, { x0: 0, y0: 0, x1: K.W, y1: K.H }); else K.setView(Math.max(0, -x), Math.max(0, -y), Math.max(0, y + h - 90)); if (layers.includes('back')) S.back(c, A); for (const k of ['items', 'fg']) if (layers.includes(k) && S[k]) K.blit(c, S[k](A)); if (layers.includes('front')) S.front(c, A); return new Uint32Array(c.getImageData(0, 0, w, h).data.buffer) } });

test('ฉากผืนเดียว: ที่ที่ย้ายแล้วอยู่ในชุดทดสอบครบทุกที่', async (b, base) => {
  const p = await fresh(b, base); assert.deepStrictEqual((await p.evaluate(() => Object.keys(PixelWorld.scenes))).sort(), Object.keys(WORLD).sort()); assert.deepStrictEqual(p.errors, []);
});

for (const pl of Object.keys(WORLD)) {
  test(`ฉากผืนเดียว ${pl}: กรอบ iPhone แนวตั้ง แนวนอน ตัดจากผืนเดียวกัน (วาดเฉพาะกรอบได้ภาพเท่าวาดเต็มผืนทุกพิกเซล) · ปิดอนิเมชันภาพนิ่ง · ใช้ภาพเดิมซ้ำไม่สร้างใหม่`, async (b, base) => {
    const p = await fresh(b, base); await kit(p);
    const r = await p.evaluate(pl => { const { ctxOf, shotOf } = window, bad = [], F = { iPhone: [0, 0, 160, 90], ตั้ง: [0, -32, 160, 166], นอน: [-53, -22, 266, 142] }, X0 = PixelWorld.X0, Y0 = PixelWorld.Y0;
      for (const [td, se] of [['dawn', 'spring'], ['day', 'summer'], ['dusk', 'autumn'], ['night', 'winter']]) { const A = ctxOf(pl, td, se), all = shotOf(pl, A, [X0, Y0, 384, 220], undefined, true);
        for (const [n, f] of Object.entries(F)) { const v = shotOf(pl, A, f); let e = 0; for (let y = 0; y < f[3]; y++) for (let x = 0; x < f[2]; x++) if (v[y * f[2] + x] !== all[(y + f[1] - Y0) * 384 + x + f[0] - X0]) e++; if (e) bad.push([td, se, n, e]) }
        const a = shotOf(pl, ctxOf(pl, td, se), F.ตั้ง), z = shotOf(pl, ctxOf(pl, td, se, { dt: 7000 }), F.ตั้ง); if (a.some((v, i) => v !== z[i])) bad.push([td, se, 'ปิดอนิเมชันแล้วยังขยับ']);
        const S = PixelWorld.scenes[pl]; if (S.items && S.items(A) !== S.items(A)) bad.push([td, se, 'สร้างภาพซ้ำ']) } return bad }, pl);
    assert.deepStrictEqual(r, []); assert.deepStrictEqual(p.errors, []);
  });

  test(`ฉากผืนเดียว ${pl}: แสงนุ่ม กลางคืนและพลบค่ำสว่างพอ (เจ้าของเลือก) แต่ยังมืดกว่ากลางวัน · 4 ฤดู × 4 ช่วงวันต่างกันทุกภาพ`, async (b, base) => {
    const p = await fresh(b, base); await kit(p);
    const r = await p.evaluate(([pl, SE, TD]) => { const { ctxOf, shotOf } = window, lum = {}, seen = {}; for (const se of SE) for (const td of TD) { const D = shotOf(pl, ctxOf(pl, td, se), [0, -32, 160, 166]); let s = 0, h = 0; for (const v of D) { s += (v & 255) * .3 + (v >> 8 & 255) * .59 + (v >> 16 & 255) * .11; h = (h * 31 + v) >>> 0 } lum[se + ' ' + td] = Math.round(s / D.length); seen[h] = 1 } return { lum, n: Object.keys(seen).length } }, [pl, SEASONS, TODS]);
    assert.strictEqual(r.n, 16, 'ภาพซ้ำกัน'); for (const se of SEASONS) { const L = t => r.lum[se + ' ' + t]; assert(L('night') >= 60 && L('dusk') >= 105, `${se} มืดเกินแสงนุ่มที่เจ้าของเลือก ` + JSON.stringify(r.lum)); assert(L('night') < L('day') - 60 && L('dusk') < L('day') - 15, `${se} กลางคืน/พลบค่ำต้องมืดกว่ากลางวัน ` + JSON.stringify(r.lum)) }
    assert.deepStrictEqual(p.errors, []);
  });

  test(`ฉากผืนเดียว ${pl}: ของประจำฤดูและช่วงวันที่ขึ้นเฉพาะช่วงของมัน · ไม่ทับช่วงที่สัตว์นั่ง (x 60–100 y 45–90) · ของพื้นหน้าไม่โผล่ค้างที่ขอบล่างกรอบ iPhone`, async (b, base) => {
    const p = await fresh(b, base); await kit(p);
    const r = await p.evaluate(([pl, SE, ev]) => { const { ctxOf, shotOf } = window, out = { ev: [], low: [], fg: [], sets: new Set() }, F = [-53, -22, 266, 142], S = PixelWorld.scenes[pl];
      const inCat = i => { const x = i % F[2] + F[0], y = (i / F[2] | 0) + F[1]; return x >= 60 && x < 100 && y >= 45 && y < 90 };
      for (const [on, off] of ev) { const d = new Date(on), se = PixelCat.seasonOf(+d), a = shotOf(pl, { ...ctxOf(pl, 'day', se, { at: on }) }, F, ['back', 'items']), q = ctxOf(pl, 'day', se, { at: on }); q.ev = ctxOf(pl, 'day', se, { at: off }).ev; const z = shotOf(pl, q, F, ['back', 'items']); let n = 0, cat = 0; a.forEach((v, i) => { if (v !== z[i]) { n++; if (inCat(i)) cat++ } }); out.ev.push([on, n, cat]) }
      for (const se of SE) { const A = ctxOf(pl, 'day', se); if (S.items) { const D = shotOf(pl, A, F, ['items']); let low = 0, h = 0; D.forEach((v, i) => { if (v >>> 24 > 190) { if ((i / F[2] | 0) + F[1] < 90) low++; h = (h * 31 + i) >>> 0 } }); out.sets.add(h); if (low) out.low.push([se, low]) } if (S.fg) { let n = 0; shotOf(pl, A, F, ['fg']).forEach((v, i) => { if (v >>> 24 > 190 && inCat(i)) n++ }); if (n) out.fg.push([se, n]) } }
      return { ...out, sets: S.items ? out.sets.size : 4 } }, [pl, SEASONS, WORLD[pl].ev]);
    for (const [on, n, cat] of r.ev) assert(n > 40 && cat === 0, `${on} ของเฉพาะช่วงต้องขึ้นและไม่ทับตัวสัตว์ ` + JSON.stringify(r.ev));
    assert.deepStrictEqual(r.low, [], 'ของพื้นหน้าสูงเลยแถว 90 จะเห็นแค่ปลายในกรอบ iPhone'); assert.deepStrictEqual(r.fg, [], 'ฉากหน้าบังตัวสัตว์'); assert.strictEqual(r.sets, 4, 'ของพื้นหน้าต่างกันทั้ง 4 ฤดู'); assert.deepStrictEqual(p.errors, []);
  });
}
