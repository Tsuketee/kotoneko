// พิสูจน์ว่างาน refactor ไม่เปลี่ยนสิ่งที่ผู้ใช้เห็น (ใช้กับงานย้าย/รวม/แยกโค้ดที่ภาพและพฤติกรรมต้องเหมือนเดิม · skill verify-app)
// โค้ดก่อนแก้: git worktree add -q <scratchpad>/base HEAD && ln -s $PWD/node_modules <scratchpad>/base/node_modules
//   node tools/same-output.js styles <รากแอป> <ผล.json>   computed style ทุก element ใน 16 หน้า/หน้าต่าง × โหมดสว่าง/มืด (นาฬิกาตรึง · จบแอนิเมชันก่อนเก็บ)
//   node tools/same-output.js app <รากแอป> <ผล.json> [ส่วน,…] ลายนิ้วมือผลลัพธ์: scenes frames food town market konbini pet sim sound
//   node tools/same-output.js cmp <ก.json> <ข.json>         เทียบผลสองชุด (styles หรือ app) · ต่าง = exit 1
//   node tools/same-output.js moved <ref> <ไฟล์เดิม> <ไฟล์ใหม่…> [--allow-new <regex>]   บรรทัดของไฟล์เดิมที่ ref อยู่ครบในไฟล์ใหม่ ไม่หาย ไม่เกิน
//   node tools/same-output.js code [ref]                    ไฟล์ .js/.css ที่เปลี่ยนจาก ref (ค่าเริ่มต้น HEAD) ต่างกันแค่ comment
// ก่อนเชื่อผล: รันโค้ดเดิมสองรอบแล้ว cmp ต้องตรงกัน (ยืนยันว่าเครื่องมือให้ผลคงที่)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const serve = root => http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); } });
});
const SEED = { goal: 20, days: {}, pet: { name: 'ทดสอบ', sp: 0, energy: 300, bond: 40, d: null, trait: 0, min: 10, lv: 'N5', goal: 'x', rv: '2026-03-04' }, kb: 900 };
const AT = '2026-12-01T10:00:00';
const PAGES = [['onboard', null, ''], ['home', 1, "goTab('home')"], ['learn', 1, "goTab('learn')"], ['learn-k', 1, "openDs('k')"], ['stats', 1, "goTab('stats')"],
  ['shop', 1, "goTab('shop')"], ['me', 1, "goTab('me')"], ['me-menu', 1, "goTab('me');goMe('menu')"], ['me-backup', 1, "goTab('me');goMe('backup')"],
  ['me-credits', 1, "goTab('me');goMe('credits')"], ['me-sound', 1, "goTab('me');goMe('sound')"], ['goal-dlg', 1, "goTab('home');setGoal()"],
  ['name-dlg', 1, "goTab('me');pfEdit()"], ['feed-dlg', 1, "goTab('home');feedOpen()"], ['bag-dlg', 1, "goTab('shop');shBagAsk()"], ['place-dlg', 1, "goTab('home');placeAsk()"]];

async function open(browser, base, { seed = SEED, scheme = 'light' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1100 }, serviceWorkers: 'block', colorScheme: scheme });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.clock.install({ time: new Date(AT) }); await p.clock.pauseAt(new Date(AT));
  await p.addInitScript(s => { Math.random = (() => { let x = 7; return () => (x = x * 16807 % 2147483647) / 2147483647; })(); if (s) localStorage.setItem('kn_meta', JSON.stringify(s)); }, seed);
  await p.goto(base); await p.waitForTimeout(300);
  return p;
}
async function withApp(root, fn) {
  const { chromium } = require('playwright'), server = serve(path.resolve(root));
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch();
  try { return await fn(b, `http://127.0.0.1:${server.address().port}/`); } finally { await b.close(); server.close(); }
}

