// หลังบ้าน: จังหวะที่เน็ตหรือเซิร์ฟเวอร์ไม่เป็นใจ (คำตอบขาด token ถูกปฏิเสธ สองแท็บ สองเครื่อง) ต้องไม่ถูกตีความเป็น "ไม่มีข้อมูล" "ไม่มีสิทธิ์" หรือ "ออกจากระบบ"
const { assert, fs, path, ROOT, test, mockCloud, until, cloudPage, login, cloudMove, learnHub, FAKE_PACK } = require('./harness');
const SB = 'https://sb.test', PRICE = { amount: 24900, currency: 'thb' };
// เข้าสู่ระบบด้วยอีเมลแล้วรอซิงก์และตรวจสิทธิ์รอบแรกจบ
const signIn = async (b, base, db) => { const p = await cloudPage(b, base, db); await p.evaluate(() => goMe('acct')); await login(p); await p.waitForFunction(() => PS.t && !cloudBusy); return p; };
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
const reply = (p, url, status, body) => p.context().route(SB + url, (r, q) => q.method() === 'OPTIONS' ? r.fallback() : r.fulfill({ status, headers: { ...cors, 'Content-Type': 'application/json' }, body }));
// กักคำตอบไว้จนกว่าจะเรียก go() · seen = คำขอมาถึงแล้ว
const hold = async (p, url) => { let go, seen; const gate = new Promise(r => { go = r }), at = new Promise(r => { seen = r }); await p.context().route(SB + url, async r => { seen(); await gate; return r.fallback() }); return { go, seen: at }; };
const study = (p, k, b = 1) => p.evaluate(([k, b]) => localStorage.setItem('kw1', JSON.stringify({ [k]: { b, w: 0, d: 1 } })), [k, b]);

test('หลังบ้าน: เข้าด้วย Google แล้วตรวจสิทธิ์และราคาทันที ไม่ต้องเปิดแอปใหม่', async (b, base) => {
  const db = mockCloud(); db.google = true; db.ent = ['n4']; db.packs.n4 = FAKE_PACK; db.price = PRICE;
  const p = await cloudPage(b, base, db); await p.evaluate(() => goMe('acct'));
  await Promise.all([p.waitForURL(u => /\?code=gc1$/.test(u)), p.locator('.sgg').click()]);
  await p.waitForSelector('.toast:has-text("เข้าสู่ระบบแล้วค่ะ")'); await cloudMove(p); await p.waitForFunction(() => cloudIn() && !cloudBusy);
  await p.waitForFunction(() => PS.t, null, { timeout: 4000 }).catch(() => { throw new Error('เข้าด้วย Google แล้วไม่ได้ตรวจสิทธิ์') });
  assert.deepStrictEqual(await p.evaluate(() => [PS.ent, Object.keys(PS.price)]), [['n4'], ['n3']]);
  assert((await learnHub(p)).includes('ปลดล็อกแล้ว')); assert.deepStrictEqual(p.errors, []);
});

test('หลังบ้าน: คำตอบขาดกลางทาง ไม่ถือว่าคลาวด์ว่าง และไม่ถือว่าไม่มีสิทธิ์', async (b, base) => {
  const db = mockCloud(); db.ent = ['n4']; db.packs.n4 = FAKE_PACK; db.price = PRICE; const p = await signIn(b, base, db);
  await reply(p, '/rest/v1/progress?select**', 200, '[{"data":{"kw1":{"テ'); await study(p, '新'); const n = db.calls.length;
  assert.strictEqual(await p.evaluate(() => cloudSync(true, { quiet: true })), 'error');
  assert.deepStrictEqual(db.calls.slice(n).filter(c => /^(POST|PATCH) \/rest\/v1\/progress/.test(c)), [], 'อ่านไม่ครบ ต้องไม่เขียนอะไรขึ้นคลาวด์');
  await reply(p, '/rest/v1/content_packs?select=version,data**', 200, '[{"version":3,"data":{"format":1');
  await p.evaluate(() => lvSwitch('n4')); await p.waitForSelector('.toast:has-text("ดาวน์โหลดไม่สำเร็จ")', { timeout: 8000 });
  assert.strictEqual(await p.locator('.cdl:has-text("ปลดล็อก N4")').count(), 0, 'คนที่ซื้อแล้วต้องไม่เห็นหน้าต่างซื้อ');
  assert.deepStrictEqual(p.errors, []);
});

