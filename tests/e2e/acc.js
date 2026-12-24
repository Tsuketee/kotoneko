// e2e: ของตกแต่งแมว (เครื่องประดับ) 26 ชิ้น ใส่ได้ช่องละชิ้น หัว/คอ/ตัว · คลังสะสมเป็นไอคอนเฉพาะชิ้นของ · ห้องแต่งตัวแบบ ข
// คำตัดสินของเจ้าของ 2026-12-04 → 05: docs/PET_PIXEL.md หัวข้อ "เจ้าของตัดสินของตกแต่งแมวใหม่" (หน้าเทียบ https://claude.ai/artifact/TK32qe84rNv98wGW2rdgh4)
// M.pet.acc เก็บของที่ใส่เป็นสตริงคั่นด้วย , เรียงหัว คอ ตัว (เช่น 'straw,oma-gaku,hanten') · 'none' = ไม่ใส่ · ข้อมูลเก่าที่ใส่ชิ้นเดียว ('bow') ใช้ได้เหมือนเดิม
const { assert, test, SEED, snap, newPage, kmeta } = require('./harness');
const { item } = require('./shop-kit');

async function open(b, base, { pet = {}, meta = {}, store = {}, clock, viewport } = {}) {
  const p = await newPage(b, { viewport, clock });
  await p.addInitScript(([seed, pet, meta, store]) => {
    if (localStorage.getItem('kn_meta')) return;
    localStorage.setItem('kn_meta', JSON.stringify({ ...seed, ...meta, pet: { ...seed.pet, ...pet }, days: {} }));
    for (const k in store) localStorage.setItem(k, JSON.stringify(store[k]));
  }, [SEED, pet, meta, store]);
  await p.goto(base);
  return p;
}
const NEW = { head: ['straw', 'knit', 'sakura', 'momiji', 'kitsune', 'hachimaki', 'megane', 'hanakan'], neck: ['suzu', 'yodare', 'bowtie', 'muffler', 'tenugui', 'tag'], body: ['hanten', 'yukata', 'rain', 'happi', 'randoseru', 'mant'] };
const ALL = [...NEW.head, ...NEW.neck, ...NEW.body];
const GARB = ['hanten', 'yukata', 'rain', 'happi']; // ของสวมตัวที่ต้องอยู่ในทรงแมว (ผ้าคลุมกับกระเป๋าอยู่หลังตัว ยื่นออกได้)
// ทุกชิ้นที่ซื้อได้ (สมุดโคบัง buy:) + ของถุงโชคดี (bag:) + ของศาลเจ้า
const OWN_ALL = { kbl: [['test:seed', 5000, 1, 'ทดสอบ'], ...['scarf', 'bow', 'oma-gaku', 'oma-ken', 'oma-kotsu', 'oma-en', ...ALL].map(k => ['buy:acc:' + k, 0, 1, 'ทดสอบ'])] };
const mastered = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ['k' + i, { b: 4, d: '2026-01-01' }]));

