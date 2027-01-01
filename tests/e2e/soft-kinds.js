// e2e: กติกาภาพและจังหวะที่ใช้กับสัตว์รุ่นนุ่มทุกชนิด (ลงทะเบียน soft ใน PixelCat.species) · ชนิดที่เปลี่ยนเป็นรุ่นนุ่มถูกตรวจเองทันที · เกณฑ์มาจากแมวที่เจ้าของอนุมัติ 2026-12-24 · รันผ่าน node tests/e2e.js "สัตว์รุ่นนุ่ม:"
const { assert, test, fresh, rig } = require('./harness');
// เรียก fn(E, X, sp) ในหน้าให้ครบทุกชนิดที่ soft → { ชื่อชนิด: ผล }
const each = (p, fn, arg, sps = [0, 1, 2]) => p.evaluate(([src, arg, sps]) => { const E = PixelCat._t, f = new Function('return ' + src)(), out = {}; for (const sp of sps) { const X = E.speciesOf(sp); if (X.soft) out[X.name] = f(E, X, sp, arg); } return out; }, [fn.toString(), arg, sps]);
const all = (r, check, must = 'แมว') => { assert(r[must], must + 'ต้องถูกตรวจ'); for (const [who, v] of Object.entries(r)) check(who, v); };

test('สัตว์รุ่นนุ่ม: ตาสองข้างอยู่ระดับเดียวกันและห่างจมูกเท่ากันทุกเฟรมที่เห็นสองตา (เจ้าของ: "ขอทำให้ตาอยู่ในระดับเดี๋ยวกัน" · เอียงได้เฉพาะท่าเอียงคอ ไม่เกิน 3 จุด)', async (b, base) => {
  const p = await fresh(b, base);
  const r = await each(p, (E, X, sp) => { const bad = []; let n = 0;
    for (const k of Object.keys(X.poses)) (X.dur[k] || []).forEach((_, f) => { E.frame(k, f, 'light', X.coat, 'none', null, sp); const G = { 'e-1': [], e1: [], n: [] }; for (const [x, y, , g] of X.poses[k](f).decals || []) if (G[g]) G[g].push([Math.round(x), Math.round(y)]);
      if (Object.values(G).some(L => !L.length)) return; n++; const lo = (g, i) => Math.min(...G[g].map(v => v[i])), hi = (g, i) => Math.max(...G[g].map(v => v[i])), nose = (lo('n', 0) + hi('n', 0)) / 2;
      const dy = Math.max(Math.abs(lo('e-1', 1) - lo('e1', 1)), Math.abs(hi('e-1', 1) - hi('e1', 1))), dx = Math.abs(nose - hi('e-1', 0) - (lo('e1', 0) - nose)); // ห่างต่างกันได้ 2 จุดตอนเหลือบมองข้าง
      if (dy > (/^(curious|tilt)$/.test(k) ? 3 : 0) || dx > 2) bad.push(`${k} ${f} ระดับต่าง ${dy} ระยะต่าง ${dx}`); });
    return { n, bad }; });
  all(r, (who, { n, bad }) => { assert(n > 100, `${who}: จุดของตาและจมูกใน decals ต้องติดป้าย e-1 e1 n แบบ headF ของแมว (เจอครบแค่ ${n} เฟรม)`); assert.deepStrictEqual(bad, [], who + ': ตาสองข้างไม่เท่ากัน'); });
  assert.deepStrictEqual(p.errors, []);
});

