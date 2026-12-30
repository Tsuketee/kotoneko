// e2e: สถานีรถไฟ ねこまち (เจ้าของตอบ 2026-11-30 · หน้าเทียบ https://claude.ai/artifact/27Anuo4R3A5bHejqWZqdtf)
// แตะของในฉากเหมือนศาลเจ้าแบบ ค · ข้าวกล่องสถานีแบบ ข ตู้กดตั๋วอาหาร 食券機 (หน้าตาเหมือนตู้จริง) · ตู้ตั๋วโตเกียว/โอซาก้า "เร็วๆ นี้" · ตราประทับฟรีวันละครั้งเก็บในสมุด
// ข้าวกล่อง 4 อย่างย้ายมาจากหมวดของเดิมในร้านออนไลน์เมื่อปลดล็อกสถานีแล้ว (ยังไม่ปลดล็อก = ยังอยู่ในร้าน ไม่ให้ผู้เล่นไม่มีที่ซื้อ)
const { assert, test, SEED, snap, newPage, kmeta } = require('./harness');

async function open(b, base, { pet = {}, meta = {}, at = 'station', got = ['station'], clock = '2026-11-29T10:00:00' } = {}) {
  const p = await newPage(b, { clock: new Date(clock).getTime() });
  await p.addInitScript(([seed, pet, meta, at, got]) => {
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, ...meta, place: { at, got }, pet: { ...seed.pet, food: {}, ...pet } }));
  }, [SEED, pet, meta, at, got]);
  await p.goto(base);
  await p.evaluate(() => PixelCat._t.setBox(false));
  return p;
}
// แตะของในฉากสถานี: ย้ายแมวออกจากจุดนั้นก่อน (แมวบังของ = แตะแมว) แล้วคลิกกลางกรอบของบนผืนผ้าใบ
const tap = async (p, id) => { const [cx, cy] = await p.evaluate(id => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.station[id], mx = x + w / 2; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: mx > 80 ? 0 : 110, ey: 0, then: null, tr: null, tk: null });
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
  // กรอบแตะตรงกับของที่วาดจริง: ซุ้มข้าวกล่องมีโคมกับผ้าแดงและแผ่นภาพ ตู้ตั๋วมีจอฟ้า ป้ายปั๊มตรามีวงแดง · จอฟ้ากับวงแดงไม่เลยกรอบของมัน (หน้าหนาว: ฉากหลังไม่มีดอกฟ้าใบแดงปน)
  const scene = await p.evaluate(() => { const T = PixelCat._t, S = T.SPOTS.station; T.setSeason('winter'); T.setSnow(false); const g = T.sceneBg('light').getContext('2d'), RED = (r, g, b) => r > 165 && g < 105 && b < 100, BLUE = (r, g, b) => b > 150 && b - r > 70, near = ([x, y, w, h], m, hit) => { const d = g.getImageData(x - m, y - m, w + 2 * m, h + 2 * m).data, W = w + 2 * m, o = { in: 0, out: 0 }; for (let i = 0; i < d.length; i += 4) if (hit(d[i], d[i + 1], d[i + 2])) { const X = i / 4 % W - m, Y = (i / 4 / W | 0) - m; o[X >= 0 && Y >= 0 && X < w && Y < h ? 'in' : 'out']++ } return o };
    const out = { ben: near(S.ben, 0, RED), tix: near(S.tix, 3, BLUE), stamp: near(S.stamp, 3, RED) }; T.setSeason(null); T.setSnow(null); return out });
  assert(scene.ben.in >= 60 && scene.tix.in >= 25 && scene.stamp.in >= 25 && !scene.tix.out && !scene.stamp.out, 'ฉาก ' + JSON.stringify(scene));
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

