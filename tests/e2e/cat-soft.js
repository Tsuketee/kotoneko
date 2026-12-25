// e2e: แมวรุ่นนุ่ม (เจ้าของอนุมัติ 2026-12-24 หลังดูต้นแบบ 5 รอบ · หน้าเทียบ https://claude.ai/artifact/842Ns6AXTCsfPshom9BLTa) · รันผ่าน node tests/e2e.js "แมวรุ่นนุ่ม:"
const { assert, test, fresh, newPage, snap, rig, poseCat } = require('./harness');
const sha = (s, n = 10) => require('crypto').createHash('sha256').update(s).digest('hex').slice(0, n);
const diff = (a, c) => [...new Set([...Object.keys(a), ...Object.keys(c)])].filter(k => a[k] !== c[k]).map(k => `${k} ${c[k]}`);
// ภาพรวมเป็นข้อความต่อรายการ: jobs = [[ชื่อรายการ, [[ท่า, เฟรม, โหมด, ลาย, ของตกแต่ง], …]], …] → { ชื่อ: ลายนิ้วมือ }
const prints = async (p, jobs, n) => Object.fromEntries(Object.entries(await p.evaluate(jobs => { const out = {}; for (const [id, L] of jobs) out[id] = L.map(([k, f, tm, c, a]) => PixelCat.frame(k, f, tm, c, a || 'none', 0).map(r => r.map(v => v || '-').join()).join('/')).join('#'); return out; }, jobs)).map(([k, s]) => [k, sha(s, n)]));
const durs = p => p.evaluate(() => Object.fromEntries(Object.entries(PixelCat._t.DUR).map(([k, d]) => [k, d.length])));
const range = n => [...Array(n).keys()], ends = n => [...new Set([0, n >> 1])], CATS = ['orange', 'silver', 'white', 'black', 'tuxedo', 'siamese', 'calico', 'korat'];