test('หลังบ้าน: ออกจากระบบเครื่องนี้ อีกเครื่องยังอยู่ในระบบ และแจ้งเซิร์ฟเวอร์ได้แม้หน้ากำลังโหลดใหม่', async b => {
  const db = mockCloud(); db.ent = ['n4']; db.packs.n4 = FAKE_PACK; const base = await db.listen(); const other = await signIn(b, base, db); db.row = null; const p = await signIn(b, base, db);
  await Promise.all([p.waitForNavigation(), p.evaluate(() => { lvSwitch('n4') })]); await p.evaluate(() => goMe('acct'));
  let open; const loaded = new Promise(r => { open = r }); db.gate = q => q.method === 'OPTIONS' && q.url.startsWith('/auth/v1/logout') ? loaded : null; // เน็ตช้า: เซิร์ฟเวอร์ตอบหลังหน้าใหม่ขึ้นแล้ว
  p.on('dialog', d => d.accept()); await Promise.all([p.waitForNavigation(), p.locator('button:text-is("ออกจากระบบ")').click()]);
  await p.waitForFunction(() => LV === 'n5'); open(); assert(await until(() => db.calls.some(c => c.startsWith('POST /auth/v1/logout'))), 'เซิร์ฟเวอร์ต้องรู้ว่าออกจากระบบ');
  assert.strictEqual(await other.evaluate(() => { CS.exp = 0; return cloudToken().then(() => 'ok', e => e.message) }), 'ok', 'อีกเครื่องต้องต่ออายุได้');
  assert(await other.evaluate(() => cloudIn())); assert.strictEqual(Object.keys(db.live).length, 1, 'session ของเครื่องที่ออกต้องถูกปิด');
});

test('หลังบ้าน: ผู้ดูแลเห็นสิทธิ์ของตัวเองเท่านั้น สิทธิ์ของลูกค้าไม่ปนมา', async (b, base) => {
  const db = mockCloud(); db.admin = true; db.packs.n4 = FAKE_PACK; db.price = PRICE; db.others = [{ user_id: 'u9', level: 'n4', source: 'stripe', created_at: new Date().toISOString() }];
  const p = await signIn(b, base, db); assert.deepStrictEqual(await p.evaluate(() => [PS.admin, PS.ent, Object.keys(PS.src)]), [true, [], []]);
  assert(!(await p.locator('#cloud').innerText()).includes('ขอคืนเงิน N4'));
});

test('หลังบ้าน: ถามสิทธิ์ผู้ดูแลหรือราคาไม่ได้ชั่วคราว แพ็ก ระดับ และราคาเดิมยังอยู่ · ไม่ใช่ผู้ดูแลแล้วจริงจึงลบ', async (b, base) => {
  const db = mockCloud(); db.admin = true; db.packs.n4 = FAKE_PACK; db.price = PRICE; const p = await signIn(b, base, db);
  await Promise.all([p.waitForNavigation(), p.evaluate(() => { lvSwitch('n4') })]); await p.waitForFunction(() => PS.t && !cloudBusy);
  const now = () => p.evaluate(() => [LV, !!localStorage.getItem('kn_pack_n4'), PS.admin, !!(PS.price || {}).n3]);
  await reply(p, '/functions/v1/checkout', 502, '{"error":"upstream"}'); await p.evaluate(() => packCheck()); assert.deepStrictEqual(await now(), ['n4', true, true, true], 'ถามราคาไม่ได้ ใช้ราคาเดิม');
  db.adminDown = true; await p.evaluate(() => { packCheck() }); await p.waitForTimeout(700); await p.waitForLoadState(); assert.deepStrictEqual(await now(), ['n4', true, true, true], 'ถามสิทธิ์ผู้ดูแลไม่ได้ ใช้ผลเดิม');
  db.adminDown = false; db.admin = false; await Promise.all([p.waitForNavigation(), p.evaluate(() => { packCheck() })]); assert.deepStrictEqual((await now()).slice(0, 2), ['n5', false]);
});

