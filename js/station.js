// สถานีรถไฟ ねこまち · แตะของในฉาก (กรอบ SPOTS.station ใน js/pixelcat.js · ปุ่ม ? ใน js/place.js)
// ข้าวกล่อง = ตู้กดตั๋วอาหาร 食券機 (หน้าตาเหมือนตู้จริง): กดปุ่มใต้รูปเมนู → หัก Energy → ตั๋วออกที่ช่องตั๋ว (M.staTk = {k, t} รอรับ) → แตะตั๋ว → อาหารเข้าตู้กับข้าว
// ราคาในสถานี = FOOD ช่อง me (ถูกกว่าร้านออนไลน์เพราะไม่มีค่าส่ง) · ตู้ตั๋วโตเกียว (เที่ยวไปกลับในวัน js/trip.js) · โอซาก้า "เร็วๆ นี้" · ตราประทับฟรีวันละครั้ง M.stamps = [วันที่] ลายตามฤดูของวันที่ปั๊ม
const STA_MENU=['onigiri','tamago','udon','sushi']; // ลำดับบนตู้ตามที่เจ้าของเลือก (ข้าวปั้นปลา ไข่ม้วน อุด้งร้อน ซูชิ)
const staBen=()=>STA_MENU.map(k=>FOOD.find(f=>f.k===k&&f.map==='station')).filter(Boolean);
const staView=h=>shOpen(h+'<div class="btns"><button class="sec" data-testid="sta-close" data-x="1">ปิด</button></div>',{tid:'station'});
function staSpot(id){({ben:staBenView,tix:staTixView,stamp:staStampView})[id]()}
SPOT_UI.station={pre:'sta',lab:{ben:'ข้าวกล่อง えきべん',tix:'ตู้ตั๋ว',stamp:'ตราประทับ'},go:staSpot,tip:'แตะของในสถานีได้เลย · แตะ ? เพื่อดูชื่อ',hint:'ดูว่าแตะอะไรในสถานีได้บ้าง'};
// ---------- ตู้กดตั๋วอาหาร ----------
const staHM=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function staTicket(tk){const f=FOOD.find(x=>x.k===tk.k);
 return `<button class="sta-ticket" data-testid="sta-ticket" onclick="staTake()"><span class="sta-tkh" lang="ja">しょっけん</span><b>${f.n}</b><span lang="ja">${f.mjp}</span><span>${f.me} Energy</span><span class="sta-tkf" lang="ja">ねこまち えき · ${staHM(tk.t)}</span><span class="sta-cap">แตะตั๋วเพื่อรับอาหาร</span></button>`}