// ---------- ภาพที่เจ้าของอนุมัติ ----------
// ลายนิ้วมือทุกท่าทุกเฟรมสองโหมดของลายครีม · SOFT_COAT = ลายอื่น (สว่างทุกเฟรม มืดเฟรมแรกกับกลาง) · SOFT_ACC = ของตกแต่ง 26 ชิ้นทุกท่า (เฟรมแรกกับกลาง) · megane เลนส์อยู่ตรงตาทุกท่า ท่าเศร้าดันขึ้นหน้าผาก (คำตัดสิน 2026-12-07) · SOFT_HOLD = ท่าอุ้มกับลงพื้น · v295 ตัดปุ่มข้างหาง 12 ท่ากับท่าอุ้มเหวี่ยงขวาสุด (เจ้าของอนุมัติ 2026-12-25) · เปลี่ยนค่าได้หลังส่งภาพให้เจ้าของอนุมัติเท่านั้น
const SOFT = { sit: 'ad5d5e68fc', think: '92f49c0d0d', read: '04c1608a64', happy: '5a19e7f4a4', sad: '0a9d6c32af', eat: '8e1f75dfbe', shy: 'b17f901886', curious: '1369b70e15', pet: '165f84adb0', annoyed: '7c2f508e31', lash: '0005a4bf60', slowBlink: 'ecda62c58c', yawn: 'ef88299405', knead: '39c5458c92', birdwatch: '3f190c9396', startle: '303399d4fa', groom: 'ee12c67244', groomLeg: '58fadbcaad', doze: '3bedd4aff7', scratch: '94508e18e7', shake: '171b3fb433', sneeze: 'bd40602533', stand2: 'e91ef347ed', tap: 'd1cf068372', rear: '8444ef0625', peek: '82f289d9cc', peekZ: '1b1143070d', wrap: 'b9d7cc2fe4', ut: 'cbe9257dea', st2In: '08d2a43c6c', rrIn: '1869c6f121', grIn: '41ff51a93e', glIn: 'ef88457168', scIn: '7875080a7f', shIn: 'e190d1fa19', etIn: '284f0ff6cf', etOut: '4d78edf16f', rdIn: 'e33f41ff8b', nod: '28f6ab8352', curl: '0721ab747b', ball: 'a737de3be4', loaf: '8d371f9b5d', bask: '113f2611b0', belly: 'f07c164f06', flop: '3b41fb0c66', gomen: '6c58e23d05', lieC: '51a3b4c004', lieB: '209eb51356', upC: 'abf1edf1f0', upB: 'f01f000613', lieL: '44edf5e13c', upL: '84b3277f09', lieG: 'cbf7ec9c9e', upG: 'c8cc118f4a', lieK: 'f292233cc3', upK: 'c93c443e55', standR: '40310c9ae0', standL: '8cce83fae8', walkR: '7659a71eec', walkL: '554acd80c4', walkUpR: '276d0cf4f1', walkUpL: '8d0936c61d', runR: 'ebc1333b86', runL: '510a1c3d9a', stretchR: 'efdadf27e0', stretchL: '62fcb968a0', hindR: '7b8b43a002', hindL: 'e1bb9315e8', sniffR: 'd13cbabc4c', sniffL: '3ee92ec7d3', crouchR: 'e34a344cad', crouchL: '1166598605', pounceR: '1a11483303', pounceL: '03ebe44e5b', pinR: 'd29817c02b', pinL: '2a5681cbc7', batR: 'b724cbfbd3', batL: '654a3829a4', leapUpR: '3f59e581c7', leapUpL: '6287664983', turnR: '27ef004083', turnL: '13e2a84e97', settleR: 'e56ac15740', settleL: 'ebef456c0f', rubR: 'd864b8d6a6', rubL: '26c6cc81ad', snInR: '15ec8b9fe0', snInL: '98d8e80f0c', crInR: 'c9c1a8f5ec', crInL: 'e3c9df5836', brkR: 'c85d59d6c3', brkL: 'df4c5d1b03', tqR: '2dca94465b', tqL: 'b655d5772f' };
const SOFT_COAT = { orange: '0072f2a2fb', silver: 'f532920494', white: 'db023f655b', black: 'b216d0affd', tuxedo: '45fbc26b4c', siamese: 'cd230b8094', calico: '6da22beb9a', korat: 'c5c26358ac' };
const SOFT_ACC = { bow: '51d4c765', straw: 'cf13de82', knit: '212ace7c', sakura: '2addb5dc', momiji: '6e218619', kitsune: '65d808e4', hachimaki: '3c21fce8', megane: '0d51744c', hanakan: 'b9154f78', scarf: 'd2ed6bf8', 'oma-gaku': '270a6b6f', 'oma-ken': '5e1d821c', 'oma-kotsu': '42a34b90', 'oma-en': '3308a150', suzu: '1b8f6c4b', yodare: 'dfc4cf8c', bowtie: '0db0f456', muffler: 'a2f417b4', tenugui: '35965c1a', tag: 'c6e45944', hanten: '69710db7', yukata: '666a613e', rain: 'f168ebce', happi: '34dd9c45', randoseru: '8fca8931', mant: '86ecc1b3' };
const SOFT_HOLD = { cream: 'c11b108400', orange: '64db0b7657', silver: '3a456458ab', white: '5fc5f525fd', black: '8ee58f3536', tuxedo: '05492654cf', siamese: '82fc126220', calico: 'afea85e3c8', korat: 'a5edee85c4' };
const PARTS = { 'ท่านั่งและลูกเล่น': k => !/[RL]$/.test(k) && !/^(curl|ball|loaf|gomen|bask|belly|flop|lie|up)/.test(k), 'ท่านอน ล้มตัว ลุก': k => /^(curl|ball|loaf|gomen|bask|belly|flop|lie|up)/.test(k), 'ท่าหันข้าง': k => /[RL]$/.test(k) && !/^(lie|up)/.test(k) };
for (const [who, is] of Object.entries(PARTS)) test(`แมวรุ่นนุ่ม: ภาพ${who}ทุกเฟรมสองโหมดตรงกับที่เจ้าของอนุมัติทุกพิกเซล (บอกชื่อท่าที่เปลี่ยน)`, async (b, base) => {
  const p = await fresh(b, base), D = await durs(p), ks = Object.keys(D).filter(is);
  const now = await prints(p, ks.map(k => [k, ['light', 'dark'].flatMap(tm => range(D[k]).map(f => [k, f, tm, 'cream']))]));
  assert(Object.values(D).reduce((s, n) => s + n, 0) > 1000, 'แมวต้องมีเฟรมรวมเกิน 1,000 เฟรม: ' + Object.values(D).reduce((s, n) => s + n, 0));
  const was = Object.fromEntries(Object.entries(SOFT).filter(([k]) => is(k)));
  assert.deepStrictEqual(diff(was, now), [], 'ภาพแมวที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SOFT: ' + diff(was, now).join(' · '));
  assert.deepStrictEqual(p.errors, []);
});
for (const pair of [0, 2, 4, 6].map(i => CATS.slice(i, i + 2))) test(`แมวรุ่นนุ่ม: ภาพลาย ${pair.join(' ')} ทุกท่าตรงกับที่เจ้าของอนุมัติทุกพิกเซล`, async (b, base) => {
  const p = await fresh(b, base), D = await durs(p), ks = Object.keys(D).filter(k => !/L$/.test(k) || /^(lie|up)/.test(k)).sort();
  const now = await prints(p, pair.map(c => [c, ks.flatMap(k => [...range(D[k]).map(f => [k, f, 'light', c]), ...ends(D[k]).map(f => [k, f, 'dark', c])])])), was = Object.fromEntries(pair.map(c => [c, SOFT_COAT[c]]));
  assert.deepStrictEqual(diff(was, now), [], 'ภาพลายขนที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SOFT_COAT: ' + diff(was, now).join(' · '));
  assert.deepStrictEqual(p.errors, []);
});
for (const [slots, count, label] of [[['head'], 9, 'หัว'], [['neck'], 11, 'คอ'], [['body'], 6, 'ตัว']]) test(`แมวรุ่นนุ่ม: ของตกแต่งช่อง${label} ${count} ชิ้นบนทุกท่าตรงกับที่เจ้าของอนุมัติทุกพิกเซล (บอกชื่อของที่เปลี่ยน)`, async (b, base) => {
  const p = await fresh(b, base), D = await durs(p), items = await p.evaluate(slots => KBI.filter(i => i.t === 'acc' && slots.includes(i.s)).map(i => i.k), slots); assert.strictEqual(items.length, count, items.join(' '));
  const now = await prints(p, items.map(a => [a, Object.keys(D).sort().flatMap(k => ends(D[k]).map(f => [k, f, 'light', 'cream', a]))]), 8), was = Object.fromEntries(items.map(a => [a, SOFT_ACC[a]]));
  assert.deepStrictEqual(diff(was, now), [], 'ของตกแต่งที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SOFT_ACC: ' + diff(was, now).join(' · '));
  assert.deepStrictEqual(p.errors, []);
});
test('แมวรุ่นนุ่ม: ภาพท่าอุ้มและลงพื้นตรงกับที่เจ้าของอนุมัติทุกพิกเซล ครบ 9 ลาย', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const keys = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT; T.at(0); const L = [0, 1, 2, 3].flatMap(mood => (mood === 1 ? [0, 1, 2] : [0]).flatMap(kick => [-18, -9, 0, 9, 18].flatMap(deg => [[0, 0], [.5, 0], [1, 0], [0, 1]].map(([fold, fall]) => E.hangKey(deg * Math.PI / 180, fall, fold, mood, kick))))); T.done(); return L; });
  const now = await prints(p, ['cream', ...CATS].map(c => [c, ['light', 'dark'].flatMap(tm => [...(tm === 'light' ? keys : keys.filter((_, i) => i % 5 === 0)).map(k => [k, 0, tm, c]), ['land', 0, tm, c], ['land', 1, tm, c]])]));
  assert.deepStrictEqual(diff(SOFT_HOLD, now), [], 'ภาพท่าอุ้มที่อนุมัติแล้วเปลี่ยน ส่งภาพให้เจ้าของดูก่อนแก้ค่าใน SOFT_HOLD: ' + diff(SOFT_HOLD, now).join(' · '));
  assert.deepStrictEqual(p.errors, []);
});

