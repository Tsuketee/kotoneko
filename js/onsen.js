// ออนเซ็นบนเขา 温泉 (เจ้าของเลือกแบบ ข 2026-12-01 · หน้าเทียบ https://claude.ai/artifact/WVb4Sj2jZcZx11EYFfFT3r · คำตัดสินใน docs/PET_PIXEL.md)
// แตะของในฉาก (กรอบ SPOTS.onsen ใน js/pixelcat.js · ปุ่ม ? ใน js/place.js): มุมสัตว์เลี้ยง · ตู้นมขวด · แผงย่างดังโงะ · บ่อแช่เท้า (ฟรี ไม่ช่วยทำความสะอาด)
// ความสกปรก: M.pet.cl = เวลาทำความสะอาดล่าสุด · เต็มใน ONS_DAYS วัน · เริ่มนับหลังปลดล็อกออนเซ็น · เฉพาะแมว · ไม่ลงโทษ (ความสนิท/ความหิวไม่เปลี่ยน)
// ทำความสะอาด (แบบ ข ลงมือเอง): สกปรกถึง ONS_MIN (เห็นฝุ่น) แล้วจ่าย ONS_FEE โคบัง → ลากแปรงบนตัวแมวปัดฝุ่นออกทีละจุด → แตะผ้าอุ่น → เงางาม สนิท +ONS_BOND
// จ่ายแล้วยังไม่เสร็จเก็บใน M.onsP = {t เวลาจ่าย, n จำนวนจุดฝุ่น, g เลขจุดที่ปัดแล้ว} ปิดกลางทางกลับมาแปรงต่อได้ไม่ต้องจ่ายซ้ำ
// นมอุ่นๆ/ดังโงะ: ราคาในแมพ = FOOD ช่อง me (js/koban.js) ออกจากหมวดของเดิมในร้านออนไลน์เมื่อปลดล็อกออนเซ็น (kbMapOpen)
const ONS_FEE=20,ONS_BOND=5,ONS_DAYS=3,ONS_MIN=50;
const ONS_SHOP=['milk','dango'];
const onsOn=()=>!!(M.pet&&M.pet.name&&(M.pet.sp||0)===0&&plState().got.includes('onsen'));
function onsDirt(){if(!onsOn())return null;const p=M.pet;if(p.cl==null){p.cl=Date.now();saveM()}return Math.max(0,Math.min(100,Math.round((Date.now()-p.cl)/(ONS_DAYS*864e5)*100)))}
const onsDustN=d=>d==null||d<ONS_MIN?0:Math.round(5+(d-ONS_MIN)/(100-ONS_MIN)*9);
const onsDirtN=d=>d>=75?'มอมแมม':d>=ONS_MIN?'เริ่มมีฝุ่น':d>=20?'สะอาดดี':'เงางาม';
const onsMeter=d=>`<div class="onsbar" role="progressbar" aria-label="ความสะอาด" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${100-d}"><i style="width:${100-d}%"></i></div>`;
SPOT_UI.onsen={pre:'ons',lab:{pet:'มุมสัตว์เลี้ยง',milk:'ตู้นมขวด',dango:'ดังโงะ',foot:'บ่อแช่เท้า',tix:'ตู้ขายตั๋ว'},go:onsSpot,tip:'แตะของในออนเซ็นได้เลย · แตะ ? เพื่อดูชื่อ',hint:'ดูว่าแตะอะไรในออนเซ็นได้บ้าง'};
function onsSpot(id){({pet:onsPet,tix:onsPet,milk:()=>onsShop('milk'),dango:()=>onsShop('dango'),foot:onsFoot})[id]()}
const onsView=h=>{shOpen(h+'<div class="btns"><button class="sec" data-testid="ons-close" data-x="1">ปิด</button></div>',{tid:'onsen'});onsDraw()};
// ---------- มุมสัตว์เลี้ยง ----------
let onsPtsAll=[];
const onsGone=()=>new Set(M.onsP?M.onsP.g:[]);
function onsDraw(){const c=document.querySelector('.onscat');if(!c||!M.pet)return;const P=M.onsP;onsPtsAll=PixelCat.portrait(c,{coat:M.pet.coat,acc:M.pet.acc,dust:P?P.n:(c.dataset.done?0:onsDustN(onsDirt())),gone:onsGone()});
 const left=document.querySelector('[data-testid="ons-left"]'),nx=document.querySelector('[data-testid="ons-next"]'),n=onsPts().length;if(left)left.textContent=n?`ฝุ่นเหลือ ${n} จุด`:'ปัดฝุ่นหมดแล้ว';if(nx)nx.disabled=n>0}
