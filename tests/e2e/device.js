// e2e: iPad และ PWA · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, fs, path, ROOT, SEED, test, fresh, newPage, snap } = require('./harness');

// เวลาของอนิเมชันเปิด/ปิดที่แอปตั้งไว้ ไม่ขึ้นกับความเร็วเครื่อง (B7 2027-01-01 · CI ช้าเคยทำให้ข้อที่จับเวลาจริงล้ม) · ใส่ด้วย addInitScript แล้วเรียกในหน้า:
// const t = window.__timed(() => กดปุ่ม, () => อนิเมชันยังเล่นอยู่) → t.ms = เวลาของตัวจับเวลาที่ทำให้จบจริง · await t.end() = true เมื่อจบภายใน 3 วินาที · t.anim(el) = จุดจบของอนิเมชันที่ยาวสุดใน el · t.cv = ผืนผ้าใบที่สร้างใหม่ระหว่างกด (งานวาดหนักที่ทำให้กดแล้วค้าง)
const TIMED = () => { window.__timed = (act, on) => {
  const t = { ms: null, cv: 0, anim: el => Math.max(...el.getAnimations({ subtree: true }).map(a => a.effect.getComputedTiming().endTime).filter(Number.isFinite)), end: async () => { for (let i = 0; i < 300 && on(); i++) await new Promise(ok => setTimeout(ok, 10)); return !on() } };
  const mk = document.createElement; document.createElement = function (n, ...a) { if (/^canvas$/i.test(n)) t.cv++; return mk.call(this, n, ...a) };
  const real = window.setTimeout; window.setTimeout = (fn, ms, ...a) => real(() => { const was = on(); fn(...a); if (was && !on()) t.ms = ms }, ms);
  try { act() } finally { window.setTimeout = real; delete document.createElement } return t } };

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
    const [wal, scn] = [await p.locator('.wal').boundingBox(), await p.locator(name === 'port' ? '.scn.px' : '.scwide').boundingBox()];
    if (name === 'port') assert(wal.y + wal.height <= scn.y && wal.x + wal.width > vp.width / 2, name + ': ยอดเงินอยู่มุมขวาบนเหนือฉาก');
    else assert(wal.y >= scn.y && wal.y + wal.height <= scn.y + 60 && wal.x + wal.width > vp.width - 40, name + ': ฉากเต็มจอ ยอดเงินลอยมุมขวาบนของภาพ (เจ้าของเลือกแบบ ค 2026-12-23)');
    assert.strictEqual(await p.locator('.ebar').count(), 0, 'ไม่มีหลอด Energy');
    assert.strictEqual((await p.getByTestId('pet-feed').innerText()).replace(/\s+/g, ''), 'ให้อาหาร', 'ปุ่มให้อาหารไม่บอกจำนวนในตู้');
    const tix = p.locator('.scgo');
    assert.strictEqual(await p.locator('.scn .scgo').count(), 0, 'ปุ่มไปเที่ยวไม่ทับฉาก');
    assert.strictEqual(await p.locator('.hpet .scgo').count(), 1, 'ปุ่มไปเที่ยวอยู่ในแผงแมว');
    assert.match(await tix.innerText(), /ร้านสะดวกซื้อ[\s\S]*ไปเที่ยว/);
    assert.strictEqual(await p.locator('#app .hmis').count(), 0, name + ': ภารกิจอยู่ในสมุดเควส ไม่อยู่บนหน้าแรก (เจ้าของเลือก 2026-12-14)');
    const [scb, pet] = [await p.locator('.hscn').boundingBox(), await p.locator('.hpet').boundingBox()];
    assert(pet.y >= scb.y + scb.height - 1, name + ': แผงแมวอยู่ใต้ฉาก (แนวนอนเจ้าของเลือก "ฉากบน แถบแมวล่าง" 2026-12-16)');
    const [qb, hq] = [await p.getByTestId('quest-open').boundingBox(), await p.getByTestId('kbn-hint').boundingBox()];
    assert(qb.x >= hq.x + hq.width || hq.x >= qb.x + qb.width || qb.y >= hq.y + hq.height || hq.y >= qb.y + qb.height, name + ': ปุ่ม ? ไม่ถูกไอคอนสมุดเควสบัง');
    assert.strictEqual(await p.locator('.sctip').count(), 0, 'คำแนะนำฉากไม่ค้างใต้ฉาก');
    await p.getByTestId('kbn-hint').click();
    assert.match(await p.locator('.scn .sctip').innerText(), /แตะชั้นวางหรือตู้แช่/, 'แตะ ? แล้วคำแนะนำขึ้นในฉาก');
    await p.locator('.walb.e .walp').click();
    assert.match(await p.locator('.walpop').innerText(), /Energy[\s\S]*ภารกิจ/);
    await p.mouse.click(5, vp.height / 2); assert.strictEqual(await p.locator('.walpop').count(), 0, name + ': แตะที่อื่นแล้วปิด');
    await p.locator('.walb.k .walp').click();
    assert.match(await p.locator('.walpop').innerText(), /โคบัง[\s\S]*ร้าน/);
    await p.locator('.walpop button').click();
    assert.strictEqual(await p.evaluate(() => tab), 'shop', 'ปุ่มในกล่องโคบังไปร้านค้า');
    assert.deepStrictEqual(p.errors, []);
  }
});

// โทรศัพท์ (แบบ ค 2026-12-13 · ภารกิจย้ายเข้าสมุดเควส 2026-12-14 https://claude.ai/artifact/XHBBLMC7AH9Jz8nFxYfyNN)
test('หน้าแรก: โทรศัพท์ 390×844 พอดีจอ ปุ่มเรียนเห็นทันทีเหนือแถบล่าง · ไม่มีแผงภารกิจ (อยู่ในสมุดเควส) · แผงแมวย่อ · iPad ปุ่มเรียนไม่ติดลอย', async (b, base) => {
  const seed = { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, energy: 8, bond: 64, hg: 100, ht: Date.now(), d: { date: '', rev: 0, neu: 0, dlg: 0, done: {}, cl: {}, r: [] } } };
  const p = await newPage(b, { viewport: { width: 390, height: 844 } });
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1'); } }, seed);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
  await p.evaluate(() => { pens(); goTab('home'); scrollTo(0, 0); });
  const box = q => p.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, b: r.bottom, r: r.right }; }, q);
  const nav = (await box('#nav')).y, cta = await box('.hcta');
  assert(cta.y >= 0 && cta.b <= nav + 0.5, `ปุ่มเรียนต้องเห็นทั้งปุ่มเหนือแถบล่างโดยไม่ต้องเลื่อน (ปุ่ม ${Math.round(cta.y)}–${Math.round(cta.b)} แถบล่าง ${Math.round(nav)})`);
  assert(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'หน้าแรกพอดีจอโทรศัพท์ ไม่ต้องเลื่อน');
  assert.strictEqual(await p.locator('#app .hmis').count(), 0, 'ภารกิจอยู่ในสมุดเควส');
  assert(await p.getByTestId('quest-open').isVisible(), 'มีไอคอนสมุดเควส');
  for (const q of ['.cthint', '.hpet .hchips', '.hpet .hrow']) assert(await p.evaluate(q => [...document.querySelectorAll(q)].every(e => !e.offsetParent), q), q + ' ซ่อนบนโทรศัพท์');
  const pet = await box('.hpet');
  assert(pet.h <= 130, `แผงแมวย่อเหลือไม่เกิน 130 px (ได้ ${Math.round(pet.h)})`);
  assert(await p.getByTestId('pet-feed').isVisible() && await p.locator('.hpet .scgo').isVisible(), 'ปุ่มให้อาหารและตั๋วยังกดได้');
  const [nm, pf] = [await box('.hph b'), await box('.hpet .ppf')];
  assert(Math.abs(nm.y + nm.h / 2 - (pf.y + pf.h / 2)) < 4, 'ปุ่มโปรไฟล์อยู่แถวเดียวกับชื่อ (เปิดบัตรสัตว์เลี้ยงจากหน้าแรกได้)');
  const [fd, tk] = [await box('[data-testid="pet-feed"]'), await box('.hpet .scgo')];
  assert(fd.h >= 44 && tk.h >= 44, 'ปุ่มให้อาหารและตั๋วสูงอย่างน้อย 44 px');
  assert(pet.b <= cta.y + 0.5, 'แผงแมวไม่ถูกปุ่มเรียนบัง');
  assert(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'ไม่มีแถบเลื่อนแนวนอนทั้งหน้า');
  await snap(p, 'home-phone');
  await p.getByTestId('quest-open').click(); await p.getByTestId('quest-dlg').waitFor();
  const db = await p.getByTestId('quest-dlg').boundingBox();
  assert(db.x >= 0 && db.x + db.width <= 390 && db.y >= 0 && db.y + db.height <= 844, 'สมุดเควสอยู่ในจอโทรศัพท์');
  await snap(p, 'home-phone-quest');
  await p.getByTestId('quest-close').click();
  await p.setViewportSize({ width: 820, height: 1180 }); await p.evaluate(() => goTab('home'));
  assert.strictEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.hcta')).position), 'static', 'iPad ปุ่มเรียนไม่ติดลอย');
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของ 2026-12-28 "ขอปรับหน้าจอของ iphone ด้วยฉากที่แสดงมันดูแคบไป พอจะปรับให้เห็นเท่า ipad แนวตั้งได้มั้ย": เดิมเห็น 90 แถว · iPad แนวตั้ง 834×1194 เห็น 165
// ขนาดหน้าเว็บจริง: เปิดจากไอคอน (ล่างมีแถบโฮม 34 px) และเปิดใน Safari (แถบที่อยู่กินความสูง) · [กว้าง, สูง, แถบโฮม, แถวอย่างน้อยตอนไม่มีป้ายไฟ]
const IPHONE = [[390, 797, 34, 166], [402, 812, 34, 166], [440, 894, 34, 166], [412, 915, 0, 166], [390, 664, 0, 160], [440, 773, 0, 160], [375, 647, 0, 160], [375, 629, 0, 155], [320, 568, 0, 125], [375, 553, 0, 120]];
const iphone = async (b, base, [width, height, home], h, meta = {}, ask) => { const at = new Date('2026-12-15T00:00:00'); at.setHours(Math.floor(h), Math.round(h % 1 * 60)); const p = await newPage(b, { viewport: { width, height }, clock: at.getTime() });
  if (home) await (await p.context().newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, right: 0, bottom: home, left: 0 } });
  await p.addInitScript(([s, m, ask]) => { if (localStorage.getItem('kn_meta')) return; localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1, shrine: 1, onsen: 1, station: 1 }, place: { at: 'garden', got: ['garden', 'station', 'konbini', 'market', 'shrine', 'onsen'] }, ...m, pet: { ...s.pet, energy: 1250, tip: { carry: 1 }, ...m.pet } })); if (!ask) localStorage.setItem('kn_bgm_ask', '1') }, [SEED, meta, ask]);
  await p.goto(base); await (meta.pet && meta.pet.sp ? p.locator('#app .hhome .scp') : p.getByTestId('pet-canvas')).waitFor(); await p.waitForTimeout(150); return p };
