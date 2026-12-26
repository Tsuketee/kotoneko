// แชท おたより: เพื่อนในบทสนทนาทักมาวันละ 1 เรื่อง ผู้เรียนเลือกคำตอบให้เหมาะกับคนที่คุยด้วย · แมวเดินมานั่งข้างมือถือ ช่วยใบ้และอธิบาย
// เจ้าของเลือกแบบ ข 2026-12-23 (docs/PET_PIXEL.md) · บท js/data/chats.js · ภาพ js/chatart.js · test e2e.js "แชท:"
// M.chat = { d: วันที่ส่งล่าสุด, q: [[รหัสเรื่อง, วันที่ทักมา], …], t: { รหัส: { k: ตัวเลือกที่กดในแต่ละข้อ, s: จำนวนข้อความที่เห็นแล้ว, f: นับภารกิจแล้ว } }, tr: คำแปล 0/1, fu: ฟุริงะนะ 0/1 (ไม่มี = เปิด), rd: บทในคลังที่อ่านแล้ว (js/chatlib.js) }
const OTA_P = { yui: { n: 'ゆい', r: 'เพื่อนสนิท · คุยกันเอง' }, ken: { n: 'けん', r: 'คนรู้จัก · คุยสุภาพ' }, takuya: { n: 'たくや', r: 'เพื่อนสนิท · คุยกันเอง' }, sakura: { n: 'さくら', r: 'เพิ่งรู้จักกัน · คุยสุภาพ' }, jon: { n: 'ジョン', r: 'เพื่อนใหม่ · คุยกันเอง' }, mina: { n: 'ミナ', r: 'เพื่อนคนไทย · คุยสุภาพ' }, pet: { r: 'แมวของคุณ · ฝึกคำศัพท์' } };
const OTA_KEEP = 3; // ค้างได้ไม่เกิน 3 เรื่อง
let OTA = null, otaPv = { k: '', t: 0 }; // OTA = หน้าต่างที่เปิดอยู่ { o, who, show, tok, ty, iv, lib: หน้าคลังบทสนทนา, did: นับภารกิจแล้วระหว่างเปิด } · otaPv = ข้อความที่เด้งข้างไอคอน
const otaRM = () => matchMedia('(prefers-reduced-motion: reduce)').matches, otaCat = () => (M.pet.sp || 0) === 0 && !!window.PixelCat;
const otaWait = ms => new Promise(r => setTimeout(r, otaRM() ? Math.min(ms, 90) : ms));
const otaType = j => 520 + 45 * otaPl(j).length; // เวลากำลังพิมพ์ 1 ข้อความ
const otaPl = s => s.replace(/\{([^|}]*)\|[^}]*\}/g, '$1'), otaName = id => id === 'pet' ? M.pet.name : OTA_P[id].n;

