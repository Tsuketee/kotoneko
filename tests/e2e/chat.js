// e2e: แชท おたより (js/chat.js · บทแชท js/data/chats.js · เจ้าของเลือกแบบ ข มือถือในห้องแมว 2026-12-23) · รันผ่าน node tests/e2e.js "แชท:"
const vm = require('vm'), { assert, fs, path, ROOT, SEED, test, newPage, snap } = require('./harness');

const GOT = ['garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine', 'onsen', 'market'], DAY = '2026-12-24';
const META = (o = {}) => ({ ...SEED, tips: Object.fromEntries(['room', ...GOT].map(k => [k, 1])), place: { at: 'room', got: GOT }, ...o, pet: { ...SEED.pet, coat: 'cream', energy: 60, bond: 46, tip: { carry: 1 }, ...(o.pet || {}) } });
// q = เรื่องที่ทักมาแล้ว [รหัส, วันที่] · d = วันที่ส่งล่าสุด
const ALL = [['yui1', '2026-12-21'], ['ken1', '2026-12-22'], ['takuya1', '2026-12-23'], ['pet1', DAY]], chat = (q = ALL, o = {}) => ({ chat: { d: DAY, q, t: {}, ...o } });
const PORT = { width: 820, height: 1180 }, LAND = { width: 1180, height: 820 }, MINI = { width: 1133, height: 744 }, PHONE = { width: 390, height: 844 };
async function open(b, base, viewport, meta = META(), at = DAY + 'T19:00:00', reduce = true) {
  const p = await newPage(b, { viewport, reduce }); await p.clock.setFixedTime(new Date(at));
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, meta);
  await p.goto(base); await p.locator('#app .hhome').waitFor(); return p;
}
const badge = async p => { const e = p.getByTestId('ota-badge'); return await e.count() ? +(await e.textContent()) : 0 };
const pick = async (p, k) => { const o = p.locator(`[data-testid=ota-o-${k}]:not(:disabled)`); await o.waitFor({ timeout: 6000 }); await o.click() };
const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')).chat);
const RIGHT = { yui: [0, 1, 0], ken: [1, 0, 1] };
// คุยกับ who จนจบเรื่องที่ค้าง ตอบเหมาะทุกข้อ · wrong = ลองตัวเลือกที่ไม่เหมาะทุกตัวก่อน
const talk = async (p, who, wrong) => { await p.getByTestId('ota-p-' + who).click(); const ask = () => p.evaluate(w => { const r = otaView(w).r; return r.ask ? r.ask.map(o => !!o.ok) : null }, who); for (let a; (a = await ask());) { if (wrong) for (const [k, ok] of a.entries()) if (!ok) await pick(p, k); await pick(p, a.indexOf(true)) } await p.getByTestId('ota-end').waitFor({ timeout: 6000 }) };
// ข้อมูลที่คุยจบแล้วทุกเรื่องก่อนหน้า ids
const doneT = p => p.evaluate(() => Object.fromEntries(CHATS.map(c => [c.id, { k: c.s.filter(x => x.ask).map(x => [x.ask.findIndex(o => o.ok)]), s: 99, f: 1 }])));

test('แชท: ข้อมูลบทแชท · ตัวเลือกที่เหมาะมีข้อเดียว ที่ไม่เหมาะมีคำตอบกลับและคำอธิบาย · คันจิมีคำอ่าน · บรรทัดที่ไม่ทำเครื่องหมายร่างอยู่ในบทสนทนาเดิมหรือมีผลตรวจแล้ว · รายการรอตรวจครบใน docs/chat-review.md', async () => {
  const ctx = vm.createContext({ window: {} }), run = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx); run('js/data/content.js'); run('js/data/places.js'); run('js/data/chats.js'); const { C, D, P } = vm.runInContext('({ C: CHATS, D, P: PLACES })', ctx);
  const plain = s => s.replace(/\{([^|}]*)\|[^}]*\}/g, '$1'), say = D.flatMap(d => d.turns.map(t => plain(t[1]))), review = fs.readFileSync(path.join(ROOT, 'docs/chat-review.md'), 'utf8'), ids = new Set(); let listed = 0;
  const rows = (review.match(/^\| (?:ゆい|けん|たくや|さくら|ジョン|ミナ|แมว|ผู้เรียน) \|.*$/gm) || []).map(l => { const c = l.split('|').map(x => x.trim()); return { j: c[2], done: c[7] } });
  const line = (m, at) => { assert(m.j && m.t, at + ' ต้องมีประโยคและคำแปล'); assert(!/\p{Script=Han}/u.test(m.j.replace(/\{[^|}]+\|[ぁ-ゖー]+\}/gu, '')), at + ' คันจิไม่มีคำอ่าน: ' + m.j);
    const j = plain(m.j); if (!m.n && say.some(s => s.includes(j))) return; listed++;
    if (m.n) assert(rows.some(r => r.j === j), at + ' ประโยคร่างไม่อยู่ใน docs/chat-review.md: ' + j); else assert(rows.some(r => r.j === j && r.done), at + ' ไม่ได้มาจากบทสนทนาเดิม ต้องทำเครื่องหมาย n: 1 หรือมีผลตรวจใน docs/chat-review.md: ' + j) };
  for (const c of C) {
    assert(!ids.has(c.id), 'รหัสซ้ำ ' + c.id); ids.add(c.id); assert(c.s.some(x => x.ask) && c.s[0].j && c.h, c.id + ' ขึ้นต้นด้วยข้อความ มีตัวเลือกและคำใบ้');
    if (c.end.d) { assert(D.some(d => d.l + '-' + d.p === c.end.d), c.id + ' ไม่มีบท ' + c.end.d); assert(P.some(p => p.id === c.end.pl), c.id + ' ไม่มีที่ ' + c.end.pl) } else assert(c.end.feed, c.id + ' ไม่มีปุ่มตอนจบ');
    c.s.forEach((x, i) => { const at = c.id + ' ขั้น ' + (i + 1); if (x.ask) { assert.strictEqual(x.ask.filter(o => o.ok).length, 1, at + ' ตัวเลือกที่เหมาะต้องมีข้อเดียว'); x.ask.forEach(o => { if (!o.food) line(o, at); if (!o.ok) { line(o.re, at); assert(o.tip, at + ' ไม่มีคำอธิบาย') } }) } else if (!x.pic) line(x, at) });
  }
  assert.strictEqual(rows.length, listed, 'จำนวนแถวใน docs/chat-review.md');
});