const phoneLook = p => p.evaluate(() => { const B = q => { const e = document.querySelector('#app ' + q); return e && e.getClientRects().length ? e.getBoundingClientRect().toJSON() : null }, S = B('.hscn .scn'), cv = B('#petcv'); return { S, cv, rows: S.height / (S.width / 160), slim: document.querySelector('.hhome').classList.contains('hsl'), led: B('.sal-led'), pet: B('.hpet'), feed: B('.hfd'), go: B('.scgo'), cta: B('.hcta'), name: B('.hph b'), clean: B('.hcl'), prof: B('.ppf'), hud: Object.fromEntries(['.walb.e', '.walb.k', '.qbk-btn', '.ota-ic', '.scq', '.hsl .hph'].map(q => [q, B(q)]).filter(([, r]) => r)), ask: B('.bgmask'), box: B('.nspop'), nav: document.getElementById('nav').getBoundingClientRect().top, under: [...document.querySelectorAll('#app .walb, #app .qbk-btn, #app .ota-ic, #app .scq, #app .hsl .ppf, #app .hfd, #app .scgo, #app .hcta, #app .sal-led')].filter(e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !t || !(e.contains(t) || t.contains(e) && t.closest('.hph')) }).map(e => e.className), scroll: document.documentElement.scrollHeight - innerHeight, side: document.documentElement.scrollWidth - innerWidth, x: !!document.querySelector('.scn canvas.scext') } });
const overlap = (a, c) => Math.min(a.right, c.right) - Math.max(a.left, c.left) > .5 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > .5;
for (const [k, L] of [['เปิดจากไอคอน', IPHONE.slice(0, 4)], ['ใน Safari และ iPhone SE', IPHONE.slice(4)]]) test(`หน้าแรก iPhone ${k}: ฉากเต็มความกว้างจอ เห็นราวเท่า iPad แนวตั้ง · ให้อาหาร ตั๋ว ปุ่มเรียน เห็นครบโดยไม่ต้องเลื่อน · ปุ่มบนฉากไม่ทับกัน · ป้ายไฟขึ้นแล้วหน้าตาไม่สลับแบบ`, async (b, base) => {
  for (const d of L) { const nm = d.slice(0, 2).join('×'), form = [], p = await iphone(b, base, d, 15);
    for (const h of [15, 22.5]) { if (h > 15) { await p.clock.setFixedTime(new Date('2026-12-15T22:30:00')); await p.evaluate(() => render()); await p.waitForTimeout(150) } const r = await phoneLook(p), J = nm + ' ' + JSON.stringify(r); await snap(p, `iPhone-${nm}-${h}`);
      assert(r.S.left === 0 && Math.abs(r.S.right - d[0]) < .5 && r.S.top === 0 && r.x && Math.abs(r.cv.width / r.cv.height - 16 / 9) < .02, 'ฉากเต็มความกว้างจอชิดขอบบน ' + J); assert.strictEqual(!!r.led, h === 22.5, nm + ' ป้ายไฟเฉพาะตอนลดราคา');
      const ledRows = r.led ? r.led.height / (r.S.width / 160) : 0; assert(r.rows >= d[3] - ledRows - 1, `เห็นฉากน้อยไป ${r.rows.toFixed(0)} แถว ` + J); if (r.led) assert(ledRows < 17 && r.led.top >= r.S.bottom - 1 && r.led.bottom <= r.pet.top && r.led.left === 0 && Math.abs(r.led.right - d[0]) < .5, 'ป้ายไฟเป็นแถบใต้ฉาก ' + J);
      assert(r.scroll <= 1 && r.side <= 0 && r.pet.top >= r.S.bottom && r.cta.top >= r.pet.bottom && r.cta.bottom <= r.nav + .5, 'พอดีจอ ไม่ทับกัน ' + J); assert(r.nav - r.cta.bottom <= 44, 'ที่ว่างเหลือใต้ปุ่มเรียน ' + J); assert(r.feed.height >= 44 && r.go.height >= 44 && r.go.width >= 150, 'ปุ่มเล็กไป ' + J);
      const H = Object.entries(r.hud); for (const [i, [q, a]] of H.entries()) { assert(a.left >= 0 && a.right <= d[0] + 8 && a.top >= 0 && a.bottom < r.S.bottom, q + ' หลุดฉาก ' + J); for (const [w, c] of H.slice(i + 1)) assert(!overlap(a, c), `${q} ทับ ${w} ` + J) } assert.deepStrictEqual(r.under, [], nm + ' ปุ่มถูกฉากหรือของอื่นบัง'); assert(r.slim === !!r.hud['.hsl .hph'] && r.name.width > 20 && r.prof.height >= 26, 'ชื่อกับปุ่มโปรไฟล์ ' + J); assert(d[0] <= 350 || r.clean && r.clean.left >= r.name.right && r.clean.right <= r.prof.left, 'แถวชื่อบอกความสะอาดของน้อง ' + J);
      const cut = await p.evaluate(() => { const c = document.querySelector('.hcta'), q = c.getBoundingClientRect(); return [...c.querySelectorAll('.pln-t,b,i,.pln-st>span>span')].filter(e => { const x = e.getBoundingClientRect(); return x.left < q.left || x.right > q.right || x.top < q.top || x.bottom > q.bottom }).map(e => e.textContent) }); assert.deepStrictEqual(cut, [], nm + ' ข้อความล้นปุ่มเรียน'); form.push(r.slim) }
    assert.strictEqual(form[0], form[1], nm + ' หน้าตาสลับแบบตามป้ายไฟ'); await p.locator('.ppf').click(); await p.waitForFunction(() => tab === 'me'); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});
test('หน้าแรก iPhone: แถบชวนเปิดเพลงและปุ่มพัสดุลอยบนฉาก ฉากไม่เตี้ยลง ไม่ทับปุ่มและไม่บังหน้าน้อง · ป้ายชื่อของในฉากอ่านได้ทุกใบ ไม่ทับกัน ไม่หลุดจอ · หมุนจอไปกลับจัดใหม่ถูก', async (b, base) => {
  for (const d of [[390, 797, 34], [375, 629, 0], [375, 553, 0], [320, 568, 0]]) { const nm = d.slice(0, 2).join('×'), q = await iphone(b, base, d, 15), full = (await phoneLook(q)).rows; await q.evaluate(() => { M.pet.name = 'คุณหนูมิโกะจังผู้น่ารักที่สุด'; render() }); const lg = await phoneLook(q); assert(lg.rows === full && lg.prof.right <= (lg.slim ? lg.hud['.hsl .hph'].right : lg.pet.right - 8) && lg.name.width > 40, nm + ' ชื่อยาวดันปุ่มโปรไฟล์ล้น ' + JSON.stringify(lg)); if (lg.slim) assert(!overlap(lg.hud['.hsl .hph'], lg.hud['.ota-ic']), nm + ' ป้ายชื่อยาวทับมือถือ'); await q.context().close();
    const p = await iphone(b, base, d, 15, { ord: [{ id: 'A1', eta: 1, items: [] }] }, true); await p.evaluate(() => { Object.assign(PixelCat._t.cat, { mode: 'sit', x: 56, t: 0, dur: 1e9, then: null, tr: null, tk: null }) }); let r = await phoneLook(p); await snap(p, 'iPhone-ชวนเปิดเพลง-' + nm);
    assert(r.ask && r.box && r.rows === full, nm + ' ฉากเตี้ยลงเพราะแถบที่ลอย ' + JSON.stringify([full, r.rows])); assert.strictEqual(await p.locator('.bgmask small').isVisible(), d[1] > 600, nm + ' คำอธิบายในแถบเพลงซ่อนเฉพาะจอเตี้ยที่ไม่มีที่'); const face = await p.evaluate(() => { const c = document.querySelector('#petcv').getBoundingClientRect(), z = c.width / 160; return { left: c.left + 62 * z, right: c.left + 92 * z, top: c.top + 52 * z, bottom: c.top + 74 * z } });
    for (const [n, a] of [['แถบเพลง', r.ask], ['พัสดุ', r.box]]) { assert(a.left >= 0 && a.right <= d[0] && a.bottom <= r.S.bottom && !overlap(a, face), `${nm} ${n} บังหน้าน้องหรือหลุดฉาก ` + JSON.stringify([a, face, r.S])); for (const [w, c] of Object.entries(r.hud)) assert(!overlap(a, c), `${nm} ${n} ทับ ${w} ` + JSON.stringify([a, c])) } assert(!overlap(r.ask, r.box), nm + ' แถบเพลงทับพัสดุ');
    await p.getByTestId('bgm-ask-off').click(); r = await phoneLook(p); assert(!r.ask && r.box && r.box.bottom <= r.S.bottom && r.box.top > r.S.bottom - 80 && !overlap(r.box, face), nm + ' พัสดุอยู่ขอบล่างฉาก ' + JSON.stringify([r.box, r.S]));
    for (const at of ['shrine', 'onsen', 'station']) { await p.evaluate(at => { M.ord = []; M.place.at = at; render(); document.querySelector('.scq').click() }, at); const bad = await p.evaluate(() => { const R = e => e.getBoundingClientRect(), L = [...document.querySelectorAll('.sclab')], O = [...L, ...document.querySelectorAll('#app .ota-ic, #app .qbk-btn, #app .scq, #app .walb, #app .hsl .hph')], hit = (a, c) => Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1; return { n: L.length, bad: L.flatMap(e => [...O.filter(o => o !== e && hit(R(e), R(o))).map(o => e.textContent + ' ทับ ' + (o.textContent || o.className)), ...(R(e).left < 0 || R(e).right > innerWidth || R(e).top < 0 ? [e.textContent + ' หลุดจอ'] : [])]) } }); assert(bad.n >= 3, at + ' ไม่มีป้าย'); assert.deepStrictEqual(bad.bad, [], nm + ' ' + at); await snap(p, `iPhone-ป้าย-${at}-${nm}`) }
    await p.setViewportSize({ width: d[1] + 47, height: d[0] - 21 }); await p.waitForTimeout(300); const w = await p.evaluate(() => { const h = document.querySelector('.hhome'), s = h.querySelector('.scn').getBoundingClientRect(); return { ext: !!h.querySelector('.scext'), slim: h.classList.contains('hsl'), sh: h.style.getPropertyValue('--sh'), ratio: +(s.width / s.height).toFixed(2) } }); assert.deepStrictEqual(w, { ext: false, slim: false, sh: '', ratio: 1.78 }, nm + ' แนวนอนกลับเป็นแบบเดิม');
    await p.setViewportSize({ width: d[0], height: d[1] }); await p.waitForTimeout(300); assert.strictEqual((await phoneLook(p)).rows, full, nm + ' หมุนกลับมาแล้วฉากต้องสูงเท่าเดิม'); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});

// กระต่ายและหมายังใช้ฉากภาพวาดเดิม ไม่มีฉากพิกเซลให้สูงขึ้น หน้าแรก iPhone จึงเป็นผังเดิม: ยอดเงิน → แถบเพลง → ฉาก → การ์ด
test('หน้าแรก iPhone กระต่ายและหมา: ผังเดิม ยอดเงินและแถบชวนเปิดเพลงอยู่เหนือฉาก · ไม่มีอะไรทับกล่องคำพูด ตัวสัตว์ ปุ่มมือถือ สมุดเควส ทุกที่', async (b, base) => {
  for (const [sp, d] of [[1, [390, 797, 34]], [2, [390, 797, 34]], [1, [375, 647, 0]], [2, [320, 568, 0]]]) { const nm = (sp === 1 ? 'กระต่าย' : 'หมา') + ' ' + d.slice(0, 2).join('×'), bad = [], p = await iphone(b, base, d, 15, { ord: [{ id: 'A1', eta: 1, items: [] }], pet: { sp } }, true);
    for (const ask of [true, false]) { if (!ask) await p.getByTestId('bgm-ask-off').click();
      for (const at of ['room', 'garden', 'station', 'konbini', 'market', 'shrine', 'onsen']) { const r = await p.evaluate(at => { M.place.at = at; render(); const B = q => { const e = document.querySelector('#app ' + q); return e && e.getClientRects().length ? e.getBoundingClientRect().toJSON() : null }; return { px: !!document.querySelector('#app .hpx'), S: B('.scn'), over: { Energy: B('.walb.e'), โคบัง: B('.walb.k'), แถบเพลง: B('.bgmask') }, box: B('.nspop'), on: { กล่องคำพูด: B('.pzb'), ตัวสัตว์: B('.scp .pet'), มือถือ: B('.ota-ic'), สมุดเควส: B('.qbk-btn') } } }, at);
        if (r.px || !r.box || !!r.over.แถบเพลง !== ask) bad.push([at, 'ผิดผัง', r.px, !!r.box, !!r.over.แถบเพลง]);
        for (const [n, a] of Object.entries(r.over)) if (a && a.bottom > r.S.top) bad.push([at, n + ' ล้ำเข้าไปในฉาก', Math.round(a.bottom - r.S.top)]);
        for (const [n, c] of Object.entries(r.on)) for (const [m, a] of [...Object.entries(r.over), ['พัสดุ', r.box]]) if (!c || a && overlap(a, c)) bad.push([at, c ? `${m} ทับ ${n}` : 'ไม่มี ' + n]) } await snap(p, `iPhone-${nm}-${ask ? 'มีแถบเพลง' : 'ปิดแถบเพลง'}`) }
    assert.deepStrictEqual(bad, [], nm); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});

// คาเฟ่ คอนบินิ ห้องเรียน วางกล่องคำพูดฝั่งขวา เคยอยู่ใต้ปุ่มสมุดเควสจนอ่านไม่ออกทุกจอ (เจ้าของอนุมัติให้แก้ 2026-12-31 E1) · น้องตัวโตเคยบังตัวหนังสือบนจอเล็ก กล่องจึงอยู่หน้าน้องและกว้างถึงแถวปุ่ม
// ตรวจทุกที่ × ทุกประโยคที่หน้าแรกพูดได้ × น้องสามขนาด (ความสนิท 10 64 130) ตอนมีพัสดุรออยู่ · front = จุดที่น้องอยู่หลังตัวหนังสือ ต้องเห็นกล่องไม่ใช่เห็นน้อง · up = น้องเด้งขึ้นสูงสุดกี่ px (keyframes bn) วัดหน้าน้องที่จังหวะนั้น
const sayBox = (list, least) => async (b, base) => {
  const L = await Promise.all(list.map(async d => { const p = await iphone(b, base, d, 15, { ord: [{ id: 'A1', eta: 1, items: [] }], pet: { sp: 1 } }), nm = d.slice(0, 2).join('×');
    const r = await p.evaluate(() => { const B = q => { const e = document.querySelector('#app ' + q); return e && e.getClientRects().length ? e.getBoundingClientRect() : null }, hit = (a, c) => Math.min(a.right, c.right) - Math.max(a.left, c.left) > .5 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > .5, bad = {}, add = (k, say) => { (bad[k] ||= [0, say])[0]++ }, up = Math.min(...[...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.name === 'bn').flatMap(r => [...r.cssRules]).map(k => new DOMMatrix(k.style.transform).m42)); let n = 0, front = 0;
      const SAY = [...new Set(TR.flatMap(t => Object.values(t.s).flat()).map(l => pfill(l, { n: 128, kanji: '勉強' })))]; for (const at of ['room', ...Object.keys(PLACE_LINES), 'tokyo']) { M.trip = at === 'tokyo' ? { to: 'tokyo', d: dstr(new Date()), got: [], n: 1 } : null; if (at !== 'tokyo') M.place.at = at;
        const pets = [10, 64, 130].map(bond => { Object.assign(M.pet, { bond, sp: bond === 64 ? 2 : 1 }); render(); return [pstage(bond), B('.scp .pet')] }), S = B('.scn'), pv = document.querySelector('#app .ota-pv'); if (pv) pv.style.animation = 'none'; const on = { สมุดเควส: B('.qbk-btn'), มือถือ: B('.ota-ic'), ตัวอย่างแชท: B('.ota-pv'), พัสดุ: B('.nspop') }, e = document.querySelector('#app .pzb'), big = pets[2][1]; for (const k of ['สมุดเควส', 'มือถือ', 'พัสดุ']) if (!on[k]) add(`${at} ไม่มีปุ่ม${k}`);
        for (const h of [...SAY, ...(PLACE_LINES[at] || [])]) { n++; e.innerHTML = rb(h); const c = e.getBoundingClientRect(), say = e.textContent.slice(0, 30), g = document.createRange(); g.selectNodeContents(e);
          for (const [k, a] of Object.entries(on)) if (a && hit(a, c)) add(`${at} อยู่ใต้${k}`, say); if (c.left < S.left || c.right > S.right || c.top < S.top) add(`${at} ล้นฉาก`, say);
          for (const [st, r] of pets) if (hit({ left: r.left + r.width * .2, right: r.right - r.width * .2, top: r.top + up + r.height / 2, bottom: r.bottom }, c)) add(`${at} กล่องบังหน้าน้องขนาด ${st}`, say);
          for (const q of g.getClientRects()) if (q.top < c.top + 2 || q.bottom > c.bottom - 2) add(`${at} ตัวหนังสือหรือคำอ่านชิดขอบกล่อง`, say); else if (hit(q, big)) { front++; const v = document.elementFromPoint((Math.max(q.left, big.left) + Math.min(q.right, big.right)) / 2, (Math.max(q.top, big.top) + Math.min(q.bottom, big.bottom)) / 2); if (!v || !v.closest('.pzb')) add(`${at} น้องบังตัวหนังสือ`, say) } } }
      M.trip = null; M.place.at = 'konbini'; render(); return { n, front, up, bad } });
    await snap(p, 'กล่องคำพูด-' + nm); assert.deepStrictEqual(p.errors, []); await p.context().close(); return { nm, ...r } }));
  for (const r of L) { assert(r.n > 2500, `${r.nm} ตรวจไม่ครบ ${r.n}`); assert(r.up <= -4 && r.up > -30, 'ไม่รู้ว่าน้องเด้งสูงแค่ไหน ' + r.up); assert.deepStrictEqual(r.bad, {}, r.nm) } assert(L.reduce((n, r) => n + r.front, 0) >= least, 'ไม่มีจุดที่น้องอยู่หลังตัวหนังสือให้ตรวจ ' + L.map(r => r.front));
};
test('กล่องคำพูดของกระต่ายและหมา: อ่านได้ทุกประโยคทุกที่ทุกขนาดตัว ไม่อยู่ใต้ปุ่มหรือพัสดุ ไม่ล้นฉาก คำอ่านไม่ชิดขอบ น้องไม่บังตัวหนังสือ กล่องไม่บังหน้าน้อง (iPhone แนวตั้งทุกขนาด)', sayBox([[320, 568, 0], [375, 553, 0], [390, 797, 34], [440, 894, 34]], 100));
test('กล่องคำพูดของกระต่ายและหมา: อ่านได้ทุกประโยคทุกที่ทุกขนาดตัว ไม่อยู่ใต้ปุ่มหรือพัสดุ ไม่ล้นฉาก คำอ่านไม่ชิดขอบ น้องไม่บังตัวหนังสือ กล่องไม่บังหน้าน้อง (iPhone แนวนอน · iPad · โน้ตบุ๊ก)', sayBox([[844, 390, 0], [932, 430, 0], [820, 1180, 0], [1194, 834, 0], [1280, 640, 0]], 0));

// ป้ายข้อความใหม่ขึ้นข้างไอคอนมือถือ 8 วินาที · iPhone จอใหญ่ตะแคง ฉากของกระต่ายและหมากว้างแค่ 320 px ป้ายเคยทับหน้าน้องทุกที่ (เจ้าของอนุมัติให้ย้าย 2027-01-01) · ตรวจทุกที่ × น้องสามขนาด ด้วยข้อความยาวจนป้ายกว้างสุด · วัดที่ตำแหน่งหยุดนิ่ง (ตอนเลื่อนเข้าป้ายเล็กกว่าจริง 10%) · notch = ระยะรอยบากกล้องซ้ายขวา
const newsLabel = (list, least) => async (b, base) => {
  await Promise.all(list.map(async ([w, h, side, notch = 0]) => { const p = await iphone(b, base, [w, h, 0], 15, { ord: [{ id: 'A1', eta: 1, items: [] }], pet: { sp: 1 } }), nm = `${w}×${h}${notch ? ' รอยบาก ' + notch : ''}`;
    if (notch) { await (await p.context().newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, right: notch, bottom: 21, left: notch } }); await p.waitForTimeout(100) }
    const r = await p.evaluate(notch => { const B = q => { const e = document.querySelector('#app ' + q); return e && e.getClientRects().length ? e.getBoundingClientRect() : null }, hit = (a, c) => Math.min(a.right, c.right) - Math.max(a.left, c.left) > .5 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > .5, bad = new Set(), wide = [], up = Math.min(...[...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.name === 'bn').flatMap(r => [...r.cssRules]).map(k => new DOMMatrix(k.style.transform).m42)); let n = 0, side = 0;
      for (const at of ['room', ...Object.keys(PLACE_LINES), 'tokyo']) { M.trip = at === 'tokyo' ? { to: 'tokyo', d: dstr(new Date()), got: [], n: 1 } : null; if (at !== 'tokyo') M.place.at = at;
        for (const bond of [10, 64, 130]) for (const sp of [1, 2]) { Object.assign(M.pet, { bond, sp }); render(); const e = document.querySelector('#app .ota-pv'); if (!e) continue; n++; e.style.animation = 'none'; e.lastElementChild.lastElementChild.textContent = '今日はいい天気ですね。'.repeat(4); const v = B('.ota-pv'), S = B('.scn'), t = B('.scp .pet'); wide.push(v.width); if (e.lastElementChild.lastElementChild.getBoundingClientRect().right > v.right) bad.add(at + ' ข้อความล้นกรอบป้าย'); if (v.left >= S.right) side++; if (v.left < notch || v.right > innerWidth - notch) bad.add(at + (notch ? ' ป้ายเข้าใต้รอยบากกล้อง' : ' ป้ายหลุดจอ'));
          for (const [k, c] of Object.entries({ หน้าน้อง: { left: t.left + t.width * .2, right: t.right - t.width * .2, top: t.top + up, bottom: t.top + t.height * .6 }, กล่องคำพูด: B('.pzb'), สมุดเควส: B('.qbk-btn'), มือถือ: B('.ota-ic'), พัสดุ: B('.nspop') })) if (c && hit(v, c)) bad.add(`${at} ป้ายทับ${k}`) } }
      M.trip = null; M.place.at = 'room'; render(); return { n, side, wide: Math.round(Math.min(...wide)), bad: [...bad] } }, notch);
    await snap(p, 'ป้ายข้อความใหม่-' + nm); assert.strictEqual(r.n, 60, nm + ' ป้ายต้องขึ้นทุกที่ทุกขนาด'); assert(r.wide >= least, `${nm} ป้ายแคบไป ${r.wide}`); assert.deepStrictEqual(r.bad, [], nm); assert.strictEqual(r.side, side ? 60 : 0, nm + (side ? ' ฉากเล็ก ป้ายต้องอยู่ข้างฉาก' : ' ฉากใหญ่พอ ป้ายอยู่ข้างไอคอนมือถือในฉาก')); assert.deepStrictEqual(p.errors, []); await p.context().close() }));
};
test('ป้ายข้อความใหม่ของกระต่ายและหมา: ไม่ทับหน้าน้อง กล่องคำพูด ปุ่ม หรือพัสดุ ทุกที่ทุกขนาดตัว (iPhone จอใหญ่แนวนอน · หน้าต่างเตี้ย)', newsLabel([[926, 428, 1], [932, 380, 1], [956, 440, 1], [1280, 640, 1]], 200));
test('ป้ายข้อความใหม่ของกระต่ายและหมา: ไม่เข้าใต้รอยบากกล้องของ iPhone จอใหญ่แนวนอน ทุกที่ทุกขนาดตัว', newsLabel([[912, 420, 1, 68], [932, 430, 1, 59], [956, 440, 1, 62]], 200));
test('ป้ายข้อความใหม่ของกระต่ายและหมา: ไม่ทับหน้าน้อง กล่องคำพูด ปุ่ม หรือพัสดุ ทุกที่ทุกขนาดตัว (iPhone แนวนอน · iPad · โน้ตบุ๊ก)', newsLabel([[844, 390, 0], [820, 1180, 0], [1133, 744, 0], [1440, 900, 0]], 200));

// ข้อความที่ยาวกว่าป้ายต้องจบด้วย … ในกรอบ (เดิมไหลออกนอกกรอบทุกจอ รวม iPad ของแมว)
test('ป้ายข้อความใหม่ของแมว: อยู่ซ้ายของไอคอนมือถือที่เดิม ข้อความยาวจบในกรอบด้วย … ไม่ล้นออกนอกป้าย (iPad แนวตั้ง แนวนอน · iPhone แนวนอน)', async (b, base) => {
  for (const [w, h] of [[820, 1180], [1194, 834], [932, 430]]) { const p = await iphone(b, base, [w, h, 0], 15), r = await p.evaluate(() => { const v = document.querySelector('#app .ota-pv'), t = v.lastElementChild.lastElementChild, R = e => e.getBoundingClientRect(); v.style.animation = 'none'; const short = R(v).width; t.textContent = '今日はいい天気ですね。'.repeat(4); return { short, wide: R(v).width, cut: t.scrollWidth > t.clientWidth, out: R(t).right - R(v).right, dots: getComputedStyle(t).textOverflow, left: R(v).right <= R(document.querySelector('#app .ota-ic')).left, screen: R(v).right - innerWidth } });
    await snap(p, `ป้ายข้อความใหม่-แมว-${w}×${h}`); assert(r.out < 0 && r.screen < 0 && r.left && r.cut && r.dots === 'ellipsis' && r.wide > r.short && r.wide <= 240, `${w}×${h} ${JSON.stringify(r)}`); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});

// มาถึงครั้งแรกป้ายชื่อขึ้นเองก่อนฉากได้ความสูงจริง ป้ายต้องตามไปอยู่เหนือของเมื่อจัดฉากเสร็จ · กล่องคำพูดของน้องอยู่บนป้ายชื่อน้องกับยอดเงิน (จอเตี้ยลอยใกล้กัน)
test('ฉากสูง ป้ายชื่อของในฉาก: มาถึงครั้งแรกป้ายอยู่เหนือของจริงทุกใบ (iPad แนวตั้ง · iPhone จอสูงและจอเตี้ย) · กล่องคำพูดไม่ถูกป้ายชื่อน้องบัง', async (b, base) => {
  for (const d of [[820, 1180, 0], [390, 797, 34], [375, 553, 0]]) for (const at of ['shrine', 'tokyo']) { const nm = d.slice(0, 2).join('×') + ' ' + at, p = await iphone(b, base, d, 15); await p.evaluate(at => { M.tips = {}; if (at === 'tokyo') M.trip = { to: 'tokyo', d: dstr(new Date()), got: [], n: 1 }; else M.place.at = at; render() }, at); await p.waitForTimeout(150); await snap(p, 'ป้ายครั้งแรก-' + nm);
    const r = await p.evaluate(at => { const S = PixelCat._t.SPOTS[at], c = document.querySelector('#petcv').getBoundingClientRect(), z = i => +getComputedStyle(document.querySelector(i) || document.body).zIndex || 0; return { off: [...document.querySelectorAll('#app .sclab')].map(e => { const q = e.getBoundingClientRect(), [x, y, w] = e.dataset.at.split(',').map(Number), o = Object.values(S).find(s => s[0] === x && s[1] === y && s[2] === w); return [e.textContent, Math.round(Math.max(28, c.top + y / 90 * c.height) - q.bottom), Math.round(q.height), !!o, o && Math.round(o[3] / 90 * c.height)] }), bub: z('#app .scb'), over: Math.max(z('#app .hph'), z('#app .htop') - .5) } }, at);
    assert(r.off.length >= 3 && r.off.every(q => q[3]), nm + ' มีป้ายครบ ' + JSON.stringify(r)); for (const [t, off, h, , tall] of r.off) assert(off <= 2 * (h + 3) + 1 && -off <= tall + h + 3, `${nm} ป้าย "${t}" ไม่ได้อยู่เหนือหรือบนของชิ้นนั้น (เหนือยอด ${off} px · ของสูง ${tall} px)`); if (d[1] > 600) assert(r.off.filter(q => Math.abs(q[1]) <= 1).length >= r.off.length / 2, nm + ' ฉากมีที่พอ ป้ายส่วนใหญ่ต้องอยู่ชิดยอดของ ' + JSON.stringify(r.off)); assert(r.bub > r.over, nm + ' กล่องคำพูดอยู่ใต้ป้ายชื่อหรือยอดเงิน ' + JSON.stringify(r)); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});

const parcelTips = list => async (b, base) => {
  const bad = []; for (const d of list) { const p = await iphone(b, base, d, 15, { ord: [{ id: 'A1', eta: 1, items: [] }] });
    for (const at of ['konbini', 'station', 'market', 'shrine', 'onsen', 'tokyo']) { await p.evaluate(at => { M.tips = {}; M.trip = at === 'tokyo' ? { to: 'tokyo', d: dstr(new Date()), got: [], n: 1 } : null; if (at !== 'tokyo') M.place.at = at; render() }, at); await p.waitForTimeout(120);
      const r = await p.evaluate(() => { const R = e => e.getBoundingClientRect(), box = document.querySelector('#app .nspop'), L = [...document.querySelectorAll('#app .sclab, #app .sctip')], tip = document.querySelector('#app .sctip'), q = tip && R(tip); return { box: !!box, n: L.length, tip: !!q && q.left >= 0 && q.right <= innerWidth && q.height < 60, hit: box ? L.filter(e => { const a = R(e), c = R(box); return Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1 }).map(e => e.textContent) : [] } }); if (!r.box || r.n < 4 || !r.tip || r.hit.length) bad.push([d.slice(0, 2).join('×'), at, r]); if (at === 'shrine') await snap(p, 'พัสดุกับข้อความแนะนำ-' + d.slice(0, 2).join('×')) } assert.deepStrictEqual(p.errors, []); await p.context().close() }
  assert.deepStrictEqual(bad, []);
};
test('ป้ายชื่อของในฉาก: มาถึงครั้งแรกตอนมีพัสดุรออยู่ ป้ายและข้อความแนะนำไม่ทับปุ่มพัสดุ ข้อความอยู่ในจอ (iPad แนวนอนและแนวตั้ง)', parcelTips([[1133, 744, 0], [1194, 834, 0], [820, 1180, 0]]));
test('ป้ายชื่อของในฉาก: มาถึงครั้งแรกตอนมีพัสดุรออยู่ ป้ายและข้อความแนะนำไม่ทับปุ่มพัสดุ ข้อความอยู่ในจอ (iPhone ทุกขนาด)', parcelTips([[390, 797, 34], [390, 664, 0], [375, 553, 0], [320, 568, 0]]));

// เจ้าของเลือกแบบ ก ตั๋วรถไฟญี่ปุ่น 2026-12-13 (หน้าเทียบ https://claude.ai/artifact/D4EzzoRSBtdjBDnDTRxz9b · ค่าใน docs/PET_PIXEL.md)
test('ปุ่มไปเที่ยว: ตั๋วรถไฟญี่ปุ่น 乗車券 กระดาษสีอ่อน · "ที่นี่ → ?" บรรทัดเดียว · ต้นขั้วรถไฟ ไปเที่ยว/กลับบ้าน · ทุกขนาดจอและโหมดมืด', async (b, base) => {
  const seed = { ...SEED, tips: { room: 1, konbini: 1, tokyo: 1 }, place: { at: 'konbini', got: ['konbini'] }, pet: { ...SEED.pet, energy: 8, bond: 64, hg: 100, ht: Date.now(), tip: { carry: 1 } } };
  const lum = c => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  for (const [vp, theme] of [[{ width: 820, height: 1180 }, 'light'], [{ width: 390, height: 844 }, 'light'], [{ width: 1180, height: 820 }, 'dark']]) {
    const p = await newPage(b, { viewport: vp });
    await p.addInitScript(([s, t]) => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1'); localStorage.setItem('kn_theme', t); } }, [seed, theme]);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.evaluate(() => { thApply(); goTab('home'); scrollTo(0, document.documentElement.scrollHeight); });
    const name = `${vp.width}px ${theme}`, t = p.locator('.hpet .scgo');
    const read = () => p.evaluate(() => { const g = document.querySelector('.hpet .scgo'), q = s => g.querySelector(s), cs = getComputedStyle(g), rt = q('.tkx-r');
      return { head: q('.tkx-h') && q('.tkx-h').innerText, route: rt && rt.innerText.replace(/\s+/g, ' ').trim(), routeH: rt && rt.getBoundingClientRect().height, lh: rt && parseFloat(getComputedStyle(rt).lineHeight),
        stub: q('.tkx-s') && q('.tkx-s').innerText.trim(), stubSvg: !!(q('.tkx-s') && q('.tkx-s svg')), hole: !!q('.tkx-hole'), bg: cs.backgroundImage, fg: cs.color, ink: q('.tkx-r b') ? getComputedStyle(q('.tkx-r b')).color : '', h: g.getBoundingClientRect().height, label: g.getAttribute('aria-label') }; });
    let r = await read();
    assert(r.head && /乗車券/.test(r.head) && /ตั๋วไปเที่ยว/.test(r.head), name + ' หัวตั๋ว 乗車券 · ตั๋วไปเที่ยว: ' + r.head);
    assert.strictEqual(r.route, 'ร้านสะดวกซื้อ → ?', name + ' เส้นทาง');
    assert(r.routeH <= r.lh * 1.5, `${name} เส้นทางบรรทัดเดียว (สูง ${r.routeH} บรรทัด ${r.lh})`);
    assert(/ไปเที่ยว/.test(r.stub) && r.stubSvg, name + ' ต้นขั้วมีไอคอนและคำว่าไปเที่ยว');
    assert(r.hole, name + ' มีรูเจาะตั๋ว');
    assert(/repeating-linear-gradient/.test(r.bg), name + ' กระดาษตั๋วลายเส้น: ' + r.bg);
    assert(lum(r.ink) < 0.1, `${name} ตัวหนังสือบนตั๋วสีเข้ม (ตั๋วเป็นกระดาษสีอ่อนทุกโหมด) ${r.ink}`);
    assert(r.h >= 44, name + ' สูงอย่างน้อย 44 px');
    assert.strictEqual(r.label, 'ไปเที่ยว · ตอนนี้อยู่ที่ร้านสะดวกซื้อ', name + ' aria-label เดิม');
    await t.screenshot({ path: path.join(ROOT, 'test-results/e2e', `ticket-${vp.width}-${theme}.png`) });
    if (vp.width === 820) {
      await p.evaluate(() => { M.place = { at: 'room', got: ['konbini'] }; PLACES.find(x => x.id === 'room').n += 'สำหรับทดสอบชื่อยาวมากๆ'; saveM(); render(); });
      r = await read();
      assert(r.routeH <= r.lh * 1.5, name + ' ชื่อยาวยังบรรทัดเดียว (ตัดด้วย …)');
      assert(await p.evaluate(() => { const b = document.querySelector('.hpet .scgo .tkx-r b'); return b.scrollWidth > b.clientWidth && getComputedStyle(b).textOverflow === 'ellipsis'; }), name + ' ชื่อยาวตัดด้วย …');
      await p.evaluate(() => { PLACES.find(x => x.id === 'room').n = PLACES.find(x => x.id === 'room').n.replace('สำหรับทดสอบชื่อยาวมากๆ', ''); M.trip = { to: 'tokyo', d: dstr(new Date()), got: [], n: 1 }; saveM(); render(); });
      r = await read();
      assert(/ตั๋วกลับบ้าน/.test(r.head) && r.route === 'โตเกียว → บ้าน' && /กลับบ้าน/.test(r.stub) && r.stubSvg, 'ระหว่างเที่ยว: ตั๋วกลับบ้าน · โตเกียว → บ้าน · ' + JSON.stringify(r));
    }
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
});

// เจ้าของเลือกสมุดเควสแบบ ก 2026-12-14 (หน้าเทียบ https://claude.ai/artifact/XHBBLMC7AH9Jz8nFxYfyNN · ค่าใน docs/PET_PIXEL.md)
test('สมุดเควส: หน้าแรกไม่มีแผงภารกิจ · ไอคอนสมุดมุมขวาบนของฉาก เลขบอกจำนวนที่รับได้ · กดแล้วสมุดกางกลางจอ รับรางวัลในสมุดได้ · หน้าแรกพอดีจอทุกขนาด', async (b, base) => {
  const seed = { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, energy: 8, bond: 64, hg: 100, ht: Date.now(), tip: { carry: 1 } } };
  for (const vp of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }, { width: 390, height: 844 }]) {
    const p = await newPage(b, { viewport: vp }), name = vp.width + '×' + vp.height;
    await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1'); } }, seed);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
    await p.evaluate(() => { pens(); M.pet.d.rev = 99; M.pet.d.done.rev = 1; saveM(); goTab('home'); });
    assert.strictEqual(await p.locator('#app .hmis').count(), 0, name + ' หน้าแรกไม่มีแผงภารกิจ');
    const btn = p.getByTestId('quest-open'), [bb, sc] = [await btn.boundingBox(), await p.locator('.hscn .scn').boundingBox()];
    assert.strictEqual(await p.locator('.hscn [data-testid="quest-open"]').count(), 1, name + ' ไอคอนอยู่บนฉาก');
    assert(bb.x + bb.width / 2 > sc.x + sc.width * 0.75 && bb.y < sc.y + sc.height * 0.3, name + ' ไอคอนอยู่มุมขวาบนของฉาก');
    assert(bb.width >= 44 && bb.height >= 44, name + ' ไอคอนใหญ่พอแตะ');
    const un = await p.evaluate(() => punclaimed());
    assert(un >= 1); assert.strictEqual(await p.getByTestId('quest-badge').innerText(), String(un), name + ' เลขบนไอคอน = จำนวนที่รับได้');
    assert(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), `${name} หน้าแรกพอดีจอ ไม่ต้องเลื่อน (สูง ${await p.evaluate(() => document.documentElement.scrollHeight)})`);
    const nav = await p.locator('#nav').boundingBox(), cta = await p.locator('.hcta').boundingBox();
    assert(cta.y + cta.height <= nav.y + 0.5, name + ' ปุ่มเรียนอยู่เหนือแถบล่าง');
    await btn.click();
    const dlg = p.getByTestId('quest-dlg');
    await dlg.waitFor();
    assert(/\bqbk\b/.test(await dlg.getAttribute('class')) && await dlg.locator('.qbk-pg .hmis').count() === 1, name + ' สมุดมีปก (qbk) และแผงภารกิจในหน้ากระดาษ');
    await p.locator('[data-testid=quest-dlg]:not([data-anim])').waitFor();
    assert(await dlg.getByTestId('home-tab-week').isVisible(), name + ' สมุดมีแท็บสัปดาห์นี้');
    if (vp.width < 720) await dlg.getByTestId('quest-log-tab').click();
    assert(await dlg.getByTestId('home-goal').isVisible(), name + ' สมุดมีวงเป้าหมาย (หน้าบันทึกด้านซ้าย · โทรศัพท์แตะที่คั่น "บันทึก")');
    if (vp.width < 720) await dlg.getByTestId('quest-log-tab').click();
    assert.strictEqual(await dlg.locator('.pzm').count(), 5, name + ' ภารกิจวันนี้ 5 อย่าง');
    const db = await dlg.boundingBox();
    // เจ้าของสั่ง 2026-12-16: ปุ่มปิดเหลือแค่ × ที่มุมขวาบนของสมุด (ไม่มีปุ่ม "ปิด" ใต้สมุด)
    const xb = await dlg.getByTestId('quest-close').boundingBox(), pg = await dlg.locator('.qbk-pg').boundingBox();
    assert.strictEqual((await dlg.getByTestId('quest-close').innerText()).trim(), '', name + ' ปุ่มปิดเป็นไอคอน × ไม่มีคำว่าปิด');
    assert.strictEqual(await dlg.getByTestId('quest-close').getAttribute('aria-label'), 'ปิดสมุดเควส');
    assert(xb.x + xb.width / 2 > pg.x + pg.width * 0.85 && xb.y + xb.height / 2 < pg.y + 40 && xb.width >= 40 && xb.height >= 40, name + ' ปุ่ม × อยู่มุมขวาบนของหน้ากระดาษ แตะง่าย ' + JSON.stringify([xb, pg]));
    assert.strictEqual(await dlg.locator('.btns').count(), 0, name + ' ไม่มีแถวปุ่มใต้สมุด');
    assert(xb.y < pg.y && xb.height >= 56 && xb.height > xb.width, name + ' ปุ่มปิดเป็นที่คั่นหนังสือริบบิ้นห้อยจากขอบบน (เจ้าของเลือกแบบ ข 2026-12-16) ' + JSON.stringify([xb, pg]));
    assert(db.y >= 0 && db.y + db.height <= vp.height && Math.abs(db.x + db.width / 2 - vp.width / 2) < 2, name + ' สมุดกางกลางจอและอยู่ในจอ');
    const e0 = await p.evaluate(() => M.pet.energy);
    await dlg.getByTestId('mission-claim-rev').click();
    assert(await p.evaluate(() => M.pet.energy) > e0, name + ' รับรางวัลในสมุดได้ Energy เพิ่ม');
    assert(await dlg.isVisible() && /รับแล้ว/.test(await dlg.getByTestId('mission-rev').innerText()), name + ' สมุดยังเปิดอยู่และแสดงว่ารับแล้ว');
    assert.strictEqual(await p.getByTestId('quest-badge').count(), un - 1 ? 1 : 0, name + ' เลขบนไอคอนลดลง');
    await dlg.getByTestId('home-tab-week').click();
    assert(await dlg.getByTestId('week-gift').isVisible(), name + ' แท็บสัปดาห์นี้ในสมุด');
    await dlg.getByTestId('home-tab-day').click();
    await dlg.getByTestId('mission-neu').click();
    assert.strictEqual(await p.evaluate(() => tab), 'learn', name + ' แตะภารกิจที่ยังไม่ครบแล้วไปทำ');
    assert.strictEqual(await p.getByTestId('quest-dlg').count(), 0, name + ' ไปทำภารกิจแล้วสมุดปิด');
    await p.evaluate(() => goTab('home')); await p.locator('.walb.e .walp').click();
    const wp = await p.locator('.walpop').boundingBox();
    assert(wp.x >= 0 && wp.x + wp.width <= vp.width, name + ' กล่องที่มาของ Energy อยู่ในจอ');
    await p.locator('.walpop button').click();
    await p.getByTestId('quest-dlg').waitFor();
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
});

// เจ้าของเลือก 2026-12-16 (หน้าเทียบ https://claude.ai/artifact/XiRXBWv3ELcZX84uMvA7et รอบสอง r2 "ใช้ได้ แต่ขอทำให้เร็วกว่านี้หน่อย")
test('สมุดเควสกาง 2 หน้า: ปกหนังตราอุ้งมือแมวพลิกเปิดภายใน 0.8 วิ แล้วกางสองหน้า ซ้าย = บันทึกการเรียน (วงเป้า ปฏิทินตราของเดือน ย้อนได้ 12 เดือน ถุงของขวัญ 8 สัปดาห์) ขวา = ภารกิจ · โทรศัพท์หน้าเดียวสลับด้วยที่คั่น · ลดการเคลื่อนไหว = เปิดทันที', async (b, base) => {
  const seed = { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } };
  const TH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const monthOf = k => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k); return TH[d.getMonth()] + ' ' + (d.getFullYear() + 543) };
  const prep = async p => {
    await p.addInitScript(TIMED); await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1'); } }, seed);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
    return p.evaluate(() => { pens(); const n = new Date(); for (let i = 1; i <= 50; i++) { const d = new Date(n); d.setDate(d.getDate() - i); if (i % 3) M.days[dstr(d)] = i % 2 ? M.goal + 3 : 4 } M.days[dstr(n)] = 7; saveM(); goTab('home');
      const y = n.getFullYear(), m = n.getMonth(); let ok = 0; for (let d = 1; d <= 31; d++) { const k = dstr(new Date(y, m, d)); if (new Date(y, m, d).getMonth() === m && (M.days[k] || 0) >= M.goal) ok++ } return ok });
  };
  for (const vp of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
    const p = await newPage(b, { viewport: vp }), name = vp.width + '×' + vp.height, ok = await prep(p);
    // อนิเมชัน: หยุดทุกอนิเมชันที่ 0.23 วิ (สมุดปิดค้างกลางจอ) วัดแล้วเล่นต่อ · จบเมื่อ data-anim หายจากสมุด
    const r = await p.evaluate(async () => {
      let d = null; const t = window.__timed(() => { document.querySelector('[data-testid=quest-open]').click(); d = document.querySelector('[data-testid=quest-dlg]') }, () => !!d && d.hasAttribute('data-anim')), out = { anim: d && d.hasAttribute('data-anim'), lid: !!(d && d.querySelector('.qbk-lid')) };
      if (!out.anim) return out; out.len = t.anim(d);
      const as = document.getAnimations(); as.forEach(a => { a.pause(); a.currentTime = 230 });
      const lb = d.querySelector('.qbk-lid').getBoundingClientRect(), pb = d.querySelector('.qbk-pg').getBoundingClientRect();
      out.closed = { lid: lb.x + lb.width / 2 - innerWidth / 2, w: lb.width / pb.width };
      const lid = d.querySelector('.qbk-lid'), em = lid.querySelector('[data-testid=quest-cover-paw]'), eb = em && em.getBoundingClientRect();
      out.cover = { paw: !!(em && em.querySelector('svg')), cat: !!lid.querySelector('canvas'), dx: eb ? eb.x + eb.width / 2 - (lb.x + lb.width / 2) : null, round: eb ? Math.abs(eb.width - eb.height) : null, big: eb ? eb.width / lb.width : 0, px: eb ? Math.round(eb.width) : 0,
        corners: lid.querySelectorAll('.qbk-cn').length, text: lid.innerText.replace(/\s+/g, ' ').trim() };
      as.forEach(a => a.play());
      out.ended = await t.end(); out.ms = t.ms; out.lidAfter = !!d.querySelector('.qbk-lid'); return out;
    });
    assert(r.anim && r.lid, name + ' กดแล้วเห็นปกหนัง (qbk-lid) และสมุดกำลังเล่นอนิเมชัน (data-anim) ' + JSON.stringify(r));
    assert(Math.abs(r.closed.lid) < 12 && Math.abs(r.closed.w - 1) < .05, name + ' ตอนปิด สมุดขนาดหน้าเดียวอยู่กลางจอ ' + JSON.stringify(r.closed));
    assert(r.cover.paw && !r.cover.cat && Math.abs(r.cover.dx) < 2 && r.cover.round < 2 && r.cover.big > .3 && r.cover.big < .48 && r.cover.px >= 150 && r.cover.px <= 182, name + ' ปกมีตราอุ้งมือแมวสีทองในเหรียญกลมกลางปก กว้างไม่เกิน 44% ของปกและไม่เกิน 180px (เจ้าของขอให้เล็กลงจาก 58% สูงสุด 230px) ' + JSON.stringify(r.cover));
    assert(r.cover.corners === 4 && r.cover.text === 'สมุดเควส KOTONEKO', name + ' ปกมีมุมทอง 4 มุม ป้ายชื่อสมุดเควส และ KOTONEKO ' + JSON.stringify(r.cover));
    assert(r.ended && r.ms >= 400 && r.ms <= 800 && r.len <= r.ms && !r.lidAfter, name + ' พลิกเปิดเสร็จภายใน 0.8 วิ (เร็วกว่าต้นแบบ 1.06 วิ) แล้วปกหายไป · ' + JSON.stringify([r.ended, r.ms, r.len, r.lidAfter]));
    const dlg = p.getByTestId('quest-dlg'), lp = dlg.getByTestId('quest-log'), pg = dlg.locator('.qbk-pg');
    const [lb, pb, db] = [await lp.boundingBox(), await pg.boundingBox(), await dlg.boundingBox()];
    assert(await lp.isVisible() && Math.abs(lb.x + lb.width - pb.x) < 2 && Math.abs(lb.y - pb.y) < 2 && Math.abs(lb.width - pb.width) < 4, name + ' กางสองหน้าเท่ากัน ซ้ายบันทึก ขวาภารกิจ ' + JSON.stringify([lb, pb]));
    assert(Math.abs(db.x + db.width / 2 - vp.width / 2) < 2 && db.y >= 0 && db.y + db.height <= vp.height && db.x >= 0, name + ' สมุดกางกลางจอและอยู่ในจอ ' + JSON.stringify(db));
    await snap(p, `${vp.width}x${vp.height}-spread`);
    assert(await lp.getByTestId('home-goal').isVisible() && await dlg.locator('.qbk-pg .hgoal').count() === 0, name + ' วงเป้าย้ายมาหน้าซ้าย หน้าขวาเหลือแต่ภารกิจ');
    assert.match(await lp.innerText(), /ต่อเนื่อง \d+ วัน · สูงสุด \d+ วัน/);
    assert.strictEqual(await lp.getByTestId('quest-log-month').innerText(), monthOf(0), name + ' ปฏิทินเริ่มที่เดือนนี้');
    assert.strictEqual(await lp.locator('[data-testid=quest-log-day][data-ok]').count(), ok, name + ' ตรารอยเท้าแมว = วันที่ถึงเป้าในเดือนนี้');
    assert.strictEqual(await lp.locator('[data-testid=quest-log-week]').count(), 8, name + ' ถุงของขวัญ 8 สัปดาห์ล่าสุด');
    assert(await lp.getByTestId('quest-log-next').isDisabled(), name + ' เดือนนี้ไปข้างหน้าไม่ได้');
    await lp.getByTestId('quest-log-prev').click();
    assert.strictEqual(await dlg.locator('.qbk-sheet').count(), 1, name + ' กด ‹ แล้วกระดาษเดือนเดิมพลิกออก');
    await p.waitForFunction(() => !document.querySelector('.qbk-sheet'));
    assert.strictEqual(await lp.getByTestId('quest-log-month').innerText(), monthOf(1), name + ' ย้อนไปเดือนก่อน');
    for (let i = 0; i < 12; i++) if (await lp.getByTestId('quest-log-prev').isEnabled()) await lp.getByTestId('quest-log-prev').click();
    assert.strictEqual(await lp.getByTestId('quest-log-month').innerText(), monthOf(11), name + ' ย้อนได้ 12 เดือน (เดือนนี้ + 11)');
    await snap(p, `${vp.width}x${vp.height}-back`);
    await dlg.getByTestId('home-tab-week').click();
    assert(await lp.isVisible() && await lp.getByTestId('quest-log-month').innerText() === monthOf(11), name + ' สลับแท็บสัปดาห์นี้ หน้าซ้ายยังอยู่เดือนที่ย้อนดู');
    await dlg.getByTestId('quest-close').click();
    assert.strictEqual(await p.getByTestId('quest-dlg').count(), 0, name + ' ริบบิ้นปิดสมุดได้');
    await p.evaluate(() => { document.querySelector('[data-testid=quest-open]').click(); document.getAnimations().forEach(a => { a.pause(); a.currentTime = 240 }) });
    await snap(p, `${vp.width}x${vp.height}-cover`, { animations: true });
    await p.evaluate(() => document.getAnimations().forEach(a => a.play()));
    await p.locator('[data-testid=quest-dlg]:not([data-anim])').waitFor();
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
  { // โทรศัพท์: หน้าเดียว เปิดที่หน้าภารกิจ · ที่คั่น "บันทึก" สลับไปหน้าบันทึก · ริบบิ้นปิดได้ทั้งสองหน้า
    const p = await newPage(b, { viewport: { width: 390, height: 844 } }); await prep(p);
    await p.getByTestId('quest-open').click();
    const dlg = p.getByTestId('quest-dlg'); await p.locator('[data-testid=quest-dlg]:not([data-anim])').waitFor();
    assert(!(await dlg.getByTestId('quest-log').isVisible()) && await dlg.locator('.qbk-pg').isVisible(), 'โทรศัพท์เปิดที่หน้าภารกิจ');
    const tb = dlg.getByTestId('quest-log-tab');
    assert.strictEqual((await tb.innerText()).trim(), 'บันทึก');
    await tb.click();
    assert(await dlg.getByTestId('quest-log').isVisible() && !(await dlg.locator('.qbk-pg').isVisible()) && await dlg.getByTestId('home-goal').isVisible(), 'แตะที่คั่นแล้วเห็นหน้าบันทึก');
    assert.strictEqual((await tb.innerText()).trim(), 'ภารกิจ');
    const db = await dlg.boundingBox();
    assert(db.x >= 0 && db.x + db.width <= 390 && db.y >= 0 && db.y + db.height <= 844, 'หน้าบันทึกอยู่ในจอ ' + JSON.stringify(db));
    await snap(p, '390x844-log');
    await dlg.getByTestId('quest-close').click();
    assert.strictEqual(await p.getByTestId('quest-dlg').count(), 0, 'ปิดสมุดจากหน้าบันทึกได้');
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
  { // ตั้งเครื่องให้ลดการเคลื่อนไหว: เปิดทันที ไม่มีปก ไม่มีอนิเมชัน
    const p = await newPage(b, { reduce: true }); await prep(p);
    const r = await p.evaluate(() => { document.querySelector('[data-testid=quest-open]').click(); const d = document.querySelector('[data-testid=quest-dlg]'); return { anim: d.hasAttribute('data-anim'), lid: !!d.querySelector('.qbk-lid'), n: document.getAnimations().length, log: !!d.querySelector('[data-testid=quest-log]') } });
    assert.deepStrictEqual(r, { anim: false, lid: false, n: 0, log: true }, 'ลดการเคลื่อนไหว = กางสองหน้าทันที');
    await p.evaluate(() => qbLogGo(1));
    assert.strictEqual(await p.locator('.qbk-sheet').count(), 0, 'ย้อนเดือนไม่พลิกกระดาษ');
    await p.context().close();
  }
});

// เจ้าของสั่ง 2026-12-16: "ย้ายจำนวนที่ต้องทำมาต่อตรงชื่อเควส เช่น 20/20, 0/1 เอามาต่อหลังชื่อเควสเลย"
test('สมุดเควส: ตัวเลขความคืบหน้าต่อท้ายชื่อเควส (เช่น "ทบทวนให้ถูก 20/20") ทั้งแท็บวันนี้และสัปดาห์นี้ · ป้ายรางวัล/ปุ่มรับยังชิดขวา', async (b, base) => {
  const seed = { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } };
  for (const vp of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }, { width: 390, height: 844 }]) {
    const p = await newPage(b, { viewport: vp }), name = vp.width + '×' + vp.height;
    await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1'); } }, seed);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
    await p.evaluate(() => { pens(); M.pet.d.rev = 99; M.pet.d.done.rev = 1; saveM(); goTab('home'); });
    await p.getByTestId('quest-open').click();
    const dlg = p.getByTestId('quest-dlg'); await dlg.waitFor();
    const rows = () => dlg.evaluate(d => [...d.querySelectorAll('.hmis .pzm')].map(r => {
      const nm = r.querySelector('.pmb b'), c = r.querySelector('.pmc'), bar = r.querySelector('.pmb .bar'), end = r.lastElementChild, box = e => e && e.getBoundingClientRect();
      return { id: r.dataset.testid, name: nm && nm.textContent.replace(/\s+/g, ' ').trim(), c: c && c.textContent, inName: !!(c && nm && nm.contains(c)), loose: r.querySelectorAll(':scope > .pmc').length, cb: box(c), bb: box(bar), eb: box(end), rb: box(r), end: end.className };
    }));
    for (const t of ['day', 'week']) {
      await dlg.getByTestId('home-tab-' + t).click();
      const rs = await rows();
      await snap(p, `${vp.width}x${vp.height}-${t}`);
      assert(rs.length >= 4, `${name} ${t}: มีแถวภารกิจ`);
      for (const r of rs) {
        const w = `${name} ${t} ${r.id}`;
        assert.strictEqual(r.loose, 0, w + ' ไม่มีตัวเลขเป็นคอลัมน์แยกทางขวาแล้ว');
        assert(r.inName && /^\d+\/\d+$/.test(r.c), w + ' ตัวเลขอยู่ในบรรทัดชื่อเควส รูปแบบ 20/20 · ได้ ' + JSON.stringify(r.c));
        assert(r.name.endsWith(' ' + r.c), w + ' ตัวเลขต่อท้ายชื่อ · ได้ ' + JSON.stringify(r.name));
        assert(r.cb.y + r.cb.height <= r.bb.y + 0.5, w + ' ตัวเลขอยู่เหนือหลอด ไม่ใช่ข้างหลอด');
        assert(r.cb.x + r.cb.width <= r.eb.x + 0.5 && /pzp|pcl/.test(r.end) && r.rb.x + r.rb.width - (r.eb.x + r.eb.width) < 12, w + ' ป้ายรางวัล/ปุ่มรับยังชิดขวา ตัวเลขไม่ทับ');
      }
    }
    await dlg.getByTestId('home-tab-day').click();
    assert.match(await dlg.getByTestId('mission-rev').locator('.pmb b').innerText(), /^\S.* (\d+)\/\1$/, name + ' ทบทวนครบแล้ว เช่น "ทบทวนให้ถูก 20/20"');
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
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

// เจ้าของเลือกแบบ ก เลื่อนตามกัน 2026-12-14 (หน้าเทียบ https://claude.ai/artifact/XHBBLMC7AH9Jz8nFxYfyNN · ค่าใน docs/PET_PIXEL.md)
test('หน้าจอไม่เด้งตามนิ้ว: หน้าที่พอดีจอลากนิ้วขึ้นลงแล้วหน้าไม่เลื่อน/ไม่เด้ง (iPad แนวนอนและแนวตั้ง) · กล่องที่เลื่อนได้ หน้าที่ยาวกว่าจอ และแถบเลื่อนระดับเสียงยังลากได้', async (b, base) => {
  // เจ้าของเจอ 2026-12-14 (วิดีโอ iPad แนวนอน): หน้าแรกพอดีจอแล้ว แต่ลากนิ้วแล้วทั้งหน้าเด้งขึ้นลง แถบล่างอยู่กับที่
  for (const vp of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }]) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(); p.errors = [];
    p.on('pageerror', e => p.errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); });
    await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1'); }, SEED);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
    const name = vp.width + '×' + vp.height;
    assert.deepStrictEqual(await p.evaluate(() => [getComputedStyle(document.documentElement).overscrollBehaviorY, getComputedStyle(document.body).overscrollBehaviorY]), ['none', 'none'], name + ' html/body ต้อง overscroll-behavior-y:none (Safari เด้งหน้าทั้งหน้าแม้เนื้อหาพอดีจอ)');
    await p.evaluate(() => { window.tmLog = []; addEventListener('touchmove', e => window.tmLog.push(e.defaultPrevented)); });
    const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const drag = async (x, y, dy) => { await p.evaluate(() => { window.tmLog = []; }); await T('touchStart', x, y); for (let i = 1; i <= 8; i++) { await T('touchMove', x, y + dy * i / 8); await p.waitForTimeout(16); } await T('touchEnd'); await p.waitForTimeout(100); return p.evaluate(() => [window.tmLog.length > 0 && window.tmLog.every(Boolean), scrollY]); };
    const fits = await p.evaluate(() => document.scrollingElement.scrollHeight <= innerHeight);
    assert(fits, name + ' หน้าแรกต้องพอดีจอ');
    const box = await p.locator('.hpet').boundingBox();
    assert.deepStrictEqual(await drag(box.x + box.width / 2, box.y + box.height / 2, -250), [true, 0], name + ' หน้าแรก: ลากนิ้วขึ้นบนแผงแมว หน้าต้องไม่เลื่อน (touchmove ถูกกัน)');
    assert.deepStrictEqual(await drag(vp.width / 2, vp.height - 140, 250), [true, 0], name + ' หน้าแรก: ลากนิ้วลงบนที่ว่างใต้เนื้อหา หน้าต้องไม่เด้ง');
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'tm-box'; d.style.cssText = 'position:fixed;left:20px;top:120px;width:300px;height:200px;overflow:auto;z-index:99;background:#fff'; d.innerHTML = '<div style="height:1200px">ยาว</div>'; document.body.appendChild(d); });
    await drag(170, 260, -150);
    assert.deepStrictEqual(await p.evaluate(() => [window.tmLog.some(Boolean), document.getElementById('tm-box').scrollTop > 0]), [false, true], name + ' กล่องที่เลื่อนได้ (overflow:auto ที่เนื้อหายาวกว่ากล่อง) ต้องลากเลื่อนได้');
    await p.evaluate(() => { document.getElementById('tm-box').remove(); const d = document.createElement('div'); d.id = 'tm-long'; d.style.height = '3000px'; document.getElementById('app').appendChild(d); });
    const [prevented, y] = await drag(vp.width / 2, vp.height - 200, -300);
    assert.deepStrictEqual([prevented, y > 0], [false, true], name + ' หน้าที่ยาวกว่าจอต้องเลื่อนด้วยนิ้วได้');
    await p.evaluate(() => { document.getElementById('tm-long').remove(); scrollTo(0, 0); goTab('me'); goMe('sound'); });
    const r = await p.getByTestId('snd-vol').boundingBox(), v0 = await p.getByTestId('snd-vol').inputValue();
    await T('touchStart', r.x + r.width * 0.2, r.y + r.height / 2); for (let i = 1; i <= 8; i++) { await T('touchMove', r.x + r.width * (0.2 + 0.07 * i), r.y + r.height / 2); await p.waitForTimeout(16); } await T('touchEnd'); await p.waitForTimeout(100);
    assert.notStrictEqual(await p.getByTestId('snd-vol').inputValue(), v0, name + ' แถบเลื่อนระดับเพลง (input range) ต้องลากด้วยนิ้วได้');
    assert.strictEqual(await p.getByTestId('snd-vol').evaluate(el => { const t = new Touch({ identifier: 9, target: el, clientX: 10, clientY: 10 }), o = { touches: [t], bubbles: true, cancelable: true }; el.dispatchEvent(new TouchEvent('touchstart', o)); const m = new TouchEvent('touchmove', o); el.dispatchEvent(m); return m.defaultPrevented; }), false, name + ' touchmove ที่เริ่มบนแถบเลื่อน/ช่องกรอกต้องไม่ถูกกัน (Safari ใช้ touchmove ลากแถบเลื่อน)');
    assert.deepStrictEqual(p.errors, []);
    await ctx.close();
  }
});