test('ของตกแต่ง: 26 ชิ้น แบ่งช่อง หัว/คอ/ตัว · ของใหม่ 20 ชิ้นตามที่เจ้าของเลือก · ได้มาทางร้าน ตามฤดู ถุงโชคดี เป้าการเรียน ศาลเจ้า', async (b, base) => {
  const p = await open(b, base, { store: { kn5: mastered(300) } });
  const d = await p.evaluate(() => {
    const A = KBI.filter(x => x.t === 'acc'), by = s => A.filter(x => x.s === s).map(x => x.k);
    return { n: A.length, head: by('head'), neck: by('neck'), body: by('body'), noJp: A.filter(x => !x.jp).map(x => x.k),
      sea: A.filter(x => x.src === 'season').map(x => [x.k, x.sea]), bag: A.filter(x => x.src === 'bag').map(x => x.k), goal: A.filter(x => x.goal).map(x => [x.k, x.goal]),
      own: { hachimaki: kbOwns('acc:hachimaki'), randoseru: kbOwns('acc:randoseru') }, pool: kbPool().filter(x => x.t === 'acc').map(x => x.k).sort() };
  });
  assert.strictEqual(d.n, 26, 'ของใหม่ 20 + ของเดิม 6');
  assert.deepStrictEqual(d.head, ['bow', ...NEW.head]);
  assert.deepStrictEqual(d.neck, ['scarf', 'oma-gaku', 'oma-ken', 'oma-kotsu', 'oma-en', ...NEW.neck]);
  assert.deepStrictEqual(d.body, NEW.body);
  assert.deepStrictEqual(d.noJp, [], 'ทุกชิ้นมีชื่อญี่ปุ่น');
  assert.deepStrictEqual(d.sea, [['straw', 'summer'], ['knit', 'winter'], ['sakura', 'spring'], ['momiji', 'autumn'], ['muffler', 'winter'], ['hanten', 'winter'], ['yukata', 'summer']]);
  assert.deepStrictEqual(d.bag, ['kitsune', 'hanakan', 'tenugui', 'happi']);
  assert.deepStrictEqual(d.goal, [['hachimaki', 300], ['randoseru', 600]]);
  assert.deepStrictEqual(d.own, { hachimaki: true, randoseru: false }, 'แม่น 300 ข้อได้ผ้าคาดหัว ยังไม่ได้กระเป๋า');
  // ถุงโชคดีสุ่มของร้าน + ของถุงโชคดี · ไม่มีของตามฤดู เป้าการเรียน ศาลเจ้า
  assert.deepStrictEqual(d.pool, ['bow', 'bowtie', 'hanakan', 'happi', 'kitsune', 'mant', 'megane', 'rain', 'scarf', 'suzu', 'tag', 'tenugui', 'yodare'].sort());
  assert.deepStrictEqual(p.errors, []);
});

test('ของตกแต่ง: ร้านออนไลน์ขายของตามฤดูเฉพาะฤดูนั้น · ของถุงโชคดีกับศาลเจ้าไม่อยู่ในร้าน · ของเป้าการเรียนบอกจำนวนข้อ', async (b, base) => {
  const seen = async clock => {
    const p = await open(b, base, { meta: { kbl: [['test:seed', 500, 1, 'ทดสอบ']] }, clock });
    await p.getByTestId('nav-shop').click(); await p.getByTestId('shop-tab-acc').click();
    const r = await p.evaluate(() => [...document.querySelectorAll('[data-testid^="shop-item-acc:"]')].map(e => e.dataset.testid.slice(14)));
    const goal = await p.getByTestId('shop-item-acc:randoseru').innerText();
    return { p, r, goal };
  };
  const shopK = ['bow', 'scarf', 'megane', 'suzu', 'yodare', 'bowtie', 'tag', 'rain', 'mant'];
  const s = await seen(new Date('2026-07-10T10:00:00'));
  assert.deepStrictEqual(s.r.slice().sort(), [...shopK, 'straw', 'yukata', 'hachimaki', 'randoseru'].sort(), 'ฤดูร้อน');
  assert(s.goal.includes('แม่น 600 ข้อ'), s.goal);
  await snap(s.p, 'shop-summer');
  const w = await seen(new Date('2026-01-10T10:00:00'));
  assert.deepStrictEqual(w.r.slice().sort(), [...shopK, 'knit', 'muffler', 'hanten', 'hachimaki', 'randoseru'].sort(), 'ฤดูหนาว');
  const sp = await seen(new Date('2026-04-10T10:00:00'));
  assert(sp.r.includes('sakura') && !sp.r.includes('momiji') && !sp.r.includes('straw'), 'ฤดูใบไม้ผลิ: ' + sp.r);
  const au = await seen(new Date('2026-10-10T10:00:00'));
  assert(au.r.includes('momiji') && !au.r.includes('sakura') && !au.r.includes('knit'), 'ฤดูใบไม้ร่วง: ' + au.r);
  for (const x of [s, w, sp, au]) assert.deepStrictEqual(x.p.errors, []);
});