test('แชท: ทักมาวันละ 1 เรื่อง · วันแรกเลขแดง 1 และข้อความล่าสุดเด้งข้างไอคอน · เปิดซ้ำวันเดิมไม่เพิ่ม · หายไป 5 วันค้างไม่เกิน 3 · นาฬิกาย้อนไม่เพิ่ม · ครบทุกเรื่องแล้วไม่มีเลขแดงใหม่', async (b, base) => {
  const p = await open(b, base, PORT); assert.strictEqual(await badge(p), 1); assert.match(await p.getByTestId('ota-preview').innerText(), /ゆい[\s\S]*今日、ひま？/); await snap(p, 'ota-home');
  assert.deepStrictEqual((await saved(p)).q, [['yui1', DAY]]);
  const day = async at => { await p.clock.setFixedTime(new Date(at)); await p.reload(); await p.getByTestId('ota-open').waitFor(); return (await saved(p)).q.map(x => x[0]) };
  assert.deepStrictEqual(await day(DAY + 'T23:00:00'), ['yui1'], 'วันเดิม');
  assert.deepStrictEqual(await day('2026-12-20T10:00:00'), ['yui1'], 'นาฬิกาย้อน');
  assert.deepStrictEqual(await day('2026-12-25T08:00:00'), ['yui1', 'ken1'], 'วันถัดไป');
  assert.deepStrictEqual(await day('2026-12-30T08:00:00'), ['yui1', 'ken1', 'takuya1'], 'ค้างไม่เกิน 3'); assert.strictEqual(await badge(p), 4, 'たくや ส่งสองข้อความ');
  await p.getByTestId('ota-open').click(); await talk(p, 'yui'); assert.deepStrictEqual(await day('2026-12-31T08:00:00'), ['yui1', 'ken1', 'takuya1', 'pet1'], 'คุยจบหนึ่งเรื่องแล้วมีเรื่องใหม่');
  const T = await doneT(p), n = Object.keys(T).length; await p.evaluate(T => { M.chat = { d: '2026-12-31', q: Object.keys(T).map(k => [k, '2026-12-31']), t: T }; saveM(); render() }, T); await p.getByTestId('ota-open').click();
  assert.match(await p.getByTestId('ota-dlg').innerText(), /ครบทุกเรื่องแล้ว/); assert.deepStrictEqual((await day('2027-02-20T08:00:00')).length, n); assert.strictEqual(await badge(p), 0); assert.strictEqual(await p.getByTestId('ota-preview').count(), 0);
  assert.deepStrictEqual(p.errors, []);
});

test('แชท: ตอบไม่เหมาะ เพื่อนตอบกลับ แมวอธิบาย และมีการ์ดคำอธิบายในแชท ตัวเลือกนั้นกดซ้ำไม่ได้ · ตอบเหมาะแล้วคุยต่อจนจบ นับเป็นภารกิจอ่านบทสนทนาครั้งเดียว · เปิดแอปใหม่บทสนทนายังอยู่', async (b, base) => {
  const p = await open(b, base, PORT, META(chat())); await p.getByTestId('ota-open').click(); await p.getByTestId('ota-p-yui').click();
  await pick(p, 1); await p.getByTestId('ota-note').waitFor({ timeout: 6000 }); const log = () => p.getByTestId('ota-log').innerText();
  assert.match(await log(), /どうしたの/); assert.match(await p.getByTestId('ota-note').innerText(), /เพื่อนสนิท/); assert.match(await p.locator('.scn .scb').innerText(), /เพื่อนสนิท/, 'แมวพูดคำอธิบาย'); assert(await p.getByTestId('ota-o-1').isDisabled()); await snap(p, 'ota-wrong');
  assert.strictEqual(await p.evaluate(() => M.pet.d.dlg), 0); for (const k of RIGHT.yui) await pick(p, k); await p.getByTestId('ota-end').waitFor({ timeout: 6000 });
  assert.deepStrictEqual(await p.evaluate(() => [M.pet.d.dlg, M.wk.dlg]), [1, 1]); await snap(p, 'ota-end'); const text = await log();
  await p.reload(); await p.getByTestId('ota-open').click(); await p.getByTestId('ota-p-yui').click(); assert.strictEqual(await log(), text, 'ข้อความเท่าเดิม'); assert.strictEqual(await p.getByTestId('ota-end').count(), 1); assert.deepStrictEqual(await p.evaluate(() => [M.pet.d.dlg, M.wk.dlg]), [1, 1], 'ไม่นับซ้ำ');
  assert.deepStrictEqual(p.errors, []);
});

test('แชท: ปิดกลางคันตอนเพื่อนกำลังพิมพ์ ข้อความที่ยังไม่เห็นขึ้นเลขแดง · เปิดใหม่คุยต่อจากเดิม · Esc และแตะนอกมือถือปิดได้ โฟกัสกลับไอคอน', async (b, base) => {
  const p = await open(b, base, PORT, META(chat([ALL[0]]))), ic = p.getByTestId('ota-open'), dlg = p.getByTestId('ota-dlg');
  await ic.click(); await p.getByTestId('ota-p-yui').click(); assert.strictEqual(await badge(p), 0); await pick(p, 0); await p.keyboard.press('Escape'); await dlg.waitFor({ state: 'detached' }); assert.strictEqual(await badge(p), 1, 'えいが… ยังไม่เห็น');
  assert.strictEqual(await p.evaluate(() => document.activeElement.dataset.testid), 'ota-open'); await ic.click(); assert.match(await p.getByTestId('ota-p-yui').innerText(), /見に行かない/); await p.getByTestId('ota-p-yui').click(); assert.strictEqual(await badge(p), 0); await pick(p, 1); await pick(p, 0); await p.getByTestId('ota-end').waitFor({ timeout: 6000 });
  await p.waitForTimeout(450); await p.mouse.click(60, 300); await dlg.waitFor({ state: 'detached' }); assert.deepStrictEqual(p.errors, []);
});

