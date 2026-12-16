// e2e: สัตว์เลี้ยง บทพูด ภารกิจรายวัน · แมวพิกเซลอยู่ cat.js cat-room.js · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, tplRe, test, fresh, newPage, SEED, snap, quest } = require('./harness');

test('สัตว์เลี้ยง: บทพูดตามช่วงเวลาและฤดูคงที่ในชั่วโมงเดียว, เหตุการณ์ต่างๆ, ข้อความเด้งต่อคิว', async (b, base) => {
  const p = await fresh(b, base);
  const at = async (iso) => { await p.clock.setFixedTime(new Date(iso)); };
  const lines = await p.evaluate(() => TR[0].s);
  const say = (dn = 0) => p.evaluate(dn => { const q = M.pet; return psay(q, dn); }, dn);
  // นิสัย 0 เจอกันวันนี้: dn=0 และ rv=วันนี้ => first ; ปิดโดยตั้ง rv เป็นวันเก่า
  await p.evaluate(() => { M.pet.trait = 0; M.pet.rv = '2000-01-01'; M.pet.back = null; });
  const slots = [['2026-11-11T10:10:00', 'morning'], ['2026-11-11T14:00:00', 'noon'], ['2026-11-11T18:30:00', 'evening'], ['2026-11-11T22:00:00', 'night'], ['2026-11-11T02:00:00', 'late'],
    // v116 ตามฤดูแบบญี่ปุ่น: ชั่วโมง 05 09 13 17 21 · เดือนเดียวกับฉาก (พ.ย. = ใบไม้ร่วง)
    ['2026-11-11T09:10:00', 'autumn'], ['2027-01-11T13:00:00', 'winter'], ['2026-04-11T17:30:00', 'spring'], ['2026-07-11T21:05:00', 'summer'], ['2026-07-11T05:20:00', 'summer']];
  for (const [iso, key] of slots) {
    await at(iso); await p.evaluate(() => { M.pet.lastTs = Date.now(); M.pet.back = null; }); // ข้ามเดือนแล้วไม่นับเป็นกลับมาหลังหาย
    const a = await say(), b2 = await say(), c = await say();
    assert(lines[key].includes(a), key + ' ต้องอยู่ในรายการ: ' + a);
    assert(a === b2 && b2 === c, key + ' ต้องคงที่ภายในชั่วโมงเดียว');
  }
  // ต่างชั่วโมง/ต่างวัน อย่างน้อยหนึ่งช่วงที่มีสองประโยคต้องเลือกได้ครบทั้งสองประโยคในหลายวัน
  const seen = new Set();
  for (let d = 1; d <= 20; d++) { await at(`2026-11-${String(d).padStart(2, '0')}T10:10:00`); if (d === 1) await p.evaluate(() => { M.pet.lastTs = Date.now(); M.pet.back = null; }); seen.add(await say()); }
  assert.strictEqual(seen.size, 2, 'ควรเห็นทั้งสองประโยคเช้าในหลายวัน');
  // ประโยคตามฤดูไม่ถูกประโยคประจำสถานที่ทับ (psayG = false) · ประโยคตามช่วงเวลายังให้สถานที่ทับได้
  await at('2026-11-11T09:10:00'); assert.strictEqual(await p.evaluate(() => (psay(M.pet, 0), psayG)), false, 'ฤดู: ไม่ใช่ประโยคทั่วไป');
  await at('2026-11-11T10:10:00'); assert.strictEqual(await p.evaluate(() => (psay(M.pet, 0), psayG)), true, 'ช่วงเวลา: ประโยคทั่วไป');
  // ภารกิจ: บางส่วน / ครบ
  await at('2026-11-11T09:10:00');
  await p.evaluate(() => { pens(); M.pet.d.done = { rev: 1 }; });
  assert(lines.partial.includes(await say(1)));
  assert(lines.done.includes(await say(3)));
  // เจอกันครั้งแรก / กลับมาหลังหาย
  await p.evaluate(() => { M.pet.rv = dstr(new Date()); });
  assert(lines.first.includes(await say(0)));
  await p.evaluate(() => { M.pet.rv = '2000-01-01'; M.pet.last = '2026-11-01'; M.pet.lastTs = Date.now() - 5 * 864e5; });
  assert(lines.back.includes(await say(0)));
  // ให้อาหาร (ตู้กับข้าว): มีข้าวปั้น -> ประโยค feed + ความสนิท +10 ไม่ใช้ Energy ; ตู้ว่าง -> ประโยค hungry
  const toastText = () => p.evaluate(() => { const e = document.querySelectorAll('.toast'); return e.length ? e[e.length - 1].innerText : ''; });
  await p.evaluate(() => { M.pet.energy = 100; M.pet.bond = 0; M.pet.food = { onigiri: 1 }; M.pet.hg = 80; M.pet.ht = Date.now(); pfood('onigiri'); });
  let tx = await toastText(); assert(lines.feed.some(l => tx.includes(l)), 'feed: ' + tx);
  assert.deepStrictEqual(await p.evaluate(() => [M.pet.energy, M.pet.bond, M.pet.food.onigiri]), [100, 10, 0]);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(e => e.remove()); document.querySelectorAll('.cov').forEach(e => e.remove()); M.pet.food = {}; pfeed(); });
  await p.waitForTimeout(2500); tx = await toastText();
  assert(lines.hungry.some(l => tx.includes(l)), 'hungry: ' + tx);
  // โตเป็นร่าง 2 และ 3 : เด้งเฉพาะตอนข้ามขั้น
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(e => e.remove()); toastFree = 0; M.pet.bond = 30; pbond(5); });
  assert.strictEqual(await p.locator('.toast').count(), 0, 'ยังไม่ข้ามขั้นต้องไม่เด้ง');
  await p.evaluate(() => pbond(10)); tx = await toastText(); assert(lines.lv2.some(l => tx.includes(l)), 'lv2: ' + tx);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(e => e.remove()); toastFree = 0; M.pet.bond = 115; pbond(10); });
  tx = await toastText(); assert(lines.lv3.some(l => tx.includes(l)), 'lv3: ' + tx);
  // เหรียญ: ครั้งแรกจำระดับไว้เฉยๆ ; พอข้าม 25 ข้อค่อยเด้ง ; ไม่เด้งซ้ำ
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(e => e.remove()); toastFree = 0; delete M.pet.bd; pbadge(); });
  assert.strictEqual(await p.locator('.toast').count(), 0); assert.strictEqual(await p.evaluate(() => M.pet.bd), 0);
  await p.evaluate(() => { const o = {}; for (let i = 0; i < 25; i++) o['k' + i] = { b: MASTERY, w: 0, d: 1 }; localStorage.setItem('kw1', JSON.stringify(o)); pbadge(); });
  tx = await toastText(); assert(lines.b25.some(l => tx.includes(l)), 'b25: ' + tx);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(e => e.remove()); pbadge(); });
  assert.strictEqual(await p.locator('.toast').count(), 0, 'ไม่ควรเด้งเหรียญซ้ำ');
  // ถึงเป้ารายวัน: streak 3 -> ประโยค s3 ; ไม่ใช่ milestone -> goal
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(e => e.remove()); toastFree = 0; const g = M.goal; M.days = {}; for (const n of [1, 2]) { const d = new Date(); d.setDate(d.getDate() - n); M.days[dstr(d)] = g; } M.days[dstr(new Date())] = g - 1; tick(); });
  tx = await toastText(); assert(lines.s3.some(l => tx.includes(l)), 's3: ' + tx);
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(e => e.remove()); toastFree = 0; M.days = {}; M.days[dstr(new Date())] = M.goal - 1; tick(); });
  tx = await toastText(); assert(lines.goal.some(l => tx.includes(l)), 'goal: ' + tx);
  // ข้อความเด้งหลายอันต่อคิว: แสดงอันแรกทันที อันสองรอจนอันแรกหาย
  await p.evaluate(() => { document.querySelectorAll('.toast').forEach(e => e.remove()); toastFree = 0; toast('คิว1'); toast('คิว2'); });
  assert.deepStrictEqual(await p.locator('.toast').allInnerTexts(), ['คิว1']);
  await p.waitForTimeout(2600);
  assert.deepStrictEqual(await p.locator('.toast').allInnerTexts(), ['คิว2']);
  assert.deepStrictEqual(p.errors, []);
});

