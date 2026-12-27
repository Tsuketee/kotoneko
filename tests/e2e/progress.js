// e2e: สถิติ เป้าหมายต่อวัน ที่เก็บข้อมูล ส่งออก/นำเข้า บัตรโปรไฟล์ แท็บเรียน แถบล่าง หลักฐาน หน้าต่างกลางจอ · รันผ่าน node tests/e2e.js [คำในชื่อข้อ]
const { assert, fs, path, ROOT, SEED, test, fresh, newPage, snap, mockCloud, cloudPage, quest } = require('./harness');

test('สถิติ: เปลี่ยนเป้าหมายต่อวันแล้วค่าถูกจำ', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => goTab('stats'));
  await p.getByTestId('stats-goal').click();
  await p.locator('.glp button:text-is("50")').click();
  await p.getByTestId('goal-save').click();
  assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')).goal), 50);
  assert.match(await p.locator('.glr').innerText(), /50\s*ข้อต่อวัน/);
});

// เจ้าของเลือกแบบ ค การ์ดสะสมตรา 2026-12-15 ("ขอเพิ่มเป็นจำนวนของรายเดือนนั้นๆ ทำเป็น 1 ปีเลย") · หน้าเทียบ https://claude.ai/artifact/Qn6nZMryqkupCMkeCbv3XF
test('ความคืบหน้า: การ์ดสะสมตรารายเดือน ช่องเท่าจำนวนวันของเดือน วันที่ถึงเป้าได้ตรารอยเท้าแมว ย้อนดูได้ 12 เดือน · พอดีจอไม่ต้องเลื่อน iPad แนวนอน แนวตั้ง โทรศัพท์', async (b, base) => {
  const days = { '2026-12-01': 20, '2026-12-02': 25, '2026-12-03': 8, '2026-12-05': 30, '2026-12-08': 20, '2026-12-09': 12, '2026-12-10': 20, '2026-12-12': 21, '2026-12-14': 20, '2026-12-15': 5, '2026-11-20': 20, '2026-11-21': 22, '2026-01-05': 20, '2025-12-31': 20 };
  for (const vp of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 390, height: 844 }]) {
    const p = await newPage(b, { viewport: vp, clock: new Date('2026-12-15T10:00:00').getTime() }), name = vp.width + '×' + vp.height;
    await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1'); }, { ...SEED, days, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } });
    await p.goto(base); await p.evaluate(() => goTab('stats')); await p.getByTestId('stamp-month').waitFor();
    assert(await p.evaluate(() => document.scrollingElement.scrollHeight <= innerHeight), name + ' หน้าความคืบหน้าต้องพอดีจอ ไม่ต้องเลื่อน');
    const navTop = await p.evaluate(() => document.getElementById('nav').getBoundingClientRect().top);
    for (const sel of ['stamp-month', 'stamp-prev', 'stamp-next', 'stamp-sum', 'stats-goal']) { const r = await p.getByTestId(sel).boundingBox(); assert(r && r.y >= 0 && r.y + r.height <= navTop + 1, `${name} ${sel} ต้องอยู่ในจอเหนือแถบล่าง ${JSON.stringify(r)} nav ${navTop}`); }
    const cats = await p.getByTestId('stats-cat').evaluateAll(els => els.map(e => e.getBoundingClientRect().bottom));
    assert(cats.length === 5 && Math.max(...cats) <= navTop + 1, `${name} หมวดครบ 5 หมวดและอยู่เหนือแถบล่าง ${cats} nav ${navTop}`);
    assert.strictEqual(await p.getByTestId('stamp-month').innerText(), 'ธันวาคม 2569', name);
    const cells = await p.getByTestId('stamp-day').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { d: +e.dataset.d, ok: e.hasAttribute('data-ok'), fut: e.hasAttribute('data-fut'), now: e.getAttribute('aria-current'), col: getComputedStyle(e).gridColumnStart, t: e.innerText.replace(/\s+/g, ' ').trim(), w: r.width, h: r.height, b: r.bottom }; }));
    assert.deepStrictEqual(cells.map(c => c.d), [...Array(31)].map((_, i) => i + 1), name + ' ธันวาคมมี 31 ช่อง');
    assert.strictEqual(cells[0].col, '3', name + ' 1 ธ.ค. 2569 เป็นวันอังคาร = คอลัมน์ที่ 3 (เริ่มวันอาทิตย์)');
    assert.deepStrictEqual(cells.filter(c => c.ok).map(c => c.d), [1, 2, 5, 8, 10, 12, 14], name + ' วันที่ทำถึงเป้า 20 ข้อได้ตรา');
    assert(cells[2].t.includes('8') && cells[8].t.includes('12') && cells[14].t.includes('5'), name + ' วันที่ยังไม่ถึงเป้าแสดงจำนวนข้อ ' + JSON.stringify([cells[2].t, cells[8].t, cells[14].t]));
    assert.deepStrictEqual([cells[14].now, cells[13].now], ['date', null], name + ' วันนี้ (15) มีกรอบเน้น');
    assert.deepStrictEqual(cells.filter(c => c.fut).map(c => c.d), [...Array(16)].map((_, i) => i + 16), name + ' วันที่ยังมาไม่ถึงเป็นช่องว่าง');
    const minSide = vp.width < 600 ? 30 : 48;
    assert(cells.every(c => c.w >= minSide && c.h >= minSide && c.b <= navTop + 1), `${name} ช่องวันอย่างน้อย ${minSide}px และอยู่เหนือแถบล่าง ${JSON.stringify(cells.map(c => [c.w, c.h, c.b]).slice(-3))}`);
    assert.match(await p.getByTestId('stamp-sum').innerText(), /ได้ตรา\s*7\s*\/\s*31[\s\S]*181\s*ข้อ/, name + ' สรุปเดือน: จำนวนตราและจำนวนข้อทั้งเดือน');
    if (vp.width >= 700) {
      const [h, s] = await Promise.all([p.locator('#app h1').boundingBox(), p.locator('.pgs').boundingBox()]);
      assert(s.y < h.y + h.height && s.y + s.height > h.y, name + ' ชื่อหน้ากับปุ่มภาพรวม/ผิดบ่อยอยู่บรรทัดเดียวกัน');
    }
    await snap(p, 'การ์ดสะสมตรา-' + name);
    if (vp.width === 1180) {
      await p.getByTestId('stamp-prev').click();
      assert.strictEqual(await p.getByTestId('stamp-month').innerText(), 'พฤศจิกายน 2569');
      const nov = await p.getByTestId('stamp-day').evaluateAll(els => [els.length, getComputedStyle(els[0]).gridColumnStart, els.filter(e => e.hasAttribute('data-ok')).map(e => +e.dataset.d), els.filter(e => e.hasAttribute('data-fut') || e.getAttribute('aria-current')).length]);
      assert.deepStrictEqual(nov, [30, '1', [20, 21], 0], 'พฤศจิกายน 30 ช่อง เริ่มวันอาทิตย์ · ตรา 20 21 · ไม่มีวันนี้/วันอนาคต');
      assert.match(await p.getByTestId('stamp-sum').innerText(), /ได้ตรา\s*2\s*\/\s*30[\s\S]*42\s*ข้อ/);
      for (let i = 0; i < 10; i++) await p.getByTestId('stamp-prev').click();
      assert.strictEqual(await p.getByTestId('stamp-month').innerText(), 'มกราคม 2569', 'ย้อนได้ 11 เดือน (รวมเดือนนี้ = 12 เดือน)');
      assert(await p.getByTestId('stamp-prev').isDisabled(), 'ย้อนเกิน 12 เดือนไม่ได้');
      assert.deepStrictEqual(await p.getByTestId('stamp-day').evaluateAll(els => [els.length, els.filter(e => e.hasAttribute('data-ok')).map(e => +e.dataset.d)]), [31, [5]]);
      await p.getByTestId('stamp-next').click();
      assert.strictEqual(await p.getByTestId('stamp-month').innerText(), 'กุมภาพันธ์ 2569');
      assert.strictEqual(await p.getByTestId('stamp-day').count(), 28);
      assert(await p.evaluate(() => document.scrollingElement.scrollHeight <= innerHeight), 'เดือน 28 วันก็พอดีจอ');
      await p.evaluate(() => { M.pet.rv = '2026-12-10'; M.days = { '2026-12-12': 3 }; stcMo = 0; render(); });
      const miss = await p.getByTestId('stamp-day').evaluateAll(els => els.filter(e => e.hasAttribute('data-miss')).map(e => +e.dataset.d));
      assert.deepStrictEqual(miss, [10, 11, 13, 14], 'ลายขีด "วันที่ขาด" เฉพาะวันที่ผ่านมาแล้วตั้งแต่วันเริ่มใช้แอป · วันก่อนเริ่มและวันนี้ (ยังทำได้) ไม่ขีด');
    }
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
});

