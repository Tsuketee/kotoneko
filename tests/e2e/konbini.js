// e2e: ร้านสะดวกซื้อในแมพ (コンビニ) · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
// แบบที่เจ้าของเลือก 2026-12-02 (หน้าเทียบ https://claude.ai/artifact/PfitiB7cEXLuqSPf1QeyMX · "ใช้ได้" 2026-12-03): แตะของในฉาก 4 จุดแทนปุ่ม "เข้าร้าน"
// ชั้นขนม ชั้นข้าวปั้น ตู้แช่ 2 บาน = แบบ ก ตู้ระยะใกล้ · แคชเชียร์และจ่ายเสร็จ = แบบ ค (ตะกร้าบนเคาน์เตอร์ + ใบเสร็จ) · ของบนชั้นชนิดละ 3 ชิ้น เติมทุกเช้า 6:00 (M.kbnS)
// ของลอยลงตะกร้า 620 ms · ราคา ลดราคากลางคืน 22:00–05:00 ถุง 1 Energy ตู้กับข้าวชนิดละ 9 ไม่เปลี่ยน · ตัดคำ "สำหรับแมว" ทุกที่ในแอป
// กดและอ่านจากหน้าจอด้วย data-testid · ตั้งข้อมูลตั้งต้นผ่าน localStorage · เวลาใช้ page.clock
const fs = require('fs'), path = require('path');
const { assert, test, SEED, snap, newPage, kmeta } = require('./harness');

async function open(b, base, { pet = {}, meta = {}, at = 'konbini', got, clock = '2026-11-24T15:00:00', reduce = false, tips = { konbini: 1 } } = {}) {
  const T = new Date(clock).getTime();
  const p = await newPage(b, { reduce, clock: T });
  await p.addInitScript(([seed, pet, meta, at, got, T, tips]) => {
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, tips, ...meta, place: { at, got: got || [at] }, pet: { ...seed.pet, energy: 200, hg: 80, ht: T, ...pet } }));
  }, [SEED, pet, meta, at, got, T, tips]);
  await p.goto(base);
  await p.evaluate(() => PixelCat._t.setBox(false));
  return p;
}
// แตะของในฉาก: ย้ายแมวออกจากจุดนั้นก่อน (แมวบังของ = แตะแมว) แล้วคลิกกลางกรอบบนผืนผ้าใบ
const tap = async (p, id) => { const [cx, cy] = await p.evaluate(id => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.konbini[id], mx = x + w / 2; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: mx > 80 ? 0 : 110, ey: 0, then: null, tr: null, tk: null });
  const r = document.getElementById('petcv').getBoundingClientRect(); return [r.left + mx / 160 * r.width, r.top + (y + h / 2) / 90 * r.height]; }, id); await p.mouse.click(cx, cy); };
const shelf = async (p, id) => { await tap(p, id); await p.getByTestId('kbn-sheet').waitFor(); };
const close = async p => { await p.getByTestId('kbn-close').click(); await p.getByTestId('kbn-sheet').waitFor({ state: 'detached' }); };
const total = async p => +(await p.getByTestId('kbn-total').innerText()).replace(/\D/g, '');
const left = (p, k) => p.evaluate(k => document.querySelectorAll(`[data-testid="kbn-item-${k}"] canvas[data-food]`).length, k);
const items = p => p.evaluate(() => [...document.querySelectorAll('[data-testid^="kbn-item-"]')].map(e => e.dataset.testid.slice(9)));
const SHELF = { snack: ['ชั้นขนมแมว', ['niboshi', 'treat', 'dry']], light: ['ชั้นข้าวปั้น', ['konigiri', 'kegg', 'chicken', 'sand']], cold: ['ตู้แช่', ['kmilk', 'pudding', 'ice', 'fudon', 'ffish', 'bento']] };
const MENU = { niboshi: ['にぼし', 10, 'ปลาตัวเล็กตากแห้ง'], treat: ['ねこのおやつ', 10, 'ขนมแมวเลีย'], dry: ['カリカリ', 15, 'อาหารแมวเม็ด'], konigiri: ['おにぎり', 25, 'ข้าวปั้นแซลมอน'], kegg: ['ゆでたまご', 15, 'ไข่ต้ม'], chicken: ['サラダチキン', 35, 'อกไก่นึ่ง'], sand: ['たまごサンド', 25, 'แซนด์วิชไข่'],
  kmilk: ['ねこようミルク', 15, 'นม'], pudding: ['ねこようプリン', 20, 'พุดดิ้ง'], ice: ['ねこようアイス', 20, 'ไอติม'], fudon: ['れいとううどん', 45, 'อุด้งแช่แข็ง'], ffish: ['やきざかな', 45, 'ปลาย่างแช่แข็ง'], bento: ['さけべんとう', 55, 'ข้าวกล่องแซลมอน'] };

