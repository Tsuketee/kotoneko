// e2e: สถานีรถไฟ ねこまち (เจ้าของตอบ 2026-11-30 · หน้าเทียบ https://claude.ai/artifact/27Anuo4R3A5bHejqWZqdtf)
// แตะของในฉากเหมือนศาลเจ้าแบบ ค · ข้าวกล่องสถานีแบบ ข ตู้กดตั๋วอาหาร 食券機 (หน้าตาเหมือนตู้จริง) · ตู้ตั๋วโตเกียว/โอซาก้า "เร็วๆ นี้" · ตราประทับฟรีวันละครั้งเก็บในสมุด
// ข้าวกล่อง 4 อย่างย้ายมาจากหมวดของเดิมในร้านออนไลน์เมื่อปลดล็อกสถานีแล้ว (ยังไม่ปลดล็อก = ยังอยู่ในร้าน ไม่ให้ผู้เล่นไม่มีที่ซื้อ)
const { assert, test, SEED, snap } = require('./harness');

async function open(b, base, { pet = {}, meta = {}, at = 'station', got = ['station'], clock = '2026-11-29T10:00:00' } = {}) {
  const ctx = await b.newContext({ viewport: { width: 820, height: 1180 }, serviceWorkers: 'block' });
  const p = await ctx.newPage(); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); });
  await p.clock.install({ time: new Date(clock).getTime() });
  await p.addInitScript(([seed, pet, meta, at, got]) => {
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, ...meta, place: { at, got }, pet: { ...seed.pet, food: {}, ...pet } }));
  }, [SEED, pet, meta, at, got]);
  await p.goto(base);
  await p.evaluate(() => PixelCat._t.setBox(false));
  return p;
}
const kmeta = p => p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')));
// แตะของในฉากสถานี: ย้ายแมวออกจากจุดนั้นก่อน (แมวบังของ = แตะแมว) แล้วคลิกกลางกรอบของบนผืนผ้าใบ
const tap = async (p, id) => { const [cx, cy] = await p.evaluate(id => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.station[id], mx = x + w / 2; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: mx > 80 ? 0 : 110, ey: 0, then: null });
  const r = document.getElementById('petcv').getBoundingClientRect(); return [r.left + mx / 160 * r.width, r.top + (y + h / 2) / 90 * r.height]; }, id); await p.mouse.click(cx, cy); };

