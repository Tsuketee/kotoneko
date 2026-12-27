// e2e: สถานที่ แผนที่เมือง ฉากตามฤดูและกลางคืน · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, fs, path, ROOT, test, fresh, newPage, travel, home, FAKE_PACK, snap } = require('./harness');

test('สถานที่: เริ่มที่ห้อง ไปสวน/คาเฟ่ได้ทันที สถานีล็อกจนจำคำหมวดสถานที่ได้แม่น 10 คำ แล้วทบทวนคำหมวดของที่นั้นก่อน', async (b, base) => {
  const p = await fresh(b, base);
  let h = await home(p);
  assert(h.includes('ห้องอ่านหนังสือ'), 'เริ่มที่ห้อง');
  assert.strictEqual(await p.locator('.scgo:has-text("ไปเที่ยว") svg').count(), 1, 'ปุ่มตั๋ว "ไปเที่ยว" มีไอคอนตั๋ว');
  assert.strictEqual(await p.locator('.scn.px[data-place="room"] > canvas#petcv').count(), 1, 'แมวใช้ฉากพิกเซล');
  assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')).place), undefined, 'แค่เปิดหน้าแรกต้องไม่เขียนค่าสถานที่ (ไม่ให้ซิงก์ส่งรุ่นใหม่เปล่าๆ)');
  await p.locator('.scgo').click();
  const dlg = await p.locator('.cdl').innerText();
  assert(dlg.includes('สวนญี่ปุ่น') && dlg.includes('คาเฟ่') && dlg.includes('สถานี'), dlg);
  assert.strictEqual(await p.locator('.tmp[data-p="station"].tlk svg').count(), 1, 'ป้ายสถานีมีกุญแจ');
  await p.locator('.tmp[data-p="station"]').click();
  assert((await p.locator('.tmi').innerText()).includes('0/10 คำ'), 'กล่องข้อมูลบอกความคืบหน้าปลดล็อก');
  assert(await p.locator('.tmi .go').isDisabled(), 'สถานียังล็อก ไปไม่ได้');
  await p.locator('.tmp[data-p="garden"]').click();
  assert.strictEqual(await p.locator('.tmi').count(), 1, 'แตะป้ายใหม่ กล่องข้อมูลเปลี่ยนเป็นที่ใหม่ (มีกล่องเดียว)');
  await p.locator('.tmi .go').click(); await p.waitForSelector('.tmd.trip .tmv');
  // เดินทาง: ป้ายที่หมายเด่น แถบความคืบหน้าขยับ แผนที่ยังเปิดอยู่จนกว่าจะถึง · แตะเพื่อข้ามแล้วถึงทันที
  assert.strictEqual(await p.locator('.tmp.dest[data-p="garden"]').count(), 1); assert((await p.locator('.tmv').innerText()).includes('กำลังเดินไปสวนญี่ปุ่น'));
  await p.waitForTimeout(700); assert(parseFloat(await p.locator('.tmv .bar i').evaluate(e => e.style.width)) > 0, 'แถบเดินทางขยับ'); assert.strictEqual(await p.locator('.cov').count(), 1, 'ยังไม่ถึงต้องยังไม่ปิด');
  await p.locator('.tmd h2').click(); await p.waitForSelector('.tmv:has-text("ถึงสวนญี่ปุ่นแล้ว")'); await p.waitForSelector('.cov', { state: 'detached', timeout: 5000 });
  await p.waitForSelector('.toast:has-text("ถึงสวนญี่ปุ่นแล้ว")');
  assert.strictEqual(await p.locator('.scn[data-place="garden"]').count(), 1);
  assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')).place.at), 'garden', 'จำที่ที่เลือก');
  // จำคำหมวดสถานที่/ทิศทางได้แม่น 10 คำ → ปลดล็อกสถานีพร้อมข้อความเด้ง
  await p.evaluate(() => { const L = [...W, ...V].filter(x => ['สถานที่', 'ทิศทางและขนาด'].includes(x.c)).slice(0, 10), sw = {}, sv = {};
    L.forEach(x => { (W.includes(x) ? sw : sv)[x.k] = { b: 5, w: 0, d: Date.now() + 864e5 } }); localStorage.setItem('kw1', JSON.stringify(sw)); localStorage.setItem('kv1', JSON.stringify(sv)) });
  await home(p);
  await p.waitForSelector('.toast:has-text("ได้ตั๋วไปสถานีรถไฟแล้ว")');
  assert.deepStrictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')).place.got), ['station']);
  await p.locator('.scgo').click(); await p.locator('.tmp[data-p="station"]').click(); await travel(p, 'สถานี');
  h = await home(p); assert(h.includes('สถานีรถไฟ'), h.slice(0, 400)); assert((await p.evaluate(() => placeCats())).includes('สถานที่'), 'เรียนคำหมวดสถานที่ก่อน');
  // อยู่สถานี: ข้อที่ถึงเวลาทบทวนพร้อมกัน หมวดสถานที่ต้องขึ้นก่อน แม้ครบกำหนดทีหลัง
  const first = await p.evaluate(() => { const t = Date.now() - 1000, s = {}; const a = V.find(x => x.c === 'อาหารและของกิน'), b = V.find(x => x.c === 'สถานที่');
    s[a.k] = { b: 1, w: 0, d: t - 50000 }; s[b.k] = { b: 1, w: 0, d: t }; localStorage.setItem('kv1', JSON.stringify(s)); tab = 'learn'; nv('v'); cat = 'ทั้งหมด'; S = load(); return pick1().c });
  assert.strictEqual(first, 'สถานที่');
  await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('kn_meta')); st.place.at = 'room'; localStorage.setItem('kn_meta', JSON.stringify(st)); M = st });
  assert.strictEqual(await p.evaluate(() => pick1().c), 'อาหารและของกิน', 'อยู่ห้อง: ทบทวนตามกำหนดเดิม');
  assert.deepStrictEqual(p.errors, []);
});

