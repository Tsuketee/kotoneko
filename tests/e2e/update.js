// ปุ่ม "มีรุ่นใหม่ แตะเพื่ออัปเดต" ในโปรไฟล์ › ซิงก์ข้อมูล (js/update.js) · service worker จริงกับเซิร์ฟเวอร์ที่สลับรุ่นได้: sw.js เปลี่ยนเลข VERSION และ js/main.js ติดเลขรุ่นไว้ที่ <html data-rel>
const http = require('http'), { test, assert, fs, path, ROOT, MIME, SEED, snap } = require('./harness');

async function site(b, { viewport, seed = SEED, rel = 901 } = {}) {
  const s = { rel, hits: 0 };
  const srv = http.createServer((q, r) => {
    let f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; if (f === 'sw.js') s.hits++;
    fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { r.writeHead(404); return r.end() }
      if (f === 'sw.js') d = String(d).replace(/const VERSION = 'v\d+'/, `const VERSION = 'v${s.rel}'`);
      if (f === 'js/main.js') d = String(d) + `\ndocument.documentElement.dataset.rel = '${s.rel}';\n`;
      r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }); r.end(d) });
  });
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, ctx = await b.newContext({ viewport: viewport || { width: 834, height: 1194 }, reducedMotion: 'reduce' });
  await ctx.route('https://*.supabase.co/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"external":{"email":true}}' })); // หน้าซิงก์ถามคลาวด์ ห้ามถึงของจริง
  s.open = async () => { const p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
    await p.addInitScript(m => { if (!localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify(m)); localStorage.setItem('kn_bgm_ask', '1') }, seed); await p.goto(url); s.bar = p.getByTestId('update-go'); return p };
  // ติดตั้งรุ่นแรกเสร็จและ service worker คุมหน้าแล้ว = เครื่องที่ใช้แอปอยู่
  s.used = async () => { const p = await s.open(); await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 }); return p };
  s.relOf = p => p.evaluate(() => document.documentElement.dataset.rel);
  s.back = p => p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')) }); // สลับแอปแล้วกลับมา
  s.cached = (p, v) => p.waitForFunction(v => caches.keys().then(k => k.length === 1 && k[0] === 'kotoneko-v' + v), v, { timeout: 15000 });
  s.end = async () => { await ctx.close(); await new Promise(r => { srv.closeAllConnections(); srv.close(r) }) };
  s.sync = async p => { await p.getByTestId('nav-me').click(); await p.getByRole('button', { name: 'ซิงก์ข้อมูล' }).click() }; // ทางที่ผู้ใช้เดิน: โปรไฟล์ › ซิงก์ข้อมูล
  s.ready = p => p.waitForFunction(() => updOn, null, { timeout: 15000 });
  s.ctx = ctx; return s;
}

test('แถบรุ่นใหม่: เปิดแอปค้างไว้แล้วสลับกลับมา หน้าซิงก์ข้อมูลมีปุ่ม "มีรุ่นใหม่ แตะเพื่ออัปเดต" · แตะครั้งเดียวได้รุ่นใหม่ ข้อมูลเดิมอยู่ครบ ปุ่มหาย · ติดตั้งครั้งแรกและไม่มีรุ่นใหม่ไม่ขึ้น', async b => {
  const s = await site(b), p = await s.used(); await s.sync(p); await p.waitForTimeout(600); assert.strictEqual(await s.bar.count(), 0, 'ติดตั้งครั้งแรกไม่ใช่รุ่นใหม่');
  await s.back(p); await p.waitForTimeout(800); assert.strictEqual(await s.bar.count(), 0, 'เว็บยังรุ่นเดิม');
  await p.evaluate(() => { M.pet.energy = 77; saveM() }); await p.getByTestId('nav-home').click(); s.rel = 902; await s.back(p); await s.ready(p); await s.sync(p);
  assert.match(await s.bar.innerText(), /มีรุ่นใหม่ แตะเพื่ออัปเดต/); assert.strictEqual(await s.relOf(p), '901', 'ยังไม่แตะ = ยังใช้รุ่นเดิมต่อได้'); await snap(p, 'sync-page');
  await Promise.all([p.waitForEvent('load'), s.bar.click()]); await p.waitForFunction(() => document.documentElement.dataset.rel === '902');
  assert.strictEqual(await p.getByTestId('pet-energy').innerText(), '77', 'ข้อมูลอยู่ครบ'); await s.sync(p); assert.strictEqual(await s.bar.count(), 0); assert.deepStrictEqual(p.errors, []); await s.end();
});

