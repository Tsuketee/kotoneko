// ร้านสะดวกซื้อในแมพ (コンビニ · v204): แตะของในฉาก 4 จุด (กรอบ SPOTS.konbini ใน js/pixelcat.js · ปุ่ม ? ใน js/place.js) แทนปุ่ม "เข้าร้าน" เดิม
// แบบที่เจ้าของเลือก 2026-12-02 (หน้าเทียบ https://claude.ai/artifact/PfitiB7cEXLuqSPf1QeyMX · "ใช้ได้" 2026-12-03 · ค่าทั้งหมดใน docs/PET_PIXEL.md หัวข้อ "ร้านสะดวกซื้อแตะของในฉาก")
//   ชั้นขนมแมว ชั้นข้าวปั้นแบบเปิด ตู้แช่ 2 บาน = แบบ ก ตู้ระยะใกล้ · แคชเชียร์และจ่ายเสร็จ = แบบ ค ตะกร้าบนเคาน์เตอร์ + ใบเสร็จชื่อญี่ปุ่น (ไทยตัวเล็กใต้ชื่อ · Nこ × ราคา)
//   ตะกร้ารวมทุกชั้น จ่ายที่แคชเชียร์ · ไปที่อื่นแล้วตะกร้าว่าง (SPOT_UI.konbini.leave) · ของบนชั้นชนิดละ 3 ชิ้น เติมทุกเช้า 6:00 (M.kbnS = {d: วันของร้าน, s: {ชนิด: ขายไป}})
// ของจริงในญี่ปุ่น (รายงาน "ข้อมูลสถานที่ญี่ปุ่น 5 แห่ง"): ลดราคาของใกล้หมดเวลาขายแบบเบาๆ 20–30% ตอนดึก ของยังปลอดภัย แค่ไม่สดเท่าเดิม · ถุงพลาสติกคิดเงิน (レジ袋 有料 ตั้งแต่ ก.ค. 2020)
// สินค้าอยู่ใน FOOD (js/koban.js) ช่อง src:'konbini' · ทุกชิ้นแมวกินได้ ไม่มีหอม/กระเทียม/ช็อกโกแลต/โมจิ
const KBN_BAG=1,KBN_STOCK=3,KBN_FLY=620,KBN_LIFT=.16;
const KBN_SHELF={snack:{n:'ชั้นขนมแมว',c:['snack'],note:'ของแห้ง ไม่มีลดราคา'},light:{n:'ชั้นข้าวปั้น',c:['light'],note:'ของสด · ดึก 22:00–05:00 บางชิ้นลดราคา'},cold:{n:'ตู้แช่',c:['sweet','frozen'],note:'มื้อหลักแช่แข็งให้พนักงานอุ่นได้ตอนจ่าย'}};
const KBN_DOOR={sweet:'ของหวาน',frozen:'แช่แข็ง (อุ่นได้)'};
const kbnNight=d=>d.getHours()>=22||d.getHours()<5;
// อัตราลดของแต่ละชิ้นคงที่ทั้งคืน: คำนวณจากวันที่ของคืนนั้น (หลังเที่ยงคืนนับเป็นคืนก่อน) + ชนิด · ไม่ใช่ของสด = ไม่ลด
function kbnDisc(f,d=new Date()){if(!f.fresh||!kbnNight(d))return 0;const s=dstr(new Date(d.getTime()-(d.getHours()<5?864e5:0)))+f.k;let x=7;for(const ch of s)x=(x*31+ch.charCodeAt(0))>>>0;return [0,20,30][x%3]}
const kbnPrice=f=>Math.ceil(f.e*(100-kbnDisc(f))/100);
let kbnCart={},kbnPend=0;
const kbnFood=k=>FOOD.find(f=>f.k===k);
const kbnTotal=()=>Object.entries(kbnCart).reduce((a,[k,n])=>a+kbnPrice(kbnFood(k))*n,0);
const kbnCount=()=>Object.values(kbnCart).reduce((a,n)=>a+n,0);
const kbnHave=k=>Object.entries(M.pet.food||{}).filter(([key])=>key.replace(/[~^]+$/,'')===k).reduce((a,[,n])=>a+n,0);
// วันของร้าน: เติมของ 6:00 (ก่อน 6 โมงยังเป็นวันก่อน)
const kbnDay=()=>dstr(new Date(Date.now()-6*36e5));
const kbnSold=()=>M.kbnS&&M.kbnS.d===kbnDay()?M.kbnS.s:{};
const kbnLeft=k=>Math.max(0,KBN_STOCK-(kbnSold()[k]||0)-(kbnCart[k]||0));
const kbnReduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
SPOT_UI.konbini={pre:'kbn',lab:{snack:'ชั้นขนมแมว',light:'ชั้นข้าวปั้น',cold:'ตู้แช่',reg:'แคชเชียร์'},go:kbnSpot,tip:'แตะชั้นวางหรือตู้แช่เพื่อหยิบของ · แตะแคชเชียร์เพื่อจ่าย · แตะ ? เพื่อดูชื่อ',hint:'ดูว่าแตะอะไรในร้านได้บ้าง',leave:()=>{kbnCart={};kbnPend=0}};
// เปิดหน้าใหม่ (ชั้นอื่น/แคชเชียร์) ระหว่างของยังลอย: เก็บของที่ลอยค้าง ตัวเลขตะกร้าเท่าของจริงทันที
const kbnFlyClear=()=>{document.querySelectorAll('.kbfly').forEach(e=>e.remove());kbnPend=0};
function kbnSpot(id){if(id==='reg')return kbnPay();kbnShelf(id)}
const KBN_BK='<svg viewBox="0 0 40 32" aria-hidden="true"><path class="kbbk2" d="M12 9V4h16v5"/><path class="kbbk1" d="M3 9h34l-3 21H6z"/><path class="kbbk3" d="M3 9h34v4H3z"/><path class="kbbk2" d="M11 16v10M16 16v10M20 16v10M24 16v10M29 16v10"/></svg>';
// ---------- หน้าชั้น/ตู้แช่ (แบบ ก): ของวาดตามจำนวนที่เหลือ · ชื่อไทยมุมซ้ายล่าง · ป้ายราคาชื่อญี่ปุ่น + ราคา ----------
function kbnCell(f,vert){const p=M.pet,r=kbnDisc(f),c=kbnPrice(f),n=kbnCart[f.k]||0,lf=kbnLeft(f.k),full=kbnHave(f.k)+n>=FMAX,poor=p.energy<kbnTotal()+c,why=!lf?'ขายหมด':full?'ตู้กับข้าวเต็ม':poor?'Energy ไม่พอ':'';
 return `<button class="kbcell${vert?' kbv':''}" data-testid="kbn-item-${f.k}" ${why?'disabled':''} onclick="kbnAdd('${f.k}',1,this)" aria-label="${f.n} ${c} Energy${r?' ลด '+r+'%':''} · เหลือ ${lf}${n?' · ในตะกร้า '+n:''}${why?' · '+why:''}">
<span class="kbart">${Array.from({length:lf},()=>foodImg(f,'kbfd')).join('')}${lf?'':'<span class="kbsold" lang="ja">売り切れ<small>ขายหมด</small></span>'}${r?`<span class="kbst">${r}%引</span>`:''}${n?`<span class="kbcnt">×${n}</span>`:''}<span class="kbth">${f.n}</span>${lf&&lf<KBN_STOCK?`<span class="kbleft">เหลือ ${lf}</span>`:''}</span>
<span class="kbtagw"><span class="kbtag"><span class="kbtag-n" lang="ja">${f.jp}</span><span class="kbpr">${r?`<s>${f.e}</s> `:''}${c}</span></span></span></button>`}
function kbnBar(){const tot=kbnTotal(),cart=Object.entries(kbnCart).map(([k,n])=>`<span class="kbchip" data-testid="kbn-cart-${k}">${kbnFood(k).n} ×${n}<button aria-label="เอา${kbnFood(k).n}ออก 1 ชิ้น คืนขึ้นชั้น" data-testid="kbn-cart-dec-${k}" onclick="kbnAdd('${k}',-1)">−</button></span>`).join('');
 return `<div class="kbbar" data-testid="kbn-basket"><div class="kbbt">รวม <b data-testid="kbn-total">${tot}</b> Energy<div class="kbchips">${cart}</div></div>
<span class="kbbk" data-testid="kbn-bkicon" role="img" aria-label="ตะกร้า ${kbnCount()} ชิ้น">${KBN_BK}<b class="kbbn" data-testid="kbn-count">${kbnCount()-kbnPend}</b></span><button class="g" data-testid="kbn-pay" ${kbnCount()?'':'disabled'} onclick="kbnPay()">ไปแคชเชียร์</button></div>`}
const kbnHead=(t,sub)=>`<div class="kbhead"><h2>${t}</h2><span class="kben">${icx('bolt',14,'hl-i')} ${M.pet.energy}</span><button class="kbx" data-testid="kbn-close" data-x="1" aria-label="ปิด">✕</button></div>${sub?`<p class="st">${sub}</p>`:''}`;
let kbnId='snack';
function kbnShelfHtml(id){const S=KBN_SHELF[id],night=kbnNight(new Date()),its=c=>FOOD.filter(f=>f.src==='konbini'&&f.c===c);
 let body;
 if(id==='cold')body=`<div class="kbcold">${S.c.map(c=>`<div class="kbdoor" data-testid="kbn-door-${c}"><span class="kbdoor-h">${KBN_DOOR[c]}</span>${its(c).map(f=>kbnCell(f,1)).join('')}</div>`).join('')}</div>`;
 else{const L=its(S.c[0]),rows=[];for(let i=0;i<L.length;i+=3)rows.push(L.slice(i,i+3));body=`<div class="kbshelf kbs-${id}">${rows.map(r=>`<div class="kbrow">${r.map(f=>kbnCell(f)).join('')}${'<span class="kbcell kbemp" aria-hidden="true"><span class="kbart"></span><span class="kbtagw"></span></span>'.repeat(3-r.length)}</div>`).join('')}</div>`}
 return kbnHead(S.n,`${S.note} · แตะของเพื่อหยิบใส่ตะกร้า · ของเติมทุกเช้า 6:00`)+(night&&id!=='snack'?'<p class="kbnight">ช่วงดึก 22:00–05:00 ของสดบางชิ้นติดป้ายลดราคา (値引き) แต่ไม่สดเท่าเดิม ความสนิทที่ได้ลดลงนิดหน่อย</p>':'')+body+kbnBar()}
