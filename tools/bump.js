// รวม origin/main เข้า branch นี้ แล้วขึ้นเลขรุ่นให้ครบทุกที่ในครั้งเดียว: node tools/bump.js
// VERSION ใน sw.js = ของ main + 1 (ไฟล์ที่ผู้ใช้โหลดไม่ต่างจาก main = ใช้เลขของ main) · เลขรุ่นเดิมของงานนี้ใน FEATURE_MAP.md และ docs/HANDOFF.md เปลี่ยนตาม เลขของงานอื่นไม่แตะ
// ไม่ commit ให้: ดู git diff --cached แล้ว commit เอง จากนั้นรัน npm run check ใหม่
// exit 0 = พร้อม commit หรือไม่ต้องเปลี่ยน · 1 = มีไฟล์ชนที่ต้องแก้เอง (แก้ git add แล้วรันคำสั่งนี้ต่อ) · 2 = ทำไม่ได้
const fs = require('fs'), { spawnSync } = require('child_process');
const run = (...a) => spawnSync('git', ['-c', 'core.quotePath=false', ...a], { encoding: 'utf8', maxBuffer: 64 << 20 }), git = (...a) => { const r = run(...a); return r.status === 0 ? r.stdout : null; }, stop = m => { console.error(m); process.exit(2); };
const top = (git('rev-parse', '--show-toplevel') || stop('ไม่ได้อยู่ใน repo')).trim(); process.chdir(top);
const DOCS = ['FEATURE_MAP.md', 'docs/HANDOFF.md'], LINE = /^const VERSION = 'v(\d+)'.*$/m, ver = t => { const m = LINE.exec(t || ''); return m ? +m[1] : stop('หา VERSION ใน sw.js ไม่เจอ'); };
const merging = () => git('rev-parse', '-q', '--verify', 'MERGE_HEAD') !== null, unmerged = () => (git('diff', '--name-only', '--diff-filter=U') || '').split('\n').filter(Boolean);
if (!merging()) {
  if ((git('status', '--porcelain') || '').trim()) stop('มีไฟล์ที่ยังไม่ commit ให้ commit ก่อน');
  if (git('fetch', '-q', 'origin', 'main') === null) stop('git fetch origin main ไม่สำเร็จ');
  if (run('merge-base', '--is-ancestor', 'origin/main', 'HEAD').status !== 0) { run('merge', '--no-commit', '--no-ff', 'origin/main'); if (!merging()) stop('git merge origin/main ไม่สำเร็จ'); }
}
const mine = ver(git('show', 'HEAD:sw.js')), main = git('show', 'origin/main:sw.js'), mv = ver(main), fork = git('merge-base', 'HEAD', merging() ? 'MERGE_HEAD' : 'origin/main').trim(), was = ver(git('show', fork + ':sw.js'));
// sw.js ชนเฉพาะบรรทัด VERSION: ใช้บรรทัดของ main ไปก่อน เลขจริงตั้งข้างล่าง
if (unmerged().includes('sw.js')) { const t = fs.readFileSync('sw.js', 'utf8').replace(/<<<<<<< .*\n(const VERSION = .*\n)=======\n(const VERSION = .*\n)>>>>>>> .*\n/, '$2'); if (!/^(<{7}|>{7}) /m.test(t)) { fs.writeFileSync('sw.js', t); git('add', 'sw.js'); } }
const left = unmerged(); if (left.length) { console.log(`✗ ไฟล์ชนกัน ต้องแก้เอง: ${left.join(' ')}\n  แก้แล้ว git add แล้วรัน node tools/bump.js ต่อ (ยังไม่ต้อง commit)`); process.exit(1); }
const sw = fs.readFileSync('sw.js', 'utf8'), served = [...(/const FILES = \[([\s\S]*?)\];/.exec(sw) || stop('หา FILES ใน sw.js ไม่เจอ'))[1].matchAll(/'([^']+)'/g)].map(m => m[1] === './' ? 'index.html' : m[1]);
const noVer = t => t.replace(LINE, ''), changed = new Set((git('diff', '--name-only', 'origin/main') || '').split('\n')), ships = noVer(sw) !== noVer(main) || served.some(f => changed.has(f)), next = ships ? (!merging() && mine > mv ? mine : mv + 1) : mv;
if (ver(sw) !== next) fs.writeFileSync('sw.js', sw.replace(LINE, l => l.replace(/v\d+/, 'v' + next)));
// เลขของงานนี้ = vเดิม ในข้อความที่ main ไม่มี (เทียบคำรอบข้าง) · branch ที่ยังไม่เคยขึ้นเลขไม่มีเลขให้เปลี่ยน
let n = 0; if (mine !== next && (mine > was || !merging())) for (const f of DOCS.filter(f => fs.existsSync(f))) {
  const base = git('show', 'origin/main:' + f) || '', t = fs.readFileSync(f, 'utf8'), out = t.replace(new RegExp(`\\bv${mine}\\b`, 'g'), (v, i) => base.includes(t.slice(Math.max(0, i - 16), i + v.length + 4)) ? v : (n++, 'v' + next)); if (out !== t) fs.writeFileSync(f, out);
}
git('add', 'sw.js', ...DOCS.filter(f => fs.existsSync(f)));
console.log(ver(git('show', 'HEAD:sw.js')) === next && !merging() ? `✓ รวม main แล้ว VERSION v${next} ใช้ได้ ไม่ต้องเปลี่ยน` : `✓ VERSION v${mine} → v${next} (main = v${mv}) · เปลี่ยนเลขในเอกสาร ${n} จุด · ดู git diff --cached แล้ว commit จากนั้นรัน npm run check`);
