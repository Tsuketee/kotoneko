// การเรียน: หน้ารวมเส้นทางเรียน หน้าเรียน 4 โหมด เสียงอ่าน ตัวอย่าง/เคล็ดจำ · SRS อยู่ js/srs.js · ควิซ js/quiz.js · ผิดบ่อย js/mistakes.js · ตารางคานะ js/kanachart.js
// คำอ่าน: ออน ・ คุน โดยข้ามช่องที่เป็น '-' (เช่น 込 畑 ของ N3 เป็นคันจิที่ญี่ปุ่นคิดเอง จึงไม่มีอ่านแบบออน)
// คุนในข้อมูลแยกโอกุริงานะด้วย . (ひと.つ) แสดงบนจอเป็น ひと(つ) · แพ็กที่ยังใช้วงเล็บแสดงตามเดิม
const kunShow=u=>u&&u.replace(/\.([^・/]+)/g,'($1)');
const rds=x=>[x.o,kunShow(x.u)].filter(v=>v&&v!=='-');
const rd=x=>rds(x).join(' ・ ');
function go(){if(planMove())return;st=[];ci=0;cur=null;ch=null;ans=null;fl=false;render();planPop()}
function nv(i){if(i==='d'||i==='m'||i==='n5'||i==='g'){view=i}else{view='s';ds=i;K=DS[i].d;CATS=['ทั้งหมด',...new Set(K.map(x=>x.c))];cat='ทั้งหมด';S=load();mode=i==='a'?'chart':'card';wi=0;ci=0;st=[];prac=0;cur=null;ch=null;ans=null;fl=false}render()}
const EXT={o:['ออน','on'],k:['คุน','kun'],s:['พิเศษ','sp']};
function exHtml(c){if(ds!=='k'||!EX[c.k])return'';return `<div class="ex"><div class="exh">ตัวอย่างการใช้</div>${EX[c.k].map(e=>`<div class="er" data-t="${e[1]}" onclick="event.stopPropagation();speak(this.dataset.t)"><span class="et ${EXT[e[3]][1]}">${EXT[e[3]][0]}</span><span class="ew">${e[0]}</span><span class="ed"><b>${e[1]}</b> ${e[2]}</span></div>`).join('')}</div>`}
function speakFor(x){if(ds==='a')return x.k;if(ds==='k')return x.u&&x.u!=='-'?x.u.split('・')[0].replace(/\(.*?\)|\..*$/g,''):x.o.split('/')[0];return x.o}
const spHtml=x=>`<button class="sp" data-t="${speakFor(x).replace(/"/g,'')}" onclick="event.stopPropagation();speak(this.dataset.t)">${IC.vol} ฟังเสียง</button>`;
const mnHtml=x=>ds==='a'&&MN[x.k]?`<div class="ex"><div class="exh">เคล็ดจำ</div><div class="mn">${MN[x.k]}</div></div>`:'';
function catOpts(){const o=c=>`<option value="${c}"${c===cat?' selected':''}>${c}</option>`;if(ds!=='a')return[...CATS,'ผิดบ่อย'].map(o).join('');const G={b:'พื้นฐาน',d:'เสียงขุ่น・กึ่งขุ่น',y:'เสียงควบ'};let s=o('ทั้งหมด');for(const g in G){const cs=[...new Set(K.filter(x=>x.g===g).map(x=>x.c))];s+=`<optgroup label="${G[g]}">${cs.map(o).join('')}</optgroup>`}return s+o('ผิดบ่อย')}
// หน้าเรียน 4 โหมด: แถบโหมดเป็นตัวนำทางหลัก เต็มแถว ปุ่มสูง 44px มีไอคอน
// ตัวกรองเป็นแถวรองใต้แถบ แสดงเฉพาะที่ใช้ได้ในโหมดนั้น (ตารางไม่มีหมวดและไม่มี "ทั้งสองแบบ") · คำแนะนำหนึ่งบรรทัดต่อโหมด
const MODES=[['chart','ตาราง','grid','แตะตัวอักษรเพื่อฟังเสียง · สีบอกความแม่น'],['card','การ์ด','cards','นึกคำตอบในใจก่อน แล้วแตะการ์ดเพื่อเฉลย'],
 ['quiz','ควิซ','check','เลือกคำตอบ · ถูกแล้วไปข้อต่อไปเอง ผิดจะวนกลับมาอีก'],['write','เขียน','pen','เขียนตามเส้นจางด้วยนิ้วหรือ Apple Pencil · ปุ่มรูปตาซ่อนเส้นนำ']];
