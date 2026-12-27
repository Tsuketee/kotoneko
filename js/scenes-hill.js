// ชุดสีของศาลเจ้าและออนเซ็นบนเขา · js/scenes.js เรียก PixelScenesHill(kit) ตอน PixelScenes ทำงาน (ไฟล์นี้ต้องโหลดก่อน js/pixelcat.js)
const PixelScenesHill = k => {
const { SNOW } = k;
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
// ===== ออนเซ็นบนเขา (温泉): ภาพฉากอยู่ js/world-onsen.js · ชุดสีนี้ยังใช้ในหน้าอื่นผ่าน PixelCat.pal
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
return { JNCOL, JNSEA, ONSCOL, ONSSEA };
};
