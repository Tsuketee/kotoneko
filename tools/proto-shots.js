// ถ่ายภาพต้นแบบหลายแบบในแอปจริงทีละสถานการณ์ (skill prototype-compare): node tools/proto-shots.js <spec.js> <โฟลเดอร์ภาพ>
// spec.js (เก็บใน scratchpad ไม่ commit) ส่งออก { seed, store, viewport, variants: { a: ['ไฟล์.js', …], … }, shots: [['1-home', 'shrOpen()'], …] }
//   seed = kn_meta ตั้งต้น · store = localStorage อื่น { key: ค่า } · variants = ไฟล์ JS ของแต่ละแบบ โหลดต่อท้ายแอป (นิยามฟังก์ชันทับของเดิมได้ ไม่ต้องแก้ index.html)
//   viewports = { ชื่อจอ: { width, height }, … } และ clocks = { ชื่อเวลา: '2026-12-23T21:00:00', … } (ใส่อย่างเดียวหรือทั้งคู่ก็ได้) = ถ่ายทุกแบบ × จอ × เวลาในรอบเดียว ภาพชื่อ <แบบ>-<ชื่อภาพ>-<จอ>-<เวลา>.png
//   cat = { mode, x, dir } ท่าและตำแหน่งแมวในภาพนิ่งทุกภาพ (ค่าเริ่มต้น นั่งกลางฉาก x 57) ให้เทียบแบบได้ตรงกัน · cat: false = ไม่ตรึง (ภาพที่ต้องการท่าเฉพาะหรือรถไฟ/เมฆที่กำลังเคลื่อน)
//   shots = [ชื่อภาพ, โค้ดที่รันในหน้า] · ภาพชื่อ <แบบ>-<ชื่อภาพ>.png · console error หรือ JavaScript error ในหน้า = exit 1
//   ภาพอนิเมชัน: { name, anim: 'โค้ดเริ่ม', done: 'นิพจน์ที่จริงเมื่อจบ', max: จำนวนเฟรมสูงสุด (ค่าเริ่มต้น 90 = 3 วิ), tail: ms หลังจบ (ค่าเริ่มต้น 300), clip: 'selector' }
//     หยุดนาฬิกาของหน้า (Date, performance.now, setTimeout, requestAnimationFrame และอนิเมชัน CSS) แล้วเดินทีละ 1/30 วิ ถ่ายหน้าจอแอปจริงทุกเฟรม
//     ได้ <แบบ>-<ชื่อภาพ>.anim.html ไฟล์เดียวเปิดได้เลย (ปกติ ½ ¼ · เล่นวน · ทีละเฟรม · แถบเลื่อน) · ไม่มี done = บันทึกครบ max เฟรม · done ไม่จริงภายใน max = exit 1
//   ref = ['station', …] ฉากจริงของแอปที่ภาพต้นแบบต้องเข้าชุดด้วย (id สถานที่) · ต้นแบบที่วาดภาพเอง (getContext หรือ ImageData ในไฟล์) ต้องมี ไม่งั้น exit 1 ก่อนถ่าย
//     ได้ ref-<id>[-<เวลา>].png ภาพฉากจริง และ <แบบ>-<ชื่อภาพ>…-คู่.png ต้นแบบวางข้างฉากจริงทุกภาพ (corrections-log "ความสวยและอารมณ์ของที่นั้น")
//   ไฟล์ต้นแบบที่มี requestAnimationFrame หรือ @keyframes ต้องมีภาพอนิเมชันอย่างน้อยหนึ่งภาพ ไม่งั้น exit 1 ก่อนถ่าย (corrections-log "งานอนิเมชันต้องส่งเป็นหน้าที่เล่นได้จริง")
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), FPS = 30, DT = Math.round(1000 / FPS);
const [specPath, out] = process.argv.slice(2);
if (!specPath || !out) { console.error('ใช้: node tools/proto-shots.js <spec.js> <โฟลเดอร์ภาพ>'); process.exit(2); }
const spec = require(path.resolve(specPath)), dir = path.dirname(path.resolve(specPath));
const shots = spec.shots.map(s => Array.isArray(s) ? { name: s[0], code: s[1] } : s);

