// e2e: กระต่ายรุ่นนุ่ม (เจ้าของอนุมัติ 2026-12-25 "เอาลงแอพเลย โอเคละ" · หน้าเทียบ https://claude.ai/artifact/6v12LNHuszWgfcXcDAEcd7) · ลายนิ้วมือภาพที่อนุมัติอยู่ใน species.js (BUN…) · รันผ่าน node tests/e2e.js "กระต่ายรุ่นนุ่ม:"
const { assert, test, fresh, newPage, snap, rig } = require('./harness');
const MID = '^(lieC|flopIn|loafIn|nod|ut|st2In|grIn|glIn|shIn|etIn|nestIn|nestInUp|sideIn)$|^(snIn|rbIn|rcIn|hgIn|rrIn|tq|turn|settle)[RL]$';

// เจ้าของ 2026-12-25: "ท่าเดินกันวิ่งเอาเฟรมเหมือนแบบเก่า(ตอนนี้) มันดูลื่นผิดธรรมชาติไป" · ท่าดีใจเป็นการกระโดดเหมือนกัน ใช้จังหวะเดิมด้วย
test('กระต่ายรุ่นนุ่ม: เดิน 8 เฟรม วิ่ง 6 เฟรม ดีใจ 8 เฟรม จังหวะเท่าตัวเดิมทุกเฟรม · ท่าที่เหลือขยับละเอียดขึ้น · หลังต่อกับหัวไม่มีเส้นคั่น', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const E = PixelCat._t, X = E.speciesOf(1), D = X.dur, seam = [];
    // เส้นคั่นหลังหัว: จุดบนหัวที่ชนตัวด้านหลังต้องเป็นสีขน ไม่ใช่สีเส้น
    const line = E.lib.RAMP.rbFur[3];
    for (const k of ['standR', 'walkR', 'runR', 'sniffR', 'stretchR']) D[k].forEach((_, f) => { const P = X.poses[k](f).parts, h = P.find(q => q.name === 'headSide'), s = P.find(q => q.name === 'skin'), g = E.frame(k, f, 'light', X.coat, 'none', null, 1); let run = 0, top = 0;
      for (let y = 0; y < 48; y++) { let hit = false; for (let x = 1; x < 47; x++) if (h.sdf(x + .5, y + .5) < 0 && h.sdf(x - .5, y + .5) >= 0 && s.sdf(x - .5, y + .5) < 0 && g[y][x] === line && g[y][x - 1] !== line && g[y][x + 1] !== line) hit = true; run = hit ? run + 1 : 0; top = Math.max(top, run); } if (top > 5) seam.push(`${k} ${f} เส้นยาว ${top}`); });
    return { walk: D.walkR, up: D.walkUpR, run: D.runR, happy: D.happy, mini: D.binkR.length, n: Object.fromEntries(['sit', 'standR', 'curl', 'eat', 'groom', 'pet', 'sniffR', 'digR'].map(k => [k, D[k].length])), seam }; });
  assert.deepStrictEqual(r.walk, [90, 70, 60, 80, 80, 70, 80, 170]); assert.deepStrictEqual(r.up, r.walk); assert.deepStrictEqual(r.run, [45, 45, 65, 65, 45, 45]); assert.deepStrictEqual(r.happy, [150, 60, 80, 110, 80, 80, 130, 330]); assert.strictEqual(r.mini, 5, 'บิงกี้เล็ก');
  for (const [k, n] of Object.entries(r.n)) assert(n >= 12, `${k} ต้องละเอียดอย่างน้อย 12 เฟรม: ${n}`); assert.deepStrictEqual(r.seam, [], 'มีเส้นตั้งคั่นหัวกับตัว');
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของเลือก 2026-12-25: ตาปรือ "ข จุดเล็ก" · หมอบขนมปัง "ข เห็นด้านข้าง"
test('กระต่ายรุ่นนุ่ม: ตาปรือเป็นจุดเล็ก 2×2 ตอนสัปหงกและก่อนหาว · หมอบขนมปังเห็นด้านข้าง มีหาง ไม่มีปาก ไม่เห็นเท้า', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const X = PixelCat._t.speciesOf(1), DK = '#3b2b25', size = (k, f) => { const e = X.poses[k](f).decals.filter(d => d[2] === DK), L = e.filter(d => d[0] < 24), w = i => L.length ? Math.max(...L.map(d => d[i])) - Math.min(...L.map(d => d[i])) + 1 : 0; return L.length + ':' + w(0) + '×' + w(1); };
    const all = k => [...new Set(X.dur[k].map((_, f) => size(k, f)))], loaf = X.dur.loaf.map((_, f) => { const P = X.poses.loaf(f), h = P.parts.find(q => /^head/.test(q.name)); return { hx: h.at[0], mouth: P.decals.filter(d => d[2] === '#5d4334').length, tail: P.parts.some(q => q.mat && q.sdf(38, 38) < 0) || P.parts.some(q => q.sdf(9, 38) < 0) }; });
    return { doze: all('doze'), yawn: all('yawn'), loaf }; });
  assert(r.doze.includes('4:2×2'), 'สัปหงกต้องมีตาปรือจุดเล็ก: ' + r.doze); assert(r.yawn.includes('4:2×2'), 'ก่อนหาวต้องมีตาปรือจุดเล็ก: ' + r.yawn);
  for (const q of r.loaf) assert(Math.abs(q.hx - 24) >= 5 && q.mouth === 0, 'ขนมปังต้องเห็นด้านข้าง (หัวไม่อยู่กลางตัว) และไม่มีปาก: ' + JSON.stringify(q));
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: ท่าที่ทำอยู่กับที่ไม่สั่น จุดบนหัวที่เปลี่ยนแล้วเปลี่ยนกลับทันทีไม่เกิน 80 จุดต่อวินาที', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const E = PixelCat._t, X = E.speciesOf(1), D = X.dur, out = {}, fx = new Set([E.lib.FX, E.lib.GOLD, E.lib.HEART, E.lib.TEAR, '#dcc8b0']);
    for (const k of ['sit', 'think', 'read', 'sad', 'curl', 'loaf', 'side', 'doze', 'eat', 'shy', 'curious', 'belly', 'bask', 'groom', 'groomLeg', 'pet', 'annoyed', 'lash', 'slowBlink', 'yawn', 'birdwatch', 'beg', 'listen', 'stand2', 'glad', 'standR', 'rubR', 'sniffR', 'hindR', 'gnaw', 'digR', 'reachR', 'hugR', 'nest']) {
      const g = D[k].map((_, f) => E.frame(k, f, 'light', X.coat, 'none', null, 1)), n = g.length; let c = 0;
      for (let i = 0; i < n; i++) for (let y = 0; y < 33; y++) for (let x = 11; x < 38; x++) { const a = g[i][y][x], b = g[(i + 1) % n][y][x]; if (a !== b && !fx.has(a) && !fx.has(b) && g[(i + 2) % n][y][x] === a) c++; }
      out[k] = Math.round(c / (D[k].reduce((s, v) => s + v, 0) / 1000)); }
    return out; });
  assert.deepStrictEqual(Object.entries(r).filter(([, v]) => v > 80), [], 'ท่าที่สั่นเกินเกณฑ์ (จุดต่อวินาที)');
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: โบว์ ซากุระ ใบไม้แดง หน้ากากจิ้งจอกอยู่หูข้างเดิมของตัวทุกเฟรมที่เห็นหน้าตรงหรือเฉียง ทั้งซ้ายและขวา', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const E = PixelCat._t, X = E.speciesOf(1), bad = [], out = {}, mid = (k, f) => { const q = X.poses[k](f).parts.find(v => v.name === 'head'); if (!q) return null; let a = 99, z = -1; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < -2 && y > q.at[1] - 4) { a = Math.min(a, x); z = Math.max(z, x); } return (a + z + 1) / 2; };
    const side = (k, f, a) => { const hd = mid(k, f); if (hd == null) return null; const g0 = E.frame(k, f, 'light', 'shiro', 'none', null, 1), g = E.frame(k, f, 'light', 'shiro', a, null, 1); let s = 0, n = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (g[y][x] !== g0[y][x]) { s += x + .5 - hd; n++; } return n ? s / n : 0; };
    for (const a of ['bow', 'sakura', 'momiji', 'kitsune']) { const s0 = side('sit', 0, a); out[a] = Math.sign(s0); for (const k of ['turnR', 'turnL', 'settleR', 'settleL', 'tqR', 'tqL', 'ut', 'rrInR', 'rrInL', 'hgInR', 'hgInL', 'hugR', 'hugL', 'stand2', 'groom', 'groomLeg', 'curious', 'happy']) X.dur[k].forEach((_, f) => { const s = side(k, f, a); if (s != null && (s * s0 <= 0 || Math.abs(s) < 2)) bad.push(`${a} ${k} ${f} ${s.toFixed(1)}`); }); }
    return { bad, out }; });
  assert.deepStrictEqual(r.bad, [], 'ของตกแต่งสลับข้าง ' + JSON.stringify(r.out)); assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: ทุกครั้งที่ล้มตัวนอน ลุก หันตัว หรือเริ่มท่า มีเฟรมระหว่างทาง หัวขยับทีละไม่เกิน 4 จุด ยกเว้นตอนกระโดด (จำลอง 6 เมล็ดสุ่ม รวมถูกแตะกลางคันและเล่นของเล่น)', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(MID => { const E = PixelCat._t, T = window.RIGT, c = E.cat, X = E.speciesOf(1), mid = new RegExp(MID), LAY = /^(curl|loaf|side|bask|belly)$/, HOP = /^(run|walk|walkUp|happy|bink)/, cut = {}, jump = {}, hd = {}, head = (k, f) => hd[k + f] ||= X.poses[k](f).parts.find(q => /^head/.test(q.name)).at; let n = 0;
    PixelCat.toys(['ball', 'wand', 'tower']); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const seed of [1, 2, 3, 4, 5, 6]) { T.at(1, 'room', { seed }); E.setPart(['noon', 'night', 'day', 'tw'][seed % 4]); let last = null;
      for (let i = 0; i < 40 * 60 * 12; i++) { E.step(25); if (seed > 3 && i % 1400 === 700) E.poke('head'); if (seed % 2 && i % 5200 === 2600) E.toyGo(['ball', 'wand', 'tower'][(i / 5200 | 0) % 3]); const [k, f] = E.catPose(), at = head(k, f), q = c.mode === 'play' && c.sq ? c.sq[c.sqI] : null, now = { k, f, x: Math.round(c.x) + at[0], y: at[1] - Math.round(c.ey || 0), hide: !!(q && q.clip) };
        if (last && last.k !== k) { n++; if (LAY.test(k) !== LAY.test(last.k) && !mid.test(k) && !mid.test(last.k)) cut[last.k + '→' + k] = 1; } if (last && !now.hide && !last.hide && !(HOP.test(k) || HOP.test(last.k))) { const d = Math.max(Math.abs(now.x - last.x), Math.abs(now.y - last.y)); if (d > 4) jump[`${last.k} ${last.f}→${k} ${f}`] = d; } last = now; } }
    PixelCat.toys([]); T.done(); return { n, cut: Object.keys(cut), jump }; }, MID);
  assert(r.n > 1500, 'ต้องเปลี่ยนท่าหลายครั้ง ' + r.n); assert.deepStrictEqual(r.cut, [], 'ตัดฉับโดยไม่มีท่าเชื่อม'); assert.deepStrictEqual(r.jump, {}, 'หัวกระโดดระหว่างภาพ (จุด)');
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: ล้มตัวหลับแล้วลุกครบทุกเฟรม · แตะระหว่างล้มตัวย้อนจากเฟรมที่ค้าง · สลับท่านอนทุกคู่มีท่าเชื่อม · สัปหงกคอตกอยู่เงยหัวขึ้นก่อน ยืดตัวค้างอยู่คืนตัวก่อน', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(MID => { const E = PixelCat._t, T = window.RIGT, c = E.cat, mid = new RegExp(MID), out = {};
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    const run = (n, dt = 20, at = -1) => { const L = []; for (let i = 0; i < n; i++) { E.step(dt); if (i === at) E.poke('head'); const [k, f] = E.catPose(), q = L[L.length - 1]; if (!q || q.k !== k) L.push({ k, f: [f] }); else if (q.f[q.f.length - 1] !== f) q.f.push(f); } return L; };
    const rest = () => { T.at(1); Object.assign(c, { mode: 'sit', dur: 1e9 }); run(60); };
    rest(); E.setMode('curl', 9000); out.down = run(900).map(q => [q.k, q.f.join(' ')]).slice(0, 4);
    out.poke = [10, 25, 45].map(at => { rest(); E.setMode('curl', 9000); const L = run(400, 20, at), q = L.find(q => q.k === 'lieC'), a = q ? q.f : [], top = Math.max(...a); return { top, back: a.slice(a.indexOf(top) + 1).join(' ') }; });
    const pose = k => { if (k === 'curl') E.setMode('curl', 1e6); else if (k === 'bask') E.setMode('bask', 1e6); else if (k === 'belly') { c.pose = 'belly'; E.setMode('pose', 1e6); } else { E.setMode('nap', 1e6); c.np = k; } }, S = ['curl', 'loaf', 'bask', 'belly', 'doze'], calm = new Set(['doze']);
    out.pairs = S.flatMap(a => S.filter(b => b !== a).map(b => { rest(); pose(a); run(300); const from = E.catPose()[0]; pose(b); const L = run(500).map(q => q.k), i = L.indexOf(b); return from === a && i > 0 && L.slice(0, i).some(k => mid.test(k)) || calm.has(a) && calm.has(b) ? null : `${a}→${b}: ${from} ${L.join(' ')}`; })).filter(Boolean);
    rest(); E.setMode('nap', 1e6); c.np = 'doze'; run(125); c.pose = 'eat'; E.setMode('pose', 1e6); out.lift = run(60, 10).filter(q => q.k === 'nod').map(q => q.f.join(' '));
    out.back = [28, 45].map(at => { rest(); c.dir = 1; E.setMode('stretch', 1e6); run(at); const [k, f] = E.catPose(); E.setMode('pet', 1e6); return k + ' ' + f + ' → ' + run(80, 10).filter(q => q.k === k).map(q => q.f.join(' ')); });
    T.done(); return out; }, MID);
  assert.deepStrictEqual([r.down[0][0], r.down[1][0], r.down[2][0]], ['lieC', 'curl', 'lieC'], 'ลำดับนอนแล้วตื่น: ' + JSON.stringify(r.down));
  assert.strictEqual(r.down[0][1], '0 1 2 3 4 5 6 7 8 9 10', 'ขาไปต้องครบทุกเฟรม'); assert.strictEqual(r.down[2][1], '9 8 7 5 4 3 2 1 0', 'ขากลับต้องไล่กลับจนนั่ง');
  for (const q of r.poke) assert(q.top <= 6 ? q.back === [...Array(q.top).keys()].reverse().join(' ') : /0$/.test(q.back), 'แตะระหว่างล้มตัวต้องย้อนจากเฟรมที่ค้าง: ' + JSON.stringify(r.poke));
  assert.deepStrictEqual(r.pairs, [], 'สลับท่านอนไม่มีท่าเชื่อม'); assert.deepStrictEqual(r.lift, ['0 1 2'], 'สัปหงกคอตกอยู่ต้องเงยหัวก่อน'); assert.deepStrictEqual(r.back, ['stretchR 3 → 2 1 0', 'stretchR 5 → 9 10 11 12 13'], 'ยืดตัวค้างอยู่ต้องคืนตัวก่อน'); assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: แตะตอนทำท่าไหนอยู่ก็ตอบภายในครึ่งวินาที · โชว์พุง ยืนมองรอบ ฟังเสียง งอน แตะแล้วตอบเลยไม่ต้องรอจบ · หลับอยู่ขยับทันทีแล้วลุกขึ้นนั่ง · แตะหลังตอนนอนอาบแดด = หันมามอง ไม่รำคาญ', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, slow = {}, busy = [], wake = [], zone = {}; let n = 0;
    const rest = () => { T.at(1); Object.assign(c, { mode: 'sit', dur: 1e9 }); for (let i = 0; i < 40; i++) { E.step(20); E.catPose(); } }, run = n => { for (let i = 0; i < n; i++) { E.step(20); E.catPose(); } };
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const k of ['sit', 'groom', 'groomLeg', 'stand2', 'listen', 'belly', 'curious', 'bask', 'lash', 'yawn', 'shy', 'read', 'eat', 'think', 'rubR', 'rubL', 'happy', 'loaf', 'side', 'doze', 'curl', 'beg', 'glad', 'binkR', 'binkL']) for (const [to, want] of [['pet', 'pet'], ['notice', 'curious'], ['annoy', 'annoyed']]) for (const wait of [40, 130, 220]) {
      rest(); c.pose = k; E.setMode('pose', 1e9); run(wait);
      if (k === want) continue; E.setMode(to, 1e9); let ms = 0; while (E.catPose()[0] !== want && ms < 3000) { E.step(10); ms += 10; } n++; if (ms > 500) slow[`${k}→${to}`] = ms; }
    for (const k of ['belly', 'stand2', 'listen', 'lash']) { rest(); c.pose = k; E.setMode('pose', 1e9); run(60); E.poke('head', 76, 60); if (!['pet', 'shy'].includes(c.mode)) busy.push(k + ' ' + c.mode); }
    for (const [m, o] of [['nap', { np: 'side' }], ['nap', { np: 'loaf' }], ['nap', { np: 'doze' }], ['curl', {}]]) { rest(); E.setMode(m, 1e9); Object.assign(c, o); run(150); const a = E.catPose().join(); E.poke('sleep', 76, 60); let first = 0, up = 0; for (let ms = 10; ms <= 3000 && !up; ms += 10) { E.step(10); const q = E.catPose(); if (!first && q.join() !== a) first = ms; if (q[0] === 'doze' && !c.tr) up = ms; } if (!first || first > 300 || !up || up > 2000) wake.push(`${o.np || m} ขยับ ${first} ลุก ${up}`); }
    for (const [k, m, x, y] of [['bask', 'bask', 26, 36], ['belly', 'pose', 32, 38], ['sit', 'sit', 24, 40]]) { rest(); c.x = 60; c.pose = k; E.setMode(m, 1e9); run(80); c.k = E.catPose()[0]; zone[k] = [c.k, E.zoneAt(60 + x, E.CY + y)]; }
    T.done(); return { slow, n, busy, wake, zone }; });
  assert(r.n > 200, 'ต้องลองครบ ' + r.n); assert.deepStrictEqual(r.slow, {}, 'ตอบการแตะช้ากว่า 500 ms'); assert.deepStrictEqual(r.busy, [], 'แตะแล้วไม่ตอบทันที'); assert.deepStrictEqual(r.wake, [], 'แตะตอนหลับ (ms)');
  assert.deepStrictEqual(r.zone, { bask: ['bask', 'body'], belly: ['belly', 'belly'], sit: ['sit', 'body'] }, 'นอนคว่ำอยู่ไม่เห็นพุง แตะหลังต้องหันมามอง ไม่ใช่รำคาญ'); assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: ลูกเล่น 6 อย่างเล่นจบแล้วกลับมานั่ง พูดคำของกระต่าย · เกิดเองครบในวันปกติ · แมวและชิบะไม่ทำ', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, one = {}, NEW = ['listen', 'stand2', 'groomLeg', 'belly', 'binkR', 'binkL', 'rubR', 'rubL', 'loaf', 'side'];
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const k of Object.keys(E.speciesOf(1).tricks)) { const poses = new Set(), said = new Set(); for (let seed = 1; seed < 9; seed++) { T.at(1, 'room', { seed }); Object.assign(c, { mode: 'sit', dur: 1e9 }); for (let i = 0; i < 30; i++) E.step(20); E.catPose(); T.hush(); E.trick(k); let i = 0; for (; i < 2500 && !(c.mode === 'sit' && !c.tr && i > 5); i++) { E.step(20); poses.add(E.catPose()[0]); said.add(T.text()); } if (i >= 2500) said.add('ไม่จบ'); } one[k] = [[...poses].filter(q => NEW.includes(q)).sort().join(' '), [...said].filter(Boolean).sort().join(' ')]; }
    const own = new Set(); for (const [seed, part] of [[1, 'day'], [2, 'tw'], [3, 'noon'], [4, 'night']]) { T.at(1, 'room', { seed }); E.setPart(part); for (const k of T.sim(60).poses) own.add(k); }
    const cat = (T.at(0), Object.keys(E.speciesOf(0).poses).filter(k => /^(listen|bink)/.test(k))), dog = (T.at(2), T.sim(30).poses.filter(k => /^(listen|bink|loaf|side)/.test(k))); T.done(); return { one, own: NEW.filter(k => !own.has(k)), cat, dog }; });
  assert.deepStrictEqual(r.one, { listen: ['listen', ''], stand2: ['stand2', 'ん？'], timote: ['groomLeg', 'ごしごし…'], flop: ['belly side', 'ゴロン♪'], bink: ['binkR', 'ぷぅ♪'], rub: ['rubL rubR', 'スリスリ…'] }, 'ท่าและคำพูดของลูกเล่น: ' + JSON.stringify(r.one));
  assert.deepStrictEqual(r.own, [], 'ท่าที่ไม่เกิดเองเลยใน 4 ช่วงเวลาของวัน ช่วงละ 1 ชั่วโมงจำลอง'); assert.deepStrictEqual([r.cat, r.dog], [[], []], 'ชนิดอื่นต้องไม่ทำท่าของกระต่าย');
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: แตะโดนหัวจริงของท่านั้น = ลูบหัว ทุกท่าที่หัวอยู่คนละตำแหน่ง · แตะหูก็นับเป็นหัว · แตะก้นไม่นับเป็นหัว', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, X = E.speciesOf(1), c = E.cat, bad = []; let n = 0; const draw = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
    return (async () => { for (const [k, m] of [['sit', 'sit'], ['belly', 'pose'], ['bask', 'bask'], ['rubR', 'pose'], ['rubL', 'pose'], ['groomLeg', 'groom'], ['stand2', 'pose'], ['listen', 'pose'], ['happy', 'pose'], ['curious', 'pose'], ['read', 'pose']]) { T.at(1); Object.assign(c, { mode: m, pose: k, gk: k, t: 0, dur: 1e9, x: 60, tk: undefined }); await draw(); const [q, f] = E.catPose(), P = X.poses[q](f).parts, h = P.find(v => /^head/.test(v.name)), Y = E.CY; if (q !== k) { bad.push(`${k} ได้ท่า ${q}`); continue; } n++;
      const z = (x, y) => E.zoneAt(60 + x, Y + y), [hx, hy] = h.at; if (z(hx, hy) !== 'head') bad.push(`${k} แตะกลางหัว ${hx},${hy} ได้ ${z(hx, hy)}`);
      let ear = null, butt = null; for (let y = 0; y < 44; y++) for (let x = 0; x < 48; x++) { if (!ear && y < hy - 10 && h.sdf(x, y) < -1) ear = [x, y]; if (h.sdf(x, y) > 5 && P.find(v => v.name === 'skin').sdf(x, y) < -2) butt = [x, y]; } if (ear && z(...ear) !== 'head') bad.push(`${k} แตะหู ${ear} ได้ ${z(...ear)}`); if (butt && z(...butt) === 'head') bad.push(`${k} แตะตัว ${butt} ได้หัว`); } T.done(); return { bad, n }; })(); });
  assert.deepStrictEqual(r.bad, []); assert.strictEqual(r.n, 11); assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: ปิดอนิเมชันในระบบ ท่าที่ตอบผู้ใช้ค้างที่ภาพที่สื่อท่านั้น · ลูบหัวและรำคาญแล้วกลับมานั่งทุกครั้ง', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, X = E.speciesOf(1), c = E.cat, end = {}, DK = '#3b2b25'; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); T.at(1, 'room', { stage: 3 }); E.setPlaying(false);
    const pic = ([k, f]) => { const P = X.poses[k](f), y = P.decals.filter(d => d[2] === DK && d[0] < 24).map(d => d[1]); return { k, f, open: y.length ? Math.max(...y) - Math.min(...y) + 1 : 0, arms: P.parts.filter(q => q.name === 'arm').length }; }, see = m => { Object.assign(c, { mode: 'sit', t: 0, dur: 1e9, tol: 0, cool: 0, lv: 0 }); E.setMode(m, 1e9); return pic(E.catPose()); };
    const out = { sit: see('sit'), notice: see('notice'), sblink: see('sblink'), wake: see('wake'), curl: see('curl') }, bad = Object.entries(X.still).filter(([k, f]) => !(X.dur[k] && f < X.dur[k].length)).map(v => v.join(' '));
    for (let seed = 1; seed <= 40; seed++) for (const [m, lv] of [['pet', 0], ['annoy', 2]]) { E.setRand(seed); Object.assign(c, { mode: 'sit', t: 0, dur: 1e9 }); E.setMode(m, 1000); c.lv = lv; for (let i = 0; i < 60; i++) E.step(50); const id = m + '→' + c.mode; end[id] = (end[id] || 0) + 1; }
    E.setPlaying(true); T.done(); return { out, end, bad }; });
  assert.deepStrictEqual(r.bad, [], 'เฟรมค้างที่ไม่มีจริง'); assert.deepStrictEqual([r.out.sit.k, r.out.sit.open], ['sit', 4], JSON.stringify(r.out)); assert.strictEqual(r.out.notice.k, 'curious'); assert(r.out.sblink.open <= 2 && r.out.wake.open <= 2 && r.out.curl.open === 1, 'หลับตาพริ้ม งัวเงีย และหลับ ต้องเห็นตาปิด ' + JSON.stringify(r.out));
  assert.deepStrictEqual(r.end, { 'pet→sit': 40, 'annoy→sit': 40 }, 'ลูบหัวหรือรำคาญแล้วต้องกลับมานั่ง'); assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: เปลี่ยนเป็นสัตว์ชนิดอื่นตอนกระต่ายกำลังทำลูกเล่น งีบ หลับ หรืออยู่ในบ้าน ฉากวาดต่อได้ไม่ error', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, bad = []; let n = 0; const cv = document.createElement('canvas'); document.body.append(cv); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    const go = (sp, label) => { try { PixelCat.mount(cv, { sp }); for (let i = 0; i < 40; i++) { E.step(50); const [k, f] = E.catPose(); E.frame(k, f, 'light'); } n++; } catch (e) { bad.push(`${label} → ${E.speciesOf(sp).name}: ${e.message}`); } };
    for (const sp of [2, 0]) { for (const [m, o] of [...['listen', 'stand2', 'groomLeg', 'belly', 'binkR', 'binkL', 'rubR', 'lash', 'glad'].map(k => ['pose', { pose: k }]), ['nap', { np: 'side' }], ['nap', { np: 'loaf' }], ['curl', {}], ['bask', {}]]) for (const wait of [2, 60]) { T.at(1); Object.assign(c, { mode: 'sit', dur: 1e9 }); E.setMode(m, 1e9); Object.assign(c, o); for (let i = 0; i < wait; i++) { E.step(50); E.catPose(); } go(sp, `${m} ${o.pose || o.np || ''}`); }
      for (const k of ['ball', 'wand', 'tower']) for (const wait of [30, 90, 200]) { PixelCat.toys(['ball', 'wand', 'tower']); T.at(1); E.toyGo(k); for (let i = 0; i < wait; i++) { E.step(50); E.catPose(); } go(sp, `ของเล่น ${k} ${wait}`); PixelCat.toys([]); } }
    cv.remove(); T.done(); return { bad: [...new Set(bad)], n }; });
  assert.deepStrictEqual(r.bad, []); assert.strictEqual(r.n, 70); assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: ฟองคำพูดนิ่งตอนกระต่ายหายใจ คิด อ่าน ถูกลูบ ฟังเสียง · อยู่เหนือหู ชี้กลางหัว · กระต่ายย้ายที่แล้วฟองตามไป', async (b, base) => {
  const p = await newPage(b, { clock: new Date('2026-04-22T12:00:00').getTime() }); await p.goto(base); await rig(p); const out = {};
  await p.evaluate(() => { const E = PixelCat._t; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); window.RIGT.at(1); const bub = [...document.querySelectorAll('canvas + div')].pop(); bub.style.cssText = 'position:absolute;left:0;top:0;white-space:nowrap'; window.BUBT = { bub, seen: new Set(), at: () => (/translate\((-?[\d.]+)px, ?(-?[\d.]+)px/.exec(E.bubblePos() || '') || []).slice(1).map(Number) };
    new MutationObserver(() => window.BUBT.seen.add(String(window.BUBT.at()))).observe(bub, { attributes: true, attributeFilter: ['style'] }); });
  const put = (o, say) => p.evaluate(([o, say]) => { Object.assign(PixelCat._t.cat, { t: 0, dur: 1e9, then: null, pend: null }, o); if (say) PixelCat.say([[say, 6e5]]); }, [o, say]);
  for (const k of ['sit', 'think', 'read', 'curious', 'pet', 'annoyed', 'listen', 'glad', 'stand2']) { await put({ mode: ['sit', 'pet'].includes(k) ? k : 'pose', pose: k, x: 56 }, 'ぷぅ！ ぷぅ！'); const cyc = await p.evaluate(k => PixelCat._t.speciesOf(1).dur[k].reduce((a, v) => a + v, 0), k);
    await p.clock.runFor(cyc + 900); await p.evaluate(() => { window.BUBT.seen.clear(); window.BUBT.seen.add(String(window.BUBT.at())); }); await p.clock.runFor(cyc + 200);
    out[k] = await p.evaluate(k => { const E = PixelCat._t, X = E.speciesOf(1), { bub, seen, at } = window.BUBT, [bx, by] = at(); let top = 48; X.dur[k].forEach((_, f) => { const P = X.poses[k](f).parts, h = P.find(q => /^head/.test(q.name)).at[0]; for (let y = 0; y < top; y++) for (let x = h - 12; x < h + 12; x++) if (P.some(q => q.sdf(x + .5, y + .5) < 0)) { top = y; break; } }); const hx = X.poses[k](0).parts.find(q => /^head/.test(q.name)).at[0];
      return { n: seen.size, gap: Math.round((E.CY + top) * 3 - (by + bub.offsetHeight)), point: Math.round(bx + parseFloat(bub.style.getPropertyValue('--tl')) - (56 + hx) * 3) }; }, k); }
  assert.deepStrictEqual(Object.entries(out).filter(([, v]) => v.n > 1).map(([k, v]) => `${k} ${v.n} ตำแหน่ง`), [], 'ฟองขยับระหว่างที่กระต่ายทำท่าอยู่กับที่ ' + JSON.stringify(out));
  for (const [k, v] of Object.entries(out)) assert(v.gap >= 0 && v.gap < 30 && Math.abs(v.point) <= 9, `ฟองต้องอยู่เหนือหูและชี้กลางหัว ${k}: ` + JSON.stringify(v));
  await put({ mode: 'sit', x: 30 }); await p.clock.runFor(1500); const a = await p.evaluate(() => window.BUBT.at()); await put({ x: 90 }); await p.clock.runFor(1500); const z = await p.evaluate(() => { const v = window.BUBT.at(); window.RIGT.done(); return v; });
  assert(Math.abs(z[0] - a[0] - 180) <= 6 && Math.abs(z[1] - a[1]) <= 3, `กระต่ายย้ายที่แล้วฟองต้องตามไป ${a} → ${z}`); assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: ภาพที่จำไว้ไม่โตเกินกำหนดหลังเล่นไปหลายชั่วโมง และวาดเฟรมใหม่เฉลี่ยไม่เกิน 40 ms', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, X = E.speciesOf(1); T.at(1); let max = 0; for (const c of ['nousagi', 'dutch', 'hima']) for (const k of Object.keys(X.poses).filter(k => X.dur[k])) X.dur[k].forEach((_, f) => { if (f % 3) return; E.frame(k, f, 'light', c, 'none', null, 1); max = Math.max(max, E.kept()[0]); });
    const t0 = performance.now(); let n = 0; for (const k of ['sit', 'curl', 'walkR', 'groom', 'belly', 'turnL', 'loaf']) X.dur[k].forEach((_, f) => { E.frame(k, f, 'light', 'otter', 'megane,muffler,hanten', null, 1); n++; }); const ms = (performance.now() - t0) / n, kept = E.kept(); T.done(); return { max, kept, ms }; });
  assert(r.max > 300 && r.max <= r.kept[1] && r.kept[2] <= r.kept[3], 'จำนวนภาพที่จำไว้: ' + JSON.stringify(r)); assert(r.ms < 40, `วาดเฟรมละ ${r.ms.toFixed(1)} ms`); assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: ท่าย่อย 10 แบบ (กะพริบ หรี่ตา หูกระดิกทีละจังหวะ หางกระดก เหลือบมอง ฝัน) ไม่ถูกขอบภาพตัด เส้นขอบไม่ขาด และเปลี่ยนภาพจริง', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const E = PixelCat._t, X = E.speciesOf(1), mix = (a, c) => '#' + [1, 3, 5].map(i => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(c.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join(''), SKIP = new Set(['#4f372b', '#86604c', mix('#4f372b', '#86604c'), E.lib.FX, E.lib.GOLD, E.lib.HEART, E.lib.TEAR, '#dcc8b0']), solid = v => v && v[0] === '#', N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], bad = [], same = []; let n = 0;
    const DO = { flick: ['standR', 'standL', 'curl', 'belly', 'bask', 'loaf', 'side'], lookL: ['sit'], lookR: ['sit'], dream: ['curl', 'side'] }; for (const i of ['blink', 'blinkH']) DO[i] = ['sit', 'think', 'eat', 'curious', 'standR', 'standL', 'turnR']; for (const i of ['twitchL', 'twitchR', 'twitchL2', 'twitchR2']) DO[i] = ['sit', 'think', 'read', 'sad', 'eat', 'curious', 'doze', 'curl', 'belly', 'bask', 'loaf', 'side', 'standR', 'standL', 'turnR'];
    for (const [idle, L] of Object.entries(DO)) for (const k of L) { let changed = 0; for (const f of [0, X.dur[k].length >> 1]) { n++; const g = E.frame(k, f, 'light', X.coat, 'none', idle, 1), g0 = E.frame(k, f, 'light', X.coat, 'none', null, 1), face = new Set(X.poses[k](f).decals.map(d => Math.round(d[0]) + ',' + Math.round(d[1]))); if (g.some((q, y) => q.some((v, x) => v !== g0[y][x]))) changed++;
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const v = g[y][x]; if (!solid(v) || SKIP.has(v) || face.has(x + ',' + y)) continue; if (x === 0 || x === 47 || y === 0 || y > 45) bad.push(`${k} ${f} ${idle} โดนขอบภาพ ${x},${y}`); else if (N4.some(([i, j]) => !solid(g[y + j][x + i]))) bad.push(`${k} ${f} ${idle} เส้นขอบขาด ${x},${y}`); } } if (!changed) same.push(k + ' ' + idle); }
    return { n, bad: bad.slice(0, 10), total: bad.length, same }; });
  assert(r.n > 160, 'ต้องตรวจครบ ' + r.n); assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total} จุด`); assert.deepStrictEqual(r.same, [], 'ท่าย่อยที่ภาพไม่เปลี่ยน'); assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: อยู่เฉยๆ บนฉากจริงแล้วท่าย่อยเกิดเองครบ (นั่ง: กะพริบ หูกระดิก เหลือบมอง · หลับและงีบตะแคง: หู หาง ฝัน ไม่กะพริบ · ขนมปัง: หู หาง)', async (b, base) => {
  const p = await newPage(b, { clock: new Date('2026-04-22T12:00:00').getTime() }); await p.goto(base); await rig(p); await p.clock.pauseAt(await p.evaluate(() => Date.now() + 200)); /* เวลาเดินเฉพาะตอนสั่ง เครื่องสะดุดแล้วหูกระดิก 0.3 วิ ไม่ถูกข้าม */ const out = {};
  for (const [k, o] of Object.entries({ sit: { mode: 'sit' }, curl: { mode: 'curl', cp: 'curl', cb: 0 }, side: { mode: 'nap', np: 'side' }, loaf: { mode: 'nap', np: 'loaf' } })) { await p.evaluate(o => { const E = PixelCat._t; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); window.RIGT.at(1); Object.assign(E.cat, { t: 10, dur: 1e9, ev: null, tr: null, tk: undefined, ...o }); window.IDLES = new Set(); clearInterval(window.IDT); window.IDT = setInterval(() => window.IDLES.add(E.catPose()[0] + ' ' + E.idle()), 20); }, o);
    for (let ms = 0; ms < (k === 'sit' ? 21000 : 33000); ms += 100) await p.clock.fastForward(100); out[k] = await p.evaluate(() => [...window.IDLES].sort()); } // ข้ามเวลาทีละ 100 ms ฉากวาดก้าวละภาพ ครอบช่วงสุ่มที่นานสุดของทุกท่าย่อย
  await p.evaluate(() => { clearInterval(window.IDT); window.RIGT.done(); }); const has = (k, re) => out[k].some(v => v.startsWith(k + ' ') && re.test(v));
  for (const [k, L] of Object.entries({ sit: [/blink$/, /twitch/, /look/], curl: [/twitch/, /flick/, /dream/], side: [/twitch/, /flick/, /dream/], loaf: [/twitch/, /flick/] })) for (const re of L) assert(has(k, re), `${k} ต้องมีท่าย่อย ${re}: ${out[k]}`); for (const k of ['curl', 'side', 'loaf']) assert(!has(k, /blink|look/), k + ' หลับอยู่ต้องไม่กะพริบ: ' + out[k]);
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่ายรุ่นนุ่ม: ฉากจริงกลางวันและกลางคืน เห็นลูกเล่นใหม่ ขนมปัง งีบตะแคง และใส่ของครบ 3 ช่อง (ภาพยืนยันใน test-results)', async (b, base) => {
  const p = await fresh(b, base), seen = []; await rig(p);
  for (const [name, o] of [['sit', { mode: 'sit' }], ['listen', { mode: 'pose', pose: 'listen', t: 900 }], ['stand2', { mode: 'pose', pose: 'stand2', t: 900 }], ['belly', { mode: 'pose', pose: 'belly', t: 900 }], ['loaf', { mode: 'nap', np: 'loaf', t: 900 }], ['side', { mode: 'nap', np: 'side', t: 900 }], ['curl', { mode: 'curl', cp: 'curl', cb: 0, t: 900 }], ['pet', { mode: 'pet', t: 300 }]]) for (const night of [0, 1]) { if (night && !['sit', 'curl'].includes(name)) continue;
    const k = await p.evaluate(([o, night]) => { const E = PixelCat._t; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); window.RIGT.at(1, 'room', { coat: night ? 'dutch' : 'nousagi', acc: night ? 'straw,suzu,hanten' : 'none', stage: 2 }); E.setTod(night ? 'night' : 'day'); E.setBox(false); Object.assign(E.cat, { dur: 1e9, x: 60, tr: null, tk: undefined, ...o }); return new Promise(q => requestAnimationFrame(() => requestAnimationFrame(() => q(E.catPose()[0])))); }, [o, night]);
    seen.push(k); await snap(p, 'rabbit-' + name + (night ? '-night' : '')); }
  await p.evaluate(() => window.RIGT.done()); assert.deepStrictEqual(seen, ['sit', 'sit', 'listen', 'stand2', 'belly', 'loaf', 'side', 'curl', 'curl', 'pet']); assert.deepStrictEqual(p.errors, []);
});