test('คอนบินิ: แตะของในฉาก 4 จุด (ชั้นขนมแมว ชั้นข้าวปั้น ตู้แช่ แคชเชียร์) เปิดได้เลย ไม่มีปุ่ม "เข้าร้าน" · ป้ายชื่อครั้งแรก · ปุ่ม ? · ของวาดอยู่ในกรอบแตะ', async (b, base) => {
  const p = await open(b, base, { tips: {} });
  assert.strictEqual(await p.getByTestId('place-shop').count(), 0, 'ไม่มีปุ่ม "เข้าร้าน" ใต้ฉากแล้ว');
  assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('[data-testid^="kbn-lab-"]')].map(e => e.dataset.testid.slice(8) + ':' + e.textContent)),
    ['snack:ชั้นขนมแมว', 'light:ชั้นข้าวปั้น', 'cold:ตู้แช่', 'reg:แคชเชียร์'], 'มาครั้งแรกป้ายชื่อขึ้นเอง');
  await snap(p, 'scene-labels');
  await p.clock.runFor(4100);
  assert.strictEqual(await p.locator('[data-testid^="kbn-lab-"]').count(), 0, 'ป้ายหายใน 4 วินาที');
  await p.getByTestId('kbn-hint').click();
  assert(await p.getByTestId('kbn-lab-reg').isVisible(), 'แตะ ? แล้วป้ายขึ้น');
  assert.match(await p.locator('.sctip').innerText(), /แตะชั้นวางหรือตู้แช่/);
  for (const [id, [title, ks]] of Object.entries(SHELF)) {
    await shelf(p, id);
    assert((await p.getByTestId('kbn-sheet').innerText()).includes(title), id + ' หัวข้อ ' + title);
    assert.deepStrictEqual(await items(p), ks, 'ของใน' + title);
    for (const k of ks) { const tx = await p.getByTestId('kbn-item-' + k).innerText(); assert(tx.includes(MENU[k][0]) && tx.includes(String(MENU[k][1])) && tx.includes(MENU[k][2]), k + ': ' + tx); }
    await close(p);
  }
  await tap(p, 'reg'); await p.getByTestId('kbn-register').waitFor();
  assert.match(await p.getByTestId('kbn-register').innerText(), /いらっしゃいませ[\s\S]*ตะกร้ายังว่าง/, 'ตะกร้าว่างแตะแคชเชียร์ บอกให้หยิบของก่อน');
  await p.getByTestId('kbn-close').click();
  // กรอบแตะตรงกับของที่วาดจริง: ชั้นขนมแมวมีป้ายแดงกับราวราคาเหลือง · ชั้นข้าวปั้นมีสาหร่ายดำกับราวเหลือง · ตู้แช่ไฟขาว · ป้ายแคชเชียร์เขียวเหรียญทอง · ป้ายแดงกับป้ายเขียวไม่เลยกรอบของมัน
  const scene = await p.evaluate(() => { const T = PixelCat._t, S = T.SPOTS.konbini, g = T.sceneBg('light').getContext('2d'), RED = (r, g, b) => r > 170 && g < 95 && b < 95, YEL = (r, g, b) => r > 200 && g > 150 && b < 120, DARK = (r, g, b) => r < 75 && g < 85 && b < 95, LIT = (r, g, b) => r > 222 && g > 232 && b > 236, TEAL = (r, g, b) => r < 50 && g > 90 && g < 140 && b > 85 && b < 135;
    const near = ([x, y, w, h], m, hit) => { const W = w + 2 * m, d = g.getImageData(x - m, y - m, W, h + 2 * m).data; let i0 = 0, out = 0; for (let i = 0; i < d.length; i += 4) if (hit(d[i], d[i + 1], d[i + 2])) { const X = i / 4 % W - m, Y = (i / 4 / W | 0) - m; if (X >= 0 && Y >= 0 && X < w && Y < h) i0++; else out++ } return [i0, out] };
    return { sign: near(S.snack, 2, RED), rail: near(S.snack, 0, YEL), nori: near(S.light, 0, DARK), rail2: near(S.light, 0, YEL), cold: near(S.cold, 0, LIT), reg: near(S.reg, 2, TEAL), coin: near(S.reg, 0, YEL) } });
  assert(scene.sign[0] >= 40 && scene.rail[0] >= 20 && scene.nori[0] >= 20 && scene.rail2[0] >= 40 && scene.cold[0] >= 600 && scene.reg[0] >= 40 && scene.coin[0] >= 8 && !scene.sign[1] && !scene.reg[1], 'ฉาก ' + JSON.stringify(scene));
  const q = await open(b, base, { at: 'room' });
  assert.strictEqual(await q.getByTestId('kbn-hint').count(), 0, 'อยู่ห้องไม่มีปุ่ม ? ของคอนบินิ');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('คอนบินิ: ของบนชั้นชนิดละ 3 ชิ้น วาดตามจำนวนที่เหลือ · หยิบแล้วเหลือน้อยลง "เหลือ 2" · หมด 売り切れ แตะไม่ได้ · ปุ่ม − คืนขึ้นชั้น · จ่ายแล้วขายไปจริง · เติมใหม่ 6:00 · Energy ไม่พอหยิบไม่ได้', async (b, base) => {
  const p = await open(b, base, { clock: '2026-12-04T10:00:00' });
  await shelf(p, 'light');
  for (const k of SHELF.light[1]) assert.strictEqual(await left(p, k), 3, k + ' เริ่ม 3 ชิ้น');
  assert(!(await p.getByTestId('kbn-sheet').innerText()).includes('เหลือ'), 'ของครบ 3 ไม่ต้องบอกเหลือ');
  await p.getByTestId('kbn-item-konigiri').click();
  assert.strictEqual(await left(p, 'konigiri'), 2);
  assert.match(await p.getByTestId('kbn-item-konigiri').innerText(), /เหลือ 2/);
  await p.getByTestId('kbn-item-konigiri').click(); await p.getByTestId('kbn-item-konigiri').click();
  assert.strictEqual(await left(p, 'konigiri'), 0);
  assert.match(await p.getByTestId('kbn-item-konigiri').innerText(), /売り切れ/);
  assert(await p.getByTestId('kbn-item-konigiri').isDisabled(), 'หมดแล้วแตะไม่ได้');
  await snap(p, 'soldout');
  await p.getByTestId('kbn-cart-dec-konigiri').click();
  assert.strictEqual(await left(p, 'konigiri'), 1, 'ปุ่ม − ของกลับขึ้นชั้น');
  assert.match(await p.getByTestId('kbn-basket').innerText(), /ข้าวปั้นแซลมอน ×2/);
  assert.strictEqual(await total(p), 50);
  assert.strictEqual((await kmeta(p)).pet.energy, 200, 'ยังไม่จ่าย Energy ไม่ลด');
  // ปิดแล้วไปแตะชั้นอื่น ตะกร้ายังอยู่ (ตะกร้ารวม จ่ายที่แคชเชียร์)
  await close(p); await shelf(p, 'snack');
  assert.strictEqual(await total(p), 50, 'ตะกร้ารวมทุกชั้น');
  await p.getByTestId('kbn-pay').click(); await p.getByTestId('kbn-register').waitFor();
  await p.getByTestId('kbn-no').click(); await p.getByTestId('kbn-done').click();
  assert.deepStrictEqual((await kmeta(p)).kbnS, { d: '2026-12-04', s: { konigiri: 2 } }, 'จ่ายแล้วบันทึกว่าขายไป');
  await shelf(p, 'light');
  assert.strictEqual(await left(p, 'konigiri'), 1, 'ซื้อไป 2 บนชั้นเหลือ 1');
  await close(p);
  await p.clock.setSystemTime(new Date('2026-12-05T05:59:00'));
  await shelf(p, 'light');
  assert.strictEqual(await left(p, 'konigiri'), 1, 'ยังไม่ถึง 6:00 ยังไม่เติม');
  await close(p);
  await p.clock.setSystemTime(new Date('2026-12-05T06:00:00'));
  await shelf(p, 'light');
  assert.strictEqual(await left(p, 'konigiri'), 3, '6:00 เติมใหม่ครบ 3');
  await close(p);
  // Energy ไม่พอ · ตู้กับข้าวเต็ม (ชนิดละ 9) หยิบไม่ได้
  const q = await open(b, base, { pet: { energy: 70, food: { kegg: 8 } } });
  await shelf(q, 'light');
  await q.getByTestId('kbn-item-chicken').click(); await q.getByTestId('kbn-item-kegg').click();
  assert(await q.getByTestId('kbn-item-kegg').isDisabled(), 'ไข่ต้มในตู้ 8 + ตะกร้า 1 = 9 เต็มตู้');
  assert(await q.getByTestId('kbn-item-sand').isDisabled() && await q.getByTestId('kbn-item-chicken').isDisabled(), 'Energy 70 ใช้ไป 50 เหลือ 20 หยิบแซนด์วิช 25 อกไก่ 35 ไม่ได้');
  assert.strictEqual(await total(q), 35 + 15);
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('คอนบินิ: ตู้แช่ 2 บาน (ของหวาน · แช่แข็งอุ่นได้) · ชื่อไทยมุมซ้ายล่างของช่องสินค้า ป้ายราคามีชื่อญี่ปุ่นกับราคา · นม พุดดิ้ง ไอติม ไม่มีคำว่า "สำหรับแมว" ทั้งแอป', async (b, base) => {
  const p = await open(b, base);
  await shelf(p, 'cold');
  const doors = await p.evaluate(() => [...document.querySelectorAll('[data-testid^="kbn-door-"]')].map(d => [d.dataset.testid.slice(9), d.querySelector('.kbdoor-h').textContent.trim(), [...d.querySelectorAll('[data-testid^="kbn-item-"]')].map(e => e.dataset.testid.slice(9))]));
  assert.deepStrictEqual(doors, [['sweet', 'ของหวาน', ['kmilk', 'pudding', 'ice']], ['frozen', 'แช่แข็ง (อุ่นได้)', ['fudon', 'ffish', 'bento']]]);
  const cell = await p.evaluate(() => [...document.querySelectorAll('[data-testid^="kbn-item-"]')].map(e => [e.dataset.testid.slice(9), e.querySelector('.kbth').textContent.trim(), e.querySelector('.kbtag-n').textContent.trim()]));
  for (const [k, th, jp] of cell) assert.deepStrictEqual([th, jp], [MENU[k][2], MENU[k][0]], k);
  await snap(p, 'cold');
  assert.strictEqual(await p.evaluate(() => FOOD.filter(f => /สำหรับแมว/.test(f.n)).length), 0, 'ชื่ออาหารไม่มี "สำหรับแมว"');
  const ROOT = path.join(__dirname, '..', '..'), hit = [];
  for (const f of [...fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f), ...fs.readdirSync(path.join(ROOT, 'js', 'data')).map(f => 'js/data/' + f), 'index.html', 'FEATURE_MAP.md'])
    if (fs.readFileSync(path.join(ROOT, f), 'utf8').includes('สำหรับแมว')) hit.push(f);
  assert.deepStrictEqual(hit, [], 'ไฟล์ที่ยังมีคำว่า "สำหรับแมว"');
  assert.deepStrictEqual(p.errors, []);
});

test('คอนบินิ: หยิบแล้วของลอยลงตะกร้า 620 ms (ยกก่อน ลอยโค้ง translate3d) · ตะกร้ายุบแล้วเด้ง · ตัวเลขเพิ่มตอนของถึงตะกร้า · ไอคอนตะกร้าอยู่ซ้ายปุ่ม "ไปแคชเชียร์" · ปิดอนิเมชันในระบบ = ไม่ลอย เพิ่มทันที', async (b, base) => {
  const p = await open(b, base);
  await shelf(p, 'light');
  const bk = await p.getByTestId('kbn-bkicon').boundingBox(), pay = await p.getByTestId('kbn-pay').boundingBox();
  assert(bk.x + bk.width <= pay.x + 1 && Math.abs((bk.y + bk.height / 2) - (pay.y + pay.height / 2)) < 20, 'ไอคอนตะกร้าอยู่ซ้ายปุ่มไปแคชเชียร์ ' + JSON.stringify([bk, pay]));
  assert.match(await p.getByTestId('kbn-pay').innerText(), /ไปแคชเชียร์/);
  const cnt = async () => (await p.getByTestId('kbn-count').innerText()).trim();
  assert.strictEqual(await cnt(), '0');
  // เวลาของหน้าเดินเองตาม clock.install · หยุดไว้ก่อนแตะ ให้นับ 620 ms จาก runFor อย่างเดียว
  await p.clock.pauseAt(await p.evaluate(() => Date.now() + 200));
  const from = await p.getByTestId('kbn-item-konigiri').locator('canvas[data-food]').last().boundingBox();
  await p.getByTestId('kbn-item-konigiri').click();
  const to = await p.getByTestId('kbn-bkicon').boundingBox(); // แถบตะกร้าสูงขึ้นเมื่อมีรายการ ไอคอนเลื่อนตาม
  await p.clock.runFor(60);
  const fly = p.getByTestId('kbn-fly');
  assert.strictEqual(await fly.count(), 1, 'ของลอยออกจากชั้น');
  const lift = await fly.boundingBox();
  assert(lift.y + lift.height / 2 < from.y + from.height / 2, 'ช่วงแรกยกขึ้นจากชั้นก่อน');
  assert.match(await fly.evaluate(e => e.style.transform), /translate3d/, 'ขยับด้วย translate3d');
  await p.clock.runFor(250);
  assert.strictEqual(await cnt(), '0', 'ระหว่างลอย ตัวเลขยังไม่เพิ่ม');
  await snap(p, 'fly-mid', { animations: true });
  await p.clock.runFor(230);
  const near = await fly.boundingBox();
  assert(Math.hypot(near.x + near.width / 2 - (to.x + to.width / 2), near.y + near.height / 2 - (to.y + to.height / 2)) < 40, 'ใกล้จบอยู่ใกล้ตะกร้า ' + JSON.stringify([near, to]));
  await p.clock.runFor(120);
  assert.strictEqual(await fly.count(), 0, 'ครบ 620 ms ของลอยหายไป');
  assert.strictEqual(await cnt(), '1', 'ของถึงตะกร้าแล้วตัวเลขเพิ่ม');
  assert(await p.getByTestId('kbn-bkicon').evaluate(e => e.classList.contains('bump')), 'ตะกร้ายุบแล้วเด้ง');
  const q = await open(b, base, { reduce: true });
  await shelf(q, 'light');
  await q.getByTestId('kbn-item-konigiri').click();
  assert.strictEqual(await q.getByTestId('kbn-fly').count(), 0, 'ปิดอนิเมชันในระบบ ไม่ลอย');
  assert.strictEqual((await q.getByTestId('kbn-count').innerText()).trim(), '1', 'ตัวเลขเพิ่มทันที');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('คอนบินิ: แคชเชียร์แบบ ค ถามเป็นประโยคญี่ปุ่น あたためますか (เฉพาะมีของอุ่นได้) → ふくろ (+1 Energy) → ありがとうございました · ตะกร้าบนเคาน์เตอร์มีของตามจำนวน · ใบเสร็จชื่อญี่ปุ่น ไทยตัวเล็กใต้ชื่อ Nこ × ราคา · ของเข้าตู้กับข้าว · อุ่นแล้วสนิท +2', async (b, base) => {
  const p = await open(b, base, { pet: { energy: 200, bond: 0 }, clock: '2026-12-04T15:00:00' });
  await shelf(p, 'light');
  for (let i = 0; i < 3; i++) await p.getByTestId('kbn-item-konigiri').click();
  await close(p); await shelf(p, 'cold');
  await p.getByTestId('kbn-item-fudon').click();
  await close(p);
  await tap(p, 'reg');
  const reg = p.getByTestId('kbn-register');
  await reg.waitFor();
  assert.match(await reg.innerText(), /あたためますか/);
  assert.match(await reg.innerText(), /อุ่น/);
  assert.strictEqual(await p.evaluate(() => document.querySelectorAll('[data-testid="kbn-counter"] canvas[data-food]').length), 4, 'ตะกร้าบนเคาน์เตอร์มีของ 4 ชิ้น');
  const oni = await p.getByTestId('kbn-rc-konigiri').innerText();
  assert(oni.includes('おにぎり') && oni.includes('ข้าวปั้นแซลมอน') && /3こ\s*×\s*25/.test(oni) && oni.includes('75'), 'ใบเสร็จข้าวปั้น: ' + oni);
  const ud = await p.getByTestId('kbn-rc-fudon').innerText();
  assert(ud.includes('れいとううどん') && ud.includes('อุด้งแช่แข็ง') && ud.includes('45') && !/こ\s*×/.test(ud), 'ชิ้นเดียวไม่มีบรรทัดจำนวน: ' + ud);
  assert.match(await p.getByTestId('kbn-receipt').innerText(), /ごうけい[\s\S]*120/);
  // เจ้าของสั่ง 2026-12-16: คำถามของพนักงานอยู่คอลัมน์ที่ 3 ขวาสุด (เคาน์เตอร์ | ใบเสร็จ | คำถาม) · จอแคบ (โทรศัพท์) คำถามอยู่บน
  const [ctr, rcb, bub] = await Promise.all([p.getByTestId('kbn-counter').boundingBox(), p.getByTestId('kbn-receipt').boundingBox(), reg.locator('.kbbub').boundingBox()]);
  assert(ctr.x + ctr.width <= rcb.x + 1 && rcb.x + rcb.width <= bub.x + 1 && bub.y < rcb.y + rcb.height && rcb.y < bub.y + bub.height, 'คำถามอยู่ขวาของใบเสร็จในแถวเดียวกัน ' + JSON.stringify([ctr, rcb, bub]));
  await snap(p, 'warm-ask');
  await p.getByTestId('kbn-yes').click();
  assert.match(await reg.innerText(), /ふくろ/);
  assert.match(await reg.innerText(), /1 Energy/, 'บอกว่าถุงคิดเงิน');
  await p.getByTestId('kbn-yes').click();
  assert.match(await reg.innerText(), /ありがとうございました/);
  const rc = await p.getByTestId('kbn-receipt').innerText();
  assert(/レジぶくろ[\s\S]*1/.test(rc) && /ごうけい[\s\S]*121/.test(rc) && /のこり[\s\S]*79/.test(rc) && /อุ่นแล้ว/.test(rc), 'ใบเสร็จจ่ายเสร็จ: ' + rc);
  await snap(p, 'thanks');
  await p.getByTestId('kbn-done').click();
  let m = await kmeta(p);
  assert.strictEqual(m.pet.energy, 200 - 75 - 45 - 1, 'จ่ายของ + ถุง 1');
  assert.deepStrictEqual([m.pet.food.konigiri, m.pet.food['fudon^']], [3, 1], 'อุด้งอุ่นแล้วแยกกอง');
  assert.deepStrictEqual(m.kbnS.s, { konigiri: 3, fudon: 1 });
  await p.getByTestId('pet-feed').click();
  assert.match(await p.getByTestId('feed-fudon^').innerText(), /อุ่นแล้ว/);
  await p.getByTestId('feed-fudon^').click();
  m = await kmeta(p);
  assert.strictEqual(m.pet.bond, 18);
  // ซื้อแต่ของไม่ต้องอุ่น: ไม่ถาม あたためますか · ไม่เอาถุงไม่เสีย · ไปแคชเชียร์จากปุ่มในหน้าชั้นได้
  await shelf(p, 'snack');
  await p.getByTestId('kbn-item-treat').click(); await p.getByTestId('kbn-pay').click();
  assert.match(await reg.innerText(), /ふくろ/);
  await p.getByTestId('kbn-no').click();
  assert(!(await p.getByTestId('kbn-receipt').innerText()).includes('レジぶくろ'), 'ไม่รับถุง ไม่มีบรรทัดถุง');
  await p.getByTestId('kbn-done').click();
  assert.strictEqual((await kmeta(p)).pet.energy, 79 - 10);
  assert.deepStrictEqual(p.errors, []);
});

test('คอนบินิ: 22:00–05:00 ของสดติดป้ายลด 20–30% อัตราคงที่ทั้งคืน · ความสนิทที่ได้ ×0.8 · ของแห้ง/แช่แข็งไม่ลด · กลางวันไม่ลด', async (b, base) => {
  const read = async p => {
    const out = {};
    for (const id of ['snack', 'light', 'cold']) {
      await shelf(p, id);
      Object.assign(out, await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-testid^="kbn-item-"]')].map(e => {
        const s = e.querySelector('.kbst'); return [e.dataset.testid.slice(9), [s ? +s.textContent.replace(/\D/g, '') : 0, +(e.querySelector('.kbpr').textContent.match(/\d+/g) || []).pop()]];
      }))));
      await close(p);
    }
    return out;
  };
  const day = await open(b, base, { clock: '2026-11-24T15:00:00' });
  const d = await read(day);
  assert(Object.values(d).every(([r]) => r === 0), 'กลางวันไม่ลด ' + JSON.stringify(d));
  const night = await open(b, base, { clock: '2026-11-24T23:10:00', pet: { bond: 0 } });
  const n = await read(night);
  const fresh = ['konigiri', 'kegg', 'chicken', 'sand', 'bento', 'pudding'];
  for (const [k, [r, price]] of Object.entries(n)) {
    if (!fresh.includes(k)) assert.strictEqual(r, 0, k + ' ไม่ใช่ของสด ห้ามลด');
    else assert([0, 20, 30].includes(r), k + ' ลด ' + r);
    assert.strictEqual(price, Math.ceil(d[k][1] * (100 - r) / 100), k + ' ราคาหลังลด');
  }
  const disc = fresh.filter(k => n[k][0] > 0);
  assert(disc.length > 0, 'คืนนี้ต้องมีของลดอย่างน้อยหนึ่งชิ้น');
  await shelf(night, 'light');
  assert.match(await night.getByTestId('kbn-sheet').innerText(), /値引き/, 'กลางคืนบอกว่าของสดติดป้ายลดราคา');
  await snap(night, 'night');
  await close(night);
  // เปิดอีกครั้งตอนตีสอง (คืนเดียวกัน) อัตราเท่าเดิม
  const late = await open(b, base, { clock: '2026-11-25T02:00:00' });
  const l = await read(late);
  for (const k of fresh) assert.strictEqual(l[k][0], n[k][0], k + ' อัตราคงที่ทั้งคืน');
  // ซื้อของลดราคาแล้วป้อน: ความสนิท ×0.8 ปัดเศษ
  const k = disc[0];
  await shelf(night, ['bento', 'pudding'].includes(k) ? 'cold' : 'light'); await night.getByTestId('kbn-item-' + k).click();
  await night.getByTestId('kbn-pay').click();
  if (k === 'bento') await night.getByTestId('kbn-no').click();
  await night.getByTestId('kbn-no').click(); await night.getByTestId('kbn-done').click();
  const m = await kmeta(night);
  assert.strictEqual(m.pet.food[k + '~'], 1, 'ของลดราคาแยกกอง');
  const base0 = await night.evaluate(k => FOOD.find(f => f.k === k).b, k);
  await night.getByTestId('pet-feed').click();
  assert.match(await night.getByTestId('feed-' + k + '~').innerText(), /ลดราคา/);
  await night.getByTestId('feed-' + k + '~').click();
  assert.strictEqual((await kmeta(night)).pet.bond, Math.round(base0 * 0.8));
  assert.deepStrictEqual([...day.errors, ...night.errors, ...late.errors], []);
});

