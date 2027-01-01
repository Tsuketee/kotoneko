// รวม origin/main เข้า branch นี้ แล้วขึ้นเลขรุ่นให้ครบทุกที่ในครั้งเดียว: node tools/bump.js
// VERSION ใน sw.js = ของ main + 1 (ไฟล์ที่ผู้ใช้โหลดไม่ต่างจาก main = ใช้เลขของ main) · เลขรุ่นเดิมของงานนี้ใน FEATURE_MAP.md docs/HANDOFF.md และ MEANT ของ tests/check-cat-walk.js เปลี่ยนตาม เลขของงานอื่นไม่แตะ
// ไม่ commit ให้: ดู git diff --cached แล้ว commit เอง จากนั้นรัน npm run check ใหม่
// exit 0 = พร้อม commit หรือไม่ต้องเปลี่ยน · 1 = มีไฟล์ชนที่ต้องแก้เอง (แก้ git add แล้วรันคำสั่งนี้ต่อ) · 2 = ทำไม่ได้
const fs = require('fs'), { spawnSync } = require('child_process');
const run = (...a) => spawnSync('git', ['-c', 'core.quotePath=false', ...a], { encoding: 'utf8', maxBuffer: 64 << 20 }), git = (...a) => { const r = run(...a); return r.status === 0 ? r.stdout : null; }, stop = m => { console.error(m); process.exit(2); };
const top = (git('rev-parse', '--show-toplevel') || stop('ไม่ได้อยู่ใน repo')).trim(); process.chdir(top);
const DOCS = ['FEATURE_MAP.md', 'docs/HANDOFF.md', 'tests/check-cat-walk.js'], LINE = /^const VERSION = 'v(\d+)'.*$/m, ver = t => { const m = LINE.exec(t || ''); return m ? +m[1] : stop('หา VERSION ใน sw.js ไม่เจอ'); };
const merging = () => git('rev-parse', '-q', '--verify', 'MERGE_HEAD') !== null, unmerged = () => (git('diff', '--name-only', '--diff-filter=U') || '').split('\n').filter(Boolean);
if (!merging()) {
  if ((git('status', '--porcelain') || '').trim()) stop('มีไฟล์ที่ยังไม่ commit ให้ commit ก่อน');
  if (git('fetch', '-q', 'origin', 'main') === null) stop('git fetch origin main ไม่สำเร็จ');
  if (run('merge-base', '--is-ancestor', 'origin/main', 'HEAD').status !== 0) { const m = run('merge', '--no-commit', '--no-ff', 'origin/main'); if (!merging()) stop('git merge origin/main ไม่สำเร็จ: ' + (m.stderr || m.stdout).trim()); }
}
const main = git('show', 'origin/main:sw.js'), mv = ver(main), mine = ver(git('show', 'HEAD:sw.js')), at = c => { const m = LINE.exec(git('show', c + ':sw.js') || ''); return m ? +m[1] : 0; };
// เลขที่งานนี้ตั้งเอง = commit ที่ VERSION ต่างจากพ่อแม่ทุกตัว (รับเลขของ main มาตอนรวมไม่นับ)
const own = new Set((git('rev-list', '--parents', 'origin/main..HEAD') || '').split('\n').filter(Boolean).map(l => l.split(' ')).filter(([c, ...ps]) => ps.every(p => at(p) !== at(c))).map(([c]) => at(c)));
// sw.js ชนเฉพาะบรรทัด VERSION: ใช้บรรทัดของ main ไปก่อน เลขจริงตั้งข้างล่าง
if (unmerged().includes('sw.js')) { const t = fs.readFileSync('sw.js', 'utf8').replace(/<<<<<<< .*\n(const VERSION = .*\n)=======\n(const VERSION = .*\n)>>>>>>> .*\n/, '$2'); if (!/^(<{7}|>{7}) /m.test(t)) { fs.writeFileSync('sw.js', t); git('add', 'sw.js'); } }
const left = unmerged(); if (left.length) { console.log(`✗ ไฟล์ชนกัน ต้องแก้เอง: ${left.join(' ')}\n  แก้แล้ว git add แล้วรัน node tools/bump.js ต่อ (ยังไม่ต้อง commit)`); process.exit(1); }
const sw = fs.readFileSync('sw.js', 'utf8'), served = [...(/const FILES = \[([\s\S]*?)\];/.exec(sw) || stop('หา FILES ใน sw.js ไม่เจอ'))[1].matchAll(/'([^']+)'/g)].map(m => m[1] === './' ? 'index.html' : m[1]);
const noVer = t => t.replace(LINE, ''), changed = new Set((git('diff', '--name-only', 'origin/main') || '').split('\n')), ships = noVer(sw) !== noVer(main) || served.some(f => changed.has(f)), next = !ships ? mv : own.has(mine) && mine > mv ? mine : mv + 1;
if (ver(sw) !== next) fs.writeFileSync('sw.js', sw.replace(LINE, l => l.replace(/v\d+/, 'v' + next)));
// คำใน b ที่ไม่ได้มาจาก a (จับคู่คำยาวสุดที่เรียงตรงกัน): คืนตำแหน่งคำ
function added(a, b) {
  const L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1)); for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = new Set(); let i = 0, j = 0; while (j < b.length) if (i < a.length && a[i] === b[j]) { i++; j++; } else if (i < a.length && L[i + 1][j] >= L[i][j + 1]) i++; else out.add(j++); return { out, same: L[0][0] };
}
// เลขรุ่นที่ PR #n นำเข้า main จริง (จาก commit "Merge pull request #n") · ยังไม่ merge = 0
const prs = new Map((git('log', '--format=%H %s', 'origin/main') || '').split('\n').map(l => /^(\w+) Merge pull request #(\d+) /.exec(l)).filter(Boolean).map(m => [m[2], m[1]])), prVer = n => prs.has(n) ? at(prs.get(n)) : 0;
// เปลี่ยนเฉพาะเลขของงานนี้ที่ main ใช้ไปแล้ว ในคำที่งานนี้เพิ่ม: บรรทัดที่ main ไม่มี เทียบกับบรรทัดของ main ที่คล้ายที่สุด (เลขที่อยู่ใน main อยู่แล้วเป็นของงานอื่น)
const old = [...own].filter(v => v !== next && v <= mv), RE = new RegExp(`\\bv(${old.join('|') || 'x'})\\b`, 'g'), words = l => l.split(/(\s+)/), log = [], kept = [], docs = DOCS.filter(f => fs.existsSync(f));
if (old.length) for (const f of docs) {
  const t = fs.readFileSync(f, 'utf8'), base = (git('show', 'origin/main:' + f) || '').split('\n'), has = new Set(base), now = new Set(t.split('\n')), gone = base.filter(l => !now.has(l)).map(words);
  const out = t.split('\n').map(l => {
    if (has.has(l) || l.search(RE) < 0) return l;
    const w = words(l), best = gone.map(g => added(g, w)).sort((a, b) => b.same - a.same)[0], near = best && best.same > w.length / 4 ? best.out : null;
    let len = 0; const res = w.map((x, i) => { const pos = len; len += x.length; return near && !near.has(i) ? x : x.replace(RE, (v, _, k) => {
      const phrase = l.slice(0, pos + k).split(/[·;|]/).pop() + l.slice(pos + k).split(/[·;|]/)[0]; if (![...phrase.matchAll(/PR #(\d+)/g)].some(m => prVer(m[1]) === +v.slice(1))) return 'v' + next; kept.push(`${f}: …${l.slice(0, pos + k).slice(-60)}${v}`); return v; }); }).join(''); if (res !== l) { const k = l.search(RE); log.push(`${f}: …${l.slice(Math.max(0, k - 60), k)}${l.slice(k).match(/^v\d+/)[0]} → v${next}`); } return res;
  }).join('\n'); if (out !== t) fs.writeFileSync(f, out);
}
git('add', 'sw.js', ...docs); const SKIP = kept.length ? `\n  ไม่ได้เปลี่ยน เพราะเป็นเลขของ PR ที่ merge แล้วในวลีเดียวกัน (ถ้าเป็นเลขของงานนี้ให้แก้เอง):${kept.map(x => '\n  ' + x).join('')}` : '';
console.log(ver(git('show', 'HEAD:sw.js')) === next && !merging() && !log.length ? `✓ รวม main แล้ว VERSION v${next} ใช้ได้ ไม่ต้องเปลี่ยน${SKIP}` : `✓ VERSION v${mine} → v${next} (main = v${mv}) · เปลี่ยนเลขในเอกสาร ${log.length} บรรทัด${log.map(x => '\n  ' + x).join('')}${SKIP}\n  ดู git diff --cached แล้ว commit จากนั้นรัน npm run check`);