// ---------- บันทึกและบท ----------
function otaC() { const c = M.chat; return c && Array.isArray(c.q) && c.t ? c : M.chat = { d: '', q: [], t: {} } }
// otaT = อ่านอย่างเดียว · otaW = ช่องที่จะเขียน (แค่เปิดแอปต้องไม่เปลี่ยนข้อมูลที่ซิงก์ · test e2e.js "ซิงก์: แค่เปิดแอปใหม่")
const otaT = id => otaC().t[id] || { k: [], s: 0 }, otaW = id => otaC().t[id] = otaT(id), otaS = id => CHATS.find(x => x.id === id);
// คำแปลไทยและฟุริงะนะเป็นตัวเล็กเหนือประโยคญี่ปุ่น (เจ้าของ 2026-12-23) · เปิด/ปิดแยกกันด้วยสวิตช์บนมือถือ มีผลทั้งข้อความและตัวเลือก (เจ้าของ 2026-12-24)
const OTA_SW = [['tr', 'คำแปล', 'คำแปลไทย'], ['fu', '<span lang="ja">ふりがな</span>', 'ฟุริงะนะ']], otaOn = k => !!(otaC()[k] ?? 1);
const otaRb = s => otaOn('fu') ? s.replace(/\{([^|}]*)\|([^}]*)\}/g, '<ruby>$1<rt>$2</rt></ruby>') : otaPl(s);
// ic = ไอคอนเสียง: อยู่ท้ายคำแปล · ปิดคำแปลแล้วอยู่ท้ายประโยค ติดกับตัวอักษรสุดท้าย (ไม่ตกไปบรรทัดใหม่ตัวเดียว)
const otaEndIc = (h, ic) => ic ? h.replace(/(<ruby>(?:(?!<ruby>).)*<\/ruby>|[^>])$/, (_, z) => `<span class="ota-nb">${z}${ic}</span>`) : h;
const otaJp = (m, ic = '') => otaOn('tr') ? `<small>${m.t}${ic}</small><span lang="ja">${otaRb(m.j)}</span>` : `<span lang="ja">${otaEndIc(otaRb(m.j), ic)}</span>`;
// เดินบทตามตัวเลือกที่กดไว้ → L ข้อความทั้งหมด · ask/bad/n = ข้อที่รอตอบ ตัวเลือกที่ลองแล้ว เลขข้อ · end = คุยจบ
function otaRun(c) {
  const k = otaT(c.id).k, L = []; let n = 0;
  for (const x of c.s) {
    if (!x.ask) { L.push(x); continue }
    const bad = []; let ok = false;
    for (const i of k[n] || []) { const o = x.ask[i]; if (!o) continue; L.push({ ...o, me: 1 }); if (o.ok) { ok = true; break } bad.push(i); L.push(o.re, { note: o.tip }) }
    if (!ok) return { L, ask: x.ask, bad, n }; n++;
  }
  return { L, end: c.end };
}
const otaMine = who => otaC().q.map(([id, d]) => ({ c: otaS(id), d })).filter(x => x.c && (!who || x.c.p === who)), otaDone = c => !!otaRun(c).end;
const otaUn = who => otaMine(who).reduce((a, { c }) => a + otaRun(c).L.slice(otaT(c.id).s).filter(m => !m.me && !m.note).length, 0);
// ทุกข้อความกับคนหนึ่ง เรียงตามเรื่องที่ทักมา · at = [รหัสเรื่อง, ลำดับในเรื่อง] ใช้จำว่าเห็นถึงไหน
function otaView(who) { let last = null; const L = otaMine(who).flatMap(({ c, d }) => { const r = otaRun(c); last = { c, r }; return [{ day: d }, ...r.L.map((m, i) => ({ ...m, at: [c.id, i] }))] }); return { L, c: last && last.c, r: last && last.r } }
// วันใหม่ = มีเรื่องใหม่ 1 เรื่องต่อวันที่ผ่านไป รวมที่ค้างไม่เกิน OTA_KEEP · คนที่ยังคุยไม่จบไม่ทักเรื่องใหม่ซ้อน
function otaDeliver() {
  const c = otaC(), d = dstr(new Date()); if (c.d && d <= c.d) return;
  let n = Math.min(c.d ? Math.round((new Date(d) - new Date(c.d)) / 864e5) : 1, OTA_KEEP - otaMine().filter(x => !otaDone(x.c)).length);
  for (; n > 0; n--) { const x = otaNext(); if (!x) break; c.q.push([x.id, d]) }
  c.d = d; saveM();
}
const otaNext = () => CHATS.find(x => !otaC().q.some(q => q[0] === x.id) && (x.p !== 'pet' || otaCat()) && otaMine(x.p).every(y => otaDone(y.c)));
// เรื่องที่คุยจบแล้วนับเป็นภารกิจอ่านบทสนทนาครั้งเดียว (เรื่องของแมวเป็นคำศัพท์ ไม่นับ) · คืน true = มีเรื่องที่เพิ่งนับ
function otaSettle() { const L = otaMine().filter(({ c }) => !otaT(c.id).f && otaDone(c)); L.forEach(({ c }) => { otaW(c.id).f = 1; if (c.p !== 'pet') ptrack('dlg') }); if (L.length) saveM(); return L.length > 0 }