test('สถานี: ตู้ขายตั๋ว โอซาก้าขึ้น "เร็วๆ นี้" กดไม่ได้ · โตเกียวยังล็อกบอกว่าต้องจำคำคุณศัพท์ได้แม่นอีกกี่คำ · ไม่เสียโคบังและ Energy', async (b, base) => {
  const p = await open(b, base, { meta: { kbl: [['test:seed', 300, 1, 'ทดสอบ']] }, pet: { energy: 200 } });
  await tap(p, 'tix'); await p.getByTestId('station').waitFor();
  const os = p.getByTestId('sta-dest-osaka'), ot = await os.innerText();
  assert(await os.isDisabled() && ot.includes('おおさか') && ot.includes('เร็วๆ นี้'), 'osaka: ' + ot);
  const tk = p.getByTestId('sta-dest-tokyo'), tt = await tk.innerText();
  assert(await tk.isDisabled() && tt.includes('とうきょう') && tt.includes('80'), 'tokyo: ' + tt);
  assert.match(await p.getByTestId('station').innerText(), /จำคำคุณศัพท์ได้แม่นอีก 10 คำ/);
  assert.strictEqual((await kmeta(p)).kbl.reduce((a, r) => a + r[1], 0), 300, 'ไม่เสียโคบัง');
  assert.strictEqual((await kmeta(p)).pet.energy, 200, 'ไม่เสีย Energy');
  assert.deepStrictEqual(p.errors, []);
});

// เที่ยวโตเกียว (E5 · เจ้าของเลือกแบบ ข แสตมป์แรลลี่ 2026-12-10 · หน้าเทียบ https://claude.ai/artifact/2wdwwK8vxjuG2Ydv49aVek · docs/PET_PIXEL.md)
const adj = async (p, n) => { await p.evaluate(n => { const s = {}; N5WV.v.concat(N5WV.w).filter(x => x.c === 'คำคุณศัพท์').slice(0, n).forEach(x => { s[x.k] = { b: 4, d: 1 }; }); localStorage.setItem('kv1', JSON.stringify(s)); localStorage.setItem('kw1', JSON.stringify(s)); }, n); await p.reload(); await p.evaluate(() => PixelCat._t.setBox(false)); };
const tapT = async (p, id) => { const [cx, cy] = await p.evaluate(id => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.tokyo[id], mx = x + w / 2; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: mx > 80 ? 0 : 110, ey: 0, then: null, tr: null, tk: null });
  const r = document.getElementById('petcv').getBoundingClientRect(); return [r.left + mx / 160 * r.width, r.top + (y + h / 2) / 90 * r.height]; }, id); await p.mouse.click(cx, cy); };

test('โตเกียว: ตั๋วเปิดเมื่อจำคำคุณศัพท์ได้แม่น 10 คำ · 80 Energy ต่อเที่ยว (ไม่พอกดไม่ได้) · ซื้อแล้วถึงโตเกียวเลย การ์ดแรลลี่ 0/3 · ที่เดิมยังจำไว้ · ปุ่มเรียนเอาคำคุณศัพท์ขึ้นก่อน · ตั๋วในแผงแมวเป็น "กลับบ้าน"', async (b, base) => {
  const p = await open(b, base, { pet: { energy: 79 }, clock: '2026-12-10T10:00:00' });
  await adj(p, 9);
  await tap(p, 'tix'); assert(await p.getByTestId('sta-dest-tokyo').isDisabled(), 'คำคุณศัพท์ 9 คำยังล็อก');
  assert.match(await p.getByTestId('station').innerText(), /อีก 1 คำ/);
  await adj(p, 10);
  await tap(p, 'tix'); assert(await p.getByTestId('sta-dest-tokyo').isDisabled(), 'Energy 79 ไม่พอ');
  assert.match(await p.getByTestId('station').innerText(), /Energy ไม่พอ · ขาดอีก 1/);
  await p.getByTestId('sta-close').click();
  await p.evaluate(() => { M.pet.energy = 100; saveM(); render(); });
  await tap(p, 'tix'); await p.getByTestId('sta-dest-tokyo').click();
  await p.getByTestId('tko-arrive').waitFor();
  assert.match(await p.getByTestId('tko-arrive').innerText(), /スタンプラリー[\s\S]*0\/3/);
  await snap(p, 'tokyo-arrive');
  const m = await kmeta(p);
  assert.deepStrictEqual([m.pet.energy, m.place.at, m.trip.to, m.trip.got], [20, 'station', 'tokyo', []], 'หัก 80 · ที่เดิมยังเป็นสถานี');
  await p.getByTestId('tko-arrive').locator('[data-x]').click();
  assert.strictEqual(await p.locator('.scn.px').getAttribute('data-place'), 'tokyo');
  assert.deepStrictEqual(await p.evaluate(() => placeCats()), ['คำคุณศัพท์']);
  assert.strictEqual(await p.evaluate(() => { const o = [tab, view]; nv('v'); mode = 'card'; const c = pick1().c; [tab, view] = o; render(); return c }), 'คำคุณศัพท์', 'เรียนคำศัพท์ได้คำหมวดของที่ที่อยู่ก่อน');
  assert.match(await p.locator('.hpet .scgo').innerText(), /โตเกียว[\s\S]*กลับบ้าน/);
  await snap(p, 'tokyo-home');
  await p.reload(); assert.strictEqual(await p.locator('.scn.px').getAttribute('data-place'), 'tokyo', 'เปิดแอปใหม่ยังอยู่โตเกียว');
  await p.locator('.hpet .scgo').click();
  assert.strictEqual(await p.locator('.scn.px').getAttribute('data-place'), 'station', 'กลับบ้าน = กลับที่เดิม');
  assert.strictEqual((await kmeta(p)).trip, undefined);
  assert.deepStrictEqual(p.errors, []);
});

