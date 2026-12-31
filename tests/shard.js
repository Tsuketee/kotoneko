// รันชุดทดสอบแบบแบ่งกลุ่มพร้อมกันหลายโปรเซส (tests/e2e.js) แล้วรวมผลเป็นชุดเดียว · test ใน tests/hooks.js "e2e แบ่งกลุ่ม"
// part = '1/2': ทำเฉพาะครึ่งแรกของทุกข้อ (E2E_PART · GitHub แบ่งสองเครื่อง) · เลขกลุ่มนับรวมทุกเครื่อง จึงไม่มีข้อซ้ำหรือหาย
// แต่ละกลุ่มได้ตัวแปร SHARD=<i>/<n> และเขียนผลลง <dir>/part-<i>.json = [{id, name, ok, ...}] · ข้อที่ไม่มีผล (โปรเซสล่มกลางทาง) = ไม่ผ่าน
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
// เหลือ 1 คอร์ให้โปรเซสอื่น: แย่ง CPU กันแล้วข้อที่ยาวเกิน 30 วินาที (CI 2026-12-23)
const jobs = () => Math.max(1, +process.env.E2E_JOBS || Math.min(4, os.cpus().length - 1));
const mine = (list, shard) => { if (!shard) return list; const [i, n] = shard.split('/').map(Number); return list.filter((_, k) => k % n === i); };
async function runShards(script, n, total, dir, part = '1/1') {
  const [p, P] = part.split('/').map(Number), ids = [...Array(n)].map((_, i) => i * P + p - 1);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const codes = await Promise.all(ids.map(i => new Promise(done => {
    const c = spawn(process.execPath, [script], { env: { ...process.env, SHARD: `${i}/${n * P}` }, stdio: ['ignore', 'pipe', 'inherit'] }); let buf = '';
    c.stdout.setEncoding('utf8'); c.stdout.on('data', d => { const L = (buf + d).split('\n'); buf = L.pop(); if (L.length) console.log(L.join('\n')); });
    c.on('close', code => { if (buf) console.log(buf); done(code); });
  })));
  const rows = ids.flatMap(i => { const f = path.join(dir, `part-${i}.json`); if (!fs.existsSync(f)) return []; const r = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f); return r; }).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
  const bad = rows.filter(r => !r.ok), lost = total - rows.length;
  if (lost) console.log(`\nรันไม่ครบ: ไม่มีผลของ ${lost} ข้อ (โปรเซสหยุดกลางทาง exit ${codes.join(' ')})`);
  return { rows, ok: !bad.length && !lost && codes.every(c => c === 0), bad: bad.length + lost };
}
module.exports = { runShards, mine, jobs };
