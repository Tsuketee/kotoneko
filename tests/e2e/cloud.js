// e2e: บัญชี ซิงก์คลาวด์ (Supabase จำลอง) และหน้าเอกสาร · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, fs, path, ROOT, SEED, test, snap, fresh, mockCloud, until, cloudPage, login, cloudMove } = require('./harness');

test('ซิงก์: ไม่ได้ตั้งค่าคลาวด์ ซ่อนส่วนบัญชีทั้งหมด และ sw ไม่แคชคำขอข้ามโดเมน', async (b, base) => {
  const ctx = await b.newContext({ viewport: { width: 820, height: 1100 }, serviceWorkers: 'block' });
  await ctx.route('**/js/data/cloud-config.js', r => r.fulfill({ contentType: 'text/javascript', body: "const CLOUD={url:'',key:''};" }));
  const p = await ctx.newPage(); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  await p.addInitScript(s => localStorage.setItem('kn_meta', JSON.stringify(s)), SEED);
  await p.goto(base);
  await p.evaluate(() => goTab('me'));
  assert.strictEqual(await p.locator('#cloud').count(), 0);
  assert(!(await p.locator('#app').innerText()).includes('บัญชีและซิงก์'));
  assert(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes('origin !== location.origin'));
  assert.deepStrictEqual(p.errors, []);
});

test('ซิงก์: เข้าสู่ระบบด้วยรหัสอีเมล ส่งขึ้นคลาวด์ แก้แล้วส่งรุ่นใหม่ และต่ออายุ token', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db);
  await p.evaluate(() => { localStorage.setItem('kw1', JSON.stringify({ 'テスト': { b: 4, w: 0, d: 1 } })); goMe('acct'); });
  await login(p, '000000');
  await p.waitForSelector('.cer');
  assert((await p.locator('.cer').innerText()).includes('รหัสไม่ถูกต้อง'));
  await p.fill('#ccd', '123456'); await p.locator('button:text-is("ยืนยัน")').click(); await cloudMove(p);
  await p.waitForSelector('button:text-is("ออกจากระบบ")');
  await p.waitForFunction(() => !cloudBusy);
  assert.strictEqual(db.row.rev, 1); assert.strictEqual(db.row.data.kw1['テスト'].b, 4); assert(db.row.data.kn_meta.pet.name);
  assert(!('kn_cloud' in db.row.data), 'สถานะการเข้าสู่ระบบต้องไม่ถูกซิงก์');
  // ไม่มีอะไรเปลี่ยน ไม่ต้องส่งซ้ำ
  assert.strictEqual(await p.evaluate(() => cloudSync(false)), 'clean');
  await p.evaluate(() => { localStorage.setItem('kw1', JSON.stringify({ 'テスト': { b: 5, w: 0, d: 1 } })); });
  assert.strictEqual(await p.evaluate(() => cloudSync(false)), 'pushed');
  assert.strictEqual(db.row.rev, 2); assert.strictEqual(db.row.data.kw1['テスト'].b, 5);
  // token หมดอายุ: ต่ออายุอัตโนมัติก่อนเรียก
  await p.evaluate(() => { CS.exp = 0; csave(); localStorage.setItem('kv1', '{"x":{"b":1,"w":0,"d":1}}'); });
  assert.strictEqual(await p.evaluate(() => cloudSync(true)), 'pushed');
  assert(db.calls.some(c => c.startsWith('POST /auth/v1/token')));
  // ลำดับ key สลับ (เหมือน jsonb) ต้องไม่นับว่ามีของใหม่
  await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('kn_meta')); const r = {}; Object.keys(m).reverse().forEach(k => r[k] = m[k]); localStorage.setItem('kn_meta', JSON.stringify(r)); });
  assert.strictEqual(await p.evaluate(() => cloudSync(false)), 'clean');
  p.on('dialog', d => d.accept());
  await p.locator('button:text-is("ออกจากระบบ")').click();
  await p.waitForSelector('#cem');
  assert.strictEqual(await p.evaluate(() => localStorage.getItem('kn_cloud')), '{}');
  assert(await p.evaluate(() => localStorage.getItem('kw1')), 'ออกจากระบบแล้วความคืบหน้าต้องยังอยู่');
  assert.deepStrictEqual(p.errors, []);
});

test('ซิงก์: เครื่องใหม่เข้าสู่ระบบจากหน้าตั้งค่าครั้งแรก แล้วได้ความคืบหน้าและสัตว์เลี้ยงเดิม', async (b, base) => {
  const db = mockCloud();
  db.row = { user_id: 'u1', rev: 3, updated_at: new Date().toISOString(), data: { kn_meta: SEED, kn5: { '日': { b: 6, w: 0, d: 1 } } } };
  const p = await cloudPage(b, base, db, { seed: false });
  await p.locator('button:text-is("มีบัญชีอยู่แล้ว? เข้าสู่ระบบ")').click();
  await Promise.all([p.waitForNavigation(), login(p)]);
  await p.waitForSelector('.toast');
  assert.strictEqual(await p.getByTestId('quest-open').count(), 1, 'ต้องเข้าหน้าแรกได้เลย ไม่ต้องตั้งค่าใหม่');
  assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kn5'))['日'].b), 6);
  // ข้อมูลทดสอบเป็นสัตว์เลี้ยงที่ยังไม่เคยเปิดหน้าแรก แอปจึงเติมค่าเริ่มต้น (วันล่าสุด เหรียญ) แล้วส่งขึ้นได้ 1 ครั้ง หลังจากนั้นต้องนิ่ง
  await p.waitForFunction(() => !cloudBusy);
  const rev = db.row.rev; assert(rev <= 4, 'rev ' + rev);
  assert.strictEqual(await p.evaluate(() => cloudSync(true)), 'clean');
  await p.reload(); await p.waitForFunction(() => !cloudBusy);
  assert.strictEqual(db.row.rev, rev, 'เปิดแอปซ้ำต้องไม่ส่งรุ่นใหม่ขึ้นไปเรื่อยๆ');
  assert.strictEqual(db.row.data.kn5['日'].b, 6);
  assert.deepStrictEqual(p.errors, []);
});

