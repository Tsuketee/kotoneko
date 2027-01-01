// เดินเส้นทางผู้ซื้อในแอปจริงก่อนเปิดขาย (skill verify-app ขั้น 3): หน้าขาย → ตั้งค่าครั้งแรก → เข้าสู่ระบบ → ซื้อ N4 → เรียน → ขอคืนเงิน แล้วเปิดทุกหน้าของแอป
// ใช้: node tools/buyer-walk.js <โฟลเดอร์ผลลัพธ์> [--view=phone,port,land] [--theme=light,dark] [--part=buy,app] [--root=<โฟลเดอร์แอปอีกรุ่น>]
//   Stripe และคลาวด์เป็นของจำลอง (tests/e2e/harness.js) ไม่มีเงินจริง · ราคาในภาพเป็นค่าจำลอง ฿249 ทุกระดับ
//   ได้ภาพ <จอ>-<ธีม>-<หน้า>.png และ report.md: ตัวหนังสือที่ contrast ต่ำกว่าเกณฑ์ (4.5 · ตัวใหญ่ 3) · ข้อความหลุดจอ · ปุ่มเล็กกว่า 28 px
//   exit 1 = เดินไม่จบขั้นใดขั้นหนึ่ง (ขั้นซื้อที่เหลือถูกข้าม) มี JavaScript error หรือหน้าล้นขวา · รายการใน report.md ให้คนเปิดภาพตัดสิน
const fs = require('fs'), http = require('http'), path = require('path'), { chromium } = require('playwright');
const { mockCloud, SEED, FAKE_PACK, levels } = require('../tests/e2e/harness.js');
const VIEW = { phone: [390, 664], port: [834, 1194], land: [1194, 834] }, PARTS = ['buy', 'app'], AT = '2026-12-23T14:00:00';
const args = process.argv.slice(2), OUT = args.find(a => !a.startsWith('--')), opt = (k, d) => { const a = args.find(a => a.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3).split(',') : d };
const views = opt('view', Object.keys(VIEW)), themes = opt('theme', ['light', 'dark']), parts = opt('part', PARTS), ROOT = path.resolve(opt('root', [path.join(__dirname, '..')])[0]);
const wrong = [...views.filter(v => !VIEW[v]), ...themes.filter(t => !['light', 'dark'].includes(t)), ...parts.filter(x => !PARTS.includes(x))];
if (!OUT || wrong.length) { console.error(`${wrong.length ? 'ไม่รู้จัก: ' + wrong.join(' ') + '\n' : ''}ใช้: node tools/buyer-walk.js <โฟลเดอร์ผลลัพธ์> [--view=phone,port,land] [--theme=light,dark] [--part=buy,app] [--root=<โฟลเดอร์แอป>]`); process.exit(2); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }) });

// ตัวหนังสือที่เห็นทั้งหมดในหน้า (ไม่นับที่ถูกบัง) พร้อมสีและตำแหน่ง · full = นับทั้งหน้ารวมส่วนที่ต้องเลื่อน
const texts = full => { const out = [], W = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); let n;
  while ((n = W.nextNode())) { const e = n.parentElement; if (!n.data.trim() || !e || e.closest('script,style,noscript,option,[aria-hidden=true],[disabled]')) continue;
    const cs = getComputedStyle(e), rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (cs.visibility === 'hidden' || r.width < 4 || r.height < 4) continue;
    if (!full) { if (r.bottom <= 0 || r.top >= innerHeight) continue;
      const seen = [[.1, .2], [.9, .2], [.5, .5], [.1, .8], [.9, .8]].every(([x, y]) => { const t = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); return !t || t === e || e.contains(t) || t.contains(e) }); if (!seen) continue; }
    let a = 1; for (let x = e; x; x = x.parentElement) a *= +getComputedStyle(x).opacity; g.clearRect(0, 0, 1, 1); g.fillStyle = cs.color; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data;
    const k = e.closest('[data-testid]'), name = e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : '') + (k ? ` [${k.dataset.testid}]` : '');
    out.push({ t: n.data.trim().slice(0, 40), name, big: parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700), fs: parseFloat(cs.fontSize), a: a * d[3] / 255, col: [d[0], d[1], d[2]], x: r.left, y: r.top + (full ? scrollY : 0), w: r.width, h: r.height, off: !full && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('.nsside,.tmw,.tmd') }) }
  const small = [...document.querySelectorAll('button,[role=button],input,summary')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0 && (r.height < 28 || r.width < 28) }).map(e => `${e.dataset.testid || e.className || e.tagName.toLowerCase()} "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20)}" ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`);
  return { out, small, over: document.documentElement.scrollWidth - innerWidth } };
