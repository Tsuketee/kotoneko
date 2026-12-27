// ฉากพิกเซลกลุ่มสถานี ร้านสะดวกซื้อ ตลาดเช้า · js/scenes.js เรียก PixelScenesTown(kit) ตอน PixelScenes ทำงาน (ไฟล์นี้ต้องโหลดก่อน js/pixelcat.js)
const PixelScenesTown = k => {
const { sky, rect, dot, SW, blob, season, fall, handAt, snowDay, cloudKey, SNOW, moonSky, moonXY, cloudImg, poly, SH, fallIn } = k;
// ===== สถานีรถไฟ (駅): หลังคาชานชาลามีไฟ เมืองไกล ชานชาลาฝั่งตรงข้าม รางรถไฟ เสาไฟฟ้าเหนือราง ป้ายสถานีรูปอุ้งเท้า ตู้กดน้ำ ม้านั่ง แถบเบรลล์สีเหลือง · ฉากหน้า: เสาชานชาลากับนาฬิกา
// ขยับ: เมฆลอย รถไฟสามตู้วิ่งผ่านทุก 120 วินาที (วิ่งผ่านเฉยๆ ไม่จอด) (ใช้เวลาราว 4 วินาที วิ่งหลังม้านั่งกับตู้กดน้ำ) เข็มนาฬิกาบนเสาเดินตามเวลาจริง
const TCOL={light:{sky:'#cfe9f7',sky2:'#e6f4fb',sun:'#ffd987',cloud:'#ffffff',cloud2:'#d5e2ee',city:'#b8c6d4',city2:'#a6b5c4',cwin:null,roof:'#6f6a73',roof2:'#5a5660',beam:'#8b8590',sign:'#ffffff',signb:'#4f8fd6',ink:'#3b3540',
  wall:'#ddd8cf',wall2:'#cbc5bb',vm:'#d9625c',vm2:'#b84c47',vmg:'#eef4f6',vglow:null,d1:'#5b9bd6',d2:'#f0bb55',d3:'#86c49b',bench:'#c49a73',bench2:'#a97e58',plat:'#d8d3cb',plat2:'#c4beb4',edge:'#f0c84a',edge2:'#d4a92c',
  mat:'#7fb0d8',mat2:'#5f93c0',mat3:'#a9cbe8',pil:'#9aa0a8',pil2:'#80868f',pil3:'#b8bec5',clock:'#ffffff',line:'#5a5660',shade:'rgba(60,60,70,.16)',moon:null,
  opl:'#d3cec6',opf:'#b5afa5',fen:'#a3a9b0',bal:'#b3aca1',bal2:'#9d968a',slp:'#8f806e',rail:'#7f848b',rail2:'#d0d4d8',pole:'#8b8590',wire:'#6a6670',lampf:'#fdfdf5',lglow:null,white:'#f7f5f0',
  c1:'#ece4d6',c2:'#cfdbe5',c3:'#e6d3c5',c4:'#d6dfcd',btop:'#a9b3bd',bsh:'rgba(60,70,90,.16)',win:'#a7c3d8',win2:'#eef6fb',balc:'#f6f3ec',haze:'#c6d4e1',haze2:'#b3c4d4',tank:'#c2bbb0',ac:'#dcdcd8',sgn1:'#e8735a',sgn2:'#f0bb55',sgn3:'#5f93c0',
  led0:'#1f1d23',ledO:'#f2a93b',ledG:'#7fd36b',ledR:'#ff6b5a',ledGl:null,vmw:'#f4f8fa',d4:'#e8735a',d5:'#f7f4ec',d6:'#7a4f34',cap:'#b9bec4',btn1:'#7fd3ff',btn2:'#ff9a8a',lcd:'#2f3a2f',bin1:'#5f93c0',bin2:'#86c49b',seat:'#5f93c0',seat2:'#4a78a8',seat3:'#8ab4dc',mark:'#6fbf8a',
  trn:'#eef1f3',trn2:'#d3d9de',trn3:'#aab3ba',tst:'#4f8fd6',tst2:'#3b6aa0',twin:'#8fb8d8',twin2:'#c4dcee',tun:'#5c6168',wheel:'#3f4248',head:'#fff6c0',pax:'#6f8aa0'},
 dark:{sky:'#1e2b47',sky2:'#273860',moon:'#f4e4a6',city:'#2b3446',city2:'#252d3d',cwin:'#f4d27a',roof:'#2e2b31',roof2:'#25232a',beam:'#3e3a42',sign:'#cfcac2',signb:'#3b6aa0',ink:'#2a2530',
  wall:'#3a3631',wall2:'#322e2a',vm:'#9c4744',vm2:'#7e3936',vmg:'#f2f0d8',vglow:'rgba(242,240,216,.14)',d1:'#4a7fae',d2:'#c49a45',d3:'#6d9c7c',bench:'#7d604a',bench2:'#634a37',plat:'#47433e',plat2:'#3c3834',edge:'#b8952f',edge2:'#987a22',
  mat:'#4f6f8c',mat2:'#3f5a73',mat3:'#6585a2',pil:'#4e535a',pil2:'#41454b',pil3:'#5e636a',clock:'#e8e4dc',line:'#9aa0a8',shade:'rgba(0,0,0,.3)',
  opl:'#4a4641',opf:'#3c3935',fen:'#4e535a',bal:'#3d3a36',bal2:'#33302d',slp:'#2e2924',rail:'#4a4d52',rail2:'#8a8f95',pole:'#3e3a42',wire:'#5e5a64',lampf:'#fffbe6',lglow:'rgba(255,248,220,.07)',white:'#bdb9b2',
  c1:'#2f3748',c2:'#28303f',c3:'#333a4b',c4:'#2a3342',btop:'#3d4659',bsh:'rgba(0,0,0,.22)',win:'#1c2232',win2:'#1c2232',balc:'#3f4859',haze:'#222a3a',haze2:'#283044',tank:'#3a4050',ac:'#3a4050',sgn1:'#d0644f',sgn2:'#d9ad48',sgn3:'#4f86c0',
  led0:'#141317',ledO:'#ffb347',ledG:'#8ff07a',ledR:'#ff7a68',ledGl:'rgba(255,190,90,.10)',vmw:'#f6f4dc',d4:'#c0604c',d5:'#e8e4d4',d6:'#5e3c28',cap:'#9aa0a7',btn1:'#8fe0ff',btn2:'#ffa898',lcd:'#22301f',bin1:'#3f6a96',bin2:'#5e8f6c',seat:'#3f6a96',seat2:'#335a82',seat3:'#5a86b4',mark:'#4f9a6a',
  trn:'#b9bec4',trn2:'#9aa0a7',trn3:'#7d838a',tst:'#3b6aa0',tst2:'#2d5280',twin:'#f2e2a8',twin2:'#fff4cc',tun:'#2f3236',wheel:'#232528',head:'#fff6c0',pax:'#8a7a5a'}};
function stationFar(c,k){sky(c,k,48,[79,16,58,102,9])} // พระจันทร์: อยู่ในช่องฟ้าระหว่างป้ายไฟกับป้ายสถานี (ไม่ค้างหลังเสานาฬิกา) ขึ้น-ตกหลังป้ายและตึก
// เมืองอยู่หน้าเมฆ (7 หลัง เว้นช่องให้เห็นฟ้า ตึกสูงไกล 2 หลัง)
function stationCity(c,k){const R=seedRng(41),win=()=>k.cwin?(R()<.42?k.cwin:k.win):(R()<.14?k.win2:k.win);
 [[38,23,8],[95,19,7]].forEach(([x,y,w],i)=>{rect(c,x,y,w,47-y,k.haze);if(i){rect(c,x+3,y-6,1,6,k.haze);dot(c,x+3,y-7,k.sgn1)}
  for(let wy=y+2;wy<40;wy+=3)for(let wx=x+1;wx<x+w-1;wx+=2)if(R()<.4)dot(c,wx,wy,k.cwin&&R()<.5?k.cwin:k.haze2)});                           // ตึกสูงไกลๆ (จางในหมอก)
 CITY.forEach(([x,y,w,t],i)=>bldg(c,x,y,w,t,k,R,win,i))}
// ตึกฉากหลังสถานี: office = กระจกเป็นตาราง · apt = แมนชันมีระเบียงทุกชั้นและผ้าตาก · shop = ตึกเตี้ยมีป้ายโฆษณาบนหลังคา (สีล้วน ไม่มีตัวหนังสือ)
// ของบนดาดฟ้า: ถังน้ำ แอร์ เสาอากาศ ราวกันตก · ด้านขวามีเงา 1 px · กลางคืนหน้าต่างเปิดไฟบางบาน
const CITY=[[0,34,14,'apt'],[23,29,11,'off'],[50,38,13,'shop'],[78,33,15,'apt'],[112,27,11,'off'],[133,37,12,'shop'],[149,31,11,'apt']];
function bldg(c,x,y,w,t,k,R,win,i){const B=47;rect(c,x,y,w,B-y,[k.c1,k.c2,k.c3,k.c4][i%4]);rect(c,x,y,w,1,k.btop);
 if(t==='off'){for(let wy=y+2;wy<B-1;wy+=3)for(let wx=x+1;wx<x+w-2;wx+=3)rect(c,wx,wy,2,2,win());rect(c,x+(w>>1),y-4,1,4,k.btop);dot(c,x+(w>>1),y-5,k.sgn1)}
 else if(t==='apt'){for(let wy=y+3;wy<B;wy+=4){for(let wx=x+1;wx<x+w-2;wx+=3)rect(c,wx,wy-2,2,2,win());rect(c,x,wy,w-1,1,k.balc);if(R()<.45)dot(c,x+2+((R()*(w-5))|0),wy-1,[k.d1,k.d2,k.d3,k.white][(R()*4)|0])}
  rect(c,x+1,y-3,3,2,k.tank);dot(c,x+1,y-1,k.btop);dot(c,x+3,y-1,k.btop);rect(c,x+w-5,y-2,3,2,k.ac);for(let rx=x;rx<x+w;rx+=2)dot(c,rx,y-1,k.btop)}
 else{for(let wx=x+1;wx<x+w-2;wx+=3)rect(c,wx,y+3,2,3,win());rect(c,x,y+7,w-1,1,k.balc);rect(c,x+1,y+8,w-3,B-y-8,k.win);
  const sc=[k.sgn1,k.sgn2,k.sgn3][i%3];rect(c,x+1,y-5,w-2,4,sc);rect(c,x+2,y-4,w-4,2,k.white);rect(c,x+3,y-4,2,2,sc);dot(c,x+2,y-1,k.btop);dot(c,x+w-3,y-1,k.btop)} // ป้ายบนหลังคา
 rect(c,x+w-1,y,1,B-y,k.bsh)}
// ชานชาลาฝั่งตรงข้าม รั้ว หินโรยทาง หมอนรองราง ราง เสาไฟฟ้าและสายเหนือราง (อยู่หน้าเมฆ หลังรถไฟ)
function stationMid(c,k){stationCity(c,k);rect(c,0,41,SW,1,k.fen);for(let x=4;x<SW;x+=10)rect(c,x,41,1,6,k.fen);
 rect(c,64,36,1,11,k.pole);rect(c,77,36,1,11,k.pole);rect(c,62,33,18,6,k.ink);rect(c,63,34,16,4,k.sign);rect(c,63,37,16,1,k.signb);rect(c,69,35,4,1,k.ink);   // ป้ายสถานีฝั่งตรงข้าม (ไม่มีตัวหนังสือ)
 rect(c,30,43,12,1,k.seat2);rect(c,30,41,12,2,k.seat);dot(c,31,44,k.pole);dot(c,40,44,k.pole);rect(c,118,40,6,6,k.vm2);rect(c,119,41,4,3,k.vmg);              // ม้านั่งกับตู้กดน้ำฝั่งตรงข้าม
 rect(c,0,47,SW,2,k.opl);rect(c,0,47,SW,1,k.white);rect(c,0,49,SW,4,k.opf);            // ชานชาลาฝั่งตรงข้าม + รั้ว
 rect(c,0,53,SW,17,k.bal);for(let y=54;y<70;y+=2)for(let x=y%4?1:0;x<SW;x+=3)rect(c,x,y,1,1,k.bal2);for(let x=2;x<SW;x+=6)rect(c,x,57,3,10,k.slp);           // หินโรยทาง หมอนรองราง
 if(k.season==='winter'){const R=seedRng(53);for(let i=0;i<70;i++)rect(c,(R()*SW)|0,54+((R()*15)|0),1+(R()<.4),1,R()<.7?k.sn:k.sn2);rect(c,0,47,SW,1,k.sn)}       // หนาว: หิมะประบนหินโรยทางและขอบชานชาลาฝั่งตรงข้าม
 [59,64].forEach(y=>{rect(c,0,y,SW,1,k.rail2);rect(c,0,y+1,SW,1,k.rail)});                                                                                  // ราง
 [24,112].forEach(x=>{rect(c,x,12,2,41,k.pole);rect(c,x,20,12,1,k.pole);rect(c,x+11,20,1,7,k.pole)});rect(c,0,20,SW,1,k.wire);rect(c,0,26,SW,1,k.wire);for(let x=6;x<SW;x+=14)rect(c,x,21,1,5,k.wire)} // เสาไฟฟ้า สายเหนือราง
// รถไฟสามตู้ (วาดครั้งเดียวต่อชุดสี) หัวรถอยู่ซ้าย วิ่งจากขวาไปซ้าย · ภาพเริ่มที่ y=26 (สายไฟ) ล้อแตะรางที่ y=64
const TRAIN_T=120000,TRAIN_V=.11,TRAIN_W=3*72,trC={},trainX=A=>{if(!A.P)return null;const x=SW+6-(A.ms%TRAIN_T)*TRAIN_V;return x>-TRAIN_W-6?Math.round(x):null};
function trainImg(k){const id=k.trn+k.twin;if(trC[id])return trC[id];const v=document.createElement('canvas');v.width=TRAIN_W;v.height=40;const c=v.getContext('2d');
 for(let i=0;i<3;i++){const x0=i*72;
  rect(c,x0+1,7,68,1,k.trn3);rect(c,x0,8,70,24,k.trn);rect(c,x0,27,70,5,k.trn2);rect(c,x0,24,70,2,k.tst);rect(c,x0,26,70,1,k.tst2);rect(c,x0,8,70,1,k.trn2);
  [10,32,54].forEach(dx=>{rect(c,x0+dx,11,7,21,k.trn2);rect(c,x0+dx+1,12,5,8,k.twin);rect(c,x0+dx+3,11,1,21,k.trn3)});                                       // ประตู
  [[2,7],[18,13],[40,13],[62,6]].forEach(([dx,w],j)=>{rect(c,x0+dx,12,w,8,k.twin);rect(c,x0+dx,12,w,1,k.twin2);if((i+j)%2)rect(c,x0+dx+2,16,2,4,k.pax)});     // หน้าต่าง + ผู้โดยสาร
  rect(c,x0+4,32,62,3,k.tun);[[6,12],[52,12]].forEach(([dx,w])=>{rect(c,x0+dx,33,w,3,k.wheel);[2,w-3].forEach(o=>{blob(c,x0+dx+o+.5,36.5,2.2,2.2,k.wheel);dot(c,x0+dx+o,36,k.trn3)})});
  if(i<2)rect(c,x0+70,12,2,18,k.tun)}
 c.clearRect(0,8,1,3);c.clearRect(0,8,2,1);rect(c,1,11,4,8,k.twin);rect(c,1,11,4,1,k.twin2);rect(c,0,28,2,2,k.head);                                         // หัวรถมน กระจกหน้า ไฟหน้า
 rect(c,28,0,14,1,k.wire);for(let t=0;t<=6;t++){dot(c,30+t*.8,1+t,k.tun);dot(c,40-t*.8,1+t,k.tun)}rect(c,31,6,8,1,k.tun);                                   // แพนโทกราฟแตะสายไฟ
 return trC[id]=v}
function stationTrain(c,k,A){const x=trainX(A);if(x!=null)c.drawImage(trainImg(k),x,26)}
// หนาว: หิมะตกในที่โล่งหลังชานชาลา (หน้ารถไฟ หลังหลังคาและพื้นชานชาลาฝั่งเรา)
function stationBack(c,k,A){stationTrain(c,k,A);if(season(A.ms)==='winter')fall(c,A,'winter',[0,9,SW,64],26)}
function stationBg(c,k){rect(c,0,0,SW,6,k.roof);rect(c,0,6,SW,1,k.roof2);rect(c,0,7,SW,2,k.beam);                                                           // หลังคาชานชาลา
 [6,72].forEach(x=>{if(k.lglow)blob(c,x+6,12,9,3,k.lglow);rect(c,x,9,12,2,k.pil2);rect(c,x+1,10,10,1,k.lampf)});
 // ป้ายบอกเวลารถออก (ไฟ LED เป็นแถบสี ไม่มีตัวหนังสือ)
 rect(c,36,9,1,3,k.beam);rect(c,62,9,1,3,k.beam);rect(c,32,12,34,9,k.ink);rect(c,33,13,32,7,k.led0);
 [[14,[[34,2,k.ledR],[38,5,k.ledO],[45,3,k.ledO],[50,6,k.ledG],[59,4,k.ledO]]],[17,[[34,2,k.ledG],[38,4,k.ledO],[44,5,k.ledO],[51,5,k.ledG],[59,4,k.ledO]]]].forEach(([y,S])=>S.forEach(([x,w,col])=>rect(c,x,y,w,1,col)));
 if(k.lglow)blob(c,49,16,18,6,k.ledGl);                   // ไฟใต้หลังคา (กลางคืนแสงตกบนพื้นชานชาลา)
 rect(c,100,9,1,5,k.beam);rect(c,128,9,1,5,k.beam);rect(c,92,14,45,15,k.ink);rect(c,93,15,43,13,k.sign);rect(c,93,24,43,4,k.signb);
 [[109,17,2,2],[112,15,2,2],[116,15,2,2],[119,17,2,2],[112,19,6,3],[111,20,8,1]].forEach(([x,y,w,h])=>rect(c,x,y,w,h,k.ink)); // ป้ายสถานีเป็นรูปอุ้งเท้า (ไม่ใช้ตัวอักษรปลอม)
 rect(c,95,25,1,2,k.sign);rect(c,96,24,1,4,k.sign);rect(c,97,25,2,2,k.sign);rect(c,134,25,1,2,k.sign);rect(c,133,24,1,4,k.sign);rect(c,131,25,2,2,k.sign);                                             // ลูกศรสถานีถัดไปซ้าย/ขวา
 blob(c,97,19,2.6,2.6,k.tst);blob(c,97,19,1.5,1.5,k.sign);rect(c,92,29,45,1,k.ink+'55');                                                                   // วงสัญลักษณ์สายรถไฟ
 rect(c,0,70,SW,20,k.plat);rect(c,0,70,SW,1,k.white);rect(c,0,71,SW,1,k.plat2);rect(c,0,73,SW,3,k.edge);for(let x=1;x<SW;x+=3)rect(c,x,74,1,1,k.edge2);for(let x=31;x<SW;x+=32)rect(c,x,77,1,13,k.plat2); // ชานชาลา + แถบเบรลล์
 [40,84].forEach(x=>{rect(c,x,76,5,1,k.mark);rect(c,x+1,77,3,1,k.mark);dot(c,x+2,78,k.mark)});                                                       // เครื่องหมายจุดขึ้นรถบนพื้น
 if(k.lglow)[12,78].forEach(x=>blob(c,x,80,20,6,k.lglow));if(k.vglow)blob(c,12,62,16,17,k.vglow);
 // ตู้กดน้ำ: ไฟหัวตู้ ตู้โชว์เครื่องดื่ม 3 ชั้น (กระป๋อง/ขวด ฝาสีเทา) ปุ่มกดใต้แต่ละชั้น ช่องหยอดเหรียญ ช่องธนบัตร จอเล็ก ช่องรับของมีฝาพับ
 rect(c,3,44,19,36,k.vm);rect(c,3,44,19,2,k.vm2);rect(c,20,46,2,34,k.vm2);rect(c,5,46,15,2,k.vmg);rect(c,5,49,11,17,k.vmw);
 const DR=[k.d1,k.d2,k.d3,k.d4,k.d5,k.d6];[50,55,60].forEach((ry,r)=>{for(let j=0;j<4;j++){const x=6+j*2.6|0,col=DR[(r*4+j*3)%6],can=(r+j)%3===0;rect(c,x,ry+(can?1:0),2,can?3:4,col);dot(c,x,ry+(can?1:0),can?k.cup||'#ddd':k.cap);if(!can)dot(c,x+1,ry+1,k.cap)}
  rect(c,5,ry+4,11,1,k.vm2);for(let j=0;j<4;j++)dot(c,6+j*2.6|0,ry+4,(r+j)%2?k.btn1:k.btn2)});
 rect(c,16,49,3,2,k.lcd);dot(c,17,50,k.ledG);rect(c,17,53,2,1,k.ink);rect(c,16,56,3,1,k.ink);dot(c,18,59,k.vmg);rect(c,16,62,3,2,k.vm2);
 rect(c,5,68,11,5,k.vm2);rect(c,6,69,9,3,k.ink);rect(c,6,69,9,1,k.vm2);rect(c,3,78,19,2,k.vm2);dot(c,5,47,k.white);
 // ถังขยะแยกขวด/กระป๋อง สองถัง ฝามีรูกลม
 [[23,k.bin1],[28,k.bin2]].forEach(([x,col])=>{rect(c,x,71,4,9,col);rect(c,x,70,4,1,k.pil3);blob(c,x+2,71.5,1.2,.9,k.ink);rect(c,x+3,72,1,8,k.pil2+'88');rect(c,x,74,4,1,k.white)});
 // เก้าอี้พลาสติกขึ้นรูปสี่ที่นั่งบนโครงเหล็ก
 for(let i=0;i<4;i++){const x=96+i*8;rect(c,x,63,7,6,k.seat);dot(c,x,63,k.plat);dot(c,x+6,63,k.plat);rect(c,x+1,64,1,4,k.seat3);rect(c,x+6,64,1,5,k.seat2);rect(c,x,69,7,2,k.seat2);rect(c,x,69,7,1,k.seat3)}
 rect(c,95,71,36,1,k.pil2);rect(c,97,72,1,8,k.pil2);rect(c,128,72,1,8,k.pil2);rect(c,112,72,1,8,k.pil2);rect(c,96,79,3,1,k.pil2);rect(c,127,79,3,1,k.pil2);
 blob(c,112,80.4,17,1,k.shade);blob(c,12,80.4,11,1,k.shade);blob(c,27,80.4,6,.8,k.shade);blob(c,150,88.6,7,1.4,k.shade);stationStalls(c,k)}
// ของที่แตะได้ในฉากสถานี (กรอบแตะ SPOTS.station ใน js/pixelcat.js · js/station.js)
// แผงขายข้าวกล่อง: ผ้าโนเรนแดง เคาน์เตอร์ไม้ กล่องข้าวเรียงบนเคาน์เตอร์ · ตู้ขายตั๋ว: จอฟ้า ปุ่ม ช่องเหรียญ ช่องตั๋ว · โต๊ะปั๊มตรา: ป้ายวงกลมแดง ตรายางกับแท่นหมึก
function stationStalls(c,k){const L=k.line;
 rect(c,36,47,38,3,L);rect(c,37,48,36,1,k.roof);for(let i=0;i<6;i++){rect(c,37+i*6,50,5,6,k.sgn1);rect(c,37+i*6,55,5,1,k.vm2);rect(c,39+i*6,52,1,2,k.white)}
 rect(c,38,56,2,24,L);rect(c,70,56,2,24,L);rect(c,40,56,30,7,k.wall2);
 [k.sgn1,L,k.sgn2,k.vm2,L].forEach((col,i)=>{rect(c,41+i*6,59,5,4,col);rect(c,41+i*6,59,5,1,k.white);rect(c,42+i*6,61,3,1,k.sgn2)});
 rect(c,37,63,36,2,L);rect(c,38,63,34,1,k.bench);rect(c,38,65,34,15,L);rect(c,39,66,32,13,k.bench);for(let x=42;x<70;x+=6)rect(c,x,66,1,13,k.bench2);
 rect(c,78,52,15,28,L);rect(c,79,53,13,26,k.pil3);rect(c,80,55,11,7,k.signb);rect(c,81,56,9,1,k.white);rect(c,81,58,6,1,k.mat3);
 [k.btn1,k.btn2,k.edge].forEach((col,i)=>rect(c,81+i*3,64,2,2,col));rect(c,81,68,4,1,L);rect(c,86,68,4,2,L);rect(c,82,72,7,1,L);rect(c,79,53,13,1,k.white);
 rect(c,136,58,1,12,L);rect(c,131,58,11,7,L);rect(c,132,59,9,5,k.white);rect(c,135,60,3,3,k.sgn1);rect(c,136,61,1,1,k.white);
 rect(c,130,70,15,2,L);rect(c,131,70,13,1,k.bench);rect(c,131,72,1,8,L);rect(c,143,72,1,8,L);
 rect(c,132,67,5,3,L);rect(c,133,67,3,2,k.d6);rect(c,139,68,4,2,L);rect(c,140,68,2,1,k.sgn1)}
function stationFg(c,k){rect(c,146,9,8,81,k.pil);rect(c,146,9,2,81,k.pil3);rect(c,152,9,2,81,k.pil2);rect(c,145,86,10,4,k.pil2);
 blob(c,150,30,5,5,k.ink);blob(c,150,30,4,4,k.clock); // หน้าปัดนาฬิกา (เข็มวาดใน stationFront ตามเวลาจริง)
 rect(c,146,38,8,8,k.ink);rect(c,147,39,6,6,k.sign);rect(c,150,40,1,4,k.ink);dot(c,149,41,k.ink);rect(c,149,44,3,1,k.ink);                                 // ป้ายชานชาลาเลข 1
 rect(c,145,49,10,6,k.ink);rect(c,146,50,8,4,k.edge);rect(c,147,52,5,1,k.ink);dot(c,151,51,k.ink);dot(c,151,53,k.ink);dot(c,152,52,k.ink)}                   // ป้ายทางออกสีเหลืองลูกศรขวา
function stationFront(c,k,A){const d=A.d,m=d.getMinutes(),h=d.getHours()%12+m/60;handAt(c,150,30,h/12*2*Math.PI,2,k.ink);handAt(c,150,30,m/60*2*Math.PI,3.2,k.ink);dot(c,150,30,k.ink)}
const stationTick=A=>{const x=trainX(A);return(A.P&&season(A.ms)==='winter'&&snowDay(A.ms)?(A.ms/120|0)+'|':'')+A.d.getHours()*60+A.d.getMinutes()+'|'+cloudKey(A)+'|'+(x==null?'':x)};

// ===== ร้านสะดวกซื้อ (コンビニ · แตะของในฉาก): ผนังขาวแถบสีหัวร้าน · ประตูกระจกซ้ายเห็นถนนกับฟ้า ชั้นนิตยสารกับชั้นขนมแมวใต้หน้าต่าง
// ชั้นข้าวปั้นแบบเปิด ตู้แช่สองบาน (กลางคืนไฟในตู้สว่าง) · ป้ายแคชเชียร์ห้อยเพดาน · เคาน์เตอร์: หม้อโอเด้ง ตู้ของทอดอุ่น เครื่องคิดเงิน เครื่องชงกาแฟ · ฉากหน้า: ตะกร้าซ้อนกัน
// ขยับ: ไอโอเด้ง ป้ายโปรโมชันห้อยแกว่ง (สีตามฤดู) · ป้าย/ฉลากเป็นแถบสี
const KBCOL={light:{hillF:'#a9c7b9',pad0:'#8fc46a',pad1:'#a5d47e',pad2:'#78b05a',house:'#f3e8d6',roofD:'#5f6a74',pole:'#7a6a5a',wire:'#5a5048',wall:'#f6f4ef',wall2:'#ebe7de',band:'#3fa7a0',band2:'#f2c14e',band3:'#2f7f7a',floor:'#e9e7e1',floor2:'#dcd9d1',frame:'#b9bec4',frame2:'#8f959c',
  sky:'#cfe9f7',sky2:'#e6f4fb',sun:'#ffd987',cloud:'#ffffff',cloud2:'#d5e2ee',moon:null,bldg:'#e3d5c3',bldg2:'#cdbca6',bwin:'#a9cde3',road:'#b9b5ae',road2:'#a5a19a',walk:'#ddd6ca',
  fr:'#e3e7ea',fr2:'#aab2b9',frIn:'#eef6fa',frSh:'#c3ccd3',glare:'rgba(255,255,255,.55)',frGlow:null,b1:'#e86b5a',b2:'#5aa0d6',b3:'#f2c14e',b4:'#7bc47f',b5:'#ffffff',b6:'#b58ad6',cap:'#5b6168',
  mag:'#cfd3d8',mag2:'#a9afb6',m1:'#f08a5d',m2:'#6fb7e0',m3:'#e26a8d',m4:'#8fcf7a',m5:'#f7d35c',
  ctop:'#d8d3ca',ctop2:'#f1ede6',cfront:'#b8c3c9',cfront2:'#9aa6ad',reg:'#5b6168',reg2:'#868d93',scr:'#9fd7c9',pot:'#c9ccd0',pot2:'#9aa0a6',broth:'#d9a75a',daikon:'#f4ead0',kon:'#8a7a70',egg:'#f3d79a',
  case:'#f7ecd0',case2:'#e8c98a',chick:'#d99a45',chick2:'#b8782c',cof:'#4f565e',cof2:'#7a838b',cup:'#ffffff',steam:'#ffffff',post:'#5fb3e0',post2:'#7bc4c0',post3:'#f7d35c',
  bask:'#e5534b',bask2:'#b83a33',bask3:'#f2837b',pop:'#5fb3e0',pop2:'#ffffff',str:'#8f959c',line:'#5b5f66',shade:'rgba(60,60,70,.12)',
  rail:'#f2c84b',flag:'#e04e3f',sk1:'#5bb8ad',sk2:'#f08fa8',sk3:'#f29a5c',can:'#c4cad0',can2:'#8f979e',kib:'#b07a45',kib2:'#d9a76a',osh:'#454c54',olit:'#fffdf2',oni:'#fbfaf3',nori:'#2f3a33',sand:'#f6d77a',chk:'#f2c4a8',
  mlk:'#ffffff',mlk2:'#4f8fd6',pud:'#f3cf5a',pud2:'#a8662e',ice:'#f4b6c8',fz1:'#3f7fc4',fz2:'#e0883c',fz3:'#d94a42',fzw:'#f1f4f6',frost:'#e9f6fd',rsign:'#2b8c86',coin:'#e5b93c'},
 dark:{hillF:'#2e4038',pad0:'#3f5a36',pad1:'#4a6a3f',pad2:'#34502f',house:'#5d564c',roofD:'#363c44',pole:'#4a4038',wire:'#2e2824',wall:'#6c6f76',wall2:'#62656c',band:'#2b6f6b',band2:'#a8873a',band3:'#215552',floor:'#5a5d63',floor2:'#505359',frame:'#7d838a',frame2:'#61676e',
  sky:'#1e2b47',sky2:'#273860',moon:'#f4e4a6',bldg:'#303a50',bldg2:'#283146',bwin:'#f6d27a',road:'#2c3140',road2:'#252937',walk:'#3a4050',
  fr:'#8a9097',fr2:'#6a7077',frIn:'#e4f1f7',frSh:'#b7c3cb',glare:'rgba(255,255,255,.35)',frGlow:'rgba(220,240,250,.10)',b1:'#e86b5a',b2:'#5aa0d6',b3:'#f2c14e',b4:'#7bc47f',b5:'#ffffff',b6:'#b58ad6',cap:'#4a4f56',
  mag:'#7d828a',mag2:'#646970',m1:'#a8654a',m2:'#4f7f9c',m3:'#9c4f68',m4:'#64905a',m5:'#a89448',
  ctop:'#8f8a82',ctop2:'#a5a098',cfront:'#646c73',cfront2:'#555c63',reg:'#3a3e44',reg2:'#565b61',scr:'#7fd7c4',pot:'#8f9398',pot2:'#6c7076',broth:'#b88a48',daikon:'#d9cfb4',kon:'#5e544d',egg:'#d4b97c',
  case:'#f2dca8',case2:'#c9a462',chick:'#c98a3a',chick2:'#9c6826',cof:'#33383e',cof2:'#545b62',cup:'#d9d6cf',steam:'#e8e6e1',post:'#3f7fa6',post2:'#4f8c89',post3:'#a8944a',
  bask:'#a8403a',bask2:'#7f2c27',bask3:'#bd5f57',pop:'#3f7fa6',pop2:'#d9d6cf',str:'#61676e',line:'#c9c6bf',shade:'rgba(0,0,0,.25)',
  rail:'#a8893a',flag:'#9c3d33',sk1:'#3f7f78',sk2:'#a8667a',sk3:'#a86a44',can:'#868c92',can2:'#61676e',kib:'#7a5530',kib2:'#94704a',osh:'#2e3338',olit:'#f6f1dc',oni:'#e6e3d8',nori:'#1f2622',sand:'#d9bd62',chk:'#d9a98c',
  mlk:'#eef2f4',mlk2:'#4a7fbd',pud:'#e0bb48',pud2:'#8c5426',ice:'#e3a3b6',fz1:'#3a72ad',fz2:'#c97a36',fz3:'#c2433c',fzw:'#e3e8eb',frost:'#f4fbff',rsign:'#215f5b',coin:'#b8923a'}};
// สีป้ายโปรโมชันกับโปสเตอร์ตามฤดู (ใบไม้ผลิชมพูซากุระ · ร้อนฟ้า · ใบไม้ร่วงส้ม · หนาวแดง) · หนาว: หิมะบนถนนและหลังคาตึกฝั่งตรงข้าม
const KBSEA={spring:{light:{pop:'#f4a6bf',post:'#f4a6bf',pad0:'#a9cfd6',pad1:'#c8e3e6',pad2:'#8fb98a'},dark:{pop:'#a86a80',post:'#a86a80',pad0:'#3c5a6e',pad1:'#4f6f82',pad2:'#3a5a3f'}},autumn:{light:{pop:'#e8873a',post:'#e8873a',pad0:'#e2c46a',pad1:'#efd88a',pad2:'#c9a64a',hillF:'#b9b79a'},dark:{pop:'#a86230',post:'#a86230',pad0:'#6e5c2c',pad1:'#84703a',pad2:'#5c4c24'}},
 winter:{light:{pop:'#d9534f',post:'#d9534f',pad0:'#eef2f6',pad1:'#dbe4ee',pad2:'#c9b89a',hillF:'#c9d6e0',...SNOW.light},dark:{pop:'#9c3d3a',post:'#9c3d3a',pad0:'#59627a',pad1:'#4d556b',pad2:'#5e5446',hillF:'#4a5468',...SNOW.dark}}}; // โปสเตอร์โปรโมชันบนกระจกสีเดียวกับป้ายห้อย
function kbBg(c,k){const wi=k.season==='winter';
 rect(c,0,0,SW,71,k.wall);for(let x=7;x<SW;x+=14)rect(c,x,8,1,63,k.wall2);rect(c,0,0,SW,5,k.band);rect(c,0,5,SW,1,k.band2);rect(c,0,6,SW,2,k.band3);   // ผนัง + แถบสีหัวร้าน
 // ประตูกระจกเลื่อน: ฟ้า ถนนชนบท (แผนที่เมือง: ร้านอยู่หัวมุมถนนสายเก่านอกย่านสถานี) เนินไกล ทุ่งนาตามฤดู บ้านเตี้ย เสาไฟมีสายไฟ ทางเท้า ถนน (พระจันทร์สูงสุดกลางบานซ้ายบน ขึ้นตกหลังเนิน)
 rect(c,2,10,40,48,k.frame);rect(c,4,12,36,44,k.sky);rect(c,4,30,36,14,k.sky2);
 if(k.moon)moonSky(c,[[8,15],[16,20],[30,14],[35,22],[25,25]],moonXY(13,16,3,40,18),k.moon);else{c.drawImage(cloudImg(k,14,5,11),6,15);c.drawImage(cloudImg(k,9,4,13),28,19)}
 poly(c,[[4,34],[10,31],[17,33],[25,30],[33,32.5],[40,31],[40,38],[4,38]],k.hillF);
 [[36,2,0],[38,3,1],[41,3,0]].forEach(([y,h,i])=>{rect(c,4,y,36,h,i?k.pad1:k.pad0);for(let x=5+(y%4)*2;x<40;x+=10)rect(c,x,y,1,h,k.pad2)});rect(c,4,38,36,1,k.pad2);
 for(let x=5;x<40;x+=2){const se=k.season;if(se==='spring'&&x%6===1)dot(c,x,37,k.sky2);if(se==='summer')dot(c,x,40+(x%4>>1),k.pad2);if(se==='autumn'&&x%3===0)dot(c,x,42,k.pad2);if(wi&&x%3===1)dot(c,x,42,k.pad2)}
 [[25,35,9],[34,36,6]].forEach(([x,y,w])=>{rect(c,x,y+2,w,6-(y-35),k.house);rect(c,x-1,y,w+2,2,k.roofD);if(wi)rect(c,x-1,y,w+2,1,k.sn);if(k.moon)dot(c,x+2,y+3,k.lit||k.bwin)});
 [[9,20],[31,23]].forEach(([x,y])=>{rect(c,x,y,1,44-y,k.pole);rect(c,x-2,y+1,5,1,k.pole)});for(let x=4;x<40;x++){const t=(x-9)/22,sag=Math.round(2.5*Math.sin(Math.max(0,Math.min(1,t))*Math.PI));dot(c,x,(x<9?21:x>31?24:21+Math.round(t*3)+sag),k.wire)}
 rect(c,4,44,36,4,k.walk);rect(c,4,48,36,8,k.road);for(let x=6;x<40;x+=8)rect(c,x,51,4,1,k.road2);if(wi){[[6,44,8],[20,45,10],[30,44,6]].forEach(([x,y,w])=>rect(c,x,y,w,1,k.sn));rect(c,4,48,36,1,k.sn2)}
 rect(c,21,12,2,44,k.frame);rect(c,4,40,36,1,k.frame2);rect(c,18,34,2,6,k.frame2);rect(c,24,34,2,6,k.frame2);rect(c,2,10,40,1,k.frame2);  // กรอบกลางบานเลื่อน มือจับ
 [[6,23,5,6,k.post],[33,41,6,7,k.post2],[9,41,4,5,k.post3]].forEach(([x,y,w,h,col])=>{rect(c,x,y,w,h,col);rect(c,x+1,y+1,w-2,1,k.pop2);rect(c,x+1,y+3,w-3,1,k.pop2+'aa')}); // โปสเตอร์ติดกระจก (แถบ ไม่มีตัวหนังสือ)
 // ชั้นนิตยสารใต้หน้าต่าง: นิตยสารเรียงเอียง ปกสีต่างๆ
 rect(c,2,58,20,13,k.mag);rect(c,2,58,20,1,k.ctop2);rect(c,2,64,20,1,k.mag2);rect(c,2,70,20,1,k.mag2);
 [k.m1,k.m2,k.m3,k.m4,k.m5].forEach((col,i)=>{const x=3+i*4;rect(c,x,59,3,5,col);dot(c,x,59,k.pop2);rect(c,x+1,65,3,5,[k.m5,k.m3,k.m2,k.m1,k.m4][i%5]);dot(c,x+1,66,k.pop2)});
 // ชั้นขนมแมว (ครึ่งขวาของชั้นนิตยสาร · แตะได้ SPOTS.konbini.snack): แผงหลังสูง ธงโปรโมชันแดง (ไม่มีตัวหนังสือ) ถุงปิดปากหยัก ราวป้ายราคาเหลือง กระป๋อง ถุงอาหารเม็ด
 rect(c,22,51,21,20,k.mag2);rect(c,23,52,19,5,k.mag);rect(c,23,57,19,12,k.wall2);
 rect(c,36,51,6,5,k.flag);rect(c,37,52,4,1,k.pop2);rect(c,38,54,2,1,k.pop2);dot(c,42,51,k.flag);
 [k.sk1,k.sk2,k.sk1,k.sk3].forEach((col,i)=>{const x=23+i*5;rect(c,x,58,4,5,col);for(let u=0;u<4;u+=2)dot(c,x+u,57,col);rect(c,x+1,59,2,1,k.pop2);dot(c,x+1,61,k.pop2)});
 rect(c,22,63,21,1,k.rail);[25,31,37].forEach(x=>dot(c,x,63,k.flag));
 [[23,0],[26,0],[29,1],[35,1]].forEach(([x,t])=>{if(t){rect(c,x,64,5,5,k.kib);rect(c,x+1,65,3,1,k.kib2);rect(c,x+1,67,3,1,k.kib2)}else{rect(c,x,65,3,4,k.can);rect(c,x,65,3,1,k.can2);dot(c,x+1,67,k.can2)}});
 rect(c,41,64,1,5,k.can2);rect(c,22,69,21,1,k.rail);[25,31,37].forEach(x=>dot(c,x,69,k.flag));rect(c,22,70,21,1,k.mag2);
 // ตู้แช่เครื่องดื่มสามบาน: ไฟในตู้ ชั้นวางขวด ฝาขวด มือจับ ประกายกระจกเฉียง
 rect(c,45,9,61,3,k.band);rect(c,45,11,61,1,k.band3);[[47,6],[60,8],[75,5],[88,7]].forEach(([x,w])=>rect(c,x,10,w,1,k.pop2));                          // แถบหมวดบนตู้ (แถบสี)
 if(k.frGlow)blob(c,75,40,38,30,k.frGlow);
 rect(c,45,12,61,59,k.fr2);rect(c,46,13,59,57,k.fr);
 // ชั้นข้าวปั้นแบบเปิด (แทนบานซ้าย · SPOTS.konbini.light): ไฟบน ข้าวปั้นห่อพลาสติก แซนด์วิช ไข่ อกไก่ ราวป้ายราคาเหลือง ฐานทึบ
 rect(c,46,12,19,59,k.osh);rect(c,47,13,17,2,k.olit);rect(c,47,15,17,47,k.frIn);
 const oni=(x,y)=>{poly(c,[[x,y+5],[x+4,y+5],[x+2,y+1]],k.oni);rect(c,x+1,y+4,2,2,k.nori);dot(c,x+2,y+1,k.flag)};
 [16,28,40,52].forEach((y,r)=>{rect(c,47,y+8,17,2,k.rail);[50,56,62].forEach(x=>dot(c,x,y+8,k.flag));rect(c,47,y+10,17,1,k.frSh);
  if(r===0||r===3)for(let i=0;i<4;i++)oni(48+i*4,y+1);
  else if(r===1)for(let i=0;i<4;i++){poly(c,[[48+i*4,y+6],[52+i*4,y+6],[50+i*4,y+2]],k.sand);rect(c,49+i*4,y+5,2,1,k.oni)}
  else{for(let i=0;i<2;i++){rect(c,48+i*4,y+3,4,4,k.chk);rect(c,48+i*4,y+3,4,1,k.oni)}for(let i=0;i<3;i++){blob(c,57.5+i*2.3,y+5,1.3,1.6,k.oni);dot(c,57+i*2,y+5,k.sand)}}});
 rect(c,47,62,17,1,k.rail);rect(c,46,63,19,8,k.cap);
 // ตู้แช่ 2 บาน: บานกลางของหวาน (นมกล่อง พุดดิ้ง ไอติมถ้วย) · บานขวาแช่แข็ง (กล่องอุด้ง ปลา ข้าวกล่อง) น้ำแข็งเกาะมุม · มือจับ ประกายกระจกเฉียง
 [66,85].forEach((x,d)=>{rect(c,x,14,19,52,k.frIn);[24,36,48,60].forEach(y=>rect(c,x,y,19,1,k.frSh));
  [16,28,40,52].forEach((y,r)=>{for(let i=0;i<3;i++){const bx=x+1+i*6;
   if(d===0){if(r===0||r===3){rect(c,bx,y+3,5,5,k.mlk);rect(c,bx,y+3,5,1,k.mlk2);dot(c,bx+2,y+5,k.mlk2)}else if(r===1){rect(c,bx+1,y+4,3,4,k.pud);rect(c,bx+1,y+4,3,1,k.pud2);rect(c,bx,y+7,5,1,k.oni)}else{rect(c,bx,y+4,5,4,k.ice);rect(c,bx,y+4,5,1,k.oni);dot(c,bx+2,y+6,k.oni)}}
   else{const col=[k.fz1,k.fz2,k.fz3,k.fz1][r];rect(c,bx,y+2,5,6,k.fzw);rect(c,bx,y+2,5,3,col);dot(c,bx+2,y+6,col)}}});
  rect(c,x+16,30,1,12,k.fr2);rect(c,x+17,30,1,12,k.frame);for(let i=0;i<8;i++)dot(c,x+2+i,22-i,k.glare);for(let i=0;i<5;i++)dot(c,x+4+i,46-i,k.glare);
  [[x,14],[x+1,14],[x+2,14],[x,15],[x,16],[x+1,15],[x+18,64],[x+17,64],[x+16,64],[x+18,63],[x+18,62],[x+17,63]].forEach(([u,v])=>dot(c,u,v,k.frost))});
 rect(c,65,12,1,59,k.fr2);rect(c,45,66,61,5,k.fr2);rect(c,46,67,59,1,k.frame);
 // ผนังหลังเคาน์เตอร์: บอร์ดเมนูของทอด (ภาพ ไม่มีตัวหนังสือ) ชั้นวางของเล็ก
 rect(c,112,14,30,18,k.frame2);rect(c,113,15,28,16,k.ctop2);[[115,17],[124,17],[133,17]].forEach(([x,y],i)=>{blob(c,x+3,y+5,3,2.4,[k.chick,k.broth,k.egg][i]);rect(c,x,y+9,7,1,k.post2);rect(c,x+2,y+11,3,1,k.band)});
 rect(c,146,16,12,1,k.frame2);[[147,k.m1],[150,k.m2],[153,k.m5]].forEach(([x,col])=>{rect(c,x,11,2,5,col);dot(c,x,11,k.pop2)});rect(c,146,26,12,1,k.frame2);[[147,k.b4],[151,k.b6],[155,k.b3]].forEach(([x,col])=>rect(c,x,22,3,4,col));
 // เคาน์เตอร์
 rect(c,108,50,52,3,k.ctop);rect(c,108,50,52,1,k.ctop2);rect(c,109,53,51,18,k.cfront);for(let x=121;x<SW;x+=13)rect(c,x,54,1,15,k.cfront2);rect(c,109,53,51,1,k.cfront2);rect(c,109,68,51,3,k.cfront2);
 // หม้อโอเด้ง: ช่องแบ่ง น้ำซุป หัวไชเท้า ไข่ คอนเนียคุสามเหลี่ยม
 rect(c,110,45,16,5,k.pot2);rect(c,111,45,14,4,k.broth);rect(c,110,44,16,1,k.pot);[115,120].forEach(x=>rect(c,x,45,1,4,k.pot));
 blob(c,112.6,46.4,1.6,1.2,k.daikon);blob(c,117.6,46.4,1.4,1.4,k.egg);poly(c,[[121.5,48],[124.5,48],[123,45.2]],k.kon);dot(c,112,46,k.cup);
 // ตู้ของทอดอุ่น (ไฟอุ่นในตู้)
 rect(c,128,38,12,12,k.frame2);rect(c,129,39,10,10,k.case);rect(c,129,44,10,1,k.case2);[[131,42],[135,42],[133,47],[136,47]].forEach(([x,y])=>{blob(c,x,y,1.6,1.2,k.chick);dot(c,x,y+1,k.chick2)});dot(c,130,40,k.cup);
 // เครื่องคิดเงิน + เครื่องชงกาแฟ
 rect(c,143,8,1,20,k.str);rect(c,151,8,1,20,k.str);rect(c,140,28,15,6,k.rsign);rect(c,140,28,15,1,k.coin);blob(c,147.5,31,2.2,2,k.coin);dot(c,147,31,k.rsign); // ป้ายแคชเชียร์ห้อยเพดาน (รูปเหรียญ · SPOTS.konbini.reg)
 rect(c,143,44,9,6,k.reg);rect(c,144,41,7,3,k.reg2);rect(c,145,42,5,1,k.scr);[[144,46],[146,46],[148,46],[144,48],[146,48],[148,48]].forEach(([x,y])=>dot(c,x,y,k.reg2));
 rect(c,153,34,7,16,k.cof);rect(c,153,34,7,2,k.cof2);rect(c,154,37,5,3,k.scr);rect(c,155,44,3,1,k.cof2);rect(c,155,47,3,3,k.cup);
 for(let y=71;y<SH;y+=5)for(let x=0;x<SW;x+=10)rect(c,x,y,10,5,((x/10+(y-71)/5)&1)?k.floor2:k.floor);rect(c,0,71,SW,1,k.floor2); // พื้นกระเบื้อง
 blob(c,75,72,30,1.2,k.shade);blob(c,150,88.6,10,1.4,k.shade)}
// ตะกร้าซ้อนกัน (ฉากหน้า แมวแอบได้)
function kbFg(c,k){for(let i=0;i<3;i++){const y=74-i*3;poly(c,[[142,y],[159,y],[157,86],[144,86]],i?k.bask2:k.bask);rect(c,142,y,17,1,k.bask3);if(!i)for(let x=145;x<157;x+=3)rect(c,x,y+3,1,8,k.bask2)}
 rect(c,148,64,5,1,k.bask2);rect(c,147,65,1,3,k.bask2);rect(c,153,65,1,3,k.bask2)}
// ขยับ: ไอโอเด้งสามสาย ป้ายโปรโมชันห้อยแกว่งเบาๆ · หิมะ/กลีบ/ใบตกนอกประตูกระจก
function kbLive(c,k,A){const se=season(A.ms);if(se!=='summer')fallIn(c,k,A,se,[4,12,36,36],se==='winter'?11:4,kbBg);
 const sw=A.P?Math.round(Math.sin(A.ms/900)*1.2):0;for(const x of [70,82]){rect(c,x,0,1,3,k.str);rect(c,x+sw,3,1,3,k.str)}rect(c,66+sw,6,20,6,k.pop);
 rect(c,69+sw,8,14,1,k.pop2);rect(c,71+sw,10,9,1,k.pop2+'aa');
 if(!A.P)return;for(let i=0;i<3;i++){const p=(A.ms/1900+i/3)%1,y=43-p*10,x=114+i*4+Math.sin(p*6+i*2)*1.2;c.globalAlpha=(1-p)*.7;rect(c,Math.round(x),Math.round(y),1,2,k.steam)}c.globalAlpha=1}
const kbTick=A=>A.P?''+(A.ms/120|0):'';
// ---------- ตลาดเช้า あさいち หน้าสถานี (js/market.js) ----------
// ฉากหลังไกล/เมืองใช้ของสถานี · หน้าอาคารสถานีประตูกระจกตรงกลาง (แมวนั่งระหว่างธง) · แผงข้าว (ครามขาว) แผงปลาย่าง (แดงขาว) แผงผักผลไม้ (เขียวขาว)
// เปิด/ปิดและของตามฤดูวันนี้มาจาก mktOpen mktToday mktVegPx (js/market.js) · ตอนเช้า: นกกระจอกบนหลังคา ลำแสงแดดเฉียง หมอกตอนรุ่งสาง · โคมแดงเรืองแสงตอนฟ้ามืด/รุ่งสาง
const MKCOL = {
  light: { ...TCOL.light, plaza: '#ddd8cf', plaza2: '#cbc5bb', plaza3: '#e9e5dd', fac: '#efe9de', fac2: '#d8d0c2', froof: '#6f6a73', froof2: '#5a5660', fglass: '#a9cde3', fglass2: '#d6e8f2',
    tent: '#f7f5f0', tent2: '#dedad2', ai: '#3f5f8f', ai2: '#2f4a73', aiS: '#e9eef5', rd: '#d9503c', gr: '#6aa06a', grS: '#f2f5e8', wd: '#b98c60', wd2: '#8a6040', wd3: '#d4aa7c',
    rice: '#fffdf4', rice2: '#e8e2d0', tub: '#c79b6b', band: '#7d5b3a', bon: '#7a4a2a', bon2: '#a8703a', coal: '#3a3634', coal2: '#56504c', emb: '#ff8a3c', emb2: '#ffd36b',
    fishG: '#dc9a50', fishG2: '#a8642c', fishH: '#f8d49a', char: '#7a4320', stk: '#e2cf9a', smoke: 'rgba(255,255,255,.7)', smoke2: 'rgba(255,255,255,.4)', zaru: '#dcb873', zaru2: '#b38d47',
    tarp: '#4f8fd6', tarp2: '#3b6aa0', tarp3: '#7fb0e6', rope: '#e9e2c9', bowl: '#e8eef2', bowl2: '#3f5f8f', nob: '#d9503c', nob2: '#fffdf4', chochin: '#e0523c', chochin2: '#a8362a', cglow: 'rgba(255,190,120,.22)',
    ray: 'rgba(255,240,205,.10)', mist: 'rgba(255,255,255,.16)', bird: '#8a6a4a', bird2: '#e9dccb', line: '#5a5660', shade: 'rgba(60,60,70,.18)' },
  dark: { ...TCOL.dark, plaza: '#47433e', plaza2: '#3c3834', plaza3: '#524e48', fac: '#5e5a54', fac2: '#4c4843', froof: '#2c2a30', froof2: '#232126', fglass: '#f2d68a', fglass2: '#ffe9b0',
    tent: '#b9b5ad', tent2: '#9a968e', ai: '#2a4066', ai2: '#20324f', aiS: '#a9b0ba', rd: '#8a3428', gr: '#3f6a3f', grS: '#a9ad9e', wd: '#6e5038', wd2: '#523b29', wd3: '#86664a',
    rice: '#e6e1d4', rice2: '#c4beb0', tub: '#806650', band: '#4a3829', bon: '#4a2e1c', bon2: '#6e4a2a', coal: '#2a2624', coal2: '#3a3532', emb: '#ff8a3c', emb2: '#ffd36b',
    fishG: '#b87a3e', fishG2: '#86522a', fishH: '#d9aa6a', char: '#5a3218', stk: '#a8986a', smoke: 'rgba(220,226,235,.5)', smoke2: 'rgba(220,226,235,.28)', zaru: '#9c8250', zaru2: '#7a6438',
    tarp: '#33608f', tarp2: '#284c72', tarp3: '#4a78a8', rope: '#a9a28c', bowl: '#a9b0b6', bowl2: '#2a4066', nob: '#8a3428', nob2: '#d9d4c6', chochin: '#e86a4a', chochin2: '#a8402e', cglow: 'rgba(255,190,120,.24)',
    ray: null, mist: 'rgba(200,210,235,.08)', bird: '#5a4636', bird2: '#9c8f80', line: '#9aa0a8', shade: 'rgba(0,0,0,.3)' } };
const MK_ST = { rice: [3, 37], fish: [42, 80], veg: [118, 157] };
function mkTent(c, k, x0, x1, top, A, B) { const w = x1 - x0; rect(c, x0 + 1, top + 2, 1, 70 - top, k.wd2); rect(c, x1 - 2, top + 2, 1, 70 - top, k.wd2);
  poly(c, [[x0 - 2, top + 3], [x0 + 3, top - 3], [x1 - 3, top - 3], [x1 + 2, top + 3]], k.tent); rect(c, x0 + 3, top - 3, w - 6, 1, k.tent2);
  for (let x = x0 - 2, i = 0; x < x1 + 2; x += 4, i++) poly(c, [[x, top + 3], [x + 4, top + 3], [x + 4, top + 6], [x + 2, top + 7], [x, top + 6]], i % 2 ? B : A); rect(c, x0 - 2, top + 3, w + 4, 1, A); }
function mkBg(c, k) { const wi = k.season === 'winter', L = k.line, [r0, r1] = MK_ST.rice, [f0, f1] = MK_ST.fish, [v0, v1] = MK_ST.veg;
  rect(c, 0, 30, SW, 24, k.fac); rect(c, 0, 30, SW, 1, k.fac2); for (let x = 6; x < SW; x += 22) rect(c, x, 31, 2, 23, k.fac2);                                   // หน้าอาคารสถานี
  poly(c, [[-2, 30], [4, 24], [156, 24], [162, 30]], k.froof); rect(c, -2, 29, 164, 2, k.froof2); if (wi) rect(c, 4, 23, 152, 1, k.sn);
  rect(c, 84, 33, 26, 7, L); rect(c, 85, 34, 24, 5, k.sign); rect(c, 85, 38, 24, 1, k.signb); rect(c, 92, 35, 10, 1, k.ink);                                     // ป้ายสถานี
  rect(c, 86, 41, 22, 13, k.froof2); [87, 92, 97, 102].forEach(x => { rect(c, x, 42, 4, 12, k.fglass); rect(c, x, 42, 4, 1, k.fglass2); });                      // ประตูกระจก
  rect(c, 0, 54, SW, 36, k.plaza); for (let y = 56; y < SH; y += 6) for (let x = (y % 12 ? -6 : 0); x < SW; x += 12) { rect(c, x, y, 11, 1, k.plaza2); rect(c, x + 11, y - 5, 1, 6, k.plaza2); rect(c, x + 1, y + 1, 9, 1, k.plaza3); }
  [82, 111].forEach(x => { rect(c, x, 34, 1, 40, k.wd2); rect(c, x + 1, 35, 4, 22, k.nob); rect(c, x + 1, 35, 4, 2, k.nob2); blob(c, x + 3, 44, 1.6, 1.6, k.nob2); poly(c, [[x, 74], [x + 2, 74], [x + 9, 77], [x + 7, 77]], k.shade); }); // ธงโนโบริ
  mkTent(c, k, r0, r1, 41, k.ai, k.aiS); rect(c, r0, 60, r1 - r0, 2, k.wd); rect(c, r0, 60, r1 - r0, 1, k.wd3); rect(c, r0 + 1, 62, r1 - r0 - 2, 10, k.ai); rect(c, r0 + 1, 62, r1 - r0 - 2, 1, k.ai2);
  mkTent(c, k, f0, f1, 39, k.rd, k.tent); rect(c, f0 + 4, 61, f1 - f0 - 8, 6, L); rect(c, f0 + 5, 62, f1 - f0 - 10, 4, k.coal2); rect(c, f0 + 5, 62, f1 - f0 - 10, 1, k.coal); [f0 + 6, f1 - 7].forEach(x => rect(c, x, 67, 1, 6, L));
  mkTent(c, k, v0, v1, 41, k.gr, k.grS); for (let i = 0; i < 3; i++) { const x = v0 + 1 + i * 13; rect(c, x, 63, 12, 9, k.wd); rect(c, x, 63, 12, 1, k.wd3); rect(c, x + 6, 63, 1, 9, k.wd2); blob(c, x + 6, 61, 6, 2.2, k.zaru2); blob(c, x + 6, 60.6, 5.3, 1.6, k.zaru); }
  [[r0, r1], [f0, f1], [v0, v1]].forEach(([a, b]) => poly(c, [[a, 72], [b, 72], [b + 9, 76], [a + 9, 76]], k.shade));                                         // เงาเช้าทอดไปทางขวา
}
function mkLive(c, k, A) { const ms = A.ms, h = new Date(ms).getHours(), open = mktOpen(ms), t = A.P ? ms / 1000 : 0, L = k.line, morning = h >= 5 && h < 10, [r0, r1] = MK_ST.rice, [f0, f1] = MK_ST.fish, [v0, v1] = MK_ST.veg;
  if (morning) [[30, 23], [36, 23], [128, 23]].forEach(([x, y], i) => { const u = A.P && ((ms / 700 + i * 3) | 0) % 5 === 0 ? 1 : 0; blob(c, x, y - u, 1.8, 1.3, k.bird); dot(c, x - 1, y - u, k.bird2); dot(c, x + 2, y - 1 - u, k.bird); dot(c, x - 2, y - 1 - u, L); }); // นกกระจอก
  if (open) {
    blob(c, r0 + 8, 57, 5.4, 3.2, L); blob(c, r0 + 8, 57, 4.6, 2.6, k.tub); rect(c, r0 + 4, 56, 9, 1, k.band); rect(c, r0 + 4, 58, 9, 1, k.band); blob(c, r0 + 8, 54.4, 4.6, 1.9, k.rice); dot(c, r0 + 6, 53, k.bowl); dot(c, r0 + 10, 55, k.rice2); // ถังข้าวไม้
    rect(c, r0 + 15, 55, 9, 5, L); rect(c, r0 + 16, 56, 7, 4, k.wd3); rect(c, r0 + 16, 58, 7, 1, k.wd2); rect(c, r0 + 17, 53, 5, 3, k.bon); rect(c, r0 + 17, 53, 5, 1, k.bon2);               // กบขูดปลาโอ + ก้อนปลาโอ
    [0, 1].forEach(i => { rect(c, r0 + 26, 58 - i * 2, 7, 2, L); rect(c, r0 + 27, 58 - i * 2, 5, 1, k.bowl); }); rect(c, r0 + 27, 55, 5, 1, k.bowl2);
    const fl = A.P ? (ms / 160 | 0) % 3 : 0; for (let x = f0 + 6; x < f1 - 6; x += 2) dot(c, x, 62, (x + fl) % 3 ? k.emb : k.emb2);                                         // ถ่านคุ
    for (let i = 0; i < 6; i++) { const x = f0 + 5 + i * 5; rect(c, x + 2, 47, 1, 16, k.stk); poly(c, [[x, 51], [x + 2, 48.6], [x + 4, 51], [x + 4, 56.4], [x + 2, 58], [x, 56.4]], L);       // ปลาเสียบไม้สีทอง
      poly(c, [[x + 1, 51], [x + 2, 49.6], [x + 3, 51], [x + 3, 56], [x + 1, 56]], k.fishG); rect(c, x + 1, 51, 1, 5, k.fishG2); dot(c, x + 3, 52, k.fishH); dot(c, x + 2, 50, L); dot(c, x + 2, 54, k.char); poly(c, [[x, 59.6], [x + 2, 57.4], [x + 4, 59.6]], k.fishG2); }
    const puff = (x0, y0, n, hh, sp, sw) => { for (let i = 0; i < n; i++) { const p = A.P ? (t * sp + i / n) % 1 : (i + .5) / n * .8; blob(c, x0 + i * sw + Math.sin(p * 5 + i) * 1.4, y0 - p * hh, .9 + p * 1.4, .7 + p, p < .5 ? k.smoke : k.smoke2); } };
    puff(r0 + 7, 52, 2, 9, .35, 2); puff(f0 + 8, 47, 4, 12, .25, 7);                                                                                                 // ไอข้าว ควันเตา
    mktToday(ms).forEach((v, i) => { const x = v0 + 7 + i * 13; [[-3, 0], [0, 0], [3, 0], [-1.5, -2], [1.5, -2]].forEach(([dx, dy]) => mktVegPx(c, x + dx, 59 + dy, v)); });     // ของตามฤดูวันนี้
    [r0 + 30, f0 + 34, v0 + 36].forEach(x => { if (A.td !== 'day') blob(c, x + 1, 52, 6, 5, k.cglow); rect(c, x + 1, 47, 1, 1, L); rect(c, x, 48, 3, 1, L); blob(c, x + 1.5, 51, 2, 2.6, k.chochin); rect(c, x, 50, 3, 1, k.chochin2); rect(c, x, 54, 3, 1, L); }); // โคมแดง
  } else {                                                                                                                                                             // ปิดแล้ว: ผ้าคลุม ฝาเตา ผ้าใบ ป้ายไม้
    poly(c, [[r0 - 1, 61], [r0 + 2, 53], [r1 - 2, 53], [r1 + 1, 61]], k.tent2); rect(c, r0 + 2, 53, r1 - r0 - 4, 1, k.tent); rect(c, r0 - 1, 60, r1 - r0 + 2, 1, L);
    rect(c, f0 + 4, 59, f1 - f0 - 8, 3, L); rect(c, f0 + 5, 59, f1 - f0 - 10, 2, k.coal2); rect(c, (f0 + f1) / 2 - 2, 57, 4, 2, L);
    poly(c, [[v0, 72], [v0 + 1, 57], [v1 - 1, 57], [v1, 72]], k.tarp); rect(c, v0 + 1, 57, v1 - v0 - 2, 1, k.tarp3); for (let x = v0 + 6; x < v1 - 2; x += 10) rect(c, x, 57, 1, 15, k.tarp2); rect(c, v0, 64, v1 - v0, 1, k.rope);
    [r0 + 13, f0 + 15, v0 + 16].forEach(x => { rect(c, x + 3, 44, 1, 3, L); rect(c, x, 47, 8, 5, L); rect(c, x + 1, 48, 6, 3, k.wd3); rect(c, x + 2, 49, 4, 1, k.wd2); });
  }
  if (A.td === 'dawn') for (let x = -4; x < 164; x += 12) blob(c, x + (A.P ? Math.sin(t * .2 + x) * 2 : 0), 79, 11, 2.4, k.mist);                                 // หมอกรุ่งสาง
  if (k.ray && morning && A.td !== 'night') [[-6, 12], [26, 8]].forEach(([x, w]) => poly(c, [[x, 31], [x + w, 31], [x + w + 40, 90], [x + 40, 90]], k.ray));         // ลำแสงแดดเช้า
}
// ฉากหน้า: ลังไม้ใส่ผลไม้ตามฤดูมุมขวาล่าง (ซากุระ=สตรอว์เบอร์รี ร้อน=มะเขือเทศ ใบไม้ร่วง=ลูกพลับ หนาว=ส้มมิกัง)
function mkFg(c, k) { const f = { spring: ['#e0484a', '#ffd36b'], summer: ['#e0483a', '#ff8a6a'], autumn: ['#f28a2e', '#ffb35c'], winter: ['#f29a2e', '#ffc05a'] }[k.season] || ['#f29a2e', '#ffc05a'];
  rect(c, 146, 81, 14, 9, k.wd); rect(c, 146, 81, 14, 1, k.wd3); rect(c, 146, 85, 14, 1, k.wd2); rect(c, 152, 81, 1, 9, k.wd2);
  [[149, 79.6], [153, 79.4], [157, 79.6], [151, 77.6], [155, 77.6]].forEach(([x, y]) => { blob(c, x, y, 2, 1.7, f[0]); dot(c, x - 1, y - 1, f[1]); }); }
const mkTick = A => (mktOpen(A.ms) ? 'o' + new Date(A.ms).getDate() : 'c') + '|' + (A.P ? (A.ms / 120 | 0) : '') + '|' + new Date(A.ms).getHours();
// ===== โตเกียว (ทริปไปกลับในวันจากตู้ตั๋วสถานี · js/trip.js · เจ้าของเลือกแบบ ข 2026-12-10): ฟ้าและเมฆเดียวกับสถานี
// โตเกียวทาวเวอร์แดงขาวแถบสลับทุก 6 แถว หอชมวิว 2 ชั้น + ตึกสูง · ถนน: ร้านเครป (กรอบแตะ crepe) ร้านของที่ระลึก (shop) เสาไฟ ตู้ไปรษณีย์ (post) ทางเท้า · กลางคืนหอคอยและหน้าต่างเปิดไฟ
const TKYCOL={light:{...TCOL.light,tw1:'#e0532c',tw2:'#f7f1e6',tw3:'#b3401f',twg:'#9fd0ec',tb1:'#e9e1d3',tb2:'#cfdbe5',tb3:'#e3d0c2',tb4:'#d3dccb',tbt:'#a9b3bd',tbw:'#a7c3d8',tbw2:'#eef6fb',thz:'#c6d4e1',
  cr1:'#f3a6b8',cr2:'#fff7f2',cr3:'#d9788f',crw:'#f6efe3',crc:'#c49a73',crs:'#fde3a7',sw:'#d9b98c',sw2:'#c2a073',sr:'#d9534a',nr:'#3e5d9e',nr2:'#f7f5f0',sg:'#ffffff',swin:'#bcd6e6',
  pb:'#d9382f',pb2:'#a82a23',pb3:'#f2f2ee',walk:'#d8d3cb',walk2:'#c4beb4',curb:'#9aa0a8',lamp:'#6f6a73',tlit:null},
 dark:{...TCOL.dark,tw1:'#ff8a3d',tw2:'#ffd29a',tw3:'#c45a22',twg:'#f4d27a',tb1:'#2f3748',tb2:'#28303f',tb3:'#333a4b',tb4:'#2a3342',tbt:'#3d4659',tbw:'#1c2232',tbw2:'#f4d27a',thz:'#222a3a',
  cr1:'#b8667a',cr2:'#e8dcd2',cr3:'#8f4b5c',crw:'#4a4138',crc:'#7d604a',crs:'#ffe29a',sw:'#5e4c38',sw2:'#4e3e2d',sr:'#9c3f39',nr:'#2c4272',nr2:'#cfcac2',sg:'#f6f0d6',swin:'#f4d27a',
  pb:'#a32c25',pb2:'#7a1f1a',pb3:'#cfcac2',walk:'#47433e',walk2:'#3c3834',curb:'#4e535a',lamp:'#3e3a42',tlit:'rgba(255,240,200,.10)'}};
// หน้าหนาว: หิมะบนหลังคาตึก ขอบทางเท้า และร่องทางเท้า
const TKYSEA={winter:{light:{tbt:'#f7f9fc',curb:'#f2f5f9',walk2:'#e4e8ee'},dark:{tbt:'#8d99ad',curb:'#7d8796',walk2:'#5a5f68'}}};
const tr=(c,x,y,w,h,col)=>{if(col)rect(c,x,y,w,h,col)};
function tkyMid(c,k){const R=seedRng(77);tr(c,0,48,SW,10,k.sky2); // ฟ้าของสถานีจบที่แถว 48 ถนนเริ่มแถว 58
 [[0,34,13],[15,28,10],[30,38,12],[48,31,9],[60,40,14],[80,26,11],[132,30,12],[146,36,14]].forEach(([x,y,w],i)=>{tr(c,x,y,w,58-y,[k.tb1,k.tb2,k.tb3,k.tb4][i%4]);tr(c,x,y,w,1,k.tbt);
  for(let wy=y+2;wy<56;wy+=3)for(let wx=x+1;wx<x+w-1;wx+=2)if(R()<.5)tr(c,wx,wy,1,2,k.cwin&&R()<.55?k.cwin:(R()<.2?k.tbw2:k.tbw))});
 const cx=112,top=6,base=58;tr(c,cx,0,1,top,k.tw3);tr(c,cx,0,1,1,k.tw1);
 for(let y=top;y<base;y++){const f=(y-top)/(base-top),hw=Math.round(1+f*10+f**3*4),band=Math.floor((y-top)/6)%2?k.tw2:k.tw1;tr(c,cx-hw,y,hw*2+1,1,band);
  for(let x=cx-hw+(y&1);x<=cx+hw;x+=2)tr(c,x,y,1,1,k.tw3);if(y>44&&y<=50)tr(c,cx-2,y,5,1,band)}
 tr(c,cx-3,base-8,7,8,k.thz);tr(c,cx-5,15,11,3,k.tw2);tr(c,cx-4,16,9,1,k.twg);tr(c,cx-8,27,17,4,k.tw2);tr(c,cx-7,28,15,2,k.twg);tr(c,cx-8,31,17,1,k.tw3)}
function tkyBg(c,k){tr(c,0,58,SW,16,k.walk2);tr(c,0,58,SW,1,k.curb);
 tr(c,4,46,34,28,k.crw);tr(c,4,46,34,1,k.cr3);for(let x=2;x<40;x+=4){tr(c,x,52,2,5,k.cr1);tr(c,x+2,52,2,5,k.cr2)}tr(c,2,57,38,1,k.cr3);   // ร้านเครป: กันสาดลายทาง ป้าย ตู้โชว์ เคาน์เตอร์
 tr(c,9,47,24,4,k.cr1);for(let x=11;x<31;x+=3)tr(c,x,48,2,2,k.cr2);tr(c,7,60,28,6,k.swin);tr(c,7,60,28,1,k.cr3);
 [[10,61],[17,61],[24,61]].forEach(([x,y])=>{tr(c,x,y+1,4,3,k.crs);tr(c,x+1,y,2,1,k.cr1);tr(c,x+1,y+4,2,1,k.crc)});tr(c,5,66,32,8,k.crc);tr(c,5,66,32,1,k.cr2);
 tr(c,50,38,46,36,k.sw);tr(c,50,38,46,1,k.sw2);tr(c,95,38,1,36,k.sw2);tr(c,56,40,34,6,k.sr);for(let x=59;x<88;x+=4)tr(c,x,42,2,2,k.sg);   // ร้านของที่ระลึก: ป้ายแดง หน้าต่างโชว์ ผ้า noren
 tr(c,52,49,18,14,k.swin);tr(c,52,49,18,1,k.sw2);[[54,56,k.tw1],[58,55,k.cr1],[62,57,k.nr],[66,55,k.crs]].forEach(([x,y,col])=>tr(c,x,y,3,63-y,col));
 tr(c,74,48,20,26,k.walk2);tr(c,73,48,22,9,k.nr);for(let x=74;x<94;x+=5)tr(c,x,48,1,9,k.sw2);[[77,51],[84,52],[90,51]].forEach(([x,y])=>tr(c,x,y,2,2,k.nr2));tr(c,52,66,18,8,k.sw2);
 tr(c,122,34,2,40,k.lamp);tr(c,119,32,8,3,k.lamp);tr(c,120,35,6,1,k.lampf);   // เสาไฟ + ตู้ไปรษณีย์
 tr(c,137,60,9,16,k.pb);tr(c,136,58,11,3,k.pb);tr(c,137,57,9,1,k.pb2);tr(c,139,63,5,1,k.pb2);tr(c,139,67,5,3,k.pb3);tr(c,145,60,1,16,k.pb2);tr(c,138,76,7,2,k.pb2);
 tr(c,0,74,SW,16,k.walk);for(let y=78;y<90;y+=5)tr(c,0,y,SW,1,k.walk2);for(let y=74,r=0;y<90;y+=5,r++)for(let x=(r%2)*6;x<SW;x+=12)tr(c,x,y,1,4,k.walk2);
 if(k.tlit)tr(c,110,30,26,44,k.tlit)}
function tkyFg(){}

return { MKCOL, mkBg, mkLive, mkFg, mkTick, TCOL, stationFar, stationMid, stationBack, stationBg, stationFg, stationFront, stationTick, KBCOL, KBSEA, kbBg, kbLive, kbFg, kbTick, trainX, TRAIN_T, TKYCOL, TKYSEA, tkyMid, tkyBg, tkyFg };
};