// เจ้าของเลือกแบบ ก + ข 2026-12-16 (หน้าเทียบ https://claude.ai/artifact/8uionmhmhNj4mGVZ13BSuG): ตราบนตั๋ว + ป้ายบนหมุดแผนที่ + ป้ายไฟสถานีใต้ฉาก · ครอบคลุมคอนบินิลดของสด 22–05 และตลาดเช้าเปิด 5–12 · ไม่เพิ่มกติการาคาใหม่
test('ช่วงลดราคา: 22:30 ตรา 夜割 บนตั๋ว + ป้ายไฟ "ร้านสะดวกซื้อ ของสดลด 20–30% ถึง 5:00" + หมุดร้านในแผนที่มีป้าย · 07:30 ตลาดเช้า 朝市 ถึง 12:00 · 15:00 ไม่มี · ที่ยังล็อกไม่ขึ้น · หน้าแรกยังพอดีจอทุกขนาด', async (b, base) => {
  const at = h => { const d = new Date('2026-12-15T00:00:00'); d.setHours(Math.floor(h), Math.round(h % 1 * 60)); return d.getTime(); };
  const open = async (vp, h, got = ['station', 'konbini', 'market']) => {
    const p = await newPage(b, { viewport: vp, clock: at(h) });
    await p.addInitScript(([s, got]) => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, place: { at: 'room', got }, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1'); }, [SEED, got]);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); return p;
  };
  const fits = p => p.evaluate(() => { const nav = document.getElementById('nav').getBoundingClientRect().top, c = document.querySelector('.hcta').getBoundingClientRect(), l = document.querySelector('[data-testid=sale-led]'); return document.scrollingElement.scrollHeight <= innerHeight && c.bottom <= nav + 1 && (!l || l.getBoundingClientRect().bottom <= nav + 1); });
  for (const vp of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 390, height: 844 }]) {
    const p = await open(vp, 22.5), name = vp.width + '×' + vp.height;
    assert.strictEqual(await p.locator('.scgo [data-testid=sale-stamp]').innerText(), '夜割', name + ' ตราบนตั๋ว');
    const led = await p.getByTestId('sale-led').innerText();
    assert(/夜割/.test(led) && /ร้านสะดวกซื้อ/.test(led) && /20–30%/.test(led) && /ถึง 5:00/.test(led), name + ' ป้ายไฟ: ' + led);
    const [s, t] = await Promise.all([p.locator(vp.width === 1180 ? '.scwide' : '.hscn .scn').boundingBox(), p.getByTestId('sale-led').boundingBox()]);
    if (vp.width === 1180) assert(t.y >= s.y && t.y + t.height <= s.y + 60 && t.width > 300 && t.x > 0 && t.x + t.width < (await p.locator('.wal').boundingBox()).x, name + ' ฉากเต็มจอ ป้ายไฟอยู่ในแถบบนซ้ายของยอดเงิน (เจ้าของเลือกแบบ ค 2026-12-23) ' + JSON.stringify([s, t]));
    else assert(t.y >= s.y + s.height - 1 && t.y - (s.y + s.height) < 20 && t.x >= s.x - 1 && t.x + t.width <= s.x + s.width + 1, name + ' ป้ายไฟอยู่ใต้ฉากพอดีกว้างฉาก ' + JSON.stringify([s, t]));
    const [st, tk, tr] = await Promise.all([p.getByTestId('sale-stamp').boundingBox(), p.locator('.scgo').boundingBox(), p.locator('.scgo .tkx-r').boundingBox()]);
    assert(st.x >= tk.x && st.x + st.width <= tk.x + tk.width && st.y >= tk.y - 1 && st.y + st.height <= tk.y + tk.height + 1, name + ' ตราอยู่ในตั๋ว ' + JSON.stringify([st, tk]));
    assert(st.y + st.height <= tr.y + 2 || st.x >= tr.x + tr.width - 2, name + ' ตราไม่ทับชื่อที่ "→ ?" ' + JSON.stringify([st, tr]));
    assert(await fits(p), name + ' หน้าแรกพอดีจอเมื่อมีป้ายไฟ');
    await snap(p, 'ช่วงลดราคา-' + name);
    if (vp.width === 1180) {
      await p.getByTestId('sale-led').click(); await p.locator('.tmp[data-p="konbini"]').waitFor();
      assert.strictEqual(await p.locator('.tmp[data-p="konbini"] .tmsale').innerText(), 'ลดราคา ถึง 5:00', 'แตะป้ายไฟเปิดแผนที่ · หมุดร้านสะดวกซื้อมีป้าย');
      assert.strictEqual(await p.locator('.tmsale').count(), 1, 'ที่อื่นไม่มีป้าย');
      await snap(p, 'ช่วงลดราคา-แผนที่');
    }
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
  let p = await open({ width: 1180, height: 820 }, 7.5);
  assert.strictEqual(await p.getByTestId('sale-stamp').innerText(), '朝市');
  assert.match(await p.getByTestId('sale-led').innerText(), /朝市[\s\S]*ตลาดเช้า[\s\S]*ถึง 12:00/);
  await p.locator('.scgo').click(); await p.locator('.tmp[data-p="market"]').waitFor();
  assert.deepStrictEqual(await p.locator('.tmsale').allInnerTexts(), ['เปิดอยู่ ถึง 12:00'], '07:30 ตลาดเช้าเปิด · คอนบินิไม่ลดราคา');
  assert.strictEqual(await p.locator('.tmp[data-p="market"] .tmsale').count(), 1);
  assert.deepStrictEqual(p.errors, []); await p.context().close();
  for (const [h, got, why] of [[15, ['station', 'konbini', 'market'], '15:00 ไม่มีช่วงไหนเป็นอยู่'], [22.5, ['station'], 'คอนบินิยังล็อก'], [7.5, ['station', 'konbini'], 'ตลาดเช้ายังล็อก']]) {
    p = await open({ width: 1180, height: 820 }, h, got);
    assert.deepStrictEqual([await p.getByTestId('sale-stamp').count(), await p.getByTestId('sale-led').count()], [0, 0], why + ': ไม่มีตราและป้ายไฟ');
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

// เจ้าของ 2026-12-16 "ขยายหน้าต่างสัตว์เลี้ยงหน่อย ยังมีพื้นที่เหลืออยู่ด้านล่าง" → เลือกแบบ ข ฉากบนกลางจอ + แถบแมวล่าง (ภาพเทียบ 3 แบบส่งในแชท)
// เจ้าของเลือกแบบ ค "ภาพเต็มจอ" 2026-12-23: ภาพถึงขอบจอ ฉากกว้างขึ้น 14% · แถบบน ป้ายไฟ แถบชวนเปิดเพลง ลอยบนภาพ ฉากจึงไม่เล็กลงเมื่อมีป้าย
test('หน้าแรกแนวนอน: ฉากใหญ่กลางจอขยายเต็มที่ว่าง · แผงแมวเป็นแถบใต้ฉาก ปุ่มเรียนขวาแถวเดียวกัน · ไอคอนสมุด/ป้ายไฟลอยบนภาพไม่ทับกัน · พอดีจอแม้มีแถบชวนเปิดเพลงหรือป้ายไฟ', async (b, base) => {
  const at = h => { const d = new Date('2026-12-15T00:00:00'); d.setHours(h, 30); return d.getTime(); };
  for (const [vp, h, ask] of [[{ width: 1180, height: 820 }, 15, false], [{ width: 1180, height: 820 }, 22, true], [{ width: 1366, height: 1024 }, 22, false], [{ width: 1024, height: 768 }, 15, false]]) {
    const p = await newPage(b, { viewport: vp, clock: at(h) }), name = `${vp.width}×${vp.height} ${h}:30${ask ? ' มีแถบเพลง' : ''}`;
    await p.addInitScript(([s, ask]) => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, place: { at: 'room', got: ['station', 'konbini'] }, pet: { ...s.pet, tip: { carry: 1 } } })); if (!ask) localStorage.setItem('kn_bgm_ask', '1'); }, [SEED, ask]);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.waitForTimeout(150);
    const r = await p.evaluate(() => { const B = s => { const e = document.querySelector(s); return e && e.getBoundingClientRect().toJSON(); }; return { scn: B('.hscn .scn'), hscn: B('.hscn'), pet: B('.hpet'), cta: B('.hcta'), wide: B('.scwide'), st: B('.htop .st'), wal: B('.wal'), qb: B('[data-testid=quest-open]'), led: B('[data-testid=sale-led]'), ask: B('[data-testid=bgm-ask]'), nav: B('#nav'), main: B('#app'), sh: document.scrollingElement.scrollHeight, ih: innerHeight }; });
    if (ask) assert(r.ask, name + ' มีแถบชวนเปิดเพลง');
    assert.strictEqual(!!r.led, h === 22, name + ' ป้ายไฟเฉพาะตอนคอนบินิลดราคา');
    assert(r.sh <= r.ih && r.cta.bottom <= r.nav.top + 1 && r.pet.bottom <= r.nav.top + 1, name + ' พอดีจอ ' + JSON.stringify({ sh: r.sh, cta: r.cta.bottom, pet: r.pet.bottom, nav: r.nav.top }));
    // เจ้าของเลือกแบบ ก "ถอยกล้อง" 2026-12-25: เห็น 22 แถวเหนือฉากเดิมและ 30 แถวพื้นหน้าเหนือการ์ด ขยายเต็มที่ว่าง (เกินได้ไม่ถึง 4 แถว)
    const Z = r.scn.width / 160, above = r.scn.top / Z, below = (r.pet.top - r.scn.bottom) / Z; assert(above >= 21.9 && above < 26 && below >= 30 && below < 34, `${name} แถวที่เห็นเหนือ/ใต้ฉากเดิม ${above.toFixed(1)}/${below.toFixed(1)}`);
    assert(Math.abs(r.scn.left + r.scn.width / 2 - (r.main.left + r.main.width / 2)) < 3, name + ' ฉากอยู่กลางจอ');
    assert(r.pet.top >= r.hscn.bottom - 1 && r.cta.left >= r.pet.right - 1 && r.cta.top < r.pet.bottom && r.pet.top < r.cta.bottom, name + ' แผงแมวใต้ฉาก ปุ่มเรียนขวาแถวเดียวกัน');
    assert(r.wide.left === 0 && r.wide.right === vp.width && r.wide.top === 0 && Math.abs(r.wide.bottom - r.nav.top) < 1, name + ' ภาพเต็มจอถึงแถบล่าง ' + JSON.stringify(r.wide));
    assert(r.qb.right <= r.cta.right && r.qb.right > r.cta.right - 20 && r.qb.top >= r.wal.bottom && r.qb.top < r.wal.bottom + 24, name + ' ไอคอนสมุดเควสอยู่มุมขวาบนใต้ยอดเงิน ' + JSON.stringify([r.qb, r.wal]));
    if (r.led) assert(r.led.left >= r.st.right + 8 && r.led.right <= r.wal.left - 8 && r.led.width > 300 && r.led.top >= 0 && r.led.bottom <= r.qb.top, name + ' ป้ายไฟอยู่ในแถบบน ระหว่างป้ายระดับกับยอดเงิน ' + JSON.stringify([r.led, r.st, r.wal]));
    if (r.ask) assert(r.ask.top >= Math.max(r.led ? r.led.bottom : 0, r.wal.bottom) && r.ask.right <= r.qb.left && r.ask.left >= 0, name + ' แถบเพลงอยู่ใต้แถบบน ไม่ทับสมุด ' + JSON.stringify([r.ask, r.led, r.qb]));
    assert(r.sh <= r.ih && r.nav.top - Math.max(r.pet.bottom, r.cta.bottom) < 90, name + ' ใช้พื้นที่ด้านล่างคุ้ม (เหลือว่างไม่เกิน 90px)');
    await snap(p, 'หน้าแรกแนวนอน-' + name);
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
});

