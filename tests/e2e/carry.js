// e2e: กดค้างที่ตัวเพื่อหยิบย้ายแมว (เจ้าของเลือกแบบ ก ลากเอง + รอบสองท่าห้อยจากหนังคอ · ใช้ได้ 2026-12-04)
// หน้าเทียบ https://claude.ai/artifact/SycxpkH94LvTM5ezXmkw4Q · คำตัดสินและค่าใน docs/PET_PIXEL.md หัวข้อ "กดค้างที่ตัวเพื่อหยิบย้ายแมว"
const { assert, test, SEED, snap, newPage, poseCat } = require('./harness');

async function open(b, base, { pet = {}, at = 'shrine', reduce } = {}) {
  const p = await newPage(b, { reduce, clock: new Date('2026-11-29T10:00:00').getTime() });
  await p.addInitScript(([seed, pet, at]) => {
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, tips: { shrine: 1, station: 1, onsen: 1, market: 1 }, place: { at, got: ['shrine'] }, pet: { ...seed.pet, ...pet } }));
  }, [SEED, pet, at]);
  await p.goto(base);
  await p.evaluate(() => PixelCat._t.setBox(false));
  return p;
}
const seat = (p, x, o) => poseCat(p, { x, ...o });
// x ของสัตว์ที่นั่งบังกลางแผงเอมะพอดี (กรอบแตะจริงของฉาก) · ตัวกว้าง 48 ช่อง กลางตัว = x + 24
const EMA = p => p.evaluate(() => { const [x, , w] = PixelCat._t.SPOTS.shrine.ema; return Math.round(x + w / 2) - 24; });
const canvasAt = async p => { const box = await p.locator('#petcv').boundingBox(), sc = box.width / 160; return (x, y) => [box.x + x * sc, box.y + y * sc]; };

test('หยิบย้ายแมว: กดค้างที่ตัว 0.5 วิ ยกแมวขึ้นติดนิ้ว ลากไปวาง ปล่อยแล้วตกลงพื้นนั่งที่ใหม่ แผงเอมะกลับมาแตะได้ · ปล่อยนิ้วบนของในฉากไม่เปิดของนั้น', async (b, base) => {
  const p = await open(b, base), X = await EMA(p), C = X + 24, D = 72;
  await seat(p, X);
  const ema = await p.evaluate(() => { const [x, y, w, h] = PixelCat._t.SPOTS.shrine.ema; return [x + w / 2, y + h - 4]; });
  assert.strictEqual(await p.evaluate(([x, y]) => PixelCat._t.spotAt(x, y), ema), null, 'ก่อนย้าย แมวบังแผงเอมะ');
  const at = await canvasAt(p);
  assert.strictEqual(await p.evaluate(([x, y]) => PixelCat._t.spotAt(x, y), [C - D, 64]), 'luck', 'จุดที่จะปล่อยนิ้วเป็นของเซียมซีวันนี้');
  await p.mouse.move(...at(C, 76)); await p.mouse.down(); await p.waitForTimeout(250);
  let s = await p.evaluate(() => ({ c: PixelCat._t.carry(), fx: PixelCat._t.fxs().map(f => f.type), m: PixelCat._t.cat.mode }));
  assert.strictEqual(s.c, null, 'ยังไม่ครบ 0.5 วิ ต้องยังไม่ยก'); assert(s.fx.includes('lift'), 'ระหว่างกดค้างที่ตัวมีวงแหวน: ' + s.fx); assert.strictEqual(s.m, 'sit', 'กดค้างที่ตัวยังไม่ใช่แตะตัว');
  await p.waitForTimeout(450);
  s = await p.evaluate(() => PixelCat._t.carry());
  assert(s && s.ph === 'carry' && /^hang/.test(s.k), 'ครบ 0.5 วิแล้วยกขึ้นเป็นท่าห้อย: ' + JSON.stringify(s));
  const g0 = s.gx;
  for (let i = 1; i <= D / 3; i++) { await p.mouse.move(...at(C - 3 * i, 76 - i / 2)); await p.waitForTimeout(30); }
  s = await p.evaluate(() => PixelCat._t.carry());
  assert(Math.abs(g0 - s.gx - D) <= 1, 'จุดจับเลื่อนตามนิ้ว (ระยะนิ้วถึงจุดจับคงที่) ' + (g0 - s.gx));
  await p.waitForTimeout(300); await snap(p, 'carry-drag');
  await p.mouse.up();
  await p.waitForFunction(() => !PixelCat._t.carry(), null, { timeout: 4000 });
  s = await p.evaluate(() => ({ x: PixelCat._t.cat.x, ey: PixelCat._t.cat.ey, seat: PixelCat._t.HANG.SEAT }));
  assert(Math.abs(s.x - Math.round(g0 - D - s.seat)) <= 1 && s.ey === 0, 'นั่งบนพื้นใต้จุดที่ปล่อย ' + JSON.stringify(s));
  assert.strictEqual(await p.getByTestId('shrine').count(), 0, 'ปล่อยนิ้วบนเซียมซีวันนี้ต้องไม่เปิดหน้าต่าง');
  assert.strictEqual(await p.evaluate(([x, y]) => PixelCat._t.spotAt(x, y), ema), 'ema', 'ย้ายแล้วแผงเอมะแตะได้');
  await snap(p, 'carry-placed');
  await p.mouse.click(...at(...ema)); await p.getByTestId('shrine').waitFor();
  assert((await p.getByTestId('shrine').innerText()).includes('เขียนเอมะ'));
  assert.deepStrictEqual(p.errors, []);
});

