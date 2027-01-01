// e2e: ช่องลงทะเบียนชนิดสัตว์ของเอนจินพิกเซล (js/pixelcat.js) และชิบะ (js/pixeldog.js) · รันผ่าน node tests/e2e.js "ชนิดสัตว์:" หรือ "ชิบะ:"
const { assert, test, fresh, snap, SEED, rig } = require('./harness');

test('ชนิดสัตว์: ลงทะเบียนไม่ครบทุกท่าที่ตัวควบคุมเรียกได้ = error บอกชื่อท่าที่ขาด (ไม่ใช้ภาพแมวแทนเงียบๆ)', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, tryIt = def => { try { PixelCat.species(9, def); return 'ลงทะเบียนได้'; } catch (e) { return e.message; } };
    const pose = () => E.speciesOf(0).poses.sit(0), all = Object.fromEntries(E.KEYS.map(k => [k, pose])), dur = Object.fromEntries(E.KEYS.map(k => [k, [100]]));
    const base = { name: 'หุ่น', dur, coats: { a: { name: 'ก', fur: 'white' } }, coat: 'a', gait: E.speciesOf(0).gait, voice: t => t, off: { lift: 1 } };
    const { yawn, sit, ...some } = all; void yawn; void sit;
    const noDur = { ...dur }; delete noDur.eat;
    // เดิน 8 ทิศ: มีท่า walkSR แล้วต้องมีครบทั้งชุด · มีภาพคั่น walkHR แล้วต้องมีครบสี่ภาพ
    const set = (L, skip) => Object.fromEntries(L.flatMap(d => ['walk' + d, 'stand' + d]).filter(k => k !== skip).map(k => [k, pose])), D8 = ['S', 'N', 'SR', 'SL', 'NR', 'NL'], H8 = ['HR', 'HL', 'BR', 'BL'], two = Object.fromEntries(Object.entries(all).filter(([k]) => !/^(walk|stand)[SN]/.test(k)));
    const turn = (a, b, hop) => tryIt(() => { const more = { ...set(D8, a), ...(b === undefined ? {} : set(H8, b)) }; if (hop) H8.forEach(d => delete more['walk' + d]); return { ...base, ...(hop ? { gait: E.speciesOf(1).gait } : {}), poses: { ...two, ...more }, dur: { ...dur, ...Object.fromEntries(Object.keys(more).map(k => [k, [100]])) } }; });
    return { short: tryIt(() => ({ ...base, poses: some })), noDur: tryIt(() => ({ ...base, poses: all, dur: noDur })), lift: tryIt(() => ({ ...base, off: {}, poses: all })), ok: tryIt(() => ({ ...base, poses: all })), eight: [tryIt(() => ({ ...base, poses: two })), turn(null), turn('standN'), turn(null, null), turn(null, 'walkBL'), turn(null, null, true), turn(null, 'standHL', true)], used: (() => { try { E.frame('ไม่มีท่านี้', 0, 'light', 'a', 'none', null, 9); return ''; } catch (e) { return e.message; } })() };
  });
  assert(/หุ่น/.test(r.short) && /sit/.test(r.short) && /yawn/.test(r.short) && !/walkR/.test(r.short), 'ต้องบอกชื่อชนิดและท่าที่ขาด: ' + r.short);
  assert(/eat/.test(r.noDur) && /จังหวะ/.test(r.noDur), 'ท่าที่ไม่มีจังหวะเฟรมต้องบอก: ' + r.noDur);
  assert(/hang/.test(r.lift) && /land/.test(r.lift), 'เปิดให้หยิบย้ายแต่ไม่มีท่าถูกหิ้วต้องบอก: ' + r.lift);
  assert.strictEqual(r.ok, 'ลงทะเบียนได้');
  assert.deepStrictEqual(r.eight.map(m => m === 'ลงทะเบียนได้' ? 'ครบ' : (/8 ทิศ.*: (.*)$/.exec(m) || ['', m])[1]), ['ครบ', 'ครบ', 'standN', 'ครบ', 'walkBL', 'ครบ', 'standHL'], 'ท่าเดิน 8 ทิศไม่ครบต้องบอกชื่อท่าที่ขาด (ไม่มีเลยก็ได้ = เดินซ้ายขวา)');
  assert(/ไม่มีท่านี้/.test(r.used) && /หุ่น/.test(r.used), 'เรียกท่าที่ไม่ได้ลงทะเบียนต้องบอกชื่อ: ' + r.used);
  assert.deepStrictEqual(p.errors, []);
});

// หุ่น: ชนิดทดสอบเลข 9 ใช้ท่านั่งแมวสีดำทุกท่า ปิดพฤติกรรมที่ปิดได้ทั้งหมด · เสียงใส่วงเล็บครอบไว้ให้ดูออก
const PUPPET = () => {
  const E = PixelCat._t, pose = () => E.speciesOf(0).poses.sit(0), poses = Object.fromEntries(E.KEYS.map(k => [k, pose])), dur = Object.fromEntries(E.KEYS.map(k => [k, [100]]));
  PixelCat.species(9, () => ({ name: 'หุ่น', poses, dur, coats: { a: { name: 'ก', fur: 'black' } }, coat: 'a', gait: E.speciesOf(0).gait, voice: t => '〔' + t + '〕', off: { hunt: 1, ball: 1, wand: 1, tower: 1, daruma: 1, lift: 1, knead: 1 } }));
};
test('ชนิดสัตว์: ใส่ชนิดอื่นแล้วกลับมาเป็นแมว แมววาดและทำท่าเรียงเหมือนหน้าที่ไม่เคยสลับทุกค่า', async (b, base) => {
  const run = async (at, swap) => {
    const ctx = await b.newContext({ viewport: { width: 820, height: 1100 }, serviceWorkers: 'block' }), p = await ctx.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); await p.clock.setFixedTime(new Date(at));
    await p.addInitScript(s => localStorage.setItem('kn_meta', JSON.stringify(s)), SEED); await p.goto(base); await rig(p);
    if (swap) { await p.evaluate(PUPPET); }
    const r = await p.evaluate(swap => {
      const E = PixelCat._t, T = window.RIGT, pic = g => g.map(r => r.join()).join('/');
      let other = null; if (swap) { T.at(9); other = pic(E.frame('sit', 0, 'light')); }
      T.at(0); const out = { pics: E.KEYS.map(k => pic(E.frame(k, 0, 'light', 'cream', 'none'))).join('#'), sim: JSON.stringify(T.sim(10)), other, sit: pic(E.frame('sit', 0, 'light')) };
      T.done(); return out;
    }, swap);
    assert.deepStrictEqual(p.errors, []); await p.close(); return r;
  };
  // เปิดหน้าตอนดึก แมวบนหน้าแรกหลับอยู่ก่อนตั้งฉากทดสอบ ผลต้องไม่ขึ้นกับเวลาที่เปิด
  const a = await run('2026-04-22T13:00:00', false), c = await run('2026-04-22T13:00:00', true), n = await run('2026-04-22T23:30:00', true); assert.strictEqual(n.sim, a.sim, 'เปิดหน้าตอนดึกแล้วพฤติกรรมต่างจากกลางวัน');
  assert(c.pics === a.pics, 'ภาพแมวต้องเหมือนเดิมหลังสลับชนิด'); assert.strictEqual(c.sim, a.sim, 'พฤติกรรมแมวต้องเหมือนเดิมหลังสลับชนิด');
  assert(c.other !== c.sit, 'ชนิดที่ลงทะเบียนต้องใช้ภาพของตัวเอง ไม่ใช่ภาพแมวที่จำไว้');
});

test('ชนิดสัตว์: พฤติกรรมที่ปิดไว้ไม่ถูกเรียก (ของเล่น ซุ่มตะปบ หยิบย้าย) · เสียงทุกคำผ่านเสียงของชนิดนั้น', async (b, base) => {
  const p = await fresh(b, base); await rig(p); await p.evaluate(PUPPET);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, T = window.RIGT; PixelCat.toys(['ball', 'wand', 'tower']); PixelCat.decor(['daruma']);
    T.at(9); const s = T.sim(30); T.at(9, 'garden'); const g = T.sim(15); E.cat.mode = 'sit'; const lifted = E.liftable();
    T.at(0); E.cat.mode = 'sit'; const catLift = E.liftable(); PixelCat.toys([]); PixelCat.decor([]); T.done();
    return { poses: [...s.poses, ...g.poses], said: [...s.said, ...g.said], out: s.out + g.out, lifted, catLift };
  });
  assert.deepStrictEqual(r.poses.filter(k => /^(crouch|pounce|pin|bat|leapUp|knead)/.test(k)), [], 'พฤติกรรมที่ปิดไว้ต้องไม่ถูกเรียก');
  assert(r.said.length > 0 && r.said.every(t => /^〔.*〕$/.test(t)), 'เสียงต้องผ่านเสียงของชนิดนั้น: ' + r.said.join(' '));
  assert.strictEqual(r.out, 0, 'ต้องไม่ออกนอกฉาก'); assert.strictEqual(r.lifted, false, 'ชนิดที่ปิดการหยิบย้ายต้องยกไม่ได้'); assert.strictEqual(r.catLift, true, 'แมวยังยกได้');
  assert.deepStrictEqual(p.errors, []);
});

// ---------- รูปร่างที่ทุกชนิดต้องผ่าน (ทุกเลขที่ลงทะเบียนไว้ ยกเว้นแมว · เจ้าของติชิบะ 2026-12-23: "หน้าหันข้าง เอาเส้นที่เหมือนรอยปากออก" "ท่านอนหงายหน้ามันดูเบี้ยว") ----------
// ชิ้นหัวต้องตั้งชื่อ head (หน้าตรง) หรือ headSide (หันข้าง) · ลาย = ชุดสีบนหัว หาแกนสมมาตรที่ลายสองฝั่งตรงกันที่สุด · ตาเป็นพิกเซลตั้งตรงเสมอ ลายจึงเอียงได้ไม่เกิน 0.3 เรเดียน
for (const [from, to, who] of [[1, 1, 'กระต่าย'], [2, 8, 'ชิบะและชนิดอื่นที่ลงทะเบียน']]) test(`ชนิดสัตว์: หัวหันข้างมีสีเข้มแค่ตากับจมูก ไม่มีเส้นปาก · ลายบนหน้าเอียงเท่าแนวตา ไม่เบี้ยว (${who})`, async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(([from, to]) => {
    const E = PixelCat._t, lum = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), bad = [], n = {};
    const groups = pts => { const left = new Map(pts.map(q => [q.join(), q])), out = []; while (left.size) { const g = [left.values().next().value]; left.delete(g[0].join()); for (const [x, y] of g) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = [x + i, y + j].join(); if (left.has(k)) { g.push(left.get(k)); left.delete(k); } } out.push(g); } return out; };
    const box = g => [0, 1].map(i => Math.max(...g.map(q => q[i])) - Math.min(...g.map(q => q[i])) + 1), mean = (g, i) => g.reduce((s, q) => s + q[i], 0) / g.length;
    const axis = hd => { const N = 96, m = new Array(N * N).fill(null), P = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) / 2, y = (j + .5) / 2; if (hd.sdf(x, y) < -1) { m[j * N + i] = hd.mat(x, y); P.push([x, y]); } }
      const cx = mean(P, 0), cy = mean(P, 1); let best = [1e9, 0]; for (let t = -.9; t <= .9; t += .03) for (let o = -3; o <= 3; o += .5) { const c = Math.cos(t), s = Math.sin(t); let miss = 0, all = 0;
        for (const [x, y] of P) { const d = (x - cx) * c + (y - cy) * s - o, i = Math.floor((x - 2 * d * c) * 2), j = Math.floor((y - 2 * d * s) * 2), v = i < 0 || j < 0 || i >= N || j >= N ? null : m[j * N + i]; if (v === null) { miss += .5; all++; continue; } all++; if (v !== m[Math.floor(y * 2) * N + Math.floor(x * 2)]) miss++; }
        if (miss / all < best[0] - 1e-9) best = [miss / all, t]; } return best[1]; };
    for (let sp = from; sp <= to; sp++) { const X = E.speciesOf(sp); if (X === E.speciesOf(0)) continue; const c = n[X.name] = { side: 0, front: 0, ...(X.draft ? { draft: 1 } : {}) }, seen = new Map();
      for (const k of Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k))) X.dur[k].forEach((_, f) => {
        const id = `${X.name} ${k} ${f}`, g = E.frame(k, f, 'light', X.coat, 'none', null, sp), { parts, decals } = X.poses[k](f), hd = parts.find(q => q.name === 'head' || q.name === 'headSide'); if (!hd) { if (!parts.some(q => q.name === 'headBack')) bad.push(id + ' ไม่มีชิ้นหัว (head หรือ headSide)'); return; }
        const orig = X.poses[k]; X.poses[k] = ff => ({ ...orig(ff), decals: [] }); let g0; try { g0 = E.frame(k, f, 'light', X.coat, 'none', 'nodecal', sp); } finally { X.poses[k] = orig; }
        // สีเข้มบนหัว = จุดที่วาดทับแล้วเข้มกว่าขนข้างใต้ชัด (contrast ≥ 2) ไม่นับแก้มแดงกับขีดเขินบนแก้ม และจุดบนชิ้นที่อยู่หน้าหัว (ร่องนิ้วของเท้าที่ยกขึ้นเกา)
        const dark = [...new Set(decals.map(([x, y]) => Math.round(x) + ',' + Math.round(y)))].map(v => v.split(',').map(Number)).filter(([x, y]) => { const a = (g0[y] || [])[x], v = (g[y] || [])[x]; return a && v && a[0] === '#' && v[0] === '#' && v !== E.lib.BLUSH && v !== '#e7847f' && hd.sdf(x + .5, y + .5) < 0 && !parts.some(q => q.z > hd.z && q.sdf(x + .5, y + .5) < 0) && (lum(a) + .05) / (lum(v) + .05) >= 2; }), G = groups(dark);
        if (hd.name === 'headSide') { c.side++; let front = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (hd.sdf(x + .5, y + .5) < 0) front = Math.max(front, x);
          const nose = G.filter(q => front - Math.max(...q.map(v => v[0])) <= 2), eye = G.filter(q => !nose.includes(q));
          if (nose.length !== 1 || nose.some(q => Math.max(...box(q)) > 3)) bad.push(`${id} จมูกต้องมีกลุ่มเดียวไม่เกิน 3×3: ${nose.map(q => box(q).join('×')).join(' ') || 'ไม่มี'}`);
          if (eye.length !== 1 || eye.some(q => Math.max(...box(q)) > 5)) bad.push(`${id} นอกจากจมูกต้องมีแค่ตา: ${eye.map(q => box(q).join('×')).join(' ') || 'ไม่มีตา'}`); return; }
        c.front++; G.sort((a, d) => mean(a, 0) - mean(d, 0)); const L = G[0], R = G[G.length - 1]; if (G.length < 2 || mean(R, 0) - mean(L, 0) < 8) {
          // เห็นตาข้างเดียวได้เฉพาะเมื่อแขนหรือหูที่ดึงลงมาบังตาอีกข้างจริง: จุดสมมาตรของตาที่เห็นข้ามกลางหัวต้องอยู่ใต้ชิ้นนั้น
          const row = y => { const xs = [...Array(96).keys()].map(i => i / 2).filter(x => hd.sdf(x, y) < 0); return (xs[0] + xs[xs.length - 1]) / 2; }, off = q => Math.abs(mean(q, 0) + .5 - row(mean(q, 1) + .5)), one = G.slice().sort((a, d) => off(d) - off(a))[0], y = one && mean(one, 1) + .5, x = one && 2 * row(y) - mean(one, 0) - .5;
          if (!one || off(one) < 4 || !parts.some(q => /^(arm|earDown)$/.test(q.name) && q.z > hd.z && q.sdf(x, y) < 0)) bad.push(id + ' หาตาสองข้างไม่เจอ'); return; }
        if (hd.turned) { // หัวสามส่วนสี่: หน้าเลื่อนไปทางที่หัน ทั้งหัวจึงไม่มีแกนสมมาตร · ขนรอบปากต้องเท่ากันสองข้างของจมูก จมูกอยู่ระหว่างตา ตาสองข้างอยู่แถวเดียวกัน
          c.turned = (c.turned || 0) + 1; const nose = decals.filter(d => d[3] === 'n'), ax = mean(nose, 0) + .5, M = hd.mat(ax, mean(nose, 1) + 2.5), on = (x, y) => hd.sdf(x, y) < 0 && hd.mat(x, y) === M, mz = []; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (on(x + .5, y + .5)) mz.push([x + .5, y + .5]);
          const miss = mz.filter(([x, y]) => !on(2 * ax - x, y)).length / mz.length; if (mz.length < 20 || miss > .15) bad.push(`${id} ขนรอบปากไม่อยู่กลางจมูก ${miss.toFixed(2)} (${mz.length} จุด)`); if (mean(L, 1) !== mean(R, 1)) bad.push(`${id} ตาสองข้างไม่อยู่แถวเดียวกัน`); if (!(ax > mean(L, 0) + 3 && ax < mean(R, 0) - 2)) bad.push(`${id} จมูกไม่อยู่ระหว่างตา`); return; }
        const eyes = Math.atan2(mean(R, 1) - mean(L, 1), mean(R, 0) - mean(L, 0)), key = [[8, 20], [24, 14], [30, 30], [16, 36], [20, 26], [36, 24]].map(([x, y]) => hd.sdf(x, y).toFixed(3)).join(), tilt = seen.has(key) ? seen.get(key) : axis(hd); seen.set(key, tilt);
        if (Math.round(Math.abs(tilt - eyes) * 100) > 15) bad.push(`${id} ลายเอียง ${tilt.toFixed(2)} แต่แนวตาเอียง ${eyes.toFixed(2)}`); if (Math.abs(tilt) > .3) bad.push(`${id} ลายเอียง ${tilt.toFixed(2)} แต่ตาเป็นพิกเซลตั้งตรง`); }); }
    return { n, bad: bad.slice(0, 40), total: bad.length };
  }, [from, to]);
  assert(Object.keys(r.n).length > 0 && Object.values(r.n).every(c => c.draft ? c.side && c.front : c.side > 20 && c.front > 40), 'ต้องตรวจครบทุกชนิดทั้งหน้าตรงและหันข้าง: ' + JSON.stringify(r.n));
  assert.deepStrictEqual(r.bad, [], `หน้าผิด ${r.total} จุด: ${r.bad.slice(0, 3).join(' · ')}`);
  assert.deepStrictEqual(p.errors, []);
});

// ---------- ชิบะ (js/pixeldog.js · M.pet.sp = 2) ----------
// รุ่นนุ่มมีเส้นขอบสีกลาง (มุมที่รับแสงครึ่งหนึ่ง) เพิ่มจาก INK · มีเฟรมมาก แยกข้อตามด้านที่หัน (ชิบะแยกท่านั่งตามตัวอักษรแรกอีก 2 ข้อ รวมกันครบทุกท่า)
const MIDS = ['#6b4c3c', '#c19f7e'];
for (const [sp, who, least, part, only] of [[2, 'ชิบะ', 2000, ' · ท่านั่ง ท่านอน และของเล่น a–m', '^[a-m].*[^RL]$'], [2, 'ชิบะ', 1400, ' · ท่านั่ง ท่านอน และของเล่น n–z', '^[^a-m].*[^RL]$'], [2, 'ชิบะ', 1000, ' · ท่าหันขวา', 'R$'], [2, 'ชิบะ', 1000, ' · ท่าหันซ้าย', 'L$'], [1, 'กระต่าย', 3400, ' · ท่านั่ง ท่านอน และของเล่น', '[^RL]$'], [1, 'กระต่าย', 1000, ' · ท่าหันขวา', 'R$'], [1, 'กระต่าย', 1000, ' · ท่าหันซ้าย', 'L$']]) test(who + ': ทุกท่าทุกเฟรมวาดได้สองโหมด ไม่ถูกขอบภาพตัด ไม่ยื่นใต้พื้น เส้นขอบไม่ขาด · หันซ้ายรูปทรงเท่าหันขวา' + part, async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(([sp, only, MIDS]) => {
    const E = PixelCat._t, X = E.speciesOf(sp), INK = ['#4f372b', '#86604c', '#d8b898', '#a98563', ...MIDS], FXC = [E.lib.FX, E.lib.GOLD, E.lib.HEART, E.lib.TEAR, '#dcc8b0', '#6f5d4d', '#fff4e2'], coat = X.coat, bad = []; let n = 0;
    const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], body = v => v && !/rgba/.test(v) && !INK.includes(v) && !FXC.includes(v);
    for (const k of Object.keys(X.poses).filter(k => X.dur[k] && new RegExp(only).test(k))) { const F = X.dur[k];
      const link = X.nav && X.nav.AT[k + ':0'] && !X.nav.NODE[k] && !/^turn/.test(k); // ท่าที่เป็นเฟรมเชื่อมอย่างเดียวไม่มีท่าย่อย
      for (const tm of ['light', 'dark']) for (const idle of tm === 'light' && !link ? [null, ...E.IDLE_NAMES] : [null]) for (let f = 0; f < F.length; f++) { n++;
        const g = E.frame(k, f, tm, coat, 'none', idle, sp), at = [k, f, tm, idle || ''].join(' ');
        for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { if (!body(g[y][x])) continue;
          if (x === 0 || x === 47 || y === 0 || y === 47) bad.push(at + ' โดนขอบภาพ ' + x + ',' + y); else if (y > 43) bad.push(at + ' ยื่นใต้พื้น ' + x + ',' + y);
          else if (N4.some(([i, j]) => { const v = g[y + j][x + i]; return !v || /rgba/.test(v); })) bad.push(at + ' เส้นขอบขาด ' + x + ',' + y); } }
      if (/R$/.test(k)) for (let f = 0; f < F.length; f++) { const solid = g => g.map(r => r.map(v => v && !/rgba/.test(v) ? 1 : 0)), a = solid(E.frame(k, f, 'light', coat, 'none', null, sp)), c = solid(E.frame(k.replace(/R$/, 'L'), f, 'light', coat, 'none', null, sp)); let d = 0; a.forEach((r, y) => r.forEach((v, x) => { if (v !== c[y][47 - x]) d++; })); if (d > (X.soft ? 2 : 0)) bad.push(`${k} ${f} หันซ้ายไม่ใช่รูปกลับด้าน ${d} จุด`); } } // รุ่นนุ่ม: ตัวเก็บจุดเดี่ยวไล่จากซ้ายไปขวา ต่างได้ไม่เกิน 2 จุด
    return { bad: bad.slice(0, 12), poses: [...new Set(bad.map(v => v.replace(/ [\d,]+$/, '')))].slice(0, 30), total: bad.length, n };
  }, [sp, only, MIDS]);
  assert(r.n > least, 'ต้องตรวจครบทุกท่า ' + r.n); assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total} จุด ใน: ${r.poses.join(' · ')}`);
  assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือชิบะรุ่นนุ่มที่เจ้าของอนุมัติ 2026-12-25 ("ชิบะรุ่นใหม่: ใช้ทั้งหมด" แล้ว "8 จุดที่เปลี่ยน: ใช้ทั้งหมด" "หูพับครึ่ง: ข กางออกข้าง" · คำนวณจากไฟล์ js/dog-ear.js ที่เจ้าของดูในหน้าเทียบ https://claude.ai/artifact/3yCYPgR8qzd5CjExQxYyL2): ทุกเฟรม สองโหมด · สีแดงทีละท่า · SHIBA_COAT = ดำแทน งา ขาว ครบทุกท่ารวมกันต่อสี · เปลี่ยนค่าได้หลังส่งภาพให้เจ้าของอนุมัติเท่านั้น · ท่าเดิน 8 ทิศ (walkS ถึง standBR) อนุมัติ 2026-12-30 คำนวณจาก commit 0fbb1ae ที่เจ้าของดู
const SHIBA = { sit: '601a8ed4f0', think: '57bf166442', read: 'd6cecb1f50', sad: 'c2ad52e966', doze: 'fac1481299', eat: 'f370a95aa4', shy: 'f9b0caf1e1', curious: '04086430b9', birdwatch: '935ed5be46', groom: '3220bf7e8e', groomLeg: '4bbc4b842e', paw: '4eb979290b', pet: '0a8bf4a23f', annoyed: '22c38088a1', lash: '926b7db56f', slowBlink: 'aeb2f5decc', yawn: 'e411736abc', startle: '0e1bfd79c5', tilt: 'e1103d59e5', achoo: '6ad3e849b7', show: '61127ae751', shiri: '812ce81a63', bask: '8e08ee3b94', curl: '08a8a6cc78', coil: 'adebd5bf28', sploot: 'a89bedbcf5', belly: 'b067f7850a', lieIn: 'c24c24aacf', lieC: 'e773346fe7', coilIn: '71325eba2b', splIn: 'a4449e5d0d', rollIn: 'c198ab6cc3', rear: '39ef605785', out: '1ba3ea0e6e', den: '3fa5d4dde1', denZ: '0aa2fb1753', denHi: '3ccd985619', denYawn: 'b66f84c94b', denMad: '882af86f23', denSlow: 'd0a35ed89a', bath: '001365b2b3', bathZ: '717f7caf7c', standR: '1c97690741', walkR: '093b7077aa', walkUpR: '823ec836d8', fetchR: 'fccef322af', runR: '6f7aa7e98b', brkR: '255273865b', sniffR: '527a3121ad', snInR: 'de7a54ef66', pickR: 'cfbd7a48ec', stretchR: '884953cf31', hindR: '6b56cfc540', turnR: 'c814d559e5', settleR: '6980d422a3', tqR: '8f8a270dea', turnBR: '64d41b9a29', ut: '835d3ffb6b', happy: '6307fc8923', hpIn: '33e522596a', bowR: '42a8187304', bowInR: '3cfd4de0b1', tugR: '3d892c8702', shakeR: '454e11e06c', knead: '47f56ee39c', knIn: 'c38faf47e5', grIn: '2ef2e66ac8', shIn: '9bfa43b722', pwIn: '913d7f16e4', etIn: 'df6e90afec', rdIn: 'c4d5db825b', srIn: 'ef016c536f', nod: 'a7a555fafc', walkS: '3263895adb', standS: 'f7612bd0f8', walkN: 'b2baadc42e', standN: '00e5c32fea', walkSR: 'b29fe14ba4', standSR: 'a5963fa94a', walkNR: '3a7ec2ba21', standNR: '5e123207a6', walkHR: '6a13657ea0', standHR: '418640e8ca', walkBR: '14dc7e9911', standBR: '3cda32da06' };
const SHIBA_COAT = { kuro: 'f962243a33', goma: '1b7c0f211d', shiro: '7dc29aace7' };
// ท่าและสีที่ภาพเปลี่ยนหลังอนุมัติและเจ้าของยังไม่ได้ดู ใส่ชื่อในรายการนี้ (ไม่มีลายนิ้วมือจนกว่าจะอนุมัติ)
const WAIT = [], WAIT_COAT = [];
for (const [coat, title] of [['aka', 'สีแดง (บอกชื่อท่าที่เปลี่ยน)'], ['kuro', 'สีดำแทน'], ['goma', 'สีงา'], ['shiro', 'สีขาว']]) test('ชิบะ: ภาพทุกท่าทุกเฟรมสองโหมดตรงกับที่เจ้าของอนุมัติทุกพิกเซล · ' + title, async (b, base) => {
  const p = await fresh(b, base), sha = s => require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 10);
  const all = await p.evaluate(([WAIT, c]) => { const X = PixelCat._t.speciesOf(2), out = {}; for (const k of Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k) && !WAIT.includes(k))) out[k] = ['light', 'dark'].map(tm => X.dur[k].map((_, f) => PixelCat.frame(k, f, tm, c, 'none', 2).map(r => r.map(v => v || '-').join()).join('/')).join('#')).join('@'); return out; }, [WAIT, coat]);
  if (coat === 'aka') { const now = Object.fromEntries(Object.entries(all).map(([k, s]) => [k, sha(s)])), diff = [...new Set([...Object.keys(SHIBA), ...Object.keys(now)])].filter(k => SHIBA[k] !== now[k]).map(k => `${k} ${now[k]}`); assert.deepStrictEqual(diff, [], 'ภาพสีแดงที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SHIBA: ' + diff.join(' · ')); }
  else if (!WAIT_COAT.includes(coat)) assert.strictEqual(sha(Object.keys(all).sort().map(k => k + all[k]).join('|')), SHIBA_COAT[coat], 'ภาพสีอื่นที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SHIBA_COAT: ' + coat);
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: หัวหน้าตรงและหูขนาดเท่าท่านั่งทุกท่า หูไม่แหลม · หางม้วนไม่เกินครึ่งหัวและกลางวงเป็นรูเข้ม (หางหลบหลังตัวได้เฉพาะท่าที่กำลังหัน ยกขาเกา หรือเดินเข้าหาคนดู) · ตัว ขาข้างใกล้ โคนหางเป็นเนื้อเดียว', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, X = E.speciesOf(2), bad = [], n = { head: 0, tail: 0, side: 0 }, tuck = new Set(), lum = h => [1, 3, 5].reduce((s, i, j) => s + parseInt(h.slice(i, i + 2), 16) * [.2126, .7152, .0722][j], 0);
    const mask = q => { const m = []; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < 0) m.push([x, y]); return m; };
    const wide = m => Math.max(...m.map(v => v[0])) - Math.min(...m.map(v => v[0])) + 1;
    // หัว: กว้างทั้งหัว · หูสูงพ้นกระหม่อม · ปลายหูกว้าง (แถวบนสุดของหูแต่ละข้าง)
    const head = m => { const x0 = Math.min(...m.map(v => v[0])), w = wide(m), mid = x0 + (w >> 1), top = f => Math.min(...m.filter(f).map(v => v[1])), crown = top(v => v[0] === mid), L = top(v => v[0] < mid), R = top(v => v[0] > mid);
      return { w, earL: crown - L, earR: crown - R, tipL: m.filter(v => v[0] < mid && v[1] === L).length, tipR: m.filter(v => v[0] > mid && v[1] === R).length }; };
    const at = (k, f) => X.poses[k](f), H = head(mask(at('sit', 0).parts.find(q => q.name === 'head')));
    for (const k of Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k))) X.dur[k].forEach((_, f) => {
      const { parts, wear } = at(k, f), hd = parts.find(q => q.name === 'head'), tail = parts.find(q => q.name === 'tail'), id = k + ' ' + f;
      if (hd && hd.upright) { n.head++; const h = head(mask(hd)); for (const v in h) if (Math.abs(h[v] - H[v]) > 1) bad.push(`${id} ${v} ${h[v]} (ท่านั่ง ${H[v]})`); }
      if (!tail) { if (!/^(den|bath)/.test(k)) bad.push(id + ' ไม่มีหาง'); } else { n.tail++; const m = mask(tail), w = wide(m), g = E.frame(k, f, 'light', 'aka', 'none', null, 2), cx = Math.min(...m.map(v => v[0])) + (w >> 1), cy = Math.min(...m.map(v => v[1])) + (w >> 1);
        if (w > H.w / 2) bad.push(`${id} หางกว้าง ${w} เกินครึ่งหัว ${H.w}`); if (parts.some(q => q.z > tail.z && q.sdf(cx + .5, cy + .5) < 0)) return void tuck.add(k); const mid = [-1, 0, 1].flatMap(j => [-1, 0, 1].map(i => lum(g[cy + j][cx + i]))); if (Math.min(...mid) > 90 || Math.max(...mid) > 200) bad.push(`${id} กลางหางไม่เป็นรูเข้ม (ความสว่าง ${mid.map(Math.round).join(' ')})`); }
      // ท่าที่เห็นตัวจากด้านข้าง (ช่องเสื้อ wear.B บอก side) หรือนอนหงาย ไม่รวมนั่งหันหลัง: ชิ้นที่อยู่หน้าหรือระดับเดียวกับตัวมีได้แค่ หัว หู ขดหาง · ขาข้างใกล้หรือโคนหางแยกชิ้นจะโผล่ตรงนี้
      if ((wear.B.view === 'side' && !wear.nape && !wear.back) || k === 'belly') { n.side++; const skin = parts.filter(q => q.name === 'skin'), ex = parts.filter(q => q.z >= 0 && !['skin', 'head', 'headSide', 'earFar', 'tail'].includes(q.name)); if (skin.length !== 1 || ex.length) bad.push(`${id} ตัว ${skin.length} ชิ้น มีชิ้นแยกทับตัว ${ex.length}`); }
    });
    return { bad: bad.slice(0, 10), total: bad.length, n, H, tuck: [...tuck].sort() };
  });
  assert.deepStrictEqual(r.tuck, ['grIn', 'groom', 'pwIn', 'settleR', 'srIn', 'standS', 'turnR', 'ut', 'walkS'], 'ท่าที่หางหลบหลังตัว'); assert(r.n.head > 150 && r.n.tail > 500 && r.n.side > 200, 'ต้องตรวจครบ: ' + JSON.stringify(r.n));
  assert(r.H.earL <= 4 && r.H.earR <= 4 && r.H.tipL >= 3 && r.H.tipR >= 3, 'หูท่านั่งแหลมหรือสูงเกินแบบที่อนุมัติ: ' + JSON.stringify(r.H));
  assert.deepStrictEqual(r.bad, [], `รูปร่างผิด ${r.total} จุด: ${r.bad.slice(0, 3).join(' · ')}`);
  assert.deepStrictEqual(p.errors, []);
});

for (const c of ['aka', 'kuro', 'goma', 'shiro']) for (const tm of ['light', 'dark']) test(`ชิบะ: ลายขน ${c} โหมด${tm === 'light' ? 'สว่าง' : 'มืด'} ทุกท่ารูปร่างเท่าสีแดง เห็นตาและจมูกชัดทุกเฟรมที่เห็นหน้า`, async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(([c, OUT, tm]) => {
    const E = PixelCat._t, X = E.speciesOf(2), bad = [], solid = g => g.map(r => r.map(v => v && !/rgba/.test(v) ? 1 : 0).join('')).join('/'), lin = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    const cr = (a, c) => { const [x, y] = [lin(a), lin(c)].sort((m, n) => n - m); return (x + .05) / (y + .05); }, EYE = '#3b2b25', N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let n = 0;
    for (const k of Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k))) X.dur[k].forEach((_, f) => { n++;
      const g = E.frame(k, f, tm, c, 'none', null, 2), id = [c, k, f, tm].join(' '); if (c !== 'aka' && solid(g) !== solid(E.frame(k, f, tm, 'aka', 'none', null, 2))) bad.push(id + ' รูปร่างไม่เท่าสีแดง');
      // ตาและจมูก: พิกเซลสีตาทุกจุดที่ติดขน (ไม่นับเส้นขอบ OUT ที่ปลายจมูก) ต้องมีขนอย่างน้อยหนึ่งด้านที่ต่างจากตาชัด (contrast ≥ 3)
      let eye = 0, dim = 0; for (let y = 1; y < 47; y++) for (let x = 1; x < 47; x++) if (g[y][x] === EYE) { eye++; const near = N4.map(([i, j]) => g[y + j][x + i]).filter(v => v && v[0] === '#' && v !== EYE && !OUT.includes(v)); if (near.length && !near.some(v => cr(v, EYE) >= 3)) dim++; }
      if (!eye !== X.poses[k](f).parts.some(q => q.name === 'headBack')) bad.push(id + (eye ? ' เห็นตาทั้งที่หันหลัง' : ' ไม่เห็นตาหรือจมูก')); if (dim > eye * .1) bad.push(`${id} ตา/จมูกจม ${dim}/${eye}`); });
    return { bad: bad.slice(0, 8), total: bad.length, n };
  }, [c, ['#4f372b', '#86604c', '#d8b898', '#a98563', ...MIDS], tm]);
  assert(r.n > 600, 'ต้องตรวจครบทุกเฟรม ' + r.n); assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total} จุด: ${r.bad.slice(0, 3).join(' · ')}`); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: ลายขน 4 สี (แดง ดำแทน งา ขาว) สีต่างกันจริง · ดำแทนมีสีแทนคั่นระหว่างดำกับขาว', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, X = E.speciesOf(2), R = E.lib.RAMP, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const mean = g => { const s = [0, 0, 0]; let n = 0; g.forEach(r => r.forEach(v => { if (v && v[0] === '#') { n++; [1, 3, 5].forEach((i, j) => { s[j] += parseInt(v.slice(i, i + 2), 16); }); } })); return s.map(v => v / n); };
    // ดำแทน: ขนดำต้องไม่ติดกับลายขาวโดยตรงบนหัวและตัว (ท่านั่ง ยืน)
    const k = X.coats.kuro, touch = []; if (k) for (const q of ['sit', 'standR']) { const g = E.frame(q, 0, 'light', 'kuro', 'none', null, 2), blk = R[k.fur].slice(0, 4), wht = R.dgWhite.slice(0, 4); let t = 0, w = 0, tan = 0;
      for (let y = 1; y < 40; y++) for (let x = 1; x < 47; x++) { if (R[k.tan].includes(g[y][x])) tan++; if (!wht.includes(g[y][x])) continue; w++; if (N4.some(([i, j]) => blk.includes(g[y + j][x + i]))) t++; } touch.push({ q, w, t, tan }); }
    const M = Object.keys(X.coats).map(c => mean(E.frame('sit', 0, 'light', c, 'none', null, 2))), diff = []; M.forEach((a, i) => M.forEach((c, j) => { if (j > i) diff.push(Math.round(Math.hypot(...a.map((v, q) => v - c[q])))); }));
    return { coats: Object.keys(X.coats), names: Object.values(X.coats).map(c => c.name), touch, diff };
  });
  assert.deepStrictEqual(r.coats, ['aka', 'kuro', 'goma', 'shiro']); assert.strictEqual(new Set(r.names).size, 4, 'ชื่อลายต้องไม่ซ้ำ');
  for (const t of r.touch) assert(t.tan > 25 && t.t < t.w * .1, 'ดำแทนต้องมีสีแทนคั่นระหว่างดำกับขาว: ' + JSON.stringify(t));
  assert(Math.min(...r.diff) >= 18, 'สีเฉลี่ยของลายต้องต่างกันจริง: ' + r.diff.join(' '));
  assert.deepStrictEqual(p.errors, []);
});

