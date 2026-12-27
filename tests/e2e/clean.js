// e2e: บั๊กที่เจอตอนตรวจทั้งแอป 2026-12-23 (เจ้าของ: "ในหน้าสถิติ มีบางครั้งที่กด2ทีแล้วหน้าจอขยายและเลื่อนลง ... ตรวจสอบบั๊คเพิ่มเติมในแอพทั้งหมด") · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const http = require('http');
const { assert, fs, path, ROOT, SEED, test, newPage, snap, mockCloud, cloudPage, login } = require('./harness');

const PLACES_ALL = ['garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine', 'onsen', 'market'];
const RICH = { ...SEED, tips: Object.fromEntries(['room', ...PLACES_ALL].map(k => [k, 1])), place: { at: 'room', got: PLACES_ALL }, kbl: [['test:seed', 900, 1, 'ทดสอบ']], pet: { ...SEED.pet, energy: 300, cl: 1, tip: { carry: 1 }, food: { milk: 2 } } };
async function open(b, base, viewport, seed = RICH, o = {}) {
  const p = await newPage(b, { viewport, reduce: true, ...o });
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') } }, seed);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); return p;
}

// กติกาของ Safari: ค่า touch-action ที่มีผล = ของชิ้นนั้นรวมกับของแม่ แต่กล่องที่มี overflow เริ่มนับใหม่เป็น auto → auto = แตะสองทีแล้วซูม
test('แตะสองทีไม่ซูมทุกหน้า: ทุกชิ้นในทุกแท็บ หน้าย่อย และหน้าต่าง มี touch-action กันซูมแม้อยู่ในกล่อง overflow · ช่องเขียนยังรับนิ้วเอง', async (b, base) => {
  const p = await open(b, base, { width: 1180, height: 820 });
  const free = () => p.evaluate(() => { const eff = e => { const s = getComputedStyle(e), t = s.touchAction; let up = e.parentElement ? eff(e.parentElement) : 'auto'; if (/auto|scroll|hidden/.test(s.overflowX + s.overflowY)) up = 'auto'; return t === 'auto' ? up : up === 'none' ? 'none' : t; };
    return [...new Set([...document.querySelectorAll('body *')].filter(e => e.getClientRects().length && /auto|pinch/.test(eff(e))).map(e => e.tagName + '.' + (e.getAttribute('class') || '')))].slice(0, 5) });
  const steps = [['หน้าแรก', () => goTab('home')], ['สมุดเควส', () => qbOpen()], ['ให้อาหาร', () => { qbShut(); feedOpen() }], ['เรียน', () => { shClose(); goTab('learn') }], ['การ์ด', () => openDs('k')], ['ควิซ', () => { mode = 'quiz'; go() }],
    ['บทสนทนา', () => { tab = 'learn'; nv('d') }], ['คลังบทสนทนา', () => openDs('d')], ['อ่านในคลัง', () => otbTopic(1)], ['ไวยากรณ์', () => { otaShut(OTA.o); openDs('g'); gOpen(0) }], ['ความคืบหน้า', () => goTab('stats')], ['เป้าหมาย', () => setGoal()], ['ผิดบ่อย', () => { document.querySelector('.cov').remove(); goTab('mis') }],
    ['ร้านค้า', () => goTab('shop')], ['ถุงโชคดี', () => shBagAsk()], ['โปรไฟล์', () => { shClose(); goTab('me') }], ['คลังสะสม', () => goMe('card')], ['แต่งตัว', () => dressOpen()], ['แผนที่', () => { shClose(); goTab('home'); placeAsk() }]];
  for (const [n, f] of steps) { await p.evaluate(f); await p.waitForTimeout(60); assert.deepStrictEqual(await free(), [], n + ': ยังมีชิ้นที่แตะสองทีแล้วซูมได้') }
  await p.evaluate(() => { document.querySelectorAll('.cov').forEach(x => x.remove()); openDs('k'); mode = 'write'; go() });
  assert.strictEqual(await p.getByTestId('write-canvas').first().evaluate(e => getComputedStyle(e).touchAction), 'none');
  assert.deepStrictEqual(p.errors, []);
});

