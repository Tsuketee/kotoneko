// e2e: ร้านออนไลน์ (ネット通販) · ได้โคบังจากผลการเรียน · สั่งของ รอส่งตามเวลาจริง เปิดกล่องพัสดุ · ถุงโชคดี · อาหารและตู้กับข้าว · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
// แบบที่เจ้าของเลือก (2026-11-24): ร้านออนไลน์แบบ ค คอมพิวเตอร์ในห้อง (หน้าเทียบ https://claude.ai/artifact/VSacbYufXmsaBRnhJGAqLN)
// ส่งปกติ 4 ชม. · ส่งด่วน 1 ชม. (+10 Energy ถ้ามีอาหาร · +20 โคบัง ถ้ามีของอื่น) · จ่ายตอนสั่ง ได้ของตอนเปิดกล่อง · ถุงโชคดียังได้ของทันทีเหมือนเดิม
// ตั้งข้อมูลก่อนเปิดแอปผ่าน localStorage แล้วกดและอ่านจากหน้าจอด้วย data-testid เท่านั้น
// สมุดโคบัง kn_meta.kbl = [[คีย์, จำนวน, เวลา ms, เหตุผล]] · คีย์ buy:<รหัส> / bag:<รหัส> = ของที่มี
const { assert, test, snap, FAKE_PACK, quest, SEED } = require('./harness');
const { open, kmeta, koban, shop, mastered, rich, T0, cat, item, add, pay, arrive } = require('./shop-kit');

