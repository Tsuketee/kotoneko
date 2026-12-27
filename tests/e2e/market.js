// e2e: ตลาดเช้า あさいち หน้าสถานี (เจ้าของเลือกแบบ ก รอบสอง + แถบเวลาเปิดแบบ ค 2026-12-01 · หน้าเทียบ https://claude.ai/artifact/Gz26jpXBA9b3ZZK4A1Vd3H)
// แตะแผงในฉาก (ข้าว ปลาย่าง ผักผลไม้) · ข้าวโรยปลาโอแห้ง 16 · ปลาย่าง 36 Energy (ร้านออนไลน์ 20/45) · เปิด 5:00–12:00 · ของตามฤดูวันละ 3 อย่าง ดูอย่างเดียว
// ปลดล็อกด้วยคำหมวดอาหารและของกิน + อาหาร + ซื้อของและเงิน 10 คำ · อาคารบนแผนที่แทนแปลงว่าง s1
const { assert, test, SEED, snap, newPage, kmeta, poseCat } = require('./harness');

const T = s => new Date('2026-12-01T' + s).getTime();
async function open(b, base, { pet = {}, at = 'market', got = ['market'], tips = { market: 1 }, time = T('07:30:00') } = {}) {
  const p = await newPage(b);
  await p.clock.install({ time });
  await p.addInitScript(([seed, pet, at, got, tips]) => {
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, tips, place: { at, got }, pet: { ...seed.pet, food: {}, coat: 'orange', energy: 80, ...pet } }));
  }, [SEED, pet, at, got, tips]);
  await p.goto(base);
  await p.evaluate(() => PixelCat._t.setBox(false));
  return p;
}
// แตะแผงในฉาก: ย้ายแมวออกจากจุดนั้นก่อน (แมวบังของ = แตะแมว) แล้วคลิกกลางกรอบบนผืนผ้าใบ
const tap = async (p, id) => { const [cx, cy] = await p.evaluate(id => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.market[id], mx = x + w / 2; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: mx > 80 ? 0 : 110, ey: 0, then: null, tr: null, tk: null });
  const r = document.getElementById('petcv').getBoundingClientRect(); return [r.left + mx / 160 * r.width, r.top + (y + h / 2) / 90 * r.height]; }, id); await p.mouse.click(cx, cy); };
// จำนวนจุดสีผ้าใบคลุมแผง (ฟ้า) ในกรอบแตะแผงผัก หลังวาดเฟรมล่าสุด
const tarpPx = p => p.evaluate(() => { const c = document.getElementById('petcv'), D = c.getContext('2d').getImageData(...PixelCat._t.SPOTS.market.veg).data; let n = 0; for (let i = 0; i < D.length; i += 4) if (D[i + 2] > 130 && D[i + 2] - D[i] > 60 && D[i + 1] - D[i] > 20) n++; return n });