const seg=(lbl,opts,on,act)=>`<div class="seg" role="group" aria-label="${lbl}">${opts.map(([v,n])=>`<button class="${on===v?'on':''}" aria-pressed="${on===v}" onclick="${act(v)}">${n}</button>`).join('')}</div>`;
function modeBar(){const L=MODES.filter(m=>m[0]!=='chart'||ds==='a'),m=MODES.find(x=>x[0]===mode)||MODES[1];
 let h=`<div class="mtab" role="tablist" aria-label="โหมดการเรียน">${L.map(([k,n,i])=>`<button role="tab" data-testid="mode-${k}" aria-selected="${mode===k}" class="${mode===k?'on':''}" onclick="mode='${k}';go()">${icx(i,20)}<span>${n}</span></button>`).join('')}</div><div class="flt">`;
 if(mode!=='chart')h+=`<select aria-label="หมวด" onchange="cat=this.value;prac=0;wi=0;go()">${catOpts()}</select>`;
 if(ds==='a')h+=mode==='chart'?seg('ชุดตัวอักษร',[['h','ฮิระงะนะ'],['k','คะตะคะนะ']],ks==='k'?'k':'h',v=>`ks='${v}';go()`):seg('ชุดตัวอักษร',[['h','ฮิระงะนะ'],['k','คะตะคะนะ'],['all','ทั้งสองแบบ']],ks,v=>`ks='${v}';wi=0;go()`);
 if(mode==='quiz'&&ds!=='a')h+=seg('แบบคำถาม',[['read','ตอบคำอ่าน'],['mean','ตอบความหมาย']],qt,v=>`qt='${v}';go()`);
 return h+`</div><div class="mhint">${m[3]}</div>`}
function pathHtml(sts){const m=Object.fromEntries(sts),L=['k','w','v'],A=m.a||{lr:0,t:0,due:0},t5=L.reduce((a,k)=>a+m[k].t,0),l5=L.reduce((a,k)=>a+m[k].lr,0),d5=L.reduce((a,k)=>a+m[k].due,0),pa=A.t?A.lr/A.t:0,p5=t5?l5/t5:0;
 return `<div class="path"><button type="button" class="pc big1" data-testid="path-kana" onclick="openDs('a')"><div class="pn">1</div><div class="pb"><div class="pg">あ ア</div><b>${DS.a.n}</b>${pa>=.8?'<span class="bd b2">ผ่านแล้ว</span>':'<span class="bd b1">เริ่มที่นี่</span>'}<div class="st">ก่อนเริ่ม · เรียนทีละแถว 5 ตัว มีตารางและเสียงอ่าน</div><div class="st">พื้นฐาน ${A.lr}/${A.t} จำได้แม่น${A.due?' · ทบทวน '+A.due:''}</div><div class="bar"><i style="width:${pa*100}%"></i></div></div></button>
 ${['n5','n4','n3'].map(l=>l!==LV?lvCard(l):`<button type="button" class="pc" data-testid="path-${l}" onclick="openLv()"><div class="pn">2</div><div class="pb"><b>${LEVELS[LV].n}</b>${LV!=='n5'?'<span class="bd b1">กำลังเรียน</span>':''}${p5>=.8?'<span class="bd b2">ผ่านแล้ว</span>':pa>=.8?'<span class="bd b3">พร้อมแล้ว</span>':''}<div class="st">คำศัพท์ · คันจิ · บทสนทนา · ไวยากรณ์</div><div class="st">${l5}/${t5} จำได้แม่น${d5?' · ทบทวน '+d5:''}</div><div class="bar"><i style="width:${p5*100}%"></i></div></div><div class="pg2">${LEVELS[LV].g}</div></button>`).join('')}</div>`}