// จุดฝุ่นที่ยังเหลือบนแมวตัวใหญ่ (พิกัดบนตาราง 48×48)
function onsPts(){const g=onsGone();return onsPtsAll.filter((_,i)=>!g.has(i))}
const onsCat=(extra='')=>`<div class="onsstage${extra}"><canvas class="onscat" data-testid="ons-cat" width="48" height="48" role="img" aria-label="${M.pet.name}"></canvas></div>`;
function onsPet(){if(M.onsP)return onsBrushView();const d=onsDirt(),bal=kbBal(),miss=ONS_FEE-bal,why=d==null?'ใช้ได้เฉพาะแมว':d<ONS_MIN?'ยังสะอาดอยู่ ไว้เห็นฝุ่นบนขนค่อยมานะ':miss>0?`โคบังไม่พอ ขาดอีก ${miss}`:'';
 onsView(`<h2>มุมสัตว์เลี้ยง <span class="st" lang="ja">ペットコーナー</span></h2><p class="st">แปรงขนให้${M.pet.name}เองแล้วห่อผ้าอุ่น · แมวไม่ลงบ่อร้อน</p>${onsCat()}
${d==null?'':`<div class="onsmeter"><div class="st">ความสะอาด ${onsDirtN(d)} · ${100-d}/100</div>${onsMeter(d)}</div>`}
<ol class="onssteps"><li>ลากแปรงบนตัว ปัดฝุ่นออกให้หมด</li><li>แตะผ้าอุ่นห่อตัว</li></ol>
<div class="btns"><button class="g" data-testid="ons-pay" ${why?'disabled':''} onclick="onsPay()">${icx('koban',16)} ใช้มุมสัตว์เลี้ยง ${ONS_FEE} โคบัง</button></div>
<p class="st onsnote">${why||`มีโคบัง ${bal} · เสร็จแล้วสนิท +${ONS_BOND}`}</p>`)}
function onsPay(){const d=onsDirt();if(M.onsP||d==null||d<ONS_MIN||kbBal()<ONS_FEE)return;const now=Date.now();kbL().push(['onsen:'+now,-ONS_FEE,now,'ทำความสะอาดที่ออนเซ็น']);M.onsP={t:now,n:onsDustN(d),g:[]};saveM();onsBrushView()}
function onsBrushView(){onsView(`<h2>แปรงขน</h2><p class="st">ลากแปรงบนตัว${M.pet.name} ปัดฝุ่นออกให้หมด</p>${onsCat(' onsbrush')}<p class="st onsnote" data-testid="ons-left"></p>
<div class="btns"><button class="g" data-testid="ons-next" disabled onclick="onsTowelView()">ต่อไป: ผ้าอุ่น</button></div>`);
 const c=document.querySelector('.onscat');if(!c)return;const hit=e=>{const P=M.onsP;if(!P)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*48,y=(e.clientY-r.top)/r.height*48;let ch=false;
  onsPtsAll.forEach(([px,py],i)=>{if(!P.g.includes(i)&&Math.abs(px+.5-x)<3&&Math.abs(py+.5-y)<3){P.g.push(i);ch=true}});if(ch){saveM();onsDraw()}};
 c.addEventListener('pointerdown',e=>{c.setPointerCapture&&c.setPointerCapture(e.pointerId);hit(e)});c.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType!=='mouse')hit(e)})}