// contrast กับพิกเซลจริงด้านหลัง: ค่าที่เปอร์เซ็นไทล์ 10 ของกรอบข้อความ
const measure = async ([png, L]) => { const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const lum = a => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(a[0]) + .7152 * f(a[1]) + .0722 * f(a[2]) };
  return L.map(e => { const X = Math.max(0, Math.round(e.x)), Y = Math.max(0, Math.round(e.y)), w = Math.min(c.width - X, Math.round(e.w)), h = Math.min(c.height - Y, Math.round(e.h)); if (w < 2 || h < 2) return null; const D = g.getImageData(X, Y, w, h).data, k = [];
    for (let i = 0; i < D.length; i += 4) { const bg = [D[i], D[i + 1], D[i + 2]], A = lum(bg), B = lum(e.col.map((v, j) => v * e.a + bg[j] * (1 - e.a))); k.push((Math.max(A, B) + .05) / (Math.min(A, B) + .05)) } k.sort((a, b) => a - b); return +k[Math.floor(k.length * .1)].toFixed(2) }) };

// วันเวลาเริ่มที่ AT แล้วเดินตามจริง · test "buyer-walk:" ใน tests/hooks.js
const startAt = at => { const D = Date, now = () => Math.round(at + performance.now()); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(now()) } static now() { return now() } } };
const clear = () => document.querySelectorAll('.cov').forEach(e => e.remove());
const spot = at => { document.querySelectorAll('.cov').forEach(e => e.remove()); M.place.at = at; goTab('home'); spotGo(Object.keys(SPOT_UI[at].lab)[0]) };
const PAGES = [['home', () => goTab('home')], ['quest', () => qbOpen()], ['map', () => placeAsk()], ['feed', () => pfeed()], ['stats', () => goTab('stats')], ['shop', () => goTab('shop')], ['shop-cart', () => { nsView = 'cart'; render() }], ['shop-track', () => { nsView = 'track'; render() }],
  ['me', () => goTab('me')], ['card', () => goProf()], ['backup', () => goMe('backup')], ['sound', () => goMe('sound')], ['credits', () => goMe('credits')], ['goal', () => { goMe('menu'); setGoal() }], ['level', () => { goTab('learn'); openLv() }],
  ['card-k', () => openDs('k')], ['quiz', () => { openDs('k'); mode = 'quiz'; go() }], ['quiz-wrong', () => document.querySelectorAll('[data-testid=quiz-choice]')[ch.findIndex(c => !c.ok)].click()], ['write', () => { openDs('k'); mode = 'write'; go() }], ['kana', () => openDs('a')], ['vocab', () => openDs('v')], ['album', () => openDs('d')], ['album-read', () => { openDs('d'); otbTopic(1) }], ['grammar', () => openDs('g')],
  ['konbini', spot, 'konbini'], ['shrine', spot, 'shrine'], ['onsen', spot, 'onsen'], ['station', spot, 'station'], ['market', spot, 'market']];

