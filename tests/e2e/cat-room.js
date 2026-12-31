// e2e: แมวพิกเซลกับของในห้อง (กล่องกระดาษ ของเล่น ของแต่งบ้าน) นาฬิกาชีวิต และท่าไม่ล้นกรอบ · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, test, fresh, snap } = require('./harness');

test('แมวพิกเซล: กล่องกระดาษในห้องบางวัน · ดมกล่องใหม่ · มุดกล่องโผล่หัว · หนีไปหลบในกล่อง (v118)', async (b, base) => {
  const p = await fresh(b, base);
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => { PixelCat._t.setRand(1); const T = PixelCat._t, { step, cat, BOX } = T, cv = document.createElement('canvas'), out = {}, at = s => new Date(s).getTime(), R0 = Math.random; let a = 3;
    // กล่องโผล่ราว 40% ของวัน คงที่ทั้งวัน
    const days = []; for (let d = at('2026-11-01T12:00:00'); d < at('2027-03-01T12:00:00'); d += 864e5) days.push(d);
    out.days = [days.filter(d => T.boxDay(d)).length, days.length]; out.same = days.every(d => T.boxDay(d) === T.boxDay(d + 9 * 36e5) && T.boxDay(d) === T.boxDay(d - 11 * 36e5));
    // ภาพ: ห้องที่มีกล่องต่างจากไม่มี ทั้งฉากหลังและฉากหน้า สองโหมด · สถานที่อื่นไม่มีกล่อง
    const img = (pl, on, tm = 'light', fg) => { T.setBox(on); PixelCat.mount(cv, { place: pl, coat: 'cream' }); return (fg ? T.sceneFg(tm) : T.sceneBg(tm)).toDataURL() };
    out.room = ['light', 'dark'].map(tm => img('room', true, tm) !== img('room', false, tm) && img('room', true, tm, 1) !== img('room', false, tm, 1));
    out.garden = img('garden', true) === img('garden', false);
    // วันที่มีกล่อง (ห้อง): ตัดสินใจครั้งแรกๆ มักไปดมกล่องใหม่ · ดมแล้วมุดกล่อง → เกาะขอบโผล่หัว (ท่า peek เลื่อนลง 1 จุด) → ออกมานั่ง
    Math.random = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
    T.setJit(false); T.setNow(at('2026-11-22T12:00:00')); T.setBox(true); T.setBoxSeen(false); M.place = { at: 'room', got: [] }; PixelCat.mount(cv, { place: 'room', coat: 'cream' }); T.setPart('day');
    const seq = []; let inBox = null; Object.assign(cat, { mode: 'sit', t: 0, dur: 1, x: 110, then: null, str: 0, bs: 0 });
    for (let i = 0; i < 40000 && !/boxin box boxout sit/.test(seq.join(' ')); i++) { step(50); if (seq[seq.length - 1] !== cat.mode) seq.push(cat.mode); if (cat.mode === 'box' && !inBox) inBox = { x: cat.x, dy: cat.dy } }
    const j = seq.join(' '); out.j = j.slice(0, 600); out.firstSniff = j.indexOf('sniff') >= 0 && j.indexOf('sniff') < j.indexOf('boxin'); out.inBox = inBox; out.chain = /boxin box boxout sit/.test(j);
    // แตะตอนอยู่ในกล่อง: ไม่ออกมา
    Object.assign(cat, { mode: 'box', t: 0, dur: 1e9, x: BOX.cx, dy: BOX.dy, bz: true, then: 'sit' }); T.poke('head'); out.tapStay = cat.mode === 'box' && cat.bz === false;
    // แตะจนเดินหนี (ขั้น 3) วันที่มีกล่อง: หนีไปหลบในกล่อง ไม่ใช่อีกฝั่ง
    Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 110, then: null, cool: 0, tol: 0 }); T.leave(); out.leave = cat.then; for (let i = 0; i < 400 && cat.mode !== 'box'; i++) step(50); out.leaveBox = cat.mode === 'box' && cat.cool > 0;
    // ขี้อายมุดกล่องบ่อยกว่าพลังล้น (กล่องไม่ใหม่แล้ว)
    const cnt = tr => { T.setTrait(tr); T.setBoxSeen(true); let n = 0; for (let i = 0; i < 3000; i++) { Object.assign(cat, { mode: 'sit', t: 0, dur: 0, x: 100, then: null, str: 0 }); T.decide(); if (cat.then === 'box') n++ } return n };
    out.shy = cnt(2); out.energy = cnt(0);
    // ตาทุกเฟรมของท่าโผล่จากกล่อง (ลืมตาและหลับ) อยู่เหนือขอบกล่อง: นับจุดของตาบนฉากที่กล่องด้านหน้าทับ [เฟรม, จุดที่ถูกบัง, จุดของตา]
    T.setBox(true); PixelCat.mount(cv, { place: 'room', coat: 'cream' }); const fg = T.sceneFg('light').getContext('2d').getImageData(0, 0, 160, 90).data; out.eyes = []; out.eyeN = 0;
    for (const k of ['peek', 'peekZ']) T.DUR[k].forEach((_, f) => { const E = T.POSES[k](f).decals.filter(d => /^e-?1$/.test(d[3])); out.eyeN += E.length; const hid = E.filter(([x, y]) => fg[((T.CY + inBox.dy + y) * 160 + BOX.cx + x) * 4 + 3]).length; if (hid || !E.length) out.eyes.push([k + f, hid, E.length]); });
    Math.random = R0; T.setPart(null); T.setTrait(M.pet.trait); T.setBox(null); T.setBoxSeen(false); render(); Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 52, then: null, cool: 0, dy: 0 }); return out });
  assert(r.days[0] > r.days[1] * .25 && r.days[0] < r.days[1] * .55 && r.same, 'กล่องบางวัน ' + JSON.stringify(r.days));
  assert.deepStrictEqual(r.room, [true, true], 'ห้องมีกล่อง'); assert(r.garden, 'สวนไม่มีกล่อง');
  assert(r.firstSniff, 'ดมกล่องใหม่ก่อนมุด ' + r.j); assert(r.inBox && r.inBox.x === 48 && r.inBox.dy === 1, 'นั่งกลางกล่อง เกาะขอบโผล่หัว ' + JSON.stringify(r.inBox)); assert(r.eyeN > 100, 'ต้องวัดตาทุกเฟรม ' + r.eyeN); assert.deepStrictEqual(r.eyes, [['peek19', 4, 16]], 'กล่องบังตาได้เฉพาะเฟรมที่ก้มหลบหลังขอบ และบังแค่แถวล่างสุดของตา'); assert(r.chain, 'มุด → อยู่ในกล่อง → ออกมานั่ง');
  assert(r.tapStay, 'แตะในกล่องแล้วไม่ออก (ลืมตา)'); assert(r.leave === 'boxhide' && r.leaveBox, 'หนีไปหลบในกล่อง');
  assert(r.shy > r.energy * 2.5, 'ขี้อายมุดกล่องบ่อยกว่า ' + [r.shy, r.energy]);
  // ภาพจริงบนผืนผ้าใบ: อยู่ในกล่องแล้วไม่เห็นขา/หางใต้กล่อง (แถว 87–89 เหมือนตอนแมวอยู่ที่อื่น) แต่เห็นหัวเหนือขอบกล่อง
  const px = await p.evaluate(async () => { const T = PixelCat._t, { cat, BOX } = T; T.setBox(true); T.setTod('day'); render(); const c2 = document.getElementById('petcv'), k = [];
    const grab = async st => { Object.assign(cat, st, { tr: null, tk: null }); await new Promise(r => setTimeout(r, 250)); k.push(T.catPose()[0]); return [...c2.getContext('2d').getImageData(0, 0, 160, 90).data] };
    await grab({ mode: 'curl', t: 0, dur: 1e9, x: 12, dy: 0, then: null }); // เริ่มจากแมวหลับบนเบาะ แบบเปิดแอปหลังสี่ทุ่ม
    const inb = await grab({ mode: 'box', t: 0, dur: 1e9, x: BOX.cx, dy: BOX.dy, bz: false, then: 'sit' }), away = await grab({ mode: 'sit', t: 0, dur: 1e9, x: 114, dy: 0, then: null });
    let below = 0, head = 0; for (let y = 87; y < 90; y++) for (let x = 50; x < 95; x++) { const i = (y * 160 + x) * 4; if (inb.slice(i, i + 3).join() !== away.slice(i, i + 3).join()) below++ }
    for (let y = 58; y < 74; y++) for (let x = 58; x < 86; x++) { const i = (y * 160 + x) * 4; if (inb.slice(i, i + 3).join() !== away.slice(i, i + 3).join()) head++ }
    T.setBox(null); T.setTod(null); Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 52, dy: 0, tr: null, tk: null }); render(); return { below, head, k } });
  assert.deepStrictEqual(px.k, ['curl', 'peek', 'sit'], 'ท่าในภาพที่วัด: หลับ → โผล่จากกล่อง → นั่งที่อื่น'); assert(px.below === 0 && px.head > 150, 'ตัดขาใต้กล่อง เห็นหัว ' + JSON.stringify(px));
  assert.deepStrictEqual(p.errors, []);
});