function staBenView(){const p=M.pet,tk=M.staTk,food=p.food||{};
 staView(`<h2>ตู้กดตั๋วอาหาร <span class="st" lang="ja">しょっけんき</span></h2><p class="st">กดปุ่มใต้รูปเมนู ตั๋วออกที่ช่องด้านล่าง แตะตั๋วเพื่อรับอาหารเข้าตู้กับข้าว</p>
<div class="sta-mach"><div class="sta-sign" lang="ja">しょっけん</div>
<div class="sta-menu">${staBen().map(f=>{const why=tk?'รอรับตั๋ว':(food[f.k]||0)>=FMAX?'ตู้เต็ม':p.energy<f.me?'Energy ไม่พอ':'';
  return `<button class="sta-key" data-testid="sta-key-${f.k}" ${why?'disabled':''} onclick="staPress('${f.k}')" aria-label="${f.n} ${f.me} Energy${why?' · '+why:''}"><span class="sta-photo">${foodImg(f,'sta-fimg')}<i class="sta-shine" aria-hidden="true"></i></span><span class="sta-plate"><b>${f.n}</b><span lang="ja">${f.mjp}</span></span><span class="sta-pbar"><span class="sta-price"><b data-testid="sta-price">${f.me}</b>${icx('bolt',12)}</span><span class="sta-led${why?'':' on'}" aria-hidden="true"></span></span>${why?`<span class="sta-why">${why}</span>`:''}</button>`}).join('')}</div>
<div class="sta-base"><div class="sta-pay"><span class="sta-cap">Energy ที่มี</span><b class="sta-lcd" data-testid="sta-lcd">${p.energy}</b></div><div class="sta-coin" aria-hidden="true"><i></i><span lang="ja">おつり</span></div></div>
<div class="sta-slot">${tk?staTicket(tk):'<span class="sta-cap">ช่องรับตั๋ว</span>'}</div></div>`)}
function staPress(k){const p=M.pet,f=FOOD.find(x=>x.k===k);if(M.staTk||!f||p.energy<f.me||((p.food||{})[k]||0)>=FMAX)return;p.energy-=f.me;M.staTk={k,t:Date.now()};saveM();staBenView()}
function staTake(){const t=M.staTk;if(!t)return;const p=M.pet,f=FOOD.find(x=>x.k===t.k);p.food=p.food||{};p.food[t.k]=(p.food[t.k]||0)+1;delete M.staTk;saveM();staBenView();toast(IC.rice+' ได้'+f.n+'แล้ว · เข้าตู้กับข้าว')}
// ---------- ตู้ขายตั๋ว: เที่ยวไปกลับในวัน (js/trip.js · TRIPS) ----------
function staTixView(){const n=(M.pcs||[]).length,to=TRIPS.find(t=>!tripWhy(t));if(to)PixelCat.ahead(to.id);
 staView(`<h2>ตู้ขายตั๋ว <span class="st" lang="ja">きっぷ</span></h2><p class="st">รถไฟไปเที่ยวเมืองใหญ่ ไปกลับในวัน · จ่าย Energy ทุกเที่ยว · กลับบ้านเองตอนเที่ยงคืน</p>
<div class="sta-tix">${TRIPS.map(t=>{const why=tripWhy(t);return `<button data-testid="sta-dest-${t.id}" ${why?'disabled':''} onclick="tripGo('${t.id}')"><b lang="ja">${t.kana}</b><span>${t.n}</span><span class="sta-tpr">${t.price} ${icx('bolt',12)}</span>${why?`<span class="sta-soon">${why}</span>`:''}</button>`}).join('')}</div>
<div class="btns"><button class="sec" onclick="tripBook()">${icx('mail',16)} สมุดเที่ยว · ${n} ใบ</button></div>`)}
// ---------- ตราประทับสถานี ----------
const staSea=d=>PixelCat.seasonOf(new Date(d+'T12:00').getTime());
const STA_SEAN={spring:'ซากุระ',summer:'ทะเล',autumn:'ใบไม้แดง',winter:'หิมะ'};
const staStampSvg=d=>`<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="29" class="sta-sto"/><circle cx="32" cy="32" r="24" class="sta-sti"/><path d="M18 36h28v8H18z" class="sta-stf"/><circle cx="23" cy="46" r="2.6" class="sta-stf"/><circle cx="41" cy="46" r="2.6" class="sta-stf"/><path d="M22 36l4-10h12l4 10M27 24l2-4 2 4M33 24l2-4 2 4" class="sta-stl"/><text x="32" y="16" font-size="7" text-anchor="middle" class="sta-stt">ねこまち</text><text x="32" y="58" font-size="6" text-anchor="middle" class="sta-stt">${d.slice(5).replace('-','.')}</text></svg>`;
function staStampView(){const all=M.stamps||[],today=dstr(new Date()),done=all.includes(today),se=staSea(today);
 staView(`<h2>ตราประทับสถานี <span class="st" lang="ja">えきスタンプ</span></h2><p class="st">ปั๊มฟรีวันละครั้ง · ลายเปลี่ยนตามฤดู (ตอนนี้ลาย${STA_SEAN[se]})</p>
<div class="sta-book" data-testid="sta-book">${all.map(d=>`<span class="sta-sea-${staSea(d)}" data-date="${d}" data-season="${staSea(d)}">${staStampSvg(d)}</span>`).join('')}${done?'':'<span class="sta-empty">วันนี้</span>'}</div>
<p class="st" style="text-align:center">สะสมแล้ว ${all.length} ตรา</p>
<div class="btns"><button class="g" data-testid="sta-stamp-go" ${done?'disabled':''} onclick="staStampGo()">${done?'วันนี้ปั๊มแล้ว พรุ่งนี้มาใหม่':'ปั๊มตรา'}</button></div>`)}
function staStampGo(){const d=dstr(new Date());M.stamps=M.stamps||[];if(M.stamps.includes(d))return;M.stamps.push(d);saveM();staStampView()}
