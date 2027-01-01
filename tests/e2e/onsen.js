// e2e: ออนเซ็นบนเขา (เจ้าของเลือกแบบ ข 2026-12-01 · หน้าเทียบ https://claude.ai/artifact/WVb4Sj2jZcZx11EYFfFT3r)
// แตะของในฉากแบบศาลเจ้า (มุมสัตว์เลี้ยง ตู้นมขวด แผงดังโงะ บ่อแช่เท้า) · ทำความสะอาดแบบลงมือเอง: จ่าย 20 โคบัง → ลากแปรงปัดฝุ่นออกทีละจุด → ผ้าอุ่น → เงางาม สนิท +5
// ความสกปรก (M.pet.cl = เวลาทำความสะอาดล่าสุด): เต็มใน 3 วัน · เริ่มนับหลังปลดล็อกออนเซ็น · เฉพาะแมว · เกินครึ่งเห็นฝุ่นบนขน · ทำความสะอาดได้เมื่อเห็นฝุ่นแล้ว · ไม่ลงโทษ
// นมอุ่นๆ 12 · ดังโงะ 16 Energy (ร้านออนไลน์ 15/20) ออกจากหมวดของเดิมเมื่อปลดล็อกออนเซ็น · บ่อแช่เท้าฟรี ไม่ช่วยทำความสะอาด
const { assert, test, SEED, snap, newPage, kmeta, rich } = require('./harness');

const DAY = 864e5, NOW = new Date('2026-12-01T10:00:00').getTime();
async function open(b, base, { pet = {}, meta = {}, at = 'onsen', got = ['onsen'], dirt = 80, tips = { onsen: 1 }, reduce } = {}) {
  const p = await newPage(b, { clock: NOW, reduce });
  const cl = dirt == null ? undefined : NOW - dirt / 100 * 3 * DAY;
  await p.addInitScript(([seed, pet, meta, at, got, cl, tips]) => {
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, tips, ...meta, place: { at, got }, pet: { ...seed.pet, food: {}, coat: 'orange', ...(cl == null ? {} : { cl }), ...pet } }));
  }, [SEED, pet, meta, at, got, cl, tips]);
  await p.goto(base);
  await p.evaluate(() => PixelCat._t.setBox(false));
  return p;
}
const bal = async p => (await kmeta(p)).kbl.reduce((a, r) => a + r[1], 0);
const clean = async p => +(await p.getByTestId('pet-clean').getAttribute('aria-valuenow'));
// แตะของในฉาก: ย้ายแมวออกจากจุดนั้นก่อน (แมวบังของ = แตะแมว) แล้วคลิกกลางกรอบบนผืนผ้าใบ
const tap = async (p, id) => { const [cx, cy] = await p.evaluate(id => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.onsen[id], mx = x + w / 2; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: mx > 80 ? 0 : 110, ey: 0, then: null, tr: null, tk: null });
  const r = document.getElementById('petcv').getBoundingClientRect(); return [r.left + mx / 160 * r.width, r.top + (y + h / 2) / 90 * r.height]; }, id); await p.mouse.click(cx, cy); };
// จุดฝุ่นสีเทาบนผืนผ้าใบ (สีฝุ่นไม่มีที่อื่นในฉาก)
const dustPx = (p, sel) => p.evaluate(sel => { const c = document.querySelector(sel), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, D = PixelCat._t.FUR_DUST.map(h => h.slice(1).match(/../g).map(x => parseInt(x, 16)).join());
  let n = 0; for (let i = 0; i < d.length; i += 4) if (D.includes([d[i], d[i + 1], d[i + 2]].join())) n++; return n; }, sel);
// ลากแปรงผ่านจุดฝุ่นที่เหลือทุกจุดบนแมวตัวใหญ่ (จุดเป็นพิกัดบนตาราง 48×48 ของภาพแมว)
async function brush(p, upto = Infinity) {
  const pts = await p.evaluate(() => window.onsPts()), r = await p.getByTestId('ons-cat').boundingBox(), at = ([x, y]) => [r.x + (x + .5) / 48 * r.width, r.y + (y + .5) / 48 * r.height];
  await p.mouse.move(...at(pts[0])); await p.mouse.down();
  for (const q of pts.slice(0, upto)) await p.mouse.move(...at(q), { steps: 3 });
  await p.mouse.up();
}

