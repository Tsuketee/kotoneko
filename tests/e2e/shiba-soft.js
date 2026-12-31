// e2e: ชิบะรุ่นนุ่ม (เจ้าของอนุมัติ 2026-12-25 "ชิบะรุ่นใหม่: ใช้ทั้งหมด" · หน้าเทียบ https://claude.ai/artifact/3yCYPgR8qzd5CjExQxYyL2) · ลายนิ้วมือภาพที่อนุมัติอยู่ใน species.js (SHIBA…) · รันผ่าน node tests/e2e.js "ชิบะรุ่นนุ่ม:"
const { assert, test, fresh, newPage, snap, rig } = require('./harness');
// ตัวช่วยในหน้า (window.DOG): X = ข้อมูลชนิด · at(o) = ตั้งฉากทดสอบแล้วใส่ชิบะ · rest(ค่า) = นั่งพักรอ · pic(ท่า, เฟรม) = ตารางภาพ · pose(ท่า, เฟรม) = รูปทรง · mask(ชิ้น) · watch() = เดินเวลาแล้วจดท่าที่ตัดฉับกับหัวที่กระโดด
const DOG = () => {
  const E = PixelCat._t, T = window.RIGT, c = E.cat, X = E.speciesOf(2), heads = {}, GONE = /^(den|bath|rear|out|land|hang)/;
  const D = window.DOG = { E, T, c, X, SOFT: !!X.soft,
    at(o = {}, place = 'room') { T.at(2, place, { stage: 2, ...o }); E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(o.seed ?? 5); E.setBox(false); },
    rest(o = {}, ms = 800) { Object.assign(c, { mode: 'sit', t: 0, dur: 1e9, then: null, pend: null, tol: 0, cool: 0, lv: 0, stay: 0, on: null, ey: 0, sq: null, tr: null, tk: null, ...o }); for (let i = 0; i < ms / 20; i++) { E.step(20); E.catPose(); } },
    pic: (k, f, o = {}) => E.frame(k, f, o.tm || 'light', o.coat || 'aka', o.acc || 'none', o.idle || null, 2),
    pose(k, f) { D.pic(k, f); return X.poses[k](f); },
    mask(q) { const m = new Uint8Array(2304); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < 0) m[y * 48 + x] = 1; return m; },
    head(k, f) { const id = k + ' ' + f; if (!(id in heads)) { const q = D.pose(k, f).parts.find(q => /^head/.test(q.name)); heads[id] = q ? T.mid(q) : null; } return heads[id]; },
    // ท่าในบ้าน ในถัง และตอนถูกอุ้ม (GONE) เปลี่ยนทันทีโดยตั้งใจ · ตอนวิ่งและตอนถีบตัวลอย (pk) หัวเคลื่อนตามความเร็ว · นอน = หมอบ ขด เหยียดขา หงาย
    watch() { const LAY = /^(bask|curl|coil|sploot|belly)$/, RUN = /^(run|brk)/, w = { n: 0, cut: {}, jump: {}, poses: new Set() }; let last = null;
      w.step = ms => { E.step(ms); const [k, f] = E.catPose(), h = D.head(k, f), link = !!c.tr || /^(turn|settle)/.test(k), now = { k, f, h, link, x: Math.round(c.x) + (h ? h[0] : 0), y: (h ? h[1] : 0) - Math.round(c.ey || 0) }; w.poses.add(k);
        const air = c.mode === 'play' && c.sq && c.sq[c.sqI].pk != null; if (last && last.k !== k && !air && !GONE.test(k) && !GONE.test(last.k)) { w.n++; if (LAY.test(k) !== LAY.test(last.k) && !link && !last.link) w.cut[`${last.k}→${k}`] = 1; if (h && last.h && !(RUN.test(k) && RUN.test(last.k))) { const d = Math.hypot(now.x - last.x, now.y - last.y); if (d > 4.2) w.jump[`${last.k} ${last.f}→${k} ${f}`] = +d.toFixed(1); } }
        last = now; return k; };
      w.skip = () => { last = null; }; return w; } };
};
const open = async (b, base) => { const p = await fresh(b, base); await rig(p); await p.evaluate(DOG); return p; };
const TRICKS = { flop: ['belly', 'ゴロン♪'], drill: ['groomLeg', 'ブルブルッ'], tilt: ['tilt', 'ワン？'], show: ['show', 'ワフッ♪'], shiri: ['shiri', ''], achoo: ['achoo', 'くしゅん！ ふぁ…'] };

