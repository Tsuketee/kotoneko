// ส่วนกลางของชุด e2e (tests/e2e.js รันทุกไฟล์ใน tests/e2e/): server เล็กๆ เปิดแอป · fresh() เปิดหน้าใหม่พร้อมข้อมูลตั้งต้น · ตัวจำลองคลาวด์/แพ็ก · ทะเบียนข้อทดสอบ
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
let rec = null;
// ภาพหน้าจอระหว่างข้อ (เช่นตอนเปิดคำแปล) · ภาพตอนจบข้อถ่ายให้อัตโนมัติ: snap(p, 'translation-on') → test-results/e2e/<ข้อ>-translation-on.png
// ภาพกลางอนิเมชัน: snap(p, 'bag-anim-mid', { animations: true })
const snap = (p, step, o) => rec.shot(p, step, o); // หลักฐานทุกข้อ: test-results/e2e/ (ภาพหน้าจอ + console log + summary.md)
const ROOT = path.join(__dirname, '..', '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

const server = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (f.endsWith(path.sep)) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});

// ประโยคที่มีช่องตัวแปร {n} {kanji} → regex ไว้เทียบกับข้อความที่เติมค่าแล้ว
const tplRe = l => new RegExp('^' + l.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{n\}/g, '\\d+').replace(/\{kanji\}/g, '\\S+') + '$');
const tests = [];
const test = (name, fn) => tests.push([name, fn, (new Error().stack.split('\n')[2].match(/([^/\\]+\.js):(\d+):\d+\)?$/) || []).slice(1)]); // ช่องที่สาม = [ไฟล์, บรรทัดที่เรียก] ให้ tests/check-night.js รู้ว่าข้อนี้อยู่ตรงไหน
const SEED = { goal: 20, days: {}, pet: { name: 'ทดสอบ', sp: 0, energy: 0, bond: 0, d: null, trait: 0, min: 10, lv: 'N5', goal: 'x' } };

async function fresh(browser, base, { seed = true, viewport, hasTouch = false } = {}) {
  const ctx = await browser.newContext({ viewport: viewport || { width: 820, height: 1100 }, acceptDownloads: true, serviceWorkers: 'block', hasTouch });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') page.errors.push(m.text()); });
  if (seed) await page.addInitScript(s => { if (!localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify(s)); }, SEED);
  await page.goto(base);
  return page;
}

// หน้าใหม่ขนาด iPad แนวตั้ง · error ของหน้าเก็บใน p.errors · clock = ตรึงนาฬิกาของหน้า (ms หรือข้อความวันที่) · reduce = ลดอนิเมชัน (ไม่ใส่ = ค่าของเบราว์เซอร์)
async function newPage(browser, { viewport, reduce, clock } = {}) {
  const ctx = await browser.newContext({ viewport: viewport || { width: 820, height: 1180 }, serviceWorkers: 'block', ...(reduce == null ? {} : { reducedMotion: reduce ? 'reduce' : 'no-preference' }) });
  const p = await ctx.newPage(); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error') p.errors.push(m.text()); });
  if (clock != null) await p.clock.install({ time: clock });
  return p;
}
const kmeta = p => p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')));
const rich = n => ({ kbl: [['test:seed', n, 1, 'ทดสอบ']] }); // ใส่ใน meta: ได้คะแนนแลกของ n แต้ม