function openLv(){tab='learn';nv('n5');window.scrollTo(0,0)}
// หน้ารวมของแท็บเรียน (view='path'): ปุ่มเรียนต่อจากหมวดล่าสุด + เส้นทางเรียน (คานะ → ระดับที่เรียน → ระดับอื่น)
const LP_MAP='<div class="lpbox"><div class="lptrail" data-testid="learn-trail" role="region" aria-label="แผนที่เดือนนี้" tabindex="0"></div><button type="button" class="lpnow" data-testid="plan-today" hidden>กลับไปวันนี้</button></div>';
function renderPath(){const sts=Object.keys(DS).map(k=>[k,dsStat(k)]),due=sts.reduce((a,x)=>a+x[1].due,0),ln={...DN,d:'บทสนทนา',g:'ไวยากรณ์'}[M.last]||DN.k,k=lpKind(),app=document.getElementById('app'),hd=`<h1>เรียน</h1><div class="st">กำลังเรียนระดับ ${LEVELS[LV].n}${due?' · ถึงเวลาทบทวน '+due+' ข้อ':''}</div>`;
 if(!renderPath.on){renderPath.on=1;scrOn(lpRe)}
 if(k==='list'){app.innerHTML=`${hd}<div class="lpgos"><button class="big" onclick="resume()">${due>0?'ทบทวน '+due+' ข้อที่ถึงเวลา':'เรียนต่อ · '+ln} →</button>${planOpenHtml()}</div><h2>เส้นทางเรียน</h2>${pathHtml(sts)}`;lpKey=lpSig();return}
 if(k==='wide')app.innerHTML=`<div class="lpl lpw"><div class="lpside"><div class="lphd">${hd}</div>${lpHtml(due,true)}<div class="lplv${lpFold.l?' lpshut':''}" data-fold="l"><div class="lplh"><span>ระดับที่เรียน <b>${LEVELS[LV].n}</b></span>${lpFoldBtn('l')}</div>${pathHtml(sts)}</div></div>${LP_MAP}</div>`,lpStack(),lpFoldSwipe(),app.querySelector('.lplv').addEventListener('click',e=>{if(lpFold.l&&e.target.closest('.path')){e.stopPropagation();lpFoldGo('l')}},true);
 else{app.innerHTML=`<div class="lpl lpv${lpUp?' lpup':''}"><div class="lphd">${hd}</div>${LP_MAP}<div class="lpsheet">${lpMini(due)}<div class="lpbody lpside" id="lpbody">${lpHtml(due)}${pathHtml(sts)}</div></div></div>`;lpGrab()}
 lpMap()}
// iPad แนวตั้ง: แผ่นตารางเลื่อนขึ้นจากล่าง (เจ้าของเลือก 2026-12-26) หุบ = งานถัดไปกับปุ่มเริ่ม กาง = ตารางวันนี้และการ์ดระดับ · แตะ ปัดขึ้น/ลง หรือ Esc · test e2e.js "แผนที่แผ่นเลื่อนขึ้น"
let lpUp=false;
function lpMini(due){const L=lpPlan(due),nx=L.find(x=>!x.ok);
 return `<div class="lpmini"><div class="lpnext">${lpHead(L)}<div class="lpt2">${nx?`ต่อไป ${nx.n} · ${nx.c}`:'ครบทุกข้อแล้ว'}</div><div class="lpdots" aria-hidden="true">${L.map(x=>`<i${x.ok?' class="lpdn"':''}></i>`).join('')}</div></div><button type="button" class="lptg" data-testid="plan-sheet" aria-label="${LP_TG[+lpUp]}" aria-expanded="${lpUp}" aria-controls="lpbody" onclick="lpSheet(!lpUp)"></button>${nx?`<button type="button" class="lpstart" data-testid="plan-sheet-go" onclick="${nx.go}">${nx.b}</button>`:''}</div>`}
const LP_TG=['กางตารางเรียนวันนี้','หุบตารางเรียนวันนี้'],lpHead=L=>`<h2>ตารางเรียนวันนี้ <small>${new Date().toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'short'})}</small><em>เสร็จ ${L.filter(x=>x.ok).length}/${L.length}</em></h2>`;
function lpSheet(up){const v=document.querySelector('#app .lpv'),t=v&&v.querySelector('.lptrail'),s=v&&v.querySelector('.lpsheet');if(!v||up===lpUp)return;
 const keep=v.querySelector('.lpnow').hidden,a=s.getBoundingClientRect().top;lpUp=up;v.classList.toggle('lpup',up);const g=v.querySelector('.lptg');g.setAttribute('aria-expanded',up);g.setAttribute('aria-label',LP_TG[+up]);const d=a-s.getBoundingClientRect().top;
 const done=()=>{if(t.isConnected&&t.onscroll)t.onscroll()};
 if(keep)pmBack(t,true);if(matchMedia('(prefers-reduced-motion: reduce)').matches)done();else s.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=done}
