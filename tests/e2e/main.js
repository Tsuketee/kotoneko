// e2e: การใช้งานหลัก (ตั้งค่าครั้งแรก นำทาง เรียน ทบทวน บทสนทนา ไวยากรณ์ ธีม) · สถิติ/ที่เก็บข้อมูล/โปรไฟล์อยู่ progress.js · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, fs, path, ROOT, test, fresh, snap } = require('./harness');

test('เปิดแอปครั้งแรก: เข้าหน้าตั้งค่า และตั้งค่าครบแล้วเข้าหน้าแรกได้', async (b, base) => {
  const p = await fresh(b, base, { seed: false });
  assert(await p.locator('text=ยินดีต้อนรับ').count());
  await p.evaluate(() => { obn('🐱 แมว'); document.getElementById('nm').value = 'มะลิ'; obt(); });
  // ขั้นชื่อเจ้าของ (v77): ช่องกรอก + ปุ่มข้าม · ตัดอักขระ HTML
  assert(await p.locator('button:text-is("ข้ามไปก่อน")').count() === 1 && await p.locator('#nm[placeholder="ชื่อของเธอ"]').count() === 1);
  await p.evaluate(() => { document.getElementById('nm').value = 'พ<อ>'; obt(); obn('N5'); obn('เพื่อไปสอบวัดระดับ JLPT'); obn('10'); });
  assert(await p.locator('nav#nav button').count() === 5);
  assert.deepStrictEqual(await p.evaluate(() => [M.me.name, M.pet.name, M.pet.owner, M.pet.lv, M.goal, M.pet.min]), ['พอ', 'มะลิ', undefined, 'N5', 10, undefined], 'คำตอบวันละกี่ข้อเป็นเป้าหมายต่อวันตัวเดียว (M.goal)');
  await p.evaluate(() => goProf());
  assert.match(await p.locator('#app').innerText(), /เจ้าของ\s*พอ/, 'บัตรโปรไฟล์แสดงชื่อเจ้าของ (หน้าแรกไม่มีคำทักทายแล้ว · เจ้าของสั่ง 2026-12-09)');
  assert.deepStrictEqual(p.errors, []);
});

test('เปิดแอปครั้งแรก: ข้ามชื่อเจ้าของได้ แล้วตั้งทีหลังจากบัตรโปรไฟล์', async (b, base) => {
  const p = await fresh(b, base, { seed: false });
  await p.evaluate(() => { obn('🐱 แมว'); document.getElementById('nm').value = 'มะลิ'; obt(); });
  await p.locator('button:text-is("ข้ามไปก่อน")').click();
  await p.evaluate(() => { obn('N5'); obn('เพื่อไปสอบวัดระดับ JLPT'); obn('10'); });
  assert.deepStrictEqual(await p.evaluate(() => [M.me.name, M.pet.name]), ['', 'มะลิ']);
  await p.evaluate(() => goProf());
  await p.locator('.idr .mnl:text-is("ตั้งชื่อของเธอ")').click();
  await p.fill('#pfow', 'พอ'); await p.locator('.cov button:text-is("บันทึก")').click();
  assert.deepStrictEqual(await p.evaluate(() => [M.me.name, M.pet.name, JSON.parse(localStorage.getItem('kn_meta')).me.name]), ['พอ', 'มะลิ', 'พอ']);
  assert(/เจ้าของ\s*พอ/.test(await p.locator('.idr').first().innerText()));
  await p.evaluate(() => goMe('menu'));
  assert((await p.locator('.mnh').innerText()).includes('พอ') && (await p.locator('.mnh').innerText()).includes('เจ้าของมะลิ'));
  assert.deepStrictEqual(p.errors, []);
});

test('นำทางครบ 5 หมวด (และหน้าผิดบ่อยในความคืบหน้า) ไม่มี error', async (b, base) => {
  const p = await fresh(b, base);
  for (const t of ['learn', 'mis', 'stats', 'shop', 'me', 'home']) { await p.evaluate(t => goTab(t), t); assert((await p.locator('#app').innerText()).length > 10, t); }
  assert.deepStrictEqual(p.errors, []);
});