test('หยิบย้ายแมว: แตะตัวสั้นๆ ยังเป็นแตะตัว · กดค้างที่หัวยังเป็นกะพริบตาช้า · ลากนิ้วออกก่อนครบเวลาไม่ยก', async (b, base) => {
  const p = await open(b, base, { at: 'room' });
  const at = await canvasAt(p), c = () => p.evaluate(() => [PixelCat._t.carry(), PixelCat._t.cat.mode]);
  await seat(p, 52); await p.mouse.click(...at(76, 76));
  let s = await c(); assert.strictEqual(s[0], null); assert.strictEqual(s[1], 'notice', 'แตะตัวสั้นๆ = หันมอง');
  await seat(p, 52, { tol: 3 }); await p.mouse.move(...at(76, 56)); await p.mouse.down(); await p.waitForTimeout(900); await p.mouse.up();
  s = await c(); assert.strictEqual(s[0], null, 'กดค้างที่หัวต้องไม่ยก'); assert.strictEqual(s[1], 'sblink', 'กดค้างที่หัว = กะพริบตาช้า');
  await seat(p, 52); await p.mouse.move(...at(76, 76)); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.move(...at(88, 76)); await p.waitForTimeout(700);
  s = await c(); await p.mouse.up(); assert.strictEqual(s[0], null, 'ลากนิ้วเกิน 6 px ก่อนครบเวลา = ไม่ยก');
  assert.deepStrictEqual(p.errors, []);
});

test('หยิบย้ายแมว: ฟิสิกส์ ตัวยืดก่อนเท้าพ้นพื้น · เหวี่ยงตามหลังแบบลูกตุ้ม คาบ ≈ 0.8 วิ แล้วค่อยนิ่ง · เท้าไม่จมพื้น · ปล่อยแล้วตกอิสระตาม g', async (b, base) => {
  const p = await open(b, base, { at: 'room' });
  const r = await p.evaluate(() => {
    const T = PixelCat._t, H = T.HANG; T.setJit(false); T.setNow(new Date('2026-11-29T10:00:00').getTime()); T.setRand(1); T.setPlaying(true);
    Object.assign(T.cat, { mode: 'sit', x: 52, ey: 0, t: 0, dur: 1e9, then: null, pend: null, on: null });
    T.carryStart(76, 76); const out = { fold0: T.carry().fold };
    for (let t = 10; t <= 260; t += 10) { T.carryMove(76, 76 - 16 * t / 260); T.carryStep(10); }
    out.fold1 = T.carry().fold;
    for (let t = 10; t <= 300; t += 10) { const u = t / 300; T.carryMove(76 - 30 * u * u, 60); T.carryStep(10); }
    out.lag = T.carry().th;
    const ths = []; for (let t = 10; t <= 3000; t += 10) { T.carryMove(46, 60); T.carryStep(10); ths.push(T.carry().th); }
    const up = []; for (let i = 1; i < ths.length; i++) if (ths[i - 1] < 0 && ths[i] >= 0) up.push(i * 10);
    out.period = up.length > 1 ? up[1] - up[0] : 0;
    out.early = Math.max(...ths.slice(0, 50).map(Math.abs)); out.late = Math.max(...ths.slice(-100).map(Math.abs));
    T.carryMove(46, 140); T.carryStep(10); let c = T.carry(); out.feet = c.gy + H.FEET - H.FOLD * c.fold; out.floor = T.walk.zone().y1;
    const gy = 85 - H.FEET - 18.75; T.carryMove(46, gy - c.oy); for (let i = 0; i < 300; i++) T.carryStep(10);
    T.carryDrop(); let t = 0; while (T.carry() && T.carry().ph === 'fall' && t < 2000) { T.carryStep(2); t += 2; }
    out.fallMs = t; out.after = T.carry() && T.carry().ph;
    return out;
  });
  assert.strictEqual(r.fold0, 1, 'เริ่มยก: ตัวยังไม่ยืด เท้ายังแตะพื้น');
  assert.strictEqual(r.fold1, 0, 'ยกขึ้น 16 px แล้วตัวยืดเต็ม เท้าพ้นพื้น');
  assert(r.lag > .05, 'เร่งไปทางซ้าย ตัวต้องเหวี่ยงตามหลังไปทางขวา (θ บวก) ' + r.lag);
  assert(r.period > 700 && r.period < 950, 'คาบแกว่ง ≈ 0.8 วิ (ยาว 16 ซม. มีแรงหน่วง) ' + r.period);
  assert(r.late < r.early * .2, 'แกว่งแล้วค่อยนิ่ง ' + r.early + ' → ' + r.late);
  assert(r.floor >= 85 && r.feet <= r.floor + .01, 'ลากต่ำแค่ไหนเท้าก็ไม่จมต่ำกว่าพื้นหน้าสุด ' + [r.feet, r.floor]);
  assert(Math.abs(r.fallMs - 175) <= 25, 'ตก 15 ซม. ใช้ ≈ 0.175 วิ ' + r.fallMs);
  assert.strictEqual(r.after, 'land', 'ถึงพื้นแล้วย่อตัวรับแรง');
  assert.deepStrictEqual(p.errors, []);
});

