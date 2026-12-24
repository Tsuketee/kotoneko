// คลังบทสนทนาในมือถือ おたより: อัลบั้ม 10 รูปตามหัวข้อ เปิดรูปแล้วสลับสุภาพ/กันเองของเรื่องเดียวกัน (เจ้าของเลือกแบบ ค 2026-12-24 · docs/PET_PIXEL.md) · test e2e.js "แชท:"
// OTA.lib = { i: ลำดับบทใน D (ไม่มี = หน้าอัลบั้ม), pl: สถานที่ที่ปุ่มท้ายแชทบอก, from: คนที่คุยอยู่ก่อนมาอ่าน, ok: เพิ่งกดอ่านจบ } · อ่านแล้ว = M.chat.rd['หัวข้อ-ลำดับ']
// เฉพาะ N5 · บทสนทนาของแพ็ก N4/N3 อยู่ที่หน้าบทสนทนา (js/dialogue.js)
const OTB_PL = { 1: 'garden', 2: 'classroom', 3: 'konbini', 4: 'station', 5: 'cafe', 6: 'shrine', 7: 'market', 8: 'onsen', 9: 'room', 10: 'garden:n' }; // หัวข้อ → รูปสถานที่ (:n = กลางคืน)
const OTB_ID = { 'ゆい': 'yui', 'けん': 'ken', 'たくや': 'takuya', 'さくら': 'sakura', 'ジョン': 'jon', 'ミナ': 'mina', 'てんいん': 'tenin', 'おきゃくさん': 'kyaku', 'たなか': 'tanaka', 'おかあさん': 'mama' };
const otbOn = () => LV === 'n5', otbAt = (l, p) => D.findIndex(d => d.l === l && d.p === p), otbTopics = () => [...new Set(D.map(d => d.l))];
const otbIs = i => !!(otaC().rd || {})[D[i].l + '-' + D[i].p], otbN = () => D.filter((d, i) => otbIs(i)).length;
const otbReg = i => /\(สุภาพ\)/.test(D[i].t) ? 'สุภาพ' : 'กันเอง', otbName = i => D[i].t.replace(/\s*\([^)]*\)$/, ''), otbWho = i => [...new Set(D[i].turns.map(t => otaPl(t[0])))];
const otbPic = (k, tid = '') => `<canvas class="ota-ph2"${tid && ` data-testid="${tid}"`} data-otapic="${k}" role="img" aria-label="${placeOf(k.split(':')[0]).n}"></canvas>`;

