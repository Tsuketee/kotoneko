// e2e: ฝั่งหน้าตาแอปก่อนเปิดขาย (docs/split/ui.md · เจ้าของอนุมัติ 2026-12-23 "เริ่มงานสิ่งที่ควรทำก่อนเริ่มขายทั้ง 7 ข้อ" และเลือกฉากแนวนอนแบบ ค ภาพเต็มจอ) · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, SEED, test, newPage, snap } = require('./harness');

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
  const p = await open(b, base, IPAD); await p.evaluate(() => goTab('learn')); await p.locator('main button:has-text("เรียนต่อ")').first().click(); await p.locator('details.ft summary').click(); await snap(p, 'foot');
  const foot = await p.locator('details.ft').innerHTML();
  assert(!/ทดลอง/.test(foot), foot); assert(/พบข้อมูลผิด/.test(foot) && /href="terms\.html"/.test(foot) && /ข้อกำหนดการใช้งาน/.test(foot), 'บอกทางแจ้ง: ' + foot);
  assert(/ติดต่อเรา[\s\S]*mailto:|ติดต่อเรา[\s\S]*@/.test(await p.evaluate(async () => (await fetch('terms.html')).text())), 'หน้าข้อกำหนดมีอีเมลติดต่อ');
  await p.evaluate(() => { goTab('home'); mktVeg() }); const t = await p.getByTestId('market').innerText();
  assert(/ดูอย่างเดียว/.test(t) && !/เร็วๆ นี้/.test(t), 'แผงผัก: ' + t);
  await snap(p, 'veg'); assert.deepStrictEqual(p.errors, []);
});

test('ก่อนขาย: หน้าแรก iPad แนวนอน ป้ายร่างกับนิสัยอยู่แถวเดียวทุกนิสัย (ตัดคำขยายในวงเล็บ) · หน้าโปรไฟล์ยังบอกชื่อนิสัยเต็ม', async (b, base) => {
  for (const vp of [{ width: 1024, height: 768 }, IPAD]) {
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

// ---------- ฉากเต็มจอ iPad แนวนอน (js/scenes-wide.js · hWide ใน js/place.js) ----------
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
// แถวฟ้าและพื้นของโรงอาบน้ำ: อาคารในฉาก (แถว 23–58) จบที่ขอบซ้ายพอดี
const ROWS = { onsen: [[0, 23], [59, 90]] };
const at = async (p, id) => { await p.evaluate(id => { M.place.at = id; saveM(); render() }, id); await p.waitForFunction(() => { const c = document.querySelector('.scwide canvas'), r = c && c.getBoundingClientRect(); return !c || c.width !== 300 && Math.abs(r.width / c.width - r.height / c.height) < .02 }) };

for (const [name, w, h] of [['iPad 11"', 1194, 834], ['iPad mini', 1133, 744], ['iPad 13"', 1366, 1024], ['iPad 9.7"', 1024, 768]])
  test(`ฉากเต็มจอ ${name}: ทุกสถานที่ กลางวัน/กลางคืน ภาพเต็มถึงขอบจอและแถบล่าง ไม่มีช่องว่าง ฉากเดิม 16:9 ไม่ถูกตัด รอยต่อสีเดียวกับขอบฉาก ไม่ต้องเลื่อน`, async (b, base) => {
    const day = {}; for (const t of ['2026-12-23T13:00:00', '2026-05-12T20:00:00']) {
      const p = await open(b, base, { width: w, height: h }, seed(), t), out = {};
      for (const id of ['room', ...PLACES]) { await at(p, id); await p.waitForTimeout(60); out[id] = await look(p, ROWS[id]); if (w === 1194 && ['garden', 'konbini'].includes(id)) await snap(p, id + '-' + t.slice(11, 13)) }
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
  const [cx, cy] = await p.evaluate(() => { const T = PixelCat._t, [x, y, w, h] = T.SPOTS.konbini.reg; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: 0, then: null }); const r = document.getElementById('petcv').getBoundingClientRect(); return [r.left + (x + w / 2) / 160 * r.width, r.top + (y + h / 2) / 90 * r.height] });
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

test('ฉากเต็มจอ: เมฆลอยต่อเนื่องข้ามขอบฉากและรถไฟวิ่งผ่านนอกฉาก · พัสดุมาถึงปุ่มลอยในภาพ · หมา/กระต่ายที่ยังไม่มีฉากพิกเซลใช้แบบเดิม', async (b, base) => {
  const p = await open(b, base, { width: 1133, height: 744 }); await at(p, 'station'); await p.waitForTimeout(60);
  const strip = ms => p.evaluate(ms => { PixelCat._t.setPlaying(true); PixelCat._t.setSnow(false); PixelCat._t.setNow(ms); return new Promise(r => setTimeout(() => { const c = document.querySelector('.scwide canvas'); r([...c.getContext('2d').getImageData(c.width - 14, 0, 13, 90).data].join()) }, 200)) }, ms);
  const T0 = 120000 * 14850000, a = await strip(T0 + 60000), t = await strip(T0 + 700); assert.notStrictEqual(a, t, 'รถไฟโผล่ในแถบขวา');
  await p.evaluate(() => { PixelCat._t.setNow(null); M.ord = [{ id: 'N1', it: { jerky: 1 }, sh: 'std', at: Date.now() - 9e6, eta: Date.now() - 1000 }]; saveM(); render() });
  const r = await p.evaluate(() => { const B = s => document.querySelector(s).getBoundingClientRect(); return { b: B('[data-testid=parcel-open]').toJSON(), pet: B('.hpet').top, sc: B('.scn').toJSON(), nav: B('#nav').top, pb: B('.hpet').bottom } });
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