test('หยิบย้ายแมว: ท่าห้อยทุกลายขนอยู่ในกรอบ 48 px ทุกมุมแกว่ง · มุมบวก = ลำตัวไปทางขวา · เส้นขอบขาไม่เป็นน้ำตาลบนแมวสีอ่อน', async (b, base) => {
  const p = await open(b, base, { at: 'room' });
  const r = await p.evaluate(() => {
    const T = PixelCat._t, R = Math.PI / 180, edge = [], side = {}, brown = [];
    const cx = g => { let s = 0, n = 0; g.forEach((row, y) => { if (y > 34) row.forEach((v, x) => { if (v) { s += x; n++ } }) }); return s / n; };
    const cols = g => new Set(g.flat().filter(Boolean));
    for (const co of Object.keys(T.COATS)) {
      for (const d of [-18, -9, 0, 9, 18]) for (const f of [0, 1]) for (const fold of [0, 1]) {
        const g = T.frame(T.hangKey(d * R, f, fold), 0, 'light', co, 'none');
        g.forEach((row, y) => row.forEach((v, x) => { if (v && (x === 0 || y === 0 || x === 47 || y === 47)) edge.push([co, d, f, fold, x, y].join()) }));
      }
      side[co] = [-12, 0, 12].map(d => cx(T.frame(T.hangKey(d * R, 0, 0), 0, 'light', co, 'none')));
      const sit = new Set(['sit', 'standR', 'walkR', 'curl'].flatMap(k => [...cols(T.frame(k, 0, 'light', co, 'none'))]));
      if (['white', 'silver', 'cream'].includes(co)) for (const c of cols(T.frame(T.hangKey(0, 0, 0), 0, 'light', co, 'none'))) if (c === '#86604c' && !sit.has(c)) brown.push(co);
    }
    return { edge, side, brown };
  });
  assert.deepStrictEqual(r.edge, [], 'ท่าห้อยล้นกรอบ (หาง/เท้าถูกตัด)');
  for (const [co, [l, c, rt]] of Object.entries(r.side)) assert(l < c && c < rt, co + ' ลำตัวล่างต้องไปทางเดียวกับมุมแกว่ง ' + [l, c, rt]);
  assert.deepStrictEqual(r.brown, []);
  assert.deepStrictEqual(p.errors, []);
});

test('หยิบย้ายแมว: สีแมวตอนถูกยกเหมือนตอนนั่งทุกช่วงเวลา (แสงอุ่นพลบค่ำ ชุดสีกลางคืน โบว์ ฝุ่น)', async (b, base) => {
  const p = await open(b, base, { pet: { coat: 'calico', acc: 'bow' } });
  const frame2 = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  for (const td of ['day', 'dusk', 'night']) {
    await p.evaluate(td => { const T = PixelCat._t; T.setPlaying(false); PixelCat.mount(document.getElementById('petcv'), { coat: 'calico', acc: 'bow', dust: 5, place: 'shrine', stage: 2 }); T.setTod(td); T.carrySet(null);
      Object.assign(T.cat, { mode: 'sit', x: 52, ey: 0, t: 0, dur: 1e9, tr: null, tk: null }); }, td);
    await frame2(); await p.waitForTimeout(80);
    const a = await p.evaluate(() => document.getElementById('petcv').toDataURL());
    await p.evaluate(() => { const T = PixelCat._t; T.carrySet({ k: 'sit', x: 52, y: T.CY }); });
    await frame2(); await p.waitForTimeout(80);
    const c = await p.evaluate(() => document.getElementById('petcv').toDataURL());
    assert(a === c, td + ': แมวนั่งที่วาดผ่านชั้นแมวถูกยกต้องเหมือนแมวนั่งปกติทุกพิกเซล');
  }
  await p.evaluate(() => { PixelCat._t.carrySet(null); PixelCat._t.setTod(null); PixelCat._t.setPlaying(true); });
  assert.deepStrictEqual(p.errors, []);
});