test('สีใน CSS: ตัวแปร var(--x) ทุกตัวที่ไม่มีค่าสำรองต้องประกาศไว้ (ไม่งั้นกรอบ/สีหายเงียบๆ) · ปุ่มตั๋วและช่องตราของสถานีมีกรอบ', async (b, base) => {
  const css = fs.readFileSync(path.join(ROOT, 'css/style.css'), 'utf8'), js = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8')).join('\n');
  const have = new Set([...(css + js).matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1])), miss = new Set([...(css + js).matchAll(/var\((--[\w-]+)\s*\)/g)].map(m => m[1]).filter(v => !have.has(v)));
  assert.deepStrictEqual([...miss], []);
  const p = await open(b, base, { width: 820, height: 1180 });
  await p.evaluate(() => staTixView()); assert.strictEqual(await p.getByTestId('sta-dest-osaka').evaluate(e => getComputedStyle(e).borderTopStyle), 'solid');
  await snap(p, 'ตู้ตั๋ว');
  await p.evaluate(() => staStampView()); assert.strictEqual(await p.locator('.sta-empty').evaluate(e => getComputedStyle(e).borderTopStyle), 'dashed');
  await snap(p, 'ตราประทับ'); assert.deepStrictEqual(p.errors, []);
});

test('iPhone จอเตี้ย (แนวนอน 844×390 667×375 · แนวตั้งจอเล็ก 375×667 · มีแถบ Safari 390×664): ความคืบหน้าปฏิทินไม่ซ้อนกัน · ร้านค้าเห็นสินค้า · สมุดเควสและหน้าต่างที่สูงกว่าจอเลื่อนถึงปุ่มปิดด้านบน', async (b, base) => {
  for (const [width, height] of [[844, 390], [667, 375], [375, 667], [390, 664]]) { const vp = { width, height };
    const p = await open(b, base, vp), n = vp.width + '×' + vp.height;
    await p.evaluate(() => goTab('stats'));
    const c = await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), d = [...document.querySelectorAll('.stc-d')].map(e => e.getBoundingClientRect()); return { w: d[0].width, bot: Math.max(...d.map(x => x.bottom)), card: r('.stc-card').bottom, kp: r('.stc-l .kp').top } });
    assert(c.w >= 30 && c.bot <= c.card && c.card <= c.kp, n + ' ปฏิทินไม่ยุบ ไม่ล้นการ์ด ' + JSON.stringify(c)); await snap(p, 'ความคืบหน้า-' + n);
    await p.evaluate(() => goTab('shop')); await p.waitForTimeout(80);
    const s = await p.evaluate(() => ({ rows: [...document.querySelectorAll('.nsrow:not(.nsoff)')].filter(e => { const r = e.getBoundingClientRect(), m = e.closest('.nsmain').getBoundingClientRect(); return r.bottom <= m.bottom + 1 }).length, pager: !!document.querySelector('.nspg'), nav: (scrollTo(0, 1e5), Math.round(document.getElementById('nav').getBoundingClientRect().top - document.querySelector('.nspc').getBoundingClientRect().bottom)) }));
    assert(s.rows === 5 && !s.pager && s.nav >= 0, n + ' ร้านแสดงอาหารครบ 5 ชิ้นไม่ต้องแบ่งหน้า เลื่อนสุดแล้วจอคอมไม่จมใต้แถบล่าง ' + JSON.stringify(s)); await snap(p, 'ร้านค้า-' + n);
    for (const [k, f, q] of [['สมุดเควส', () => { goTab('home'); qbOpen() }, '[data-testid=quest-close]'], ['แก้ชื่อ', () => { document.querySelectorAll('.cov').forEach(x => x.remove()); pfEdit() }, '.cdl h2']]) {
      await p.evaluate(f); const r = await p.evaluate(q => { const o = document.querySelector('.cov'); o.scrollTop = 0; const t = document.querySelector(q).getBoundingClientRect().top, d = o.querySelector('.cdl'); o.scrollTop = 1e5; const bot = d.getBoundingClientRect().bottom; o.scrollTop = 0; return { t, bot, ih: innerHeight } }, q);
      assert(r.t >= 0 && r.bot <= r.ih, `${n} ${k}: เลื่อนถึงทั้งขอบบนและขอบล่าง ` + JSON.stringify(r)); await snap(p, k + '-' + n);
    }
    assert.deepStrictEqual(p.errors, []); await p.context().close();
  }
});

