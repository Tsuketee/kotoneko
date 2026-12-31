// e2e: ฝั่งหน้าตาแอปก่อนเปิดขาย (docs/split/ui.md · เจ้าของอนุมัติ 2026-12-23 "เริ่มงานสิ่งที่ควรทำก่อนเริ่มขายทั้ง 7 ข้อ" และเลือกฉากแนวนอนแบบ ค ภาพเต็มจอ) · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, fs, path, ROOT, SEED, test, newPage, snap, mockCloud, cloudPage, login, learnHub, FAKE_PACK } = require('./harness');

const PLACES = ['garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine', 'onsen', 'market'];
const seed = (got = PLACES, o = {}) => ({ ...SEED, tips: Object.fromEntries(['room', ...PLACES].map(k => [k, 1])), place: { at: 'room', got }, ...o, pet: { ...SEED.pet, energy: 60, tip: { carry: 1 }, ...(o.pet || {}) } });
async function open(b, base, viewport, meta = seed(), at = '2026-12-23T13:00:00') {
  const p = await newPage(b, { viewport, reduce: true }); await p.clock.setFixedTime(new Date(at));
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, meta);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); return p;
}
const IPAD = { width: 1194, height: 834 }, PHONE = { width: 390, height: 844 };

test('ก่อนขาย: ร้านออนไลน์ไม่มีข้อความ "ย้ายไป…เร็วๆ นี้" · ของที่ยังอยู่ในหมวดของเดิมบอกว่าย้ายไปที่ไหนเมื่อปลดล็อก · ปลดล็อกแมพครบแล้วซ่อนหมวดของเดิม และไม่ค้างในหมวดที่ซ่อน', async (b, base) => {
  const p = await open(b, base, IPAD, seed([]));
  await p.evaluate(() => { goTab('shop'); nsGo('list', 'old') });
  const sub = await p.evaluate(() => [...document.querySelectorAll('.nsrow')].map(e => e.textContent).join(' | '));
  assert(!/เร็วๆ นี้/.test(sub), 'แถวในหมวดของเดิม: ' + sub);
  assert(/ย้ายไปศาลเจ้าเมื่อปลดล็อก/.test(sub) && /ย้ายไปสถานีรถไฟเมื่อปลดล็อก/.test(sub) && /ย้ายไปตลาดเช้าเมื่อปลดล็อก/.test(sub) && /ย้ายไปออนเซ็นบนเขาเมื่อปลดล็อก/.test(sub), 'บอกที่ที่ย้ายไป: ' + sub);
  for (const id of ['milk', 'coat:' + await p.evaluate(() => KBI.find(x => x.t === 'coat' && !x.goal).k)]) {
    await p.evaluate(id => nsDetail(id), id); const t = await p.getByTestId('shop-sheet').innerText();
    assert(!/เร็วๆ นี้/.test(t) && /เมื่อปลดล็อก/.test(t), 'หน้าต่าง ' + id + ': ' + t); await p.getByTestId('shop-sheet-close').click();
  }
  await snap(p, 'old');
  assert.strictEqual(await p.getByTestId('shop-tab-old').count(), 1);
  // เปิดหมวดของเดิมค้างไว้ แล้วปลดล็อกครบ: หมวดหายจากแถบ หน้าไม่ว่าง
  await p.evaluate(all => { M.place.got = all; saveM(); render() }, PLACES);
  assert.strictEqual(await p.getByTestId('shop-tab-old').count(), 0, 'ซ่อนหมวดของเดิมเมื่อไม่มีของ');
  assert(await p.locator('.nsrow:not(.nsoff)').count() > 0 && await p.locator('.nsside [aria-selected="true"]').count() === 1, 'หน้าร้านแสดงหมวดอื่นที่มีของ');
  assert.deepStrictEqual(p.errors, []);
});

