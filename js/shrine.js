// ศาลเจ้า ねこまち神社 (ศาลเจ้าสมมติ · ไม่วาดเทพเป็นตัวละคร · ใช้คำว่า "รับ" ไม่ใช่ "ซื้อ") · ปุ่ม "เข้าศาลเจ้า" ใต้ฉากศาลเจ้า (js/place.js)
// แบบที่เจ้าของเลือก 2026-11-29 (หน้าเทียบ https://claude.ai/artifact/SQgDKpFd3pN2ZT5Md66sm5): ลานศาลเจ้า ก · เซียมซีวันนี้ ก · เอมะ ค · เซียมซีลายขน ค · เครื่องราง ก
// เซียมซีวันนี้ฟรีวันละครั้ง (M.omi = {d: วันที่, k: ดวง}) ดวงดีได้โคบัง คีย์สมุด omi:<วันที่> · เอมะเลือกลายราคาเต็ม คีย์ buy:<ลาย> · เซียมซีลายขน SHR_KUJI คีย์ kuji:<ลาย>
// เครื่องราง (KBI src:'shrine') คีย์ buy:<รหัส> · ตอนสุ่มเล่นอนิเมชันสั้น shrAnim (ปิดอนิเมชันในระบบ = ข้าม) · คัตซีนแบบกาชาเป็นงานถัดไป
// w = น้ำหนักโอกาส (รวม 100) · kb = โคบังที่ได้ · line = ประโยคบนใบเซียมซี (คันจิ N5 · {คันจิ|อ่าน})
const SHR_LUCK=[{k:'daikichi',jp:'大吉',rd:'だいきち',n:'โชคดีมาก',w:15,kb:10,line:'{今日|きょう}は いい{日|ひ}です。',th:'วันนี้เป็นวันที่ดี'},
 {k:'kichi',jp:'吉',rd:'きち',n:'โชคดี',w:35,kb:5,line:'{友|とも}だちに あいましょう。',th:'ไปพบเพื่อนกันเถอะ'},
 {k:'shokichi',jp:'小吉',rd:'しょうきち',n:'โชคดีเล็กน้อย',w:35,kb:2,line:'すこし {休|やす}みましょう。',th:'พักสักหน่อยนะ'},
 {k:'kyo',jp:'凶',rd:'きょう',n:'ไม่ค่อยดี',w:15,kb:0,line:'{明日|あした}は だいじょうぶです。',th:'พรุ่งนี้ไม่เป็นไรแน่นอน'}];
