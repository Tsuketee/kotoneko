// สัตว์เลี้ยง: บทพูด การ์ดบนหน้าแรก แมวพิกเซล · ตั้งค่าครั้งแรกอยู่ js/onboard.js · ภารกิจ/ความสนิทอยู่ js/rewards.js
function pgo(x){tab='learn';nv(x)}
function ptr(p){if(p.trait==null||!TR[p.trait]){p.trait=Math.floor(Math.random()*TR.length);p.rv=dstr(new Date());saveM()}return TR[p.trait]}
// เลือกประโยคของสัตว์เลี้ยงตามช่วง/เหตุการณ์ (key ดูใน js/data/pet-lines.js)
// stable=true: เลือกให้คงที่ภายใน 1 ชั่วโมง (ใช้กับกล่องคำพูดที่วาดซ้ำบ่อย) / false: สุ่มทุกครั้ง (ใช้กับข้อความเด้งตอนเกิดเหตุการณ์)
// สุ่มแบบไม่ซ้ำ N ประโยคล่าสุดของช่องเดียวกัน (N = ครึ่งหนึ่งของคลัง ไม่เกิน 5 · test e2e.js "สุ่มไม่ซ้ำประโยคล่าสุด")
// ช่องตัวแปร: {n} = จำนวนข้อที่ตอบถูกวันนี้ · {kanji} = คันจิที่ตอบถูกล่าสุดวันนี้ (หน้าทำข้อส่งตัวที่เพิ่งตอบผิดมาแทน)
//  ประโยคที่มีช่องตัวแปรแต่ยังไม่มีค่า ({n} = 0 หรือยังไม่มีคันจิ) จะไม่ถูกเลือก
const plLast={};
const pvars=p=>({n:(p.d&&p.d.rev)||0,kanji:(p.d&&p.d.lk)||''});
const pfill=(l,v)=>l.replace(/\{n\}/g,v.n).replace(/\{kanji\}/g,v.kanji);
function pline(p,key,stable=true,vo){const V={...pvars(p),...vo},v=(ptr(p).s[key]||[]).filter(l=>(!l.includes('{n}')||V.n>0)&&(!l.includes('{kanji}')||V.kanji));if(!v.length)return'';let i;
 if(stable){const d=new Date(),h=dstr(d)+d.getHours()+key+p.trait;i=strHash(h)%v.length}
 else{const H=plLast[key]||(plLast[key]=[]),N=Math.min(5,Math.floor(v.length/2)),ok=v.map((l,j)=>j).filter(j=>!H.slice(-N).includes(v[j]));i=ok.length?ok[Math.floor(Math.random()*ok.length)]:Math.floor(Math.random()*v.length);H.push(v[i]);if(H.length>8)H.shift()}
 return pfill(v[i],V)}
// โหมดปลอบหลังตอบผิด (รายงานบทพูด: หลังตอบผิด ทุกนิสัยสลับเป็นโหมดปลอบ รวมปากแข็งและขี้เล่น) ขึ้นใต้ข้อที่เพิ่งตอบผิด
// ไม่ขึ้นทุกข้อ: ผิดครั้งแรกตั้งแต่เปิดแอป, ผิดติดกันตั้งแต่ 2 ข้อ หรือสุ่มครึ่งหนึ่ง · ตอบถูกแล้วนับใหม่ · k = ข้อที่เพิ่งตอบ (ใส่ใน {kanji})
let pwr=0,pwn=0;
function pcomfort(k,ok){const p=M.pet;if(!p||!p.name)return'';if(ok){pwr=0;return''}pwr++;pwn++;
 if(!(pwn===1||pwr>=2||Math.random()<.5))return'';return pline(p,'wrong',false,{kanji:k||''})}
const pcmHtml=t=>t?`<div class="pcm" role="status">${icx('paw',18)}<span><b>${M.pet.name}</b> ${t}</span></div>`:'';
const pstage=b=>b<40?1:b<120?2:3;
let psayG=false; // ประโยคล่าสุดเป็นแบบทั่วไปตามช่วงเวลา (ไม่ใช่เหตุการณ์) → ใช้ประโยคประจำสถานที่แทนได้ (js/place.js)
function psay(p,dn){const k=dstr(new Date()),hr=new Date().getHours();ptr(p);psayG=false;
 if(p.last!==k){if(p.lastTs&&(Date.now()-p.lastTs)/864e5>=3)p.back=k;p.last=k}
 p.lastTs=Date.now();saveM();
 if(dn>=3)return pline(p,'done');if(dn===0){if(p.rv===k)return pline(p,'first');if(p.back===k)return pline(p,'back')}
 if(dn>0)return pline(p,'partial');
 return pgen(p,hr)}
// ประโยคทั่วไป (ไม่มีเหตุการณ์): ตามช่วงเวลา · ชั่วโมง 05 09 13 17 21 ใช้ประโยคตามฤดูแบบญี่ปุ่นแทน ไม่ชนกับประโยคประจำสถานที่ที่ใช้ชั่วโมงคู่ (plSay)
function pgen(p,hr){if(hr>=5&&hr%4===1){const l=pline(p,PixelCat.season());if(l){psayG=false;return l}}
 psayG=true;return pline(p,hr<5?'late':hr<11?'morning':hr<15?'noon':hr<21?'evening':'night')}
