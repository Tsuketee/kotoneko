// แถบ "มีรุ่นใหม่ แตะเพื่ออัปเดต" (js/update.js) · service worker จริงกับเซิร์ฟเวอร์ที่สลับรุ่นได้: sw.js เปลี่ยนเลข VERSION และ js/main.js ติดเลขรุ่นไว้ที่ <html data-rel>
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
  await ctx.addInitScript(m => { if (!localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify(m)); localStorage.setItem('kn_bgm_ask', '1') }, seed);
  s.open = async () => { const p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); await p.goto(url); s.bar = p.getByTestId('update-go'); return p };
  // ติดตั้งรุ่นแรกเสร็จและ service worker คุมหน้าแล้ว = เครื่องที่ใช้แอปอยู่
  s.used = async () => { const p = await s.open(); await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 }); return p };
  s.relOf = p => p.evaluate(() => document.documentElement.dataset.rel);
  s.back = p => p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')) }); // สลับแอปแล้วกลับมา
  s.cached = (p, v) => p.waitForFunction(v => caches.keys().then(k => k.length === 1 && k[0] === 'kotoneko-v' + v), v, { timeout: 15000 });
  s.end = async () => { await ctx.close(); await new Promise(r => { srv.closeAllConnections(); srv.close(r) }) };
  s.ctx = ctx; return s;
}

test('แถบรุ่นใหม่: เปิดแอปค้างไว้แล้วสลับกลับมา ขึ้น "มีรุ่นใหม่ แตะเพื่ออัปเดต" · แตะครั้งเดียวได้รุ่นใหม่ ข้อมูลเดิมอยู่ครบ แถบหาย · ติดตั้งครั้งแรกและไม่มีรุ่นใหม่ไม่ขึ้น', async b => {
  const s = await site(b), p = await s.used(); await p.waitForTimeout(600); assert.strictEqual(await s.bar.count(), 0, 'ติดตั้งครั้งแรกไม่ใช่รุ่นใหม่');
  await s.back(p); await p.waitForTimeout(800); assert.strictEqual(await s.bar.count(), 0, 'เว็บยังรุ่นเดิม');
  await p.evaluate(() => { M.pet.energy = 77; saveM() }); s.rel = 902; await s.back(p); await s.bar.waitFor({ timeout: 15000 });
  assert.match(await s.bar.innerText(), /มีรุ่นใหม่ แตะเพื่ออัปเดต/); assert.strictEqual(await s.relOf(p), '901', 'ยังไม่แตะ = ยังใช้รุ่นเดิมต่อได้'); await snap(p, 'bar-home');
  await Promise.all([p.waitForEvent('load'), s.bar.click()]); await p.waitForFunction(() => document.documentElement.dataset.rel === '902'); assert.strictEqual(await s.bar.count(), 0);
  assert.strictEqual(await p.getByTestId('pet-energy').innerText(), '77', 'ข้อมูลอยู่ครบ'); assert.deepStrictEqual(p.errors, []); await s.end();
});

test('แถบรุ่นใหม่: เปิดแอปครั้งแรกหลังเว็บขึ้นรุ่นใหม่ แถบขึ้นเอง ไม่ต้องปิดแล้วเปิดรอบสอง · เมนูโปรไฟล์ไม่บอกว่าเป็นรุ่นใหม่ทั้งที่ยังไม่อัปเดต · ออฟไลน์ไม่มี error และแตะแล้วยังเปิดได้', async b => {
  const s = await site(b); let p = await s.used(); await p.close(); s.rel = 902; p = await s.open(); assert.strictEqual(await s.relOf(p), '901', 'เปิดจากสำเนาในเครื่องก่อน'); await s.bar.waitFor({ timeout: 15000 });
  await p.getByTestId('nav-me').click(); await s.cached(p, 902); await p.waitForFunction(() => /902/.test(document.getElementById('mnv').textContent)); assert.match(await p.locator('#mnv').innerText(), /มีรุ่นใหม่/);
  await s.ctx.setOffline(true); await s.back(p); await p.waitForTimeout(300); await Promise.all([p.waitForEvent('load'), s.bar.click()]); await p.waitForFunction(() => document.documentElement.dataset.rel === '902');
  await p.getByTestId('nav-me').click(); await p.waitForFunction(() => /902/.test(document.getElementById('mnv').textContent)); assert.match(await p.locator('#mnv').innerText(), /^เวอร์ชัน v902$/); assert.deepStrictEqual(p.errors, []); await s.end();
});