// ท่าเล่นของเล่นของกระต่าย (5จ): ข้อที่ไล่วาดทุกท่าแยกท่าทั่วไปกับท่าเล่น ให้แต่ละข้อไม่ใกล้เพดาน 30 วินาที · WAIT_BUN = ท่าที่เจ้าของยังไม่ได้ดู ไม่นับในลายนิ้วมือที่อนุมัติแล้วจนกว่าจะผ่าน
const BUN_PLAY = ['gnaw', 'nudgeR', 'digR', 'tossR', 'reachR', 'rearIn', 'hugR', 'nest', 'low', 'sitUp', 'petUp', 'curiousUp', 'yawnUp', 'slowBlinkUp', 'annoyedUp', 'nestUp', 'nestIn', 'nestInUp', 'snInR', 'rcInR', 'hgInR'], WAIT_BUN = [];
// ของที่ใส่ = พิกเซลที่ต่างจากภาพไม่ใส่ของ · หน้าถูกวาดทับของเสมอ จึงตรวจการบังตาด้วยภาพที่ถอดหน้าออก (decals ว่าง): ของต้องไม่อยู่ตรงจุดที่เป็นตาหรือจมูก
// ท่าหันซ้ายเป็นภาพกลับด้าน ตรวจแค่ ยืน เดิน (โบว์ย้ายหู) · โหมดมืดต่างแค่เส้นขอบ ตรวจเฟรมแรกของทุกท่า · แยกตามช่อง หัว / คอ / ตัว ให้แต่ละข้อไม่ใกล้เพดานเวลา 30 วินาที
for (const [sp, who, coat, back, part] of [[2, 'ชิบะ', 'aka', 'rear', ''], [1, 'กระต่าย', 'nousagi', 'lash', ' · ท่าทั่วไป'], [1, 'กระต่าย', 'nousagi', 'rearIn', ' · ท่าเล่นของเล่น']]) for (const [slot, count, title, from = 0] of [[['head'], 5, 'ของบนหัว 9 ชิ้น (ชิ้นที่ 1–5) เห็นทุกท่าทั้งสองโหมด ไม่บังตา (แว่นเห็นตาในเลนส์) ไม่ชนขอบภาพ ไม่ลอยหลุดจากตัว'], [['head'], 4, 'ของบนหัว 9 ชิ้น (ชิ้นที่ 6–9) เห็นทุกท่าทั้งสองโหมด ไม่บังตา (แว่นเห็นตาในเลนส์) ไม่ชนขอบภาพ ไม่ลอยหลุดจากตัว', 5], [['neck'], 11, 'ของที่คอ 11 ชิ้นเห็นทุกท่าทั้งสองโหมด ไม่ชนขอบภาพ ไม่ลอยหลุดจากตัว'], [['body'], 6, 'ของที่ตัว 6 ชิ้นเห็นทุกท่าทั้งสองโหมด ไม่ชนขอบภาพ ไม่ลอยหลุดจากตัว · เสื้อไม่ยื่นนอกทรงตัวและไม่ทับเท้า']]) test(who + ': เครื่องประดับ ' + title + part, async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(([slot, sp, coat, back, part, PLAY, from]) => {
    const E = PixelCat._t, X = E.speciesOf(sp), play = /ท่าเล่น/.test(part), keys = Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k) && (!part || PLAY.includes(k) === play)).concat(play ? ['nudgeL'] : ['standL', 'walkL']), all = KBI.filter(i => i.t === 'acc' && slot.includes(i.s)), items = slot[0] === 'head' ? all.slice(from, from ? undefined : 5) : all, bad = [], EYE = '#3b2b25', n4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let n = 0;
    for (const k of keys) for (const tm of ['light', 'dark']) for (const f of tm === 'dark' ? [0] : [0, X.dur[k].length >> 1]) { const g0 = E.frame(k, f, tm, coat, 'none', null, sp), eyeAt = [];
      g0.forEach((row, y) => row.forEach((v, x) => { if (v === EYE) eyeAt.push([x, y]); }));
      const orig = X.poses[k], nape = sp === 2 && orig(f).parts.some(q => q.name === 'headBack'), rear = k === back || sp === 1 && orig(f).parts.some(q => q.name === 'headBack'), bare = a => { X.poses[k] = ff => ({ ...orig(ff), decals: [] }); try { return E.frame(k, f, tm, coat, a, 'noface', sp); } finally { X.poses[k] = orig; } }, b0 = bare('none');
      for (const it of items) { n++; const g = E.frame(k, f, tm, coat, it.k, null, sp), id = [it.k, k, f, tm].join(' '), px = []; g.forEach((row, y) => row.forEach((v, x) => { if (v !== g0[y][x]) px.push([x, y]); }));
        if ((rear && it.s === 'neck') || ((rear || nape) && it.k === 'megane')) { if (px.length) bad.push(id + ' เห็นจากด้านหลังไม่ได้ ' + px.length); continue; }
        if (px.length < 5) { bad.push(id + ' ไม่เห็นของ ' + px.length); continue; }
        const b1 = it.s === 'head' ? bare(it.k) : null, hid = b1 ? eyeAt.filter(([x, y]) => b1[y][x] !== b0[y][x]).length : 0; if (hid) bad.push(`${id} บังตา/จมูก ${hid} จุด`);
        if (px.some(([x, y]) => !g0[y][x] && (x === 0 || y === 0 || x === 47 || y === 47))) bad.push(id + ' ชนขอบภาพ');
        // ของที่ใส่ต้องติดกับตัว: ไล่พิกเซลของที่ต่อเนื่องกันทีละกลุ่ม กลุ่มที่ไม่ติดพิกเซลตัวเลย = ลอย
        const solid = (x, y) => { const v = g[y] && g[y][x]; return v && !/rgba/.test(v); }, isPx = new Set(px.filter(([x, y]) => solid(x, y)).map(v => v.join())), seen = new Set();
        for (const s0 of isPx) { if (seen.has(s0)) continue; const q = [s0.split(',').map(Number)]; let size = 0, body = false; seen.add(s0); while (q.length) { const [a, c] = q.pop(); size++; for (const [i, j] of n4) { const u = a + i, w = c + j, key = u + ',' + w; if (isPx.has(key)) { if (!seen.has(key)) { seen.add(key); q.push([u, w]); } } else if (solid(u, w)) body = true; } } if (!body) bad.push(`${id} ลอยหลุดจากตัว ${size} px`); }
        if (it.s === 'body' && !['randoseru', 'mant'].includes(it.k)) { const out = px.filter(([x, y]) => !g0[y][x] || /rgba/.test(g0[y][x])).length, foot = px.filter(([, y]) => y >= 42).length; if (out) bad.push(`${id} เสื้อยื่นนอกตัว ${out}`); if (foot && !/belly|curl|bask|run|rollIn|coil|sploot/.test(k)) bad.push(`${id} เสื้อทับเท้า ${foot}`); } } }
    return { bad: bad.slice(0, 12), total: bad.length, kinds: [...new Set(bad.map(v => v.replace(/^(\S+) (\S+) \d+ \S+ (\D+).*$/, '$1 $3')))].slice(0, 40), n, items: items.length, poses: keys.length };
  }, [slot, sp, coat, back, part, BUN_PLAY, from]);
  assert.strictEqual(r.items, count); assert.strictEqual(r.n, r.poses * 3 * count, 'ต้องตรวจครบทุกท่า');
  assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total}/${r.n}: ${r.bad.slice(0, 4).join(' · ')} · ชนิด: ${r.kinds.join(' | ')}`);
  assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือเครื่องประดับบนชิบะรุ่นนุ่มที่เจ้าของอนุมัติ 2026-12-25 (ป้ายชื่อของหมา = รูปกระดูก): สีแดง โหมดสว่าง ทุกท่า เฟรมแรกกับเฟรมกลาง ต่อชิ้น · ชิ้นที่เจ้าของยังไม่ได้ดูใส่ชื่อใน WAIT_ACC
const SHIBA_ACC = { scarf: '3862b750', bow: '19cc0736', 'oma-gaku': 'e300310f', 'oma-ken': 'e5aca05b', 'oma-kotsu': '9f834f3b', 'oma-en': '4320b0f4', straw: '21deabc4', knit: '4e3c180f', sakura: '693515b6', momiji: '83c08ad7', kitsune: 'd57212fd', hachimaki: 'b71cd5bb', megane: '6130b17e', hanakan: 'a02725b2', suzu: '53469d94', yodare: 'e3b7b880', bowtie: 'ac5a8637', muffler: '9b4bbbbe', tenugui: 'cc471d79', tag: '5c8126dc', hanten: '5c234980', yukata: '4b82e097', rain: '2e5c3efd', happi: '37572b17', randoseru: 'f28b7090', mant: '399d0497' }, WAIT_ACC = [];
// กระต่ายรุ่นนุ่มที่เจ้าของอนุมัติ 2026-12-25: ลายกระต่ายป่า วิธีคำนวณเดียวกัน · ชิ้นที่เจ้าของยังไม่ได้ดูใส่ชื่อใน WAIT_BUN_ACC
const BUN_ACC = { scarf: '21e2bfbd', bow: '0cfb176e', 'oma-gaku': 'cbed49b4', 'oma-ken': 'dc6dc01d', 'oma-kotsu': '2470fb70', 'oma-en': '7f06f4ba', straw: '03c066a6', knit: '16110f52', sakura: 'b89bfa0d', momiji: '1ff178f6', kitsune: '26bd7a10', hachimaki: 'f62b3b17', megane: '3c43c013', hanakan: '5c6f8b82', suzu: '85771062', yodare: '7a019173', bowtie: 'cccab8e7', muffler: '8b719ea0', tenugui: 'dfeb114a', tag: '6010294d', hanten: '36067528', yukata: '49dedd69', rain: '206547d2', happi: 'a1ddb2ba', randoseru: '47e0413a', mant: '14e82148' }, WAIT_BUN_ACC = [];
for (const [sp, who, coat, FP, name, skipPose, skipItem] of [[2, 'ชิบะ', 'aka', SHIBA_ACC, 'SHIBA_ACC', WAIT, WAIT_ACC], [1, 'กระต่าย', 'nousagi', BUN_ACC, 'BUN_ACC', WAIT_BUN, WAIT_BUN_ACC]]) for (const [slots, count, label] of [[['neck'], 11, 'ของที่คอ 11 ชิ้น'], [['head', 'body'], 15, 'ของบนหัวและตัว 15 ชิ้น']]) test(`${who}: เครื่องประดับ 26 ชิ้นตรงกับภาพที่เจ้าของอนุมัติทุกพิกเซล (บอกชื่อชิ้นที่เปลี่ยน) · ${label}`, async (b, base) => {
  const p = await fresh(b, base);
  const { all, pics } = await p.evaluate(([sp, coat, skipPose, slots]) => { const X = PixelCat._t.speciesOf(sp), keys = Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k) && !skipPose.includes(k)).sort(), out = {}, acc = KBI.filter(i => i.t === 'acc');
    for (const it of acc.filter(i => slots.includes(i.s))) out[it.k] = keys.map(k => [0, X.dur[k].length >> 1].map(f => PixelCat.frame(k, f, 'light', coat, it.k, sp).map(r => r.map(v => v || '-').join()).join('/')).join('#')).join('@');
    return { all: acc.map(i => i.k), pics: out }; }, [sp, coat, skipPose, slots]);
  assert.deepStrictEqual([...all].sort(), [...Object.keys(FP), ...skipItem].sort(), `ชิ้นที่มีในแอปต้องมีค่าใน ${name} ครบ`);
  const now = Object.fromEntries(Object.entries(pics).map(([k, s]) => [k, require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 8)])), bad = Object.keys(now).filter(k => !skipItem.includes(k) && FP[k] !== now[k]);
  assert.deepStrictEqual(bad, [], `ภาพที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน ${name}: ` + bad.map(k => `'${k}': '${now[k]}'`).join(', '));
  assert.strictEqual(Object.keys(now).length, count, 'ต้องตรวจครบทุกชิ้นของช่องนี้'); assert.deepStrictEqual(p.errors, []);
});

test('กระต่าย: ใส่ของบนหัวแล้วหูยาวยังโผล่ทุกท่า · โบว์อยู่หูซ้ายของกระต่ายเสมอ (หันขวา = หูไกล หันซ้าย = หูใกล้)', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, X = E.speciesOf(1), R = E.lib.RAMP, bad = [], low = {}, bun = (k, f, a) => E.frame(k, f, 'light', X.coat, a, null, 1);
    for (const k of Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k))) for (const f of [0, X.dur[k].length >> 1]) { const g0 = bun(k, f, 'none'), hd = X.poses[k](f).parts.filter(q => /^(head|headSide|headBack|earFar|earDown)$/.test(q.name)).sort((a, c) => c.z - a.z), ears = [];
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const q = hd.find(q => q.sdf(x + .5, y + .5) < 0); if (q && g0[y][x] && [R.rbEar, R.rbInner].includes(R[q.mat(x + .5, y + .5)]) && ['rbEar', 'rbInner'].includes(q.mat(x + .5, y + .5))) ears.push([x, y]); }
      if (ears.length < 30) bad.push(`${k} ${f} หาหูไม่เจอ ${ears.length}`);
      for (const it of KBI.filter(i => i.t === 'acc' && i.s === 'head')) { const g = bun(k, f, it.k), seen = ears.filter(([x, y]) => g[y][x] === g0[y][x]).length / ears.length; low[it.k] = Math.min(low[it.k] ?? 1, seen); if (seen < .5) bad.push(`${it.k} ${k} ${f} เห็นหู ${Math.round(seen * 100)}%`); } }
    // โบว์: กลางของพิกเซลที่เปลี่ยน เทียบกับกลางหัวในทิศที่หันหน้า (บวก = ด้านหน้า)
    const bow = k => { const g0 = bun(k, 0, 'none'), g = bun(k, 0, 'bow'), xs = []; g.forEach((row, y) => row.forEach((v, x) => { if (v !== g0[y][x]) xs.push(x); })); return xs.reduce((a, c) => a + c, 0) / xs.length; };
    return { bad: bad.slice(0, 8), total: bad.length, low, front: bow('sit') - 23.5, right: bow('standR'), left: 47 - bow('standL') };
  });
  assert.deepStrictEqual(r.bad, [], `ผิด ${r.total}: ${r.bad.slice(0, 5).join(' · ')} · เห็นหูน้อยสุดต่อชิ้น ${JSON.stringify(r.low)}`);
  assert(r.front > 4, 'ท่าหน้าตรงโบว์ต้องอยู่ขวาจอ (หูซ้ายของกระต่าย): ' + r.front); assert(r.right - r.left > 2, `หันขวาโบว์ต้องอยู่หูไกล (ด้านหน้า) หันซ้ายอยู่หูใกล้: ${r.right.toFixed(1)} ${r.left.toFixed(1)}`);
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: อยู่ในฉากได้ทุกสถานที่ ไม่ออกนอกฉาก ไม่ส่งเสียงแมว ไม่ทำท่าที่ปิดไว้ · เห็นผีเสื้อแล้ววิ่งไปดม', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, T = window.RIGT, S = { modes: new Set(), poses: new Set(), said: new Set(), out: 0 }; PixelCat.toys(['ball', 'wand', 'tower']); PixelCat.decor(['daruma']);
    for (const [place, min] of Object.keys(E.scenes).map(k => [k, k === 'room' ? 30 : 6])) for (const trait of [0, 4]) { T.at(2, place, { trait, seed: trait + 3, fam: 9 }); const s = T.sim(min); S.out += s.out; for (const k of ['modes', 'poses', 'said']) s[k].forEach(v => S[k].add(v)); }
    // ผีเสื้อในสวน: ตั้งเวลาให้ผีเสื้ออยู่ในจอ
    T.at(2, 'garden', { fam: 9 }); E.setJit(false); E.setRand(3); let ms = new Date('2026-04-22T12:00:00').getTime(); for (let i = 0; i < 4000; i++, ms += 250) { E.setNow(ms); const f = E.bflyAt({ ms, P: true, td: 'day' }); if (f && f.x > 90 && f.x < 140) break; }
    const seq = []; Object.assign(E.cat, { x: 10, mode: 'sit', t: 0, dur: 1e9 }); E.hunt(); for (let i = 0; i < 200 && E.cat.mode !== 'sit'; i++) { if (seq[seq.length - 1] !== E.cat.mode) seq.push(E.cat.mode); E.step(50); }
    PixelCat.toys([]); PixelCat.decor([]); T.done();
    return { modes: [...S.modes], poses: [...S.poses], said: [...S.said], out: S.out, seq };
  });
  assert.strictEqual(r.out, 0, 'ต้องไม่ออกนอกฉาก');
  for (const m of ['sit', 'walk', 'run', 'groom', 'nap', 'curl', 'sniff', 'bask', 'wake', 'stretch', 'yawn']) assert(r.modes.includes(m), 'ชิบะต้องได้ทำ ' + m + ': ' + r.modes.join(' '));
  for (const k of ['fetch', 'tug', 'shake', 'rear', 'den']) assert(r.poses.some(q => q.startsWith(k)), 'มีของเล่นครบแล้วต้องได้เล่น ' + k + ': ' + r.poses.join(' '));
  assert.deepStrictEqual(r.poses.filter(k => /^(crouch|pounce|pin|bat|leapUp|hang|land)/.test(k)), [], 'ท่าที่ปิดไว้ต้องไม่ถูกเรียก'); assert(r.poses.includes('knead') && r.said.includes('ホリホリ…'), 'ก่อนนอนบนเบาะต้องได้ขุดที่นอน: ' + r.poses.join(' '));
  assert(r.said.length > 3, 'ต้องได้ยินเสียง: ' + r.said.join(' ')); assert.deepStrictEqual(r.said.filter(t => /ニャ|ゴロゴロ|カカカ|フシャ|ふみふみ|ぺろぺろ/.test(t)), [], 'ชิบะต้องไม่ส่งเสียงแมว');
  assert.deepStrictEqual(r.seq.slice(0, 4), ['turnOut', 'run', 'halt', 'sniff'], 'เห็นผีเสื้อต้องวิ่งไปแล้วหยุดดม: ' + r.seq.join(' '));
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: ลูบหัวแล้วหูแนบหางกระดิกครางแบบหมา · ขออาหารด้วยท่าขอมือ', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, T = window.RIGT, bub = () => T.text(), out = {}; T.at(2); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    PixelCat.poke('head', 76, 60); out.pet = [E.catPose()[0], bub()];
    T.at(2); PixelCat.cue('beg'); for (let i = 0; i < 400 && E.cat.mode !== 'pose'; i++) E.step(50); out.beg = [E.catPose()[0], bub()]; T.done(); return out;
  });
  assert.deepStrictEqual(r.pet, ['pet', 'クゥーン…']); assert.deepStrictEqual(r.beg, ['paw', 'ワン']);
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: กดค้างแล้วอุ้มใต้อก หัวอยู่ที่เดิมตอนเริ่มยก ลากไปวาง ตกลงพื้นแล้วนั่งตรงใต้นิ้ว · หลังวาง ร่าง 1 เบือนหน้า ร่าง 2 เกาแล้วสะบัดตัว ร่าง 3 ดีใจ เสียงหมา', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, T = window.RIGT, EYE = '#3b2b25', out = {};
    const eyes = (k, f, x, y) => { let mx = 0, my = 0, n = 0; E.frame(k, f, 'light', 'aka', 'none', null, 2).forEach((r, yy) => r.forEach((v, xx) => { if (v === EYE) { mx += xx + x; my += yy + y; n++; } })); return [Math.round(mx / n), Math.round(my / n)]; };
    for (const stage of [1, 2, 3]) { T.at(2, 'room', { stage }); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); const o = out[stage] = { can: E.liftable(), phases: [] };
      const sit = eyes('sit', 0, 52, E.CY); E.carryStart(76, 76); const c0 = E.carry(); o.start = c0.k; const up = eyes(c0.k, 0, c0.gx - E.HANG.X, c0.gy - E.HANG.Y); o.jump = [up[0] - sit[0], up[1] - sit[1]];
      E.carryMove(110, 40); for (let i = 0; i < 40; i++) E.carryStep(33); const c1 = E.carry(); o.at = [Math.round(c1.gx), Math.round(c1.gy)]; o.key = c1.k; E.carryDrop();
      for (let i = 0; i < 80 && E.carry(); i++) { const ph = E.carry().ph; if (o.phases[o.phases.length - 1] !== ph) o.phases.push(ph); E.carryStep(16); }
      o.x = E.cat.x; o.pose = E.catPose()[0]; o.said = T.text(); T.done(); document.querySelectorAll('div[style*="z-index:99"]').forEach(d => d.remove()); }
    return out;
  });
  for (const s of [1, 2, 3]) { const o = r[s], at = ' ร่าง ' + s + ' ' + JSON.stringify(o); assert.strictEqual(o.can, true, 'ต้องยกได้' + at); assert(/^hang/.test(o.start), at); assert(Math.abs(o.jump[0]) <= 1 && Math.abs(o.jump[1]) <= 1, 'หน้าต้องไม่กระโดดตอนเริ่มยก' + at);
    assert.deepStrictEqual(o.phases, ['fall', 'land'], at); assert(Math.abs(o.x + 24 - o.at[0]) <= 1, 'ต้องนั่งตรงใต้จุดที่ปล่อย' + at); assert(!/ニャ|ゴロゴロ|フシャ|ぺろぺろ/.test(o.said) && o.said, 'ต้องเป็นเสียงหมา' + at); }
  assert.deepStrictEqual([r[1].pose, r[2].pose, r[3].pose], ['annoyed', 'groom', 'happy']);
  assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือท่าอุ้มของชิบะรุ่นนุ่มที่เจ้าของอนุมัติ 2026-12-25: หน้าตามร่าง 1–3 (ร่าง 1 รวมดิ้นสองข้าง) × มุมแกว่ง 5 มุม × ระยะพับ 3 ระดับ × ตก · ต่อสี สองโหมด + ลงพื้น
const SHIBA_HOLD = { aka: '7bd5a54ac7', kuro: '091e89d3be', goma: '39f26ba1e8', shiro: '1a3c00bedb' };
test('ชิบะ: ภาพท่าอุ้มและลงพื้นตรงกับที่เจ้าของอนุมัติทุกพิกเซล ครบ 4 สี', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const pics = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, out = {}; T.at(2); const X = E.speciesOf(2), pic = (k, f, tm, c) => PixelCat.frame(k, f, tm, c, 'none', 2).map(r => r.map(v => v || '-').join()).join('/');
    for (const c of Object.keys(X.coats)) out[c] = ['light', 'dark'].flatMap(tm => [1, 2, 3].flatMap(mood => (mood === 1 ? [0, 1, 2] : [0]).flatMap(kick => [-18, -9, 0, 9, 18].flatMap(deg => [[0, 0], [.5, 0], [1, 0], [0, 1]].map(([fold, fall]) => pic(E.hangKey(deg * Math.PI / 180, fall, fold, mood, kick), 0, tm, c))))).concat(pic('land', 0, tm, c), pic('land', 1, tm, c))).join('@');
    T.done(); return out; });
  const now = Object.fromEntries(Object.entries(pics).map(([k, s]) => [k, require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 10)]));
  for (const c of WAIT_COAT) delete now[c]; if (!WAIT.includes('hang')) assert.deepStrictEqual(now, SHIBA_HOLD, 'ภาพท่าอุ้มที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SHIBA_HOLD: ' + JSON.stringify(now));
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: ท่าถูกอุ้มทุกมุมแกว่ง ทุกระยะ ทุกหน้า ทุกสี อยู่ในกรอบ เส้นขอบไม่ขาด หัวเท่าท่านั่ง เท้าถึงระยะพื้น · ใส่เครื่องประดับแล้วเห็นครบ 26 ชิ้น', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(MIDS => {
    const E = PixelCat._t, T = window.RIGT, bad = [], INK = ['#4f372b', '#86604c', '#d8b898', '#a98563', ...MIDS]; T.at(2); const X = E.speciesOf(2), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let n = 0;
    const solid = v => v && !/rgba/.test(v), shapes = new Set(), faces = {};
    const look = (g, id) => { n++; let low = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const v = g[y][x]; if (!solid(v)) continue; low = y; if (INK.includes(v)) continue; if (x === 0 || x === 47 || y === 0 || y === 47) bad.push(id + ' ชนขอบ ' + x + ',' + y); else if (N4.some(([i, j]) => !solid(g[y + j][x + i]))) bad.push(id + ' เส้นขอบขาด ' + x + ',' + y); } return low; };
    for (const deg of [-18, -9, 0, 9, 18]) for (const fold of [0, .5, 1]) for (const fall of [0, 1]) for (const mood of [1, 2, 3]) for (const kick of mood === 1 ? [0, 1, 2] : [0]) { const k = E.hangKey(deg * Math.PI / 180, fall, fold, mood, kick), id = [deg, fold, fall, mood, kick].join('/'), low = look(E.frame(k, 0, 'light', 'aka', 'none', null, 2), id); shapes.add(k); if (!deg && !fall && !kick && Math.abs(low - (47 - 8 * fold)) > 1) bad.push(`${id} เท้าอยู่แถว ${low} ต้องราว ${47 - 8 * fold}`); }
    for (const m of [1, 2, 3]) faces[m] = JSON.stringify(E.frame(E.hangKey(0, 0, 0, m), 0, 'light', 'aka', 'none', null, 2));
    for (const c of Object.keys(X.coats)) for (const tm of ['light', 'dark']) { look(E.frame(E.hangKey(.1, 0, 0, 2), 0, tm, c, 'none', null, 2), c + tm); look(E.frame('land', 0, tm, c, 'none', null, 2), 'land ' + c + tm); }
    const wide = k => { const h = X.poses[k](0).parts.find(q => q.name === 'head'); let a = 99, z = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (h.sdf(x + .5, y + .5) < 0) { a = Math.min(a, x); z = Math.max(z, x); } return z - a + 1; }, k0 = E.hangKey(0, 0, 0, 2);
    const miss = KBI.filter(i => i.t === 'acc').filter(i => { const d = (k) => { const g0 = E.frame(k, 0, 'light', 'aka', 'none', null, 2), g = E.frame(k, 0, 'light', 'aka', i.k, null, 2); let c = 0; g.forEach((r, y) => r.forEach((v, x) => { if (v !== g0[y][x]) c++; })); return c; }; return d(k0) < 5 || d('land') < 5; }).map(i => i.k);
    const w = [wide('sit'), wide(k0)]; T.done(); return { bad: bad.slice(0, 10), total: bad.length, n, kinds: shapes.size, w, miss, faces: new Set(Object.values(faces)).size };
  }, MIDS);
  assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total}/${r.n}: ${r.bad.slice(0, 4).join(' · ')}`); assert(r.n > 140, 'ตรวจครบ ' + r.n);
  assert(Math.abs(r.w[0] - r.w[1]) <= 1, 'หัวต้องเท่าท่านั่ง ' + r.w); assert.deepStrictEqual(r.miss, [], 'ใส่ของแล้วไม่เห็นตอนถูกอุ้ม'); assert.strictEqual(r.faces, 3, 'หน้าต้องต่างกันตามร่าง');
  assert.deepStrictEqual(p.errors, []);
});