// ความสะอาด (ออนเซ็น js/onsen.js · ปลดล็อกออนเซ็นแล้ว เฉพาะแมว): pclean = หลอดในการ์ด · pcleanTag = คำในแถวชื่อน้องบน iPhone แทนหลอด (จอเตี้ยแถวนี้เป็นป้ายบนฉาก)
function pcleanTag(){const d=onsDirt();return d==null?'':`<span class="hcl" data-testid="pet-clean-tag">${icx('sparkle',14,'hl-i')}<small>ความสะอาด</small>${onsDirtN(d)}</span>`}
function pclean(){const d=onsDirt();if(d==null)return'';return `<div class="hrl">${icx('sparkle',16,'hl-i')} ความสะอาด<b>${onsDirtN(d)}</b></div><div class="bar cbar" data-testid="pet-clean" role="progressbar" aria-label="ความสะอาด" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${100-d}"><i style="width:${100-d}%"></i></div>`}
let hTab='day'; // แท็บในสมุดเควส: day = วันนี้ · week = สัปดาห์นี้
const QB_SVG='<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="3" width="16" height="18" fill="#8a4b2a"/><rect x="5" y="4" width="14" height="16" fill="#b8693b"/><rect x="4" y="3" width="3" height="18" fill="#6b351c"/><rect x="18" y="5" width="2" height="14" fill="#f3e8d2"/><rect x="9" y="7" width="7" height="7" fill="#f2c94c"/><rect x="11" y="6" width="3" height="1" fill="#f2c94c"/><rect x="8" y="9" width="1" height="3" fill="#f2c94c"/><rect x="16" y="9" width="1" height="3" fill="#f2c94c"/><rect x="11" y="14" width="3" height="1" fill="#f2c94c"/><rect x="11" y="9" width="3" height="3" fill="#e08a1e"/><rect x="4" y="16" width="16" height="2" fill="#5a2c16"/></svg>';
// ปกสมุด (v255 · เจ้าของเลือกแบบ ก ตราทองปั๊มนูน แต่เป็นตราอุ้งมือแมว 2026-12-16 · docs/PET_PIXEL.md): อุ้งมือพิกเซลทอง 3 เฉด ขอบบนสว่าง ขอบล่าง/ขวาเข้ม เงาลึก 1 พิกเซล
const QB_PAW=(()=>{const G=['......##....##......','.....####..####.....','.....####..####.....','.##..####..####..##.','####.####..####.####','####..##....##..####','####............####','.##..............##.','....................','.......######.......','.....##########.....','....############....','...##############...','...##############...','...##############...','...######..######...','....####....####....'],on=(x,y)=>(G[y]||'')[x]==='#',c={h:'',g:'',d:'',s:''};
 G.forEach((r,y)=>[...r].forEach((v,x)=>{if(v!=='#')return;const q=`M${x} ${y}h1v1h-1z`;c.s+=`M${x} ${y+1}h1v1h-1z`;c[!on(x,y-1)?'h':!on(x,y+1)||!on(x+1,y)?'d':'g']+=q}));
 return `<svg viewBox="0 0 20 18" shape-rendering="crispEdges" aria-hidden="true"><path fill="#3c1a08" opacity=".55" d="${c.s}"/><path fill="#d9a333" d="${c.g}"/><path fill="#f6d872" d="${c.h}"/><path fill="#8a5a14" d="${c.d}"/></svg>`})();