test('ออนเซ็น: สถานที่ใหม่บนเขา ปลดล็อกด้วยคำหมวดร่างกาย + ธรรมชาติ 10 คำ · อาคารบนแผนที่เมืองแทนแปลงว่าง s2 · ฉากพิกเซลกลางวัน/กลางคืน', async (b, base) => {
  const p = await open(b, base, { got: [], at: 'room', dirt: null });
  const o = await p.evaluate(() => { const q = PLACES.find(x => x.id === 'onsen'); return q && { n: q.n, cats: q.unlock.cats, need: q.unlock.n, site: !!TownMap.SITE.onsen, lot: TownMap.LOTS.some(l => l.id === 's2'), scene: PixelCat.places.includes('onsen') }; });
  assert.deepStrictEqual(o, { n: 'ออนเซ็นบนเขา', cats: ['ร่างกาย', 'ธรรมชาติ'], need: 10, site: true, lot: false, scene: true });
  const q = await open(b, base);
  const sc = await q.evaluate(() => { const T = PixelCat._t; return ['light', 'dark'].map(tm => T.sceneBg(tm).toDataURL()); });
  assert.notStrictEqual(sc[0], sc[1], 'กลางวันกับกลางคืนต่างกัน');
  await snap(q, 'scene');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ออนเซ็น: แตะของในฉาก (มุมสัตว์เลี้ยง ตู้นมขวด ดังโงะ) เปิดได้เลย · มาครั้งแรกป้ายชื่อขึ้นเอง · ปุ่ม ? · อยู่ที่อื่นไม่มีปุ่ม ?', async (b, base) => {
  const p = await open(b, base, { tips: {} });
  assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('[data-testid^="ons-lab-"]')].map(e => e.dataset.testid.slice(8) + ':' + e.textContent)),
    ['pet:มุมสัตว์เลี้ยง', 'milk:ตู้นมขวด', 'dango:ดังโงะ', 'foot:บ่อแช่เท้า', 'tix:ตู้ขายตั๋ว']);
  await snap(p, 'scene-labels');
  await p.clock.runFor(4100);
  assert.strictEqual(await p.locator('[data-testid^="ons-lab-"]').count(), 0, 'ป้ายหายใน 4 วินาที');
  await p.getByTestId('ons-hint').click();
  assert(await p.getByTestId('ons-lab-foot').isVisible(), 'แตะ ? แล้วป้ายขึ้น');
  for (const [id, want] of [['pet', 'มุมสัตว์เลี้ยง'], ['milk', 'ตู้นมขวด'], ['dango', 'แผงย่างดังโงะ']]) {
    await tap(p, id); await p.getByTestId('onsen').waitFor();
    const tx = await p.getByTestId('onsen').innerText();
    assert(tx.includes(want) && !/฿|บาท|THB/.test(tx), id + ': ' + tx);
    await p.getByTestId('ons-close').click();
    assert.strictEqual(await p.getByTestId('onsen').count(), 0, id + ' ปิดแล้ว');
  }
  // ของที่แตะได้วาดอยู่ในกรอบแตะของมัน: [จุดสีเฉพาะของสิ่งนั้นในกรอบ, ในคอลัมน์ที่ชิดนอกกรอบสองข้าง]
  const seen = await p.evaluate(() => { const T = PixelCat._t, S = T.SPOTS.onsen; T.setSeason('summer'); const g = T.sceneBg('light').getContext('2d'), cnt = (x, y, w, h, hit) => { const d = g.getImageData(x, y, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (hit(d[i], d[i + 1], d[i + 2])) n++; return n };
    const near = ([x, y, w, h], hit) => [cnt(x, y, w, h, hit), cnt(x - 2, y, 1, h, hit) + (x + w + 1 < 160 ? cnt(x + w + 1, y, 1, h, hit) : 0)];
    const out = { น้ำในบ่อ: near(S.foot, (r, g, b) => g > 180 && b > 180 && r < 170), จอตู้ตั๋ว: near(S.tix, (r, g, b) => g > r + 20 && g > b + 14 && g < 150 && r < 110), หัวตู้นม: near(S.milk, (r, g, b) => r > 215 && g < 100 && b < 80), ลูกดังโงะเขียว: near(S.dango, (r, g, b) => g > 170 && r < 190 && b < 140), ป้ายอุ้งเท้า: [near(S.pet, (r, g, b) => r > 215 && g > 100 && g < 190 && b < 125)[0], 0] }; T.setSeason(null); return out });
  for (const [k, min] of Object.entries({ น้ำในบ่อ: 60, จอตู้ตั๋ว: 20, หัวตู้นม: 25, ลูกดังโงะเขียว: 9, ป้ายอุ้งเท้า: 60 })) assert(seen[k][0] >= min && seen[k][1] === 0, `${k} ต้องอยู่ในกรอบแตะของมัน ` + JSON.stringify(seen));
  const q = await open(b, base, { at: 'room' });
  assert.strictEqual(await q.getByTestId('ons-hint').count(), 0, 'อยู่ห้องไม่มีปุ่ม ? ของออนเซ็น');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ออนเซ็น: ความสะอาดในหน้าแรก เต็มใน 3 วัน · ยังไม่ปลดล็อกไม่มีหลอดและไม่นับ · ปลดล็อกแล้วเริ่มนับจากวันนั้น · เฉพาะแมว · เกินครึ่งเห็นฝุ่นบนขน · ไม่ลงโทษ', async (b, base) => {
  const p = await open(b, base, { dirt: 50 });
  assert.strictEqual(await clean(p), 50, 'ผ่านไปวันครึ่ง สะอาด 50');
  assert(await dustPx(p, '#petcv') > 0, 'สกปรกครึ่งหนึ่ง เห็นฝุ่นบนขน');
  await snap(p, 'home-dusty');
  await p.clock.setSystemTime(NOW + 3 * DAY);
  await p.evaluate(() => render());
  assert.strictEqual(await clean(p), 0, 'ครบ 3 วันขึ้นไป สะอาด 0 ไม่ติดลบ');
  const m = await kmeta(p); assert.strictEqual(m.pet.bond, 0, 'ความสนิทไม่ลด'); assert.strictEqual(m.kbl === undefined || m.kbl.length === 0, true, 'ไม่เสียโคบัง');
  const q = await open(b, base, { dirt: 10 });
  assert.strictEqual(await clean(q), 90); assert.strictEqual(await dustPx(q, '#petcv'), 0, 'ยังไม่ถึงครึ่ง ไม่มีฝุ่น');
  const r = await open(b, base, { got: [], at: 'room', dirt: null });
  assert.strictEqual(await r.getByTestId('pet-clean').count(), 0, 'ยังไม่ปลดล็อกออนเซ็น ไม่มีหลอด');
  assert.strictEqual((await kmeta(r)).pet.cl, undefined, 'ยังไม่ปลดล็อก ไม่เริ่มนับ');
  const s = await open(b, base, { dirt: null });
  assert.strictEqual(await clean(s), 100, 'ปลดล็อกแล้วครั้งแรก เริ่มสะอาด 100');
  const cl0 = (await kmeta(s)).pet.cl; assert(cl0 >= NOW && cl0 - NOW < 60000, 'เริ่มนับจากตอนนี้: ' + (cl0 - NOW) + ' ms');
  const t = await open(b, base, { pet: { sp: 1 } });
  assert.strictEqual(await t.getByTestId('pet-clean').count(), 0, 'กระต่ายไม่มีหลอดความสะอาด');
  assert.deepStrictEqual([...p.errors, ...q.errors, ...r.errors, ...s.errors, ...t.errors], []);
});

