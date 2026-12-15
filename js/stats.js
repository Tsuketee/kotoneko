// สถิติ: การ์ดสะสมตรารายเดือน เป้าหมาย ความคืบหน้าแยกหมวด เครดิต และส่งออก/นำเข้าความคืบหน้า
// หัวหน้าความคืบหน้า: ชื่อหน้ากับปุ่มสลับ ภาพรวม (tab stats) / ผิดบ่อย (tab mis) อยู่บรรทัดเดียวกัน
const progHead=()=>`<div class="stc-hd"><h1>ความคืบหน้า</h1><div class="seg pgs" role="tablist">${[['stats','ภาพรวม'],['mis','ผิดบ่อย']].map(([t,n])=>`<button role="tab" aria-selected="${tab===t}" class="${tab===t?'on':''}" onclick="goTab('${t}')">${n}</button>`).join('')}</div></div>`;
// การ์ดสะสมตรา: หนึ่งใบต่อเดือน ช่องเท่าจำนวนวัน วันที่ทำถึงเป้าได้ตรารอยเท้าแมว · วันที่ขาด (ผ่านมาแล้ว ตั้งแต่วันเริ่มใช้แอป ไม่ได้ทำเลย) มีลายขีด · stcMo = ย้อนกี่เดือนจากเดือนนี้ (0 ถึง STC_BACK) · เจ้าของเลือก 2026-12-15
const STC_BACK=11,STC_MON=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'],STC_WD=['อา','จ','อ','พ','พฤ','ศ','ส'];
let stcMo=0;
const STC_PAW=`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="3.5" stroke-dasharray="40 2 22 3"/><ellipse cx="32" cy="40" rx="12" ry="10" fill="currentColor"/><ellipse cx="18" cy="27" rx="5" ry="6.5" fill="currentColor"/><ellipse cx="27" cy="19" rx="5" ry="6.5" fill="currentColor"/><ellipse cx="37" cy="19" rx="5" ry="6.5" fill="currentColor"/><ellipse cx="46" cy="27" rx="5" ry="6.5" fill="currentColor"/></svg>`;
function stcGo(d){stcMo=Math.max(0,Math.min(STC_BACK,stcMo+d));render()}
function stcHtml(){const g=M.goal,now=new Date(),y0=now.getFullYear(),m0=now.getMonth(),first=new Date(y0,m0-stcMo,1),y=first.getFullYear(),m=first.getMonth(),n=new Date(y,m+1,0).getDate(),today=dstr(now),since=[M.pet&&M.pet.rv,Object.keys(M.days).sort()[0]].filter(Boolean).sort()[0]||today;
 let got=0,sum=0;const cells=[];
 for(let d=1;d<=n;d++){const dt=new Date(y,m,d),k=dstr(dt),v=M.days[k]||0,ok=v>=g,fut=k>today,miss=!v&&k<today&&k>=since;if(ok)got++;sum+=v;
  cells.push(`<div class="stc-d${ok?' ok':''}" data-testid="stamp-day" data-d="${d}"${ok?' data-ok':''}${fut?' data-fut':''}${miss?' data-miss':''}${k===today?' aria-current="date"':''} style="${d===1?'grid-column-start:'+(first.getDay()+1)+';':''}--r:${(d*37)%25-12}deg"><i>${d}</i>${ok?STC_PAW:v?`<u>${v}</u>`:''}</div>`)}
 return `<div class="stc-card"><div class="stc-ct"><button class="stc-nv" data-testid="stamp-prev" aria-label="เดือนก่อน" onclick="stcGo(1)"${stcMo>=STC_BACK?' disabled':''}>‹</button><h2 data-testid="stamp-month">${STC_MON[m]} ${y+543}</h2><button class="stc-nv" data-testid="stamp-next" aria-label="เดือนถัดไป" onclick="stcGo(-1)"${stcMo<=0?' disabled':''}>›</button><span class="stc-sum" data-testid="stamp-sum">ได้ตรา <b>${got}/${n}</b> วัน · ${sum} ข้อ</span></div>
<div class="stc-sw"><div class="stc-st">${STC_WD.map(w=>`<div class="stc-wd">${w}</div>`).join('')}${cells.join('')}</div></div><div class="stc-ft">การ์ดสะสมตรา · ทำถึงเป้าวันไหน ได้ตรารอยเท้าแมววันนั้น · ตัวเลข = จำนวนข้อที่ทำ</div></div>`}
function statsHtml(){const g=M.goal;let wk=0;for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);wk+=M.days[dstr(d)]||0}
 const tot=Object.values(M.days).reduce((a,b)=>a+b,0),sts=[...Object.keys(DS).map(k=>[DS[k].n,dsStat(k)]),['ไวยากรณ์',gstat()]];
 return progHead()+`<div class="stc-g"><div class="stc-l">${stcHtml()}<div class="kp"><div><b>${IC.flame} ${streak()}</b><span>วันต่อเนื่อง</span></div><div><b>${wk}</b><span>ข้อใน 7 วัน</span></div><div><b>${tot}</b><span>ข้อทั้งหมด</span></div></div>
<div class="card glr"><span>เป้าหมาย <b>${g}</b> ข้อต่อวัน</span><button class="sec" data-testid="stats-goal" onclick="setGoal()">เปลี่ยน</button></div></div>
<div class="card stc-cat"><h2>แยกตามหมวด</h2>${sts.map(([n,s])=>`<div class="stc-row" data-testid="stats-cat"><b>${n}</b><span>${s.lr}/${s.t}</span><div class="bar"><i style="width:${s.t?s.lr/s.t*100:0}%"></i></div></div>`).join('')}</div></div>`}
// สำรองข้อมูล (หน้าย่อยในเมนูของแท็บโปรไฟล์)
const backupHtml=()=>`<div class="st">ส่งออกเป็นไฟล์ไว้เก็บหรือย้ายไปเครื่องอื่น แล้วนำเข้ากลับมาได้</div><div class="btns" style="margin-top:10px"><button class="sec" onclick="exportProg()">ส่งออก</button><button class="sec" onclick="document.getElementById('imp').click()">นำเข้า</button></div><input id="imp" type="file" accept="application/json,.json" style="display:none" onchange="importProg(this)">`;
function creditsHtml(){return `<h2>เกี่ยวกับและเครดิต</h2><details class="card" id="credits" style="min-height:0;text-align:left;padding:12px 14px"><summary style="font-size:15px">ลิขสิทธิ์และแหล่งข้อมูล</summary>
<div class="st" style="margin-top:10px;line-height:1.7"><b>ข้อมูลลำดับขีด</b> (ที่ใช้ในโหมดฝึกเขียน) มาจากโปรเจกต์ <a href="https://kanjivg.tagaini.net" target="_blank" rel="noopener">KanjiVG</a> © Ulrich Apel และผู้ร่วมพัฒนา เผยแพร่ภายใต้สัญญาอนุญาต <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a> ข้อมูลที่นำมาใช้ถูกจัดรูปแบบใหม่เป็น JavaScript โดยไม่แก้ค่าพิกัดของเส้น<br><br><b>รายการคันจิและคำอ่าน</b> ตรวจสอบและเสริมด้วยข้อมูลจาก <a href="https://www.edrdg.org/wiki/index.php/KANJIDIC_Project" target="_blank" rel="noopener">KANJIDIC2</a> ของ Electronic Dictionary Research and Development Group (EDRDG) ใช้ภายใต้ <a href="https://www.edrdg.org/edrdg/licence.html" target="_blank" rel="noopener">สัญญาอนุญาตของ EDRDG</a><br><br><b>คำศัพท์ บทสนทนา บทเรียนไวยากรณ์ และบทพูดของสัตว์เลี้ยง</b> เขียนขึ้นเองสำหรับแอปนี้<br>เนื้อหาในแอปมีไว้เพื่อการเรียนรู้ ไม่รับรองว่าตรงกับข้อสอบ JLPT ทุกข้อ</div></details>`}
// ===== ส่งออก/นำเข้าความคืบหน้า =====
const PK=[...new Set([DS.a.key,...Object.values(LKEY).flatMap(o=>Object.values(o)),MK])]; // ความคืบหน้าทุกระดับ (ไม่ใช่แค่ระดับที่เปิดอยู่)
// อ่านความคืบหน้าทุก key ใน PK วิธีเดียว ใช้ทั้งส่งออกไฟล์และซิงก์คลาวด์ (js/cloud.js)
function snapshot(){const d={};PK.forEach(k=>{const v=readJSON(k);if(v!==undefined)d[k]=v});return d}
// เขียนความคืบหน้าวิธีเดียว: all=true (ดึงจากคลาวด์) key ใน PK ที่ไม่มีใน d ถูกลบ · all=false (นำเข้าไฟล์) เขียนเฉพาะ key ที่มี · เขียนไม่ได้ = false
function writeProg(d,all){let ok=true;PK.forEach(k=>{const v=d[k];if(v&&typeof v==='object'&&!Array.isArray(v))ok=writeJSON(k,v)&&ok;else if(all)ok=writeStr(k,null)&&ok});return ok}
function exportProg(){const data=snapshot();
 const o={app:'kanji-app',format:1,exported:new Date().toISOString(),data},b=new Blob([JSON.stringify(o)],{type:'application/json'}),a=document.createElement('a');
 a.href=URL.createObjectURL(b);a.download='kanji-progress-'+dstr(new Date())+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('ส่งออกแล้วค่ะ')}
function importProg(el){const f=el.files[0];el.value='';if(!f)return;const r=new FileReader();
 r.onload=()=>{let o;try{o=JSON.parse(r.result)}catch{return toast('ไฟล์ไม่ถูกต้อง')}
  if(!o||o.app!=='kanji-app'||o.format!==1||!o.data||typeof o.data!=='object')return toast('ไม่ใช่ไฟล์สำรองของแอปนี้');
  const ks=PK.filter(k=>o.data[k]&&typeof o.data[k]==='object'&&!Array.isArray(o.data[k]));if(!ks.length)return toast('ไม่พบข้อมูลในไฟล์');
  if(!confirm('นำเข้าจะเขียนทับความคืบหน้าปัจจุบันในเครื่องนี้ ต้องการทำต่อไหมคะ?'))return;
  if(!writeProg(o.data,false))return toast('บันทึกไม่สำเร็จ')
  location.reload()};
 r.onerror=()=>toast('อ่านไฟล์ไม่สำเร็จ');r.readAsText(f)}