const QB_CN='<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 0h12v2H2v10H0z"/><path fill="currentColor" opacity=".8" d="M3 3h5v1H4v4H3z"/><path fill="currentColor" d="M5 5h2v2H5z"/></svg>';
const QB_LID=['tl','tr','bl','br'].map(k=>`<i class="qbk-cn qbk-${k}">${QB_CN}</i>`).join('')+`<div class="qbk-em" data-testid="quest-cover-paw">${QB_PAW}</div><b class="qbk-ct">สมุดเควส</b><small class="qbk-cs">KOTONEKO</small>`;
const qbBtn=()=>{const n=punclaimed();return `<button class="qbk-btn" data-testid="quest-open" aria-label="สมุดเควส${n?' · รับรางวัลได้ '+n:''}" onclick="qbOpen()">${QB_SVG}${n?`<span class="qbk-n" data-testid="quest-badge">${n}</span>`:''}</button>`};
// สมุดเควสกาง 2 หน้า (เจ้าของเลือก 2026-12-16 · docs/PET_PIXEL.md): ซ้าย = บันทึกการเรียน ย้อนดู 12 เดือน · ขวา = ภารกิจ · จอแคบหน้าเดียว สลับด้วยที่คั่น
const QB_RIB='<button class="qbk-x" data-x="1" data-testid="quest-close" aria-label="ปิดสมุดเควส"><svg viewBox="0 0 20 31" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="0" width="16" height="25" fill="#a8332a"/><rect x="2" y="0" width="2" height="25" fill="#7d2219"/><rect x="16" y="0" width="2" height="25" fill="#c9473c"/><path d="M2 25h16v6l-8-4-8 4z" fill="#a8332a"/><rect x="6" y="10" width="2" height="2" fill="#f2c94c"/><rect x="7" y="11" width="2" height="2" fill="#f2c94c"/><rect x="8" y="12" width="2" height="2" fill="#f2c94c"/><rect x="9" y="13" width="2" height="2" fill="#f2c94c"/><rect x="10" y="14" width="2" height="2" fill="#f2c94c"/><rect x="11" y="15" width="2" height="2" fill="#f2c94c"/><rect x="12" y="16" width="2" height="2" fill="#f2c94c"/><rect x="12" y="10" width="2" height="2" fill="#f2c94c"/><rect x="11" y="11" width="2" height="2" fill="#f2c94c"/><rect x="10" y="12" width="2" height="2" fill="#f2c94c"/><rect x="8" y="14" width="2" height="2" fill="#f2c94c"/><rect x="7" y="15" width="2" height="2" fill="#f2c94c"/><rect x="6" y="16" width="2" height="2" fill="#f2c94c"/></svg></button>',QB_NAR=()=>innerWidth<720,QB_RM=matchMedia('(prefers-reduced-motion: reduce)'),QB_TH=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];let qbMo=0;
function qbOpen(){qbMo=0;const o=openDlg(`<div class="qbk-sp"><section class="qbk-lp" data-testid="quest-log" aria-label="บันทึกการเรียน">${qbLog()}</section><div class="qbk-pg"><h2 class="qbk-h">${QB_SVG}สมุดเควส</h2>${pmisHtml()}</div></div>${QB_RIB}<button class="qbk-tab" data-testid="quest-log-tab" onclick="qbSide()">บันทึก</button>`,{box:'qbk',tid:'quest-dlg',label:'สมุดเควส',replace:'.cov',shut:qbClose});if(o)sfx('book');if(o&&!QB_RM.matches)qbAnim(o.querySelector('.cdl'))}
function qbSide(){const d=document.querySelector('.cdl.qbk');if(!d)return;const l=d.classList.toggle('qbk-l');d.querySelector('.qbk-tab').textContent=l?'ภารกิจ':'บันทึก'}
function qbBest(){const ks=Object.keys(M.days).sort();let b=0,n=0;if(!ks.length)return 0;for(const d=new Date(ks[0]+'T00:00'),e=new Date();d<=e;d.setDate(d.getDate()+1)){if((M.days[dstr(d)]||0)>=M.goal)b=Math.max(b,++n);else n=0}return b}
function qbLog(){const g=M.goal,now=new Date(),today=dstr(now),t=M.days[today]||0,C=2*Math.PI*34,first=new Date(now.getFullYear(),now.getMonth()-qbMo,1),y=first.getFullYear(),m=first.getMonth(),n=new Date(y,m+1,0).getDate();
 let got=0,sum=0;const cells=[];
 for(let d=1;d<=n;d++){const k=dstr(new Date(y,m,d)),v=M.days[k]||0,ok=v>=g;if(ok)got++;sum+=v;
  cells.push(`<span class="qbk-d${k===today?' td':''}${k>today?' fu':''}" data-testid="quest-log-day"${ok?' data-ok':''} style="${d===1?'grid-column-start:'+(first.getDay()+1)+';':''}--r:${(d*37)%25-12}deg"><i>${d}</i>${ok?STC_PAW:v?`<u>${v}</u>`:''}</span>`)}
 const mon=new Date(now);mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
 const wks=[...Array(8)].map((_,i)=>{const w=new Date(mon);w.setDate(w.getDate()-7*(7-i));const on=(M.wkst||[]).includes(dstr(w));return `<span class="qbk-w${on?' on':''}${i===7?' now':''}" data-testid="quest-log-week" aria-label="สัปดาห์ ${w.getDate()}/${w.getMonth()+1}${on?' ได้ถุงของขวัญ':''}">${on?icx('gift',14):''}</span>`}).join('');
 return `<div class="qbk-lh"><h3>บันทึกการเรียน</h3><span>ย้อนดูได้ 12 เดือน</span></div><div class="hgoal"><div class="ring" role="button" tabindex="0" data-testid="home-goal" aria-label="เป้าหมายต่อวัน ${g} ข้อ แตะเพื่อเปลี่ยน" onclick="setGoal()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();setGoal()}"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" class="rb"/><circle cx="40" cy="40" r="34" class="rf" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-Math.min(1,t/g))}" transform="rotate(-90 40 40)"/></svg><div class="rt" data-testid="home-today"><b>${t}</b>/${g}</div></div>
<div><b>${t>=g?'ครบเป้าวันนี้แล้ว '+IC.check:'อีก '+(g-t)+' ข้อถึงเป้า'}</b><span>${IC.flame} ต่อเนื่อง ${streak()} วัน · สูงสุด ${qbBest()} วัน</span></div></div>
<div class="qbk-mh"><button class="qbk-nv" data-testid="quest-log-prev" aria-label="เดือนก่อน" onclick="qbLogGo(1)"${qbMo>=11?' disabled':''}>‹</button><b data-testid="quest-log-month">${QB_TH[m]} ${y+543}</b><button class="qbk-nv" data-testid="quest-log-next" aria-label="เดือนถัดไป" onclick="qbLogGo(-1)"${qbMo<=0?' disabled':''}>›</button></div>
<div class="qbk-cal">${STC_WD.map(w=>`<span class="qbk-wd">${w}</span>`).join('')}${cells.join('')}</div><div class="qbk-ms">ได้ตรา <b>${got}</b> วัน · ทำ <b>${sum}</b> ข้อในเดือนนี้</div>
<div class="qbk-wk"><span>ถุงของขวัญรายสัปดาห์ · 8 สัปดาห์ล่าสุด</span><div>${wks}</div></div><div class="qbk-tt">ทำไปแล้วทั้งหมด <b>${Object.values(M.days).reduce((a,b)=>a+b,0)}</b> ข้อ · ตราสัปดาห์ <b>${(M.wkst||[]).length}</b> ดวง</div>`}
// ย้อน/เลื่อนเดือน: กระดาษเดือนเดิมพลิกออกรอบสัน 0.42 วิ (จอแคบหรือปิดอนิเมชันในระบบ = เปลี่ยนทันที)
function qbLogGo(dm){const lp=document.querySelector('.qbk-lp');if(!lp)return;const old=lp.cloneNode(true);qbMo=Math.max(0,Math.min(11,qbMo+dm));lp.innerHTML=qbLog();if(QB_RM.matches||QB_NAR())return;
 old.className='qbk-lp qbk-sheet';old.removeAttribute('data-testid');old.setAttribute('aria-hidden','true');old.querySelectorAll('[data-testid],[onclick],[tabindex]').forEach(e=>{e.removeAttribute('data-testid');e.removeAttribute('onclick');e.removeAttribute('tabindex')});
 const r=lp.getBoundingClientRect(),pr=lp.parentNode.getBoundingClientRect();Object.assign(old.style,{left:r.left-pr.left+'px',top:r.top-pr.top+'px',width:r.width+'px',height:r.height+'px'});lp.parentNode.appendChild(old);
 old.animate([{transform:'perspective(1800px) rotateY(0deg)',filter:'brightness(1)'},{transform:`perspective(1800px) rotateY(${dm>0?90:-90}deg)`,filter:'brightness(.8)'}],{duration:420,easing:'cubic-bezier(.45,0,.6,1)',fill:'forwards'});lp.animate([{opacity:.55},{opacity:1}],{duration:420});setTimeout(()=>old.remove(),420)}