test('คันจิ: เปิดการ์ด พลิก ตอบ "จำได้" แล้วบันทึกความคืบหน้า', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => openDs('k'));
  await p.locator('#app .card').first().click();
  await p.locator('button:text-is("จำได้")').click();
  const saved = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('kn5') || '{}')).length);
  assert(saved >= 1);
  // ข้อมูลคุนแยกโอกุริงานะด้วย . (よ.っつ) แต่บนจอแสดงเป็นวงเล็บ และเสียงอ่านตัดโอกุริงานะออก (เหมือนก่อนเปลี่ยนรูปแบบข้อมูล)
  const kun = await p.evaluate(() => ['四', '生', '空'].map(c => { const x = K.find(k => k.k === c); return [x.u, rd(x), speakFor(x)] }));
  assert.deepStrictEqual(kun, [
    ['よん・よ.っつ', 'シ ・ よん・よ(っつ)', 'よん'],
    ['い.きる・う.まれる', 'セイ/ショウ ・ い(きる)・う(まれる)', 'い'],
    ['そら・あ.く・から', 'クウ ・ そら・あ(く)・から', 'そら'],
  ]);
  assert.deepStrictEqual(p.errors, []);
});

test('ทุกชุดข้อมูล (คานะ/คันจิ/คำคันจิ/คำศัพท์) เปิดได้และทำควิซได้', async (b, base) => {
  const p = await fresh(b, base);
  for (const k of ['a', 'k', 'w', 'v']) {
    await p.evaluate(k => { openDs(k); mode = 'quiz'; go(); }, k);
    assert(await p.locator('.ch button').count() >= 2, 'ควิซ ' + k);
    await p.locator('.ch button').first().click();
  }
  assert.deepStrictEqual(p.errors, []);
});

