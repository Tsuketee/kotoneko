// Hook ของ Claude Code (SessionStart · .claude/settings.json): จำลายนิ้วมือของโค้ดตอนเริ่ม session ไว้ใน test-results/session-base.json
// hook Stop (tools/hooks/stop-check.js) ใช้ค่านี้แยกว่าโค้ดเปลี่ยนใน session นี้หรือไม่
// notes = ลายนิ้วมือของไฟล์บันทึกท้าย session (ลายนิ้วมือหลักไม่นับ .md) · stop-check.js ใช้ดูว่าแก้ HANDOFF แล้วสรุป corrections-log ด้วยหรือยัง
const path = require('path');
const { fingerprint, writeJSON, BASE, noteHashes } = require('../fingerprint.js');
const ROOT = process.env.CLAUDE_PROJECT_DIR || path.join(__dirname, '..', '..');

writeJSON(ROOT, BASE, { ...fingerprint(ROOT), notes: noteHashes(ROOT), at: new Date().toISOString() });