// เซิร์ฟเวอร์จำลองใช้ร่วมกันหลายเครื่อง (หลาย browser context) เพื่อทดสอบการซิงก์ข้ามเครื่อง
function mockCloud() {
  const db = { row: null, calls: [], n: 0, live: {}, ent: [], others: [], src: {}, rr: [], packs: {}, admin: false, uploads: 0, price: null, checkouts: [], codes: 0, now: () => Date.now() }; // now = นาฬิกาของเซิร์ฟเวอร์ · หน้าที่ตรึงวันที่ (tools/buyer-walk.js) ตั้งให้ตรงกับหน้า
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, prefer', 'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS' };
  const json = (route, status, body) => route.fulfill({ status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  // db.live = การเข้าสู่ระบบแต่ละครั้ง (หนึ่ง session ต่อเครื่อง) ตามกติกาของ Supabase Auth: refresh token ใช้ได้ครั้งเดียว ตัวก่อนหน้าหนึ่งรุ่นได้ตัวปัจจุบันกลับไป
  // เก่ากว่านั้น = session ถูกปิด · ออกจากระบบแบบไม่ใส่ scope=local = ปิดทุก session (supabase.com/docs/guides/auth/sessions · /signout)
  const tok = (sid = 's' + (db.n + 1)) => { const n = ++db.n, was = db.live[sid]; db.live[sid] = { at: 'at' + n, rt: 'rt' + n, par: was && was.rt, used: [...(was ? was.used : []), 'rt' + n] }; return sess(sid) };
  const sess = sid => ({ access_token: db.live[sid].at, refresh_token: db.live[sid].rt, expires_in: 3600, user: { id: db.who || 'u1', email: 'a@b.co' } });
  const sidOf = q => Object.keys(db.live).find(k => q.headers().authorization === 'Bearer ' + db.live[k].at);
  const refresh = rt => { const sid = Object.keys(db.live).find(k => db.live[k].used.includes(rt)), v = sid && db.live[sid]; if (!v) return null; if (rt === v.rt) return tok(sid); if (rt === v.par) return sess(sid); delete db.live[sid]; return null };
  const handler = async route => {
    const q = route.request(), u = new URL(q.url()), m = q.method(), body = q.postData() ? JSON.parse(q.postData()) : null;
    if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    db.calls.push(m + ' ' + u.pathname + u.search);
    if (u.pathname === '/auth/v1/otp') return json(route, 200, {});
    // ----- Google OAuth (PKCE) · db.google = เปิด Google ใน Supabase แล้ว -----
    if (u.pathname === '/auth/v1/settings') return db.google ? json(route, 200, { external: { email: true, google: true, apple: false } }) : json(route, 404, { message: 'not mocked' });
    if (u.pathname === '/auth/v1/authorize') { db.auth = Object.fromEntries(u.searchParams); return route.fulfill({ status: 302, headers: { ...cors, Location: db.auth.redirect_to + '?code=gc' + (++db.codes) } }); }
    if (u.pathname === '/auth/v1/token' && u.searchParams.get('grant_type') === 'pkce') {
      const ch = require('crypto').createHash('sha256').update(body.code_verifier || '').digest('base64url');
      if (!db.auth || ch !== db.auth.code_challenge || body.auth_code !== 'gc' + db.codes) return json(route, 400, { msg: 'invalid flow state' });
      db.pkceOk = true; const t = tok(); t.user.user_metadata = { full_name: 'พอใจ <ทดสอบ>' }; return json(route, 200, t);
    }
    if (u.pathname === '/auth/v1/verify') return body.token === '123456' ? json(route, 200, tok()) : json(route, 403, { msg: 'Token has expired or is invalid' });
    if (u.pathname === '/auth/v1/token') { const t = refresh(body.refresh_token); return t ? json(route, 200, t) : json(route, 400, { error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token: Refresh Token Not Found' }); }
    if (u.pathname === '/rest/v1/rpc/delete_my_account') {
      if (db.noRpc) return json(route, 404, { code: 'PGRST202', message: 'Could not find the function' });
      if (!sidOf(q)) return json(route, 401, { message: 'JWT expired' });
      db.row = null; db.deleted = true; return route.fulfill({ status: 204, headers: cors });
    }
    if (u.pathname === '/auth/v1/logout') { const sid = sidOf(q); if (sid && u.searchParams.get('scope') === 'local') delete db.live[sid]; else if (sid) db.live = {}; return route.fulfill({ status: 204, headers: cors }); }
    // ----- Edge Function ชำระเงิน (จำลองพฤติกรรมของ supabase/functions/checkout) -----
    if (u.pathname === '/functions/v1/checkout') {
      if (!db.price) return json(route, 404, { error: 'not for sale' });
      if (body.action === 'price') return json(route, 200, { level: body.level, ...db.price });
      if (!sidOf(q)) return json(route, 401, { error: 'login' });
      if (db.ent.includes(body.level)) return json(route, 409, { error: 'owned' });
      db.checkouts.push(body.level); return json(route, 200, { url: 'https://checkout.stripe.com/c/pay/cs_test_1' });
    }
    // ----- เนื้อหาเสียเงิน -----
    const authed = !!sidOf(q);
    if (u.pathname.startsWith('/rest/v1/') && u.pathname !== '/rest/v1/progress' && u.pathname !== '/rest/v1/rpc/delete_my_account' && !authed) return json(route, 401, { message: 'JWT expired' });
    if (u.pathname === '/rest/v1/rpc/dup_purchases') return db.dup ? json(route, 200, db.admin ? db.dup : []) : db.dupDown ? json(route, 503, { message: 'upstream timeout' }) : json(route, 404, { code: 'PGRST202', message: 'Could not find the function' });
    if (u.pathname === '/rest/v1/rpc/is_admin') return db.adminDown ? json(route, 503, { message: 'upstream timeout' }) : json(route, 200, !!db.admin);
    // RLS: ผู้ใช้เห็นเฉพาะแถวของตัวเอง ผู้ดูแลเห็นของทุกคน (db.others) แล้วจึงกรองตาม user_id=eq. ที่แอปส่งมา
    if (u.pathname === '/rest/v1/entitlements') {
      const who = u.searchParams.get('user_id'), rows = [...db.ent.map(level => ({ user_id: 'u1', level, ...(db.src[level] || {}) })), ...(db.admin ? db.others : [])];
      return json(route, 200, rows.filter(r => !who || who === 'eq.' + r.user_id).map(r => ({ level: r.level, source: r.source, created_at: r.created_at })));
    }
    // คำขอคืนเงิน: จำลอง RLS ใน schema.sql (ส่งได้เฉพาะระดับที่ซื้อผ่าน Stripe ภายใน 7 วัน · คำขอที่รออยู่ซ้ำไม่ได้ · ผู้ใช้เห็นเฉพาะของตัวเอง)
    if (u.pathname === '/rest/v1/refund_requests') {
      if (db.rrDown) return json(route, 503, { message: 'upstream timeout' });
      if (db.noRefundTable) return json(route, 404, { code: '42P01', message: 'relation does not exist' });
      if (m === 'GET') return json(route, 200, db.rr.filter(r => db.admin || r.user_id === 'u1'));
      if (m === 'POST') {
        const e = db.src[body.level];
        if (!db.ent.includes(body.level) || !e || e.source !== 'stripe' || db.now() - Date.parse(e.created_at) > 7 * 864e5) return json(route, 403, { code: '42501', message: 'new row violates row-level security policy' });
        if (db.rr.some(r => r.user_id === 'u1' && r.level === body.level && r.status === 'pending')) return json(route, 409, { code: '23505', message: 'duplicate key' });
        if (Object.keys(body).some(k => !['level', 'reason', 'detail'].includes(k))) return json(route, 403, { message: 'permission denied' });
        db.rr.unshift({ id: db.rr.length + 1, user_id: 'u1', email: 'a@b.co', status: 'pending', created_at: new Date(db.now()).toISOString(), ...body });
        return route.fulfill({ status: 201, headers: cors });
      }
    }
    if (u.pathname === '/rest/v1/content_packs') {
      const ok = l => db.admin || db.ent.includes(l);
      if (m === 'GET') {
        const lv = (u.searchParams.get('level') || '').replace('eq.', '');
        const rows = Object.entries(db.packs).filter(([l]) => ok(l) && (!lv || l === lv));
        return json(route, 200, rows.map(([level, p]) => u.searchParams.get('select').includes('data') ? { version: p.version, data: p } : { level, version: p.version }));
      }
      if (m === 'POST') { if (!db.admin) return json(route, 403, { message: 'new row violates row-level security policy' }); db.packs[body.level] = body.data; db.uploads++; return route.fulfill({ status: 201, headers: cors }); }
    }
    if (u.pathname === '/rest/v1/progress') {
      if (!sidOf(q)) return json(route, 401, { message: 'JWT expired' });
      if (m === 'GET') return json(route, 200, db.row ? [db.row] : []);
      if (m === 'POST') { if (db.row) return json(route, 409, { message: 'duplicate key' }); db.row = { ...body, updated_at: new Date(db.now()).toISOString() }; return json(route, 201, [db.row]); }
      if (m === 'PATCH') {
        const rev = +u.searchParams.get('rev').replace('eq.', '');
        if (!db.row || db.row.rev !== rev) return json(route, 200, []);
        db.row = { ...db.row, ...body, updated_at: new Date(db.now()).toISOString() }; return db.loseReply ? route.abort() : json(route, 200, [db.row]);
      }
    }
    return json(route, 404, { message: 'not mocked' });
  };
  // เปิดเป็นเซิร์ฟเวอร์ HTTP จริงในเครื่อง (ใช้กับคำขอที่ส่งตอนหน้ากำลังโหลดใหม่) แล้วคืนที่อยู่ของแอปที่ชี้มาเซิร์ฟเวอร์นี้ · db.gate(q) = กักคำขอไว้จนกว่า promise ที่คืนจะจบ
  db.listen = async () => {
    const serve = f => new Promise(r => { const s = http.createServer(f); s.unref(); s.listen(0, 'localhost', () => r(`http://localhost:${s.address().port}/`)) });
    const url = await serve((q, r) => { let b = ''; q.setEncoding('utf8'); q.on('data', c => { b += c }); q.on('end', async () => {
      if (db.gate) await db.gate(q);
      handler({ request: () => ({ url: () => 'https://sb.test' + q.url, method: () => q.method, headers: () => q.headers, postData: () => b || null }), fulfill: o => { r.writeHead(o.status, o.headers); r.end(o.body) }, abort: () => r.destroy() }) }) });
    const app = await serve((q, r) => q.url === '/js/data/cloud-config.js' ? r.writeHead(200, { 'Content-Type': 'text/javascript' }).end(`const CLOUD={url:'${url}',key:'anon'};`) : server.emit('request', q, r));
    db.attach = async () => {}; return app;
  };
  db.attach = async p => {
    await p.context().route('**/js/data/cloud-config.js', r => r.fulfill({ contentType: 'text/javascript', body: "const CLOUD={url:'https://sb.test',key:'anon'};" }));
    await p.context().route('https://sb.test/**', handler);
  };
  return db;
}
// รอจนเงื่อนไขฝั่ง node เป็นจริง (เช่นคำขอมาถึงเซิร์ฟเวอร์จำลอง) คืนผลครั้งสุดท้าย
async function until(f, ms = 5000) { const end = Date.now() + ms; while (!f() && Date.now() < end) await new Promise(r => setTimeout(r, 25)); return f() }
async function cloudPage(browser, base, db, opts) {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1100 }, serviceWorkers: 'block' });
  const p = await ctx.newPage(); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  await db.attach(p);
  if (!opts || opts.seed !== false) await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify(s)); }, SEED);
  await p.goto(base);
  return p;
}
async function login(p, code = '123456', move = true) {
  await p.fill('#cem', 'a@b.co'); await p.locator('button:text-is("ส่งรหัส")').click();
  await p.waitForSelector('#ccd'); await p.fill('#ccd', code); await p.locator('button:text-is("ยืนยัน")').click();
  if (move) await cloudMove(p);
}
// บัญชียังว่างและเครื่องมีความคืบหน้า แอปถามก่อนย้าย: รอจนถามหรือเข้าสู่ระบบจบ แล้วตอบแบบผู้ใช้ (move = false = ให้ข้อนั้นตอบเอง)
const MOVE = '[data-testid="cloud-move"]';
async function cloudMove(p, yes = true) {
  const h = await p.waitForFunction(sel => document.querySelector(sel) ? 'ask' : typeof CU !== 'undefined' && typeof PS !== 'undefined' && !CU.busy && !cloudBusy && 'done', MOVE);
  if (await h.jsonValue() === 'ask') await p.locator(`${MOVE} button[data-p="${yes ? 'yes' : 'no'}"]`).click();
}