test('บทสนทนา: ไล่ทุกบทได้ สลับฟุริงะนะได้ และกด "อ่านจบ" บันทึกภารกิจ', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => { tab = 'learn'; nv('d') });
  const n = await p.evaluate(() => D.length);
  for (let i = 0; i < n; i++) { await p.evaluate(i => dgo(i), i); assert(await p.locator('.dr').count() >= 3, 'บทที่ ' + i); }
  await p.evaluate(() => dgo(0));
  assert(await p.locator('ruby').count() > 0);
  await p.locator('button:text-is("ふりがな")').click();
  assert.strictEqual(await p.locator('ruby').count(), 0);
  await p.locator('button:has-text("อ่านจบแล้ว")').click();
  assert(await p.evaluate(() => M.pet.d.r.length) === 1);
  assert.deepStrictEqual(p.errors, []);
});
test('บทสนทนา: สีวงกลมผู้พูดคงที่ต่อตัวละคร (เจ้าของเลือก 2026-12-08: คงสีเดิม แก้แค่ けん เป็นสีเขียว) · ในบทเดียวกันไม่มีสีซ้ำ รวมผู้พูดที่ไม่มีในตาราง (แพ็ก N4/N3)', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => { tab = 'learn'; nv('d') });
  const cast = () => p.locator('.dcast span').evaluateAll(es => es.map(e => [e.innerText.slice(1).trim(), e.querySelector('.av').getAttribute('style').replace('background:', '')]));
  const seen = {};
  for (let i = 0, n = await p.evaluate(() => D.length); i < n; i++) {
    await p.evaluate(i => dgo(i), i);
    const c = await cast(), cols = c.map(x => x[1]);
    assert.strictEqual(new Set(cols).size, cols.length, 'บทที่ ' + (i + 1) + ' สีซ้ำ ' + JSON.stringify(c));
    for (const [n, col] of c) { assert(!seen[n] || seen[n] === col, n + ' สีไม่คงที่'); seen[n] = col; }
    const bub = await p.locator('.dr > .av').evaluateAll(es => es.map(e => e.getAttribute('style')));
    assert(bub.every(st => cols.some(col => st === 'background:' + col)), 'วงกลมในบทพูดสีเดียวกับรายชื่อ');
  }
  assert.deepStrictEqual(seen, { さくら: '#c98a2c', けん: '#5c8f70', ゆい: '#b9708c', たくや: '#5a82a6', ミナ: '#8a77a8', ジョン: '#c9674f', てんいん: '#8a77a8', おきゃくさん: '#c9674f', たなか: '#a07a56', おかあさん: '#4f9494' });
  await p.evaluate(() => dgo(0)); await snap(p, 'dlg-colors');
  await p.evaluate(() => { D[0].turns = [['あう', 'はい。'], ['あて', 'はい。'], ['さくら', 'はい。'], ['{今日|きょう}', 'はい。']]; dgo(0); });
  const c = await cast();
  assert.strictEqual(new Set(c.map(x => x[1])).size, 4, 'ชื่อที่แฮชได้สีเดียวกับ さくら ยังได้สีไม่ซ้ำ ' + JSON.stringify(c));
  assert.strictEqual(c.find(x => x[0] === 'さくら')[1], '#c98a2c', 'ตัวละครในตารางได้สีของตัวเองก่อน');
  assert.deepStrictEqual(p.errors, []);
});
test('บทสนทนา: คำแปลรายบรรทัด ผู้พูด|ประโยค|คำแปล อ่านถูกแม้มีฟุริงะนะ · ปุ่ม "คำแปล" ขึ้นเฉพาะบทที่มีคำแปล ปิดไว้ก่อน กดแล้วเห็นใต้ทุกบรรทัด', async (b, base) => {
  const p = await fresh(b, base);
  // รูปแบบข้อมูล: | ในฟุริงะนะไม่ถูกตัดเป็นคำแปล · ไม่มีคำแปลได้
  const parsed = await p.evaluate(() => parseD('@1|ทดสอบ (สุภาพ)\nけん|{今日|きょう}はいい{天気|てんき}ですね。|วันนี้อากาศดีนะครับ\nさくら|{今日|きょう}は。\nさくら|はい。|<b>ค่ะ</b>')[0].turns);
  assert.deepStrictEqual(parsed, [['けん', '{今日|きょう}はいい{天気|てんき}ですね。', 'วันนี้อากาศดีนะครับ'], ['さくら', '{今日|きょう}は。'], ['さくら', 'はい。', '<b>ค่ะ</b>']]);
  // ข้อมูลจริงทุกบทมีคำแปลแล้ว (npm run validate:data ตรวจ) → มีปุ่มทุกบท
  await p.evaluate(() => { tab = 'learn'; nv('d') });
  for (let i = 0, n = await p.evaluate(() => D.length); i < n; i++) { await p.evaluate(i => dgo(i), i); assert.strictEqual(await p.getByTestId('dlg-translate').count(), 1, 'บทที่ ' + (i + 1)); }
  // บทที่ไม่มีคำแปล (ลบออกในหน้านี้เท่านั้น): ไม่มีปุ่ม
  await p.evaluate(() => { D[0].turns.forEach(t => { t.length = 2 }); dgo(0); });
  assert.strictEqual(await p.getByTestId('dlg-translate').count(), 0);
  // ใส่คำแปลให้บทแรก (ข้อมูลทดสอบ ไม่ใช่เนื้อหาจริง) → มีปุ่ม ปิดไว้ก่อน → กดแล้วเห็นครบทุกบรรทัด → กดอีกครั้งซ่อน
  const n = await p.evaluate(() => { D[0].turns.forEach((t, i) => { t[2] = i === 0 ? '<b>แปล</b>' : 'แปล ' + i }); render(); return D[0].turns.length; });
  const btn = p.getByTestId('dlg-translate');
  assert.strictEqual(await btn.getAttribute('aria-pressed'), 'false');
  assert.strictEqual(await p.getByTestId('dlg-translation').count(), 0);
  await btn.click();
  assert.strictEqual(await p.getByTestId('dlg-translation').count(), n);
  await snap(p, 'translation-on');
  assert.strictEqual(await p.getByTestId('dlg-translation').first().innerText(), '<b>แปล</b>', 'คำแปลต้องแสดงเป็นข้อความ ไม่ใช่ HTML');
  assert.strictEqual(await p.locator('.dtr b').count(), 0);
  await p.getByTestId('dlg-translate').click();
  assert.strictEqual(await p.getByTestId('dlg-translation').count(), 0);
  assert.deepStrictEqual(p.errors, []);
});

