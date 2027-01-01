// e2e: ฉากผืนเดียว (js/world.js + js/world-<ที่>.js · เจ้าของเลือก 2026-12-27 docs/PET_PIXEL.md "ยกเครื่องฉากสถานที่ทุกฉาก") · รันผ่าน node tests/e2e.js "ฉากผืนเดียว"
const { assert, test, fresh, newPage, rig, snap, SEED } = require('./harness');
// ที่ที่ใช้ฉากผืนเดียวแล้ว · ev = ของที่ขึ้นเฉพาะช่วงวันที่ [วันที่มี, วันที่ไม่มี (ฤดูเดียวกัน)] · in = ในอาคาร ช่องกระจกที่เห็นข้างนอกในกรอบ iPhone [[x0, y0, x1, y1], …] · lit = มีไฟทั้งฉากตอนกลางคืน (ในอาคาร และใต้หลังคาชานชาลา)
const WORLD = { garden: { ev: [['2026-11-10T12:00', '2026-10-10T12:00'], ['2027-03-10T12:00', '2027-04-10T12:00']] }, room: { in: [[95, 11, 128, 36]], lit: 1, ev: [] }, station: { lit: 1, ev: [['2026-08-01T12:00', '2026-06-10T12:00']] }, tokyo: { ev: [] }, cafe: { in: [[5, 16, 41, 34]], lit: 1, ev: [['2026-12-10T12:00', '2027-02-10T12:00'], ['2027-01-10T12:00', '2027-02-10T12:00']] },
  konbini: { in: [[4, 12, 41, 56]], lit: 1, ev: [['2027-03-10T12:00', '2027-04-10T12:00'], ['2026-08-01T12:00', '2026-06-10T12:00'], ['2026-06-10T23:00', '2026-06-10T12:00']] },
  classroom: { in: [[2, 5, 27, 46]], lit: 1, ev: [['2026-04-08T12:00', '2026-05-08T12:00'], ['2026-06-10T12:00', '2026-07-10T12:00'], ['2026-07-10T12:00', '2026-06-10T12:00'], ['2027-01-10T12:00', '2026-12-10T12:00']] },
  shrine: { ev: [['2027-01-03T12:00', '2027-01-10T12:00'], ['2026-06-28T12:00', '2026-06-10T12:00'], ['2026-08-14T12:00', '2026-06-10T12:00'], ['2026-11-10T12:00', '2026-09-10T12:00']] },
  onsen: { ev: [['2027-01-10T12:00', '2026-06-10T12:00'], ['2026-08-01T12:00', '2026-06-10T12:00'], ['2026-11-10T12:00', '2026-09-10T12:00']] },
  market: { ev: [['2026-05-10T13:00', '2026-06-10T13:00']] } };
const SEASONS = ['spring', 'summer', 'autumn', 'winter'], TODS = ['dawn', 'day', 'dusk', 'night'];
// ตัวช่วยในหน้า: วาดฉาก pl ลงผืน w×h ที่มุม (x, y) · layers = ชั้นที่วาด · full = คิดเต็มผืนไม่จำกัดกรอบ
const kit = p => p.evaluate(() => { const K = PixelWorld, DAY = { spring: [2026, 3, 15], summer: [2026, 6, 15], autumn: [2026, 9, 15], winter: [2027, 0, 15] }, HR = { dawn: 6, day: 10, dusk: 17, night: 21 };
  window.ctxOf = (pl, td, se, o = {}) => { const d = o.at ? new Date(o.at) : new Date(...DAY[se], HR[td], 40), w = K.scenes[pl], A = { ms: +d + (o.dt || 0), d, td, se, P: !!o.P, snow: 1, moon: o.moon || { p: .42, lit: .94, ha: -1.2, up: true, k: 1 }, has: o.has, toy: o.toy, sk: td }; A.ev = w.ev ? w.ev(A) : ''; return A };
  window.shotOf = (pl, A, [x, y, w, h], layers = ['back', 'items', 'fg', 'front'], full) => { const S = K.scenes[pl], v = document.createElement('canvas'); v.width = w; v.height = h; const c = v.getContext('2d', { willReadFrequently: true }); c.translate(-x, -y); if (full) Object.assign(K.V, { x0: 0, y0: 0, x1: K.W, y1: K.H }); else K.setView(Math.max(0, -x), Math.max(0, -y), Math.max(0, y + h - 90)); if (layers.includes('back')) S.back(c, A); for (const k of ['items', 'fg']) if (layers.includes(k) && S[k]) K.put(c, S[k](A)); if (layers.includes('front')) S.front(c, A); return new Uint32Array(c.getImageData(0, 0, w, h).data.buffer) } });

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
    assert.strictEqual(r.n, 16, 'ภาพซ้ำกัน'); for (const se of SEASONS) { const L = t => r.lum[se + ' ' + t]; assert(L('night') >= 60 && L('dusk') >= 105, `${se} มืดเกินแสงนุ่มที่เจ้าของเลือก ` + JSON.stringify(r.lum)); assert(L('night') < L('day') * (WORLD[pl].lit ? .72 : .6) && L('dusk') < L('day') * .92, `${se} กลางคืน/พลบค่ำต้องมืดกว่ากลางวัน ` + JSON.stringify(r.lum)) }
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

test('ฉากผืนเดียว: สีของตัวสัตว์ไม่เปลี่ยนตามฉากใหม่ ทุกที่ ทุกช่วงวัน (สีตัว × แสงอุ่นเดิม + แสงโคมเดิมของห้อง ทุกพิกเซล)', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const bad = await p.evaluate(PL => { const E = PixelCat._t, T = window.RIGT, cv = document.querySelector('div[style*="z-index: 99"] canvas'), out = [], hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), WARM = { dawn: '#f6e2ee', dusk: '#ffd6b8' }, LAMP = [[24, 20, .07], [14, 12, .06]];
    for (const pl of PL) for (const td of ['dawn', 'day', 'dusk', 'night']) { T.at(0, pl); E.setPlaying(false); E.setBox(false); E.setTod(td); Object.assign(E.cat, { mode: 'sit', dur: 1e9, tr: null, tk: null }); PixelCat.mount(cv, { place: pl, coat: 'cream', stage: 2 });
      const [k, f] = E.catPose(), g = E.frame(k, f, td === 'night' ? 'dark' : 'light', 'cream', 'none'), D = cv.getContext('2d').getImageData(0, 0, 160, 90).data, X = Math.round(E.cat.x); let n = 0, off = 0;
      g.forEach((r, y) => r.forEach((c, x) => { if (!c || c[0] !== '#') return; const px = X + x, py = E.CY + y; if (px < 60 || px > 99 || py > 89) return; n++; const w = WARM[td] ? hx(WARM[td]) : [255, 255, 255], add = pl === 'room' && td !== 'day' ? LAMP.reduce((s, [a, b, v]) => s + (((px + .5 - 72) / a) ** 2 + ((py + .5 - 64) / b) ** 2 <= 1 ? v : 0), 0) : 0, want = hx(c).map((v, i) => Math.min(255, v * w[i] / 255 + add * [255, 170, 90][i])), i = (py * 160 + px) * 4; if (want.some((v, q) => Math.abs(v - D[i + q]) > 2.5)) off++; }));
      if (n < 500 || off) out.push([pl, td, k, f, n, off]) } T.done(); return out }, Object.keys(WORLD));
  assert.deepStrictEqual(bad, []); assert.deepStrictEqual(p.errors, []);
});