test('ก่อนขาย: ร้านออนไลน์บนโทรศัพท์ หมวดที่เลือกเห็นเต็มชื่อเสมอ · มีลูกศรขอบขวา/ซ้ายบอกว่าเลื่อนได้ หายเมื่อเลื่อนสุดทาง · iPad ไม่มีลูกศร', async (b, base) => {
  for (const vp of [PHONE, { width: 375, height: 667 }]) {
    const p = await open(b, base, vp, seed([])); await p.evaluate(() => goTab('shop'));
    const look = () => p.evaluate(() => { const s = document.querySelector('.nsside'), r = s.getBoundingClientRect(), on = s.querySelector('[role=tab][aria-selected="true"]').getBoundingClientRect(), C = q => getComputedStyle(s, q).content; return { on: on.left >= r.left - 1 && on.right <= r.right + 1, left: C('::before') !== 'none', right: C('::after') !== 'none', over: s.scrollWidth > s.clientWidth + 4 } });
    await p.waitForTimeout(200); await snap(p, 'cats-' + vp.width);
    for (const c of ['ffood', 'toy', 'acc', 'old']) { await p.evaluate(c => nsGo('list', c), c); await p.waitForTimeout(120); const l = await look(); assert(l.over && l.on, `${vp.width} หมวด ${c} เห็นเต็มชื่อ ` + JSON.stringify(l)) }
    await p.evaluate(() => { document.querySelector('.nsside').scrollLeft = 0 }); await p.waitForTimeout(120); let l = await look(); assert(!l.left && l.right, 'ซ้ายสุด: ลูกศรขวา ' + JSON.stringify(l));
    await p.evaluate(() => { document.querySelector('.nsside').scrollLeft = 9999 }); await p.waitForTimeout(120); l = await look(); assert(l.left && !l.right, 'ขวาสุด: ลูกศรซ้าย ' + JSON.stringify(l));
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
  const q = await open(b, base, IPAD, seed([])); await q.evaluate(() => goTab('shop')); await q.waitForTimeout(150);
  assert.deepStrictEqual(await q.evaluate(() => ['::before', '::after'].map(x => getComputedStyle(document.querySelector('.nsside'), x).content)), ['none', 'none'], 'iPad ไม่มีลูกศร');
});

test('ก่อนขาย: หน้าเรียนไม่บอกว่าเป็นเวอร์ชันทดลอง บอกทางแจ้งข้อมูลผิดแทน และทางนั้นมีอีเมลติดต่อจริง · แผงผักตลาดเช้าไม่สัญญาของที่ยังไม่มี', async (b, base) => {
  const p = await open(b, base, IPAD); await p.evaluate(() => goTab('learn')); await p.getByTestId('path-n5').click(); await p.getByTestId('section-k').click(); await p.locator('details.ft summary').click(); await snap(p, 'foot');
  const foot = await p.locator('details.ft').innerHTML();
  assert(!/ทดลอง/.test(foot), foot); assert(/พบข้อมูลผิด/.test(foot) && /href="terms\.html#contact"/.test(foot) && /ข้อกำหนดการใช้งาน/.test(foot), 'บอกทางแจ้ง: ' + foot);
  assert(/ติดต่อเรา[\s\S]*mailto:|ติดต่อเรา[\s\S]*@/.test(await p.evaluate(async () => (await fetch('terms.html')).text())), 'หน้าข้อกำหนดมีอีเมลติดต่อ');
  const c = await p.evaluate(async () => { const d = new DOMParser().parseFromString(await (await fetch('terms.html')).text(), 'text/html'), h = d.getElementById('contact'); return h && h.textContent + ' ' + h.nextElementSibling.textContent }); assert(c && /ติดต่อเรา/.test(c) && /เนื้อหา.*ผิด/.test(c) && /@/.test(c), 'ลิงก์ไปหัวข้อที่บอกวิธีแจ้งเนื้อหาผิด: ' + c);
  await p.evaluate(() => { goTab('home'); mktVeg() }); const t = await p.getByTestId('market').innerText();
  assert(/ดูอย่างเดียว/.test(t) && !/เร็วๆ นี้/.test(t), 'แผงผัก: ' + t);
  await snap(p, 'veg'); assert.deepStrictEqual(p.errors, []);
});

test('ก่อนขาย: หน้าแรก iPad แนวนอน ป้ายร่างกับนิสัยอยู่แถวเดียวทุกนิสัย (ตัดคำขยายในวงเล็บ) · หน้าโปรไฟล์ยังบอกชื่อนิสัยเต็ม', async (b, base) => {
  for (const vp of [{ width: 960, height: 768 }, { width: 1024, height: 768 }, IPAD]) {
    const p = await open(b, base, vp), r = await p.evaluate(() => TR.map((t, i) => { M.pet.trait = i; render(); const c = document.querySelector('.hchips'), y = [...c.children].map(e => Math.round(e.getBoundingClientRect().top)); return { n: t.n, tx: c.textContent, one: new Set(y).size === 1 } }));
    assert.deepStrictEqual(r.filter(x => !x.one || /\(/.test(x.tx) || !x.tx.includes(x.n.split(' (')[0])), [], vp.width + ' ป้ายนิสัยแถวเดียว');
    if (vp.width === 1024) { await p.evaluate(() => { M.pet.trait = 2; render() }); await snap(p, 'trait'); await p.evaluate(() => { goProf(); pfT('trait') }); assert((await p.locator('#app').innerText()).includes('ขี้อาย (พูดไม่เก่งแต่อยากพูด)') || (await p.locator('body').innerText()).includes('ขี้อาย (พูดไม่เก่งแต่อยากพูด)'), 'โปรไฟล์บอกชื่อเต็ม') }
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

test('ก่อนขาย: หน้าแรก iPad แนวนอน ชื่อสถานที่บนตั๋วไม่ถูกตัดทุกที่ ทุกขนาดจอ', async (b, base) => {
  for (const vp of [{ width: 1024, height: 768 }, { width: 1133, height: 744 }, IPAD, { width: 1366, height: 1024 }]) {
    const p = await open(b, base, vp), bad = [];
    for (const id of ['room', ...PLACES]) { await p.evaluate(id => { M.place.at = id; saveM(); render() }, id); const r = await p.evaluate(() => { const e = document.querySelector('.tkx-r b'), t = document.querySelector('.scgo').getBoundingClientRect(), s = document.querySelector('.tkx-r').getBoundingClientRect(); return { n: e.textContent, cut: e.scrollWidth > e.clientWidth + 1, out: s.right > t.right - 60 } }); if (r.cut || r.out) bad.push(r) }
    if (vp.width < 1140) await snap(p, 'ticket-' + vp.width);
    assert.deepStrictEqual(bad, [], vp.width + ' ชื่อบนตั๋วถูกตัด'); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

// ---------- ฉากเต็มจอ iPad แนวนอน (js/world.js · hWide ใน js/place.js) ----------
// rows = แถวของฉากที่ตรวจรอยต่อซ้าย [ตั้งแต่, ถึงก่อน] · ค่าเริ่มต้นทุกแถว
const look = (p, rows = [[0, 90]]) => p.evaluate(rows => {
  const cv = document.querySelector('#petcv'), bx = document.querySelector('.scwide'); if (!bx) return null;
  const x = bx.firstChild, r = cv.getBoundingClientRect(), b = bx.getBoundingClientRect(), q = x.getBoundingClientRect(), Z = r.width / 160, W = x.width, H = x.height, n = (W - 160) / 2, top = Math.round((r.top - q.top) / Z);
  const D = x.getContext('2d').getImageData(0, 0, W, H).data, M = cv.getContext('2d').getImageData(0, 0, 160, 90).data, at = (a, w, i, y) => { const o = (y * w + i) * 4; return [a[o], a[o + 1], a[o + 2]] }, near = (a, c) => Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]) < 30;
  let hole = 0; for (let i = 3; i < D.length; i += 4) if (D[i] < 255) hole++;
  // รอยต่อ: สีของคอลัมน์แรกหรือที่สองนอกฉาก (คอลัมน์เดียวอาจตกเส้นลายผนังพอดี)ต้องมีอยู่ใน 14 คอลัมน์ริมฉากแถวเดียวกัน (±1 แถว · ช่องพื้นลายตารางกว้าง 10)
  const seam = (out, i0, rows) => { let k = 0, N = 0; for (const [y0, y1] of rows) for (let y = y0; y < y1; y++) { N++; const c = at(D, W, out, y + top); let ok = false; for (let dy = -1; dy < 2 && !ok; dy++) for (let i = i0; i < i0 + 14 && !ok; i++) if (y + dy >= 0 && y + dy < 90) ok = near(c, at(M, 160, i, y + dy)); if (ok) k++ } return +(k / N).toFixed(2) }, ALL = [[0, 90]];
  // ริมฉากเดิมทั้งสี่ด้าน: ผืนที่อยู่ข้างใต้ต้องเป็นสีเดียวกับฉาก
  let under = 0; for (let y = 0; y < 90; y++) for (let i = 0; i < 160; i++) if ((i < 1 || i > 158 || y < 1 || y > 88) && !near(at(D, W, i + n, y + top), at(M, 160, i, y))) under++;
  const R = document.getElementById('nav').getBoundingClientRect(); let lum = 0; for (let i = 0; i < D.length; i += 4) lum += D[i] + D[i + 1] + D[i + 2];
  return { n, top, hole, full: b.left <= 0 && b.right >= innerWidth && b.top <= 0 && Math.abs(b.bottom - R.top) < 1, cover: q.left <= 0.5 && q.right >= innerWidth - .5 && q.top <= .5 && q.bottom >= R.top - .5, ratio: +(r.width / r.height).toFixed(2), sq: Math.abs(q.width / W - q.height / H) < .02, L: n ? Math.max(seam(n - 1, 0, rows), seam(n - 2, 0, rows)) : 1, R: n ? Math.max(seam(n + 160, 146, ALL), seam(n + 161, 146, ALL)) : 1, lum: Math.round(lum / (W * H * 3)), scroll: document.documentElement.scrollHeight - innerHeight, sx: document.documentElement.scrollWidth - innerWidth, pe: getComputedStyle(bx).pointerEvents, under, zoom: +Z.toFixed(3) } }, rows);
const at = async (p, id) => { await p.evaluate(id => { M.place.at = id; saveM(); render() }, id); await p.waitForFunction(() => { const c = document.querySelector('.scwide canvas'), r = c && c.getBoundingClientRect(); return !c || c.width !== 300 && Math.abs(r.width / c.width - r.height / c.height) < .02 }) };

for (const [name, w, h] of [['iPad 11"', 1194, 834], ['iPad mini', 1133, 744], ['iPad 13"', 1366, 1024], ['iPad 9.7"', 1024, 768]])
  test(`ฉากเต็มจอ ${name}: ทุกสถานที่ กลางวัน/กลางคืน ภาพเต็มถึงขอบจอและแถบล่าง ไม่มีช่องว่าง ฉากเดิม 16:9 ไม่ถูกตัด รอยต่อสีเดียวกับขอบฉาก ไม่ต้องเลื่อน`, async (b, base) => {
    const day = {}; for (const t of ['2026-12-23T13:00:00', '2026-05-12T20:00:00']) {
      const p = await open(b, base, { width: w, height: h }, seed(), t), out = {};
      for (const id of ['room', ...PLACES]) { await at(p, id); await p.waitForTimeout(60); out[id] = await look(p); if (w === 1194 && ['garden', 'konbini'].includes(id)) await snap(p, id + '-' + t.slice(11, 13)) }
      await p.evaluate(d => { M.trip = { to: 'tokyo', d, got: [], n: 1 }; saveM() }, t.slice(0, 10)); await at(p, 'room'); await p.waitForTimeout(60); assert.strictEqual(await p.locator('.scn.px').getAttribute('data-place'), 'tokyo'); out.tokyo = await look(p);
      await p.evaluate(() => { document.querySelectorAll('.sclab').forEach(e => e.remove()); document.querySelector('.scq').click() }); assert.deepStrictEqual(await p.evaluate(() => { const s = document.querySelector('.scn.px').getBoundingClientRect(); return [...document.querySelectorAll('.sclab')].filter(e => { const r = e.getBoundingClientRect(); return r.top < s.top || r.bottom > s.bottom }).map(e => e.textContent) }), [], 'ป้ายชื่อของในฉากโตเกียวไม่ถูกตัดขอบบน'); if (w === 1133) await snap(p, 'tokyo-' + t.slice(11, 13));
      for (const [id, g] of Object.entries(out)) {
        assert(g && g.full && g.cover && g.hole === 0 && g.sq && g.pe === 'none', `${id} ${t} ภาพเต็มจอ ` + JSON.stringify(g));
        assert(g.ratio === 1.78 && g.scroll <= 0 && g.sx <= 0, `${id} ${t} ฉากไม่ถูกตัด ไม่ต้องเลื่อน ` + JSON.stringify(g));
        assert.strictEqual(g.under, 0, `${id} ${t} ภาพใต้ริมฉากคนละสี: ขนาดจอที่ขอบฉากตกกลางพิกเซลจะเห็นเส้นรอบฉาก (zoom ${g.zoom})`);
        assert(g.L >= .75 && g.R >= .75, `${id} ${t} รอยต่อซ้าย/ขวา ` + JSON.stringify(g));
        if (t.includes('T13')) day[id] = g.lum; else assert(g.lum < day[id] - 40, `${id} กลางคืนมืดกว่ากลางวัน ` + [g.lum, day[id]]);
      }
      assert.deepStrictEqual(p.errors, []); await p.context().close();
    }
  });

test('ฉากเต็มจอ: แตะของในฉากยังตรง (แคชเชียร์) · การ์ดและแถบบนกดได้ · ออกจากหน้าแรกแล้วผืนหาย · หมุนจอเป็นแนวตั้งใช้ฉากสูง · iPhone แนวนอนใช้แบบเดิม · กลับเข้าแอปจัดใหม่', async (b, base) => {
  const p = await open(b, base, IPAD); await at(p, 'konbini'); await p.waitForTimeout(80);
  const [cx, cy] = await p.evaluate(() => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.konbini.reg; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: 0, then: null, tr: null, tk: null }); const r = document.getElementById('petcv').getBoundingClientRect(); return [r.left + (x + w / 2) / 160 * r.width, r.top + (y + h / 2) / 90 * r.height] });
  await p.mouse.click(cx, cy); await p.locator('.cov').first().waitFor({ timeout: 4000 }); await p.evaluate(() => document.querySelectorAll('.cov').forEach(e => e.remove()));
  await p.getByTestId('quest-open').click(); await p.getByTestId('quest-dlg').waitFor(); await p.evaluate(() => document.querySelectorAll('.cov').forEach(e => e.remove()));
  await p.locator('.walb.e .walp').click(); assert.strictEqual(await p.locator('.walpop').count(), 1); await p.mouse.click(600, 300);
  await p.evaluate(() => goTab('learn')); assert.strictEqual(await p.locator('.scwide').count(), 0, 'หน้าอื่นไม่มีผืน');
  await p.evaluate(() => goTab('home')); await p.waitForTimeout(80); assert((await look(p)).full);
  await p.setViewportSize({ width: 834, height: 1194 }); await p.waitForTimeout(300); assert.deepStrictEqual(await p.evaluate(() => [document.querySelectorAll('.scwide').length, document.querySelectorAll('.scn.tall canvas.scext').length, !!document.querySelector('.hwd')]), [0, 1, false], 'แนวตั้ง = ฉากสูง');
  await p.setViewportSize(IPAD); await p.waitForTimeout(300); assert.deepStrictEqual(await p.evaluate(() => [document.querySelectorAll('.scwide').length, document.querySelectorAll('canvas.scext').length]), [1, 0]); assert((await look(p)).full, 'กลับแนวนอน');
  // ฟอนต์โหลดช้า การ์ดสูงขึ้นโดยไม่มี resize: จัดใหม่ ไม่จมใต้แถบล่าง
  await p.evaluate(() => { const e = document.createElement('div'); e.style.height = '40px'; e.className = 'hrow'; document.querySelector('.hpet').appendChild(e) }); await p.waitForTimeout(300);
  assert(await p.evaluate(() => document.querySelector('.hpet').getBoundingClientRect().bottom <= document.getElementById('nav').getBoundingClientRect().top), 'การ์ดสูงขึ้นแล้วยังไม่จม');
  await p.setViewportSize({ width: 932, height: 430 }); await p.waitForTimeout(300); assert.strictEqual(await p.locator('.scwide').count(), 0, 'iPhone แนวนอนใช้แบบเดิม');
  assert.deepStrictEqual(p.errors, []);
});

test('ฉากเต็มจอ: พัสดุมาถึงปุ่มลอยในภาพ · หมา/กระต่ายที่ยังไม่มีฉากพิกเซลใช้แบบเดิม', async (b, base) => {
  const p = await open(b, base, { width: 1133, height: 744 }); await at(p, 'station'); await p.waitForTimeout(60);
  await p.evaluate(() => { PixelCat._t.setNow(null); M.ord = [{ id: 'N1', it: { jerky: 1 }, sh: 'std', at: Date.now() - 9e6, eta: Date.now() - 1000 }]; saveM(); render() });
  const r = await p.evaluate(() => { const B = s => document.querySelector(s).getBoundingClientRect(); return { b: B('[data-testid=parcel-open]').toJSON(), pet: B('.hpet').top, sc: B('.scwide').toJSON(), nav: B('#nav').top, pb: B('.hpet').bottom } });
  assert(r.b.bottom <= r.pet && r.b.top > r.sc.top && r.pb <= r.nav, 'ปุ่มพัสดุอยู่ในภาพ การ์ดไม่ถูกดันลง ' + JSON.stringify(r)); await snap(p, 'parcel');
  assert.deepStrictEqual(p.errors, []);
  const q = await newPage(b, { viewport: IPAD, reduce: true }); await q.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, seed(PLACES, { pet: { sp: 1 } }));
  await q.goto(base); await q.locator('.hhome .scn').waitFor(); await q.waitForTimeout(200);
  assert.deepStrictEqual(await q.evaluate(() => [document.querySelectorAll('.scwide').length, !!document.querySelector('.hwd'), !!document.querySelector('#petcv')]), [0, false, false], 'ไม่มีฉากพิกเซล = หน้าแรกแบบเดิม'); assert.deepStrictEqual(q.errors, []);
});

test('ฉากเต็มจอ: ปัดกลับหน้าแรกแล้วแตะ/วาดใหม่/จอเปลี่ยนขนาดระหว่างอนิเมชัน ผืนรอบฉากเคลื่อนไปพร้อมฉาก และจบแล้วเต็มจอเท่าเดิม', async (b, base) => {
  const p = await newPage(b, { viewport: IPAD, reduce: false }); await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, seed());
  await p.goto(base); await p.locator('.scwide').waitFor(); await p.waitForTimeout(300);
  const box = () => p.evaluate(() => { const B = q => { const r = document.querySelector(q).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)] }; return { wide: B('.scwide'), scene: B('#petcv') } }), rest = await box(); assert.deepStrictEqual(rest.wide, [0, IPAD.width]);
  for (const act of ['none', 'nav', 'render', 'resize']) {
    const mid = await p.evaluate(async act => {
      goTab('learn'); swGo(-1); await new Promise(r => setTimeout(r, 90));
      if (act === 'nav') document.querySelector('[data-testid=nav-home]').click(); if (act === 'render') render(); if (act === 'resize') dispatchEvent(new Event('resize'));
      const L = q => document.querySelector(q).getBoundingClientRect().left; return { busy: !!document.querySelector('.sw-old'), shift: Math.round(L('#petcv')), gap: Math.round(L('#petcv') - L('.scwide')) };
    }, act);
    assert(mid.busy && mid.shift !== rest.scene[0], act + ' วัดระหว่างอนิเมชัน ' + JSON.stringify(mid)); assert(Math.abs(mid.gap - rest.scene[0]) <= 1, act + ' ผืนเคลื่อนพร้อมฉาก ' + JSON.stringify([mid, rest]));
    await p.waitForFunction(() => !document.querySelector('.sw-old')); await p.waitForTimeout(100);
    assert.deepStrictEqual(await box(), rest, act + ' หลังอนิเมชันจบ ผืนเต็มจอ'); await snap(p, 'swipe-' + act);
  }
  assert.deepStrictEqual(p.errors, []);
});

