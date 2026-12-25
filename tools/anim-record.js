// บันทึกอนิเมชันจากแอปจริงเป็นหน้าเล่น (corrections-log "งานอนิเมชันต้องส่งเป็นหน้าที่เล่นได้จริง"): node tools/anim-record.js <spec.js> <โฟลเดอร์ผลลัพธ์>
// เปิดแอปใน Chromium เล่นตามเวลาจริง แล้วเก็บภาพผืนผ้าใบทีละเฟรม (30 fps) ลงแผ่นภาพ <id>.png + frames.json (เวลาของแต่ละเฟรม ms) + index.html (หน้าเล่น: ช้า ½ ¼ · ◀ ▶ ทีละเฟรม)
// spec.js (เก็บใน scratchpad ไม่ commit) ส่งออก { title, seed, store, viewport, canvas: '#petcv', shots: [{ id, label, before, start, done, max, tail }] }
//   seed = kn_meta ตั้งต้น · store = localStorage อื่น · before = โค้ดตั้งฉากก่อนเริ่ม (หาผืนผ้าใบ canvas หลังรัน before จึงบันทึกผืนผ้าใบที่ before สร้างได้ เช่นหน้าต่างแปรงขน) · start = โค้ดเริ่มอนิเมชัน · done = นิพจน์ที่จริงเมื่อจบ
//   max = จำนวนเฟรมสูงสุด (ค่าเริ่มต้น 480 = 16 วิ) · tail = บันทึกต่อหลังจบ (ms ค่าเริ่มต้น 500)
// ไม่ผ่าน (exit 1) เมื่อ: หน้ามี JavaScript error หรือ console error · หาผืนผ้าใบไม่เจอ · อนิเมชันไม่จบภายใน max เฟรม (ไม่สร้างหน้าเล่นที่ตัดกลางท่า)
// เปิดดูในเครื่อง: python3 -m http.server -d <โฟลเดอร์ผลลัพธ์> · หรือเผยแพร่ index.html เป็น Artifact พร้อมไฟล์ <id>.png และ frames.json
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const [specPath, out] = process.argv.slice(2);
if (!specPath || !out) { console.error('ใช้: node tools/anim-record.js <spec.js> <โฟลเดอร์ผลลัพธ์>'); process.exit(2); }
const spec = require(path.resolve(specPath)), COLS = 16, W = n => Math.ceil(n / COLS);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }) });
const fail = msg => { console.error('ไม่ผ่าน: ' + msg); process.exitCode = 1; };