test('แมวพิกเซล: เปิดกล่องพัสดุตอนน้องเดินไปมุด กำลังมุด อยู่ในกล่อง หรือกำลังออก น้องนั่งทั้งตัวทันที ไม่เหลือแต่หัว', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const T = PixelCat._t, c = T.cat, cv = document.createElement('canvas'), out = []; T.setJit(false); T.setNow(new Date('2026-11-22T12:00:00').getTime()); T.setRand(3); T.setBox(false); PixelCat.toys([]);
    for (const when of ['walk', 'boxin', 'box', 'boxout']) { PixelCat.parcel(true); PixelCat.mount(cv, { place: 'room', coat: 'cream' }); Object.assign(c, { mode: 'sit', x: 60, t: 0, dur: 1e9, then: null, str: 0, stay: 0, dy: 0, tr: null, tk: null }); T.goTo(T.BOX.cx, 'box');
      for (let i = 0; i < 4000 && c.mode !== when; i++) { T.step(20); T.catPose() } for (let i = 0; i < 5; i++) { T.step(20); T.catPose() } const ok = c.mode === when; PixelCat.parcel(false); let head = 0; for (let i = 0; i < 900; i++) { T.step(20); T.catPose(); if (c.dy || /^box/.test(c.mode)) head++ } out.push([when, ok, head]) }
    T.setRand(null); return out });
  for (const [when, ok, head] of r) { assert(ok, `ต้องเปิดกล่องตอน ${when} จริง`); assert(head <= (when === 'walk' ? 1 : 0), `เปิดกล่องตอน ${when}: ยังโผล่แต่หัวอยู่ ${head * 20} ms`) } assert.deepStrictEqual(p.errors, []);
});

