// Hook ของ Claude Code (PreToolUse: Write|Edit|MultiEdit|NotebookEdit|Bash · .claude/settings.json): ขอให้เจ้าของกดอนุมัติก่อน เมื่อ
//   - จะแก้ไฟล์ แต่ข้อความล่าสุดของเจ้าของบอกให้เสนอก่อน/ยังไม่ต้องแก้ (gate-rules.js NO_EDIT)
//   - จะแก้ js/data/ โดยข้อความล่าสุดไม่ได้อนุมัติ หรือบอกว่ายังไม่ต้องแก้ข้อมูล · รวมคำสั่งเชลล์ที่เขียนไฟล์ใน js/data/ (sed -i · > · >> · tee · cp/mv · open(...,'w') · writeFileSync)
//     เคยเกิด 2026-12-01: แก้ js/data/places.js ด้วย python ในเชลล์ หน้าต่างขออนุญาตไม่ขึ้น
//   - จะ git commit ใน repo แอป แต่ยังไม่ได้รัน npm run check กับโค้ดชุดนี้ หรือรันแล้วไม่ผ่าน (ลายนิ้วมือไม่นับ .md · commit test ที่ตั้งใจให้ล้มใส่ "ยังล้ม" ในข้อความ)
//     เครื่องที่ยังไม่เคยรัน check เลย: commit ที่มีแค่ไฟล์ .md ไม่ถาม (docsCommit · B6 2026-12-25)
//     corrections-log "ทำทีละข้อ" ครบ 3 ครั้ง 2026-12-07: แต่ละข้อจบด้วย npm run check ผ่านแล้วค่อย commit แยก
//   - จะรันคำสั่ง git ที่ทับไฟล์ในเครื่อง (checkout -- <ไฟล์> · checkout <ไฟล์> · checkout <ref> <ไฟล์> · checkout -f · reset --hard · restore · clean -f · switch --discard-changes ·
//     stash ตอนมีไฟล์ค้าง) ไม่ขึ้นกับข้อความของเจ้าของ · เคยเกิด 2026-11-24: git stash + git checkout <sha> -- . ไฟล์ในเครื่องถูกแทนด้วยไฟล์รุ่นเก่า
//   - จะ git push branch ที่ PR merge แล้ว (ไม่มี PR เปิดอยู่) หรือแก้ PR ที่ merge แล้วด้วย gh api -X PATCH .../pulls/N (ถาม GitHub ผ่าน gh · gh ใช้ไม่ได้ = ไม่ตัดสิน)
//     corrections-log "PR ที่ merge แล้ว ให้เริ่ม branch ใหม่" · 2026-12-14: PR #60 merge ระหว่างทำงาน แล้วแก้คำอธิบาย PR ที่ merge แล้วผิด
//   - จะ git push branch ที่ยังไม่รวม origin/main ล่าสุด (ถาม origin ด้วย git ls-remote · ถามไม่ได้ = ไม่ตัดสิน)
//     2026-12-24: push 4ff0a9f โดยไม่รวม main ที่เพิ่ม test เข้ามา CI ล้มที่ขั้น test-count
// ตอบ permissionDecision "ask" (เจ้าของกดอนุญาตได้) · การแก้ไฟล์: ไม่มี test-results/turn-start.json = ไม่ตัดสิน · การแก้ผ่าน Bash ตรวจซ้ำที่ stop-check.js
// ทดสอบ: node tests/hooks.js
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { readJSON, TURN, STAMP, REVIEW, fingerprint } = require('../fingerprint.js');
const { noEdit, dataAllowed, askAnswers, isData } = require('./gate-rules.js');
const ROOT = process.env.CLAUDE_PROJECT_DIR || path.join(__dirname, '..', '..');
const readInput = () => { try { return JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { return {}; } };
const input = readInput(), ti = input.tool_input || {};
const ask = why => { process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: why } })); process.exit(0); };