const views = Object.entries(spec.viewports || { '': spec.viewport || { width: 820, height: 1180 } }), clocks = Object.entries(spec.clocks || { '': null });
for (const [k, v] of clocks) if (v && Number.isNaN(new Date(v).getTime())) { console.error(`ไม่ผ่าน: clocks.${k} ไม่ใช่เวลา: ${v} (ใช้แบบ 2026-12-23T21:00:00)`); process.exit(2); }
const CAT = spec.cat === false ? null : { mode: 'sit', x: 57, dir: 1, ey: 0, dy: 0, t: 0, dur: 1e9, then: null, pend: null, pose: null, ...spec.cat };
// ตรึงแมวแล้วรอให้ฉากวาดใหม่ · null = ให้แมวขยับตามปกติ
const hold = (p, cat) => p.evaluate(cat => { const T = window.PixelCat && PixelCat._t; if (!T) return; T.setPlaying(!cat); if (cat) { Object.assign(T.cat, cat); T.setSeason(null) } }, cat);

const moving = [...new Set(Object.values(spec.variants).flat())].map(f => {
  const src = fs.readFileSync(path.resolve(dir, f), 'utf8'), why = ['requestAnimationFrame', '@keyframes'].filter(k => src.includes(k));
  return why.length ? `${f} (${why.join(', ')})` : null }).filter(Boolean);
if (moving.length && !shots.some(s => s.anim)) {
  console.error(`ไม่ผ่าน: ต้นแบบมีอนิเมชันแต่ยังไม่มีหน้าเล่น: ${moving.join(' · ')}\n  เพิ่มภาพอนิเมชันใน shots เช่น { name: '3-pick', anim: "pick(0)", done: 'window.pickDone', max: 60 } แล้วส่งไฟล์ .anim.html ให้เจ้าของดูคู่กับภาพนิ่ง`);
  process.exit(1);
}

// หน้าแรกที่มีแมวและฉากพร้อมถ่ายเสมอ ไม่ขึ้นกับ seed ของต้นแบบ
const HOME = { goal: 20, days: {}, pet: { name: 'ฉากจริง', sp: 0, energy: 0, bond: 0, d: null, trait: 0, min: 10, lv: 'N5', goal: 'x' } };
const draws = [...new Set(Object.values(spec.variants).flat())].filter(f => /getContext\s*\(|ImageData\s*\(/.test(fs.readFileSync(path.resolve(dir, f), 'utf8'))), refs = Array.isArray(spec.ref) ? spec.ref : [];
if (draws.length && !refs.length) {
  console.error(`ไม่ผ่าน: ต้นแบบวาดภาพเองแต่ spec ไม่บอกฉากของแอปที่ต้องเข้าชุดด้วย: ${draws.join(' · ')}\n  เพิ่ม ref ใน spec เช่น ref: ['station', 'konbini'] (id สถานที่ใน js/data/places.js) เครื่องมือจะถ่ายฉากจริงมาวางคู่กับต้นแบบทุกภาพ`);
  process.exit(1);
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }) });

const cssStep = dt => { const V = window.__pvAnim || (window.__pvAnim = new WeakMap()), all = document.getAnimations();
  for (const a of all) { if (!V.has(a)) { a.pause(); V.set(a, +a.currentTime || 0) } else if (dt) V.set(a, V.get(a) + dt); a.currentTime = V.get(a) } window.__pvList = all };

async function record(p, s) {
  for (const k of [20, 100, 500]) { try { await p.clock.pauseAt(await p.evaluate(() => Date.now()) + k); break } catch (e) { if (k === 500) throw e } }
  await p.evaluate(s.anim); await p.evaluate(cssStep, 0);
  const box = s.clip ? await p.locator(s.clip).first().boundingBox() : null, max = s.max || 90, ts = [], src = [];
  let end = null;
  for (let i = 0; i < max; i++) {
    if (i) { await p.clock.runFor(DT); await p.evaluate(cssStep, DT); }
    src.push('data:image/jpeg;base64,' + (await p.screenshot({ type: 'jpeg', quality: 82, ...(box ? { clip: box } : {}) })).toString('base64')); ts.push(i * DT);
    if (s.done && end == null && await p.evaluate(s.done)) end = i * DT;
    if (end != null && i * DT - end >= (s.tail ?? 300)) break;
  }
  await p.evaluate(() => { for (const a of window.__pvList || []) a.play() }); await p.clock.resume();
  if (s.done && end == null) return { err: `อนิเมชัน ${s.name} ไม่จบภายใน ${max} เฟรม (${(max * DT / 1000).toFixed(1)} วิ) · เพิ่ม max หรือแก้เงื่อนไข done` };
  return { ts, src };
}

