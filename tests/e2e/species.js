// e2e: ช่องลงทะเบียนชนิดสัตว์ของเอนจินพิกเซล (js/pixelcat.js) และชิบะ (js/pixeldog.js) · รันผ่าน node tests/e2e.js "ชนิดสัตว์:" หรือ "ชิบะ:"
const { assert, test, fresh } = require('./harness');

// ฉากทดสอบ: ผืนผ้าใบกับกล่องคำพูดแยกจากหน้าแรก (window.RIGT) · at(sp, ที่) = ใส่สัตว์ชนิดนั้น · sim(นาที) = เดินตัวควบคุมทีละ 50 ms เก็บสถานะ ท่า และเสียงที่ขึ้น
const RIG = () => {
  const E = PixelCat._t, box = document.createElement('div'), cv = document.createElement('canvas'), bub = document.createElement('div');
  box.style.cssText = 'position:fixed;left:0;top:0;width:480px;height:270px;z-index:99'; cv.style.cssText = 'width:480px;height:270px'; box.append(cv, bub); document.body.append(box);
  window.RIGT = {
    at(sp, place = 'room', o = {}) {
      E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setTod('day'); E.setPart('day'); E.setRand(o.seed ?? 5);
      PixelCat.mount(cv, { sp, place, bubble: bub, label: 'ทดสอบ', stage: 2, ...o });
      Object.assign(E.cat, { mode: 'sit', t: 0, dur: 100, x: 52, dir: 1, target: 52, then: null, tol: 0, cool: 0, pend: null, str: 0, stay: 0, on: null, ey: 0 });
    },
    sim(min) {
      const modes = new Set(), poses = new Set(), said = new Set(), t0 = E.cat; let out = 0;
      for (let i = 0; i < min * 1200; i++) { E.step(50); const [k, f] = E.catPose(); if (!poses.has(k + f)) { E.frame(k, f, 'light'); poses.add(k + f); } modes.add(t0.mode); if (bub.textContent) said.add(bub.textContent); bub.classList.remove('on'); if (t0.x < E.XMIN || t0.x > E.XMAX) out++; }
      return { modes: [...modes], poses: [...new Set([...poses].map(p => p.replace(/\d+$/, '')))], said: [...said], out };
    },
    text: () => bub.textContent,
    done() { E.setRand(null); PixelCat.unmount(); box.remove(); } };
};
const rig = async p => p.evaluate(RIG);

test('ชนิดสัตว์: ลงทะเบียนไม่ครบทุกท่าที่ตัวควบคุมเรียกได้ = error บอกชื่อท่าที่ขาด (ไม่ใช้ภาพแมวแทนเงียบๆ)', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, tryIt = def => { try { PixelCat.species(9, def); return 'ลงทะเบียนได้'; } catch (e) { return e.message; } };
    const pose = f => E.lib.sitCat({ dy: 0, face: () => {}, tail: null, f }), all = Object.fromEntries(E.KEYS.map(k => [k, pose])), dur = Object.fromEntries(E.KEYS.map(k => [k, [100]]));
    const base = { name: 'หุ่น', dur, coats: { a: { name: 'ก', fur: 'white' } }, coat: 'a', gait: E.speciesOf(0).gait, voice: t => t, off: { lift: 1 } };
    const { yawn, sit, ...some } = all; void yawn; void sit;
    const noDur = { ...dur }; delete noDur.eat;
    return { short: tryIt(() => ({ ...base, poses: some })), noDur: tryIt(() => ({ ...base, poses: all, dur: noDur })), lift: tryIt(() => ({ ...base, off: {}, poses: all })), ok: tryIt(() => ({ ...base, poses: all })), used: (() => { try { E.frame('ไม่มีท่านี้', 0, 'light', 'a', 'none', null, 9); return ''; } catch (e) { return e.message; } })() };
  });
  assert(/หุ่น/.test(r.short) && /sit/.test(r.short) && /yawn/.test(r.short) && !/walkR/.test(r.short), 'ต้องบอกชื่อชนิดและท่าที่ขาด: ' + r.short);
  assert(/eat/.test(r.noDur) && /จังหวะ/.test(r.noDur), 'ท่าที่ไม่มีจังหวะเฟรมต้องบอก: ' + r.noDur);
  assert(/hang/.test(r.lift) && /land/.test(r.lift), 'เปิดให้หยิบย้ายแต่ไม่มีท่าถูกหิ้วต้องบอก: ' + r.lift);
  assert.strictEqual(r.ok, 'ลงทะเบียนได้');
  assert(/ไม่มีท่านี้/.test(r.used) && /หุ่น/.test(r.used), 'เรียกท่าที่ไม่ได้ลงทะเบียนต้องบอกชื่อ: ' + r.used);
  assert.deepStrictEqual(p.errors, []);
});