// แยกคำสั่งเป็นช่วงตาม && || ; | และขึ้นบรรทัด แล้วแยกคำ (ไม่แยกในเครื่องหมายคำพูด) · การส่งผลลัพธ์ (> 2>&1 &> < <<) และปลายทางไม่นับเป็นคำของคำสั่ง
const REDIR = /&?(?:<<<|<<-?|<>|[<>]&|>>|>\||[<>])(?!\()/y;
function segments(cmd) {
  const out = [];
  let words = [], w = '', q = '', has = false, target = false;
  const word = () => { if (has && target) target = false; else if (has) words.push(w); w = ''; has = false; };
  const seg = () => { word(); target = false; if (words.length) out.push(words); words = []; };
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i];
    if (q) { if (c === q) q = ''; else w += c; continue; }
    if (c === '"' || c === "'") { q = c; has = true; continue; }
    if (c === '\\' && i + 1 < cmd.length) { w += cmd[++i]; has = true; continue; }
    REDIR.lastIndex = i; const r = REDIR.exec(cmd);
    if (r) { if (/^\d+$/.test(w)) { w = ''; has = false; } word(); target = true; i += r[0].length - 1; continue; }
    if (c === ';' || c === '\n' || c === '|' || c === '&') { seg(); continue; }
    if (/\s/.test(c)) { word(); continue; }
    w += c; has = true;
  }
  seg();
  return out;
}
const dirty = dir => { const r = spawnSync('git', ['status', '--porcelain'], { cwd: dir, encoding: 'utf8' }); return r.status !== 0 || r.stdout.trim() !== ''; };
// คืนเหตุผลถ้าคำสั่ง git ช่วงนี้ทับไฟล์ในเครื่อง ไม่งั้นคืน ''
function overwrites(words, cwd) {
  let i = 0;
  while (i < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i])) i++;
  if (words[i] !== 'git') return '';
  let dir = cwd;
  for (i++; i < words.length && words[i].startsWith('-'); i++) {
    if (words[i] === '-C') dir = path.resolve(dir, words[++i] || '');
    else if (words[i] === '-c') i++;
  }
  const sub = words[i], args = words.slice(i + 1), has = (...o) => args.some(a => o.includes(a));
  if (sub === 'checkout' && (has('--', '.', '-f', '--force'))) return 'checkout ที่ระบุไฟล์ (--, .) หรือ -f เอาไฟล์จาก commit มาทับไฟล์ในเครื่อง';
  if (sub === 'checkout' && !has('-b', '-B', '--orphan') && args.some(a => !a.startsWith('-') && fs.existsSync(path.resolve(dir, a)))) return 'checkout <ไฟล์> เอาไฟล์จาก commit มาทับไฟล์ในเครื่อง (ย้อนการแก้ชั่วคราวให้แก้กลับด้วย Edit/sed แทน)';
  if (sub === 'switch' && has('--discard-changes', '-f', '--force')) return 'switch --discard-changes ทิ้งไฟล์ที่ยังไม่ commit';
  if (sub === 'reset' && has('--hard')) return 'reset --hard ทิ้งไฟล์ที่ยังไม่ commit';
  if (sub === 'restore' && (!has('--staged', '-S') || has('--worktree', '-W'))) return 'restore เอาไฟล์จาก commit มาทับไฟล์ในเครื่อง';
  if (sub === 'clean' && args.some(a => a === '--force' || /^-[a-z]*f/.test(a))) return 'clean -f ลบไฟล์ที่ยังไม่ได้ add';
  if (sub === 'stash') {
    // คำแรกเป็นตัวเลือกหรือ -- = push แบบย่อ (git stash -q -- a.js) ที่เหลือเป็นชื่อไฟล์ ไม่ใช่คำสั่งย่อย
    const s2 = args[0] || '';
    if ((!s2 || s2.startsWith('-') || s2 === 'push' || s2 === 'save') && dirty(dir)) return 'stash ย้ายไฟล์ที่ยังไม่ commit ออกจากเครื่อง (ถ้ารันคำสั่ง git อื่นต่อ ไฟล์จะถูกแทนด้วยรุ่นเก่า)';
  }
  return '';
}

