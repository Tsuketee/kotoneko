// e2e: ร้านค้าในจอคอมพิวเตอร์ในห้อง ของเล่น ของแต่งบ้าน คลังสะสม ตะกร้า (ตัวช่วยใน shop-kit.js) · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, test, snap } = require('./harness');
const { open, kmeta, koban, shop, rich, T0, cat, add, pay, arrive } = require('./shop-kit');

test('ร้านค้า: จอคอมพิวเตอร์ในห้อง · หมวดด้านซ้าย ของเล่น/ของแต่งบ้าน/เครื่องประดับ/อาหารต่างประเทศ/ของเดิม · รายการแนวตั้ง ราคาบนแถว · ของเดิมบอกว่าจะย้ายไปศาลเจ้า/แมพ · พื้นหลังห้องแมว', async (b, base) => {
  const p = await open(b, base, { meta: rich(300) });
  await shop(p);
  assert(await p.getByTestId('ns-pc').isVisible(), 'หน้าร้านอยู่ในจอคอมพิวเตอร์');
  const tabs = async () => p.evaluate(() => [...document.querySelectorAll('[data-testid^="shop-tab-"]')].map(e => [e.dataset.testid.slice(9), e.getAttribute('aria-selected')]));
  assert.deepStrictEqual(await tabs(), [['toy', 'false'], ['home', 'false'], ['acc', 'false'], ['ffood', 'true'], ['old', 'false']]);
  assert.strictEqual(await p.locator('[data-testid^="food-item-"]').count(), 5);
  assert.match(await p.getByTestId('food-item-salmon').innerText(), /แซลมอนนึ่ง[\s\S]*60/);
  // รายการแนวตั้ง: แถวละชิ้น เรียงลงล่าง
  const tops = await p.evaluate(() => [...document.querySelectorAll('[data-testid^="food-item-"]')].map(e => Math.round(e.getBoundingClientRect().top)));
  assert(tops.every((y, i) => i === 0 || y > tops[i - 1]), JSON.stringify(tops));
  assert.strictEqual(await p.evaluate(() => document.body.dataset.tab), 'shop', 'พื้นหลังห้องแมวผูกกับแท็บร้านค้า');
  await snap(p, 'pc-ffood');
  await cat(p, 'toy');
  // ของเล่น 3 ชิ้นวาดลงห้องแล้ว (v195) สั่งได้ · อุโมงค์ผ้าลบออกจากร้าน (เจ้าของ 2026-11-30)
  for (const [id, n, pr] of [['toy:ball', 'ลูกบอลกระดิ่ง', 60], ['toy:wand', 'ไม้ตกแมวขนนก', 80], ['toy:tower', 'คอนโดแมวไม้', 220]]) {
    const tx = await p.getByTestId('shop-item-' + id).innerText();
    assert(tx.includes(n) && tx.includes(String(pr)) && !tx.includes('เร็วๆ นี้'), tx);
    assert.strictEqual(await p.getByTestId('ns-add-' + id).count(), 1, 'ปุ่ม + ตะกร้า ' + id);
  }
  assert.strictEqual(await p.locator('[data-testid^="shop-item-toy:"]').count(), 3, 'ของเล่น 3 ชิ้น ไม่มีอุโมงค์');
  assert.strictEqual(await p.getByTestId('shop-item-toy:tunnel').count(), 0);
  await cat(p, 'home');
  // ของแต่งบ้าน 4 ชิ้นวาดลงห้องแล้ว (v196 · แบบ ข) สั่งได้
  for (const [id, n, pr] of [['room:daruma', 'ตุ๊กตาดารุมะ', 80], ['room:poster', 'โปสเตอร์ภูเขา', 100], ['room:plant', 'ต้นไม้กระถางใหญ่', 120], ['room:rug', 'พรมลายคลื่น', 150]]) {
    const tx = await p.getByTestId('shop-item-' + id).innerText();
    assert(tx.includes(n) && tx.includes(String(pr)) && !tx.includes('เร็วๆ นี้'), tx);
    assert.strictEqual(await p.getByTestId('ns-add-' + id).count(), 1, 'ปุ่ม + ตะกร้า ' + id);
  }
  await cat(p, 'acc');
  assert.deepStrictEqual(await p.locator('[data-testid^="shop-item-acc:"]').evaluateAll(E => E.map(e => e.dataset.testid.slice(14)).filter(k => k === 'scarf' || k === 'bow' || k.startsWith('oma-'))), ['scarf', 'bow'], 'ของเดิมในร้านมีผ้าพันคอกับโบว์ เครื่องรางอยู่ที่ศาลเจ้า (ของใหม่ v206 ตรวจใน e2e/acc.js)');
  await cat(p, 'old');
  assert.strictEqual(await p.locator('[data-testid^="shop-item-coat:"]').count(), 8, 'ลายขน 8 แบบ (ไม่นับลายเริ่มต้น)');
  assert.strictEqual(await p.locator('[data-testid^="food-item-"]').count(), 8, 'อาหารญี่ปุ่น 8 เมนู');
  for (const [id, want] of [['shop-item-coat:orange', ['ส้มลายเสือ', '200', 'ย้ายไปศาลเจ้า']], ['food-item-udon', ['อุด้งร้อน', '55', 'ย้ายไปสถานีรถไฟ']]]) {
    const tx = await p.getByTestId(id).innerText();
    assert(want.every(w => tx.includes(w)), id + ': ' + tx);
  }
  await snap(p, 'pc-old');
  await p.getByTestId('nav-home').click();
  assert.strictEqual(await p.evaluate(() => document.body.dataset.tab), 'home', 'ออกจากร้านแล้วพื้นหลังกลับเป็นปกติ');
  assert.deepStrictEqual(p.errors, []);
});

