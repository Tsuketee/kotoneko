// ต้นแบบของตกแต่งแมว: ข้อมูลและภาพที่ทุกแบบใช้ร่วมกัน (รายการ 20 ชิ้นใหม่ + ของเดิม 6 ชิ้น · ไอคอนพิกเซลแค่ชิ้นของ · ภาพใส่บนแมวท่านั่งของแอป)
// วาดบนตาราง 48×48 เดียวกับแมว (PixelCat._t.frame) · แต่ละชิ้นเป็นรูปทรง + ชุดสี 4 เฉด (สว่าง กลาง เงา เส้นขอบ) ไล่เฉดอัตโนมัติ: ขอบบนสว่าง ขอบล่างเงา
const pa_M={
 straw:['#f8e7ad','#ecc96c','#c99a3e','#7d5a22'],red:['#f49384','#de5545','#b23a2c','#6e2016'],white:['#ffffff','#f4efe6','#d9d0c2','#8a7f72'],
 navy:['#6f86b8','#3d5590','#2c3f6e','#1b2747'],knit:['#f3a6a0','#e07a72','#bf5a53','#7a3330'],pink:['#ffd6e0','#f7a8bd','#e07f9b','#9c4a62'],
 yel:['#fff1a6','#f7d94c','#d9b02c','#8a6a12'],gold:['#fff0a8','#f2c94c','#c99a22','#7d5a10'],maple:['#ffb26b','#f0742e','#c9501c','#7a2c0c'],
 green:['#b7e08d','#7fbf55','#58963a','#2f5a1e'],blue:['#a9cdf2','#6da4dd','#4a7fbd','#284b78'],brown:['#c99a6a','#a8743f','#83552a','#4a2e14'],
 black:['#6a6a72','#3e3e46','#2a2a30','#151519'],sky:['#d7ecfb','#a9d3f0','#7fb2d9','#3f6c91'],teal:['#9fe0d0','#53b8a2','#3a8f7c','#1d5246'],
 cream:['#fffaf0','#f6ead2','#e0cfaf','#8d7b5d'],purple:['#d3b8f0','#a786d6','#7f5fb0','#4a3470']};
// ชั้นวาด: เก็บพิกเซลเป็นวัสดุ แล้วระบายลงตาราง
function pa_L(){const m=new Map(),k=(x,y)=>x+','+y,L={m,
 dot:(x,y,t)=>{x=Math.round(x);y=Math.round(y);m.set(k(x,y),t);return L},
 rect:(x,y,w,h,t)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)L.dot(x+i,y+j,t);return L},
 ell:(cx,cy,rx,ry,t)=>{for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1.05)L.dot(x,y,t)}return L},
 ring:(cx,cy,r,t)=>{for(let a=0;a<64;a++){const q=a/64*Math.PI*2;L.dot(cx+Math.cos(q)*r,cy+Math.sin(q)*r,t)}return L},
 line:(x0,y0,x1,y1,t)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)L.dot(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,t);return L},
 poly:(P,t)=>{const ys=P.map(p=>p[1]),y0=Math.floor(Math.min(...ys)),y1=Math.ceil(Math.max(...ys));for(let y=y0;y<=y1;y++){const xs=[];for(let i=0;i<P.length;i++){const[a,b]=[P[i],P[(i+1)%P.length]];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))xs.push(a[0]+(y+.5-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.ceil(xs[i]-.5);x<=Math.floor(xs[i+1]-.5);x++)L.dot(x,y,t)}return L},
 has:(x,y)=>m.has(k(x,y)),get:(x,y)=>m.get(k(x,y)),del:(x,y)=>m.delete(k(x,y))};return L}
// ระบายชั้นลงตาราง g: t = ชื่อวัสดุ หรือ '!สี' = สีตรง (ไม่ไล่เฉด) · o.line=false ไม่มีเส้นขอบ · o.behind = วาดเฉพาะช่องที่ว่าง (อยู่หลังแมว)
function pa_paint(g,L,o={}){const W=g[0].length,H=g.length,put=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;if(o.behind&&g[y][x]&&!o.own.has(x+','+y))return;if(o.clip&&!o.clip.has(x+','+y))return;g[y][x]=c;o.own.add(x+','+y)};o.own=o.own||new Set();
 const same=(x,y,t)=>L.get(x,y)===t;
 if(o.line!==false)for(const key of L.m.keys()){const[x,y]=key.split(',').map(Number),t=L.get(x,y);if(t[0]==='!')continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(!L.has(x+dx,y+dy))put(x+dx,y+dy,pa_M[t][3])}
 for(const[key,t]of L.m){const[x,y]=key.split(',').map(Number);if(t[0]==='!'){put(x,y,t.slice(1));continue}const R=pa_M[t];put(x,y,!same(x,y-1,t)?R[0]:!same(x,y+1,t)?R[2]:R[1])}
 return g}
