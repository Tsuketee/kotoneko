// ปฏิทินหน้าความคืบหน้าไปล่วงหน้าได้ถึงเดือนสุดท้ายของ js/data/holidays.js · เหลือข้อมูลไม่ถึง 3 เดือน = เตือน (exit 0 เสมอ ไม่ทำให้ check ล้มเองตามวันที่)
// รัน: node tests/check-holidays.js [ไฟล์] [วันนี้ YYYY-MM-DD] · npm run check เรียกให้ตอนจบ · B3 2026-12-27
const fs = require('fs'), path = require('path'), vm = require('vm'), KEEP = 3;
const file = process.argv[2] || path.join(__dirname, '..', 'js/data/holidays.js'), today = process.argv[3] || new Date().toISOString().slice(0, 10);
const HOLI = vm.runInNewContext(fs.readFileSync(file, 'utf8') + '\n;HOLI', {}, { filename: file }), last = HOLI[HOLI.length - 1].d.slice(0, 7), n = ym => { const [y, m] = ym.split('-').map(Number); return y * 12 + m; };
const left = n(last) - n(today);
if (left >= KEEP) console.log(`✓ ข้อมูลวันหยุดถึง ${last}`);
else {
  const msg = `ข้อมูลวันหยุดถึงแค่ ${last} (เหลือ ${Math.max(0, left)} เดือน)`, fix = 'เพิ่มปีถัดไปใน js/data/holidays.js ตามวิธีและแหล่งใน docs/split/calendar.md แล้วให้เจ้าของดูรายการก่อน';
  if (process.env.GITHUB_ACTIONS === 'true') console.log(`::warning title=${msg}::${fix}`);
  console.log(`\n⚠️ ${msg} · ${fix}`);
}