// iPad แนวนอน: หุบ/กางตารางเรียน (p ม้วนเก็บแบบกระดาษเควส) และการ์ดระดับ (l หุบเป็นกองซ้อน กางไปทางขวา) แยกกัน (เจ้าของขอ 2026-12-27) · จำในเครื่องนี้ kn_lpfold ไม่ซิงก์ · test e2e.js "หุบกาง"
const lpFold=Object.fromEntries([...(readStr('kn_lpfold')||'')].map(k=>[k,true])),LP_FN={p:['fold-plan','ตารางเรียนวันนี้'],l:['fold-levels','การ์ดระดับ']},lpFoldTx=k=>(lpFold[k]?'กาง':'หุบ')+LP_FN[k][1];
const lpFoldBtn=k=>`<button type="button" class="lpfold" data-testid="${LP_FN[k][0]}" aria-expanded="${!lpFold[k]}" aria-label="${lpFoldTx(k)}" onclick="lpFoldGo('${k}')"></button>`;
function lpFoldGo(k){const w=document.querySelector(`#app .lpw [data-fold="${k}"]`),g=w.querySelector('.lpfold'),mv=LP_MV[k],from=mv.at(w);w.getAnimations({subtree:true}).filter(a=>a.id==='lpfold').forEach(a=>{a.onfinish=null;a.cancel()});
 lpFold[k]=!lpFold[k];writeStr('kn_lpfold',Object.keys(lpFold).filter(x=>lpFold[x]).join('')||null);g.setAttribute('aria-expanded',!lpFold[k]);g.setAttribute('aria-label',lpFoldTx(k));
 w.classList.remove('lpmov');w.classList.toggle('lpshut',!!lpFold[k]);lpStack();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)mv.go(w,from,!!lpFold[k])}
// หุบเป็นกองแล้ว โปรแกรมอ่านจอและปุ่ม Tab เจอแค่ปุ่มกาง · แตะกองด้วยนิ้วยังกางได้ · test e2e.js "การ์ดเรียนเป็นปุ่มจริง"
function lpStack(){const q=document.querySelector('#app .lplv .path');q.setAttribute('aria-hidden',!!lpFold.l);q.querySelectorAll('.pc').forEach(e=>{e.tabIndex=lpFold.l?-1:0})}
// นิ้ว: ลากม้วนขึ้น/ลง · ปัดกองการ์ดไปขวา/ซ้าย (เกิน 24 px) · ทิศที่ไม่มีผลก็ไม่เปลี่ยนแท็บ · test e2e.js "หุบกาง"
function lpFoldSwipe(){const go=(k,d,shut)=>Math.abs(d)>=24&&(shut!==!!lpFold[k]&&lpFoldGo(k),true);lpSwipe(document.querySelector('#app .lproll'),(dx,dy)=>go('p',dy,dy<0));lpSwipe(document.querySelector('#app .lplv'),dx=>go('l',dx,dx<0))}
const lpMv=(e,kf,ms,easing)=>e.animate(kf,{id:'lpfold',duration:ms,easing});
const LP_ROLL=[12,24]; // ความหนาของม้วน (px) ตอนคลี่สุด · ตอนม้วนเก็บหมด · ค่าเดียวกับ .lproll ใน css/style.css
// ท่าหุบกาง: at = อ่านที่อยู่ตอนนี้ (รวมกลางอนิเมชัน) · go = เล่นจากที่อยู่นั้นไปท่าใหม่
const LP_MV={
 // ม้วนกระดาษ: รายการอยู่กับที่ ม้วนไล่ทับขึ้นไป หนาขึ้นตามพื้นที่กระดาษที่ม้วนแล้ว (พื้นที่หน้าตัดม้วน = ความยาว × ความหนากระดาษ) ลายบนม้วนหมุนตามระยะที่ม้วน
 p:{at:w=>w.classList.contains('lpshut')&&!w.classList.contains('lpmov')?0:w.querySelector('.lprows').getBoundingClientRect().height,
  go(w,h0,shut){const r=w.querySelector('.lprows'),o=w.querySelector('.lproll'),[a,b]=LP_ROLL;w.classList.remove('lpshut');const H=r.getBoundingClientRect().height,h1=shut?0:H;w.classList.toggle('lpshut',shut);w.classList.add('lpmov');
   const F=[...Array(13)].map((_,i)=>h0+(h1-h0)*i/12),ms=400,ez='cubic-bezier(.45,.05,.35,1)';lpMv(o,F.map(h=>({height:Math.sqrt(a*a+(b*b-a*a)*(1-h/H))+'px'})),ms,ez);lpMv(o.firstChild,F.map(h=>({backgroundPosition:`0 0,0 ${(h-H).toFixed(1)}px`})),ms,ez);
   lpMv(r,F.map(h=>({height:h+'px',overflow:'hidden'})),ms,ez).onfinish=()=>w.classList.remove('lpmov')}},
 // กองการ์ด: ท่ากองอยู่ใน css (.lplv.lpshut) · เลื่อนแต่ละใบจากที่เดิมไปที่ใหม่ ใบไกลใช้เวลานานกว่านิดหนึ่ง
 l:{at:w=>[...w.querySelectorAll('.path>.pc')].map(e=>e.getBoundingClientRect().left),
  go(w,x0){w.querySelectorAll('.path>.pc').forEach((e,i)=>{const d=x0[i]-e.getBoundingClientRect().left;if(d)lpMv(e,[{transform:`translateX(${d}px)`},{transform:'none'}],300+i*40,'cubic-bezier(.4,.1,.2,1)')})}}};
