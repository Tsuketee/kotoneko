// ฉากพิกเซลกลุ่มคาเฟ่ ห้องเรียน · js/scenes.js เรียก PixelScenesHome(kit) ตอน PixelScenes ทำงาน (ไฟล์นี้ต้องโหลดก่อน js/pixelcat.js)
const PixelScenesHome = k => {
const { dot, rect, SW, SH, blob, moonSky, moonXY, cloudImg, poly, handAt, season, fallIn, wood, clumpPad, ring, SNOW } = k;

// ===== สวนญี่ปุ่น (庭): ภาพฉากอยู่ js/world-garden.js · ชุดสีนี้ยังใช้ในแผนที่ (js/mapart.js) และหน้าอื่นผ่าน PixelCat.pal
const GCOL={light:{sky:'#cfe9f7',sky2:'#e6f4fb',sun:'#ffd987',cloud:'#ffffff',cloud2:'#d5e2ee',mtn:'#b7d1c6',mtn2:'#a3c2b6',snow:'#f4f8fa',fuji:'#a9bfd6',fuji2:'#93a9c4',far:'#97bc9f',fence:'#d2b07a',fence2:'#ad8a55',rope:'#7d5f3a',grass:'#b4d68f',grass2:'#9cc579',
  gravel:'#efe8da',gravel2:'#dcd1bc',stone:'#c9c3b8',stone2:'#aaa294',stone3:'#e2ddd4',moss:'#9cbf72',lan:'#c2bbaf',lan2:'#9e9688',lwin:'#f6e7c0',glow:null,trunk:'#8a6a4a',
  leaf:'#86b96f',leaf2:'#65985a',leaf3:'#a8d48f',mp0:'#9c3a2e',mp1:'#e8735a',mp2:'#c9533f',mp3:'#f8ae80',pn1:'#3d6b4a',pn2:'#56895a',pn3:'#78a968',pn4:'#a2cb86',bark:'#7a5a40',bark2:'#9b7a5a',bark3:'#57402e',flower:'#f2a0b4',flower2:'#fcd3de',flower3:'#d97b93',az0:'#4f7f47',az1:'#64995a',az2:'#82b86c',az3:'#a9d48c',bam:'#a9c46a',bam2:'#7f9c48',bam3:'#cfe0a0',post:'#8a6a4a',water:'#a6d6ea',water2:'#e6f6fc',
  bfly:'#fffaf0',bfly2:'#f2d36b',ff:null,line:'#5f6e4a',shade:'rgba(70,80,50,.16)',moon:null},
 dark:{sky:'#1e2b47',sky2:'#273860',moon:'#f4e4a6',mtn:'#2f3f4a',mtn2:'#28363f',snow:'#7f8ea4',fuji:'#33425a',fuji2:'#2b384d',far:'#24352f',fence:'#6e5a40',fence2:'#57462f',rope:'#3e3122',grass:'#3f5a3a',grass2:'#354d31',
  gravel:'#4c4741',gravel2:'#403b36',stone:'#625d57',stone2:'#4c4843',stone3:'#736e67',moss:'#4f6a40',lan:'#5d5952',lan2:'#4a4741',lwin:'#f6d27a',glow:'rgba(246,210,122,.16)',trunk:'#5a4636',
  leaf:'#5f8c52',leaf2:'#4a7040',leaf3:'#79a868',mp0:'#55241f',mp1:'#93473a',mp2:'#76382e',mp3:'#b0644c',pn1:'#21382a',pn2:'#2f4f37',pn3:'#426849',pn4:'#5a855a',bark:'#4a3a2c',bark2:'#5e4a38',bark3:'#30251c',flower:'#b8738a',flower2:'#d79bae',flower3:'#91566a',az0:'#253b25',az1:'#34512f',az2:'#466c3e',az3:'#5f8c54',bam:'#62773f',bam2:'#4b5c30',bam3:'#7d9455',post:'#5a4636',water:'#3c5d74',water2:'#6d90a8',
  ff:'#eaf7a0',line:'#a9b893',shade:'rgba(0,0,0,.3)'}};

// ===== คาเฟ่: ภาพฉากอยู่ js/world-cafe.js · ชุดสีนี้ยังใช้ในหน้าอื่นผ่าน PixelCat.pal
const KCOL={light:{wall:'#f1dcc0',wall2:'#e5caa6',trim:'#b9875c',wains:'#cfa274',wains2:'#b98c60',floor:'#ead2b2',floor2:'#dcbf98',board:'#4d6656',frame:'#a97e58',chalk:'#f3efe4',
  shelf:'#a97e58',jar:'#e9f1f2',beans:'#7a4f34',dora:'#d39a58',dora2:'#b97b3c',cup:'#ffffff',cup2:'#e2d8cc',lamp:'#e08a5e',lamp2:'#c46f45',glow:'rgba(255,214,150,.32)',
  plant:'#86b96f',bed:'#c08b5c',bed2:'#9f6c3d',bed3:'#f6e6cf',table:'#a97e58',table2:'#8a6040',line:'#7a5a43',shade:'rgba(90,58,38,.14)',
  sky:'#cfe9f7',sky2:'#e6f4fb',sun:'#ffd987',cloud:'#ffffff',cloud2:'#d5e2ee',moon:null,bldg:'#e8d6c0',bldg2:'#d5bfa4',bwin:'#a9cde3',awn:'#d96e5a',awn2:'#f7f1e8',slamp:'#fff4cf',sglow:null,
  cur:'#fffaf0',cur2:'#ece2d2',ctop:'#c49069',ctop2:'#dcae86',cfront:'#a97e58',cfront2:'#8a6040',case:'#e8f3f5',cream:'#fff8ee',berry:'#e05a5a',pud:'#f2c14e',
  glow2:'rgba(255,214,150,.09)',lampH:'#f0a882',bulb:'#fff6d6',shelfH:'#c49a73',beans2:'#5e3a25',kraft:'#c9a274',kraft2:'#ad8758',tin:'#d6b25e',tin2:'#8fb3a6',syrup:'#c8873a',sponge:'#f3d48e',mont:'#c99a62',mug3:'#9cbf9a',flame:'#fff1a8',flame2:'#ff9a4a',flameG:null,glassT:'#dfeef1',foam:'#c9a27a',
  mon:'#6fa65c',mon2:'#4f8a45',mon3:'#93c47a',mon4:'#3c6c39',stem:'#5a8a46',pot:'#c97b54',potR:'#dd9469',pot2:'#a8613e',cac1:'#4c8648',cac2:'#6aa95b',cac3:'#98cc80',spine:'#fbf8ec',flw:'#f28aa0',flw2:'#ffd36b',metal:'#c3c7cb',metal2:'#8f9499',steam:'#ffffff'},
 dark:{wall:'#3a2e26',wall2:'#33281f',trim:'#5a4331',wains:'#4a3a2c',wains2:'#3f3125',floor:'#3d3128',floor2:'#352a22',board:'#2c3a32',frame:'#7d604a',chalk:'#c9c4b6',
  shelf:'#7d604a',jar:'#8a9799',beans:'#4d3222',dora:'#9a6c3c',dora2:'#7f5530',cup:'#d8d2ca',cup2:'#a9a197',lamp:'#f0a070',lamp2:'#c47a4e',glow:'rgba(255,190,120,.2)',
  plant:'#5f8c52',bed:'#86603f',bed2:'#6b4b30',bed3:'#b9a68b',table:'#7d604a',table2:'#634a37',line:'#b8987a',shade:'rgba(0,0,0,.3)',
  sky:'#1e2b47',sky2:'#273860',moon:'#f4e4a6',bldg:'#2c3040',bldg2:'#252836',bwin:'#f4d27a',awn:'#7a3a32',awn2:'#8a857c',slamp:'#ffe9a8',sglow:'rgba(255,233,168,.2)',
  cur:'#b9b2a6',cur2:'#9d968b',ctop:'#7d604a',ctop2:'#94745a',cfront:'#5a4331',cfront2:'#47352a',case:'#4a5559',cream:'#cfc6b8',berry:'#a04646',pud:'#b8923a',
  glow2:'rgba(255,190,120,.055)',lampH:'#f6b48a',bulb:'#fff6d6',shelfH:'#94745a',beans2:'#3a2418',kraft:'#7d6448',kraft2:'#6a543b',tin:'#8f7a45',tin2:'#4f6a62',syrup:'#8a5a2a',sponge:'#a8925e',mont:'#8a6a44',mug3:'#5f7a5e',flame:'#fff1a8',flame2:'#ff9a4a',flameG:'rgba(255,170,90,.18)',glassT:'#55666b',foam:'#7d6448',
  mon:'#4a7040',mon2:'#3a5a33',mon3:'#5f8c52',mon4:'#2a4628',stem:'#3e5e35',pot:'#86533a',potR:'#9c6444',pot2:'#68402a',cac1:'#33553a',cac2:'#477146',cac3:'#618e5a',spine:'#c4bfb0',flw:'#b05f72',flw2:'#c9a656',metal:'#7a7e83',metal2:'#5e6267',steam:'#e8e2d8'}};

// ===== ห้องเรียน (きょうしつ): หน้าต่างซ้ายเห็นสนามโรงเรียนกับต้นไม้ตามฤดู ม่านขาวไหวตามลม · กระดานดำ (เส้นชอล์กแทนตัวหนังสือ + รูปแมวชอล์ก)
// โต๊ะครู · นาฬิกาเหนือกระดาน (เวลาจริง) · บอร์ดประกาศ ช่องเก็บของมีกระเป๋า · ฉากหน้า: โต๊ะนักเรียนกับเก้าอี้ (แมวแอบได้)
const CLCOL={light:{fj:'#a9bfd6',fjs:'#f6f9fc',mtnF:'#a9c7b9',pad0:'#8fc46a',pad1:'#a5d47e',pad2:'#78b05a',wall:'#f3ead9',wall2:'#e8dcc6',trim:'#b98c5e',wains:'#d9c3a0',wains2:'#c9b08a',board:'#3f6b55',board2:'#355c49',boardF:'#9c7650',boardF2:'#7d5b3a',
  chalk:'#f3efe4',chalkY:'#f2d36b',chalkP:'#f2a0b4',tray:'#8a6a4a',er:'#5b6aa0',er2:'#ece6da',floor:'#d9b48a',floor2:'#c89f73',seam:'#b88d62',
  desk:'#c99a62',desk2:'#a87a44',desk3:'#e2ba82',metal:'#9aa3ab',metal2:'#737b83',seat:'#b98c5e',frame:'#c6cbd0',frame2:'#9aa1a8',
  sky:'#cfe9f7',sky2:'#e6f4fb',sun:'#ffd987',cloud:'#ffffff',cloud2:'#d5e2ee',moon:null,yard:'#e3cfa8',yard2:'#d4bd92',fence:'#9aa1a8',bldg:'#efe6d6',bldg2:'#d9cdb8',bwin:'#a9cde3',
  bark:'#7a5a40',bark2:'#9b7a5a',bark3:'#57402e',mp0:'#4f8a45',mp1:'#86b96f',mp2:'#65985a',mp3:'#a8d48f',
  cur:'#f4f7f8',cur2:'#dce4e8',clk:'#fffaf0',hand:'#3a3634',notice:'#dcbf8f',notice2:'#c4a473',n1:'#fffaf0',n2:'#fde9a6',n3:'#d6ebf6',n4:'#f7c9cf',pin:'#e05a5a',
  cub:'#c99a62',cub2:'#a87a44',cub3:'#8a6040',g1:'#e86b5a',g2:'#5aa0d6',g3:'#f2c14e',g4:'#7bc47f',g5:'#b58ad6',line:'#6b4f3a',shade:'rgba(90,58,38,.14)'},
 dark:{fj:'#34435c',fjs:'#8d9bb0',mtnF:'#2e4038',pad0:'#3f5a36',pad1:'#4a6a3f',pad2:'#34502f',wall:'#4a4250',wall2:'#433b49',trim:'#6e5844',wains:'#55493f',wains2:'#4a3f36',board:'#24392f',board2:'#1e3128',boardF:'#5e4836',boardF2:'#4a3829',
  chalk:'#c9c6bc',chalkY:'#b8a35a',chalkP:'#b8778a',tray:'#4f3d2e',er:'#3e4870',er2:'#a9a49a',floor:'#5a4a3c',floor2:'#4f4134',seam:'#463a2e',
  desk:'#7d6448',desk2:'#62503b',desk3:'#94785a',metal:'#6a7178',metal2:'#53595f',seat:'#6e5844',frame:'#6f747a',frame2:'#575c62',
  sky:'#1e2b47',sky2:'#273860',moon:'#f4e4a6',yard:'#3a3a44',yard2:'#33333c',fence:'#565c66',bldg:'#3a3f52',bldg2:'#323647',bwin:'#f6d27a',
  bark:'#4a3a2c',bark2:'#5e4a38',bark3:'#30251c',mp0:'#253b25',mp1:'#466c3e',mp2:'#34512f',mp3:'#5f8c54',
  cur:'#8f949c',cur2:'#747a82',clk:'#d9ccb4',hand:'#2e221c',notice:'#7a6448',notice2:'#62503b',n1:'#b9b4a8',n2:'#b5a978',n3:'#8aa0ad',n4:'#a8838a',pin:'#a8403a',
  cub:'#7d6448',cub2:'#62503b',cub3:'#4f3f2e',g1:'#a8504a',g2:'#4a789c',g3:'#a8904a',g4:'#5a8c5c',g5:'#7f6a9c',line:'#c9b9a5',shade:'rgba(0,0,0,.28)'}};
// ต้นไม้นอกหน้าต่างตามฤดู: ใบไม้ผลิซากุระ · ร้อนเขียว (ชุดหลัก) · ใบไม้ร่วงแปะก๊วยเหลือง · หนาวกิ่งโล่งหิมะ
const CLSEA={spring:{light:{mp0:'#d97b93',mp1:'#f2a0b4',mp2:'#e88aa3',mp3:'#fcd3de',pad0:'#a9cfd6',pad1:'#c8e3e6',pad2:'#8fb98a'},dark:{mp0:'#7a4656',mp1:'#a86a80',mp2:'#91566a',mp3:'#c48ea0',pad0:'#3c5a6e',pad1:'#4f6f82',pad2:'#3a5a3f'}},
 autumn:{light:{mp0:'#c99a2e',mp1:'#f2c94e',mp2:'#e0b23a',mp3:'#f8e08a',pad0:'#e2c46a',pad1:'#efd88a',pad2:'#c9a64a',mtnF:'#b9b79a'},dark:{mp0:'#6e5420',mp1:'#a8903a',mp2:'#8c742c',mp3:'#c4ac5a',pad0:'#6e5c2c',pad1:'#84703a',pad2:'#5c4c24'}},
 winter:{light:{yard:'#eef2f6',yard2:'#dbe4ee',pad0:'#eef2f6',pad1:'#dbe4ee',pad2:'#c9b89a',mtnF:'#c9d6e0',...SNOW.light},dark:{yard:'#59627a',yard2:'#4d556b',pad0:'#59627a',pad1:'#4d556b',pad2:'#5e5446',mtnF:'#4a5468',...SNOW.dark}}};
function clBg(c,k){const se=k.season,wi=se==='winter';
 rect(c,0,0,SW,52,k.wall);for(let y=4;y<50;y+=8)for(let x=y%16===4?2:6;x<SW;x+=8)dot(c,x,y,k.wall2);rect(c,0,52,SW,17,k.wains);for(let x=15;x<SW;x+=16)rect(c,x,53,1,16,k.wains2);
 rect(c,0,51,SW,1,k.trim);rect(c,0,69,SW,2,k.trim);
 // หน้าต่าง: ฟ้า ภูเขาไกลกับฟูจิเล็ก ทุ่งนาตามฤดู รั้ว สนามดิน ต้นไม้ตามฤดู (พระจันทร์สูงสุดกลางบานบน) · แผนที่เมือง: โรงเรียนติดทุ่งนา ฟูจิอยู่ทางเหนือ
 rect(c,1,5,30,46,k.frame);rect(c,3,7,26,42,k.sky);rect(c,3,26,26,12,k.sky2);
 if(k.moon)moonSky(c,[[6,10],[12,16],[24,11],[27,19]],moonXY(15,13,2,30,16),k.moon);else c.drawImage(cloudImg(k,13,5,15),5,11);
 const fs={winter:3,spring:2,autumn:1}[se]||0;for(let y=22;y<31;y++){const hw=1+(y-22)*1.3+(y-22)**2*.12;for(let x=Math.max(17,Math.ceil(23-hw));x<=Math.min(28,23+hw);x++)dot(c,x,y,y-22<fs?k.fjs:k.fj)}
 poly(c,[[3,30],[7,28],[12,29.5],[18,27.5],[24,29.5],[29,28.5],[29,32],[3,32]],k.mtnF);
 // ทุ่งนา: แปลงเรียงเป็นแถว คันนาคั่น ใบไม้ผลิน้ำขังมีประกายฟ้า ร้อนกล้าเป็นแถว ใบไม้ร่วงรวงทอง หนาวหิมะมีตอซัง
 [[31,2,0],[33,2,1],[35,3,0]].forEach(([y,h,i])=>{rect(c,3,y,26,h,i?k.pad1:k.pad0);for(let x=3+(y%3)*3;x<29;x+=9)rect(c,x,y,1,h,k.pad2)});rect(c,3,33,26,1,k.pad2);
 for(let x=4;x<29;x+=2){if(se==='spring'&&x%6===0)dot(c,x,32,k.sky2);if(se==='summer')dot(c,x,35+(x%4>>1),k.pad2);if(se==='autumn'&&x%3===0)dot(c,x,36,k.pad2);if(wi&&x%3===1)dot(c,x,36,k.pad2)}
 rect(c,3,38,26,11,k.yard);for(let x=4;x<29;x+=5)dot(c,x,43+(x%3),k.yard2);rect(c,3,37,26,1,k.fence);for(let x=4;x<29;x+=3)rect(c,x,34,1,4,k.fence);
 const TB=[k.bark,k.bark2,k.bark3];wood(c,[[[[9,47],[9,38],[10,30],[9,24]],2.6,1.4],[[[9,36],[5,31],[4,27]],1.5,1],[[[10,32],[14,28],[16,24]],1.5,1],[[[9,28],[7,23]],1.2,.9]],TB,5);
 if(wi)[[3,26],[6,22],[13,27],[15,23],[8,23]].forEach(([x,y])=>rect(c,x,y,2,1,k.sn));else[[9,22,6,3,3],[4,27,4,2.4,5],[15,24,4,2.4,7],[11,28,5,2.6,9]].forEach(([x,y,w,h,sd])=>clumpPad(c,x,y,w,h,[k.mp0,k.mp2,k.mp1,k.mp3],sd));
 if(se==='autumn'||se==='spring'){const R=seedRng(se==='autumn'?91:93);for(let i=0;i<14;i++)dot(c,3+((R()*20)|0),44+((R()*5)|0),i%2?k.mp1:k.mp3)}
 rect(c,15,7,2,42,k.frame);rect(c,3,26,26,1,k.frame2);rect(c,0,49,32,3,k.frame2);rect(c,0,49,32,1,k.frame);
 // กระดานดำ: กรอบไม้ เส้นชอล์กแทนประโยค วงกลมทำเครื่องหมาย รูปแมวชอล์ก มุมเวรประจำวัน · รางชอล์กมีแปรงลบกระดานและชอล์กสามสี
 const B0=40,B1=120;rect(c,B0,8,B1-B0,33,k.boardF);rect(c,B0+2,10,B1-B0-4,29,k.board);rect(c,B0+2,10,B1-B0-4,1,k.board2);rect(c,B0,40,B1-B0,1,k.boardF2);
 [[45,14,22],[45,18,30],[48,22,26],[45,27,18],[66,27,10],[45,32,24]].forEach(([x,y,w])=>{for(let i=0;i<w;i++)if((i*7+y)%9<7)dot(c,x+i,y,k.chalk)});
 ring(c,59,32,7,2.4,k.chalkY);rect(c,80,14,1,22,k.chalk+'66');
 [[84,16,14],[84,21,10],[84,26,13]].forEach(([x,y,w])=>{for(let i=0;i<w;i++)if((i*5+y)%7<5)dot(c,x+i,y,k.chalk)});rect(c,84,31,6,1,k.chalkP);
 ring(c,108,26,6,5,k.chalk);poly(c,[[102,23],[103,17],[106,21]],k.board);[[102,22],[102,21],[103,20],[103,19],[103,18],[104,19],[105,20],[106,21]].forEach(([x,y])=>dot(c,x,y,k.chalk));
 [[114,22],[113,21],[113,20],[113,19],[113,18],[112,19],[111,20],[110,21]].forEach(([x,y])=>dot(c,x,y,k.chalk));dot(c,106,25,k.chalk);dot(c,110,25,k.chalk);dot(c,108,27,k.chalkP);[[104,28],[112,28]].forEach(([x,y])=>{dot(c,x,y,k.chalk);dot(c,x+(x<108?-1:1),y,k.chalk)}); // รูปแมวชอล์ก
 rect(c,112,12,6,1,k.chalk);rect(c,112,14,4,1,k.chalk);
 rect(c,B0+4,41,B1-B0-8,2,k.tray);rect(c,52,39,6,2,k.er);rect(c,52,39,6,1,k.er2);[[64,k.chalk],[67,k.chalkY],[70,k.chalkP]].forEach(([x,col])=>rect(c,x,40,2,1,col));
 // บอร์ดประกาศ + ช่องเก็บของ (กระเป๋าสีต่างๆ)
 rect(c,126,14,32,22,k.notice2);rect(c,127,15,30,20,k.notice);[[129,17,8,7,k.n1],[139,16,7,9,k.n3],[148,18,7,6,k.n2],[131,26,9,7,k.n4],[143,27,10,6,k.n1]].forEach(([x,y,w,h,col])=>{rect(c,x,y,w,h,col);dot(c,x+Math.floor(w/2),y,k.pin);rect(c,x+1,y+2,w-2,1,k.notice2+'88');rect(c,x+1,y+4,w-3,1,k.notice2+'66')});
 rect(c,124,44,36,25,k.cub3);for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=125+i*9,y=45+r*12;rect(c,x,y,8,11,k.cub2);rect(c,x,y,8,1,k.cub3);const col=[k.g1,k.g2,k.g3,k.g4,k.g5][(i+r*2)%5];
  if((i+r)%3!==2){rect(c,x+1,y+4,6,7,col);rect(c,x+2,y+3,4,1,col);dot(c,x+3,y+6,k.n1)}else{rect(c,x+1,y+8,6,3,col);rect(c,x+1,y+8,6,1,k.n1)}}
 // โต๊ะครู (หน้ากระดาน): ท็อปไม้ แผงหน้า มีสมุดกับกล่องชอล์ก
 rect(c,64,51,34,3,k.desk3);rect(c,64,53,34,1,k.desk2);rect(c,66,54,30,16,k.desk);rect(c,66,54,30,1,k.desk2);rect(c,68,57,26,10,k.desk2);rect(c,69,58,24,8,k.desk);
 rect(c,70,48,9,3,k.g2);rect(c,71,47,8,1,k.n1);rect(c,86,49,6,2,k.n1);rect(c,86,49,6,1,k.chalkP);
 for(let y=71;y<SH;y+=4){rect(c,0,y,SW,4,k.floor);rect(c,0,y,SW,1,k.floor2);for(let x=(y*7)%26;x<SW;x+=26)rect(c,x,y+1,1,3,k.seam)} // พื้นไม้เป็นแผ่น
 blob(c,81,71.4,18,1,k.shade);blob(c,142,70.8,18,1,k.shade);blob(c,146,88.6,12,1.4,k.shade)}