test('การ์ดสะสมตราอ่านเลขวันได้: ตรารอยเท้าไม่ทับเลขวันที่ ทั้งหน้าความคืบหน้าและสมุดเควส', async (b, base) => {
  const days = Object.fromEntries([...Array(23)].map((_, i) => ['2026-12-' + String(i + 1).padStart(2, '0'), 30]));
  const p = await open(b, base, { width: 1180, height: 820 }, { ...RICH, days }, { clock: new Date('2026-12-23T11:00:00').getTime() });
  const top = sel => p.evaluate(sel => [...document.querySelectorAll(sel)].map(i => { const r = i.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), bg = getComputedStyle(i).backgroundColor; return e === i && !/, 0\)$/.test(bg) }), sel);
  await p.evaluate(() => goTab('stats')); let r = await top('.stc-d.ok i'); assert(r.length === 23 && r.every(Boolean), 'หน้าความคืบหน้า ' + JSON.stringify(r)); await snap(p, 'ความคืบหน้า');
  await p.evaluate(() => { goTab('home'); qbOpen() }); r = await top('.qbk-d[data-ok] i'); assert(r.length === 23 && r.every(Boolean), 'สมุดเควส ' + JSON.stringify(r)); await snap(p, 'สมุดเควส');
  assert.deepStrictEqual(p.errors, []);
});

test('ความสนิทเต็ม: ถึง 120 แล้วไม่ขึ้นเศษเกินส่วน (135 / 120)', async (b, base) => {
  const p = await open(b, base, { width: 1180, height: 820 }, { ...RICH, pet: { ...RICH.pet, bond: 135 } });
  const t = await p.getByTestId('pet-bond').innerText(); assert(/135 · เต็มแล้ว/.test(t) && !t.includes('/ 120'), t);
  assert.deepStrictEqual(p.errors, []);
});

test('ผิดบ่อย: ฝึกคานะเจอคะตะคะนะที่ผิด แม้หน้าเรียนตั้งไว้เป็นฮิระงะนะ และแม้ยังไม่ถึงเวลาทบทวน · ภารกิจทบทวนคำที่เคยผิดไปหมวดที่มีข้อผิด', async (b, base) => {
  const p = await open(b, base, { width: 820, height: 1180 });
  await p.evaluate(() => { localStorage.setItem('ka1', JSON.stringify({ 'ア': { b: 1, w: 3, d: Date.now() + 864e5 } })); goTab('mis') });
  await p.locator('button:has-text("ฝึกคานะ")').click(); assert.strictEqual(await p.getByTestId('study-term').innerText(), 'ア');
  await p.evaluate(() => { goTab('home'); misGo() }); assert.strictEqual(await p.getByTestId('study-term').innerText(), 'ア');
  await p.evaluate(() => { localStorage.removeItem('ka1'); misGo() }); assert((await p.locator('#app').innerText()).includes('ยังไม่มีข้อที่ตอบผิด'));
  assert.deepStrictEqual(p.errors, []);
});

test('บทสนทนา: อ่านบทที่ 1 ของ N5 แล้ว บทที่ 1 ของ N4 ยังนับเป็นภารกิจได้ในวันเดียวกัน', async (b, base) => {
  const p = await open(b, base, { width: 820, height: 1180 });
  const r = await p.evaluate(() => { tab = 'learn'; nv('d'); pdd(0); pdd(0); const a = M.pet.d.dlg; LV = 'n4'; render(); const btn = document.querySelector('#app').innerText.includes('อ่านจบแล้ว'); pdd(0); const c = M.pet.d.dlg; LV = 'n5'; return [a, btn, c] });
  assert.deepStrictEqual(r, [1, true, 2]); assert.deepStrictEqual(p.errors, []);
});