async function styles(root) {
  return withApp(root, async (b, base) => {
    const res = {};
    for (const scheme of ['light', 'dark']) for (const [name, seed, code] of PAGES) {
      const p = await open(b, base, { seed: seed ? SEED : null, scheme });
      if (code) { try { await p.evaluate(code); } catch (e) { p.errs.push('ตั้งหน้า: ' + e.message); } }
      await p.waitForTimeout(200);
      await p.evaluate(() => document.getAnimations().forEach(a => { try { if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) a.finish(); else { a.pause(); a.currentTime = 0; } } catch { a.cancel(); } }));
      await p.waitForTimeout(50);
      const els = await p.evaluate(() => [...document.querySelectorAll('*')].map(e => {
        const at = []; for (let n = e; n && n.nodeType === 1; n = n.parentElement) at.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + ':' + [...(n.parentElement ? n.parentElement.children : [n])].indexOf(n));
        const s = getComputedStyle(e), ks = []; for (let i = 0; i < s.length; i++) ks.push(s[i]); ks.sort();
        let t = ks.map(k => k + ':' + s.getPropertyValue(k)).join(';');
        for (const ps of ['::before', '::after']) { const q = getComputedStyle(e, ps); t += ps + q.content + q.display + q.width + q.backgroundColor + q.color; }
        return [at.join('>') + ' .' + [...e.classList].join('.'), t];
      }));
      res[scheme + '/' + name] = { errs: p.errs, els: els.map(([k, t]) => [k, crypto.createHash('sha1').update(t).digest('hex').slice(0, 12)]) };
      await p.context().close();
    }
    return res;
  });
}