test('หลังบ้าน: ออกจากระบบระหว่างรอเซิร์ฟเวอร์ สิทธิ์และแพ็กของบัญชีเดิมไม่ถูกเขียนกลับ', async (b, base) => {
  const db = mockCloud(); db.ent = ['n4']; db.packs.n4 = FAKE_PACK; const p = await signIn(b, base, db);
  const left = () => p.evaluate(() => [localStorage.getItem('kn_packs'), localStorage.getItem('kn_pack_n4'), cloudIn(), LV]);
  const rr = await hold(p, '/rest/v1/refund_requests**'); await p.evaluate(() => { window.w = packCheck() }); await rr.seen;
  await p.evaluate(() => cloudForget()); rr.go(); await p.evaluate(() => window.w); assert.deepStrictEqual(await left(), [null, null, false, 'n5'], 'ตรวจสิทธิ์ค้างอยู่');
  await p.evaluate(() => render()); await Promise.all([p.waitForNavigation(), login(p)]); await p.waitForFunction(() => PS.t && !cloudBusy); // ดึงความคืบหน้าจากคลาวด์แล้วหน้าโหลดใหม่
  const pk = await hold(p, '/rest/v1/content_packs?select=version,data**'); await p.evaluate(() => { window.w = packFetch('n4').catch(e => e.message) }); await pk.seen;
  await p.evaluate(() => cloudForget()); pk.go(); await p.evaluate(() => window.w); assert.deepStrictEqual(await left(), [null, null, false, 'n5'], 'ดาวน์โหลดแพ็กค้างอยู่');
});

test('หลังบ้าน: เน็ตช้า ดาวน์โหลดแพ็กเกิน 15 วินาทียังสำเร็จ · ออกจากระบบระหว่างต่ออายุ ไม่กลับเข้าระบบเอง', async (b, base) => {
  const db = mockCloud(); db.ent = ['n4']; db.packs.n4 = FAKE_PACK; const p = await signIn(b, base, db); await p.clock.install();
  const pk = await hold(p, '/rest/v1/content_packs?select=version,data**'); await p.evaluate(() => { window.w = packFetch('n4').then(() => 'ok', e => e.message) }); await pk.seen;
  await p.clock.runFor(30000); pk.go(); assert.strictEqual(await p.evaluate(() => window.w), 'ok');
  const tk = await hold(p, '/auth/v1/token**'); await p.evaluate(() => { CS.exp = 0; window.w = cloudToken().catch(e => e.message) }); await tk.seen;
  await p.evaluate(() => cloudForget()); tk.go(); await p.evaluate(() => window.w); assert.deepStrictEqual(await p.evaluate(() => [cloudIn(), localStorage.getItem('kn_cloud')]), [false, '{}']);
});

