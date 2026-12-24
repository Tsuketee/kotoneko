// โคบัง (小判) เหรียญทองรูปไข่สมัยเอโดะ: สกุลเงินซื้อของแต่งสัตว์เลี้ยงและห้อง · ได้จากผลการเรียนเท่านั้น ไม่ได้จากการกดตอบ · ห้ามผูกเงินจริง
// Energy (จากภารกิจรายวัน) ซื้ออาหารเข้าตู้กับข้าว M.pet.food = {ชนิด: จำนวน} · ป้อนจากหน้าต่างให้อาหารที่หน้าแรก: ความสนิทเพิ่ม ความหิวลด
// สมุดโคบัง M.kbl = [[คีย์, จำนวน, เวลา ms, เหตุผล]] · ยอดคงเหลือและของที่มี (คีย์ buy:/bag:<รหัส>) คำนวณจากสมุด · คีย์ซ้ำไม่บันทึก จึงไม่มีทางได้ซ้ำ
// กติกา: FEATURE_MAP.md ข้อ 15 และ docs/PET_PIXEL.md หัวข้อ "กติกาการออกแบบที่ test ตรวจไม่ได้"
const KB={mast:2,claim:5,sp:3,all:10,wg:20,s7:30,s30:100,bag:150,keep:300,days:40};
// t = ชนิด (coat ลายขน · acc เครื่องประดับ · room ของแต่งห้อง · toy ของเล่นวางในห้อง) · p = ราคาโคบัง · goal = ได้เมื่อจำได้แม่นครบ (ซื้อไม่ได้) · r = หายาก · soon = ยังไม่ได้วาดในฉาก ซื้อไม่ได้
const KBI=[
 {id:'coat:orange',t:'coat',k:'orange',p:200},{id:'coat:silver',t:'coat',k:'silver',p:200},{id:'coat:white',t:'coat',k:'white',p:200},
 {id:'coat:black',t:'coat',k:'black',p:200},{id:'coat:tuxedo',t:'coat',k:'tuxedo',p:200},{id:'coat:korat',t:'coat',k:'korat',p:200},
 {id:'coat:siamese',t:'coat',k:'siamese',p:300,r:1},{id:'coat:calico',t:'coat',k:'calico',goal:250,r:1},
 {id:'acc:scarf',t:'acc',k:'scarf',s:'neck',n:'ผ้าพันคอ',jp:'マフラー',p:120},{id:'acc:bow',t:'acc',k:'bow',s:'head',n:'โบว์',jp:'リボン',p:120},
 {id:'room:daruma',t:'room',k:'daruma',n:'ตุ๊กตาดารุมะ',p:80},{id:'room:poster',t:'room',k:'poster',n:'โปสเตอร์ภูเขา',p:100},
 {id:'room:plant',t:'room',k:'plant',n:'ต้นไม้กระถางใหญ่',p:120},{id:'room:rug',t:'room',k:'rug',n:'พรมลายคลื่น',p:150},
 {id:'toy:ball',t:'toy',k:'ball',n:'ลูกบอลกระดิ่ง',p:60},{id:'toy:wand',t:'toy',k:'wand',n:'ไม้ตกแมวขนนก',p:80},{id:'toy:tower',t:'toy',k:'tower',n:'คอนโดแมวไม้',p:220},
 // เครื่องราง お守り รับที่ศาลเจ้า (js/shrine.js · src:'shrine' ไม่อยู่ในร้านออนไลน์และถุงโชคดี) · แต่งตัวอย่างเดียว ใส่ช่องเดียวกับเครื่องประดับ
 {id:'acc:oma-gaku',t:'acc',k:'oma-gaku',s:'neck',n:'เครื่องรางการเรียน',jp:'学業',rd:'がくぎょう',p:100,src:'shrine'},{id:'acc:oma-ken',t:'acc',k:'oma-ken',s:'neck',n:'เครื่องรางสุขภาพ',jp:'健康',rd:'けんこう',p:100,src:'shrine'},
 {id:'acc:oma-kotsu',t:'acc',k:'oma-kotsu',s:'neck',n:'เครื่องรางเดินทางปลอดภัย',jp:'交通安全',rd:'こうつうあんぜん',p:100,src:'shrine'},{id:'acc:oma-en',t:'acc',k:'oma-en',s:'neck',n:'เครื่องรางผูกมิตร',jp:'縁結び',rd:'えんむすび',p:100,src:'shrine'},
 // เครื่องประดับใหม่ 20 ชิ้น (docs/PET_PIXEL.md "ของตกแต่งแมวใหม่") · s = ช่องที่ใส่ head/neck/body (ใส่ได้ช่องละ 1 ชิ้น)
 // src:'season' + sea = ขายในร้านออนไลน์เฉพาะฤดูนั้น (ฤดูเดียวกับฉาก) · src:'bag' = สุ่มได้จากถุงโชคดีเท่านั้น (p ใช้คิดราคาถุง) · goal = ได้เมื่อจำได้แม่นครบ
 {id:'acc:straw',t:'acc',k:'straw',s:'head',n:'หมวกฟาง',jp:'むぎわらぼうし',p:150,src:'season',sea:'summer'},{id:'acc:knit',t:'acc',k:'knit',s:'head',n:'หมวกไหมพรมปอมปอม',jp:'ニットぼう',p:150,src:'season',sea:'winter'},
 {id:'acc:sakura',t:'acc',k:'sakura',s:'head',n:'กิ๊บดอกซากุระ',jp:'さくらのかみかざり',p:120,src:'season',sea:'spring'},{id:'acc:momiji',t:'acc',k:'momiji',s:'head',n:'กิ๊บใบเมเปิล',jp:'もみじのかみかざり',p:120,src:'season',sea:'autumn'},
 {id:'acc:kitsune',t:'acc',k:'kitsune',s:'head',n:'หน้ากากจิ้งจอก',jp:'きつねのおめん',p:150,src:'bag'},{id:'acc:hachimaki',t:'acc',k:'hachimaki',s:'head',n:'ผ้าคาดหัวสู้ๆ',jp:'はちまき',goal:300},
 {id:'acc:megane',t:'acc',k:'megane',s:'head',n:'แว่นตากลม',jp:'まるめがね',p:120},{id:'acc:hanakan',t:'acc',k:'hanakan',s:'head',n:'มงกุฎดอกไม้',jp:'はなかんむり',p:150,src:'bag'},
 {id:'acc:suzu',t:'acc',k:'suzu',s:'neck',n:'ปลอกคอกระดิ่ง',jp:'すずのくびわ',p:100},{id:'acc:yodare',t:'acc',k:'yodare',s:'neck',n:'ผ้ากันเปื้อนแดง',jp:'まえかけ',p:120},
 {id:'acc:bowtie',t:'acc',k:'bowtie',s:'neck',n:'หูกระต่ายผูกคอ',jp:'ちょうネクタイ',p:120},{id:'acc:muffler',t:'acc',k:'muffler',s:'neck',n:'ผ้าพันคอไหมพรมลายทาง',jp:'しまもようのマフラー',p:150,src:'season',sea:'winter'},
 {id:'acc:tenugui',t:'acc',k:'tenugui',s:'neck',n:'ผ้าโพกคอลายคลื่น',jp:'てぬぐい',p:120,src:'bag'},{id:'acc:tag',t:'acc',k:'tag',s:'neck',n:'ปลอกคอป้ายชื่อรูปปลา',jp:'さかなのなふだ',p:100},
 {id:'acc:hanten',t:'acc',k:'hanten',s:'body',n:'เสื้อฮันเต็น',jp:'はんてん',p:200,src:'season',sea:'winter'},{id:'acc:yukata',t:'acc',k:'yukata',s:'body',n:'ชุดยูกาตะ',jp:'ゆかた',p:200,src:'season',sea:'summer'},
 {id:'acc:rain',t:'acc',k:'rain',s:'body',n:'เสื้อกันฝนสีเหลือง',jp:'レインコート',p:180},{id:'acc:happi',t:'acc',k:'happi',s:'body',n:'เสื้อฮัปปิเทศกาล',jp:'はっぴ',p:200,src:'bag'},
 {id:'acc:randoseru',t:'acc',k:'randoseru',s:'body',n:'กระเป๋านักเรียน',jp:'ランドセル',goal:600},{id:'acc:mant',t:'acc',k:'mant',s:'body',n:'ผ้าคลุมฮีโร่',jp:'マント',p:180}];