// ---------- รูปทรง ความนิ่ง และเส้นหน้า ----------
test('แมวรุ่นนุ่ม: ทุกท่าทุกเฟรมไม่ถูกขอบภาพตัด ไม่ยื่นใต้พื้น เส้นขอบไม่ขาด รวมท่าย่อย (กะพริบ หูกระดิก เหลือบมอง ฝัน) · หันซ้ายรูปทรงเท่าหันขวา', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, D = E.DUR, mix = (a, b) => '#' + [1, 3, 5].map(i => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
    const SKIP = new Set(['#4f372b', '#86604c', mix('#4f372b', '#86604c'), E.lib.FX, E.lib.GOLD, E.lib.HEART, E.lib.TEAR, '#dcc8b0', '#e9f6f4']), solid = v => v && v[0] === '#', body = v => solid(v) && !SKIP.has(v), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], bad = []; let n = 0;
    const look = (k, f, idle) => { n++; const g = E.frame(k, f, 'light', 'cream', 'none', idle, 0), at = [k, f, idle || ''].join(' '), face = new Set(E.POSES[k](f).decals.map(([x, y]) => Math.round(x) + ',' + Math.round(y))); // จมูกมุมข้างและเม็ดถั่วฝ่าเท้าอยู่ริมสุดของตัวได้
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { if (!body(g[y][x]) || face.has(x + ',' + y)) continue;
      if (x === 0 || x === 47 || y === 0 || y === 47) bad.push(`${at} โดนขอบภาพ ${x},${y}`); else if (y > 45) bad.push(`${at} ยื่นใต้พื้น ${x},${y}`); else if (N4.some(([i, j]) => !solid(g[y + j][x + i]))) bad.push(`${at} เส้นขอบขาด ${x},${y}`); } };
    for (const k of Object.keys(D)) D[k].forEach((_, f) => look(k, f, null));
    for (const k of ['sit', 'think', 'read', 'sad', 'eat', 'shy', 'curious', 'standR', 'standL', 'turnR', 'turnL', 'curl', 'ball', 'gomen', 'loaf', 'belly', 'doze', 'bask']) for (const i of ['blink', 'blinkH', 'twitchL', 'twitchR', 'twitchL2', 'twitchR2', 'flick', 'lookL', 'lookR', 'dream']) for (const f of i === 'flick' ? D[k].keys() : [0, D[k].length >> 1]) look(k, f, i);
    const shape = g => g.map(r => r.map(v => solid(v) ? 1 : 0));
    for (const k of Object.keys(D).filter(k => /R$/.test(k))) D[k].forEach((_, f) => { const a = shape(E.frame(k, f, 'light', 'white', 'none', null, 0)), c = shape(E.frame(k.replace(/R$/, 'L'), f, 'light', 'white', 'none', null, 0)); let d = 0; a.forEach((r, y) => r.forEach((v, x) => { if (v !== c[y][47 - x]) d++; })); if (d > 2 && !/^(turn|settle)/.test(k)) bad.push(`${k} ${f} หันซ้ายต่างจากหันขวา ${d} จุด`); }); // ตัวเก็บจุดเดี่ยวไล่จากซ้ายไปขวา ต่างได้ไม่เกิน 2 จุด · turn settle หางเริ่มจากข้างขวาของจอทั้งสองทิศ จึงไม่กลับด้านกัน
    return { n, bad: bad.slice(0, 12), total: bad.length };
  });
  assert(r.n > 1200, 'ต้องตรวจครบทุกเฟรม ' + r.n); assert.deepStrictEqual(r.bad, [], `ภาพผิด ${r.total} จุด`);
  assert.deepStrictEqual(p.errors, []);
});

// หางแกว่งแตะเส้นแบ่งพิกเซลแค่เฟรมเดียว = ปุ่ม 1–2 จุดโผล่บนขอบตรง เห็นเป็นหางกระตุก
test('แมวรุ่นนุ่ม: ขอบหางเรียบทุกเฟรมทุกท่า ไม่มีปุ่ม 1–2 จุดโผล่บนขอบตรง (หางไม่กระตุก)', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const E = PixelCat._t, bad = []; let n = 0;
    for (const [k, D] of Object.entries(E.DUR)) D.forEach((_, f) => { const tail = E.POSES[k](f).parts.find(q => q.name === 'tail'); if (!tail) return; n++;
      const g = E.frame(k, f, 'light', 'cream', 'none', null, 0), on = (x, y) => !!(g[y] && g[y][x]) && g[y][x][0] === '#';
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const [ex, ey] = [Math.abs(dy), Math.abs(dx)], at = (i, d) => on(x + ex * i + dx * d, y + ey * i + dy * d);
        if (!at(0, 0) || at(0, 1) || at(-1, 0) || tail.sdf(x - dx + .5, y - dy + .5) >= 0) continue; let len = 1; while (len < 3 && at(len, 0) && !at(len, 1)) len++;
        if (len < 3 && [-2, len, len + 1].every(i => !at(i, 0)) && [-2, -1, len, len + 1].every(i => at(i, -1))) bad.push(`${k} ${f} (${x},${y})`); } });
    return { n, bad }; });
  assert(r.n > 700, 'ต้องตรวจทุกเฟรมที่เห็นหาง ' + r.n); assert.deepStrictEqual(r.bad, [], `หางมีปุ่ม ${r.bad.length} เฟรม`);
  assert.deepStrictEqual(p.errors, []);
});

