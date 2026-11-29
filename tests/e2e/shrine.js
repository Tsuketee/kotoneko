// e2e: ศาลเจ้า ねこまち神社 (สมมติ) · เซียมซีวันนี้ · เขียนเอมะเลือกลายขน · เซียมซีลายขน · เครื่องราง · ลายขนย้ายจากร้านออนไลน์มาศาลเจ้า · รันผ่าน node tests/e2e.js "ศาลเจ้า:"
// แบบที่เจ้าของเลือก (2026-11-29): เข้าศาลเจ้า ก (ลานศาลเจ้ามีจุดให้แตะ) · เซียมซีวันนี้ ก (ใบเซียมซีตัวตั้ง) · เอมะ ค (แผ่นเอมะใหญ่ + ประโยคขอพร + เลื่อนเลือกลาย)
// เซียมซีลายขน ค (รูปทุกลาย + โอกาสเป็น %) · เครื่องราง ก (ตาราง 4 ช่อง) · หน้าเทียบ https://claude.ai/artifact/SQgDKpFd3pN2ZT5Md66sm5
// ตั้งข้อมูลก่อนเปิดแอปผ่าน localStorage แล้วกดและอ่านจากหน้าจอด้วย data-testid · ผลสุ่มบังคับด้วย Math.random ใน addInitScript
const { assert, test, SEED, snap } = require('./harness');

async function open(b, base, { pet = {}, meta = {}, at = 'shrine', got = ['shrine'], clock = '2026-11-29T10:00:00', rand, reduce } = {}) {
  const ctx = await b.newContext({ viewport: { width: 820, height: 1180 }, serviceWorkers: 'block', reducedMotion: reduce ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); });
  await p.clock.install({ time: new Date(clock).getTime() });
  await p.addInitScript(([seed, pet, meta, at, got, rand]) => {
    if (rand != null) Math.random = () => rand;
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, ...meta, place: { at, got }, pet: { ...seed.pet, ...pet } }));
  }, [SEED, pet, meta, at, got, rand]);
  await p.goto(base);
  await p.evaluate(() => PixelCat._t.setBox(false));
  return p;
}
const kmeta = p => p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')));
const rich = n => ({ kbl: [['test:seed', n, 1, 'ทดสอบ']] });
const bal = async p => (await kmeta(p)).kbl.reduce((a, r) => a + r[1], 0);
const enter = async p => { await p.getByTestId('place-shrine').click(); await p.getByTestId('shrine').waitFor(); };
const COATS = ['ส้มลายเสือ', 'เทาลายเสือ', 'ขาวล้วน', 'ดำล้วน', 'ขาวดำ', 'สีสวาด', 'วิเชียรมาศ'];

