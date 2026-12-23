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

test('ชิบะ: นั่ง ยืน เดิน หลับ และดีใจ ตรงกับแบบที่เจ้าของอนุมัติ (รอบแปด 2026-12-23) ทุกพิกเซล', async (b, base) => {
  const p = await fresh(b, base);
  const s = await p.evaluate(() => ['light', 'dark'].map(tm => [['sit', 0], ['standR', 0], ['curl', 0], ['happy', 0], ...[0, 1, 2, 3, 4, 5, 6, 7].map(f => ['walkR', f])].map(([k, f]) => PixelCat.frame(k, f, tm, 'aka', 'none', 2).map(r => r.map(v => v || '-').join()).join('/')).join('#')).join('@'));
  assert.strictEqual(require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 16), '0283193fa8607898', 'ภาพที่อนุมัติแล้วเปลี่ยน: ส่งภาพให้เจ้าของดูก่อน แล้วค่อยแก้ค่านี้');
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

test('ชิบะ: ลูบหัวแล้วหูแนบหางกระดิกครางแบบหมา · ขออาหารด้วยท่าขอมือ · กดค้างที่ตัวไม่ยก (ยังไม่มีท่าอุ้ม)', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, T = window.RIGT, bub = () => T.text(), out = {}; T.at(2); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    PixelCat.poke('head', 76, 60); out.pet = [E.catPose()[0], bub()];
    T.at(2); PixelCat.cue('beg'); for (let i = 0; i < 400 && E.cat.mode !== 'pose'; i++) E.step(50); out.beg = [E.catPose()[0], bub()];
    T.at(2); out.lift = E.liftable(); T.at(0); out.catLift = E.liftable(); T.done(); return out;
  });
  assert.deepStrictEqual(r.pet, ['pet', 'クゥーン…']); assert.deepStrictEqual(r.beg, ['paw', 'ワン']); assert.strictEqual(r.lift, false); assert.strictEqual(r.catLift, true);
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะ: แอปยังไม่เปิดให้ผู้ใช้เห็น คนที่เลี้ยงหมายังเห็นอิโมจิเดิม (เปิดเมื่อเจ้าของสั่งระยะ 3)', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => { M.pet.sp = 2; saveM(); render(); });
  assert.strictEqual(await p.locator('#petcv').count(), 0, 'หน้าแรกของคนเลี้ยงหมาต้องยังไม่มีผืนผ้าใบพิกเซล');
  await p.getByText('🐶').first().waitFor();
  assert.deepStrictEqual(p.errors, []);
});