// ปฏิทินเต็มการ์ด วันล่วงหน้าถึง ธ.ค. 2570 วันหยุดญี่ปุ่นและไทย (เจ้าของเลือกแบบ ก 2026-12-26 · รายการและแหล่งที่มา docs/split/calendar.md)
test('ปฏิทินวันหยุด: ข้อมูลครบตามรายการที่อนุมัติ · วันหยุดญี่ปุ่นปี 2027 ครบ 17 วัน · วันหยุดธนาคารไทยปี 2570 ครบ 18 วัน · วันที่มีจริง ไม่ซ้ำ คำอ่านเป็นคานะ', async (b, base) => {
  const p = await fresh(b, base), H = await p.evaluate(() => HOLI.map(h => ({ ...h }))), days = f => [...new Set(H.filter(f).map(h => h.d))].sort(), y = '2027-';
  assert.deepStrictEqual(days(h => h.c === 'j' && h.t !== 'e'), ['01-01', '01-11', '02-11', '02-23', '03-21', '03-22', '04-29', '05-03', '05-04', '05-05', '07-19', '08-11', '09-20', '09-23', '10-11', '11-03', '11-23'].map(d => y + d));
  const bank = ['01-01', '02-22', '04-06', '04-13', '04-14', '04-15', '05-03', '05-04', '05-20', '06-03', '07-19', '07-28', '08-12', '10-13', '10-25', '12-06', '12-10', '12-31'].map(d => y + d), th = days(h => h.c === 't' && h.t !== 'e');
  assert.deepStrictEqual(bank.filter(d => !th.includes(d)), [], 'วันหยุดธนาคาร 18 วันต้องอยู่ครบ'); assert.deepStrictEqual(th.filter(d => d > '2027' && !bank.includes(d)), ['02-21', '05-01', '05-10', '07-18', '10-23', '12-05'].map(d => y + d), 'วันที่นอกเหนือจากธนาคาร = วันจริงที่ตรงเสาร์อาทิตย์และวันพืชมงคล');
  assert.deepStrictEqual(days(h => h.d < '2027'), ['05', '07', '10', '16', '25', '31'].map(d => '2026-12-' + d)); assert.deepStrictEqual(days(h => h.c === 't' && h.t === 'e'), ['01-09', '01-16', '02-06', '10-15', '11-13'].map(d => y + d));
  for (const h of H) { const t = new Date(h.d + 'T12:00:00'); assert(t.toISOString().startsWith(h.d) && 'jt'.includes(h.c) && 'hse'.includes(h.t) && h.s && /[ก-๙]/.test(h.n), JSON.stringify(h)); if (h.c === 'j') assert(h.j && (/^[ぁ-んァ-ヶー]+$/.test(h.y || '') || !/[一-龯]/.test(h.j)), 'คำอ่าน ' + JSON.stringify(h)); if (h.t === 's') assert(![0, 6].includes(t.getDay()), 'วันชดเชยต้องเป็นวันทำงาน ' + h.d) }
  const k = H.map(h => h.d + h.c); assert.strictEqual(new Set(k).size, k.length, 'วันเดียวกันประเทศเดียวกันมีรายการเดียว'); assert.deepStrictEqual(H.map(h => h.d), H.map(h => h.d).sort(), 'เรียงตามวันที่'); assert.deepStrictEqual(p.errors, []);
});

