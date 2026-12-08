// e2e: สัตว์เลี้ยง บทพูด ภารกิจรายวัน · แมวพิกเซลอยู่ cat.js cat-room.js · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, tplRe, test, fresh } = require('./harness');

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

test('ภารกิจรายวัน: ทำครบแล้วกด "รับ" ถึงได้ Energy · ป้ายบนแท็บหน้าแรก · หลอด Energy · วันเก่าที่ได้ Energy ไปแล้วไม่รับซ้ำ', async (b, base) => {
  const p = await fresh(b, base);
  // ทำภารกิจทบทวนครบ: ยังไม่ได้ Energy แต่ขึ้นปุ่มรับ และป้าย 1 บนแท็บหน้าแรก
  await p.evaluate(() => { M.pet.energy = 0; M.pet.bond = 0; pens(); for (let i = 0; i < M.goal; i++) ptrack('rev'); goTab('learn'); });
  assert.deepStrictEqual(await p.evaluate(() => [M.pet.energy, !!M.pet.d.done.rev, punclaimed()]), [0, true, 1], 'ทำครบแล้วยังไม่ให้ Energy จนกว่าจะกดรับ');
  assert.strictEqual(await p.locator('#nav .nb').innerText(), '1');
  await p.evaluate(() => goTab('home'));
  assert.strictEqual(await p.locator('.pzm.cl .pcl').count(), 1, 'ต้องมีปุ่มรับหนึ่งปุ่ม');
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(e => e.remove()));
  await p.locator('.pcl').click();
  const r = await p.evaluate(() => [M.pet.energy, M.pet.bond, M.pet.d.cl.rev, punclaimed(), document.querySelectorAll('.pzm.got').length, document.querySelectorAll('#nav .nb').length]);
  assert.deepStrictEqual(r, [20, 2, 1, 0, 1, 0], 'รับแล้ว: Energy +20 ความสนิท +2 การ์ดเป็นรับแล้ว ป้ายหาย');
  assert(/\+20 Energy · ทดสอบ/.test(await p.locator('.toast').last().innerText()), 'ข้อความเด้งบอกความรู้สึกของสัตว์เลี้ยง');
  await p.evaluate(() => pclaim('rev')); assert.strictEqual(await p.evaluate(() => M.pet.energy), 20, 'รับซ้ำไม่ได้');
  await p.evaluate(() => pclaim('dlg')); assert.strictEqual(await p.evaluate(() => M.pet.energy), 20, 'ยังไม่ครบรับไม่ได้');
  // หลอด Energy (ใช้ซื้ออาหารที่ร้านค้า · หลอดเต็มที่ 70 = ราคาอาหารแพงสุด)
  assert.deepStrictEqual(await p.evaluate(() => [document.querySelector('.ebar').getAttribute('aria-valuenow'), document.querySelector('.ebar').getAttribute('aria-valuemax'), document.querySelector('.pel span').textContent]), ['20', '70', 'ใช้ซื้ออาหารที่ร้านค้า']);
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
