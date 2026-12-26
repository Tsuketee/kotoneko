// ร้านออนไลน์ ネット通販 (tab shop): หน้าเว็บย้อนยุคในจอคอมพิวเตอร์ในห้องแมว
// ตะกร้า → เลือกการส่ง → จ่ายตอนสั่ง → รอส่งตามเวลาจริง → ถึงแล้วกล่องพัสดุโผล่ในฉากห้อง (PixelCat.parcel) และปุ่มเปิดกล่องบนการ์ดหน้าแรก → ได้ของ
// สกุลตามชนิดของ: อาหาร = Energy · ของอื่น = โคบัง (สมุดโคบังคีย์ buy:<รหัส> จ่ายตอนสั่ง จึงนับว่ามีแล้ว แต่ใส่ได้หลังเปิดกล่อง) · ห้ามมีราคาเงินจริง
// คำสั่งซื้อ M.ord = [{id, it:{รหัส: จำนวน}, sh:'std'|'exp', at, eta}] เปิดกล่องแล้วลบออก · รหัสที่มี ':' = ของใน KBI · ไม่มี = ชนิดอาหารใน FOOD
const NS_SHIP={std:{n:'ส่งปกติ',h:4,kb:0,en:0},exp:{n:'ส่งด่วน',h:1,kb:20,en:10}};
const NS_CATS=[['toy','ของเล่น'],['home','ของแต่งบ้าน'],['acc','เครื่องประดับ'],['ffood','อาหารต่างประเทศ'],['old','ของเดิม']],NS_CAT_ONLY=['toy','home','acc'],nsTabOk=c=>c==='old'?nsItems(c).length>0:!NS_CAT_ONLY.includes(c)||kbCat(); // ปลดล็อกแมพครบ หมวดของเดิมไม่มีของแล้ว = ซ่อนหมวด
const nsMv=at=>`ย้ายไป${PLACES.find(q=>q.id===at).n}เมื่อปลดล็อก`;
let nsCat='ffood',nsView='list',nsCart={},nsShip='std',nsTimer=0,nsPg=0,nsPer=0; // nsPg หน้าที่ดูอยู่ · nsPer จำนวนชิ้นต่อหน้า (วัดจากพื้นที่จริง nsFit · 0 = ยังไม่วัด)
const nsOrd=()=>Array.isArray(M.ord)?M.ord:(M.ord=[]);
const nsIsFood=id=>!id.includes(':');
const nsFood=k=>FOOD.find(f=>f.k===k);
const nsTransit=id=>nsOrd().some(o=>o.it[id]);
const nsDue=o=>o.eta<=Date.now();
const nsArrived=()=>nsOrd().filter(nsDue);
const nsN=()=>Object.values(nsCart).reduce((a,n)=>a+n,0);
const hhmm=ms=>{const d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const nsLeft=ms=>{const m=Math.max(0,Math.ceil((ms-Date.now())/6e4));return m>=60?`${Math.floor(m/60)} ชม. ${m%60} นาที`:`${m} นาที`};
// ของในหมวด: ของเดิม = ลายขน (ย้ายไปศาลเจ้า) + อาหารญี่ปุ่น 8 เมนู (ย้ายไปแมพ) · ลายขน เครื่องประดับ ของเล่น ของแต่งบ้าน มีเฉพาะแมว (NS_CAT_ONLY)
function nsItems(c){const cat=kbCat();
 if(NS_CAT_ONLY.includes(c)&&!cat)return[];
 if(c==='toy')return KBI.filter(x=>x.t==='toy');
 if(c==='home')return KBI.filter(x=>x.t==='room');
 if(c==='acc')return KBI.filter(x=>x.t==='acc'&&(!x.src||x.src==='season'&&x.sea===PixelCat.season()));
 if(c==='ffood')return FOOD.filter(f=>f.src==='net');
 return [...(cat&&!kbShrine()?KBI.filter(x=>x.t==='coat'):[]),...FOOD.filter(f=>!f.src&&!(f.map&&kbMapOpen(f.map)))]}
// ยอดรวมแยกสกุล · ค่าส่งด่วนจ่ายสกุลเดียวกับของในกล่อง (มีอาหาร +Energy · มีของอื่น +โคบัง)
function nsSum(sh=nsShip){let kb=0,en=0;for(const[id,n]of Object.entries(nsCart)){if(nsIsFood(id))en+=nsFood(id).e*n;else kb+=kbItem(id).p*n}
 const s=NS_SHIP[sh];return{kb:kb?kb+s.kb:0,en:en?en+s.en:0}}
// ตู้กับข้าวชนิดละไม่เกิน FMAX นับของในตู้ + กำลังส่ง + ในตะกร้า
const nsRoom=k=>FMAX-((M.pet.food||{})[k]||0)-nsOrd().reduce((a,o)=>a+(o.it[k]||0),0)-(nsCart[k]||0);
// สถานะของ KBI ในร้าน: soon goal ship (จ่ายแล้วรอส่ง) on own cart buy
function nsState(it){if(it.soon)return'soon';if(kbOwns(it.id)){if(nsTransit(it.id))return'ship';const p=M.pet;return(it.t==='coat'?(p.coat||'cream')===it.k:it.t==='acc'&&accList(p.acc).includes(it.k))?'on':'own'}if(it.goal)return'goal';return nsCart[it.id]?'cart':'buy'}
const NS_TRUCK=`<svg viewBox="0 0 44 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="0" y="2" width="28" height="16" class="nst1"/><rect x="28" y="8" width="12" height="10" class="nst2"/><rect x="31" y="10" width="6" height="4" class="nst3"/><rect x="4" y="18" width="8" height="6" class="nst4"/><rect x="28" y="18" width="8" height="6" class="nst4"/><rect x="4" y="6" width="18" height="3" class="nst3"/></svg>`;
const NS_BOX=`<svg viewBox="0 0 24 20" shape-rendering="crispEdges" aria-hidden="true"><path class="nsb1" d="M2 6h20v13H2z"/><path class="nsb2" d="M12 6h10v13H12z"/><path class="nsb3" d="M2 4h20v3H2z"/><path class="nsb4" d="M10 4h4v15h-4z"/></svg>`;
const nsCur=(c,n)=>c==='en'?`${n} ${icx('bolt',14,'hl-i')}`:`${n} ${icx('koban',14,'kb-i')}`;
function nsThumb(it){if(it.t==='acc')return accIc(it.k,'accbig');if(it.t==='coat')return shCv(it,'pfth');if(it.t)return accIc(it.k,'accbig');return foodImg(it,'fdth')}
function nsRow(it){const food=!it.t,id=food?it.k:it.id;
 if(food){const room=nsRoom(it.k),have=(M.pet.food||{})[it.k]||0,c=nsCart[it.k]||0;
  return `<div class="nsrow"><button class="nsrb" data-testid="food-item-${it.k}" onclick="nsDetail('${id}')" aria-label="${it.n} ${it.e} Energy ในตู้ ${have}${c?' ในตะกร้า '+c:''}"><span class="nsth">${nsThumb(it)}</span><span class="nsnm"><b>${it.n}</b><span class="nssub">${it.from?it.from+' ไม่ปรุงรส':`<span class="nsmv">${nsMv(it.map)}</span>`}${c?` · ในตะกร้า ${c}`:''}</span></span><span class="nspr">${nsCur('en',it.e)}</span></button><button class="nsbtn" data-testid="ns-add-${id}" ${room>0?'':'disabled'} aria-label="ใส่${it.n}ลงตะกร้า" onclick="nsAdd('${id}')">+ ตะกร้า</button></div>`}
 const s=nsState(it),tag={soon:'<span class="nssoon">เร็วๆ นี้</span>',goal:`แม่น ${it.goal} ข้อ`,ship:'<span class="nsship">กำลังส่ง</span>',on:'ใส่อยู่',own:'มีแล้ว',cart:'ในตะกร้า',buy:''}[s];
 return `<div class="nsrow"><button class="nsrb" data-testid="shop-item-${id}" onclick="nsDetail('${id}')" aria-label="${kbName(it)} ${it.p?it.p+' โคบัง':''} ${s==='buy'?'':String(tag).replace(/<[^>]+>/g,'')}"><span class="nsth">${nsThumb(it)}</span><span class="nsnm"><b>${kbName(it)}</b><span class="nssub">${tag}${it.t==='coat'&&!it.goal?` <span class="nsmv">${nsMv('shrine')}</span>`:''}${it.r?' · หายาก':''}</span></span><span class="nspr">${it.p?nsCur('kb',it.p):''}</span></button>${s==='buy'?`<button class="nsbtn" data-testid="ns-add-${id}" aria-label="ใส่${kbName(it)}ลงตะกร้า" onclick="nsAdd('${id}')">+ ตะกร้า</button>`:''}</div>`}
function nsAdd(id){if(nsIsFood(id)){if(nsRoom(id)<=0)return}else if(nsState(kbItem(id))!=='buy')return;nsCart[id]=(nsCart[id]||0)+1;shClose();render()}
function nsDec(id){if(!nsCart[id])return;if(--nsCart[id]<=0)delete nsCart[id];render()}
const nsGo=(v,c)=>{nsView=v;if(c){nsCat=c;nsPg=0}render()};
const nsPage=d=>{nsPg=Math.max(0,nsPg+d);render()};
// แถบหมวดบนโทรศัพท์เลื่อนแนวนอน: เลื่อนให้หมวดที่เลือกเห็นเต็มชื่อ และขึ้นลูกศรขอบที่ยังเลื่อนต่อได้ (.nsmr ขวา · .nsml ซ้าย) · test e2e.js "ก่อนขาย: ร้านออนไลน์บนโทรศัพท์"
function nsSideFit(){const s=document.querySelector('.nsside'),on=s&&s.querySelector('[role=tab][aria-selected="true"]');if(!s)return;
 const mark=()=>{const m=s.scrollWidth-s.clientWidth;s.classList.toggle('nsml',m>4&&s.scrollLeft>4);s.classList.toggle('nsmr',m>4&&s.scrollLeft<m-4)};
 if(on&&s.scrollWidth>s.clientWidth)s.scrollLeft=on.offsetLeft-s.offsetLeft-(s.clientWidth-on.offsetWidth)/2;s.addEventListener('scroll',mark,{passive:true});mark()}
// ร้านพอดีจอ (เจ้าของเลือกแบบ ก 2026-12-14): วัดความสูงรายการกับแถว แล้วแบ่งหน้าให้ไม่ล้น · test e2e.js "พอดีจอไม่ต้องเลื่อน"
// จอเตี้ย (เกณฑ์เดียวกับ css/style.css): หน้าเลื่อนได้ แสดงครบทั้งหมวดไม่แบ่งหน้า · test e2e.js "iPhone จอเตี้ย"
const NS_LOW=()=>matchMedia('(max-height:500px),(max-width:600px) and (max-height:720px)').matches;
const nsSig=()=>{const a=document.getElementById('app');return[innerWidth,innerHeight,a.clientWidth,a.clientHeight].join()};
function nsFit(){if(!nsFit.on){nsFit.on=1;scrOn(()=>{if(tab==='shop'&&nsSig()!==nsFit.sig){nsPer=0;render()}})}nsFit.sig=nsSig();if(nsView!=='list')return;const m=document.querySelector('.nsmain:not([data-testid])'),rows=m?[...m.querySelectorAll(':scope>.nsrow:not(.nsoff)')]:[];if(!rows.length)return;
 const all=nsItems(nsCat).length,h=m.querySelector('.nsh'),cs=getComputedStyle(m),room=m.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-(h?h.offsetHeight:0),key=nsCat+innerWidth;if(nsFit.key!==key){nsFit.key=key;nsFit.rh=0}
 const rh=nsFit.rh=Math.max(nsFit.rh,...rows.map(r=>r.offsetHeight)); // แถวสูงสุดที่เคยเห็นในหมวดนี้: จำนวนต่อหน้าลดได้อย่างเดียวระหว่างวัด จึงไม่วนวาดซ้ำ · test e2e.js "ร้านบนโทรศัพท์: ทุกหมวด"
 const per=NS_LOW()||all*rh<=room?0:Math.max(1,Math.floor((room-60)/rh));if(per!==nsPer){nsPer=per;render()}}
// หน้าต่างรายละเอียด: ลองใส่ (ลายขน/เครื่องประดับ) · ใส่ตะกร้า · บอกเหตุผลที่สั่งไม่ได้
function nsDetail(id){const food=nsIsFood(id),it=food?nsFood(id):kbItem(id);if(!it)return;const cat=kbCat(),bal=kbBal(),p=M.pet;let note,act;
 if(food){const room=nsRoom(id),have=(p.food||{})[id]||0;note=`ในตู้ ${have}/${FMAX}${nsCart[id]?` · ในตะกร้า ${nsCart[id]}`:''} · มี ${p.energy} Energy${room<=0?' · ตู้กับข้าวเต็มแล้ว (นับของที่กำลังส่งด้วย)':''}`;
  act=`<button class="g" data-testid="shop-add" ${room>0?'':'disabled'} onclick="nsAdd('${id}')">ใส่ตะกร้า · ${it.e} Energy</button>`}
 else{const s=nsState(it),o=nsOrd().find(x=>x.it[id]);
  note={buy:`มี ${bal} โคบัง · จ่ายตอนสั่ง`,cart:'อยู่ในตะกร้าแล้ว',ship:`กำลังส่ง · ถึงประมาณ ${o?hhmm(o.eta):''}`,own:'มีแล้ว · ใส่ได้ที่คลังสะสม',on:'มีแล้ว · ใส่อยู่',goal:`ได้เมื่อจำได้แม่นครบ ${it.goal} ข้อ (ตอนนี้ ${pmast()}) สั่งไม่ได้`,soon:`ยังไม่ได้วาด${KBT[it.t]}ลงในห้อง เร็วๆ นี้`}[s];
  act=s==='buy'?`<button class="g" data-testid="shop-add" onclick="nsAdd('${id}')">ใส่ตะกร้า · ${it.p} โคบัง</button>`:s==='own'||s==='on'?`<button class="g" data-testid="shop-go-col" onclick="shClose();goCol()">ไปที่คลังสะสม</button>`:''}
 const pic=food?foodImg(it,'fdbig'):(cat||it.t==='room'||it.t==='toy')?(it.t==='coat'||it.t==='acc'?shCv(it,'shcv','shop-preview'):accIc(it.k,'shib')):'';
 const sub=food?`${it.from?it.from+' · ไม่ปรุงรส แมวกินได้ปลอดภัย':'อาหารญี่ปุ่น · '+nsMv(it.map)} · สนิท +${it.b} · หิวลด ${it.h}`:KBT[it.t]+(it.t==='coat'&&!it.goal?' · '+nsMv('shrine'):'');
 shOpen(`<div class="nswin"><div class="nstb">${food?it.n:kbName(it)}</div><div class="shsv">${pic}<div class="shst"><h2>${food?it.n:kbName(it)}</h2>${it.r?'<span class="bd b3">หายาก</span>':''}<div class="st">${sub}</div><div class="nspr nsprb">${food?nsCur('en',it.e):it.p?nsCur('kb',it.p):''}</div><div class="shnote">${note}</div></div></div><div class="btns"><button class="sec" data-x="1" data-testid="shop-sheet-close">ปิด</button>${act}</div></div>`,{tid:'shop-sheet'})}
// สั่งซื้อ: จ่ายทันที (โคบังลงสมุด · Energy หัก) แล้วเริ่มนับเวลาส่ง
function nsPay(){const s=nsSum(),p=M.pet,ids=Object.keys(nsCart);if(!ids.length||s.kb>kbBal()||s.en>p.energy)return;
 if(ids.some(id=>!nsIsFood(id)&&nsState(kbItem(id))!=='cart'))return;
 const now=Date.now(),n=M.ordn=(M.ordn||1040)+1,id='A'+n,sh=NS_SHIP[nsShip];
 for(const k of ids)if(!nsIsFood(k)){const it=kbItem(k);kbL().push(['buy:'+k,-it.p,now,'สั่ง'+kbName(it)])}
 if(s.kb&&sh.kb)kbL().push(['ship:'+id,-sh.kb,now,'ค่าส่งด่วน '+id]);
 p.energy-=s.en;nsOrd().push({id,it:{...nsCart},sh:nsShip,at:now,eta:now+sh.h*36e5});nsCart={};nsView='track';saveM();nsArm();render();
 toast(icx('mail',16)+` สั่งแล้ว ${id} · ถึงประมาณ ${hhmm(now+sh.h*36e5)}`)}
// ตั้งเวลา render ตอนกล่องถัดไปถึง (เปิดแอปค้างไว้ก็เห็นกล่องโผล่)
function nsArm(){clearTimeout(nsTimer);const next=nsOrd().filter(o=>!nsDue(o)).reduce((a,o)=>Math.min(a,o.eta),Infinity);if(next<Infinity)nsTimer=setTimeout(()=>{if(tab==='home'||tab==='shop')render();nsArm()},next-Date.now()+50)}
// ฉากห้อง: มีกล่องที่ถึงแล้ว = กล่องพัสดุวางในห้อง (แมวเดินไปดม/นั่งในกล่องเหมือนกล่องกระดาษปกติ)
function nsSync(){if(!window.PixelCat)return;PixelCat.parcel(nsArrived().length>0);const st=pStow(),got=t=>KBI.filter(it=>it.t===t&&kbOwns(it.id)&&!nsTransit(it.id)&&!st.includes(it.id)).map(it=>it.k);PixelCat.toys(got('toy'));PixelCat.decor(got('room'));PixelCat.lamp(!st.includes('lamp'))} // ของเล่นและของแต่งบ้านที่เปิดกล่องแล้ววางในห้องเอง · ยกเว้นที่เก็บไว้ในคลังสะสม (M.pet.stow)
const nsParcelBtn=()=>{const a=nsArrived();return a.length?`<button class="nspop" data-testid="parcel-open" onclick="nsOpenBox()">${NS_BOX}<span>พัสดุ ${a[0].id} มาถึงแล้ว! แตะเพื่อเปิดกล่อง${a.length>1?` (อีก ${a.length-1} กล่อง)`:''}</span></button>`:''};
const nsList=o=>Object.entries(o.it).map(([id,n])=>{const it=nsIsFood(id)?nsFood(id):kbItem(id);return `<span class="nsbx">${nsThumb(it)}<b>${it.t?kbName(it):it.n}</b><span>×${n}</span></span>`}).join('');
function nsOpenBox(){const o=nsArrived()[0];if(!o)return;
 shOpen(`<div class="nswin"><div class="nstb">พัสดุ ${o.id} · ${NS_SHIP[o.sh].n}</div><div class="nsbody"><div class="nsbig">${NS_BOX}</div><h2>เปิดกล่องพัสดุ</h2><div class="nsboxes">${nsList(o)}</div><p class="st">อาหารเข้าตู้กับข้าว · ลายขนและเครื่องประดับไปใส่ที่คลังสะสม</p></div><div class="btns"><button class="sec" data-x="1">ไว้ทีหลัง</button><button class="g" data-testid="parcel-take" onclick="nsTake('${o.id}')">รับของ</button></div></div>`,{tid:'parcel-dialog'})}
function nsTake(id){const o=nsOrd().find(x=>x.id===id);if(!o||!nsDue(o))return;const p=M.pet;p.food=p.food||{};let wear=false;
 for(const[k,n]of Object.entries(o.it)){if(nsIsFood(k))p.food[k]=(p.food[k]||0)+n;else wear=true}
 M.ord=nsOrd().filter(x=>x!==o);saveM();shClose();render();
 toast(icx('gift',16)+' เปิดกล่องแล้ว · '+(wear?'ใส่ได้ที่คลังสะสม':'อาหารเข้าตู้กับข้าวแล้ว'))}
// ---------- หน้าร้าน: จอคอมพิวเตอร์ · แถบหมวดซ้าย · รายการ / ตะกร้า / ติดตามพัสดุ ----------
// ไอคอนตะกร้ามุมขวาบน (แบบแอปช้อปปิ้ง): เลขจำนวนชิ้นติดมุมขวาบนของไอคอน แตะแล้วไปหน้าคำสั่งซื้อ
function nsCartBtn(){const n=nsN();return `<button class="nscart" data-testid="ns-cart-open" onclick="nsGo('cart')" aria-pressed="${nsView==='cart'}" aria-label="ตะกร้า ${n?n+' ชิ้น':'ว่าง'}">${icx('cart',26)}${n?`<b class="nsbadge" data-testid="ns-cart-count" aria-hidden="true">${n>99?'99+':n}</b>`:''}</button>`}
function nsSide(){const pool=kbPool(),orders=nsOrd(),tabs=NS_CATS.filter(([c])=>nsTabOk(c));
 return `<div class="nsside" role="tablist">${tabs.map(([c,n])=>`<button role="tab" data-testid="shop-tab-${c}" aria-selected="${nsView==='list'&&nsCat===c}" class="${nsView==='list'&&nsCat===c?'on':''}" onclick="nsGo('list','${c}')">${n}</button>`).join('')}
<hr>${orders.length?`<button data-testid="ns-track-open" onclick="nsGo('track')" aria-pressed="${nsView==='track'}">${icx('mail',16)} พัสดุ (${orders.length})</button>`:''}
${kbCat()?`<button data-testid="shop-bag-open" ${pool.length?'':'disabled'} onclick="shBagAsk()">${icx('gift',16)} ${pool.length?`ถุงโชคดี ${kbBagPrice()}`:'ถุงโชคดี · สะสมครบแล้ว'}</button>`:''}<button data-testid="shop-go-col" onclick="goCol()">${icx('paw',16)} คลังสะสม</button></div>`}
function nsCartHtml(){const s=nsSum(),p=M.pet,ids=Object.entries(nsCart),bal=kbBal(),shortK=s.kb-bal,shortE=s.en-p.energy;
 if(!ids.length)return `<div class="nsmain" data-testid="ns-cart"><div class="nsh"><span>ตะกร้า</span></div><p class="st">ตะกร้าว่าง เลือกของจากหมวดด้านซ้าย</p></div>`;
 return `<div class="nsmain" data-testid="ns-cart"><div class="nsh"><span>ตะกร้า · ${nsN()} ชิ้น</span></div>${ids.map(([id,n])=>{const it=nsIsFood(id)?nsFood(id):kbItem(id);return `<div class="nsrow"><span class="nsrb"><span class="nsth">${nsThumb(it)}</span><span class="nsnm"><b>${it.t?kbName(it):it.n}</b><span class="nssub">×${n}</span></span><span class="nspr">${it.t?nsCur('kb',it.p*n):nsCur('en',it.e*n)}</span></span><button class="nsbtn" data-testid="ns-dec-${id}" aria-label="เอา${it.t?kbName(it):it.n}ออก 1 ชิ้น" onclick="nsDec('${id}')">−</button></div>`}).join('')}
<div class="nsships">${Object.entries(NS_SHIP).map(([k,v])=>`<button class="nsship-b${nsShip===k?' on':''}" data-testid="ns-ship-${k}" aria-pressed="${nsShip===k}" onclick="nsShip='${k}';render()"><b>${v.n} ${v.h} ชม.</b><span>${k==='std'?'ฟรี':`+${v.en} Energy ถ้ามีอาหาร · +${v.kb} โคบัง ถ้ามีของอื่น`}</span></button>`).join('')}</div>
<div class="nstot">${s.kb?`<span>รวมโคบัง <b data-testid="ns-total-kb">${s.kb}</b> ${icx('koban',16,'kb-i')}</span>`:''}${s.en?`<span>รวม Energy <b data-testid="ns-total-en">${s.en}</b> ${icx('bolt',16,'hl-i')}</span>`:''}</div>
${shortK>0?`<p class="shnote">มี ${bal} โคบัง · ขาดอีก ${shortK} โคบัง</p>`:''}${shortE>0?`<p class="shnote">Energy ไม่พอ · มี ${p.energy} ขาดอีก ${shortE} · ทำภารกิจรายวันเพื่อรับเพิ่ม</p>`:''}
<p class="st">ถึงบ้านประมาณ ${hhmm(Date.now()+NS_SHIP[nsShip].h*36e5)} · กล่องจะวางไว้ในห้อง</p><div class="nsact"><button class="nsbtn" onclick="nsGo('list')">« เลือกต่อ</button><button class="nsbtn g" data-testid="ns-pay" ${shortK>0||shortE>0?'disabled':''} onclick="nsPay()">สั่งซื้อ »</button></div></div>`}
// ชั้นวางในห้อง: ภาพพิกเซล 4 เท่า ผนังลายจุดของห้อง · iPad แนวตั้ง = ใต้จอคอม ชั้นไม้สองชั้น (เจ้าของเลือกแบบ ค รอบสอง 2026-12-17) · แนวนอน = ซ้ายของจอคอม พัสดุ 2 ชั้น โหล 2 ชั้น (เจ้าของเลือกแบบ ก สลับข้าง 2026-12-26)
// บน = กล่องพัสดุตามคำสั่งซื้อ (ใบปะหน้า สติกเกอร์ด่วน ป้ายเวลาถึง · แตะ = ติดตามพัสดุ) · ล่าง = ขวดโหลอาหารในตู้ (ป้ายจำนวน) · กระบองเพชร แมวกวัก · test e2e.js "ร้านออนไลน์ชั้นวาง" "ร้านออนไลน์แนวนอน"
const NS_WOOD={light:['#9a6a3e','#7d532e','#c79461','#5e3b1e','#6e4626','#76502c','#d9a35b','#c48d48','#e6b46c','#ead7a8'],dark:['#6e4a2c','#5a3b22','#8a6440','#2e1c0e','#3e2816','#46301b','#a8794a','#94683a','#b98a58','#c9b48a']};
function nsShelf(){const s=document.querySelector('[data-testid=ns-shelf]');if(!s||!s.offsetHeight||!window.PixelCat)return;
 const S=4,cw=Math.floor(s.clientWidth/S),ch=Math.floor(s.clientHeight/S),dk=pdark(),k=PixelCat._t.palOf('room',dk?'dark':'light'),[wood,wood2,hi,ink,back,back2,box,box2,box3,tape]=NS_WOOD[dk?'dark':'light'];
 const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;cv.style.width=cw*S+'px';cv.style.height=ch*S+'px';const g=cv.getContext('2d'),R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const E=(cx,cy,rx,ry,c)=>{g.fillStyle=c;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y/ry)**2)));g.fillRect(Math.round(cx-w),Math.round(cy+y),w*2,1)}},sh=(x,y,w)=>R(x+1,y,w,1,'rgba(30,15,4,.35)');
 const side=innerWidth>innerHeight,m0=side?1:4,in0=side?7:10;if(!side){R(0,0,cw,ch,k.wall);for(let y=3;y<ch;y+=6)for(let x=y%12===3?1:4;x<cw;x+=6)R(x,y,1,1,k.wall2)}
 const x0=m0,x1=cw-m0,top=side?1:6,bot=ch-top,hd=side?8:3,fr=bot-4-top-hd-19,ph=Math.round(fr*.26),jh=Math.floor((fr-ph*2)/2),mid=side?top+hd+ph*2+5:Math.round(ch*.52),PB=side?[mid-ph-5,mid]:[mid],JB=side?[mid+hd+1+jh,bot-4]:[bot-4]; // PB ชั้นพัสดุ · JB ชั้นโหล · ph jh ที่ว่างเหนือชั้น
 R(x0-1,top-1,x1-x0+2,bot-top+2,ink);R(x0,top,x1-x0,bot-top,back);for(let y=top+2;y<bot;y+=3)R(x0+3,y,x1-x0-6,1,back2);
 R(x0,top,4,bot-top,wood);R(x1-4,top,4,bot-top,wood);R(x0+1,top,1,bot-top,hi);R(x1-3,top,1,bot-top,hi);
 const board=(y,h=4)=>{R(x0,y,x1-x0,h,wood);R(x0,y,x1-x0,1,hi);R(x0,y+h,x1-x0,1,ink);for(let x=x0+6;x<x1-6;x+=17)R(x,y+2,7,1,wood2)};R(x0,top,x1-x0,hd,wood);R(x0,top,x1-x0,1,hi);[...PB,...JB].forEach(y=>board(y,side&&y===mid?hd:4));
 // ของตกแต่งชั้นบนขวา: กระบองเพชร แมวกวัก
 const dx=x1-34;sh(dx,mid-1,8);R(dx,mid-7,8,7,'#c8693a');R(dx+1,mid-8,6,1,'#a8522a');R(dx+3,mid-15,3,7,'#4fa860');R(dx+1,mid-13,2,3,'#4fa860');R(dx+6,mid-12,2,2,'#4fa860');R(dx+4,mid-16,1,1,'#f3a6b6');
 const mx=x1-20;sh(mx,mid-1,10);E(mx+5,mid-6,5,5,'#fffaf0');R(mx+1,mid-13,2,3,'#fffaf0');R(mx+7,mid-13,2,3,'#fffaf0');E(mx+5,mid-9,4,3,'#fffaf0');R(mx+3,mid-9,1,1,'#3a3a44');R(mx+6,mid-9,1,1,'#3a3a44');R(mx+2,mid-4,6,1,'#c8372d');R(mx+4,mid-3,2,2,'#e2b04a');R(mx+9,mid-12,2,4,'#fffaf0');
 const os=nsOrd(),ov=[];let bx=x0+in0,shown=0,pr=0;
 os.forEach((o,i)=>{const w=30+(i%2)*6,h=Math.min((side?24:20)+(i%2)*4,side?ph-9:mid-top-16);if(bx+w>(PB[pr+1]?x1:dx)-6){if(!PB[pr+1])return;pr++;bx=x0+in0}const y=PB[pr]-h;shown++;sh(bx,PB[pr]-1,w);
  R(bx,y,w,h,box);R(bx+Math.round(w*.55),y,Math.round(w*.45),h,box2);R(bx,y,w,2,box3);R(bx+w/2-2,y,4,h,tape);R(bx,y+1,w,1,tape);
  R(bx+3,y+6,11,8,'#fffdf6');for(let l=0;l<3;l++)R(bx+4,y+8+l*2,9-l*2,1,'#8a7a6a');for(let l=0;l<9;l+=2)R(bx+4+l,y+13,1,1,'#3a3a44');if(o.sh==='exp'){E(bx+w-7,y+8,4,4,'#c8372d');R(bx+w-9,y+7,5,1,'#fff')}
  ov.push(`<button type="button" class="nsspc" data-testid="ns-shelf-parcel" aria-label="ดูพัสดุ ${o.id}" style="left:${bx*S}px;top:${y*S}px;width:${w*S}px;height:${h*S}px" onclick="nsView='track';render()"><span class="nstg">ถึง ${hhmm(o.eta)}${o.sh==='exp'?' · ด่วน':''}</span></button>`);bx+=w+(side?9:12)});
 if(!os.length)ov.push(`<span class="nsst2" style="left:${(x0+in0)*S}px;top:${(PB[0]-12)*S}px">ยังไม่มีพัสดุ</span>`);else if(shown<os.length)ov.push(`<span class="nsst2" style="left:${bx*S}px;top:${(PB[pr]-12)*S}px">+${os.length-shown}</span>`);
 const lids=['#c8372d','#3f8a4a','#e2b04a','#7d9fd6','#b9a8e6'],fd=Object.entries(M.pet.food||{}).filter(([,n])=>n>0),ic=document.createElement('canvas');ic.width=ic.height=32;const jw=x1-6-x0-in0,row=Math.floor((jw+4)/24),cap=side&&fd.length>row*2?row*2-1:fd.length,per=side?Math.min(row,Math.ceil(fd.length/2)):Infinity,jg=side?Math.min(12,Math.floor((jw-per*20)/Math.max(1,per-1))):8;g.imageSmoothingEnabled=false;let jx=x0+in0,jn=0,jr=0;
 fd.slice(0,cap).forEach(([id,n],i)=>{const w=20,h=side?Math.min(26,jh-1):Math.min(22,bot-mid-14);if(i===per||jx+w>x1-6){if(!JB[jr+1])return;jr++;jx=x0+in0}const y=JB[jr]-h;jn++;sh(jx,JB[jr]-1,w);R(jx,y+4,w,h-4,'rgba(225,240,250,.55)');R(jx+1,y+5,2,h-7,'rgba(255,255,255,.75)');R(jx,y+4,w,1,'rgba(255,255,255,.9)');R(jx+1,y,w-2,4,lids[i%lids.length]);R(jx+1,y,w-2,1,'rgba(255,255,255,.35)');
  ic.dataset.food=id;foodDraw(ic);g.drawImage(ic,jx+2,y+6,16,16);R(jx+4,y+h-5,w-8,4,'#fff8e6');ov.push(`<span class="nsjar" data-testid="ns-shelf-jar" style="left:${(jx+w/2)*S}px;top:${(y+h-5)*S}px" aria-label="${(FOOD.find(f=>f.k===id)||{}).n||id} ${n} ชิ้น">×${n}</span>`);jx+=w+jg});
 if(!fd.length)ov.push(`<span class="nsst2" style="left:${(x0+in0)*S}px;top:${(JB[0]-12)*S}px">ตู้กับข้าวว่าง</span>`);else if(jn<fd.length)ov.push(`<span class="nsst2" style="left:${jx*S}px;top:${(JB[jr]-12)*S}px">+${fd.length-jn}</span>`);
 s.replaceChildren(cv);s.insertAdjacentHTML('beforeend',`<span class="nsst" style="top:${side?top*S+5:(top+4)*S}px">พัสดุกำลังมา</span><span class="nsst" style="top:${side?mid*S+6:(mid+7)*S}px">ตู้กับข้าว</span>`+ov.join(''))}
