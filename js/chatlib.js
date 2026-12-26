// คลังบทสนทนาในมือถือ おたより: อัลบั้ม 10 รูปตามหัวข้อ เปิดรูปแล้วสลับสุภาพ/กันเองของเรื่องเดียวกัน (เจ้าของเลือกแบบ ค 2026-12-24 · docs/PET_PIXEL.md) · test e2e.js "แชท:"
// ล็อกเป็นลำดับตาม D และเส้นทางบทต่อกัน (เจ้าของเลือกแบบ ค 2026-12-26 · https://claude.ai/artifact/6d8xJdxXnVtZggwUZ2uwX3): เปิดได้ = เคยอ่าน · บทแรกที่ยังไม่อ่าน · บทท้ายแชทที่คุยจบแล้ว
// OTA.lib = { i: ลำดับบทใน D (ไม่มี = หน้าอัลบั้ม), pl: สถานที่ที่ปุ่มท้ายแชทบอก, from: คนที่คุยอยู่ก่อนมาอ่าน, n: ข้อความที่ขึ้นแล้ว, ty: กำลังพิมพ์, hot: เพิ่งขึ้นครบ, ok: เพิ่งกดอ่านจบ, cnt: ครั้งนี้นับภารกิจ, nx: บทถัดไป, un: เพิ่งปลดล็อก nx } · OTA.un = บทที่ต้องเล่นอนิเมชันปลดล็อกในอัลบั้ม
// อ่านแล้ว = M.chat.rd['หัวข้อ-ลำดับ']
// เฉพาะ N5 · บทสนทนาของแพ็ก N4/N3 อยู่ที่หน้าบทสนทนา (js/dialogue.js)
const OTB_PL = { 1: 'garden', 2: 'classroom', 3: 'konbini', 4: 'station', 5: 'cafe', 6: 'shrine', 7: 'market', 8: 'onsen', 9: 'room', 10: 'garden:n' }; // หัวข้อ → รูปสถานที่ (:n = กลางคืน)
const OTB_ID = { 'ゆい': 'yui', 'けん': 'ken', 'たくや': 'takuya', 'さくら': 'sakura', 'ジョン': 'jon', 'ミナ': 'mina', 'てんいん': 'tenin', 'おきゃくさん': 'kyaku', 'たなか': 'tanaka', 'おかあさん': 'mama' };
const otbOn = () => LV === 'n5', otbAt = (l, p) => D.findIndex(d => d.l === l && d.p === p), otbTopics = () => [...new Set(D.map(d => d.l))];
const otbIs = i => !!(otaC().rd || {})[D[i].l + '-' + D[i].p], otbN = () => D.filter((d, i) => otbIs(i)).length;
const otbReg = i => /\(สุภาพ\)/.test(D[i].t) ? 'สุภาพ' : 'กันเอง', otbName = i => D[i].t.replace(/\s*\([^)]*\)$/, ''), otbWho = i => [...new Set(D[i].turns.map(t => otaPl(t[0])))];
const otbKey = i => D[i].l + '-' + D[i].p, otbNm = i => `${DT[D[i].l]} แบบ${otbReg(i)}`, otbPair = l => [1, 2].map(p => otbAt(l, p));
const otbNext = (skip = -1) => D.findIndex((d, i) => i !== skip && !otbIs(i));
const otbMet = i => otaMine().some(({ c }) => c.end.d === otbKey(i) && otaDone(c)), otbOk = i => otbIs(i) || i === otbNext() || otbMet(i);
const otbPic = (k, tid = '') => `<canvas class="ota-ph2"${tid && ` data-testid="${tid}"`} data-otapic="${k}" role="img" aria-label="${placeOf(k.split(':')[0]).n}"></canvas>`;

