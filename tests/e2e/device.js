// e2e: iPad และ PWA · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, fs, path, ROOT, SEED, test, fresh, newPage, snap } = require('./harness');

// หน้าแรกใหม่ (เจ้าของเลือกแบบ ค รอบสอง 2026-12-09 · หน้าเทียบ https://claude.ai/artifact/AD4MpYe9a45D7mQWUfKYQC)
test('หน้าแรก: พอดีจอ iPad แนวตั้ง/แนวนอนไม่ต้องเลื่อน · ไม่มีคำทักทาย · ยอด Energy/โคบังมุมขวาบน แตะ + บอกวิธีได้ · ภารกิจซ้าย แมวขวา · ไม่มีหลอด Energy · ให้อาหารไม่บอกจำนวน · ตั๋วไปเที่ยวในแผงแมวไม่ทับฉาก · คำแนะนำฉากขึ้นเมื่อแตะ ?', async (b, base) => {
  const seed = { ...SEED, kbl: [['test:seed', 210, 1, 'ทดสอบ']], tips: { konbini: 1, room: 1 }, place: { at: 'konbini', got: ['konbini'] },
    pet: { ...SEED.pet, energy: 8, bond: 64, hg: 100, ht: Date.now(), tip: { carry: 1 }, d: { date: '', rev: 0, neu: 0, dlg: 0, done: {}, cl: {}, r: [] } } };
  for (const [vp, name] of [[{ width: 820, height: 1180 }, 'port'], [{ width: 1180, height: 820 }, 'land']]) {
    const p = await newPage(b, { viewport: vp });
    await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1'); } }, seed);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
    await p.evaluate(() => { pens(); M.pet.d.rev = M.goal; M.pet.d.done.rev = 1; saveM(); goTab('home'); });
    const fit = await p.evaluate(() => { const nav = document.getElementById('nav').getBoundingClientRect().top; return Math.max(...[...document.querySelectorAll('#app > *')].map(e => e.getBoundingClientRect().bottom)) - nav; });
    assert(fit <= 0, `${name}: เนื้อหาเกินแถบล่าง ${Math.round(fit)} px`);
    await snap(p, 'home-' + name);
    assert(!(await p.locator('#app').innerText()).includes('สวัสดีค่ะ'), 'ไม่มีคำทักทาย');
    assert.strictEqual(await p.getByTestId('pet-energy').innerText(), '8');
    assert.strictEqual(await p.getByTestId('home-koban').innerText(), '210');
    const [wal, scn, nav] = [await p.locator('.walb').boundingBox(), await p.locator('.scn.px').boundingBox(), await p.locator('#nav').boundingBox()];
    assert(wal.y + wal.height <= scn.y && wal.x + wal.width > vp.width / 2, name + ': ยอดเงินอยู่มุมขวาบนเหนือฉาก');
    assert.strictEqual(await p.locator('.ebar').count(), 0, 'ไม่มีหลอด Energy');
    assert.strictEqual((await p.getByTestId('pet-feed').innerText()).replace(/\s+/g, ''), 'ให้อาหาร', 'ปุ่มให้อาหารไม่บอกจำนวนในตู้');
    const tix = p.locator('.scgo');
    assert.strictEqual(await p.locator('.scn .scgo').count(), 0, 'ปุ่มไปเที่ยวไม่ทับฉาก');
    assert.strictEqual(await p.locator('.hpet .scgo').count(), 1, 'ปุ่มไปเที่ยวอยู่ในแผงแมว');
    assert.match(await tix.innerText(), /ร้านสะดวกซื้อ[\s\S]*ไปเที่ยว/);
    const [mis, pet] = [await p.locator('.hmis').boundingBox(), await p.locator('.hpet').boundingBox()];
    if (name === 'port') assert(mis.x < pet.x && Math.abs(mis.y - pet.y) < 2, 'ภารกิจซ้าย แมวขวา แถวเดียวกัน');
    else assert(mis.x > pet.x, 'แนวนอน: ภารกิจคอลัมน์ขวา');
    assert.strictEqual(await p.locator('.sctip').count(), 0, 'คำแนะนำฉากไม่ค้างใต้ฉาก');
    await p.getByTestId('kbn-hint').click();
    assert.match(await p.locator('.scn .sctip').innerText(), /แตะชั้นวางหรือตู้แช่/, 'แตะ ? แล้วคำแนะนำขึ้นในฉาก');
    await p.locator('.walb.e .walp').click();
    assert.match(await p.locator('.walpop').innerText(), /Energy[\s\S]*ภารกิจ/);
    await p.mouse.click(5, vp.height / 2); assert.strictEqual(await p.locator('.walpop').count(), 0, 'แตะที่อื่นแล้วปิด');
    await p.locator('.walb.k .walp').click();
    assert.match(await p.locator('.walpop').innerText(), /โคบัง[\s\S]*ร้าน/);
    await p.locator('.walpop button').click();
    assert.strictEqual(await p.evaluate(() => tab), 'shop', 'ปุ่มในกล่องโคบังไปร้านค้า');
    assert.deepStrictEqual(p.errors, []);
  }
});

