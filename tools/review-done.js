// บันทึกว่า reviewer อิสระ (ไม่เห็นบทสนทนา) ตรวจงานใน branch นี้แล้ว: node tools/review-done.js <commit ที่ reviewer ตรวจ> "<ผล เช่น ต้องแก้ 2 ควรแก้ 5 แก้ครบแล้ว>"
// tools/hooks/approval-gate.js อ่านก่อน merge PR ที่มีโค้ด: ต้องมีบันทึกของ commit บนสุดของ PR ไม่งั้นให้เจ้าของกดอนุญาต
// แก้ต่อหลัง reviewer ตรวจ ต้องบันทึกใหม่ · บอกไฟล์โค้ดที่เปลี่ยนไปจากที่ reviewer เห็น hook จะขออนุญาตเจ้าของก่อน merge จนกว่าจะให้ตรวจซ้ำ
const { spawnSync } = require('child_process'), { writeJSON, REVIEW } = require('./fingerprint.js');
const run = (...a) => spawnSync('git', ['-c', 'core.quotePath=false', ...a], { encoding: 'utf8', maxBuffer: 256 << 20 }), git = (...a) => { const r = run(...a); return r.status === 0 ? r.stdout.trim() : null; }, stop = m => { console.error(m); process.exit(2); };
const [ref, result] = process.argv.slice(2); if (!ref || !(result || '').trim()) stop('ใช้: node tools/review-done.js <commit ที่ reviewer ตรวจ> "<ผลการตรวจ>"');
process.chdir(git('rev-parse', '--show-toplevel') || stop('ไม่ได้อยู่ใน repo'));
const seen = git('rev-parse', '-q', '--verify', ref + '^{commit}'), head = git('rev-parse', 'HEAD'), top = require('path').dirname(git('rev-parse', '--path-format=absolute', '--git-common-dir') || '.');   // รันใน worktree ก็เก็บที่ repo หลัก (hook อ่านที่นั่น)
if (!seen || git('merge-base', '--is-ancestor', seen, head) === null) stop(`commit ${ref} ไม่อยู่ใน branch นี้`);
// สิ่งที่ควรได้ถ้าหลังตรวจมีแค่การรวม main = ผล merge ของ commit ที่ตรวจกับ main ที่รวมเข้ามา · ไฟล์ที่ต่างจากนั้นคือโค้ดที่ reviewer ยังไม่เห็น (รวมที่แก้ชนเอง)
const base = git('merge-base', 'origin/main', head), tree = base && git('merge-base', '--is-ancestor', base, seen) === null ? run('merge-tree', '--write-tree', seen, base).stdout.split('\n')[0] : seen; if (!/^[0-9a-f]{40,}$/.test(tree)) stop('git merge-tree ใช้ไม่ได้ (ต้องเป็น git 2.38 ขึ้นไป)');
// sw.js: ขึ้นเลขรุ่นไม่นับ
const V = /^const VERSION = .*\n/m, sw = at => (run('show', at + ':sw.js').stdout || '').replace(/<{7} .*\n(const VERSION = .*\n)={7}\n(const VERSION = .*\n)>{7} .*\n/, '$1').replace(V, '');
const later = run('diff', '--name-only', '--no-renames', tree, head).stdout.split('\n').filter(f => f && !f.endsWith('.md') && !(f === 'sw.js' && sw(tree) === sw(head)));
writeJSON(top, REVIEW, { head, seen, result: result.trim(), later, at: new Date().toISOString() });
console.log(`✓ บันทึกผล reviewer ของ ${head.slice(0, 7)}: ${result.trim()}` + (later.length ? `\n⚠️ โค้ดที่เปลี่ยนหลัง reviewer ตรวจ (${seen.slice(0, 7)}): ${later.join(' ')}` : ''));