// ภารกิจรายวัน 5 อย่าง (เจ้าของอนุมัติ 2026-12-09 · หน้าเทียบ https://claude.ai/artifact/AD4MpYe9a45D7mQWUfKYQC): ประจำ 3 + พิเศษ 2 หมุนเวียนตามวันที่จาก 6 แบบ
// เจ้าของอนุมัติ 2026-12-15: ภารกิจประจำ "เสี่ยงเซียมซีวันนี้" หลังปลดล็อกศาลเจ้า · ก่อนปลดล็อกขึ้นจางเป็นเป้าหมายถัดไป (ไม่นับ) · รางวัลเท่าภารกิจประจำอื่น +20 Energy +2 ความสนิท +5 โคบัง
test('ภารกิจรายวัน: เซียมซีวันนี้ ศาลเจ้ายังล็อก = แถวจางบอกคำที่ต้องจำ ไม่นับ (แตะแล้วเปิดแผนที่) · ปลดล็อกแล้ว = ภารกิจประจำ เสี่ยงเซียมซีแล้วรับ +20 Energy +2 ความสนิท +5 โคบัง · เสี่ยงซ้ำไม่นับซ้ำ', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => { M.pet.d = null; pens(); M.pet.d.sp = ['care', 'gram']; saveM(); goTab('home'); });
  await quest(p);
  const lock = p.getByTestId('mission-omi-lock');
  assert.strictEqual(await lock.count(), 1, 'ศาลเจ้ายังล็อก: มีแถวเซียมซีแบบจาง');
  assert.match(await lock.innerText(), /เซียมซี[\s\S]*อีก 10 คำ/, 'บอกจำนวนคำที่ต้องจำ');
  assert.strictEqual(await p.getByTestId('mission-omi').count(), 0);
  assert.strictEqual(await p.locator('.hmis .pzm').count(), 5, 'ยังล็อก: ภารกิจนับ 5 อย่างเหมือนเดิม');
  assert.match(await p.getByTestId('home-tab-day').innerText(), /0\/5/);
  await lock.click(); await p.locator('.tmp[data-p="shrine"]').waitFor(); await p.keyboard.press('Escape');
  await p.evaluate(() => { document.querySelectorAll('.cov').forEach(e => e.remove()); M.pet.d.sp = ['place', 'gram']; saveM(); render(); });
  await quest(p); await p.getByTestId('mission-place').click();
  assert.strictEqual(await p.locator('.tmp[data-p="shrine"]').count(), 1, 'ภารกิจพิเศษ "ที่ที่แมวอยู่" ตอนอยู่ห้อง: แตะแล้วปิดสมุดและเปิดแผนที่ (เดิมหน้าต่างไม่เปิดซ้อนจึงเงียบ)');
  await p.evaluate(() => { document.querySelectorAll('.cov').forEach(e => e.remove()); plSave({ ...plState(), got: [...plState().got, 'shrine'] }); render(); });
  await quest(p);
  assert.strictEqual(await p.getByTestId('mission-omi-lock').count(), 0, 'ปลดล็อกแล้วไม่มีแถวจาง');
  assert.strictEqual(await p.locator('.hmis .pzm').count(), 6, 'ปลดล็อกแล้ว: ประจำ 4 + พิเศษ 2');
  assert.match(await p.getByTestId('home-tab-day').innerText(), /0\/6/);
  assert.match(await p.locator('.hmis').innerText(), /ครบ 6 อย่างได้อีก \+10/);
  assert.strictEqual(await p.getByTestId('mission-omi').locator('.pmc').innerText(), '0 / 1');
  const r = await p.evaluate(() => { M.pet.energy = 0; M.pet.bond = 0; M.kbl = []; M.omi = null; saveM(); shrLuckDraw(); document.querySelectorAll('.cov').forEach(e => e.remove()); const k0 = kbBal(); const d0 = !!M.pet.d.done.omi; shrLuckDraw(); document.querySelectorAll('.cov').forEach(e => e.remove()); return { d0, n: M.pet.d.omi, k0, kbl: M.kbl.length }; });
  assert.deepStrictEqual([r.d0, r.n], [true, 1], 'เสี่ยงเซียมซีแล้วภารกิจครบ · เสี่ยงซ้ำวันเดียวกันไม่นับเพิ่ม');
  await quest(p);
  await p.getByTestId('mission-claim-omi').click();
  assert.deepStrictEqual(await p.evaluate(k0 => [M.pet.energy, M.pet.bond, kbBal() - k0], r.k0), [20, 2, 5], 'รับ +20 Energy +2 ความสนิท +5 โคบัง');
  assert.deepStrictEqual(await p.evaluate(() => { M.pet.d = null; pens(); return [!!M.pet.d.done.omi, pall().some(m => m.id === 'omi')]; }), [false, true], 'วันใหม่เริ่มนับใหม่');
  assert.deepStrictEqual(p.errors, []);
});

