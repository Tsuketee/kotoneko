// ส่วนกลางของร้านค้า: ภาพสินค้า (แมวลองใส่ · รูปอาหารพิกเซล) · หน้าต่างกลางจอ · ถุงโชคดี · หน้าต่างให้อาหาร · หน้าร้านออนไลน์อยู่ที่ js/netshop.js
// ถุงโชคดี: หน้าต่างบอกรายชื่อและโอกาสก่อนจ่าย → อนิเมชันเปิดถุง → หน้าต่างโชว์ของที่ได้ (ได้ทันที ไม่ต้องรอส่ง) · ห้ามมีราคาเงินจริง
// กติกาและราคา: js/koban.js · FEATURE_MAP.md ข้อ 15
let shLog=false;
const shCv=(it,cls,tid)=>`<canvas class="${cls}"${tid?` data-testid="${tid}"`:''} data-coat="${it.t==='coat'?it.k:(M.pet.coat||'cream')}" data-acc="${it.t==='acc'?(tid?accWith(M.pet.acc,it.k):it.k):(tid?(M.pet.acc||'none'):'none')}" width="48" height="48" ${tid?`role="img" aria-label="${M.pet.name}ลองใส่${kbName(it)}"`:'aria-hidden="true"'}></canvas>`;
const foodImg=(f,cls,tid)=>`<canvas class="${cls}" data-food="${f.k}"${tid?` data-testid="${tid}"`:''} width="32" height="32" role="img" aria-label="${f.n}"></canvas>`;
const FOODPX=Object.fromEntries(Object.entries(FOODART).map(([k,rows])=>[k,g=>rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch!=='.'){g.fillStyle=FPAL[ch];g.fillRect(x,y,1,1)}}))]));
function foodDraw(c){const g=c.getContext('2d'),f=FOOD.find(x=>x.k===c.dataset.food),k=f&&f.art||c.dataset.food;g.clearRect(0,0,32,32);if(FOODPX[k])FOODPX[k](g)}
function shDraw(root){(root||document).querySelectorAll('canvas[data-food]').forEach(foodDraw);if(!window.PixelCat)return;const T=PixelCat._t,tm=pdark()?'dark':'light';
 (root||document).querySelectorAll('canvas[data-coat]').forEach(c=>{try{T.draw(c.getContext('2d'),T.frame('sit',0,tm,c.dataset.coat,c.dataset.acc||'none'))}catch(e){console.warn('วาดตัวอย่างไม่ได้',c.dataset.coat,e)}});accIcons(root)}
function shopMount(){shDraw()}
// หน้าต่างกลางจอ (ถุงโชคดี · ของที่ได้ · ให้อาหาร) และแผ่นล่าง (ของในร้าน) ใช้ตัวเดียวกัน · คลิกพื้นหลังหรือปุ่มปิด = ปิด
function shOpen(html,{sheet,tid}={}){document.querySelectorAll('.shov').forEach(x=>x.remove());const o=document.createElement('div');o.className='cov shov'+(sheet?' shsh':'');
 o.innerHTML=`<div class="cdl${sheet?' shsd':''}" role="dialog" aria-modal="true" data-testid="${tid}">${sheet?'<span class="shgrab" aria-hidden="true"></span>':''}${html}</div>`;
 o.onclick=e=>{if(e.target===o||e.target.closest('[data-x]'))o.remove()};o.onkeydown=e=>{if(e.key==='Escape')o.remove()};document.body.appendChild(o);shDraw(o);return o}
const shClose=()=>document.querySelectorAll('.shov').forEach(x=>x.remove());
// ---------- ถุงโชคดี ----------
function shBagAsk(){const pool=kbPool(),c=kbBagPrice(),bal=kbBal();if(!pool.length)return;
 shOpen(`<h2>เปิดถุงโชคดี 福袋</h2><p>ใช้ <b data-testid="shop-bag-price">${c}</b> โคบัง สุ่ม 1 ชิ้นจาก ${pool.length} ชิ้นที่ยังไม่มี</p><p class="st" data-testid="shop-bag-odds">โอกาสได้แต่ละชิ้น 1/${pool.length} (${(100/pool.length).toFixed(1)}%) · ไม่มีของซ้ำ</p><div class="shbl">${pool.map(it=>`<span>${kbName(it)}</span>`).join('')}</div>${bal<c?`<p class="shnote">มี ${bal} โคบัง · ขาดอีก ${c-bal} โคบัง</p>`:''}<div class="btns"><button class="sec" data-x="1">ยกเลิก</button><button class="g" data-testid="shop-bag-confirm" ${bal<c?'disabled':''} onclick="shBagGo()">เปิดถุง</button></div>`,{tid:'shop-bag-dialog'})}