test('แชท: คุยจบแล้วไปเจอกัน = อ่านบทสนทนาต่อในมือถือ มีภาพสถานที่ตรงกับปุ่ม กลับมาแชทเดิมได้ ไม่ย้ายที่อยู่ของแมว · ให้อาหารแมว · ระดับ N4 คุยได้ ปุ่มตอนจบกลับไปรายชื่อ', async (b, base) => {
  const p = await open(b, base, PORT, META(chat())); await p.getByTestId('ota-open').click(); await talk(p, 'yui'); assert.match(await p.getByTestId('ota-end').innerText(), /ゆい ที่คาเฟ่/); await p.getByTestId('ota-end').click(); await p.getByTestId('ota-photo').waitFor();
  assert.deepStrictEqual(await p.evaluate(() => [tab, D[OTA.lib.i].l + '-' + D[OTA.lib.i].p, M.place.at, document.querySelectorAll('.cov').length]), ['home', '5-2', 'room', 1]); await snap(p, 'ota-meet');
  assert.strictEqual(await p.getByTestId('ota-photo').getAttribute('aria-label'), 'คาเฟ่'); await p.getByTestId('ota-back').click(); await p.getByTestId('ota-end').waitFor(); assert.match(await p.getByTestId('ota-log').innerText(), /アニメのえいが/, 'กลับมาแชทเดิม'); await p.getByTestId('ota-back').click();
  await talk(p, 'ken'); assert.match(await p.getByTestId('ota-end').innerText(), /けん ที่สถานี/); await p.getByTestId('ota-end').click(); assert.strictEqual(await p.getByTestId('ota-photo').getAttribute('aria-label'), 'สถานีรถไฟ', 'ภาพตรงกับที่ปุ่มบอก'); await p.getByTestId('ota-close').click();
  await p.getByTestId('ota-open').click(); await talk(p, 'pet'); await p.getByTestId('ota-end').click(); await p.locator('.cov').waitFor(); assert.strictEqual(await p.getByTestId('ota-dlg').count(), 0); assert.match(await p.locator('.cov').innerText(), /ตู้กับข้าว|อาหาร/);
  await p.evaluate(() => { document.querySelectorAll('.cov').forEach(e => e.remove()); LV = 'n4'; render() }); await p.getByTestId('ota-open').click(); assert.strictEqual(await p.getByTestId('ota-strip').count(), 0, 'N4 ไม่มีอัลบั้ม (บทสนทนา N4 อยู่หน้าเดิม)'); await p.getByTestId('ota-p-ken').click(); assert.doesNotMatch(await p.getByTestId('ota-end').innerText(), /ไปเจอ/); await p.getByTestId('ota-end').click(); await p.getByTestId('ota-p-ken').waitFor();
  assert.deepStrictEqual(p.errors, []);
});

// ---------- คลังบทสนทนา (อัลบั้มสถานที่ · เจ้าของเลือกแบบ ค 2026-12-24) ----------
const colors = c => { const D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, k = new Set(); let h = 0; for (let i = 0; i < D.length; i += 4) { const v = D[i] << 16 | D[i + 1] << 8 | D[i + 2]; k.add(v); h = (h * 31 + v) | 0 } return [k.size, h] };
const drawn = () => { const L = [...document.querySelectorAll('canvas[data-otapic]')]; return L.length > 0 && L.every(c => c.getContext('2d').getImageData(80, 60, 1, 1).data[3] > 0) };
test('แชท: คลังบทสนทนา แถบรูปเหนือรายชื่อ → อัลบั้ม 10 หัวข้อ รูปไม่ซ้ำกัน → เปิดรูปสลับสุภาพ/กันเองของเรื่องเดียวกัน · ไม่ล้นมือถือ ปุ่มสูงอย่างน้อย 44 (iPad iPhone จอเล็ก)', async (b, base) => {
  await Promise.all([PORT, LAND, PHONE, { width: 320, height: 568 }].map(async vp => { const p = await open(b, base, vp, META(chat())), at = vp.width + ' ', T = k => p.getByTestId(k); await T('ota-open').click();
    const fit = async n => { const g = await p.evaluate(() => { const S = document.querySelector('.ota-sc').getBoundingClientRect(); return { out: [...document.querySelectorAll('.ota-v button,.ota-v b,.ota-v figure')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.ota-strip') && (r.left < S.left - 1 || r.right > S.right + 1) }).map(e => e.outerHTML.slice(0, 80)), low: [...document.querySelectorAll('.ota-v button')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 43.5).map(e => e.outerHTML.slice(0, 80)) } }); assert.deepStrictEqual(g, { out: [], low: [] }, at + n) };
    await fit('รายชื่อ'); const above = await p.evaluate(() => document.querySelector('.ota-strip').getBoundingClientRect().bottom <= document.querySelector('.ota-it').getBoundingClientRect().top); assert(above, at + 'แถบรูปอยู่เหนือรายชื่อ'); assert.strictEqual(await T('ota-strip').locator('button').count(), 10); await p.waitForFunction(drawn); await snap(p, 'ota-album-list-' + vp.width);
    await T('ota-lib').click(); await T('ota-album').waitFor(); await fit('อัลบั้ม'); assert.strictEqual(await T('ota-sw-tr').isVisible(), false); const px = await T('ota-album').locator('canvas').evaluateAll((L, f) => L.map(eval(f)), '(' + colors + ')'); assert.strictEqual(px.length, 10); assert(px.every(x => x[0] > 24), at + 'รูปเรียบเกินไป ' + px.map(x => x[0])); assert.strictEqual(new Set(px.map(x => x[1])).size, 10, at + 'รูปซ้ำกัน'); await snap(p, 'ota-album-' + vp.width);
    await T('ota-t-5').click(); await fit('หน้าอ่าน'); assert.strictEqual(await T('ota-reg-1').getAttribute('aria-pressed'), 'true'); assert.match(await T('ota-log').innerText(), /いらっしゃいませ/); await snap(p, 'ota-read-' + vp.width); await T('ota-reg-2').click(); assert.strictEqual(await T('ota-reg-2').getAttribute('aria-pressed'), 'true'); assert.match(await T('ota-log').innerText(), /おなかすいた/); assert.doesNotMatch(await T('ota-log').innerText(), /いらっしゃいませ/);
    await T('ota-sw-tr').click(); assert.strictEqual(await T('ota-log').locator('small').count(), 0, at + 'สวิตช์คำแปลใช้ในหน้าอ่านด้วย'); await T('ota-sw-tr').click(); await T('ota-back').click(); await T('ota-album').waitFor(); await T('ota-back').click(); await T('ota-p-yui').click(); await T('ota-o-0').waitFor(); assert.deepStrictEqual(p.errors, []); await p.context().close() }));
});

test('แชท: เปิดมือถือครั้งแรกไม่ค้างรอวาดรูปอัลบั้ม (รูปวาดทีละเฟรมหลังมือถือขึ้น) · ลากนิ้วบนแถบรูปและอัลบั้มเลื่อนได้ ไม่เผลอเปิดรูป ไม่เปลี่ยนแท็บ', async (b, base) => {
  const ctx = await b.newContext({ viewport: PHONE, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, META(chat())); await p.goto(base); await p.getByTestId('ota-open').waitFor();
  assert.strictEqual(await p.evaluate(() => { const f = otaPhoto; let n = 0; window.otaPhoto = (...a) => { n++; f(...a) }; otaOpen(); return n }), 0, 'ตอนเปิดยังไม่วาดรูปสถานที่'); await p.waitForFunction(drawn); await p.waitForTimeout(500);
  const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), drag = async (sel, dx, dy) => { const r = await p.locator(sel).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await T('touchStart', x, y); for (let i = 1; i <= 12; i++) { await T('touchMove', x + dx * i / 12, y + dy * i / 12); await p.waitForTimeout(16) } await T('touchEnd'); await p.waitForTimeout(500); return p.evaluate(sel => { const e = document.querySelector(sel); return [tab, !!OTA && (OTA.lib ? OTA.lib.i ?? 'อัลบั้ม' : 'รายชื่อ'), e.scrollLeft, e.scrollTop] }, sel) };
  const a = await drag('.ota-strip', -140, 0); assert(a[0] === 'home' && a[1] === 'รายชื่อ' && a[2] > 60, 'ลากแถบรูป ' + JSON.stringify(a)); await p.getByTestId('ota-lib').tap(); await p.getByTestId('ota-album').waitFor(); const g = await drag('.ota-gd', 0, -140); assert(g[0] === 'home' && g[1] === 'อัลบั้ม' && g[3] > 60, 'ลากอัลบั้ม ' + JSON.stringify(g));
  await p.getByTestId('ota-t-5').tap(); await p.getByTestId('ota-photo').waitFor(); assert.deepStrictEqual(p.errors, []); await ctx.close();
});

test('แชท: คลังบทสนทนาครบ 20 บท ทุกประโยคและคำแปลตรงกับข้อมูล คนพูดมีหน้าทุกคน หน้าไม่ซ้ำกัน · แตะประโยคได้เสียงอ่าน', async (b, base) => {
  const p = await open(b, base, PORT); await p.evaluate(() => { window.__say = []; window.speak = t => window.__say.push(t); otaOpen() }); const n = await p.evaluate(() => D.length); assert.strictEqual(n, 20);
  for (let i = 0; i < n; i++) { const g = await p.evaluate(i => { otbGo({ i }); const pl = s => s.replace(/\{([^|}]*)\|[^}]*\}/g, '$1'), L = [...document.querySelectorAll('.ota-log .ota-m')]; return { jp: L.map(e => { const s = e.querySelector('.ota-b>span[lang]').cloneNode(true); s.querySelectorAll('rt').forEach(r => r.remove()); return s.textContent.trim() }), th: L.map(e => e.querySelector('.ota-b small').textContent.trim()), want: D[i].turns.map(t => [pl(t[1]), t[2]]), face: L.every(e => e.querySelector('canvas[data-ota]')), who: new Set(L.map(e => e.querySelector('canvas[data-ota]').dataset.ota)).size, names: new Set(D[i].turns.map(t => t[0])).size } }, i);
    assert.deepStrictEqual(g.jp, g.want.map(x => x[0]), 'บท ' + (i + 1)); assert.deepStrictEqual(g.th, g.want.map(x => x[1]), 'คำแปลบท ' + (i + 1)); assert(g.face && g.who === g.names, 'หน้าคนพูดบท ' + (i + 1) + ' ' + JSON.stringify([g.who, g.names])) }
  await p.getByTestId('ota-log').locator('button').first().click(); assert.deepStrictEqual(await p.evaluate(() => window.__say), [await p.evaluate(() => otaPl(D[19].turns[0][1]))]);
  const f = await p.evaluate(f => Object.keys(OTA_FACE).map(k => { const c = document.createElement('canvas'); otaFace(c, k); return eval(f)(c)[1] }), '(' + colors + ')'); assert.strictEqual(new Set(f).size, f.length, 'หน้าซ้ำกัน'); assert.deepStrictEqual(p.errors, []);
});

test('แชท: ตัวหนังสือในอัลบั้มและหน้าอ่านชัดทั้งโหมดสว่างและมืด (contrast ≥ 4.5)', async (b, base) => {
  for (const th of ['light', 'dark']) { const p = await open(b, base, PORT, META({ chat: { d: DAY, q: [ALL[0]], t: {}, rd: { '1-1': 1 } } })); await p.evaluate(th => { localStorage.setItem('kn_theme', th); thApply(); otaOpen() }, th);
    const low = () => p.evaluate(() => { const rgb = s => s.match(/[\d.]+/g).map(Number), lum = a => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(a[0]) + .7152 * f(a[1]) + .0722 * f(a[2]) }, bg = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3]) return c } }; return [...document.querySelectorAll('.ota-v *')].filter(e => e.getClientRects().length && !e.closest('.ota-sr') && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())).map(e => { const a = lum(rgb(getComputedStyle(e).color)), z = lum(bg(e)); return [(Math.max(a, z) + .05) / (Math.min(a, z) + .05), e.className + ' ' + e.textContent.slice(0, 20)] }).filter(x => x[0] < 4.5) });
    assert.deepStrictEqual(await low(), [], th + ' รายชื่อ'); await p.evaluate(() => otbGo({})); assert.deepStrictEqual(await low(), [], th + ' อัลบั้ม'); await p.evaluate(() => otbTopic(1)); assert.deepStrictEqual(await low(), [], th + ' หน้าอ่าน'); await p.getByTestId('ota-done').click(); assert.deepStrictEqual(await low(), [], th + ' อ่านจบ'); await snap(p, 'ota-album-' + th); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});