// ของเล่นในห้อง (v195 · เจ้าของเลือกแบบ ก 2026-11-30 หน้าเทียบ https://claude.ai/artifact/VcWxE7y5qcmitUwbaQgM8N): ลอยตัวเป็นพาราโบลา เวลาลอยตามความสูงจริง (T.airT)
test('แมวพิกเซล: ของเล่นในห้อง · วาดเฉพาะชิ้นที่มี · เล่นลูกบอล ไม้ตกแมว ขึ้นคอนโดตามหลักฟิสิกส์ · ท่ากระโดดขึ้นที่สูง (v195)', async (b, base) => {
  const p = await fresh(b, base);
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => { const T = PixelCat._t, { step, cat } = T, cv = document.createElement('canvas'), out = {};
    T.setRand(7); T.setJit(false); T.setBox(false); T.setNow(new Date('2026-11-22T10:00:00').getTime()); T.setPart('tw'); M.place = { at: 'room', got: [] };
    PixelCat.mount(cv, { place: 'room', coat: 'cream' });
    // ภาพ: คอนโดอยู่ในฉากหลัง (ทั้งสองโหมด) · ลูกบอลกับไม้ตกแมวขยับได้ จึงวาดทุกเฟรม ไม่อยู่ในภาพฉากหลัง
    const img = (list, tm = 'light') => { PixelCat.toys(list); return T.sceneBg(tm).toDataURL() };
    out.bgTower = ['light', 'dark'].map(tm => img(['tower'], tm) !== img([], tm)); out.bgBall = img(['ball', 'wand']) === img([]);
    // เลือกเล่นเฉพาะของที่มี
    const cnt = list => { PixelCat.toys(list); const n = {}; for (let i = 0; i < 3000; i++) { Object.assign(cat, { mode: 'sit', t: 0, dur: 0, x: 100, then: null, str: 0, on: null, ey: 0 }); T.decide(); n[cat.then] = (n[cat.then] || 0) + 1 } return n };
    out.none = cnt([]); out.all = cnt(['ball', 'wand', 'tower']);
    const sim = (ms, until) => { const L = []; for (let t = 0; t < ms; t += 10) { step(10); const [k, f] = T.catPose(); L.push({ t, m: cat.mode, k, f, x: cat.x, ey: cat.ey || 0 }); if (until && until()) break } return L };
    const air = (L, re) => L.filter(e => re.test(e.k)), dur = A => A.length ? (A[A.length - 1].t - A[0].t + 10) / 1000 : 0;
    // ลูกบอล: หมอบซุ่ม → ถีบ → ลอย (เท่าที่ฟิสิกส์บอก ไม่ค้าง) → ตะปบ ลูกบอลกลิ้งออกไปแล้วหยุดเอง
    PixelCat.toys(['ball']); T.BALL.x = 90; T.BALL.v = 0; Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 20, dir: 1, then: null, on: null, ey: 0 });
    T.toyGo('ball'); let bx0 = null; const LB = sim(30000, () => { if (cat.mode === 'play' && /^pin/.test(T.catPose()[0]) && bx0 == null) bx0 = T.BALL.x; return cat.mode === 'sit' && T.BALL.v === 0 && bx0 != null });
    const AB = LB.filter(e => /^pounce/.test(e.k) && e.f >= 2); // ท่ากระโจน: เฟรม 0–1 ถีบตัว เฟรม 2–5 ลอย
    out.ball = { seq: [...new Set(LB.filter(e => e.m === 'play').map(e => e.k.replace(/[RL]$/, '')))].join(' '), air: dur(AB), want: T.airT(85, 85, 80), peak: Math.max(...AB.map(e => e.ey)), atHit: bx0, end: T.BALL.x, v: T.BALL.v, ey: cat.ey };
    // ไม้ตกแมว: กระโจนขึ้นไปตะปบขนนก ขนนกถูกดึงลงแล้วแกว่ง
    PixelCat.toys(['wand']); Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 30, dir: 1, then: null, on: null, ey: 0 }); let pulled = 0;
    T.toyGo('wand'); const LW = sim(30000, () => { if (T.WAND.pull > .5) pulled = 1; return cat.mode === 'sit' && pulled });
    const AW = LW.filter(e => /^pounce/.test(e.k) && e.f >= 2); out.wand = { air: dur(AW), want: T.airT(85, 85, 76), pulled, amp: T.WAND.amp };
    // คอนโด: มองวัดระยะ → ย่อตัว → ถีบ → ลอยเป็นเส้นโค้ง (ท่ากระโดดขึ้นที่สูง) → ลงชั้นบนแล้วนั่ง
    PixelCat.toys(['tower']); Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 70, dir: 1, then: null, on: null, ey: 0 });
    T.toyGo('tower'); const LT = sim(30000, () => cat.on === 'tower' && cat.mode === 'sit'); const TO = T.TOY.tower, top = TO.b - TO.top;
    const AT = air(LT, /^leapUp/).filter(e => e.f > 0), up = AT.map(e => e.ey), pk = up.indexOf(Math.max(...up));
    out.tower = { air: dur(AT), want: T.airT(85, top, top - 5), frames: [...new Set(AT.map(e => e.f))].join(''), start: up[0], peak: Math.max(...up), land: cat.ey, rise: up.slice(0, pk + 1).every((v, i) => !i || v >= up[i - 1]), fall: up.slice(pk).every((v, i, a) => !i || v <= a[i - 1]), on: cat.on, body: cat.x + 24, cx: TO.cx, lift: 85 - top };
    // อยู่บนคอนโดแล้วแตะหัวได้
    const h = T.headAt(); out.tapZone = T.zoneAt(h.x, h.y + 5);
    // จะไปที่อื่น (เช่น เดินมาหา) ต้องกระโดดลงก่อน ไม่เดินกลางอากาศ
    T.goTo(120, 'sit'); const LD = sim(30000, () => cat.mode === 'walk' || (cat.mode === 'sit' && !cat.on)); const AD = LD.filter(e => e.m === 'play' && /^pounce/.test(e.k) && e.f >= 2);
    out.down = { walkAir: LD.some(e => (e.m === 'walk' || e.m === 'run') && e.ey > 0), air: dur(AD), want: T.airT(top, 85, top - 3), ey: cat.ey, on: cat.on };
    // ท่ากระโดดขึ้นที่สูง 6 เฟรม ทั้งสองทิศ: ช่วงลอย (เฟรม 1–5) ตัวเอียงขึ้นกว่าท่ากระโจนช่วงเดียวกัน (เฟรม 2–5) ทุกเฟรม · มุมแกนหลักของพิกเซลทั้งตัว (องศา บวก = หัวสูงกว่าก้นเมื่อหันไปทางนั้น)
    const ang = (k, f, d) => { const g = T.frame(k, f, 'light', 'cream', 'none'), P = []; g.forEach((row, y) => row.forEach((v, x) => { if (v) P.push([x, y]) })); const mx = P.reduce((a, q) => a + q[0], 0) / P.length, my = P.reduce((a, q) => a + q[1], 0) / P.length;
      let sxx = 0, syy = 0, sxy = 0; P.forEach(([x, y]) => { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my) }); return -d * .5 * Math.atan2(2 * sxy, sxx - syy) * 180 / Math.PI };
    out.pose = { keys: ['leapUpR', 'leapUpL'].every(k => T.KEYS.includes(k)), n: T.DUR.leapUpR.length, tilt: [['R', 1], ['L', -1]].flatMap(([D, d]) => [1, 2, 3, 4, 5].map(f => Math.round(ang('leapUp' + D, f, d) - ang('pounce' + D, 2 + Math.floor((f - 1) * .8), d)))) };
    PixelCat.toys([]); T.setPart(null); T.setBox(null); T.setNow(null); Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 52, then: null, on: null, ey: 0 }); return out });
  const near = (a, b, tol, m) => assert(Math.abs(a - b) <= tol, m + ' ' + a + ' vs ' + b);
  assert.deepStrictEqual(r.bgTower, [true, true], 'คอนโดในฉากหลังทั้งสองโหมด'); assert(r.bgBall, 'ลูกบอล/ไม้ตกแมวไม่อยู่ในภาพฉากหลัง');
  assert(!r.none.ball && !r.none.wand && !r.none.tower, 'ไม่มีของเล่นไม่เล่น ' + JSON.stringify(r.none));
  assert(r.all.ball > 60 && r.all.wand > 60 && r.all.tower > 60, 'มีของเล่นแล้วเลือกเล่นเองบางครั้ง ' + JSON.stringify(r.all));
  assert(/^crIn crouch pounce pin/.test(r.ball.seq), 'ลำดับเล่นลูกบอล: ย่อตัว หมอบซุ่ม กระโจน ตะปบ · ' + r.ball.seq);
  near(r.ball.air, r.ball.want, .03, 'ลูกบอล: เวลาลอยตามฟิสิกส์ (ไม่ค้างกลางอากาศ)'); assert(r.ball.want < .25, 'กระโจนสั้น ' + r.ball.want); near(r.ball.peak, 5, 1, 'ลูกบอล: ลอยสูงสุด');
  assert(r.ball.atHit === 90 && r.ball.end > 105 && r.ball.v === 0 && r.ball.ey === 0, 'ลูกบอลกลิ้งหลังโดนตะปบแล้วหยุดเอง ' + JSON.stringify(r.ball));
  near(r.wand.air, r.wand.want, .03, 'ไม้ตกแมว: เวลาลอย'); assert(r.wand.pulled && r.wand.amp > 0, 'ตะปบขนนกลงแล้วแกว่ง ' + JSON.stringify(r.wand));
  near(r.tower.air, r.tower.want, .04, 'คอนโด: เวลาลอยตามความสูงที่ขึ้น'); assert(r.tower.want > .3 && r.tower.want < .45, 'ราว 0.37 วิ ' + r.tower.want);
  assert(r.tower.rise && r.tower.fall && r.tower.start <= 4 && r.tower.peak >= r.tower.lift + 4, 'ลอยขึ้นเลยขอบแล้วลงเป็นเส้นโค้งเดียว ' + JSON.stringify(r.tower));
  assert.strictEqual(r.tower.frames, '12345', 'ช่วงลอยเล่นครบ: เอื้อม (เฟรม 1–2) ขาหน้าแตะขอบ เก็บขาหลัง');
  assert(r.tower.on === 'tower' && r.tower.land === r.tower.lift && Math.abs(r.tower.body - r.tower.cx) <= 5, 'นั่งบนชั้นบน ' + JSON.stringify(r.tower));
  assert.strictEqual(r.tapZone, 'head', 'แตะหัวแมวบนคอนโดได้');
  assert(!r.down.walkAir && r.down.ey === 0 && !r.down.on, 'กระโดดลงก่อนเดิน ' + JSON.stringify(r.down)); near(r.down.air, r.down.want, .04, 'กระโดดลง: เวลาลอย');
  assert(r.pose.keys && r.pose.n === 6 && r.pose.tilt.length === 10 && r.pose.tilt.every(a => a >= 15), 'ท่ากระโดดขึ้นที่สูง: ตัวเอียงขึ้น ' + JSON.stringify(r.pose));
  // ภาพจริงบนผืนผ้าใบ: แมวบนคอนโดอยู่สูงจากพื้น (เห็นตัวแมวแถว y 5–40 ตรงคอนโด)
  const px = await p.evaluate(async () => { const T = PixelCat._t, { cat } = T, TO = T.TOY.tower; T.setBox(false); T.setTod('day'); render(); PixelCat.toys(['tower']); const c2 = document.getElementById('petcv');
    const grab = async st => { Object.assign(cat, st, { tr: null, tk: null }); await new Promise(r => setTimeout(r, 250)); return [...c2.getContext('2d').getImageData(0, 0, 160, 90).data] };
    const onTop = await grab({ mode: 'sit', t: 0, dur: 1e9, x: TO.cx - 27, on: 'tower', ey: 85 - (TO.b - TO.top), then: null }), floor = await grab({ mode: 'sit', t: 0, dur: 1e9, x: 110, on: null, ey: 0, then: null });
    let d = 0; for (let y = 5; y < 40; y++) for (let x = 0; x < 40; x++) { const i = (y * 160 + x) * 4; if (onTop.slice(i, i + 3).join() !== floor.slice(i, i + 3).join()) d++ }
    PixelCat.toys([]); T.setBox(null); T.setTod(null); Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 52, on: null, ey: 0, tr: null, tk: null }); render(); return d });
  assert(px > 300, 'เห็นแมวบนคอนโด ' + px);
  // หลักฐาน: ห้องที่มีของเล่นครบ แมวนั่งบนคอนโด (ภาพหน้าจอจริง)
  await p.evaluate(() => { const T = PixelCat._t, TO = T.TOY.tower; T.setBox(false); T.setTod('day'); render(); PixelCat.toys(['ball', 'wand', 'tower']); Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: TO.cx - 27, on: 'tower', ey: 85 - (TO.b - TO.top), then: null, tr: null, tk: null }) });
  await p.waitForTimeout(300); await snap(p, 'toys-room-on-tower');
  await p.evaluate(() => { const T = PixelCat._t; PixelCat.toys([]); T.setBox(null); T.setTod(null); Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: 52, on: null, ey: 0, tr: null, tk: null }); render() });
  assert.deepStrictEqual(p.errors, []);
});