test('ร้านโคบัง: ได้โคบังจากผลการเรียน (จำได้แม่นย้อนหลัง +2/ข้อ · รับภารกิจ +5 · ครบ 3 อย่าง +5 · สตรีค 7/30 วัน) · ไม่ได้ซ้ำ · ลืมแล้วจำได้ใหม่ไม่ได้อีก', async (b, base) => {
  const p = await open(b, base, { store: { kn5: mastered(31) }, streak: 7, missions: true });
  await shop(p);
  assert.strictEqual(await koban(p), 62 + 30, 'ย้อนหลัง 31 ข้อ = 62 + สตรีค 7 วัน 30');
  await p.getByTestId('shop-log-toggle').click();
  let log = await p.getByTestId('shop-log').innerText();
  await snap(p, 'wallet-log');
  assert(log.includes('จำได้แม่นเพิ่ม 31 ข้อ') && log.includes('+62') && log.includes('เรียนติดกัน 7 วัน') && log.includes('+30'), log);
  await p.reload(); await shop(p);
  assert.strictEqual(await koban(p), 92, 'เปิดแอปใหม่ต้องไม่ได้ซ้ำ');
  // รับภารกิจ: +5 ต่อภารกิจประจำ · พิเศษ +3 · ครบ 5 อย่างได้อีก +10 (แทนครบ 3 อย่าง +5 · เจ้าของอนุมัติ 2026-12-09) · Energy ได้ตามเดิม
  await p.getByTestId('nav-home').click();
  await quest(p);
  for (const id of ['rev', 'neu', 'dlg']) await p.getByTestId('mission-claim-' + id).click();
  await p.getByTestId('quest-close').click();
  await shop(p);
  assert.strictEqual(await koban(p), 92 + 15, 'ครบแค่ 3 อย่างยังไม่ได้โบนัส');
  await p.evaluate(() => { const d = M.pet.d; d.sp.forEach(id => { d.done[id] = 1; }); saveM(); goTab('home'); });
  await quest(p);
  for (const id of await p.evaluate(() => M.pet.d.sp)) await p.getByTestId('mission-claim-' + id).click();
  await p.getByTestId('quest-close').click();
  await shop(p);
  assert.strictEqual(await koban(p), 92 + 15 + 6 + 10);
  await p.getByTestId('shop-log-toggle').click();
  log = await p.getByTestId('shop-log').innerText();
  assert(log.includes('รับภารกิจ') && log.includes('ภารกิจครบ 5 อย่าง'), log);
  assert.strictEqual((await kmeta(p)).pet.energy, 90, 'Energy จากภารกิจ 70 + พิเศษ 20');
  // ลืมไป 1 ข้อแล้วจำได้ใหม่: จุดสูงสุดเดิมคือ 31 จึงไม่ได้เพิ่ม · จำได้แม่นข้อใหม่จริง (32) ถึงได้ +2
  for (const [n, want] of [[30, 123], [31, 123], [32, 125]]) {
    await p.evaluate(k => localStorage.setItem('kn5', JSON.stringify(k)), mastered(n));
    await p.reload(); await shop(p);
    assert.strictEqual(await koban(p), want, 'จำได้แม่น ' + n + ' ข้อ');
  }
  // สตรีค 30 วัน: ได้ทั้ง 7 วัน (+30) และ 30 วัน (+100) ครั้งเดียวต่อรอบ
  const q = await open(b, base, { streak: 30 });
  await shop(q);
  assert.strictEqual(await koban(q), 130);
  await q.reload(); await shop(q);
  assert.strictEqual(await koban(q), 130, 'สตรีครอบเดิมไม่ได้ซ้ำ');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ร้านออนไลน์: แตะของแล้วลองใส่ · ใส่ตะกร้ายังไม่จ่าย · สั่งแล้วจ่ายโคบังทันที แต่ของยังไม่มาจนครบเวลาส่ง ใส่ไม่ได้ · พัสดุถึงแล้วกล่องโผล่ในห้อง แตะเปิด ได้ของ ไปใส่ที่คลังสะสม · ของจากเป้าการเรียนและของเร็วๆ นี้สั่งไม่ได้ · ไม่มีเงินจริง', async (b, base) => {
  const p = await open(b, base, { meta: rich(500), clock: T0 });
  await p.evaluate(() => PixelCat._t.setBox(false));
  await shop(p);
  const t = await p.locator('#app').innerText();
  assert(t.includes('ไม่ใช้เงินจริง') && !/฿|บาท|THB/.test(t), t.slice(0, 400));
  assert.strictEqual(await koban(p), 500);
  // แตะ → หน้าต่างลองใส่ (ยังไม่จ่าย)
  await cat(p, 'old');
  await (await item(p, 'coat:siamese')).click();
  const sh = p.getByTestId('shop-sheet');
  assert((await sh.innerText()).includes('วิเชียรมาศ') && (await sh.innerText()).includes('หายาก'));
  assert.strictEqual(await p.getByTestId('shop-preview').getAttribute('data-coat'), 'siamese', 'ลองใส่ลายที่แตะ');
  assert.strictEqual(await p.getByTestId('shop-add').innerText(), 'ใส่ตะกร้า · 300 โคบัง');
  await snap(p, 'detail-tryon');
  await p.getByTestId('shop-add').click();
  assert.match(await p.getByTestId('ns-cart-open').innerText(), /1/);
  assert.strictEqual(await koban(p), 500, 'ใส่ตะกร้ายังไม่จ่าย');
  // ตะกร้า → ส่งปกติ 4 ชม. → สั่ง: จ่ายทันที
  await p.getByTestId('ns-cart-open').click();
  assert.strictEqual(await p.getByTestId('ns-ship-std').getAttribute('aria-pressed'), 'true', 'ส่งปกติเป็นค่าเริ่มต้น');
  assert.strictEqual(await p.getByTestId('ns-total-kb').innerText(), '300');
  await snap(p, 'cart');
  await p.getByTestId('ns-pay').click();
  await p.getByTestId('ns-track').waitFor();
  assert.strictEqual(await koban(p), 200);
  assert.match(await p.getByTestId('ns-track').innerText(), /ถึงประมาณ 14:00/);
  await snap(p, 'track');
  assert.strictEqual((await kmeta(p)).pet.coat || 'cream', 'cream');
  // ระหว่างส่ง: ในร้านขึ้น "กำลังส่ง" · คลังสะสมยังใส่ไม่ได้ · หน้าแรกไม่มีกล่อง
  await cat(p, 'old');
  assert((await (await item(p, 'coat:siamese')).innerText()).includes('กำลังส่ง'));
  await shop(p); await p.getByTestId('shop-go-col').click();
  assert.strictEqual(await p.getByTestId('col-coat:siamese').count(), 0, 'ของที่ยังไม่มาใส่ไม่ได้');
  assert((await p.locator('#app').innerText()).includes('กำลังส่ง'));
  await p.getByTestId('nav-home').click();
  assert.strictEqual(await p.getByTestId('parcel-open').count(), 0, 'ยังไม่ถึงเวลาส่ง');
  assert.strictEqual(await p.evaluate(() => PixelCat._t.boxOn()), false);
  // ครบ 4 ชม.: กล่องโผล่ในห้อง + ปุ่มเปิดกล่อง
  await p.clock.fastForward(4 * 3600e3);
  await p.getByTestId('parcel-open').waitFor();
  assert.strictEqual(await p.evaluate(() => PixelCat._t.boxOn()), true, 'กล่องพัสดุอยู่ในฉากห้อง');
  await snap(p, 'parcel-in-room');
  await p.getByTestId('parcel-open').click();
  assert((await p.getByTestId('parcel-dialog').innerText()).includes('วิเชียรมาศ'));
  await snap(p, 'parcel-dialog');
  await p.getByTestId('parcel-take').click();
  await p.getByTestId('toast').filter({ hasText: 'คลังสะสม' }).waitFor();
  assert.strictEqual(await p.getByTestId('parcel-open').count(), 0);
  assert.strictEqual(await p.evaluate(() => PixelCat._t.boxOn()), false, 'เปิดแล้วกล่องหายจากห้อง');
  await shop(p); await p.getByTestId('shop-go-col').click();
  await p.getByTestId('col-coat:siamese').click();
  assert.strictEqual((await kmeta(p)).pet.coat, 'siamese');
  // โคบังไม่พอ: ปุ่มสั่งกดไม่ได้และบอกว่าขาดเท่าไร
  await shop(p);
  assert((await (await item(p, 'coat:siamese')).innerText()).includes('ใส่อยู่'));
  await add(p, 'old', 'coat:orange'); await add(p, 'old', 'coat:white');
  await p.getByTestId('ns-cart-open').click();
  assert(await p.getByTestId('ns-pay').isDisabled());
  assert((await p.getByTestId('ns-cart').innerText()).includes('ขาดอีก 200 โคบัง'));
  await p.getByTestId('ns-dec-coat:white').click();
  assert(!(await p.getByTestId('ns-pay').isDisabled()), 'เอาออกแล้วพอจ่าย');
  // สามสีได้จากเป้าการเรียน · ของแต่งบ้านยังไม่ได้วาด = เร็วๆ นี้ สั่งไม่ได้
  await shop(p); await cat(p, 'old');
  await (await item(p, 'coat:calico')).click();
  assert((await p.getByTestId('shop-sheet').innerText()).includes('จำได้แม่นครบ 250 ข้อ'));
  assert.strictEqual(await p.getByTestId('shop-add').count(), 0);
  await p.getByTestId('shop-sheet-close').click();
  // ของแต่งบ้านวาดลงห้องแล้ว (v196) สั่งได้
  await cat(p, 'home'); await (await item(p, 'room:daruma')).click();
  assert(!(await p.getByTestId('shop-sheet').innerText()).includes('เร็วๆ นี้'));
  assert.strictEqual(await p.getByTestId('shop-add').count(), 1, 'ดารุมะใส่ตะกร้าได้');
  await p.getByTestId('shop-sheet-close').click();
  // เครื่องประดับส่งด่วน 1 ชม. (+20 โคบัง) แล้วใส่/ถอดที่คลังสะสม
  const q = await open(b, base, { meta: rich(140), clock: T0 });
  await shop(q); await add(q, 'acc', 'acc:bow');
  await q.getByTestId('ns-cart-open').click(); await q.getByTestId('ns-ship-exp').click();
  assert.strictEqual(await q.getByTestId('ns-total-kb').innerText(), '140', 'โบว์ 120 + ส่งด่วน 20');
  await q.getByTestId('ns-pay').click(); await q.getByTestId('ns-track').waitFor();
  assert.strictEqual(await koban(q), 0);
  await arrive(q, 3600e3); await q.getByTestId('parcel-take').click();
  await shop(q); await q.getByTestId('shop-go-col').click();
  await q.getByTestId('col-acc:bow').click(); assert.strictEqual((await kmeta(q)).pet.acc, 'bow');
  await q.getByTestId('col-acc:bow').click(); assert.strictEqual((await kmeta(q)).pet.acc, 'none', 'แตะอีกครั้ง = ถอด');
  // กระต่าย: ไม่มีเครื่องประดับและลายขน แต่มีอาหาร
  const r = await open(b, base, { pet: { sp: 1 } });
  await shop(r);
  assert.strictEqual(await r.getByTestId('shop-tab-acc').count(), 0, 'กระต่ายไม่มีหมวดเครื่องประดับ');
  await cat(r, 'old');
  assert.strictEqual(await r.locator('[data-testid^="shop-item-coat:"], [data-testid^="shop-item-acc:"]').count(), 0);
  assert(await r.getByTestId('food-item-milk').isVisible());
  assert.deepStrictEqual([...p.errors, ...q.errors, ...r.errors], []);
});