test('ออนเซ็น: มุมสัตว์เลี้ยง (แบบ ข) จ่าย 20 โคบัง → ลากแปรงปัดฝุ่นออกทีละจุด → ผ้าอุ่น → เงางาม สนิท +5 · ปิดกลางทางกลับมาแปรงต่อไม่ต้องจ่ายซ้ำ · โคบังไม่พอบอกขาดเท่าไร · ยังสะอาดอยู่จ่ายไม่ได้', async (b, base) => {
  const p = await open(b, base, { meta: rich(100), pet: { bond: 10 } });
  await tap(p, 'pet'); await p.getByTestId('onsen').waitFor();
  assert(await dustPx(p, '[data-testid="ons-cat"]') > 0, 'เห็นฝุ่นบนแมวตัวใหญ่ก่อนจ่าย');
  assert((await p.getByTestId('ons-pay').innerText()).includes('20'));
  await snap(p, 'pet-before');
  await p.getByTestId('ons-pay').click();
  assert.strictEqual(await bal(p), 80, 'จ่าย 20 โคบัง');
  const n0 = (await p.evaluate(() => window.onsPts())).length;
  assert(n0 >= 5, 'มีฝุ่นให้ปัดอย่างน้อย 5 จุด: ' + n0);
  assert(await p.getByTestId('ons-next').isDisabled(), 'ยังปัดไม่หมด ไปต่อไม่ได้');
  await brush(p, 2);
  const n1 = (await p.evaluate(() => window.onsPts())).length;
  assert(n1 < n0, 'ลากแปรงแล้วฝุ่นลดลง ' + n0 + ' → ' + n1);
  assert((await p.getByTestId('ons-left').innerText()).includes(String(n1)));
  await snap(p, 'pet-brushing');
  // ปิดกลางทาง: เปิดใหม่ไม่ต้องจ่ายซ้ำ แปรงต่อจากเดิม
  await p.getByTestId('ons-close').click();
  await tap(p, 'pet'); await p.getByTestId('onsen').waitFor();
  assert.strictEqual(await p.getByTestId('ons-pay').count(), 0, 'จ่ายแล้วไม่ต้องจ่ายซ้ำ');
  assert.strictEqual(await bal(p), 80);
  await brush(p);
  assert.strictEqual((await p.evaluate(() => window.onsPts())).length, 0, 'ปัดฝุ่นหมดแล้ว');
  await p.getByTestId('ons-next').click();
  await p.getByTestId('ons-towel').click();
  await p.getByTestId('ons-done').waitFor();
  await snap(p, 'pet-done');
  // ผ้าอุ่นห่อใต้คาง: ขอบบนสุดของผ้า (รวมที่เอียง) อยู่ต่ำกว่าปากแมว
  const wrap = await p.evaluate(() => { const c = document.querySelector('.onscat').getBoundingClientRect(), w = document.querySelector('.onswrap').getBoundingClientRect(), mouth = Math.max(...PixelCat._t.POSES.sit(0).decals.filter(d => d[3] === 'm').map(d => d[1])) + 1; return { top: (w.top - c.top) / c.height * 48, mouth, bottom: (w.bottom - c.top) / c.height * 48 }; });
  assert(wrap.top > wrap.mouth && wrap.bottom < 48, 'ผ้าอุ่นบังปากแมว (แถวพิกเซล) ' + JSON.stringify(wrap));
  const m = await kmeta(p);
  assert.strictEqual(m.pet.bond, 15, 'สนิท +5'); const t1 = await p.evaluate(() => Date.now()); assert(m.pet.cl <= t1 && t1 - m.pet.cl < 60000, 'เวลาทำความสะอาดล่าสุด = ตอนกดผ้าอุ่น'); assert.strictEqual(m.onsP, undefined, 'ไม่ค้างสถานะจ่ายแล้ว');
  assert(m.kbl.some(r => /^onsen:/.test(r[0]) && r[1] === -20), 'สมุดโคบังมีรายการออนเซ็น');
  await p.getByTestId('ons-close').click();
  assert.strictEqual(await clean(p), 100, 'กลับหน้าแรก สะอาด 100');
  assert.strictEqual(await dustPx(p, '#petcv'), 0, 'ฝุ่นหายจากแมวในฉาก');
  // ยังสะอาดอยู่ (ไม่เห็นฝุ่น) จ่ายไม่ได้
  await tap(p, 'pet'); await p.getByTestId('onsen').waitFor();
  assert(await p.getByTestId('ons-pay').isDisabled(), 'ยังสะอาดอยู่ จ่ายไม่ได้');
  assert((await p.getByTestId('onsen').innerText()).includes('ยังสะอาด'));
  // โคบังไม่พอ
  const q = await open(b, base, { meta: rich(12) });
  await tap(q, 'pet'); await q.getByTestId('onsen').waitFor();
  assert(await q.getByTestId('ons-pay').isDisabled(), 'โคบังไม่พอ จ่ายไม่ได้');
  assert((await q.getByTestId('onsen').innerText()).includes('ขาดอีก 8'));
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ออนเซ็น: ตู้นมขวด นมอุ่นๆ 12 Energy · แผงย่างดังโงะ ดังโงะ 16 Energy · ซื้อแล้วเข้าตู้กับข้าว · Energy ไม่พอ / ตู้เต็มซื้อไม่ได้', async (b, base) => {
  const p = await open(b, base, { pet: { energy: 30, food: { dango: 9 } } });
  await tap(p, 'milk'); await p.getByTestId('onsen').waitFor();
  assert.strictEqual((await p.getByTestId('ons-price').innerText()).trim(), '12');
  await snap(p, 'milk');
  await p.getByTestId('ons-buy-milk').click();
  let m = await kmeta(p); assert.strictEqual(m.pet.energy, 18); assert.strictEqual(m.pet.food.milk, 1);
  await p.getByTestId('ons-close').click();
  await tap(p, 'dango'); await p.getByTestId('onsen').waitFor();
  assert.strictEqual((await p.getByTestId('ons-price').innerText()).trim(), '16');
  assert(await p.getByTestId('ons-buy-dango').isDisabled(), 'ดังโงะตู้เต็ม');
  assert((await p.getByTestId('ons-buy-dango').innerText()).includes('ตู้เต็ม'));
  await snap(p, 'dango');
  await p.getByTestId('ons-close').click();
  const q = await open(b, base, { pet: { energy: 10 } });
  await tap(q, 'milk'); await q.getByTestId('onsen').waitFor();
  assert(await q.getByTestId('ons-buy-milk').isDisabled(), 'Energy ไม่พอ');
  assert((await q.getByTestId('ons-buy-milk').innerText()).includes('Energy ไม่พอ'));
  await q.getByTestId('ons-close').click();
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

// บ่อแช่เท้า (v205 เจ้าของเลือก 2026-12-04 "เดินไปนั่ง ไม่มีหน้าต่าง"): แมวเดินไปนั่งมุมขวาของบ่อ หันหน้าเข้าบ่อ ぽかぽか แล้วหมอบอุ่นๆ ข้างบ่อ · บรรทัดใต้ฉากบอกฟรี ไม่ช่วยทำความสะอาด
test('ออนเซ็น: ปิดอนิเมชันในระบบแล้วแตะบ่อแช่เท้า น้องไม่เดินและไม่ค้าง ขึ้นฟอง ぽかぽか ให้อาหารต่อได้เลย', async (b, base) => {
  const p = await open(b, base, { meta: rich(50), reduce: true }), st = () => p.evaluate(() => { const T = PixelCat._t, u = document.querySelector('.scb'); return { mode: T.cat.mode, x: T.cat.x, k: T.catPose()[0], say: u.classList.contains('on') ? u.textContent : '' } });
  await tap(p, 'foot'); const z = await st(); assert.deepStrictEqual([z.mode, z.x], ['sit', 0], 'ปิดอนิเมชันแล้วไม่ออกเดิน (tap วางน้องไว้ที่ x 0 ก่อนแตะ) ' + JSON.stringify(z)); assert(z.say.includes('ぽかぽか'), 'ฟองคำพูด ' + JSON.stringify(z));
  await p.evaluate(() => PixelCat.cue('eat', 1800)); assert.strictEqual((await st()).k, 'eat', 'ให้อาหารหลังแตะบ่อต้องขึ้นท่ากินทันที'); assert.deepStrictEqual(p.errors, []);
});
test('ออนเซ็น: แตะบ่อแช่เท้า แมวเดินไปนั่งมุมขวาของบ่อ หันหน้าเข้าบ่อ ぽかぽか แล้วหมอบอุ่นๆ ข้างบ่อ · ไม่มีหน้าต่าง · บรรทัดใต้ฉากบอกฟรี ไม่ช่วยทำความสะอาด ไม่เสียโคบัง', async (b, base) => {
  const p = await open(b, base, { meta: rich(50) });
  const c0 = await clean(p), k0 = await bal(p);
  await p.evaluate(t => { const T = PixelCat._t; T.setJit(false); T.setNow(t); T.setRand(7); }, NOW);
  await tap(p, 'foot');
  assert.strictEqual(await p.getByTestId('onsen').count(), 0, 'ไม่มีหน้าต่าง');
  const note = await p.getByTestId('ons-foot-note').innerText();
  assert(note.includes('ฟรี') && note.includes('ไม่ช่วยทำความสะอาด'), note);
  // กึ่งกลางหัว = กลางชิ้นหัว (head) ในภาพท่าหันหน้าเข้าบ่อเต็มที่ (tqL) ที่ตำแหน่งแมว หลังเฟรมหันตัวเล่นจบ (cat.tr ว่าง) · หัวต้องอยู่ซ้ายของกลางตัว = หันเข้าบ่อจริง
  const r = await p.evaluate(() => { const T = PixelCat._t, c = T.cat, F = T.SPOTS.onsen.foot, seq = [], bub = () => document.querySelector('.scb');
    const go = { then: c.then, target: c.target, x0: c.x };
    let at = null, said = '';
    for (let i = 0; i < 600 && !at; i++) { T.step(50); const k = T.catPose()[0]; if (seq[seq.length - 1] !== k) seq.push(k); if (k === 'tqL' && c.mode === 'play' && !c.tr) { const mid = n => { const q = T.POSES.tqL(0).parts.find(w => w.name === n), xs = []; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < 0) xs.push(x); return (Math.min(...xs) + Math.max(...xs)) / 2; };
      at = { x: c.x, dir: c.dir, hx: c.x + mid('head'), bx: c.x + mid('body') }; said = bub() && bub().classList.contains('on') ? bub().textContent : ''; } }
    return { go, at, said, seq, F, FOOT_X: T.FOOT_X };
  });
  assert.strictEqual(r.go.then, 'foot', 'แตะแล้วออกเดินไปบ่อ ' + JSON.stringify(r.go));
  assert.strictEqual(r.go.target, r.FOOT_X);
  assert(r.seq.includes('walkR'), 'เดินไป: ' + r.seq.join(' '));
  assert(r.at, 'ถึงแล้วหันหน้าเข้าบ่อ (tqL): ' + r.seq.join(' ')); assert(r.at.hx < r.at.bx - 3, `หัวต้องหันไปทางบ่อ (หัว x=${r.at.hx} ตัว x=${r.at.bx})`);
  assert.strictEqual(r.at.x, r.FOOT_X); assert.strictEqual(r.at.dir, -1);
  const [fx, , fw] = r.F;
  assert(r.at.hx >= fx && r.at.hx < fx + fw, `หัวแมวอยู่เหนือบ่อ (หัว x=${r.at.hx} บ่อ ${fx}–${fx + fw})`);
  assert(/ぽかぽか/.test(r.said), 'ฟอง ぽかぽか: ' + r.said);
  await snap(p, 'foot-bath');
  const m = await p.evaluate(() => { const T = PixelCat._t; for (let i = 0; i < 200 && T.cat.mode !== 'bask'; i++) T.step(50); return { mode: T.cat.mode, x: T.cat.x }; });
  assert.deepStrictEqual(m, { mode: 'bask', x: r.FOOT_X }, 'แล้วหมอบอุ่นๆ ข้างบ่อ');
  await snap(p, 'foot-bask');
  assert.strictEqual(await clean(p), c0, 'แช่เท้าไม่ช่วยทำความสะอาด'); assert.strictEqual(await bal(p), k0, 'ไม่เสียโคบัง');
  assert.deepStrictEqual(p.errors, []);
});

test('ออนเซ็น: ปลดล็อกออนเซ็นแล้ว นมอุ่นๆ กับดังโงะออกจากหมวดของเดิมในร้านออนไลน์ · ยังไม่ปลดล็อกยังอยู่ในร้าน', async (b, base) => {
  const p = await open(b, base, { at: 'room' });
  await p.getByTestId('nav-shop').click(); await p.getByTestId('shop-tab-old').click();
  for (const k of ['milk', 'dango']) assert.strictEqual(await p.getByTestId('food-item-' + k).count(), 0, 'ย้ายไปออนเซ็นแล้ว ' + k);
  for (const k of ['katsuo', 'fish']) assert.strictEqual(await p.getByTestId('food-item-' + k).count(), 1, 'ยังอยู่ในร้าน ' + k);
  const q = await open(b, base, { at: 'room', got: [], dirt: null });
  await q.getByTestId('nav-shop').click(); await q.getByTestId('shop-tab-old').click();
  for (const k of ['milk', 'dango']) assert.strictEqual(await q.getByTestId('food-item-' + k).count(), 1, 'ยังไม่ปลดล็อกออนเซ็น ' + k);
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

// ฝุ่นบนขนที่อื่น (v205 · HANDOFF ควรปรับปรุง): แมวบนแผนที่เมือง (ย่อครึ่ง ฝุ่นจุดละ 1 px) และภาพแมวบนบัตรโปรไฟล์ ใช้จุดฝุ่นชุดเดียวกับฉากหน้าแรก
test('ออนเซ็น: ฝุ่นบนขนขึ้นบนแมวในแผนที่เมืองและบนบัตรโปรไฟล์ด้วย · ยังไม่ถึงครึ่งไม่มีฝุ่น', async (b, base) => {
  const out = {};
  for (const dirt of [80, 30]) {
    const p = await open(b, base, { dirt });
    await p.locator('.scgo').click(); await p.waitForSelector('.tmd canvas'); await p.clock.runFor(100);
    const map = await p.evaluate(() => { const c = document.querySelector('.tmd canvas'), [x, y] = PLACES.find(q => q.id === 'onsen').map.cat, d = c.getContext('2d').getImageData(x - 12, y - 22, 25, 26).data, D = PixelCat._t.FUR_DUST.map(h => h.slice(1).match(/../g).map(v => parseInt(v, 16)).join());
      let n = 0; for (let i = 0; i < d.length; i += 4) if (D.includes([d[i], d[i + 1], d[i + 2]].join())) n++; return n; });
    if (dirt === 80) await snap(p, 'map-dust');
    await p.reload(); await p.evaluate(() => PixelCat._t.setBox(false));
    await p.locator('.ppf').click(); await p.locator('#pfcv').waitFor();
    const prof = await dustPx(p, '#pfcv');
    if (dirt === 80) await snap(p, 'prof-dust');
    out[dirt] = { map, prof }; assert.deepStrictEqual(p.errors, []);
  }
  assert(out[80].map > 0, 'แผนที่: แมวสกปรกมีฝุ่น ' + JSON.stringify(out));
  assert(out[80].prof > 0, 'โปรไฟล์: แมวสกปรกมีฝุ่น ' + JSON.stringify(out));
  assert.deepStrictEqual(out[30], { map: 0, prof: 0 }, 'ยังไม่ถึงครึ่งไม่มีฝุ่น');
});