test('ของตกแต่ง: ใส่ได้ช่องละ 1 ชิ้นพร้อมกัน หัว คอ ตัว · ชิ้นใหม่ช่องเดิมแทนชิ้นเก่า · แตะอีกครั้งถอด · ข้อมูลเก่าที่ใส่ชิ้นเดียวยังใช้ได้', async (b, base) => {
  const p = await open(b, base, { pet: { acc: 'bow' }, meta: OWN_ALL });
  await p.evaluate(() => goCol()); await p.getByTestId('col-acc:bow').waitFor();
  assert(await p.getByTestId('col-acc:bow').evaluate(e => e.classList.contains('on')), 'ข้อมูลเก่า bow ยังขึ้นว่าใส่อยู่');
  const tap = async k => { await p.getByTestId('col-acc:' + k).click(); return (await kmeta(p)).pet.acc };
  assert.strictEqual(await tap('oma-gaku'), 'bow,oma-gaku', 'โบว์ (หัว) กับเครื่องราง (คอ) ใส่พร้อมกันได้');
  assert.strictEqual(await tap('hanten'), 'bow,oma-gaku,hanten');
  assert.strictEqual(await tap('straw'), 'straw,oma-gaku,hanten', 'หมวกฟางแทนโบว์ในช่องหัว');
  assert.strictEqual(await tap('suzu'), 'straw,suzu,hanten', 'กระดิ่งแทนเครื่องราง');
  assert.strictEqual(await tap('straw'), 'suzu,hanten', 'แตะอีกครั้ง = ถอด');
  assert.strictEqual(await tap('suzu'), 'hanten'); assert.strictEqual(await tap('hanten'), 'none');
  // ภาพแมวรวมทุกชิ้น ต่างจากใส่ชิ้นเดียว (ทุกชิ้นเห็นพร้อมกัน ไม่ทับกันหาย)
  const r = await p.evaluate(() => { const T = PixelCat._t, s = a => JSON.stringify(T.frame('sit', 0, 'light', 'cream', a)), all = s('straw,suzu,yukata');
    return ['straw', 'suzu', 'yukata', 'straw,suzu', 'straw,yukata', 'suzu,yukata'].filter(a => s(a) === all) });
  assert.deepStrictEqual(r, [], 'ชิ้นที่หายไปเมื่อใส่รวม');
  assert.deepStrictEqual(p.errors, []);
});

test('ของตกแต่ง: ของใหม่ 20 ชิ้นเห็นในภาพแมวทุกท่า (51 ท่า)', async (b, base) => {
  const p = await open(b, base);
  const bad = await p.evaluate(ALL => { const T = PixelCat._t, out = [];
    for (const k of Object.keys(T.POSES)) { const g0 = JSON.stringify(T.frame(k, 0, 'light', 'cream', 'none'));
      for (const a of ALL) if (JSON.stringify(T.frame(k, 0, 'light', 'cream', a)) === g0) out.push(a + ' ' + k) }
    return out }, ALL);
  assert.deepStrictEqual(bad, [], 'ไม่เห็นของในท่า');
  assert.deepStrictEqual(p.errors, []);
});