test('แผนที่เมือง: ทุกที่มีตำแหน่ง/อาคาร/ฉาก วาดได้ทุกฤดูและเวลา ป้ายอยู่ในแผนที่ แปลงว่างขึ้น "เร็วๆ นี้" เลื่อนไปที่แมว ปิดแล้วหยุดวาด', async (b, base) => {
  const p = await fresh(b, base, { viewport: { width: 390, height: 760 } });
  await home(p);
  const r = await p.evaluate(() => { const out = { bad: [] }, T = TownMap;
    PLACES.forEach(q => { const m = q.map; if (!m || !T.SITE[q.id] || !PixelCat.places.includes(q.id)) out.bad.push(q.id); else [m.at, m.lb, m.cat].forEach(([x, y]) => { if (!(x >= 0 && x < T.W && y >= 0 && y < T.H)) out.bad.push(q.id + ':' + x + ',' + y) }) });
    // วาดได้ทุกฤดู ทุกช่วงเวลา และทุกเทศกาล (ภาพต่างกันตามฤดู/เวลา)
    const shot = (se, td, d) => { const c = document.createElement('canvas'); c.width = T.W; c.height = T.H; document.body.appendChild(c); const m = T.mount(c, { season: () => se, tod: () => td, date: () => new Date(d), here: 'room', locked: ['station'], places: PLACES, cat: { coat: 'cream' } }); m.stop(); m.redraw(); const u = c.toDataURL(); c.remove(); return u };
    const S = ['spring', 'summer', 'autumn', 'winter'].map(se => shot(se, 'day', '2026-10-10T12:00:00')); out.seasons = new Set(S).size;
    out.tods = new Set(['dawn', 'day', 'dusk', 'night'].map(td => shot('autumn', td, '2026-10-10T12:00:00'))).size;
    out.fest = ['2027-01-02', '2026-05-02', '2026-08-10', '2026-10-10'].map(d => T.festOf(new Date(d + 'T12:00:00')));
    ['2027-01-02', '2026-05-02', '2026-08-10'].forEach(d => shot('winter', 'night', d + 'T21:00:00'));
    // ถนนทุกเส้นจบที่ขอบแผนที่หรือแตะเส้นอื่น/ที่หมาย (ไม่จบกลางหญ้า)
    const P = T.paths, all = [P.RIVER, P.RAIL, P.MAIN, P.ONS, P.SHOT, P.WEST, P.HILL, P.SCH, P.RES1, P.RES2, P.RES3, ...P.LANES], edge = ([x, y]) => x <= 1 || x >= T.W - 1 || y <= 1 || y >= T.H - 1;
    const goal = [[29, 97], [90, 225], [146, 42], [68, 158], [52, 161], [62, 124], [126, 91]]; out.dead = []; // ที่หมาย: โทริอิ ประตูโรงเรียน ออนเซ็น ลานหน้าสถานี×2 ทางออกเหนือ ประตูสวน
    Object.entries(P).forEach(([k, v]) => (Array.isArray(v[0][0]) ? v : [v]).forEach((S, j) => { if (k === 'RIVER' || k === 'RAIL') return; [S[0], S[S.length - 1]].forEach(e => { const ok = edge(e) || goal.some(g => Math.hypot(e[0] - g[0], e[1] - g[1]) < 2) || all.some(o => o !== S && o.some(([x, y]) => Math.hypot(x - e[0], y - e[1]) < 3)); if (!ok) out.dead.push(k + j + ':' + e.map(Math.round)) }) }));
    out.xing = !!T.cross(P.RAIL, P.MAIN) && !!T.cross(P.RAIL, P.RIVER);
    // เดินทาง: ทุกคู่สถานที่มีทางเดินตามถนน (จุดห่างกันทีละ ≤1 px อยู่ในแผนที่ เริ่ม/จบที่จุดแมว) และไม่ไกลเกินเหตุ
    out.trip = []; PLACES.forEach(a => PLACES.forEach(z => { if (a === z) return; const r = T.trip(a, z); if (!r) return out.trip.push(a.id + '→' + z.id + ' ไม่มีทาง');
      const gap = r.slice(1).some((q, i) => Math.hypot(q[0] - r[i][0], q[1] - r[i][1]) > 1.01), off = r.some(([x, y]) => x < 0 || y < 0 || x >= T.W || y >= T.H), st = Math.hypot(r[0][0] - a.map.cat[0], r[0][1] - a.map.cat[1]) > .01 || Math.hypot(r[r.length - 1][0] - z.map.cat[0], r[r.length - 1][1] - z.map.cat[1]) > .01;
      if (gap || off || st || r.length > 400) out.trip.push(a.id + '→' + z.id + ':' + [gap, off, st, r.length]) }));
    return out });
  assert.deepStrictEqual(r.bad, [], 'ทุกที่ใน PLACES มี map อาคาร และฉาก');
  assert.strictEqual(r.seasons, 4); assert.strictEqual(r.tods, 4); assert.deepStrictEqual(r.fest, ['ny', 'koi', 'mat', '']);
  assert.deepStrictEqual(r.dead, [], 'ถนนจบกลางหญ้า ' + r.dead.join(' ')); assert(r.xing, 'มีทางข้ามรถไฟและสะพานรถไฟ'); assert.deepStrictEqual(r.trip, [], 'เส้นทางเดินทาง');
  // หน้าต่างจริง: ป้ายครบทุกที่ + แปลงว่าง 5 ป้ายอยู่ในแผนที่ · เปิดมาเลื่อนไปที่แมว (อยู่บ้าน = ด้านล่าง)
  await p.locator('.scgo').click(); await p.waitForSelector('.tmd canvas');
  const g = await p.evaluate(() => { const w = document.querySelector('.tmw'), c = document.querySelector('.tmc').getBoundingClientRect(), B = [...document.querySelectorAll('.tmp')].map(e => e.getBoundingClientRect());
    return { n: document.querySelectorAll('.tmp[data-p]').length, soon: document.querySelectorAll('.tmp.soon').length, inside: B.every(r => r.left >= c.left - .5 && r.right <= c.right + .5), hit: B.some((r, i) => B.some((q, j) => j > i && r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom)), top: w.scrollTop, max: w.scrollHeight - w.clientHeight, here: document.querySelector('.tmp.here').dataset.p } });
  assert.strictEqual(g.n, await p.evaluate(() => PLACES.length)); assert.strictEqual(g.soon, 3, 'แปลงว่าง 3 แปลง (s2 บนเขาเป็นออนเซ็น · s1 หน้าสถานีเป็นตลาดเช้าแล้ว)'); assert(g.inside, 'ป้ายล้นขอบแผนที่'); assert(!g.hit, 'ป้ายทับกัน'); assert.strictEqual(g.here, 'room');
  assert(g.max > 0 && g.top > g.max * .6, 'เปิดมาแล้วเลื่อนไปที่บ้าน ' + g.top + '/' + g.max);
  await p.locator('.tmp.soon').first().click({ timeout: 4000 }); assert((await p.locator('.tmi').innerText()).includes('เร็วๆ นี้'));
  await p.locator('.tmi [data-c]').click({ timeout: 4000 }); assert.strictEqual(await p.locator('.tmi').count(), 0);
  await p.locator('.tmp[data-p="room"]').click({ timeout: 4000 }); assert.strictEqual(await p.locator('.tmi .go').innerText(), 'อยู่ที่นี่แล้ว'); assert(await p.locator('.tmi .go').isDisabled());
  await p.locator('.tmi [data-c]').click({ timeout: 4000 }); await p.locator('.cdl button[data-x]').click({ timeout: 4000 }); assert.strictEqual(await p.locator('.cov').count(), 0, 'ปิดหน้าต่าง');
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของเจอ 2026-12-18 "ถนนในแผนที่บางเส้นยังขาดอยู่ มันยังดูไม่เชื่อมกันสักหน่อย"
test('แผนที่เมือง: ถนน รางรถไฟ คันนาที่ออกขอบเมืองต่อเข้าชานเมืองโดยไม่มีหญ้าคั่น · คันนาต่อกันทางด้านข้าง ไม่ใช่จุดแตะกันแค่มุม · ทุกฤดู', async (b, base) => {
  const p = await fresh(b, base, { viewport: { width: 390, height: 760 } });
  await home(p);
  const r = await p.evaluate(() => { const T = TownMap, out = { gap: [], diag: [] }, hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)).join(',');
    const ROAD = new Set(['#c9c4bb', '#a8a298', '#f4efe4', '#d9c9a6', '#b3aca0', '#9b7a5a', '#6f6a73'].map(hex)), LANE = hex('#d9c9a6');
    ['spring', 'summer', 'autumn', 'winter'].forEach(se => {
      const B = T.base(se, [], ''), O = T.outskirts(se), c = document.createElement('canvas'); c.width = T.WW; c.height = T.H; const g = c.getContext('2d'); g.drawImage(O.v, 0, 0); g.drawImage(B.v, T.EX, 0); g.drawImage(B.o, T.EX, 0);
      const D = g.getImageData(0, 0, T.WW, T.H).data, at = (x, y) => { const i = (y * T.WW + x) * 4; return D[i] + ',' + D[i + 1] + ',' + D[i + 2] }, is = (set, x, y) => x >= 0 && x < T.WW && y >= 0 && y < T.H && set(at(x, y));
      const road = (x, y) => is(v => ROAD.has(v), x, y), lane = (x, y) => is(v => v === LANE, x, y);
      // ทุกเส้นที่ปลายออกขอบซ้าย/ขวา: ตรงแถวที่เส้นข้ามขอบ ทั้งคอลัมน์สุดท้ายของเมืองและ 4 คอลัมน์ถัดออกไปในชานเมืองต้องเป็นทาง (±3 แถว)
      const P = T.paths; Object.entries({ RAIL: P.RAIL, MAIN: P.MAIN, ONS: P.ONS, SHOT: P.SHOT, WEST: P.WEST, HILL: P.HILL, SCH: P.SCH, RES1: P.RES1, RES2: P.RES2, RES3: P.RES3, ...Object.fromEntries(P.LANES.map((S, i) => ['LANE' + i, S])) }).forEach(([nm, S]) =>
        [S[0], S[S.length - 1]].forEach(e => { const d = e[0] <= 1 ? -1 : e[0] >= T.W - 1 ? 1 : 0; if (!d) return; const xe = d < 0 ? 0 : T.W - 1, q = S.reduce((a, b) => Math.abs(b[0] - xe) < Math.abs(a[0] - xe) ? b : a), y = Math.round(q[1]);
          for (let s = 0; s <= 4; s++) if (![-3, -2, -1, 0, 1, 2, 3].some(dy => road(T.EX + xe + d * s, y + dy))) { out.gap.push(`${se} ${nm} ขอบ${d < 0 ? 'ซ้าย' : 'ขวา'} y${y} ห่าง ${s} px`); break } }));
      // คันนา: สองจุดที่แตะกันทางทแยง ต้องมีจุดข้างกันเชื่อม (ไม่งั้นที่ขยาย 2–4 เท่าเห็นเป็นจุดประ)
      for (let y = 50; y < T.H - 1; y++) for (let x = 0; x < T.WW - 1; x++) { if (!lane(x, y)) continue;
        for (const dy of [-1, 1]) if (lane(x + 1, y + dy) && !lane(x + 1, y) && !lane(x, y + dy)) out.diag.push(`${se} ${x - T.EX},${y}`) } });
    out.gapN = out.gap.length; out.diagN = out.diag.length; out.gap = [...new Set(out.gap.map(s => s.replace(/ y\d+/, '')))].slice(0, 8); out.diag = out.diag.slice(0, 8); return out });
  assert.strictEqual(r.gapN, 0, 'ทางขาดที่ขอบเมืองกับชานเมือง ' + r.gap.join(' · '));
  assert.strictEqual(r.diagN, 0, 'คันนาแตะกันแค่มุม (เห็นเป็นจุดประ) ' + r.diag.join(' · '));
  assert.deepStrictEqual(p.errors, []);
});

