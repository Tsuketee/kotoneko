// ใส่ของผิดทีละแบบแล้วดูว่า test จับได้ไหม: node tools/mutate.js <รายการ.js>  (รันจากรากโปรเจกต์ · รายการเก็บใน scratchpad ไม่ commit)
// รายการ.js ส่งออก [{ name, file, from, to, test, suite }] · name = ชื่อแบบ · from → to = แก้ข้อความหนึ่งที่ใน file · test = คำในชื่อข้อ · suite = ไฟล์ test (ค่าเริ่มต้น tests/e2e.js)
// แต่ละแบบแก้ในสำเนาของโปรเจกต์ในโฟลเดอร์ชั่วคราว (ไม่เอา node_modules .git test-results) รันพร้อมกันไม่เกิน 4 · ไฟล์จริงไม่ถูกแก้
// exit 0 = จับได้ทุกแบบ · 1 = มีแบบที่จับไม่ได้ · 2 = ผลเชื่อไม่ได้ (from ไม่ได้มีที่เดียว · คำไม่ตรงชื่อข้อ · test ล้มอยู่แล้วก่อนใส่ของผิด)
// อ่านบรรทัด "ล้มเพราะ" ทุกแบบ: ล้มเพราะโค้ดพังหรือหมดเวลา ไม่ใช่หลักฐานว่า test จับของผิดได้
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const ROOT = process.cwd(), SKIP = ['node_modules', '.git', 'test-results'], stop = msg => { console.error('หยุด: ' + msg); process.exit(2); };
if (!process.argv[2]) stop('ใช้: node tools/mutate.js <รายการ.js>');
const list = require(path.resolve(process.argv[2])).map(m => ({ suite: 'tests/e2e.js', ...m }));
for (const m of list) { const n = fs.readFileSync(path.join(ROOT, m.file), 'utf8').split(m.from).length - 1; if (n !== 1) stop(`"${m.name}": ข้อความเดิมใน ${m.file} พบ ${n} ที่ ต้องมีที่เดียว`); }

const run = (suite, word, m) => new Promise(done => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-mut-'));
  fs.cpSync(ROOT, dir, { recursive: true, filter: f => !SKIP.includes(path.relative(ROOT, f)) });
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'));
  if (m) { const f = path.join(dir, m.file); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').split(m.from).join(m.to)); }
  let out = ''; const c = spawn(process.execPath, [suite, word], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const s of [c.stdout, c.stderr]) { s.setEncoding('utf8'); s.on('data', d => { out += d; }); }
  c.on('close', code => { fs.rmSync(dir, { recursive: true, force: true }); done({ code, out }); });
});
const pool = async (jobs, n = 4) => { const res = []; let i = 0; await Promise.all([...Array(Math.min(n, jobs.length))].map(async () => { while (i < jobs.length) { const k = i++; res[k] = await jobs[k](); } })); return res; };

(async () => {
  const clean = [...new Map(list.map(m => [m.suite + '|' + m.test, m])).values()];
  (await pool(clean.map(m => () => run(m.suite, m.test)))).forEach(({ code, out }, i) => {
    if (/ผ่านทั้งหมด 0 ข้อ/.test(out)) stop(`คำ "${clean[i].test}" ไม่ตรงชื่อข้อไหนใน ${clean[i].suite} (0 ข้อ)`);
    if (code !== 0) stop(`test "${clean[i].test}" ล้มอยู่แล้วก่อนใส่ของผิด\n${out.slice(-1500)}`);
  });
  const miss = [];
  (await pool(list.map(m => () => run(m.suite, m.test, m)))).forEach(({ code, out }, i) => {
    if (code === 0) { miss.push(list[i].name); return console.log(`❌ จับไม่ได้ · ${list[i].name}`); }
    const L = out.split('\n'), at = L.findIndex(l => /✗/.test(l)); console.log(`✅ จับได้ · ${list[i].name}\n   ล้มเพราะ: ${(at < 0 ? out.trim().split('\n').pop() : L.slice(at, at + 12).map(l => l.trim()).join(' ')).slice(0, 400)}`);
  });
  console.log(miss.length ? `\nจับไม่ได้ ${miss.length}/${list.length}: ${miss.join(' · ')}` : `\nจับได้ครบ ${list.length} แบบ`);
  process.exit(miss.length ? 1 : 0);
})();