test('ของตกแต่ง: ลายขนดำโหมดมืดเห็นทุกชิ้น · เสื้ออยู่ในทรงแมวไม่ทับอุ้งเท้า · ของบนหัวไม่บังตา · ไม่ล้นกรอบ 48 px', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(({ ALL, GARB, NEW }) => { const T = PixelCat._t, out = { dark: [], out: [], paw: [], eye: [], edge: [] };
    for (const k of ['sit', 'doze', 'loaf', 'curl', 'belly', 'bask', 'walkR', 'turnL', 'hang']) { const g0 = JSON.stringify(T.frame(k, 0, 'dark', 'black', 'none'));
      for (const a of ALL) if (JSON.stringify(T.frame(k, 0, 'dark', 'black', a)) === g0) out.dark.push(a + ' ' + k) }
    // อุ้งเท้าท่านั่งเริ่มแถว 41: ตั้งแต่แถวนั้นลงไปต้องเป็นสีของแมวเปล่าเท่านั้น (เงาใต้ชายเสื้อเปลี่ยนเฉดขนได้ไม่เกิน 12 จุด) ไม่มีสีของเสื้อและไม่มีจุดหาย
    for (const k of ['sit', 'doze', 'standR', 'walkL', 'turnR', 'loaf']) { const g0 = T.frame(k, 0, 'light', 'cream', 'none'), fur = new Set(g0.flat().filter(Boolean));
      for (const a of GARB) { const g = T.frame(k, 0, 'light', 'cream', a); let shade = 0;
        g.forEach((row, y) => row.forEach((v, x) => { if (v === g0[y][x]) return; if (!g0[y][x]) out.out.push([a, k, x, y].join()); if ((k === 'sit' || k === 'doze') && y >= 41) { shade++; if (!fur.has(v)) out.paw.push([a, k, x, y, v].join()); } })); if (shade > 12) out.paw.push(`${a} ${k} เปลี่ยน ${shade} จุด`); } }
    // ตา = จุดกลุ่ม e-1 (ซ้ายจอ) e1 (ขวาจอ) ของท่านั้น เผื่อข้างละ 1 จุด
    const eyes = (k, f) => ['e-1', 'e1'].map(s => T.POSES[k](f).decals.filter(d => d[3] === s)).map(D => [Math.min(...D.map(d => d[0])) - 1, Math.max(...D.map(d => d[0])) + 1, Math.min(...D.map(d => d[1])), Math.max(...D.map(d => d[1]))]);
    const s0 = T.frame('sit', 0, 'light', 'cream', 'none'); out.at = eyes('sit', 0);
    for (const a of NEW.head) { const g = T.frame('sit', 0, 'light', 'cream', a);
      for (const [x0, x1, y0, y1] of out.at) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y][x] !== s0[y][x]) out.eye.push([a, x, y].join()) }
    T.DUR.belly.forEach((_, f) => { const b0 = T.frame('belly', f, 'light', 'cream', 'none'), g = T.frame('belly', f, 'light', 'cream', 'megane');
      for (const [x, y, , s] of T.POSES.belly(f).decals) if (/^e-?1$/.test(s) && g[y][x] !== b0[y][x]) out.eye.push(['megane belly', f, x, y].join()) });
    for (const k of Object.keys(T.POSES)) for (const a of ['straw', 'knit', 'mant', 'randoseru', 'muffler']) { const g = T.frame(k, 0, 'light', 'cream', a), g0 = T.frame(k, 0, 'light', 'cream', 'none');
      g.forEach((row, y) => row.forEach((v, x) => { if (v && !g0[y][x] && (x === 0 || y === 0 || x === 47)) out.edge.push([a, k, x, y].join()) })) }
    return out }, { ALL, GARB, NEW });
  assert.deepStrictEqual(r.dark, [], 'ลายขนดำโหมดมืดไม่เห็นของ');
  assert.deepStrictEqual(r.out, [], 'เสื้อยื่นนอกทรงแมว');
  assert.deepStrictEqual(r.paw, [], 'ชายเสื้อทับอุ้งเท้า (ท่านั่งและนั่งสัปหงกแถว 41 ลงไป · แอปใช้ doze แทน loaf ตั้งแต่ v86)');
  assert.deepStrictEqual(r.at, [[17, 20, 24, 27], [28, 31, 24, 27]], 'ตาท่านั่งเป็นเม็ดถั่ว 2×4 สองข้าง');
  assert.deepStrictEqual(r.eye, [], 'ของบนหัวบังตา (แว่นต้องเห็นตาในเลนส์ · ท่าโชว์พุงตาห่างกว่าท่านั่ง เลนส์ตาม H.eyes)');
  assert.deepStrictEqual(r.edge, [], 'ของชนขอบภาพ 48 px (ถูกตัด)');
  assert.deepStrictEqual(p.errors, []);
});