// เจ้าของขอ 2026-12-18 "อยากให้แผนที่มีชีวิตชีวาด้วย แต่อย่าลืมเรื่องความสวยงาม" (หน้าเทียบรอบสอง https://claude.ai/artifact/Uao5PHXiTGZiT3JDemE9HA)
test('แผนที่มีชีวิตชีวา: นาเปลี่ยนตามรอบปลูกข้าวรายเดือน (ไถ → ขังน้ำ → เขียว → ทอง → ราวตากข้าว) ทั้งในเมืองและชานเมือง · ต้นพลับ ต.ค.–ธ.ค. · ธงกีฬาสี ต.ค. · หิ่งห้อยริมแม่น้ำคืน มิ.ย. · ไอน้ำออนเซ็นลอย', async (b, base) => {
  const p = await fresh(b, base, { viewport: { width: 390, height: 760 } });
  await home(p);
  const r = await p.evaluate(() => { const T = TownMap, out = {}, same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (!same(a.slice(i, i + 3), b.slice(i, i + 3))) n++; return n };
    const reg = (cv, x, y, w, h) => cv.getContext('2d').getImageData(x, y, w, h).data, count = (D, hex) => { const t = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); let n = 0; for (let i = 0; i < D.length; i += 4) if (same(D.slice(i, i + 3), t)) n++; return n };
    const months = [['spring', 4], ['spring', 5], ['summer', 7], ['autumn', 9], ['autumn', 10]];
    const P = months.map(([se, m]) => reg(T.base(se, [], '', m).v, 62, 62, 44, 38)), O = months.map(([se, m]) => reg(T.outskirts(se, m).v, 2, 104, 60, 36));
    out.stages = P.slice(1).map((a, i) => diff(a, P[i])); out.outs = O.slice(1).map((a, i) => diff(a, O[i]));
    const all = (se, m) => reg(T.base(se, [], '', m).v, 0, 0, T.W, T.H);
    out.kaki = [count(all('autumn', 10), '#ef8a3b'), count(all('autumn', 9), '#ef8a3b')];
    out.flags = diff(reg(T.base('autumn', [], '', 10).v, 50, 220, 35, 5), reg(T.base('autumn', [], '', 11).v, 50, 220, 35, 5));
    const shot = (d, td) => { const c = document.createElement('canvas'); c.width = T.W; c.height = T.H; document.body.appendChild(c); const m = T.mount(c, { season: () => PixelCat.seasonOf(new Date(d).getTime()), tod: () => td, date: () => new Date(d), here: 'room', locked: [], places: PLACES, cat: null }); m.stop(); m.redraw(); const D = reg(c, 0, 0, T.W, T.H); c.remove(); return D };
    out.fire = [count(shot('2026-06-20T21:00:00', 'night'), '#f4ffc8'), count(shot('2026-06-20T12:00:00', 'day'), '#f4ffc8'), count(shot('2026-09-20T21:00:00', 'night'), '#f4ffc8')];
    const day = shot('2026-05-12T12:00:00', 'day'), B = T.base('spring', [], '', 5).v.getContext('2d').getImageData(0, 0, T.W, T.H).data; let steam = 0;
    for (let y = 12; y < 32; y++) for (let x = 136; x < 158; x++) { const i = (y * T.W + x) * 4; if (!same(day.slice(i, i + 3), B.slice(i, i + 3)) && day[i] > 200 && day[i + 1] > 200 && day[i + 2] > 200) steam++ } out.steam = steam;
    return out });
  assert(r.stages.every(n => n > 200), 'นาในเมืองเปลี่ยนทุกขั้น (เม.ย. → พ.ค. → ก.ค. → ก.ย. → ต.ค.) ' + JSON.stringify(r.stages));
  assert(r.outs.every(n => n > 200), 'นาชานเมืองเปลี่ยนตามเดียวกัน ' + JSON.stringify(r.outs));
  assert(r.kaki[0] >= 12 && r.kaki[1] === 0, 'ต้นพลับข้างบ้านชาวนา ต.ค. มี ก.ย. ไม่มี ' + JSON.stringify(r.kaki));
  assert(r.flags > 10, 'ธงกีฬาสีรอบสนามโรงเรียนเฉพาะ ต.ค. ' + r.flags);
  assert(r.fire[0] >= 6 && r.fire[1] === 0 && r.fire[2] === 0, 'หิ่งห้อยริมแม่น้ำเฉพาะคืนเดือน มิ.ย. ' + JSON.stringify(r.fire));
  assert(r.steam >= 8, 'ไอน้ำออนเซ็นลอยเหนือเขา ' + r.steam);
  assert.deepStrictEqual(p.errors, []);
});