// ค่าที่วัดได้ตอนอนุมัติ: shake 480 scratch 163 peek 116 pet 98 ท่าอื่นไม่เกิน 90 จุดต่อวินาที (แมวตัวเดิมถึง 2,700)
test('แมวรุ่นนุ่ม: ท่าที่ทำอยู่กับที่ไม่สั่น จุดบนหัวที่เปลี่ยนแล้วเปลี่ยนกลับทันทีไม่เกินเกณฑ์ (เจ้าของ: "หากพบว่าตัวแมวดูสั่นๆให้ปรับให้นิ่งขึ้น")', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => { const E = PixelCat._t, D = E.DUR, out = {}, fx = new Set([E.lib.FX, E.lib.GOLD, E.lib.HEART, E.lib.TEAR, '#dcc8b0']);
    for (const k of ['sit', 'think', 'read', 'happy', 'sad', 'curl', 'ball', 'loaf', 'gomen', 'doze', 'eat', 'shy', 'curious', 'belly', 'bask', 'groom', 'groomLeg', 'pet', 'annoyed', 'lash', 'slowBlink', 'yawn', 'birdwatch', 'knead', 'scratch', 'shake', 'sneeze', 'tap', 'rear', 'stand2', 'peek', 'peekZ', 'standR', 'rubR', 'sniffR', 'crouchR', 'pinR', 'walkR', 'walkUpR', 'batR', 'stretchR', 'hindR']) {
      const g = D[k].map((_, f) => E.frame(k, f, 'light', 'cream', 'none', null, 0)), n = g.length; let c = 0;
      for (let i = 0; i < n; i++) for (let y = 0; y < 33; y++) for (let x = 11; x < 38; x++) { const a = g[i][y][x], b = g[(i + 1) % n][y][x]; if (a !== b && !fx.has(a) && !fx.has(b) && g[(i + 2) % n][y][x] === a) c++; }
      out[k] = Math.round(c / (D[k].reduce((s, v) => s + v, 0) / 1000)); }
    return out; });
  const max = { shake: 600, scratch: 250, peek: 140, pet: 120, happy: 110, hindR: 100 }, over = Object.entries(r).filter(([k, v]) => v > (max[k] || 80)); assert.deepStrictEqual(over, [], 'ท่าที่สั่นเกินเกณฑ์ (จุดต่อวินาที)');
  for (const k of ['sit', 'think', 'sad', 'knead', 'standR', 'walkR', 'walkUpR']) assert(r[k] === 0, `${k} หัวต้องนิ่งสนิท ${r[k]}`);
  assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: เส้นตาหลับเป็นสีเดียวทั้งเส้นทุกลายทั้งสองข้าง · ท่าขนมปังและขดเป็นวงไม่มีปาก · ลูบหัว ดีใจ เกาหู จาม ใช้ตา > < · หาวหลับตาแน่นสองข้างระดับเดียวกัน', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const E = PixelCat._t, D = E.DUR, EYE = E.lib.EYE, bad = [], cnt = { lids: 0 }, lum = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), eyes = (k, f) => { const G = { e1: [], 'e-1': [] }; for (const [x, y, c, g] of E.POSES[k](f).decals) if (G[g]) G[g].push([Math.round(x), Math.round(y), c]); return G; };
    for (const k of Object.keys(D).filter(k => !/[RL]$/.test(k) || /^(lie|up)/.test(k))) for (const f of [...Array(D[k].length).keys()]) { const G = eyes(k, f);
      for (const c of Object.keys(E.COATS)) for (const id of ['e-1', 'e1']) { const q = G[id]; if (q.length < 4 || q.some(v => v[2] !== EYE)) continue; if (c === 'cream') cnt.lids++; const g = E.frame(k, f, 'light', c, 'none', null, 0), L = q.map(([x, y]) => lum(g[y][x])); if ((Math.max(...L) + .05) / (Math.min(...L) + .05) > 1.3) bad.push(`${c} ${k} ${f}`); } }
    const mouths = Object.fromEntries(['loaf', 'ball'].map(k => [k, D[k].reduce((s, _, f) => s + E.POSES[k](f).decals.filter(d => d[3] === 'm').length, 0)]));
    const sq = Object.fromEntries(['pet', 'happy', 'scratch', 'shake', 'sneeze'].map(k => [k, D[k].filter((_, f) => { const G = eyes(k, f), w = L => L.length ? Math.max(...L.map(v => v[0])) - Math.min(...L.map(v => v[0])) + 1 : 0, h = L => L.length ? Math.max(...L.map(v => v[1])) - Math.min(...L.map(v => v[1])) + 1 : 0; return ['e-1', 'e1'].every(i => G[i].length === 5 && w(G[i]) === 3 && h(G[i]) === 5); }).length]));
    const yawn = [4, 5, 6].map(f => { const G = eyes('yawn', f), top = L => Math.min(...L.map(v => v[1])); return top(G['e-1']) - top(G.e1); });
    return { bad: [...new Set(bad)], cnt, mouths, sq, yawn };
  });
  assert(r.cnt.lids > 150, 'ต้องเจอเฟรมหลับตาครบ ' + r.cnt.lids); assert.deepStrictEqual(r.bad, ['tuxedo curious 8', 'tuxedo tap 12'], 'เส้นตาหลับต้องเข้มเท่ากันทั้งเส้น (ลายขาวดำสองเฟรมที่เอียงหัวกะพริบ ปลายตาอยู่บนขนขาวของปาก จึงเป็นเส้นเข้ม)');
  assert.deepStrictEqual(r.mouths, { loaf: 0, ball: 0 }, 'ท่าขนมปังและขดเป็นวงต้องไม่มีปาก'); assert.deepStrictEqual(r.sq, { pet: 8, happy: 12, scratch: 4, shake: 6, sneeze: 4 }, 'จำนวนเฟรมที่ใช้ตา > < (เส้นบาง 3×5): ' + JSON.stringify(r.sq)); assert.deepStrictEqual(r.yawn, [0, 0, 0], 'ตาตอนหาวต้องสูงเท่ากัน');
  assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: หันซ้ายหันขวาแล้วโบว์ ซากุระ ใบไม้แดง หน้ากากจิ้งจอกอยู่หูข้างเดิมของตัวแมวทุกเฟรมที่หัน', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, D = E.DUR, bad = [], out = {};
    // กลางของชิ้นที่ใส่เทียบกลางหัว: ท่านั่งบอกข้าง (+ = ขวาจอ) · ท่าสามส่วนสี่ต้องอยู่ข้างเดียวกับท่านั่งทุกเฟรม
    const side = (k, f, a) => { const g0 = E.frame(k, f, 'light', 'white', 'none', null, 0), g = E.frame(k, f, 'light', 'white', a, null, 0), hd = T.head(k, f)[0]; let s = 0, n = 0; for (let y = 0; y < 26; y++) for (let x = 0; x < 48; x++) if (g[y][x] !== g0[y][x]) { s += x + .5 - hd; n++; } return n ? s / n : 0; };
    for (const a of ['bow', 'sakura', 'momiji', 'kitsune']) { const s0 = side('sit', 0, a); out[a] = Math.round(s0); for (const k of ['turnR', 'turnL', 'settleR', 'settleL', 'tqR', 'tqL', 'ut', 'shake', 'peek', 'stand2']) D[k].forEach((_, f) => { const s = side(k, f, a); if (s * s0 <= 0 || Math.abs(s) < 2) bad.push(`${a} ${k} ${f} ${s.toFixed(1)}`); }); }
    T.done(); return { bad, out }; });
  assert.deepStrictEqual(Object.values(r.out).map(Math.sign), [1, 1, -1, 1], 'ข้างของท่านั่ง ' + JSON.stringify(r.out)); assert.deepStrictEqual(r.bad, [], 'ของตกแต่งสลับข้าง');
  assert.deepStrictEqual(p.errors, []);
});

