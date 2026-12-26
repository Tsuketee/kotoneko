// ภาพหน้าจอของหน้าแนะนำแอป (about.html) ถ่ายจากแอปจริงด้วยข้อมูลตัวอย่างและนาฬิกาที่ตรึงไว้
// และภาพแชร์ลิงก์ img/og.jpg 1200×630 จากต้นฉบับ tools/og.html
// ใช้: node tools/about-shots.js [ชื่อ…]   เขียน img/<ชื่อ>.jpg ใหม่ (ไม่ใส่ชื่อ = ทุกภาพ · หลังเปลี่ยนหน้าตาแอปที่เห็นในภาพ)
//      ข้อความที่เห็นในแต่ละภาพเก็บใน tools/about-shots.json (ค่าต่างเฉลี่ยของภาพจับตัวเลขหรือคำที่เปลี่ยนไม่ได้)
//      node tools/about-shots.js --check  ถ่ายใหม่แล้วเทียบกับไฟล์ใน img/ และข้อความใน json · ต่างเกินเกณฑ์หรือข้อความไม่ตรง = exit 1 (e2e.js "หน้าแนะนำแอป: ภาพหน้าจอ")
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), CHECK = process.argv.includes('--check'), ONLY = process.argv.slice(2).filter(a => !a.startsWith('--'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const TXT = path.join(__dirname, 'about-shots.json'), words = fs.existsSync(TXT) ? JSON.parse(fs.readFileSync(TXT, 'utf8')) : {};
const AT = '2026-12-13T15:00:00', W = 820, H = 1110, Q = 78, LIMIT = 6, SCALE = 4;
const ds = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const days = {}; for (let i = 0; i < 12; i++) { const d = new Date(AT); d.setDate(d.getDate() - i); days[ds(d)] = 20; }
const SEED = { goal: 20, days, tips: { room: 1, konbini: 1, tokyo: 1 }, kbl: [['about:seed', 670, new Date(AT).getTime() - 864e5, 'สะสมจากการเรียน']],
  pet: { name: 'มิเกะ', sp: 0, energy: 180, bond: 420, d: null, trait: 3, min: 10, lv: 'N5', goal: 'x', coat: 'cream', acc: 'scarf', hg: 100, ht: new Date(AT).getTime(), tip: { carry: 1 } } };
const KN5 = Object.fromEntries([...'一二三四五六七八九十百千万円日月火水木金土曜本人今年上下中大小山川田口目耳手足父母子女男'].map(k => [k, { b: 4, d: ds(new Date(AT)) }]));
// [ไฟล์, คำอธิบายใต้ภาพ, ขั้นตอน]
const SHOTS = [
  ['home', 'หน้าแรก: ภารกิจวันนี้และแมวในห้อง', async p => { await p.evaluate(() => goTab('home')); }],
  ['kanji', 'การ์ดคันจิ: คำอ่าน ความหมาย ตัวอย่างคำ', async p => { for (const t of ['nav-learn', 'plan-sheet', 'path-n5', 'section-k', 'study-card']) { await p.getByTestId(t).click(); await p.clock.runFor(400); } }],
  ['write', 'ฝึกเขียนตามลำดับขีดด้วย Apple Pencil', async p => { for (const t of ['nav-learn', 'plan-sheet', 'path-n5', 'section-k', 'mode-write']) { await p.getByTestId(t).click(); await p.clock.runFor(400); } }],
  ['tokyo', 'เรียนครบหมวดแล้วพาแมวเที่ยวโตเกียว', async p => { await p.evaluate(() => { M.trip = { to: 'tokyo', d: dstr(new Date()), got: ['tower'], n: 1 }; saveM(); goTab('home'); }); await p.clock.runFor(800); await p.evaluate(() => tkoSpot('crepe')); }],
  ['shop', 'ร้านออนไลน์ในห้องแมว ใช้โคบังจากการเรียน', async p => { await p.evaluate(() => { const t = Date.now(); M.ord = [{ id: 'NK-0412', it: { salmon: 2 }, sh: 'std', at: t - 36e5, eta: t + 3 * 36e5 }, { id: 'NK-0413', it: { pate: 1 }, sh: 'exp', at: t - 6e5, eta: t + 18e5 }]; M.pet.food = { salmon: 2, chicken: 1, milk: 3 }; goTab('shop'); }); }], // ชั้นวางใต้จอคอมมีกล่องพัสดุกับขวดโหล
  ['og', 'ภาพแชร์ลิงก์', null, { url: 'tools/og.html', w: 1200, h: 630, q: 88 }]];

async function shoot(b, base, [, , steps, o]) {
  if (o) {
    const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(base + o.url); await p.evaluate(() => document.fonts.ready);
    const buf = await p.locator('#og').screenshot({ type: 'jpeg', quality: o.q });
    await ctx.close(); if (errs.length) throw new Error(errs.join('\n')); return { buf };
  }
  const ctx = await b.newContext({ viewport: { width: W, height: 1180 }, serviceWorkers: 'block', reducedMotion: 'reduce', colorScheme: 'light' });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date(AT) });
  await p.addInitScript(([m, k]) => { localStorage.setItem('kn_meta', JSON.stringify(m)); localStorage.setItem('kn5', JSON.stringify(k)); localStorage.setItem('kn_bgm_ask', '1'); localStorage.setItem('kn_theme', 'light'); }, [SEED, KN5]);
  await p.goto(base); await p.clock.runFor(9000);
  await steps(p); await p.clock.runFor(1500);
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(e => e.remove()));
  const text = await p.evaluate(() => { document.querySelectorAll('.scb').forEach(e => { e.hidden = true }); return document.body.innerText.split('\n').map(s => s.trim()).filter(Boolean).join('\n') }); // ไม่รวมบทพูดของแมวซึ่งสุ่ม
  const buf = await p.screenshot({ type: 'jpeg', quality: Q, clip: { x: 0, y: 0, width: W, height: H } });
  await ctx.close();
  if (errs.length) throw new Error(errs.join('\n'));
  return { buf, text };
}
// ค่าต่างเฉลี่ยต่อช่องสี (0–255) ของภาพสองภาพที่ย่อลง SCALE เท่า วัดในเบราว์เซอร์ (ไม่ต้องพึ่งไลบรารีภาพ) · ย่อเพื่อไม่นับขอบตัวอักษรที่ลบรอยต่างกันเล็กน้อยระหว่างเครื่อง
async function diff(b, x, y) {
  const p = await b.newPage();
  const d = await p.evaluate(async ([a, c, k]) => {
    const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/jpeg;base64,' + s; });
    const [A, C] = await Promise.all([load(a), load(c)]); if (A.width !== C.width || A.height !== C.height) return 255;
    const px = i => { const w = Math.round(i.width / k), h = Math.round(i.height / k), v = document.createElement('canvas'); v.width = w; v.height = h; const g = v.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
    const [P, R] = [px(A), px(C)]; let s = 0; for (let k = 0; k < P.length; k += 4) s += Math.abs(P[k] - R[k]) + Math.abs(P[k + 1] - R[k + 1]) + Math.abs(P[k + 2] - R[k + 2]);
    return s / (P.length / 4 * 3);
  }, [x.toString('base64'), y.toString('base64'), SCALE]);
  await p.close(); return d;
}
const server = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
server.listen(0, async () => {
  const b = await chromium.launch(); let bad = 0;
  try {
    for (const s of SHOTS.filter(s => !ONLY.length || ONLY.includes(s[0]))) {
      const f = path.join(ROOT, 'img', s[0] + '.jpg'), { buf, text } = await shoot(b, `http://localhost:${server.address().port}/`, s);
      if (!CHECK) { fs.writeFileSync(f, buf); if (text) { words[s[0]] = text; fs.writeFileSync(TXT, JSON.stringify(words, null, 1) + '\n'); } console.log('img/' + s[0] + '.jpg', buf.length, 'bytes'); continue; }
      if (!fs.existsSync(f)) { console.log(`✗ ไม่มี img/${s[0]}.jpg · รัน node tools/about-shots.js`); bad++; continue; }
      const d = await diff(b, buf, fs.readFileSync(f));
      const now = (text || '').split('\n'), was = (words[s[0]] || '').split('\n'), at = text ? now.findIndex((l, i) => l !== was[i]) : -1, off = text && (at >= 0 || now.length !== was.length);
      if (d > LIMIT || off) bad++;
      if (off) console.log(`✗ img/${s[0]}.jpg ข้อความในภาพไม่ตรงกับแอป: ภาพ "${was[at < 0 ? now.length : at] ?? ''}" แอป "${now[at] ?? ''}" · รัน node tools/about-shots.js แล้วเปิดดูภาพก่อน commit`);
      else console.log(`${d > LIMIT ? '✗' : '✓'} img/${s[0]}.jpg ต่างเฉลี่ย ${d.toFixed(2)} (เกณฑ์ ${LIMIT})${d > LIMIT ? ' · หน้าตาแอปเปลี่ยนแล้ว รัน node tools/about-shots.js แล้วเปิดดูภาพก่อน commit' : ''}`);
    }
  } finally { await b.close(); server.close(); }
  process.exit(bad ? 1 : 0);
});