// ---------- ของเล่นของชิบะ (ช่อง toys): ลูกเทนนิส เชือกดึง บ้านหมา ใช้คีย์ของที่ซื้อเดียวกับแมว (ball wand tower) ----------
// TOYT = ตัวช่วยในหน้า: start(ชนิดของเล่น, ตั้งค่า) เริ่มเล่น · run(ทำทุกก้าว) เดินทีละ 25 ms จนเลิกเล่น · pic() ภาพฉากตอนนี้ (mount ซ้ำ = วาดทันที สถานะสัตว์อยู่ต่อ)
const TOYT = () => {
  const E = PixelCat._t, T = window.RIGT, K = E.speciesOf(2).toys, cv = () => document.querySelector('div[style*="z-index: 99"] canvas');
  window.TOYT = { E, T, K,
    start(k, o = {}) { PixelCat.toys(o.toys || ['ball', 'wand', 'tower']); PixelCat.decor(o.decor || []); T.at(o.sp ?? 2, 'room', { stage: 2 }); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); E.setBox(false); E.cat.x = o.x ?? 40; E.cat.dir = 1; if (o.ball != null) Object.assign(K.ball, { x: o.ball, h: 0, v: 0, vh: 0 }); if (o.rope != null) K.rope.x = o.rope; if (k) E.toyGo(k); },
    run(each, max = 1600) { let i = 0; for (; i < max; i++) { E.step(25); K.key(); each && each(E.catPose(), i); if (E.cat.mode === 'sit') break; } return i; },
    pic(o = {}) { PixelCat.mount(cv(), { sp: o.sp ?? 2, place: o.place || 'room', acc: o.acc, stage: 2, label: 'ทดสอบ' }); const d = cv().getContext('2d').getImageData(0, 0, 160, 90).data; return Array.from({ length: 160 * 90 }, (_, i) => d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2]); },
    box(a, b, y0 = 0) { const P = []; a.forEach((v, i) => { if (v !== b[i] && Math.floor(i / 160) >= y0) P.push([i % 160, Math.floor(i / 160)]); }); return P.length ? { n: P.length, x0: Math.min(...P.map(p => p[0])), x1: Math.max(...P.map(p => p[0])), y0: Math.min(...P.map(p => p[1])), y1: Math.max(...P.map(p => p[1])) } : { n: 0 }; } };
};
const toyRig = async p => { await rig(p); await p.evaluate(TOYT); };

test('ชิบะ: ห้องที่มีของเล่นวาดลูกเทนนิส เชือกดึง บ้านหมา แทนของแมว ทั้งกลางวันและกลางคืน · แมวยังได้ของแมวเหมือนเดิม', async (b, base) => {
  const p = await fresh(b, base); await toyRig(p);
  const r = await p.evaluate(() => {
    const { E, K, start, pic, box } = window.TOYT, out = {}, bg = () => { const d = E.sceneBg('light').getContext('2d').getImageData(0, 0, 160, 90).data; return Array.from(d).join(); };
    for (const tod of ['day', 'night']) for (const k of ['ball', 'wand', 'tower']) { const shot = toys => { start(null, { toys, x: 112, ball: 72, rope: 96 }); E.setTod(tod); return pic(); }, a = shot([]), c = shot([k]); out[tod + k] = { ...box(a, c, 45), tone: window.RIGT.tone(K, tod === 'night', c, 112) }; }
    start(null, { toys: [] }); const d0 = bg(); start(null, { toys: ['tower'] }); out.dogBg = bg() === d0; start(null, { toys: [], sp: 0 }); const c0 = bg(); start(null, { toys: ['tower'], sp: 0 }); out.catBg = bg() === c0; window.RIGT.done(); return out;
  });
  const IN = { ball: [66, 78, 74, 90], wand: [80, 124, 78, 90], tower: [0, 60, 45, 83] };
  for (const tod of ['day', 'night']) for (const [k, [x0, x1, y0, y1]] of Object.entries(IN)) { const q = r[tod + k]; assert(q.n > 30 && q.x0 >= x0 && q.x1 <= x1 && q.y0 >= y0 && q.y1 <= y1, `${tod} ${k} ต้องเห็นในกรอบ ${[x0, x1, y0, y1]}: ${JSON.stringify(q)}`); assert(q.tone[1] > 30 && q.tone[0] === q.tone[1], `${tod} ${k} ต้องใช้ชุดสีของช่วงวันนั้นทุกพิกเซล ${q.tone}`); }
  assert.strictEqual(r.dogBg, true, 'ฉากหลังของหมาต้องไม่มีคอนโดแมว'); assert.strictEqual(r.catBg, false, 'ฉากหลังของแมวต้องมีคอนโดแมว');
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: ลูกเทนนิสอยู่ตรงไหนก็ดุนโดน วิ่งตามไปคาบโดน แล้วคาบกลับมาวาง · ไม่ออกนอกฉาก ลูกบอลไม่วาร์ป', async (b, base) => {
  const p = await fresh(b, base); await toyRig(p);
  const r = await p.evaluate(() => {
    const { E, K, T, start, run } = window.TOYT, out = [];
    for (const decor of [[], ['daruma']]) for (const ball of [8, 20, 34, 47, 48, 60, 72, 90, 110, 125]) for (const x of [0, 60, 110]) {
      start('ball', { ball, x, decor }); const o = { id: `ลูก ${ball} หมา ${x} ${decor}`, poses: new Set(), out: 0, warp: 0, kick: null, bite: null, far: 0 }; let px = K.ball.x, held = null, pv = 0;
      o.n = run(([k]) => { o.poses.add(k); if (E.cat.x < E.XMIN || E.cat.x > E.XMAX) o.out++; const h = K.held(), dx = Math.abs(K.ball.x - px);
        if (h && !held) o.bite = dx; if (!h && !held) o.warp = Math.max(o.warp, dx); if (!pv && K.ball.v) o.kick = Math.abs(px - (E.cat.x + (E.cat.dir > 0 ? 50 : -2))); o.far = Math.max(o.far, Math.abs(K.ball.x - ball)); px = K.ball.x; held = h; pv = K.ball.v; });
      o.poses = [...o.poses]; o.end = [Math.round(K.ball.x), K.ball.h, K.held()]; o.R = decor.length ? 125 : 136; out.push(o); }
    T.done(); return out;
  });
  assert.strictEqual(r.length, 60); let runs = 0;
  for (const o of r) { const at = o.id + ' ' + JSON.stringify(o); assert(o.n < 1600, 'เล่นไม่จบ ' + at); assert.strictEqual(o.out, 0, 'ออกนอกฉาก ' + at); assert(o.bite != null && o.bite <= 3, 'ต้องคาบโดนลูก ' + at); assert(o.warp <= 2.5, 'ลูกบอลวาร์ป ' + at);
    if (o.poses.some(k => /^run/.test(k))) { runs++; assert(o.kick <= 2, 'ต้องดุนโดนลูก ' + at); assert(o.far >= 28, 'ลูกต้องกลิ้งไปไกลพอให้วิ่งตาม ' + at); }
    assert(o.poses.some(k => /^fetch/.test(k)), 'ต้องคาบเดินกลับ ' + at); assert(o.end[0] >= 8 && o.end[0] <= o.R && o.end[1] === 0 && o.end[2] === null, 'จบแล้วลูกต้องอยู่บนพื้นในห้อง ' + at); }
  assert(runs >= 30, 'ส่วนใหญ่ต้องได้วิ่งตามลูก ' + runs); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: เชือกดึงอยู่ตรงไหนก็คาบโดน เหยียบแล้วงัด สะบัด แล้ววางบนพื้นในห้อง', async (b, base) => {
  const p = await fresh(b, base); await toyRig(p);
  const r = await p.evaluate(() => {
    const { E, K, T, start, run } = window.TOYT, out = [];
    for (const decor of [[], ['daruma']]) for (const rope of [30, 50, 70, 85, 100]) for (const x of [0, 60, 110]) { start('wand', { rope, x, decor }); const o = { id: `เชือก ${rope} หมา ${x} ${decor}`, poses: new Set(), out: 0, bite: null }; let px = K.rope.x, held = null;
      o.n = run(([k]) => { o.poses.add(k); if (E.cat.x < E.XMIN || E.cat.x > E.XMAX) o.out++; const h = K.held(); if (h && !held) o.bite = Math.abs(K.rope.x - px); px = K.rope.x; held = h; }); o.poses = [...o.poses]; o.end = [K.rope.x, K.rope.h, K.held()]; o.R = decor.length ? 125 : 136; out.push(o); }
    T.done(); return out;
  });
  assert.strictEqual(r.length, 30);
  for (const o of r) { const at = o.id + ' ' + JSON.stringify(o); assert(o.n < 1600, 'เล่นไม่จบ ' + at); assert.strictEqual(o.out, 0, at); assert(o.bite != null && o.bite <= 3, 'ต้องคาบโดนเชือก ' + at); for (const k of ['bow', 'tug', 'shake']) assert(o.poses.some(q => q.startsWith(k)), 'ขาดท่า ' + k + ' ' + at); assert(o.end[0] >= 8 && o.end[0] <= o.R && o.end[1] === 0 && o.end[2] === null, 'จบแล้วเชือกต้องอยู่บนพื้นในห้อง ' + at); }
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: เข้าบ้านหมาแล้วโผล่หน้าออกมา ระหว่างมุดไม่มีส่วนใดทะลุผนังบ้าน · ในบ้านลูบได้ หลับได้ ยกไม่ได้ · เหตุการณ์ในแอปที่ต้องใช้ทั้งตัวเดินออกมาก่อน', async (b, base) => {
  const p = await fresh(b, base); await toyRig(p);
  const r = await p.evaluate(() => {
    const { E, T, start, run, pic } = window.TOYT, out = { poses: [], leak: 0, clips: 0 }, pose = () => E.catPose()[0], note = k => { if (out.poses[out.poses.length - 1] !== k) out.poses.push(k); };
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); start('tower', { x: 30 }); let n = 0; run(([k]) => { note(k); const q = E.cat.sq && E.cat.sq[E.cat.sqI]; if (E.cat.mode === 'play' && q && q.clip && n++ % 5 === 0) { out.clips++; const a = pic(), x = E.cat.x; E.cat.x = 112; const mode = E.cat.sq; E.cat.sq = [{ ...q, clip: 0, shade: null, k: 'sit', f: 0 }]; const i = E.cat.sqI; E.cat.sqI = 0; const c = pic(); Object.assign(E.cat, { x, sq: mode, sqI: i });
      a.forEach((v, j) => { const X = j % 160, Y = Math.floor(j / 160); if (v !== c[j] && X < 100 && Y > 46 && (X < 14 || X > 41 || Y < 53 || Y > 78)) out.leak++; }); } });
    out.on = [E.cat.on, E.cat.ey, pose(), E.liftable()];
    const h = E.headAt(); PixelCat.poke(E.zoneAt(28, 74), 28, 74); out.zone = E.zoneAt(28, 74); out.pet = pose();
    Object.assign(E.cat, { mode: 'curl', t: 0, dur: 1e9 }); out.sleep = pose(); PixelCat.act('yawn', 900); out.stay = [E.cat.on, pose()];
    Object.assign(E.cat, { mode: 'sit', t: 0, dur: 1e9 }); PixelCat.act('eat', 900); out.eat0 = pose(); for (let i = 0; i < 200 && E.cat.mode === 'play'; i++) E.step(25); out.eat = [E.cat.on, E.cat.ey, pose()];
    start('tower', { x: 30 }); run(); PixelCat.toys([]); out.gone = [E.cat.on, E.cat.ey, pose()];
    start('tower', { x: 30 }); run(); T.at(2); start(null, { x: 4 }); Object.assign(E.cat, { on: 'tower', ey: 5 }); pic({ sp: 0 }); out.cat = [E.cat.on, E.cat.ey, pose()];
    out.h = h.y; T.done(); return out;
  });
  const first = k => r.poses.indexOf(k); assert(first('rear') > 0 && first('den') > first('rear'), 'ต้องหันหลังมุดเข้าแล้วโผล่หน้า: ' + r.poses.join(' '));
  assert(r.clips > 8, 'ต้องตรวจช่วงมุดหลายภาพ ' + r.clips); assert.strictEqual(r.leak, 0, 'มีส่วนของหมาทะลุผนังบ้าน');
  assert.deepStrictEqual(r.on, ['tower', 5, 'den', false]); assert.deepStrictEqual([r.zone, r.pet], ['head', 'denHi']); assert.strictEqual(r.sleep, 'denZ'); assert.strictEqual(r.stay[0], 'tower');
  assert.strictEqual(r.eat0, 'den', 'ต้องเริ่มเดินออกจากในบ้าน'); assert.deepStrictEqual(r.eat, [null, 0, 'eat'], 'ออกจากบ้านแล้วค่อยกิน');
  assert.deepStrictEqual(r.gone, [null, 0, 'sit'], 'ของเล่นหายไประหว่างอยู่ในบ้าน'); assert.deepStrictEqual(r.cat, [null, 0, 'sit'], 'สลับเป็นแมวต้องไม่ค้างในบ้าน');
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: ถูกอุ้มระหว่างคาบของ ของตกลงพื้นตรงนั้น ไม่หายไม่ลอยค้าง', async (b, base) => {
  const p = await fresh(b, base); await toyRig(p);
  const r = await p.evaluate(() => {
    const { E, K, T, start } = window.TOYT, out = {}; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const [k, S] of [['ball', K.ball], ['wand', K.rope]]) { start(k, { ball: 60, rope: 80, x: 20 }); const want = k === 'ball' ? /^fetch/ : /^shake/; for (let i = 0; i < 1600 && !want.test(E.catPose()[0]); i++) { E.step(25); K.key(); } for (let i = 0; i < 8; i++) { E.step(25); K.key(); }
      const o = out[k] = { held: K.held(), h: S.h, x: S.x }; E.carryStart(E.cat.x + 24, 70); o.after = K.held(); let top = 0; for (let i = 0; i < 40; i++) { E.step(25); K.key(); if (i > 20) top = Math.max(top, S.h); } o.end = [S.h, Math.abs(S.x - o.x) <= 1, top]; E.carryDrop(); for (let i = 0; i < 80 && E.carry(); i++) E.carryStep(16); }
    T.done(); return out;
  });
  for (const k of ['ball', 'wand']) { assert.strictEqual(r[k].held, k); assert(r[k].h > 5, 'ต้องคาบลอยจากพื้น ' + JSON.stringify(r[k])); assert.strictEqual(r[k].after, null); assert.deepStrictEqual(r[k].end, [0, true, 0], k + ' ต้องตกลงพื้นตรงที่ปล่อย ' + JSON.stringify(r[k])); }
  assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือของที่เจ้าของอนุมัติ 2026-12-23: ลูกเทนนิส เชือกดึง บ้านหมา ถังไม้ หน้าต่างอาบน้ำ วาดบนผืนผ้าใบเปล่า (ไม่ขึ้นกับฉากห้อง) · หน้าต่างอาบน้ำ (wash) เห็นหน้าชิบะรุ่นนุ่มที่อนุมัติ 2026-12-25