// หางแกว่งแตะเส้นแบ่งพิกเซลแค่เฟรมเดียว = ปุ่ม 1–2 จุดโผล่บนขอบตรง เห็นเป็นหางกระตุก · TAILS = จำนวนเฟรมขั้นต่ำที่ต้องเห็นชิ้นหาง (กระต่ายหางเป็นเนื้อเดียวกับตัว)
const TAILS = { แมว: 700, ชิบะ: 200 };
const smoothTail = (who, sp) => async (b, base) => {
  const p = await fresh(b, base);
  const r = await each(p, (E, X, sp) => { const bad = []; let n = 0;
    for (const [k, D] of Object.entries(X.dur)) D.forEach((_, f) => { const g = E.frame(k, f, 'light', X.coat, 'none', null, sp), tail = X.poses[k](f).parts.find(q => q.name === 'tail'); if (!tail) return; n++; const on = (x, y) => !!(g[y] && g[y][x]) && g[y][x][0] === '#';
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const [ex, ey] = [Math.abs(dy), Math.abs(dx)], at = (i, d) => on(x + ex * i + dx * d, y + ey * i + dy * d);
        if (!at(0, 0) || at(0, 1) || at(-1, 0) || tail.sdf(x - dx + .5, y - dy + .5) >= 0) continue; let len = 1; while (len < 3 && at(len, 0) && !at(len, 1)) len++;
        if (len < 3 && [-2, len, len + 1].every(i => !at(i, 0)) && [-2, -1, len, len + 1].every(i => at(i, -1))) bad.push(`${k} ${f} (${x},${y})`); } });
    return { n, bad }; }, null, [sp]);
  all(r, (who, { n, bad }) => { assert(n > (TAILS[who] || 0), `${who}: ชิ้นหางต้องชื่อ tail ทุกท่าที่เห็นหาง (เจอ ${n} เฟรม)`); assert.deepStrictEqual(bad, [], `${who}: หางมีปุ่ม ${bad.length} เฟรม`); }, who);
  assert.deepStrictEqual(p.errors, []);
};
test('สัตว์รุ่นนุ่ม: ขอบหางเรียบทุกเฟรมทุกท่า ไม่มีปุ่ม 1–2 จุดโผล่บนขอบตรง (หางไม่กระตุก) · แมว', smoothTail('แมว', 0));
test('สัตว์รุ่นนุ่ม: ขอบหางเรียบทุกเฟรมทุกท่า ไม่มีปุ่ม 1–2 จุดโผล่บนขอบตรง (หางไม่กระตุก) · กระต่าย', smoothTail('กระต่าย', 1));
test('สัตว์รุ่นนุ่ม: ขอบหางเรียบทุกเฟรมทุกท่า ไม่มีปุ่ม 1–2 จุดโผล่บนขอบตรง (หางไม่กระตุก) · ชิบะ', smoothTail('ชิบะ', 2));

