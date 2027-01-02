// ทดสอบ hook ของ Claude Code ใน repo git ชั่วคราว: node tests/hooks.js
// - Stop (tools/hooks/stop-check.js): ไม่ให้จบ turn ถ้าโค้ดเปลี่ยนหลัง npm run check ครั้งล่าสุด
// - SessionStart (tools/hooks/session-base.js): จำโค้ดตอนเริ่ม session
// - tools/check.js ที่รันแค่บางขั้นต้องไม่บันทึก check-stamp.json
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const { fingerprint, writeJSON, STAMP, BASE } = require('../tools/fingerprint.js');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-hooks-'));
// ไม่อ่านค่า git ของเครื่อง (ชื่อผู้ใช้ branch เริ่มต้น ฯลฯ) ผลจึงเหมือนกันทุกเครื่องและบน CI · ข้อที่ commit ต้องตั้งชื่อผู้ใช้เอง
const GITCFG = path.join(os.tmpdir(), path.basename(tmp) + '.gitconfig'); fs.writeFileSync(GITCFG, '[user]\n\tuseConfigOnly = true\n');
for (const k of ['GIT_AUTHOR_NAME', 'GIT_AUTHOR_EMAIL', 'GIT_COMMITTER_NAME', 'GIT_COMMITTER_EMAIL', 'EMAIL']) delete process.env[k];
Object.assign(process.env, { GIT_CONFIG_GLOBAL: GITCFG, GIT_CONFIG_NOSYSTEM: '1' });
const git = (...a) => execFileSync('git', a, { cwd: tmp, stdio: 'pipe' });
git('init', '-q');
fs.writeFileSync(path.join(tmp, '.gitignore'), 'node_modules/\n');
fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 1;\n');
fs.writeFileSync(path.join(tmp, 'README.md'), 'อ่านก่อน\n');
git('add', '.');

const hook = (file, input = {}) => {
  const r = spawnSync('node', [path.join(ROOT, 'tools/hooks', file)], { input: JSON.stringify(input), env: { ...process.env, CLAUDE_PROJECT_DIR: tmp }, encoding: 'utf8' });
  assert.strictEqual(r.status, 0, file + ' ต้อง exit 0: ' + r.stderr);
  return r.stdout.trim() ? JSON.parse(r.stdout) : null;
};
const stop = input => hook('stop-check.js', input);
const check = passed => writeJSON(tmp, STAMP, { ...fingerprint(tmp), at: 'ทดสอบ', passed, failed: passed ? [] : ['lint'] });
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };

test('ชุดทดสอบไม่อ่านค่า git ของเครื่อง: commit โดยไม่ตั้งชื่อผู้ใช้เองต้องล้มในทุกเครื่องเหมือนบน CI (B3 2026-12-27: test ผ่านในเครื่องแต่ล้มบน CI)', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-ident-')); execFileSync('git', ['init', '-q', d]); const c = spawnSync('git', ['commit', '-q', '--allow-empty', '-m', 'x'], { cwd: d, encoding: 'utf8' }); assert.notStrictEqual(c.status, 0, 'ใช้ชื่อผู้ใช้ git ของเครื่อง'); fs.rmSync(d, { recursive: true, force: true });
});
test('ไม่มีบันทึกอะไรเลยและยังไม่ได้แก้: บล็อก (ไม่รู้ว่าตรวจแล้วหรือยัง)', () => {
  assert.strictEqual(stop().decision, 'block');
});
test('เริ่ม session แล้วยังไม่ได้แก้อะไร: จบได้', () => {
  hook('session-base.js');
  assert(fs.existsSync(path.join(tmp, BASE)));
  assert.strictEqual(stop(), null);
});
test('แก้ไฟล์ .md อย่างเดียว: จบได้', () => {
  fs.appendFileSync(path.join(tmp, 'README.md'), 'เพิ่ม\n');
  assert.strictEqual(stop(), null);
});
test('แก้โค้ดแล้วยังไม่ได้รัน check: บล็อก และบอกให้รัน npm run check', () => {
  fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 2;\n');
  const r = stop();
  assert.strictEqual(r.decision, 'block');
  assert.match(r.reason, /npm run check/);
  assert.match(r.reason, /ยังไม่เคยรัน/);
});
test('ไฟล์ใหม่ที่ยังไม่ได้ git add ก็นับ', () => {
  check(true);
  fs.writeFileSync(path.join(tmp, 'new.js'), 'x\n');
  assert.strictEqual(stop().decision, 'block');
  fs.rmSync(path.join(tmp, 'new.js'));
  assert.strictEqual(stop(), null);
});
test('ไฟล์ใน .gitignore และ test-results/ ไม่นับ', () => {
  fs.mkdirSync(path.join(tmp, 'node_modules'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'node_modules/x.js'), 'x\n');
  fs.writeFileSync(path.join(tmp, 'test-results/shot.log'), 'x\n');
  assert.strictEqual(stop(), null);
});
test('รัน check แล้วไม่ผ่าน: จบได้ (ต้องรายงานว่าไม่ผ่านเอง) · แก้ต่อหลังจากนั้น: บล็อก และบอกผลครั้งล่าสุด', () => {
  check(false);
  assert.strictEqual(stop(), null);
  fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 3;\n');
  const r = stop();
  assert.strictEqual(r.decision, 'block');
  assert.match(r.reason, /ไม่ผ่าน: lint/);
});
test('ลบไฟล์ที่ git ติดตามอยู่: บล็อก', () => {
  check(true);
  fs.rmSync(path.join(tmp, 'app.js'));
  assert.strictEqual(stop().decision, 'block');
  fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 3;\n');
  assert.strictEqual(stop(), null);
});
test('ถูกบล็อกไปแล้วรอบหนึ่ง (stop_hook_active): ปล่อยให้จบแต่เตือนเจ้าของ ไม่วนไม่รู้จบ', () => {
  fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 4;\n');
  const r = stop({ stop_hook_active: true });
  assert.strictEqual(r.decision, undefined);
  assert.match(r.systemMessage, /ยังไม่ได้รัน npm run check/);
});
test('tools/check.js ที่รันแค่บางขั้นไม่บันทึก check-stamp.json', () => {
  fs.rmSync(path.join(tmp, STAMP));
  spawnSync('node', [path.join(ROOT, 'tools/check.js'), 'unit'], { cwd: tmp, encoding: 'utf8' });
  assert(!fs.existsSync(path.join(tmp, STAMP)));
});
const PASS = path.join(tmp, '..', path.basename(tmp) + '-bin'); fs.mkdirSync(PASS); for (const c of ['node', 'npx', 'npm']) fs.writeFileSync(path.join(PASS, c), '#!/bin/sh\nexit 0\n', { mode: 0o755 });
const checkFast = (args, cwd, env) => spawnSync(process.execPath, [path.join(ROOT, 'tools/check.js'), ...args], { cwd, encoding: 'utf8', timeout: 20000, env: { ...process.env, PATH: PASS + ':' + process.env.PATH, ...env } }); // ทุกขั้นผ่านทันที ไม่รันของจริงซ้อนกัน
test('tools/check.js รันครบทุกขั้นบันทึก check-stamp.json · E2E_PART=1/2 (e2e ครึ่งเดียว) ผ่านทุกขั้นก็ไม่บันทึก และบอกเหตุผล', () => {
  for (const [part, full] of [['', true], ['1/1', true], ['1/2', false]]) {
    fs.rmSync(path.join(tmp, STAMP), { force: true }); const r = checkFast([], tmp, { E2E_PART: part });
    assert.strictEqual(r.status, 0, r.stdout + r.stderr); assert.match(r.stdout, /ผ่านทั้งหมด \d\d ขั้น/); assert.strictEqual(fs.existsSync(path.join(tmp, STAMP)), full, 'E2E_PART=' + part); assert.strictEqual(/ไม่บันทึกว่าตรวจครบ/.test(r.stdout), !full);
  }
  fs.rmSync(path.join(tmp, STAMP), { force: true });
});

// ---------- ขอบเขตงาน · ข้อมูล · แนบหลักฐาน (prompt-start.js → approval-gate.js / stop-check.js) ----------
const { TURN } = require('../tools/fingerprint.js');
fs.mkdirSync(path.join(tmp, 'js/data'), { recursive: true }); fs.writeFileSync(path.join(tmp, 'js/data/k.js'), 'const K=1;\n');
const turnStart = prompt => hook('prompt-start.js', { prompt });
const gate = file => hook('approval-gate.js', { tool_name: 'Edit', tool_input: { file_path: path.join(tmp, file) } });
const asked = r => r && r.hookSpecificOutput && r.hookSpecificOutput.permissionDecision === 'ask';
test('UserPromptSubmit จำข้อความล่าสุดและลายนิ้วมือโค้ด/ข้อมูลตอนเริ่ม turn', () => {
  turnStart('ทำต่อเลย');
  const t = JSON.parse(fs.readFileSync(path.join(tmp, TURN), 'utf8'));
  assert.strictEqual(t.prompt, 'ทำต่อเลย'); assert.strictEqual(t.hash, fingerprint(tmp).hash); assert.strictEqual(t.data, fingerprint(tmp, 'js/data/').hash);
});
test('UserPromptSubmit: เจ้าของพิมพ์ "ย้าย session" หรือ "ก่อนจบ session" → ส่งคำสั่งเรียก session-wrapup เข้าบทสนทนา · ข้อความอื่น ข้อความของระบบ และ /session-wrapup ที่พิมพ์เอง → ไม่ส่ง', () => {
  for (const p of ['ก่อนจบ session ช่วยทำ 4 ข้อนี้', 'ผมจะย้าย session แล้ว', 'ย้ายsession', 'ก่อนจบ Session นี้', 'ก่อนจบเซสชัน']) {
    const r = turnStart(p), h = r && r.hookSpecificOutput; assert(h, 'ต้องส่งคำสั่ง: ' + p); assert.strictEqual(h.hookEventName, 'UserPromptSubmit'); assert.match(h.additionalContext, /session-wrapup/);
  }
  for (const p of ['ทำต่อเลย', 'session ใหม่ทำต่อได้เลย', '/session-wrapup ก่อนจบ session', '<task-notification>\nแถว "ก่อนจบ session"\n</task-notification>']) assert.strictEqual(turnStart(p), null, 'ต้องไม่ส่ง: ' + p);
});
test('ก่อนแก้ไฟล์: ข้อความบอกให้เสนอก่อน/ยังไม่ต้องแก้ → ขอให้เจ้าของอนุญาต (ask) · ข้อความปกติ → ไม่ตัดสิน', () => {
  turnStart('ทำต่อเลย'); assert.strictEqual(gate('app.js'), null);
  for (const p of ['เสนอแผนก่อน ยังไม่ต้องแก้', 'แสดงเป็นรายการให้ผมอนุมัติก่อนแก้', 'ยังไม่ต้องแก้นะ']) { turnStart(p); assert(asked(gate('app.js')), p); }
  fs.rmSync(path.join(tmp, TURN)); assert.strictEqual(gate('app.js'), null, 'ไม่มี turn-start = ไม่ตัดสิน');
});
test('ก่อนแก้ js/data/: ต้องมีคำอนุมัติ · "ยังไม่ต้องแก้ข้อมูล" ถามแค่ไฟล์ข้อมูล ไม่ถามไฟล์โค้ด', () => {
  turnStart('ทำต่อเลย'); assert(asked(gate('js/data/k.js')));
  turnStart('อนุมัติคำแปลทั้งหมด นำเข้าได้เลย'); assert.strictEqual(gate('js/data/k.js'), null);
  turnStart('ทำ validate:data ยังไม่ต้องแก้ข้อมูล ผมจะเลือกเอง'); assert(asked(gate('js/data/k.js'))); assert.strictEqual(gate('app.js'), null);
});
// ---------- ก่อนรันคำสั่งเชลล์ที่เขียนไฟล์ใน js/data/ (approval-gate.js · PreToolUse Bash) · เคยเกิด 2026-12-01: แก้ js/data/places.js ด้วย python ในเชลล์ หน้าต่างขออนุญาตไม่ขึ้น ----------
const dataBash = command => hook('approval-gate.js', { tool_name: 'Bash', tool_input: { command }, cwd: tmp });
const DATA_WRITE = ["sed -i 's/1/2/' js/data/k.js", 'echo "x" >> js/data/k.js', 'printf x > js/data/k.js', 'printf x | tee js/data/k.js', 'cp /tmp/x.js js/data/k.js',
  "python3 - <<'EOF'\np='js/data/k.js'; s=open(p).read()\nopen(p,'w').write(s)\nEOF", `node -e "require('fs').writeFileSync('js/data/k.js','x')"`];
