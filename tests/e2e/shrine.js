// e2e: ศาลเจ้า ねこまち神社 (สมมติ) · เซียมซีวันนี้ · เขียนเอมะเลือกลายขน · เซียมซีลายขน · เครื่องราง · ลายขนย้ายจากร้านออนไลน์มาศาลเจ้า · รันผ่าน node tests/e2e.js "ศาลเจ้า:"
// แบบที่เจ้าของเลือก (2026-11-29 · ทางเข้าเปลี่ยน 2026-11-30 เป็นแตะของในฉากศาลเจ้าได้เลย แบบ ค หน้าเทียบ https://claude.ai/artifact/8bYxTgeFceJGwWxByqykmq) · เซียมซีวันนี้ ก (ใบเซียมซีตัวตั้ง) · เอมะ ค (แผ่นเอมะใหญ่ + ประโยคขอพร + เลื่อนเลือกลาย)
// เซียมซีลายขน ค (รูปทุกลาย + โอกาสเป็น %) · เครื่องราง ก (ตาราง 4 ช่อง) · หน้าเทียบ https://claude.ai/artifact/SQgDKpFd3pN2ZT5Md66sm5
// ตั้งข้อมูลก่อนเปิดแอปผ่าน localStorage แล้วกดและอ่านจากหน้าจอด้วย data-testid · ผลสุ่มบังคับด้วย Math.random ใน addInitScript
const { assert, test, SEED, snap, newPage, kmeta, rich } = require('./harness');

async function open(b, base, { pet = {}, meta = {}, at = 'shrine', got = ['shrine'], clock = '2026-11-29T10:00:00', rand, reduce } = {}) {
  const p = await newPage(b, { reduce, clock: new Date(clock).getTime() });
  await p.addInitScript(([seed, pet, meta, at, got, rand]) => {
    if (rand != null) Math.random = () => rand;
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, ...meta, place: { at, got }, pet: { ...seed.pet, ...pet } }));
  }, [SEED, pet, meta, at, got, rand]);
  await p.goto(base);
  await p.evaluate(() => PixelCat._t.setBox(false));
  return p;
}
const bal = async p => (await kmeta(p)).kbl.reduce((a, r) => a + r[1], 0);
// แตะของในฉากศาลเจ้า (แบบ ค 2026-11-30): ย้ายแมวออกจากจุดนั้นก่อน (แมวบังของ = แตะแมว) แล้วคลิกกลางกรอบของบนผืนผ้าใบ
const tap = async (p, id) => { const [cx, cy] = await p.evaluate(id => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.shrine[id], mx = x + w / 2; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: mx > 80 ? 0 : 110, ey: 0, then: null, tr: null, tk: null });
  const r = document.getElementById('petcv').getBoundingClientRect(); return [r.left + mx / 160 * r.width, r.top + (y + h / 2) / 90 * r.height]; }, id); await p.mouse.click(cx, cy); };
const COATS = ['ส้มลายเสือ', 'เทาลายเสือ', 'ขาวล้วน', 'ดำล้วน', 'ขาวดำ', 'สีสวาด', 'วิเชียรมาศ'];