test('เครดิต KanjiVG: มีในหน้าโปรไฟล์พร้อมลิงก์และสัญญาอนุญาต และอยู่ในหัวไฟล์ strokes.js', async (b, base) => {
  const hd = fs.readFileSync(path.join(ROOT, 'js/data/strokes.js'), 'utf8').slice(0, 1500);
  assert(hd.includes('kanjivg.tagaini.net') && hd.includes('CC BY-SA 3.0') && hd.includes('Ulrich Apel'));
  const notice = fs.readFileSync(path.join(ROOT, 'NOTICE.md'), 'utf8');
  assert(notice.includes('KanjiVG') && notice.includes('KANJIDIC2'));
  const p = await fresh(b, base);
  await p.evaluate(() => goMe('credits'));
  const links = await p.locator('#credits a').evaluateAll(a => a.map(x => x.href));
  assert(links.includes('https://kanjivg.tagaini.net/') && links.some(l => l.includes('creativecommons.org/licenses/by-sa/3.0')), links.join());
  assert(links.some(l => l.includes('edrdg.org/wiki') && l.includes('KANJIDIC')) && links.some(l => l.includes('edrdg.org/edrdg/licence')), 'ขาดเครดิต KANJIDIC2');
  assert.strictEqual(await p.locator('#credits a[target=_blank][rel~=noopener]').count(), links.length, 'ลิงก์ภายนอกทุกลิงก์ต้องมี target=_blank rel=noopener');
  assert.deepStrictEqual(p.errors, []);
});

