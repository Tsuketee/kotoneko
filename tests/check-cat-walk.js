// เทียบการเดินของแมวกับรุ่นบน main ทีละก้าว: จำลองแบบเดียวกันเป๊ะ (เวลา ตัวสุ่ม ที่ยืน) บนแอปสองรุ่น แล้วเทียบ [ท่า, เฟรม, ตำแหน่ง, ความสูง] ทุก 1/60 วินาที
// จำลอง: ใช้ชีวิตเอง เดินตามคำสั่งทุกทิศ สั่งหรือลูบระหว่างเดิน ครบทุกที่บนจอแนวตั้ง · ไม่รวม: เดินมาทักตอนเปิดแอป แตะและยกด้วยนิ้ว จอแนวนอน และตัวภาพเอง (ภาพตรวจด้วยลายนิ้วมือใน tests/e2e/cat-soft.js)
// รัน: node tests/check-cat-walk.js <ref ฐาน>   เช่น  node tests/check-cat-walk.js origin/main   (ขั้น cat-walk ของ npm run check)
// ต่างกันแม้ภาพเดียว = ไม่ผ่าน · ตั้งใจเปลี่ยน: เพิ่ม MEANT ของ VERSION ในงานนี้ บอกชื่อสถานการณ์และเหตุผล (ต้องเป็นสิ่งที่เจ้าของสั่งหรืออนุมัติ) · ประกาศไว้แต่ไม่ต่าง = ไม่ผ่าน
// เจ้าของอนุมัติ 2027-01-01 (B3): รอบ v311 แมวเคยออกเดินช้าไป 65 มิลลิวินาทีโดยข้อทดสอบเดิมจับไม่ได้
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const AWAY = 'ลูบ ให้อาหาร หรือสั่งวิ่งตอนเดินหันหลัง';
const MEANT = { v313: { [AWAY]: 'ค่อยๆ หมุนกลับทีละทิศ เดิมพลิกหน้าในภาพเดียว (เจ้าของอนุมัติ E2 2027-01-01)' } };
const PLACES = ['room', 'garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine', 'onsen', 'market', 'tokyo'], FPS = 60, LIFE = 10, PAGES = 3;

// จุดแรกที่สองรุ่นต่างกันในแต่ละช่วง · trace = ['ลำดับเฟรม|สถานะ', ...] เก็บเฉพาะตอนสถานะเปลี่ยน · late = ภาพเดียวกันแต่มาช้าหรือเร็วไปกี่ ms
function firstDiff(was, now) {
  let i = 0; while (i < was.length && i < now.length && was[i] === now[i]) i++; if (i === was.length && i === now.length) return null;
  const cut = s => s == null ? [null, 'จบแล้ว'] : [+s.slice(0, s.indexOf('|')), s.slice(s.indexOf('|') + 1)], [a, p] = cut(was[i]), [b, q] = cut(now[i]), ms = n => Math.round(n * 1000 / FPS);
  return { at: ms(a == null ? b : b == null ? a : Math.min(a, b)), was: p, now: q, late: p === q ? ms(b - a) : null };
}
// { สถานการณ์: [[ชื่อช่วง, trace], ...] } สองรุ่น → { สถานการณ์: [ข้อความของช่วงที่ต่าง] } เฉพาะสถานการณ์ที่ต่าง
function compare(was, now) {
  const out = {}; for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) { const A = was[k] || [], B = now[k] || [];
    for (let i = 0; i < Math.max(A.length, B.length); i++) { const d = firstDiff((A[i] || [0, []])[1], (B[i] || [0, []])[1]); if (d) (out[k] ||= []).push(`${(B[i] || A[i])[0]} ที่ ${d.at} ms: ` + (d.late == null ? `main ${d.was} · งานนี้ ${d.now}` : `${d.was} ${d.late > 0 ? 'ช้าไป' : 'เร็วไป'} ${Math.abs(d.late)} ms`)) } }
  return out;
}
// ผลตัดสิน: bad = ต่างโดยไม่ได้ประกาศ หรือประกาศไว้แต่ไม่ต่าง
function judge(diff, meant) {
  return { bad: [...Object.keys(diff).filter(k => !meant[k]).map(k => `${k}: ต่าง ${diff[k].length} ช่วง เช่น\n    ${diff[k].slice(0, 4).join('\n    ')}`), ...Object.keys(meant).filter(k => !diff[k]).map(k => `${k}: ประกาศใน MEANT ว่าเปลี่ยน แต่เหมือน main ทุกภาพ ลบออกจาก MEANT`)], ok: Object.keys(diff).filter(k => meant[k]).map(k => `${k}: ${meant[k]} (ต่าง ${diff[k].length} ช่วง)`) };
}