async function app(root, only) {
  return withApp(root, async (b, base) => {
    const p = await open(b, base);
    const R = await p.evaluate(({ only, AT }) => {
      const H = a => { let h = 2166136261; for (let i = 0; i < a.length; i++) { h ^= a[i] & 255; h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
      const hs = s => H(new TextEncoder().encode(typeof s === 'string' ? s : JSON.stringify(s)));
      const hc = c => H(c.getContext('2d').getImageData(0, 0, c.width, c.height).data);
      const R = {}, want = k => !only.length || only.includes(k), T = PixelCat._t, t0 = new Date(AT).getTime();
      const SEAS = ['spring', 'summer', 'autumn', 'winter'], TODS = ['dawn', 'day', 'dusk', 'night'];
      const mountAt = (id, o) => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 90; document.body.appendChild(cv); PixelCat.mount(cv, { coat: 'cream', acc: 'none', place: id, ...o }); return cv; };
      if (want('scenes')) {
        for (const id of Object.keys(T.scenes)) {
          const cv = mountAt(id, { fam: 9, stage: 1, trait: 0 });
          for (const se of SEAS) for (const tod of TODS) for (const tm of ['light', 'dark']) {
            T.setNow(t0); T.setSeason(se); T.setTod(tod); T.setBox(false); T.setSnow(false);
            R[`scene|${id}|${se}|${tod}|${tm}`] = hc(T.sceneBg(tm)) + '/' + hc(T.sceneFg(tm));
          }
          T.setBox(true); T.setSnow(true); R[`scene|${id}|winter-snow-box`] = hc(T.sceneBg('light')) + '/' + hc(T.sceneFg('light'));
          PixelCat.unmount(); cv.remove();
        }
        T.setSeason(null); T.setBox(null); T.setSnow(null);
      }
      if (want('frames')) for (const k of Object.keys(T.DUR).concat(['hang', 'land'].filter(k => !(k in T.DUR)))) {
        const d = T.DUR[k], n = Math.min(Array.isArray(d) ? d.length : typeof d === 'number' ? d : 1, 12);
        for (let f = 0; f < n; f++) { let s = ''; for (const tm of ['light', 'dark']) for (const coat of Object.keys(T.COATS)) { try { s += hs(T.frame(k, f, tm, coat, 'none')); } catch { s += 'E'; } } R[`frame|${k}|${f}`] = hs(s); }
      }
      if (want('food')) { for (const f of FOOD) { const c = document.createElement('canvas'); c.width = c.height = 32; c.dataset.food = f.k; foodDraw(c); R['food|' + f.k] = hc(c); } }
      if (want('town')) for (const se of SEAS) for (const lk of [[], ['shrine', 'station', 'onsen', 'market', 'konbini', 'school', 'cafe', 'garden']]) {
        const o = TownMap.base(se, lk, ''); R[`town|${se}|${lk.length}`] = Object.keys(o).sort().map(k => o[k] && o[k].getContext ? k + hc(o[k]) : k + hs(o[k])).join('/');
      }
      if (want('market')) { const a = []; for (let d = 0; d < 400; d++) a.push(mktToday(new Date(2026, 0, 1 + d, 9).getTime())); R.market = hs(a); }
      if (want('konbini')) { const a = []; for (const f of FOOD) for (let d = 0; d < 60; d++) for (const h of [23, 2]) a.push(kbnDisc(f, new Date(2026, 0, 1 + d, h))); R.konbini = hs(a); }
      if (want('pet')) {
        const a = []; for (const rv of ['2026-01-01', '2026-02-14', '2026-07-07', '2025-11-30', '']) for (let t = 0; t < 10; t++) a.push(pchrono({ rv, trait: t })); R.chrono = hs(a);
        const L = []; for (let t = 0; t < 10; t++) for (const key of ['morning', 'noon', 'evening', 'night', 'pat', 'feed']) L.push(pline({ ...M.pet, trait: t, d: { rev: 3, lk: '山' } }, key, true)); R.plines = hs(L);
      }
      if (want('sim')) for (const id of Object.keys(T.scenes)) {
        const cv = mountAt(id, { fam: 1, stage: 1, trait: 3 }); T.setPlaying(true);
        for (const jit of [true, false]) {
          T.setJit(jit); T.setNow(t0); T.setRand(42); Object.assign(T.cat, { mode: 'sit', x: 60, t: 0, dur: 500, then: null, pend: null });
          const seq = []; for (let i = 0; i < 1200; i++) { T.step(50); if (i % 10 === 0) seq.push(T.cat.mode + ':' + Math.round(T.cat.x)); } R[`sim|${id}|${jit}`] = hs(seq);
        }
        T.setRand(null); PixelCat.unmount(); cv.remove();
      }
      if (want('sound')) {
        const c = new OfflineAudioContext(2, 44100, 44100), G = sndGraph(c);
        R.sndNoise = H(new Uint8Array(G.noise.getChannelData(0).buffer));
        for (let m = 50; m < 80; m++) sndPluck(c, G, c.destination, 0, m, .3);
        R.sndPluck = hs(Object.keys(G.ks).sort().map(k => H(new Uint8Array(G.ks[k].getChannelData(0).buffer))));
      }
      return R;
    }, { only, AT });
    R.__errs = p.errs;
    return R;
  });
}

// เทียบผลสองชุด: คืนรายการที่ต่าง (ว่าง = ตรงกันทุกค่า)
function cmpOut(a, b) {
  const diff = [], keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => k !== '__errs');
  for (const k of keys) {
    const x = a[k], y = b[k];
    if (x && typeof x === 'object' && Array.isArray(x.els)) {
      const ye = (y && y.els) || [];
      if (x.els.length !== ye.length) { diff.push(`${k}: จำนวน element ${x.els.length} → ${ye.length}`); continue; }
      const d = x.els.filter((e, i) => e[0] !== ye[i][0] || e[1] !== ye[i][1]);
      if (d.length) diff.push(`${k}: ต่าง ${d.length} element เช่น ${d[0][0]}`);
    } else if (x !== y) diff.push(k);
  }
  return diff;
}
// บรรทัดของไฟล์เดิมที่หายและบรรทัดที่เกินมา (นับซ้ำได้) · allow = regex ของบรรทัดใหม่ที่ตั้งใจเพิ่ม
function movedLines(before, after, allow) {
  const cnt = arr => arr.reduce((m, l) => m.set(l, (m.get(l) || 0) + 1), new Map()), B = cnt(before), A = cnt(after), lost = [], extra = [];
  for (const [l, n] of B) if ((A.get(l) || 0) < n) lost.push(l);
  for (const [l, n] of A) if ((B.get(l) || 0) < n && !(allow && allow.test(l))) extra.push(l);
  return { lost, extra };
}
// โค้ดที่ไม่รวม comment (JS: พิมพ์ AST ใหม่ · CSS: ตัด /* */ และช่องว่าง)
function codeOnly(src, file = 'x.js') {
  if (file.endsWith('.css')) return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '');
  const ts = require('typescript');
  return ts.createPrinter({ removeComments: true }).printFile(ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS));
}
module.exports = { cmpOut, movedLines, codeOnly };