const SHIBA_PROP = { 'ball-light': '40f12be2ce', 'wand-light': '62ce110769', 'tower-light': '7bbcf06e3f', 'ball-dark': 'ade5b03651', 'wand-dark': '576a3a8138', 'tower-dark': '01de9f4a5c', 'tub-light': 'b91fd71f7c', 'tub-dark': 'c32978f946', 'soak-light': 'a9b54d4ed4', 'soak-dark': '1a9386dd69', 'wash-start': '700756bb24', 'wash-end': '1f5cb0b76f' };
test('ชิบะ: ของเล่น 3 ชิ้นและถังไม้ (ตัวของ ไม่รวมฉาก) ตรงกับที่เจ้าของอนุมัติทุกพิกเซล กลางวันและกลางคืน', async (b, base) => {
  const p = await fresh(b, base); await toyRig(p);
  const pics = await p.evaluate(() => {
    const { E, K, T, start } = window.TOYT, out = {}, shot = f => { const v = document.createElement('canvas'); v.width = 160; v.height = 90; f(v.getContext('2d')); return Array.from(v.getContext('2d').getImageData(0, 0, 160, 90).data).join(); };
    for (const sk of ['light', 'dark']) { for (const k of ['ball', 'wand', 'tower']) { start(null, { toys: [k], ball: 72, rope: 96, x: 20 }); K.ball.roll = 0; K.rope.d = 1; out[k + '-' + sk] = shot(c => { K.back(c, sk, {}); K.front(c, sk, {}); }); } }
    // ถังไม้ (เจ้าของอนุมัติ 2026-12-23): ว่าง · มีหมาแช่ · หน้าต่างอาบน้ำตอนเริ่มและตอนโปะผ้าแล้ว (ปิดแอนิเมชัน = ภาพนิ่งตอนจบ)
    PixelCat.toys([]); T.at(2, 'onsen', { stage: 2 }); E.setPlaying(false); for (const on of [false, true]) { if (on) PixelCat.bathGo(true); for (const sk of ['light', 'dark']) out[(on ? 'soak-' : 'tub-') + sk] = shot(c => { K.back(c, sk, {}); K.front(c, sk, {}); }); }
    const cv = document.createElement('canvas'), W = PixelCat.wash(cv, { sp: 2, coat: 'aka', dust: 9 }), px = () => Array.from(cv.getContext('2d').getImageData(0, 0, 48, 48).data).join(); out['wash-start'] = px(); for (let i = 0; i < 9; i++) cv.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); W.towel(); out['wash-end'] = px();
    E.setPlaying(true); T.done(); return out; });
  const now = Object.fromEntries(Object.entries(pics).map(([k, s]) => [k, require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 10)]));
  const skip = WAIT.includes('bath') ? /^wash/ : /^$/, keep = o => Object.fromEntries(Object.entries(o).filter(([k]) => !skip.test(k))); // หน้าต่างอาบน้ำเห็นหน้าหมา
  assert.deepStrictEqual(keep(now), keep(SHIBA_PROP), 'ภาพของที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SHIBA_PROP: ' + JSON.stringify(now)); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: ออนเซ็นมีถังไม้น้ำอุ่น เดินจากตรงไหนก็กระโดดลงถังได้ ถอดชุดไว้ในตะกร้า ผ้าบนหัว · ในถังลูบได้ ยกไม่ได้ · แช่ไม่นานก็ขึ้นเอง สะบัดน้ำ ใส่ชุดคืน · แมวไม่มีถัง', async (b, base) => {
  const p = await fresh(b, base); await toyRig(p);
  const r = await p.evaluate(() => {
    const { E, K, T, pic, box } = window.TOYT, out = { go: [] }, fix = () => { E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); }, pose = () => E.catPose()[0], see = o => pic({ place: 'onsen', ...o });
    const at = (x, o = {}) => { T.at(o.sp ?? 2, 'onsen', { stage: 2, ...o }); fix(); E.setPlaying(false); Object.assign(E.cat, { x, mode: 'sit', dur: 1e9 }); }, tick = (n, f) => { E.setPlaying(true); let i = 0; for (; i < n; i++) { E.step(20); K.key({ P: true, t: i * 20 }); if (f && f(i) === false) break; } E.setPlaying(false); return i; };
    // ถังอยู่ในฉากของหมาเท่านั้น: เทียบภาพที่หมา/แมวยืนไกลถัง กับฉากหลังล้วน
    at(0); const dog = see(); at(0, { sp: 0 }); const cat = see({ sp: 0 }); out.tub = box(dog, cat, 60); out.night = (() => { at(0); E.setTod('night'); const a = see(); E.setTod('day'); const m = L => { let s = 0; for (let y = 70; y < 83; y++) for (let x = 88; x < 124; x++) { const v = L[y * 160 + x]; s += (v >> 16) + (v >> 8 & 255) + (v & 255); } return s; }; return m(a) / m(dog); })();
    out.catBath = (() => { at(40, { sp: 0 }); return PixelCat.bathGo(); })(); T.at(2, 'room'); out.room = PixelCat.bathGo();
    for (const x of [-2, 20, 46, 70, 82, 95, 114]) { at(x, { acc: 'straw,hanten' }); const o = { x, poses: [], low: 99, out: 0 }; o.ok = PixelCat.bathGo(); let pu = 0; o.n = tick(1500, () => { const k = pose(); if (o.poses[o.poses.length - 1] !== k) o.poses.push(k); if (E.cat.x < E.XMIN || E.cat.x > E.XMAX) o.out++; const q = E.cat.sq && E.cat.sq[E.cat.sqI]; if (E.cat.mode === 'play' && /^run/.test(q.k)) { const u = E.cat.t / q.d; if (pu < .5 && u >= .5) o.low = E.cat.ey; pu = u; } return !(E.cat.on === 'tub' && E.cat.mode === 'sit'); }); o.end = [E.cat.on, E.cat.x, E.cat.ey, pose()]; out.go.push(o); }
    // ในถัง: ชุดที่ใส่ไม่อยู่บนตัว (ภาพต่างจากไม่ใส่เฉพาะที่ตะกร้า) · วาดหน้าใหม่แล้วยังอยู่ในถัง
    at(20); PixelCat.bathGo(true); out.now = [E.cat.on, E.cat.x, pose()]; const a = see({ acc: 'none' }), c = see({ acc: 'straw,scarf,hanten' }); out.bare = box(a, c); out.stay = E.cat.on;
    out.lift = E.liftable(); out.zone = E.zoneAt(106, 56); PixelCat.poke('head', 106, 56); out.pet = pose(); Object.assign(E.cat, { mode: 'curl', t: 0, dur: 1e9 }); out.nap = pose();
    Object.assign(E.cat, { mode: 'sit', t: 0, dur: 1e9 }); PixelCat.act('eat', 900); const seen = []; tick(400, () => { seen.push(pose()); return E.cat.mode === 'play'; }); out.eat = [E.cat.on, E.cat.ey, pose(), seen.includes('groomLeg')];
    at(20); PixelCat.bathGo(true); out.mins = tick(6000, () => !!E.cat.on) * 20 / 6e4; out.left = E.cat.on;
    at(20); PixelCat.bathGo(true); pic({ place: 'garden' }); out.moved = [E.cat.on, E.cat.ey]; E.setPlaying(true); T.done(); return out;
  });
  assert(r.tub.n > 300 && r.tub.x0 >= 0 && r.tub.x1 <= 130 && r.tub.y1 <= 88, 'ต้องเห็นถัง ' + JSON.stringify(r.tub)); assert(r.night < .75, 'กลางคืนถังต้องมืดลง ' + r.night); assert.deepStrictEqual([r.catBath, r.room], [false, false], 'แมวและที่อื่นไม่มีถัง');
  for (const o of r.go) { const at = JSON.stringify(o); assert(o.ok && o.n < 1500, 'ต้องไปถึงถัง ' + at); assert.strictEqual(o.out, 0, at); assert.deepStrictEqual(o.end, ['tub', 82, 17, 'bath'], at); assert(o.poses.some(k => /^run/.test(k)), 'ต้องกระโดดลง ' + at); assert(o.low >= 18, 'ตอนข้ามขอบถัง เท้าต้องอยู่เหนือขอบ ' + at); }
  assert.deepStrictEqual(r.now, ['tub', 82, 'bath']); assert.strictEqual(r.stay, 'tub', 'วาดหน้าใหม่แล้วต้องยังแช่อยู่'); assert(r.bare.n > 40 && r.bare.x1 < 84 && r.bare.y0 > 72, 'ชุดต้องอยู่ในตะกร้าข้างถัง ไม่อยู่บนตัว ' + JSON.stringify(r.bare));
  assert.deepStrictEqual([r.lift, r.zone, r.pet, r.nap], [false, 'head', 'denHi', 'bathZ']); assert.deepStrictEqual(r.eat, [null, 0, 'eat', true], 'ต้องขึ้นจากถังและสะบัดน้ำก่อนกิน');
  assert(r.left === null && r.mins < 1.2, 'แช่แล้วต้องขึ้นเอง ' + r.mins + ' นาที'); assert.deepStrictEqual(r.moved, [null, 0], 'ย้ายที่แล้วต้องไม่ค้างในถัง'); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: หน้าต่างอาบน้ำ ลากนิ้วถูฝุ่นเป็นฟองทีละจุด หน้าจอไม่เลื่อนตาม ฝุ่นไม่บังหน้า · ถูหมดแล้วค่อยโปะผ้าได้ · ถูค้างไว้กลับมาต่อได้ ใช้คีย์บอร์ดได้', async (b, base) => {
  const ctx = await b.newContext({ viewport: { width: 820, height: 1100 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await fresh({ newContext: () => ctx }, base);
  const set = (coat, dust, gone) => p.evaluate(([coat, dust, gone]) => { document.querySelectorAll('#wcv').forEach(v => v.remove()); const cv = document.createElement('canvas'); cv.id = 'wcv'; cv.style.cssText = 'position:absolute;left:100px;top:200px;width:480px;height:480px;z-index:99;background:#f5e9d8'; document.body.style.minHeight = '3000px'; document.body.append(cv);
    window.WL = { left: [], gone: [], done: 0 }; window.W = PixelCat.wash(cv, { sp: 2, coat, dust, gone, onRub: (g, l) => { window.WL.left.push(l); window.WL.gone = g; } }); const eye = PixelCat.frame('bath', 0, 'light', coat, 'none', 2).flatMap((r, y) => r.flatMap((v, x) => v === '#3b2b25' ? [[x, y - 12]] : []));
    const P = window.W.points(); return { P, eye: P.filter(([x, y]) => eye.some(([u, v]) => Math.abs(u - x) < 2 && Math.abs(v - y) < 2)).length, left: window.W.left() }; }, [coat, dust, gone]);
  for (const c of ['aka', 'kuro', 'goma', 'shiro']) for (const n of [5, 9, 14]) { const q = await set(c, n, []); assert.strictEqual(q.P.length, n, `${c} ฝุ่น ${n} จุดต้องครบ`); assert.strictEqual(q.eye, 0, c + ' ฝุ่นบังตาหรือจมูก'); assert(q.P.every(([, y]) => y >= 0 && y < 30), 'ฝุ่นต้องอยู่เหนือขอบถัง'); }
  const { P } = await set('aka', 9, []), cdp = await ctx.newCDPSession(p), xy = ([x, y]) => [{ x: 100 + x * 10 + 5, y: 200 + y * 10 + 5 }], send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  assert.strictEqual(await p.evaluate(() => window.W.towel()), false, 'ยังมีฝุ่น โปะผ้าไม่ได้');
  await send('touchStart', xy(P[0])); const [f] = xy(P[0]); await send('touchMove', [{ x: f.x + 2, y: f.y + 3 }]); for (const q of P.slice(1, 5)) await send('touchMove', xy(q)); await snap(p, 'suds', { animations: true }); await send('touchEnd', []);
  const mid = await p.evaluate(() => ({ ...window.WL, now: window.W.left(), y: scrollY })); assert(mid.now <= 4 && mid.now > 0, 'ลากผ่าน 5 จุดต้องหายไปราว 5 ' + JSON.stringify(mid)); assert.strictEqual(mid.y, 0, 'หน้าจอต้องไม่เลื่อนตามนิ้ว');
  const again = await set('aka', 9, mid.gone); assert.strictEqual(again.left, mid.now, 'กลับมาต่อแล้วจุดที่ถูไปต้องไม่กลับมา');
  await p.locator('#wcv').focus(); for (let i = 0; i < mid.now; i++) await p.keyboard.press('Enter'); assert.strictEqual(await p.evaluate(() => window.W.left()), 0, 'กด Enter ถูทีละจุดได้');
  assert.strictEqual(await p.evaluate(() => window.W.towel(() => { window.WL.done++; })), true); await p.waitForFunction(() => window.WL.done > 0, null, { timeout: 6000 }); await snap(p, 'towel', { animations: true });
  assert.strictEqual(await p.evaluate(() => window.W.towel()), false, 'โปะผ้าได้ครั้งเดียว'); await p.waitForTimeout(300); assert.strictEqual(await p.evaluate(() => window.WL.done), 1);
  assert.deepStrictEqual(p.errors, []); await ctx.close();
});

// ลายนิ้วมือรูปอาหารหมาที่เจ้าของอนุมัติ 2026-12-23 (ตารางใน js/foodart.js และสีที่ใช้)
const SHIBA_FOOD = { dudon: 'cf57613c2b', dsushi: '4745f13a1a', dimo: '2a4fdc6ba5', dfish: '53e3afbde4', dmilk: '749eabe40b', dpudding: 'a072908649', dice: '516278e3dc', dtreat: '0585514395', ddry: '923aabd707' };
test('ชิบะ: เมนูหมา 26 ชนิด รหัส ราคา และผลเท่าเมนูแมว · เปลี่ยน 13 ชนิดตามที่เจ้าของเลือก ไม่มีต้นหอม ปลาดิบ ก้าง หรือคำว่าของแมว · รูปครบ 32×32 · แอปยังแสดงเมนูเดิม', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const D = FOOD.map(f => foodFor(f, 2)), bad = [], rgb = ch => [1, 3, 5].map(i => parseInt(FPAL[ch].slice(i, i + 2), 16)), green = k => FOODART[k].join('').split('').filter(ch => { if (ch === '.') return false; const [r, g, b] = rgb(ch); return g > r + 15 && g > b + 15; }).length;
    D.forEach((d, i) => { const f = FOOD[i]; for (const k of ['k', 'e', 'b', 'h', 'me', 'map', 'src', 'c', 'fresh', 'warm', 'from']) if (d[k] !== f[k]) bad.push(d.k + ' ' + k + ' ไม่เท่าเมนูแมว'); const a = FOODART[d.art || d.k]; if (!a) return bad.push(d.k + ' ไม่มีรูป'); if (a.length !== 32 || a.some(q => q.length !== 32)) bad.push(d.k + ' รูปไม่ใช่ 32×32'); a.join('').split('').forEach(ch => { if (ch !== '.' && !FPAL[ch]) bad.push(d.k + ' ไม่มีสี ' + ch); }); });
    const draw = (k, sp) => { const c = document.createElement('canvas'); c.width = c.height = 32; c.dataset.food = k; if (sp) c.dataset.sp = sp; foodDraw(c); return Array.from(c.getContext('2d').getImageData(0, 0, 32, 32).data).join(); };
    return { bad, n: D.length, changed: D.filter((d, i) => d.n !== FOOD[i].n).map(d => d.k).sort(), names: D.map(d => d.n), text: D.map(d => [d.n, d.jp, d.mjp].join(' ')), green: [green('dudon'), green('udon')], raw: [...'αβγ>=@A'].filter(ch => FOODART.dsushi.join('').includes(ch)), cat: FOOD.every(f => JSON.stringify(foodFor(f, 0)) === JSON.stringify(f)), pics: D.filter(d => draw(d.k, 2) !== draw(d.k)).map(d => d.k).sort(), art: Object.fromEntries([...new Set(Object.values(FOOD_SP[2]).map(v => v.art).filter(Boolean))].map(k => [k, FOODART[k].map(q => [...q].map(ch => FPAL[ch] || '-').join()).join('/')])) };
  });
  assert.deepStrictEqual(r.bad, []); assert.strictEqual(r.n, 26); assert.deepStrictEqual(r.changed, ['dango', 'dry', 'ffish', 'fish', 'fudon', 'ice', 'kmilk', 'milk', 'pudding', 'sand', 'sushi', 'treat', 'udon']);
  assert.strictEqual(new Set(r.names).size, 26, 'ชื่อในเมนูหมาต้องไม่ซ้ำ'); assert.deepStrictEqual(r.text.filter(t => /แมว|ねこ(?!まんま)/.test(t)), [], 'เมนูหมาต้องไม่มีคำว่าของแมว'); // ねこまんま = ชื่อเมนูข้าวโรยปลาโอ
  assert.strictEqual(r.green[0], 0, 'อุด้งของหมาต้องไม่มีต้นหอม'); assert(r.green[1] > 3, 'ตัวตรวจสีเขียวต้องเจอต้นหอมในอุด้งของแมว'); assert.deepStrictEqual(r.raw, [], 'ซูชิของหมาต้องไม่มีสีปลาดิบ');
  const now = Object.fromEntries(Object.entries(r.art).map(([k, s]) => [k, require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 10)])); assert.deepStrictEqual(now, SHIBA_FOOD, 'รูปอาหารที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SHIBA_FOOD: ' + JSON.stringify(now));
  assert.strictEqual(r.cat, true, 'เมนูแมวต้องไม่เปลี่ยน'); assert.deepStrictEqual(r.pics, r.changed.filter(k => k !== 'sand'), 'รูปต้องเปลี่ยนเฉพาะชนิดที่เปลี่ยนของ');
  await p.evaluate(() => { M.pet.sp = 2; M.pet.food = { milk: 1, udon: 1 }; saveM(); render(); feedOpen(); }); const t = await p.getByTestId('feed-dialog').innerText(); assert(t.includes('นมอุ่นๆ') && t.includes('อุด้งร้อน') && !t.includes('สำหรับหมา'), 'แอปต้องยังแสดงเมนูเดิมจนกว่าเจ้าของสั่งระยะ 3');
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: แอปยังไม่เปิดให้ผู้ใช้เห็น คนที่เลี้ยงหมายังเห็นอิโมจิเดิม (เปิดเมื่อเจ้าของสั่งระยะ 3)', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => { M.pet.sp = 2; saveM(); render(); });
  assert.strictEqual(await p.locator('#petcv').count(), 0, 'หน้าแรกของคนเลี้ยงหมาต้องยังไม่มีผืนผ้าใบพิกเซล');
  await p.getByText('🐶').first().waitFor();
  assert.deepStrictEqual(p.errors, []);
});

// ---------- กระต่าย (js/pixelrabbit.js · M.pet.sp = 1) ----------
test('กระต่าย: ท่าเฉียง (เจ้าของ 2026-12-30 "ท่าเฉียงลงซ้ายขวาขาหน้าแปลกๆ และท่าเฉียงขึ้น ช่วงตัวแปลกมาก"): เฉียงลงเห็นขาหน้าครบสองข้าง มีแขนสีขนเหนืออุ้งเท้า ไม่กลืนกับอก · เฉียงขึ้นหัวเห็นเต็มใบ ตัวไม่ทับหัว สะโพกโผล่ทางหาง', async (b, base) => {
  const p = await fresh(b, base), r = await p.evaluate(() => { const X = PixelCat._t.speciesOf(1), out = [];
    for (const [k, f] of [...X.dur.walkSR.map((_, f) => ['walkSR', f]), ['standSR', 0], ...X.dur.walkNR.map((_, f) => ['walkNR', f]), ['standNR', 0]]) { PixelCat._t.frame(k, f, 'light', X.coat, 'none', null, 1); const L = X.poses[k](f).parts, top = (x, y) => L.reduce((a, q) => q.sdf(x + .5, y + .5) < 0 && (!a || q.z > a.z) ? q : a, null), o = { id: k + ' ' + f, fore: L.filter(q => q.name === 'fore').map(() => ({ arm: 0, paw: 0, x0: 99, x1: -1 })), head: 0, seen: 0, rump: 0 }, F = L.filter(q => q.name === 'fore'), H = L.find(q => /^head/.test(q.name));
      let hx = 99; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const t = top(x, y); if (!t) continue; if (H.sdf(x + .5, y + .5) < 0) { o.head++; if (t === H) { o.seen++; if (y > H.at[1]) hx = Math.min(hx, x) } } const i = F.indexOf(t); if (i >= 0) { const q = o.fore[i]; if (t.mat(x + .5, y + .5) === 'rbArm') q.arm++; else { q.paw++; q.x0 = Math.min(q.x0, x); q.x1 = Math.max(q.x1, x) } } }
      for (let y = 0; y < 48; y++) for (let x = 0; x < hx - 1; x++) if (top(x, y) && ['skin', 'hind', 'tail'].includes(top(x, y).name)) o.rump++; out.push(o) } return out });
  assert.strictEqual(r.length, 18); for (const q of r) { const J = JSON.stringify(q); assert(q.seen >= q.head * .97, 'หัวถูกบัง ' + J); assert(q.rump > 40, 'ไม่เห็นสะโพก ' + J);
    if (/SR/.test(q.id)) { assert.strictEqual(q.fore.length, 2, J); const [n, f] = q.fore; assert(n.arm >= 4 && f.arm >= 2 && n.paw >= 12 && f.paw >= 12, 'ขาหน้าเห็นไม่ครบสองข้าง ' + J) } }
  assert.deepStrictEqual(p.errors, []);
});

// eyes nose = กลางตาสองข้างและจมูกเลื่อนจากกลางหัวไปทางที่เดินกี่ช่อง · edge = ตาไกลห่างขอบหัว · cheeks = แก้มแดงที่อยู่เลยตาใกล้ไปทางที่เดิน · เท้าหลังของเฉียงขึ้น [ใกล้, ไกล]: seen พิกเซลที่เห็น size กว้างกับสูงก่อนถูกบัง gap ช่องว่างระหว่างเท้า fur ขาส่วนที่เป็นสีขน shin แข้งสีขนที่พ้นตัวก่อนถึงเท้า (แถว) box เส้นขอบของขาที่ขีดอยู่กลางตัว
test('กระต่าย: ท่าเฉียงรอบสาม (เจ้าของ 2026-12-31 "ท่าเฉียงลงซ้ายขวาแปลกทั้งหน้ากระต่าย ขาหลังที่ขนาดไม่เท่ากันและขาหลังที่ดูติดกัน" "ขาหลังตอนเฉียงขึ้นซ้ายและขวา ยังเหมือนเอามาแปะอยู่"): เฉียงลงทั้งหน้าหันไปทางที่เดิน · เฉียงขึ้นเท้าหลังสองข้างเท่ากันมีช่องว่างคั่น เป็นขาสีขนต่อจากสะโพก ไม่มีเส้นล้อมเป็นกล่อง', async (b, base) => {
  const p = await fresh(b, base), r = await p.evaluate(() => { const T = PixelCat._t, X = T.speciesOf(1), out = [], L8 = k => X.dur[k].map((_, f) => [k, f]), P = (x, y) => [x + .5, y + .5];
    for (const [k, f] of [...L8('walkSR'), ...L8('walkNR'), ['standSR', 0], ['standNR', 0], ['standHR', 0]]) { T.frame(k, f, 'light', X.coat, 'none', null, 1); const q = X.poses[k](f), L = q.parts, H = L.find(v => /^head/.test(v.name)), skin = L.find(v => v.name === 'skin'), hind = L.filter(v => v.name === 'hind'), top = (x, y) => L.reduce((a, v) => v.sdf(...P(x, y)) < 0 && (!a || v.z > a.z) ? v : a, null), o = { id: k + ' ' + f };
      if (!/N/.test(k)) { const xs = g => q.decals.filter(d => d[3] === g).map(d => d[0] + .5), avg = v => v.reduce((a, x) => a + x, 0) / v.length, y = q.decals.find(d => d[3] === 'e1')[1]; let l = 99, r = -1; for (let x = 0; x < 48; x++) if (H.sdf(...P(x, y + 1)) < 0) { l = Math.min(l, x); r = Math.max(r, x + 1) } const c = (l + r) / 2, e = [...xs('e-1'), ...xs('e1')]; Object.assign(o, { eyes: avg(e) - c, nose: avg(xs('n')) - c, edge: r - Math.max(...e), cheeks: q.decals.filter(d => d[2] === '#f6a39d' && d[0] > Math.min(...e)).length, blush: q.decals.filter(d => d[2] === '#f6a39d').length }) }
      else { const box = () => ({ n: 0, x0: 99, x1: -1, y0: 99, y1: -1, xs: {} }), add = (g, x, y) => { g.n++; g.x0 = Math.min(g.x0, x); g.x1 = Math.max(g.x1, x); g.y0 = Math.min(g.y0, y); g.y1 = Math.max(g.y1, y); (g.xs[y] ||= [99, -1]); g.xs[y] = [Math.min(g.xs[y][0], x), Math.max(g.xs[y][1], x)] }, seen = hind.map(box), full = hind.map(box), shin = hind.map(() => new Set()); o.fur = hind.map(() => 0); o.box = hind.map(() => 0);
        for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const t = top(x, y); hind.forEach((v, i) => { const d = v.sdf(...P(x, y)), foot = v.mat(...P(x, y)) === 'rbFoot'; if (d < 0 && foot) add(full[i], x, y); if (t !== v) return; if (foot) add(seen[i], x, y); else { o.fur[i]++; if (skin.sdf(...P(x, y)) > 0) shin[i].add(y) } if (d > -1 && skin.sdf(...P(x, y)) < -1.5 && v.contour(...P(x, y)) !== false) o.box[i]++ }) }
        o.shin = shin.map(s => s.size); o.seen = seen.map(g => g.n); o.size = full.map(g => [g.x1 - g.x0 + 1, g.y1 - g.y0 + 1]); if (hind.length === 2) o.gap = Math.min(99, ...Object.keys(seen[1].xs).filter(y => seen[0].xs[y]).map(y => seen[0].xs[y][0] - seen[1].xs[y][1] - 1)) }
      out.push(o) } return out });
  assert.strictEqual(r.length, 19); for (const q of r) { const J = JSON.stringify(q);
    if (!/N/.test(q.id)) { assert(q.eyes >= 2.5 && q.nose >= 3 && q.edge >= 1.5 && q.cheeks === 0 && q.blush === 6, 'หน้าไม่ได้หันไปทางที่เดินทั้งหน้า ' + J); continue }
    assert.strictEqual(q.seen.length, 2, 'ไม่เห็นขาหลังครบสองข้าง ' + J); const [n, f] = q.seen; assert(q.size[0].every((v, i) => Math.abs(v - q.size[1][i]) <= 1) && Math.min(n, f) >= Math.max(n, f) * .65, 'เท้าหลังสองข้างไม่เท่ากัน ' + J); assert(q.gap >= 2, 'เท้าหลังสองข้างติดกัน ' + J);
    if (/walkNR [1-5]/.test(q.id)) assert(Math.min(...q.shin) >= 4, 'ไม่เห็นแข้งก่อนถึงเท้า เท้าเหมือนวางแปะใต้ตัว ' + J);
    assert(Math.min(...q.fur) >= 40, 'ขาหลังไม่มีขาสีขนต่อจากตัว ' + J); assert(Math.max(...q.box) <= 6, 'มีเส้นล้อมขาหลังเป็นกล่อง ' + J) }
  assert.deepStrictEqual(p.errors, []);
});

// เท้า = กลุ่มพิกเซลอุ้งเท้าที่เห็นในภาพ แยกตามชิ้น เรียงซ้ายไปขวา · ขนาดเทียบกับท่าที่เจ้าของผ่านแล้วในภาพเดียวกันของจังหวะกระโดด: เฉียงลงเทียบมุมข้าง (walkR) เฉียงขึ้นเทียบมุมหลัง (walkN) · line = ความสว่าง [เท้าใกล้, เส้นคั่น, เท้าไกล] ทุกแถวที่เท้าหน้าสองข้างชนกัน · gap = ช่องระหว่างเท้าหลังกับเท้าหน้า air = พื้นหลังที่ลอดใต้ท้องในช่องนั้นสามแถวล่าง · off = กลางตัวห่างจากกึ่งกลางของเท้าทั้งหมด · plant = ตำแหน่งในฉากของปลายเท้าหลังตอนถีบ และปลายเท้าหน้าตอนลง · front = เท้าหน้าของเฉียงขึ้น [พิกเซล, ห่างจากกลางหัวไปทางที่เดิน] · low = แถวล่างสุดของ [เท้าหลัง, เท้าหน้า] ทั้งสองท่า · tail = พิกเซลหางที่เห็น
test('กระต่าย: ขาท่าเฉียงรอบสี่ (เจ้าของ 2027-01-01 "ขาหลังและขาหน้าแปลกมาก ช่วยปรับให้สมดุลละก็น่ารักที" "ตอนกระโดดขาเล็กไป"): เท้าหลังใหญ่เท่าท่าข้างและท่าหลังที่ผ่านแล้วทุกภาพ · เฉียงลงเห็นเท้าหลังยาวข้างเดียว เว้นช่องใต้ท้อง แล้วเท้าหน้าคู่เล็กเท่ากันชิดกันมีเส้นคั่น ตัวอยู่กลางระหว่างเท้า · เฉียงขึ้นเห็นขาหน้าใต้ครึ่งหน้าของหัว · เท้าที่แตะพื้นอยู่ที่พื้นและไม่ไถล · เห็นหาง', async (b, base) => {
  const p = await fresh(b, base), r = await p.evaluate(() => { const T = PixelCat._t, X = T.speciesOf(1), lum = h => [1, 3, 5].reduce((s, i, j) => s + parseInt(h.slice(i, i + 2), 16) * [.2126, .7152, .0722][j], 0);
    const pic = (k, f) => { const g = T.frame(k, f, 'light', X.coat, 'none', null, 1), L = X.poses[k](f).parts, own = [], seen = new Set(), feet = []; let sx = 0, n = 0, tail = 0;
      for (let y = .5; y < 48; y++) for (let x = .5; x < 48; x++) { const i = L.reduce((a, v, j) => v.sdf(x, y) < 0 && (a < 0 || v.z > L[a].z) ? j : a, -1); if (i >= 0 && L[i].mat(x, y) === 'rbTail') tail++; own.push(i < 0 ? -2 : L[i].mat(x, y) === 'rbFoot' ? i : -1); if (i >= 0) { sx += x; n++ } }
      own.forEach((o, s) => { if (o < 0 || seen.has(s)) return; const m = [], q = [s]; seen.add(s); while (q.length) { const c = q.pop(), x = c % 48; m.push([x, (c - x) / 48]); for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const e = c + i + j * 48; if (x + i >= 0 && x + i < 48 && own[e] === o && !seen.has(e)) { seen.add(e); q.push(e) } } }
        const xs = m.map(v => v[0]); if (m.length > 2) feet.push({ name: L[o].name, n: m.length, x0: Math.min(...xs), x1: Math.max(...xs), y1: Math.max(...m.map(v => v[1])), len: 1 + Math.max(...m.flatMap(a => m.map(c => Math.hypot(a[0] - c[0], a[1] - c[1])))), m }) });
      return { g, own, tail, head: L.find(q => /^head/.test(q.name)).at[0], feet: feet.sort((a, c) => a.x0 - c.x0), mid: sx / n } };
    const H = X.gait.walk.hop, at = i => H[i].a ?? X.gait.walk.len - H[i].z, on = z => H.map((q, i) => i).filter(i => H[i][z] != null), plant = ['walkSR', 'walkNR'].map(k => [on('a').map(i => at(i) + Math.max(...pic(k, i).feet.filter(q => q.name !== 'fore').map(q => q.x1))), on('z').map(i => at(i) + (pic(k, i).feet.find(q => q.name === 'fore')?.x1 ?? -99))]);
    const list = [...X.dur.walkR.map((_, f) => ['walk', f]), ['stand', 0]].map(([k, f]) => { const D = pic(k + 'SR', f), [h, n, w] = D.feet, R = pic(k + 'R', f).feet[0], B = pic(k + 'NR', f), U = B.feet.filter(q => q.name === 'hind'), P = B.feet.find(q => q.name === 'fore'), N = pic(k + 'N', f).feet, low = L => ['hind', 'fore'].map(v => Math.max(0, ...L.filter(q => (q.name === 'fore') === (v === 'fore')).map(q => q.y1)));
      return { id: k + ' ' + f, names: D.feet.map(q => q.name).join(), ...(D.feet.length === 3 && { hind: h.n / R.n, len: h.len / R.len, long: h.len / Math.max(...[n, w].map(q => q.x1 - q.x0 + 1)), wide: [n, w].map(q => q.x1 - q.x0 + 1), touch: w.x0 - n.x1, line: n.m.filter(([x, y]) => w.m.some(([u, v]) => v === y && u === x + 1)).map(([x, y]) => [x - 1, x, x + 1].map(i => Math.round(lum(D.g[y][i])))), gap: n.x0 - h.x1 - 1, air: [0, 1, 2].reduce((s, i) => s + D.own.slice((Math.max(...h.m.map(v => v[1])) - i) * 48 + h.x1 + 1).slice(0, n.x0 - h.x1 - 1).filter(o => o === -2).length, 0), off: D.mid - (h.x0 + w.x1 + 1) / 2 }), up: U.map((q, i) => q.n / N[i].n), front: P && [P.n, P.x0 - B.head], low: [low(D.feet), low(B.feet)], tail: [D.tail, B.tail], stay: k === 'stand' ? [0, 1] : [H[f].a != null || H[f].z < 2, H[f].z != null || !f].map((v, i) => v ? i : -1).filter(i => i >= 0) } }); return { list, plant } });
  assert.strictEqual(r.list.length, 9); assert(r.plant.flat().every(v => v.length === 3 && Math.max(...v) - Math.min(...v) <= 1), 'เท้าที่แตะพื้นไถล ' + JSON.stringify(r.plant)); for (const q of r.list) { const J = JSON.stringify(q); assert.strictEqual(q.names, 'skin,fore,fore', 'เฉียงลงต้องเห็นเท้าหลังข้างเดียวกับเท้าหน้าสองข้าง ' + J);
    assert(q.hind >= .85 && q.len >= .8 && q.long >= 1.4, 'เฉียงลง เท้าหลังเล็กกว่าท่าข้างที่ผ่านแล้ว หรือไม่ยาวกว่าเท้าหน้า ' + J); assert(q.gap >= 5 && q.air >= 14, 'เฉียงลง เท้าหลังชิดเท้าหน้า หรือท้องติดพื้น ไม่เห็นช่องใต้ท้อง ' + J); assert(Math.abs(q.off) <= 3, 'เฉียงลง ตัวเอียงไปข้างหนึ่งของเท้า ' + J);
    assert(Math.abs(q.wide[0] - q.wide[1]) <= 1 && q.touch <= 1, 'เฉียงลง เท้าหน้าสองข้างไม่เท่ากันหรือไม่ชิดเป็นคู่ ' + J); assert(q.line.length >= 2 && q.line.every(([a, l, c]) => l < Math.min(a, c) - 40), 'เฉียงลง ไม่มีเส้นคั่นเท้าหน้าสองข้าง ' + J);
    assert.strictEqual(q.up.length, 2, J); assert(Math.min(...q.up) >= .9, 'เฉียงขึ้น เท้าหลังเล็กกว่าท่าหลังที่ผ่านแล้ว ' + J);
    assert(q.front && q.front[0] >= 15 && q.front[1] >= 0, 'เฉียงขึ้น ไม่เห็นขาหน้าใต้ครึ่งหน้าของหัว ' + J); assert(q.low.every(v => q.stay.every(i => v[i] >= 42)), 'เท้าที่ต้องแตะพื้นลอยอยู่ ' + J); assert(q.tail[0] >= 15 && q.tail[1] >= 30, 'ไม่เห็นหาง ' + J) }
  assert.deepStrictEqual(p.errors, []);
});