// ในหน้าเว็บ: เดินเครื่องจำลองของแมว คืน { สถานการณ์: [[ชื่อช่วง, trace]] }
const SIM = ([id, FPS, LIFE, AWAY]) => {
  const T = PixelCat._t, c = T.cat, W = T.walk, dt = 1000 / FPS, out = {}, DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], NAME = ['ขวา', 'ลงขวา', 'ลง', 'ลงซ้าย', 'ซ้าย', 'ขึ้นซ้าย', 'ขึ้น', 'ขึ้นขวา'];
  // กล่องคำพูดเปิดปิดด้วย setTimeout และแมวสุ่มต่างกันตอนพูดอยู่: ให้ setTimeout เดินตามเวลาจำลอง ผลจึงไม่ขึ้นกับความเร็วเครื่อง
  let clock = 0, last = 0; const due = new Map(); window.setTimeout = (f, ms = 0) => { due.set(++last, [clock + ms, f]); return last }; window.clearTimeout = n => due.delete(n);
  const tick = () => { clock += dt; for (const [n, [t, f]] of [...due].sort((a, b) => a[1][0] - b[1][0])) if (t <= clock && due.delete(n)) f() };
  window.requestAnimationFrame = () => 0; T.setJit(false); PixelCat.toys(['ball', 'wand', 'tower']); PixelCat.decor(['daruma']); T.setStage(2);
  const z = W.zone(), near = (x, y) => { let b = null, d = 1e9; for (let j = z.y0; j <= z.y1; j++) for (let i = z.xl; i <= z.xr; i++) if (W.free(i, j)) { const e = (i - x) ** 2 + 3 * (j - y) ** 2; if (e < d) { d = e; b = { x: i, y: j } } } return b };
  const reset = (q, seed, ms) => { due.clear(); document.querySelectorAll('.scb.on').forEach(e => e.classList.remove('on')); T.setNow(ms); T.setRand(seed); PixelCat.show(); Object.assign(c, { x: q.x, fy: q.y, mode: 'sit', t: 0, dur: 300, then: null, pend: null, pose: null, tk: null, tr: null, tv: null, legs: [], leg: null, dir: 1, target: q.x, on: null, ey: 0, dy: 0, str: 0, cool: 0, tol: 0, stay: 0, sniff: 0, hunt: 0, bs: 0, beg: 0, sq: null, q8: null, pv: null, nx: null, nd: 0, run: false, wk: 0, after: null, hideA: 0, gA: 0, sbx: 0, bz: 0, lv: 0, dist: 0, ws: 0, u: 0, hop: null, rv: 0 }); T.setRand(seed); Object.assign(T.BALL, { x: 80, v: 0, roll: 0 }); Object.assign(T.DARU, { a: 0, v: 0 }); Object.assign(T.WAND, { amp: 0, ph: 0, pull: 0 }) };
  const film = (n, ms, on = () => {}) => { const E = []; let was = ''; for (let i = 0; i < n; i++) { ms += dt; if (i % 6 === 0) T.setNow(ms); tick(); T.step(dt); const [k, f] = T.catPose(), v = `${k} ${f} ที่ ${Math.round(c.x)},${Math.round(c.fy)}${c.ey ? ' สูง ' + Math.round(c.ey) : ''}`; if (v !== was) E.push(i + '|' + (was = v)); on(i) } return E }, put = (k, nm, E) => (out[k] ||= []).push([nm, E]);
  const T0 = +new Date('2026-12-23T10:00:00');
  for (let e = 0; e < LIFE; e++) { const ms = T0 + e * 7e5; T.setPart(['day', 'tw', 'noon', 'night'][e % 4]); T.setTrait(e % 10); reset(near(z.xl + e * 37 % (z.xr - z.xl), z.y0 + e * 11 % (z.y1 - z.y0 + 1)), 100 + e, ms); put('ใช้ชีวิตเอง', `${id} ชุด ${e + 1}`, film(45 * FPS, ms)) }
  T.setPart('day'); T.setTrait(0); const open = (() => { for (let n = 12; n > 4; n--) for (let y = z.y0 + n; y <= z.y1 - n; y++) for (let x = z.xl + n; x <= z.xr - n; x++) if (DIR.every(([u, v]) => W.free(x + u * n, y + v * n) && W.path8(x, y, x + u * n, y + v * n)?.length === 1)) return { x, y, n } })();
  if (open) { const { x, y, n } = open, DO = { ลูบ: () => T.setMode('pet', 900), กินข้าว: () => { c.pose = 'eat'; T.setMode('pose', 900) }, วิ่งขวา: () => T.goTo(Math.round(c.x) + 30, 'sit', true, Math.round(c.fy)), วิ่งซ้าย: () => T.goTo(Math.round(c.x) - 30, 'sit', true, Math.round(c.fy)), เดินกลับ: () => T.goTo(x, 'sit', false, y) };
    DIR.forEach(([u, v], d) => { for (const then of ['sit', 'come', 'sniff']) for (const str of [0, 1]) { reset({ x, y }, 7, T0); c.str = str; c.sd = 1; T.goTo(x + u * n, then, false, y + v * n); put('เดินตามคำสั่ง', `${id} ไปทาง${NAME[d]} แล้ว ${then}${str ? ' ยืดตัวก่อน' : ''}`, film(5 * FPS, T0)) }
      for (const [nm, go] of Object.entries(DO)) for (const at of [70, 95]) { reset({ x, y }, 7, T0); T.goTo(x + u * n, 'sit', false, y + v * n); put(d > 4 && nm !== 'เดินกลับ' ? AWAY : 'สั่งหรือลูบระหว่างเดิน', `${id} เดินไปทาง${NAME[d]} ${nm}`, film(4 * FPS, T0, i => { if (i === at) go() })) } }) }
  T.setRand(null); return out };

