// แผนที่เดือนในหน้าเรียน (เจ้าของเลือก 2026-12-26 "ทางเดินทั้งสัปดาห์ ทำขยายเป็นรายเดือนด้วยเลย แล้วเลื่อนแผนที่ขึ้นลงเอา"): ทางงูจากล่างขึ้นบน ป้ายละวัน กล่องของขวัญปิดท้ายทุกสัปดาห์
// ไฟล์นี้วางป้ายและกล่อง · ภาพหมู่บ้านและแสงตามเวลาอยู่ js/mapart.js (PlanArt) · ข้อมูลอยู่ js/plan.js · test e2e.js "กำหนดการ แผนที่เดือน"
// ระยะแนวตั้ง (px): แถวละ PM_ROW (จอแคบใช้ค่าหลัง เพราะข้อความในป้ายขึ้นหลายบรรทัด) ป้ายยืนเหนือก้นแถว PM_FOOT (ที่ว่างของการ์ดใต้ป้าย) · ช่องคั่นสัปดาห์ PM_GAP ให้สถานี โรงเรียน ศาลเจ้ายืนได้ · ป้ายชื่อสัปดาห์สูงจากก้นช่อง PM_SIGN
const PM_ROW = [180, 208], PM_FOOT = 114, PM_GAP = 214, PM_SIGN = 206;
// ตำแหน่งป้ายทุกวันและกล่อง: x เป็น px · y วัดจากก้นแผนที่ · bot = ที่ว่างล่างสุดที่แผ่นตารางบัง · G = ป้ายชื่อสัปดาห์ อยู่ฝั่งตรงข้ามทาง (y0 = ก้นช่องคั่น)
// ป้ายขยับจากแนวเล็กน้อยให้ทางโค้งเป็นธรรมชาติ (จอแคบขยับเฉพาะแนวตั้ง)
function pmLay(ym, X, cw, bot = 0) {
  const L = [], G = [], row = PM_ROW[cw < 140 ? 1 : 0], jx = Math.max(0, Math.min(30, (X[1] - X[0] - cw - 6) / 2)), off = (k, s) => strHash('pm' + k, s) % 1000 / 500 - 1; let y = bot, dir = 1;
  for (let w = 0; w < 4; w++) {
    const a = w * 7 + 1, b = w === 3 ? planLen(ym) : a + 6, it = [...Array.from({ length: b - a + 1 }, (_, i) => ({ d: a + i })), { w }];
    G.push({ w, y0: y, dir, x: dir > 0 ? (X[1] + X[2]) / 2 : (X[0] + X[1]) / 2, a, b }); y += PM_GAP;
    for (let i = 0; i < it.length; i += 3) { const r = it.slice(i, i + 3), xs = r.length === 2 ? [X[0], X[2]] : X.slice(0, 3); if (dir < 0) xs.reverse(); r.forEach((o, j) => { const k = o.d || 'box' + w; L.push({ ...o, x: xs[j] + off(k, 7) * jx, y: y + PM_FOOT + (j === 1 ? off(k, 11) * (jx ? 12 : 4) : 0) }) }); y += row; if (r.length > 1) dir = -dir }
  }
  return { L, G, H: y + PlanArt.SKY };
}
// bot = ความสูงของแผ่นตารางที่หุบอยู่ (iPad แนวตั้ง)
function planMap(tr, bot = 0) {
  planM(); const now = planToday(), ym = now.slice(0, 7), side = tr.closest('.lpw')?.querySelector('.lpside'), W = tr.clientWidth, xl = side ? side.offsetLeft + side.offsetWidth + 10 : 6, col = (W - xl - 8) / 3, cw = Math.min(156, col - 6), X = [0, 1, 2].map(i => xl + col * (i + .5));
  const { L, G, H } = pmLay(ym, X, cw, bot), box = document.createElement('div'), cv = document.createElement('canvas'), top = y => H - y; box.className = 'lpmap'; box.style.height = H + 'px'; cv.className = 'lpbg'; cv.setAttribute('aria-hidden', 'true'); box.append(cv);
  const st = d => d < M.plan.from ? 'old' : d === now ? 'now' : planOk(d) ? 'ok' : d < now ? 'miss' : 'next', tag = (html, x, y) => { box.insertAdjacentHTML('beforeend', html); const e = box.lastElementChild; e.style.left = x + 'px'; e.style.top = top(y) + 10 + 'px'; return e }, mon = planDate(now).toLocaleDateString('th-TH', { month: 'short' });
  const steps = planOf(now), more = steps.find(s => !s.ok), cards = L.filter(o => o.d || planDays(ym, o.w).length).map(o => {
    if (!o.d) { const s = o.s = planBoxS(ym, o.w), D = planDays(ym, o.w), b = PLAN_BOX[o.w];
      return Object.assign(o, { e: tag(`<button type="button" class="lpday" data-testid="plan-box-${o.w}" data-s="${s}" onclick="planBox(${o.w})"><b>กล่องสัปดาห์ที่ ${o.w + 1}</b>${s === 'ready' ? '<span class="lpgo">เปิดกล่อง</span>' : s === 'got' ? '<span>เปิดแล้ว</span>' : `<span>${b.k} โคบัง + ${FOOD.find(f => f.k === b.f).n}</span><span>เดินแล้ว ${D.filter(planOk).length}/${D.length} วัน</span>`}</button>`, o.x, o.y) }) }
    const day = `${ym}-${String(o.d).padStart(2, '0')}`, s = o.s = st(day); if (s === 'old') return Object.assign(o, { e: tag(`<span class="lpday" data-testid="plan-day-${o.d}" data-s="old">${o.d}</span>`, o.x, o.y) });
    const m = s === 'now' ? steps[0] : planOf(day)[0], ok = planOk(day), lab = s === 'now' ? `วันนี้ ${o.d} ${mon}` : `${PLAN_WD[planWd(day)]} ${o.d}${s === 'miss' ? ' · ทำย้อนหลังได้' : ''}`;
    return Object.assign(o, { e: tag(`<button type="button" class="lpday" data-testid="plan-day-${o.d}" data-s="${s}" onclick="planDay('${day}')"><span>${lab}</span><b>${icx(ok ? 'check' : m.ic, 16)} ${m.nm}</b>${s === 'now' && more ? `<span class="lpgo">${ok ? 'ขั้นต่อไป' : m.n ? 'ทำต่อ' : 'เริ่ม'}</span>` : ''}</button>`, o.x, o.y) });
  });
  cards.forEach(o => { if (o.s !== 'old') o.e.style.width = cw + 'px' });
  const signs = G.map(g => { const D = planDays(ym, g.w); return tag(`<div class="lpwk"><b>สัปดาห์ที่ ${g.w + 1}</b> ${g.a}–${g.b} ${mon}${D.length ? ` · ${D.filter(planOk).length}/${D.length}` : ''}</div>`, g.x, g.y0 + PM_SIGN) });
  const me = cards.find(o => o.s === 'now'); if (me) box.append(pmPet(me.x, top(me.y)));
  tr.replaceChildren(box); const dt = new Date(), at = e => [e.offsetLeft - e.offsetWidth / 2, e.offsetTop, e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight];
  PlanArt.draw(cv, { W, H, L, G, left: side ? xl : 0, date: dt, se: window.PixelCat ? PixelCat.season() : 'spring', m: dt.getMonth() + 1, marks: (O, l) => pmMarks(O, l, cards, top),
    block: [...cards.map(o => { const r = at(o.e), u = o.s === 'now' ? 96 : o.d ? 16 : 66; return [Math.min(r[0], o.x - 50), top(o.y) - u, Math.max(r[2], o.x + 50), r[3]] }), ...signs.map(at)] });
  const go = document.querySelector('#app .lpnow'), seen = () => { const a = me.e.offsetTop - tr.scrollTop; go.hidden = a > 0 && a + me.e.offsetHeight < tr.clientHeight - pmCover(tr) };
  const held = pmHeld && cards.find(o => (o.d || 'w' + o.w) === pmHeld.k); tr.scrollTop = held ? pmTo(tr, held) + pmHeld.dy : pmTo(tr, me); tr.pmHome = held ? null : tr.scrollTop; pmHeld = null; if (go) { tr.onscroll = seen; seen(); go.onclick = () => pmBack(tr, true) } pmClock();
}
// ส่วนล่างของกรอบที่แผ่นตารางบังอยู่ตอนนี้ (px) · จุดเลื่อนที่วันนี้อยู่กลางส่วนที่เห็น
const pmCover = tr => { const s = document.querySelector('#app .lpsheet'); return s ? Math.max(0, tr.getBoundingClientRect().bottom - s.getBoundingClientRect().top) : 0 };
const pmTo = (tr, me) => me.e.offsetTop + me.e.offsetHeight / 2 - 40 - (tr.clientHeight - pmCover(tr)) / 2;
function pmBack(tr, soft) { const e = tr.querySelector('[data-s=now]'); if (!e) return; tr.pmHome = Math.max(0, Math.min(tr.scrollHeight - tr.clientHeight, pmTo(tr, { e }))); tr.scrollTo({ top: tr.pmHome, behavior: soft && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' }) }
// จัดผังใหม่ตอนผู้เรียนเลื่อนไปดูวันอื่นอยู่ (จอเปลี่ยนขนาด หมุนจอ): จำป้ายที่อยู่กลางส่วนที่เห็น แล้ววางกลับที่เดิม · ยังอยู่ที่วันนี้ = วันนี้กลางจอเหมือนวาดใหม่ · test e2e.js "แผนที่ไม่เด้งกลับเอง"
let pmHeld = null;
function pmHold(tr) { pmHeld = null; if (!tr || tr.pmHome === undefined || (tr.pmHome !== null && Math.abs(tr.scrollTop - tr.pmHome) < 5)) return; const mid = e => e.offsetTop + e.offsetHeight / 2 - 40, y = tr.scrollTop + (tr.clientHeight - pmCover(tr)) / 2;
  const e = [...tr.querySelectorAll('.lpday')].sort((a, b) => Math.abs(mid(a) - y) - Math.abs(mid(b) - y))[0], [, t, n] = e.dataset.testid.match(/plan-(day|box)-(\d+)/); pmHeld = { k: t === 'day' ? +n : 'w' + n, dy: y - mid(e) } }
// เปิดหน้าค้างไว้: ทุกนาทีดูว่าแสงถึงช่วงถัดไปหรือยัง · ลงแสงใหม่อย่างเดียว ป้ายและที่เลื่อนอยู่ไม่ขยับ
let pmT = 0;
function pmClock() { if (!pmT) pmT = setInterval(pmTick, 60000) }
function pmTick() { const c = document.querySelector('#app .lpbg'); if (!c) { clearInterval(pmT); pmT = 0; return } if (document.hidden || !PlanArt.relight(c, new Date())) return; const k = document.querySelector('#app canvas.lpcat'); if (k) pmCat(k) }
// น้องใช้ชุดสีตามเวลาของฉาก (กลางคืน = เส้นขอบสว่าง) แบบเดียวกับหน้าแรก
const pmCat = k => { const g = k.getContext('2d'); g.clearRect(0, 0, 48, 48); PixelCat._t.draw(g, PixelCat._t.frame('sit', 0, PixelCat.tod() === 'night' ? 'dark' : 'light', M.pet.coat || 'cream', M.pet.acc || 'none')) };
function pmPet(x, y) {
  const sp = (M.pet && M.pet.sp) || 0; let k;
  if (sp === 0 && window.PixelCat) { k = document.createElement('canvas'); k.width = k.height = 48; pmCat(k) } else { k = document.createElement('span'); k.textContent = SPC[sp][0] }
  k.className = 'lpcat'; k.setAttribute('aria-hidden', 'true'); k.style.left = x + 'px'; k.style.top = y + 'px'; return k;
}
// ป้ายกลมของแต่ละวันและกล่องของขวัญ: วาดหลังลงแสง ให้อ่านสถานะได้ทุกเวลา · ทำแล้ว = เขียวมีเครื่องหมายถูก วันนี้ = ทอง ขาด = ส้ม วันข้างหน้า = หินอ่อน
const PM_TOP = { ok: ['#4f9a5a', '#86cf8c', '#33693e'], now: ['#e8b23f', '#ffe493', '#a8742a'], miss: ['#d9935f', '#f0c19a', '#935f38'], next: ['#d6d0c5', '#f7f4ee', '#8f8a82'], old: ['#aaa69f', '#cbc6bd', '#77736c'] };
function pmMarks(O, l, cards, top) {
  const s = PlanArt.S, dim = 1 - Math.min(1, l.glow) * .22, hue = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) * dim); return v };
  for (const o of cards) {
    const x = Math.round(o.x / s), y = Math.round(top(o.y) / s); if (!o.d) { pmGift((a, b, c, d, e) => /rgba/.test(e) ? O.R(a, b, c, d, '#1e0f04', .3) : O.R(a, b, c, d, hue(e)), x, y, o.s, o.w === 3); continue }
    const [a, b, c] = PM_TOP[o.s].map(hue), r = o.s === 'old' ? 6 : 9; O.el(x, y + 2.6, r + 1.5, 4.4, '#2a2430', .28); O.el(x, y + 1.6, r, 3.9, c); O.el(x, y - .4, r, 3.8, (X, Y, u, v) => u * u + v * v > .7 && v < .1 ? b : a);
    if (o.s === 'ok') { O.line(x - 3, y - 1, x - 1, y + 1, '#ffffff', 2); O.line(x - 1, y + 1, x + 3, y - 3, '#ffffff', 2) }
  }
}
// กล่องของขวัญพิกเซล: รอ = ปิด · พร้อมเปิด = มีประกาย · เปิดแล้ว = ฝาเปิด · กล่องท้ายเดือนใหญ่กว่าและเป็นสีทอง
function pmGift(R, x, y, s, big) {
  const w = big ? 14 : 11, h = big ? 14 : 11, [a, b, c, r] = big ? ['#e2b04a', '#f6d872', '#b07a28', '#d9503c'] : ['#d9503c', '#e8705c', '#a8322a', '#f6d872'], t = y - h; R(x - w - 1, y + 1, w * 2 + 2, 1, 'rgba(30,15,4,.35)');
  if (s === 'got') { R(x - w, t + 3, w * 2, h - 2, '#5e3b1e'); R(x - w + 1, t + 4, w * 2 - 2, h - 4, a); R(x - w + 1, t + 4, w * 2 - 2, 2, c); R(x - 2, t + 4, 4, h - 4, r); R(x + w - 2, t - 3, 5, 9, '#5e3b1e'); R(x + w - 1, t - 2, 3, 7, b); return }
  R(x - w, t, w * 2, h + 1, '#5e3b1e'); R(x - w + 1, t + 1, w * 2 - 2, h - 1, a); R(x - w + 1, t + 1, w * 2 - 2, 3, b); R(x - w + 1, t + 4, w * 2 - 2, 1, c); R(x - 2, t + 1, 4, h - 1, r); R(x - 6, t - 4, 5, 4, r); R(x + 1, t - 4, 5, 4, r); R(x - 5, t - 3, 2, 2, c); R(x + 3, t - 3, 2, 2, c); R(x - 1, t - 2, 2, 3, c);
  if (s === 'ready') for (const [i, j] of [[-w - 4, -2], [w + 3, 1], [-w - 1, -8], [w, -7], [0, -11]]) { R(x + i, t + j - 1, 1, 3, '#fff6c8'); R(x + i - 1, t + j, 3, 1, '#fff6c8'); R(x + i, t + j, 1, 1, '#ffffff') }
}