test('ถุงโชคดี: ก่อนจ่ายบอกรายชื่อของและโอกาส · ราคา 150 หรือค่าเฉลี่ยของที่เหลือลบ 10% แล้วแต่อันไหนต่ำกว่า · อนิเมชันเปิดถุง · ได้ของทันทีไม่ต้องรอส่ง · ได้ของที่ยังไม่มีไม่ซ้ำจนครบ', async (b, base) => {
  // เปิดหนึ่งครั้งพร้อมอนิเมชัน
  const p = await open(b, base, { meta: rich(1000) });
  await shop(p);
  await p.getByTestId('shop-bag-open').click();
  const dlg = p.getByTestId('shop-bag-dialog');
  await dlg.waitFor();
  const txt = await dlg.innerText();
  const names = ['ส้มลายเสือ', 'เทาลายเสือ', 'ขาวล้วน', 'ดำล้วน', 'ขาวดำ', 'สีสวาด', 'วิเชียรมาศ', 'ผ้าพันคอ', 'โบว์', 'ลูกบอลกระดิ่ง', 'ไม้ตกแมวขนนก', 'คอนโดแมวไม้', 'ตุ๊กตาดารุมะ', 'โปสเตอร์ภูเขา', 'ต้นไม้กระถางใหญ่', 'พรมลายคลื่น', // ของเล่นวาดในห้องแล้ว (v195) จึงอยู่ในถุง
    'แว่นตากลม', 'ปลอกคอกระดิ่ง', 'ผ้ากันเปื้อนแดง', 'หูกระต่ายผูกคอ', 'ปลอกคอป้ายชื่อรูปปลา', 'เสื้อกันฝนสีเหลือง', 'ผ้าคลุมฮีโร่', // ของตกแต่งร้านออนไลน์ (v206)
    'หน้ากากจิ้งจอก', 'มงกุฎดอกไม้', 'ผ้าโพกคอลายคลื่น', 'เสื้อฮัปปิเทศกาล']; // ของที่มีเฉพาะในถุงโชคดี (v206 · docs/PET_PIXEL.md)
  assert(names.every(n => txt.includes(n)) && !txt.includes('สามสี'), 'รายชื่อเฉพาะของที่สุ่มได้: ' + txt);
  assert((await p.getByTestId('shop-bag-odds').innerText()).includes('1/27'));
  assert.strictEqual(await p.getByTestId('shop-bag-price').innerText(), '136', 'ค่าเฉลี่ย 27 ชิ้น 4090/27 = 151 ลบ 10% = 136 ต่ำกว่า 150');
  await snap(p, 'bag-ask');
  await p.getByTestId('shop-bag-confirm').click();
  await p.getByTestId('bag-anim').waitFor();
  await p.waitForTimeout(400); await snap(p, 'bag-anim-mid', { animations: true });
  await p.getByTestId('bag-reveal').waitFor();
  const got = (await p.getByTestId('bag-reveal-name').innerText()).trim();
  assert(names.includes(got), got);
  await p.waitForTimeout(600); await snap(p, 'bag-reveal');
  assert.strictEqual(await p.getByTestId('bag-anim').count(), 0, 'อนิเมชันจบแล้วหายไป');
  await p.getByTestId('bag-reveal-close').click();
  assert.strictEqual(await koban(p), 864);
  const gotId = (await kmeta(p)).kbl.find(r => r[0].startsWith('bag:'))[0].slice(4);
  if (['acc:kitsune', 'acc:hanakan', 'acc:tenugui', 'acc:happi'].includes(gotId)) { await p.getByTestId('shop-go-col').click(); assert((await p.getByTestId('col-' + gotId).innerText()).includes('มีแล้ว'), 'ของเฉพาะถุงโชคดีไม่อยู่ในร้าน ขึ้นในคลังว่ามีแล้ว') } else {
  await p.getByTestId(gotId.startsWith('coat:') ? 'shop-tab-old' : gotId.startsWith('toy:') ? 'shop-tab-toy' : gotId.startsWith('room:') ? 'shop-tab-home' : 'shop-tab-acc').click();
  assert((await p.getByTestId('shop-item-' + gotId).innerText()).includes('มีแล้ว')) }
  // เปิดจนครบ (ปิดอนิเมชันในระบบ = ข้ามอนิเมชัน) ได้ครบ 27 ชิ้นไม่ซ้ำ แล้วถุงปิด
  const q = await open(b, base, { meta: rich(5000), reduce: true });
  await shop(q);
  const seen = [];
  for (let i = 0; i < names.length; i++) {
    await q.getByTestId('shop-bag-open').click(); await q.getByTestId('shop-bag-confirm').click();
    assert.strictEqual(await q.getByTestId('bag-anim').count(), 0, 'ปิดอนิเมชันในระบบต้องไม่เล่น');
    seen.push((await q.getByTestId('bag-reveal-name').innerText()).trim());
    await q.getByTestId('bag-reveal-close').click();
  }
  assert.deepStrictEqual([...seen].sort(), [...names].sort(), 'ไม่ซ้ำและครบ: ' + seen);
  assert((await q.getByTestId('shop-bag-open').innerText()).includes('สะสมครบ'));
  assert(await q.getByTestId('shop-bag-open').isDisabled());
  // เหลือแต่ของ 120 สองชิ้น: ค่าเฉลี่ย 120 ลบ 10% = 108
  const own = ['coat:orange', 'coat:silver', 'coat:white', 'coat:black', 'coat:tuxedo', 'coat:korat', 'coat:siamese', 'toy:ball', 'toy:wand', 'toy:tower', 'room:daruma', 'room:poster', 'room:plant', 'room:rug', ...['megane', 'suzu', 'yodare', 'bowtie', 'tag', 'rain', 'mant', 'kitsune', 'hanakan', 'tenugui', 'happi'].map(k => 'acc:' + k)].map(id => ['buy:' + id, -1, 1, 'ทดสอบ']);
  const r = await open(b, base, { meta: { kbl: [['test:seed', 500, 1, 'ทดสอบ'], ...own] } });
  await shop(r); await r.getByTestId('shop-bag-open').click();
  assert.strictEqual(await r.getByTestId('shop-bag-price').innerText(), '108');
  assert((await r.getByTestId('shop-bag-odds').innerText()).includes('1/2'));
  assert.deepStrictEqual([...p.errors, ...q.errors, ...r.errors], []);
});

test('ถุงโชคดี: เหลือชิ้นเดียว ราคาเต็มของชิ้นนั้น (ไม่มีอะไรให้สุ่ม · เจ้าของอนุมัติ 2026-12-08 E8)', async (b, base) => {
  const own = ['coat:orange', 'coat:silver', 'coat:white', 'coat:black', 'coat:tuxedo', 'coat:korat', 'coat:siamese', 'toy:wand', 'toy:tower', 'room:daruma', 'room:poster', 'room:plant', 'room:rug', ...['scarf', 'bow', 'megane', 'suzu', 'yodare', 'bowtie', 'tag', 'rain', 'mant', 'kitsune', 'hanakan', 'tenugui', 'happi'].map(k => 'acc:' + k)].map(id => ['buy:' + id, -1, 1, 'ทดสอบ']);
  const p = await open(b, base, { meta: { kbl: [['test:seed', 500, 1, 'ทดสอบ'], ...own] } });
  await shop(p); await p.getByTestId('shop-bag-open').click();
  assert((await p.getByTestId('shop-bag-odds').innerText()).includes('1/1'));
  assert.strictEqual(await p.getByTestId('shop-bag-price').innerText(), '60', 'เหลือลูกบอลกระดิ่ง 60 ชิ้นเดียว');
  assert.deepStrictEqual(p.errors, []);
});

