// เจ้าเหมียวเที่ยวญี่ปุ่น: ฉากหลังของการ์ดสัตว์เลี้ยงตามสถานที่ (ข้อมูลใน js/data/places.js · สีใน css/style.css หัวข้อ "ฉากสถานที่")
// สถานะเก็บใน M.place = {at: ที่ที่อยู่ตอนนี้, got: [ที่ที่ปลดล็อกแล้ว นอกจากที่ฟรี], fam: {ที่: [จำนวนวันที่เคยอยู่, วันล่าสุด]}} อยู่ใน kn_meta จึงส่งออกและซิงก์ไปพร้อมความคืบหน้า
// อยู่ที่ไหน ปุ่มทบทวนจะเอาคำในหมวดของที่นั้นขึ้นก่อน (placeCats ใช้ใน pick1 ของ js/learn.js)
const placeOf = id => PLACES.find(p => p.id === id) || TRIPS.find(p => p.id === id && !p.soon) || PLACES[0];
// ทริปไปกลับในวันที่กำลังเที่ยวอยู่ (js/trip.js) · ข้ามวันแล้วถือว่ากลับบ้าน
const tripNow = () => { const t = M.trip; return t && t.d === dstr(new Date()) && TRIPS.some(x => x.id === t.to) ? t : null };
// ยังไม่เคยเลือก/ปลดล็อก: ใช้ค่าเริ่มต้นโดยไม่เขียนลง M (ไม่ให้ข้อมูลเปลี่ยนแค่เพราะเปิดหน้าแรก ซึ่งจะทำให้ซิงก์ส่งรุ่นใหม่ขึ้นเปล่าๆ)
// fam = {ที่: [จำนวนวันที่แมวเคยอยู่ที่นั้น, วันล่าสุด]} ไว้ทำช่วงปรับตัวในที่ไม่คุ้น (plVisit)
function plState() { const m = M.place && typeof M.place === 'object' ? M.place : {}, st = { at: PLACES.some(p => p.id === m.at) ? m.at : 'room', got: Array.isArray(m.got) ? m.got.filter(id => PLACES.some(p => p.id === id)) : [] }; if (m.fam && typeof m.fam === 'object') st.fam = m.fam; const t = tripNow(); if (t) { st.home = st.at; st.at = t.to; } return st }
function plSave(st) { if (st.home) { st = { ...st, at: st.home }; delete st.home; } M.place = st; saveM() } // ระหว่างเที่ยวไม่บันทึกที่เที่ยวลง M.place
const plHas = p => !!p.free || plState().got.includes(p.id);
// นับวันที่แมวอยู่ที่นั้น (เรียกจาก petMount ตอนวาดหน้าแรก เขียนลง M วันละครั้งต่อที่) คืนจำนวนวันรวมวันนี้ ให้แมวพิกเซลระวังตัวในที่ใหม่ช่วงไม่กี่วันแรก (รายงานพฤติกรรมข้อ 10)
// ห้องอ่านหนังสือคือบ้าน ไม่นับ · ผู้ใช้เดิมที่อยู่ที่อื่นอยู่แล้วตอนอัปเดต (ยังไม่มี fam) ถือว่าคุ้นแล้ว แมวจะได้ไม่กลับมาระวังตัวในที่ที่อยู่มาเป็นเดือน
function plVisit() {
  const st = plState();
  if (st.at === 'room' || st.home) return 99; // อยู่บ้าน/เที่ยวในวันไม่เขียนอะไรลง M (ซิงก์จะได้ไม่ส่งรุ่นใหม่ขึ้นเปล่าๆ)
  if (!st.fam) st.fam = { [st.at]: [3, ''] }; // ครั้งแรกหลังอัปเดต: ที่ที่อยู่ตอนนี้ถือว่าคุ้นแล้ว (ไปที่ใหม่จาก placeAsk จะมี fam แล้ว)
  const k = dstr(new Date()), v = Array.isArray(st.fam[st.at]) ? st.fam[st.at] : [0, ''];
  if (v[1] !== k) { st.fam[st.at] = [v[0] + 1, k]; plSave(st) }
  return st.fam[st.at][0];
}
const placeCats = () => { if (!M.pet || !M.pet.name) return null; const c = placeOf(plState().at).cats; return c.length ? c : null };
// คำที่นับตอนปลดล็อก: คำ N5 (คำคันจิ + คำศัพท์คะนะ) เสมอ + คำของระดับที่เปิดอยู่ถ้าไม่ใช่ N5 · แพ็กระดับอื่นที่ไม่ได้เปิดอยู่ไม่นับ
const plSrc = () => [[N5WV.w, LKEY.n5.w], [N5WV.v, LKEY.n5.v], ...(LV === 'n5' ? [] : [[W, LKEY[LV].w], [V, LKEY[LV].v]])];
// หมวดเดียว: n = จำได้แม่น (ขั้น MASTERY ขึ้นไป) · t = จำนวนคำทั้งหมดที่นับ
function plCatStat(c) {
  let n = 0, t = 0;
  for (const [d, key] of plSrc()) { const s = readJSON(key, {}) || {}; d.forEach(x => { if (x.c !== c) return; t++; if (s[x.k] && s[x.k].b >= MASTERY) n++ }) }
  return { n, t };
}
const plCount = cats => cats.reduce((a, c) => a + plCatStat(c).n, 0);
// ปุ่มเรียนตามหมวดในกล่องข้อมูลของที่ที่ยังล็อก: เฉพาะหมวดที่มีคำในระดับที่เปิดอยู่ (เรียนได้ทันที)
const plStudyCats = p => p.unlock.cats.filter(c => DS.w.d.some(x => x.c === c) || DS.v.d.some(x => x.c === c)).map(c => ({ c, ...plCatStat(c) }));
// เปิดหน้าเรียนหมวดนั้น: เลือกชุดคำ (คันจิ/คะนะ) ที่มีคำของหมวดนี้ที่ยังไม่จำได้แม่นมากกว่า
function plStudy(c) {
  const left = k => { const s = readJSON(DS[k].key, {}) || {}; return DS[k].d.filter(x => x.c === c && !(s[x.k] && s[x.k].b >= MASTERY)).length };
  const has = k => DS[k].d.some(x => x.c === c), k = has('w') && (!has('v') || left('w') >= left('v')) ? 'w' : 'v';
  openDs(k); cat = c; prac = 0; wi = 0; go();
}
// ปลดล็อกที่ใหม่เมื่อถึงเกณฑ์ (เรียกตอนวาดหน้าแรก) · ปลดล็อกแล้วเก็บถาวร เปลี่ยนระดับก็ไม่หาย
function plCheck() {
  const st = plState(); let nw = null;
  PLACES.forEach(p => { if (!plHas(p) && p.unlock && plCount(p.unlock.cats) >= p.unlock.n) { st.got.push(p.id); nw = p } });
  if (nw) { plSave(st); toast(icx('sparkle', 16) + ' ได้ตั๋วไป' + nw.n + 'แล้ว! แตะตั๋ว "ไปเที่ยว" บนการ์ดเจ้าตัวน้อยได้เลย') }
}
// โหมดทดสอบของผู้ดูแล (หน้าบัญชี · เห็นเฉพาะบัญชีที่ is_admin() ของเซิร์ฟเวอร์ตอบว่าใช่ = PS.admin ใน js/packs.js): ปลดล็อกทุกสถานที่โดยไม่ต้องเรียนถึงเกณฑ์
// จำรายการเดิมไว้ใน M.dbgPlaces ให้คืนค่าได้ · คืนแล้วที่ที่ถึงเกณฑ์จริงจะปลดล็อกกลับเองตอน plCheck · ถ้าอยู่ในที่ที่กลับไปล็อก จะกลับบ้าน
function dbgPlaces(on) {
  if (!PS.admin) return;
  const st = plState();
  if (on) {
    if (!Array.isArray(M.dbgPlaces)) M.dbgPlaces = st.got.slice();
    st.got = PLACES.filter(p => !p.free).map(p => p.id);
  } else {
    if (!Array.isArray(M.dbgPlaces)) return;
    st.got = M.dbgPlaces.filter(id => PLACES.some(p => p.id === id)); delete M.dbgPlaces;
    if (!placeOf(st.at).free && !st.got.includes(st.at)) st.at = 'room';
  }
  plSave(st); toast(icx('sparkle', 16) + (on ? ' ปลดล็อกทุกสถานที่แล้ว (โหมดทดสอบ)' : ' คืนสถานที่ที่ล็อกไว้เดิมแล้ว')); render();
}
const dbgPlacesHtml = () => `<div class="st" style="margin-top:14px;border-top:1px solid var(--bd);padding-top:12px"><b>โหมดทดสอบ</b> · ลองฟีเจอร์โดยไม่ต้องเรียนให้ถึงเกณฑ์ (เห็นเฉพาะผู้ดูแล)</div><div class="btns" style="margin-top:8px"><button data-testid="dbg-unlock-places" onclick="dbgPlaces(true)"${PLACES.every(plHas) ? ' disabled' : ''}>ปลดล็อกทุกสถานที่</button>${Array.isArray(M.dbgPlaces) ? '<button class="sec" data-testid="dbg-restore-places" onclick="dbgPlaces(false)">คืนสถานที่ที่ล็อกไว้เดิม</button>' : ''}</div>`;
// ประโยคในกล่องคำพูด: ถ้าไม่ใช่ห้อง ทุกชั่วโมงคู่จะใช้ประโยคประจำสถานที่แทนประโยคตามช่วงเวลา (ประโยคเหตุการณ์สำคัญยังขึ้นตามเดิม)
function plSay(say, generic) {
  const at = plState().at, L = PLACE_LINES[at];
  if (!L || !generic || new Date().getHours() % 2) return say;
  return rb(L[(new Date().getDate() + new Date().getHours()) % L.length]);
}
// แตะของในฉาก (ศาลเจ้า สถานี ออนเซ็น ตลาดเช้า ร้านสะดวกซื้อ): โมดูลของแต่ละที่ลงทะเบียน SPOT_UI[ที่] = {pre คำนำหน้า data-testid, lab ชื่อป้าย, go(id), tip บรรทัดใต้ฉาก, hint ชื่อปุ่ม ?, leave() ตอนไปที่อื่น (ไม่บังคับ)}
// กรอบแตะอยู่ที่ SPOTS ใน js/pixelcat.js · ปุ่ม ? ป้ายชื่อขึ้น 4 วินาที (ซ่อนกล่องคำพูดแมวระหว่างนั้น) · มาที่นั้นครั้งแรกป้ายขึ้นเองครั้งเดียว (M.tips[ที่])
const SPOT_UI = {}; let spotT = 0;
function spotGo(id) { const u = SPOT_UI[plState().at]; if (u && u.lab[id]) u.go(id); }
// ข้อความสั้นลอยในฉาก 4 วินาที (คำแนะนำของฉากตอนแตะ ? · ข้อความของที่ที่แตะ) · ไม่มีบรรทัดค้างใต้ฉาก (หน้าแรกพอดีจอ)
function scnTip(text, tid) { const scn = document.querySelector('.scn.px'); if (!scn) return; scn.querySelectorAll('.sctip').forEach(x => x.remove());
  const t = document.createElement('p'); t.className = 'sctip'; t.textContent = text; if (tid) t.dataset.testid = tid; scn.appendChild(t);
  clearTimeout(spotT); spotT = setTimeout(() => { scn.querySelectorAll('.sclab,.sctip').forEach(x => x.remove()); scn.classList.remove('sclabs'); }, 4000); }