// ของที่ตัว = พิกเซลที่เปลี่ยนเมื่อใส่ · parts = ขนาดของแต่ละกลุ่มที่ไม่ติดกัน · thin = แถวที่เห็นเสื้อใต้หัวน้อยที่สุด (คอลัมน์ 20–28) ของเฉียงขึ้น · over = พิกเซลหัวที่คอเสื้อซ้อนทับ
test('กระต่าย: เสื้อในท่าเฉียงเป็นผืนเดียว ไม่มีเศษหลุดข้างเท้า · เฉียงขึ้นเห็นเนื้อผ้าใต้หัวทุกภาพ ไม่หดเหลือแต่เส้นขอบ และคอเสื้อไม่ปีนขึ้นมาทับหัว', async (b, base) => {
  const p = await fresh(b, base), r = await p.evaluate(() => { const T = PixelCat._t, X = T.speciesOf(1), out = [], body = KBI.filter(i => i.t === 'acc' && i.s === 'body').map(i => i.k);
    for (const k of ['walkSR', 'standSR', 'walkNR', 'standNR', 'standHR', 'standBR']) X.dur[k].forEach((_, f) => { const pic = a => T.frame(k, f, 'light', X.coat, a, null, 1).flat(), bare = pic('none'), H = X.poses[k](f).parts.find(q => /^head/.test(q.name)), head = H.at[1];
      for (const it of body) { const on = new Set(pic(it).flatMap((v, i) => v !== bare[i] ? i : [])), left = new Set(on), parts = []; for (const s of on) { if (!left.delete(s)) continue; const q = [s]; for (let n = 0; n < q.length; n++) for (const i of [-1, 0, 1]) for (const j of [-48, 0, 48]) if (left.delete(q[n] + i + j)) q.push(q[n] + i + j); parts.push(q.length) }
        out.push({ id: [k, f, it].join(' '), parts, ...(/NR/.test(k) && !/randoseru|mant/.test(it) && { thin: Math.min(...[...Array(9)].map((_, i) => [...on].filter(c => c % 48 === 20 + i && c >= head * 48).length)), over: [...on].filter(c => H.sdf(c % 48 + .5, Math.floor(c / 48) + .5) < 0).length }) }) } }); return out });
  assert.strictEqual(r.length, 120); for (const q of r) { const J = JSON.stringify(q); assert(q.parts.length === 1 && q.parts[0] >= 40, 'เสื้อไม่เป็นผืนเดียว ' + J); if (/NR/.test(q.id) && !/randoseru|mant/.test(q.id)) { assert(q.thin >= 3, 'เสื้อใต้หัวหดเหลือแต่เส้นขอบ ' + J); assert(q.over <= 36, 'คอเสื้อทับหัว ' + J) } }
  assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือกระต่ายรุ่นนุ่มที่เจ้าของอนุมัติ 2026-12-25 ("เอาลงแอพเลย โอเคละ" · ตรงกับโค้ดของหน้าเทียบ https://claude.ai/artifact/6v12LNHuszWgfcXcDAEcd7 ไฟล์ js/rabbit-bink8.js) · ท่ากระโดด 8 ทิศ (walk stand S N SR NR · standHR standBR) อนุมัติ 2027-01-01 ("กระต่ายโอเคละ" · commit 0876445): ทุกเฟรม สองโหมด · เปลี่ยนค่าได้หลังส่งภาพให้เจ้าของอนุมัติเท่านั้น · ท่าที่เจ้าของยังไม่ได้ดูใส่ชื่อใน WAIT_BUN
const BUN = { sit: '3c17fcea35', curl: '6b7b3be05c', happy: '2270a40b73', standR: 'e62541386a', walkR: 'e335f2d6c2', walkUpR: 'c474fc08c8', runR: 'b10bc83788', turnR: '8517081ce2', think: 'e2e43c0710', read: '195210606c', sad: '88ab8d4ec6', bask: '9cba901b04', doze: '48620a4ded', eat: '50f1fdd7ee', shy: '1973a27147', curious: '95d98a2ba7', birdwatch: '9927f0d199', beg: '9db5be99e3', pet: '6ca8aca6e2', annoyed: '8c46c83285', lash: 'df4bc73e13', slowBlink: '85b167116c', yawn: '47ad1a76ec', startle: 'a6fea67143', belly: '0af8a03206', sniffR: '01bf034a7d', stretchR: 'ccd67f301b', hindR: 'a61ebb47cf', groom: '146e77a663', groomLeg: '9c40657579', gnaw: 'cbec13763d', nudgeR: '5fe311bdaf', digR: 'c3554fabb7', tossR: '0f6f145c79', reachR: 'a0924ce64b', rearIn: 'c4f68a52b5', hugR: '28f1cc205d', nest: '9495831e39', low: '715c17b25d', sitUp: '15b4aeb4c8', petUp: '6102fd8b55', curiousUp: 'e40b81a890', yawnUp: '2802d434b9', slowBlinkUp: 'e2f8a603c9', annoyedUp: '040327ac7f', nestUp: 'b7885f7fc0', settleR: '9e674f02b0', tqR: 'b2d46e264c', lieC: '92b938b200', loafIn: '1e4ae6b567', hgInR: '3cf45c86c2', flopIn: 'e895fa02cd', st2In: '53448f0628', rrInR: '58fa1c564e', grIn: 'a1fe3dfb09', glIn: '4c900fe5a8', shIn: '281a5c38f2', etIn: 'b312cb8cee', nod: 'f92c273490', listen: '257cfdd0f8', stand2: 'daf493b0fa', binkR: '3851e910a7', rubR: '94bb432ea8', glad: '242cac4e08', loaf: '1ad9abb9ba', sideIn: '6baf5a45bc', side: 'bd1b39f7ec', snInR: '1ba6324df3', rbInR: '8c693a0396', rcInR: 'ffb637fc4c', nestIn: 'c7d96ca6f9', nestInUp: 'b61bb01083', ut: '9cd2094558', standBR: '0dd6ab4dab', standHR: 'd91ef7a597', standN: '445da0fd12', standNR: '42ff0ead28', standS: 'e653c35bbb', standSR: '55bfe33502', walkN: '8a7a3d771e', walkNR: '887c900556', walkS: '5786b68d5e', walkSR: 'e175e6872c' };
// ลายขนอื่นนอกจากกระต่ายป่า ครบทุกท่ารวมกันต่อลาย · ลายที่เจ้าของยังไม่ได้ดูครบทุกท่าใส่ชื่อใน WAIT_BUN_COAT
const BUN_COAT = { shiro: 'f92b2e86c3', chin: 'a57a45857f', orange: '0eeacc9cec', dutch: '38119ad7d3', broken: '2ea923ea00', hima: '7e252d7c81', otter: 'd3f90a71fd' }, WAIT_BUN_COAT = [];
test('กระต่าย: ภาพทุกท่าทุกเฟรมสองโหมดตรงกับที่เจ้าของอนุมัติทุกพิกเซล (บอกชื่อท่าที่เปลี่ยน)', async (b, base) => {
  const p = await fresh(b, base), now = await p.evaluate(WAIT => { const X = PixelCat._t.speciesOf(1); return Object.fromEntries(Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k) && !WAIT.includes(k)).map(k => [k, ['light', 'dark'].map(tm => X.dur[k].map((_, f) => PixelCat.frame(k, f, tm, X.coat, 'none', 1).map(r => r.map(v => v || '-').join()).join('/')).join('#')).join('@')])); }, WAIT_BUN);
  for (const k in now) now[k] = require('crypto').createHash('sha256').update(now[k]).digest('hex').slice(0, 10);
  const bad = [...new Set([...Object.keys(BUN), ...Object.keys(now)])].filter(k => BUN[k] !== now[k]).map(k => `${k}: '${now[k]}'`); assert.deepStrictEqual(bad, [], 'ภาพกระต่ายที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน BUN: ' + bad.join(', '));
  assert.deepStrictEqual(p.errors, []);
});

for (const c of Object.keys(BUN_COAT)) test(`กระต่าย: ภาพลายขนอีก 7 ลาย ทุกท่าทุกเฟรมสองโหมดตรงกับที่เจ้าของอนุมัติทุกพิกเซล · ${c}`, async (b, base) => {
  const p = await fresh(b, base), pics = await p.evaluate(([c, SKIP]) => { const X = PixelCat._t.speciesOf(1); return Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k) && !SKIP.includes(k)).map(k => ['light', 'dark'].map(tm => X.dur[k].map((_, f) => PixelCat.frame(k, f, tm, c, 'none', 1).map(r => r.map(v => v || '-').join()).join('/')).join('#')).join('@')).join('|'); }, [c, WAIT_BUN]);
  const now = require('crypto').createHash('sha256').update(pics).digest('hex').slice(0, 10); assert.strictEqual(now, BUN_COAT[c], `ลาย ${c} ที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน BUN_COAT: ${c}: '${now}'`);
  assert.deepStrictEqual(p.errors, []);
});
test('กระต่าย: ลายขนทุกลายมีลายนิ้วมือภาพที่เจ้าของอนุมัติ (ลายใหม่ที่ยังไม่ได้ดูครบทุกท่าต้องอยู่ใน WAIT_BUN_COAT)', async (b, base) => {
  const p = await fresh(b, base), coats = await p.evaluate(() => { const X = PixelCat._t.speciesOf(1); return Object.keys(X.coats).filter(c => c !== X.coat); });
  assert.deepStrictEqual([...Object.keys(BUN_COAT), ...WAIT_BUN_COAT].sort(), coats.sort()); assert.deepStrictEqual(p.errors, []);
});