test('ฉากผืนเดียว room: โคม กล่อง คอนโด พรม ลิ้นมังกร โปสเตอร์ อยู่ตรงตำแหน่งที่สัตว์ใช้ (TOY DEC BOX) ทั้งกลางวันและกลางคืน · ดารุมะ ลูกบอล ไม้ตกแมววาดตรงที่ของมัน', async (b, base) => {
  const p = await fresh(b, base); await kit(p);
  const r = await p.evaluate(() => { const { ctxOf, shotOf } = window, T = PixelCat._t, F = [0, 0, 160, 90], out = {}, box = (a, z) => { let n = 0, q = [999, 999, -1, -1]; a.forEach((v, i) => { const o = z[i], d = Math.abs((v & 255) - (o & 255)) + Math.abs((v >> 8 & 255) - (o >> 8 & 255)) + Math.abs((v >> 16 & 255) - (o >> 16 & 255)); if (d < 90) return; const x = i % 160, y = i / 160 | 0; n++; q = [Math.min(q[0], x), Math.min(q[1], y), Math.max(q[2], x), Math.max(q[3], y)] }); return { n, q } };
    const { TOY, DEC, BOX } = T, at = { lamp: [65, 50, 79, 77], box: [BOX.x0 - 7, BOX.top - 8, BOX.x1 + 7, 88], tower: [TOY.tower.x, TOY.tower.b - TOY.tower.top - 4, 30, TOY.tower.b], rug: [DEC.rug.x0 - 5, DEC.rug.y0, DEC.rug.x1 + 5, DEC.rug.y1], plant: [DEC.plant.x - 12, 30, DEC.plant.x + 13, DEC.plant.b + 1], poster: [DEC.poster.x - 1, DEC.poster.y - 1, DEC.poster.x + DEC.poster.w, DEC.poster.y + DEC.poster.h] };
    for (const td of ['day', 'night']) { for (const k of Object.keys(at)) { const base = { lamp: k !== 'lamp' }; out[td + ' ' + k] = { ...box(shotOf('room', ctxOf('room', td, 'spring', { has: { ...base, [k]: true } }), F), shotOf('room', ctxOf('room', td, 'spring', { has: base }), F)), at: at[k] } }
      const none = shotOf('room', ctxOf('room', td, 'spring'), F); for (const [k, toy, q] of [['ดารุมะ', { dar: { ...DEC.daruma, a: 0 } }, [DEC.daruma.x - 7, DEC.daruma.b - DEC.daruma.h - 1, DEC.daruma.x + 7, DEC.daruma.b + 2]], ['ลูกบอล', { ball: { x: 100, b: TOY.ball.b, roll: 3 } }, [94, 76, 106, 86]], ['ไม้ตกแมว', { wand: { ...TOY.wand, sw: 0, pull: 0 } }, [TOY.wand.fx - 6, 46, TOY.wand.x + 8, TOY.wand.b + 2]]]) out[td + ' ' + k] = { ...box(shotOf('room', ctxOf('room', td, 'spring', { toy }), F), none), at: q } }
    return out });
  const few = { 'day ไม้ตกแมว': 40, 'night ไม้ตกแมว': 40, 'day ลูกบอล': 20, 'night ลูกบอล': 14, 'day ดารุมะ': 60, 'night ดารุมะ': 40 };
  for (const [k, { n, q, at }] of Object.entries(r)) { if (k === 'night lamp') { assert(n > 300, 'โคมต้องส่องห้องตอนกลางคืน ' + n); continue } assert(n >= (few[k] || 70) && q[0] >= at[0] - 1 && q[1] >= at[1] - 1 && q[2] <= at[2] + 1 && q[3] <= at[3] + 1, `${k} ต้องอยู่ในกรอบ ${at}: ` + JSON.stringify({ n, q })) }
  assert.deepStrictEqual(p.errors, []);
});

test('ฉากผืนเดียว: หิมะตกเฉพาะวันที่หิมะตกในหน้าหนาว (ในห้องเห็นเฉพาะในกระจกหน้าต่าง) · ฤดูอื่นไม่มีหิมะ', async (b, base) => {
  const p = await fresh(b, base); await kit(p);
  const r = await p.evaluate(PL => { const { ctxOf, shotOf } = window, F = [0, 0, 160, 90]; return PL.map(([pl, glass]) => { const n = se => { const A = ctxOf(pl, 'day', se, { P: true, dt: 4321 }), z = shotOf(pl, { ...A, snow: 0 }, F); let k = 0, o = 0; shotOf(pl, { ...A, snow: 1 }, F).forEach((v, i) => { if (v !== z[i]) { k++; const x = i % 160, y = i / 160 | 0; if (!glass.some(([a, b, q, w]) => x >= a && y >= b && x <= q && y <= w)) o++ } }); return [k, o] }; return { pl, wi: n('winter'), other: ['spring', 'summer', 'autumn'].map(se => n(se)[0]) } }) }, Object.entries(WORLD).map(([pl, w]) => [pl, w.in || []]));
  for (const q of r) { assert(q.wi[0] > 5, q.pl + ' วันที่หิมะตกต้องเห็นหิมะ ' + JSON.stringify(q)); assert.deepStrictEqual(q.other, [0, 0, 0], q.pl + ' หิมะนอกหน้าหนาว'); if (WORLD[q.pl].in) assert.strictEqual(q.wi[1], 0, q.pl + ' หิมะตกในอาคาร ' + JSON.stringify(q)) }
  assert.deepStrictEqual(p.errors, []);
});

test('ฉากผืนเดียว room: แดดบนพื้นเลื่อนตามชั่วโมง (เช้าอยู่ซ้าย บ่ายอยู่ขวา) · แสงจันทร์บนพื้นตามเฟสและตำแหน่งดวง จันทร์ดับหรือตกแล้วไม่มี', async (b, base) => {
  const p = await fresh(b, base); await kit(p);
  const r = await p.evaluate(() => { const { ctxOf, shotOf } = window, F = [60, 74, 100, 44], day = '2026-07-15T', im = o => shotOf('room', ctxOf('room', o.td || 'day', 'summer', { has: {}, ...o }), F, ['back']), lum = v => (v & 255) + (v >> 8 & 255) + (v >> 16 & 255);
    // กลางของส่วนที่ภาพ a สว่างกว่าภาพ z และผลรวมความสว่างที่ต่าง
    const mid = (a, z) => { let w = 0, sx = 0; a.forEach((v, i) => { const d = lum(v) - lum(z[i]); if (d > 20) { w += d; sx += d * (i % F[2]) } }); return { x: w ? Math.round(sx / w) + F[0] : null, w } }, H = h => im({ at: day + h });
    const none = im({ td: 'night', at: day + '21:40', moon: { p: .42, lit: .94, ha: 9, up: false, k: 1 } }), N = m => mid(im({ td: 'night', at: day + '21:40', moon: { p: .42, lit: .94, ha: 0, up: true, k: 1, ...m } }), none);
    return { am: mid(H('08:20'), H('16:20')), pm: mid(H('16:20'), H('08:20')), noon: mid(H('12:20'), H('08:20')), same: mid(H('10:05'), H('10:55')).w, rise: N({ ha: -5 }), set: N({ ha: 5 }), thin: N({ lit: .3 }), full: N({ lit: 1 }), neu: N({ lit: 0 }) } });
  assert(r.am.x < r.noon.x && r.noon.x <= r.pm.x + 2 && r.pm.x - r.am.x > 12, 'แดดเลื่อนซ้าย → ขวา ' + JSON.stringify(r)); assert.strictEqual(r.same, 0, 'ในชั่วโมงเดียวกันใช้ภาพเดิม');
  assert(r.set.x - r.rise.x > 12, 'แสงจันทร์เอียงตามตำแหน่งดวง ' + JSON.stringify(r)); assert(r.full.w > r.thin.w * 1.8 && r.thin.w > 0 && r.neu.w === 0, 'แสงจันทร์ตามเฟส ' + JSON.stringify(r)); assert.deepStrictEqual(p.errors, []);
});

