// รันข้อ e2e ที่เพิ่มหรือแก้ในงานนี้สองเวลา: กลางวัน (บ่ายโมง) และกลางดึก (หลังสี่ทุ่ม น้องหลับ ฉากมืด ร้านลดราคา) ไม่ว่าตอนนี้เป็นกี่โมง
// รัน: node tests/check-night.js <ref ฐาน>   เช่น  node tests/check-night.js origin/main   (ขั้น night ของ npm run check) · เติม --list = บอกรายชื่อข้ออย่างเดียว
// เวลาของหน้าเว็บตามเขตเวลา TZ · หลักฐานอยู่ใน test-results/day/ และ test-results/night/ · เจ้าของอนุมัติ 2027-01-01 (B5): ข้อใหม่เคยผ่านในเครื่องตอนกลางวันแล้วล้มบน CI ตอนดึก
// ข้อที่นับ = ข้อที่ตัวเองเปลี่ยน หรือเรียกตัวช่วยในไฟล์เดียวกัน (หรือไฟล์ตัวช่วยใน tests/e2e/) ที่เปลี่ยน · แก้ harness.js ไม่นับ ทุกข้อใช้ร่วมกันและชุดเต็มรันอยู่แล้ว
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync, spawnSync } = require('child_process'), espree = require(require.resolve('espree', { paths: [require.resolve('eslint')] }));
const ROOT = path.join(__dirname, '..'), DIR = 'tests/e2e/';
const each = (n, fn) => { fn(n); for (const v of Object.values(n)) for (const c of Array.isArray(v) ? v : [v]) if (c && typeof c.type === 'string') each(c, fn) };
const parts = src => espree.parse(src, { ecmaVersion: 'latest', loc: true, range: true }).body.map(n => {
  const names = [], uses = new Set(); let from = null; each(n, m => { if (m.type === 'Identifier') uses.add(m.name); if (m.type === 'CallExpression' && m.callee.name === 'require' && m.arguments[0]) from = m.arguments[0].value });
  if (n.type === 'VariableDeclaration') n.declarations.forEach(d => each(d.id, m => { if (m.type === 'Identifier') names.push(m.name) })); else if (n.id) names.push(n.id.name);
  return { text: src.slice(...n.range), a: n.loc.start.line, z: n.loc.end.line, names, uses, from: n.type === 'VariableDeclaration' ? from : null } });
// ช่วงบรรทัด [แรก, สุดท้าย] ของคำสั่งระดับบนสุดที่เปลี่ยนจาก was (null = ไฟล์ใหม่) หรือใช้ชื่อที่เปลี่ยน · helpers = ไฟล์ตัวช่วยที่เปลี่ยน ชื่อที่ดึงมาจากไฟล์นั้นนับว่าเปลี่ยน
function changedLines(was, now, helpers = new Set()) {
  const old = new Set(was == null ? [] : parts(was).map(s => s.text)), P = parts(now), names = new Set(), hot = new Set();
  const isNew = s => s.from ? helpers.has(path.basename(s.from, '.js')) : !old.has(s.text);
  for (let more = true; more;) { more = false; for (const s of P) if (!hot.has(s) && (isNew(s) || !s.from && [...s.uses].some(u => names.has(u)))) { hot.add(s); s.names.forEach(n => names.add(n)); more = true } }
  return [...hot].map(s => [s.a, s.z]);
}
// เขตเวลาที่ทำให้นาฬิกาของหน้าเป็น hour นาฬิกาตอนนี้ (เครื่องหมายของ Etc/GMT กลับด้าน: Etc/GMT-3 = เร็วกว่า UTC 3 ชั่วโมง)
const zoneAt = (hour, utc = new Date().getUTCHours()) => { const off = (hour - utc + 36) % 24 - 12; return 'Etc/GMT' + (off > 0 ? '-' : '+') + Math.abs(off) };

function main(base, listOnly) {
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] }), show = f => { try { return git('show', `${base}:${f}`) } catch { return null } };
  let files; try { files = [...git('diff', '--name-only', base, '--', DIR).split('\n'), ...git('ls-files', '--others', '--exclude-standard', '--', DIR).split('\n')].filter(f => f.endsWith('.js') && fs.existsSync(path.join(ROOT, f)) && f !== DIR + 'harness.js') } catch (e) { console.error(`✗ เทียบกับ ${base} ไม่ได้ (ลอง git fetch ก่อน): ${String(e.stderr || e.message).trim()}`); return 1 }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-night-')), list = path.join(tmp, 'list.json'), done = code => { fs.rmSync(tmp, { recursive: true, force: true }); return code }; execFileSync('node', [path.join(__dirname, 'e2e.js'), '--list', list]);
  const all = JSON.parse(fs.readFileSync(list, 'utf8')), has = new Set(all.map(t => t[1])), helpers = new Set(files.map(f => path.basename(f)).filter(f => !has.has(f)).map(f => f.slice(0, -3)));
  const scan = new Set(files.map(f => path.basename(f)).filter(f => has.has(f))); if (helpers.size) has.forEach(f => scan.add(f));
  const pick = [...scan].flatMap(f => { const L = changedLines(show(DIR + f), fs.readFileSync(path.join(ROOT, DIR + f), 'utf8'), helpers); return all.filter(t => t[1] === f && L.some(([a, z]) => t[2] >= a && t[2] <= z)).map(t => t[0]) });
  if (!pick.length) { console.log(`✓ ไม่มีข้อ e2e ที่เพิ่มหรือแก้จาก ${base}`); return done(0) }
  console.log(`ข้อ e2e ที่เพิ่มหรือแก้จาก ${base} ${pick.length} ข้อ:\n${pick.map(n => '  · ' + n).join('\n')}`); if (listOnly) return done(0);
  fs.writeFileSync(list, JSON.stringify(pick)); const bad = [];
  for (const [name, suite, hour] of [['กลางวัน', 'day', 13], ['กลางดึก', 'night', 22]]) { const TZ = zoneAt(hour); console.log(`\n── ${name} (ราว ${hour}:${String(new Date().getUTCMinutes()).padStart(2, '0')} น. · TZ=${TZ})`);
    const r = spawnSync('node', [path.join(__dirname, 'e2e.js')], { stdio: 'inherit', env: { ...process.env, TZ, E2E_LIST: list, E2E_SUITE: suite, E2E_PART: '1/1' } }); if (r.status !== 0) bad.push(name) }
  if (bad.length) { console.error(`✗ ข้อที่เพิ่มหรือแก้ไม่ผ่านตอน${bad.join('และ')} · ผ่านเวลาเดียวแปลว่าข้อนั้น (หรือแอป) ขึ้นกับเวลาของเครื่อง: ตรึงนาฬิกาหรือจัดท่าด้วย poseCat`); return done(1) }
  console.log(`✓ ข้อที่เพิ่มหรือแก้ ${pick.length} ข้อ ผ่านทั้งกลางวันและกลางดึก`); return done(0);
}
module.exports = { changedLines, zoneAt };
if (require.main === module) { const base = process.argv[2]; if (!base || base.startsWith('--')) { console.error('ต้องบอก ref ฐาน เช่น node tests/check-night.js origin/main'); process.exit(2) } process.exit(main(base, process.argv.includes('--list'))) }