test('แชท: อ่านบทในคลังจบ นับภารกิจวันละครั้งต่อบท ป้ายเขียวและจำนวนอยู่ต่อเมื่อเปิดแอปใหม่ · ชวนอ่านอีกแบบ ครบสองแบบแล้วกลับอัลบั้มที่ตำแหน่งเดิม · ปิดมือถือแล้วหน้าแรกอัปเดต', async (b, base) => {
  const p = await open(b, base, PHONE, META(chat())), T = k => p.getByTestId(k); await T('ota-open').click(); assert.match(await T('ota-lib').innerText(), /0\/20/); await T('ota-lib').click(); await p.evaluate(() => { document.querySelector('.ota-gd').scrollTop = 9999 }); const y = await p.evaluate(() => document.querySelector('.ota-gd').scrollTop); assert(y > 100, 'อัลบั้มเลื่อนได้');
  await T('ota-t-9').click(); await T('ota-done').click(); assert.deepStrictEqual(await p.evaluate(() => [M.pet.d.dlg, M.wk.dlg, M.chat.rd]), [1, 1, { '9-1': 1 }]); await T('ota-next').click(); assert.strictEqual(await T('ota-reg-2').getAttribute('aria-pressed'), 'true', 'ชวนอ่านแบบกันเอง'); await T('ota-done').click(); assert.strictEqual(await p.evaluate(() => M.pet.d.dlg), 2);
  await T('ota-next').click(); await T('ota-album').waitFor(); assert(Math.abs(await p.evaluate(() => document.querySelector('.ota-gd').scrollTop) - y) < 3, 'อัลบั้มอยู่ที่เดิม'); assert.strictEqual(await T('ota-t-9').locator('.ota-y').count(), 2); assert.strictEqual(await T('ota-t-8').locator('.ota-y').count(), 0);
  await T('ota-t-9').click(); await T('ota-done').click(); assert.strictEqual(await p.evaluate(() => M.pet.d.dlg), 2, 'บทเดิมวันเดิมไม่นับซ้ำ'); await snap(p, 'ota-album-done'); await T('ota-close').click(); assert.strictEqual(await p.evaluate(() => document.activeElement.dataset.testid), 'ota-open');
  await p.reload(); await T('ota-open').click(); assert.match(await T('ota-lib').innerText(), /2\/20/); assert.deepStrictEqual(p.errors, []);
});