test('ข้อความบอกทางตรงกับหน้าจริง: ไม่อ้าง "หน้าสถิติ" ที่ไม่มีแล้ว · จ่ายเงินแล้วชี้ไปแท็บเรียน · จำนวนข้อต่อวันนับทุกข้อที่ตอบ · ตลาดเช้าก่อนตี 5 บอกว่าเปิดวันนี้', async (b, base) => {
  const files = ['about.html', 'privacy.html', 'terms.html', ...fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f)];
  const bad = files.filter(f => fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').some(l => !l.trim().startsWith('//') && l.includes('หน้าสถิติ')));
  assert.deepStrictEqual(bad, []);
  assert(!/นับเฉพาะข้อที่ตอบถูก/.test(fs.readFileSync(path.join(ROOT, 'js/onboard.js'), 'utf8')), 'tick() นับทุกข้อที่ตอบ ทั้งถูกและผิด');
  const p = await open(b, base, { width: 820, height: 1180 }, RICH, { clock: new Date('2026-12-23T03:00:00').getTime() });
  assert.match(await p.evaluate(() => mktChip()), /เปิดวันนี้ 5:00/);
  await p.clock.setFixedTime(new Date('2026-12-23T15:00:00')); assert.match(await p.evaluate(() => mktChip()), /เปิดพรุ่งนี้ 5:00/);
  // กลับจากหน้าชำระเงินแล้วเห็นสิทธิ์: ข้อความบอกแท็บที่การ์ดระดับอยู่จริง
  const db = mockCloud(), q = await cloudPage(b, base, db); await q.evaluate(() => goMe('acct')); await login(q); await q.waitForSelector('button:text-is("ออกจากระบบ")'); db.ent = ['n4'];
  await q.evaluate(() => buyWatch('n4', 1)); await q.getByTestId('buy-done').waitFor({ timeout: 8000 }); assert.match(await q.getByTestId('buy-done').innerText(), /แท็บเรียน/); await q.locator('.cdl button:text-is("ตกลง")').click();
  await q.evaluate(() => goTab('learn')); assert.strictEqual(await q.getByTestId('path-n4').count(), 1);
  assert.deepStrictEqual(p.errors, []);
});

test('ซิงก์: ต่ออายุการเข้าสู่ระบบครั้งเดียวแม้เรียกพร้อมกัน · เซิร์ฟเวอร์ตอบ 429 ไม่ทำให้หลุดจากระบบ · ตอบข้อเพิ่มระหว่างรอข้อมูลจากคลาวด์ไม่ถูกเขียนทับ', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db);
  await p.evaluate(() => goMe('acct')); await login(p); await p.waitForSelector('button:text-is("ออกจากระบบ")'); await p.waitForFunction(() => !cloudBusy);
  const n = () => db.calls.filter(c => c.includes('grant_type=refresh_token')).length, n0 = n();
  await p.evaluate(() => { CS.exp = 0; return Promise.all([cloudToken(), cloudToken(), cloudToken()]) }); assert.strictEqual(n() - n0, 1);
  await p.context().route('https://sb.test/auth/v1/token**', r => r.fulfill({ status: 429, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: '{"msg":"rate"}' }));
  assert.strictEqual(await p.evaluate(() => { CS.exp = 0; return cloudToken().then(() => 'ok', e => e.status) }), 429);
  assert(await p.evaluate(() => cloudIn()), 'ยังอยู่ในระบบ'); await p.context().unroute('https://sb.test/auth/v1/token**');
  // คลาวด์มีรุ่นใหม่กว่า เครื่องนี้ไม่มีของใหม่ แต่ผู้ใช้ตอบข้อเพิ่มพอดีระหว่างรอ
  await p.evaluate(() => { CS.exp = Date.now() + 36e5; return cloudSync(true, { quiet: true }) }); db.row = { ...db.row, rev: db.row.rev + 5, data: { ...db.row.data, kv1: { x: { b: 2, w: 0, d: 1 } } } };
  let once = true; await p.context().route('https://sb.test/rest/v1/progress?select**', async r => { if (once) { once = false; await p.evaluate(() => localStorage.setItem('kw1', JSON.stringify({ ใหม่: { b: 3, w: 0, d: 1 } }))) } return r.fallback() });
  await p.evaluate(() => { cloudSync(true, { quiet: true }) });
  await p.locator('.cdl:has-text("ความคืบหน้าไม่ตรงกัน")').waitFor({ timeout: 5000 });
  assert(await p.evaluate(() => readJSON('kw1')['ใหม่'].b === 3), 'ข้อที่เพิ่งตอบยังอยู่');
});