test('ภารกิจรายวัน: 5 อย่าง ประจำ 3 + พิเศษ 2 เปลี่ยนตามวัน (ทุกเครื่องได้ชุดเดียวกัน) · แต่ละแบบนับจากการทำจริง · พิเศษได้ 10 Energy + 3 โคบัง · ครบ 5 อย่าง +10 โคบัง', async (b, base) => {
  const p = await fresh(b, base);
  const day = () => p.evaluate(() => { M.pet.d = null; pens(); return M.pet.d.sp; });
  const sets = [];
  for (let i = 0; i < 7; i++) { await p.evaluate(i => { const t = new Date('2026-12-07T10:00:00'); t.setDate(t.getDate() + i); window.__D = t; }, i);
    sets.push(await p.evaluate(() => { const t = window.__D; return pspPick(dstr(t)); })); }
  assert(sets.every(s => s.length === 2 && s[0] !== s[1]), 'พิเศษ 2 อย่างไม่ซ้ำกัน ' + JSON.stringify(sets));
  assert(new Set(sets.map(s => s.join())).size >= 4, 'ชุดเปลี่ยนตามวัน ' + JSON.stringify(sets));
  assert.deepStrictEqual(await p.evaluate(() => pspPick('2026-12-09')), await p.evaluate(() => pspPick('2026-12-09')), 'วันเดียวกันได้ชุดเดียวกัน');
  assert(sets.flat().every(id => ['write', 'gram', 'combo', 'miss', 'place', 'care'].includes(id)));
  await day();
  await p.evaluate(() => goTab('home'));
  await quest(p);
  assert.strictEqual(await p.locator('.hmis .pzm').count(), 5, 'สมุดเควสมีภารกิจ 5 แถว');
  assert.match(await p.locator('.hmis').innerText(), /พิเศษวันนี้[\s\S]*ครบ 5 อย่างได้อีก \+10/);
  // แต่ละแบบนับจากการทำจริง
  const run = async (sp, fn) => p.evaluate(([sp, fn]) => { M.pet.d = null; pens(); M.pet.d.sp = sp; saveM(); eval(fn); return sp.map(id => !!M.pet.d.done[id]); }, [sp, fn]);
  assert.deepStrictEqual(await run(['write', 'gram'], `tab='learn';nv('k');mode='write';render();for(let i=0;i<3;i++){st=[[[[1,1],[9,9]]]];document.querySelector('[data-testid="write-next"]').click()}gi=0;gstart();gfinish();`), [true, true], 'เขียน 3 ตัว (ต้องวาดจริง) · ไวยากรณ์จบ 1 ชุด');
  assert.strictEqual(await p.evaluate(() => { M.pet.d = null; pens(); M.pet.d.sp = ['write', 'gram']; tab = 'learn'; nv('k'); mode = 'write'; render(); for (let i = 0; i < 3; i++) { st = []; document.querySelector('[data-testid="write-next"]').click(); } return M.pet.d.write || 0; }), 0, 'กดตัวต่อไปโดยไม่ได้เขียนไม่นับ');
  assert.deepStrictEqual(await run(['combo', 'miss'], `tab='learn';nv('k');for(let i=0;i<9;i++){cur=K[i];rec(true)}cur=K[9];rec(false);for(let i=0;i<9;i++){cur=K[i];rec(true)}const c1=!!M.pet.d.done.combo;cur=K[20];rec(true);cat='ผิดบ่อย';for(let i=0;i<5;i++){cur=K[i];rec(true)}window.__c1=c1;`), [true, true], 'ถูกติดกัน 10 ข้อ (ผิดแล้วเริ่มนับใหม่) · ทบทวนคำที่เคยผิด 5 ข้อ');
  assert.strictEqual(await p.evaluate(() => window.__c1), false, 'ถูก 9 ข้อแล้วผิด ยังไม่ครบ');
  assert.deepStrictEqual(await run(['place', 'care'], `plSave({...plState(),at:'garden'});tab='learn';nv('w');const pc=placeCats();K.filter(x=>pc.includes(x.c)).slice(0,5).forEach(x=>{cur=x;rec(true)});M.pet.food={milk:1};M.pet.hg=80;pfood('milk');`), [true, true], 'ตอบถูกคำหมวดของที่ที่แมวอยู่ 5 ข้อ · ให้อาหาร 1 ครั้ง');
  // รางวัล: พิเศษ +10 Energy +3 โคบัง · ครบ 5 อย่าง +10 โคบัง
  const r = await p.evaluate(() => { M.pet.d = null; pens(); const d = M.pet.d; d.sp = ['care', 'gram']; ['rev', 'neu', 'dlg', 'care', 'gram'].forEach(id => { d.done[id] = 1; }); M.pet.energy = 0; M.kbl = []; saveM();
    const kb = () => kbBal(); pclaim('care'); const a = [M.pet.energy, kb()]; ['rev', 'neu', 'dlg'].forEach(pclaim); const b = [M.pet.energy, kb()]; pclaim('gram'); return [a, b, [M.pet.energy, kb()], M.kbl.map(x => x[3])]; });
  assert.deepStrictEqual(r.slice(0, 3), [[10, 3], [80, 18], [90, 31]], 'พิเศษ 10E+3 · ประจำ 20/20/30E+5 · ครบ 5 อย่าง +10');
  assert(r[3].includes('ภารกิจครบ 5 อย่าง'), r[3].join());
  assert.deepStrictEqual(p.errors, []);
});