const DATA_READ = ['cat js/data/k.js', 'grep -n K js/data/k.js', 'node --check js/data/k.js', 'sed -n 1,3p js/data/k.js', `python3 -c "print(open('js/data/k.js').read())"`, 'git diff --stat js/data/k.js'];
test('ก่อนรันคำสั่งเชลล์ที่เขียน js/data/ (sed -i · > · >> · tee · cp · python open(...,"w") · node writeFileSync) โดยข้อความล่าสุดไม่ได้อนุมัติ → ขอให้เจ้าของอนุญาต · คำสั่งที่อ่านอย่างเดียวไม่ถาม · มีคำอนุมัติไม่ถาม', () => {
  turnStart('ทำต่อเลย');
  for (const c of DATA_WRITE) { const r = dataBash(c); assert(asked(r), 'ต้องถาม: ' + c); assert.match(r.hookSpecificOutput.permissionDecisionReason, /js\/data/, c); }
  for (const c of DATA_READ) assert.strictEqual(dataBash(c), null, 'อ่านอย่างเดียว ไม่ต้องถาม: ' + c);
  turnStart('อนุมัติทั้งหมด ทำตามที่แนะนำเลย');
  for (const c of DATA_WRITE) assert.strictEqual(dataBash(c), null, 'มีคำอนุมัติแล้ว: ' + c);
});
// 2026-12-18 และ 2026-12-27: งานเบื้องหลังจบแล้ว AI ตอบแค่ "No response requested." เจ้าของไม่ได้ผลและต้องพิมพ์ "ทำงานต่อเลย" (corrections-log · B2)
test('ก่อนจบ turn: ข้อความสุดท้ายมีแค่ "No response requested." → บล็อก ให้รายงานผลหรือทำต่อ แม้โค้ดไม่เปลี่ยน · ถูกบล็อกแล้วรอบหนึ่ง → เตือนเจ้าของแทน · ข้อความรายงานที่อ้างประโยคนี้ → จบได้', () => {
  check(true); turnStart('ทำต่อเลย');
  for (const m of ['No response requested.', ' no response requested \n', '**No response requested.**']) { const r = stop({ last_assistant_message: m }); assert(r, 'ต้องบล็อก: ' + m); assert.strictEqual(r.decision, 'block', m); assert.match(r.reason, /รายงาน/); assert.match(r.reason, /ภาษาไทย/); }
  const w = stop({ last_assistant_message: 'No response requested.', stop_hook_active: true }); assert.strictEqual(w.decision, undefined); assert.match(w.systemMessage, /รายงาน/);
  for (const m of ['รอผล check อยู่ค่ะ', 'เคยตอบว่า "No response requested." แล้วแก้แล้วค่ะ']) assert.strictEqual(stop({ last_assistant_message: m }), null, m);
});
test('ก่อนจบ turn: บอกให้เสนอก่อนแต่ไฟล์เปลี่ยน (แม้แก้ผ่าน Bash) → บล็อก · ไม่เปลี่ยน → จบได้', () => {
  check(true); turnStart('เสนอแผนก่อน ยังไม่ต้องแก้'); assert.strictEqual(stop(), null);
  fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 10;\n'); check(true);
  const r = stop({ last_assistant_message: 'ผ่านทั้งหมด 3 ข้อ' }); assert.strictEqual(r.decision, 'block'); assert.match(r.reason, /เสนอก่อน/);
});
test('ก่อนจบ turn: js/data/ เปลี่ยนโดยไม่มีคำอนุมัติ → บล็อก · มีคำอนุมัติ → จบได้', () => {
  turnStart('ทำต่อเลย'); fs.writeFileSync(path.join(tmp, 'js/data/k.js'), 'const K=2;\n'); check(true);
  assert.match(stop({ last_assistant_message: 'ผ่านทั้งหมด 3 ข้อ' }).reason, /js\/data/);
  fs.writeFileSync(path.join(tmp, 'js/data/k.js'), 'const K=1;\n'); turnStart('อนุมัติ แก้ข้อมูลได้'); fs.writeFileSync(path.join(tmp, 'js/data/k.js'), 'const K=3;\n'); check(true);
  assert.strictEqual(stop({ last_assistant_message: 'ผ่านทั้งหมด 3 ข้อ · ยังไม่ได้ทดสอบ: iPad จริง' }), null);
});
test('ก่อนจบ turn: โค้ดเปลี่ยนแต่ข้อความสุดท้ายไม่มีผล test → บล็อก · มีบรรทัดสรุปหรือตารางขั้น → จบได้ · ไม่ส่งข้อความมา = ไม่ตรวจ', () => {
  turnStart('ทำต่อเลย'); fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 11;\n'); check(true);
  assert.match(stop({ last_assistant_message: 'เสร็จแล้วค่ะ' }).reason, /ผล test/);
  assert.strictEqual(stop({ last_assistant_message: '| e2e | ✅ ผ่าน | · ยังไม่ได้ทดสอบ: iPad จริง' }), null);
  assert.strictEqual(stop({ last_assistant_message: 'e2e ไม่ผ่าน 1/60 · ยังไม่ได้ทดสอบ: iPad จริง' }), null);
  assert.strictEqual(stop({}), null);
  const r = stop({ last_assistant_message: 'เสร็จแล้วค่ะ', stop_hook_active: true }); assert.strictEqual(r.decision, undefined); assert.match(r.systemMessage, /ผล test/);
});
const EV = 'ผ่านทั้งหมด 3 ข้อ · ยังไม่ได้ทดสอบ: iPad จริง';
const transcript = rows => { const f = path.join(os.tmpdir(), 'kn-tr-' + process.pid + '.jsonl'); fs.writeFileSync(f, rows.map(r => JSON.stringify(r)).join('\n') + '\n'); return f; };
const prompt = text => ({ type: 'user', message: { role: 'user', content: text } });
const sent = files => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'SendUserFile', input: { files } }] } });
const toolResult = { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'ok' }] } };
// session-wrapup B3 (2026-12-10): เจ้าของพิมพ์ "อนุมัต" (ขาดสระ) และอนุมัติผ่านหน้าต่างคำถาม (AskUserQuestion) ใน turn เดียวกัน hook มองไม่เห็นจึงบล็อกผิด
const answered = text => ({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: 'Your questions have been answered: ' + text }] } });
test('คำอนุมัติแก้ข้อมูล: รับ "อนุมัต" ที่พิมพ์ขาดสระ · คำตอบในหน้าต่างคำถาม (ใช้ตามนี้ / อนุมัติ) ของ turn นี้นับเป็นคำอนุมัติ · คำตอบของ turn ก่อนไม่นับ · ไม่มีคำอนุมัติยังบล็อก', () => {
  turnStart('อนุมัต ทั้งหมด'); fs.writeFileSync(path.join(tmp, 'js/data/k.js'), 'const K=5;\n'); check(true);
  assert.strictEqual(stop({ last_assistant_message: 'ผ่านทั้งหมด 3 ข้อ · ยังไม่ได้ทดสอบ: iPad จริง' }), null, 'อนุมัต (ขาดสระ)');
  assert.strictEqual(gate('js/data/k.js'), null);
  turnStart('เลือก ข'); fs.writeFileSync(path.join(tmp, 'js/data/k.js'), 'const K=6;\n'); check(true);
  const now = transcript([prompt('เลือก ข'), answered('"ประโยคใช้ได้ไหม?"="ใช้ตามนี้ + หมุนตามฤดู (แนะนำ)"')]);
  assert.strictEqual(stop({ last_assistant_message: 'ผ่านทั้งหมด 3 ข้อ · ยังไม่ได้ทดสอบ: iPad จริง', transcript_path: now }), null, 'ตอบในหน้าต่างคำถามว่าใช้ตามนี้');
  assert.strictEqual(hook('approval-gate.js', { tool_name: 'Edit', tool_input: { file_path: path.join(tmp, 'js/data/k.js') }, transcript_path: now }), null);
  const old = transcript([answered('"ประโยคใช้ได้ไหม?"="ใช้ตามนี้"'), prompt('เลือก ข')]);
  assert.match(stop({ last_assistant_message: 'ผ่านทั้งหมด 3 ข้อ', transcript_path: old }).reason, /js\/data/, 'คำตอบก่อนข้อความล่าสุดไม่นับ');
  const other = transcript([prompt('เลือก ข'), answered('"ทำเมืองไหนก่อน?"="โตเกียว (แนะนำ)"')]);
  assert.match(stop({ last_assistant_message: 'ผ่านทั้งหมด 3 ข้อ', transcript_path: other }).reason, /js\/data/, 'ตอบคำถามอื่นที่ไม่ได้อนุมัติไม่นับ');
  assert(asked(gate('js/data/k.js')), 'ไม่มีคำอนุมัติ ยังถาม');
});
test('ก่อนจบ turn: แก้ css/ หรือ js/ (นอก js/data/) แต่ข้อความสุดท้ายไม่อ้างภาพใน test-results/ และไม่ได้ส่งภาพ → บล็อก · อ้างภาพแล้ว → จบได้', () => {
  fs.mkdirSync(path.join(tmp, 'css'), { recursive: true });
  turnStart('ทำต่อเลย'); fs.writeFileSync(path.join(tmp, 'css/a.css'), 'a{}\n'); check(true);
  const r = stop({ last_assistant_message: EV }); assert.strictEqual(r.decision, 'block'); assert.match(r.reason, /ภาพหน้าจอ/); assert.match(r.reason, /test-results\//);
  assert.strictEqual(stop({ last_assistant_message: EV + ' · ภาพ `test-results/e2e/09-shop-end-p1.png`' }), null);
  assert.match(stop({ last_assistant_message: EV + ' · ภาพ shot.png' }).reason, /ภาพหน้าจอ/, 'ต้องเป็นภาพใน test-results/');
  turnStart('ทำต่อเลย'); fs.writeFileSync(path.join(tmp, 'js/ui.js'), 'let u = 1;\n'); check(true);
  assert.match(stop({ last_assistant_message: EV }).reason, /ภาพหน้าจอ/);
  const w = stop({ last_assistant_message: EV, stop_hook_active: true }); assert.strictEqual(w.decision, undefined); assert.match(w.systemMessage, /ภาพหน้าจอ/);
});
test('ก่อนจบ turn: ส่งภาพให้เจ้าของ (SendUserFile) หลังข้อความล่าสุดของเจ้าของ = มีภาพแล้ว · ส่งก่อนข้อความล่าสุด หรือส่งไฟล์ที่ไม่ใช่ภาพ = ยังไม่มี', () => {
  turnStart('ทำต่อเลย'); fs.writeFileSync(path.join(tmp, 'js/ui.js'), 'let u = 2;\n'); check(true);
  assert.strictEqual(stop({ last_assistant_message: EV, transcript_path: transcript([prompt('ทำต่อเลย'), toolResult, sent(['test-results/flows/09-shop-end-p1.png'])]) }), null);
  assert.match(stop({ last_assistant_message: EV, transcript_path: transcript([sent(['a.png']), prompt('ทำต่อเลย'), toolResult]) }).reason, /ภาพหน้าจอ/);
  assert.match(stop({ last_assistant_message: EV, transcript_path: transcript([prompt('ทำต่อเลย'), sent(['report.md'])]) }).reason, /ภาพหน้าจอ/);
  assert.match(stop({ last_assistant_message: EV, transcript_path: path.join(tmp, 'ไม่มีไฟล์.jsonl') }).reason, /ภาพหน้าจอ/);
});
test('ก่อนจบ turn: แก้ไฟล์ที่ไม่ใช่หน้าจอ (โค้ดนอก js/ css/ หรือ js/data/ ที่อนุมัติแล้ว) → ไม่ต้องมีภาพ · turn-start รุ่นเก่าที่ไม่มีลายนิ้วมือหน้าจอ → ไม่ตรวจภาพ', () => {
  turnStart('ทำต่อเลย'); fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 12;\n'); check(true);
  assert.strictEqual(stop({ last_assistant_message: EV }), null);
  turnStart('อนุมัติ แก้ข้อมูลได้'); fs.writeFileSync(path.join(tmp, 'js/data/k.js'), 'const K=4;\n'); check(true);
  assert.strictEqual(stop({ last_assistant_message: EV }), null);
  turnStart('ทำต่อเลย'); const t = JSON.parse(fs.readFileSync(path.join(tmp, TURN), 'utf8')); delete t.ui; fs.writeFileSync(path.join(tmp, TURN), JSON.stringify(t));
  fs.writeFileSync(path.join(tmp, 'css/a.css'), 'b{}\n'); check(true);
  assert.strictEqual(stop({ last_assistant_message: EV }), null);
});

// ---------- ก่อนจบ session · บอกสิ่งที่ยังไม่ได้ทดสอบ · JavaScript error ใน log (corrections-log 2026-11-29 B1 D2) ----------
const UNT = ' · ยังไม่ได้ทดสอบ: iPad จริง';
test('ก่อนจบ turn: แก้โค้ดแต่ข้อความสุดท้ายไม่บอกว่าอะไรยังไม่ได้ทดสอบ → บล็อก · มีหัวข้อ "ยังไม่ได้ทดสอบ" → จบได้', () => {
  turnStart('ทำต่อเลย'); fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 21;\n'); check(true);
  assert.match(stop({ last_assistant_message: 'ผ่านทั้งหมด 3 ข้อ' }).reason, /ยังไม่ได้ทดสอบ/);
  assert.strictEqual(stop({ last_assistant_message: EV + UNT }), null);
  assert.strictEqual(stop({ last_assistant_message: EV + ' · ยังไม่ได้ทดสอบ (ไม่มี)' }), null);
});
test('ก่อนจบ turn: log ของ test มี JavaScript error ของหน้า ([pN pageerror]) → บล็อกและบอกไฟล์ · ไม่มี → จบได้', () => {
  turnStart('ทำต่อเลย'); fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 22;\n'); check(true);
  fs.mkdirSync(path.join(tmp, 'test-results/e2e'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'test-results/e2e/01-x.console.log'), '[p1 pageerror] TypeError: x is undefined\n');
  const r = stop({ last_assistant_message: EV + UNT }); assert.strictEqual(r.decision, 'block'); assert.match(r.reason, /JavaScript error/); assert.match(r.reason, /01-x\.console\.log/);
  fs.writeFileSync(path.join(tmp, 'test-results/e2e/01-x.console.log'), '[p1 warning] Service Worker registration blocked by Playwright\n');
  assert.strictEqual(stop({ last_assistant_message: EV + UNT }), null);
});
test('ก่อนจบ session: แก้ docs/HANDOFF.md แต่ไม่ได้แก้ docs/corrections-log.md → บล็อก บอกให้ใช้ /session-wrapup · แก้ทั้งคู่ → จบได้ · session-base รุ่นเก่าไม่มีค่าไฟล์บันทึก → ไม่ตรวจ', () => {
  fs.mkdirSync(path.join(tmp, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'docs/HANDOFF.md'), 'ส่งต่องาน\n'); fs.writeFileSync(path.join(tmp, 'docs/corrections-log.md'), '| แถว |\n');
  hook('session-base.js'); turnStart('จบ session'); check(true);
  fs.writeFileSync(path.join(tmp, 'docs/HANDOFF.md'), 'ส่งต่องาน รอบใหม่\n');
  const r = stop({ last_assistant_message: EV + UNT }); assert.strictEqual(r.decision, 'block'); assert.match(r.reason, /corrections-log/); assert.match(r.reason, /session-wrapup/);
  fs.writeFileSync(path.join(tmp, 'docs/corrections-log.md'), '| แถว | 2 |\n');
  assert.strictEqual(stop({ last_assistant_message: EV + UNT }), null);
  const b = JSON.parse(fs.readFileSync(path.join(tmp, BASE), 'utf8')); delete b.notes; fs.writeFileSync(path.join(tmp, BASE), JSON.stringify(b));
  fs.writeFileSync(path.join(tmp, 'docs/corrections-log.md'), '| แถว |\n'); fs.writeFileSync(path.join(tmp, 'docs/HANDOFF.md'), 'ส่งต่องาน รอบสาม\n');
  assert.strictEqual(stop({ last_assistant_message: EV + UNT }), null);
});
test('ก่อนจบ turn ที่เปิด PR: ยังไม่ได้สรุปท้าย session → บล็อก บอกให้ใช้ /session-wrapup · เสนอรายการรออนุมัติ หรือแก้ corrections-log ตามรายการที่เสนอแล้ว → จบได้ · แตะ corrections-log โดยไม่เคยเสนอรายการ → ยังบล็อก · ไม่ได้เปิด PR → ไม่ตรวจ', () => {
  hook('session-base.js'); turnStart('เปิด PR เลย'); check(true);
  const bashRow = command => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Bash', input: { command } }] } });
  const PR = 'gh api repos/Tsuketee/kotoneko/pulls -f title=x -f head=claude/b -f base=main -F body=@pr.md';
  const opened = transcript([prompt('เปิด PR เลย'), bashRow(PR), toolResult]);
  const r = stop({ last_assistant_message: 'เปิด PR #9 แล้วค่ะ', transcript_path: opened });
  assert.strictEqual(r && r.decision, 'block', 'เปิด PR แล้วยังไม่ได้สรุป'); assert.match(r.reason, /session-wrapup/);
  assert.strictEqual(stop({ last_assistant_message: 'เปิด PR แล้ว · A1 … อนุมัติข้อไหนบ้างคะ', transcript_path: opened }), null, 'เสนอรายการรออนุมัติ');
  const touch = [bashRow('git checkout --theirs docs/corrections-log.md && git add docs/corrections-log.md'), toolResult], say = text => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text }] } }), LIST = say('A1 … อนุมัติข้อไหนบ้างคะ');
  const end = rows => stop({ last_assistant_message: 'เปิด PR แล้ว', transcript_path: transcript(rows) });
  const merged = end([prompt('เปิด PR เลย'), bashRow(PR), toolResult, ...touch]); // แก้จุดชนตอนดึง main ไม่ใช่การสรุป (PR #77 2026-12-23)
  assert.strictEqual(merged && merged.decision, 'block', 'แตะ corrections-log หลังเปิด PR แต่ไม่เคยเสนอรายการ'); assert.match(merged.reason, /session-wrapup/);
  assert.strictEqual(end([prompt('จบ session'), LIST, prompt('อนุมัติทุกข้อ เปิด PR เลย'), bashRow(PR), toolResult, ...touch]), null, 'เสนอรายการแล้วเจ้าของอนุมัติ จึงแก้ corrections-log หลังเปิด PR');
  const again = end([prompt('จบ session'), LIST, prompt('อนุมัติ เปิด PR เลย'), bashRow(PR), toolResult, prompt('เปิด PR ถัดไป'), bashRow(PR), toolResult, ...touch]);
  assert.strictEqual(again && again.decision, 'block', 'รายการที่เสนอไว้เป็นของ PR ก่อนหน้า');
  const earlier = transcript([prompt('เปิด PR เลย'), bashRow(PR), toolResult, prompt('ขอบคุณ')]);
  assert.strictEqual(stop({ last_assistant_message: 'ยินดีค่ะ', transcript_path: earlier }), null, 'PR เปิดใน turn ก่อน');
  const other = transcript([prompt('ดู PR'), bashRow('gh api repos/Tsuketee/kotoneko/pulls/57 --jq .merged'), toolResult]);
  assert.strictEqual(stop({ last_assistant_message: 'merge แล้วค่ะ', transcript_path: other }), null, 'แค่อ่าน PR');
});
test('ก่อนจบ turn ที่เปิด PR: สรุปครบ 4 หัวข้อและบอกว่าไม่มีรายการใหม่ให้อนุมัติ → จบได้ · ขาดหัวข้อใดหัวข้อหนึ่ง หรือไม่บอกว่าไม่มีรายการ → ยังบล็อก · ไม่นับเป็นการเสนอรายการของ PR ถัดไป (B5 2026-12-27)', () => {
  hook('session-base.js'); turnStart('เปิด PR เลย'); check(true);
  const row = (...content) => ({ type: 'assistant', message: { role: 'assistant', content } }), run = command => row({ type: 'tool_use', name: 'Bash', input: { command } }), say = text => row({ type: 'text', text });
  const PR = run('gh api repos/Tsuketee/kotoneko/pulls -f title=x -f head=claude/b -f base=main -F body=@pr.md'), end = (last, ...rows) => stop({ last_assistant_message: last, transcript_path: transcript([prompt('เปิด PR เลย'), PR, toolResult, ...rows]) });
  const HEADS = ['corrections-log: ไม่บวกจำนวน', 'กฎอัตโนมัติ: ไม่มีแถวใหม่', 'SKILL.md: ไม่มี', 'CLAUDE.md: ไม่มีบรรทัดที่ลบได้'], NONE = 'ไม่มีรายการใหม่ให้อนุมัติ', full = [NONE, ...HEADS].join('\n');
  assert.strictEqual(end(full), null, 'ครบทุกหัวข้อ'); assert.strictEqual(end('ยินดีค่ะ', say(full)), null, 'สรุปไว้ในข้อความก่อนหน้าของ turn เดียวกัน'); assert.strictEqual(end(full.replace(NONE, '**' + NONE + '**')), null, 'ตัวหนา');
  const why = end('เปิด PR แล้ว').reason, skill = fs.readFileSync(path.join(ROOT, '.claude/skills/session-wrapup/SKILL.md'), 'utf8').split('\n').find(l => l.includes('(B5 ')); assert(skill);
  for (const q of [why, skill, `hook รับ "${NONE}" ถ้าครบ 4 หัวข้อ (corrections-log · กฎอัตโนมัติ · SKILL · CLAUDE.md)`]) { assert.strictEqual((end(q) || {}).decision, 'block', 'แค่อ้างข้อความ: ' + q.slice(0, 40)); assert.strictEqual((end('เปิด PR แล้วค่ะ', say(q)) || {}).decision, 'block', 'อ้างกลาง turn: ' + q.slice(0, 40)); }
  assert.strictEqual((end('เปิด PR แล้ว', row({ type: 'text' })) || {}).decision, 'block', 'transcript ไม่มีข้อความ ต้องไม่ล้ม');
  for (const h of [NONE, ...HEADS]) { const r = end([NONE, ...HEADS].filter(x => x !== h).join('\n')); assert.strictEqual(r && r.decision, 'block', 'ขาด: ' + h); }
  const next = stop({ last_assistant_message: 'เปิด PR แล้ว', transcript_path: transcript([prompt('เปิด PR เลย'), PR, toolResult, say(full), prompt('เปิด PR ถัดไป'), PR, toolResult, run('git add docs/corrections-log.md'), toolResult]) }); assert.strictEqual(next && next.decision, 'block', 'แตะ corrections-log โดยไม่เคยเสนอรายการ');
});
test('ก่อนจบ turn ที่เปิด PR: ข้อความตัวอย่างการเปิด PR ในไฟล์ที่กำลังแก้ (heredoc) หรือในเครื่องหมายคำพูด ไม่ใช่การเปิดจริง → ไม่บล็อก · เปิดจริงทุกรูปแบบยังบล็อก', () => {
  hook('session-base.js'); turnStart('แก้ hook'); check(true);
  const CMD = 'gh api repos/Tsuketee/kotoneko/pulls -f title=x -f head=claude/b -f base=main';
  const run = command => stop({ last_assistant_message: 'แก้แล้วค่ะ', transcript_path: transcript([prompt('แก้ hook'), { type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Bash', input: { command } }] } }, toolResult]) });
  for (const c of [`python3 - <<'E'\ns = "${CMD}"\nE\nnode tests/hooks.js`, `cat > a.md <<EOF\n${CMD}\nEOF`, `git commit -m "แก้ hook (${CMD})"`, `grep -n '${CMD}' tools/hooks/stop-check.js`, `# ${CMD}\nls`]) assert.strictEqual(run(c), null, 'ไม่ใช่การเปิดจริง: ' + c);
  for (const c of [CMD, `cd /home/user/kotoneko && ${CMD}`, `N=$(${CMD} --jq .number)`, `echo "PR $(${CMD} --jq .number)"`, `cat > pr.md <<'E'\nรายละเอียด\nE\n${CMD} -F body=@pr.md`, `bash -c '${CMD}'`, `bash <<'E'\n${CMD}\nE`, `gh api -X POST "repos/Tsuketee/kotoneko/pulls" -f title="ก (ข)" -f head=claude/b`, `echo "it's ok"; ${CMD}`]) assert.match((run(c) || {}).reason || '', /session-wrapup/, 'เปิดจริงต้องยังบล็อก: ' + c);
});
test('ก่อนจบ turn ที่เปิด PR: เปิดด้วยไฟล์ --input (แบบที่ใช้เปิด PR #86 #87) ตัวเลือกแบบยาว ขึ้นบรรทัดด้วย \\ หรือ gh pr create → บล็อก · อ่านรายการ PR แก้ PR merge หรือเขียนความเห็น → ไม่บล็อก', () => {
  hook('session-base.js'); turnStart('เปิด PR เลย'); check(true);
  const R = 'repos/Tsuketee/kotoneko', run = command => stop({ last_assistant_message: 'เรียบร้อยค่ะ', transcript_path: transcript([prompt('เปิด PR เลย'), { type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Bash', input: { command } }] } }, toolResult]) });
  for (const c of [`gh api -X POST ${R}/pulls --input /tmp/ไม่มี/pr.json --jq .number`, `cd /tmp && gh api ${R}/pulls --input=pr.json`, `gh api ${R}/pulls --input - <<'E'\n{"head":"claude/b"}\nE`, `gh api --method=POST ${R}/pulls \\\n  --raw-field title=x \\\n  --field head=claude/b`, `gh api -f head=claude/b "repos/$REPO/pulls"`, `gh pr create --title x --head claude/b`, `gh api ${R}/pulls?state=open; gh api -X POST ${R}/pulls --input pr.json 2>&1 | tail -1`]) assert.match((run(c) || {}).reason || '', /session-wrapup/, 'เปิด PR ต้องบล็อก: ' + c);
  for (const c of [`gh api "${R}/pulls?state=open&per_page=50"`, `gh api -X GET ${R}/pulls -f head=Tsuketee:claude/b -f state=all`, `gh api -X PATCH ${R}/pulls/9 --input body.json`, `gh api -X PUT ${R}/pulls/9/merge --input m.json`, `gh api -X POST ${R}/issues/9/comments --input c.json`, `gh api ${R}/pulls --jq '.[].number'; gh api -X POST ${R}/issues/9/comments --input c.json`, `gh api -X POST ${R}/issues/9/comments -f body="เปิดด้วย gh api ${R}/pulls --input pr.json"`, `gh pr list --head claude/b`]) assert.strictEqual(run(c), null, 'ไม่ใช่การเปิด PR: ' + c);
});
// repo ชั่วคราวที่มี origin/<branch> จริง: commit(ref, ไฟล์, parent, ฐานไฟล์) เริ่มจากไฟล์ของฐาน (ค่าเริ่มต้น parent แรก) · prs = ข้อความผลของ hook เมื่อ turn นี้เปิด PR ตามคำสั่งที่ให้มา
const prRepo = () => {
  const env = { ...process.env, GIT_INDEX_FILE: path.join(tmp, '.git/idx-pr'), GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' }, g = (a, input) => execFileSync('git', a, { cwd: tmp, env, input, encoding: 'utf8' }).trim();
  let clock = 1767225600; const refs = new Set(), set = (ref, c) => { refs.add(ref); g(['update-ref', 'refs/remotes/origin/' + ref, c]); return c; };
  const commit = (ref, files, parent, from) => { const P = [parent].flat().filter(Boolean); g(['read-tree', from || P[0] || '--empty']); for (const [f, t] of Object.entries(files)) t === null ? g(['update-index', '--force-remove', f]) : g(['update-index', '--add', '--cacheinfo', '100644,' + g(['hash-object', '-w', '--stdin'], t) + ',' + f]); env.GIT_COMMITTER_DATE = env.GIT_AUTHOR_DATE = (clock += 60) + ' +0000'; return set(ref, g(['commit-tree', g(['write-tree']), ...P.flatMap(p => ['-p', p]), '-m', 'x'])); };
  const run = head => `gh api repos/Tsuketee/kotoneko/pulls -f title=x -f head=${head} -f base=main`, bash = command => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Bash', input: { command } }] } });
  const prs = (...cmds) => { const r = stop({ last_assistant_message: 'เปิด PR แล้วค่ะ', transcript_path: transcript([prompt('เปิด PR เลย'), ...cmds.flatMap(c => typeof c === 'string' ? [bash(c), toolResult] : [c])]) }); return r ? r.reason || JSON.stringify(r) : ''; };
  const input = head => { const f = path.join(tmp, '.git/pr.json'); fs.writeFileSync(f, JSON.stringify({ title: 'x', head, base: 'main' })); return `gh api -X POST repos/Tsuketee/kotoneko/pulls --input ${f}`; };
  return { g, set, commit, run, prs, input, open: head => prs(run(head)), drop: () => { for (const r of refs) g(['update-ref', '-d', 'refs/remotes/origin/' + r]); } };
};
test('ก่อนจบ turn ที่เปิด PR: PR ที่ต่างจาก main แค่ไฟล์ .md → ไม่ต้องสรุปท้าย session ซ้ำ · มีโค้ดปน หรือหา branch ไม่เจอ → ยังบล็อก · merge เข้า main แล้วใน turn เดียวกันได้ผลเท่ากัน', () => {
  hook('session-base.js'); turnStart('เปิด PR เลย'); check(true);
  const { g, set, commit, open, input, prs, drop } = prRepo(), file = head => prs(input(head)), W = /session-wrapup/;
  const base = commit('main', { 'app.js': 'let a = 1;\n', 'docs/A.md': 'ก\n' }), docs = commit('claude/docs', { 'docs/A.md': 'ข\n', '.claude/skills/x/SKILL.md': 'ค\n' }, base), mix = commit('claude/mix', { 'docs/A.md': 'ง\n' }, commit('claude/mix', { 'app.js': 'let a = 2;\n' }, docs));
  for (const h of ['claude/docs', '"claude/docs"', 'Tsuketee:claude/docs']) assert.strictEqual(open(h), '', h + ' มีแต่ .md');
  for (const h of ['claude/mix', 'claude/none', '$BR']) assert.match(open(h), W, h + ' ยังต้องสรุป');
  assert.strictEqual(file('claude/docs'), '', '--input ที่ head มีแต่ .md'); assert.match(file('claude/mix'), W, '--input ที่ head มีโค้ดปน');
  const m1 = commit('main', {}, [base, docs], docs); assert.strictEqual(open('claude/docs'), '', 'PR เอกสารที่ merge แล้ว (PR #94)'); assert.strictEqual(file('claude/docs'), '', 'PR เอกสารที่ merge แล้ว เปิดด้วย --input');
  const m2 = commit('main', {}, [m1, mix], mix); assert.match(open('claude/mix'), W, 'PR ที่มีโค้ดและ merge แล้ว ยังต้องสรุป แม้ commit ท้ายของ branch เป็นเอกสาร'); assert.strictEqual(open('claude/docs'), '', 'PR เอกสารที่ merge แล้ว และ main มี PR โค้ด merge ตามมา');
  set('claude/same', g(['rev-parse', 'refs/remotes/origin/main'])); assert.match(open('claude/same'), W, 'branch ที่ไม่ต่างจาก main และไม่มี merge commit = ไม่รู้ว่ามีอะไร ยังต้องสรุป');
  set('claude/idle', base); assert.match(open('claude/idle'), W, 'branch ที่ยังไม่มีงาน อยู่ที่ main ก่อน PR เอกสารของ branch อื่น merge = ไม่รู้ว่ามีอะไร ยังต้องสรุป');
  const sync = commit('claude/sync', {}, [commit('claude/sync', { 'docs/B.md': 'ก\n' }, base), m2], m2), tip = commit('claude/sync', { 'docs/B.md': 'ก\n' }, sync); commit('main', {}, [m2, tip], tip); assert.strictEqual(open('claude/sync'), '', 'PR เอกสารที่รวม main (มีโค้ดของ PR อื่น) เข้ามาก่อน merge');
  drop();
});
test('ก่อนจบ turn ที่เปิด PR: PR โค้ดไม่หลุดเป็นเอกสารล้วน · branch เดียวเปิดสอง PR ใน turn เดียว · merge ชั้นในของ branch อื่น · เปลี่ยนชื่อ .js เป็น .md', () => {
  hook('session-base.js'); turnStart('เปิด PR เลย'); check(true);
  const { commit, run, input, open, prs, drop } = prRepo(), W = /session-wrapup/, say = text => ({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text }] } });
  const base = commit('main', { 'app.js': 'let a = 1;\n', 'docs/A.md': 'ก\n' }), code = commit('claude/re', { 'app.js': 'let a = 2;\n' }, base), m1 = commit('main', {}, [base, code], code), docs = commit('claude/re', { 'docs/A.md': 'ข\n' }, code), m2 = commit('main', {}, [m1, docs], docs);
  assert.strictEqual(open('claude/re'), '', 'PR เอกสารบน branch ที่เคยใช้กับ PR โค้ดใน turn ก่อน');
  assert.match(prs(run('claude/re'), run('claude/re')), W, 'PR โค้ดแล้ว PR เอกสารบน branch เดียวกันใน turn เดียว (แบบ PR #106 → #107)');
  assert.match(prs(run('claude/re'), input('claude/re')), W, 'branch เดียวกัน เปิดคนละรูปแบบคำสั่ง'); assert.match(prs(run('claude/re') + '; ' + run('Tsuketee:claude/re')), W, 'branch เดียวกัน เปิดในคำสั่งเดียว');
  assert.strictEqual(prs(run('claude/re'), say('A1 … อนุมัติข้อไหนบ้างคะ'), run('claude/re')), '', 'เสนอรายการหลัง PR โค้ดแล้ว จึงเปิด PR เอกสาร');
  const touch = 'sed -i s/1/2/ docs/corrections-log.md'; assert.strictEqual(prs(say('A1 … อนุมัติข้อไหนบ้างคะ'), prompt('อนุมัติ เปิด PR เลย'), run('claude/re'), touch, run('claude/re')), '', 'แก้ corrections-log ตามรายการที่อนุมัติแล้ว จึงเปิด PR เอกสารบน branch เดิม');
  const x1 = commit('claude/x', { 'x.js': 'let x;\n' }, m2), y1 = commit('claude/y', {}, [m2, x1], x1), x2 = commit('claude/x', { 'docs/X.md': 'ก\n' }, x1), m3 = commit('main', {}, [m2, x2], x2), y2 = commit('claude/y', {}, [y1, x2], x2); const m4 = commit('main', {}, [m3, y2], y2);
  assert.match(open('claude/x'), W, 'PR ที่มีโค้ด และ branch อื่นรวมส่วนเอกสารของมันเข้า main ตามมา');
  const ren = commit('claude/ren', { 'app.js': null, 'app.md': 'let a = 2;\n' }, m4); assert.match(open('claude/ren'), W, 'เปลี่ยนชื่อ .js เป็น .md ยังไม่ merge'); commit('main', {}, [m4, ren], ren); assert.match(open('claude/ren'), W, 'เปลี่ยนชื่อ .js เป็น .md merge แล้ว');
  drop();
});
test('เครื่องรีสตาร์ตแล้วกลับมาทำงานต่อ (SessionStart resume): ใช้จุดเริ่ม session เดิม ไม่ขอ /session-wrapup ซ้ำหลังสรุปไปแล้ว · เริ่ม session ใหม่ (startup) หรือยังไม่มีไฟล์ → จำใหม่', () => {
  fs.writeFileSync(path.join(tmp, 'docs/HANDOFF.md'), 'ส่งต่องาน\n'); fs.writeFileSync(path.join(tmp, 'docs/corrections-log.md'), '| แถว |\n');
  hook('session-base.js', { source: 'startup' }); turnStart('จบ session'); check(true);
  const b0 = fs.readFileSync(path.join(tmp, BASE), 'utf8');
  fs.writeFileSync(path.join(tmp, 'docs/HANDOFF.md'), 'ส่งต่องาน สรุปแล้ว\n'); fs.writeFileSync(path.join(tmp, 'docs/corrections-log.md'), '| แถว | 2 |\n');
  hook('session-base.js', { source: 'resume' });
  assert.strictEqual(fs.readFileSync(path.join(tmp, BASE), 'utf8'), b0, 'resume ต้องไม่ทับจุดเริ่ม session เดิม');
  fs.writeFileSync(path.join(tmp, 'docs/HANDOFF.md'), 'ส่งต่องาน จัดเอกสารต่อ\n');
  assert.strictEqual(stop({ last_assistant_message: EV + UNT }), null, 'สรุป corrections-log ไปแล้วใน session นี้ ไม่ต้องขอซ้ำ');
  hook('session-base.js', { source: 'startup' });
  assert.notStrictEqual(fs.readFileSync(path.join(tmp, BASE), 'utf8'), b0, 'startup ต้องจำใหม่');
  fs.rmSync(path.join(tmp, BASE));
  hook('session-base.js', { source: 'resume' });
  assert(fs.existsSync(path.join(tmp, BASE)), 'resume บนเครื่องที่ยังไม่มีไฟล์ต้องจำใหม่');
});
test('skill session-wrapup มีครบ 4 ขั้นที่เจ้าของสั่งท้าย session (corrections-log · กฎอัตโนมัติ · SKILL · CLAUDE.md) และรออนุมัติก่อนแก้', () => {
  const sk = fs.readFileSync(path.join(ROOT, '.claude/skills/session-wrapup/SKILL.md'), 'utf8');
  for (const w of ['corrections-log', '3 ครั้ง', 'SKILL.md', 'CLAUDE.md', 'อนุมัติ']) assert(sk.includes(w), 'SKILL.md ต้องมี ' + w);
});


// ---------- ก่อนรันคำสั่ง git ที่ทับไฟล์ในเครื่อง (approval-gate.js · PreToolUse Bash) · เคยเกิด 2026-11-24: git stash + git checkout <sha> -- . ไฟล์ในเครื่องถูกแทนด้วยไฟล์รุ่นเก่า ----------
const repo = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-git-')); const g = (...a) => execFileSync('git', a, { cwd: d, stdio: 'pipe' }); g('init', '-q'); fs.writeFileSync(path.join(d, 'a.js'), '1\n'); g('add', '.'); g('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'base'); return d; };
const gDirty = repo(), gClean = repo();
const bash = (command, cwd = gClean) => hook('approval-gate.js', { tool_name: 'Bash', tool_input: { command }, cwd });
const askedWhy = r => asked(r) && r.hookSpecificOutput.permissionDecisionReason;
test('ก่อนรัน git ที่ทับไฟล์ในเครื่อง (checkout <ref> -- . · checkout -- <ไฟล์> · checkout -f · reset --hard · restore · clean -f · switch --discard-changes) → ขอให้เจ้าของอนุญาต แม้ไม่มีไฟล์ค้างและไม่มี turn-start', () => {
  for (const c of ['git checkout abc123 -- .', 'git checkout -- a.js', 'git checkout .', 'git checkout -f main', 'git reset --hard', 'git reset --hard origin/main', 'git restore a.js', 'git restore --worktree --staged a.js', 'git clean -fd', 'git clean -xdf', 'git switch --discard-changes main', 'git status && git checkout 1234abc -- .', 'cd /x; git -C /y reset --hard HEAD~1', 'GIT_PAGER=cat git -c core.x=1 reset --hard']) {
    const why = askedWhy(bash(c)); assert(why, c); assert.match(why, /ทับไฟล์ในเครื่อง/, c); assert.match(why, /commit/, c);
  }
});
test('ก่อนรัน git stash (ไม่ระบุคำสั่งย่อย · push · save): มีไฟล์ค้าง → ขออนุญาต · ไม่มีไฟล์ค้าง → ไม่ถาม · ดูที่ -C <โฟลเดอร์> ถ้ามี · stash list/show/pop → ไม่ถาม', () => {
  assert.strictEqual(bash('git stash'), null, 'ไม่มีไฟล์ค้าง');
  fs.writeFileSync(path.join(gDirty, 'a.js'), '2\n');
  for (const c of ['git stash', 'git stash -u', 'git stash push -m x', 'git stash save x']) assert(askedWhy(bash(c, gDirty)), c);
  assert(askedWhy(bash(`git -C "${gDirty}" stash`, gClean)), '-C ชี้ไป repo ที่มีไฟล์ค้าง');
  assert.strictEqual(bash(`git -C "${gClean}" stash`, gDirty), null, '-C ชี้ไป repo ที่ไม่มีไฟล์ค้าง');
  for (const c of ['git stash list', 'git stash show -p', 'git stash pop']) assert.strictEqual(bash(c, gDirty), null, c);
});
// 2026-12-18: git stash -q -- js/town.js ผ่านไปโดยไม่ถาม เพราะชื่อไฟล์ถูกอ่านเป็นคำสั่งย่อย (2026-12-27 · B3)
test('ก่อนรัน git stash -- <ไฟล์> (ไม่มีคำว่า push): มีไฟล์ค้าง → ขออนุญาต · ไม่มีไฟล์ค้าง → ไม่ถาม · apply/drop/branch → ไม่ถาม', () => {
  fs.writeFileSync(path.join(gDirty, 'a.js'), '2\n');
  for (const c of ['git stash -- a.js', 'git stash -q -- a.js', 'git stash -u -- a.js b.js', 'git stash -m x', 'git stash -m "งาน" -- a.js', 'git stash push -- a.js']) { assert(askedWhy(bash(c, gDirty)), c); assert.strictEqual(bash(c, gClean), null, 'ไม่มีไฟล์ค้าง: ' + c); }
  for (const c of ['git stash apply', 'git stash drop stash@{0}', 'git stash branch x', 'git stash show -p -- a.js']) assert.strictEqual(bash(c, gDirty), null, c);
});
// 2027-01-01 reviewer ของ PR #116: git stash > /dev/null ผ่านไปโดยไม่ถาม เพราะเครื่องหมายส่งผลลัพธ์ถูกอ่านเป็นคำสั่งย่อย (เจ้าของอนุมัติ 2027-01-02)
test('ก่อนรัน git ที่ต่อท้ายด้วยการส่งผลลัพธ์ (> 2>&1 &> >> 2>/dev/null ติดกันหรือเว้นวรรค): git stash มีไฟล์ค้าง และ reset --hard → ขออนุญาต · stash list/pop และไฟล์ปลายทางที่มีอยู่แล้ว → ไม่ถาม', () => {
  fs.writeFileSync(path.join(gDirty, 'a.js'), '2\n');
  for (const c of ['git stash > /dev/null', 'git stash 2>&1', 'git stash >/dev/null 2>&1', 'git stash>/dev/null', 'git stash &> /dev/null', 'git stash&>/dev/null', 'git stash 2>/dev/null', 'git stash >> log.txt', 'git stash >| log.txt', 'git stash 2>&1 | tail -1', 'git stash < /dev/null', '2>/dev/null git stash', 'git 2>/dev/null stash', 'git &>/dev/null stash', 'git stash 2>&1 -- a.js']) { assert(askedWhy(bash(c, gDirty)), c); assert.strictEqual(bash(c, gClean), null, 'ไม่มีไฟล์ค้าง: ' + c); }
  for (const c of ['git reset --hard>/dev/null', 'git reset --hard 2>&1', 'git checkout .>/dev/null', 'git status >/dev/null 2>&1 && git reset --hard']) assert(askedWhy(bash(c)), c);
  for (const c of ['git stash list 2>&1', 'git stash list>/dev/null', 'git stash show -p > x.patch', 'git stash pop 2>&1 | tail -3', 'git checkout main > a.js', 'git log --oneline 2>&1', 'echo "git stash > /dev/null"']) assert.strictEqual(bash(c, gDirty), null, c);
});
test('คำสั่งที่ไม่ทับไฟล์ในเครื่อง (status diff log add commit push fetch checkout <branch> checkout -b reset --soft restore --staged clean -n) และข้อความในเครื่องหมายคำพูด → ไม่ถาม', () => {
  for (const c of ['git status', 'git diff --stat', 'git log --oneline -3', 'git add -A && git commit -qm "ย้อน git checkout -- . ไม่ได้"', 'git push -u origin x', 'git fetch -q origin main', 'git checkout main', 'git checkout -b new', 'git switch main', 'git reset --soft HEAD~1', 'git reset HEAD a.js', 'git restore --staged a.js', 'git clean -n', 'npm run check', 'echo "git reset --hard"', "grep -n 'git stash' docs/x.md"]) assert.strictEqual(bash(c, gDirty), null, c);
});
test('checkout ไฟล์: git checkout <ไฟล์> · git checkout <ref> <ไฟล์> · git checkout <โฟลเดอร์> ทับงานที่ยังไม่ commit → ขออนุญาต · git checkout <branch> · -b · ชื่อที่ไม่ใช่ไฟล์ → ไม่ถาม (corrections-log 2026-12-15: เกือบใช้ git checkout js/main.js ย้อนการแก้ชั่วคราว)', () => {
  const d = repo();
  fs.mkdirSync(path.join(d, 'js')); fs.writeFileSync(path.join(d, 'js', 'b.js'), '1\n');
  for (const c of ['git checkout a.js', 'git checkout HEAD a.js', 'git checkout HEAD~1 js/b.js', 'git checkout js', `git -C "${d}" checkout a.js`]) {
    const why = askedWhy(bash(c, c.includes('-C') ? gClean : d)); assert(why, c); assert.match(why, /ทับไฟล์ในเครื่อง/, c);
  }
  for (const c of ['git checkout main', 'git checkout -b a2', 'git checkout -B feature', 'git checkout origin/main', 'git checkout nofile.js']) assert.strictEqual(bash(c, d), null, c);
});
// ---------- ก่อน git commit ใน repo แอป (approval-gate.js · PreToolUse Bash) · corrections-log "ทำทีละข้อ" ครบ 3 ครั้ง 2026-12-07: แต่ละข้อจบด้วย npm run check ผ่านแล้วค่อย commit ----------
test('ก่อน git commit ใน repo แอป: ยังไม่ได้รัน npm run check กับโค้ดชุดนี้ หรือรันแล้วไม่ผ่าน → ขออนุญาต · ผ่านแล้ว / แก้แค่ .md / commit test ที่ตั้งใจให้ล้ม ("ยังล้ม") / repo อื่น → ไม่ถาม', () => {
  const commit = (command, cwd = tmp) => hook('approval-gate.js', { tool_name: 'Bash', tool_input: { command }, cwd });
  const C = 'git add -A && git commit -q -m "งาน"';
  fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = ' + Date.now() + ';\n'); fs.rmSync(path.join(tmp, STAMP), { force: true });
  assert.match(askedWhy(commit(C)) || '', /npm run check/, 'ไม่มีบันทึก check');
  check(true); fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 0;\n');
  assert.match(askedWhy(commit(C)) || '', /npm run check/, 'โค้ดเปลี่ยนหลังรัน check');
  check(false); assert.match(askedWhy(commit(C)) || '', /ไม่ผ่าน/, 'check รอบล่าสุดไม่ผ่าน');
  assert.match(askedWhy(commit(`git -C "${tmp}" commit -qm x`, gClean)) || '', /npm run check/, '-C ชี้มาที่ repo แอป');
  check(true); assert.strictEqual(commit(C), null, 'check ผ่านกับโค้ดชุดนี้');
  fs.writeFileSync(path.join(tmp, 'README.md'), 'แก้เอกสาร ' + Date.now() + '\n'); assert.strictEqual(commit(C), null, 'แก้แค่ .md');
  fs.writeFileSync(path.join(tmp, 'app.js'), 'let a = 9;\n');
  assert.strictEqual(commit('git add -A && git commit -q -m "test: กฎใหม่ · ยังล้มกับโค้ดเดิม"'), null, 'commit test ที่ตั้งใจให้ล้ม');
  assert.strictEqual(commit('git add -A && git commit -qm x', gClean), null, 'repo อื่น (เช่น kotoneko-content) ไม่ตรวจ');
  for (const c of ['git commit-tree x', 'git log --grep commit', 'echo git commit']) assert.strictEqual(commit(c), null, c);
});
// ---------- ก่อน git push / แก้ PR ที่ merge แล้ว (approval-gate.js · PreToolUse Bash) · corrections-log "PR ที่ merge แล้ว ให้เริ่ม branch ใหม่" (2026-12-14: PR #60 merge ระหว่างทำงาน แล้วแก้คำอธิบาย PR ที่ merge แล้วผิด) ----------
test('PR merge แล้ว: git push branch ที่ PR merge แล้วและไม่มี PR เปิดอยู่ → ขออนุญาต บอกให้เริ่ม branch ใหม่จาก origin/main · แก้ PR ที่ merge แล้ว (gh api -X PATCH .../pulls/N) → ขออนุญาต · PR ยังเปิด / ไม่มี PR / gh ใช้ไม่ได้ → ไม่ถาม', () => {
  const d = repo(), bin = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-gh-'));
  execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/o/r'], { cwd: d });
  execFileSync('git', ['checkout', '-qb', 'claude/งาน'], { cwd: d });
  fs.writeFileSync(path.join(bin, 'gh'), '#!/usr/bin/env node\nconst a=process.argv.slice(2).join(" "),m=JSON.parse(process.env.FAKE_GH||"{}");const k=Object.keys(m).find(x=>a.includes(x));if(!k)process.exit(1);process.stdout.write(JSON.stringify(m[k]));\n', { mode: 0o755 });
  const run = (command, fake) => {
    const r = spawnSync('node', [path.join(ROOT, 'tools/hooks/approval-gate.js')], { input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: d }), env: { ...process.env, CLAUDE_PROJECT_DIR: tmp, PATH: bin + path.delimiter + process.env.PATH, FAKE_GH: JSON.stringify(fake) }, encoding: 'utf8' });
    assert.strictEqual(r.status, 0, r.stderr);
    return r.stdout.trim() ? JSON.parse(r.stdout) : null;
  };
  const merged = { 'pulls?head=o:claude/งาน': [{ number: 60, state: 'closed', merged_at: '2026-12-14T00:00:00Z' }], 'pulls/60': { number: 60, state: 'closed', merged_at: '2026-12-14T00:00:00Z' } };
  for (const c of ['git push -u origin claude/งาน', 'git push', 'git -c push.negotiate=false push -u origin HEAD']) {
    const why = askedWhy(run(c, merged)); assert(why, c); assert.match(why, /#60/, c); assert.match(why, /merge แล้ว/, c); assert.match(why, /origin\/main/, c);
  }
  assert(askedWhy(run(`git -C "${d}" push origin claude/งาน`, merged)), '-C');
  const pe = askedWhy(run('gh api -X PATCH repos/o/r/pulls/60 -f body=x', merged)); assert(pe, 'แก้ PR ที่ merge แล้ว'); assert.match(pe, /#60/);
  assert.strictEqual(run('git push -u origin claude/งาน', { 'pulls?head=o:claude/งาน': [{ number: 60, state: 'closed', merged_at: '2026-12-14T00:00:00Z' }, { number: 62, state: 'open', merged_at: null }] }), null, 'มี PR เปิดใหม่บน branch เดิม');
  assert.strictEqual(run('git push -u origin claude/งาน', { 'pulls?head=o:claude/งาน': [{ number: 61, state: 'open', merged_at: null }] }), null, 'PR ยังเปิด');
  assert.strictEqual(run('git push -u origin claude/งาน', { 'pulls?head=o:claude/งาน': [{ number: 59, state: 'closed', merged_at: null }] }), null, 'PR ปิดโดยไม่ merge');
  assert.strictEqual(run('git push -u origin claude/งาน', { 'pulls?head=o:claude/งาน': [] }), null, 'ไม่มี PR');
  assert.strictEqual(run('git push -u origin claude/งาน', {}), null, 'gh ใช้ไม่ได้ ไม่ตัดสิน');
  assert.strictEqual(run('gh api -X PATCH repos/o/r/pulls/61 -f body=x', { 'pulls/61': { number: 61, state: 'open', merged_at: null } }), null, 'แก้ PR ที่ยังเปิด');
  for (const c of ['git fetch origin', 'gh api repos/o/r/pulls/60', 'echo git push']) assert.strictEqual(run(c, merged), null, c);
  fs.rmSync(bin, { recursive: true, force: true });
});
// ---------- ก่อน merge PR ที่มีโค้ด ต้องมีผลของ reviewer อิสระ (approval-gate.js · tools/review-done.js · B1 2026-12-27: PR #104 ข้ามขั้นนี้ · PR #108 reviewer พบ "ต้องแก้" 2 ข้อที่ check ผ่านแล้ว) ----------
test('ก่อน merge PR: มีโค้ดแต่ยังไม่มีบันทึกผล reviewer อิสระของ commit บนสุด → ขออนุญาต บอกวิธีบันทึก · บันทึกของ commit เก่า → ยังขอ · บันทึกแล้ว / PR ที่มีแค่ .md / อ่าน PR / gh ใช้ไม่ได้ → ไม่ถาม', () => {
  const d = repo(), bin = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-gh-')), g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: d, encoding: 'utf8', stdio: 'pipe' }).trim(), done = (...a) => spawnSync('node', [path.join(ROOT, 'tools/review-done.js'), ...a], { cwd: d, encoding: 'utf8' });
  fs.writeFileSync(path.join(bin, 'gh'), '#!/usr/bin/env node\nconst a=process.argv.slice(2).join(" "),m=JSON.parse(process.env.FAKE_GH||"{}");const k=Object.keys(m).find(x=>a.includes(x));if(!k)process.exit(1);process.stdout.write(JSON.stringify(m[k]));\n', { mode: 0o755 });
  const run = (command, fake, cwd = d) => { const r = spawnSync('node', [path.join(ROOT, 'tools/hooks/approval-gate.js')], { input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd }), env: { ...process.env, CLAUDE_PROJECT_DIR: d, PATH: bin + path.delimiter + process.env.PATH, FAKE_GH: JSON.stringify(fake) }, encoding: 'utf8' }); assert.strictEqual(r.status, 0, r.stderr); return r.stdout.trim() ? JSON.parse(r.stdout) : null; };
  const old = g('rev-parse', 'HEAD'), pr = files => ({ 'repos/own/app/pulls/7/files': files.map(filename => ({ filename })), 'repos/own/app/pulls/7': { number: 7, state: 'open', merged_at: null, head: { sha: g('rev-parse', 'HEAD') } } }), code = () => pr(['js/a.js', 'README.md']), M = 'gh api -X PUT repos/own/app/pulls/7/merge -f merge_method=merge';
  g('remote', 'add', 'origin', 'https://github.com/own/app'); fs.mkdirSync(path.join(d, 'x'));
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-parent-')); assert(askedWhy(run(`cd ${d} && gh pr merge 7`, code(), parent)), 'เปิดจากโฟลเดอร์แม่ที่ไม่ใช่ repo'); assert(askedWhy(run('gh pr merge 7', code(), parent)), 'หา repo ไม่ได้ = repo แอป');
  const other = path.join(d, '..', 'other-' + path.basename(d)); fs.mkdirSync(other); execFileSync('git', ['init', '-q', other]); execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/o/other'], { cwd: other });
  const inOther = c => c.replaceAll('../other', '../' + path.basename(other)); assert.strictEqual(run(inOther('cd ../other && gh pr merge 7'), code()), null, 'อยู่ใน repo อื่นจริง'); assert.match(askedWhy(run('echo "ไม่ปิดคำพูด\ngh pr merge 7', code())) || '', /เลข PR/, 'แยกคำสั่งไม่ได้ = ถาม');
  for (const c of ['gh pr merge --squash', 'gh pr merge claude/งาน', 'gh api -X PUT repos/own/app/pulls/$N/merge', 'N=7; gh api -X PUT "repos/$R/pulls/$N/merge"']) assert.match(askedWhy(run(c, code())) || '', /เลข PR/, 'หาเลข PR ไม่ได้ต้องถาม: ' + c);
  for (const c of ['gh pr merge 7 -R o/other', 'gh pr merge https://github.com/o/other/pull/7', 'gh api -X PUT repos/o/other/pulls/7/merge', 'gh pr merge --help']) assert.strictEqual(run(c, code()), null, 'repo อื่นไม่ตรวจ: ' + c);
  for (const c of [M, 'gh api --method PUT /repos/own/app/pulls/7/merge', 'cd x; gh pr merge 7 --squash', 'gh api --method=PUT repos/own/app/pulls/7/merge', 'gh api -X PUT https://api.github.com/repos/own/app/pulls/7/merge', 'gh pr merge https://github.com/own/app/pull/7', 'gh -R own/app pr merge 7', 'GH_PAGER= gh pr merge 7', 'timeout 60 gh pr merge 7', '(cd x && gh pr merge 7)', 'r=$(gh api -X PUT repos/own/app/pulls/7/merge)', 'if true; then gh pr merge 7; fi', "# don't merge yet\ngh pr merge 7", 'gh pr merge \\\n  7',
    'echo "PR #7"; gh pr merge 7', 'gh pr comment 7 --body "แก้ตาม #12 แล้ว" && gh pr merge 7', 'if gh pr merge 7; then echo ok; fi', 'until gh pr merge 7; do sleep 5; done', 'while ! gh pr merge 7; do sleep 5; done', '! gh pr merge 7', '{ gh pr merge 7; }', 'GH_TOKEN="a b" gh pr merge 7', 'GH_TOKEN=$(cat t) gh pr merge 7', '/usr/bin/gh pr merge 7', 'bash -c "gh pr merge 7"', 'bash tools/retry.sh 60 3 gh pr merge 7', 'x="$(gh pr merge 7)"',
    `gh pr comment 7 --body "$(cat <<'EOF'\nปุ่ม (ใหม่\n1) จอ 13" พอดี it's\nEOF\n)" && gh pr merge 7`, "gh pr comment 7 --body $'it\\'s done' && gh pr merge 7", 'x=$((1<<2))\ngh pr merge 7', '(cd ../other && git log -1); gh pr merge 7', 'X=$(cd ../other && pwd); gh pr merge 7', 'X="$(cd ../other && pwd)"; gh pr merge 7',
    'R=own/app; gh pr merge 7 -R "$R"', 'gh pr merge 7 --repo $REPO', 'gh pr merge 7 -R github.com/own/app', 'gh pr merge 7 -R https://github.com/own/app',
    'gh pr -R own/app merge 7', 'gh pr merge --body "x y" 7', "gh api 'repos/{owner}/{repo}/pulls/7/merge' -X PUT", 'gh api repos/own/app/pulls/7/merge -f commit_title="รวม (v309)" -X PUT', 'gh pr merge 7 --subject "ดู -h"', "cat > a.md <<'EOF'\nit's\nEOF\ngh pr merge 7", "bash <<'EOF'\ngh pr merge 7\nEOF", 'gh api -X PUT repos/own/app/pulls/7/ccr/auto_merge -f merge_method=squash']) { const why = askedWhy(run(inOther(c), code())); assert(why, c); assert.match(why, /reviewer อิสระ/, c); assert.match(why, /review-done\.js/, c); }
  assert.strictEqual(done(old, '').status, 2, 'ต้องบอกผล'); assert.strictEqual(done('ไม่มี', 'ผ่าน').status, 2, 'commit ที่ตรวจต้องมีจริง'); assert(askedWhy(run(M, code())), 'บันทึกไม่สำเร็จ = ยังขอ');
  const ok = done(old, 'ต้องแก้ 0 ควรแก้ 1 (แก้แล้ว)'); assert.strictEqual(ok.status, 0, ok.stderr); assert.strictEqual(run(M, code()), null, 'บันทึกแล้ว');
  fs.writeFileSync(path.join(d, 'app.js'), 'let z = 1;\n'); g('add', 'app.js'); g('commit', '-qm', 'แก้ต่อ'); assert(askedWhy(run(M, code())), 'commit ใหม่หลังบันทึก'); const more = done(old, 'แก้ตาม reviewer แล้ว'); assert.match(more.stdout, /app\.js/, 'บอกไฟล์โค้ดที่เปลี่ยนหลัง reviewer ตรวจ');
  const chg = askedWhy(run(M, code())) || ''; assert.match(chg, /app\.js/, 'โค้ดเปลี่ยนหลัง reviewer ตรวจ ต้องถามและบอกชื่อไฟล์ (B4)'); assert.match(chg, /เปลี่ยนหลัง reviewer ตรวจ/); assert.strictEqual(done('HEAD', 'ตรวจรอบสองแล้ว').status, 0); assert.strictEqual(run(M, code()), null, 'ตรวจซ้ำที่ commit บนสุดแล้ว');
  // รวม main และขึ้นเลขรุ่นหลังตรวจ: ไฟล์ของคนอื่นและบรรทัด VERSION ไม่นับ · งานของ branch เองที่เปลี่ยนตอนรวมยังนับ
  const W = (f, t) => fs.writeFileSync(path.join(d, f), t), save = m => { g('add', '-A'); g('commit', '-qm', m); }, up = () => g('update-ref', 'refs/remotes/origin/main', 'main'), B = 'ก\nข\nค\nง\nจ\nฉ\nช\nซ\nฌ\nญ\n';
  g('checkout', '-qB', 'main'); W('sw.js', "const VERSION = 'v1';\n"); W('b.js', B); save('ฐาน'); up(); g('checkout', '-qb', 'งาน'); W('sw.js', "const VERSION = 'v2';\n"); W('b.js', B + 'งานนี้\n'); save('งานนี้'); const seen = g('rev-parse', 'HEAD');
  g('checkout', '-q', 'main'); W('b.js', 'คนอื่น\n' + B); W('o.js', 'คนอื่น\n'); save('คนอื่น'); up(); g('checkout', '-q', 'งาน'); g('merge', '-q', '--no-edit', 'main'); W('sw.js', "const VERSION = 'v3';\n"); W('อ่าน.md', 'x\n'); save('ขึ้นเลข');
  assert.doesNotMatch(done(seen, 'ผ่าน').stdout, /เปลี่ยนหลัง/); assert.strictEqual(run(M, code()), null, 'รวม main กับขึ้นเลขรุ่นไม่ใช่โค้ดใหม่'); W('b.js', 'คนอื่น\n' + B + 'งานนี้ แก้ต่อ\n'); save('แก้'); done(seen, 'ผ่าน'); const own = askedWhy(run(M, code())) || ''; assert.match(own, /b\.js/); assert.doesNotMatch(own, /o\.js|sw\.js/);
  // แต่ละแบบแก้ต่อจาก commit ที่ตรวจแล้วบันทึก: ต้องถามและบอกชื่อไฟล์ (null = ไม่ใช่โค้ดใหม่)
  const from = g('rev-parse', 'HEAD'), after = (name, fn, hit, cwd = d) => { g('checkout', '-qf', '-B', 'ต่อ', from); const at = fn(); const z = spawnSync('node', [path.join(ROOT, 'tools/review-done.js'), at || from, 'ผ่าน'], { cwd, encoding: 'utf8' }); assert.strictEqual(z.status, 0, name + z.stderr); const why = askedWhy(run(M, code())); if (hit) assert.match(why || '', hit, name); else assert.strictEqual(why, null, name); }, base = (f, t) => { W(f, t); save(f); return g('rev-parse', 'HEAD'); };
  after('รันจากโฟลเดอร์ย่อย', () => { W('o.js', 'แก้\n'); save('x'); }, /o\.js/, path.join(d, 'x')); after('ไฟล์ภาพ', () => { const at = base('i.png', Buffer.from([0, 1, 2])); W('i.png', Buffer.from([0, 9, 9])); save('x'); return at; }, /i\.png/);
  after('ย้ายบรรทัด', () => { const at = base('m.js', 'if (a) {\n  del();\n}\n'); W('m.js', 'if (a) {\n}\n  del();\n'); save('x'); return at; }, /m\.js/); after('ลบ comment ของ sql', () => { const at = base('q.sql', '-- a\nselect 1;\n'); W('q.sql', 'select 1;\n'); save('x'); return at; }, /q\.sql/);
  after('ไฟล์ว่างใหม่', () => { W('e.js', ''); save('x'); }, /e\.js/); after('ไฟล์ใหญ่กว่า 1 MB', () => { W('big.js', 'x\n'.repeat(900000)); save('x'); }, /big\.js/); after('โค้ดอื่นใน sw.js', () => { W('sw.js', "const VERSION = 'v3';\nboom();\n"); save('x'); }, /sw\.js/);
  g('checkout', '-qf', 'main'); g('checkout', '-qb', 'ยังไม่ขึ้นเลข'); W('b.js', B + 'x\n'); save('งาน'); const at0 = g('rev-parse', 'HEAD'); W('sw.js', "const VERSION = 'v2';\n"); save('ขึ้นเลขครั้งแรก'); assert.doesNotMatch(done(at0, 'ผ่าน').stdout, /เปลี่ยนหลัง/, 'ขึ้นเลขครั้งแรกหลังตรวจ');
  g('checkout', '-qf', 'main'); W('sw.js', "const VERSION = 'v2';\n"); save('main ใช้ v2'); up(); g('checkout', '-qf', 'ยังไม่ขึ้นเลข'); const at1 = g('rev-parse', 'HEAD'); g('merge', '-q', '--no-edit', 'main'); W('sw.js', "const VERSION = 'v3';\n"); save('ชนเลขแล้วขึ้นใหม่'); assert.doesNotMatch(done(at1, 'ผ่าน').stdout, /เปลี่ยนหลัง/, 'รวม main ที่ใช้เลขเดียวกัน');
  g('commit', '-q', '--allow-empty', '-m', 'x'); assert.strictEqual(run(M, pr(['docs/a.md'])), null, 'มีแค่เอกสาร'); for (const c of ['gh api repos/own/app/pulls/7/merge', 'gh api repos/own/app/pulls/7', 'echo gh pr merge 7', 'grep "a|gh pr merge 7" f', "cat > a.md <<'EOF'\ngh pr merge 7\nEOF", 'git log --grep "gh pr merge 7"']) assert.strictEqual(run(c, code()), null, c); assert.strictEqual(run(M, {}), null, 'gh ใช้ไม่ได้ ไม่ตัดสิน');
  fs.rmSync(bin, { recursive: true, force: true }); fs.rmSync(other, { recursive: true, force: true });
});
// ---------- tools/bump.js: รวม main แล้วขึ้นเลขรุ่นทุกที่ในครั้งเดียว (B2 2026-12-27: เลขรุ่นชนกัน 5 ครั้งในวันเดียว) ----------
test('bump: main ใช้เลขเดียวกันไปแล้ว → รวม main ตั้ง VERSION = ของ main + 1 และเปลี่ยนเลขของงานนี้ใน FEATURE_MAP/HANDOFF โดยไม่แตะเลขของงานอื่น · ชนที่ไฟล์อื่น → หยุดบอกชื่อไฟล์ แก้แล้วรันต่อได้ · แก้แค่เอกสาร → ใช้เลขของ main · มีไฟล์ค้าง → ไม่ทำ', () => {
  const far = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-bump-')), d = path.join(far, 'here'), g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: d, encoding: 'utf8', stdio: 'pipe' }).trim(), W = (f, t) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), t); }, R = f => fs.readFileSync(path.join(d, f), 'utf8'), bump = () => spawnSync('node', [path.join(ROOT, 'tools/bump.js')], { cwd: d, encoding: 'utf8' });
  const sw = v => `const VERSION = 'v${v}';\nconst FILES = ['./', 'js/a.js'];\n`, save = m => { g('add', '-A'); g('commit', '-qm', m); };
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', path.join(far, 'o.git')]); execFileSync('git', ['clone', '-q', path.join(far, 'o.git'), d], { stdio: 'pipe' });
  g('config', 'user.name', 't'); g('config', 'user.email', 't@t'); g('checkout', '-qB', 'main'); W('sw.js', sw(10)); W('js/a.js', 'a\n'); W('index.html', 'x\n'); W('FEATURE_MAP.md', 'ก\nข\nค\nง\nจ\nฉ\n'); W('docs/HANDOFF.md', 'หัว\n1\n2\n3\n4\n'); save('ฐาน'); g('push', '-q', 'origin', 'main');
  const start = (from, name) => { g('checkout', '-qf', '-B', name, from); }, base0 = g('rev-parse', 'HEAD');
  g('checkout', '-qb', 'งาน'); W('sw.js', sw(11)); W('js/a.js', 'a\nงานนี้\n'); W('FEATURE_MAP.md', 'ก\nข\nค\nง\nจ\nฉ\nฟีเจอร์ของงานนี้ (v11)\n'); W('tests/check-cat-walk.js', 'const MEANT = { v11: { เดิน: 1 } };\n'); save('งานนี้');
  g('checkout', '-q', 'main'); W('sw.js', sw(11)); W('index.html', 'y\n'); W('FEATURE_MAP.md', 'งานอื่น (v11)\nก\nข\nค\nง\nจ\nฉ\n'); save('งานอื่น'); g('push', '-q', 'origin', 'main'); g('checkout', '-q', 'งาน');
  W('js/a.js', 'ค้าง\n'); assert.strictEqual(bump().status, 2, 'มีไฟล์ค้าง'); g('checkout', '--', 'js/a.js');
  const r = bump(); assert.strictEqual(r.status, 0, r.stdout + r.stderr); assert.match(R('sw.js'), /'v12'/); assert.match(R('FEATURE_MAP.md'), /^งานอื่น \(v11\)[\s\S]*ฟีเจอร์ของงานนี้ \(v12\)\n$/); assert.match(r.stdout, /v11 → v12/); assert.match(R('tests/check-cat-walk.js'), /^const MEANT = \{ v12: /, 'สิ่งที่ประกาศว่าตั้งใจเปลี่ยนต้องตามเลขรุ่น'); save('รวม'); g('merge-base', '--is-ancestor', 'origin/main', 'HEAD'); assert.match(bump().stdout, /ไม่ต้องเปลี่ยน/);
  g('checkout', '-q', 'main'); W('sw.js', sw(12)); W('js/a.js', 'a\nคนอื่น\n'); save('ชน'); g('push', '-q', 'origin', 'main'); g('checkout', '-q', 'งาน');
  const c = bump(); assert.strictEqual(c.status, 1, c.stdout + c.stderr); assert.match(c.stdout, /js\/a\.js/); assert.doesNotMatch(R('sw.js'), /<<<<|>>>>/); W('js/a.js', 'a\nคนอื่น\nงานนี้\n'); g('add', 'js/a.js'); const c2 = bump(); assert.strictEqual(c2.status, 0, c2.stdout + c2.stderr); assert.match(R('sw.js'), /'v13'/); assert.match(R('FEATURE_MAP.md'), /งานนี้ \(v13\)/); save('รวมสอง');
  g('checkout', '-qb', 'เอกสาร', 'origin/main'); W('docs/x.md', 'x\n'); save('เอกสาร'); g('checkout', '-q', 'main'); W('sw.js', sw(14)); W('index.html', 'z\n'); save('ไป'); g('push', '-q', 'origin', 'main'); g('checkout', '-q', 'เอกสาร'); assert.strictEqual(bump().status, 0); assert.match(R('sw.js'), /'v14'/);
  // ฐานใหม่ต่อกรณี: H = HANDOFF ของ main ก่อนแตก branch · mainNow = สิ่งที่ main เปลี่ยนไประหว่างนั้น
  const H = 'main = v10 หลัง PR #1\nก\nข\nค\nง\n', world = (branch, mainNow) => { g('checkout', '-qf', 'main'); g('reset', '-q', '--hard', base0); W('docs/HANDOFF.md', H); save('Merge pull request #1 from x/y'); start('main', 'w'); branch(); g('checkout', '-qf', 'main'); mainNow(); g('push', '-qf', 'origin', 'main'); g('checkout', '-qf', 'w'); }, HO = () => R('docs/HANDOFF.md');
  world(() => { W('js/a.js', 'a\n2\n'); W('docs/HANDOFF.md', H.replace('main = v10', 'เว็บจริงคือ v10 แล้ว')); save('ยังไม่ขึ้นเลข'); }, () => {}); assert.strictEqual(bump().status, 0); assert.match(R('sw.js'), /'v11'/); assert.match(HO(), /^เว็บจริงคือ v10 แล้ว/, 'branch ที่ยังไม่เคยขึ้นเลข ไม่มีเลขของตัวเองให้เปลี่ยน');
  const mine = t => () => { W('sw.js', sw(11)); W('js/a.js', 'a\n2\n'); W('docs/HANDOFF.md', H + t); save('งานเรา'); }, other = t => () => { W('sw.js', sw(11)); W('docs/HANDOFF.md', t + H.replace('v10 หลัง PR #1', 'v11 หลัง PR #2')); save('Merge pull request #2 from x/y'); };
  world(mine('- **งานเรา (เจ้าของ "ทำเลย" 2026-12-27 · v11)**\n'), other('- **งานอื่น (เจ้าของ "ทำเลย" 2026-12-27 · v11)**\n')); const s1 = bump(); assert.strictEqual(s1.status, 0, s1.stdout + s1.stderr); assert.match(HO(), /งานอื่น .* v11\)[\s\S]*main = v11 หลัง PR #2[\s\S]*งานเรา .* v12\)/, 'ข้อความรอบเลขเหมือนกัน'); assert.match(s1.stdout, /งานเรา.*v11 → v12/, 'พิมพ์จุดที่เปลี่ยนให้ดู'); assert(g('diff', '--cached', '--name-only').split('\n').includes('docs/HANDOFF.md'), 'พร้อมดูใน git diff --cached');
  world(() => { mine('งานเรา A (v11)\n')(); W('sw.js', sw(12)); W('docs/HANDOFF.md', H + 'งานเรา A (v11)\nงานเรา B (v12)\n'); save('รุ่นสอง'); }, other('')); assert.strictEqual(bump().status, 0); assert.match(R('sw.js'), /'v12'/); assert.match(HO(), /งานเรา A \(v12\)\nงานเรา B \(v12\)/, 'หลายรุ่นใน branch เดียว');
  world(mine('งานเรา (v11)\n'), () => { other('')(); W('sw.js', sw(13)); save('ไปอีก'); }); try { g('merge', 'origin/main'); } catch { W('sw.js', sw(13)); g('add', '-A'); g('commit', '-qm', 'รวมเอง'); } assert.strictEqual(bump().status, 0); assert.match(R('sw.js'), /'v14'/); assert.match(HO(), /งานเรา \(v14\)/, 'รวม main เองก่อนรัน');
  world(() => { mine('งานเรา (v11)\n')(); W('sw.js', sw(12)); W('docs/HANDOFF.md', H + 'เลขชนกับ PR #9 ที่ใช้ v11 ไปแล้ว งานเรา · v12\n'); save('รุ่นสอง'); }, () => { other('')(); g('commit', '-q', '--amend', '-m', 'Merge pull request #9 from x/y'); W('sw.js', sw(12)); save('ไปอีก'); }); const pr9 = bump(); assert.strictEqual(pr9.status, 0); assert.match(HO(), /PR #9 ที่ใช้ v11 ไปแล้ว งานเรา · v13/, 'เลขที่พูดถึง PR อื่นไม่เปลี่ยน'); assert.match(pr9.stdout, /ไม่ได้เปลี่ยน.*[\s\S]*PR #9 ที่ใช้ v11/, 'บอกจุดที่ข้ามให้ดูเอง');
  world(mine('ชนกับ v11 ของ PR #9\n- **PR #10** (v11) งานเรา\nงานเรา ต่อจาก PR #1 เพิ่มปุ่ม ขึ้นเป็น v11\n'), () => { g('checkout', '-qB', 'pr9'); other('')(); g('checkout', '-qf', 'main'); g('merge', '-q', '--no-ff', '-m', 'Merge pull request #9 from x/y', 'pr9'); }); assert.strictEqual(bump().status, 0); assert.match(HO(), /ชนกับ v11 ของ PR #9\n- \*\*PR #10\*\* \(v12\) งานเรา\nงานเรา ต่อจาก PR #1 เพิ่มปุ่ม ขึ้นเป็น v12/, 'ข้ามเฉพาะเลขที่ PR นั้นใช้จริงใน main');
  world(() => { mine('')(); W('docs/HANDOFF.md', H.replace('main = v10 หลัง PR #1', 'main = v10 หลัง PR #1 · งานเรา v11')); save('หัวเดียวกัน'); }, other('')); assert.strictEqual(bump().status, 1); W('docs/HANDOFF.md', H.replace('main = v10 หลัง PR #1', 'main คือ v11 หลัง PR #2 · งานเรา v11')); g('add', '-A'); assert.strictEqual(bump().status, 0); assert.match(HO(), /main คือ v11 หลัง PR #2 · งานเรา v12/, 'แก้ชนในบรรทัดที่มีเลขของทั้งสองงาน');
  fs.rmSync(far, { recursive: true, force: true });
});
// ---------- ก่อน git push ที่ branch ยังไม่รวม origin/main ล่าสุด (approval-gate.js · PreToolUse Bash) · 2026-12-24: push 4ff0a9f โดยไม่รวม main ที่เพิ่ม test เข้ามา CI ล้มที่ขั้น test-count ----------
test('ก่อน git push: branch ยังไม่รวม origin/main ล่าสุด (รวม commit ที่เครื่องนี้ยังไม่ได้ fetch) → เตือน บอกจำนวน commit และวิธีรวม · รวมแล้ว / ไม่มี main บน origin / ติดต่อ origin ไม่ได้ / push main / ลบ branch / push tag / คำสั่งรวม main ก่อนในบรรทัดเดียวกัน → ไม่ถาม', () => {
  const far = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-far-')), here = path.join(far, 'here'), mate = path.join(far, 'mate'), bare = path.join(far, 'origin.git');
  const g = (d, ...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: d, stdio: 'pipe', encoding: 'utf8' });
  const save = (d, f, text) => { fs.writeFileSync(path.join(d, f), text); g(d, 'add', '.'); g(d, 'commit', '-qm', f); };
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]); g(far, 'clone', '-q', bare, mate); g(mate, 'checkout', '-qB', 'main'); save(mate, 'a.js', '1\n'); g(mate, 'push', '-q', 'origin', 'main');
  g(far, 'clone', '-q', bare, here); g(here, 'checkout', '-qb', 'claude/งาน'); save(here, 'b.js', '1\n');
  const PUSH = ['git push -u origin claude/งาน', 'git push', 'git push origin HEAD:claude/งาน', 'npm run lint && git push -u origin claude/งาน'];
  for (const c of PUSH) assert.strictEqual(bash(c, here), null, 'รวม main แล้ว: ' + c);
  save(mate, 'c.js', '1\n'); save(mate, 'd.js', '1\n'); g(mate, 'push', '-q', 'origin', 'main');
  for (const c of PUSH) { const why = askedWhy(bash(c, here)); assert(why, 'main มี commit ใหม่: ' + c); assert.match(why, /origin\/main/, c); assert.match(why, /2 commit/, c); assert.match(why, /git merge/, c); }
  assert(askedWhy(bash(`git -C "${here}" push origin claude/งาน`, gClean)), '-C');
  for (const c of ['git push origin main', 'git push origin --delete claude/เก่า', 'git push origin :claude/เก่า', 'git push --tags', 'git push origin v1.0', 'git fetch origin main && git merge --no-edit origin/main && git push', 'git fetch origin main && git merge --no-edit FETCH_HEAD && git push -u origin claude/งาน', 'git pull --no-rebase origin main && git push', 'git log --oneline', 'echo git push']) { if (c.endsWith('v1.0')) g(here, 'tag', 'v1.0'); assert.strictEqual(bash(c, here), null, c); }
  assert(askedWhy(bash('git fetch origin main && git push', here)), 'fetch อย่างเดียวยังไม่ได้รวม');
  g(here, 'fetch', '-q', 'origin', 'main'); g(here, 'merge', '-q', '--no-edit', 'origin/main'); for (const c of PUSH) assert.strictEqual(bash(c, here), null, 'รวมแล้ว: ' + c);
  g(here, 'branch', 'claude/ค้าง', 'HEAD~2'); assert(askedWhy(bash('git push origin claude/ค้าง', here)), 'ดูที่ branch ที่จะ push ไม่ใช่ branch ที่เปิดอยู่');
  g(here, 'remote', 'set-url', 'origin', path.join(far, 'ไม่มี.git')); assert.strictEqual(bash('git push', here), null, 'ติดต่อ origin ไม่ได้ ไม่ตัดสิน');
  const solo = repo(); execFileSync('git', ['remote', 'add', 'origin', path.join(far, 'empty.git')], { cwd: solo }); execFileSync('git', ['init', '-q', '--bare', path.join(far, 'empty.git')]); assert.strictEqual(bash('git push', solo), null, 'origin ไม่มี main');
  fs.rmSync(far, { recursive: true, force: true });
});
// ---------- tools/same-output.js (พิสูจน์ว่างาน refactor ไม่เปลี่ยนสิ่งที่ผู้ใช้เห็น · skill verify-app) ----------
test('same-output: cmp บอกค่าที่ต่าง (ค่าเดี่ยวและ computed style) · moved จับบรรทัดที่หาย/เกิน · code ไม่นับ comment แต่จับโค้ดเปลี่ยน', () => {
  const { cmpOut, movedLines, codeOnly } = require('../tools/same-output.js');
  assert.deepStrictEqual(cmpOut({ a: '1', b: '2', __errs: [] }, { a: '1', b: '2' }), []);
  assert.deepStrictEqual(cmpOut({ a: '1', b: '2' }, { a: '1', b: '3' }), ['b']);
  const st = h => ({ 'light/home': { errs: [], els: [['html:0 .', 'x'], ['body:1 .', h]] } });
  assert.deepStrictEqual(cmpOut(st('y'), st('y')), []);
  assert.match(cmpOut(st('y'), st('z')).join(), /light\/home: ต่าง 1 element/);
  assert.deepStrictEqual(movedLines(['a', 'b', 'b', 'c'], ['b', 'c', 'a', 'b', '// หัวไฟล์'], /^\/\/ หัวไฟล์/), { lost: [], extra: [] });
  assert.deepStrictEqual(movedLines(['a', 'b', 'b'], ['a', 'b', 'x']), { lost: ['b'], extra: ['x'] });
  assert.strictEqual(codeOnly('const a = 1; // เดิม\n'), codeOnly('// ใหม่\nconst a = 1;\n'));
  assert.notStrictEqual(codeOnly('const a = 1;'), codeOnly('const a = 2;'));
  assert.strictEqual(codeOnly('.a{x:1} /* c */', 'x.css'), codeOnly('/* d */ .a{ x:1 }', 'x.css'));
});
test('.claude/settings.json: approval-gate.js รับทั้งการแก้ไฟล์และ Bash', () => {
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude/settings.json'), 'utf8'));
  const m = s.hooks.PreToolUse.filter(h => h.hooks.some(x => x.command.includes('approval-gate.js'))).map(h => h.matcher).join('|').split('|');
  for (const t of ['Write', 'Edit', 'MultiEdit', 'NotebookEdit', 'Bash']) assert(m.includes(t), t);
});
for (const d of [gDirty, gClean]) fs.rmSync(d, { recursive: true, force: true });

// ---------- session ที่เปิดหลาย repo (เริ่มที่โฟลเดอร์แม่ของ kotoneko) ไม่โหลด .claude/settings.json ของ kotoneko ----------
// tools/hooks/install-parent.js เขียน <โฟลเดอร์แม่>/.claude/settings.json ที่เรียก hook ชุดเดียวกันด้วย path เต็ม (setup script ของสภาพแวดล้อม cloud เรียกทุกครั้งที่สร้างเครื่องใหม่)
const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-parent-')), proj = path.join(parent, 'kotoneko');
fs.mkdirSync(proj); execFileSync('git', ['init', '-q'], { cwd: proj }); fs.writeFileSync(path.join(proj, 'app.js'), '1\n');
const install = (...a) => spawnSync('node', [path.join(ROOT, 'tools/hooks/install-parent.js'), '--parent', parent, '--project', proj, ...a], { encoding: 'utf8' });
const PS = path.join(parent, '.claude/settings.json');
const scripts = s => Object.entries(s.hooks).flatMap(([ev, list]) => list.flatMap(h => h.hooks.map(x => `${ev} ${h.matcher || ''} ${(x.command.match(/tools\/hooks\/[\w-]+\.js/) || [''])[0]}`))).sort();
test('install-parent: เขียน hook ครบทุกตัวของ .claude/settings.json (event matcher สคริปต์เดียวกัน) ด้วย path เต็มที่มีไฟล์อยู่จริง', () => {
  const r = install(); assert.strictEqual(r.status, 0, r.stderr);
  const gen = JSON.parse(fs.readFileSync(PS, 'utf8')), own = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude/settings.json'), 'utf8'));
  assert.deepStrictEqual(scripts(gen), scripts(own));
  for (const list of Object.values(gen.hooks)) for (const h of list) for (const x of h.hooks) {
    const f = x.command.match(/"([^"]+\/tools\/hooks\/[\w-]+\.js)"/)[1];
    assert(path.isAbsolute(f) && fs.existsSync(f), x.command);
  }
});
test('install-parent: hook ที่เขียนไว้ทำงานกับ repo kotoneko เมื่อ Claude Code ตั้ง CLAUDE_PROJECT_DIR เป็นโฟลเดอร์แม่ · ข้ามเมื่อ session เปิดที่ kotoneko เอง (hook ของ repo ทำงานแล้ว ไม่รันซ้ำ)', () => {
  const gen = JSON.parse(fs.readFileSync(PS, 'utf8')), cmd = gen.hooks.UserPromptSubmit[0].hooks[0].command, tf = path.join(proj, TURN);
  let r = spawnSync('sh', ['-c', cmd], { input: JSON.stringify({ prompt: 'ทดสอบจากโฟลเดอร์แม่' }), env: { ...process.env, CLAUDE_PROJECT_DIR: parent }, encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.strictEqual(JSON.parse(fs.readFileSync(tf, 'utf8')).prompt, 'ทดสอบจากโฟลเดอร์แม่'); assert(!fs.existsSync(path.join(parent, TURN)), 'ต้องไม่เขียนลงโฟลเดอร์แม่');
  fs.rmSync(tf);
  r = spawnSync('sh', ['-c', cmd], { input: JSON.stringify({ prompt: 'ซ้ำ' }), env: { ...process.env, CLAUDE_PROJECT_DIR: proj }, encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stderr); assert(!fs.existsSync(tf), 'session ที่เปิดที่ kotoneko ต้องไม่รัน hook ซ้ำ');
});
test('install-parent --check: ไฟล์ตั้งค่าของโฟลเดอร์แม่ไม่มี หรือขาด hook ตัวใดตัวหนึ่ง → ไม่ผ่านและบอกตัวที่ขาด · ครบ → ผ่าน · คีย์อื่นในไฟล์เดิมไม่หาย', () => {
  assert.strictEqual(install('--check').status, 0);
  const gen = JSON.parse(fs.readFileSync(PS, 'utf8')); gen.hooks.Stop = []; gen.model = 'คงไว้'; fs.writeFileSync(PS, JSON.stringify(gen));
  let r = install('--check'); assert.strictEqual(r.status, 1); assert.match(r.stderr, /Stop/); assert.match(r.stderr, /stop-check\.js/);
  assert.strictEqual(install().status, 0); assert.strictEqual(install('--check').status, 0); assert.strictEqual(JSON.parse(fs.readFileSync(PS, 'utf8')).model, 'คงไว้');
  fs.rmSync(PS); r = install('--check'); assert.strictEqual(r.status, 1); assert.match(r.stderr, /ไม่มีไฟล์/);
});
fs.rmSync(parent, { recursive: true, force: true });

// ---------- tests/check-version.js: ต้องเพิ่ม VERSION เมื่อไฟล์ที่ผู้ใช้โหลดเปลี่ยนเท่านั้น ----------
const vt = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-ver-'));
const vgit = (...a) => execFileSync('git', a, { cwd: vt, stdio: 'pipe', encoding: 'utf8' });
const sw = v => `const VERSION = 'v${v}';\nconst FILES = [\n  './',\n  'js/app.js',\n];\n`;
fs.mkdirSync(path.join(vt, 'tests')); fs.mkdirSync(path.join(vt, 'js')); fs.mkdirSync(path.join(vt, 'docs')); fs.mkdirSync(path.join(vt, 'icons')); fs.writeFileSync(path.join(vt, 'icons/apple-touch-icon-v1.png'), 'a');
fs.copyFileSync(path.join(ROOT, 'tests/check-version.js'), path.join(vt, 'tests/check-version.js'));
fs.writeFileSync(path.join(vt, 'sw.js'), sw(5)); fs.writeFileSync(path.join(vt, 'index.html'), 'a'); fs.writeFileSync(path.join(vt, 'js/app.js'), 'a'); fs.writeFileSync(path.join(vt, 'docs/x.md'), 'a');
vgit('init', '-q'); vgit('add', '.'); vgit('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'base');
const base = vgit('rev-parse', 'HEAD').trim();
const ver = () => spawnSync('node', ['tests/check-version.js', base], { cwd: vt, encoding: 'utf8' });
const reset = () => { vgit('checkout', '-q', '--', '.'); vgit('clean', '-qfd', '-e', 'tests'); };
test('VERSION: ไม่ได้แก้อะไร หรือแก้แค่เอกสาร → ผ่านโดยไม่ต้องเพิ่ม', () => {
  assert.strictEqual(ver().status, 0);
  fs.writeFileSync(path.join(vt, 'docs/x.md'), 'b'); fs.writeFileSync(path.join(vt, 'docs/new.md'), 'b');
  const r = ver(); assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /ไม่ต้องเพิ่ม VERSION/); reset();
});
test('VERSION: ไฟล์ที่ผู้ใช้โหลดเปลี่ยน (รวม ./ = index.html และ sw.js เอง) แต่ไม่เพิ่ม → ไม่ผ่าน · เพิ่มแล้วผ่าน', () => {
  for (const f of ['js/app.js', 'index.html']) { fs.writeFileSync(path.join(vt, f), 'b'); const r = ver(); assert.strictEqual(r.status, 1, f); assert.match(r.stderr, new RegExp(f.replace('.', '\\.'))); reset(); }
  fs.appendFileSync(path.join(vt, 'sw.js'), '// x\n'); assert.strictEqual(ver().status, 1, 'sw.js'); reset();
  fs.writeFileSync(path.join(vt, 'js/app.js'), 'b'); fs.writeFileSync(path.join(vt, 'sw.js'), sw(6));
  const r = ver(); assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /v5 → v6/); reset();
});
test('VERSION: ลดลง → ไม่ผ่าน · รายงานบอก sha และวันที่ของฐาน', () => {
  fs.writeFileSync(path.join(vt, 'sw.js'), sw(4));
  const r = ver(); assert.strictEqual(r.status, 1); assert.match(r.stderr, /ลดลง/); assert.match(r.stderr, new RegExp(base.slice(0, 7))); reset();
});
test('ไอคอน: apple-touch-icon-vN.png เปลี่ยนหน้าตาแต่ชื่อเดิม → ไม่ผ่าน (แม้เพิ่ม VERSION) · เปลี่ยนชื่อเป็น v2 แล้วผ่าน', () => {
  fs.writeFileSync(path.join(vt, 'icons/apple-touch-icon-v1.png'), 'b'); fs.writeFileSync(path.join(vt, 'sw.js'), sw(6));
  let r = ver(); assert.strictEqual(r.status, 1); assert.match(r.stderr, /apple-touch-icon-v1\.png เปลี่ยนหน้าตาแต่ชื่อเดิม/); reset();
  fs.rmSync(path.join(vt, 'icons/apple-touch-icon-v1.png')); fs.writeFileSync(path.join(vt, 'icons/apple-touch-icon-v2.png'), 'b'); fs.writeFileSync(path.join(vt, 'sw.js'), sw(6));
  r = ver(); assert.strictEqual(r.status, 0, r.stderr); reset();
});
fs.rmSync(vt, { recursive: true, force: true });

// ---------- tests/check-review.js: ประโยคญี่ปุ่นที่ AI ร่าง (n: 1) ต้องมีผู้รู้ตรวจครบก่อน merge ----------
const rvDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-rv-')), rvFile = path.join(rvDir, 'chats.js');
const rv = (lines, env = {}) => { fs.writeFileSync(rvFile, `const CHATS = [{ id: 'yui1', p: 'yui', s: [${lines}], end: { feed: 1 } }];\n`); return spawnSync('node', [path.join(ROOT, 'tests/check-review.js'), rvFile], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '', ...env } }) };
const J = "j: '{今日|きょう}、ひま？', t: 'วันนี้ว่างไหม'", J2 = "j: 'うん、ひま。', t: 'อื้อ ว่าง'";
test('ประโยครอตรวจ: ไม่มีบรรทัดร่าง → ผ่าน', () => {
  const r = rv(`{ ${J} }, { ask: [{ ${J2}, ok: 1 }] }`); assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /ตรวจครบ/);
});
test('ประโยครอตรวจ: ร่างเหลือแม้บรรทัดเดียว (ข้อความ · ตัวเลือก · คำตอบกลับ) → ไม่ผ่าน บอกเรื่อง ประโยค และวิธีแก้ · บน GitHub ขึ้นเป็น annotation', () => {
  for (const l of [`{ ${J}, n: 1 }`, `{ ${J} }, { ask: [{ ${J2}, n: 1 }] }`, `{ ${J} }, { ask: [{ ${J}, re: { ${J2}, n: 1 } }] }`]) { const r = rv(l); assert.strictEqual(r.status, 1, l); assert.match(r.stderr, /1 ประโยค/); assert.match(r.stderr, /yui1/); assert.match(r.stderr, /chat-review\.md/); assert(!/::error/.test(r.stdout + r.stderr)) }
  const r = rv(`{ ${J}, n: 1 }, { ${J2}, n: 1 }`, { GITHUB_ACTIONS: 'true' }); assert.strictEqual(r.status, 1); assert.match(r.stderr, /今日、ひま？[\s\S]*うん、ひま。/); assert.match(r.stdout, /^::error title=[^\n]*2 ประโยค/m);
});
const ciJobs = () => Object.fromEntries(fs.readFileSync(path.join(ROOT, '.github/workflows/test.yml'), 'utf8').split(/^jobs:\n/m)[1].split(/^ {2}(?=\w+:\n)/m).filter(Boolean).map(b => [b.slice(0, b.indexOf(':')), b]));
test('ประโยครอตรวจ: PR รัน check-review และ job ที่ GitHub บังคับก่อน merge (เพิ่มเลข VERSION แล้ว) ไม่ผ่านตามไปด้วย', () => {
  const jobs = ciJobs();
  assert.match(jobs.review, /if: github\.event_name == 'pull_request'/); assert.match(jobs.review, /run: node tests\/check-review\.js\n/);
  assert.match(jobs.version, /name: เพิ่มเลข VERSION แล้ว\n/); assert.match(jobs.version, /needs: review\n/); assert.match(jobs.version, /if: \$\{\{ !cancelled\(\) && github\.event_name == 'pull_request' \}\}/); assert.match(jobs.version, /needs\.review\.result/);
});
fs.rmSync(rvDir, { recursive: true, force: true });

// ---------- tools/retry.sh: คำสั่งที่ค้างใน CI ต้องถูกตัดแล้วลองใหม่ ไม่กินเวลาทั้ง job ----------
const rtDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-rt-')), rtLog = path.join(rtDir, 'log');
const retry = (sec, max, sh, env = {}) => {
  fs.writeFileSync(rtLog, ''); const t = Date.now(), r = spawnSync('bash', [path.join(ROOT, 'tools/retry.sh'), sec, max, 'sh', '-c', `echo x >> "${rtLog}"; n=$(grep -c x "${rtLog}"); ${sh}`].map(String), { encoding: 'utf8', timeout: 25000, env: { ...process.env, GITHUB_ACTIONS: '', ...env } });
  return { ...r, sec: (Date.now() - t) / 1000, runs: fs.readFileSync(rtLog, 'utf8').split('x').length - 1 };
};
test('ลองใหม่เมื่อค้าง: รอบแรกค้าง → ตัดตามเวลาแล้วรอบสองผ่าน · ผ่านรอบแรกไม่รันซ้ำ', () => {
  const r = retry(1, 3, '[ $n -gt 1 ] || sleep 60'); assert.strictEqual(r.status, 0, r.stderr); assert.strictEqual(r.runs, 2); assert(r.sec < 10, `ใช้ ${r.sec} วินาที`); assert.match(r.stderr, /รอบ 1\/3.*ค้างเกิน 1 วินาที/);
  const ok = retry(5, 3, 'exit 0'); assert.strictEqual(ok.status, 0); assert.strictEqual(ok.runs, 1); assert.strictEqual(ok.stderr, '');
});
test('ลองใหม่เมื่อค้าง: ล้มทุกรอบ → ไม่ผ่าน ลองครบตามจำนวน บอก exit code และคำสั่ง · บน GitHub ขึ้นเป็น annotation', () => {
  const r = retry(5, 2, 'exit 7'); assert.strictEqual(r.status, 1); assert.strictEqual(r.runs, 2); assert.match(r.stderr, /รอบ 2\/2.*exit 7/); assert(!/::error/.test(r.stdout));
  assert.match(retry(5, 1, 'exit 7', { GITHUB_ACTIONS: 'true' }).stdout, /^::error title=[^\n]*1 รอบ[^\n]*::sh -c/m);
});
test('ลองใหม่เมื่อค้าง: โปรเซสลูกของรอบก่อนยังปิดไม่เสร็จและถือล็อกอยู่ → รอให้จบก่อนเริ่มรอบใหม่ · ดื้อไม่ยอมปิด → บังคับปิด (CI บน main 2026-12-24 รอบสองติดล็อกของ dpkg)', () => {
  const hold = after => `exec 9> "${rtDir}/lock"; flock -n 9 || { echo ติดล็อก >&2; exit 2; }; [ $n -gt 1 ] && exit 0; bash -c 'trap "${after}" TERM; for i in $(seq 300); do sleep 0.1; done' & wait`;
  for (const after of ['sleep 2; exit', '']) { const r = retry(1, 2, hold(after)); assert.strictEqual(r.status, 0, r.stderr); assert.strictEqual(r.runs, 2); assert(!/^ติดล็อก$/m.test(r.stderr), r.stderr); assert(r.sec < 16, `ใช้ ${r.sec} วินาที`) }
});
test('ลองใหม่เมื่อค้าง: คำสั่งรู้ว่าเป็นรอบที่เท่าไหร่จากตัวแปร TRY', () => {
  const r = retry(5, 3, 'echo "รอบ=$TRY"; [ $TRY = 3 ]'); assert.strictEqual(r.status, 0); assert.deepStrictEqual(r.stdout.match(/รอบ=\d/g), ['รอบ=1', 'รอบ=2', 'รอบ=3']);
});
test('แพ็กเกจใน CI: เก็บ .deb ในโฟลเดอร์ที่แคช · รอบแรกใช้เซิร์ฟเวอร์เดิม รอบสองเลิกใช้ azure ที่ช้า · มีเซิร์ฟเวอร์เดียวไม่ลบทิ้ง', () => {
  const bin = path.join(rtDir, 'bin'), nm = path.join(rtDir, 'node_modules/.bin'), mir = path.join(rtDir, 'mirrors'), debs = path.join(rtDir, 'debs'), out = path.join(rtDir, 'calls');
  for (const d of [bin, nm]) fs.mkdirSync(d, { recursive: true });
  for (const f of [path.join(bin, 'dpkg'), path.join(bin, 'apt-get'), path.join(nm, 'playwright')]) fs.writeFileSync(f, `#!/bin/sh\necho "$(basename $0) $* · $(cat "$APT_CONFIG")" >> "${out}"\n`, { mode: 0o755 });
  const AZ = 'http://azure.archive.ubuntu.com/ubuntu/\tpriority:1\n', UB = 'http://archive.ubuntu.com/ubuntu/\tpriority:2\n';
  const run = (TRY, m) => { fs.writeFileSync(mir, m); fs.writeFileSync(out, ''); const r = spawnSync('bash', [path.join(ROOT, 'tools/ci-packages.sh')], { cwd: rtDir, encoding: 'utf8', env: { ...process.env, PATH: bin + ':' + process.env.PATH, TRY, KN_APT: debs, KN_MIRRORS: mir } }); assert.strictEqual(r.status, 0, r.stderr); return fs.readFileSync(mir, 'utf8') };
  assert.strictEqual(run('1', AZ + UB), AZ + UB); const calls = fs.readFileSync(out, 'utf8').trim().split('\n');
  assert.deepStrictEqual(calls.map(l => l.split(' · ')[0]), ['dpkg --configure -a', 'playwright install-deps chromium', 'apt-get install -y --no-install-recommends fonts-noto-cjk']); for (const l of calls) assert(l.includes(`Dir::Cache::archives "${debs}/"`), l);
  assert.strictEqual(run('2', AZ + UB), UB); assert.strictEqual(run('3', UB), UB); assert.strictEqual(run('2', AZ), AZ);
});
test('ลองใหม่เมื่อค้าง: ทุกขั้นใน CI ที่ลง Chromium หรือแพ็กเกจของเครื่องใช้ tools/retry.sh · .deb แคชข้ามรอบ · ค้างทุกรอบทุกขั้นก็ยังเหลือเวลาให้ชุดทดสอบของงานนั้นอย่างน้อย 20 นาที', () => {
  const y = ciJobs().part, job = +y.match(/timeout-minutes: (\d+)/)[1]; // e2e ครึ่งชุดใช้ราว 12 นาทีบนเครื่องช้าของ GitHub (2026-12-30 ทั้งชุด 24 นาที)
  const runs = y.split('\n').filter(l => /^\s+(- )?run: .*(playwright|apt-get|ci-packages)/.test(l)), max = runs.map(l => { const m = l.match(/tools\/retry\.sh (\d+) (\d+) /); assert(m, 'ไม่ได้ใช้ tools/retry.sh: ' + l.trim()); assert(+m[2] >= 2, 'ต้องลองอย่างน้อย 2 รอบ: ' + l.trim()); return (+m[1] + 20) * m[2] });
  assert.strictEqual(runs.length, 2, runs.join('\n')); assert.match(runs[0], /run: sudo .*tools\/retry\.sh \d+ \d+ bash tools\/ci-packages\.sh/); assert.match(runs[1], /playwright install chromium/);
  const cache = y.indexOf('uses: actions/cache@'); assert(cache > 0 && cache < y.indexOf(runs[0]), 'ต้องดึงแคชก่อนลงแพ็กเกจ'); assert.match(y.slice(cache), /^[^\n]*\n\s+with:\n\s+path: \/tmp\/kn-apt\/\*\.deb\n\s+key: .*hashFiles\('package-lock\.json', 'tools\/ci-packages\.sh'\)/); assert.match(fs.readFileSync(path.join(ROOT, 'tools/ci-packages.sh'), 'utf8'), /KN_APT:-\/tmp\/kn-apt\}/);
  const sum = max.reduce((a, b) => a + b, 0); assert(job * 60 - sum >= 20 * 60, `ขั้นติดตั้งกินได้ถึง ${sum} วินาที จาก ${job} นาที`);
});
// แบ่งงานตรวจบน GitHub ให้รันขนานกัน (B2 เจ้าของอนุมัติ 2026-12-31 · เดิมงานเดียว 28 นาที จากเพดาน 30) · ชื่อ "npm run check" คือชื่อที่ ruleset ของ main บังคับ
test('CI แบ่งงาน: งานย่อยรวมกันรันครบทุกขั้นของ npm run check และ e2e ครบทุกส่วน ขั้นที่เพิ่มใหม่ถูกรันเอง · งานชื่อ "npm run check" มีงานเดียวเฉพาะรอบ PR รอทุกงานย่อย และแดงเมื่องานย่อยล้ม ถูกยกเลิก หรือไม่ได้รัน · ไม่มีขั้นไหนล้มแล้วยังเขียว', () => {
  const { part, check } = ciJobs(), M = [...part.matchAll(/- \{ name: '[^']+', run: '([^']+)', part: '([^']+)' \}/g)].map(m => [m[1].split(' '), m[2]]), STEPS = [...fs.readFileSync(path.join(ROOT, 'tools/check.js'), 'utf8').matchAll(/^ {2}\['([\w-]+)', '/gm)].map(m => m[1]);
  assert(STEPS.length >= 12 && STEPS.includes('e2e'), STEPS.join()); const seen = {}; for (const [a, p] of M) for (const s of STEPS) if (a[0] === '--not' ? !a.slice(1).includes(s) : a.includes(s)) (seen[s] ||= []).push(p);
  for (const s of STEPS) { const L = seen[s] || []; if (s !== 'e2e') { assert.deepStrictEqual(L, ['1/1'], `ขั้น ${s} ต้องรันครั้งเดียว`); continue } const P = +(L[0] || '0/0').split('/')[1]; assert(P > 0, 'e2e ไม่ถูกรัน'); assert.deepStrictEqual([...L].sort(), [...Array(P)].map((_, i) => `${i + 1}/${P}`), 'e2e ต้องครบทุกส่วน') }
  assert(M.some(([a]) => a[0] === '--not'), 'ต้องมีงานที่รันทุกขั้นที่เหลือ ขั้นใหม่จะได้ไม่ตกหล่น'); assert.match(part, /^ {6}- run: npm run check -- \$\{\{ matrix\.run \}\}$/m); assert.doesNotMatch(fs.readFileSync(path.join(ROOT, '.github/workflows/test.yml'), 'utf8').replace(/^\s*#.*$/gm, ''), /continue-on-error|\|\| *true|^[ -]*shell:/m, 'ขั้นที่ล้มต้องทำให้งานแดง'); assert.doesNotMatch(part, /^ {4}if:/m, 'งานย่อยต้องรันทั้งรอบ push และรอบ PR'); assert.doesNotMatch(part.split(/^ {6}- /m).find(s => s.startsWith('run: npm run check')), /^ *if:/m, 'ขั้นตรวจต้องรันเสมอ ขั้นที่ถูกข้ามนับว่าผ่าน'); assert.strictEqual(check.match(/^[ -]*if:/gm).length, 1, 'งานสรุปมีเงื่อนไขเดียวคือรันเสมอ'); assert.match(part, /E2E_PART: \$\{\{ matrix\.part \}\}\n/); assert.match(part, /fail-fast: false/);
  const nm = "${{ github.event_name == 'pull_request' && 'npm run check' || 'npm run check (push)' }}"; assert(check.includes(`\n    name: ${nm}\n    needs: part\n    if: always()\n`), 'ชื่อที่ ruleset บังคับต้องมีเฉพาะรอบ PR และงานต้องรันเสมอ'); assert.strictEqual(Object.values(ciJobs()).filter(b => /^ {4}name: .*npm run check/m.test(b)).length, 1); assert.match(check, /RESULT: \$\{\{ needs\.part\.result \}\}/);
  const sh = check.match(/^ {8}run: (.+)$/m)[1]; for (const [r, code] of [['success', 0], ['failure', 1], ['cancelled', 1], ['skipped', 1], ['', 1]]) assert.strictEqual(spawnSync('bash', ['-e', '-c', sh], { env: { ...process.env, RESULT: r } }).status, code, `งานย่อย "${r}"`);
});
test('tools/check.js --not: รันทุกขั้นยกเว้นที่บอก ไม่บันทึกว่าตรวจครบ · ไม่บอกชื่อขั้นหรือชื่อผิด = exit 2 · E2E_PART ผิดรูปแบบ = exit 2 ไม่รันข้อไหนเงียบๆ', () => {
  const S = [...fs.readFileSync(path.join(ROOT, 'tools/check.js'), 'utf8').matchAll(/^ {2}\['([\w-]+)', '/gm)].map(m => m[1]), run = (...a) => checkFast(a, tmp), kept = fs.existsSync(path.join(tmp, STAMP)) ? fs.readFileSync(path.join(tmp, STAMP)) : null; fs.rmSync(path.join(tmp, STAMP), { force: true });
  const r = run('--not', ...S.filter(s => s !== 'schema')); assert(!fs.existsSync(path.join(tmp, STAMP)), 'รันไม่ครบทุกขั้นต้องไม่บันทึกว่าตรวจครบ'); assert.strictEqual(r.status, 0, r.stdout + r.stderr); assert.deepStrictEqual([...r.stdout.matchAll(/^━━━ ([\w-]+): /gm)].map(m => m[1]), ['schema']); assert.strictEqual(run('--not').status, 2); assert.strictEqual(run('--not', 'e2').status, 2); if (kept) fs.writeFileSync(path.join(tmp, STAMP), kept);
  for (const p of ['3/2', '0/2', 'x', '1']) { const e = spawnSync('node', [path.join(ROOT, 'tests/e2e.js'), 'ไม่มีข้อชื่อนี้'], { cwd: ROOT, encoding: 'utf8', timeout: 20000, env: { ...process.env, E2E_PART: p } }); assert.strictEqual(e.status, 2, p + e.stdout); assert.match(e.stderr, /E2E_PART/) }
});
fs.rmSync(rtDir, { recursive: true, force: true });

// ---------- ขั้น cat-walk และ night (เจ้าของอนุมัติ 2027-01-01 B3 B5) ----------
test('ขั้น cat-walk: เทียบสองรุ่นทีละภาพ บอกว่าช้าหรือเร็วไปกี่ ms · ต่างโดยไม่ประกาศ = ไม่ผ่าน · ประกาศแล้วผ่านเฉพาะสถานการณ์นั้น · ประกาศไว้แต่ไม่ต่าง = ไม่ผ่าน', () => {
  const { firstDiff, compare, judge } = require('./check-cat-walk.js'), A = ['0|sit 0', '15|standR 0', '20|walkR 1'];
  assert.strictEqual(firstDiff(A, [...A]), null); assert.deepStrictEqual(firstDiff(A, ['0|sit 0', '19|standR 0', '24|walkR 1']), { at: 250, was: 'standR 0', now: 'standR 0', late: 67 }); assert.strictEqual(firstDiff(A, ['0|sit 0', '12|standR 0']).late, -50);
  assert.deepStrictEqual(firstDiff(A, A.slice(0, 2)), { at: 333, was: 'walkR 1', now: 'จบแล้ว', late: null }); assert.strictEqual(firstDiff(A, ['0|sit 0', '15|standL 0']).late, null);
  const d = compare({ เดิน: [['ห้อง', A], ['สวน', A]], ลูบ: [['ห้อง', A]], เล่น: [['ห้อง', A]] }, { เดิน: [['ห้อง', A], ['สวน', ['0|sit 0', '19|standR 0', '24|walkR 1']]], ลูบ: [['ห้อง', A.slice(0, 1)]], เล่น: [['ห้อง', A]] });
  assert.deepStrictEqual(Object.keys(d), ['เดิน', 'ลูบ']); assert.deepStrictEqual(d.เดิน, ['สวน ที่ 250 ms: standR 0 ช้าไป 67 ms']); assert.deepStrictEqual(Object.keys(compare({ เดิน: [['ห้อง', A]] }, {})), ['เดิน'], 'สถานการณ์ที่หายไปนับว่าต่าง');
  assert.strictEqual(judge(d, {}).bad.length, 2); const one = judge(d, { ลูบ: 'เจ้าของสั่ง' }); assert.strictEqual(one.bad.length, 1); assert.match(one.bad[0], /^เดิน: ต่าง 1 ช่วง/); assert.deepStrictEqual(one.ok, ['ลูบ: เจ้าของสั่ง (ต่าง 1 ช่วง)']);
  assert.match(judge({}, { ลูบ: 'เจ้าของสั่ง' }).bad[0], /^ลูบ: ประกาศใน MEANT ว่าเปลี่ยน แต่เหมือน main/); assert.deepStrictEqual(judge({}, {}), { bad: [], ok: [] });
});
test('ขั้น night: เลือกข้อที่เพิ่มหรือแก้ รวมข้อที่ใช้ตัวช่วยที่เปลี่ยนในไฟล์เดียวกันหรือไฟล์ตัวช่วย · แก้แค่ comment หรือรายชื่อ require ไม่นับ · เขตเวลาทำให้หน้าเป็นบ่ายโมงและสี่ทุ่มเสมอ', () => {
  const { changedLines, zoneAt } = require('./check-night.js'), A = ["const { test } = require('./harness');", "const { Y } = require('./kit');", 'const X = 1;', 'const f = () => X;', "test('ก', () => f());", "test('ข', () => 0);", "for (const k of [1, 2]) test('ค' + k, () => Y);"], now = (...e) => { const L = [...A]; for (const [i, t] of e) L[i - 1] = t; return changedLines(A.join('\n'), L.join('\n')).map(q => q[0]).sort() };
  assert.deepStrictEqual(now(), []); assert.deepStrictEqual(now([6, "test('ข', () => 1);"]), [6]); assert.deepStrictEqual(now([3, 'const X = 2;']), [3, 4, 5], 'ค่าที่เปลี่ยนลามไปถึงข้อที่ใช้ผ่านตัวช่วยอีกชั้น'); assert.deepStrictEqual(now([1, "const { test, snap } = require('./harness');"]), []); assert.deepStrictEqual(now([6, "/* คำอธิบาย */ test('ข', () => 0);"]), []);
  assert.deepStrictEqual(changedLines(A.join('\n'), A.join('\n'), new Set(['kit'])).map(q => q[0]).sort(), [2, 7], 'ไฟล์ตัวช่วยเปลี่ยน ข้อที่ใช้ต้องถูกเลือก'); assert.strictEqual(changedLines(null, A.join('\n')).filter(q => q[0] > 2).length, 5, 'ไฟล์ใหม่นับทุกข้อ');
  for (let u = 0; u < 24; u++) for (const h of [13, 22]) { const z = zoneAt(h, u), at = +new Date(Date.UTC(2026, 11, 23, u, 30)).toLocaleString('en-GB', { timeZone: z, hour: '2-digit', hour12: false }); assert.strictEqual(at, h, `${u} UTC ${z}`) }
});
test('tests/e2e.js: --list บอกชื่อ ไฟล์ และบรรทัดของทุกข้อ · E2E_LIST ที่มีชื่อไม่ตรงกับข้อไหน = exit 2 ไม่เงียบหาย', () => {
  const e2e = (args, env) => spawnSync('node', [path.join(ROOT, 'tests/e2e.js'), ...args], { cwd: ROOT, encoding: 'utf8', timeout: 20000, maxBuffer: 1 << 26, env: { ...process.env, ...env } }), file = path.join(tmp, 'list.json'); assert.strictEqual(e2e(['--list', file]).status, 0); const L = JSON.parse(fs.readFileSync(file, 'utf8')); assert(L.length > 600, L.length);
  for (const [n, f, line] of L) assert(fs.existsSync(path.join(ROOT, 'tests/e2e', f)) && line > 0, n); const src = {}; for (const [n, f, line] of L) assert.match((src[f] ||= fs.readFileSync(path.join(ROOT, 'tests/e2e', f), 'utf8').split('\n'))[line - 1], /\btest\(/, `${n} ไม่ได้อยู่ที่ ${f}:${line}`);
  fs.writeFileSync(file, JSON.stringify(['ไม่มีข้อชื่อนี้'])); const r = e2e([], { E2E_LIST: file }); assert.strictEqual(r.status, 2, r.stdout); assert.match(r.stderr, /E2E_LIST .*ไม่มีข้อชื่อนี้/); fs.rmSync(file);
});

// ---------- tests/check-feature-map.js: ตัวเลขเกม (อาหาร โคบัง ราคา) ใน FEATURE_MAP.md ต้องตรงกับ KB KBI FOOD FMAX KBN_BAG ในโค้ด ----------
const fmDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-fm-'));
const FM = fs.readFileSync(path.join(ROOT, 'FEATURE_MAP.md'), 'utf8');
const fmCheck = (from, to) => {
  const s = from ? FM.replace(from, to) : FM;
  assert(!from || s !== FM, 'ไม่เจอข้อความ "' + from + '" ใน FEATURE_MAP.md');
  fs.writeFileSync(path.join(fmDir, 'FEATURE_MAP.md'), s);
  return spawnSync('node', [path.join(ROOT, 'tests/check-feature-map.js'), path.join(fmDir, 'FEATURE_MAP.md')], { encoding: 'utf8' });
};
const fmBad = (from, to, re) => { const r = fmCheck(from, to); assert.strictEqual(r.status, 1, `"${from}" → "${to}" ต้องไม่ผ่าน: ${r.stdout}`); assert.match(r.stderr, re, from); };
test('FEATURE_MAP: ตัวเลขเกมตรงกับโค้ด → ผ่าน', () => {
  const r = fmCheck(); assert.strictEqual(r.status, 0, r.stderr); assert.match(r.stdout, /ตัวเลขเกม/);
});
test('FEATURE_MAP: ราคา Energy / ความสนิท / ความหิวของอาหารไม่ตรง FOOD → ไม่ผ่าน และบอกชื่ออาหารกับค่าในโค้ด', () => {
  fmBad('ปลาย่าง 45 (+16 −60)', 'ปลาย่าง 40 (+16 −60)', /ปลาย่าง.*45/);
  fmBad('นม 15 (สนิท +4 หิว −20)', 'นม 15 (สนิท +5 หิว −20)', /นม.*\+4/);
  fmBad('ซูชิ 70 (+26 −100)', 'ซูชิ 70 (+26 −90)', /ซูชิ.*100/);
  fmBad('· ซูชิ 70 (+26 −100)', '', /อาหาร.*8/);
});
test('FEATURE_MAP: กติกาโคบังไม่ตรง KB → ไม่ผ่าน', () => {
  fmBad('จำได้แม่นข้อใหม่ +2', 'จำได้แม่นข้อใหม่ +3', /KB\.mast = 2/);
  fmBad('รับภารกิจ +5', 'รับภารกิจ +10', /KB\.claim = 5/);
  fmBad('+20 Energy +2 ความสนิท +5 โคบัง', '+20 Energy +2 ความสนิท +6 โคบัง', /KB\.claim = 5/);
  fmBad('สตรีค 7 วัน +30', 'สตรีค 7 วัน +35', /KB\.s7 = 30/);
  fmBad('30 วัน +100', '30 วัน +150', /KB\.s30 = 100/);
  fmBad('ยาวเกิน 300 รายการ', 'ยาวเกิน 500 รายการ', /KB\.keep = 300/);
});
test('FEATURE_MAP: ราคาของในร้านโคบังไม่ตรง KBI / KB.bag → ไม่ผ่าน', () => {
  fmBad('ลายขน 200', 'ลายขน 180', /ลายขน.*200/);
  fmBad('หายาก วิเชียรมาศ 300', 'หายาก วิเชียรมาศ 350', /coat:siamese.*300/);
  fmBad('ครบ 250 ข้อ', 'ครบ 200 ข้อ', /coat:calico.*250/);
  fmBad('เครื่องประดับ 100–200', 'เครื่องประดับ 100–180', /เครื่องประดับ.*100–200/);
  fmBad('ของแต่งห้อง 80–150', 'ของแต่งห้อง 80–200', /ของแต่งห้อง.*80–150/);
  fmBad('ถุงโชคดีราคา 150', 'ถุงโชคดีราคา 120', /KB\.bag = 150/);
});
test('FEATURE_MAP: เวลาส่ง ค่าส่งด่วน ราคาของเล่น และอาหารต่างประเทศของร้านออนไลน์ไม่ตรง NS_SHIP / KBI / FOOD → ไม่ผ่าน', () => {
  fmBad('ส่งปกติ 4 ชม.', 'ส่งปกติ 3 ชม.', /NS_SHIP\.std\.h = 4/);
  fmBad('ส่งด่วน 1 ชม.', 'ส่งด่วน 2 ชม.', /NS_SHIP\.exp\.h = 1/);
  fmBad('+10 Energy ถ้ามีอาหาร', '+15 Energy ถ้ามีอาหาร', /NS_SHIP\.exp\.en = 10/);
  fmBad('+20 โคบัง ถ้ามีของอื่น', '+25 โคบัง ถ้ามีของอื่น', /NS_SHIP\.exp\.kb = 20/);
  fmBad('คอนโดแมวไม้ 220 โคบัง', 'คอนโดแมวไม้ 250 โคบัง', /toy:tower p = 220/);
  fmBad('แซลมอนนึ่ง 60 Energy', 'แซลมอนนึ่ง 65 Energy', /FOOD salmon e = 60/);
});
test('FEATURE_MAP: เซียมซีวันนี้ (โคบังและโอกาส) เซียมซีลายขน และราคาเครื่องรางของศาลเจ้าไม่ตรง SHR_LUCK / SHR_KUJI / KBI → ไม่ผ่าน · 吉 ไม่ถูกนับใน 大吉', () => {
  fmBad('大吉 +10 โคบัง', '大吉 +12 โคบัง', /SHR_LUCK 大吉 kb = 10/);
  fmBad('· 吉 +5 โคบัง', '· 吉 +6 โคบัง', /SHR_LUCK 吉 kb = 5/);
  fmBad('凶 15%', '凶 20%', /SHR_LUCK 凶 w = 15/);
  fmBad('เซียมซีลายขน 150 โคบัง', 'เซียมซีลายขน 120 โคบัง', /SHR_KUJI = 150/);
  fmBad('เครื่องราง 4 แบบ ชิ้นละ 100', 'เครื่องราง 4 แบบ ชิ้นละ 80', /เครื่องราง.*100/);
});
test('FEATURE_MAP: ราคาข้าวกล่องที่ตู้กดตั๋วสถานี (FOOD me · เจ้าของยืนยัน 2026-12-01) และราคาร้านออนไลน์ที่เขียนเทียบไว้ไม่ตรงโค้ด → ไม่ผ่าน', () => {
  fmBad('ข้าวปั้นปลา 25 · ไข่ม้วน 20', 'ข้าวปั้นปลา 30 · ไข่ม้วน 20', /FOOD onigiri me = 25/);
  fmBad('ไข่ม้วน 20 · อุด้งร้อน', 'ไข่ม้วน 15 · อุด้งร้อน', /FOOD tamago me = 20/);
  fmBad('อุด้งร้อน 45 · ซูชิ', 'อุด้งร้อน 50 · ซูชิ', /FOOD udon me = 45/);
  fmBad('ซูชิ 60 (ร้านออนไลน์', 'ซูชิ 65 (ร้านออนไลน์', /FOOD sushi me = 60/);
  fmBad('ร้านออนไลน์ 30/25/55/70', 'ร้านออนไลน์ 30/25/50/70', /FOOD udon e = 55/);
});
test('FEATURE_MAP: ออนเซ็น ราคานม/ดังโงะ (FOOD me) ค่าทำความสะอาด ความสนิท วันที่สกปรกเต็ม และเกณฑ์เห็นฝุ่น ไม่ตรง ONS_* / FOOD → ไม่ผ่าน', () => {
  fmBad('นมอุ่นๆ 12 · ดังโงะ 16', 'นมอุ่นๆ 15 · ดังโงะ 16', /FOOD milk me = 12/);
  fmBad('ดังโงะ 16 (ร้านออนไลน์', 'ดังโงะ 18 (ร้านออนไลน์', /FOOD dango me = 16/);
  fmBad('ร้านออนไลน์ 15/20 รวมค่าส่ง', 'ร้านออนไลน์ 15/25 รวมค่าส่ง', /FOOD dango e = 20/);
  fmBad('ทำความสะอาด 20 โคบัง', 'ทำความสะอาด 25 โคบัง', /ONS_FEE = 20/);
  fmBad('สนิท +5 เมื่อเงางาม', 'สนิท +6 เมื่อเงางาม', /ONS_BOND = 5/);
  fmBad('สกปรกเต็มใน 3 วัน', 'สกปรกเต็มใน 4 วัน', /ONS_DAYS = 3/);
  fmBad('เห็นฝุ่นเมื่อสกปรก 50 ขึ้นไป', 'เห็นฝุ่นเมื่อสกปรก 40 ขึ้นไป', /ONS_MIN = 50/);
});
test('FEATURE_MAP: จำนวนคำที่ต้องจำได้แม่นเพื่อปลดล็อกสถานี ร้านสะดวกซื้อ ศาลเจ้า ไม่ตรง unlock.n ใน js/data/places.js → ไม่ผ่าน', () => {
  fmBad('สถานีล็อกจนจำคำหมวดสถานที่ได้ 10 คำ', 'สถานีล็อกจนจำคำหมวดสถานที่ได้ 12 คำ', /station unlock\.n = 10/);
  fmBad('ปลดล็อกด้วยคำหมวดของใช้ 10 คำ', 'ปลดล็อกด้วยคำหมวดของใช้ 8 คำ', /konbini unlock\.n = 10/);
  fmBad('ปลดล็อกด้วยคำหมวดทักทายและมารยาท 10 คำ', 'ปลดล็อกด้วยคำหมวดทักทายและมารยาท 5 คำ', /shrine unlock\.n = 10/);
});
test('FEATURE_MAP: ตู้กับข้าวชนิดละ / ค่าถุงคอนบินิไม่ตรง FMAX / KBN_BAG → ไม่ผ่าน · ประโยคที่มีตัวเลขหายไป → ไม่ผ่านและบอกให้แก้ตัวตรวจ', () => {
  fmBad('(ชนิดละไม่เกิน 9)', '(ชนิดละไม่เกิน 10)', /FMAX = 9/);
  fmBad('(ถุง 1 Energy)', '(ถุง 2 Energy)', /KBN_BAG = 1/);
  fmBad('สตรีค 7 วัน +30', 'สตรีคเจ็ดวันได้สามสิบ', /หาไม่เจอ.*tests\/check-feature-map\.js/);
});
// ---------- npm run check เตือนเมื่อ session หลาย repo ยังไม่มี hook ระดับโฟลเดอร์แม่ (tools/check.js · B2 2026-11-29) ----------
test('check: โฟลเดอร์แม่มี repo อื่นอยู่ด้วยแต่ยังไม่มี hook ของโฟลเดอร์แม่ → พิมพ์คำเตือนพร้อมคำสั่งแก้ (ไม่ทำให้ไม่ผ่าน) · ไม่มี repo อื่น → ไม่เตือน', () => {
  const par = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-par-'));
  const run = () => spawnSync('node', [path.join(ROOT, 'tools/check.js'), 'schema'], { cwd: ROOT, env: { ...process.env, CHECK_PARENT: par }, encoding: 'utf8' });
  let r = run(); assert.strictEqual(r.status, 0, r.stderr); assert(!/hook ยังไม่ทำงาน/.test(r.stdout), 'ไม่มี repo อื่นไม่ต้องเตือน');
  fs.mkdirSync(path.join(par, 'other/.git'), { recursive: true });
  r = run(); assert.strictEqual(r.status, 0, 'คำเตือนไม่ทำให้ check ไม่ผ่าน'); assert.match(r.stdout, /hook ยังไม่ทำงาน[\s\S]*install-parent\.js/);
  fs.rmSync(par, { recursive: true, force: true });
});

// ---------- ESLint กฎ kotoneko/class-prefix (tools/eslint-class-prefix.js): class ในโมดูลต้องมีคำนำหน้าของตัวเอง ----------
test('lint class-prefix: โมดูลใช้ class ที่ไม่มีคำนำหน้าของตัวเองและไม่อยู่ในรายการส่วนกลาง (เช่น .big ที่ชนกับปุ่มใหญ่เดิม) → ไม่ผ่าน · คำนำหน้าของตัวเอง / ส่วนกลาง / shic big → ผ่าน', () => {
  const { Linter } = require('eslint'), rule = require('../tools/eslint-class-prefix.js');
  const lint = code => new Linter({ configType: 'flat' }).verify(code, [{ files: ['**/*.js'], plugins: { kotoneko: { rules: { 'class-prefix': rule } } }, rules: { 'kotoneko/class-prefix': ['error', { prefixes: ['ns'] }] } }], 'js/netshop.js');
  const bad = lint('const a = `<div class="nspr big">x</div>`;');
  assert.strictEqual(bad.length, 1, JSON.stringify(bad)); assert.match(bad[0].message, /big/); assert.match(bad[0].message, /ns/);
  assert.strictEqual(lint('const a = `<b class="nsrow st">${1}</b><span class="shic big">x</span>`; const b = \'<i class="btns">\';').length, 0, 'คำนำหน้าตัวเอง ส่วนกลาง และ shic big ใช้ได้');
  assert.strictEqual(lint('const a = `<b class="nsrow${on ? \' on\' : \'\'}">x</b>`;').length, 0, 'ส่วนที่เป็นนิพจน์ไม่ตรวจ');
  assert.strictEqual(lint('const a = \'<div class="kbtag">\';').length, 1, 'คำนำหน้าของโมดูลอื่นไม่ผ่าน');
  const cfg = fs.readFileSync(path.join(ROOT, 'eslint.config.mjs'), 'utf8');
  assert(/js\/netshop\.js/.test(cfg) && /js\/shrine\.js/.test(cfg) && /class-prefix/.test(cfg), 'eslint.config.mjs ต้องเปิดกฎให้ js/netshop.js และ js/shrine.js');
});

test('lint body-class: ชื่อ class ที่แอปใส่ให้ body (เช่น ota-on) ใช้ซ้ำกับชิ้นส่วนในหน้าจอ → ไม่ผ่าน แม้คำนำหน้าถูกหรืออยู่ในนิพจน์ ${…} · คำสั่ง body.classList เอง ชื่ออื่น และ selector body.x → ผ่าน · กฎเปิดกับทุกไฟล์ของแอป', () => {
  const { Linter } = require('eslint'), rule = require('../tools/eslint-body-class.js');
  assert.deepStrictEqual(rule.bodyClasses(["document.body.classList.add('ota-on', 'zz-a'); o.classList.add('no')", "document.documentElement.classList.toggle(\"zz-b\", on)", '<body class="zz-c">']), ['ota-on', 'zz-a', 'zz-b', 'zz-c']);
  const lint = code => new Linter({ configType: 'flat' }).verify(code, [{ files: ['**/*.js'], plugins: { kotoneko: { rules: { 'body-class': rule } } }, rules: { 'kotoneko/body-class': ['error', { names: ['ota-on'] }] } }], 'js/chatlib.js');
  for (const bad of ["const a = `<b class=\"ota-cd ${o ? 'ota-on' : 'ota-lk'}\">x</b>`;", 'const a = `<b class="ota-cd ota-on">x</b>`;', "e.classList.add('ota-on');", "e.className = 'ota-cd ota-on';"]) { const r = lint(bad); assert.strictEqual(r.length, 1, bad + JSON.stringify(r)); assert.match(r[0].message, /ota-on/); assert.match(r[0].message, /body/) }
  for (const ok of ["document.body.classList.add('ota-on'); document.body.classList.remove('ota-on');", "const a = `<b class=\"ota-cd ${o ? 'ota-cdo' : 'ota-on2'}\">x</b>`;", "document.querySelector('body.ota-on .ota-no');"]) assert.deepStrictEqual(lint(ok), [], ok);
  const out = spawnSync('npx', ['eslint', '--stdin', '--stdin-filename', 'js/pet.js'], { cwd: ROOT, encoding: 'utf8', input: "function zzCard() { return '<b class=\"ota-on\">x</b>' }\n" }); assert.match(out.stdout, /kotoneko\/body-class/, 'eslint.config.mjs ต้องเปิดกฎกับไฟล์ที่ไม่ใช่เจ้าของชื่อด้วย\n' + out.stdout + out.stderr);
});

// ---------- tools/item-art.js: ตัวช่วยวาดของพิกเซล 32×32 (C3 2026-12-24) ----------
test('item-art: วาดแครอทด้วยเครื่องมือได้พิกเซลเดียวกับรูป rcarrot ใน js/foodart.js ที่เจ้าของอนุมัติ · สีที่ไม่มีในชุดสีได้ตัวอักษรใหม่ไม่ชนตัวเดิม · ตัวอักษรหมด = error บอกจำนวนสี', () => {
  const { El, Ca, Un, L, paint, toArt } = require('../tools/item-art.js'), box = {};
  require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'js/foodart.js'), 'utf8').replace(/const (FPAL|FOODART)/g, 'var $1'), box);
  const CA = ['#ffb873', '#ee9447', '#cc7230'], LF = ['#b5dc8c', '#8cc56f', '#5e9a48'], x = 21.6, y = 12.4, s = .95, d = 1.6;
  const leaf = [L(Un(Ca(x, y, x + d - 3 * s, y - 7 * s, .8), El(x + d - 3.6 * s, y - 7.4 * s, 2 * s, 1.7 * s)), LF), L(Un(Ca(x, y, x + d + 3 * s, y - 7 * s, .8), El(x + d + 3.6 * s, y - 7 * s, 2 * s, 1.7 * s)), LF), L(Un(Ca(x, y, x + d, y - 8.6 * s, .8), El(x + d, y - 9 * s, 2 * s, 2 * s)), LF, { e: '#3f7434' })];
  const root = L(Ca(19.6, 13.6, 6.2, 26.4, 5, 1.4), CA, { t: (u, v, c) => (u * 2 + v * 3) % 11 === 0 ? '#cc7230' : c }), pic = paint([...leaf, root], { sh: [14, 20], dots: [[17, 12, '#ffd9ae'], [16, 13, '#ffd9ae'], [15, 14, '#ffd9ae']] });
  const same = toArt(pic, box.FPAL); assert.deepStrictEqual(same.rows, [...box.FOODART.rcarrot]); assert.deepStrictEqual(same.add, {}, 'สีเดิมต้องไม่เพิ่มซ้ำ');
  const fresh = toArt(paint([L(El(16, 16, 8, 8), ['#010203', '#040506', '#070809'])]), box.FPAL), added = Object.values(fresh.add); assert.deepStrictEqual(added.slice().sort(), ['#010203', '#040506', '#070809']); for (const ch of Object.keys(fresh.add)) { assert(!(ch in box.FPAL) && ch.length === 1 && ch !== '.', ch); assert(fresh.rows.some(r => r.includes(ch))); } assert(fresh.rows.length === 32 && fresh.rows.every(r => [...r].length === 32));
  const many = Array.from({ length: 32 }, (_, v) => Array.from({ length: 32 }, (_, u) => '#' + (v * 32 + u + 0x100000).toString(16))); assert.throws(() => toArt(many, box.FPAL), /ตัวอักษรไม่พอ.*สี/);
});
// ---------- tools/mutate.js: ใส่ของผิดทีละแบบแล้วดูว่า test จับได้ไหม (C9 2026-12-23) ----------
{
  const md = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-mutate-')), app = path.join(md, 'app'); fs.mkdirSync(path.join(app, 'tests'), { recursive: true }); fs.mkdirSync(path.join(app, 'node_modules'));
  fs.writeFileSync(path.join(app, 'a.js'), 'const ear = 4, tail = 11;\n');
  fs.writeFileSync(path.join(app, 'tests/e2e.js'), "const s = require('fs').readFileSync(__dirname + '/../a.js', 'utf8'), w = process.argv[2]; if (w === 'หู') { const ok = s.includes('ear = 4'); console.log(ok ? 'ผ่านทั้งหมด 1 ข้อ' : '  ✗ หู\\nไม่ผ่าน 1/1'); process.exit(ok ? 0 : 1); } if (w === 'แดง') { console.log('ไม่ผ่าน 1/1'); process.exit(1); } console.log('ผ่านทั้งหมด 0 ข้อ');\n");
  const mut = list => { const f = path.join(md, 'list.js'); fs.writeFileSync(f, 'module.exports = ' + JSON.stringify(list)); return spawnSync('node', [path.join(ROOT, 'tools/mutate.js'), f], { cwd: app, encoding: 'utf8', timeout: 60000 }); };
  const high = { name: 'หูสูงเกิน', file: 'a.js', from: 'ear = 4', to: 'ear = 9', test: 'หู' }, fat = { name: 'หางใหญ่', file: 'a.js', from: 'tail = 11', to: 'tail = 30', test: 'หู' };
  test('mutate: test จับของผิดได้ทุกแบบ → exit 0 · มีแบบที่จับไม่ได้ → exit 1 บอกชื่อแบบ · ไฟล์จริงไม่ถูกแก้', () => {
    const ok = mut([high]); assert.strictEqual(ok.status, 0, ok.stdout + ok.stderr); assert.match(ok.stdout, /หูสูงเกิน/);
    const bad = mut([high, fat]); assert.strictEqual(bad.status, 1, bad.stdout + bad.stderr); assert.match(bad.stdout, /จับไม่ได้ 1\/2.*หางใหญ่/);
    assert.strictEqual(fs.readFileSync(path.join(app, 'a.js'), 'utf8'), 'const ear = 4, tail = 11;\n');
  });
  test('mutate: ผลที่เชื่อไม่ได้ต้องหยุดและบอกสาเหตุ (exit 2): ข้อความเดิมไม่ได้มีที่เดียว · คำไม่ตรงชื่อ test · test ล้มอยู่แล้วก่อนใส่ของผิด', () => {
    for (const [o, re] of [[{ from: 'ไม่มี' }, /พบ 0 ที่/], [{ from: ' = ' }, /พบ 2 ที่/], [{ test: 'ไม่มีข้อนี้' }, /0 ข้อ/], [{ test: 'แดง' }, /ก่อนใส่ของผิด/]]) { const r = mut([{ ...high, ...o }]); assert.strictEqual(r.status, 2, r.stdout + r.stderr); assert.match(r.stderr, re); }
  });
  fs.rmSync(md, { recursive: true, force: true });
}

// ---------- ESLint: ห้ามเก็บแนวจอ/ขนาดจอจาก matchMedia ไว้ใช้ภายหลัง (corrections-log "หน้าที่วัดขนาดเองต้องวัดใหม่เมื่อจอเปลี่ยน" · B7 2026-12-23) ----------
test('lint แนวจอ: เก็บ matchMedia เรื่องแนวจอหรือขนาดจอไว้ในตัวแปร → ไม่ผ่าน บอกให้ใช้ scrTall scrWide scrOn · ถามค่าใหม่ทุกครั้ง ฟัง change และเรื่องลดการเคลื่อนไหว/ธีม → ใช้ได้', () => {
  const bad = ["const A1 = matchMedia('(orientation:portrait) and (min-width:700px)');", "let a2 = window.matchMedia('(min-width:900px)');", "const A3 = matchMedia('(max-height:500px)').matches;", "let a4; a4 = matchMedia('(orientation:landscape)');"];
  const ok = ["const B1 = matchMedia('(prefers-reduced-motion: reduce)');", "const B2 = () => matchMedia('(max-height:500px)').matches;", "matchMedia('(orientation:portrait)').addEventListener('change', B2);", "const B3 = matchMedia('(prefers-color-scheme: dark)').matches;"];
  const r = spawnSync('npx', ['eslint', '--stdin', '--stdin-filename', 'js/learn.js', '-f', 'json'], { cwd: ROOT, input: [...bad, ...ok].join('\n') + '\n', encoding: 'utf8' });
  const hit = JSON.parse(r.stdout)[0].messages.filter(m => /scrOn/.test(m.message)).map(m => m.line); assert.deepStrictEqual(hit, [1, 2, 3, 4], r.stdout.slice(0, 600));
});

// ---------- ESLint: บั๊กหลังบ้าน v305 (ข้อความ error กลายเป็น HTML · ถามเซิร์ฟเวอร์ไม่ได้ถูกตีความเป็น "ไม่มี") ----------
const lintAs = (file, lines, re) => { const r = spawnSync('npx', ['eslint', '--stdin', '--stdin-filename', file, '-f', 'json'], { cwd: ROOT, input: lines.join('\n') + '\n', encoding: 'utf8' }); return JSON.parse(r.stdout)[0].messages.filter(m => re.test(m.message)).map(m => m.line) };
test('lint toast: ใส่ข้อความ error ดิบใน toast() → ไม่ผ่าน ทั้งต่อข้อความ template และ || · ผ่าน esc() หรือข้อความตายตัว → ใช้ได้', () => {
  const bad = ["const a1 = e => toast(e.message);", "const a2 = e => toast('ไม่สำเร็จ: ' + e.message);", "const a3 = e => toast(`ไม่สำเร็จ: ${e.message}`);", "const a4 = e => toast(e.message || 'ไม่สำเร็จ');", "const a5 = e => toast(e.status === 404 ? 'ไม่มี' : 'ไม่สำเร็จ: ' + e.message);"];
  const ok = ["const b1 = e => toast('ไม่สำเร็จ: ' + esc(e.message));", "const b2 = e => toast(/expired/.test(e.message) ? 'หมดอายุ' : 'ไม่สำเร็จ');", "const b3 = e => toast(`ไม่สำเร็จ: ${esc(e.message)}`);"];
  assert.deepStrictEqual(lintAs('js/packs.js', [...bad, ...ok], /esc\(/), [1, 2, 3, 4, 5]);
});
test('lint ถามเซิร์ฟเวอร์ไม่ได้: catch ของ sb() ที่กลืน error แล้วไปต่อ → ไม่ผ่าน · ดู e.status โยนต่อ บอกผู้ใช้ หรือ keepOld() → ใช้ได้', () => {
  const bad = ["const a1 = async () => { let v = false; try { v = (await sb('/x')) === true } catch (e) { console.warn('ถือว่าไม่ใช่', e) } return v };", "const a2 = async () => { let v = null; try { v = await sb('/x') } catch { v = [] } return v };", "const a3 = () => sb('/x').catch(() => null);"];
  const ok = ["const b1 = async () => { let v = null; try { v = await sb('/x') } catch (e) { if (e.status !== 404) throw e } return v };", "const b2 = async () => { try { await sb('/x') } catch (e) { toast('ไม่สำเร็จ: ' + esc(e.message)) } };", "const b3 = async () => { try { PS = await sb('/x') } catch (e) { keepOld('อ่านไม่ได้', e) } };", "const b4 = s => { try { return JSON.parse(s) } catch { return null } };"];
  assert.deepStrictEqual(lintAs('js/packs.js', [...bad, ...ok], /keepOld/), [1, 2, 3]);
});

// ---------- tools/db-check.js: เทียบฐานข้อมูลจริงกับ schema.sql (C2 2026-12-27) ----------
test('db-check: บอกชื่อสิ่งที่ของจริงยังไม่มี ไม่เหมือน และมีเกิน · ตรงกันทั้งหมด → ไม่มีรายการ · คำสั่งที่ใช้กับของจริงอ่านอย่างเดียว', () => {
  const { diff } = require('../tools/db-check.js'), want = [{ k: 'policy a', h: '1' }, { k: 'trigger b', h: '2' }, { k: 'index c', h: '3' }];
  assert.deepStrictEqual(diff(want, want.slice().reverse()), []);
  assert.deepStrictEqual(diff(want, [{ k: 'policy a', h: '1' }, { k: 'trigger b', h: 'x' }, { k: 'ฟังก์ชัน z', h: '9' }]), ['ของจริงยังไม่มี: index c', 'ไม่เหมือน schema.sql: trigger b', 'มีแต่ในของจริง: ฟังก์ชัน z']);
  const sql = fs.readFileSync(path.join(ROOT, 'tools/db-check.sql'), 'utf8').replace(/--.*/g, '').replace(/'[^']*'/g, "''"); assert.match(sql.trim(), /^select [^;]*;$/s); assert.doesNotMatch(sql, /\b(insert|update|delete|drop|alter|create|grant|revoke|truncate)\b/i);
});

// รัน schema.sql ใน Postgres จริง (ชั่วคราว) · CI ใช้ Postgres ที่มากับเครื่อง ubuntu
test('db-check: ฐานข้อมูลต่างจาก schema.sql ทีละอย่าง (สิทธิ์ของฟังก์ชันชำระเงิน คอลัมน์ ชนิด not null default policy trigger RLS) → จับได้ทุกแบบ', () => {
  const { diff, withDb } = require('../tools/db-check.js'), own = kind => `drop policy "progress_select_own" on public.progress; create policy "progress_select_own" on public.progress as ${kind} for select to authenticated using ((select auth.uid()) = user_id)`;
  const Q = [['revoke insert on public.purchases from service_role', 'สิทธิ์ purchases service_role'], ['alter table public.purchases drop column currency', 'คอลัมน์ purchases.currency'], ['alter table public.purchases alter column amount type text', 'คอลัมน์ purchases.amount'], ['alter table public.purchases alter column livemode drop not null', 'คอลัมน์ purchases.livemode'], ['alter table public.refund_requests alter column email drop default', 'คอลัมน์ refund_requests.email'],
    ['alter table public.purchases disable trigger purchases_forward', 'trigger purchases.purchases_forward'], [own('restrictive'), 'policy progress.progress_select_own'], ['grant execute on function public.dup_purchases() to anon', 'ฟังก์ชัน dup_purchases'], ['alter table public.purchases disable row level security', 'ตาราง purchases (RLS)'], ['grant truncate on public.progress to authenticated', 'สิทธิ์ progress authenticated']];
  withDb(({ sql, rows, schema }) => { const want = rows(); schema(); assert.deepStrictEqual(diff(want, rows()), [], 'รันทับซ้ำต้องได้ผลเท่าเดิม');
    for (const [q, hit] of Q) { sql('create database t template postgres'); sql(q, 't'); const d = diff(want, rows('t')); assert(d.some(x => x.includes(hit)), `${q} → ${d.join(' · ') || 'บอกว่าตรงกัน'}`); sql('drop database t'); } });
});
test('schema.sql ใน Postgres จริง: dup_purchases ให้ผู้ดูแลเห็นเฉพาะใบที่ซ้ำ คนอื่นได้รายการว่าง ไม่เข้าสู่ระบบเรียกไม่ได้ · ใบที่คืนเงินหรือแพ้ข้อพิพาทแล้วเปลี่ยนสถานะไม่ได้', () => {
  const { withDb } = require('../tools/db-check.js'), id = n => `00000000-0000-4000-8000-00000000000${n}`, fail = (sql, q, re) => { try { sql(q) } catch (e) { return assert.match(e.stderr, re) } assert.fail('ต้องถูกปฏิเสธ: ' + q) };
  withDb(({ sql }) => { sql(`insert into auth.users (id, email) values ('${id(1)}', 'a@b.co'), ('${id(2)}', 'c@d.co'), ('${id(9)}', 'admin@x.co'); insert into public.admins values ('${id(9)}');
      insert into public.purchases (session_id, user_id, level, status, livemode) values ('a1', '${id(1)}', 'n4', 'paid', true), ('a2', '${id(1)}', 'n4', 'paid', true), ('a3', '${id(1)}', 'n3', 'paid', true), ('a4', '${id(1)}', 'n4', 'paid', false), ('b1', '${id(2)}', 'n4', 'paid', true), ('b2', '${id(2)}', 'n4', 'refunded', true), ('g1', null, 'n4', 'paid', true), ('g2', null, 'n4', 'paid', true);`);
    const as = n => sql(`set request.uid = '${id(n)}'; set role authenticated; select email, level, livemode from public.dup_purchases();`); assert.strictEqual(as(9), 'a@b.co|n4|t\na@b.co|n4|t'); assert.strictEqual(as(1), '');
    fail(sql, 'set role anon; select * from public.dup_purchases();', /permission denied/); fail(sql, `set request.uid = '${id(1)}'; set role authenticated; select * from public.purchases;`, /permission denied/);
    sql("update public.purchases set status = 'disputed' where session_id = 'a2'"); assert.strictEqual(as(9), '', 'ปิดใบที่เกินแล้วรายการหาย'); for (const [s, to] of [['a2', 'paid'], ['a2', 'refunded'], ['b2', 'paid'], ['b2', 'disputed']]) fail(sql, `update public.purchases set status = '${to}' where session_id = '${s}'`, /เปลี่ยนสถานะเป็น/); fail(sql, "update public.purchases set status = 'weird' where session_id = 'b1'", /purchases_status_check/); });
});

// ---------- tools/anim-record.js: บันทึกอนิเมชันจากแอปจริงเป็นหน้าเล่น (corrections-log "งานอนิเมชันต้องส่งเป็นหน้าที่เล่นได้จริง" · B1 2026-11-30) ----------
{
  const ad = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-anim-')), seed = { goal: 20, days: {}, pet: { name: 'ทดสอบ', sp: 0, energy: 0, bond: 0, d: null, trait: 0, min: 10, lv: 'N5', goal: 'x' } };
  const rec = (name, shot, canvas = '#petcv') => { const spec = path.join(ad, name + '.js'), out = path.join(ad, name);
    fs.writeFileSync(spec, 'module.exports = ' + JSON.stringify({ seed, canvas, shots: [{ id: 'happy', label: 'ดีใจ', ...shot }] }));
    return { out, r: spawnSync('node', [path.join(ROOT, 'tools/anim-record.js'), spec, out], { encoding: 'utf8', timeout: 90000 }) } };
  test('anim-record: บันทึกเฟรมจากผืนผ้าใบของแอปจริง ได้แผ่นภาพ frames.json และหน้าเล่น (index.html) ที่มีปุ่มช้า ½ ¼ และดูทีละเฟรม', () => {
    const { out, r } = rec('ok', { start: "PixelCat.act('happy', 700)", done: "PixelCat._t.cat.mode === 'sit'", max: 120 });
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    const m = JSON.parse(fs.readFileSync(path.join(out, 'frames.json'), 'utf8'));
    assert(m.happy && m.happy.n >= 10 && m.happy.ts.length === m.happy.n && m.happy.ts.every((t, i) => !i || t > m.happy.ts[i - 1]), JSON.stringify(m.happy && m.happy.n));
    assert(fs.statSync(path.join(out, 'happy.png')).size > 1000, 'แผ่นภาพเฟรม');
    const h = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
    assert(/ดีใจ/.test(h) && /data-v="0\.25"/.test(h) && /id="prev"/.test(h) && /id="next"/.test(h), 'หน้าเล่นมีชื่อชุด ปุ่มช้า ¼ และปุ่มทีละเฟรม');
    assert(/^<!DOCTYPE html>\s*<html lang="th">\s*<meta charset="utf-8">/.test(h), 'หน้าเล่นต้องบอกรหัสตัวอักษรเอง ไม่งั้นเปิดจากที่ที่ไม่ส่ง charset แล้วภาษาไทยเพี้ยน: ' + h.slice(0, 80));
  });
  test('anim-record: หน้ามี JavaScript error → ไม่ผ่าน และบอกข้อความ error', () => {
    const { r } = rec('err', { start: "setTimeout(() => { throw new Error('ทดสอบพัง') }, 30)", done: 'false', max: 30 });
    assert.notStrictEqual(r.status, 0); assert.match(r.stderr, /ทดสอบพัง/);
  });
  test('anim-record: อนิเมชันไม่จบภายในจำนวนเฟรมที่กำหนด → ไม่ผ่าน (ไม่ส่งหน้าเล่นที่ตัดกลางท่า)', () => {
    const { out, r } = rec('long', { start: "PixelCat.act('happy', 60000)", done: "PixelCat._t.cat.mode === 'sit'", max: 15 });
    assert.notStrictEqual(r.status, 0); assert.match(r.stderr, /ไม่จบ/); assert(!fs.existsSync(path.join(out, 'index.html')), 'ไม่สร้างหน้าเล่น');
  });
  test('anim-record: ผืนผ้าใบที่สร้างใน before (เช่นหน้าต่างแปรงขนของออนเซ็น) บันทึกได้ · หาผืนผ้าใบหลังรัน before (C6 2026-12-01)', () => {
    const before = "const c = document.createElement('canvas'); c.id = 'late'; c.width = 20; c.height = 10; document.body.appendChild(c); window.__k = 0;";
    const start = "window.__iv = setInterval(() => { const g = document.getElementById('late').getContext('2d'); g.fillStyle = '#' + (100 + window.__k * 40).toString(16).padStart(3, '0'); g.fillRect(0, 0, 20, 10); window.__k++ }, 60)";
    const { out, r } = rec('late', { before, start, done: 'window.__k >= 5', max: 60 }, '#late');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    const m = JSON.parse(fs.readFileSync(path.join(out, 'frames.json'), 'utf8'));
    assert(m.happy && m.happy.n >= 5 && m.happy.w === 20 && m.happy.h === 10, 'บันทึกจากผืนผ้าใบ #late ขนาด 20×10: ' + JSON.stringify(m.happy && [m.happy.n, m.happy.w, m.happy.h]));
  });
  fs.rmSync(ad, { recursive: true, force: true });
}

// ---------- tools/proto-shots.js ภาพแบบ anim: ต้นแบบที่มีอนิเมชันต้องมีหน้าเล่น (corrections-log "งานอนิเมชันต้องส่งเป็นหน้าที่เล่นได้จริง" ครบ 3 ครั้ง · B1 2026-12-03) ----------
{
  const pd = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-proto-')), seed = { goal: 20, days: {}, pet: { name: 'ทดสอบ', sp: 0, energy: 0, bond: 0, d: null, trait: 0, min: 10, lv: 'N5', goal: 'x' } };
  fs.writeFileSync(path.join(pd, 'raf.js'), "function prMove(){const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:40px;height:40px;background:#e33;z-index:9999';document.body.appendChild(d);const t0=performance.now();window.prDone=false;"
    + "const f=now=>{const k=Math.min(1,(now-t0)/400);d.style.transform='translate3d('+(k*200)+'px,0,0)';if(k<1)requestAnimationFrame(f);else window.prDone=true};requestAnimationFrame(f)}");
  fs.writeFileSync(path.join(pd, 'kf.js'), "function prPop(){const s=document.createElement('style');s.textContent='@keyframes pr-pop{from{transform:scale(.2)}to{transform:scale(1)}}.pr-pop{animation:pr-pop .3s ease-out}';document.head.appendChild(s);"
    + "const d=document.createElement('div');d.className='pr-pop';d.style.cssText='position:fixed;left:60px;top:60px;width:60px;height:60px;background:#36c;z-index:9999';document.body.appendChild(d)}");
  const shots = (name, variants, list, more = {}) => { const spec = path.join(pd, name + '.js'), out = path.join(pd, name);
    fs.writeFileSync(spec, 'module.exports = ' + JSON.stringify({ seed, viewport: { width: 320, height: 240 }, variants, shots: list, ...more }));
    return { out, r: spawnSync('node', [path.join(ROOT, 'tools/proto-shots.js'), spec, out], { encoding: 'utf8', timeout: 120000 }) } };
  test('proto-shots: ไฟล์ต้นแบบมี requestAnimationFrame หรือ @keyframes แต่ spec ไม่มีภาพ anim: → ไม่ผ่าน บอกชื่อไฟล์ และไม่ถ่ายภาพเลย', () => {
    const { out, r } = shots('still', { a: ['raf.js'], b: ['kf.js'] }, [['1-move', 'prMove()']]);
    assert.notStrictEqual(r.status, 0, r.stdout); assert.match(r.stderr, /ต้นแบบมีอนิเมชันแต่ยังไม่มีหน้าเล่น/);
    assert.match(r.stderr, /raf\.js[\s\S]*requestAnimationFrame/); assert.match(r.stderr, /kf\.js[\s\S]*@keyframes/);
    assert(!fs.existsSync(out) || !fs.readdirSync(out).length, 'ไม่ถ่ายภาพก่อนแก้ spec');
  });
  test('proto-shots: ภาพ anim: บันทึกหน้าจอแอปทีละเฟรมด้วยนาฬิกาจำลอง (rAF และ @keyframes) เป็นไฟล์ <แบบ>-<ชื่อ>.anim.html ที่มีปุ่มปกติ ½ ¼ เล่นวน และแถบเลื่อน', () => {
    const { out, r } = shots('anim', { a: ['raf.js', 'kf.js'] }, [['1-still', 'void 0'], { name: '2-move', anim: 'prMove()', done: 'window.prDone', max: 40 }, { name: '3-pop', anim: 'prPop()', max: 12 }]);
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    assert(fs.existsSync(path.join(out, 'a-1-still.png')), 'ภาพนิ่งยังถ่ายตามเดิม');
    const frames = f => { const h = fs.readFileSync(path.join(out, f), 'utf8');
      assert(/data-v="0\.5"/.test(h) && /data-v="0\.25"/.test(h) && /type="range"/.test(h) && /id="loop"/.test(h), f + ' ต้องมีปุ่มปกติ ½ ¼ เล่นวน และแถบเลื่อน');
      return JSON.parse(h.match(/<script id="frames" type="application\/json">([\s\S]*?)<\/script>/)[1]) };
    const m = frames('a-2-move.anim.html');
    assert(m.ts.length >= 12 && m.ts.length === m.src.length, 'อย่างน้อย 12 เฟรมใน 400 ms: ' + m.ts.length);
    assert(m.ts.every((t, i) => !i || t - m.ts[i - 1] === m.ts[1] - m.ts[0]), 'เฟรมห่างเท่ากันตามนาฬิกาจำลอง: ' + m.ts.slice(0, 5));
    assert.notStrictEqual(m.src[0], m.src[m.src.length - 1], 'ของต้องขยับระหว่างเฟรมแรกกับเฟรมสุดท้าย');
    const k = frames('a-3-pop.anim.html');
    assert(k.ts.length === 12 && k.src[0] !== k.src[6], '@keyframes ต้องเดินตามนาฬิกาจำลอง: ' + k.ts.length);
  });
  // ภาพพิกเซลของต้นแบบต้องมีรายละเอียด (corrections-log "ต้นแบบหน้าจอที่เลียนของจริงต้องมีรายละเอียดแบบของจริงตั้งแต่รอบแรก" ครบ 4 ครั้ง · B1 2026-12-18): ผืนผ้าใบใหม่ของต้นแบบที่เห็นบนจอ ≥ 2,000 จุด ต้องมีอย่างน้อย 24 สี (ผืนเดิมของแอปไม่นับ · B2)
  test('proto-shots: ผืนผ้าใบใหม่ของต้นแบบน้อยกว่า 24 สี → ไม่ผ่าน "ภาพเรียบเกินไป" บอกชื่อภาพ · ผืนที่มีรายละเอียดผ่าน', () => {
    fs.writeFileSync(path.join(pd, 'pflat.js'), "function prFlat(){const c=document.createElement('canvas');c.width=120;c.height=80;c.style.cssText='position:fixed;left:0;top:0;z-index:9999';const g=c.getContext('2d');g.fillStyle='#9a6a3e';g.fillRect(0,0,120,80);g.fillStyle='#7d532e';g.fillRect(0,40,120,4);document.body.appendChild(c)}");
    fs.writeFileSync(path.join(pd, 'prich.js'), "function prRich(){const c=document.createElement('canvas');c.width=120;c.height=80;c.style.cssText='position:fixed;left:0;top:0;z-index:9999';const g=c.getContext('2d');for(let i=0;i<40;i++){g.fillStyle='hsl('+i*9+',60%,50%)';g.fillRect(i*3,0,3,80)}document.body.appendChild(c)}");
    const f = shots('flat', { a: ['pflat.js'] }, [['1-desk', 'prFlat()']], { ref: ['room'] });
    assert.notStrictEqual(f.r.status, 0, f.r.stdout); assert.match(f.r.stderr, /ภาพเรียบเกินไป[\s\S]*a-1-desk[\s\S]*2 สี/);
    fs.writeFileSync(path.join(pd, 'pmid.js'), "function prMid(){const c=document.createElement('canvas');c.className='pm-desk';c.width=120;c.height=80;c.style.cssText='position:fixed;left:0;top:0;z-index:9999';const g=c.getContext('2d');for(let i=0;i<12;i++){g.fillStyle='hsl('+i*30+',60%,50%)';g.fillRect(i*10,0,10,80)}document.body.appendChild(c)}");
    const m = shots('mid', { a: ['pmid.js'] }, [['1-desk', 'prMid()']], { ref: ['room'] }); // ผืนใหม่ของต้นแบบ 12 สี (เกณฑ์ 24) ไม่ผ่าน · ผืนเดิมของแอป (ฉากแมว 14–23 สีบางผืน) ไม่ถูกนับ (B2 2026-12-18)
    assert.notStrictEqual(m.r.status, 0, m.r.stdout); assert.match(m.r.stderr, /ภาพเรียบเกินไป[\s\S]*\.pm-desk[\s\S]*12 สี/);
    const g = shots('rich', { a: ['prich.js'] }, [['1-desk', 'prRich()']], { ref: ['room'] });
    assert.strictEqual(g.r.status, 0, g.r.stdout + g.r.stderr);
  });
  // 2026-12-18 เจ้าของ "ในฉากหลังของฤดูหนาว ยังมีหิมะในฉากกองกันแปลกๆอยู่": ผืนต่อของฉากสูงใช้ class ของแอป (scext) ต้นแบบวาดทับแล้วไม่ถูกนับ (corrections-log "ต้นแบบหน้าจอที่เลียนของจริง…" ครบ 7 · B1)
  test('proto-shots: ต้นแบบวาดผืนต่อของฉากสูง (canvas.scext) ใหม่จนเรียบ → ไม่ผ่าน "ภาพเรียบเกินไป" · ผืนต่อเดิมของแอปผ่าน', () => {
    const tall = { viewport: { width: 820, height: 1180 }, ref: ['room'] };
    fs.writeFileSync(path.join(pd, 'pext.js'), "function prExt(){const o=PixelCat.ext;PixelCat.ext=()=>{};o(null);const c=document.querySelector('canvas.scext'),g=c.getContext('2d');g.fillStyle='#eef4fb';g.fillRect(0,0,c.width,c.height);g.fillStyle='#cfdcec';g.fillRect(0,20,c.width,6)}");
    const f = shots('extflat', { a: ['pext.js'] }, [['1-snow', 'prExt()']], tall);
    assert.notStrictEqual(f.r.status, 0, f.r.stdout); assert.match(f.r.stderr, /ภาพเรียบเกินไป[\s\S]*a-1-snow[\s\S]*\.scext[\s\S]*2 สี/);
    // วาดฉากใหม่ผ่าน PixelWorld.scenes (ทางที่ skill prototype-compare แนะนำ) ผืนต่อได้ภาพจากฉากเดียวกัน
    fs.writeFileSync(path.join(pd, 'pscn.js'), "Object.assign(PixelWorld.scenes.garden,{back:c=>{c.fillStyle='#eef4fb';c.fillRect(-400,-400,1200,1200);c.fillStyle='#cfdcec';c.fillRect(-400,-20,1200,6)},items:null,fg:null,glow:null,front:()=>{}});function prScn(){M.place={at:'garden',got:['garden']};goTab('home')}");
    const h = shots('extscene', { a: ['pscn.js'] }, [['1-snow', 'prScn()']], tall); assert.notStrictEqual(h.r.status, 0, h.r.stdout); assert.match(h.r.stderr, /ภาพเรียบเกินไป[\s\S]*\.scext/);
    fs.writeFileSync(path.join(pd, 'pnone.js'), 'function prNone(){}');
    const k = shots('extreal', { a: ['pnone.js'] }, [['1-home', "if(!document.querySelector('canvas.scext'))throw new Error('ฉากไม่สูง')"]], tall); assert.strictEqual(k.r.status, 0, k.r.stdout + k.r.stderr);
  });
  // จอแนวนอน ฉากอยู่ใน .scwide > canvas (js/place.js hWide) · 2027-01-01 reviewer ของ PR #116: ฉาก 2 สีแบบเดียวกันไม่ผ่านบนจอแนวตั้งแต่ผ่านบน iPad แนวนอน (เจ้าของอนุมัติ 2027-01-02)
  test('proto-shots: ต้นแบบวาดฉากบน iPad แนวนอน (.scwide) จนเรียบ → ไม่ผ่าน "ภาพเรียบเกินไป" · ฉากแนวนอนเดิมของแอปผ่าน', () => {
    const wide = { viewport: { width: 1180, height: 820 }, ref: ['room'] };
    fs.writeFileSync(path.join(pd, 'pwide.js'), "Object.assign(PixelWorld.scenes.garden,{back:c=>{c.fillStyle='#eef4fb';c.fillRect(-400,-400,1200,1200);c.fillStyle='#cfdcec';c.fillRect(-400,-10,1200,6)},items:null,fg:null,glow:null,front:()=>{}});function prWide(){M.place={at:'garden',got:['garden']};goTab('home')}");
    const h = shots('wideflat', { a: ['pwide.js'] }, [['1-snow', 'prWide()']], wide);
    assert.notStrictEqual(h.r.status, 0, h.r.stdout); assert.match(h.r.stderr, /ภาพเรียบเกินไป[\s\S]*a-1-snow[\s\S]*\.scwide>canvas[\s\S]*มี 2 สี/);
    fs.writeFileSync(path.join(pd, 'pwnone.js'), 'function prNone(){}');
    const k = shots('widereal', { a: ['pwnone.js'] }, [['1-home', "if(!document.querySelector('.scwide>canvas'))throw new Error('ฉากไม่ใช่แนวนอน')"]], wide); assert.strictEqual(k.r.status, 0, k.r.stdout + k.r.stderr);
  });
  // ต้นแบบที่วาดภาพเองต้องอ้างอิงฉากจริงของแอป (corrections-log "ความสวยและอารมณ์ของที่นั้น" ครบ 6 ครั้ง · เจ้าของ 2026-12-26 "ขอทันสมัยขึ้นมาอีกหน่อยให้เข้ากับสถานที่ฉากที่เราทำ" · B1)
  test('proto-shots: ต้นแบบที่วาดภาพเองแต่ spec ไม่บอกฉากอ้างอิง ref → ไม่ผ่าน บอกชื่อไฟล์ ไม่ถ่ายภาพ · ชื่อฉากที่ไม่มีในแอปไม่ผ่าน · บอกแล้วได้ภาพฉากจริงและภาพวางคู่ทุกภาพ · ต้นแบบที่ไม่วาดภาพไม่ต้องบอก', () => {
    fs.writeFileSync(path.join(pd, 'pdraw.js'), "function prDraw(){const c=document.querySelector('#petcv').cloneNode();c.width=120;c.height=80;c.style.cssText='position:fixed;left:0;top:0;z-index:9999';const g=c.getContext('2d');for(let i=0;i<40;i++){g.fillStyle='hsl('+i*9+',60%,50%)';g.fillRect(i*3,0,3,80)}document.body.appendChild(c)}");
    const V = { a: ['pdraw.js'] }, L = [['1-map', 'prDraw()']], no = shots('noref', V, L, { ref: undefined }); assert.notStrictEqual(no.r.status, 0, no.r.stdout); assert.match(no.r.stderr, /pdraw\.js[\s\S]*ref/); assert(!fs.existsSync(no.out) || !fs.readdirSync(no.out).length, 'หยุดก่อนถ่าย');
    const bad = shots('badref', V, L, { ref: ['castle'] }); assert.notStrictEqual(bad.r.status, 0); assert.match(bad.r.stderr, /castle[\s\S]*station/);
    const { out, r } = shots('ref', V, L, { ref: ['station', 'konbini'], viewport: { width: 820, height: 700 } }); assert.strictEqual(r.status, 0, r.stdout + r.stderr); assert.deepStrictEqual(fs.readdirSync(out).sort(), ['a-1-map-คู่.png', 'a-1-map.png', 'ref-konbini.png', 'ref-station.png']);
    const png = f => fs.readFileSync(path.join(out, f)), wide = f => png(f).readUInt32BE(16); assert(!png('ref-konbini.png').equals(png('ref-station.png')), 'ฉากอ้างอิงคนละที่'); assert(wide('a-1-map-คู่.png') > wide('a-1-map.png') + 300, 'ภาพคู่มีฉากจริงข้างต้นแบบ');
    fs.writeFileSync(path.join(pd, 'pbare.js'), "function prBare(){const c=document.createElement('canvas');c.width=120;c.height=80;c.style.cssText='position:fixed;left:0;top:0;z-index:9999';const g=c.getContext('2d');for(let i=0;i<40;i++){g.fillStyle='hsl('+i*9+',60%,50%)';g.fillRect(i*3,0,3,80)}document.body.appendChild(c)}");
    const e = shots('bare', { a: ['pbare.js'] }, [['1-map', 'prBare()']], { seed: { onb: 1 }, ref: ['room'] }); assert.strictEqual(e.r.status, 0, 'seed ของต้นแบบไม่มีแมว ฉากอ้างอิงต้องยังถ่ายได้: ' + e.r.stdout + e.r.stderr); assert(fs.existsSync(path.join(e.out, 'ref-room.png')));
    fs.writeFileSync(path.join(pd, 'ptext.js'), "function prText(){document.body.innerHTML='<p>ข้อความ</p>'}"); const t = shots('text', { a: ['ptext.js'] }, [['1-t', 'prText()']], { ref: undefined }); assert.strictEqual(t.r.status, 0, t.r.stdout + t.r.stderr); assert.deepStrictEqual(fs.readdirSync(t.out), ['a-1-t.png']);
  });
  test('proto-shots: clocks และ viewports หลายค่า → ถ่ายครบทุกแบบ × จอ × เวลาในรอบเดียว ชื่อไฟล์บอกจอและเวลา · ขนาดภาพและเวลาในหน้าตรงตามที่ตั้ง · เวลาผิดรูปแบบไม่ผ่าน', () => {
    fs.writeFileSync(path.join(pd, 'ptime.js'), "function prTime(){document.body.innerHTML='<div style=\"position:fixed;inset:0;background:'+(new Date().getHours()>=18?'#112244':'#ffee88')+'\"></div>'}");
    const { out, r } = shots('multi', { a: ['ptime.js'] }, [['1-t', 'prTime()']], { viewports: { small: { width: 320, height: 240 }, wide: { width: 480, height: 200 } }, clocks: { noon: '2026-12-23T12:00:00', night: '2026-12-23T21:00:00' } });
    assert.strictEqual(r.status, 0, r.stdout + r.stderr); assert.deepStrictEqual(fs.readdirSync(out).sort(), ['a-1-t-small-night.png', 'a-1-t-small-noon.png', 'a-1-t-wide-night.png', 'a-1-t-wide-noon.png']);
    const png = f => fs.readFileSync(path.join(out, f)), size = f => [png(f).readUInt32BE(16), png(f).readUInt32BE(20)]; assert.deepStrictEqual([size('a-1-t-small-noon.png'), size('a-1-t-wide-noon.png')], [[320, 240], [480, 200]]);
    assert(!png('a-1-t-small-noon.png').equals(png('a-1-t-small-night.png')), 'หน้าเห็นเวลาต่างกัน');
    const e = shots('badclock', { a: ['ptime.js'] }, [['1-t', 'prTime()']], { clocks: { noon: 'เที่ยง' } }); assert.notStrictEqual(e.r.status, 0); assert.match(e.r.stderr, /clocks\.noon/);
  });
  test('proto-shots: แมวท่าและตำแหน่งเดียวกันทุกแบบ แม้ไฟล์ต้นแบบหรือเวลาทำให้แมวเดินไปที่อื่น · cat: { x } ย้ายได้ · cat: false ไม่ตรึง', () => {
    fs.writeFileSync(path.join(pd, 'pcat0.js'), 'window.prA=1'); fs.writeFileSync(path.join(pd, 'pcat1.js'), "Object.assign(PixelCat._t.cat,{mode:'walk',x:10,target:110})");
    const V = { a: ['pcat0.js'], b: ['pcat1.js'] }, list = [['1-room', "document.querySelectorAll('.pbub,.scb').forEach(e=>e.remove())"]], more = { viewport: { width: 820, height: 700 }, clocks: { noon: '2026-12-23T12:00:00' } };
    const same = o => { const { out, r } = shots('cat', V, list, { ...more, ...o }); assert.strictEqual(r.status, 0, r.stdout + r.stderr); return ['a', 'b'].map(k => fs.readFileSync(path.join(out, k + '-1-room-noon.png'))) };
    const d = same({}), x = same({ cat: { x: 20 } }), off = same({ cat: false });
    assert(d[0].equals(d[1]), 'สองแบบแมวต้องเหมือนกัน'); assert(x[0].equals(x[1]) && !x[0].equals(d[0]), 'ย้ายแมวด้วย cat.x'); assert(!off[0].equals(off[1]), 'cat: false แมวเดินเอง');
  });
  test('proto-shots: ภาพ anim: ที่ done ไม่จริงภายใน max เฟรม → ไม่ผ่าน และไม่สร้างหน้าเล่นที่ตัดกลางท่า', () => {
    const { out, r } = shots('long', { a: ['raf.js'] }, [{ name: '1-move', anim: 'prMove()', done: 'false', max: 8 }]);
    assert.notStrictEqual(r.status, 0); assert.match(r.stderr, /ไม่จบ/); assert(!fs.existsSync(path.join(out, 'a-1-move.anim.html')));
  });
  fs.rmSync(pd, { recursive: true, force: true });
}

// ---------- tests/artifacts.js: error ใน timer ต้องถึง pageerror แม้ตรึงนาฬิกา (B4 เจ้าของสั่ง 2026-12-23) · อยู่ที่นี่เพราะ log ของชุด e2e ต้องไม่มี JavaScript error ----------
test('นาฬิกาจำลอง: error ใน setTimeout setInterval requestAnimationFrame ถึง pageerror ครั้งละหนึ่งรายการ ทั้งไม่ตรึง · setFixedTime · install · ตรึงหลังเปิดหน้า · หลัง reload', () => {
  const src = `const { chromium } = require('playwright'), { recorder } = require('./tests/artifacts.js'), fs = require('fs');
  (async () => { const b = await chromium.launch(), rec = recorder(b, 'timer-guard'), at = new Date('2026-12-23T12:00:00'), out = {};
    for (const nm of ['ไม่ตรึง', 'setFixedTime', 'install', 'หลังเปิดหน้า']) { const p = await (await b.newContext()).newPage(), e = []; p.on('pageerror', x => e.push(x.message)); await p.route('http://t.test/', r => r.fulfill({ contentType: 'text/html', body: 'ok' }));
      if (nm === 'setFixedTime') await p.clock.setFixedTime(at); if (nm === 'install') await p.clock.install({ time: at }); await p.goto('http://t.test/'); if (nm === 'หลังเปิดหน้า') await p.clock.setFixedTime(at);
      for (const k of ['', ' reload']) { if (k) await p.reload(); e.length = 0; await p.evaluate(() => { setTimeout(() => { throw new Error('timeout') }, 5); const i = setInterval(() => { clearInterval(i); throw new Error('interval') }, 5); requestAnimationFrame(() => { throw new Error('raf') }) }); await p.waitForTimeout(200); out[nm + k] = [...e].sort().join() } }
    await b.close(); fs.rmSync(rec.dir, { recursive: true, force: true }); console.log(JSON.stringify(out)) })()`;
  const r = spawnSync('node', ['-e', src], { cwd: ROOT, encoding: 'utf8', timeout: 30000 }); assert.strictEqual(r.status, 0, r.stderr);
  const o = JSON.parse(r.stdout); assert.strictEqual(Object.keys(o).length, 8); for (const [k, v] of Object.entries(o)) assert.strictEqual(v, 'interval,raf,timeout', k);
});

// ---------- หน้าที่มี JavaScript error ทำให้ข้อนั้นล้มทันที (B2 เจ้าของอนุมัติ 2026-12-26 · เดิม hook Stop จับได้หลังรันครบทั้งชุดราว 16 นาที) ----------
test('ชุดทดสอบ: ข้อที่ตรวจผ่านแต่หน้ามี JavaScript error → ไม่ผ่าน บอกข้อความ error · หน้าไม่มี error ผ่านตามเดิม · console error ธรรมดา (เน็ตจำลองตอบ 404) ไม่นับ', () => {
  const d = path.join(tmp, 'js-err'), skip = ['node_modules', '.git', 'test-results', 'docs'], go = (suite, word) => { const r = spawnSync('node', [suite, word], { cwd: d, encoding: 'utf8', timeout: 60000 }); return [r.status, r.stdout + r.stderr]; };
  fs.cpSync(ROOT, d, { recursive: true, filter: f => !skip.includes(path.relative(ROOT, f)) }); fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(d, 'node_modules'));
  const main = path.join(d, 'js/main.js'), src = fs.readFileSync(main, 'utf8'), word = 'PWA: manifest'; // ข้อนี้ไม่ได้ตรวจ p.errors เอง
  fs.writeFileSync(main, src + "\nconsole.error('เน็ตจำลอง 404');\n"); const [s0, o0] = go('tests/e2e.js', word); assert.strictEqual(s0, 0, o0); assert.match(o0, /✓ PWA: manifest/);
  fs.writeFileSync(main, src + "\nsetTimeout(() => { throw new Error('ลองพัง') }, 0);\n"); const [s1, o1] = go('tests/e2e.js', word); assert.notStrictEqual(s1, 0, 'ต้องไม่ผ่าน: ' + o1); assert.match(o1, /✗ PWA: manifest[\s\S]*JavaScript error[\s\S]*ลองพัง/); assert(!/✓/.test(o1), 'ห้ามขึ้น ✓ ของข้อที่ไม่ผ่าน'); assert.match(o1, /ไม่ผ่าน 1\/1/);
  assert.match(fs.readFileSync(path.join(d, 'test-results/e2e/summary.md'), 'utf8'), /❌ ไม่ผ่าน/); fs.rmSync(d, { recursive: true, force: true });
});

// ---------- ข้อมูลวันหยุดใกล้หมด (B3 เจ้าของอนุมัติ 2026-12-27 · ปฏิทินหยุดที่เดือนสุดท้ายของ js/data/holidays.js โดยไม่มีอะไรบอก) ----------
test('วันหยุดใกล้หมด: เหลือข้อมูลไม่ถึง 3 เดือน → เตือน บอกเดือนสุดท้ายและไฟล์ที่ต้องเพิ่ม ไม่ทำให้ check ล้ม · บน GitHub ขึ้นเป็น annotation · เหลือพอ ไม่เตือน · npm run check เรียกใช้', () => {
  const f = path.join(tmp, 'holi.js'), src = fs.readFileSync(path.join(ROOT, 'js/data/holidays.js'), 'utf8'), go = (file, day, env = {}) => { const r = spawnSync('node', [path.join(ROOT, 'tests/check-holidays.js'), file, day], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '', ...env } }); assert.strictEqual(r.status, 0, r.stderr); return r.stdout; };
  fs.writeFileSync(f, src.replace(/\n2027-0[4-9][\s\S]*(?=`\.split)/, '')); assert.doesNotMatch(go(f, '2026-12-20'), /⚠️/); assert.match(go(f, '2027-01-02'), /⚠️[\s\S]*2027-03[\s\S]*js\/data\/holidays\.js/); assert.match(go(f, '2027-01-02', { GITHUB_ACTIONS: 'true' }), /::warning/); assert.match(go(f, '2027-06-01'), /⚠️/);
  assert.doesNotMatch(go(path.join(ROOT, 'js/data/holidays.js'), '2027-09-30'), /⚠️/); assert.match(go(path.join(ROOT, 'js/data/holidays.js'), '2027-10-01'), /⚠️/); assert.match(fs.readFileSync(path.join(ROOT, 'tools/check.js'), 'utf8'), /check-holidays\.js/);
});

// ---------- tools/buyer-walk.js เดินเส้นทางผู้ซื้อก่อนเปิดขาย (C6 เจ้าของอนุมัติ 2026-12-23) ----------
{
  const bd = path.join(tmp, 'buyer'), run = (...a) => spawnSync('node', [path.join(ROOT, 'tools/buyer-walk.js'), ...a], { encoding: 'utf8', timeout: 60000 });
  const copy = () => { const d = path.join(bd, 'app'); for (const x of ['js', 'css', 'index.html', 'about.html', 'terms.html', 'privacy.html', 'img']) fs.cpSync(path.join(ROOT, x), path.join(d, x), { recursive: true });
    for (const [file, from, to] of [['js/packs.js', `onclick="lvLocked('\${l}')"`, ''], ['css/style.css', '.pc.lk0:not(.lkgo){opacity:.55}', '.pc.lk0{opacity:.3}'], ['js/profile.js', '\nthApply();', "\nthApply();setTimeout(()=>{throw new Error('ลองพัง')},0);"]]) { const f = path.join(d, file), s = fs.readFileSync(f, 'utf8'); assert(s.includes(from), file + ' ไม่มี ' + from); fs.writeFileSync(f, s.replace(from, to)) }
    return d };
  test('buyer-walk: แอปปัจจุบันเดินจากหน้าขายถึงขอคืนเงินครบ ได้ภาพทุกขั้นและ report.md · จอหรือธีมที่ไม่รู้จัก = exit 2', () => {
    const out = path.join(bd, 'ok'), r = run(out, '--view=phone', '--theme=light', '--part=buy'); assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    const f = fs.readdirSync(out); for (const k of ['web-about', 'start-6', 'buy-6-ask', 'buy-9-paid', 'n4-learn', 'refund-2-sent']) assert(f.includes(`phone-light-${k}.png`), k + ' ใน ' + f); assert.match(fs.readFileSync(path.join(out, 'report.md'), 'utf8'), /เดินไม่จบหรือมี error\n- ไม่มี/);
    assert.strictEqual(run(out, '--view=tv').status, 2);
  });
  // 2026-12-30 ข้อข้างบนล้มทุก branch ตั้งแต่ 14:00 UTC: เซิร์ฟเวอร์จำลองนับช่วงขอคืนเงิน 7 วันด้วยเวลาจริง แต่หน้าทดสอบตรึงวันที่ไว้ (B1 เจ้าของอนุมัติ 2026-12-31)
  test('buyer-walk: รันอีก 60 วันข้างหน้าก็ยังเดินถึงขอคืนเงินครบ (เลื่อนนาฬิกาของเครื่องมือและเซิร์ฟเวอร์จำลอง)', () => {
    const out = path.join(bd, 'later'), f = path.join(bd, 'later.js'); fs.mkdirSync(bd, { recursive: true }); fs.writeFileSync(f, 'const D = Date, K = 60 * 864e5; global.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + K) } static now() { return D.now() + K } };\n');
    const r = spawnSync('node', ['--require', f, path.join(ROOT, 'tools/buyer-walk.js'), out, '--view=phone', '--theme=light', '--part=buy'], { encoding: 'utf8', timeout: 60000 }); assert.strictEqual(r.status, 0, r.stdout + r.stderr); assert(fs.existsSync(path.join(out, 'phone-light-refund-2-sent.png')), 'ต้องถึงขั้นขอคืนเงิน');
  });
  test('buyer-walk: ใส่ของผิดสามอย่าง (การ์ด N4 แตะแล้วไม่ไปไหน · ราคาจาง · error ใน setTimeout) → exit 1 บอกขั้นที่ติด ข้ามขั้นซื้อที่เหลือ และรายงานครบทั้งสามอย่าง', () => {
    const out = path.join(bd, 'bad'), r = run(out, '--view=phone', '--theme=light', '--part=buy', '--root=' + copy()); assert.strictEqual(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /ขั้น "การ์ด N4 → หน้าเข้าสู่ระบบ" เดินไม่จบ/); assert(!/ขั้น "ขอคืนเงิน"/.test(r.stdout), 'ข้ามขั้นที่เหลือ'); assert.match(r.stdout, /JavaScript error: ลองพัง/);
    assert.match(fs.readFileSync(path.join(out, 'report.md'), 'utf8'), /- [12]\.\d+ · div\.st \[path-n4\]/);
  });
}

// commit เอกสารล้วนบนเครื่องใหม่ (B6 2026-12-25): session ชิบะและกระต่ายค้างรอเจ้าของกดอนุญาต ทั้งที่ commit แค่ใบงาน .md
test('ก่อน git commit: เครื่องที่ยังไม่เคยรัน npm run check แต่ commit มีแค่ไฟล์ .md → ไม่ถาม · มีโค้ดปน เพิ่มทั้งโฟลเดอร์หลังคำสั่งอื่น commit -a ที่มีโค้ดค้าง หรือ --amend → ยังถาม', () => {
  const d = repo(), w = (f, t) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), t); }, g = (...a) => execFileSync('git', a, { cwd: d, stdio: 'pipe' });
  const run = command => { const r = spawnSync('node', [path.join(ROOT, 'tools/hooks/approval-gate.js')], { input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: d }), env: { ...process.env, CLAUDE_PROJECT_DIR: d }, encoding: 'utf8' }); assert.strictEqual(r.status, 0, r.stderr); return r.stdout.trim() ? askedWhy(JSON.parse(r.stdout)) : null; };
  const pass = c => assert.strictEqual(run(c), null, 'ต้องไม่ถาม: ' + c), stop = c => assert.match(run(c) || '', /npm run check/, 'ต้องถาม: ' + c);
  pass("cat > docs/ก.md <<'E'\nใบงาน\nE\ngit add docs/ก.md && git commit -q -F - <<'E'\ndocs: ใบงาน\nE"); stop('sed -i s/1/2/ a.js && git add -A && git commit -qm x'); stop('sed -i s/1/2/ a.js && git commit -qam x'); stop('git add docs/ก.md a.js && git commit -qm x');
  w('docs/ก.md', 'ใบงาน\n'); pass('git add -A && git commit -qm x'); pass('cd . && git add docs && git commit -qm x'); stop('node gen.js && git add -A && git commit -qm x');
  w('a.js', '2\n'); stop('git add -A && git commit -qm x'); stop('git add docs/ก.md && git commit -qam x'); stop('git commit a.js -qm x'); pass('git add docs/ก.md && git commit -qm x');
  g('add', 'a.js'); stop('git add docs/ก.md && git commit -qm x'); g('reset', '-q'); stop('git add docs/ก.md && git commit -q --amend --no-edit');
  fs.rmSync(d, { recursive: true, force: true });
});

// ไฟล์ทดสอบที่ลืมใส่ในรายการโหลดไม่ถูกรันเลยโดยไม่มีคำเตือน (B7 2026-12-25)
test('e2e โหลดครบทุกไฟล์: มีไฟล์ใน tests/e2e/ ที่ไม่อยู่ในรายการของ tests/e2e.js → ไม่ผ่าน บอกชื่อไฟล์ · ครบทุกไฟล์ หรือเป็นไฟล์ตัวช่วยที่ไม่มีข้อทดสอบ → รันได้', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-e2e-')); fs.cpSync(ROOT, d, { recursive: true, filter: f => !['node_modules', '.git', 'test-results'].includes(path.relative(ROOT, f)) }); fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(d, 'node_modules'));
  const run = () => spawnSync('node', ['tests/e2e.js', 'ไม่มีข้อชื่อนี้'], { cwd: d, encoding: 'utf8', timeout: 60000 }), ok = run(); assert.strictEqual(ok.status, 0, ok.stdout + ok.stderr);
  fs.writeFileSync(path.join(d, 'tests/e2e/zz-new.js'), "const { test } = require('./harness');\ntest('ข้อใหม่', async () => {});\n"); const r = run(); assert.strictEqual(r.status, 1, r.stdout + r.stderr); assert.match(r.stderr, /zz-new\.js/); assert.match(r.stderr, /tests\/e2e\.js/);
  fs.rmSync(d, { recursive: true, force: true });
});

// ขั้น determinism (B5 2026-12-25): หลังสี่ทุ่มแอปเริ่มจากแมวหลับ สั่งนั่งเฉยๆ แมวยังเล่นเฟรมลุกอยู่ราว 2 วิ ข้อที่ไม่ล้างเฟรมระหว่างทางจึงล้มเฉพาะบางชั่วโมง (CI ของ PR #86)
test('determinism: ข้อที่จัดท่าแมวแล้วปล่อยให้หน้าจริงเดินเวลาเอง ต้องใช้ poseCat หรือล้าง tk → ล้ม บอกไฟล์:บรรทัดและวิธีแก้ · ใช้ poseCat ล้าง tk เดินตัวควบคุมเองในคำสั่งเดียวกัน หรือไม่ได้เปลี่ยนท่า → ผ่าน', () => {
  const run = body => { const f = path.join(tmp, 'det.js'); fs.writeFileSync(f, `test('ตัวอย่าง', async p => {\n${body}\n});\n`); const r = spawnSync('node', [path.join(ROOT, 'tests/check-determinism.js'), f], { encoding: 'utf8' }); fs.rmSync(f); return r; };
  for (const c of ["await p.evaluate(() => Object.assign(PixelCat._t.cat, { mode: 'sit', t: 0, dur: 1e9 }));", "await p.evaluate(() => { const T = PixelCat._t; T.setTod('day'); Object.assign(T.cat, { mode: 'sit', x: 52 }); });", "const tap = () => q.evaluate(id => { const c = PixelCat._t.cat; Object.assign(c, { x: id, mode: 'walk' }); return 1; }, 1); await tap();"]) { const r = run(c); assert.strictEqual(r.status, 1, 'ต้องล้ม: ' + c); assert.match(r.stderr, /det\.js:2\b/); assert.match(r.stderr, /poseCat/); }
  for (const c of ["await poseCat(p, { mode: 'bask', x: 80 });", "await p.evaluate(() => Object.assign(PixelCat._t.cat, { mode: 'sit', tr: null, tk: null }));", "await p.evaluate(() => { const T = PixelCat._t; T.setJit(false); T.setNow(1); T.setRand(5); Object.assign(T.cat, { mode: 'sit' }); for (let i = 0; i < 9; i++) T.step(50); });", "await p.evaluate(() => { const T = PixelCat._t; Object.assign(T.cat, { mode: 'sit' }); T.carryStart(76, 76); T.carryStep(10); });", "await p.evaluate(() => Object.assign(PixelCat._t.cat, { x: 10, dir: 1 }));", "await p.evaluate(() => Object.assign(M.pet, { mode: 'x' }));"]) { const r = run(c); assert.strictEqual(r.status, 0, 'ต้องผ่าน: ' + c + '\n' + r.stderr); }
});

// e2e แบ่งกลุ่มรันพร้อมกัน (tests/shard.js · เจ้าของอนุมัติ 2026-12-23 B1): ผลรวมต้องไม่หลุดข้อที่ล้มหรือข้อที่หายไป
{
  const sd = path.join(tmp, 'shard'), suite = path.join(sd, 'suite.js'), lib = path.join(ROOT, 'tests', 'shard.js'); fs.mkdirSync(sd, { recursive: true });
  const go = (body, n = 3, total = 7, part = '1/1', mine = total) => { fs.writeFileSync(suite, `const fs=require('fs'),{mine}=require(${JSON.stringify(lib)});const all=[...Array(${total})].map((_,i)=>({id:String(i+1),name:'ข้อ '+(i+1),ok:true})),me=mine(all,process.env.SHARD),part=${JSON.stringify(sd)}+'/out/part-'+process.env.SHARD.split('/')[0]+'.json';${body}`);
    return JSON.parse(spawnSync(process.execPath, ['-e', `require(${JSON.stringify(lib)}).runShards(${JSON.stringify(suite)},${n},${mine},${JSON.stringify(sd + '/out')},'${part}').then(r=>console.log('\\n@@'+JSON.stringify(r)))`], { encoding: 'utf8' }).stdout.split('@@').pop()); };
  test('e2e แบ่งกลุ่ม: ทุกข้อถูกรันครั้งเดียว เรียงตามเลขข้อ · ผ่านหมด = ผ่าน', () => {
    const r = go('fs.writeFileSync(part,JSON.stringify(me))'); assert.deepStrictEqual(r.rows.map(x => x.id), ['1', '2', '3', '4', '5', '6', '7']); assert.strictEqual(r.ok, true);
  });
  test('e2e แบ่งสองเครื่อง (E2E_PART): สองส่วนรวมกันครบทุกข้อ ไม่ซ้ำ · ข้อที่หายไปในส่วนใดส่วนหนึ่ง → ส่วนนั้นไม่ผ่าน', () => {
    const w = 'fs.writeFileSync(part,JSON.stringify(me))', a = go(w, 3, 7, '1/2', 4), b = go(w, 3, 7, '2/2', 3); assert.deepStrictEqual([a.rows.map(x => x.id), b.rows.map(x => x.id), a.ok, b.ok], [['1', '3', '5', '7'], ['2', '4', '6'], true, true]);
    const c = go('fs.writeFileSync(part,JSON.stringify(me.slice(1)))', 1, 7, '2/2', 3); assert.strictEqual(c.ok, false); assert.strictEqual(c.bad, 1);
  });
  test('e2e แบ่งกลุ่ม: ข้อเดียวในกลุ่มใดกลุ่มหนึ่งล้ม → ทั้งชุดไม่ผ่าน', () => {
    const r = go("me.forEach(x=>{if(x.id==='5')x.ok=false});fs.writeFileSync(part,JSON.stringify(me));process.exit(me.some(x=>!x.ok)?1:0)"); assert.strictEqual(r.ok, false); assert.strictEqual(r.bad, 1);
  });
  test('e2e แบ่งกลุ่ม: โปรเซสล่มกลางทางหรือเขียนผลไม่ครบ → ไม่ผ่าน แม้ exit 0', () => {
    const a = go("if(process.env.SHARD[0]==='1')process.exit(0);fs.writeFileSync(part,JSON.stringify(me))"); assert.strictEqual(a.ok, false); assert.strictEqual(a.bad, 2);
    const b = go("fs.writeFileSync(part,JSON.stringify(process.env.SHARD[0]==='0'?me.slice(1):me))"); assert.strictEqual(b.ok, false); assert.strictEqual(b.bad, 1);
  });
}

// ข้อที่ใช้เวลาใกล้เพดาน 30 วินาทีต้องขึ้นเตือนก่อนจะเริ่มล้มสลับกันบนเครื่องช้า (B9 2026-12-24)
{
  const { slowNote, SLOW } = require('./artifacts.js');
  test('e2e เตือนข้อช้า: เกิน 20 วินาที → บอกชื่อและเวลา เรียงช้าสุดก่อน · ไม่มีข้อช้า → ไม่มีข้อความ', () => {
    assert.strictEqual(SLOW, 20); assert.strictEqual(slowNote([{ name: 'เร็ว', sec: 19.9 }]), ''); const t = slowNote([{ name: 'เร็ว', sec: 3 }, { name: 'ช้า ก', sec: 21.4 }, { name: 'ช้า ข', sec: 28 }]); assert.match(t, /2 ข้อ/); assert.match(t, /28\.0 วินาที[^\n]*ช้า ข[\s\S]*21\.4 วินาที[^\n]*ช้า ก/); assert(!/เร็ว/.test(t));
  });
  test('e2e เตือนข้อช้า: ใส่ข้อที่ช้าโดยตั้งใจ (เกณฑ์ 0 วินาที) → ชุดจริงขึ้นเตือนทั้งรันเดี่ยวและแบ่งกลุ่ม ผลยังผ่าน · summary.md มีเวลาทุกข้อ', () => {
    const run = lim => spawnSync(process.execPath, ['tests/e2e.js', 'แชท: ข้อมูลบทแชท'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, E2E_SLOW: lim } }), a = run('0'), c = run('20'); assert.strictEqual(a.status, 0, a.stdout); assert.match(a.stdout, /ใกล้เพดานเวลา/); assert.match(a.stdout, /วินาที · แชท: ข้อมูลบทแชท/); assert(!/ใกล้เพดานเวลา/.test(c.stdout), c.stdout);
    assert.match(fs.readFileSync(path.join(ROOT, 'test-results/e2e/summary.md'), 'utf8'), /\| วินาที \|[\s\S]*แชท: ข้อมูลบทแชท[^\n]*\| \d+\.\d \|/); assert.strictEqual((fs.readFileSync(path.join(ROOT, 'tests/e2e.js'), 'utf8').match(/slowNote\(/g) || []).length, 2, 'ทั้งรันเดี่ยวและแบ่งกลุ่ม');
  });
}

// ข้อที่ล้มบน CI ต้องอ่านสาเหตุได้จาก log อย่างเดียว (C10 2026-12-25 · เดิมตัดเหลือ 4 บรรทัด ค่าที่ได้จริงหาย)
test('e2e ล้มแล้วบอกค่าจริง: log มีค่าที่ได้กับค่าที่ควรเป็นครบ และบรรทัดใน tests/ ที่ล้ม · เกิน 40 บรรทัดตัดแล้วบอกว่าเหลืออีกกี่บรรทัด', () => {
  const { errLines } = require('./artifacts.js'), get = fn => { try { fn(); } catch (e) { return errLines(e); } return []; };
  const a = get(() => assert.deepStrictEqual({ k: ['ท่า ก', 'ท่า ข'], n: 3 }, { k: ['ท่า ก'], n: 4 }, 'ท่าที่เปลี่ยน')).join('\n'); for (const w of ['ท่าที่เปลี่ยน', "'ท่า ข'", 'n: 3', 'n: 4', 'tests/hooks.js:']) assert(a.includes(w), `ต้องมี ${w}\n${a}`);
  const long = get(() => { throw new Error([...Array(90).keys()].join('\n')); }); assert(long.length <= 43, String(long.length)); assert.match(long.join('\n'), /อีก 50 บรรทัด/); assert.deepStrictEqual(errLines('ข้อความล้วน'), ['ข้อความล้วน']);
  assert.match(fs.readFileSync(path.join(ROOT, 'tests/e2e.js'), 'utf8'), /console\.log\('\s+✗'[^\n]*errLines\(/, 'ตัวรัน e2e ต้องพิมพ์ด้วย errLines');
  assert.match(fs.readFileSync(path.join(ROOT, 'tests/flows.js'), 'utf8'), /'\s+✗'[^\n]*errLines\(/, 'ตัวรัน flows ต้องพิมพ์ด้วย errLines (C13)');
});

fs.rmSync(fmDir, { recursive: true, force: true });
fs.rmSync(GITCFG, { force: true }); fs.rmSync(PASS, { recursive: true, force: true }); fs.rmSync(tmp, { recursive: true, force: true }); // ลบท้ายไฟล์: test ทุกข้อใช้ tmp ได้ไม่ว่าอยู่ตรงไหน (C7 2026-12-01)
console.log(`\nผ่านทั้งหมด ${n} ข้อ`);