// แถบรูปเหนือรายชื่อแชท
const otbStrip = () => `<div class="ota-atop"><b>อัลบั้มบทสนทนา</b><button type="button" data-testid="ota-lib" onclick="otbGo({})">ดูทั้งหมด ${otbN()}/${D.length} ›</button></div><div class="ota-strip" data-testid="ota-strip">${otbTopics().map(l => `<button type="button" onclick="otbTopic(${l})">${otbPic(OTB_PL[l])}<span>${DT[l]}</span></button>`).join('')}</div>`;
const otbHead = (title, sub) => `<header class="ota-h"><button type="button" class="ota-bk" data-testid="ota-back" onclick="otbBack()" aria-label="กลับ">‹</button><span class="ota-hn"><b>${title}</b><small>${sub}</small></span>`;
const otbAlbum = () => `${otbHead('อัลบั้มบทสนทนา', `อ่านแล้ว ${otbN()} จาก ${D.length} บท`)}</header><div class="ota-gd" data-testid="ota-album">${otbTopics().map(l => `<button type="button" class="ota-cd" data-testid="ota-t-${l}" onclick="otbTopic(${l})">${otbPic(OTB_PL[l])}<b>${DT[l]}</b><span class="ota-rgs">${[1, 2].map(p => otbAt(l, p)).map(i => `<span class="ota-rg${otbIs(i) ? ' ota-y' : ''}">${otbReg(i)}${otbIs(i) ? '<i class="ota-sr"> อ่านแล้ว</i>' : ''}</span>`).join('')}</span></button>`).join('')}</div>`;
// ฟองข้อความของบท: คนที่สองอยู่ขวาเมื่อคุยกันสองคน · คำแปลและฟุริงะนะตามสวิตช์
function otbLine(i, k) {
  const t = D[i].turns[k], n = otaPl(t[0]), W = otbWho(i), R = W.length < 3 && n === W[1], av = otaAv(OTB_ID[n], 1), m = { j: t[1], t: esc(t[2]) };
  return `<div class="ota-m${R ? ' ota-me' : ''}">${R ? '' : av}<button type="button" class="ota-b" onclick="otbSay(${i},${k})" aria-label="${n} ${esc(otaPl(t[1]))}${otaOn('tr') ? ' ' + esc(t[2]) : ''} · แตะฟังเสียง">${otaJp(m, ' ' + icx('vol', 13))}</button>${R ? av : ''}</div>`;
}
const otbSay = (i, k) => speak(otaPl(D[i].turns[k][1]));
function otbRead({ i, pl, from, ok }) {
  const { l, p } = D[i], o = otbAt(l, 3 - p), more = !otbIs(o);
  return `${otbHead(DT[l], `<span lang="ja">${otbWho(i).join(' と ')}</span>`)}<span class="ota-seg" role="group" aria-label="ระดับภาษา">${[1, 2].map(q => otbAt(l, q)).map((x, q) => `<button type="button" aria-pressed="${x === i}" data-testid="ota-reg-${q + 1}" onclick="otbReg2(${x})">${otbReg(x)}${otbIs(x) ? icx('ok', 14) + '<i class="ota-sr"> อ่านแล้ว</i>' : ''}</button>`).join('')}</span></header>
<div class="ota-log" data-testid="ota-log"><figure class="ota-fig">${otbPic(pl || OTB_PL[l], 'ota-photo')}<figcaption>${otbName(i)}</figcaption></figure>${D[i].turns.map((t, k) => otbLine(i, k)).join('')}</div>
<div class="ota-tray"><div class="ota-ans">${ok ? `<div class="ota-at ota-okl">${icx('ok', 16, 'ok-i')} อ่านจบแล้ว นับเป็นภารกิจอ่านบทสนทนา</div><button type="button" class="ota-go" data-testid="ota-next" onclick="${more ? `otbReg2(${o})` : 'otbBack()'}">${more ? `เรื่องเดียวกัน แบบ${otbReg(o)} →` : from ? `กลับไปคุยกับ <span lang="ja">${otaName(from)}</span>` : 'กลับไปอัลบั้ม'}</button>` : '<button type="button" class="ota-go" data-testid="ota-done" onclick="otbDone()">อ่านจบแล้ว</button>'}</div></div>`;
}
function otbGo(lib) { OTA.lib = lib; OTA.who = null; OTA.tok++; OTA.ty = false; otaPaint() }
// เปิดหัวข้อ: แบบสุภาพก่อน · อ่านสุภาพแล้วแต่ยังไม่อ่านกันเอง = เปิดกันเอง
function otbTopic(l) { const a = otbAt(l, 1), b = otbAt(l, 2); otbGo({ i: otbIs(a) && !otbIs(b) ? b : a }) }
function otbReg2(i) { otbGo({ ...OTA.lib, i, ok: false }) }
function otbBack() { const L = OTA.lib; if (L.from) otaGo(L.from); else if (L.i != null) otbGo({}); else otaGo(null) }
// นับภารกิจอ่านบทสนทนาวันละครั้งต่อบท (แบบเดียวกับ pdd ใน js/rewards.js) และจำว่าเคยอ่านแล้ว
function otbDone() {
  const L = OTA.lib, c = otaC(); pens(); if (!M.pet.d.r.includes(pddKey(L.i))) { M.pet.d.r.push(pddKey(L.i)); ptrack('dlg'); OTA.did = true }
  c.rd = { ...c.rd, [D[L.i].l + '-' + D[L.i].p]: 1 }; saveM(); L.ok = true; pcue('happy', 1500); otaPaint();
}
// ทางเข้าบทสนทนาจากหน้าเรียน ภารกิจ และเรียนต่อ: N5 = อัลบั้มในมือถือ บนหน้าที่เปิดอยู่
function dlgGo() { if (!otbOn()) return pgo('d'); otaOpen(); if (OTA) otbGo({}) }