for (const [group, sizes] of Object.entries({ 'iPad': [[744, 1133], [834, 1194], [1194, 834], [1024, 768]], 'iPhone': [[390, 844], [375, 667], [844, 390]] })) test(`ปฏิทินวันหยุด ${group}: ช่องวันขยายเต็มการ์ด ไปล่วงหน้าได้ถึง ธ.ค. 2570 ทุกเดือนพอดีจอ ชื่อวันไม่ถูกตัด · แตะวันหยุดเห็นชื่อเต็ม คำอ่าน คำแปล แตะซ้ำกลับเป็นคำอธิบายสี`, async (b, base) => {
  await Promise.all(sizes.map(async ([width, height]) => {
    const p = await newPage(b, { viewport: { width, height }, clock: new Date('2026-12-26T20:00:00').getTime() }), nm = `${width}×${height} `, big = width >= 700 && height > 500, scroll = height <= 720 && !big;
    await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1') }, { ...SEED, days: { '2026-12-16': 25, '2026-12-19': 2, '2026-12-22': 22 } }); await p.goto(base); await p.getByTestId('nav-stats').click();
    const see = () => p.evaluate(() => { const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }, card = document.querySelector('.stc-card'), c = R(card), D = [...document.querySelectorAll('[data-testid=stamp-day]')].map(R), ft = R(document.querySelector('[data-testid=stamp-info]')), cs = getComputedStyle(card);
      return { mon: document.querySelector('[data-testid=stamp-month]').textContent, gapL: Math.min(...D.map(r => r[0])) - c[0] - parseFloat(cs.paddingLeft), gapR: c[2] - Math.max(...D.map(r => r[2])) - parseFloat(cs.paddingRight), gapB: ft[1] - Math.max(...D.map(r => r[3])), ftIn: c[3] - ft[3], h: Math.min(...D.map(r => r[3] - r[1])), n: D.length, fit: document.scrollingElement.scrollHeight <= innerHeight,
        cut: [...document.querySelectorAll('[data-testid=stamp-day] em')].filter(e => getComputedStyle(e).textIndent === '0px' && (e.scrollWidth > e.clientWidth || e.getBoundingClientRect().bottom > e.closest('[data-testid=stamp-day]').getBoundingClientRect().bottom)).map(e => e.textContent), hit: [...document.querySelectorAll('[data-testid=stamp-day]')].filter(e => { const i = e.querySelector('i').getBoundingClientRect(), m = e.querySelector('em'), q = m && m.getBoundingClientRect(); return q && q.top < i.bottom - 4 && q.left < i.right }).map(e => e.dataset.d) } });
    const mons = []; for (let i = 0; i < 13; i++) { const v = await see(); mons.push(v.mon); assert(Math.abs(v.gapL) <= 4 && Math.abs(v.gapR) <= 4 && v.gapB <= 12, nm + 'ช่องวันต้องเต็มการ์ด ' + JSON.stringify(v)); assert(v.ftIn >= 0 && v.h >= (big ? 44 : 30), nm + JSON.stringify(v)); if (!scroll) assert(v.fit, nm + v.mon + ' ต้องพอดีจอ'); assert.deepStrictEqual([v.cut, v.hit], [[], []], nm + v.mon + ' ชื่อวันถูกตัดหรือทับเลขวันที่'); if (i < 12) await p.getByTestId('stamp-next').click() }
    assert.deepStrictEqual([mons[0], mons[1], mons[12]], ['ธันวาคม 2569', 'มกราคม 2570', 'ธันวาคม 2570']); assert(await p.getByTestId('stamp-next').isDisabled(), nm + 'ไม่ไปเดือนที่ยังไม่มีข้อมูลวันหยุด');
    for (let i = 0; i < 7; i++) await p.getByTestId('stamp-prev').click(); assert.strictEqual(await p.getByTestId('stamp-month').innerText(), 'พฤษภาคม 2570'); assert.match(await p.getByTestId('stamp-sum').innerText(), /วันหยุด\s*ญี่ปุ่น\s*3\s*·\s*ไทย\s*5/);
    const d3 = p.locator('[data-testid=stamp-day][data-d="3"]'), info = p.getByTestId('stamp-info'), old = await info.innerText(); assert.match(old, /ญี่ปุ่น[\s\S]*ไทย[\s\S]*วันหยุด/); if (big) assert.match(await d3.innerText(), /憲法記念日[\s\S]*ชดเชย/); await d3.scrollIntoViewIfNeeded(); await d3.click();
    assert.match(await info.innerText(), /憲法記念日[\s\S]*けんぽうきねんび[\s\S]*วันรัฐธรรมนูญ[\s\S]*ชดเชยวันแรงงานแห่งชาติ/); await snap(p, `may-${width}`); await d3.click(); assert.strictEqual(await info.innerText(), old, nm + 'แตะซ้ำกลับเป็นคำอธิบาย');
    await p.evaluate(() => { stcMo = 0; render() }); await snap(p, `dec-${width}`); assert.deepStrictEqual(p.errors, []); await p.context().close();
  }));
});

// เจ้าของสั่ง 2026-12-15 "ทำแท็บเรียนกับโปรไฟล์ให้พอดีจอ" (ต่อจากคำสั่ง 2026-12-14 ทุกแท็บในแถบล่างพอดีจอ)
test('พอดีจอ: แท็บเรียน (หน้ารวม) และโปรไฟล์ (เมนู · ทั้งยังไม่เข้าและเข้าสู่ระบบแล้ว) ไม่ต้องเลื่อน iPad แนวนอน แนวตั้ง โทรศัพท์ · โปรไฟล์แนวนอนแบ่งสองฝั่ง', async (b, base) => {
  for (const vp of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 390, height: 844 }]) {
    const p = await newPage(b, { viewport: vp }), name = vp.width + '×' + vp.height;
    await p.addInitScript(s => { localStorage.setItem('kn_meta', JSON.stringify(s)); localStorage.setItem('kn_bgm_ask', '1'); }, { ...SEED, tips: { room: 1 }, pet: { ...SEED.pet, tip: { carry: 1 } } });
    await p.goto(base);
    const fits = async what => {
      const r = await p.evaluate(() => { const nav = document.getElementById('nav').getBoundingClientRect().top, els = [...document.querySelectorAll('#app button, #app a, #app h2')].filter(e => e.offsetParent); return { sh: document.scrollingElement.scrollHeight, ih: innerHeight, low: Math.max(...els.map(e => e.getBoundingClientRect().bottom)), nav }; });
      assert(r.sh <= r.ih && r.low <= r.nav + 1, `${name} ${what} ต้องพอดีจอ ไม่ต้องเลื่อน · ปุ่มล่างสุดอยู่เหนือแถบล่าง ${JSON.stringify(r)}`);
    };
    await p.evaluate(() => goTab('learn')); await fits('แท็บเรียน');
    await p.evaluate(() => goTab('me')); await fits('โปรไฟล์ (ยังไม่เข้าสู่ระบบ)');
    for (const k of ['บัญชีและข้อมูล', 'สำรองข้อมูล', 'ระดับที่เรียน', 'เป้าหมายต่อวัน', 'ธีม', 'เพลงและเสียงอ่าน', 'ช่วยเหลือและข้อมูล', 'แนะนำแอป', 'ลิขสิทธิ์และเครดิต', 'นโยบายความเป็นส่วนตัว', 'ข้อกำหนดการใช้งาน']) assert((await p.locator('#app').innerText()).includes(k), name + ' เมนูขาด ' + k);
    assert(await p.locator('#app .mnr, #app .mnq, #app .mne, #app .seg2 button').evaluateAll(els => els.every(e => e.getBoundingClientRect().height >= 40)), name + ' ปุ่มเมนูสูงอย่างน้อย 40px (แตะง่าย)');
    if (vp.width === 1180) {
      const [a, h] = await Promise.all([p.locator('.mnh').boundingBox(), p.locator('h2:text-is("ช่วยเหลือและข้อมูล")').boundingBox()]);
      assert(h.x > a.x + a.width, name + ' แนวนอน: ส่วนช่วยเหลืออยู่อีกฝั่งของบัตรเจ้าของ');
    }
    await snap(p, 'โปรไฟล์พอดีจอ-' + name);
    await p.evaluate(() => { CS.rt = 'rt'; CS.uid = 'u1'; CS.email = 'someone@example.com'; render(); });
    assert.strictEqual(await p.locator('.mno').count(), 1, 'เข้าสู่ระบบแล้วมีปุ่มออกจากระบบ');
    await fits('โปรไฟล์ (เข้าสู่ระบบแล้ว)');
    assert.deepStrictEqual(p.errors, []);
    await p.context().close();
  }
});