const BAGSVG=`<svg viewBox="0 0 64 64" aria-hidden="true"><path class="bgb" d="M14 30c0-8 8-12 18-12s18 4 18 12l2 20c0 6-8 9-20 9s-20-3-20-9z"/><path class="bgt" d="M20 22c4-3 20-3 24 0l-2 5c-6-2-14-2-20 0z"/><path class="bgk" d="M24 14c2 4 4 6 8 8 4-2 6-4 8-8-3 1-5 3-8 5-3-2-5-4-8-5z"/><circle class="bgc" cx="32" cy="40" r="7"/><path class="bgs" d="M29 40h6M32 37v6"/></svg>`;
function shBagGo(){const it=kbBag();shClose();if(!it)return;render();
 const room=it.t==='room'||it.t==='toy',show=()=>{const big=it.t==='room'?`<span class="shic big">${icx('home',60)}</span>`:shCv(it,'shcv shpop');
  shOpen(`<div class="shrev">${big}<h2>ได้<span data-testid="bag-reveal-name">${kbName(it)}</span>!</h2><div class="st">${KBT[it.t]}${it.r?' · หายาก':''} · ${room?'วางในห้องแมวแล้ว':'ใส่ได้ที่คลังสะสม'}</div></div><div class="btns">${room?'<button class="g" data-x="1" data-testid="bag-reveal-close">ปิด</button>':'<button class="sec" data-x="1" data-testid="bag-reveal-close">เก็บไว้ก่อน</button><button class="g" onclick="shClose();goCol()">ไปใส่ที่คลังสะสม</button>'}</div>`,{tid:'bag-reveal'})};
 if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return show();
 const a=document.createElement('div');a.className='cov shov bganim';a.dataset.testid='bag-anim';a.setAttribute('aria-label','กำลังเปิดถุงโชคดี');a.innerHTML=`<div class="bgw">${BAGSVG}<span class="bgf" aria-hidden="true"></span></div>`;
 document.body.appendChild(a);setTimeout(()=>{a.remove();show()},1500)}
// ---------- หน้าต่างให้อาหาร (ปุ่ม "ให้อาหาร" บนการ์ดหน้าแรก) ----------
function feedOpen(){const p=M.pet,fd=p.food||{},none=!pfoodN(p),h=phg(p);if(none){pcue('beg');toast(IC.rice+' '+pline(p,'hungry',false))}
 shOpen(`<h2>ให้อาหาร${p.name}</h2><div class="st">${p.name}${phgN(h)} · ความหิว ${h}/100</div>${none?'<p class="shnote">ตู้กับข้าวว่าง สั่งอาหารด้วย Energy ที่ร้านออนไลน์ หรือซื้อที่ร้านสะดวกซื้อในแมพ</p>':''}<div class="fdg">`+FOOD.flatMap(f=>['','^','~','~^'].map(x=>[f,f.k+x])).filter(([f,key])=>(!f.src&&key===f.k)||(fd[key]||0)>0).map(([f,key])=>{const n=fd[key]||0,tag=(key.includes('~')?' <span class="kbst">ลดราคา</span>':'')+(key.includes('^')?' <span class="kbst warm">อุ่นแล้ว</span>':'');
  return `<button class="fdi" data-testid="feed-${key}" ${n?'':'disabled'} onclick="if(pfood('${key}'))shClose()">${foodImg(f,'fdpx',key===f.k?'food-img-'+f.k:'')}<b>${f.n}${tag}</b><span class="fdn">×${n}</span><span class="st">สนิท +${foodBond(f,key)} · หิวลด ${f.h}</span></button>`}).join('')+
  `</div><div class="btns"><button class="sec" data-x="1" data-testid="feed-close">ปิด</button><button class="g" data-testid="feed-go-shop" onclick="shClose();nsView='list';nsCat='ffood';goTab('shop')">สั่งอาหารที่ร้านออนไลน์</button></div>`,{tid:'feed-dialog'})}