test('ร้านบนโทรศัพท์: ลากนิ้วบนแถบหมวดเลื่อนแถบ ไม่เด้งไปหน้าอื่น ทั้งซ้าย/ขวาและตอนสุดทาง · ปัดนอกแถบยังเปลี่ยนแท็บ', async (b, base) => {
  const ctx = await b.newContext({ viewport: PHONE, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()) });
  await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, seed([])); await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.evaluate(() => goTab('shop')); await p.locator('.nsside').waitFor();
  const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const drag = async (sel, dx) => { const r = await p.locator(sel).first().boundingBox(), x = r.x + r.width / 2 - dx / 2, y = r.y + r.height / 2; await T('touchStart', x, y); for (let i = 1; i <= 12; i++) { await T('touchMove', x + dx * i / 12, y); await p.waitForTimeout(16) } await T('touchEnd'); await p.waitForTimeout(700); return p.evaluate(() => [tab, Math.round(document.querySelector('.nsside')?.scrollLeft ?? -1)]) };
  const a = await drag('.nsside', -120); assert(a[0] === 'shop' && a[1] > 60, 'ลากซ้าย 120 px: อยู่ร้านเดิม แถบเลื่อน ' + JSON.stringify(a)); await snap(p, 'cat-drag');
  await p.evaluate(() => { document.querySelector('.nsside').scrollLeft = 9999 }); assert.strictEqual((await drag('.nsside', -120))[0], 'shop', 'สุดทางขวาแล้วลากต่อ');
  const c = await drag('.nsside', 120); assert(c[0] === 'shop', 'ลากขวากลับ ' + JSON.stringify(c));
  await p.evaluate(() => { document.querySelector('.nsside').scrollLeft = 0 }); assert.strictEqual((await drag('.nsside', 120))[0], 'shop', 'สุดทางซ้ายแล้วลากต่อ');
  assert.strictEqual((await drag('.nsh', -200))[0], 'me', 'ปัดนอกแถบยังเปลี่ยนแท็บ');
  assert.deepStrictEqual(p.errors, []); await ctx.close();
});