test('ศาลเจ้า: แตะของในฉากศาลเจ้าเปิดได้เลย ไม่มีปุ่มเข้าศาลเจ้า (แบบ ค 2026-11-30) · มาครั้งแรกป้ายชื่อขึ้นเองแล้วหายใน 4 วินาที · ปุ่ม ? · แตะแมวไม่เปิด · ปุ่มท้ายหน้าเป็น "ปิด" · อยู่ที่อื่นแตะไม่ได้ · ไม่มีเงินจริง', async (b, base) => {
  const p = await open(b, base);
  assert.strictEqual(await p.getByTestId('place-shrine').count(), 0, 'ไม่มีปุ่มเข้าศาลเจ้าแล้ว');
  // มาครั้งแรก: ป้ายชื่อ 4 ป้ายขึ้นเองบนฉาก แล้วหายใน 4 วินาที · เปิดแอปใหม่ไม่ขึ้นเองอีก
  assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('[data-testid^="shr-lab-"]')].map(e => e.dataset.testid.slice(8) + ':' + e.textContent)),
    ['luck:เซียมซีวันนี้', 'ema:แผงเอมะ', 'kuji:เซียมซีลายขน', 'oma:เครื่องราง']);
  await snap(p, 'scene-labels');
  await p.clock.runFor(4100);
  assert.strictEqual(await p.locator('[data-testid^="shr-lab-"]').count(), 0, 'ป้ายหายใน 4 วินาที');
  await snap(p, 'scene-clean');
  await p.reload(); await p.waitForTimeout(300);
  assert.strictEqual(await p.locator('[data-testid^="shr-lab-"]').count(), 0, 'ครั้งต่อไปป้ายไม่ขึ้นเอง');
  // ปุ่ม ? มุมขวาบน: ป้ายขึ้น แตะป้ายก็เปิดได้
  await p.getByTestId('shr-hint').click();
  assert(await p.getByTestId('shr-lab-oma').isVisible(), 'แตะ ? แล้วป้ายขึ้น');
  await p.getByTestId('shr-lab-oma').click(); await p.getByTestId('shrine').waitFor();
  const t = await p.getByTestId('shrine').innerText();
  assert(t.includes('เครื่องราง') && !/฿|บาท|THB|ซื้อ/.test(t) && !t.includes('กลับลานศาลเจ้า'), t);
  assert.strictEqual((await p.getByTestId('shr-close').innerText()).trim(), 'ปิด');
  await p.getByTestId('shr-close').click();
  assert.strictEqual(await p.getByTestId('shrine').count(), 0, 'ปิดแล้วกลับหน้าแรก');
  // แตะของในฉาก: แต่ละจุดเปิดหน้าของมันเอง และปุ่มท้ายหน้าเป็น "ปิด"
  for (const [id, want] of [['ema', 'เขียนเอมะ'], ['kuji', 'เซียมซีลายขน'], ['oma', 'เครื่องราง']]) {
    await tap(p, id); await p.getByTestId('shrine').waitFor();
    const tx = await p.getByTestId('shrine').innerText();
    assert(tx.includes(want) && !tx.includes('กลับลานศาลเจ้า'), id + ': ' + tx);
    assert.strictEqual((await p.getByTestId('shr-close').innerText()).trim(), 'ปิด', id);
    await p.getByTestId('shr-close').click();
  }
  // แมวบังของ = แตะแมว (ไม่เปิดหน้าต่าง) · เหนือหัวแมวยังเป็นของ
  const hit = await p.evaluate(() => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.shrine.ema; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: x + w / 2 - 24, ey: 0, then: null, tr: null, tk: null }); return [T.spotAt(x + w / 2, y + h - 3), T.spotAt(x + w / 2, y + 1)]; });
  assert.deepStrictEqual(hit, [null, 'ema'], 'แมวบังของ');
  // ฉาก: หลังคาหอไหว้ทองแดงเขียว · ของที่แตะได้วาดอยู่ในกรอบแตะของมัน
  // near = จำนวนจุดสีของสิ่งนั้น: ในกรอบแตะ และในคอลัมน์ที่ชิดนอกกรอบสองข้าง (8 แถวล่าง = ฐานของของชิ้นนั้น)
  const scene = await p.evaluate(() => { const T = PixelCat._t, S = T.SPOTS.shrine; T.setSeason('summer'); const g = T.sceneBg('light').getContext('2d'), at = (x, y, w, h) => g.getImageData(x, y, w, h).data, cnt = (d, hit) => { let n = 0; for (let i = 0; i < d.length; i += 4) if (hit(d[i], d[i + 1], d[i + 2])) n++; return n };
    const near = ([x, y, w, h], hit) => [cnt(at(x, y, w, h), hit), cnt(at(x - 2, y + h - 9, 1, 7), hit) + cnt(at(x + w + 1, y + h - 9, 1, 7), hit)], WHITE = (r, g, b) => r > 235 && g > 228 && b > 215, RED = (r, g, b) => r > 185 && g < 120 && b < 100, WOOD = (r, g, b) => r > 222 && g > 180 && g < 232 && b > 120 && b < 190;
    const [ox, oy, ow] = S.oma, hue = [RED, (r, g, b) => r > 215 && g > 175 && b < 130, (r, g, b) => b > 170 && r < 120, (r, g, b) => g > 140 && r < 130 && b < 140, (r, g, b) => b > 175 && r > 130 && g < 150], r = at(60, 34, 1, 1), out = { roof: r[1] > r[0] + 20, luck: near(S.luck, WHITE), kuji: near(S.kuji, RED), ema: near(S.ema, WOOD), oma: hue.filter(h => cnt(at(ox + 1, oy + 7, ow - 2, 12), h) >= 4).length }; T.setSeason(null); return out });
  assert(scene.roof && scene.luck[0] >= 60 && scene.kuji[0] >= 80 && scene.ema[0] >= 50 && scene.oma >= 4, 'ของที่แตะได้อยู่ในกรอบแตะ ' + JSON.stringify(scene));
  assert.deepStrictEqual([scene.luck[1], scene.kuji[1], scene.ema[1]], [0, 0, 0], 'ของล้นนอกกรอบแตะ ' + JSON.stringify(scene));
  // เซียมซีวันนี้ (ปิดอนิเมชัน): ปุ่มใต้ใบเซียมซีปิดหน้าต่าง ไม่กลับไปลานศาลเจ้า
  const r = await open(b, base, { rand: 0.3, reduce: true });
  await tap(r, 'luck'); await r.getByTestId('shr-slip').waitFor(); await r.getByTestId('shr-luck-ok').click();
  assert.strictEqual(await r.getByTestId('shrine').count(), 0, 'ปุ่มใต้ใบเซียมซีปิดหน้าต่าง');
  // อยู่ที่อื่น: ไม่มีปุ่ม ? และแตะฉากไม่เปิดอะไร
  const q = await open(b, base, { at: 'room' });
  assert.strictEqual(await q.getByTestId('shr-hint').count(), 0, 'อยู่ห้องไม่มีปุ่ม ?');
  assert.strictEqual(await q.evaluate(() => PixelCat._t.spotAt(76, 60)), null, 'อยู่ห้องแตะฉากไม่เปิดศาลเจ้า');
  assert.deepStrictEqual([...p.errors, ...q.errors, ...r.errors], []);
});