// ลากแผ่น: ปัดขึ้นกาง ปัดลงหุบ (เกิน 24 px) · แตะเฉยๆ เป็นหน้าที่ของปุ่ม
const lpGrab=()=>lpSwipe(document.querySelector('#app .lpmini'),(dx,dy)=>Math.abs(dy)>=24&&(lpSheet(dy<0),true));
// ปัดบนชิ้น m: f(dx,dy) ตอนยกนิ้ว คืน true = เป็นการปัด ไม่นับเป็นแตะ · ชิ้นที่ใช้ต้องมี touch-action:none · ชิ้นที่ไม่ให้ปัดแล้วเปลี่ยนแท็บ ใส่ในรายการที่ swOk (js/core.js) ไม่รับ
function lpSwipe(m,f){let t=-1e9;
 m.onpointerdown=e=>{const x=e.clientX,y=e.clientY,end=u=>{removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(u.type!=='pointercancel'&&f(u.clientX-x,u.clientY-y))t=u.timeStamp};addEventListener('pointerup',end);addEventListener('pointercancel',end)};
 m.addEventListener('click',e=>{if(e.timeStamp-t<350){e.stopImmediatePropagation();e.preventDefault()}},true)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lpUp&&tab==='learn'&&!document.querySelector('.cov')&&document.querySelector('#app .lpv')){lpSheet(false);document.querySelector('#app .lptg').focus()}});
// จอเล็ก: แผนที่เดือนเป็นหน้าย่อยเต็มจอ (view='pm') เข้าจากปุ่มแผนที่ข้างปุ่มเรียนต่อ · จอใหญ่แผนที่อยู่ในหน้าเรียนเลย
function planMapGo(){PL=null;tab='learn';view=lpKind()==='list'?'pm':'path';render();window.scrollTo(0,0)}
function renderPm(){if(lpKind()!=='list'){view='path';return renderPath()}document.getElementById('app').innerHTML=NAV()+LP_MAP;lpMap()}
// หน้าเรียน iPad: ตารางเรียนวันนี้ + ระดับ + แผนที่เดือน (js/planmap.js) · แผนที่เต็มจอทั้งสองแนว: แนวนอนตารางลอยซ้าย (เจ้าของเลือกแบบ ข 2026-12-26) แนวตั้งเป็นแผ่นเลื่อนขึ้นจากล่าง (แบบ ก 2026-12-26)
// ตาราง = งานหลักของวัน + คำที่ถึงเวลาทบทวน + ภารกิจรายวันฝั่งเรียน (pall ไม่รวมเซียมซี/ให้อาหาร) ทำแล้วนับในสมุดเควสด้วย · test e2e.js "หน้าเรียนตารางวันนี้"
// ขนาดจอเปลี่ยน: ผังเปลี่ยน = วาดหน้าใหม่ · ผังเดิมแต่ที่ว่างเปลี่ยน = จัดแผนที่ใหม่ ตารางไม่ถูกวาดซ้ำ · test e2e.js "หมุนจอ หน้าเรียน"
let lpKey='';
const lpKind=()=>scrTall(700)?'tall':scrWide(900,600)?'wide':'list';
const lpSig=()=>{const t=document.querySelector('#app .lptrail');return [lpKind(),innerWidth,innerHeight,t?t.clientWidth:0,t?Math.round(t.getBoundingClientRect().top+scrollY):0,Math.round(document.getElementById('nav').getBoundingClientRect().top)].join()};
function lpRe(){if(tab!=='learn'||(view!=='path'&&view!=='pm'))return;const t=document.querySelector('#app .lptrail'),same=lpKey.split(',')[0]===lpKind();if(same&&(!t||lpSig()===lpKey))return;pmHold(t);if(same)lpMap();else{render();pmHeld=null}}
const LP_MIN=340; // แผนที่เตี้ยสุดที่เห็นป้ายวันนี้เต็มใบพร้อมป้ายข้างหน้า (px)
function lpMap(){const t=document.querySelector('#app .lptrail'),k=lpKind(),room=document.getElementById('nav').getBoundingClientRect().top-t.getBoundingClientRect().top-scrollY,m=document.querySelector('#app .lpsheet .lpmini');
 t.style.height=Math.max(k==='list'?200:LP_MIN,Math.floor(room-(k==='list'?12:0)))+'px';if(m)m.closest('.lpv').style.setProperty('--lpm',m.offsetHeight+'px');lpKey=lpSig();planMap(t,m?m.offsetHeight:0)}