const KBT={coat:'ลายขน',acc:'เครื่องประดับ',room:'ของแต่งห้อง',toy:'ของเล่น'};
// เครื่องประดับที่ใส่อยู่ M.pet.acc = สตริงคั่นด้วย , เรียงช่อง หัว คอ ตัว (เช่น 'straw,oma-gaku,hanten') · 'none' = ไม่ใส่ · ข้อมูลเก่าใส่ชิ้นเดียว ('bow') อ่านได้เหมือนเดิม
const ACC_SLOTS=['head','neck','body'],ACC_SLOT_N={head:'หัว',neck:'คอ',body:'ตัว'},ACC_SEA={spring:'ใบไม้ผลิ',summer:'ร้อน',autumn:'ใบไม้ร่วง',winter:'หนาว'};
const accSlot=k=>(KBI.find(x=>x.t==='acc'&&x.k===k)||{}).s;
const accList=a=>String(a||'none').split(',').filter(k=>k&&k!=='none'&&accSlot(k));
const accStr=L=>{const o=ACC_SLOTS.map(s=>L.find(k=>accSlot(k)===s)).filter(Boolean);return o.length?o.join(','):'none'};
// ใส่ k แทนชิ้นเดิมในช่องเดียวกัน · off = ถอด k ถ้าใส่อยู่
const accWith=(a,k,off)=>{const L=accList(a).filter(x=>accSlot(x)!==accSlot(k));return accStr(off?L:[...L,k])};
const accToggle=(a,k)=>accWith(a,k,accList(a).includes(k));
// วิธีได้ของ (บอกในคลังสะสม ห้องแต่งตัว)
const kbHow=it=>it.goal?'แม่น '+it.goal+' ข้อ':it.src==='bag'?'สุ่มจากถุงโชคดี':it.src==='season'?'ฤดู'+ACC_SEA[it.sea]+' · '+it.p+' โคบัง':it.src==='shrine'?'ศาลเจ้า · '+it.p+' โคบัง':it.p+' โคบัง';
// อาหาร: e = ราคา Energy · b = ความสนิทที่ได้ · h = ความหิวที่ลด · รูปพิกเซลอยู่ใน FOODART (js/shop.js)
const FOOD=[{k:'milk',n:'นมอุ่นๆ',e:15,b:4,h:20,map:'onsen',me:12,mjp:'ぎゅうにゅう'},{k:'katsuo',n:'ข้าวโรยปลาโอแห้ง',e:20,b:6,h:25,map:'market',me:16,mjp:'ねこまんま'},{k:'dango',n:'ดังโงะ 3 สี',e:20,b:6,h:20,map:'onsen',me:16,mjp:'だんご'},{k:'tamago',n:'ไข่ม้วนทามาโกะยากิ',e:25,b:8,h:30,map:'station',me:20,mjp:'たまごやき'},{k:'onigiri',n:'ข้าวปั้นปลา',e:30,b:10,h:40,map:'station',me:25,mjp:'おにぎり'},{k:'fish',n:'ปลาย่าง',e:45,b:16,h:60,map:'market',me:36,mjp:'やきざかな'},{k:'udon',n:'อุด้งร้อน',e:55,b:20,h:80,map:'station',me:45,mjp:'うどん'},{k:'sushi',n:'ซูชิมื้อพิเศษ',e:70,b:26,h:100,map:'station',me:60,mjp:'すし'},
 // ร้านสะดวกซื้อในแมพ (js/konbini.js): src = ที่ขาย · c = หมวด · fresh = ของสด ลดราคาตอนดึกได้ · warm = ให้พนักงานอุ่นได้ · art = ใช้รูปของชนิดอื่น
 {k:'niboshi',jp:'にぼし',n:'ปลาตัวเล็กตากแห้ง',e:10,b:3,h:10,src:'konbini',c:'snack'},{k:'treat',jp:'ねこのおやつ',n:'ขนมแมวเลีย',e:10,b:4,h:8,src:'konbini',c:'snack'},
 {k:'dry',jp:'カリカリ',n:'อาหารแมวเม็ด',e:15,b:4,h:25,src:'konbini',c:'snack'},
 {k:'konigiri',jp:'おにぎり',n:'ข้าวปั้นแซลมอน',e:25,b:8,h:35,src:'konbini',c:'light',fresh:1,art:'onigiri'},{k:'kegg',jp:'ゆでたまご',n:'ไข่ต้ม',e:15,b:5,h:25,src:'konbini',c:'light',fresh:1},
 {k:'chicken',jp:'サラダチキン',n:'อกไก่นึ่ง',e:35,b:12,h:50,src:'konbini',c:'light',fresh:1},{k:'sand',jp:'たまごサンド',n:'แซนด์วิชไข่',e:25,b:8,h:30,src:'konbini',c:'light',fresh:1},
 {k:'fudon',jp:'れいとううどん',n:'อุด้งแช่แข็ง',e:45,b:16,h:70,src:'konbini',c:'frozen',warm:1,art:'udon'},{k:'ffish',jp:'やきざかな',n:'ปลาย่างแช่แข็ง',e:45,b:16,h:60,src:'konbini',c:'frozen',warm:1,art:'fish'},
 {k:'bento',jp:'さけべんとう',n:'ข้าวกล่องแซลมอน',e:55,b:20,h:80,src:'konbini',c:'frozen',warm:1,fresh:1},
 {k:'kmilk',jp:'ねこようミルク',n:'นม',e:15,b:4,h:20,src:'konbini',c:'sweet',art:'milk'},{k:'pudding',jp:'ねこようプリン',n:'พุดดิ้ง',e:20,b:6,h:15,src:'konbini',c:'sweet',fresh:1},
 {k:'ice',jp:'ねこようアイス',n:'ไอติม',e:20,b:5,h:10,src:'konbini',c:'sweet'},
 // ร้านออนไลน์ (js/netshop.js): อาหารแมวสูตรต่างประเทศ ไม่ปรุงรส · from = สูตรของประเทศ · ราคารวมค่าส่งจึงแพงกว่าอาหารในแมพ · แต่ละชนิดลดหิว ≥1 สนิท ≥0.28 ต่อ Energy (e2e.js "ร้านออนไลน์ทุกชนิดลดหิว")
 {k:'jerky',n:'อกไก่อบแห้ง',from:'สูตรอเมริกา',e:25,b:7,h:25,src:'net'},{k:'pate',n:'ปาเต้ทูน่า',from:'สูตรฝรั่งเศส',e:35,b:10,h:35,src:'net'},
 {k:'stew',n:'สตูว์ไก่ฟักทอง',from:'สูตรอิตาลี',e:40,b:12,h:45,src:'net'},{k:'lamb',n:'เนื้อแกะบด',from:'สูตรนิวซีแลนด์',e:50,b:16,h:55,src:'net'},
 {k:'salmon',n:'แซลมอนนึ่ง',from:'สูตรนอร์เวย์',e:60,b:20,h:70,src:'net'}];