test('สถานที่: ทุกฉากใช้สีจาก token (มีครบทั้งโหมดสว่างและมืด) และประโยคประจำที่ใช้เฉพาะคันจิ N5', async () => {
  const css = fs.readFileSync(path.join(ROOT, 'css/style.css'), 'utf8'), js = fs.readFileSync(path.join(ROOT, 'js/data/places.js'), 'utf8');
  const used = new Set([...js.matchAll(/\bf-([a-z]-[a-z0-9]+)/g)].map(m => m[1]));
  [...new Set([...js.matchAll(/\b(s-[a-z]-[a-z0-9]+)/g)].map(m => m[1]))].forEach(c => assert(css.includes('.' + c + '{'), 'ไม่มีสไตล์เส้น ' + c));
  const blk = re => (css.match(re) || ['', ''])[1];
  const lt = blk(/ฉากสถานที่[\s\S]*?\n:root\{([^}]*)\}/), dk = blk(/ฉากสถานที่[\s\S]*?:root\[data-theme="dark"\]\{([^}]*)\}/);
  used.forEach(t => { assert(lt.includes('--' + t + ':'), 'ไม่มีสีโหมดสว่าง ' + t); assert(dk.includes('--' + t + ':'), 'ไม่มีสีโหมดมืด ' + t) });
  [lt, dk].forEach(B => { const m = B.match(/[^;{\s]--[a-z]+-[a-z0-9]+:/); assert(!m, 'ลืม ; ก่อน token (token ถัดไปจะใช้ไม่ได้ทั้งตัว): ' + (m && m[0])) }); // v120 เคยต่อ token ท้าย --sc-gop:.22 ที่ไม่มี ; แล้วสีทั้งฉากหาย
  assert(!/(fill|stroke)="#/.test(js), 'ห้ามใส่สีตรงๆ ในฉาก ต้องใช้ class/token');
  const ctx = {}; new Function('ctx', js.replace(/^const (\w+)/gm, 'ctx.$1') )(ctx);
  const k5 = fs.readFileSync(path.join(ROOT, 'js/data/kanji-n5.js'), 'utf8');
  Object.values(ctx.PLACE_LINES).flat().forEach(l => [...l.replace(/\{([^|}]*)\|[^}]*\}/g, '$1')].filter(c => /\p{Script=Han}/u.test(c)).forEach(c => assert(new RegExp('^' + c + ',', 'm').test(k5), 'คันจิเกิน N5 ในประโยคประจำที่: ' + c)));
  ctx.PLACES.forEach(p => { assert(p.free || (p.unlock && p.unlock.n > 0), p.id); assert(p.pet.length === 2) });
});

test('สถานที่ใหม่ v120: ร้านสะดวกซื้อ ห้องเรียน ศาลเจ้า ปลดล็อกด้วยคำหมวดของตัวเอง · ฉากพิกเซลมีของขยับ · แมวระวังตัวในร้านกับห้องเรียน', async (b, base) => {
  const p = await fresh(b, base);
  await home(p); await p.locator('.scgo').click();
  const dlg = await p.locator('.cdl').innerText();
  for (const [id, n] of [['konbini', 'ร้านสะดวกซื้อ'], ['classroom', 'ห้องเรียน'], ['shrine', 'ศาลเจ้า']]) { assert(dlg.includes(n), n); assert.strictEqual(await p.locator(`.tmp[data-p="${id}"].tlk`).count(), 1, n + ' ยังล็อก') }
  await p.locator('.cdl button[data-x]').click();
  // จำคำหมวดของใช้ได้แม่น 10 คำ → ได้ตั๋วร้านสะดวกซื้ออย่างเดียว
  await p.evaluate(() => { const L = [...W, ...V].filter(x => x.c === 'ของใช้').slice(0, 10), sw = {}, sv = {}; L.forEach(x => { (W.includes(x) ? sw : sv)[x.k] = { b: 5, w: 0, d: Date.now() + 864e5 } }); localStorage.setItem('kw1', JSON.stringify(sw)); localStorage.setItem('kv1', JSON.stringify(sv)) });
  await home(p); await p.waitForSelector('.toast:has-text("ได้ตั๋วไปร้านสะดวกซื้อแล้ว")');
  assert.deepStrictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')).place.got), ['konbini']);
  await p.locator('.scgo').click(); await p.locator('.tmp[data-p="konbini"]').click(); await travel(p, 'ร้านสะดวกซื้อ');
  const h = await home(p); assert(h.includes('ร้านสะดวกซื้อ'), h.slice(0, 300)); assert((await p.evaluate(() => placeCats())).includes('ของใช้'), 'เรียนคำหมวดของใช้ก่อน');
  assert.strictEqual(await p.locator('.scn.px[data-place="konbini"] > canvas#petcv').count(), 1);
  // ของขยับในฉาก (ไอโอเด้ง ป้ายแกว่ง · ม่านไหว นาฬิกา · เชือกกระดิ่ง แผ่นเอมะ) เปลี่ยนตามเวลา · ปิดแอนิเมชันแล้วนิ่ง · ช่วงปรับตัว: ร้าน/ห้องเรียนระวังตัว ศาลเจ้าไม่
  const r = await p.evaluate(() => { const T = PixelCat._t, cv = document.createElement('canvas'), out = {};
    for (const pl of ['konbini', 'classroom', 'shrine']) { PixelCat.mount(cv, { place: pl, coat: 'cream' }); const s = T.scenes[pl], N = PixelWorld.scenes[pl];
      const shot = (ms, P) => { const c = document.createElement('canvas'); c.width = 160; c.height = 90; const x = c.getContext('2d'), A = { ms, d: new Date(ms), P, td: 'day', se: T.season(ms), moon: null, snow: false }; A.ev = N.ev ? N.ev(A) : ''; PixelWorld.setView(0, 0, 0); N.back(x, A); N.front(x, A); return c.toDataURL() };
      const t0 = new Date('2026-07-10T10:00:00').getTime(); out[pl] = [shot(t0, true) !== shot(t0 + 700, true), shot(t0, false) === shot(t0 + 700, false), s.bed === null, s.poi.length >= 4];
      T.setFam(1, 0); out[pl].push(T.wary() > .5) }
    T.setFam(99, 0); M.place = { at: 'room', got: [] }; render(); return out });
  assert.deepStrictEqual(r.konbini, [true, true, true, true, true]); assert.deepStrictEqual(r.classroom, [true, true, true, true, true]); assert.deepStrictEqual(r.shrine, [true, true, true, true, false]);
  assert.deepStrictEqual(p.errors, []);
});