// เปิดสมุด (ต้นแบบ r2 1.06 วิ → เจ้าของขอเร็วขึ้น 0.74 วิ): สมุดปิดขนาดหน้าเดียวเด้งขึ้นกลางจอ 0.20 → ค้าง 0.06 → ปกพลิกรอบสันซ้าย 180° 0.48 ด้านหลังปกคือหน้าซ้าย สมุดเลื่อนจนสองหน้าอยู่กลางจอ (ease-in-out ยกกำลังสาม)
const qbEase=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
function qbAnim(d){const cov=d.closest('.cov'),pg=d.querySelector('.qbk-pg'),lp=d.querySelector('.qbk-lp'),nar=QB_NAR(),lid=document.createElement('div'),P=200,H=60,F=480,T=P+H+F,s0=(P+H)/T,N=24;
 d.dataset.anim=1;lid.className='qbk-lid';lid.setAttribute('aria-hidden','true');lid.innerHTML=QB_LID;
 const r=pg.getBoundingClientRect(),b=d.getBoundingClientRect(),sh=nar?0:-(r.left+r.width/2-b.left-b.width/2);Object.assign(lid.style,{left:r.left-b.left+'px',top:r.top-b.top+'px',width:r.width+'px',height:r.height+'px'});d.appendChild(lid);
 const kL=[],kP=[],kD=[],kC=[];
 for(let i=0;i<=N;i++){const t=i/N,e=qbEase(t),a=180*e,o=s0+(1-s0)*t;kL.push({offset:o,transform:`perspective(2200px) rotateY(${-a}deg)`});kP.push({offset:o,transform:`perspective(2200px) rotateY(${180-a}deg)`});kD.push({offset:o,transform:`translateX(${sh*(1-e)}px)`});kC.push({offset:o,clipPath:`inset(-60px -60px -60px ${a<=90?50:50-50*Math.sin((a-90)*Math.PI/180)}%)`})}
 cov.animate([{background:'rgba(0,0,0,0)'},{background:'rgba(0,0,0,.45)'}],{duration:P,easing:'ease-out'});
 d.animate([{offset:0,transform:`translateX(${sh}px) translateY(48px) scale(.72)`,opacity:0},{offset:P/T*.75,transform:`translateX(${sh}px) scale(1.03)`,opacity:1},{offset:P/T,transform:`translateX(${sh}px)`,opacity:1},...kD],{duration:T});
 lid.animate([{offset:0,transform:'perspective(2200px) rotateY(0deg)'},...kL],{duration:T,fill:'forwards'});
 if(nar)pg.animate([{opacity:0},{opacity:0,offset:s0},{opacity:1,offset:s0+(1-s0)*.45},{opacity:1}],{duration:T});
 else{lp.animate([{offset:0,transform:'perspective(2200px) rotateY(180deg)'},...kP],{duration:T});d.animate([{offset:0,clipPath:'inset(-60px -60px -60px 50%)'},...kC],{duration:T})}
 setTimeout(()=>{lid.remove();delete d.dataset.anim},T)}