const player = (title, m) => `<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{--bg:#f3f1ee;--card:#fffdfa;--fg:#2f2a26;--mute:#6f665e;--line:#ddd5cb;--acc:#3f73a3;--accH:#e6eef6}
@media (prefers-color-scheme:dark){:root{--bg:#1d1b19;--card:#272421;--fg:#ece6df;--mute:#a99f95;--line:#3d3833;--acc:#8db8df;--accH:#263646;color-scheme:dark}}
body{background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,sans-serif;margin:0;padding:24px max(16px,env(safe-area-inset-right,0px)) 48px max(16px,env(safe-area-inset-left,0px))}
main{max-width:900px;margin:0 auto;display:grid;gap:14px}h1{font-size:1.3rem;margin:0;font-weight:600}
.ctl{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--card)}
.seg button{font:inherit;border:0;background:none;color:var(--fg);padding:7px 12px;cursor:pointer;border-right:1px solid var(--line)}.seg button:last-child{border-right:0}
.seg button[aria-pressed="true"],.btn[aria-pressed="true"]{background:var(--acc);color:var(--card)}
.btn{font:inherit;border:1px solid var(--acc);background:var(--accH);color:var(--fg);border-radius:10px;padding:7px 14px;cursor:pointer;min-width:44px}
button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.tl{display:flex;gap:10px;align-items:center;flex:1 1 260px}.tl input{flex:1;accent-color:var(--acc);min-width:0}.time{font-variant-numeric:tabular-nums;color:var(--mute);min-width:15ch}
img{width:100%;height:auto;border-radius:10px;display:block;background:var(--line)}
</style></head><body>
<main><h1>${title}</h1>
<div class="ctl"><div class="seg" role="group" aria-label="ความเร็ว" id="sp"><button type="button" data-v="1" aria-pressed="true">ปกติ</button><button type="button" data-v="0.5" aria-pressed="false">ช้า ½</button><button type="button" data-v="0.25" aria-pressed="false">ช้า ¼</button></div>
<button type="button" class="btn" id="loop" aria-pressed="true">เล่นวน</button></div>
<img id="im" alt="อนิเมชันจากต้นแบบในแอป">
<div class="ctl"><button type="button" class="btn" id="play">หยุด</button><button type="button" class="btn" id="prev" aria-label="ถอยหนึ่งเฟรม">◀</button><button type="button" class="btn" id="next" aria-label="เดินหน้าหนึ่งเฟรม">▶</button>
<div class="tl"><label for="t">เวลา</label><input type="range" id="t" min="0" max="${m.ts.length - 1}" value="0"><span class="time" id="time"></span></div></div></main>
<script id="frames" type="application/json">${JSON.stringify(m).replace(/</g, '\\u003c')}</script>
<script>
const M=JSON.parse(document.getElementById('frames').textContent),im=document.getElementById('im'),tl=document.getElementById('t'),tx=document.getElementById('time'),pb=document.getElementById('play'),lp=document.getElementById('loop');
const ST={t:0,sp:1,loop:true,run:!matchMedia('(prefers-reduced-motion: reduce)').matches},END=M.ts[M.ts.length-1];
const idx=t=>{let i=0;while(i<M.ts.length-1&&M.ts[i+1]<=t)i++;return i};let shown=-1;
function draw(){const i=idx(ST.t);if(i!==shown){im.src=M.src[i];shown=i}tl.value=i;tx.textContent=(ST.t/1000).toFixed(2)+' / '+(END/1000).toFixed(2)+' วิ · เฟรม '+(i+1)+'/'+M.ts.length}
const setRun=r=>{ST.run=r;pb.textContent=r?'หยุด':'เล่น'};setRun(ST.run);
let last=performance.now();function loop(now){if(ST.run){ST.t+=(now-last)*ST.sp;if(ST.t>END+600){if(ST.loop)ST.t=0;else{ST.t=END;setRun(false)}}draw()}last=now;requestAnimationFrame(loop)}
document.getElementById('sp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));ST.sp=+b.dataset.v});
lp.addEventListener('click',()=>{ST.loop=!ST.loop;lp.setAttribute('aria-pressed',ST.loop)});
pb.addEventListener('click',()=>{if(!ST.run&&ST.t>=END)ST.t=0;setRun(!ST.run)});
const step=d=>{setRun(false);ST.t=M.ts[Math.max(0,Math.min(M.ts.length-1,idx(ST.t)+d))];draw()};
document.getElementById('prev').addEventListener('click',()=>step(-1));document.getElementById('next').addEventListener('click',()=>step(1));
tl.addEventListener('input',()=>{setRun(false);ST.t=M.ts[+tl.value];draw()});
draw();requestAnimationFrame(loop);
</script></body></html>
`;

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`, b = await chromium.launch(); fs.mkdirSync(out, { recursive: true });
  let bad = 0;
  const real = {}; if (draws.length) for (const [cn, clock] of clocks) {
    const p = await (await b.newContext({ viewport: { width: 820, height: 1180 }, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage(); await p.addInitScript(([seed, store]) => { localStorage.setItem('kn_meta', JSON.stringify(seed)); for (const k in store || {}) localStorage.setItem(k, JSON.stringify(store[k])) }, [HOME, spec.store]);
    if (clock) await p.clock.setFixedTime(new Date(clock)); await p.goto(base); await p.waitForTimeout(500);
    const all = await p.evaluate(() => PLACES.filter(q => q.map).map(q => q.id)), miss = refs.filter(r => !all.includes(r)); if (miss.length) { console.error(`ไม่ผ่าน: ref ไม่มีในแอป: ${miss.join(' ')} · มี: ${all.join(' ')}`); process.exit(1); }
    real[cn] = []; for (const id of refs) { await p.evaluate(id => { M.place = { at: id, got: [id] }; goTab('home') }, id); await hold(p, CAT); await p.waitForTimeout(500);
      const url = await p.evaluate(() => document.querySelector('#petcv').toDataURL()), box = await p.locator('#petcv').boundingBox(), q = await p.context().newPage(); await q.setViewportSize({ width: Math.round(box.width), height: Math.round(box.height) }); await q.setContent(`<body style="margin:0"><img src="${url}" style="display:block;width:100vw;height:100vh;image-rendering:pixelated">`);
      const png = await q.screenshot({ path: path.join(out, `ref-${id}${cn ? '-' + cn : ''}.png`) }); real[cn].push([id, png.toString('base64')]); await q.close(); }
    await p.context().close();
  }
  // ต้นแบบซ้าย ฉากจริงของแอปเรียงลงมาทางขวา สูงเท่าต้นแบบ
  const pair = async (file, vp, cn) => { const p = await b.newPage({ viewport: { width: vp.width + 520, height: Math.max(vp.height, 300) } }), img = fs.readFileSync(file).toString('base64');
    await p.setContent(`<body style="margin:0;display:flex;background:#fff6e6;font:14px sans-serif"><img src="data:image/png;base64,${img}" style="width:${vp.width}px;align-self:flex-start"><div style="padding:10px;display:grid;gap:10px;align-content:start;width:500px">${real[cn].map(([id, d]) => `<figure style="margin:0"><img src="data:image/png;base64,${d}" style="width:100%"><figcaption>ฉากจริง ${id}</figcaption></figure>`).join('')}</div>`);
    await p.screenshot({ path: file.replace(/\.png$/, '-คู่.png'), fullPage: true }); await p.close(); };
  for (const [v, files] of Object.entries(spec.variants)) for (const [vn, viewport] of views) for (const [cn, clock] of clocks) {
    const tag = [vn, cn].filter(Boolean).map(x => '-' + x).join(''), ctx = await b.newContext({ viewport, serviceWorkers: 'block' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(([seed, store]) => { if (localStorage.getItem('kn_meta')) return; if (seed) localStorage.setItem('kn_meta', JSON.stringify(seed)); for (const k in store || {}) localStorage.setItem(k, JSON.stringify(store[k])); }, [spec.seed, spec.store]);
    if (shots.some(s => s.anim)) await p.clock.install(clock ? { time: new Date(clock) } : {}); else if (clock) await p.clock.setFixedTime(new Date(clock));
    await p.goto(base); await p.waitForTimeout(500);
    for (const f of files) await p.addScriptTag({ path: path.resolve(dir, f) });
    let n = 0;
    for (const s of shots) {
      if (s.anim) {
        if (CAT) await hold(p, null);
        let r; try { r = await record(p, s); } catch (e) { r = { err: `${s.name}: ${e.message.split('\n')[0]}` }; }
        if (r.err) { errs.push(r.err); continue; }
        fs.writeFileSync(path.join(out, `${v}-${s.name}${tag}.anim.html`), player(`แบบ ${v} · ${s.name}${tag}`, r)); n++; continue;
      }
      try { await p.evaluate(s.code); } catch (e) { errs.push(`${s.name}: ${e.message.split('\n')[0]} (ไฟล์ต้นแบบประกาศชื่อซ้ำกับแอปหรือยังไม่ได้นิยามฟังก์ชันนี้?)`); continue; }
      if (CAT) await hold(p, CAT); await p.waitForTimeout(500); const shot = path.join(out, `${v}-${s.name}${tag}.png`); await p.screenshot({ path: shot, animations: 'disabled' }); n++; if (draws.some(f => files.includes(f))) await pair(shot, viewport, cn);
      // ภาพพิกเซลต้องมีรายละเอียด (corrections-log "ต้นแบบหน้าจอที่เลียนของจริง…" ครบ 4 ครั้ง · B1 B2 2026-12-18): ผืนผ้าใบใหม่ของต้นแบบที่เห็นบนจอ ≥ 2,000 จุด ต้องมีอย่างน้อย 24 สี
      // ผืนรอบฉากของน้อง (จอแนวตั้ง canvas.scext · แนวนอน .scwide > canvas) นับเสมอ เฉพาะจุดที่อยู่นอกฉากหลัก (#petcv) เพราะตัวน้องอยู่ในผืนเดียวกัน สีของน้องทำให้ฉากเรียบดูเหมือนผ่าน
      // ผืนใหม่ = class ของผืน (หรือของกล่องแม่ ถ้าผืนไม่มี class) ไม่มีใน css/style.css ของแอป · ผืนเดิมของแอป (ฉากแมว ทางเดิน แผนที่) ไม่นับ
      const flat = await p.evaluate(() => { const sh = [...document.styleSheets].find(x => /css\/style\.css/.test(x.href || '')), known = new Set();
        for (const r of (sh ? sh.cssRules : [])) (r.selectorText || '').replace(/\.([\w-]+)/g, (_, k) => known.add(k));
        const around = c => c.matches('.scext, .scwide > canvas'), mine = c => { if (around(c)) return true; const own = [...c.classList]; return !(own.length ? own : [...(c.parentElement ? c.parentElement.classList : [])]).some(k => known.has(k)) };
        return [...document.querySelectorAll('canvas')].filter(c => c.width * c.height >= 2000 && c.getClientRects().length && getComputedStyle(c).visibility !== 'hidden' && mine(c)).map(c => { let D; try { D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data } catch { return null }
          const m = around(c) && document.querySelector('#petcv'), R = c.getBoundingClientRect(), q = m && m.getBoundingClientRect(), z = R.width / c.width, inMain = i => { if (!q) return false; const x = R.left + (i / 4 % c.width + .5) * z, y = R.top + (Math.floor(i / 4 / c.width) + .5) * R.height / c.height; return x > q.left && x < q.right && y > q.top && y < q.bottom };
          const k = new Set(); for (let i = 0; i < D.length; i += 4) if (D[i + 3] && !inMain(i)) k.add(D[i] << 16 | D[i + 1] << 8 | D[i + 2]); return k.size < 24 ? (c.className ? '.' + String(c.className).split(' ')[0] : c.parentElement && c.parentElement.className ? '.' + String(c.parentElement.className).split(' ')[0] + '>canvas' : 'canvas') + ` ${c.width}×${c.height} มี ${k.size} สี` : null }).filter(Boolean) });
      if (flat.length) errs.push(`ภาพเรียบเกินไป ${v}-${s.name}${tag}: ${flat.join(' · ')} (ผืนใหม่ของต้นแบบและผืนรอบฉากต้อง ≥ 24 สี เพิ่มรายละเอียดแบบของจริง เงา ลายไม้ ป้าย)`);
    }
    const msg = `${v}${tag}: ${n}/${shots.length} ภาพ · error ${errs.length ? errs.join(' | ') : 'ไม่มี'}`;
    if (errs.length) console.error('ไม่ผ่าน: ' + msg); else console.log(msg);
    bad += errs.length; await ctx.close();
  }
  await b.close(); server.close(); process.exit(bad ? 1 : 0);
})();
