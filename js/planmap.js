// แผนที่เดือนในหน้าเรียน (เจ้าของเลือก 2026-12-26 "ทางเดินทั้งสัปดาห์ ทำขยายเป็นรายเดือนด้วยเลย แล้วเลื่อนแผนที่ขึ้นลงเอา"): ทางงูจากล่างขึ้นบน ป้ายละวัน กล่องของขวัญปิดท้ายทุกสัปดาห์
// คั่นสัปดาห์ด้วยแม่น้ำมีสะพาน หมู่บ้าน ประตูโทริอิ และภูเขาปลายเดือน · ข้อมูลอยู่ js/plan.js · test e2e.js "กำหนดการ แผนที่เดือน"
// สีตามฤดู: หญ้า 3 · ต้นไม้ 3 · ทาง 2 · ดอกไม้
const LP_SEA = { spring: ['#a8d77e', '#97cb6f', '#b5df8c', '#2f7a3f', '#3f9450', '#4fa860', '#c9a46c', '#e8d1a0', ['#f6a6c1', '#fff1a8', '#ffffff']], summer: ['#93c96a', '#84bd5c', '#a3d47a', '#22663a', '#2f7a46', '#3f9450', '#c9a46c', '#e8d1a0', ['#fff1a8', '#ffffff', '#f6d872']],
  autumn: ['#c9c27a', '#b9b06a', '#d6cf8a', '#b4532a', '#d0703a', '#e8964a', '#b99060', '#e2c896', ['#e2b04a', '#c8372d', '#fff1a8']], winter: ['#e8eef4', '#dbe4ee', '#f6f9fc', '#3f6b55', '#527d66', '#f6f9fc', '#bfb6a6', '#e9e4da', ['#ffffff', '#c9d6e3', '#dbe4ee']] };