test('ฉากผืนเดียว room: สัตว์เดินไปนอนอาบแดดตรงแดดของเวลาในฉาก (เช้าซ้าย เที่ยงกลาง บ่ายขวา) ไม่ขึ้นกับนาฬิกาของเครื่องเมื่อตรึงเวลาฉากไว้', async (b, base) => {
  const p = await fresh(b, base); const r = await p.evaluate(() => { const T = PixelCat._t, x = [8, 12, 16].map(h => { T.setTod('day'); T.setNow(+new Date(2026, 6, 15, h)); return T.baskX() }); T.setNow(null); T.setTod(null); return x });
  assert(r[0] < r[1] - 4 && r[1] < r[2] - 4, 'จุดอาบแดดต้องเลื่อนตามเวลาของฉาก ' + r); assert.deepStrictEqual(p.errors, []);
});

// 2026-12-30 CI ของ main ล้มตอน 09:02:00 ตรง: เข็มนาฬิกาในห้องวาดจากนาฬิกาของเครื่อง ภาพสองใบที่ถ่ายคร่อมนาทีจึงไม่เท่ากัน
test('ฉากผืนเดียว: ตรึงเวลาของฉากแล้วภาพไม่ขึ้นกับนาฬิกาของเครื่อง (นาทีเปลี่ยนระหว่างถ่ายสองภาพ ภาพเท่าเดิมทุกพิกเซล) ครบ 10 ที่ · เข็มนาฬิกาในห้อง ห้องเรียน สถานี ตลาดเช้า ชี้เวลาของฉาก', async (b, base) => {
  const p = await fresh(b, base); await rig(p); const out = {};
  const shot = (pl, real, scene) => p.clock.setFixedTime(new Date('2026-12-23T' + real)).then(() => p.evaluate(([pl, scene]) => { const T = PixelCat._t, cv = document.querySelector('div[style*="z-index: 99"] canvas'); window.RIGT.at(0, pl); T.setPlaying(false); T.setBox(false); T.setNow(+new Date('2026-12-23T' + scene)); T.cat.x = 300; PixelCat.mount(cv, { sp: 0, place: pl, label: 'ทดสอบ', stage: 2 });
    return Array.from(new Uint32Array(cv.getContext('2d').getImageData(0, 0, 160, 90).data.buffer)) }, [pl, scene]));
  for (const pl of Object.keys(WORLD)) { const a = await shot(pl, '10:59:58', '10:10:00'), z = await shot(pl, '16:47:02', '10:10:00'), c = await shot(pl, '16:47:02', '10:25:00'), n = q => q.reduce((s, v, i) => s + (v !== a[i]), 0); out[pl] = [n(z), n(c)] }
  await p.evaluate(() => { PixelCat._t.setPlaying(true); window.RIGT.done() });
  assert.deepStrictEqual(Object.entries(out).filter(([, q]) => q[0]), [], 'ตรึงเวลาแล้วภาพยังเปลี่ยนตามนาฬิกาของเครื่อง'); for (const pl of ['room', 'classroom', 'station', 'market']) assert(out[pl][1] > 1 && out[pl][1] < 40, `${pl} เข็มนาฬิกาต้องชี้เวลาของฉาก ` + JSON.stringify(out)); assert.deepStrictEqual(p.errors, []);
});

// เจ้าของ 2026-12-28 "ขอปรับปรุงปลาคราฟในบ่อหน่อย": ของเดิมตัวหนาแค่ 1–2 ช่อง ครีบเหมือนขา อ่านไม่ออกว่าเป็นปลา
test('ฉากผืนเดียว garden: ปลาคาร์ป 7 พันธุ์ว่ายวนโดยไม่ทับกัน ไม่มุดใต้หินขอบบ่อ ไม่กระโดด · กรอบแนวตั้งเห็นอย่างน้อย 2 ตัวเสมอ · หนาวว่ายช้าลง', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const S = PixelWorld.scenes.garden, out = { kinds: S.koiAt({ se: 'summer' }).map(k => k.kind) }, t0 = Date.parse('2026-07-28T10:30:00'); for (const [se, lap] of [['summer', 26], ['winter', 36]]) { let near = 99, dry = 0, vis = 9, jump = 0, way = 0, last = null; for (let i = 0; i < lap * 8; i++) { const K = S.koiAt({ ms: t0 + i * 250, P: true, se }).map(k => k.spine.slice(0, k.L + 1)); let v = 0;
      K.forEach((q, n) => { dry += q.filter(([x, y]) => !S.inPond(x, y, -1)).length; v += q.filter(([x, y]) => x >= 0 && y < 134).length / q.length; if (last) { const d = Math.hypot(q[0][0] - last[n][0][0], q[0][1] - last[n][0][1]); jump = Math.max(jump, d); way += d } for (const o of K.slice(n + 1)) for (const [x, y] of q) for (const [a, c] of o) near = Math.min(near, Math.hypot(x - a, y - c)) }); vis = Math.min(vis, v); last = K } out[se] = { near, dry, vis, jump, way: way / (lap * 2) } } return out });
  assert.deepStrictEqual(r.kinds.sort(), ['asagi', 'higoi', 'kohaku', 'ogon', 'sanke', 'showa', 'tancho']);
  for (const se of ['summer', 'winter']) { const q = r[se]; assert(q.near > 3, `${se} แกนลำตัวใกล้กันเกินไป ปลาทับกัน ` + JSON.stringify(q)); assert.strictEqual(q.dry, 0, se + ' ลำตัวเลยน้ำไปใต้หิน'); assert(q.vis >= 1.8, `${se} กรอบแนวตั้งต้องเห็นปลาราว 2 ตัวขึ้นไป ` + JSON.stringify(q)); assert(q.jump < 2, `${se} ปลากระโดดใน 0.25 วินาที ` + JSON.stringify(q)) }
  assert(r.winter.way < r.summer.way * .85 && r.winter.way > r.summer.way * .5, 'หนาวต้องว่ายช้าลงแต่ไม่หยุด ' + JSON.stringify(r)); assert.deepStrictEqual(p.errors, []);
});

