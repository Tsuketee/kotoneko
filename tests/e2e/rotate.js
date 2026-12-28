// e2e: หมุนจอแล้วผังตรงกับแนวใหม่ทุกหน้าที่วัดขนาดเอง (หน้าแรก เรียน ร้านค้า) · เจ้าของส่งวิดีโอและภาพ iPad 2026-12-23 · รันผ่าน node tests/e2e.js "หมุนจอ"
// iPad ส่งค่าใหม่มาไม่พร้อมกัน จำลอง 3 แบบ: stale = matches ของ MediaQueryList ที่สร้างไว้แล้วยังเป็นค่าเดิม · step = ความกว้างมาก่อนความสูง · quiet = ขนาดเปลี่ยนโดยไม่มี resize
const { assert, SEED, test, newPage, snap } = require('./harness');

const GOT = ['garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine', 'onsen', 'market'];
const META = { ...SEED, tips: Object.fromEntries(['room', ...GOT].map(k => [k, 1])), place: { at: 'konbini', got: GOT }, pet: { ...SEED.pet, energy: 60, tip: { carry: 1 }, d: { date: '2026-12-23', rev: 3, neu: 0, dlg: 0, write: 0, done: {}, cl: {}, r: [], sp: ['combo', 'gram'] } } };
const init = ({ meta, quiet }) => {
  if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(meta)); localStorage.setItem('kn_bgm_ask', '1') }
  const get = Object.getOwnPropertyDescriptor(MediaQueryList.prototype, 'matches').get, all = [], mm = window.matchMedia.bind(window); window.matchMedia = q => { const m = mm(q); all.push(m); return m };
  window.__stale = on => all.forEach(m => { if (on) { const v = get.call(m); Object.defineProperty(m, 'matches', { configurable: true, get: () => v }) } else delete m.matches });
  if (quiet) for (const [t, k] of [[window, 'resize'], [window, 'orientationchange'], [visualViewport, 'resize']]) t.addEventListener(k, e => e.stopImmediatePropagation(), true);
};
async function open(b, base, viewport, tab, quiet) {
  const p = await newPage(b, { viewport, reduce: true }); await p.clock.setFixedTime(new Date('2026-12-23T20:52:00')); await p.addInitScript(init, { meta: META, quiet });
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.evaluate(t => goTab(t), tab); await p.waitForTimeout(300); return p;
}
async function rotate(p, to, how) {
  if (how === 'stale') await p.evaluate(() => window.__stale(true));
  if (how === 'step') { await p.setViewportSize({ width: to.width, height: to.width > to.height ? to.width - 1 : to.width }); await p.waitForTimeout(150) }
  await p.setViewportSize(to); await p.waitForTimeout(300);
  if (how === 'stale') await p.evaluate(() => window.__stale(false)); await p.waitForTimeout(500);
}
// ตำแหน่งและขนาดของทุกชิ้นที่แอปจัดเอง · ต้องเท่ากับตอนวาดหน้าเดียวกันใหม่ที่ขนาดจอเดียวกัน
const layout = p => p.evaluate(() => { const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top + scrollY, q.width, q.height].map(Math.round) }, nav = document.getElementById('nav').getBoundingClientRect().top;
  const box = {}; for (const q of ['#petcv', '.scn', '.hpet', '.hcta', '.scwide canvas', 'canvas.scext', '.lpsheet', '.lpplan', '.lpbox', '.lptrail', '.lptrail .lpday', '.lpcat', '.path .pc', '.nsmain', '.nspc', '.nsrow', '.nsshelf', '.nsshelf canvas']) { const L = [...document.querySelectorAll('#app ' + q)]; if (L.length) box[q] = L.map(r) }
  return { nav, vw: innerWidth, hwd: !!document.querySelector('.hhome.hwd'), box } });