test('แชท: ทุกทางเข้าบทสนทนา N5 เปิดอัลบั้มในมือถือ (การ์ดหน้าเรียน ภารกิจในสมุดเควส เรียนต่อ) ปิดแล้วอยู่หน้าเดิม · N4 ใช้หน้าบทสนทนาเดิม', async (b, base) => {
  for (const vp of [LAND, PHONE]) { const p = await open(b, base, vp, META({ ...chat([ALL[0]]), chat: { d: DAY, q: [ALL[0]], t: {}, rd: { '1-1': 1, '1-2': 1, '5-2': 1 } } })), T = k => p.getByTestId(k), shut = async (tb, n) => { await T('ota-album').waitFor(); await T('ota-close').click(); assert.strictEqual(await p.evaluate(() => tab), tb, n) };
    await p.evaluate(() => goTab('learn')); await p.evaluate(() => openLv()); assert.match(await T('section-d').innerText(), /อ่านแล้ว 3 จาก 20 บท/); await snap(p, 'ota-learn-' + vp.width); await T('section-d').click(); await T('ota-album').waitFor(); await snap(p, 'ota-learn-open-' + vp.width); await T('ota-t-2').click(); await T('ota-done').click(); await T('ota-back').click(); await shut('learn', 'การ์ดหน้าเรียน'); assert.match(await T('section-d').innerText(), /อ่านแล้ว 4 จาก 20 บท/, 'การ์ดอัปเดตหลังปิด');
    await p.evaluate(() => { goTab('home'); M.pet.d.done = {}; M.pet.d.dlg = 0; qbOpen() }); await T('mission-dlg').click(); await shut('home', 'ภารกิจ'); await p.evaluate(() => resume()); await shut('home', 'เรียนต่อ');
    await p.evaluate(() => { LV = 'n4'; tab = 'learn'; view = 'n5'; render() }); assert.doesNotMatch(await T('section-d').innerText(), /มือถือ/); await T('section-d').click(); await p.locator('.dr').first().waitFor(); assert.strictEqual(await T('ota-dlg').count(), 0); await p.evaluate(() => { LV = 'n5' }); assert.deepStrictEqual(p.errors, []); await p.context().close() }
});

// เจ้าของ 2026-12-23: "คำแปล และ furi ขอเป็นตัวหนังสือเล็กๆข้างบนประโยคแชทภาษาญี่ปุ่นแทน" ขยายมือถือได้ถ้าพื้นที่ไม่พอ
test('แชท: คำแปลไทยและฟุริงะนะเป็นตัวเล็กเหนือประโยคญี่ปุ่นทุกข้อความและตัวเลือก เปิดไว้ตั้งแต่แรกไม่ว่าจำได้แม่นกี่ข้อ · แตะข้อความได้เสียงอ่าน (iPad โทรศัพท์)', async (b, base) => {
  await Promise.all([PORT, PHONE].map(async vp => { const p = await open(b, base, vp, META(chat([ALL[0]]))); await p.evaluate(() => { window.__say = []; window.speak = t => window.__say.push(t) }); const opt = () => p.getByTestId('ota-o-0').innerText();
    await p.getByTestId('ota-open').click(); await p.getByTestId('ota-p-yui').click(); assert.match(await opt(), /^อื้อ ว่าง[\s\S]*うん、ひま/, 'เห็นคำแปลเหนือตัวเลือก');
    await p.getByTestId('ota-log').locator('button').first().click(); assert.deepStrictEqual(await p.evaluate(() => window.__say), ['今日、ひま？']); await pick(p, 1); await pick(p, 0); await p.getByTestId('ota-o-1').waitFor({ timeout: 6000 }); await p.waitForTimeout(300);
    const g = await p.evaluate(() => [...document.querySelectorAll('.ota-log button.ota-b')].map(e => { const R = q => e.querySelector(q).getBoundingClientRect(), th = R('small'), jp = R('span[lang=ja]'), rt = e.querySelector('rt'), fs = q => parseFloat(getComputedStyle(e.querySelector(q)).fontSize); return { up: th.bottom <= (rt ? rt.getBoundingClientRect().top : jp.top) + 3, small: fs('small') < fs('span[lang=ja]') * .85, th: /[ก-๙]/.test(e.querySelector('small').innerText) } }));
    assert(g.length >= 5 && g.every(x => x.up && x.small && x.th), JSON.stringify(g)); assert((await p.getByTestId('ota-log').locator('rt').count()) >= 3); await snap(p, 'ota-above-' + vp.width);
    await p.evaluate(() => { writeJSON('kn5', Object.fromEntries(K.slice(0, 20).map(x => [x.k, { b: 4, d: Date.now() + 9e8 }]))); otaPaint() }); assert.match(await opt(), /[ก-๙]/, 'จำได้แม่น 20 ข้อแล้ว สวิตช์เปิดอยู่ ตัวเลือกยังมีคำแปล');
    assert.deepStrictEqual(p.errors, []); await p.context().close() }));
});