// ของแต่งบ้าน (v196 · เจ้าของเลือกแบบ ข 2026-11-30 หน้าเทียบ https://claude.ai/artifact/HdvMjg44mF2u3xt1o63tYK): พรม ต้นไม้ โปสเตอร์อยู่ในภาพฉากหลัง · ดารุมะบนพื้นโยกได้
// แมวหมอบเล็งแล้วยกเท้าแตะ (ท่าใหม่ bat) ดารุมะโยกกลับตั้งเองแบบตุ๊กตาล้มลุก: รอบละ 0.55 วิ แรงแกว่งลดลงจนนิ่งในราว 2 วิ · ลูกบอลกลิ้งไปชนก็โยก
test('แมวพิกเซล: ของแต่งบ้าน · วาดเฉพาะชิ้นที่มี · แมวยกเท้าแตะดารุมะ ดารุมะโยกกลับตั้งเองตามหลักฟิสิกส์ (v196)', async (b, base) => {
  const p = await fresh(b, base);
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => { const T = PixelCat._t, { step, cat } = T, cv = document.createElement('canvas'), out = {};
    T.setRand(11); T.setJit(false); T.setBox(false); T.setNow(new Date('2026-11-22T10:00:00').getTime()); T.setPart('tw'); M.place = { at: 'room', got: [] };
    PixelCat.mount(cv, { place: 'room', coat: 'cream' }); PixelCat.toys([]);
    out.api = typeof PixelCat.decor === 'function' && typeof T.decor === 'function';
    if (!out.api) return out;
    const img = (list, tm = 'light') => { PixelCat.decor(list); return T.sceneBg(tm).toDataURL() };
    out.bg = ['rug', 'plant', 'poster'].map(k => ['light', 'dark'].every(tm => img([k], tm) !== img([], tm)));
    out.bgDaruma = img(['daruma']) === img([]);
    // พรมอยู่ใต้แดด: พิกเซลกลางพรมต่างจากพื้นไม้เดิม
    const D = T.DEC, px = (list, x, y) => { PixelCat.decor(list); return [...T.sceneBg('light').getContext('2d').getImageData(x, y, 1, 1).data].join() };
    out.rugAt = px(['rug'], Math.round((D.rug.x0 + D.rug.x1) / 2), D.rug.y0 + 4) !== px([], Math.round((D.rug.x0 + D.rug.x1) / 2), D.rug.y0 + 4);
    const cnt = list => { PixelCat.decor(list); const n = {}; for (let i = 0; i < 3000; i++) { Object.assign(cat, { mode: 'sit', t: 0, dur: 0, x: 60, then: null, str: 0, on: null, ey: 0 }); T.decide(); n[cat.then] = (n[cat.then] || 0) + 1 } return n };
    out.none = cnt(['rug', 'plant', 'poster']); out.dar = cnt(['daruma']);
    // ท่ายกเท้าแตะ batR/batL 8 เฟรม: เฟรม 0–2 ยกเท้าหน้าพ้นพื้น · เฟรม 3–5 เหยียดเท้าไปข้างหน้าไกลกว่าเท้าหน้าของท่าหมอบ · เฟรม 6–7 เก็บเท้า (วัดจากชิ้นขาคู่หน้า เพราะจุดหน้าสุดของทั้งตัวคือหัว)
    const box = (q, d) => { let far = -1; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if (q.sdf(x + .5, y + .5) < 0) far = Math.max(far, d > 0 ? x : 47 - x); return { far, py: q.py }; };
    const paw = (k, f) => { const L = T.POSES[k](f).parts.filter(q => q.name === 'leg').map(q => box(q, /R$/.test(k) ? 1 : -1)); return { far: Math.max(...L.map(q => q.far)), up: Math.min(...L.map(q => q.py)) }; }; // ปลายเท้าที่ไกลสุด · กลางอุ้งเท้าที่ยกสูงสุด
    out.pose = { keys: ['batR', 'batL'].every(k => T.KEYS.includes(k)) };
    if (out.pose.keys) Object.assign(out.pose, { n: T.DUR.batR.length, ...Object.fromEntries(['R', 'L'].map(D => { const c0 = paw('crouch' + D, 0), P = T.DUR.batR.map((_, f) => paw('bat' + D, f)); return [D, { lift: Math.round(c0.up - P[2].up), reach: [3, 4, 5].map(f => P[f].far - c0.far), tip: P[3].far }]; })) });
    const sim = (ms, until) => { const L = []; for (let t = 0; t < ms; t += 10) { step(10); const [k, f] = T.catPose(); L.push({ t, m: cat.mode, k, f, x: cat.x, a: T.DARU.a }); if (until && until()) break } return L };
    // แตะดารุมะ: เดินไปหมอบเล็ง → ยกเท้า → แตะ (ดารุมะเริ่มโยกตอนเฟรมแตะ) → มองตาม → ดารุมะนิ่ง
    PixelCat.decor(['daruma']); T.DARU.a = 0; T.DARU.v = 0; Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 20, dir: 1, then: null, on: null, ey: 0 });
    T.daruGo(); const L = sim(40000, () => cat.mode === 'sit' && Math.abs(T.DARU.a) < .002 && Math.abs(T.DARU.v) < .01);
    const play = L.filter(e => e.m === 'play'), hit = L.findIndex(e => Math.abs(e.a) > .005);
    out.seq = [...new Set(play.map(e => e.k.replace(/[RL]$/, '')))].join(' ');
    out.hitPose = hit < 0 ? null : L[hit].k + L[hit].f;
    if (hit >= 0) { const A = L.slice(hit), peak = Math.max(...A.map(e => Math.abs(e.a))), Z = [];
      for (let i = 1; i < A.length; i++) if (Math.sign(A[i].a) !== Math.sign(A[i - 1].a) && A[i - 1].a !== 0) Z.push(A[i].t);
      const settle = A.findIndex((e, i) => A.slice(i).every(q => Math.abs(q.a) < .01));
      Object.assign(out, { peak, per: Z.length > 2 ? (Z[2] - Z[0]) / 1000 : 0, settle: settle < 0 ? 99 : (A[settle].t - A[0].t) / 1000, paw: L[hit].x + out.pose.R.tip, dx: T.DEC.daruma.x }) }
    out.end = { mode: cat.mode, a: T.DARU.a };
    // ลูกบอลกลิ้งไปชนดารุมะ: เด้งกลับก่อนถึงตัวดารุมะ และดารุมะโยก
    PixelCat.toys(['ball']); PixelCat.decor(['daruma']); T.DARU.a = 0; T.DARU.v = 0; T.BALL.x = 110; T.BALL.v = 34; let maxX = 0, maxA = 0;
    Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 0, then: null }); for (let t = 0; t < 4000; t += 10) { step(10); maxX = Math.max(maxX, T.BALL.x); maxA = Math.max(maxA, Math.abs(T.DARU.a)) }
    out.ball = { maxX, maxA, back: T.BALL.x < maxX, lim: T.DEC.daruma.x - 6 };
    PixelCat.toys([]); PixelCat.decor([]); T.setPart(null); T.setBox(null); T.setNow(null); Object.assign(cat, { mode: 'sit', t: 0, dur: 1e9, x: 52, then: null, on: null, ey: 0 }); return out });
  assert(r.api, 'มี PixelCat.decor() และ PixelCat._t.decor()');
  assert.deepStrictEqual(r.bg, [true, true, true], 'พรม ต้นไม้ โปสเตอร์ อยู่ในภาพฉากหลังทั้งสองโหมด'); assert(r.bgDaruma, 'ดารุมะขยับได้ ไม่อยู่ในภาพฉากหลัง'); assert(r.rugAt, 'พรมอยู่ตรงตำแหน่ง DEC.rug');
  assert(!r.none.daruma, 'ไม่มีดารุมะไม่ไปแตะ ' + JSON.stringify(r.none)); assert(r.dar.daruma > 40, 'มีดารุมะแล้วไปแตะเองบางครั้ง ' + JSON.stringify(r.dar));
  assert(r.pose.keys && r.pose.n === 8 && ['R', 'L'].every(D => r.pose[D].lift >= 6 && r.pose[D].reach.every(n => n >= 3)), 'ท่ายกเท้าแตะ: ยกเท้าพ้นพื้นแล้วเหยียดไปข้างหน้า ทั้งสองทิศ ' + JSON.stringify(r.pose));
  assert(/^crIn crouch bat/.test(r.seq), 'ลำดับ: หมอบเล็งแล้วยกเท้าแตะ ' + r.seq); assert.strictEqual(r.hitPose, 'batR3', 'ดารุมะเริ่มโยกตอนเฟรมแรกที่เหยียดเท้าแตะ');
  assert(Math.abs(r.paw - r.dx) <= 8, 'เท้าแตะถึงตัวดารุมะ ' + JSON.stringify(r));
  assert(r.peak > .2 && r.peak < .5, 'เอียงสุดราว 11–29 องศา ' + r.peak);
  assert(Math.abs(r.per - .55) <= .06, 'แกว่งรอบละ 0.55 วิ ' + r.per); assert(r.settle > 1.2 && r.settle < 2.8, 'นิ่งเองในราว 2 วิ ' + r.settle);
  assert(r.end.mode === 'sit' && Math.abs(r.end.a) < .01, 'จบแล้วนั่ง ดารุมะตั้งตรง ' + JSON.stringify(r.end));
  assert(r.ball.maxX <= r.ball.lim && r.ball.back && r.ball.maxA > .05, 'ลูกบอลชนดารุมะแล้วเด้งกลับ ดารุมะโยก ' + JSON.stringify(r.ball));
  // หลักฐาน: ห้องที่มีของแต่งครบ ดารุมะเอียงตอนแมวแตะ (ภาพหน้าจอจริง กลางวันและกลางคืน)
  for (const tod of ['day', 'night']) {
    await p.evaluate(tod => { const T = PixelCat._t; T.setBox(false); T.setTod(tod); render(); PixelCat.decor(['daruma', 'poster', 'plant', 'rug']); T.DARU.a = .3; T.DARU.v = 0; Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: 92, dir: 1, on: null, ey: 0, then: null, tr: null, tk: null }) }, tod);
    await p.waitForTimeout(300); await snap(p, 'decor-room-' + tod);
  }
  await p.evaluate(() => { const T = PixelCat._t; PixelCat.decor([]); T.DARU.a = 0; T.setBox(null); T.setTod(null); Object.assign(T.cat, { mode: 'sit', t: 0, dur: 1e9, x: 52, on: null, ey: 0, tr: null, tk: null }); render() });
  assert.deepStrictEqual(p.errors, []);
});