test('หลังบ้าน: สองแท็บ แท็บที่เปิดทิ้งไว้ใช้ token ที่อีกแท็บต่ออายุแล้ว · ออกจากระบบแท็บหนึ่ง อีกแท็บออกด้วย', async (b, base) => {
  const db = mockCloud(), p = await signIn(b, base, db), q = await p.context().newPage(); await q.goto(base); await q.waitForFunction(() => PS.t && !cloudBusy);
  const renew = x => x.evaluate(() => { CS.exp = 0; return cloudToken().then(() => 'ok', e => e.message) });
  for (let i = 0; i < 3; i++) assert.strictEqual(await renew(p), 'ok');
  assert.strictEqual(await renew(q), 'ok', 'แท็บที่ถือ token เก่ากว่าหนึ่งรุ่น'); assert.strictEqual(await renew(p), 'ok');
  // อีกแท็บต่ออายุไประหว่างที่แท็บนี้ถูกพัก (ไม่ได้รับเหตุการณ์ storage): อ่านจากที่เก็บก่อนต่ออายุเอง
  // นับเฉพาะคำขอของแท็บนี้: อีกแท็บอาจมีคำขอค้างที่ถือ token ก่อนหน้า ซึ่งต่ออายุเองได้ตามปกติ
  const own = []; p.on('request', r => { if (r.url().includes('grant_type=refresh_token')) own.push(r.url()) }); await p.evaluate(() => { localStorage.setItem('kn_cloud', JSON.stringify({ ...CS, exp: Date.now() + 36e5 })); CS = { ...CS, rt: 'rt1', at: 'at1', exp: 0 } });
  assert.strictEqual(await p.evaluate(() => cloudToken().then(() => CS.rt !== 'rt1', e => e.message)), true); assert.deepStrictEqual(own, [], 'แท็บนี้ไม่ต้องต่ออายุซ้ำ');
  p.on('dialog', d => d.accept()); await p.evaluate(() => goMe('acct')); await p.locator('button:text-is("ออกจากระบบ")').click(); await p.waitForSelector('#cem');
  await q.waitForFunction(() => !cloudIn(), null, { timeout: 4000 }).catch(() => { throw new Error('อีกแท็บยังอยู่ในระบบ') });
  await q.evaluate(() => cloudSync(true)); assert.strictEqual(await p.evaluate(() => localStorage.getItem('kn_cloud')), '{}', 'อีกแท็บต้องไม่เขียนการเข้าสู่ระบบกลับมา');
});

test('หลังบ้าน: เรียนในแท็บหนึ่งแล้วกลับมาอีกแท็บ โหลดความคืบหน้าใหม่ก่อน ไม่เขียนของเก่าทับ', async (b, base) => {
  const db = mockCloud(), p = await signIn(b, base, db), q = await p.context().newPage(); await q.goto(base); await q.waitForFunction(() => PS.t && !cloudBusy);
  assert.strictEqual(await p.evaluate(() => { M.days['2026-01-02'] = 7; saveM(); CS.exp = 0; return cloudSync(true, { quiet: true }) }), 'pushed'); assert.strictEqual(db.row.data.kn_meta.days['2026-01-02'], 7);
  await p.evaluate(() => { CS.exp = 0; return cloudToken() }); await q.waitForFunction(rt => CS.rt === rt, await p.evaluate(() => CS.rt)); // token ใหม่มาพร้อม rev ใหม่ใน kn_cloud
  await Promise.all([q.waitForNavigation({ timeout: 5000 }).catch(() => { throw new Error('แท็บเก่าไม่โหลดความคืบหน้าใหม่') }), q.evaluate(() => { cloudSync(true, { quiet: true }) })]);
  await q.waitForFunction(() => PS.t && !cloudBusy); await q.evaluate(() => { saveM(); return cloudSync(true, { quiet: true }) });
  assert.strictEqual(db.row.data.kn_meta.days['2026-01-02'], 7, 'ข้อที่เรียนในอีกแท็บต้องไม่หาย');
});

test('หลังบ้าน: ส่งขึ้นสำเร็จแต่คำตอบหาย แล้วเรียนต่อ ไม่ถามว่าความคืบหน้าไม่ตรงกัน · เครื่องอื่นส่งขึ้นจริงยังถาม', async (b, base) => {
  const db = mockCloud(), p = await signIn(b, base, db), sync = () => p.evaluate(() => Promise.race([cloudSync(true, { quiet: true }), new Promise(r => { const t = setInterval(() => { if (document.querySelector('.cov')) { clearInterval(t); r('ถาม') } }, 50) })]));
  await study(p, '一'); db.loseReply = true; assert.strictEqual(await sync(), 'error'); assert.strictEqual(db.row.rev, 2, 'เซิร์ฟเวอร์บันทึกแล้ว');
  db.loseReply = false; await study(p, '二'); assert.strictEqual(await sync(), 'pushed'); assert.deepStrictEqual([db.row.rev, Object.keys(db.row.data.kw1)], [3, ['二']]);
  db.row = { ...db.row, rev: 4, data: { ...db.row.data, kw1: { 三: { b: 2, w: 0, d: 1 } } } }; await study(p, '四'); assert.strictEqual(await sync(), 'ถาม');
});