// หุ่น: ชนิดทดสอบเลข 9 ใช้ท่านั่งแมวสีดำทุกท่า ปิดพฤติกรรมที่ปิดได้ทั้งหมด · เสียงใส่วงเล็บครอบไว้ให้ดูออก
const PUPPET = () => {
  const E = PixelCat._t, pose = () => E.lib.sitCat({ face: () => {}, tail: null }), poses = Object.fromEntries(E.KEYS.map(k => [k, pose])), dur = Object.fromEntries(E.KEYS.map(k => [k, [100]]));
  PixelCat.species(9, () => ({ name: 'หุ่น', poses, dur, coats: { a: { name: 'ก', fur: 'black' } }, coat: 'a', gait: E.speciesOf(0).gait, voice: t => '〔' + t + '〕', off: { hunt: 1, ball: 1, wand: 1, tower: 1, daruma: 1, lift: 1, knead: 1 } }));
};
test('ชนิดสัตว์: ใส่ชนิดอื่นแล้วกลับมาเป็นแมว แมววาดและทำท่าเรียงเหมือนหน้าที่ไม่เคยสลับทุกค่า', async (b, base) => {
  const run = async swap => {
    const p = await fresh(b, base); await rig(p);
    if (swap) { await p.evaluate(PUPPET); }
    const r = await p.evaluate(swap => {
      const E = PixelCat._t, T = window.RIGT, pic = g => g.map(r => r.join()).join('/');
      let other = null; if (swap) { T.at(9); other = pic(E.frame('sit', 0, 'light')); }
      T.at(0); const out = { pics: E.KEYS.map(k => pic(E.frame(k, 0, 'light', 'cream', 'none'))).join('#'), sim: JSON.stringify(T.sim(10)), other, sit: pic(E.frame('sit', 0, 'light')) };
      T.done(); return out;
    }, swap);
    assert.deepStrictEqual(p.errors, []); await p.close(); return r;
  };
  const a = await run(false), c = await run(true);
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

// ---------- ชิบะ (js/pixeldog.js · M.pet.sp = 2) ----------
test('ชิบะ: ทุกท่าทุกเฟรมวาดได้สองโหมด ไม่ถูกขอบภาพตัด ไม่ยื่นใต้พื้น เส้นขอบไม่ขาด · หันซ้ายรูปทรงเท่าหันขวา', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, X = E.speciesOf(2), INK = ['#4f372b', '#86604c', '#d8b898', '#a98563'], FXC = [E.lib.FX, E.lib.GOLD, E.lib.HEART, E.lib.TEAR, '#dcc8b0', '#6f5d4d'], bad = []; let n = 0;
    const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], body = v => v && !/rgba/.test(v) && !INK.includes(v) && !FXC.includes(v);
    for (const k of E.KEYS.concat('paw')) { if (!X.poses[k]) continue; const F = X.dur[k];
      for (const tm of ['light', 'dark']) for (const idle of tm === 'light' ? [null, ...E.IDLE_NAMES] : [null]) for (let f = 0; f < F.length; f++) { n++;
        const g = E.frame(k, f, tm, 'aka', 'none', idle, 2), at = [k, f, tm, idle || ''].join(' ');
        for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { if (!body(g[y][x])) continue;
          if (x === 0 || x === 47 || y === 0 || y === 47) bad.push(at + ' โดนขอบภาพ ' + x + ',' + y); else if (y > 43) bad.push(at + ' ยื่นใต้พื้น ' + x + ',' + y);
          else if (N4.some(([i, j]) => { const v = g[y + j][x + i]; return !v || /rgba/.test(v); })) bad.push(at + ' เส้นขอบขาด ' + x + ',' + y); } }
      if (/R$/.test(k)) { const solid = g => g.map(r => r.map(v => v && !/rgba/.test(v) ? 1 : 0)), a = solid(E.frame(k, 0, 'light', 'aka', 'none', null, 2)), c = solid(E.frame(k.replace(/R$/, 'L'), 0, 'light', 'aka', 'none', null, 2)); if (a.some((r, y) => r.some((v, x) => v !== c[y][47 - x]))) bad.push(k + ' หันซ้ายไม่ใช่รูปกลับด้าน'); } }
    return { bad: bad.slice(0, 12), poses: [...new Set(bad.map(v => v.replace(/ [\d,]+$/, '')))].slice(0, 30), total: bad.length, n };
  });
  assert(r.n > 300, 'ต้องตรวจครบทุกท่า ' + r.n); assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total} จุด ใน: ${r.poses.join(' · ')}`);
  assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือภาพที่เจ้าของอนุมัติ 2026-12-23 (สีแดงทีละท่า · SHIBA_COAT = ดำแทน งา ขาว ครบทุกท่ารวมกันต่อสี): ทุกเฟรม สองโหมด · เปลี่ยนค่าได้หลังส่งภาพให้เจ้าของอนุมัติเท่านั้น
const SHIBA = { sit: '517b0a9c82', think: '64f22d8e87', read: '916d2d1293', happy: '3859cef437', sad: 'ce86038b9d', curl: 'f2ed2a941b', bask: 'f6ffee63fd', doze: 'dceb9d79fd', eat: '6ab2cb3a88', shy: '46304f1211', curious: 'ab089fa5c6', birdwatch: '4a9967aede', groom: 'ded2b12ffc', groomLeg: '74e14c9ea5', paw: 'e05a4a7efe', pet: '958f0f6344', annoyed: '49a861969e', lash: '5c42812087', slowBlink: '4728f02c3e', yawn: '37f75c288b', startle: 'a2fdb72a62', belly: 'b92e1a5d29', standR: 'b7e89c280e', walkR: '34f9de4a4d', walkUpR: '4668bebdb0', runR: '5539592ed7', sniffR: 'c8cf7aa261', stretchR: '3d9d148006', hindR: '2c82f9ee60', turnR: '7533cead04' };
const SHIBA_COAT = { kuro: 'eaf4555233', goma: 'e92e6a06c5', shiro: 'b2c55435d7' };
test('ชิบะ: ภาพทุกท่าทุกเฟรมสองโหมดตรงกับที่เจ้าของอนุมัติทุกพิกเซล ครบ 4 สี (แดงบอกชื่อท่าที่เปลี่ยน)', async (b, base) => {
  const p = await fresh(b, base), sha = s => require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 10);
  const all = await p.evaluate(() => { const X = PixelCat._t.speciesOf(2), out = {};
    for (const c of Object.keys(X.coats)) { out[c] = {}; for (const k of Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k))) out[c][k] = ['light', 'dark'].map(tm => X.dur[k].map((_, f) => PixelCat.frame(k, f, tm, c, 'none', 2).map(r => r.map(v => v || '-').join()).join('/')).join('#')).join('@'); }
    return out; });
  const now = Object.fromEntries(Object.entries(all.aka).map(([k, s]) => [k, sha(s)])), coat = Object.fromEntries(Object.entries(all).filter(([c]) => c !== 'aka').map(([c, o]) => [c, sha(Object.keys(o).sort().map(k => k + o[k]).join('|'))]));
  const diff = (a, c) => [...new Set([...Object.keys(a), ...Object.keys(c)])].filter(k => a[k] !== c[k]).map(k => `${k} ${c[k]}`);
  assert.deepStrictEqual(diff(SHIBA, now), [], 'ภาพสีแดงที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SHIBA: ' + diff(SHIBA, now).join(' · '));
  assert.deepStrictEqual(diff(SHIBA_COAT, coat), [], 'ภาพสีอื่นที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SHIBA_COAT: ' + diff(SHIBA_COAT, coat).join(' · '));
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: หัวหน้าตรงและหูขนาดเท่าท่านั่งทุกท่า หูไม่แหลม · หางม้วนไม่เกินครึ่งหัวและกลางวงเป็นรูเข้ม · ตัว ขาข้างใกล้ โคนหางเป็นเนื้อเดียว', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, X = E.speciesOf(2), bad = [], n = { head: 0, tail: 0, side: 0 }, lum = h => [1, 3, 5].reduce((s, i, j) => s + parseInt(h.slice(i, i + 2), 16) * [.2126, .7152, .0722][j], 0);
    const mask = q => { const m = []; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < 0) m.push([x, y]); return m; };
    const wide = m => Math.max(...m.map(v => v[0])) - Math.min(...m.map(v => v[0])) + 1;
    // หัว: กว้างทั้งหัว · หูสูงพ้นกระหม่อม · ปลายหูกว้าง (แถวบนสุดของหูแต่ละข้าง)
    const head = m => { const x0 = Math.min(...m.map(v => v[0])), w = wide(m), mid = x0 + (w >> 1), top = f => Math.min(...m.filter(f).map(v => v[1])), crown = top(v => v[0] === mid), L = top(v => v[0] < mid), R = top(v => v[0] > mid);
      return { w, earL: crown - L, earR: crown - R, tipL: m.filter(v => v[0] < mid && v[1] === L).length, tipR: m.filter(v => v[0] > mid && v[1] === R).length }; };
    const at = (k, f) => X.poses[k](f), H = head(mask(at('sit', 0).parts.find(q => q.name === 'head')));
    for (const k of Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k))) X.dur[k].forEach((_, f) => {
      const { parts } = at(k, f), hd = parts.find(q => q.name === 'head'), tail = parts.find(q => q.name === 'tail'), id = k + ' ' + f;
      if (hd && hd.upright) { n.head++; const h = head(mask(hd)); for (const v in h) if (Math.abs(h[v] - H[v]) > 1) bad.push(`${id} ${v} ${h[v]} (ท่านั่ง ${H[v]})`); }
      if (!tail) bad.push(id + ' ไม่มีหาง'); else { n.tail++; const m = mask(tail), w = wide(m), g = E.frame(k, f, 'light', 'aka', 'none', null, 2), cx = Math.min(...m.map(v => v[0])) + (w >> 1), cy = Math.min(...m.map(v => v[1])) + (w >> 1);
        if (w > H.w / 2) bad.push(`${id} หางกว้าง ${w} เกินครึ่งหัว ${H.w}`); const mid = [-1, 0, 1].flatMap(j => [-1, 0, 1].map(i => lum(g[cy + j][cx + i]))); if (Math.min(...mid) > 90 || Math.max(...mid) > 200) bad.push(`${id} กลางหางไม่เป็นรูเข้ม (ความสว่าง ${mid.map(Math.round).join(' ')})`); }
      // ท่าที่เห็นขาข้างใกล้จากด้านข้าง: ชิ้นที่อยู่หน้าหรือระดับเดียวกับตัวมีได้แค่ หัว หู ขดหาง · ขาข้างใกล้หรือโคนหางแยกชิ้นจะโผล่ตรงนี้
      if (/R$/.test(k) || ['happy', 'paw', 'belly'].includes(k)) { n.side++; const skin = parts.filter(q => q.name === 'skin'), ex = parts.filter(q => q.z >= 0 && !['skin', 'head', 'headSide', 'earFar', 'tail'].includes(q.name)); if (skin.length !== 1 || ex.length) bad.push(`${id} ตัว ${skin.length} ชิ้น มีชิ้นแยกทับตัว ${ex.length}`); }
    });
    return { bad: bad.slice(0, 10), total: bad.length, n, H };
  });
  assert(r.n.head > 40 && r.n.tail > 100 && r.n.side > 40, 'ต้องตรวจครบ: ' + JSON.stringify(r.n));
  assert(r.H.earL <= 4 && r.H.earR <= 4 && r.H.tipL >= 3 && r.H.tipR >= 3, 'หูท่านั่งแหลมหรือสูงเกินแบบที่อนุมัติ: ' + JSON.stringify(r.H));
  assert.deepStrictEqual(r.bad, [], `รูปร่างผิด ${r.total} จุด: ${r.bad.slice(0, 3).join(' · ')}`);
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: ลายขน 4 สี (แดง ดำแทน งา ขาว) ทุกท่ารูปร่างเท่าสีแดง สีต่างกันจริง เห็นตาและจมูกทุกสี · ดำแทนมีสีแทนคั่นระหว่างดำกับขาว', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, X = E.speciesOf(2), R = E.lib.RAMP, keys = Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k)), bad = [], solid = g => g.map(r => r.map(v => v && !/rgba/.test(v) ? 1 : 0).join('')).join('/');
    const lin = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    const cr = (a, c) => { const [x, y] = [lin(a), lin(c)].sort((m, n) => n - m); return (x + .05) / (y + .05); }, EYE = '#3b2b25', N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const mean = g => { const s = [0, 0, 0]; let n = 0; g.forEach(r => r.forEach(v => { if (v && v[0] === '#') { n++; [1, 3, 5].forEach((i, j) => { s[j] += parseInt(v.slice(i, i + 2), 16); }); } })); return s.map(v => v / n); };
    for (const c of Object.keys(X.coats)) for (const k of keys) for (const tm of ['light', 'dark']) X.dur[k].forEach((_, f) => {
      const g = E.frame(k, f, tm, c, 'none', null, 2), id = [c, k, f, tm].join(' ');
      if (solid(g) !== solid(E.frame(k, f, tm, 'aka', 'none', null, 2))) bad.push(id + ' รูปร่างไม่เท่าสีแดง');
      // ตาและจมูก: พิกเซลสีตาทุกจุดที่ติดขน ต้องมีขนอย่างน้อยหนึ่งด้านที่ต่างจากตาชัด (contrast ≥ 3)
      let eye = 0, dim = 0; for (let y = 1; y < 47; y++) for (let x = 1; x < 47; x++) if (g[y][x] === EYE) { eye++; const near = N4.map(([i, j]) => g[y + j][x + i]).filter(v => v && v[0] === '#' && v !== EYE); if (near.length && !near.some(v => cr(v, EYE) >= 3)) dim++; }
      if (!eye) bad.push(id + ' ไม่เห็นตาหรือจมูก'); if (dim > eye * .1) bad.push(`${id} ตา/จมูกจม ${dim}/${eye}`); });
    // ดำแทน: ขนดำต้องไม่ติดกับลายขาวโดยตรงบนหัวและตัว (ท่านั่ง ยืน)
    const k = X.coats.kuro, touch = []; if (k) for (const q of ['sit', 'standR']) { const g = E.frame(q, 0, 'light', 'kuro', 'none', null, 2), blk = R[k.fur].slice(0, 4), wht = R.dgWhite.slice(0, 4); let t = 0, w = 0, tan = 0;
      for (let y = 1; y < 40; y++) for (let x = 1; x < 47; x++) { if (R[k.tan].includes(g[y][x])) tan++; if (!wht.includes(g[y][x])) continue; w++; if (N4.some(([i, j]) => blk.includes(g[y + j][x + i]))) t++; } touch.push({ q, w, t, tan }); }
    const M = Object.keys(X.coats).map(c => mean(E.frame('sit', 0, 'light', c, 'none', null, 2))), diff = []; M.forEach((a, i) => M.forEach((c, j) => { if (j > i) diff.push(Math.round(Math.hypot(...a.map((v, q) => v - c[q])))); }));
    return { coats: Object.keys(X.coats), names: Object.values(X.coats).map(c => c.name), bad: bad.slice(0, 8), total: bad.length, touch, diff };
  });
  assert.deepStrictEqual(r.coats, ['aka', 'kuro', 'goma', 'shiro']); assert.strictEqual(new Set(r.names).size, 4, 'ชื่อลายต้องไม่ซ้ำ');
  assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total} จุด: ${r.bad.slice(0, 3).join(' · ')}`);
  for (const t of r.touch) assert(t.tan > 25 && t.t < t.w * .1, 'ดำแทนต้องมีสีแทนคั่นระหว่างดำกับขาว: ' + JSON.stringify(t));
  assert(Math.min(...r.diff) >= 18, 'สีเฉลี่ยของลายต้องต่างกันจริง: ' + r.diff.join(' '));
  assert.deepStrictEqual(p.errors, []);
});