const LP_SUB={rev:'นับคำตอบที่ถูกวันนี้',neu:'คำศัพท์และคันจิใหม่ตามเส้นทาง',dlg:'บทสนทนาถัดไปของระดับ'};
function lpPlan(due){pens();const d=M.pet.d,m0=planOf(planToday())[0],L=[{id:'main',n:m0.v,s:'งานหลักวัน'+new Date().toLocaleDateString('th-TH',{weekday:'long'}).replace('วัน',''),p:m0.ok?1:m0.n/m0.t,c:(m0.ok?m0.t:m0.n)+'/'+m0.t,ok:m0.ok,go:'planGo()',b:'เริ่ม'},{id:'due',n:due?'ทบทวนคำที่ถึงเวลา':'ไม่มีคำค้างทบทวน',s:'ทุกหมวด · ตอบถูกแล้วเว้นระยะทบทวน',p:due?0:1,c:due?'เหลือ '+due+' ข้อ':'ครบแล้ว',ok:!due,go:'resume()',b:'ทบทวน'}];
 pall().filter(m=>m.id!=='omi'&&m.id!=='care').forEach(m=>{const t=m.t(),v=Math.min(d[m.id]||0,t);L.push({id:m.id,n:m.n,s:LP_SUB[m.id]||'ภารกิจพิเศษวันนี้',p:v/t,c:v+'/'+t,ok:!!d.done[m.id]||v>=t,go:m.go,b:'เริ่ม'})});return L}
function lpHtml(due,fold){const L=lpPlan(due);
 return `<section class="lpplan${fold&&lpFold.p?' lpshut':''}" data-fold="p" data-testid="learn-plan" aria-label="ตารางเรียนวันนี้">${fold?`<div class="lplh">${lpHead(L)}${lpFoldBtn('p')}</div>`:lpHead(L)}<div class="lprows">${L.map(x=>`<div class="lprow${x.ok?' ok':''}${x.id==='main'?' lpmain':''}" data-testid="plan-${x.id}"><span class="lpck" aria-hidden="true">${x.ok?icx('check',16):''}</span><span class="lpn"><b>${x.n}</b><small>${x.s}</small></span><span class="lppg"><span class="bar"><i style="width:${x.p*100}%"></i></span><small>${x.c}</small></span><button type="button" onclick="${x.go}">${x.ok?'ทำแล้ว':x.b}</button></div>`).join('')}</div>${fold?'<div class="lproll" aria-hidden="true" onclick="lpFoldGo(\'p\')"><i></i></div>':''}</section>`}