// ---------- เข้าบัญชีที่ยังว่าง: ถามก่อนย้ายความคืบหน้าของเครื่องไปบัญชีนั้น (P3 · เจ้าของอนุมัติ 2026-12-27) ----------
const POSTS = db => db.calls.filter(c => /^(POST|PATCH) \/rest\/v1\/progress/.test(c)).length;
const learn = p => p.evaluate(() => { localStorage.setItem('kv1', JSON.stringify({ a: { b: 9, w: 0, d: 1 }, b: { b: 9, w: 0, d: 1 } })); M.days = { '2026-12-20': 12, '2026-12-21': 8 }; saveM() });
test('ซิงก์: เข้าบัญชีที่ยังว่าง ถามก่อนย้ายความคืบหน้า บอกบัญชีและของที่จะย้าย · ตอบย้าย → ส่งขึ้น แล้วไม่ถามอีก', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db); await learn(p); await p.evaluate(() => goMe('acct')); await login(p, '123456', false);
  const d = p.getByTestId('cloud-move'); await d.waitFor(); const t = await d.innerText(); for (const w of ['a@b.co', SEED.pet.name, 'จำได้แม่น 2 ข้อ', 'ตอบไปทั้งหมด 20 ข้อ']) assert(t.includes(w), w + ' ← ' + t);
  assert.strictEqual(POSTS(db), 0, 'ยังไม่ตอบ ต้องไม่ส่งอะไรขึ้นไป'); await snap(p, 'move-820'); await d.locator('button[data-p="yes"]').click(); await p.waitForFunction(() => !cloudBusy && !CU.busy);
  assert.strictEqual(db.row.data.kv1.a.b, 9); await p.reload(); await p.waitForFunction(() => PS.t && !cloudBusy); assert.strictEqual(await d.count(), 0); assert(await p.evaluate(() => cloudIn())); assert.deepStrictEqual(p.errors.filter(e => !/404/.test(e)), []);
});
test('ซิงก์: เข้าบัญชีที่ยังว่างแล้วตอบไม่ย้าย → ไม่ส่งอะไร ออกจากบัญชีนั้น ความคืบหน้าในเครื่องอยู่ครบ · เข้าใหม่ถามอีก · Google ไม่เอาชื่อของบัญชีนั้นมาใส่', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db); await learn(p); await p.evaluate(() => goMe('acct')); const was = await p.evaluate(() => JSON.stringify(snapshot()));
  await login(p, '123456', false); await cloudMove(p, false); await p.waitForFunction(() => !cloudIn() && !cloudBusy && !CU.busy);
  for (let i = 0; i < 40 && Object.keys(db.live).length; i++) await p.waitForTimeout(50); assert.deepStrictEqual([POSTS(db), db.row, Object.keys(db.live).length], [0, null, 0], 'ไม่ส่ง และปิดการเข้าสู่ระบบบนเซิร์ฟเวอร์'); assert.strictEqual(await p.evaluate(() => JSON.stringify(snapshot())), was); await p.waitForSelector('.toast:has-text("ยังอยู่ครบ")', { timeout: 12000 });
  await login(p, '123456', false); await p.getByTestId('cloud-move').waitFor(); await cloudMove(p, false); await p.waitForFunction(() => !cloudIn() && !cloudBusy && !CU.busy);
  db.google = true; await p.reload(); await p.evaluate(() => goMe('acct')); await p.locator('.sgg').click(); await p.waitForURL(u => !/code=/.test(u)); await cloudMove(p, false); await p.waitForFunction(() => !cloudIn() && !cloudBusy);
  assert.deepStrictEqual(await p.evaluate(() => [cloudIn(), (M.me && M.me.name) || '']), [false, '']); assert.strictEqual(POSTS(db), 0); assert.deepStrictEqual(p.errors.filter(e => !/404/.test(e)), []);
});
test('ซิงก์: ยังไม่ตอบแล้วสลับแอปหรือเปิดใหม่ ไม่แอบส่งขึ้น และถามใหม่ · ตอบย้ายแล้วส่งไม่สำเร็จ รอบหน้าส่งต่อโดยไม่ถามซ้ำ · บัญชีที่เคยซิงก์แล้วแถวบนคลาวด์หาย ส่งขึ้นใหม่โดยไม่ถาม', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db); await p.evaluate(() => goMe('acct')); await login(p, '123456', false); await p.getByTestId('cloud-move').waitFor();
  await p.reload(); await p.getByTestId('cloud-move').waitFor(); assert.strictEqual(POSTS(db), 0);
  assert.strictEqual(await p.evaluate(() => { cloudBusy = null; return cloudSync(false, { quiet: true }) }), 'later', 'ซิงก์เงียบตอนสลับแอปต้องไม่ส่งและไม่ถาม'); assert.strictEqual(POSTS(db), 0);
  let down = true; await p.context().route('https://sb.test/rest/v1/progress', (r, q) => q.method() === 'POST' && down ? r.abort() : r.fallback());
  await p.reload(); await p.getByTestId('cloud-move').waitFor(); await p.locator('[data-testid="cloud-move"] button[data-p="yes"]').click(); await p.waitForFunction(() => !cloudBusy); assert.strictEqual(db.row, null);
  down = false; assert.strictEqual(await p.evaluate(() => cloudSync(true, { quiet: true })), 'pushed'); assert.strictEqual(await p.getByTestId('cloud-move').count(), 0);
  db.row = null; await p.evaluate(() => { M.goal = 33; saveM() }); assert.strictEqual(await p.evaluate(() => cloudSync(true, { quiet: true })), 'pushed'); assert.strictEqual(db.row.data.kn_meta.goal, 33);
});

test('ซิงก์: ตอบย้ายให้บัญชีหนึ่งแล้ว เข้าอีกบัญชีที่ยังว่าง (กลับจาก Google ในอีกแท็บ) ต้องถามใหม่ ไม่ส่งขึ้นเอง', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db); await p.evaluate(() => goMe('acct')); await login(p); await p.waitForFunction(() => PS.t && !cloudBusy); const n = POSTS(db); assert.strictEqual(n, 1);
  db.row = null; db.who = 'u2'; db.google = true; await p.evaluate(() => { void cloudOAuth('google') }); await p.getByTestId('cloud-move').waitFor({ timeout: 8000 }); assert.strictEqual(POSTS(db), n, 'บัญชี 2 ยังไม่ได้ตอบ');
  assert.deepStrictEqual(await p.evaluate(() => [CS.uid, CS.move, CS.sent, CS.hash]), ['u2', undefined, undefined, undefined], 'สถานะซิงก์ของบัญชีเดิมต้องไม่ติดมา');
});
test('ซิงก์: ตอบไม่ย้ายจากหน้าต่างที่ขึ้นตอนซิงก์เงียบ หน้าบัญชีกลับเป็นยังไม่เข้าสู่ระบบ · เซิร์ฟเวอร์ไม่ตอบเรื่องออกจากระบบ หน้าจอไม่ค้าง เข้าใหม่ได้ทันที', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db); await p.evaluate(() => goMe('acct')); await login(p, '123456', false); await p.getByTestId('cloud-move').waitFor(); await p.reload(); await p.getByTestId('cloud-move').waitFor();
  await p.evaluate(() => { tab = 'me'; meView = 'acct'; render() }); let hung = 0; await p.context().route('https://sb.test/auth/v1/logout**', (r, q) => q.method() === 'OPTIONS' ? r.fallback() : void hung++); // เซิร์ฟเวอร์รับแล้วเงียบ
  await p.locator('[data-testid="cloud-move"] button[data-p="no"]').click(); await p.waitForFunction(() => !cloudIn() && !cloudBusy, null, { timeout: 4000 }); await until(() => hung); assert.strictEqual(hung, 1);
  assert.strictEqual(await p.locator('button:text-is("ออกจากระบบ")').count(), 0, 'หน้าบัญชียังแสดงว่าเข้าสู่ระบบอยู่'); await login(p, '123456', false); await p.getByTestId('cloud-move').waitFor({ timeout: 8000 });
});