// ---------- การเปลี่ยนท่า ----------
test('ชิบะรุ่นนุ่ม: เหตุการณ์ในแอปเริ่มจากท่าไหนก็มีเฟรมระหว่างทาง ไม่ตัดฉับ หัวขยับทีละไม่เกิน 4 จุด (นอนทุกแบบ นั่งหันหลัง คาบกิ่งไม้ → กิน อ่าน คิด ดีใจ เศร้า ขอมือ เกา เขิน เมิน ตื่น) · สัปหงกคอตกแล้วเงยหัวทีละขั้น', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, c, at, rest, watch } = window.DOG, w = watch(), none = []; E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5);
    const FROM = { นั่ง: {}, สัปหงก: { mode: 'nap', np: 'doze' }, หมอบ: { mode: 'nap', np: 'bask' }, เหยียดขา: { mode: 'nap', np: 'sploot' }, โชว์พุง: { mode: 'nap', np: 'belly' }, ขด: { mode: 'curl', cp: 'curl', cb: 0 }, ขดแน่น: { mode: 'curl', cp: 'coil', cb: 0 }, หันหลัง: { mode: 'pose', pose: 'shiri' }, คาบกิ่งไม้: { mode: 'pose', pose: 'show' }, ขุดที่นอน: { mode: 'knead' } };
    const TO = { ...Object.fromEntries(['eat', 'read', 'think', 'happy', 'sad', 'paw', 'startle', 'birdwatch'].map(k => [k, () => { c.pose = k; E.setMode('pose', 900); }])), groom: () => { c.gk = 'groom'; E.setMode('groom', 900); }, shy: () => E.setMode('shy', 900), annoyed: () => E.setMode('annoy', 900), pet: () => E.setMode('pet', 900), curl: () => E.setMode('curl', 900), wake: () => E.setMode('wake', 1400) };
    at(); for (const [from, o] of Object.entries(FROM)) for (const [to, go] of Object.entries(TO)) { rest(); const { mode = 'sit', ...q } = o; E.setMode(mode, 1e9); Object.assign(c, q); w.skip(); for (let i = 0; i < 95; i++) w.step(25); go(); let link = 0; for (let i = 0; i < 90; i++) { w.step(25); if (c.tr) link++; } if (mode === 'nap' && c.np !== 'doze' && !link) none.push(`${from}→${to}`); }
    const lift = {}; for (const [to, go] of Object.entries(TO).filter(([k]) => k !== 'wake')) { rest(); // wake = ลืมตาในท่าเดิมก่อนลุก
      E.setMode('nap', 1e9); c.np = 'doze'; for (let i = 0; i < 140; i++) { E.step(25); E.catPose(); } const [, deep] = E.catPose(), L = []; go(); for (let i = 0; i < 60; i++) { E.step(10); const [k, f] = E.catPose(); if (k === 'nod' && L[L.length - 1] !== f) L.push(f); } lift[to] = deep + ' ' + L.join(' '); }
    // ถูกแตะระหว่างกำลังเงยหัว: เงยต่อจนสุดก่อนเอามือปิดหน้า
    rest(); E.setMode('nap', 1e9); c.np = 'doze'; for (let i = 0; i < 140; i++) { E.step(25); E.catPose(); } E.setMode('sit', 5000); for (let i = 0; i < 30 && E.catPose().join(':') !== 'nod:2'; i++) E.step(5); const mid = [E.catPose().join(':')]; E.setMode('shy', 900); for (let i = 0; i < 60; i++) { E.step(10); const q = E.catPose().join(':'); if (/^(nod|shIn)/.test(q) && mid[mid.length - 1] !== q) mid.push(q); }
    window.RIGT.done(); return { n: w.n, cut: Object.keys(w.cut), jump: w.jump, none, lift, mid }; });
  assert(r.n > 400, 'ต้องเปลี่ยนท่าหลายครั้ง ' + r.n); assert.deepStrictEqual(r.none, [], 'ลุกจากท่านอนโดยไม่มีเฟรมระหว่างทาง'); assert.deepStrictEqual(r.cut, [], 'ตัดฉับโดยไม่มีท่าเชื่อม'); assert.deepStrictEqual(r.jump, {}, 'หัวกระโดดระหว่างภาพ (จุด)');
  assert.deepStrictEqual(Object.entries(r.lift).filter(([, v]) => v !== '12 2 1 0'), [], 'สัปหงกคอตกสุด (เฟรม 12) ต้องเงยหัวผ่าน nod 2 1 0 ก่อน'); assert.deepStrictEqual(r.mid, ['nod:2', 'nod:1', 'nod:0', 'shIn:0', 'shIn:1', 'shIn:2'], 'ถูกแตะตอนกำลังเงยหัว ต้องเงยต่อจนสุดก่อน'); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: อยู่เองในห้องที่มีของเล่นครบและที่ออนเซ็น เปลี่ยนท่าทุกครั้งมีเฟรมระหว่างทาง (จำลอง 4 ช่วงเวลา รวมถูกแตะกลางคัน) · ตอนลอยกลางอากาศไม่มีเฟรมคั่น', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, c, at, watch } = window.DOG, w = watch(); E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5); let air = 0, floats = 0; const seen = new Set();
    for (const [i, part] of ['day', 'tw', 'noon', 'night'].entries()) for (const place of ['room', 'onsen']) { PixelCat.toys(place === 'room' ? ['ball', 'wand', 'tower'] : []); at({ seed: i + 1 }, place); E.setPart(part); w.skip(); if (place === 'onsen') PixelCat.bathGo();
      for (let t = 0; t < 40 * 60 * (place === 'room' ? 9 : 2); t++) { seen.add(w.step(25)); const q = c.sq && c.sq[c.sqI]; if (c.mode === 'play' && q && q.pk != null) { floats++; if (c.tr) air++; } if (i > 1 && t % 1400 === 700) E.poke('head'); if (place === 'room' && t % 5200 === 5000) E.toyGo(['ball', 'wand'][i % 2]); } }
    PixelCat.toys([]); window.RIGT.done(); return { n: w.n, cut: Object.keys(w.cut), jump: w.jump, air, floats, link: ['lieIn', 'lieC', 'coilIn', 'splIn', 'rollIn', 'bowInR', 'snInL', 'grIn', 'nod', 'brkR', 'ut'].filter(k => !seen.has(k)) }; });
  assert(r.n > 900, 'ต้องเปลี่ยนท่าหลายครั้ง ' + r.n); assert.deepStrictEqual(r.cut, [], 'ตัดฉับโดยไม่มีท่าเชื่อม'); assert.deepStrictEqual(r.jump, {}, 'หัวกระโดดระหว่างภาพ (จุด)'); assert.deepStrictEqual(r.link, [], 'ท่าเชื่อมที่ไม่เคยเล่น');
  assert(r.floats > 10 && r.air === 0, `กระโดดลงถังต้องลอยต่อเนื่อง ไม่แทรกท่าเชื่อมกลางอากาศ ${r.air}/${r.floats}`); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: แตะตอนทำท่าไหนอยู่ก็ตอบภายในครึ่งวินาที · โชว์พุง หันหลัง เอียงหัวฟัง แตะแล้วตอบเลยไม่ต้องรอจบ · หลับอยู่ขยับทันทีแล้วลุกขึ้นนั่ง', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, c, at, rest, X } = window.DOG, slow = {}, busy = []; E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5); let n = 0; at();
    for (const k of ['sit', 'groom', 'groomLeg', 'belly', 'curious', 'bask', 'knead', 'yawn', 'shy', 'read', 'eat', 'think', 'paw', 'happy', 'tilt', 'show', 'shiri', 'achoo', 'birdwatch']) { if (!X.poses[k]) { slow[k] = 'ไม่มีท่านี้'; continue; }
      for (const [to, want] of [['pet', 'pet'], ['notice', 'curious'], ['annoy', 'annoyed'], ['shy', 'shy']]) for (const wait of [40, 130, 220]) { if (k === want) continue; rest(); c.pose = k; E.setMode('pose', 1e9); for (let i = 0; i < wait; i++) { E.step(20); E.catPose(); }
        E.setMode(to, 1e9); let ms = 0; while (E.catPose()[0] !== want && ms < 3000) { E.step(10); ms += 10; } n++; if (ms > 500) slow[`${k}→${to}`] = ms; } }
    for (const k of ['belly', 'shiri', 'tilt']) { rest(); c.pose = k; E.setMode('pose', 1e9); for (let i = 0; i < 60; i++) { E.step(20); E.catPose(); } E.poke('head', 76, 60); if (!['pet', 'shy'].includes(c.mode)) busy.push(k + ' ' + c.mode); }
    const zone = {}; for (const [k, m] of [['bask', 'bask'], ['belly', 'pose'], ['sit', 'sit']]) { rest({ x: 60 }); c.pose = k; E.setMode(m, 1e9); for (let i = 0; i < 80; i++) { E.step(20); E.catPose(); } const [q, f] = E.catPose(); c.k = q; zone[k] = [q, E.zoneAt(60 + (k === 'sit' ? 24 : 30), E.CY + (k === 'sit' ? 40 : 38))]; void f; }
    // หลับอยู่: แตะแล้วขยับทันที ลุกขึ้นนั่งภายใน 2 วินาที
    const wake = []; for (const [m, o] of [['nap', { np: 'sploot' }], ['nap', { np: 'belly' }], ['nap', { np: 'bask' }], ['curl', { cp: 'coil', cb: 0 }], ['curl', { cp: 'curl' }]]) { rest(); E.setMode(m, 1e9); Object.assign(c, o); for (let i = 0; i < 150; i++) { E.step(20); E.catPose(); } const a = E.catPose().join(); E.poke('sleep', 76, 60); let first = 0, up = 0; for (let ms = 10; ms <= 3000 && !up; ms += 10) { E.step(10); const q = E.catPose(); if (!first && q.join() !== a) first = ms; if (q[0] === 'doze' && !c.tr) up = ms; } if (!first || first > 150 || !up || up > 2000) wake.push(`${o.np || o.cp} ขยับ ${first} ลุก ${up}`); }
    window.RIGT.done(); return { slow, n, busy, wake, zone }; });
  assert.deepStrictEqual(r.slow, {}, 'ตอบการแตะช้ากว่า 500 ms'); assert(r.n > 210, 'ต้องลองครบ ' + r.n); assert.deepStrictEqual(r.busy, [], 'แตะแล้วไม่ตอบทันที'); assert.deepStrictEqual(r.wake, [], 'แตะตอนหลับ (ms)'); assert.deepStrictEqual(r.zone, { bask: ['bask', 'body'], belly: ['belly', 'belly'], sit: ['sit', 'body'] }, 'หมอบคว่ำอยู่ไม่เห็นพุง แตะตัวต้องหันมามอง ไม่ใช่รำคาญ'); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: วิ่งแล้วเบรกหยุดตรงเป้า ช้าลงก่อนถึง · เดินเลื่อน 1 จุดเปลี่ยน 1 เฟรม เท้าที่แตะพื้นอยู่กับที่บนจอ', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, c, at, rest, X, pic } = window.DOG, out = [], walk = []; E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5); at();
    for (const dir of [1, -1]) for (const far of [20, 37, 80]) { const x0 = dir > 0 ? 10 : 100; rest({ x: x0, dir }); E.goTo(x0 + dir * far, 'come', true); const v = []; let brk = 0, over = 0; for (let i = 0; i < 400 && !(c.mode === 'sit' && i > 9); i++) { const a = c.x; E.step(16); const [k] = E.catPose(); if (c.mode === 'run') v.push(Math.abs(c.x - a)); if (/^brk/.test(k)) brk++; if ((c.x - x0) * dir > far + .01) over++; } out.push({ far, end: c.x - x0 - dir * far, brk, over, slow: v[v.length - 1] < Math.max(...v) * .6 }); }
    for (const dir of [1, -1]) { const x0 = dir > 0 ? 20 : 90; rest({ x: x0, dir }); E.goTo(x0 + dir * 33, 'sit'); let last = null, bad = 0, n = 0; for (let i = 0; i < 4000 && c.mode !== 'halt'; i++) { E.step(8); const [k, f] = E.catPose(); if (c.mode !== 'walk') continue; const x = Math.round(c.x); if (last && (x !== last.x) !== (f !== last.f)) bad++; if (last && x !== last.x) n++; last = { x, f, k }; } walk.push({ bad, n }); }
    // เท้าที่แตะพื้นต่อเนื่องสองเฟรม: ขอบเท้าบนแถวล่างสุดขยับบนจอได้ไม่เกิน 1 จุด · กว้างต่างกันเกิน 1 = เท้าข้างไกลโผล่หรือหลบหลังเท้าข้างใกล้ ไม่ใช่ไถล
    const N = X.dur.walkR.length, foot = f => { const g = pic('walkR', f, { coat: 'shiro' }), o = []; for (let x = 0; x < 48; x++) if (g[43][x] && !/^rgba/.test(g[43][x]) && !['#4f372b', '#86604c', '#6b4c3c'].includes(g[43][x])) { if (o.length && o[o.length - 1][1] === x - 1) o[o.length - 1][1] = x; else o.push([x, x]); } return o; };
    const slip = []; for (let f = 0; f < N; f++) { const A = foot(f), B = foot((f + 1) % N); for (const [a, z] of A) { const q = B.find(([u, v]) => Math.abs(u + 1 - a) <= 2 && Math.abs(v + 1 - z) <= 2); if (q && Math.abs(q[1] - q[0] - z + a) <= 1 && (Math.abs(q[0] + 1 - a) > 1 || Math.abs(q[1] + 1 - z) > 1)) slip.push(f); } }
    window.RIGT.done(); return { out, walk, slip, N }; });
  for (const q of r.out) assert(Math.abs(q.end) < 1e-6 && q.brk > 3 && !q.over && q.slow, 'วิ่งต้องเบรกแล้วหยุดตรงเป้า: ' + JSON.stringify(r.out));
  for (const w of r.walk) assert(w.n > 28 && w.bad === 0, 'เดิน: เลื่อนกับเปลี่ยนเฟรมต้องพร้อมกัน ' + JSON.stringify(r.walk)); assert.strictEqual(r.N, 16); assert.deepStrictEqual(r.slip, [], 'เท้าไถลที่เฟรม');
  assert.deepStrictEqual(p.errors, []);
});