function spotLabels(scn, at) { const u = SPOT_UI[at], S = PixelCat._t.SPOTS[at]; scn.querySelectorAll('.sclab,.sctip').forEach(x => x.remove()); scn.classList.add('sclabs');
  scnTip(u.tip);
  for (const id in u.lab) { const b = document.createElement('button'); b.className = 'sclab'; b.dataset.testid = u.pre + '-lab-' + id; b.dataset.at = S[id].slice(0, 3); b.textContent = u.lab[id]; b.onclick = e => { e.stopPropagation(); u.go(id); }; scn.appendChild(b); }
  spotPlace(); clearTimeout(spotT); spotT = setTimeout(() => { scn.querySelectorAll('.sclab,.sctip').forEach(x => x.remove()); scn.classList.remove('sclabs'); }, 4000); }
// วางป้ายเหนือของแต่ละชิ้นตามขนาดฉากตอนนี้ · hFit (js/pet.js) เรียกซ้ำหลังจัดขนาดฉาก เพราะมาที่นั้นครั้งแรกป้ายขึ้นก่อนฉากได้ความสูงจริง
// ป้ายอยู่ในกรอบฉากทั้งใบ ของที่สูงถึงขอบบน (โตเกียวทาวเวอร์) ป้ายไม่ถูกตัด · ทับป้ายใบก่อนหรือปุ่มบนฉาก (จอแคบ) เลื่อนขึ้นหรือลงไปที่ว่างใกล้สุด
function spotPlace() { const L = [...document.querySelectorAll('#app .scn.px .sclab')]; if (!L.length) return;
  const scn = L[0].parentElement, cv = scn.querySelector('#petcv'), f = scn.getBoundingClientRect(), Z = cv.clientWidth / 160, busy = [...document.querySelectorAll('#app .ota-ic, #app .qbk-btn, #app .scq, #app .walb, #app .nspop, #app .hsl .hph')].map(e => { const q = e.getBoundingClientRect(); return [q.left - f.left, q.top - f.top, q.right - f.left, q.bottom - f.top] });
  for (const b of L) { const [x, y, w] = b.dataset.at.split(',').map(Number), W = b.offsetWidth, H = b.offsetHeight, l = Math.max(4, Math.min(scn.clientWidth - W - 4, cv.offsetLeft + (x + w / 2) * Z - W / 2)), t = Math.max(28, cv.offsetTop + y * Z) - H, hit = d => busy.some(q => q[0] < l + W && q[2] > l && q[1] < t + d + H && q[3] > t + d), T = t + ([0, -1, 1, -2, 2, 3, -3, 4].map(k => k * (H + 3)).find(d => t + d >= 0 && !hit(d)) ?? 0);
    b.style.left = l + W / 2 + 'px'; b.style.top = T + H + 'px'; busy.push([l, T, l + W, T + H]); } }