test('ฉากผืนเดียว garden: ปลาคาร์ปอ่านออกทุกฤดูทุกช่วงวัน ตัวหนาไม่ใช่เส้น ต่างจากสีน้ำชัด · โคฮะคุเห็นทั้งขาวและแดง · มีตาสองข้างไม่กะพริบ · วงน้ำขึ้นเป็นครั้งคราวและไม่มีตอนปิดอนิเมชัน', async (b, base) => {
  const p = await fresh(b, base); await kit(p);
  const r = await p.evaluate(([SE, TD]) => { const { ctxOf, shotOf } = window, S = PixelWorld.scenes.garden, F = [-72, 95, 124, 46], rgb = v => [v & 255, v >> 8 & 255, v >> 16 & 255], gap = (a, b) => { const p = rgb(a), q = rgb(b); return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) }, im = A => shotOf('garden', A, F, ['back']), out = { thin: [], faint: [], skin: [], eyes: [], seen: 0 };
    // เทียบพิกเซลรอบแกนลำตัวกับภาพอีกเวลาหนึ่งที่ไม่มีปลาอยู่ตรงนั้น (น้ำเปล่า) · area = ส่วนที่ต่างจากน้ำ · sum = ความต่างรวม · w r = พิกเซลขาวกับแดง
    for (const se of SE) for (const td of TD) { const A = ctxOf('garden', td, se, { P: true }), ALL = [0, 3100, 5700, 7300, 9900, 12900, 15700, 19100, 22300].map(dt => { const Q = { ...A, ms: A.ms + dt, snow: 0 }; return { v: im(Q), K: S.koiAt(Q) } }), clear = (x, y, K) => K.every(k => k.spine.every(([a, b]) => Math.hypot(a - x, (b - y) * .8) > 4.4));
      ALL[0].K.forEach(({ kind, L }, i) => { let area = 0, sum = 0, n = 0, w = 0, r = 0; for (const now of [0, 2, 4, 6].map(q => ALL[q])) { const seen = new Set(); for (const [a, b] of now.K[i].spine.slice(1, Math.round(L * .8))) for (let y = Math.floor(b) - 3; y <= b + 3; y++) for (let x = Math.floor(a) - 3; x <= a + 3; x++) { const k = (y - F[1]) * F[2] + x - F[0], id = x + ',' + y; if (seen.has(id) || Math.hypot(x + .5 - a, y + .5 - b) > 2) continue; seen.add(id); const [R, G, B] = rgb(now.v[k]); if (R > 215 && G > 205 && B > 200) w++; if (R > 180 && G < 150 && B < 110) r++; const o = ALL.find(q => q !== now && clear(x, y, q.K)); if (!o) continue; const d = gap(now.v[k], o.v[k]); n++; sum += d; if (d > 60) area++ } }
        const tag = [se, td, kind].join(' '); if (kind === 'kohaku' && td === 'day' && (w < 40 || r < 40)) out.skin.push([tag, w, r]); if (n < 30) return; out.seen++; if (area / n < .52) out.thin.push([tag, +(area / n).toFixed(2), n]); if (sum / n < 90) out.faint.push([tag, Math.round(sum / n)]) }) }
    const A = ctxOf('garden', 'day', 'winter', { P: true }); for (let i = 0; i < 40; i++) { const Q = { ...A, ms: A.ms + i * 90, snow: 0 }, v = im(Q), [hx, hy] = S.koiAt(Q).find(q => q.kind === 'kohaku').spine[2]; let n = 0; for (let y = Math.floor(hy) - 4; y <= hy + 4; y++) for (let x = Math.floor(hx) - 4; x <= hx + 4; x++) { const [R, G, B] = rgb(v[(y - F[1]) * F[2] + x - F[0]]); if (R < 60 && G < 62 && B < 85) n++ } out.eyes.push(n) }
    const T = [...Array(17 * 23 * 4)].map((_, i) => S.ringsAt({ ...A, ms: A.ms + i * 250 }).length); out.on = T.filter(Boolean).length / T.length; out.still = S.ringsAt({ ...A, P: false }).length; return out }, [SEASONS, TODS]);
  assert(r.seen > 80, 'วัดได้แค่ ' + r.seen + ' จาก 112 (ปลา 7 × 16 ภาพ)'); assert.deepStrictEqual(r.thin, [], 'ตัวบางเป็นเส้น'); assert.deepStrictEqual(r.faint, [], 'กลืนกับสีน้ำ'); assert.deepStrictEqual(r.skin, [], 'โคฮะคุต้องมีทั้งขาวและแดง'); assert.deepStrictEqual([...new Set(r.eyes)], [2], 'ตาปลากะพริบ ' + r.eyes); assert(r.on > .2 && r.on < .8 && r.still === 0, 'วงน้ำเป็นครั้งคราว ' + JSON.stringify([r.on, r.still])); assert.deepStrictEqual(p.errors, []);
});

test('ฉากผืนเดียว station: รถไฟวิ่งผ่านหลังม้านั่ง ไม่ทับซุ้มข้าวกล่อง ตู้ตั๋ว โต๊ะปั๊มตรา · กลางคืนแสงหน้าต่างรถตกบนขอบชานชาลา · รูปสถานีในแชทมีรถไฟ', async (b, base) => {
  const p = await fresh(b, base); await kit(p);
  const r = await p.evaluate(() => { const { ctxOf, shotOf } = window, F = [0, 0, 160, 90], { trainX, TRAIN_T } = PixelWorld.scenes.station, out = {}, at = (td, off) => { const A = ctxOf('station', td, 'winter', { P: true, at: td === 'day' ? '2027-01-15T10:00' : '2027-01-15T21:00' }); return { ...A, snow: 0, ms: A.ms - A.ms % TRAIN_T + off } }, count = (a, z, [x, y, w, h]) => { let n = 0; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (a[j * 160 + i] !== z[j * 160 + i]) n++; return n };
    for (const td of ['day', 'night']) { const A = at(td, 1500), a = shotOf('station', A, F, ['back']), z = shotOf('station', { ...A, ms: A.ms + 58400 }, F, ['back']); out[td] = { x: trainX(A), none: trainX({ ...A, ms: A.ms + 58400 }), gap: count(a, z, [64, 32, 34, 20]), edge: count(a, z, [64, 70, 34, 7]), stall: count(a, z, [25, 62, 34, 16]), tix: count(a, z, [102, 50, 13, 28]), stamp: count(a, z, [124, 50, 14, 12]) } }
    const px = c => new Uint32Array(c.getContext('2d').getImageData(0, 0, 160, 90).data.buffer), c = document.createElement('canvas'); c.width = 160; c.height = 90; otaPhoto(c, 'station'); const d = new Date(); d.setHours(12, 0, 0, 0); out.chat = count(px(c), px(PixelCat.still('station', { ms: +d, td: 'day' })), [70, 32, 28, 20]); return out });
  for (const td of ['day', 'night']) { const q = r[td]; assert(q.x >= -60 && q.x <= 60 && q.none === null, 'รถไฟอยู่ในฉากช่วงที่ตรวจ ' + JSON.stringify(q)); assert(q.gap > 400, td + ' เห็นรถไฟหลังม้านั่ง ' + JSON.stringify(q)); assert.deepStrictEqual([q.stall, q.tix, q.stamp], [0, 0, 0], td + ' รถไฟทับของฝั่งเรา'); assert(td === 'day' ? q.edge === 0 : q.edge > 60, td + ' แสงรถบนขอบชานชาลา ' + JSON.stringify(q)) }
  assert(r.chat > 300, 'รูปสถานีในแชทต้องมีรถไฟ ' + r.chat); assert.deepStrictEqual(p.errors, []);
});