test('ศาลเจ้า: ปุ่มเข้าศาลเจ้าใต้ฉากศาลเจ้า · ลานศาลเจ้ามีจุดให้แตะ 4 จุด · อยู่ที่อื่นไม่มีปุ่ม · ไม่มีเงินจริง', async (b, base) => {
  const p = await open(b, base);
  await enter(p);
  const t = await p.getByTestId('shrine').innerText();
  assert(t.includes('ねこまち神社') && !/฿|บาท|THB|ซื้อ/.test(t), t);
  for (const id of ['luck', 'ema', 'kuji', 'oma']) assert(await p.getByTestId('shr-' + id).isVisible(), 'จุด ' + id);
  await snap(p, 'yard');
  const q = await open(b, base, { at: 'room' });
  assert.strictEqual(await q.getByTestId('place-shrine').count(), 0, 'อยู่ห้องไม่มีปุ่มเข้าศาลเจ้า');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ศาลเจ้า: เซียมซีวันนี้ฟรีวันละครั้ง · 大吉 +10 吉 +5 小吉 +2 · 凶 ผูกไว้ที่ราว ไม่เสียอะไร · ใบเซียมซีตัวตั้งมีประโยค N5 · วันใหม่เสี่ยงได้อีก · โอกาส 15/35/35/15', async (b, base) => {
  assert.deepStrictEqual(await (await open(b, base)).evaluate(() => SHR_LUCK.map(l => [l.jp, l.kb, l.w])), [['大吉', 10, 15], ['吉', 5, 35], ['小吉', 2, 35], ['凶', 0, 15]]);
  for (const [r, jp, kb] of [[0.05, '大吉', 10], [0.3, '吉', 5], [0.7, '小吉', 2], [0.95, '凶', 0]]) {
    const p = await open(b, base, { rand: r, reduce: true });
    await enter(p); await p.getByTestId('shr-luck').click();
    const slip = p.getByTestId('shr-slip');
    await slip.waitFor();
    assert.strictEqual(await p.getByTestId('shr-slip-luck').innerText(), jp);
    assert.strictEqual(await bal(p), kb, jp + ' ได้โคบัง ' + kb);
    if (jp === '大吉') { assert(/日/.test(await slip.innerText())); await snap(p, 'slip-daikichi'); }
    if (jp === '凶') { assert.match(await p.getByTestId('shr-luck-ok').innerText(), /ผูก/); await snap(p, 'slip-kyo'); }
    assert.deepStrictEqual(p.errors, []);
  }
  // วันเดียวกันเสี่ยงซ้ำไม่ได้ (เห็นใบเดิม ไม่ได้โคบังเพิ่ม) · ข้ามเที่ยงคืนเสี่ยงได้อีก
  const p = await open(b, base, { reduce: true, clock: '2026-11-29T23:00:00' });
  const roll = r => p.evaluate(v => { Math.random = () => v; }, r);
  await roll(0.05); await enter(p); await p.getByTestId('shr-luck').click(); await p.getByTestId('shr-luck-ok').click();
  await p.getByTestId('shr-luck').click();
  assert.strictEqual(await p.getByTestId('shr-slip-luck').innerText(), '大吉');
  assert((await p.getByTestId('shr-slip').innerText()).includes('พรุ่งนี้'));
  assert.strictEqual(await bal(p), 10);
  await p.getByTestId('shr-luck-ok').click();
  await p.clock.fastForward('02:00:00');
  await roll(0.3); await p.getByTestId('shr-luck').click();
  assert.strictEqual(await p.getByTestId('shr-slip-luck').innerText(), '吉');
  assert.strictEqual(await bal(p), 15, 'วันใหม่ได้อีก +5');
  assert.deepStrictEqual(p.errors, []);
});

test('ศาลเจ้า: เอมะเลือกลายเอง ราคาเต็ม (200 · หายาก 300) · ลองใส่บนแผ่นเอมะก่อนรับ · รับแล้วไปใส่ที่คลังสะสม · ลายที่มีแล้วรับซ้ำไม่ได้ · โคบังไม่พอบอกว่าขาดเท่าไร', async (b, base) => {
  const p = await open(b, base, { meta: rich(500) });
  await enter(p); await p.getByTestId('shr-ema').click();
  await p.getByTestId('shr-ema-coat:siamese').click();
  assert.strictEqual(await p.getByTestId('shr-ema-preview').getAttribute('data-coat'), 'siamese', 'แผ่นเอมะแสดงลายที่เลือก');
  assert((await p.getByTestId('shrine').innerText()).includes('ありますように'), 'ประโยคขอพรภาษาญี่ปุ่น');
  assert.match(await p.getByTestId('shr-ema-take').innerText(), /รับ[\s\S]*300/);
  await snap(p, 'ema-siamese');
  assert.strictEqual(await bal(p), 500, 'แตะเลือกยังไม่จ่าย');
  await p.getByTestId('shr-ema-take').click();
  await p.getByTestId('toast').filter({ hasText: 'คลังสะสม' }).waitFor();
  assert.strictEqual(await bal(p), 200);
  assert.strictEqual((await kmeta(p)).pet.coat || 'cream', 'cream', 'รับแล้วยังไม่ใส่ให้เอง');
  assert(await p.getByTestId('shr-ema-take').isDisabled(), 'มีแล้วรับซ้ำไม่ได้');
  assert((await p.getByTestId('shr-ema-coat:siamese').innerText()).includes('มีแล้ว'));
  await p.getByTestId('shr-ema-coat:orange').click();
  assert.match(await p.getByTestId('shr-ema-take').innerText(), /200/);
  await p.getByTestId('shr-ema-take').click();
  assert.strictEqual(await bal(p), 0);
  await p.getByTestId('shr-ema-coat:white').click();
  assert(await p.getByTestId('shr-ema-take').isDisabled());
  assert((await p.getByTestId('shrine').innerText()).includes('ขาดอีก 200 โคบัง'));
  // ไปใส่ที่คลังสะสม
  await p.getByTestId('shr-go-col').click();
  await p.getByTestId('col-coat:siamese').click();
  assert.strictEqual((await kmeta(p)).pet.coat, 'siamese');
  assert.deepStrictEqual(p.errors, []);
});