test('เป้าหมายต่อวัน: ตั้งเป้าต่ำกว่า 5 ข้อ ภารกิจทบทวนยังต้องถูก 5 ข้อ (เจ้าของอนุมัติ 2026-12-08 E3) · วงเป้าใช้ค่าที่ตั้ง', async (b, base) => {
  const p = await fresh(b, base);
  for (const [g, rev, neu] of [['1', 5, 3], ['4', 5, 3], ['5', 5, 3], ['12', 12, 6]]) {
    await quest(p);
    await p.getByTestId('home-goal').click();
    await p.getByTestId('goal-input').fill(g); await p.getByTestId('goal-save').click();
    await quest(p);
    assert.match(await p.getByTestId('home-today').innerText(), new RegExp('0\\s*/\\s*' + g + '$'), 'วงเป้า ' + g);
    await quest(p);
    assert.match(await p.getByTestId('mission-rev').innerText(), new RegExp('0/' + rev + '\\b'), 'ทบทวน เป้า ' + g);
    await quest(p);
    assert.match(await p.getByTestId('mission-neu').innerText(), new RegExp('0/' + neu + '\\b'), 'คำใหม่ เป้า ' + g);
  }
  assert.deepStrictEqual(p.errors, []);
});
test('เป้าหมายต่อวัน: พิมพ์เองได้ 1–200 · ค่าผิดไม่บันทึกและบอกเหตุผล · เปิดจากวงหน้าแรกและเมนูโปรไฟล์ · วง ภารกิจทบทวน และเมนูใช้ค่าเดียวกัน · จำหลังเปิดใหม่', async (b, base) => {
  const p = await fresh(b, base);
  await quest(p);
  await p.getByTestId('home-goal').click();
  const inp = p.getByTestId('goal-input');
  assert.strictEqual(await inp.inputValue(), '20');
  for (const bad of ['0', '201', '', '-3', '2.5']) {
    await inp.fill(bad);
    await p.getByTestId('goal-save').click();
    assert.match(await p.getByTestId('goal-error').innerText(), /1–200/, 'ค่า "' + bad + '" ต้องขึ้นคำเตือน');
    assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')).goal), 20, 'ค่า "' + bad + '" ต้องไม่ถูกบันทึก');
  }
  await inp.fill('7');
  await inp.press('Enter');
  assert.strictEqual(await p.locator('.cov').count(), 0, 'บันทึกแล้วหน้าต่างต้องปิด');
  await quest(p);
  assert.match(await p.getByTestId('home-today').innerText(), /0\s*\/\s*7/);
  await quest(p);
  assert.match(await p.getByTestId('mission-rev').innerText(), /0\/7/);
  await quest(p);
  assert.match(await p.getByTestId('mission-neu').innerText(), /0\/4/);
  await p.reload();
  await quest(p);
  assert.match(await p.getByTestId('home-today').innerText(), /0\s*\/\s*7/, 'เปิดใหม่แล้วต้องยังเป็น 7');
  // ยกเลิกไม่เปลี่ยนค่า
  await quest(p);
  await p.getByTestId('home-goal').click();
  await p.getByTestId('goal-input').fill('99');
  await p.locator('.cov button:text-is("ยกเลิก")').click();
  assert.strictEqual(await p.evaluate(() => M.goal), 7);
  // เมนูโปรไฟล์แสดงค่าเดียวกันและเปิดหน้าต่างเดียวกัน
  await p.evaluate(() => goTab('me'));
  const row = p.locator('.mnr:has-text("เป้าหมายต่อวัน")');
  assert.match(await row.innerText(), /7 ข้อ/);
  await row.click();
  await p.getByTestId('goal-input').fill('120');
  await p.getByTestId('goal-save').click();
  assert.match(await p.locator('.mnr:has-text("เป้าหมายต่อวัน")').innerText(), /120 ข้อ/);
  assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kn_meta')).goal), 120);
  assert.deepStrictEqual(p.errors, []);
});

test('ที่เก็บข้อมูล: เขียนความคืบหน้าวิธีเดียว writeProg (ดึงจากคลาวด์ลบ key ที่ไม่มี · นำเข้าไฟล์เขียนเฉพาะที่มี) · เขียนไม่ได้แจ้งผู้ใช้และไม่โหลดหน้าใหม่ · PK ใช้แค่ใน js/stats.js', async (b, base) => {
  const users = fs.readdirSync(path.join(ROOT, 'js')).filter(x => x.endsWith('.js') && /\bPK\b/.test(fs.readFileSync(path.join(ROOT, 'js', x), 'utf8').replace(/\/\/.*$/gm, '')));
  assert.deepStrictEqual(users, ['stats.js'], 'อ่าน/เขียนความคืบหน้าทุก key ต้องผ่าน snapshot()/writeProg() ใน js/stats.js');
  const p = await fresh(b, base);
  const r = await p.evaluate(() => {
    localStorage.setItem('kw1', JSON.stringify({ a: { b: 1 } })); localStorage.setItem('kv1', JSON.stringify({ x: { b: 2 } }));
    const ok1 = writeProg({ kw1: { c: { b: 3 } }, kv1: [1, 2] }, false), part = [localStorage.getItem('kw1'), localStorage.getItem('kv1')];
    const ok2 = writeProg({ kw1: { d: { b: 4 } }, kn_meta: JSON.parse(localStorage.getItem('kn_meta')) }, true), all = [localStorage.getItem('kw1'), localStorage.getItem('kv1')];
    return { ok1, part, ok2, all };
  });
  assert.deepStrictEqual(r, { ok1: true, part: ['{"c":{"b":3}}', '{"x":{"b":2}}'], ok2: true, all: ['{"d":{"b":4}}', null] }, 'นำเข้าไฟล์ไม่ลบ key อื่นและข้ามค่าที่ไม่ใช่ object · ดึงจากคลาวด์ลบ key ที่ไม่มี');
  // นำเข้าไฟล์ตอนที่เก็บข้อมูลเต็ม: แจ้ง "บันทึกไม่สำเร็จ" และอยู่หน้าเดิม
  const f = path.join(require('os').tmpdir(), 'kanji-e2e-quota-' + Date.now() + '.json');
  fs.writeFileSync(f, JSON.stringify({ app: 'kanji-app', format: 1, data: { kw1: { z: { b: 5 } } } }));
  await p.evaluate(() => { goMe('backup'); Storage.prototype.setItem = () => { throw new DOMException('ทดสอบ: เต็ม', 'QuotaExceededError') }; window.__same = 1; });
  p.on('dialog', d => d.accept());
  await p.setInputFiles('#imp', f);
  await p.getByTestId('toast').filter({ hasText: 'บันทึกไม่สำเร็จ' }).waitFor();
  assert.strictEqual(await p.evaluate(() => window.__same), 1, 'เขียนไม่ได้ต้องไม่โหลดหน้าใหม่');
});