test('แมวพิกเซล: นาฬิกาชีวิตประจำตัว ตื่นเช้า/ปกติ/นอนดึก เลื่อนช่วงคึกและง่วง (v119)', async (b, base) => {
  const p = await fresh(b, base);
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => { const T = PixelCat._t, out = {};
    // คงที่ต่อสัตว์เลี้ยง (วันเกิด + นิสัย) · นิสัยเอนเอียง: พลังล้นตื่นเช้าบ่อย ขี้เซานอนดึกบ่อย · ทุกนิสัยมีครบสามแบบได้
    const dist = tr => { const c = { '-1': 0, 0: 0, 1: 0 }; for (let i = 0; i < 600; i++) { const d = new Date(2025, 0, 1 + i); c[pchrono({ trait: tr, rv: dstr(d) })]++ } return c };
    out.e = dist(0); out.s = dist(4); out.n = dist(6); out.same = pchrono({ trait: 3, rv: '2026-05-05' }) === pchrono({ trait: 3, rv: '2026-05-05' });
    // ช่วงของวันเลื่อน 2 ชม.: ตื่นเช้าง่วงตั้งแต่ 1 ทุ่ม คึกตอนตี 3 · นอนดึกยังคึกตอน 4 ทุ่ม ง่วงถึง 7 โมง
    const dp = (c, h) => { T.setChrono(c); return T.dayPart(h) };
    out.dp = [dp(0, 19), dp(-1, 19), dp(0, 3), dp(-1, 3), dp(0, 22), dp(1, 22), dp(0, 6), dp(1, 6), dp(1, 12), dp(-1, 10)]; T.setChrono(0);
    return out });
  assert(r.e['-1'] > r.e['1'] * 1.8 && r.s['1'] > r.s['-1'] * 2.5, 'นิสัยเอนเอียง ' + JSON.stringify([r.e, r.s]));
  assert([r.e, r.s, r.n].every(c => c['-1'] > 0 && c['0'] > 0 && c['1'] > 0) && r.n['0'] > 200, 'ครบสามแบบ ' + JSON.stringify(r.n)); assert(r.same);
  assert.deepStrictEqual(r.dp, ['tw', 'night', 'night', 'tw', 'night', 'tw', 'tw', 'night', 'day', 'noon'], 'ช่วงของวัน ' + r.dp);
  // บัตรโปรไฟล์แสดงนาฬิกาชีวิต
  await p.evaluate(() => goProf()); await p.waitForTimeout(150);
  const t = await p.locator('.idr', { hasText: 'นาฬิกาชีวิต' }).innerText(); assert(/ตื่นเช้า|ตามเวลาปกติ|นอนดึก/.test(t), 'แถวนาฬิกาชีวิต ' + t);
  assert.deepStrictEqual(p.errors, []);
});

