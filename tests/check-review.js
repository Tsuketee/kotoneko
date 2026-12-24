// ประโยคญี่ปุ่นที่ AI ร่าง (บรรทัด n: 1 ใน js/data/chats.js) ต้องมีผู้รู้ภาษาญี่ปุ่นตรวจครบก่อน merge เข้า main (เจ้าของ 2026-12-23 "ใช้ทำต่อ รอตรวจก่อนขึ้นเว็บ")
// รัน: node tests/check-review.js [ไฟล์บทแชท]
// GitHub Actions รันให้ทุก PR (job review ใน .github/workflows/test.yml) · npm run check ไม่รันขั้นนี้ จึงทำงานต่อระหว่างรอผลตรวจได้
// ไม่ผ่าน (exit 1) = ยังมีบรรทัด n: 1 · ลบ n: 1 โดยไม่มีผลตรวจใน docs/chat-review.md จะไม่ผ่านที่ e2e.js "แชท: ข้อมูลบทแชท"
const fs = require('fs'), path = require('path'), vm = require('vm');
const file = process.argv[2] || path.join(__dirname, '..', 'js/data/chats.js');
const CHATS = vm.runInNewContext(fs.readFileSync(file, 'utf8') + '\n;CHATS', {}, { filename: file });
const plain = s => s.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const drafts = x => !x || typeof x !== 'object' ? [] : [...(x.n ? [plain(x.j)] : []), ...Object.values(x).flatMap(drafts)];
const rows = CHATS.map(c => [c.id, drafts(c.s)]).filter(r => r[1].length), n = rows.reduce((a, r) => a + r[1].length, 0);
if (!n) { console.log(`✓ ประโยคในแชทตรวจครบทุกเรื่อง (${CHATS.length} เรื่อง)`); process.exit(0); }
const head = `ยังขึ้นเว็บไม่ได้: รอผู้รู้ภาษาญี่ปุ่นตรวจ ${n} ประโยค ใน ${rows.length} เรื่อง`, fix = 'ตรวจแล้วใส่ผลในช่อง "ผลตรวจ" ของ docs/chat-review.md แล้วลบ n: 1 ของบรรทัดนั้นใน js/data/chats.js';
if (process.env.GITHUB_ACTIONS === 'true') console.log(`::error title=${head}::${fix}`);
console.error(`✗ ${head}\n${rows.map(([id, xs]) => `  ${id} (${xs.length}): ${xs.join(' · ')}`).join('\n')}\n  แก้: ${fix}`);
process.exit(1);