// ของที่ใส่ = พิกเซลที่ต่างจากภาพไม่ใส่ของ · หน้าถูกวาดทับของเสมอ จึงตรวจการบังตาด้วยภาพที่ถอดหน้าออก (decals ว่าง): ของต้องไม่อยู่ตรงจุดที่เป็นตาหรือจมูก
// ท่าหันซ้ายเป็นภาพกลับด้าน ตรวจแค่ ยืน เดิน (โบว์ย้ายหู) · โหมดมืดต่างแค่เส้นขอบ ตรวจเฟรมแรกของทุกท่า · แยกตามช่อง หัว / คอ+ตัว ให้แต่ละข้อไม่ใกล้เพดานเวลา 30 วินาที
for (const [slot, count, title] of [[['head'], 9, 'ของบนหัว 9 ชิ้นเห็นทุกท่าทั้งสองโหมด ไม่บังตา (แว่นเห็นตาในเลนส์) ไม่ชนขอบภาพ ไม่ลอยหลุดจากตัว'], [['neck', 'body'], 17, 'ของที่คอและตัว 17 ชิ้นเห็นทุกท่าทั้งสองโหมด ไม่ชนขอบภาพ ไม่ลอยหลุดจากตัว · เสื้อไม่ยื่นนอกทรงตัวและไม่ทับเท้า']]) test('ชิบะ: เครื่องประดับ ' + title, async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(slot => {
    const E = PixelCat._t, X = E.speciesOf(2), keys = Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k)).concat('standL', 'walkL'), items = KBI.filter(i => i.t === 'acc' && slot.includes(i.s)), bad = [], EYE = '#3b2b25', n4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let n = 0;
    for (const k of keys) for (const tm of ['light', 'dark']) for (const f of tm === 'dark' ? [0] : [0, X.dur[k].length >> 1]) { const g0 = E.frame(k, f, tm, 'aka', 'none', null, 2), eyeAt = [];
      g0.forEach((row, y) => row.forEach((v, x) => { if (v === EYE) eyeAt.push([x, y]); }));
      const orig = X.poses[k], bare = a => { X.poses[k] = ff => ({ ...orig(ff), decals: [] }); try { return E.frame(k, f, tm, 'aka', a, 'noface', 2); } finally { X.poses[k] = orig; } }, b0 = bare('none');
      for (const it of items) { n++; const g = E.frame(k, f, tm, 'aka', it.k, null, 2), id = [it.k, k, f, tm].join(' '), px = []; g.forEach((row, y) => row.forEach((v, x) => { if (v !== g0[y][x]) px.push([x, y]); }));
        if (px.length < 5) { bad.push(id + ' ไม่เห็นของ ' + px.length); continue; }
        const b1 = it.s === 'head' ? bare(it.k) : null, hid = b1 ? eyeAt.filter(([x, y]) => b1[y][x] !== b0[y][x]).length : 0; if (hid) bad.push(`${id} บังตา/จมูก ${hid} จุด`);
        if (px.some(([x, y]) => !g0[y][x] && (x === 0 || y === 0 || x === 47 || y === 47))) bad.push(id + ' ชนขอบภาพ');
        // ของที่ใส่ต้องติดกับตัว: ไล่พิกเซลของที่ต่อเนื่องกันทีละกลุ่ม กลุ่มที่ไม่ติดพิกเซลตัวหมาเลย = ลอย
        const solid = (x, y) => { const v = g[y] && g[y][x]; return v && !/rgba/.test(v); }, isPx = new Set(px.filter(([x, y]) => solid(x, y)).map(v => v.join())), seen = new Set();
        for (const s0 of isPx) { if (seen.has(s0)) continue; const q = [s0.split(',').map(Number)]; let size = 0, body = false; seen.add(s0); while (q.length) { const [a, c] = q.pop(); size++; for (const [i, j] of n4) { const u = a + i, w = c + j, key = u + ',' + w; if (isPx.has(key)) { if (!seen.has(key)) { seen.add(key); q.push([u, w]); } } else if (solid(u, w)) body = true; } } if (!body) bad.push(`${id} ลอยหลุดจากตัว ${size} px`); }
        if (it.s === 'body' && !['randoseru', 'mant'].includes(it.k)) { const out = px.filter(([x, y]) => !g0[y][x] || /rgba/.test(g0[y][x])).length, foot = px.filter(([, y]) => y >= 42).length; if (out) bad.push(`${id} เสื้อยื่นนอกตัว ${out}`); if (foot && !/belly|curl|bask|run/.test(k)) bad.push(`${id} เสื้อทับเท้า ${foot}`); } } }
    return { bad: bad.slice(0, 12), total: bad.length, kinds: [...new Set(bad.map(v => v.replace(/^(\S+) (\S+) \d+ \S+ (\D+).*$/, '$1 $3')))].slice(0, 40), n, items: items.length, poses: keys.length };
  }, slot);
  assert.strictEqual(r.items, count); assert.strictEqual(r.n, r.poses * 3 * count, 'ต้องตรวจครบทุกท่า');
  assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total}/${r.n}: ${r.bad.slice(0, 4).join(' · ')} · ชนิด: ${r.kinds.join(' | ')}`);
  assert.deepStrictEqual(p.errors, []);
});

// ลายนิ้วมือเครื่องประดับที่เจ้าของอนุมัติ 2026-12-23 (ป้ายชื่อของหมา = รูปกระดูก): สีแดง โหมดสว่าง ทุกท่า เฟรมแรกกับเฟรมกลาง ต่อชิ้น
const SHIBA_ACC = { 'scarf': 'd2a9e921', 'bow': '126f1c1c', 'oma-gaku': 'cad63797', 'oma-ken': '746a7ba5', 'oma-kotsu': 'b4e73626', 'oma-en': '0c583394', 'straw': 'b159d2c9', 'knit': '4f409a19', 'sakura': 'd00eadd9', 'momiji': 'e321b78c', 'kitsune': '9ecc8e82', 'hachimaki': '32dc4760', 'megane': '7b81a0b7', 'hanakan': 'feee8b28', 'suzu': '7e306d60', 'yodare': '79e2b586', 'bowtie': '93faebd2', 'muffler': '2c4ed2c4', 'tenugui': '49aae95a', 'tag': 'cdb2e4ce', 'hanten': '84096842', 'yukata': '2d2d5d44', 'rain': 'be838940', 'happi': '9eb81a93', 'randoseru': '4db3f274', 'mant': '1831d59e' };
test('ชิบะ: เครื่องประดับ 26 ชิ้นตรงกับภาพที่เจ้าของอนุมัติทุกพิกเซล (บอกชื่อชิ้นที่เปลี่ยน)', async (b, base) => {
  const p = await fresh(b, base);
  const pics = await p.evaluate(() => { const X = PixelCat._t.speciesOf(2), keys = Object.keys(X.poses).filter(k => X.dur[k] && !/L$/.test(k)).sort(), out = {};
    for (const it of KBI.filter(i => i.t === 'acc')) out[it.k] = keys.map(k => [0, X.dur[k].length >> 1].map(f => PixelCat.frame(k, f, 'light', 'aka', it.k, 2).map(r => r.map(v => v || '-').join()).join('/')).join('#')).join('@');
    return out; });
  const now = Object.fromEntries(Object.entries(pics).map(([k, s]) => [k, require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 8)]));
  const bad = [...new Set([...Object.keys(SHIBA_ACC), ...Object.keys(now)])].filter(k => SHIBA_ACC[k] !== now[k]);
  assert.deepStrictEqual(bad, [], 'ภาพที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SHIBA_ACC: ' + bad.map(k => `'${k}': '${now[k]}'`).join(', '));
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
  assert.deepStrictEqual(r.poses.filter(k => /^(crouch|pounce|pin|bat|leapUp|knead|hang|land)/.test(k)), [], 'ท่าที่ปิดไว้ต้องไม่ถูกเรียก');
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

test('ชิบะ: ท่าถูกอุ้มทุกมุมแกว่ง ทุกระยะ ทุกหน้า ทุกสี อยู่ในกรอบ เส้นขอบไม่ขาด หัวเท่าท่านั่ง เท้าถึงระยะพื้น · ใส่เครื่องประดับแล้วเห็นครบ 26 ชิ้น', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, T = window.RIGT, bad = [], INK = ['#4f372b', '#86604c', '#d8b898', '#a98563']; T.at(2); const X = E.speciesOf(2), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let n = 0;
    const solid = v => v && !/rgba/.test(v), shapes = new Set(), faces = {};
    const look = (g, id) => { n++; let low = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const v = g[y][x]; if (!solid(v)) continue; low = y; if (INK.includes(v)) continue; if (x === 0 || x === 47 || y === 0 || y === 47) bad.push(id + ' ชนขอบ ' + x + ',' + y); else if (N4.some(([i, j]) => !solid(g[y + j][x + i]))) bad.push(id + ' เส้นขอบขาด ' + x + ',' + y); } return low; };
    for (const deg of [-18, -9, 0, 9, 18]) for (const fold of [0, .5, 1]) for (const fall of [0, 1]) for (const mood of [1, 2, 3]) for (const kick of mood === 1 ? [0, 1, 2] : [0]) { const k = E.hangKey(deg * Math.PI / 180, fall, fold, mood, kick), id = [deg, fold, fall, mood, kick].join('/'), low = look(E.frame(k, 0, 'light', 'aka', 'none', null, 2), id); shapes.add(k); if (!deg && !fall && !kick && Math.abs(low - (47 - 8 * fold)) > 1) bad.push(`${id} เท้าอยู่แถว ${low} ต้องราว ${47 - 8 * fold}`); }
    for (const m of [1, 2, 3]) faces[m] = JSON.stringify(E.frame(E.hangKey(0, 0, 0, m), 0, 'light', 'aka', 'none', null, 2));
    for (const c of Object.keys(X.coats)) for (const tm of ['light', 'dark']) { look(E.frame(E.hangKey(.1, 0, 0, 2), 0, tm, c, 'none', null, 2), c + tm); look(E.frame('land', 0, tm, c, 'none', null, 2), 'land ' + c + tm); }
    const wide = k => { const h = X.poses[k](0).parts.find(q => q.name === 'head'); let a = 99, z = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (h.sdf(x + .5, y + .5) < 0) { a = Math.min(a, x); z = Math.max(z, x); } return z - a + 1; }, k0 = E.hangKey(0, 0, 0, 2);
    const miss = KBI.filter(i => i.t === 'acc').filter(i => { const d = (k) => { const g0 = E.frame(k, 0, 'light', 'aka', 'none', null, 2), g = E.frame(k, 0, 'light', 'aka', i.k, null, 2); let c = 0; g.forEach((r, y) => r.forEach((v, x) => { if (v !== g0[y][x]) c++; })); return c; }; return d(k0) < 5 || d('land') < 5; }).map(i => i.k);
    const w = [wide('sit'), wide(k0)]; T.done(); return { bad: bad.slice(0, 10), total: bad.length, n, kinds: shapes.size, w, miss, faces: new Set(Object.values(faces)).size };
  });
  assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total}/${r.n}: ${r.bad.slice(0, 4).join(' · ')}`); assert(r.n > 140, 'ตรวจครบ ' + r.n);
  assert(Math.abs(r.w[0] - r.w[1]) <= 1, 'หัวต้องเท่าท่านั่ง ' + r.w); assert.deepStrictEqual(r.miss, [], 'ใส่ของแล้วไม่เห็นตอนถูกอุ้ม'); assert.strictEqual(r.faces, 3, 'หน้าต้องต่างกันตามร่าง');
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: แอปยังไม่เปิดให้ผู้ใช้เห็น คนที่เลี้ยงหมายังเห็นอิโมจิเดิม (เปิดเมื่อเจ้าของสั่งระยะ 3)', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => { M.pet.sp = 2; saveM(); render(); });
  assert.strictEqual(await p.locator('#petcv').count(), 0, 'หน้าแรกของคนเลี้ยงหมาต้องยังไม่มีผืนผ้าใบพิกเซล');
  await p.getByText('🐶').first().waitFor();
  assert.deepStrictEqual(p.errors, []);
});