// ภารกิจรายสัปดาห์ (เจ้าของอนุมัติ 2026-12-09 · หน้าเทียบ https://claude.ai/artifact/AD4MpYe9a45D7mQWUfKYQC)
test('ภารกิจรายสัปดาห์: แท็บ วันนี้ | สัปดาห์นี้ · 4 อย่าง รีเซ็ตวันจันทร์ · ถึงเป้า 5 วัน +30 Energy +40 · แม่นใหม่ 20 ข้อ +30 · บทสนทนา 5 บท +15 · พิเศษ 6 อย่าง +15 · ครบ 4 อย่างได้ถุงของขวัญ +20 โคบังและตราประจำสัปดาห์', async (b, base) => {
  const DAY = 864e5, WED = new Date('2026-12-09T10:00:00').getTime();
  const p = await newPage(b, { clock: WED });
  await p.addInitScript(s => { if (!localStorage.getItem('kn_meta')) localStorage.setItem('kn_meta', JSON.stringify({ ...s, kbl: [] })); }, SEED);
  await p.goto(base); await p.getByTestId('quest-open').waitFor();
  await quest(p);
  const week = async () => { await quest(p); await p.getByTestId('home-tab-week').click(); };
  await quest(p);
  const prog = id => p.getByTestId('week-' + id).locator('.pmc').innerText();
  await week();
  await quest(p);
  assert.strictEqual(await p.getByTestId('home-tab-week').getAttribute('aria-selected'), 'true');
  assert.strictEqual(await p.locator('.hmis [data-testid^="week-"]:not([data-testid^="week-claim"])').count(), 5, '4 ภารกิจ + ถุงของขวัญ');
  assert.match(await p.locator('.hmis').innerText(), /รีเซ็ตทุกวันจันทร์ · เหลือ 5 วัน/);
  // ถึงเป้ารายวัน: นับเฉพาะวันในสัปดาห์นี้ (จันทร์ 7 ธ.ค. เป็นต้นไป) · วันอาทิตย์ก่อนหน้าไม่นับ
  await p.evaluate(() => { for (const d of ['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09']) M.days[d] = M.goal; saveM(); });
  await week(); assert.strictEqual(await prog('goal5'), '3 / 5');
  // แม่นใหม่: นับจากตอนเริ่มสัปดาห์ (ผู้ใช้เดิมที่จำได้แม่นอยู่แล้วไม่ได้นับ)
  await p.evaluate(() => { const o = {}; for (let i = 0; i < 20; i++) o['k' + i] = { b: 4, d: 1 }; localStorage.setItem('kn5', JSON.stringify(o)); });
  await week(); assert.strictEqual(await prog('mast20'), '20 / 20');
  await p.evaluate(() => { for (let i = 0; i < 5; i++) pdd(i); });
  await week(); assert.strictEqual(await prog('dlg5'), '5 / 5');
  // พิเศษ: นับตอนทำครบ (3 วัน วันละ 2 อย่าง)
  for (let i = 0; i < 3; i++) { if (i) await p.clock.fastForward(DAY); await p.evaluate(() => { pens(); M.pet.d.sp.forEach(id => ptrack(id, 99)); }); }
  await week(); assert.strictEqual(await prog('sp6'), '6 / 6');
  await p.evaluate(() => { M.days['2026-12-10'] = M.goal; M.days['2026-12-11'] = M.goal; saveM(); });
  await week(); assert.strictEqual(await prog('goal5'), '5 / 5');
  assert.strictEqual(await p.evaluate(() => punclaimed()), 4 + 2, 'ป้ายบนแท็บนับภารกิจรายสัปดาห์ที่รอรับ (4) รวมกับพิเศษวันนี้ (2)');
  await snap(p, 'week');
  const e0 = await p.evaluate(() => M.pet.energy);
  await quest(p);
  for (const id of ['goal5', 'mast20', 'dlg5', 'sp6']) { await p.getByTestId('week-claim-' + id).click(); if (id !== 'sp6') await week(); }
  const r = await p.evaluate(() => [M.pet.energy, M.kbl.filter(x => /^w[ag]?:/.test(x[0])).map(x => [x[1], x[3]]), (M.wkst || []).length]);
  assert.strictEqual(r[0] - e0, 30, 'ถึงเป้า 5 วัน +30 Energy');
  assert.deepStrictEqual(r[1], [[40, 'ภารกิจรายสัปดาห์: ถึงเป้ารายวัน 5 วัน'], [30, 'ภารกิจรายสัปดาห์: จำได้แม่นข้อใหม่ 20 ข้อ'], [15, 'ภารกิจรายสัปดาห์: อ่านบทสนทนา 5 บท'], [15, 'ภารกิจรายสัปดาห์: ทำภารกิจพิเศษ 6 อย่าง'], [20, 'ถุงของขวัญรายสัปดาห์']]);
  assert.strictEqual(r[2], 1, 'ได้ตราประจำสัปดาห์');
  await quest(p);
  await week(); assert.match(await p.getByTestId('week-gift').innerText(), /ได้ถุงของขวัญสัปดาห์นี้แล้ว[\s\S]*ตราประจำสัปดาห์ 1 ดวง/);
  await p.evaluate(() => { pclaim('x'); }); // ไม่มีภารกิจนี้ ไม่พัง
  // จันทร์ถัดไป: เริ่มใหม่ ตราที่ได้ยังอยู่
  await p.clock.fastForward(3 * DAY);
  await week();
  assert.strictEqual(await prog('dlg5'), '0 / 5'); assert.strictEqual(await prog('mast20'), '0 / 20');
  await quest(p);
  assert.strictEqual(await p.getByTestId('week-claim-dlg5').count(), 0);
  await quest(p);
  assert.match(await p.locator('.hmis').innerText(), /เหลือ 7 วัน/);
  assert.strictEqual(await p.evaluate(() => (M.wkst || []).length), 1);
  assert.deepStrictEqual(p.errors, []);
});