const pa_grid=n=>Array.from({length:n},()=>Array(n).fill(null));
// ---------- ของ 20 ชิ้นใหม่ (ตำแหน่ง head/neck/body) · src: shop ร้านออนไลน์ · season ตามฤดู · bag ถุงโชคดี · goal เป้าการเรียน ----------
// wear(L) = วาดบนแมวท่านั่ง (ตา x18–19/29–30 y23–26 · ปาก y27–28 · คอ y29–31 · อก x19–30 y31–44) · icon(L) = แค่ชิ้นของบนตาราง 24×24
const pa_NEW=[
 {k:'straw',s:'head',n:'หมวกฟาง',jp:'むぎわらぼうし',src:'season',sea:'ร้อน',p:150,
  wear:L=>{L.ell(24,12,16,2.4,'straw');L.ell(24,8,8,4.6,'straw');L.rect(16,9,17,2,'red')},
  icon:L=>{L.ell(12,15,10,3,'straw');L.ell(12,10,6,5.5,'straw');L.rect(6,11,13,2,'red')}},
 {k:'knit',s:'head',n:'หมวกไหมพรมปอมปอม',jp:'ニットぼう',src:'season',sea:'หนาว',p:150,
  wear:L=>{L.ell(24,11,13.5,7,'knit');for(let y=4;y<14;y++)for(let x=12;x<37;x+=3)if(L.has(x,y))L.dot(x,y,'!#c96a62');L.rect(10,13,28,4,'white');L.ell(24,3,2.6,2.4,'white')},
  icon:L=>{L.ell(12,13,9,8,'knit');for(let y=6;y<16;y++)for(let x=4;x<21;x+=3)if(L.has(x,y))L.dot(x,y,'!#c96a62');L.rect(3,15,19,4,'white');L.ell(12,4,2.8,2.6,'white')}},
 {k:'sakura',s:'head',n:'กิ๊บดอกซากุระ',jp:'さくらのかみかざり',src:'season',sea:'ใบไม้ผลิ',p:120,
  wear:L=>{const f=(cx,cy)=>{for(let a=0;a<5;a++){const q=a/5*Math.PI*2-Math.PI/2;L.ell(cx+Math.cos(q)*1.8,cy+Math.sin(q)*1.8,1.2,1.2,'pink')}L.dot(cx,cy,'!#f2c94c')};f(31,14);f(35,17)},
  icon:L=>{const f=(cx,cy,r)=>{for(let a=0;a<5;a++){const q=a/5*Math.PI*2-Math.PI/2;L.ell(cx+Math.cos(q)*r,cy+Math.sin(q)*r,r*.7,r*.7,'pink')}L.ell(cx,cy,r*.35,r*.35,'yel')};f(10,10,3.6);f(17,16,2.6);L.line(4,19,12,13,'brown')}},
 {k:'momiji',s:'head',n:'กิ๊บใบเมเปิล',jp:'もみじのかみかざり',src:'season',sea:'ใบไม้ร่วง',p:120,
  wear:L=>{const c=[16,14];L.poly([[c[0],c[1]-4],[c[0]+1.5,c[1]-1],[c[0]+4,c[1]-2],[c[0]+2.5,c[1]+1],[c[0]+3,c[1]+3],[c[0],c[1]+2],[c[0]-3,c[1]+3],[c[0]-2.5,c[1]+1],[c[0]-4,c[1]-2],[c[0]-1.5,c[1]-1]],'maple');L.dot(c[0],c[1]+3,'!#7a2c0c')},
  icon:L=>{const c=[12,11],s=2.1;L.poly([[0,-4],[1.5,-1],[4,-2],[2.5,1],[3,3],[0,2],[-3,3],[-2.5,1],[-4,-2],[-1.5,-1]].map(([x,y])=>[c[0]+x*s,c[1]+y*s]),'maple');L.line(12,15,12,21,'brown')}},
 {k:'kitsune',s:'head',n:'หน้ากากจิ้งจอก',jp:'きつねのおめん',src:'bag',p:0,
  wear:L=>{L.poly([[29,8],[31,4],[33,8]],'white');L.poly([[35,8],[37,4],[38,9]],'white');L.ell(33.5,12,5,4.6,'white');L.dot(31,11,'!#de5545');L.dot(32,11,'!#de5545');L.dot(35,11,'!#de5545');L.dot(36,11,'!#de5545');L.dot(33,15,'!#3e3e46');L.dot(34,15,'!#3e3e46');L.dot(31,4.6,'!#de5545');L.dot(37,4.6,'!#de5545')},
  icon:L=>{L.poly([[4,7],[6,1],[10,6]],'white');L.poly([[14,6],[18,1],[20,7]],'white');L.ell(12,12,8.5,7.5,'white');L.rect(6,9,3,1,'!#de5545');L.rect(15,9,3,1,'!#de5545');L.rect(6,10,2,1,'!#de5545');L.rect(16,10,2,1,'!#de5545');L.rect(11,16,2,1,'!#3e3e46');L.dot(6,3,'!#de5545');L.dot(18,3,'!#de5545');L.rect(11,6,2,2,'!#de5545')}},
 {k:'hachimaki',s:'head',n:'ผ้าคาดหัวสู้ๆ',jp:'はちまき',src:'goal',goal:300,p:0,
  wear:L=>{L.rect(10,15,28,3,'white');L.ell(24,16,1.6,1.6,'red');L.poly([[10,15],[5,13],[6,15],[10,17]],'white');L.poly([[10,17],[5,19],[6,20],[10,18]],'white')},
  icon:L=>{L.rect(1,8,22,5,'white');L.ell(12,10.5,2.4,2.4,'red');L.poly([[18,12],[23,19],[21,21],[17,13]],'white');L.poly([[17,12],[14,21],[12,20],[16,12]],'white')}},
 {k:'megane',s:'head',n:'แว่นตากลม',jp:'まるめがね',src:'shop',p:120,
  wear:L=>{L.ring(18.5,24.5,3.6,'!#5a3a24');L.ring(29.5,24.5,3.6,'!#5a3a24');L.rect(22,24,4,1,'!#5a3a24');L.line(14,23,11,22,'!#5a3a24');L.line(33,23,36,22,'!#5a3a24')},
  icon:L=>{L.ring(7,12,4.6,'!#5a3a24');L.ring(17,12,4.6,'!#5a3a24');L.ell(7,12,3.6,3.6,'!#e8f4fb');L.ell(17,12,3.6,3.6,'!#e8f4fb');L.rect(11,11,2,1,'!#5a3a24');L.dot(5,10,'!#ffffff');L.dot(15,10,'!#ffffff')}},
 {k:'hanakan',s:'head',n:'มงกุฎดอกไม้',jp:'はなかんむり',src:'bag',p:0,
  wear:L=>{for(let i=0;i<8;i++){const x=13+i*3,y=12+Math.abs(i-3.5)*.5;L.ell(x,y,1.5,1.5,['pink','yel','white','pink','sky','yel','white','pink'][i]);if(i<7)L.dot(x+1.5,y+1.3,'green')}},
  icon:L=>{for(let a=0;a<10;a++){const q=a/10*Math.PI*2,x=12+Math.cos(q)*8,y=12+Math.sin(q)*6;L.ell(x,y,2,2,['pink','yel','white','sky','pink','yel','white','pink','sky','white'][a]);L.dot(12+Math.cos(q+.3)*8.5,12+Math.sin(q+.3)*6.5,'green')}}},
 {k:'suzu',s:'neck',n:'ปลอกคอกระดิ่ง',jp:'すずのくびわ',src:'shop',p:100,
  wear:L=>{for(let x=14;x<=34;x++)L.rect(x,29+Math.round(Math.pow((x-24)/10,2)*-1.5+1.5),1,2,'red');L.ell(24,33,2.2,2.2,'gold');L.dot(24,34,'!#7d5a10')},
  icon:L=>{L.ring(12,10,7.5,'red');L.ring(12,10,6.8,'red');L.ell(12,18,3.6,3.6,'gold');L.rect(10,18,5,1,'!#7d5a10');L.dot(12,20,'!#7d5a10')}},
 {k:'yodare',s:'neck',n:'ผ้ากันเปื้อนแดง',jp:'まえかけ',src:'shop',p:120,
  wear:L=>{L.poly([[15,30],[33,30],[31,36],[24,40],[17,36]],'red');L.rect(15,29,19,1,'!#f4efe6')},
  icon:L=>{L.poly([[3,4],[21,4],[19,13],[12,20],[5,13]],'red');L.rect(2,3,20,1,'!#f4efe6');L.line(2,3,0,1,'!#f4efe6');L.line(21,3,23,1,'!#f4efe6')}},
 {k:'bowtie',s:'neck',n:'หูกระต่ายผูกคอ',jp:'ちょうネクタイ',src:'shop',p:120,
  wear:L=>{L.poly([[24,31],[18,28],[18,34]],'navy');L.poly([[24,31],[30,28],[30,34]],'navy');L.ell(24,31,1.4,1.6,'navy');L.dot(20,30,'!#ffffff');L.dot(28,32,'!#ffffff')},
  icon:L=>{L.poly([[12,12],[2,5],[2,19]],'navy');L.poly([[12,12],[22,5],[22,19]],'navy');L.ell(12,12,2.2,2.8,'navy');[[5,9],[6,14],[18,9],[17,14]].forEach(([x,y])=>L.dot(x,y,'!#ffffff'))}},
 {k:'muffler',s:'neck',n:'ผ้าพันคอไหมพรมลายทาง',jp:'しまもようのマフラー',src:'season',sea:'หนาว',p:150,
  wear:L=>{L.ell(24,30,11.5,2.6,'red');L.rect(27,31,5,11,'red');for(let y=33;y<42;y+=3)L.rect(27,y,5,1,'!#f4efe6');for(let x=15;x<34;x+=4)L.rect(x,29,1,3,'!#f4efe6');L.rect(27,42,1,1,'!#de5545');L.rect(29,42,1,1,'!#de5545');L.rect(31,42,1,1,'!#de5545')},
  icon:L=>{L.ell(12,6,9,3.5,'red');L.rect(13,7,6,14,'red');for(let y=9;y<21;y+=3)L.rect(13,y,6,1,'!#f4efe6');for(let x=5;x<20;x+=4)L.rect(x,4,1,4,'!#f4efe6');for(let x=13;x<19;x+=2)L.dot(x,21,'!#de5545')}},
 {k:'tenugui',s:'neck',n:'ผ้าโพกคอลายคลื่น',jp:'てぬぐい',src:'bag',p:0,
  wear:L=>{L.poly([[14,29],[34,29],[24,38]],'blue');for(const[x,y]of[[18,31],[22,31],[26,31],[30,31],[20,33],[24,33],[28,33],[22,35],[26,35]])L.dot(x,y,'!#ffffff');L.ell(33,30,1.5,1.2,'blue');L.dot(35,31,'blue')},
  icon:L=>{L.poly([[1,4],[23,4],[12,20]],'blue');for(let y=6;y<16;y+=3)for(let x=4+(y%2)*2;x<21;x+=4)if(L.has(x,y)&&L.has(x+1,y))L.dot(x,y,'!#ffffff');L.ell(21,5,2,1.6,'blue')}},
 {k:'tag',s:'neck',n:'ปลอกคอป้ายชื่อรูปปลา',jp:'さかなのなふだ',src:'shop',p:100,
  wear:L=>{for(let x=14;x<=34;x++)L.rect(x,29+Math.round(Math.pow((x-24)/10,2)*-1.5+1.5),1,2,'brown');L.poly([[21,33],[25,32],[27,33],[29,32],[29,35],[27,34],[25,35]],'gold')},
  icon:L=>{L.ring(12,9,7.5,'brown');L.ring(12,9,6.8,'brown');L.line(12,16,12,17,'gold');L.ell(11,20,5,2.6,'gold');L.poly([[15,20],[20,17],[20,23]],'gold');L.dot(8,19,'!#7d5a10')}},
 {k:'hanten',s:'body',n:'เสื้อฮันเต็น',jp:'はんてん',src:'season',sea:'หนาว',p:200,
  wear:L=>{L.poly([[13,30],[35,30],[38,40],[10,40]],'navy');for(let y=32;y<40;y+=3)for(let x=12+(y%2)*2;x<37;x+=4)if(L.has(x,y))L.dot(x,y,'!#8ea3d1');L.poly([[20,30],[24,37],[28,30],[27,30],[24,35],[21,30]],'black');L.rect(23,37,2,4,'!#2a2a30');L.rect(17,30,3,11,'black');L.rect(29,30,3,11,'black')},
  icon:L=>{L.poly([[6,3],[18,3],[23,10],[20,12],[19,9],[19,22],[5,22],[5,9],[4,12],[1,10]],'navy');for(let y=6;y<22;y+=3)for(let x=3+(y%2)*2;x<22;x+=4)if(L.has(x,y))L.dot(x,y,'!#8ea3d1');L.poly([[9,3],[12,9],[15,3]],'black');L.rect(11,9,2,13,'!#2a2a30');L.rect(7,3,2,19,'black');L.rect(15,3,2,19,'black')}},
 {k:'yukata',s:'body',n:'ชุดยูกาตะ',jp:'ゆかた',src:'season',sea:'ร้อน',p:200,
  wear:L=>{L.poly([[13,30],[35,30],[38,40],[10,40]],'sky');for(const[x,y]of[[15,33],[31,34],[14,38],[34,38]])L.ell(x,y,1.4,1.4,'purple');L.poly([[19,30],[29,30],[24,37]],'!#2c3f6e');L.poly([[20,30],[28,30],[24,35]],'white');L.line(19,30,26,38,'!#2c3f6e');L.rect(11,36,27,3,'yel')},
  icon:L=>{L.poly([[6,2],[18,2],[23,9],[20,11],[19,8],[19,22],[5,22],[5,8],[4,11],[1,9]],'sky');for(const[x,y]of[[7,7],[16,10],[8,19],[16,19]])L.ell(x,y,1.6,1.6,'purple');L.line(8,2,14,11,'!#2c3f6e');L.line(16,2,10,11,'!#2c3f6e');L.rect(5,12,15,3,'yel')}},
 {k:'rain',s:'body',n:'เสื้อกันฝนสีเหลือง',jp:'レインコート',src:'shop',p:180,
  wear:L=>{L.poly([[13,29],[35,29],[39,40],[9,40]],'yel');L.ell(24,29,8,2,'yel');L.rect(23,31,2,10,'!#d9b02c');[33,36,39].forEach(y=>L.dot(26,y,'!#f4efe6'));L.rect(12,37,4,2,'!#d9b02c');L.rect(32,37,4,2,'!#d9b02c')},
  icon:L=>{L.ell(12,5,6,4.5,'yel');L.poly([[6,6],[18,6],[23,22],[1,22]],'yel');L.rect(11,8,2,14,'!#d9b02c');[11,15,19].forEach(y=>L.dot(14,y,'!#f4efe6'));L.ell(12,6,3,2.2,'!#fff6c8')}},
 {k:'happi',s:'body',n:'เสื้อฮัปปิเทศกาล',jp:'はっぴ',src:'bag',p:0,
  wear:L=>{L.poly([[13,30],[35,30],[38,40],[10,40]],'red');L.rect(17,30,3,11,'white');L.rect(29,30,3,11,'white');for(let x=11;x<38;x+=2)L.dot(x,40,'!#ffffff');L.ell(14,36,1.8,1.8,'white');L.dot(14,36,'!#de5545')},
  icon:L=>{L.poly([[6,2],[18,2],[23,9],[20,11],[19,8],[19,22],[5,22],[5,8],[4,11],[1,9]],'red');L.rect(7,2,2,20,'white');L.rect(15,2,2,20,'white');for(let x=5;x<20;x+=2)L.dot(x,21,'!#ffffff');L.ell(12,14,2,2,'white');L.dot(12,14,'!#de5545')}},
 {k:'randoseru',s:'body',n:'กระเป๋านักเรียน',jp:'ランドセル',src:'goal',goal:600,p:0,
  wear:L=>{L.rect(15,30,3,12,'red');L.rect(30,30,3,12,'red');L.dot(16,36,'!#f2c94c');L.dot(31,36,'!#f2c94c')},
  behind:L=>{L.rect(7,28,34,14,'red');L.rect(7,28,34,3,'!#9c2c20')},
  icon:L=>{L.rect(3,5,18,16,'red');L.ell(12,6,9,3,'red');L.rect(3,10,18,2,'!#9c2c20');L.rect(10,14,4,3,'gold');L.rect(6,2,2,4,'!#9c2c20');L.rect(16,2,2,4,'!#9c2c20')}},
 {k:'mant',s:'body',n:'ผ้าคลุมฮีโร่',jp:'マント',src:'shop',p:180,
  wear:L=>{L.ell(24,30,2,1.6,'gold');L.line(16,29,22,30,'red');L.line(26,30,32,29,'red')},
  behind:L=>{L.poly([[14,29],[34,29],[43,46],[5,46]],'red')},
  icon:L=>{L.poly([[8,3],[16,3],[22,22],[2,22]],'red');L.ell(12,4,2.4,2,'gold');for(let y=8;y<22;y+=4)L.line(12,y,12,y+1,'!#b23a2c')}}];