test('ฉากตามฤดู: ซากุระ เมเปิลเขียว เมเปิลแดง กิ่งโล่งหิมะ · ของตกตามฤดู · หิมะตกบางวัน · หน้าต่างคาเฟ่มีเมฆ', async (b, base) => {
  const p = await fresh(b, base);
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => { const T = PixelCat._t, cv = document.createElement('canvas'), at = s => new Date(s).getTime(), out = {};
    // ฤดูตามญี่ปุ่นจริง (เจ้าของเลือก 2026-11-20): มี.ค.–พ.ค. ใบไม้ผลิ · มิ.ย.–ส.ค. ร้อน · ก.ย.–พ.ย. ใบไม้ร่วง · ธ.ค.–ก.พ. หนาว
    out.map = ['2026-03-01', '2026-05-31', '2026-06-01', '2026-08-31', '2026-09-01', '2026-11-30', '2026-12-01', '2027-02-28'].map(d => T.season(at(d + 'T12:00:00')));
    const img = (pl, se, tm = 'light', fg) => { T.setSeason(se); PixelCat.mount(cv, { place: pl, coat: 'cream' }); return (fg ? T.sceneFg(tm) : T.sceneBg(tm)).toDataURL() };
    T.setNow(at('2026-11-20T10:00:00'));
    for (const pl of Object.keys(T.scenes)) { const I = ['spring', 'summer', 'autumn', 'winter'].map(se => img(pl, se)); out[pl] = I; out[pl + 'N'] = img(pl, 'winter', 'dark') !== img(pl, 'summer', 'dark') }
    out.places = Object.keys(T.scenes);
    out.gfg = img('garden', 'winter', 'light', 1) !== img('garden', 'summer', 'light', 1);
    // ผีเสื้อไม่มีหน้าหนาว (จึงไม่มีซุ่ม) · มีในฤดูอื่นตอนกลางวัน
    const A = (se, td = 'day') => ({ ms: { spring: at('2026-04-10T10:00:00'), summer: at('2026-07-10T10:00:00'), autumn: at('2026-10-10T10:00:00'), winter: at('2027-01-10T10:00:00') }[se], P: true, td, sk: td === 'night' ? 'dark' : 'light', t: 0 });
    T.setSeason(null); out.bfly = ['spring', 'summer', 'autumn', 'winter'].map(se => !!T.bflyAt(A(se)));
    // ของตก: นับพิกเซลที่วาด (ใบไม้ผลิ ใบไม้ร่วง หนาว มี · ร้อนไม่มี · ปิดแอนิเมชันไม่มี)
    const n = (se, P = true, ms) => { const c = document.createElement('canvas'); c.width = 160; c.height = 90; const x = c.getContext('2d'); T.fall(x, { ...A(se), P, ...(ms ? { ms } : {}) }, se, [0, 0, 160, 90], 20); const d = x.getImageData(0, 0, 160, 90).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) k++; return k };
    T.setSnow(true); out.fall = ['spring', 'summer', 'autumn', 'winter'].map(se => n(se)); out.fallOff = n('winter', false); T.setSnow(null);
    // v114 หิมะตกเฉพาะบางวัน: นับวันที่ตกตลอดหน้าหนาว · วันไม่ตกไม่มีหิมะตก (แต่ใบไม้ผลิ/ใบไม้ร่วงยังตกทุกวัน) · วันเดียวกันได้ผลเดิมทุกเวลา
    const days = []; for (let d = at('2026-12-01T12:00:00'); d < at('2027-03-01T00:00:00'); d += 864e5) days.push(d);
    const sd = days.filter(d => T.snowDay(d)); out.snowN = [sd.length, days.length];
    out.noSnow = days.filter(d => !T.snowDay(d)).slice(0, 3).map(d => n('winter', true, d)); out.yesSnow = sd.slice(0, 3).map(d => n('winter', true, d));
    out.sameDay = days.every(d => T.snowDay(d) === T.snowDay(d - 5 * 36e5) && T.snowDay(d) === T.snowDay(d + 11 * 36e5));
    out.notWinter = [at('2026-07-10T10:00:00'), at('2026-10-10T10:00:00')].map(d => T.snowDay(d));
    // ห้อง: เปิดอนิเมชัน (ม่าน ฝุ่นในแดด ลูกตุ้ม) วาดใหม่ไม่เกินราว 11 ครั้งต่อวินาที · ปิดอนิเมชันวาดใหม่นาทีละครั้ง (เข็มนาฬิกา)
    const tk = (d, P) => T.scenes.room.tick({ ms: d, d: new Date(d), P, t: 0, td: 'day', sk: 'light' }), cnt = (P, ms) => new Set(Array.from({ length: 200 }, (_, i) => tk(days[0] + i * ms / 200, P))).size; out.tick = [cnt(true, 1000), cnt(false, 59000), cnt(false, 180000)];
    // หน้าต่างคาเฟ่กลางวันมีเมฆ (v109 แก้บั๊ก v104: คอมเมนต์ทับ else ทำให้เมฆหาย)
    T.setSeason('autumn'); PixelCat.mount(cv, { place: 'cafe', coat: 'cream' }); const d = T.sceneBg('light').getContext('2d').getImageData(5, 16, 36, 7).data;
    out.cloud = 0; for (let i = 0; i < d.length; i += 4) if (Math.min(d[i], d[i + 1], d[i + 2]) > 244) out.cloud++;
    T.setSeason(null); T.setNow(null); M.place = { at: 'room', got: [] }; render(); return out });
  assert.deepStrictEqual(r.map, ['spring', 'spring', 'summer', 'summer', 'autumn', 'autumn', 'winter', 'winter'], 'แบ่งฤดู');
  assert.strictEqual(r.places.length, 10, 'ฉาก ' + r.places + ' (โตเกียว = ทริปไปกลับในวัน)'); for (const pl of r.places) { assert.notStrictEqual(r[pl][1], r[pl][3], 'หนาวต่างจากร้อน ' + pl); assert(r[pl + 'N'], 'กลางคืนหนาวต่างจากร้อน ' + pl) }
  for (const pl of ['classroom', 'shrine', 'konbini']) assert.strictEqual(new Set(r[pl]).size, 4, 'ต่างกันทั้ง 4 ฤดู ' + pl);
  assert.strictEqual(new Set(r.garden).size, 4, 'สวนต่างกันทั้ง 4 ฤดู'); assert.notStrictEqual(r.room[0], r.room[1], 'ห้อง: ใบไม้ผลิมีต้นซากุระบนเนิน');
  assert(r.gfg, 'พุ่มอาซาเลียตามฤดู');
  assert.deepStrictEqual(r.bfly, [true, true, true, false], 'ผีเสื้อ ' + r.bfly);
  assert(r.fall[0] > 0 && r.fall[1] === 0 && r.fall[2] > 0 && r.fall[3] > 0 && r.fallOff === 0, 'ของตก ' + JSON.stringify([r.fall, r.fallOff]));
  assert(r.cloud > 10, 'หน้าต่างคาเฟ่มีเมฆ ' + r.cloud);
  assert(r.snowN[0] > r.snowN[1] * .25 && r.snowN[0] < r.snowN[1] * .65, 'หิมะตกบางวัน ' + r.snowN);
  assert(r.noSnow.length === 3 && r.noSnow.every(x => x === 0) && r.yesSnow.every(x => x > 0), 'วันไม่ตกไม่มีหิมะ ' + JSON.stringify([r.noSnow, r.yesSnow]));
  assert(r.sameDay, 'ทั้งวันตกหรือไม่ตกเหมือนกัน'); assert.deepStrictEqual(r.notWinter, [false, false], 'นอกหน้าหนาวไม่มีวันหิมะ');
  assert(r.tick[0] >= 8 && r.tick[0] <= 13 && r.tick[1] === 1 && r.tick[2] === 3, 'จำนวนครั้งที่ห้องวาดใหม่ [1 วิ เปิดอนิเมชัน, 59 วิ ปิด, 3 นาที ปิด] ' + r.tick);
  assert.deepStrictEqual(p.errors, []);
});

