// เที่ยวไปกลับในวัน (TRIPS ใน js/data/places.js · ตู้ขายตั๋วที่สถานี js/station.js · เจ้าของเลือกแบบ ข แสตมป์แรลลี่ 2026-12-10 · docs/PET_PIXEL.md)
// M.trip = {to, d: วันที่, got: [จุดที่ปั๊มแล้ว], pc: ได้โปสการ์ดเที่ยวนี้แล้ว} · ระหว่างเที่ยว plState().at = ที่เที่ยว (js/place.js tripNow) แต่ M.place.at ยังเป็นที่เดิม · ข้ามวัน = กลับบ้านเอง
// M.pcs = [{to, d, tod, coat, acc}] โปสการ์ดในสมุดเที่ยว (วาดใหม่จากฉากทุกครั้ง ไม่เก็บภาพ) · e2e.js "โตเกียว:"
const tripOf = id => TRIPS.find(t => t.id === id);
// เหตุที่ยังซื้อตั๋วไม่ได้ ('' = ซื้อได้)
function tripWhy(t) {
  if (t.soon) return 'เร็วๆ นี้';
  const need = t.unlock.n - plCount(t.unlock.cats);
  if (need > 0) return `${t.unlock.t}อีก ${need} คำ`;
  return M.pet.energy < t.price ? `Energy ไม่พอ · ขาดอีก ${t.price - M.pet.energy}` : '';
}
function tripGo(id) {
  const t = tripOf(id); if (!t || tripWhy(t)) return;
  M.pet.energy -= t.price; M.tripN = (M.tripN || 0) + 1; M.trip = { to: id, d: dstr(new Date()), got: [], n: M.tripN }; saveM(); shClose(); goTab('home'); tripArrive();
}
function tripHome() { delete M.trip; saveM(); shClose(); goTab('home'); }
const tkoView = (h, tid) => shOpen(h, { tid });
function tkoCard(t, got) {
  return `<div class="tko-card"><div class="tko-head" lang="ja">${t.kana} スタンプラリー</div><div class="tko-slots">${t.st.map(s => { const [k, n] = s; return `<span class="tko-slot">${got.includes(k) ? `<span class="tko-stamp tko-s-${k}" lang="ja">${tkoSt(s, tripNow() || {})[2]}</span>` : '<span class="tko-q">?</span>'}<small>${n}</small></span>`; }).join('')}</div>
<div class="tko-foot">${got.length}/${t.st.length} · ครบ ${t.st.length} ตราได้โปสการ์ด</div></div>`;
}
function tripArrive() {
  const tr = tripNow(); if (!tr) return; const t = tripOf(tr.to);
  tkoView(`<h2>ถึง${t.n}แล้ว <span class="st" lang="ja">${t.kana}に つきました</span></h2><p class="st">แตะ ${t.st.length} จุดในฉากเพื่อปั๊มตรา แต่ละจุดมีประโยคญี่ปุ่นให้ฟัง · ตู้ไปรษณีย์เปิดสมุดเที่ยว</p>${tkoCard(t, tr.got)}
<div class="btns"><button class="g" data-x="1">เริ่มเดินเที่ยว</button></div>`, 'tko-arrive');
}
const tkoPlain = s => s.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
// ประโยคของเที่ยวนี้: เที่ยวคี่ = ประโยคหลัก · เที่ยวคู่ = ประโยคของฤดู (PixelCat.season) → [ประโยค, คำแปล, คำบนตรา]
const tkoSt = (s, tr) => { const se = (tr.n || 1) % 2 === 0 && s[5] && s[5][PixelCat.season()]; return se || [s[2], s[3], s[4]]; };
function tkoSpot(id) {
  if (id === 'post') return tripBook();
  const tr = tripNow(); if (!tr) return; const t = tripOf(tr.to), s = t.st.find(x => x[0] === id); if (!s) return;
  if (!tr.got.includes(id)) { tr.got.push(id); saveM(); }
  const all = tr.got.length >= t.st.length, [jp, th, w] = tkoSt(s, tr);
  tkoView(`<div class="tko-big"><span class="tko-stamp tko-s-${id} tko-xl" lang="ja">${w}</span></div><p class="tko-jp" lang="ja">${rb(jp)}</p><p class="st" style="text-align:center">${th}</p>
<div class="btns"><button class="sec" data-testid="tko-listen" onclick="speak('${tkoPlain(jp)}')">${icx('vol', 16)} ฟังเสียง</button></div>${tkoCard(t, tr.got)}
<div class="btns">${all ? `<button class="sec" data-x="1">ไว้ก่อน</button><button class="g" data-testid="tko-postcard-go" onclick="tripPostcard()">${tr.pc ? 'ดูโปสการ์ด' : `ครบ ${t.st.length} ตราแล้ว! รับโปสการ์ด`}</button>` : '<button class="g" data-x="1">เดินต่อ</button>'}</div>`, 'tko-stamp');
}
// โปสการ์ด: ภาพนิ่งของที่เที่ยวตามฤดูของวันนั้น (กลางคืนมีพระจันทร์ของคืนนั้น) + แมวนั่งตรงกลางตามลายขนและของที่ใส่วันนั้น
function tkoDraw(cv, pc) {
  const T = PixelCat._t, nt = pc.tod === 'night', tm = nt ? 'dark' : 'light', c = cv.getContext('2d'), v = PixelCat.still(pc.to, { ms: new Date(pc.d + (nt ? 'T21:00' : 'T12:00')).getTime(), td: nt ? 'night' : 'day' });
  if (!v) return; c.imageSmoothingEnabled = false; c.drawImage(v, 0, 0);
  const g = document.createElement('canvas'); g.width = g.height = 48; T.draw(g.getContext('2d'), T.frame('sit', 0, tm, pc.coat || 'cream', pc.acc || 'none')); c.drawImage(g, 56, 40);
}
const tkoDate = d => new Date(d + 'T12:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
const tkoPc = (pc, t) => `<div class="tko-pc"><canvas class="tko-pcv" width="160" height="90" data-pc="${M.pcs.indexOf(pc)}"></canvas><div class="tko-pct"><span lang="ja">${t.kana}より</span><span class="st">${tkoDate(pc.d)}</span></div></div>`;
// ใบแรกวาดทันที ใบถัดไปเฟรมละใบ (แบบ otaDraw ใน js/chatart.js): แต่ละฤดูและกลางคืนต้องสร้างฉากใหม่ วาดรวดเดียวหน้าต่างค้าง · test e2e.js "สมุดเที่ยว: โปสการ์ดหลายใบ"
const tkoPaint = o => { const L = o ? [...o.querySelectorAll('canvas[data-pc]')] : [], next = () => { const cv = L.shift(); if (!cv) return; if (cv.isConnected) tkoDraw(cv, M.pcs[+cv.dataset.pc]); requestAnimationFrame(next); }; next(); };
function tripPostcard() {
  const tr = tripNow(); if (!tr) return; const t = tripOf(tr.to);
  M.pcs = M.pcs || [];
  if (!tr.pc) { M.pcs.push({ to: tr.to, d: tr.d, tod: plTod(), coat: M.pet.coat, acc: M.pet.acc }); tr.pc = 1; saveM(); }
  const pc = M.pcs.filter(x => x.to === tr.to && x.d === tr.d).pop();
  tkoPaint(tkoView(`<h2>ได้โปสการ์ดแล้ว</h2>${tkoPc(pc, t)}<p class="st" style="text-align:center">เก็บในสมุดเที่ยวแล้ว (ตู้ไปรษณีย์ หรือตู้ขายตั๋วที่สถานี)</p>
<div class="btns"><button class="sec" data-x="1">เดินเล่นต่อ</button><button class="g" onclick="tripHome()">นั่งรถไฟกลับบ้าน</button></div>`, 'tko-postcard'));
}
function tripBook() {
  const L = M.pcs || [];
  tkoPaint(tkoView(`<h2>สมุดเที่ยว <span class="st" lang="ja">りょこうノート</span></h2><p class="st">โปสการ์ด ${L.length} ใบ · ได้เมื่อปั๊มตราครบในแต่ละเที่ยว</p>
<div class="tko-book">${L.length ? L.map(pc => tkoPc(pc, tripOf(pc.to) || { kana: '' })).reverse().join('') : '<p class="st">ยังไม่มีโปสการ์ด</p>'}</div><div class="btns"><button class="sec" data-x="1">ปิด</button></div>`, 'tko-book'));
}
SPOT_UI.tokyo = { pre: 'tko', lab: { tower: 'โตเกียวทาวเวอร์', crepe: 'ร้านเครป', shop: 'ร้านของที่ระลึก', post: 'ตู้ไปรษณีย์' }, go: tkoSpot, tip: 'แตะ 3 จุดเพื่อปั๊มตรา · ตู้ไปรษณีย์เปิดสมุดเที่ยว', hint: 'ดูว่าแตะอะไรในโตเกียวได้บ้าง' };