const again = async (p, tab) => { await p.evaluate(t => { goTab(t === 'home' ? 'learn' : 'home'); goTab(t) }, tab); await p.waitForTimeout(300); return layout(p) };
const overlap = L => L.flatMap((a, i) => L.slice(i + 1).filter(b => Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) > 0 && Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) > 0).map(b => [a, b]));
const CHECK = {
  home(g, tall, nm) { assert.deepStrictEqual([g.hwd, !!g.box['.scwide canvas'], !!g.box['canvas.scext']], tall ? [false, false, true] : [true, true, false], nm + 'ผังตรงแนวจอ ' + JSON.stringify(g)) },
  learn(g, tall, nm) { const [pl, t, sh] = [g.box['.lpplan'][0], g.box['.lptrail'][0], (g.box['.lpsheet'] || [])[0]], gap = g.nav - t[1] - t[3]; assert(t[0] === 0 && t[1] <= 0 && t[2] === g.vw && (tall ? sh && sh[0] === 0 && Math.abs(sh[1] + sh[3] - g.nav) <= 1 : !sh && t[1] <= pl[1] && pl[3] > 0), nm + 'แผนที่เต็มจอทั้งสองแนว แนวตั้งแผ่นตารางชิดแถบล่าง แนวนอนตารางลอย ' + JSON.stringify([pl, t, sh]));
    assert(gap >= 0 && gap <= 24, nm + 'แผนที่ยาวถึงแถบล่าง เหลือ ' + gap); assert.deepStrictEqual(overlap(g.box['.lptrail .lpday']), [], nm + 'ป้ายบนแผนที่ไม่ซ้อนกัน') },
  shop(g, tall, nm) { assert(g.box['.nsshelf canvas'], nm + 'มีชั้นวางทั้งสองแนว'); const [s, c] = [g.box['.nsshelf'][0], g.box['.nspc'][0]]; assert(tall ? s[1] >= c[1] + c[3] : s[0] + s[2] <= c[0], nm + 'แนวตั้งชั้นอยู่ใต้จอคอม แนวนอนชั้นอยู่ซ้าย ' + JSON.stringify([s, c])); const [, y, , h] = g.box['.nsmain'][0]; for (const r of g.box['.nsrow']) assert(r[1] + r[3] <= y + h + 1, nm + 'แถวไม่ล้นกรอบ') },
};
const LAND = { width: 1180, height: 820 }, PORT = { width: 820, height: 1180 }, MINI = { width: 1133, height: 744 }, MINIP = { width: 744, height: 1133 };
const HOW = { now: 'ค่าใหม่มาพร้อมกัน', stale: 'matchMedia มาช้า', step: 'ความกว้างมาก่อนความสูง' };

for (const [tab, n] of [['home', 'หน้าแรก'], ['learn', 'หน้าเรียน'], ['shop', 'ร้านค้า']]) for (const how of Object.keys(HOW))
  test(`หมุนจอ ${n}: ${HOW[how]} ทั้งแนวนอน→ตั้ง และตั้ง→นอน → ผังเท่ากับวาดหน้าใหม่ ไม่มีของค้างจากแนวเดิม`, async (b, base) => {
    await Promise.all([[LAND, PORT], [PORT, LAND], [MINI, MINIP], [MINIP, MINI]].map(async ([from, to]) => {
      const p = await open(b, base, from, tab), nm = `${from.width}→${to.width} `; await rotate(p, to, how); const g = await layout(p);
      if (to === PORT || to === LAND) await snap(p, `${tab}-${how}-${to.width}`);
      CHECK[tab](g, to.height > to.width, nm); assert.deepStrictEqual(g, await again(p, tab), nm + 'เท่ากับวาดใหม่'); assert.deepStrictEqual(p.errors, []); await p.context().close();
    }));
  });

// iPhone: แนวตั้งฉากเต็มความกว้างจอ (มีผืนต่อ) แนวนอนใช้แบบเดิม (ไม่มี)
for (const [k, L, P] of [['จอสูง', { width: 844, height: 369 }, { width: 390, height: 797 }], ['จอเตี้ย', { width: 667, height: 331 }, { width: 375, height: 553 }]])
  test(`หมุนจอ หน้าแรก iPhone ${k}: ทุกแบบที่ค่าใหม่มาไม่พร้อมกัน ทั้งแนวนอน→ตั้ง และตั้ง→นอน → ผังเท่ากับวาดหน้าใหม่`, async (b, base) => {
    for (const how of [...Object.keys(HOW), 'quiet']) await Promise.all([[L, P], [P, L]].map(async ([from, to]) => {
      const p = await open(b, base, from, 'home', how === 'quiet'), nm = `${how} ${from.width}→${to.width} `; await rotate(p, to, how === 'quiet' ? 'step' : how); const g = await layout(p), [s] = g.box['.scn'];
      assert.strictEqual(!!g.box['canvas.scext'], to === P, nm + 'ผืนต่อเฉพาะแนวตั้ง ' + JSON.stringify(g)); if (to === P) assert(s[0] === 0 && s[2] === P.width && s[1] === 0, nm + 'ฉากเต็มความกว้างจอ ' + s); assert.deepStrictEqual(g, await again(p, 'home'), nm + 'เท่ากับวาดใหม่'); assert.deepStrictEqual(p.errors, []); await p.context().close();
    }));
  });