test('ส่งออก/นำเข้า: ข้อมูลกลับมาครบ และไฟล์ผิดรูปแบบถูกปฏิเสธ', async (b, base) => {
  const p = await fresh(b, base);
  await p.evaluate(() => localStorage.setItem('kw1', JSON.stringify({ 'テスト': { b: 3, w: 0, d: 1 } })));
  await p.evaluate(() => goMe('backup'));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('button:text-is("ส่งออก")').click()]);
  const f = path.join(require('os').tmpdir(), 'kanji-e2e-' + Date.now() + '.json');
  await dl.saveAs(f);
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  assert(o.app === 'kanji-app' && o.data.kw1 && o.data.kn_meta);
  assert.deepStrictEqual(o.data, await p.evaluate(() => snapshot()), 'ไฟล์ส่งออกต้องเป็นข้อมูลชุดเดียวกับที่ซิงก์ขึ้นคลาวด์ (snapshot ใน js/stats.js)');
  const readers = fs.readdirSync(path.join(ROOT, 'js')).filter(x => x.endsWith('.js') && /PK\.(forEach|map|reduce)\(k\s*=>\s*\{?\s*const v\s*=\s*readJSON/.test(fs.readFileSync(path.join(ROOT, 'js', x), 'utf8')));
  assert.deepStrictEqual(readers, ['stats.js'], 'อ่านความคืบหน้าทุก key ต้องผ่าน snapshot() ใน js/stats.js วิธีเดียว');
  await p.evaluate(() => localStorage.removeItem('kw1')); p.on('dialog', d => d.accept());
  await Promise.all([p.waitForNavigation(), p.setInputFiles('#imp', f)]);
  assert.strictEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('kw1'))['テスト'].b), 3);
  const bad = path.join(require('os').tmpdir(), 'kanji-e2e-bad.json'); fs.writeFileSync(bad, '{"hello":1}');
  await p.evaluate(() => goMe('backup')); await p.setInputFiles('#imp', bad);
  await p.waitForSelector('.toast');
  assert((await p.locator('.toast').innerText()).includes('ไม่ใช่ไฟล์'));
  fs.unlinkSync(f); fs.unlinkSync(bad);
});

test('บทสนทนา: ฟุริงะนะบนกรอบข้อความสีส้มมองเห็นได้ทั้งโหมดสว่างและมืด', async (b, base) => {
  for (const colorScheme of ['light', 'dark']) {
    const ctx = await b.newContext({ colorScheme, serviceWorkers: 'block' }), p = await ctx.newPage();
    await p.addInitScript(s => localStorage.setItem('kn_meta', JSON.stringify(s)), SEED);
    await p.goto(base); await p.evaluate(() => { tab = 'learn'; view = 'd'; fur = true; dgo(0) });
    const r = await p.evaluate(() => { const rt = document.querySelector('.dr.r .db rt'), db = rt.closest('.db'), cs = getComputedStyle;
      return { rt: cs(rt).color, txt: cs(db).color, bg: cs(db).backgroundColor, op: +cs(rt).opacity } });
    assert.strictEqual(r.rt, r.txt, colorScheme + ': สีฟุริงะนะต้องเหมือนตัวอักษรในกรอบ ' + JSON.stringify(r));
    assert(r.rt !== r.bg && r.op >= .8, colorScheme + JSON.stringify(r));
    await ctx.close();
  }
});

test('แท็บโปรไฟล์ = บัตรสัตว์เลี้ยง: เปิดจากปุ่มบนการ์ดหน้าแรก · อายุ วันเกิด ระดับความสนิท เรียนเพื่อ · แท็บนิสัย · แก้ชื่อ · คลังสะสมล็อกไว้ก่อน · กลับหน้าแรก', async (b, base) => {
  const p = await fresh(b, base, { viewport: { width: 375, height: 812 } });
  // อยู่ด้วยกัน 10 วัน · ถึงเป้า 3 วันติด · ความสนิท 57 = เพื่อนกัน (ร่าง 2) อีก 23 ถึงเพื่อนสนิท
  await p.evaluate(() => { const ds = i => { const d = new Date(); d.setDate(d.getDate() - i); return dstr(d) };
    M.pet.rv = ds(9); M.pet.bond = 57; M.pet.trait = 3; M.pet.goal = 'เพื่อไปสอบวัดระดับ JLPT'; M.days = {}; [0, 1, 2, 6, 7, 8, 9].forEach(i => M.days[ds(i)] = M.goal); saveM(); render() });
  await p.locator('.ppf').click();
  assert.deepStrictEqual(await p.evaluate(() => [tab, meView]), ['me', 'card'], 'ปุ่มโปรไฟล์บนการ์ดหน้าแรกเปิดบัตรตรงๆ');
  assert.strictEqual(await p.locator('#nav .on').innerText(), 'โปรไฟล์');
  const rows = await p.locator('.idr').allInnerTexts();
  const R = Object.fromEntries(rows.map(r => { const [k, ...v] = r.split('\n').map(x => x.trim()).filter(Boolean); return [k, v.join(' ')] }));
  assert.strictEqual(R['อายุ'], '10 วัน');
  assert(/2569|2026/.test(R['วันเกิด']), R['วันเกิด']);
  assert(/^เพื่อนกัน/.test(R['ความสนิท']) && /ร่าง 2 · อีก 23 แต้มถึงเพื่อนสนิท/.test(R['ความสนิท']), R['ความสนิท']);
  assert.strictEqual(R['เรียนเพื่อ'], 'สอบวัดระดับ JLPT');
  assert(/เรียนด้วยกัน 7 วัน/.test(await p.locator('.idnm').innerText()));
  assert(/3\s*วันติด/.test(await p.locator('.ids').innerText()));
  // แท็บนิสัย: ชื่อนิสัย คำอธิบาย และประโยคตัวอย่าง
  await p.locator('.idtb button:text-is("นิสัย")').click();
  const tr = await p.locator('.idbd').innerText();
  assert(tr.includes('ปากแข็งแต่ใจดี') && tr.includes('แอบดีใจ') && tr.includes('ชอบพูดว่า'), tr);
  await p.locator('.idtb button:text-is("เกี่ยวกับ")').click();
  // แก้ชื่อ: ตัดอักขระ HTML · ชื่อว่างไม่บันทึก · ยกเลิกไม่เปลี่ยน
  await p.locator('.ida[aria-label="แก้ชื่อ"]').click();
  await p.fill('#pfnm', '   '); await p.locator('.cov button:text-is("บันทึก")').click();
  assert.strictEqual(await p.evaluate(() => M.pet.name), 'ทดสอบ'); await p.locator('.cov button:text-is("ยกเลิก")').click();
  await p.locator('.ida[aria-label="แก้ชื่อ"]').click();
  await p.fill('#pfnm', 'โม<b>จิ'); await p.locator('.cov button:text-is("บันทึก")').click();
  assert.deepStrictEqual(await p.evaluate(() => [M.pet.name, JSON.parse(localStorage.getItem('kn_meta')).pet.name, document.querySelector('.idnm b').textContent]), ['โมbจิ', 'โมbจิ', 'โมbจิ']);
  // คลังสะสม: ลายครีมแต้มส้มใส่อยู่ ที่เหลือ 8 ลายล็อก (ภาพแมว) · เครื่องประดับ 26 ชิ้นเป็นไอคอนเฉพาะชิ้นของ (เจ้าของเลือก 2026-12-04) · ภาพวาดแล้ว (ไม่ใช่ผืนผ้าใบว่าง)
  const k = await p.evaluate(() => ({ on: [...document.querySelectorAll('.pfi.on b')].map(e => e.textContent), lock: document.querySelectorAll('.pfi.pfo .pfth').length,
    medal: document.querySelectorAll('.pfi.pfo>.ic2').length, drawn: [...document.querySelectorAll('#pfcv,.pfth')].every(c => c.getContext('2d').getImageData(0, 0, 48, 48).data.some(v => v)),
    icons: document.querySelectorAll('.pfi.pfo .accic').length }));
  assert.deepStrictEqual(k, { on: ['ครีมแต้มส้ม', 'โคมกระดาษ'], lock: 8, medal: 3, drawn: true, icons: 26 }, 'ใส่ลายครีมแต้มส้ม · โคมกระดาษวางอยู่ในห้องตั้งแต่แรก (v205)');
  // ไม่มีเลื่อนแนวนอนบนจอแคบ · ชื่อไม่ทับปุ่ม · ปุ่มกลับไปหน้าแรก
  await p.setViewportSize({ width: 320, height: 640 }); await p.evaluate(() => { M.pet.name = 'เจ้าเหมียวน้อยจ๋า'; render() });
  assert(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'หน้าโปรไฟล์ล้นจอแนวนอน');
  assert(await p.evaluate(() => { const a = document.querySelector('.idact').getBoundingClientRect(), n = document.querySelector('.idnm b').getBoundingClientRect(); return n.top >= a.bottom - 1 }), 'ชื่อทับปุ่ม');
  await p.locator('#nav button:has-text("หน้าแรก")').click();
  assert.strictEqual(await p.evaluate(() => tab), 'home');
  assert.strictEqual(await p.locator('#petcv').count(), 1, 'กลับหน้าแรกแล้วแมวกลับมา');
  // สัตว์เลี้ยงรุ่นเก่าที่ไม่มี rv: นับอายุจากวันแรกที่มีใน M.days · กระต่ายไม่มีช่องลายขน
  await p.evaluate(() => { delete M.pet.rv; M.pet.sp = 1; goProf() });
  assert(/อายุ\s*10 วัน/.test(await p.locator('.idr:has-text("อายุ")').innerText()));
  assert.deepStrictEqual(await p.evaluate(() => [document.querySelectorAll('.pfth').length, document.querySelectorAll('.pfe').length]), [0, 1]);
  assert.deepStrictEqual(p.errors, []);
});

