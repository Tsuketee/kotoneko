// ภาพของแชท おたより (js/chat.js): หน้าเพื่อน 24×24 วาดเอง · หน้าสัตว์เลี้ยงของผู้เล่น · รูปสถานที่ 160×90 จากฉากของแอป · ไอคอนมือถือหูแมว
const OTA_FACE = {
  yui: { hair: ['#8a4f2f', '#a9683f', '#6b3a22'], skin: ['#ffe3cd', '#f3c6a5'], top: ['#ef9a6e', '#d97b4c'], bob: 1, bg: '#e9b7c6' },
  ken: { hair: ['#2e2a33', '#4a4552', '#1d1a21'], skin: ['#f8d9bd', '#e6b996'], top: ['#f7f4ee', '#d9d3c6'], glass: 1, tie: '#497c5d', bg: '#b9d6c2' },
  takuya: { hair: ['#3d4f78', '#5a70a3', '#2a3857'], skin: ['#fbdcc0', '#e9bd98'], top: ['#f0bb55', '#cf9632'], spike: 1, bg: '#b5cde4' },
  sakura: { hair: ['#3b2a2a', '#5c4340', '#281b1c'], skin: ['#ffe6d6', '#f3c9b0'], top: ['#c9b3e6', '#a88fd0'], long: 1, bg: '#f7d3dc' },
  jon: { hair: ['#e3b75a', '#f6dc94', '#c08f3a'], skin: ['#ffe0c8', '#efc0a0'], top: ['#6fa3c9', '#4f82a8'], side: 1, bg: '#cfe3c4' },
  mina: { hair: ['#2b2320', '#4b3b34', '#1b1513'], skin: ['#f3cfa8', '#dcae82'], top: ['#f2cf5b', '#d3a838'], pony: 1, bg: '#d9d3f0' },
  tenin: { hair: ['#5a3a2a', '#7d5640', '#3e271c'], skin: ['#ffe3cd', '#f3c6a5'], top: ['#fff6e2', '#e2d6bd'], bob: 1, cap: ['#497c5d', '#2f5a42', '#fff6e2'], apron: '#497c5d', bg: '#cfe0b8' },
  kyaku: { hair: ['#6b6560', '#8f8983', '#4b4642'], skin: ['#f6d3b3', '#e0b08a'], top: ['#5f7fa8', '#486489'], side: 1, bg: '#dfe3e8' },
  tanaka: { hair: ['#4a3426', '#6a4d3a', '#33231a'], skin: ['#f8d9bd', '#e6b996'], top: ['#8a5f3e', '#6d4930'], tie: '#a8433a', brow: 1, bg: '#ead2a8' },
  mama: { hair: ['#53342b', '#75493c', '#3a231d'], skin: ['#ffe3cd', '#f3c6a5'], top: ['#d98a96', '#bd6d7b'], bun: 1, bg: '#dccbe6' },
  pet: { bg: '#f6d9b4' },
};
function otaFace(c, id) {
  const F = OTA_FACE[id], g = c.getContext('2d'), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h) };
  if (id === 'pet') { c.width = c.height = 32; const v = document.createElement('canvas'); v.width = v.height = 48; PixelCat.portrait(v, { coat: M.pet.coat, acc: M.pet.acc }); g.drawImage(v, -8, -4); g.clearRect(30, 16, 2, 16); return } // หัวทั้งใบกับไหล่ · ปลายหางข้างแก้มขวาไม่ติดมา
  c.width = c.height = 24; const [h, h2, h3] = F.hair, [s, s2] = F.skin, [t, t2] = F.top, eye = '#3b2e27', frame = '#5a6a72';
  // ไหล่ คอ
  R(4, 20, 16, 4, t); R(3, 21, 18, 3, t); R(3, 23, 18, 1, t2); R(10, 18, 4, 3, s2);
  // ผมหลัง
  if (F.bob) { R(4, 6, 16, 12, h3); R(5, 4, 14, 3, h); R(4, 7, 2, 11, h); R(18, 7, 2, 11, h); R(5, 17, 2, 2, h3); R(17, 17, 2, 2, h3) } else if (F.long) { R(4, 5, 16, 16, h3); R(5, 4, 14, 3, h); R(3, 9, 3, 13, h); R(18, 9, 3, 13, h); R(4, 10, 1, 8, h2); R(8, 18, 8, 4, t) } else R(5, 5, 14, 9, h3);
  // หน้า หู
  R(6, 7, 12, 10, s); R(7, 17, 10, 1, s); R(8, 18, 8, 1, s2); R(5, 11, 1, 3, s2); R(18, 11, 1, 3, s2);
  // ผมหน้า
  R(6, 3, 12, 4, h); R(5, 5, 14, 3, h); R(8, 3, 6, 1, h2); R(7, 4, 3, 1, h2); R(6, 8, 3, 1, h); R(11, 8, 4, 1, h); R(16, 8, 2, 2, h);
  if (F.bob) { R(6, 8, 5, 2, h); R(7, 10, 2, 1, h); R(14, 8, 4, 1, h); R(17, 9, 1, 2, h); R(16, 5, 3, 2, '#e4677f'); R(17, 4, 1, 4, '#f7a1b1') }
  if (F.long) { R(6, 8, 12, 2, h); R(6, 10, 1, 3, h); R(17, 10, 1, 3, h); R(8, 5, 5, 1, h2); R(5, 6, 3, 3, '#f7a1b1'); R(6, 7, 1, 1, '#fff6e2'); R(5, 6, 1, 1, '#e4677f'); R(7, 8, 1, 1, '#e4677f') }
  if (F.pony) { R(17, 1, 4, 5, h); R(19, 4, 3, 9, h); R(20, 12, 2, 2, h3); R(18, 2, 2, 1, h2); R(16, 3, 2, 2, '#6fa3c9'); R(6, 8, 4, 2, h); R(14, 8, 4, 1, h); R(17, 9, 1, 3, h) }
  if (F.side) { R(6, 2, 11, 3, h); R(15, 3, 4, 4, h); R(6, 7, 9, 2, h); R(6, 9, 4, 1, h); R(8, 2, 5, 1, h2); R(9, 4, 5, 1, h2); R(9, 6, 4, 1, h2); R(9, 20, 6, 2, '#fff6e2') }
  if (F.spike) { R(5, 2, 2, 3, h); R(9, 1, 2, 3, h); R(13, 1, 3, 3, h); R(17, 3, 2, 3, h); R(14, 1, 1, 2, h2); R(6, 8, 2, 2, h); R(12, 8, 2, 2, h); R(9, 20, 1, 3, '#fff6e2'); R(14, 20, 1, 3, '#fff6e2') }
  if (F.bun) { R(9, 0, 6, 4, h); R(10, 0, 3, 1, h2); R(9, 3, 6, 1, h3); R(6, 8, 6, 1, h); R(6, 9, 2, 2, h); R(16, 8, 2, 3, h); R(5, 9, 1, 6, h); R(18, 9, 1, 6, h); R(10, 20, 4, 2, '#fff6e2') }
  // ตา แก้ม ปาก แว่น เนกไท
  for (const x of [8, 14]) { R(x, 12, 2, 3, eye); R(x, 12, 1, 1, '#fff') } R(6, 15, 2, 1, '#f3a08c'); R(16, 15, 2, 1, '#f3a08c'); R(11, 16, 2, 1, '#b4543f');
  if (F.glass) { for (const x of [7, 13]) { R(x, 11, 4, 1, frame); R(x, 15, 4, 1, frame); R(x, 11, 1, 5, frame); R(x + 3, 11, 1, 5, frame) } R(11, 12, 2, 1, frame) }
  if (F.brow) { R(8, 10, 2, 1, h3); R(14, 10, 2, 1, h3); R(7, 5, 6, 2, h2) }
  // พนักงานร้าน: หมวกแก๊ปกับผ้ากันเปื้อน
  if (F.cap) { const [c1, c2, c3] = F.cap; R(5, 2, 14, 5, c1); R(6, 1, 12, 1, c1); R(4, 7, 16, 1, c2); R(5, 2, 14, 1, '#6a9f7d'); R(10, 3, 4, 3, c3); R(11, 4, 2, 1, c1); R(8, 20, 1, 1, F.apron); R(15, 20, 1, 1, F.apron); R(8, 21, 8, 3, F.apron) }
  if (F.tie) { R(11, 20, 2, 1, t2); R(11, 21, 2, 3, F.tie); R(8, 19, 2, 2, '#fff'); R(14, 19, 2, 2, '#fff') }
}
// รูปสถานที่ ไม่มีแมว · กลางวัน หรือกลางคืนเมื่อรหัสต่อท้าย :n · ตลาดเช้าใช้ 7:00 (เวลาเปิด) · สถานีจับจังหวะหัวรถไฟโผล่หลังม้านั่ง (TRAIN_T กับ trainX ใน js/world-station.js) · เก็บไว้ใช้ซ้ำในวันเดียวกัน
const OTA_PIC = {};
function otaPhoto(c, key) {
  const now = new Date(), id = key + dstr(now);
  if (!OTA_PIC[id]) {
    const [place, n] = key.split(':'), T = PixelCat._t, t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), n ? 20 : 12).getTime(), P = place === 'station', still = PixelCat.still(place, { ms: P ? t0 - t0 % PixelWorld.scenes.station.TRAIN_T + 850 : t0, td: n ? 'night' : 'day', P }); if (still) return c.getContext('2d').drawImage(OTA_PIC[id] = still, 0, 0); // ฉากผืนเดียว (js/world.js)
    const s = T.scenes[place], sk = n ? 'dark' : 'light', pal = T.palOf(place, sk), v = OTA_PIC[id] = document.createElement('canvas'), g = v.getContext('2d'), mk = place === 'market', d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), n ? 20 : mk ? 7 : 12), A = { t: 1780, ms: mk ? +d : 1780, d, P: true, td: n ? 'night' : 'day', sk }; v.width = 160; v.height = 90;
    for (const k of ['far', 'air', 'mid', 'back', 'bg', 'live', 'fg', 'front']) if (s[k]) { const w = document.createElement('canvas'); w.width = 160; w.height = 90; s[k](w.getContext('2d'), pal, A); g.drawImage(w, 0, 0) }
  }
  c.getContext('2d').drawImage(OTA_PIC[id], 0, 0);
}
const OTA_PHONE = '<svg viewBox="0 0 22 26" shape-rendering="crispEdges" aria-hidden="true"><path fill="#6b351c" d="M4 1h3v1h1v1h6V2h1V1h3v1h1v2h1v20h-1v1h-1v1H4v-1H3v-1H2V4h1V2h1z"/><path fill="#ef9a6e" d="M4 3h2v1h1v1h8V4h1V3h2v20h-1v1H5v-1H4z"/><path fill="#d97b4c" d="M4 22h14v1h-1v1H5v-1H4z"/><path fill="#fff8ef" d="M5 7h12v13H5z"/><path fill="#cfe6f5" d="M5 7h12v3H5z"/><path fill="#b45428" d="M7 12h6v3H9v1H8v-1H7z"/><path fill="#497c5d" d="M10 16h6v3h-1v1h-1v-1h-4z"/><path fill="#fff" d="M8 13h1v1H8zM10 13h1v1h-1zM11 17h1v1h-1zM13 17h1v1h-1z"/><path fill="#fff8ef" d="M10 21h2v1h-2z"/></svg>';
const OTA_PAW = '<svg viewBox="0 0 10 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 1h1v2H2zM4 0h2v2H4zM7 1h1v2H7zM0 3h1v2H0zM9 3h1v2H9zM3 4h4v1h1v3H7v-1H3v1H2V5h1z"/></svg>';
const otaHeart = n => `<span class="ota-hb" aria-label="คุยจบแล้ว ${n} เรื่อง"><svg viewBox="0 0 9 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="#e4677f" d="M1 1h2v1h1v1h1V2h1V1h2v1h1v2H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V2h1z"/></svg>${n}</span>`;
const otaAv = (id, small) => `<span class="ota-av${small ? ' ota-s' : ''}" style="background:${OTA_FACE[id].bg}"><canvas data-ota="${id}" aria-hidden="true"></canvas></span>`;
// วาดผืนที่เพิ่งใส่ลงหน้า: หน้าเพื่อน · รูปอาหาร · รูปสถานที่ (เคยวาดแล้ววันนี้ = ทันที · ยังไม่เคย = เฟรมละรูป มือถือเลื่อนขึ้นไม่ค้าง)
function otaDraw(root) {
  root.querySelectorAll('canvas[data-ota]').forEach(c => otaFace(c, c.dataset.ota)); root.querySelectorAll('.ota-food').forEach(foodDraw);
  const L = [...root.querySelectorAll('canvas[data-otapic]')].filter(c => { c.width = 160; c.height = 90; if (!OTA_PIC[c.dataset.otapic + dstr(new Date())]) return true; otaPhoto(c, c.dataset.otapic); return false });
  const next = () => { const c = L.shift(); if (!c) return; if (c.isConnected) otaPhoto(c, c.dataset.otapic); requestAnimationFrame(next) }; if (L.length) requestAnimationFrame(next);
}