test('หลังบ้าน: token ถูกปฏิเสธก่อนเวลา (นาฬิกาเครื่องถูกปรับ) ต่ออายุแล้วลองใหม่หนึ่งครั้ง', async (b, base) => {
  const db = mockCloud(), p = await signIn(b, base, db); await study(p, '一'); await p.evaluate(() => { CS.at = 'at-old'; csave() });
  assert.strictEqual(await p.evaluate(() => cloudSync(true, { quiet: true })), 'pushed'); assert.strictEqual(db.row.rev, 2);
  await reply(p, '/rest/v1/progress**', 401, '{"message":"JWT expired"}'); await study(p, '二'); const n = db.calls.length;
  assert.strictEqual(await p.evaluate(() => cloudSync(true, { quiet: true })), 'error'); assert.strictEqual(db.calls.slice(n).filter(c => c.includes('grant_type=refresh_token')).length, 1, 'ยังถูกปฏิเสธอยู่ ต้องไม่วนต่ออายุ');
  assert(await p.evaluate(() => cloudIn()));
});

test('หลังบ้าน: ข้อมูลใหญ่กว่า 64 KB ส่งขึ้นได้ตอนสลับออกจากแอป', async (b, base) => {
  const db = mockCloud(), p = await signIn(b, base, db); await study(p, 'ท'.repeat(30000));
  assert.strictEqual(await p.evaluate(() => cloudSync(false, { keepalive: true, quiet: true })), 'pushed'); assert.strictEqual(db.row.rev, 2);
});

test('หลังบ้าน: กดซิงก์ตอนออฟไลน์มีข้อความบอก · ขอซิงก์ครบระหว่างซิงก์เงียบกำลังส่ง ได้ข้อมูลใหม่จากคลาวด์', async (b, base) => {
  const db = mockCloud(), p = await signIn(b, base, db);
  const g = await hold(p, '/rest/v1/progress?select**'); await study(p, '一'); await p.evaluate(() => { window.a = cloudSync(false, { quiet: true }) }); await g.seen;
  db.row = { ...db.row, rev: 9, data: { ...db.row.data, kw1: { 三: { b: 2, w: 0, d: 1 } } } }; await p.evaluate(() => { window.f = cloudSync(true, { quiet: true }) }); g.go(); assert.strictEqual(await p.evaluate(() => window.a), 'later');
  await p.waitForSelector('.cdl:has-text("ความคืบหน้าไม่ตรงกัน")', { timeout: 4000 }).catch(() => { throw new Error('ได้แค่ผลของซิงก์เงียบ ไม่ได้ซิงก์ครบ') });
  await p.locator('.cov button:text-is("ใช้ของเครื่องนี้")').click(); assert.strictEqual(await p.evaluate(() => window.f), 'pushed');
  await p.context().setOffline(true); await p.evaluate(() => goMe('acct')); await p.locator('button:text-is("ซิงก์ตอนนี้")').click();
  await p.waitForSelector('.toast:has-text("ออฟไลน์")', { timeout: 9000 });
});

