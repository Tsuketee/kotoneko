// ศาลเจ้า ねこまち神社 (ศาลเจ้าสมมติ · ไม่วาดเทพเป็นตัวละคร · ใช้คำว่า "รับ" ไม่ใช่ "ซื้อ") · แตะของในฉากศาลเจ้าบนหน้าแรกเปิดได้เลย (แบบ ค 2026-11-30 · กรอบแตะ SPOTS ใน js/pixelcat.js)
// แบบที่เจ้าของเลือก 2026-11-29 (หน้าเทียบ https://claude.ai/artifact/SQgDKpFd3pN2ZT5Md66sm5): เซียมซีวันนี้ ก · เอมะ ค · เซียมซีลายขน ค · เครื่องราง ก · ทางเข้า 2026-11-30 แบบ ค https://claude.ai/artifact/8bYxTgeFceJGwWxByqykmq
// เซียมซีวันนี้ฟรีวันละครั้ง (M.omi = {d: วันที่, k: ดวง}) ดวงดีได้โคบัง คีย์สมุด omi:<วันที่> · เอมะเลือกลายราคาเต็ม คีย์ buy:<ลาย> · เซียมซีลายขน SHR_KUJI คีย์ kuji:<ลาย>
// เครื่องราง (KBI src:'shrine') คีย์ buy:<รหัส> · ตอนสุ่มเล่นคัตซีนพิกเซล shrCut (js/shrcut.js · แตะ = ข้าม · ปิดอนิเมชันในระบบ = ข้าม)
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
const SHR_BOX=`<svg viewBox="0 0 60 90" aria-hidden="true"><path d="M14 20h32v62H14z" class="shb1"/><path d="M14 20l6-8h20l6 8" class="shb2"/><rect x="27" y="4" width="6" height="12" class="shb3"/><text x="30" y="56" font-size="12" text-anchor="middle" class="shb4" writing-mode="tb">みくじ</text></svg>`;
const SHR_EMA=`<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M10 30 L60 6 L110 30 V84 H10Z" class="she1"/><path d="M48 14q12-8 24 0" class="she2"/></svg>`;
const shrOmaSvg=(it,s=56)=>`<svg width="${s}" height="${Math.round(s*1.3)}" viewBox="0 0 40 52" aria-hidden="true"><path d="M8 10q12-8 24 0v36q-12 4-24 0z" class="sho-${it.k}"/><path d="M14 4q6 6 12 0" class="sho-c"/><rect x="13" y="16" width="14" height="24" rx="2" class="sho-p"/><text x="20" y="31" font-size="7" text-anchor="middle" class="sho-t" writing-mode="tb">${it.jp.slice(0,2)}</text></svg>`;
const shrFoot=()=>`<div class="btns"><button class="sec" data-testid="shr-close" data-x="1">ปิด</button><button class="sec" data-testid="shr-go-col" onclick="shClose();goCol()">คลังสะสม</button></div>`;
// แตะของในฉาก (แบบ ค): ไม่มีอะไรทับภาพ · ปุ่ม ? มุมขวาบนแตะแล้วป้ายชื่อขึ้น 4 วินาที · มาศาลเจ้าครั้งแรกป้ายขึ้นเองหนึ่งครั้ง (M.shrTip)
const SHR_GO={luck:'shrLuckDraw',ema:'shrEmaView',kuji:'shrKujiView',oma:'shrOmaView'},SHR_LAB={luck:'เซียมซีวันนี้',ema:'แผงเอมะ',kuji:'เซียมซีลายขน',oma:'เครื่องราง'};
let shrLabT=0;
function shrSpot(id){if(SHR_GO[id])window[SHR_GO[id]]()}
function shrLabels(scn){scn.querySelectorAll('.shr-lab').forEach(x=>x.remove());scn.classList.add('shr-show');const S=PixelCat._t.SPOTS.shrine;
 for(const id in SHR_LAB){const[x,y,w]=S[id],b=document.createElement('button');b.className='shr-lab';b.dataset.testid='shr-lab-'+id;b.textContent=SHR_LAB[id];b.style.left=(x+w/2)/1.6+'%';b.style.top=y/.9+'%';b.onclick=e=>{e.stopPropagation();shrSpot(id)};scn.appendChild(b)}
 clearTimeout(shrLabT);shrLabT=setTimeout(()=>{scn.querySelectorAll('.shr-lab').forEach(x=>x.remove());scn.classList.remove('shr-show')},4000)}