test('แถบรุ่นใหม่: ไม่ขึ้นระหว่างทำควิซ คัดคันจิ การ์ดคำ แก้โปรไฟล์ และตอนมีของในตะกร้า (โหลดใหม่แล้วของหาย) · ออกจากหน้านั้นแล้วขึ้น · ครบทุกหน้าหลัก', async b => {
  const s = await site(b, { seed: { ...SEED, pet: { ...SEED.pet, energy: 500 } } }), p = await s.used(), has = async (n, on) => assert.strictEqual(await s.bar.count(), on ? 1 : 0, n + (on ? ' ต้องขึ้น' : ' ต้องไม่ขึ้น'));
  const go = f => p.evaluate(f); await go(() => { openDs('k'); mode = 'quiz'; go() }); s.rel = 902; await s.back(p); await s.cached(p, 902); await p.waitForTimeout(500); await has('ระหว่างควิซ', false);
  const q = await p.getByTestId('quiz-card').innerText(); await p.getByTestId('quiz-choice').first().click(); await has('ตอบควิซแล้ว', false); assert(q.length);
  await go(() => { mode = 'write'; go() }); await has('คัดคันจิ', false); await go(() => { mode = 'card'; go() }); await has('การ์ดคำ', false);
  for (const t of ['learn', 'home', 'stats', 'shop', 'me']) { await p.getByTestId('nav-' + t).click(); await has('หน้า ' + t, true) }
  await go(() => goMe('card')); await has('แก้โปรไฟล์', false); await p.getByTestId('nav-shop').click(); await has('ร้านค้า ตะกร้าว่าง', true);
  await go(() => nsAdd('onigiri')); await has('มีของในตะกร้า', false); await go(() => nsDec('onigiri')); await has('เอาออกจากตะกร้าแล้ว', true); assert.deepStrictEqual(p.errors, []); await s.end();
});