// เกณฑ์ปกติ 80 จุดต่อวินาที · ค่าที่วัดได้ตอนอนุมัติแมว: shake 480 scratch 163 peek 116 pet 98 ท่าอื่นไม่เกิน 90 (แมวตัวเดิมถึง 2,700)
// ชิบะ: หางม้วนตั้งอยู่ในกรอบที่วัดด้วย ตอนอนุมัติ happy 361 (หาง 340) walkUpR 277 (หัว 0) curious 105 groom 148 groomLeg 1082 (เกาหูแล้วสะบัดหัว) · หัวล้วนของทุกท่าตรวจใน shiba-soft.js
const JIT = { แมว: { shake: 600, scratch: 250, peek: 140, pet: 120, happy: 110, hindR: 100 }, ชิบะ: { happy: 400, curious: 120, groom: 170, groomLeg: 1200, walkUpR: 310 } };
const STILL = { แมว: ['sit', 'think', 'sad', 'knead', 'standR', 'walkR', 'walkUpR'], ชิบะ: ['curl', 'belly', 'bask', 'birdwatch', 'walkR'] };
test('สัตว์รุ่นนุ่ม: ท่าที่ทำอยู่กับที่ไม่สั่น จุดบนหัวที่เปลี่ยนแล้วเปลี่ยนกลับทันทีไม่เกินเกณฑ์ (เจ้าของ: "หากพบว่าตัวแมวดูสั่นๆให้ปรับให้นิ่งขึ้น")', async (b, base) => {
  const p = await fresh(b, base);
  const r = await each(p, (E, X, sp) => { const v = {}, hop = !!(X.gait.walk || {}).hop, fx = new Set([E.lib.FX, E.lib.GOLD, E.lib.HEART, E.lib.TEAR, '#dcc8b0']);
    const L = [...'sit think read happy sad curl doze eat shy curious belly bask groom groomLeg pet annoyed lash slowBlink yawn birdwatch standR sniffR stretchR hindR walkR walkUpR'.split(' '), ...(sp ? [] : 'ball loaf gomen knead scratch shake sneeze tap rear stand2 peek peekZ rubR crouchR pinR batR'.split(' '))].filter(k => !hop || !/^(walk|walkUp)R$|^happy$/.test(k)); // กระต่ายกระโดด: เดินและดีใจลอยกลางอากาศ
    for (const k of L) { const D = X.dur[k], g = D.map((_, f) => E.frame(k, f, 'light', X.coat, 'none', null, sp)), n = g.length; let c = 0;
      for (let i = 0; i < n; i++) for (let y = 0; y < 33; y++) for (let x = 11; x < 38; x++) { const a = g[i][y][x], b = g[(i + 1) % n][y][x]; if (a !== b && !fx.has(a) && !fx.has(b) && g[(i + 2) % n][y][x] === a) c++; }
      v[k] = Math.round(c / (D.reduce((s, v) => s + v, 0) / 1000)); }
    return { v, hop }; });
  all(r, (who, { v, hop }) => { const max = JIT[who] || {}; assert.deepStrictEqual(Object.entries(v).filter(([k, n]) => n > (max[k] || 80)), [], who + ': ท่าที่สั่นเกินเกณฑ์ (จุดต่อวินาที)');
    for (const k of STILL[who] || (hop ? [] : ['standR', 'walkR', 'walkUpR'])) assert(v[k] === 0, `${who}: ${k} หัวต้องนิ่งสนิท ${v[k]}`); });
  assert.deepStrictEqual(p.errors, []);
});

// ---------- การเปลี่ยนท่า ----------
// แมว: MID = ชื่อท่าที่เป็นเฟรมระหว่างทาง ตรวจหัวทุกภาพ · ชนิดอื่น: เฟรมระหว่างทาง = กำลังเล่นท่าเชื่อม (cat.tr) หรือหันตัว ตรวจหัวตอนเปลี่ยนท่า · ชิ้นหัวต้องชื่อขึ้นต้น head
const MID = '^(lie|up)[CBLGK]$|^(flop|wrap|nod|ut|st2In|rrIn|grIn|glIn|scIn|shIn|etIn|etOut|rdIn)$|^(snIn|crIn|brk|tq|turn|settle)[RL]$';
test('สัตว์รุ่นนุ่ม: ทุกครั้งที่ล้มตัวนอน ลุก หันตัว หรือเริ่มท่า มีเฟรมระหว่างทาง หัวขยับทีละไม่เกิน 4 จุด ยกเว้นตอนวิ่งที่เคลื่อนตามความเร็ว (จำลอง 6 เมล็ดสุ่ม รวมถูกแตะกลางคัน)', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await each(p, (E, X, sp, MID) => { const T = window.RIGT, c = E.cat, mid = new RegExp(MID), LAY = /^(curl|ball|loaf|gomen|bask|belly)$/, RUN = (X.gait.walk || {}).hop ? /^(run|brk|walk|walkUp|happy)/ : /^(run|brk)/, cut = {}, jump = {}, at = {}; let n = 0;
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    const head = (k, f) => { const id = k + ' ' + f; if (!(id in at)) { E.frame(k, f, 'light', X.coat, 'none', null, sp); const q = X.poses[k](f).parts.find(q => /^head/.test(q.name)); at[id] = q ? T.mid(q) : null; } return at[id]; };
    for (const seed of [1, 2, 3, 4, 5, 6]) { T.at(sp, 'room', { seed }); E.setPart(['noon', 'night', 'day', 'tw'][seed % 4]); let last = null;
      for (let i = 0; i < 40 * 60 * 12; i++) { E.step(25); if (seed > 3 && i % 1400 === 700) E.poke('head'); const [k, f] = E.catPose(), h = head(k, f), link = sp ? !!c.tr || /^(turn|settle|tq)/.test(k) : mid.test(k), now = { k, f, link, h, x: Math.round(c.x) + (h ? h[0] : 0), y: (h ? h[1] : 0) - Math.round(c.ey || 0) };
        if (last && last.k !== k) { n++; if (LAY.test(k) !== LAY.test(last.k) && !link && !last.link) cut[last.k + '→' + k] = 1; }
        if (last && h && last.h && !(RUN.test(k) && RUN.test(last.k)) && (!sp || last.k !== k)) { const d = Math.hypot(now.x - last.x, now.y - last.y); if (d > 4.2) jump[`${last.k} ${last.f}→${k} ${f}`] = +d.toFixed(1); } last = now; } }
    return { n, heads: Object.values(at).filter(Boolean).length, cut: Object.keys(cut), jump }; }, MID);
  all(r, (who, { n, heads, cut, jump }) => { assert.deepStrictEqual(cut, [], who + ': ตัดฉับโดยไม่มีท่าเชื่อม'); assert.deepStrictEqual(jump, {}, who + ': หัวกระโดดระหว่างภาพ (จุด)'); assert(n > (who === 'แมว' ? 1500 : 1000), `${who}: ต้องเปลี่ยนท่าหลายครั้ง ${n}`); assert(heads > 100, `${who}: ชิ้นหัวต้องชื่อขึ้นต้น head (เจอ ${heads} เฟรม)`); });
  assert.deepStrictEqual(p.errors, []);
});