// ---------- ลูกเล่น ----------
test('ชิบะรุ่นนุ่ม: ลูกเล่น 6 อย่างเล่นจบแล้วกลับมานั่ง พูดคำที่เจ้าของอนุมัติ · เกิดเองครบในวันปกติ · ท่างีบ 4 แบบและขดแน่นเกิดเอง · ลูบหัวแล้วบางครั้งพลิกโชว์พุง', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(async names => { const { E, T, c, at, rest, X } = window.DOG, one = {}, NEW = ['groomLeg', 'tilt', 'show', 'shiri', 'achoo', 'belly', 'sploot', 'bask', 'doze', 'coil', 'curl', 'knead'], own = new Set(); E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5); if (!X.tricks) return { have: [] };
    for (const k of names) { const poses = new Set(), said = new Set(); for (const seed of [1, 2, 3]) { at({ seed }); rest(); T.hush(); E.trick(k); if (k === 'achoo' && seed === 1) { said.add(T.text()); await new Promise(q => setTimeout(q, 800)); } let i = 0; for (; i < 1500 && !(c.mode === 'sit' && i > 5); i++) { E.step(20); poses.add(E.catPose()[0]); said.add(T.text()); } if (i >= 1500) said.add('ไม่จบ'); } one[k] = [[...poses].filter(q => NEW.includes(q)).sort().join(' '), [...said].filter(Boolean).sort().join(' ')]; }
    for (const [seed, part] of [[1, 'day'], [2, 'tw'], [3, 'noon'], [4, 'night']]) { at({ seed }); E.setPart(part); for (const k of T.sim(45).poses) own.add(k); }
    let roll = 0; for (let seed = 1; seed <= 40; seed++) { at({ seed, stage: 3 }); rest({ pose: null }); E.setMode('pet', 200); for (let i = 0; i < 80 && c.pose !== 'belly'; i++) { E.step(25); E.catPose(); } if (c.pose === 'belly' && c.mode === 'pose') roll++; }
    T.done(); return { have: Object.keys(X.tricks), one, own: NEW.filter(k => !own.has(k)), roll }; }, Object.keys(TRICKS));
  assert.deepStrictEqual(r.have.sort(), Object.keys(TRICKS).sort(), 'ลูกเล่นที่ลงทะเบียน'); assert.deepStrictEqual(r.one, TRICKS, 'ท่าและคำพูดของลูกเล่น'); assert.deepStrictEqual(r.own, [], 'ท่าที่ไม่เกิดเองเลยใน 4 ช่วงเวลาของวัน'); assert(r.roll > 4 && r.roll < 24, 'ลูบหัวแล้วพลิกโชว์พุงราว 3 ใน 10 ครั้ง: ' + r.roll + '/40');
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: ไม่มีท่าถูหลังกับพื้น (เจ้าของ: "ลูกเล่นที่ไม่เอา: ถูหลังกับพื้น") · โชว์พุงแล้วตัวอยู่กับที่ ขาชี้ฟ้าเห็นฝ่าเท้า ตา > < อ้าปากยิ้ม', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, T, c, at, rest, X, pose, mask } = window.DOG, x = new Set(), box = new Set(), headX = new Set(), out = { eyes: 0, pads: 0, top: [], n: X.dur.belly.length }; E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5);
    X.dur.belly.forEach((_, f) => { const q = pose('belly', f), skin = q.parts.find(v => v.name === 'skin'), head = q.parts.find(v => v.name === 'head'), m = mask(skin), low = []; for (let y = 36; y < 44; y++) for (let u = 0; u < 48; u++) if (m[y * 48 + u]) low.push(u); box.add(Math.min(...low) + '–' + Math.max(...low)); headX.add(T.mid(head)[0]);
      const e = ['e-1', 'e1'].map(t => q.decals.filter(d => d[3] === t)); if (e.every(L => L.length === 5) && e[0][0][1] === e[1][0][1]) out.eyes++; out.pads = Math.max(out.pads, q.decals.filter(d => d[2] === '#f0a39c').length);
      let top = 48; for (let y = 0; y < 48; y++) for (let u = 26; u < 48; u++) if (m[y * 48 + u] && head.sdf(u + .5, y + .5) > 1) top = Math.min(top, y); out.top.push(top); });
    if (X.tricks) for (const seed of [1, 2, 3, 4]) { at({ seed }); rest(); E.trick('flop'); for (let i = 0; i < 700 && !(c.mode === 'sit' && i > 5); i++) { E.step(20); if (E.catPose()[0] === 'belly') x.add(Math.round(c.x)); } x.add('/'); }
    window.RIGT.done(); return { ...out, box: box.size, headX: headX.size, x: [...x], rub: Object.keys(X.poses).filter(k => /wrig|rub/i.test(k)) }; });
  assert.deepStrictEqual(r.rub, []); assert(r.box === 1 && r.headX === 1, `ตัวกับหัวต้องไม่ส่ายไปมากับพื้น ${r.box} ${r.headX}`); assert.deepStrictEqual(r.x, [52, '/'], 'โชว์พุงต้องอยู่ที่เดิม');
  assert.strictEqual(r.eyes, r.n, 'ทุกเฟรมต้องใช้ตา > < ระดับเดียวกัน'); assert(r.pads >= 5, 'ต้องเห็นเม็ดถั่วฝ่าเท้า ' + r.pads); assert(Math.max(...r.top) <= 24, 'เท้าต้องชี้ฟ้าสูงเลยหัว ' + r.top); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: สะบัดหัวแบบหมาจริง 4–5 รอบต่อวินาที หัวไปมาไม่เกิน 3 จุด เริ่มและจบนิ่ง (柴ドリル)', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { X, pose } = window.DOG, D = X.dur.groomLeg, at = D.map((_, f) => { const L = pose('groomLeg', f).decals.filter(d => d[3] === 'n').map(d => d[0]); return L.length ? (Math.min(...L) + Math.max(...L)) / 2 : null; }), peak = []; let t = 0, side = 0;
    D.forEach((ms, f) => { const s = Math.sign(at[f] - at[0]); if (s && s !== side) { peak.push(t); side = s; } t += ms; }); window.RIGT.done(); return { at, peak, far: Math.max(...at.map(v => Math.abs(v - at[0]))), end: at.slice(-3) }; });
  assert(!r.at.includes(null), 'จมูกต้องติดป้าย n ทุกเฟรม'); const L = r.peak.slice(1).map((t, i) => t - r.peak[i]), hz = 1000 / (2 * L.reduce((s, v) => s + v, 0) / L.length);
  assert(L.length >= 5 && hz >= 4 && hz <= 5, `สะบัด ${hz.toFixed(1)} รอบต่อวินาที (${L.length} ครั้ง)`); assert(r.far > 0 && r.far <= 3, 'หัวไปมา ' + r.far); assert.deepStrictEqual(r.end, [r.at[0], r.at[0], r.at[0]], 'จบแล้วหัวต้องกลับมานิ่งตรงกลาง'); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: นั่งหันหลังให้เห็นท้ายทอยกับหางม้วน แล้วหันมามองข้ามไหล่ · ของที่คอยังเห็นเป็นสายคาดคอ แว่นไม่ลอยอยู่หลังหัว · ถูกแตะถี่ๆ นั่งเมินด้วยท่านี้', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, c, at, rest, X, pose, pic } = window.DOG, out = { back: [], face: [], gone: [], glasses: [], sulk: 0 }; E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5); if (!X.poses.shiri) return out;
    const neck = KBI.filter(i => i.t === 'acc' && i.s === 'neck').map(i => i.k), diff = (f, a) => { const g = pic('shiri', f), h = pic('shiri', f, { acc: a }); let n = 0; g.forEach((r, y) => r.forEach((v, x) => { if (v !== h[y][x]) n++; })); return n; };
    X.dur.shiri.forEach((_, f) => { const q = pose('shiri', f), back = q.parts.some(v => v.name === 'headBack'); out[back ? 'back' : 'face'].push(f); if (q.decals.some(d => /^e/.test(d[3] || '')) === back) out.gone.push('ตา ' + f); for (const a of neck) if (diff(f, a) < 5) out.gone.push(a + ' ' + f); const n = diff(f, 'megane'); if (back ? n : n < 5) out.glasses.push(f + ':' + n); });
    for (let seed = 1; seed <= 30; seed++) { at({ seed, stage: 2 }); rest({ lv: 2 }); E.setMode('annoy', 200); c.lv = 2; for (let i = 0; i < 20; i++) { E.step(25); E.catPose(); } if (c.mode === 'pose' && c.pose === 'shiri') out.sulk++; }
    window.RIGT.done(); return out; });
  assert(r.back.length >= 8 && r.face.length >= 8, 'ต้องเห็นทั้งท้ายทอยและหน้า: ' + JSON.stringify(r)); assert.deepStrictEqual(r.gone, [], 'ของที่คอหาย หรือเห็นตาตอนหันหลัง'); assert.deepStrictEqual(r.glasses, [], 'แว่นต้องเห็นเฉพาะตอนหันหน้ามา'); assert(r.sulk > 5 && r.sulk < 25, 'ถูกแตะถี่แล้วบางครั้งนั่งเมิน ' + r.sulk); assert.deepStrictEqual(p.errors, []);
});