test('หยิบย้ายแมว: หลังวางตามร่าง · ร่าง 1 フシャー ความทน +2 ย้ายซ้ำใน 1 นาทีเดินหนี · ร่าง 2 เลียขน · ร่าง 3 ゴロゴロ ไม่รำคาญ · นั่งที่ใหม่ 20 วิ · ไม่เพิ่มความสนิท Energy', async (b, base) => {
  const p = await open(b, base, { at: 'room' });
  const before = await p.evaluate(() => [M.pet.bond, M.pet.energy, JSON.stringify(M.pet.d)]);
  const lift = (stage, x = 52) => p.evaluate(([stage, x]) => {
    const T = PixelCat._t; T.setJit(false); T.setNow(new Date('2026-11-29T10:00:00').getTime()); T.setRand(1); T.setPlaying(true); T.setStage(stage);
    const tol0 = T.cat.tol; T.carryStart(x + 24, 76); for (let t = 10; t <= 400; t += 10) { T.carryMove(x + 24 - 30 * t / 400, 56); T.carryStep(10); }
    T.carryDrop(); for (let i = 0; i < 400 && T.carry(); i++) T.carryStep(10);
    return { mode: T.cat.mode, pose: T.cat.pose, tol: T.cat.tol - tol0, say: document.querySelector('.scb') ? document.querySelector('.scb').textContent : '', then: T.cat.then, vein: T.fxs().some(f => f.type === 'vein'), x: T.cat.x };
  }, [stage, x]);
  const reset = () => poseCat(p, { lift: null });
  await reset(); let r = await lift(1);
  assert(r.mode === 'pose' && r.pose === 'annoyed' && /フシャー/.test(r.say) && Math.abs(r.tol - 2) < .2, 'ร่าง 1 ' + JSON.stringify(r));
  r = await lift(1, r.x);
  assert(r.vein && r.then === 'leave', 'ร่าง 1 ย้ายซ้ำใน 1 นาที = 💢 แล้วเดินหนี ' + JSON.stringify(r));
  await reset(); r = await lift(2);
  assert(r.mode === 'groom' && /ぺろぺろ/.test(r.say) && Math.abs(r.tol - 1) < .2, 'ร่าง 2 ' + JSON.stringify(r));
  await reset(); r = await lift(3);
  assert(r.mode === 'pose' && r.pose === 'happy' && /ゴロゴロ/.test(r.say) && r.tol <= 0, 'ร่าง 3 ' + JSON.stringify(r));
  const stay = await p.evaluate(() => { const T = PixelCat._t; T.setRand(2); const x0 = T.cat.x, seen = new Set(); for (let i = 0; i < 380; i++) { T.step(50); seen.add(T.cat.mode); } return { moved: T.cat.x !== x0, seen: [...seen] }; });
  assert(!stay.moved && !stay.seen.includes('walk') && !stay.seen.includes('run'), 'วางแล้วนั่งอยู่ที่ใหม่ 19 วิ ' + JSON.stringify(stay));
  assert.deepStrictEqual(await p.evaluate(() => [M.pet.bond, M.pet.energy, JSON.stringify(M.pet.d)]), before, 'หยิบแมวไม่เพิ่มความสนิท Energy หรือภารกิจ');
  assert.deepStrictEqual(p.errors, []);
});

test('หยิบย้ายแมว: ปิดอนิเมชันในระบบ ยกแล้ววางทันที ไม่แกว่ง ไม่ตก', async (b, base) => {
  const p = await open(b, base, { at: 'room', reduce: true });
  const r = await p.evaluate(() => {
    const T = PixelCat._t; T.setJit(false); T.setNow(new Date('2026-11-29T10:00:00').getTime()); T.setRand(1);
    Object.assign(T.cat, { mode: 'sit', x: 52, ey: 0, t: 0, dur: 1e9, then: null, pend: null, on: null });
    T.carryStart(76, 76); for (let t = 10; t <= 300; t += 10) { const u = t / 300; T.carryMove(76 - 30 * u * u, 56); T.carryStep(10); }
    const th = T.carry().th; T.carryDrop();
    return { th, after: T.carry(), x: T.cat.x, seat: Math.round(52 + T.HANG.X0 - 30 - T.HANG.SEAT) };
  });
  assert.strictEqual(r.th, 0, 'ปิดอนิเมชัน: ไม่แกว่ง');
  assert.strictEqual(r.after, null, 'ปล่อยแล้ววางทันที ไม่มีช่วงตก');
  assert(Math.abs(r.x - r.seat) <= 1, 'วางใต้จุดที่ปล่อย ' + JSON.stringify(r));
  assert.deepStrictEqual(p.errors, []);
});