test('ศาลเจ้า: เซียมซีวันนี้ฟรีวันละครั้ง · 大吉 +10 吉 +5 小吉 +2 · 凶 ผูกไว้ที่ราว ไม่เสียอะไร · ใบเซียมซีตัวตั้งมีประโยค N5 · วันใหม่เสี่ยงได้อีก · โอกาส 15/35/35/15', async (b, base) => {
  assert.deepStrictEqual(await (await open(b, base)).evaluate(() => SHR_LUCK.map(l => [l.jp, l.kb, l.w])), [['大吉', 10, 15], ['吉', 5, 35], ['小吉', 2, 35], ['凶', 0, 15]]);
  for (const [r, jp, kb] of [[0.05, '大吉', 10], [0.3, '吉', 5], [0.7, '小吉', 2], [0.95, '凶', 0]]) {
    const p = await open(b, base, { rand: r, reduce: true });
    await tap(p, 'luck');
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
  await roll(0.05); await tap(p, 'luck'); await p.getByTestId('shr-luck-ok').click();
  await tap(p, 'luck');
  assert.strictEqual(await p.getByTestId('shr-slip-luck').innerText(), '大吉');
  assert((await p.getByTestId('shr-slip').innerText()).includes('พรุ่งนี้'));
  assert.strictEqual(await bal(p), 10);
  await p.getByTestId('shr-luck-ok').click();
  await p.clock.fastForward('02:00:00');
  await roll(0.3); await tap(p, 'luck');
  assert.strictEqual(await p.getByTestId('shr-slip-luck').innerText(), '吉');
  assert.strictEqual(await bal(p), 15, 'วันใหม่ได้อีก +5');
  assert.deepStrictEqual(p.errors, []);
});

test('ศาลเจ้า: ใบเซียมซีมีคำอ่านกำกับตัวคันจิใหญ่ (吉 凶 ไม่อยู่ใน N5 · เจ้าของตอบ 2026-12-01) · คำบรรยายคัตซีนเซียมซีวันนี้มีคำอ่านด้วย', async (b, base) => {
  for (const [r, jp, rd] of [[0.05, '大吉', 'だいきち'], [0.3, '吉', 'きち'], [0.7, '小吉', 'しょうきち'], [0.95, '凶', 'きょう']]) {
    const p = await open(b, base, { rand: r, reduce: true });
    await tap(p, 'luck');
    await p.getByTestId('shr-slip').waitFor();
    assert.strictEqual(await p.getByTestId('shr-slip-luck').innerText(), jp);
    const rt = p.getByTestId('shr-slip-rd');
    assert.strictEqual(await rt.innerText(), rd, jp + ' ต้องมีคำอ่าน ' + rd);
    const [k, t] = [await p.getByTestId('shr-slip-luck').boundingBox(), await rt.boundingBox()];
    assert(t && t.width > 0 && t.height > 0, jp + ' คำอ่านต้องมองเห็น');
    const fs = await p.getByTestId('shr-slip-luck').evaluate(e => parseFloat(getComputedStyle(e).fontSize));
    assert(t.x >= k.x + k.width / 2 + fs * 0.4 && t.width < fs / 2 && t.y < k.y + k.height && t.y + t.height > k.y, `${jp} คำอ่านต้องอยู่ข้างขวาของตัวคันจิแนวตั้ง (เริ่มเกินกึ่งกลางตัวคันจิ 0.4 เท่าของขนาดตัวอักษร ${fs}px) และกว้างไม่ถึงครึ่งตัวคันจิ: คันจิ ${JSON.stringify(k)} คำอ่าน ${JSON.stringify(t)}`);
    if (jp === '凶') await snap(p, 'slip-kyo-rd');
    if (jp === '吉') await snap(p, 'slip-kichi-rd');
    assert.strictEqual(await p.evaluate(i => shcCap(4, { luck: SHR_LUCK[i] }), ['大吉', '吉', '小吉', '凶'].indexOf(jp)), `${jp} (${rd}) ${['โชคดีมาก', 'โชคดี', 'โชคดีเล็กน้อย', 'ไม่ค่อยดี'][['大吉', '吉', '小吉', '凶'].indexOf(jp)]}`);
    assert.deepStrictEqual(p.errors, []);
  }
});

// คำอ่านที่เดียว (v205 · HANDOFF ควรปรับปรุง): คำอ่านกำกับตัวคันจิใหญ่ตามคำตัดสิน 2026-12-01 แล้ว บรรทัดใต้ใบจึงบอกแค่ความหมายภาษาไทย ไม่ซ้ำคำอ่าน
test('ศาลเจ้า: ใบเซียมซีมีคำอ่านที่เดียว (กำกับตัวคันจิใหญ่) · บรรทัดใต้ใบบอกแค่ความหมายภาษาไทย', async (b, base) => {
  for (const [r, rd, n] of [[0.05, 'だいきち', 'โชคดีมาก'], [0.3, 'きち', 'โชคดี'], [0.7, 'しょうきち', 'โชคดีเล็กน้อย'], [0.95, 'きょう', 'ไม่ค่อยดี']]) {
    const p = await open(b, base, { rand: r, reduce: true });
    await tap(p, 'luck');
    await p.getByTestId('shr-slip').waitFor();
    assert.strictEqual(await p.getByTestId('shr-slip-rd').innerText(), rd);
    const cap = await p.locator('.shr-cap b').first().innerText();
    assert.strictEqual(cap.trim(), n, `บรรทัดใต้ใบ: "${cap}" ไม่ต้องมีคำอ่าน ${rd} ซ้ำ`);
    if (r === 0.05) await snap(p, 'slip-one-rd');
    assert.deepStrictEqual(p.errors, []);
  }
});

test('ศาลเจ้า: เอมะเลือกลายเอง ราคาเต็ม (200 · หายาก 300) · ลองใส่บนแผ่นเอมะก่อนรับ · รับแล้วไปใส่ที่คลังสะสม · ลายที่มีแล้วรับซ้ำไม่ได้ · โคบังไม่พอบอกว่าขาดเท่าไร', async (b, base) => {
  const p = await open(b, base, { meta: rich(500) });
  await tap(p, 'ema');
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
  await tap(p, 'kuji');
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
  const seen = [];
  for (let i = 0; i < 7; i++) {
    await tap(q, 'kuji'); await q.getByTestId('shr-kuji-go').click();
    assert.strictEqual(await q.getByTestId('shr-anim').count(), 0, 'ปิดอนิเมชันในระบบต้องไม่เล่น');
    seen.push((await q.getByTestId('shr-reveal-name').innerText()).trim());
    assert.strictEqual((await q.getByTestId('shr-reveal-close').innerText()).trim(), 'ปิด'); await q.getByTestId('shr-reveal-close').click();
  }
  assert.deepStrictEqual([...seen].sort(), [...COATS].sort(), 'ไม่ซ้ำและครบ: ' + seen);
  await tap(q, 'kuji');
  assert(await q.getByTestId('shr-kuji-go').isDisabled());
  assert((await q.getByTestId('shrine').innerText()).includes('ครบทุกลายแล้ว'));
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ศาลเจ้า: เซียมซีลายขนเหลือลายเดียว ราคาเต็มของลายนั้น (ไม่มีอะไรให้สุ่ม · เจ้าของอนุมัติ 2026-12-08 E8) · เหลือ 2 ลายขึ้นไปยัง 150', async (b, base) => {
  const ids = ['coat:orange', 'coat:silver', 'coat:white', 'coat:black', 'coat:tuxedo', 'coat:korat'];
  const p = await open(b, base, { meta: { kbl: [['test:seed', 1000, 1, 'ทดสอบ'], ...ids.slice(1).map(id => ['buy:' + id, -1, 1, 'ทดสอบ'])] }, reduce: true });
  await tap(p, 'kuji');
  assert.strictEqual(await p.getByTestId('shr-kuji-price').innerText(), '150', 'เหลือ 2 ลาย');
  await p.getByTestId('shr-kuji-go').click(); await p.getByTestId('shr-reveal-close').click();
  await tap(p, 'kuji');
  const last = (await kmeta(p)).kbl.some(r => r[0] === 'kuji:coat:siamese') ? 200 : 300;
  assert.strictEqual(await p.getByTestId('shr-kuji-price').innerText(), String(last), 'เหลือลายเดียว ราคาเต็ม');
  assert.match(await p.getByTestId('shr-kuji-odds').innerText(), /เหลือลายเดียว/);
  const before = await bal(p);
  await p.getByTestId('shr-kuji-go').click(); await p.getByTestId('shr-reveal-close').click();
  assert.strictEqual(await bal(p), before - last);
  assert.deepStrictEqual(p.errors, []);
});
test('ศาลเจ้า: เครื่องราง 4 แบบ ชิ้นละ 100 · แต่งตัวอย่างเดียว ใส่ช่องคอ (คู่กับโบว์ที่หัวได้ · แทนผ้าพันคอ) · แมวพิกเซลวาดเครื่องรางที่คอ', async (b, base) => {
  const p = await open(b, base, { meta: { kbl: [['test:seed', 220, 1, 'ทดสอบ'], ['buy:acc:bow', -120, 1, 'ทดสอบ']] } });
  assert.deepStrictEqual(await p.evaluate(() => KBI.filter(x => x.src === 'shrine').map(x => [x.id, x.jp, x.p])), [['acc:oma-gaku', '学業', 100], ['acc:oma-ken', '健康', 100], ['acc:oma-kotsu', '交通安全', 100], ['acc:oma-en', '縁結び', 100]]);
  await tap(p, 'oma');
  await snap(p, 'oma');
  await p.getByTestId('shr-oma-gaku').click();
  await p.getByTestId('toast').filter({ hasText: 'คลังสะสม' }).waitFor();
  assert.strictEqual(await bal(p), 0);
  assert((await p.getByTestId('shr-oma-gaku').innerText()).includes('มีแล้ว'));
  assert(await p.getByTestId('shr-oma-ken').isDisabled(), 'โคบังไม่พอ');
  // ใส่ที่คลังสะสม: เครื่องรางอยู่ช่องคอ ใส่คู่กับโบว์ (ช่องหัว) ได้ (เจ้าของเลือกใส่ตามตำแหน่ง 2026-12-04)
  await p.getByTestId('shr-go-col').click();
  await p.getByTestId('col-acc:bow').click(); assert.strictEqual((await kmeta(p)).pet.acc, 'bow');
  await p.getByTestId('col-acc:oma-gaku').click(); assert.strictEqual((await kmeta(p)).pet.acc, 'bow,oma-gaku', 'เครื่องราง (คอ) ใส่คู่กับโบว์ (หัว)');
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

test('ศาลเจ้า: คัตซีนเซียมซีแบบ ค พิกเซล 192×256 ยาวราว 7 วินาที 4 ช็อต · ได้ลายหายากมีลาง (เซียมซีลายขน)', async (b, base) => {
  // เซียมซีลายขน ได้วิเชียรมาศ (หายาก): ลายที่ยังไม่มีครบ 7 ลาย Math.random 0.95 → ลายสุดท้าย
  const p = await open(b, base, { meta: rich(1000), rand: 0.95 });
  await tap(p, 'kuji');
  // หยุดนาฬิกาของหน้าแล้วเดินทีละช่วง: ถ่ายภาพได้ตรงช็อต และวัดความยาวด้วยเวลาของหน้า
  await p.clock.pauseAt(new Date('2026-11-29T10:05:00').getTime());
  await p.getByTestId('shr-kuji-go').click();
  const a = p.getByTestId('shr-anim');
  await a.waitFor();
  assert.strictEqual(await a.getAttribute('data-rare'), '1', 'ได้ลายหายากต้องมีลาง');
  assert.deepStrictEqual(await p.getByTestId('shr-cut').evaluate(c => [c.width, c.height, getComputedStyle(c).imageRendering]), [192, 256, 'pixelated']);
  let ms = 0;
  for (const [s, at] of [['1', 1000], ['2', 2900], ['3', 4600], ['4', 6200]]) {
    await p.clock.runFor(at - ms); ms = at;
    assert.strictEqual(await a.getAttribute('data-shot'), s, 'ช็อตที่ ' + at + ' ms');
    if (s === '3') assert.match(await p.getByTestId('shr-cut-cap').innerText(), /ไม้เลข [一二三四五六七八九十]/);
    await snap(p, 'cut-rare-' + s, { animations: true });
  }
  await p.clock.runFor(6900 - ms); ms = 6900;
  assert.strictEqual(await p.getByTestId('shr-reveal').count(), 0, 'ยังไม่ครบ 7 วินาทีต้องยังไม่ขึ้นผล');
  await p.clock.runFor(7700 - ms);
  assert.strictEqual(await p.getByTestId('shr-reveal').count(), 1, 'ยาวราว 7 วินาที แล้วขึ้นผล');
  await p.clock.resume();
  assert.strictEqual((await p.getByTestId('shr-reveal-name').innerText()).trim(), 'วิเชียรมาศ');
  assert.deepStrictEqual(p.errors, []);
});

test('ศาลเจ้า: คัตซีนเซียมซี ลางไม่หลอก: ก่อนช็อต 3 ผลธรรมดากับผลหายากเหมือนกันทุกพิกเซล ช็อต 3–4 ต่างกัน (เซียมซีลายขนและเซียมซีวันนี้)', async (b, base) => {
  const p = await open(b, base);
  // ลางไม่หลอก: ภาพก่อนช็อต 3 ของผลธรรมดากับผลหายากเหมือนกันทุกพิกเซล · ช็อต 3–4 ต่างกัน
  const same = await p.evaluate(() => {
    const px = (k, t, r) => shrCutFrame(k, t, r).getContext('2d').getImageData(0, 0, 192, 256).data.join();
    const pairs = [['kuji', { rare: false, no: 4, coat: 'tuxedo' }, { rare: true, no: 4, coat: 'siamese' }], ['luck', { rare: false, no: 1, luck: SHR_LUCK[1] }, { rare: true, no: 1, luck: SHR_LUCK[0] }]];
    return pairs.map(([k, n, r]) => [[0.2, 1, 1.9, 2.5, 3.6].every(t => px(k, t, n) === px(k, t, r)), [4.5, 6.5].every(t => px(k, t, n) !== px(k, t, r))]);
  });
  assert.deepStrictEqual(same, [[true, true], [true, true]], 'ก่อนช็อต 3 เหมือนกัน หลังจากนั้นต่างกัน: ' + JSON.stringify(same));
  assert.deepStrictEqual(p.errors, []);
});

test('ศาลเจ้า: คัตซีนเซียมซี แตะข้ามได้ จ่ายครั้งเดียว · ลายธรรมดาไม่มีลาง', async (b, base) => {
  // ลายธรรมดาไม่มีลาง · แตะคัตซีน = ข้ามไปผลทันที จ่ายครั้งเดียว
  const q = await open(b, base, { meta: rich(1000), rand: 0 });
  await tap(q, 'kuji'); await q.getByTestId('shr-kuji-go').click();
  await q.getByTestId('shr-anim').waitFor();
  assert.strictEqual(await q.getByTestId('shr-anim').getAttribute('data-rare'), '0', 'ลายธรรมดาไม่มีลาง');
  const s0 = Date.now();
  await q.getByTestId('shr-anim').click();
  await q.getByTestId('shr-reveal').waitFor();
  assert(Date.now() - s0 < 1500, 'แตะแล้วต้องข้ามทันที');
  assert.strictEqual(await q.getByTestId('shr-anim').count(), 0);
  assert.strictEqual((await q.getByTestId('shr-reveal-name').innerText()).trim(), 'ส้มลายเสือ');
  assert.strictEqual(await bal(q), 850, 'จ่าย 150 ครั้งเดียว');
  assert.deepStrictEqual(q.errors, []);
});

test('ศาลเจ้า: คัตซีนเซียมซีวันนี้ 大吉 มีลาง 吉 ไม่มี · แตะข้ามแล้วเห็นใบเซียมซี', async (b, base) => {
  // เซียมซีวันนี้: 大吉 มีลาง · 吉 ไม่มี · แตะข้ามแล้วเห็นใบเซียมซี
  for (const [r, jp, rare] of [[0.05, '大吉', '1'], [0.3, '吉', '0']]) {
    const d = await open(b, base, { rand: r });
    if (rare === '1') await d.clock.pauseAt(new Date('2026-11-29T10:05:00').getTime());
    await tap(d, 'luck');
    await d.getByTestId('shr-anim').waitFor();
    assert.strictEqual(await d.getByTestId('shr-anim').getAttribute('data-rare'), rare, jp);
    if (rare === '1') { await d.clock.runFor(4600); assert.strictEqual(await d.getByTestId('shr-anim').getAttribute('data-shot'), '3', '大吉: ช็อต 3 ที่ 4.6 วิ'); await snap(d, 'cut-daikichi-3', { animations: true }); await d.clock.resume(); }
    await d.getByTestId('shr-anim').click();
    await d.getByTestId('shr-slip').waitFor();
    assert.strictEqual(await d.getByTestId('shr-slip-luck').innerText(), jp);
    assert.deepStrictEqual(d.errors, []);
  }
});

test('ศาลเจ้า: คัตซีนเซียมซี ฉากและแมวกวักชุดมิโกะ (ทรงแมวพิกเซลตัวจริงของแอป ลายสามสี) · ช็อต 1 ลานศาลเจ้าครบ (โทริอิ ซันโด โคมหิน โคมะอินุ หอไหว้ กระดิ่ง ตู้ไซเซ็น แผงเอมะ ราวผูกเซียมซี ต้นไม้ศักดิ์สิทธิ์ ชิเมนาวะ ธงโนโบริ) · แมวใส่เสื้อขาว ฮากามะแดง ชิฮายะ ทาเคนากะ ถือกระดิ่งคางุระ', async (b, base) => {
  const p = await open(b, base);
  const got = await p.evaluate(() => {
    const kuji = { rare: false, no: 2, coat: 'tuxedo', name: 'ขาวดำ' };
    const parts = t => shrCutParts('kuji', t, kuji);
    // พิกเซลสีฮากามะ (--shred) ช่วงล่างของตัวแมวในช็อต 1 (แมวยืนกลางซันโด)
    const K = getComputedStyle(document.documentElement).getPropertyValue('--shred').trim().toLowerCase();
    const d = shrCutFrame('kuji', 1, kuji).getContext('2d').getImageData(80, 200, 48, 36).data;
    let red = 0; for (let i = 0; i < d.length; i += 4) if ('#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('') === K) red++;
    return { s1: parts(1), s2: parts(3), s4: parts(6), red };
  });
  const need1 = ['torii', 'sando', 'toro', 'komainu', 'haiden', 'suzu', 'saisen', 'ema', 'omikuji-kake', 'goshinboku', 'shimenawa', 'nobori', 'miko:hakui', 'miko:hibakama', 'miko:chihaya', 'miko:takenaga', 'kagura-suzu', 'miko:pixelcat'];
  assert.deepStrictEqual(need1.filter(x => !got.s1.includes(x)), [], 'ช็อต 1 ขาด: ' + JSON.stringify(got.s1));
  assert.deepStrictEqual(['miko:hakui', 'miko:chihaya', 'miko:takenaga', 'miko:pixelcat', 'box'].filter(x => !got.s2.includes(x)), [], 'ช็อต 2 ขาด: ' + JSON.stringify(got.s2));
  assert.deepStrictEqual(['haiden', 'miko:hakui', 'miko:hibakama', 'miko:pixelcat'].filter(x => !got.s4.includes(x)), [], 'ช็อต 4 ขาด: ' + JSON.stringify(got.s4));
  assert(got.red >= 40, 'ฮากามะแดงต้องเห็นที่ตัวแมวในช็อต 1: ' + got.red);
  assert.deepStrictEqual(p.errors, []);
});

test('ศาลเจ้า: คัตซีนเซียมซี ชุดมิโกะไม่ยื่นนอกทรงแมวพิกเซล (แขนเสื้อห้อยจากอุ้งเท้า ไม่เป็นก้อนข้างไหล่) · ยกเว้นแถบกระดาษที่หางและแขนที่ชูกระดิ่ง', async (b, base) => {
  const p = await open(b, base);
  const out = await p.evaluate(() => {
    const T = PixelCat._t, K = shcPal(), res = {};
    const alpha = cv => cv.getContext('2d').getImageData(0, 0, 48, 48).data;
    for (const [pose, mode, f] of [['sit', 'dance'], ['happy', 'box'], ['happy', 'hands']].flatMap(([a, m]) => SHC_BREATH[a].map(f => [a, m, f]))) {
      const [bc, bg] = shcCv(48, 48); T.draw(bg, T.frame(pose, f, 'light', 'calico', 'none'));
      const A = alpha(bc), M = alpha(shcMikoSprite(K, pose, f, mode).v), inBase = (x, y) => x >= 0 && y >= 0 && x < 48 && y < 48 && A[(y * 48 + x) * 4 + 3] > 40;
      const allowed = (x, y) => (x >= 40 && y >= 33 && y <= 42) || (mode === 'dance' && x >= 30 && x <= 43 && y >= 16 && y <= 37);
      let n = 0;
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
        if (M[(y * 48 + x) * 4 + 3] <= 40 || allowed(x, y)) continue;
        let near = false; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (inBase(x + dx, y + dy)) { near = true; break; }
        if (!near) n++;
      }
      res[pose + f + '/' + mode] = n;
    }
    return res;
  });
  assert.strictEqual(Object.keys(out).length, 6, 'ครบ 3 ชุด ชุดละ 2 เฟรม');
  for (const [k, n] of Object.entries(out)) assert(n <= 6, `ชุดมิโกะยื่นนอกทรงแมว ${n} จุด (${k}): ` + JSON.stringify(out));
  assert.deepStrictEqual(p.errors, []);
});

test('ศาลเจ้า: คัตซีนเซียมซี ชุดมิโกะและกล่องเซียมซีไม่บังหน้าแมว ตา จมูก ปากเห็นครบทุกจุดทุกเฟรมที่ใช้ในคัตซีน', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => {
    const T = PixelCat._t, res = { rare: false, no: 2, coat: 'tuxedo', name: 'ขาวดำ' }, tm = shcPal().dk ? 'dark' : 'light', used = new Set(), bad = new Set(), draw = window.shcMiko, sprite = window.shcMikoSprite; let at = null, n = 0;
    window.shcMikoSprite = (K, pose, f, mode) => { used.add([pose, f, mode].join()); at.face = T.POSES[pose](f).decals.filter(d => /^(e-?1|n|m)$/.test(d[3])).map(d => [Math.round(d[0]), Math.round(d[1])]); at.base = T.frame(pose, f, tm, 'calico', 'none'); at.id = [pose, f, mode].join(' '); return sprite(K, pose, f, mode); };
    window.shcMiko = (c, K, x, y, k, o) => { at = { ox: Math.round(x - 24 * k), oy: Math.round(y - 45 * k), k }; draw(c, K, x, y, k, o); };
    const hex = (d, i) => '#' + [0, 1, 2].map(j => d[i + j].toString(16).padStart(2, '0')).join('');
    try { for (let t = 0; t < 7; t += .05) { at = null; const d = shrCutFrame('kuji', t, res).getContext('2d').getImageData(0, 0, SHC_W, SHC_H).data, s = shcShot(t); if (!at || s === 4 || SHC_CUT.some(q => Math.abs(q - t) < .07)) continue;
      for (const [x, y] of at.face) { n++; if (hex(d, ((at.oy + y * at.k) * SHC_W + at.ox + x * at.k) * 4) !== at.base[y][x]) bad.add(`ช็อต ${s} ${at.id} จุด ${x},${y}`); } }
      for (const u of used) { const [pose, f, mode] = u.split(','), d = sprite(shcPal(), pose, +f, mode).v.getContext('2d').getImageData(0, 0, 48, 48).data, base = T.frame(pose, +f, tm, 'calico', 'none'); for (const q of T.POSES[pose](+f).decals) if (/^(e-?1|n|m)$/.test(q[3]) && hex(d, (Math.round(q[1]) * 48 + Math.round(q[0])) * 4) !== base[Math.round(q[1])][Math.round(q[0])]) bad.add(`ชุด ${u} จุด ${q[0]},${q[1]}`); }
    } finally { window.shcMiko = draw; window.shcMikoSprite = sprite; }
    return { bad: [...bad], used: [...used].sort(), n };
  });
  assert(r.n > 500, 'ต้องตรวจหน้าแมวหลายเฟรม ' + r.n); assert.deepStrictEqual([...new Set(r.used.map(u => u.replace(/,\d+,/, ' ')))], ['happy box', 'happy hands', 'sit dance'], 'ท่าที่ใช้ ' + r.used);
  assert(['happy box', 'happy hands', 'sit dance'].every(m => r.used.filter(u => u.replace(/,\d+,/, ' ') === m).length === 2), 'แต่ละท่าสลับ 2 เฟรมให้ดูหายใจ ' + r.used);
  assert.deepStrictEqual(r.bad.slice(0, 12), [], `ชุดหรือกล่องบังหน้าแมว ${r.bad.length} จุด`);
  assert.deepStrictEqual(p.errors, []);
});
