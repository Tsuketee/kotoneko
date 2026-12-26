// ฉากพิกเซล 8 สถานที่ (ห้อง สวน คาเฟ่ สถานี ร้านสะดวกซื้อ ห้องเรียน ศาลเจ้า ออนเซ็น): สี ฤดู ชั้นภาพ และของที่ขยับ · แยกจาก js/pixelcat.js (ถอนวัชพืชข้อ 16)
// js/pixelcat.js เรียก PixelScenes(kit) ตอนโหลด (ไฟล์นี้ต้องโหลดก่อน) · kit = ตัวช่วยวาดและสถานะของ pixelcat.js · คืนฟังก์ชัน/สีของทุกฉากให้ SCENES ในไฟล์นั้น
// กติกาการวาดฉาก: docs/PET_PIXEL.md หัวข้อ "กติกาการออกแบบที่ test ตรวจไม่ได้"
const PixelScenes = k => {
const handAt=(c,cx,cy,a,len,col,w=0)=>{c.fillStyle=col;for(let t=0;t<=len;t+=.25)for(const o of w?[-.45,.45]:[0])c.fillRect(Math.floor(cx+Math.sin(a)*t+Math.cos(a)*o),Math.floor(cy-Math.cos(a)*t+Math.sin(a)*o),1,1)}; // w = เข็มหนา (ชั่วโมง)
// สีตามฤดูของแต่ละฉาก (ทับชุดสีหลัก · รุ่งเช้า/พลบค่ำใช้ชุดสว่างของฤดูแล้วทับด้วย TWI) · sn/sn2 = หิมะ/เงาหิมะ (มีเฉพาะหน้าหนาว)
const SNOW={light:{sn:'#fbfcfe',sn2:'#dbe4ee'},dark:{sn:'#c3cddc',sn2:'#8f9db2'}},
 GSEA={spring:{light:{mp0:'#d68ea6',mp2:'#e9a8bd',mp1:'#f5c4d3',mp3:'#fde3ec',grass:'#bde09a',grass2:'#a3cd7f',far:'#9cc4a2'},dark:{mp0:'#6b4253',mp2:'#875368',mp1:'#a36b82',mp3:'#bf8a9f'}},
  summer:{light:{mp0:'#4b7b43',mp2:'#62964d',mp1:'#82b55f',mp3:'#acd585',grass:'#a8d27f',grass2:'#8fbf6a',far:'#86b38f'},dark:{mp0:'#22371e',mp2:'#2e4828',mp1:'#3d5e33',mp3:'#527545'}},
  autumn:{light:{grass:'#c2cf8c',grass2:'#a9b974',far:'#aab88a'},dark:{grass:'#46563a',grass2:'#3b4a31',far:'#2b3529'}},
  winter:{light:{grass:'#d3d8c6',grass2:'#bcc3ab',far:'#a2b2a7',mtn:'#c3d2d0',snow:'#fbfcfe',...SNOW.light},dark:{grass:'#3a483d',grass2:'#323e35',far:'#25322e',snow:'#b3bfd0',...SNOW.dark}}},
 RSEA={spring:{light:{hill:'#bfe0c0'},dark:{}},summer:{light:{hill:'#a8d3b2'},dark:{hill:'#16253a'}},autumn:{light:{hill:'#d9d3a6'},dark:{hill:'#1f2638'}},
  winter:{light:{hill:'#eef3f7',roof:'#f7f9fc',...SNOW.light},dark:{hill:'#2f3a50',roof:'#535d72',...SNOW.dark}}},
 KSEA={winter:{light:{...SNOW.light},dark:{...SNOW.dark}}},
 TSEA={winter:{light:{btop:'#f7f9fc',...SNOW.light},dark:{btop:'#8d99ad',...SNOW.dark}}};
// ฉากแต่ละกลุ่มอยู่ js/scenes-home.js js/scenes-town.js js/scenes-hill.js · K = kit + ของส่วนกลางด้านบน
const K = { ...k, handAt, SNOW, GSEA, RSEA, KSEA, TSEA, mktOpen: ms => mktOpen(ms) };
const { roomBg, roomFg, roomLive, roomTick, roomLight, roomExt, GCOL, gardenFar, gardenMid, gardenBg, gardenLive, gardenFg, gardenFront, gardenTick, KCOL, cafeBg, cafeLive, cafeFg, cafeFront, cafeTick, CLCOL, CLSEA, clBg, clLive, clFg, clTick, birdAt, BIRD_ON, BIRD_T, sunSkew, bflyAt, shishiA, moonGlow } = PixelScenesHome(K);
const { MKCOL, mkBg, mkLive, mkFg, mkTick, TCOL, stationFar, stationMid, stationBack, stationBg, stationFg, stationFront, stationTick, KBCOL, KBSEA, kbBg, kbLive, kbFg, kbTick, trainX, TRAIN_T, TKYCOL, TKYSEA, tkyMid, tkyBg, tkyFg } = PixelScenesTown(K);
const { JNCOL, JNSEA, jnFar, jnMid, jnBg, jnLive, jnFg, jnFront, jnTick, ONSCOL, ONSSEA, onsFar, onsMid, onsBg, onsLive, onsFg, onsFront, onsTick } = PixelScenesHill(K);
const SEA = PixelScenesSeason(K); SEA.wide = PixelScenesWide(K, SEA); // ผืนต่อของฉากสูงและของตามฤดูในฉาก (js/scenes-season.js) · ผืนรอบฉาก iPad แนวนอน (js/scenes-wide.js)
return { SEA, MKCOL, mkBg, mkLive, mkFg, mkTick, RSEA, roomBg, roomFg, roomLive, roomTick, roomLight, roomExt, GCOL, GSEA, gardenFar, gardenMid, gardenBg, gardenLive, gardenFg, gardenFront, gardenTick, KCOL, KSEA, cafeBg, cafeLive, cafeFg, cafeFront, cafeTick, TCOL, TSEA, stationFar, stationMid, stationBack, stationBg, stationFg, stationFront, stationTick, KBCOL, KBSEA, kbBg, kbLive, kbFg, kbTick, CLCOL, CLSEA, clBg, clLive, clFg, clTick, JNCOL, JNSEA, jnFar, jnMid, jnBg, jnLive, jnFg, jnFront, jnTick, ONSCOL, ONSSEA, onsFar, onsMid, onsBg, onsLive, onsFg, onsFront, onsTick, birdAt, BIRD_ON, BIRD_T, trainX, TRAIN_T, sunSkew, bflyAt, shishiA, moonGlow, TKYCOL, TKYSEA, tkyMid, tkyBg, tkyFg };
};