test('ศาลเจ้า: เซียมซีลายขน 150 บอกรายชื่อและโอกาสก่อนจ่าย · รวมลายหายาก · ไม่ซ้ำจนครบ · อนิเมชันสุ่ม · ปิดอนิเมชันในระบบ = ข้ามไปผล', async (b, base) => {
  const own = ['coat:orange', 'coat:black'].map(id => ['buy:' + id, -200, 1, 'ทดสอบ']);
  const p = await open(b, base, { meta: { kbl: [['test:seed', 1000, 1, 'ทดสอบ'], ...own] } });
  await enter(p); await p.getByTestId('shr-kuji').click();
  const t = await p.getByTestId('shrine').innerText();
  const left = COATS.filter(n => !['ส้มลายเสือ', 'ดำล้วน'].includes(n));
  assert(left.every(n => t.includes(n)) && !t.includes('สามสี'), 'รายชื่อเฉพาะลายที่ยังไม่มี รวมวิเชียรมาศ: ' + t);
  assert.strictEqual(await p.getByTestId('shr-kuji-price').innerText(), '150');
  assert.match(await p.getByTestId('shr-kuji-odds').innerText(), /1\/5[\s\S]*20\.0%/);
  await snap(p, 'kuji-ask');
  assert.strictEqual(await bal(p), 600, 'ดูรายชื่อยังไม่จ่าย');
  await p.getByTestId('shr-kuji-go').click();
  await p.getByTestId('shr-anim').waitFor();
  await p.waitForTimeout(400); await snap(p, 'kuji-anim', { animations: true });
  await p.getByTestId('shr-reveal').waitFor();
  const got = (await p.getByTestId('shr-reveal-name').innerText()).trim();
  assert(left.includes(got), got);
  assert.strictEqual(await bal(p), 450);
  await snap(p, 'kuji-reveal');
  // ครบทุกลาย (ปิดอนิเมชัน) แล้วปุ่มเขย่ากดไม่ได้
  const q = await open(b, base, { meta: rich(5000), reduce: true });
  await enter(q);
  const seen = [];
  for (let i = 0; i < 7; i++) {
    await q.getByTestId('shr-kuji').click(); await q.getByTestId('shr-kuji-go').click();
    assert.strictEqual(await q.getByTestId('shr-anim').count(), 0, 'ปิดอนิเมชันในระบบต้องไม่เล่น');
    seen.push((await q.getByTestId('shr-reveal-name').innerText()).trim());
    await q.getByTestId('shr-reveal-close').click();
  }
  assert.deepStrictEqual([...seen].sort(), [...COATS].sort(), 'ไม่ซ้ำและครบ: ' + seen);
  await q.getByTestId('shr-kuji').click();
  assert(await q.getByTestId('shr-kuji-go').isDisabled());
  assert((await q.getByTestId('shrine').innerText()).includes('ครบทุกลายแล้ว'));
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ศาลเจ้า: เครื่องราง 4 แบบ ชิ้นละ 100 · แต่งตัวอย่างเดียว ใส่ช่องเดียวกับเครื่องประดับ (ทีละอย่าง) · แมวพิกเซลวาดเครื่องรางที่คอ', async (b, base) => {
  const p = await open(b, base, { meta: { kbl: [['test:seed', 220, 1, 'ทดสอบ'], ['buy:acc:bow', -120, 1, 'ทดสอบ']] } });
  assert.deepStrictEqual(await p.evaluate(() => KBI.filter(x => x.src === 'shrine').map(x => [x.id, x.jp, x.p])), [['acc:oma-gaku', '学業', 100], ['acc:oma-ken', '健康', 100], ['acc:oma-kotsu', '交通安全', 100], ['acc:oma-en', '縁結び', 100]]);
  await enter(p); await p.getByTestId('shr-oma').click();
  await snap(p, 'oma');
  await p.getByTestId('shr-oma-gaku').click();
  await p.getByTestId('toast').filter({ hasText: 'คลังสะสม' }).waitFor();
  assert.strictEqual(await bal(p), 0);
  assert((await p.getByTestId('shr-oma-gaku').innerText()).includes('มีแล้ว'));
  assert(await p.getByTestId('shr-oma-ken').isDisabled(), 'โคบังไม่พอ');
  // ใส่ที่คลังสะสม: แทนโบว์ (ทีละอย่าง)
  await p.getByTestId('shr-go-col').click();
  await p.getByTestId('col-acc:bow').click(); assert.strictEqual((await kmeta(p)).pet.acc, 'bow');
  await p.getByTestId('col-acc:oma-gaku').click(); assert.strictEqual((await kmeta(p)).pet.acc, 'oma-gaku', 'ใส่เครื่องรางแทนโบว์');
  // แมวพิกเซลวาดเครื่องรางแล้วภาพต่างจากไม่ใส่ ในทุกท่าหลัก
  const diff = await p.evaluate(() => { const T = PixelCat._t, out = {};
    for (const k of ['sit', 'loaf', 'walkR', 'curl', 'groom', 'eat']) { const a = JSON.stringify(T.frame(k, 0, 'light', 'cream', 'none')), c = JSON.stringify(T.frame(k, 0, 'light', 'cream', 'oma-gaku')); out[k] = a !== c; }
    return out; });
  assert.deepStrictEqual(diff, { sit: true, loaf: true, walkR: true, curl: true, groom: true, eat: true }, 'เครื่องรางขึ้นในภาพแมว');
  await p.getByTestId('col-acc:oma-gaku').scrollIntoViewIfNeeded(); await snap(p, 'wear-oma');
  // เครื่องรางไม่ขายในร้านออนไลน์ และไม่อยู่ในถุงโชคดี
  await p.getByTestId('nav-shop').click(); await p.getByTestId('shop-tab-acc').click();
  assert.strictEqual(await p.locator('[data-testid^="shop-item-acc:oma"]').count(), 0);
  assert.strictEqual(await p.evaluate(() => kbPool().some(x => x.src === 'shrine')), false);
  assert.deepStrictEqual(p.errors, []);
});