test('ที่เก็บข้อมูลในเครื่องเขียนไม่ได้ (พื้นที่เต็ม/โหมดส่วนตัว): แจ้งผู้ใช้ครั้งเดียว และไม่พาไปหน้า Google · ปุ่มฟังเสียงเล่นไม่ได้ก็แจ้งผู้ใช้', async (b, base) => {
  const db = mockCloud(); db.google = true;
  const p = await cloudPage(b, base, db);
  // เก็บทุกข้อความเด้งที่ขึ้นจอ · นับหลังคิวข้อความว่าง (toastFree) จะได้รู้ว่าไม่มีข้อความซ้ำรอขึ้นอยู่
  await p.evaluate(() => { window.__toasts = []; new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.dataset && n.dataset.testid === 'toast') window.__toasts.push(n.textContent) }))).observe(document.body, { childList: true }); });
  const shown = async s => { await p.waitForFunction(() => Date.now() > toastFree, null, { timeout: 15000 }); return p.evaluate(s => window.__toasts.filter(m => m.includes(s)).length, s) };
  // ปุ่มฟังเสียง: เบราว์เซอร์เล่นไม่ได้ → แจ้ง ไม่เงียบ
  // speak รอรายชื่อเสียงไม่เกิน 0.6 วิ (Safari โหลดช้า · js/sound.js) ข้อความจึงขึ้นหลังจากนั้น
  await p.evaluate(() => { speechSynthesis.speak = () => { throw new Error('ทดสอบ: เล่นไม่ได้') }; speak('ねこ'); });
  await p.waitForFunction(() => window.__toasts.some(m => m.includes('เล่นเสียงไม่ได้ค่ะ')), null, { timeout: 5000 });
  assert.strictEqual(await shown('เล่นเสียงไม่ได้ค่ะ'), 1);
  // เขียนไม่ได้: บันทึกหลายครั้งแจ้งแค่ครั้งเดียว แอปยังทำงานต่อด้วยข้อมูลในหน่วยความจำ
  await p.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('ทดสอบ: เต็ม', 'QuotaExceededError') }; M.goal = 30; saveM(); save(); saveM(); render(); });
  assert.strictEqual(await shown('บันทึกข้อมูลในเครื่องไม่ได้'), 1);
  assert.strictEqual(await p.evaluate(() => M.goal), 30);
  // เข้าสู่ระบบด้วย Google: เก็บ code_verifier ไม่ได้ → ไม่ไปหน้า Google (กลับมาก็เข้าสู่ระบบไม่ได้อยู่ดี) และบอกให้ใช้อีเมล
  await p.evaluate(() => goMe('acct')); await p.waitForSelector('.sgg');
  const url = p.url();
  await p.locator('.sgg').click();
  await p.waitForSelector('text=เข้าสู่ระบบด้วย Google ไม่ได้ในโหมดนี้');
  assert.strictEqual(p.url(), url); assert(!db.auth, 'ต้องไม่เรียกหน้า authorize');
  assert.deepStrictEqual(p.errors, []);
});

