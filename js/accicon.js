// ไอคอนพิกเซลของเครื่องประดับ ของแต่งบ้าน และของเล่น 24×24 (แค่ชิ้นของ ไม่มีแมว)
// ใช้ในคลังสะสม ห้องแต่งตัว และแถวสินค้าในร้านออนไลน์ · <canvas class="accic" data-k="<รหัส>" width="24" height="24"> แล้วเรียก accIcons(root)
// แต่ละชิ้นวาดเป็นชั้นวัสดุ (ชื่อชุดสี ACI_M หรือ '!สี' = สีตรง) แล้วระบายเอง: ขอบบนสว่าง ขอบล่างเงา เส้นขอบรอบรูปสีเข้มสุดของชุด
const ACI_M={
 straw:['#f8e7ad','#ecc96c','#c99a3e','#7d5a22'],red:['#f49384','#de5545','#b23a2c','#6e2016'],white:['#ffffff','#f4efe6','#d9d0c2','#8a7f72'],
 navy:['#6f86b8','#3d5590','#2c3f6e','#1b2747'],knit:['#f3a6a0','#e07a72','#bf5a53','#7a3330'],pink:['#ffd6e0','#f7a8bd','#e07f9b','#9c4a62'],
 yel:['#fff1a6','#f7d94c','#d9b02c','#8a6a12'],gold:['#fff0a8','#f2c94c','#c99a22','#7d5a10'],maple:['#ffb26b','#f0742e','#c9501c','#7a2c0c'],
 green:['#b7e08d','#7fbf55','#58963a','#2f5a1e'],blue:['#a9cdf2','#6da4dd','#4a7fbd','#284b78'],brown:['#c99a6a','#a8743f','#83552a','#4a2e14'],
 black:['#6a6a72','#3e3e46','#2a2a30','#151519'],sky:['#d7ecfb','#a9d3f0','#7fb2d9','#3f6c91'],teal:['#9fe0d0','#53b8a2','#3a8f7c','#1d5246'],
 cream:['#fffaf0','#f6ead2','#e0cfaf','#8d7b5d'],purple:['#d3b8f0','#a786d6','#7f5fb0','#4a3470']};
function aciLayer(){const m=new Map(),k=(x,y)=>x+','+y,L={m,
 dot:(x,y,t)=>{x=Math.round(x);y=Math.round(y);m.set(k(x,y),t);return L},
 rect:(x,y,w,h,t)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)L.dot(x+i,y+j,t);return L},
 ell:(cx,cy,rx,ry,t)=>{for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1.05)L.dot(x,y,t)}return L},
 ring:(cx,cy,r,t)=>{for(let a=0;a<64;a++){const q=a/64*Math.PI*2;L.dot(cx+Math.cos(q)*r,cy+Math.sin(q)*r,t)}return L},
 line:(x0,y0,x1,y1,t)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)L.dot(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,t);return L},
 poly:(P,t)=>{const ys=P.map(p=>p[1]),y0=Math.floor(Math.min(...ys)),y1=Math.ceil(Math.max(...ys));for(let y=y0;y<=y1;y++){const xs=[];for(let i=0;i<P.length;i++){const[a,b]=[P[i],P[(i+1)%P.length]];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))xs.push(a[0]+(y+.5-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.ceil(xs[i]-.5);x<=Math.floor(xs[i+1]-.5);x++)L.dot(x,y,t)}return L},
 has:(x,y)=>m.has(k(x,y)),get:(x,y)=>m.get(k(x,y))};return L}
function aciPaint(L,n=24){const g=Array.from({length:n},()=>Array(n).fill(null)),put=(x,y,c)=>{if(x>=0&&y>=0&&x<n&&y<n)g[y][x]=c};
 for(const key of L.m.keys()){const[x,y]=key.split(',').map(Number),t=L.get(x,y);if(t[0]==='!')continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(!L.has(x+dx,y+dy))put(x+dx,y+dy,ACI_M[t][3])}
 for(const[key,t]of L.m){const[x,y]=key.split(',').map(Number);if(t[0]==='!'){put(x,y,t.slice(1));continue}const R=ACI_M[t];put(x,y,L.get(x,y-1)!==t?R[0]:L.get(x,y+1)!==t?R[2]:R[1])}
 return g}