// ---------- สลับบัญชีในเครื่องเดียวกัน (เจ้าของ 2027-01-02 "เมื่อย้าย gmail แล้วยังคงความคืบหน้าเดิมอยู่") ----------
const progress = p => p.evaluate(() => JSON.stringify(snapshot()));
const idle = p => p.waitForFunction(() => typeof PS !== 'undefined' && !cloudBusy && !CU.busy);
const signOut = async p => { await p.evaluate(() => { window.confirm = () => true; return cloudLogout() }); await p.waitForFunction(() => !cloudIn()); await p.evaluate(() => goMe('acct')) };
const seeded = async (b, base, db) => { const p = await cloudPage(b, base, db, { seed: false }); await p.evaluate(m => localStorage.setItem('kn_meta', JSON.stringify(m)), SEED); await p.reload(); return p }; // ใส่ข้อมูลครั้งเดียว ไม่ใส่กลับทุกครั้งที่โหลดหน้า
const ownThenOut = async (b, base) => { const db = mockCloud(), p = await seeded(b, base, db); await learn(p); await p.evaluate(() => goMe('acct')); await login(p); await idle(p); await signOut(p); return { db, p, was: await progress(p), first: db.row } };
const newPet = async (p, name) => { await p.locator('.ch button').first().click(); await p.getByTestId('onboard-name').fill(name); await p.locator('button:text-is("ต่อไป")').click(); await p.locator('button:text-is("ข้ามไปก่อน")').click(); for (let i = 0; i < 3; i++) await p.locator('.ch button').first().click(); await p.getByTestId('pet-canvas').waitFor() };
test('ซิงก์: เข้าบัญชีใหม่แล้วเลือกเริ่มใหม่ → ตั้งค่าครั้งแรก ไม่มีของบัญชีเดิมติดไป · ของเดิมพักไว้ในเครื่อง นำกลับมาได้จากหน้าสำรองข้อมูล โดยไม่ทับบัญชีใหม่', async (b, base) => {
  const { db, p, was } = await ownThenOut(b, base), n = POSTS(db); db.row = null; db.who = 'u2';
  await login(p, '123456', false); const d = p.getByTestId('cloud-move'); await d.waitFor(); await snap(p, 'fresh-ask-820');
  assert.deepStrictEqual(await d.locator('button').evaluateAll(a => a.map(x => x.dataset.p)), ['new', 'yes', 'no'], 'ของบัญชีอื่น: เริ่มใหม่เป็นปุ่มแรก');
  await Promise.all([p.waitForNavigation(), d.locator('button[data-p="new"]').click()]); await p.waitForSelector('.pzb'); await idle(p);
  assert.deepStrictEqual(await p.evaluate(() => [cloudIn(), CS.uid, Object.keys(snapshot()).filter(k => k !== 'kn_meta').length, hasPet(snapshot())]), [true, 'u2', 0, false]); assert.strictEqual(POSTS(db), n, 'ยังไม่ส่งอะไรขึ้นบัญชีใหม่');
  await snap(p, 'fresh-start-820'); await newPet(p, 'โมจิ'); await p.evaluate(() => cloudSync(true, { quiet: true }));
  assert.strictEqual(db.row.user_id, 'u2'); assert.strictEqual(db.row.data.kn_meta.pet.name, 'โมจิ'); assert(!db.row.data.kv1 && !(db.row.data.kn_meta.days || {})['2026-12-20'], 'ของบัญชีเดิมต้องไม่ติดไป');
  await p.reload(); await idle(p); await p.evaluate(() => goMe('backup')); const k = p.getByTestId('keep-row'); assert.strictEqual(await k.count(), 1); assert((await k.innerText()).includes(SEED.pet.name)); await snap(p, 'keep-820');
  await p.evaluate(() => { window.confirm = () => true }); await Promise.all([p.waitForNavigation(), k.locator('button:text-is("นำกลับมา")').click()]); await idle(p);
  const strip = t => { const o = JSON.parse(t); delete o.kn_meta.pet.lastTs; return o }; assert.deepStrictEqual(strip(await progress(p)).kv1, strip(was).kv1); assert.deepStrictEqual(strip(await progress(p)).kn_meta.days, strip(was).kn_meta.days);
  assert.strictEqual(await p.evaluate(() => cloudIn()), false, 'ออกจากบัญชีใหม่ก่อน ของเดิมจึงไม่ทับ'); assert.strictEqual(db.row.data.kn_meta.pet.name, 'โมจิ'); assert.deepStrictEqual(p.errors.filter(e => !/404/.test(e)), []);
});
test('ซิงก์: กดเริ่มใหม่ผิด กลับไปใช้ของเดิมได้จากหน้าตั้งค่าครั้งแรก · พักของเดิมไม่สำเร็จ (พื้นที่เต็ม) ต้องไม่ล้าง', async (b, base) => {
  const { db, p, was } = await ownThenOut(b, base), n = POSTS(db); db.row = null; db.who = 'u2';
  await p.evaluate(() => { const f = Storage.prototype.setItem; window.__f = f; Storage.prototype.setItem = function (k, v) { if (k === 'kn_keep') throw new DOMException('full', 'QuotaExceededError'); return f.call(this, k, v) } });
  await login(p, '123456', false); await p.locator(`[data-testid="cloud-move"] button[data-p="new"]`).click(); await p.waitForSelector('.toast:has-text("พื้นที่ในเครื่องไม่พอ")'); await idle(p); assert.strictEqual(await progress(p), was); await p.evaluate(() => { Storage.prototype.setItem = window.__f });
  void p.evaluate(() => { void cloudSync(true) }); await p.getByTestId('cloud-move').waitFor(); await Promise.all([p.waitForNavigation(), p.locator(`[data-testid="cloud-move"] button[data-p="new"]`).click()]); await p.waitForSelector('.pzb'); await idle(p);
  await p.evaluate(() => { window.confirm = () => true }); await Promise.all([p.waitForNavigation(), p.getByTestId('keep-back').click()]); await p.getByTestId('pet-canvas').waitFor(); await idle(p);
  assert.deepStrictEqual(await p.evaluate(() => [cloudIn(), hasPet(snapshot()), readJSON('kn_keep', []).length]), [false, true, 0]); assert.strictEqual(JSON.parse(await progress(p)).kv1.a.b, 9); assert.strictEqual(POSTS(db), n);
});
test('ซิงก์: สลับไปบัญชีที่มีความคืบหน้าอยู่แล้ว ได้ของบัญชีนั้นทันทีโดยไม่ถาม ของบัญชีเดิมอยู่บนคลาวด์ครบ · เรียนเพิ่มหลังออกจากระบบ หรือลบบัญชีเดิมแล้ว ยังถามก่อนทับ', async (b, base) => {
  const two = { user_id: 'u2', rev: 7, updated_at: new Date().toISOString(), data: { kn_meta: { ...SEED, pet: { ...SEED.pet, name: 'โมจิ' } }, kv1: { z: { b: 2, w: 0, d: 1 } } } };
  const { db, p } = await ownThenOut(b, base); db.row = two; db.who = 'u2'; await Promise.all([p.waitForNavigation({ timeout: 8000 }), login(p, '123456', false)]); await idle(p);
  assert.deepStrictEqual(await p.evaluate(() => [M.pet.name, Object.keys(readJSON('kv1', {})).join()]), ['โมจิ', 'z']); assert.strictEqual(db.row.data.kv1.z.b, 2);
  for (const how of ['เรียนเพิ่ม', 'ลบบัญชี']) {
    const q = await ownThenOut(b, base);
    if (how === 'เรียนเพิ่ม') await q.p.evaluate(() => localStorage.setItem('kv1', JSON.stringify({ a: { b: 10, w: 0, d: 1 } })));
    else { q.db.row = q.first; await Promise.all([q.p.waitForNavigation({ timeout: 8000 }), login(q.p, '123456', false)]); await idle(q.p); await q.p.evaluate(() => { cloudDelAsk() }); await q.p.locator('.cov button[data-p="yes"]').click(); await q.p.waitForFunction(() => !cloudIn()); await q.p.evaluate(() => goMe('acct')) }
    q.db.row = two; q.db.who = 'u2'; await login(q.p, '123456', false); await q.p.waitForSelector('.cov:has-text("ไม่ตรงกัน")', { timeout: 8000 }); assert.strictEqual(await q.p.evaluate(() => M.pet.name), SEED.pet.name, how);
  }
});
const fresh2 = async (p, db) => { db.row = null; db.who = 'u2'; await login(p, '123456', false); await p.getByTestId('cloud-move').waitFor(); await Promise.all([p.waitForNavigation(), p.locator('[data-testid="cloud-move"] button[data-p="new"]').click()]); await p.waitForSelector('.pzb'); await idle(p) };
test('ซิงก์: สองแท็บ เลือกเริ่มใหม่ในแท็บหนึ่ง อีกแท็บที่ยังถือของเดิมบันทึกกลับไม่ได้ และโหลดใหม่เอง · ของบัญชีเดิมไม่ขึ้นบัญชีใหม่', async (b, base) => {
  const { db, p } = await ownThenOut(b, base), n = POSTS(db), o = await p.context().newPage(); await o.addInitScript(() => addEventListener('storage', e => e.stopImmediatePropagation(), true)); await o.goto(base); await o.waitForFunction(() => typeof PS !== 'undefined' && M.pet); // แท็บที่ถูกพักไว้ ไม่ได้รับสัญญาณ
  await fresh2(p, db); await Promise.all([o.waitForNavigation({ timeout: 6000 }), o.evaluate(() => { M.goal = 31; saveM() }).catch(() => {})]); await o.waitForSelector('.pzb');
  assert.strictEqual(await p.evaluate(() => hasPet(snapshot())), false, 'ของเดิมกลับมา'); await p.evaluate(() => cloudSync(true, { quiet: true })); assert.strictEqual(POSTS(db), n); assert.strictEqual(db.row, null);
  const o2 = await p.context().newPage(); await o2.goto(base); await o2.waitForSelector('.pzb'); await p.evaluate(() => { window.confirm = () => true }); await Promise.all([o2.waitForNavigation({ timeout: 8000 }), p.waitForNavigation(), p.getByTestId('keep-back').click()]); await o2.getByTestId('pet-canvas').waitFor();
});
test('ซิงก์: นำของเดิมกลับมาแต่พื้นที่เต็มกลางทาง → ทุกอย่างกลับเป็นอย่างเดิม ที่พักยังอยู่ คลาวด์ของบัญชีใหม่ไม่ถูกทับ', async (b, base) => {
  const { db, p } = await ownThenOut(b, base); await fresh2(p, db); await newPet(p, 'โมจิ'); await p.evaluate(() => { localStorage.setItem('kv1', JSON.stringify({ z: { b: 3, w: 0, d: 1 } })); return cloudSync(true, { quiet: true }) }); assert.strictEqual(db.row.data.kv1.z.b, 3); const was = await p.evaluate(() => chash(snapshot()));
  await p.evaluate(() => { window.confirm = () => true; const f = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'kn_meta' && !v.includes('โมจิ')) throw new DOMException('full', 'QuotaExceededError'); return f.call(this, k, v) } });
  await p.evaluate(() => keepUse(keeps()[0].t)); await p.waitForSelector('.toast:has-text("พื้นที่ในเครื่องไม่พอ")', { timeout: 9000 }); assert.deepStrictEqual(await p.evaluate(() => [chash(snapshot()), keeps().length]), [was, 1]);
  await p.evaluate(() => cloudSync(true, { quiet: true })); assert.deepStrictEqual(Object.keys(db.row.data.kv1), ['z']);
});
test('ซิงก์: บัญชีเดิมถูกลบจากเครื่องอื่นแล้วสลับไปบัญชีที่มีของ ของเดิมในเครื่องถูกพักไว้ ไม่หาย · ไฟล์สำรองที่ใส่โค้ดในวันที่ ไม่ถูกรัน', async (b, base) => {
  const { db, p } = await ownThenOut(b, base); db.row = { user_id: 'u2', rev: 7, updated_at: new Date().toISOString(), data: { kn_meta: { ...SEED, pet: { ...SEED.pet, name: 'โมจิ' } } } }; db.who = 'u2';
  await Promise.all([p.waitForNavigation({ timeout: 8000 }), login(p, '123456', false)]); await idle(p); assert.deepStrictEqual(await p.evaluate(() => [M.pet.name, keeps().length, keeps()[0] && sumOf(keeps()[0].data).lr]), ['โมจิ', 1, 2]);
  await p.evaluate(() => { const k = keeps(); k[0].data.kn_meta.days['zz<img src=x onerror="window.__x=1">'] = 1; writeJSON('kn_keep', k); goMe('backup') }); await p.waitForTimeout(300); assert.deepStrictEqual(await p.evaluate(() => [window.__x, document.querySelectorAll('[data-testid="keep-row"] img').length, document.querySelectorAll('[data-testid="keep-row"]').length]), [undefined, 0, 1]);
});
test('ซิงก์: เข้าด้วย Google แล้วเลือกเริ่มใหม่ ชื่อจากบัญชีไม่พาความคืบหน้าเดิมกลับมา', async (b, base) => {
  const db = mockCloud(); db.google = true; const p = await seeded(b, base, db); await learn(p); await p.evaluate(() => { void cloudOAuth('google') }); await p.getByTestId('cloud-move').waitFor({ timeout: 8000 });
  assert.deepStrictEqual(await p.locator('[data-testid="cloud-move"] button').evaluateAll(a => a.map(x => x.dataset.p)), ['yes', 'new', 'no'], 'ของที่ไม่เคยมีบัญชี: ย้ายเป็นปุ่มแรก');
  await Promise.all([p.waitForNavigation(), p.locator('[data-testid="cloud-move"] button[data-p="new"]').click()]); await p.waitForSelector('.pzb'); await idle(p); assert.strictEqual(await p.evaluate(() => hasPet(snapshot())), false); assert.strictEqual(POSTS(db), 0);
});