// ---------- ไอคอนมือถือในฉากหน้าแรก (ใต้สมุดเควส) + ข้อความล่าสุดเด้งข้างไอคอนชั่วครู่ ----------
function otaIcon() {
  const s = document.querySelector('#app .hhome .hscn'); if (!s) return; otaDeliver(); let b = s.querySelector('.ota-ic'), q = s.querySelector('.ota-pv'); const n = otaUn(), x = otaMine().filter(y => otaUn(y.c.p)).pop();
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'ota-ic'; b.dataset.testid = 'ota-open'; b.onclick = () => otaOpen(); s.appendChild(b) }
  b.setAttribute('aria-label', 'おたより ข้อความ' + (n ? ' · ยังไม่อ่าน ' + n : '')); b.classList.toggle('ota-new', !!n && !OTA); b.innerHTML = OTA_PHONE + (n ? `<span class="ota-n" data-testid="ota-badge">${n}</span>` : '');
  if (q) q.remove(); if (!x || OTA || innerWidth < 700) return; const p = x.c.p, k = x.c.id + otaRun(x.c).L.length; if (otaPv.k !== k) otaPv = { k, t: Date.now() + 8000 }; const left = otaPv.t - Date.now(); if (left <= 0) return;
  q = document.createElement('button'); q.type = 'button'; q.className = 'ota-pv'; q.dataset.testid = 'ota-preview'; q.onclick = () => otaOpen(p); q.innerHTML = otaAv(p, 1) + `<span><b lang="ja">${esc(otaName(p))}</b><span lang="ja">${esc(otaLast(p))}</span></span>`; s.appendChild(q); otaDraw(q); const e = q; setTimeout(() => e.remove(), Math.min(left, 8000));
}
const otaLast = who => { const m = otaView(who).L.filter(x => !x.day && !x.note).pop(); return !m ? '' : m.j ? otaPl(m.j) : 'ส่งรูปภาพ' };

// ---------- หน้าจอในมือถือ ----------
const otaDay = d => { const [y, m, n] = d.split('-').map(Number); return d === dstr(new Date()) ? 'วันนี้' : new Date(y, m - 1, n).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }) };
const otaFood = k => foodImg(FOOD.find(f => f.k === k), 'ota-food');
function otaListHtml() {
  const seen = new Set(), P = otaMine().reverse().filter(({ c }) => !seen.has(c.p) && seen.add(c.p)).sort((a, b) => (otaUn(b.c.p) > 0) - (otaUn(a.c.p) > 0));
  return `<div class="ota-l">${otbOn() ? otbStrip() : ''}<div class="ota-lh">ข้อความ <span>ยังไม่อ่าน ${otaUn()}</span></div>${P.map(({ c, d }) => { const n = otaUn(c.p), done = otaMine(c.p).filter(x => otaDone(x.c)).length; return `<button type="button" class="ota-it" data-testid="ota-p-${c.p}" onclick="otaGo('${c.p}')">${otaAv(c.p)}<span class="ota-ib"><b lang="ja">${esc(otaName(c.p))}</b><span lang="ja">${esc(otaLast(c.p))}</span></span><span class="ota-ir"><small>${otaDay(d)}</small>${n ? `<i class="ota-un" aria-label="ยังไม่อ่าน ${n}">${n}</i>` : done ? otaHeart(done) : ''}</span></button>` }).join('')}<p class="ota-more">${otaNext() ? 'พรุ่งนี้จะมีคนทักมาอีก' : 'คุยครบทุกเรื่องแล้ว แตะชื่อเพื่อย้อนอ่านได้'}</p></div>`;
}
const otaMsg = (m, i, pop) => m.day ? `<div class="ota-day">${otaDay(m.day)}</div>` : m.note ? `<div class="ota-note" data-testid="ota-note">${OTA_PAW}<span>${m.note}</span></div>`
  : `<div class="ota-m${m.me ? ' ota-me' : ''}${pop ? ' ota-pop' : ''}">${m.me ? '' : otaAv(OTA.who, 1)}${m.j ? `<button type="button" class="ota-b" onclick="otaTap(${i})" aria-label="${esc(otaPl(m.j))}${otaOn('tr') ? ' ' + esc(m.t) : ''} · แตะฟังเสียง">${otaJp(m, ' ' + icx('vol', 13))}</button>` : `<span class="ota-b ota-bp">${m.pic ? `<canvas class="ota-pic" data-otapic="${m.pic}" role="img" aria-label="${m.t}"></canvas>` : otaFood(m.food)}</span>`}</div>`;