test('iPad แนวตั้งและแนวนอน: หน้าหลักไม่มีแถบเลื่อนแนวนอน', async (b, base) => {
  for (const vp of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
    const p = await fresh(b, base, { viewport: vp });
    for (const t of ['home', 'learn', 'stats']) {
      await p.evaluate(t => goTab(t), t);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert(over <= 0, `${t} ${vp.width}px เกิน ${over}px`);
    }
  }
});

test('iPad กันซูม: เลื่อนได้แค่ขึ้นลง · หยิกซูม/สองนิ้ว/แตะสองทีไม่ซูม · นิ้วเดียวยังเลื่อนได้ · ช่องเขียนรับนิ้วเอง · ฉากแมวแตะสองทีไม่ซูม', async (b, base) => {
  const meta = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/<meta name="viewport" content="([^"]+)"/);
  assert(meta && /maximum-scale=1\b/.test(meta[1]) && /user-scalable=no/.test(meta[1]), 'meta viewport ต้องมี maximum-scale=1 และ user-scalable=no: ' + (meta && meta[1]));
  const p = await fresh(b, base, { hasTouch: true });
  const css = await p.evaluate(() => { const h = getComputedStyle(document.documentElement), bd = getComputedStyle(document.body); return { ta: h.touchAction, ox: h.overflowX, ob: h.overscrollBehaviorX, box: bd.overflowX, bob: bd.overscrollBehaviorX }; });
  assert.deepStrictEqual(css, { ta: 'pan-y', ox: 'hidden', ob: 'none', box: 'clip', bob: 'none' }, 'html ต้อง touch-action:pan-y (Safari ไม่สนใจ user-scalable=no · กันแตะสองทีแล้วซูมและเลื่อนด้านข้าง) และไม่เด้ง/เลื่อนแนวนอน');
  const ev = await p.evaluate(() => {
    const r = {};
    for (const t of ['gesturestart', 'gesturechange', 'gestureend']) { const e = new Event(t, { cancelable: true, bubbles: true }); document.body.dispatchEvent(e); r[t] = e.defaultPrevented; }
    const move = n => { const e = new TouchEvent('touchmove', { touches: [...Array(n)].map((_, i) => new Touch({ identifier: i, target: document.body, clientX: 100 + i * 60, clientY: 300 })), cancelable: true, bubbles: true }); document.body.dispatchEvent(e); return e.defaultPrevented; };
    r.twoFingers = move(2); r.oneFinger = move(1);
    return r;
  });
  assert.deepStrictEqual(ev, { gesturestart: true, gesturechange: true, gestureend: true, twoFingers: true, oneFinger: false }, 'js/main.js ต้องกันท่าหยิกซูมของ Safari (gesture*) และนิ้วสองนิ้ว แต่นิ้วเดียวต้องเลื่อนหน้าได้');
  assert.strictEqual(await p.getByTestId('pet-canvas').evaluate(e => getComputedStyle(e).touchAction), 'manipulation', 'ฉากแมวต้อง touch-action:manipulation: แตะสองทีไม่ซูม แต่ลากนิ้วบนฉากแล้วหน้ายังเลื่อนได้');
  await p.evaluate(() => openDs('k'));
  await p.getByTestId('mode-write').click();
  const tas = await p.getByTestId('write-canvas').evaluateAll(cs => [...new Set(cs.map(c => getComputedStyle(c).touchAction))]);
  assert.deepStrictEqual(tas, ['none'], 'ช่องเขียนต้องรับนิ้ว/ปากกาเอง (touch-action:none) ไม่งั้นลากแล้วหน้าเลื่อนแทนการวาด');
  assert.deepStrictEqual(p.errors, []);
});