test('แชท: สวิตช์คำแปลและฟุริงะนะแยกกัน ปิดแล้วหายทั้งข้อความและตัวเลือก · จำค่าไว้เมื่อเปิดแอปใหม่ · อ่านย้อนอยู่ตำแหน่งไม่กระโดด · มีเฉพาะหน้าแชท ไม่ล้นมือถือ (iPad iPhone จอเล็ก)', async (b, base) => {
  await Promise.all([PORT, PHONE, { width: 375, height: 667 }, { width: 320, height: 568 }].map(async vp => { const p = await open(b, base, vp, META(chat([ALL[0]]))), sw = k => p.getByTestId('ota-sw-' + k), at = vp.width + ' ', enter = async () => { await p.getByTestId('ota-open').click(); await p.getByTestId('ota-p-yui').click() };
    const see = () => p.evaluate(() => { const q = s => document.querySelectorAll('.ota-ph ' + s); return { th: q('.ota-b small').length, opt: q('.ota-o small').length, rt: q('rt').length, vol: q('.ota-log button.ota-b .ic2').length, n: q('.ota-log button.ota-b').length, name: q('.ota-log button.ota-b')[0].getAttribute('aria-label') } });
    await p.getByTestId('ota-open').click(); assert.strictEqual(await sw('tr').isVisible(), false, at + 'หน้ารายชื่อไม่มีสวิตช์'); await p.getByTestId('ota-p-yui').click(); assert.deepStrictEqual([await sw('tr').getAttribute('aria-checked'), await sw('fu').getAttribute('aria-checked')], ['true', 'true'], at);
    const box = await p.evaluate(() => { const st = document.querySelector('.ota-st'), S = st.getBoundingClientRect(), R = [...st.querySelectorAll('.ota-tm,button')].map(e => e.getBoundingClientRect()).sort((a, b) => a.left - b.left); return { in: R.every(x => x.left >= S.left && x.right <= S.right + .5), gap: R.slice(1).every((x, i) => x.left >= R[i].right - .5), h: Math.min(...R.slice(-3).map(x => x.height)), n: R.length } });
    assert(box.in && box.gap && box.h >= 43.5 && box.n === 4, at + JSON.stringify(box)); let v = await see(); assert(v.th === 1 && v.opt === 2 && v.rt >= 1 && /วันนี้ว่างไหม/.test(v.name), at + JSON.stringify(v)); await snap(p, 'ota-sw-on-' + vp.width);
    await sw('tr').click(); assert.strictEqual(await sw('tr').getAttribute('aria-checked'), 'false'); v = await see(); assert(!v.th && !v.opt && v.rt >= 1 && v.vol === v.n && !/[ก-๙]/.test(v.name.split(' · ')[0]), at + 'ปิดคำแปล ' + JSON.stringify(v));
    await sw('fu').click(); v = await see(); assert(!v.rt && !v.th, at + 'ปิดฟุริงะนะ ' + JSON.stringify(v)); assert.match(await p.getByTestId('ota-log').innerText(), /今日、ひま？/); await pick(p, 1); await pick(p, 0); await p.getByTestId('ota-o-1').waitFor({ timeout: 6000 }); await p.waitForTimeout(300); v = await see(); assert(!v.rt && !v.th && !v.opt && v.n >= 4, at + 'ข้อความใหม่ก็ไม่มี ' + JSON.stringify(v));
    const lone = await p.evaluate(() => [...document.querySelectorAll('.ota-log button.ota-b')].filter(e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange(); let t, n; while ((n = w.nextNode())) if (n.data.trim()) t = n; const k = t.data.trimEnd().length; r.setStart(t, k - 1); r.setEnd(t, k); const a = r.getBoundingClientRect(), i = e.querySelector('.ic2').getBoundingClientRect(); return i.top >= a.bottom - 2 }).map(e => e.innerText)); assert.deepStrictEqual(lone, [], at + 'ไอคอนเสียงตกบรรทัดเดียว'); assert.strictEqual(await p.getByTestId('ota-note').count(), 1, 'คำอธิบายของแมวยังอยู่'); await snap(p, 'ota-sw-off-' + vp.width);
    await p.reload(); await p.getByTestId('ota-open').waitFor(); await enter(); assert.deepStrictEqual([await sw('tr').getAttribute('aria-checked'), await sw('fu').getAttribute('aria-checked')], ['false', 'false'], at + 'จำค่าไว้');
    const log = f => p.evaluate(f => { const l = document.querySelector('.ota-log'); if (f != null) l.scrollTop = f; return { top: l.scrollTop, end: l.scrollHeight - l.clientHeight - l.scrollTop, y: l.querySelectorAll('.ota-m')[2].getBoundingClientRect().top - l.getBoundingClientRect().top } }, f);
    await sw('tr').click(); await sw('fu').click(); v = await see(); assert(v.th === v.n && v.opt === 2 && v.rt >= 1, at + 'เปิดกลับ ' + JSON.stringify(v)); assert((await log()).end < 2, at + 'อยู่ข้อความล่าสุดเหมือนเดิม');
    await p.addStyleTag({ content: '.ota-log{max-height:150px}' }); const y = await log().then(g => log(g.top + g.y - 6)); assert(y.end > 8, at + 'เลื่อนย้อนอยู่ ' + JSON.stringify(y)); await sw('tr').click(); const z = await log(); assert(Math.abs(z.y - y.y) < 3, at + 'ข้อความที่อ่านอยู่ไม่กระโดด ' + JSON.stringify([y, z]));
    assert.deepStrictEqual(p.errors, []); await p.context().close() }));
});

test('แชท: แถบบนของมือถือ ซ้ายเป็นเวลาจริง เดินเองทุกนาทีไม่ต้องเปิดใหม่ ทั้งรายชื่อและแชท · สวิตช์ชิดมุมขวาบนข้างปุ่มปิด (iPad iPhone จอเล็ก)', async (b, base) => {
  await Promise.all([PORT, LAND, PHONE, { width: 375, height: 667 }, { width: 320, height: 568 }].map(async vp => { const p = await open(b, base, vp, META(chat([ALL[0]]))), t = p.getByTestId('ota-time'), at = vp.width + ' '; await p.getByTestId('ota-open').click();
    assert.strictEqual(await t.innerText(), '19:00', at); assert.doesNotMatch(await p.getByTestId('ota-dlg').innerText(), /おたより/); await p.getByTestId('ota-p-yui').click(); await p.clock.setFixedTime(new Date(DAY + 'T19:01:20')); await p.waitForFunction(() => document.querySelector('[data-testid=ota-time]').textContent === '19:01', null, { timeout: 3000 });
    const g = await p.evaluate(() => { const B = s => document.querySelector(s).getBoundingClientRect(), st = B('.ota-st'), tm = B('.ota-tm'), tr = B('[data-testid=ota-sw-tr]'), fu = B('[data-testid=ota-sw-fu]'), x = B('[data-testid=ota-close]'); return { left: tm.left - st.left, gap: tr.left - tm.right, order: tr.right <= fu.left + .5, near: x.left - fu.right, end: st.right - x.right } });
    assert(g.left >= 8 && g.left <= 24 && g.gap >= 4 && g.order && g.near >= -.5 && g.near <= 8 && g.end >= 0 && g.end <= 6, at + JSON.stringify(g)); await snap(p, 'ota-top-' + vp.width); assert.deepStrictEqual(p.errors, []); await p.context().close() }));
});

test('แชท: มือถือขยายให้คำแปลกับฟุริงะนะไม่อัดแน่น เห็นข้อความล่าสุดอย่างน้อย 2 ข้อความเหนือตัวเลือก (iPad ตั้ง/นอน mini โทรศัพท์)', async (b, base) => {
  await Promise.all([PORT, LAND, MINI, PHONE].map(async vp => { const p = await open(b, base, vp, META(chat())); await p.getByTestId('ota-open').click(); await p.getByTestId('ota-p-ken').click(); await pick(p, 1); await pick(p, 0); await p.getByTestId('ota-o-0').waitFor({ timeout: 6000 }); await p.waitForTimeout(500);
    const g = await p.evaluate(() => { const l = document.querySelector('.ota-log').getBoundingClientRect(), ph = document.querySelector('.ota-ph').getBoundingClientRect(); return { n: [...document.querySelectorAll('.ota-log .ota-m')].filter(e => { const r = e.getBoundingClientRect(); return r.top >= l.top - 1 && r.bottom <= l.bottom + 1 }).length, w: ph.width, h: ph.height } });
    await snap(p, 'ota-room-' + vp.width); assert(g.n >= 2, vp.width + ' ' + JSON.stringify(g)); assert.deepStrictEqual(p.errors, []); await p.context().close() }));
});