test('คอนบินิ: ของคอนบินิไม่ขึ้นในร้านออนไลน์ · หน้าต่างให้อาหารแสดงของคอนบินิเฉพาะที่มีในตู้', async (b, base) => {
  const p = await open(b, base, { pet: { food: { niboshi: 2 } } });
  await p.getByTestId('nav-shop').click();
  const seen = [];
  for (const c of ['toy', 'home', 'acc', 'ffood', 'old']) { await p.getByTestId('shop-tab-' + c).click(); seen.push(...await p.evaluate(() => [...document.querySelectorAll('[data-testid^="food-item-"]')].map(e => e.dataset.testid.slice(10)))); }
  assert.deepStrictEqual(seen.sort(), ['dango', 'fish', 'jerky', 'katsuo', 'lamb', 'milk', 'onigiri', 'pate', 'salmon', 'stew', 'sushi', 'tamago', 'udon'], 'ร้านออนไลน์มีอาหารญี่ปุ่น 8 เมนูเดิม + อาหารต่างประเทศ 5 ไม่มีของคอนบินิ');
  await p.getByTestId('nav-home').click();
  await p.getByTestId('pet-feed').click();
  assert.match(await p.getByTestId('feed-niboshi').innerText(), /×2/);
  assert.strictEqual(await p.getByTestId('feed-treat').count(), 0, 'ของคอนบินิที่ไม่มีในตู้ไม่ขึ้น');
  assert.deepStrictEqual(p.errors, []);
});