// สีของช่อง [x ตั้งแต่, ถึงก่อน, y ตั้งแต่, ถึงก่อน] (พิกัดฉาก) บนผืนรอบฉาก เมื่อตั้งค่าของแมวพิกเซลตาม set · คืน { px, colors }
const SMALL = { width: 1133, height: 744 };
const strip = async (p, set, box) => { await p.evaluate(set => { for (const [k, v] of Object.entries(set)) PixelCat._t[k](v) }, set); await p.waitForTimeout(120);
  return p.evaluate(([x0, x1, y0, y1]) => { const c = document.querySelector('.scwide canvas'), cv = document.querySelector('#petcv').getBoundingClientRect(), q = c.getBoundingClientRect(), n = (c.width - 160) / 2, top = Math.round((cv.top - q.top) / (cv.width / 160)), D = c.getContext('2d').getImageData(x0 + n, y0 + top, x1 - x0, y1 - y0).data, k = new Set(); for (let i = 0; i < D.length; i += 4) k.add(D[i] << 16 | D[i + 1] << 8 | D[i + 2]); return { px: [...D].join(), colors: k.size } }, box) };
// จำนวนสีขั้นต่ำข้างฉาก [ซ้าย, ขวา] เมื่อของตกแต่งครบ (พื้นหลังเปล่าของห้อง 4/5 · ร้านสะดวกซื้อ 4/7 · ตลาด 6/6 · สถานี 17/19)
const DECO = { room: [7, 20], garden: [14, 12], cafe: [6, 10], station: [18, 20], konbini: [12, 14], classroom: [7, 12], shrine: [14, 11], onsen: [16, 9], market: [14, 13] };
const RIGHT = [162, 174], LEFT = [-14, -2];

test('ผืนรอบฉากทีละชั้น: รถไฟวิ่งผ่านสองข้าง · เมฆลอยสองข้าง · กลีบ/ใบ/หิมะร่วงสองข้าง', async (b, base) => {
  const p = await open(b, base, SMALL), T0 = 120000 * 14850000; await p.evaluate(() => { PixelCat._t.setPlaying(true); PixelCat._t.setSnow(false) });
  await at(p, 'station'); const rail = [27, 32], none = await strip(p, { setNow: T0 + 60000 }, [...RIGHT, ...rail]);
  assert.strictEqual((await strip(p, { setNow: T0 + 90000 }, [...RIGHT, ...rail])).px, none.px, 'ไม่มีรถไฟ แถวรถไฟนิ่ง');
  assert.notStrictEqual((await strip(p, { setNow: T0 + 700 }, [...RIGHT, ...rail])).px, none.px, 'รถไฟโผล่ทางขวา');
  const l0 = await strip(p, { setNow: T0 + 60000 }, [...LEFT, ...rail]); assert.notStrictEqual((await strip(p, { setNow: T0 + 2500 }, [...LEFT, ...rail])).px, l0.px, 'รถไฟออกทางซ้าย');
  await at(p, 'garden');
  for (const [nm, side] of [['ซ้าย', LEFT], ['ขวา', RIGHT]]) {
    const sky = new Set(); for (let i = 0; i < 8; i++) sky.add((await strip(p, { setSeason: 'summer', setNow: T0 + i * 160000 }, [...side, -20, 9])).px); assert(sky.size > 1, 'เมฆลอยข้าง' + nm);
    for (const se of ['spring', 'autumn', 'winter']) { const f = new Set(); for (let i = 0; i < 10; i++) f.add((await strip(p, { setSnow: se === 'winter', setSeason: se, setNow: T0 + i * 900 }, [...side, 33, 80])).px); assert(f.size > 1, se + ' ของร่วงข้าง' + nm) }
  }
  assert.deepStrictEqual(p.errors, []);
});

test('ผืนรอบฉากเปลี่ยนตามฤดู ช่วงวัน และเวลาเปิดตลาดโดยไม่ต้องโหลดใหม่ · แสงเช้า/เย็นสีเดียวกับฉาก · มีของตกแต่งครบสองข้างทุกที่', async (b, base) => {
  const p = await open(b, base, SMALL, seed(), '2026-05-12T11:59:00'); const area = [...LEFT, 40, 88];
  await at(p, 'garden'); const S = []; for (const se of ['spring', 'winter', 'autumn']) S.push((await strip(p, { setSeason: se }, area)).px); assert.strictEqual(new Set(S).size, 3, 'สวนสามฤดูต่างกัน'); await p.evaluate(() => PixelCat._t.setSeason(null));
  const P = []; for (const d of ['day', 'dusk', 'night']) P.push((await strip(p, { setTod: d, setSeason: null }, area)).px); assert.strictEqual(new Set(P).size, 3, 'สวนสามช่วงวันต่างกัน'); await p.evaluate(() => { PixelCat._t.setTod(null); PixelCat._t.setSeason(null) });
  await at(p, 'market'); const ms = Date.parse('2026-05-12T11:59:00'), o = await p.evaluate(() => Date.now()); assert(Math.abs(o - ms) < 86400e3);
  const open1 = await strip(p, { setNow: o }, [...LEFT, 50, 75]), shut = await strip(p, { setNow: o + 120000 }, [...LEFT, 50, 75]); assert.notStrictEqual(open1.px, shut.px, 'ตลาดปิดแล้วแผงข้างๆ เปลี่ยน'); await p.evaluate(() => PixelCat._t.setNow(null));
  const few = []; for (const id of ['room', ...PLACES]) { await at(p, id); for (const [i, side] of [LEFT, RIGHT].entries()) { const c = (await strip(p, {}, [...side, 30, 75])).colors; if (c < DECO[id][i]) few.push([id, i ? 'ขวา' : 'ซ้าย', c, DECO[id][i]]) } } assert.deepStrictEqual(few, [], 'ข้างฉากมีของตกแต่งครบ [ที่ ข้าง สีที่พบ สีขั้นต่ำ]');
  for (const id of ['room', 'garden', 'cafe']) { await at(p, id); await p.evaluate(() => { PixelCat._t.setTod('dusk'); PixelCat._t.setSeason(null) }); await p.waitForTimeout(120); const g = await look(p); assert(g.L >= .75 && g.R >= .75, id + ' แสงเย็นต่อกับฉาก ' + JSON.stringify(g)) }
  assert.deepStrictEqual(p.errors, []);
});