const SHR_KUJI=150;
const SHR_WISH='{猫|ねこ}が {元気|げんき}で ありますように';
let shrEma=null;
const shrRb=s=>s.replace(/\{([^|}]+)\|([^}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>');
const shrCoats=()=>KBI.filter(x=>x.t==='coat'&&!x.goal);
const shrPool=()=>shrCoats().filter(x=>!kbOwns(x.id));
const shrOmas=()=>KBI.filter(x=>x.src==='shrine');
const shrToday=()=>dstr(new Date());
const shrLuck=()=>M.omi&&M.omi.d===shrToday()?SHR_LUCK.find(l=>l.k===M.omi.k):null;
function shrRoll(){let r=Math.random()*100;for(const l of SHR_LUCK){if(r<l.w)return l;r-=l.w}return SHR_LUCK[SHR_LUCK.length-1]}
// ภาพประกอบ (SVG สีจาก token --sh*)
const SHR_NEKO=`<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="44" rx="18" ry="16" class="shn1"/><circle cx="32" cy="26" r="15" class="shn1"/><path d="M19 18l2-10 8 6M45 18l-2-10-8 6" class="shn1"/><path d="M25 26q2 2 4 0M35 26q2 2 4 0" class="shn2"/><rect x="22" y="38" width="20" height="4" class="shn3"/><circle cx="32" cy="44" r="3" class="shn4"/><path d="M46 36q8-8 4-16" class="shn1"/><ellipse cx="32" cy="54" rx="8" ry="5" class="shn4"/></svg>`;
const SHR_BOX=`<svg viewBox="0 0 60 90" aria-hidden="true"><path d="M14 20h32v62H14z" class="shb1"/><path d="M14 20l6-8h20l6 8" class="shb2"/><rect x="27" y="4" width="6" height="12" class="shb3"/><text x="30" y="56" font-size="12" text-anchor="middle" class="shb4" writing-mode="tb">みくじ</text></svg>`;
const SHR_EMA=`<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M10 30 L60 6 L110 30 V84 H10Z" class="she1"/><path d="M48 14q12-8 24 0" class="she2"/></svg>`;
const shrOmaSvg=(it,s=56)=>`<svg width="${s}" height="${Math.round(s*1.3)}" viewBox="0 0 40 52" aria-hidden="true"><path d="M8 10q12-8 24 0v36q-12 4-24 0z" class="sho-${it.k}"/><path d="M14 4q6 6 12 0" class="sho-c"/><rect x="13" y="16" width="14" height="24" rx="2" class="sho-p"/><text x="20" y="31" font-size="7" text-anchor="middle" class="sho-t" writing-mode="tb">${it.jp.slice(0,2)}</text></svg>`;
const shrFoot=()=>`<div class="btns"><button class="sec" data-testid="shr-back" onclick="shrOpen()">กลับลานศาลเจ้า</button><button class="sec" data-testid="shr-go-col" onclick="shClose();goCol()">คลังสะสม</button></div>`;
// ลานศาลเจ้า: แตะจุดในภาพ (แบบ ก)
const SHR_GO={luck:'shrLuckDraw',ema:'shrEmaView',kuji:'shrKujiView',oma:'shrOmaView'};
function shrYard(){const L=shrLuck(),o=(id,x,y,svg,lbl,sub,w)=>`<button class="shr-hot" data-testid="shr-${id}" style="left:${x}%;top:${y}%" onclick="${SHR_GO[id]}()"><span style="width:${w}px">${svg}</span><b>${lbl}</b><span class="st">${sub}</span></button>`;
 return `<div class="shr-yard"><svg class="shr-hall" viewBox="0 0 200 120" aria-hidden="true"><path d="M0 40 Q100 0 200 40Z" class="shh1"/><rect x="20" y="40" width="160" height="70" class="shh2"/><rect x="30" y="50" width="140" height="56" class="shh3"/><path d="M40 60 Q100 70 160 60" class="shh4"/></svg>
${o('luck',20,30,SHR_NEKO,'เซียมซีวันนี้','招き猫みくじ · '+(L?'วันนี้ได้'+L.jp:'ฟรีวันละครั้ง'),84)}${o('ema',80,30,SHR_EMA,'แผงเอมะ 絵馬','เลือกลายขนเอง',96)}${o('kuji',28,66,SHR_BOX,'เซียมซีลายขน','สุ่ม '+SHR_KUJI+' โคบัง',36)}${o('oma',74,66,shrOmaSvg(shrOmas()[0],34),'เครื่องราง お守り','แต่งตัวให้แมว',40)}</div>`}
function shrOpen(){shOpen(`<h2>ねこまち神社 <span class="st">ศาลเจ้าเนโกะมาจิ</span></h2><p class="st">แตะสิ่งที่อยากทำในลานศาลเจ้า · มี ${icx('koban',14,'kb-i')} ${kbBal()} โคบัง</p>${shrYard()}<div class="btns"><button class="sec" data-x="1">ออกจากศาลเจ้า</button><button class="sec" data-testid="shr-go-col" onclick="shClose();goCol()">คลังสะสม</button></div>`,{tid:'shrine'}).querySelector('.cdl').classList.add('shr-w')}
const shrView=h=>shOpen(h,{tid:'shrine'}).querySelector('.cdl').classList.add('shr-w');
// อนิเมชันสุ่มสั้นๆ (กล่องเซียมซีเขย่า) แล้วเรียก done · ปิดอนิเมชันในระบบ = เรียก done ทันที
function shrAnim(done){if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return done();
 const a=document.createElement('div');a.className='cov shov shr-anim';a.dataset.testid='shr-anim';a.setAttribute('aria-label','กำลังเขย่ากล่องเซียมซี');a.innerHTML=`<div class="shr-shake">${SHR_BOX}</div><span class="shr-stick" aria-hidden="true"></span>`;
 document.body.appendChild(a);setTimeout(()=>{a.remove();done()},1500)}
// ---------- เซียมซีวันนี้ (แบบ ก: ใบกระดาษตัวตั้ง) ----------
function shrLuckSlip(L,again){shrView(`<h2>เซียมซีแมวกวัก 招き猫みくじ</h2><p class="st">ฟรีวันละครั้ง</p>
<div data-testid="shr-slip"><div class="shr-slip"><span class="shr-big" data-testid="shr-slip-luck">${L.jp}</span><span class="shr-v" lang="ja">${shrRb(L.line)}</span></div>
<p class="shr-cap"><b>${L.rd} · ${L.n}</b><br>${L.th}${L.kb?`<br>${icx('koban',14,'kb-i')} ${again?'ได้ไปแล้ว':'ได้'} +${L.kb} โคบัง`:'<br>ผูกใบเซียมซีไว้ที่ราว ให้โชคร้ายอยู่ที่ศาลเจ้า ไม่เสียอะไร'}${again?'<br><b>วันนี้เสี่ยงแล้ว พรุ่งนี้มาเสี่ยงใหม่นะ</b>':''}</p></div>
<div class="btns"><button class="g" data-testid="shr-luck-ok" onclick="shrOpen()">${L.kb?'เก็บใบเซียมซี':'ผูกไว้ที่ราว'}</button></div>`)}
function shrLuckDraw(){const had=shrLuck();if(had)return shrLuckSlip(had,true);const L=shrRoll(),d=shrToday();M.omi={d,k:L.k};if(L.kb)kbAdd('omi:'+d,L.kb,'เซียมซีวันนี้ได้'+L.jp,1);saveM();shClose();shrAnim(()=>shrLuckSlip(L,false))}
// ---------- เอมะ (แบบ ค: แผ่นเอมะใหญ่ + ประโยคขอพร + เลื่อนเลือกลาย) ----------
function shrEmaView(){const all=shrCoats(),it=kbItem(shrEma)||all.find(x=>!kbOwns(x.id))||all[0];shrEma=it.id;const own=kbOwns(it.id),bal=kbBal(),short=it.p-bal;
 shrView(`<h2>เขียนเอมะ 絵馬 ขอลายขน</h2><p class="st">เลือกลายที่อยากได้ แตะเพื่อดูบนแผ่นเอมะ · ราคาเต็ม</p>
<div class="shr-emab"><span class="shr-emap">${SHR_EMA}</span><span class="shr-emac">${shCv(it,'shcv','shr-ema-preview')}</span></div>
<div class="shr-jp" lang="ja">${shrRb(SHR_WISH)}</div><div class="st" style="text-align:center">ขอให้แมวแข็งแรงนะ · ลาย${kbName(it)}${it.r?' (หายาก)':''} ${it.p} โคบัง</div>
<div class="shr-car">${all.map(c=>`<button class="${c.id===it.id?'on':''}" data-testid="shr-ema-${c.id}" onclick="shrEma='${c.id}';shrEmaView()" aria-label="${kbName(c)} ${kbOwns(c.id)?'มีแล้ว':c.p+' โคบัง'}">${shCv(c,'pfth')}<b>${kbName(c)}</b><span class="st">${kbOwns(c.id)?'มีแล้ว':c.p}</span></button>`).join('')}</div>
${!own&&short>0?`<p class="shnote">มี ${bal} โคบัง · ขาดอีก ${short} โคบัง</p>`:''}${own?'<p class="shnote">มีลายนี้แล้ว · ใส่ได้ที่คลังสะสม</p>':''}
<div class="btns"><button class="g" data-testid="shr-ema-take" ${own||short>0?'disabled':''} onclick="shrEmaTake('${it.id}')">แขวนเอมะ · รับ ${it.p} โคบัง</button></div>${shrFoot()}`)}
function shrEmaTake(id){const it=kbItem(id);if(!kbSpend(id,it.p,'buy','เขียนเอมะได้'))return;shrEmaView();toast(icx('gift',16)+' ได้ลาย'+kbName(it)+'แล้ว ใส่ได้ที่คลังสะสม')}
// ---------- เซียมซีลายขน (แบบ ค: รูปทุกลาย + โอกาสเป็น %) ----------
function shrKujiView(){const pool=shrPool(),bal=kbBal(),n=pool.length;
 shrView(`<div class="shr-boxi">${SHR_BOX}</div><h2 style="text-align:center">เซียมซีลายขน <span data-testid="shr-kuji-price">${SHR_KUJI}</span> โคบัง</h2>
${n?`<p class="st" style="text-align:center" data-testid="shr-kuji-odds">สุ่ม 1 จาก ${n} ลายที่ยังไม่มี · ลายละ 1/${n} (${(100/n).toFixed(1)}%) · ไม่ซ้ำ · รวมลายหายาก</p><div class="shr-car">${pool.map(c=>`<span>${shCv(c,'pfth')}<b>${kbName(c)}</b>${c.r?'<span class="st">หายาก</span>':''}</span>`).join('')}</div>`:'<p class="shnote" data-testid="shr-kuji-odds">ได้ครบทุกลายแล้ว</p>'}
${n&&bal<SHR_KUJI?`<p class="shnote">มี ${bal} โคบัง · ขาดอีก ${SHR_KUJI-bal} โคบัง</p>`:''}<div class="btns"><button class="g" data-testid="shr-kuji-go" ${n&&bal>=SHR_KUJI?'':'disabled'} onclick="shrKujiGo()">เขย่ากล่อง</button></div>${shrFoot()}`)}
function shrKujiGo(){const pool=shrPool();if(!pool.length||kbBal()<SHR_KUJI)return;const it=pool[Math.floor(Math.random()*pool.length)];if(!kbSpend(it.id,SHR_KUJI,'kuji','เซียมซีลายขนได้'))return;shClose();
 shrAnim(()=>shOpen(`<div class="shrev">${shCv(it,'shcv shpop')}<h2>ได้ลาย<span data-testid="shr-reveal-name">${kbName(it)}</span>!</h2><div class="st">${it.r?'ลายหายาก · ':''}ใส่ได้ที่คลังสะสม</div></div><div class="btns"><button class="sec" data-testid="shr-reveal-close" onclick="shrOpen()">กลับลานศาลเจ้า</button><button class="g" onclick="shClose();goCol()">ไปใส่ที่คลังสะสม</button></div>`,{tid:'shr-reveal'}))}
// ---------- เครื่องราง (แบบ ก: ตาราง 4 ช่อง) ----------
function shrOmaView(){const bal=kbBal();
 shrView(`<h2>เครื่องราง お守り</h2><p class="st">ให้${esc(M.pet.name)}ห้อยคอ · แต่งตัวอย่างเดียว ไม่มีผลต่อการเรียน · ใส่แทนเครื่องประดับ (ทีละอย่าง)</p>
<div class="shr-oma">${shrOmas().map(it=>{const own=kbOwns(it.id);return `<button data-testid="shr-oma-${it.k.slice(4)}" ${own||bal<it.p?'disabled':''} onclick="shrOmaTake('${it.id}')" aria-label="${it.n} ${own?'มีแล้ว':it.p+' โคบัง'}">${shrOmaSvg(it)}<b lang="ja">${shrRb(`{${it.jp}|${it.rd}}`)}</b><span class="st">${it.n.replace('เครื่องราง','')}</span><span>${own?'มีแล้ว':`รับ ${it.p} ${icx('koban',12,'kb-i')}`}</span></button>`}).join('')}</div>${shrFoot()}`)}
function shrOmaTake(id){const it=kbItem(id);if(!kbSpend(id,it.p,'buy','รับ'))return;shrOmaView();toast(icx('gift',16)+' ได้'+it.n+'แล้ว ใส่ได้ที่คลังสะสม')}