test('หมุนจอ ไม่มี resize: ความสูงจอมาทีหลังโดยไม่มีเหตุการณ์ใดบอก หน้าแรก เรียน ร้านค้า ยังจัดใหม่เอง', async (b, base) => {
  for (const tab of ['home', 'learn', 'shop']) await Promise.all([[LAND, PORT], [PORT, LAND]].map(async ([from, to]) => {
    const p = await open(b, base, from, tab, true), nm = `${tab} ${from.width}→${to.width} `; await rotate(p, to, 'step'); const g = await layout(p);
    CHECK[tab](g, to === PORT, nm); assert.deepStrictEqual(g, await again(p, tab), nm + 'เท่ากับวาดใหม่'); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('หมุนจอ ร้านค้า: หน้าติดตามพัสดุและตะกร้า ชั้นวางวาดใหม่พอดีแนวใหม่', async (b, base) => {
  for (const view of ['track', 'cart']) for (const [from, to] of [[LAND, PORT], [PORT, LAND]]) {
    const p = await open(b, base, from, 'shop'), go = () => p.evaluate(v => { nsView = v; render() }, view), nm = `${view} ${from.width}→${to.width} `; await go(); await rotate(p, to, 'now');
    const g = await layout(p); await go(); assert.deepStrictEqual(g, await layout(p), nm + 'เท่ากับวาดใหม่'); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

test('หมุนจอ หน้าแรก: วัดครั้งเดียวหลังหมุนเป็นแนวตั้งได้ฉากสูงครบและผืนต่อยังวาดอยู่ ไม่ต้องรอเหตุการณ์ถัดไป', async (b, base) => {
  const p = await open(b, base, PORT, 'home');
  // กลับไปเป็นสภาพผังแนวนอนที่ขนาดจอแนวตั้ง เรียก hFit ครั้งเดียว แล้วอ่านผลทันทีก่อน ResizeObserver ทำงาน
  const [want, got, last] = await p.evaluate(() => { const box = () => ['.scn', '#petcv', '.hpet', '.hcta'].map(q => { const r = document.querySelector('#app ' + q).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round) }), want = box(), ext = PixelCat.ext; let last;
    const s = document.querySelector('#app .hhome .hscn'), bx = document.createElement('div'); bx.className = 'scwide'; bx.appendChild(document.createElement('canvas')); s.insertBefore(bx, s.firstChild); s.closest('.hhome').classList.add('hwd');
    PixelCat.ext = (...a) => { last = a[0] && a[0].className; ext(...a) }; hFit(); PixelCat.ext = ext; return [want, box(), last] });
  assert.deepStrictEqual(got, want); assert.strictEqual(last, 'scext', 'แมวยังวาดผืนต่ออยู่'); assert.deepStrictEqual(p.errors, []);
});

test('หน้าเรียนตารางวันนี้: หน้าต่างแนวตั้งเตี้ย (แบ่งจอ iPad) ป้ายบนแผนที่ไม่ซ้อนกัน', async (b, base) => {
  for (const [width, height] of [[744, 900], [768, 1024], [820, 860]]) { const p = await open(b, base, { width, height }, 'learn'), g = await layout(p); if (height === 900) await snap(p, 'short'); assert.deepStrictEqual(overlap(g.box['.lptrail .lpday']), [], width + '×' + height); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});

// B10 2026-12-24: กรอบต้นแบบที่ถูกซ่อนทำให้ฉากกว้าง 0 แล้วโค้ดวาดฉากวนไม่จบ
test('หมุนจอ หน้าแรกถูกซ่อน (กว้าง 0) แล้วจัดผังใหม่: ขนาดผืนรอบฉากไม่เป็นอนันต์ ไม่ค้าง · กลับมาเห็นแล้วผังเท่าเดิม (iPad แนวนอน/ตั้ง)', async (b, base) => {
  for (const viewport of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }]) {
    const p = await newPage(b, { viewport, reduce: true }); await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, SEED); await p.goto(base); await p.locator('#app .hhome').waitFor(); await p.waitForTimeout(300);
    const r = await p.evaluate(async () => { const box = () => [...document.querySelectorAll('#petcv,.scwide canvas,.scext,.hcta')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join() }), a = box(), E = PixelCat.ext, bad = []; PixelCat.ext = (...x) => { if (x.slice(1).some(v => v != null && !Number.isFinite(v))) return bad.push(x.slice(1).join()); return E(...x) };
      const app = document.getElementById('app'), wait = () => new Promise(r => setTimeout(r, 250)); app.style.display = 'none'; hFit(); await wait(); app.style.display = ''; await wait(); hFit(); await wait(); PixelCat.ext = E; return { a, b: box(), bad } });
    assert.deepStrictEqual(r.bad, [], viewport.width + ' ขนาดผืนไม่เป็นตัวเลข'); assert.deepStrictEqual(r.b, r.a, viewport.width + ' ผังหลังกลับมาเห็น'); assert(r.a.length >= 3); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

// เจ้าของ 2026-12-25: "องค์ประกอบอื่นๆที่มีในหน้าจอแนวตั้ง ก็เอามาประยุกต์ใช้กับแนวนอนด้วย จะได้เหมือนๆกัน" (corrections-log แถว "งานภาพที่ทำเฉพาะแนวตั้ง")
test('แนวตั้งกับแนวนอนมีของครบเท่ากัน: ทุกแท็บและทุกสถานที่บน iPad ปุ่ม หัวข้อ ส่วนของหน้า และภาพพิกเซล เห็นชุดเดียวกันทั้งสองแนว', async (b, base) => {
  const now = new Date('2026-05-12T12:00:00').getTime(), seed = { ...META, goal: 10, days: { '2026-05-10': 12, '2026-05-11': 11 }, kbl: [['test:seed', 900, 1, 'ทดสอบ']], ord: [{ id: 'A1', it: { salmon: 1 }, sh: 'exp', at: now - 6e5, eta: now + 36e5 }], pet: { ...META.pet, d: null, food: { milk: 2, dango: 1 } } };
  const VIEWS = { เรียน: "goTab('learn');if(document.querySelector('.lpv'))lpSheet(true)", หน้าระดับ: 'openLv()', การ์ด: "openDs('k')", ความคืบหน้า: "goTab('stats')", ผิดบ่อย: "goTab('mis')", ร้านค้า: "nsView='list';goTab('shop')", ตะกร้า: "nsView='cart';goTab('shop')", ติดตามพัสดุ: "nsView='track';goTab('shop')", โปรไฟล์: "goTab('me')", ...Object.fromEntries(['room', ...GOT].map(k => ['หน้าแรก ' + k, `M.place.at='${k}';goTab('home')`])) };
  const GRIP = { เรียน: ['plan-sheet', 'plan-sheet-go', 'ปุ่ม หุบตารางเรียนวันนี้'] }; // ที่จับแผ่นตารางของแนวตั้ง (เจ้าของเลือก 2026-12-26) ใช้กางของที่แนวนอนเห็นอยู่แล้ว
  const FOLD = { เรียน: ['fold-plan', 'fold-levels', 'ปุ่ม หุบการ์ดระดับ'] }; // ปุ่มหุบแผงลอยของแนวนอน (เจ้าของขอ 2026-12-27) แนวตั้งหุบด้วยแผ่นตารางใบเดียว
  const [tall, wide] = await Promise.all([PORT, LAND].map(async viewport => {
    const p = await newPage(b, { viewport, reduce: true }), out = {}; await p.clock.setFixedTime(now); await p.addInitScript(init, { meta: seed }); await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
    for (const [n, go] of Object.entries(VIEWS)) { await p.evaluate(go); await p.waitForTimeout(150);
      out[n] = await p.evaluate(() => { const S = new Set(), txt = e => (e.getAttribute('aria-label') || e.innerText).trim().replace(/\s+/g, ' '), add = (q, f) => { for (const e of document.querySelectorAll('#app ' + q)) { const r = e.getBoundingClientRect(); if (r.width && r.height && getComputedStyle(e).visibility !== 'hidden') S.add(f(e)) } };
        add('[data-testid]', e => e.dataset.testid); for (const q of ['h1', 'h2', 'h3', 'section[aria-label]']) add(q, e => 'หัวข้อ ' + txt(e)); for (const q of ['button', 'a']) add(q, e => 'ปุ่ม ' + txt(e)); add('canvas', e => 'ภาพ ' + (e.matches('.scext,.scwide *') ? 'ผืนต่อฉาก' : e.id || e.className)); return [...S].sort() }) }
    assert.deepStrictEqual(p.errors, []); await p.context().close(); return out }));
  for (const n of Object.keys(VIEWS)) { assert(tall[n].length >= 3, n + ' อ่านของในหน้าไม่ได้'); assert.deepStrictEqual({ แนวนอนขาด: tall[n].filter(x => !wide[n].includes(x) && !(GRIP[n] || []).includes(x)), แนวตั้งขาด: wide[n].filter(x => !tall[n].includes(x) && !(FOLD[n] || []).includes(x)) }, { แนวนอนขาด: [], แนวตั้งขาด: [] }, n) }
});