for (const [set, part] of ['ท่าทั่วไปชุดที่ 1', 'ท่าทั่วไปชุดที่ 2', 'ท่าทั่วไปชุดที่ 3', 'ท่าทั่วไปชุดที่ 4', 'ท่าเล่นชุดที่ 1', 'ท่าเล่นชุดที่ 2'].entries()) test('กระต่าย: ลายขน 8 ลาย ทุกท่ารูปร่างเท่าลายกระต่ายป่า สีต่างกันจริง เห็นตาชัดทุกลาย · แถบและแต้มอยู่ถูกที่ ไม่มีจุดสีหลุดเดี่ยว · ' + part, async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(([set, PLAY]) => {
    const E = PixelCat._t, X = E.speciesOf(1), keys = Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k) && PLAY.includes(k) === set > 3).filter((_, i) => set > 3 ? i % 2 === set - 4 : i % 4 === set), bad = [], solid = g => g.map(q => q.map(v => v && !/rgba/.test(v) ? 1 : 0).join('')).join('/'), bun = (k, f, tm, c) => E.frame(k, f, tm, c, 'none', null, 1);
    const lin = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    const cr = (a, c) => { const [x, y] = [lin(a), lin(c)].sort((m, n) => n - m); return (x + .05) / (y + .05); }, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = [...N4, [1, 1], [1, -1], [-1, 1], [-1, -1]], hex = v => v && v[0] === '#';
    // โหมดมืดต่างแค่เส้นขอบ ตรวจเฟรมแรกของทุกท่า · ตาจม = พิกเซลตาที่ไม่มีขนสว่างพอติดอยู่เลย เกินหนึ่งในห้า (ตอนล้างหน้าอุ้งเท้าถูผ่านหางตาได้)
    // จุดสีหลุด = พิกเซลที่สีต่างจากเพื่อนบ้านทั้งแปดชัด ทั้งที่อยู่กลางชิ้นเดียวกัน (ไม่ใช่ขอบที่ชิ้นอื่นบัง) และลายกระต่ายป่าตรงนั้นไม่เด่น · จุดที่ติดตา = ส่วนของแต้มรอบตา
    const gap = (g, x, y) => hex(g[y][x]) ? Math.min(...N8.map(([i, j]) => hex(g[y + j][x + i]) ? cr(g[y][x], g[y + j][x + i]) : 1)) : 1;
    const TOP = {}, top = (k, f) => TOP[k + f] ||= (parts => Array.from({ length: 48 }, (_, y) => Array.from({ length: 48 }, (_, x) => parts.findIndex(q => q.sdf(x + .5, y + .5) < 0))))(X.poses[k](f).parts.slice().sort((a, c) => c.z - a.z));
    for (const k of keys) for (const tm of ['light', 'dark']) X.dur[k].slice(0, tm === 'dark' ? 1 : 99).forEach((_, f) => { const g0 = bun(k, f, tm, X.coat), T = top(k, f), noFace = X.poses[k](f).parts.some(q => q.name === 'headBack'); for (const c of Object.keys(X.coats)) { const g = c === X.coat ? g0 : bun(k, f, tm, c), id = [c, k, f, tm].join(' '), EYE = X.coats[c].eye || '#3b2b25';
      if (solid(g) !== solid(g0)) bad.push(id + ' รูปร่างไม่เท่ากระต่ายป่า');
      let eye = 0, dim = 0; for (let y = 1; y < 47; y++) for (let x = 1; x < 47; x++) { if (g[y][x] === EYE) { eye++; const near = N4.map(([i, j]) => g[y + j][x + i]).filter(v => hex(v) && v !== EYE); if (near.length && !near.some(v => cr(v, EYE) >= 3)) dim++; } if (gap(g, x, y) > 1.7 && gap(g0, x, y) < 1.25 && N8.every(([i, j]) => T[y + j][x + i] === T[y][x] && g[y + j][x + i] !== EYE)) bad.push(`${id} จุดสีหลุดที่ ${x},${y}`); }
      if (!eye && !noFace) bad.push(id + ' ไม่เห็นตา'); if (dim > eye * .2) bad.push(`${id} ตาจมในขน ${dim}/${eye}`); } });
    // ต่างกันจริง = ระยะสีเฉลี่ยทีละพิกเซลของท่านั่ง (รูปร่างเท่ากันทุกลาย) เฉลี่ยทั้งตัวใช้ไม่ได้เพราะลายที่มีแต้มเฉลี่ยออกมาใกล้กัน
    const rgb = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), C = Object.keys(X.coats), M = C.map(c => bun('sit', 0, 'light', c).flat().filter(hex).map(rgb)), diff = []; M.forEach((a, i) => M.forEach((c, j) => { if (j > i) diff.push([Math.round(a.reduce((s, v, q) => s + Math.hypot(...v.map((w, z) => w - c[q][z])), 0) / a.length), C[i], C[j]]); }));
    // จุดตรวจบนท่านั่ง: กลางหน้าผาก · ข้างตา · ขอบนอกหู · ปลายเท้าหลัง · อก
    const at = { forehead: [24, 19], cheek: [15, 24], ear: [16, 8], foot: [13, 42], chest: [24, 35] }, light = v => lin(v) > .6, dark = v => lin(v) < .25, tone = c => { const g = bun('sit', 0, 'light', c); return Object.fromEntries(Object.entries(at).map(([n, [x, y]]) => [n, light(g[y][x]) ? 'ขาว' : dark(g[y][x]) ? 'เข้ม' : 'กลาง'])); };
    return { coats: Object.keys(X.coats), names: Object.values(X.coats).map(c => c.name), bad: bad.slice(0, 8), total: bad.length, diff, tone: Object.fromEntries(Object.keys(X.coats).map(c => [c, tone(c)])) };
  }, [set, BUN_PLAY]);
  assert.deepStrictEqual(r.coats, ['nousagi', 'shiro', 'chin', 'orange', 'dutch', 'broken', 'hima', 'otter']); assert.strictEqual(new Set(r.names).size, 8, 'ชื่อลายต้องไม่ซ้ำ');
  assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total} จุด: ${r.bad.slice(0, 4).join(' · ')}`);
  const [near] = r.diff.sort((a, c) => a[0] - c[0]); assert(near[0] >= 25, 'ลายต้องต่างกันจริง คู่ที่ใกล้กันที่สุด: ' + near.join(' '));
  const want = { shiro: ['ขาว', 'ขาว', 'ขาว', 'ขาว'], dutch: ['ขาว', 'เข้ม', 'เข้ม', 'ขาว'], broken: ['ขาว', 'กลาง', 'กลาง', 'ขาว'], hima: ['ขาว', 'ขาว', 'เข้ม', 'เข้ม'], otter: ['เข้ม', 'เข้ม', 'เข้ม', 'เข้ม'] };
  for (const c in want) assert.deepStrictEqual(['forehead', 'cheek', 'ear', 'foot'].map(n => r.tone[c][n]), want[c], `ลาย ${c}: หน้าผาก ข้างตา หู เท้า ต้องเป็น ${want[c].join(' ')}`);
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของสั่ง 2026-12-24: "ให้แขนมันบังตาเลยดีกว่า เพราะตอนนี้ตามันทะลุแขนออกมา"
test('กระต่าย: แขนและหูที่ดึงลงมาบังหน้าจริง ตาไม่ทะลุแขนทุกท่า · ล้างหน้าอุ้งเท้าปิดตามิดสลับซ้ายขวา ไม่เหลือเศษตาโผล่ข้างเท้า', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, X = E.speciesOf(1), EYE = '#3b2b25', BLUSH = E.lib.BLUSH, FACE = [EYE, '#5d4334', '#d86a6e', BLUSH], bad = [], wash = [], inside = (q, x, y) => q.sdf(x + .5, y + .5) < 0;
    for (const k of Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k))) X.dur[k].forEach((_, f) => { const P = X.poses[k](f), hd = P.parts.find(q => /^head/.test(q.name)); if (!hd) return; const veil = P.parts.filter(q => /^(arm|earDown)$/.test(q.name));
      // ท่าเขินแก้มแดงลามถึงหูโดยตั้งใจ (เจ้าของอนุมัติ 2026-12-24)
      for (const [x, y, c] of P.decals) if (FACE.includes(c) && !(k === 'shy' && c === BLUSH) && veil.some(q => inside(q, x, y))) bad.push(`${k} ${f} ที่ ${x},${y}`); });
    for (let f = 0; f < X.dur.groom.length; f++) { const g = E.frame('groom', f, 'light', X.coat, 'none', null, 1), n = (a, b) => { let c = 0; for (let y = 22; y < 34; y++) for (let x = a; x < b; x++) if (g[y][x] === EYE) c++; return c; }; wash.push([n(12, 22), n(26, 36)]); }
    return { bad, wash, arms: X.dur.groom.map((_, f) => X.poses.groom(f).parts.filter(q => q.name === 'arm').length) };
  });
  assert(r.wash.every((w, f) => w[0] && w[1] || r.arms[f] === 2) && r.arms[0] > 0, 'ตอนถูหน้าต้องมีแขนสองข้าง ตอนเลียอุ้งเท้าต้องมีแขนที่ยก: ' + r.arms); assert.deepStrictEqual(r.bad, [], 'หน้าทะลุแขนหรือหู: ' + r.bad.slice(0, 6).join(' · '));
  for (const i of [0, 1]) { const L = r.wash.map(w => w[i]); assert(L.filter(n => n === 0).length >= 2, `ตาข้าง ${i ? 'ขวา' : 'ซ้าย'}ต้องถูกปิดมิดอย่างน้อย 2 เฟรม: ${L}`); assert(L.some(n => n === 4), 'ต้องมีเฟรมที่เห็นตาเต็ม: ' + L); assert(L.every(n => n === 0 || n === 4), 'ต้องไม่เหลือเศษตาโผล่ข้างอุ้งเท้า: ' + L); }
  assert(r.wash.every(w => w[0] || w[1]), 'ปิดตาทีละข้างสลับกัน: ' + JSON.stringify(r.wash));
  assert.deepStrictEqual(p.errors, []);
});

// จุดของหน้า (ตา จมูก แก้ม) ทุกชนิดต้องอยู่บนหัว ไม่ไปโผล่บนชิ้นที่อยู่หน้าหัว (แขน อุ้งเท้า ข้าวปั้น หนังสือ ตะกร้า) · ปากของแมวใช้สีเส้นขอบ (line) นับด้วย
// จำนวนพิกเซลต่อเฟรมในภาพที่เจ้าของอนุมัติแล้ว: เพิ่มหรือลดต้องส่งภาพให้เจ้าของดูก่อนแก้ค่า · แมวไม่มีจุดของหน้าโผล่บนชิ้นหน้าหัวเลยทุกท่า · กระต่าย shy = แก้มแดงลามถึงหู · gnaw = แก้มแตะปลายกิ่ง
const FACE_OVER = { 'กระต่าย shy': Array(12).fill(16), 'กระต่าย gnaw': Array(12).fill(3) };
test('ชนิดสัตว์: ตา จมูก แก้มไม่ทะลุแขน อุ้งเท้า หรือของที่อยู่หน้าหัว ทุกท่าทุกเฟรม รวมท่าอุ้มและท่าลงพื้น (แมว ชิบะ กระต่าย)', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, T = window.RIGT, FACE = ['iris', E.lib.EYE, E.lib.NOSE, E.lib.BLUSH, '#3b2b25', '#5d4334', '#d86a6e'], over = {}, seen = {}, none = {};
    for (const [sp, who, hold] of [[0, 'แมว', ''], [2, 'ชิบะ', ''], [1, 'กระต่าย', ''], [1, 'กระต่าย', 'basket'], [1, 'กระต่าย', 'furo']]) {
      T.at(sp, 'room', { hold }); const X = E.speciesOf(sp), S = X.poses || E.POSES, D = X.dur || E.DUR;
      const look = (id, f, P) => { const Z = P.parts.slice().sort((a, c) => c.z - a.z), at = P.decals.filter(d => FACE.includes(d[2]) || (sp === 0 && d[2] === 'line')).map(([x, y]) => Z.find(q => q.sdf(Math.round(x) + .5, Math.round(y) + .5) < 0)).filter(Boolean); if (!at.length) { (none[who] ||= new Set()).add(id); return; }
        const n = new Map(); for (const q of at) n.set(q, (n.get(q) || 0) + 1); const head = [...n].sort((a, c) => c[1] - a[1])[0][0]; seen[who] = (seen[who] || 0) + 1; (over[who + ' ' + id] ||= [])[f] = at.filter(q => q.z > head.z).length; };
      if (!hold) for (const k of Object.keys(S).filter(k => D[k] && !/L$/.test(k))) D[k].forEach((_, f) => look(k, f, S[k](f)));
      for (const deg of [-18, 0, 18]) for (const fold of [0, .5, 1]) for (const fall of [0, 1]) for (const mood of [1, 2, 3]) for (const kick of mood === 1 ? [0, 1, 2] : [0]) { const k = E.hangKey(deg * Math.PI / 180, fall, fold, mood, kick); look(k, 0, S[k](0)); }
      for (const f of [0, 1]) look('land' + (hold && '_' + hold), f, S['land' + (hold && '_' + hold)](f));
      T.done();
    }
    return { over: Object.fromEntries(Object.entries(over).filter(([, v]) => v.some(Boolean))), seen, none: Object.fromEntries(Object.entries(none).map(([k, v]) => [k, [...v].sort()])) };
  });
  assert.deepStrictEqual(r.none, { แมว: ['gomen', 'lieG', 'rear', 'rrIn', 'standN', 'standNR', 'upG', 'walkN', 'walkNR'], ชิบะ: ['rear', 'shiri', 'srIn', 'standBR', 'standN', 'standNR', 'walkBR', 'walkN', 'walkNR'], กระต่าย: ['lash', 'rearIn', 'rrInR', 'standBR', 'standN', 'standNR', 'walkN', 'walkNR'] }, 'ท่าที่ไม่เห็นหน้าต้องเป็นท่าหันหลัง หรือท่าคว่ำหน้านอนเท่านั้น ' + JSON.stringify(r.none));
  for (const who of ['แมว', 'ชิบะ', 'กระต่าย']) assert(r.seen[who] > 200, `ตรวจ${who}ครบทุกท่า ${r.seen[who]}`);
  assert.deepStrictEqual(r.over, FACE_OVER, 'ตา/จมูก/แก้มโผล่บนชิ้นที่อยู่หน้าหัว (พิกเซลต่อเฟรม): ' + JSON.stringify(r.over));
  assert.deepStrictEqual(p.errors, []);
});

// เดินตัวควบคุมทีละ 10 ms ด้วยท่าเดินและวิ่งไปหลายระยะ: เท้าที่แตะพื้นต้องอยู่กับที่ในฉาก (คลาดได้ 1 px จากการปัดพิกเซล)
test('กระต่าย: กระโดดแทนการก้าว เท้าที่แตะพื้นไม่ไถล ลงตรงเป้าพอดีไม่หยุดกลางอากาศ · ซ้ายขวาเท่ากัน · แมวและชิบะยังก้าวแบบเดิม', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, T = window.RIGT, X = E.speciesOf(1), INK = ['#4f372b', '#86604c'], bad = [], runs = [];
    // ช่วงพิกเซลของเท้าบนแถวพื้น (y 43): คืนช่วงซ้ายสุดและขวาสุด = เท้าหลังและเท้าหน้า
    const solid = v => v && !/rgba/.test(v) && !INK.includes(v), down = (k, f) => { const g = E.frame(k, f, 'light', X.coat, 'none', null, 1), L = []; for (let x = 0; x < 48; x++) if (solid(g[42][x])) { if (L.length && L[L.length - 1][1] === x - 1) L[L.length - 1][1] = x; else L.push([x, x]); } return L; };
    for (const m of ['walk', 'run']) for (const dir of [1, -1]) for (const far of [m === 'walk' ? 14 : 24, 37, 70]) {
      T.at(1); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); const c = E.cat, x0 = dir > 0 ? 10 : 100, H = X.gait[m].hop, seen = []; Object.assign(c, { x: x0, dir, target: x0 + dir * far, mode: m, t: 0, dur: 0, then: 'sit' });
      let ms = 0, last = 0; while (c.mode === m && ms < 20000) { E.step(10); ms += 10; if (c.mode !== m) break; const [k, f] = E.catPose(); if (!k.startsWith(m)) bad.push('ท่าผิด ' + k); seen.push([f, c.x]); last = f; if ((c.x - x0) * dir < -.01 || (c.x - x0) * dir > far + .01) bad.push(`${m} ${far} เลยเป้า ${c.x}`); }
      const end = seen[seen.length - 1][1], z = H[H.length - 1].z * Math.min(1, far / Math.max(1, Math.round(far / X.gait[m].len)) / X.gait[m].len); if (Math.abs(Math.abs(x0 + dir * far - end) - z) > .01) bad.push(`${m} ${far} เฟรมสุดท้ายห่างเป้า ${Math.abs(x0 + dir * far - end).toFixed(1)} px แล้ววาร์ป`);
      if (Math.abs(c.x - x0 - dir * far) > 1e-6) bad.push(`${m} ${far} ไม่ตรงเป้า ${c.x}`); if (last !== H.length - 1) bad.push(`${m} ${far} จบที่เฟรม ${last} ไม่ใช่เฟรมลงพื้น`);
      if (c.mode !== 'halt') bad.push(`${m} จบแล้วไม่หยุด ${c.mode}`); const n = Math.max(1, Math.round(far / X.gait[m].len)); if (Math.abs(ms - n * H.reduce((s, q) => s + q.d, 0)) > 20) bad.push(`${m} ${far} ใช้เวลา ${ms} ms`);
      runs.push(`${m} ${dir} ${far} ${ms}`);
      if (dir > 0 && far === X.gait[m].len) H.forEach((q, i) => { const at = seen.filter(s => s[0] === i).map(s => s[1]); if ((q.a != null || q.z != null) && Math.max(...at) - Math.min(...at) > 1e-6) bad.push(`${m} เฟรม ${i} เท้าแตะพื้นแต่ตัวยังเลื่อน`); }); }
    // เท้าในฉาก = ตำแหน่งในภาพ + ตำแหน่งตัว
    for (const m of ['walk', 'run']) { const H = X.gait[m].hop, k = m + 'R', S = X.gait[m].len, wx = i => H[i].a != null ? H[i].a : S - H[i].z, a = H.map((q, i) => i).filter(i => H[i].a != null), z = H.map((q, i) => i).filter(i => H[i].z != null);
      const toe = i => down(k, i)[0][1] + wx(i), fore = i => down(k, i).slice(-1)[0][1] + wx(i); for (const i of a) if (Math.abs(toe(i) - toe(0)) > 1) bad.push(`${k} เฟรม ${i} ปลายเท้าหลังไถล ${toe(i) - toe(0)} px`); for (const i of z) if (Math.abs(fore(i) - fore(z[0])) > 1) bad.push(`${k} เฟรม ${i} เท้าหน้าไถล ${fore(i) - fore(z[0])} px`);
      H.forEach((q, i) => { const air = q.a == null && q.z == null; if (air !== !down(k, i).length) bad.push(`${k} เฟรม ${i} ${air ? 'ต้องลอย' : 'ต้องแตะพื้น'}`); }); }
    const old = [0, 2].map(sp => ['walk', 'run'].map(m => !!E.speciesOf(sp).gait[m].hop)); T.done(); return { bad, runs, old };
  });
  assert.deepStrictEqual(r.bad, [], r.bad.slice(0, 4).join(' · ')); assert.strictEqual(r.runs.length, 12); assert.deepStrictEqual(r.old, [[false, false], [false, false]]);
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่าย: ตัว ขาข้างใกล้ และหางเป็นเนื้อเดียว · หัวหน้าตรงขนาดเท่าท่านั่ง ปลายหูมน · ท่าหลับหูไม่แนบแน่นกับตัว (หูแนบแน่น = เครียด)', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const X = PixelCat._t.speciesOf(1), bad = [], mask = q => { const m = []; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < 0) m.push([x, y]); return m; }, size = {};
    const byHand = Object.keys(X.poses).filter(k => !X.dur[k]); // ท่าอุ้มเดินตามนิ้ว ไม่มีจังหวะเฟรม
    for (const k of Object.keys(X.poses).filter(k => !/L$/.test(k))) (X.dur[k] || [0, 0]).forEach((_, f) => { const { parts } = X.poses[k](f), id = k + ' ' + f, hd = parts.find(q => /^head/.test(q.name)), far = parts.find(q => q.name === 'earFar');
      if (!/^(hang|land_)/.test(k) && parts.filter(q => q.name === 'skin').length !== 1) bad.push(id + ' ตัวไม่เป็นชิ้นเดียว'); if (/R$/.test(k) && !/^(hug|hgIn)R$/.test(k) && hd.name !== 'headBack' || k === 'happy') { const down = /^(walk|stand)SR$/.test(k), ex = parts.filter(q => q.z >= 0 && !['skin', 'head', 'headSide', 'earFar'].includes(q.name)).map(q => q.name), back = parts.filter(q => q.z < 0 && ['fore', 'hind'].includes(q.name)).map(q => q.name).sort(); if (ex.join() !== (down ? 'fore,fore' : '')) bad.push(`${id} มีชิ้นแยกทับตัว ${ex}`); if (down && back.length) bad.push(`${id} มีขาโผล่หลังตัว ${back}`); } // เฉียงลง: ขาหน้าเป็นคู่อยู่หน้าตัว ขาหลังข้างใกล้เป็นเนื้อเดียวกับตัว ไม่มีขาโผล่หลังตัว (เจ้าของ 2027-01-01)
      for (const q of [hd, far].filter(Boolean)) { const m = mask(q), top = Math.min(...m.map(v => v[1])), w = m.filter(v => v[1] === top).length; if (w < 2) bad.push(`${id} ปลายหูมีติ่ง ${w} px`); }
      if (hd.name === 'head') { const on = (x, y) => hd.sdf(x + .5, y + .5) < 0; for (const [x, y] of mask(hd)) if (!on(x, y - 1) && !on(x, y + 1) && (!on(x - 1, y) || !on(x + 1, y))) bad.push(`${id} หัวมีติ่ง 1 จุดที่ ${x},${y}`); }
      if (hd.name === 'head') { const m = mask(hd), low = Math.max(...m.map(v => v[1])), row = m.filter(v => v[1] > low - 14).map(v => v[0]); size[id] = Math.max(...row) - Math.min(...row) + 1; } });
    for (const id in size) if (Math.abs(size[id] - size['sit 0']) > 1) bad.push(`${id} หัวกว้าง ${size[id]} (ท่านั่ง ${size['sit 0']})`);
    const { parts } = X.poses.curl(0), H = mask(parts.find(q => q.name === 'head')), S = parts.find(q => q.name === 'skin'), gap = H.filter(([x, y]) => x > 24 && S.sdf(x + .5, y + .5) > 0).length; return { bad, gap, byHand };
  });
  assert.deepStrictEqual(r.byHand.sort(), ['hang', 'land', 'land_basket', 'land_furo']); assert.deepStrictEqual(r.bad, [], r.bad.slice(0, 4).join(' · ')); assert(r.gap > 30, 'หูตอนหลับต้องวางหลวมๆ พ้นหลัง ไม่แนบติดตัว: ' + r.gap);
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของ 2026-12-23: "หน้าไม่ค่อยน่ารักเลย เอาตาขาวออก แล้วเขยิบระยะห่างของตาเข้ามา ให้ทรงคล้ายๆแมวอะ" "ตอนหลับเอาตาแบบ - - ดีกว่า" "เอาโครงหน้าแบบนี้ไปปรับกับหมาด้วย"
// ขอบตา = พิกเซลรอบกลุ่มตาในท่านั่ง ต้องเป็นขนสีหลัก ไม่ใช่ลายขาว (ยกเว้นแถวล่างสุดที่ลายขาวรอบปากแตะได้)
for (const [sp, who, sleep] of [[1, 'กระต่าย', ['curl', 'nest', 'hugR']], [2, 'ชิบะ', ['curl', 'denZ']]]) test(who + ': ตาไม่มีสีขาวทุกท่า ลายขาวไม่พาดตา · ท่านั่งระยะตา แถวตา และความกว้างหัวต่างจากแมวไม่เกิน 2 px · จมูกหันข้างไม่มีติ่ง · ตาหลับเป็นขีด - -', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(([sp, sleep]) => {
    const E = PixelCat._t, X = E.speciesOf(sp), DK = '#3b2b25', bad = [], solid = v => v && !/rgba/.test(v), pic = (k, f, n, c) => E.frame(k, f, 'light', c, 'none', null, n);
    const lum = h => [1, 3, 5].reduce((s, i, j) => s + parseInt(h.slice(i, i + 2), 16) * [.2126, .7152, .0722][j], 0), white = v => v && v[0] === '#' && lum(v) > 225;
    for (const k of Object.keys(X.poses).filter(k => X.dur[k])) X.dur[k].forEach((_, f) => { const { parts, decals } = X.poses[k](f), eyes = decals.filter(d => d[2] === DK).map(d => d[0] + ',' + d[1]);
      if (decals.some(([x, y, c]) => white(c) && [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]].some(([i, j]) => eyes.includes((x + i) + ',' + (y + j))))) bad.push(`${k} ${f} มีสีขาวในตา`);
      const hd = parts.find(q => q.name === 'headSide'); if (hd && /R$/.test(k)) { const m = []; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (hd.sdf(x + .5, y + .5) < 0) m.push(x); const tip = Math.max(...m), n = m.filter(x => x === tip).length; if (n < 2) bad.push(`${k} ${f} ปลายจมูกมีติ่ง ${n} px`); } });
    for (const k of sleep) X.dur[k].forEach((_, f) => { const rows = {}; for (const [x, y, c] of X.poses[k](f).decals) if (c === DK) (rows[y] = rows[y] || []).push(x); if (!Object.values(rows).some(v => v.length >= 8 && Math.max(...v) - Math.min(...v) >= 13)) bad.push(`${k} ${f} ตาหลับไม่เป็นขีด - -`); });
    // ตาท่านั่ง = กลุ่มสีเข้ม 2×4 สองข้าง · หัวกว้างวัดที่แถวตา
    const face = (n, coat, dark) => { const g = pic('sit', 0, n, coat), cols = []; let top = 0; for (let y = 0; y < 41 && !cols.length; y++) for (let x = 0; x < 47; x++) if ([0, 1, 2, 3].every(j => g[y + j][x] === dark && g[y + j][x + 1] === dark)) { cols.push(x); top = y; } const xs = g[top].map((v, x) => solid(v) ? x : -1).filter(x => x >= 0), right = xs.find((x, i) => xs[i + 1] !== x + 1);
      return { gap: cols[1] - cols[0], n: cols.length, row: top, w: right - xs[0] + 1, rim: n ? cols.flatMap(x => [0, 1, 2].flatMap(j => [g[top + j][x - 1], g[top + j][x + 2]])).filter(white).length : 0 }; };
    return { bad, cat: face(0, 'cream', '#3a2a22'), pet: face(sp, X.coat, DK) };
  }, [sp, sleep]);
  assert.deepStrictEqual(r.bad, [], r.bad.slice(0, 4).join(' · ')); assert.strictEqual(r.cat.n, 2); assert.strictEqual(r.pet.n, 2);
  for (const k of ['gap', 'row', 'w']) assert(Math.abs(r.cat[k] - r.pet[k]) <= 2, `${k}: ${who} ${r.pet[k]} แมว ${r.cat[k]}`);
  assert.strictEqual(r.pet.rim, 0, 'ลายขาวพาดข้างตา ' + r.pet.rim + ' จุด');
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่าย: อยู่ในฉากได้ทุกสถานที่ ไม่ออกนอกฉาก ไม่ส่งเสียงแมว ได้ทำครบทุกท่าที่วาด ไม่ทำท่าที่ปิดไว้ · เห็นผีเสื้อแล้ววิ่งไปดม', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(async () => {
    const E = PixelCat._t, T = window.RIGT, S = { modes: new Set(), poses: new Set(), said: new Set(), out: 0 }; PixelCat.toys(['ball', 'wand', 'tower']); PixelCat.decor(['daruma']);
    // ทุกคำที่ตัวควบคุมพูดได้ อ่านจากโค้ดจริง (รวมเสียงขู่ตอนถูกแตะถี่) แปลงเป็นเสียงกระต่าย · ふみふみ พูดเฉพาะตอนนวด ซึ่งกระต่ายปิดไว้
    const src = await (await fetch('js/pixelcat.js')).text(), words = [...new Set([...src.matchAll(/\['([^']*[\u3040-\u30ff][^']*)',\s*\d+\]/g)].map(m => m[1]))].filter(w => w !== 'ふみふみ…'), heard = words.map(w => E.speciesOf(1).voice(w));
    for (const [place, min] of Object.keys(E.scenes).map(k => [k, k === 'room' ? 30 : 6])) for (const trait of [0, 4]) { T.at(1, place, { trait, seed: trait + 3, fam: 9 }); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(trait + 3); const s = T.sim(min); S.out += s.out; for (const k of ['modes', 'poses', 'said']) s[k].forEach(v => S[k].add(v)); }
    T.at(1, 'garden', { fam: 9 }); E.setJit(false); E.setRand(3); let ms = new Date('2026-04-22T12:00:00').getTime(); for (let i = 0; i < 4000; i++, ms += 250) { E.setNow(ms); const f = E.bflyAt({ ms, P: true, td: 'day' }); if (f && f.x > 90 && f.x < 140) break; }
    const seq = []; Object.assign(E.cat, { x: 10, mode: 'sit', t: 0, dur: 1e9 }); E.hunt(); for (let i = 0; i < 200 && E.cat.mode !== 'sit'; i++) { if (seq[seq.length - 1] !== E.cat.mode) seq.push(E.cat.mode); E.step(50); }
    // ท่าที่เกิดจากการแตะและเหตุการณ์ของแอป
    const hit = {}; T.at(1); PixelCat.poke('head', 76, 60); hit.pet = [E.catPose()[0], T.text()]; T.at(1); PixelCat.cue('beg'); for (let i = 0; i < 400 && E.cat.mode !== 'pose'; i++) E.step(50); hit.beg = [E.catPose()[0], T.text()];
    PixelCat.toys([]); PixelCat.decor([]); T.done(); return { modes: [...S.modes], poses: [...S.poses], said: [...S.said], out: S.out, seq, hit, words, heard };
  });
  assert(r.words.length >= 12 && r.words.includes('フシャー！'), 'ต้องอ่านคำพูดของตัวควบคุมจากโค้ดได้: ' + r.words.join(' '));
  assert.strictEqual(r.out, 0, 'ต้องไม่ออกนอกฉาก');
  for (const m of ['sit', 'walk', 'run', 'groom', 'nap', 'curl', 'sniff', 'bask', 'wake', 'stretch', 'hind', 'yawn']) assert(r.modes.includes(m), 'กระต่ายต้องได้ทำ ' + m + ': ' + r.modes.join(' '));
  for (const k of ['groom', 'groomLeg']) assert(r.poses.includes(k), 'ต้องได้ทำท่า ' + k + ': ' + r.poses.join(' '));
  assert.deepStrictEqual(r.poses.filter(k => /^(crouch|pounce|pin|bat|leapUp|knead|hang|land)/.test(k)), [], 'ท่าที่ปิดไว้ต้องไม่ถูกเรียก');
  assert(r.said.length > 3, 'ต้องได้ยินเสียง: ' + r.said.join(' ')); assert.deepStrictEqual(r.said.concat(r.heard, r.hit.pet[1], r.hit.beg[1]).filter(t => /ニャ|ゴロゴロ|カカカ|フシャ|ふみふみ|ぺろぺろ|ワン/.test(t)), [], 'กระต่ายต้องไม่ส่งเสียงแมวหรือหมา');
  assert.deepStrictEqual(r.seq.slice(0, 4), ['turnOut', 'run', 'halt', 'sniff'], 'เห็นผีเสื้อต้องวิ่งไปแล้วหยุดดม: ' + r.seq.join(' ')); assert.strictEqual(r.hit.pet[0], 'pet'); assert.strictEqual(r.hit.beg[0], 'beg', 'ขออาหารต้องยืนสองขา');
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่าย: แอปยังไม่เปิดให้ผู้ใช้เห็น คนที่เลี้ยงกระต่ายยังเห็นอิโมจิเดิม · ท่าที่ปิดไว้เรียกแล้ว error บอกชื่อ', async (b, base) => {
  const p = await fresh(b, base);
  const e = await p.evaluate(() => { M.pet.sp = 1; saveM(); render(); try { PixelCat._t.frame('knead', 0, 'light', 'nousagi', 'none', null, 1); return ''; } catch (x) { return x.message; } });
  assert(/กระต่าย/.test(e) && /knead/.test(e), 'ต้องบอกชื่อท่าที่ขาด: ' + e);
  assert.strictEqual(await p.locator('#petcv').count(), 0, 'หน้าแรกของคนเลี้ยงกระต่ายต้องยังไม่มีผืนผ้าใบพิกเซล'); await p.getByText('🐰').first().waitFor();
  assert.deepStrictEqual(p.errors, []);
});

// ---------- ของเล่นของกระต่าย: ช่องละ 3 แบบ สุ่มวันละแบบ (เจ้าของ 2026-12-24 "เอาทุกท่าเลย แล้วสุ่มพฤติกรรมเอา") ----------
// BTOY = ตัวช่วยในหน้า: start(คีย์ของที่ซื้อ, แบบ, ตั้งค่า) เริ่มเล่นแบบนั้น · run(ทำทุกก้าว) เดินทีละ 25 ms จนนั่ง · view() ตัวกระต่ายหลังตัดด้วยช่องประตู แล้วให้ของเล่นชั้นหน้าวาดทับ คืนจุดที่เห็นและตาที่ถูกบัง
const BTOY = () => {
  const E = PixelCat._t, T = window.RIGT, X = E.speciesOf(1), K = X.toys, EYE = '#3b2b25', v = document.createElement('canvas'), t = document.createElement('canvas'); v.width = 160; v.height = 90; t.width = t.height = 48;
  const c = v.getContext('2d', { willReadFrequently: true }), hex = (d, i) => d[i + 3] === 255 ? '#' + [0, 1, 2].map(n => d[i + n].toString(16).padStart(2, '0')).join('') : null;
  window.BTOY = { E, T, X, K, ALL: Object.entries(K.KIND).flatMap(([k, L]) => L.map(n => [k, n])),
    start(k, kind, o = {}) { PixelCat.toys(['ball', 'wand', 'tower']); PixelCat.decor(o.decor || []); T.at(1, 'room', { stage: 2 }); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); if (o.seed != null) E.setRand(o.seed); E.setBox(false); K.use({ [k]: kind }); E.cat.x = o.x ?? 40; E.cat.dir = o.dir ?? 1; if (o.item != null) Object.assign(K.O[kind], { x: o.item, h: 0, up: 0 }); E.toyGo(k); },
    run(each, max = 2400) { let i = 0; for (; i < max; i++) { E.step(25); K.key(); const q = E.catPose(); each && each(q, i); if (E.cat.mode === 'sit' && !E.cat.tr) break; } return i; },
    view() { const [k, f] = E.catPose(), g = E.frame(k, f, 'light', X.coat, 'none', null, 1), X0 = Math.round(E.cat.x), Y0 = E.CY - Math.round(E.cat.ey || 0), bits = K.bits.splice(0); c.clearRect(0, 0, 160, 90); const cl = K.clip(c); t.getContext('2d').clearRect(0, 0, 48, 48); E.draw(t.getContext('2d'), g); c.drawImage(t, X0, Y0); if (cl) K.unclip(c, 'light');
      const a = c.getImageData(0, 0, 160, 90).data, eyes = [], body = []; K.front(c, 'light', {}); const b = c.getImageData(0, 0, 160, 90).data; K.bits.push(...bits); let all = 0;
      g.forEach((row, y) => row.forEach((p, x) => { const u = X0 + x, w = Y0 + y; if (!p || /rgba/.test(p)) return; if (p === EYE) all++; if (u < 0 || w < 0 || u > 159 || w > 89) return; const i = (w * 160 + u) * 4; if (!a[i + 3]) return; body.push([u, w]); if (p === EYE && hex(a, i) === EYE) eyes.push(hex(b, i) === EYE ? 0 : 1); })); return { body, all, seen: eyes.length, hid: eyes.reduce((m, n) => m + n, 0) }; } };
};
const bunRig = async p => { await rig(p); await p.evaluate(BTOY); };

test('กระต่าย: ของเล่นช่องละ 3 แบบ สุ่มเปลี่ยนทุกวันไม่ซ้ำเมื่อวาน อยู่แบบเดิมทั้งวัน · ข้ามเที่ยงคืนตอนเล่นอยู่ ของไม่เปลี่ยนกลางคัน', async (b, base) => {
  const p = await fresh(b, base); await bunRig(p);
  const r = await p.evaluate(() => {
    const { E, T, K, start, run } = window.BTOY, at = (d, h, m = 0) => E.setNow(new Date(2026, 11, 24 + d, h, m).getTime()), days = []; T.at(1); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); const day = () => JSON.stringify(K.today());
    for (let d = 0; d < 120; d++) { at(d, 0, 5); const a = day(); at(d, 13); const c = day(); at(d, 23, 55); if (a !== c || day() !== a) days.push('เปลี่ยนกลางวัน'); days.push(JSON.parse(a)); }
    start('ball', 'hay', { x: 0 }); at(0, 23, 59); for (let i = 0; i < 400 && E.cat.mode !== 'play'; i++) { E.step(25); K.key(); } const mode = E.cat.mode, was = K.today().ball; at(1, 0, 1); K.key(); E.step(25); const mid = K.today().ball; run(); K.today(); E.step(25); const out = { days, mode, was, mid, next: day(), want: null }; at(1, 12); out.want = JSON.stringify(days[1]); T.done(); return out;
  });
  assert.strictEqual(r.days.length, 120, 'ของเปลี่ยนระหว่างวัน'); const n = {};
  r.days.forEach((d, i) => { for (const k of ['ball', 'wand', 'tower']) { n[d[k]] = (n[d[k]] || 0) + 1; if (i) assert.notStrictEqual(d[k], r.days[i - 1][k], `วันที่ ${i} ช่อง ${k} ซ้ำเมื่อวาน`); } });
  assert.deepStrictEqual(Object.keys(n).sort(), ['carrot', 'castle', 'cups', 'dig', 'hang', 'hay', 'hut', 'tunnel', 'twig']); assert(Math.min(...Object.values(n)) >= 25, 'ทุกแบบต้องได้ออกใกล้เคียงกัน: ' + JSON.stringify(n));
  assert(new Set(r.days.map(d => JSON.stringify(d))).size >= 15, 'ชุดของห้องต้องหลากหลาย'); assert.deepStrictEqual([r.mode, r.mid], ['play', r.was], 'กำลังเล่นอยู่ของต้องไม่เปลี่ยน'); assert.strictEqual(r.next, r.want, 'เล่นจบแล้วต้องเป็นของวันใหม่');
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่าย: ห้องวาดของเล่นทั้ง 9 แบบแทนของแมว ทั้งกลางวันและกลางคืน ไม่หลุดกรอบ', async (b, base) => {
  const p = await fresh(b, base); await bunRig(p);
  const r = await p.evaluate(() => {
    const { E, T, K, ALL } = window.BTOY, out = {}, cv = () => document.querySelector('div[style*="z-index: 99"] canvas');
    const pic = () => { PixelCat.mount(cv(), { sp: 1, place: 'room', stage: 2, label: 'ทดสอบ' }); const d = cv().getContext('2d').getImageData(0, 0, 160, 90).data; return Array.from({ length: 14400 }, (_, i) => d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2]); };
    for (const tod of ['day', 'night']) for (const [k, kind] of ALL) { const shot = toys => { PixelCat.toys(toys); T.at(1, 'room', { stage: 2 }); E.setPlaying(false); E.setBox(false); E.setTod(tod); K.use({ [k]: kind }); E.cat.x = 300; return pic(); }, a = shot([]), c = shot([k]), P = []; c.forEach((v, i) => { if (v !== a[i]) P.push([i % 160, Math.floor(i / 160), v]); });
      out[tod + ' ' + kind] = { n: P.length, x0: Math.min(...P.map(q => q[0])), x1: Math.max(...P.map(q => q[0])), y0: Math.min(...P.map(q => q[1])), y1: Math.max(...P.map(q => q[1])), tone: T.tone(K, tod === 'night', c) }; }
    E.setPlaying(true); T.done(); return out;
  });
  const IN = { hay: [62, 82, 70, 88], cups: [66, 88, 62, 88], carrot: [62, 92, 72, 88], twig: [88, 128, 74, 88], dig: [84, 136, 58, 84], hang: [102, 141, 26, 84], hut: [0, 72, 40, 84], tunnel: [0, 70, 50, 86], castle: [0, 62, 29, 84] };
  for (const tod of ['day', 'night']) for (const [k, [x0, x1, y0, y1]] of Object.entries(IN)) { const q = r[tod + ' ' + k]; assert(q.n > 60 && q.x0 >= x0 && q.x1 <= x1 && q.y0 >= y0 && q.y1 <= y1, `${tod} ${k} ต้องเห็นในกรอบ ${IN[k]}: ${JSON.stringify(q)}`); assert(q.tone[1] > 40 && q.tone[0] >= q.tone[1] * .97, `${tod} ${k} ต้องใช้ชุดสีของช่วงวันนั้น ${q.tone}`); }
  assert.deepStrictEqual(p.errors, []);
});

// ของที่คาบ: เล่นจากทุกมุมห้อง จบทุกครั้ง คาบโดนของ ของไม่วาร์ป ไม่บังตา เท้าที่แตะพื้นไม่ไถล
for (const [kind, who] of [['hay', 'ลูกบอลหญ้าสาน'], ['cups', 'ถ้วยซ้อน'], ['carrot', 'ตุ๊กตาแครอท']]) for (const [decor, room] of [[[], 'ห้องว่าง'], [['daruma'], 'ห้องที่มีดารุมะ']]) test(`กระต่าย: ${who}อยู่ตรงไหนก็เล่นได้จนจบ คาบหรือดันโดนของ ของไม่วาร์ป ไม่บังตา ไม่ออกนอกฉาก · ${room}`, async (b, base) => {
  const p = await fresh(b, base); await bunRig(p);
  const r = await p.evaluate(([kind, decor]) => {
    const { E, T, X, K, start, run, view } = window.BTOY, out = []; let seed = decor.length ? 37 : 1;
    for (const item of [8, 24, 50, 78, 100, 124]) for (const x of [0, 60, 112]) for (const dir of [1, -1]) {
      start('ball', kind, { item, x, dir, decor, seed: seed++ }); const S = K.O[kind], o = { id: `${kind} ${item} กระต่าย ${x} ${dir} ${decor}`, poses: new Set(), out: 0, warp: 0, bite: 0, hid: 0, slip: 0, moved: 0, hugX: 0 }; let px = S.x, held = null, last = '', cx = 0;
      o.n = run(([k, f], i) => { o.poses.add(k.replace(/[RL]$/, '')); if (E.cat.x < E.XMIN || E.cat.x > E.XMAX) o.out++; const h = K.held(), dx = Math.abs(S.x - px); if (h && !held) o.bite = Math.max(o.bite, dx); if (!h && !held && !/^hug/.test(k)) o.warp = Math.max(o.warp, dx); if (/^hug/.test(k)) o.hugX = Math.max(o.hugX, E.cat.x); o.moved = Math.max(o.moved, Math.abs(S.x - item)); px = S.x; held = h;
        const m = /^(run|walk)[RL]$/.exec(k), q = m && X.gait[m[1]].hop[f], id = k + f + '|' + E.cat.sqI; if (E.cat.mode === 'play' && q && (q.a != null || q.z != null) && id === last && Math.abs(E.cat.x - cx) > 1e-6) o.slip++; last = id; cx = E.cat.x; if (i % 4 === 0 && E.cat.mode === 'play') o.hid += view().hid; });
      o.poses = [...o.poses]; o.end = [Math.round(S.x), S.h, K.held(), E.cat.ey || 0]; o.R = decor.length ? 125 : 136; out.push(o); }
    T.done(); return out;
  }, [kind, decor]);
  assert.strictEqual(r.length, 36); const all = new Set(r.flatMap(o => o.poses));
  for (const o of r) { const at = o.id + ' ' + JSON.stringify(o); assert(o.n < 2400, 'เล่นไม่จบ ' + at); assert.strictEqual(o.out, 0, 'ออกนอกฉาก ' + at); assert(o.bite <= 3, 'คาบไม่โดนของ ' + at); assert(o.warp <= 4, 'ของวาร์ป ' + at); assert.strictEqual(o.hid, 0, 'ของบังตา ' + at); assert.strictEqual(o.slip, 0, 'เท้าแตะพื้นแต่ตัวเลื่อน ' + at); assert(o.moved > 12, 'ของต้องขยับจริง ' + at); assert(o.hugX <= 90, 'นอนกอดแล้วหน้าถูกกระถางหน้าฉากบัง ' + at); assert(o.end[0] >= 8 && o.end[0] <= o.R && o.end[1] === 0 && o.end[2] === null && o.end[3] === 0, 'จบแล้วของต้องอยู่บนพื้นในห้อง ' + at); }
  for (const k of { hay: ['nudge', 'run', 'happy', 'toss'], cups: ['toss', 'nudge', 'happy'], carrot: ['toss', 'walk', 'hug', 'happy'] }[kind]) assert(all.has(k), `ต้องได้เห็นท่า ${k}: ${[...all].join(' ')}`);
  assert.deepStrictEqual(p.errors, []);
});

for (const [kind, who] of [['twig', 'กิ่งไม้'], ['dig', 'กระบะขุด'], ['hang', 'ราวแขวนผัก']]) test(`กระต่าย: ${who}เล่นได้จากทุกที่ในห้อง จบแล้วกลับมานั่งบนพื้น ของไม่บังตา · มีดารุมะแล้วของขยับหลบ`, async (b, base) => {
  const p = await fresh(b, base); await bunRig(p);
  const r = await p.evaluate(kind => {
    const { E, T, K, start, run, view } = window.BTOY, out = []; let seed = { twig: 1, dig: 17, hang: 33 }[kind];
    for (const decor of [[], ['daruma']]) for (const x of [0, 40, 80, 112]) for (const again of [0, 1]) { start('wand', kind, { x, decor, seed: seed++, dir: again ? -1 : 1 }); const o = { id: `${kind} กระต่าย ${x} ${decor}`, kind, poses: new Set(), out: 0, hid: 0, scraps: 0, at: K.spots() };
      o.n = run(([k], i) => { o.poses.add(k.replace(/[RL]$/, '')); if (E.cat.x < E.XMIN || E.cat.x > E.XMAX) o.out++; o.scraps = Math.max(o.scraps, K.bits.length); if (i % 4 === 0 && E.cat.mode === 'play') o.hid += view().hid; }); o.poses = [...o.poses]; o.end = [E.cat.ey || 0, K.held(), E.catPose()[0]]; out.push(o); }
    T.done(); return out;
  }, kind);
  assert.strictEqual(r.length, 16);
  for (const o of r) { const at = o.id + ' ' + JSON.stringify(o); assert(o.n < 2400, 'เล่นไม่จบ ' + at); assert.strictEqual(o.out, 0, 'ออกนอกฉาก ' + at); assert.strictEqual(o.hid, 0, 'ของบังตา ' + at); assert.deepStrictEqual(o.end, [0, null, 'sit'], at); assert(o.poses.includes({ twig: 'gnaw', dig: 'dig', hang: 'reach' }[o.kind]), 'ไม่ได้ทำท่าของชิ้นนี้ ' + at); if (o.kind === 'dig') assert(o.scraps > 5, 'ขุดแล้วเศษกระดาษต้องกระจาย ' + at); if (/daruma/.test(o.id)) assert(o.at.twig + 17 <= 125 && o.at.box + 43 <= 126 && o.at.hang + 21 <= 127, 'ของต้องไม่ทับดารุมะ ' + at); }
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่าย: บ้านไม้ อุโมงค์ ปราสาท มุดเข้าแล้วโผล่หน้าเห็นตาครบ ตัวไม่ทะลุผนัง · ลูบได้ หลับได้ ยกไม่ได้ · เรียกกินข้าวต้องออกมาก่อน · ของหายหรือสลับสัตว์ไม่ค้าง', async (b, base) => {
  const p = await fresh(b, base); await bunRig(p);
  const r = await p.evaluate(() => {
    const { E, T, K, start, run, view } = window.BTOY, out = []; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); const pose = () => E.catPose()[0];
    // ส่วนของตัวที่เห็นต้องอยู่ในช่องเท่านั้น
    const OK = { door: (x, y) => x >= 12 && x <= 41 && y >= 46 && y <= 79, hole: (x, y) => y < 66 || Math.hypot(x + .5 - 24, y + .5 - 66) < 13.4, top: (x, y) => y < 38 || x >= 14 && x < 40 && y < 55, open: x => x >= 52 }, box = () => { const q = E.cat.mode === 'play' && E.cat.sq ? E.cat.sq[E.cat.sqI] : null; return q ? q.clip : E.cat.on ? K.AT[K.spot()].clip : null; };
    for (const [kind, x] of [['hut', 3], ['hut', 90], ['tunnel', 20], ['tunnel', 110], ['castle', 0], ['castle', 100]]) for (const seed of [2, 5, 9]) { start('tower', kind, { x, seed }); const o = { id: `${kind} ${x} ${seed}`, kind, leak: 0, clips: 0, hid: 0, out: 0, poses: new Set() };
      const look = i => { if (E.cat.x < E.XMIN || E.cat.x > E.XMAX) o.out++; o.poses.add(pose()); const c = box(); if (c && i % 3 === 0) { const v = view(); o.clips++; o.hid += v.hid; o.leak += v.body.filter(([u, w]) => !OK[c](u, w)).length; } };
      o.n = run((_, i) => look(i)); o.on = [E.cat.on, K.spot(), E.liftable()]; const v = view(); o.eyes = [v.seen, v.all]; PixelCat.poke(E.zoneAt(E.cat.x + 24, 40), E.cat.x + 24, 40); o.pet = [pose(), K.clip(document.createElement('canvas').getContext('2d'))]; Object.assign(E.cat, { mode: 'curl', t: 0, dur: 1e9 }); for (let i = 0; i < 80 && (pose(), E.cat.tr); i++) { E.step(25); K.key(); } o.sleep = pose(); PixelCat.act('yawn', 900); o.stay = E.cat.on;
      Object.assign(E.cat, { mode: 'sit', t: 0, dur: 1e9 }); PixelCat.act('eat', 900); for (let i = 0; i < 600 && (E.cat.mode === 'play' || E.cat.tr); i++) { E.step(25); K.key(); look(i); } o.eat = [E.cat.on, E.cat.ey, pose()];
      start('tower', kind, { x, seed }); run(); PixelCat.toys([]); o.gone = [E.cat.on, E.cat.ey, pose()]; start('tower', kind, { x, seed }); run(); PixelCat.mount(document.querySelector('div[style*="z-index: 99"] canvas'), { sp: 0, place: 'room', stage: 2, label: 'ทดสอบ' }); o.cat = [E.cat.on, E.cat.ey, pose()];
      o.poses = [...o.poses]; out.push(o); }
    // อยู่ข้างในนานๆ: ย้ายจุด หดกลับ โผล่ใหม่ แล้วออกมาเองในที่สุด
    const long = {}; for (const kind of ['hut', 'tunnel', 'castle']) { const L = long[kind] = { spots: new Set(), left: 0, bad: 0 }; for (let seed = 1; seed < 7; seed++) { start('tower', kind, { x: 40, seed }); for (let i = 0; i < 9000; i++) { E.step(50); K.key(); if (E.cat.on) L.spots.add(K.spot()); if (E.cat.x < E.XMIN || E.cat.x > E.XMAX) L.bad++; if (i > 200 && !E.cat.on && E.cat.mode === 'sit') { L.left++; if (E.cat.ey) L.bad++; break; } } } L.spots = [...L.spots]; }
    T.done(); return { out, long };
  });
  const SLEEP = { in: 'nest', hole: 'nest', top: 'nestUp', roof: 'curl' }, SPOT = { hut: ['in', 'roof'], tunnel: ['hole'], castle: ['top'] }, got = new Set();
  for (const o of r.out) { const at = o.id + ' ' + JSON.stringify(o), s = o.on[1]; got.add(s); assert(o.n < 2400, 'เข้าไม่สำเร็จ ' + at); assert.strictEqual(o.on[0], 'tower', at); assert(SPOT[o.kind].includes(s), at); assert.strictEqual(o.on[2], false, 'อยู่ข้างในต้องยกไม่ได้ ' + at); assert.strictEqual(o.out, 0, 'ออกนอกฉาก ' + at); assert.strictEqual(o.leak, 0, 'ตัวทะลุผนัง ' + at); assert.strictEqual(o.hid, 0, 'ของบังตา ' + at); if (s !== 'roof') assert(o.clips > 8, at);
    assert(o.eyes[0] === o.eyes[1] && o.eyes[1] >= 12, 'ต้องเห็นตาครบสองข้าง ' + at); assert.match(o.pet[0], /^pet(Up)?$/, at); assert.strictEqual(o.sleep, SLEEP[s], at); assert.strictEqual(o.stay, 'tower', at); assert.deepStrictEqual(o.eat, [null, 0, 'eat'], 'ออกมาแล้วค่อยกิน ' + at); assert.deepStrictEqual(o.gone, [null, 0, 'sit'], 'ของหายระหว่างอยู่ข้างใน ' + at); assert.deepStrictEqual(o.cat, [null, 0, 'sit'], 'สลับเป็นแมวต้องไม่ค้าง ' + at); }
  assert.deepStrictEqual([...got].sort(), ['hole', 'in', 'roof', 'top']); assert.deepStrictEqual(r.long.hut.spots.sort(), ['in', 'roof'], 'บ้านไม้ต้องได้ทั้งนั่งในบ้านและขึ้นหลังคา'); for (const k in r.long) assert(r.long[k].left >= 5 && !r.long[k].bad, `${k} ต้องออกมาเองได้: ${JSON.stringify(r.long[k])}`);
  assert.deepStrictEqual(p.errors, []);
});

test('กระต่าย: เล่นชิ้นเดิมแต่ละครั้งไม่เหมือนกัน (สุ่มจำนวนรอบ ท่า และตอนจบ) · ปล่อยให้อยู่เองหลายวันได้เล่นครบ 9 แบบ', async (b, base) => {
  const p = await fresh(b, base); await bunRig(p);
  const r = await p.evaluate(() => {
    const { E, T, K, ALL, start, run } = window.BTOY, ways = {}, seen = {}; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const [k, kind] of ALL) { const S = new Set(); for (let seed = 1; seed <= 16; seed++) { start(k, kind, { x: 40, seed }); let last = '', L = []; run(([q]) => { q = q.replace(/[RL]$/, ''); if (q !== last) L.push(last = q); }); if (k === 'tower') { for (let i = 0; i < 1200 && E.cat.on; i++) { E.step(100); const q = E.catPose()[0].replace(/[RL]$/, '') + K.spot(); if (q !== last) L.push(last = q); } } S.add(L.join(' ')); } ways[kind] = S.size; }
    const same = ALL.filter(([k, kind]) => { const go = () => { start(k, kind, { x: 40, seed: 7 }); const L = []; run(([q, f]) => L.push(q + f + '|' + E.cat.x.toFixed(2))); return L.join(); }; return go() !== go(); }).map(q => q[1]);
    PixelCat.toys(['ball', 'wand', 'tower']); PixelCat.decor([]); for (let d = 0; d < 12; d++) { T.at(1, 'room', { seed: d + 1, fam: 9 }); E.setNow(new Date(2026, 3, 22 + d, 12).getTime()); E.setRand(d + 1); K.use({}); E.setNow(new Date(2026, 3, 22 + d, 12).getTime()); for (let i = 0; i < 9000; i++) { E.step(100); if (['ball', 'wand', 'tower'].includes(E.cat.then)) { const q = K.today()[E.cat.then]; seen[q] = (seen[q] || 0) + 1; } } }
    T.done(); return { ways, seen, same };
  });
  for (const [k, n] of Object.entries(r.ways)) assert(n >= 3, `${k} ต้องเล่นได้อย่างน้อย 3 แบบ: ${JSON.stringify(r.ways)}`);
  assert.deepStrictEqual(r.same, [], 'ตัวสุ่มชุดเดิมต้องเล่นเหมือนเดิมทุกก้าว (ต้องเรียก Math.random ปัจจุบัน ไม่จำตัวเก่าไว้)');
  assert.strictEqual(Object.keys(r.seen).length, 9, 'ต้องได้เล่นครบทุกชิ้น: ' + JSON.stringify(r.seen)); assert.deepStrictEqual(p.errors, []);
});

test('กระต่าย: ย้ายที่ระหว่างคาบของ ของตกลงพื้นตรงนั้น ไม่หายไม่ลอยค้าง', async (b, base) => {
  const p = await fresh(b, base); await bunRig(p);
  const r = await p.evaluate(() => {
    const { E, T, K, start } = window.BTOY, out = {}; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const kind of ['cups', 'carrot']) { start('ball', kind, { item: 70, x: 10, seed: 4 }); const S = K.O[kind]; for (let i = 0; i < 2400 && !(K.held() && S.h > 6); i++) { E.step(25); K.key(); } const o = out[kind] = { held: K.held(), h: S.h, x: S.x }; T.at(1, 'garden'); o.after = K.held(); for (let i = 0; i < 80; i++) { E.step(25); K.key(); } T.at(1, 'room'); o.end = [S.h, Math.abs(S.x - o.x) <= 1, S.low]; }
    T.done(); return out;
  });
  for (const k in r) { assert.strictEqual(r[k].held, k); assert.strictEqual(r[k].after, null); assert.deepStrictEqual(r[k].end, [0, true, 0], k + ' ' + JSON.stringify(r[k])); }
  assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือของเล่นที่เจ้าของอนุมัติ 2026-12-24 จาก commit a38712f (ตัวของ ไม่รวมฉาก) · ชิ้นที่เจ้าของยังไม่ได้ดูอยู่ใน WAIT_BUN_PROP
const BUN_PROP = { 'hay-light': 'a961799a94', 'hay-dark': 'ff2c9e7fa8', 'cups-light': '8c18f0fb6e', 'cups-dark': 'f68db1127e', 'carrot-light': '70a3eb841d', 'carrot-dark': 'd16d456892', 'twig-light': '2b4c9383cd', 'twig-dark': 'd17c3a0fef', 'dig-light': '2746732605', 'dig-dark': '80e2a39abf', 'hang-light': 'a6d842a845', 'hang-dark': 'c5bb94a661', 'hut-light': '62adeaf7c9', 'hut-dark': '927e1830e7', 'tunnel-light': 'b4bbb6fea7', 'tunnel-dark': '5878177768', 'castle-light': 'a85a360523', 'castle-dark': 'd457fc9f8e' }, WAIT_BUN_PROP = [];
test('กระต่าย: ของเล่น 9 แบบ (ตัวของ ไม่รวมฉาก) ตรงกับที่เจ้าของอนุมัติทุกพิกเซล กลางวันและกลางคืน', async (b, base) => {
  const p = await fresh(b, base); await bunRig(p);
  const pics = await p.evaluate(WAIT => {
    const { E, T, K, ALL } = window.BTOY, out = {}; for (const [k, kind] of ALL) if (!WAIT.includes(kind)) for (const sk of ['light', 'dark']) { PixelCat.toys([k]); T.at(1, 'room', { stage: 2 }); E.setNow(new Date('2026-04-22T12:00:00').getTime()); K.use({ [k]: kind }); const v = document.createElement('canvas'); v.width = 160; v.height = 90; const c = v.getContext('2d'); K.back(c, sk, {}); K.front(c, sk, {}); out[kind + '-' + sk] = Array.from(c.getImageData(0, 0, 160, 90).data).join(); }
    T.done(); return out; }, WAIT_BUN_PROP);
  const now = Object.fromEntries(Object.entries(pics).map(([k, s]) => [k, require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 10)]));
  assert.deepStrictEqual(now, BUN_PROP, 'ภาพของที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน BUN_PROP: ' + JSON.stringify(now)); assert.deepStrictEqual(p.errors, []);
});

// ---------- ออนเซ็นกระต่าย: ทรายอุ่น 砂風呂 ไม่ใช้น้ำ (เจ้าของ 2026-12-24 "เลือกแบบ ค ทรายอุ่น") ----------
test('กระต่าย: ออนเซ็นมีกระบะทรายอุ่น เดินจากตรงไหนก็กระโดดข้ามขอบลงได้ ขุดทรายแล้วทรายกลบถึงคอ หน้าไม่ถูกบัง ผ้าบนหัว ชุดอยู่ในตะกร้า · ลูบได้ ยกไม่ได้ · พักไม่นานก็สะบัดทรายออกเอง · แมวไม่มีกระบะ ชิบะยังเป็นถัง', async (b, base) => {
  const p = await fresh(b, base); await toyRig(p); await p.evaluate(BTOY);
  const r = await p.evaluate(() => {
    const { E, T, pic, box } = window.TOYT, { K, view } = window.BTOY, X = E.speciesOf(1), out = { go: [] }, pose = () => E.catPose()[0], see = o => pic({ sp: 1, place: 'onsen', ...o });
    const at = (x, o = {}) => { T.at(o.sp ?? 1, 'onsen', { stage: 2, ...o }); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); if (o.seed) E.setRand(o.seed); E.setPlaying(false); K.bits.length = 0; Object.assign(E.cat, { x, mode: 'sit', dur: 1e9 }); }, bub = document.querySelector('div[style*="z-index: 99"] > div'), tick = (n, f) => { E.setPlaying(true); let i = 0; for (; i < n; i++) { bub.classList.remove('on'); E.step(20); K.key({ P: true, t: i * 20 }); if (f && f(i) === false) break; } E.setPlaying(false); return i; };
    at(0); const bun = see(); at(0, { sp: 0 }); const cat = see({ sp: 0 }); at(0, { sp: 2 }); const dog = see({ sp: 2 }); out.box = box(bun, cat, 60); out.dog = box(bun, dog, 60).n;
    out.night = (() => { at(0); E.setTod('night'); const a = see(); E.setTod('day'); const m = L => { let s = 0; for (let y = 76; y < 83; y++) for (let x = 86; x < 126; x++) { const v = L[y * 160 + x]; s += (v >> 16) + (v >> 8 & 255) + (v & 255); } return s; }; return m(a) / m(bun); })();
    out.nightSand = (() => { const lum = sk => { at(0); PixelCat.bathGo(true); const v = document.createElement('canvas'); v.width = 160; v.height = 90; const c = v.getContext('2d'); K.front(c, sk, {}); const d = c.getImageData(94, 68, 24, 5).data; let s = 0; for (let i = 0; i < d.length; i++) if (i % 4 < 3) s += d[i]; return s; }; return lum('dark') / lum('light'); })();
    out.catBath = (() => { at(40, { sp: 0 }); return PixelCat.bathGo(); })(); T.at(1, 'room'); out.room = PixelCat.bathGo();
    // ตั้งแต่ลงกระบะจนทรายกลบ ตาต้องไม่ถูกบังแม้เฟรมเดียว
    const face = o => { const v = view(); if (v.hid) o.hid = (o.hid || 0) + v.hid; o.faces = (o.faces || 0) + 1; };
    for (const x of [-2, 20, 46, 70, 82, 95, 114]) { at(x, { acc: 'straw,hanten' }); const o = { x, poses: [], low: 99, out: 0, digs: 0, grains: 0 }; o.ok = PixelCat.bathGo(); let pu = 0; o.n = tick(1500, () => { const k = pose(); if (o.poses[o.poses.length - 1] !== k) o.poses.push(k); if (E.cat.x < E.XMIN || E.cat.x > E.XMAX) o.out++; o.grains = Math.max(o.grains, K.bits.length); const q = E.cat.sq && E.cat.sq[E.cat.sqI]; if (E.cat.mode === 'play' && /^run/.test(q.k) && q.pk) { const u = E.cat.t / q.d; if (pu < .5 && u >= .5) o.low = E.cat.ey; pu = u; } if (E.cat.on === 'tub') face(o); return !(E.cat.on === 'tub' && E.cat.mode === 'sit'); }); o.end = [E.cat.on, E.cat.x, E.cat.ey, pose(), K.mound()]; out.go.push(o); }
    // กลบแล้ว: ทุกท่าที่ทำในทรายได้ หน้าโผล่ทั้งหน้าถึงปาก ไม่มีไอน้ำหรือทรายทับ (x 11–36 = ความกว้างหัว เส้นสั่นข้างหูไม่ใช่หน้า)
    const cover = []; for (const [k, m] of [['sit', 'sit'], ['nest', 'curl'], ['pet', 'pet'], ['yawn', 'yawn'], ['slowBlink', 'sblink'], ['annoyed', 'annoy']]) for (const f of X.dur[k].map((_, i) => i)) { at(20); PixelCat.bathGo(true); Object.assign(E.cat, { mode: m, t: 0, dur: 1e9 }); const P = X.poses[k](f), Y = E.CY - Math.round(E.cat.ey), v = document.createElement('canvas'); v.width = 160; v.height = 90; const c = v.getContext('2d'); K.front(c, 'light', {}); const a = c.getImageData(0, 0, 160, 90).data; for (const [x, y, , tag] of P.decals) if (tag !== 'fur' && y > 14 && x > 10 && x < 37 && a[((Y + y) * 160 + E.cat.x + x) * 4 + 3]) cover.push([k, f, x, y].join('.')); }
    out.cover = [...new Set(cover)].slice(0, 8);
    at(20); PixelCat.bathGo(true); out.now = [E.cat.on, E.cat.x, pose(), K.mound()]; const a = see({ acc: 'none' }), c = see({ acc: 'straw,scarf,hanten' }); out.bare = box(a, c); out.stay = [E.cat.on, K.mound()]; const top = document.createElement('canvas'); top.width = 160; top.height = 90; K.front(top.getContext('2d'), 'light', {}); const over = top.getContext('2d').getImageData(0, 0, 160, 90).data, low = view().body.filter(([, y]) => y >= 66); out.chest = [low.length, low.filter(([u, w]) => over[(w * 160 + u) * 4 + 3] < 255).length];
    out.lift = E.liftable(); out.zone = E.zoneAt(106, 50); PixelCat.poke('head', 106, 50); out.pet = pose(); Object.assign(E.cat, { mode: 'curl', t: 0, dur: 1e9 }); out.nap = pose();
    Object.assign(E.cat, { mode: 'sit', t: 0, dur: 1e9 }); PixelCat.act('eat', 900); const seen = [], said = new Set(); tick(500, () => { seen.push(pose()); said.add(T.text()); return E.cat.mode === 'play'; }); out.eat = [E.cat.on, E.cat.ey, pose(), seen.includes('groomLeg'), K.mound()];
    out.mins = []; for (const seed of [1, 2, 3, 4, 5, 6]) { at(20, { seed }); PixelCat.bathGo(true); out.mins.push(tick(6000, () => { said.add(T.text()); return !!E.cat.on; }) * 20 / 6e4); out.left = (out.left || 0) + (E.cat.on ? 1 : 0); }
    out.said = [...said].filter(Boolean); at(20); PixelCat.bathGo(true); pic({ sp: 1, place: 'garden' }); out.moved = [E.cat.on, E.cat.ey, K.mound()]; at(46); PixelCat.bathGo(); tick(1500, () => K.bits.length < 9); const flying = K.bits.length; pic({ sp: 1, place: 'garden' }); out.left2 = [flying > 8, K.bits.length]; E.setPlaying(true); T.done(); return out;
  });
  assert(r.box.n > 300 && r.box.x0 >= 0 && r.box.x1 <= 134 && r.box.y1 <= 88, 'ต้องเห็นกระบะ ' + JSON.stringify(r.box)); assert(r.dog > 200, 'ชิบะต้องยังเป็นถังไม้'); assert(r.night < .75 && r.nightSand < .75, 'กลางคืนกระบะและทรายต้องมืดลง ' + [r.night, r.nightSand]); assert.deepStrictEqual([r.catBath, r.room], [false, false], 'แมวและที่อื่นไม่มีกระบะ');
  for (const o of r.go) { const at = JSON.stringify(o); assert(o.ok && o.n < 1500, 'ต้องไปถึงกระบะ ' + at); assert.strictEqual(o.out, 0, at); assert.deepStrictEqual(o.end, ['tub', 82, 13, 'sit', 1], at); assert(['digR', 'digL', 'nest'].every(k => o.poses.includes(k)), 'ต้องขุดสองฝั่งแล้วนอนให้ทรายกลบ ' + at); assert(o.low >= 13, 'ตอนข้ามขอบ เท้าต้องอยู่เหนือขอบ ' + at); assert(o.faces > 100 && !o.hid, 'ทรายหรือขอบกระบะบังตา ' + at); assert(o.grains > 8, 'ต้องมีเม็ดทรายกระเด็นตอนขุด ' + at); }
  assert.deepStrictEqual(r.cover, [], 'หน้าต้องไม่มีทรายหรือไอน้ำทับ'); assert.deepStrictEqual(r.now, ['tub', 82, 'sit', 1]); assert.deepStrictEqual(r.stay, ['tub', 1], 'วาดหน้าใหม่แล้วต้องยังอยู่ในทราย'); assert(r.chest[0] > 100 && r.chest[1] === 0, 'ตัวใต้คางต้องถูกทรายกลบ [มี, ยังเห็น] ' + r.chest); assert(r.bare.n > 40 && r.bare.x1 < 81 && r.bare.y0 > 72, 'ชุดต้องอยู่ในตะกร้าข้างกระบะ ไม่อยู่บนตัว ' + JSON.stringify(r.bare));
  assert.deepStrictEqual([r.lift, r.zone, r.pet, r.nap], [false, 'head', 'pet', 'nest']); assert.deepStrictEqual(r.eat, [null, 0, 'eat', true, 0], 'ต้องออกจากทรายและสะบัดก่อนกิน');
  assert(r.left === 0 && Math.max(...r.mins) < 1.4, 'พักแล้วต้องออกเอง ' + r.mins); assert(new Set(r.mins).size > 1, 'เวลาพักต้องไม่เท่ากันทุกครั้ง'); assert(r.said.includes('プルプルッ') && !r.said.some(t => /ニャ|ワン|ゴロゴロ/.test(t)), 'เสียง: ' + r.said); assert.deepStrictEqual(r.moved, [null, 0, 0], 'ย้ายที่แล้วต้องไม่ค้างในทราย'); assert.deepStrictEqual(r.left2, [true, 0], 'ย้ายที่ตอนกำลังขุด เม็ดทรายต้องไม่ตามไป'); assert.deepStrictEqual(p.errors, []);
});

test('กระต่าย: หน้าต่างโกยทราย ลากช้อนแล้วฝุ่นหลุดตลอดเส้นที่ลาก ทรายสูงขึ้นไม่ปิดปาก หน้าจอไม่เลื่อนตาม · ฝุ่นไม่อยู่บนหน้าและหู · ฝุ่นหมดแล้วค่อยวางผ้าได้ · ทำค้างไว้กลับมาต่อได้ ใช้คีย์บอร์ดได้', async (b, base) => {
  const ctx = await b.newContext({ viewport: { width: 820, height: 1100 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await fresh({ newContext: () => ctx }, base);
  const set = (coat, dust, gone) => p.evaluate(([coat, dust, gone]) => { document.querySelectorAll('#wcv').forEach(v => v.remove()); if (window.W) window.W.stop(); const cv = document.createElement('canvas'); cv.id = 'wcv'; cv.style.cssText = 'position:absolute;left:100px;top:200px;width:480px;height:480px;z-index:99;background:#f5e9d8'; document.body.style.minHeight = '3000px'; document.body.append(cv);
    window.WL = { left: [], gone: [], done: 0 }; window.W = PixelCat.wash(cv, { sp: 1, coat, dust, gone, onRub: (g, l) => { window.WL.left.push(l); window.WL.gone = g; } }); const face = PixelCat._t.speciesOf(1).poses.sit(0).decals.filter(d => d[3] !== 'fur'), P = window.W.points();
    return { P, face: P.filter(([x, y]) => face.some(([u, v]) => Math.abs(u - x) < 2 && Math.abs(v - y) < 2)).length, left: window.W.left(), mound: window.W.mound() }; }, [coat, dust, gone]);
  const coats = await p.evaluate(() => Object.keys(PixelCat._t.speciesOf(1).coats)); for (const c of coats) for (const n of [5, 9, 14]) { const q = await set(c, n, []); assert.strictEqual(q.P.length, n, `${c} ฝุ่น ${n} จุดต้องครบ`); assert.strictEqual(q.face, 0, c + ' ฝุ่นบังหน้า'); assert(q.P.every(([, y]) => y >= 16 && y < 40), 'ฝุ่นต้องไม่อยู่บนหู (หูขยับตอนถูกถู) และอยู่เหนือขอบกระบะ'); assert.deepStrictEqual([q.left, q.mound], [n, 0]); }
  const cdp = await ctx.newCDPSession(p), pt = (x, y) => [{ x: 100 + x * 10 + 5, y: 200 + y * 10 + 5 }], send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await set('nousagi', 9, []); await send('touchStart', pt(24, 44)); for (const y of [43.7, 40, 30, 20, 8]) await send('touchMove', pt(24, y)); await p.waitForTimeout(300); await send('touchEnd', []); assert.strictEqual(await p.evaluate(() => scrollY), 0, 'ลากขึ้นลงบนตัว หน้าจอต้องไม่เลื่อนตาม');
  const { P } = await set('nousagi', 9, []);
  assert.strictEqual(await p.evaluate(() => window.W.towel()), false, 'ยังมีฝุ่น วางผ้าไม่ได้');
  // ปัดเร็ว: สองจุดห่างกันเกือบทั้งตัว ฝุ่นระหว่างทางต้องหลุดด้วย
  const row = P.filter(([, y]) => y < 22), y0 = Math.round(row.reduce((m, q) => m + q[1], 0) / row.length), pass = P.map((q, i) => [q, i]).filter(([q]) => Math.abs(q[1] - y0) <= 2).map(q => q[1]); await send('touchStart', pt(6, y0)); await send('touchMove', pt(7, y0)); await send('touchMove', pt(42, y0)); await snap(p, 'scoop', { animations: true });
  const mid = await p.evaluate(() => ({ ...window.WL, now: window.W.left(), y: scrollY, mound: window.W.mound() })); assert(pass.length > 1 && pass.every(i => mid.gone.includes(i)), 'ปัดเร็วแล้วฝุ่นบนเส้นที่ผ่านต้องหลุดครบ ' + JSON.stringify([pass, mid])); assert(mid.now > 0 && mid.now < 9); assert.strictEqual(mid.y, 0, 'หน้าจอต้องไม่เลื่อนตามนิ้ว'); assert(mid.mound > 0 && mid.mound < 1, 'ทรายต้องสูงขึ้นตามที่โกย ' + mid.mound);
  await p.waitForTimeout(300); await send('touchEnd', []); const again = await set('nousagi', 9, mid.gone); assert.strictEqual(again.left, mid.now, 'กลับมาต่อแล้วฝุ่นที่หลุดไปต้องไม่กลับมา'); assert(again.mound > 0, 'กลับมาต่อแล้วทรายต้องไม่เริ่มใหม่');
  await p.locator('#wcv').focus(); for (let i = 0; i < mid.now; i++) await p.keyboard.press('Enter'); assert.deepStrictEqual(await p.evaluate(() => [window.W.left(), window.W.mound()]), [0, 1], 'กด Enter ทีละจุดได้');
  // ทรายสูงสุดแล้ว ปากและตายังเห็น
  await p.waitForTimeout(700); const face = await p.evaluate(() => { const cv = document.querySelector('#wcv'), d = cv.getContext('2d').getImageData(0, 0, 48, 48).data, at = (x, y) => '#' + [0, 1, 2].map(n => d[(y * 48 + x) * 4 + n].toString(16).padStart(2, '0')).join(''); let eye = 0, nose = 0; for (let y = 16; y < 40; y++) for (let x = 8; x < 40; x++) { if (at(x, y) === '#3b2b25') eye++; if (at(x, y) === '#d86a6e') nose++; } return [eye, nose]; }); assert(face[0] >= 6 && face[1] >= 2, 'ทรายปิดหน้า ' + face);
  assert.strictEqual(await p.evaluate(() => window.W.towel(() => { window.WL.done++; })), true); await p.waitForTimeout(900); await snap(p, 'towel', { animations: true }); await p.waitForFunction(() => window.WL.done > 0, null, { timeout: 6000 }); await snap(p, 'done', { animations: true });
  assert.strictEqual(await p.evaluate(() => window.W.towel()), false, 'วางผ้าได้ครั้งเดียว'); await p.waitForTimeout(300); assert.strictEqual(await p.evaluate(() => window.WL.done), 1);
  // ปิดแอนิเมชันในเครื่อง: ทำได้ครบทุกขั้น จบทันที
  assert.deepStrictEqual(await p.evaluate(() => { PixelCat._t.setPlaying(false); const cv = document.createElement('canvas'); document.body.append(cv); let n = 0; const W = PixelCat.wash(cv, { sp: 1, coat: 'shiro', dust: 6, onRub: () => n++ }); for (let i = 0; i < 6; i++) cv.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); let done = 0; const ok = W.towel(() => done++); PixelCat._t.setPlaying(true); W.stop(); cv.remove(); return [n, W.left(), ok, done]; }), [6, 0, true, 1]);
  assert.deepStrictEqual(p.errors, []); await ctx.close();
});

// ลายนิ้วมือกระบะทรายที่เจ้าของอนุมัติ 2026-12-24 (จาก commit 7a30c46 ที่เจ้าของดู) ตัวกระต่ายในภาพเป็นรุ่นนุ่มที่อนุมัติ 2026-12-25: sand ว่าง · soak กลบแล้ว · wash หน้าต่างโกยทรายตอนเริ่มและตอนจบ · แบบที่เจ้าของยังไม่ได้ดูของจริงอยู่ใน WAIT_BUN_SAND
const BUN_SAND = { 'sand-light': '697206408b', 'sand-dark': 'bb76e6cf58', 'soak-light': '68332cc1e4', 'soak-dark': '726fc63656', 'wash-start': '4b032cd8e3', 'wash-full': 'b655ff1155', 'wash-end': '0128b2d2bf' }, WAIT_BUN_SAND = [];
test('กระต่าย: กระบะทรายและหน้าต่างโกยทราย (ตัวของ ไม่รวมฉาก) ตรงกับที่เจ้าของอนุมัติทุกพิกเซล กลางวันและกลางคืน', async (b, base) => {
  const p = await fresh(b, base); await bunRig(p);
  const pics = await p.evaluate(() => { const { E, T, K } = window.BTOY, out = {}, shot = f => { const v = document.createElement('canvas'); v.width = 160; v.height = 90; f(v.getContext('2d')); return Array.from(v.getContext('2d').getImageData(0, 0, 160, 90).data).join(); };
    PixelCat.toys([]); T.at(1, 'onsen', { stage: 2 }); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setPlaying(false); for (const on of [false, true]) { if (on) PixelCat.bathGo(true); for (const sk of ['light', 'dark']) out[(on ? 'soak-' : 'sand-') + sk] = shot(c => { K.back(c, sk, {}); K.front(c, sk, {}); }); }
    const cv = document.createElement('canvas'), W = PixelCat.wash(cv, { sp: 1, coat: 'nousagi', dust: 9 }), px = () => Array.from(cv.getContext('2d').getImageData(0, 0, 48, 48).data).join(); out['wash-start'] = px(); for (let i = 0; i < 9; i++) cv.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); out['wash-full'] = px(); W.towel(); out['wash-end'] = px(); E.setPlaying(true); T.done(); return out; });
  assert.strictEqual(new Set(Object.values(pics)).size, 7, 'ภาพแต่ละขั้นต้องต่างกัน'); const now = Object.fromEntries(Object.entries(pics).filter(([k]) => !WAIT_BUN_SAND.includes(k.split('-')[0])).map(([k, v]) => [k, require('crypto').createHash('sha256').update(v).digest('hex').slice(0, 10)]));
  assert.deepStrictEqual(now, BUN_SAND, 'ภาพของที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน BUN_SAND: ' + JSON.stringify(now)); assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือรูปอาหารกระต่ายที่เจ้าของอนุมัติ 2026-12-24 จาก commit f0492a1 ที่เจ้าของดู (ตารางใน js/foodart.js และสีที่ใช้) · รูปที่เจ้าของยังไม่ได้ดูของจริงอยู่ใน WAIT_BUN_FOOD ('*' = ทุกรูป)
const BUN_FOOD = { rcmaki: 'd14a0819dc', roni: '7a6c2c8242', rzudon: 'bb94de6e63', rvsushi: '2bb545d3c6', rtea: '1fa5f85811', rvdango: 'a3fc451425', rtops: 'a057003f5d', rcarrot: 'be9be324e1', rapple: 'c9c14e57af', rtreat: 'a868a31807', rdry: '42ee01adfd', rcabbage: 'e62915fa5b', rpaprika: '9abd1ad813', rsalad: 'aa4a814dc7', rpeas: 'a6556aa312', rcfish: 'ddbce4924e', rvbento: '3c650f1687', rmint: '12c47ab16e', rvpudding: '35a35c06ce', rfice: 'f64cc3f250', rtimothy: 'de8178b768', rherb: '63c52e1b03', rbasil: '620a82d986', rmeadow: '957f944015', rberry: 'f5326b7dbb' }, WAIT_BUN_FOOD = [];
test('กระต่าย: เมนู 26 ชนิดเปลี่ยนครบทุกชนิด รหัส ราคา และผลเท่าเมนูแมว · ตลาดเช้าและของว่างคอนบินิเป็นผักสด ที่อื่นเป็นเมนูญี่ปุ่นจากผัก · ไม่มีเนื้อ ปลา ไข่ นม ข้าว ขนมปัง · ชื่อญี่ปุ่นเป็นคะนะ · รูปครบ 32×32 · เมนูแมว เมนูหมา และแอปยังเหมือนเดิม', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const D = FOOD.map(f => foodFor(f, 1)), bad = [], art = d => d.art || d.k;
    D.forEach((d, i) => { const f = FOOD[i]; for (const k of ['k', 'e', 'b', 'h', 'me', 'map', 'src', 'c', 'fresh', 'warm', 'from']) if (d[k] !== f[k]) bad.push(d.k + ' ' + k + ' ไม่เท่าเมนูแมว'); if (d.n === f.n) bad.push(d.k + ' ยังเป็นของแมว'); for (const k of ['jp', 'mjp']) { if (!f[k] !== !d[k]) bad.push(d.k + ' ' + k + ' ขาดหรือเกิน'); if (f[k] && d[k] === f[k] && d.k !== 'fudon') bad.push(d.k + ' ชื่อญี่ปุ่นยังเป็นของแมว'); if (d[k] && !/^[ぁ-ゖァ-ヺー]+$/.test(d[k])) bad.push(d.k + ' ชื่อญี่ปุ่นต้องเป็นคะนะ'); }
      const a = FOODART[art(d)]; if (!a || art(d) === art(f)) return bad.push(d.k + ' ไม่มีรูปของกระต่าย'); if (a.length !== 32 || a.some(q => [...q].length !== 32 || q.length !== 32)) bad.push(d.k + ' รูปไม่ใช่ 32×32'); a.join('').split('').forEach(ch => { if (ch !== '.' && !FPAL[ch]) bad.push(d.k + ' ไม่มีสี ' + ch); }); if (a.join('').replace(/[.B]/g, '').length < 200) bad.push(d.k + ' รูปเล็กเกินไป'); });
    const draw = (k, sp) => { const c = document.createElement('canvas'); c.width = c.height = 32; c.dataset.food = k; if (sp) c.dataset.sp = sp; foodDraw(c); return Array.from(c.getContext('2d').getImageData(0, 0, 32, 32).data).join(); };
    return { bad, names: D.map(d => d.n), at: Object.fromEntries(D.map(d => [d.k, d.n])), pics: new Set(D.map(d => draw(d.k, 1))).size, same: FOOD.filter(f => draw(f.k, 1) === draw(f.k)).map(f => f.k), cat: FOOD.every(f => JSON.stringify(foodFor(f, 0)) === JSON.stringify(f)), dog: foodFor(FOOD.find(f => f.k === 'udon'), 2).n, dup: Object.keys(FPAL).length === new Set(Object.values(FPAL).map(c => c.toLowerCase())).size,
      art: Object.fromEntries([...new Set(Object.values(FOOD_SP[1]).map(v => v.art))].map(k => [k, FOODART[k].map(q => [...q].map(ch => FPAL[ch] || '-').join()).join('/')])) };
  });
  assert.deepStrictEqual(r.bad, []); assert.strictEqual(new Set(r.names).size, 26, 'ชื่อในเมนูกระต่ายต้องไม่ซ้ำ');
  assert.deepStrictEqual(r.names.filter(n => /แมว|หมา|ไก่|แกะ|ปลา(?!แช่|$)|แซลมอน|ทูน่า|นม(?!กระต่าย)|หัวหอม|ต้นหอม|ขนมปัง|ช็อก|อะโวคาโด|มันฝรั่ง/.test(n.replace('ขนม', ''))), [], 'เมนูกระต่ายต้องไม่มีของที่กระต่ายกินไม่ได้');
  // แนว ค ที่เจ้าของเลือก: ที่ไหนขายผักสด ที่ไหนขายเมนูญี่ปุ่นจากผัก
  assert.deepStrictEqual(['katsuo', 'fish', 'konigiri', 'kegg', 'sand'].map(k => r.at[k]), ['ใบแครอท', 'แครอททั้งหัว', 'กะหล่ำปลี', 'พริกหวาน', 'ถั่วลันเตาหวาน']); assert.deepStrictEqual(['tamago', 'onigiri', 'udon', 'sushi', 'dango', 'fudon', 'ffish', 'bento', 'pudding', 'ice'].map(k => r.at[k]), ['แครอทม้วน', 'ข้าวปั้นหญ้าแห้ง', 'อุด้งเส้นซูกินี', 'ซูชิผักมื้อพิเศษ', 'ดังโงะผัก 3 สี', 'อุด้งซูกินีแช่แข็ง', 'แครอทรูปปลาแช่แข็ง', 'ข้าวกล่องผัก', 'พุดดิ้งฟักทอง', 'ไอติมเมลอน']);
  assert.strictEqual(r.pics, 25, 'รูปไม่ซ้ำกันยกเว้นอุด้งร้อนกับอุด้งแช่แข็ง'); assert.deepStrictEqual(r.same, []); assert.strictEqual(r.cat, true, 'เมนูแมวต้องไม่เปลี่ยน'); assert.strictEqual(r.dog, 'อุด้งไม่ใส่ต้นหอม', 'เมนูหมาต้องไม่เปลี่ยน');
  const now = Object.fromEntries(Object.entries(r.art).map(([k, v]) => [k, require('crypto').createHash('sha256').update(v).digest('hex').slice(0, 10)])); assert.strictEqual(Object.keys(now).length, 25); if (!WAIT_BUN_FOOD.includes('*')) assert.deepStrictEqual(now, BUN_FOOD, 'รูปอาหารที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน BUN_FOOD: ' + JSON.stringify(now));
  await p.evaluate(() => { M.pet.sp = 1; M.pet.food = { milk: 1, udon: 1 }; saveM(); render(); feedOpen(); }); const t = await p.getByTestId('feed-dialog').innerText(); assert(t.includes('นมอุ่นๆ') && t.includes('อุด้งร้อน') && !t.includes('ซูกินี'), 'แอปต้องยังแสดงเมนูเดิมจนกว่าเจ้าของสั่งระยะ 3');
  assert.deepStrictEqual(p.errors, []);
});

// ---------- ท่าอุ้มกระต่าย (เจ้าของ 2026-12-24 "เอาทุกท่าเลยแต่ base เอาแบบ ค ไปก่อน แล้ว ก ข ค่อยใช้โคบังสุ่มเอา") ----------
// '' = ขดกลม (ค ค่าปกติ) · basket = ตะกร้าหวาย (ก) · furo = ห่อผ้าฟุโรชิกิ (ข) · เลือกด้วย PixelCat.mount(cv, { sp: 1, hold })
const HOLDS = [['', 'ขดกลม'], ['basket', 'ตะกร้าหวาย'], ['furo', 'ห่อผ้าฟุโรชิกิ']];
test('กระต่าย: กดค้างแล้วอุ้มได้ทั้ง 3 แบบ หน้าอยู่ที่เดิมตอนเริ่มยก เท้าไม่ลอยไม่จมก่อนพ้นพื้น ลากไปวางแล้วนั่งตรงใต้นิ้ว · หลังวาง ร่าง 1 เบือนหน้า ร่าง 2 ล้างหน้าหรือเช็ดหู ร่าง 3 ดีใจ ไม่ใช่เสียงแมว', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(HOLDS => {
    const E = PixelCat._t, T = window.RIGT, EYE = '#3b2b25', out = {}, X = E.speciesOf(1);
    const grid = (k, f) => E.frame(k, f, 'light', X.coat, 'none', null, 1), eyes = (k, f, x, y) => { let mx = 0, my = 0, n = 0; grid(k, f).forEach((r, yy) => r.forEach((v, xx) => { if (v === EYE && yy < 36) { mx += xx + x; my += yy + y; n++; } })); return [Math.round(mx / n), Math.round(my / n)]; }, low = k => { let m = 0; grid(k, 0).forEach((r, y) => { if (r.some(v => v && !/rgba/.test(v))) m = y; }); return m; };
    for (const [hold] of HOLDS) for (const stage of [1, 2, 3]) { T.at(1, 'room', { stage, hold }); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); E.cat.lift = null; const o = out[(hold || 'ball') + stage] = { can: E.liftable(), phases: [], sink: 0, gap: 0, land: null };
      const sit = eyes('sit', 0, 52, E.CY); E.carryStart(76, 76); const c0 = E.carry(); o.start = c0.k; const up = eyes(E.hangKey(0, 0, 1, 2), 0, c0.gx - E.HANG.X, c0.gy - E.HANG.Y); o.jump = [up[0] - sit[0], up[1] - sit[1]];
      // ยกช้าๆ: ขอบล่างของภาพต้องอยู่ที่พื้นจนกว่าจะพ้น (พื้น = แถวล่างสุดของท่านั่ง)
      const ground = E.CY + low('sit'); for (let i = 0; i <= 12; i++) { E.carryMove(76, 76 - i); for (let j = 0; j < 4; j++) E.carryStep(33); const c = E.carry(), y = Math.round(c.gy) - E.HANG.Y + low(c.k); o.sink = Math.max(o.sink, y - ground); if (c.fold > .15) o.gap = Math.max(o.gap, ground - y); }
      E.carryMove(110, 40); for (let i = 0; i < 40; i++) E.carryStep(33); const c1 = E.carry(); o.at = [Math.round(c1.gx), Math.round(c1.gy)]; o.key = c1.k; E.carryDrop();
      for (let i = 0; i < 80 && E.carry(); i++) { const ph = E.carry().ph; if (o.phases[o.phases.length - 1] !== ph) o.phases.push(ph); E.carryStep(16); }
      o.x = E.cat.x; o.pose = E.catPose()[0]; o.said = T.text(); T.done(); document.querySelectorAll('div[style*="z-index:99"]').forEach(d => d.remove()); }
    return out;
  }, HOLDS);
  assert.strictEqual(Object.keys(r).length, 9);
  for (const [id, o] of Object.entries(r)) { const at = ' ' + id + ' ' + JSON.stringify(o); assert.strictEqual(o.can, true, 'ต้องยกได้' + at); assert(/^hang/.test(o.start), at); assert.strictEqual(/basket|furo/.test(o.start), !/^ball/.test(id), 'ต้องใช้แบบที่เลือก' + at); assert(Math.abs(o.jump[0]) <= 1 && Math.abs(o.jump[1]) <= 1, 'หน้าต้องไม่กระโดดตอนเริ่มยก' + at); assert(o.sink <= 1, 'จมพื้น' + at); assert(o.gap <= 1, 'ลอยก่อนพ้นพื้น' + at);
    assert.deepStrictEqual(o.phases, ['fall', 'land'], at); assert(Math.abs(o.x + 24 - o.at[0]) <= 1, 'ต้องนั่งตรงใต้จุดที่ปล่อย' + at); assert(o.said && !/ニャ|ゴロゴロ|フシャ|ぺろぺろ|ワン/.test(o.said), 'ต้องเป็นเสียงกระต่าย' + at); assert(({ 1: ['annoyed'], 2: ['groom', 'groomLeg'], 3: ['happy'] })[id.slice(-1)].includes(o.pose), at); }
  assert.deepStrictEqual(p.errors, []);
});

for (const [hold, who] of HOLDS) test(`กระต่าย: ท่าอุ้ม${who}ทุกมุมแกว่ง ทุกระยะ ทุกหน้า ทุกลาย อยู่ในกรอบ เส้นขอบไม่ขาด หัวเท่าท่านั่ง หน้าและเท้าหลังไม่ถูกบังผิดที่ · ใส่เครื่องประดับได้ไม่บังตา`, async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(([hold, MIDS]) => {
    const E = PixelCat._t, T = window.RIGT, bad = [], INK = ['#4f372b', '#86604c', '#d8b898', '#a98563', ...MIDS], EYE = '#3b2b25'; T.at(1, 'room', { hold }); const X = E.speciesOf(1), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], land = 'land' + (hold ? '_' + hold : ''); let n = 0;
    const solid = v => v && !/rgba/.test(v), faces = {}, pic = (k, tm = 'light', c = X.coat, a = 'none', f = 0) => E.frame(k, f, tm, c, a, null, 1), eyes = g => g.flat().filter(v => v === EYE).length;
    const look = (g, id) => { n++; let low = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const v = g[y][x]; if (!solid(v)) continue; low = y; if (INK.includes(v)) continue; if (x === 0 || x === 47 || y === 0 || y === 47) bad.push(id + ' ชนขอบ ' + x + ',' + y); else if (N4.some(([i, j]) => !solid(g[y + j][x + i])) && ![E.lib.FX].includes(v)) bad.push(id + ' เส้นขอบขาด ' + x + ',' + y); } return low; };
    for (const deg of [-18, -9, 0, 9, 18]) for (const fold of [0, .5, 1]) for (const fall of [0, 1]) for (const mood of [1, 2, 3]) for (const kick of mood === 1 ? [0, 1, 2] : [0]) { const k = E.hangKey(deg * Math.PI / 180, fall, fold, mood, kick), id = [deg, fold, fall, mood, kick].join('/'), g = pic(k), low = look(g, id); if (!deg && !fall && !kick && Math.abs(low - (47 - 8 * fold)) > 1) bad.push(`${id} ก้นอยู่แถว ${low} ต้องราว ${47 - 8 * fold}`); if (mood < 3 && eyes(g) < 16) bad.push(`${id} เห็นตาไม่ครบ ${eyes(g)}`); }
    for (const m of [1, 2, 3]) faces[m] = JSON.stringify(pic(E.hangKey(0, 0, 0, m)));
    for (const c of Object.keys(X.coats)) for (const tm of ['light', 'dark']) { look(pic(E.hangKey(.1, 0, 0, 2), tm, c), c + tm); for (const f of [0, 1]) look(pic(land, tm, c, 'none', f), land + f + c + tm); }
    const wide = k => { const h = X.poses[k](0).parts.find(q => q.name === 'head'); let a = 99, z = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (h.sdf(x + .5, y + .5) < 0 && y > 20) { a = Math.min(a, x); z = Math.max(z, x); } return z - a + 1; }, k0 = E.hangKey(0, 0, 0, 2);
    // เท้าหลังไม่ห้อย: ขดกลมต้องเห็นฝ่าเท้าสองข้างติดตัว · ตะกร้าและห่อผ้ารองก้น ไม่มีเท้าหลังโผล่ใต้ของ
    const feet = X.poses[k0](0).parts.filter(q => q.name === 'foot').length, miss = {}, hid = []; for (const i of KBI.filter(i => i.t === 'acc')) { const g0 = pic(k0), g = pic(k0, 'light', X.coat, i.k); let c = 0; g.forEach((r, y) => r.forEach((v, x) => { if (v !== g0[y][x]) c++; })); if (c < 5) (miss[i.s] ||= []).push(i.k); if (i.k !== 'megane' && eyes(g) < 16) hid.push(i.k); look(g, 'ใส่ ' + i.k); }
    // ของที่คอต้องเห็นเป็นรูป (ป้ายแครอทเห็นทั้งหัวและใบ) สายปลอกคอไม่พาดทับหน้าตะกร้า และไม่มีตัวลอดใต้ก้นตะกร้า ทั้งตอนลอย เพิ่งยก และลงพื้น
    const R = E.lib.RAMP, tone = (g, ...rs) => g.flat().filter(v => rs.some(r => R[r].includes(v))).length, held = [[k0], [E.hangKey(0, 0, .5, 2)], [E.hangKey(0, 0, 1, 2)], [land]].map(([k]) => k), neck = held.map(k => { const g0 = pic(k), tag = pic(k, 'light', X.coat, 'tag'), bell = pic(k, 'light', X.coat, 'suzu'), low = look(g0, k); let over = 0; bell.forEach((r, y) => r.forEach((v, x) => { if (v !== g0[y][x] && [...R.rbBa, ...R.rbBd].includes(g0[y][x])) over++; })); return { k, carrot: tone(tag, 'acmaple'), leaf: tone(tag, 'acgreen'), over, base: g0[low].filter(v => INK.includes(v)).length }; });
    const w = [wide('sit'), wide(k0)]; T.done(); return { bad: bad.slice(0, 10), total: bad.length, n, w, miss, hid, feet, neck, faces: new Set(Object.values(faces)).size };
  }, [hold, MIDS]);
  assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total}/${r.n}: ${r.bad.slice(0, 4).join(' · ')}`); assert(r.n > 180, 'ตรวจครบ ' + r.n); assert(Math.abs(r.w[0] - r.w[1]) <= 1, 'หัวต้องเท่าท่านั่ง ' + r.w); assert.strictEqual(r.faces, 3, 'หน้าต้องต่างกันตามร่าง'); assert.strictEqual(r.feet, hold ? 0 : 2);
  assert.deepStrictEqual(r.miss.head || [], [], 'หมวกต้องเห็นทุกแบบ'); assert.deepStrictEqual(r.miss.neck || [], [], 'ของที่คอต้องเห็น'); for (const q of r.neck) { const at = ' ' + JSON.stringify(q); if (hold !== 'furo') assert(q.carrot >= 10 && q.leaf >= 4, 'ป้ายแครอทต้องเห็นเป็นรูป' + at); assert(q.over <= 6, 'สายปลอกคอพาดหน้าตะกร้า' + at); if (hold === 'basket') assert(q.base >= 24, 'มีตัวลอดใต้ก้นตะกร้า' + at); } if (!hold) assert.deepStrictEqual(r.miss.body || [], [], 'เสื้อต้องเห็น'); assert.deepStrictEqual(r.hid, [], 'ของบังตา');
  assert.deepStrictEqual(p.errors, []);
});