// แถบรูปเหนือรายชื่อแชท
const otbStrip = () => `<div class="ota-atop"><b>อัลบั้มบทสนทนา</b><button type="button" data-testid="ota-lib" onclick="otbGo({})">ดูทั้งหมด ${otbN()}/${D.length} ›</button></div><div class="ota-strip" data-testid="ota-strip">${otbTopics().map(l => { const k = otbPair(l).some(otbOk); return `<button type="button"${k ? '' : ' class="ota-lk"'} onclick="otbTopic(${l})">${otbPic(OTB_PL[l])}${k ? '' : `<i class="ota-lki">${icx('lock', 16)}</i>`}<span>${DT[l]}${k ? '' : '<i class="ota-sr"> ล็อกอยู่</i>'}</span></button>` }).join('')}</div>`;
const otbHead = (title, sub) => `<header class="ota-h"><button type="button" class="ota-bk" data-testid="ota-back" onclick="otbBack()" aria-label="กลับ">‹</button><span class="ota-hn"><b>${title}</b><small>${sub}</small></span>`;
// ป้ายของแต่ละบท: เขียวทึบ = อ่านแล้ว · ขอบส้ม = เปิดได้ · แม่กุญแจ = ล็อก
const otbTag = i => { const y = otbIs(i), k = otbOk(i); return `<span class="ota-rg${y ? ' ota-y' : k ? ' ota-op' : ''}">${y ? icx('check', 12) : k ? '' : icx('lock', 12)}${otbReg(i)}${y ? '<i class="ota-sr"> อ่านแล้ว</i>' : k ? '' : '<i class="ota-sr"> ล็อกอยู่</i>'}</span>` };
// การ์ดในเส้นทาง: เลขบท · รูป (ล็อก = ช่องว่างรอแปะรูป) · เส้นจากใบก่อนหน้า (ทึบถึงบทปัจจุบัน) · รอยเท้า = บทต่อไป
function otbCard(l, k, nx) {
  const P = otbPair(l), o = P.some(otbOk), at = nx < 0 ? 99 : otbTopics().indexOf(D[nx].l);
  return `<button type="button" class="ota-cd ${o ? 'ota-cdo' : 'ota-lk'}" data-testid="ota-t-${l}" onclick="otbTopic(${l})">${k ? `<i class="ota-ln ${k % 2 ? 'ota-lh2' : 'ota-lv'}${k <= at ? ' ota-lon' : ''}"></i>` : ''}<i class="ota-no">${P.map(i => i + 1).join('–')}</i>${o ? otbPic(OTB_PL[l]) : `<span class="ota-slot">${icx('lock', 26)}</span>`}<b>${DT[l]}</b><span class="ota-rgs">${P.map(otbTag).join('')}</span>${k === at ? `<i class="ota-paw">${OTA_PAW}</i>` : ''}</button>`;
}
function otbAlbum() {
  const nx = otbNext(); return `${otbHead('อัลบั้มบทสนทนา', `อ่านแล้ว ${otbN()} จาก ${D.length} บท`)}</header><div class="ota-gd" data-testid="ota-album">${otbTopics().map((l, k) => otbCard(l, k, nx)).join('')}</div>${nx < 0 ? '' : `<div class="ota-bar"><button type="button" class="ota-go" data-testid="ota-cont" onclick="otbCont()">อ่านบทที่ ${nx + 1} ${otbNm(nx)} →</button></div>`}`;
}
// ฟองข้อความของบท: คนที่สองอยู่ขวาเมื่อคุยกันสองคน · คำแปลและฟุริงะนะตามสวิตช์
function otbLine(i, k, pop) {
  const t = D[i].turns[k], n = otaPl(t[0]), W = otbWho(i), R = W.length < 3 && n === W[1], av = otaAv(OTB_ID[n], 1), m = { j: t[1], t: esc(t[2]) };
  return `<div class="ota-m${R ? ' ota-me' : ''}${pop ? ' ota-pop' : ''}">${R ? '' : av}<button type="button" class="ota-b" onclick="otbSay(${i},${k})" aria-label="${n} ${esc(otaPl(t[1]))}${otaOn('tr') ? ' ' + esc(t[2]) : ''} · แตะฟังเสียง">${otaJp(m, ' ' + icx('vol', 13))}</button>${R ? av : ''}</div>`;
}
const otbSay = (i, k) => speak(otaPl(D[i].turns[k][1]));
function otbTray(L) {
  const T = D[L.i].turns.length, go = (id, f, t, c = 'ota-go') => `<button type="button" class="${c}" data-testid="${id}" onclick="${f}">${t}</button>`;
  if (L.n < T) return `<div class="ota-at">แตะหน้าจอเพื่ออ่านข้อความถัดไป · ${L.n}/${T}</div><div class="ota-two">${go('ota-all', 'otbAll()', 'ขึ้นครบเลย', 'ota-sec')}${go('ota-step', 'otbStep()', 'ข้อความถัดไป')}</div>`;
  if (!L.ok) return `<div class="ota-two">${otbIs(L.i) ? go('ota-replay', 'otbAgain()', 'เล่นใหม่', 'ota-sec') : ''}<button type="button" class="ota-go" data-testid="ota-done" onclick="otbDone()"${L.hot ? ' disabled' : ''}>อ่านจบแล้ว</button></div>`;
  return `<div class="ota-at ota-okl">${icx('ok', 16, 'ok-i')} ${L.nx < 0 ? 'อ่านครบทั้ง 20 บทแล้ว ' : 'อ่านจบแล้ว '}${L.cnt ? 'นับเป็นภารกิจอ่านบทสนทนา' : 'วันนี้นับบทนี้ไปแล้ว'}</div><div class="ota-two">${L.from ? go('ota-from', 'otbBack()', `กลับไปคุยกับ <span lang="ja">${otaName(L.from)}</span>`, 'ota-sec') : ''}${L.un && !L.from ? go('ota-next', 'otbGo({})', 'ดูบทใหม่บนเส้นทาง →') : L.nx < 0 ? go('ota-next', 'otbGo({})', 'กลับไปอัลบั้ม') : go('ota-next', 'otbCont()', 'อ่านบทถัดไป →')}</div>`;
}
function otbRead(L, pop) {
  const { i, pl, n, ty } = L, { l, turns } = D[i], who = ty ? otaPl(turns[n][0]) : '', W = otbWho(i), R = W.length < 3 && who === W[1], av = who && otaAv(OTB_ID[who], 1);
  const seg = otbPair(l).map((x, q) => { const k = otbOk(x); return `<button type="button" aria-pressed="${x === i}" data-testid="ota-reg-${q + 1}" onclick="otbReg2(${x})">${k ? '' : icx('lock', 14)}${otbReg(x)}${otbIs(x) ? icx('ok', 14) + '<i class="ota-sr"> อ่านแล้ว</i>' : k ? '' : '<i class="ota-sr"> ล็อกอยู่</i>'}</button>` }).join('');
  return `${otbHead(DT[l], `บทที่ ${i + 1} · <span lang="ja">${W.join(' と ')}</span>`)}<span class="ota-seg" role="group" aria-label="ระดับภาษา">${seg}</span></header>
<div class="ota-log${n < turns.length ? ' ota-tap' : ''}" data-testid="ota-log" role="log" aria-live="polite" onclick="if(!event.target.closest('button'))otbStep()"><figure class="ota-fig">${otbPic(pl || OTB_PL[l], 'ota-photo')}<figcaption>${otbName(i)}</figcaption></figure>${turns.slice(0, n).map((t, k) => otbLine(i, k, pop && k === n - 1)).join('')}${ty ? `<div class="ota-m${R ? ' ota-me' : ''}">${R ? '' : av}${OTA_DOTS}${R ? av : ''}</div>` : ''}</div><div class="ota-tray"><div class="ota-ans">${otbTray(L)}</div></div>`;
}
// ---------- เดินบททีละข้อความ (เจ้าของ 2026-12-26: "ไม่ต้องเล่นแบบออโต้ ให้ผู้ใช้กดหน้าจอเพื่อแสดงข้อความถัดไป") ----------
// ข้อความแรกขึ้นเองตอนเปิดบท · แตะ 1 ครั้ง = จุดกำลังพิมพ์แล้วขึ้น 1 ข้อความ (จังหวะเดียวกับแชทประจำวัน) · แตะซ้ำตอนกำลังพิมพ์หรือปิดอนิเมชันในระบบ = ขึ้นทันที
async function otbStep() {
  const O = OTA, L = O.lib, T = D[L.i].turns; if (L.n >= T.length) return; const tok = ++O.tok;
  if (!L.ty && !otaRM()) { L.ty = true; otaPaint(); await otaWait(otaType(T[L.n][1])); if (OTA !== O || O.tok !== tok) return }
  L.ty = false; L.n++; otbShow(true);
}
function otbAll() { const L = OTA.lib; OTA.tok++; L.ty = false; L.n = D[L.i].turns.length; otbShow() }
function otbAgain() { Object.assign(OTA.lib, { n: 0, ok: false }); otbStep() }
// ข้อความครบแล้วปุ่มอ่านจบมาแทนที่ปุ่มข้อความถัดไป: กดได้หลังพ้นช่วงแตะรัว
function otbShow(pop) {
  const O = OTA, L = O.lib; L.hot = L.n >= D[L.i].turns.length; otaPaint(pop);
  if (L.hot) setTimeout(() => { L.hot = false; const b = OTA === O && O.lib === L && O.o.querySelector('[data-testid=ota-done]'); if (b) b.disabled = false }, DLG_TAP);
}
// ---------- เปิดหน้า ----------
function otbGo(lib) {
  const O = OTA; O.lib = lib; O.who = null; O.tok++; O.ty = false; if (lib.i == null) return otaPaint();
  O.un = null; Object.assign(lib, { n: otbIs(lib.i) ? D[lib.i].turns.length : 0, ty: false, hot: false }); if (lib.n) otaPaint(); else otbStep();
}
const otbCont = () => { const i = otbNext(); otbGo(i < 0 ? {} : { i }) };
// เปิดหัวข้อ: แบบที่เปิดได้และยังไม่อ่านก่อน (สุภาพมาก่อนกันเอง) · อ่านครบแล้ว = สุภาพ
function otbTopic(l) { const P = otbPair(l), i = P.find(x => otbOk(x) && !otbIs(x)) ?? P.find(otbOk); if (i != null) return otbGo({ i }); if (!OTA.lib) otbGo({}); otbLock(P[0]) }
function otbReg2(i) { const { pl, from, i: at } = OTA.lib; if (i === at) return; if (otbOk(i)) otbGo({ i, pl, from }); else otbLock(i) }
function otbBack() { const L = OTA.lib; if (L.from) otaGo(L.from); else if (L.i != null) otbGo({}); else otaGo(null) }
// แตะบทที่ล็อก: อัลบั้ม = เลื่อนไปหาบทที่ต้องอ่านแล้วการ์ดเด้ง · หน้าอ่าน = บอกบทที่ต้องอ่านก่อน
function otbLock(i) {
  const L = OTA.lib, n = otbNext(), q = s => OTA.o.querySelector(s), here = L.i === n, e = document.createElement('div'); q('.ota-tst')?.remove(); sfx('close'); e.className = 'ota-tst'; e.dataset.testid = 'ota-lock'; e.setAttribute('role', 'status');
  e.innerHTML = `${icx('lock', 22)}<span>${here ? `อ่านบทนี้ให้จบก่อนนะ<b>แล้วบทที่ ${n + 2} จะเปิดให้อ่าน</b>` : `บทที่ ${i + 1} ยังล็อกอยู่<b>อ่านบทที่ ${n + 1} ${otbNm(n)} ก่อนนะ</b>`}</span>${L.i == null || here ? '' : '<button type="button" onclick="otbCont()">อ่านเลย</button>'}`; q('.ota-bar,.ota-tray').appendChild(e); setTimeout(() => e.remove(), 5000);
  if (L.i != null) return; const c = q('.ota-cd:has(.ota-paw)'); otbSee(c, !otaRM()); if (!otaRM()) c.animate(OTB_HOP, 700);
}
const OTB_HOP = [{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }, { transform: 'translateY(-5px)' }, { transform: 'none' }];
function otbSee(c, smooth) { const g = c.parentElement; if (c.offsetTop < g.scrollTop || c.offsetTop + c.offsetHeight > g.scrollTop + g.clientHeight - 84) g.scrollTo({ top: c.offsetTop - Math.max(24, (g.clientHeight - 84 - c.offsetHeight) / 2), behavior: smooth ? 'smooth' : 'auto' }) }
// อัลบั้มเพิ่งขึ้นจอ: เปิดครั้งแรกอยู่ที่บทต่อไป · เพิ่งปลดล็อก = เส้นลากมา รอยเท้าเดินจากใบก่อนหน้า แล้วรูปแปะลงมา
function otbTrail(first) {
  const O = OTA, un = O.un, c = O.o.querySelector('.ota-cd:has(.ota-paw)'); O.un = null; if (!c) return; if (first || un != null) otbSee(c); if (un == null || otaRM()) return;
  const w = c.querySelector('.ota-paw'), b = c.previousElementSibling, HOP = { duration: 700, delay: 1250 }; if (D[un].p === 2 || !b) return w.animate(OTB_HOP, 700);
  const x = b.offsetLeft + b.offsetWidth - c.offsetLeft - c.offsetWidth, y = b.offsetTop - c.offsetTop, V = c.querySelector('.ota-lv');
  c.querySelector('.ota-ln').animate([{ clipPath: V ? 'inset(-6px -6px -6px 100%)' : 'inset(-6px 100% -6px -6px)' }, { clipPath: 'inset(-6px)' }], { duration: 900, delay: 250, fill: 'backwards', easing: 'ease-in-out' });
  w.animate([0, 1, 2, 3, 4, 5].map(k => ({ transform: `translate(${x * (1 - k / 5)}px,${y * (1 - k / 5)}px) rotate(${k === 5 ? 0 : k % 2 ? 14 : -10}deg)` })), { duration: 1000, delay: 250, fill: 'backwards' }); w.animate(OTB_HOP, HOP); if (!otbOk(un + 1)) c.querySelector('.ota-ph2').classList.add('ota-stick');
}
// นับภารกิจอ่านบทสนทนาวันละครั้งต่อบท (แบบเดียวกับ pdd ใน js/rewards.js) และจำว่าเคยอ่านแล้ว · ปลดล็อกบทใหม่ = กลับอัลบั้มเอง (มาจากแชท = อยู่หน้าเดิม)
function otbDone() {
  const O = OTA, L = O.lib, c = otaC(), nx = otbNext(L.i); pens(); L.nx = nx; L.un = nx >= 0 && !otbOk(nx); O.un = L.un ? nx : null;
  L.cnt = !M.pet.d.r.includes(pddKey(L.i)); if (L.cnt) { M.pet.d.r.push(pddKey(L.i)); ptrack('dlg'); O.did = true }
  c.rd = { ...c.rd, [otbKey(L.i)]: 1 }; saveM(); L.ok = true; pcue('happy', 1500); otaPaint(); if (!L.un || L.from) return;
  const tok = O.tok; setTimeout(() => { if (OTA === O && O.lib === L && O.tok === tok) otbGo({}) }, 1100);
}
// ทางเข้าบทสนทนา N5 = มือถือบนหน้าที่เปิดอยู่: หน้าเรียนและเรียนต่อ = อัลบั้ม · ภารกิจและกำหนดการ = บทต่อไปเลย (อ่านครบแล้ว = อัลบั้ม)
function dlgGo() { if (!otbOn()) return pgo('d'); otaOpen(); if (OTA) otbGo({}) }
function dlgNext() { if (!otbOn()) return pgo('d'); otaOpen(); if (OTA) otbCont() }