test('ร้านออนไลน์: ของเล่นสั่งได้ · ระหว่างส่งยังไม่อยู่ในห้อง · เปิดกล่องแล้ววางในห้องแมวเอง (v195)', async (b, base) => {
  const p = await open(b, base, { meta: rich(400), clock: T0 });
  const toys = () => p.evaluate(() => PixelCat._t.toys().slice().sort());
  await shop(p); await add(p, 'toy', 'toy:ball'); await add(p, 'toy', 'toy:tower'); await pay(p);
  assert.strictEqual(await koban(p), 400 - 60 - 220, 'จ่ายตอนสั่ง');
  await p.getByTestId('nav-home').click();
  assert.deepStrictEqual(await toys(), [], 'ระหว่างส่งยังไม่มีของเล่นในห้อง');
  await arrive(p, 4 * 3600e3);
  assert.deepStrictEqual(await toys(), [], 'กล่องถึงแล้วแต่ยังไม่เปิด');
  await p.getByTestId('parcel-take').click();
  await p.getByTestId('parcel-open').waitFor({ state: 'detached' });
  assert.deepStrictEqual(await toys(), ['ball', 'tower'], 'เปิดกล่องแล้ววางในห้องเลย ไม่ต้องไปใส่ที่คลังสะสม');
  await p.reload(); await p.waitForTimeout(300);
  assert.deepStrictEqual(await toys(), ['ball', 'tower'], 'เปิดแอปใหม่ของเล่นยังอยู่');
  await shop(p); await cat(p, 'toy');
  assert((await p.getByTestId('shop-item-toy:tower').innerText()).includes('มีแล้ว'));
  await p.getByTestId('nav-home').click(); await snap(p, 'toys-in-room');
  assert.deepStrictEqual(p.errors, []);
});