// ปิดสมุด (เจ้าของสั่ง 2026-12-16 "ทำอนิเมชั่นปิดสมุดเควสตอนกดปิดหน้าต่างเควสด้วย"): สมุดจริงหายทันที (เปิดใหม่/กดอย่างอื่นได้เลย) แล้วภาพสำเนา .qbk-cls ที่กดทะลุเล่นกลับด้านของตอนเปิด
// ปกพลิกกลับปิด 0.24 วิ สมุดเลื่อนให้หน้าเดียวอยู่กลางจอ → ค้าง 0.02 → ย่อลอยกลับเข้าไอคอนสมุดเควส 0.18 (เจ้าของ 2026-12-17 "ตอนปิดแล้วเอากลับไปทางไอคอนสมุดเควสดีกว่า" · "ทำตอนปิดให้เร็วกว่านี้หน่อย" 0.64 → 0.44 วิ) ไอคอนเด้งรับ · ไม่มีไอคอนบนจอ = ยุบลงจาง · จอแคบหน้าเดียว: ปกพลิกทับหน้าที่จางออก · ลดการเคลื่อนไหว/กำลังเปิดอยู่ = ปิดทันที · test e2e.js "สมุดเควสปิด"
function qbClose(o){sfx('bookShut');const d=o.querySelector('.cdl.qbk');if(!d||QB_RM.matches||d.dataset.anim){o.remove();return}
 const nar=QB_NAR(),b=d.getBoundingClientRect(),r=d.querySelector('.qbk-pg').getBoundingClientRect(),F=240,H=20,P=180,T=F+H+P,fe=F/T,N=24,sh=nar?0:-(r.left+r.width/2-b.left-b.width/2);
 const c=d.cloneNode(true),w=document.createElement('div'),lid=document.createElement('div');o.remove();
 c.removeAttribute('data-testid');c.removeAttribute('role');c.removeAttribute('aria-modal');c.querySelectorAll('[data-testid],[id],[onclick]').forEach(e=>{e.removeAttribute('data-testid');e.removeAttribute('id');e.removeAttribute('onclick')});c.querySelectorAll('.qbk-sheet').forEach(e=>e.remove());
 Object.assign(c.style,{position:'absolute',left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px',margin:0,maxWidth:'none'});
 lid.className='qbk-lid';lid.innerHTML=QB_LID;Object.assign(lid.style,{left:r.left-b.left+'px',top:r.top-b.top+'px',width:r.width+'px',height:r.height+'px'});c.appendChild(lid);lid.querySelectorAll('[data-testid]').forEach(e=>e.removeAttribute('data-testid'));
 w.className='qbk-cls';w.setAttribute('aria-hidden','true');w.appendChild(c);document.body.appendChild(w);
 const pg=c.querySelector('.qbk-pg'),lp=c.querySelector('.qbk-lp'),kL=[],kP=[],kD=[],kC=[];
 for(let i=0;i<=N;i++){const t=i/N,e=qbEase(t),a=180*(1-e),o2=fe*t;kL.push({offset:o2,transform:`perspective(2200px) rotateY(${-a}deg)`});kP.push({offset:o2,transform:`perspective(2200px) rotateY(${180-a}deg)`});kD.push({offset:o2,transform:`translateX(${sh*e}px)`,opacity:1});kC.push({offset:o2,clipPath:`inset(-60px -60px -60px ${a<=90?50:50-50*Math.sin((a-90)*Math.PI/180)}%)`})}
 [kL,kP,kC].forEach(k=>k.push({...k[N],offset:1}));
 const ic=document.querySelector('[data-testid=quest-open]'),ib=ic&&ic.getBoundingClientRect(),hs=(F+H)/T,cx=r.left+r.width/2,cy=r.top+r.height/2;
 c.style.transformOrigin=`${cx-b.left}px ${cy-b.top}px`;
 const end=ib&&ib.width?[{offset:hs+(1-hs)*.8,transform:`translate(${ib.left+ib.width/2-cx}px,${ib.top+ib.height/2-cy}px) scale(${ib.width/r.width*1.15})`,opacity:1},{offset:1,transform:`translate(${ib.left+ib.width/2-cx}px,${ib.top+ib.height/2-cy}px) scale(${ib.width/r.width})`,opacity:0}]:[{offset:1,transform:`translateX(${sh}px) translateY(48px) scale(.72)`,opacity:0}];
 c.animate([...kD,{offset:hs,transform:`translateX(${sh}px)`,opacity:1,easing:'cubic-bezier(.5,0,.3,1)'},...end],{duration:T,fill:'forwards'});
 if(ic)ic.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:240,delay:T-80,easing:'ease-out'});
 lid.animate(kL,{duration:T,fill:'forwards'});
 w.animate([{background:'rgba(0,0,0,.45)',offset:0},{background:'rgba(0,0,0,.45)',offset:(F+H)/T},{background:'rgba(0,0,0,0)',offset:1}],{duration:T,fill:'forwards'});
 if(nar)pg.animate([{opacity:1},{opacity:1,offset:fe*.5},{opacity:0,offset:fe},{opacity:0}],{duration:T,fill:'forwards'});
 else{lp.animate(kP,{duration:T,fill:'forwards'});c.animate(kC,{duration:T,fill:'forwards',composite:'add'})}
 setTimeout(()=>w.remove(),T)}
// หน้าแรก iPad แนวนอน (เจ้าของเลือก "ฉากบน แถบแมวล่าง" 2026-12-16): ฉากกลางจอกว้างขึ้นจนแถบแมว/ปุ่มเรียนชิดแถบล่าง คงสัดส่วนฉาก · วัดใหม่ทุก render และหมุนจอ (test e2e.js "หน้าแรกแนวนอน:")
let hfitOn=0;
// ฉากสูงขึ้นบน iPad แนวตั้ง (เจ้าของเลือกแบบ ก รอบสอง 2026-12-17): กล่องฉากสูงจนเนื้อหาชิดแถบล่าง ฉากเดิม 160×90 เต็มความกว้างอยู่ช่วงกลาง (แถวที่เพิ่ม: บน 42% ล่าง 58%) ผืนต่อวาดใน PixelCat.ext · test e2e.js "หน้าแรกฉากสูง"
// iPhone แนวตั้ง (เจ้าของ 2026-12-28 "พอจะปรับให้เห็นเท่า ipad แนวตั้งได้มั้ย"): ฉากเต็มความกว้างจอ เห็นราว 90 + HPH.want แถวเท่า iPad · การ์ดแมวเต็มแล้วได้ไม่ถึง = จอเตี้ย ใช้ .hsl (ชื่อน้องเป็นป้ายบนฉาก ปุ่มเรียนเตี้ยลง) ไม่นับป้ายไฟที่ขึ้นเฉพาะบางเวลา หน้าตาจึงไม่สลับไปมาในวันเดียว · test e2e.js "หน้าแรก iPhone"
const HPH={want:76,max:120};
function hTall(){const sc=document.querySelector('#app .hhome .scn.px'),cv=sc&&sc.querySelector('#petcv');if(!cv||!window.PixelCat||!PixelCat.ext)return;let x=sc.querySelector('canvas.scext');const h=sc.closest('.hhome'),ph=scrTall(0)&&innerWidth<=600;
 sc.classList.remove('tall');sc.style.height='';cv.style.top='';cv.style.height='';h.classList.remove('hsl');const off=()=>{if(x)x.remove();h.style.removeProperty('--sh');PixelCat.ext(null)};if(!scrTall(700)&&!ph)return off();
 // ปลายล่างของเนื้อหา · iPhone ปุ่มเรียนเป็น sticky ตำแหน่งที่เห็นเลื่อนได้ จึงคิดจากความสูงต่อท้ายการ์ด
 const Z=sc.clientWidth/160,end=()=>ph?h.querySelector('.hcols').getBoundingClientRect().bottom+parseFloat(getComputedStyle(h).rowGap)+h.querySelector('.hcta').offsetHeight+8:Math.max(...[...h.children].map(e=>e.getBoundingClientRect().bottom))+12,free=()=>Math.floor((document.getElementById('nav').getBoundingClientRect().top-end())/Z);let ex=free();
 if(ph){const led=[...h.querySelectorAll('.sal-led')].reduce((n,e)=>n+e.offsetHeight,0)/Z;if(ex+led<HPH.want){h.classList.add('hsl');ex=free()}ex=Math.min(ex,HPH.max)}if(ex<(ph?3:16))return off();
 const top=Math.round(ex*.42);if(!x){x=document.createElement('canvas');x.className='scext';x.setAttribute('aria-hidden','true');sc.insertBefore(x,sc.firstChild)}
 sc.classList.add('tall');sc.style.height=Math.round((90+ex)*Z)+'px';h.style.setProperty('--sh',sc.style.height);cv.style.top=Math.round(top*Z)+'px';cv.style.height=Math.round(90*Z)+'px';PixelCat.ext(x,top,ex-top)}