// วาดใหม่ในหน้าต่างเดิม (ไม่ปิดเปิด) ตำแหน่งเลื่อนจึงไม่กระโดด
function kbnDraw(){const d=document.querySelector('[data-testid="kbn-sheet"]');if(!d)return;const y=d.scrollTop,g=d.querySelector('.shgrab');d.innerHTML=kbnShelfHtml(kbnId);if(g)d.prepend(g);shDraw(d);d.scrollTop=y}
function kbnShelf(id){kbnId=id;kbnFlyClear();const o=shOpen(kbnShelfHtml(id),{sheet:1,tid:'kbn-sheet'});o.querySelector('.cdl').classList.add('kbsheet')}
function kbnAdd(k,d=1,btn){const f=kbnFood(k),n=(kbnCart[k]||0)+d;if(d>0&&(!kbnLeft(k)||M.pet.energy<kbnTotal()+kbnPrice(f)||kbnHave(k)+n>FMAX))return;
 const src=d>0&&btn?[...btn.querySelectorAll('canvas[data-food]')].pop():null,from=src&&src.getBoundingClientRect();
 if(n>0)kbnCart[k]=n;else delete kbnCart[k];if(d>0&&from&&!kbnReduce())kbnPend++;kbnPend=Math.min(kbnPend,kbnCount());kbnDraw();if(d>0&&from&&!kbnReduce())kbnFly(f,from)}