// ---------- การเปลี่ยนท่า ----------
const MID = '^(lie|up)[CBLGK]$|^(flop|wrap|nod|ut|st2In|rrIn|grIn|glIn|scIn|shIn|etIn|etOut|rdIn)$|^(snIn|crIn|brk|tq|turn|settle)[RL]$';
test('แมวรุ่นนุ่ม: ทุกครั้งที่ล้มตัวนอน ลุก หันตัว หรือเริ่มท่า มีเฟรมระหว่างทาง หัวขยับทีละไม่เกิน 4 จุด ยกเว้นตอนวิ่งที่เคลื่อนตามความเร็ว (จำลอง 6 เมล็ดสุ่ม รวมถูกแตะกลางคัน)', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(MID => { const E = PixelCat._t, T = window.RIGT, c = E.cat, mid = new RegExp(MID), LAY = /^(curl|ball|loaf|gomen|bask|belly)$/, RUN = /^(run|brk)/, cut = {}, jump = {}; let n = 0;
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const seed of [1, 2, 3, 4, 5, 6]) { T.at(0, 'room', { seed }); E.setPart(['noon', 'night', 'day', 'tw'][seed % 4]); let last = null;
      for (let i = 0; i < 40 * 60 * 12; i++) { E.step(25); if (seed > 3 && i % 1400 === 700) E.poke('head'); const [k, f] = E.catPose(), at = T.head(k, f), now = { k, f, x: Math.round(c.x) + at[0], y: at[1] - Math.round(c.ey || 0) };
        if (last && last.k !== k) { n++; if (LAY.test(k) !== LAY.test(last.k) && !mid.test(k) && !mid.test(last.k)) cut[last.k + '→' + k] = 1; } if (last && !(RUN.test(k) && RUN.test(last.k))) { const d = Math.hypot(now.x - last.x, now.y - last.y); if (d > 4.2) jump[`${last.k} ${last.f}→${k} ${f}`] = +d.toFixed(1); } last = now; } }
    T.done(); return { n, cut: Object.keys(cut), jump }; }, MID);
  assert(r.n > 1500, 'ต้องเปลี่ยนท่าหลายครั้ง ' + r.n); assert.deepStrictEqual(r.cut, [], 'ตัดฉับโดยไม่มีท่าเชื่อม'); assert.deepStrictEqual(r.jump, {}, 'หัวกระโดดระหว่างภาพ (จุด)');
  assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: นอนบนเบาะค่อยๆ ล้มตัว ขดแน่นเป็นวง แล้วลุกขึ้นครบทุกเฟรม · แตะระหว่างล้มตัวย้อนจากเฟรมที่ค้าง · สลับท่านอนทุกคู่มีท่าเชื่อม', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(MID => { const E = PixelCat._t, T = window.RIGT, c = E.cat, mid = new RegExp(MID), out = {};
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    const run = (n, dt = 20, at = -1) => { const L = []; for (let i = 0; i < n; i++) { E.step(dt); if (i === at) E.poke('head'); const [k, f] = E.catPose(), q = L[L.length - 1]; if (!q || q.k !== k) L.push({ k, f: [f] }); else if (q.f[q.f.length - 1] !== f) q.f.push(f); } return L; };
    const rest = () => { T.at(0); Object.assign(c, { mode: 'sit', dur: 1e9 }); run(60); };
    rest(); E.setMode('curl', 12000); Object.assign(c, { cp: 'ball', cb: 3000 }); out.down = run(900).map(q => [q.k, q.f.length]).slice(0, 8);
    out.poke = [40, 70, 100].map(at => { rest(); E.setMode('curl', 9000); const L = run(400, 20, at), i = L.findIndex(q => q.k === 'lieC'), a = L[i].f, top = Math.max(...a), back = a.slice(a.indexOf(top) + 1), up = L.slice(i + 1).map(q => q.k); return { top, back, up: up.slice(0, 3) }; });
    const pose = k => { if (k === 'curl' || k === 'ball') { E.setMode('curl', 1e6); Object.assign(c, { cp: k, cb: 0 }); } else if (k === 'bask') E.setMode('bask', 1e6); else if (k === 'belly') { c.pose = 'belly'; E.setMode('pose', 1e6); } else { E.setMode('nap', 1e6); c.np = k; } }, S = ['curl', 'ball', 'loaf', 'gomen', 'bask', 'belly'];
    out.pairs = S.flatMap(a => S.filter(b => b !== a).map(b => { rest(); pose(a); run(300); const from = E.catPose()[0]; pose(b); const L = run(500).map(q => q.k), i = L.indexOf(b); return from === a && i > 0 && L.slice(0, i).some(k => mid.test(k)) ? null : `${a}→${b}: ${from} ${L.join(' ')}`; })).filter(Boolean);
    T.done(); return out; }, MID);
  assert.deepStrictEqual(r.down.slice(0, 7), [['wrap', 4], ['lieC', 14], ['curl', r.down[2][1]], ['lieB', 6], ['ball', r.down[4][1]], ['upB', 5], ['upC', 9]], 'ลำดับนอนแล้วตื่น: ' + JSON.stringify(r.down));
  for (const q of r.poke) assert(q.top < 13 && (q.top <= 5 ? q.back.join() === [...Array(q.top).keys()].reverse().join() : q.up[0] === 'upC'), 'แตะระหว่างล้มตัวต้องย้อนจากเฟรมที่ค้าง หรือยันตัวขึ้นจากท่าหมอบ: ' + JSON.stringify(r.poke));
  assert.deepStrictEqual(r.pairs, [], 'สลับท่านอนไม่มีท่าเชื่อม'); assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: แตะตอนทำท่าไหนอยู่ก็ตอบภายในครึ่งวินาที', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, slow = {}; let n = 0;
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const k of ['sit', 'groom', 'groomLeg', 'stand2', 'rear', 'belly', 'curious', 'bask', 'knead', 'yawn', 'shy', 'read', 'eat', 'think', 'rubR', 'rubL', 'tap', 'scratch', 'peek']) for (const [to, want] of [['pet', 'pet'], ['notice', 'curious'], ['annoy', 'annoyed']]) for (const wait of [40, 130, 220]) {
      T.at(0); Object.assign(c, { mode: 'sit', dur: 1e9 }); for (let i = 0; i < 40; i++) { E.step(20); E.catPose(); } c.pose = k; E.setMode('pose', 1e9); for (let i = 0; i < wait; i++) { E.step(20); E.catPose(); }
      if (k === want) continue; E.setMode(to, 1e9); let ms = 0; while (E.catPose()[0] !== want && ms < 3000) { E.step(10); ms += 10; } n++; if (ms > 500) slow[`${k}→${to}`] = ms; }
    T.done(); return { slow, n }; });
  assert(r.n > 150, 'ต้องลองครบ ' + r.n); assert.deepStrictEqual(r.slow, {}, 'ตอบการแตะช้ากว่า 500 ms'); assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: วิ่งแล้วเบรกหยุดตรงเป้า ช้าลงก่อนถึง · เดินเลื่อน 1 จุดเปลี่ยน 1 เฟรม เท้าที่แตะพื้นอยู่กับที่บนจอ', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, out = [], walk = [];
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const dir of [1, -1]) for (const far of [20, 37, 80]) { T.at(0); const x0 = dir > 0 ? 10 : 100; Object.assign(c, { mode: 'sit', dur: 1e9, x: x0, dir }); E.catPose(); E.goTo(x0 + dir * far, 'come', true); const v = []; let brk = 0, over = 0; for (let i = 0; i < 400 && !(c.mode === 'sit' && i > 9); i++) { const a = c.x; E.step(16); const [k] = E.catPose(); if (c.mode === 'run') v.push(Math.abs(c.x - a)); if (/^brk/.test(k)) brk++; if ((c.x - x0) * dir > far + .01) over++; } out.push({ far, end: c.x - x0 - dir * far, brk, over, slow: v[v.length - 1] < Math.max(...v) * .6 }); }
    for (const dir of [1, -1]) { T.at(0); const x0 = dir > 0 ? 20 : 90; Object.assign(c, { mode: 'sit', dur: 1e9, x: x0, dir }); E.catPose(); E.goTo(x0 + dir * 33, 'sit'); let last = null, bad = 0, n = 0; for (let i = 0; i < 4000 && c.mode !== 'halt'; i++) { E.step(8); const [k, f] = E.catPose(); if (c.mode !== 'walk') continue; const X = Math.round(c.x); if (last && (X !== last.X) !== (f !== last.f)) bad++; if (last && X !== last.X) n++; last = { X, f, k }; } walk.push({ bad, n }); }
    // เท้าที่แตะพื้นต่อเนื่องสองเฟรม: ขอบเท้าบนแถวพื้นขยับบนจอได้ไม่เกิน 1 จุด
    const D = E.DUR.walkR.length, foot = f => { const g = E.frame('walkR', f, 'light', 'white', 'none', null, 0), o = []; for (let x = 0; x < 48; x++) if (g[42][x] && !/^rgba/.test(g[42][x]) && !['#4f372b', '#86604c'].includes(g[42][x])) { if (o.length && o[o.length - 1][1] === x - 1) o[o.length - 1][1] = x; else o.push([x, x]); } return o; };
    const slip = []; for (let f = 0; f < D; f++) { const A = foot(f), B = foot((f + 1) % D); for (const [a, z] of A) { const q = B.find(([u, v]) => Math.abs(u + 1 - a) <= 2 && Math.abs(v + 1 - z) <= 2); if (q && (Math.abs(q[0] + 1 - a) > 1 || Math.abs(q[1] + 1 - z) > 1)) slip.push(f); } }
    T.done(); return { out, walk, slip, D }; });
  for (const q of r.out) assert(Math.abs(q.end) < 1e-6 && q.brk > 3 && !q.over && q.slow, 'วิ่งต้องเบรกแล้วหยุดตรงเป้า: ' + JSON.stringify(r.out));
  for (const w of r.walk) assert(w.n > 28 && w.bad === 0, 'เดิน: เลื่อนกับเปลี่ยนเฟรมต้องพร้อมกัน ' + JSON.stringify(r.walk)); assert.strictEqual(r.D, 16); assert.deepStrictEqual(r.slip, [], 'เท้าไถลที่เฟรม');
  assert.deepStrictEqual(p.errors, []);
});