test('พัสดุมาถึงระหว่างพิมพ์หรือเขียนอยู่แท็บอื่น: ไม่วาดหน้าใหม่ทับ · อยู่หน้าแรกกล่องโผล่เอง', async (b, base) => {
  const p = await open(b, base, { width: 820, height: 1180 });
  const ord = () => p.evaluate(() => { M.ord = [{ id: 'A1', it: { jerky: 1 }, sh: 'exp', at: Date.now(), eta: Date.now() + 150 }]; nsArm() });
  await p.evaluate(() => goMe('backup')); await p.evaluate(() => { document.getElementById('app').firstElementChild.dataset.keep = '1' }); await ord(); await p.waitForTimeout(450);
  assert.strictEqual(await p.locator('[data-keep]').count(), 1);
  await p.evaluate(() => goTab('home')); await ord(); await p.evaluate(() => render()); await p.getByTestId('parcel-open').waitFor({ timeout: 2000 });
  assert.deepStrictEqual(p.errors, []);
});

test('ป้ายลดราคาห้อยในร้านสะดวกซื้อ: แกว่งทั้งแผ่น เป็นสี่เหลี่ยมเต็มทุกจังหวะ ไม่แตกเป็นขั้น', async (b, base) => {
  const p = await open(b, base, { width: 1180, height: 820 });
  const r = await p.evaluate(() => { const T = PixelCat._t, s = T.scenes.konbini, k = { ...T.palOf('konbini', 'light'), pop: '#ff00fe', pop2: '#ff00fe' }; return [...Array(12)].map((_, i) => { const c = document.createElement('canvas'); c.width = 160; c.height = 90; const g = c.getContext('2d'); s.live(g, k, { P: true, ms: i * 500, t: i }); const d = g.getImageData(60, 0, 32, 20).data; let n = 0, x0 = 99, x1 = 0, y0 = 99, y1 = 0;
    for (let q = 0; q < d.length; q += 4) if (d[q] > 250 && d[q + 1] < 5 && d[q + 2] > 250) { const x = q / 4 % 32, y = q / 128 | 0; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } return { n, box: (x1 - x0 + 1) * (y1 - y0 + 1), x0 } }) });
  assert(r.every(q => q.n > 100 && q.n === q.box), JSON.stringify(r)); assert(new Set(r.map(q => q.x0)).size > 1, 'ยังแกว่ง'); assert.deepStrictEqual(p.errors, []);
});

test('บทสนทนาบนโทรศัพท์: ปุ่ม ふりがな Romaji คำแปล อยู่บรรทัดเดียว ไม่ตัดคำ ไม่ล้นจอ', async (b, base) => {
  for (const width of [390, 375]) { const p = await open(b, base, { width, height: 740 }); await p.evaluate(() => { D[0].turns[0][1] += ' Ohayou gozaimasu.'; tab = 'learn'; nv('d') }); // แพ็กที่มีโรมะจิ = ครบสามปุ่ม
    const r = await p.evaluate(() => [...document.querySelectorAll('.row .seg button')].map(e => ({ h: e.offsetHeight, cut: e.scrollWidth > e.clientWidth, right: e.getBoundingClientRect().right }))), w = await p.evaluate(() => document.querySelector('.row select').offsetWidth);
    assert(r.length === 3 && r.every(x => x.h <= 46 && !x.cut && x.right <= width) && w >= 90, JSON.stringify([w, r])); assert.deepStrictEqual(p.errors, []); await p.context().close(); }
});