test('หลังบ้าน: กลับเข้าแอปหลายครั้งหลังไปหน้าจ่ายเงิน ตรวจสิทธิ์รอบเดียว ไม่ทักซ้ำ · ปลดล็อกแล้วบอกครั้งเดียว', async (b, base) => {
  const db = mockCloud(); db.packs.n4 = FAKE_PACK; db.price = PRICE; const p = await signIn(b, base, db); await p.clock.install();
  const back = () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))), asked = () => db.calls.filter(c => c.startsWith('GET /rest/v1/entitlements')).length;
  await p.evaluate(() => { PS.buy = { l: 'n4', t: Date.now() }; psave(); window.said = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(e => { if (e.className === 'toast' && /ชำระเงิน|ปลดล็อก/.test(e.textContent)) window.said.push(e.textContent) }))).observe(document.body, { childList: true }) });
  const n = asked(); await back(); await back(); await back();
  for (let i = 0; i < 8; i++) { await p.waitForTimeout(150); await p.clock.runFor(3000) }
  assert.deepStrictEqual([asked() - n, await p.evaluate(() => window.said)], [5, []], 'ไม่ได้จ่าย: ตรวจ 5 ครั้งแล้วเงียบ');
  db.ent = ['n4']; await back(); await p.evaluate(() => { buyWatch('n4') }); await p.getByTestId('buy-done').waitFor({ timeout: 4000 }); for (let i = 0; i < 3; i++) { await p.waitForTimeout(150); await p.clock.runFor(3000) }
  assert.strictEqual(await p.getByTestId('buy-done').count(), 1); assert.deepStrictEqual(await p.evaluate(() => window.said), [], 'บอกในหน้าต่างแล้ว ไม่ต้องมีข้อความลอยซ้ำ');
});

test('หลังบ้าน: เปิดแอปตอนออฟไลน์แล้วต่อเน็ต เห็นสิทธิ์และราคาโดยไม่ต้องเปิดแอปใหม่', async (b, base) => {
  const db = mockCloud(); db.price = PRICE; const p = await signIn(b, base, db);
  await p.evaluate(() => { PS = {}; psave() }); await p.context().setOffline(true); await p.waitForFunction(() => !navigator.onLine); await p.context().setOffline(false);
  await p.waitForFunction(() => PS.price && PS.price.n4, null, { timeout: 4000 }).catch(() => { throw new Error('ต่อเน็ตแล้วไม่ได้ตรวจสิทธิ์และราคา') });
});

test('หลังบ้าน: ข้อความผิดพลาดจากเซิร์ฟเวอร์และไฟล์แพ็กแสดงเป็นตัวหนังสือ ไม่กลายเป็น HTML', async (b, base) => {
  const db = mockCloud(); db.ent = ['n4']; db.packs.n4 = FAKE_PACK; const p = await signIn(b, base, db), bad = '{"message":"<img src=x data-evil>"}';
  await reply(p, '/rest/v1/progress**', 500, bad); await reply(p, '/rest/v1/content_packs?select=version,data**', 500, bad); await study(p, '一');
  await p.evaluate(() => cloudSync(true, { loud: true })); await p.waitForSelector('.toast:has-text("ซิงก์ไม่สำเร็จ")'); assert.strictEqual(await p.locator('[data-evil]').count(), 0, 'ซิงก์');
  await p.evaluate(() => lvSwitch('n4')); await p.waitForSelector('.toast:has-text("ดาวน์โหลดไม่สำเร็จ")', { timeout: 8000 }); assert.strictEqual(await p.locator('[data-evil]').count(), 0, 'ดาวน์โหลด');
});

test('หลังบ้าน: schema.sql ทุกตารางถอนสิทธิ์ของแอปก่อนให้เฉพาะที่ใช้', async () => {
  const sql = fs.readFileSync(path.join(ROOT, 'supabase/schema.sql'), 'utf8'), tables = [...sql.matchAll(/create table if not exists (public\.\w+)/g)].map(m => m[1]); assert(tables.length >= 6);
  const miss = tables.filter(t => !sql.includes(`revoke all on ${t} from anon, authenticated;`)); assert.deepStrictEqual(miss, [], 'ตารางที่แอปยังถือสิทธิ์ตั้งต้นของ Supabase (truncate references trigger)');
});