test('ร้านออนไลน์: ของแต่งบ้านสั่งได้ · ระหว่างส่งยังไม่อยู่ในห้อง · เปิดกล่องแล้ววางในห้องแมวเอง (v196)', async (b, base) => {
  const p = await open(b, base, { meta: rich(400), clock: T0 });
  const decor = () => p.evaluate(() => PixelCat._t.decor().slice().sort());
  await shop(p); await add(p, 'home', 'room:daruma'); await add(p, 'home', 'room:rug'); await pay(p);
  assert.strictEqual(await koban(p), 400 - 80 - 150, 'จ่ายตอนสั่ง');
  await p.getByTestId('nav-home').click();
  assert.deepStrictEqual(await decor(), [], 'ระหว่างส่งยังไม่มีในห้อง');
  await arrive(p, 4 * 3600e3);
  await p.getByTestId('parcel-take').click();
  await p.getByTestId('parcel-open').waitFor({ state: 'detached' });
  assert.deepStrictEqual(await decor(), ['daruma', 'rug'], 'เปิดกล่องแล้ววางในห้องเลย');
  await p.reload(); await p.waitForTimeout(300);
  assert.deepStrictEqual(await decor(), ['daruma', 'rug'], 'เปิดแอปใหม่ยังอยู่');
  await shop(p); await cat(p, 'home');
  assert((await p.getByTestId('shop-item-room:rug').innerText()).includes('มีแล้ว'));
  await p.getByTestId('nav-home').click(); await snap(p, 'decor-in-room');
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของขอ 2026-11-30 (ส่งภาพแอปช้อปปิ้งเป็นตัวอย่าง · ยืนยัน "ขวาบน"): ไอคอนตะกร้าอยู่มุมขวาบนของจอร้าน (ปลายแถบที่อยู่) มีเลขจำนวนชิ้นติดบนตะกร้า แตะแล้วไปหน้าคำสั่งซื้อ
test('ร้านออนไลน์: กระต่าย/หมาเห็นว่าของที่ใช้โคบังตอนนี้มีเฉพาะแมว และโคบังเก็บไว้ไม่หาย (เจ้าของอนุมัติ 2026-12-08 E4) · แมวไม่เห็นข้อความนี้', async (b, base) => {
  for (const [sp, want] of [[1, true], [2, true], [0, false]]) {
    const p = await open(b, base, { pet: { sp }, meta: rich(300) });
    await shop(p);
    const n = p.getByTestId('shop-koban-note');
    assert.strictEqual(await n.count(), want ? 1 : 0, 'สัตว์ ' + sp);
    if (want) { assert.match(await n.innerText(), /เฉพาะแมว[\s\S]*เก็บไว้/); if (sp === 1) await snap(p, 'koban-note-rabbit'); }
    assert.deepStrictEqual(p.errors, []);
  }
});

test('ร้านออนไลน์: ของเล่นและของแต่งบ้านขายเฉพาะแมว (เจ้าของเลือก 2026-12-04 · วาดลงห้องได้เฉพาะห้องแมว) · กระต่าย/หมาไม่มีหมวดของเล่น ของแต่งบ้าน เครื่องประดับ และไม่มีถุงโชคดี · แมวยังมีครบ', async (b, base) => {
  for (const sp of [1, 2]) {
    const p = await open(b, base, { pet: { sp }, meta: rich(1000) });
    await shop(p); await p.getByTestId('shop-tab-ffood').waitFor();
    for (const c of ['toy', 'home', 'acc']) assert.strictEqual(await p.getByTestId('shop-tab-' + c).count(), 0, 'สัตว์ชนิด ' + sp + ' ไม่มีหมวด ' + c);
    assert.strictEqual(await p.locator('[data-testid^="shop-item-toy:"], [data-testid^="shop-item-room:"]').count(), 0, 'ไม่มีของเล่น/ของแต่งบ้านในหน้าร้าน');
    assert.strictEqual(await p.getByTestId('shop-bag-open').count(), 0, 'ไม่มีถุงโชคดี (ไม่มีของที่วาดลงห้องได้)');
    assert.strictEqual(await p.evaluate(() => kbPool().length), 0, 'ถุงโชคดีไม่มีของให้สุ่ม');
    if (sp === 1) await snap(p, 'shop-rabbit');
    assert.deepStrictEqual(p.errors, []);
  }
  const c = await open(b, base, { meta: rich(1000) });
  await shop(c); await c.getByTestId('shop-tab-toy').waitFor();
  for (const t of ['toy', 'home', 'acc']) assert.strictEqual(await c.getByTestId('shop-tab-' + t).count(), 1, 'แมวมีหมวด ' + t);
  assert(await c.getByTestId('shop-bag-open').isEnabled(), 'แมวมีถุงโชคดี');
  assert(await c.evaluate(() => kbPool().some(it => it.t === 'toy') && kbPool().some(it => it.t === 'room')), 'ถุงโชคดีของแมวมีของเล่นและของแต่งบ้าน');
  assert.deepStrictEqual(c.errors, []);
});

test('คลังสะสม: ของเล่น ของแต่งบ้าน โคมกระดาษ แตะเพื่อเก็บ แตะอีกครั้งวางในห้อง (เจ้าของเลือก 2026-12-04) · เก็บแล้วหายจากห้อง แมวไม่เล่นชิ้นนั้น · เปิดแอปใหม่ยังจำ · ของที่ยังไม่มีบอกราคา', async (b, base) => {
  const owned = [['buy:toy:ball', -60, 1, 'ลูกบอลกระดิ่ง'], ['buy:room:rug', -150, 1, 'พรมลายคลื่น']];
  const p = await open(b, base, { meta: { kbl: [['test:seed', 500, 1, 'ทดสอบ'], ...owned] } });
  const room = () => p.evaluate(() => ({ toys: PixelCat._t.toys().sort(), decor: PixelCat._t.decor().sort(), lamp: PixelCat._t.lampOn() }));
  const bg = () => p.evaluate(() => { const T = PixelCat._t; T.setNow(+new Date(2026, 11, 4, 10, 20)); const u = T.sceneBg('light').toDataURL(); T.setNow(null); return u }); // ทุกภาพที่เวลาเดียวกัน: เข็มนาฬิกาผนังกับแดดในห้องเดินตามเวลา
  assert.deepStrictEqual(await room(), { toys: ['ball'], decor: ['rug'], lamp: true }, 'ของที่มีวางในห้องตั้งแต่แรก · โคมมีมาตั้งแต่แรก');
  const bg0 = await bg();
  const col = async () => { await p.evaluate(() => goCol()); await p.getByTestId('col-lamp').waitFor(); };
  await col();
  for (const id of ['toy:ball', 'room:rug', 'lamp']) assert.match(await p.getByTestId('col-' + id).innerText(), /วางอยู่/, id);
  assert.strictEqual(await p.getByTestId('col-toy:wand').count(), 0, 'ของที่ยังไม่มีแตะไม่ได้');
  assert.match(await p.locator('.pfi', { hasText: 'ไม้ตกแมวขนนก' }).innerText(), /80 โคบัง/, 'ของที่ยังไม่มีบอกราคา');
  await snap(p, 'col-room');
  for (const id of ['toy:ball', 'room:rug', 'lamp']) { await p.getByTestId('col-' + id).click(); await p.getByTestId('col-lamp').waitFor(); assert.match(await p.getByTestId('col-' + id).innerText(), /เก็บไว้/, id + ' แตะแล้วเก็บ'); }
  assert.deepStrictEqual((await kmeta(p)).pet.stow.sort(), ['lamp', 'room:rug', 'toy:ball']);
  await p.getByTestId('nav-home').click(); await p.waitForTimeout(200);
  assert.deepStrictEqual(await room(), { toys: [], decor: [], lamp: false }, 'เก็บแล้วหายจากห้อง');
  assert.notStrictEqual(await bg(), bg0, 'ฉากห้องไม่มีโคมกับพรม');
  assert.strictEqual(await p.evaluate(() => PixelCat._t.toyGo('ball')), false, 'แมวไม่ไปเล่นลูกบอลที่เก็บแล้ว');
  await p.reload(); await p.waitForTimeout(300);
  assert.deepStrictEqual(await room(), { toys: [], decor: [], lamp: false }, 'เปิดแอปใหม่ยังเก็บอยู่');
  await col();
  for (const id of ['toy:ball', 'room:rug', 'lamp']) { await p.getByTestId('col-' + id).click(); await p.getByTestId('col-lamp').waitFor(); }
  await p.getByTestId('nav-home').click(); await p.waitForTimeout(200);
  assert.deepStrictEqual(await room(), { toys: ['ball'], decor: ['rug'], lamp: true }, 'แตะอีกครั้งวางกลับในห้อง');
  assert.strictEqual(await bg(), bg0, 'ฉากกลับเหมือนเดิมทุกพิกเซล');
  const r = await open(b, base, { pet: { sp: 1 }, meta: { kbl: owned } });
  await r.evaluate(() => goCol()); await r.locator('#pfcol').waitFor();
  assert.strictEqual(await r.locator('[data-testid^="col-toy:"], [data-testid^="col-room:"], [data-testid="col-lamp"]').count(), 0, 'กระต่ายไม่มีของเล่น/ของแต่งบ้านในคลังสะสม');
  assert.deepStrictEqual([...p.errors, ...r.errors], []);
});

test('ร้านออนไลน์: ไอคอนตะกร้ามุมขวาบนแบบแอปช้อปปิ้ง · เลขจำนวนชิ้นติดบนตะกร้า · แตะแล้วไปหน้าคำสั่งซื้อ · แถบซ้ายไม่มีตะกร้าแล้ว (v198)', async (b, base) => {
  const p = await open(b, base, { meta: rich(400), pet: { energy: 200 }, clock: T0 });
  await shop(p);
  const box = id => p.getByTestId(id).boundingBox();
  const [ic, pc, tab] = [await box('ns-cart-open'), await box('ns-pc'), await box('shop-tab-toy')];
  assert(ic.x + ic.width >= pc.x + pc.width - 60 && ic.y + ic.height <= tab.y && ic.width >= 44 && ic.height >= 44, 'มุมขวาบน เหนือรายการ แตะง่าย ' + JSON.stringify({ ic, pc, tab }));
  assert.strictEqual(await p.getByTestId('ns-cart-count').count(), 0, 'ตะกร้าว่างไม่มีเลข');
  assert.strictEqual(await p.getByTestId('ns-cart-open').getAttribute('aria-label'), 'ตะกร้า ว่าง');
  assert(!(await p.locator('.nsside').innerText()).includes('ตะกร้า'), 'แถบซ้ายไม่มีปุ่มตะกร้าแล้ว');
  // ใส่ของ: เลขบนตะกร้าเพิ่มตามจำนวนชิ้น (ชิ้นเดียวกันสองครั้ง = 2)
  await add(p, 'ffood', 'salmon');
  assert.strictEqual(await p.getByTestId('ns-cart-count').innerText(), '1');
  await add(p, 'ffood', 'salmon'); await add(p, 'toy', 'toy:ball');
  assert.strictEqual(await p.getByTestId('ns-cart-count').innerText(), '3');
  assert.strictEqual(await p.getByTestId('ns-cart-open').getAttribute('aria-label'), 'ตะกร้า 3 ชิ้น');
  const bd = await p.getByTestId('ns-cart-count').boundingBox(), ic2 = await box('ns-cart-open');
  assert(bd.y < ic2.y + ic2.height / 2 && bd.x + bd.width / 2 > ic2.x + ic2.width / 2, 'เลขติดมุมขวาบนของไอคอน ' + JSON.stringify({ bd, ic2 }));
  await snap(p, 'cart-icon-3');
  // แตะไอคอน → หน้าคำสั่งซื้อ (ตะกร้า) · ไอคอนยังอยู่ที่เดิม
  await p.getByTestId('ns-cart-open').click();
  assert(await p.getByTestId('ns-pay').isVisible(), 'ไปหน้าคำสั่งซื้อ');
  assert.strictEqual(await p.getByTestId('ns-cart-open').getAttribute('aria-pressed'), 'true');
  assert.match(await p.locator('.nsurl').innerText(), /cart/);
  await snap(p, 'cart-icon-open');
  // สั่งแล้วตะกร้าว่าง เลขหายไป
  await p.getByTestId('ns-ship-std').click(); await p.getByTestId('ns-pay').click(); await p.getByTestId('ns-track').waitFor();
  assert.strictEqual(await p.getByTestId('ns-cart-count').count(), 0, 'สั่งแล้วเลขหาย');
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของสั่ง 2026-12-14: ทำรูปสินค้าให้ครบ (ของแต่งบ้าน ของเล่น เดิมเป็นไอคอนบ้าน/อุ้งเท้าทั่วไป)
test('ร้านออนไลน์: ของแต่งบ้านและของเล่นทุกชิ้นมีรูปพิกเซลของตัวเอง (แถวสินค้า หน้าต่างรายละเอียด) ไม่ซ้ำกัน ไม่ใช่ไอคอนทั่วไป', async (b, base) => {
  const p = await open(b, base, { meta: rich(2000) });
  await shop(p);
  const ids = await p.evaluate(() => KBI.filter(x => x.t === 'room' || x.t === 'toy').map(x => x.id));
  assert(ids.length >= 7, 'ของแต่งบ้าน + ของเล่นอย่างน้อย 7 ชิ้น: ' + ids);
  const sig = {};
  for (const [tab, t] of [['home', 'room'], ['toy', 'toy']]) {
    await cat(p, tab);
    for (const id of ids.filter(x => x.startsWith(t + ':'))) {
      const row = p.getByTestId('shop-item-' + id);
      assert.strictEqual(await row.locator('.shic').count(), 0, id + ' แถวสินค้าไม่ใช้ไอคอนทั่วไป');
      const s = await row.locator('canvas.accic').evaluate(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, h = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { n++; h = (h * 31 + d[i] * 7 + d[i + 1] * 3 + d[i + 2]) % 1e9; } return { n, h }; });
      assert(s.n >= 80, `${id} รูปพิกเซลมีเนื้อภาพ (${s.n} พิกเซล)`);
      assert(!Object.values(sig).includes(s.h), id + ' รูปไม่ซ้ำกับชิ้นอื่น');
      sig[id] = s.h;
      await row.click();
      assert.strictEqual(await p.getByTestId('shop-sheet').locator('.shic').count(), 0, id + ' หน้าต่างรายละเอียดไม่ใช้ไอคอนทั่วไป');
      assert(await p.getByTestId('shop-sheet').locator('canvas.accic').count() >= 1, id + ' หน้าต่างรายละเอียดมีรูปพิกเซล');
      await p.getByTestId('shop-sheet-close').click();
    }
  }
  await snap(p, 'shop-room-icons');
  assert.deepStrictEqual(p.errors, []);
});