test('ของตกแต่ง: แว่นตากลมทุกท่าทุกเฟรม ตา คิ้ว ปาก ที่อยู่บนกรอบคงสีเดิม (ไม่เป็นจุดสีอ่อน) · ท่าเงยมอง สัปหงก ยืดตัว โชว์พุง ตาและปากไม่อยู่บนกรอบ', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const T = PixelCat._t, E = T.lib.EYE, out = { color: [], on: [] }, nf = k => T.DUR[k] ? T.DUR[k].length : 1;
    for (const k of Object.keys(T.POSES)) for (let f = 0; f < nf(k); f++) { const g0 = T.frame(k, f, 'light', 'cream', 'none'), g = T.frame(k, f, 'light', 'cream', 'megane');
      g0.forEach((row, y) => row.forEach((v, x) => { if (v === E && g[y][x] !== v) out.color.push([k, f, x, y].join()) })) }
    // กรอบแว่น = พิกเซลที่แว่นเปลี่ยนเมื่อวาดแมวแบบไม่มีหน้า (ตัด decals ออก)
    for (const k of ['think', 'birdwatch', 'doze', 'stretchR', 'stretchL', 'belly']) { const orig = T.POSES[k];
      for (let f = 0; f < nf(k); f++) { const g0 = T.frame(k, f, 'light', 'cream', 'none'); let b0, b1;
        T.POSES[k] = ff => ({ ...orig(ff), decals: [] });
        try { b0 = T.frame(k, f, 'light', 'cream', 'none', 'noface'); b1 = T.frame(k, f, 'light', 'cream', 'megane', 'noface') } finally { T.POSES[k] = orig }
        g0.forEach((row, y) => row.forEach((v, x) => { if (v === E && v !== b0[y][x] && b1[y][x] !== b0[y][x]) out.on.push([k, f, x, y].join()) })) } }
    return out });
  assert.deepStrictEqual(r.color, [], 'ตา/คิ้ว/ปากบนกรอบแว่นเปลี่ยนเป็นสีอ่อน (สีอ่อนใช้เฉพาะบนขนเข้ม)');
  assert.deepStrictEqual(r.on, [], 'ตาหรือปากอยู่บนกรอบแว่น (เลนส์ตาม H.eyes ของท่านั้น)');
  assert.deepStrictEqual(p.errors, []);
});

test('ของตกแต่ง: ท่าเศร้าใส่แว่น ดันแว่นขึ้นหน้าผาก (แบบ ข) · ตา คิ้ว ปาก น้ำตา ไม่อยู่บนกรอบ · กรอบอยู่เหนือคิ้ว · ไม่ล้นหัว ทุกลายทุกเฟรม', async (b, base) => {
  const p = await open(b, base);
  const r = await p.evaluate(() => { const T = PixelCat._t, k = 'sad', orig = T.POSES[k], out = { on: [], low: [], out: [], none: 0 };
    for (const co of Object.keys(T.COATS)) for (const m of ['light', 'dark']) for (let f = 0; f < T.DUR[k].length; f++) {
      const g0 = T.frame(k, f, m, co, 'none'); let b0, b1;
      T.POSES[k] = ff => ({ ...orig(ff), decals: [] });
      try { b0 = T.frame(k, f, m, co, 'none', 'noface'); b1 = T.frame(k, f, m, co, 'megane', 'noface') } finally { T.POSES[k] = orig }
      let top = 99, fr = 0;
      g0.forEach((row, y) => row.forEach((v, x) => { if (v !== b0[y][x]) top = Math.min(top, y) }));
      b1.forEach((row, y) => row.forEach((v, x) => { if (v === b0[y][x]) return; fr++; const id = [co, m, f, x, y].join();
        if (g0[y][x] !== b0[y][x]) out.on.push(id); if (y >= top) out.low.push(id); if (b0[y][x] == null) out.out.push(id) }));
      if (!fr) out.none++ }
    return out });
  assert.strictEqual(r.none, 0, 'ทุกเฟรมเห็นแว่น');
  assert.deepStrictEqual(r.on, [], 'หน้า (ตา คิ้ว ปาก น้ำตา) อยู่บนกรอบแว่น');
  assert.deepStrictEqual(r.low, [], 'กรอบแว่นต้องอยู่เหนือคิ้วทั้งหมด (ดันขึ้นหน้าผาก)');
  assert.deepStrictEqual(r.out, [], 'แว่นยื่นออกนอกหัวแมว');
  assert.deepStrictEqual(p.errors, []);
});