if (require.main === module) (async () => {
  const [cmd, ...a] = process.argv.slice(2), git = args => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 << 20 });
  const bad = msg => { console.error('✗ ' + msg); process.exit(1); };
  if (cmd === 'styles' || cmd === 'app') {
    if (a.length < 2) bad(`ใช้: node tools/same-output.js ${cmd} <รากแอป> <ผล.json>`);
    const res = cmd === 'styles' ? await styles(a[0]) : await app(a[0], (a[2] || '').split(',').filter(Boolean));
    fs.writeFileSync(a[1], JSON.stringify(res));
    const errs = cmd === 'styles' ? Object.values(res).flatMap(v => v.errs) : res.__errs;
    console.log(`เก็บ ${Object.keys(res).filter(k => k !== '__errs').length} ค่า → ${a[1]}` + (errs.length ? ' · error ในหน้า: ' + errs.join(' | ') : ''));
    if (errs.length) process.exit(1);
  } else if (cmd === 'cmp') {
    const [x, y] = a.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), d = cmpOut(x, y);
    d.slice(0, 20).forEach(l => console.log('  ต่าง: ' + l));
    if (d.length) bad(`ต่าง ${d.length} ค่า`);
    console.log(`✓ ตรงกันทุกค่า (${Object.keys(x).filter(k => k !== '__errs').length} ค่า)`);
  } else if (cmd === 'moved') {
    const i = a.indexOf('--allow-new'), allow = i >= 0 ? new RegExp(a[i + 1]) : null, [ref, orig, ...news] = i >= 0 ? a.slice(0, i) : a;
    if (!ref || !orig || !news.length) bad('ใช้: node tools/same-output.js moved <ref> <ไฟล์เดิม> <ไฟล์ใหม่…> [--allow-new <regex>]');
    const { lost, extra } = movedLines(git(['show', ref + ':' + orig]).split('\n'), news.flatMap(f => fs.readFileSync(f, 'utf8').split('\n')), allow);
    [...lost.slice(0, 5).map(l => '  หาย: ' + l.slice(0, 120)), ...extra.slice(0, 5).map(l => '  เกิน: ' + l.slice(0, 120))].forEach(l => console.log(l));
    if (lost.length || extra.length) bad(`หาย ${lost.length} บรรทัด · เกิน ${extra.length} บรรทัด`);
    console.log('✓ บรรทัดย้ายครบ ไม่หาย ไม่เกิน');
  } else if (cmd === 'code') {
    const ref = a[0] || 'HEAD', files = git(['diff', '--name-only', ref]).split('\n').filter(f => /\.(js|css)$/.test(f) && fs.existsSync(f));
    const changed = files.filter(f => codeOnly(git(['show', ref + ':' + f]), f) !== codeOnly(fs.readFileSync(f, 'utf8'), f));
    changed.forEach(f => console.log('  โค้ดเปลี่ยน: ' + f));
    if (changed.length) bad(`${changed.length}/${files.length} ไฟล์โค้ดเปลี่ยน (ไม่ใช่แค่ comment)`);
    console.log(`✓ ${files.length} ไฟล์ต่างกันแค่ comment`);
  } else bad('คำสั่ง: styles app cmp moved code (ดูวิธีใช้ที่หัวไฟล์)');
})().catch(e => { console.error(e); process.exit(1); });
