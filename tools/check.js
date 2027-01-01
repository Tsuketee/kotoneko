// npm run check: รันทุกการตรวจตามลำดับ type → lint → schema → data → determinism → featuremap → version → test-count → unit → hooks → cat-walk → night → e2e → flows แล้วสรุปเป็นตาราง
// รันครบทุกขั้นแม้ขั้นก่อนหน้าไม่ผ่าน จะได้เห็นปัญหาทั้งหมดในรอบเดียว · มีขั้นไหนไม่ผ่าน → exit 1 (CI แดง)
// รันเฉพาะบางขั้น: node tools/check.js lint unit · ทุกขั้นยกเว้น: node tools/check.js --not e2e
// รันครบทุกขั้นแล้วบันทึกลายนิ้วมือของโค้ดที่ตรวจและผลไว้ใน test-results/check-stamp.json ให้ hook Stop (tools/hooks/stop-check.js) เทียบ
const { spawnSync } = require('child_process');
const { fingerprint, writeJSON, STAMP } = require('./fingerprint.js');
const BASE = process.env.CHECK_BASE || 'origin/main'; // ฐานที่ขั้น version test-count cat-walk และ night เทียบด้วย
const STEPS = [
  ['type', 'npx', ['tsc', '-p', 'tsconfig.json']],
  ['lint', 'npx', ['eslint', '.']],
  ['schema', 'node', ['tests/data-schema.js']],
  ['data', 'node', ['tools/validate-data.js']],
  ['determinism', 'node', ['tests/check-determinism.js']],
  ['featuremap', 'node', ['tests/check-feature-map.js']],
  ['version', 'node', ['tests/check-version.js', BASE]],
  ['test-count', 'node', ['tests/check-test-count.js', BASE]],
  ['unit', 'node', ['tests/payment.mjs']],
  ['hooks', 'node', ['tests/hooks.js']],
  ['cat-walk', 'node', ['tests/check-cat-walk.js', BASE]],
  ['night', 'node', ['tests/check-night.js', BASE]],
  ['e2e', 'node', ['tests/e2e.js']],
  ['flows', 'node', ['tests/flows.js']],
];
const not = process.argv[2] === '--not', only = process.argv.slice(not ? 3 : 2);
const unknown = only.filter(n => !STEPS.some(s => s[0] === n)); if (not && !only.length) unknown.push('--not (ต้องบอกชื่อขั้นที่ไม่รัน)');
if (unknown.length) { console.error('ไม่รู้จักขั้น: ' + unknown.join(' ') + ' · มี: ' + STEPS.map(s => s[0]).join(' ')); process.exit(2); }
const part = process.env.E2E_PART || '1/1', rows = [], fp = only.length || part !== '1/1' ? null : fingerprint(process.cwd());
for (const [name, cmd, args] of STEPS.filter(s => !only.length || only.includes(s[0]) !== not)) {
  console.log(`\n━━━ ${name}: ${cmd} ${args.join(' ')}`);
  const t0 = Date.now();
  const r = spawnSync(cmd, args, { stdio: 'inherit' });
  rows.push([name, r.status === 0, ((Date.now() - t0) / 1000).toFixed(1), r.status ?? r.signal]);
}
console.log('\n━━━ สรุป npm run check');
console.log('| ขั้น | ผล | เวลา (วินาที) | exit |\n|---|---|---|---|');
for (const [n, ok, s, code] of rows) console.log(`| ${n} | ${ok ? '✅ ผ่าน' : '❌ ไม่ผ่าน'} | ${s} | ${code} |`);
const bad = rows.filter(r => !r[1]).map(r => r[0]);
console.log(bad.length ? `\nไม่ผ่าน ${bad.length}/${rows.length} ขั้น: ${bad.join(' ')}` : `\nผ่านทั้งหมด ${rows.length} ขั้น`);
if (fp) writeJSON(process.cwd(), STAMP, { ...fp, at: new Date().toISOString(), passed: !bad.length, failed: bad });
else if (!only.length) console.log(`⚠️ E2E_PART=${part} รัน e2e แค่บางส่วน จึงไม่บันทึกว่าตรวจครบแล้ว`);
spawnSync('node', ['tests/check-holidays.js'], { stdio: 'inherit' });
// session ที่เปิดที่โฟลเดอร์แม่ของหลาย repo โหลด hook จากไฟล์ที่ tools/hooks/install-parent.js เขียนเท่านั้น · ยังไม่มี = Stop/ขอบเขตงาน/git-guard ไม่ทำงานเลย จึงเตือนทุกครั้ง (ไม่ทำให้ไม่ผ่าน)
{ const fs = require('fs'), path = require('path'), parent = process.env.CHECK_PARENT || path.dirname(process.cwd());
  const others = (() => { try { return fs.readdirSync(parent).filter(d => path.join(parent, d) !== process.cwd() && fs.existsSync(path.join(parent, d, '.git'))) } catch { return [] } })();
  if (others.length) { const r = spawnSync('node', [path.join(__dirname, 'hooks', 'install-parent.js'), '--check', '--parent', parent], { encoding: 'utf8' });
    if (r.status !== 0) console.log(`\n⚠️ hook ยังไม่ทำงานใน session ที่เปิดที่ ${parent} (มี repo อื่น: ${others.join(' ')}) · ${(r.stdout + r.stderr).trim().split('\n')[0]}\n   แก้: node ${path.relative(parent, path.join(__dirname, 'hooks', 'install-parent.js'))} (รันจาก ${parent}) แล้วเริ่ม session ใหม่`); } }
process.exit(bad.length ? 1 : 0);