// ของลอยลงตะกร้า 620 ms (สูตรจากต้นแบบรอบสอง): ยก 16% แรก (ขึ้น 14 px ขยาย 1.12 เอียง −6° ease-out ยกกำลังสาม) แล้วลอยโค้ง Bézier กำลังสองไปกลางไอคอนตะกร้า
// จุดควบคุม x กึ่งกลาง y = min(y เริ่ม, y ตะกร้า) − 80 · ease-in-out ยกกำลังสาม · ขนาด 1.12 → 0.5 · เอียง −6° → 12° · 15% ท้ายจางเหลือ 0.3 · ขยับด้วย translate3d อย่างเดียว
function kbnFlyAt(a,b,t){if(t<KBN_LIFT){const u=t/KBN_LIFT,e=1-(1-u)**3;return{x:a.x,y:a.y-14*e,s:1+.12*e,r:-6*e,o:1}}
 const u=Math.min(1,(t-KBN_LIFT)/(1-KBN_LIFT)),e=u<.5?4*u*u*u:1-(-2*u+2)**3/2,x0=a.x,y0=a.y-14,cx=(x0+b.x)/2,cy=Math.min(y0,b.y)-80;
 return{x:(1-e)**2*x0+2*(1-e)*e*cx+e*e*b.x,y:(1-e)**2*y0+2*(1-e)*e*cy+e*e*b.y,s:1.12-.62*e,r:-6+18*e,o:e>.85?1-(e-.85)/.15*.7:1}}