function onsTowelView(){if(!M.onsP||onsPts().length)return;onsView(`<h2>ผ้าอุ่น</h2><p class="st">แตะผ้าเพื่อห่อตัว${M.pet.name} อุ่นสบาย</p>${onsCat()}<div class="btns"><button class="g onstowel" data-testid="ons-towel" onclick="onsTowel()">ห่อผ้าอุ่น</button></div>`)}
function onsTowel(){if(!M.onsP)return;delete M.onsP;M.pet.cl=Date.now();pbond(ONS_BOND);saveM();render();
 onsView(`<h2>เงางามแล้ว!</h2><div class="onsstage onsdone" data-testid="ons-done"><canvas class="onscat" data-testid="ons-cat" data-done="1" width="48" height="48" role="img" aria-label="${M.pet.name}"></canvas><span class="onswrap" aria-hidden="true"></span></div>
<p class="onsmsg">${M.pet.name}ขนนุ่มหอม · ความสนิท +${ONS_BOND}<br><span class="st">ความสะอาด 100/100</span></p>`)}
// ---------- ตู้นมขวด · แผงย่างดังโงะ ----------
const onsFood=k=>FOOD.find(f=>f.k===k&&f.map==='onsen');
const onsWhy=f=>{const p=M.pet;return((p.food||{})[f.k]||0)>=FMAX?'ตู้เต็ม':p.energy<f.me?'Energy ไม่พอ':''};
function onsShop(k){const f=onsFood(k),why=onsWhy(f),milk=k==='milk';
 const art=milk?`<div class="onsfridge"><div class="onsfsign" lang="ja">ぎゅうにゅう</div><div class="onsglass">${'<i></i>'.repeat(8)}</div></div>`:`<div class="onsgrill"><span class="onscoal"></span>${[0,1,2].map(i=>`<span class="onsstick" style="left:${24+i*30}%"><i></i><i></i><i></i></span>`).join('')}</div>`;
 onsView(`<h2>${milk?'ตู้นมขวด':'แผงย่างดังโงะ'} <span class="st" lang="ja">${f.mjp}</span></h2><p class="st">${milk?'ดื่มหลังแช่ออนเซ็นแบบญี่ปุ่น · นมอุ่นๆ':'ย่างบนเตาถ่านใต้ร่มแดง'} · ราคาบนเขา ถูกกว่าร้านออนไลน์</p>${art}
<div class="onsrow"><button class="onsbuy" data-testid="ons-buy-${k}" ${why?'disabled':''} onclick="onsBuy('${k}')">${foodImg(f,'onsfimg')}<b>${f.n}</b><span lang="ja">${f.mjp}</span><span class="onspr"><b data-testid="ons-price">${f.me}</b> ${icx('bolt',12)}</span>${why?`<span class="onswhy">${why}</span>`:''}</button></div>
<p class="st onsnote">Energy ที่มี ${M.pet.energy} · ในตู้กับข้าว ${(M.pet.food||{})[k]||0} ชิ้น</p>`);shDraw()}
function onsBuy(k){const p=M.pet,f=onsFood(k);if(!f||onsWhy(f))return;p.energy-=f.me;p.food=p.food||{};p.food[k]=(p.food[k]||0)+1;saveM();onsShop(k);toast(IC.rice+' ได้'+f.n+'แล้ว · เข้าตู้กับข้าว')}
// ---------- บ่อแช่เท้า (ฟรี) ----------
// บ่อแช่เท้า (v205 เจ้าของเลือก 2026-12-04): ไม่มีหน้าต่าง แมวเดินไปนั่งข้างบ่อ (PixelCat.footGo) · บรรทัดใต้ฉากบอกว่าฟรีและไม่ช่วยทำความสะอาด
function onsFoot(){PixelCat.footGo();const t=document.querySelector('.sctip');if(t){t.dataset.testid='ons-foot-note';t.textContent='บ่อแช่เท้าฟรี ไม่ช่วยทำความสะอาด · อยากให้ขนเงางามไปที่มุมสัตว์เลี้ยง'}}