test('PWA: manifest ถูกต้องและ service worker ติดตั้งแล้วแอปเปิดออฟไลน์ได้', async (b, base) => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
  assert(m.name && m.start_url && m.display && m.icons.length >= 2);
  m.icons.forEach(i => assert(fs.existsSync(path.join(ROOT, i.src)), 'ไม่พบไอคอน ' + i.src));
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify(s)); }, SEED);
  await p.goto(base);
  await Promise.race([p.evaluate(() => navigator.serviceWorker.ready), new Promise((_, j) => setTimeout(() => j(new Error('service worker ติดตั้งไม่สำเร็จ (ดูว่า sw.js แคชไฟล์ที่ไม่มีอยู่หรือเปล่า)')), 8000))]);
  await p.reload(); // ให้ SW คุมหน้า
  await ctx.setOffline(true);
  await p.reload();
  assert((await p.locator('#app').innerText()).length > 10, 'ออฟไลน์แล้วหน้าว่าง');
  await p.goto(base + '?paid=n4');
  assert((await p.locator('#app').innerText()).length > 10, 'ออฟไลน์แล้วเปิดหน้าแอปที่มี ?… ต่อท้าย (เช่นกลับจากหน้าชำระเงิน ?paid=n4) ไม่ได้ · sw.js ต้องใช้ index.html ในแคชตัวเดียวกัน (ignoreSearch)');
  await ctx.setOffline(false);
});

test('PWA: คำขอไปคลาวด์ (ต่างโดเมน) ได้ของสดจากเน็ตเสมอ แม้มีของเก่าในแคช · ไฟล์ของแอป (โดเมนเดียวกัน) ตอบจากแคช', async (b, base) => {
  const ctx = await b.newContext();
  await ctx.route('https://sb.test/**', r => r.fulfill({ status: 200, body: 'สด', headers: { 'access-control-allow-origin': '*', 'content-type': 'text/plain; charset=utf-8' } }));
  const p = await ctx.newPage();
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify(s)); }, SEED);
  await p.goto(base);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload();
  assert(await p.evaluate(() => !!navigator.serviceWorker.controller), 'service worker ต้องคุมหน้าแล้ว');
  const got = await p.evaluate(async () => {
    const c = await caches.open((await caches.keys()).find(k => k.startsWith('kotoneko-')));
    await c.put('https://sb.test/rest/v1/progress', new Response('เก่า'));
    await c.put(location.origin + '/zz-cache-probe.txt', new Response('เก่า'));
    return [await fetch('https://sb.test/rest/v1/progress').then(r => r.text()), await fetch('/zz-cache-probe.txt').then(r => r.text())];
  });
  assert.deepStrictEqual(got, ['สด', 'เก่า'], 'คำขอไปคลาวด์ต้องไม่ตอบจากแคช · ไฟล์โดเมนเดียวกันที่อยู่ในแคชตอบจากแคช');
  await ctx.close();
});