test('ซิงก์: สองเครื่องแก้พร้อมกัน ถามให้เลือก ทั้ง "ใช้ของเครื่องนี้" และ "ใช้ของคลาวด์"', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db);
  await p.evaluate(() => goMe('acct')); await login(p);
  await p.waitForSelector('button:text-is("ออกจากระบบ")'); await p.waitForFunction(() => !cloudBusy);
  // เครื่องอื่นส่งรุ่นใหม่ขึ้นไป ขณะที่เครื่องนี้ก็เรียนเพิ่ม
  db.row = { ...db.row, rev: 2, data: { ...db.row.data, kv1: { 'cloud': { b: 9, w: 0, d: 1 } } } };
  await p.evaluate(() => localStorage.setItem('kv1', JSON.stringify({ 'local': { b: 1, w: 0, d: 1 } })));
  assert.strictEqual(await p.evaluate(() => cloudSync(false)), 'later', 'ส่งขึ้นเงียบๆ ต้องไม่ทับของเครื่องอื่น');
  assert.strictEqual(db.row.rev, 2);
  let r = p.evaluate(() => cloudSync(true));
  await p.waitForSelector('.cov');
  assert((await p.locator('.cov').innerText()).includes('ไม่ตรงกัน'));
  await p.locator('.cov button:text-is("ใช้ของเครื่องนี้")').click();
  assert.strictEqual(await r, 'pushed');
  assert.strictEqual(db.row.rev, 3); assert(db.row.data.kv1.local && !db.row.data.kv1.cloud);
  // รอบสอง: เลือกของคลาวด์
  db.row = { ...db.row, rev: 4, data: { ...db.row.data, kv1: { 'cloud2': { b: 2, w: 0, d: 1 } } } };
  await p.evaluate(() => localStorage.setItem('kv1', JSON.stringify({ 'local2': { b: 1, w: 0, d: 1 } })));
  void p.evaluate(() => cloudSync(true)).catch(() => 'pulled');
  await p.waitForSelector('.cov');
  await Promise.all([p.waitForNavigation(), p.locator('.cov button:text-is("ใช้ของคลาวด์")').click()]);
  await p.waitForSelector('.toast');
  assert.deepStrictEqual(Object.keys(await p.evaluate(() => JSON.parse(localStorage.getItem('kv1')))), ['cloud2']);
  assert.strictEqual(await p.evaluate(() => CS.rev), 4);
  assert.deepStrictEqual(p.errors, []);
});