test('สถานี: แตะของในฉาก (แผงข้าวกล่อง ตู้ตั๋ว โต๊ะปั๊มตรา) เปิดได้เลย · มาครั้งแรกป้ายชื่อขึ้นเองแล้วหายใน 4 วินาที · ปุ่ม ? · ของวาดอยู่ในกรอบแตะ', async (b, base) => {
  const p = await open(b, base);
  assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('[data-testid^="sta-lab-"]')].map(e => e.dataset.testid.slice(8) + ':' + e.textContent)),
    ['ben:ข้าวกล่อง えきべん', 'tix:ตู้ตั๋ว', 'stamp:ตราประทับ']);
  // ระหว่างป้ายขึ้น กล่องคำพูดแมวต้องไม่ทับป้าย
  const vis = () => p.evaluate(() => { PixelCat.say([['にゃ', 3000]]); return getComputedStyle(document.querySelector('.scn .scb')).visibility; });
  assert.strictEqual(await vis(), 'hidden', 'ป้ายขึ้นอยู่ กล่องคำพูดแมวซ่อน');
  await snap(p, 'scene-labels');
  await p.clock.runFor(4100);
  assert.strictEqual(await p.locator('[data-testid^="sta-lab-"]').count(), 0, 'ป้ายหายใน 4 วินาที');
  assert.strictEqual(await vis(), 'visible', 'ป้ายหายแล้ว กล่องคำพูดกลับมา');
  await p.getByTestId('sta-hint').click();
  assert(await p.getByTestId('sta-lab-stamp').isVisible(), 'แตะ ? แล้วป้ายขึ้น');
  for (const [id, want] of [['ben', 'ตู้กดตั๋วอาหาร'], ['tix', 'ตู้ขายตั๋ว'], ['stamp', 'ตราประทับสถานี']]) {
    await tap(p, id); await p.getByTestId('station').waitFor();
    const tx = await p.getByTestId('station').innerText();
    assert(tx.includes(want) && !/฿|บาท|THB/.test(tx), id + ': ' + tx);
    await p.getByTestId('sta-close').click();
    assert.strictEqual(await p.getByTestId('station').count(), 0, id + ' ปิดแล้ว');
  }
  const scene = await p.evaluate(() => { const T = PixelCat._t, K = T.palOf('station', 'light'), g = T.sceneBg('light').getContext('2d'), hex = d => '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
    const count = (r, col) => { const [x, y, w, h] = r, d = g.getImageData(x, y, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (hex(d.slice(i, i + 3)) === col) n++; return n; };
    const S = T.SPOTS.station; return { ben: count(S.ben, K.sgn1), tix: count(S.tix, K.signb), stamp: count(S.stamp, K.sgn1) }; });
  assert(scene.ben >= 30 && scene.tix >= 30 && scene.stamp >= 4, 'ฉาก ' + JSON.stringify(scene));
  const q = await open(b, base, { at: 'room' });
  assert.strictEqual(await q.getByTestId('sta-hint').count(), 0, 'อยู่ห้องไม่มีปุ่ม ? ของสถานี');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('สถานี: ตู้กดตั๋วอาหาร 食券機 (แบบ ข) · ข้าวกล่อง 4 อย่าง 25/20/45/60 Energy มีรูปอาหารในช่องไฟ · กดปุ่ม หัก Energy ตั๋วออก · แตะตั๋วรับอาหารเข้าตู้กับข้าว · ปิดก่อนรับตั๋วยังอยู่ · Energy ไม่พอ/ตู้เต็มกดไม่ได้', async (b, base) => {
  const p = await open(b, base, { pet: { energy: 100, food: { onigiri: 9 } } });
  await tap(p, 'ben'); await p.getByTestId('station').waitFor();
  const keys = await p.evaluate(() => [...document.querySelectorAll('[data-testid^="sta-key-"]')].map(e => [e.dataset.testid.slice(8), e.querySelector('[data-testid="sta-price"]').textContent.trim(), !!e.querySelector('canvas[data-food]'), e.disabled]));
  assert.deepStrictEqual(keys, [['onigiri', '25', true, true], ['tamago', '20', true, false], ['udon', '45', true, false], ['sushi', '60', true, false]], 'เมนู ราคา รูป · ข้าวปั้นตู้เต็มกดไม่ได้');
  assert((await p.getByTestId('sta-key-onigiri').innerText()).includes('ตู้เต็ม'));
  assert.strictEqual((await p.getByTestId('sta-lcd').innerText()).trim(), '100', 'จอบอก Energy ที่มี');
  assert((await p.getByTestId('station').innerText()).includes('しょっけん'));
  await snap(p, 'shokkenki');
  // กดอุด้ง: หัก 45 · ตั๋วออกที่ช่องตั๋ว · ยังไม่เข้าตู้กับข้าวจนกว่าจะแตะตั๋ว · ระหว่างรอรับตั๋วกดเมนูอื่นไม่ได้
  await p.getByTestId('sta-key-udon').click();
  let m = await kmeta(p);
  assert.strictEqual(m.pet.energy, 55); assert.strictEqual(m.pet.food.udon || 0, 0, 'ยังไม่รับตั๋ว อาหารยังไม่เข้าตู้');
  const tk = await p.getByTestId('sta-ticket').innerText();
  assert(tk.includes('อุด้งร้อน') && tk.includes('ねこまち') && tk.includes('45'), tk);
  assert(await p.getByTestId('sta-key-tamago').isDisabled(), 'รอรับตั๋วอยู่ กดเมนูอื่นไม่ได้');
  await snap(p, 'ticket');
  // ปิดก่อนรับ: เปิดใหม่ตั๋วยังรออยู่
  await p.getByTestId('sta-close').click(); await tap(p, 'ben');
  await p.getByTestId('sta-ticket').click();
  m = await kmeta(p);
  assert.strictEqual(m.pet.food.udon, 1, 'แตะตั๋วแล้วอุด้งเข้าตู้กับข้าว'); assert.strictEqual(m.pet.energy, 55, 'ไม่หักซ้ำ');
  assert.strictEqual(await p.getByTestId('sta-ticket').count(), 0, 'รับแล้วตั๋วหาย');
  assert.strictEqual((await p.getByTestId('sta-lcd').innerText()).trim(), '55');
  assert(await p.getByTestId('sta-key-sushi').isDisabled() && (await p.getByTestId('sta-key-sushi').innerText()).includes('Energy ไม่พอ'), 'ซูชิ 60 แต่มี 55');
  assert(!(await p.getByTestId('sta-key-tamago').isDisabled()), 'รับตั๋วแล้วกดเมนูอื่นได้');
  assert.deepStrictEqual(p.errors, []);
});

test('สถานี: ตู้ขายตั๋ว โตเกียว/โอซาก้า ขึ้น "เร็วๆ นี้" กดไม่ได้ ไม่เสียโคบัง', async (b, base) => {
  const p = await open(b, base, { meta: { kbl: [['test:seed', 300, 1, 'ทดสอบ']] } });
  await tap(p, 'tix'); await p.getByTestId('station').waitFor();
  for (const [id, jp] of [['tokyo', 'とうきょう'], ['osaka', 'おおさか']]) {
    const d = p.getByTestId('sta-dest-' + id), t = await d.innerText();
    assert(await d.isDisabled() && t.includes(jp) && t.includes('เร็วๆ นี้'), id + ': ' + t);
  }
  assert.strictEqual((await kmeta(p)).kbl.reduce((a, r) => a + r[1], 0), 300, 'ไม่เสียโคบัง');
  assert.deepStrictEqual(p.errors, []);
});

test('สถานี: ตราประทับปั๊มฟรีวันละครั้ง · เก็บในสมุด · ข้ามวันปั๊มได้อีก · ลายตามฤดู', async (b, base) => {
  const p = await open(b, base, { clock: '2026-11-29T10:00:00' });
  await tap(p, 'stamp'); await p.getByTestId('station').waitFor();
  assert.strictEqual(await p.locator('[data-testid="sta-book"] [data-date]').count(), 0, 'ยังไม่มีตรา');
  await p.getByTestId('sta-stamp-go').click();
  assert.deepStrictEqual((await kmeta(p)).stamps, ['2026-11-29']);
  assert.strictEqual(await p.locator('[data-testid="sta-book"] [data-date="2026-11-29"]').getAttribute('data-season'), 'autumn');
  assert(await p.getByTestId('sta-stamp-go').isDisabled(), 'วันเดียวกันปั๊มซ้ำไม่ได้');
  assert.match(await p.getByTestId('sta-stamp-go').innerText(), /พรุ่งนี้/);
  await snap(p, 'stamp-book');
  await p.getByTestId('sta-close').click();
  await p.clock.fastForward(24 * 3600e3);
  await tap(p, 'stamp'); await p.getByTestId('sta-stamp-go').click();
  assert.deepStrictEqual((await kmeta(p)).stamps, ['2026-11-29', '2026-11-30'], 'ข้ามวันปั๊มได้อีก');
  assert.strictEqual(await p.locator('[data-testid="sta-book"] [data-date]').count(), 2);
  const q = await open(b, base, { clock: '2026-04-05T10:00:00' });
  await tap(q, 'stamp'); await q.getByTestId('sta-stamp-go').click();
  assert.strictEqual(await q.locator('[data-testid="sta-book"] [data-date="2026-04-05"]').getAttribute('data-season'), 'spring', 'เมษายน = ลายฤดูใบไม้ผลิ');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('สถานี: ปลดล็อกสถานีแล้ว ข้าวกล่อง 4 อย่างออกจากหมวดของเดิมในร้านออนไลน์ (ราคาในสถานีถูกกว่า) · ยังไม่ปลดล็อกยังอยู่ในร้าน', async (b, base) => {
  const ben = ['onigiri', 'tamago', 'udon', 'sushi'], rest = ['milk', 'katsuo', 'dango', 'fish'];
  const p = await open(b, base, { at: 'room', got: ['station'] });
  await p.getByTestId('nav-shop').click(); await p.getByTestId('shop-tab-old').click();
  for (const k of ben) assert.strictEqual(await p.getByTestId('food-item-' + k).count(), 0, 'ย้ายไปสถานีแล้ว ' + k);
  for (const k of rest) assert.strictEqual(await p.getByTestId('food-item-' + k).count(), 1, 'ยังอยู่ในร้าน ' + k);
  const q = await open(b, base, { at: 'room', got: [] });
  await q.getByTestId('nav-shop').click(); await q.getByTestId('shop-tab-old').click();
  for (const k of [...ben, ...rest]) assert.strictEqual(await q.getByTestId('food-item-' + k).count(), 1, 'ยังไม่ปลดล็อกสถานี ' + k);
  assert((await q.getByTestId('food-item-udon').innerText()).includes('55'), 'ร้านออนไลน์ราคารวมค่าส่ง');
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});