// จอ 60 ภาพ/วิ ที่โค้ดถูกเรียกช้าเร็วไม่เท่ากัน (Date.now คลาด 0–6 ms) · x = ตำแหน่งรถในภาพที่จอแสดงแต่ละเฟรม
test('ฉากผืนเดียว: รถไฟวิ่งผ่านลื่น ขยับทุกภาพของจอและก้าวเท่ากันทุกก้าว (สถานี โตเกียว) ภาพบนจอเปลี่ยนจริง · จอ 50–240 Hz ไม่ถอยหลังและก้าวต่างกันไม่เกิน 1 ช่อง · ไม่มีรถไฟไม่วาดถี่ให้เปลืองแบต', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const raf = window.requestAnimationFrame, real = Date.now, cv = document.querySelector('#petcv'), JIT = [0, 1, 3, 0, 5, 2, 0, 6, 1, 4], out = {};
    const play = (pl, start, band, hz = 60, N = 90, rd = v => v, jit = 1) => { const w = PixelWorld.scenes[pl], back = w.back, x = [], pic = []; let q = [], ms = start, n = 0, at = null; window.requestAnimationFrame = f => q.push(f); Date.now = () => Math.round(ms); w.back = (c, A) => { n++; at = w.fast(A); return back(c, A) };
      try { PixelCat.mount(cv, { place: pl, coat: 'cream' }); const t0 = performance.now(); n = 0; for (let k = 1; k <= N; k++) { ms = start + k * 1000 / hz + jit * JIT[k % 10]; const f = q; q = []; f.forEach(g => g(t0 + rd(k * 1000 / hz))); x.push(at); if (hz === 60) pic.push(cv.getContext('2d').getImageData(0, band, 160, 6).data.reduce((h, v) => (h * 31 + v) >>> 0, 7)) } } finally { w.back = back; window.requestAnimationFrame = raf; Date.now = real }
      return { step: x.slice(1).map((v, i) => x[i] - v), same: pic.slice(1).filter((v, i) => v === pic[i]).length, n } };
    const pass = (T, off) => Math.ceil(real() / T) * T + off; out.station = play('station', pass(120000, 700), 38); out.tokyo = play('tokyo', pass(26000, 3400), 51); out.none = play('station', pass(120000, 60000), 38);
    // Safari ปัดเวลาของเฟรมเป็น 1 ms: รถที่อยู่เกือบกลางสองช่อง (703.9 ms) จะก้าว 1 3 2 สลับกันถ้าใช้เวลาดิบ
    out.half = play('station', pass(120000, 703.9), 0, 60, 60, Math.round, 0).step.slice(1).filter(v => v !== 2).length;
    out.hz = [[60, Math.round], [120, Math.round], ...[50, 75, 90, 100, 120, 144, 165, 240].map(h => [h])].flatMap(([h, rd]) => [['station', pass(120000, 700)], ['tokyo', pass(26000, 3400)]].map(([pl, t]) => [pl, h + (rd ? ' (เวลาปัดเป็น 1 ms)' : ''), [...new Set(play(pl, t, 0, h, 60, rd).step.slice(1))].sort((a, b) => a - b)])); PixelCat.unmount(); return out });
  for (const [pl, px] of [['station', 2], ['tokyo', 1]]) { const q = r[pl]; assert.deepStrictEqual([...new Set(q.step)], [px], `${pl} ก้าวไม่เท่ากัน ` + q.step.join(' ')); assert(q.same <= 3, `${pl} ภาพบนจอค้าง ${q.same} จาก 89 ภาพ`) }
  assert(r.half <= 2, `เวลาเฟรมที่ปัดเป็น 1 ms ทำให้รถไฟก้าวไม่เท่ากัน ${r.half} จาก 58 ก้าว`);
  assert.deepStrictEqual(r.hz.filter(([, , s]) => s[0] < 0 || s[s.length - 1] - s[0] > 1), [], 'จอความถี่อื่นรถไฟถอยหลังหรือก้าวไม่เท่ากัน'); for (const [pl, h, s] of r.hz) if (/^(60|120)/.test(h) && pl === 'station') assert.strictEqual(s.length, 1, `${pl} จอ ${h} Hz ต้องก้าวเท่ากันทุกก้าว ` + s);
  assert(r.none.n <= 45, 'ไม่มีรถไฟแต่วาดใหม่ ' + r.none.n + ' ครั้งใน 90 ภาพ'); assert.deepStrictEqual(p.errors, []);
});