test('ตลาดเช้า: สถานที่ใหม่หน้าสถานี ปลดล็อกด้วยคำหมวดอาหารและของกิน + อาหาร + ซื้อของและเงิน 10 คำ · อาคารบนแผนที่แทนแปลงว่าง s1 · ฉากพิกเซลกลางวัน/กลางคืน', async (b, base) => {
  const p = await open(b, base, { got: [], at: 'room' });
  const o = await p.evaluate(() => { const q = PLACES.find(x => x.id === 'market'); return q && { n: q.n, jp: q.jp, cats: q.unlock.cats, need: q.unlock.n, site: !!TownMap.SITE.market, lot: TownMap.LOTS.some(l => l.id === 's1'), scene: PixelCat.places.includes('market') }; });
  assert.deepStrictEqual(o, { n: 'ตลาดเช้า', jp: 'あさいち', cats: ['อาหารและของกิน', 'อาหาร', 'ซื้อของและเงิน'], need: 10, site: true, lot: false, scene: true });
  const q = await open(b, base);
  const sc = await q.evaluate(() => { const T = PixelCat._t; return ['light', 'dark'].map(tm => T.sceneBg(tm).toDataURL()); });
  assert.notStrictEqual(sc[0], sc[1], 'กลางวันกับกลางคืนต่างกัน');
  await snap(q, 'scene');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ตลาดเช้า: แตะแผงในฉาก (ข้าว ปลาย่าง ผักผลไม้) เปิดหน้าต่างแผงนั้นเลย · มาครั้งแรกป้ายชื่อขึ้นเอง · ปุ่ม ? · อยู่ที่อื่นไม่มีปุ่ม ?', async (b, base) => {
  const p = await open(b, base, { tips: {} });
  assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('[data-testid^="mkt-lab-"]')].map(e => e.dataset.testid.slice(8) + ':' + e.textContent)),
    ['rice:ข้าวโรยปลาโอ', 'fish:ปลาย่าง', 'veg:ผักผลไม้ตามฤดู']);
  await snap(p, 'scene-labels');
  await p.clock.runFor(4100);
  assert.strictEqual(await p.locator('[data-testid^="mkt-lab-"]').count(), 0, 'ป้ายหายใน 4 วินาที');
  await p.getByTestId('mkt-hint').click();
  assert(await p.getByTestId('mkt-lab-veg').isVisible(), 'แตะ ? แล้วป้ายขึ้น');
  for (const [id, want] of [['rice', 'ข้าวโรยปลาโอแห้ง'], ['fish', 'ปลาย่าง'], ['veg', 'ของสดฤดูหนาววันนี้']]) {
    await tap(p, id); await p.getByTestId('market').waitFor();
    const tx = await p.getByTestId('market').innerText();
    assert(tx.includes(want) && !/฿|บาท|THB/.test(tx), id + ': ' + tx);
    assert.strictEqual(await p.locator('[data-testid="market"] canvas.mkt-dish, [data-testid="market"] .mkt-vc img').count() > 0, true, id + ' มีภาพอาหาร');
    await p.getByTestId('mkt-close').click();
    assert.strictEqual(await p.getByTestId('market').count(), 0, id + ' ปิดแล้ว');
  }
  const q = await open(b, base, { at: 'room' });
  assert.strictEqual(await q.getByTestId('mkt-hint').count(), 0, 'อยู่ห้องไม่มีปุ่ม ? ของตลาดเช้า');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ตลาดเช้า: ข้าวโรยปลาโอแห้ง 16 · ปลาย่าง 36 Energy (ร้านออนไลน์ 20/45) · ซื้อแล้วเข้าตู้กับข้าว · Energy ไม่พอ / ตู้เต็มซื้อไม่ได้', async (b, base) => {
  const p = await open(b, base, { pet: { energy: 40, food: { fish: 9 } } });
  assert.deepStrictEqual(await p.evaluate(() => ['katsuo', 'fish'].map(k => { const f = FOOD.find(x => x.k === k); return [f.map, f.me, f.e, f.mjp]; })), [['market', 16, 20, 'ねこまんま'], ['market', 36, 45, 'やきざかな']]);
  await tap(p, 'rice'); await p.getByTestId('market').waitFor();
  assert.strictEqual(await p.getByTestId('mkt-price').innerText(), '16');
  await snap(p, 'rice');
  await p.getByTestId('mkt-buy-katsuo').click();
  let m = await kmeta(p); assert.strictEqual(m.pet.energy, 24); assert.strictEqual(m.pet.food.katsuo, 1);
  assert((await p.getByTestId('market').innerText()).includes('ในตู้กับข้าว 1'), 'บอกจำนวนในตู้');
  await p.getByTestId('mkt-close').click();
  await tap(p, 'fish'); await p.getByTestId('market').waitFor();
  assert.strictEqual(await p.getByTestId('mkt-price').innerText(), '36');
  assert(await p.getByTestId('mkt-buy-fish').isDisabled(), 'ปลาย่างตู้เต็ม');
  assert((await p.getByTestId('mkt-buy-fish').innerText()).includes('ตู้เต็ม'));
  await snap(p, 'fish');
  const q = await open(b, base, { pet: { energy: 10 } });
  await tap(q, 'fish'); await q.getByTestId('market').waitFor();
  assert(await q.getByTestId('mkt-buy-fish').isDisabled(), 'Energy ไม่พอ');
  assert((await q.getByTestId('mkt-buy-fish').innerText()).includes('Energy ไม่พอ'));
  await q.getByTestId('mkt-buy-fish').click({ force: true });
  m = await kmeta(q); assert.strictEqual(m.pet.energy, 10, 'กดไม่ได้ Energy ไม่ลด'); assert.strictEqual((m.pet.food || {}).fish, undefined);
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ตลาดเช้า: เปิด 5:00–12:00 · แถบเวลา 24 ชม. (ช่วงเปิด เส้นตอนนี้ ปิดในอีก) ในหน้าต่างทุกแผง · นอกเวลาแผงคลุมผ้า ซื้อไม่ได้ บอกเวลาเปิดครั้งหน้า', async (b, base) => {
  const p = await open(b, base);
  for (const id of ['rice', 'fish', 'veg']) {
    await tap(p, id); await p.getByTestId('market').waitFor();
    const tl = await p.evaluate(() => { const g = s => parseFloat(document.querySelector('[data-testid="' + s + '"]').style.left); return { open: g('mkt-tl-open'), w: parseFloat(document.querySelector('[data-testid="mkt-tl-open"]').style.width), now: g('mkt-tl-now'), tx: document.querySelector('[data-testid="mkt-hours"]').innerText }; });
    assert.strictEqual(Math.round(tl.open * 100), Math.round(5 / 24 * 1e4), id + ' เริ่มเปิด 5:00');
    assert.strictEqual(Math.round(tl.w * 100), Math.round(7 / 24 * 1e4), id + ' เปิด 7 ชั่วโมง');
    assert.strictEqual(Math.round(tl.now * 100), Math.round(7.5 / 24 * 1e4), id + ' ตอนนี้ 7:30');
    assert(tl.tx.includes('ตอนนี้ 7:30') && tl.tx.includes('ปิดในอีก 4 ชม. 30 นาที'), id + ': ' + tl.tx);
    if (id === 'rice') await snap(p, 'hours');
    await p.getByTestId('mkt-close').click();
  }
  await poseCat(p, { x: 0 });
  await p.clock.runFor(200);
  assert(await tarpPx(p) < 60, 'เปิดอยู่ไม่มีผ้าใบคลุมแผงผัก ' + await tarpPx(p));
  const q = await open(b, base, { time: T('15:00:00'), pet: { energy: 80 } });
  await poseCat(q, { x: 0 });
  await q.clock.runFor(200);
  assert(await tarpPx(q) > 500, 'ปิดแล้วผ้าใบฟ้าคลุมแผงผัก ' + await tarpPx(q));
  await snap(q, 'closed');
  await tap(q, 'rice'); await q.getByTestId('market').waitFor();
  assert(await q.getByTestId('mkt-buy-katsuo').isDisabled(), 'ปิดแล้วซื้อไม่ได้');
  const tx = await q.getByTestId('market').innerText();
  assert(tx.includes('ปิดแล้ว') && tx.includes('เปิดอีกใน 14 ชม. 0 นาที'), tx);
  await q.getByTestId('mkt-buy-katsuo').click({ force: true });
  assert.strictEqual((await kmeta(q)).pet.energy, 80, 'ปิดแล้ว Energy ไม่ลด');
  await snap(q, 'closed-rice');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ตลาดเช้า: ของตามฤดูวันละ 3 อย่าง สุ่มตามวันที่ (ทั้งวันเหมือนเดิม) ตามฤดูของเดือน · ดูอย่างเดียวไม่มีปุ่มซื้อ · ไม่มีอาหารที่แมวกินไม่ได้ · ชื่อเขียนคะนะ', async (b, base) => {
  const p = await open(b, base);
  // ชื่อของในแอป (mktToday · MKT_VEG ใน js/market.js) อ่านผ่านสตริงในหน้า เพราะ test นี้เขียนก่อนมีไฟล์แอป
  const r = await p.evaluate(`(() => { const at = s => new Date(s).getTime(), k = ms => mktToday(ms).map(v => v.k);
    return { a: k(at('2026-12-01T05:10:00')), b: k(at('2026-12-01T11:50:00')), c: k(at('2026-12-02T07:00:00')), jun: k(at('2026-06-10T07:00:00')), all: MKT_VEG, days: Array.from({ length: 14 }, (_, i) => k(at('2026-12-01T07:00:00') + i * 864e5).join()) }; })()`);
  assert.deepStrictEqual(r.a, r.b, 'วันเดียวกันได้ชุดเดียวกัน');
  assert.strictEqual(r.a.length, 3); assert.strictEqual(new Set(r.a).size, 3, 'ไม่ซ้ำกันในวันเดียว');
  assert(new Set(r.days).size > 3, 'เปลี่ยนตามวัน ' + r.days.join(' / '));
  const sea = s => r.all[s].map(v => v[0]); // แถว [รหัส, คะนะ, ไทย, ทรง, สี]
  assert(r.a.every(k => sea('winter').includes(k)) && r.c.every(k => sea('winter').includes(k)), 'ธันวาคม = ฤดูหนาว');
  assert(r.jun.every(k => sea('summer').includes(k)), 'มิถุนายน = ฤดูร้อน');
  const names = Object.values(r.all).flat().map(v => ({ k: v[0], jp: v[1] }));
  names.forEach(v => assert(!/[\p{Script=Han}]/u.test(v.jp), 'คะนะ ' + v.jp));
  const bad = ['ねぎ', 'にんにく', 'にら', 'らっきょう', 'ぶどう', 'さしみ'], badWord = ['いか', 'たこ', 'えび', 'かに', 'かき貝']; // คำสั้นตรวจทั้งคำ (すいか ไม่ใช่ いか)
  names.forEach(v => assert(!bad.some(x => v.jp.includes(x)) && !badWord.includes(v.jp), 'ห้ามมี ' + v.jp));
  await tap(p, 'veg'); await p.getByTestId('market').waitFor();
  assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('[data-testid^="mkt-veg-"]')].map(e => e.dataset.testid.slice(8))), r.a);
  assert.strictEqual(await p.locator('[data-testid="market"] [data-testid^="mkt-buy-"]').count(), 0, 'ของตามฤดูไม่มีปุ่มซื้อ');
  assert((await p.getByTestId('market').innerText()).includes('ดูอย่างเดียว'));
  await snap(p, 'veg');
  assert.deepStrictEqual(p.errors, []);
});

