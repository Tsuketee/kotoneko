// ถ่ายภาพต้นแบบหลายแบบในแอปจริงทีละสถานการณ์ (skill prototype-compare): node tools/proto-shots.js <spec.js> <โฟลเดอร์ภาพ>
// spec.js (เก็บใน scratchpad ไม่ commit) ส่งออก { seed, store, viewport, variants: { a: ['ไฟล์.js', …], … }, shots: [['1-home', 'shrOpen()'], …] }
//   seed = kn_meta ตั้งต้น · store = localStorage อื่น { key: ค่า } · variants = ไฟล์ JS ของแต่ละแบบ โหลดต่อท้ายแอป (นิยามฟังก์ชันทับของเดิมได้ ไม่ต้องแก้ index.html)
//   shots = [ชื่อภาพ, โค้ดที่รันในหน้า] · ภาพชื่อ <แบบ>-<ชื่อภาพ>.png · console error หรือ JavaScript error ในหน้า = exit 1
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const [specPath, out] = process.argv.slice(2);
if (!specPath || !out) { console.error('ใช้: node tools/proto-shots.js <spec.js> <โฟลเดอร์ภาพ>'); process.exit(2); }
const spec = require(path.resolve(specPath));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }) });
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`, b = await chromium.launch(); fs.mkdirSync(out, { recursive: true });
  let bad = 0;
  for (const [v, files] of Object.entries(spec.variants)) {
    const p = await (await b.newContext({ viewport: spec.viewport || { width: 820, height: 1180 }, serviceWorkers: 'block' })).newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(([seed, store]) => { if (localStorage.getItem('kn_meta')) return; if (seed) localStorage.setItem('kn_meta', JSON.stringify(seed)); for (const k in store || {}) localStorage.setItem(k, JSON.stringify(store[k])); }, [spec.seed, spec.store]);
    await p.goto(base); await p.waitForTimeout(500);
    for (const f of files) await p.addScriptTag({ path: path.resolve(path.dirname(path.resolve(specPath)), f) });
    let n = 0;
    for (const [name, code] of spec.shots) {
      try { await p.evaluate(code); } catch (e) { errs.push(`${name}: ${e.message.split('\n')[0]} (ไฟล์ต้นแบบประกาศชื่อซ้ำกับแอปหรือยังไม่ได้นิยามฟังก์ชันนี้?)`); continue; }
      await p.waitForTimeout(500); await p.screenshot({ path: path.join(out, `${v}-${name}.png`), animations: 'disabled' }); n++;
    }
    console.log(`${v}: ${n}/${spec.shots.length} ภาพ · error ${errs.length ? errs.join(' | ') : 'ไม่มี'}`); bad += errs.length;
  }
  await b.close(); server.close(); process.exit(bad ? 1 : 0);
})();
