// Hook ของ Claude Code (Stop · .claude/settings.json) ตรวจก่อนจบ turn ทีละข้อ ข้อแรกที่ไม่ผ่านจะบล็อก ({"decision":"block","reason":...})
//  1. โค้ดเปลี่ยนหลัง `npm run check` ครั้งล่าสุด (test-results/check-stamp.json) และไม่ใช่โค้ดตอนเริ่ม session (session-base.json) → ต้องรัน check
//  2. ข้อความล่าสุดของเจ้าของบอกให้เสนอก่อน/ยังไม่ต้องแก้ แต่โค้ดเปลี่ยนใน turn นี้ (turn-start.json · prompt-start.js)
//  3. js/data/ เปลี่ยนใน turn นี้ แต่ข้อความล่าสุดของเจ้าของไม่ได้อนุมัติให้แก้ข้อมูล
//  4. โค้ดเปลี่ยนใน turn นี้ แต่ข้อความสุดท้าย (last_assistant_message) ไม่มีผล test (gate-rules.js EVIDENCE)
//  5. ไฟล์หน้าจอ (js/ นอก js/data/ และ css/) เปลี่ยนใน turn นี้ แต่ข้อความสุดท้ายไม่อ้างภาพใน test-results/ (gate-rules.js SHOT) และไม่ได้ส่งภาพให้เจ้าของ (SendUserFile ใน transcript หลังข้อความล่าสุดของเจ้าของ)
//  6. log ของ test (test-results/*/*.console.log) มี JavaScript error ของหน้า ([pN pageerror]) → ต้องเป็น 0 (skill verify-app ขั้น 4)
//  7. โค้ดเปลี่ยนใน turn นี้ แต่ข้อความสุดท้ายไม่บอกว่าอะไรยังไม่ได้ทดสอบ (gate-rules.js UNTESTED)
//  8. แก้ docs/HANDOFF.md ใน session นี้แต่ไม่ได้แก้ docs/corrections-log.md (ท้าย session ต้องสรุปเรื่องที่ต้องบอกซ้ำ · skill session-wrapup)
//  9. turn นี้เปิด PR (gate-rules.js opensPR) แต่ข้อความสุดท้ายไม่ได้เสนอรายการรออนุมัติ ("อนุมัติข้อไหน" หรือ "ไม่มีรายการใหม่ให้อนุมัติ" พร้อมครบ 4 หัวข้อ) และไม่ได้แก้ docs/corrections-log.md ตามรายการที่เสนอไว้หลัง PR ก่อนหน้า · ยกเว้น PR ที่ต่างจาก origin/main แค่ไฟล์ .md
//     corrections-log "ก่อนจบ session" 6 ครั้ง: hook ข้อ 8 ทำงานตอนแก้ HANDOFF ซึ่งเกิดก่อนงานจบ เจ้าของต้องพิมพ์ขอสรุปเองหลังเปิด PR (2026-12-08)
// 10. ข้อความสุดท้ายมีแค่ "No response requested." (gate-rules.js SILENT) → ต้องรายงานผลหรือทำต่อ (2026-12-18 · 2026-12-27 งานเบื้องหลังจบแล้วเจ้าของไม่ได้ผล)
// ถ้าถูกบล็อกไปแล้วรอบหนึ่ง (stop_hook_active) จะปล่อยให้จบ แต่แจ้งเจ้าของทาง systemMessage แทน (กันวนไม่รู้จบ)
// ทดสอบ: node tests/hooks.js
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { fingerprint, readJSON, STAMP, BASE, TURN, noteHashes } = require('../fingerprint.js');
const { noEdit, dataAllowed, askAnswers, isUi, EVIDENCE, SHOT, UNTESTED, SILENT, opensPR } = require('./gate-rules.js');
const ROOT = process.env.CLAUDE_PROJECT_DIR || path.join(__dirname, '..', '..');