// v204 เจ้าของอนุมัติ 2026-12-04: ร่าง 1 ดิ้นขา · หลับแล้วถูกหยิบสะดุ้งตื่นก่อน · หน้าตามร่างระหว่างถูกหิ้ว · ข้อความบอกวิธีใต้ฉาก · กรอบแตะแมวเฉพาะรูปทรงแมว
const hold = (p, stage, o = {}) => p.evaluate(([stage, o]) => {
  const T = PixelCat._t; T.setPlaying(o.play !== false); T.setStage(stage); T.carrySet(null);
  Object.assign(T.cat, { mode: 'sit', x: 52, ey: 0, t: 0, dur: 1e9, then: null, pend: null, pose: null, on: null, lift: null, ...(o.cat || {}) });
  T.carryStart(76, 76); const out = [];
  for (let t = 10; t <= (o.ms || 1600); t += 10) { T.carryMove(76, 76 - Math.min(20, t / 10)); T.carryStep(10); const C = T.carry(); out.push({ ph: C.ph, k: C.k, kick: C.kick || 0, fold: C.fold, th: C.th }); }
  T.carryDrop(); for (let i = 0; i < 400 && T.carry(); i++) T.carryStep(10);
  return out;
}, [stage, o]);

test('หยิบย้ายแมว: ร่าง 1 ดิ้นขาเป็นพักๆ ระหว่างถูกหิ้ว (ขาหลังสลับข้างกับแขน) · ร่าง 2–3 ห้อยนิ่ง · ปิดอนิเมชันไม่ดิ้น · ท่าดิ้นทุกลายขนอยู่ในกรอบ 48 px', async (b, base) => {
  const p = await open(b, base, { at: 'room' });
  const s1 = (await hold(p, 1)).map(o => o.kick).join('');
  assert(/1/.test(s1) && /2/.test(s1), 'ร่าง 1 ดิ้นสลับสองข้าง: ' + s1);
  assert(/[12]0{50,}[12]/.test(s1), 'ร่าง 1 ดิ้นเป็นพักๆ มีช่วงนิ่งอย่างน้อย 0.5 วิ: ' + s1);
  assert(/^0+$/.test((await hold(p, 1, { ms: 60 })).map(o => o.kick).join('')), 'เท้ายังแตะพื้น (เพิ่งเริ่มยก) ยังไม่ดิ้น');
  for (const st of [2, 3]) assert(/^0+$/.test((await hold(p, st)).map(o => o.kick).join('')), 'ร่าง ' + st + ' ห้อยนิ่ง ไม่ดิ้น');
  assert(/^0+$/.test((await hold(p, 1, { play: false })).map(o => o.kick).join('')), 'ปิดอนิเมชันในระบบ ไม่ดิ้น');
  const r = await p.evaluate(() => {
    const T = PixelCat._t, R = Math.PI / 180, edge = [], same = [];
    for (const co of Object.keys(T.COATS)) for (const d of [-18, 0, 18]) {
      const g = k => T.frame(T.hangKey(d * R, 0, 0, 1, k), 0, 'light', co, 'none'), s = k => JSON.stringify(g(k).slice(30));
      for (const k of [1, 2]) g(k).forEach((row, y) => row.forEach((v, x) => { if (v && (x === 0 || y === 0 || x === 47 || y === 47)) edge.push([co, d, k, x, y].join()); }));
      if (s(0) === s(1) || s(1) === s(2)) same.push(co + d);
    }
    return { edge, same };
  });
  assert.deepStrictEqual(r.edge, [], 'ท่าดิ้นล้นกรอบ');
  assert.deepStrictEqual(r.same, [], 'ท่าดิ้นสองข้างต้องต่างจากท่าห้อยนิ่งและต่างกันเอง (ช่วงขา)');
  await p.evaluate(() => { PixelCat._t.setPlaying(true); PixelCat._t.setStage(1); });
  const a = await canvasAt(p); await seat(p, 52);
  await p.mouse.move(...a(76, 76)); await p.mouse.down(); await p.waitForTimeout(600);
  for (let i = 1; i <= 10; i++) { await p.mouse.move(...a(76, 76 - 2 * i)); await p.waitForTimeout(20); }
  await p.waitForFunction(() => (PixelCat._t.carry() || {}).kick > 0, null, { timeout: 3000 });
  await snap(p, 'carry-kick'); await p.mouse.up();
  assert.deepStrictEqual(p.errors, []);
});