// เจ้าของส่งวิดีโอ iPad จริง 2026-12-16 "ขอบจอยังบังอยู่หน่อย หน้าบางหน้ายังเลื่อนได้อยู่เลย": หน้าความคืบหน้า/ร้านค้าสูง 100dvh บวกขอบปลอดภัย (แถบสถานะ + ขีดโฮม) จึงเลื่อนได้ หัวหน้าไปซ่อนใต้แถบสถานะ
// Chromium ไม่มีขอบปลอดภัย จึงจำลองด้วย --sat/--sab (ค่าที่แอปใช้แทน env(safe-area-inset-*)) และ padding ของ html แบบเครื่องจริง
test('ขอบปลอดภัยของ iPad (แถบสถานะ 24px · ขีดโฮม 20px): ทุกแท็บในแถบล่างไม่ต้องเลื่อน หัวหน้าไม่อยู่ใต้แถบสถานะ · CSS ไม่ใช้ 100dvh ตรงๆ', async (b, base) => {
  const css = fs.readFileSync(path.join(ROOT, 'css/style.css'), 'utf8').replace(/--vh:calc\(100dvh[^;]*;/, '');
  assert(!/100dvh|100vh/.test(css), 'หน้าที่สูงเต็มจอใช้ var(--vh) (หักแถบสถานะ/ขีดโฮมแล้ว) ไม่ใช้ 100dvh/100vh ตรงๆ');
  for (const vp of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }]) {
    const p = await newPage(b, { viewport: vp }), name = vp.width + '×' + vp.height;
    await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1'); }, SEED);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
    await p.evaluate(() => { const r = document.documentElement.style; r.setProperty('--sat', '24px'); r.setProperty('--sab', '20px'); r.paddingTop = '24px'; r.paddingBottom = '20px'; });
    const nav = await p.evaluate(() => [document.getElementById('nav').offsetHeight, getComputedStyle(document.documentElement).getPropertyValue('--navh')]);
    assert.strictEqual(nav[0], parseFloat(nav[1]) + 20, `${name}: แถบล่างสูง --navh (${nav[1]}) + ขีดโฮม ทุกแท็บเท่ากัน ได้ ${nav[0]}`);
    // วิดีโอเจ้าของ 2026-12-17 (iPad แนวตั้ง เข้าสู่ระบบแล้ว): โปรไฟล์ยังเลื่อนได้ ~20px · เครื่องจริงมีบรรทัด "เวอร์ชัน" (อ่านจากแคช service worker) และตัวหนังสือสูงกว่าเครื่องทดสอบ → หน้าเมนูต้องเหลือที่ว่างอย่างน้อย 24px
    for (const [t, login] of [['home'], ['learn'], ['stats'], ['shop'], ['me'], ['me', 1]]) {
      await p.evaluate(([t, login]) => { if (login) { CS.rt = 'rt'; CS.uid = 'u1'; CS.email = 'someone@gmail.com'; } goTab(t); scrollTo(0, 0); const v = document.getElementById('mnv'); if (v) v.textContent = 'เวอร์ชัน v999'; }, [t, login]); await p.waitForTimeout(150);
      const r = await p.evaluate(() => { const h = document.querySelector('#app h1, #app .htop, #app .nshd'); return { sh: document.scrollingElement.scrollHeight, dh: Math.ceil(document.documentElement.getBoundingClientRect().height), ih: innerHeight, top: h ? h.getBoundingClientRect().top : null }; });
      const what = `${name} ${t}${login ? ' (เข้าสู่ระบบแล้ว)' : ''}`;
      assert(r.sh <= r.ih, `${what}: ไม่ต้องเลื่อนเมื่อมีขอบปลอดภัย (สูง ${r.sh} จอ ${r.ih})`);
      if (t === 'learn' || t === 'me') assert(r.dh <= r.ih - 24, `${what}: เหลือที่ว่างเผื่อเครื่องจริงอย่างน้อย 24px (หน้าสูง ${r.dh} จอ ${r.ih})`);
      assert(r.top == null || r.top >= 24, `${what}: หัวหน้าไม่อยู่ใต้แถบสถานะ (top ${r.top})`);
    }
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
});

