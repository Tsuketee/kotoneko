// แกนกลาง: ชุดข้อมูล DS, ตัวแปรสถานะ, ที่เก็บความคืบหน้า (localStorage), ไอคอน, แถบนำทาง, หน้าแรก, ตัวสลับหน้า render()
const PAL=['#e05a5a','#3aa65f','#4a86d8','#e0952f','#9b59b6','#16a5a5','#c2528b','#7a8c2e'];
const DS={a:{n:'ฮิระงะนะ・คะตะคะนะ',d:KA,key:'ka1'},k:{n:'คันจิ '+LEVELS[LV].n,d:K,key:LKEY[LV].k},w:{n:'คำที่เขียนด้วยคันจิ',d:W,key:LKEY[LV].w},v:{n:'คำศัพท์คะนะ',d:V,key:LKEY[LV].v}}; // key ตามระดับ ดู js/level.js
let ks='h',tab='home',ds='k',view='s',fur=true,dl=1,CATS=['ทั้งหมด',...new Set(K.map(x=>x.c))];
function load(){return readJSON(DS[ds].key,{})}
function save(){writeJSON(DS[ds].key,S)}
let S=load(),st=[],tool='pen',esz=14,ep=null,wi=0,ci=0,guide=2,cat='ทั้งหมด',mode='card',qt='read',prac=0,cur=null,ch=null,ans=null,fl=false;
document.onselectstart=e=>e.preventDefault();const MK='kn_meta';let M=readJSON(MK,{});M.goal=M.goal||20;M.days=M.days||{};
// แปลงข้อความเป็น HTML ที่ปลอดภัย: ตัวเดียวทั้งแอป (null/undefined = ว่าง)
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
// ล้างชื่อที่ผู้ใช้พิมพ์หรือได้จากบัญชี: ตัดอักขระ HTML <>&"' และช่องว่างหัวท้าย · max = ยาวสุด (ไม่ส่ง = ไม่ตัด) · ตัวเดียวทั้งแอป
const cleanName=(v,max)=>{const s=String(v==null?'':v).replace(/[<>&"']/g,'').trim();return max?s.slice(0,max):s};
const dstr=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
function saveM(){writeJSON(MK,M)}
// ข้อความเด้ง: ถ้ามีหลายข้อความพร้อมกันให้ต่อคิวทีละอัน (ข้อความเดี่ยวแสดงทันทีเหมือนเดิม)
let toastFree=0;
function toast(m){const now=Date.now(),at=Math.max(now,toastFree);toastFree=at+2400;
 const show=()=>{const e=document.createElement('div');e.className='toast';e.dataset.testid='toast';e.innerHTML=m;document.body.appendChild(e);setTimeout(()=>e.remove(),2300)};
 if(at<=now)show();else setTimeout(show,at-now)}
function tick(){const k=dstr(new Date());M.days[k]=(M.days[k]||0)+1;saveM();if(M.days[k]===M.goal)pgoal()}
function streak(){let n=0;const d=new Date();if((M.days[dstr(d)]||0)<M.goal)d.setDate(d.getDate()-1);while((M.days[dstr(d)]||0)>=M.goal){n++;d.setDate(d.getDate()-1)}return n}
// เป้าหมายต่อวัน (M.goal) ตัวเดียว ใช้กับวงหน้าแรก วันต่อเนื่อง สถิติ และภารกิจทบทวน · พิมพ์เองได้ GMIN–GMAX · เปิดจากวงหน้าแรก เมนูโปรไฟล์ และหน้าความคืบหน้า
const GMIN=1,GMAX=200,GPRE=[5,10,15,20,30,50];
const goalOk=v=>{const s=String(v).trim();if(!/^\d+$/.test(s))return null;const n=+s;return n>=GMIN&&n<=GMAX?n:null};
// หน้าต่างกลางจอตัวเดียวทั้งแอป: พื้นหลังมืด .cov + กล่อง .cdl role=dialog aria-modal · คืนพื้นหลัง (o.firstChild = กล่อง) หรือ null ถ้ามีหน้าต่างเปิดอยู่แล้ว
// cls/box = class เพิ่มของพื้นหลัง/กล่อง · tid label labelledby = data-testid aria-label aria-labelledby ของกล่อง · bare = ไม่มีกล่อง ใส่ html ลงพื้นหลังตรงๆ (tid label อยู่ที่พื้นหลัง)
// close = ปิดด้วยแตะพื้นหลัง ปุ่ม [data-x] และ Escape (ค่าเริ่มต้น) · false = ต้องกดปุ่มในหน้าต่างเอง · replace = selector ของหน้าต่างที่ปิดก่อนเปิดอันใหม่ · stack = เปิดซ้อนหน้าต่างอื่นได้ · shut(o) = ปิดเอง (เช่นมีอนิเมชันปิด) แทน o.remove()
const DLG_TAP=400;
function openDlg(html,{cls='',box='',tid,label,labelledby,bare=false,close=true,shut,replace,stack=false}={}){if(replace)document.querySelectorAll(replace).forEach(x=>x.remove());if(!stack&&document.querySelector('.cov'))return null;
 const o=document.createElement('div'),t0=performance.now();o.className='cov'+(cls?' '+cls:'');let d=o;
 o.addEventListener('click',e=>{if(e.target===o&&performance.now()-t0<DLG_TAP)e.stopImmediatePropagation()}); // แตะซ้ำเร็วๆ ที่ปุ่มเดิมตกบนพื้นหลังของหน้าต่างที่เพิ่งเปิด: ไม่นับเป็นปิด · test e2e.js "แตะสองทีเร็ว"
 if(!bare){d=document.createElement('div');d.className='cdl'+(box?' '+box:'');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');o.appendChild(d)}
 if(tid)d.dataset.testid=tid;if(label)d.setAttribute('aria-label',label);if(labelledby)d.setAttribute('aria-labelledby',labelledby);d.innerHTML=html;
 if(close){const x=()=>shut?shut(o):o.remove();o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]'))x()});o.addEventListener('keydown',e=>{if(e.key==='Escape')x()})}
 document.body.appendChild(o);dlgFocus(o,d);return o}
// คีย์บอร์ด/VoiceOver: เปิดแล้วโฟกัสกล่อง (tabindex -1 ไม่มีกรอบ ผู้เรียกโฟกัสช่องในหน้าต่างทับได้) · Tab/Shift+Tab วนในหน้าต่าง · หน้าต่างหลุดจากหน้าแล้วโฟกัสกลับปุ่มที่เปิด ถ้าโฟกัสยังไม่ได้ไปที่อื่น · test e2e.js "หน้าต่างกลางจอทุกบาน"
const DLG_F='button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function dlgFocus(o,d){const op=document.activeElement;if(!d.hasAttribute('tabindex'))d.tabIndex=-1;d.focus({preventScroll:true});
 o.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...o.querySelectorAll(DLG_F)].filter(x=>x.getClientRects().length&&!x.closest('[inert],[aria-hidden="true"]'));if(!f.length)return e.preventDefault();const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}});
 if(op&&op!==document.body){const mo=new MutationObserver(()=>{if(o.isConnected)return;mo.disconnect();const a=document.activeElement;if(op.isConnected&&(!a||a===document.body))op.focus({preventScroll:true})});mo.observe(document.body,{childList:true})}}