test('หยิบย้ายแมว: แมวหลับอยู่แล้วถูกหยิบ สะดุ้งตื่นก่อน (ท่าสะดุ้ง 0.28 วิ ฟอง ビクッ！) แล้วค่อยห้อย · ปล่อยนิ้วระหว่างสะดุ้งก็ลงนั่งปกติ · ปิดอนิเมชันไม่สะดุ้ง', async (b, base) => {
  const p = await open(b, base, { at: 'room' });
  for (const mode of ['curl', 'loaf', 'nap']) {
    const o = await hold(p, 2, { cat: { mode }, ms: 400 });
    assert(o[0].ph === 'wake' && o[0].k === 'startle', mode + ': เริ่มด้วยสะดุ้งตื่น ' + JSON.stringify(o[0]));
    assert(o[25].ph === 'wake', mode + ': สะดุ้งค้างอย่างน้อย 0.25 วิ');
    assert(o[32].ph === 'carry' && /^hang/.test(o[32].k), mode + ': 0.33 วิ แล้วห้อยจากหนังคอ ' + JSON.stringify(o[32]));
  }
  assert(/ビクッ/.test(await p.evaluate(() => { const T = PixelCat._t; Object.assign(T.cat, { mode: 'curl', on: null }); T.carryStart(76, 76); T.carryStep(10); const s = document.querySelector('.scb').textContent; T.carryDrop(); for (let i = 0; i < 400 && T.carry(); i++) T.carryStep(10); return s; })), 'ฟอง ビクッ！ ตอนสะดุ้งตื่น');
  const r = await p.evaluate(() => { const T = PixelCat._t; Object.assign(T.cat, { mode: 'nap', x: 52, on: null, lift: null }); T.carryStart(76, 76); for (let i = 0; i < 10; i++) T.carryStep(10); T.carryDrop(); const mid = T.carry() && T.carry().ph;
    for (let i = 0; i < 400 && T.carry(); i++) T.carryStep(10); return { mid, left: T.carry(), mode: T.cat.mode, x: T.cat.x }; });
  assert(r.mid === 'wake' && r.left === null && r.mode !== 'carry' && Math.abs(r.x - 52) <= 2, 'ปล่อยนิ้วระหว่างสะดุ้ง: สะดุ้งจบแล้วลงนั่งที่เดิม ' + JSON.stringify(r));
  assert.strictEqual((await hold(p, 2, { cat: { mode: 'curl' }, ms: 20, play: false }))[0].ph, 'carry', 'ปิดอนิเมชันในระบบ ยกเลยไม่สะดุ้ง');
  assert.strictEqual((await hold(p, 2, { ms: 20 }))[0].ph, 'carry', 'แมวตื่นอยู่ ยกเลย');
  assert.deepStrictEqual(p.errors, []);
});

test('หยิบย้ายแมว: หน้าระหว่างถูกหิ้วตามร่าง · ร่าง 1 หูลู่มากตาหยี · ร่าง 2 หูเอนตาเปิด · ร่าง 3 หูตั้งตาหลับสบาย · ทุกแบบอยู่ในกรอบ 48 px', async (b, base) => {
  const p = await open(b, base, { at: 'room' });
  const r = await p.evaluate(() => {
    const T = PixelCat._t, edge = [], head = {}, top = {};
    for (const co of Object.keys(T.COATS)) for (const m of [1, 2, 3]) {
      const g = T.frame(T.hangKey(0, 0, 0, m), 0, 'light', co, 'none');
      g.forEach((row, y) => row.forEach((v, x) => { if (v && (x === 0 || y === 0 || x === 47 || y === 47)) edge.push([co, m, x, y].join()); }));
      if (co === 'cream') { head[m] = JSON.stringify(g.slice(0, 24)); top[m] = g.findIndex(row => row.some(Boolean)); }
    }
    return { edge, diff: head[1] !== head[2] && head[2] !== head[3] && head[1] !== head[3], top };
  });
  assert.deepStrictEqual(r.edge, [], 'หน้าตามร่างล้นกรอบ');
  assert(r.diff, 'หัวสามร่างต้องต่างกัน');
  assert(r.top[1] > r.top[3] && r.top[2] >= r.top[3], 'ร่าง 1 หูลู่ต่ำกว่าร่าง 3 ' + JSON.stringify(r.top));
  for (const st of [1, 2, 3]) {
    const k = (await hold(p, st, { ms: 300 })).pop();
    assert(await p.evaluate(([k, st]) => { const T = PixelCat._t; return k.k === T.hangKey(k.th, 0, k.fold, st, k.kick); }, [k, st]), 'ร่าง ' + st + ' ใช้หน้าของร่างนั้น ' + k.k);
  }
  assert.deepStrictEqual(p.errors, []);
});