// เจ้าของ 2026-12-16 (ภาพยอดเงินมุมขวาบน): "แก้ไขสีของโคบังหน่อย เอาเป็นสีฟ้าก็ได้ จะได้มองแยกจากสีของพลังงานชัดเจน"
test('สีโคบัง: ไอคอนโคบัง (ยอดเงินมุมขวาบน และ .kb-i ทั้งแอป) เป็นสีฟ้า แยกจากสีทองของ Energy ชัด ทั้งโหมดสว่างและมืด', async (b, base) => {
  const p = await fresh(b, base);
  const rgb = c => c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
  for (const th of ['light', 'dark']) {
    await p.evaluate(th => { localStorage.setItem('kn_theme', th); thApply(); goTab('home'); document.body.insertAdjacentHTML('beforeend', '<span id="kbt" class="kb-i">x</span>'); }, th);
    const c = await p.evaluate(() => ({ k: getComputedStyle(document.querySelector('.walb.k .ic2')).color, e: getComputedStyle(document.querySelector('.walb.e .ic2')).color, i: getComputedStyle(document.getElementById('kbt')).color }));
    for (const [w, v] of [['ยอดโคบัง', c.k], ['ไอคอน .kb-i', c.i]]) { const [r, , bl] = rgb(v); assert(bl > r + 60 && bl > 150, `${th} ${w} ต้องเป็นสีฟ้า ได้ ${v}`); }
    const [er, , eb] = rgb(c.e); assert(er > eb + 60, `${th} Energy ยังเป็นสีทอง ${c.e}`);
    await p.evaluate(() => document.getElementById('kbt').remove());
  }
  assert.deepStrictEqual(p.errors, []);
});

// สองโหมด (ปกติ · ปิดอนิเมชันในระบบ) เป็นคนละข้อ: ข้อเดียวยาว 26 วินาทีชิดเวลาหมดเขต 30
const swipeTabs = reduce => async (b, base) => {
  const ctx = await b.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', reducedMotion: reduce ? 'reduce' : 'no-preference' }), p = await ctx.newPage(); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); });
  await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1'); }, SEED);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
  const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const swipe = async (x0, y0, dx, dy = 0) => { await T('touchStart', x0, y0); for (let i = 1; i <= 8; i++) { await T('touchMove', x0 + dx * i / 8, y0 + dy * i / 8); await p.waitForTimeout(16); } await T('touchEnd'); };
  const name = reduce ? 'ปิดอนิเมชัน' : 'ปกติ', tabNow = () => p.evaluate(() => tab), settle = () => p.waitForTimeout(600);
  const at = async sel => { const r = await p.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  let [x, y] = await at('.hpet');
  await swipe(x + 150, y, -300);
  if (!reduce) { await p.waitForTimeout(60); assert.strictEqual(await p.locator('.sw-old').count(), 1, name + ' ระหว่างเปลี่ยนแท็บมีหน้าเก่ากำลังเลื่อนออก'); }
  else assert.strictEqual(await p.locator('.sw-old').count(), 0, name + ' ไม่มีอนิเมชัน');
  await settle();
  assert.strictEqual(await tabNow(), 'learn', name + ' ปัดซ้ายจากหน้าแรก = แท็บเรียน');
  assert.deepStrictEqual(await p.evaluate(() => [document.querySelectorAll('.sw-old').length, document.getElementById('app').style.transform]), [0, ''], name + ' อนิเมชันจบแล้วไม่เหลือค้าง');
  [x, y] = await at('#app'); await swipe(x - 150, y, 300); await settle();
  assert.strictEqual(await tabNow(), 'home', name + ' ปัดขวา = กลับหน้าแรก');
  await swipe(x - 150, y, 300); await settle();
  assert.strictEqual(await tabNow(), 'home', name + ' หน้าแรกปัดขวาต่อไม่ได้ (แท็บแรก)');
  [x, y] = await at('#petcv'); await swipe(x + 100, y, -250); await settle();
  assert.strictEqual(await tabNow(), 'home', name + ' ปัดบนฉากแมวไม่เปลี่ยนแท็บ');
  [x, y] = await at('.hpet'); await swipe(x, y, -120, -400); await settle();
  assert.strictEqual(await tabNow(), 'home', name + ' ปัดแนวตั้งไม่เปลี่ยนแท็บ');
  await p.getByTestId('quest-open').click(); [x, y] = await at('#nav'); await swipe(x + 150, y - 300, -300); await settle();
  assert.strictEqual(await tabNow(), 'home', name + ' มีหน้าต่างเปิดอยู่ไม่เปลี่ยนแท็บ');
  await p.getByTestId('quest-close').click();
  for (const t of ['learn', 'stats', 'shop', 'me']) { [x, y] = await at((await tabNow()) === 'home' ? '.hpet' : '#app'); await swipe(x + 200, y, -300); await settle(); assert.strictEqual(await tabNow(), t, name + ' ปัดซ้ายต่อเนื่อง → ' + t); }
  await swipe(x + 200, y, -300); await settle();
  assert.strictEqual(await tabNow(), 'me', name + ' แท็บสุดท้ายปัดซ้ายต่อไม่ได้');
  await p.evaluate(() => { goTab('learn'); openDs('k'); }); const v = await p.evaluate(() => view);
  [x, y] = await at('#app'); await swipe(x + 200, y, -300); await settle();
  assert.deepStrictEqual(await p.evaluate(() => [tab, view]), ['learn', v], name + ' หน้าเรียนการ์ด/ควิซ/ฝึกเขียนไม่รับการปัด');
  assert.deepStrictEqual(p.errors, []);
  await ctx.close();
};
test('ปัดเปลี่ยนแท็บ: นิ้วปัดซ้าย-ขวาไปแท็บถัดไป/ก่อนหน้าพร้อมอนิเมชันเลื่อนตามกัน · ไม่รับบนฉากแมว หน้าเรียน หน้าต่างที่เปิด ปัดแนวตั้ง · ปิดอนิเมชันในระบบเปลี่ยนทันที', swipeTabs(false));
test('ปัดเปลี่ยนแท็บ (ปิดอนิเมชันในระบบ): เปลี่ยนแท็บทันทีไม่มีหน้าเก่าค้าง · กติกาไม่รับการปัดเหมือนโหมดปกติทุกข้อ', swipeTabs(true));

// เจ้าของส่งวิดีโอ iPad 2026-12-17: "ปรับปรุงความเสถียรของการเลื่อนหน้าจอซ้ายขวา ยังมีความกระตุก องค์ประกอบเลื่อนอยู่" (จอคอมร้านค้าหดตอนเริ่มปัด หน้าแรกขยับก่อนเลื่อนออก)
test('ปัดเปลี่ยนแท็บลื่น: หน้าเก่าที่กำลังเลื่อนออกหน้าตาเหมือนก่อนปัดทุกชิ้น (ขนาดและตำแหน่งในหน้า) · หน้าเก่า/ใหม่เลื่อนด้วยอนิเมชันของเบราว์เซอร์ · ระหว่างเลื่อนและหลังจบหน้าใหม่ไม่ขยับ ไม่ยาวจนเลื่อนได้', async (b, base) => {
  for (const vp of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }]) {
    const p = await newPage(b, { viewport: vp, reduce: false }), nm = vp.width + '×' + vp.height;
    await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1'); }, SEED);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
    const boxes = root => [...root.querySelectorAll('*')].filter(e => e.getClientRects().length && !e.closest('.scb')).slice(0, 80).map(e => { const r = e.getBoundingClientRect(), o = root.getBoundingClientRect(); return [e.tagName, Math.round(r.left - o.left), Math.round(r.top - o.top), Math.round(r.width), Math.round(r.height)].join(' ') });
    const TABS = ['home', 'learn', 'stats', 'shop', 'me']; // .scb = ฟองคำพูดที่ตามแมวในฉาก ขยับเองทุกเฟรม
    for (let i = 0; i < TABS.length; i++) for (const dir of [1, -1]) {
      const j = i + dir; if (j < 0 || j >= TABS.length) continue;
      await p.evaluate(t => goTab(t), TABS[i]); await p.waitForTimeout(250);
      const r = await p.evaluate(async ([dir, boxesSrc]) => {
        const boxes = eval(boxesSrc), app = document.getElementById('app'), before = boxes(app);
        swGo(dir);
        const w = document.querySelector('.sw-old'), old = w && w.firstElementChild, anims = document.getAnimations().filter(a => a.effect && (a.effect.target === w || a.effect.target === app));
        anims.forEach(a => { a.pause(); a.currentTime = 170; });
        const mid = boxes(app), during = old ? boxes(old) : [], sh = document.scrollingElement.scrollHeight;
        const done = Promise.all(anims.map(a => new Promise(f => a.addEventListener('finish', f)))); anims.forEach(a => a.finish()); await done; // เบราว์เซอร์แจ้งว่าจบตอนวาดเฟรมถัดไป เครื่องช้าเฟรมนั้นมาช้ากว่าเวลาที่กะไว้ได้
        return { before, during, anims: anims.length, mid, sh, ih: innerHeight, after: boxes(app), left: document.querySelectorAll('.sw-old').length };
      }, [dir, boxes.toString()]);
      const what = `${nm} ${TABS[i]} → ${TABS[j]}`;
      const diff = r.before.findIndex((x, k) => x !== r.during[k]);
      assert(diff < 0, `${what}: หน้าเก่าระหว่างเลื่อนต้องหน้าตาเดิม ชิ้นที่ ${diff} ก่อน "${r.before[diff]}" ระหว่าง "${r.during[diff]}"`);
      assert.strictEqual(r.anims, 2, what + ': หน้าเก่าและหน้าใหม่เลื่อนด้วยอนิเมชันของเบราว์เซอร์ (ไม่ขยับทีละเฟรมด้วยสคริปต์)');
      const md = r.mid.findIndex((x, k) => x !== r.after[k]);
      assert(md < 0 && r.mid.length === r.after.length, `${what}: หน้าใหม่ระหว่างเลื่อนกับหลังจบหน้าตาเดียวกัน (ไม่ขยับตอนจบ) ชิ้นที่ ${md} ระหว่าง "${r.mid[md]}" หลังจบ "${r.after[md]}"`);
      assert(r.sh <= r.ih, `${what}: ระหว่างเลื่อนหน้าไม่ยาวจนเลื่อนได้ (สูง ${r.sh} จอ ${r.ih})`);
      assert.strictEqual(r.left, 0, what + ': จบแล้วไม่เหลือหน้าเก่า');
    }
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
});