// วัดใหม่เมื่อหน้าจอเปลี่ยนโดยไม่มี resize (เจ้าของส่งวิดีโอ iPad 2026-12-18 "บางทีเวลาเข้าแอปละหน้าจอมันขยายเกิน"): ตอนเปิด/กลับเข้าแอป ฟอนต์และการ์ดล่างยังโหลด ความกว้างเปลี่ยนช่วงอนิเมชันเปิดแอป
// ResizeObserver ดูแอป แถบล่าง และของใต้ฉาก + เหตุการณ์ของจอใน scrOn (js/core.js) · วัดใหม่เฉพาะเมื่อขนาดที่ใช้คำนวณเปลี่ยน (กล่องฉากที่ hTall ตั้งเองไม่นับ จึงไม่วนซ้ำ) · หน้าถูกซ่อนอยู่ (ไม่มีขนาด) = ไม่จัด · test e2e.js "ฉากสูงจัดใหม่" "หน้าแรกถูกซ่อน"
let hKey='',hRO=null;
const hSig=()=>{const h=document.querySelector('#app .hhome'),nav=document.getElementById('nav');if(!h||!nav)return '';return [innerWidth,innerHeight,h.clientWidth,Math.round(nav.getBoundingClientRect().top),...[...h.children].filter(e=>!e.classList.contains('hscn')).map(e=>e.offsetWidth+'x'+e.offsetHeight)].join(',')};
const hRe=()=>{const k=hSig();if(k&&k!==hKey)hFit()};
function hWatch(){if(typeof ResizeObserver==='function')hRO=new ResizeObserver(hRe);scrOn(hRe)}
function hObserve(){if(!hRO)return;hRO.disconnect();const h=document.querySelector('#app .hhome'),nav=document.getElementById('nav');[document.getElementById('app'),nav,...(h?[...h.children].filter(e=>!e.classList.contains('hscn')):[])].forEach(e=>e&&hRO.observe(e))}
function hFit(){hLay();spotPlace()}
function hLay(){const s=document.querySelector('#app .hhome .hscn');if(!s||!s.getClientRects().length)return;s.style.width='';if(!hfitOn){hfitOn=1;hWatch()}hObserve();if(!scrWide(900,600))hWide(s);hTall();hKey=hSig();if(hWide(s))return hKey=hSig();if(!scrWide(900))return;
 const h=s.closest('.hhome'),sc=s.querySelector('.scn'),nav=document.getElementById('nav');if(!sc||!nav)return;
 for(let i=0;i<2;i++){const bot=Math.max(...[...h.children].map(e=>e.getBoundingClientRect().bottom)),free=nav.getBoundingClientRect().top-12-bot,hh=sc.getBoundingClientRect().height;s.style.width=Math.min(h.clientWidth,Math.max(320,(hh+free)*16/9))+'px'}hKey=hSig()}