function gsec(){const s=gstat();return `<button type="button" class="pc" data-testid="section-g" onclick="openDs('g')"><div class="pb"><b>ไวยากรณ์</b><div class="st">${s.lr}/${s.t} บทจำได้แม่น${s.due?' · ทบทวน '+s.due:''}</div><div class="bar"><i style="width:${s.t?s.lr/s.t*100:0}%"></i></div></div><div class="pg2">法</div></button>`}
function renderLv(){const m=Object.fromEntries(Object.keys(DS).map(k=>[k,dsStat(k)])),L=['k','w','v'],t=L.reduce((a,k)=>a+m[k].t,0),l=L.reduce((a,k)=>a+m[k].lr,0);
 const sec=(k,s,g)=>`<button type="button" class="pc" data-testid="section-${k}" onclick="openDs('${k}')"><div class="pb"><b>${k==='d'?'บทสนทนา':DS[k].n}</b><div class="st">${k==='d'?otbOn()?`อ่านแล้ว ${otbN()} จาก ${D.length} บท · อยู่ในมือถือ`:D.length+' บทสนทนา':m[k].lr+'/'+m[k].t+' จำได้แม่น'+(m[k].due?' · ทบทวน '+m[k].due:'')}</div>${k==='d'?'':`<div class="bar"><i style="width:${m[k].t?m[k].lr/m[k].t*100:0}%"></i></div>`}</div><div class="pg2">${g}</div></button>`;
 document.getElementById('app').innerHTML=NAV()+`<div class="st">จำได้แม่นรวม ${l}/${t} · เนื้อหาเขียนเอง</div><div class="bar"><i style="width:${t?l/t*100:0}%"></i></div><div class="path" style="margin-top:14px">${sec('k','','漢')}${sec('w','','語')}${sec('v','','文')}${sec('d','',otbOn()?OTA_PHONE:'話')}${gsec()}</div>`}