const aciOma=c=>L=>{L.rect(7,6,10,15,c);L.ell(12,6,5,2,c);L.rect(8,9,8,1,'!#f2c94c');L.rect(10,12,4,6,'!#ffffff');L.ring(12,2.5,2,'gold');L.line(12,4,12,5,'gold')};
const ACI={
 straw:L=>{L.ell(12,15,10,3,'straw');L.ell(12,10,6,5.5,'straw');L.rect(6,11,13,2,'red')},
 knit:L=>{L.ell(12,13,9,8,'knit');for(let y=6;y<16;y++)for(let x=4;x<21;x+=3)if(L.has(x,y))L.dot(x,y,'!#c96a62');L.rect(3,15,19,4,'white');L.ell(12,4,2.8,2.6,'white')},
 sakura:L=>{const f=(cx,cy,r)=>{for(let a=0;a<5;a++){const q=a/5*Math.PI*2-Math.PI/2;L.ell(cx+Math.cos(q)*r,cy+Math.sin(q)*r,r*.7,r*.7,'pink')}L.ell(cx,cy,r*.35,r*.35,'yel')};f(10,10,3.6);f(17,16,2.6);L.line(4,19,12,13,'brown')},
 momiji:L=>{const c=[12,11],s=2.1;L.poly([[0,-4],[1.5,-1],[4,-2],[2.5,1],[3,3],[0,2],[-3,3],[-2.5,1],[-4,-2],[-1.5,-1]].map(([x,y])=>[c[0]+x*s,c[1]+y*s]),'maple');L.line(12,15,12,21,'brown')},
 kitsune:L=>{L.poly([[4,7],[6,1],[10,6]],'white');L.poly([[14,6],[18,1],[20,7]],'white');L.ell(12,12,8.5,7.5,'white');L.rect(6,9,3,1,'!#de5545');L.rect(15,9,3,1,'!#de5545');L.rect(6,10,2,1,'!#de5545');L.rect(16,10,2,1,'!#de5545');L.rect(11,16,2,1,'!#3e3e46');L.dot(6,3,'!#de5545');L.dot(18,3,'!#de5545');L.rect(11,6,2,2,'!#de5545')},
 hachimaki:L=>{L.rect(1,8,22,5,'white');L.ell(12,10.5,2.4,2.4,'red');L.poly([[18,12],[23,19],[21,21],[17,13]],'white');L.poly([[17,12],[14,21],[12,20],[16,12]],'white')},
 megane:L=>{L.ring(7,12,4.6,'!#5a3a24');L.ring(17,12,4.6,'!#5a3a24');L.ell(7,12,3.6,3.6,'!#e8f4fb');L.ell(17,12,3.6,3.6,'!#e8f4fb');L.rect(11,11,2,1,'!#5a3a24');L.dot(5,10,'!#ffffff');L.dot(15,10,'!#ffffff')},
 hanakan:L=>{for(let a=0;a<10;a++){const q=a/10*Math.PI*2,x=12+Math.cos(q)*8,y=12+Math.sin(q)*6;L.ell(x,y,2,2,['pink','yel','white','sky','pink','yel','white','pink','sky','white'][a]);L.dot(12+Math.cos(q+.3)*8.5,12+Math.sin(q+.3)*6.5,'green')}},
 suzu:L=>{L.ring(12,10,7.5,'red');L.ring(12,10,6.8,'red');L.ell(12,18,3.6,3.6,'gold');L.rect(10,18,5,1,'!#7d5a10');L.dot(12,20,'!#7d5a10')},
 yodare:L=>{L.poly([[3,4],[21,4],[19,13],[12,20],[5,13]],'red');L.rect(2,3,20,1,'!#f4efe6');L.line(2,3,0,1,'!#f4efe6');L.line(21,3,23,1,'!#f4efe6')},
 bowtie:L=>{L.poly([[12,12],[2,5],[2,19]],'navy');L.poly([[12,12],[22,5],[22,19]],'navy');L.ell(12,12,2.2,2.8,'navy');[[5,9],[6,14],[18,9],[17,14]].forEach(([x,y])=>L.dot(x,y,'!#ffffff'))},
 muffler:L=>{L.ell(12,6,9,3.5,'red');L.rect(13,7,6,14,'red');for(let y=9;y<21;y+=3)L.rect(13,y,6,1,'!#f4efe6');for(let x=5;x<20;x+=4)L.rect(x,4,1,4,'!#f4efe6');for(let x=13;x<19;x+=2)L.dot(x,21,'!#de5545')},
 tenugui:L=>{L.poly([[1,4],[23,4],[12,20]],'blue');for(let y=6;y<16;y+=3)for(let x=4+(y%2)*2;x<21;x+=4)if(L.has(x,y)&&L.has(x+1,y))L.dot(x,y,'!#ffffff');L.ell(21,5,2,1.6,'blue')},
 tag:L=>{L.ring(12,9,7.5,'brown');L.ring(12,9,6.8,'brown');L.line(12,16,12,17,'gold');L.ell(11,20,5,2.6,'gold');L.poly([[15,20],[20,17],[20,23]],'gold');L.dot(8,19,'!#7d5a10')},
 hanten:L=>{L.poly([[6,3],[18,3],[23,10],[20,12],[19,9],[19,22],[5,22],[5,9],[4,12],[1,10]],'navy');for(let y=6;y<22;y+=3)for(let x=3+(y%2)*2;x<22;x+=4)if(L.has(x,y))L.dot(x,y,'!#8ea3d1');L.poly([[9,3],[12,9],[15,3]],'black');L.rect(11,9,2,13,'!#2a2a30');L.rect(7,3,2,19,'black');L.rect(15,3,2,19,'black')},
 yukata:L=>{L.poly([[6,2],[18,2],[23,9],[20,11],[19,8],[19,22],[5,22],[5,8],[4,11],[1,9]],'sky');for(const[x,y]of[[7,7],[16,10],[8,19],[16,19]])L.ell(x,y,1.6,1.6,'purple');L.line(8,2,14,11,'!#2c3f6e');L.line(16,2,10,11,'!#2c3f6e');L.rect(5,12,15,3,'yel')},
 rain:L=>{L.ell(12,5,6,4.5,'yel');L.poly([[6,6],[18,6],[23,22],[1,22]],'yel');L.rect(11,8,2,14,'!#d9b02c');[11,15,19].forEach(y=>L.dot(14,y,'!#f4efe6'));L.ell(12,6,3,2.2,'!#fff6c8')},
 happi:L=>{L.poly([[6,2],[18,2],[23,9],[20,11],[19,8],[19,22],[5,22],[5,8],[4,11],[1,9]],'red');L.rect(7,2,2,20,'white');L.rect(15,2,2,20,'white');for(let x=5;x<20;x+=2)L.dot(x,21,'!#ffffff');L.ell(12,14,2,2,'white');L.dot(12,14,'!#de5545')},
 randoseru:L=>{L.rect(3,5,18,16,'red');L.ell(12,6,9,3,'red');L.rect(3,10,18,2,'!#9c2c20');L.rect(10,14,4,3,'gold');L.rect(6,2,2,4,'!#9c2c20');L.rect(16,2,2,4,'!#9c2c20')},
 mant:L=>{L.poly([[8,3],[16,3],[22,22],[2,22]],'red');L.ell(12,4,2.4,2,'gold');for(let y=8;y<22;y+=4)L.line(12,y,12,y+1,'!#b23a2c')},
 scarf:L=>{L.ell(12,7,9,3.5,'red');L.poly([[14,8],[19,8],[21,21],[15,20]],'red');for(let x=15;x<21;x+=2)L.dot(x+.6,21,'!#b23a2c')},
 bow:L=>{L.poly([[12,11],[2,4],[3,17]],'blue');L.poly([[12,11],[22,4],[21,17]],'blue');L.ell(12,11,2.4,2.8,'blue');L.poly([[11,13],[8,22],[10,22],[12,15]],'blue');L.poly([[13,13],[16,22],[14,22],[12,15]],'blue')},
 // ของแต่งบ้านและของเล่นในร้านออนไลน์ (สีตามที่วาดในห้องแมว js/scenes-home.js)
 daruma:L=>{L.ell(12,13,8.5,9.5,'red');L.ell(12,11,5,4.2,'white');L.rect(9,10,2,2,'!#2c2830');L.rect(14,10,2,2,'!#2c2830');L.line(8,8,10,9,'!#e8b04a');L.line(16,8,14,9,'!#e8b04a');L.line(10,14,14,14,'!#a8322a');L.rect(8,18,9,1,'!#e8b04a');L.rect(11,19,3,2,'!#e8b04a')},
 poster:L=>{L.rect(3,3,19,18,'cream');L.rect(5,5,15,10,'sky');L.poly([[5,15],[11,7],[15,11],[17,9],[20,15]],'blue');L.poly([[10,8.5],[11,7],[12.5,8.5]],'white');L.rect(5,15,15,4,'green');L.ell(12.5,3,1.4,1.4,'!#de5545')},
 plant:L=>{L.poly([[9,15],[8,3],[11,14]],'green');L.poly([[12,15],[12.5,1],[14.5,15]],'green');L.poly([[15,15],[18,5],[16.5,15]],'green');L.poly([[7,15],[4,7],[9,15]],'green');for(const[x,y]of[[9,8],[13,5],[13,10],[17,9],[6,10]])L.dot(x,y,'!#e8e0a8');L.poly([[6,15],[18,15],[17,22],[7,22]],'!#c97b54');L.rect(6,15,12,2,'!#dd9469');L.rect(8,21,8,1,'!#a8613e')},
 rug:L=>{L.rect(2,6,20,12,'!#f3e8d2');L.rect(2,6,20,1,'!#36597f');L.rect(2,17,20,1,'!#36597f');L.rect(2,6,1,12,'!#36597f');L.rect(21,6,1,12,'!#36597f');for(let r=0;r<3;r++)for(let x=4;x<20;x++){const p=(x+r*3)%8,w=p<4?(p===0||p===3?1:0):(p===4||p===7?1:2);L.dot(x,8+r*3+w,w===2?'!#8fb2d4':'!#5b7fa6')}for(let y=6;y<18;y+=2){L.rect(0,y,2,1,'!#e6d6b8');L.rect(22,y,2,1,'!#e6d6b8')}},
 ball:L=>{L.ell(12,13,8,8,'red');L.rect(5,12,15,2,'white');L.ell(12,4,2.6,2,'gold');L.dot(12,5,'!#7d5a10');L.ell(9,9,1.6,1.2,'!#ffd0c8')},
 wand:L=>{L.line(3,22,15,8,'!#a8743f');L.line(4,22,16,8,'!#a8743f');L.line(15,8,17,12,'!#8a8072');L.ell(18,14,3,3.6,'pink');L.poly([[16,16],[19,23],[21,15]],'sky');L.poly([[19,12],[23,9],[22,15]],'yel');L.dot(18,13,'!#ffffff')},
 tower:L=>{L.rect(3,20,18,3,'brown');L.rect(6,9,3,11,'straw');L.rect(15,12,3,8,'straw');for(let y=10;y<20;y+=2){L.rect(6,y,3,1,'!#bfa47a');if(y>12)L.rect(15,y,3,1,'!#bfa47a')}L.rect(2,7,10,3,'cream');L.rect(12,10,10,3,'cream');L.rect(13,2,9,8,'brown');L.ell(17.5,6,2,2.2,'!#3b2e27')},
 'oma-gaku':aciOma('red'),'oma-ken':aciOma('green'),'oma-kotsu':aciOma('blue'),'oma-en':aciOma('pink')};
const aciC={};
function aciGrid(k){if(aciC[k])return aciC[k];const f=ACI[k];if(!f)throw new Error('ไม่มีไอคอนเครื่องประดับ '+k+' (เพิ่มใน ACI ที่ js/accicon.js)');const L=aciLayer();f(L);return aciC[k]=aciPaint(L)}
function accIcons(root){(root||document).querySelectorAll('canvas.accic[data-k]').forEach(c=>{const g=aciGrid(c.dataset.k),x=c.getContext('2d');x.clearRect(0,0,24,24);
 for(let y=0;y<24;y++)for(let i=0;i<24;i++)if(g[y][i]){x.fillStyle=g[y][i];x.fillRect(i,y,1,1)}})}
const accIc=(k,cls='')=>`<canvas class="accic${cls?' '+cls:''}" data-k="${k}" width="24" height="24" aria-hidden="true"></canvas>`;