// แตะภารกิจในสมุดเพื่อไปทำ: ปิดสมุดก่อน (หน้าต่างไม่เปิดซ้อน · แผนที่เมืองเปิดไม่ได้ถ้าสมุดยังเปิด)
function qbShut(){const d=document.querySelector('[data-testid="quest-dlg"]');if(d)d.closest('.cov').remove()}
// หลัง render: สมุดที่เปิดอยู่แสดงค่าล่าสุด (รับรางวัล สลับแท็บ) · ออกจากหน้าแรก (แตะภารกิจไปทำ) = ปิดสมุด
function qbSync(){const d=document.querySelector('[data-testid="quest-dlg"]');if(!d)return;if(tab!=='home')return d.closest('.cov').remove();const m=d.querySelector('.hmis');if(m)m.outerHTML=pmisHtml();const l=d.querySelector('.qbk-lp:not(.qbk-sheet)');if(l)l.innerHTML=qbLog()}
// สมุดเควส (เจ้าของเลือกแบบ ก 2026-12-14): แผงภารกิจ วันนี้/สัปดาห์นี้ ในหน้าขวาของสมุด (วงเป้าหมาย สตรีค อยู่หน้าซ้าย qbLog ตั้งแต่ v254) · เปิดจากไอคอนสมุดบนฉาก (qbOpen)
function pmisHtml(){const p=M.pet;
 // ภารกิจ: ไอคอน หลอด และปุ่ม "รับ" เมื่อทำครบ · ยังไม่ครบ แตะแถว = ไปทำ
 const cl=p.d.cl||{},all=pall(),nd=all.filter(m=>p.d.done[m.id]).length;
 const mrow=m=>{const tt=m.t(),c=Math.min(p.d[m.id]||0,tt),ok=p.d.done[m.id],got=ok&&cl[m.id];
  const end=got?`<span class="pzp pzg">${icx('ok',14)} รับแล้ว</span>`:ok?`<button class="pcl" data-testid="mission-claim-${m.id}" onclick="pclaim('${m.id}')">รับ +${m.e}</button>`:`<span class="pzp">+${m.e}${icx('bolt',12)}</span>`;
  return `<div class="pzm${ok&&!got?' cl':''}${got?' got':''}" data-testid="mission-${m.id}"${ok?'':` role="button" tabindex="0" onclick="qbShut();${m.go}" onkeydown="if(event.key==='Enter'){qbShut();${m.go}}"`}><span class="pmi">${icx(m.ic,18)}</span><div class="pmb"><b>${m.n} <span class="pmc">${c}/${tt}</span></b><div class="bar"><i style="width:${tt?c/tt*100:0}%"></i></div></div>${end}</div>`};
 const w=pwk(),wn=PW.filter(m=>w.cl[m.id]).length,gw=PW.every(m=>w.cl[m.id]);
 const wkv=`<div class="hwh"><b>สัปดาห์นี้</b><span>รีเซ็ตทุกวันจันทร์ · เหลือ ${pwLeft()} วัน</span></div><div class="hml">`+PW.map(m=>{const c=pwC(m,w),ok=c>=m.t,got=!!w.cl[m.id];
  return `<div class="pzm${ok&&!got?' cl':''}${got?' got':''}" data-testid="week-${m.id}"><span class="pmi">${icx(m.ic,18)}</span><div class="pmb"><b>${m.n} <span class="pmc">${c}/${m.t}</span></b><div class="bar"><i style="width:${c/m.t*100}%"></i></div></div>${got?`<span class="pzp pzg">${icx('ok',14)} รับแล้ว</span>`:ok?`<button class="pcl" data-testid="week-claim-${m.id}" onclick="pwclaim('${m.id}')">รับ</button>`:`<span class="pzp">+${m.k}${icx('koban',12)}${m.e?` +${m.e}${icx('bolt',12)}`:''}</span>`}</div>`}).join('')+
  `</div><div class="hgift${gw?' got':''}" data-testid="week-gift">${icx('gift',22)}<div><b>${gw?'ได้ถุงของขวัญสัปดาห์นี้แล้ว':'ครบ 4 อย่างในสัปดาห์'}</b><span>ถุงของขวัญ +${KB.wg} โคบัง · ตราประจำสัปดาห์ ${(M.wkst||[]).length} ดวง</span></div><span class="pmc">${wn} / ${PW.length}</span></div>`;
 const om=PM.find(m=>m.id==='omi'),lk=pomiOk()?'':`<div class="pzm-lk" data-testid="mission-omi-lock" role="button" tabindex="0" onclick="qbShut();placeAsk()" onkeydown="if(event.key==='Enter'){qbShut();placeAsk()}"><span class="pmi">${icx('lock',18)}</span><div class="pmb"><b>${om.n}</b><small>เป้าหมายถัดไป · จำคำหมวด${pomiP().unlock.cats.join(' / ')} อีก ${pomiLeft()} คำ</small></div></div>`;
 const ms='<div class="hml">'+all.filter(m=>!m.sp).map(mrow).join('')+lk+`<div class="hsp">พิเศษวันนี้ <span>เปลี่ยนทุกวัน</span></div>`+all.filter(m=>m.sp).map(mrow).join('')+`</div><div class="hall">${nd}/${all.length} · ${pall().every(m=>cl[m.id])?'รับโบนัสครบ '+all.length+' อย่างแล้ว':`ครบ ${all.length} อย่างได้อีก +${KB.all}${icx('koban',12)}`}</div>`;
 return `<section class="hmis" aria-label="ภารกิจ"><div class="htabs" role="tablist"><button role="tab" data-testid="home-tab-day" aria-selected="${hTab==='day'}" onclick="hTab='day';render()">วันนี้ <span>${nd}/${all.length}</span></button><button role="tab" data-testid="home-tab-week" aria-selected="${hTab==='week'}" onclick="hTab='week';render()">สัปดาห์นี้ <span>${wn}/${PW.length}</span></button></div>${hTab==='week'?wkv:ms}</section>`}