// ---------- รูปทรงและความนิ่ง ----------
test('ชิบะรุ่นนุ่ม: ใส่ของบนหัวแล้วหันซ้ายขวา ของอยู่ตรงหัวทุกเฟรม ไม่หลุดตอนกลับตัว · โบว์ ซากุระ ใบไม้แดง หน้ากากจิ้งจอกอยู่หูข้างเดิม', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const D = window.DOG, { X, pic, pose } = D, bad = [], out = {}, TURN = ['turnR', 'turnL', 'settleR', 'settleL', 'tqR', 'tqL', 'ut', 'turnBR', 'turnBL', 'groomLeg'];
    // หัวหันข้างเต็มตัว (headSide) เห็นหูใกล้ข้างเดียว ของที่มีข้างเดียวอยู่หูใกล้ทั้งสองทิศ (แบบเดียวกับแมว) จึงตรวจแค่ว่าอยู่บนหัว
    const off = (k, f, a) => { const g0 = pic(k, f), g = pic(k, f, { acc: a }), hd = D.head(k, f)[0]; let s = 0, n = 0; for (let y = 0; y < 26; y++) for (let x = 0; x < 48; x++) if (g[y][x] !== g0[y][x]) { s += x + .5 - hd; n++; } return n ? s / n : 99; };
    for (const a of ['bow', 'sakura', 'momiji', 'kitsune', 'straw', 'knit', 'hachimaki', 'hanakan']) { const s0 = off('sit', 0, a), side = Math.abs(s0) > 3; out[a] = Math.round(s0); for (const k of TURN) { if (!X.poses[k]) { bad.push('ไม่มีท่า ' + k); continue; } X.dur[k].forEach((_, f) => { const s = off(k, f, a), front = pose(k, f).parts.some(q => q.name === 'head'); if (!front ? Math.abs(s) > 9 : side ? s * s0 <= 0 || Math.abs(s) < 2 : Math.abs(s - s0) > 4) bad.push(`${a} ${k} ${f} ${s.toFixed(1)}`); }); } }
    window.RIGT.done(); return { bad: bad.slice(0, 12), total: bad.length, out }; });
  assert.deepStrictEqual(['bow', 'sakura', 'momiji', 'kitsune'].map(a => Math.sign(r.out[a])), [1, 1, -1, 1], 'ข้างของท่านั่ง ' + JSON.stringify(r.out)); assert.deepStrictEqual(r.bad, [], `ของบนหัวหลุดหรือสลับข้าง ${r.total} เฟรม`); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: หัวนิ่งสนิทตอนนั่ง ยืน เดิน คาบของเดิน นอนทุกแบบ และขุดที่นอน · ท่าอื่นจุดบนหัวที่เปลี่ยนแล้วเปลี่ยนกลับทันทีไม่เกินค่าที่วัดได้ตอนอนุมัติ', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, X, pic, pose, mask } = window.DOG, fx = new Set([E.lib.FX, E.lib.GOLD, E.lib.HEART, E.lib.TEAR, '#dcc8b0']), out = {};
    for (const k of 'sit think read sad doze eat shy curious birdwatch groom groomLeg paw pet annoyed lash slowBlink yawn tilt achoo show shiri happy bask curl coil sploot belly standR walkR walkUpR fetchR tqR bowR sniffR stretchR hindR knead'.split(' ')) { if (!X.poses[k]) { out[k] = null; continue; }
      const D = X.dur[k], n = D.length, g = D.map((_, f) => pic(k, f)), m = D.map((_, f) => mask(pose(k, f).parts.find(q => /^head/.test(q.name)))); let c = 0;
      for (let i = 0; i < n; i++) for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const at = y * 48 + x, j = (i + 1) % n; if (!m[i][at] || !m[j][at]) continue; const a = g[i][y][x], z = g[j][y][x]; if (a !== z && !fx.has(a) && !fx.has(z) && g[(i + 2) % n][y][x] === a) c++; }
      out[k] = Math.round(c / (D.reduce((s, v) => s + v, 0) / 1000)); }
    window.RIGT.done(); return out; });
  const still = 'sit standR walkR walkUpR fetchR tqR bask curl coil sploot belly knead sniffR'.split(' '), max = { groomLeg: 700, show: 320, curious: 100, tilt: 80, groom: 80, achoo: 70, annoyed: 60, shiri: 60 };
  assert.deepStrictEqual(still.filter(k => r[k] !== 0).map(k => k + ' ' + r[k]), [], 'หัวต้องนิ่งสนิท (จุดต่อวินาที)'); assert.deepStrictEqual(Object.entries(r).filter(([k, v]) => v === null || v > (max[k] || 50)), [], 'ท่าที่หัวสั่นเกินเกณฑ์ (จุดต่อวินาที)'); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: หูลู่กางออกข้างแบบปีกเครื่องบิน หัวยังโค้งมน ไม่กลายเป็นหัวกล่อง (เจ้าของเลือก "หูตอนลู่: ก กางออกข้าง") · หูพับครึ่งตอนงอน อยู่ในบ้าน แช่น้ำ สัปหงก ก็เหมือนกัน ("หูพับครึ่ง: ข กางออกข้าง")', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { pose } = window.DOG, rows = (k, f) => { const q = pose(k, f).parts.find(v => v.name === 'head'), R = []; for (let y = 0; y < 48; y++) { const L = []; for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < 0) L.push(x); if (L.length) R.push([Math.min(...L), Math.max(...L)]); } return R; }, cheek = Math.max(...rows('sit', 0).map(([a, z]) => z - a + 1));
    const out = Object.fromEntries([['pet', 0], ['sad', 0], ['lash', 0], ['startle', 2], ['annoyed', 0], ['annoyed', 5], ['annoyed', 13], ['denHi', 0], ['denHi', 3], ['denMad', 0], ['denMad', 5], ['denMad', 11], ['bath', 0], ['bath', 8], ['bathZ', 0], ['bathZ', 10], ['doze', 12], ['nod', 3]].map(([k, f]) => { const R = rows(k, f), w = R.map(([a, z]) => z - a + 1), max = Math.max(...w), e = R[w.indexOf(max)], c = R[R.length - 6]; return [k + ' ' + f, { row: w.indexOf(max), top: +(w[1] / max).toFixed(2), out: [c[0] - e[0], e[1] - c[1]], max }]; })); window.RIGT.done(); return { out, cheek }; });
  for (const [k, o] of Object.entries(r.out)) { const at = k + ' ' + JSON.stringify(o); assert(o.row >= 3, 'ปลายหูต้องอยู่ต่ำกว่ากระหม่อม ' + at); assert(o.top <= .5, 'กระหม่อมต้องโค้งมน แถวที่สองกว้างไม่เกินครึ่งหนึ่งของช่วงหู ' + at); assert(o.max - r.cheek >= 6 && Math.min(...o.out) >= 2, 'หูต้องกางพ้นแก้มทั้งสองข้าง ' + at); }
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: ลายขดหางอยู่บนหางเท่านั้น ไม่ทับขา ตัว หรือหัวที่บังหางอยู่ ทุกท่าทุกเฟรม · หน้าเป็นก้อนเดียว ตาสองข้างระดับเดียวกัน (เอียงได้เฉพาะท่าเอียงหัว ไม่เกิน 3 จุด)', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { X, pose } = window.DOG, bad = [], n = { tail: 0, eyes: 0 };
    for (const k of Object.keys(X.poses).filter(k => X.dur[k])) X.dur[k].forEach((_, f) => { const q = pose(k, f), G = { 'e-1': [], e1: [], n: [] };
      for (const [x, y, , t] of q.decals) { const u = Math.round(x), v = Math.round(y); if (G[t]) G[t].push([u, v]); if (t !== 'tail') continue; n.tail++; const top = q.parts.filter(w => w.sdf(u + .5, v + .5) < 0).sort((a, c) => c.z - a.z)[0]; if (!top || top.name !== 'tail') bad.push(`${k} ${f} ลายหาง ${u},${v} อยู่บน ${top ? top.name || 'ขาหรือเท้า' : 'พื้นว่าง'}`); }
      if (Object.values(G).some(L => !L.length)) return; n.eyes++; const lo = (L, i) => Math.min(...L.map(v => v[i])), hi = (L, i) => Math.max(...L.map(v => v[i])), dy = Math.max(Math.abs(lo(G['e-1'], 1) - lo(G.e1, 1)), Math.abs(hi(G['e-1'], 1) - hi(G.e1, 1))); if (dy > (/^(curious|tilt)$/.test(k) ? 3 : 0)) bad.push(`${k} ${f} ตาต่างระดับ ${dy}`); });
    window.RIGT.done(); return { n, bad: bad.slice(0, 12), total: bad.length }; });
  assert(r.n.tail > 5000 && r.n.eyes > 500, 'ต้องตรวจครบ ' + JSON.stringify(r.n)); assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total} จุด`); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: ท่าย่อย 10 แบบ (กะพริบ หรี่ตา หูกระดิกทีละจังหวะ หางสะบัด เหลือบมอง ฝัน) ไม่ถูกขอบภาพตัด เส้นขอบไม่ขาด และเปลี่ยนภาพจริง', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, X, pic, pose } = window.DOG, mix = (a, c) => '#' + [1, 3, 5].map(i => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(c.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join(''), SKIP = new Set(['#4f372b', '#86604c', mix('#4f372b', '#86604c'), E.lib.FX, E.lib.GOLD, E.lib.HEART, E.lib.TEAR, '#dcc8b0']), solid = v => v && v[0] === '#', N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], bad = [], same = []; let n = 0;
    const DO = { blink: ['sit', 'think', 'read', 'standR', 'curious'], blinkH: ['sit', 'standR'], flick: ['sit', 'standR', 'curl', 'coil', 'sploot', 'belly', 'bask'], lookL: ['sit'], lookR: ['sit'], dream: ['curl', 'coil'] }; for (const i of ['twitchL', 'twitchR', 'twitchL2', 'twitchR2']) DO[i] = ['sit', 'think', 'read', 'sad', 'eat', 'shy', 'doze', 'curl', 'coil', 'sploot', 'belly', 'bask', 'standR', 'standL', 'turnR'];
    for (const [idle, L] of Object.entries(DO)) for (const k of L) { if (!X.poses[k]) { same.push(k + ' ไม่มีท่า'); continue; } let changed = 0; for (const f of [0, X.dur[k].length >> 1]) { n++; const g = pic(k, f, { idle }), g0 = pic(k, f), face = new Set(pose(k, f).decals.map(d => Math.round(d[0]) + ',' + Math.round(d[1]))); if (g.some((r, y) => r.some((v, x) => v !== g0[y][x]))) changed++;
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const v = g[y][x]; if (!solid(v) || SKIP.has(v) || face.has(x + ',' + y)) continue; if (x === 0 || x === 47 || y === 0 || y > 45) bad.push(`${k} ${f} ${idle} โดนขอบภาพ ${x},${y}`); else if (N4.some(([i, j]) => !solid(g[y + j][x + i]))) bad.push(`${k} ${f} ${idle} เส้นขอบขาด ${x},${y}`); } } if (!changed && !(k === 'sad' && /2$/.test(idle))) same.push(k + ' ' + idle); }
    window.RIGT.done(); return { n, bad: bad.slice(0, 10), total: bad.length, same }; });
  assert(r.n > 120, 'ต้องตรวจครบ ' + r.n); assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total} จุด`); assert.deepStrictEqual(r.same, [], 'ท่าย่อยที่ภาพไม่เปลี่ยน'); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: ปิดอนิเมชันในระบบ ท่าที่ตอบผู้ใช้ค้างที่ภาพที่สื่อท่านั้น (เอียงหัว หลับตา ขอมือ) · ลูบหัวและรำคาญแล้วกลับมานั่งทุกครั้ง', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, c, at, X, pose } = window.DOG, end = {}; E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5); at({ stage: 3 }); E.setPlaying(false);
    const pic = ([k, f]) => { const P = pose(k, f), eye = s => { const y = P.decals.filter(d => d[3] === s).map(d => d[1]); return [Math.min(...y), Math.max(...y)]; }, [a, z] = eye('e-1'), [u, v] = eye('e1'); return { k, tilt: Math.abs(u - a), open: Math.max(z - a, v - u) + 1 }; }, see = m => { Object.assign(c, { mode: 'sit', t: 0, dur: 1e9, tol: 0, cool: 0, lv: 0 }); E.setMode(m, 1e9); return pic(E.catPose()); };
    const out = { sit: see('sit'), notice: see('notice'), sblink: see('sblink'), wake: see('wake') }; c.pose = X.beg; out.beg = see('pose');
    for (let seed = 1; seed <= 40; seed++) for (const [m, lv] of [['pet', 0], ['annoy', 2]]) { E.setRand(seed); Object.assign(c, { mode: 'sit', t: 0, dur: 1e9 }); E.setMode(m, 1000); c.lv = lv; for (let i = 0; i < 60; i++) E.step(50); const id = m + '→' + c.mode; end[id] = (end[id] || 0) + 1; }
    E.setPlaying(true); window.RIGT.done(); return { out, end }; });
  assert.deepStrictEqual([r.out.sit.k, r.out.sit.tilt, r.out.sit.open], ['sit', 0, 4], 'ท่านั่งตาเปิด หัวตรง ' + JSON.stringify(r.out)); assert(r.out.notice.tilt >= 2, 'แตะตัว = เอียงหัว ' + JSON.stringify(r.out.notice)); assert(r.out.sblink.open <= 2 && r.out.wake.open <= 2, 'กะพริบตาช้าและงัวเงีย = ตาปิด ' + JSON.stringify(r.out)); assert.strictEqual(r.out.beg.k, 'paw');
  assert.deepStrictEqual(r.end, { 'pet→sit': 40, 'annoy→sit': 40 }, 'ลูบหัวหรือรำคาญแล้วต้องกลับมานั่ง'); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: ฟองคำพูดนิ่งตอนหายใจ ดีใจ คิด อ่าน ขอมือ ถูกลูบ · อยู่เหนือหัว ชี้กลางหัว', async (b, base) => {
  const p = await newPage(b, { clock: new Date('2026-11-22T12:00:00').getTime() }); await p.goto(base); await rig(p); await p.evaluate(DOG); const out = {};
  await p.evaluate(() => { const { E, at } = window.DOG; at(); const bub = [...document.querySelectorAll('canvas + div')].pop(); bub.style.cssText = 'position:absolute;left:0;top:0;white-space:nowrap'; window.BUBT = { bub, seen: new Set(), at: () => (/translate\((-?[\d.]+)px, ?(-?[\d.]+)px/.exec(E.bubblePos() || '') || []).slice(1).map(Number) };
    new MutationObserver(() => window.BUBT.seen.add(String(window.BUBT.at()))).observe(bub, { attributes: true, attributeFilter: ['style'] }); });
  for (const k of ['sit', 'happy', 'think', 'read', 'paw', 'curious', 'pet', 'annoyed']) { await p.evaluate(k => { Object.assign(PixelCat._t.cat, { t: 0, dur: 1e9, then: null, pend: null, mode: ['sit', 'pet'].includes(k) ? k : 'pose', pose: k, x: 56, tr: null, tk: null }); PixelCat.say([['ワン！ ワン！', 6e5]]); }, k); const cyc = await p.evaluate(k => window.DOG.X.dur[k].reduce((a, v) => a + v, 0), k);
    await p.clock.runFor(cyc + 900); await p.evaluate(() => { window.BUBT.seen.clear(); window.BUBT.seen.add(String(window.BUBT.at())); }); await p.clock.runFor(cyc + 200);
    out[k] = await p.evaluate(k => { const { E, X, pose } = window.DOG, { bub, seen, at } = window.BUBT, [bx, by] = at(); let top = 48; X.dur[k].forEach((_, f) => { const h = pose(k, f).parts.find(q => q.name === 'head'); for (let y = 0; y < top; y++) for (let x = 0; x < 48; x++) if (h.sdf(x + .5, y + .5) < 0) { top = y; break; } });
      return { n: seen.size, gap: Math.round((E.CY + top) * 3 - (by + bub.offsetHeight)), point: Math.round(bx + parseFloat(bub.style.getPropertyValue('--tl')) - (56 + window.DOG.head(k, 0)[0]) * 3) }; }, k); }
  await p.evaluate(() => window.RIGT.done());
  assert.deepStrictEqual(Object.entries(out).filter(([, v]) => v.n > 1).map(([k, v]) => `${k} ${v.n} ตำแหน่ง`), [], 'ฟองขยับระหว่างที่ทำท่าอยู่กับที่ ' + JSON.stringify(out)); for (const [k, v] of Object.entries(out)) assert(v.gap >= 0 && v.gap < 30 && Math.abs(v.point) <= 9, `ฟองต้องอยู่เหนือหัวและชี้กลางหัว ${k}: ` + JSON.stringify(v)); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: อยู่เฉยๆ บนฉากจริงแล้วท่าย่อยเกิดเองครบ (นั่ง: กะพริบ หูกระดิก หางสะบัด เหลือบมอง · ขดแน่น: หู หาง ฝัน · เหยียดขานอน: หู หาง ไม่กะพริบ)', async (b, base) => {
  const p = await newPage(b, { clock: new Date('2026-11-22T12:00:00').getTime() }); await p.goto(base); await rig(p); await p.clock.pauseAt(await p.evaluate(() => Date.now() + 200)); /* เวลาเดินเฉพาะตอนสั่ง เครื่องสะดุดแล้วหูกระดิก 0.3 วิ ไม่ถูกข้าม */ await p.evaluate(DOG); const out = {};
  for (const [k, o] of Object.entries({ sit: { mode: 'sit' }, coil: { mode: 'curl', cp: 'coil', cb: 0 }, sploot: { mode: 'nap', np: 'sploot' } })) { await p.evaluate(o => { const { at, c, E } = window.DOG; at(); Object.assign(c, { t: 10, dur: 1e9, ev: null, tr: null, tk: undefined, ...o }); window.IDLES = new Set(); clearInterval(window.IDT); window.IDT = setInterval(() => window.IDLES.add(E.catPose()[0] + ' ' + E.idle()), 20); }, o);
    for (let ms = 0; ms < (k === 'sit' ? 21000 : 33000); ms += 100) await p.clock.fastForward(100); out[k] = await p.evaluate(() => [...window.IDLES].sort()); } // ข้ามเวลาทีละ 100 ms ฉากวาดก้าวละภาพ ครอบช่วงสุ่มที่นานสุดของทุกท่าย่อย
  await p.evaluate(() => { clearInterval(window.IDT); window.RIGT.done(); }); const has = (k, re) => out[k].some(v => v.startsWith(k + ' ') && re.test(v));
  for (const [k, L] of Object.entries({ sit: [/blink$/, /twitch/, /flick/, /look/], coil: [/twitch/, /flick/, /dream/], sploot: [/twitch/, /flick/] })) for (const re of L) assert(has(k, re), `${k} ต้องมีท่าย่อย ${re}: ${out[k]}`); for (const k of ['coil', 'sploot']) assert(!has(k, /blink|look/), k + ' หลับอยู่ต้องไม่กะพริบ: ' + out[k]);
  assert.deepStrictEqual(p.errors, []);
});

