// ข้อทดสอบที่จำลองพฤติกรรมแมว (เรียก step() ของ PixelCat._t) ต้องได้ผลเท่ากันทุกวัน:
//   - ปิดอารมณ์รายวันด้วย setJit(false) (ไม่งั้นน้ำหนักพฤติกรรมเปลี่ยน ±15% ตามวันที่รัน)
//   - ตรึงนาฬิกาฉากด้วย setNow(...) (นก รถไฟ ผีเสื้อ แดด และวันของอารมณ์รายวันใช้นาฬิกานี้)
//   - ตรึงตัวสุ่มด้วย setRand(<seed>) ที่ต้นทุกช่วงจำลอง (ลูปจริงของหน้าสุ่มคั่นระหว่าง evaluate ตำแหน่งของตัวสุ่มจึงต้องตั้งใหม่ทุกช่วง)
// ข้อที่จัดท่าแมวบนหน้าจริงแล้วปล่อยให้หน้าเดินเวลาเอง (evaluate ที่ตั้ง mode ของแมวแต่ไม่ได้เรียก step decide carryStep ในคำสั่งเดียวกัน) ต้องใช้ poseCat ของ harness.js หรือใส่ tr: null, tk: null:
//   หลังสี่ทุ่มแอปเริ่มจากแมวหลับ สั่งนั่งเฉยๆ แมวยังเล่นเฟรมลุกอยู่ราว 2 วิ ข้อจึงล้มเฉพาะบางชั่วโมง (CI ของ PR #86)
// ตรวจทีละข้อ test('...') ในไฟล์ · รัน: node tests/check-determinism.js [ไฟล์ ...] (ค่าเริ่มต้น tests/e2e.js)
const fs = require('fs'), path = require('path'), espree = require(require.resolve('espree', { paths: [require.resolve('eslint')] }));
const files = process.argv.slice(2).length ? process.argv.slice(2) : [path.join(__dirname, 'e2e.js'), ...fs.readdirSync(path.join(__dirname, 'e2e')).filter(f => f.endsWith('.js')).map(f => path.join(__dirname, 'e2e', f))];
const bad = [], late = [];
let sims = 0, poses = 0;
// ไล่ทุกโหนดของโครงโค้ด
const walk = (n, fn) => { fn(n); for (const v of Object.values(n)) for (const c of Array.isArray(v) ? v : [v]) if (c && typeof c.type === 'string') walk(c, fn); };
const called = n => n.type === 'CallExpression' ? n.callee.type === 'MemberExpression' ? n.callee.property.name : n.callee.name : '';
const SELF = ['step', 'decide', 'carryStep'];
function unposed(src) {
  const out = [];
  walk(espree.parse(src, { ecmaVersion: 'latest', loc: true, range: true }), n => {
    if (called(n) !== 'evaluate') return;
    let self = false; const sets = [];
    walk(n, m => { const f = called(m); if (SELF.includes(f)) self = true;
      if (f !== 'assign' || m.arguments.length < 2 || m.arguments[1].type !== 'ObjectExpression' || !/(^|\.)(cat|c)$/.test(src.slice(...m.arguments[0].range))) return;
      const keys = m.arguments[1].properties.map(q => q.key && q.key.name); if (keys.includes('mode')) sets.push({ line: m.loc.start.line, ok: keys.includes('tk') }); });
    if (sets.length && !self) { poses++; out.push(...sets.filter(v => !v.ok).map(v => v.line)); }
  });
  return out;
}
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8'), lines = text.split('\n');
  for (const line of unposed(text)) late.push(`${path.relative(process.cwd(), file)}:${line} ${lines[line - 1].trim().slice(0, 140)}`);
  const starts = lines.flatMap((l, i) => /^test\(/.test(l) ? [i] : []);
  starts.forEach((a, k) => {
    const body = lines.slice(a, starts[k + 1] ?? lines.length).join('\n');
    if (!/\bstep\(/.test(body)) return;
    sims++;
    const miss = [/setJit\(false\)/.test(body) ? null : 'setJit(false)', /\bsetNow\(/.test(body) ? null : 'setNow(<เวลาคงที่>)', /\bsetRand\(\d+\)/.test(body) ? null : 'setRand(<seed>)'].filter(Boolean);
    if (miss.length) bad.push(`${path.relative(process.cwd(), file)}:${a + 1} ${(lines[a].match(/test\('([^']*)'/) || [])[1] || lines[a].trim()}\n    ขาด: ${miss.join(' และ ')}`);
  });
}
if (late.length) console.error(`จัดท่าแมวบนหน้าจริงโดยไม่ล้างเฟรมระหว่างทาง ${late.length} จุด (หลังสี่ทุ่มแมวยังลุกอยู่ราว 2 วิ ข้อทดสอบจะล้มเฉพาะบางชั่วโมง) · ใช้ await poseCat(p, { mode, x, ... }) จาก ./harness · ถ้าต้องอยู่ใน evaluate เดียวกับคำสั่งอื่น ใส่ tr: null, tk: null\n  ${late.join('\n  ')}`);
if (bad.length) {
  console.error(`ข้อทดสอบที่จำลองพฤติกรรมแมว (เรียก step()) ต้องปิดอารมณ์รายวันด้วย PixelCat._t.setJit(false) ตรึงนาฬิกาฉากด้วย PixelCat._t.setNow(...) และตรึงตัวสุ่มด้วย PixelCat._t.setRand(<seed>) ที่ต้นช่วงจำลอง ไม่งั้นผลจะเปลี่ยนตามวันที่รันและสุ่มตกเป็นบางรอบ (ตัวอย่าง: ข้อ "ตื่นแล้วหาว/ยืดตัว" ใน tests/e2e.js):\n\n  ` + bad.join('\n  ') + `\n\nไม่ผ่าน ${bad.length}/${sims} ข้อ`);
}
if (bad.length || late.length) process.exit(1);
console.log(`ผ่านทั้งหมด ${sims} ข้อ (ทุกข้อที่จำลองพฤติกรรมแมวปิดอารมณ์รายวัน ตรึงนาฬิกาฉาก และตรึงตัวสุ่มแล้ว · จัดท่าแมวบนหน้าจริง ${poses} จุดล้างเฟรมระหว่างทางครบ)`);