test('ตลาดเช้า: ฉาก ของที่แตะได้วาดอยู่ในกรอบแตะของมัน · ปิดแล้วของบนแผงหายไปใต้ผ้า · ของบนกระจาดเปลี่ยนตามวันและเหมือนเดิมทั้งวัน · อีกากลับรังตอนพลบค่ำ นกกระจอกตอนเช้า', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const T = PixelCat._t, S = T.SPOTS.market, D = '2026-06-10T';
    const cnt = (g, [x, y, w, h], hit) => { const d = g.getImageData(x, y, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (hit(d[i], d[i + 1], d[i + 2])) n++; return n };
    const WHITE = (r, g, b) => r > 236 && g > 230 && b > 215, GOLD = (r, g, b) => r > 170 && g > 90 && g < 190 && b < 110 && r - b > 90, GREEN = (r, g, b) => g > 110 && g - r > 25 && g - b > 25, EMBER = (r, g, b) => r > 215 && g > 180 && b < 130;
    const at = t => { T.setNow(new Date(t).getTime()); return T.sceneBg('light').getContext('2d') }, side = (g, [x, y, w, h], hit) => (x > 2 ? cnt(g, [x - 2, y + 8, 1, h - 8], hit) : 0) + (x + w + 1 < 160 ? cnt(g, [x + w + 1, y + 8, 1, h - 8], hit) : 0);
    const o = at(D + '07:30:00'), c = at(D + '15:00:00'), out = { ข้าวในถัง: [cnt(o, [3, 44, 16, 6], WHITE), 0, cnt(c, [3, 44, 16, 6], WHITE)], ปลาย่าง: [cnt(o, S.fish, GOLD), side(o, S.fish, GOLD), 0], ถ่านในเตา: [cnt(o, S.fish, EMBER), side(o, S.fish, EMBER), cnt(c, S.fish, EMBER)], ผัก: [cnt(o, S.veg, GREEN), side(o, S.veg, GREEN), 0] };
    const pic = t => { const d = at(t).getImageData(...S.veg).data; let h = 0; for (let i = 0; i < d.length; i++) h = (h * 31 + d[i]) | 0; return h };
    const W = PixelWorld.scenes.market, fly = (td, hr, birds) => { let n = 0; for (let k = 0; k < 46; k += 1.5) { const v = document.createElement('canvas'); v.width = 160; v.height = 122; const g = v.getContext('2d', { willReadFrequently: true }), ms = new Date(D + hr).getTime() + k * 1000, A = { ms, d: new Date(ms), td, se: 'summer', P: true, snow: 0, moon: null }; A.ev = W.ev(A); g.translate(0, 32); PixelWorld.setView(0, 32, 0); W.back(g, A); const d = g.getImageData(0, 0, 160, 60).data; for (let i = 0; i < d.length; i += 4) if ((d[i] << 16 | d[i + 1] << 8 | d[i + 2]) === birds) n++ } return n };
    const res = { out, same: pic(D + '05:10:00') === pic(D + '09:50:00'), days: new Set(['08', '09', '10', '11', '12', '13'].map(x => pic(`2026-06-${x}T08:00:00`))).size, crow: [fly('dusk', '18:00:00', 0x2c2148), fly('day', '14:00:00', 0x2c2148)] };
    const sp = A => { const v = document.createElement('canvas'); v.width = 160; v.height = 90; const g = v.getContext('2d'); PixelWorld.setView(); W.back(g, A); return g.getImageData(0, 14, 160, 15).data }, base = { d: new Date(D + '08:00:00'), ms: +new Date(D + '08:00:00'), td: 'day', se: 'summer', P: false, snow: 0, moon: null }, am = W.ev(base), a = sp({ ...base, ev: am }), z = sp({ ...base, ev: am.replace('+am', '') }); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) > 60) n++; res.sparrow = n; T.setNow(null); return res });
  for (const [k, min] of Object.entries({ ข้าวในถัง: 30, ปลาย่าง: 120, ถ่านในเตา: 20, ผัก: 150 })) assert(r.out[k][0] >= min && r.out[k][1] === 0, `${k} ต้องอยู่ในกรอบแตะของมัน ` + JSON.stringify(r.out));
  assert(r.out['ข้าวในถัง'][2] < 10 && r.out['ถ่านในเตา'][2] === 0, 'ปิดแล้วไม่เห็นข้าวและไฟในเตา ' + JSON.stringify(r.out));
  assert(r.same, 'ของบนแผงผักเหมือนเดิมทั้งวัน'); assert(r.days >= 5, 'ของบนแผงผักเปลี่ยนตามวัน ' + r.days);
  assert(r.crow[0] > 20 && r.crow[1] === 0, 'อีกาบินเฉพาะพลบค่ำ ' + r.crow); assert(r.sparrow >= 20, 'นกกระจอกเกาะกันสาดตอนเช้า ' + r.sparrow);
  assert.deepStrictEqual(p.errors, []);
});

test('ตลาดเช้า: ปลดล็อกแล้วข้าวโรยปลาโอแห้งกับปลาย่างออกจากหมวดของเดิมในร้านออนไลน์ · ปลดล็อกครบสถานี ออนเซ็น ตลาดเช้า หมวดของเดิมไม่เหลืออาหาร · ยังไม่ปลดล็อกยังอยู่ในร้าน', async (b, base) => {
  const p = await open(b, base, { at: 'room', got: ['station', 'onsen', 'market'] });
  await p.getByTestId('nav-shop').click(); await p.getByTestId('shop-tab-old').click();
  assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('[data-testid^="food-item-"]')].map(e => e.dataset.testid)), [], 'ของเดิมไม่เหลืออาหาร');
  const q = await open(b, base, { at: 'room', got: [] });
  await q.getByTestId('nav-shop').click(); await q.getByTestId('shop-tab-old').click();
  for (const k of ['katsuo', 'fish']) assert.strictEqual(await q.getByTestId('food-item-' + k).count(), 1, 'ยังไม่ปลดล็อกตลาดเช้า ' + k);
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});