test('แชท: แมวเดินมานั่งข้างมือถือ ตัวแมวและฟองคำพูดไม่ถูกมือถือหรือปุ่มในฉากบัง · มือถืออยู่ในจอ ปุ่มสูงอย่างน้อย 44 · หมุนจอแล้วยังถูกที่ (iPad ตั้ง/นอน mini โทรศัพท์)', async (b, base) => {
  await Promise.all([[PORT, LAND], [LAND, PORT], [MINI, null], [PHONE, null]].map(async ([vp, next]) => {
    const p = await open(b, base, vp, META(chat())); await p.getByTestId('ota-open').click(); await p.getByTestId('ota-p-yui').click();
    const look = async nm => { await p.waitForFunction(() => { const c = PixelCat._t.cat; return Math.abs(c.x - otaSpot()) <= 2 && !['walk', 'turnOut', 'turnIn'].includes(c.mode) }, null, { timeout: 9000 }); await p.evaluate(() => otaSay('ゆい เป็นเพื่อนสนิท พูดกันเองได้เลย ไม่ต้องลงท้าย です ます', 6000)); await p.waitForTimeout(700);
      const g = await p.evaluate(() => { const B = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom } }, cv = document.getElementById('petcv').getBoundingClientRect(), Z = cv.width / 160, c = PixelCat._t.cat, k = PixelCat._t.headAt(), hit = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
        const ph = B(document.querySelector('.ota-ph')), cat = { l: cv.left + (c.x + 8) * Z, r: cv.left + (c.x + 40) * Z, t: cv.top + k.y * Z, b: cv.top + 85 * Z }, bub = B(document.querySelector('.scn .scb')), on = [...document.querySelectorAll('.hscn .qbk-btn,.hscn .scq,.hscn .ota-ic')].map(B);
        return { ph, W: innerWidth, H: innerHeight, cat: hit(ph, cat), bub: hit(ph, bub), box: bub, btn: on.filter(x => hit(x, bub)), in: bub.l >= 0 && bub.r <= innerWidth, small: [...document.querySelectorAll('.ota-ph button')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 43.5).length } });
      await snap(p, 'ota-' + nm); assert(!g.cat && !g.bub && !g.btn.length && g.in && !g.small, nm + ' ' + JSON.stringify(g)); assert(g.ph.l >= 0 && g.ph.r <= g.W && g.ph.t >= 0 && g.ph.b <= g.H, nm + ' มือถือล้นจอ ' + JSON.stringify(g.ph)) };
    await look(vp.width + ''); if (next) { await p.setViewportSize(next); await p.waitForTimeout(500); await look(vp.width + '-' + next.width) } assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('แชท: ไอคอนมือถือไม่ทับสมุดเควส ปุ่ม ? ปุ่มพัสดุ ป้ายไฟ แถบบน และกดถึงจริง · หน้าแรกยังพอดีจอ (iPad ตั้ง/นอน mini 9.7" โทรศัพท์)', async (b, base) => {
  const M0 = META({ ...chat(), ord: [{ id: 'N1', it: { jerky: 1 }, sh: 'std', at: Date.parse(DAY + 'T10:00:00'), eta: Date.parse(DAY + 'T18:00:00') }] });
  await Promise.all([PORT, LAND, MINI, { width: 1024, height: 768 }, PHONE].map(async vp => {
    const p = await open(b, base, vp, M0, DAY + 'T22:30:00'); await p.getByTestId('parcel-open').waitFor(); await p.waitForTimeout(400);
    const g = await p.evaluate(() => { const B = q => { const e = document.querySelector('#app ' + q); return e && e.getBoundingClientRect() }, hit = (a, b) => a && b && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1, ic = B('.ota-ic'), pv = B('.ota-pv'), sc = B('.hscn');
      const L = ['.qbk-btn', '.scq', '.nspop', '.sal-led', '.htop .st', '.wal', '.hpet', '.hcta'], at = document.elementFromPoint(ic.left + ic.width / 2, ic.top + ic.height / 2);
      return { ic: L.filter(q => hit(ic, B(q))), pv: L.filter(q => hit(pv, B(q))), tap: !!at.closest('.ota-ic'), size: ic.width >= 44 && ic.height >= 44, inn: ic.bottom <= sc.bottom + 400, scroll: document.documentElement.scrollHeight - innerHeight, sx: document.documentElement.scrollWidth - innerWidth } });
    await snap(p, 'ota-icon-' + vp.width); assert.deepStrictEqual([g.ic, g.pv, g.tap, g.size], [[], [], true, true], vp.width + ' ' + JSON.stringify(g)); assert(g.sx <= 0 && (vp.width < 700 || g.scroll <= 1), vp.width + ' ' + JSON.stringify(g)); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

test('แชท: กระต่าย/หมายังไม่มีฉากพิกเซล คุยกับเพื่อนได้ คำอธิบายอยู่ในแชท ไม่มีเรื่องของแมว · ปัดเปลี่ยนแท็บไม่ทำงานระหว่างเปิดมือถือ · ยังไม่ตั้งชื่อสัตว์เลี้ยงไม่มีไอคอน', async (b, base) => {
  const p = await open(b, base, PORT, META({ chat: { d: '2026-12-01', q: [], t: {} }, pet: { sp: 1 } })); assert.deepStrictEqual((await saved(p)).q.map(x => x[0]), ['yui1', 'ken1', 'takuya1']); await p.getByTestId('ota-open').click(); await p.getByTestId('ota-p-yui').click(); await pick(p, 1); await p.getByTestId('ota-note').waitFor({ timeout: 6000 });
  assert.strictEqual(await p.evaluate(() => swOk({ target: document.querySelector('.ota-log') })), false); await p.keyboard.press('Escape'); for (const w of ['yui', 'ken', 'takuya']) { await p.getByTestId('ota-open').click(); await talk(p, w); await p.keyboard.press('Escape') }
  await p.clock.setFixedTime(new Date('2027-02-03T09:00:00')); await p.reload(); await p.getByTestId('ota-open').waitFor(); const q3 = (await saved(p)).q.map(x => x[0]); assert.strictEqual(q3.length, 6); assert(!q3.includes('pet1'), 'ข้ามเรื่องของแมว ' + q3); assert.deepStrictEqual(p.errors, []);
  const q = await newPage(b, { viewport: PORT, reduce: true }); await q.goto(base); await q.waitForTimeout(300); assert.strictEqual(await q.getByTestId('ota-open').count(), 0); assert.deepStrictEqual(q.errors, []);
});

test('แชท: เปิดอนิเมชันปกติ ข้อความขึ้นทีละบรรทัดหลังจุดกำลังพิมพ์ · แชทยาวเลื่อนไปข้อความล่าสุดเอง · โหมดมืดข้อความอ่านออก', async (b, base) => {
  const p = await open(b, base, PHONE, META(chat()), DAY + 'T19:00:00', false); await p.evaluate(() => { writeStr('kn_theme', 'dark'); thApply(); render() }); await p.getByTestId('ota-open').click(); await p.getByTestId('ota-p-ken').click(); await pick(p, 0); await p.getByTestId('ota-typing').waitFor({ timeout: 3000 }); await p.getByTestId('ota-note').waitFor({ timeout: 6000 });
  for (const k of RIGHT.ken) await pick(p, k); await p.getByTestId('ota-end').waitFor({ timeout: 9000 }); await p.waitForTimeout(400); await snap(p, 'ota-dark');
  const g = await p.evaluate(() => { const l = document.querySelector('.ota-log'), rgb = s => s.match(/[\d.]+/g).map(Number), lum = a => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(a[0]) + .7152 * f(a[1]) + .0722 * f(a[2]) }; return { over: l.scrollHeight > l.clientHeight, end: Math.round(l.scrollHeight - l.scrollTop - l.clientHeight), cr: [...document.querySelectorAll('.ota-b')].map(e => { const s = getComputedStyle(e), a = lum(rgb(s.color)), b = lum(rgb(s.backgroundColor)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }) } });
  assert(g.over && g.end <= 1, JSON.stringify(g)); assert(Math.min(...g.cr) >= 4.5, 'contrast ' + Math.min(...g.cr)); assert.deepStrictEqual(p.errors, []);
});

test('แชท: ทุกเรื่องคุยจบได้ในแอปทั้งลองตอบผิดทุกข้อ · เรื่องใหม่ของคนเดิมต่อท้ายเรื่องเก่าพร้อมวันที่ · ข้อความไม่ล้นกรอบ · ปุ่มไปเจอกันเปิดบทถูก (โทรศัพท์)', async (b, base) => {
  const p0 = await open(b, base, PHONE), T = await doneT(p0), ids = Object.keys(T), who = await p0.evaluate(() => Object.fromEntries(CHATS.map(c => [c.id, [c.p, c.end.d || '']]))); await p0.context().close();
  const run = async id => { const i = ids.indexOf(id), q = ids.slice(0, i + 1).map((k, j) => [k, `2026-12-${String(10 + j)}`]), t = Object.fromEntries(ids.slice(0, i).map(k => [k, T[k]])), p = await open(b, base, PHONE, META(chat(q, { t }))); await p.getByTestId('ota-open').click(); await talk(p, who[id][0], true);
    const g = await p.evaluate(() => { const l = document.querySelector('.ota-log'), W = l.clientWidth; return { sx: l.scrollWidth - W, out: [...l.querySelectorAll('.ota-b,.ota-note')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.innerText), days: l.querySelectorAll('.ota-day').length, notes: l.querySelectorAll('.ota-note').length } }), same = q.filter(x => who[x[0]][0] === who[id][0]).length;
    assert(g.sx <= 0 && !g.out.length && g.days === same && g.notes >= 2, id + ' ' + JSON.stringify(g)); await snap(p, 'ota-story-' + id);
    if (who[id][1]) { await p.getByTestId('ota-end').click(); await p.getByTestId('ota-photo').waitFor(); assert.strictEqual(await p.evaluate(() => D[OTA.lib.i].l + '-' + D[OTA.lib.i].p), who[id][1], id) } assert.deepStrictEqual(p.errors, [], id); await p.context().close() };
  for (let i = 0; i < ids.length; i += 3) await Promise.all(ids.slice(i, i + 3).map(run));
});

test('แชท: ภาพหน้าแมวในแชทเห็นหัวครบทั้งใบ (หู แก้ม คาง) ไม่มีเศษหางติดมา ทุกลายขน · ใส่หมวกและแว่นก็เห็นหน้าครบ', async (b, base) => {
  const p = await open(b, base, PORT);
  const r = await p.evaluate(() => { const T = PixelCat._t, P = T.POSES.sit(0), bad = []; let n = 0;
    const top = (x, y) => { let q = null, z = -1e9; for (const w of P.parts) if (w.sdf(x + .5, y + .5) < 0 && w.z >= z) { q = w; z = w.z; } return q; }, near = (x, y) => P.parts.reduce((a, w) => { const e = w.sdf(x + .5, y + .5); return e < a[1] ? [w, e] : a; }, [null, 9])[0];
    const hex = (d, i) => d[i + 3] ? '#' + [0, 1, 2].map(j => d[i + j].toString(16).padStart(2, '0')).join('') : null;
    for (const [coat, acc] of [...Object.keys(T.COATS).map(c => [c, 'none']), ['cream', 'straw'], ['cream', 'knit'], ['cream', 'megane'], ['black', 'kitsune']]) { M.pet.coat = coat; M.pet.acc = acc; const c = document.createElement('canvas'); otaFace(c, 'pet'); const N = c.width, d = c.getContext('2d').getImageData(0, 0, N, N).data, g = PixelCat.frame('sit', 0, 'light', coat, acc); let best = null;
      for (let oy = 0; oy <= 48 - N; oy++) for (let ox = 0; ox <= 48 - N; ox++) { let hit = 0; for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) if (hex(d, (y * N + x) * 4) === (g[y + oy][x + ox] || null)) hit++; if (!best || hit > best.hit) best = { hit, ox, oy }; }
      const { ox, oy } = best, at = `${coat} ${acc}`; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const u = x - ox, v = y - oy, inn = u >= 0 && v >= 0 && u < N && v < N, q = top(x, y);
        if (q && (q.name === 'head' || /^ear/.test(q.name || ''))) { n++; if (!inn) bad.push(`${at} หัวถูกตัด ${x},${y}`); else if (hex(d, (v * N + u) * 4) !== g[y][x]) bad.push(`${at} หัวไม่ตรง ${x},${y}`); }
        if (inn && hex(d, (v * N + u) * 4) && y > 19 && (near(x, y) || {}).name === 'tail') bad.push(`${at} เศษหาง ${x},${y}`); } }
    return { bad, n }; });
  assert(r.n > 5000, 'ต้องตรวจทุกจุดของหัว ' + r.n); assert.deepStrictEqual(r.bad.slice(0, 10), [], `ภาพหน้าแมวผิด ${r.bad.length} จุด`); assert.deepStrictEqual(p.errors, []);
});