async function shoot(b, base, s) {
  const p = await (await b.newContext({ viewport: spec.viewport || { width: 820, height: 1100 }, serviceWorkers: 'block' })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(([seed, store]) => { if (localStorage.getItem('kn_meta')) return; if (seed) localStorage.setItem('kn_meta', JSON.stringify(seed)); for (const k in store || {}) localStorage.setItem(k, JSON.stringify(store[k])); }, [spec.seed, spec.store]);
  await p.goto(base); await p.waitForTimeout(700);
  const r = await p.evaluate(async ([sel, s, COLS]) => {
    if (s.before) (0, eval)(s.before);
    await new Promise(res => setTimeout(res, 300));
    const cv = document.querySelector(sel); if (!cv) return { err: 'ไม่เจอผืนผ้าใบ ' + sel + ' (หาหลังรัน before)' };
    const max = s.max || 480, sheet = document.createElement('canvas'), w = cv.width, h = cv.height; sheet.width = w * COLS; sheet.height = h * Math.ceil(max / COLS);
    const g = sheet.getContext('2d'), ts = [], done = () => !!(0, eval)(s.done);
    if (s.start) (0, eval)(s.start);
    const t0 = performance.now(); let n = 0, last = -1e9, end = null;
    await new Promise(res => { const tick = now => { if (now - last >= 1000 / 30 - 2) { last = now; g.drawImage(cv, (n % COLS) * w, Math.floor(n / COLS) * h); ts.push(Math.round(now - t0)); n++; }
      if (end == null && done()) end = now; if (n >= max || (end != null && now - end >= (s.tail ?? 500))) return res(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    if (end == null) return { err: `อนิเมชัน ${s.id} ไม่จบภายใน ${max} เฟรม (${(ts[ts.length - 1] / 1000).toFixed(1)} วิ) · เพิ่ม max หรือแก้เงื่อนไข done` };
    const c2 = document.createElement('canvas'); c2.width = w * COLS; c2.height = h * Math.ceil(n / COLS); c2.getContext('2d').drawImage(sheet, 0, 0);
    return { n, ts, w, h, url: c2.toDataURL() };
  }, [spec.canvas || '#petcv', s, COLS]);
  await p.close();
  if (errs.length) return { err: `หน้ามี error ระหว่างบันทึก ${s.id}: ${errs.join(' | ')}` };
  return r;
}

const page = (title, shots) => `<!DOCTYPE html>
<html lang="th">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* layout: หัวเรื่อง → ตัวเลือกชุด/ความเร็ว → จอใหญ่ → ปุ่มเล่น ทีละเฟรม และแถบเวลา */
:root{--bg:#f3f1ee;--card:#fffdfa;--fg:#2f2a26;--mute:#6f665e;--line:#ddd5cb;--acc:#3f73a3;--accH:#e6eef6}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#1d1b19;--card:#272421;--fg:#ece6df;--mute:#a99f95;--line:#3d3833;--acc:#8db8df;--accH:#263646;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#1d1b19;--card:#272421;--fg:#ece6df;--mute:#a99f95;--line:#3d3833;--acc:#8db8df;--accH:#263646;color-scheme:dark}
body{background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,sans-serif;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:24px 48px}
main{max-width:980px;margin:0 auto;display:grid;gap:16px}h1{font-size:1.5rem;margin:0;font-weight:600;text-wrap:balance}
.ctl{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}
.seg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--card)}
.seg button{font:inherit;font-size:.95rem;border:0;background:none;color:var(--fg);padding:7px 12px;cursor:pointer;border-right:1px solid var(--line)}
.seg button:last-child{border-right:0}.seg button[aria-pressed="true"]{background:var(--acc);color:var(--card)}
button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.btn{font:inherit;border:1px solid var(--acc);background:var(--accH);color:var(--fg);border-radius:10px;padding:7px 14px;cursor:pointer;min-width:44px}
.tl{display:flex;gap:10px;align-items:center;flex:1 1 280px}.tl input{flex:1;accent-color:var(--acc);min-width:0}
.time{font-variant-numeric:tabular-nums;color:var(--mute);min-width:13ch}
canvas{width:100%;max-width:100%;image-rendering:pixelated;border-radius:10px;display:block;background:var(--line)}
</style>
<main><h1>${title}</h1>
<div class="ctl"><div class="seg" role="group" aria-label="ชุดอนิเมชัน" id="seq">${shots.map((s, i) => `<button type="button" data-v="${s.id}" aria-pressed="${!i}">${s.label || s.id}</button>`).join('')}</div>
<div class="seg" role="group" aria-label="ความเร็ว" id="sp"><button type="button" data-v="1" aria-pressed="true">ปกติ</button><button type="button" data-v="0.5" aria-pressed="false">ช้า ½</button><button type="button" data-v="0.25" aria-pressed="false">ช้า ¼</button></div></div>
<canvas id="cv" aria-label="อนิเมชันที่บันทึกจากแอป"></canvas>
<div class="ctl"><button type="button" class="btn" id="play">หยุด</button><button type="button" class="btn" id="prev" aria-label="ถอยหนึ่งเฟรม">◀</button><button type="button" class="btn" id="next" aria-label="เดินหน้าหนึ่งเฟรม">▶</button>
<div class="tl"><label for="t">เวลา</label><input type="range" id="t" min="0" max="0" value="0"><span class="time" id="time">กำลังโหลด…</span></div></div></main>
<script>
const IMG={},ST={id:'${shots[0].id}',sp:1,t:0,run:!matchMedia('(prefers-reduced-motion: reduce)').matches},cv=document.getElementById('cv'),g=cv.getContext('2d'),tl=document.getElementById('t'),tx=document.getElementById('time'),pb=document.getElementById('play');
let M=null;const F=()=>M[ST.id],len=()=>F().ts[F().ts.length-1],idx=t=>{const ts=F().ts;let i=0;while(i<ts.length-1&&ts[i+1]<=t)i++;return i};
function draw(){if(!M||!IMG[ST.id])return;const f=F(),i=idx(ST.t),Z=Math.max(1,Math.floor(960/f.w));if(cv.width!==f.w*Z){cv.width=f.w*Z;cv.height=f.h*Z}g.imageSmoothingEnabled=false;
 g.drawImage(IMG[ST.id],(i%${COLS})*f.w,Math.floor(i/${COLS})*f.h,f.w,f.h,0,0,cv.width,cv.height);tl.max=f.ts.length-1;tl.value=i;tx.textContent=(ST.t/1000).toFixed(2)+' / '+(len()/1000).toFixed(2)+' วิ · เฟรม '+(i+1)}
const setRun=r=>{ST.run=r;pb.textContent=r?'หยุด':'เล่น'};setRun(ST.run);
let last=performance.now();function loop(now){if(ST.run&&M&&IMG[ST.id]){ST.t+=(now-last)*ST.sp;if(ST.t>len()+700)ST.t=0;draw()}last=now;requestAnimationFrame(loop)}
const seg=(id,f)=>document.getElementById(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));f(b.dataset.v);draw()});
seg('seq',v=>{ST.id=v;ST.t=0});seg('sp',v=>{ST.sp=+v});pb.addEventListener('click',()=>setRun(!ST.run));
const step=d=>{setRun(false);const ts=F().ts;ST.t=ts[Math.max(0,Math.min(ts.length-1,idx(ST.t)+d))];draw()};
document.getElementById('prev').addEventListener('click',()=>step(-1));document.getElementById('next').addEventListener('click',()=>step(1));
tl.addEventListener('input',()=>{setRun(false);ST.t=F().ts[+tl.value];draw()});
const load=id=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>{IMG[id]=im;ok()};im.onerror=()=>no(new Error(id+'.png'));im.src=id+'.png'});
fetch('frames.json').then(r=>{if(!r.ok)throw new Error('frames.json HTTP '+r.status);return r.json()}).then(async m=>{M=m;await load(ST.id);draw();requestAnimationFrame(loop);for(const id in m)if(!IMG[id])await load(id)})
 .catch(e=>{tx.textContent='โหลดภาพไม่สำเร็จ ('+e.message+') ลองเปิดหน้านี้ใหม่'});
</script>
`;

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`, b = await chromium.launch(), meta = {};
  try {
    for (const s of spec.shots) {
      const r = await shoot(b, base, s);
      if (r.err) { fail(r.err); continue; }
      fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, s.id + '.png'), Buffer.from(r.url.split(',')[1], 'base64'));
      meta[s.id] = { n: r.n, ts: r.ts, w: r.w, h: r.h, rows: W(r.n) };
      console.log(`${s.id}: ${r.n} เฟรม ${(r.ts[r.ts.length - 1] / 1000).toFixed(2)} วิ`);
    }
    if (!process.exitCode) { fs.writeFileSync(path.join(out, 'frames.json'), JSON.stringify(meta)); fs.writeFileSync(path.join(out, 'index.html'), page(spec.title || 'อนิเมชันจากแอป', spec.shots)); console.log('หน้าเล่น: ' + path.join(out, 'index.html')); }
  } finally { await b.close(); server.close(); }
})();