test('ทบทวนแบบเว้นระยะ: ขั้นบันได ตอบผิดลดครึ่ง ฝึกก่อนครบกำหนดไม่ขยับ และเกณฑ์จำได้แม่น', async (b, base) => {
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    const DAY = 864e5, T = 1e12, mid = () => 0.5, o = {};
    // ข้อใหม่ตอบถูก -> ขั้น 1 นัดใน 10 นาที
    let s = srsNext(undefined, true, T, mid); o.first = [s.b, s.d - T];
    // ตอบถูกตอนครบกำหนดทุกครั้ง: ขั้นขึ้นทีละ 1 ช่วงห่างเพิ่มขึ้นเรื่อยๆ ถึงขั้นสูงสุดแล้วไม่เกิน
    const steps = []; let t = T; s = undefined;
    for (let i = 0; i < 12; i++) { s = srsNext(s, true, t, mid); steps.push([s.b, Math.round((s.d - t) / DAY * 100) / 100]); t = s.d; }
    o.steps = steps;
    // ช่วงห่างที่ขั้น >=3 สุ่มเยื้องได้ไม่เกิน ±10%
    const lo = srsNext({ b: 3, d: 0 }, true, T, () => 0), hi = srsNext({ b: 3, d: 0 }, true, T, () => 0.999999);
    o.jit = [(lo.d - T) / IV[4], (hi.d - T) / IV[4]];
    // ตอบผิด: ขั้นลดครึ่ง (ปัดลง) ผิดนับเพิ่ม นัดใน 30 วินาที
    o.wrong = [8, 5, 3, 1, 0].map(b => { const w = srsNext({ b, w: 1, d: T }, false, T, mid); return [w.b, w.w, w.d - T]; });
    // ตอบถูกตอนยังไม่ครบกำหนด (ฝึกสุ่ม): ไม่ขยับขั้นและนัดเดิม
    const early = srsNext({ b: 2, w: 0, d: T + 5 * DAY }, true, T, mid); o.early = [early.b, early.d - T];
    // ถึง MASTERY ล้างจำนวนผิด
    o.master = srsNext({ b: MASTERY - 1, w: 4, d: T }, true, T, mid).w;
    // ข้อมูลเดิมที่เก็บไว้ (b สูงสุด 5) ยังใช้ต่อได้ และ input ไม่ถูกแก้
    const old = { b: 5, w: 0, d: T }; const next = srsNext(old, true, T, mid); o.old = [old.b, next.b];
    o.cfg = [IV.length, MASTERY, IV.every((v, i) => i < 2 || v > IV[i - 1])];
    return o;
  });
  assert.deepStrictEqual(r.first, [1, 600000]);
  assert.deepStrictEqual(r.steps.map(x => x[0]), [1, 2, 3, 4, 5, 6, 7, 8, 8, 8, 8, 8]);
  assert.deepStrictEqual(r.steps.slice(0, 5).map(x => x[1]), [0.01, 1, 3, 7, 16]);
  assert(r.steps[7][1] === 150 && r.steps[11][1] === 150, 'ขั้นสูงสุดต้องคงที่ 150 วัน ' + JSON.stringify(r.steps));
  assert(r.jit[0] >= 0.9 - 1e-9 && r.jit[1] <= 1.1 + 1e-9 && r.jit[0] < r.jit[1], JSON.stringify(r.jit));
  assert.deepStrictEqual(r.wrong, [[4, 2, 30000], [2, 2, 30000], [1, 2, 30000], [0, 2, 30000], [0, 2, 30000]]);
  assert.deepStrictEqual(r.early, [2, 5 * 864e5]);
  assert.strictEqual(r.master, 0);
  assert.deepStrictEqual(r.old, [5, 6]);
  assert.deepStrictEqual(r.cfg, [9, 4, true]);
  // นำไปใช้จริงในหน้าเรียน: ตอบถูกในการ์ดแล้วบันทึกขั้น 1 และผิดแล้วลดขั้น
  await p.evaluate(() => { openDs('k'); cur = K[0]; fl = true; render(); });
  await p.locator('button:text-is("จำได้")').click();
  assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kn5'))[K[0].k].b), 1);
  assert.deepStrictEqual(p.errors, []);
});