test('ฉากเต็มจอ: กดค้างที่ตัวแมวตรงคำใบ้แล้วยกได้ · ปุ่มพัสดุไม่ทับคำใบ้ ตัวแมว แถบบน สมุดเควส · ปุ่ม ? ไม่ทับสมุดเควส · ป้ายไฟอยู่แถวเดียวกับแถบบนแม้มีขอบปลอดภัย', async (b, base) => {
  for (const vp of [SMALL, IPAD, { width: 1024, height: 768 }, { width: 1366, height: 1024 }]) for (const ask of [false, true]) {
    const p = await open(b, base, vp, seed(PLACES, { ord: [{ id: 'N1', it: { jerky: 1 }, sh: 'std', at: Date.parse('2026-12-23T08:00:00'), eta: Date.parse('2026-12-23T11:00:00') }], pet: { tip: {} }, place: { at: 'konbini', got: PLACES } }), '2026-12-23T11:30:00'), nm = vp.width + (ask ? ' มีแถบชวนเปิดเพลง ' : ' ');
    if (ask) await p.evaluate(() => { localStorage.removeItem('kn_bgm_ask'); document.documentElement.style.setProperty('--sat', '24px'); document.documentElement.style.paddingTop = '24px'; render() });
    await p.getByTestId('carry-hint').waitFor(); await p.getByTestId('parcel-open').waitFor(); await p.evaluate(() => { PixelCat._t.setPlaying(false); Object.assign(PixelCat._t.cat, { mode: 'sit', x: 57, ey: 0, dy: 0, t: 0, dur: 1e9, then: null, pend: null, pose: null, tol: 0, cool: 0, lv: 0, on: null, tr: null, tk: null }) }); await p.waitForTimeout(150);
    const r = await p.evaluate(() => { const B = q => { const e = document.querySelector('#app ' + q); return e && e.getBoundingClientRect().toJSON() }, cv = B('#petcv'), z = cv.width / 160, k = PixelCat._t.headAt(); return { z, cat: { left: cv.left, right: cv.right, top: cv.top + k.y * z, bottom: cv.bottom }, parcel: B('.nspop'), hint: B('.cthint'), quest: B('.qbk-btn'), ask: B('.scq'), led: B('.sal-led'), st: B('.htop .st'), wal: B('.wal'), bgm: B('.bgmask') } });
    const hit = (a, b) => a && b && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    assert(r.led && r.parcel && r.hint && r.quest && r.ask && !!r.bgm === ask, nm + 'ของครบ ' + JSON.stringify(r));
    const bad = ['cat', 'hint', 'quest', 'ask', 'led', 'st', 'wal', 'bgm'].filter(k => hit(r.parcel, r[k])); assert.deepStrictEqual(bad, [], nm + 'ปุ่มพัสดุทับ ' + JSON.stringify(r));
    assert(!hit(r.ask, r.quest), nm + 'ปุ่ม ? ทับสมุดเควส'); assert(!hit(r.led, r.st) && !hit(r.led, r.wal) && Math.abs((r.led.top + r.led.bottom) / 2 - (r.st.top + r.st.bottom) / 2) <= 6, nm + 'ป้ายไฟอยู่แถวแถบบน ' + JSON.stringify([r.led, r.st]));
    if (ask || vp === SMALL) await snap(p, 'float-' + vp.width + (ask ? '-ask' : ''));
    const y = r.hint.top + r.hint.height / 2, x = r.hint.left + r.hint.width / 2; assert.strictEqual(await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id, [x, y]), 'petcv', nm + 'นิ้วที่คำใบ้ถึงฉากแมว');
    if (vp === SMALL && !ask) { await p.evaluate(() => PixelCat._t.setPlaying(true)); await p.mouse.move(x, y - 8); await p.mouse.down(); await p.waitForTimeout(700); assert(await p.evaluate(() => !!PixelCat._t.carry()), 'กดค้างตรงคำใบ้ยกแมวได้'); await p.mouse.up() }
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

const tapTwice = async (b, base, list) => {
  for (const [vp, sel] of list) for (const gap of [60, 200, 350]) {
    const p = await open(b, base, vp, seed(), '2026-12-23T11:30:00'), nm = [vp.width, sel, gap].join(' '), e = p.locator('#app ' + sel).first(), r = await e.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    await p.evaluate(([x, y, gap]) => { const tap = () => document.elementFromPoint(x, y).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })); tap(); setTimeout(tap, gap) }, [x, y, gap]); await p.waitForTimeout(gap + 150);
    assert.strictEqual(await p.locator('.cov').count(), 1, nm + ' หน้าต่างต้องยังเปิด'); await p.waitForTimeout(300);
    if (gap === 200) { await p.evaluate(() => document.querySelector('.cov').click()); await p.waitForTimeout(100); assert.strictEqual(await p.locator('.cov').count(), 0, nm + ' แตะพื้นหลังปิดได้') }
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
};
test('แตะสองทีเร็วๆ ที่ปุ่มเปิดหน้าต่าง (ป้ายไฟ iPad/โทรศัพท์ สมุดเควส): หน้าต่างยังเปิดอยู่ · หลังจากนั้นแตะพื้นหลังปิดได้ตามเดิม', (b, base) => tapTwice(b, base, [[IPAD, '.sal-led'], [PHONE, '.sal-led'], [IPAD, '.qbk-btn']]));
test('แตะสองทีเร็วๆ ที่ปุ่มเปิดหน้าต่าง (ให้อาหาร ตั๋ว): หน้าต่างยังเปิดอยู่ · หลังจากนั้นแตะพื้นหลังปิดได้ตามเดิม', (b, base) => tapTwice(b, base, [[IPAD, '.hfd'], [IPAD, '.scgo']]));