// ของเดิม 6 ชิ้น: ภาพใส่ใช้ของแอป (ส่วนต่างของ frame(acc) กับ frame('none')) · ไอคอนวาดใหม่แค่ชิ้นของ
const pa_OLD=[
 {k:'scarf',s:'neck',n:'ผ้าพันคอ',jp:'マフラー',src:'shop',p:120,old:1,
  icon:L=>{L.ell(12,7,9,3.5,'red');L.poly([[14,8],[19,8],[21,21],[15,20]],'red');for(let x=15;x<21;x+=2)L.dot(x+.6,21,'!#b23a2c')}},
 {k:'bow',s:'head',n:'โบว์',jp:'リボン',src:'shop',p:120,old:1,
  icon:L=>{L.poly([[12,11],[2,4],[3,17]],'blue');L.poly([[12,11],[22,4],[21,17]],'blue');L.ell(12,11,2.4,2.8,'blue');L.poly([[11,13],[8,22],[10,22],[12,15]],'blue');L.poly([[13,13],[16,22],[14,22],[12,15]],'blue')}},
 ...[['gaku','การเรียน','学業','red'],['ken','สุขภาพ','健康','green'],['kotsu','เดินทางปลอดภัย','交通安全','blue'],['en','ผูกมิตร','縁結び','pink']].map(([k,n,jp,c])=>({k:'oma-'+k,s:'neck',n:'เครื่องราง'+n,jp,src:'shrine',p:100,old:1,
  icon:L=>{L.rect(7,6,10,15,c);L.ell(12,6,5,2,c);L.rect(8,9,8,1,'!#f2c94c');L.rect(10,12,4,6,'!#ffffff');L.ring(12,2.5,2,'gold');L.line(12,4,12,5,'gold')}}))];