// เจ้าของเลือก 2026-12-16 (docs/PET_PIXEL.md "พื้นหลังทุกหน้า"): ส่งภาพต้นแบบรอบสองแบบห้อง "ขอเอาเป็นฉากหลังอันนี้ ทุกหน้าทุกสถานที่เลย แล้วฟีเจอร์ฤดูร่วงช้าๆ ในกรณีที่อยู่ข้างนอกที่ไม่มีหลังคาบัง ถ้าอยู่ในห้องก็ไม่ต้องมีอนิเมชันร่วง"
test('พื้นหลังทุกหน้า: ผนังลายจุดและแถบพื้นไม้ของห้องแมว (สีจากฉากห้องทั้งสองธีม) ทุกแท็บทุกสถานที่ ติดจอ · แถบเมนูสีการ์ดเดิม · อยู่กลางแจ้งมีของตามฤดูร่วงช้าๆ ไม่เกิน 8 ชิ้น ในร่มไม่มี · ร่วงวันเดียวกับฉาก · ลดการเคลื่อนไหว = ไม่ร่วง', async (b, base) => {
  const IN = ['room', 'cafe', 'classroom', 'konbini', 'station'], OUT = ['garden', 'shrine', 'onsen', 'market', 'tokyo'];
  const p = await fresh(b, base, { viewport: { width: 820, height: 1180 } });
  await p.getByTestId('pet-canvas').waitFor();
  assert.deepStrictEqual([...IN, ...OUT].sort(), [...await p.evaluate(() => PixelCat.places)].sort(), 'ทุกสถานที่ต้องระบุว่าในร่ม (มีหลังคา) หรือกลางแจ้ง');
  const look = (id, se, t = 'learn') => p.evaluate(([id, se, t]) => {
    const T = PixelCat._t; T.setSeason(se); T.setSnow(true);
    const trip = id === 'tokyo'; M.trip = trip ? { to: 'tokyo', d: dstr(new Date()) } : null; // โตเกียวไปได้แค่เที่ยววันเดียว (js/trip.js)
    M.place = { at: trip ? 'room' : id, got: PixelCat.places.filter(x => x !== 'room') };
    if (t === 'card') { openDs('k'); mode = 'card'; go() } else goTab(t);
    const rgb = h => { const n = parseInt(h.slice(1, 7), 16); return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})` };
    const dk = getComputedStyle(document.documentElement).colorScheme.trim() === 'dark', k = PixelCat.roomPal(dk ? 'dark' : 'light');
    const bs = getComputedStyle(document.body, '::before'), as = getComputedStyle(document.body, '::after'), f = document.querySelector('[data-testid=page-fall]'), fs = f && getComputedStyle(f), nav = getComputedStyle(document.getElementById('nav'));
    const sw = document.createElement('div'); sw.className = 'sw-old'; document.body.appendChild(sw); const swBg = getComputedStyle(sw).backgroundColor; sw.remove();
    return { wall: bs.backgroundImage + ' ' + bs.backgroundColor, wallFix: bs.position, wallZ: +bs.zIndex, floor: as.backgroundImage + ' ' + as.backgroundColor, floorFix: as.position,
      w1: rgb(k.wall), w2: rgb(k.wall2), f1: rgb(k.floor), f2: rgb(k.floor2), nav: nav.backgroundImage + ' ' + nav.backgroundColor, card: getComputedStyle(document.documentElement).getPropertyValue('--card').trim(), swBg,
      fall: f ? f.querySelectorAll('i').length : 0, fallZ: fs ? +fs.zIndex : null, fallPe: fs ? fs.pointerEvents : null, fallFix: fs ? fs.position : null, fallHtml: f ? f.innerHTML.toLowerCase() : '' };
  }, [id, se, t]);
  for (const dk of [false, true]) {
    if (dk) await p.evaluate(() => thSet('dark'));
    const walls = new Set();
    for (const id of [...IN, ...OUT]) {
      const r = await look(id, 'spring'), nm = (dk ? 'มืด ' : 'สว่าง ') + id;
      assert(r.wallFix === 'fixed' && r.wallZ < 0 && r.floorFix === 'fixed', nm + ' ผนังและพื้นติดจออยู่หลังเนื้อหา (iPad ไม่รองรับ background-attachment:fixed) ' + JSON.stringify([r.wallFix, r.wallZ, r.floorFix]));
      assert(r.wall.includes(r.w1) && r.wall.includes(r.w2), nm + ' ผนังลายจุดสีผนังห้อง ' + r.wall + ' · ' + r.w1 + ' ' + r.w2);
      assert(r.floor.includes(r.f1) && r.floor.includes(r.f2), nm + ' แถบพื้นไม้สีพื้นห้อง ' + r.floor);
      assert(!r.nav.includes('gradient'), nm + ' แถบเมนูไม่ใช่ลายไม้ ' + r.nav);
      assert.strictEqual(r.swBg, 'rgba(0, 0, 0, 0)', nm + ' ระหว่างปัดเปลี่ยนแท็บหน้าโปร่งใส เห็นผนังเดิม');
      if (OUT.includes(id)) assert(r.fall >= 3 && r.fall <= 8 && r.fallZ < 0 && r.fallPe === 'none' && r.fallFix === 'fixed', nm + ' กลางแจ้งมีของร่วงไม่กี่ชิ้น อยู่หลังเนื้อหา แตะทะลุ ' + JSON.stringify([r.fall, r.fallZ, r.fallPe, r.fallFix]));
      else assert.strictEqual(r.fall, 0, nm + ' ในร่มไม่มีของร่วง');
      if (OUT.includes(id)) assert(r.fallHtml.includes(dk ? '#b98399' : '#f7c4d2'), nm + ' กลีบซากุระสีเดียวกับที่ร่วงในฉาก');
      walls.add(r.wall + r.floor);
      if (id === 'room' || id === 'garden') { await p.waitForTimeout(400); await snap(p, (dk ? 'dark-' : 'light-') + id, { animations: true }) }
    }
    assert.strictEqual(walls.size, 1, (dk ? 'มืด' : 'สว่าง') + ' ทุกสถานที่ฉากหลังเดียวกัน');
  }
  await p.evaluate(() => thSet('light'));
  const tabs = new Set();
  for (const t of ['home', 'learn', 'card', 'stats', 'shop', 'me']) { const r = await look('garden', 'autumn', t); tabs.add(r.wall + r.floor + r.fall); await p.waitForTimeout(400); await snap(p, 'tab-' + t, { animations: true }) }
  assert.strictEqual(tabs.size, 1, 'ทุกแท็บรวมร้านค้าฉากหลังเดียวกัน ' + [...tabs].join(' | '));
  const au = await look('garden', 'autumn');
  assert(au.fall > 0 && au.fallHtml.includes('#e8735a'), 'ใบไม้ร่วงสีเดียวกับฉาก');
  assert.strictEqual((await look('garden', 'summer')).fall, 0, 'หน้าร้อนไม่มีของร่วง (ฉากก็ไม่มี)');
  assert((await look('garden', 'winter')).fall > 0, 'วันหิมะตกมีหิมะร่วง');
  assert.strictEqual(await p.evaluate(() => { PixelCat._t.setSnow(false); render(); return document.querySelectorAll('[data-testid=page-fall] i').length }), 0, 'หน้าหนาววันที่ฉากไม่มีหิมะ หน้าอื่นก็ไม่มี');
  assert.deepStrictEqual(p.errors, []);
  await p.context().close();
  const q = await newPage(b, { reduce: true }); await q.addInitScript(s => { if (!localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify(s)) }, SEED); await q.goto(base); await q.waitForFunction(() => window.PixelCat);
  const rm = await q.evaluate(() => { PixelCat._t.setSeason('spring'); M.place = { at: 'garden', got: [] }; goTab('learn'); return { fall: document.querySelectorAll('[data-testid=page-fall] i').length, wall: getComputedStyle(document.body, '::before').position } });
  assert.deepStrictEqual(rm, { fall: 0, wall: 'fixed' }, 'ลดการเคลื่อนไหว = มีฉากหลัง แต่ไม่มีของร่วง');
  await q.context().close();
});

// เจ้าของสั่ง 2026-12-16: "ทำอนิเมชั่นปิดสมุดเควสตอนกดปิดหน้าต่างเควสด้วยดีกว่า" (กลับด้านของตอนเปิด v254) · 2026-12-17: "ตอนปิดแล้วเอากลับไปทางไอคอนสมุดเควสดีกว่า" · "ทำตอนปิดให้เร็วกว่านี้หน่อย"
const questPrep = async (p, base) => { await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } }); await p.goto(base); await p.getByTestId('pet-canvas').waitFor() };
const questShut = vp => async (b, base) => {
  const open = async p => { await p.getByTestId('quest-open').click(); await p.locator('[data-testid=quest-dlg]:not([data-anim])').waitFor() };
  // ปิดแล้ววัด: ทันทีหลังกด · หยุดทุกอนิเมชันที่ 0.24 วิ (ปกพลิกปิดแล้ว) วัดสมุดปิด · 0.42 วิ (ใกล้จบ) วัดว่าอยู่ที่ไอคอน · เล่นต่อจนภาพหาย
  // ms = เวลาที่แอปตั้งไว้ให้ภาพหาย (ตัวจับเวลาที่เอาภาพออกจริง) · anim = จุดจบของอนิเมชันที่ยาวสุดในภาพ · ไม่ขึ้นกับความเร็วเครื่อง
  const shut = (p, how) => p.evaluate(how => new Promise(res => {
    const later = window.setTimeout, timers = []; window.setTimeout = (fn, ms, ...a) => later(() => { const on = w0 && w0.isConnected; fn(...a); if (on && !w0.isConnected) timers.push(ms) }, ms); let w0 = null;
    const d = document.querySelector('[data-testid=quest-dlg]'), cov = d.closest('.cov');
    if (how === 'x') d.querySelector('[data-testid=quest-close]').click(); else if (how === 'bg') cov.dispatchEvent(new MouseEvent('click', { bubbles: true })); else cov.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    window.setTimeout = later; const w = w0 = document.querySelector('.qbk-cls'), out = { real: document.querySelectorAll('[data-testid=quest-dlg]').length, fly: !!w };
    if (!w) return res(out);
    out.hidden = w.getAttribute('aria-hidden'); out.pe = getComputedStyle(w).pointerEvents; out.tids = w.querySelectorAll('[data-testid]').length; out.lid = !!w.querySelector('.qbk-lid');
    out.reopen = !!(qbOpen(), document.querySelector('[data-testid=quest-dlg]')); document.querySelector('[data-testid=quest-dlg]').closest('.cov').remove();
    out.anim = Math.max(...w.getAnimations({ subtree: true }).map(a => a.effect.getComputedTiming().endTime));
    const as = document.getAnimations(); as.forEach(a => { a.pause(); a.currentTime = 240 });
    const lb = w.querySelector('.qbk-lid').getBoundingClientRect(), pb = w.querySelector('.qbk-pg').getBoundingClientRect();
    out.closed = { x: Math.round(lb.x + lb.width / 2 - innerWidth / 2), w: +(lb.width / pb.width).toFixed(2) };
    as.forEach(a => { a.currentTime = 420 }); // ใกล้จบ: สมุดย่อลงไปอยู่ที่ไอคอนสมุดเควส
    const cb = w.querySelector('.cdl').getBoundingClientRect(), ib = document.querySelector('[data-testid=quest-open]').getBoundingClientRect();
    out.icon = { d: Math.round(Math.hypot(cb.x + cb.width / 2 - ib.x - ib.width / 2, cb.y + cb.height / 2 - ib.y - ib.height / 2)), w: Math.round(cb.width), iw: Math.round(ib.width) };
    as.forEach(a => { a.currentTime = 240 }); as.forEach(a => a.play());
    let n = 0; const iv = setInterval(() => { out.gone = !w.isConnected; if (out.gone || ++n > 300) { clearInterval(iv); out.ms = timers[0]; res(out) } }, 10);
  }), how);
  const p = await newPage(b, { viewport: vp }), nm = vp.width + '×' + vp.height; await questPrep(p, base);
  for (const how of ['x', 'bg', 'esc']) {
    await open(p);
    const r = await shut(p, how), n2 = nm + ' ' + how;
    assert(r.real === 0 && r.fly, n2 + ' สมุดจริงหายทันที เหลือภาพกำลังปิด ' + JSON.stringify(r));
    assert(r.hidden === 'true' && r.pe === 'none' && r.tids === 0 && r.lid, n2 + ' ภาพปิดกดทะลุ ไม่มี testid ซ้ำ มีปก ' + JSON.stringify(r));
    assert(r.reopen, n2 + ' ระหว่างภาพกำลังปิดเปิดสมุดใหม่ได้');
    if (vp.width >= 720) assert(Math.abs(r.closed.x) < 12 && Math.abs(r.closed.w - 1) < .05, n2 + ' ปกพลิกกลับแล้วสมุดปิดอยู่กลางจอ ' + JSON.stringify(r.closed));
    assert(r.icon.d < 40 && r.icon.w < r.icon.iw * 3, n2 + ' ตอนจบสมุดย่อกลับไปที่ไอคอนสมุดเควส ' + JSON.stringify(r.icon));
    assert(r.gone, n2 + ' ภาพกำลังปิดต้องหายไปจริง'); assert(r.ms >= 300 && r.ms <= 500 && r.anim <= r.ms, n2 + ' ปิดเสร็จภายใน 0.5 วิ (เจ้าของขอเร็วขึ้นจาก 0.64) และอนิเมชันจบก่อนภาพหาย · ' + r.ms + ' ms อนิเมชัน ' + r.anim + ' ms');
  }
  await open(p);
  await p.evaluate(() => { document.querySelector('[data-testid=quest-close]').click(); document.getAnimations().forEach(a => { a.pause(); a.currentTime = 130 }) });
  await snap(p, `${vp.width}x${vp.height}-closing`, { animations: true });
  await p.evaluate(() => document.getAnimations().forEach(a => a.play())); await p.waitForFunction(() => !document.querySelector('.qbk-cls'));
  assert.deepStrictEqual(p.errors, []);
};
test('สมุดเควสปิด (iPad แนวตั้ง): กดริบบิ้น แตะพื้นหลัง หรือ Esc แล้วสมุดจริงหายทันที (เปิดใหม่/กดอย่างอื่นได้เลย) แต่เห็นภาพปกพลิกกลับปิด สมุดเลื่อนกลางจอแล้วย่อกลับเข้าไอคอนสมุดเควส เสร็จภายใน 0.5 วิ', questShut({ width: 820, height: 1180 }));
test('สมุดเควสปิด (iPad แนวนอน): กดริบบิ้น แตะพื้นหลัง หรือ Esc แล้วสมุดจริงหายทันที (เปิดใหม่/กดอย่างอื่นได้เลย) แต่เห็นภาพปกพลิกกลับปิด สมุดเลื่อนกลางจอแล้วย่อกลับเข้าไอคอนสมุดเควส เสร็จภายใน 0.5 วิ', questShut({ width: 1180, height: 820 }));
test('สมุดเควสปิด (iPhone): กดริบบิ้น แตะพื้นหลัง หรือ Esc แล้วสมุดจริงหายทันที (เปิดใหม่/กดอย่างอื่นได้เลย) แต่เห็นภาพปกพลิกกลับปิด สมุดเลื่อนกลางจอแล้วย่อกลับเข้าไอคอนสมุดเควส เสร็จภายใน 0.5 วิ', questShut({ width: 390, height: 844 }));
test('สมุดเควสปิด (ปิดอนิเมชันในระบบ): ปิดทันทีไม่มีภาพ', async (b, base) => {
  const q = await newPage(b, { reduce: true }); await questPrep(q, base);
  await q.getByTestId('quest-open').click(); await q.getByTestId('quest-dlg').waitFor();
  const r = await q.evaluate(() => { document.querySelector('[data-testid=quest-close]').click(); return [document.querySelectorAll('[data-testid=quest-dlg]').length, document.querySelectorAll('.qbk-cls').length] });
  assert.deepStrictEqual(r, [0, 0], 'ลดการเคลื่อนไหว = ปิดทันทีไม่มีภาพ');
  await q.context().close();
});

// เจ้าของเลือกแบบ ค "แผนที่พับ" 2026-12-17 (หน้าเทียบ https://claude.ai/artifact/Qb1euAeymp9bp2GAnAVXK6) แล้วสั่ง: "เอาชื่อสถานที่ออก ขยายขนาดแผนที่ให้เต็มหน้าต่างเลย สามารถวาดเพิ่มได้ แต่ยังคงให้สามารถเลื่อนฉากบนแผนที่ได้อยู่"
test('แผนที่เมืองแบบแผนที่พับ: กรอบหนังมุมทอง หัว "แผนที่เมือง" อ่านง่าย ริบบิ้นปิด ไม่มีแถบรายชื่อ · แผนที่เต็มหน้าต่าง (iPad แนวตั้ง แนวนอน iPhone) ใหญ่กว่าเดิม · ชานเมืองวาดต่อสองข้าง ถนนรางรถไฟวิ่งถึงขอบ · เลื่อนได้ทั้งแนวตั้งแนวนอน · เปิดกางจากตั๋วไม่เกิน 0.8 วิ ปิดพับลอยกลับเข้าตั๋วไม่เกิน 0.5 วิ · ลดการเคลื่อนไหว = ไม่มีอนิเมชัน', async (b, base) => {
  const seed = { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } };
  const prep = async p => { await p.clock.setFixedTime(new Date('2026-05-12T12:00:00')); await p.addInitScript(TIMED); await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed); await p.goto(base); await p.getByTestId('pet-canvas').waitFor() };
  const lum = c => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b };
  // เปิด: หยุดอนิเมชันที่ 0 วิ (ส่วนที่เห็นต้องอยู่ที่ตั๋ว) · 0.3 วิ (กำลังกาง มีฝาพับ) · เล่นต่อจนฝาพับหาย
  const opening = p => p.evaluate(async () => {
    let d = null; const tk = document.querySelector('.scgo').getBoundingClientRect(), t = window.__timed(() => { document.querySelector('.scgo').click(); d = document.querySelector('[data-testid=map-dlg]') }, () => !!d && (!!d.querySelector('.tmf') || !!d.dataset.anim));
    const out = { as: document.getAnimations().length }; if (!out.as) return out; out.len = t.anim(d); out.cv = t.cv;
    const as = document.getAnimations(); as.forEach(a => { a.pause(); a.currentTime = 0 });
    const r = d.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(d).transform), q = m.transformPoint(new DOMPoint(-d.offsetWidth / 4, -d.offsetHeight / 4));
    out.start = Math.round(Math.hypot(r.left + r.width / 2 - m.e + q.x - tk.left - tk.width / 2, r.top + r.height / 2 - m.f + q.y - tk.top - tk.height / 2));
    as.forEach(a => { a.currentTime = 300 }); out.flaps = d.querySelectorAll('.tmf').length;
    as.forEach(a => a.play()); out.ended = await t.end(); out.ms = t.ms; return out });
  const closing = (p, how) => p.evaluate(async how => {
    const d = document.querySelector('[data-testid=map-dlg]'), cov = d.closest('.cov'), t = window.__timed(() => { if (how === 'x') d.querySelector('[data-testid=map-close]').click(); else cov.dispatchEvent(new MouseEvent('click', { bubbles: true })) }, () => !!document.querySelector('.tmg'));
    const w = document.querySelector('.tmg'), out = { real: document.querySelectorAll('[data-testid=map-dlg]').length, fly: !!w }; if (!w) return out; out.len = t.anim(w);
    out.hidden = w.getAttribute('aria-hidden'); out.pe = getComputedStyle(w).pointerEvents; out.tids = w.querySelectorAll('[data-testid],[data-p],[data-s]').length + (w.inert ? 0 : 1);
    const as = document.getAnimations(); as.forEach(a => { a.pause(); a.currentTime = 420 });
    const c = w.querySelector('.cdl'), m = new DOMMatrix(getComputedStyle(c).transform), tk = document.querySelector('.scgo').getBoundingClientRect(), W = c.offsetWidth, H = c.offsetHeight;
    const q = m.transformPoint(new DOMPoint(-W / 4, -H / 4)), cx = c.offsetLeft + W / 2 + q.x, cy = c.offsetTop + H / 2 + q.y; out.end = Math.round(Math.hypot(cx - tk.left - tk.width / 2, cy - tk.top - tk.height / 2)); out.endW = Math.round(m.a * W / 2);
    as.forEach(a => a.play()); out.ended = await t.end(); out.ms = t.ms; return out }, how);
  for (const vp of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }, { width: 390, height: 844 }]) {
    const p = await newPage(b, { viewport: vp }), nm = vp.width + '×' + vp.height, ipad = vp.width >= 800; await prep(p); await p.waitForTimeout(800); // ผู้ใช้เห็นหน้าห้องก่อนแตะตั๋ว · แผนที่วาดเก็บไว้ล่วงหน้าตอนหน้าว่าง (placeWarm)
    await p.evaluate(() => new Promise(ok => requestIdleCallback(() => ok()))); // งานวาดล่วงหน้าจองคิวไว้ก่อน จึงเสร็จก่อนคิวนี้
    const op = await opening(p);
    assert(op.as > 0 && op.start < 30, nm + ' เปิดแล้วแผ่นพับเริ่มจากตั๋ว ' + JSON.stringify(op));
    assert.strictEqual(op.flaps, 2, nm + ' ระหว่างกางมีฝาพับขวาและล่าง');
    assert.strictEqual(op.cv, 0, nm + ' แผนที่ต้องวาดไว้ล่วงหน้าก่อนแตะตั๋ว ไม่งั้นแตะแล้วค้าง (placeWarm ใน js/place.js)');
    assert(op.ended && op.ms > 0 && op.ms <= 800 && op.len <= op.ms, nm + ' กางเสร็จภายใน 0.8 วิ · ' + JSON.stringify([op.ended, op.ms, op.len]));
    const g = await p.evaluate(() => { const T = TownMap, d = document.querySelector('[data-testid=map-dlg]'), w = d.querySelector('.tmw'), c = d.querySelector('.tmc'), o = d.querySelector('canvas.tmo'), cv = d.querySelector('canvas'), cr = c.getBoundingClientRect(), vr = cv.getBoundingClientRect(), dr = d.getBoundingClientRect(), Z = vr.width / T.W;
      const names = PLACES.map(q => q.map && (q.map.n || q.n)).filter(Boolean), rest = d.cloneNode(true); rest.querySelector('.tmc').remove(); rest.querySelectorAll('.tmi').forEach(e => e.remove());
      const x = o.getContext('2d'), col = (cx, y0, y1) => { const s = new Set(), D = x.getImageData(cx, y0, 1, y1 - y0).data; for (let i = 0; i < D.length; i += 4) s.add(D[i] + ',' + D[i + 1] + ',' + D[i + 2]); return s };
      const rail = cx => [...col(cx, 140, 190)].includes('111,106,115'), side = (x0, x1) => { const s = new Set(); for (let cx = x0; cx < x1; cx += 4) col(cx, 0, T.H).forEach(v => s.add(v)); return s.size };
      const h2 = d.querySelector('h2'), bg = getComputedStyle(d).backgroundColor;
      w.scrollLeft = 0; w.scrollTop = 0; const s0 = [w.scrollLeft, w.scrollTop]; w.scrollLeft = 40; w.scrollTop = 40; const s1 = [w.scrollLeft, w.scrollTop];
      return { vw: innerWidth, vh: innerHeight, dw: dr.width, dh: dr.height, cw: w.clientWidth, ch: w.clientHeight, ww: cr.width, wh: cr.height, Z, oW: o.width, oH: o.height, WW: T.WW, W: T.W, EX: T.EX, off: vr.left - cr.left, ow: o.getBoundingClientRect().width,
        names: names.filter(n => rest.textContent.includes(n)), h2: h2.textContent.trim(), fg: getComputedStyle(h2).color, bg, rib: !!d.querySelector('[data-testid=map-close][data-x]'), btns: d.querySelectorAll(':scope > .btns').length,
        bd: getComputedStyle(c).borderTopWidth, pad: getComputedStyle(c).paddingLeft, railL: rail(0), railR: rail(T.WW - 1), left: side(0, T.EX), right: side(T.EX + T.W, T.WW), s0, s1 } });
    assert(g.dw >= Math.min(g.vw - 32, 1100) - 2 && g.dh >= Math.min(g.vh - 32, 1000) - 2, nm + ' หน้าต่างแผนที่ใหญ่เกือบเต็มจอ ' + JSON.stringify([g.dw, g.dh]));
    assert(g.cw >= g.dw - 60 && g.ch >= g.dh - 100, nm + ' ผืนแผนที่เต็มหน้าต่าง (เหลือแค่กรอบกับหัว) ' + JSON.stringify([g.cw, g.ch, g.dw, g.dh]));
    assert(g.ww >= g.cw && g.wh >= g.ch, nm + ' ภาพแผนที่คลุมทั้งช่อง ไม่มีที่ว่าง ' + JSON.stringify([g.ww, g.wh, g.cw, g.ch]));
    assert(g.Z >= (ipad ? 3.5 : 2), nm + ' แผนที่ใหญ่ขึ้น (เดิม 2.5 เท่า) ' + g.Z);
    assert.deepStrictEqual(g.s1.map((v, i) => v > g.s0[i]), [true, true], nm + ' เลื่อนแผนที่ได้ทั้งแนวนอนและแนวตั้ง');
    assert(g.WW > g.W && g.oW === g.WW && g.oH === 340 && Math.abs(g.ow - g.WW * g.Z) < 1 && Math.abs(g.off - g.EX * g.Z) < 1, nm + ' ชานเมืองเป็นผืนกว้างกว่าเมือง เมืองเดิมอยู่ตรงกลาง (ผืนแรกยังเป็นเมือง) ' + JSON.stringify([g.oW, g.WW, g.ow, g.off, g.EX, g.Z]));
    assert(g.left > 40 && g.right > 40, nm + ' วาดชานเมืองทั้งสองข้าง ' + JSON.stringify([g.left, g.right]));
    assert(g.railL && g.railR, nm + ' รางรถไฟวิ่งต่อถึงขอบซ้ายและขวาของผืน');
    assert.deepStrictEqual(g.names, [], nm + ' ไม่มีแถบรายชื่อสถานที่นอกแผนที่');
    assert(g.h2 === 'แผนที่เมือง' && g.rib && g.btns === 0, nm + ' หัว "แผนที่เมือง" ปิดด้วยริบบิ้น ไม่มีปุ่มปิดด้านล่าง ' + JSON.stringify([g.h2, g.rib, g.btns]));
    const cr = (Math.max(lum(g.fg), lum(g.bg)) + .05) / (Math.min(lum(g.fg), lum(g.bg)) + .05);
    assert(cr >= 7, nm + ' หัวบนหนังลายอ่านง่าย contrast ≥ 7 · ' + cr.toFixed(2) + ' ' + g.fg + ' / ' + g.bg);
    assert(g.bd === '0px' && g.pad === '0px', nm + ' กล่องแผนที่ไม่โดนสไตล์ปุ่มชิป .tmc (ขอบมน ช่องว่าง) ' + g.bd + ' ' + g.pad);
    if (vp.width === 820) await snap(p, 'map-fold-port'); if (vp.width === 1180) await snap(p, 'map-fold-land');
    for (const how of ['x', 'bg']) {
      if (how === 'bg') { await opening(p) }
      const r = await closing(p, how), n2 = nm + ' ' + how;
      assert(r.real === 0 && r.fly && r.hidden === 'true' && r.pe === 'none' && r.tids === 0, n2 + ' แผนที่จริงหายทันที ภาพกำลังพับกดทะลุ ไม่มี testid ซ้ำ ' + JSON.stringify(r));
      assert(r.end < 40, n2 + ' ตอนจบแผ่นพับลอยไปที่ตั๋ว ' + JSON.stringify(r));
      assert(r.ended && r.ms >= 300 && r.ms <= 500 && r.len <= r.ms, n2 + ' พับปิดเสร็จภายใน 0.5 วิ · ' + JSON.stringify([r.ended, r.ms, r.len]));
    }
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
  const q = await newPage(b, { reduce: true }); await prep(q);
  const r = await q.evaluate(() => { document.querySelector('.scgo').click(); const n = document.getAnimations().length, d = document.querySelector('[data-testid=map-dlg]'), ok = !!d; d.querySelector('[data-testid=map-close]').click(); return [ok, n, document.querySelectorAll('[data-testid=map-dlg]').length, document.querySelectorAll('.tmg').length] });
  assert.deepStrictEqual(r, [true, 0, 0, 0], 'ลดการเคลื่อนไหว = เปิดปิดทันทีไม่มีภาพ');
  await q.context().close();
});

// เก็บตกแผนที่แผ่นพับ (เจ้าของสั่ง 2026-12-17 "ตรวจสอบและเก็บตกรายละเอียดเกี่ยวกับ UI และอนิเมชั่นอย่างละเอียดอีกที")
// รอยต่อระหว่างช่วงพับต้องไม่กระโดด: ภาพก่อน/หลังเปลี่ยนช่วง 10–20 ms ต่างกันเฉลี่ยไม่เกิน 8 (0–255 · ภาพนิ่งเฉยๆ ต่างกัน ~0.1)
test('แผนที่แผ่นพับต่อเนื่อง: ฝาขวากางจบเป็นหนังต่อกับฝาล่าง · ฝาล่างด้านในเป็นแผนที่จริง (กางจบ/เริ่มพับไม่เปลี่ยนเป็นกระดาษเปล่า) · พับฝาขวาแล้วฝาล่างยังพับค้าง · Esc ปิดแบบพับ โฟกัสเข้าหน้าต่างแล้วกลับตั๋ว · เดินทางซูมจบที่ครึ่งเท่าพอดี', async (b, base) => {
  const seed = { ...SEED, tips: { room: 1 }, place: { at: 'room', got: ['garden', 'cafe', 'station'] }, pet: { ...SEED.pet, tip: { carry: 1 } } };
  const diff = (p, x, y) => p.evaluate(async ([a, c]) => { const ld = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s }); const [A, C] = await Promise.all([ld(a), ld(c)]);
    const px = i => { const v = document.createElement('canvas'); v.width = i.width >> 2; v.height = i.height >> 2; const g = v.getContext('2d'); g.drawImage(i, 0, 0, v.width, v.height); return g.getImageData(0, 0, v.width, v.height).data };
    const P = px(A), R = px(C); let s = 0; for (let k = 0; k < P.length; k += 4) s += Math.abs(P[k] - R[k]) + Math.abs(P[k + 1] - R[k + 1]) + Math.abs(P[k + 2] - R[k + 2]); return Math.round(s / (P.length / 4 * 3) * 10) / 10 }, [x.toString('base64'), y.toString('base64')]);
  for (const vp of [{ width: 820, height: 1180 }, { width: 390, height: 844 }]) {
    const nm = vp.width + '×' + vp.height, p = await newPage(b, { viewport: vp, clock: new Date('2026-05-12T12:00:00').getTime() });
    await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.waitForTimeout(800); await p.clock.pauseAt(await p.evaluate(() => Date.now() + 200));
    let now = 0; const at = async t => { if (t > now) await p.clock.runFor(t - now); now = Math.max(now, t); await p.evaluate(t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t }), t); await p.waitForTimeout(30) };
    const shot = (r, q) => p.screenshot({ clip: { x: r.x + q[0] * r.w, y: r.y + q[1] * r.h, width: q[2] * r.w, height: q[3] * r.h } });
    const TR = [.5, 0, .5, .5], BOT = [0, .5, 1, .5], TL = [0, 0, .5, .5], j = {};
    await p.evaluate(() => { document.querySelector('.scgo').click(); document.getAnimations().forEach(a => a.pause()) });
    const r = await p.evaluate(() => { const d = document.querySelector('[data-testid=map-dlg]'); return { x: d.offsetLeft, y: d.offsetTop, w: d.offsetWidth, h: d.offsetHeight } });
    await at(390); const a1 = await shot(r, TR); await at(410); j.openRight = await diff(p, a1, await shot(r, TR));
    await at(630); const a2 = await shot(r, BOT); await snap(p, nm + '-ฝาล่างก่อนกางจบ', { animations: true }); await at(700); j.openEnd = await diff(p, a2, await shot(r, BOT));
    await p.evaluate(() => document.getAnimations().forEach(a => a.play())); await p.clock.runFor(300); now = 0; await p.waitForTimeout(100);
    const focus = await p.evaluate(() => !!document.activeElement.closest('[data-testid=map-dlg]'));
    const flat = await shot(r, BOT);
    await p.evaluate(() => { document.querySelector('[data-testid=map-close]').click(); document.getAnimations().forEach(a => a.pause()) });
    await at(10); j.closeStart = await diff(p, flat, await shot(r, BOT));
    await at(120); const c1 = await shot(r, TL); await at(150); j.closeFold = await diff(p, c1, await shot(r, TL)); await snap(p, nm + '-พับฝาขวา', { animations: true });
    await p.evaluate(() => document.getAnimations().forEach(a => a.play())); await p.clock.runFor(700); await p.waitForTimeout(100);
    assert(Object.values(j).every(v => v <= 8), nm + ' ภาพไม่กระโดดตอนเปลี่ยนช่วงพับ ' + JSON.stringify(j));
    assert(focus, nm + ' เปิดแล้วโฟกัสอยู่ในหน้าต่างแผนที่');
    // Esc ปิดแบบพับกลับเข้าตั๋ว · โฟกัสกลับที่ตั๋ว
    await p.locator('.scgo').click(); await p.clock.runFor(800); await p.waitForTimeout(50);
    await p.keyboard.press('Escape'); const esc = await p.evaluate(() => [document.querySelectorAll('[data-testid=map-dlg]').length, !!document.querySelector('.tmg')]);
    await p.clock.runFor(700); await p.waitForTimeout(50);
    assert.deepStrictEqual([...esc, await p.evaluate(() => document.activeElement.classList.contains('scgo'))], [0, true, true], nm + ' Esc ปิดแผนที่ (พับกลับ) แล้วโฟกัสกลับที่ตั๋ว');
    // เดินทาง: ซูมค่อยๆ เข้าแล้วหยุดที่ครึ่งเท่าพอดี (iPad จอ 2 เท่า = พิกเซลจอเต็มเม็ด ไม่ค้างที่ 4.49)
    await p.locator('.scgo').click(); await p.clock.runFor(800); await p.locator('.tmp[data-p=garden]').click(); await p.locator('.tmi .go').click(); await p.clock.runFor(1500); await p.waitForTimeout(50);
    const z = await p.evaluate(() => document.querySelector('.tmc canvas').getBoundingClientRect().width / TownMap.W);
    assert(Number.isInteger(Math.round(z * 1000) / 500), nm + ' ระหว่างเดินทางซูมหยุดที่ครึ่งเท่าพอดี ' + z);
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

// หมุน iPad ตอนเปิดแผนที่: ซูมใหม่ตามช่อง แต่ส่วนที่ดูอยู่ไม่หลุด (ชิดขอบไหนก็ชิดขอบนั้น ไม่งั้นจุดกลางเดิม) · แมวที่เห็นอยู่ยังเห็น
test('แผนที่หมุนจอ: เปิดแผนที่แล้วหมุน iPad แนวตั้ง ↔ แนวนอน แมวยังอยู่ในช่อง · เลื่อนไปดูจุดอื่นแล้วหมุน จุดกลางเดิมยังอยู่กลาง', async (b, base) => {
  const p = await newPage(b, { viewport: { width: 820, height: 1180 } });
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } });
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.locator('.scgo').click(); await p.waitForTimeout(900);
  const cat = () => p.evaluate(() => { const w = document.querySelector('.tmw'), q = PLACES.find(x => x.id === 'room').map.cat, Z = document.querySelector('.tmc canvas').getBoundingClientRect().width / TownMap.W, x = (q[0] + TownMap.EX) * Z - w.scrollLeft, y = q[1] * Z - w.scrollTop;
    return x >= 20 && y >= 20 && x <= w.clientWidth - 20 && y <= w.clientHeight - 20 });
  const seen = [await cat()];
  for (const vp of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 1180, height: 820 }]) { await p.setViewportSize(vp); await p.waitForTimeout(300); seen.push(await cat()) }
  await snap(p, 'หมุนแล้วแมวยังอยู่');
  assert.deepStrictEqual(seen, [true, true, true, true], 'แมวอยู่ในช่องก่อน/หลังหมุนทุกครั้ง');
  const mid = () => p.evaluate(() => { const w = document.querySelector('.tmw'), Z = document.querySelector('.tmc canvas').getBoundingClientRect().width / TownMap.W; return [(w.scrollLeft + w.clientWidth / 2) / Z, (w.scrollTop + w.clientHeight / 2) / Z] });
  await p.evaluate(() => { const w = document.querySelector('.tmw'); w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2; w.scrollTop = (w.scrollHeight - w.clientHeight) / 3 }); await p.waitForTimeout(100);
  const m0 = await mid(); await p.setViewportSize({ width: 820, height: 1180 }); await p.waitForTimeout(300); const m1 = await mid();
  assert(Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) < 3, 'จุดกลางที่ดูอยู่ไม่เลื่อนหลังหมุน ' + JSON.stringify([m0, m1]));
  assert.deepStrictEqual(p.errors, []);
});

// ริบบิ้นปิด (สมุดเควส · แผนที่) ภาพกว้าง 40 px แต่พื้นที่แตะต้องกว้างอย่างน้อย 44 px ตามขั้นต่ำของ iPad
test('ริบบิ้นปิดแตะง่าย: พื้นที่แตะของริบบิ้นปิดสมุดเควสและแผนที่กว้าง ≥ 44 px สูง ≥ 44 px', async (b, base) => {
  const p = await newPage(b, { viewport: { width: 820, height: 1180 } });
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } });
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
  const hit = tid => p.evaluate(tid => { const e = document.querySelector(`[data-testid=${tid}]`), r = e.getBoundingClientRect(), cy = r.top + 30, cx = r.left + r.width / 2, on = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)) };
    let l = cx, rr = cx; while (on(l - 1, cy) && l > r.left - 30) l--; while (on(rr + 1, cy) && rr < r.right + 30) rr++; let tp = cy, bt = cy; while (on(cx, tp - 1) && tp > r.top - 30) tp--; while (on(cx, bt + 1) && bt < r.bottom + 30) bt++; return [rr - l + 1, bt - tp + 1] }, tid);
  await p.getByTestId('quest-open').click(); await p.getByTestId('quest-dlg').waitFor(); await p.waitForTimeout(1000); const q = await hit('quest-close'); await p.getByTestId('quest-close').click(); await p.waitForTimeout(700);
  await p.locator('.scgo').click(); await p.waitForTimeout(900); const m = await hit('map-close');
  assert(q[0] >= 44 && q[1] >= 44 && m[0] >= 44 && m[1] >= 44, 'พื้นที่แตะริบบิ้น สมุดเควส ' + q + ' · แผนที่ ' + m);
  assert.deepStrictEqual(p.errors, []);
});

// หน้าต่างกลางจอทุกบานที่สร้างด้วย openDlg: ใช้คีย์บอร์ด/VoiceOver ได้ (เจ้าของอนุมัติข้อเสนอ 2026-12-17 "ทำการปรับปรุงทั้งหมด")
test('หน้าต่างกลางจอทุกบาน: เปิดแล้วโฟกัสเข้าหน้าต่าง · Tab/Shift+Tab วนอยู่ในหน้าต่างไม่หลุดไปหน้าหลัง · Esc ปิด · ปิดแล้วโฟกัสกลับปุ่มที่เปิด (สมุดเควส · แก้ชื่อ)', async (b, base) => {
  const p = await newPage(b, { viewport: { width: 820, height: 1180 } });
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } });
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
  const inDlg = () => p.evaluate(() => { const e = document.activeElement, c = [...document.querySelectorAll('.cov')].pop(); return !!(e && c && c.contains(e)) });
  const cycle = async () => { const r = []; for (let i = 0; i < 25; i++) { await p.keyboard.press('Tab'); r.push(await inDlg()) } for (let i = 0; i < 25; i++) { await p.keyboard.press('Shift+Tab'); r.push(await inDlg()) } return r.every(Boolean) };
  await p.getByTestId('quest-open').focus(); await p.keyboard.press('Enter'); await p.getByTestId('quest-dlg').waitFor();
  const q = [await inDlg(), await cycle()]; await p.keyboard.press('Escape'); await p.waitForTimeout(900);
  q.push(await p.getByTestId('quest-dlg').count(), await p.evaluate(() => document.activeElement.dataset.testid || document.activeElement.tagName));
  assert.deepStrictEqual(q, [true, true, 0, 'quest-open'], 'สมุดเควส: [โฟกัสเข้า, Tab วนใน, Esc ปิดแล้ว, โฟกัสกลับไอคอน]');
  await p.evaluate(() => goProf()); await p.getByRole('button', { name: 'แก้ชื่อ' }).focus(); await p.keyboard.press('Enter'); await p.locator('#pfnm').waitFor();
  const r = [await inDlg(), await cycle()]; await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  r.push(await p.locator('#pfnm').count(), await p.evaluate(() => document.activeElement.getAttribute('aria-label')));
  assert.deepStrictEqual(r, [true, true, 0, 'แก้ชื่อ'], 'แก้ชื่อ: [โฟกัสเข้า, Tab วนใน, Esc ปิดแล้ว, โฟกัสกลับปุ่มดินสอ]');
  assert.deepStrictEqual(p.errors, []);
});

// กล่องข้อมูลบนแผนที่: เลื่อนขึ้นตอนเปิด ปิดแล้วเลื่อนลงจาง (สำเนาที่มองไม่เห็นด้วยตัวค้นหา) · ลดการเคลื่อนไหว = ขึ้น/หายทันที
test('กล่องข้อมูลแผนที่: แตะป้ายแล้วกล่องเลื่อนขึ้น 0.18 วิ · ปิดแล้วกล่องจริงหายทันที เหลือภาพเลื่อนลงจางไม่เกิน 0.2 วิ · กล่องเดินทางเลื่อนขึ้นด้วย · ลดการเคลื่อนไหวไม่มีอนิเมชัน', async (b, base) => {
  const seed = { ...SEED, tips: { room: 1 }, place: { at: 'room', got: ['garden', 'cafe'] }, pet: { ...SEED.pet, tip: { carry: 1 } } };
  const go = async reduce => { const p = await newPage(b, { viewport: { width: 820, height: 1180 }, reduce }); await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.locator('.scgo').click(); await p.waitForTimeout(900); return p };
  // กดปุ่ม (trial ตรวจก่อนว่าเห็น นิ่ง ไม่ถูกบัง) แล้วคืนอนิเมชันของ sel ในคำสั่งเดียว
  const tap = async (p, btn, sel) => { await p.locator(btn).click({ trial: true }); return p.evaluate(([btn, sel]) => { document.querySelector(btn).click(); const e = document.querySelector(sel); return e ? e.getAnimations().map(a => { const k = a.effect.getKeyframes(); return [a.effect.getTiming().duration, Number(k[0].opacity), k[0].transform] }) : null }, [btn, sel]) };
  const p = await go(false);
  const open = await tap(p, '.tmp[data-p=garden]', '.tmi');
  await p.locator('.tmi [data-c]').click({ trial: true });
  const shut = await p.evaluate(() => { document.querySelector('.tmi [data-c]').click(); const g = document.querySelector('.tmi-gh'); return [document.querySelectorAll('.tmi').length, !!g && g.getAttribute('aria-hidden'), g ? g.getAnimations().map(a => a.effect.getTiming().duration) : null] });
  await p.waitForTimeout(300); const gone = await p.locator('.tmi-gh').count();
  await p.locator('.tmp[data-p=garden]').click(); const trip = await tap(p, '.tmi .go', '.tmv');
  assert.deepStrictEqual(open, [[180, 0, 'translateY(18px)']], 'เปิดกล่อง: เลื่อนขึ้นจาง 0.18 วิ ' + JSON.stringify(open));
  assert(shut[0] === 0 && shut[1] === 'true' && shut[2] && shut[2].length === 1 && shut[2][0] <= 200 && gone === 0, 'ปิดกล่อง: กล่องจริงหายทันที ภาพเลื่อนลง ≤ 0.2 วิแล้วหาย ' + JSON.stringify([shut, gone]));
  assert.deepStrictEqual(trip, [[180, 0, 'translateY(18px)']], 'กล่องเดินทางเลื่อนขึ้นเหมือนกัน');
  assert.deepStrictEqual(p.errors, []); await p.context().close();
  const q = await go(true); const o2 = await tap(q, '.tmp[data-p=garden]', '.tmi'); await q.locator('.tmi [data-c]').click();
  assert.deepStrictEqual([o2, await q.locator('.tmi,.tmi-gh').count()], [[], 0], 'ลดการเคลื่อนไหว: ไม่มีอนิเมชัน ปิดแล้วหายทันที');
  await q.context().close();
});

// iPhone แนวนอน (จอเตี้ย ≤ 500 px): หัวหน้าต่างแผนที่ย่อลง ช่องแผนที่สูงขึ้น (เดิม 278 px) · หัวยังอ่านได้ ริบบิ้นอยู่ในจอ
test('แผนที่จอเตี้ย: iPhone แนวนอน 844×390 และ 667×375 ช่องแผนที่สูง ≥ 300 / 290 px · หัว "แผนที่เมือง" ยังเห็น ตัวอักษร ≥ 14 px · ริบบิ้นปิดอยู่ในจอ · iPad ไม่เปลี่ยน', async (b, base) => {
  for (const [vp, min] of [[{ width: 844, height: 390 }, 300], [{ width: 667, height: 375 }, 290], [{ width: 1180, height: 820 }, 640]]) {
    const p = await newPage(b, { viewport: vp }), nm = vp.width + '×' + vp.height;
    await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } });
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.locator('.scgo').click(); await p.waitForTimeout(900);
    const g = await p.evaluate(() => { const d = document.querySelector('[data-testid=map-dlg]'), h = d.querySelector('h2'), x = d.querySelector('[data-testid=map-close]').getBoundingClientRect(), hr = h.getBoundingClientRect();
      return { ch: d.querySelector('.tmw').clientHeight, h2: h.textContent.trim(), fs: parseFloat(getComputedStyle(h).fontSize), hv: hr.height > 0 && hr.top >= 0, x: [x.top >= 0, x.right <= innerWidth, x.bottom <= innerHeight] } });
    if (vp.height < 500) await snap(p, nm + '-แผนที่จอเตี้ย');
    assert(g.ch >= min, nm + ' ช่องแผนที่สูง ' + g.ch + ' (ต้อง ≥ ' + min + ')');
    assert.deepStrictEqual([g.h2, g.fs >= 14, g.hv, g.x], ['แผนที่เมือง', true, true, [true, true, true]], nm + ' หัวและริบบิ้น ' + JSON.stringify(g));
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

// ป้ายบนแผนที่ (เจ้าของเลือกแบบ ข 2026-12-17): iPad 14 px (คำญี่ปุ่น 12.5 px) · iPhone คง 12 px · ป้ายไม่ล้นผืนแผนที่
test('ป้ายแผนที่ 14 px: iPad แนวตั้ง/แนวนอน ป้ายสถานที่ 14 px คำญี่ปุ่น 12.5 px · iPhone 12 px · ทุกป้ายอยู่ในผืนแผนที่', async (b, base) => {
  for (const [vp, fs, js] of [[{ width: 820, height: 1180 }, 14, 12.5], [{ width: 1180, height: 820 }, 14, 12.5], [{ width: 390, height: 844 }, 12, 11]]) {
    const p = await newPage(b, { viewport: vp }), nm = vp.width + '×' + vp.height;
    await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } });
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.locator('.scgo').click(); await p.waitForTimeout(900);
    const g = await p.evaluate(() => { const c = document.querySelector('.tmc').getBoundingClientRect(), L = [...document.querySelectorAll('.tmc .tmp[data-p]')];
      return { fs: [...new Set(L.map(e => parseFloat(getComputedStyle(e).fontSize)))], js: [...new Set(L.map(e => parseFloat(getComputedStyle(e.querySelector('.j')).fontSize)))], out: L.filter(e => { const r = e.getBoundingClientRect(); return r.left < c.left - 1 || r.right > c.right + 1 }).map(e => e.dataset.p) } });
    if (vp.width === 820) await snap(p, 'ป้ายแผนที่-14px');
    assert.deepStrictEqual(g, { fs: [fs], js: [js], out: [] }, nm + ' ขนาดป้าย ' + JSON.stringify(g));
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

// หลังแผ่นพับ (เจ้าของเลือกแบบ ค สีทอง 2026-12-17): ตอนกางเห็นเข็มทิศสีทองกลางครึ่งบน · ก่อนหน้านี้เป็นหนังเรียบ
test('หลังแผ่นพับเข็มทิศสีทอง: ช่วงกาง (0.43 วิ) กลางครึ่งบนมีสีทองเห็นชัด · ฝาขวาด้านในต่อลายเดียวกัน (รอยต่อไม่กระโดดตามข้อ "แผนที่แผ่นพับต่อเนื่อง")', async (b, base) => {
  const p = await newPage(b, { viewport: { width: 820, height: 1180 }, clock: new Date('2026-05-12T12:00:00').getTime() });
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } });
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.waitForTimeout(800); await p.clock.pauseAt(await p.evaluate(() => Date.now() + 200));
  await p.evaluate(() => { document.querySelector('.scgo').click(); document.getAnimations().forEach(a => { a.pause(); a.currentTime = 430 }) }); await p.clock.runFor(430); await p.waitForTimeout(50);
  const r = await p.evaluate(() => { const d = document.querySelector('[data-testid=map-dlg]'); return { x: d.offsetLeft + d.offsetWidth / 2, y: d.offsetTop + d.offsetHeight / 2 } });
  const img = await p.screenshot({ clip: { x: r.x - 90, y: r.y - 90, width: 180, height: 180 } }); await snap(p, 'หลังแผ่นพับสีทอง', { animations: true });
  const gold = await p.evaluate(async s => { const i = new Image(); await new Promise(ok => { i.onload = ok; i.src = 'data:image/png;base64,' + s }); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    const D = g.getImageData(0, 0, i.width, i.height).data; let n = 0; for (let k = 0; k < D.length; k += 4) if (D[k] > 190 && D[k + 1] > 140 && D[k + 2] < 130 && D[k] - D[k + 2] > 90) n++; return n / (D.length / 4) }, img.toString('base64'));
  assert(gold > .06, 'กลางครึ่งบนมีสีทอง ' + gold.toFixed(3));
  assert.deepStrictEqual(p.errors, []);
});

// หน้าเรียน iPad: ตารางเรียนวันนี้ (งานหลักของวัน + คำที่ถึงเวลา + ภารกิจรายวันฝั่งเรียน ชุดเดียวกับสมุดเควส) + ระดับ + แผนที่เดือน · แนวนอนมีเหมือนแนวตั้ง (เจ้าของ 2026-12-26) · iPhone คงรายการเดิม แผนที่ต่อท้าย
test('หน้าเรียนตารางวันนี้: iPad แนวตั้งและแนวนอนมีตารางเรียนวันนี้ (งานหลัก · คำถึงเวลา · ทบทวนให้ถูก · คำใหม่ · บทสนทนา · ภารกิจพิเศษฝั่งเรียน ไม่มีให้อาหาร/เซียมซี) ข้อที่ทำครบติ๊กแล้ว · มีการ์ดระดับ แผนที่มีแมว ถึงแถบล่างไม่ต้องเลื่อนทั้งหน้า · ปุ่มพาไปทำ · iPhone รายการเดิม', async (b, base) => {
  const day = '2026-05-12', seed = { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 }, d: { date: day, rev: 3, neu: 0, dlg: 1, write: 0, done: { dlg: 1 }, cl: {}, r: [], sp: ['write', 'care'] } } };
  for (const vp of [{ width: 820, height: 1180 }, { width: 1180, height: 820 }, { width: 390, height: 844 }]) {
    const p = await newPage(b, { viewport: vp }), nm = vp.width + '×' + vp.height; await p.clock.setFixedTime(new Date(day + 'T12:00:00'));
    await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed);
    await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.locator('#nav button:has-text("เรียน")').click(); await p.waitForTimeout(300);
    if (vp.width === 820) { await p.getByTestId('plan-sheet').click(); await p.waitForTimeout(400) }
    const g = await p.evaluate(() => { const pl = document.querySelector('[data-testid=learn-plan]'), tr = document.querySelector('[data-testid=learn-trail]'), nav = document.getElementById('nav').getBoundingClientRect().top;
      if (!pl) return { plan: false, path: !!document.querySelector('.path [data-testid=path-kana]') };
      const rows = [...pl.querySelectorAll('[data-testid^=plan-]')];
      return { plan: true, rows: rows.map(r => r.dataset.testid), done: rows.filter(r => r.classList.contains('ok')).map(r => r.dataset.testid), btns: rows.every(r => !!r.querySelector('button')),
        prog: ['path-kana', 'path-n5'].map(t => /\d+\/\d+ จำได้แม่น/.test(document.querySelector(`[data-testid=${t}]`).innerText)), lv: [...document.querySelectorAll('.path .pc')].filter(e => e.offsetHeight).length, cat: !!tr && !!tr.querySelector('.lpcat'),
        gap: tr ? Math.round(nav - tr.getBoundingClientRect().bottom) : -1, scroll: document.documentElement.scrollHeight - innerHeight } });
    if (vp.width === 390) { assert.deepStrictEqual(g, { plan: false, path: true }, nm + ' รายการเดิม'); await p.context().close(); continue }
    await snap(p, 'หน้าเรียนตารางวันนี้');
    assert.deepStrictEqual(g.rows, ['plan-main', 'plan-due', 'plan-rev', 'plan-neu', 'plan-dlg', 'plan-write'], nm + ' ข้อในตาราง');
    assert(g.done.includes('plan-dlg') && !g.done.includes('plan-rev') && !g.done.includes('plan-neu') && g.btns, nm + ' ติ๊กข้อที่ทำครบ ' + JSON.stringify(g));
    assert(g.cat && g.lv === 4, nm + ' แมวบนแผนที่ การ์ดระดับครบ 4 ' + JSON.stringify(g));
    assert.deepStrictEqual(g.prog, [true, true], nm + ' การ์ดคานะและ N5 ยังบอกจำนวนที่จำได้แม่น');
    assert(g.gap >= 0 && g.gap <= 24 && g.scroll <= 1, nm + ' แผนที่เต็มที่ว่างไม่ต้องเลื่อน ' + JSON.stringify(g));
    await p.getByTestId('plan-main').locator('button').click(); assert.deepStrictEqual(await p.evaluate(() => [view, ds, mode]), ['s', 'a', 'quiz'], 'งานหลักวันอังคารของผู้เริ่มเรียน = ควิซคานะ'); await p.evaluate(() => goTab('learn'));
    await p.getByTestId('plan-neu').locator('button').click(); assert.deepStrictEqual(await p.evaluate(() => [view, ds]), ['s', 'w'], 'ปุ่มคำใหม่พาไปหน้าเรียนคำที่เขียนด้วยคันจิ');
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

// ภาพพิกเซลตกแต่ง (ทางเดินหน้าเรียน · ชั้นวางร้าน) ไม่กินนิ้ว: ปัดบนภาพแล้วเปลี่ยนแท็บได้เหมือนพื้นที่อื่น (ต่างจากฉากแมวที่ตั้งใจไม่รับ)
test('ปัดบนทางเดินหน้าเรียนและชั้นวางร้าน: iPad แนวตั้งปัดนิ้วบนภาพแล้วเปลี่ยนแท็บได้', async (b, base) => {
  const ctx = await b.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, pet: { ...s.pet, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1') }, SEED);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
  const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const swipe = async (sel, dx) => { const r = await p.locator(sel).first().boundingBox(), x0 = r.x + r.width / 2 - dx / 2, y0 = r.y + r.height - 40; await T('touchStart', x0, y0); for (let i = 1; i <= 8; i++) { await T('touchMove', x0 + dx * i / 8, y0); await p.waitForTimeout(16) } await T('touchEnd'); await p.waitForTimeout(600); return p.evaluate(() => tab) };
  await p.evaluate(() => goTab('learn')); await p.getByTestId('learn-trail').waitFor();
  const a = await swipe('[data-testid=learn-trail] canvas', -300);
  await p.evaluate(() => goTab('shop')); await p.getByTestId('ns-shelf').waitFor();
  const c = await swipe('[data-testid=ns-shelf] canvas', 300);
  assert.deepStrictEqual([a, c], ['stats', 'stats'], 'ปัดบนทางเดิน → ความคืบหน้า · ปัดบนชั้นวาง → ความคืบหน้า');
  assert.deepStrictEqual(errs, []); await ctx.close();
});

// หน้าแรก iPad แนวตั้ง (เจ้าของเลือกแบบ ก รอบสอง 2026-12-17 "ใช้ได้ทั้งหมด"): ฉากสูงขึ้นจนเต็มที่ว่าง วาดต่อบน/ล่าง (ห้อง: เพดาน ธงราว ไฟห้อย ชั้นติดผนัง พื้นไม้ ตะกร้า เบาะ · ที่อื่น: ต่อฟ้า/ผนังและพื้นจากขอบฉาก)
// ฉากเดิม 160×90 ไม่ถูกตัด อยู่ช่วงกลาง · กล่องคำพูดยังอยู่ในช่วงฉากเดิม · iPhone ใช้แบบเดียวกันตั้งแต่ 2026-12-28 (ข้อ "หน้าแรก iPhone")
test('หน้าแรกฉากสูง: iPad แนวตั้งฉากสูงจนเนื้อหาชิดแถบล่าง (เหลือ ≤ 24 px) ไม่ต้องเลื่อน · ฉากเดิมเต็มความกว้างไม่ถูกตัด · ผืนต่อบน/ล่างวาดครบ ต่อกับขอบฉากเดิม ทุกสถานที่ · กลางคืนผืนต่อมืดตาม · กล่องคำพูดอยู่ในช่วงฉาก · แนวนอนไม่มีผืนต่อ', async (b, base) => {
  const places = ['room', 'garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine', 'onsen', 'market'];
  const seed = { ...SEED, tips: { room: 1 }, place: { at: 'room', got: places.slice(1) }, pet: { ...SEED.pet, tip: { carry: 1 } } };
  const look = p => p.evaluate(() => { const sc = document.querySelector('.hhome .scn.px'), cv = sc && sc.querySelector('#petcv'), x = sc && sc.querySelector('canvas.scext'), nav = document.getElementById('nav').getBoundingClientRect().top;
    if (!x) return { ext: false };
    const s = sc.getBoundingClientRect(), r = cv.getBoundingClientRect(), bot = Math.max(...[...document.querySelector('.hhome').children].map(e => e.getBoundingClientRect().bottom)), g = x.getContext('2d'), top = Math.round((r.top - s.top) / r.height * 90), H = x.height;
    const D = g.getImageData(0, 0, 160, H).data, rows = (y0, y1) => { let n = 0, t = 0; for (let y = y0; y < y1; y++) for (let i = 0; i < 160; i++) { t++; if (D[(y * 160 + i) * 4 + 3] > 0) n++ } return n / t };
    const m = cv.getContext('2d').getImageData(0, 0, 160, 90).data, same = (ya, y0, y1) => { const P = []; for (let y = y0; y < y1; y++) for (let i = 0; i < 160; i++) { const c = (y * 160 + i) * 4; P.push([m[c], m[c + 1], m[c + 2]]) } let n = 0; for (let i = 0; i < 160; i++) { const a = (ya * 160 + i) * 4; if (P.some(q => Math.abs(D[a] - q[0]) + Math.abs(D[a + 1] - q[1]) + Math.abs(D[a + 2] - q[2]) < 24)) n++ } return n / 160 }; // แถวขอบผืนต่อใช้สีที่มีอยู่ใน 4 แถวขอบฉาก (พื้นลายตารางสลับช่องตรงรอยต่อได้)
    const LR = Math.min(top, 20); let lum = 0; for (let i = (top - LR) * 640; i < top * 640; i += 4) lum += D[i] + D[i + 1] + D[i + 2]; // 20 แถวที่ติดฉาก: กลางวันกับกลางคืนสูงไม่เท่ากัน (30 กับ 25 แถว) จึงวัดพื้นที่เดียวกัน
    return { ext: true, gap: Math.round(nav - bot), scroll: document.documentElement.scrollHeight - innerHeight, w: Math.round(r.width) === Math.round(s.width), ratio: +(r.width / r.height).toFixed(2), boxRatio: +(s.width / s.height).toFixed(3), xr: +(160 / H).toFixed(3),
      top, bot: H - 90 - top, filled: +Math.min(rows(0, top), rows(top + 90, H)).toFixed(2), seamT: same(top - 1, 0, 4), seamB: same(top + 90, 86, 90), lum: Math.round(lum / Math.max(1, LR * 480)) } });
  const bubble = p => p.evaluate(() => { const bb = document.querySelector('.hhome .scn .scb.pl'), cv = document.querySelector('#petcv'); if (!bb) return 'none'; const a = bb.getBoundingClientRect(), r = cv.getBoundingClientRect(); return a.bottom <= r.bottom + 2 && a.top >= r.top - 2 });
  const p = await newPage(b, { viewport: { width: 820, height: 1180 } }); await p.clock.setFixedTime(new Date('2026-05-12T12:00:00')); // กลางวัน (ฉากใช้ชุดสีตามเวลาจริง ไม่ตรึงจะได้ชุดสีกลางคืนตอนรันดึก)
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.waitForTimeout(500);
  const out = {};
  for (const id of places) { await p.evaluate(id => { M.place.at = id; saveM(); render() }, id); await p.waitForTimeout(250); out[id] = await look(p); if (id === 'room') { await snap(p, 'หน้าแรกฉากสูง-ห้อง'); out.bub = await bubble(p) } }
  await p.evaluate(() => { M.place.at = 'room'; saveM(); render() });
  for (const [id, g] of Object.entries(out)) {
    if (id === 'bub') continue;
    assert(g.ext && g.gap >= 0 && g.gap <= 24 && g.scroll <= 1, id + ' ฉากสูงจนเต็มที่ว่าง ' + JSON.stringify(g));
    assert(g.w && g.ratio === 1.78 && Math.abs(g.boxRatio - g.xr) < .01 && g.top >= 8 && g.bot >= 8, id + ' ฉากเดิมเต็มกว้าง ผืนต่อสัดส่วนตรงกล่อง ' + JSON.stringify(g));
    assert(g.filled >= .99 && g.seamT >= .8 && g.seamB >= .8, id + ' ผืนต่อวาดครบและต่อกับขอบฉาก ' + JSON.stringify(g));
  }
  assert(out.bub === true || out.bub === 'none', 'กล่องคำพูดอยู่ในช่วงฉากเดิม ' + out.bub);
  const q = await newPage(b, { viewport: { width: 820, height: 1180 } }); await q.clock.setFixedTime(new Date('2026-05-12T22:30:00'));
  await q.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed);
  await q.goto(base); await q.getByTestId('pet-canvas').waitFor(); await q.waitForTimeout(400); const dk = await look(q);
  assert(dk.ext && dk.lum < out.room.lum - 40 && dk.seamT >= .8, 'กลางคืน (ฉากใช้ชุดสีกลางคืน) ผืนต่อมืดตามและต่อกับขอบฉาก ' + JSON.stringify([dk.lum, out.room.lum, dk.seamT]));
  await p.setViewportSize({ width: 1180, height: 820 }); await p.waitForTimeout(400); assert.deepStrictEqual(await look(p), { ext: false }, 'แนวนอนไม่มีผืนต่อแบบแนวตั้ง');
  assert.deepStrictEqual([p.errors, q.errors], [[], []]);
});

// เจ้าของส่งวิดีโอ iPad 2026-12-18 "บางทีเวลาเข้าแอปละหน้าจอมันขยายเกิน": ตอนเปิดแอป/กลับเข้าแอป หน้าจอยังจัดที่ไม่เสร็จ (ฟอนต์ การ์ดล่าง ความกว้างช่วงอนิเมชันเปิดแอป)
// แต่ไม่มี resize · ฉากสูงวัดครั้งเดียวจึงค้างผิด (กล่องสูงจนการ์ดล่างจมใต้แถบล่าง ฉากดูซูม) · จำลองด้วยการเปลี่ยนขนาดของในหน้าโดยไม่ส่ง resize
test('ฉากสูงจัดใหม่เมื่อหน้าจอเปลี่ยนโดยไม่มี resize: การ์ดใต้ฉากสูงขึ้น (ฟอนต์โหลดช้า) · ความกว้างแอปเปลี่ยน · กลับเข้าแอป (pageshow) → การ์ดไม่จมใต้แถบล่าง ฉากเดิมยังเต็มความกว้าง 16:9', async (b, base) => {
  const seed = { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } };
  const p = await newPage(b, { viewport: { width: 820, height: 1180 } }); await p.clock.setFixedTime(new Date('2026-05-12T12:00:00'));
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.waitForTimeout(400);
  const look = () => p.evaluate(() => { const sc = document.querySelector('.hhome .scn.px'), cv = sc.querySelector('#petcv'), s = sc.getBoundingClientRect(), r = cv.getBoundingClientRect(), nav = document.getElementById('nav').getBoundingClientRect().top;
    const bot = Math.max(...[...document.querySelector('.hhome').children].map(e => e.getBoundingClientRect().bottom));
    return { gap: Math.round(nav - bot), full: Math.abs(r.width - s.width) < 1, ratio: +(r.width / r.height).toFixed(2), tall: sc.classList.contains('tall') } });
  const ok = (g, why) => assert(g.gap >= 0 && g.gap <= 24 && g.full && g.ratio === 1.78, why + ' ' + JSON.stringify(g));
  ok(await look(), 'ตั้งต้น');
  // การ์ดใต้ฉากสูงขึ้น 70 px (เช่นฟอนต์ไทยโหลดเสร็จทีหลัง) โดยไม่มี resize
  await p.evaluate(() => { const h = document.querySelector('.hhome'), last = h.lastElementChild; last.style.paddingBottom = '70px' }); await p.waitForTimeout(300);
  ok(await look(), 'การ์ดใต้ฉากสูงขึ้น');
  // ความกว้างของแอปเปลี่ยน (ช่วงอนิเมชันเปิดแอป) โดยไม่มี resize
  await p.evaluate(() => { document.getElementById('app').style.maxWidth = '700px'; document.getElementById('app').style.margin = '0 auto' }); await p.waitForTimeout(300);
  ok(await look(), 'ความกว้างแอปเปลี่ยน');
  await p.evaluate(() => { document.getElementById('app').style.maxWidth = ''; document.querySelector('.hhome').lastElementChild.style.paddingBottom = '' }); await p.waitForTimeout(300);
  ok(await look(), 'กลับเป็นเดิม');
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของเลือก 2026-12-18: ร้านสะดวกซื้อแบบ ข · ที่อื่นแบบ ค (หน้าเทียบ https://claude.ai/artifact/Uao5PHXiTGZiT3JDemE9HA รอบสอง)
test('ผืนต่อตามฤดู: ฉากสูงทั้ง 8 ที่ (นอกจากห้อง) พื้นต่อด้านล่างมีของ ไม่ใช่สีเรียบ · ผืนบนและล่างเปลี่ยนตามฤดู (ใบไม้ผลิ ≠ หน้าหนาว) · ผืนต่อกับฉากเป็นภาพเดียวกันทุกพิกเซล', async (b, base) => {
  const places = ['garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine', 'onsen', 'market'];
  const seed = { ...SEED, tips: { room: 1 }, place: { at: 'room', got: places }, pet: { ...SEED.pet, tip: { carry: 1 } } };
  const p = await newPage(b, { viewport: { width: 820, height: 1180 } }); await p.clock.setFixedTime(new Date('2026-04-08T12:00:00'));
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.waitForTimeout(400);
  const sits = [['spring', 'day', '2026-04-08T12:00:00'], ['summer', 'night', '2026-08-14T21:00:00'], ['autumn', 'dusk', '2026-11-10T17:45:00'], ['winter', 'day', '2027-01-03T12:00:00']];
  const out = {};
  for (const id of places) for (const [se, td, d] of sits) {
    await p.evaluate(([id, se, td, d]) => { const T = PixelCat._t; T.setSeason(se); T.setTod(td); T.setNow(new Date(d).getTime()); M.place.at = id; saveM(); render() }, [id, se, td, d]); await p.waitForTimeout(250);
    out[id + '|' + se] = await p.evaluate(() => { const sc = document.querySelector('.hhome .scn.px'), cv = sc.querySelector('#petcv'), x = sc.querySelector('canvas.scext'); if (!x) return null;
      const r = cv.getBoundingClientRect(), s = sc.getBoundingClientRect(), top = Math.round((r.top - s.top) / r.height * 90), H = x.height, g = x.getContext('2d'), part = (y0, y1) => g.getImageData(0, y0, 160, y1 - y0).data;
      const cols = D => { const k = new Set(); for (let i = 0; i < D.length; i += 4) k.add(D[i] << 16 | D[i + 1] << 8 | D[i + 2]); return k.size }, sum = D => { let h = 0; for (let i = 0; i < D.length; i += 4) h = (h * 31 + D[i] * 3 + D[i + 1] * 5 + D[i + 2] * 7) >>> 0; return h };
      // ผืนต่อกับ #petcv ต้องเป็นภาพเดียวกันทุกพิกเซล จึงไม่มีรอยต่อ
      const T = part(0, top), B = part(top + 90, H), a = cv.getContext('2d').getImageData(0, 0, 160, 90).data, z = part(top, top + 90); let seamPx = 0; for (let i = 0; i < a.length; i++) if (a[i] !== z[i]) seamPx++;
      return { botCols: cols(B), top: sum(T), bot: sum(B), seamPx } });
    if (id === 'shrine' || id === 'konbini') await snap(p, `ผืนต่อตามฤดู-${id}-${se}`);
  }
  for (const id of places) {
    const sp = out[id + '|spring'], wi = out[id + '|winter'];
    for (const [se] of sits) { const g = out[id + '|' + se]; assert(g && g.botCols >= 10, `${id} ${se} พื้นต่อด้านล่างมีของ (≥ 10 สี) ` + JSON.stringify(g)) }
    assert(sp.top !== wi.top && sp.bot !== wi.bot, id + ' ผืนบนและล่างเปลี่ยนตามฤดู ' + JSON.stringify([sp, wi]));
    assert.strictEqual(sits.reduce((n, [se]) => n + out[id + '|' + se].seamPx, 0), 0, id + ' ผืนต่อกับฉากคนละภาพ');
  }
  assert.deepStrictEqual(p.errors, []);
});

test('ของตามฤดูในฉาก: อีกากลับรังตอนพลบค่ำ ทุกที่กลางแจ้งที่เห็นฟ้า · ช่วงวันอื่นไม่มี · ไม่บินผ่านช่วงที่น้องนั่ง (x 60–100 y 45–90) · ปิดอนิเมชันไม่มีนก', async (b, base) => {
  const p = await fresh(b, base, { viewport: { width: 820, height: 1180 } });
  await p.getByTestId('pet-canvas').waitFor();
  const r = await p.evaluate(() => { const CROW = 0x2c2148, out = {};
    // จุดสีอีกาที่ไม่มีในภาพนิ่งของเวลาเดียวกัน ตลอดหนึ่งรอบบิน (46 วิ) · cat = ในช่วงที่น้องนั่ง
    const count = (pl, td, hr, P) => { const w = PixelWorld.scenes[pl], px = (ms, P) => { const v = document.createElement('canvas'); v.width = 160; v.height = 122; const g = v.getContext('2d', { willReadFrequently: true }), A = { ms, d: new Date(ms), td, se: 'summer', P, snow: 0, moon: null }; A.ev = w.ev ? w.ev(A) : ''; g.translate(0, 32); PixelWorld.setView(0, 32, 0); w.back(g, A); return g.getImageData(0, 0, 160, 122).data };
      let n = 0, cat = 0; for (let k = 0; k < 46; k += 2) { const ms = new Date('2026-07-10T' + hr).getTime() + k * 1000, a = px(ms, P), z = px(ms, false); for (let i = 0; i < a.length; i += 4) { const c = a[i] << 16 | a[i + 1] << 8 | a[i + 2]; if (c === CROW && c !== (z[i] << 16 | z[i + 1] << 8 | z[i + 2])) { n++; const x = i / 4 % 160, y = (i / 640 | 0) - 32; if (x >= 60 && x < 100 && y >= 45) cat++ } } } return [n, cat] };
    for (const pl of ['garden', 'station', 'shrine', 'onsen', 'market']) out[pl] = [count(pl, 'dusk', '18:00:00', true), count(pl, 'day', '14:00:00', true), count(pl, 'dusk', '18:00:00', false)]; return out });
  for (const [pl, [dusk, day, still]] of Object.entries(r)) assert(dusk[0] > 20 && dusk[1] === 0 && day[0] === 0 && still[0] === 0, pl + ' อีกาเฉพาะพลบค่ำ ' + JSON.stringify(r));
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของส่งภาพ iPad 2027-01-02 "ยังเจอบั๊คหน้าจอเลื่อนค้างอยู่": แป้นพิมพ์หุบแล้วแต่ทั้งหน้ารวมแถบล่างค้างสูงขึ้น 179 จุด ช่องรหัสยังมีโฟกัส (ข้อบกพร่องของ Safari ในแอปหน้าจอโฮม)
// Chromium ไม่มีแป้นพิมพ์ iPad: จำลอง visualViewport ที่ค้าง offsetTop จนกว่าหน้าจะเลื่อนจริง ตามที่ผู้พัฒนารายอื่นรายงาน · ยืนยันบนเครื่องจริงแทนข้อนี้ไม่ได้
const KEYB = () => { const v = new EventTarget(), full = () => document.documentElement.clientHeight; Object.assign(v, { kb: 0, off: 0, scale: 1, jam: false, width: 0, offsetLeft: 0 });
  Object.defineProperties(v, { height: { get: () => full() - v.kb }, offsetTop: { get: () => v.off } }); Object.defineProperty(window, 'visualViewport', { value: v, configurable: true });
  addEventListener('scroll', () => { if (!v.jam && v.kb < 100) v.off = 0 }); window.__kb = (kb, off) => { v.kb = kb; v.off = off; v.dispatchEvent(new Event('resize')) } };
test('แป้นพิมพ์ iPad หุบแล้วหน้าจอกลับที่เดิม: ช่องยังโฟกัสหรือถูกลบไปแล้วก็กลับ · หน้าที่เลื่อนอยู่ไม่กระโดด · กำลังพิมพ์ สลับช่อง หรือใช้แป้นพิมพ์จริง ไม่ยุ่ง · แก้ไม่ได้บอกผู้ใช้', async (b, base) => {
  const p = await newPage(b, { viewport: { width: 1180, height: 820 } }); await p.addInitScript(KEYB); await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, SEED); await p.goto(base);
  const code = () => p.evaluate(() => { cloudAuthAsked = true; goMe('acct'); CU = { ...CU, step: 'code', email: 'a@b.co' }; render(); if (!document.getElementById('ccd')) document.getElementById('app').innerHTML = '<input id="ccd">'; document.getElementById('ccd').focus() }), off = () => p.evaluate(() => visualViewport.offsetTop);
  await code(); await p.evaluate(() => window.__kb(420, 179)); await p.waitForTimeout(900); assert.strictEqual(await off(), 179, 'แป้นพิมพ์ยังเปิด ห้ามยุ่ง'); await p.evaluate(() => window.__kb(55, 40)); await p.waitForTimeout(900); assert.strictEqual(await off(), 40, 'แป้นพิมพ์จริงมีแถบเครื่องมือ กำลังพิมพ์อยู่ ห้ามยุ่ง');
  await p.evaluate(() => { window.__kb(420, 179); window.__kb(55, 179) }); await p.waitForFunction(() => visualViewport.offsetTop === 0, null, { timeout: 2500 }); await code(); await p.evaluate(() => window.__kb(420, 179)); // หุบแล้วเหลือแถบ 55 จุด แต่ค้างสูงกว่าแถบ = ค้างแน่
  await p.evaluate(() => window.__kb(0, 179)); await p.waitForFunction(() => visualViewport.offsetTop === 0, null, { timeout: 2500 }); assert.deepStrictEqual(await p.evaluate(() => [scrollY, document.documentElement.scrollHeight - innerHeight, document.documentElement.getAttribute('style') || '', document.activeElement.id]), [0, 0, '', 'ccd'], 'หน้าไม่ยาวขึ้น ไม่มีสไตล์ค้าง โฟกัสไม่หลุด');
  await code(); await p.evaluate(() => { window.__kb(420, 179); document.getElementById('ccd').remove(); window.__kb(50, 179); visualViewport.kb = 0 }); await p.waitForFunction(() => visualViewport.offsetTop === 0, null, { timeout: 2500 });
  await p.evaluate(() => { document.getElementById('app').innerHTML = '<input id="i1"><input id="i2"><div style="height:3000px"></div>'; document.getElementById('i1').focus({ preventScroll: true }); scrollTo(0, 300); window.__kb(420, 90) }); await p.waitForTimeout(100);
  await p.evaluate(() => document.getElementById('i2').focus({ preventScroll: true })); await p.waitForTimeout(900); assert.strictEqual(await off(), 90, 'สลับช่องระหว่างพิมพ์'); await p.evaluate(() => { document.activeElement.blur(); window.__kb(0, 90) }); await p.waitForFunction(() => visualViewport.offsetTop === 0, null, { timeout: 2500 }); await p.waitForTimeout(300); assert.strictEqual(await p.evaluate(() => scrollY), 300, 'หน้าที่เลื่อนอยู่ต้องอยู่ที่เดิม');
  await p.evaluate(() => { visualViewport.jam = true; document.getElementById('i1').focus({ preventScroll: true }); window.__kb(420, 90); document.activeElement.blur(); window.__kb(0, 90) }); await p.waitForSelector('.toast:has-text("หน้าจอเลื่อนค้าง")', { timeout: 6000 }); assert.deepStrictEqual(p.errors, []); await p.context().close();
});