// ---------- เอนจิน: ช่องของสัตว์รุ่นนุ่ม ----------
test('ชิบะรุ่นนุ่ม: ช่องลงทะเบียนของสัตว์รุ่นนุ่มผิดหรือขาด = error บอกชนิด ช่อง และชื่อท่า (ท่าเชื่อม ลูกเล่น ท่างีบ ท่าที่หันข้าง)', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, X } = window.DOG, { nav, toys, ...def } = X; void nav; void toys; const has = !!X.links, base = { ...def, name: 'หุ่น', off: { ...X.off, ball: 1, wand: 1, tower: 1 } }, tryIt = o => { try { PixelCat.species(9, () => ({ ...base, ...o })); return 'ลงทะเบียนได้'; } catch (e) { return e.message; } };
    const L = X.links || []; const out = { ok: tryIt({}), lack: tryIt({ links: undefined, naps: undefined }), nap: tryIt({ naps: { doze: 1, ลอยน้ำ: 1 } }), tight: tryIt({ tight: 'ก้อนหิน' }), frame: tryIt({ links: [...L, ['q', 'F', [['sit', 0, 99]], null, []]] }), link: tryIt({ links: [...L, ['q', 'F', [['ไม่มีท่านี้']], null, []]] }), par: tryIt({ links: [['q', 'zz', [], null, []], ...L] }), at: tryIt({ links: [...L, ['q', 'F', [], null, ['หายไป']]] }), side: tryIt({ links: L.map(q => q[0] === 'bwL' ? [...q.slice(0, 4), ['tugL']] : q) }), trick: tryIt({ tricks: { ...X.tricks, เปล่า: { w: 0, go: () => {} } } }), go: tryIt({ tricks: { ...X.tricks, เปล่า: { w: 2 } } }) };
    window.RIGT.done(); return { has, out, soft: E.speciesOf(0).links ? E.speciesOf(0).links.length : 0 }; });
  assert(r.has && r.soft > 20, 'ชิบะและแมวต้องลงทะเบียนท่าเชื่อมด้วยช่อง links เดียวกัน'); assert.strictEqual(r.out.ok, 'ลงทะเบียนได้');
  const want = { lack: /links.*naps/, nap: /naps.*ลอยน้ำ/, tight: /tight.*ก้อนหิน/, frame: /sit.*20 เฟรม/, link: /ไม่มีท่านี้/, par: /zz/, at: /หายไป/, side: /bowL/, trick: /เปล่า/, go: /เปล่า/ }; for (const [k, re] of Object.entries(want)) assert(/หุ่น/.test(r.out[k]) && re.test(r.out[k]), `${k}: ${r.out[k]}`);
  assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: เปลี่ยนชนิดสัตว์กลางคัน (กำลังทำลูกเล่น งีบ ขดแน่น เดินไปทำลูกเล่น เดินไปหาของเล่น เลี้ยวผ่านภาพที่ชนิดใหม่ไม่มี) ฉากวาดต่อได้ไม่ error ทั้งจากชิบะและมาเป็นชิบะ', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, T, c } = window.DOG, bad = []; E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5); let n = 0; const cv = document.createElement('canvas'); document.body.append(cv);
    const DO = { 2: [...['shiri', 'tilt', 'show', 'achoo', 'belly', 'groomLeg'].map(k => ['pose', { pose: k }]), ['nap', { np: 'sploot' }], ['curl', { cp: 'coil', cb: 0 }], ['bow', null, () => E.toyGo('ball')], ['house', null, () => E.toyGo('tower')]], 0: [['pose', { pose: 'scratch' }], ['nap', { np: 'gomen' }], ['curl', { cp: 'ball', cb: 0 }], ['rub', null, () => E.trick('rub')], ['box', { bz: true }], ['bask', {}]] };
    for (const from of [2, 0]) for (const to of [0, 1, 2].filter(s => s !== from)) for (const [m, o, go] of DO[from]) for (const wait of [2, 60]) { PixelCat.toys(['ball', 'wand', 'tower']); T.at(from); E.setBox(false); Object.assign(c, { mode: 'sit', dur: 1e9 });
      try { if (go) go(); else { E.setMode(m, 1e9); Object.assign(c, o); } for (let i = 0; i < wait; i++) { E.step(50); E.catPose(); } PixelCat.mount(cv, { sp: to, bubble: null }); for (let i = 0; i < 240; i++) { E.step(50); const [k, f] = E.catPose(); if (i % 6 === 0) E.frame(k, f, 'light'); } n++; } catch (e) { bad.push(`${E.speciesOf(from).name} ${m} ${o ? o.pose || o.np || o.cp || '' : ''} → ${E.speciesOf(to).name}: ${e.message}`); } }
    // กำลังเดินหรือเลี้ยว (ครึ่งหนึ่งค้างที่ภาพคั่นของชิบะกับกระต่าย) แล้วถูกเรียกหรือสั่งให้อยู่ตรงนี้ก่อนวาดภาพแรกของตัวใหม่
    PixelCat.toys([]); let half = 0; const HALF = () => /(HR|HL|BR|BL)$/.test(c.tv && c.tv[0]); for (const [from, to] of [[2, 0], [1, 0], [2, 1], [1, 2], [0, 1], [0, 2]]) for (let a = 0; a < 24; a++) { T.at(from, 'garden', { seed: a + 1 }); try { E.walk.to(8 + a * 4, 80 + a * 7 % 22); for (let i = 0; i < 300 && !(a % 2 && from ? HALF() : c.mode === 'walk' && i > 24 + a); i++) { E.step(20); E.catPose(); } if (HALF()) half++;
      PixelCat.mount(cv, { sp: to, place: 'garden', bubble: null, later: true }); if (a % 4 < 2) PixelCat.greet(2e6); else E.goTo(c.x, 'sit', false, Math.round(c.fy)); for (let i = 0; i < 160; i++) { E.step(25); const [k, f] = E.catPose(); if (!E.speciesOf(to).poses[k]) throw new Error('ไม่มีท่า ' + k); if (i % 8 === 0) E.frame(k, f, 'light'); } } catch (e) { bad.push(`${E.speciesOf(from).name} เดินอยู่ → ${E.speciesOf(to).name}: ${e.message}`); } }
    cv.remove(); T.done(); return { bad: [...new Set(bad)], n, half }; });
  assert.deepStrictEqual(r.bad, []); assert.strictEqual(r.n, 64); assert(r.half >= 12, 'ต้องมีจังหวะที่ค้างอยู่ภาพคั่น ' + r.half); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: เดินถึงของเล่นแล้วเล่นต่อจากท่ายืนเลย ไม่หันกลับมานั่งก่อน · ลูกบอลกลิ้งต่อระหว่างเฟรมเชื่อม ไม่หยุดค้างแล้วกระตุก · ภาพที่จำไว้ไม่โตเกินกำหนด และวาดเฟรมใหม่เฉลี่ยไม่เกิน 40 ms', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const { E, X, c, at, rest, pic } = window.DOG, B = X.toys.ball, out = { link: 0, stuck: 0, turn: [] }; E.setJit(false); E.setNow(new Date('2026-11-22T12:00:00').getTime()); E.setRand(5); for (const [k, x, first] of [['ball', 100, /^bow/], ['wand', 10, /^bow/], ['tower', 90, /^rear/]]) { PixelCat.toys([k]); at(); rest({ x }); E.toyGo(k); const L = []; for (let i = 0; i < 600; i++) { E.step(20); const q = E.catPose()[0]; if (L[L.length - 1] !== q) L.push(q); if (first.test(q)) break; } const w = L.map(q => /^walk/.test(q)).lastIndexOf(true); if (w < 0 || !first.test(L[L.length - 1]) || L.slice(w).some(q => /^(settle|sit)/.test(q))) out.turn.push(k + ': ' + L.join(' ')); } PixelCat.toys(['ball']); at(); for (const x of [10, 60]) { rest({ x }); Object.assign(B, { x: 72, h: 0, v: 0, vh: 0 }); E.toyGo('ball'); let v0 = 0, x0 = B.x; for (let i = 0; i < 900 && !(c.mode === 'sit' && i > 40); i++) { E.step(25); E.catPose(); if (c.tr && Math.abs(v0) > 2) { out.link++; if (B.x === x0) out.stuck++; } v0 = B.v; x0 = B.x; } } PixelCat.toys([]);
    let max = 0; for (const coat of ['aka', 'kuro']) for (const k of Object.keys(X.dur)) X.dur[k].forEach((_, f) => { if (f % 5) return; pic(k, f, { coat }); max = Math.max(max, E.kept()[0]); });
    const t0 = performance.now(); let n = 0; for (const k of ['sit', 'curl', 'walkR', 'groom', 'belly', 'shiri']) X.dur[k].forEach((_, f) => { pic(k, f, { coat: 'goma', acc: 'megane,muffler,hanten' }); n++; }); const ms = (performance.now() - t0) / n, kept = E.kept(); window.RIGT.done(); return { ...out, max, kept, ms }; });
  assert.deepStrictEqual(r.turn, [], 'หันกลับมานั่งก่อนเล่น'); assert(r.link > 3 && r.stuck === 0, `ลูกบอลหยุดค้างระหว่างเฟรมเชื่อม ${r.stuck}/${r.link}`); assert(r.max > 300 && r.max <= r.kept[1] && r.kept[2] <= r.kept[3], 'จำนวนภาพที่จำไว้: ' + JSON.stringify(r)); assert(r.ms < 40, `วาดเฟรมละ ${r.ms.toFixed(1)} ms`); assert.deepStrictEqual(p.errors, []);
});