const FAKE_PACK = {
  format: 1, level: 'n4', version: 3, name: 'N4',
  kanji: '# ทดสอบ\n試,シ,ため(す),ทดสอบ,หมวดทดสอบ\n験,ケン,-,ตรวจ,หมวดทดสอบ',
  examples: '試:試す|ためす|ลอง|k', vocabW: '試す|ためす|ลอง|หมวดทดสอบ\n試合|しあい|แข่ง|หมวดทดสอบ', vocabV: 'テスト|ทดสอบ|หมวดทดสอบ',
  grammar: '@1::บททดสอบ::〜テスト\nT::ก\nT::ข\nT::ค\nE::あ::ก\nQ::あ___::い;う::เพราะ', dialogue: '@1|ทดสอบ (สุภาพ)\nA|こんにちは。\nB|こんにちは。',
  topics: { 1: 'หมวดทดสอบ' }, strokes: {}
};
// แพ็ก N3 ปลอม: คันจิตัวแรกเป็น 込 ซึ่งไม่มีอ่านแบบออน ('-') เหมือนของจริง
const FAKE_PACK_N3 = { ...FAKE_PACK, level: 'n3', version: 5, name: 'N3',
  kanji: '込,-,こ(む)・こ(める),แน่น,หมวดทดสอบ\n験,ケン,-,ตรวจ,หมวดทดสอบ', examples: '込:込む|こむ|แออัด|k' };