function nsTrackHtml(){const os=nsOrd();
 return `<div class="nsmain" data-testid="ns-track"><div class="nsh"><span>ติดตามพัสดุ</span></div>${os.length?os.map(o=>{const pr=Math.min(1,(Date.now()-o.at)/(o.eta-o.at)),due=nsDue(o);
  return `<div class="nsord" data-testid="ns-order-${o.id}"><div class="nsh2"><b>${o.id}</b><span>${NS_SHIP[o.sh].n}</span></div><div class="nsmap" aria-hidden="true"><span class="nswh">คลังสินค้า</span><span class="nshm">บ้าน${esc(M.pet.name)}</span><span class="nsrd"></span><span class="nstr" style="left:calc(4px + ${Math.round(pr*78)}%)">${NS_TRUCK}</span></div><p>${due?'<b>ถึงแล้ว</b> · เปิดกล่องที่หน้าแรก':`<b>ถึงประมาณ ${hhmm(o.eta)}</b> (อีก ${nsLeft(o.eta)})`}</p><div class="nsboxes">${nsList(o)}</div></div>`}).join(''):'<p class="st">ยังไม่มีพัสดุ</p>'}</div>`}
function shopHtml(){const p=M.pet,L=kbL(),body=nsView==='cart'?nsCartHtml():nsView==='track'?nsTrackHtml():(()=>{const c=NS_CATS.find(x=>x[0]===nsCat&&nsTabOk(x[0]))||NS_CATS[3];nsCat=c[0];const all=nsItems(nsCat),n=nsPer?Math.ceil(all.length/nsPer):1;nsPg=Math.min(nsPg,n-1);const a0=nsPg*nsPer,a1=nsPer?a0+nsPer:all.length,rows=all.map((it,k)=>{const h=nsRow(it);return k<a0||k>=a1?h.replace('<div class="nsrow','<div class="nsrow nsoff'):h}).join(''); // ชิ้นที่อยู่หน้าอื่นซ่อนไว้ (nsoff) เนื้อหาหมวดยังครบในหน้า
  return `<div class="nsmain"><div class="nsh"><span>${c[1]}</span><span class="st">${nsCat==='old'?(kbShrine()?'ลายขนย้ายไปขอพรที่ศาลเจ้าแล้ว':'ลายขนจะย้ายไปศาลเจ้า (ปลดล็อกด้วยคำหมวดทักทายและมารยาท)')+(FOOD.filter(f=>f.map).every(f=>kbMapOpen(f.map))?' · อาหารญี่ปุ่นย้ายไปแมพแล้ว (สถานี ออนเซ็น ตลาดเช้า)':' · อาหารญี่ปุ่นจะย้ายไปแมพ'):nsCat==='ffood'?'ไม่ปรุงรส แมวกินได้ปลอดภัย · ราคารวมค่าส่ง':nsCat==='acc'?'ใส่ได้ที่คลังสะสม':nsCat==='toy'?'วางในห้องแมวให้เอง แมวเล่นเองได้':'วางในห้องแมวให้เอง'}</span></div>${rows}${n>1?`<div class="nspg" data-testid="shop-pager"><button class="nsbtn" data-testid="shop-prev" aria-label="หน้าก่อน" ${nsPg?'':'disabled'} onclick="nsPage(-1)">‹</button><span data-testid="shop-page">หน้า ${nsPg+1}/${n}</span><button class="nsbtn" data-testid="shop-next" aria-label="หน้าถัดไป" ${nsPg<n-1?'':'disabled'} onclick="nsPage(1)">›</button></div>`:''}</div>`})();
 let h=`<div class="shtop"><h1>ร้านออนไลน์</h1><span class="shchip" title="โคบัง">${icx('koban',20,'kb-i')}<b data-testid="shop-koban">${kbBal()}</b></span><span class="shchip" title="Energy">${icx('bolt',18,'hl-i')}<b>${p.energy}</b></span><button class="shchip shlogb" data-testid="shop-log-toggle" aria-expanded="${shLog}" aria-label="ประวัติโคบัง" onclick="shLog=!shLog;render()">${icx('doc',18)}</button></div>${kbCat()?'':`<p class="shnote" data-testid="shop-koban-note">ของแต่งที่ใช้โคบังตอนนี้มีเฉพาะแมว · โคบังเก็บไว้ในสมุด ไม่หาย</p>`}
<div class="st shsub">${esc(p.name)}ช่วยกดสั่งของจากคอมพิวเตอร์ในห้อง · ส่งปกติ 4 ชม. ส่งด่วน 1 ชม. · โคบังจากการเรียน Energy จากภารกิจ ไม่ใช้เงินจริง</div>`;
 h+='<div class="nsdesk">';if(shLog)h+=`<div class="card shwal"><div class="st">จำได้แม่น +${KB.mast}/ข้อ · รับภารกิจ +${KB.claim} · พิเศษ +${KB.sp} · ครบ 5 อย่าง +${KB.all} · ติดกัน 7/30 วัน +${KB.s7}/+${KB.s30}</div><ol class="shlog" data-testid="shop-log">${L.slice(-10).reverse().map(r=>`<li><span>${esc(r[3])}</span><b class="${r[1]<0?'neg':''}">${r[1]>0?'+':''}${r[1]}</b></li>`).join('')||'<li><span>ยังไม่มีรายการ เรียนให้จำได้แม่นหรือรับภารกิจเพื่อรับโคบัง</span></li>'}</ol></div>`;
 return h+`<div class="nspc" data-testid="ns-pc"><div class="nswin"><div class="nstb">${icx('paw',14)} ねこ通販 — Neko Browser<i aria-hidden="true"><b></b><b></b></i></div><div class="nsurl"><span aria-hidden="true">neko-tsuhan.jp/${nsView==='list'?nsCat:nsView}</span>${nsCartBtn()}</div><div class="nsbd">${nsSide()}${body}</div></div></div><section class="nsshelf" data-testid="ns-shelf" aria-label="ชั้นวางในห้อง"></section></div>`}