const pa_ALL=[...pa_NEW,...pa_OLD],pa_SLOT={head:'หัว',neck:'คอ',body:'ตัว'},pa_SRC={shop:'ร้านออนไลน์',season:'ตามฤดู',bag:'ถุงโชคดี',goal:'เป้าการเรียน',shrine:'ศาลเจ้า'};
const pa_by=k=>pa_ALL.find(x=>x.k===k);
const pa_how=it=>it.src==='goal'?'แม่น '+it.goal+' ข้อ':it.src==='bag'?'สุ่มได้ ซื้อตรงไม่ได้':it.src==='season'?'ฤดู'+it.sea+' · '+it.p+' โคบัง':it.p+' โคบัง';
// ภาพแมวท่านั่งใส่ของตามตำแหน่ง W = {head, neck, body} (ลำดับ: หลังแมว → แมว → ตัว → คอ → หัว)
const pa_diff={};function pa_oldOver(k,tm,coat){const T=PixelCat._t,key=k+tm+coat;if(pa_diff[key])return pa_diff[key];const a=T.frame('sit',0,tm,coat,'none'),b=T.frame('sit',0,tm,coat,k),o=[];
 for(let y=0;y<48;y++)for(let x=0;x<48;x++)if(a[y][x]!==b[y][x])o.push([x,y,b[y][x]]);return pa_diff[key]=o}