test('แท็บเรียน: หน้ารวมมีเส้นทางเรียน (ย้ายจากหน้าแรก) · ปุ่มเรียนต่อ · ปุ่มกลับในหมวดย่อยกลับหน้ารวม · แตะแท็บเรียนซ้ำกลับหน้ารวม', async (b, base) => {
  const p = await fresh(b, base, { viewport: { width: 390, height: 844 } });
  assert(!(await p.locator('#app').innerText()).includes('เส้นทางเรียน'), 'หน้าแรกไม่มีเส้นทางเรียนแล้ว');
  assert.strictEqual(await p.locator('#app .path').count(), 0);
  await p.locator('#nav button:has-text("เรียน")').first().click();
  assert.deepStrictEqual(await p.evaluate(() => [tab, view]), ['learn', 'path']);
  assert.strictEqual(await p.locator('#nav .on').innerText(), 'เรียน');
  const t = await p.locator('#app').innerText();
  assert(t.includes('เส้นทางเรียน') && t.includes('กำลังเรียนระดับ N5'), t.slice(0, 200));
  assert.strictEqual(await p.locator('#app .path .pc').count(), 4, 'คานะ N5 N4 N3');
  // ปุ่มเรียนต่อ → หมวดล่าสุด (ค่าเริ่มต้นคันจิ) · ปุ่มกลับ → หน้ารวม (ไม่ใช่หน้าแรก)
  await p.locator('#app .big').click();
  assert.deepStrictEqual(await p.evaluate(() => [tab, view, ds]), ['learn', 's', 'k']);
  await p.locator('.top .bk').click();
  assert.deepStrictEqual(await p.evaluate(() => [tab, view]), ['learn', 'path']);
  // การ์ดคานะ → ตารางคานะ · แตะแท็บเรียนซ้ำ → หน้ารวม
  await p.locator('.pc.big1').click();
  assert.deepStrictEqual(await p.evaluate(() => [view, ds]), ['s', 'a']);
  await p.locator('#nav button:has-text("เรียน")').first().click();
  assert.strictEqual(await p.evaluate(() => view), 'path');
  // การ์ด N5 → หน้าหมวดของระดับ → ปุ่มกลับ → หน้ารวม
  await p.locator('.path .pc:has-text("N5")').first().click();
  assert.strictEqual(await p.evaluate(() => view), 'n5');
  await p.locator('.top .bk').click();
  assert.strictEqual(await p.evaluate(() => view), 'path');
  // ปุ่มทบทวนบนหน้าแรกยังพาเข้าหมวดล่าสุดได้ตรงๆ
  await p.locator('#nav button:has-text("หน้าแรก")').click();
  await p.locator('#app .big').click();
  assert.deepStrictEqual(await p.evaluate(() => [tab, view, ds]), ['learn', 's', 'a']);
  assert(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  assert.deepStrictEqual(p.errors, []);
});

test('แถบล่าง 5 หมวด: หน้าแรก เรียน ความคืบหน้า (ภาพรวม/ผิดบ่อย) ร้านค้า (โคบัง) โปรไฟล์ (บัตร + เมนู: บัญชี สำรองข้อมูล เครดิต)', async (b, base) => {
  const p = await fresh(b, base, { viewport: { width: 375, height: 812 } });
  assert.deepStrictEqual(await p.locator('#nav button').allInnerTexts(), ['หน้าแรก', 'เรียน', 'ความคืบหน้า', 'ร้านค้า', 'โปรไฟล์']);
  // ป้ายทุกปุ่มอยู่บรรทัดเดียว ไม่ล้นปุ่มบนจอมือถือแคบ
  assert(await p.evaluate(() => [...document.querySelectorAll('#nav button')].every(x => x.scrollWidth <= x.clientWidth + 1)), 'ป้ายแถบล่างล้น');
  // ความคืบหน้า: ภาพรวม ↔ ผิดบ่อย แถบล่างเน้นความคืบหน้าทั้งสองหน้า · ไม่มีส่วนบัญชี/สำรองข้อมูลแล้ว
  await p.locator('#nav button:has-text("ความคืบหน้า")').click();
  let t = await p.locator('#app').innerText();
  assert(t.includes('ได้ตรา') && t.includes('ข้อต่อวัน') && !t.includes('สำรองข้อมูล') && !t.includes('เกี่ยวกับและเครดิต'), t.slice(0, 300));
  await p.locator('.pgs button:text-is("ผิดบ่อย")').click();
  assert.deepStrictEqual(await p.evaluate(() => [tab, document.querySelector('#nav .on').textContent, document.querySelector('.pgs .on').textContent]), ['mis', 'ความคืบหน้า', 'ผิดบ่อย']);
  assert((await p.locator('#app').innerText()).includes('ผิดตั้งแต่ 2 ครั้ง'));
  await p.locator('.pgs button:text-is("ภาพรวม")').click();
  assert.strictEqual(await p.evaluate(() => tab), 'stats');
  // ร้านค้า (ร้านออนไลน์): ยอดโคบัง ถุงโชคดี หมวดของ ไม่มีราคาเงินจริง (รายละเอียดใน tests/e2e/shop.js)
  await p.locator('#nav button:has-text("ร้านค้า")').click();
  t = await p.locator('#app').innerText();
  assert(t.includes('โคบัง') && t.includes('ถุงโชคดี') && t.includes('ของเดิม') && t.includes('อาหารต่างประเทศ') && t.includes('ไม่ใช้เงินจริง') && !/฿|บาท|THB/.test(t), t);
  // โปรไฟล์ (v123 เจ้าของขอสลับ): แท็บเปิดมาเป็นเมนู → ดูโปรไฟล์ = บัตรสัตว์เลี้ยง → กลับเมนู → หน้าย่อย (สำรองข้อมูล เครดิต) → กลับเมนู · แตะแท็บซ้ำกลับเมนู
  await p.locator('#nav button:has-text("โปรไฟล์")').click();
  assert.deepStrictEqual(await p.evaluate(() => [meView, document.querySelectorAll('.idc').length, document.querySelector('.mehd h1').textContent]), ['menu', 0, 'โปรไฟล์'], 'แท็บโปรไฟล์เปิดมาเป็นเมนู');
  await p.locator('.mnh .mnl:has-text("ดูโปรไฟล์")').click();
  assert.deepStrictEqual(await p.evaluate(() => [meView, document.querySelectorAll('.idc').length]), ['card', 1], 'ดูโปรไฟล์ = บัตร');
  await p.locator('.top .bk').click(); assert.strictEqual(await p.evaluate(() => meView), 'menu');
  t = await p.locator('#app').innerText();
  ['ดูโปรไฟล์', 'แก้ไข', 'บัญชีและข้อมูล', 'สำรองข้อมูล', 'ระดับที่เรียน', 'ช่วยเหลือและข้อมูล', 'แนะนำแอป', 'ลิขสิทธิ์และเครดิต', 'นโยบายความเป็นส่วนตัว', 'ข้อกำหนดการใช้งาน'].forEach(k => assert(t.includes(k), 'เมนูขาด ' + k));
  assert.strictEqual(await p.locator('.mnr[href="privacy.html"][target=_blank][rel~=noopener]').count(), 1);
  await p.locator('.mnr:has-text("สำรองข้อมูล")').click();
  assert.deepStrictEqual(await p.evaluate(() => [meView, !!document.querySelector('#imp'), document.querySelector('.top b').textContent]), ['backup', true, 'สำรองข้อมูล']);
  await p.locator('.top .bk').click(); assert.strictEqual(await p.evaluate(() => meView), 'menu');
  await p.locator('.mnr:has-text("ลิขสิทธิ์และเครดิต")').click();
  assert(await p.locator('#credits[open]').count() === 1 && (await p.locator('#credits').innerText()).includes('KanjiVG'));
  await p.locator('.top .bk').click(); await p.locator('.mnq:has-text("คลังสะสม")').click();
  assert.strictEqual(await p.evaluate(() => meView), 'card');
  await p.locator('#nav button:has-text("โปรไฟล์")').click();
  assert.strictEqual(await p.evaluate(() => meView), 'menu', 'แตะแท็บโปรไฟล์ซ้ำกลับเมนู');
  // ธีม: ตามเครื่อง (ไม่มี data-theme) → มืด → สว่าง จำไว้ใน kn_theme และใช้ทันทีตอนเปิดแอปใหม่ · กลับตามเครื่องลบค่าทิ้ง
  const th = () => p.evaluate(() => [document.documentElement.dataset.theme || 'auto', localStorage.getItem('kn_theme'), getComputedStyle(document.body).backgroundColor, document.querySelector('.seg2 [aria-pressed=true]').textContent]);
  assert.deepStrictEqual((await th()).slice(0, 2), ['auto', null]);
  await p.locator('.seg2 button:text-is("มืด")').click(); let v = await th(); assert.deepStrictEqual([v[0], v[1], v[3]], ['dark', 'dark', 'มืด']); const dk = v[2];
  await p.reload(); assert.strictEqual(await p.evaluate(() => document.documentElement.dataset.theme), 'dark', 'จำธีมหลังเปิดใหม่');
  await p.evaluate(() => goTab('me')); await p.locator('.seg2 button:text-is("สว่าง")').click(); v = await th(); assert.deepStrictEqual([v[0], v[1], v[3]], ['light', 'light', 'สว่าง']); assert.notStrictEqual(v[2], dk, 'พื้นหลังเปลี่ยนตามธีม');
  await p.locator('.seg2 button:text-is("ตามเครื่อง")').click(); assert.deepStrictEqual((await th()).slice(0, 2), ['auto', null]);
  for (const n of ['หน้าแรก', 'เรียน', 'ความคืบหน้า', 'ร้านค้า', 'โปรไฟล์']) { await p.locator(`#nav button:has-text("${n}")`).click(); assert(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), n + ' ล้นจอแนวนอน'); }
  assert.deepStrictEqual(p.errors, []);
});