// กดไปเที่ยวในกล่องข้อมูลของแผนที่: แมวเดินทางไปก่อน (แถบบอกระยะทาง) แตะเพื่อข้าม แล้วหน้าต่างปิดเอง
async function travel(p, name) { await p.locator('.tmi .go').click(); await p.waitForSelector('.tmd.trip .tmv'); const t = await p.locator('.tmv').innerText();
  if (name) assert(t.includes('กำลังเดินไป' + name) && /ระยะทางราว [\d,]+ ม\. · เดินราว \d+ นาที/.test(t), t);
  await p.locator('.tmd h2').click(); await p.waitForSelector('.cov', { state: 'detached', timeout: 5000 }) }
async function home(p) { await p.evaluate(() => { tab = 'home'; render() }); return p.locator('#app').innerText() }
// เปิดสมุดเควสบนหน้าแรก (ภารกิจ วงเป้าหมาย สตรีค อยู่ในสมุด · เจ้าของเลือกแบบ ก 2026-12-14) · เปิดอยู่แล้วไม่ต้องกดซ้ำ
async function quest(p) { if (await p.getByTestId('quest-dlg').count()) return p.getByTestId('quest-dlg'); await p.evaluate(() => { if (tab !== 'home') goTab('home'); }); await p.getByTestId('quest-open').click(); await p.locator('[data-testid=quest-dlg]:not([data-anim])').waitFor(); return p.getByTestId('quest-dlg'); }
// การ์ดระดับอยู่ในหน้ารวมของแท็บเรียน (v73) · iPad แนวตั้งอยู่ในแผ่นตาราง แตะกางก่อนเหมือนผู้ใช้ (v299)
async function levels(p) { const g = p.getByTestId('plan-sheet'); if (await g.count() && await g.getAttribute('aria-expanded') === 'false') await g.click() }
async function learnHub(p) { await p.evaluate(() => goTab('learn')); await levels(p); return p.locator('#app').innerText() }