test('นโยบายความเป็นส่วนตัว: เปิดได้ มีลิงก์จากหน้าโปรไฟล์และฟอร์มเข้าสู่ระบบ แคชออฟไลน์ และไม่มีแถบเลื่อนแนวนอน', async (b, base) => {
  assert(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes("'privacy.html'"), 'sw.js ต้องแคช privacy.html');
  const db = mockCloud(), p = await cloudPage(b, base, db);
  await p.evaluate(() => goMe('acct'));
  assert.strictEqual(await p.locator('#cloud a[href="privacy.html"]').count(), 1);
  assert.strictEqual(await p.locator('#cloud a[href="terms.html"]').count(), 1);
  assert.strictEqual(await p.locator('#app a[href="privacy.html"]').count(), 1);
  assert.strictEqual(await p.locator('#app a[href="terms.html"]').count(), 1);
  await p.evaluate(() => goMe('menu')); // เมนูมีแถวลิงก์นโยบายและข้อกำหนด
  assert.strictEqual(await p.locator('#app a[href="privacy.html"]').count(), 1);
  assert.strictEqual(await p.locator('#app a[href="terms.html"]').count(), 1);
  await p.goto(base + 'privacy.html');
  const txt = await p.locator('main.doc').innerText();
  ['อีเมล', 'Supabase', 'Brevo', 'GitHub Pages', 'PDPA', 'ลบบัญชี'].forEach(k => assert(txt.includes(k), 'ขาดหัวข้อ ' + k));
  assert(await p.locator('a[href="./"]').count(), 'ต้องมีลิงก์กลับแอป');
  await p.goto(base + 'terms.html');
  const tx = await p.locator('main.doc').innerText();
  ['JLPT', 'KanjiVG', 'ข้อจำกัดความรับผิด', 'กฎหมายไทย', 'ลบบัญชี'].forEach(k => assert(tx.includes(k), 'terms ขาด ' + k));
  assert(await p.locator('a[href="privacy.html"]').count() && await p.locator('a[href="./"]').count());
  assert(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').includes("'terms.html'"), 'sw.js ต้องแคช terms.html');
  await p.goto(base + 'privacy.html');
  for (const w of [390, 820]) { await p.setViewportSize({ width: w, height: 900 }); assert(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'เกินจอ ' + w); }
});

test('ลบบัญชี: ยกเลิกไม่ลบ, เซิร์ฟเวอร์ยังไม่มีฟังก์ชันแจ้งชัด, ลบสำเร็จแล้วออกจากระบบแต่ข้อมูลในเครื่องอยู่', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db);
  await p.evaluate(() => { localStorage.setItem('kw1', JSON.stringify({ 'テスト': { b: 4, w: 0, d: 1 } })); goMe('acct'); });
  await login(p); await p.waitForSelector('button:text-is("ลบบัญชี")'); await p.waitForFunction(() => !cloudBusy);
  assert(db.row);
  await p.locator('button:text-is("ลบบัญชี")').click();
  await p.waitForSelector('.cov'); assert((await p.locator('.cov').innerText()).includes('กู้คืนไม่ได้'));
  await p.locator('.cov button:text-is("ยกเลิก")').click();
  assert.strictEqual(await p.locator('.cov').count(), 0); assert(db.row && !db.deleted);
  db.noRpc = true;
  await p.locator('button:text-is("ลบบัญชี")').click(); await p.locator('.cov button:text-is("ลบบัญชีถาวร")').click();
  await p.waitForFunction(() => !document.querySelector('.cov'));
  await p.waitForSelector('.toast:has-text("ยังไม่ได้ติดตั้งฟังก์ชัน")', { timeout: 8000 });
  assert(db.row && await p.evaluate(() => cloudIn()), 'ลบไม่สำเร็จต้องยังเข้าสู่ระบบอยู่');
  db.noRpc = false;
  await p.locator('button:text-is("ลบบัญชี")').click(); await p.locator('.cov button:text-is("ลบบัญชีถาวร")').click();
  await p.waitForSelector('#cem');
  assert(db.deleted && db.row === null);
  assert.strictEqual(await p.evaluate(() => localStorage.getItem('kn_cloud')), '{}');
  assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kw1'))['テスト'].b), 4, 'ข้อมูลในเครื่องต้องอยู่');
  assert.strictEqual(await p.evaluate(() => cloudSync(true)), 'skip');
  assert.deepStrictEqual(p.errors, []);
});