test('ภารกิจรายวัน: ทำครบแล้วกด "รับ" ถึงได้ Energy · ป้ายบนแท็บหน้าแรก · หลอด Energy · วันเก่าที่ได้ Energy ไปแล้วไม่รับซ้ำ', async (b, base) => {
  const p = await fresh(b, base);
  // ทำภารกิจทบทวนครบ: ยังไม่ได้ Energy แต่ขึ้นปุ่มรับ และป้าย 1 บนแท็บหน้าแรก
  await p.evaluate(() => { M.pet.energy = 0; M.pet.bond = 0; pens(); for (let i = 0; i < M.goal; i++) ptrack('rev'); goTab('learn'); });
  assert.deepStrictEqual(await p.evaluate(() => [M.pet.energy, !!M.pet.d.done.rev, punclaimed()]), [0, true, 1], 'ทำครบแล้วยังไม่ให้ Energy จนกว่าจะกดรับ');
  assert.strictEqual(await p.locator('#nav .nb').innerText(), '1');
  await p.evaluate(() => goTab('home'));
  await quest(p);
  assert.strictEqual(await p.locator('.pzm.cl .pcl').count(), 1, 'ต้องมีปุ่มรับหนึ่งปุ่ม');
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(e => e.remove()));
  await p.locator('.pcl').click();
  const r = await p.evaluate(() => [M.pet.energy, M.pet.bond, M.pet.d.cl.rev, punclaimed(), document.querySelectorAll('.pzm.got').length, document.querySelectorAll('#nav .nb').length]);
  assert.deepStrictEqual(r, [20, 2, 1, 0, 1, 0], 'รับแล้ว: Energy +20 ความสนิท +2 การ์ดเป็นรับแล้ว ป้ายหาย');
  assert(/\+20 Energy · ทดสอบ/.test(await p.locator('.toast').last().innerText()), 'ข้อความเด้งบอกความรู้สึกของสัตว์เลี้ยง');
  await p.evaluate(() => pclaim('rev')); assert.strictEqual(await p.evaluate(() => M.pet.energy), 20, 'รับซ้ำไม่ได้');
  await p.evaluate(() => pclaim('dlg')); assert.strictEqual(await p.evaluate(() => M.pet.energy), 20, 'ยังไม่ครบรับไม่ได้');
  // ยอด Energy มุมขวาบน (แทนหลอด Energy · เจ้าของสั่ง 2026-12-09)
  assert.strictEqual(await p.getByTestId('pet-energy').innerText(), '20');
  // ข้อมูลวันเดิมจากเวอร์ชันก่อน (ไม่มี cl): ภารกิจที่ครบแล้วได้ Energy ไปแล้ว นับว่ารับแล้ว
  assert.deepStrictEqual(await p.evaluate(() => { M.pet.d = { date: dstr(new Date()), rev: 10, neu: 5, dlg: 0, done: { rev: 1, neu: 1 }, r: [] }; pens(); return [M.pet.d.cl, punclaimed()] }), [{ rev: 1, neu: 1 }, 0]);
  assert.deepStrictEqual(p.errors, []);
});