test('แถบรุ่นใหม่: ไม่บังปุ่มหรือเนื้อหาของหน้าไหน ทุกหน้าหดให้พอดีจอเหมือนเดิม (iPad ตั้ง นอน iPhone ตั้ง เตี้ย นอน) · แตะได้ง่ายสูง 44 ขึ้นไป · โหมดมืด', async b => {
  const s = await site(b), p = await s.used(), SZ = [[834, 1194], [1194, 834], [390, 844], [375, 667], [375, 553], [844, 390]], TABS = ['home', 'learn', 'stats', 'shop', 'me'];
  // ปุ่มล่างสุดของหน้า (เลื่อนลงสุดแล้ว) กับขอบบนของแถบล่าง · หน้าพอดีจอเลื่อนได้กี่ px
  // ของที่ลอยติดขอบล่างตอนยังไม่เลื่อน (ปุ่มเรียนบน iPhone) = stick
  const see = () => p.evaluate(() => { scrollTo(0, 0); const nav = document.getElementById('nav').getBoundingClientRect(), stick = [...document.querySelectorAll('#app *')].filter(e => getComputedStyle(e).position === 'sticky' && !e.closest('.lptrail')).map(e => [Math.round(e.getBoundingClientRect().bottom), e.dataset.testid || e.className]); scrollTo(0, 1e6); const bar = document.querySelector('[data-testid=update-go]'), r = bar && bar.getBoundingClientRect();
    const low = [...document.querySelectorAll('#app button,#app canvas,#app .pc')].filter(e => { if (e.closest('.lptrail,[hidden],.lpbody')) return false; const q = e.getBoundingClientRect(); return q.width && q.height && getComputedStyle(e).visibility !== 'hidden' }).map(e => [Math.round(e.getBoundingClientRect().bottom), e.dataset.testid || e.className || e.tagName]).sort((a, c) => c[0] - a[0])[0];
    return { stick, top: nav.top, bottom: nav.bottom, h: innerHeight, w: innerWidth, low, slide: document.scrollingElement.scrollHeight - innerHeight, bar: r && [r.left, r.top, r.right, r.bottom], tabs: [...document.querySelectorAll('[data-testid^=nav-]')].map(e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom] }) } });
  const all = async () => { const o = {}; for (const [width, height] of SZ) { await p.setViewportSize({ width, height }); for (const t of TABS) { await p.evaluate(() => openDs('k')); await p.getByTestId('nav-' + t).click(); await p.waitForTimeout(120); o[`${width}×${height} ${t}`] = await see(); if (await s.bar.count() && (width === 834 || width === 390)) await snap(p, `${width}-${t}`) } } return o };
  // ทุกหน้าเข้าจากการ์ดคำที่ไม่มีแถบ = แถบโผล่พร้อมหน้าใหม่ ต้องวัดที่ว่างหลังมีแถบแล้ว
  const a = await all(); s.rel = 902; await s.back(p); await s.bar.waitFor({ timeout: 15000 }); const z = await all();
  for (const k in z) { const v = z[k], u = a[k], [l, t, r, d] = v.bar || []; assert(v.bar, k + ' ไม่มีแถบ'); assert(d - t >= 44 && l >= 0 && r <= v.w && t >= v.top && d <= v.h, k + ' แถบต้องอยู่ในแถบล่างทั้งใบ ' + JSON.stringify(v.bar));
    for (const q of v.tabs) assert(q[1] >= d - .5 && q[3] <= v.h + .5 && q[3] - q[1] > 30, k + ' ปุ่มแท็บอยู่ใต้แถบครบ ' + JSON.stringify(q)); assert.strictEqual(new Set(v.tabs.map(q => Math.round(q[1]))).size, 1, k + ' ปุ่มแท็บอยู่แถวเดียว');
    for (const [y, n] of v.stick) assert(y <= v.top + 1, `${k} แถบบัง ${n} ที่ลอยติดขอบล่าง (${y} > ${Math.round(v.top)})`);
    if (u.low[0] <= u.top) assert(v.low[0] <= v.top + 1, `${k} แถบบัง ${v.low[1]} (${v.low[0]} > ${Math.round(v.top)})`); if (u.slide <= 0 && v.w > 800 && v.h > 800) assert(v.slide <= 0, `${k} iPad เดิมพอดีจอ ตอนนี้เลื่อนได้ ${v.slide} px`) }
  await p.setViewportSize({ width: 834, height: 1194 }); await p.evaluate(() => { writeStr('kn_theme', 'dark'); thApply() }); await p.getByTestId('nav-learn').click(); await snap(p, 'dark-learn');
  const c = await s.bar.evaluate(e => { const L = q => { const [r, g, b] = q.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v = /^color/.test(q) ? v : v / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }, k = getComputedStyle(e), [x, y] = [L(k.color), L(k.backgroundColor)].sort((a, c) => c - a); return (x + .05) / (y + .05) }); assert(c >= 4.5, 'ความต่างสีโหมดมืด ' + c.toFixed(2));
  assert.deepStrictEqual(p.errors, []); await s.end();
});

test('แถบรุ่นใหม่: ขึ้นตอนเลื่อนแผนที่ไปดูวันอื่นอยู่ แผนที่ไม่เด้งกลับวันนี้', async b => {
  const s = await site(b), p = await s.used(); await p.getByTestId('nav-learn').click(); const t = p.getByTestId('learn-trail'); await t.evaluate(e => { e.scrollTop = e.scrollHeight / 2 }); await p.waitForTimeout(200);
  const mid = () => t.evaluate(e => { const q = e.getBoundingClientRect(), c = [...e.querySelectorAll('[data-testid^=plan-day-]')].map(x => [Math.abs(x.getBoundingClientRect().top - q.top - 300), x.dataset.testid]).sort((a, c) => a[0] - c[0])[0]; return c[1] }), d0 = await mid();
  s.rel = 902; await s.back(p); await s.bar.waitFor({ timeout: 15000 }); await p.waitForTimeout(300); const [, n0] = d0.match(/(\d+)$/), [, n1] = (await mid()).match(/(\d+)$/); assert(Math.abs(n0 - n1) <= 1, `เดิมดูวันที่ ${n0} ตอนนี้ ${n1}`);
  assert(await p.evaluate(() => { const g = document.querySelector('[data-testid=plan-sheet-go]').getBoundingClientRect(); return g.bottom <= document.getElementById('nav').getBoundingClientRect().top + 1 }), 'แผ่นตารางอยู่เหนือแถบ'); assert.deepStrictEqual(p.errors, []); await s.end();
});