function kbnFly(f,from){const bk=document.querySelector('[data-testid="kbn-bkicon"]');if(!bk){kbnPend=Math.max(0,kbnPend-1);return}
 const b=bk.getBoundingClientRect(),A={x:from.left+from.width/2,y:from.top+from.height/2},B={x:b.left+b.width/2,y:b.top+b.height/2},sz=from.width;
 const g=document.createElement('canvas');g.width=g.height=32;g.className='kbfly';g.dataset.testid='kbn-fly';g.dataset.food=f.k;g.setAttribute('aria-hidden','true');g.style.width=g.style.height=sz+'px';foodDraw(g);document.body.appendChild(g);
 const t0=performance.now(),put=t=>{const q=kbnFlyAt(A,B,t);g.style.opacity=String(q.o);g.style.transform=`translate3d(${q.x-sz/2}px,${q.y-sz/2}px,0) scale(${q.s}) rotate(${q.r}deg)`};
 put(0);const step=now=>{if(!g.isConnected)return;const t=Math.min(1,(now-t0)/KBN_FLY);put(t);if(t<1)requestAnimationFrame(step)};requestAnimationFrame(step);
 setTimeout(()=>{if(!g.isConnected)return;g.remove();kbnPend=Math.max(0,kbnPend-1);const e=document.querySelector('[data-testid="kbn-bkicon"]');if(!e)return;e.querySelector('.kbbn').textContent=String(kbnCount()-kbnPend);e.classList.remove('bump');void e.getBoundingClientRect();e.classList.add('bump')},KBN_FLY)}
