// ภารกิจรายวัน · รับ Energy (+ โคบัง js/koban.js) · ความสนิทและร่าง · เหรียญ · ถึงเป้ารายวัน · แยกจาก js/pet.js (ถอนวัชพืชข้อ 13)
// ทบทวนอย่างน้อย PMIN ข้อ (= เป้าต่ำสุดที่ให้เลือกตอนตั้งค่า GPRE) แม้ตั้งเป้าต่ำกว่า เพราะรางวัลเท่าเดิม (เจ้าของอนุมัติ 2026-12-08 E3)
const PMIN=5;
const PM=[{id:'rev',n:'ทบทวนให้ถูก',e:20,ic:'check',go:"pgo('k')",t:()=>Math.max(PMIN,M.goal)},{id:'neu',n:'เจอคำ/คันจิใหม่',e:20,ic:'sprout',go:"pgo('w')",t:()=>Math.max(3,Math.round(M.goal/2))},{id:'dlg',n:'อ่านบทสนทนาจบ 1 บท',e:30,ic:'book',go:"pgo('d')",t:()=>1}];
// ภารกิจพิเศษวันนี้ 2 อย่าง (เจ้าของอนุมัติ 2026-12-09): สุ่มตามวันที่จาก PSP ทุกเครื่องได้ชุดเดียวกัน · ได้ 10 Energy + 3 โคบัง · ครบ 5 อย่าง +10 โคบัง (js/koban.js kbClaim)
// ตัวนับใน M.pet.d: write (เขียนแล้วกดตัวต่อไป) gram (ไวยากรณ์จบชุด) combo (ถูกติดกันมากสุดวันนี้ · cbn = ตอนนี้) miss (ถูกในหมวดผิดบ่อย) place (ถูกคำหมวดของที่ที่อยู่) care (ให้อาหาร)
const PSP=[{id:'write',n:'ฝึกเขียนตามลำดับขีด 3 ตัว',ic:'pen',go:"pgoW()",t:()=>3},{id:'gram',n:'ทำแบบฝึกไวยากรณ์จบ 1 ชุด',ic:'book',go:"pgo('g')",t:()=>1},
 {id:'combo',n:'ตอบถูกติดกัน 10 ข้อ',ic:'flame',go:'resume()',t:()=>10},{id:'miss',n:'ทบทวนคำที่เคยผิดให้ถูก 5 ข้อ',ic:'alert',go:"goMis('k')",t:()=>5},
 {id:'place',n:'ตอบถูกคำหมวดของที่ที่แมวอยู่ 5 ข้อ',ic:'ticket',go:'placeCats()?resume():placeAsk()',t:()=>5},{id:'care',n:'ให้อาหารสัตว์เลี้ยง 1 ครั้ง',ic:'rice',go:'pfeed()',t:()=>1}].map(m=>({...m,e:10,sp:1}));
function pspPick(day){const R=seedRng(strHash(day));R();R();R();const a=Math.floor(R()*PSP.length);let b=Math.floor(R()*(PSP.length-1));if(b>=a)b++;return [PSP[a].id,PSP[b].id]}
const pall=()=>{const d=M.pet&&M.pet.d;return [...PM,...((d&&d.sp)||[]).map(id=>PSP.find(x=>x.id===id)).filter(Boolean)]};
function pgoW(){tab='learn';nv('k');mode='write';render()}
// d.done = ภารกิจที่ทำครบแล้ว · d.cl = ภารกิจที่กด "รับ" Energy แล้ว (ทำครบแล้วต้องกดรับเองที่หน้าแรก แมวดีใจตอนกด) · วันเก่าที่ไม่มี cl ได้ Energy ไปตอนทำครบแล้ว จึงนับว่ารับแล้ว
function pens(){const p=M.pet,k=dstr(new Date());if(!p.d||p.d.date!==k)p.d={date:k,rev:0,neu:0,dlg:0,done:{},cl:{},r:[]};else if(!p.d.cl)p.d.cl={...p.d.done};if(!p.d.sp)p.d.sp=pspPick(k)}
// v = ค่าสูงสุดของวัน (combo) · ไม่ใส่ = นับเพิ่ม 1
function ptrack(k,v){if(!M.pet||!M.pet.name)return;pens();const p=M.pet;p.d[k]=v==null?(p.d[k]||0)+1:Math.max(p.d[k]||0,v);pall().forEach(m=>{if(!p.d.done[m.id]&&(p.d[m.id]||0)>=m.t()){p.d.done[m.id]=1;toast(IC.ok+' '+m.n+' สำเร็จ · กด "รับ" ที่หน้าแรกได้ +'+m.e+' Energy')}});saveM();if(typeof navUpdate==='function')navUpdate()}
// กดรับ Energy ของภารกิจที่ทำครบ: ความสนิท +2 แมวดีใจ และข้อความเด้งบอกความรู้สึกของสัตว์เลี้ยง
const PFEEL=['ภูมิใจในตัวเธอนะ','มีแรงขึ้นเยอะเลย','ดีใจจนนั่งไม่ติด','รู้สึกอุ่นใจ','อารมณ์ดีขึ้นมาก'];
function pclaim(id){const p=M.pet;if(!p)return;pens();const m=pall().find(x=>x.id===id);if(!m)return;if(!p.d.done[id]||p.d.cl[id])return;p.d.cl[id]=1;p.energy+=m.e;pbond(2);const kb=kbClaim(id);pcue('happy',1800);
 toast(icx('bolt',16)+' +'+m.e+' Energy · '+p.name+PFEEL[Math.floor(Math.random()*PFEEL.length)]+(kb?' · +'+kb+' โคบัง':''));saveM();render()}