// โต๊ะนักเรียนกับเก้าอี้ (ฉากหน้า): ท็อปไม้ ขาเหล็ก ช่องใต้โต๊ะมีหนังสือ · เก้าอี้พนักพิงไม้
function clFg(c,k){rect(c,130,61,30,3,k.desk3);rect(c,130,63,30,1,k.desk2);rect(c,132,64,26,5,k.metal2);rect(c,133,65,24,3,k.desk2);rect(c,134,65,4,3,k.g3);rect(c,139,65,3,3,k.g2);
 [[132,69],[156,69]].forEach(([x,y])=>{rect(c,x,y,2,17,k.metal);rect(c,x+1,y,1,17,k.metal2)});rect(c,131,85,5,1,k.metal2);rect(c,155,85,5,1,k.metal2);
 rect(c,144,52,13,8,k.seat);rect(c,144,52,13,1,k.desk3);rect(c,145,60,1,14,k.metal);rect(c,155,60,1,14,k.metal);rect(c,143,72,15,2,k.seat);rect(c,143,72,15,1,k.desk3);rect(c,144,74,1,12,k.metal);rect(c,156,74,1,12,k.metal)}
// ขยับ: ม่านขาวไหวตามลม (หน้าต่างเปิดแง้ม) · นาฬิกาเหนือกระดานตามเวลาจริง · กลีบ/ใบ/หิมะตกนอกหน้าต่าง
function clLive(c,k,A){const se=season(A.ms);if(se!=='summer')fallIn(c,k,A,se,[3,7,26,40],se==='winter'?9:3,clBg);
 const w=A.P?Math.sin(A.ms/1300)*1.4+Math.sin(A.ms/530)*.5:0;for(let y=5;y<51;y++){const t=(y-5)/46,o=Math.round(w*t*t),wd=y<30?4+Math.round((30-y)/12):y<33?3:4+Math.round((y-33)/6),x=31+o-(y>=33?Math.round((y-33)/9):0);
  for(let i=0;i<wd;i++)dot(c,x+i,y,(i+(y>>2))%3?k.cur:k.cur2);dot(c,x+wd,y,k.cur2)}rect(c,30,4,8,2,k.frame2);rect(c,31,30,5,2,k.n4); // ม่านรวบข้างหน้าต่าง (ผูกตรงกลาง) ชายม่านไหวตามลม
 const d=A.d,cx=124,cy=7;blob(c,cx+.5,cy+.5,4.6,4.6,k.boardF2);blob(c,cx+.5,cy+.5,3.8,3.8,k.clk);[[cx,cy-3],[cx+3,cy],[cx,cy+3],[cx-3,cy]].forEach(([x,y])=>dot(c,x,y,k.boardF2));
 handAt(c,cx+.5,cy+.5,(d.getHours()%12+d.getMinutes()/60)/12*Math.PI*2,2,k.hand,1);handAt(c,cx+.5,cy+.5,d.getMinutes()/60*Math.PI*2,3.2,k.hand)}
const clTick=A=>A.d.getHours()*60+A.d.getMinutes()+'|'+(A.P?(A.ms/120|0):'');
return { GCOL, KCOL, CLCOL, CLSEA, clBg, clLive, clFg, clTick };
};