function shrDeco(){const scn=document.querySelector('.scn.px[data-place="shrine"]');if(!scn||scn.querySelector('.shr-q'))return;
 scn.insertAdjacentHTML('beforeend','<button class="shr-q" data-testid="shr-hint" aria-label="ดูว่าแตะอะไรในลานศาลเจ้าได้บ้าง">?</button>');scn.querySelector('.shr-q').onclick=e=>{e.stopPropagation();shrLabels(scn)};
 scn.insertAdjacentHTML('afterend','<p class="shr-tip">แตะของในลานศาลเจ้าได้เลย · แตะ ? เพื่อดูชื่อ</p>');
 if(!M.shrTip){M.shrTip=1;saveM();shrLabels(scn)}}
const shrView=h=>shOpen(h,{tid:'shrine'}).querySelector('.cdl').classList.add('shr-w');
// ---------- เซียมซีวันนี้ (แบบ ก: ใบกระดาษตัวตั้ง) ----------
function shrLuckSlip(L,again){shrView(`<h2>เซียมซีแมวกวัก 招き猫みくじ</h2><p class="st">ฟรีวันละครั้ง</p>
<div data-testid="shr-slip"><div class="shr-slip"><span class="shr-big" data-testid="shr-slip-luck">${L.jp}</span><span class="shr-v" lang="ja">${shrRb(L.line)}</span></div>
<p class="shr-cap"><b>${L.rd} · ${L.n}</b><br>${L.th}${L.kb?`<br>${icx('koban',14,'kb-i')} ${again?'ได้ไปแล้ว':'ได้'} +${L.kb} โคบัง`:'<br>ผูกใบเซียมซีไว้ที่ราว ให้โชคร้ายอยู่ที่ศาลเจ้า ไม่เสียอะไร'}${again?'<br><b>วันนี้เสี่ยงแล้ว พรุ่งนี้มาเสี่ยงใหม่นะ</b>':''}</p></div>
<div class="btns"><button class="g" data-testid="shr-luck-ok" data-x="1">${L.kb?'เก็บใบเซียมซี':'ผูกไว้ที่ราว'}</button></div>`)}
function shrLuckDraw(){const had=shrLuck();if(had)return shrLuckSlip(had,true);const L=shrRoll(),d=shrToday();M.omi={d,k:L.k};if(L.kb)kbAdd('omi:'+d,L.kb,'เซียมซีวันนี้ได้'+L.jp,1);saveM();shClose();shrCut('luck',{rare:L.k==='daikichi',no:SHR_LUCK.indexOf(L),luck:L},()=>shrLuckSlip(L,false))}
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
 shrCut('kuji',{rare:!!it.r,no:shrCoats().findIndex(c=>c.id===it.id),coat:it.k,name:kbName(it)},()=>shOpen(`<div class="shrev">${shCv(it,'shcv shpop')}<h2>ได้ลาย<span data-testid="shr-reveal-name">${kbName(it)}</span>!</h2><div class="st">${it.r?'ลายหายาก · ':''}ใส่ได้ที่คลังสะสม</div></div><div class="btns"><button class="sec" data-testid="shr-reveal-close" data-x="1">ปิด</button><button class="g" onclick="shClose();goCol()">ไปใส่ที่คลังสะสม</button></div>`,{tid:'shr-reveal'}))}
// ---------- เครื่องราง (แบบ ก: ตาราง 4 ช่อง) ----------
function shrOmaView(){const bal=kbBal();
 shrView(`<h2>เครื่องราง お守り</h2><p class="st">ให้${esc(M.pet.name)}ห้อยคอ · แต่งตัวอย่างเดียว ไม่มีผลต่อการเรียน · ใส่แทนเครื่องประดับ (ทีละอย่าง)</p>
<div class="shr-oma">${shrOmas().map(it=>{const own=kbOwns(it.id);return `<button data-testid="shr-oma-${it.k.slice(4)}" ${own||bal<it.p?'disabled':''} onclick="shrOmaTake('${it.id}')" aria-label="${it.n} ${own?'มีแล้ว':it.p+' โคบัง'}">${shrOmaSvg(it)}<b lang="ja">${shrRb(`{${it.jp}|${it.rd}}`)}</b><span class="st">${it.n.replace('เครื่องราง','')}</span><span>${own?'มีแล้ว':`รับ ${it.p} ${icx('koban',12,'kb-i')}`}</span></button>`}).join('')}</div>${shrFoot()}`)}
function shrOmaTake(id){const it=kbItem(id);if(!kbSpend(id,it.p,'buy','รับ'))return;shrOmaView();toast(icx('gift',16)+' ได้'+it.n+'แล้ว ใส่ได้ที่คลังสะสม')}