// ---------- ลูกเล่น ----------
test('แมวรุ่นนุ่ม: ลูกเล่น 7 อย่างเล่นจบแล้วกลับมานั่ง พูดคำที่เจ้าของอนุมัติ · เกิดเองครบในวันปกติ · ชิบะและกระต่ายไม่ทำ', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(async () => { const E = PixelCat._t, T = window.RIGT, c = E.cat, one = {}, NEW = ['scratch', 'shake', 'sneeze', 'flop', 'tap', 'rear', 'stand2', 'rubR', 'rubL', 'loaf', 'gomen', 'ball'];
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const k of ['scratch', 'sneeze', 'flop', 'tap', 'rear', 'stand2', 'rub']) { const poses = new Set(), said = new Set(); for (const seed of [1, 2, 3, 4]) { T.at(0, 'room', { seed }); Object.assign(c, { mode: 'sit', dur: 1e9 }); for (let i = 0; i < 30; i++) E.step(20); E.catPose(); T.hush(); E.trick(k); if (k === 'sneeze' && seed === 1) { said.add(T.text()); await new Promise(q => setTimeout(q, 800)); } let i = 0; for (; i < 1500 && !(c.mode === 'sit' && i > 5); i++) { E.step(20); poses.add(E.catPose()[0]); said.add(T.text()); } if (i >= 1500) said.add('ไม่จบ'); } one[k] = [[...poses].filter(q => NEW.includes(q) || q === 'belly').sort().join(' '), [...said].filter(Boolean).sort().join(' ')]; }
    const own = new Set(); for (const [seed, part] of [[1, 'day'], [2, 'tw'], [3, 'noon'], [4, 'night']]) { T.at(0, 'room', { seed }); E.setPart(part); for (const k of T.sim(60).poses) own.add(k); }
    const other = [2, 1].flatMap(sp => { T.at(sp); return T.sim(30).poses.filter(k => NEW.includes(k)); }); T.done();
    return { one, own: NEW.filter(k => !own.has(k)), other }; });
  assert.deepStrictEqual(r.one, { scratch: ['scratch shake', 'カキカキ…'], sneeze: ['sneeze', 'くしゅん！ ふぁ…'], flop: ['belly flop', 'ゴロン♪'], tap: ['tap', 'ねぇねぇ'], rear: ['rear', ''], stand2: ['stand2', 'ん？'], rub: ['rubL rubR', 'スリスリ…'] }, 'ท่าและคำพูดของลูกเล่น: ' + JSON.stringify(r.one));
  assert.deepStrictEqual(r.own, [], 'ท่าที่ไม่เกิดเองเลยใน 4 ช่วงเวลาของวัน ช่วงละ 1 ชั่วโมงจำลอง'); assert.deepStrictEqual(r.other, [], 'ชนิดอื่นต้องไม่ทำท่าของแมว');
  assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: แตะโดนหัวจริงของท่านั้น = ลูบหัว · โดนหาง = หาง · ท่าโชว์พุงและอาบแดดโดนตัว = พุง (หัวอยู่คนละตำแหน่งในแต่ละท่า)', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, bad = []; let n = 0;
    const draw = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
    return (async () => { for (const [k, m] of [['sit', 'sit'], ['belly', 'pose'], ['bask', 'bask'], ['rubR', 'pose'], ['rubL', 'pose'], ['groomLeg', 'groom'], ['rear', 'pose'], ['stand2', 'pose'], ['knead', 'knead'], ['happy', 'pose']]) { T.at(0); Object.assign(c, { mode: m, pose: k, gk: k, t: 0, dur: 1e9, x: 60, tk: undefined }); await draw(); const [q, f] = E.catPose(), P = E.POSES[q](f).parts, h = P.find(v => v.name === 'head' || v.name === 'headSide'), tl = P.find(v => v.name === 'tail'), Y = E.CY;
      if (q !== k) { bad.push(`${k} ได้ท่า ${q}`); continue; } const z = (x, y) => E.zoneAt(60 + x, Y + y), hd = T.head(q, f); n++; if (z(...hd) !== 'head') bad.push(`${k} แตะกลางหัว ${hd} ได้ ${z(...hd)}`);
      const tip = []; for (let y = 0; y < 47; y++) for (let x = 0; x < 48; x++) if (tl.sdf(x, y) < -1 && h.sdf(x, y) > 4) tip.push([x, y]); if (tip.length && z(...tip[0]) !== 'tail') bad.push(`${k} แตะหาง ${tip[0]} ได้ ${z(...tip[0])}`);
      const [bx, by] = T.mid(P.find(v => v.name === 'body')), want = k === 'belly' || k === 'bask' ? 'belly' : 'body'; if (h.sdf(bx, by) > 3 && tl.sdf(bx, by) > 3 && z(bx, by) !== want) bad.push(`${k} แตะตัว ${bx},${by} ได้ ${z(bx, by)}`); } T.done(); return { bad, n }; })(); });
  assert.strictEqual(r.n, 10, JSON.stringify(r)); assert.deepStrictEqual(r.bad, []); assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: ปิดอนิเมชันในระบบ ท่าที่ตอบผู้ใช้ค้างที่ภาพที่สื่อท่านั้น (เอียงคอ หลับตา ยกเท้า) · ลูบหัวและรำคาญแล้วกลับมานั่งทุกครั้ง ไม่ค้างกลางลูกเล่น', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, end = {};
    E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); T.at(0, 'room', { stage: 3 }); E.setPlaying(false);
    const see = m => { Object.assign(c, { mode: 'sit', t: 0, dur: 1e9, tol: 0, cool: 0, lv: 0 }); E.setMode(m, 1e9); return pic(E.catPose()); };
    const pic = ([k, f]) => { const P = E.POSES[k](f), eye = s => { const y = P.decals.filter(d => d[3] === s).map(d => d[1]); return [Math.min(...y), Math.max(...y)]; }, [a, z] = eye('e-1'), [u, v] = eye('e1'); return { k, tilt: u - a, open: Math.max(z - a, v - u) + 1, arm: P.parts.some(q => q.name === 'arm') }; };
    const out = { sit: see('sit'), notice: see('notice'), sblink: see('sblink'), wake: see('wake') }; c.pose = E.speciesOf(0).beg; out.beg = see('pose');
    for (let seed = 1; seed <= 40; seed++) for (const [m, lv] of [['pet', 0], ['annoy', 2]]) { E.setRand(seed); Object.assign(c, { mode: 'sit', t: 0, dur: 1e9 }); E.setMode(m, 1000); c.lv = lv; for (let i = 0; i < 60; i++) E.step(50); const id = m + '→' + c.mode; end[id] = (end[id] || 0) + 1; }
    E.setPlaying(true); T.done(); return { out, end }; });
  assert.deepStrictEqual([r.out.sit.k, r.out.sit.tilt, r.out.sit.open], ['sit', 0, 4], 'ท่านั่งตาเปิด หัวตรง ' + JSON.stringify(r.out));
  assert(r.out.notice.tilt >= 2, 'แตะตัว = เอียงคอ ' + JSON.stringify(r.out.notice)); assert(r.out.sblink.open <= 2, 'กะพริบตาช้า = หลับตา ' + JSON.stringify(r.out.sblink)); assert(r.out.wake.open <= 2, 'งัวเงีย = ตาปิด ' + JSON.stringify(r.out.wake)); assert(r.out.beg.arm, 'ขออาหาร = ยกเท้าสะกิด ' + JSON.stringify(r.out.beg));
  assert.deepStrictEqual(r.end, { 'pet→sit': 40, 'annoy→sit': 40 }, 'ลูบหัวหรือรำคาญแล้วต้องกลับมานั่ง'); assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: เปลี่ยนเป็นสัตว์ชนิดอื่นตอนแมวกำลังทำลูกเล่น งีบ ขดหลับ หรืออยู่ในกล่อง ฉากวาดต่อได้ไม่ error', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, bad = []; let n = 0; const cv = document.createElement('canvas'); document.body.append(cv); E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5);
    for (const sp of [2, 1]) for (const [m, o] of [...['scratch', 'shake', 'sneeze', 'flop', 'tap', 'rear', 'stand2', 'rubR', 'belly'].map(k => ['pose', { pose: k }]), ['nap', { np: 'gomen' }], ['nap', { np: 'loaf' }], ['curl', { cp: 'ball', cb: 0 }], ['box', { bz: true }], ['bask', {}]]) for (const wait of [2, 60]) {
      T.at(0); Object.assign(c, { mode: 'sit', dur: 1e9 }); E.setMode(m, 1e9); Object.assign(c, o); for (let i = 0; i < wait; i++) { E.step(50); E.catPose(); }
      try { PixelCat.mount(cv, { sp }); for (let i = 0; i < 40; i++) { E.step(50); const [k, f] = E.catPose(); E.frame(k, f, 'light'); } n++; } catch (e) { bad.push(`${m} ${o.pose || o.np || o.cp || ''} → ${E.speciesOf(sp).name}: ${e.message}`); } }
    cv.remove(); T.done(); return { bad: [...new Set(bad)], n }; });
  assert.deepStrictEqual(r.bad, []); assert.strictEqual(r.n, 56); assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: ฟองคำพูดนิ่งตอนแมวหายใจ ดีใจ คิด อ่าน สะกิด ถูกลูบ (ไม่แกว่งตามประกาย หาง หรือการหายใจ) · อยู่เหนือหัว ชี้กลางหัว · แมวย้ายที่แล้วฟองตามไป', async (b, base) => {
  const p = await newPage(b, { clock: new Date('2026-04-22T12:00:00').getTime() }); await p.goto(base); await rig(p); const out = {};
  await p.evaluate(() => { const E = PixelCat._t; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); window.RIGT.at(0); const bub = [...document.querySelectorAll('canvas + div')].pop(); bub.style.cssText = 'position:absolute;left:0;top:0;white-space:nowrap'; window.BUBT = { bub, seen: new Set(), at: () => (/translate\((-?[\d.]+)px, ?(-?[\d.]+)px/.exec(E.bubblePos() || '') || []).slice(1).map(Number) };
    new MutationObserver(() => window.BUBT.seen.add(String(window.BUBT.at()))).observe(bub, { attributes: true, attributeFilter: ['style'] }); });
  const put = (o, say) => p.evaluate(([o, say]) => { Object.assign(PixelCat._t.cat, { t: 0, dur: 1e9, then: null, pend: null }, o); if (say) PixelCat.say([[say, 6e5]]); }, [o, say]);
  for (const k of ['sit', 'happy', 'think', 'read', 'tap', 'curious', 'pet', 'annoyed']) { await put({ mode: ['sit', 'pet'].includes(k) ? k : 'pose', pose: k, x: 56 }, 'ニャー！ ニャー！'); const cyc = await p.evaluate(k => PixelCat._t.DUR[k].reduce((a, v) => a + v, 0), k);
    await p.clock.runFor(cyc + 900); await p.evaluate(() => { window.BUBT.seen.clear(); window.BUBT.seen.add(String(window.BUBT.at())); }); await p.clock.runFor(cyc + 200);
    out[k] = await p.evaluate(k => { const E = PixelCat._t, { bub, seen, at } = window.BUBT, [bx, by] = at(); let top = 48; E.DUR[k].forEach((_, f) => { const P = E.POSES[k](f).parts, h = P.find(q => q.name === 'head').at[0]; for (let y = 0; y < top; y++) for (let x = h - 12; x < h + 12; x++) if (P.some(q => q.sdf(x + .5, y + .5) < 0)) { top = y; break; } });
      return { n: seen.size, gap: Math.round((E.CY + top) * 3 - (by + bub.offsetHeight)), point: Math.round(bx + parseFloat(bub.style.getPropertyValue('--tl')) - (56 + window.RIGT.head(k, 0)[0]) * 3) }; }, k); }
  assert.deepStrictEqual(Object.entries(out).filter(([, v]) => v.n > 1).map(([k, v]) => `${k} ${v.n} ตำแหน่ง`), [], 'ฟองขยับระหว่างที่แมวทำท่าอยู่กับที่ ' + JSON.stringify(out));
  for (const [k, v] of Object.entries(out)) assert(v.gap >= 0 && v.gap < 30 && Math.abs(v.point) <= 9, `ฟองต้องอยู่เหนือหัวและชี้กลางหัว ${k}: ` + JSON.stringify(v));
  await put({ mode: 'sit', x: 30 }); await p.clock.runFor(1500); const a = await p.evaluate(() => window.BUBT.at()); await put({ x: 90 }); await p.clock.runFor(1500); const z = await p.evaluate(() => { const v = window.BUBT.at(); window.RIGT.done(); return v; });
  assert(Math.abs(z[0] - a[0] - 180) <= 6 && Math.abs(z[1] - a[1]) <= 3, `แมวย้ายที่แล้วฟองต้องตามไป ${a} → ${z}`); assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: ขึ้นคอนโดแล้วนั่ง เลียขน ขดหลับ ลุกตื่น ตัวไม่ถูกขอบฉากตัดทุกเฟรม', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT, c = E.cat, seen = new Set(), cut = {}; E.setJit(false); E.setNow(new Date('2026-04-22T12:00:00').getTime()); E.setRand(5); T.at(0); E.setBox(false); PixelCat.toys(['tower']); Object.assign(c, { mode: 'sit', dur: 1e9, x: 70 }); E.toyGo('tower');
    for (let i = 0; i < 2000 && !(c.on === 'tower' && c.mode === 'sit'); i++) E.step(20); const x = c.x, on = c.on;
    const look = ms => { for (let i = 0; i < ms / 40; i++) { E.step(40); const [k, f] = E.catPose(), id = k + ':' + f; if (seen.has(id)) continue; seen.add(id); const g = E.frame(k, f, 'light', 'cream', 'none', null, 0); let a = 99; for (const r of g) { const i = r.findIndex(v => v && v[0] === '#'); if (i >= 0 && i < a) a = i; } if (Math.round(c.x) + a < 0) cut[k] = Math.min(cut[k] || 0, Math.round(c.x) + a); } };
    look(3000); E.setMode('groom', 4000); c.gk = 'groom'; look(4000); E.setMode('groom', 4000); c.gk = 'groomLeg'; look(4000); E.setMode('curl', 5000); Object.assign(c, { cp: 'ball', cb: 1500 }); look(16000); PixelCat.toys([]); T.done(); return { x, on, poses: [...new Set([...seen].map(s => s.split(':')[0]))].sort(), cut }; });
  assert.strictEqual(r.on, 'tower'); for (const k of ['sit', 'groom', 'groomLeg', 'lieC', 'curl', 'ball', 'upC']) assert(r.poses.includes(k), `ต้องเห็นท่า ${k} บนคอนโด: ${r.poses}`);
  assert.deepStrictEqual(r.cut, {}, `ท่าที่ถูกขอบซ้ายของฉากตัด (จุด) แมวอยู่ที่ x ${r.x}`); assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: ภาพที่จำไว้ไม่โตเกินกำหนดหลังเล่นไปหลายชั่วโมง และวาดเฟรมใหม่เฉลี่ยไม่เกิน 40 ms', async (b, base) => {
  const p = await fresh(b, base); await rig(p);
  const r = await p.evaluate(() => { const E = PixelCat._t, T = window.RIGT; T.at(0); let max = 0; for (const c of ['cream', 'black', 'siamese']) for (const k of Object.keys(E.DUR)) E.DUR[k].forEach((_, f) => { if (f % 3) return; E.frame(k, f, 'light', c, 'none', null, 0); max = Math.max(max, E.kept()[0]); });
    const t0 = performance.now(); let n = 0; for (const k of ['sit', 'curl', 'walkR', 'groom', 'belly', 'turnL']) E.DUR[k].forEach((_, f) => { E.frame(k, f, 'light', 'korat', 'megane,muffler,hanten', null, 0); n++; }); const ms = (performance.now() - t0) / n; const kept = E.kept(); T.done(); return { max, kept, ms }; });
  assert(r.max > 300 && r.max <= r.kept[1] && r.kept[2] <= r.kept[3], 'จำนวนภาพที่จำไว้: ' + JSON.stringify(r)); assert(r.ms < 40, `วาดเฟรมละ ${r.ms.toFixed(1)} ms`); assert.deepStrictEqual(p.errors, []);
});