test('หลักฐาน: snap(p, ชื่อ, { animations: true }) ถ่ายกลางอนิเมชันได้ (ลงไฟล์ใน test-results/e2e/ และ summary) · ค่าเริ่มต้นรอให้อนิเมชันจบก่อนถ่าย', async (b) => {
  const p = await (await b.newContext()).newPage();
  await p.setContent('<style>@keyframes f{from{opacity:0}to{opacity:1}}body{margin:0;background:#fff}div{width:80px;height:80px;background:#f00;animation:f 60s linear forwards}</style><div></div>');
  await p.waitForTimeout(200);
  const mid = await snap(p, 'anim-mid', { animations: true }), end = await snap(p, 'anim-end');
  assert.match(mid, /-anim-mid\.png$/); assert.match(end, /-anim-end\.png$/);
  const img = f => fs.readFileSync(path.join(ROOT, 'test-results/e2e', f));
  assert(!img(mid).equals(img(end)), 'ภาพกลางอนิเมชัน (ยังจางเกือบขาว) ต้องต่างจากภาพที่รอให้อนิเมชันจบ (แดงเต็ม)');
  // CI อัปโหลดภาพหลักฐานไม่ได้ถ้าชื่อไฟล์มี " : < > | * ? (2026-12-16 ชื่อขั้น "15:30" ทำให้ CI ล้ม) → ตัวบันทึกแทนด้วย -
  const odd = await snap(p, 'เวลา 15:30 "a" <b>|c*?');
  assert(!/["':<>|*?]/.test(odd) && fs.existsSync(path.join(ROOT, 'test-results/e2e', odd)), 'ชื่อไฟล์ภาพไม่มีอักขระที่ CI ไม่รับ: ' + odd);
});

test('หน้าต่าง: ทุกหน้าต่างกลางจอสร้างด้วย openDlg ใน js/core.js · role=dialog aria-modal · ปิดด้วย Escape/พื้นหลังเฉพาะที่ปิดได้ · ไม่เปิดซ้อน', async (b, base) => {
  const own = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js') && f !== 'core.js' && /className\s*=\s*['"`]cov\b|class="cov[\s"]/.test(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8')));
  assert.deepStrictEqual(own, [], 'สร้างหน้าต่างกลางจอด้วย openDlg ใน js/core.js แทนการสร้าง .cov เอง');
  const p = await fresh(b, base);
  const st = () => p.evaluate(() => [...document.querySelectorAll('.cov')].map(o => { const d = o.querySelector('.cdl'); return d ? [d.getAttribute('role'), d.getAttribute('aria-modal')].join() : 'bare' }));
  // หน้าต่างตั้งเป้า: ปิดได้ด้วย Escape · เปิดแก้ชื่อซ้อนไม่ได้
  await p.evaluate(() => setGoal());
  assert.deepStrictEqual(await st(), ['dialog,true']);
  assert.strictEqual(await p.evaluate(() => document.querySelector('.cdl').getAttribute('aria-labelledby')), 'glh');
  await p.evaluate(() => pfEdit()); assert.strictEqual((await st()).length, 1, 'ห้ามเปิดซ้อน');
  await p.keyboard.press('Escape'); assert.deepStrictEqual(await st(), []);
  // แตะพื้นหลังปิดได้
  await p.evaluate(() => setGoal()); await p.waitForTimeout(450); await p.mouse.click(5, 5); assert.deepStrictEqual(await st(), []);
  // close:false: พื้นหลังและ Escape ไม่ปิด ต้องกดปุ่มเอง
  await p.evaluate(() => { const o = openDlg('<button data-p="1">ตกลง</button>', { close: false }); o.querySelector('button').onclick = () => o.remove(); o.querySelector('button').focus(); });
  await p.mouse.click(5, 5); await p.keyboard.press('Escape'); assert.strictEqual((await st()).length, 1, 'close:false ต้องไม่ปิดเอง');
  await p.locator('.cov button:text-is("ตกลง")').click(); assert.deepStrictEqual(await st(), []);
  // ถามตอนซิงก์ชนกัน: เปิดซ้อนหน้าต่างอื่นได้ และต้องเลือกเอง
  await p.evaluate(() => { setGoal(); cloudAsk({}, { data: {}, updated_at: null }, k => { window.__pick = k }) });
  assert.strictEqual((await st()).length, 2);
  await p.mouse.click(5, 5); await p.keyboard.press('Escape');
  await p.evaluate(() => [...document.querySelectorAll('.cov')].pop().querySelector('button[data-p="cloud"]').click());
  assert.strictEqual(await p.evaluate(() => window.__pick), 'cloud');
  await p.evaluate(() => document.querySelectorAll('.cov').forEach(o => o.remove()));
  // ร้านค้า: หน้าต่างใหม่แทนอันเดิม
  await p.evaluate(() => { feedOpen(); shOpen('<p>ทดสอบ</p>', { tid: 'x-test' }) });
  assert.strictEqual(await p.locator('.shov').count(), 1); assert.strictEqual(await p.getByTestId('x-test').count(), 1);
  assert.deepStrictEqual(p.errors, []);
});