test('ฉากกลางคืน: พระจันทร์เฟสและเวลาขึ้นตกตามโลกจริง · ทิศเสี้ยวตามเขตเวลา', async (b, base) => {
  const p = await fresh(b, base);
  await p.waitForTimeout(200);
  // เฟสเทียบวันจริง (เวลาท้องถิ่นของเครื่อง เหมือนในแอป): เต็มดวง 24 พ.ย. 2026 · ดับ 9 ธ.ค. 2026 · ครึ่งดวงข้างขึ้น 17 ธ.ค. · ครึ่งดวงข้างแรม 1 ธ.ค.
  const ph = await p.evaluate(() => { const { moonAt, moonIdx } = PixelCat._t, at = s => moonAt(new Date(s).getTime());
    return { full: at('2026-11-24T21:00:00'), nw: at('2026-12-09T21:00:00'), q1: at('2026-12-17T21:00:00'), q3: at('2026-12-01T21:00:00'),
      idx: [0, .07, .15, .25, .33, .42, .5, .58, .67, .75, .85, .93, .99].map(moonIdx) } });
  assert(Math.abs(ph.full.p - .5) < .04 && ph.full.lit > .98, 'เต็มดวง ' + JSON.stringify(ph.full));
  assert(ph.nw.p < .04 || ph.nw.p > .96, 'จันทร์ดับ ' + JSON.stringify(ph.nw));
  assert(Math.abs(ph.q1.p - .25) < .05 && Math.abs(ph.q3.p - .75) < .05, 'ครึ่งดวง ' + JSON.stringify([ph.q1.p, ph.q3.p]));
  assert.deepStrictEqual(ph.idx, [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 0], 'ลำดับภาพเฟส');
  // ขึ้น-ตก: เต็มดวงอยู่บนฟ้าตอนเที่ยงคืน ไม่อยู่ตอนเที่ยงวัน · ข้างขึ้นครึ่งดวงเห็นหัวค่ำ ตกราวเที่ยงคืน · ข้างแรมครึ่งดวงขึ้นราวเที่ยงคืน
  const up = await p.evaluate(() => { const { moonAt } = PixelCat._t, u = s => moonAt(new Date(s).getTime()).up;
    return [u('2026-11-24T23:30:00'), u('2026-11-24T12:00:00'), u('2026-12-17T20:00:00'), u('2026-12-18T02:30:00'), u('2026-12-01T21:00:00'), u('2026-12-02T04:00:00')] });
  assert.deepStrictEqual(up, [true, false, true, false, false, true], 'ขึ้น-ตก ' + up);
  // v105 ทิศด้านสว่าง (ละติจูดกรุงเทพฯ): เสี้ยวหัวค่ำ/เสี้ยวก่อนรุ่งหงายเป็นเรือ (ด้านสว่างหันลง k 1–3) · ครึ่งดวงข้างขึ้นตอนอยู่กลางฟ้าหัวค่ำ ด้านสว่างหันขวา (ตะวันตก k 7/0/1)
  // ภาพเรือ: เสี้ยวบางหันลง ครึ่งล่างของดวงสว่างกว่าครึ่งบน · แสงจันทร์บนพื้น: เต็มดวงสว่างกว่าเสี้ยว จันทร์ดับ/ยังไม่ขึ้นไม่มีแสง
  const tl = await p.evaluate(() => { const { moonAt, moonGlow } = PixelCat._t, half = m => { const c = document.createElement('canvas'); c.width = c.height = 80; const g = c.getContext('2d'); PixelWorld.moon(g, 40, 40, 5.5, m); const d = g.getImageData(0, 0, 80, 80).data, o = [0, 0]; for (let y = 34; y < 46; y++) for (let x = 34; x < 46; x++) { const i = (y * 80 + x) * 4; if (Math.hypot(x + .5 - 40, y + .5 - 40) <= 5.5 && d[i + 3] > 200 && d[i] > 200) o[y < 40 ? 0 : 1]++ } return o }, k = s => moonAt(new Date(s).getTime()).k, g = s => moonGlow(new Date(s).getTime());
    return { eve: ['2026-12-12T19:00:00', '2026-12-13T19:30:00', '2026-12-14T20:00:00', '2026-06-20T19:30:00', '2026-03-22T19:30:00'].map(k), morn: ['2026-12-06T05:00:00', '2026-12-07T05:30:00'].map(k), q1: k('2026-12-17T18:30:00'),
      boat: half({ lit: .14, k: 2 }), full5: half({ lit: 1, k: 2 }), full: g('2026-11-24T23:30:00'), cres: g('2026-12-13T19:30:00'), nw: g('2026-12-09T12:00:00'), down: g('2026-11-24T12:00:00') } });
  assert(tl.eve.concat(tl.morn).every(k => k >= 1 && k <= 3), 'เสี้ยวหงายเป็นเรือ ' + JSON.stringify(tl));
  assert([7, 0, 1].includes(tl.q1), 'ครึ่งดวงหัวค่ำ ' + tl.q1);
  assert(tl.boat[1] >= 5 && tl.boat[0] <= tl.boat[1] * .4 && Math.abs(tl.full5[0] - tl.full5[1]) <= 6 && tl.full5[0] > 30, 'ภาพเรือ [จุดสว่างครึ่งบน, ครึ่งล่าง] เสี้ยว/เต็มดวง ' + JSON.stringify([tl.boat, tl.full5]));
  // v115 ละติจูดตามเขตเวลาเครื่อง: ญี่ปุ่น/ไทย/ออสเตรเลียได้ละติจูดของตัวเอง ไม่รู้จัก = 14°N · ยิ่งไกลเส้นศูนย์สูตรเสี้ยวหัวค่ำยิ่งเอียงตะแคง (ลอนดอนฤดูใบไม้ร่วงนอนข้าง k 0)
  // ซีกโลกใต้: ฉากยังขึ้นซ้ายตกขวา จึงเป็นภาพสะท้อนของฟ้าจริง เสี้ยวหัวค่ำยังหันลง (k 1–3) ไม่กลับหัว
  const la = await p.evaluate(() => { const T = PixelCat._t, ev = ['2026-12-13T19:30:00', '2026-06-20T19:30:00', '2026-03-22T19:30:00', '2026-09-15T19:30:00'], o = { def: T.lat() };
    for (const L of [13.75, 51.5, -33.9]) { T.setLat(L); o[L] = ev.map(d => T.moonAt(new Date(d).getTime()).k) } T.setLat(o.def);
    o.map = ['Asia/Tokyo', 'Asia/Bangkok', 'Australia/Sydney', 'Europe/Oslo', 'Etc/UTC', undefined].map(T.latOf); return o });
  assert.deepStrictEqual(la.map, [35.7, 13.75, -33.9, 50, 14, 14], 'ละติจูดตามเขตเวลา');
  // ดวงอาทิตย์ตกทางขวาของฉาก เสี้ยวหัวค่ำจึงหันด้านสว่างไปขวา/ลง (k 0–2) ทั้งสองซีกโลก (ไม่สะท้อนซีกโลกใต้จะได้ k 3 หันซ้าย)
  assert(la['13.75'].every(k => k >= 1 && k <= 2) && la['-33.9'].every(k => k >= 0 && k <= 2), 'เสี้ยวหัวค่ำไทย/ซีกโลกใต้ ' + JSON.stringify(la));
  assert(la['51.5'].every(k => k === 0 || k === 1) && la['51.5'].includes(0) && la['51.5'].join() !== la['13.75'].join(), 'ลอนดอนเสี้ยวตะแคง ' + JSON.stringify(la));
  assert(tl.full && tl.cres && tl.full.al > tl.cres.al * 2 && tl.nw === null && tl.down === null, 'แสงจันทร์บนพื้น ' + JSON.stringify([tl.full, tl.cres, tl.nw, tl.down]));
  // วาดในทุกสถานที่: ฉากกลางคืนตอนพระจันทร์ขึ้นต่างจากตอนจันทร์ดับ · เปลี่ยนเฟสแล้วชั้นภาพแคชใหม่ (ไม่ค้างดวงเก่า) · กลางวันไม่มีพระจันทร์
  const draw = await p.evaluate(() => { const T = PixelCat._t, cv = document.createElement('canvas'), out = {};
    const img = (pl, s) => { T.setNow(new Date(s).getTime()); PixelCat.mount(cv, { place: pl, coat: 'cream' }); return T.sceneBg('dark').toDataURL() };
    const scenes = { room: ['2026-11-24T23:00:00', '2026-12-17T19:30:00'], garden: ['2026-11-25T00:00:00', '2026-12-17T19:30:00'], cafe: ['2026-11-25T00:00:00', '2026-12-14T19:30:00'], station: ['2026-11-25T00:00:00', '2026-12-17T19:30:00'], konbini: ['2026-11-25T00:00:00', '2026-12-17T19:30:00'], classroom: ['2026-11-25T00:00:00', '2026-12-17T19:30:00'], shrine: ['2026-11-25T00:00:00', '2026-12-17T19:30:00'] };
    T.setTod('night');
    for (const [pl, [a, c]] of Object.entries(scenes)) { const none = img(pl, '2026-12-09T23:00:00'); out[pl] = [img(pl, a) !== none, img(pl, c) !== none, img(pl, a) !== img(pl, c)] }
    T.setTod('day'); T.setSeason('autumn'); T.setNow(new Date('2026-11-24T23:00:00').getTime()); PixelCat.mount(cv, { place: 'garden', coat: 'cream' }); out.day = T.sceneBg('light').toDataURL() === (T.setNow(new Date('2026-12-09T23:00:00').getTime()), T.sceneBg('light').toDataURL()); T.setSeason(null); // คนละเดือน คนละฤดู จึงตรึงฤดูไว้
    T.setNow(null); T.setTod(null); M.place = { at: 'room', got: [] }; render(); return out });
  for (const pl of ['room', 'garden', 'cafe', 'station', 'konbini', 'classroom', 'shrine']) assert.deepStrictEqual(draw[pl], [true, true, true], 'พระจันทร์ในฉาก ' + pl);
  assert(draw.day, 'กลางวันไม่มีพระจันทร์');
  assert.deepStrictEqual(p.errors, []);
});