test('ชนิดสัตว์: โต๊ะทดสอบ (RIGT) เริ่มจากท่านั่งที่จุดเดียวกันเสมอ แม้เครื่องช้าจนแมวหน้าแรกเริ่มเดินหรือทำท่าอื่นไปแล้ว', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, bad = []; let walk = 0, deep = 0; E.setRand(9); // T.at ตรึงตัวสุ่มเป็นเลข seed ของแต่ละรอบอีกที
    for (const sp of [0, 1, 2]) for (let seed = 1; seed <= 60; seed++) { T.at(0, 'room', { seed }); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); PixelCat.toys(['ball', 'wand', 'tower']); if (seed % 2) E.walk.to(20 + seed, 80 + seed % 20); for (let i = 0; i < seed * 7; i++) E.step(50); const was = c.mode + (c.leg ? ' มีทางค้าง' : ''); if (c.leg) walk++; if (c.fy !== 85) deep++;
      PixelCat.toys([]); T.at(sp); if (c.x !== 52 || c.fy !== 85) bad.push(`ชนิด ${sp} หลังแมว ${was} เริ่มที่ ${c.x},${c.fy}`); Object.assign(c, { x: 10, dir: 1, target: 24, mode: 'walk', t: 0, dur: 0, then: 'sit' }); for (let i = 0; i < 600 && c.mode === 'walk'; i++) E.step(10); if (c.mode !== 'halt' || Math.abs(c.x - 24) > 1e-6) bad.push(`ชนิด ${sp} หลังแมว ${was} → ${c.mode} ${c.x}`) }
    T.done(); return { bad: bad.slice(0, 6), walk, deep } });
  assert(r.walk > 30, 'ต้องมีจังหวะที่แมวกำลังเดินอยู่ ' + r.walk); assert(r.deep > 30, 'ต้องมีจังหวะที่แมวอยู่คนละความลึก ' + r.deep); assert.deepStrictEqual(r.bad, []); assert.deepStrictEqual(p.errors, []);
});
test('ชนิดสัตว์: เล่นจบแล้วสั่งไปที่ใหม่ทันที (ลงจากคอนโดแล้วเดินต่อ) ทำได้แม้ยังไม่ได้วาดภาพระหว่างทาง', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, c = E.cat, out = []; for (const run of [false, true]) { window.RIGT.at(0); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(3); PixelCat.toys(['tower']); E.toyGo('tower'); for (let i = 0; i < 4000 && !(c.on && c.mode !== 'play'); i++) E.step(20); const on = c.on; c.tv = null; E.goTo(90, 'sit', run); for (let i = 0; i < 4000 && (c.mode !== 'sit' || c.on); i++) E.step(20); out.push([on, c.mode, Math.round(c.x), c.ey, c.on]) } PixelCat.toys([]); window.RIGT.done(); return out });
  assert.deepStrictEqual(r, [['tower', 'sit', 90, 0, null], ['tower', 'sit', 90, 0, null]]); assert.deepStrictEqual(p.errors, []);
});
test('ชนิดสัตว์: กลับเข้าแอปตอนน้องค้างกลางการกระโดดขึ้นหรือลงคอนโด น้องเดินมาทักบนพื้น ไม่ลอย', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, c = E.cat, out = [], go = f => { for (let i = 0; i < 6000 && !f(); i++) { E.step(16.7); E.catPose() } return f() }, air = () => c.mode === 'play' && !c.on && c.ey > 5;
    for (const down of [false, true]) { window.RIGT.at(0); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(3); PixelCat.toys(['tower']); E.toyGo('tower'); if (down) { go(() => c.on && c.mode !== 'play'); E.goTo(30, 'sit') } const up = go(air); PixelCat.greet(2e6); let high = 0; const met = go(() => { if (c.mode !== 'play') high = Math.max(high, c.ey); return c.mode === 'pose' && c.pose === 'happy' }); out.push([up, met, high]) }
    PixelCat.toys([]); window.RIGT.done(); return out });
  assert.deepStrictEqual(r, [[true, true, 0], [true, true, 0]]); assert.deepStrictEqual(p.errors, []);
});
test('ชนิดสัตว์: ท่าอุ้มแบบพิเศษใช้ได้เฉพาะชนิดที่มีแบบนั้น ค่าที่ไม่รู้จักใช้ท่าปกติ · แมวและชิบะส่ง hold มาก็เหมือนเดิม', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, at = (sp, hold) => { T.at(sp, 'room', { hold }); return E.hangKey(0, 0, 0, 2); }, out = { cat: [at(0), at(0, 'basket')], dog: [at(2), at(2, 'furo')], bun: [at(1), at(1, 'basket'), at(1, 'furo'), at(1, 'xxx'), at(1)], names: E.speciesOf(1).holds }; T.done(); return out; });
  assert.strictEqual(r.cat[0], r.cat[1]); assert.strictEqual(r.dog[0], r.dog[1]); assert.strictEqual(new Set(r.bun.slice(0, 3)).size, 3); assert.strictEqual(r.bun[3], r.bun[0]); assert.strictEqual(r.bun[4], r.bun[0], 'กลับมาใช้ท่าปกติได้'); assert.deepStrictEqual(Object.keys(r.names), ['basket', 'furo']); assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือท่าอุ้มที่เจ้าของอนุมัติ 2026-12-24 (จาก commit 7a698d1 ที่เจ้าของดู) ขนนุ่มอนุมัติ 2026-12-25 ต่อแบบ · แบบที่เจ้าของยังไม่ได้ดูของจริงอยู่ใน WAIT_BUN_HOLD