test('ชิบะรุ่นนุ่ม: ฉากจริงกลางวันและกลางคืน เห็นลูกเล่นใหม่ ขดแน่น โชว์พุง และใส่ของครบ 3 ช่อง (ภาพยืนยันใน test-results)', async (b, base) => {
  const p = await open(b, base), seen = [];
  for (const [name, o] of [['sit', { mode: 'sit' }], ['belly', { mode: 'pose', pose: 'belly' }], ['shiri', { mode: 'pose', pose: 'shiri', t: 1900 }], ['show', { mode: 'pose', pose: 'show', t: 1200 }], ['coil', { mode: 'curl', cp: 'coil', cb: 0, t: 2000 }], ['pet', { mode: 'pet', t: 300 }]]) for (const night of [0, 1]) { if (night && !['sit', 'coil'].includes(name)) continue;
    const k = await p.evaluate(([o, night]) => { const { E, T, c } = window.DOG; T.at(2, 'room', { coat: night ? 'kuro' : 'aka', acc: night ? 'straw,suzu,hanten' : 'none', stage: 2 }); E.setTod(night ? 'night' : 'day'); E.setBox(false); Object.assign(c, { dur: 1e9, x: 60, tr: null, tk: undefined, ...o }); return new Promise(q => requestAnimationFrame(() => requestAnimationFrame(() => q(E.catPose()[0])))); }, [o, night]);
    seen.push(k); await snap(p, 'shiba-' + name + (night ? '-night' : '')); }
  await p.evaluate(() => window.RIGT.done()); assert.deepStrictEqual(seen, ['sit', 'sit', 'belly', 'shiri', 'show', 'coil', 'coil', 'pet']); assert.deepStrictEqual(p.errors, []);
});