test('หยิบย้ายแมว: ข้อความใต้ฉาก "กดค้างที่ตัวน้องเพื่อยกย้าย" ขึ้นจนกว่าจะยกครั้งแรก · ยกแล้วหายถาวร · ฉากที่มีของให้แตะก็อยู่ใต้ฉากทันที', async (b, base) => {
  for (const at of ['room', 'shrine']) {
    const p = await open(b, base, { at });
    const h = p.getByTestId('carry-hint'); await h.waitFor({ timeout: 3000 });
    assert.strictEqual(await h.innerText(), 'กดค้างที่ตัวน้องเพื่อยกย้าย');
    const [cb, hb] = [await p.locator('#petcv').boundingBox(), await h.boundingBox()];
    assert(hb.y >= cb.y + cb.height - 1, at + ': ข้อความอยู่ใต้ฉาก');
    if (at === 'shrine') assert(await p.evaluate(() => document.querySelector('.scn.px').nextElementSibling === document.querySelector('[data-testid="carry-hint"]')), 'ศาลเจ้า: วิธียกแมวอยู่ใต้ฉากทันที (คำแนะนำของฉากย้ายไปปุ่ม ?)');
    else { await snap(p, 'carry-hint');
      const a = await canvasAt(p); await seat(p, 52);
      await p.mouse.move(...a(76, 76)); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
      await p.waitForFunction(() => !PixelCat._t.carry(), null, { timeout: 4000 });
      assert.strictEqual(await h.count(), 0, 'ยกครั้งแรกแล้วข้อความหาย');
      assert.strictEqual(await p.evaluate(() => M.pet.tip && M.pet.tip.carry), 1);
      await p.reload(); await p.locator('#petcv').waitFor();
      assert.strictEqual(await h.count(), 0, 'เปิดใหม่ก็ไม่ขึ้นอีก'); }
    assert.deepStrictEqual(p.errors, []);
  }
});