const readInput = () => { try { return JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { return {}; } };
const input = readInput();
// ส่งภาพให้เจ้าของแล้วหรือยัง: หา SendUserFile ที่มีไฟล์ภาพ ย้อนจากท้าย transcript จนถึงข้อความล่าสุดของเจ้าของ
const sentImage = file => {
  let rows;
  try { rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return {}; } }); } catch { return false; }
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i], c = r.message && r.message.content;
    if (r.type === 'user' && !r.isMeta && (typeof c === 'string' || (Array.isArray(c) && !c.some(x => x.type === 'tool_result')))) return false;
    if (r.type === 'assistant' && Array.isArray(c) && c.some(x => x.type === 'tool_use' && x.name === 'SendUserFile' && ((x.input || {}).files || []).some(f => /\.(png|jpe?g|webp)$/i.test(f)))) return true;
  }
  return false;
};

// turn นี้เปิด PR แล้วยังไม่ได้สรุปท้าย session: หา tool_use เปิด PR ย้อนจากท้าย transcript จนถึงข้อความล่าสุดของเจ้าของ แตะ corrections-log หลังจากนั้นนับว่าสรุปแล้วเฉพาะเมื่อเคยเสนอรายการให้เจ้าของ (แก้จุดชนตอนดึง main ไม่นับ · PR #77)
const headOf = ({ head, file }) => {
  if (!head && file) try { head = String(JSON.parse(fs.readFileSync(path.resolve(ROOT, file), 'utf8')).head || ''); } catch { head = ''; }
  return head.replace(/^[^:]+:/, '');
};
// branch ที่ต่างจาก origin/main แค่ไฟล์ .md · merge แล้ว (ไม่ต่างจาก main) = ดูไฟล์ที่ merge commit ของ branch นั้นนำเข้า main · หา branch ไม่เจอหรือไม่มีไฟล์ต่าง = ไม่ใช่
const docsOnly = head => {
  const git = (...a) => { const r = spawnSync('git', a, { cwd: ROOT, encoding: 'utf8' }); return r.status === 0 ? r.stdout.split('\n').filter(Boolean) : []; };
  const [tip] = git('rev-parse', '--verify', '--quiet', `refs/remotes/origin/${head}`); if (!tip) return false;
  const diff = range => git('diff', '--name-only', '--no-renames', range, '--'), open = diff(`origin/main...${tip}`);
  const merge = open.length ? '' : git('log', '--first-parent', '--merges', '-50', '--format=%H %P', 'origin/main').map(l => l.split(' ')).find(p => p.slice(2).includes(tip));
  const files = merge ? diff(`${merge[1]}..${merge[0]}`) : open;
  return files.length > 0 && files.every(f => f.replace(/"$/, '').endsWith('.md'));
};
const LISTED = /อนุมัติข้อไหน/;
// สรุปครบ 4 หัวข้อแล้วไม่มีเรื่องใหม่: จบได้โดยไม่ต้องเสนอรายการ (B5 2026-12-27)
// ประโยคที่อยู่ในเครื่องหมายคำพูดหรือ backtick = แค่อ้างข้อความของ hook หรืออธิบายกฎ ไม่นับ
const NOTHING_NEW = t => typeof t === 'string' && /(^|[^"“`'])ไม่มีรายการใหม่ให้อนุมัติ(?!["”`'])/.test(t) && ['corrections-log', 'กฎอัตโนมัติ', 'SKILL', 'CLAUDE.md'].every(w => t.includes(w));
const prWithoutWrapup = file => {
  let rows;
  try { rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return {}; } }); } catch { return false; }
  const owner = r => { const c = r.message && r.message.content; return r.type === 'user' && !r.isMeta && (typeof c === 'string' || (Array.isArray(c) && !c.some(x => x.type === 'tool_result'))); };
  const start = rows.findLastIndex(owner);
  let listed = false, need = false; // listed = เสนอรายการให้เจ้าของแล้วหลังเปิด PR ครั้งก่อน · need = PR ของ turn นี้ยังไม่ได้สรุป
  const seen = new Set(); // branch ที่เปิด PR แล้วใน turn นี้และยังไม่ได้สรุป · เปิดซ้ำ = ต้องสรุป
  rows.forEach((r, i) => {
    const c = r.message && r.message.content;
    if (r.type !== 'assistant' || !Array.isArray(c)) return;
    for (const x of c) {
      if (x.type === 'text' && LISTED.test(x.text)) { listed = true; need = false; seen.clear(); }
      else if (x.type === 'text' && NOTHING_NEW(x.text)) { need = false; seen.clear(); }
      if (x.type !== 'tool_use') continue;
      const command = (x.input || {}).command || '';
      const prs = x.name === 'Bash' ? opensPR(command) : [];
      if (prs.length) { if (i < start) listed = false; else for (const h of prs.map(headOf)) { if (seen.has(h) || !docsOnly(h)) need = true; seen.add(h); } }
      else if (listed && /corrections-log\.md/.test(JSON.stringify(x.input || {}))) { need = false; seen.clear(); }
    }
  });
  return need;
};

// JavaScript error ของหน้าใน log ของ test ครั้งล่าสุด
const ls = d => { try { return fs.readdirSync(d); } catch { return []; } };
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const pageErrors = () => {
  const out = [], dir = path.join(ROOT, 'test-results');
  for (const d of ls(dir)) for (const f of ls(path.join(dir, d)).filter(f => f.endsWith('.console.log'))) {
    if (/\[p\d+ pageerror\]/.test(read(path.join(dir, d, f)))) out.push(`test-results/${d}/${f}`);
  }
  return out;
};
const now = fingerprint(ROOT).hash;
const stamp = readJSON(ROOT, STAMP), base = readJSON(ROOT, BASE), turn = readJSON(ROOT, TURN);
const problems = [];

if (!((stamp && stamp.hash === now) || (base && base.hash === now))) {
  const last = stamp ? `ครั้งล่าสุดรันเมื่อ ${stamp.at} (${stamp.passed ? 'ผ่านทุกขั้น' : 'ไม่ผ่าน: ' + stamp.failed.join(' ')}) แต่โค้ดเปลี่ยนหลังจากนั้น` : 'ยังไม่เคยรันใน session นี้';
  problems.push(`โค้ดเปลี่ยนแต่ยังไม่ได้รัน npm run check กับโค้ดชุดนี้ (${last}) · รัน npm run check ให้ครบทุกขั้น แล้วรายงานตารางผลให้เจ้าของก่อนจบ ห้ามบอกว่าเสร็จถ้ามีขั้นที่ไม่ผ่าน`);
} else if (turn) {
  const changed = turn.hash !== now, dataChanged = turn.data !== fingerprint(ROOT, 'js/data/').hash;
  if (changed && noEdit(turn.prompt))
    problems.push('ข้อความล่าสุดของเจ้าของบอกให้เสนอก่อน/ยังไม่ต้องแก้ แต่ไฟล์เปลี่ยนใน turn นี้ · บอกเจ้าของตรงๆ ว่าแก้ไฟล์ไหนไป แล้วถามว่าจะเก็บหรือย้อนกลับ');
  else if (dataChanged && !dataAllowed(turn.prompt, askAnswers(input.transcript_path)))
    problems.push('ข้อมูลใน js/data/ เปลี่ยนใน turn นี้ แต่ข้อความล่าสุดของเจ้าของไม่ได้อนุมัติให้แก้ข้อมูล · บอกเจ้าของว่าแก้รายการไหน และอ้างคำอนุมัติของเจ้าของ (ห้ามแต่งคำอ่าน/ความหมายเอง)');
  else if (changed && typeof input.last_assistant_message === 'string' && !EVIDENCE.test(input.last_assistant_message))
    problems.push('โค้ดเปลี่ยนใน turn นี้ แต่ข้อความสุดท้ายไม่มีผล test · แนบบรรทัดสรุปจริง (เช่น `ผ่านทั้งหมด 60 ข้อ` หรือตารางขั้นของ npm run check) ตาม Definition of Done');
  else if (turn.ui && turn.ui !== fingerprint(ROOT, isUi).hash && typeof input.last_assistant_message === 'string' && !SHOT.test(input.last_assistant_message) && !sentImage(input.transcript_path))
    problems.push('แก้หน้าจอ (js/ หรือ css/) ใน turn นี้ แต่ข้อความสุดท้ายไม่มีภาพหน้าจอ · เปิดภาพใน test-results/ ด้วย Read แล้วอ้างชื่อไฟล์ (เช่น `test-results/e2e/09-shop-end-p1.png`) หรือส่งภาพให้เจ้าของด้วย SendUserFile ตาม Definition of Done');
  else if (pageErrors().length)
    problems.push('log ของ test มี JavaScript error ของหน้า: ' + pageErrors().join(' ') + ' · ต้องเป็น 0 ทุกครั้ง แก้ต้นเหตุแล้วรัน npm run check ใหม่ (skill verify-app ขั้น 4)');
  else if (changed && typeof input.last_assistant_message === 'string' && !UNTESTED.test(input.last_assistant_message))
    problems.push('โค้ดเปลี่ยนใน turn นี้ แต่ข้อความสุดท้ายไม่บอกว่าอะไรยังไม่ได้ทดสอบ · เพิ่มหัวข้อ "ยังไม่ได้ทดสอบ" (เช่น iPad Safari จริง) ตาม Definition of Done ใน CLAUDE.md');
}
if (base && base.notes) {
  const n = noteHashes(ROOT);
  if (n['docs/HANDOFF.md'] !== base.notes['docs/HANDOFF.md'] && n['docs/corrections-log.md'] === base.notes['docs/corrections-log.md'])
    problems.push('แก้ docs/HANDOFF.md (ส่งต่องานท้าย session) แต่ยังไม่ได้เพิ่มเรื่องที่ต้องบอกซ้ำใน session นี้ลง docs/corrections-log.md · ใช้ skill /session-wrapup (สรุป corrections-log → เสนอกฎอัตโนมัติ → เสนอแก้ SKILL → เสนอลบบรรทัด CLAUDE.md → รออนุมัติ)');}

if (input.transcript_path && !LISTED.test(String(input.last_assistant_message || '')) && !NOTHING_NEW(String(input.last_assistant_message || '')) && prWithoutWrapup(input.transcript_path))
  problems.push('turn นี้เปิด PR แล้ว แต่ยังไม่ได้สรุปท้าย session · ใช้ skill /session-wrapup (สรุป corrections-log → เสนอกฎอัตโนมัติ → เสนอแก้ SKILL → เสนอลบบรรทัด CLAUDE.md) แล้วแสดงเป็นรายการให้เจ้าของอนุมัติ · ไม่มีเรื่องใหม่: เขียน "ไม่มีรายการใหม่ให้อนุมัติ" (ไม่ใส่เครื่องหมายคำพูด) พร้อมบอกผลครบทั้ง 4 หัวข้อ');

if (SILENT.test(String(input.last_assistant_message || '')))
  problems.push('ข้อความสุดท้ายมีแค่ "No response requested." เจ้าของไม่เห็นผลของงานที่เพิ่งจบ · รายงานผลจริงเป็นภาษาไทย (งานเบื้องหลังผ่านหรือไม่ผ่าน และทำอะไรต่อ) หรือทำงานที่ค้างต่อเลย');

if (!problems.length) process.exit(0);
if (input.stop_hook_active) {
  process.stdout.write(JSON.stringify({ systemMessage: '⚠️ ' + problems.join(' · ') }));
  process.exit(0);
}
process.stdout.write(JSON.stringify({ decision: 'block', reason: problems.join('\n') }));