test('สัตว์เลี้ยงปลอบหลังตอบผิด (ควิซ + ไวยากรณ์) · ช่องตัวแปร {n} {kanji} · สุ่มไม่ซ้ำประโยคล่าสุด', async (b, base) => {
  const p = await fresh(b, base);
  // ช่องตัวแปร: ยังไม่มีค่า → ไม่เลือกประโยคที่มีช่องตัวแปร · มีค่าแล้ว → เติมค่าลงไป ไม่มี { เหลือ
  const v = await p.evaluate(() => { pens(); M.pet.trait = 0; M.pet.d.rev = 0; delete M.pet.d.lk; const raw = TR[0].s.pat, a = [];
    for (let i = 0; i < 60; i++) a.push(pline(M.pet, 'pat', false));
    M.pet.d.rev = 7; M.pet.d.lk = '山'; const b2 = []; for (let i = 0; i < 80; i++) b2.push(pline(M.pet, 'pat', false));
    return { noVar: a.every(l => raw.includes(l) && !/\{/.test(l)), filled: b2.every(l => !/\{/.test(l)), n: b2.some(l => /(^|\s)7 ข้อ/.test(l)), k: b2.some(l => l.startsWith('山 ')) } });
  assert.deepStrictEqual(v, { noVar: true, filled: true, n: true, k: true }, 'ช่องตัวแปร');
  // ไม่ซ้ำครึ่งคลังล่าสุด: ลูบหัว 12 ประโยค → 7 ครั้งติดกันไม่ซ้ำเลย
  const rep = await p.evaluate(() => { let worst = 99; for (let t = 0; t < 20; t++) { const a = []; for (let i = 0; i < 7; i++) a.push(pline(M.pet, 'pat', false)); worst = Math.min(worst, new Set(a).size) } return worst });
  assert(rep >= 6, 'ประโยคลูบหัวซ้ำเร็วเกินไป: ไม่ซ้ำแค่ ' + rep + '/7');
  // ควิซคันจิ: ตอบผิดครั้งแรกขึ้นประโยคปลอบของนิสัย (ชื่อสัตว์เลี้ยง + ประโยค · {kanji} = ข้อที่เพิ่งตอบ) · ตอบถูกไม่ขึ้น
  await p.evaluate(() => { M.pet.trait = 3; openDs('k'); mode = 'quiz'; go() });
  const k0 = await p.evaluate(() => cur.k), wrongs = await p.evaluate(() => TR[3].s.wrong);
  await p.evaluate(() => pick(ch.findIndex(c => !c.ok)));
  let t = (await p.locator('.card .pcm').innerText()).trim();
  assert(t.startsWith('ทดสอบ'), t); t = t.replace(/^ทดสอบ\s*/, '');
  assert(wrongs.some(l => tplRe(l).test(t)) && !/\{/.test(t), 'ประโยคปลอบต้องมาจากช่อง wrong: ' + t);
  if (!wrongs.includes(t)) assert(t.includes(k0), '{kanji} ต้องเป็นข้อที่เพิ่งตอบผิด ' + k0 + ': ' + t);
  assert.strictEqual(await p.locator('.card .btns .nx').count(), 1, 'ยังมีปุ่มข้อต่อไป');
  await p.evaluate(() => { go(); pick(ch.findIndex(c => c.ok)) }); assert.strictEqual(await p.locator('.pcm').count(), 0, 'ตอบถูกไม่ขึ้นประโยคปลอบ');
  // ไวยากรณ์: ผิดติดกัน 2 ข้อขึ้นแน่นอน · ไม่มีข้อให้ใส่ {kanji} จึงต้องเป็นประโยคที่ไม่มีช่องตัวแปร
  await p.evaluate(() => { pwr = 1; gOpen(0); gstart(); gpick(gq[0].opts.findIndex(o => !o.ok)) });
  t = (await p.locator('.pcm').innerText()).trim().replace(/^ทดสอบ\s*/, '');
  assert(wrongs.includes(t), 'ไวยากรณ์: ' + t);
  // ไม่มีสัตว์เลี้ยง (ยังไม่ตั้งค่า) ไม่ขึ้น
  assert.strictEqual(await p.evaluate(() => { const q = M.pet; M.pet = {}; const r = pcomfort('x', false); M.pet = q; return r }), '');
  assert.deepStrictEqual(p.errors, []);
});