test('ของตกแต่ง: คลังสะสมเป็นไอคอนพิกเซลเฉพาะชิ้นของ ไม่มีแมว · ไอคอนไม่ซ้ำกัน · ของที่ยังไม่มีบอกวิธีได้', async (b, base) => {
  const p = await open(b, base, { meta: { kbl: [['test:seed', 0, 1, 'ทดสอบ'], ['buy:acc:straw', 0, 1, 'ทดสอบ'], ['buy:acc:suzu', 0, 1, 'ทดสอบ']] } });
  await p.evaluate(() => goCol()); await p.getByTestId('col-acc:straw').waitFor();
  const r = await p.evaluate(() => { const ic = [...document.querySelectorAll('#pfcol ~ .pfg .accic')];
    return { n: ic.length, k: ic.map(c => c.dataset.k), w: ic.map(c => c.width + 'x' + c.height).filter(s => s !== '24x24'),
      blank: ic.filter(c => !c.getContext('2d').getImageData(0, 0, 24, 24).data.some(v => v)).map(c => c.dataset.k),
      uniq: new Set(ic.map(c => c.toDataURL())).size, cat: document.querySelectorAll('.pfth[data-acc]:not([data-acc="none"])').length,
      how: Object.fromEntries(['knit', 'kitsune', 'hachimaki', 'megane', 'oma-ken'].map(k => [k, document.querySelector(`.accic[data-k="${k}"]`).closest('.pfi').innerText.replace(/\s+/g, ' ')])) } });
  assert.strictEqual(r.n, 26); assert.deepStrictEqual(r.w, []); assert.deepStrictEqual(r.blank, []);
  assert.strictEqual(r.uniq, 26, 'ไอคอนไม่ซ้ำกัน');
  assert.strictEqual(r.cat, 0, 'ไม่มีภาพแมวใส่ของในคลัง');
  assert(r.how.knit.includes('ฤดูหนาว') && r.how.knit.includes('150 โคบัง'), r.how.knit);
  assert(r.how.kitsune.includes('ถุงโชคดี'), r.how.kitsune);
  assert(r.how.hachimaki.includes('แม่น 300 ข้อ'), r.how.hachimaki);
  assert(r.how.megane.includes('120 โคบัง'), r.how.megane);
  assert(r.how['oma-ken'].includes('ศาลเจ้า'), r.how['oma-ken']);
  await p.locator('.accic[data-k="straw"]').scrollIntoViewIfNeeded(); await snap(p, 'col-icons');
  assert.deepStrictEqual(p.errors, []);
});

