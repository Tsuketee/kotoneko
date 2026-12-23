// Hook ของ Claude Code (UserPromptSubmit · .claude/settings.json): จำข้อความล่าสุดของเจ้าของ และลายนิ้วมือของโค้ด/ข้อมูลตอนเริ่ม turn
// ไว้ที่ test-results/turn-start.json ให้ approval-gate.js และ stop-check.js ใช้ · ไม่บล็อกอะไร
// เจ้าของพิมพ์ว่าจะย้าย/จบ session: ส่งคำสั่งเรียก skill session-wrapup เข้าบทสนทนา (ข้อความที่ขึ้นต้นด้วยแท็กเป็นของระบบ ไม่ใช่เจ้าของพิมพ์)
const fs = require('fs'), path = require('path');
const { fingerprint, writeJSON, TURN } = require('../fingerprint.js');
const { isUi } = require('./gate-rules.js');
const ROOT = process.env.CLAUDE_PROJECT_DIR || path.join(__dirname, '..', '..');
const readInput = () => { try { return JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { return {}; } };
const input = readInput();
writeJSON(ROOT, TURN, { prompt: String(input.prompt || ''), hash: fingerprint(ROOT).hash, data: fingerprint(ROOT, 'js/data/').hash, ui: fingerprint(ROOT, isUi).hash, at: new Date().toISOString() });
const WRAP = /(ย้าย|ก่อนจบ)\s*(session|เซสชัน)/i, prompt = String(input.prompt || '').trim();
if (WRAP.test(prompt) && !/^(<|\/session-wrapup)/.test(prompt))
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: 'เจ้าของบอกว่าจะย้ายหรือจบ session: เรียก skill session-wrapup แล้วทำตามทุกขั้นก่อนตอบ' } }));