async function walk(b, base, vn, th) {
  const [width, height] = VIEW[vn], tag = `${vn}-${th}`, bad = [], rows = [], db = mockCloud(), t0 = Date.now(); let n = 0; db.now = () => Date.parse(AT) + Date.now() - t0; db.packs.n4 = FAKE_PACK; db.price = { amount: 24900, currency: 'thb' };
  const open = async seed => { const c = await b.newContext({ viewport: { width, height }, serviceWorkers: 'block', reducedMotion: 'reduce', locale: 'th-TH' }), p = await c.newPage(); p.on('pageerror', e => bad.push(`JavaScript error: ${e.message}`)); await db.attach(p);
    await c.route('https://checkout.stripe.com/**', r => r.fulfill({ contentType: 'text/html', body: 'stripe' })); await p.addInitScript(startAt, Date.parse(AT));
    await p.addInitScript(([s, th]) => { localStorage.setItem('kn_theme', th); localStorage.setItem('kn_bgm_ask', '1'); if (s && !localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify(s)) }, [seed, th]); return p };
  const shot = async (p, name, { full, toast } = {}) => { await p.waitForTimeout(200); if (!toast) await p.evaluate(() => document.querySelectorAll('.toast').forEach(e => e.remove()));
    const r = await p.evaluate(texts, !!full); await p.screenshot({ path: path.join(OUT, `${tag}-${name}.png`), fullPage: !!full }); n++;
    const css = await p.addStyleTag({ content: '*,*::before,*::after{-webkit-text-fill-color:transparent!important;text-shadow:none!important}' }), png = (await p.screenshot({ fullPage: !!full })).toString('base64'); await css.evaluate(e => e.remove());
    (await p.evaluate(measure, [png, r.out])).forEach((c, i) => { const e = r.out[i]; if (c != null && c < (e.big ? 3 : 4.5)) rows.push({ k: 'contrast', c, page: name, what: `${e.name} ${e.fs}px "${e.t}"` }); if (e.off) rows.push({ k: 'off', page: name, what: `${e.name} "${e.t}"` }) });
    r.small.forEach(s => rows.push({ k: 'small', page: name, what: s })); if (r.over > 1) bad.push(`หน้า ${name} ล้นขวา ${r.over} px`) };
  let stuck = false; const step = async (name, f, chain) => { if (chain && stuck) return; try { await f() } catch (e) { stuck = stuck || !!chain; bad.push(`ขั้น "${name}" เดินไม่จบ: ${e.message.split('\n')[0]}${chain ? ' (ข้ามขั้นซื้อที่เหลือ)' : ''}`) } }, buy = (name, f) => step(name, f, true), btn = (p, t) => p.locator(`button:text-is("${t}")`);

  if (parts.includes('buy')) { const p = await open(null); p.setDefaultTimeout(8000);
    for (const f of ['about', 'terms', 'privacy']) await step(f + '.html', async () => { await p.goto(base + f + '.html'); await shot(p, 'web-' + f, { full: true }) });
    await buy('ตั้งค่าครั้งแรก', async () => { await p.goto(base); await shot(p, 'start-1'); await p.locator('.ch button').first().click(); await p.fill('#nm', 'โมจิ'); await shot(p, 'start-2'); await btn(p, 'ต่อไป').click(); await shot(p, 'start-3'); await btn(p, 'ข้ามไปก่อน').click(); await shot(p, 'start-4'); await p.locator('.ch button').nth(2).click(); await shot(p, 'start-5'); await p.locator('.ch button').first().click(); await shot(p, 'start-6'); await p.locator('.ch button').nth(1).click(); await p.getByTestId('pet-canvas').waitFor(); await shot(p, 'start-home') });
    await buy('การ์ด N4 → หน้าเข้าสู่ระบบ', async () => { await p.getByTestId('nav-learn').click(); await shot(p, 'buy-1-learn'); await levels(p); await p.getByTestId('path-n4').click(); await p.locator('#cem').waitFor(); await shot(p, 'buy-2-login', { toast: true }) });
    await buy('เข้าสู่ระบบ', async () => { await p.fill('#cem', 'a@b.co'); await btn(p, 'ส่งรหัส').click(); await p.locator('#ccd').waitFor(); await shot(p, 'buy-3-code'); await p.fill('#ccd', '123456'); await btn(p, 'ยืนยัน').click(); await p.getByTestId('cloud-move').waitFor(); await shot(p, 'buy-3-move'); await btn(p, 'ย้ายมาบัญชีนี้').click(); await p.waitForFunction(() => PS.t && !cloudBusy); await shot(p, 'buy-4-account') });
    await buy('หน้าต่างซื้อ → หน้าชำระเงิน', async () => { await p.getByTestId('nav-learn').click(); await levels(p); await shot(p, 'buy-5-price'); await p.getByTestId('path-n4').click(); await btn(p, 'ไปหน้าชำระเงิน').waitFor(); await shot(p, 'buy-6-ask'); await Promise.all([p.waitForURL('https://checkout.stripe.com/**'), btn(p, 'ไปหน้าชำระเงิน').click()]) });
    await buy('ยกเลิกที่หน้าชำระเงิน', async () => { await p.goto(base + '?buy=cancel'); await p.locator('.toast').first().waitFor(); await shot(p, 'buy-7-cancel', { toast: true }) });
    await buy('จ่ายแล้ว รอจนปลดล็อก', async () => { await p.goto(base + '?paid=n4'); await p.locator('.toast').first().waitFor(); await shot(p, 'buy-8-wait', { toast: true }); db.ent = ['n4']; db.src = { n4: { source: 'stripe', created_at: new Date(Date.parse(AT) - 6e4).toISOString() } }; await p.getByTestId('buy-done').waitFor({ timeout: 15000 }); await shot(p, 'buy-9-paid') });
    await buy('เรียน N4', async () => { await Promise.all([p.waitForNavigation(), p.getByTestId('buy-start').click()]); await p.waitForFunction(() => LV === 'n4'); await p.evaluate(() => goTab('learn')); await shot(p, 'n4-learn') });
    await buy('ขอคืนเงิน', async () => { await p.evaluate(() => goMe('acct')); await p.locator('button:has-text("ขอคืนเงิน N4")').click(); await shot(p, 'refund-1-ask'); await p.locator('input[value=price]').check(); await btn(p, 'ส่งคำขอคืนเงิน').click(); await p.locator('text=รอดำเนินการ').first().waitFor(); await shot(p, 'refund-2-sent') });
    await p.context().close(); }

  if (parts.includes('app')) { const days = {}; for (let i = 0; i < 20; i++) { const d = new Date(AT); d.setDate(d.getDate() - i); days[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`] = i % 5 ? 22 : 9 }
    const p = await open({ ...SEED, days, tips: { room: 1 }, kbl: [['walk', 500, Date.parse(AT) - 864e5, 'สะสม']], place: { at: 'room', got: ['garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine', 'onsen', 'market'] }, pet: { ...SEED.pet, energy: 60, bond: 42, tip: { carry: 1 } } }); await p.goto(base); await p.getByTestId('pet-canvas').waitFor();
    for (const [name, f, a] of PAGES) await step('หน้า ' + name, async () => { if (name !== 'quiz-wrong') await p.evaluate(clear); await p.evaluate(f, a); await shot(p, 'app-' + name) });
    await p.context().close(); }
  return { tag, n, bad: [...new Set(bad)], rows };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); await new Promise(r => server.listen(0, r)); const b = await chromium.launch(), base = `http://localhost:${server.address().port}/`, jobs = views.flatMap(v => themes.map(t => [v, t])), done = [];
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const r = await walk(b, base, ...jobs.shift()); done.push(r); console.log(`${r.bad.length ? '✗' : '✓'} ${r.tag}: ${r.n} ภาพ · ${r.bad.length ? r.bad.join(' | ') : 'เดินครบทุกขั้น'}`) } }));
  await b.close(); server.close(); const T = { contrast: 'ตัวหนังสือจาง (ต่ำกว่า 4.5 · ตัวใหญ่ 3)', off: 'ข้อความหลุดจอ', small: 'ปุ่มเล็กกว่า 28 px' }, md = [`# เดินเส้นทางผู้ซื้อ · ${new Date().toISOString()}`, ''];
  md.push('## เดินไม่จบหรือมี error', ...(done.some(r => r.bad.length) ? done.flatMap(r => r.bad.map(x => `- ${r.tag}: ${x}`)) : ['- ไม่มี']), '');
  for (const k in T) { const g = {}; done.forEach(r => r.rows.filter(x => x.k === k).forEach(x => { const o = g[x.what] = g[x.what] || { c: 99, at: [] }; o.c = Math.min(o.c, x.c ?? 99); o.at.push(`${r.tag}-${x.page}`) })); const L = Object.entries(g).sort((a, b) => a[1].c - b[1].c);
    md.push(`## ${T[k]} · ${L.length} รายการ`, ...L.map(([w, o]) => `- ${o.c < 99 ? o.c + ' · ' : ''}${w} · ${o.at.slice(0, 3).join(', ')}${o.at.length > 3 ? ` +${o.at.length - 3}` : ''}`), ''); console.log(`${T[k]}: ${L.length} รายการ`) }
  fs.writeFileSync(path.join(OUT, 'report.md'), md.join('\n')); console.log('รายงาน: ' + path.join(OUT, 'report.md')); process.exit(done.some(r => r.bad.length) ? 1 : 0);
})();