// ความชัดต่ำสุดของตัวหนังสือเทียบกับพิกเซลจริงด้านหลัง (ซ่อนตัวหนังสือแล้วถ่ายภาพ)
const contrast = async (p, sel, root = '#app ') => {
  const e = await p.evaluate(sel => { const e = document.querySelector(sel), g = document.createRange(); g.selectNodeContents([...e.childNodes].find(k => k.nodeType === 3 && k.data.trim())); const r = g.getBoundingClientRect(), c = document.createElement('canvas').getContext('2d'); c.fillStyle = getComputedStyle(e).color; c.fillRect(0, 0, 1, 1); let op = 1; for (let x = e; x; x = x.parentElement) op *= +getComputedStyle(x).opacity; return { op, col: [...c.getImageData(0, 0, 1, 1).data].slice(0, 3), clip: { x: r.left, y: r.top, width: r.width, height: r.height } } }, root + sel);
  const css = await p.addStyleTag({ content: '*{color:transparent!important;text-shadow:none!important}' }), png = (await p.screenshot({ clip: e.clip })).toString('base64'); await css.evaluate(x => x.remove());
  return p.evaluate(async ([png, col, op]) => { const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, c.width, c.height).data;
    const L = a => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(a[0]) + .7152 * f(a[1]) + .0722 * f(a[2]) }; let m = 99; for (let i = 0; i < D.length; i += 4) { const bg = [D[i], D[i + 1], D[i + 2]], b = L(bg), t = L(col.map((v, j) => v * op + bg[j] * (1 - op))); m = Math.min(m, (Math.max(b, t) + .05) / (Math.min(b, t) + .05)) } return +m.toFixed(2) }, [png, e.col, e.op]);
};
const DAY3 = ['2026-12-23T11:30:00', '2026-12-23T18:00:00', '2026-12-23T22:30:00'], ALL9 = ['room', ...PLACES];
const homeText = async (b, base, list) => {
  const bad = [];
  for (const [vp, ids, t] of list) {
    const p = await open(b, base, vp, seed(PLACES, { pet: { tip: {} } }), t);
    for (const th of ['light', 'dark']) { await p.evaluate(th => { localStorage.setItem('kn_theme', th); thApply() }, th);
      for (const id of ids) { await p.evaluate(id => { M.place.at = id; saveM(); render() }, id); await p.waitForTimeout(80);
        for (const sel of ['.htop .st', '.cthint']) if (await p.locator('#app ' + sel).isVisible()) { const c = await contrast(p, sel); if (c < 7) bad.push([vp.width, t.slice(11, 13), th, id, sel, c].join(' ')) } }
      if (t.includes('T11')) await snap(p, 'text-' + vp.width + '-' + th) }
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
  assert.strictEqual(bad.length, 0, 'ตัวหนังสือจาง ' + bad.length + ' จุด: ' + bad.join(' | '));
};
test('ตัวหนังสือบนหน้าแรกอ่านชัด: ป้ายระดับและคำใบ้ยกแมว contrast ≥ 7 ทุกฉาก กลางวัน/เย็น ธีมสว่าง/มืด (iPad แนวนอน)', (b, base) => homeText(b, base, DAY3.slice(0, 2).map(t => [IPAD, ALL9, t])));
test('ตัวหนังสือบนหน้าแรกอ่านชัด: ป้ายระดับและคำใบ้ยกแมว contrast ≥ 7 ทุกฉาก กลางคืน ธีมสว่าง/มืด (iPad แนวนอน)', (b, base) => homeText(b, base, [[IPAD, ALL9, DAY3[2]]]));
test('ตัวหนังสือบนหน้าแรกอ่านชัด: ป้ายระดับและคำใบ้ยกแมว contrast ≥ 7 กลางวัน/เย็น/กลางคืน ธีมสว่าง/มืด (iPad แนวตั้งและโทรศัพท์)', (b, base) => homeText(b, base, [{ width: 834, height: 1194 }, PHONE].flatMap(vp => DAY3.map(t => [vp, ['room'], t]))));

// ---------- ตรวจความพร้อมก่อนขายรอบสอง (เจ้าของอนุมัติ 2026-12-23 "แก้ทุกจุดที่ควรแก้ก่อนเปิดขายเลย" · P1–P6 ใน docs/HANDOFF.md) ----------
const firstRun = list => async (b, base) => {
  for (const [vp, reduce] of list) {
    const p = await newPage(b, { viewport: vp, reduce }); await p.goto(base); await p.locator('.ch button').first().waitFor();
    const see = async n => { await p.waitForTimeout(reduce ? 60 : 700); const r = await p.evaluate(() => { const q = [...document.querySelectorAll('#app .pzb')].pop(), all = [q, ...document.querySelectorAll('#app .ch button, #app #nm, #app .row button')]; return all.map(e => [e.textContent.slice(0, 14) || 'ช่องพิมพ์', Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().bottom)]).filter(x => x[1] < 0 || x[2] > innerHeight) }); assert.deepStrictEqual(r, [], `${vp.width}×${vp.height} ขั้น ${n} อยู่นอกจอ`) };
    await see('สัตว์'); await p.locator('.ch button').first().click(); await see('ชื่อสัตว์'); await p.fill('#nm', 'โมจิ'); await p.locator('button:text-is("ต่อไป")').click(); await see('ชื่อเจ้าของ'); await p.locator('button:text-is("ข้ามไปก่อน")').click();
    await see('ระดับ'); await p.locator('.ch button').nth(2).click(); await see('เหตุผล'); await p.locator('.ch button').first().click(); await see('กี่ข้อ'); if (vp.height === 664) await snap(p, 'onboard-last' + (reduce ? '' : '-anim'));
    await p.locator('.ch button').nth(1).click(); await p.getByTestId('pet-canvas').waitFor(); await p.waitForTimeout(500); assert.strictEqual(await p.evaluate(() => scrollY), 0, 'หน้าแรกอยู่บนสุด'); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
};
test('ก่อนขาย: ตั้งค่าครั้งแรกบน iPhone ทุกขั้นเห็นคำถามล่าสุดและตัวเลือกครบโดยไม่ต้องเลื่อนเอง · จบแล้วหน้าแรกอยู่บนสุด (390×664 เปิดและปิดอนิเมชัน)', firstRun([[{ width: 390, height: 664 }, true], [{ width: 390, height: 664 }, false]]));
test('ก่อนขาย: ตั้งค่าครั้งแรกบน iPhone ทุกขั้นเห็นคำถามล่าสุดและตัวเลือกครบโดยไม่ต้องเลื่อนเอง · จบแล้วหน้าแรกอยู่บนสุด (375×667 · 320×568 · เต็มจอ)', firstRun([[{ width: 375, height: 667 }, true], [{ width: 320, height: 568 }, true], [PHONE, true]]));

test('ก่อนขาย: การ์ด N4/N3 ที่กดไปต่อได้ไม่จาง (ยังไม่เข้าสู่ระบบ · มีราคา) ตัวหนังสือ contrast ≥ 4.5 สองธีม · ที่ยังกดซื้อไม่ได้ยังจาง', async (b, base) => {
  const db = mockCloud(); db.packs.n4 = FAKE_PACK; const p = await cloudPage(b, base, db); await p.setViewportSize(PHONE);
  const look = async nm => { for (const th of ['light', 'dark']) { await p.evaluate(th => { localStorage.setItem('kn_theme', th); thApply(); goTab('learn'); document.querySelectorAll('.toast').forEach(e => e.remove()) }, th);
    for (const l of ['n4', 'n3']) { const c = await contrast(p, `[data-testid=path-${l}] .st`), o = await p.evaluate(l => +getComputedStyle(document.querySelector(`[data-testid=path-${l}]`)).opacity, l); assert(c >= 4.5 && o === 1, `${nm} ${th} ${l} contrast ${c} opacity ${o}`) } await snap(p, 'lv-' + nm + '-' + th) } };
  await look('out'); await p.evaluate(() => goMe('acct')); await login(p); await p.waitForFunction(() => PS.t && !cloudBusy); await learnHub(p);
  assert.deepStrictEqual(await p.evaluate(() => ['n4', 'n3'].map(l => getComputedStyle(document.querySelector(`[data-testid=path-${l}]`)).opacity < 1)), [true, true], 'ยังไม่เปิดขาย = จาง');
  db.price = { amount: 24900, currency: 'thb' }; await p.evaluate(() => packCheck()); assert((await learnHub(p)).includes('249')); await look('price'); assert.deepStrictEqual(p.errors, []);
});

test('ก่อนขาย: ปุ่ม Romaji ขึ้นเฉพาะบทที่มีโรมะจิ · บทสนทนา N5 ไม่มีปุ่มที่กดแล้วไม่มีผล', async (b, base) => {
  const p = await open(b, base, PHONE); await p.evaluate(() => { tab = 'learn'; nv('d') }); const btns = () => p.locator('.row .seg button').allInnerTexts();
  for (let i = 0; i < 20; i++) { await p.evaluate(i => dgo(i), i); for (const t of await btns()) { const h = () => p.evaluate(() => [...document.querySelectorAll('.db')].map(e => e.innerHTML).join()), x = await h(); await p.locator(`.row .seg button:text-is("${t}")`).click(); assert.notStrictEqual(await h(), x, `บท ${i + 1} ปุ่ม ${t} กดแล้วไม่มีอะไรเปลี่ยน`); await p.locator(`.row .seg button:text-is("${t}")`).click() } }
  assert.deepStrictEqual(await btns(), ['ふりがな', 'คำแปล']); await snap(p, 'n5');
  await p.evaluate(() => { D[0].turns[0][1] += ' Ohayou gozaimasu.'; dgo(0) }); assert.deepStrictEqual(await btns(), ['ふりがな', 'Romaji', 'คำแปล']); assert.strictEqual(await p.locator('.dro').count(), 1); assert.deepStrictEqual(p.errors, []);
});

test('ก่อนขาย: ธีมมืดและสว่าง ตัวหนังสือบนปุ่มและป้ายสีอ่านชัด ≥ 4.5 (คำตอบถูก/ผิดในควิซ · ปุ่มต่อไปตอนตั้งค่า · ป้ายเริ่มที่นี่ กำลังเรียน ผ่านแล้ว)', async (b, base) => {
  for (const th of ['light', 'dark']) {
    const q = await newPage(b, { viewport: PHONE, reduce: true }); await q.addInitScript(th => localStorage.setItem('kn_theme', th), th); await q.goto(base); await q.locator('.ch button').first().click(); const c0 = await contrast(q, '.row button'); await snap(q, 'next-' + th); assert(c0 >= 4.5, `${th} ปุ่มต่อไป ${c0}`); await q.context().close();
    const p = await open(b, base, PHONE); await p.evaluate(th => { localStorage.setItem('kn_theme', th); thApply(); goTab('learn') }, th); const out = {}; out['เริ่มที่นี่'] = await contrast(p, '.bd.b1');
    await p.evaluate(() => { const e = document.querySelector('#app .bd.b1'); e.className = 'bd b2' }); out['ผ่านแล้ว'] = await contrast(p, '.bd.b2'); await p.evaluate(() => { document.querySelector('#app .bd.b2').className = 'bd b3' }); out['ปลดล็อกแล้ว'] = await contrast(p, '.bd.b3');
    await p.evaluate(() => { openDs('k'); mode = 'quiz'; go() }); await p.evaluate(() => document.querySelectorAll('[data-testid=quiz-choice]')[ch.findIndex(c => !c.ok)].click()); await p.waitForTimeout(100); out['ตอบถูก'] = await contrast(p, '[data-result=correct]'); out['ตอบผิด'] = await contrast(p, '[data-result=wrong]'); await snap(p, 'quiz-' + th);
    assert.deepStrictEqual(Object.entries(out).filter(([, v]) => v < 4.5), [], th + ' ' + JSON.stringify(out)); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

test('ก่อนขาย: หน้าขายพูดถึงสถิติแบบที่แอปมีจริง (การ์ดสะสมตรา) · ข้อความในภาพหน้าจอตรงกับแอปปัจจุบันทุกตัว (tools/about-shots.json)', async (b, base) => {
  const html = fs.readFileSync(path.join(ROOT, 'about.html'), 'utf8'), p = await open(b, base, IPAD); await p.evaluate(() => goTab('stats'));
  assert(/การ์ดสะสมตรา/.test(await p.locator('#app').innerText())); assert(/การ์ดสะสมตรา/.test(html) && !/กราฟ/.test(html), 'หน้าขายยังพูดถึงกราฟที่ไม่มีแล้ว');
  const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/about-shots.json'), 'utf8')); assert.deepStrictEqual(Object.keys(T).sort(), ['home', 'kanji', 'shop', 'tokyo', 'write']); assert(!/420 \/ 120/.test(T.home) && /ความสนิท/.test(T.home), T.home);
  assert.deepStrictEqual(p.errors, []);
});

test('ก่อนขาย: หน้าเรียนไม่สัญญาฟีเจอร์ที่ยังไม่มี (ซ้อมสอบ) ทั้ง N5 และ N4 ที่ซื้อ · ทุกการ์ดในหน้าระดับแตะแล้วเปิดได้', async (b, base) => {
  const db = mockCloud(); db.packs.n4 = FAKE_PACK; db.ent = ['n4']; const p = await cloudPage(b, base, db); await p.setViewportSize(PHONE);
  const check = async lv => { assert(!/ซ้อมสอบ/.test(await learnHub(p)), lv + ' เส้นทางเรียน'); await p.evaluate(() => openLv()); assert(!/ซ้อมสอบ/.test(await p.locator('#app').innerText()), lv + ' หน้าระดับ'); await snap(p, 'lv-' + lv);
    const n = await p.locator('#app .path .pc').count(); assert.strictEqual(n, 5, lv + ' มี 5 หมวด');
    for (let i = 0; i < n; i++) { await p.evaluate(() => { goTab('learn'); openLv() }); const v = await p.evaluate(() => view), c = p.locator('#app .path .pc').nth(i), t = (await c.innerText()).split('\n')[0]; await c.click(); if (lv === 'n5' && t === 'บทสนทนา') { await p.getByTestId('ota-album').waitFor(); await p.getByTestId('ota-close').click() } else assert.notStrictEqual(await p.evaluate(() => view), v, lv + ' การ์ด "' + t + '" แตะแล้วไม่ไปไหน') } };
  await check('n5'); await p.evaluate(() => goMe('acct')); await login(p); await p.waitForFunction(() => PS.t && !cloudBusy); await learnHub(p);
  await Promise.all([p.waitForNavigation(), p.locator('[data-testid=path-n4]').click()]); assert.strictEqual(await p.evaluate(() => LV), 'n4'); await check('n4'); assert.deepStrictEqual(p.errors, []);
});

// ---------- P7–P11 (เจ้าของสั่ง 2026-12-23 "แก้ทุกจุดต่อเลย") ----------
test('ร้านบนโทรศัพท์: ตะกร้าว่างและหน้าติดตามพัสดุ แถบหมวดสูงเท่าหน้ารายการ ไม่ยืดกินพื้นที่', async (b, base) => {
  for (const vp of [PHONE, { width: 430, height: 932 }, { width: 390, height: 664 }]) { const p = await open(b, base, vp, seed([])); const h = {};
    for (const v of ['list', 'cart', 'track']) { await p.evaluate(v => { goTab('shop'); nsView = v; render() }, v); await p.waitForTimeout(80); h[v] = await p.evaluate(() => Math.round(document.querySelector('.nsside').getBoundingClientRect().height)); if (vp === PHONE) await snap(p, 'ns-' + v) }
    assert(h.list <= 70 && h.cart === h.list && h.track === h.list, vp.width + '×' + vp.height + ' ' + JSON.stringify(h)); assert.deepStrictEqual(p.errors, []); await p.context().close(); }
});

test('ร้านบนโทรศัพท์: ทุกหมวด ทุกหน้า ทุกขนาดจอ วาดแล้วหยุด (ไม่วนวาดซ้ำ) และของไม่ล้นกรอบ', async (b, base) => {
  for (const vp of [PHONE, { width: 430, height: 932 }, { width: 375, height: 812 }, { width: 390, height: 740 }, { width: 834, height: 1194 }, IPAD]) { const p = await open(b, base, vp, seed([]));
    const bad = await p.evaluate(() => { goTab('shop'); const out = [], R = render; let n = 0; window.render = (...a) => { if (++n > 30) throw new Error('วนวาดซ้ำ'); return R(...a) };
      for (const [c] of NS_CATS.filter(x => nsTabOk(x[0]))) { n = 0; try { nsGo('list', c); for (let i = 0; i < 9; i++) { const m = document.querySelector('.nsmain'); if (nsPer && m.scrollHeight > m.clientHeight + 1) out.push(`${c} หน้า ${nsPg + 1} ล้น ${m.scrollHeight - m.clientHeight}`); const nx = document.querySelector('[data-testid=shop-next]'); if (!nx || nx.disabled) break; n = 0; nx.click() } } catch (e) { out.push(c + ' ' + e.message) } } window.render = R; return out });
    assert.deepStrictEqual(bad, [], vp.width + '×' + vp.height); assert.deepStrictEqual(p.errors, []); await p.context().close(); }
});

const shelfNames = async (b, base, widths) => {
  for (const width of widths) { const p = await open(b, base, { width, height: 844 }, seed(PLACES, { place: { at: 'konbini', got: PLACES } })), bad = [];
    for (const id of ['snack', 'light', 'cold']) { await p.evaluate(id => { document.querySelectorAll('.cov').forEach(e => e.remove()); kbnShelf(id); }, id); await p.waitForTimeout(120);
      for (const taken of [0, 1]) { if (taken) await p.evaluate(() => document.querySelectorAll('.kbcell[data-testid]').forEach(e => { const k = e.dataset.testid.slice(9); if (!e.disabled) kbnAdd(k, 1) })); await p.waitForTimeout(taken ? 900 : 0);
        bad.push(...await p.evaluate(([id, taken]) => [...document.querySelectorAll('.kbcell[data-testid]')].flatMap(c => { const g = document.createRange(), t = c.querySelector('.kbth'); g.selectNodeContents(t); const r = g.getBoundingClientRect(), hit = e => { const q = e.getBoundingClientRect(); return Math.min(q.right, r.right) - Math.max(q.left, r.left) > 1 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 2 };
          return [...c.querySelectorAll('.kbfd,.kbleft')].filter(hit).slice(0, 1).map(e => `${id}${taken ? ' หยิบแล้ว' : ''} "${t.textContent}" ทับ ${String(e.className)}`) }), [id, taken]));
        const rows = await p.evaluate(() => [...document.querySelectorAll('.kbrow')].map(r => new Set([...r.querySelectorAll('.kbtagw')].map(e => Math.round(e.getBoundingClientRect().top))).size)); if (rows.some(n => n !== 1)) bad.push(id + ' ป้ายราคาไม่เสมอกัน ' + rows) }
      if (width === 390) await snap(p, 'shelf-' + id) }
    assert.strictEqual(bad.length, 0, width + 'px ' + bad.join(' | ')); assert.deepStrictEqual(p.errors, []); await p.context().close(); }
};
test('คอนบินิบนโทรศัพท์: ชื่อของบนชั้นไม่ทับภาพและป้าย "เหลือ" ทุกชั้น · ป้ายราคาในแถวเดียวกันอยู่ระดับเดียวกัน (กว้าง 320 360 390)', (b, base) => shelfNames(b, base, [320, 360, 390]));
test('คอนบินิบนโทรศัพท์: ชื่อของบนชั้นไม่ทับภาพและป้าย "เหลือ" ทุกชั้น · ป้ายราคาในแถวเดียวกันอยู่ระดับเดียวกัน (กว้าง 430 834)', (b, base) => shelfNames(b, base, [430, 834]));

for (const vp of [PHONE, IPAD]) for (const th of ['light', 'dark']) test(`ตัวหนังสือรองอ่านชัด ≥ 4.5 ธีม${th === 'light' ? 'สว่าง' : 'มืด'} ${vp === PHONE ? 'โทรศัพท์' : 'iPad'}: คำอธิบายสีรอง ชื่อและตัวย่อผู้พูดทุกคน วันในการ์ดสะสมตรา ตั๋วไปเที่ยว ปุ่มเรียนต่อ หน้าตั้งค่าครั้งแรก หน้าขาย`, async (b, base) => {
  const bad = [], see = async (p, nm, sels) => { for (const s of sels) { assert(await p.locator('#app ' + s).first().count(), nm + ' ไม่พบ ' + s); const c = await contrast(p, s); if (c < 4.5) bad.push(`${nm} ${s} ${c}`) } };
  const nm = vp.width + ' ' + th, set = p => p.evaluate(th => { localStorage.setItem('kn_theme', th); thApply() }, th);
  const q = await newPage(b, { viewport: vp, reduce: true }); await q.goto(base); await q.locator('.ch button').first().waitFor(); await set(q); await see(q, nm, ['.st']); await q.context().close();
  const p = await open(b, base, vp, { ...seed(), days: { '2026-12-22': 25, '2026-12-21': 3, '2026-12-23': 4 } }); await set(p); await p.evaluate(() => goTab('home')); await see(p, nm + ' หน้าแรก', ['.tkx-h', '.tkx-h>span[lang]', '.tkx-s b', '.tkx-r i', '.pln-t', '.pln-st b', '.pln-st>span>span'].filter(s => vp !== PHONE || !/tkx-h/.test(s)));
  await p.evaluate(() => goTab('learn')); await see(p, nm + ' เรียน', vp === PHONE ? ['.st'] : ['.lpn small', '.lpplan h2 small', '.lpplan h2 em', '.lplh span']); await p.evaluate(() => goTab('stats')); await see(p, nm + ' สถิติ', ['.stc-wd', '.stc-d:not([data-fut]):not(.ok) i', '.stc-d:not([data-fut]):not(.ok) u', '.stc-off i', '.stc-ft .stc-cj', '.stc-ft .stc-cth', ...(vp === IPAD ? ['.stc-lb .stc-cj', '.stc-lb .stc-cth'] : [])]); await snap(p, 'mut-stats-' + vp.width + '-' + th);
  await p.evaluate(() => goTab('shop')); await see(p, nm + ' ร้าน', ['.nssub', '.shsub']); await p.evaluate(() => openDs('k')); await see(p, nm + ' การ์ด', ['.mhint', '.st']);
  await p.evaluate(() => { tab = 'learn'; nv('d') }); for (let i = 0; i < 20; i += 2) { await p.evaluate(i => dgo(i), i); await see(p, nm + ' บทสนทนา ' + (i + 1), ['.dr:not(.r) .av', '.dr:not(.r) .dn', '.dr.r .av', '.dr.r .dn']); if (i === 0) await snap(p, 'mut-dlg-' + vp.width + '-' + th) }
  if (vp === PHONE) { await p.evaluate(() => { M.place.at = 'station'; goTab('home'); spotGo('ben') }); await see(p, nm + ' ตู้ตั๋วอาหาร', []); for (const s of ['.sta-pay .sta-cap', '.sta-slot>.sta-cap', '.sta-key span[lang]']) { const c = await contrast(p, s, ''); if (c < 4.5) bad.push(`${nm} ${s} ${c}`) } await p.evaluate(() => { document.querySelectorAll('.cov').forEach(e => e.remove()); tab = 'learn'; nv('d') }) }
  else { await p.setViewportSize({ width: 834, height: 1194 }); await p.evaluate(() => goTab('learn')); await see(p, nm + ' ตารางวันนี้', ['.lpmini h2 em', '.lpmini h2 small', '.lpmini .lpt2', '.lpday[data-s=now] span', '.lpday[data-s=now] b', '.lpday[data-s=now] .lpgo']); await p.evaluate(() => document.querySelector('.lpwk').scrollIntoView({ block: 'center' })); await see(p, nm + ' ป้ายสัปดาห์', ['.lpwk', '.lpwk b']); await p.evaluate(() => { tab = 'learn'; nv('d') }) }
  const av = await p.evaluate(() => { const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]) }, n = s => s.match(/\d+/g).map(Number), e = document.querySelector('.av'), t = L(n(getComputedStyle(e).color)); return AVC.map(c => { e.style.background = c; const b = L(n(getComputedStyle(e).backgroundColor)); return +((Math.max(b, t) + .05) / (Math.min(b, t) + .05)).toFixed(2) }) }); if (av.some(v => v < 4.5)) bad.push(nm + ' ตัวย่อผู้พูด ' + av);
  assert.deepStrictEqual(p.errors, []); await p.context().close();
  assert.strictEqual(bad.length, 0, 'จาง ' + bad.length + ' จุด: ' + bad.join(' | '));
});

test('ซื้อ: หน้าต่างบอกคืนเงินได้ภายใน 7 วันและจำนวนเนื้อหาที่ได้ ตรงกับหน้าขายทั้ง N4 และ N3', async (b, base) => {
  const db = mockCloud(); db.price = { amount: 24900, currency: 'thb' }; const p = await cloudPage(b, base, db); await p.setViewportSize({ width: 390, height: 664 }); await p.evaluate(() => goMe('acct')); await login(p); await p.waitForFunction(() => PS.t && !cloudBusy);
  const html = fs.readFileSync(path.join(ROOT, 'about.html'), 'utf8');
  for (const l of ['n4', 'n3']) { const part = html.slice(html.indexOf('>JLPT ' + l.toUpperCase())), chips = part.slice(part.indexOf('ab-chips'), part.indexOf('ab-x')).match(/<span>[^<]+/g).map(s => s.slice(6)); assert.strictEqual(chips.length, 4, chips.join());
    await p.evaluate(l => buyAsk(l), l); const d = p.locator('.cdl'), t = await d.innerText(); for (const c of chips) assert(t.includes(c), `${l} ต้องบอก "${c}": ${t}`); assert(/ขอคืนเงินเต็มจำนวนได้ภายใน 7 วัน/.test(t), t); await snap(p, 'ask-' + l);
    const r = await p.evaluate(() => { const c = document.querySelector('.cdl').getBoundingClientRect(), g = document.querySelector('.cdl [data-p=go]').getBoundingClientRect(); return [c.top >= 0, c.bottom <= innerHeight, g.bottom <= innerHeight] }); assert.deepStrictEqual(r, [true, true, true], l + ' หน้าต่างพอดีจอ iPhone'); await p.locator('.cdl [data-p=no]').click(); }
  assert.deepStrictEqual(p.errors, []);
});

// กลับจากหน้าจ่ายเงินแล้วมีสิทธิ์ N4 · ready = เนื้อหา N4 ขึ้นเซิร์ฟเวอร์แล้ว
const paidN4 = async (b, base, ready) => { const db = mockCloud(); if (ready) db.packs.n4 = FAKE_PACK; db.price = { amount: 24900, currency: 'thb' }; const p = await cloudPage(b, base, db); await p.setViewportSize(PHONE); await p.evaluate(() => goMe('acct')); await login(p); await p.waitForFunction(() => PS.t && !cloudBusy); db.ent = ['n4']; return p };
test('ซื้อสำเร็จ: หน้าต่างขอบคุณมีปุ่ม "เริ่มเรียน N4" ไม่หายเอง กดแล้วเข้าเรียนทันที', async (b, base) => {
  const p = await paidN4(b, base, true), d = p.getByTestId('buy-done'); await p.goto(base + '?paid=n4'); await d.waitFor({ timeout: 12000 }); await snap(p, 'done'); assert(/ปลดล็อก N4 แล้ว/.test(await d.innerText()) && /ขอบคุณ/.test(await d.innerText()));
  await p.waitForTimeout(3000); assert.strictEqual(await d.count(), 1, 'ไม่หายเอง'); await Promise.all([p.waitForNavigation(), p.getByTestId('buy-start').click()]); await p.waitForFunction(() => LV === 'n4'); assert.deepStrictEqual(await p.evaluate(() => [tab, document.querySelectorAll('.cov').length]), ['learn', 0], 'เข้าหน้าเรียน N4'); assert.deepStrictEqual(p.errors, []);
});
test('ซื้อสำเร็จ: กด "ไว้ทีหลัง" ก็ปิดได้ ยังอยู่ระดับเดิม', async (b, base) => {
  const p = await paidN4(b, base, true); await p.goto(base + '?paid=n4'); await p.getByTestId('buy-done').waitFor({ timeout: 12000 }); await p.locator('.cdl button:text-is("ไว้ทีหลัง")').click(); assert.deepStrictEqual(await p.evaluate(() => [LV, document.querySelectorAll('.cov').length]), ['n5', 0]);
});
test('ซื้อสำเร็จ: เนื้อหายังไม่พร้อมไม่มีปุ่มเริ่ม', async (b, base) => {
  const p = await paidN4(b, base, false); await p.goto(base + '?paid=n4'); await p.getByTestId('buy-done').waitFor({ timeout: 12000 }); assert.strictEqual(await p.getByTestId('buy-start').count(), 0); assert(/ยังไม่พร้อม/.test(await p.getByTestId('buy-done').innerText()));
});
test('ซื้อสำเร็จ: มีหน้าต่างอื่นเปิดอยู่ไม่ซ้อนทับ บอกด้วยข้อความลอย', async (b, base) => {
  const p = await paidN4(b, base, true); await p.evaluate(() => { setGoal(); buyWatch('n4') }); await p.locator('.toast:has-text("ปลดล็อก N4 แล้ว")').waitFor({ timeout: 12000 }); assert.strictEqual(await p.locator('.cov').count(), 1); assert.deepStrictEqual(p.errors, []);
});