test('เอกสารกฎหมาย: ใส่อีเมลติดต่อแล้ว ไม่มีช่องว่างค้าง และ schema.sql มีฟังก์ชันลบบัญชีที่จำกัดสิทธิ์', async () => {
  for (const f of ['privacy.html', 'terms.html']) {
    const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert(!h.includes('[ใส่'), f + ' ยังมีช่องที่ต้องกรอก'); assert(h.includes('mailto:tukdanainn@gmail.com'), f + ' ขออีเมลติดต่อ');
  }
  const sql = fs.readFileSync(path.join(ROOT, 'supabase/schema.sql'), 'utf8');
  assert(/function public\.delete_my_account\(\)[\s\S]*security definer[\s\S]*set search_path = ''/.test(sql));
  assert(sql.includes('revoke all on function public.delete_my_account() from public, anon') && sql.includes('grant execute on function public.delete_my_account() to authenticated'));
  assert(sql.includes("delete from auth.users where id = (select auth.uid())"));
});

test('เอกสารกฎหมาย: ตรงกับสิ่งที่ระบบทำจริง: ผู้ดูแลดูสถิติรายบัญชีได้ ถามก่อนย้ายความคืบหน้า แพ้ข้อพิพาทแล้วสิทธิ์ถูกยกเลิก', async (b, base) => {
  const has = f => fs.existsSync(path.join(ROOT, f)), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), p = await fresh(b, base), text = async f => { await p.goto(base + f); return p.locator('main.doc').innerText() };
  const pv = await text('privacy.html');
  if (has('supabase/reports.sql')) assert(pv.split('\n').some(x => ['ผู้ดูแลแอป', 'ข้อมูลทั้งหมด', 'รายบัญชี', 'อีเมล', 'วันที่สมัคร', 'ซิงก์ล่าสุด', 'จำนวนข้อที่ตอบ', 'เป้าหมาย', 'วันต่อเนื่อง', 'จำได้แม่น', 'ค้างทบทวน', 'ตอบผิดบ่อย', 'ชื่อเจ้าของ', 'ไม่ส่งต่อ'].every(w => x.includes(w))), 'privacy.html ต้องบอกในข้อเดียวว่าผู้ดูแลดูอะไรได้และใช้ทำอะไร');
  if (/cloudMoveAsk/.test(read('js/cloud-sync.js'))) assert(/ถามก่อน.*ย้าย.*ยังอยู่ในระบบ.*ลบ/.test(pv), 'privacy.html ต้องบอกว่าถามก่อนย้าย และไม่ย้ายแล้วบัญชียังอยู่ ขอลบได้');
  if (/charge\.dispute\.closed/.test(read('supabase/functions/stripe-webhook/index.ts'))) assert(/โต้แย้งรายการ.*สิทธิ์.*ยกเลิก/.test(await text('terms.html')), 'terms.html ต้องบอกผลของข้อพิพาท');
});

test('เอกสารกฎหมาย: หน้าแนะนำแอปและข้อกำหนดบอกว่าไม่เกี่ยวข้องกับผู้จัดสอบ JLPT (Japan Foundation · JEES)', async (b, base) => {
  const p = await fresh(b, base);
  for (const [f, sel] of [['about.html', '.ab'], ['terms.html', 'main.doc']]) {
    await p.goto(base + f);
    const line = (await p.locator(sel).innerText()).split('\n').find(x => x.includes('ไม่มีส่วนเกี่ยวข้อง')) || '';
    for (const w of ['JLPT', 'เครื่องหมายการค้า', 'Japan Foundation', 'JEES']) assert(line.includes(w), f + ' ข้อความไม่มีส่วนเกี่ยวข้องต้องมี "' + w + '" ในบรรทัดเดียวกัน (เจอ: ' + line.slice(0, 160) + ')');
  }
  assert.deepStrictEqual(p.errors, []);
});