const punclaimed=()=>{const p=M.pet;if(!p||!p.name||!p.d||p.d.date!==dstr(new Date()))return 0;const cl=p.d.cl||p.d.done;return pall().filter(m=>p.d.done[m.id]&&!cl[m.id]).length};
// ถูกติดกัน: ผิด = เริ่มนับใหม่ (ควิซ การ์ด ไวยากรณ์)
function pcombo(ok){if(!M.pet||!M.pet.name)return;pens();const d=M.pet.d;d.cbn=ok?(d.cbn||0)+1:0;if(ok)ptrack('combo',d.cbn);else saveM()}
function pdd(i){if(!M.pet||!M.pet.name)return;pens();if(!M.pet.d.r.includes(i)){M.pet.d.r.push(i);ptrack('dlg')}render()}
// ปุ่ม "ให้อาหาร" บนการ์ดหน้าแรก: เปิดหน้าต่างตู้กับข้าว (js/shop.js feedOpen) · ตู้ว่าง = แมวขออาหาร
function pfeed(){feedOpen()}
function pmast(){let n=0;for(const k in DS)n+=Object.values(readJSON(DS[k].key,{})||{}).filter(v=>v&&v.b>=MASTERY).length;return n}
// เพิ่มความสนิท ถ้าข้ามไปร่าง 2/3 สัตว์เลี้ยงพูดข้อความเด้ง
function pbond(n){const p=M.pet,a=pstage(p.bond);p.bond+=n;const z=pstage(p.bond);if(z>a){pcue('happy',2400);toast(IC.paw+' '+pline(p,z===2?'lv2':'lv3',false))}}
// เหรียญ 🥉25 🥈100 🥇250 ตามจำนวนที่จำได้แม่นรวม (เรียกหลังตอบข้อ) ครั้งแรกที่เช็กจะจำระดับปัจจุบันไว้เฉยๆ ไม่เด้งย้อนหลัง
function pbadge(){const p=M.pet;if(!p||!p.name)return;const n=pmast(),lv=n>=250?3:n>=100?2:n>=25?1:0;
 const kb=kbMast(1),kt=kb?' · +'+kb+' โคบัง':'';
 if(p.bd==null){p.bd=lv;saveM()}else if(lv>p.bd){p.bd=lv;saveM();pcue('happy',2400);toast(IC.medal+' '+pline(p,['','b25','b100','b250'][lv],false)+kt);return}
 if(kb)toast(icx('koban',16,'kb-i')+' จำได้แม่นเพิ่ม'+kt)}
// ถึงเป้ารายวัน: ถ้า streak ครบ 3/7/30 วันใช้ประโยค streak ไม่งั้นใช้ประโยคถึงเป้า
function pgoal(){const p=M.pet;if(!p||!p.name){toast(IC.star+' ถึงเป้าวันนี้แล้ว!');return}kbStreak();pcue('happy',2400);toast(IC.star+' '+pline(p,{3:'s3',7:'s7',30:'s30'}[streak()]||'goal',false))}