test('ของตกแต่ง: ห้องแต่งตัวแบบ ข · ปุ่มแต่งตัว เปิดแมวตัวใหญ่ 3 แถว หัว/คอ/ตัว เริ่มด้วยไม่ใส่ · แตะแล้วแมวเปลี่ยนทันที · ของที่ยังไม่มีจางท้ายแถว · ถอดทั้งหมด · เสร็จ', async (b, base) => {
  const p = await open(b, base, { pet: { acc: 'bow' }, meta: { kbl: [['test:seed', 0, 1, 'ทดสอบ'], ...['bow', 'straw', 'suzu', 'yukata', 'scarf'].map(k => ['buy:acc:' + k, 0, 1, 'ทดสอบ'])] } });
  await p.evaluate(() => goProf()); await p.getByTestId('pf-dress').click();
  await p.getByTestId('dress').waitFor();
  const cat = () => p.getByTestId('dress-cat').evaluate(c => c.toDataURL());
  const rows = await p.evaluate(() => ['head', 'neck', 'body'].map(s => [...document.querySelectorAll(`[data-testid="dress-row-${s}"] button`)].map(e => [e.dataset.testid.slice(6), e.disabled, e.getAttribute('aria-pressed')])));
  assert.deepStrictEqual(rows[0].slice(0, 3), [['head-none', false, 'false'], ['bow', false, 'true'], ['straw', false, 'false']], 'แถวหัว: ไม่ใส่ → ของที่มี → ของที่ยังไม่มี');
  assert.strictEqual(rows[0].length, 10); assert.strictEqual(rows[1].length, 12); assert.strictEqual(rows[2].length, 7);
  assert(rows[0].slice(3).every(r => r[1]), 'ของที่ยังไม่มีกดไม่ได้');
  assert.deepStrictEqual(rows[1][0], ['neck-none', false, 'true'], 'คอยังไม่ใส่');
  assert((await p.getByTestId('dress-kitsune').innerText()).includes('ถุงโชคดี'), 'ของที่ยังไม่มีบอกวิธีได้');
  await snap(p, 'dress-open');
  const c0 = await cat();
  await p.getByTestId('dress-straw').click();
  assert.strictEqual((await kmeta(p)).pet.acc, 'straw', 'บันทึกทันที');
  assert.notStrictEqual(await cat(), c0, 'แมวเปลี่ยนทันที');
  await p.getByTestId('dress-suzu').click(); await p.getByTestId('dress-yukata').click();
  assert.strictEqual((await kmeta(p)).pet.acc, 'straw,suzu,yukata');
  assert.strictEqual(await p.getByTestId('dress-yukata').getAttribute('aria-pressed'), 'true');
  await snap(p, 'dress-full');
  await p.getByTestId('dress-head-none').click();
  assert.strictEqual((await kmeta(p)).pet.acc, 'suzu,yukata', 'ไม่ใส่ในแถวหัว = ถอดเฉพาะหัว');
  await p.getByTestId('dress-clear').click();
  assert.strictEqual((await kmeta(p)).pet.acc, 'none', 'ถอดทั้งหมด');
  await p.getByTestId('dress-done').click(); await p.getByTestId('dress').waitFor({ state: 'detached' });
  // ปุ่มแต่งตัวในคลังสะสมด้วย · โหมดมืด
  await p.evaluate(() => { writeStr('kn_theme', 'dark'); thApply(); goCol() });
  await p.getByTestId('col-dress').click(); await p.getByTestId('dress-yukata').click();
  await snap(p, 'dress-dark');
  assert.deepStrictEqual(p.errors, []);
  // กระต่ายไม่มีปุ่มแต่งตัว
  const r = await open(b, base, { pet: { sp: 1 } });
  await r.evaluate(() => goProf());
  assert.strictEqual(await r.getByTestId('pf-dress').count(), 0);
});

test('ของตกแต่ง: ลองใส่ในร้านออนไลน์รวมกับของที่ใส่อยู่ (แทนเฉพาะช่องเดียวกัน)', async (b, base) => {
  const p = await open(b, base, { pet: { acc: 'bow,scarf' }, meta: { kbl: [['test:seed', 500, 1, 'ทดสอบ'], ['buy:acc:bow', 0, 1, 'ทดสอบ'], ['buy:acc:scarf', 0, 1, 'ทดสอบ']] } });
  await p.getByTestId('nav-shop').click(); await p.getByTestId('shop-tab-acc').click();
  await (await item(p, 'acc:megane')).click();
  assert.strictEqual(await p.locator('[data-testid="shop-sheet"] canvas[data-acc]').first().getAttribute('data-acc'), 'megane,scarf', 'แว่นแทนโบว์ ผ้าพันคอยังอยู่');
  assert.deepStrictEqual(p.errors, []);
});