// v282 (เจ้าของส่งวิดีโอ 2026-12-18): เหตุการณ์กลับเข้าแอปต้องวัดฉากใหม่ได้เองโดยไม่พึ่ง ResizeObserver
test('ฉากสูงจัดใหม่ตอนสลับกลับเข้าแอป: pageshow · visibilitychange · orientationchange อย่างละครั้ง การ์ดไม่จมใต้แถบล่าง', async (b, base) => {
  const p = await newPage(b, { viewport: { width: 820, height: 1180 }, reduce: true });
  await p.addInitScript(s => { delete window.ResizeObserver; localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, RICH);
  await p.goto(base); await p.getByTestId('pet-canvas').waitFor(); await p.waitForTimeout(300);
  const gap = () => p.evaluate(() => Math.round(document.getElementById('nav').getBoundingClientRect().top - Math.max(...[...document.querySelector('.hhome').children].map(e => e.getBoundingClientRect().bottom))));
  let pad = 0; for (const ev of ['pageshow', 'visibilitychange', 'orientationchange']) { pad += 60; await p.evaluate(v => { document.querySelector('.hhome').lastElementChild.style.paddingBottom = v + 'px' }, pad); assert(await gap() < 0, ev + ' ก่อนเหตุการณ์การ์ดจมใต้แถบล่าง');
    await p.evaluate(ev => (ev === 'visibilitychange' ? document : window).dispatchEvent(new Event(ev)), ev); const g = await gap(); assert(g >= 0 && g <= 24, ev + ' ' + g) }
  assert.deepStrictEqual(p.errors, []);
});

test('PWA: อัปเดตรุ่นใหม่ได้ไฟล์ใหม่ทุกไฟล์ แม้เบราว์เซอร์ยังจำไฟล์เก่าไว้ (max-age ของ GitHub Pages 10 นาที)', async b => {
  let v = 1; const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end() }
    const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream'; if (u === '/sw.js') d = String(d).replace(/const VERSION = 'v\d+'/, `const VERSION = 'v90${v}'`); if (u === '/js/rand.js') d = d + `\n// build ${v}`;
    r.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'max-age=600' }); r.end(d) }) });
  await new Promise(r => srv.listen(0, r));
  try {
    const ctx = await b.newContext(), p = await ctx.newPage(); await p.goto(`http://localhost:${srv.address().port}/`); await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
    v = 2; await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update() });
    assert(await p.evaluate(async () => { for (let i = 0; i < 100; i++) { if ((await caches.keys()).join() === 'kotoneko-v902') return true; await new Promise(r => setTimeout(r, 100)) } return false }), 'รุ่นใหม่ติดตั้งแล้วแทนรุ่นเก่า');
    assert.match(await p.evaluate(async () => (await (await caches.open('kotoneko-v902')).match('js/rand.js')).text()), /build 2/);
  } finally { srv.close() }
});

// เจ้าของอนุมัติ 2026-12-23: นับเข้าเป้าต่อวันเฉพาะตัวที่วาดจริง
test('ฝึกเขียน: กด "ตัวต่อไป" โดยไม่วาด ไม่นับเข้าเป้าต่อวันและสตรีค (ข้ามไปตัวถัดไปได้) · วาดด้วยนิ้ว/ปากกาแล้วนับ 1 ข้อ · ลบหมดแล้วไม่นับ', async (b, base) => {
  const p = await open(b, base, { width: 820, height: 1180 }), day = () => p.evaluate(() => M.days[dstr(new Date())] || 0), next = () => p.getByTestId('write-next').click();
  await p.evaluate(() => { openDs('k'); mode = 'write'; go() }); const t0 = await p.getByTestId('write-prompt').innerText();
  await next(); assert.strictEqual(await day(), 0); assert.notStrictEqual(await p.getByTestId('write-prompt').innerText(), t0, 'ยังข้ามไปตัวถัดไปได้');
  const draw = async () => { const r = await p.getByTestId('write-canvas').first().boundingBox(); await p.mouse.move(r.x + 20, r.y + 20); await p.mouse.down(); await p.mouse.move(r.x + 60, r.y + 60, { steps: 5 }); await p.mouse.up() };
  await draw(); await next(); assert.strictEqual(await day(), 1);
  await p.getByTestId('write-eraser').click(); await p.getByTestId('write-pen').click(); await draw(); await p.evaluate(() => { st = st.map(() => []) }); await next(); assert.strictEqual(await day(), 1);
  assert.deepStrictEqual(p.errors, []);
});