// เมนูของชิบะ (sp 2 · เจ้าของเลือก 2026-12-23): รหัส ราคา และผลเท่าเมนูแมวทุกชนิด เปลี่ยนชื่อและรูปเฉพาะชนิดที่หมาไม่ควรกินหรือเขียนว่าของแมว · ชนิดที่ไม่อยู่ในตารางใช้ร่วมกับแมว
// หัวหอมและต้นหอมเป็นพิษกับหมา นมวัวอาจทำให้ท้องเสีย (ASPCA) · แซลมอนต้องสุก ปลาต้องถอดก้าง มันหวานสุกปอกเปลือกกินได้ (AKC) · foodFor(ชนิด, sp) = ข้อมูลที่แสดงของสัตว์ชนิดนั้น
const FOOD_SP={2:{udon:{n:'อุด้งไม่ใส่ต้นหอม',art:'dudon'},fudon:{n:'อุด้งแช่แข็งไม่ใส่ต้นหอม',art:'dudon'},sand:{n:'แซนด์วิชไข่ไม่ใส่หัวหอม'},sushi:{n:'ซูชิแซลมอนสุก',art:'dsushi'},dango:{n:'มันหวานเผา',mjp:'やきいも',art:'dimo'},fish:{n:'ปลาย่างถอดก้าง',art:'dfish'},ffish:{n:'ปลาย่างถอดก้างแช่แข็ง',art:'dfish'},
 milk:{n:'นมอุ่นสำหรับหมา',mjp:'いぬようミルク',art:'dmilk'},kmilk:{n:'นมสำหรับหมา',jp:'いぬようミルク',art:'dmilk'},pudding:{n:'พุดดิ้งสำหรับหมา',jp:'いぬようプリン',art:'dpudding'},ice:{n:'ไอติมสำหรับหมา',jp:'いぬようアイス',art:'dice'},treat:{n:'ขนมหมาแท่ง',jp:'いぬのおやつ',art:'dtreat'},dry:{n:'อาหารหมาเม็ด',jp:'ドッグフード',art:'ddry'}},
 // เมนูของกระต่าย (sp 1 · เจ้าของเลือกแนวผสม 2026-12-24): เปลี่ยนครบทุกชนิด ตลาดเช้าและของว่างคอนบินิ = ผักสด ที่อื่น = เมนูญี่ปุ่นทำจากผักและหญ้า
 // วัตถุดิบหลักมาจากรายชื่อที่กระต่ายกินได้หรือให้เป็นของว่างได้ของ PDSA (pdsa.org.uk "Feeding your rabbits")
 1:{tamago:{n:'แครอทม้วน',mjp:'にんじんまき',art:'rcmaki'},onigiri:{n:'ข้าวปั้นหญ้าแห้ง',mjp:'くさおにぎり',art:'roni'},udon:{n:'อุด้งเส้นซูกินี',mjp:'ズッキーニうどん',art:'rzudon'},sushi:{n:'ซูชิผักมื้อพิเศษ',mjp:'やさいずし',art:'rvsushi'},milk:{n:'น้ำอุ่นดอกคาโมมายล์',mjp:'カモミールティー',art:'rtea'},dango:{n:'ดังโงะผัก 3 สี',mjp:'やさいだんご',art:'rvdango'},katsuo:{n:'ใบแครอท',mjp:'にんじんのは',art:'rtops'},
 fish:{n:'แครอททั้งหัว',mjp:'にんじん',art:'rcarrot'},niboshi:{n:'แอปเปิลชิ้นเล็ก',jp:'りんご',art:'rapple'},treat:{n:'ขนมกระต่ายแท่งหญ้า',jp:'うさぎのおやつ',art:'rtreat'},dry:{n:'อาหารกระต่ายเม็ด',jp:'ラビットフード',art:'rdry'},konigiri:{n:'กะหล่ำปลี',jp:'キャベツ',art:'rcabbage'},kegg:{n:'พริกหวาน',jp:'パプリカ',art:'rpaprika'},
 chicken:{n:'สลัดผัก',jp:'サラダ',art:'rsalad'},sand:{n:'ถั่วลันเตาหวาน',jp:'さやえんどう',art:'rpeas'},fudon:{n:'อุด้งซูกินีแช่แข็ง',jp:'れいとううどん',art:'rzudon'},ffish:{n:'แครอทรูปปลาแช่แข็ง',jp:'にんじんのさかな',art:'rcfish'},bento:{n:'ข้าวกล่องผัก',jp:'やさいべんとう',art:'rvbento'},kmilk:{n:'น้ำใบมินต์',jp:'ミントウォーター',art:'rmint'},
 pudding:{n:'พุดดิ้งฟักทอง',jp:'かぼちゃプリン',art:'rvpudding'},ice:{n:'ไอติมเมลอน',jp:'メロンアイス',art:'rfice'},jerky:{n:'หญ้าทิโมธี',art:'rtimothy'},pate:{n:'สมุนไพรรวม',art:'rherb'},stew:{n:'ใบโหระพากับพริกหวาน',art:'rbasil'},lamb:{n:'หญ้าทุ่งกับดอกไม้',art:'rmeadow'},salmon:{n:'ใบสตรอว์เบอร์รี',art:'rberry'}}};