function spotDeco() { const at = plState().at, u = SPOT_UI[at], scn = document.querySelector(`.scn.px[data-place="${at}"]`); if (!u || !scn || scn.querySelector('.scq')) return;
  scn.insertAdjacentHTML('beforeend', `<button class="scq" data-testid="${u.pre}-hint" aria-label="${u.hint}">?</button>`); scn.querySelector('.scq').onclick = e => { e.stopPropagation(); spotLabels(scn, at); };
  M.tips = M.tips || {}; if (!M.tips[at]) { M.tips[at] = 1; saveM(); spotLabels(scn, at); } }
// วิธียกแมว: บรรทัดใต้ฉาก จนกว่าจะยกครั้งแรก · ยกแล้ว ptip('carry') ลบออกและจำไว้ใน M.pet.tip.carry
function carryTip() { const p = M.pet, scn = document.querySelector('.scn.px'); if (!scn || (p.tip && p.tip.carry) || document.querySelector('[data-testid="carry-hint"]')) return;
  scn.insertAdjacentHTML('afterend', '<p class="cthint" data-testid="carry-hint">กดค้างที่ตัวน้องเพื่อยกย้าย</p>'); }
// px = แมวพิกเซล: ใช้ฉากพิกเซล 160×90 ของสถานที่นั้น (SCENES ใน js/pixelcat.js) แทนภาพ SVG กับอิโมจิ ผืนผ้าใบ #petcv ถูกใส่แมวใน petMount()
// กระต่าย/หมายังใช้ฉาก SVG กับอิโมจิ
// กลางวัน/กลางคืนของฉากตามเวลาจริง (ใช้เกณฑ์เดียวกับแมวพิกเซล) สีของฉากอยู่ใน css หัวข้อ "ฉากสถานที่" (.scn[data-tod])
const plTod = () => window.PixelCat ? PixelCat.tod() : (h => h >= 5 && h < 7 ? 'dawn' : h >= 7 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night')(new Date().getHours());
function placeHero(say, pet, size, px) {
  const p = placeOf(plState().at);
  return `<div class="scn${px ? ' px' : ''}" data-place="${p.id}" data-tod="${plTod()}">${px ? '<canvas id="petcv" data-testid="pet-canvas"></canvas>' : `<svg viewBox="0 0 820 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p.svg}</svg>`}
<div class="pzb scb ${p.bub === 'r' && !px ? 'r' : ''}">${say}</div>
${px ? '' : `<div class="scp" style="left:${p.pet[0]}%;top:${p.pet[1]}%"><span class="pet" style="font-size:${size}px">${pet}</span></div>`}</div>`;
}
// ฉากเต็มจอ iPad แนวนอน (เจ้าของเลือกแบบ ค 2026-12-23 · แบบ ก "ถอยกล้อง" 2026-12-25): เห็นฉากเดิม 90 แถว + HSEE.top แถวบน + HSEE.bot แถวพื้นหน้าเหนือการ์ด (ของตามฤดูชุดเดียวกับแนวตั้ง ที่ให้สัตว์เดิน) ผืนรอบฉาก (js/world.js) เต็มจอถึงแถบล่าง · แถบบน การ์ดแมว ปุ่มเรียน ป้ายไฟ ลอยบนภาพ
// เรียกจาก hFit() ใน js/pet.js ทุก render และเมื่อจอเปลี่ยน · คืน true = จัดแล้ว · จอเตี้ย (iPhone แนวนอน) และสัตว์ที่ยังไม่มีฉากพิกเซลใช้แบบเดิม · test e2e.js "หน้าแรกแนวนอน:" "ฉากเต็มจอ"
// ตำแหน่งของที่ลอยบนภาพ (px): edge = ปุ่มสมุดห่างขอบการ์ด · ask = ปุ่ม ? ห่างขอบการ์ด (ซ้ายของสมุด) · book/hint/led = ห่างขอบบนของหน้าแรก (สมุดและปุ่มพัสดุ · ปุ่ม ? · ป้ายไฟ) · gap = ช่องไฟ
const HW = { edge: 4, ask: 72, book: 64, hint: 75, led: 11, gap: 8 };
const HSEE = { top: 22, bot: 30 };
function hWide(s) {
  const h = s.closest('.hhome'), sc = s.querySelector('.scn.px'), cv = sc && sc.querySelector('#petcv'), at = plState().at, on = !!(cv && scrWide(900, 600) && window.PixelCat && PixelCat.ext && PixelCat.wide(at)), E = q => [...s.querySelectorAll(q)];
  let bx = s.querySelector('.scwide'); h.classList.toggle('hwd', on); s.style.margin = '';
  if (!on) { if (bx) { bx.remove(); PixelCat.ext(null); } return false; }
  const nav = document.getElementById('nav').getBoundingClientRect().top + scrollY, vw = document.documentElement.clientWidth, H0 = h.getBoundingClientRect(), y0 = H0.top + scrollY, low = Math.max(...['.hpet', '.hcta'].map(q => h.querySelector(q).offsetHeight));
  const see = nav - 12 - low - 12, U = Math.min(vw / 160, see / (HSEE.top + 90 + HSEE.bot)), w = 160 * U; s.style.width = w + 'px'; s.style.margin = `${see - (90 + HSEE.bot) * U - y0}px ${(h.clientWidth - w) / 2}px ${HSEE.bot * U}px`;
  if (!bx) { bx = document.createElement('div'); bx.className = 'scwide'; bx.setAttribute('aria-hidden', 'true'); bx.appendChild(document.createElement('canvas')); s.insertBefore(bx, s.firstChild); }
  // x0 = ขอบซ้ายของฉากเมื่อ #app อยู่กลางจอ (ไม่นับระยะที่อนิเมชันเปลี่ยนแท็บเลื่อนอยู่) · test e2e.js "ฉากเต็มจอ: ปัดกลับ"
  const r = cv.getBoundingClientRect(), A = document.getElementById('app').getBoundingClientRect(), x0 = (vw - A.width) / 2 + r.left - A.left, Z = r.width / 160, top = r.top + scrollY, up = v => Math.ceil(v / Z - .01), n = up(x0), t = up(top), b = up(nav - top - r.height), c = bx.firstChild;
  Object.assign(bx.style, { left: -x0 + 'px', top: -top + 'px', width: vw + 'px', height: nav + 'px' });
  Object.assign(c.style, { left: x0 - n * Z + 'px', top: top - t * Z + 'px', width: (160 + 2 * n) * Z + 'px', height: (90 + t + b) * Z + 'px' });
  // ปุ่มสมุดเควสชิดขอบขวาของการ์ด · ปุ่ม ? อยู่ซ้ายของสมุด · ป้ายไฟอยู่กลางแถบบนระหว่างป้ายระดับกับ Energy
  const gap = H0.right - r.right, put = (e, o) => Object.entries(o).forEach(([k, v]) => e.style.setProperty('--' + k, v + 'px')); const bm = h.querySelector('.bgmask'); put(s, { wr: HW.edge - gap, wq: HW.ask - gap, wy: y0 + HW.book - top, wh: y0 + HW.hint - top, wm: bm ? bm.offsetHeight + HW.gap : 0 });
  const led = E('.sal-led'), a = h.querySelector('.htop .st').getBoundingClientRect().right + 12, z = h.querySelector('.wal').getBoundingClientRect().left - 12, lw = (z - a - (led.length - 1) * HW.gap) / Math.max(1, led.length); led.forEach((e, i) => put(e, { wx: a + i * (lw + HW.gap) - r.left, ww: lw, wt: y0 + HW.led - top }));
  PixelCat.ext(c, t, b, n, HSEE.bot); return true;
}
// หน้าต่างเลือกที่เที่ยว placeAsk() เป็นแผนที่เมืองพิกเซล อยู่ใน js/town.js
// ---------- หน้าต่าง "ไปเที่ยว": ต่อแผนที่เมือง (window.TownMap ใน js/town.js) เข้ากับข้อมูลของแอป · ย้ายจาก js/town.js (ถอนวัชพืชข้อ 17) ----------
// ช่วงลดราคา/เวลาเปิดที่เป็นอยู่ตอนนี้ (เจ้าของเลือกแบบ ก + ข 2026-12-16): ตราบนตั๋ว saleStamp · ป้ายไฟ saleLed (ใต้ฉาก · iPad แนวนอนอยู่กลางแถบบน) · ป้ายบนหมุดแผนที่ (TownMap opt sale)
// เฉพาะที่ปลดล็อกแล้ว · ไม่ขึ้นระหว่างเที่ยวต่างเมือง · กติการาคาอยู่ที่ js/konbini.js (kbnNight kbnDisc) และ js/market.js (mktOpen)
function saleNow(ms = Date.now()) {
  if (tripNow()) return [];
  const d = new Date(ms), L = [], P = id => PLACES.find(p => p.id === id);
  if (plHas(P('konbini')) && kbnNight(d)) L.push({ id: 'konbini', k: 'kb', jp: '夜割', n: 'ร้านสะดวกซื้อ', t: 'ของสดลด 20–30%', tag: 'ลดราคา', end: '5:00' });
  if (plHas(P('market')) && mktOpen(ms)) L.push({ id: 'market', k: 'mk', jp: '朝市', n: 'ตลาดเช้า', t: 'เปิดอยู่ · ของสดตามฤดู', tag: 'เปิดอยู่', end: MKT_CLOSE + ':00' });
  return L;
}
const saleStamp = () => saleNow().map(x => `<span class="sal-st sal-${x.k}" data-testid="sale-stamp" aria-hidden="true"><i lang="ja">${x.jp}</i></span>`).join('');
const saleLed = () => saleNow().map(x => `<button class="sal-led sal-${x.k}" data-testid="sale-led" onclick="placeAsk()"><b lang="ja">${x.jp}</b><span>${x.n} ${x.t}</span><em>ถึง ${x.end}</em></button>`).join('');
const salePin = id => { const x = saleNow().find(y => y.id === id); return x ? { t: x.tag + ' ถึง ' + x.end, k: x.k } : null };
const plMapArgs = () => ({ places: PLACES, has: plHas, season: () => PixelCat.season(), tod: plTod, date: () => new Date() });
const placeWarm = () => (window.requestIdleCallback || setTimeout)(() => { if (document.querySelector('.scgo')) TownMap.warm(plMapArgs()) });
function placeAsk() {
  const st = plState(), sp = (M.pet && M.pet.sp) || 0;
  TownMap.ask({ ...plMapArgs(), at: st.at, count: p => plCount(p.unlock.cats), study: plStudyCats, learn: plStudy, rb, icon: icx,
    cat: sp === 0 && window.PixelCat ? { coat: M.pet.coat, acc: M.pet.acc, dust: onsDustN(onsDirt()) } : null, emoji: SPC[sp][0],
    near: id => PixelCat.ahead(id), sale: salePin, from: () => document.querySelector('.scgo'), rib: QB_RIB.replace('quest-close', 'map-close').replace('ปิดสมุดเควส', 'ปิดแผนที่'),
    go: (id, close) => { const u = SPOT_UI[st.at]; if (u && u.leave && id !== st.at) u.leave(); st.at = id; if (!st.fam) st.fam = {}; plSave(st); close(); render(); toast(icx('paw', 16) + ' ถึง' + placeOf(id).n + 'แล้ว') } }); // เรียกตอนแมวเดินไปถึงแล้ว
}

// ฉากหลังทุกหน้า (เจ้าของเลือก 2026-12-16 · docs/PET_PIXEL.md "พื้นหลังทุกหน้า"): ผนังลายจุดและแถบพื้นไม้ของห้องแมว ทุกแท็บทุกสถานที่ สีจากฉากห้อง (เปลี่ยนตามธีม) · ลายอยู่ใน css/style.css body::before ::after
// แมวอยู่กลางแจ้ง (ไม่มีหลังคา) มีของตามฤดูร่วงช้าๆ 6 ชิ้น วันเดียวกับที่ฉากมีของตก สีเดียวกับในฉาก · ในร่มไม่ร่วง · ลดการเคลื่อนไหว = ไม่ร่วง · test e2e.js "พื้นหลังทุกหน้า"
const PG_OUT = ['garden', 'shrine', 'onsen', 'market', 'tokyo'];
const PG_SHP = { spring: 'M2 0h2v1h1v2h-1v1h-1v1h-1v-1h-1v-1h-1v-2h1v-1z', autumn: 'M3 0h1v2h1v-1h2v2h-1v1h1v1h-2v2h-1v-2h-2v-1h1v-1h-1v-2h2v1h1z', winter: 'M3 0h1v2h1v-1h1v1h-1v1h2v1h-2v1h1v1h-1v-1h-1v2h-1v-2h-1v1h-1v-1h1v-1h-2v-1h2v-1h-1v-1h1v1h1z' };
const PG_RM = matchMedia('(prefers-reduced-motion: reduce)');
function pgBg() {
  const b = document.body, sk = getComputedStyle(document.documentElement).colorScheme.trim() === 'dark' ? 'dark' : 'light', k = PixelCat.roomPal(sk);
  ['wall', 'wall2', 'floor', 'floor2'].forEach(n => b.style.setProperty('--pg-' + n, k[n]));
  const se = PixelCat.season(), C = PG_OUT.includes(plState().at) && !PG_RM.matches && PG_SHP[se] && PixelCat.falling() && PixelCat.fallC(se, sk), key = C ? se + C.join() : '';
  let f = document.getElementById('pgfall'); if ((f ? f.dataset.k : '') === key) return; if (f) f.remove(); if (!C) return;
  f = document.createElement('div'); f.id = 'pgfall'; f.className = 'pgf'; f.dataset.testid = 'page-fall'; f.dataset.k = key; f.setAttribute('aria-hidden', 'true');
  f.innerHTML = Array.from({ length: 6 }, (_, i) => `<i style="left:${(i * 37 + 7) % 100}%;--s:${14 + i % 3 * 4}px;animation-duration:${16 + i * 7 % 10}s;animation-delay:${-i * 3.1}s"><svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="${C[1] || C[0]}" transform="translate(1 1)" d="${PG_SHP[se]}"/><path fill="${C[0]}" d="${PG_SHP[se]}"/></svg></i>`).join('');
  b.appendChild(f);
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (document.getElementById('nav').childElementCount) pgBg() });