// ระยะแนวตั้ง (px): แถวละ PM_ROW ป้ายยืนเหนือก้นแถว PM_FOOT (ที่ว่างของการ์ดใต้ป้าย) · คั่นสัปดาห์ PM_GAP · ฟ้าบนสุด PM_SKY
const PM_S = 4, PM_ROW = 180, PM_FOOT = 114, PM_GAP = 118, PM_SKY = 116;
// ตำแหน่งป้ายทุกวันและกล่อง: x เป็น px · y วัดจากก้นแผนที่ · G = ป้ายชื่อสัปดาห์ อยู่ฝั่งตรงข้ามทาง
function pmLay(ym, X) {
  const L = [], G = []; let y = 0, dir = 1;
  for (let w = 0; w < 4; w++) {
    const a = w * 7 + 1, b = w === 3 ? planLen(ym) : a + 6, it = [...Array.from({ length: b - a + 1 }, (_, i) => ({ d: a + i })), { w }];
    G.push({ w, y, x: dir > 0 ? (X[1] + X[2]) / 2 : (X[0] + X[1]) / 2, a, b }); y += PM_GAP;
    for (let i = 0; i < it.length; i += 3) { const r = it.slice(i, i + 3), xs = r.length === 2 ? [X[0], X[2]] : X.slice(0, 3); if (dir < 0) xs.reverse(); r.forEach((o, j) => L.push({ ...o, x: xs[j], y: y + PM_FOOT })); y += PM_ROW; if (r.length > 1) dir = -dir }
  }
  return { L, G, H: y + PM_SKY };
}
function planMap(tr) {
  planM(); const now = planToday(), ym = now.slice(0, 7), side = tr.closest('.lpw')?.querySelector('.lpside'), W = tr.clientWidth, xl = side ? side.offsetLeft + side.offsetWidth + 10 : 6, col = (W - xl - 8) / 3, cw = Math.min(156, col - 6), X = [0, 1, 2].map(i => xl + col * (i + .5));
  const { L, G, H } = pmLay(ym, X), box = document.createElement('div'), cv = document.createElement('canvas'), top = y => H - y; box.className = 'lpmap'; box.style.height = H + 'px'; cv.className = 'lpbg'; cv.setAttribute('aria-hidden', 'true'); box.append(cv);
  const st = d => d < M.plan.from ? 'old' : d === now ? 'now' : planOk(d) ? 'ok' : d < now ? 'miss' : 'next', tag = (html, x, y) => { box.insertAdjacentHTML('beforeend', html); const e = box.lastElementChild; e.style.left = x + 'px'; e.style.top = top(y) + 10 + 'px'; return e }, mon = planDate(now).toLocaleDateString('th-TH', { month: 'short' });
  const steps = planOf(now), more = steps.find(s => !s.ok), cards = L.filter(o => o.d || planDays(ym, o.w).length).map(o => {
    if (!o.d) { const s = o.s = planBoxS(ym, o.w), D = planDays(ym, o.w), b = PLAN_BOX[o.w];
      return Object.assign(o, { e: tag(`<button type="button" class="lpday" data-testid="plan-box-${o.w}" data-s="${s}" onclick="planBox(${o.w})"><b>กล่องสัปดาห์ที่ ${o.w + 1}</b>${s === 'ready' ? '<span class="lpgo">เปิดกล่อง</span>' : s === 'got' ? '<span>เปิดแล้ว</span>' : `<span>${b.k} โคบัง + ${FOOD.find(f => f.k === b.f).n}</span><span>เดินแล้ว ${D.filter(planOk).length}/${D.length} วัน</span>`}</button>`, o.x, o.y) }) }
    const day = `${ym}-${String(o.d).padStart(2, '0')}`, s = o.s = st(day); if (s === 'old') return Object.assign(o, { e: tag(`<span class="lpday" data-testid="plan-day-${o.d}" data-s="old">${o.d}</span>`, o.x, o.y) });
    const m = s === 'now' ? steps[0] : planOf(day)[0], ok = planOk(day), lab = s === 'now' ? `วันนี้ ${o.d} ${mon}` : `${PLAN_WD[planWd(day)]} ${o.d}${s === 'miss' ? ' · ทำย้อนหลังได้' : ''}`;
    return Object.assign(o, { e: tag(`<button type="button" class="lpday" data-testid="plan-day-${o.d}" data-s="${s}" onclick="planDay('${day}')"><span>${lab}</span><b>${icx(ok ? 'check' : m.ic, 16)} ${m.nm}</b>${s === 'now' && more ? `<span class="lpgo">${ok ? 'ขั้นต่อไป' : m.n ? 'ทำต่อ' : 'เริ่ม'}</span>` : ''}</button>`, o.x, o.y) });
  });
  cards.forEach(o => { if (o.s !== 'old') o.e.style.width = cw + 'px' });
  G.forEach(g => { const D = planDays(ym, g.w); tag(`<div class="lpwk"><b>สัปดาห์ที่ ${g.w + 1}</b> ${g.a}–${g.b} ${mon}${D.length ? ` · ${D.filter(planOk).length}/${D.length}` : ''}</div>`, g.x, g.y + PM_GAP - 8) });
  const me = cards.find(o => o.s === 'now'); if (me) box.append(pmPet(me.x, top(me.y)));
  tr.replaceChildren(box); pmDraw(cv, W, H, L, G, cards, cw);
  const go = document.querySelector('#app .lpnow'), seen = () => { const a = me.e.offsetTop - tr.scrollTop; go.hidden = a > 0 && a + me.e.offsetHeight < tr.clientHeight };
  tr.scrollTop = pmTo(tr, me); if (go) { tr.onscroll = seen; seen(); go.onclick = () => tr.scrollTo({ top: pmTo(tr, me), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
}
const pmTo = (tr, me) => me.e.offsetTop + me.e.offsetHeight / 2 - 40 - tr.clientHeight / 2;
function pmPet(x, y) {
  const sp = (M.pet && M.pet.sp) || 0; let k;
  if (sp === 0 && window.PixelCat) { k = document.createElement('canvas'); k.width = k.height = 48; PixelCat._t.draw(k.getContext('2d'), PixelCat._t.frame('sit', 0, pdark() ? 'dark' : 'light', M.pet.coat || 'cream', M.pet.acc || 'none')) } else { k = document.createElement('span'); k.textContent = SPC[sp][0] }
  k.className = 'lpcat'; k.setAttribute('aria-hidden', 'true'); k.style.left = x + 'px'; k.style.top = y + 'px'; return k;
}
function pmDraw(cv, W, H, L, G, cards, cardW) {
  const S = PM_S, cw = cv.width = Math.ceil(W / S), ch = cv.height = Math.ceil(H / S), g = cv.getContext('2d'), rnd = seedRng(7), [g0, g1, g2, t0, t1, t2, e0, e1, fl] = LP_SEA[window.PixelCat ? PixelCat.season() : 'spring'] || LP_SEA.spring, snow = g0 === LP_SEA.winter[0];
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h) }, Y = y => (H - y) / S;
  R(0, 0, cw, ch, g0); for (let i = 0; i < cw * ch / 9; i++) R(rnd() * cw, rnd() * ch, 1, 1, rnd() < .5 ? g1 : g2);
  // ปลายเดือน: ฟ้า ภูเขาไฟยอดหิมะ เนินไกล
  const sky = Math.round(PM_SKY / S) - 5, mx = Math.round((L[L.length - 1].x / S + cw * .5) / 2); R(0, 0, cw, sky, '#cfe6f5'); R(0, sky - 9, cw, 9, '#e3f0f7');
  for (let y = 3; y < sky; y++) { const w = Math.round((y - 3) * 1.75 + 4); R(mx - w, y, w * 2, 1, '#8fa6bf'); R(mx, y, w, 1, '#7f97b3'); if (y < 10) R(mx - w, y, w * 2 - (y % 3), 1, y > 7 && y % 2 ? '#dfe9f2' : '#ffffff') }
  for (const [x, y, w] of [[.12, 6, 18], [.3, 11, 12], [.82, 5, 20], [.94, 12, 12]]) { R(cw * x, y, w, 3, '#ffffff'); R(cw * x + 3, y - 2, w - 8, 2, '#ffffff') }
  for (let x = 0; x < cw; x++) { const h = 3 + Math.round(2 * Math.sin(x / 9) + 1.5 * Math.sin(x / 4 + 2)); R(x, sky - h, 1, h + 1, t1); R(x, sky - h, 1, 1, snow ? '#ffffff' : t2) }
  // ทาง: เส้นโค้งผ่านทุกป้าย
  const Q = [[L[0].x, L[0].y - 14], ...L.map(o => [o.x, o.y])].map(([x, y]) => [x / S, Y(y)]), C = [];
  for (let i = 0; i < Q.length - 1; i++) { const a = Q[i - 1] || Q[i], b = Q[i], c = Q[i + 1], d = Q[i + 2] || c; for (let u = 0; u < 1; u += .008) C.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3))) }
  // แม่น้ำคั่นสัปดาห์ 1–2 (วาดก่อนทาง)
  const at = y => C.reduce((a, c) => Math.abs(c[1] - y) < Math.abs(a[1] - y) ? c : a)[0], ry = Math.round(Y(G[1].y + 66)); for (let x = 0; x < cw; x++) { const o = Math.round(1.6 * Math.sin(x / 11)); R(x, ry + o - 1, 1, 13, snow ? '#c3d3e0' : e0); R(x, ry + o, 1, 11, '#7fbfe0'); R(x, ry + o + 1, 1, 3, '#9bd0ea') } for (let i = 0; i < cw / 5; i++) R(rnd() * cw, ry + 3 + rnd() * 6, 3 + rnd() * 3, 1, '#c8e8f6');
  for (const [x, y] of C) R(x - 5, y - 3, 10, 6, e0); for (const [x, y] of C) R(x - 4, y - 2, 8, 4, e1);
  const bx = Math.round(at(ry + 5)); R(bx - 8, ry - 3, 16, 17, '#7d532e'); for (let y = -3; y < 14; y += 3) R(bx - 7, ry + y, 14, 2, '#b98552'); for (const x of [bx - 9, bx + 7]) { R(x, ry - 5, 2, 21, '#c8372d'); R(x, ry - 5, 2, 1, '#e8705c') }
  // ที่ว่าง: ไม่วางของทับทาง การ์ด ป้ายสัปดาห์ หรือของคั่น
  const B = cards.map(o => { const w = o.s === 'old' ? 9 : cardW / S, e = o.e.offsetHeight / S; return [o.x / S - w / 2 - 2, Y(o.y) - (o.d && o.s !== 'now' ? 3 : 19), o.x / S + w / 2 + 2, Y(o.y) + e + 5] }).concat(G.map(q => [q.x / S - 30, Y(q.y + PM_GAP - 8), q.x / S + 30, Y(q.y + PM_GAP - 8) + 12]), [[0, ry - 6, cw, ry + 18]], [[0, 0, cw, sky + 9]]);
  const near = (x, y) => C.some(([a, b]) => Math.abs(a - x) < 14 && Math.abs(b - y) < 11), free = (x, y, w, h) => !B.some(b => x + w > b[0] && x < b[2] && y + h > b[1] && y < b[3]);
  // หมู่บ้านคั่นสัปดาห์ 2–3
  const house = (x, y, c) => { R(x, y + 7, 18, 9, '#5e3b1e'); R(x + 1, y + 7, 16, 8, '#f3e6cf'); R(x + 1, y + 11, 16, 1, '#b98552'); R(x + 7, y + 9, 4, 6, '#7d532e'); R(x + 2, y + 8, 3, 3, '#ffd98a'); R(x + 13, y + 8, 3, 3, '#ffd98a'); for (let i = 0; i < 6; i++) R(x - 3 + i, y + 6 - i, 24 - i * 2, 1, i % 2 ? c[0] : c[1]); if (snow) R(x + 2, y, 14, 2, '#ffffff'); R(x - 3, y + 6, 24, 1, '#3a2a22') };
  const vy = Math.round(Y(G[2].y + 50)); [.06, .2, .34, .48, .62, .76, .9].forEach((f, i) => { const x = Math.round(cw * f - 9); if (x > 2 && x < cw - 22 && free(x - 4, vy, 26, 16) && !near(x + 9, vy + 8) && !near(x, vy + 8) && !near(x + 18, vy + 8)) { house(x, vy, [['#5d6f84', '#4a5a6d'], ['#a8522a', '#8f4322']][i % 2]); B.push([x - 5, vy - 2, x + 23, vy + 18]) } });
  // ประตูโทริอิและโคมหินคั่นสัปดาห์ 3–4
  const ty = Math.round(Y(G[3].y + 98)), tx = Math.min(cw - 14, Math.max(13, Math.round(at(ty + 10)))); R(tx - 13, ty, 26, 2, '#3a2a22'); R(tx - 12, ty + 2, 24, 2, '#d9503c'); R(tx - 9, ty + 6, 18, 2, '#d9503c'); for (const x of [tx - 8, tx + 5]) { R(x, ty + 2, 3, 17, '#d9503c'); R(x, ty + 2, 1, 17, '#e8705c'); R(x, ty + 18, 3, 2, '#3a2a22') }
  for (const x of [tx - 19, tx + 15].filter(x => x >= 0 && x + 5 <= cw)) { R(x, ty + 9, 5, 1, '#6b7379'); R(x + 1, ty + 10, 3, 3, '#ffd98a'); R(x, ty + 13, 5, 1, '#8a9197'); R(x + 1, ty + 14, 2, 4, '#8a9197'); R(x, ty + 18, 5, 2, '#6b7379') } B.push([tx - 21, ty - 2, tx + 22, ty + 22]);
  const T = []; for (let i = 0; i < cw * ch / 340; i++) { const x = 5 + rnd() * (cw - 10), y = 12 + rnd() * (ch - 18); if (!near(x, y) && free(x - 5, y - 9, 10, 14)) T.push([x, y]) }
  T.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { R(x - 3, y + 3, 7, 1, 'rgba(40,50,30,.18)'); R(x - 1, y, 2, 4, '#7a5a40'); R(x - 4, y - 6, 8, 6, t0); R(x - 3, y - 8, 6, 2, t1); R(x - 2, y - 5, 2, 2, t2); if (snow) R(x - 3, y - 8, 6, 1, '#ffffff') });
  for (let i = 0; i < cw * ch / 190; i++) { const x = rnd() * cw, y = sky + 2 + rnd() * (ch - sky); if (!near(x, y) && free(x, y, 1, 1)) R(x, y, 1, 1, fl[i % 3]) }
  // ป้ายหินของแต่ละวัน และกล่องของขวัญ
  const top = { ok: ['#3f8a4a', '#6cbf78'], now: ['#e2b04a', '#f6d872'], miss: ['#c98a5a', '#dba67c'], next: ['#b9ad97', '#d3c9b6'], old: ['#a59c8c', '#b9b1a2'] };
  for (const o of cards) { const x = Math.round(o.x / S), y = Math.round(Y(o.y)); if (o.d) { const [a, b] = top[o.s], n = o.s === 'old' ? 4 : 6; R(x - n, y - 2, n * 2, 5, '#8a6a48'); R(x - n + 1, y - 3, n * 2 - 2, 4, a); R(x - n + 1, y - 3, n * 2 - 2, 1, b) } else pmGift(R, x, y, o.s, o.w === 3) }
}
// กล่องของขวัญพิกเซล: รอ = ปิด · พร้อมเปิด = มีประกาย · เปิดแล้ว = ฝาเปิด · กล่องท้ายเดือนใหญ่กว่าและเป็นสีทอง
function pmGift(R, x, y, s, big) {
  const w = big ? 14 : 11, h = big ? 14 : 11, [a, b, c, r] = big ? ['#e2b04a', '#f6d872', '#b07a28', '#d9503c'] : ['#d9503c', '#e8705c', '#a8322a', '#f6d872'], t = y - h; R(x - w - 1, y + 1, w * 2 + 2, 1, 'rgba(30,15,4,.35)');
  if (s === 'got') { R(x - w, t + 3, w * 2, h - 2, '#5e3b1e'); R(x - w + 1, t + 4, w * 2 - 2, h - 4, a); R(x - w + 1, t + 4, w * 2 - 2, 2, c); R(x - 2, t + 4, 4, h - 4, r); R(x + w - 2, t - 3, 5, 9, '#5e3b1e'); R(x + w - 1, t - 2, 3, 7, b); return }
  R(x - w, t, w * 2, h + 1, '#5e3b1e'); R(x - w + 1, t + 1, w * 2 - 2, h - 1, a); R(x - w + 1, t + 1, w * 2 - 2, 3, b); R(x - w + 1, t + 4, w * 2 - 2, 1, c); R(x - 2, t + 1, 4, h - 1, r); R(x - 6, t - 4, 5, 4, r); R(x + 1, t - 4, 5, 4, r); R(x - 5, t - 3, 2, 2, c); R(x + 3, t - 3, 2, 2, c); R(x - 1, t - 2, 2, 3, c);
  if (s === 'ready') for (const [i, j] of [[-w - 4, -2], [w + 3, 1], [-w - 1, -8], [w, -7], [0, -11]]) { R(x + i, t + j - 1, 1, 3, '#fff6c8'); R(x + i - 1, t + j, 3, 1, '#fff6c8'); R(x + i, t + j, 1, 1, '#ffffff') }
}