test('ศาลเจ้า: ปลดล็อกศาลเจ้าแล้ว ลายขนหายจากร้านออนไลน์และถุงโชคดี (บอกให้ไปศาลเจ้า) · ยังไม่ปลดล็อก ร้านยังมีลายขนเหมือนเดิม', async (b, base) => {
  const p = await open(b, base, { at: 'room', got: [] });
  await p.getByTestId('nav-shop').click(); await p.getByTestId('shop-tab-old').click();
  assert.strictEqual(await p.locator('[data-testid^="shop-item-coat:"]').count(), 8, 'ยังไม่ปลดล็อก มีลายขนในร้าน');
  assert(await p.evaluate(() => kbPool().some(x => x.t === 'coat')));
  const q = await open(b, base, { at: 'room', got: ['shrine'] });
  await q.getByTestId('nav-shop').click(); await q.getByTestId('shop-tab-old').click();
  assert.strictEqual(await q.locator('[data-testid^="shop-item-coat:"]').count(), 0, 'ปลดล็อกแล้ว ลายขนย้ายไปศาลเจ้า');
  assert((await q.getByTestId('ns-pc').innerText()).includes('ศาลเจ้า'));
  assert.strictEqual(await q.evaluate(() => kbPool().some(x => x.t === 'coat')), false, 'ถุงโชคดีไม่สุ่มลายขน');
  assert(await q.getByTestId('food-item-milk').isVisible(), 'อาหารญี่ปุ่นยังอยู่');
  await snap(q, 'shop-after-shrine');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});