function otaTray({ c, r }) {
  if (r.end) { const e = r.end; return `<div class="ota-ans"><div class="ota-at">${c.p === 'pet' ? 'คุยจบแล้ว' : 'คุยจบแล้ว นับเป็นภารกิจอ่านบทสนทนา'}</div><button type="button" class="ota-go" data-testid="ota-end" onclick="otaEnd()">${e.feed ? 'ให้อาหาร ' + esc(M.pet.name) : !otbOn() ? 'กลับไปรายชื่อ' : e.l ? e.l + ' →' : `ไปเจอ <span lang="ja">${otaName(c.p)}</span> ที่${placeOf(e.pl).n} →`}</button></div>` }
  const food = r.ask[0].food; return `<div class="ota-ans"><div class="ota-at">${food ? 'ส่งรูปให้' : 'ตอบ'} <span lang="ja">${esc(otaName(c.p))}</span></div><div class="ota-os${food ? ' ota-of' : ''}">${r.ask.map((o, k) => `<button type="button" class="ota-o" data-testid="ota-o-${k}" ${r.bad.includes(k) ? 'disabled' : ''} onclick="otaPick(${k})">${o.food ? otaFood(o.food) : otaJp(o)}</button>`).join('')}</div></div>`;
}
const OTA_DOTS = '<span class="ota-b ota-ty" data-testid="ota-typing" role="img" aria-label="กำลังพิมพ์"><i></i><i></i><i></i></span>';
function otaChatHtml(pop) {
  const w = OTA.who, V = otaView(w), L = V.L.slice(0, OTA.show);
  return `<header class="ota-h"><button type="button" class="ota-bk" data-testid="ota-back" onclick="otaGo(null)" aria-label="กลับไปรายชื่อ">‹</button>${otaAv(w, 1)}<span class="ota-hn"><b lang="ja">${esc(otaName(w))}</b><small>${OTA_P[w].r}</small></span></header>
<div class="ota-log" data-testid="ota-log" role="log" aria-live="polite">${L.map((m, i) => otaMsg(m, i, pop && i === L.length - 1)).join('')}${OTA.ty ? `<div class="ota-m">${otaAv(w, 1)}${OTA_DOTS}</div>` : ''}</div><div class="ota-tray">${OTA.show < V.L.length ? '' : otaTray(V)}</div>`;
}
// วาดใหม่ทั้งจอมือถือ · โฟกัสอยู่ที่ปุ่มเดิมถ้ายังมี ไม่งั้นอยู่ที่หน้าต่าง (Esc และ Tab ยังทำงาน)
function otaPaint(pop) {
  const O = OTA, B = O.lib, v = O.o.querySelector('.ota-v'), a = document.activeElement, k = O.o.contains(a) && a.dataset.testid;
  // คลัง: วาดหน้าเดิมซ้ำอยู่ที่เดิม · กลับมาอัลบั้มอยู่ที่ที่เลื่อนไว้ (O.gy) เปิดครั้งแรกอยู่ที่บทต่อไป · แชทและบทที่กำลังอ่าน: ข้อความล่าสุดเสมอ
  const at = B ? 'b' + (B.i ?? '') : '', first = at === 'b' && O.gy == null, run = B && B.i != null && (pop || B.n < D[B.i].turns.length), e = v.querySelector('.ota-log,.ota-gd'), same = e && B && O.at === at, end = same && e.scrollHeight - e.clientHeight - e.scrollTop < 8, y = same ? e.scrollTop : at === 'b' ? O.gy || 0 : 0; if (e && O.at === 'b') O.gy = e.scrollTop; O.at = at;
  v.innerHTML = B ? B.i != null ? otbRead(B, pop) : otbAlbum() : O.who ? otaChatHtml(pop) : otaListHtml(); O.o.querySelector('.ota-sws').hidden = B ? B.i == null : !O.who; otaDraw(v); const l = v.querySelector('.ota-log,.ota-gd'); if (l) l.scrollTop = !B || end || run ? l.scrollHeight : y; if (at === 'b') otbTrail(first);
  if (!O.o.contains(document.activeElement)) (k && k !== 'ota-dlg' && v.querySelector(`[data-testid="${k}"]:not(:disabled)`) || O.o).focus({ preventScroll: true }); otaIcon();
}