// แพ็ก N4 ปลอมที่มีคำหมวด "ซื้อของและเงิน" 10 คำ (ชื่อหมวดเดียวกับแพ็ก N4 จริง) ไว้ทดสอบการปลดล็อกข้ามระดับ
const PACK_SHOP = { ...FAKE_PACK, vocabW: Array.from({ length: 10 }, (_, i) => `買${i}|かい${i}|ซื้อ${i}|ซื้อของและเงิน`).join('\n') + '\n試す|ためす|ลอง|หมวดทดสอบ' };
async function asN4(b, base, progress) {
  const p = await newPage(b);
  await p.addInitScript(([pack, progress]) => {
    if (localStorage.getItem('kn_level')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ goal: 20, days: {}, pet: { name: 'ทดสอบ', sp: 0, energy: 0, bond: 0, d: null, trait: 0, min: 10, lv: 'N5', goal: 'x' } }));
    localStorage.setItem('kn_level', 'n4'); localStorage.setItem('kn_pack_n4', JSON.stringify(pack));
    for (const k in progress) localStorage.setItem(k, JSON.stringify(progress[k]));
  }, [PACK_SHOP, progress]);
  await p.goto(base);
  return p;
}
const mastered = keys => Object.fromEntries(keys.map(k => [k, { b: 4, w: 0, d: Date.now() + 864e6 }]));

test('แผนที่เมือง: ปลดล็อกนับคำที่จำได้แม่นข้ามระดับ · เปิด N4 อยู่ คำ N5 ที่จำได้แม่นยังนับ · คำ N4 หมวดที่ใกล้เคียง (ซื้อของและเงิน) นับให้ร้านสะดวกซื้อด้วย', async (b, base) => {
  // จำคำ N5 หมวดของใช้ได้แม่น 10 คำ แล้วเปิดระดับ N4: ร้านสะดวกซื้อต้องปลดล็อก
  const n5 = await (await fresh(b, base)).evaluate(() => { const L = [...W, ...V].filter(x => x.c === 'ของใช้').slice(0, 10); return { kw1: L.filter(x => W.includes(x)).map(x => x.k), kv1: L.filter(x => V.includes(x)).map(x => x.k) }; });
  const p = await asN4(b, base, { kw1: mastered(n5.kw1), kv1: mastered(n5.kv1) });
  assert.strictEqual(await p.evaluate(() => LV), 'n4', 'เปิดระดับ N4 อยู่');
  await home(p);
  assert((await p.evaluate(() => plState().got)).includes('konbini'), 'คำ N5 ที่จำได้แม่นนับแม้เปิด N4');
  await p.waitForSelector('.toast:has-text("ร้านสะดวกซื้อ")');
  // จำคำ N4 หมวดซื้อของและเงินได้แม่น 10 คำ (ไม่มีคำ N5 เลย): ร้านสะดวกซื้อก็ปลดล็อก
  const q = await asN4(b, base, { kw4: mastered(Array.from({ length: 10 }, (_, i) => '買' + i)) });
  await home(q);
  assert((await q.evaluate(() => plState().got)).includes('konbini'), 'คำ N4 หมวดซื้อของและเงินนับให้ร้านสะดวกซื้อ');
  // ศาลเจ้า: หมวด N4 "คำสุภาพ" อยู่ในเงื่อนไขด้วย · ร้านสะดวกซื้อมีหมวด N4 ที่ใกล้เคียง
  assert.deepStrictEqual(await q.evaluate(() => ['konbini', 'shrine'].map(id => PLACES.find(x => x.id === id).unlock.cats)), [['ของใช้', 'ซื้อของและเงิน', 'บ้านและชีวิตประจำวัน'], ['ทักทายและมารยาท', 'คำสุภาพ']]);
  assert.deepStrictEqual([...p.errors, ...q.errors], []);
});