test('คอนบินิ: ไปที่อื่นแล้วตะกร้าว่าง ของกลับขึ้นชั้น · งานพ่วง: หัวหมวดของเดิมเมื่อย้ายอาหารครบ 3 ที่ · หัวหมวดของเล่น · ได้ของเล่นจากถุงโชคดีบอกว่าวางในห้อง · ตู้ขายตั๋วในฉากออนเซ็นแตะได้', async (b, base) => {
  const p = await open(b, base, { got: ['konbini', 'onsen'] });
  await shelf(p, 'light');
  await p.getByTestId('kbn-item-chicken').click();
  await close(p);
  await p.evaluate(() => { const st = plState(); st.at = 'onsen'; plSave(st); const u = SPOT_UI.konbini; if (u.leave) u.leave(); render(); });
  await p.evaluate(() => { const st = plState(); st.at = 'konbini'; plSave(st); render(); });
  await shelf(p, 'light');
  assert.strictEqual(await total(p), 0, 'ออกจากร้านแล้วตะกร้าว่าง');
  assert.strictEqual(await left(p, 'chicken'), 3, 'ของในตะกร้าที่ไม่ได้จ่ายกลับขึ้นชั้น');
  await close(p);
  // หัวหมวดในร้านออนไลน์
  const head = async (q, c) => { await q.getByTestId('shop-tab-' + c).click(); return q.locator('.nsh .st').first().innerText(); };
  const all = await open(b, base, { at: 'room', got: ['shrine', 'station', 'onsen', 'market'] });
  await all.getByTestId('nav-shop').click();
  assert.strictEqual(await all.getByTestId('shop-tab-old').count(), 0, 'ย้ายครบ 3 ที่และลายขนย้ายไปศาลเจ้าแล้ว หมวดของเดิมว่าง จึงซ่อน (เจ้าของอนุมัติ 2026-12-23)');
  const half = await open(b, base, { at: 'room', got: ['station', 'onsen', 'market'] });
  await half.getByTestId('nav-shop').click(); const old = await head(half, 'old');
  assert(!/จะย้ายไปแมพ/.test(old) && /ย้ายไปแมพแล้ว/.test(old), 'ย้ายอาหารครบ 3 ที่แล้ว เหลือลายขน: ' + old);
  const toy = await head(all, 'toy');
  assert(!/ยังไม่ได้วาด|เร็วๆ นี้/.test(toy) && /วางในห้อง/.test(toy), 'หัวหมวดของเล่น: ' + toy);
  const some = await open(b, base, { at: 'room', got: ['station'] });
  await some.getByTestId('nav-shop').click();
  assert.match(await head(some, 'old'), /จะย้ายไปแมพ/, 'ยังย้ายไม่ครบ บอกว่าจะย้าย');
  // ถุงโชคดีได้ของเล่น: วางในห้องแมวแล้ว ไม่ใช่คลังสะสม
  const bag = await open(b, base, { at: 'room', reduce: true, meta: { kbl: [['test:seed', 500, 1, 'ทดสอบ']] } });
  await bag.evaluate(() => { window.kbBag = () => KBI.find(x => x.t === 'toy'); shBagGo(); });
  const rv = await bag.getByTestId('bag-reveal').innerText();
  assert(/วางในห้องแมวแล้ว/.test(rv) && !/คลังสะสม/.test(rv), 'ได้ของเล่น: ' + rv);
  // ออนเซ็น: ตู้ขายตั๋วข้างทางเข้าแตะได้ เปิดมุมสัตว์เลี้ยง (ค่าใช้บริการ)
  const ons = await open(b, base, { at: 'onsen', tips: { onsen: 1 } });
  await ons.getByTestId('ons-hint').click();
  assert.strictEqual(await ons.getByTestId('ons-lab-tix').innerText(), 'ตู้ขายตั๋ว');
  const [cx, cy] = await ons.evaluate(() => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.onsen.tix; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: 110, ey: 0, then: null, tr: null, tk: null });
    const r = document.getElementById('petcv').getBoundingClientRect(); return [r.left + (x + w / 2) / 160 * r.width, r.top + (y + h / 2) / 90 * r.height]; });
  await ons.mouse.click(cx, cy);
  await ons.getByTestId('onsen').waitFor();
  assert.match(await ons.getByTestId('onsen').innerText(), /มุมสัตว์เลี้ยง/);
  assert.deepStrictEqual([...p.errors, ...all.errors, ...some.errors, ...bag.errors, ...ons.errors], []);
});