function pa_catGrid(W,tm='light',coat){coat=coat||M.pet.coat||'orange';const T=PixelCat._t,g=T.frame('sit',0,tm,coat,'none').map(r=>r.slice()),own=new Set(),body=new Set();g.forEach((r,y)=>r.forEach((v,x)=>{if(v&&y<44)body.add(x+','+y)}));
 for(const s of['body','neck','head']){const it=W[s]&&pa_by(W[s]);if(it&&it.behind)pa_paint(g,(()=>{const L=pa_L();it.behind(L);return L})(),{behind:true,own})}
 for(const s of['body','neck','head']){const it=W[s]&&pa_by(W[s]);if(!it)continue;if(it.old){pa_oldOver(it.k,tm,coat).forEach(([x,y,c])=>{g[y][x]=c});continue}const L=pa_L();it.wear(L);pa_paint(g,L,s==='body'?{clip:body}:{})}
 return g}
function pa_drawGrid(cv,g){const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++)if(g[y][x]){c.fillStyle=g[y][x];c.fillRect(x,y,1,1)}}
function pa_iconGrid(k){const it=pa_by(k),L=pa_L();it.icon(L);return pa_paint(pa_grid(24),L)}
// ใส่ภาพลงผืนผ้าใบทุกอันที่มี data-pa-cat (ค่า = JSON ของ W) หรือ data-pa-icon (ค่า = k) หลังสร้าง HTML
function pa_mount(root=document){const tm=document.documentElement.dataset.theme==='dark'?'dark':'light';
 root.querySelectorAll('canvas[data-pa-icon]').forEach(c=>pa_drawGrid(c,pa_iconGrid(c.dataset.paIcon)));
 root.querySelectorAll('canvas[data-pa-cat]').forEach(c=>pa_drawGrid(c,pa_catGrid(JSON.parse(c.dataset.paCat),tm,c.dataset.coat)))}