const BUN_HOLD = { ball: '88fab54a37', basket: 'e715e2c2c5', furo: 'cc919f9fff' }, WAIT_BUN_HOLD = [];
for (const [hold, who] of HOLDS) test(`กระต่าย: ภาพท่าอุ้ม${who}และลงพื้นตรงกับที่เจ้าของอนุมัติทุกพิกเซล ครบ 8 ลาย`, async (b, base) => {
  const id = hold || 'ball', p = await fresh(b, base); await rig(p);
  const pics = await p.evaluate(hold => { const E = PixelCat._t, T = window.RIGT; T.at(1, 'room', { hold }); const X = E.speciesOf(1), land = 'land' + (hold ? '_' + hold : ''), pic = (k, f, tm, c) => PixelCat.frame(k, f, tm, c, 'none', 1).map(r => r.map(v => v || '-').join()).join('/');
    const out = Object.keys(X.coats).flatMap(c => ['light', 'dark'].flatMap(tm => [[0, 1, 1, 0], [18, 0, 2, 0], [-18, 0, 3, 0], [9, .5, 2, 0], [0, 0, 1, 1], [0, 0, 1, 2]].map(([deg, fold, mood, kick]) => pic(E.hangKey(deg * Math.PI / 180, 0, fold, mood, kick), 0, tm, c)).concat(pic(E.hangKey(0, 1, 0, 2), 0, tm, c), pic(land, 0, tm, c), pic(land, 1, tm, c)))).join('@'); T.done(); return out; }, hold);
  const now = require('crypto').createHash('sha256').update(pics).digest('hex').slice(0, 10); if (!WAIT_BUN_HOLD.includes(id)) assert.strictEqual(now, BUN_HOLD[id], `ภาพท่าอุ้มที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน BUN_HOLD: ${id}: '${now}'`);
  assert.deepStrictEqual(p.errors, []);
});