test('โตเกียว: ประโยคแสตมป์สลับทีละเที่ยว เที่ยวแรกประโยคหลัก เที่ยวถัดไปประโยคตามฤดู (เจ้าของอนุมัติ 12 ประโยค 2026-12-10)', async (b, base) => {
  const p = await open(b, base, { pet: { energy: 500 }, clock: '2026-12-10T10:00:00' });
  await adj(p, 10);
  const go = async () => { await tap(p, 'tix'); await p.getByTestId('sta-dest-tokyo').click(); await p.getByTestId('tko-arrive').locator('[data-x]').click(); };
  const read = async id => { await tapT(p, id); const t = (await p.getByTestId('tko-stamp').innerText()).replace(/\s+/g, ' '); await p.getByTestId('tko-stamp').locator('[data-x]').first().click(); return t; };
  await go();
  assert.match(await read('tower'), /たかい.*タワーは たかいです.*โตเกียวทาวเวอร์สูง/, 'เที่ยวแรก: ประโยคหลัก');
  await p.locator('.hpet .scgo').click();
  await go();
  assert.match(await read('tower'), /あかるい.*よるの タワーは あかるいです.*หอคอยตอนกลางคืนสว่าง/, 'เที่ยวที่สอง (ธันวาคม = ฤดูหนาว): ประโยคฤดูหนาว');
  assert.match(await read('crepe'), /あたたかい.*あたたかい クレープを 食(た)?べましょう.*กินเครปอุ่นๆ กันเถอะ/);
  assert.match(await read('shop'), /あたたかい.*しろい マフラーは あたたかいです.*ผ้าพันคอสีขาวอุ่น/);
  const sea = await p.evaluate(() => TRIPS[0].st.map(s => Object.keys(s[5]).sort().join()));
  assert.deepStrictEqual(sea, ['autumn,spring,summer,winter', 'autumn,spring,summer,winter', 'autumn,spring,summer,winter'], 'ครบ 4 ฤดูทุกจุด');
  assert.deepStrictEqual(p.errors, []);
});