// corrections-log "ตัวละครที่วาดใหม่ต้องใช้ทรงเดียวกับแมวพิกเซล … สัดส่วนสมจริง" ครบ 3 ครั้ง (B1 2026-12-04 · เจ้าของ: "หางมันดูเหมือนขาด"): ภาพแมวกว้าง/สูง 48 px
// รูปทรงของท่าเหมือนกันทุกลายขน (ลายต่างแค่สี) ท่าทั่วไปจึงตรวจด้วยลายครีม · ท่าถูกยกตรวจทุกลาย
// ท่าที่เส้นขอบของหางหรือก้นแตะขอบภาพพอดี (วิ่ง หมอบ ขด … อนุมัติพร้อมแมวรุ่นนุ่ม 2026-12-24) อยู่ในรายชื่อพร้อมขอบที่แตะ (L ซ้าย R ขวา T บน B ล่าง) · เนื้อตัวห้ามแตะขอบทุกท่า (ข้อ แมวรุ่นนุ่ม: ทุกท่าทุกเฟรมไม่ถูกขอบภาพตัด) · ท่าใหม่ห้ามชนขอบเลย · ท่าเดิมห้ามชนขอบเพิ่ม · ท่าถูกยก (hang ทุกมุมแกว่ง) และลงพื้น (land) ห้ามชนขอบ
test('แมวพิกเซล: ท่าใหม่ไม่ล้นกรอบ 48 px (หาง/เท้าถูกตัด) · ท่าเดิมไม่ชนขอบเพิ่ม · ท่าถูกยกและลงพื้นไม่ชนขอบทุกลายขน', async (b, base) => {
  const p = await fresh(b, base);
  const EDGE = { curl: 'R', gomen: 'R', flop: 'L', runR: 'L', runL: 'R', brkR: 'L', brkL: 'R', crInR: 'L', crInL: 'R', crouchR: 'L', crouchL: 'R', pounceR: 'L', pounceL: 'R', batR: 'L', batL: 'R', leapUpR: 'L', leapUpL: 'R' };
  const bad = await p.evaluate(EDGE => {
    const T = PixelCat._t, R = Math.PI / 180, out = [];
    const edges = (k, fs, cos = Object.keys(T.COATS), tms = ['light', 'dark']) => { const e = new Set(); for (const co of cos) for (const tm of tms) for (const f of fs) { let g; try { g = T.frame(k, f, tm, co, 'none') } catch { continue } if (!g) continue;
      g.forEach((row, y) => row.forEach((v, x) => { if (!v) return; if (x === 0) e.add('L'); if (x === 47) e.add('R'); if (y === 0) e.add('T'); if (y === 47) e.add('B') })) } return e; };
    for (const k of T.KEYS) { const ok = EDGE[k] || '', got = new Set([...edges(k, T.DUR[k].map((_, f) => f), ['cream'], ['light']), ...edges(k, [0, 1, 2, 3, 4, 5, 6, 7], ['cream'], ['dark'])]), extra = [...got].filter(c => !ok.includes(c)); if (extra.length) out.push(k + ' ชนขอบ ' + extra.join('')); for (const c of ok) if (!got.has(c)) out.push(k + ' ไม่แตะขอบ ' + c + ' แล้ว ลบออกจากรายชื่อ'); }
    for (const d of [-18, -9, 0, 9, 18]) for (const f of [0, 1]) for (const fold of [0, 1]) { const e = edges(T.hangKey(d * R, f, fold), [0]); if (e.size) out.push(`hang ${d}° f${f} fold${fold} ชนขอบ ${[...e].join('')}`); }
    const l = edges('land', [0, 1]); if (l.size) out.push('land ชนขอบ ' + [...l].join(''));
    return out;
  }, EDGE);
  assert.deepStrictEqual(bad, [], 'ท่าแมวล้นกรอบ (ส่วนที่เกินถูกตัด) · ถ้าท่าใหม่ตั้งใจให้ชนขอบ ให้เจ้าของอนุมัติก่อนเพิ่มในรายชื่อ EDGE');
  assert.deepStrictEqual(p.errors, []);
});