// คืนโฟลเดอร์ที่ git commit ช่วงนี้ทำงาน ไม่ใช่ commit คืน ''
function commitDir(words, cwd) {
  let i = 0;
  while (i < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i])) i++;
  if (words[i] !== 'git') return '';
  let dir = cwd;
  for (i++; i < words.length && words[i].startsWith('-'); i++) {
    if (words[i] === '-C') dir = path.resolve(dir, words[++i] || '');
    else if (words[i] === '-c') i++;
  }
  return words[i] === 'commit' ? dir : '';
}
// คืนข้อมูล git push ของช่วงนี้ { dir, branch } ไม่ใช่ push คืน null
function pushOf(words, cwd) {
  let i = 0;
  while (i < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i])) i++;
  if (words[i] !== 'git') return null;
  let dir = cwd;
  for (i++; i < words.length && words[i].startsWith('-'); i++) {
    if (words[i] === '-C') dir = path.resolve(dir, words[++i] || '');
    else if (words[i] === '-c') i++;
  }
  if (words[i] !== 'push') return null;
  const pos = words.slice(i + 1).filter(a => !a.startsWith('-'));
  let branch = (pos[1] || '').replace(/^\+/, '').split(':').pop().replace(/^refs\/heads\//, '');
  if (!branch || branch === 'HEAD') { const r = spawnSync('git', ['symbolic-ref', '--short', 'HEAD'], { cwd: dir, encoding: 'utf8' }); branch = r.status === 0 ? r.stdout.trim() : ''; }
  return branch ? { dir, branch, src: (pos[1] || '').replace(/^\+/, '').split(':')[0] || 'HEAD', drop: words.includes('--delete') || words.includes('-d') || /^:/.test(pos[1] || ''), tags: words.includes('--tags') || /^refs\/tags\//.test(pos[1] || '') || !!pos[1] && !pos[1].includes(':') && git(dir, 'rev-parse', '-q', '--verify', 'refs/tags/' + pos[1]) !== null } : null;
}
// ผลของคำสั่ง git เป็นข้อความ · คำสั่งล้มหรือเกิน 15 วินาที คืน null
const git = (dir, ...a) => { const r = spawnSync('git', a, { cwd: dir, encoding: 'utf8', timeout: 15000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }); return r.status === 0 ? r.stdout.trim() : null; };
// คำสั่งช่วงนี้รวม main เข้า branch (git merge|rebase origin/main หรือ FETCH_HEAD · git pull … origin main)
const mergesMain = words => words[0] === 'git' && (/^(merge|rebase)$/.test(words[1]) && words.some(w => /^(origin\/main|FETCH_HEAD)$/.test(w)) || words[1] === 'pull' && words.includes('main'));
// branch ที่จะ push ยังไม่มี commit ล่าสุดของ main บน origin คืนเหตุผล · ถาม origin ไม่ได้หรือไม่มี main คืน ''
function behindMain(p) {
  if (p.branch === 'main' || p.drop || p.tags) return '';
  const tip = (git(p.dir, 'ls-remote', 'origin', 'refs/heads/main') || '').split(/\s/)[0]; if (!tip) return '';
  if (git(p.dir, 'cat-file', '-e', tip + '^{commit}') === null && git(p.dir, 'fetch', '-q', 'origin', 'main') === null) return '';
  const n = git(p.dir, 'rev-list', '--count', p.src + '..' + tip); if (!n || n === '0') return '';
  return `branch ${p.branch} ยังไม่รวม origin/main ล่าสุด (ขาด ${n} commit) CI เทียบ VERSION และจำนวน test กับ main จึงล้มได้แม้เครื่องนี้ผ่าน · รวมก่อน: node tools/bump.js (หรือ git fetch origin main && git merge --no-edit origin/main) แล้วรัน npm run check ใหม่ · push ทั้งอย่างนี้ต้องให้เจ้าของอนุญาต`;
}
// commit ในคำสั่งนี้มีแค่ไฟล์ .md แน่นอน: ของที่ stage ไว้เป็น .md ล้วน และทุก git add ระบุไฟล์ .md ทีละไฟล์
// add ทั้งโฟลเดอร์หรือ commit -a ใช้ได้เมื่อทั้งคำสั่งมีแต่ git/cd และไฟล์ที่ค้างทั้งหมดเป็น .md (คำสั่งอื่นอาจแก้โค้ดก่อน commit)
function docsCommit(segs, dir) {
  const list = (...a) => { const r = spawnSync('git', a, { cwd: dir, encoding: 'utf8' }); return r.status === 0 ? r.stdout.split('\0').filter(Boolean) : ['?']; }, md = f => f.endsWith('.md');
  const adds = segs.filter(w => w[0] === 'git' && w[1] === 'add').map(w => w.slice(2)), commits = segs.filter(w => w[0] === 'git' && w[1] === 'commit').map(w => w.slice(2));
  const staged = list('diff', '--cached', '--name-only', '--no-renames', '-z');
  if (!commits.length || !staged.every(md) || commits.some(w => w.includes('--amend'))) return false;
  const all = commits.some(w => w.some(a => a === '--all' || /^-[a-zA-Z]*a/.test(a))), named = commits.flat().filter(a => !a.startsWith('-') && fs.existsSync(path.resolve(dir, a)));
  if (!all && named.every(md) && adds.flat().every(md) && adds.length + staged.length + named.length) return true;
  const dirty = list('status', '--porcelain', '--no-renames', '-uall', '-z').map(l => l.slice(3));
  return segs.every(w => /^(git|cd)$/.test(w[0])) && dirty.length > 0 && dirty.every(md);
}
const ghRepo = dir => { const r = spawnSync('git', ['remote', 'get-url', 'origin'], { cwd: dir, encoding: 'utf8' }); const m = r.status === 0 && r.stdout.trim().match(/github\.com[/:]([^/]+)\/([^/\s]+?)(\.git)?$/); return m ? { owner: m[1], name: m[2] } : null; };
const ghJSON = endpoint => { const r = spawnSync('gh', ['api', endpoint], { encoding: 'utf8', timeout: 15000 }); if (r.status !== 0) return null; try { return JSON.parse(r.stdout); } catch { return null; } };
const MERGED_FIX = 'งานที่ push ต่อจะไม่เข้า main · เริ่ม branch ใหม่จาก origin/main (git checkout -b claude/<เรื่อง>-<เวลา> origin/main) แล้ว cherry-pick เฉพาะ commit ที่ยังไม่ merge · ต้องให้เจ้าของอนุญาต';
function mergedPush(p) {
  const g = ghRepo(p.dir); if (!g) return '';
  const prs = ghJSON(`repos/${g.owner}/${g.name}/pulls?head=${g.owner}:${p.branch}&state=all&per_page=100`);
  if (!Array.isArray(prs) || prs.some(x => x.state === 'open')) return '';
  const m = prs.find(x => x.merged_at);
  return m ? `PR #${m.number} ของ branch ${p.branch} merge แล้ว (${m.merged_at}) · ${MERGED_FIX}` : '';
}
function mergedEdit(words) {
  if (words[0] !== 'gh' || words[1] !== 'api') return '';
  const a = words.slice(2), mi = a.findIndex(x => x === '-X' || x === '--method'), method = mi >= 0 ? (a[mi + 1] || '').toUpperCase() : '';
  const ep = a.find(x => /^\/?repos\/[^/]+\/[^/]+\/pulls\/\d+$/.test(x));
  if (!ep || !['PATCH', 'POST', 'PUT'].includes(method)) return '';
  const pr = ghJSON(ep.replace(/^\//, ''));
  return pr && pr.merged_at ? `PR #${pr.number} merge แล้ว (${pr.merged_at}) แก้ชื่อ/คำอธิบายตอนนี้ไม่เปลี่ยนสิ่งที่เข้า main และทำให้บันทึกของ PR ไม่ตรงกับที่ merge จริง · ${MERGED_FIX}` : '';
}
// แยกข้อความเชลล์เป็นคำสั่ง (อาร์เรย์ของคำ) โดยรู้จักเครื่องหมายคำพูด comment วงเล็บ $( ) และ heredoc · คำสั่งใน "$( )" bash -c "…" และ bash <<EOF แยกต่อให้ด้วย
// '(' และ ')' ในผล = เริ่ม/จบวงเล็บย่อย (cd ข้างในไม่มีผลข้างนอก) · bad.on = คำพูด วงเล็บ หรือ heredoc ไม่ปิด แยกคำสั่งต่อจากนั้นไม่ได้
const heredocAt = (text, i) => /^<<(-?)\s*(['"]?)([^\s'";&|<>()]+)\2/.exec(text.slice(i, i + 200));
// i = ต้นบรรทัดแรกของเนื้อ heredoc · คืน { body, next } = จุดจบเนื้อ และจุดจบบรรทัดปิด
function heredocEnd(text, i, h, bad) {
  for (let at = i; at < text.length;) { const nl = text.indexOf('\n', at), e = nl < 0 ? text.length : nl, line = text.slice(at, e); if ((h[1] ? line.replace(/^\t+/, '') : line) === h[3]) return { body: at, next: e }; at = e + 1; }
  bad.on = true; return { body: text.length, next: text.length };
}
// k = ตัวถัดจาก $( · คืนตำแหน่งของ ) ที่เป็นคู่กัน โดยข้ามคำพูดและ heredoc ข้างใน
function subEnd(text, k, bad) {
  const docs = [];
  for (let n = 1; k < text.length; k++) {
    const c = text[k];
    if (c === '\\') k++;
    else if (c === "'") { const e = text.indexOf("'", k + 1); if (e < 0) break; k = e; }
    else if (c === '"') { for (k++; k < text.length && text[k] !== '"'; k++) if (text[k] === '\\') k++; else if (text[k] === '$' && text[k + 1] === '(') k = subEnd(text, k + 2, bad); }
    else if (c === '<' && text[k + 1] === '<') { const h = text[k + 2] !== '<' && heredocAt(text, k); if (h) { docs.push(h); k += h[0].length - 1; } else k += 2; }
    else if (c === '\n') for (const h of docs.splice(0)) k = heredocEnd(text, k + 1, h, bad).next;
    else if (c === '(') n++;
    else if (c === ')' && !--n) return k;
  }
  bad.on = true; return text.length;
}
function commands(text, bad = {}, depth = 0) {
  const out = [], docs = [], push = L => { for (const x of L) out.push(x); }; let words = [], w = '', has = false, sub = [], open = 0;
  const word = () => { if (has) words.push(w); w = ''; has = false; }, end = () => { word(); if (words.length) out.push(words); words = []; sub.forEach(t => push([['('], ...commands(t, bad, depth + 1), [')']])); sub = []; };
  if (depth > 5) { bad.on = true; return out; }
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') { if (text[++i] !== '\n') { w += text[i] || ''; has = true; } }
    else if (c === '$' && text[i + 1] === "'") { for (i += 2; i < text.length && text[i] !== "'"; i++) { if (text[i] === '\\') i++; w += text[i] || ''; } has = true; if (i >= text.length) bad.on = true; }
    else if (c === '$' && text.startsWith('((', i + 1)) { i = subEnd(text, i + 2, bad); w += '$'; has = true; }
    else if (c === "'") { const e = text.indexOf("'", i + 1), z = e < 0 ? text.length : e; if (e < 0) bad.on = true; w += text.slice(i + 1, z); has = true; i = z; }
    else if (c === '"') { let t = ''; for (i++; i < text.length && text[i] !== '"'; i++) { if (text[i] === '\\' && /["\\$`\n]/.test(text[i + 1] || '')) i++; else if (text[i] === '$' && text[i + 1] === '(') { const e = subEnd(text, i + 2, bad); sub.push(text.slice(i + 2, e)); t += text.slice(i, e + 1); i = e; continue; } t += text[i] || ''; } if (i >= text.length) bad.on = true; w += t; has = true; }
    else if (c === '#' && !has) { while (i + 1 < text.length && text[i + 1] !== '\n') i++; }
    else if (c === '<' && text.startsWith('<<<', i)) { word(); i += 2; }
    else if (c === '<' && text[i + 1] === '<') { const h = heredocAt(text, i); word(); if (h) { docs.push({ h, shell: /^(.*\/)?(ba|z|da)?sh$/.test(words[0] || '') }); i += h[0].length - 1; } else i++; }
    else if (c === '\n' && docs.length) { end(); for (const { h, shell } of docs.splice(0)) { const { body, next } = heredocEnd(text, i + 1, h, bad); if (shell) push(commands(text.slice(i + 1, body), bad, depth + 1)); i = next; } }
    else if (c === '(' || c === ')') { end(); if (c === '(') { open++; out.push(['(']); } else if (open) { open--; out.push([')']); } }
    else if (/[;\n&|`]/.test(c)) end();
    else if (/\s/.test(c)) word();
    else { w += c; has = true; }
  }
  end(); if (open || docs.length) bad.on = true;
  return out.flatMap(a => { const k = a.findIndex(x => /^(.*\/)?((ba|z|da)?sh|eval)$/.test(x)), s = k < 0 ? -1 : a[k] === 'eval' ? k + 1 : a.findIndex((x, n) => n > k && /^-\w*c$/.test(x)) + 1; return s > 0 && a[s] ? [a, ...commands(a[s], bad, depth + 1)] : [a]; });
}
// คำสั่ง merge PR (gh pr merge · gh api แบบ PUT …/pulls/N/merge หรือ …/ccr/auto_merge) ไม่ว่ามีอะไรนำหน้า ยกเว้นคำสั่งที่แค่พิมพ์หรือค้นข้อความ: คืน [{ repo, num, dir }] · repo ว่าง = repo ของโฟลเดอร์ · num ว่าง = หาไม่ได้
const TEXT_ONLY = /^(.*\/)?(echo|printf|grep|rg|cat|sed|awk|git|node|python3?|test|\[)$/, TAKES = /^(-R|--repo|-b|--body|-F|--body-file|-t|--subject|-A|--author-email|--match-head-commit)$/;
function merges(cmd, cwd) {
  const out = [], bad = {}, up = []; let dir = cwd;
  for (const all of commands(cmd, bad)) {
    if (all.length === 1 && all[0] === '(') { up.push(dir); continue; } if (all.length === 1 && all[0] === ')') { dir = up.pop() || dir; continue; }
    const a = all.slice(all.findIndex(x => !/^([A-Za-z_]\w*=.*|if|elif|then|else|while|until|do|!|\{|time)$/s.test(x))); if (a[0] === 'cd' && a[1]) dir = path.resolve(dir, a[1]);
    const g = a.findIndex(x => /^(.*\/)?gh$/.test(x)); if (g < 0 || TEXT_ONLY.test(a[0])) continue;
    const args = a.slice(g + 1), pos = []; let repo = '', method = '', help = false;
    for (let i = 0; i < args.length; i++) { const x = args[i], v = /^(?:-R|--repo)=?(.+)$/.exec(x), m = /^(?:-X|--method)=?(.+)$/.exec(x); if (x === '-X' || x === '--method') method = args[++i] || ''; else if (TAKES.test(x)) { if (/^(-R|--repo)$/.test(x)) repo = args[i + 1] || ''; i++; } else if (v) repo = v[1]; else if (m) method = m[1]; else if (x === '-h' || x === '--help') help = true; else if (!x.startsWith('-')) pos.push(x); }
    if (help) continue;
    if (pos[0] === 'pr' && pos[1] === 'merge') { const u = /github\.com\/([^/]+\/[^/]+)\/pull\/(\d+)/.exec(pos[2] || ''); out.push({ dir, repo: u ? u[1] : repo, num: u ? u[2] : /^\d+$/.test(pos[2] || '') ? pos[2] : '' }); }
    const ep = pos[0] === 'api' && /^put$/i.test(method) && pos.map(x => /(?:repos\/([^/]+\/[^/]+)\/)?pulls\/([^/]+)\/(?:merge|ccr\/auto_merge)$/.exec(x)).find(Boolean); if (ep) out.push({ dir, repo: /[${]/.test(ep[1] || '$') ? '' : ep[1], num: /^\d+$/.test(ep[2]) ? ep[2] : '' });
  }
  if (bad.on && !out.length && /\bgh\s[^\n]*\bpr\s+merge\b|pulls\/[^\s/]+\/(merge|ccr\/auto_merge)\b/.test(cmd)) out.push({ dir: cwd, repo: '', num: '' });   // แยกคำสั่งไม่ได้และเห็นคำสั่ง merge = ถาม
  return out;
}
// PR ของ repo แอปที่มีโค้ด แต่ไม่มีผล reviewer อิสระของ commit บนสุด หรือโค้ดเปลี่ยนหลังตรวจ (tools/review-done.js) คืนเหตุผล · repo อื่นไม่ตรวจ · หาเลข PR ไม่ได้ = ถาม · ถาม GitHub ไม่ได้ = ไม่ตัดสิน
function unreviewed({ repo, num, dir }) {
  const slug = g => g ? g.owner + '/' + g.name : '', app = slug(ghRepo(ROOT)), at = (/[${]/.test(repo) ? '' : repo.replace(/^(https?:\/\/)?github\.com\//i, '').replace(/\.git$/, '')) || slug(fs.existsSync(dir) ? ghRepo(dir) : null) || app; if (app && at.toLowerCase() !== app.toLowerCase()) return '';
  const HOW = 'ให้ subagent ที่ไม่เห็นบทสนทนาตรวจ diff เทียบกับ main แก้ตามที่พบ แล้วบันทึก: node tools/review-done.js <commit ที่ตรวจ> "<ผล>" · จะ merge โดยไม่ตรวจต้องให้เจ้าของอนุญาต';
  if (!num) return 'คำสั่งนี้ merge PR แต่หาเลข PR ไม่ได้ จึงตรวจไม่ได้ว่ามีผล reviewer อิสระแล้วหรือยัง · ใส่เลข PR ตรงๆ ในคำสั่ง · ' + HOW;
  const ref = `repos/${at}/pulls/${num}`, files = at && ghJSON(ref + '/files?per_page=100'), pr = at && ghJSON(ref); if (!pr || !pr.head || !Array.isArray(files) || files.length < 100 && files.every(f => f.filename.endsWith('.md'))) return '';
  const rv = readJSON(ROOT, REVIEW); if (rv && rv.head === pr.head.sha) return (rv.later || []).length ? `PR #${pr.number}: โค้ดเปลี่ยนหลัง reviewer ตรวจ (${String(rv.seen).slice(0, 7)}): ${rv.later.join(' ')} · ให้ตรวจรอบสองที่ commit บนสุดแล้วบันทึก: node tools/review-done.js HEAD "<ผล>" · จะ merge เลยต้องให้เจ้าของอนุญาต` : '';
  return `PR #${pr.number} มีโค้ด แต่ยังไม่มีผล reviewer อิสระของ commit ${pr.head.sha.slice(0, 7)} · ` + HOW;
}
const repoTop = dir => { const r = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: dir, encoding: 'utf8' }); try { return r.status === 0 ? fs.realpathSync(r.stdout.trim()) : ''; } catch { return ''; } };

// คำสั่งเชลล์ที่เขียนไฟล์ใน js/data/ (อ่านอย่างเดียว เช่น cat grep sed -n node --check ไม่นับ)
const DATA_WRITE = [/\bsed\b[^\n;&|]*\s-i/, />>?\s*["']?[^\s"';&|]*js\/data\//, /\btee\b[^\n;&]*js\/data\//, /\b(cp|mv)\b[^\n;&|]*\sjs\/data\/\S*\s*($|[;&|\n])/m,
  /open\([^)]*,\s*['"][wax]/, /\b(writeFileSync|appendFileSync|write_text|writelines)\b/];
const writesData = cmd => /js\/data\//.test(cmd) && DATA_WRITE.some(re => re.test(cmd));

if (input.tool_name === 'Bash') {
  const cwd = input.cwd || ROOT;
  const cmd = String(ti.command || ''), turn0 = readJSON(ROOT, TURN);
  if (writesData(cmd) && turn0 && !dataAllowed(turn0.prompt, askAnswers(input.transcript_path))) ask('คำสั่งนี้เขียนไฟล์ข้อมูลใน js/data/ แต่ข้อความล่าสุดของเจ้าของไม่ได้อนุมัติให้แก้ข้อมูล · ต้องให้เจ้าของกดอนุญาต (แก้ข้อมูลด้วย Edit/Write จะเห็นได้ชัดกว่า)');
  for (const m of merges(cmd, cwd)) { const why = unreviewed(m); if (why) ask(why); }
  let merged = false;
  for (const words of segments(String(ti.command || ''))) {
    merged = merged || mergesMain(words);
    const cdir = commitDir(words, cwd);
    if (cdir && !/ยังล้ม/.test(cmd) && repoTop(cdir) === fs.realpathSync(ROOT)) {
      const st = readJSON(ROOT, STAMP);
      const docs = !st && docsCommit(segments(cmd), cdir);
      if (!docs && (!st || st.hash !== fingerprint(ROOT).hash)) ask('ยังไม่ได้รัน npm run check กับโค้ดชุดที่จะ commit (แก้โค้ดหลังรันครั้งล่าสุด หรือยังไม่เคยรันครบทุกขั้น) · รัน npm run check ให้ผ่านก่อนแล้วค่อย commit · commit test ที่ตั้งใจให้ล้มก่อนแก้โค้ด ใส่ "ยังล้มกับโค้ดเดิม" ในข้อความ commit');
      if (!docs && !st.passed) ask('npm run check รอบล่าสุดไม่ผ่าน (' + (st.failed || []).join(' ') + ') · แก้ให้ผ่านก่อนแล้วค่อย commit · commit test ที่ตั้งใจให้ล้มก่อนแก้โค้ด ใส่ "ยังล้มกับโค้ดเดิม" ในข้อความ commit');
    }
    const p = pushOf(words, cwd), pm = p ? mergedPush(p) : mergedEdit(words);
    if (pm) ask(pm);
    const late = p && !merged ? behindMain(p) : '';
    if (late) ask(late);
    const why = overwrites(words, cwd);
    if (why) ask(`คำสั่ง \`${words.join(' ')}\` ทับไฟล์ในเครื่อง: ${why} · งานที่ยังไม่ commit อาจหาย · ถ้าจะพักงานไว้ให้ commit แทน · ต้องให้เจ้าของอนุญาต`);
  }
  process.exit(0);
}

const turn = readJSON(ROOT, TURN);
if (!turn) process.exit(0);
const file = ti.file_path || ti.notebook_path || '';
if (noEdit(turn.prompt)) ask(`ข้อความล่าสุดของเจ้าของบอกให้เสนอก่อน/ยังไม่ต้องแก้ จะแก้ ${path.relative(ROOT, path.resolve(ROOT, file)) || 'ไฟล์'} ต้องให้เจ้าของอนุญาต`);
if (isData(path.relative(ROOT, path.resolve(ROOT, file))) && !dataAllowed(turn.prompt, askAnswers(input.transcript_path))) ask(`จะแก้ข้อมูล ${path.relative(ROOT, path.resolve(ROOT, file))} แต่ข้อความล่าสุดของเจ้าของไม่ได้อนุมัติให้แก้ข้อมูล (ห้ามแก้ข้อมูลเพื่อให้ผ่าน validation และห้ามแต่งคำอ่าน/ความหมายเอง) · ต้องให้เจ้าของอนุญาต`);