test('โตเกียว: แสตมป์แรลลี่ แตะ 3 จุด (หอคอย ร้านเครป ร้านของที่ระลึก) ได้ตรา + ประโยคคำคุณศัพท์ ฟังเสียงได้ · ครบ 3 ตราได้โปสการ์ดเก็บในสมุดเที่ยว · ตู้ไปรษณีย์เปิดสมุด · ข้ามวันกลับบ้านเอง', async (b, base) => {
  const p = await open(b, base, { pet: { energy: 200 }, clock: '2026-12-10T10:00:00' });
  await adj(p, 10);
  await p.evaluate(() => { window.__sp = []; window.speak = t => window.__sp.push(t); });
  await tap(p, 'tix'); await p.getByTestId('sta-dest-tokyo').click(); await p.getByTestId('tko-arrive').locator('[data-x]').click();
  const want = { tower: ['たかい', '東京タワーは たかいです。'], crepe: ['おいしい', 'この クレープは あまくて おいしいです。'], shop: ['かわいい', 'ねこの キーホルダーは かわいいです。'] };
  let n = 0;
  for (const [id, [a, jp]] of Object.entries(want)) {
    await tapT(p, id); const sh = p.getByTestId('tko-stamp'); await sh.waitFor();
    assert.match(await sh.innerText(), new RegExp(a)); n++;
    assert.strictEqual(await sh.locator('ruby').count() > 0 || !jp.includes('東京'), true, 'คันจิมีคำอ่าน');
    await sh.getByTestId('tko-listen').click();
    assert.strictEqual((await p.evaluate(() => window.__sp)).at(-1), jp, 'ฟังเสียงประโยค ' + id);
    assert.match(await sh.innerText(), new RegExp(n + '/3'));
    if (id === 'tower') await snap(p, 'tokyo-stamp');
    if (n < 3) await sh.locator('[data-x]').click();
  }
  await p.getByTestId('tko-stamp').locator('[data-x]').click();
  await tapT(p, 'tower'); await p.getByTestId('tko-stamp').waitFor();
  assert.deepStrictEqual((await kmeta(p)).trip.got, ['tower', 'crepe', 'shop'], 'แตะซ้ำไม่นับซ้ำ');
  await p.getByTestId('tko-postcard-go').click();
  const pc = p.getByTestId('tko-postcard'); await pc.waitFor();
  assert.match(await pc.innerText(), /とうきょうより/);
  assert.strictEqual(await pc.locator('canvas').count(), 1);
  await snap(p, 'tokyo-postcard');
  const m = await kmeta(p);
  assert.deepStrictEqual(m.pcs.map(x => [x.to, x.d]), [['tokyo', '2026-12-10']], 'โปสการ์ดเก็บไว้');
  await pc.locator('[data-x]').click();
  await tapT(p, 'post'); await p.getByTestId('tko-book').waitFor();
  assert.strictEqual(await p.getByTestId('tko-book').locator('canvas').count(), 1, 'สมุดเที่ยวมีโปสการ์ด 1 ใบ');
  await p.getByTestId('tko-book').locator('[data-x]').click();
  await p.clock.fastForward(864e5); await p.reload();
  assert.strictEqual(await p.locator('.scn.px').getAttribute('data-place'), 'station', 'ข้ามวันแล้วกลับบ้านเอง');
  assert.strictEqual((await kmeta(p)).pcs.length, 1);
  await tap(p, 'tix'); assert.match(await p.getByTestId('station').innerText(), /สมุดเที่ยว · 1 ใบ/);
  assert.deepStrictEqual(p.errors, []);
});

// ภาพโปสการ์ดของแต่ละฤดูและกลางคืนต้องสร้างฉากใหม่ (ราว 50–100 ms บน iPad) เที่ยวครบปีมีได้หลายสิบใบ
test('สมุดเที่ยว: โปสการ์ดหลายใบ เปิดแล้ววาดเฟรมละใบ หน้าต่างไม่ค้างรอทุกใบ · ขึ้นครบทุกใบ ภาพต่างกันตามฤดูและกลางวันกลางคืน · ปิดก่อนวาดครบไม่มี error', async (b, base) => {
  const p = await open(b, base, { pet: { energy: 200 }, clock: '2027-01-10T10:00:00' });
  const r = await p.evaluate(async () => { M.pcs = [['2026-04-10', 'day'], ['2026-04-11', 'night'], ['2026-07-20', 'day'], ['2026-07-21', 'night'], ['2026-10-20', 'day'], ['2026-10-21', 'night'], ['2027-01-05', 'day'], ['2027-01-06', 'night']].map(([d, tod]) => ({ to: 'tokyo', d, tod, coat: 'cream', acc: 'none' }));
    const pic = c => { const D = new Uint32Array(c.getContext('2d').getImageData(0, 0, 160, 90).data.buffer); return D.some(v => v) ? D.reduce((h, v) => (Math.imul(h, 31) + v) >>> 0, 7) : 0 }, frame = () => new Promise(f => requestAnimationFrame(f));
    tripBook(); const L = [...document.querySelectorAll('.tko-pcv')], seen = () => L.filter(pic).length, out = { n: L.length, first: seen(), most: 0 }; let had = out.first; for (let i = 0; i < 90 && had < L.length; i++) { await frame(); const k = seen(); out.most = Math.max(out.most, k - had); had = k } out.left = L.length - had; out.kinds = new Set(L.map(pic)).size;
    document.querySelector('[data-testid="tko-book"] [data-x]').click(); tripBook(); await frame(); document.querySelectorAll('.cov').forEach(e => e.remove()); for (let i = 0; i < 12; i++) await frame(); return out });
  assert.deepStrictEqual(r, { n: 8, first: 1, most: 1, left: 0, kinds: 8 }); assert.deepStrictEqual(p.errors, []);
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
