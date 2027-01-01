// ชุดทดสอบอัตโนมัติ: node tests/e2e.js [คำในชื่อข้อ]  (ต้องติดตั้ง playwright ก่อน: npm install)
// ไม่ต้อง build แอป สคริปต์นี้เปิด http server เล็กๆ เองแล้วรันทดสอบด้วย Chromium · ข้อทดสอบแยกตามหมวดอยู่ใน tests/e2e/*.js (ส่วนกลางใน tests/e2e/harness.js)
const { chromium } = require('playwright');
const { recorder, summary, slowNote, errLines, ROOT } = require('./artifacts');
const { runShards, mine, jobs } = require('./shard');
const { server, tests, setRec, midWalk } = require('./e2e/harness');
const FILES = ['data', 'main', 'progress', 'pet', 'cat', 'cat-room', 'carry', 'species', 'cat-soft', 'shiba-soft', 'rabbit-soft', 'soft-kinds', 'walk', 'world', 'shop', 'shop-room', 'acc', 'konbini', 'shrine', 'station', 'onsen', 'market', 'places', 'sound', 'cloud', 'packs', 'backend', 'device', 'clean', 'wide', 'rotate', 'chat', 'plan', 'update'];
const fs = require('fs'), lost = fs.readdirSync(__dirname + '/e2e').filter(f => f.endsWith('.js') && f !== 'harness.js' && !FILES.includes(f.slice(0, -3)) && /(^|[\s;)])test\(/m.test(fs.readFileSync(`${__dirname}/e2e/${f}`, 'utf8'))); // ไฟล์ตัวช่วยที่ไม่มีข้อทดสอบไม่ต้องอยู่ในรายการ
if (lost.length) { console.error(`ไฟล์ทดสอบที่ยังไม่ถูกโหลด ข้อข้างในจะไม่ถูกรัน: ${lost.join(' ')} · เพิ่มชื่อใน FILES ของ tests/e2e.js`); process.exit(1); }
for (const f of FILES) require('./e2e/' + f);
if (process.argv[2] === '--list') { fs.writeFileSync(process.argv[3], JSON.stringify(tests.map(([n, , at]) => [n, at[0], +at[1]]))); process.exit(0); } // --list <ไฟล์ .json>: เขียนรายชื่อทุกข้อ [ชื่อ, ไฟล์, บรรทัด] (tests/check-night.js)

// ทั้งชุด: แบ่งข้อเป็นกลุ่มรันพร้อมกัน (ปกติจำนวนคอร์ − 1 ไม่เกิน 4 · E2E_JOBS=1 = ทีละข้อ) · ใส่คำในชื่อข้อ = โปรเซสเดียว
const shard = process.env.SHARD, only = process.argv[2], part = process.env.E2E_PART || '1/1', [p, P] = part.split('/').map(Number); // E2E_PART=1/2 = ครึ่งแรกของทุกข้อ (.github/workflows/test.yml)
if (!(p >= 1 && p <= P)) { console.error(`E2E_PART ต้องเป็น <ส่วนที่>/<จำนวนส่วน> เช่น 1/2 · ได้ "${part}"`); process.exit(2); }
// E2E_LIST=<ไฟล์ .json รายชื่อข้อเต็มชื่อ> รันเฉพาะข้อในรายการ · E2E_SUITE=<ชื่อ> เก็บหลักฐานใน test-results/<ชื่อ>/ ไม่ทับของชุดหลัก (tests/check-night.js ใช้ทั้งสอง)
const list = process.env.E2E_LIST ? JSON.parse(fs.readFileSync(process.env.E2E_LIST, 'utf8')) : null, all = list ? tests.filter(([n]) => list.includes(n)) : tests, suite = process.env.E2E_SUITE || 'e2e';
if (list && new Set(list).size !== all.length) { console.error(`E2E_LIST มีชื่อที่ไม่ตรงกับข้อไหน: ${list.filter(n => !tests.some(t => t[0] === n)).join(' · ')}`); process.exit(2); }
const count = mine(all, `${p - 1}/${P}`).length;
if (!shard && !only && (jobs() > 1 || P > 1)) runShards(__filename, Math.min(jobs(), Math.max(1, count)), count, require('path').join(ROOT, suite), part).then(r => {
  summary(suite, r.rows); console.log(`หลักฐาน: test-results/${suite}/summary.md`); const w = slowNote(r.rows); if (w) console.log(w);
  console.log(r.ok ? `\nผ่านทั้งหมด ${r.rows.length} ข้อ` : `\nไม่ผ่าน ${r.bad}/${count}`); process.exit(r.ok ? 0 : 1);
});
else (async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const rec = recorder(browser, suite, shard && shard.split('/')[0]); setRec(rec); midWalk(browser);
  let fail = 0;
  const run = only ? all.filter(([n]) => n.includes(only)) : mine(all, shard); // node tests/e2e.js <คำในชื่อข้อ> = รันเฉพาะข้อที่ชื่อมีคำนั้น
  for (const [name, fn] of run) {
    rec.begin(String(tests.findIndex(t => t[0] === name) + 1).padStart(2, '0'), name);
    let err;
    try { await Promise.race([fn(browser, base), new Promise((_, j) => setTimeout(() => j(new Error('หมดเวลา 30 วินาที')), 30000))]); }
    catch (e) { err = e || new Error('ล้มโดยไม่มีข้อความ'); }
    err = await rec.end(err);
    if (err) { fail++; console.log('  ✗', [name, ...errLines(err)].join('\n      ')); } else console.log('  ✓', name);
  }
  rec.finish();
  await browser.close(); server.close();
  if (!shard) { console.log(`หลักฐาน: test-results/${suite}/summary.md`); const w = slowNote(rec.rows); if (w) console.log(w); }
  if (!shard) console.log(fail ? `\nไม่ผ่าน ${fail}/${run.length}` : `\nผ่านทั้งหมด ${run.length} ข้อ`);
  process.exit(fail ? 1 : 0);
})();
