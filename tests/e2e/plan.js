// e2e: กำหนดการเรียนรายวัน (js/plan.js): ปุ่มหน้าแรกชุดเรียนสามขั้น และแผนที่เดือนในหน้าเรียน (เจ้าของเลือก 2026-12-26) · รันผ่าน node tests/e2e.js "กำหนดการ"
const { assert, SEED, test, newPage, kmeta, snap } = require('./harness');

const at = d => new Date(d + 'T12:00:00').getTime();
// due = จำนวนคำของแต่ละชุดที่เคยเรียนแล้วและถึงเวลาทบทวน · kana = คานะจำได้แม่นครบ
async function open(b, base, day, { viewport, meta = {}, pet = {}, due = { v: 3, k: 2 }, kana = true, reduce = true } = {}) {
  const now = typeof day === 'number' ? day : at(day), p = await newPage(b, { viewport: viewport || { width: 1194, height: 834 }, reduce, clock: now });
  await p.addInitScript(([seed, meta, pet, st]) => {
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, goal: 10, tips: { room: 1 }, ...meta, pet: { ...seed.pet, tip: { carry: 1 }, energy: 50, food: {}, ...pet } })); localStorage.setItem('kn_bgm_ask', '1'); localStorage.setItem('__due', JSON.stringify(st));
  }, [SEED, meta, pet, { now, due }]);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
  await p.evaluate(kana => { const s = JSON.parse(localStorage.getItem('__due') || 'null'); if (!s) return; localStorage.removeItem('__due');
    if (kana) localStorage.setItem(DS.a.key, JSON.stringify(Object.fromEntries(DS.a.d.map(x => [x.k, { b: 5, d: s.now + 9e9 }]))));
    for (const k in s.due) localStorage.setItem(DS[k].key, JSON.stringify(Object.fromEntries(DS[k].d.slice(0, s.due[k]).map(x => [x.k, { b: 1, d: s.now - 9e7 }])))); render() }, kana);
  return p;
}
const cta = p => p.getByTestId('home-review'), where = p => p.evaluate(() => [tab, view, ds, mode]);
const know = async (p, n) => { for (let i = 0; i < n; i++) { await p.getByTestId('study-card').click(); await p.getByTestId('grade-know').click() } };
const steps = p => p.evaluate(() => [1, 2, 3].map(i => document.querySelector(`[data-testid=plan-step-${i}]`).dataset.s));
const learn = async p => { await p.getByTestId('nav-learn').click(); if (p.viewportSize().width < 600) await p.getByTestId('plan-map-open').click(); await p.getByTestId('learn-trail').waitFor(); await p.waitForTimeout(150) };