test('ฉากผืนเดียว: คืนหน้าร้อนมีหิ่งห้อยกะพริบในสวน ศาลเจ้า ออนเซ็น และดอกไม้ไฟที่โตเกียว · ฤดูอื่นและกลางวันไม่มี · ปิดอนิเมชันไม่ขึ้น', async (b, base) => {
  const p = await fresh(b, base); await kit(p);
  const r = await p.evaluate(() => { const { ctxOf, shotOf } = window, F = [-53, -22, 266, 142], on = v => v.reduce((n, c) => n + (c >>> 24 > 0), 0), out = {};
    const bug = (pl, td, se, P) => { let n = 0; for (let t = 0; t < 5; t++) n += on(shotOf(pl, { ...ctxOf(pl, td, se, { P, dt: t * 900 }), snow: 0 }, F, ['front'])); return n };
    for (const pl of ['garden', 'shrine', 'onsen']) { const day = bug(pl, 'day', 'summer', true); out[pl] = { night: bug(pl, 'night', 'summer', true) - day, day, still: bug(pl, 'night', 'summer', false), other: bug(pl, 'night', 'winter', true) } }
    // ดอกไม้ไฟ: สีสดของพลุ (ตรงกับ FWC ใน js/world-tokyo.js) ไม่มีในฟ้าคืนอื่น · นับ 16 จังหวะตลอดหนึ่งรอบ 5.2 วิ
    const FW = new Set(['#ffd95a', '#fff6c8', '#ff6f9e', '#ffd0e0', '#6fd0ff', '#dff5ff', '#9dff9a', '#ecffe0', '#c9a0ff', '#f0e2ff'].map(h => { const v = parseInt(h.slice(1), 16); return ((255 << 24) | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0 })), sky = (se, P) => { let n = 0; for (let t = 0; t < 16; t++) shotOf('tokyo', ctxOf('tokyo', 'night', se, { P, dt: t * 330 }), [-53, -40, 266, 80], ['back']).forEach(c => { if (FW.has(c)) n++ }); return n }; out.tokyo = { summer: sky('summer', true), still: sky('summer', false), autumn: sky('autumn', true) }; return out });
  for (const pl of ['garden', 'shrine', 'onsen']) assert(r[pl].night > 100, `${pl} ไม่เห็นหิ่งห้อย ` + JSON.stringify(r)); assert(r.garden.day === 0 && r.garden.still === 0 && r.garden.other === 0, 'หิ่งห้อยขึ้นผิดเวลาหรือผิดฤดู ' + JSON.stringify(r)); assert(r.tokyo.summer > 100 && r.tokyo.still === 0 && r.tokyo.autumn === 0, 'ดอกไม้ไฟไม่ขึ้นหรือขึ้นผิดคืน ' + JSON.stringify(r.tokyo)); assert.deepStrictEqual(p.errors, []);
});

// ---------- หน้าต่างใหญ่กว่าผืน 384×220 (โน้ตบุ๊กจอเตี้ย จอคอมกว้างมากหรือตั้งขึ้น) ----------
// กรอบ [x, y, กว้าง, สูง] ในพิกัดฉาก: กว้าง = 1280×600 · ตั้ง = 1080×1820 · ส่วนที่เกินผืนต้องมีภาพ และส่วนในผืนต้องเท่ากับที่ iPad เห็นทุกพิกเซล · ตั้งมาก = 1440×2400 พื้นที่ต่อลงไปต้องเป็นแถวพื้น (y 124 ขึ้นไป) เท่านั้น ไม่ใช่ผนังหรือร้านกลับหัว
const BIG = { กว้าง: [-140, -22, 440, 185], ตั้ง: [0, -92, 160, 308], ตั้งมาก: [0, -146, 160, 437] };
for (const [k, PL] of [['ชุดแรก', Object.keys(WORLD).slice(0, 5)], ['ชุดหลัง', Object.keys(WORLD).slice(5)]]) test(`ฉากผืนเดียว: หน้าต่างใหญ่กว่าผืน ฉากเต็มกรอบ ไม่มีแถบว่างหรือสีล้วน ส่วนเดิมไม่เปลี่ยน · ของพื้นหน้าไม่กลับหัวซ้ำ (${k})`, async (b, base) => {
  const p = await fresh(b, base); await kit(p);
  const r = await p.evaluate(([PL, BIG]) => { const { ctxOf, shotOf } = window, { X0, X1, Y0, Y1 } = PixelWorld, bad = [];
    for (const pl of PL) for (const [td, se] of [['day', 'winter'], ['night', 'spring']]) for (const [n, f] of Object.entries(BIG)) { const A = ctxOf(pl, td, se), g = [Math.max(f[0], X0), Math.max(f[1], Y0)]; g.push(Math.min(f[0] + f[2], X1) - g[0], Math.min(f[1] + f[3], Y1) - g[1]);
      const v = shotOf(pl, A, f), z = shotOf(pl, A, g), it = shotOf(pl, A, f, ['items', 'fg']), col = new Set(); let clear = 0, diff = 0, dup = 0;
      for (let y = 0; y < f[3]; y++) for (let x = 0; x < f[2]; x++) { const i = y * f[2] + x, u = x + f[0] - g[0], w = y + f[1] - g[1], c = v[i]; if (c >>> 24 !== 255) clear++; if (u >= 0 && u < g[2] && w >= 0 && w < g[3]) { if (c !== z[w * g[2] + u]) diff++ } else { col.add(c); if (it[i] >>> 24) dup++ } }
      let flip = 0; if (n === 'ตั้งมาก' && ['room', 'cafe', 'classroom'].includes(pl)) { const q = shotOf(pl, A, f, ['back']), row = y => q.slice((y - f[1]) * 160, (y - f[1] + 1) * 160).join(), FL = new Set(); for (let y = 124; y < Y1; y++) FL.add(row(y)); for (let y = Y1; y < f[1] + f[3]; y++) if (!FL.has(row(y))) flip++ }
      if (clear || diff || dup || flip || col.size < 12) bad.push([pl, td, se, n, { clear, diff, dup, flip, สี: col.size }]) } return bad }, [PL, BIG]);
  assert.deepStrictEqual(r, []); assert.deepStrictEqual(p.errors, []);
});
test('ฉากผืนเดียว: หน้าต่างใหญ่กว่าผืน รถไฟโผล่และหายนอกจอ ไม่ใช่กลางจอ (สถานี โตเกียว) · หิมะและกลีบดอกไม้ปลิวถึงขอบจอ', async (b, base) => {
  const p = await fresh(b, base); await kit(p);
  const r = await p.evaluate(F => { const { ctxOf, shotOf } = window, out = { train: [], fly: {} };
    // len = ความยาวขบวน · rows = แถวของตัวรถ · x ของหัวรถตอนโผล่ต้องเลยขอบขวาของจอ ตอนหายท้ายรถต้องเลยขอบซ้าย · หัวรถในแถบขวาและท้ายรถในแถบซ้าย (นอกผืนเดิม) ต้องเห็น (สถานีฝั่งซ้ายรถวิ่งหลังอาคารไม้ จึงไม่เห็น)
    for (const [pl, T, len, rows] of [['station', 120000, 216, [36, 56]], ['tokyo', 26000, 132, [51, 58]]]) { const S = PixelWorld.scenes[pl], t0 = Math.ceil(Date.now() / T) * T, at = o => ({ ...ctxOf(pl, 'day', 'winter', { P: true }), ms: t0 + o, snow: 0 }), run = []; for (let o = -3000; o < 15000; o += 4) { const x = S.fast(at(o)); if (x != null) run.push([o, x]) }
      const edge = x => { const o = run.find(q => q[1] <= x)[0], a = shotOf(pl, at(o), F, ['back']), z = shotOf(pl, at(run[0][0] - 60), F, ['back']); let n = 0; for (let y = rows[0] - F[1]; y < rows[1] - F[1]; y++) for (let u = 0; u < F[2]; u++) if ((u < 28 || u >= F[2] - 28) && a[y * F[2] + u] !== z[y * F[2] + u]) n++; return n };
      out.train.push([pl, run[0][1] - (F[0] + F[2]), F[0] - run[run.length - 1][1] - len, edge(280), edge(-120 - len)]) }
    for (const [pl, se] of [['garden', 'winter'], ['garden', 'spring'], ['garden', 'autumn'], ['tokyo', 'autumn']]) { let n = 0; for (let t = 0; t < 6; t++) shotOf(pl, ctxOf(pl, 'day', se, { P: true, dt: t * 1700 }), F, ['front']).forEach((c, i) => { if (c >>> 24 && (i % F[2] < 28 || i % F[2] >= F[2] - 28)) n++ }); out.fly[pl + ' ' + se] = n } return out }, BIG.กว้าง);
  for (const [pl, on, off, right, left] of r.train) { assert(on >= 0 && off >= 0, `${pl} รถไฟโผล่หรือหายกลางจอ (ห่างขอบจอ ${on} ${off} ช่อง)`); assert(right > 40 && (left > 40 || pl === 'station'), `${pl} รถไฟไม่วิ่งถึงขอบจอ (พิกเซลที่เห็นในแถบขวา ${right} ซ้าย ${left})`) }
  for (const [se, n] of Object.entries(r.fly)) assert(n >= 6, `${se} ของปลิวไม่ถึงขอบจอ ` + n); assert.deepStrictEqual(p.errors, []);
});
test('ฉากผืนเดียว: หน้าต่างใหญ่กว่าผืน หน้าแรกจริงทุกขนาด (โน้ตบุ๊ก iPad mini ใน Safari จอกว้างพิเศษ จอตั้ง) ภาพเต็มกรอบและน้องไม่เดินเลยผืน', async (b, base) => {
  const p = await newPage(b, { viewport: { width: 1280, height: 600 } }), bad = []; await p.clock.setFixedTime(new Date('2027-01-15T14:00:00')); await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, { ...SEED, tips: { room: 1, station: 1 }, place: { at: 'room', got: ['station'] } }); await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
  for (const at of ['room', 'station']) { await p.evaluate(at => { M.place.at = at; render() }, at); for (const [w, h, over] of [[1280, 600, 1], [1366, 657, 1], [1536, 730, 1], [2560, 1080, 1], [1133, 640, 0], [1080, 1820, 1]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
    const r = await p.evaluate(() => { const e = document.querySelector('.scwide canvas,canvas.scext'), q = e.getBoundingClientRect(), cv = document.getElementById('petcv').getBoundingClientRect(), Z = cv.width / 160, z = PixelCat._t.walk.zone(), D = e.getContext('2d').getImageData(0, 0, e.width, e.height).data; let clear = 0; for (let i = 3; i < D.length; i += 4) if (D[i] < 255) clear++;
      return { clear, big: e.width > 384 || e.height > 220, side: [Math.round(q.left), Math.round(innerWidth - q.right)], zone: z.xl >= PixelWorld.X0 - 4 && z.xr <= PixelWorld.X1 - 44 && z.y1 < PixelWorld.Y1, n: Math.round((cv.left - q.left) / Z) } });
    if (r.clear || !r.zone || over && !r.big || w > h && (r.side[0] > 0 || r.side[1] > 0)) bad.push([at, w + '×' + h, r]) } await snap(p, 'จอตั้ง-' + at) }
  // จอตั้ง คอนบินิ: พื้นที่ต่อเลยผืนลงไปมีแต่พื้น ไม่มีตู้แช่กับตะกร้าของพื้นหน้ากลับหัว (แถวต้องเหมือนฉากหลังล้วนทุกจุด)
  await kit(p); const low = await p.evaluate(() => { M.place.at = 'konbini'; M.place.got = ['station', 'konbini']; render(); return new Promise(r => setTimeout(() => { const e = document.querySelector('canvas.scext'), top = Math.round((document.getElementById('petcv').getBoundingClientRect().top - e.getBoundingClientRect().top) / (e.getBoundingClientRect().width / 160)), y0 = PixelWorld.Y1, h = e.height - top - y0, a = new Uint32Array(e.getContext('2d').getImageData(0, top + y0, 160, h).data.buffer), A = window.ctxOf('konbini', PixelCat.tod(), PixelCat.seasonOf(Date.now()), { at: Date.now() }), z = window.shotOf('konbini', A, [0, -top, 160, e.height], ['back']).slice((top + y0) * 160); r({ h, dif: a.reduce((n, v, i) => n + (v !== z[i]), 0) }) }, 300)) });
  assert(low.h > 40 && low.dif === 0, 'ของพื้นหน้าโผล่ในพื้นที่ต่อ ' + JSON.stringify(low));
  assert.deepStrictEqual(bad, []); assert.deepStrictEqual(p.errors, []);
});

// ---------- เตรียมภาพไว้ก่อนใช้ (PixelWorld.ahead · PixelCat.ahead) ----------
// หนึ่งช่วงต่อหนึ่งจังหวะพัก (ถ่วงเวลาให้เกิน SLICE) ระหว่างพักจอวาดฉากอื่นและสร้างฉากอื่นแทรกได้ · ภาพที่ได้ต้องเท่ากับสร้างรวดเดียวในอีกหน้าหนึ่ง
const HALF = Object.keys(WORLD), hashIn = p => p.evaluate(() => { window.hashOf = (pl, A) => window.shotOf(pl, A, [-53, -22, 266, 142]).reduce((h, v) => (h * 31 + v) >>> 0, 7) });
for (const [k, PL] of [['ชุดแรก', HALF.slice(0, 5)], ['ชุดหลัง', HALF.slice(5)]]) test(`ฉากผืนเดียว: เตรียมภาพไว้ก่อนทีละช่วงได้ภาพเท่าสร้างรวดเดียวทุกพิกเซล (${k}) · ฉากที่จอวาดอยู่ระหว่างนั้นไม่เพี้ยน · ต้องใช้ก่อนเตรียมเสร็จทำต่อให้จบ`, async (b, base) => {
  const z = await fresh(b, base), p = await fresh(b, base); for (const q of [z, p]) { await kit(q); await hashIn(q); }
  const want = await z.evaluate(PL => { const { ctxOf, hashOf } = window; return PL.map((pl, i) => [hashOf(pl, ctxOf(pl, 'night', 'winter', { P: true })), hashOf(PL[(i + 1) % PL.length], ctxOf(PL[(i + 1) % PL.length], 'day', 'summer', { P: true })), hashOf(PL[(i + 2) % PL.length], ctxOf(PL[(i + 2) % PL.length], 'dusk', 'autumn', { P: true }))]) }, PL);
  const r = await p.evaluate(async ([PL, want]) => { PixelCat.unmount(); const K = PixelWorld, { ctxOf, hashOf } = window, out = [];
    for (const [i, pl] of PL.entries()) { const A = ctxOf(pl, 'night', 'winter', { P: true }), o = PL[(i + 1) % PL.length], Ao = ctxOf(o, 'day', 'summer', { P: true }), q = PL[(i + 2) % PL.length], cut = i % 2 ? 6 : 1e9; let parts = 0, done = 0, off = 0, n = 0, at = -1, run = 0, most = 0; if (hashOf(o, Ao) !== want[i][1]) off++;
      K.setView(53, 22, 30); K.scenes[pl].get(A, (id, gen) => K.ahead(id, function* () { const it = gen(); let r; while (!(r = it.next()).done) { parts++; run = at === n ? run + 1 : 1; at = n; most = Math.max(most, run); const t = performance.now(); while (performance.now() - t < 7); yield; } done = 1; return r.value; }));
      for (; !done && parts < cut && n < 900; n++) { K.setView(); const mine = JSON.stringify([K.V, K.env]); await new Promise(r => setTimeout(r, 0)); if (JSON.stringify([K.V, K.env]) !== mine) off++; if (n % 9 === 4 && hashOf(o, Ao) !== want[i][1]) off++; if (n === 12 && hashOf(q, ctxOf(q, 'dusk', 'autumn', { P: true })) !== want[i][2]) off++; }
      const s0 = { ...K.stat }, step = most, same = hashOf(pl, A) === want[i][0]; await new Promise(r => setTimeout(r, 40)); out.push({ pl, parts, step, same, off, now: K.stat.now - s0.now, ahead: K.stat.ahead - s0.ahead, left: cut < 1e9 && !done }); } return out }, [PL, want]);
  r.forEach((q, i) => { assert(q.same, q.pl + ' ภาพที่เตรียมไว้ไม่เท่ากับสร้างรวดเดียว ' + JSON.stringify(q)); assert.strictEqual(q.off, 0, q.pl + ' ฉากที่วาดหรือสร้างแทรกระหว่างเตรียมเพี้ยน ' + JSON.stringify(q)); assert(q.parts >= 8, q.pl + ' ต้องแบ่งงานเป็นช่วงย่อย ' + JSON.stringify(q)); assert.strictEqual(q.step, 1, q.pl + ' ต้องพักให้จอวาดทุกครั้งที่ทำเกิน SLICE ' + JSON.stringify(q)); assert(!q.left, 'งานค้าง ' + JSON.stringify(q)); if (i % 2 === 0) assert.strictEqual(q.now, 0, q.pl + ' เตรียมแล้วต้องไม่สร้างซ้ำ ' + JSON.stringify(q)); });
  assert.deepStrictEqual([...z.errors, ...p.errors], []);
});

const stat = p => p.evaluate(() => ({ ...PixelWorld.stat }));
const homeAt = async (b, clock, meta, viewport = { width: 1180, height: 820 }) => { const p = await newPage(b, { viewport, reduce: false }); if (typeof clock === 'string') await p.clock.setFixedTime(new Date(clock)); else await p.clock.install({ time: new Date(clock.at) }); await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1'); }, { ...SEED, ...meta, pet: { ...SEED.pet, energy: 200, tip: { carry: 1 } } }); return p; };
test('ฉากผืนเดียว: เตรียมฉากตั้งแต่แตะชื่อที่บนแผนที่ ถึงแล้วไม่ต้องสร้างใหม่ · เปิดหน้าแรกสร้างฉากครั้งเดียวในกรอบจริง ทั้ง iPad สองแนวและ iPhone', async (b, base) => {
  for (const [n, viewport] of [['นอน', { width: 1180, height: 820 }], ['ตั้ง', { width: 820, height: 1180 }], ['iPhone', { width: 390, height: 844 }]]) {
    const p = await homeAt(b, '2026-12-10T12:00', { place: { at: 'cafe', got: ['garden', 'cafe'] } }, viewport); await p.goto(base); await p.locator('.scn[data-place="cafe"]').waitFor();
    assert.deepStrictEqual(await stat(p), { now: 1, ahead: 0 }, n + ' เปิดแอปต้องสร้างฉากครั้งเดียว'); assert.strictEqual(await p.evaluate(() => { render(); return document.getElementById('petcv').getContext('2d').getImageData(80, 88, 1, 1).data[3] }), 255, n + ' วาดหน้าใหม่แล้วฉากต้องขึ้นทันที ไม่ว่างรอเฟรมถัดไป'); await p.locator('.scgo').click(); await p.locator('.tmp[data-p="garden"]').click(); await p.locator('.tmi .go').waitFor();
    await p.waitForFunction(() => PixelWorld.stat.ahead === 1, null, { timeout: 8000 }).catch(() => { throw new Error(n + ' แตะชื่อที่แล้วต้องเริ่มเตรียมฉาก') });
    await p.locator('.tmi .go').click(); await p.locator('.tmv').click(); await p.locator('#app .scn[data-place="garden"]').waitFor(); assert.deepStrictEqual(await stat(p), { now: 1, ahead: 1 }, n + ' ถึงแล้วต้องใช้ภาพที่เตรียมไว้'); await snap(p, 'ahead-' + viewport.width);
    // กลับห้อง: ของแต่งที่มีอยู่ต้องอยู่ในภาพที่เตรียมจากนอกห้อง
    if (n === 'นอน') { await p.evaluate(() => PixelCat.ahead('room')); await p.waitForFunction(() => PixelWorld.stat.ahead === 2, null, { timeout: 8000 }); await p.evaluate(() => { const s = plState(); s.at = 'room'; plSave(s); render() }); assert.deepStrictEqual(await stat(p), { now: 1, ahead: 2 }, 'ห้องที่เตรียมไว้ต้องตรงกับห้องจริง'); }
    assert.deepStrictEqual(p.errors, []); await p.context().close(); }
});

test('ฉากผืนเดียว: เตรียมฉากโตเกียวตอนเปิดตู้ขายตั๋ว กดตั๋วแล้วไม่ต้องสร้างใหม่ · ตั๋วที่ยังซื้อไม่ได้ไม่เตรียม', async (b, base) => {
  const p = await homeAt(b, '2026-12-10T12:00', { place: { at: 'station', got: ['station'] } }); await p.goto(base); await p.evaluate(() => staTixView()); await p.waitForTimeout(500); assert.deepStrictEqual(await stat(p), { now: 1, ahead: 0 }, 'ยังล็อกอยู่');
  await p.evaluate(() => { const s = {}; [...N5WV.v, ...N5WV.w].filter(x => x.c === 'คำคุณศัพท์').slice(0, 10).forEach(x => { s[x.k] = { b: 4, d: 1 } }); localStorage.setItem('kv1', JSON.stringify(s)); localStorage.setItem('kw1', JSON.stringify(s)) }); await p.reload(); await p.evaluate(() => staTixView());
  await p.waitForFunction(() => PixelWorld.stat.ahead === 1, null, { timeout: 8000 }).catch(() => { throw new Error('เปิดตู้ขายตั๋วแล้วต้องเริ่มเตรียมฉากโตเกียว') }); await p.getByTestId('sta-dest-tokyo').click(); await p.getByTestId('tko-arrive').waitFor();
  assert.deepStrictEqual(await stat(p), { now: 1, ahead: 1 }, 'ถึงโตเกียวต้องใช้ภาพที่เตรียมไว้'); await snap(p, 'ahead-tokyo'); assert.deepStrictEqual(p.errors, []);
});

test('ฉากผืนเดียว: เตรียมฉากช่วงวันถัดไปก่อนถึงเวลา เปลี่ยนเป็นพลบค่ำแล้วไม่ต้องสร้างใหม่ · ช่วงที่ยังไม่ใกล้เปลี่ยนไม่สร้างเผื่อ', async (b, base) => {
  const p = await homeAt(b, { at: '2026-12-10T16:57:00' }, { place: { at: 'garden', got: ['garden'] } }); await p.goto(base); await p.clock.runFor(400); assert.strictEqual(await p.evaluate(() => PixelCat.tod()), 'day');
  await p.clock.fastForward(21000); await p.clock.runFor(600); assert.deepStrictEqual(await stat(p), { now: 1, ahead: 0 }, '16:57 ยังไม่ใกล้เปลี่ยน');
  await p.clock.fastForward(80000); await p.clock.runFor(600); assert.deepStrictEqual(await stat(p), { now: 1, ahead: 1 }, '16:58:42 ต้องเตรียมฉากพลบค่ำ');
  await p.clock.fastForward(80000); await p.clock.runFor(400); assert.strictEqual(await p.evaluate(() => PixelCat.tod()), 'dusk'); assert.strictEqual((await stat(p)).now, 1, 'เข้าพลบค่ำแล้วต้องใช้ภาพที่เตรียมไว้'); await snap(p, 'ahead-dusk'); assert.deepStrictEqual(p.errors, []);
});

test('ฉากผืนเดียว: ภาพนิ่งของทุกที่วาดได้ไม่ว่าน้องอยู่ที่ไหน (รูปในแชทและโปสการ์ด) · รูปห้องมีของแต่งของเราเหมือนตอนอยู่ห้อง', async (b, base) => {
  const p = await fresh(b, base); const r = await p.evaluate(PL => { const cv = document.createElement('canvas'), at = pl => { document.body.appendChild(cv); PixelCat.mount(cv, { place: pl }); PixelCat.decor(['rug', 'plant']); }, h = pl => { const v = PixelCat.still(pl, { ms: +new Date(2026, 11, 10, 12), td: 'day' }); return new Uint32Array(v.getContext('2d').getImageData(0, 0, 160, 90).data.buffer).reduce((a, v) => (a * 31 + v) >>> 0, 7) }; at('room'); const a = PL.map(h); at('cafe'); const z = PL.map(h); PixelCat.decor([]); const bare = h('room'); PixelCat.unmount(); cv.remove(); return { diff: PL.filter((_, i) => a[i] !== z[i]), deco: bare !== z[PL.indexOf('room')] } }, Object.keys(WORLD));
  assert.deepStrictEqual(r, { diff: [], deco: true }); assert.deepStrictEqual(p.errors, []);
});