// ฉากทดสอบ: ผืนผ้าใบกับกล่องคำพูดแยกจากหน้าแรก (window.RIGT) · at(sp, ที่) = ใส่สัตว์ชนิดนั้น · sim(นาที) = เดินตัวควบคุมทีละ 50 ms เก็บสถานะ ท่า และเสียงที่ขึ้น
const RIG = () => {
  const E = PixelCat._t, box = document.createElement('div'), cv = document.createElement('canvas'), bub = document.createElement('div');
  box.style.cssText = 'position:fixed;left:0;top:0;width:480px;height:270px;z-index:99'; cv.style.cssText = 'width:480px;height:270px'; box.append(cv, bub); document.body.append(box);
  window.RIGT = {
    at(sp, place = 'room', o = {}) {
      E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setTod('day'); E.setPart('day'); E.setRand(o.seed ?? 5);
      // ท่าเริ่มเดียวกันทั้งก่อนและหลัง mount (mount วาดหนึ่งครั้ง ใช้ตัวสุ่มตามท่าปัจจุบัน) · ล้างทางเดินและงานค้างของแมวหน้าแรก ซึ่งเริ่มเดินเองหลังเปิดหน้า 2.5 วินาที
      const start = { mode: 'sit', t: 0, dur: 100, x: 52, fy: 85, dir: 1, target: 52, run: false, nd: 0, hv: null, then: null, tol: 0, cool: 0, pend: null, str: 0, stay: 0, on: null, ey: 0, tr: null, tk: undefined, tv: null, leg: null, legs: [], by8: false, pv: null, q8: null, hop: null, nx: null, after: null, beg: 0, gA: 0, hideA: 0, sbx: 0 };
      Object.assign(E.cat, start, { ev: null }); PixelCat.mount(cv, { sp, place, bubble: bub, label: 'ทดสอบ', stage: 2, ...o }); Object.assign(E.cat, start);
    },
    sim(min) {
      const modes = new Set(), poses = new Set(), said = new Set(), t0 = E.cat; let out = 0;
      for (let i = 0; i < min * 1200; i++) { E.step(50); const [k, f] = E.catPose(); const id = k + ':' + f; if (!poses.has(id)) { E.frame(k, f, 'light'); poses.add(id); } modes.add(t0.mode); if (bub.textContent) said.add(bub.textContent); bub.classList.remove('on'); if (t0.x < E.XMIN || t0.x > E.XMAX) out++; }
      return { modes: [...modes], poses: [...new Set([...poses].map(p => p.split(':')[0]))], said: [...said], out };
    },
    text: () => bub.textContent,
    hush() { bub.textContent = ''; bub.classList.remove('on'); }, // ฟองว่าง พูดคำใหม่ได้ทันที
    // กลางของชิ้นในภาพจริง (ท่าหันซ้ายกลับด้านแล้ว) จากกรอบเนื้อใน · head(ท่า, เฟรม) = กลางหัว
    mid(q) { let a = 99, z = -1, t = 99, b = -1; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < -2) { a = Math.min(a, x); z = Math.max(z, x); t = Math.min(t, y); b = Math.max(b, y); } return [(a + z + 1) / 2, (t + b + 1) / 2]; },
    head(k, f) { const m = this.heads ||= {}; return m[k + ' ' + f] ||= this.mid(E.POSES[k](f).parts.find(q => q.name === 'head' || q.name === 'headSide')); },
    // สีของเล่นในภาพฉาก (pic = 0xRRGGBB ต่อพิกเซลของฉาก 160×90) ตรงกับชุดสีกลางวัน/กลางคืนของชิ้นนั้นกี่พิกเซล (กลางคืนบวกแสงโคมของห้อง) · นับเฉพาะพิกเซลทึบที่ x < x1 (ตัวสัตว์ไม่บัง) → [ตรง, ทั้งหมด]
    tone(K, night, pic, x1 = 160) { const v = document.createElement('canvas'); v.width = 160; v.height = 90; const c = v.getContext('2d'), sk = night ? 'dark' : 'light'; K.back(c, sk, {}); K.front(c, sk, {}); const D = c.getImageData(0, 0, 160, 90).data; let all = 0, same = 0;
      for (let i = 0; i < 14400; i++) { const x = i % 160, y = i / 160 | 0; if (D[i * 4 + 3] !== 255 || x >= x1) continue; all++; const lamp = night ? [[24, 20, .07], [14, 12, .06]].reduce((s, [a, b, w]) => s + (((x + .5 - 72) / a) ** 2 + ((y + .5 - 64) / b) ** 2 <= 1 ? w : 0), 0) : 0; if ([255, 170, 90].every((w, j) => Math.abs(Math.min(255, D[i * 4 + j] + lamp * w) - (pic[i] >> 16 - 8 * j & 255)) <= 3)) same++; }
      return [same, all]; },
    done() { E.setRand(null); PixelCat.unmount(); box.remove(); } };
};
const rig = async p => p.evaluate(RIG);