test('อาหาร: ร้านออนไลน์ทุกชนิดลดหิวอย่างน้อย 1 และสนิทอย่างน้อย 0.28 ต่อ Energy แต่คุ้มน้อยกว่าอาหารในแมพที่คุ้มที่สุด (ราคารวมค่าส่ง · เจ้าของอนุมัติ 2026-12-08 E9)', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => FOOD.map(f => ({ k: f.k, net: f.src === 'net', h: f.h / (f.me || f.e), b: f.b / (f.me || f.e) })));
  const net = r.filter(x => x.net), map = r.filter(x => !x.net);
  for (const f of net) {
    assert(f.h >= 1 && f.b >= .28, f.k + ' คุ้มน้อยเกินไป ' + JSON.stringify(f));
    assert(f.h < Math.max(...map.map(x => x.h)), f.k + ' ลดหิวคุ้มกว่าอาหารในแมพ');
  }
  assert.deepStrictEqual(p.errors, []);
});

test('อาหาร: สั่งด้วย Energy จ่ายตอนสั่ง เข้าตู้กับข้าวตอนเปิดกล่อง · หน้าต่างให้อาหารมีรูปอาหาร · ป้อนแล้วสนิทเพิ่ม หิวลด ของในตู้ลด Energy ไม่ลด · อิ่มแล้วไม่กิน · หิวเพิ่มชั่วโมงละ 4', async (b, base) => {
  const T = new Date('2026-11-23T10:00:00').getTime();
  const p = await open(b, base, { clock: T, pet: { energy: 100, bond: 0, hg: 44, ht: T } });
  await shop(p); await cat(p, 'old');
  assert((await p.getByTestId('food-item-fish').getAttribute('aria-label')).includes('ในตู้ 0'));
  await add(p, 'old', 'fish'); await add(p, 'old', 'milk');
  await pay(p);
  assert.strictEqual((await kmeta(p)).pet.energy, 40, 'จ่าย Energy ตอนสั่ง 45 + 15');
  assert.deepStrictEqual((await kmeta(p)).pet.food || {}, {}, 'ยังไม่เข้าตู้จนกว่าจะเปิดกล่อง');
  // Energy ไม่พอ: ซูชิ 70
  await add(p, 'old', 'sushi'); await p.getByTestId('ns-cart-open').click();
  assert(await p.getByTestId('ns-pay').isDisabled(), 'Energy 40 ไม่พอซูชิ 70');
  assert((await p.getByTestId('ns-cart').innerText()).includes('Energy ไม่พอ'));
  await p.getByTestId('ns-dec-sushi').click();
  // ครบ 4 ชม. เปิดกล่อง → เข้าตู้
  await arrive(p, 4 * 3600e3);
  await p.getByTestId('parcel-take').click();
  assert.deepStrictEqual((await kmeta(p)).pet.food, { fish: 1, milk: 1 });
  assert.strictEqual(await p.getByTestId('pet-hunger').getAttribute('aria-valuenow'), '60', 'รอ 4 ชม. หิว 44 + 16');
  await p.getByTestId('pet-feed').click();
  await p.getByTestId('feed-dialog').waitFor();
  for (const k of ['milk', 'katsuo', 'dango', 'tamago', 'onigiri', 'fish', 'udon', 'sushi']) assert(await p.getByTestId('food-img-' + k).isVisible(), 'รูปอาหาร ' + k);
  assert(await p.getByTestId('feed-katsuo').isDisabled(), 'ไม่มีในตู้กดไม่ได้');
  assert((await p.getByTestId('feed-fish').innerText()).includes('×1'));
  await snap(p, 'feed-dialog');
  await p.getByTestId('feed-fish').click();
  assert.strictEqual(await p.getByTestId('feed-dialog').count(), 0, 'ป้อนแล้วหน้าต่างปิด');
  const m = await kmeta(p);
  assert.deepStrictEqual([m.pet.energy, m.pet.bond, m.pet.food.fish], [40, 16, 0]);
  assert.strictEqual(await p.getByTestId('pet-hunger').getAttribute('aria-valuenow'), '0');
  assert.match(await p.getByTestId('pet-bond').innerText(), /16 \/ 120/);
  await p.getByTestId('pet-feed').scrollIntoViewIfNeeded(); await snap(p, 'after-feed');
  // อิ่มแล้ว (หิวน้อยกว่า 10) ไม่กิน ของในตู้ไม่ลด
  await p.getByTestId('pet-feed').click(); await p.getByTestId('feed-milk').click();
  await p.getByTestId('toast').filter({ hasText: 'อิ่มแล้ว' }).waitFor();
  assert.deepStrictEqual([(await kmeta(p)).pet.food.milk, (await kmeta(p)).pet.bond], [1, 16]);
  await p.getByTestId('feed-close').click();
  // ผ่านไป 10 ชั่วโมง หิว 40
  await p.clock.fastForward('10:00:00');
  await p.getByTestId('nav-shop').click(); await p.getByTestId('nav-home').click();
  assert.strictEqual(await p.getByTestId('pet-hunger').getAttribute('aria-valuenow'), '40');
  // ตู้ว่าง: หน้าต่างบอกให้ไปสั่งที่ร้าน → เปิดร้านที่หมวดอาหาร
  const q = await open(b, base, {});
  await q.getByTestId('pet-feed').click();
  assert((await q.getByTestId('feed-dialog').innerText()).includes('ตู้กับข้าวว่าง'));
  await q.getByTestId('feed-go-shop').click();
  assert(await q.getByTestId('food-item-pate').isVisible());
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('ร้านออนไลน์: อาหารแมวต่างประเทศ (ไม่ปรุงรส) ใช้ Energy · ส่งด่วน +10 Energy · หลายคำสั่งซื้อพร้อมกัน แต่ละกล่องมีเวลาส่งของตัวเอง · ตู้กับข้าวนับของที่กำลังส่งด้วย', async (b, base) => {
  const p = await open(b, base, { clock: T0, pet: { energy: 200, food: { jerky: 8 } } });
  await p.evaluate(() => PixelCat._t.setBox(false));
  await shop(p);
  assert.strictEqual(await p.getByTestId('shop-tab-ffood').getAttribute('aria-selected'), 'true', 'เปิดร้านมาที่อาหารต่างประเทศ');
  assert.deepStrictEqual(await p.evaluate(() => FOOD.filter(f => f.src === 'net').map(f => [f.k, f.n, f.e])), [['jerky', 'อกไก่อบแห้ง', 25], ['pate', 'ปาเต้ทูน่า', 35], ['stew', 'สตูว์ไก่ฟักทอง', 40], ['lamb', 'เนื้อแกะบด', 50], ['salmon', 'แซลมอนนึ่ง', 60]]);
  assert((await p.getByTestId('food-item-pate').innerText()).includes('ไม่ปรุงรส') || (await p.getByTestId('food-item-pate').innerText()).includes('สูตรฝรั่งเศส'));
  // คำสั่งที่ 1: ปาเต้ ×2 ส่งปกติ = 70
  await add(p, 'ffood', 'pate'); await add(p, 'ffood', 'pate');
  await pay(p, 'std');
  // คำสั่งที่ 2: แซลมอน ส่งด่วน = 60 + 10
  await add(p, 'ffood', 'salmon'); await p.getByTestId('ns-cart-open').click(); await p.getByTestId('ns-ship-exp').click();
  assert.strictEqual(await p.getByTestId('ns-total-en').innerText(), '70', 'แซลมอน 60 + ส่งด่วน 10');
  assert.strictEqual(await p.getByTestId('ns-total-kb').count(), 0, 'ไม่มีของที่ใช้โคบัง ไม่ต้องจ่ายโคบัง');
  await p.getByTestId('ns-pay').click(); await p.getByTestId('ns-track').waitFor();
  assert.strictEqual((await kmeta(p)).pet.energy, 60);
  const orders = await p.locator('[data-testid^="ns-order-"]').allInnerTexts();
  assert.strictEqual(orders.length, 2, 'สองคำสั่งซื้อพร้อมกัน');
  assert(orders.some(o => /ถึงประมาณ 14:00/.test(o)) && orders.some(o => /ถึงประมาณ 11:00/.test(o)), orders.join(' | '));
  await snap(p, 'two-orders');
  // ตู้กับข้าวชนิดละไม่เกิน 9 นับของที่กำลังส่ง: มีอกไก่ 8 ชิ้น หยิบได้อีก 1
  await cat(p, 'ffood'); await p.getByTestId('food-item-jerky').click(); await p.getByTestId('shop-add').click();
  await p.getByTestId('food-item-jerky').click();
  assert(await p.getByTestId('shop-add').isDisabled(), 'ตู้เต็มแล้ว');
  assert((await p.getByTestId('shop-sheet').innerText()).includes('ตู้กับข้าวเต็ม'));
  await p.getByTestId('shop-sheet-close').click();
  // 1 ชม.: กล่องด่วนถึงก่อน
  await arrive(p, 3600e3);
  assert((await p.getByTestId('parcel-dialog').innerText()).includes('แซลมอนนึ่ง'));
  await p.getByTestId('parcel-take').click();
  assert.deepStrictEqual((await kmeta(p)).pet.food, { jerky: 8, salmon: 1 });
  assert.strictEqual(await p.getByTestId('parcel-open').count(), 0, 'กล่องปกติยังไม่ถึง');
  // อีก 3 ชม.: กล่องปกติถึง
  await arrive(p, 3 * 3600e3);
  await p.getByTestId('parcel-take').click();
  assert.deepStrictEqual((await kmeta(p)).pet.food, { jerky: 8, salmon: 1, pate: 2 });
  await p.getByTestId('pet-feed').click();
  assert.match(await p.getByTestId('feed-pate').innerText(), /×2/);
  await snap(p, 'feed-foreign');
  assert.deepStrictEqual(p.errors, []);
});

test('ร้านโคบัง: เปิดระดับ N4 คะนะไม่ได้โคบังซ้ำ · ของเป้าการเรียนได้แล้วไม่หายเมื่อเปลี่ยนระดับ · ผู้ใช้ที่ได้ซ้ำไปแล้วไม่ถูกหัก (เจ้าของอนุมัติ 2026-12-08 E1 E2)', async (b, base) => {
  const kana = (n, pre = 'ka') => Object.fromEntries(Array.from({ length: n }, (_, i) => [pre + i, { b: 4, d: '2026-01-01' }]));
  const lv = async (p, l) => { await p.evaluate(([l, pack]) => { localStorage.setItem('kn_level', l); if (l === 'n4') localStorage.setItem('kn_pack_n4', JSON.stringify(pack)); }, [l, FAKE_PACK]); await p.reload(); };
  const own = p => p.evaluate(() => kbOwns('coat:calico'));
  const p = await open(b, base, { store: { ka1: kana(208), kn5: kana(50, 'k') } });
  await shop(p);
  assert.strictEqual(await koban(p), 516, 'คะนะ 208 + คันจิ 50 = 258 ข้อ');
  assert.strictEqual(await own(p), true, 'จำได้แม่น 258 ข้อ ได้ลายสามสี (250)');
  await lv(p, 'n4'); await shop(p);
  assert.strictEqual(await p.evaluate(() => LEVELS[LV].n), 'N4');
  assert.strictEqual(await koban(p), 516, 'เปิด N4 แล้วคะนะต้องไม่ได้โคบังซ้ำ');
  assert.strictEqual(await own(p), true, 'ลายสามสียังอยู่ตอนเรียน N4');
  await p.evaluate(k => localStorage.setItem('kn4', JSON.stringify(k)), { 試: { b: 4, d: '2026-01-01' }, 験: { b: 4, d: '2026-01-01' } });
  await p.reload(); await shop(p);
  assert.strictEqual(await koban(p), 520, 'จำคันจิ N4 ได้แม่นข้อใหม่ 2 ข้อ +4');
  await lv(p, 'n5'); await shop(p);
  assert.strictEqual(await koban(p), 520, 'กลับ N5 ไม่ได้ซ้ำ');
  assert.strictEqual(await own(p), true);
  const old = new Date('2026-11-01T10:00:00').getTime();
  const q = await open(b, base, { meta: { kbl: [['mast:N5:258', 516, old, 'จำได้แม่นเพิ่ม 258 ข้อ'], ['mast:N4:208', 416, old, 'จำได้แม่นเพิ่ม 208 ข้อ']] }, store: { ka1: kana(208), kn5: kana(51, 'k') } });
  await shop(q);
  assert.strictEqual(await koban(q), 932, 'ผู้ใช้ที่ได้คะนะซ้ำไปแล้วไม่ถูกหักคืน และยังไม่ได้เพิ่มจนกว่าจะจำได้แม่นเกินยอดที่ได้ไป');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});
// เปิดแอปทุกวันตั้งแต่วันที่ from ถึง to ทำถึงเป้าทุกวัน · want = {วันที่: ยอดโคบังที่ต้องได้}
async function streakDays(p, from, to, want) {
  for (let d = from; d <= to; d++) {
    await p.clock.fastForward(864e5);
    await p.evaluate(() => { M.days[dstr(new Date())] = M.goal; saveM(); });
    await p.reload({ waitUntil: 'domcontentloaded' }); // สคริปต์ของแอปรันจบก่อนเหตุการณ์นี้
    if (want[d] != null) { await shop(p); assert.strictEqual(await koban(p), want[d], 'วันที่ ' + d); }
  }
}
// เดินสตรีคทีละวันจาก from ถึง to แล้วดูยอดโคบังและบันทึก · แบ่งช่วงละราว 12 วัน ให้แต่ละข้อไม่ใกล้เพดานเวลา 30 วินาที
const streakRun = async (b, base, { streak, first, why, to, want, logs }) => {
  const p = await open(b, base, { streak, clock: T0 });
  await shop(p);
  assert.strictEqual(await koban(p), first, why);
  await streakDays(p, streak + 1, to, want);
  await p.getByTestId('shop-log-toggle').click();
  const log = await p.getByTestId('shop-log').innerText();
  for (const n of logs) assert(log.includes(`เรียนติดกัน ${n} วัน`), n + ' ' + log);
  assert.deepStrictEqual(p.errors, []);
};
test('ร้านโคบัง: สตรีคยาวได้ +30 ทุก 7 วัน และ +100 ทุก 30 วันตลอดรอบ (เจ้าของอนุมัติ 2026-12-08 E7) · ไม่จ่ายย้อนหลังรวดเดียว · วันที่ 13 ถึง 24', (b, base) => streakRun(b, base, { streak: 13, first: 30, why: 'สตรีค 13 วัน ได้รอบ 7 วันครั้งเดียว', to: 24, want: { 14: 60, 20: 60, 21: 90, 24: 90 }, logs: [14, 21] }));
test('ร้านโคบัง: สตรีคยาวได้ +30 ทุก 7 วัน และ +100 ทุก 30 วันตลอดรอบ · ไม่จ่ายย้อนหลังรวดเดียว · วันที่ 24 ถึง 35', (b, base) => streakRun(b, base, { streak: 24, first: 30, why: 'สตรีค 24 วัน ได้แค่รอบล่าสุด (21 = 7×3)', to: 35, want: { 28: 60, 29: 60, 30: 160, 35: 190 }, logs: [28, 30, 35] }));
test('ร้านโคบัง: สตรีคต่อจากวันที่ 34 ถึง 47 ได้ทุกรอบ 7 วัน', (b, base) => streakRun(b, base, { streak: 34, first: 130, why: 'สตรีค 34 วัน ได้แค่รอบล่าสุด (28 = 7×4 · 30)', to: 47, want: { 35: 160, 41: 160, 42: 190, 47: 190 }, logs: [35, 42] }));
test('ร้านโคบัง: สตรีคต่อจากวันที่ 47 ถึง 60 ได้ทุกรอบ 7 และ 30 วัน', (b, base) => streakRun(b, base, { streak: 47, first: 130, why: 'สตรีค 47 วัน ได้แค่รอบล่าสุด (42 = 7×6 · 30)', to: 60, want: { 49: 160, 56: 190, 59: 190, 60: 290 }, logs: [49, 56, 60] }));
test('ร้านโคบัง: ผู้ใช้เดิมสตรีคยาว 63 วัน ได้แค่รอบล่าสุด', async (b, base) => {
  const q = await open(b, base, { streak: 63 });
  await shop(q);
  assert.strictEqual(await koban(q), 130, 'ผู้ใช้เดิมสตรีค 63 วัน ได้แค่รอบล่าสุด (63 = 7×9 · 60 = 30×2)');
  assert.deepStrictEqual(q.errors, []);
});
test('สมุดโคบัง: ยาวเกิน 300 รายการแล้วย่อ · ยอดคงเหลือ ของที่มี และรายการกันได้ซ้ำยังอยู่', async (b, base) => {
  const old = Date.now() - 200 * 864e5;
  const rows = [['buy:acc:bow', -120, old, 'แลกโบว์'], ['mast:N5:10', 20, old, 'จำได้แม่นเพิ่ม 10 ข้อ'], ['s7:2026-01-01', 30, old, 'เรียนติดกัน 7 วัน']];
  for (let i = 0; i < 400; i++) rows.push(['m:2025-' + i + ':rev', 5, old, 'รับภารกิจ']);
  const p = await open(b, base, { meta: { kbl: rows }, missions: true });
  const m = await kmeta(p);
  assert(m.kbl.length <= 300, 'ย่อแล้วเหลือ ' + m.kbl.length);
  assert.strictEqual(m.kbl.reduce((a, r) => a + r[1], 0), -120 + 20 + 30 + 2000, 'ยอดคงเหลือเท่าเดิม');
  assert(['buy:acc:bow', 'mast:N5:10', 's7:2026-01-01'].every(k => m.kbl.some(r => r[0] === k)), 'คีย์ที่ต้องใช้กันได้ซ้ำยังอยู่');
  await shop(p);
  assert.strictEqual(await koban(p), 1930);
  await p.getByTestId('shop-tab-acc').click();
  assert((await p.getByTestId('shop-item-acc:bow').innerText()).includes('มีแล้ว'));
  assert.deepStrictEqual(p.errors, []);
});

test('อาหาร: รูปพิกเซลครบทั้ง 8 ชนิด (นม ข้าวโรยปลาโอแห้ง ดังโงะ ไข่ม้วน ข้าวปั้น ปลาย่าง อุด้ง ซูชิ) ตารางละ 32×32 ใช้แต่สีที่มีในชุดสี และวาดลงหน้าต่างให้อาหารจริง', async (b, base) => {
  const p = await open(b, base, { pet: { food: { milk: 1, katsuo: 1, dango: 1, tamago: 1, onigiri: 1, fish: 1, udon: 1, sushi: 1 } } });
  const bad = await p.evaluate(() => FOOD.flatMap(f => {
    const rows = FOODART[f.art || f.k];
    if (!rows) return [f.k + ': ไม่มีรูป'];
    if (rows.length !== 32) return [f.k + ': มี ' + rows.length + ' แถว'];
    return rows.flatMap((r, y) => [...(r.length !== 32 ? [f.k + ' แถว ' + y + ': กว้าง ' + r.length] : []), ...[...r].filter(ch => ch !== '.' && !FPAL[ch]).map(ch => f.k + ' แถว ' + y + ': ไม่มีสี "' + ch + '"')]);
  }));
  assert.deepStrictEqual(bad, []);
  assert.deepStrictEqual(await p.evaluate(() => FOOD.filter(f => !f.src).map(f => [f.k, f.n, f.e, f.b, f.h])), [['milk', 'นมอุ่นๆ', 15, 4, 20], ['katsuo', 'ข้าวโรยปลาโอแห้ง', 20, 6, 25], ['dango', 'ดังโงะ 3 สี', 20, 6, 20], ['tamago', 'ไข่ม้วนทามาโกะยากิ', 25, 8, 30], ['onigiri', 'ข้าวปั้นปลา', 30, 10, 40], ['fish', 'ปลาย่าง', 45, 16, 60], ['udon', 'อุด้งร้อน', 55, 20, 80], ['sushi', 'ซูชิมื้อพิเศษ', 70, 26, 100]], 'อาหาร 8 ชนิดเรียงตามราคา');
  await p.getByTestId('pet-feed').click();
  for (const k of ['milk', 'katsuo', 'dango', 'tamago', 'onigiri', 'fish', 'udon', 'sushi']) {
    const drawn = await p.getByTestId('food-img-' + k).evaluate(c => { const d = c.getContext('2d').getImageData(0, 0, 32, 32).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n; });
    assert(drawn > 250, k + ' วาดได้ ' + drawn + ' พิกเซล');
  }
  // 8 เมนูต้องอยู่ในหน้าต่างบนจอ iPad แนวตั้งโดยไม่ต้องเลื่อน
  const box = await p.getByTestId('feed-dialog').boundingBox();
  assert(box.y >= 0 && box.y + box.height <= 1180, 'หน้าต่างล้นจอ ' + JSON.stringify(box));
  await snap(p, 'feed-dialog-art');
  assert.deepStrictEqual(p.errors, []);
});
// เจ้าของเลือกแบบ ก 2026-12-14 (หน้าเทียบ https://claude.ai/artifact/XHBBLMC7AH9Jz8nFxYfyNN): จอคอมพอดีจอ · ปุ่ม ‹ หน้า n/N › ใต้รายการ · ไม่ต้องเลื่อนขึ้นลง
test('ร้านออนไลน์: พอดีจอไม่ต้องเลื่อน (iPad แนวตั้ง/แนวนอน โทรศัพท์) · รายการแบ่งหน้า ‹ หน้า n/N › เข้าถึงสินค้าครบทุกชิ้น · เปลี่ยนหมวดกลับหน้า 1', async (b, base) => {
  for (const vp of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }, { width: 390, height: 844 }]) {
    const p = await open(b, base, { meta: rich(3000), viewport: vp }), name = vp.width + '×' + vp.height;
    await shop(p);
    const tabs = await p.evaluate(() => NS_CATS.filter(([c]) => nsTabOk(c)).map(([c]) => c));
    if (vp.width < 600) { const ys = await p.evaluate(() => [...document.querySelectorAll('[data-testid^="shop-tab-"]')].map(e => Math.round(e.getBoundingClientRect().y))); assert(ys.every(y => y === ys[0]), name + ' หมวดเป็นแถบแถวเดียว'); }
    let paged = 0;
    for (const c of tabs) {
      await p.getByTestId('shop-tab-' + c).click();
      const want = await p.evaluate(c => nsItems(c).map(x => x.t ? 'shop-item-' + x.id : 'food-item-' + x.k).sort(), c), seen = new Set();
      for (let guard = 0; guard < 20; guard++) {
        const st = await p.evaluate(() => { const m = document.querySelector('.nsmain'); return { doc: document.documentElement.scrollHeight - innerHeight, main: m.scrollHeight - m.clientHeight, ids: [...m.querySelectorAll('[data-testid^="shop-item-"],[data-testid^="food-item-"]')].filter(e => e.offsetParent).map(e => e.dataset.testid) }; });
        assert(st.doc <= 1, `${name} ${c}: หน้าไม่ต้องเลื่อนขึ้นลง (เกิน ${st.doc} px)`);
        assert(st.main <= 1, `${name} ${c}: รายการไม่ล้นจอคอม (เกิน ${st.main} px)`);
        st.ids.forEach(i => seen.add(i));
        const pager = p.getByTestId('shop-pager');
        if (!(await pager.count())) break;
        const [lab, prev, next] = [await p.getByTestId('shop-page').innerText(), p.getByTestId('shop-prev'), p.getByTestId('shop-next')];
        const [, cur, all] = lab.match(/หน้า (\d+)\/(\d+)/).map(Number);
        if (cur === 1) { assert(await prev.isDisabled(), name + ' หน้าแรกกดย้อนไม่ได้'); paged++; }
        for (const bt of [prev, next]) { const bb = await bt.boundingBox(); assert(bb.width >= 44 && bb.height >= 44, name + ' ปุ่มเปลี่ยนหน้าใหญ่พอแตะ'); }
        if (cur === all) { assert(await next.isDisabled(), name + ' หน้าสุดท้ายกดถัดไปไม่ได้'); break; }
        await next.click();
      }
      assert.deepStrictEqual([...seen].sort(), want, `${name} ${c}: เปลี่ยนหน้าแล้วเห็นสินค้าครบทุกชิ้น`);
      if (await p.getByTestId('shop-pager').count()) { await p.getByTestId('shop-tab-' + tabs[0]).click(); await p.getByTestId('shop-tab-' + c).click(); assert.match(await p.getByTestId('shop-page').innerText(), /หน้า 1\//, name + ' เปลี่ยนหมวดกลับหน้า 1'); }
    }
    assert(paged >= 1, name + ' มีอย่างน้อยหนึ่งหมวดที่แบ่งหน้า (เครื่องประดับมี 26 ชิ้น)');
    // เจ้าของ 2026-12-17 (วิดีโอ iPad แนวตั้ง): "หน้าไอแพดของร้านค้าออนไลน์ยาวไป" → iPad แนวตั้งจอคอมกว้างขึ้น สัดส่วน 4:3 ไม่ยืดลงถึงแถบล่าง
    if (vp.width === 820) {
      const pc = await p.locator('.nspc').boundingBox(), nav = await p.locator('#nav').boundingBox();
      assert(pc.width >= 700 && Math.abs(pc.height - pc.width * 3 / 4) <= 2, `${name}: จอคอมกว้าง ≥ 700 สัดส่วน 4:3 (${Math.round(pc.width)}×${Math.round(pc.height)})`);
      assert(nav.y - (pc.y + pc.height) >= 200, `${name}: จอคอมไม่ยืดลงถึงแถบล่าง (ห่าง ${Math.round(nav.y - pc.y - pc.height)} px)`);
    }
    await snap(p, 'shop-fit-' + vp.width);
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
});

// ชั้นวางในห้องใต้จอคอม (iPad แนวตั้ง · เจ้าของเลือกแบบ ค รอบสอง 2026-12-17 "ใช้ได้ทั้งหมด"): เต็มที่ว่างถึงแถบล่าง · กล่องพัสดุตามคำสั่งซื้อ ป้ายเวลาถึง แตะแล้วดูพัสดุ · ขวดโหลอาหารในตู้ ป้ายจำนวน · iPhone ไม่มีชั้นวาง · แนวนอนดูข้อ "ร้านออนไลน์แนวนอน"
test('ร้านออนไลน์ชั้นวาง: iPad แนวตั้งมีชั้นวางใต้จอคอมเต็มที่ว่าง (เหลือ ≤ 24 px) ไม่ต้องเลื่อน · กล่องพัสดุ 2 กล่องป้าย "ถึง hh:mm" แตะแล้วเปิดหน้าติดตาม · ขวดโหลอาหาร 3 ขวดป้าย ×จำนวน · โหมดมืดก็วาด · iPhone ตั้ง/นอนไม่มีชั้นวาง', async (b, base) => {
  const now = Date.parse('2026-05-12T12:00:00'), hm = ms => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') };
  const seed = { ...SEED, tips: { room: 1 }, ord: [{ id: 'NK-0412', it: { salmon: 2 }, sh: 'std', at: now - 36e5, eta: now + 3 * 36e5 }, { id: 'NK-0413', it: { pate: 1 }, sh: 'exp', at: now - 6e5, eta: now + 30 * 6e4 }], pet: { ...SEED.pet, tip: { carry: 1 }, food: { salmon: 2, chicken: 1, milk: 3, pate: 0 } } };
  for (const [vp, dark, want] of [[{ width: 820, height: 1180 }, false, true], [{ width: 820, height: 1180 }, true, true], [{ width: 844, height: 390 }, false, false], [{ width: 390, height: 844 }, false, false]]) {
    const ctx = await b.newContext({ viewport: vp, colorScheme: dark ? 'dark' : 'light', serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date(now)); await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.locator('#nav button:has-text("ร้านค้า")').click(); await p.getByTestId('ns-pc').waitFor(); await p.waitForTimeout(300);
    const nm = vp.width + '×' + vp.height + (dark ? ' มืด' : '');
    const g = await p.evaluate(() => { const s = document.querySelector('[data-testid=ns-shelf]'), vis = !!s && s.getClientRects().length > 0 && s.offsetHeight > 0, nav = document.getElementById('nav').getBoundingClientRect().top;
      if (!vis) return { vis };
      const c = s.querySelector('canvas'), D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let op = 0; for (let i = 3; i < D.length; i += 4) if (D[i] > 0) op++;
      return { vis, gap: Math.round(nav - s.getBoundingClientRect().bottom), scroll: document.documentElement.scrollHeight - innerHeight, drawn: op / (D.length / 4) > .9,
        parcels: [...s.querySelectorAll('[data-testid=ns-shelf-parcel]')].map(e => e.textContent.trim()), jars: [...s.querySelectorAll('[data-testid=ns-shelf-jar]')].map(e => e.textContent.trim()) } });
    if (!want) { assert.deepStrictEqual(g, { vis: false }, nm + ' ไม่มีชั้นวาง'); await ctx.close(); continue }
    if (!dark) await snap(p, 'ชั้นวางร้าน');
    assert(g.gap >= 0 && g.gap <= 24 && g.scroll <= 1 && g.drawn, nm + ' ชั้นวางเต็มที่ว่างไม่ต้องเลื่อน ' + JSON.stringify(g));
    assert.deepStrictEqual(g.parcels.map(t => t.replace(/\s+/g, ' ')), ['ถึง ' + hm(now + 3 * 36e5), 'ถึง ' + hm(now + 30 * 6e4) + ' · ด่วน'], nm + ' ป้ายพัสดุ');
    assert.deepStrictEqual(g.jars, ['×2', '×1', '×3'], nm + ' ขวดโหลอาหาร');
    await p.getByTestId('ns-shelf-parcel').first().click(); await p.getByTestId('ns-track').waitFor();
    assert.deepStrictEqual(errs, []); await ctx.close();
  }
});

// เจ้าของ 2026-12-26: "หน้าร้านค้าเอาแบบ ก แต่สลับชั้นวางมาด้านซ้าย ละเอาหน้าต่างสั่งของมาด้านขวา"
test('ร้านออนไลน์แนวนอน: iPad แนวนอนชั้นวางอยู่ซ้าย จอคอมอยู่ขวา สูงเท่ากัน ไม่ต้องเลื่อน · พัสดุและโหลอย่างละ 2 แถว ครบทุกชิ้น (ไม่พอบอก +จำนวน) · ป้ายไม่ทับกันและไม่ล้นชั้น · ประวัติโคบังมาแทนช่องชั้นวาง · แตะพัสดุเปิดหน้าติดตาม', async (b, base) => {
  const now = Date.parse('2026-05-12T12:00:00'), ord = n => Array.from({ length: n }, (_, i) => ({ id: 'NK-05' + i, it: { salmon: 1 }, sh: i % 2 ? 'exp' : 'std', at: now - 6e5, eta: now + (i + 1) * 36e5 }));
  const FEW = { salmon: 2, chicken: 1, milk: 3 }, MANY = { salmon: 2, chicken: 1, milk: 3, katsuo: 1, dango: 4, tamago: 2, onigiri: 1, fish: 2, udon: 5, sushi: 1 };
  for (const [width, height, dark, n, food] of [[1194, 834, false, 2, FEW], [1194, 834, true, 5, MANY], [1133, 744, false, 5, MANY], [1024, 768, false, 2, FEW], [1024, 768, false, 5, MANY], [1366, 1024, false, 5, MANY], [1180, 820, false, 0, {}]]) {
    const p = await open(b, base, { meta: { tips: { room: 1 }, ord: ord(n) }, pet: { tip: { carry: 1 }, food }, viewport: { width, height }, clock: now }), nm = `${width}×${height}${dark ? ' มืด' : ''} พัสดุ ${n} `;
    if (dark) await p.emulateMedia({ colorScheme: 'dark' }); await shop(p); await p.waitForTimeout(300); if (width !== 1180) await snap(p, `ร้านแนวนอน-${width}-${n}`);
    const g = await p.evaluate(() => { const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round) }, s = document.querySelector('[data-testid=ns-shelf]'), q = k => [...s.querySelectorAll(k)];
      return { s: r(s), c: r(document.querySelector('.nspc')), nav: r(document.getElementById('nav'))[1], scroll: document.documentElement.scrollHeight - innerHeight, cv: !!s.querySelector('canvas'), par: q('[data-testid=ns-shelf-parcel]').map(r), jar: q('[data-testid=ns-shelf-jar]').map(r), more: q('.nsst2').map(e => e.textContent), lab: q('.nsst,.nsst2,.nstg,.nsjar').map(e => [e.textContent, ...r(e)]) } });
    assert(g.cv && g.s[2] <= g.c[0] && g.s[2] - g.s[0] >= 340, nm + 'ชั้นวางซ้าย จอคอมขวา ' + JSON.stringify([g.s, g.c]));
    assert(Math.abs(g.s[1] - g.c[1]) <= 2 && Math.abs(g.s[3] - g.c[3]) <= 10 && g.nav - g.s[3] >= 0 && g.nav - g.s[3] <= 24 && g.scroll <= 1, nm + 'สูงเท่ากันถึงแถบล่าง ' + JSON.stringify(g));
    for (const [a, i] of g.lab.map((a, i) => [a, i])) { assert(a[1] >= g.s[0] && a[2] >= g.s[1] && a[3] <= g.s[2] && a[4] <= g.s[3], nm + 'ป้ายล้นชั้น ' + a); for (const c of g.lab.slice(i + 1)) assert(!(Math.min(a[3], c[3]) - Math.max(a[1], c[1]) > 0 && Math.min(a[4], c[4]) - Math.max(a[2], c[2]) > 0), nm + `ป้ายทับกัน ${a} | ${c}`) }
    const plus = g.more.filter(t => /^\+/.test(t)).reduce((a, t) => a + +t.slice(1), 0), foods = Object.keys(food).length; assert.strictEqual(g.par.length + g.jar.length + plus, n + foods, nm + 'ของครบทุกชิ้น ' + JSON.stringify(g.more));
    const rows = L => new Set(L.map(r => r[3])).size; if (n === 5) assert.deepStrictEqual([rows(g.par), rows(g.jar)], [2, 2], nm + 'อย่างละ 2 แถว');
    await p.getByTestId('shop-log-toggle').click(); await p.waitForTimeout(100); const lg = await p.evaluate(() => { const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round) }; return { w: r(document.querySelector('.shwal')), c: r(document.querySelector('.nspc')), shelf: document.querySelector('.nsshelf').offsetHeight } });
    assert.deepStrictEqual([lg.c, lg.shelf, lg.w[0], lg.w[2]], [g.c, 0, g.s[0], g.s[2]], nm + 'ประวัติโคบังมาแทนช่องชั้นวาง จอคอมเท่าเดิม'); await p.getByTestId('shop-log-toggle').click();
    if (!n) assert.deepStrictEqual(g.more, ['ยังไม่มีพัสดุ', 'ตู้กับข้าวว่าง'], nm); else { await p.getByTestId('ns-shelf-parcel').last().click(); await p.getByTestId('ns-track').waitFor() }
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});