test('ไวยากรณ์: เปิดรายการ อ่านบท ทำแบบฝึกหัด ผ่าน/ไม่ผ่าน บันทึกและส่งออกความคืบหน้า', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => goTab('learn')); await p.evaluate(() => { tab = 'learn'; nv('n5'); });
  await p.locator('.pc:has-text("ไวยากรณ์")').click();
  assert.strictEqual(await p.locator('.pc .gp').count(), await p.evaluate(() => G.length));
  await p.locator('.pc').first().click();
  assert(await p.locator('.gn').count() >= 3 && await p.locator('.ge').count() >= 4 && await p.locator('ruby').count() > 0);
  await p.locator('button:text-is("ふりがな")').click(); assert.strictEqual(await p.locator('ruby').count(), 0);
  // ตอบผิดหมด -> ไม่ผ่าน ขั้นไม่ขึ้น
  await p.locator('button:has-text("ลองทำแบบฝึกหัด")').click();
  const n = await p.evaluate(() => gq.length);
  for (let i = 0; i < n; i++) {
    const wrong = await p.evaluate(() => gq[gqi].opts.findIndex(o => !o.ok));
    await p.locator('.ch button').nth(wrong).click();
    assert(await p.locator('.gw .no-i').count() === 1 && await p.locator('.gw .ok-i').count() === 0);
    await p.locator('.btns .nx').click();
  }
  assert((await p.locator('.card').innerText()).includes('0/' + n));
  let kg = await p.evaluate(() => JSON.parse(localStorage.getItem('kg1'))['1']);
  assert.strictEqual(kg.b, 0); assert.strictEqual(kg.w, 1); assert.strictEqual(kg.best, 0);
  // ตอบถูกหมด -> ผ่าน ขั้น 1
  await p.locator('button:text-is("ทำอีกครั้ง")').click();
  for (let i = 0; i < n; i++) {
    const right = await p.evaluate(() => gq[gqi].opts.findIndex(o => o.ok));
    await p.locator('.ch button').nth(right).click();
    assert(await p.locator('.gw .ok-i').count() === 1 && await p.locator('.gw .no-i').count() === 0);
    await p.locator('.btns .nx').click();
  }
  assert((await p.locator('.card').innerText()).includes('ผ่านแล้ว'));
  kg = await p.evaluate(() => JSON.parse(localStorage.getItem('kg1'))['1']);
  assert.strictEqual(kg.b, 1); assert.strictEqual(kg.best, n);
  // ผิดได้ 1 ข้อยังผ่าน
  await p.evaluate(() => { gi = 1; gstart(); });
  const m = await p.evaluate(() => gq.length);
  for (let i = 0; i < m; i++) {
    const idx = await p.evaluate(i => gq[gqi].opts.findIndex(o => i === 0 ? !o.ok : o.ok), i);
    await p.locator('.ch button').nth(idx).click(); await p.locator('.btns .nx').click();
  }
  assert((await p.locator('.card').innerText()).includes('ผ่านแล้ว'));
  // ไม่ล้นจอ iPad และส่งออกมี kg1
  assert(await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth) <= 0);
  await p.evaluate(() => goTab('stats'));
  assert(await p.locator('[data-testid=stats-cat]:has-text("ไวยากรณ์")').count() === 1);
  await p.evaluate(() => goMe('backup'));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('button:text-is("ส่งออก")').click()]);
  const f = path.join(require('os').tmpdir(), 'kanji-e2e-g-' + Date.now() + '.json'); await dl.saveAs(f);
  const o = JSON.parse(fs.readFileSync(f, 'utf8')); fs.unlinkSync(f);
  assert(o.data.kg1 && o.data.kg1['1'] && o.data.kg1['2']);
  // เปิดแอปใหม่แล้วความคืบหน้าไวยากรณ์อ่านกลับมาครบ (GS โหลดจาก kg1 ตอนเริ่ม)
  await p.reload();
  assert.deepStrictEqual(await p.evaluate(() => GS), o.data.kg1);
  assert.deepStrictEqual(p.errors, []);
});