// เปิดแอปที่ url แล้วจำลองครบทุกที่: PAGES หน้าพร้อมกัน แต่ละหน้าไล่ที่ของตัวเองตามลำดับเดิมเสมอ
async function trace(browser, url) {
  const all = {}, { SEED } = require('./e2e/harness');
  await Promise.all([...Array(PAGES)].map(async (_, w) => { const ctx = await browser.newContext({ viewport: { width: 834, height: 1194 }, serviceWorkers: 'block' }), p = await ctx.newPage(), err = []; p.setDefaultTimeout(90000); p.on('pageerror', e => err.push(e.message)); await p.clock.setFixedTime(new Date('2026-12-23T10:00:00'));
    await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, { ...SEED, tips: Object.fromEntries(PLACES.map(k => [k, 1])), place: { at: 'room', got: PLACES.slice(1, 9) }, pet: { ...SEED.pet, energy: 60, bond: 64, tip: { carry: 1 } } });
    await p.goto(url); await p.getByTestId('pet-canvas').waitFor();
    for (const id of PLACES.filter((_, i) => i % PAGES === w)) { await p.evaluate(id => { M.trip = id === 'tokyo' ? { to: 'tokyo', d: dstr(new Date()), got: [], n: 1 } : null; if (id !== 'tokyo') M.place.at = id; render() }, id); all[id] = await p.evaluate(SIM, [id, FPS, LIFE, AWAY]) }
    if (err.length) throw new Error('หน้ามี JavaScript error: ' + err.join(' · ')); await ctx.close() }));
  const out = {}; for (const id of PLACES) for (const [k, L] of Object.entries(all[id])) (out[k] ||= []).push(...L); return out;
}

async function main(base) {
  const ROOT = path.join(__dirname, '..'), git = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
  let changed; try { changed = [...git('diff', '--name-only', base, '--', 'js', 'css', 'index.html').toString().split('\n'), ...git('ls-files', '--others', '--exclude-standard', '--', 'js', 'css').toString().split('\n')].filter(Boolean) } catch (e) { console.error(`✗ อ่านโค้ดของ ${base} ไม่ได้ (ลอง git fetch ก่อน): ${String(e.stderr || e.message).trim()}`); return 1 }
  if (!changed.length) { console.log(`✓ โค้ดแอปเหมือน ${base} ทุกไฟล์ ไม่ต้องจำลอง`); return 0 }
  const { MIME } = require('./e2e/harness'), serve = read => new Promise(r => { const s = http.createServer((q, a) => { let f = decodeURIComponent(q.url.split('?')[0]).slice(1); if (!f || f.endsWith('/')) f += 'index.html'; let d; try { d = read(f) } catch { a.writeHead(404); return a.end() } a.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); a.end(d) }); s.listen(0, () => r({ s, url: `http://localhost:${s.address().port}/` })) });
  const mem = {}, was = await serve(f => mem[f] ||= git('show', `${base}:${f}`)), now = await serve(f => fs.readFileSync(path.join(ROOT, f))), browser = await require('playwright').chromium.launch();
  try { const [A, B] = await Promise.all([trace(browser, was.url), trace(browser, now.url)]), n = Object.values(B).reduce((s, L) => s + L.length, 0), ver = /VERSION = '(v\d+)'/.exec(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'))[1], r = judge(compare(A, B), MEANT[ver] || {});
    for (const l of r.ok) console.log('  ตั้งใจเปลี่ยน · ' + l);
    if (r.bad.length) { console.error(`✗ แมวไม่เหมือนรุ่นบน ${base}:\n  ${r.bad.join('\n  ')}\n  ถ้าไม่ได้ตั้งใจ ให้แก้โค้ดจนเหมือนเดิม · ถ้าเจ้าของสั่งหรืออนุมัติแล้ว ให้ประกาศใน MEANT[${ver}] ของ tests/check-cat-walk.js พร้อมเหตุผล`); return 1 }
    console.log(`✓ แมวเดินและใช้ชีวิตเหมือนรุ่นบน ${base} ทุกภาพที่จำลอง ${n} ช่วง (${Object.entries(B).map(([k, L]) => `${k} ${L.length}`).join(' · ')})`); return 0 } finally { await browser.close(); was.s.close(); now.s.close() }
}
module.exports = { firstDiff, compare, judge };
if (require.main === module) { const base = process.argv[2]; if (!base) { console.error('ต้องบอก ref ฐาน เช่น node tests/check-cat-walk.js origin/main'); process.exit(2) } main(base).then(code => process.exit(code), e => { console.error('✗ ' + (e.stack || e)); process.exit(1) }) }