const foodFor=(f,sp)=>({...f,...((FOOD_SP[sp]||{})[f.k])});
const FMAX=9;
const kbCat=()=>(M.pet.sp||0)===0&&!!window.PixelCat;
const kbItem=id=>id==='coat:cream'?{id,t:'coat',k:'cream'}:KBI.find(x=>x.id===id);
const kbName=it=>it.t==='coat'?(window.PixelCat&&PixelCat._t.COATS[it.k]?PixelCat._t.COATS[it.k].name:it.k):it.n;
// ---------- สมุดโคบัง ----------
const kbL=()=>Array.isArray(M.kbl)?M.kbl:(M.kbl=[]);
const kbBal=()=>kbL().reduce((a,r)=>a+(+r[1]||0),0);
const kbHas=key=>kbL().some(r=>r[0]===key);
function kbOwns(id){if(id==='coat:cream')return true;const it=KBI.find(x=>x.id===id);if(!it)return false;return it.goal?kbMastTop()>=it.goal:kbHas('buy:'+id)||kbHas('bag:'+id)||kbHas('kuji:'+id)}
function kbAdd(key,n,why,quiet){if(kbHas(key))return 0;kbL().push([key,n,Date.now(),why]);saveM();if(!quiet)toast(icx('koban',16,'kb-i')+' +'+n+' โคบัง · '+why);return n}
function kbSpend(id,n,how,why){const it=KBI.find(x=>x.id===id);if(!it||n>kbBal()||kbOwns(id))return false;kbL().push([how+':'+id,-n,Date.now(),(why||(how==='bag'?'ถุงโชคดีได้':'แลก'))+kbName(it)]);saveM();return true}
// ---------- ได้โคบัง ----------
// จำได้แม่นเพิ่ม: นับรวมทุกระดับ (คะนะ ka1 ใช้ร่วมทุกระดับ นับครั้งเดียว) เทียบกับยอดที่เคยจ่ายแล้ว (ลืมแล้วจำได้ใหม่ไม่ได้ซ้ำ · เปิดระดับใหม่คะนะไม่ได้ซ้ำ) · ครั้งแรกให้ย้อนหลัง
// คีย์ mast:all:<ยอดรวมที่จ่ายแล้ว> · คีย์เดิม mast:<ระดับ>:<n> (ก่อน v222 นับคะนะซ้ำทุกระดับ) รวมเป็นยอดที่จ่ายแล้ว ไม่หักคืน · e2e.js "ร้านโคบัง: เปิดระดับ N4"
const kbMastAt=lv=>kbL().reduce((a,r)=>{const m=/^mast:([^:]+):(\d+)$/.exec(r[0]);return m&&m[1]===lv?Math.max(a,+m[2]):a},0);
const kbMcnt=key=>Object.values(readJSON(key,{})||{}).filter(v=>v&&v.b>=MASTERY).length;
const kbMastAll=()=>kbMcnt('ka1')+Object.values(LKEY).reduce((a,K)=>a+kbMcnt(K.k)+kbMcnt(K.w)+kbMcnt(K.v),0);
const kbMastPaid=()=>{const old=new Set(kbL().map(r=>(/^mast:([^:]+):\d+$/.exec(r[0])||[])[1]).filter(l=>l&&l!=='all'));return Math.max(kbMastAt('all'),[...old].reduce((a,l)=>a+kbMastAt(l),0))};
// ของเป้าการเรียน (goal) นับจากยอดสูงสุดที่เคยถึง จึงไม่หายเมื่อเปลี่ยนระดับหรือลืม
const kbMastTop=()=>Math.max(kbMastAll(),kbMastPaid(),...kbL().map(r=>+(/^mast:[^:]+:(\d+)$/.exec(r[0])||[0,0])[1]));
function kbMast(quiet){const n=kbMastAll(),was=kbMastPaid();return n>was?kbAdd('mast:all:'+n,(n-was)*KB.mast,'จำได้แม่นเพิ่ม '+(n-was)+' ข้อ',quiet):0}
// รับภารกิจ: คืนจำนวนโคบังที่ได้ ให้ข้อความเด้งตอนกดรับรวมไว้ในข้อความเดียว
function kbClaim(id){const d=M.pet.d,sp=!PM.some(m=>m.id===id);return kbAdd('m:'+d.date+':'+id,sp?KB.sp:KB.claim,sp?'รับภารกิจพิเศษ':'รับภารกิจ',1)+(pall().every(m=>d.cl[m.id])?kbAdd('m5:'+d.date,KB.all,'ภารกิจครบ '+pall().length+' อย่าง',1):0)}
// สตรีค: +30 ทุก 7 วัน และ +100 ทุก 30 วันตลอดรอบ (เจ้าของอนุมัติ 2026-12-08 E7) · คีย์ = วันแรกของรอบ + ครั้งที่ (ครั้งแรกคีย์เดิม s7:<วัน>) · ให้เฉพาะครั้งล่าสุด ไม่จ่ายย้อนหลังรวดเดียว
function kbStreak(){const n=streak();if(n<7)return;const d=new Date();if((M.days[dstr(d)]||0)<M.goal)d.setDate(d.getDate()-1);d.setDate(d.getDate()-(n-1));const k=dstr(d);
 const at=(t,per,amt)=>{const i=Math.floor(n/per);if(i>=1)kbAdd(t+':'+k+(i>1?':'+i:''),amt,'เรียนติดกัน '+i*per+' วัน')};at('s7',7,KB.s7);at('s30',30,KB.s30)}