test('กำหนดการ: แต่ละวันกดปุ่มหน้าแรกแล้วเข้ากิจกรรมของวันนั้นทันที (จ การ์ดคำศัพท์ · อ ควิซคำศัพท์ถามความหมาย · พ คัดคันจิ · พฤ การ์ดคันจิ · ศ ควิซคันจิ · ส บทสนทนา · อา เก็บคำค้าง)', async (b, base) => {
  const W = [['2026-12-21', /การ์ดคำศัพท์/, 'v', 'card'], ['2026-12-22', /ควิซคำศัพท์/, 'v', 'quiz'], ['2026-12-23', /คัดคันจิ/, 'k', 'write'], ['2026-12-24', /การ์ดคันจิ/, 'k', 'card'], ['2026-12-25', /ควิซคันจิ/, 'k', 'quiz'], ['2026-12-26', /บทสนทนา/], ['2026-12-27', /คำที่ค้าง/, 'v', 'card']];
  await Promise.all(W.map(async ([day, name, s, m]) => {
    const p = await open(b, base, day); assert.match(await cta(p).innerText(), name, day); assert.deepStrictEqual(await steps(p), ['now', 'wait', 'wait'], day);
    await cta(p).click();
    if (!s) assert.strictEqual(await p.evaluate(() => OTA && OTA.lib && OTA.lib.i), 0, day + ' เปิดบทสนทนาบทต่อไปในมือถือ');
    else { assert.deepStrictEqual(await where(p), ['learn', 's', s, m], day); assert.match(await p.getByTestId('plan-banner').innerText(), name, day + ' แถบบอกงานวันนี้') }
    if (day === '2026-12-22') assert.strictEqual(await p.evaluate(() => qt), 'mean', 'คำศัพท์คะนะถามความหมาย เพราะคำอ่านคือตัวคำเอง');
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('กำหนดการ ชุดเรียนสามขั้น: ครบงานหลักแล้วชวนทบทวนคำค้างต่อ · คำค้างหมดในหมวดหนึ่งไปหมวดถัดไปเอง · พักแล้วปุ่มหน้าแรกพากลับขั้นเดิม · เปิดแอปใหม่ความคืบหน้ายังอยู่ · ครบสามขั้นปุ่มบอกงานพรุ่งนี้', async (b, base) => {
  const p = await open(b, base, '2026-12-21', { due: { v: 13, k: 2, w: 1 } });
  await cta(p).click(); await know(p, 4); assert.match(await p.getByTestId('plan-banner').innerText(), /4\/10/);
  await p.reload(); await p.getByTestId('pet-canvas').waitFor(); assert.match(await p.getByTestId('plan-step-1').innerText(), /4\/10/, 'เปิดใหม่ยังนับต่อ');
  await cta(p).click(); await know(p, 6); await p.getByTestId('plan-done').waitFor(); await snap(p, 'ครบงานหลัก');
  assert.match(await p.getByTestId('plan-done').innerText(), /ครบ 10 คำ[\s\S]*ทบทวนคำค้าง 6 ข้อ/);
  await p.getByTestId('plan-stop').click(); assert.strictEqual(await p.evaluate(() => tab), 'home'); assert.deepStrictEqual(await steps(p), ['ok', 'now', 'wait']);
  await cta(p).click(); assert.deepStrictEqual(await where(p), ['learn', 's', 'v', 'card']); const seen = [];
  for (let i = 0; i < 6; i++) { seen.push(await p.evaluate(() => ds)); await know(p, 1) }
  assert.deepStrictEqual(seen, ['v', 'v', 'v', 'k', 'k', 'w'], 'หมวดที่ค้างมากสุดก่อน หมดแล้วไปหมวดถัดไป');
  await p.getByTestId('plan-done').waitFor(); await p.getByTestId('plan-next').click(); assert.strictEqual(await p.locator('.cov').count(), 1, 'ขั้น 3 เปิดบทสนทนา');
  await p.evaluate(() => { document.querySelectorAll('.cov').forEach(e => e.remove()); ptrack('dlg'); goTab('home') });
  assert.deepStrictEqual(await steps(p), ['ok', 'ok', 'ok']); assert.match(await cta(p).innerText(), /พรุ่งนี้[\s\S]*ควิซคำศัพท์/); await snap(p, 'ครบสามขั้น');
  await p.clock.setFixedTime(at('2026-12-22')); await p.evaluate(() => render()); assert.deepStrictEqual(await steps(p), ['now', 'ok', 'wait'], 'วันใหม่เริ่มขั้นแรก คำค้างเมื่อวานทบทวนครบแล้วขั้น 2 จึงติ๊กไว้');
  assert.deepStrictEqual(p.errors, []); await p.context().close();
});

test('กำหนดการ: ไม่มีคำค้าง ขั้นทบทวนติ๊กให้เอง · คัดคันจิต่อจากตัวที่คัดค้างไว้ ไม่เริ่ม 一 ใหม่ทุกครั้ง · ตั้งเป้ามากขึ้นงานต่อวันมากขึ้น', async (b, base) => {
  const p = await open(b, base, '2026-12-23', { due: { k: 0, v: 1 } }); await p.evaluate(() => { localStorage.setItem(DS.v.key, JSON.stringify({ [DS.v.d[0].k]: { b: 5, d: Date.now() + 9e8 } })); render() });
  const draw = async () => { const c = await p.getByTestId('write-canvas').first().boundingBox(); await p.mouse.move(c.x + 20, c.y + 30); await p.mouse.down(); await p.mouse.move(c.x + 60, c.y + 34, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(60); await p.getByTestId('write-next').click() }, ch = () => p.evaluate(() => wi);
  await cta(p).click(); assert.strictEqual(await ch(), 0); for (let i = 0; i < 2; i++) await draw(); await p.getByTestId('nav-home').click(); await cta(p).click(); assert.strictEqual(await ch(), 2, 'คัดต่อจากตัวที่ 3');
  for (let i = 0; i < 3; i++) await draw(); await p.getByTestId('plan-done').waitFor(); assert.match(await p.getByTestId('plan-done').innerText(), /คัดคันจิครบ 5 ตัว[\s\S]*บทสนทนา/); await p.getByTestId('plan-stop').click(); assert.deepStrictEqual(await steps(p), ['ok', 'ok', 'now']);
  assert.match(await p.getByTestId('plan-step-1').innerText(), /5/); const q = await open(b, base, '2026-12-23', { meta: { goal: 20 } }); assert.match(await q.getByTestId('plan-step-1').innerText(), /10 ตัว/, 'เป้า 20 คัด 10 ตัว');
  assert.deepStrictEqual([...p.errors, ...q.errors], []); await p.context().close(); await q.context().close();
});

test('กำหนดการ ผู้เริ่มเรียนคานะ: ยังจำคานะไม่แม่นและยังไม่เคยเรียนคำ → งานเป็นคานะ · เคยเรียนคำแล้วใช้กำหนดการปกติ', async (b, base) => {
  const p = await open(b, base, '2026-12-21', { due: {}, kana: false }); assert.match(await cta(p).innerText(), /คานะ/); await cta(p).click(); assert.deepStrictEqual(await where(p), ['learn', 's', 'a', 'card']);
  await p.evaluate(() => { localStorage.setItem(DS.v.key, JSON.stringify({ [DS.v.d[0].k]: { b: 1, d: 1 } })); goTab('home') }); assert.match(await cta(p).innerText(), /การ์ดคำศัพท์/);
  assert.deepStrictEqual(p.errors, []); await p.context().close();
});

test('กำหนดการ ปุ่มหน้าแรก: ฉากและการ์ดสูงเท่าตอนปุ่มมีบรรทัดเดียว ทั้งก่อนเรียนและครบสามขั้น · ข้อความไม่ล้นปุ่ม ปุ่มอยู่เหนือแถบล่าง (iPad ตั้ง/นอน iPhone เตี้ย)', async (b, base) => {
  await Promise.all([[820, 1180], [744, 1133], [1194, 834], [1024, 768], [390, 664], [375, 667]].map(async ([width, height]) => {
    const p = await open(b, base, '2026-12-22', { viewport: { width, height }, due: { v: 60 } }), nm = `${width}×${height} `, H = () => p.evaluate(() => Math.round(document.querySelector('.hscn .scn').getBoundingClientRect().height));
    for (const done of [false, true]) {
      if (done) await p.evaluate(() => { M.plan.d[planToday()] = [10, 15, 1, 7]; render() }); await p.waitForTimeout(250); await snap(p, `ปุ่ม-${width}${done ? '-ครบ' : ''}`);
      const r = await p.evaluate(() => { const c = document.querySelector('.hcta'), q = c.getBoundingClientRect(); return { out: [...c.querySelectorAll('.pln-t,.pln-st b,.pln-st i,.pln-st>span>span,.pln-tm')].filter(e => { const x = e.getBoundingClientRect(); return x.left < q.left || x.right > q.right || x.top < q.top || x.bottom > q.bottom }).map(e => e.textContent), low: q.bottom, h: Math.round(q.height), nav: document.getElementById('nav').getBoundingClientRect().top } });
      assert.deepStrictEqual(r.out, [], nm + 'ข้อความล้นปุ่ม'); assert(r.low <= r.nav, nm + JSON.stringify(r)); if (width < 600) continue; if (height > width) assert.strictEqual(r.h, 68, nm + 'ปุ่มสูงเท่าเดิม ฉากไม่เตี้ยลง');
      const a = await H(); await p.evaluate(() => { document.querySelector('.hcta').innerHTML = 'เรียนต่อ →<small>ทบทวนทุกหมวด</small>'; hFit() }); await p.waitForTimeout(250); const z = await H(); assert(Math.abs(a - z) <= 4, nm + `ฉากสูง ${a} เดิม ${z}`); await p.evaluate(() => render());
    }
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

const hit = (a, c) => Math.min(a[2], c[2]) - Math.max(a[0], c[0]) > 0 && Math.min(a[3], c[3]) - Math.max(a[1], c[1]) > 0;
const PLAN = (from, ok, box = []) => ({ from, d: Object.fromEntries(ok.map(d => [d, [10, 0, 0, 1]])), box, w: {} });
test('กำหนดการ แผนที่เดือน: ทุกวันของเดือนมีป้ายเรียงบนทาง 4 สัปดาห์ กล่องของขวัญสัปดาห์ละ 1 · เปิดมาเห็นวันนี้ เลื่อนขึ้นลงได้ มีปุ่มกลับวันนี้ · การ์ดไม่ทับกัน ไม่ทับตาราง · ทั้งหน้าไม่ต้องเลื่อน (iPad · iPhone เป็นหน้าย่อย)', async (b, base) => {
  const plan = PLAN('2026-12-07', ['07', '08', '09', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22'].map(d => '2026-12-' + d));
  await Promise.all([[1194, 834], [1024, 768], [1133, 744], [1366, 1024], [820, 1180], [744, 1133], [390, 844]].map(async ([width, height]) => {
    const p = await open(b, base, '2026-12-23', { viewport: { width, height }, meta: { plan } }), nm = `${width}×${height} `; await learn(p); await snap(p, `แผนที่-${width}`);
    const g = await p.evaluate(() => { const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round) }, t = document.querySelector('[data-testid=learn-trail]'), L = [...t.querySelectorAll('[data-testid^=plan-day-],[data-testid^=plan-box-]')], side = document.querySelector('.lpside');
      return { t: r(t), nav: r(document.getElementById('nav'))[1], page: document.documentElement.scrollHeight - innerHeight, sx: t.scrollWidth - t.clientWidth, max: t.scrollHeight - t.clientHeight, days: L.filter(e => /day/.test(e.dataset.testid)).map(e => +e.dataset.testid.slice(9)), st: Object.fromEntries(L.map(e => [e.dataset.testid.slice(5), e.dataset.s])), box: [...L, ...t.querySelectorAll('.lpwk')].map(e => [e.dataset.testid || e.textContent, ...r(e)]), side: side && side.offsetHeight && innerWidth > innerHeight ? [...side.querySelectorAll('.lpplan,.path .pc')].map(r) : [], today: r(t.querySelector('[data-s=now]')), cat: !!t.querySelector('.lpcat'), draw: t.querySelector('canvas.lpbg').width } });
    assert.deepStrictEqual(g.days, Array.from({ length: 31 }, (_, i) => i + 1), nm + 'ครบ 31 วัน'); assert(g.cat && g.draw > 50 && g.sx <= 0, nm + 'มีน้องและภาพพื้น ไม่ล้นข้าง');
    assert.deepStrictEqual(['day-1', 'day-7', 'day-10', 'day-22', 'day-23', 'day-24', 'day-31'].map(k => g.st[k]), ['old', 'ok', 'miss', 'ok', 'now', 'next', 'next'], nm + 'สถานะป้าย');
    assert.deepStrictEqual([0, 1, 2, 3].map(w => g.st['box-' + w]), ['ready', 'wait', 'ready', 'wait'], nm + 'กล่อง: สัปดาห์ 1 นับเฉพาะวันที่ 7 (วันเริ่มใช้) · สัปดาห์ 2 ขาดวันที่ 10');
    assert(g.today[1] >= g.t[1] && g.today[3] <= g.t[3], nm + 'เปิดมาเห็นวันนี้ ' + JSON.stringify([g.today, g.t])); assert(g.max > 400, nm + 'เลื่อนขึ้นลงได้ ' + g.max);
    g.box.forEach((a, i) => { for (const c of g.box.slice(i + 1)) assert(!hit(a.slice(1), c.slice(1)), nm + `ทับกัน ${a} | ${c}`); for (const s of g.side) assert(a[1] >= s[2], nm + `ป้ายอยู่ใต้ตาราง ${a} | ${s}`) });
    assert(g.page <= 1 && g.nav - g.t[3] >= 0 && g.nav - g.t[3] <= 24, nm + 'เต็มถึงแถบล่าง ' + JSON.stringify([g.page, g.nav, g.t]));
    for (const s of g.side) assert(s[3] <= g.nav, nm + 'ตารางและระดับไม่ล้นแถบล่าง ' + s);
    assert(!(await p.getByTestId('plan-today').isVisible()), nm + 'เห็นวันนี้อยู่แล้วไม่มีปุ่มกลับ'); const tr = p.getByTestId('learn-trail'), q = await tr.boundingBox(), left = () => tr.evaluate(t => t.scrollHeight - t.clientHeight - t.scrollTop); await tr.evaluate(t => { let y = t.scrollTop; t.back = 0; t.addEventListener('scroll', () => { if (t.scrollTop < y - 1) t.back++; y = t.scrollTop }) });
    await p.mouse.move(q.x + q.width / 2 + (width > height ? 150 : 0), q.y + q.height / 2); for (let i = 0; i < 60 && await left() > 1; i++) { if (i % 20 === 0) await p.mouse.wheel(0, 3000); await p.waitForTimeout(100) } await p.waitForTimeout(200); // หมุนล้อจนสุด แล้วแผนที่ต้องอยู่ตรงนั้น
    const d1 = await p.locator('[data-testid=plan-day-1]').evaluate(e => { const r = e.getBoundingClientRect(), t = e.closest('[data-testid=learn-trail]'), q = t.getBoundingClientRect(); return { ok: r.top >= q.top && r.bottom <= q.bottom, scrollTop: t.scrollTop, max: t.scrollHeight - t.clientHeight, back: t.back, sig: lpSig(), key: lpKey, day: [r.top, r.bottom], box: [q.top, q.bottom] } }); assert(d1.ok, nm + 'เลื่อนลงสุดเห็นวันที่ 1 ' + JSON.stringify(d1)); assert.strictEqual(d1.back, 0, nm + 'เลื่อนลงแล้วแผนที่ย้อนกลับเอง ' + JSON.stringify(d1)); await p.getByTestId('plan-today').click(); await p.waitForTimeout(500);
    assert(await p.locator('[data-s=now]').evaluate(e => { const r = e.getBoundingClientRect(), t = e.closest('[data-testid=learn-trail]').getBoundingClientRect(); return r.top >= t.top && r.bottom <= t.bottom }), nm + 'กดกลับวันนี้');
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('กำหนดการ แผนที่เดือน: เดือน 28 29 30 31 วัน ทุกวันมีป้าย กล่องท้ายเดือนอยู่ท้ายทาง การ์ดไม่ทับกัน', async (b, base) => {
  await Promise.all([['2027-02-10', 28], ['2028-02-10', 29], ['2027-04-10', 30], ['2027-05-30', 31]].map(async ([day, n]) => {
    const p = await open(b, base, day, { viewport: { width: 1024, height: 768 }, meta: { plan: PLAN(day.slice(0, 8) + '01', []) } }); await learn(p);
    const L = await p.evaluate(() => [...document.querySelectorAll('[data-testid^=plan-day-],[data-testid^=plan-box-]')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.testid, r.left, r.top, r.right, r.bottom] }));
    assert.strictEqual(L.length, n + 4, day); L.forEach((a, i) => { for (const c of L.slice(i + 1)) assert(!hit(a.slice(1), c.slice(1)), `${day} ${a} | ${c}`) });
    assert.strictEqual([...L].sort((a, c) => a[2] - c[2]).slice(0, 3).some(x => x[0] === 'plan-box-3'), true, day + ' กล่องท้ายเดือนอยู่แถวบนสุด'); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('กำหนดการ รางวัลสัปดาห์: ครบทุกวันของสัปดาห์เปิดกล่องได้ครั้งเดียว ได้โคบังและอาหาร · ยังไม่ครบเปิดไม่ได้และบอกว่าขาดกี่วัน · วันที่ขาดแตะป้ายทำย้อนหลังได้ · วันข้างหน้าทำล่วงหน้าไม่ได้', async (b, base) => {
  const wk = ['14', '15', '16', '17', '18', '19', '20', '21', '22', '23'].map(d => '2026-12-' + d), p = await open(b, base, '2026-12-23', { meta: { plan: PLAN('2026-12-14', [...wk.slice(0, 2), ...wk.slice(3)]) } }); await learn(p);
  const bal = () => p.evaluate(() => [kbL().filter(r => /^pw:/.test(r[0])).reduce((a, r) => a + r[1], 0), M.pet.food.onigiri || 0]), z0 = await bal(); await p.getByTestId('plan-box-2').click(); assert.match(await p.getByTestId('toast').last().innerText(), /อีก 1 วัน/); assert.deepStrictEqual(await bal(), z0);
  await p.getByTestId('plan-day-24').click(); assert.strictEqual(await p.evaluate(() => view), 'path', 'พรุ่งนี้ยังทำไม่ได้');
  await p.getByTestId('plan-day-16').click(); assert.deepStrictEqual(await where(p), ['learn', 's', 'k', 'write'], 'วันที่ 16 พุธ = คัดคันจิ'); assert.match(await p.getByTestId('plan-banner').innerText(), /16/);
  await p.evaluate(() => { for (let i = 0; i < 5; i++) ptrack('write'); planPop() }); assert.match(await p.getByTestId('plan-done').innerText(), /กล่อง/); await p.getByTestId('plan-next').click(); await p.getByTestId('learn-trail').waitFor(); await p.waitForTimeout(150);
  assert.strictEqual(await p.getByTestId('plan-day-16').getAttribute('data-s'), 'ok'); assert.strictEqual(await p.getByTestId('plan-box-2').getAttribute('data-s'), 'ready');
  await p.getByTestId('plan-box-2').click(); await p.getByTestId('plan-gift').waitFor(); await snap(p, 'กล่องสัปดาห์'); assert.deepStrictEqual(await bal(), [z0[0] + 20, 1]); await p.getByTestId('plan-gift').locator('button').last().click();
  assert.strictEqual(await p.getByTestId('plan-box-2').getAttribute('data-s'), 'got'); await p.getByTestId('plan-box-2').click(); await p.reload(); await learn(p); await p.getByTestId('plan-box-2').click(); assert.deepStrictEqual(await bal(), [z0[0] + 20, 1], 'รับซ้ำไม่ได้');
  assert.deepStrictEqual(p.errors, []); await p.context().close();
});

test('กำหนดการ ขึ้นเดือนใหม่: กล่องที่ครบแล้วแต่ลืมเปิดได้ให้เองครั้งเดียว · แผนที่เป็นเดือนใหม่', async (b, base) => {
  const p = await open(b, base, '2027-01-02', { meta: { plan: PLAN('2026-12-30', ['2026-12-30', '2026-12-31', '2027-01-01']) } }); const got = () => p.evaluate(() => kbL().filter(r => /^pw:/.test(r[0])).map(r => [r[0], r[1]])); assert.deepStrictEqual(await got(), [['pw:2026-12:3', 50]], 'กล่องท้ายเดือน 50 โคบัง'); await learn(p);
  assert.deepStrictEqual([await p.locator('[data-testid^=plan-day-]').count(), await p.getByTestId('plan-day-1').getAttribute('data-s'), await p.getByTestId('plan-day-2').getAttribute('data-s')], [31, 'ok', 'now']);
  await p.reload(); await p.getByTestId('pet-canvas').waitFor(); assert.strictEqual((await got()).length, 1); assert.deepStrictEqual((await kmeta(p)).plan.box, ['2026-12:3']); assert.strictEqual((await kmeta(p)).pet.food.sushi, 1); assert.deepStrictEqual(p.errors, []); await p.context().close();
});

test('กำหนดการ แผนที่เดือน: ใช้นิ้วเลื่อนแผนที่ขึ้นลงได้ ทั้งเริ่มบนพื้นและบนป้าย หน้าไม่เลื่อนตาม ไม่เปลี่ยนแท็บ ไม่เปิดงานเอง · แตะป้ายวันนี้แล้วเข้างาน (iPad นอน/ตั้ง iPhone)', async (b, base) => {
  for (const [width, height] of [[1194, 834], [820, 1180], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = [], nm = `${width}×${height} `; p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: at('2026-12-23') });
    await p.addInitScript(([s, plan]) => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, plan, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1') }, [SEED, PLAN('2026-12-07', [])]);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.evaluate(() => { planMapGo(); window.tmLog = []; addEventListener('touchmove', e => window.tmLog.push(e.defaultPrevented)) }); await p.getByTestId('learn-trail').waitFor(); await p.waitForTimeout(200);
    const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), S = () => p.evaluate(() => [Math.round(document.querySelector('.lptrail').scrollTop), scrollY, tab, view]);
    const drag = async (x, y, dy) => { await p.evaluate(() => { window.tmLog.length = 0 }); await T('touchStart', x, y); for (const d of [3, 12, 30, 60, 90, 120]) { await T('touchMove', x, y + dy * d / 120); await p.waitForTimeout(16) } await p.waitForTimeout(300); await T('touchEnd'); await p.waitForTimeout(400) };
    const [y0, , t0, v0] = await S(), c = await p.locator('[data-s=now]').boundingBox(); await drag(c.x + c.width / 2, c.y + 12, 120); const a = await S(); assert(a[0] < y0 - 60, nm + `ลากบนป้ายลง แผนที่เลื่อนไปวันข้างหน้า ${y0} → ${a[0]}`); assert.deepStrictEqual(a.slice(1), [0, t0, v0], nm); assert(!(await p.evaluate(() => window.tmLog.some(Boolean))), nm + 'ไม่ถูกตัวกันหน้าเด้งขวาง');
    const g = await p.getByTestId('learn-trail').boundingBox(), gx = g.x + g.width - 5; await drag(gx, g.y + g.height / 2 + 60, -120); const z = await S(); assert(z[0] > a[0] + 60, nm + `ลากบนพื้นขึ้น ${a[0]} → ${z[0]}`); assert.deepStrictEqual(z.slice(1), [0, t0, v0], nm);
    await p.locator('[data-s=now]').tap(); assert.strictEqual(await p.evaluate(() => view), 's', nm + 'แตะป้ายวันนี้เข้างาน'); assert.deepStrictEqual(errs, []); await ctx.close();
  }
});

test('กำหนดการ เปิดใช้ครั้งแรกกลางวัน: บทสนทนา ไวยากรณ์ และการคัดที่ทำไปแล้ววันนี้นับเข้ากำหนดการด้วย ตรงกับภารกิจ · ของเมื่อวานไม่นับ · ทำข้อแรกหลังเปิดใช้ไม่นับซ้ำ', async (b, base) => {
  const done = (date, o) => ({ d: { date, rev: 0, neu: 0, dlg: 0, done: {}, cl: {}, r: [], ...o } }), rec = p => p.evaluate(() => { planM(); return planRec(planToday()) }); // แผนสร้างหลังข้อมูลคานะของข้อทดสอบพร้อม
  const start = async (...a) => { const p = await open(...a); await p.evaluate(() => { delete M.plan; render() }); return p };
  let p = await start(b, base, '2026-12-26', { pet: done('2026-12-26', { dlg: 1, done: { dlg: 1 }, r: [0], gram: 1 }) }); assert.deepStrictEqual(await rec(p), [1, 0, 1, 5]); assert.deepStrictEqual(await steps(p), ['ok', 'now', 'ok'], 'เสาร์: บทสนทนาและไวยากรณ์ครบแล้ว'); assert.strictEqual((await kmeta(p)).plan.d['2026-12-26'][0], 1); await p.reload(); await p.getByTestId('pet-canvas').waitFor(); assert.deepStrictEqual(await rec(p), [1, 0, 1, 5], 'เปิดใหม่ไม่นับซ้ำ'); assert.deepStrictEqual(p.errors, []); await p.context().close();
  p = await start(b, base, '2026-12-23', { pet: done('2026-12-23', { write: 2 }) }); assert.deepStrictEqual(await rec(p), [2, 0, 0, 0], 'พุธ: คัดไปแล้ว 2 ตัว'); await p.context().close();
  p = await start(b, base, '2026-12-26', { pet: done('2026-12-25', { dlg: 1, done: { dlg: 1 }, r: [0] }) }); assert.deepStrictEqual(await rec(p), [0, 0, 0, 0], 'ของเมื่อวาน'); await p.evaluate(() => { delete M.plan; ptrack('dlg') }); assert.deepStrictEqual(await rec(p), [1, 0, 0, 1], 'ข้อแรกหลังเปิดใช้นับครั้งเดียว'); assert.deepStrictEqual(p.errors, []); await p.context().close();
});

// ---------- แผนที่เต็มจอแนวตั้งและภาพหมู่บ้านสี่ย่าน (เจ้าของเลือก 2026-12-26 "เอาผังแผ่นเลื่อนขึ้นจากล่าง กับภาพหมู่บ้านสี่ย่านที่ขอทันสมัยขึ้นมาอีกหน่อยให้เข้ากับสถานที่ฉากที่เราทำ ละก็ขอทำแสงสีตามฤดูกาลและเวลาจริงด้วย" · js/mapart.js) ----------
const DEV = [[744, 1133], [820, 1180], [834, 1194], [1024, 1366], [1133, 744], [1194, 834], [1366, 1024], [1024, 768]], AT = (d, h) => new Date(`${d}T${h}:00`).getTime();
const rect = (p, q) => p.locator(q).first().evaluate(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) });
// สีและความสว่างของแผนที่เฉพาะช่วงที่เห็นในกรอบเลื่อน
const seen = p => p.evaluate(() => { const c = document.querySelector('.lpbg'), t = c.closest('.lptrail'), k = c.height / c.getBoundingClientRect().height, y = Math.round(t.scrollTop * k), h = Math.min(c.height - y, Math.round(t.clientHeight * k)), D = c.getContext('2d').getImageData(0, y, c.width, h).data, n = new Set(); let r = 0, g = 0, b = 0;
  for (let i = 0; i < D.length; i += 4) { n.add(D[i] << 16 | D[i + 1] << 8 | D[i + 2]); r += D[i]; g += D[i + 1]; b += D[i + 2] } const q = D.length / 4; return { n: n.size, r: r / q, g: g / q, b: b / q, l: (r + g + b) / q / 3 } });
const mapSum = p => p.evaluate(() => { const c = document.querySelector('.lpbg'), D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < D.length; i++) h = Math.imul(h ^ D[i], 16777619) >>> 0; return h });

test('ภาพหลักเต็มพื้นที่: แผนที่เรียนกว้างเต็มจอ iPad ทั้งสองแนว จากขอบบนถึงแถบล่าง · ฉากหน้าแรกแนวนอนเต็มจอ แนวตั้งคงขนาดเดิม (กว้างสุด 720)', async (b, base) => {
  await Promise.all(DEV.map(async ([width, height]) => {
    const p = await open(b, base, '2026-12-23', { viewport: { width, height } }), nm = `${width}×${height} `; await p.waitForTimeout(300);
    const h = await rect(p, width > height ? '.scwide canvas' : '#petcv'); if (width > height) assert(h[0] <= 0 && h[2] >= width, nm + 'ฉากหน้าแรก ' + h); else assert.strictEqual(h[2] - h[0], Math.min(720, width - 40), nm + 'ฉากหน้าแรกแนวตั้ง');
    await learn(p); const t = await rect(p, '.lptrail'), c = await rect(p, '.lpbg'), nav = (await rect(p, '#nav'))[1]; await snap(p, 'เต็มจอ-' + width);
    assert.deepStrictEqual([t[0], t[2], c[0], c[2]], [0, width, 0, width], nm + 'แผนที่กว้างเต็มจอ'); assert(t[1] <= 0 && Math.abs(nav - t[3]) <= 1, nm + 'แผนที่สูงเต็มถึงแถบล่าง ' + [t, nav]); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('ภาพแผนที่ละเอียด: ช่วงที่เห็นในหนึ่งจอมีอย่างน้อย 40 สี ทุกจอ ทั้งกลางวันและกลางคืน', async (b, base) => {
  await Promise.all([[834, 1194], [1194, 834], [390, 844]].flatMap(([width, height]) => ['12:00', '21:00'].map(async h => {
    const p = await open(b, base, AT('2026-12-23', h), { viewport: { width, height } }); await learn(p); const s = await seen(p); assert(s.n >= 40, `${width}×${height} ${h} มี ${s.n} สี`); assert.deepStrictEqual(p.errors, []); await p.context().close();
  })));
});

test('แผนที่แผ่นเลื่อนขึ้น: iPad แนวตั้งแผ่นหุบบอกงานถัดไปและกดเริ่มได้ · แตะแล้วเห็นตารางและการ์ดระดับครบ 4 ไม่ล้นจอ · วันนี้ยังเห็นทั้งหุบและกาง · Esc หรือปัดลงหุบ · ของในแผ่นที่หุบโฟกัสไม่ได้', async (b, base) => {
  await Promise.all([[744, 1133], [834, 1194], [1024, 1366], [820, 860]].map(async ([width, height]) => {
    const p = await open(b, base, '2026-12-23', { viewport: { width, height }, meta: { plan: PLAN('2026-12-07', []) } }), nm = `${width}×${height} `; await learn(p);
    const tg = p.getByTestId('plan-sheet'), body = p.getByTestId('learn-plan'), sheet = () => rect(p, '.lpsheet'), nav = (await rect(p, '#nav'))[1], now = () => rect(p, '[data-s=now]');
    const shut = await sheet(); assert(Math.abs(shut[3] - nav) <= 1 && shut[0] === 0 && shut[2] === width && shut[3] - shut[1] <= 110, nm + 'แผ่นหุบเตี้ยชิดแถบล่าง ' + shut); assert.strictEqual(await tg.getAttribute('aria-expanded'), 'false'); assert(!(await body.isVisible()), nm + 'หุบ = ไม่เห็นตาราง');
    assert.match(await p.locator('.lpmini').innerText(), /พุธ[\s\S]*23[\s\S]*เสร็จ[\s\S]*คัดคันจิ · 0\/5/, nm + 'บอกวันที่ จำนวนที่เสร็จ และงานถัดไป'); let n = await now(); assert(n[1] >= 0 && n[3] <= shut[1], nm + 'หุบแล้วเห็นวันนี้ ' + n);
    assert.strictEqual(await p.evaluate(() => { const s = document.querySelector('.lpsheet'); return [...s.querySelectorAll('button,[tabindex]')].filter(e => { e.focus(); return document.activeElement === e }).length }), 2, nm + 'หุบแล้วโฟกัสได้แค่ปุ่มกางกับปุ่มเริ่ม');
    await tg.click(); await p.waitForTimeout(400); await snap(p, 'กาง-' + width); const o = await sheet(); assert.strictEqual(await tg.getAttribute('aria-expanded'), 'true'); assert(o[1] >= 60 && Math.abs(o[3] - nav) <= 1, nm + 'แผ่นกางไม่ล้นจอ ' + o);
    assert(await body.isVisible()); assert.strictEqual(await p.locator('.lpsheet .path .pc:visible').count(), 4, nm + 'การ์ดระดับครบ'); assert.match(await p.getByTestId('path-n5').innerText(), /\d+\/\d+ จำได้แม่น/); n = await now(); if (height > 1000) assert(n[1] >= 0 && n[3] <= o[1], nm + 'กางแล้วยังเห็นวันนี้ ' + [n, o]);
    for (const r of await p.locator('.lpsheet .path .pc').evaluateAll(L => L.map(e => e.getBoundingClientRect().bottom))) assert(r <= nav, nm + 'การ์ดระดับไม่ตกใต้แถบล่าง');
    await p.keyboard.press('Escape'); await p.waitForTimeout(400); assert.deepStrictEqual(await sheet(), shut, nm + 'Esc หุบ'); const bar = p.locator('.lpmini'), q = await bar.boundingBox(), drag = async dy => { await p.mouse.move(q.x + 60, q.y + 20); await p.mouse.down(); await p.mouse.move(q.x + 60, q.y + 20 + dy, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(400) };
    const g = await p.getByTestId('plan-sheet-go').boundingBox(); await p.mouse.move(g.x + 40, g.y + g.height - 6); await p.mouse.down(); await p.mouse.move(g.x + 40, g.y + g.height - 40, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(400); assert.deepStrictEqual([await sheet(), await p.evaluate(() => view)], [o, 'path'], nm + 'ลากเมาส์อยู่ในปุ่มเริ่ม = กาง ไม่เริ่มงาน'); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    await drag(-80); assert.deepStrictEqual(await sheet(), o, nm + 'ปัดขึ้น = กาง'); const y = (await bar.boundingBox()).y; await p.mouse.move(q.x + 60, y + 20); await p.mouse.down(); await p.mouse.move(q.x + 60, y + 100, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(400); assert.deepStrictEqual(await sheet(), shut, nm + 'ปัดลง = หุบ');
    await p.getByTestId('plan-sheet-go').click(); assert.deepStrictEqual(await where(p), ['learn', 's', 'k', 'write'], nm + 'ปุ่มเริ่มเข้างานหลัก'); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('แผนที่แผ่นเลื่อนขึ้น: เลื่อนไปต้นเดือนเห็นวันที่ 1 พ้นแผ่น · ปุ่มกลับไปวันนี้ขึ้นเมื่อวันนี้ถูกแผ่นบัง และกดแล้ววันนี้พ้นแผ่น', async (b, base) => {
  const p = await open(b, base, '2026-12-14', { viewport: { width: 834, height: 1194 } }); await learn(p); const top = (await rect(p, '.lpsheet'))[1], back = p.getByTestId('plan-today'), roll = y => p.evaluate(y => { document.querySelector('.lptrail').scrollTop = y }, y);
  await roll(99999); await p.waitForTimeout(150); const d = await rect(p, '[data-testid=plan-day-1]'); assert(d[3] <= top && d[1] >= 0, 'วันที่ 1 พ้นแผ่น ' + [d, top]); assert(await back.isVisible()); const k = await rect(p, '[data-testid=plan-today]'); assert(k[3] <= top, 'ปุ่มอยู่เหนือแผ่น');
  await back.click(); await p.waitForTimeout(600); let n = await rect(p, '[data-s=now]'); assert(n[1] >= 0 && n[3] <= top, 'กลับมาเห็นวันนี้ ' + n); assert(!(await back.isVisible()));
  await p.evaluate(top => { const t = document.querySelector('.lptrail'), e = t.querySelector('[data-s=now]').getBoundingClientRect(); t.scrollTop -= top - e.top - 10 }, top); await p.waitForTimeout(150); assert(await back.isVisible(), 'วันนี้อยู่หลังแผ่น = มีปุ่มกลับ'); assert.deepStrictEqual(p.errors, []);
});

test('แผนที่แสงตามเวลาจริง: เช้า กลางวัน เย็น กลางคืนต่างกันและตรงช่วงเดียวกับฉากน้อง · กลางคืนมืดลงและเปิดไฟ · โหมดมืดของแอปไม่เปลี่ยนแสง · เปิดค้างไว้แสงเปลี่ยนเอง ป้ายและที่เลื่อนอยู่ไม่ขยับ', async (b, base) => {
  const S = {}; await Promise.all(['05:40', '12:00', '18:10', '21:00'].map(async h => { const p = await open(b, base, AT('2027-04-14', h), { viewport: { width: 834, height: 1194 } }); await learn(p); await snap(p, 'แสง-' + h.replace(':', '')); S[h] = { ...(await seen(p)), sum: await mapSum(p), tod: await p.evaluate(() => PixelCat.tod()) }; assert.deepStrictEqual(p.errors, []); await p.context().close() }));
  assert.deepStrictEqual(Object.keys(S).sort().map(k => S[k].tod), ['dawn', 'day', 'dusk', 'night']); assert.strictEqual(new Set(Object.values(S).map(s => s.sum)).size, 4, 'ภาพต่างกันทุกช่วง');
  assert(S['21:00'].l < S['12:00'].l * .62, 'กลางคืนมืดกว่ากลางวัน ' + JSON.stringify(S)); assert(S['21:00'].b > S['21:00'].r, 'กลางคืนออกน้ำเงิน'); assert(S['18:10'].r / S['18:10'].b > S['12:00'].r / S['12:00'].b, 'เย็นอุ่นกว่ากลางวัน'); assert(S['18:10'].l < S['12:00'].l && S['05:40'].l < S['12:00'].l);
  const p = await open(b, base, AT('2027-04-14', '16:40'), { viewport: { width: 834, height: 1194 } }); await learn(p); const day = await mapSum(p); await p.evaluate(() => { document.querySelector('.lptrail').scrollTop += 90; document.querySelector('.lpday').dataset.keep = '1' }); const y = await p.evaluate(() => document.querySelector('.lptrail').scrollTop);
  await p.clock.runFor(3 * 36e5); await p.waitForTimeout(100); assert.notStrictEqual(await mapSum(p), day, 'ผ่านไป 3 ชั่วโมงแสงเปลี่ยนเอง'); assert.deepStrictEqual(await p.evaluate(() => [document.querySelector('.lptrail').scrollTop, document.querySelectorAll('.lpday[data-keep]').length]), [y, 1]);
  const lamp = await p.evaluate(() => PlanArt.last.lamps.map(([x, y, w, h]) => { const c = document.querySelector('.lpbg'), D = c.getContext('2d').getImageData(Math.floor(x + w / 2), Math.floor(y + h / 2), 1, 1).data; return D[0] })); assert(lamp.length >= 20 && lamp.filter(v => v > 170).length >= lamp.length * .7, `หน้าต่างและโคมสว่างตอนกลางคืน ${lamp.filter(v => v > 170).length}/${lamp.length}`);
  const night = await mapSum(p); await p.evaluate(() => { writeStr('kn_theme', 'dark'); thApply(); render() }); await p.waitForTimeout(150); assert.strictEqual(await mapSum(p), night, 'โหมดมืดใช้แสงเดียวกัน'); assert.strictEqual(await p.locator('.lpbg').evaluate(e => getComputedStyle(e).filter), 'none'); assert.deepStrictEqual(p.errors, []);
});

test('แผนที่สีตามฤดูกาล: สี่ฤดูต่างกัน หน้าหนาวขาวที่สุด ใบไม้ร่วงออกแดงเหลืองที่สุด · นาข้าวเปลี่ยนตามเดือน (มิ.ย. น้ำขัง · ก.ย. ทอง)', async (b, base) => {
  const S = {}; await Promise.all(['2027-01-13', '2027-04-14', '2027-07-14', '2027-10-13', '2027-06-02', '2027-09-02'].map(async d => { const p = await open(b, base, d, { viewport: { width: 834, height: 1194 } }); await learn(p); await snap(p, 'ฤดู-' + d.slice(5, 7)); S[d.slice(5, 7)] = { ...(await seen(p)), sum: await mapSum(p) }; if (/-0[69]-/.test(d)) { await p.evaluate(() => { document.querySelector('.lptrail').scrollTop = 99999 }); S['นา' + d.slice(5, 7)] = await seen(p) } assert.deepStrictEqual(p.errors, []); await p.context().close() }));
  assert.strictEqual(new Set(['01', '04', '07', '10'].map(k => S[k].sum)).size, 4); for (const k of ['04', '07', '10']) { assert(S['01'].l > S[k].l + 12, 'หนาวขาวกว่า ' + k); if (k !== '10') assert(S['10'].r - S['10'].b > S[k].r - S[k].b + 8, 'ใบไม้ร่วงอุ่นกว่า ' + k + JSON.stringify(S)) }
  assert(S['นา06'].b > S['นา09'].b + 6 && S['นา09'].r > S['นา06'].r, 'มิ.ย. น้ำขังสะท้อนฟ้า ก.ย. รวงทอง ' + JSON.stringify([S['นา06'], S['นา09']]));
});

test('แผนที่มีสถานที่ของแอปครบ: ทุกสถานที่ในแผนที่เมือง (บ้าน สวน คาเฟ่ สถานี ร้านสะดวกซื้อ โรงเรียน ศาลเจ้า ออนเซ็น ตลาด) มีอาคารบนแผนที่เดือนครบทุกจอทุกความยาวเดือน · อาคารไม่ถูกป้ายวันหรือป้ายสัปดาห์ทับ', async (b, base) => {
  await Promise.all([[834, 1194, '2026-12-23'], [744, 1133, '2027-02-10'], [1194, 834, '2027-04-14'], [1024, 768, '2027-02-10'], [390, 844, '2026-12-23'], [375, 667, '2027-02-10'], [1366, 1024, '2027-05-12']].map(async ([width, height, day]) => {
    const p = await open(b, base, day, { viewport: { width, height }, meta: { plan: PLAN(day.slice(0, 8) + '01', []) } }), nm = `${width}×${height} ${day} `; await learn(p);
    const g = await p.evaluate(() => { const m = document.querySelector('.lpmap').getBoundingClientRect(), c = document.querySelector('.lpbg'), k = m.width / c.width, q = m.height / c.height; return { want: PLACES.filter(a => a.map).map(a => a.id), got: PlanArt.last.spots.map(s => ({ id: s.id, r: [s.x * k, s.y * q, (s.x + s.w) * k, (s.y + s.h) * q] })), cards: [...document.querySelectorAll('.lpday,.lpwk')].map(e => { const r = e.getBoundingClientRect(); return [r.left - m.left, r.top - m.top, r.right - m.left, r.bottom - m.top] }) } });
    assert.deepStrictEqual(g.want.filter(id => !g.got.some(s => s.id === id)), [], nm + 'สถานที่ที่ยังไม่มีบนแผนที่'); for (const s of g.got) for (const c of g.cards) assert(!hit(s.r, c), nm + `${s.id} ถูกป้ายทับ ${s.r.map(Math.round)} | ${c.map(Math.round)}`); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('แผนที่เปิดซ้ำไว: ภาพพื้นวาดครั้งเดียว กลับมาหน้าเรียนใช้ภาพเดิม · ทำงานหลักครบแล้วป้ายหินเปลี่ยนโดยไม่วาดทั้งเดือนใหม่', async (b, base) => {
  const p = await open(b, base, '2026-12-21', { viewport: { width: 834, height: 1194 } }); await learn(p); const n = () => p.evaluate(() => PlanArt.last.made), a = await n(), s0 = await mapSum(p);
  await p.evaluate(() => { goTab('home'); goTab('learn') }); await p.waitForTimeout(150); assert.strictEqual(await n(), a, 'ไม่วาดภาพพื้นซ้ำ'); assert.strictEqual(await mapSum(p), s0, 'ภาพเท่าเดิม');
  await p.evaluate(() => { for (let i = 0; i < 10; i++) planHit('card', false); goTab('home'); goTab('learn') }); await p.waitForTimeout(150); assert.strictEqual(await p.locator('[data-testid=plan-day-21]').getAttribute('data-s'), 'now'); assert.strictEqual(await n(), a); assert.deepStrictEqual(p.errors, []);
});

test('แผนที่แผ่นเลื่อนขึ้น: กางแบบมีอนิเมชัน วันนี้เลื่อนมาอยู่เหนือแผ่นทั้งใบ · หุบแล้วยังเห็น · ปุ่มกลับไปวันนี้ไม่ค้าง (iPad แนวตั้ง 3 ขนาด)', async (b, base) => {
  await Promise.all([[744, 1133], [834, 1194], [1024, 1366]].map(async ([width, height]) => {
    const p = await open(b, base, '2026-12-23', { viewport: { width, height }, reduce: false }), nm = `${width}×${height} `; await learn(p);
    for (const step of ['กาง', 'หุบ']) { await p.getByTestId('plan-sheet').click(); await p.waitForTimeout(1200); const n = await rect(p, '[data-s=now]'), s = await rect(p, '.lpsheet'); assert(n[1] >= 0 && n[3] <= s[1], nm + step + ' วันนี้ถูกบัง ' + [n, s]); assert(!(await p.getByTestId('plan-today').isVisible()), nm + step) }
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('แผนที่แผ่นเลื่อนขึ้น: ใช้นิ้วจริง ปัดแผ่นขึ้น = กาง ปัดลง = หุบ ไม่กดปุ่มเริ่มเอง หน้าไม่เลื่อนตาม · แตะปุ่มถัดไปยังทำงาน · ปัดข้างบนแผ่นเปลี่ยนแท็บ', async (b, base) => {
  const ctx = await b.newContext({ viewport: { width: 834, height: 1194 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: at('2026-12-23') });
  await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1') }, SEED); await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.evaluate(() => planMapGo()); await p.waitForTimeout(200);
  const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), drag = async (x, y, dx, dy) => { await T('touchStart', x, y); for (const k of [.02, .1, .3, .6, 1]) { await T('touchMove', x + dx * k, y + dy * k); await p.waitForTimeout(16) } await p.waitForTimeout(300); await T('touchEnd'); await p.waitForTimeout(500) };
  const go = await p.getByTestId('plan-sheet-go').boundingBox(), up = () => p.evaluate(() => [lpUp, view, scrollY]), top = async () => (await rect(p, '.lpsheet'))[1]; await drag(go.x + 50, go.y + 40, 0, -34); assert.deepStrictEqual(await up(), [true, 'path', 0], 'ปัดขึ้นบนปุ่มเริ่ม = กาง ไม่เริ่มงาน');
  await drag(200, await top() + 30, 0, 200); assert.deepStrictEqual(await up(), [false, 'path', 0], 'ปัดลง = หุบ'); await p.getByTestId('plan-sheet').tap(); assert.deepStrictEqual(await up(), [true, 'path', 0], 'แตะหลังปัดยังกางได้'); await p.waitForTimeout(400); await p.getByTestId('plan-sheet').tap(); await p.waitForTimeout(400);
  await drag(500, 1090, -260, 4); assert.strictEqual(await p.evaluate(() => tab), 'stats', 'ปัดข้างเปลี่ยนแท็บ'); assert.deepStrictEqual(errs, []); await ctx.close();
});

// วันที่อยู่ใกล้กลางส่วนที่เห็นของแผนที่ และตำแหน่งของป้ายนั้นในกรอบ
const midDay = p => p.evaluate(() => { const t = document.querySelector('.lptrail').getBoundingClientRect(), s = document.querySelector('.lpsheet'), y = (t.top + (s ? s.getBoundingClientRect().top : t.bottom)) / 2, L = [...document.querySelectorAll('.lpday')].map(e => { const r = e.getBoundingClientRect(); return [Math.abs((r.top + r.bottom) / 2 - y), e.dataset.testid] }).sort((a, b) => a[0] - b[0]); return { near: L.slice(0, 6).map(x => x[1]), top: document.querySelector('.lptrail').scrollTop } });
const roll = (p, y) => p.evaluate(y => { document.querySelector('.lptrail').scrollTop = y }, y);
test('แผนที่ไม่เด้งกลับเอง: เลื่อนไปดูวันอื่นแล้วจอเปลี่ยนขนาดหรือหมุนจอ ยังเห็นช่วงวันเดิม · ยังไม่ได้เลื่อน = วันนี้อยู่ที่เดิมเท่ากับวาดใหม่ · กดกลับวันนี้แล้วเปลี่ยนขนาดยังอยู่วันนี้', async (b, base) => {
  await Promise.all([[1366, 1024, 1366, 970], [834, 1194, 834, 1080], [1194, 834, 834, 1194], [834, 1194, 1194, 834], [390, 844, 390, 740]].map(async ([w, h, w2, h2]) => {
    const p = await open(b, base, '2026-12-23', { viewport: { width: w, height: h } }), nm = `${w}×${h} → ${w2}×${h2} `, size = async (width, height) => { await p.setViewportSize({ width, height }); await p.waitForTimeout(500) }; await learn(p);
    await roll(p, 1900); await p.waitForTimeout(100); const a = await midDay(p); await size(w2, h2); const z = await midDay(p); assert(z.near.includes(a.near[0]), nm + 'เลื่อนแล้วเด้ง ' + JSON.stringify([a, z])); assert(await p.getByTestId('plan-today').isVisible(), nm + 'ยังมีปุ่มกลับไปวันนี้');
    const back = async () => { await p.evaluate(() => { const v = view; goTab('home'); tab = 'learn'; view = v; render() }); await p.waitForTimeout(150) }; await back(); assert(!(await p.getByTestId('plan-today').isVisible()), nm + 'ออกไปแล้วกลับมาเริ่มที่วันนี้'); await roll(p, 1900); await p.waitForTimeout(100);
    await p.getByTestId('plan-today').click(); await p.waitForTimeout(150); await size(w, h); assert(!(await p.getByTestId('plan-today').isVisible()), nm + 'อยู่ที่วันนี้แล้วเปลี่ยนขนาดยังเห็นวันนี้'); const k = (await midDay(p)).top; await back(); assert(Math.abs((await midDay(p)).top - k) <= 1, nm + 'เท่ากับวาดใหม่'); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('แผนที่ไม่เด้งกลับเอง: ฟอนต์โหลดช้ามาถึงหลังเลื่อนแล้ว ยังเห็นช่วงวันเดิม และป้ายไม่ทับอาคาร (iPad สองแนว iPhone)', async (b, base) => {
  await Promise.all([[820, 1180], [744, 1133], [1194, 834], [390, 844]].map(async ([width, height]) => {
    const p = await newPage(b, { viewport: { width, height }, reduce: true, clock: at('2026-12-23') }), nm = `${width}×${height} `; let free; const hold = new Promise(r => { free = r }); await p.route('**/fonts/**', async r => { await hold; await r.continue() });
    await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1') }, SEED); await p.goto(base, { waitUntil: 'commit' }); await p.getByTestId('pet-canvas').waitFor(); await learn(p);
    await roll(p, 1900); await p.waitForTimeout(100); const a = await midDay(p); free(); await p.evaluate(() => document.fonts.ready.then(() => 1)); await p.waitForTimeout(500); await p.evaluate(() => scrRun()); await p.waitForTimeout(200); const z = await midDay(p);
    assert(z.near.includes(a.near[0]), nm + 'ฟอนต์มาแล้วเด้ง ' + JSON.stringify([a, z]));
    const over = await p.evaluate(() => { const m = document.querySelector('.lpmap').getBoundingClientRect(), c = document.querySelector('.lpbg'), k = m.width / c.width, q = m.height / c.height; return PlanArt.last.spots.flatMap(s => [...document.querySelectorAll('.lpday,.lpwk')].filter(e => { const r = e.getBoundingClientRect(); return Math.min(r.right - m.left, (s.x + s.w) * k) - Math.max(r.left - m.left, s.x * k) > 0 && Math.min(r.bottom - m.top, (s.y + s.h) * q) - Math.max(r.top - m.top, s.y * q) > 0 }).map(e => s.id + ' ' + e.innerText)) }); assert.deepStrictEqual(over, [], nm + 'ป้ายทับอาคารหลังฟอนต์มา'); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

// เจ้าของ 2026-12-27 "ขอเพิ่มปุ่มซ่อน 2 อันนี้ในภาพหน่อย ทำเป็นอนิเมชั่นหุบกางนะ" แล้วขอเพิ่ม: เอาป้ายหัว "เรียน กำลังเรียนระดับ N5…" ออก ·
// "ตารางเรียนวันนี้ขอม้วนหุบแบบหุบขึ้นกระดาษเควส" · "ระดับเรียนด้านล่างขอกางออกด้านขวา แล้วหุบมาเหมือนซ้อนๆกันเอา"
const LV4 = ['path-kana', 'path-n5', 'path-n4', 'path-n3'];
test('หุบกางแผงหน้าเรียนแนวนอน: ตารางม้วนเก็บเหลือหัวกับม้วนกระดาษ การ์ดระดับหุบเป็นกองซ้อนทางซ้าย หุบแยกกัน แผนที่ตรงที่ว่างแตะได้ · แตะกองการ์ด = กาง ไม่ใช่เข้าบทเรียน · กางกลับครบเท่าเดิม · จำไว้หลังเปิดแอปใหม่ · แนวตั้งไม่มีปุ่มนี้', async (b, base) => {
  await Promise.all([[1194, 834], [1024, 768], [1133, 744], [1366, 1024]].map(async ([width, height]) => {
    const p = await open(b, base, '2026-12-27', { viewport: { width, height } }), nm = `${width}×${height} `, P = p.getByTestId('fold-plan'), L = p.getByTestId('fold-levels'), row = p.getByTestId('plan-main'), roll = p.locator('.lproll'); await learn(p);
    const R = e => e.boundingBox(), box = async () => ({ plan: await R(p.getByTestId('learn-plan')), roll: await R(roll), lv: await R(L), nav: await R(p.locator('#nav')), row: await R(row), cards: await Promise.all(LV4.map(k => R(p.getByTestId(k)))) }), a = await box(), end = r => r.x + r.width;
    assert(a.roll.y + a.roll.height <= a.lv.y + 1 && a.cards.every(c => c.y + c.height <= a.nav.y), nm + 'แผงไม่ทับกัน ไม่ล้น ' + JSON.stringify(a)); for (const g of [P, L]) { const r = await R(g); assert(r.width >= 44 && r.height >= 44, nm + 'ปุ่มแตะง่าย ' + JSON.stringify(r)); assert.strictEqual(await g.getAttribute('aria-expanded'), 'true') }
    a.cards.slice(1).forEach((c, i) => assert(c.x >= end(a.cards[i]) && Math.abs(c.y - a.cards[0].y) < 1, nm + 'กางแล้วเรียงไปทางขวา'));
    const hd = await p.getByTestId('learn-plan').locator('h2').evaluate(e => { const r = document.createRange(); return [...e.childNodes].map(n => { r.selectNodeContents(n); return [n.textContent, Math.round(r.getBoundingClientRect().height), n.scrollWidth > n.clientWidth] }) }); assert(hd.every(h => h[1] <= 30 && !h[2]), nm + 'หัวตารางบรรทัดเดียว วันที่ไม่ถูกตัด ' + JSON.stringify(hd));
    const at = (x, y) => p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e.closest('[data-testid=learn-trail]') ? 'map' : e.closest('[data-testid^=path-]')?.dataset.testid || e.className }, [x, y]), mid = r => at(r.x + r.width / 2, r.y + r.height / 2); assert.notStrictEqual(await mid(a.row), 'map'); assert.strictEqual(await mid(a.cards[3]), 'path-n3');
    await P.click(); assert(!(await row.isVisible()) && await roll.isVisible(), nm + 'หุบเฉพาะตาราง เหลือม้วน'); assert.strictEqual(await at(a.row.x + 60, a.row.y + a.row.height * 2), 'map', nm + 'แตะแผนที่ใต้ตารางได้'); assert.strictEqual(await P.getAttribute('aria-expanded'), 'false'); assert.match(await p.getByTestId('learn-plan').innerText(), /ตารางเรียนวันนี้[\s\S]*เสร็จ \d+\/\d+/); assert.deepStrictEqual((await box()).cards, a.cards, nm + 'การ์ดระดับไม่ขยับ');
    const s0 = await box(); assert(s0.plan.height <= 80 && s0.roll.height >= a.roll.height * 1.5 && s0.roll.y >= s0.plan.y + 40 && s0.roll.width > s0.plan.width, nm + 'ม้วนหนาขึ้นและอยู่ใต้หัวตาราง ' + JSON.stringify(s0));
    await L.click(); const s = await box(), f = s.cards[0]; assert.deepStrictEqual([f.x, f.y], [a.cards[0].x, a.cards[0].y], nm + 'ใบหน้าอยู่ที่เดิม'); s.cards.slice(1).forEach((c, i) => assert(end(c) - end(s.cards[i]) >= 6 && end(c) - end(s.cards[i]) <= 16 && c.x >= f.x - 1, nm + 'โผล่ขอบขวาทีละใบเหมือนซ้อนกัน ' + JSON.stringify(s.cards))); assert(end(s.cards[3]) - f.x < (end(a.cards[3]) - f.x) * .5, nm + 'กองแคบกว่าครึ่ง');
    assert.strictEqual(await mid(f), 'path-kana', nm + 'ใบหน้าอยู่บนสุด'); assert.strictEqual(await mid(a.cards[3]), 'map', nm + 'ที่ว่างข้างกองแตะแผนที่ได้'); await snap(p, `หุบ-${width}`);
    await p.getByTestId('nav-home').click(); await learn(p); assert(!(await row.isVisible()), nm + 'สลับแท็บแล้วยังหุบ'); assert.deepStrictEqual((await box()).cards, s.cards, nm + 'สลับแท็บแล้วยังเป็นกอง');
    if (width === 1194) { await p.reload(); await p.getByTestId('nav-learn').click(); assert(!(await row.isVisible())); assert.deepStrictEqual((await box()).cards, s.cards, 'เปิดแอปใหม่ยังหุบ') }
    await p.getByTestId('path-kana').click(); assert.deepStrictEqual((await box()).cards, a.cards, nm + 'แตะกองการ์ด = กาง'); await roll.click(); assert.deepStrictEqual(await box(), a, nm + 'แตะม้วน = คลี่ กางแล้วเท่าเดิม'); await snap(p, `กาง-${width}`);
    if (width === 1194) { await p.getByTestId('path-n5').click(); await p.getByTestId('section-k').waitFor(); await learn(p); await p.setViewportSize({ width: 834, height: 1194 }); await p.getByTestId('plan-sheet').waitFor(); assert.strictEqual(await P.count() + await L.count() + await roll.count(), 0, 'แนวตั้งใช้แผ่นเลื่อน') } assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('หุบกางแผงหน้าเรียนแนวนอน: ม้วนกระดาษไล่ขึ้นทับรายการ รายการอยู่กับที่ ม้วนหนาขึ้นตามกระดาษที่ม้วน · การ์ดระดับเลื่อนไปกอง/กางไปทางขวาต่อเนื่อง · จบใน 0.45 วิ · แตะซ้ำกลางทางย้อนจากจุดเดิม · แผนที่ไม่ขยับ', async (b, base) => {
  const p = await open(b, base, '2026-12-27', { reduce: false }); await learn(p); await p.clock.pauseAt(await p.evaluate(() => Date.now() + 1500));
  const r = await p.evaluate(async LV4 => { const q = s => document.querySelector(s), t = q('[data-testid=learn-trail]'), y0 = t.scrollTop, B = e => e.getBoundingClientRect(), side = q('.lpside'), all = () => side.getAnimations({ subtree: true }).filter(a => a.id === 'lpfold'), len = () => Math.max(...all().map(a => a.effect.getComputedTiming().endTime)), seek = ms => all().forEach(a => { a.pause(); a.currentTime = Math.min(ms, a.effect.getComputedTiming().endTime - .01) });
    const at = { plan: () => ({ h: B(q('.lprows')).height, bot: B(q('.lprows')).bottom, row: B(q('[data-testid=plan-main]')).top, d: B(q('.lproll')).height, ry: B(q('.lproll')).top }), levels: () => ({ x: LV4.map(k => B(q(`[data-testid=${k}]`)).left) }) }, out = {}, T = [0, .2, .4, .6, .8, 1];
    for (const k of ['plan', 'levels']) { const g = q(`[data-testid=fold-${k}]`), open = at[k](); g.click(); const ms = len(), shut = T.map(f => { seek(ms * f); return at[k]() }); seek(ms * .5); const mid = at[k](); g.click(); seek(0); const from = at[k](); seek(len()); const end = at[k](); out[k] = { open, ms, shut, mid, from, end } }
    return { ...out, moved: t.scrollTop - y0 } }, LV4);
  const near = (a, c, e, n) => assert(Math.abs(a - c) <= e, `${n} ${a} ${c}`), P = r.plan, L = r.levels; assert(P.ms >= 200 && P.ms <= 450 && L.ms >= 200 && L.ms <= 450, JSON.stringify([P.ms, L.ms]));
  near(P.shut[0].h, P.open.h, 2, 'เริ่มจากเต็มแผ่น'); assert(P.shut[5].h < 6, 'ม้วนจนหมด ' + JSON.stringify(P.shut)); P.shut.forEach((v, i) => { near(v.row, P.open.row, .6, 'รายการอยู่กับที่'); near(v.bot - v.ry, P.shut[0].bot - P.shut[0].ry, 1, 'ม้วนติดขอบล่างของกระดาษตลอดทาง'); if (i) assert(v.h < P.shut[i - 1].h && v.d > P.shut[i - 1].d, 'สั้นลงและม้วนหนาขึ้นทุกช่วง ' + JSON.stringify(P.shut)) });
  for (const k of ['h', 'd', 'ry']) { near(P.from[k], P.mid[k], 2, 'ม้วน: ย้อนจากจุดเดิม ' + k); near(P.end[k], P.open[k], 2, 'ม้วน: คลี่กลับเท่าเดิม ' + k) }
  L.shut[0].x.forEach((x, i) => { near(x, L.open.x[i], 1, 'การ์ดเริ่มจากที่เดิม'); near(L.from.x[i], L.mid.x[i], 2, 'การ์ด: ย้อนจากจุดเดิม'); near(L.end.x[i], L.open.x[i], 1, 'การ์ด: กางกลับ'); L.shut.slice(1).forEach((v, j) => i ? assert(v.x[i] < L.shut[j].x[i] || Math.abs(v.x[i] - L.shut[5].x[i]) < .1, 'เลื่อนเข้ากองทุกช่วง ' + JSON.stringify(L.shut)) : near(v.x[0], L.open.x[0], .6, 'ใบหน้าอยู่กับที่')) });
  assert.strictEqual(r.moved, 0); assert.deepStrictEqual(p.errors, []);
});

test('หน้าเรียน iPad ไม่มีป้ายหัว "เรียน กำลังเรียนระดับ" ทับแผนที่ทั้งสองแนว (เจ้าของ 2026-12-27 "เอาอันนี้ออกด้วย") · VoiceOver ยังอ่านหัวหน้าได้ · แนวนอนหัวตารางอยู่ต่ำพ้นแถบเบลอใต้แถบเวลาเมื่อจอสูงพอ · iPhone ยังมีหัวหน้าเรียน', async (b, base) => {
  await Promise.all([[834, 1194], [744, 1133], [1194, 834], [1180, 820], [1024, 768], [1133, 744], [390, 844]].map(async ([width, height]) => {
    const p = await open(b, base, '2026-12-27', { viewport: { width, height } }), nm = `${width}×${height} `; await p.getByTestId('nav-learn').click(); const h = await p.locator('#app h1').evaluate(e => { const c = e.closest('.lphd') || e, r = c.getBoundingClientRect(); return { width: r.width, height: r.height, clip: c !== e && getComputedStyle(c).overflow === 'hidden' } }), phone = width < 700; assert.strictEqual(await p.locator('#app h1').count(), 1, nm); assert(phone ? h.width > 30 : h.clip && h.width <= 1 && h.height <= 1, nm + JSON.stringify(h)); assert.match(await p.locator('#app').innerText(), /กำลังเรียนระดับ N5/);
    if (!phone) assert.strictEqual(await p.evaluate(() => { const e = document.elementFromPoint(60, 26); return !!e.closest('[data-testid=learn-trail]') }), true, nm + 'มุมซ้ายบนเป็นแผนที่'); if (width > height && !phone) { const t = (await p.getByTestId('learn-plan').boundingBox()).y; assert(t >= (height >= 820 ? 80 : 54), nm + 'หัวตารางสูงไป ' + t) } assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('หุบกางแผงหน้าเรียนแนวนอน: ใช้นิ้วจริง ปัดขวาบนกอง = กาง ปัดซ้ายบนการ์ดที่กาง = หุบ ลากม้วนขึ้น = ม้วนเก็บ ลากลง = คลี่ ไม่พาไปแท็บอื่น · ปัดทิศที่ไม่มีผลก็ไม่เปลี่ยนแท็บ · แตะปุ่ม ม้วน และกองได้ · เลื่อนแผนที่ตรงที่ว่างได้ · ปัดตรงอื่นของตารางยังเปลี่ยนแท็บ', async (b, base) => {
  const ctx = await b.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: at('2026-12-23') });
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, SEED); await p.goto(base); await learn(p);
  const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), mid = async e => { const r = await e.boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }, P = p.getByTestId('fold-plan'), L = p.getByTestId('fold-levels'), roll = p.locator('.lproll'), kana = p.getByTestId('path-kana'), trail = p.getByTestId('learn-trail');
  const drag = async ([x, y], dx, dy) => { await T('touchStart', x, y); for (const k of [.02, .1, .3, .6, 1]) { await T('touchMove', x + dx * k, y + dy * k); await p.waitForTimeout(16) } await p.waitForTimeout(300); await T('touchEnd'); await p.waitForTimeout(600) }, tap = async e => { await p.touchscreen.tap(...await mid(e)); await p.waitForTimeout(600) };
  const is = async (pl, lv, n) => { assert(await trail.count(), n + ' ต้องอยู่หน้าเรียน'); assert.deepStrictEqual([await P.getAttribute('aria-expanded'), await L.getAttribute('aria-expanded')], [String(pl), String(lv)], n) };
  assert.deepStrictEqual(await p.locator('.lproll,.lplv .lplh,.lplv .pc').evaluateAll(els => els.map(e => getComputedStyle(e).touchAction)), Array(6).fill('none'), 'ชิ้นที่ลากได้ต้องไม่ให้เบราว์เซอร์แย่งท่าไปเลื่อนหน้า (Safari ยกเลิกนิ้วกลางคัน)');
  await tap(L); await is(true, false, 'แตะปุ่มกอง'); await drag(await mid(kana), -120, 4); await is(true, false, 'ปัดซ้ายบนกองที่หุบอยู่แล้ว'); await drag(await mid(kana), 150, 6); await is(true, true, 'ปัดขวา = กาง'); await drag(await mid(p.getByTestId('path-n5')), 120, 0); await is(true, true, 'ปัดขวาตอนกางอยู่แล้ว'); await drag(await mid(p.getByTestId('path-n4')), -150, 5); await is(true, false, 'ปัดซ้าย = หุบ'); await tap(kana); await is(true, true, 'แตะกอง = กาง');
  await drag(await mid(roll), 5, -200); await is(false, true, 'ลากม้วนขึ้น = ม้วนเก็บ'); const y = await trail.evaluate(e => e.scrollTop); await drag([220, 420], 0, 150); assert(Math.abs(await trail.evaluate(e => e.scrollTop) - y) > 60, 'เลื่อนแผนที่ตรงที่ว่าง'); await drag(await mid(roll), 0, 160); await is(true, true, 'ลากลง = คลี่'); await tap(roll); await is(false, true, 'แตะม้วน'); await tap(P); await is(true, true, 'แตะปุ่มม้วน');
  const mouse = async ([x, y], dx, dy) => { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(600) }; await mouse(await mid(p.getByTestId('path-n4')), -150, 0); await is(true, false, 'เมาส์/แทร็กแพดลากซ้าย = หุบ ไม่เด้งกางกลับ'); await mouse(await mid(kana), 130, 0); await is(true, true, 'เมาส์ลากขวา = กาง');
  await drag(await mid(p.getByTestId('plan-main')), -200, 5); assert.strictEqual(await trail.count(), 0, 'ปัดบนรายการในตารางยังเปลี่ยนแท็บได้'); assert.deepStrictEqual(errs, []); await ctx.close();
});

// เจ้าของอนุมัติ E1 2026-12-27: การ์ดระดับและการ์ดหมวดเรียนเป็นปุ่มจริง · VoiceOver บอกว่าเป็นปุ่ม แป้นพิมพ์เลือกได้ หน้าตาเหมือนเดิม
test('การ์ดเรียนเป็นปุ่มจริง: การ์ดระดับ หมวดเรียน และบทไวยากรณ์ โปรแกรมอ่านจอเห็นเป็นปุ่ม กด Tab ถึง Enter และ Space เปิดได้ · ตอนหุบเป็นกอง โปรแกรมอ่านจอและ Tab เจอแค่ปุ่มกาง แตะกองยังกางได้', async (b, base) => {
  await Promise.all([[1194, 834], [834, 1194], [390, 844]].map(async ([width, height]) => {
    const p = await open(b, base, '2026-12-27', { viewport: { width, height } }), nm = `${width}×${height} `, B = n => p.getByRole('button', { name: n }), foc = () => p.evaluate(() => document.activeElement.dataset.testid || ''), wide = width === 1194;
    const tabs = async n => { const o = []; for (let i = 0; i < n; i++) { await p.keyboard.press('Tab'); o.push(await foc()) } return o }, all = async (n, where) => assert.deepStrictEqual(await p.locator('#app .pc').evaluateAll(L => L.map(e => e.tagName + e.type)), Array(n).fill('BUTTONbutton'), nm + where);
    await p.getByTestId('nav-learn').click(); await p.getByTestId('path-n5').waitFor({ state: 'attached' }); if (width === 834) await p.getByTestId('plan-sheet').click(); await all(4, 'การ์ดระดับ'); for (const n of [/ฮิระงะนะ|あ ア/, /N5.*จำได้แม่น/, /^(\d )?N4/, /^(\d )?N3/]) assert.strictEqual(await B(n).count(), 1, nm + 'โปรแกรมอ่านจอเห็นปุ่ม ' + n);
    if (wide) {
      const L = p.getByTestId('fold-levels'), kana = p.getByTestId('path-kana'); await L.focus(); assert.deepStrictEqual(await tabs(4), LV4, nm + 'Tab ถึงการ์ดเรียงตามลำดับ'); await L.click(); for (let i = 0; i < 2; i++) {
        assert.strictEqual(await B(/จำได้แม่น|N4|N3/).count(), 0, nm + 'หุบแล้วไม่อ่านการ์ดในกอง'); assert.strictEqual(await B('กางการ์ดระดับ').count(), 1); await L.focus(); assert(!(await tabs(4)).some(t => LV4.includes(t)), nm + 'หุบแล้ว Tab ข้ามกอง');
        await p.getByTestId('nav-home').click(); await learn(p) }
      await kana.click(); assert.strictEqual(await L.getAttribute('aria-expanded'), 'true', nm + 'แตะกอง = กาง'); assert.strictEqual(await B(/N5.*จำได้แม่น/).count(), 1, nm + 'กางแล้วอ่านการ์ดได้'); await L.focus(); assert.deepStrictEqual(await tabs(4), LV4);
    }
    await p.getByTestId('path-n5').focus(); await p.keyboard.press('Enter'); await p.getByTestId('section-k').waitFor(); await all(5, 'การ์ดหมวด'); await p.getByTestId('section-g').focus(); await p.keyboard.press('Space'); await p.locator('.pc .gp').first().waitFor();
    await all(await p.evaluate(() => G.length), 'บทไวยากรณ์'); await p.locator('.pc').first().focus(); await p.keyboard.press('Enter'); await p.locator('.pc').first().waitFor({ state: 'detached' }); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});