function dsStat(k){const s=readJSON(DS[k].key,{})||{};const n=Date.now();let seen=0,lr=0,due=0;const L=k==='a'?DS[k].d.filter(x=>x.g==='b'):DS[k].d;L.forEach(x=>{const r=s[x.k];if(r){seen++;if(r.b>=MASTERY)lr++;if(r.d<=n)due++}});return{seen,lr,due,t:L.length}}
function openDs(k){PL=null;M.last=k;saveM();if(k==='d'&&otbOn())return dlgGo();tab='learn';nv(k);window.scrollTo(0,0)}
// ฝึกเขียน: นับเฉพาะตัวที่ลงมือเขียน
function wrNext(){if(st.some(a=>a&&a.length)){ptrack('write');tick()}wi++;ci=0;st=[];planWrote();render();planPop()}
function resume(){openDs(M.last&&(DS[M.last]||M.last==='d'||M.last==='g')?M.last:'k')}
function renderLearn(){
 const p=pool(),seen=p.filter(x=>S[x.k]).length,lr=p.filter(x=>S[x.k]&&S[x.k].b>=MASTERY).length;
 if(!cur)cur=pick1();
 if(cur&&mode==='quiz'&&!ch)mkch();
 let h=NAV()+planBan()+`<div class="st" data-testid="learn-progress">เจอแล้ว ${seen}/${p.length} · จำได้แม่น ${lr}</div><div class="bar"><i style="width:${p.length?lr/p.length*100:0}%"></i></div>`;
 h+=modeBar();
 if(mode==='chart'&&ds==='a'){h+=chartHtml()}
 else if(mode==='write'&&p.length){const x=p[wi%p.length],cs=[...x.k].filter(c=>SV[c]),c0=cs.length?cs[ci%cs.length]:x.k[0];
  h+=`<div class="wi" data-testid="write-prompt"><div class="d" style="margin:0"><b>${rds(x)[0]}</b>${rds(x)[1]?' ・ '+rds(x)[1]:''}<br>${x.m}</div>${spHtml(x)}</div><div class="tb"><div class="seg"><button class="${tool==='pen'?'on':''}" data-testid="write-pen" onclick="tool='pen';render()">${IPEN}</button><button class="${tool==='er'?'on':''}" data-testid="write-eraser" onclick="tool='er';render()">${IER}</button></div>${tool==='er'?`<input type="range" min="6" max="40" value="${esz}" oninput="esz=+this.value">`:`<span style="flex:1"></span>`}<button class="ic" data-testid="write-guide" onclick="guide=guide?0:1;render()">${guide?IC.eye:IC.eyeoff}</button></div><div class="card nw" style="padding:10px;min-height:0"><div class="sheet" data-testid="write-sheet">${CELLS.map((sp,i)=>`<div class="cell">${cellSvg(c0,sp)}<canvas data-testid="write-canvas" data-c="${i}" width="200" height="200"></canvas></div>`).join('')}</div>${cs.length>1?`<div class="btns" style="margin-top:10px">${cs.map((c,i)=>`<button style="background:${c===c0?'var(--ac)':'var(--mut)'};font-size:22px;padding:8px" onclick="ci=${i};st=[];render()">${c}</button>`).join('')}</div>`:''}</div><button class="big" data-testid="write-next" onclick="wrNext()">ตัวต่อไป →</button>`}
 else if(!cur){h+=`<div class="card"><div class="k">${ic(P.star,72)}</div><div class="d">ทบทวนครบตามรอบแล้ว<br>กลับมาใหม่ทีหลังได้เลย</div><button class="lk" onclick="prac=1;go()">ฝึกสุ่มต่ออีกนิด</button></div>`}
 else if(mode==='card'){
  h+=`<div class="card" data-testid="study-card" ${fl?'':'onclick="fl=true;render()"'}><div class="k" data-testid="study-term" style="${cur.k.length>2?'font-size:'+Math.max(34,Math.floor(200/cur.k.length))+'px':''}">${cur.k}</div>`;
  if(!fl)h+=`<div class="hint">แตะเพื่อดูคำอ่านและความหมาย</div>`;
  else h+=`<div class="d" data-testid="card-answer"><b>${rds(cur)[0]}</b><br>${rds(cur)[1]?rds(cur)[1]+'<br>':''}${cur.m}${cur.s==='c'?' *':''}<div class="st">หมวด: ${cur.c}</div></div>${spHtml(cur)}${mnHtml(cur)}${exHtml(cur)}<div class="btns"><button data-testid="grade-unsure" onclick="event.stopPropagation();grade(false)">ยังไม่แน่ใจ</button><button class="g" data-testid="grade-know" onclick="event.stopPropagation();grade(true)">จำได้</button></div>`;
  h+=`</div>`}
 else{
  h+=`<div class="card" data-testid="quiz-card"><div class="k" data-testid="study-term" style="${cur.k.length>2?'font-size:'+Math.max(34,Math.floor(200/cur.k.length))+'px':''}">${cur.k}</div><div class="q">${(ds==='a'||qt==='read')?'คำอ่านคือข้อไหน':'ความหมายคือข้อไหน'}</div><div class="ch${ch.every(c=>[...c.t].length<=12)?' ch2':''}">`;
  ch.forEach((c,i)=>{const s=ans===null?'':c.ok?'r':(ans===i?'w':'');h+=`<button class="${s}" data-testid="quiz-choice"${s?` data-result="${s==='r'?'correct':'wrong'}"`:''} onclick="pick(${i})">${c.t}</button>`});
  h+=`</div>`;
  if(ans!==null&&!ch[ans].ok)h+=pcmHtml(cmf)+`<div class="btns"><button class="nx" data-testid="quiz-next" onclick="go()">ข้อต่อไป</button></div>`;
  h+=`</div>`}
 h+=`<details class="ft"><summary>ระบบทบทวนทำงานอย่างไร</summary><p>ระบบทบทวนแบบเว้นระยะ: ตอบถูกต่อเนื่องจะห่างขึ้นเรื่อยๆ (10 นาที → 1 → 3 → 7 → 16 → 35 → 75 → 150 วัน) ตอบผิดจะกลับมาเร็วขึ้น · &quot;จำได้แม่น&quot; = ตอบถูกจนช่วงห่างถึง 7 วัน · ความคืบหน้าเก็บในเบราว์เซอร์เครื่องนี้<br>พบข้อมูลผิด แจ้งเราได้ทางอีเมลในหัวข้อติดต่อเราของ <a href="terms.html#contact" target="_blank" rel="noopener">ข้อกำหนดการใช้งาน</a><br>คำศัพท์ บทสนทนา และไวยากรณ์เขียนขึ้นเองสำหรับแอปนี้</p></details><div class="ft" style="margin-top:6px">ลำดับขีดจาก <a href="https://kanjivg.tagaini.net" target="_blank" rel="noopener">KanjiVG</a> (CC BY-SA 3.0) · ดูเครดิตเต็มที่ โปรไฟล์ › ลิขสิทธิ์และเครดิต</div>`;
 document.getElementById('app').innerHTML=h;if(mode==='write')initCv()}