// หน้าขายแบบ ค (เจ้าของเลือก 2026-12-13 · หน้าเทียบ https://claude.ai/artifact/D4EzzoRSBtdjBDnDTRxz9b) · ตัวเลขแพ็กจาก counts ของแพ็ก N4 202611130053 และ N3 202611130232
test('หน้าแนะนำแอป: เส้นทาง N5 ฟรี → N4 → N3 ราคาตรงกับ docs/PAYMENT.md พร้อมตัวเลขแพ็ก · มีภาพหน้าจอ 5 ภาพ', async (b, base) => {
  const pay = fs.readFileSync(path.join(ROOT, 'docs/PAYMENT.md'), 'utf8').match(/\*\*N4 ฿(\d+) · N3 ฿(\d+)\*\*/);
  assert(pay, 'docs/PAYMENT.md ต้องมีราคา **N4 ฿… · N3 ฿…**');
  const p = await fresh(b, base);
  const n5 = await p.evaluate(() => [K.length, W.length + V.length, G.length, D.length]);
  await p.goto(base + 'about.html');
  assert(/N5[\s\S]*N3/.test(await p.locator('h1').innerText()), 'หัวหน้าบอกว่าเรียนได้ตั้งแต่ N5 ถึง N3');
  const st = await p.locator('.ab-st').allInnerTexts();
  assert.strictEqual(st.length, 3, 'เส้นทาง 3 ขั้น');
  const want = [['N5', 'ฟรี', ...n5], ['N4', '฿' + pay[1], 179, 630, 25, 20], ['N3', '฿' + pay[2], 370, 1715, 30, 20]];
  want.forEach(([lv, pr, k, w, g, d], i) => {
    const t = st[i].replace(/\s+/g, ' ').replace(/(\d),(\d)/g, '$1$2');
    for (const s of [lv, pr, 'คันจิ ' + k, 'คำศัพท์ ' + w, 'ไวยากรณ์ ' + g + ' บท', 'บทสนทนา ' + d + ' บท']) assert(t.includes(s), `ขั้นที่ ${i + 1} ต้องมี "${s}" (เจอ: ${t})`);
  });
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  for (const n of ['home', 'kanji', 'write', 'tokyo', 'shop']) {
    assert.strictEqual(await p.locator(`.shots img[src="img/${n}.jpg"]`).count(), 1, 'หน้าแนะนำแอปต้องมีภาพ img/' + n + '.jpg');
    assert(sw.includes(`'img/${n}.jpg'`), 'sw.js ต้องแคช img/' + n + '.jpg');
  }
  assert(!sw.includes('img/stats.jpg') && !fs.existsSync(path.join(ROOT, 'img/stats.jpg')), 'ลบภาพหน้าตาเก่า img/stats.jpg แล้ว');
  assert.deepStrictEqual(p.errors, []);
});
const aboutShots = (...names) => {
  let out;
  try { out = require('child_process').execFileSync('node', [path.join(ROOT, 'tools/about-shots.js'), '--check', ...names], { encoding: 'utf8', timeout: 25000 }); } catch (e) { assert.fail('ภาพหน้าจอไม่ตรงกับแอปปัจจุบัน:\n' + ((e.stdout || '') + (e.stderr || '') || e.message)); }
  assert.strictEqual((out.match(/✓/g) || []).length, names.length, out);
};
test('หน้าแนะนำแอป: ภาพหน้าจอถ่ายจากแอปปัจจุบัน (tools/about-shots.js --check) · หน้าแรก คันจิ ฝึกเขียน', async () => aboutShots('home', 'kanji', 'write'));
test('หน้าแนะนำแอป: ภาพหน้าจอถ่ายจากแอปปัจจุบัน (tools/about-shots.js --check) · โตเกียว ร้านค้า', async () => aboutShots('tokyo', 'shop'));

// ภาพแชร์ลิงก์ (เจ้าของเลือก 2026-12-13: แบบ ก ส้มอิฐ + แมวตัวใหญ่ + พื้นไม้ + รอยเท้าแมว · หน้าเทียบ https://claude.ai/artifact/D4EzzoRSBtdjBDnDTRxz9b)
test('แชร์ลิงก์: index.html และ about.html มี og: twitter: ภาพ img/og.jpg 1200×630 ที่ URL เต็มของเว็บ · ภาพตรงกับต้นฉบับ tools/og.html', async (b, base) => {
  const SITE = 'https://tsuketee.github.io/kotoneko/';
  assert(fs.readFileSync(path.join(ROOT, 'docs/CLOUD.md'), 'utf8').includes('Site URL: `' + SITE + '`'), 'URL เว็บต้องตรงกับ Site URL ใน docs/CLOUD.md');
  const p = await fresh(b, base);
  for (const [f, url] of [['index.html', SITE], ['about.html', SITE + 'about.html']]) {
    await p.goto(base + f);
    const m = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"]')].map(e => [e.getAttribute('property') || e.getAttribute('name'), e.content])));
    assert.strictEqual(m['og:image'], SITE + 'img/og.jpg', f + ' og:image ต้องเป็น URL เต็ม');
    assert.strictEqual(m['og:url'], url, f + ' og:url');
    assert.strictEqual(m['og:type'], 'website'); assert.strictEqual(m['og:locale'], 'th_TH');
    assert.strictEqual(m['og:image:width'], '1200'); assert.strictEqual(m['og:image:height'], '630');
    assert(m['og:image:alt'] && /แมว/.test(m['og:image:alt']), f + ' og:image:alt บอกว่าในภาพมีอะไร');
    assert.strictEqual(m['og:title'], await p.title(), f + ' og:title ตรงกับ <title>');
    assert.strictEqual(m['og:description'], await p.locator('meta[name="description"]').getAttribute('content'), f + ' og:description ตรงกับ description');
    assert.strictEqual(m['twitter:card'], 'summary_large_image');
  }
  const jpg = fs.readFileSync(path.join(ROOT, 'img/og.jpg'));
  const sof = jpg.indexOf(Buffer.from([0xff, 0xc0])); assert(sof > 0, 'img/og.jpg เป็น JPEG');
  assert.deepStrictEqual([jpg.readUInt16BE(sof + 7), jpg.readUInt16BE(sof + 5)], [1200, 630], 'img/og.jpg ขนาด 1200×630');
  assert(jpg.length < 300 * 1024, 'img/og.jpg ไม่เกิน 300 KB (LINE/Facebook โหลดเร็ว)');
  const { execFileSync } = require('child_process');
  let out;
  try { out = execFileSync('node', [path.join(ROOT, 'tools/about-shots.js'), '--check', 'og'], { encoding: 'utf8', timeout: 25000 }); } catch (e) { assert.fail('img/og.jpg ไม่ตรงกับ tools/og.html:\n' + ((e.stdout || '') + (e.stderr || '') || e.message)); }
  assert.match(out, /✓ img\/og\.jpg/);
  await p.goto(base + 'tools/og.html');
  assert(await p.locator('#og [data-paw]').count() >= 3, 'ต้นฉบับมีรอยเท้าแมว');
  assert.strictEqual(await p.locator('#og .og-floor').count(), 1, 'ต้นฉบับมีพื้นไม้');
  assert.deepStrictEqual(p.errors, []);
});