test('ธีม A และไอคอนเส้น: ตัวแปรสีครบทั้งสองโหมด, สีตอบผิดแยกจากสีหลัก, ไม่มีอิโมจิในหน้าจอ (ยกเว้นตัวสัตว์เลี้ยงชั่วคราว)', async (b, base) => {
  const css = fs.readFileSync(path.join(ROOT, 'css/style.css'), 'utf8');
  for (const v of ['--bg', '--fg', '--mut', '--card', '--ac', '--onac', '--ok', '--err', '--hl', '--bd']) assert((css.match(new RegExp(v + ':', 'g')) || []).length >= 3, 'ธีมต้องกำหนด ' + v + ' ทั้งสว่าง/มืด(2 แบบ)');
  assert(/--ac:#b45428/.test(css), 'สีหลักของธีม A');
  assert(!/\.ch \.w\{[^}]*var\(--ac\)/.test(css), 'สีตอบผิดต้องใช้ --err ไม่ใช่ --ac');
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  const tok = (src, name) => (src.match(new RegExp(name + ':(#[0-9a-fA-F]{6})')) || [])[1];
  const light = css.split('\n')[0], dark = css.split('\n')[1];
  for (const [src, nm] of [[light, 'สว่าง'], [dark, 'มืด']]) {
    for (const [fg, bg, min] of [['--fg', '--bg', 7], ['--mut', '--bg', 4.5], ['--ac', '--bg', 4.5], ['--err', '--bg', 4.5], ['--ok', '--bg', 4.5], ['--onac', '--ac', 4.5], ['--onac', '--ok', 3.5], ['--onac', '--err', 3.5]]) {
      const f = tok(src, fg), g = tok(src, bg); assert(f && g, nm + ' ไม่พบ ' + fg + '/' + bg);
      assert(cr(f, g) >= min, `${nm}: ${fg} บน ${bg} คอนทราสต์ ${cr(f, g).toFixed(2)} < ${min}`);
    }
  }
  const p = await fresh(b, base);
  const emo = /[\u2600-\u27BF\u{1F300}-\u{1FAFF}]|\uFE0F/u, bad = [];
  const scan = async (label) => { const t = (await p.evaluate(() => document.getElementById('app').innerText + document.getElementById('nav').innerText)).replace(/[\u{1F431}\u{1F430}\u{1F436}]/gu, ''); const m = t.match(new RegExp(emo.source, 'gu')) || []; if (m.length) bad.push(label + ': ' + m.join('')); };
  await p.evaluate(() => { M.pet.energy = 100; }); await scan('home');
  for (const t of ['learn', 'mis', 'stats', 'shop', 'me']) { await p.evaluate(t => goTab(t), t); await scan(t); }
  await p.evaluate(() => { tab = 'learn'; nv('n5'); }); await scan('path');
  await p.evaluate(() => openDs('g')); await scan('grammar'); await p.evaluate(() => { gOpen(0); gstart(); gpick(0); }); await scan('quiz'); await p.evaluate(() => { gqi = gq.length; gfinish(); render(); }); await scan('result');
  await p.evaluate(() => { tab = 'learn'; nv('d'); dgo(0); }); await scan('dialogue');
  assert.deepStrictEqual(bad, [], 'อิโมจิหลงเหลือ');
  assert.deepStrictEqual(p.errors, []);
});
// corrections-log "ต้นแบบหน้าจอที่เลียนของจริง … ไม่ใช่ปุ่มสีเรียบๆ" ครบ 3 ครั้ง 2026-12-16 (B3): ปุ่มปิดของหน้าต่างที่มีธีมต้องเป็นแบบของหน้าต่างนั้น
test('หน้าต่างที่มีธีม: ปุ่มปิดเป็นแบบของหน้าต่างนั้น (สมุดเควส = ที่คั่นหนังสือพิกเซล) ไม่ใช่ปุ่มพื้นฐาน "ปิด" หรือวงกลมขาว', async (b, base) => {
  const p = await fresh(b, base);
  for (const [name, open, tid] of [['สมุดเควส', () => { goTab('home'); qbOpen(); }, 'quest-close']]) {
    await p.evaluate(open);
    const x = p.getByTestId(tid);
    const r = await x.evaluate(e => ({ cls: e.className, text: e.innerText.trim(), label: e.getAttribute('aria-label') || '', pixel: !!e.querySelector('svg[shape-rendering="crispEdges"]'), bg: getComputedStyle(e).backgroundColor }));
    assert(!/\bsec\b/.test(r.cls) && r.text === '' && /^ปิด/.test(r.label), name + ': ไม่ใช่ปุ่มพื้นฐานที่เขียนว่า "ปิด" ' + JSON.stringify(r));
    assert(r.pixel && /rgba\(0, 0, 0, 0\)|transparent/.test(r.bg), name + ': ปุ่มปิดเป็นภาพพิกเซลเข้าชุดกับหน้าต่าง ไม่มีพื้นวงกลมทั่วไป ' + JSON.stringify(r));
    await x.click();
    assert.strictEqual(await p.getByTestId(tid).count(), 0, name + ': กดแล้วปิด');
  }
  assert.deepStrictEqual(p.errors, []);
});