test('แถบรุ่นใหม่: เปิดแอปครั้งแรกหลังเว็บขึ้นรุ่นใหม่ก็อัปเดตได้ ไม่ต้องปิดแล้วเปิดรอบสอง · เมนูโปรไฟล์บอกว่ามีรุ่นใหม่และไปอัปเดตที่ไหน · ออฟไลน์ไม่มี error และแตะแล้วยังเปิดได้', async b => {
  const s = await site(b); let p = await s.used(); await p.close(); s.rel = 902; p = await s.open(); assert.strictEqual(await s.relOf(p), '901', 'เปิดจากสำเนาในเครื่องก่อน'); await p.getByTestId('nav-me').click(); await s.ready(p);
  await s.cached(p, 902); await p.waitForFunction(() => /902/.test(document.getElementById('mnv').textContent)); assert.match(await p.locator('#mnv').innerText(), /มีรุ่นใหม่ v902.*ซิงก์ข้อมูล/); await snap(p, 'menu');
  await s.ctx.setOffline(true); await s.back(p); await p.waitForTimeout(300); await s.sync(p); await Promise.all([p.waitForEvent('load'), s.bar.click()]); await p.waitForFunction(() => document.documentElement.dataset.rel === '902');
  await p.getByTestId('nav-me').click(); await p.waitForFunction(() => /902/.test(document.getElementById('mnv').textContent)); assert.match(await p.locator('#mnv').innerText(), /^เวอร์ชัน v902$/); assert.deepStrictEqual(p.errors, []); await s.end();
});

test('แถบรุ่นใหม่: อยู่ที่หน้าซิงก์ข้อมูลที่เดียว หน้าอื่นและแถบเมนูล่างเหมือนเดิมทุกจุด (เจ้าของ 2026-12-26 "ขอย้ายแถบแจ้งรุ่นใหม่ไปยังหมวดซิงก์ข้อมูล") · มีของในตะกร้า เตือนก่อนว่าจะหาย', async b => {
  const s = await site(b, { seed: { ...SEED, pet: { ...SEED.pet, energy: 500 } } }), p = await s.used(), TABS = ['home', 'learn', 'stats', 'shop', 'me'];
  const nav = () => p.evaluate(() => [...document.querySelectorAll('#nav, #nav button')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.testid || 'nav', r.left, r.top, r.width, r.height].join() })), all = async () => { const o = []; for (const t of TABS) { await p.getByTestId('nav-' + t).click(); o.push(await nav()); assert.strictEqual(await s.bar.count(), 0, 'หน้า ' + t + ' ต้องไม่มีปุ่ม') } return o };
  const a = await all(); s.rel = 902; await s.back(p); await s.ready(p); assert.deepStrictEqual(await all(), a, 'แถบเมนูล่างต้องอยู่ที่เดิม ขนาดเดิม');
  await s.sync(p); assert.strictEqual(await s.bar.count(), 1); assert.doesNotMatch(await p.locator('#app').innerText(), /ตะกร้า/);
  await p.evaluate(() => nsAdd('onigiri')); await s.sync(p); assert.match(await p.locator('#app').innerText(), /ของในตะกร้าที่ยังไม่ได้สั่งจะหาย/); assert.deepStrictEqual(p.errors, []); await s.end();
});

test('แถบรุ่นใหม่: ขึ้นตอนเปิดหน้าซิงก์ข้อมูลค้างและพิมพ์อีเมลอยู่ ข้อความที่พิมพ์ไม่หาย · ปุ่มมีใบเดียว', async b => {
  const s = await site(b), p = await s.used(); await s.sync(p); await p.waitForFunction(() => readJSON('kn_auth', null)); const box = p.locator('#cloud input').first(); await box.fill('test@example.com'); s.rel = 902; await s.back(p); await s.bar.waitFor({ timeout: 15000 }); assert.strictEqual(await box.inputValue(), 'test@example.com'); assert.strictEqual(await s.bar.count(), 1);
  assert.deepStrictEqual(p.errors, []); await s.end();
});

test('แถบรุ่นใหม่: ปุ่มอยู่เหนือกล่องบัญชี เห็นทั้งใบ สูง 44 ขึ้นไป ทุกขนาดจอ · โหมดมืดอ่านชัด', async b => {
  const s = await site(b); let p = await s.used(); await p.close(); s.rel = 902; p = await s.open(); await s.ready(p); await s.sync(p); await p.waitForFunction(() => readJSON('kn_auth', null)); await s.bar.waitFor();
  for (const [width, height] of [[834, 1194], [1194, 834], [390, 844], [375, 553], [844, 390]]) { await p.setViewportSize({ width, height }); await p.evaluate(() => scrollTo(0, 0)); const r = await s.bar.boundingBox(), c = await p.locator('#cloud').boundingBox(), n = await p.locator('#nav').boundingBox(), k = `${width}×${height}`; assert(r.height >= 44 && r.x >= 0 && r.x + r.width <= width && r.y >= 0 && r.y + r.height <= n.y, k + ' ' + JSON.stringify(r)); assert(r.y + r.height <= c.y, k + ' ต้องอยู่เหนือกล่องบัญชี'); if (width === 390) await snap(p, 'phone') }
  await p.setViewportSize({ width: 834, height: 1194 }); await p.evaluate(() => { thSet('dark') }); await snap(p, 'dark');
  const c = await s.bar.evaluate(e => { const L = q => { const [r, g, b] = q.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v = /^color/.test(q) ? v : v / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }, k = getComputedStyle(e), [x, y] = [L(k.color), L(k.backgroundColor)].sort((a, c) => c - a); return (x + .05) / (y + .05) }); assert(c >= 4.5, 'ความต่างสีโหมดมืด ' + c.toFixed(2));
  assert.deepStrictEqual(p.errors, []); await s.end();
});