// ---------- เปิด ปิด เดินบท ----------
function otaOpen(who) {
  const o = openDlg('<div class="ota-ph"><i class="ota-e"></i><i class="ota-e ota-e2"></i><div class="ota-sc"><div class="ota-st"><time class="ota-tm" data-testid="ota-time"></time><div class="ota-sws" role="group" aria-label="ตัวช่วยอ่าน" hidden>' + OTA_SW.map(([k, t, n]) => `<button type="button" class="ota-sw" role="switch" aria-checked="${otaOn(k)}" aria-label="${n}" data-testid="ota-sw-${k}" onclick="otaTog('${k}')">${t}<i></i></button>`).join('') + '</div><button type="button" data-x="1" data-testid="ota-close" aria-label="วางมือถือ">×</button></div><div class="ota-v"></div></div></div>', { cls: 'ota-w', bare: true, tid: 'ota-dlg', label: 'おたより ข้อความ', shut: otaShut }); if (!o) return;
  o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); if (!otaOpen.on) { otaOpen.on = 1; scrOn(otaFit) }
  OTA = { o, who: null, show: 0, tok: 0, ty: false, iv: setInterval(otaTick, 700) }; sfx('open'); otaFit(); otaTick(); if (who) otaGo(who); else otaPaint();
}
// นาฬิกามุมซ้ายบนของมือถือ (เวลาจริงของเครื่อง) และแมวนั่งข้างมือถือ
function otaTick() { const e = OTA.o.querySelector('.ota-tm'), t = hhmm(Date.now()); if (e.textContent !== t) e.textContent = t; otaStay() }
function otaShut(o) {
  const did = OTA && OTA.did; if (OTA) clearInterval(OTA.iv); OTA = null; o.remove(); document.body.classList.remove('ota-on'); for (const k of ['--ota-bw', '--ota-top']) document.body.style.removeProperty(k); sfx('close');
  if (otaSettle() || did || tab === 'learn') render(); else otaIcon(); const b = document.querySelector('.ota-ic'); if (b) b.focus({ preventScroll: true });
}
function otaGo(who) { const O = OTA; O.who = who; O.lib = null; O.tok++; O.ty = false; if (!who) return otaPaint(); const V = otaView(who); O.show = V.L.length; otaSeen(); otaPaint(); if (!V.r.end) otaSay(V.c.h, 6000) }
function otaSeen() { otaView(OTA.who).L.slice(0, OTA.show).forEach(m => { if (m.at && m.at[1] >= otaT(m.at[0]).s) otaW(m.at[0]).s = m.at[1] + 1 }); saveM() }
// สลับคำแปล/ฟุริงะนะ · ความสูงข้อความเปลี่ยน: อยู่ล่างสุดยังอยู่ล่างสุด อ่านย้อนอยู่ข้อความบนสุดที่เห็นอยู่ที่เดิม
function otaTog(k) {
  const q = s => OTA.o.querySelector(s), a = q('.ota-log'), top = a.getBoundingClientRect().top, L = [...a.children], i = L.findIndex(e => e.getBoundingClientRect().bottom > top), y = L[i].getBoundingClientRect().top, end = a.scrollHeight - a.clientHeight - a.scrollTop < 8;
  otaC()[k] = otaOn(k) ? 0 : 1; saveM(); q(`[data-testid="ota-sw-${k}"]`).setAttribute('aria-checked', otaOn(k)); otaPaint();
  if (!end) { const b = q('.ota-log'); b.scrollTop += b.children[i].getBoundingClientRect().top - y }
}
function otaTap(i) { speak(otaPl(otaView(OTA.who).L[i].j)) }
function otaPick(k) {
  const O = OTA, { c, r, L } = otaView(O.who); if (!r.ask || O.show < L.length || r.bad.includes(k)) return; const t = otaW(c.id), o = r.ask[k]; (t.k[r.n] = t.k[r.n] || []).push(k); saveM(); otaPlay();
  if (o.ok) { pcue('happy', 1500); otaSay('ニャッ♪', 1300) } else { pcue('curious', 1600); otaSay(o.tip, 9000) }
}
// ข้อความที่ยังไม่ขึ้นจอ ขึ้นทีละบรรทัด: ของเพื่อนมีจุดกำลังพิมพ์ก่อน · ปิดหรือเปลี่ยนคนกลางทาง = หยุด ที่เหลือเป็นข้อความยังไม่อ่าน
async function otaPlay() {
  const O = OTA, tok = ++O.tok, gone = () => OTA !== O || O.tok !== tok;
  for (let L = otaView(O.who).L; O.show < L.length;) {
    const m = L[O.show]; if (!m.me && !m.note) { O.ty = true; otaPaint(); await otaWait(m.j ? otaType(m.j) : 700); if (gone()) return; O.ty = false }
    O.show++; otaSeen(); if (O.show === L.length && otaSettle()) { pcue('knead', 3200); otaSay('ゴロゴロ♪', 2200) }
    otaPaint(true); await otaWait(260); if (gone()) return;
  }
}
function otaEnd() {
  const from = OTA.who, e = otaView(from).r.end; if (e.feed) { otaShut(OTA.o); return pfeed() } if (!otbOn()) return otaGo(null);
  otbGo({ i: D.findIndex(d => d.l + '-' + d.p === e.d), pl: e.pl, from });
}