test('แผนที่เมือง: ที่ที่ยังล็อกบอกว่า "จำได้แม่น" คืออะไร และมีปุ่มเรียนแยกตามหมวด (จำได้แม่นกี่คำจากทั้งหมด) · แตะแล้วไปหน้าเรียนหมวดนั้นทันที · หมวดที่ไม่มีคำในระดับนี้ไม่ขึ้นปุ่ม', async (b, base) => {
  const p = await fresh(b, base);
  await home(p);
  await p.locator('.scgo').click(); await p.locator('.tmp[data-p="station"]').click();
  const t = await p.locator('.tmi').innerText();
  assert(/จำได้แม่น\s*=?\s*ตอบถูก/.test(t) || t.includes('ทบทวนถูกต่อเนื่อง'), 'อธิบายว่าจำได้แม่นคืออะไร: ' + t);
  const chips = await p.locator('.tmi [data-testid^="tm-study-"]').allInnerTexts();
  assert.strictEqual(chips.length, 2, 'สถานีใน N5 มี 2 หมวดที่มีคำ (สถานที่ ทิศทางและขนาด) · ' + chips.join(' | '));
  assert(chips.some(c => /สถานที่[\s\S]*0\/23/.test(c)) && chips.some(c => /ทิศทางและขนาด[\s\S]*0\/21/.test(c)), chips.join(' | '));
  await snap(p, 'locked-study');
  await p.locator('[data-testid="tm-study-สถานที่"]').click();
  await p.waitForSelector('.cov', { state: 'detached' });
  assert.deepStrictEqual(await p.evaluate(() => [tab, view, cat, K.every(x => x === K[0] || true)]), ['learn', 's', 'สถานที่', true]);
  assert.strictEqual(await p.evaluate(() => document.querySelector('select[aria-label="หมวด"]').value), 'สถานที่', 'หน้าเรียนเลือกหมวดนั้นไว้แล้ว');
  assert(await p.evaluate(() => cur && cur.c === 'สถานที่'), 'ข้อแรกเป็นคำในหมวดนั้น');
  await snap(p, 'study-cat');
  assert.deepStrictEqual(p.errors, []);
});

test('ฤดู: ทุกที่ใช้ PixelCat.season/seasonOf ตัวเดียว · 12 เดือนตามญี่ปุ่น · ตั้งฤดูทดสอบแล้วฉาก ตลาดเช้า ร้านออนไลน์ บทพูด ตรงกัน', async (b, base) => {
  const dup = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js') && f !== 'pixelcat.js').filter(f => { const s = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'); return /getMonth\(\)\s*\+\s*10\)\s*%\s*12/.test(s) || /'winter',\s*'winter',\s*'spring'/.test(s); });
  assert.deepStrictEqual(dup, [], 'สูตร/ตารางฤดูต้องอยู่ที่ js/pixelcat.js ที่เดียว');
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const T = PixelCat._t, out = { months: Array.from({ length: 12 }, (_, m) => PixelCat.seasonOf(new Date(2026, m, 15).getTime())) };
    out.stamp = ['2026-01-05', '2026-04-05', '2026-07-05', '2026-10-05'].map(d => staSea(d));
    const alt = ['spring', 'summer', 'autumn', 'winter'].find(s => s !== PixelCat.seasonOf(Date.now())); out.alt = alt; // ฤดูที่ไม่ใช่ฤดูจริงวันนี้
    T.setNow(new Date('2026-07-15T10:00:00').getTime()); T.setSeason(alt);
    const altVeg = MKT_VEG[alt].map(v => v[0]), seaAcc = KBI.filter(x => x.src === 'season');
    out.scene = PixelCat.season(); out.market = mktToday(Date.now()).every(v => altVeg.includes(v.k));
    out.shop = nsItems('acc').filter(x => x.src === 'season').map(x => x.sea); out.shopHas = seaAcc.some(x => x.sea === alt);
    out.stampAfter = staSea('2026-07-05');
    T.setSeason(null); T.setNow(null); return out;
  });
  assert.deepStrictEqual(r.months, ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter']);
  assert.deepStrictEqual(r.stamp, ['winter', 'spring', 'summer', 'autumn'], 'ตราประทับใช้ฤดูจริงของวันนั้น');
  assert.strictEqual(r.scene, r.alt);
  assert(r.market, 'ตลาดเช้าต้องขายของฤดูเดียวกับฉาก');
  assert(r.shopHas && r.shop.length && r.shop.every(s => s === r.alt), 'ร้านออนไลน์ต้องขายของฤดูเดียวกับฉาก ' + JSON.stringify(r.shop));
  assert.strictEqual(r.stampAfter, 'summer', 'ตราประทับย้อนหลังไม่ตามฤดูที่ตั้งทดสอบ');
  assert.deepStrictEqual(p.errors, []);
});

// พลบค่ำบนแผนที่ (เจ้าของอนุมัติข้อเสนอ 2026-12-17): เดิมย้อมส้มทั้งผืนเท่ากัน (ฟ้าเหลือ 71% ของกลางวัน) → อุ่นแต่อ่อนลง ฟ้าเหลือ 78–92% เขียวเหลือ 85–96% · ขอบฟ้าด้านบนอุ่นกว่าด้านล่าง
test('แผนที่พลบค่ำ: ยังอุ่นกว่ากลางวันแต่ไม่ส้มทั้งผืน (ฟ้า/แดงเหลือ 78–92% เขียว/แดง 85–96% ของกลางวัน) · ด้านบนอุ่นกว่าด้านล่าง · ทุกฤดู', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const T = TownMap, out = {};
    const avg = (se, td, y0, y1) => { const cv = document.createElement('canvas'); cv.width = T.W; cv.height = T.H; document.body.appendChild(cv);
      T.mount(cv, { season: () => se, tod: () => td, date: () => new Date('2026-05-12T12:00:00'), here: 'room', locked: [], places: PLACES.filter(q => q.map), cat: null }).stop();
      const D = cv.getContext('2d').getImageData(0, y0, T.W, y1 - y0).data; let R = 0, G = 0, B = 0; for (let i = 0; i < D.length; i += 4) { R += D[i]; G += D[i + 1]; B += D[i + 2] } cv.remove(); return [G / R, B / R] };
    for (const se of ['spring', 'summer', 'autumn', 'winter']) { const d = avg(se, 'day', 0, T.H), k = avg(se, 'dusk', 0, T.H), dt = avg(se, 'day', 0, 60), kt = avg(se, 'dusk', 0, 60), db = avg(se, 'day', T.H - 60, T.H), kb = avg(se, 'dusk', T.H - 60, T.H);
      out[se] = { g: +(k[0] / d[0]).toFixed(3), b: +(k[1] / d[1]).toFixed(3), top: +(kt[1] / dt[1]).toFixed(3), bot: +(kb[1] / db[1]).toFixed(3) } }
    return out });
  for (const [se, v] of Object.entries(r)) {
    assert(v.b >= .78 && v.b <= .92 && v.g >= .85 && v.g <= .96, se + ' พลบค่ำอุ่นพอดี ' + JSON.stringify(v));
    assert(v.top < v.bot, se + ' ด้านบนอุ่นกว่าด้านล่าง ' + JSON.stringify(v));
  }
  assert.deepStrictEqual(p.errors, []);
});