test('หน้าแนะนำแอป: เปิดได้ รูปโหลดครบ ลิงก์ถูก ไม่ล้นจอ แคชออฟไลน์ และมีลิงก์จากแอป', async (b, base) => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  ['about.html', 'img/home.jpg', 'img/kanji.jpg', 'img/write.jpg', 'img/tokyo.jpg', 'img/shop.jpg'].forEach(f => { assert(sw.includes("'" + f + "'"), 'sw.js ต้องแคช ' + f); assert(fs.existsSync(path.join(ROOT, f)), 'ไม่พบ ' + f); });
  const p = await fresh(b, base);
  await p.goto(base + 'about.html');
  const txt = await p.locator('.ab').textContent();
  ['เริ่มเรียนเลย', 'คันจิ N5 105 ตัว', 'คำศัพท์ 422 คำ', 'บทสนทนา 20 บท', 'ไวยากรณ์ 11 บท', 'เพิ่มไปยังหน้าจอโฮม', 'ไม่รับรอง', 'KanjiVG'].forEach(k => assert(txt.includes(k), 'ขาด ' + k));
  assert.strictEqual(await p.locator('a.cta[href="./"]').count(), 2);
  for (const l of ['privacy.html', 'terms.html']) assert(await p.locator(`a[href="${l}"]`).count(), 'ขาดลิงก์ ' + l);
  await p.waitForLoadState('load'); await p.evaluate(() => document.querySelectorAll('img').forEach(i => { i.loading = 'eager' })); await p.waitForTimeout(500);
  assert.deepStrictEqual(await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src)), [], 'รูปโหลดไม่ขึ้น');
  for (const w of [360, 820, 1180]) { await p.setViewportSize({ width: w, height: 900 }); assert(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'เกินจอ ' + w); }
  // ตัวเลขที่อ้างบนหน้าต้องตรงกับข้อมูลจริงในแอป
  await p.goto(base);
  assert.deepStrictEqual(await p.evaluate(() => [K.length, W.length + V.length, D.length, G.length]), [105, 422, 20, 11]);
  await p.evaluate(() => goMe('menu'));
  assert.strictEqual(await p.locator('#app a[href="about.html"]').count(), 1);
});

test('เข้าสู่ระบบด้วย Google (PKCE): ปุ่มขึ้นเมื่อเปิดใน Supabase · ไปหน้า Google แล้วกลับมาแลก code · ชื่อจาก Google เป็นชื่อเจ้าของ · ใช้อีเมลแทนได้ · ขากลับผิดปกติไม่พัง', async (b, base) => {
  // ยังไม่เปิด Google: ฟอร์มอีเมลแบบเดิม ไม่มีปุ่ม Google
  const d0 = mockCloud(), p0 = await cloudPage(b, base, d0);
  await p0.evaluate(() => goMe('acct')); for (let i = 0; i < 50 && !d0.calls.some(c => c.startsWith('GET /auth/v1/settings')); i++) await p0.waitForTimeout(50);
  assert.strictEqual(await p0.locator('.sgg').count(), 0); assert.strictEqual(await p0.locator('#cem').count(), 1);
  await p0.context().close();
  const db = mockCloud(); db.google = true;
  const p = await cloudPage(b, base, db);
  await p.evaluate(() => goMe('acct'));
  await p.waitForSelector('.sgg');
  assert((await p.locator('.sgg').innerText()).includes('ลงชื่อเข้าใช้ด้วย Google'));
  // ลิงก์ "ใช้อีเมลแทน" → ฟอร์มอีเมล → "เลือกวิธีอื่น" กลับมา
  await p.locator('.sgm').click(); assert.strictEqual(await p.locator('#cem').count(), 1);
  await p.locator('button:text-is("‹ เลือกวิธีอื่น")').click(); assert.strictEqual(await p.locator('.sgg').count(), 1);
  // กด Google → (จำลอง) หน้า Google ส่งกลับมาพร้อม ?code → แลกเป็น session ด้วย code_verifier ที่ตรงกับ code_challenge
  await Promise.all([p.waitForURL(u => /\?code=gc1$/.test(u)), p.locator('.sgg').click()]);
  await p.waitForSelector('.toast:has-text("เข้าสู่ระบบแล้วค่ะ")'); await cloudMove(p);
  await p.waitForFunction(() => !cloudBusy && M.me && M.me.name);
  assert.deepStrictEqual({ pv: db.auth.provider, m: db.auth.code_challenge_method, back: db.auth.redirect_to, ok: db.pkceOk }, { pv: 'google', m: 's256', back: base, ok: true });
  const st = await p.evaluate(() => ({ in: cloudIn(), via: CS.via, email: CS.email, pk: localStorage.getItem('kn_pkce'), url: location.search, me: M.me.name }));
  assert.deepStrictEqual(st, { in: true, via: 'google', email: 'a@b.co', pk: null, url: '', me: 'พอใจ ทดสอบ' }, 'ชื่อจาก Google ตัดอักขระ HTML แล้วใช้เป็นชื่อเจ้าของ');
  assert(db.row, 'ซิงก์ขึ้นคลาวด์หลังเข้าสู่ระบบ');
  // ขากลับที่ไม่มี code_verifier (เช่น เปิดกลับมาในหน้าต่างอื่น) หรือผู้ใช้กดยกเลิกที่หน้า Google: แจ้งเตือน ลบพารามิเตอร์ ไม่พัง
  await p.evaluate(() => { cloudForget(); });
  await p.goto(base + '?code=zzz');
  await p.waitForSelector('.toast:has-text("ลองกดเข้าสู่ระบบจากในแอปอีกครั้ง")');
  assert.deepStrictEqual(await p.evaluate(() => [location.search, cloudIn()]), ['', false]);
  await p.goto(base + '?error=access_denied&error_description=%3Cb%3Ecancelled%3C%2Fb%3E');
  await p.waitForSelector('.toast:has-text("เข้าสู่ระบบไม่สำเร็จ")');
  assert.strictEqual(await p.locator('.toast b').count(), 0, 'ข้อความ error ต้อง escape');
  assert.strictEqual(await p.evaluate(() => location.search), '');
  assert.deepStrictEqual(p.errors, []);
});

test('ซิงก์: แค่เปิดแอปใหม่ (pet.lastTs เวลาเปิดหน้าแรกล่าสุดเปลี่ยน) ไม่นับว่ามีของใหม่ ไม่ส่งขึ้นคลาวด์', async (b, base) => {
  const db = mockCloud(), p = await cloudPage(b, base, db);
  await p.evaluate(() => goMe('acct'));
  await login(p);
  await p.waitForSelector('button:text-is("ออกจากระบบ")');
  await p.waitForFunction(() => !cloudBusy);
  const rev = db.row.rev, ts = await p.evaluate(() => M.pet.lastTs);
  await p.waitForTimeout(20);
  await p.reload();
  await p.evaluate(() => goTab('home'));
  await p.waitForFunction(() => !cloudBusy);
  assert.notStrictEqual(await p.evaluate(() => M.pet.lastTs), ts, 'เปิดหน้าแรกแล้ว lastTs ต้องเปลี่ยน');
  assert.strictEqual(await p.evaluate(() => cloudSync(false)), 'clean');
  assert.strictEqual(db.row.rev, rev, 'ต้องไม่ส่งรุ่นใหม่ขึ้นคลาวด์');
  assert.deepStrictEqual(p.errors, []);
});
