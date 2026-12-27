// บันทึกว่า reviewer อิสระ (ไม่เห็นบทสนทนา) ตรวจงานใน branch นี้แล้ว: node tools/review-done.js <commit ที่ reviewer ตรวจ> "<ผล เช่น ต้องแก้ 2 ควรแก้ 5 แก้ครบแล้ว>"
// tools/hooks/approval-gate.js อ่านก่อน merge PR ที่มีโค้ด: ต้องมีบันทึกของ commit บนสุดของ PR ไม่งั้นให้เจ้าของกดอนุญาต
// แก้ต่อหลัง reviewer ตรวจ ต้องบันทึกใหม่ · บอกไฟล์โค้ดที่เปลี่ยนไปจากที่ reviewer เห็น hook จะขออนุญาตเจ้าของก่อน merge จนกว่าจะให้ตรวจซ้ำ
const { spawnSync } = require('child_process'), { writeJSON, REVIEW } = require('./fingerprint.js');
const git = (...a) => { const r = spawnSync('git', a, { encoding: 'utf8' }); return r.status === 0 ? r.stdout.trim() : null; }, stop = m => { console.error(m); process.exit(2); };
const [ref, result] = process.argv.slice(2); if (!ref || !(result || '').trim()) stop('ใช้: node tools/review-done.js <commit ที่ reviewer ตรวจ> "<ผลการตรวจ>"');
const seen = git('rev-parse', '-q', '--verify', ref + '^{commit}'), head = git('rev-parse', 'HEAD'), top = require('path').dirname(git('rev-parse', '--path-format=absolute', '--git-common-dir') || '.');   // รันใน worktree ก็เก็บที่ repo หลัก (hook อ่านที่นั่น)
if (!seen || git('merge-base', '--is-ancestor', seen, head) === null) stop(`commit ${ref} ไม่อยู่ใน branch นี้`);
// งานของ branch เองในไฟล์หนึ่ง = บรรทัดที่ต่างจากจุดที่แยกจาก main (ไม่นับเลขบรรทัดและเลข VERSION) · รวม main หรือขึ้นเลขรุ่นหลังตรวจจึงไม่ใช่โค้ดใหม่
const own = (at, f) => { const from = git('merge-base', 'origin/main', at); return from && git('diff', '-U0', from, at, '--', f).split('\n').filter(l => /^[-+]/.test(l) && !/^(---|\+\+\+) /.test(l)).join('\n').replace(/(const VERSION = 'v)\d+/g, '$1'); };
const later = git('-c', 'core.quotePath=false', 'diff', '--name-only', seen, head).split('\n').filter(f => f && !f.endsWith('.md') && (own(seen, f) === null || own(seen, f) !== own(head, f)));
writeJSON(top, REVIEW, { head, seen, result: result.trim(), later, at: new Date().toISOString() });
console.log(`✓ บันทึกผล reviewer ของ ${head.slice(0, 7)}: ${result.trim()}` + (later.length ? `\n⚠️ โค้ดที่เปลี่ยนหลัง reviewer ตรวจ (${seen.slice(0, 7)}): ${later.join(' ')}` : ''));