test('แมวรุ่นนุ่ม: หน้าแรกจริง แมวขยับ แตะหัวแล้วดันหัวหามือ ตา > < · โหมดมืดและใส่ของก็ขึ้นครบ', async (b, base) => {
  const p = await fresh(b, base); await p.waitForSelector('#petcv'); const box = await p.locator('#petcv').boundingBox(); assert(box.width > 300, 'ฉากหน้าแรกต้องแสดง');
  await p.evaluate(() => { PixelCat._t.setJit(false); PixelCat._t.setNow(new Date('2026-11-22T12:00:00').getTime()); }); await poseCat(p); // เวลาที่ไม่มีนกเกาะหน้าต่าง: แมวนั่งรอให้แตะ ไม่เดินไปมองนก
  const seen = await p.evaluate(async () => { const E = PixelCat._t, s = new Set(); for (let i = 0; i < 40; i++) { await new Promise(q => setTimeout(q, 50)); s.add(E.catPose().join(':')); } return s.size; }); assert(seen >= 6, 'ท่านั่งต้องหายใจเป็นหลายเฟรมต่อ 2 วิ: ' + seen);
  const at = await p.evaluate(() => { const E = PixelCat._t, q = E.POSES.sit(0).parts.find(v => v.name === 'head').at; return [(Math.round(E.cat.x) + q[0]) / E.SW, (E.CY + q[1]) / E.SH]; }); await p.mouse.click(box.x + at[0] * box.width, box.y + at[1] * box.height);
  await p.waitForFunction(() => ['pet', 'shy'].includes(PixelCat._t.catPose()[0]), null, { timeout: 3000 }); await snap(p, 'soft-pet');
  await p.evaluate(() => { writeStr('kn_theme', 'dark'); thApply(); M.pet.acc = 'straw,suzu,hanten'; save(); render(); }); await p.waitForTimeout(500); await snap(p, 'soft-dark-acc'); assert.deepStrictEqual(p.errors, []);
});