const pa_icon=(k,cls='')=>`<canvas class="pa-ic ${cls}" width="24" height="24" data-pa-icon="${k}" aria-hidden="true"></canvas>`;
const pa_cat=(W,cls='',coat='')=>`<canvas class="pa-cat ${cls}" width="48" height="48" data-pa-cat='${JSON.stringify(W)}'${coat?` data-coat="${coat}"`:''} aria-hidden="true"></canvas>`;
// สิ่งที่มี (จำลอง) และที่ใส่อยู่ · ใส่ได้ช่องละชิ้น
window.pa_own=new Set(['scarf','bow','oma-gaku','straw','suzu','megane','yodare','bowtie','rain','hachimaki','kitsune','yukata','hanten','sakura']);
window.pa_W={head:null,neck:null,body:null};
function pa_wear(k){const it=pa_by(k);if(!pa_own.has(k))return;pa_W[it.s]=pa_W[it.s]===k?null:k;if(window.pa_onWear)pa_onWear()}
// หน้ารวมของทั้งหมด (ทุกแบบเหมือนกัน): ไอคอน + แมวใส่ + ตำแหน่ง + ได้มาทาง
function pa_catalog(){const card=it=>`<div class="pa-cc"><div class="pa-ccp">${pa_icon(it.k,'pa-ic3')}${pa_cat({[it.s]:it.k},'pa-cat2')}</div><b>${it.n}</b><span lang="ja">${it.jp}</span><span class="pa-tg pa-${it.s}">${pa_SLOT[it.s]}</span><span class="st">${pa_SRC[it.src]} · ${pa_how(it)}</span></div>`;
 shOpen(`<h2>ของตกแต่งแมว · ชิ้นใหม่ที่เสนอ ${pa_NEW.length} ชิ้น</h2><p class="st">ซ้าย = ไอคอนในคลังสะสม (แค่ชิ้นของ) · ขวา = แมวใส่จริง · เลือก 15 ชิ้น</p>
 ${['head','neck','body'].map(s=>`<h3>${pa_SLOT[s]}</h3><div class="pa-cg">${pa_NEW.filter(x=>x.s===s).map(card).join('')}</div>`).join('')}
 <h2>ของเดิม 6 ชิ้น (ไอคอนใหม่)</h2><div class="pa-cg">${pa_OLD.map(card).join('')}</div>`,{tid:'pa-catalog'});pa_mount()}