// ---------- แคชเชียร์ (แบบ ค): ตะกร้าบนเคาน์เตอร์ + ใบเสร็จ · อุ่นไหม (มีของอุ่นได้) → รับถุงไหม → จ่าย ----------
let kbnWarm=false;
const kbnLines=(warm)=>Object.entries(kbnCart).map(([k,n])=>{const f=kbnFood(k),r=kbnDisc(f),c=kbnPrice(f);return{k,n,f,c,r,w:warm&&f.warm}});
function kbnRcHtml(L,{bag,left}={}){const sum=L.reduce((a,l)=>a+l.c*l.n,0)+(bag?KBN_BAG:0);
 return `<div class="kbrc" data-testid="kbn-receipt"><div class="kbrc-h" lang="ja">ねこまち&#12288;コンビニ</div>${L.map(l=>`<div class="kbrl" data-testid="kbn-rc-${l.k}"><span><span lang="ja">${l.f.jp}</span><small>${l.f.n}${l.w?' · อุ่นแล้ว':''}${l.r?' · ลด '+l.r+'%':''}</small>${l.n>1?`<span class="kbqty" lang="ja">${l.n}こ × ${l.c}</span>`:''}</span><b>${l.c*l.n}</b></div>`).join('')}
${bag?`<div class="kbrl"><span><span lang="ja">レジぶくろ</span><small>ถุง</small></span><b>${KBN_BAG}</b></div>`:''}<div class="kbrl kbrt"><span><span lang="ja">ごうけい</span> <small>รวม</small></span><b>${sum} E</b></div>${left!=null?`<div class="kbrl"><span><span lang="ja">のこり</span> <small>คงเหลือ</small></span><b>${left} E</b></div>`:''}</div>`}
const kbnRegHead=()=>kbnHead(`แคชเชียร์ <span class="kbjp" lang="ja">レジ</span>`);
const kbnBub=(jp,th)=>`<div class="kbbub"><span class="kbclerk" lang="ja">${jp}</span><span class="st">${th}</span></div>`;
function kbnAsk(jp,th,yes,no){const L=kbnLines(false);
 shOpen(kbnRegHead()+`<div class="kbregw">${kbnBub(jp,th)}<div class="kbregg"><div><div class="kbctr" data-testid="kbn-counter">${L.flatMap(l=>Array.from({length:l.n},()=>foodImg(l.f,'kbfd'))).join('')}</div><p class="st">ตะกร้าบนเคาน์เตอร์ ${kbnCount()} ชิ้น</p></div>${kbnRcHtml(L)}</div></div>
<div class="btns"><button class="sec" data-testid="kbn-no" lang="ja" onclick="${no}">いいえ</button><button class="g" data-testid="kbn-yes" lang="ja" onclick="${yes}">はい</button></div>`,{sheet:1,tid:'kbn-register'}).querySelector('.cdl').classList.add('kbsheet')}
function kbnPay(){kbnFlyClear();if(!kbnCount())return shOpen(kbnRegHead()+`<div class="kbregw">${kbnBub('いらっしゃいませ！','ยินดีต้อนรับค่ะ · ตะกร้ายังว่าง แตะชั้นวางหรือตู้แช่เพื่อหยิบของก่อนนะ')}</div>`,{sheet:1,tid:'kbn-register'}).querySelector('.cdl').classList.add('kbsheet');
 kbnWarm=false;if(Object.keys(kbnCart).some(k=>kbnFood(k).warm))return kbnAsk('あたためますか？','อุ่นให้ไหมคะ (อาหารแช่แข็ง/ข้าวกล่อง · อุ่นแล้วความสนิท +2)','kbnWarm=true;kbnBagAsk()','kbnBagAsk()');kbnBagAsk()}
function kbnBagAsk(){const p=M.pet,can=p.energy>=kbnTotal()+KBN_BAG;kbnAsk('ふくろは いりますか？','รับถุงไหมคะ (ถุงละ '+KBN_BAG+' Energy)',can?'kbnDone(true)':'kbnDone(false)','kbnDone(false)')}
function kbnDone(bag){const p=M.pet,L=kbnLines(kbnWarm),day=kbnDay(),sold={...kbnSold()};p.food=p.food||{};let spent=0,got=0;
 for(const l of L){const key=l.k+(l.r?'~':'')+(l.w?'^':'');let i=0;for(;i<l.n;i++){if(p.energy<l.c)break;p.energy-=l.c;spent+=l.c;p.food[key]=(p.food[key]||0)+1;got++;sold[l.k]=(sold[l.k]||0)+1}l.n=i}
 const paid=L.filter(l=>l.n),bg=bag&&p.energy>=KBN_BAG;if(bg){p.energy-=KBN_BAG;spent+=KBN_BAG}
 M.kbnS={d:day,s:sold};kbnCart={};kbnPend=0;saveM();render();
 shOpen(kbnRegHead()+`<div class="kbregw">${kbnBub('ありがとうございました！',`ขอบคุณค่ะ · ได้ ${got} ชิ้น ใช้ ${spent} Energy เก็บเข้าตู้กับข้าวแล้ว`)}${kbnRcHtml(paid,{bag:bg,left:p.energy})}</div><div class="btns"><button class="g" data-x="1" data-testid="kbn-done">ปิด</button></div>`,{sheet:1,tid:'kbn-register'}).querySelector('.cdl').classList.add('kbsheet')}
