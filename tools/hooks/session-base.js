// Hook ของ Claude Code (SessionStart · .claude/settings.json): จำลายนิ้วมือของโค้ดตอนเริ่ม session ไว้ใน test-results/session-base.json
// source resume (กลับมาทำงานต่อใน session เดิม) ใช้ไฟล์เดิมถ้ามีอยู่แล้ว · startup จำใหม่ · test: node tests/hooks.js
// hook Stop (tools/hooks/stop-check.js) ใช้ค่านี้แยกว่าโค้ดเปลี่ยนใน session นี้หรือไม่
// notes = ลายนิ้วมือของไฟล์บันทึกท้าย session (ลายนิ้วมือหลักไม่นับ .md) · stop-check.js ใช้ดูว่าแก้ HANDOFF แล้วสรุป corrections-log ด้วยหรือยัง
const path = require('path');
const { fingerprint, writeJSON, BASE, noteHashes } = require('../fingerprint.js');
const ROOT = process.env.CLAUDE_PROJECT_DIR || path.join(__dirname, '..', '..');

const fs = require('fs');
const readSource = () => { try { return JSON.parse(fs.readFileSync(0, 'utf8') || '{}').source || ''; } catch { return ''; } };
const source = readSource();
if (!(source === 'resume' && fs.existsSync(path.join(ROOT, BASE))))
  writeJSON(ROOT, BASE, { ...fingerprint(ROOT), notes: noteHashes(ROOT), at: new Date().toISOString() });