test('สัตว์รุ่นนุ่ม: ผังท่าเชื่อมครบทุกคู่ จากทุกภาพที่จอแสดงได้ไปทุกจุดพักได้ ไม่มี error และใช้เฉพาะภาพที่มีจริง', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await each(p, (E, X, sp) => { window.RIGT.at(sp, 'room'); const bad = {}, to = ['F', '-', ...Object.keys(X.nav.TREE)]; let n = 0;
    for (const k of Object.keys(X.poses)) for (let f = 0; f < (X.dur[k] || [0]).length; f++) for (const t of to) { n++; try { const L = E.route(k, f, t); for (const [q, i] of L) if (!X.poses[q] || i >= (X.dur[q] || [0]).length) bad[`${k} → ${t} ใช้ภาพที่ไม่มี ${q} ${i}`] = 1 } catch (e) { bad[`${k} → ${t} ${e.message}`] = 1 } }
    return { n, bad: Object.keys(bad).slice(0, 12) } });
  await p.evaluate(() => window.RIGT.done());
  all(r, (who, { n, bad }) => { assert(n > 4000, who + ': ตรวจไม่ครบ ' + n); assert.deepStrictEqual(bad, [], who + ': หาท่าเชื่อมไม่ได้') }); assert.deepStrictEqual(p.errors, []);
});
test('สัตว์รุ่นนุ่ม: สั่งท่าเดิมซ้ำตอนกำลังเข้าท่า เล่นต่อเฉพาะภาพที่เหลือ · ออกจากท่าที่หัวอยู่ไกลจากท่ายืนข้าง (กอดของ งอน) ไปท่าไหนต่อก็ได้ หัวเลื่อนไม่เกิน 4 ช่อง', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await each(p, (E, X, sp) => { const T = window.RIGT, { TREE, AT, NODE } = X.nav, id = L => L.map(v => v[0] + ':' + v[1]).join(' '), bad = {}, hd = {}, head = ([k, f]) => hd[k + f] ||= (E.frame(k, f, 'light', X.coat, 'none', null, sp), T.mid(X.poses[k](f).parts.find(q => /^head/.test(q.name)))); T.at(sp, 'room'); let same = 0, away = 0;
    for (const at in AT) { const [x, down, i] = AT[at], [k, f] = at.split(':'), E1 = TREE[x]; if (/^(walk|settle)/.test(k)) continue; same++; const want = id(down ? E1.dn.slice(i + 1) : E1.up.slice(0, i).reverse()), got = id(E.route(k, +f, x)); if (got !== want) bad[`${at} → ${x}`] = `${got} · ควรเป็น ${want}` }
    const under = (t, x) => { for (; t; t = (TREE[t] || {}).par) if (t === x) return true; return false };
    for (const x in TREE) if (TREE[x].end.length) { const k = Object.keys(NODE).find(k => NODE[k] === x), z = TREE[x].up.slice(-1)[0]; for (const t of ['F', ...Object.keys(TREE)]) if (!under(t, x)) { const L = E.route(k, 0, t), i = L.findIndex(v => v[0] === z[0] && v[1] === z[1]), q = L[i + 1]; away++; if (i < 0 || !q) { bad[`${k} → ${t}`] = 'ไม่มีภาพต่อหลังออกจากท่า ' + id(L); continue } const a = head(z), c = head(q), m = Math.max(Math.abs(a[0] - c[0]), Math.abs(a[1] - c[1])); if (m > 4) bad[`${k} → ${t}`] = `${id([z, q])} หัวเลื่อน ${m}` } }
    return { bad, same, away } });
  await p.evaluate(() => window.RIGT.done());
  all(r, (who, { bad, same }) => { assert(same > 40, who + ': ตรวจไม่ครบ ' + same); assert.deepStrictEqual(bad, {}, who) }); assert(r.กระต่าย.away > 60, 'ท่าที่ใส่ภาพต่อท่ายืนตรวจไม่ครบ ' + r.กระต่าย.away); assert.deepStrictEqual(p.errors, []);
});
test('สัตว์รุ่นนุ่ม: สั่งไปที่ใหม่ระหว่างกำลังกลับตัว ไม่ว่าจังหวะไหน หัวขยับต่อจากภาพที่เห็นอยู่ ไม่เกิน 4 จุดต่อภาพ', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await each(p, (E, X, sp) => { const T = window.RIGT, c = E.cat, bad = {}, hd = {}, go = X.poses.walkSR ? /^(run|happy|bink)/ : /^(run|walk|happy|bink)/, head = (k, f) => hd[k + f] ||= (E.frame(k, f, 'light', X.coat, 'none', null, sp), T.mid(X.poses[k](f).parts.find(q => /^head/.test(q.name)))); let cut = 0; E.setJit(false); E.setNow(1.7e12); E.setRand(7);
    for (const d of [1, -1]) for (const to of [30, -30]) for (let at = 1; at < 26; at++) { T.at(sp, 'room'); PixelCat.toys([]); E.setBox(false); Object.assign(c, { x: 60 }); E.goTo(60 - d * 24, 'sit'); for (let i = 0; i < 60; i++) { E.step(25); E.catPose(); } // เดินไปทาง −d ก่อน แล้วสั่งกลับตัว
      const x0 = Math.round(c.x); E.goTo(x0 + d * 26, 'sit'); for (let i = 0; i < at; i++) { E.step(25); E.catPose(); } if (c.mode === 'turnOut' || c.pv) cut++; let [k, f] = E.catPose(), last = { x: Math.round(c.x) + head(k, f)[0], y: head(k, f)[1], id: k + f }; E.goTo(Math.round(c.x) + to, 'sit');
      for (let i = 0; i < 50; i++) { E.step(25); [k, f] = E.catPose(); const now = { x: Math.round(c.x) + head(k, f)[0], y: head(k, f)[1], id: k + f }, m = Math.max(Math.abs(now.x - last.x), Math.abs(now.y - last.y)); if (m > 4 && !go.test(k) && !go.test(last.id)) bad[`${last.id}→${now.id}`] = m; last = now; } }
    return { bad, cut }; });
  await p.evaluate(() => window.RIGT.done());
  all(r, (who, { bad, cut }) => { assert(cut > 12, who + ': ต้องสั่งซ้ำระหว่างกลับตัวจริง ' + cut); assert.deepStrictEqual(bad, {}, who + ': หัวกระโดด (จุด)'); });
  assert.deepStrictEqual(p.errors, []);
});