(()=>{const s=document.createElement('style');s.textContent=`
.pa-ic,.pa-cat{image-rendering:pixelated;display:block}.pa-ic3{width:72px;height:72px}.pa-cat2{width:96px;height:96px}
.pa-cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:10px;margin:8px 0 16px}
.pa-cc{border:1px solid var(--bd);border-radius:14px;padding:10px;display:grid;gap:2px;background:var(--card)}.pa-cc b{font-size:15px}
.pa-ccp{display:flex;align-items:center;justify-content:space-between;gap:6px;background:var(--bg);border-radius:10px;padding:6px 8px}
.pa-tg{justify-self:start;font-size:12px;border-radius:999px;padding:1px 8px;color:#fff}.pa-head{background:#c2603f}.pa-neck{background:#3f7a8f}.pa-body{background:#6a5aa8}`;document.head.appendChild(s)})();
// แบบ ค · ช่องสวมใส่: แมวตัวใหญ่ซ้าย ช่อง 3 ช่องขวา (หัว คอ ตัว) แสดงไอคอนของที่ใส่อยู่หรือ "ว่าง" · แตะช่อง = เลือกช่อง แล้วตารางข้างล่างโชว์เฉพาะของของช่องนั้น · แตะของ = ใส่ · ปุ่ม "ถอด" ของช่องนั้น
window.pa_S='head';
function pa_open(){const slot=s=>{const it=pa_W[s]&&pa_by(pa_W[s]);return `<button class="pa-cs${pa_S===s?' pa-con':''}" onclick="pa_S='${s}';pa_onWear()" aria-pressed="${pa_S===s}"><span class="pa-tg pa-${s}">${pa_SLOT[s]}</span>${it?pa_icon(it.k,'pa-ic2'):'<span class="pa-ce">ว่าง</span>'}<small>${it?it.n:'แตะเพื่อเลือก'}</small></button>`};
 const tile=it=>{const own=pa_own.has(it.k),on=pa_W[it.s]===it.k;return `<${own?'button':'div'} class="pfi pa-ct${on?' on':own?'':' pfo'}"${own?` onclick="pa_W['${it.s}']=null;pa_wear('${it.k}')"`:''}>${pa_icon(it.k,'pa-ic2')}${own?'':icx('lock',16,'pfl')}<b>${it.n}</b><span>${on?'ใส่อยู่':own?'แตะเพื่อใส่':pa_how(it)}</span></${own?'button':'div'}>`};
 shOpen(`<h2>ช่องสวมใส่</h2><div class="pa-cw"><div class="pa-cl">${pa_cat(pa_W,'pa-cat4')}</div><div class="pa-cr">${['head','neck','body'].map(slot).join('')}</div></div>
 <div class="pfk pa-ck"><span>ของสำหรับช่อง${pa_SLOT[pa_S]}</span>${pa_W[pa_S]?`<button class="sec pa-cx" onclick="pa_W['${pa_S}']=null;pa_onWear()">ถอด${pa_by(pa_W[pa_S]).n}</button>`:''}</div>
 <div class="pfg">${pa_ALL.filter(x=>x.s===pa_S).sort((p,q)=>pa_own.has(q.k)-pa_own.has(p.k)).map(tile).join('')}</div>`,{tid:'pa-c'});pa_mount()}
window.pa_onWear=pa_open;
(()=>{const s=document.createElement('style');s.textContent=`.pa-cw{display:flex;gap:12px;align-items:stretch}.pa-cl{flex:1;display:grid;place-items:center;background:var(--bg);border-radius:16px}.pa-cat4{width:168px;height:168px}
.pa-cr{display:grid;gap:8px;width:46%}.pa-cs{display:grid;grid-template-columns:auto 48px 1fr;align-items:center;gap:8px;text-align:left;border:2px solid var(--bd);border-radius:12px;background:var(--card);padding:6px 8px;color:var(--fg)}
.pa-con{border-color:#c2603f;box-shadow:0 0 0 2px #c2603f55}.pa-ce{display:grid;place-items:center;width:44px;height:44px;border:2px dashed var(--bd);border-radius:10px;font-size:12px;color:var(--mut,#888)}.pa-cs small{font-size:13px}
.pa-ic2{width:48px;height:48px;margin:4px auto}.pa-ct{position:relative}.pa-ct .pfl{position:absolute;right:8px;top:8px}.pa-ck{display:flex;justify-content:space-between;align-items:center;margin-top:14px}.pa-cx{padding:4px 12px;font-size:13px}`;document.head.appendChild(s)})();
