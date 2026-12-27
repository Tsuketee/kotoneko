// ฉากพิกเซลออนเซ็นบนเขา และชุดสีของศาลเจ้า · js/scenes.js เรียก PixelScenesHill(kit) ตอน PixelScenes ทำงาน (ไฟล์นี้ต้องโหลดก่อน js/pixelcat.js)
const PixelScenesHill = k => {
const { SNOW, sky, rect, SW, blob, dot, poly, season, fall, cloudKey } = k;
// ===== ศาลเจ้า (じんじゃ): ภาพฉากอยู่ js/world-shrine.js · ชุดสีนี้ยังใช้ในหน้าอื่นผ่าน PixelCat.pal
const JNCOL={light:{sky:'#cfe9f7',sky2:'#e6f4fb',sun:'#ffd987',cloud:'#ffffff',cloud2:'#d5e2ee',moon:null,for0:'#4f7f47',for1:'#64995a',for2:'#82b86c',for3:'#a9d48c',far:'#97bc9f',
  tor:'#d9503c',tor2:'#a8382a',tor3:'#ef7a62',torK:'#3a3434',torK2:'#575050',roof:'#6fa898',roof2:'#4f8a7a',roof3:'#8fc2b2',eave:'#3d6b5f',wood:'#c79b6b',wood2:'#a37a50',wood3:'#dcb688',dark:'#5e4630',wall:'#f3eee4',
  rope:'#d9c08a',rope2:'#b89c62',shide:'#ffffff',shide2:'#dfe3e6',bell:'#d6b25e',bell2:'#a8873a',bellR:'#e05a5a',box:'#8a6040',box2:'#6e4a2e',box3:'#a87a50',
  stone:'#c9c3b8',stone2:'#aaa294',stone3:'#e2ddd4',moss:'#9cbf72',path:'#ddd6ca',path2:'#c9c1b2',gravel:'#efe8da',gravel2:'#dcd1bc',lwin:'#f6e7c0',glow:null,
  ema:'#e7cfa0',ema2:'#c9a774',emaR:'#d9503c',rack:'#8a6a4a',bark:'#7a5a40',bark2:'#9b7a5a',bark3:'#57402e',kom:'#c2bcb0',kom2:'#a19a8c',kom3:'#ddd8ce',line:'#5f5a50',shade:'rgba(70,70,60,.16)'},
 dark:{sky:'#1e2b47',sky2:'#273860',moon:'#f4e4a6',for0:'#1d2f22',for1:'#253b25',for2:'#34512f',for3:'#466c3e',far:'#24352f',
  tor:'#8a3428',tor2:'#6a2a20',tor3:'#a8483a',torK:'#1f1c1c',torK2:'#332f2f',roof:'#2f5a52',roof2:'#24463f',roof3:'#3d6e64',eave:'#1c3530',wood:'#6e5640',wood2:'#594532',wood3:'#806650',dark:'#2e2219',wall:'#9c978c',
  rope:'#8f7f5a',rope2:'#74663f',shide:'#c9c6bc',shide2:'#a9a69c',bell:'#a8904a',bell2:'#7f6a33',bellR:'#a8403a',box:'#4f3d2e',box2:'#3e2f23',box3:'#62503b',
  stone:'#625d57',stone2:'#4c4843',stone3:'#736e67',moss:'#4f6a40',path:'#57524b',path2:'#4a4640',gravel:'#4c4741',gravel2:'#403b36',lwin:'#f6d27a',glow:'rgba(246,210,122,.18)',
  ema:'#9c8a68',ema2:'#7f6e50',emaR:'#8a3428',rack:'#4f3d2e',bark:'#4a3a2c',bark2:'#5e4a38',bark3:'#30251c',kom:'#6e6a62',kom2:'#57534c',kom3:'#837f76',line:'#b9b3a5',shade:'rgba(0,0,0,.3)'}};
// ป่ารอบศาลเจ้าตามฤดู: ใบไม้ผลิมีซากุระแซม · ร้อนเขียวเข้ม (ชุดหลัก) · ใบไม้ร่วงแปะก๊วยเหลืองกับเมเปิลแดงแซม · หนาวสนเขียวเข้มมีหิมะ
const JNSEA={spring:{light:{for3:'#f2b8c8',for2:'#e899b0'},dark:{for3:'#a86a80',for2:'#7a4656'}},
 autumn:{light:{for2:'#e8b83a',for3:'#f2d36b',for1:'#d9703c'},dark:{for2:'#8c742c',for3:'#a8903a',for1:'#7a3f24'}},
 winter:{light:{for2:'#5f8a5a',for3:'#7aa070',...SNOW.light},dark:{for2:'#2f4a31',for3:'#3e5c40',...SNOW.dark}}};
// ===== ออนเซ็นบนเขา (温泉) =====
// โรงอาบน้ำผ้าม่านโนเรน ゆ ปล่องไฟอิฐ ตู้ขายตั๋ว · ศาลาบ่อแช่เท้า 足湯 · มุมสัตว์เลี้ยง (กันสาดส้ม ป้ายอุ้งเท้า แปรง ผ้า อ่างไม้) · ร่มแดง 野点傘 ม้านั่งแดง ดังโงะ ตู้นมขวด
// ของที่แตะได้: กรอบ SPOTS.onsen ใน js/pixelcat.js · js/onsen.js · ขยับ: ไอน้ำจากบ่อ อ่างไม้ ปล่องไฟ ผ้าม่านไหว · ใบไม้แดง/หิมะตามฤดู
const ONSCOL={light:{sky:'#cfe6f5',sky2:'#e8f3fa',sun:'#ffd987',cloud:'#ffffff',cloud2:'#d5e2ee',moon:null,mtn:'#9fb8a8',mtn2:'#86a592',mtn3:'#b9cfc0',for0:'#4f7f47',for1:'#64995a',for2:'#82b86c',for3:'#a9d48c',
  wall:'#f1ebdd',wall2:'#e2d8c4',wood:'#a8784e',wood2:'#865c38',wood3:'#c99b6e',dark:'#4a3426',roof:'#5d6f84',roof2:'#495a6d',roof3:'#7d90a6',nor:'#2f4f86',nor2:'#24406e',norT:'#ffffff',
  stone:'#cdc6b8',stone2:'#b3ab9b',stone3:'#e2dccf',water:'#8fd0d6',water2:'#bfe8ea',steam:'rgba(255,255,255,.75)',steam2:'rgba(255,255,255,.45)',
  aw:'#e8833a',aw2:'#c96a26',awS:'#fff3e0',red:'#d9503c',red2:'#a8382a',red3:'#ef7a62',cool:'#e9eef2',cool2:'#c4ccd3',glass:'#bfe1ef',glass2:'#e6f5fb',milk:'#fffdf4',cap:'#d9503c',
  dg1:'#f7b6c2',dg2:'#ffffff',dg3:'#9cc979',mach:'#e7e2d6',mach2:'#c9c2b2',lcd:'#3a5a40',led:'#7cd67c',brick:'#9c5a44',brick2:'#7d4634',tub:'#c79b6b',towel:'#ffffff',towel2:'#dfe7ee',
  brush:'#8a5a3a',paw:'#e8833a',glow:null,line:'#5f5a50',shade:'rgba(70,70,60,.16)',bamboo:'#8fb15c',bamboo2:'#6f9443'},
 dark:{sky:'#1e2b47',sky2:'#273860',moon:'#f4e4a6',mtn:'#2c3d46',mtn2:'#24333b',mtn3:'#364a52',for0:'#1d2f22',for1:'#253b25',for2:'#34512f',for3:'#466c3e',
  wall:'#9c968a',wall2:'#857f73',wood:'#5e4630',wood2:'#4a3626',wood3:'#735840',dark:'#2a1e16',roof:'#2f3a48',roof2:'#252e3a',roof3:'#3d4a5a',nor:'#1f3560',nor2:'#182a4d',norT:'#d6d6d6',
  stone:'#625d57',stone2:'#4c4843',stone3:'#736e67',water:'#3f6f7a',water2:'#5f95a0',steam:'rgba(230,236,245,.55)',steam2:'rgba(230,236,245,.3)',
  aw:'#9a5428',aw2:'#7a421f',awS:'#c9bfae',red:'#8a3428',red2:'#6a2a20',red3:'#a8483a',cool:'#9aa3aa',cool2:'#7a838a',glass:'#f6e3a6',glass2:'#fff2c4',milk:'#e8e4d8',cap:'#a8403a',
  dg1:'#b88590',dg2:'#d6d3cc',dg3:'#6e8f55',mach:'#8f8a7f',mach2:'#706b61',lcd:'#9cf09c',led:'#7cd67c',brick:'#5e3a2e',brick2:'#4a2d24',tub:'#806650',towel:'#c9c6bc',towel2:'#a9a69c',
  brush:'#5a3c28',paw:'#c97a3a',glow:'rgba(246,210,122,.2)',line:'#b9b3a5',shade:'rgba(0,0,0,.3)',bamboo:'#55703a',bamboo2:'#445a2e'}};
// ป่ารอบเขาตามฤดู: ใบไม้ผลิมีซากุระแซม · ใบไม้ร่วงเหลืองแดง ยอดเขาสีหญ้าแห้ง · หนาวสนเขียวเข้มมีหิมะบนหลังคาและยอดเขา
const ONSSEA={spring:{light:{for3:'#f2b8c8',for2:'#e899b0'},dark:{for3:'#a86a80',for2:'#7a4656'}},
 autumn:{light:{for2:'#e8b83a',for3:'#f2d36b',for1:'#d9703c',mtn3:'#d9b98a'},dark:{for2:'#8c742c',for3:'#a8903a',for1:'#7a3f24'}},
 winter:{light:{for2:'#5f8a5a',for3:'#7aa070',...SNOW.light},dark:{for2:'#2f4a31',for3:'#3e5c40',...SNOW.dark}}};
function onsFar(c,k){sky(c,k,52,[92,8,20,140,30])} // พระจันทร์ลอยเหนือภูเขาระหว่างร่มแดงกับศาลา
function onsMid(c,k){const wi=k.season==='winter';
 poly(c,[[-4,46],[22,20],[40,28],[64,12],[92,30],[112,22],[140,34],[164,24],[164,52],[-4,52]],k.mtn);poly(c,[[52,22],[64,12],[76,21],[70,23],[64,19],[58,24]],wi?k.sn:k.mtn3);
 poly(c,[[-4,50],[30,34],[60,42],[96,32],[130,42],[164,36],[164,56],[-4,56]],k.mtn2);
 const R=seedRng(7);for(let i=0;i<20;i++){const x=i*8.6-4+R()*3,y=44+R()*5,r=5+R()*2;blob(c,x,y+1,r,r*.8,k.for0);blob(c,x-.4,y,r-.8,r*.7-.6,k.for1);blob(c,x-1,y-1,r*.5,r*.35,k.for2);dot(c,x-1,y-r*.6,k.for3);if(wi)blob(c,x,y-r*.5,r*.55,1,k.sn)}}
function onsBg(c,k){const wi=k.season==='winter',L=k.line;
 rect(c,0,56,SW,34,k.stone);for(let y=58;y<90;y+=5)for(let x=(y%10?-5:0);x<SW;x+=10){rect(c,x,y,9,4,k.stone3);rect(c,x+9,y,1,4,k.stone2);rect(c,x,y+4,10,1,k.stone2)} // ลานหินปูพื้น
 // โรงอาบน้ำ: ผนังปูนขาว ไม้ฝาด้านล่าง หลังคากระเบื้องเทาฟ้า ปล่องไฟอิฐ ทางเข้ามืดมีผ้าม่านโนเรนสีคราม ゆ · ตู้ขายตั๋วข้างทางเข้า
 rect(c,0,28,58,32,k.wall);rect(c,0,46,58,14,k.wood2);for(let x=2;x<58;x+=4)rect(c,x,46,1,14,k.wood);rect(c,0,45,58,1,k.wood);
 [0,56].forEach(x=>{rect(c,x,28,2,32,k.wood);rect(c,x,28,1,32,k.wood3)});rect(c,0,28,58,2,k.wood);
 rect(c,46,6,6,18,k.brick);for(let y=8;y<24;y+=3)rect(c,46+(y%2)*2,y,2,1,k.brick2);rect(c,45,5,8,2,k.brick2);
 poly(c,[[-4,28],[6,16],[52,16],[62,28]],k.roof);for(let x=2;x<58;x+=3)rect(c,x,18,1,9,k.roof2);rect(c,4,15,50,2,k.roof3);rect(c,-4,27,66,2,k.roof2);
 if(wi){poly(c,[[-3,27],[6,15],[52,15],[61,27],[52,18],[6,18]],k.sn);rect(c,45,4,8,1,k.sn)}
 rect(c,12,34,26,26,k.dark);rect(c,10,32,30,2,k.wood);rect(c,10,32,2,28,k.wood);rect(c,38,32,2,28,k.wood);if(k.glow)blob(c,25,46,14,12,k.glow);
 rect(c,13,34,12,13,k.nor);rect(c,25,34,12,13,k.nor);rect(c,24,34,2,13,k.nor2);rect(c,13,34,24,1,k.nor2);
 ['x..x..','x.xxx.','xx.x.x','x..x.x','x.xxx.','..xx..','.xx...'].forEach((r,v)=>[...r].forEach((ch,u)=>{if(ch==='x')dot(c,22+u,37+v,k.norT)})); // ゆ
 rect(c,41,42,10,18,L);rect(c,42,43,8,17,k.mach);rect(c,42,43,8,3,k.red);rect(c,43,47,6,3,k.lcd);[[43,51],[46,51],[43,54],[46,54]].forEach(([x,y],i)=>{rect(c,x,y,3,2,k.mach2);dot(c,x+1,y,i%2?k.led:k.cap)});rect(c,43,57,6,1,k.dark);
 // ศาลาบ่อแช่เท้า: เสาไม้ หลังคา ป้ายไม้ บ่อไม้มีน้ำร้อน กระบอกไม้ไผ่ปล่อยน้ำ
 [63,101].forEach(x=>{rect(c,x,38,3,26,k.wood);rect(c,x,38,1,26,k.wood3)});
 poly(c,[[58,40],[68,30],[98,30],[108,40]],k.roof);rect(c,58,39,50,2,k.roof2);rect(c,68,29,30,2,k.roof3);if(wi)poly(c,[[59,39],[68,29.5],[98,29.5],[107,39],[98,32],[68,32]],k.sn);
 rect(c,76,33,14,5,L);rect(c,77,34,12,3,k.wood3);[79,82,85].forEach(x=>rect(c,x,35,2,1,k.dark));
 rect(c,62,60,44,8,L);rect(c,63,60,42,7,k.wood);rect(c,63,60,42,1,k.wood3);rect(c,65,61,38,3,k.water);for(let x=67;x<102;x+=6)rect(c,x,61,3,1,k.water2);for(let x=66;x<104;x+=8)rect(c,x,64,1,3,k.wood2);
 blob(c,108,62,3,3,k.stone2);rect(c,104,56,2,6,k.bamboo2);rect(c,104,56,5,2,k.bamboo);dot(c,108,58,k.water2);
 // มุมสัตว์เลี้ยง: กันสาดลายส้มขาว ป้ายอุ้งเท้า ราวผ้า แปรงขน อ่างไม้
 rect(c,112,44,24,18,k.wall2);rect(c,112,44,24,1,k.wood);[112,134].forEach(x=>rect(c,x,40,2,22,k.wood));
 for(let i=0;i<6;i++)poly(c,[[110+i*4.5,38],[114.5+i*4.5,38],[114.5+i*4.5,43],[112.25+i*4.5,45],[110+i*4.5,43]],i%2?k.awS:k.aw);rect(c,110,37,27,2,k.aw2);if(wi)rect(c,110,36,27,1,k.sn);
 blob(c,118,50,3,3,L);blob(c,118,50,2.2,2.2,k.paw);[[115,46],[118,45],[121,46]].forEach(([x,y])=>{blob(c,x+.5,y+.5,1.2,1.2,L);dot(c,x,y,k.paw)});
 rect(c,124,47,10,1,k.wood2);rect(c,125,48,3,6,k.towel);rect(c,125,48,3,1,k.towel2);rect(c,129,48,4,5,k.towel2);rect(c,129,48,4,1,k.towel);
 rect(c,116,55,6,2,k.brush);for(let x=116;x<122;x++)dot(c,x,57,k.dark);
 blob(c,128,60,6,3,L);blob(c,128,59.6,5.2,2.4,k.tub);rect(c,123,58,10,1,k.wood2);rect(c,124,58,8,1,k.water);
 // ร่มแดง ม้านั่งแดง จานดังโงะ ตู้นมขวดกระจก
 rect(c,146,22,1,42,k.wood2);poly(c,[[132,30],[146,20],[160,30],[160,32],[132,32]],k.red);for(let x=134;x<160;x+=4)rect(c,x,29,1,3,k.red2);rect(c,132,31,28,1,k.red3);if(wi)poly(c,[[134,29],[146,20.5],[158,29],[146,23]],k.sn);
 rect(c,136,62,22,3,L);rect(c,137,62,20,2,k.red);rect(c,137,62,20,1,k.red3);rect(c,138,65,1,5,L);rect(c,155,65,1,5,L);
 rect(c,139,60,8,2,L);rect(c,140,60,6,1,k.wall);[[0,k.dg1],[2,k.dg2],[4,k.dg3]].forEach(([u,col])=>{blob(c,141+u,58.5,1.2,1.2,L);dot(c,141+u,58,col)});
 rect(c,149,42,11,20,L);rect(c,150,43,10,18,k.cool);rect(c,150,43,10,3,k.red);rect(c,151,47,8,11,k.glass);rect(c,151,47,8,1,k.glass2);
 for(const y of[48,53])for(let x=152;x<159;x+=2){rect(c,x,y,1,4,k.milk);dot(c,x,y,k.cap)}rect(c,151,52,8,1,k.cool2);rect(c,150,59,10,1,k.cool2);
 blob(c,25,60.4,16,1,k.shade);blob(c,84,68.4,24,1,k.shade);blob(c,124,62.4,14,1,k.shade);blob(c,147,66.4,13,1,k.shade)}
// ฉากหน้า: ก้อนหินมุมซ้ายล่าง หินกับรั้วไผ่มุมขวาล่าง
function onsFg(c,k){const wi=k.season==='winter';blob(c,6,86,9,5,k.stone2);blob(c,5,85,7,3.6,k.stone);blob(c,3,83.6,3,1.4,k.stone3);if(wi)blob(c,5,82.4,6,1.2,k.sn);
 blob(c,154,87,8,4,k.stone2);blob(c,155,86,6,3,k.stone);for(let x=148;x<160;x+=3){rect(c,x,78,1,8,k.bamboo2);dot(c,x,77,k.bamboo)}}
function onsLive(c,k,A){const t=A.P?A.ms/1000:0,puff=(x0,y0,n,h,sp)=>{for(let i=0;i<n;i++){const ph=(t*sp+i/n)%1;if(ph<.9)blob(c,x0+Math.sin(ph*6+i)*2,y0-ph*h,1.6+ph*1.6,1+ph,ph<.5?k.steam:k.steam2)}};
 puff(72,59,3,16,.25);puff(86,59,3,18,.22);puff(98,59,3,15,.27);puff(128,57,2,10,.3);puff(49,4,3,10,.2);
 const sw=A.P?Math.round(Math.sin(t*1.3)):0;rect(c,13+sw,46,11,1,k.nor2);rect(c,26-sw,46,11,1,k.nor2)}
function onsFront(c,k,A){const se=season(A.ms);if(se==='winter'||se==='autumn')fall(c,A,se,se==='winter'?[0,-3,SW,93]:[0,10,SW,80],se==='winter'?24:8)}
const onsTick=A=>A.P?cloudKey(A)+'|'+(A.ms/120|0):'';
return { JNCOL, JNSEA, ONSCOL, ONSSEA, onsFar, onsMid, onsBg, onsLive, onsFg, onsFront, onsTick };
};