// ฉาก (ไอคอนสมุดเควสมุมขวาบน) + แผงแมว ( ชื่อ ร่าง นิสัย ความสนิท ความหิว ให้อาหาร ตั๋วไปเที่ยว) + ปุ่มเรียน
const petPx=()=>(M.pet.sp||0)===0&&!!window.PixelCat; // สัตว์ที่มีฉากพิกเซล (แมว) · ชนิดอื่นใช้ฉากภาพวาดเดิม หน้าแรก iPhone จึงเป็นแบบเดิมด้วย
function petHtml(cta=''){pens();if(pAway==null)pAway=M.pet.lastTs?Date.now()-M.pet.lastTs:0;const p=M.pet,hg=phg(p),st=pstage(p.bond),dn=Object.keys(p.d.done).length,sp=SPC[p.sp||0],say=psay(p,dn),tr=ptr(p);
 plCheck();const pl=placeOf(plState().at),tp=tripNow();
 const row=(ic,n,v,w,tid,cls)=>`<div class="hrow"${tid?` data-testid="${tid}"`:''}><div class="hrl">${icx(ic,16,'hl-i')} ${n}<b>${v}</b></div><div class="bar ${cls}"><i style="width:${w}%"></i></div></div>`;
 return `<div class="hscn">${placeHero(plSay(say,psayG),sp[0],28+st*14,petPx())}${nsParcelBtn()}${qbBtn()}${saleLed()}</div>
<div class="hcols">
<section class="hpet" aria-label="${esc(p.name)}"><div class="hph"><b>${esc(p.name)}</b>${pcleanTag()}<button class="pch ppf" onclick="goProf()">${icx('paw',14)} โปรไฟล์</button></div>
<div class="hchips"><span class="pch">ร่าง ${st}</span><span class="pch">${icx(tr.i,14)} ${tr.n.replace(/ \(.*$/,'')}</span></div>
${row('heart','ความสนิท',p.bond<120?p.bond+' / 120':p.bond+' · เต็มแล้ว',Math.min(100,p.bond/1.2),'pet-bond','pbar')}
<div class="hrow"><div class="hrl">${icx('rice',16,'hl-i')} ความหิว<b>${phgN(hg)}</b></div><div class="bar hbar" data-testid="pet-hunger" role="progressbar" aria-label="ความหิว" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${hg}"><i style="width:${hg}%"></i></div></div>${pclean()}
<div class="hact"><button class="hfd" data-testid="pet-feed" onclick="pfeed()">${icx('rice',22)}<span>ให้อาหาร</span></button><button class="scgo" onclick="${tp?'tripHome()':'placeAsk()'}" aria-label="${tp?'กลับบ้าน':'ไปเที่ยว'} · ตอนนี้อยู่ที่${pl.n}">${saleStamp()}<span class="tkx-l"><span class="tkx-h"><span class="tkx-hole" aria-hidden="true"></span><span lang="ja">乗車券</span>${tp?'ตั๋วกลับบ้าน':'ตั๋วไปเที่ยว'}</span><span class="tkx-r"><b>${pl.n}</b><i>&nbsp;→&nbsp;</i><b>${tp?'บ้าน':'?'}</b></span></span><span class="tkx-s">${icx('train',22)}<b>${tp?'กลับบ้าน':'ไปเที่ยว'}</b></span></button></div></section></div>${cta}`}
// แมวพิกเซล (js/pixelcat.js): สัตว์เลี้ยงตัวแรกที่มีภาพจริง กระต่าย/หมายังเป็นอิโมจิ
// ท่าอารมณ์ตามเหตุการณ์ ถ้าไม่ได้อยู่หน้าหลัก แมวจะเล่นท่านั้นให้ดูตอนกลับมา
function pcue(k,ms){if(window.PixelCat&&M.pet&&(M.pet.sp||0)===0)PixelCat.cue(k,ms)}
// เวลาที่ผู้ใช้หายไป ไว้ให้แมวทักทาย (คำนวณครั้งเดียวตอนเปิดแอป ก่อน psay() อัปเดต lastTs) · กลับมาจากพื้นหลัง (iPad พับแอปไว้) นับจากตอนซ่อน
let pAway=null,pHid=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){pHid=Date.now();return}if(!pHid)return;const g=Date.now()-pHid;pHid=0;if(window.PixelCat&&M.pet&&(M.pet.sp||0)===0)PixelCat.greet(g)});
// คำแนะนำครั้งเดียว (เก็บใน M.pet.tip): ลูบหัวครบ 3 ครั้งแล้วบอกว่ากดค้างที่หัวได้ (แมวกะพริบตาช้าตอบ)
function ptip(k){const p=M.pet;if(k==='carry'){const h=document.querySelector('[data-testid="carry-hint"]');if(h)h.remove()}if(!p||(p.tip&&p.tip[k]))return;p.tip={...(p.tip||{}),[k]:1};saveM();if(k==='blink')toast(IC.paw+' ลองกดค้างที่หัว'+p.name+'ดูสิ แมวจะกะพริบตาช้าๆ ตอบ แปลว่าไว้ใจเธอนะ')}
// นาฬิกาชีวิตประจำตัว (รายงานพฤติกรรมข้อ 13 นิสัยประจำตัว): -1 ตื่นเช้า · 0 ตามปกติ · 1 นอนดึก คิดจากวันเกิด (rv) กับนิสัย จึงคงที่ ไม่ต้องเก็บข้อมูลเพิ่ม
// แมวพิกเซลเลื่อนช่วงคึก/ง่วงของวันไป 2 ชม. (ตื่นเช้า: คึกตอนตี 3–7 ง่วงตั้งแต่ 1 ทุ่ม · นอนดึก: คึกถึง 5 ทุ่ม ง่วงถึง 7 โมง) · โอกาส (ตื่นเช้า, นอนดึก) ตามนิสัย ค่าของเกม
const PCT={0:[.4,.15],4:[.1,.45],8:[.15,.4],9:[.35,.15]},PCTN=['ตื่นเช้า','ตามเวลาปกติ','นอนดึก'],PCTS=['คึกตอนเช้ามืด ง่วงเร็วตั้งแต่หัวค่ำ','คึกตอนเช้ากับตอนเย็น งีบตอนเที่ยง','ตื่นสาย คึกยาวถึงสี่ห้าทุ่ม'];
function pchrono(p){const[e,l]=PCT[p.trait]||[.25,.25];const r=(strHash(String(p.rv||'')+'|'+p.trait,7)%1000)/1000;return r<e?-1:r<e+l?1:0}
function petMount(){nsSync();const c=document.getElementById('petcv');if(!c||!window.PixelCat)return;ptr(M.pet);const ct=pchrono(M.pet),h=(new Date().getHours()-2*ct+24)%24;PixelCat.mount(c,{coat:M.pet.coat,acc:M.pet.acc,dust:onsDustN(onsDirt()),label:M.pet.name,place:plState().at,fam:plVisit(),sleepy:h>=22||h<5,chrono:ct,stage:pstage(M.pet.bond||0),trait:ptr(M.pet)&&M.pet.trait,onTip:ptip,onSpot:id=>spotGo(id),line:k=>pline(M.pet,k,false),bubble:c.parentElement.querySelector('.scb'),later:true});if(pAway){PixelCat.greet(pAway);pAway=0}spotDeco();carryTip()}