// ---------- แมวข้างมือถือ ----------
// ตำแหน่ง x ของแมวในฉาก (0–160) ที่อยู่กลางที่ว่างข้างมือถือ · โทรศัพท์ = กลางฉากส่วนที่ไม่มีปุ่ม
function otaSpot() {
  const cv = document.getElementById('petcv'), ph = document.querySelector('.ota-ph'); if (!cv || !ph) return null; const r = cv.getBoundingClientRect(), L = Math.max(0, r.left), R = innerWidth < 700 ? r.right - 62 : innerWidth - ph.offsetWidth - 24;
  return Math.max(-2, Math.min(114, Math.round(((L + R) / 2 - r.left) / (r.width / 160) - 24)));
}
// ฟองคำพูดของแมวกว้างไม่เกินที่ว่างข้างมือถือ · เผื่อ 5 พิกเซลฉาก: ฟองอยู่กลางภาพแมวรวมหาง และแมวนั่งห่างจุดได้ 2
function otaFit() {
  const cv = document.getElementById('petcv'), x = otaSpot(); if (!OTA || x == null) return; const r = cv.getBoundingClientRect(), Z = r.width / 160, c = r.left + (x + 24) * Z, R = innerWidth < 700 ? r.right - 64 : innerWidth - document.querySelector('.ota-ph').offsetWidth - 34;
  document.body.classList.add('ota-on'); document.body.style.setProperty('--ota-top', Math.round(r.bottom + 30) + 'px'); document.body.style.setProperty('--ota-bw', Math.max(160, Math.round(2 * (Math.min(c - Math.max(0, r.left) - 6, R - c) - 5 * Z))) + 'px');
}
function otaStay() {
  const x = otaCat() ? otaSpot() : null; if (!OTA || x == null || PixelCat._t.carry()) return; const c = PixelCat._t.cat;
  if (Math.abs(c.x - x) <= 2) { if (c.mode === 'sit') { c.t = 0; c.dur = 9000 } return }
  if (otaRM()) return Object.assign(c, { x, target: x, on: null, then: null, mode: 'sit', t: 0, dur: 9000 });
  if (!['turnOut', 'walk', 'turnIn', 'pose'].includes(c.mode)) Object.assign(c, { on: null, pend: null, bs: 0, ev: null, target: x, then: 'come', run: false, dir: x > c.x ? 1 : -1, mode: 'turnOut', t: 0, dur: 260 });
}
function otaSay(t, ms) { if (otaCat()) PixelCat.say([[t, ms]]) }
document.addEventListener('visibilitychange', () => { if (!document.hidden && tab === 'home' && !OTA) otaIcon() });