// ทุกข้อที่จำลองพฤติกรรมสัตว์เริ่มตอนน้องกำลังเดินเฉียงอยู่กลางทาง (เจ้าของอนุมัติ 2027-01-01 B4): บนหน้าจริงน้องลุกไปเดินเองหลังเปิดหน้าราว 2.5 วินาที เครื่องช้าเจอ เครื่องเร็วไม่เจอ ข้อที่ล้างสถานะไม่ครบจึงล้มตามจังหวะเครื่อง
// จุดเริ่มคือ setJit(false) ที่ขั้น determinism บังคับให้ทุกข้อจำลองเรียกก่อนจัดท่า · ใส่ให้ทุกหน้าที่เปิดในชุด e2e (tests/e2e.js) · test "ข้อจำลองพฤติกรรม"
const MIDWALK = () => addEventListener('DOMContentLoaded', () => {
  if (typeof PixelCat === 'undefined' || !PixelCat._t) return; const T = PixelCat._t, c = T.cat, jit = T.setJit; let done = false; // ครั้งแรกของแต่ละคำสั่ง evaluate เท่านั้น
  T.setJit = v => { const r = jit(v); if (v !== false || done) return r; done = true; setTimeout(() => { done = false }); if (!document.querySelector('#petcv') || c.mode === 'walk' && c.leg) return r;
    Object.assign(c, { mode: 'sit', t: 0, dur: 1e9, then: null, pend: null, pose: null, leg: null, legs: [], on: null, ey: 0, tr: null, tk: null, tv: null }); const x = Math.round(c.x), y = Math.round(c.fy), to = [16, 12, 8, 6].flatMap(n => [[n, n], [-n, n], [-n, -n], [n, -n]]).find(([u, v]) => T.walk.free(x + u, y + v) && T.walk.path8(x, y, x + u, y + v)?.length === 1) || [20, 0]; T.walk.to(x + to[0], y + to[1]);
    for (let i = 0; i < 300 && !(c.mode === 'walk' && c.u >= 3); i++) { T.step(20); T.catPose() } return r };
});
const midWalk = browser => { const open = browser.newContext.bind(browser); browser.newContext = async o => { const x = await open(o); await x.addInitScript(MIDWALK); return x } };

// จัดท่าแมวบนหน้าแรกทันที ไม่ว่าก่อนหน้าทำท่าไหนหรือหลับอยู่ (หลังสี่ทุ่มแอปเริ่มจากแมวหลับ) · o = ค่าที่ต่างจากท่านั่ง เช่น { x: 60, mode: 'curl' } · tr tk = เฟรมระหว่างทางของท่าก่อนหน้า
const poseCat = (p, o = {}) => p.evaluate(o => Object.assign(PixelCat._t.cat, { mode: 'sit', x: 52, fy: 85, leg: null, legs: [], ey: 0, t: 0, dur: 1e9, then: null, pend: null, pose: null, tol: 0, cool: 0, lv: 0, on: null, tr: null, tk: null, tv: null }, o), o);

const setRec = r => { rec = r; };
module.exports = { assert, fs, path, ROOT, MIME, SEED, tplRe, test, fresh, newPage, kmeta, rich, snap, mockCloud, until, cloudPage, login, cloudMove, FAKE_PACK, FAKE_PACK_N3, travel, home, quest, learnHub, levels, rig, poseCat, midWalk, server, tests, setRec };