test('หยิบย้ายแมว: กรอบแตะแมวนับเฉพาะรูปทรงแมว (เผื่อขอบ 2 px) · แตะช่องว่างข้างหูในกรอบเดิม 40 px = แตะของในฉากข้างหลัง ไม่ยก ไม่นับแตะตัว', async (b, base) => {
  const p = await open(b, base);
  await seat(p, await EMA(p) - 16); // หูขวาอยู่หน้าแผงเอมะ
  const pt = await p.evaluate(() => {
    const T = PixelCat._t, [x0, y0, w, h] = T.SPOTS.shrine.ema, X = Math.round(T.cat.x), Y = T.CY, co = M.pet.coat || 'cream', acc = M.pet.acc || 'none', on = new Set();
    for (let f = 0; f < 8; f++) for (const id of [null, ...T.IDLE_NAMES]) T.frame('sit', f, 'light', co, acc, id).forEach((row, y) => row.forEach((v, x) => { if (v) on.add(x + ',' + y); }));
    const near = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (on.has((x + dx) + ',' + (y + dy))) return true; return false; };
    for (let y = Math.max(y0, Y + 4); y < Math.min(y0 + h, Y + 46); y++) for (let x = Math.max(x0, X + 4); x < Math.min(x0 + w, X + 44); x++) if (!near(x - X, y - Y)) return [x + .5, y + .5];
    return null;
  });
  assert(pt, 'ต้องมีจุดว่างข้างตัวแมวในกรอบเดิมที่ทับแผงเอมะ');
  assert.strictEqual(await p.evaluate(([x, y]) => PixelCat._t.spotAt(x, y), pt), 'ema', 'จุดว่างข้างหูเป็นของแผงเอมะ ' + pt);
  assert.strictEqual(await p.evaluate(() => { const T = PixelCat._t, [x, y, , h] = T.SPOTS.shrine.ema; return T.spotAt(x + 3, y + h - 4); }), null, 'ตัวแมวยังบังของข้างหลัง');
  const a = await canvasAt(p);
  await p.mouse.move(...a(...pt)); await p.mouse.down(); await p.waitForTimeout(700);
  const s = await p.evaluate(() => ({ c: PixelCat._t.carry(), fx: PixelCat._t.fxs().map(f => f.type), m: PixelCat._t.cat.mode }));
  await p.mouse.up();
  assert(s.c === null && !s.fx.includes('lift') && !s.fx.includes('hold') && s.m === 'sit', 'กดค้างที่ช่องว่างไม่ยก ไม่นับแตะตัว ' + JSON.stringify(s));
  await p.getByTestId('shrine').waitFor();
  assert((await p.getByTestId('shrine').innerText()).includes('เขียนเอมะ'), 'แตะช่องว่างข้างหูเปิดแผงเอมะ');
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของแจ้ง 2026-12-13: ยกแมวแล้วหน้าจอหลักยังเลื่อน · นิ้วจริง (touch) ไม่ใช่เมาส์ · โทรศัพท์หน้าแรกเลื่อนได้ (v234) iPad พอดีจอ
test('หยิบย้ายแมว: นิ้วกดค้างแล้วลาก หน้าจอไม่เลื่อน แมวติดนิ้วจนปล่อย (โทรศัพท์และ iPad) · ปัดที่ฉากนอกตัวแมวยังเลื่อนหน้าได้', async (b, base) => {
  for (const vp of [{ width: 390, height: 844 }, { width: 820, height: 1180 }]) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(); p.errors = [];
    p.on('pageerror', e => p.errors.push(e.message)); await p.clock.setFixedTime(new Date('2026-12-24T23:00:00')); // หลังสี่ทุ่มแมวเริ่มจากท่าหลับบนเบาะ
    await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify({ ...s, tips: { room: 1 }, pet: { ...s.pet, bond: 200, tip: { carry: 1 } } })); localStorage.setItem('kn_bgm_ask', '1'); }, SEED);
    await p.goto(base); await p.locator('#petcv').waitFor(); await p.evaluate(() => { PixelCat._t.setBox(false); document.getElementById('app').style.paddingBottom = '900px'; scrollTo(0, 0); }); // เติมที่ว่างใต้หน้าให้หน้าเลื่อนได้ แล้วตรวจว่ายกแมวไม่เลื่อนหน้า แต่ปัดที่อื่นยังเลื่อน
    await seat(p, 60);
    const at = await canvasAt(p), [x0, y0] = at(84, 76), cdp = await ctx.newCDPSession(p), name = vp.width + 'px';
    const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await T('touchStart', x0, y0); await p.waitForTimeout(700);
    assert.strictEqual(await p.evaluate(() => PixelCat._t.carry() && PixelCat._t.carry().ph), 'carry', name + ' กดค้างครบแล้วยกแมว');
    const g0 = await p.evaluate(() => PixelCat._t.carry().gx);
    for (let i = 1; i <= 10; i++) { await T('touchMove', x0 + i * 4, y0 - i * 15); await p.waitForTimeout(30); }
    const mid = await p.evaluate(() => ({ y: scrollY, c: PixelCat._t.carry() && PixelCat._t.carry().ph, gx: PixelCat._t.carry() && PixelCat._t.carry().gx }));
    assert.strictEqual(mid.y, 0, name + ' ระหว่างลากแมว หน้าจอต้องไม่เลื่อน');
    assert.strictEqual(mid.c, 'carry', name + ' ระหว่างลาก แมวยังติดนิ้ว');
    assert(mid.gx > g0, name + ' แมวเลื่อนตามนิ้ว');
    await T('touchEnd'); await p.waitForTimeout(400);
    assert.notStrictEqual(await p.evaluate(() => PixelCat._t.carry() && PixelCat._t.carry().ph), 'carry', name + ' ปล่อยนิ้วแล้ววางแมว');
    if (vp.width < 600) {
      const [x1, y1] = at(150, 30);
      await T('touchStart', x1, y1); for (let i = 1; i <= 12; i++) { await T('touchMove', x1, y1 - i * 15); await p.waitForTimeout(30); } await T('touchEnd'); await p.waitForTimeout(500);
      assert((await p.evaluate(() => scrollY)) > 0, name + ' ปัดที่ฉากนอกตัวแมวยังเลื่อนหน้าได้');
      await p.evaluate(() => scrollTo(0, 0)); await seat(p, 60); await p.waitForTimeout(200);
      await T('touchStart', x0, y0); for (const d of [2, 4, 7, 11, 16, 30, 50, 75, 100, 130, 160, 190]) { await T('touchMove', x0, y0 - d); await p.waitForTimeout(16); } await T('touchEnd'); await p.waitForTimeout(500);
      assert((await p.evaluate(() => scrollY)) > 0, name + ' ปัดทันทีโดยเริ่มที่ตัวแมว (ไม่ได้กดค้าง) ยังเลื่อนหน้าได้');
      assert.strictEqual(await p.evaluate(() => PixelCat._t.carry()), null, name + ' ปัดผ่านตัวแมวไม่ยกแมว');
    }
    assert.deepStrictEqual(p.errors, []);
    await ctx.close();
  }
});