function setGoal(){document.querySelector('[data-testid="quest-dlg"]')?.closest('.cov').remove();const o=openDlg(`<h2 id="glh" style="margin-top:0">เป้าหมายต่อวัน</h2><div class="st">จำนวนข้อที่ตอบต่อวัน ใช้กับวงบนหน้าแรก วันต่อเนื่อง และภารกิจทบทวน</div><label class="pfl2">จำนวนข้อ (${GMIN}–${GMAX})<input class="fin" id="glin" data-testid="goal-input" type="number" inputmode="numeric" min="${GMIN}" max="${GMAX}" step="1" value="${M.goal}"></label><div class="glp" role="group" aria-label="ตัวเลือกด่วน">${GPRE.map(v=>`<button type="button" data-v="${v}" aria-pressed="${v===M.goal}">${v}</button>`).join('')}</div><div class="gler" id="gler" data-testid="goal-error" role="alert"></div><div class="btns" style="margin-top:12px"><button class="sec" data-x="1">ยกเลิก</button><button class="g" data-s="1" data-testid="goal-save">บันทึก</button></div>`,{labelledby:'glh'});if(!o)return;
 const inp=o.querySelector('#glin'),er=o.querySelector('#gler');
 const ok=()=>{const n=goalOk(inp.value);if(n==null){er.textContent=`ใส่จำนวนข้อเป็นตัวเลข ${GMIN}–${GMAX}`;inp.focus();return}M.goal=n;saveM();o.remove();render();toast(icx('flame',16)+' เป้าหมายต่อวัน '+n+' ข้อ')};
 o.onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.v){inp.value=b.dataset.v;er.textContent='';o.querySelectorAll('.glp button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}if(b&&b.dataset.s)ok()};
 inp.oninput=()=>{er.textContent='';o.querySelectorAll('.glp button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.v===inp.value.trim())))};
 inp.onkeydown=e=>{if(e.key==='Enter')ok()};inp.focus();inp.select()}
const DN={a:'คานะ',k:'คันจิ',w:'คำคันจิ',v:'คำศัพท์'};
const NAV=()=>tab==='learn'?`<div class="top"><button class="bk" data-testid="nav-back" onclick="${view==='gl'?'gBack()':"view='path';render()"}" aria-label="กลับหน้าเรียน">‹</button><b>${view==='d'?'บทสนทนา':view==='n5'?LEVELS[LV].n:view==='pm'?'แผนที่เดือนนี้':view==='g'||view==='gl'?'ไวยากรณ์':DS[ds].n}</b></div>`:'';
const P={quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9.6a2.6 2.6 0 1 1 3.7 2.4c-.8.4-1.1.9-1.1 1.8M12 16.6v.1"/>',koban:'<ellipse cx="12" cy="12" rx="7" ry="9.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h7"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',cards:'<rect x="7" y="3" width="13" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/>',pen:'<path d="M16.4 3.6a1.4 1.4 0 0 1 2 2L7.4 16.6a2 2 0 0 1-.9.5l-2.9.8.8-2.9a2 2 0 0 1 .5-.9z"/><path d="M12 21c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5"/>',home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',book:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',alert:'<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',chart:'<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>',vol:'<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/>',flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',check:'<path d="M21.8 10A10 10 0 1 1 17 3.3"/><path d="m9 11 3 3L22 4"/>',star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/>'
 ,ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8 5.7-5.8"/>',no:'<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 rice:'<path d="M12 4.300c-1.700 0-2.800 1.100-3.700 2.600l-3.900 6.900c-1.500 2.700.2 6 3.300 6h8.600c3.100 0 4.800-3.300 3.300-6l-3.900-6.900C14.800 5.400 13.700 4.300 12 4.300Z"/><path d="M9.200 19.800v-4.600h5.600v4.600Z" fill="currentColor"/>',
 medal:'<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.800 7.500 5.300-2.500 5.300 2.500-1.800-7.500"/>',
 paw:'<circle cx="6.500" cy="10.500" r="1.700"/><circle cx="10" cy="6.500" r="1.700"/><circle cx="14" cy="6.500" r="1.700"/><circle cx="17.500" cy="10.500" r="1.700"/><path d="M12 11.500c-2.500 0-5 3.200-5 5.200 0 1.800 1.500 2.300 3 2 1-.2 1.500-.4 2-.4s1 .2 2 .4c1.500.3 3-.2 3-2 0-2.500-2.500-5.200-5-5.200Z"/>',
 sparkle:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.500 2.500M15.500 15.500 18 18M18 6l-2.500 2.500M8.500 15.500 6 18"/>',
 sprout:'<path d="M12 21v-8"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6Z"/><path d="M12 15c0-3-2.500-5-6-5 0 3.500 2.500 5 6 5Z"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 moon:'<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500Z"/>',
 blush:'<circle cx="12" cy="12" r="9"/><path d="M8 15c1.200 1.100 2.400 1.600 4 1.600s2.800-.5 4-1.600"/><path d="M9 10h.01M15 10h.01M5.500 13.500h2M16.500 13.500h2"/>',
 heart:'<path d="M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z"/>',
 zzz:'<path d="M5 6h5l-5 6h5M13 13h4l-4 5h4M16 4h3l-3 3.500h3"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 2.300 3 4 3s3-1 4-3z"/><path d="M8.500 9.500h.01M15.500 9.500h.01"/>',
 search:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
 ticket:'<path d="M3 6h18v3.500a2.500 2.500 0 0 0 0 5V18H3v-3.500a2.500 2.500 0 0 0 0-5z"/><path d="M9.500 6.500v11" stroke-dasharray="1.600 2.200"/>',train:'<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/><circle cx="9" cy="14" r=".6"/><circle cx="15" cy="14" r=".6"/>',
 bow:'<path d="M12 12 4 7v10zM12 12l8-5v10z"/><rect x="10.500" y="10.500" width="3" height="3" rx=".8"/>',
 trend:'<path d="M3.500 3.500v17h17"/><path d="m7.500 14.500 3.500-4 3 2.500 5-6"/>',
 cart:'<path d="M3 4.500h2.300l2.400 10.500h10.100l2-7.500H6.200"/><circle cx="9.300" cy="19.300" r="1.400"/><circle cx="16.800" cy="19.300" r="1.400"/>',shop:'<path d="M4 9.500 5.500 4h13L20 9.500"/><path d="M4 9.500a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0 2.700 2.700 0 0 0 5.300 0"/><path d="M5.500 12.500V20h13v-7.500"/><path d="M10 20v-4.500h4V20"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-3.700 3.800-6 7.500-6s6.700 2.300 7.500 6"/>',
 gift:'<rect x="3.500" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.500h14V12"/><path d="M12 8v12.500"/><path d="M12 8c-1.500-3.500-5.500-4-5.500-1.500S10 8 12 8Zm0 0c1.500-3.500 5.500-4 5.500-1.500S14 8 12 8Z"/>',
 swap:'<path d="M4 8.500h14l-3.500-3.500"/><path d="M20 15.500H6l3.500 3.500"/>',
 share:'<path d="M12 3.500v11"/><path d="m8 7.500 4-4 4 4"/><path d="M8 11H6.500a1.500 1.500 0 0 0-1.500 1.500v6A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500v-6a1.500 1.500 0 0 0-1.500-1.500H16"/>',
 edit:'<path d="M15.500 4.500a2.100 2.100 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="m13.500 6.500 3 3"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 mail:'<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
 cloud:'<path d="M7 18.500a4.500 4.500 0 0 1-.6-9 6 6 0 0 1 11.400 1.700A3.700 3.700 0 0 1 17 18.500z"/><path d="m9.500 13.500 2.500-2.500 2.500 2.500M12 11v5"/>',
 download:'<path d="M12 4v10.500"/><path d="m7.500 10.500 4.500 4.500 4.500-4.500"/><path d="M5 19.500h14"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500"/><path d="M12 7.500h.01"/>',
 shield:'<path d="M12 3 5 6v5.500c0 4.300 3 7.800 7 9.500 4-1.700 7-5.200 7-9.500V6z"/><path d="m9 12 2.200 2.200L15.500 10"/>',
 doc:'<path d="M7 3.500h7l4 4V20a.5.5 0 0 1-.5.5h-10.500A.5.5 0 0 1 6.500 20V4a.5.5 0 0 1 .5-.5Z"/><path d="M13.500 3.500V8h4.500M9.500 12.500h5M9.500 16h5"/>',
 logout:'<path d="M14 4.500H6.500A1.500 1.500 0 0 0 5 6v12a1.500 1.500 0 0 0 1.500 1.500H14"/><path d="M10 12h10"/><path d="m16.500 8.500 3.500 3.500-3.500 3.500"/>'};
const ic=(p,s=18)=>`<svg class="ic2" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={};for(const k in P)IC[k]=ic(P[k]);
const icx=(k,s=18,c='')=>ic(P[k],s).replace('class="ic2"','class="ic2'+(c?' '+c:'')+'"');
const IPEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16.4 3.6a1.4 1.4 0 0 1 2 2L7.4 16.6a2 2 0 0 1-.9.5l-2.9.8.8-2.9a2 2 0 0 1 .5-.9z"/><path d="M12 21c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5"/></svg>',IER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>';
function goTab(t){PL=null;if(t==='learn')view='path';if(t==='me')meView='menu';tab=t;render();window.scrollTo(0,0)} // แท็บเรียน = หน้ารวมเส้นทางเรียน แตะซ้ำตอนอยู่ในหมวดย่อยก็กลับหน้ารวม
// ปัดซ้าย-ขวาเปลี่ยนแท็บแถบล่าง (เจ้าของเลือกแบบ ก เลื่อนตามกัน 2026-12-14 · ค่าใน docs/PET_PIXEL.md) · test e2e.js "ปัดเปลี่ยนแท็บ"
// ไม่รับ: บนฉากแมว (canvas) · หน้าเรียนการ์ด/ควิซ/ฝึกเขียน · ช่องพิมพ์ · ม้วนตารางและกองการ์ดระดับหน้าเรียน (ปัดแล้วหุบกาง) · ตอนมีหน้าต่างเปิด · ปัดแนวตั้ง · กล่องที่เลื่อนแนวนอนได้ (แถบหมวดร้านบนโทรศัพท์)
const SW_TABS=['home','learn','stats','shop','me'];let swT=null,swBusy=0;
const swBox=e=>{for(;e&&e.nodeType===1;e=e.parentElement)if(e.scrollWidth>e.clientWidth+1&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true;return false};
const swOk=e=>!!(M.pet&&M.pet.name)&&SW_TABS.includes(tab)&&!(tab==='learn'&&view!=='path')&&!document.querySelector('.cov,.walpop')&&!(e.target.closest&&e.target.closest('canvas,input,textarea,select,.lproll,.lplv'))&&!swBox(e.target);
addEventListener('touchstart',e=>{const t=e.touches[0];swT=e.touches.length===1&&swOk(e)?{x:t.clientX,y:t.clientY}:null},{passive:true});
addEventListener('touchend',e=>{if(!swT)return;const t=e.changedTouches[0],dx=t.clientX-swT.x,dy=t.clientY-swT.y;swT=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)swGo(dx<0?1:-1)},{passive:true});
function swGo(dir){const i=SW_TABS.indexOf(tab),j=i+dir;if(swBusy||i<0||j<0||j>=SW_TABS.length)return;
 if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return goTab(SW_TABS[j]);
 const app=document.getElementById('app'),r=app.getBoundingClientRect(),old=app.cloneNode(true),W=innerWidth,cv=old.querySelectorAll('canvas'),roll=[...app.querySelectorAll('*')].flatMap((e,k)=>e.scrollTop?[[k,e.scrollTop]]:[]);
 app.querySelectorAll('canvas').forEach((c,k)=>{try{cv[k].getContext('2d').drawImage(c,0,0)}catch(err){console.warn('คัดลอกภาพหน้าเก่าไม่ได้',err)}});
 old.removeAttribute('id');old.querySelectorAll('[id],[data-testid]').forEach(e=>{e.removeAttribute('id');e.removeAttribute('data-testid')});
 Object.assign(old.style,{position:'absolute',left:r.left+'px',top:r.top+'px',width:r.width+'px',margin:'0',maxWidth:'none'});
 const w=document.createElement('div');w.className='sw-old';w.setAttribute('aria-hidden','true');w.appendChild(old);document.body.appendChild(w);{const q=old.querySelectorAll('*');for(const [k,y] of roll)q[k].scrollTop=y}
 swBusy=1;goTab(SW_TABS[j]);app.classList.add('sw-anim');
 const o={duration:340,easing:'cubic-bezier(.65,0,.35,1)'},X=v=>({transform:`translate3d(${v}px,0,0)`}),a=app.animate([X(dir*W),X(0)],o);w.animate([X(0),X(-dir*W)],o);
 a.onfinish=a.oncancel=()=>{w.remove();app.classList.remove('sw-anim');swBusy=0}}
function navUpdate(){const un=typeof punclaimed==='function'?punclaimed():0;document.getElementById('nav').innerHTML=[['home','home','หน้าแรก'],['learn','book','เรียน'],['stats','trend','ความคืบหน้า'],['shop','shop','ร้านค้า'],['me','user','โปรไฟล์']].map(([t,i,n])=>`<button class="${tab===t||(t==='stats'&&tab==='mis')?'on':''}" data-testid="nav-${t}" onclick="goTab('${t}')"${t==='home'&&un?` aria-label="หน้าแรก มีรางวัลรอรับ ${un}"`:''}><span>${ic(P[i],24)}${t==='home'&&un?`<i class="nb">${un}</i>`:''}</span>${n}</button>`).join('')} // nb = จำนวนภารกิจที่ทำครบแต่ยังไม่กดรับ · แถบล่าง 5 หมวด: หน้าแรก=สัตว์เลี้ยง+ภารกิจ · เรียน=เส้นทาง+เนื้อหา · ความคืบหน้า=สถิติ+ผิดบ่อย (tab stats/mis) · ร้านค้า · โปรไฟล์=บัญชี (tab me)
// แนวจอสำหรับผังที่ JS วัดเอง: ตัดสินจาก innerWidth/innerHeight ชุดเดียวกับที่ใช้คำนวณ (เกณฑ์เดียวกับ @media orientation ใน css/style.css) ไม่เก็บค่า matches ของ matchMedia ไว้ใช้ · test e2e.js "หมุนจอ"
const scrTall=w=>innerHeight>=innerWidth&&innerWidth>=w,scrWide=(w,h=0)=>innerWidth>innerHeight&&innerWidth>=w&&innerHeight>=h;
// scrOn(f): เรียก f ทุกครั้งที่จออาจเปลี่ยน · f ต้องเทียบขนาดเองก่อนวัดใหม่ · #scrbox = กล่องใสเท่าจอ ให้ ResizeObserver เห็นขนาดจอที่เปลี่ยนโดยไม่มี resize
const SCR_F=[],scrRun=()=>SCR_F.forEach(f=>f());
function scrOn(f){if(SCR_F.push(f)>1)return;for(const e of['resize','orientationchange','pageshow'])addEventListener(e,scrRun);document.addEventListener('visibilitychange',()=>{if(!document.hidden)scrRun()});if(window.visualViewport)visualViewport.addEventListener('resize',scrRun);
 for(const q of['(orientation:portrait)','(min-width:700px)','(min-width:900px)','(min-height:600px)'])matchMedia(q).addEventListener('change',scrRun);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(scrRun);
 if(typeof ResizeObserver==='function'){const b=document.createElement('div');b.id='scrbox';b.setAttribute('aria-hidden','true');document.body.appendChild(b);new ResizeObserver(scrRun).observe(b)}}
// แป้นพิมพ์ iPad หุบแล้ว Safari (แอปหน้าจอโฮม) ค้างตำแหน่งที่ดันหน้าขึ้น ทั้งหน้ารวมแถบล่างลอยสูง (เจ้าของส่งภาพ 2027-01-02) · เลื่อนจริง 1 จุดแล้วกลับที่เดิม ให้ Safari คิดตำแหน่งใหม่
// แป้นพิมพ์เปิด = มีช่องกรอกโฟกัสอยู่ จอที่เห็นเตี้ยลงเกิน KB_GAP (แถบของแป้นพิมพ์จริงก็นับ) และหน้าถูกดันไม่เกินส่วนที่เตี้ยลง ระหว่างนั้นไม่ยุ่ง · ดันเกินนั้น = ค้างแน่
// ยังค้างหลังลอง KB_TRY ครั้ง = บอกผู้ใช้พร้อมค่าที่วัดได้ · test e2e.js "แป้นพิมพ์ iPad"
const KB_GAP=30,KB_TRY=5;let kbT=0,kbN=0,kbWas=false;
const kbBar=()=>{const a=document.activeElement,g=document.documentElement.clientHeight-visualViewport.height;return a&&a.matches('input,textarea')&&g>KB_GAP?g:0};
const kbOpen=()=>{const g=kbBar();return g>0&&visualViewport.offsetTop<=g+1};
const kbOff=()=>{const r=document.documentElement;return Math.max(visualViewport.offsetTop-kbBar(),scrollY-Math.max(0,r.scrollHeight-r.clientHeight))};
function kbSoon(ms=150){if(kbOpen()){kbWas=true;kbN=0}clearTimeout(kbT);kbT=setTimeout(kbFix,ms)}
function kbFix(){if(visualViewport.scale>1.01)return;if(kbOpen()||!kbWas)return;
 if(kbN&&kbOff()<1){kbWas=false;kbN=0;return}if(kbN>=KB_TRY){const v=visualViewport;kbWas=false;kbN=0;return toast(`หน้าจอเลื่อนค้าง ปิดแล้วเปิดแอปใหม่นะคะ (${[kbOff(),v.height,innerHeight].map(Math.round).join('·')})`)}
 const r=document.documentElement,h=r.scrollHeight,y=Math.max(0,Math.min(scrollY,h-r.clientHeight));kbN++;r.style.minHeight=h+2+'px';scrollTo(0,y+1);requestAnimationFrame(()=>{scrollTo(0,y);r.style.minHeight='';if(!r.getAttribute('style'))r.removeAttribute('style');kbSoon(200)})}
if(window.visualViewport){for(const e of['resize','scroll'])visualViewport.addEventListener(e,()=>kbSoon());document.addEventListener('focusin',()=>kbSoon(400));document.addEventListener('focusout',()=>kbSoon(400))}
// หน้าแรก (เจ้าของเลือกแบบ ค รอบสอง 2026-12-09 · หน้าเทียบ https://claude.ai/artifact/AD4MpYe9a45D7mQWUfKYQC): ยอดเงินมุมขวาบน · ฉาก · ภารกิจ | แมว · ปุ่มเรียน · พอดีจอ iPad (e2e.js "หน้าแรก: พอดีจอ")
function homeHtml(){const tot=pmast(),bd=tot>=250?icx('medal',16,'m3'):tot>=100?icx('medal',16,'m2'):tot>=25?icx('medal',16,'m1'):'';
 return `<div class="hhome${petPx()?' hpx':''}"><div class="htop"><span class="st">ระดับ ${LEVELS[LV].n} · จำได้แม่นรวม ${tot} ข้อ ${bd}</span>${walHtml()}</div>${sndAskHtml()}${petHtml(planBtn())}</div>`}
// ยอดเงินมุมขวาบน (แบบเกม: ไอคอน ตัวเลข ปุ่ม +) · แตะ + = บอกว่าได้จากไหน ใช้ทำอะไร
function walHtml(){return `<div class="wal"><span class="walb e">${icx('bolt',18)}<b data-testid="pet-energy" aria-label="Energy">${M.pet.energy}</b><button class="walp" aria-label="Energy ได้จากไหน" onclick="walPop('e')">+</button></span><span class="walb k">${icx('koban',18)}<b data-testid="home-koban" aria-label="โคบัง">${kbBal()}</b><button class="walp" aria-label="โคบังได้จากไหน" onclick="walPop('k')">+</button></span></div>`}
function walPop(w){document.querySelector('.walpop')?.remove();const e=w==='e',b=document.querySelector('.walb.'+w).getBoundingClientRect();
 document.body.insertAdjacentHTML('beforeend',`<div class="walpop" role="dialog" style="top:${b.bottom+8+scrollY}px;right:${Math.max(8,document.documentElement.clientWidth-b.right)}px"><b>${e?'Energy ใช้ซื้ออาหารให้แมว':'โคบังใช้แลกของแต่งตัวและแต่งห้อง'}</b><span>${e?'ได้จากภารกิจรายวัน กด "รับ" ที่ภารกิจที่ทำครบ':'ได้จากภารกิจ จำได้แม่นข้อใหม่ และเรียนต่อเนื่อง'}</span><button onclick="walGo(${e?0:1})">${e?'ดูภารกิจวันนี้':'ไปร้านค้า'}</button></div>`);
 {const o=document.querySelector('.walpop'),r=o.getBoundingClientRect(),vw=document.documentElement.clientWidth;if(r.left<8){o.style.right='auto';o.style.left=Math.max(8,Math.min(b.left,vw-r.width-8))+'px'}} // กล่องอยู่ในจอเสมอ (โทรศัพท์ยอด Energy อยู่ชิดซ้าย)
 const off=ev=>{const o=document.querySelector('.walpop');if(o&&o.contains(ev.target))return;o?.remove();document.removeEventListener('pointerdown',off)};document.addEventListener('pointerdown',off)}
function walGo(k){document.querySelector('.walpop')?.remove();if(k)return goTab('shop');qbOpen()}
function render(){const a=document.getElementById('app');document.body.dataset.tab=a.dataset.tab=tab;if(!(M.pet&&M.pet.name)){a.innerHTML=cloudOb?cloudObHtml():obHtml();document.getElementById('nav').innerHTML='';return}if(tab==='home'){a.innerHTML=homeHtml();petMount();placeWarm();otaIcon()}else if(tab==='stats')a.innerHTML=statsHtml();else if(tab==='shop'){a.innerHTML=shopHtml();shopMount()}else if(tab==='me'){a.innerHTML=meHtml();profMount();if(meView==='menu')mnVer()}else if(tab==='mis')renderMis();else if(view==='path')renderPath();else if(view==='pm')renderPm();else if(view==='d')renderDlg();else if(view==='n5')renderLv();else if(view==='g')renderGrammar();else if(view==='gl')renderGL();else renderLearn();navUpdate();sndSync();qbSync();hFit();if(tab==='home'&&window.PixelCat)PixelCat.show();pgBg()}