// สมุดยาวเกิน KB.keep รายการ: รวมรายการเก่ากว่า KB.days วันเป็น "ยอดยกมา" · เก็บคีย์ที่ยังต้องใช้ (ของที่มี สตรีค และจุดสูงสุดของจำได้แม่นแต่ละระดับ)
function kbCompact(){const L=kbL();if(L.length<=KB.keep)return;const cut=Date.now()-KB.days*864e5,top={};
 L.forEach(r=>{const m=/^mast:([^:]+):(\d+)$/.exec(r[0]);if(m&&(!top[m[1]]||+m[2]>top[m[1]][1]))top[m[1]]=[r[0],+m[2]]});
 const keep=r=>/^(buy|bag|kuji|s7|s30):/.test(r[0])||Object.values(top).some(t=>t[0]===r[0])||(!/^mast:/.test(r[0])&&r[2]>=cut);
 const out=L.filter(keep),carry=L.filter(r=>!keep(r)).reduce((a,r)=>a+(+r[1]||0),0);
 M.kbl=carry?[['carry:'+Date.now(),carry,Date.now(),'ยอดยกมา'],...out]:out;saveM()}
// ตอนเปิดแอป: ให้โคบังที่ค้าง (ย้อนหลัง/สตรีค) · ย่อสมุด · เริ่มนับความหิว
function kbCheck(){const p=M.pet;if(!p||!p.name)return;kbCompact();kbMast();kbStreak();if(p.hg==null){p.hg=50;p.ht=Date.now();saveM()}}
// ---------- ถุงโชคดี 福袋: สุ่มเฉพาะชิ้นที่ยังไม่มีและซื้อได้ ทุกชิ้นโอกาสเท่ากัน · ราคา 150 หรือค่าเฉลี่ยของที่เหลือลบ 10% แล้วแต่อันไหนต่ำกว่า ----------
// ลายขนย้ายไปศาลเจ้าเมื่อปลดล็อกศาลเจ้าแล้ว (ร้านออนไลน์และถุงโชคดีไม่มีลายขน) · เครื่องรางรับที่ศาลเจ้าเท่านั้น
// map = แมพที่ขาย (สถานี ออนเซ็น ตลาดเช้า) · me = ราคาในแมพ (ถูกกว่าร้านออนไลน์เพราะไม่มีค่าส่ง) · mjp = ชื่อญี่ปุ่นบนตู้ · ปลดล็อกที่นั้นแล้วออกจากหมวดของเดิม (kbMapOpen)
const kbMapOpen=at=>typeof plState==='function'&&plState().got.includes(at);
const kbShrine=()=>typeof plState==='function'&&plState().got.includes('shrine');
// ถุงโชคดี: ลายขน เครื่องประดับ ของเล่น ของแต่งบ้าน วาดได้เฉพาะแมวพิกเซล (ของเล่น/ของแต่งบ้านขายเฉพาะแมว) · สัตว์อื่นไม่มีถุงโชคดี
const kbPool=()=>!kbCat()?[]:KBI.filter(it=>it.p&&!it.soon&&(!it.src||it.src==='bag')&&!kbOwns(it.id)&&!(it.t==='coat'&&kbShrine()));
function kbBagPrice(){const pool=kbPool();if(!pool.length)return 0;if(pool.length===1)return pool[0].p;return Math.min(KB.bag,Math.floor(pool.reduce((a,it)=>a+it.p,0)/pool.length*.9))} // เหลือชิ้นเดียว = ไม่มีอะไรให้สุ่ม ราคาเต็ม (E8)
function kbBag(){const pool=kbPool(),c=kbBagPrice();if(!pool.length||c>kbBal())return null;const it=pool[Math.floor(Math.random()*pool.length)];return kbSpend(it.id,c,'bag')?it:null}
// ---------- ความหิว 0 (อิ่ม) – 100 (หิวมาก) เพิ่มชั่วโมงละ 4 · ไม่ทำให้ความสนิทลด · หิวน้อยกว่า 10 = อิ่มแล้วไม่กิน ----------
function phg(p){if(p.hg==null)return 50;return Math.max(0,Math.min(100,Math.round(p.hg+(Date.now()-(p.ht||Date.now()))/36e5*4)))}
const phgN=h=>h<10?'อิ่มแปล้':h<45?'อิ่มกำลังดี':h<75?'เริ่มหิวแล้ว':'หิวมาก';
const pfoodN=p=>Object.values(p.food||{}).reduce((a,n)=>a+(+n||0),0);
// กองในตู้กับข้าว: <ชนิด> ปกติ · ~ ซื้อตอนลดราคา (ความสนิท ×0.8) · ^ พนักงานอุ่นให้แล้ว (ความสนิท +2)
const foodBond=(f,key)=>Math.round(f.b*(key.includes('~')?.8:1))+(key.includes('^')?2:0);
function pfood(k){const p=M.pet,base=k.replace(/[~^]+$/,''),f=FOOD.find(x=>x.k===base);if(!f)return false;p.food=p.food||{};const h=phg(p);
 if(!(p.food[k]>0)){pcue('beg');toast(IC.rice+' '+pline(p,'hungry',false));return false}
 if(h<10){toast(IC.rice+' '+p.name+'อิ่มแล้ว ไว้มื้อหน้านะ');return false}
 const bb=foodBond(f,k);p.food[k]--;p.hg=Math.max(0,h-f.h);p.ht=Date.now();pbond(bb);pcue('eat',2600);toast(IC.rice+' '+f.n+(k.includes('^')?' (อุ่นแล้ว)':'')+(k.includes('~')?' (ลดราคา)':'')+' · สนิท +'+bb+' · '+pline(p,'feed',false));ptrack('care');saveM();render();return true}
