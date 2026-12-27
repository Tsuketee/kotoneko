// แมวพิกเซล (สัตว์เลี้ยงตัวแรก) · ไฟล์นี้คือต้นฉบับ (ร่างเก่าลบแล้ว ดู docs/PET_PIXEL.md หัวข้อ "ร่างเก่าที่ลบแล้ว") — เอนจินวาด + ตัวควบคุมฉากห้อง 160×90
// ห่อใน IIFE เพื่อไม่ให้ชื่อตัวแปรชนกับสคริปต์อื่น (classic script ใช้ global ร่วมกัน) · ส่งออกเฉพาะ window.PixelCat
// ใช้: PixelCat.mount(canvas, {coat, acc, place, fam, stage, trait, onTip}) · PixelCat.act('happy', 1800) · PixelCat.cue(...) · PixelCat.unmount()
(function(){
const W=48,H=48;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// ---------- รูปทรงแบบระยะห่าง (SDF) ทำให้ขอบโค้งมนและหลอมรวมกันนุ่มๆ ----------
const sdEll=(px,py,cx,cy,rx,ry)=>{const x=px-cx,y=py-cy,a=x/rx,b=y/ry,c=x/(rx*rx),d=y/(ry*ry),k0=Math.sqrt(a*a+b*b),k1=Math.sqrt(c*c+d*d);return k1<1e-6?-Math.min(rx,ry):k0*(k0-1)/k1};
const sdCap=(px,py,ax,ay,bx,by,ra,rb)=>{const pax=px-ax,pay=py-ay,bax=bx-ax,bay=by-ay,h=clamp((pax*bax+pay*bay)/(bax*bax+bay*bay||1),0,1),dx=pax-bax*h,dy=pay-bay*h;return Math.sqrt(dx*dx+dy*dy)-(ra+(rb-ra)*h)};
// สามเหลี่ยม a b c: ระยะถึงขอบที่ใกล้สุด (ในรูป = ลบ)
const sdTri=(px,py,a,b,c)=>{const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1],e0x=bx-ax,e0y=by-ay,e1x=cx-bx,e1y=cy-by,e2x=ax-cx,e2y=ay-cy,v0x=px-ax,v0y=py-ay,v1x=px-bx,v1y=py-by,v2x=px-cx,v2y=py-cy,
 h0=clamp((v0x*e0x+v0y*e0y)/(e0x*e0x+e0y*e0y),0,1),h1=clamp((v1x*e1x+v1y*e1y)/(e1x*e1x+e1y*e1y),0,1),h2=clamp((v2x*e2x+v2y*e2y)/(e2x*e2x+e2y*e2y),0,1),
 x0=v0x-e0x*h0,y0=v0y-e0y*h0,x1=v1x-e1x*h1,y1=v1y-e1y*h1,x2=v2x-e2x*h2,y2=v2y-e2y*h2,s=Math.sign(e0x*e2y-e0y*e2x),
 d=Math.min(x0*x0+y0*y0,x1*x1+y1*y1,x2*x2+y2*y2),w=Math.min(s*(v0x*e0y-v0y*e0x),s*(v1x*e1y-v1y*e1x),s*(v2x*e2y-v2y*e2x));return -Math.sqrt(d)*Math.sign(w)};
const smin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)};
const ear=(px,py,a,b,c,r=1.3)=>sdTri(px,py,a,b,c)-r;
function spline(P,n=8){const o=[];for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||P[i+1];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}}o.push(P[P.length-1]);return o}
// หางเรียว: เส้นโค้งเรียบ ความหนาค่อยๆ เล็กลงถึงปลาย ปลายหางสีครีม
function tail(ctrl,r0,r1,z,o={}){const pts=spline(ctrl,8),L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=L[L.length-1];
 // ค่าของแต่ละท่อนคำนวณครั้งเดียว · near = [ระยะถึงขอบ, ตำแหน่งตามความยาวหาง 0–1] ถามจุดเดิมซ้ำใช้คำตอบเดิม (อ่านแล้วใช้ทันที ไม่เก็บไว้)
 const n=pts.length-1,G=new Float64Array(n*9),nr=[0,0];for(let i=0;i<n;i++){const[ax,ay]=pts[i],[bx,by]=pts[i+1],ra=r0+(r1-r0)*L[i]/T,rb=r0+(r1-r0)*L[i+1]/T,bax=bx-ax,bay=by-ay;G.set([ax,ay,bax,bay,bax*bax+bay*bay||1,ra,rb-ra,L[i],L[i+1]-L[i]],i*9)}
 let nx=NaN,ny=NaN;const near=(x,y)=>{if(x===nx&&y===ny)return nr;let best=1e9,bu=0;for(let i=0;i<G.length;i+=9){const pax=x-G[i],pay=y-G[i+1],h=clamp((pax*G[i+2]+pay*G[i+3])/G[i+4],0,1),dx=pax-G[i+2]*h,dy=pay-G[i+3]*h,d=Math.sqrt(dx*dx+dy*dy)-(G[i+5]+G[i+6]*h);if(d<best){best=d;bu=(G[i+7]+G[i+8]*h)/T}}nx=x;ny=y;nr[0]=best;nr[1]=bu;return nr};
 return{z,R:r0+.4,sdf:(x,y)=>near(x,y)[0],mat:(x,y)=>{const u=near(x,y)[1];return u>(o.tip??.78)?P('tip'):P('tail',fr(u*6.5+.1)<.36)},contour:o.contour??((x,y)=>near(x,y)[1]<(o.base??.32)?false:SOFT),name:'tail'}}
// ---------- สี ----------
const RAMP={cream:['#fffbf5','#fff0de','#f4ddc4','#e7c6a6','#d4ab88'],belly:['#ffffff','#fff8f0','#f7e8d6','#ecd5bb','#d9b897'],orange:['#f8b983','#ee9c5e','#dd864c','#c66f3c','#a95a2e'],pink:['#fac6bf','#f5aaa3','#ec928b','#dc7c77','#c56a65']};
let INK,SOFT,SHADOW,DUST;const EYE='#3a2a22',BLUSH='#f6a39d',NOSE='#ec8b86',FX='#9d8069',HEART='#ef7d92';
// เส้นขอบ/เงาแยกตามโหมด: โหมดมืดใช้เส้นขอบสีอ่อน (คอนทราสต์ 8.2:1 บนพื้น #2b241f)
const THEMES={light:{INK:'#4f372b',SOFT:'#86604c',SHADOW:'rgba(90,58,38,.14)',DUST:'#dcc8b0'},dark:{INK:'#d8b898',SOFT:'#a98563',SHADOW:'rgba(0,0,0,.38)',DUST:'#6f5d4d'}};
const applyTheme=t=>{({INK,SOFT,SHADOW,DUST}=THEMES[t])};applyTheme('light');
// ---------- ลายขน: แต่ละแบบบอกว่า "ช่อง" ไหนของตัวใช้ชุดสีใด (อ้างอิงลายของแมวจริง) ----------
Object.assign(RAMP,{
 white:['#ffffff','#f9f6f2','#ece6df','#dad1c7','#c2b6aa'],
 black:['#625d6e','#4a4656','#3a3745','#2d2a36','#211f28'],
 fawn:['#fdf6ec','#f3e6d5','#e6d3bc','#d5bea2','#c0a587'],
 seal:['#8c7262','#745c4d','#604b3f','#4c3b32','#3b2e27'],
 tabby:['#fbbf86','#f3a462','#e58e4b','#cf793b','#b0622e'],
 tabbyS:['#d97a3c','#c4672e','#b05726','#974820','#7c3b1a'],
 silver:['#e8eaee','#d3d7de','#bcc1cb','#a4aab6','#8a909e'],
 silverS:['#7a8190','#656c7a','#545a67','#444955','#353944'],
 korat:['#c3cad6','#a8b1c0','#919bac','#7b8597','#656f82'],
 pinkD:['#d6a3a5','#c38e92','#ac7b80','#93686e','#7a565c']});
// ช่องที่มี: fur ขนหลัก, patch แต้มขวา, patchL แต้มซ้าย, earR/earL หูนอก, inner ในหูและฝ่าเท้า, mask หน้ากาก,
// under อกและท้อง, paw อุ้งเท้า, limb ขา (ท่านอนหงาย มือแตะแก้ม), tail หาง, tip ปลายหาง, stripe สีลายเสือ, eye สีตา, mouth เส้นปาก และ lid เส้นตาหลับ (บนขนเข้ม)
const COATS={
 cream:{name:'ครีมแต้มส้ม',fur:'cream',patch:'orange',earR:'orange',tail:'orange',tip:'cream',under:'belly',paw:'belly'},
 orange:{name:'ส้มลายเสือ',fur:'tabby',stripe:'tabbyS',under:'cream',paw:'cream'},
 silver:{name:'เทาลายเสือ',fur:'silver',stripe:'silverS',under:'white',paw:'white',eye:'#7fae5b'},
 white:{name:'ขาวล้วน',fur:'white',under:'white',paw:'white'},
 black:{name:'ดำล้วน',fur:'black',inner:'pinkD',eye:'#f2d55e',mouth:'#8f879f'},
 tuxedo:{name:'ขาวดำ',fur:'black',under:'white',paw:'white',mask:'white',maskShape:'muzzle',inner:'pinkD',eye:'#d5e36c',mouth:'#8f879f'},
 siamese:{name:'วิเชียรมาศ',fur:'fawn',ear:'seal',earRim:true,mask:'seal',maskShape:'point',paw:'seal',limb:'seal',tail:'seal',inner:'pinkD',eye:'#5aa2e6',mouth:'#2f221b',lid:'#2f221b'},
 calico:{name:'สามสี',fur:'white',patch:'orange',patchL:'black',earR:'orange',earL:'black',earRim:true,tail:'black',under:'white',paw:'white'},
 korat:{name:'สีสวาด',fur:'korat',inner:'pinkD',eye:'#93c96b'}};
let CO=COATS.cream;
const fr=v=>v-Math.floor(v);
// ช่อง → ชุดสี ตามลายขนปัจจุบัน (st = จุดนี้อยู่บนแถบลายเสือ ใช้ได้กับขนหลัก แต้ม และหาง)
const P=(slot,st)=>{if(st&&CO.stripe&&(slot==='fur'||slot==='patch'||slot==='patchL'||slot==='tail'))return CO.stripe;
 switch(slot){case'patch':return CO.patch||CO.fur;case'patchL':return CO.patchL||CO.fur;case'earR':return CO.earR||CO.ear||CO.fur;case'earL':return CO.earL||CO.ear||CO.fur;
 case'tail':return CO.tail||CO.fur;case'tip':return CO.tip||CO.tail||CO.fur;case'under':return CO.under||CO.fur;case'paw':return CO.paw||CO.under||CO.fur;
 case'limb':return CO.limb||CO.fur;case'inner':return CO.inner||'pink';default:return CO.fur}};
// ตาสีตามลาย (IRIS) และเส้นปาก (LIP) · เส้นหน้าเปลี่ยนเป็นสีอ่อนเองเมื่ออยู่บนขนสีเข้ม
const IRIS='iris',LIP='line',LINE_L='#ddd3e3';
const LUMC=new Map(),lumOf=h=>{const c=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]},lumHex=h=>{if(!h||h[0]!=='#')return 1;if(!LUMC.has(h))LUMC.set(h,lumOf(h));return LUMC.get(h)};
// ขอบแขน/อุ้งเท้าบนขนสีเข้ม (ดำ): ใช้ขั้นสว่างสุดของชุดสี ไม่ให้จมหายไปกับตัว
const darkRamp=r=>lumHex(RAMP[r][2])<.06;
let ACC='none',IDLE=null; // IDLE: ท่าย่อยชั่วครู่ (blink กะพริบ, twitch หูกระดิก, flick สะบัดหาง)
const L3=(()=>{const v=[-.5,-.72,.62],n=Math.hypot(...v);return v.map(a=>a/n)})();
// ---------- ตัววาด: เลือกชิ้นที่อยู่บนสุด ลงเงานูน เงาตกกระทบ เส้นขอบเลือกสี ----------
// ตารางภาพเป็นแถวเดียว 48×48 ช่อง · เพื่อนบ้านสี่ด้านเรียง ขวา ซ้าย ล่าง บน
const NPX=W*H,NB4=[1,-1,W,-W],NX=[1,-1,0,0],NY=[0,0,1,-1];
// ขนเป็นกระจุก: ฟันเลื่อยตามแนวตั้งฉากกับแสง ขอบเงาจึงเป็นปอยขน ไม่เป็นเส้นโค้งเรียบแบบพลาสติก (ยึดกับพิกัดของชิ้น ลายขนจึงไม่ไหลตอนขยับ)
const furN=(x,y)=>{const t=x*.82-y*.57,q=fr(t/4.5+.13*Math.floor((x*.57+y*.82)/3));return(q<.5?q*2:2-q*2)-.5};
const rgbHex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixHex=(a,b,k=.5)=>{const A=rgbHex(a),B=rgbHex(b);return'#'+A.map((v,i)=>Math.round(v*k+B[i]*(1-k)).toString(16).padStart(2,'0')).join('')};
const EDGE_M=Object.fromEntries(Object.values(THEMES).map(t=>[t.INK,mixHex(t.INK,t.SOFT)])),MIXC=new Map();
// ค่าที่พบบ่อยสุดใน q (n ตัวแรก) · last = เท่ากันเอาตัวหลังสุด ไม่ใส่ = ตัวแรก · คืน [ค่า, จำนวน]
const most=(q,n,last)=>{let v,c=0;for(let i=0;i<n;i++){let k=0;for(let j=0;j<n;j++)if(q[j]===q[i])k++;if(k>c||last&&k===c){v=q[i];c=k}}return[v,c]};
// เก็บรูปทรงของท่าขนนุ่ม: จุดแหว่ง/จุดยื่นเดี่ยว รูเล็กระหว่างหางกับตัว และจุดเดี่ยวที่โผล่ระหว่างชิ้นอื่น · ไม่ยุ่งกับของตกแต่ง (ac wh) · คืนตารางวัสดุต่อจุด
function tidy(parts,top){const hard=parts.map(p=>!!(p.ac||p.wh)),own=parts.map(p=>!p.ac&&!p.wh&&!p.wb),q=[],near=p=>{let n=0;for(const d of NB4)if(top[p+d]>=0)q[n++]=top[p+d];return n},inner=f=>{for(let y=1;y<H-1;y++)for(let p=y*W+1;p<y*W+W-1;p++)f(p)};
 inner(p=>{if(top[p]>=0)return;const n=near(p);if(n<3)return;for(let i=0;i<n;i++)if(hard[q[i]])return;top[p]=most(q,n,true)[0]});
 inner(p=>{if(top[p]>=0&&!hard[top[p]]&&near(p)<2)top[p]=-1});
 // หางแกว่งแตะเส้นแบ่งพิกเซลแค่ 1–2 จุด: ตัดปุ่มบนขอบตรงออก หางจึงเลื่อนทั้งแนว ไม่กระตุก
 const on=p=>top[p]>=0;for(const[d,e]of[[1,W],[-1,W],[W,1],[-W,1]])inner(p=>{if(!on(p)||parts[top[p]].name!=='tail'||on(p+d)||on(p-e)||on(p-2*e))return;const n=on(p+e)&&!on(p+e+d)?2:1;if(on(p+n*e)||on(p+(n+1)*e))return;for(let i=-2;i<n+2;i++)if(!on(p-d+i*e))return;for(let i=0;i<n;i++)top[p+i*e]=-1});
 const seen=new Uint8Array(NPX);for(let s=0;s<NPX;s++){if(top[s]>=0||seen[s])continue;const Q=[s],by=[];let open=false;seen[s]=1;
  for(let i=0;i<Q.length;i++){const x=Q[i]%W,y=(Q[i]-x)/W;for(let d=0;d<4;d++){const X=x+NX[d],Y=y+NY[d],p=Y*W+X;if(X<0||Y<0||X>=W||Y>=H)open=true;else if(top[p]>=0){if(!open&&Q.length<12)by.push(top[p])}else if(!seen[p]){seen[p]=1;Q.push(p)}}}
  if(!open&&Q.length<12&&!by.some(i=>hard[i])){const b=most(by,by.length)[0];for(const p of Q)top[p]=b}}
 const lone=(G,ok)=>inner(p=>{const v=G[p];if(v===null||v<0||!ok(p))return;let n=0;for(const d of NB4){const u=G[p+d];if(u===v)return;if(u!==null&&!(u<0))q[n++]=u}if(n<3)return;const[b,c]=most(q,n);if(c>1)G[p]=b});
 lone(top,p=>own[top[p]]&&top[p+1]>=0);
 const M=Array(NPX).fill(null);for(let p=0;p<NPX;p++){const i=top[p];if(i>=0)M[p]=rampAt(parts[i],p%W+.5,Math.floor(p/W)+.5)}
 lone(M,p=>own[top[p]]);return M}
const rampAt=(p,x,y)=>p.mat?p.mat(x,y):p.ramp||'cream';
function render(pose){
 const parts=pose.parts.slice().sort((a,b)=>a.z-b.z),soft=pose.soft,top=new Int16Array(NPX).fill(-1),out=Array(NPX).fill(null);
 for(let p=0,y=.5;y<H;y++)for(let x=.5;x<W;x++,p++)for(let i=parts.length-1;i>=0;i--)if(parts[i].sdf(x,y)<0){top[p]=i;break}
 const M=soft?tidy(parts,top):null;
 if(pose.shadow){const[cx,cy,rx,ry]=pose.shadow;for(let p=0;p<NPX;p++){const x=p%W,y=(p-x)/W,u=(x+.5-cx)/rx,v=(y+.5-cy)/ry;if(top[p]<0&&u*u+v*v<=1)out[p]=SHADOW}}
 // ระดับแสงเงาของแต่ละจุด 0 สว่างสุด – 3 · ความชันวัดที่กึ่งกลางขอบจุด จุดข้างกันของชิ้นเดียวกันใช้ค่าร่วมกัน
 const LV=new Int8Array(NPX).fill(-1),upI=new Int16Array(W).fill(-1),upD=new Float64Array(W);
 for(let y=0,p=0;y<H;y++){let lI=-1,lD=0;for(let x=0;x<W;x++,p++){const i=top[p];if(i<0){lI=upI[x]=-1;continue}
  const q=parts[i],cx=x+.5,cy=y+.5,d=q.sdf(cx,cy),r=q.sdf(cx+.5,cy),l=lI===i?lD:q.sdf(cx-.5,cy),b=q.sdf(cx,cy+.5),t=upI[x]===i?upD[x]:q.sdf(cx,cy-.5);lI=upI[x]=i;lD=r;upD[x]=b;
  let gx=r-l,gy=b-t;const gl=Math.sqrt(gx*gx+gy*gy)||1;gx/=gl;gy/=gl;
  const s=clamp(1+d/q.R,0,1),nz=Math.sqrt(1-s*s);let lum=gx*s*L3[0]+gy*s*L3[1]+nz*L3[2],lv;
  if(q.soft){lum+=.17*(q.at?furN(x-q.at[0],y-q.at[1]):furN(x,y));lv=lum>.955?0:lum>.44?1:lum>.12?2:3}
  else lv=lum>.9?0:lum>.56?1:lum>.22?2:3;
  if((y>0&&top[p-W]>i&&parts[top[p-W]].shade!==false)||(y>1&&top[p-2*W]>i&&parts[top[p-2*W]].cast!==false))lv++; // เงาจากชิ้นที่ทับอยู่ด้านบน
  if(pose.ground&&y>=pose.ground-1&&q.ground!==false)lv++; // เงาใกล้พื้น
  LV[p]=Math.min(3,lv+(q.dim||0))}} // dim = ชิ้นที่อยู่ไกล (ขาฝั่งไกลในท่ามุมข้าง) เข้มลงให้เห็นความลึก
 // ลบจุดเงาเดี่ยวที่ดูเป็นฝุ่น
 const cnt=[0,0,0,0];for(let pass=0;pass<2;pass++)for(let y=1;y<H-1;y++)for(let p=y*W+1;p<y*W+W-1;p++){const i=top[p];if(i<0)continue;let n=0,same=false;cnt.fill(0);for(const d of NB4)if(top[p+d]===i){n++;cnt[LV[p+d]]++;if(LV[p+d]===LV[p])same=true}
  if(n<3||same)continue;let b=0;for(let k=1;k<4;k++)if(cnt[k]>cnt[b])b=k;if(cnt[b]>=3||n===3&&cnt[b]>=2)LV[p]=b}
 for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){const i=top[p];if(i<0)continue;const q=parts[i],R=RAMP[M?M[p]:rampAt(q,x+.5,y+.5)];let edge=false;
  for(let d=0;d<4&&!edge;d++){if(d===3&&q.skipUp)break;const X=x+NX[d],Y=y+NY[d];if(X<0||Y<0||X>=W||Y>=H)continue;const j=top[p+NB4[d]];edge=j>=0&&parts[j].z<q.z}
  const c=edge?typeof q.contour==='function'?q.contour(x+.5,y+.5):q.contour:false;out[p]=c!==false?c||R[q.cIdx??4]:R[LV[p]]}
 // เส้นขอบรอบตัว: ด้านรับแสง (บน ซ้าย) อ่อน ด้านเงาเข้ม · ท่าขนนุ่ม: มุมที่รับแสงครึ่งหนึ่งใช้สีกลาง
 for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){if(top[p]>=0)continue;const lit=x<W-1&&top[p+1]>=0||y<H-1&&top[p+W]>=0,dark=x>0&&top[p-1]>=0||y>0&&top[p-W]>=0;if(lit||dark)out[p]=soft&&lit&&dark?EDGE_M[INK]:dark?INK:SOFT}
 if(soft){const o=out.slice(),ol=p=>top[p]<0&&o[p]&&o[p][0]==='#'; // มุมในของเส้นขอบ: ผสมสีเส้นเข้าไป 40% ขอบจึงดูโค้งนุ่ม
  for(let y=1;y<H-1;y++)for(let p=y*W+1;p<y*W+W-1;p++){if(top[p]<0||parts[top[p]].ac)continue;const h=ol(p-1)?o[p-1]:ol(p+1)?o[p+1]:null,v=h&&(ol(p-W)?o[p-W]:ol(p+W)?o[p+W]:null);
   if(v){const l=lumHex(h)>lumHex(v)?h:v,id=o[p]+l;if(!MIXC.has(id))MIXC.set(id,mixHex(o[p],l,.6));out[p]=MIXC.get(id)}}}
 const base=out.slice();
 for(const[u,v,c]of pose.decals||[]){const x=Math.round(u),y=Math.round(v);if(x<0||y<0||x>=W||y>=H)continue;const p=y*W+x,on=top[p]>=0,ac=on&&parts[top[p]].ac;if(soft&&ac&&(c===BLUSH||c===SHY))continue; // แก้มอยู่หลังกรอบแว่นและของที่ใส่
  const dk=on&&!ac&&lumHex(base[p])<.09; // ขนเข้ม: ตาเป็นเส้นสีอ่อน · บนของตกแต่ง (กรอบแว่น) ตาคงสีเดิม ไม่เป็นจุดสีอ่อน
  out[p]=c===IRIS?CO.eye||(dk?LINE_L:EYE):c===LIP?!on&&base[p]?base[p]:!ac&&lumHex(base[p])<.13?CO.mouth||LINE_L:'#6b4a3c':c===EYE&&dk?CO.lid||LINE_L:c}
 return Array.from({length:H},(_,y)=>out.slice(y*W,y*W+W))}
// ---------- หน้าตา ----------
const put=(a,x,y,pts,c)=>pts.forEach(([u,v])=>a.push([x+u,y+v,c]));
const blush=(a,x,y)=>put(a,x,y,[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],BLUSH);
const zz=(a,x,y,big)=>put(a,x,y,big?[[0,0],[1,0],[2,0],[3,0],[2,1],[1,2],[0,3],[1,3],[2,3],[3,3]]:[[0,0],[1,0],[2,0],[1,1],[0,2],[1,2],[2,2]],FX);
const heart=(a,x,y)=>put(a,x,y,[[1,0],[3,0],[0,1],[1,1],[2,1],[3,1],[4,1],[1,2],[2,2],[3,2],[2,3]],HEART);
RAMP.rice=['#ffffff','#fdfaf3','#f1ece0','#e2dccd','#cfc6b3'];RAMP.scarf=['#f28b82','#e2655d','#cc4d49','#b03d3d','#8f2f33'];RAMP.bow=['#b9d6f5','#97bfec','#78a5dc','#5c8bc4','#4572a8'];RAMP.book=['#8ccbc4','#6ab5ad','#4e9d96','#3b8780','#2d6e68'];
const sdBox=(px,py,cx,cy,hw,hh,r=1.2)=>{const qx=Math.abs(px-cx)-hw+r,qy=Math.abs(py-cy)-hh+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r};RAMP.nori=['#62735b','#4f5f49','#43513e','#374433','#2c3729'];
const TEAR='#8cc4ec',GOLD='#f0bb55',RED='#d9625c',SHY='#e7847f',TONGUE='#ff8aa0',TONGUE_D='#d85c78';
const sparkle=(a,x,y)=>put(a,x,y,[[0,-1],[-1,0],[0,0],[1,0],[0,1]],GOLD);
const HANG_X=27,HANG_Y=20; // จุดจับของท่าถูกหิ้ว
// ---------- กลับด้านซ้ายขวา ----------
// วาดในพิกัด "หันขวา" ชุดเดียว แล้วกลับรูปทรงเมื่อหันซ้าย แต่ "ช่องลายขน" เลือกตามข้างจริงของร่างกาย ลายที่ไม่สมมาตรจึงไม่สลับข้าง
// ในท่าหันหน้าตรง ช่อง earR/patch (ขวาจอ) คือข้างซ้ายของแมว ดังนั้น
//   หันขวา → ผู้ชมเห็นข้างขวาของแมว: หูใกล้ = earL แต้มใกล้ = patchL ส่วน earR/โบว์ อยู่หูฝั่งไกล
//   หันซ้าย → ผู้ชมเห็นข้างซ้ายของแมว: หูใกล้ = earR (แต้มส้มของลายครีม โบว์) แต้มใกล้ = patch
const flipPose=p=>({...p,parts:p.parts.map(q=>{const r={...q,sdf:(x,y)=>q.sdf(W-x,y)};if(q.mat)r.mat=(x,y)=>q.mat(W-x,y);if(typeof q.contour==='function')r.contour=(x,y)=>q.contour(W-x,y);return r}),
 decals:p.decals.map(([x,...r])=>[W-1-Math.round(x),...r]),shadow:p.shadow&&[W-p.shadow[0],...p.shadow.slice(1)]});
// สีเส้นขอบระหว่างชิ้น sl (อุ้งเท้า ขา) กับตัว: ขั้นเข้มสุดของสีที่เข้มกว่า · ขนดำบนขนดำใช้ขั้นสว่างสุด
const slotLine=sl=>{const a=P(sl),b=P('fur');if(darkRamp(a)&&darkRamp(b))return RAMP[a][0];return lumHex(RAMP[a][4])<lumHex(RAMP[b][4])?RAMP[a][4]:RAMP[b][4]},pawLine=()=>slotLine('paw');
// โบว์ตามแนวฐานหู (ใช้กับท่าที่หัวไม่หมุน): cx,cy กึ่งกลางฐานหู, ang มุมของฐานหู
const bowPart=(cx,cy,ang,z=3,k=1)=>{const ca=Math.cos(ang),sa=Math.sin(ang),wing=(u,v,o)=>{const X=u-cx-o*ca,Y=v-cy-o*sa;return sdEll(X*ca+Y*sa,-X*sa+Y*ca,0,0,2.5*k,1.8*k)};
 return{z,R:2.2,ground:false,ramp:'bow',contour:RAMP.bow[4],sdf:(x,y)=>Math.min(wing(x,y,-2.4*k),wing(x,y,2.4*k),sdEll(x,y,cx,cy,1.3*k,1.3*k))}};
// เครื่องราง お守り จากศาลเจ้า (js/shrine.js): เชือกเส้นเล็กตามแนวผ้าพันคอ + ถุงเครื่องรางห้อยกลางเส้น · สีตามแบบ · ใส่ช่องเดียวกับเครื่องประดับ (ทีละอย่าง)
const OMAC={'oma-gaku':['#e98a80','#d65f55','#c0392b','#a32e22','#7d2118'],'oma-ken':['#7fc4a0','#4fa47b','#2e7d5b','#23654a','#184a36'],'oma-kotsu':['#8fb2ea','#5f8fda','#2a5db0','#224c91','#183870'],'oma-en':['#fbc6d6','#f4a3bb','#e488a6','#c96a8a','#a24f6c']};
for(const k in OMAC)RAMP[k]=OMAC[k];RAMP.omacord=['#f3d27a','#e9bd4f','#d9a032','#b8821f','#8f6214'];
const omaP=(ax,ay,bx,by,k)=>{const mx=(ax+bx)/2,my=(ay+by)/2+3;return[{z:1.9,R:1.2,ground:false,sdf:(x,y)=>sdCap(x,y,ax,ay,bx,by,.8,.8),ramp:'omacord',contour:RAMP.omacord[4]},{z:1.96,R:1.4,ground:false,skipUp:true,sdf:(x,y)=>sdBox(x,y,mx,my,1.9,2.5,.9),ramp:k,contour:OMAC[k][4]}]};
// ---------- เครื่องประดับ 3 ช่อง หัว/คอ/ตัว (docs/PET_PIXEL.md "ของตกแต่งแมวใหม่") ----------
// acc = สตริงคั่นด้วย , ('straw,suzu,hanten') · แต่ละท่าส่งจุดยึดให้ accWear(acc,{H,N,B}):
//  H หัว: T(x,y) → [u,v] พิกัดหัวท่านั่งหันหน้า (กลางหัว 0,0 · หัวกว้าง 12.4 สูง 10 · ตา u ±5.5 v 2) · sc ขนาด · side = หัวหันข้าง (ตาอยู่ u 5.5)
//  N คอ: a b = แนวผ้าพันคอ (จุดยึดเดียวกับผ้าพันคอและเครื่องราง) · short = ไม่มีชายห้อย (ท่านอน)
//  B ตัว: S = ทรงตัว · top/bot = ขอบบน/ชายเสื้อ (ท่านั่งชายเสื้อจบเหนืออุ้งเท้า) · cx = กลางอก · view front|side|lie · pack = [x,y,w,h] กระเป๋า · cape = มุมผ้าคลุม (ท่าข้าง/นอน)
const accL=a=>String(a||'none').split(','),AH=(a,k)=>accL(a).includes(k),omaK=a=>accL(a).find(k=>OMAC[k]);
const r5=(a,b,c,d)=>[a,b,mixHex(b,c),c,d];
Object.assign(RAMP,{acstraw:r5('#f8e7ad','#ecc96c','#c99a3e','#7d5a22'),acred:r5('#f49384','#de5545','#b23a2c','#6e2016'),acredD:r5('#d9604f','#b23a2c','#8f2c20','#5a160e'),
 acwhite:r5('#ffffff','#f4efe6','#d9d0c2','#8a7f72'),acnavy:r5('#6f86b8','#3d5590','#2c3f6e','#1b2747'),acnavyL:r5('#b7c6e6','#8ea3d1','#7088bc','#1b2747'),
 acknit:r5('#f3a6a0','#e07a72','#bf5a53','#7a3330'),acknitD:r5('#e08880','#c96a62','#a84c46','#7a3330'),acpink:r5('#ffd6e0','#f7a8bd','#e07f9b','#9c4a62'),
 acyel:r5('#fff1a6','#f7d94c','#d9b02c','#8a6a12'),acyelD:r5('#f0d25a','#d9b02c','#b8901c','#8a6a12'),acgold:r5('#fff0a8','#f2c94c','#c99a22','#7d5a10'),
 acmaple:r5('#ffb26b','#f0742e','#c9501c','#7a2c0c'),acgreen:r5('#b7e08d','#7fbf55','#58963a','#2f5a1e'),acblue:r5('#a9cdf2','#6da4dd','#4a7fbd','#284b78'),
 acbrown:r5('#c99a6a','#a8743f','#83552a','#4a2e14'),acblack:r5('#6a6a72','#3e3e46','#2a2a30','#151519'),acsky:r5('#d7ecfb','#a9d3f0','#7fb2d9','#3f6c91'),
 acpurple:r5('#d3b8f0','#a786d6','#7f5fb0','#4a3470'),acframe:r5('#8a6248','#6b4630','#5a3a24','#3a2416')});
// ทรงหลายเหลี่ยม (ใบเมเปิล ผ้าคลุม)
const sdPoly=(px,py,P)=>{let d=Infinity,s=1;for(let i=0,j=P.length-1;i<P.length;j=i++){const[ax,ay]=P[j],[bx,by]=P[i],ex=bx-ax,ey=by-ay,wx=px-ax,wy=py-ay,h=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey||1),0,1);
 d=Math.min(d,Math.hypot(wx-ex*h,wy-ey*h));if((ay>py)!==(by>py)&&px<ax+(py-ay)*(bx-ax)/(by-ay))s=-s}return s*d};
// ชิ้นของ: ไม่ชนขอบภาพ (ถูกตัดเรียบที่ระยะ 1.6 px จากขอบ แทนการล้นกรอบ) · ไม่ทิ้งเงาลงชิ้นข้างล่าง 2 แถว (ชายเสื้อไม่ทำให้อุ้งเท้าเข้ม)
const EDGE=(f,x,y)=>Math.max(f,1.6-x,x-46.4,1.6-y,y-46.6);
const AP=(z,sdf,ramp,o={})=>({z,ac:1,R:o.R||2,ground:false,cast:o.cast??false,shade:o.shade,skipUp:o.skipUp,sdf:(x,y)=>EDGE(sdf(x,y),x,y),ramp,mat:o.mat,contour:o.contour!==undefined?o.contour:RAMP[ramp][4]});
// ของบนหัว: z ที่ส่งมา 3.1–3.3 ลดลง .95 → 2.15–2.35 อยู่เหนือหัว (z 2) แต่หลังอุ้งเท้า ขา และของที่ถือไว้หน้าหัว (z 2.4–2.7)
const HP=(H,z,f,ramp,o={})=>AP(z-.95,(x,y)=>{const[u,v]=H.T(x,y);return H.sc*f(u,v)},ramp,{...o,mat:o.mat&&((x,y)=>{const[u,v]=H.T(x,y);return o.mat(u,v)})});
const flower=(u,v,cx,cy,r)=>{let d=Infinity;for(let i=0;i<5;i++){const q=i/5*Math.PI*2-Math.PI/2;d=Math.min(d,sdEll(u,v,cx+Math.cos(q)*r*1.3,cy+Math.sin(q)*r*1.3,r,r))}return d};
const MAPLE=[[0,-4],[1.5,-1],[4,-2],[2.5,1],[3,3],[0,2],[-3,3],[-2.5,1],[-4,-2],[-1.5,-1]];
const WEAR_HEAD={
 straw:H=>{const c=H.side?-1.2:0,brim=(u,v)=>sdEll(u,v,c,-10.4,H.side?13.6:15,2.2),crown=(u,v)=>Math.max(sdEll(u,v,c,-13.6,7.6,4.4),v+10.4);
  return[HP(H,3.2,(u,v)=>Math.min(brim(u,v),crown(u,v)),'acstraw',{mat:(u,v)=>crown(u,v)<0&&v>-13.4&&v<-11.4?'acred':'acstraw'})]},
 knit:H=>{const c=H.side?-1:0,dome=(u,v)=>Math.max(sdEll(u,v,c,-10.2,13.6,7.4),v+7.6),rim=(u,v)=>sdBox(u,v,c,-7.8,14,1.9,1);
  return[HP(H,3.2,dome,'acknit',{mat:u=>fr((u-c)/3+.5)<.34?'acknitD':'acknit'}),HP(H,3.25,rim,'acwhite'),HP(H,3.3,(u,v)=>sdEll(u,v,c,-17.4,2.4,2.2),'acwhite')]},
 sakura:H=>{const P=H.side?[[-2.6,-9.4,1.2],[-6.2,-7.2,.95]]:[[7,-8.6,1.2],[10.6,-5.8,.95]];
  return[HP(H,3.2,(u,v)=>Math.min(...P.map(([x,y,r])=>flower(u,v,x,y,r))),'acpink',{R:1.4,mat:(u,v)=>P.some(([x,y,r])=>Math.hypot(u-x,v-y)<r*.7)?'acyel':'acpink'})]},
 momiji:H=>{const[cx,cy]=H.side?[-5.6,-8.4]:[-8,-8.6];return[HP(H,3.2,(u,v)=>sdPoly(u,v,MAPLE.map(([x,y])=>[cx+x*.95,cy+y*.95]))-.4,'acmaple',{R:1.6})]},
 kitsune:H=>{const[cx,cy]=H.side?[-7.6,-9.4]:[9.6,-10.6],face=(u,v)=>sdEll(u,v,cx,cy,4.8,4.4),ears=(u,v)=>Math.min(sdTri(u,v,[cx-4.4,cy-2],[cx-2.8,cy-7.2],[cx-.6,cy-3.6]),sdTri(u,v,[cx+.6,cy-3.6],[cx+2.8,cy-7.2],[cx+4.4,cy-2]));
  return[HP(H,3.2,(u,v)=>smin(face(u,v),ears(u,v)-.4,1),'acwhite',{R:3,mat:(u,v)=>{if(ears(u,v)<-.5)return'acred';if(Math.abs(v-cy+.6)<.7&&Math.abs(Math.abs(u-cx)-2.1)<1.2)return'acred';if(Math.hypot(u-cx,v-cy-2.6)<.8)return'acblack';return'acwhite'}})]},
 hachimaki:H=>{const band=(u,v)=>Math.max(sdEll(u,v,H.side?-.4:0,0,13,10.6),Math.abs(v+6.6)-1.5),tx=H.side?-12.6:-12.4;
  return[HP(H,3.2,band,'acwhite',{R:1.6,mat:(u,v)=>Math.hypot(u-(H.side?6:0),v+6.6)<1.7?'acred':'acwhite'}),HP(H,3.15,(u,v)=>Math.min(sdEll(u,v,tx+1,-6.5,1.9,1.5),sdCap(u,v,tx,-6.8,tx-4.2,-9.8,1,.8),sdCap(u,v,tx,-6.2,tx-3.8,-2.8,1,.8)),'acwhite',{R:1})]},
 megane:H=>{const L=H.side?[[...(H.eyes?H.eyes[0]:[5.5,1.8]),3]]:(H.eyes||[[-5.5,2],[5.5,2]]).map(([x,y,r=3.5])=>[x,y,r]),[[lx,ly,r],[rx,ry]=[]]=L,[tu,tv]=H.tem||[12]; // H.eyes = [กลางตา x, y, รัศมีเลนส์ (ไม่ใส่ = ขนาดปกติ)] ของหน้าท่านั้น (ท่าโชว์พุงตาห่างกว่าท่านั่ง · ท่าเงยมองบน ก้มสัปหงก ยืดตัว ตา/ปากเลื่อนจากที่เดิม)
  const f=(u,v)=>Math.min(...L.map(([x,y,r])=>Math.abs(Math.hypot(u-x,v-y)-r)-.55),H.side?sdCap(u,v,lx-3.1,ly-.6,lx-9.5,ly-2.2,.45,.45):Math.min(sdCap(u,v,lx+r,(ly+ry)/2-.6,rx-r,(ly+ry)/2-.6,.45,.45),sdCap(u,v,lx-r,ly-.8,-tu,tv??ly-2,.45,.45),sdCap(u,v,rx+r,ry-.8,tu,tv??ry-2,.45,.45)));
  return[HP(H,3.2,f,'acframe',{R:.8,shade:false,contour:false})]},
 hanakan:H=>{const C=['acpink','acyel','acwhite','acpink','acsky','acyel','acwhite','acpink'],F=C.map((_,i)=>H.side?[-9+i*2.2,-10.4+Math.abs(i-3.5)*.35]:[-10.5+i*3,-10.6+Math.abs(i-3.5)*.5]);
  const near=(u,v)=>{let b=0,d=Infinity;F.forEach(([x,y],i)=>{const e=Math.hypot(u-x,v-y);if(e<d){d=e;b=i}});return b};
  return[HP(H,3.1,(u,v)=>Math.min(...F.slice(0,-1).map(([x,y],i)=>sdEll(u,v,(x+F[i+1][0])/2,(y+F[i+1][1])/2+1,1.2,.8))),'acgreen',{R:1}),
   HP(H,3.2,(u,v)=>Math.min(...F.map(([x,y])=>sdEll(u,v,x,y,1.6,1.5))),'acpink',{R:1.4,mat:(u,v)=>{const i=near(u,v);return Math.hypot(u-F[i][0],v-F[i][1])<.6?'acyel':C[i]}})]}};
const WEAR_NECK={
 suzu:N=>{const[m,a,b]=[N.m,N.a,N.b];return[AP(1.92,(x,y)=>sdCap(x,y,...a,...b,.95,.95),'acred',{R:1}),AP(1.97,(x,y)=>sdEll(x,y,m[0],m[1]+2.4,2.1,2.1),'acgold',{R:1.8,skipUp:true,mat:(x,y)=>y>m[1]+2.9&&Math.abs(x-m[0])<.7?'acbrown':'acgold'})]},
 tag:N=>{const[m,a,b]=[N.m,N.a,N.b],cy=m[1]+2.8;return[AP(1.92,(x,y)=>sdCap(x,y,...a,...b,.9,.9),'acbrown',{R:1}),AP(1.97,(x,y)=>Math.min(sdEll(x,y,m[0]-.6,cy,2.5,1.4),sdTri(x,y,[m[0]+1.4,cy],[m[0]+3.6,cy-1.6],[m[0]+3.6,cy+1.6])),'acgold',{R:1.4,skipUp:true})]},
 yodare:N=>{const[m,a,b]=[N.m,N.a,N.b],d=N.short?4.4:7;return[AP(1.9,(x,y)=>sdTri(x,y,[a[0]+.4,a[1]-.4],[b[0]-.4,b[1]-.4],[m[0],m[1]+d])-1,'acred',{R:3,skipUp:true}),AP(1.94,(x,y)=>sdCap(x,y,...a,...b,.8,.8),'acwhite',{R:1})]},
 bowtie:N=>{const[mx,my]=N.m;return[AP(1.97,(x,y)=>Math.min(sdTri(x,y,[mx,my+.6],[mx-5.2,my-2.4],[mx-5.2,my+3.6])-.5,sdTri(x,y,[mx,my+.6],[mx+5.2,my+3.6],[mx+5.2,my-2.4])-.5,sdEll(x,y,mx,my+.6,1.4,1.6)),'acnavy',{R:2,skipUp:true,mat:(x,y)=>Math.hypot(x-mx+3.4,y-my+.2)<.7||Math.hypot(x-mx-3.4,y-my-1.4)<.7?'acwhite':'acnavy'})]},
 muffler:N=>{const[a,b]=[N.a,N.b],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=(x,y)=>((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/L;
  const P=[AP(1.9,(x,y)=>sdCap(x,y,...a,...b,2.5,2.5),'acred',{R:2.4,mat:(x,y)=>fr(t(x,y)/3.4)<.3?'acwhite':'acred'})];
  if(!N.short){const e=[b[0]-2.2,b[1]+1],f=[b[0]-1.2,Math.min(b[1]+8.4,41.4)];P.push(AP(1.95,(x,y)=>sdCap(x,y,...e,...f,1.9,1.6),'acred',{R:2,skipUp:true,mat:(x,y)=>y>f[1]+.6?(fr(x/1.6)<.5?'acred':'acwhite'):fr((y-e[1])/3)<.34?'acwhite':'acred'}))}return P},
 tenugui:N=>{const[m,a,b]=[N.m,N.a,N.b],d=N.short?3.6:5.4;return[AP(1.9,(x,y)=>sdTri(x,y,[a[0]+.2,a[1]-.6],[b[0]-.2,b[1]-.6],[m[0],m[1]+d])-.9,'acblue',{R:2.6,skipUp:true,mat:(x,y)=>fr(x/2.6+(Math.floor(y/2)%2)*.5)<.3&&fr(y/2)<.5?'acwhite':'acblue'}),
  AP(1.96,(x,y)=>sdEll(x,y,b[0]+.4,b[1]+.2,1.7,1.3),'acblue',{R:1.4})]}};
// เสื้อ: ทรงเดียวกับตัวแมว (ไม่ยื่นนอกทรง) ตัดที่ชายเสื้อ · ขาหน้า หาง หัว อยู่ทับเสื้อ · ลายตามระยะจากกลางอก
const garb=(B,mat)=>AP(1.42,(x,y)=>Math.max(B.S(x,y),y-B.bot,B.top-y),'acnavy',{R:6,mat,cast:true});
const collar=(B,x,y,w)=>Math.abs(Math.abs(x-B.cx)-Math.max(1.3,4.6-(y-B.top)*.5))<w;
const WEAR_BODY={
 hanten:B=>[garb(B,(x,y)=>collar(B,x,y,1.1)?'acblack':fr(x/4)<.25&&fr(y/3)<.34?'acnavyL':'acnavy')],
 yukata:B=>[garb(B,(x,y)=>y>B.bot-4.4&&y<B.bot-1.6?'acyel':collar(B,x,y,.7)?'acwhite':collar(B,x,y,1.4)?'acnavy':fr(x/6+y/11)<.13&&fr(y/5)<.34?'acpurple':'acsky')],
 rain:B=>[garb(B,(x,y)=>Math.abs(x-B.cx)<.6?'acyelD':Math.abs(x-B.cx-1.8)<.6&&fr(y/3)<.34&&y<B.bot-1?'acwhite':'acyel'),AP(1.45,(x,y)=>Math.max(sdEll(x,y,B.cx,B.top+.6,7.4,2.2),B.S(x,y)-.6),'acyel',{R:2})],
 happi:B=>[garb(B,(x,y)=>{const d=Math.abs(x-B.cx);if(y>B.bot-1.2)return fr(x/2)<.5?'acwhite':'acred';if(Math.abs(d-5.4)<1.1)return'acwhite';const e=Math.hypot(x-B.cx+9,y-B.top-5);return e<.8?'acred':e<1.9?'acwhite':'acred'})],
 randoseru:B=>{const[px,py,w,h]=B.pack,box=(x,y)=>sdBox(x,y,px,py,w/2,h/2,1.6),mat=(x,y)=>y<py-h/2+2.6?'acredD':Math.abs(x-px)<1.4&&Math.abs(y-py-1)<1.1?'acgold':'acred';
  if(B.view==='front')return[AP(-.8,box,'acred',{R:3,mat}),...[-5.6,5.6].map(o=>AP(1.45,(x,y)=>Math.max(sdCap(x,y,B.cx+o,B.top-.6,B.cx+o*1.04,B.top+9,1.1,1.1),B.S(x,y)),'acred',{R:1,mat:(x,y)=>Math.abs(y-B.top-6.4)<.6?'acgold':'acred'}))];
  return[AP(1.45,box,'acred',{R:3,mat})]},
 mant:B=>{const P=B.view==='front'&&!B.cape?(()=>{const[a,b]=[B.a,B.b];const y1=Math.min(a[1]+13.6,B.bot+1.8);return[[a[0]-1,a[1]-.6],[b[0]+1,b[1]-.6],[b[0]+6,y1],[a[0]-6,y1]]})():B.cape;
  const cape=AP(B.view==='front'?-1.2:1.45,(x,y)=>sdPoly(x,y,P)-.4,'acred',{R:4,mat:x=>fr((x-B.cx)/4.4)<.16?'acredD':'acred'});
  if(B.view!=='front')return[cape];const[a,b]=[B.a,B.b],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  return[cape,AP(1.93,(x,y)=>sdCap(x,y,...a,...b,.6,.6),'acred',{R:1}),AP(1.97,(x,y)=>sdEll(x,y,m[0],m[1]+.4,1.6,1.4),'acgold',{R:1.4})]}};
function accWear(acc,{H,N,B}){const out=[];if(N)N.m=[(N.a[0]+N.b[0])/2,(N.a[1]+N.b[1])/2];
 for(const k of accL(acc)){if(H&&WEAR_HEAD[k])out.push(...WEAR_HEAD[k](H).map(q=>({...q,wh:1})));else if(N&&WEAR_NECK[k])out.push(...WEAR_NECK[k](N));else if(B&&WEAR_BODY[k])out.push(...WEAR_BODY[k](B).map(q=>({...q,wb:1})))}return out}
// ---------- ท่าทางของแมว ----------
// POSES[ท่า](เฟรม) → รูปทรง { parts, decals, shadow, ground } ที่ render วาด · DUR[ท่า] = ms ต่อเฟรม · LU = ลำดับความก้าวหน้าของท่าที่มีเฟรมค้างนิ่ง (ใช้ข้ามเฟรมซ้ำตอนถูกแตะ)
// ท่านอนและลุก (lie… up…) ท่าก่อนเริ่มทำ (…In) เบรก กลับตัว = เฟรมระหว่างทาง ตัวควบคุมต่อให้เองทุกครั้งที่เปลี่ยนท่า (route)
const POSES={},DUR={},LU={};
{
const TAU=Math.PI*2,wave=t=>Math.sin(TAU*t),lerp=(a,b,k)=>a+(b-a)*k,ez=q=>.5-.5*Math.cos(Math.PI*clamp(q,0,1));
// เส้นเวลา [[t, ค่า], …] เร่งต้นผ่อนปลายระหว่างจุด (ค่าเป็นตัวเลขหรืออาเรย์)
const key=(t,K)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++){const[a,u]=K[i-1],[b,v]=K[i];if(t<=b){const e=ez((t-a)/(b-a||1));return Array.isArray(u)?u.map((q,j)=>lerp(q,v[j],e)):lerp(u,v,e)}}return K[K.length-1][1]};
// หาง = ท่อนยาวเท่ากันต่อกัน มุมของแต่ละท่อนสะบัดเป็นคลื่น ปลายตามหลังโคน (ความยาวหางคงที่ทุกเฟรม)
// deg = มุมของแต่ละท่อน (0 ขวา -90 ขึ้น) · seg = ความยาวท่อน · A = องศาที่สะบัดของแต่ละท่อน · lag = หน่วงต่อท่อน
function tailPts(x,y,deg,seg,A,t,lag=.09){const P=[[x,y]];deg.forEach((d,i)=>{const a=(d+(Array.isArray(A)?A[i]:A*i/(deg.length-1))*Math.sin(TAU*(t-lag*i)))*Math.PI/180;x+=Math.cos(a)*seg;y+=Math.sin(a)*seg;P.push([x,y])});return P.map(fitP)}
// กันหางหลุดกรอบภาพ: เข้าใกล้ขอบแล้วโค้งเลียบขอบ ไม่ถูกตัด
const soft=(v,a,b)=>v<=a?v:a+(b-a)*(1-Math.exp(-(v-a)/(b-a))),fitP=([x,y])=>[x>24?soft(x,41.5,45.2):-soft(-x,-6.5,-2.8),soft(y,42.4,44.9)];
const smax=(a,b,k)=>-smin(-a,-b,k);
// หางฟู: กลางหางหนากว่าโคน ปลายมน
const TR0=2.15,TR1=1.75;
function tailF(pts,z,o={}){const q=tail(pts,o.r0??TR0,o.r1??TR1,z,o);return{...q,soft:1,at:[Math.round(pts[0][0]),Math.round(pts[0][1])],cast:o.cast,shade:o.shade,...(darkRamp(P('tail'))?{contour:RAMP[P('tail')][0]}:{})}} // หางเข้มพาดบนตัวเข้ม: เส้นขอบเป็นสีขนที่อ่อนกว่า ไม่ใช่เส้นน้ำตาล
// ---------- หัวหน้าตรง ----------
// พิกัดหัว (0,0) = กลางหัว · หัวกว้าง 26 สูง 20 หน้าผากนูน แก้มป่องกว่าโคนหู
const EAR={up:[[[-10.5,-5.6],[-9.5,-13.4],[-3.6,-9]],[[-9.2,-6.8],[-8.5,-11.2],[-5.3,-8.7]]],   // ตั้งสบาย
 fw:[[[-9.4,-6.4],[-8.6,-14.2],[-3,-9.2]],[[-8,-7.6],[-7.6,-12],[-4.6,-9]]],                       // ตั้งใจฟัง: หันมาหน้า ชิดกันและสูงขึ้น
 air:[[[-11.4,-2.8],[-15.6,-5.8],[-5.4,-9.6]],[[-10.6,-3.9],[-13.6,-5.6],[-7.2,-8.6]]],                    // ลู่ออกข้าง (หูเครื่องบิน)
 dn:[[[-11.6,.2],[-16.4,-.2],[-6.6,-6.8]],[[-11.6,-1.2],[-14.8,-.9],[-9.4,-5.2]]],                      // ตกลงเฉียงข้างแก้ม
 bk:[[[-11,-4.4],[-13.4,-9.6],[-5.6,-9.2]],[[-10.2,-5.6],[-12,-9],[-8,-8.6]]]};                    // เอนไปหลัง
// d: -1 ตั้งใจฟัง · 0 ตั้งสบาย · 1 ลู่ออกข้าง · 2 ตกลงเฉียง (เสียใจ)
function earF(d,right){const A=d>1?EAR.air:EAR.up,B=d>1?EAR.dn:d<0?EAR.fw:EAR.air,k=d>1?Math.min(1,d-1):Math.min(1,Math.abs(d)),w=d>0&&d<=1?Math.sin(Math.PI*k):0,m=(P,Q)=>P.map((p,i)=>[(right?-1:1)*(lerp(p[0],Q[i][0],k)-(i===1?w*1.1:0)),lerp(p[1],Q[i][1],k)-(i===1?w*1.9:0)]); // ลู่ออกข้าง: ปลายหูหมุนเป็นส่วนโค้งรอบโคน ความยาวหูไม่หด
 return{o:m(A[0],B[0]),i:m(A[1],B[1])}}
const ER_=1.2,skullF=(u,v,pf=0)=>smin(sdEll(u,v,0,0,12.2,9.8),sdEll(u,v,0,3,13+pf,7+pf*.4),3);
// วัสดุหัว (u,v = พิกัดหัว): ในหู → หูนอก → หน้ากาก → ลายเสือ (ตัว M บนหน้าผาก ขีดแก้ม) → แต้ม → ปากขาวของลายที่ท้องขาว → ขนหลัก
// c = กึ่งกลางหน้า (จมูกอยู่คอลัมน์ขวาของกลางหัว และเลื่อนตามการหัน)
function headMatF(u,v,E,c=.5){
 if(sdTri(u,v,...E.L.i)<0||sdTri(u,v,...E.R.i)<0)return P('inner');
 const sk=skullF(u,v),rim=1.35;
 if(u>0&&sdTri(u,v,...E.R.o)<rim&&sk>-2)return P('earR');if(u<0&&sdTri(u,v,...E.L.o)<rim&&sk>-2)return P('earL');
 if(CO.mask&&!FACELESS){if(CO.maskShape==='point'?sdEll(u,v,c,3.2,8.7,6.2)<0:sdEll(u,v,c,6.9,5.4,2.9)<0||v>-5.4&&v<6&&Math.abs(u-c)<lerp(.5,1.9,(v+5.4)/9))return CO.mask}
 if(CO.stripe){const a=Math.abs(u);if((v<-3.8&&v>-9&&(a<.6||Math.abs(a-3)<.7&&v<-4.6))||(a>9&&(Math.abs(v-1.6)<.55||Math.abs(v-4)<.55)))return CO.stripe}
 if(sdEll(u,v,6.2,-6.6,5.8,4)<0)return P('patch');if(sdEll(u,v,-6.2,-6.6,5.8,4)<0)return P('patchL');
 if(CO.muz&&sdEll(u,v,0,5.6,5.4,3.4)<0)return CO.muz;
 return CO.fur}
// o: x y กลางหัว (ปัดเป็นพิกเซลเต็ม หัวขยับทั้งก้อน หน้าไม่ลอยจากหัว) · th เอียง · sc ย่อ · earL earR · lx หันมองข้าง (px) · pf แก้มป่อง · z
function headF(o={}){const sc=o.sc||1,x0=Math.round(o.x??24),y0=Math.round(o.y??23),th=Math.abs(o.th||0)<.045?0:Math.round(o.th/.05)*.05,c=Math.cos(th),s=Math.sin(th),lx=(o.lx||0)+(IDLE==='lookL'?-.9:IDLE==='lookR'?.9:0),tw=k=>IDLE==='twitch'+k?.62:IDLE==='twitch'+k+'2'?.3:IDLE==='look'+k?-.35:0;
 const E={L:earF((o.earL??o.ear??0)+tw('L'),false),R:earF((o.earR??o.ear??0)+tw('R'),true)};
 if(IDLE&&IDLE.startsWith('twitch'))for(const S_ of['L','R'])for(const g of['o','i'])E[S_][g]=E[S_][g].map(([u,v])=>[clamp(u,(2.7-x0)/sc,(45.3-x0)/sc),v]); // หัวอยู่ใกล้ขอบภาพ: หูที่กระดิกไม่ล้นกรอบ
 if(lx){const k=lx/3;for(const[S_,q]of[['L',1-Math.max(0,-k)*.22],['R',1-Math.max(0,k)*.22]])for(const g of['o','i'])E[S_][g]=E[S_][g].map(([u,v])=>[u*q-lx*.45,v])} // หันหน้า: หูข้างไกลแคบลงและเลื่อนสวนทาง
 const T=(x,y)=>{const X=(x-x0)/sc,Y=(y-y0)/sc;return[X*c+Y*s,-X*s+Y*c]},A=(dx,dy)=>[x0+sc*(dx*c-dy*s),y0+sc*(dx*s+dy*c)];
 const part={z:o.z??2,R:6*sc,soft:1,name:'head',at:[Math.round(x0),Math.round(y0)],sdf:(x,y)=>{const[u,v]=T(x,y);return sc*smin(skullF(u,v,o.pf),Math.min(sdTri(u,v,...E.L.o)-ER_,sdTri(u,v,...E.R.o)-ER_),.9)},mat:(x,y)=>headMatF(...T(x,y),E,.5+lx*1.1)};
 return{part,T,A,sc,th,lx,x:x0,y:y0,E}}
// ---------- หน้า: วางรูปตั้งตรงเสมอที่จุดยึดบนหัว หัวเอียงแล้วตาไม่บิดเป็นขั้นบันได ----------
let FACELESS=false;const noFace=fn=>{FACELESS=true;try{return fn()}finally{FACELESS=false}}; // คว่ำหน้าอยู่: ไม่เห็นหน้ากากกับแถบหน้าผาก
const stamp=(a,[x,y],w,h,pts,c)=>{const X=Math.round(x-w/2+.001),Y=Math.round(y-h/2+.001),g=X+'_'+Y+'_'+w;for(const q of pts)a.push([X+q[0],Y+q[1],q[2]||c,g])};
const box=(w,h)=>Array.from({length:w*h},(_,i)=>[i%w,i/w|0]);
const EYES={open:[2,4,box(2,4),IRIS],low:[2,3,box(2,3),IRIS],sm:[2,2,box(2,2),IRIS],ln2:[4,1,[[0,0],[1,0],[2,0],[3,0]],EYE],shut:[4,2,[[0,0],[1,1],[2,1],[3,0]],EYE],happy:[4,2,[[0,1],[1,0],[2,0],[3,1]],EYE],line:[4,1,[[0,0],[1,0],[2,0],[3,0]],EYE],
 half:[4,2,[[0,0,EYE],[1,0,EYE],[2,0,EYE],[3,0,EYE],[1,1],[2,1]],IRIS],lid:[4,3,[[0,0,EYE],[1,0,EYE],[2,0,EYE],[3,0,EYE],[1,1],[2,1],[1,2],[2,2]],IRIS],
 big:[4,4,[[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]],IRIS],
 sl:[4,2,[[0,0],[1,0],[2,1],[3,1]],EYE],sq:[3,5,[[0,0],[1,1],[2,2],[1,3],[0,4]],EYE]}; // sl = หลับแน่น เส้นเฉียงลงหาจมูก (หน้าหาว) · sq = > < · เป็นรูปของข้างซ้าย ข้างขวากลับด้านเอง
// ปากกว้างเป็นเลขคี่ทุกแบบ กึ่งกลางตรงกับจมูก 1 จุด · ค่าที่สี่ = เลื่อนลงกี่แถวจากใต้จมูก
const MOUTH={w:[5,2,[[0,0],[2,0],[4,0],[1,1],[3,1]],1],dot:[1,1,[[0,0]],1],flat:[3,1,[[0,0],[1,0],[2,0]],1],sad:[5,2,[[0,1],[1,0],[2,0],[3,0],[4,1]],1],smile:[3,2,[[0,0],[1,1],[2,0]],1],
 o:[3,3,[[1,0],[0,1],[2,1],[1,2],[1,1,RED]],0],chat:[3,2,[[0,0],[1,0],[2,0],[1,1,RED]],1],
 joy:[5,4,[[0,0],[1,0],[2,0],[3,0],[4,0],[0,1],[1,1,RED],[2,1,RED],[3,1,RED],[4,1],[1,2],[2,2,TONGUE],[3,2],[2,3]],0],
 lick:[3,1,[[0,0],[1,0],[2,0]],0],
 y1:[3,3,[[1,0,EYE],[0,1,EYE],[1,1,RED],[2,1,EYE],[1,2,EYE]],0],y2:[5,3,[[1,0,EYE],[2,0,EYE],[3,0,EYE],[0,1,EYE],[1,1,RED],[2,1,RED],[3,1,RED],[4,1,EYE],[1,2,EYE],[2,2,EYE],[3,2,EYE]],0],
 y3:[5,4,[[1,0,EYE],[2,0,EYE],[3,0,EYE],[0,1,EYE],[1,1,RED],[2,1,RED],[3,1,RED],[4,1,EYE],[0,2,EYE],[1,2,TONGUE],[2,2,TONGUE],[3,2,TONGUE],[4,2,EYE],[1,3,EYE],[2,3,EYE],[3,3,EYE]],0]};
const DY={eye:3,nose:4,mouth:6,blush:6,ex:5,bx:10.5};
const mirror=(w,pts)=>pts.map(([x,y,...c])=>[w-1-x,y,...c]);
// H0.lens = กลางตาทั้งสองข้างในพิกัดหัว ไว้วางเลนส์แว่น ไม่ขยับตามการเหลือบ (ท่าที่มองค้างทางเดียวเลื่อนด้วย f.lens)
// f: e ตา (หรือ [ซ้าย, ขวา]) · m ปาก · look [dx, dy] เหลือบ · ey ตาเลื่อนลง · nose false = ไม่วาด · bl แก้ม 1 ปกติ 2 แดงมาก 0 ไม่มี · hide 'L'/'R' ข้างที่ถูกบัง
// กึ่งกลางหน้า = คอลัมน์ H.x (จมูก 1 จุด) ตาสองข้างห่างจมูกเท่ากันเสมอ · เอียงหัวน้อยกว่า .17 เรเดียน: หน้าเป็นก้อนเดียวตั้งตรง เลื่อนทีละพิกเซลเต็มตามหัว
function faceF(a,H0,f={}){const lev=Math.abs(H0.th)<.17||f.level,H=lev?{...H0,A:(dx,dy)=>[H0.x+H0.sc*dx,H0.y+H0.sc*dy]}:H0,lx=H.lx,[g0,gy]=f.look||[0,0],gx=g0+(IDLE==='lookL'?-1:IDLE==='lookR'?1:0),e=Array.isArray(f.e)?f.e:[f.e||'open',f.e||'open'];let[eL,eR]=e;
 if(IDLE==='blink'||IDLE==='blinkH'){const q=k=>['open','low','big'].includes(k)?(IDLE==='blink'?'line':'sm'):k;eL=q(eL);eR=q(eR)}
 const at=(X,Y,pts,c,g)=>{for(const q of pts)a.push([X+q[0],Y+q[1],q[2]||c,g])},mid=(dx,dy)=>H.A(dx+.5,dy+.5).map(v=>Math.floor(v+.001)); // พิกเซลที่จุดนั้นตกอยู่
 const low={low:.5,sm:.8,ln2:1,half:.5,lid:.5,shut:.5,happy:-.5,line:1,sl:-.5}; // เปลือกตาปิดลงมาที่ครึ่งล่างของตา
 const eye=(k,s)=>{if(!k)return;const G=EYES[k],[w,h]=G,P2=s<0?G[2]:k==='sq'||k==='sl'?mirror(w,G[2]):G[2],mv=['open','low','big'].includes(k),y=DY.eye+(f.ey||0)+(low[k]||0)+(mv?gy:0),d=Math.round(DY.ex*H.sc+w/2),sh=Math.round(H.sc*lx+(mv?gx:0));
  if(lev){const C=H.x+sh;at(s<0?C-d:C+d-w+1,Math.round(H.y+H.sc*y-h/2+.001),P2,G[3],'e'+s)}else{const[X,Y]=H.A(s*DY.ex+.5+lx+(mv?gx:0),y);at(Math.round(X-w/2+.001),Math.round(Y-h/2+.001),P2,G[3],'e'+s)}};
 H0.lens=e.map((k,i)=>{const s=i*2-1,[w,h]=EYES[k]||EYES.open,H4=Math.max(4,h),y=DY.eye+(f.ey||0),d=Math.round(DY.ex*H.sc+w/2),C=H.x+Math.round(H.sc*lx),[X,Y]=lev?[s<0?C-d:C+d-w+1,Math.round(H.y+H.sc*y-H4/2+.001)]:H.A(s*DY.ex+.5+lx,y).map((v,j)=>Math.round(v-(j?H4:w)/2+.001)),[u,v]=H0.T(X+w/2,Y+H4/2),[gu,gv]=f.lens||[0,0];return[u+gu,v+gv,h>4?3.8:3.5]});
 if(f.hide!=='L')eye(eL,-1);if(f.hide!=='R')eye(eR,1);
 const nx=lx*1.25,my=f.my||0,[NX,NY]=mid(nx,DY.nose+my);if(f.nose!==false)at(NX,NY,[[0,0]],NOSE,'n');
 if(f.m!=='none'){const g=MOUTH[f.m||'w'];at(NX-(g[0]-1)/2,NY+1+g[3],g[2],LIP,'m')}
 if(f.bl!==0)for(const s of[-1,1]){if(f.hide===(s<0?'L':'R')&&f.hideBl!==false)continue;const p=H.A(s*DY.bx+lx*.6,DY.blush+(f.bly||0));const b=[];if(f.bl===2){stamp(b,p,4,2,box(4,2),BLUSH);stamp(b,p,4,2,[[0,1],[1,0],[2,1],[3,0]],SHY)}else stamp(b,p,3,2,box(3,2),BLUSH);const v=b.filter(([x,y])=>H0.part.sdf(x+.5,y+.5)<0);if(v.length>b.length*.6)a.push(...v)}} // แก้มข้างไกลตอนหันข้าง: พ้นขอบหัวเกือบหมดก็ไม่วาด
// ลงทะเบียนท่า k: dur = ms ต่อเฟรม · fn(t, เฟรม, จำนวนเฟรม) → รูปทรง
const def=(k,dur,fn)=>{DUR[k]=dur;const n=dur.length;POSES[k]=f=>fn((((f%n)+n)%n)/n,((f%n)+n)%n,n)};
const EVEN=(n,ms)=>Array(n).fill(ms),breath=(t,ph=0)=>ez(1-Math.abs(((t+ph)%1)*2-1)); // หายใจเข้าแล้วออก 0→1→0
// จุดของหน้าที่มีชิ้นอื่นบังอยู่ (z สูงกว่าหัว) ไม่วาด
// ตา ปาก แก้ม ที่ถูกบังเกินครึ่งหายไปทั้งอัน ไม่เหลือเศษจุด
const veil=(face,parts,z=2.06)=>{const Q=parts.filter(q=>q.z>z);if(!Q.length)return face;const see=face.filter(([x,y])=>!Q.some(q=>q.sdf(Math.round(x)+.5,Math.round(y)+.5)<0)),n=(L,g)=>L.filter(q=>q[3]===g).length;return see.filter(q=>q[3]===undefined||n(see,q[3])>=n(face,q[3])*.55)};
// ---------- ท่านั่งหันหน้า ----------
// o: t รอบหายใจ (ไม่ใส่ = 0) · br หายใจ 0–1 · dy ลอยจากพื้น · sq ย่อตัว · hy hx หัวเลื่อน · th เอียง · ear earL earR · lx หันมอง · f หน้า · tail ค่าหาง หรือ null · legs ท่าขาหน้า · eyes ที่วางเลนส์แว่นเมื่อไม่อยู่ตรงตา · fx เอฟเฟกต์
// สีเส้นอ่อนในตัว: ใช้ขั้นเข้มของขนนั้นเอง ไม่ใช้เส้นดำ
const inEdge=()=>darkRamp(P('fur'))?RAMP[P('fur')][0]:RAMP[P('fur')][3];
// ลายข้างตัวของแมวลายเสือ: ขีดโค้งสั้น 3 ขีดแต่ละข้าง ไม่ใช่แถบขวางทั้งตัว
const sideSt=(x,y,cx,y0)=>{const a=Math.abs(x-cx);return a>6.2&&fr((y-y0-a*.35)/3.4)<.34};
// ลายสะโพกของแมวลายเสือ: เส้นโค้งซ้อนกันเฉพาะด้านก้นกับด้านบน (bk 1 ก้นอยู่ขวา -1 อยู่ซ้าย)
const shP=(x,y,s)=>sdEll(x,y,24+s*8.6,32.4,4.8,4.3)<0; // แต้มไหล่ท่านั่ง (s 1 ขวาจอ -1 ซ้ายจอ)
const hauSt=(x,y,cx,cy,bk)=>{const r=Math.hypot((x-cx)/1.1,y-cy);return r>2.4&&fr((r+.4)/2.9)<.33&&(x-cx)*bk+(cy-y)*.7>.6};
function toes(a,x,y,n=2){const c=darkRamp(P('paw'))?RAMP[P('paw')][1]:RAMP[P('paw')][3];for(let i=0;i<n;i++)a.push([Math.round(x-1.6+i*2.2),Math.round(y),c])}
const dressed=()=>accL(ACC).some(k=>WEAR_BODY[k]); // ใส่เสื้ออยู่: ท่อนบนของขาหน้าอยู่ใต้เสื้อ
function sitF(o={}){
 const by=o.dy||0,sq=o.sq||0,br=o.br||0,a=[],hq=Math.round((o.hy||0)+by+sq*2+(o.hb??(br>.55?-1:0))),H=headF({x:24+(o.hx||0),y:23+hq,th:o.th,ear:o.ear,earL:o.earL,earR:o.earR,lx:o.lx,pf:o.pf});
 const air=Math.min(1,Math.max(0,-by/2)),bS=(x,y)=>smax(smin(sdEll(x,y,24,37.8+by+sq*.8,11.9+br*.35+sq*1.3,7.2-sq*.9),sdEll(x,y,24+(o.hx||0)*.4,31+by-br*.5+sq*1.6,7.4+br*.7,6.6),3.4),y-(43.2+by+air*.6),.8+air*4.4); // ลอยอยู่ = ก้นมน ไม่แบนเหมือนวางบนพื้น
 const body={z:0,R:7.4,soft:1,at:[24,Math.round(36+by)],name:'body',sdf:bS,mat:(x,y)=>{const st=sideSt(x,y,24,30+by);return shP(x,y-by,1)?P('patch',st):shP(x,y-by,-1)?P('patchL',st):P('fur',st)}};
 // สะโพก: เห็นเป็นเงานูนกับเส้นต้นขาด้านในข้างขาหน้า ไม่มีแถบขวางตัว
 const hip=s=>{const cx=24+s*(9+sq*.6),cy=39+by;return{z:1,R:5.6,soft:1,at:[Math.round(cx),Math.round(cy)],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,cx,cy,5.3,5.2),bS(x,y)+.5),mat:(x,y)=>P(shP(x,y-by,s)?s>0?'patch':'patchL':'fur',fr((Math.hypot((x-cx)/1.1,y-cy)+.4)/2.6)<.34&&(x-cx)*s>-1.5),contour:(x,y)=>(cx-x)*s>1.4&&y>cy-3.6?inEdge():false}};
 const hfoot=s=>({z:1.1,R:2,soft:1,ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,24+s*(10.2+sq-air*3.4),42+by+air*.8,2.9-air*.3,1.7+air*.5),y-(43.2+by+air*2)),mat:()=>P('paw'),contour:(x,y)=>y<41.4+by+air*2?inEdge():false});
 // แผงอก: ขอบล่างเป็นปอยขน
 const bib=(x,y)=>Math.max(sdEll(x,y,24+(o.hx||0)*.3,31.6+by-br*.4,6.5+br*.3,6.4+[0,1.1,.2,1.1][((Math.floor(x+.5)%4)+4)%4]*.8),bS(x,y)+.6);
 const chest={z:1.2,R:6.5,soft:1,at:[24,Math.round(33+by)],ground:false,contour:false,cast:false,shade:false,sdf:bib,mat:()=>P('under')};
 const parts=[body,hip(-1),hip(1),chest,H.part],legs=o.legs||'sit';
 const cut=dressed()?39.6+by:-9,fore=(cx,z,lf=0,dx=0)=>({z,R:3.1,soft:1,at:[Math.round(cx),40],ground:false,skipUp:true,cast:false,shade:false,name:'fore',sdf:(x,y)=>Math.max(cut-lf-y,smin(smin(sdEll(x,y,cx+dx,39.4+by-lf,2.7,4),sdEll(x,y,cx+dx*.4,35.8+by-lf*.5,2.1,2.8),1.4),sdEll(x,y,cx+dx,41.6+by-lf,3.05,2.35),1)),mat:()=>P('paw'),contour:(x,y)=>y>40+by-lf?pawLine():y>36.6+by-lf&&Math.abs(x-cx-dx)>1.6?inEdge():false});
 if(legs==='sit'||legs==='knead'){const[l0,l1]=o.lift||[0,0];parts.push(hfoot(-1),hfoot(1),fore(21,1.5,l0,o.fdx||0),fore(27,1.55,l1,-(o.fdx||0)));if(!l0)toes(a,21,42+by);if(!l1)toes(a,27,42+by)}
 else if(legs==='feet'){parts.push(hfoot(-1),hfoot(1))}
 const face=[];faceF(face,H,o.f);
 if(o.more)o.more(parts,a,H,by,bS);
 a.push(...veil(face,parts)); // จุดของหน้าไม่ทะลุแขน อุ้งเท้า หรือของที่อยู่หน้าหัว
 if(o.tail!==null){const T=o.tail||tailSit(o.t||0,o.wag??1),front=o.tailFront;if(IDLE==='flick'&&!front){const Q=T.pts||T,n=Q.length;Q[n-1]=fitP([Q[n-1][0]+2.6,Q[n-1][1]-1.2]);Q[n-2]=fitP([Q[n-2][0]+1.2,Q[n-2][1]-.6])}parts.push(tailF(Array.isArray(T)?T.map(p=>[p[0],p[1]+by]):T.pts.map(p=>[p[0],p[1]+by]),front?3:-.5,{tip:.8,base:front?.1:.3,...(T.o||{})}))}
 if(o.fx)o.fx(a,by,H);
 const sy=H.y+10.4,hx=H.x,sb=32.9+by,nA=[hx-8.4,sy],nB=[hx+8.4,sy];
 wearF(parts,H,{a:nA,b:nB,cover:o.cover},{S:bS,top:sb-1.4,bot:40.7+by,cx:24,view:'front',a:nA,b:nB,pack:[24,sb+1.4,28,10]},{eyes:o.eyes,tem:o.tem});
 const up=Math.max(0,-by);return{soft:1,parts,decals:a,shadow:[24,44.4,15-up*1.1,2.4-up*.15],ground:up?0:44}}
// หางท่านั่ง: วางเลียบพื้นแล้วม้วนขึ้นข้างตัว ปลายงอเข้า แกว่งเป็นคลื่นช้าๆ
const tailSit=(t,k=1)=>tailPts(34.4,41,[0,-16,-54,-80,-94,-122],3.75,[0,1*k,3*k,6*k,10*k,17*k],t,.07);
// แขนยกขึ้นหน้าตัว: หัวไหล่ → อุ้งเท้ากลม เป็นชิ้นเดียว
const armF=(x0,y0,x1,y1,z,o={})=>{const Pw=(x,y)=>sdEll(x,y,x1,y1,o.pr?o.pr[0]:2.9,o.pr?o.pr[1]:2.7),A=(x,y)=>sdCap(x,y,x0,y0,x1,y1,o.r0??2.8,o.r1??2.3);return{z,R:2.9,soft:1,name:'arm',at:[Math.round(x1),Math.round(y1)],ground:false,cast:!!o.cast,shade:!!o.shade,sdf:(x,y)=>smin(A(x,y),Pw(x,y),1.2),mat:(x,y)=>Pw(x,y)<.4?P('paw'):P('limb'),contour:(x,y)=>o.from!=null&&y>o.from?false:o.edge&&y<o.edge?(darkRamp(P('limb'))?RAMP[P('limb')][0]:SOFT):Pw(x,y)<.6?pawLine():inEdge()}}; // edge = เหนือเส้นนี้แขนพาดหน้า ใช้เส้นขอบชัดเหมือนขาที่ยก
// ของที่ใส่: ผ้าพันคอ เครื่องราง โบว์ และของตกแต่ง 26 ชิ้น วางตามหัว/คอ/ตัวของท่านั้น
function wearF(parts,H,N,B,o={}){const acc=ACC;if(acc==='none')return;const{a:nA,b:nB}=N;
 if(omaK(acc))parts.push(...omaP(...nA,...nB,omaK(acc)));
 if(AH(acc,'scarf')){parts.push({z:1.9,R:2.4,ground:false,sdf:(x,y)=>sdCap(x,y,nA[0]-.2,nA[1],nB[0]+.2,nB[1],2.5,2.5),ramp:'scarf',contour:RAMP.scarf[4]});if(!N.cover&&!N.short){const[x0,y0,x1,y1]=N.end||[nB[0]-2.8,nB[1]+1.2,nB[0]-.8,nB[1]+6.6];parts.push({z:1.95,R:2,ground:false,skipUp:true,sdf:(x,y)=>sdCap(x,y,x0,y0,x1,y1,1.9,1.5),ramp:'scarf',contour:RAMP.scarf[4]})}}
 if(AH(acc,'bow')&&!o.noBow){const bp=o.bow?bowPart(...o.bow):bowPart(7,-6.6,.62);parts.push(o.bow?bp:{...bp,sdf:(x,y)=>H.sc*bp.sdf(...H.T(x,y))})}
 parts.push(...accWear(acc,{H:o.H||{T:H.T,sc:H.sc,eyes:o.eyes||H.lens,tem:o.tem},N:{...N,a:nA,b:nB},B}))}
// ท่าหันซ้ายวาดเป็นหันขวาแล้วกลับด้าน: สร้างของตกแต่งในพิกัดจอก่อน แล้วกลับด้านรอไว้ ของจึงอยู่หูข้างเดิมของตัว
function wearFlip(parts,H,N,B){const m=x=>48-x,L=[],h={...H,x:m(H.x),T:(x,y)=>{const[u,v]=H.T(m(x),y);return[-u,v]}},n={...N,a:[m(N.b[0]),N.b[1]],b:[m(N.a[0]),N.a[1]],end:[m(N.end[0]),N.end[1],m(N.end[2]),N.end[3]]};
 wearF(L,h,n,{...B,S:(x,y)=>B.S(m(x),y),cx:m(B.cx),a:n.a,b:n.b,pack:[m(B.pack[0]),...B.pack.slice(1)]},{eyes:H.lens.map(([u,v,r])=>[-u,v,r]).reverse()});
 parts.push(...L.map(q=>({...q,sdf:(x,y)=>q.sdf(m(x),y),...(q.mat?{mat:(x,y)=>q.mat(m(x),y)}:{}),...(typeof q.contour==='function'?{contour:(x,y)=>q.contour(m(x),y)}:{})})))}
// ---------- มุมข้าง (วาดหันขวา แล้วกลับรูปทรงเมื่อหันซ้าย สีเลือกตามข้างจริงของตัว ลายจึงไม่สลับข้าง) ----------
// หัวด้านข้าง: กะโหลกกลม แก้มหนาด้านล่าง ปากยื่นเลยหน้าผาก มีร่องสันจมูก · pt = ก้ม(+)/เงย(-) เรเดียน
const skullS=(u,v)=>smin(smin(sdEll(u,v,-.4,0,10.9,9.8),sdEll(u,v,-1.2,3,11.3,6.9),3),sdEll(u,v,8.4,4.3,3.5,2.9),1.8);
const EARN={up:[[-6,-7.6],[-4.2,-15.4],[2.4,-9]],bk:[[-8.8,-5.8],[-11,-12],[-1,-9.6]],fw:[[-4.4,-8.2],[-1,-15.6],[4,-8.6]]},EARG={up:[[3,-8.8],[6.6,-14.2],[7.4,-6.6]],bk:[[.4,-9.4],[1.6,-13],[7,-6.8]],fw:[[3.8,-8.4],[8,-13.4],[7.8,-6.4]]};
const mix3=(A,B,k)=>A.map((p,i)=>[lerp(p[0],B[i][0],k),lerp(p[1],B[i][1],k)]);
const EYES_S={open:[2,4,box(2,4),IRIS],low:[2,3,box(2,3),IRIS],sm:[2,2,box(2,2),IRIS],line:[3,1,[[0,0],[1,0],[2,0]],EYE],shut:[4,2,[[0,0],[1,1],[2,1],[3,0]],EYE],happy:[4,2,[[0,1],[1,0],[2,0],[3,1]],EYE],big:[3,4,box(3,4),IRIS],sq:[3,3,[[2,0],[1,0],[0,1],[1,2],[2,2]],EYE],lid:[3,3,[[0,0,EYE],[1,0,EYE],[2,0,EYE],[0,1],[1,1],[0,2],[1,2]],IRIS]};
function headS(o={}){const x0=Math.round(o.x*2)/2,y0=o.y,sc=o.sc||1,pt=o.pt||0,c=Math.cos(pt),s=Math.sin(pt),N=o.N,F=o.F,tw=k=>IDLE==='twitch'+k?.8:IDLE==='twitch'+k+'2'?.4:0,e=o.ear||0,kn=Math.min(1,Math.abs(e)+tw(N)),kf=Math.min(1,Math.abs(e)+tw(F));
 const NE=mix3(EARN.up,e<0&&!tw(N)?EARN.fw:EARN.bk,kn),FE=mix3(EARG.up,e<0&&!tw(F)?EARG.fw:EARG.bk,kf),cen=(P,k)=>{const m=[(P[0][0]+P[1][0]+P[2][0])/3,(P[0][1]+P[1][1]+P[2][1])/3];return P.map(p=>[lerp(p[0],m[0],k),lerp(p[1],m[1],k)])},NI=cen(NE,.42).map(p=>[p[0]+1,p[1]+.2]);
 const T=(x,y)=>{const X=(x-x0)/sc,Y=(y-y0)/sc;return[X*c+Y*s,-X*s+Y*c]},A=(dx,dy)=>[x0+sc*(dx*c-dy*s),y0+sc*(dx*s+dy*c)],nP=N==='L'?'patchL':'patch';
 const head={z:o.z??2,R:6*sc,soft:1,name:'headSide',at:[Math.round(x0),Math.round(y0)],sdf:(x,y)=>{const[u,v]=T(x,y);return sc*smin(skullS(u,v),sdTri(u,v,...NE)-ER_,.9)},
  mat:(x,y)=>{const[u,v]=T(x,y);if(sdTri(u,v,...NI)<.2)return P('inner');const sk=skullS(u,v);if(sdTri(u,v,...NE)<1.35&&sk>-2)return P('ear'+N);
   if(CO.mask){const m=CO.maskShape==='point'?sdEll(u,v,7,2.8,6.8,6):Math.min(sdEll(u,v,10.2,6.4,3.8,3),sdEll(u,v,11,.4,2.4,5.6));if(m<0)return CO.mask}
   if(CO.stripe){if((v<-3.4&&v>-9&&[1.6,4.4].some(d=>Math.abs(u-d+(v+6)*.12)<.6))||(u<-3&&u>-10.6&&[1.4,3.9].some(d=>Math.abs(v-d-(u+7)*.1)<.55)))return CO.stripe}
   if(sdEll(u,v,-2.6,-6.4,6,4)<0)return P(nP);if(CO.muz&&sdEll(u,v,9.4,6,5,3)<0)return CO.muz;return CO.fur}};
 const far={z:(o.z??2)-.2,R:3,soft:1,at:[Math.round(x0),Math.round(y0)],dim:1,ground:false,name:'earFar',sdf:(x,y)=>{const[u,v]=T(x,y);return sc*Math.max(sdTri(u,v,...FE)-1,v+5.6)},mat:()=>P('ear'+F)};
 return{part:head,far,T,A,sc,x:x0,y:y0,N,F,NE,FE}}
const DS={eye:[5.4,3.4],nose:[11.3,3.5],mouth:[9.4,5.6],blush:[1.4,6.4]};
function faceS(a,H,f={}){let e=f.e||'open';if((IDLE==='blink'||IDLE==='blinkH')&&['open','low','big'].includes(e))e=IDLE==='blink'?'line':'sm';const[gx,gy]=f.look||[0,0],low={low:.5,sm:.8,line:1,shut:.5,happy:-.5,lid:.5,sq:0},g=EYES_S[e],mv=['open','low','big'].includes(e);
 {const[x,y]=H.A(DS.eye[0],DS.eye[1]+(f.ey||0));const[u,v]=H.T(Math.round(x-g[0]/2+.001)+g[0]/2,Math.round(y-2+.001)+2),[gu,gv]=f.lens||[0,0];H.lens=[u+gu,v+gv]} // กลางตา ไว้วางเลนส์แว่น
 stamp(a,H.A(DS.eye[0]+(mv?gx:0),DS.eye[1]+(mv?gy:0)+(low[e]||0)+(f.ey||0)),g[0],g[1],g[2],g[3]);
 stamp(a,H.A(DS.nose[0]+.5,DS.nose[1]),1,1,[[0,0]],NOSE);
 if(f.m!=='none'){const M=f.m||'w',q=M==='w'?[3,2,[[2,0],[1,1],[0,1]]]:M==='o'?[2,2,[[0,0],[1,0],[0,1],[1,1]]]:M==='open'?[3,3,[[0,0],[1,0],[2,0],[0,1],[1,1,RED],[2,1,RED],[1,2]]]:M==='flat'?[3,1,[[0,0],[1,0],[2,0]]]:[2,1,[[0,0],[1,0]]];stamp(a,H.A(DS.mouth[0]+(M==='dot'?.6:0),DS.mouth[1]+(q[1]-2)/2),q[0],q[1],q[2],LIP)}
 if(f.bl!==0)stamp(a,H.A(...DS.blush),3,2,box(3,2),BLUSH);}
// ขา: โคน (sx,sy) → เท้า (px,py) · bend พับข้อเท้าตอนยกให้เห็นอุ้งเท้าชมพู · hock = ข้อเท้าหลังงอไปข้างหลังแบบขาแมว
function legF(sx,sy,g,z,o={}){const[dx,lift,bend=0]=g,gy=o.gy??41.7,px=sx+dx+(o.ox??.4)-bend*1.1,py=gy-lift-bend*.4,th=bend*1.25,c=Math.cos(th),s=Math.sin(th),r=o.r??2.5;
 const Pw=(x,y)=>{const X=x-px,Y=y-py;return[X*c+Y*s,-X*s+Y*c]},pd=(x,y)=>{const[u,v]=Pw(x,y);return sdEll(u,v,.2,0,o.pr?.[0]??3,o.pr?.[1]??2.3)},ax=px-.4+bend*.9,ay=py-1.2,kx=(sx+ax)/2-(o.hock||0),ky=(sy+ay)/2+(o.hock?.6:0);
 const L=(x,y)=>o.hock?smin(sdCap(x,y,sx,sy,kx,ky,o.r0??3.2,r),sdCap(x,y,kx,ky,ax,ay,r,r-.3),1.2):sdCap(x,y,sx,sy,ax,ay,o.r0??2.7,r-.1);
 return{z,R:3,soft:1,at:[Math.round(px),Math.round(py)],dim:o.dim,ground:false,skipUp:true,shade:false,cast:false,name:'leg',px,py,sdf:(x,y)=>smin(L(x,y),pd(x,y),1.1),mat:(x,y)=>pd(x,y)<.35?(bend>.35&&Pw(x,y)[1]>.9?P('inner'):P('paw')):P('limb'),contour:(x,y)=>y>(o.from??39.4)-lift*.5?(pd(x,y)<.6?pawLine():inEdge()):false}}
// ตัวด้านข้าง = สะโพก + เอว + อก หลอมกัน · e ยืด(+)/หดงอหลัง(-) · by ลอย · cr หมอบ · bw โค้งคำนับ · sn ดมพื้น
// o: dir t(รอบ) G ขา4ข้าง[หน้าใกล้ หน้าไกล หลังใกล้ หลังไกล] tail(tb,ty)→จุดหาง head{dx,dy,pt,ear} f หน้า hip/chest เลื่อน [x,y] · br หายใจ
function sideF(o){const dir=o.dir||1,N=dir>0?'L':'R',F=dir>0?'R':'L',nP=dir>0?'patchL':'patch',by=o.by||0,e=o.e||0,arch=o.arch||0,br=o.br||0,h=o.head||{},a=[];
 const hp=[15.2-e*.9+(o.hip?.[0]||0),33.6+by+(o.hip?.[1]||0)],ch=[29+e*.7+(o.chest?.[0]||0),33+by+(o.chest?.[1]||0)],md=[(hp[0]+ch[0])/2,(hp[1]+ch[1])/2+.4-arch];
 const fl=o.floor??40.6,bS=(x,y)=>smax(smin(smin(sdEll(x,y,hp[0],hp[1],8-e*.2,7.1-Math.max(0,e)*.4),sdEll(x,y,md[0],md[1],9+e*.7,6.3-Math.max(0,e)*.5+br*.35),4),sdEll(x,y,ch[0],ch[1],7,6.9),4),y-Math.min(43,fl+by+(o.sag||0)),1.4);
 const hx=32.6+e*.6+(h.dx||0),hy=23+Math.round((h.dy||0)+(o.hb||0)),H=headS({x:hx,y:hy,pt:h.pt,ear:h.ear,N,F,z:h.z});
 const flank=(x,y)=>sdEll(x,y,hp[0]+4.4,hp[1]-4.2,6.4,4.2)<0,neck=(x,y)=>sdCap(x,y,ch[0]-.4,ch[1]-2,hx-3.4,hy+4.6,5.8,6),all=(x,y)=>smin(bS(x,y),neck(x,y),3);
 const body={z:0,R:7.2,soft:1,at:[Math.round(md[0]),Math.round(md[1])],name:'body',sdf:all,mat:(x,y)=>{if(sdEll(x,y,md[0]+1,fl+by+.6,10.5,2.7)<0||sdEll(x,y,ch[0]+4.2,ch[1]+2.8,3.8,5.4)<0)return P('under');const st=x<ch[0]+1&&y<fl-1.4+by&&fr((x-md[0])/4.1+(y-md[1])*.03+.3)<.32;return flank(x,y)?P(nP,st):P('fur',st)}};
 const hau={z:1,R:5.6,soft:1,at:[Math.round(hp[0]),Math.round(hp[1])],ground:false,contour:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,hp[0]+.8,hp[1]+1.6,6.2,5.8),bS(x,y)+.5),mat:(x,y)=>{const st=hauSt(x,y,hp[0]+.8,hp[1]+1.6,-1);return flank(x,y)?P(nP,st):P('fur',st)}};
 const G=o.G||[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],gy=o.gy??41.7,lo=o.leg||[{},{},{},{}],sy1=Math.min(ch[1]+3.4,gy-1.8),sy2=Math.min(hp[1]+3.4,gy-1.8),legs=[legF(ch[0]+1.4,sy1,G[0],lo[0].z??1.5,{gy,...lo[0]}),legF(ch[0]-1.8,sy1,G[1],-1,{gy,dim:1,...lo[1]}),legF(hp[0]+.8,sy2,G[2],1.45,{gy,hock:1.1,...lo[2]}),legF(hp[0]-2.2,sy2,G[3],-1,{gy,dim:1,hock:1.1,...lo[3]})];
 const tb=hp[0]-5.6,ty=hp[1]-2.6,tp=o.tail(tb,ty),tl=tailF(IDLE==='flick'?tp.map((p,i)=>i>=tp.length-2?[p[0]+(i-tp.length+3)*1.3,p[1]-.8]:p):tp,-.5,{tip:.8,base:.2,...(o.tailO||{})}),parts=[body,hau,H.part,H.far,...legs,tl,...(o.extra||[])],face=[];
 faceS(face,H,o.f);a.push(...veil(face,parts,(h.z??2)+.06));if(o.fx)o.fx(a,H,legs);
 const sn=o.sn||0,nA=[hx-11-sn*2.4,hy+7-sn*9.4],nB=[hx-1.6-sn*10.6,hy+11.2-sn*3.4];
 const low=clamp((nA[1]-hp[1])/4,0,1); // หัวต่ำกว่าสะโพก (หมอบ ยืดตัว): ผ้าคลุมยังคลุมหลัง
 wearF(parts,H,{a:nA,b:nB,end:o.fly?[nA[0]+1,nA[1]+1.4,nA[0]-3.6-o.fly*1.6,nA[1]+3.6-o.fly*1.6]:[nA[0]+2.6,nA[1]+2,nA[0]+.8,nA[1]+6.4]},{S:bS,top:0,bot:39.2+by,cx:ch[0]+5,view:'side',pack:[hp[0]+2.6-arch*.4,hp[1]-6.8-arch*.6,11,8],cape:[[nA[0]-1.6,Math.min(nA[1]-1.6,hp[1]-4.4)],[nB[0]-.6-low*4,Math.min(nB[1]+1,41.4)],[hp[0]-5.4,38+by],[hp[0]-6.4,hp[1]-4]]},
  {H:{T:(x,y)=>{const[u,v]=H.T(x,y);return[u-.8,v+.2]},sc:H.sc,side:1,eyes:[[H.lens[0]-.8,H.lens[1]-.4,3.8]]},bow:N==='R'?[hx-5.6,hy-7.2,-.36]:[hx+6.6,hy-9.2,.95,1.85,.85]});
 const up=Math.max(0,-by),pose={soft:1,parts,decals:a,shadow:[23.4,44.4,16-up*1.2,2.4-up*.15],ground:up>1?0:44};
 return dir>0?pose:flipPose(pose)}
// หางมุมข้าง: ยก = โค้งขึ้นหลังสะโพก ปลายงอ
const tS=(t,k=1)=>(x,y)=>tailPts(x,y,[-158,-132,-106,-90,-74,-40],3.6,[0,2*k,4*k,7*k,11*k,18*k],t,.09),tUp=(t,k=1)=>(x,y)=>tailPts(x,y,[-138,-104,-92,-86,-70,-8],3.7,[0,1*k,2*k,4*k,7*k,14*k],t,.08);
// ---------- ท่ากลุ่มนั่ง ----------
const tailFront=(t,k=1)=>({pts:tailPts(35.2,39.8,[24,74,150,180,182,186],3.1,[0,0,1*k,2*k,5*k,10*k],t,.08),o:{r0:2,r1:1.5}}); // หางโอบหน้าเท้า
const tailUp=(t,k=1)=>tailPts(34,40.8,[-6,-52,-84,-92,-98,-134],3.8,[0,2*k,5*k,8*k,12*k,20*k],t,.08); // หางตั้ง ปลายงอ = เป็นมิตร
const tailFlat=(t,k=1)=>tailPts(33.2,41,[16,8,0,-8,-20],2.7,[0,2*k,4*k,7*k,12*k],t,.1); // หางราบกับพื้น
const purr=(a,o,y=15)=>{put(a,6,y+o,[[1,0],[0,1],[0,2],[1,3]],FX);put(a,40,y+1-o,[[0,0],[1,1],[1,2],[0,3]],FX)};
const tear=(a,x,y)=>put(a,Math.round(x),Math.round(y),[[0,0],[0,1]],TEAR);
def('sit',EVEN(20,160),t=>sitF({t,br:breath(t),f:{}}));
// คิด: เอียงหัวช้าๆ ตาเหลือบขึ้น หูข้างหนึ่งหันฟัง จุดความคิดโผล่ทีละจุดแล้วสว่าง
def('think',EVEN(16,150),(t,f)=>{const n=f<3?1:f<6?2:3;return sitF({t,br:breath(t),hb:0,th:key(t,[[0,.09],[.4,.15],[.8,.15],[1,.09]]),earL:-.3,earR:.12,wag:.7,f:{look:[1,-1],lens:[1,-1],m:'dot'},
 fx:a=>{for(let i=0;i<n;i++)put(a,[39,42,44][i],[14,10,6][i]-(f>12?1:0),[[1,0],[0,1],[1,1],[2,1],[1,2]],i===2&&f>8?GOLD:FX)}})});
// อ่านหนังสือ: ตาไล่บรรทัดซ้ายไปขวาสองบรรทัด กะพริบ แล้วพลิกหน้า
const readF=(t,f,W=1)=>{const lk=f<4?-1:f<7?0:f<9?1:f<10?-1:f<13?0:f<15?1:0,sh=f===9||f===15,fl=f-15;return sitF({t,br:breath(t),hb:0,hy:0,wag:.7,legs:'feet',f:{e:sh?'half':'low',look:[lk,f<9?0:.6],ey:.6,m:'dot'},
 more:(parts,a,H,by)=>{const y=39.9+by,cov=s=>({z:2.6,R:4,ground:false,contour:RAMP.book[4],sdf:(x,yy)=>Math.max(sdBox(x-24-s*4.5*W,yy+Math.abs(x-24)*.12-.5,0,y,4.7*W,3.6,1),s*(24-x)),ramp:'book'});
  parts.push(cov(-1),cov(1),{z:2.58,R:3,ground:false,contour:RAMP.book[4],sdf:(x,yy)=>sdBox(x,yy+Math.abs(x-24)*.12-.5,24,y-3.6,8.4*W,1.1,.6),ramp:'rice'}); // ปกสองข้าง + ขอบกระดาษด้านบน
  if(fl>=0&&fl<5){const u=(fl+.5)/5,ax=Math.PI*u,px=24+Math.cos(ax)*7,py=y-3.6-Math.sin(ax)*2.4;parts.push({z:2.62,R:2,ground:false,cast:false,contour:'#c9b79c',sdf:(x,yy)=>sdCap(x,yy,24,y-3.5,px,py,.9,1.1),ramp:'rice'})} // หน้ากระดาษที่กำลังพลิก
  for(const s of[-1,1])parts.push(armF(24+s*(ACC==='none'?9.6:9.9),(ACC==='none'?35.4:38.6)+by,24+s*lerp(5,9.2,W),40.2+by,2.7,{r0:ACC==='none'?2.4:2,pr:[2.4,2.2]}))},
 fx:(a,by)=>{if(W===1)put(a,17,39+by,[[0,0],[1,0],[2,0],[3,0],[0,2],[1,2]],'#e9f6f4');put(a,24,38+by,[[0,0],[0,1],[0,2],[0,3],[0,4]],RAMP.book[3])}})};
def('read',EVEN(20,150),(t,f)=>readF(t,f));
// ดีใจ: ย่อสะสมแรง → เด้งตัวลอย ขาหน้ายก → ลงพื้นยุบตัว → คืนตัว
const JOY=[[.55,0],[.3,0],[-.3,-2],[-.3,-4],[-.1,-5],[0,-5],[0,-4],[-.1,-2],[.6,0],[.45,0],[.15,0],[0,0]];
def('happy',[90,60,50,60,70,80,60,50,70,70,80,90],(t,f)=>{const[sq,dy]=JOY[f],up=dy<-1;return sitF({t,sq,dy,hb:0,ear:up?.18:-.15,hy:0,lift:up?[2,2]:[0,0],fdx:up?-1:0,wag:1.4,tail:tailUp(t+(dy<0?.1:0),1.3),f:{e:'sq',m:'joy'},
 fx:a=>{[[7,13],[41,12],[4,20],[44,19]].forEach(([x,y],i)=>{if((f+i*3)%6<3)sparkle(a,x,Math.max(2,y+dy*.4))})}})});
// เสียใจ: หูลู่ออกข้าง หัวตก หายใจสะอื้นสองจังหวะ น้ำตาไหลเป็นหยดลงแก้ม หางราบกับพื้น
def('sad',EVEN(20,150),(t,f)=>{const sob=f===11||f===12;return sitF({t,br:sob?1:breath(t)*.6,hb:sob?-1:0,hy:2,ear:1.72,earL:1.72+(f>15?.16:0),tail:tailFlat(t,.8),eyes:[[-4.8,-4.3,3],[4.8,-4.3,3]],tem:[10.2,-2.6],f:{e:'low',ey:.6,m:'sad',look:[0,0]}, // แว่นดันขึ้นหน้าผาก เห็นคิ้ว ตา ปาก น้ำตาครบ (เจ้าของเลือกแบบ ข 2026-12-07)
 more:(p,a,H)=>{const[x,y]=H.A(-DY.ex,0),X=Math.round(x),Y=Math.round(y);a.push([X-2,Y+1,EYE],[X-1,Y,EYE],[X,Y,EYE]);const X2=2*H.x-X;a.push([X2+2,Y+1,EYE],[X2+1,Y,EYE],[X2,Y,EYE])}, // คิ้วตก
 fx:(a,by,H)=>{for(const[s,ph]of[[-1,0],[1,.45]]){const u=(t+ph)%1;if(u<.7){const[x,y]=H.A(s*(DY.ex+.6)+(s<0?-.5:.5),5+u*5);tear(a,x-.5,y)}}}})});
// กินข้าวปั้น: ยกขึ้นกัด แล้วเคี้ยวแก้มตุ่ยสลับข้าง ข้าวปั้นแหว่งไปทีละคำ
const eatF=(t,f,lo=0,eaten=false)=>{const bite=key(t,[[0,0],[.08,1],[.2,1],[.32,0],[1,0]]),ch=f>=5&&f%3!==0,s=f%6<3?1:-1,lick=f===17;return sitF({t,hb:0,hy:bite>.5?1:0,pf:f>=5&&f<17?.7:0,wag:.8,legs:'feet',f:{e:lo?'low':'happy',m:bite>.4?'none':lick?'w':ch?'flat':'dot',nose:true},
 more:(parts,a,H,by)=>{const oy=37.8+lo-bite*3.4+by,n=f>=3?1:0;if(!eaten)parts.push({z:2.6,R:3.6,ground:false,contour:INK,sdf:(x,y)=>Math.max(sdTri(x,y,[24,oy-5],[19,oy+3],[29,oy+3])-1.5,-sdEll(x,y,24+(n?.8:0),oy-6.2,n?3.6:.1,n?3:.1)),mat:(x,y)=>y>oy+1&&Math.abs(x-24)<3.2?'nori':'rice'});
  for(const s2 of[-1,1])parts.push(armF(24+s2*8.8,(ACC==='none'?35.6:38.2)+by,24+s2*5.4,oy+1.8,2.7,{pr:[2.5,2.4],r0:ACC==='none'?2.6:2.2}))},
 fx:(a,by,H)=>{if(ch){const[x,y]=H.A(s*8.6,DY.mouth-1);put(a,Math.round(x)-1,Math.round(y),[[0,0],[1,0]],BLUSH)}if(lick)put(a,H.x,H.y+DY.mouth+1,[[0,0]],TONGUE);if(f>7&&f<16)heart(a,38,12-((f-8)>>1))}})};
def('eat',EVEN(18,115),(t,f)=>eatF(t,f));
// เขินอาย: สองอุ้งเท้าปิดปาก แก้มแดง ตาเหลือบหลบไปข้าง แล้วแอบชำเลืองกลับมา หางโอบเท้า
def('shy',EVEN(16,140),(t,f)=>{const lk=f<6?1:f<7?0:f<11?-1:0,bl=f===6||f===12;return sitF({t,br:breath(t),hb:0,hy:0,ear:.22,th:key(t,[[0,.03],[.5,-.05],[1,.03]]),tailFront:true,tail:tailFront(t),legs:'feet',cover:1,f:{e:bl?'line':'low',look:[lk,0],m:'none',bl:2},
 more:(parts,a,H,by)=>{const u=key(t,[[0,0],[.5,.6],[1,0]]);for(const s of[-1,1])parts.push(armF(24+s*6.4,37+by,24+s*3,30.6-u+by,s<0?2.5:2.55,{pr:[2.9,2.8],from:35.4+by}))}})});
// สงสัย: หูกระดิกหันฟังก่อน แล้วเอียงหัวฉับ ค้างมอง กะพริบตา เอียงกลับ
def('curious',[120,90,70,70,80,140,160,160,90,160,160,160,160,100,90,90],(t,f)=>{const k=key(f/16,[[0,0],[.08,0],[.28,1],[.34,.9],[.8,1],[1,0]]);return sitF({t,br:breath(t),hb:0,th:.27*k,earL:-.5*k,earR:-.1*k,wag:.5,tail:tailPts(33.6,41,[-4,-28,-74,-96,-72,-150],4.1,[0,1,2,4,7,12],t),f:{look:[0,0],e:f===8?'line':'open',m:'dot'},
 fx:a=>{if(k>.6)put(a,38,3-(f%8<4?0:1),[[1,0],[2,0],[0,1],[3,1],[3,2],[2,3],[2,5]],GOLD)}})});
// ถูกลูบหัว: ดันหัวขึ้นหามือ ถูเอียงไปซ้ายทีขวาที หูพับใต้มือ คราง
const PETM=[[0,0,0],[1,-1,.05],[1,-1,.05],[1,-1,.05],[0,0,0],[-1,-1,-.05],[-1,-1,-.05],[-1,-1,-.05]];
def('pet',EVEN(8,180),(t,f)=>{const[hx,hy,th]=PETM[f],s=Math.sign(hx);return sitF({t,hb:0,hy,hx,th,earL:.34+s*.16,earR:.34-s*.16,wag:1,tail:tailUp(t),f:{e:'sq',m:'w'},fx:a=>purr(a,f%4<2?0:1)})});
// รำคาญ ขั้น 1: หูลู่ข้าง ตาครึ่งปิด เหลือบมองข้าง ปลายหางฟาดเร็ว
def('annoyed',EVEN(12,85),(t,f)=>sitF({hb:0,ear:.36,earR:.36+(f>8?.16:0),f:{e:'lid',look:[0,0],m:'flat'},tail:tailPts(34.2,41,[0,-16,-56,-80,-96,-118],3.6,[0,1,4,9,20,46],t*2,.1)}));
// รำคาญ ขั้น 2: หูลู่หลัง คิ้วขมวด หางฟาดกว้างกระทบพื้น (เตือนก่อนเดินหนี)
def('lash',EVEN(12,62),(t,f)=>{const s=Math.sin(TAU*t);return sitF({hb:0,hy:1,ear:1.12,f:{e:'lid',m:'sad'},tail:tailPts(33.6,41,[8,-4-s*4,-34-s*30,-44-s*46,-52-s*56,-66-s*70],2.9+.5*Math.max(0,s),0,0),
 more:(p,a,H)=>{const[x,y]=H.A(-DY.ex,.2),X=Math.round(x),Y=Math.round(y),X2=2*H.x-X;a.push([X-2,Y-1,EYE],[X-1,Y-1,EYE],[X,Y,EYE],[X+1,Y,EYE]);a.push([X2+2,Y-1,EYE],[X2+1,Y-1,EYE],[X2,Y,EYE],[X2-1,Y,EYE])},
 fx:a=>{if(f===8||f===9||f===10)put(a,41,43,[[0,0],[1,-1],[4,-1],[5,0]],DUST)}})});
// กะพริบตาช้า: เปลือกตาค่อยๆ ลง ค้างหลับ แล้วค่อยๆ ลืม หัวผ่อนลงนิดหนึ่ง
def('slowBlink',[200,120,140,160,140,120,200,160,160,180,1000,200,180,170,160,300],(t,f)=>{const e=['open','low','sm','sm','low','open','open','low','sm','ln2','shut','ln2','sm','low','open','open'][f];return sitF({t:f/16,br:breath(f/16),hb:0,hy:f>8&&f<12?1:0,ear:f>7&&f<13?.1:0,f:{e,m:'w'},wag:.6})});
// หาว: สูดลม เงยหน้า อ้าปากค้าง หลับตาแน่น หูเอนหลัง → หุบปาก เลียริมฝีปาก สะบัดหน้าเบาๆ
def('yawn',[160,130,100,110,110,460,320,120,110,160,150,150,140,100,100,200],(t,f)=>{const m=['dot','dot','y1','y2','y3','y3','y3','y2','y1','dot','w','w','w','w','w','w'][f],k=[0,.2,.5,.8,1,1,1,.7,.35,.1,0,0,0,0,0,0][f],e=k>.4?'sl':f<2||f===8||f===9?'half':f<13&&f>9?'line':'open';
 return sitF({t:f/16,br:k,hb:0,hy:k>.6?-1:0,ear:.18*k,f:{e,m},fx:(a,by,H)=>{if(f===10||f===11)put(a,H.x,H.y+DY.mouth+1,f===10?[[0,0]]:[[0,0],[0,1]],TONGUE)},wag:.6})});
// นวด: หน้านิ่ง ตาไม่ขยับ มีแค่อุ้งเท้ากดสลับซ้ายขวา 8 จังหวะ
def('knead',EVEN(8,150),(t,f)=>{const l=[0,2,4,2,0,0,0,0][f],r=[0,0,0,0,0,2,4,2][f];return sitF({t,hb:0,hy:1,sq:.12,ear:.1,legs:'knead',lift:[l,r],wag:.6,f:{e:'happy',m:'w'},fx:a=>{purr(a,f%4<2?0:1,16);const x=l>3?27:r>3?21:0;if(x)put(a,x-4,43,[[0,0],[7,0]],FX)}})});
// มองนก: ยืดคอ หูตั้งหันหน้า ตาจ้องขวาบน กรามสั่นถี่「カカカッ」 ปลายหางกระตุก
def('birdwatch',EVEN(16,75),(t,f)=>{const ch=f<11;return sitF({t,br:.3,hb:0,hy:-2,hx:.5,ear:-.85,lx:.6,f:{look:[1,-1],lens:[1,-1],m:ch&&f%2?'chat':'dot'},tail:tailPts(33.6,41,[8,0,-10,-26,-52],2.7,[0,2,5,14,34],t*2,.12)})});
// สะดุ้ง: ตัวลอย ขนหางพองเป็นแปรง → ลงมาหมอบนิ่ง ตาโต → เหลือบซ้ายขวา → หูค่อยตั้ง หางยุบ
const JOLT=[[-.3,-3],[-.35,-5],[-.2,-4],[.7,0],[.5,0],[.45,0],[.45,0],[.45,0],[.3,0],[.1,0]];
def('startle',[60,90,70,90,120,320,260,260,220,240],(t,f)=>{const[sq,dy]=JOLT[f],pf=f<7?1:f<8?.7:f<9?.35:.1,lk=f===6?-1:f===7?1:0;return sitF({sq,dy,hb:0,ear:f<3?1:f<8?1.15:f<9?.5:.1,lift:dy<-1?[1.6,1.6]:[0,0],f:{e:f<9?'big':'open',look:[lk,0],m:f<5?'o':'dot'},
 tail:{pts:tailPts(33.6,40.6,[-8,-50,-78,-88,-92],3.9,0,0),o:{r0:2.2+pf*1.2,r1:1.8+pf*1.7}},fx:a=>{if(f<4){put(a,44,4,[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2],[0,4],[1,4]],GOLD)}if(f<3)[[7,15],[5,20],[41,15],[43,20]].forEach(([x,y],i)=>put(a,x,y+dy*.5,i<2?[[0,0],[1,1]]:[[1,0],[0,1]],FX))}})});
// ---------- เลียขน ----------
// เลียแขน: ยกอุ้งเท้า เลีย 4 ที หัวก้มขึ้นลงตามลิ้น → ลูบจากหลังหูลงมาถึงจมูกสองรอบ อุ้งเท้าปิดตาตอนผ่าน แล้ววางเท้า
// ลิ้นเล็ก กว้างเท่าปาก 3 จุด ปลายเข้ม: down = แลบลงแตะอุ้งเท้า · side = เอียงไปแตะขา (ซ้ายจอ) · [แลบสุด, ปลาย, แลบครึ่ง, ปลาย]
const TNG={down:[[[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]],[[0,2]],[[-1,0],[0,0],[1,0]],[[0,1]]],side:[[[-1,0],[0,0],[1,0],[-1,1],[0,1]],[[-2,2],[-1,2]],[[-1,0],[0,0]],[[-1,1]]]};
const TON=(a,H,long,d='down')=>{const G=TNG[d],Y=H.y+DY.nose+2;put(a,H.x,Y,G[long?0:2],TONGUE);put(a,H.x,Y,G[long?1:3],TONGUE_D)};
const GRM=[...Array(4)].flatMap(()=>[{l:2,p:[26.4,34.8]},{l:1,p:[26.4,35.4]},{l:0,p:[26.4,36]}]).concat([{p:[30.6,28.4],e:1},{p:[31.8,24.4],e:1},{p:[32,22.8],e:1},{p:[31.2,25.2],e:1},{p:[29.4,28.6],e:2},{p:[27,31],e:2},{p:[30,27.4],e:1},{p:[31.8,23],e:1},{p:[31.2,25.4],e:1},{p:[29.2,28.8],e:2},{p:[27.2,31.2],e:2},{p:[27,34],e:0}]);
// ox = โคนขาเยื้องจากอุ้งเท้า
const legP=(cx,by=0,ox=.2)=>({z:1.5,R:3.1,soft:1,at:[Math.round(cx),40],ground:false,skipUp:true,cast:false,shade:false,sdf:(x,y)=>smin(smin(sdEll(x,y,cx,39.4+by,2.7,4),sdEll(x,y,cx+ox,35.8+by,2.1,2.8),1.4),sdEll(x,y,cx,41.6+by,3.05,2.35),1),mat:()=>P('paw'),contour:(x,y)=>y>40+by?pawLine():y>36.6+by&&Math.abs(x-cx)>1.6?inEdge():false}); // ขาหน้าข้างที่ยังยันพื้น
const groomF=(t,g)=>{const w=g.e>0;return sitF({t,br:breath(t),hb:0,hy:g.h??2,th:w?.1:0,earR:w?(g.p[1]<27?.5:.25):.06,wag:.6,legs:'feet',f:{e:g.ey||'shut',m:g.m||(g.l>0?'lick':w?'w':'smile')},
 more:(parts,a,H,by)=>{parts.push(legP(21,by),armF(31,37.8+by,g.p[0],g.p[1],2.55,{from:35.2+by,pr:[3.1,2.9],edge:w?34:0}));if(!w&&!g.ey)parts.push({z:2.6,R:1.2,ground:false,cast:false,contour:false,sdf:(x,y)=>sdEll(x,y,g.p[0]-.4,g.p[1]+.6,1.5,1.2),mat:()=>P('inner')})},
 fx:(a,by,H)=>{if(g.l)TON(a,H,g.l===2)}})};
def('groom',GRM.map(g=>g.l===2?170:g.l===1?120:g.l===0?130:110),(t,f)=>groomF(t,GRM[f]));
// เลียขา: นั่งก้น ขาหลังข้างซ้ายชูเฉียง หัวไล่เลียจากโคนขาขึ้นไป 3 ที นิ้วเท้ากางหุบ แล้วเงยหน้ามองแบบ「...?」
const LGL=[...Array(3)].flatMap(()=>[{h:2,x:2,l:2,o:0},{h:2,x:2,l:2,o:.5},{h:1,x:2,l:1,o:1},{h:1,x:2,l:0,o:.6}]).concat([{h:0,x:3,k:1,o:0},{h:0,x:3,k:1,o:0},{h:0,x:3,k:2,o:.8},{h:0,x:3,k:1,o:0},{h:1,x:3,l:0,o:0}]);
def('groomLeg',LGL.map((g,i)=>g.k?(i===13?460:g.k===2?120:260):g.l===2?130:120),(t,f)=>legUpF(t,f,LGL[f]));
// g.ft เท้า · g.kn เข่า · g.r ขาอีกข้างเหยียดออกไปแค่ไหน (0–1)
function legUpF(t,f,g){const[lx,ly]=g.ft||[9.8,20.6-g.o*.5],r=g.r??1;return sitF({t,hb:0,hy:g.h,hx:g.x,th:g.k||g.ft?0:.1,earL:g.k?-.3:.1,earR:g.k?-.3:.1,legs:'none',tail:tailPts(34.6,41,[2,-8,-34,-64,-94],3.1,[0,2,4,7,12],t),f:{e:g.ey||(g.k?(g.k===2?'line':'open'):'shut'),m:g.l>0?'lick':g.k||g.ft?'dot':'smile'},
 more:parts=>{const pw=cx=>({z:1.5,R:2.9,soft:1,at:[Math.round(cx),40],ground:false,skipUp:true,cast:false,shade:false,sdf:(x,y)=>smin(smin(sdEll(x,y,cx,39.6,2.6,3.6),sdEll(x,y,cx,36.6,2,2.4),1.4),sdEll(x,y,cx,41.6,3,2.35),1),mat:()=>P('paw'),contour:(x,y)=>y>39.6?pawLine():y>36.6&&Math.abs(x-cx)>1.6?inEdge():false});parts.push(pw(lerp(21,22,r)),pw(lerp(27,28.6,r)));
  const F2=(x,y)=>sdEll(x,y,lerp(35,39.8,r),41.6,3,2);parts.push({z:1.45,R:3,soft:1,at:[36,40],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(smin(sdCap(x,y,31,38.8,lerp(33,36.8,r),40.6,4,2.7),F2(x,y),1.2),y-43.4),mat:(x,y)=>F2(x,y)<.3?P('paw'):P('limb'),contour:(x,y)=>x>33&&y>37.6?(F2(x,y)<.3?pawLine():inEdge()):false}); // ขาหลังอีกข้างเหยียดราบ
  const[kx,ky]=g.kn||[lx+3.8,ly+9],Th=(x,y)=>sdCap(x,y,17.7,37.6,kx,ky,5.7,3.4),Sh=(x,y)=>sdCap(x,y,kx,ky,lx+.2,ly+2.2,2.7,1.9),Ft=(x,y)=>sdEll(x,y,lx,ly,2.6,2.9);
  parts.push({z:2.6,R:3.4,soft:1,at:[Math.round(lx),Math.round(ly)],ground:false,cast:false,shade:false,sdf:(x,y)=>smin(smin(Th(x,y),Sh(x,y),1.4),Ft(x,y),1),mat:(x,y)=>Ft(x,y)<.3?P('paw'):P('limb'),contour:(x,y)=>y>35.6?false:Ft(x,y)<.6?pawLine():darkRamp(P('limb'))?RAMP[P('limb')][0]:SOFT},
   {z:2.65,R:1,ground:false,cast:false,contour:false,sdf:(x,y)=>sdEll(x,y,lx,ly+1,1.5,1.2),mat:()=>P('inner')})},
 fx:(a,by,H)=>{const c=RAMP[P('inner')][1],o=g.o*.7;put(a,Math.round(lx-2.2-o),Math.round(ly-1.6),[[0,0]],c);put(a,Math.round(lx-.4),Math.round(ly-2.4),[[0,0]],c);put(a,Math.round(lx+1.4+o),Math.round(ly-1.6),[[0,0]],c);
  if(g.l)TON(a,H,g.l===2,'side');if(g.k&&f===14)put(a,40,14,[[0,0],[2,0],[4,0]],FX)}})}
// ---------- ง่วง ----------
// สัปหงก: หัวค่อยๆ จมลงทีละนิด ตาหรี่จนหลับ → หัวตกฮวบ → สะดุ้งเงยหน้าตาโต กะพริบ → ปรือใหม่
const DZ=[[0,'low'],[0,'sm'],[0,'ln2'],[0,'sm'],[1,'sm'],[1,'ln2'],[1,'ln2'],[2,'shut'],[2,'shut'],[2,'shut'],[3,'shut'],[3,'shut'],[3,'shut'],[4,'shut'],[1,'sm'],[-1,'big'],[-1,'open'],[0,'line'],[0,'low']];
LU.doze=DZ.map(q=>q[0]);
def('doze',[300,260,240,260,260,260,280,300,300,300,320,340,360,130,50,220,320,120,360],(t,f)=>{const[h,e]=DZ[f];return sitF({t,br:breath(t*2),hb:0,hy:h,ear:h>0?h*.07:h<0?-.4:.04,th:h>1&&h<4?.03*(h-1):0,tailFront:true,tail:tailFront(t,.6),f:{e,m:e==='big'?'o':'w'},
 fx:a=>{const z=f>=7&&f<13?f-7:-1;if(z>=0){zz(a,38+(z>>1),11-z,false);if(z>2)zz(a,42,6-(z-3),false)}}})});
// ---------- ท่านอน ----------
const shutLine={e:'line',m:'dot'};
// ลายบนหลัง: ขีดโค้งตามซี่โครง 4 ขีด (แมวลายเสือ)
const backSt=(x,y,cx,cy,rx)=>{const u=(x-cx)/rx;return y<cy+1.5&&fr(u*2.4+(y-cy)*.03+.2)<.3&&Math.abs(u)<.92};
// นอนขด: หัววางบนอุ้งเท้าหน้า ตัวกลมด้านหลังพองยุบตามลมหายใจ หางโอบมาหน้าเท้า
def('curl',EVEN(20,165),(t,f)=>{const br=breath(t),a=[],tw=IDLE==='flick'?1:0,dr=IDLE==='dream'?1:0,H=headF({x:16.5,y:31.6+(br>.6?-.4:0),sc:.9,th:-.03,ear:.06});
 const bS=(x,y)=>smax(smin(sdEll(x,y,28.6,34.6-br*.6,13.6+br*.3,9+br*.8),sdEll(x,y,36,36.8,8.6,6.4),4),y-43,1.4);
 const body={z:0,R:8,soft:1,at:[29,35],name:'body',sdf:bS,mat:(x,y)=>{const st=backSt(x,y,28.6,34,14);return sdEll(x,y,31,27,7.4,4)<0?P('patch',st):P('fur',st)}};
 const hau={z:1,R:6,soft:1,at:[36,37],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,35.6,37.2,7,6),bS(x,y)+.5),mat:(x,y)=>P('fur',hauSt(x,y,35.6,37.2,1)),contour:(x,y)=>x<33&&y>36?inEdge():false};
 const paw=(x0,z)=>({z,R:2.2,soft:1,at:[Math.round(x0),41],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,x0,41.2-(dr&&x0>15?1:0),3.2,2.2),y-43),mat:()=>P('paw'),contour:()=>pawLine()});
 const hf={z:1.6,R:2,soft:1,ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,27.8,40.9,3.3,2.1),y-43),mat:()=>P('paw'),contour:()=>inEdge()};
 const tl=tailF([[43,36.6],[45.2,39.6],[44,42.8],[39.6,44.2],[33.6,44.4],[28.4-tw,44-tw*1.6]],3,{r0:2.1,r1:1.7,tip:.8,base:.12}),parts=[body,hau,hf,paw(11.8,2.4),paw(18.6,2.45),H.part,tl],face=[];
 faceF(face,H,{...shutLine,m:dr?'chat':'dot'});a.push(...veil(face,parts));
 const z=f%20;for(const[o,big]of[[0,0],[7,1]]){const u=(z-o+20)%20;if(u<11)zz(a,28+Math.round(u*.55)+(big?3:0),17-Math.round(u*.8)+(big?-1:0),!!big&&u>4)}
 wearF(parts,H,{a:[27.4,28],b:[28.8,38.4],short:1},{S:bS,top:0,bot:41,cx:31,view:'lie',pack:[33,27,10,7],cape:[[24.6,27],[36,26],[43,34],[25,32.6]]});
 return{soft:1,parts,decals:a,shadow:[26,43.8,20,2.6],ground:43}});
// ขดเป็นวง アンモニャイト: ตัวเป็นวงกลม หัวซุก หางปิดจมูก (หลับลึก)
def('ball',EVEN(20,175),(t,f)=>{const br=breath(t),a=[],tw=IDLE==='flick'?1:0,H=headF({x:18,y:32.6,sc:.86,th:-.1,ear:.1});
 const bS=(x,y)=>smax(sdEll(x,y,25,32.4-br*.5,15.4+br*.4,11.6+br*.7),y-43.4,2);
 const body={z:0,R:8.4,soft:1,at:[25,33],name:'body',sdf:bS,mat:(x,y)=>{const an=Math.atan2(y-33,x-25),r=Math.hypot(x-25,(y-32.4)*1.25),st=r>7&&fr(an*2.1+.3)<.3;return sdEll(x,y,30,23.6,7.6,4.4)<0?P('patch',st):P('fur',st)}};
 const hau={z:1,R:6.4,soft:1,at:[34,35],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,33.4,35.4,7,6.6),bS(x,y)+.6),mat:(x,y)=>P('fur',hauSt(x,y,33.4,35.4,1)),contour:(x,y)=>x<33.6&&y<40?inEdge():false};
 const tl=tailF([[38,37.4],[37,40.6],[32.6,42.2],[26.4,42.2],[20.8,41-tw],[17.4,39-tw*1.6]],3,{r0:2.3,r1:2.1,tip:.74,base:.1}),parts=[body,hau,H.part,tl],face=[];
 faceF(face,H,{...shutLine,lens:[0,.7],m:'none',nose:false});a.push(...veil(face,parts));
 const z=f%20;{const u=z;if(u<12)zz(a,30+Math.round(u*.5),14-Math.round(u*.7),u>6)}
 wearF(parts,H,{a:[28.8,26.8],b:[30.4,37],short:1},{S:bS,top:0,bot:41,cx:29,view:'lie',pack:[32,24,10,7],cape:[[24.6,24.6],[34,22.6],[40.6,31],[25.6,31]]});
 return{soft:1,parts,decals:a,shadow:[25,44.2,17,2.2],ground:43}});
// ขนมปัง 香箱座り: ซุกขาครบสี่ข้าง ตัวเป็นก้อนโค้งเดียว หัวตั้ง ตาปรือ หางแนบตัว
def('loaf',EVEN(20,170),(t,f)=>{const br=breath(t),a=[],tw=IDLE==='flick'?1:0,e=f<4?'low':f<8?'sm':f<15?'line':f<17?'sm':'low',H=headF({x:17.5,y:27+(f>8&&f<15?1:0),sc:1,ear:f>8&&f<15?.1:.02,th:0});
 const bS=(x,y)=>smax(smin(sdEll(x,y,29,35.4-br*.5,14.4+br*.2,8.4+br*.6),sdEll(x,y,17.6,37,7.4,6.6),4),y-43,2.6);
 const body={z:0,R:8,soft:1,at:[28,35],name:'body',sdf:bS,mat:(x,y)=>{const st=x>21&&backSt(x,y,29,35,14.6);return sdEll(x,y,32,28.4,7.2,3.8)<0?P('patch',st):P('fur',st)}};
 const hau={z:1,R:6.4,soft:1,at:[36,38],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,36,38,6.6,5.6),bS(x,y)+.5),mat:(x,y)=>P('fur',hauSt(x,y,36,38,1)),contour:(x,y)=>x<34&&y>34.6?inEdge():false};
 const bib={z:1.2,R:6,soft:1,at:[17,37],ground:false,contour:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,17.4,35.6,5.6,6.6),bS(x,y)+.6),mat:()=>P('under')};
 const tuck=(cx,z)=>({z,R:2.2,soft:1,ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,cx,42.4,3.4,1.7),y-43),mat:()=>P('paw'),contour:(x,y)=>y<42.4?inEdge():false}); // ปลายอุ้งเท้าที่ซุกอยู่ใต้อก
 const tl=tailF([[42.6,38.4],[44.8,40.8],[43,43.4],[38,44.2],[32,44.2],[27.4-tw,43.6-tw*1.6]],3,{r0:2.1,r1:1.6,tip:.8,base:.12}),parts=[body,hau,bib,tuck(13.8,1.5),tuck(20.4,1.5),H.part,tl],face=[];
 faceF(face,H,{e,m:'none'});a.push(...veil(face,parts));
 const sy=H.y+10.4;wearF(parts,H,{a:[H.x-8.2,sy],b:[H.x+8.2,sy],short:1},{S:bS,top:0,bot:41,cx:30,view:'lie',pack:[33,27.4,10,7],cape:[[24.4,29],[35,27.4],[42.6,35],[25,35]]});
 return{soft:1,parts,decals:a,shadow:[26,43.8,19,2.4],ground:43}});
// นอนอาบแดด: หมอบตะแคง หัวตั้ง หลับตาเป็นขีด ขาหน้าวางซ้อน หายใจช้า ปลายหางเคาะพื้นนานๆ ที
def('bask',EVEN(20,180),(t,f)=>{const br=breath(t),a=[],fl=IDLE==='flick'?1:0,H=headF({x:33,y:27.4,sc:.94,ear:.04+(f>13&&f<16?.12:0)});
 const bS=(x,y)=>smax(smin(sdEll(x,y,20,36.4-br*.4,12.6+br*.2,7.4+br*.6),sdEll(x,y,30,36.4,6.8,6.6),4),y-43.2,1.8);
 const body={z:0,R:7.6,soft:1,at:[21,36],name:'body',sdf:bS,mat:(x,y)=>{const st=x<27&&backSt(x,y,20,36,12.8);return sdEll(x,y,17,30.4,6.6,3.4)<0?P('patchL',st):P('fur',st)}};
 const hau={z:1,R:6,soft:1,at:[13,38],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,13.6,38,6.4,5.6),bS(x,y)+.5),mat:(x,y)=>P('fur',hauSt(x,y,13.6,38,-1)),contour:(x,y)=>x>15&&y>34.6?inEdge():false};
 const hf={z:1.1,R:2,soft:1,ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,19.4,42,3,1.6),y-43.2),mat:()=>P('paw'),contour:()=>inEdge()};
 const leg=(x0,x1,y1,z,dim)=>({z,R:2.4,soft:1,dim,at:[Math.round(x1),42],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(smin(sdCap(x,y,x0,40.4,x1-1.4,y1,2.2,1.9),sdEll(x,y,x1,y1,2.8,2),1.2),y-43.4),mat:(x,y)=>sdEll(x,y,x1,y1,2.8,2)<.3?P('paw'):P('limb'),contour:()=>pawLine()});
 const bib={z:1.2,R:6,soft:1,at:[32,37],ground:false,contour:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,32,37.4,4.8,4.4+[0,1,.2,1][((Math.floor(x+.5)%4)+4)%4]*.6),bS(x,y)+.6),mat:()=>P('under')};
 const tl=tailF([[9,38.6],[6,40.6],[5.2,43],[9.4,44.2],[15.4,44.2],[20.6+fl*.6,43.6-fl*1.8]],3,{r0:2,r1:1.6,tip:.78,base:.12}),parts=[leg(32,40.6,41.4,-.4,1),body,hau,hf,bib,leg(30,37.4,42,1.6,0),H.part,tl],face=[];
 faceF(face,H,{e:'line',m:'w'});a.push(...veil(face,parts));
 wearF(parts,H,{a:[25.6,35],b:[38,36.4],short:1},{S:bS,top:0,bot:41.6,cx:22,view:'lie',pack:[16.6,29,10,6],cape:[[11,31],[25,28.8],[29,35.4],[9.8,37]]});
 return{soft:1,parts,decals:a,shadow:[24,44.2,19,2.2],ground:43}});
// ---------- โชว์พุง: นอนตะแคง ----------
// ฝ่าเท้าหันหาผู้ชม: อุ้งกลาง 1 ก้อน + นิ้ว 3 เม็ด
const sole=(a,x,y,big=1)=>{const c=RAMP[P('inner')][1],d=RAMP[P('inner')][2],X=Math.round(x),Y=Math.round(y);for(const[u,v]of big?[[-1,0],[0,0],[-1,1],[0,1]]:[[-1,0],[0,0]])a.push([X+u,Y+v,v?d:c]);for(const[u,v]of[[-3,-1],[-1,-2],[0,-2],[2,-1]])if(big||Math.abs(u+.5)<2)a.push([X+u,Y+v,c])};
const ball2=(x0,y0,rx,ry,z,o={})=>({z,R:o.R||3,soft:1,at:[Math.round(x0),Math.round(y0)],ground:false,cast:false,shade:false,sdf:(x,y)=>o.flat?Math.max(sdEll(x,y,x0,y0,rx,ry),y-o.flat):sdEll(x,y,x0,y0,rx,ry),mat:o.mat||(()=>P('paw')),contour:o.contour===undefined?()=>pawLine():o.contour});
// หน้าตั้งตรงแนบพื้น พุงขาวหันหาผู้ชม ขาหน้าพับสองข้างหน้าอก ขาหลังยื่นเห็นฝ่าเท้า
function bellyF(o={}){const t=o.t||0,br=breath(t),a=[],k=o.k||0,up=o.up||0,sq=o.sq||0,H=headF({x:15+Math.round(up*.6),y:32-up+Math.round(sq*.6),ear:.06+up*.04}),face=[];
 const bS=(x,y)=>smax(smin(sdEll(x,y,32,36-br*.4+sq*.6,11.4+br*.2+sq*.5,7.6+br*.4-sq*.7),sdEll(x,y,23+up*.3,36.8-up*.6,6.4,6.4),4),y-43.4,2);
 const bel=(x,y)=>sdEll(x,y,31,38.6,9.6,4.8)+[0,.7,.1,.7][((Math.floor(x+.5)%4)+4)%4]*.5;
 const body={z:0,R:7.8,soft:1,at:[31,36],name:'body',sdf:bS,mat:(x,y)=>bel(x,y)<0?P('under'):sdEll(x,y,33.6,29.6,6.6,3.6)<0?P('patch'):P('fur',backSt(x,y,32,36,11.6))};
 const l=Math.max(0,k)*1.3,r=Math.max(0,-k)*1.3;
 const parts=[tailF(tailPts(41,33,[-40,-70,-88,-98,-130],3,[0,4,9,15,26],t,.09),-.5,{r0:2,r1:1.6,tip:.76}),body,ball2(41.4,34.6-(o.leg||0),3.4,3.3,1.7),ball2(42,41,3.5,2.8,1.8),H.part,armF(25.4,33.4,29.6,34.6-l,1.9,{r0:2.6,r1:2.1,pr:[2.7,2.5]}),armF(25,38.6,29.8,40.4-r,1.95,{r0:2.6,r1:2.1,pr:[2.8,2.5]})];
 sole(a,41.8,34.8-(o.leg||0));sole(a,42.4,41,0);
 faceF(face,H,{e:o.e||'happy',m:o.m||'w'});a.push(...veil(face,parts));if(o.fx)o.fx(a,H);
 wearF(parts,H,{a:[27+up*.4,27.6-up*.6],b:[28,40.4],short:1},{S:bS,top:0,bot:41.4,cx:33,view:'lie',pack:[33.4,28,10,7],cape:[[26.4,29],[36,27.8],[41.6,34],[27,34.6]]});
 return{soft:1,parts,decals:a,shadow:[26,44.2,20,2.3],ground:43}}
const love=(a,t,x=36,y=20)=>{for(const o of[0,.5]){const u=(t+o)%1;if(u<.7)heart(a,x+Math.round(Math.sin(u*5)*1.4)+(o?4:0),y-Math.round(u*13))}};
const bkn=[0,1,1,0,0,-1,-1,0];
def('belly',EVEN(16,140),(t,f)=>bellyF({t,k:bkn[f%8],leg:f%8>2&&f%8<6?1:0,fx:a=>love(a,t,33,20)}));
// ---------- ท่ามุมข้าง ----------
const LR=(k,dur,fn)=>{def(k+'R',dur,(t,f,n)=>fn(1,t,f,n));def(k+'L',dur,(t,f,n)=>fn(-1,t,f,n))};
LR('stand',EVEN(20,160),(dir,t)=>sideF({dir,t,br:breath(t),tail:tS(t),f:{m:'w'}}));
// เดิน 4 จังหวะแบบแมวจริง: หลังใกล้ → หน้าใกล้ → หลังไกล → หน้าไกล ห่างกันหนึ่งในสี่รอบ
// หนึ่งรอบ 8 เฟรม เฟรมละ 1 พิกเซลพอดี: ตัวเลื่อนไปหน้า 1 เท้าที่แตะพื้นถอย 1 เท้าจึงอยู่กับที่บนจอ · หัวกับลำตัวเป็นภาพเดียวกับท่ายืนทุกเฟรม ขยับแค่ขากับหาง (หางหนึ่งรอบ = สองรอบขา)
const WK={N:16,L:8,D:.625,S:5,P0:.25},wleg=(ph,h)=>{const p=fr(ph);if(p<WK.D+.001)return[WK.S/2-WK.S*p/WK.D,0,0];const q=(p-WK.D)/(1-WK.D),k=Math.sin(Math.PI*q);return[-WK.S/2+WK.S*ez(q),k*h,Math.sin(Math.PI*Math.min(1,q*1.35))*.95]};
const walkF=(dir,f,up)=>{const t=(f%WK.L)/WK.L+WK.P0;return sideF({dir,G:[wleg(t-.25,2.3),wleg(t-.75,2.3),wleg(t,2),wleg(t-.5,2)],gy:41.7,tail:up?tUp(f/WK.N):tS(f/WK.N),f:{m:'w'}})};
LR('walk',EVEN(WK.N,83),(dir,t,f)=>walkF(dir,f));LR('walkUp',EVEN(WK.N,83),(dir,t,f)=>walkF(dir,f,1));
// วิ่งควบ 6 จังหวะ: รวบขาลอย → เท้าหลังแตะ → ถีบ → เหยียดตัวลอย → เท้าหน้ารับ → รวบ · หัวอยู่กับที่ทุกเฟรม (แมวจริงวิ่งหัวนิ่ง) หลังโก่งแล้วเหยียดใต้หัว
const RNF=[{e:-1.4,arch:3,by:-2,G:[[-1.6,3.4,.9],[-.8,3.6,.9],[2.4,1.6,.3],[3.2,1.9,.3]],tl:0},{e:-1,arch:1.8,by:-1,G:[[.6,3.6,.8],[1.4,3.8,.8],[2.2,0,0],[2.8,0,0]],tl:6},{e:.6,arch:0,by:-1,G:[[3.4,3.2,.4],[4.2,3.4,.4],[-2,0,0],[-1.4,0,0]],tl:12},
 {e:2,arch:-.6,by:-3,G:[[5.2,3.2,.1],[4.4,3.4,.1],[-4.6,2.6,.5],[-4,3,.5]],tl:16},{e:1,arch:0,by:-2,G:[[3.6,0,0],[2.8,.4,0],[-3,3.6,.8],[-2.2,3.8,.8]],tl:10},{e:-.6,arch:1.8,by:-1,G:[[-1.4,0,0],[-2,.2,.1],[.2,3.6,.6],[1,3.8,.6]],tl:4}];
LR('run',EVEN(6,52),(dir,t,f)=>{const q=RNF[f];return sideF({dir,e:q.e,arch:q.arch,by:q.by,floor:40.2,G:q.G,head:{dx:.4-q.e*.6,dy:-2,ear:.75},f:{e:'big',m:'open'},fly:1,tailO:{r0:2.6,r1:2.3},
 tail:(x,y)=>tailPts(x,y,[-172+q.tl*.4,-168+q.tl*.7,-160+q.tl,-146+q.tl*1.4,-132+q.tl*1.8],3.3,0,0),fx:a=>{if(f===2||f===3)put(a,1,33,f===2?[[0,0],[1,0],[2,0],[0,4],[1,4],[2,4],[3,4]]:[[1,0],[2,0],[3,0],[4,0],[1,4],[2,4]],FX);if(f===2||f===3)put(a,6-(f-2)*2,41,f===2?[[0,0],[1,0],[1,-1]]:[[0,0],[2,-1],[3,0]],DUST)}})});
// ยืดตัวโค้งคำนับ: ถอยน้ำหนัก → อกค่อยๆ จมแนบพื้น ขาหน้าเหยียดสุด ก้นโด่ง หางม้วน หาวไปด้วย ตัวสั่นนิดๆ ตอนยืดสุด → ยกตัวกลับ
const STB=[0,.3,.7,1,1,1,1,1,.7,.35,.1,0];
LR('stretch',[110,90,90,130,300,300,260,160,90,90,90,110],(dir,t,f)=>{const b=STB[f];return sideF({dir,t:0,hip:[-.4*b,-2.6*b],chest:[1*b,6.6*b],arch:-1.6*b,floor:40.6+1.7*b,leg:[{pr:[2.8,2.4]},{pr:[2.8,2.3]},{},{}],G:[[10.4*b,0,0],[9*b,0,0],[-.6*b,0,0],[-1*b,0,0]],
 head:{dx:-.4*b,dy:6.2*b,pt:-.18*b,ear:.62*b},f:{e:b>.8?'shut':b>.4?'sm':'open',m:b>.9?(f>3&&f<6?'open':'w'):'w'},tail:(x,y)=>tailPts(x,y,[lerp(-158,-112,b),lerp(-132,-98,b),lerp(-106,-88,b),lerp(-90,-66,b),lerp(-74,-24,b),lerp(-40,30,b)],3.5,[0,1,2,3,5,8],f/12,.1)})});
// ยืดขาหลังทีละข้าง: โน้มตัวไปหน้า เหยียดขาตรงไปข้างหลัง นิ้วกาง สั่นริกๆ แล้วสลับข้าง
const HDK=[0,.5,1,1,1,.4,0,.5,1,1,1,.4];
LR('hind',[100,90,150,280,200,90,110,90,150,280,200,90],(dir,t,f)=>{const k=HDK[f],far=f>6,L=[[-.7*k,0,0],[-.7*k,0,0],[.8*k,0,0],[.8*k,0,0]];L[far?3:2]=[(far?-8.8:-11.4)*k,5.4*k,.42*k];
 return sideF({dir,t:0,hip:[.8*k,.2*k],chest:[1*k,.5*k],G:L,leg:[{},{},{hock:far?1.1:1.1*(1-k),pr:[3,2.2]},{hock:far?1.1*(1-k):1.1}],head:{dx:.8*k,dy:1.2*k,ear:.3*k,pt:-.05*k},f:{e:k>.85?'shut':k>.4?'sm':'open',m:'w'},tail:(x,y)=>tailPts(x,y,[lerp(-158,-128,k),lerp(-132,-116,k),-106,-94,-80,-50],3.5,[0,1,2,4,7,12],f/12,.09)})});
// ดม: ก้มคอลงชิดพื้น จมูกฟุดฟิดเป็นชุด หยุดคิด แล้วดมต่อ หูหันไปข้างหน้า
const SNF=[0,1,1,0,0,1,1,0,0,0];
// k 0 ยืน → 1 จมูกชิดพื้น
const mixA=(A,B,k)=>A.map((v,i)=>lerp(v,B[i],k)),sniffF=(dir,k,t,f=9)=>{const nb=k<1?0:SNF[f];return sideF({dir,t:0,hip:[0,-k],chest:[.6*k,2*k],arch:-.4*k,sn:k,head:{dx:.4*k,dy:10*k+nb,pt:.08*k,ear:-.5*k},f:{e:k<1?k>.6?'low':'open':f===9?'line':'low',m:'dot'},tail:(x,y)=>tailPts(x,y,mixA([-158,-132,-106,-90,-74,-40],[-138,-104,-92,-86,-70,-8],k),lerp(3.6,3.7,k),[0,.6*k,1.2*k,2.4*k,4.2*k,8.4*k],t,.08),G:[[1.2*k,0,0],[-.6*k,0,0],[0,0,0],[0,0,0]],
 fx:(a,H)=>{if(nb){const[x,y]=H.A(13.6,6.6);a.push([Math.min(46,Math.round(x)),Math.round(y)-2,FX],[Math.min(46,Math.round(x)+1),Math.round(y)+1,FX])}}})};
LR('sniff',EVEN(10,140),(dir,t,f)=>sniffF(dir,1,t,f));
// หมอบซุ่ม: ตัวแนบพื้น ตาโต หูชี้หน้า ก้นส่ายเร็วขึ้นเรื่อยๆ เท้าหลังย่ำสลับ ปลายหางกระตุก
const crTail=(t,k=1)=>(x,y)=>tailPts(x,y,[-190,-182,-168,-140,-104],2.9,[0,2*k,6*k,14*k,30*k],t,.13);
// k 0 ยืน → 1 หมอบแนบพื้น · s ก้นส่าย
const crouchF=(dir,k,s=0,tail)=>sideF({dir,by:0,hip:[s,(1.6-Math.abs(s)*.7)*k],chest:[.2*k,6*k],arch:-.2*k,floor:lerp(40.6,43,k),G:[[2*k,0,0],[.4*k,0,0],[-1.2*k,Math.max(0,s)*1.1,0],[-1.2*k,Math.max(0,-s)*1.1,0]],head:{dx:.4*k,dy:9*k,ear:-.8*k,pt:.02*k},f:{e:k>.6?'big':'open',m:'dot'},tail:tail||((x,y)=>tailPts(x,y,mixA([-158,-130,-104,-84,-50],[-190,-182,-168,-140,-104],k),lerp(4.1,2.9,k),0,0))});
LR('crouch',EVEN(14,62),(dir,t,f)=>crouchF(dir,1,Math.sin(TAU*t*2)*(f<3?.4:1),crTail(t*2)));
// กระโจน: ถีบขาหลังเหยียดสุด → ลอยเหยียดตัว → งอขาเตรียมตะปบ → เท้าหน้านำลงพื้น
const PN=[{by:-1,hip:[0,1.6],chest:[.4,-1.4],hd:[-.4,-2.4,-.12],G:[[1.4,6.4,.5],[.4,6.8,.5],[-3.2,-.4,0],[-2.4,-.4,0]],e:.6},{by:-2.6,hip:[-.4,1],chest:[.4,-2],hd:[-.6,-4,-.14],G:[[4.8,8.2,.2],[3.8,8.6,.3],[-4.4,1.4,.4],[-3.6,1.8,.4]],e:1.6},
 {by:-4.6,hip:[-.6,.2],chest:[.2,-1],hd:[-.8,-4.6,-.06],G:[[5.8,7.8,.1],[4.8,8.2,.1],[-4.6,5.6,.6],[-3.8,6,.6]],e:2},{by:-5.2,hip:[0,-.4],chest:[.2,.6],hd:[-.6,-4.2,.04],G:[[6.2,6.4,0],[5.2,6.8,0],[-3,6.4,.7],[-2.2,6.8,.7]],e:1.6},
 {by:-4.2,hip:[.6,-1.6],chest:[.6,1.8],hd:[-.2,-2,.1],G:[[6.4,3.8,0],[5.4,4.2,0],[-.6,6.6,.6],[.2,7,.6]],e:1},{by:-2,hip:[1,-1.8],chest:[1,2.6],hd:[.2,1.4,.1],G:[[6,.9,0],[5,1.3,0],[1,4.6,.4],[1.8,5,.4]],e:.4}];
LR('pounce',[60,60,70,70,70,60],(dir,t,f)=>{const q=PN[f];return sideF({dir,by:q.by,e:q.e,hip:q.hip,chest:q.chest,floor:40.4,G:q.G,head:{dx:q.hd[0],dy:q.hd[1],pt:q.hd[2],ear:f<3?.3:-.6},f:{e:'big',m:f>1?'open':'dot'},fly:f>0?1:0,tailO:{r0:2.3,r1:1.9},tail:(x,y)=>tailPts(x,y,[[-196,-190,-178,-160,-140],[-200,-196,-186,-170,-150],[-190,-186,-178,-164,-148],[-176,-168,-158,-146,-130],[-158,-146,-134,-120,-104],[-146,-130,-116,-100,-84]][f],3,0,0)})});
// ตะปบ: สองอุ้งเท้ากดพื้น ก้นโด่ง หัวก้มดูใต้อุ้งเท้า แล้วแอบแง้มดู
LR('pin',EVEN(12,95),(dir,t,f)=>{const pk=f>=6&&f<10?1:0,s=Math.sin(TAU*t*2);return sideF({dir,t,hip:[.4+s*.3,-.4],chest:[1.4,4.6],arch:-.4,floor:42.6,G:[[5.6,pk*1.6,0],[4.2,0,0],[-.4,0,0],[-.6,0,0]],head:{dx:1.2,dy:6+(pk?1:0),pt:.1,ear:-.8},f:{e:'big',look:[0,pk?1:0],lens:[0,.5],m:'dot'},tail:tS(t*2,1.4)})});
// แตะ: หมอบ เงื้ออุ้งเท้า → ตวัดแตะเร็ว → ชักกลับ
const BT=[[1.6,2.4,.3],[3.6,6.4,.9],[4.6,7.6,1],[10,7,.3],[12.4,4,.05],[11.8,4,.1],[6,5,.6],[2,1.6,.2]];
LR('bat',[70,90,120,45,90,110,80,80],(dir,t,f)=>{const hit=f>2&&f<6;return sideF({dir,t,hip:[-.6,1.2],chest:[-1+(hit?.8:0),3.4],arch:.2,floor:42.8,G:[BT[f],[.4,0,0],[-1,0,0],[-1.2,0,0]],leg:[{from:30,z:f>0&&f<7?2.4:1.5,pr:[2.9,2.5]},{},{},{}],head:{dx:hit?-1.4:-2.4,dy:4+(hit?1:0),ear:-.7,pt:hit?.06:0},f:{e:'big',m:'dot'},tail:crTail(t,1)})});
// กระโดดขึ้นที่สูง: ย่อ ถีบ → ลำตัวเหยียดเฉียงขึ้น ขาหน้าเอื้อม → เกาะขอบ → ดึงตัวขึ้น
const LP=[{hip:[1,2],chest:[-1,-2.6],hd:[-1.4,-3.4,-.16],G:[[6,6.4,.5],[5,6.8,.5],[-1.6,-.4,0],[-.8,-.4,0]],by:0},{hip:[1.4,3],chest:[-1.6,-4.6],hd:[-2.4,-4.8,-.24],G:[[8.6,12,.1],[7.4,12.6,.1],[-2.8,-1.4,0],[-2,-1.4,0]],by:0},{hip:[1.2,2.4],chest:[-1.6,-5],hd:[-2.4,-5,-.24],G:[[10.4,14,0],[9.2,14.6,0],[-3.6,.2,.3],[-2.8,.6,.3]],by:-.6},
 {hip:[1,1],chest:[-1.4,-4.8],hd:[-2,-5,-.18],G:[[11,13,0],[9.8,13.6,0],[-3,2.6,.5],[-2.2,3,.5]],by:-1},{hip:[.8,-1],chest:[-.6,-4],hd:[-1.2,-4.6,-.1],G:[[10,10.4,0],[8.8,11,0],[-.6,5.4,.5],[.2,5.8,.5]],by:-1.6},{hip:[.6,-2],chest:[0,-2.4],hd:[0,-4,0],G:[[7,6.8,0],[6,7.2,0],[1.4,5.8,.3],[2.2,6.2,.3]],by:-1.8}];
LR('leapUp',[60,90,100,90,90,80],(dir,t,f)=>{const q=LP[f];return sideF({dir,by:q.by,e:.4,hip:q.hip,chest:q.chest,floor:41+q.hip[1]*.5,G:q.G,head:{dx:q.hd[0],dy:q.hd[1],pt:q.hd[2],ear:-.5},f:{e:'big',m:'dot'},tailO:{r0:2.2,r1:1.8},tail:(x,y)=>tailPts(x,y,[[-200,-206,-196,-176,-150],[-214,-222,-214,-196,-170],[-208,-214,-206,-190,-166],[-194,-196,-188,-170,-146],[-176,-170,-158,-140,-116],[-162,-148,-132,-112,-90]][f],3,0,0)})});
// หันตัว: ลุกจากนั่งขึ้นยืนสี่ขาแบบสามส่วนสี่ (turn) และย่อก้นลงนั่ง (settle) · u = 0 นั่ง 1 ยืน
function turnF(o){const dir=o.dir,u=o.u,w=o.st?1:u,t=o.t||0,nP=dir>0?'patchL':'patch',a=[],br=breath(t),lx=1+Math.round(u*2)*.8,H=headF({x:24.2+6.3*u,y:23,lx,th:0}),hp=[lerp(20.8,16.4,u),lerp(37,34.8,w)],ch=[lerp(24.6,28,u),lerp(34.4,33.4,w)];
 const bS=(x,y)=>smax(smin(sdEll(x,y,hp[0],hp[1]-br*.3,lerp(9.6,8.4,w),lerp(7.6,7.2,w)),sdEll(x,y,ch[0],ch[1],7.6,7.2),4),y-lerp(43.2,40.8,w),1.4),flank=(x,y)=>sdEll(x,y,hp[0]-.6,hp[1]-4.6,6,4)<0;
 // ท่าสามส่วนสี่กลับด้านได้ แต่แต้มบนหัวต้องอยู่ข้างเดิมของตัว: หันซ้าย = กลับรูปทรงทั้งตัว สีเลือกตามข้างจริง
 if(dir<0)H.part.mat=(x,y)=>swapLR(()=>headMatF(...H.T(x,y),H.E));
 const body={z:0,R:7.2,soft:1,at:[Math.round(hp[0]+3),35],name:'body',sdf:bS,mat:(x,y)=>{if(sdEll(x,y,ch[0]+2,ch[1]+2,4.8,6)<0)return P('under');const st=x<ch[0]-1&&fr((x-hp[0])/4+.2)<.32;return flank(x,y)?P(nP,st):P('fur',st)}};
 const hau={z:1,R:5.6,soft:1,at:[Math.round(hp[0]),36],ground:false,contour:(x,y)=>w<.5&&x>hp[0]+1&&y>36?inEdge():false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,hp[0]-1.6,hp[1]+1.4,6.2,5.8),bS(x,y)+.5),mat:(x,y)=>{const st=hauSt(x,y,hp[0]-1.6,hp[1]+1.4,-1);return flank(x,y)?P(nP,st):P('fur',st)}};
 const gy=41.7,legs=[legF(ch[0]-1.4,ch[1]+3,[0,0,0],1.5,{gy,from:37.6}),legF(ch[0]+3.6,ch[1]+3,[0,0,0],-1,{gy,dim:1}),legF(hp[0]-2.2+(1-u)*1.4,hp[1]+2.4,[0,0,0],1.45,{gy,hock:.8*w}),legF(hp[0]+2.4,hp[1]+2.4,[0,0,0],-1,{gy,dim:1})];
 // หางนั่งอยู่ขวาจอเสมอ: หันซ้าย = ยกขึ้นจากข้างตัวต่อเนื่อง · หันขวา = กวาดผ่านหลังตัวไปอีกข้าง (ขวาต่ำ → บังอยู่หลังตัว → โผล่ซ้าย)
 const back=dir<0||u>.55,tl=back?[tailF(tailPts(lerp(13.6,hp[0]-6,dir<0?w:1),lerp(41,hp[1]-1.6,dir<0?w:1),dir<0?mixA(o.st?[-178,-168,-146,-120,-98,-70]:[180,-164,-126,-100,-86,-58],[-158,-130,-104,-90,-72,-38],o.st?u:w):mixA([-178,-164,-138,-112,-92,-60],[-158,-130,-104,-90,-72,-38],clamp((u-.55)/.4,0,1)),dir<0?lerp(3.75,3.5,w):lerp(2.6,3.5,clamp((u-.55)/.4,0,1)),0,0),-.5,{tip:.8})]:u<.3&&!o.st?[tailF(tailPts(31,41,[2,-8,-26,-46],3.2,0,0),-.5,{tip:.76})]:[],parts=[body,hau,H.part,...legs,...tl],face=[];
 faceF(face,H,{e:o.e||'open',m:'w'});a.push(...veil(face,parts));const sy=H.y+10.4;
 const ed=dir>0&&u<.5?1:-1;(dir<0?wearFlip:wearF)(parts,H,{a:[H.x-8.2,sy],b:[H.x+8.2,sy],end:[H.x+5.4*ed,sy+1,H.x+7*ed,sy+6]},{S:bS,top:sy-1.4,bot:39.4,cx:28.4,view:'front',a:[H.x-8.2,sy],b:[H.x+8.2,sy],pack:[17,hp[1]-6.4,14,9]});
 const pose={soft:1,parts,decals:a,shadow:[23,44.4,15,2.4],ground:44};return dir>0?pose:flipPose(pose)}
const swapLR=f=>{const c=CO;CO={...c,patch:c.patchL,patchL:c.patch,earR:c.earL,earL:c.earR};try{return f()}finally{CO=c}};
const TRN=[.15,.4,.7,1];
LR('turn',EVEN(4,65),(dir,t,f)=>turnF({dir,u:TRN[f]}));
LR('settle',EVEN(4,65),(dir,t,f)=>turnF({dir,u:TRN[3-f]}));
// ---------- ลูกเล่นใหม่ ----------
// เกาหูด้วยขาหลัง (ราว 5.6 ครั้งต่อวินาที = รอบละ 180 ms): หัวเอียงหาเท้า ตาหยี
const scratchF=(g,s,f)=>sitF({t:0,hb:0,hy:g.h??2,hx:0,th:g.th??.2,earR:g.er??.6,earL:.1,legs:'none',tail:tailPts(33.2,41,mixA([-10,-26,-52,-78,-104],[12,4,-2,-12,-28],Math.min(1,(g.r??1)*1.8)),2.9,0,0),f:{e:g.ey||'sq',m:'w',level:1},
 more:parts=>{const r=g.r??1;parts.push(legP(lerp(21,19.6,r)),legP(lerp(27,25.6,r)));
  const[lx,ly]=g.ft||[38.4+s*.5,22.6+s*1.3],[kx,ky]=g.kn||[39.4+s*.3,32.6+s*.6],Th=(x,y)=>sdCap(x,y,32.4,38.4,kx,ky,5,3.4),Sh=(x,y)=>sdCap(x,y,kx,ky,lx+.2,ly+2.4*r,2.7,1.9),Ft=(x,y)=>sdEll(x,y,lx,ly,2.7,2.6);
  parts.push({z:2.6,R:3.4,soft:1,at:[Math.round(lx),Math.round(ly)],ground:false,cast:false,shade:false,sdf:(x,y)=>smax(smin(smin(Th(x,y),Sh(x,y),1.4),Ft(x,y),1),y-43.4,.8),mat:(x,y)=>Ft(x,y)<.4?P('paw'):P('limb'),contour:(x,y)=>y>37?false:Ft(x,y)<.6?pawLine():darkRamp(P('limb'))?RAMP[P('limb')][0]:SOFT})},
 fx:a=>{if(g.ft)return;put(a,43,16+(f>1?2:0),[[0,0],[1,-1]],FX);put(a,44,21-(f>1?1:0),[[0,0],[1,0]],FX)}});
// หัวเอียงนิ่ง หูแนบ มีแค่ขาหลังที่เกาขึ้นลง (ราว 4 ครั้งต่อวินาที)
def('scratch',EVEN(4,60),(t,f)=>scratchF({},[0,1,0,-1][f],f));
// สะบัดหัว: หัวกับตัวอยู่กับที่ หน้าหันซ้ายขวาเบาลงเรื่อยๆ หูสะบัดตามหลังหนึ่งจังหวะ แล้วนิ่ง
const SHK=[0,.8,-1,.9,-.7,.4,0,0,0];
def('shake',[90,75,75,75,80,90,100,130,160],(t,f)=>{const s=SHK[f],p=SHK[Math.max(0,f-1)],on=f<6;return sitF({t:0,hb:0,hy:on?1:0,lx:s*1.9,earL:(on?.3:.1)+p*.3,earR:(on?.3:.1)-p*.3,wag:.6,f:{e:on?'sq':'open',m:on?'flat':'w'},fx:a=>{if(f>0&&f<5){put(a,8,12,[[0,0],[-1,2],[-1,4]],FX);put(a,40,12,[[0,0],[1,2],[1,4]],FX)}}})});
// จาม くしゅん: จมูกคัน หลับตารอ …ฮะ …ฮะ (หน้าไม่เอียง) → ชิ้ว หัวพุ่งลงทั้งก้อน ตา > < ปากเล็ก ลมพุ่งสองข้างแก้ม → งงๆ กะพริบตา
// [ตา, ปาก, หัวลง, หู, ms, หางราบ, ลมพุ่ง]
const SNZ=[['open','dot',0,0,200,.2],['line','dot',0,.1,160,.5],['line','y1',0,.2,200,.8],['line','dot',0,.15,120,1],['line','y1',-1,.3,140,1],['line','o',-1,.35,260,1],['sq','dot',1,.45,50,1],['sq','dot',3,.5,90,1,1],['sq','dot',3,.5,130,1,2],['sq','dot',2,.4,150,1,3],['line','dot',1,.2,160,.8],['open','dot',0,0,260,.5],['line','dot',0,0,120,.3],['open','w',0,0,260,.1]];
def('sneeze',SNZ.map(q=>q[4]),(t,f)=>{const[e,m,hy,ear,,tk,hit]=SNZ[f],tl=[0,-16,-54,-80,-94,-122].map((d,i)=>lerp(d,[14,6,0,-4,-14,-30][i],tk));return sitF({t:0,br:f===4||f===5?1:0,hb:0,hy,sq:hit?.35:0,ear,f:{e,m},tail:tailPts(lerp(34.4,32.6,tk),41,tl,lerp(3.75,2.5,tk),0,0),
 fx:(a,by,H)=>{if(hit){const d=hit-1,x=H.x,y=H.y+DY.mouth;for(const s of[-1,1])for(const[u,v,n]of[[15,-1,2],[15,2,3],[14,5,2]]){const X=x+s*(u+d*1.4);for(let i=0;i<n;i++)put(a,Math.round(X+s*i-(s<0?1:0)),Math.round(y+v+i*(v-2)*.18+d*(v-2)*.12),[[0,0]],FX)}}}})});
// ถูแก้ม スリスリ: เดินเบียดเข้าไป ดันหัวไปหน้าแล้วถูขึ้น ตายิ้ม หางตั้งสั่นริกๆ
const RBK=[[0,2,.15],[1,3,.2],[1,3,.2],[1,1,.05],[1,0,0],[1,-1,-.1],[1,-1,-.1],[0,0,0],[0,1,.1],[0,2,.15]];
LR('rub',EVEN(10,150),(dir,t,f)=>{const[dx,dy,pt]=RBK[f];return sideF({dir,t:0,hb:0,chest:[dx*.8,dy>1?.6:0],head:{dx:.4+dx,dy,pt,ear:.45},f:{e:'happy',m:'w'},tail:(x,y)=>tailPts(x,y,[-126,-98,-91,-88,-76,-18],3.7,[0,0,1,2,4,7],t,.08),fx:a=>{const u=(t*1.4)%1;if(u<.6)heart(a,20,12-Math.round(u*8))}})});
// ทิ้งตัวลงนอน ゴロン: ย่อ → เอน → เอียงจนล้ม → ตุ้บ ตัวเด้ง → นอนตะแคงโชว์พุง (ต่อด้วย belly)
def('flop',[110,90,80,80,80,90,90,100,130],(t,f)=>f<3?sitF({sq:[.5,.7,.9][f],hb:0,hx:[0,-2,-4][f],hy:[0,1,2][f],f:{e:f<2?'happy':'sq'},ear:[.1,.1,.25][f]}):bellyF({t:0,k:0,up:[5,2,-1,0,0,0][f-3],sq:[0,0,1,.4,0,0][f-3],e:f<6?'sq':'happy',leg:f===5?1:0,fx:a=>{if(f===5||f===6)put(a,3,43,f===5?[[0,0],[1,-1],[41,-1],[42,0]]:[[-1,-1],[1,-2],[41,-2],[43,-1]],DUST)}}));
// นอนคว่ำหน้า ごめん寝: ซุกหน้าลงกับอุ้งเท้า เห็นแต่กลางหัวกับหู ก้นโด่ง หลับสนิท
def('gomen',EVEN(20,180),(t,f)=>{const br=breath(t),a=[],tw=IDLE==='flick'?1:0,H=headF({x:15.6,y:36.4,sc:.88,ear:-.35});
 const bS=(x,y)=>smax(smin(sdEll(x,y,30.6,34.4-br*.6,12.6+br*.3,9+br*.8),sdEll(x,y,20.6,37,8,6.4),4),y-43.2,1.6);
 const body={z:0,R:8,soft:1,at:[30,35],name:'body',sdf:bS,mat:(x,y)=>{const st=backSt(x,y,30,34,13);return sdEll(x,y,32,27,7,4)<0?P('patch',st):P('fur',st)}};
 const hau={z:1,R:6,soft:1,at:[36,37],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,36.4,37.4,6.6,6),bS(x,y)+.5),mat:(x,y)=>P('fur',hauSt(x,y,36.4,37.4,1)),contour:(x,y)=>x<34&&y>36?inEdge():false};
 const paw=(x0,z)=>({z,R:2.2,soft:1,at:[Math.round(x0),42],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,x0,42,3.1,2),y-43.6),mat:()=>P('paw'),contour:()=>pawLine()});
 const tl=tailF([[42.8,37],[45,40],[43.8,43],[39.4,44.3],[33.6,44.4],[28.6-tw,44-tw*1.5]],3,{r0:2.1,r1:1.7,tip:.8,base:.12});
 // หน้าคว่ำ: หัวจมพื้น เห็นแค่ครึ่งบน
 const hd=H.part,head={...hd,mat:(x,y)=>noFace(()=>hd.mat(x,y)),sdf:(x,y)=>smax(hd.sdf(x,y),y-43.4,2)},parts=[body,hau,paw(6.8,2.3),paw(24.2,2.3),head,tl];
 const z=f%20;if(z<12)zz(a,30+Math.round(z*.5),16-Math.round(z*.7),z>6);
 wearF(parts,H,{a:[27.8,28.4],b:[28.8,40.4],short:1},{S:bS,top:0,bot:41,cx:32,view:'lie',pack:[34,26,10,7],cape:[[28,27.4],[37.4,25.8],[43,34],[28.6,33.4]]},{eyes:[[-5,-4.4],[5,-4.4]]}); // แว่นดันขึ้นหน้าผาก
 return{soft:1,parts,decals:a,shadow:[26,44.2,20,2.2],ground:43}});
// ยืนสองขาชะเง้อมอง: ยืดตัวตรง อุ้งเท้าหน้าห้อยหน้าอก หูตั้ง หันซ้ายขวา
function stand2F(o={}){const k=o.k??1,L=(a,b)=>lerp(a,b,k),t=o.t||0,u=o.u||0,a=[],H=headF({x:24,y:L(23,17),lx:o.lx||0,ear:L(-.1,-.75)});
 const bS=(x,y)=>smax(smin(smin(sdEll(x,y,24,L(37.8,37.4),L(11.9,9.4),L(7.2,7.4)),sdEll(x,y,24,L(31,29),7.4,L(6.6,8)),4),sdEll(x,y,24,L(29,24),6.4,5),3),y-43.2,1);
 const body={z:0,R:7,soft:1,at:[24,33],name:'body',sdf:bS,mat:(x,y)=>{const st=sideSt(x,y,24,26)&&Math.abs(x-24)>5;return P(k<.5&&shP(x,y,1)?'patch':k<.5&&shP(x,y,-1)?'patchL':'fur',st)}};
 const bib={z:1.2,R:7,soft:1,at:[24,32],ground:false,contour:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,24,L(31.8,32.6),L(6.5,5.2),L(6.6,9)+[0,.9,.1,.9][((Math.floor(x+.5)%4)+4)%4]),bS(x,y)+.8),mat:()=>P('under')};
 const ft=s=>({z:1.5,R:2.4,soft:1,ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,24+s*L(9.8,6),42,L(2.9,3.7),L(1.7,2)),y-43.6),mat:()=>P('paw'),contour:(x,y)=>y<42?inEdge():pawLine()});
 const arm=(x0,x1,s)=>armF(L(x0+(x0<24?2.4:-2.4),x0),L(35.4,27.6),L(x0<24?21:27,x1),L(41.4,x0<24?32.4:32.8)+s*u*.5,1.7,{r0:2.5,r1:2,pr:[L(2.9,2.4),L(2.4,2.5)]});
 const parts=[body,bib,ft(-1),ft(1),H.part,arm(18.6,20.4,1),arm(29.4,27.6,-1)],face=[];
 parts.push(tailF(tailPts(L(34.4,31.6),41,[L(0,4),L(-20,-10),L(-62,-40),L(-88,-64),L(-114,-84)],L(4.4,3.2),[0,2,5,9,16],t,.08),-.5,{tip:.78}));
 faceF(face,H,{e:o.e||'open',m:'dot',look:o.look});a.push(...face);const sy=H.y+10.4;
 wearF(parts,H,{a:[H.x-8,sy],b:[H.x+8,sy],end:[H.x+4.4,sy+1,H.x+6,sy+5]},{S:bS,top:sy-1,bot:39.6,cx:24,view:'front',a:[H.x-8,sy],b:[H.x+8,sy],pack:[24,L(34.3,28),L(28,22),11]});
 return{soft:1,parts,decals:a,shadow:[24,44.4,L(15,12),2.2],ground:44}}
def('stand2',EVEN(20,130),(t,f)=>{const lk=f<4?0:f<9?1:f<11?0:f<16?-1:0;return stand2F({t,lx:lk*1.3,look:[lk,0],e:f===10?'line':'open',u:key(t,[[0,0],[.3,.8],[.5,0],[.8,.8],[1,0]])})});
// แตะจอ: ยื่นอุ้งเท้ามาหาผู้เล่น เห็นเม็ดถั่วชมพู แตะเบาๆ สองที แล้วเอียงคอรอ
def('tap',[110,90,80,90,120,70,90,110,80,100,120,300,120,100],(t,f)=>{const k=[0,.4,.8,1,1.25,1,1.05,1.3,1.05,.8,.4,0,0,0][f],tilt=f>=10&&f<13?.14:k>.6?-.07:0;return sitF({t:f/14,hb:0,hy:0,th:tilt,ear:-.4,f:{e:f===12?'line':'open',m:k>1.2?'o':'w'},legs:'feet',wag:.8,
 more:parts=>{parts.push(legP(27,0,-.2));
  const px=lerp(21,14.6,Math.min(1,k)),py=lerp(41.6,33.6,Math.min(1,k)),r=lerp(3,4.5,Math.max(0,Math.min(1,k)))+(k>1.2?.6:0);if(k<.05)parts.push({...legP(21),z:1.45});else parts.push(armF(20.4,36.6,px,py,2.5,{r0:2.7,r1:2.4+k*.5,pr:[r,r*.94]}));
  if(k>.7)parts.push({z:2.6,R:1.6,ground:false,cast:false,contour:false,sdf:(x,y)=>sdEll(x,y,px,py+1,1.9,1.4),mat:()=>P('inner')})},
 fx:a=>{const c=RAMP[P('inner')][1];if(k>.7){const px=Math.round(14.6),py=Math.round(33.6);a.push([px-3,py-1,c],[px-1,py-2,c],[px,py-2,c],[px+2,py-1,c])}if(k>1.2)put(a,8,29,[[0,0],[-1,-1],[0,8],[-1,9]],FX)}})});
// ของตกแต่งเมื่อมองจากด้านหลัง: ของบนหัวสลับข้าง · คอเห็นแค่สาย/ผ้าที่พันกับปม · เสื้อเห็นแผ่นหลัง · กระเป๋าเห็นเต็มใบ · ผ้าคลุมเต็มหลัง · แว่นเห็นแค่ขาเกี่ยวหู
function wearBack(parts,H,bS0,dx=0){if(ACC==='none')return;const n0=parts.length,bS=dx?(x,y)=>bS0(x+dx,y):bS0,M={T:(x,y)=>{const[u,v]=H.T(x,y);return[-u,v]},sc:H.sc};
 const band=(w,ramp,mat)=>AP(2.32,(x,y)=>{const u=(x-24)/9;return Math.max(Math.abs(y-(31.4+1.5*(1-u*u)))-w,Math.abs(x-24)-8.8)},ramp,{R:1.6,mat});
 const knot=(ramp,r=1.7)=>[AP(2.36,(x,y)=>Math.min(sdCap(x,y,24,33.2,21.6,37,1.1,.9),sdCap(x,y,24,33.2,26.6,36.6,1.1,.9)),ramp,{R:1.3}),AP(2.38,(x,y)=>sdEll(x,y,24,32.9,r,r*.8),ramp,{R:1.4})];
 for(const k of accL(ACC)){
  if(OMAC[k])parts.push(band(.6,'omacord'),AP(2.38,(x,y)=>sdEll(x,y,24,33,1.2,1),k,{R:1}));
  else if(k==='scarf')parts.push(band(1.9,'scarf'),...knot('scarf',2));
  else if(k==='muffler')parts.push(band(1.9,'acred',x=>fr(x/3.4)<.3?'acwhite':'acred'),AP(2.36,(x,y)=>sdCap(x,y,27.4,33.4,28.4,39.6,1.8,1.5),'acred',{R:2,mat:(x,y)=>y>39.8?(fr(x/1.6)<.5?'acred':'acwhite'):fr((y-33)/3)<.34?'acwhite':'acred'}));
  else if(k==='tenugui')parts.push(band(1.3,'acblue',x=>fr(x/2.6)<.3?'acwhite':'acblue'),...knot('acblue'));
  else if(k==='yodare')parts.push(band(.9,'acwhite'),...knot('acwhite',1.5));
  else if(k==='suzu')parts.push(band(1,'acred'),AP(2.38,(x,y)=>sdBox(x,y,24,32.9,1.3,1,.3),'acgold',{R:1}));
  else if(k==='tag')parts.push(band(1,'acbrown'),AP(2.38,(x,y)=>sdBox(x,y,24,32.9,1.3,1,.3),'acgold',{R:1}));
  else if(k==='bowtie')parts.push(band(.9,'acnavy'),AP(2.38,(x,y)=>sdBox(x,y,24,32.9,1.2,.9,.3),'acwhite',{R:1}));
  else if(k==='bow'){const b=bowPart(-7,-6.6,-.62);parts.push({...b,hd:1,sdf:(x,y)=>H.sc*b.sdf(...H.T(x,y))})}
  else if(k==='megane')parts.push({hd:1,...AP(2.3,(x,y)=>{const[u,v]=H.T(x,y),a=Math.abs(u);return sdCap(a,v,12.8,-1.6,9.6,.4,.6,.6)},'acframe',{R:.8,shade:false,contour:false})});
  else if(k==='hachimaki')parts.push(...WEAR_HEAD[k](M).map(q=>({...q,wh:1,mat:undefined})));
  else if(WEAR_HEAD[k])parts.push(...WEAR_HEAD[k](M).map(q=>({...q,wh:1})));
  else if(k==='randoseru')parts.push(...WEAR_BODY[k]({S:bS,top:30,bot:41,cx:24,view:'side',pack:[24,36,16,11.6]}).map(q=>({...q,z:2.42,wb:1})));
  else if(k==='mant')parts.push(...WEAR_BODY[k]({S:bS,cx:24,view:'side',cape:[[17,30.6],[31,30.6],[35.4,41.4],[12.6,41.4]]}).map(q=>({...q,z:2.42,wb:1})),{...band(.7,'acred'),z:2.44});
  else if(WEAR_BODY[k]){parts.push(...WEAR_BODY[k]({S:bS,top:30.4,bot:40.7,cx:60,view:'side'}).slice(0,1).map(q=>({...q,z:2.24,wb:1})));
   if(k==='happi')parts.push(AP(2.28,(x,y)=>sdEll(x,y,24,36.4,2.6,2.4),'acwhite',{R:2,contour:false,mat:(x,y)=>Math.hypot(x-24,y-36.4)<1.1?'acred':'acwhite'}));
   if(k==='rain')parts.push(AP(2.28,(x,y)=>Math.max(sdEll(x,y,24,31.6,8.2,2.6),30-y),'acyel',{R:2}))}}
 if(dx)for(let i=n0;i<parts.length;i++){const q=parts[i];if(!q.wh&&!q.hd)parts[i]={...q,sdf:(x,y)=>q.sdf(x-dx,y),...(q.mat?{mat:(x,y)=>q.mat(x-dx,y)}:{})}}}
// นั่งหันหลัง: มองออกไปไกลๆ (หรืองอน) หางกวาดพื้นช้าๆ หูหมุนฟังทีละข้าง
// k 1 = เพิ่งหันจากยืนข้าง (หันขวาแล้วหมุนออกจากจอ) → 0 นั่งหันหลังเต็มตัว
function rearF(o={}){const k=o.k||0,br=o.br||0,s=o.s||0,a=[],cx=24+k*3,H=headF({x:24+k*7,y:23+(o.hy||0),earL:o.eL||0,earR:o.eR||0,lx:(o.lx||0)+k*1.4});
 const bS=(x,y)=>smax(smin(sdEll(x,y,24-k*3.4,37.2-k*1.6,12.6+br*.35-k*2,7.8),sdEll(x,y,24+k*3.6,30.4-br*.4+k*1.6,8.2+br*.6,7),3.6),y-43.2,1);
 const E={L:H.E.L,R:H.E.R},hd={...H.part,mat:(x,y)=>{const[u,v]=H.T(x,y),sk=skullF(u,v);if(u<0&&sdTri(u,v,...E.L.o)<1.35&&sk>-2)return P('earR');if(u>0&&sdTri(u,v,...E.R.o)<1.35&&sk>-2)return P('earL');if(CO.stripe&&v<2&&v>-9&&(Math.abs(u)<.6||Math.abs(Math.abs(u)-3)<.7))return CO.stripe;if(sdEll(u,v,-6.2,-6.6,5.8,4)<0)return P('patch');if(sdEll(u,v,6.2,-6.6,5.8,4)<0)return P('patchL');return CO.fur}}; // มองจากหลัง: ซ้ายขวาสลับ ไม่เห็นในหู
 const body={z:2.2-k*.4,R:8,soft:1,at:[24,35],name:'body',sdf:bS,cast:false,shade:false,contour:(x,y)=>y<31&&Math.abs(x-cx)<9?inEdge():null,mat:(x,y)=>{const st=y>31.4&&fr((y-27+Math.abs(x-cx)*.25)/3.6)<.32&&Math.abs(x-cx)>1.4;return sdEll(x,y,16.6+k*2,33-k*2,5,4.4)<0?P('patch',st):k<.4&&sdEll(x,y,31.4-k*3,33-k*3,5,4.4)<0?P('patchL',st):P('fur',st)}};
 const tl=tailF(tailPts(25-k*11,40-k*1.4,[lerp(lerp(60,20,.5+.5*s),96,k),lerp(lerp(30,4,.5+.5*s),44,k),lerp(-4-s*10,12,k),lerp(-20-s*22,-4,k),lerp(-44-s*34,-20,k)],3.7-k*.5,0,0),3,{r0:2.3,r1:1.9,tip:.8,base:.06}),hf=s2=>({z:2.1,R:2,soft:1,ground:false,sdf:(x,y)=>Math.max(sdEll(x,y,24-k*2.4+s2*(10.8-k*1.6),42,2.8,1.7),y-43.2),mat:()=>P('paw')}),parts=[hd,body,hf(-1),hf(1),tl];
 wearBack(parts,H,bS,Math.round(k*4));
 return{soft:1,parts,decals:a,shadow:[24,44.4,16,2.4],ground:44}}
def('rear',EVEN(24,150),(t,f)=>{const br=breath(t);return rearF({br,eL:f>4&&f<8?.45:0,eR:f>13&&f<18?.45:0,lx:f>17&&f<22?-.8:0,hy:br>.55?-1:0,s:wave(t)})});
// ในกล่องกระดาษ: อุ้งเท้าเกาะขอบกล่อง โผล่หน้ามองซ้ายขวา มุดหลบแล้วโผล่ใหม่ (ส่วนใต้ขอบกล่องถูกตัดโดยฉาก)
const boxPaws=(parts,k=0)=>{for(const s of[-1,1])parts.push({z:2.5,R:2.6,soft:1,at:[24+s*9,31],ground:false,cast:false,shade:false,sdf:(x,y)=>sdEll(x,y,24.5+s*9.6,31.6+k,3.1,2.8),mat:()=>P('paw'),contour:()=>pawLine()})};
def('peek',EVEN(24,140),(t,f)=>{const lk=f<5?0:f<10?1:f<12?0:f<17?-1:0,dk=f>=18&&f<21?(f===19?4:2):0;return sitF({t,br:0,hb:0,hy:dk-(!dk&&breath(t*2)>.55?1:0),lx:lk*1.2,ear:dk?.2:-.4,tail:null,legs:'none',f:{e:f===11?'line':'open',look:[lk,0],m:'w'},more:parts=>boxPaws(parts,0)})});
def('peekZ',EVEN(20,190),(t,f)=>{const br=breath(t);return sitF({t,br,hb:0,hy:br>.6?1:2,ear:.1,tail:null,legs:'none',f:{e:'line',m:'dot'},more:parts=>boxPaws(parts,.6),fx:a=>{const z=f%20;if(z<11)zz(a,37+Math.round(z*.35),12-Math.round(z*.7),z>6)}})});
// ---------- ถูกอุ้ม / ลงพื้น ----------
// ถูกหิ้วหนังคอ: จุดจับอยู่หลังคอ (HANG_X, HANG_Y) เยื้องขวาของหัว · หัวเท่าท่านั่งและตั้งตรง ลำตัวกลมแบบโมจิหย่อนลงตามน้ำหนัก แขนสั้นห้อยหน้าอก ขาหลังเป็นตอสั้นใต้สะโพก หางโค้งออกด้านหลัง
// f 1 = กางขาเตรียมลงพื้นตอนตก · sw มุมแกว่งลำตัวรอบจุดจับ (เรเดียน บวก = ตัวไปทางขวา ขาและหางห้อยดิ่งจากจุดต่อ) · fold 0–1 เริ่มยก เท้ายังแตะพื้น ท้องและขาขึ้นไปชิดตัว (เท้าสูงขึ้นราว 8 px)
// mood = หน้าตามร่าง (HMOOD): 0 ภาพพรีวิว · 1 หูลู่ ตา > < ปากอ้า · 2 หูเอน ตาเปิด · 3 หูตั้ง หลับสบาย · kick ดิ้น (ร่าง 1): 1 ขาหลังซ้ายถีบขึ้นกับแขนขวาตะกุย · 2 สลับข้าง
const HMOOD=[{ear:.2,e:'open',m:'w'},{ear:1.05,e:'sq',m:'o'},{ear:.45,e:'open',m:'dot'},{ear:.15,e:'shut',m:'w'}];
POSES.hang=(f,sw=0,fold=0,mood=0,kick=0)=>{const M=HMOOD[mood]||HMOOD[0],sp=f===1?1:0,by=-7.5*fold,c=Math.cos(sw),s=-Math.sin(sw),H=headF({x:21.5,y:17,ear:M.ear}),face=[],a=[];
 const W=(x,y)=>{const dx=x-HANG_X,dy=y-HANG_Y;return[HANG_X+dx*c-dy*s,HANG_Y+dx*s+dy*c]},on=g=>(x,y)=>{const dx=x-HANG_X,dy=y-HANG_Y;return g(HANG_X+dx*c+dy*s,HANG_Y-dx*s+dy*c)}; // W จุดบนตัว → ภาพ · on รูปทรงบนตัวที่แกว่ง
 const st=(x,y)=>Math.abs(x-26.6)>5.2&&fr(y/2.7+.2)<.36,tor=(x,y)=>smin(sdEll(x,y,27,29.6,9.4,6.6),sdEll(x,y,26.6,34.8+by,10.8,7+by*.12),3.4);
 const body={z:0,R:7.4,soft:1,at:[27,33],name:'body',sdf:on(tor),mat:on((x,y)=>P(sdEll(x,y,32.4,31.4,4.4,4.2)<0?'patch':'fur',st(x,y)))};
 const chest={z:1.2,R:6.5,soft:1,at:[24,31],ground:false,contour:false,sdf:on((x,y)=>Math.max(sdEll(x,y,23.6,31.6+by*.6,5.4,5.6),tor(x,y)+.6)),mat:()=>P('under')};
 const hy=38.6+by,ham=hx=>({z:1,R:5.6,soft:1,at:[26,38],ground:false,sdf:on((x,y)=>Math.max(sdEll(x,y,hx,hy,4.8,4.4),tor(x,y)+.2)),mat:on((x,y)=>{const d=Math.hypot((x-hx)/1.1,y-hy);return P('fur',d>1.5&&fr(d/2.4)<.36)})});
 // ขา = ท่อนเรียวหลอมกับอุ้งเท้า [x, y, กว้าง, สูง] · edge(x, y, อยู่ในอุ้งเท้า) = สีเส้นขอบ
 const leg=([x0,y0],[x1,y1],r0,r1,pw,z,mat,edge)=>{const A=(x,y)=>sdCap(x,y,x0,y0,x1,y1,r0,r1),Pw=(x,y)=>sdEll(x,y,...pw);return{z,R:3,soft:1,ground:false,cast:false,shade:false,sdf:(x,y)=>smin(A(x,y),Pw(x,y),1.1),mat:(x,y)=>mat(Pw(x,y)<.3),contour:(x,y)=>edge(y,Pw(x,y)<.3)}};
 const arm=(bx,bY,u,ox)=>{const[xa,y0]=W(bx,bY+by*.5),x0=xa+ox*u,y1=y0+4.2+sp*.8-1.8*u,py=y1+1.4;return leg([x0,y0],[x0,y1],2.7,2.4,[x0,py,2.8,2.1],1.6,()=>P('paw'),y=>y>py-.4?pawLine():false)}; // แขนกลืนกับตัวเหมือนขาหน้าท่านั่ง เส้นขอบเฉพาะใต้อุ้งเท้า
 const hind=(bx,dx,u)=>{const[x0,yw]=W(bx,40.2+by),y0=Math.min(yw,40.2+by),x1=x0+dx,y1=y0+2.8*(1-fold*.6)-2.2*u;return leg([x0,y0],[x1,y1],2.8,2.4,[x1,y1+1.2,2.7,1.9],1.3,p=>P(p?'paw':'limb'),(y,p)=>y<y0+1.2?false:slotLine(p?'paw':'limb'))}; // ข้างที่แกว่งต่ำลงงอขาขึ้นเท่ากัน เท้าไม่ล้นกรอบ 48 px
 const u1=kick===1?1:0,u2=kick===2?1:0,[tx,tw]=W(35.4,35.8+by),ty=Math.min(tw,35.8+by),tl={...tail([[tx,ty],[tx+2.8,ty+2.2],[tx+4.4,ty+5.4],[tx+4.7,ty+7.8],[tx+3.8,ty+9.1]],1.9,1.2,-.5,{tip:.78}),soft:1,R:2.6,at:[38,38]};
 const parts=[body,chest,H.part,ham(20.4),ham(32),arm(18.8,28.8,u2,-.8),arm(28.4,29.2,u1,.8),hind(19.8,-.9-1.4*sp-1.6*u1,u1),hind(32,.4+1.4*sp+1.6*u2,u2),tl],nA=[13.2,26.6],nB=[29.8,26.6];
 faceF(face,H,{e:M.e,m:M.m});a.push(...veil(face,parts));wearF(parts,H,{a:nA,b:nB},{S:body.sdf,top:25.6,bot:38.6+by,cx:23.8,view:'front',a:nA,b:nB,pack:[27,29,30,12]});
 return{soft:1,parts,decals:a,shadow:null,ground:0}};
// ลงพื้นหลังตก: ย่อตัวรับแรง (เฟรม 0 ย่อมาก · 1 คืนตัว) แล้วนั่ง
POSES.land=f=>sitF({sq:[.95,.35][f],hb:0,hy:0,ear:[.5,.2][f],tail:tailPts(34,41,[4,-20,-60,-88,-100],3.7,0,0),f:{e:f?'open':'line',m:'dot'}});
// ---------- ท่าเชื่อม: ล้มตัวนอนและลุกขึ้น ----------
// ทรงเดียววาดได้ตั้งแต่นั่งถึงนอน: ค่าของแต่ละท่าหลักเป็นตัวเลขชุดเดียวกัน แล้วไล่ค่าระหว่างกัน (ตัว 3 ก้อน สะโพก ขาหน้า ขาหลัง หาง)
// H หัว [x y ย่อ หู] · A ตัว · C อก · R ก้น · h g สะโพกขวา/ซ้าย · f e เท้าหลังขวา/ซ้าย · p q ขาหน้า [ไหล่ x y, อุ้งเท้า x y, กว้าง สูง] · b แผงอก · T หาง · m n แต้มขวา/ซ้าย · F [พื้น มน หลอม]
const TF0=tailPts(35.2,39.8,[24,78,158,180,185],3.7,0,0),LK={
 sit:{H:[24,23,1,.1,0],A:[24,37.8,11.9,7.2],C:[24,31.6,7.4,6.6],R:[28,39,6.5,4.6],h:[33,39,5.3,5.2],g:[15,39,5.3,5.2],f:[34.2,42,2.9,1.7],e:[13.8,42,2.9,1.7],p:[21,35.8,21,41.6,3.05,2.35,2.3],q:[27,35.8,27,41.6,3.05,2.35,2.3],b:[24,32.4,6.5,6.2],T:TF0,m:[32.6,32.4,4.8,4.3],n:[15.4,32.4,4.8,4.3],F:[43.2,.8,3.4]},
 crouch:{H:[21,27,1,.08,0],A:[26,37.5,12.8,7.2],C:[20.6,34.8,7.4,6.6],R:[31,38.6,7.4,5.2],h:[34.4,38.8,5.8,5.3],g:[17,40,4,3.6],f:[33,42,3,1.7],e:[17,42,2.4,1.4],p:[18.4,37.4,15.6,41.6,3.1,2.2,2.2],q:[24,37.4,22.8,41.6,3.1,2.2,2.2],b:[20.6,35,6,5.6],T:TF0,m:[32,29.6,5.8,3.8],n:[17,34,1.4,1],F:[43.1,1.4,3.8]},
 fuse:{H:[18,27.4,1,.03,0],A:[29,35.8,14,8],C:[17.8,37,7.4,6.6],R:[35.4,37.4,8.2,6],h:[36,38,6.6,5.6],g:[22,40.6,2,1.6],f:[30,41.8,3.2,1.7],e:[22,42,1.4,1],p:[15,38.6,11.6,41.5,3.2,2.1,2],q:[20,38.6,19,41.5,3.2,2.1,2],b:[17,37.4,5.8,4.6],T:[[42.8,37.8],[45,40.4],[43.4,43.2],[38.6,44.2],[32.6,44.3],[27.8,43.8]],m:[32,28.4,7.2,3.8],n:[20,33,1,.8],F:[43,2.2,4]},
 curl:{H:[17,32,.9,.06,-.03],A:[28.6,34.6,13.6,9],C:[20,37.6,7,5],R:[36,36.8,8.6,6.4],h:[35.6,37.2,7,6],g:[22,40.6,2,1.6],f:[27.8,40.9,3.3,2.1],e:[24,42,1.4,1],p:[12,41,11.8,41.2,3.2,2.2,1.3],q:[18.8,41,18.6,41.2,3.2,2.2,1.3],b:[18,38,5,4],T:[[43,36.6],[45.2,39.6],[44,42.8],[39.6,44.2],[33.6,44.4],[28.4,44]],m:[31,27,7.4,4],n:[20,33,1,.8],F:[43,1.4,4]},
 ball:{H:[18,33,.86,.1,-.1],A:[25,32.4,15.4,11.6],C:[20,37.6,6,5],R:[33,36,7.4,7],h:[33.4,35.4,7,6.6],g:[24,40,1.6,1.4],f:[30,41,2,1.2],e:[24,41.6,1,.8],p:[20,41.8,20,41.8,1.2,1,.4],q:[24,41.8,24,41.8,1.2,1,.4],b:[18,38,4,3],T:[[38,37.4],[37,40.6],[32.6,42.2],[26.4,42.2],[20.8,41],[17.4,39]],m:[30,23.6,7.6,4.4],n:[20,33,1,.8],F:[43.4,2,4]},
 loaf:{H:[18,27,1,.02,0],A:[29,35.4,14.4,8.4],C:[17.6,37,7.4,6.6],R:[35.6,37.4,8.4,6.2],h:[36,38,6.6,5.6],g:[22,40.6,2,1.6],f:[31,42,2,1.1],e:[22,42,1.4,1],p:[14.4,41.6,13.8,42.4,3.4,1.7,1.2],q:[20.2,41.6,20.4,42.4,3.4,1.7,1.2],b:[17.4,35.6,5.6,6],T:[[42.6,38.4],[44.8,40.8],[43,43.4],[38,44.2],[32,44.2],[27.4,43.6]],m:[32,28.4,7.2,3.8],n:[20,33,1,.8],F:[43,2.6,4]},
 gomen:{H:[16,36.4,.88,-.35,0],A:[30.6,34.4,12.6,9],C:[20.6,37,8,6.4],R:[36.6,37.4,7,6],h:[36.4,37.4,6.6,6],g:[24,40,1.6,1.4],f:[31,42,2,1.1],e:[24,42,1,.8],p:[8,41.6,6.8,42,3.1,2,1.3],q:[23,41.6,24.2,42,3.1,2,1.3],b:[18,38,4,3],T:[[42.8,37],[45,40],[43.8,43],[39.4,44.3],[33.6,44.4],[28.6,44]],m:[32,27,7,4],n:[20,33,1,.8],F:[43.2,1.6,4]},
 // อาบแดด: หัวไปทางขวา ก้นกับหางไปทางซ้าย
 croK:{H:[27.4,26,.98,.06,0],A:[23,37.4,12.6,7.2],C:[27.4,34.4,7.2,6.6],R:[17,38.6,7,5.2],h:[31,40,4,3.6],g:[14.2,38.8,5.9,5.3],f:[30,42,2.4,1.4],e:[16.6,42,3,1.7],p:[25.6,37.4,28,41.7,3,2.2,2.2],q:[31,37.4,34,41.7,3,2.2,2.2],b:[27.6,34.8,5.8,5.6],T:[[20,41],[14,41.6],[10,42.4],[8,43],[9,43.8],[12,44]],m:[28,32,2,1.4],n:[19,30.4,5.8,3.6],F:[43.1,1.2,3.8]},
 bask:{H:[33,27,.94,.04,0],A:[20,36.4,12.6,7.4],C:[30,36.4,6.8,6.6],R:[14,37.6,7.4,5.8],h:[27,40.6,2,1.6],g:[13.6,38,6.4,5.6],f:[27,42,1.4,1],e:[19.4,42,3,1.6],p:[30,40.4,37.4,42,2.8,2,2],q:[32,40.4,40.6,41.4,2.8,2,2],b:[32,37.4,4.8,4.4],T:[[9,38.6],[6,40.6],[5.2,43],[9.4,44.2],[15.4,44.2],[20.6,43.6]],m:[26,33,1,.8],n:[17,30.4,6.6,3.4],F:[43.2,1.8,4]}};
const mixK=(a,b,k)=>Object.fromEntries(Object.keys(a).map(q=>[q,a[q].map((v,i)=>Array.isArray(v)?v.map((w,j)=>lerp(w,b[q][i][j],k)):lerp(v,b[q][i],k))]));
// path = ลำดับท่าหลัก · u = อยู่ตรงไหนของลำดับ (1.5 = ครึ่งทางระหว่างตัวที่สองกับสาม)
const atK=(path,u)=>{const i=clamp(Math.floor(u),0,path.length-2);return mixK(LK[path[i]],LK[path[i+1]],clamp(u-i,0,1))};
// o: e ตา · m ปาก · sq ยุบตัวรับน้ำหนัก · dx ส่ายก้น · lie เสื้อผ้าแบบท่านอน · R หันขวา (อาบแดด)
function lieM(G,o={}){const a=[],sq=o.sq||0,dx=o.dx||0,[fl,rd,kk]=G.F,H=headF({x:G.H[0]+(o.hx||0),y:G.H[1]+(o.hy||0)+sq,sc:G.H[2],ear:G.H[3]+(o.ear||0),th:G.H[4]+(o.th||0),lx:o.lx}),E=(x,y,q,sx=0,sy=0)=>sdEll(x,y,q[0]+sx,q[1]+sy,q[2],q[3]),down=H.y>29,R=o.R;
 const spot=(x,y)=>E(x,y,G.m)<0?'patch':E(x,y,G.n)<0?'patchL':'fur';
 const bS=(x,y)=>smax(smin(smin(E(x,y,[G.A[0]+dx*.6,G.A[1]+sq*.7,G.A[2]+sq*.5,G.A[3]-sq*.5]),E(x,y,G.C,0,sq*.5),kk),E(x,y,G.R,dx,sq*.4),kk),y-fl,rd);
 const body={z:0,R:7.8,soft:1,at:[Math.round(G.A[0]),36],name:'body',sdf:bS,mat:(x,y)=>{const up=G.H[1]<26.5,st=up?sideSt(x,y,G.C[0],G.C[1]-1.6):(R?x<G.C[0]-3:x>G.C[0]+3.4)&&backSt(x,y,G.A[0],G.A[1]-.4,G.A[2]+.4);return P(spot(x,y),st)}};
 const hip=(q,s)=>({z:1,R:5.8,soft:1,at:[Math.round(q[0]),Math.round(q[1])],ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(E(x,y,q,dx,0),bS(x,y)+.5),mat:(x,y)=>P(G.H[1]<26.5?spot(x,y):'fur',hauSt(x,y,q[0]+dx,q[1],s)),contour:(x,y)=>q[2]>3&&(q[0]+dx-x)*s>1.6&&y>q[1]-2.2?inEdge():false});
 const foot=q=>({z:1.1,R:2,soft:1,ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(E(x,y,q,dx*.5,0),y-43.2),mat:()=>P('paw'),contour:(x,y)=>q[2]>1.6&&y<42.4?inEdge():false});
 const bib={z:1.2,R:6,soft:1,at:[Math.round(G.b[0]),36],ground:false,contour:false,cast:false,shade:false,sdf:(x,y)=>Math.max(sdEll(x,y,G.b[0],G.b[1],G.b[2],G.b[3]+[0,1,.2,1][((Math.floor(x+.5)%4)+4)%4]*.7),bS(x,y)+.6),mat:()=>P('under')};
 const cut=dressed()&&!down?39.4:-9,fore=(q,z,dim)=>({z,R:2.8,soft:1,dim,at:[Math.round(q[2]),41],ground:false,skipUp:!down,cast:false,shade:false,name:'fore',sdf:(x,y)=>Math.max(cut-y,smin(sdCap(x,y,q[0],q[1],q[2],q[3]-.6,q[6],q[6]*.9),sdEll(x,y,q[2],q[3],q[4],q[5]),1),y-43.5),mat:(x,y)=>sdEll(x,y,q[2],q[3],q[4],q[5])<.5||G.H[1]<28.5?P('paw'):P('limb'),contour:(x,y)=>down||y>40.4?pawLine():y>q[1]+1&&Math.abs(x-lerp(q[0],q[2],clamp((y-q[1])/(q[3]-q[1]),0,1)))>1.5?inEdge():false});
 if(o.e==='none'){const hm=H.part.mat;H.part.mat=(x,y)=>noFace(()=>hm(x,y))}
 const zf=down&&!R?2.4:1.5,parts=[body,hip(G.h,1),hip(G.g,-1),foot(G.f),foot(G.e),bib,fore(G.p,zf),fore(G.q,R&&G.H[0]>31?-.4:zf+.05,R&&G.H[0]>31?1:0),H.part],face=[];
 const T=G.T.map(([x,y],i)=>fitP([x+(i<2?dx*.6:0),y]));parts.push(tailF(T,o.tz??3,{r0:2.1,r1:1.7,tip:.8,base:.12}));
 faceF(face,H,{e:o.e==='none'?[null,null]:o.e||'sm',m:o.m||(G.H[1]>30?'dot':'w'),look:o.look,nose:o.nose,hide:o.hide});a.push(...veil(face,parts,2.06));if(o.fx)o.fx(a,H);
 const sy=H.y+10.4*H.sc,up=!down,side=R?-1:1,N=up?{a:[H.x-8.2,sy],b:[H.x+8.2,sy],short:1}:{a:[H.x+12.1*H.sc*side,H.y-3.8],b:[H.x+13.6*H.sc*side,H.y+6.6],short:1},cx=G.A[0]+(R?-1:2);
 wearF(parts,H,N,G.H[1]<26.5?{S:bS,top:sy-2,bot:40.4,cx:G.C[0],view:'front',a:N.a,b:N.b,pack:[G.C[0],33.6,26,10]}:{S:bS,top:0,bot:41,cx,view:'lie',pack:[cx+3*side,27.2,10,7],cape:[[cx-5.6*side,28.6],[cx+5*side,27],[cx+12.4*side,34.4],[cx-5*side,34.6]]});
 return{soft:1,parts,decals:a,shadow:[lerp(24,G.A[0]-2,clamp((G.H[1]-23)/5,0,1)),44.2,18,2.4],ground:43}}
// แถวเฟรม [u, ตา, ms, ค่าเพิ่ม]
const lieD=(k,path,F,base={})=>{LU[k]=F.map(q=>q[0]);def(k,F.map(q=>q[2]),(t,f)=>{const[u,e,,o]=F[f];return lieM(atK(path,u),{e,...base,...o})})};
const LAY={C:['sit','crouch','fuse','curl','ball'],L:['sit','crouch','fuse','loaf'],G:['sit','crouch','fuse','gomen'],K:['sit','croK','bask']};
const DOWN=[[.3,'sm',110],[.65,'sm',100],[1,'sm',100],[1.35,'sm',100],[1.7,'sm',100],[2,'sm',130,{sq:.8}]],UP=[[1.6,'low',100],[1.2,'low',90],[.75,'low',90],[.3,'low',100]],HID={m:'none',nose:false};
// นอนขด: ย่อ หมอบ มองรอบๆ กะพริบ แล้ววางหัวบนอุ้งเท้า ถอนหายใจ
lieD('lieC',LAY.C,[...DOWN,[2,'low',380],[2,'line',130],[2,'sm',320],[2.25,'ln2',140],[2.5,'ln2',140],[2.75,'line',150],[3,'line',180,{sq:.6}],[3,'line',260]]);
// ขดแน่นขึ้นเป็นวง: ผงกหัว ส่ายก้นหาที่ ม้วนตัว เอาหางปิดจมูก
lieD('lieB',LAY.C,[[3,'ln2',220],[2.8,'ln2',150],[3.05,'ln2',130,{dx:.8}],[3.3,'line',130,{dx:-.6}],[3.55,'line',130],[3.8,'line',140,HID],[4,'line',200,{sq:.6,...HID}]]);
// ตื่น: ตาค่อยๆ ลืม เงยหัว กะพริบ แล้วยันตัวขึ้นนั่ง
lieD('upC',LAY.C,[[3,'line',180,{ear:-.3}],[3,'ln2',180],[3,'sm',260],[2.7,'sm',120],[2.35,'low',120],[2,'low',300],[2,'line',120],[2,'low',220],...UP]);
lieD('upB',LAY.C,[[4,'line',200,{ear:-.3,...HID}],[3.75,'ln2',140,HID],[3.45,'ln2',130],[3.2,'sm',130],[3,'sm',240],[2.7,'sm',120],[2.35,'low',120],[2,'low',300],[2,'line',120],[2,'low',220],...UP]);
// ท่าขนมปัง: หมอบแล้วซุกขาทีละข้าง
lieD('lieL',LAY.L,[...DOWN,[2,'low',260],[2.35,'low',130,{dx:.8,m:'none'}],[2.7,'low',130,{dx:-.8,m:'none'}],[3,'low',200,{sq:.5,m:'none'}]]);
lieD('upL',LAY.L,[[2.6,'low',120,{m:'none'}],[2.2,'low',120,{m:'none'}],[2,'low',160],...UP]);
// คว่ำหน้า: หมอบ ตาหรี่ แล้วหน้าค่อยๆ ทิ่มลงอุ้งเท้า
lieD('lieG',LAY.G,[...DOWN,[2,'sm',300],[2.2,'ln2',160],[2.4,'line',160],[2.2,'ln2',180],[2.36,'line',90],[2.5,'line',120],[2.75,'line',120],[2.9,'line',100],[3,'none',240,{sq:.5,...HID}]]);
lieD('upG',LAY.G,[[3,'none',120,HID],[2.85,'line',140],[2.62,'line',110],[2.42,'ln2',100],[2.2,'ln2',110],[2,'sm',220],[2,'line',110],[2,'low',180],...UP]);
// อาบแดด: เอนไปทางขวา ยืดขาหน้าออก
lieD('lieK',LAY.K,[[.3,'low',110],[.65,'low',100],[1,'sm',100],[1.3,'sm',100],[1.6,'sm',110],[1.85,'sm',120],[2,'sm',160,{sq:.6}],[2,'ln2',240],[2,'line',260]],{R:1});
lieD('upK',LAY.K,[[2,'ln2',200],[2,'sm',240],[1.7,'low',120],[1.35,'low',100],[1,'low',100],[.6,'low',100],[.25,'low',100]],{R:1});
// หางจากข้างตัวกวาดลงมาโอบหน้าเท้า (นั่ง ↔ สัปหงก)
def('wrap',[80,80,80,90],(t,f)=>{const T=[()=>tailPts(34.4,41,[2,-4,-24,-42,-54,-74],3.3,0,0),()=>tailPts(34,41.2,[10,6,2,-6,-18,-30],2.45,0,0),()=>tailPts(34.6,41,[16,40,80,130,170,180],2.7,0,0),()=>tailPts(35,40.4,[22,66,132,172,180,184],3,0,0)][f]();return sitF({t:0,hb:0,hy:0,tailFront:f>1,tail:f>1?{pts:T,o:{r0:2,r1:1.5}}:T,f:{e:'low',m:'w'}})});
// ---------- เฟรมระหว่างทาง: นั่ง/ยืน → เริ่มท่า (ตอนเลิกท่าเล่นย้อนกลับ) ----------
// ก้มลงดม · ลดตัวหมอบ
const IK=[.25,.5,.75];
LR('snIn',EVEN(4,65),(dir,t,f)=>sniffF(dir,[.2,.4,.6,.8][f],0));
LR('crIn',[75,75,75],(dir,t,f)=>crouchF(dir,IK[f]));
// 0 เบรกหลังวิ่ง (ก้นต่ำ ขาหน้ายันพื้น ฝุ่นที่เท้า) · 1 คืนตัวขึ้นยืน · 2 ย่อถีบออกวิ่ง
const BRK=[{hip:[-.8,1.6],chest:[-1.2,-.2],fl:41.8,G:[4.6,3.4,1.8,.8],h:[-.6,-1,.5,-.05],e:'big',tl:.1},{hip:[-.3,.8],chest:[-.5,0],fl:41.2,G:[2,1.4,.8,.3],h:[-.3,0,.2,0],e:'open',tl:.6},{hip:[-1,1],chest:[.2,1.2],fl:41.4,G:[1.4,.4,-1,-1.6],h:[0,0,.3,.04],e:'big',tl:.6}];
LR('brk',[70,80,60],(dir,t,f)=>{const q=BRK[f];return sideF({dir,hip:q.hip,chest:q.chest,floor:q.fl,G:q.G.map(v=>[v,0,0]),head:{dx:q.h[0],dy:q.h[1],ear:q.h[2],pt:q.h[3]},f:{e:q.e,m:'dot'},tail:(x,y)=>tailPts(x,y,mixA([-172,-166,-156,-140,-124],[-158,-130,-104,-84,-50],q.tl),lerp(3.4,4.1,q.tl),0,0),fx:a=>{if(f===0)put(a,42,42,[[0,0],[1,-1],[2,0],[4,-1]],DUST)}})});
// ยืนสามส่วนสี่ค้าง (หมุนตัวก่อนนอน) · กลับตัวโดยไม่ต้องนั่ง: ขวา → หน้าตรง → ซ้าย
LR('tq',[200],dir=>turnF({dir,u:1}));
def('ut',EVEN(6,55),(t,f)=>turnF({dir:f<3?1:-1,u:[.95,.6,.2,.2,.6,.95][f],st:1}));
// ยืนสองขา · หมุนตัวหันหลัง
def('st2In',[80,80,80],(t,f)=>stand2F({k:[.25,.55,.82][f]}));
def('rrIn',[85,85,85],(t,f)=>rearF({k:[.9,.6,.28][f]}));
// ยกอุ้งเท้าหน้าขึ้นมาเลีย
def('grIn',[85,85,85],(t,f)=>groomF(0,[{h:0,p:[28.4,40.6],ey:'open',m:'w'},{h:1,p:[29.4,38.2],ey:'low',m:'w'},{h:2,p:[28,36.2],ey:'sm',m:'smile'}][f]));
// ชูขาหลังขึ้นมาเลีย · ยกขาหลังขึ้นมาเกาหู
def('glIn',[85,85,85],(t,f)=>legUpF(0,-1,[{h:0,x:0,o:0,ft:[11.6,40],kn:[15.8,38.6],ey:'open',r:.3},{h:1,x:1,o:0,ft:[8.6,33.6],kn:[13.8,34.4],ey:'low',r:.6},{h:1,x:2,o:0,ft:[8.8,26.4],kn:[13.4,31.2],ey:'sm',r:.9}][f]));
def('scIn',[80,80,80],(t,f)=>scratchF([{h:0,th:0,er:.1,ft:[37.4,40.6],kn:[36.6,39.4],ey:'open',r:.3},{h:1,th:.05,er:.3,ft:[41.4,34],kn:[39.2,36.6],ey:'low',r:.6},{h:1,th:.15,er:.5,ft:[40.4,28.6],kn:[40.2,34],ey:'sm',r:.9}][f],0,0));
// ยกสองอุ้งเท้าขึ้นปิดปาก หางกวาดมาโอบเท้า
def('shIn',[80,80,80],(t,f)=>sitF({t:0,hb:0,hy:0,ear:[.05,.12,.18][f],legs:'feet',tailFront:f>0,cover:1,f:{e:f?'low':'open',m:f>1?'none':'dot',bl:f>1?2:1},
 tail:[()=>tailPts(34.2,41,[8,2,-6,-20,-36],2.7,0,0),()=>({pts:tailPts(34.6,41,[16,40,80,130,170,180],2.7,0,0),o:{r0:2,r1:1.5}}),()=>({pts:tailPts(35,40.4,[22,66,132,172,180,184],3,0,0),o:{r0:2,r1:1.5}})][f](),
 more:parts=>{for(const s of[-1,1])parts.push(armF(24+s*6.4,37,24+s*[3.4,3.2,3.1][f],[41,37.4,33.6][f],s<0?2.5:2.55,{pr:[2.9,2.6],from:35.4}))}}));
// หยิบข้าวปั้นขึ้นมา · กางหนังสือ
def('etIn',[90,90],(t,f)=>eatF(0,0,[1.7,.8][f]));def('etOut',[90,90],(t,f)=>eatF(0,0,[.9,2][f],true)); // กินหมดแล้ว: อุ้งเท้าเปล่าวางลง
def('rdIn',[90,90],(t,f)=>readF(0,0,[.4,.72][f]));
// เงยหัวจากสัปหงก: เฟรม = หัวต่ำกว่าปกติกี่จุด
def('nod',EVEN(5,70),(t,f)=>sitF({t:0,br:.3,hb:0,hy:f,ear:f*.07,tailFront:true,tail:tailFront(0,.6),f:{e:f>2?'ln2':'sm',m:'w'}}));
}
const KEYS=Object.keys(DUR);
function draw(ctx,g){ctx.clearRect(0,0,W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]){ctx.fillStyle=g[y][x];ctx.fillRect(x,y,1,1)}}
// ---------- แกนของแอป: ไม่มีปุ่มหรือหน้าเดโม ----------
// ตัวช่วยวาดที่ไฟล์ของแต่ละชนิดใช้ (PixelCat.species) และร่างท่าในหน้าพรีวิว (_t.lib)
const LIB={sdBox,sdEll,sdCap,sdTri,smin,ear,tail,flipPose,P,put,blush,zz,heart,sparkle,bowPart,accWear,omaP,omaK,AH,RAMP,EYE,IRIS,NOSE,BLUSH,FX,HEART,GOLD,RED,TEAR,TONGUE,DUST:()=>DUST,fr,get ACC(){return ACC},get IDLE(){return IDLE},get CO(){return CO}};
const S={theme:'light',coat:'cream',acc:'none',stage:1,sp:0,hold:''}; // stage = ร่างตามความสนิท 1–3 (จาก js/pet.js)
// จำผลไว้ไม่เกิน max รายการ ที่ไม่ได้ใช้นานสุดออกก่อน
const keep=(m,id,max,make)=>{let v=m.get(id);if(v===undefined){if(m.size>=max)m.delete(m.keys().next().value);v=make()}else m.delete(id);m.set(id,v);return v};
const PICS=new Map(),SPR=new Map(),PIC_MAX=400,SPR_MAX=600;
// ---------- ชนิดสัตว์ (docs/split/pets.md หัวข้อโครงระยะ 2) ----------
// ฉาก ตัวควบคุม และการแตะใช้ร่วมกันทุกชนิด · แต่ละชนิดลงทะเบียนภาพและค่าประจำชนิดด้วย PixelCat.species(เลข M.pet.sp, lib => ({...}))
//   name ชื่อ · poses {ท่า: เฟรม → รูปทรง} (ใส่ท่า …R อย่างเดียวได้ ท่า …L กลับด้านให้) · dur {ท่า: [ms ต่อเฟรม]} · coats ลายขน · coat ลายเริ่มต้น · gait ระยะก้าว (hop = กระโดดแทนก้าว ดู hopStep) · draft = ยังวาดไม่ครบทุกท่า: ลงทะเบียนได้ แต่เรียกท่าที่ขาดแล้ว error
//   soft = สัตว์รุ่นนุ่ม: เล่นเฟรมระหว่างทางทุกครั้งที่เปลี่ยนท่า มีลูกเล่นเกิดเอง งีบหลายแบบ และท่าย่อยหลายจังหวะ · ต้องมี links (ผังท่าเชื่อม ดู navOf) tricks naps · ของแมวอยู่ใต้ navOf และ TRW
//     tricks {ชื่อ: { w น้ำหนักสุ่ม (เลข หรือ C → เลข), go(C) }} C = CTL() · ชื่อ flop = พลิกโชว์พุง เล่นต่อจากถูกลูบหัวด้วย · naps {ท่างีบ: น้ำหนัก} · tight ท่าขดแน่นต่อจาก curl · sulk ท่าเมินหลังถูกแตะถี่ · leave(ท่า, เฟรม, จุดหมาย) เฟรมที่เล่นก่อนออกจากท่า · prog {ท่า: ลำดับ} แบบ LU
//     calm [ท่า] ที่ถูกแตะแล้วตอบทันทีแม้กำลังเล่นอยู่ · rest {ท่าหลับเฉพาะชนิด: [ท่าย่อย]} · bare [ท่า] ที่เห็นพุง แตะตัว = แตะพุง
//   voice เสียงของแมว → เสียงของชนิดนี้ · beg ท่าตอนขออาหาร · still {ท่า: เฟรม} ภาพที่ค้างเมื่อปิดอนิเมชัน (ไม่ใส่ = เฟรมแรก) · hold [x, y] จุดจับตอนเริ่มยกเทียบมุมซ้ายบนของภาพท่านั่ง (ไม่ใส่ = ของแมว) ท่า hang(f, มุม, พับ, หน้า, ดิ้น, แบบ) หมุนรอบ HANG_X HANG_Y · holds ท่าอุ้มแบบพิเศษ { รหัส: ชื่อ } เลือกด้วย mount({ hold }) ต้องมีท่า land_<รหัส> · chase = เห็นผีเสื้อแล้ววิ่งไปดม แทนการซุ่มตะปบ · off พฤติกรรมที่ชนิดนี้ไม่มี (คีย์ของ BEHAV)
//   toys = ตัวตั้งของเล่นของชนิดนี้เอง toys(CTL) → { go arrive idle down reset step(dt) key(A) inside(ท่า) pose(ท่า) acc(ของที่ใส่) clip(c) unclip(c,sk) back(c,sk,A) front(c,sk,A) } และที่ออนเซ็น bath(อยู่ในถังเลยไหม) wash(ผืนผ้าใบ, ค่า) · มีช่องนี้ = ห้องไม่วาดของเล่นแมว และไม่ต้องมีท่าเล่นของแมว (คีย์ของที่ซื้อใช้ชุดเดียวกัน: ball wand tower)
// BEHAV = ท่าที่ใช้เฉพาะพฤติกรรมนั้น ปิดพฤติกรรมแล้วไม่ต้องมีท่า · BASE = ท่าที่ทุกชนิดต้องมี (ท่าเชื่อมและลูกเล่นตรวจจากช่องของชนิดที่ soft)
const JUMP=['crouchR','crouchL','pounceR','pounceL','pinR','pinL'],BEHAV={hunt:JUMP,ball:JUMP,wand:['crouchR','pounceR','pinR'],tower:['crouchL','crouchR','pounceR','leapUpR','leapUpL'],daruma:['crouchR','batR','batL'],knead:['knead'],lift:['hang','land']},OWNTOY=['ball','wand','tower'];
const BASE=[...'sit think read happy sad curl doze eat shy curious belly groomLeg groom pet annoyed slowBlink yawn birdwatch startle bask lash'.split(' '),...'walk walkUp run turn stand stretch hind sniff'.split(' ').flatMap(k=>[k+'R',k+'L'])];
const SPS={0:{name:'แมว',soft:1,poses:POSES,dur:DUR,coats:COATS,coat:'cream',voice:t=>t,beg:'tap',still:{curious:7,slowBlink:10,doze:2,tap:4},off:{},calm:['rear','belly','stand2'],bare:['belly','bask'],naps:{doze:40,loaf:46,gomen:14},tight:'ball',sulk:'rear',prog:LU}},spOf=n=>SPS[n]||SPS[0],SX=()=>spOf(S.sp);
function species(n,def){const X={beg:'curious',off:{},voice:t=>t,calm:['belly'],bare:['belly','bask'],...def(LIB)},need=new Set(BASE);
 Object.entries(BEHAV).forEach(([b,L])=>{if(!X.off[b]&&!(b==='hunt'&&X.chase)&&!(X.toys&&OWNTOY.includes(b)))L.forEach(k=>need.add(k))});need.add(X.beg);X.poses={...X.poses};X.dur={...X.dur};
 KEYS.filter(k=>/L$/.test(k)).forEach(k=>{const r=k.replace(/L$/,'R');if(!X.poses[k]&&X.poses[r]){X.poses[k]=f=>flipPose(X.poses[r](f));X.dur[k]=X.dur[r]}});
 const miss=[...need].filter(k=>!X.poses[k]);if(miss.length&&!X.draft)throw new Error(`ชนิดสัตว์ "${X.name}" ขาดท่า: ${miss.join(' ')} · วาดให้ครบ หรือปิดพฤติกรรมใน off`);
 const nd=[...need].filter(k=>X.poses[k]&&!BEHAV.lift.includes(k)&&!X.dur[k]);if(nd.length)throw new Error(`ชนิดสัตว์ "${X.name}" ขาดจังหวะเฟรม (dur) ของท่า: ${nd.join(' ')}`);
 if(!X.coats[X.coat])throw new Error(`ชนิดสัตว์ "${X.name}" ไม่มีลายเริ่มต้น "${X.coat}" ใน coats`);if(X.soft)softOf(X);if(X.toys)X.toys=X.toys(CTL());SPS[n]=X}
// ตรวจช่องของสัตว์รุ่นนุ่มตอนลงทะเบียน แล้วสร้างผังท่าเชื่อม nav
function softOf(X){const bad=m=>{throw new Error(`ชนิดสัตว์ "${X.name}" รุ่นนุ่ม (soft) ${m}`)},lack=['links','tricks','naps'].filter(k=>!X[k]);if(lack.length)bad('ขาดช่อง: '+lack.join(' '));
 for(const[slot,L]of Object.entries({naps:Object.keys(X.naps),tight:[X.tight],sulk:[X.sulk],calm:X.calm,bare:X.bare,rest:Object.keys(X.rest||{}),still:Object.keys(X.still||{})})){const no=L.filter(k=>k&&!X.poses[k]);if(no.length)bad(`ช่อง ${slot} อ้างท่าที่ไม่มี: ${no.join(' ')}`)}
 const odd=Object.entries(X.tricks).filter(([,q])=>typeof q.go!=='function'||!(typeof q.w==='function'||q.w>0)).map(([k])=>k);if(odd.length)bad(`ลูกเล่นต้องมีน้ำหนัก w และ go: ${odd.join(' ')}`);X.nav=navOf(X)}
// ประกอบรูปทรงของท่า k เฟรม f ตามโหมดสี ลาย ของตกแต่ง และท่าย่อย แล้วส่งให้ use (วาด หรือวัดตำแหน่งชิ้น)
function posed(k,f,tm,coat,acc,idle,sp,use){const X=spOf(sp);if(!X.poses[k])throw new Error(`ชนิดสัตว์ "${X.name}" ไม่ได้ลงทะเบียนท่า "${k}"`);
 applyTheme(tm);CO=X.coats[coat]||X.coats[X.coat];ACC=acc;IDLE=idle;try{return use(X.poses[k](f))}finally{IDLE=null}}
function frame(k,f,tm,coat=S.coat,acc=S.acc,idle=null,sp=S.sp){return keep(PICS,[tm,coat,acc,k,f,idle,sp].join('|'),PIC_MAX,()=>posed(k,f,tm,coat,acc,idle,sp,render))}
const RM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches; // ผู้ใช้ปิดแอนิเมชันในระบบ: นั่งนิ่ง (ยังแตะได้)
let playing=!RM;
// ท่าที่ใช้ท่าย่อยแบบสุ่มได้ และช่วงเวลาสุ่มของแต่ละท่าย่อย (ms)
// ท่าย่อยแบบสุ่ม: blink กะพริบ · twitchL/twitchR หูกระดิกข้างเดียว สองทีติดกันแบบแมวจริง (สุ่มข้าง) · flick สะบัดปลายหาง · เฉพาะสัตว์รุ่นนุ่ม: look เหลือบมองข้างตอนนั่งเฉยๆ · dream เท้ากับปากกระตุกตอนหลับลึก
// ตอนนอน (ขด หมอบ นอนหงาย) มีแค่หูกระดิกกับปลายหางกระตุก และนานกว่าตอนตื่น
const AWAKE=['sit','think','read','happy','sad','eat','shy','curious','standR','standL','turnR','turnL'],ASLEEP=['curl','ball','gomen','loaf','belly','doze','bask'];
const IDLES={blink:{every:[2500,6500],len:140},twitch:{every:[9000,20000],sleep:[12000,28000],len:300,on:[[0,90],[170,280]]},flick:{every:[4500,10000],sleep:[15000,32000],len:320},look:{soft:1,every:[5000,13000],len:1300},dream:{soft:1,every:[8000,19000],len:1500}};
const IDLE_FOR=Object.fromEntries([...AWAKE.map(k=>[k,['blink','twitch','flick']]),...ASLEEP.map(k=>[k,['twitch','flick']]),['doze',['twitch']],['curl',['twitch','flick','dream']],['ball',['twitch','flick','dream']],['sit',['blink','twitch','flick','look']]]),IDLE_NAMES=['blink','twitchL','twitchR','flick']; // สัปหงก: หางโอบหน้าเท้า ไม่สะบัด
// จังหวะในท่าย่อยของสัตว์รุ่นนุ่ม: u = ms ตั้งแต่เริ่ม → ภาพย่อย (null = พักระหว่างที) · blinkH หรี่ก่อนและหลังปิดสนิท · twitch…2 หูกำลังกลับ
const IDLE_SOFT={blink:u=>u<40||u>=105?'blinkH':'blink',twitch:(u,o)=>{const q=u%175;return q<70?'twitch'+o.side:q<112?'twitch'+o.side+'2':null},flick:()=>'flick',look:(u,o)=>'look'+o.lk,dream:u=>Math.floor(u/115)%2?null:'dream'};
const rnd=([a,b])=>a+Math.random()*(b-a);
// เลือกท่าย่อยของผืนผ้าใบนี้ตามเวลาจริง: แต่ละผืนสุ่มของตัวเอง แมวจึงไม่กะพริบพร้อมกันทุกตัว
function idleAt(o,now){const{soft,rest={}}=SX(),ok=rest[o.k]||IDLE_FOR[o.k];if(!ok||!playing)return null;const sl=!!rest[o.k]||ASLEEP.includes(o.k);o.ev=o.ev||{};
 const sched=n=>{o.ev[n]=now+rnd(sl&&IDLES[n].sleep||IDLES[n].every);if(n==='twitch')o.side=Math.random()<.5?'L':'R';if(n==='look')o.lk=Math.random()<.5?'L':'R'};
 for(const n of ok){const c=IDLES[n];if(c.soft&&!soft)continue;if(o.ev[n]==null)sched(n);const u=now-o.ev[n];
  if(u>=c.len){sched(n);if(n==='blink'&&Math.random()<.25)o.ev[n]=now+180}
  else if(u>=0){const v=soft?IDLE_SOFT[n](u,o):c.on&&!c.on.some(([a,b])=>u>=a&&u<b)?null:n==='twitch'?'twitch'+o.side:n;if(v)return v}}
 return null}
const frameAt=(dur,t)=>{const T=dur.reduce((a,b)=>a+b,0);t%=T;for(let i=0;i<dur.length;i++){if(t<dur[i])return i;t-=dur[i]}return 0};
const SW=160,SH=90,FLOOR=85,CY=FLOOR-44,XMIN=-2,XMAX=SW-46,CUSH=12,GAIT={walk:{v:12,step:1,n:16},run:{v:84,step:4.4,n:6}};SPS[0].gait=GAIT; // step: ระยะต่อเฟรม (เดิน = ระยะที่เท้าบนพื้นถอย เท้าจึงไม่ไถล)
const SCOL={light:{darR:'#d9493a',darR2:'#a8322a',darRH:'#f07c69',darF:'#fff6ea',darF2:'#ecdcc6',darG:'#e8b04a',darInk:'#2c2830',pP:'#fdf6e8',pSky:'#bfe0f2',pSky2:'#e4f3fa',pSun:'#e8604c',pMtn:'#4a6a9a',pMtn2:'#36507a',pSnow:'#ffffff',pHill:'#86b96f',pHill2:'#65985a',pTape:'rgba(255,255,255,.7)',rug:'#f3e8d2',rugW:'#4f78a8',rugW2:'#8fb2d4',rugB:'#36597f',rugF:'#e6d6b8',snP:'#3f5f8a',snP2:'#2e4a6e',snP3:'#6f8fb5',snk:'#5f8f4f',snk2:'#3f6b3a',snkE:'#d8d27a', // ของแต่งบ้าน
  toyB:'#e58f7d',toyB2:'#c86f5e',toyBH:'#f9cdc2',bell:'#f2c94c',bell2:'#b8892a',rope:'#dcc7a2',rope2:'#bfa47a',felt:'#efe2cc',felt2:'#d6c3a5',hole:'#3d5670',fea1:'#f28b82',fea2:'#fbbc5c',fea3:'#8fc9dc',feaH:'#fff6ea',stick:'#8a6446',stick2:'#b48a62',spring:'#9aa3ad',tw:'#e9cf9f',tw2:'#cfab76', // ของเล่นในห้อง
  fj:'#a9bfd6',fjs:'#f6f9fc',paper:'#fbf1df',lit:null,trunk:'#9a7250',clk:'#fffaf0',hand:'#4f372b',bob:'#e8b04a',glass:'#f3e3cc',wall:'#fff3e3',wall2:'#fbe7cf',trim:'#e5c9a8',floor:'#efd6b5',floor2:'#e4c6a0',seam:'#d8b68e',sky:'#cfe9f7',sky2:'#e8f6fc',frame:'#c49a73',frame2:'#a97e58',cloud:'#ffffff',cloud2:'#d5e2ee',
  cush:'#f3a8a0',cush2:'#de8a83',cush3:'#fbc9c2',pot:'#dd9264',pot2:'#bf744b',pot3:'#efb08a',leaf:'#86b96f',leaf2:'#65985a',leaf3:'#a8d48f',line:'#7a5a43',shade:'rgba(90,58,38,.14)',moon:null,
  cork:'#dcb98f',cork2:'#c9a277',note:'#fffaf0',note2:'#fde9a6',note3:'#d6ebf6',ink:'#c7b196',shin:'#8a6446',b1:'#e58f7d',b2:'#7ea9cd',b3:'#ebc66b',b4:'#93bf8c',b5:'#b89acb',spine:'rgba(255,255,255,.38)',mk:'#fffaf2',
  hill:'#b9d9c3',house:'#f2e3d0',roof:'#cf8f72',lwin:null,cur:'#f6cdbd',cur2:'#e6b09d',cur3:'#d98f7c',bird:'#ffffff',bird2:'#e1e6ec',bird4:'#2c2830',bird5:'#b3bdc9',bird6:'#d9a49c',eye:'#1b181e',glare:'rgba(255,255,255,.45)',fshd:'rgba(60,70,90,.10)',curH:'#fde4d9',trunk2:'#b88f6a',leaf4:'#4c7c45',soil:'#6b4a35',pilP:'#f6f1e8',pilP2:'#d8cfc1',box:'#d6a868',box2:'#b4884f',box3:'#ebc98f',box4:'#7d5a35',tape:'#efe3c6'},
 dark:{darR:'#8f3a32',darR2:'#6a2a25',darRH:'#a85448',darF:'#cfc6b8',darF2:'#a89e90',darG:'#a8853a',darInk:'#1b181e',pP:'#6a6052',pSky:'#2e3f5c',pSky2:'#3a4d6e',pSun:'#9a4a3e',pMtn:'#26344d',pMtn2:'#1c2639',pSnow:'#a9b3c2',pHill:'#3f5a3a',pHill2:'#33492f',pTape:'rgba(255,255,255,.18)',rug:'#5a5045',rugW:'#2e4460',rugW2:'#45607f',rugB:'#22344a',rugF:'#4d443a',snP:'#2a3a52',snP2:'#1f2c3e',snP3:'#3d5170',snk:'#3f6136',snk2:'#2c4628',snkE:'#8a8650',
  toyB:'#8f5a4f',toyB2:'#71463d',toyBH:'#b07a6c',bell:'#b8953e',bell2:'#7d6224',rope:'#8a7a60',rope2:'#6d5f49',felt:'#8a8072',felt2:'#6f6659',hole:'#1d2833',fea1:'#a8625c',fea2:'#ab8445',fea3:'#5f8996',feaH:'#cbbfae',stick:'#4f3a2b',stick2:'#7d604a',spring:'#6a7078',tw:'#9a8466',tw2:'#7a6750',
  fj:'#34435c',fjs:'#8d9bb0',paper:'#6a5a4a',lit:'#ffd98a',trunk:'#6b5040',clk:'#d9ccb4',hand:'#2e221c',bob:'#b88a3a',glass:'#3a2f27',wall:'#2c2520',wall2:'#27211c',trim:'#3d332b',floor:'#3a3029',floor2:'#342a23',seam:'#2a221c',sky:'#1e2b47',sky2:'#273860',frame:'#7d604a',frame2:'#634a37',cloud:null,
  cush:'#a6625c',cush2:'#864d48',cush3:'#bd7a73',pot:'#9a6544',pot2:'#7b4f34',pot3:'#b07a57',leaf:'#5f8c52',leaf2:'#4a7040',leaf3:'#79a868',line:'#b8987a',shade:'rgba(0,0,0,.3)',moon:'#f4e4a6',
  cork:'#5d4835',cork2:'#4f3d2d',note:'#7a6e60',note2:'#7f6f45',note3:'#5b6a74',ink:'#544638',shin:'#3f2f24',b1:'#8f5a4f',b2:'#4f6a82',b3:'#8f7a45',b4:'#5d7a58',b5:'#6e5d7c',spine:'rgba(255,255,255,.12)',mk:'#cfc6b8',
  hill:'#18233a',house:'#262c3d',roof:'#352f44',lwin:'#f6d27a',cur:'#5c4340',cur2:'#4b3634',cur3:'#6e4d47',bird:'#ffffff',bird2:'#e1e6ec',bird4:'#2c2830',bird5:'#b3bdc9',bird6:'#d9a49c',eye:'#1b181e',glare:'rgba(255,255,255,.12)',fshd:'rgba(0,0,0,.15)',curH:'#6e5250',trunk2:'#86664e',leaf4:'#3a5a33',soil:'#3a2a20',pilP:'#8a8378',pilP2:'#6e685f',box:'#806849',box2:'#64523c',box3:'#9a8062',box4:'#352a21',tape:'#958b74'}};
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const blob=(c,cx,cy,rx,ry,col)=>{c.fillStyle=col;for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)c.fillRect(x,y,1,1)};
const canv=()=>{const v=document.createElement('canvas');v.width=SW;v.height=SH;return v};
// ---------- ฉากพิกเซลตามสถานที่ (เจ้าเหมียวเที่ยวญี่ปุ่น · js/data/places.js) ----------
// ทุกฉากขนาด 160×90 เส้นพื้น y=85 เหมือนกัน · มีที่นอน (bed: เบาะ x=12) เฉพาะห้องอ่านหนังสือ (ไปเที่ยวแล้วมีเบาะดูแปลก)
// ที่อื่น bed = null: แมวไม่เดินไปขดหลับลึก แต่งีบหมอบตรงที่อยู่แทน (แมวระวังตัวในที่ไม่คุ้น)
// กติกาการวาดฉาก (ต้นฉบับ ไม่มีตัวหนังสือ ไม่มีแบรนด์จริง): docs/PET_PIXEL.md หัวข้อ "กติกาการออกแบบที่ test ตรวจไม่ได้"
// ชั้นภาพ: far (แคช: ฟ้า ภูเขา เมือง) → air (ขยับ: เมฆลอย) → mid (แคช: ราง สายไฟ) → back (ขยับ: รถไฟ) → bg (แคช: ของในฉาก) → live (ขยับ หลังแมว: นาฬิกา แดด นก กระบอกไม้ไผ่)
//  → แมว → fg (แคช บังแมวได้ มีเส้นขอบอัตโนมัติ) → front (ขยับ หน้าแมว: ไอกาแฟ ผีเสื้อ หิ่งห้อย เข็มนาฬิกาเสา)
// ชั้นที่ขยับรับ A = {t: performance.now(), ms: Date.now(), d: Date, P: เล่นแอนิเมชันได้, td: ช่วงเวลา} · tick(A) คืนสตริงสถานะ (เปลี่ยนเมื่อไหร่ค่อยวาดใหม่)
// ตารางเวลาของสิ่งที่ขยับใช้นาฬิกาจริง (Date.now()) เปิดแอปกี่ครั้งก็ตรงกัน · ผู้ใช้ปิดแอนิเมชัน (P = false): เมฆนิ่ง ไม่มีรถไฟ นก ผีเสื้อ หิ่งห้อย ไอกาแฟ
const poly=(c,P,col)=>{c.fillStyle=col;const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
 for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++){const px=x+.5,py=y+.5;let ins=false;
  for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)ins=!ins}if(ins)c.fillRect(x,y,1,1)}};
const dot=(c,x,y,col)=>{c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),1,1)};
// ---------- ฤดูตามญี่ปุ่นจริง ----------
// ใบไม้ผลิ มี.ค.–พ.ค. (เมเปิลในสวนเป็นซากุระ กลีบปลิว) · ร้อน มิ.ย.–ส.ค. (เมเปิลเขียว หิ่งห้อย) · ใบไม้ร่วง ก.ย.–พ.ย. (เมเปิลแดง ใบร่วง) · หนาว ธ.ค.–ก.พ. (กิ่งโล่ง หิมะ)
// คิดจากเดือนของนาฬิกาฉาก (NOW หรือเวลาเครื่อง) · ชุดสีของฉากรวมสีตามฤดูจาก SCENES[ที่].sea · ภาพแคชแยกตามฤดู · _t.setSeason() ตรึงฤดูไว้ทดสอบ/พรีวิว
// ทั้งแอปใช้ฤดูจากที่นี่ที่เดียว: PixelCat.season(ms) = ฤดูของฉากตอนนี้ (_t.setSeason ตั้งทดสอบได้) · PixelCat.seasonOf(ms) = ฤดูจริงของวันนั้น (ตราประทับย้อนหลัง)
let SEAS=null;const SEASONS=['spring','summer','autumn','winter'],seasonOf=ms=>SEASONS[((new Date(ms).getMonth()+10)%12)/3|0],season=(ms=NOW??Date.now())=>SEAS||seasonOf(ms);
// หิมะตกเฉพาะบางวัน: สุ่มกำหนดตามวันที่ของเครื่อง ทั้งวันจึงตกหรือไม่ตกเหมือนกันทุกครั้งที่เปิด
// โอกาส ธ.ค. 35% · ม.ค. 50% · ก.พ. 45% (ค่าของเกม · ต้นหนาวยังตกน้อย) · หิมะบนพื้นและหลังคายังอยู่ทั้งหน้าหนาว · _t.setSnow(true/false) ตรึงไว้ทดสอบ/พรีวิว
let SNOWF=null;const SNOWP={11:.35,0:.5,1:.45},
 snowDay=(ms=NOW??Date.now())=>{if(SNOWF!=null)return SNOWF;const d=new Date(ms),pr=SNOWP[d.getMonth()];if(!pr)return false;
  let h=(d.getFullYear()*372+d.getMonth()*31+d.getDate())*2654435761>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return(h>>>0)/4294967296<pr},
 falling=(se,ms)=>se==='spring'||se==='autumn'||(se==='winter'&&snowDay(ms)); // วันนี้มีของตกไหม (กลีบ/ใบตกทุกวันของฤดู)
// กล่องกระดาษในห้อง (รายงานข้อ 11 กล่องหลบ): โผล่มาบางวัน ราว 40% (ของใหม่ให้แมวไปดมแล้วมุดเข้าไปนั่ง) สุ่มกำหนดตามวันที่ · _t.setBox(true/false) ตรึงไว้ทดสอบ/พรีวิว
// PARCEL = มีกล่องพัสดุจากร้านออนไลน์ที่ส่งถึงแล้ว (js/netshop.js nsSync → PixelCat.parcel) วางกล่องในห้องทุกวันจนกว่าจะเปิด
let BOXF=null,PARCEL=false;const BOXP=.4,BOX={x0:58,x1:86,top:74,cx:48,dy:6},
 boxDay=(ms=NOW??Date.now())=>{if(BOXF!=null)return BOXF;const d=new Date(ms);let h=(d.getFullYear()*389+d.getMonth()*37+d.getDate()*7+3)*2246822519>>>0;h^=h>>>13;h=Math.imul(h,3266489917)>>>0;h^=h>>>16;return(h>>>0)/4294967296<BOXP},
 boxOn=()=>PLACE==='room'&&(PARCEL||boxDay());
// ของเล่นในห้อง (ชิดผนัง · docs/PET_PIXEL.md): TOYS = ของที่เปิดกล่องแล้ว (js/netshop.js nsSync → PixelCat.toys)
// คอนโดมุมซ้ายหลังเบาะ ชั้นบนสูง top จากฐาน b ตรง x = cx · ไม้ตกแมวตั้งพื้นข้างโคม ก้านโค้งไปทางซ้าย ปลายขนนกที่ fx · ลูกบอลกลิ้งบนพื้นแนวเดินของแมว
let TOYS=new Set();const TOY={tower:{x:0,b:77,top:34,cx:21},wand:{x:60,b:77,dir:-1,fx:51},ball:{x:80,b:84}},toyHas=k=>PLACE==='room'&&TOYS.has(k),toyOn=k=>toyHas(k)&&!SX().toys, // toyHas = มีของชิ้นนี้ในห้อง · toyOn = ฉากวาดเป็นของเล่นแมว

 BALL={x:TOY.ball.x,v:0,roll:0},WAND={amp:0,ph:0,pull:0},BALL_V=34,BALL_A=26;
// ของแต่งบ้าน (docs/PET_PIXEL.md): DECOR = ของที่เปิดกล่องแล้ว (js/netshop.js nsSync → PixelCat.decor) · พรม ต้นไม้ โปสเตอร์อยู่ในภาพฉากหลัง ดารุมะวาดทุกเฟรม
// ดารุมะ (ตุ๊กตาล้มลุก) แกว่งรอบละ 0.55 วิ หน่วงจนนิ่งในราว 2 วิ · แมวแตะ = ความเร็วเชิงมุมเริ่ม 4.6 rad/วิ (เอียงสุดราว 18°) · ลูกบอลชน = 6% ของความเร็วลูกบอล
let DECOR=new Set(),LAMP=true;const lampOn=()=>PLACE==='room'&&LAMP;const DEC={rug:{x0:88,x1:140,y0:77,y1:90},plant:{x:83,b:77},poster:{x:4,y:6,w:22,h:17},daruma:{x:134,b:86,h:12}},decorOn=k=>PLACE==='room'&&DECOR.has(k),
 DARU={a:0,v:0},DARU_W=2*Math.PI/.55,DARU_Z=.153,DARU_KICK=4.6; // ลูกบอลโดนตะปบ: ออกตัว 34 px/วิ ช้าลง 26 px/วิ² (กลิ้งราว 22 px ใน 1.3 วิ)
// ลอยตัวตามแรงโน้มถ่วง (ให้ถูกหลักฟิสิกส์ ไม่ลอยค้าง): 1 px ≈ 0.8 ซม. (แมวนั่งสูง 38 px ≈ 30 ซม.)
// airT = วินาทีจากเส้นเท้า y0 ขึ้นถึงจุดสูงสุด peak แล้วลงที่ y1 · arcY = เส้นเท้าตอนเวลา u (0–1) เป็นพาราโบลาเดียว
const PXM=.008,airT=(y0,y1,peak)=>Math.sqrt(2*(y0-peak)*PXM/9.8)+Math.sqrt(2*(y1-peak)*PXM/9.8),
 arcY=(y0,y1,peak,u)=>{const a=Math.sqrt(y0-peak),b=Math.sqrt(y1-peak),ua=a/(a+b);return u<=ua?peak+(y0-peak)*((ua-u)/ua)**2:peak+(y1-peak)*((u-ua)/(1-ua))**2};
// CTL = ของในตัวควบคุมที่ช่อง toys และ tricks ใช้ได้ · goDo(x, ทิศ, fn) = เดินไปที่ x หันตามทิศแล้วทำ fn · mutter = พูดเมื่อฟองว่าง · poi จุดของในฉาก · wall = ขอบขวาที่ของกลิ้งไปถึง (ดารุมะกั้น) · now = เวลาของฉาก (ms)
const CTL=()=>({cat,play,goTo,setMode,act,GT,sit0,mutter,goDo:(x,d,fn)=>{cat.doing=[d,fn];goTo(x,'do')},stage:()=>S.stage,wary,poi:()=>SCN().poi||[80],say,talking,rr,clamp,dayPart,groom,pose:catPose,has:toyHas,place:()=>PLACE,wearing:()=>S.acc,playing:()=>playing,frame,draw,dustPts,dustAt,redraw:()=>{sLast=''},wall:()=>decorOn('daruma')?DEC.daruma.x-9:136,now:()=>NOW??Date.now(),FLOOR,get CY(){return baseY()},XMIN,XMAX,rect,blob,dot,canv});
function toyStep(dt){if(SX().toys)SX().toys.step(dt);if(BALL.v){const s=dt/1000,v=BALL.v,nv=Math.sign(v)*Math.max(0,Math.abs(v)-BALL_A*s),dx=(v+nv)/2*s;BALL.x+=dx;BALL.roll+=Math.abs(dx)/2;BALL.v=nv; // กลิ้งช้าลงเรื่อยๆ ชนขอบห้องแล้วเด้งกลับครึ่งหนึ่ง
  const R=decorOn('daruma')?DEC.daruma.x-9:136;if(BALL.x<8||BALL.x>R){if(BALL.x>R&&decorOn('daruma'))DARU.v+=BALL.v*.06;BALL.x=clamp(BALL.x,8,R);BALL.v=-BALL.v*.5}}
 if(DARU.a||DARU.v){for(let r=dt;r>0;r-=5){const h=Math.min(5,r)/1000;DARU.v+=(-DARU_W*DARU_W*DARU.a-2*DARU_Z*DARU_W*DARU.v)*h;DARU.a+=DARU.v*h} // หมุนกลับตั้งตรงแบบสปริงมีแรงหน่วง
  if(Math.abs(DARU.a)<.002&&Math.abs(DARU.v)<.01){DARU.a=0;DARU.v=0}}
 if(WAND.amp>.01){WAND.ph+=dt/1000*2*Math.PI*1.6;WAND.amp*=Math.exp(-dt/1400)}else WAND.amp=0}
// ของในห้องที่วาดรวมในภาพฉาก (js/world-room.js) · อยู่ที่อื่น = null (ใช้ห้องตั้งต้น มีแค่โคม) · ดารุมะ ลูกบอล ไม้ตกแมวขยับได้ จึงมาทาง toyA
const homeHas=()=>PLACE==='room'?{lamp:LAMP,box:boxOn(),tower:toyOn('tower'),rug:DECOR.has('rug'),plant:DECOR.has('plant'),poster:DECOR.has('poster')}:null;
const toyA=()=>({ball:toyOn('ball')?{x:BALL.x,b:TOY.ball.b,roll:Math.floor(BALL.roll)}:null,wand:toyOn('wand')?{...TOY.wand,sw:WAND.amp*Math.sin(WAND.ph),pull:WAND.pull}:null,dar:decorOn('daruma')?{...DEC.daruma,a:DARU.a}:null}),
 toyKey=T=>T?[T.ball?Math.round(T.ball.x)+'.'+T.ball.roll:'',T.wand?Math.round(T.wand.sw*6)+'.'+Math.round(T.wand.pull*8):'',T.dar?Math.round(T.dar.a*40):''].join('|'):'';
// ของที่ตกลงมาตามฤดู: กลีบซากุระ ใบเมเปิล หิมะ · เส้นทางคิดจากนาฬิกาฉากล้วน (ไม่เก็บสถานะ เปิดกี่ครั้งก็ตรงกัน) · ปิดแอนิเมชัน = ไม่มี
// R = [x, y, กว้าง, สูง] ช่วงที่ตก · ok(x,y) = วาดเฉพาะจุดที่ผ่าน (หน้าต่าง: เฉพาะพิกเซลที่เป็นฟ้า ไม่ทับกรอบ ม่าน เมฆ)
const FALLC={spring:[['#f7c4d2','#ec9fb5'],['#b98399','#9c6a80']],autumn:[['#e8735a','#c9533f','#f0a05a'],['#93473a','#76382e','#a0663e']],winter:[['#ffffff','#eef3f8'],['#dde5f0','#b8c4d6']]};
function fall(c,A,se,[x0,y0,w,h],n,ok){if(!A.P||!FALLC[se]||!falling(se,A.ms))return;const C=FALLC[se][A.sk==='dark'?1:0],wi=se==='winter';
 for(let i=0;i<n;i++){const T=(wi?11000:se==='spring'?13000:9000)+(i*7919)%6000,p=(A.ms/T+i*.618)%1,
  rx=(((i*37.7)%w+p*w*(wi?.1:.35)+Math.sin(A.ms/(650+i*53)+i)*(wi?1.3:2.6))%w+w)%w,x=Math.floor(x0+rx),y=Math.floor(y0+p*h),f=((A.ms/(wi?400:260))+i)|0;
  const P=wi?(i%5?[[0,0]]:[[0,0],[1,0],[0,1],[1,1]]):se==='spring'?(f%2?[[0,0],[1,0]]:[[0,0],[0,1]]):(f%2?[[0,0],[1,0],[0,1]]:[[1,0],[0,1],[1,1]]);
  c.fillStyle=C[i%C.length];P.forEach(([u,v])=>{if(!ok||ok(x+u,y+v))c.fillRect(x+u,y+v,1,1)})}}
// หน้ากากช่องฟ้าในหน้าต่างของฉาก: พิกเซลที่เป็นสี sky/sky2 พอดีในภาพที่ bg วาดด้วยชุดสี k (แคชต่อชุดสี) · ฉากส่ง bg ของตัวเองมา รูปสถานที่ในแชทจึงวาดได้แม้สัตว์อยู่ที่อื่น
const MASKS=new WeakMap();function skyMask(bg,k){let m=MASKS.get(k);if(m)return m;const v=canv();bg(v.getContext('2d'),k);const d=v.getContext('2d').getImageData(0,0,SW,SH).data,S=[k.sky,k.sky2].filter(x=>x&&x[0]==='#').map(x=>parseInt(x.slice(1,7),16));
 m=new Uint8Array(SW*SH);for(let i=0;i<SW*SH;i++)if(d[i*4+3]===255&&S.includes((d[i*4]<<16)|(d[i*4+1]<<8)|d[i*4+2]))m[i]=1;MASKS.set(k,m);return m}
const fallIn=(c,k,A,se,R,n,bg)=>{if(!A.P||!FALLC[se]||!falling(se,A.ms))return;const M=skyMask(bg,k);fall(c,A,se,R,n,(x,y)=>x>=0&&y>=0&&x<SW&&y<SH&&M[y*SW+x])};
// ---------- พระจันทร์ตามโลกจริง ----------
// เฟสคิดจากเดือนจันทรคติเฉลี่ย 29.53 วัน นับจากจันทร์ดับ 6 ม.ค. 2000 18:14 UTC (คลาดจากจริงไม่เกินราวครึ่งวัน)
// p: 0 = ดับ · .25 = ข้างขึ้นครึ่งดวง · .5 = เต็มดวง · .75 = ข้างแรมครึ่งดวง · ซีกโลกเหนือ: ข้างขึ้นสว่างฝั่งขวา ข้างแรมสว่างฝั่งซ้าย
// ขึ้น-ตก: ผ่านกลางฟ้าราว 12:00 + 24p ชม. (เวลาเครื่อง) อยู่บนฟ้า ±6 ชม. จากนั้น ข้างขึ้นเห็นหัวค่ำ ข้างแรมเห็นหลังเที่ยงคืน จันทร์ดับไม่เห็น
// ha = ชม.หลังผ่านกลางฟ้า (ลบ = ยังขึ้นอยู่ฝั่งตะวันออก ซ้ายจอ · บวก = ลงฝั่งตะวันตก ขวาจอ)
const SYN=29.530588853,NM0=Date.UTC(2000,0,6,18,14),TAU=Math.PI*2;
function moonAt(ms){const p=(((ms-NM0)/864e5/SYN)%1+1)%1,d=new Date(ms),h=d.getHours()+d.getMinutes()/60,ha=((h-12-24*p)%24+36)%24-12;
 return{p,lit:(1-Math.cos(TAU*p))/2,ha,up:Math.abs(ha)<6.2,k:moonTilt(ms,p,h)}}
// ทิศด้านสว่าง (เสี้ยวนอนเป็นเรือแบบที่เห็นจากเมืองไทย): ด้านสว่างหันหาดวงอาทิตย์เสมอ คิดตำแหน่งดวงอาทิตย์กับดวงจันทร์บนฟ้าจริง
// ที่ละติจูดตามเขตเวลาเครื่อง (LAT · ค่าเริ่มต้น 14°N กรุงเทพฯ) ตามวันในปี (ระนาบสุริยวิถีเอียง 23.44°) แล้วหาทิศจากดวงจันทร์ไปดวงอาทิตย์บนจอ (มองไปทางใต้: ตะวันออกซ้าย ตะวันตกขวา)
// ปัดเป็น 8 ทิศ k: 0 ขวา 1 ขวาล่าง 2 ล่าง (เสี้ยวหงายเป็นเรือ) 3 ซ้ายล่าง 4 ซ้าย 5 ซ้ายบน 6 บน 7 ขวาบน · ถือว่าเวลาเครื่อง ≈ เวลาสุริยะท้องถิ่น
// ละติจูดตามเขตเวลาของเครื่อง: ผู้ใช้ญี่ปุ่นเห็นเสี้ยวเอียงแบบญี่ปุ่น · ไม่รู้จักเขตเวลา = 14°N
// ซีกโลกใต้มองไปทางเหนือ (ตะวันออกอยู่ขวา) แต่ฉากวาดพระจันทร์ขึ้นซ้ายตกขวาเสมอ จึงใช้ภาพสะท้อนของท้องฟ้าจริงทั้งภาพ (moonTilt กลับ dx) · _t.setLat(องศา) ตรึงไว้ทดสอบ/พรีวิว
const TZLAT={Bangkok:13.75,Vientiane:18,Phnom_Penh:11.6,Ho_Chi_Minh:10.8,Saigon:10.8,Yangon:16.8,Rangoon:16.8,Tokyo:35.7,Seoul:37.6,Shanghai:31.2,Chongqing:29.6,Hong_Kong:22.3,Macau:22.2,Taipei:25,
 Singapore:1.35,Kuala_Lumpur:3.1,Jakarta:-6.2,Makassar:-5.1,Manila:14.6,Kolkata:22.6,Calcutta:22.6,Dhaka:23.8,Kathmandu:27.7,Dubai:25.2,Riyadh:24.7,Karachi:24.9,
 London:51.5,Paris:48.9,Berlin:52.5,Madrid:40.4,Rome:41.9,Moscow:55.8,New_York:40.7,Chicago:41.9,Denver:39.7,Los_Angeles:34.1,Toronto:43.7,Vancouver:49.3,Mexico_City:19.4,Honolulu:21.3,
 Sao_Paulo:-23.5,Buenos_Aires:-34.6,Santiago:-33.4,Lima:-12,Bogota:4.6,Johannesburg:-26.2,Cairo:30,Lagos:6.5,Nairobi:-1.3,
 Sydney:-33.9,Melbourne:-37.8,Brisbane:-27.5,Perth:-31.95,Adelaide:-34.9,Darwin:-12.5,Hobart:-42.9,Auckland:-36.85},
 TZREG={Asia:25,Europe:50,America:35,Africa:5,Australia:-30,Pacific:-15,Atlantic:35,Indian:-10},
 latOf=tz=>{if(!tz)return 14;const P=tz.split('/'),c=TZLAT[P[P.length-1]];return c!=null?c:TZREG[P[0]]!=null?TZREG[P[0]]:14};
let LAT=(()=>{try{return latOf(Intl.DateTimeFormat().resolvedOptions().timeZone)}catch{return 14}})()*Math.PI/180;const OBL=23.44*Math.PI/180,RAD=Math.PI/180;
function moonTilt(ms,p,h){const dd=(ms-Date.UTC(2000,0,1,12))/864e5,ls=(280.46+.9856474*dd)*RAD,lm=ls+p*TAU,
 eq=l=>[Math.atan2(Math.cos(OBL)*Math.sin(l),Math.cos(l)),Math.asin(Math.sin(OBL)*Math.sin(l))],[ras,des]=eq(ls),[ram,dem]=eq(lm),
 hs=(h-12)*15*RAD,hm=hs-(ram-ras),
 aa=(H,de)=>{const al=Math.asin(Math.sin(LAT)*Math.sin(de)+Math.cos(LAT)*Math.cos(de)*Math.cos(H)),az=Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(LAT)-Math.tan(de)*Math.cos(LAT));return[al,az]}, // az วัดจากทิศใต้ไปทางตะวันตก
 [a1,z1]=aa(hm,dem),[a2,z2]=aa(hs,des),dz=z2-z1,dx=Math.cos(a2)*Math.sin(dz),dy=Math.cos(a1)*Math.sin(a2)-Math.sin(a1)*Math.cos(a2)*Math.cos(dz);
 return((Math.round(Math.atan2(-dy,LAT<0?-dx:dx)/(Math.PI/4))%8)+8)%8}
let MOON=moonAt(Date.now());
// ตำแหน่งบนฟ้าเป็นเส้นโค้ง: (xz,yz) = จุดสูงสุดตอนผ่านกลางฟ้า (ha=0) · xe/xw = x ที่ขอบฟ้าฝั่งขึ้น (ซ้าย) / ฝั่งตก (ขวา) · h = ระยะลงถึงขอบฟ้า
// แต่ละฉากวางจุดสูงสุดไว้กลางช่องกระจก/ช่องฟ้าที่เห็นชัด ไม่ให้ค้างหลังกรอบหน้าต่างหรือป้าย (ขึ้น-ตกแล้วหายหลังภูเขา ตึก หรือกรอบ)
const moonXY=(xz,yz,xe,xw,h)=>{const a=clamp(MOON.ha/6,-1.05,1.05);return[xz+a*(a<0?xz-xe:xw-xz),yz+h*(1-Math.cos(a*Math.PI/2))]};
// ดวงจันทร์ 7×7 วาดมือทีละเฟส (คำนวณเป็นวงกลมเล็กขนาดนี้แล้วเสี้ยวขาดเป็นจุด) · L = ด้านสว่าง D = ด้านมืด (แสงโลกจางๆ)
// วาดไว้ 2 ทิศ: ด้านสว่างหันขวา (MOONS) กับหันขวาล่าง (MOONSD · ทแยง) แล้วหมุนทีละ 90° ได้ครบ 8 ทิศ (moonTilt)
// ช่วงเฟส q = ระยะจากจันทร์ดับ: ดับ <.035 · เสี้ยวบาง <.11 · เสี้ยว <.19 · ครึ่งดวง <.28 · ค่อนดวง <.36 · เกือบเต็ม <.45 · เต็มดวง
const MPH=[.035,.11,.19,.28,.36,.45,.5],MOONS=[null,
 ['..DDL..','.DDDDL.','DDDDDLL','DDDDDLL','DDDDDLL','.DDDDL.','..DDL..'],
 ['..DDL..','.DDDLL.','DDDDLLL','DDDDLLL','DDDDLLL','.DDDLL.','..DDL..'],
 ['..DLL..','.DDLLL.','DDDLLLL','DDDLLLL','DDDLLLL','.DDLLL.','..DLL..'],
 ['..DLL..','.DLLLL.','DDLLLLL','DDLLLLL','DDLLLLL','.DLLLL.','..DLL..'],
 ['..LLL..','.DLLLL.','DLLLLLL','DLLLLLL','DLLLLLL','.DLLLL.','..LLL..'],
 ['..LLL..','.LLLLL.','LLLLLLL','LLLLLLL','LLLLLLL','.LLLLL.','..LLL..']],
 MOONSD=[null,
 ['..DDD..','.DDDDD.','DDDDDDL','DDDDDDL','DDDDDLL','.DDDLL.','..LLL..'],
 ['..DDD..','.DDDDD.','DDDDDLL','DDDDDLL','DDDDLLL','.DLLLL.','..LLL..'],
 ['..DDD..','.DDDDL.','DDDDLLL','DDDLLLL','DDLLLLL','.LLLLL.','..LLL..'],
 ['..DDD..','.DDDLL.','DDDLLLL','DDLLLLL','DLLLLLL','.LLLLL.','..LLL..'],
 ['..DDL..','.DLLLL.','DLLLLLL','DLLLLLL','LLLLLLL','.LLLLL.','..LLL..'],
 MOONS[6]];
const rot90=B=>B.map((r,y)=>[...r].map((_,x)=>B[6-x][y]).join('')); // หมุนตามเข็ม 90° (ขวา → ล่าง)
const moonBmp=(n,k)=>{let B=(k%2?MOONSD:MOONS)[n];for(let i=0;i<k>>1;i++)B=rot90(B);return B};
const moonIdx=p=>{const q=p<.5?p:1-p,i=MPH.findIndex(t=>q<t);return i<0?MPH.length-1:i}; // q = .5 พอดี = เต็มดวง
function moonDisc(c,cx,cy,col){const M=MOON;if(!M.up)return;const n=moonIdx(M.p);if(!MOONS[n])return;const B=moonBmp(n,M.k),x0=Math.round(cx)-3,y0=Math.round(cy)-3,
 eh=col+Math.round(48*(1-M.lit)**2).toString(16).padStart(2,'0'); // แสงโลกชัดตอนเสี้ยวบาง หายไปตอนเกือบเต็มดวง
 B.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='.')return;c.fillStyle=ch==='L'?col:eh;c.fillRect(x0+x,y0+y,1,1)}))}
// ดาว + พระจันทร์ (ดาวที่จะชิดขอบดวงไม่วาด ไม่ให้เป็นปุ่มนูนข้างดวง) · ดวงกว้าง 7 px ทุกฉาก
function moonSky(c,stars,[mx,my],col,r=3.4){const show=MOON.up&&moonIdx(MOON.p)>0;stars.forEach(([x,y])=>{if(!show||Math.hypot(x+.5-Math.round(mx)-.5,y+.5-Math.round(my)-.5)>r+1.6)rect(c,x,y,1,1,col)});moonDisc(c,mx,my,col)}
const moonKey=ms=>{const M=moonAt(ms),n=moonIdx(M.p);return M.up&&n>0?n+'/'+M.k+':'+Math.round(M.ha*6)+':'+Math.round(M.lit*8):'-'}; // เปลี่ยนเมื่อเฟส/แสงโลกเปลี่ยน หรือทุก 10 นาที (ตำแหน่ง)
const ring=(c,cx,cy,a,b,col)=>{for(let t=0;t<6.29;t+=.6/Math.max(a,b))dot(c,cx+Math.cos(t)*a,cy+Math.sin(t)*b,col)}; // เส้นวงรีบาง 1 px
// ---- ต้นไม้ · สุ่มแบบกำหนด seed ภาพจึงเหมือนเดิมทุกครั้ง ----
// พุ่มตัดแต่งทรงก้อนเมฆ: กอเล็กหลายกอเรียงเป็นโดมก้นแบน C = [เงาใต้กอ, เนื้อพุ่ม, แสงบนกอ, ปลายสว่าง] · ร่องเงาแตกลายระหว่างกอ
function clumpPad(c,cx,cy,w,h,C,seed){const R=seedRng(seed),n=Math.max(3,Math.round(w/2.5)),T=[];
 for(let i=0;i<n;i++){const u=i/(n-1)*2-1;T.push([cx+u*(w-2.2)+(R()-.5)*.8,cy-(1-u*u)*h*.5+(R()-.5)*.9,2+R()*.9+(1-Math.abs(u))*.8])}
 const B=[];for(let i=0;i<n-1;i++){const u=(i+.5)/(n-1)*2-1;B.push([cx+u*(w-3),cy+h*.28,1.7+R()*.6])}
 [...T,...B].forEach(([x,y,r])=>blob(c,x,y+.9,r,r*.75,C[0]));
 T.forEach(([x,y,r])=>blob(c,x,y-.2,r-.55,r*.75-.6,C[1]));
 T.forEach(([x,y,r])=>blob(c,x-.6,y-.9,r*.52,r*.3,C[2]));
 T.forEach(([x,y,r],i)=>{dot(c,x-1+(i&1),y-r*.6,C[3]);if(R()<.55)dot(c,x+.8,y+.5,C[0]);if(R()<.4)dot(c,x-r*.5,y+.2,C[0])})}
// เนื้อไม้ต่อเนื่อง (ลำต้นไม่ขาด): ลำต้นและกิ่งทุกเส้นปั๊มเป็นวงกลมเรียวตามทางลงหน้ากากเดียวกันก่อน แล้วค่อยลงสีทีละพิกเซล
// ขอบซ้ายรับแสง C[1] ขอบขวาเงา C[2] ข้างในสีเปลือก C[0] มีขีดลายเปลือกสุ่ม · กิ่งเส้นเดียวกว้าง 1 px ใช้สีเปลือก · S = [[จุด, กว้างโคน, กว้างปลาย], …]
function wood(c,S,C,seed){const R=seedRng(seed),M=new Uint8Array(SW*SH);let X0=SW,X1=0,Y0=SH,Y1=0;
 S.forEach(([P,w0,w1])=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L[L.length-1]||1;
  for(let i=0;i<P.length-1;i++){const[ax,ay]=P[i],[bx,by]=P[i+1],n=Math.ceil(Math.hypot(bx-ax,by-ay)*4)||1;
   for(let j=0;j<=n;j++){const t=j/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t,r=Math.max(.72,(w0+(w1-w0)*(L[i]+(L[i+1]-L[i])*t)/T)/2);
    for(let yy=Math.floor(y-r);yy<=y+r;yy++)for(let xx=Math.floor(x-r);xx<=x+r;xx++)if(xx>=0&&yy>=0&&xx<SW&&yy<SH&&(xx+.5-x)**2+(yy+.5-y)**2<=r*r){M[yy*SW+xx]=1;if(xx<X0)X0=xx;if(xx>X1)X1=xx;if(yy<Y0)Y0=yy;if(yy>Y1)Y1=yy}}}});
 for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const i=y*SW+x;if(!M[i])continue;const l=!M[i-1],r=!M[i+1];c.fillStyle=l&&r?C[0]:l?C[1]:r?C[2]:R()<.16?C[2]:C[0];c.fillRect(x,y,1,1)}}
// กิ่ง: เส้นหนา w ผ่านจุด P
const limb=(c,P,w,col)=>{for(let i=0;i<P.length-1;i++){const[xa,ya]=P[i],[xb,yb]=P[i+1],n=Math.ceil(Math.hypot(xb-xa,yb-ya)*2);for(let j=0;j<=n;j++)rect(c,Math.floor(xa+(xb-xa)*j/n),Math.floor(ya+(yb-ya)*j/n),1,w,col)}};
// ก้านโค้ง (เบซิเยร์กำลังสอง) จาก (x0,y0) ผ่านจุดคุม (qx,qy) ถึง (x1,y1)
const stem=(c,x0,y0,qx,qy,x1,y1,col)=>{for(let t=0;t<=1;t+=.03){const a=(1-t)*(1-t),b=2*(1-t)*t,d=t*t;dot(c,a*x0+b*qx+d*x1,a*y0+b*qy+d*y1,col)}};
// ใบมอนสเตอร่า: รูปหัวใจยาวตามเส้นกลางใบมุม a มีรอยแหว่งสองข้าง (ใบอ่อน slit = 0 ไม่แหว่ง) · C = [ด้านเงา, ด้านรับแสง, เส้นกลางใบ, ขอบใบ]
function monLeaf(c,cx,cy,rx,ry,a,C,slit=1){const ca=Math.cos(a),sa=Math.sin(a),M=Math.ceil(Math.max(rx,ry))+1;
 for(let y=Math.floor(cy-M);y<=cy+M;y++)for(let x=Math.floor(cx-M);x<=cx+M;x++){const dx=x+.5-cx,dy=y+.5-cy,u=dx*ca+dy*sa,v=-dx*sa+dy*ca,e=(u/rx)**2+(v/ry)**2,av=Math.abs(v);
  if(e>1||(u<-rx*.6&&av<ry*.3))continue;                                          // นอกใบ · รอยเว้าโคนใบ
  if(slit&&av>ry*.42&&u>-rx*.55&&((u+rx+(v>0?1.5:0))%3.1)<1)continue;              // รอยแหว่งข้างใบ ห่างกันราว 3 px
  const lit=v*(ca-sa*.4)<0;c.fillStyle=av<.55&&u>-rx*.5?C[2]:e>.62?(lit?C[0]:C[3]):lit?C[1]:C[0];c.fillRect(x,y,1,1)}}
// ฟ้ากลางแจ้ง: sky = ฟ้าด้านบน sky2 = แถบใกล้ขอบฟ้า · เมฆวาดแยกใน clouds() ให้ลอยได้
const sky=(c,k,y2,mz=[80,9,16,144,30])=>{rect(c,0,0,SW,y2,k.sky);rect(c,0,y2-16,SW,16,k.sky2);rect(c,0,y2-17,SW,1,k.sky2+'99');
 if(k.moon)moonSky(c,[[78,8],[104,20],[146,26],[90,30],[120,6],[40,14],[60,24],[20,30]],moonXY(...mz),k.moon)
 else blob(c,130,k.sunY||12,k.sunY?5:4,k.sunY?5:4,k.sun)};
// เมฆก้อน (คิวมูลัส): ก้นแบน ยอดพองเป็นก้อนกลมหลายก้อน ก้อนกลางสูงสุด ด้านบนซ้ายรับแสง (cloud) ด้านล่างขวาและฐานเป็นเงา (cloud2)
// วาดครั้งเดียวต่อชุดสี/ขนาด/seed แล้วแคช
const clC={};
function cloudImg(k,w,h,seed){const id=[k.cloud,k.cloud2,w,h,seed].join();if(clC[id])return clC[id];const v=document.createElement('canvas');v.width=w;v.height=h;const c=v.getContext('2d'),R=seedRng(seed),L=[];
 const m=Math.max(3,Math.round(w/(h*.5)));for(let i=0;i<m;i++){const u=i/(m-1),pr=Math.sin(Math.PI*(.08+u*.84)),r=Math.min(h/1.7,h*(.22+.36*pr)*(.8+R()*.4));L.push([1+r*.8+(w-2-r*1.6)*u+(R()-.5)*1.6,h-r*.72,r])}
 L.slice(0,m).forEach(([x,y,r])=>{const rb=Math.min(r*(.45+R()*.2),(y-r*.55)/1.12-.3);if(rb>1.4&&R()<.85)L.push([x+(R()-.5)*r*.9,y-r*.55,rb])});                                                  // ก้อนพองเล็กบนยอด (ทรงดอกกะหล่ำ)
 const IN=(x,y,dx,dy,sh)=>L.some(([cx,cy,r])=>(x+.5-cx-dx)**2+((y+.5-cy-dy)*1.12)**2<=(r-sh)**2);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(IN(x,y,0,0,0)){c.fillStyle=y<h-Math.max(2,h*.18)&&IN(x,y,-1.1,-1.7,.9)?k.cloud:k.cloud2;c.fillRect(x,y,1,1)}
 return clC[id]=v}
// เมฆลอยช้าๆ จากซ้ายไปขวา (ก้อนใหญ่ใกล้กว่า ลอยเร็วกว่า ก้อนเล็กแบนอยู่ไกลใกล้ขอบฟ้า) · กลางคืนไม่มีเมฆ · [x, y บนสุด, กว้าง, สูง, ความเร็ว, seed]
const CLOUDS=[[50,1,52,18,1,3],[114,13,32,11,.7,5],[-10,6,36,12,.85,7],[150,26,18,6,.45,9]],cloudKey=A=>A.P?Math.floor(A.ms/2500):0;
function clouds(c,k,A){if(!k.cloud)return;const s=A.P?A.ms/2500:0;
 CLOUDS.forEach(([x0,y,w,h,z,sd])=>{const W=SW+w,x=((x0+w+s*z)%W+W)%W-w;c.drawImage(cloudImg(k,w,h,sd),Math.round(x),y)})}

const { SEA, MKCOL, mkBg, mkLive, mkFg, mkTick, RSEA, GCOL, GSEA, KCOL, KSEA, cafeBg, cafeLive, cafeFg, cafeFront, cafeTick, TCOL, TSEA, stationFar, stationMid, stationBack, stationBg, stationFg, stationFront, stationTick, KBCOL, KBSEA, kbBg, kbLive, kbFg, kbTick, CLCOL, CLSEA, clBg, clLive, clFg, clTick, JNCOL, JNSEA, jnFar, jnMid, jnBg, jnLive, jnFg, jnFront, jnTick, ONSCOL, ONSSEA, onsFar, onsMid, onsBg, onsLive, onsFg, onsFront, onsTick, trainX, TRAIN_T, TKYCOL, TKYSEA, tkyMid, tkyBg, tkyFg } = PixelScenes({ dot, rect, SW, SH, blob, moonSky, moonXY, cloudImg, poly, stem, boxOn, toyOn, TOY, decorOn, lampOn, DEC, limb, BOX, clamp, moonAt, moonIdx, season, fallIn, falling, sky, wood, clumpPad, ring, fall, cloudKey, monLeaf, snowDay }); // ฉาก 8 สถานที่อยู่ js/scenes.js
// poi = จุดของในฉากระดับพื้นที่แมวเดินไปดม (x ของขอบของ จมูกจะแตะตรงนั้น)
const SCENES={room:{pal:SCOL,sea:RSEA,bed:CUSH,poi:[66,79,100,120,138]},
 garden:{pal:GCOL,sea:GSEA,bed:null,poi:[6,31,70,90,99,122,126]},
 cafe:{pal:KCOL,sea:KSEA,bg:cafeBg,live:cafeLive,fg:cafeFg,front:cafeFront,tick:cafeTick,bed:null,poi:[24,98,118,138]},
 station:{pal:TCOL,sea:TSEA,far:stationFar,air:clouds,mid:stationMid,back:stationBack,bg:stationBg,fg:stationFg,front:stationFront,tick:stationTick,bed:null,poi:[21,31,96,128,145]},
 konbini:{pal:KBCOL,sea:KBSEA,bg:kbBg,live:kbLive,fg:kbFg,tick:kbTick,bed:null,poi:[42,47,104,108,142]},
 classroom:{pal:CLCOL,sea:CLSEA,bg:clBg,live:clLive,fg:clFg,tick:clTick,bed:null,poi:[33,64,98,124,130]},
 shrine:{pal:JNCOL,sea:JNSEA,far:jnFar,air:clouds,mid:jnMid,bg:jnBg,live:jnLive,fg:jnFg,front:jnFront,tick:jnTick,bed:null,poi:[13,49,62,90,116,140]},
 onsen:{pal:ONSCOL,sea:ONSSEA,far:onsFar,air:clouds,mid:onsMid,bg:onsBg,live:onsLive,fg:onsFg,front:onsFront,tick:onsTick,bed:null,poi:[26,44,70,96,118,140]},
 market:{pal:MKCOL,sea:TSEA,far:stationFar,air:clouds,mid:stationMid,bg:mkBg,live:mkLive,fg:mkFg,tick:mkTick,bed:null,poi:[8,48,70,74,122]},
 tokyo:{pal:TKYCOL,sea:TKYSEA,far:stationFar,air:clouds,mid:tkyMid,bg:tkyBg,fg:tkyFg,bed:null,poi:[20,72,112,140]}};
// ของตามฤดู/เวลา (js/scenes-season.js): ผืนต่อของฉากสูง (เฉพาะที่ที่ยังไม่ย้ายไปฉากผืนเดียว) · deco วาดท้าย live (สถานีไม่มี live จึงใช้ deco แทน)
// ฉากผืนเดียว (js/world-<ที่>.js): ภาพทั้งกรอบมาจาก PixelWorld.scenes · ที่นี่เก็บแค่สี (แผนที่และหน้าอื่นใช้) เบาะนอน และจุดที่สัตว์เดินไปดม · ของขยับตลอด วาดใหม่ทุก 90 ms เมื่อเปิดอนิเมชัน ไม่งั้นนาทีละครั้ง (เข็มนาฬิกา)
Object.keys(PixelWorld.scenes).forEach(id=>{SCENES[id].tick=A=>(A.P?Math.floor(A.ms/90):'')+':'+new Date(A.ms).getMinutes()+toyKey(A.toy)});
const{sunSkew,birdAt,BIRD_T,BIRD_ON}=PixelWorld.scenes.room,moonGlow=ms=>PixelWorld.scenes.room.moonGlow(moonAt(ms));
Object.entries(SEA.ext).forEach(([id,f])=>{if(SCENES[id]&&!SCENES[id].ext)SCENES[id].ext=f});
Object.entries(SEA.deco).forEach(([id,f])=>{const s=SCENES[id];if(!s)return;const o=s.live;s.deco=f;s.live=o?(c,k,A)=>{o(c,k,A);f(c,k,A)}:f});
let PLACE='room';const SCN=()=>SCENES[PLACE]||SCENES.room,WLD=()=>PixelWorld.scenes[PLACE]||null;
// บริบทของฉากผืนเดียว: ฤดู พระจันทร์ วันหิมะ ของในห้อง (has) และสิ่งที่ทำให้ภาพต่างจากปกติ เช่น ของเฉพาะช่วงวันที่ (ev)
const worldA=(w,A)=>{const Q={...A,se:season(A.ms),moon:moonAt(A.ms),snow:snowDay(A.ms)?1:0,has:homeHas()};Q.ev=w.ev?w.ev(Q):'';return Q},TOD_OF={light:'day',dark:'night',dawn:'dawn',dusk:'dusk'};
// ภาพนิ่ง 160×90 ของฉากผืนเดียว · o = { ms, td, P } · ใช้ในชุดทดสอบ รูปสถานที่ในแชท และโปสการ์ด
function worldStill(w,{ms=NOW??Date.now(),td=tod(),P=false}={}){const v=canv(),c=v.getContext('2d'),Q=worldA(w,{ms,d:new Date(ms),P,td,sk:skey(td)});PixelWorld.setView();w.back(c,Q);if(w.items)PixelWorld.blit(c,w.items(Q));if(w.fg)PixelWorld.blit(c,w.fg(Q));w.front(c,Q);return v}
// ฉากสูงขึ้น (หน้าแรก iPad แนวตั้ง · js/pet.js hTall · เจ้าของเลือกแบบ ก รอบสอง 2026-12-17): ผืนต่อ 160×(top+90+bot) อยู่หลังฉากเดิม วาดใหม่เมื่อที่ ช่วงเวลา ฤดู ธีม เปลี่ยน
// ฉากที่มี ext วาดเอง (ห้อง) แล้วย้อมแสงอุ่นเหมือนฉาก · ที่อื่นต่อสีจากขอบฉากที่วาดเสร็จแล้ว (รวมแสงอุ่น/กลางคืนแล้ว): มีฟ้า (far) = ฟ้าบน เมฆ/ดาว ดินล่างเป็นจุด · ในอาคาร = ผนังบนมีบัวเพดาน พื้นล่างเป็นแผ่นไม้
let EXT=null,EXK='';const EXB=document.createElement('canvas');
const extRgb=c=>c.match(/\d+/g).map(Number),extHex=(a,f=1)=>'rgb('+a.map(v=>Math.max(0,Math.min(255,Math.round(v*f)))).join(',')+')';
function extDraw(td,sk,s,pal,A){if(EXT.n)return SEA.wide.draw(EXT.c,PLACE,s,pal,A,{n:EXT.n,top:EXT.top,bot:EXT.bot},cv,WARM[td],td,overC(sk,s,pal,A));extBase(td,sk,s,pal,A);const e=EXT.c;if(e.width!==SW||e.height!==EXB.height){e.width=SW;e.height=EXB.height}const g=e.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(EXB,0,0)}
function extBase(td,sk,s,pal,A){const{top,bot}=EXT,c=EXB,id=[PLACE,sk,season(),top,bot,new Date(A.ms).toDateString()].join('|');if(id===EXK)return;EXK=id;const H=top+SH+bot;c.width=SW;c.height=H;const x=c.getContext('2d');
 if(s.ext){s.ext(x,pal,top,bot,A);if(WARM[td]){x.save();x.globalCompositeOperation='multiply';x.fillStyle=WARM[td];x.fillRect(0,0,SW,H);x.restore()}return}
 const g=cv.getContext('2d'),mode=(y,n)=>{const D=g.getImageData(0,y,SW,n).data,m=new Map();for(let i=0;i<D.length;i+=4){const k=D[i]+','+D[i+1]+','+D[i+2];m.set(k,(m.get(k)||0)+1)}return extRgb([...m].sort((a,b)=>b[1]-a[1])[0][0])};
 const T=mode(0,2),B=mode(SH-2,2),R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},y0=top+SH,r=seedRng(PLACE.length*31+top);
 R(0,0,SW,top,extHex(T));R(0,y0,SW,bot,extHex(B));
 if(s.far){if(sk==='dark')for(let i=0;i<Math.round(top*.5);i++)R(Math.floor(r()*SW),Math.floor(r()*(top-4)),1,1,'rgba(255,250,220,'+(.35+r()*.5).toFixed(2)+')');
  else for(let i=0;i<Math.max(1,Math.round(top/14));i++){const cx=8+r()*(SW-30),cy=3+r()*Math.max(1,top-12),w=10+Math.floor(r()*10);R(cx,cy+2,w,3,extHex(T,1.06));R(cx+3,cy,w-6,2,extHex(T,1.06));R(cx+1,cy+4,w-2,1,extHex(T,1.03))}
  for(let i=0;i<bot*SW/14;i++)R(Math.floor(r()*SW),y0+1+Math.floor(r()*(bot-1)),1,1,extHex(B,r()<.5?.92:1.05))}
 else{for(let y=3-6*Math.ceil(top/6);y<0;y+=6)for(let xx=((y%12)+12)%12===3?1:4;xx<SW;xx+=6)if(y+top>=6)R(xx,y+top,1,1,extHex(T,.95));R(0,0,SW,4,extHex(T,.78));R(0,4,SW,1,extHex(T,.68));
  const rw=g.getImageData(0,SH-1,SW,1).data,px=i=>rw[i*4]+','+rw[i*4+1]+','+rw[i*4+2],P=[...Array(SW)].map((_,i)=>px(i)),n=new Map();P.forEach(v=>n.set(v,(n.get(v)||0)+1));const[A2,B2]=[...n].sort((a,b)=>b[1]-a[1]),flips=P.filter((v,i)=>i&&v!==P[i-1]).length;
  if(B2&&A2[1]+B2[1]>=SW*.85&&B2[1]>=SW*.3&&flips>=6){const L=Math.max(2,Math.round(SW/flips)),cv0=cv.getContext('2d').getImageData(2,0,1,SH).data,c0=P[2];let k=1;while(k<SH&&cv0[(SH-1-k)*4]+','+cv0[(SH-1-k)*4+1]+','+cv0[(SH-1-k)*4+2]===c0)k++; // พื้นลายตาราง (คาเฟ่): ต่อช่องสลับสีจากแถวล่างสุด ช่องสูงเท่ากว้าง
   let x0=2;while(x0>0&&P[x0-1]===c0)x0--; // ช่องที่คอลัมน์ 2 อยู่เริ่มที่ x0 · ของที่ตั้งบนพื้นแถวล่าง (ขาโต๊ะ) ไม่ต่อลงไป ใช้ลายตารางแทน
   for(let y=0;y<bot;y++){const f=Math.floor((y+k)/L)%2;for(let i=0;i<SW;i++){const q=(((Math.floor((i-x0)/L))%2)+2+f)%2;R(i,y0+y,1,1,'rgb('+(q?(c0===A2[0]?B2[0]:A2[0]):c0)+')')}}}
  else{const sm=[[26,74,122],[6,50,98,146],[30,78,126],[12,60,108,154]];for(let y=y0+1,i=0;y<top+SH+bot;y+=5,i++){R(0,y,SW,1,extHex(B,.92));sm[i%4].forEach(xx=>R(xx,y,1,Math.min(5,top+SH+bot-y),extHex(B,.88)))}}}}
// รุ่งเช้า (05–07) / พลบค่ำ (17–19): ใช้ชุดสีกลางวัน เปลี่ยนฟ้าเป็นชมพูอมพีช/ส้ม พระอาทิตย์ลอยต่ำ แล้วย้อมทั้งภาพด้วยสีอุ่น (WARM, multiply) ให้แมวอมแสงเดียวกัน
// ฟ้าห้อง: sky = ฟ้าในหน้าต่าง sky2 = แถบบนสุด · ฉากกลางแจ้ง (sky()): sky = ฟ้าด้านบน sky2 = แถบใกล้ขอบฟ้า
const TWI={dawn:{room:{sky:'#ffd2b8',sky2:'#c9b3e0',sun:'#ffc07a',cloud:'#ffe6dc',cloud2:'#e7c2cf',sunY:33},out:{sky:'#c9b6e6',sky2:'#ffcfb4',sun:'#ffbf80',cloud:'#ffe3d6',cloud2:'#e2bdd0',sunY:44},lit:'#ffe2a0'},
 dusk:{room:{sky:'#ffae6e',sky2:'#c9798f',sun:'#ff7a45',cloud:'#ffc49e',cloud2:'#df9a9c',sunY:33},out:{sky:'#d58aa0',sky2:'#ffb070',sun:'#ff7845',cloud:'#ffc0a0',cloud2:'#d6949e',sunY:42},lit:'#ffd98a'}};
const WARM={dawn:'#f6e2ee',dusk:'#ffd6b8'};
function palOf(s,sk){const se=season(),id=sk+'|'+se;if(s.pal[id])return s.pal[id];const so=(s.sea&&s.sea[se])||{},dk=sk==='dark',base={...s.pal[dk?'dark':'light'],...(so[dk?'dark':'light']||{}),season:se},t=TWI[sk];
 return s.pal[id]=dk||!t?base:{...base,...(s===SCENES.room?t.room:t.out),moon:null,lit:t.lit}}
const bgC={},fgC={};
// ชั้นภาพที่ไม่ขยับ (far mid bg) แคชตามสถานที่และชุดสี
// กลางคืนมีพระจันทร์ (เฟสและตำแหน่งตามเวลาจริง) จึงต่อ moonKey ท้ายรหัสแคช และลบภาพเก่าของชั้นเดียวกันทิ้ง
const LAST={};function layer(n,tm){const ms=NOW??Date.now(),base=PLACE+'|'+n+'|'+tm+'|'+season(ms),id=tm==='dark'?base+'|'+moonKey(ms):base;if(bgC[id])return bgC[id];
 if(LAST[base]&&LAST[base]!==id)delete bgC[LAST[base]];LAST[base]=id;MOON=moonAt(ms);const s=SCN(),v=canv();s[n](v.getContext('2d'),palOf(s,tm));return bgC[id]=v}
// ฉากหลังรวมทุกชั้นแบบนิ่ง (เมฆตำแหน่งเริ่ม ไม่มีรถไฟ) ใช้ในชุดทดสอบและภาพ Design System
function sceneBg(tm){const w=WLD();if(w)return worldStill(w,{td:TOD_OF[tm]});const id=PLACE+'|all|'+tm+'|'+season()+(tm==='dark'?'|'+moonKey(NOW??Date.now()):'');if(bgC[id])return bgC[id];const s=SCN(),v=canv(),c=v.getContext('2d'),A={t:0,ms:0,d:new Date(2026,0,1,12),P:false,td:'day',sk:tm};
 if(s.far)c.drawImage(layer('far',tm),0,0);if(s.air)s.air(c,palOf(s,tm),A);if(s.mid)c.drawImage(layer('mid',tm),0,0);c.drawImage(layer('bg',tm),0,0);return bgC[id]=v}
function sceneFg(tm){const w=WLD(),id=PLACE+'|'+tm+'|'+season();if(!w&&fgC[id])return fgC[id];if(w){const v=canv(),ms=NOW??Date.now();if(w.fg)PixelWorld.blit(v.getContext('2d'),w.fg(worldA(w,{ms,d:new Date(ms),P:playing,td:TOD_OF[tm],sk:tm})));return v}const s=SCN(),k=palOf(s,tm),v=canv(),c=v.getContext('2d');s.fg(c,k);
 // เส้นขอบรอบฉากหน้า ให้เข้าชุดกับแมว
 const d=c.getImageData(0,0,SW,SH),A=(x,y)=>x>=0&&y>=0&&x<SW&&y<SH&&d.data[(y*SW+x)*4+3]>0,o=[];
 for(let y=0;y<SH;y++)for(let x=0;x<SW;x++)if(!A(x,y)&&(A(x+1,y)||A(x-1,y)||A(x,y+1)||A(x,y-1)))o.push([x,y]);o.forEach(([x,y])=>rect(c,x,y,1,1,k.line));return fgC[id]=v}
const cat={fy:FLOOR,legs:[],leg:null,x:52,dir:1,mode:'sit',t:0,dur:2500,dist:0,target:52,then:null,k:'sit'};
const rr=(a,b)=>a+Math.random()*(b-a),pickW=w=>{const E=Object.entries(w);let r=Math.random()*E.reduce((a,b)=>a+b[1],0);return(E.find(([,v])=>(r-=v)<0)||E[0])[0]}; // pickW({ชื่อ: น้ำหนัก}) → ชื่อที่สุ่มได้
function setMode(m,dur=0){if(m==='sit')dur*=pk('sit');else if(m==='nap'||m==='curl')dur*=pk('nap'); // นิสัยยืด/ย่อเวลานั่งและงีบ
 const X=SX();if(X.soft){if(m==='walk')cat.wx=Math.round(cat.x);if(m==='curl'){cat.cp=X.tight&&Math.random()<.65?X.tight:'curl';cat.cb=rr(6000,10000)}if(m==='nap')cat.np=pickW(X.naps)} // wx จุดเริ่มก้าว · cp ขดแล้วบางทีขดแน่นต่อเมื่อครบ cb · np งีบท่าไหน
 if(X.soft&&m===cat.mode&&(m==='turnOut'||m==='turnIn'))cat.tk='-'; // สั่งหันซ้ำกลางคัน: คิดเฟรมเชื่อมใหม่จากภาพที่เห็นอยู่ (catPose)
 cat.mode=m;cat.t=0;cat.nd=0;cat.dur=dur;cat.ev=null;cat.nx=null;cat.rv=0} // nx ท่าที่ต่อจากท่านี้ · rv เล่นย้อนตอนลุก (act)
// ty = แถวพื้นที่จะไป (js/petwalk.js) · ไม่ใส่ = เส้นเดิม FLOOR ที่ของในฉากทุกชิ้นอยู่
function goTo(tx,then,run=false,ty=null){if(cat.on){const a=[tx,then,run,ty];return toyDown(()=>goTo(...a))} // อยู่บนคอนโด: กระโดดลงก่อนแล้วค่อยเดินไป
 cat.bs=0;cat.then=WK.plan(tx,ty)?then:'sit';cat.run=run;if(cat.target===Math.round(cat.x)){cat.x=cat.target;cat.str=0;arrive();return}cat.dir=cat.target>cat.x?1:-1;setMode('turnOut',run?(SX().soft?180:120):260)}
// วิ่งดีด: วิ่งไปเกือบสุดอีกฝั่งของห้อง แล้ววิ่งกลับมาครึ่งทาง
function zoom(){const z=WK.zone(),R=cat.x<(z.xl+z.xr)/2,q=WK.pick(R?z.xr-24:z.xl,R?z.xr:z.xl+24,z.y0,z.y1,40);q?goTo(q.x,'zoom2',true,q.y):goTo(R?XMAX-rr(0,8):XMIN+rr(0,8),'zoom2',true)}
function arrive(){if(cat.then==='do'){const[d,fn]=cat.doing;cat.then='sit';cat.dir=d;return fn()} // goDo: ถึงจุดแล้ว
 if(cat.then==='foot'){cat.then='sit';cat.dir=-1;return play([{d:3200,k:SX().poses.tqL?'tqL':'turnL',f:0,go:()=>say([['ぽかぽか…',1600]])}],()=>setMode('bask',rr(20000,32000)))} // บ่อแช่เท้า: หันหน้าเข้าบ่อ แล้วหมอบอุ่นๆ ข้างบ่อ
 if(cat.then==='ball'||cat.then==='wand'||cat.then==='tower'||cat.then==='daruma'||cat.then==='tub')return toyArrive();if(cat.then==='zoom2'){cat.then='sit';const c=(XMIN+XMAX)/2,z=WK.zone(),q=WK.pick(c-20,c+20,z.y0,z.y1,16);if(!q||!WK.plan(q.x,q.y))return setMode('sit',rr(2500,5000));cat.dir=cat.target>cat.x?1:-1;setMode('skid',220);return}
 if(cat.then==='beg'){cat.then='sit';cat.beg=1;cat.pose=SX().beg;setMode('pose',SX().soft?GT(SX().beg):1300);return say([['ニャー',1200],['ゴロゴロ…',1800]])} // ขออาหาร: เงยหน้ามองแล้วร้อง จากนั้นถูหัวคราง (pose จบ → pet)
 if(cat.then==='greet'){cat.then='sit';const g=cat.greet||1;act('happy',g>1?2800:1600);say(g>1?[['ニャー！ ニャー！',1300],['ゴロゴロ…',1700]]:[['ニャッ♪',1500]]);return}
 if(cat.then==='come'){cat.then='sit';return setMode('sit',rr(5000,9000))} // มานั่งใกล้ๆ แล้วอยู่นานหน่อย
 if(cat.then==='bird'){cat.then='sit';const o=birdAt(env());if(o==null){cat.pose='curious';return setMode('pose',1500)}act('birdwatch',Math.max(1500,BIRD_ON-o-300));if(!talking())say([['カカカッ',1300]]);return} // ใต้หน้าต่างแล้ว: มองนก
 if(cat.then==='bask'){cat.then='sit';setMode('bask',rr(20000,32000));if(!talking()&&Math.random()<.5)say([['ぽかぽか…',1500]]);return} // นอนในแดด
 if(cat.then==='box'||cat.then==='boxhide'){const hide=cat.then==='boxhide';cat.then='sit';if(hide)cat.cool=rr(15000,20000)*pk('cool');cat.bt=(hide?rr(14000,20000):rr(8000,18000))*pk('boxT');cat.bz=!hide&&(dayPart()==='noon'||dayPart()==='night')&&Math.random()<.5;return setMode('boxin',360)} // มุดลงกล่อง
 if(cat.then==='sniff'){cat.then='sniffed';cat.dir=cat.sd||cat.dir;cat.sniff=1;return setMode('turnOut',260)} // ถึงจุดแล้วตั้งแต่ต้น: หันข้างเข้าหาของแล้วดม
 if(cat.then==='sniffed'){cat.then='sit';if(cat.sbx){cat.sbx=0;BOX_SEEN=boxKey();if(Math.random()<.6)return goTo(BOX.cx,'box')} // ดมกล่องใหม่แล้วมักมุดเข้าไปเลย
if(Math.random()<.35){cat.pose='curious';return setMode('pose',rr(1200,2200))}return setMode('sit',rr(2500,5000))}
 if(cat.then==='hunted'){cat.then='sit';cat.pose='curious';setMode('pose',1800);cat.gA=Math.random()<.5;return} // ผีเสื้อบินหนี: เงยมองตาม แล้วบางทีเลียขนกลบเกลื่อน
 if(cat.then==='leave'){cat.then='sit';cat.cool=rr(15000,20000)*pk('cool');return groom()} // เดินหนีแล้วเลียขน พักราว 15–20 วิ
 if(cat.then==='groom'){cat.then='sit';return groom()} // ยืดตัวเสร็จแล้วเลียขน
 if(cat.then==='sleep'){cat.bs=0;if(!SX().off.knead&&Math.random()<(KNP[S.stage]||0)*pk('knead')){setMode('knead',rr(2400,3600));if(!talking())say([['ふみふみ…',1400],['ゴロゴロ…',1400]]);return}return setMode('loaf',rr(3000,4500))}
 setMode('sit',rr(3000,7000))}
// ---------- ตื่นนอน / ก่อนนอน (รายงานพฤติกรรมข้อ 6–7 · ตาราง "ทางแยกหลังเหตุการณ์") ----------
// ตื่น: หาว 50% → ยืดตัวโค้งคำนับ 60% → แยกเป็น เลียขน 35% / วิ่งดีด 10% / เดินมาหาผู้ใช้ 15% / นั่งต่อ 40%
// หาว+ยืดตัวมักเกิดตอนเปลี่ยนจากหลับเป็นตื่น หรือจากพักเป็นเคลื่อนไหว (ไม่มีงานวิจัยบอกลำดับ เป็นค่าตั้งต้นเชิงออกแบบ จึงสุ่มข้ามบางขั้น) · ยืดตัวเป็นท่าหันข้าง จึงต่อด้วยเดินได้เลย ไม่เดินก็หันกลับมานั่ง
// ก่อนนอนบนเบาะ: นวด ふみふみ 30% (สนิทขึ้นนวดบ่อยขึ้น) → หมอบ → ขด · การนวดยังไม่มีงานวิจัยเชิงลึก ใช้เป็นลูกเล่นตอนผ่อนคลาย ไม่ให้เกิดทุกครั้ง
const KNP=[0,.3,.4,.5];
function rouse(){if(Math.random()<.5){cat.wk=1;return yawn()}rouse2()}
function rouse2(){cat.wk=0;if(cat.on)return setMode('sit',rr(3000,6000));const st=Math.random()<.6,pw=PLW[PLACE]||{},wy=wary(),tw=k=>((PS.w||{})[k]??1)*(pw[k]??1)*(1+((WARYW[k]??1)-1)*wy), // คิดตามนิสัย × สถานที่ × ช่วงปรับตัว เหมือน decide()
  zw=Math.min(2,tw('zoom')),cw=Math.min(2.5,tw('come')),r=Math.random()*(.75+.15*cw+.1*zw); // เลียขน .35 / เดินมาหา .15 / นั่ง .40 / วิ่งดีด .10 (ขี้อายแทบไม่เดินมาหา ขี้เซาแทบไม่วิ่ง)
 if(r<.35)return st?stretchHere('groom'):groom();
 if(r<.35+.15*cw){cat.str=st;return goFront('come')}
 if(r>=.75+.15*cw){cat.str=st;return zoom()}
 if(st)return stretchHere('sit');setMode('sit',rr(3000,6000))}
function yawn(){setMode('yawn',GT('yawn'));if(!talking()&&Math.random()<.5)say([['ふわぁ〜',1300]])}
// ยืดตัวอยู่กับที่: หันข้างไปทางกลางฉาก ยืดตัว แล้วหันกลับมานั่ง (turnIn → arrive)
function stretchHere(then){WK.stop();cat.then=then;cat.target=Math.round(cat.x);cat.str=1;cat.run=false;cat.dir=cat.x<(XMIN+XMAX)/2?1:-1;setMode('turnOut',260)}
// ทักทายตามเวลาที่หายไป (Eriksson 2017: หายนานทักแรงขึ้น · หางตั้งเดินเข้าหา = ทักทายเป็นมิตร)
// ไม่ถึง 30 นาที: ไม่ทำอะไรพิเศษ · 30 นาที–4 ชม.: เดินหางตั้งมากลางห้อง ดีใจ ฟอง ニャッ♪ (ถ้าหลับอยู่ ปล่อยหลับต่อ) · 4 ชม.ขึ้นไป: หลับอยู่ก็ตื่นก่อน แล้วเดินหางตั้งมา ดีใจนานขึ้น ニャー！→ゴロゴロ…
// ปิดแอนิเมชัน: ไม่เดิน แค่ขึ้นฟองคำพูด
function greet(ms){if(!(ms>=18e5))return;const g=ms>=144e5?2:1,asleep=cat.mode==='curl'||cat.mode==='loaf'||cat.mode==='nap';cat.greet=g;
 if(!cv||!cv.isConnected){pendGreet=ms;return}
 if(!playing)return say(g>1?[['ニャー！',1500]]:[['ニャッ♪',1500]]);
 if(asleep){if(g<2)return;cat.after='greet';return setMode('wake',1400)}greetGo()}
function greetGo(){goFront('greet')}
// มาใกล้ผู้ใช้: พื้นด้านหน้ากลางฉาก
function goFront(then){const c=(XMIN+XMAX)/2,z=WK.zone(),q=WK.pick(c-22,c+22,Math.max(FLOOR,z.y1-22),z.y1);q?goTo(q.x,then,false,q.y):goTo(c+rr(-10,10),then)}
// ขออาหาร (รายงานพฤติกรรมข้อ 12): กดให้อาหารตอน Energy ไม่พอ แทนท่าเศร้า แมวเดินหางตั้งมานั่งกลางฉากใกล้ผู้ใช้ เงยหน้ามอง「ニャー」 แล้วถูหัวคราง「ゴロゴロ…」
// เหมียวของแมวโตส่วนใหญ่ส่งถึงคน (Nicastro 2004) · เสียงครางตอนขออาหารมีเสียงร้องแฝง (McComb 2009 หลักฐานแข็ง) · ไม่ใช้ท่าเศร้า เพราะความหิวของสัตว์เลี้ยงไม่ใช่ความผิดของผู้ใช้
// หลับอยู่ = ตื่นก่อน · ปิดแอนิเมชัน = ไม่เดิน แค่เงยหน้ามองกับฟองคำพูด
function beg(woke){if(!woke&&SLEEPM[cat.mode]){cat.after='beg';return cat.mode==='wake'?0:setMode('wake',1400)}cat.lv=0; // woke = เรียกจากตอนตื่นเสร็จ จึงข้ามการเช็กว่าหลับอยู่
 if(!playing){act(SX().beg,2600);return say([['ニャー',1200],['ゴロゴロ…',1400]])}
 goFront('beg')}
const GT=k=>SX().dur[k].reduce((a,b)=>a+b,0);function groom(k='groom'){cat.gk=k;setMode('groom',GT(k)*2)} // เริ่มที่อุ้งเท้าหน้า/หน้าเสมอ แล้วต่อขาหลัง 60% (เลียไล่จากหัวลงหาง Eckstein & Hart 2000)
// เล่นท่าใดก็ได้ใน INFO ตามเวลาที่กำหนด แล้วกลับมานั่ง (ไว้ผูกกับเหตุการณ์ในแอป เช่น ตอบถูก = act('happy',1600))
function act(k,ms,nx=null){cat.pose=k;cat.beg=0;setMode('pose',ms);cat.nx=nx}
// ลูกเล่นของสัตว์รุ่นนุ่ม (ช่อง tricks): TRW = น้ำหนักตามช่วงเวลาใน decide · mutter = พูดเมื่อฟองว่าง
const sit0=()=>setMode('sit',rr(2500,5000)),mutter=(...L)=>{if(!talking())say(L)},TRW={day:15,tw:20,noon:9,night:6};
// ของแมว: เกาหูแล้วสะบัดหัว · จาม · ทิ้งตัวโชว์พุง (สนิทแล้วบ่อยขึ้น) · แตะจอเรียก · นั่งหันหลัง · ยืนสองขาชะเง้อ · เดินไปถูแก้มกับของในฉาก
SPS[0].tricks={scratch:{w:3,go:()=>{act('scratch',rr(1300,2300),()=>Math.random()<.65?act('shake',GT('shake'),sit0):sit0());mutter(['カキカキ…',1200])}},
 sneeze:{w:1.6,go:()=>{act('sneeze',GT('sneeze'),sit0);mutter(['ふぁ…',620],['くしゅん！',1000])}},
 flop:{w:()=>(S.stage>1?3:1)*(1-wary()),go:()=>{act('flop',GT('flop'),()=>act('belly',rr(4000,7500),()=>{act('flop',630,sit0);cat.rv=1}));mutter(['ゴロン♪',1300])}},
 tap:{w:2.2,go:()=>{act('tap',GT('tap')*(Math.random()<.5?2:1),sit0);mutter(['ねぇねぇ',1300])}},
 rear:{w:2,go:()=>act('rear',rr(5500,10000),sit0)},
 stand2:{w:1.6,go:()=>{act('stand2',GT('stand2')*(Math.random()<.4?2:1),sit0);if(!talking()&&Math.random()<.5)say([['ん？',900]])}},
 rub:{w:2.6,go:C=>{const at=C.poi(),x=at[Math.floor(Math.random()*at.length)],d=x-24>cat.x?1:-1;C.goDo(d>0?x-46:x-2,d,()=>{act('rub'+(d>0?'R':'L'),rr(2200,3600),()=>setMode('turnIn',260));mutter(['スリスリ…',1500])})}}};
// ชนิดที่มีของเล่นในฉาก (ชิบะ กระต่าย) เล่นท่าที่เคลื่อนตัวบนเส้น FLOOR: อยู่ที่อื่นให้เดินกลับมาก่อน
function trick(k){const T=SX().tricks,C=CTL(),n=k||pickW(Object.fromEntries(Object.entries(T).map(([n,q])=>[n,typeof q.w==='function'?q.w(C):q.w])));if(SX().toys&&(Math.round(cat.fy)!==FLOOR||cat.x<XMIN||cat.x>XMAX))return C.goDo(clamp(cat.x+cat.dir*12,XMIN,XMAX),cat.dir,()=>T[n].go(C));T[n].go(C)}
// น้ำหนักการตัดสินใจตามช่วงเวลาจริงของเครื่อง (รายงาน reports/พฤติกรรมแมวบ้าน…): แมวจริงคึกช่วงเช้า/เย็น ง่วงช่วงเที่ยงและกลางคืน
// วิ่งดีดเป็นเหตุการณ์นานๆ ครั้ง · งีบอยู่กับที่ (nap = ท่าหมอบ 8–14 วิ) เพิ่มเวลาพักโดยไม่ต้องเดินไปเบาะบ่อย · นั่งมอง (watch = ท่าสงสัย)
// ทิศทางมีหลักฐานระดับปานกลาง ส่วนตัวเลขเป็นค่าของเกม (บีบเวลา: งีบจริง ~79 นาที → curl 24–36 วิ)
const DAYW={day:{bed:9,nap:14,zoom:2,groom:14,walk:31,watch:8,come:3,sit:19,sniff:4},tw:{bed:5,nap:9,zoom:6,groom:12,walk:37,watch:9,come:4,sit:18,sniff:5},
 noon:{bed:14,nap:20,zoom:1,groom:14,walk:22,watch:8,come:2,sit:19,sniff:2},night:{bed:25,nap:20,zoom:1,groom:13,walk:16,watch:5,come:1,sit:19,sniff:2}}; // sniff = เดินไปดมของในฉาก (ที่ใหม่ดมบ่อยขึ้น) // come = เดินมานั่งใกล้ๆ ผู้ใช้เอง
// ---------- นิสัย → พฤติกรรม (รายงาน "บทพูดสัตว์เลี้ยงตามนิสัย 10 แบบ" หัวข้อ Feline Five) ----------
// บุคลิกแมวจริงมีแกนซ้ำกันข้ามงานวิจัย: กระตือรือร้น ความกลัว ความเป็นมิตรกับคน ความหุนหัน (Litchfield 2017 แมว 2,802 ตัว · Salonen 2019) ความกระตือรือร้นต่างกันมากที่สุด
// ลำดับตรงกับ TR ใน js/data/pet-lines.js · ตัวคูณทุกตัวเป็นค่าของเกม (แมวกลาง = 1) · ผูกกับมิติจริงได้มั่นใจ: พลังล้น ขี้เซา ขี้สงสัย (สูง) เงียบสงบ ขี้อาย ตัวน้อย (กลาง) ที่เหลือเป็นกรอบทางสังคม
// w = น้ำหนัก decide() · knead = โอกาสนวดก่อนนอน · sit/nap = เวลานั่ง/งีบ · tol = ความทนลูบ (ขี้อายโตตามร่าง) · shy = โอกาสเขินตอนลูบหัว · sb = กะพริบตาช้าเอง · cool = เวลาพักหลังเดินหนี · voc = ร้องเอง · hide = ไปแอบหลังของ
const PERS=[
 {w:{zoom:2,nap:.6,bed:.7,walk:1.2,watch:.6,hunt:1.8,bask:.6,box:.6},boxT:.7,startle:.8,sit:.8,voc:1.2,sb:.8,mw:'ニャッ！'},                         // 0 พลังล้น: E สูง วิ่งพล่าน นั่งไม่ติด
 {w:{zoom:.4,nap:1.5,walk:.8,hunt:.5,bask:1.4},startle:.7,sit:1.3,tol:1.2,shy:.5,sb:1.3,voc:.5,knead:1.3,mw:'…ニャ'},                 // 1 เงียบสงบ: N ต่ำ I ต่ำ หมอบนาน กะพริบตาช้าบ่อย พูดน้อย
 {w:{come:.4,zoom:.6,hunt:.8,sniff:.7,box:2.5},boxT:1.5,startle:1.6,tol:[.6,.8,1],shy:2,sb:.7,cool:1.3,hide:.35,mw:'にゃ…'},                  // 2 ขี้อาย: N สูง แอบหลังของ ทนลูบน้อยแล้วโตตามร่าง เขินบ่อย
 {w:{come:2.2},tol:.7,shy:1.5,voc:.7,mw:'ニャ'},                                                // 3 ปากแข็งแต่ใจดี: เดินมานั่งข้างๆ เอง แต่ทนการลูบที่ผู้ใช้เริ่มสั้นกว่า (ให้แมวเลือก Haywood 2021)
 {w:{nap:2,bed:1.6,zoom:.3,walk:.7,hunt:.4,bask:1.8,box:1.5},boxT:1.3,bird:.6,nap:1.4,sit:1.2,tol:1.4,sb:1.2,voc:.6,knead:1.4,mw:'ふにゃ…'},          // 4 ชิลๆ ขี้เซา: E ต่ำ งีบบ่อยและนาน ทนลูบ
 {w:{zoom:1.6,walk:1.1,nap:.7,hunt:2},bird:1.2,sit:.7,tol:.9,voc:1.1,mw:'ニャ〜'},                                      // 5 ขี้เล่นจอมแซว: E สูง I สูง พุ่งกะทันหัน เปลี่ยนท่าไว
 {w:{watch:2.8,walk:1.3,nap:.8,hunt:1.3,sniff:2.6},bird:1.2,voc:1,mw:'ンニャ？'},                                             // 6 ขี้สงสัย: E สูง N ต่ำ นั่งจ้องสงสัยบ่อย เดินสำรวจ
 {w:{come:1.6,groom:1.3,zoom:.5,hunt:.8},tol:1.1,sb:1.2,voc:.6,mw:'ニャン'},                            // 7 สุภาพเรียบร้อย: A สูง I ต่ำ เดินหางตั้งมาทัก เลียขนเรียบร้อย ไม่เรียกร้อง
 {w:{watch:2,zoom:.5},sit:1.2,voc:.8,mw:'ニャ。'},                                              // 8 นักวิชาการ: นั่งเฝ้ามอง (แมวจริงไม่มีมิติวิชาการ ความมั่นใจต่ำ)
 {w:{walk:1.3,zoom:1.2,hunt:1.4,sniff:1.3},startle:.6,cool:.6,voc:1.1,mw:'ニャッ'}];                                          // 9 ตัวน้อยขยันสู้: N ต่ำ กล้า เดินสำรวจ ฟื้นไวหลังเดินหนี
let PS={};const pk=(k,d=1)=>PS[k]??d;
// ---------- น้ำหนักตามสถานที่ (รายงานพฤติกรรมข้อ 10) ----------
// สวน: ที่โล่ง เดินสำรวจ วิ่งดีด นั่งมองบ่อยขึ้น · คาเฟ่/สถานี: ที่แคบและคนเยอะ ไม่วิ่งดีด เดินน้อย นั่ง/หมอบ/มานั่งใกล้ผู้ใช้มากขึ้น
// งานวิจัยเฉพาะคาเฟ่/สถานีไม่มี ใช้หลักทั่วไปว่าที่ใหม่ทำให้แมวเครียดแล้วค่อยๆ ผ่อนคลาย (Vinke 2014 คะแนนเครียดลดลงตลอดราว 2 สัปดาห์) ตัวเลขทั้งหมดเป็นค่าของเกม
const PLW={garden:{walk:1.3,zoom:1.5,watch:1.2},cafe:{zoom:0,walk:.5,sit:1.5,nap:1.5,come:1.5},station:{zoom:0,walk:.4,sit:1.3,watch:1.3,nap:1.2},
 konbini:{zoom:0,walk:.6,sit:1.3,watch:1.4,come:1.4},classroom:{zoom:.6,walk:1.1,watch:1.2},shrine:{walk:1.2,zoom:1.2,watch:1.3,sniff:1.3}}; // ร้านสะดวกซื้อแคบคนเข้าออก (เหมือนคาเฟ่) · ห้องเรียนโล่งเงียบ · ศาลเจ้ากลางแจ้งร่มรื่น (คล้ายสวน)
// ช่วงปรับตัว (คาเฟ่/สถานี): วันแรกที่ไประวังตัวเต็มที่ แล้วลดลงวันละหนึ่งในสาม หายเป็นปกติวันที่ 4 (FAM = จำนวนวันที่เคยอยู่ที่นั้น จาก plVisit() ใน js/place.js)
// อยู่บนจอที่นั้นนานขึ้นในรอบเดียวกันก็ค่อยๆ ผ่อนคลาย (10 นาทีเหลือ 30%) · ระวังตัว = นั่งมองรอบตัว แอบหลังของ มานั่งใกล้ผู้ใช้ (เจ้าของเป็นที่พึ่ง) งีบ/เลียขน/เดินเล่นน้อยลง ไม่วิ่งดีด กะพริบตาช้าน้อยลง
// ท่าระวังตัวต้องไม่ดูทรมาน: docs/PET_PIXEL.md หัวข้อ "กติกาการออกแบบที่ test ตรวจไม่ได้"
const WARYW={walk:.5,groom:.4,nap:.3,bed:.3,zoom:0,watch:2.2,come:1.6,sniff:1.5},WARY_AT={cafe:1,station:1,konbini:1,classroom:1};
let FAM=99,AT_MS=0;
const wary=()=>WARY_AT[PLACE]?clamp(1-(FAM-1)/3,0,1)*Math.max(.3,1-AT_MS/6e5*.7):0;
// อารมณ์รายวัน ±15% ต่อพฤติกรรม (คงที่ทั้งวัน) ให้แต่ละวันไม่เหมือนกันเป๊ะ · ใช้นาฬิกาฉาก (NOW) · _t.setJit(false) ปิดไว้ทดสอบผลของนิสัยล้วนๆ (ผลไม่แกว่งตามวัน)
let JITF=true;const jit=k=>{if(!JITF)return 1;const d=new Date(NOW??Date.now());return .85+(strHash(d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()+k)%1000)/1000*.3};
// ร้องเองนานๆ ครั้งตอนจบช่วงนั่ง เสียงตามนิสัย (Fe-BARQ วัดการส่งเสียงแยกจากความกระตือรือร้น) ไม่ทับฟองที่กำลังพูดอยู่
function meow(){if(!talking()&&cv&&cv.isConnected)say([[pk('mw','ニャ'),1100]])}
// CHR = นาฬิกาชีวิตประจำตัว (petMount ส่งมา): -1 ตื่นเช้า เลื่อนทุกช่วงเร็วขึ้น 2 ชม. · 1 นอนดึก เลื่อนช้าลง 2 ชม. · แมวบ้านปรับจังหวะตามเจ้าของได้ ตัวเลขเป็นค่าของเกม
let PART=null,CHR=0;const dayPart=(h0=new Date().getHours(),h=(h0-2*CHR+24)%24)=>PART||(h>=21||h<5?'night':h<9||h>=17?'tw':h>=11&&h<15?'noon':'day'); // tw = เช้า 05–09 / เย็น 17–21 (แมวปกติ)
// ---------- ท่าที่ใช้ของในฉาก (รายงานพฤติกรรมข้อ 8, 9, 10) ----------
// ห้อง: นกชิมะเอนางะมาเกาะหน้าต่าง → แมวที่ตื่นอยู่และว่าง (นั่ง เลียขน นั่งมอง งีบ) เดินไปใต้หน้าต่าง เงยมอง ปากสั่น「カカカッ」(chattering) จนนกบินไป
//   แมวจริงทำเสียงแกะๆ ตอนเห็นเหยื่อที่เอื้อมไม่ถึง (ยังไม่รู้หน้าที่แน่ชัด) · หลับลึก/กำลังเดิน/ทำท่าตามเหตุการณ์ในแอป ไม่ขัด · ขี้เซาสนใจน้อย ขี้เล่น/ขี้สงสัยสนใจมาก
// ห้อง: แดดบนพื้น (sunSkew) กลางวันมีตัวเลือก "อาบแดด" (เที่ยงบ่อยสุด) เดินไปนอนตะแคงในแดด 20–32 วิ แล้วตื่นแบบหาว/ยืดตัว · กลางคืนไม่มี
// สวน: ผีเสื้อบินต่ำในจอ → ตัวเลือก "ซุ่ม" (ขี้เล่น/พลังล้นบ่อย ขี้เซาน้อย) เดินไปจุดซุ่ม หมอบ ก้นส่าย 1.8–3 วิ กระโจน ตะปบ แล้วเงยมองตาม (ผีเสื้อบินหนีเสมอ ไม่ทำร้ายสัตว์) บางทีเลียขนกลบเกลื่อน
// สถานี: รถไฟเข้าจอ → ตื่นอยู่: สะดุ้ง「ビクッ！」ตามความระวังตัว (วันแรกเกือบทุกครั้ง ชินแล้วราว 30% นอกนั้นแค่หันมอง) ระวังตัวมากบางทีวิ่งไปแอบหลังเสา · หลับอยู่: บางทีสะดุ้งตื่น
// ตัวเลขทั้งหมดเป็นค่าของเกม
const env=()=>({ms:NOW??Date.now(),P:playing,td:tod()});
let SEEN_B=-1,SEEN_T=-1;
function sceneEvents(){if(!cv)return;const E=env();
 if(PLACE==='room'){const o=birdAt(E),id=Math.floor(E.ms/BIRD_T);if(o!=null&&o>600&&o<BIRD_ON-4000&&id!==SEEN_B){SEEN_B=id;birdSeen()}}
 if(PLACE==='station'){const x=trainX(E),id=Math.floor(E.ms/TRAIN_T);if(x!=null&&x<SW&&id!==SEEN_T){SEEN_T=id;trainSeen()}}}
const FREE=()=>cat.mode==='sit'||cat.mode==='groom'||(cat.mode==='pose'&&cat.pose==='curious'); // ว่างพอให้ของในฉากดึงความสนใจ
function birdSeen(){if(cat.mode==='nap'&&Math.random()<.4)return setMode('wake',900);if(!FREE()||Math.random()>Math.min(1,.85*pk('bird')))return;cat.then='bird';goTo(76+rr(-4,4),'bird')}
function trainSeen(){if(SLEEPM[cat.mode]){if(cat.mode!=='wake'&&Math.random()<.3+.4*wary())setMode('wake',900);return}
 if(!FREE())return;const wy=wary();if(Math.random()<clamp((.3+.65*wy)*pk('startle'),0,1)){act('startle',GT('startle'));if(!talking())say([['ビクッ！',900]]);cat.hideA=wy>.4&&Math.random()<.5}else{cat.pose='curious';setMode('pose',1600)}}
// จุดนอนอาบแดด: กลางแดดบนพื้น (ท่านอนตะแคงตัวอยู่ราว x+28 ของภาพ)
const baskX=()=>clamp(Math.round(84+sunSkew(tod(),new Date())*.6),XMIN,XMAX);
// ตัวเลือกเพิ่มตามฉาก: ซุ่มผีเสื้อ (สวน กลางวันและผีเสื้ออยู่ในจอ) · อาบแดด (ห้อง ไม่ใช่กลางคืน เที่ยงบ่อยสุด)
const{shishiA}=PixelWorld.scenes.garden,bflyAt=A=>PixelWorld.scenes.garden.bflyAt({...A,se:season(A.ms)});
function sceneW(){const E=env(),o={};if(PLACE==='garden'){const b=bflyAt(E);if(b&&b.x<SW-6&&b.x>10)o.hunt=7}
 if(PLACE==='room'&&E.P&&E.td!=='night')o.bask=E.td==='day'?(dayPart()==='noon'?16:10):5;
 if(boxOn()){if(BOX_SEEN!==boxKey())o.boxsniff=14;else o.box=dayPart()==='noon'||dayPart()==='night'?8:6}
 if(PLACE==='room'&&E.P&&!cat.on){const dp=dayPart(),h=(PS.w||{}).hunt??1,tw=dp==='tw'?1.5:dp==='night'?.5:1; // ของเล่น: เล่นไล่จับคึกสุดเช้า/เย็น นิสัยชอบล่าเล่นบ่อย · ขึ้นคอนโดไปนั่ง/นอนที่สูงบ่อยตอนเที่ยงและกลางคืน
  if(toyHas('ball'))o.ball=5*h*tw;if(toyHas('wand'))o.wand=4*h*tw;if(toyHas('tower'))o.tower=dp==='noon'||dp==='night'?6:4;if(decorOn('daruma'))o.daruma=3*h*tw}
 return o} // กล่องใหม่วันนี้: ไปดมก่อน แล้วค่อยมุด
function hunt(){const b=bflyAt(env());if(!b||b.x>SW-6){return setMode('sit',rr(2500,4000))}const c=cat.x+24,d=b.x>c?1:-1;
 if(SX().chase){cat.sd=d;cat.str=0;return goTo(b.x-(d>0?46.5:1.5),'sniff',true)} // วิ่งไปหาผีเสื้อแล้วหยุดดม
 let T=clamp(d>0?b.x-62:b.x+14,XMIN,XMAX); // จุดซุ่ม: หัวห่างผีเสื้อราว 18 px (หันขวาหัวอยู่ที่ x+44 หันซ้ายที่ x+4)
 if(Math.abs(T-cat.x)<6&&Math.round(cat.fy)===FLOOR){cat.dir=d;cat.hunt=1;cat.run=false;cat.str=0;return setMode('turnOut',220)} // อยู่ที่จุดซุ่มแล้ว: หันข้างแล้วหมอบเลย
 cat.str=0;goTo(T,'stalk')} // ใกล้เกินก็ถอยไปจุดซุ่มก่อน แล้วค่อยหันเข้าหาผีเสื้อตอนหยุด (halt)
// ---------- ดมของ + ดม/หมุนตัวก่อนนอน (รายงานข้อ 7 · ท่า sniff) ----------
// เดินไปดมของในฉาก (SCENES[ที่].poi): แมวสำรวจที่ใหม่ด้วยจมูกก่อน ที่ที่เพิ่งมา (FAM 1–3 วัน) ดมบ่อยขึ้นสูงสุด 2.5 เท่า · ขี้สงสัยดมบ่อยสุด · ดมแล้วบางทีนั่งเอียงคอสงสัย
// ก่อนนอนบนเบาะ: ดมเบาะ แล้วหมุนตัวกลับไปมา 1–2 รอบ (ย่ำที่นอน) ก่อนนวด/หมอบ · รายงานบอกว่ายังไม่มีหลักฐานในแมว (มีในสุนัข) จึงให้เกิดแค่บางครั้ง ค่าทั้งหมดเป็นค่าของเกม
const novel=()=>PLACE==='room'?0:clamp((4-FAM)/3,0,1),SNP=.4;let SNIFF_LAST=-1,BOX_SEEN='';const boxKey=()=>{const d=new Date(NOW??Date.now());return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()};
function sniffGo(L){const P=(L||SCN().poi||[]).filter(x=>x!==SNIFF_LAST);if(!P.length)return setMode('sit',rr(2500,5000));const px=P[Math.floor(Math.random()*P.length)];SNIFF_LAST=px;
 const O=[[1,px-46.5],[-1,px-1.5]].filter(([,t])=>t>=XMIN&&t<=XMAX),M=O.filter(([d,t])=>d>0?t>=cat.x-2:t<=cat.x+2),C=(M.length?M:O).sort((a,b)=>Math.abs(a[1]-cat.x)-Math.abs(b[1]-cat.x))[0]; // จมูกหันขวาอยู่ที่ x+46.5 หันซ้ายที่ x+1.5 · เลือกฝั่งที่เดินไปแล้วหันหน้าเข้าหาของพอดี
 if(!C)return setMode('sit',rr(2500,5000));cat.sd=C[0];cat.str=0;goTo(C[1],'sniff')}
// หมุนตัวก่อนนอน: ยืน → หันสามส่วนสี่ → หันอีกฝั่ง → ยืนอีกฝั่ง (1 หรือ 2 รอบ) ใช้ท่าที่มีอยู่ ไม่ต้องวาดใหม่
function circleSteps(d,n){const S=[];for(let i=0;i<n;i++){S.push(['turn',d,200],['turn',-d,200],['stand',-d,320]);d=-d}return S}
function decide(){if(cat.on)return topDecide();if(cat.stay>0)return setMode('sit',Math.min(cat.stay,rr(2500,5000))); // เพิ่งถูกหยิบย้าย: นั่งอยู่ที่ใหม่ ไม่เดินกลับมาบัง
 const wy=wary(),pw=PLW[PLACE]||{};if(Math.random()<(SBP[S.stage]||0)*pk('sb')*(1-wy*.6))return slowBlink();if(Math.random()<.03*pk('voc'))meow();
 const W=Object.entries({...DAYW[dayPart()],...sceneW(),...(SX().tricks?{trick:TRW[dayPart()]}:{})}).filter(([k])=>!SX().off[k]).map(([k,v])=>[k,v*((PS.w||{})[k]??1)*(pw[k]??1)*(1+((WARYW[k]??1)-1)*wy)*jit(k)*(k==='sniff'?1+1.5*novel():1)]);let r=Math.random()*W.reduce((a,b)=>a+b[1],0); // น้ำหนักตามช่วงเวลา × นิสัย × สถานที่ × ช่วงปรับตัว × อารมณ์รายวัน
 for(const[k,v]of W){if((r-=v)>=0)continue;
  if(k==='come')return goFront('come');
  if(k==='bed'&&SCN().bed!=null)return goTo(SCN().bed,'sleep');if(k==='nap'||k==='bed')return setMode('nap',rr(8000,14000));if(k==='zoom')return zoom();if(k==='groom')return groom();
  if(k==='trick')return trick();if(k==='watch'){cat.pose='curious';return setMode('pose',rr(3000,6000))}
  if(k==='ball'||k==='wand'||k==='tower')return toyGo(k);if(k==='daruma')return daruGo();
  if(k==='hunt')return hunt();if(k==='bask')return goTo(baskX(),'bask');if(k==='sniff')return sniffGo();
  if(k==='boxsniff'){cat.sbx=1;return sniffGo([BOX.x0,BOX.x1])}if(k==='box')return goTo(BOX.cx,'box');
  if(k==='walk'){if(Math.random()<Math.max(pk('hide',0),.35*wy))return goTo(XMAX-rr(0,6),'sit'); // ขี้อาย/ที่ไม่คุ้น: ไปแอบหลังของฉากหน้าฝั่งขวา (กระถาง พุ่มไม้ โต๊ะ เสา) โผล่แค่หัว
   const z=WK.zone(),q=WK.pick(z.xl,z.xr,z.y0,z.y1,24);return q?goTo(q.x,'sit',false,q.y):setMode('sit',rr(2500,5000))}break}
 setMode('sit',rr(2500,5000))}
// ---------- เล่นของเล่นในห้อง ----------
// ท่าเล่นเป็นเส้นเวลา cat.sq: { d ms, k ท่า, f เฟรม (fu(u) = เฟรมตามช่วงเวลา · ไม่ใส่ = เล่นตามจังหวะท่า), x1 จุดปลาย, y1 เส้นเท้าปลายทาง, pk จุดสูงสุดตอนลอย, go ทำตอนเริ่ม }
// ลอยตัว d = airT() เท่ากับเวลาที่ตกจริงตามความสูง (ไม่ค้างกลางอากาศ) · cat.ey = สูงจากพื้น · cat.on = 'tower' ตอนอยู่บนคอนโด
function play(sq,end){cat.sq=sq;cat.sqI=-1;cat.sqEnd=end;nextSq()}
function nextSq(){const q=cat.sq[++cat.sqI];if(!q){const e=cat.sqEnd;cat.sq=null;return e()}q.x0=cat.x;q.y0=FLOOR-(cat.ey||0);if(q.go)q.go();setMode('play',q.d)}
// ไปที่จุดเล่น: ลูกบอล = เท้าหน้าลงตรงลูกบอลพอดี (หันขวา x+46 หันซ้าย x+2) กระโจนมา 14 px · ไม้ตกแมว = ใต้ขนนก · คอนโด = ข้างคอนโดฝั่งขวา
function toyGo(k){if(!toyHas(k)||SX().off[k])return false;cat.str=0;if(SX().toys)return SX().toys.go(k);if(k==='ball'){const bx=Math.round(BALL.x),d=bx-61>=XMIN?1:-1,XL=d>0?bx-46:bx-2;cat.tb={d,XL};return goTo(XL-d*14,'ball')}
 if(k==='wand'){const XL=TOY.wand.fx-44;cat.tb={d:1,XL};return goTo(XL-10,'wand')}
 if(k==='tower'&&!cat.on)return goTo(TOY.tower.cx+2,'tower');setMode('sit',rr(2500,5000))}
// แตะดารุมะ: ไปหมอบหน้าดารุมะ ปลายเท้าที่เหยียดแตะขอบซ้ายของดารุมะพอดี
// แตะบ่อแช่เท้าออนเซ็น: เดินไปนั่งมุมขวาของบ่อ (หัวอยู่เหนือบ่อ SPOTS.onsen.foot)
const FOOT_X=86;function footGo(){if(PLACE!=='onsen')return false;cat.str=0;goTo(FOOT_X,'foot');return true}
// ออนเซ็นของชนิดที่มีถังอาบน้ำของตัวเอง (toys.bath): now = อยู่ในถังเลย (เพิ่งอาบเสร็จในหน้าต่าง) · ไม่ใส่ = เดินไปแล้วกระโดดลง
function bathGo(now){const T=SX().toys;return!!(PLACE==='onsen'&&T&&T.bath)&&T.bath(now)}
function daruGo(){cat.str=0;return goTo(DEC.daruma.x-48,'daruma')}
const part=(a,n)=>u=>a+Math.min(n-1,Math.floor(u*n)); // เล่นเฟรม a ถึง a+n-1 ให้ครบตามเวลาของช่วง (u 0–1)
function toyArrive(){const k=cat.then,F=FLOOR,fly=part(2,4),kick=part(0,2);cat.then='sit';if(SX().toys&&k!=='daruma')return SX().toys.arrive(k);
 if(k==='daruma'){const up=SX().soft?3:1,hit=SX().soft?5:1;cat.dir=1; // หมอบเล็ง → ยกเท้างออุ้งเท้า → เหยียดแตะ ดารุมะเอนแล้วโยกกลับ → หมอบมองตาม
  return play([{d:rr(900,1400),k:'crouchR'},{d:260,k:'batR',fu:part(0,up)},{d:380,k:'batR',fu:part(up,hit),go:()=>{DARU.v+=DARU_KICK;if(!talking())say([['コロン',800]])}},{d:1500,k:'crouchR',f:0}],()=>setMode('turnIn',260))}
 if(k==='ball'){const{d,XL}=cat.tb,D=d>0?'R':'L',pk=F-5;cat.dir=d; // หมอบซุ่มก้นส่าย → ถีบ → ลอย 5 px → ตะปบโดน ลูกบอลกลิ้งออกไป → หมอบมองตาม
  return play([{d:rr(1300,1800),k:'crouch'+D},{d:120,k:'pounce'+D,fu:kick,x1:cat.x+d*2},{d:airT(F,F,pk)*1000,k:'pounce'+D,fu:fly,x1:XL,y1:F,pk},
   {d:1300,k:'pin'+D,go:()=>{BALL.v=d*BALL_V;if(!talking())say([['チリン♪',900]])}},{d:900,k:'crouch'+D}],()=>setMode('turnIn',260))}
 if(k==='wand'){const{XL}=cat.tb,pk=F-9;cat.dir=1;WAND.amp=Math.max(WAND.amp,.6); // ขนนกแกว่ง → เอียงหัวมอง → หมอบซุ่ม → กระโจนขึ้น 9 px → ตะปบขนนกลงพื้น → ปล่อย ขนนกเด้งแกว่ง
  return play([{d:1400,k:'curious',f:0},{d:1100,k:'crouchR'},{d:120,k:'pounceR',fu:kick},{d:airT(F,F,pk)*1000,k:'pounceR',fu:fly,x1:XL,y1:F,pk},{d:1300,k:'pinR',go:()=>{WAND.pull=1}}],
   ()=>{WAND.pull=0;WAND.amp=1;setMode('turnIn',260)})}
 const T=TOY.tower,top=T.b-T.top,xt=T.cx-24,pk=top-5;cat.dir=-1; // มองวัดระยะ → ย่อตัวสะสมแรง → ถีบ → ลอยเป็นเส้นโค้งเลยขอบ 5 px (ท่ากระโดดขึ้นที่สูง: ลอยเอื้อม แล้วขาหน้าแตะขอบ) → ลงแล้วย่อรับแรง → นั่ง
 play([{d:1200,k:'curious'},{d:700,k:'crouchL'},{d:100,k:'leapUpL',f:0},{d:airT(F,top,pk)*1000,k:'leapUpL',fu:part(1,5),x1:xt,y1:top,pk},{d:300,k:'crouchL',f:0,go:()=>{cat.on='tower'}}],
  ()=>{cat.x=T.cx-25;cat.dir=1;setMode('sit',rr(4000,8000))})}
// บนคอนโด: นอนที่สูง (เที่ยง/กลางคืนบ่อย) เลียขน นั่งมองต่อ หรือกระโดดลง
function topDecide(){if(SX().toys)return SX().toys.idle();const n=dayPart()==='noon'||dayPart()==='night',r=Math.random();if(r<(n?.45:.25))return setMode('curl',rr(20000,32000));if(r<(n?.6:.45))return groom();
 if(r<(n?.75:.7))return setMode('sit',rr(4000,8000));toyDown(()=>setMode('sit',rr(2500,5000)))}
// กระโดดลง: ย่อตัวที่ขอบ → ถีบ → ลอยขึ้นนิดแล้วตก (ท่ากระโจน) → ลงพื้นย่อรับแรง
function toyDown(then){if(SX().toys)return SX().toys.down(then);const T=TOY.tower,top=T.b-T.top,pk=top-3,F=FLOOR;cat.dir=1;
 play([{d:400,k:'crouchR',x1:T.cx-24},{d:120,k:'pounceR',fu:part(0,2)},{d:airT(top,F,pk)*1000,k:'pounceR',fu:part(2,4),x1:T.cx-2,y1:F,pk,go:()=>{cat.on=null}},{d:250,k:'crouchR',f:0}],()=>{cat.ey=0;then()})}
function toyReset(){if(!cat.on&&cat.mode!=='play')return;cat.on=null;cat.ey=0;cat.sq=null;WAND.pull=0;if(SX().toys)SX().toys.reset();setMode('sit',rr(2500,5000))}
// กระโดดแทนการก้าว (gait.walk/run = { len, hop:[{ d ms, a } ก่อนลอย · { d } ลอย · { d, z } หลังลง] }): เท้าอยู่กับพื้นตัวเลื่อนทีละ px ตามภาพ (a จากจุดเริ่ม · z ก่อนถึงจุดลง) ช่วงลอยเลื่อนต่อเนื่อง
// แบ่งระยะที่เหลือเป็นจำนวนครั้งเต็ม ลงตรงเป้าพอดี ไม่หยุดกลางอากาศ · ระยะสั้นกว่า len ย่อ a z ตามส่วน
const hopX=(L,i,u,S,len)=>{const k=Math.min(1,S/len),q=L[i];if(q.a!=null)return q.a*k;if(q.z!=null)return S-q.z*k;const n=L.findIndex(v=>v.a==null),e=L.findIndex(v=>v.z!=null),x0=L[n-1].a*k,x1=S-L[e].z*k;let t=0,T=0;for(let j=n;j<e;j++){if(j<i)t+=L[j].d;T+=L[j].d}return x0+(x1-x0)*(t+u*q.d)/T};
function hopAt(L,t){let i=0;while(i<L.length-1&&t>=L[i].d)t-=L[i++].d;return[i,Math.min(1,t/L[i].d)]}
function hopStep(m,dt){const G=SX().gait[m],T=G.hop.reduce((n,q)=>n+q.d,0);if(!cat.hop||cat.t<=dt||cat.hop.m!==m)cat.hop=null;if(!cat.hop){const left=cat.target-cat.x,n=Math.max(1,Math.round(Math.abs(left)/G.len));cat.hop={m,t:0,n,x0:cat.x,s:left/n}}
 const h=cat.hop;h.t+=dt;while(h.t>=T&&h.n>0){h.t-=T;h.n--;h.x0+=h.s}if(h.n<1){cat.x=cat.target;cat.hop=null;if(legNext(m))return;if(m==='run'&&cat.then==='zoom2')arrive();else setMode('halt',m==='run'?240:300);return}
 const[i,u]=hopAt(G.hop,h.t),x=clamp(h.x0+Math.sign(h.s)*hopX(G.hop,i,u,Math.abs(h.s),G.len),Math.min(h.x0,cat.target),Math.max(h.x0,cat.target));cat.dist+=Math.abs(x-cat.x);cat.x=x}
// ถึงปลายช่วงหนึ่งของทางเดิน: ไปช่วงถัดไป กลับทิศ = หยุดยืนแล้วหันตัว (cat.nd = ทิศใหม่) · คืน false เมื่อถึงที่หมาย
function legNext(m){const d=WK.next();if(!d)return false;cat.hop=null;if(d!==cat.dir){setMode('halt',m==='run'?160:140);cat.nd=d}return true}
function step(dt){stepMode(dt);WK.sync()}
function stepMode(dt){if(playing)sceneEvents();const m=cat.mode;if(playing)AT_MS+=dt;if(cat.stay>0)cat.stay-=dt;if(cat.tol>0)cat.tol=Math.max(0,cat.tol-TOL_DECAY*dt/1000);if(cat.cool>0&&(cat.cool-=dt)<=0){cat.cool=0;cat.tol=0} // มาตรวัดความทนค่อยๆ ลด · พักครบแล้วกลับมาเล่นได้ตามปกติ
 if(!playing&&!TAPM[m])return;if(cat.tr){if((cat.tr.t+=dt)>=cat.tr.d)cat.tr=null;if(playing)toyStep(dt);return} // กำลังเล่นเฟรมระหว่างทาง: เวลาของท่าใหม่หยุดรอ ของเล่นยังขยับ
 cat.t+=dt;if(playing)toyStep(dt);
 if(m==='play'&&cat.sq){const q=cat.sq[cat.sqI],u=Math.min(1,cat.t/q.d);if(q.x1!=null)cat.x=q.x0+(q.x1-q.x0)*u;if(q.y1!=null)cat.ey=FLOOR-(q.pk!=null?arcY(q.y0,q.y1,q.pk,u):q.y0+(q.y1-q.y0)*u)}
 const BD=SX().poses.peek?1:BOX.dy;cat.dy=m==='boxin'?BD*Math.min(1,cat.t/360):m==='box'?BD:m==='boxout'?BD*Math.max(0,1-cat.t/300):0; // มุดลง/โผล่ขึ้นจากกล่อง
 if(m==='pounce')cat.x=clamp(cat.x+cat.dir*.04*dt,XMIN,XMAX); // กระโจนไปข้างหน้าราว 17 px
 if((m==='walk'||m==='run')&&SX().gait[m].hop)return hopStep(m,dt);if(m==='walk'||m==='run'){const left=cat.target-cat.x,d=SX().gait[m].v*dt/1000*(m==='run'&&SX().soft?Math.min(1,.3+Math.abs(left)/14):1);if(Math.abs(left)<=d){cat.x=cat.target;if(legNext(m))return;if(m==='run'&&cat.then==='zoom2')arrive();else setMode('halt',m==='run'?240:300)}else{cat.x+=Math.sign(left)*d;cat.dist+=d}return}
 if(!cat.dur||cat.t<cat.dur)return;
 ({play:nextSq,sit:decide,turnOut:()=>{if(cat.hunt===1){cat.hunt=2;return setMode('crouch',rr(1800,3000))}if(cat.sniff){cat.sniff=0;return setMode('sniff',rr(1600,2600))}if(cat.str){cat.str=0;return setMode('stretch',GT('stretchR'))}cat.run?setMode('run'):setMode('rise',260)},
  crouch:()=>{setMode('pounce',GT('pounceR'));if(!talking()&&Math.random()<.4)say([['ニャッ',800]])},pounce:()=>setMode('pin',GT('pinR')*1.4),pin:()=>{cat.hunt=0;cat.then='hunted';setMode('turnIn',260)}, // ซุ่ม → กระโจน → ตะปบ → หันกลับมามอง
  bask:()=>{cat.wk=1;rouse()},
  stretch:()=>Math.random()<.5?setMode('hind',GT('hindR')):cat.target===Math.round(cat.x)?setMode('turnIn',260):setMode(cat.run?'run':'walk'), // ยืดตัวจบที่ท่ายืน เดินต่อได้เลย · ครึ่งหนึ่งยืดขาหลังต่อ
  hind:()=>cat.target===Math.round(cat.x)?setMode('turnIn',260):setMode(cat.run?'run':'walk'),
  boxin:()=>{setMode('box',cat.bt||10000);if(!talking()&&Math.random()<.4)say([[cat.bz?'…ぬくぬく':'ニャ♪',1300]])},box:()=>setMode('boxout',300),boxout:()=>{cat.dy=0;setMode('sit',rr(2500,5000))}, // นั่งในกล่อง: โผล่หัว (ง่วงก็สัปหงก) แล้วกระโดดออก
  sniff:()=>{if(cat.bs===1){cat.bs=2;cat.cs=circleSteps(cat.dir,Math.random()<.5?1:2);return setMode('circle',cat.cs.reduce((a,b)=>a+b[2],0))}setMode('turnIn',260)},
  circle:()=>{const L=cat.cs[cat.cs.length-1];cat.dir=L[1];cat.cs=null;setMode('turnIn',260)},
  yawn:()=>cat.wk?rouse2():setMode('sit',rr(2500,5000)),knead:()=>setMode('loaf',rr(3000,4500)),skid:()=>setMode('run'),rise:()=>setMode('walk'),halt:()=>{if(cat.nd){cat.dir=cat.nd;return setMode('turnOut',cat.run?180:260)}if(SX().soft&&['do','ball','daruma',...(SX().toys?['wand','tower','tub']:[])].includes(cat.then))return arrive(); // ทำต่อจากท่ายืนเลย ไม่หันกลับมานั่งก่อน
   if(cat.then==='sniff'){cat.then='sniffed';cat.dir=cat.sd||cat.dir;return setMode('sniff',rr(1600,2600))}
   if(cat.then==='sleep'&&!cat.bs&&Math.random()<SNP){cat.bs=1;return setMode('sniff',rr(1100,1700))} // ก่อนนอน: ดมเบาะ → หมุนตัว
   if(cat.then==='stalk'){cat.then='sit';cat.hunt=2;const b=bflyAt(env());if(b)cat.dir=b.x>cat.x+24?1:-1;return setMode('crouch',rr(1800,3000))}setMode('turnIn',260)},turnIn:arrive,loaf:()=>setMode('curl',rr(24000,36000)),curl:()=>setMode('wake',1500),nap:()=>{cat.wk=0;Math.random()<.3?yawn():setMode('sit',rr(2500,5000))}, // งีบเสร็จบางทีหาว
  wake:()=>{if(cat.after==='greet'){cat.after=null;cat.str=1;return greetGo()}if(cat.after==='beg'){cat.after=null;return beg(true)}rouse()}, // หายไปนาน: ตื่นแล้วยืดตัวก่อนเดินมาทัก (Eriksson 2017)
  groom:()=>cat.gk==='groom'&&Math.random()<.6?groom('groomLeg'):setMode('sit',rr(2500,5000)),
  pose:()=>{if(cat.nx)return cat.nx();if(cat.beg){cat.beg=0;return setMode('pet',2000)}if(cat.hideA){cat.hideA=0;return goTo(XMAX-rr(0,4),'sit')}if(cat.gA){cat.gA=0;return groom()}cat.pose==='eat'&&Math.random()<.6?groom():setMode('sit',rr(2500,5000))}, // หลังกินมักเลียขน · ขออาหาร: มองเสร็จแล้วถูหัว
  shy:()=>setMode('sit',rr(2000,4000)),pet:()=>SX().tricks?.flop&&playing&&S.stage>1&&Math.random()<.3?trick('flop'):setMode('sit',rr(2500,5000)),notice:()=>setMode('sit',rr(2000,4000)),annoy:()=>{const l=cat.lv;cat.lv=0;if(SX().sulk&&playing&&l>1&&Math.random()<.45)return act(SX().sulk,rr(4000,7000),sit0);setMode('sit',rr(2500,4500))},sblink:()=>setMode('sit',rr(2500,5000))})[m]()}
// ---------- ท่าเชื่อม: ทุกครั้งที่สัตว์รุ่นนุ่มเปลี่ยนท่า เล่นเฟรมระหว่างทางก่อน ----------
// ช่อง links บอกผัง แถวละจุดพัก: [จุด, จุดก่อนหน้า, ขาไป, ขากลับ, [ท่าที่พักอยู่จุดนี้], ข้าม] · F = นั่งหันหน้า (ท่าที่ไม่อยู่ในผัง) · R L = ยืนข้าง · '-' = ท่าที่เปลี่ยนทันที ไม่มีเฟรมเชื่อม
//   ขาไป ขากลับ = [[ท่า, เฟรมแรก, เฟรมสุดท้าย, ms], …] ไม่ใส่ = ทุกเฟรมตามจังหวะของท่า · ขากลับ null = เล่นขาไปย้อน · ข้าม { จุดที่เพิ่งออกมา: จำนวนเฟรมขากลับที่ไม่เล่น }
// navOf → TREE[จุด] = { par จุดก่อนหน้า, dn เฟรมขาไป, up เฟรมขากลับ, skip } · AT['ท่า:เฟรม'] = [จุด, เป็นขาไปไหม, ลำดับ] · NODE[ท่า] = จุดพัก · UT = กลับตัวขวาไปซ้าย
const rev=L=>L.slice().reverse();
function navOf(X){const TREE={},AT={},NODE={},bad=m=>{throw new Error(`ชนิดสัตว์ "${X.name}" ผังท่าเชื่อม links: ${m}`)},
 fr=L=>L.flatMap(([k,a=0,b,ms])=>{const D=X.poses[k]&&X.dur[k];if(!D)bad(`ไม่มีท่าเชื่อม "${k}" หรือจังหวะเฟรมของท่านี้`);const o=[],z=b??D.length-1,s=a<=z?1:-1;if(!D[a]||!D[z])bad(`ท่าเชื่อม "${k}" มี ${D.length} เฟรม แต่ผังใช้เฟรม ${a}–${z}`);for(let f=a;f!==z+s;f+=s)o.push([k,f,ms||D[f]]);return o});
 for(const D of['R','L'])for(let f=0;f<4;f++)AT['settle'+D+':'+f]=[D,1,3-f];
 for(const[n,par,go,back,at=[],skip={}]of X.links){const no=at.filter(k=>!X.poses[k]);if(no.length)bad(`จุดพัก ${n} อ้างท่าที่ไม่มี: ${no.join(' ')}`);for(const k of at)NODE[k]=n;if(n==='-')continue;
  if(par!=='F'&&!TREE[par])bad(`จุดพัก ${n} ต่อจากจุด ${par} ที่ยังไม่มีแถว`);const dn=fr(go),up=back&&fr(back);TREE[n]={par,dn,up:up||rev(dn),skip};for(const[L,down]of[[dn,1],[up||[],0]])L.forEach(([k,f],i)=>{AT[k+':'+f]??=[n,down,i]})}
 const lost=Object.keys(X.poses).filter(k=>/[RL]$/.test(k)&&X.poses[k.slice(0,-1)+(k.endsWith('R')?'L':'R')]&&X.dur[k]&&!NODE[k]&&!AT[k+':0']);if(lost.length)bad(`ท่าหันข้างไม่อยู่ในผัง: ${lost.join(' ')}`);
 return{TREE,AT,NODE,UT:X.poses.ut?fr([['ut']]):[]}}
// ผังของแมว: T นั่งหางโอบเท้า · H หมอบ แล้วแยกไปแต่ละท่านอน
SPS[0].links=[['T','F',[['wrap']]],
 ...['R','L'].flatMap(D=>[[D,'F',[['turn'+D]],null,['walk','walkUp','stand','tq','stretch','hind'].map(k=>k+D)],['sn'+D,D,[['snIn'+D]],null,['sniff'+D]],['cr'+D,D,[['crIn'+D]],null,['crouch','pin','bat','pounce','leapUp'].map(k=>k+D)],['rn'+D,D,[['brk'+D,2,2]],[['brk'+D,0,1]],['run'+D,'brk'+D]],['rb'+D,D,[],null,['rub'+D]]]),
 ...Object.entries({gr:'groom',gl:'groomLeg',sc:'scratch',sh:'shy',s2:'stand2',rd:'read'}).map(([n,k])=>[n,'F',[[n==='s2'?'st2In':n+'In']],null,[k]]),['et','F',[['etIn']],[['etOut']],['eat']],['rr','R',[['rrIn']],null,['rear']],['dz','T',[],null,['doze']],
 ['H','T',[['lieC',0,5]],[['upC',8]]],['C','H',[['lieC',6]],[['upC',0,7]],['curl'],{B:3}],['B','C',[['lieB',1]],[['upB',0,4]],['ball']],['N','H',[['lieL',6]],[['upL',0,2]],['loaf']],['G','H',[['lieG',6]],[['upG',0,7]],['gomen']],['K','F',[['lieK']],[['upK']],['bask']],['P','F',[['flop']],[['flop',8,0,65]],['belly']]];
SPS[0].leave=(k,f)=>{const o=[];if(k==='doze')for(let h=LU.doze[f]-2;h>0;h-=2)o.push(['nod',h,70]);return k.startsWith('rub')?[[k,8,80]]:o}; // สัปหงก: เงยหัวขึ้นก่อน · ถูแก้ม: ดึงหัวกลับก่อน
softOf(SPS[0]);
const nodeOf=k=>SX().nav.NODE[k]||'F',anc=n=>{const r=[n],{TREE}=SX().nav;while(TREE[n])r.push(n=TREE[n].par);return r}; // anc = จุดนี้ไล่กลับไปถึง F
const isTurn=k=>/^(turn|settle)/.test(k),sideAt=(k,f)=>{if(k==='ut')return f<3?'R':'L';const a=SX().nav.AT[k+':'+f];return a&&isTurn(k)?a[2]>1?a[0]:'F':anc(a?a[0]:nodeOf(k)).find(n=>n==='R'||n==='L')||'F'}; // ภาพนี้ยืนหันข้างไหน (F = หันหน้า)
// เฟรมจากภาพที่เห็นอยู่ (ท่า k เฟรม f) ไปถึงจุด to: ค้างกลางทางอยู่ก็เล่นต่อหรือย้อนจากเฟรมนั้น · ขึ้นไปหาจุดร่วม แล้วลงไปจุดหมาย · R กับ L กลับตัวโดยไม่ต้องนั่ง (ut)
function route(k,f,to){const{TREE,AT,UT}=SX().nav,out=[],goal=anc(to),a=AT[k+':'+f];let n=nodeOf(k),last;
 if(k==='ut'){const L=goal.includes('L')||!goal.includes('R')&&f>2;out.push(...(L?UT.slice(f+1):rev(UT.slice(0,f))));n=L?'L':'R'}
 else if(a){const[x,dn,i]=a,E=TREE[x],go=goal.includes(x);out.push(...(go?dn?E.dn.slice(i+1):rev(E.up.slice(0,i)):dn?rev(E.dn.slice(0,i)):E.up.slice(i+1)));n=go?x:E.par;last=x}
 else if(n==='-'||to==='-')return out;
 else if(SX().leave)out.push(...SX().leave(k,f,to));
 while(!goal.includes(n)){const o=n==='R'?'L':n==='L'?'R':null;if(o&&goal.includes(o)){out.push(...(n==='R'?UT:rev(UT)));n=o;if(to!==n)out.push(['stand'+n,0,55]);continue}
  const E=TREE[n];out.push(...E.up.slice(E.skip[last]||0));last=n;n=E.par}
 for(const x of rev(goal.slice(0,goal.indexOf(n))))out.push(...TREE[x].dn);return out}
const QUICK={pet:1,shy:1,notice:1,annoy:1,sblink:1}; // ถูกแตะ: ไปถึงท่าใหม่ให้ไว
// เตรียมเฟรมระหว่างทางจากภาพล่าสุด [k, f] ไปท่าใหม่ b · โหมดหันตัวเป็นเฟรมระหว่างทางอยู่แล้ว จึงเลื่อนเวลาให้ต่อจากมุมที่ค้างอยู่ · ท่าใหม่เป็นท่าเชื่อมเอง (ทิ้งตัว) = ไปแค่จุดที่ท่านั้นเริ่ม · ลอยอยู่กลางอากาศ (pk) ไม่มีเฟรมคั่น
function trTo([k,f],b){const m=cat.mode,D=cat.dir>0?'R':'L',{TREE,AT}=SX().nav,U=SX().prog||{},at=sideAt(k,f);let q;if(m==='play'&&cat.sq&&cat.sq[cat.sqI].pk!=null)return null;
 if(m==='turnOut'||m==='turnIn'){const a=AT[k+':'+f],out=m==='turnOut';
  if(a&&a[0]===D&&isTurn(k))cat.t=cat.dur*(out?a[2]:3-a[2])/4;
  else if(out?at!=='F':at!==D){q=route(k,f,out?D:'F');cat.t=cat.dur}
  else q=route(k,f,out?'F':D)}
 else{const t=AT[b.join(':')];q=route(k,f,!t?nodeOf(b[0]):t[1]&&!cat.rv?TREE[t[0]].par:t[0])}
 if(!q||!q.length)return null;
 if(QUICK[m]||m==='turnOut'&&cat.run||m==='wake'&&cat.dur<1200)q=q.filter(([k,f],i)=>!i||q[i-1][0]!==k||!U[k]||U[k][f]!==U[k][q[i-1][1]]).map(([k,f])=>[k,f,45]); // เร็ว: ข้ามเฟรมที่ค้างนิ่ง
 return{q,t:0,d:q.reduce((s,v)=>s+v[2],0)}}
const trAt=({q,t})=>{let i=0;while(i<q.length-1&&t>=q[i][2])t-=q[i++][2];return[q[i][0],q[i][1]]};
// ภาพที่เห็นตอนนี้ [ท่า, เฟรม] · tk ท่าที่อยู่หรือกำลังไป · tv ภาพล่าสุด · tr เฟรมระหว่างทางที่กำลังเล่น · trTo เลื่อน cat.t ได้ จึงอ่านท่าอีกครั้ง
function catPose(){let b=poseNow();if(!SX().soft||!playing||CARRY){cat.tr=null;cat.tk=b[0];return cat.tv=b}
 if(cat.tk!==b[0]){cat.tr=cat.tk&&cat.tv?trTo(cat.tv,b):null;cat.tk=b[0];b=poseNow()}
 return cat.tv=cat.tr?trAt(cat.tr):b}
// ท่าตามโหมดของตัวควบคุม (ยังไม่รวมเฟรมระหว่างทาง)
function poseNow(){const m=cat.mode,X=SX(),soft=X.soft,D=cat.dir>0?'R':'L',at=(k,t=cat.t)=>[k,playing?frameAt(X.dur[k],t):(X.still||{})[k]||0];
 if(m==='play'&&cat.sq){const q=cat.sq[cat.sqI];return q.fu?[q.k,q.fu(Math.min(1,cat.t/q.d))]:q.f!=null?[q.k,q.f]:at(q.k)}
 if(m==='run'&&soft&&X.poses.brkR&&Math.abs(cat.target-cat.x)<9)return['brk'+D,0]; // ใกล้ถึงที่หมาย: เบรก เท้ายันพื้น
 if(m==='walk'||m==='run'){const g=X.gait[m];return[(m==='walk'&&(cat.then==='greet'||cat.then==='come'||cat.then==='beg')?'walkUp':m)+D,
  g.hop?cat.hop&&cat.hop.m===m?hopAt(g.hop,cat.hop.t)[0]:0:m==='walk'&&soft?Math.abs(Math.round(cat.x)-(cat.wx??0))%g.n:Math.floor(cat.dist/g.step)%g.n]} // สัตว์รุ่นนุ่มเดิน: เลื่อน 1 px เปลี่ยน 1 เฟรมพร้อมกัน เท้าที่แตะพื้นจึงอยู่กับที่
 if(m==='skid')return['stand'+(cat.dir>0?'L':'R'),0]; // หยุดกึกยังหันทางเดิมก่อนกลับตัว
 if(m==='crouch'||m==='pounce'||m==='pin')return at(m+D);
 if(m==='circle'&&cat.cs){let t=cat.t,i=0;while(i<cat.cs.length-1&&t>=cat.cs[i][2])t-=cat.cs[i++][2];const[q,d]=cat.cs[i];return at((q==='turn'&&X.poses.tqR?'tq':q)+(d>0?'R':'L'),t)} // หมุนตัวก่อนนอน
 if(m==='turnOut'||m==='turnIn'){const k=(m==='turnIn'&&soft?'settle':'turn')+D;return soft&&playing?[k,Math.min(3,Math.floor(cat.t/cat.dur*4))]:at(k)}
 if(m==='pose'&&cat.pose==='flop'&&cat.rv)return['flop',8-Math.min(8,Math.floor(cat.t/70))]; // ลุกจากโชว์พุง: เล่นย้อน
 const k=m==='rise'||m==='halt'?'stand'+D:m==='stretch'||m==='hind'||m==='sniff'?m+D:m==='pose'?cat.pose:soft&&{...(X.poses.peek?{boxin:'peek',box:cat.bz?'peekZ':'peek',boxout:'peek'}:{}),nap:cat.np,curl:cat.t>cat.cb?cat.cp:'curl'}[m]||
  {sit:'sit',boxin:'sit',box:cat.bz?'doze':'sit',boxout:'sit',loaf:'doze',nap:'doze',wake:'doze',curl:'curl',shy:'shy',groom:cat.gk||'groom',carry:'sit',pet:'pet',notice:'curious',annoy:cat.lv>1?'lash':'annoyed',sblink:'slowBlink',yawn:'yawn',knead:'knead',bask:'bask'}[m];
 return at(cat.on&&X.toys?X.toys.pose(k):k)}
// ฝุ่นบนขน (ออนเซ็น js/onsen.js บอกจำนวนจุด DUSTN ตามความสกปรก · 0 = ไม่มี): จุดเทาก้อน 2×2 บนพิกเซลขนด้านใน ตำแหน่งคงที่ต่อท่า · ใช้ทั้งในฉาก ภาพแมวตัวใหญ่ (PixelCat.portrait) แมวบนแผนที่เมืองและบนบัตรโปรไฟล์ (PixelCat.dust)
let DUSTN=0;const FUR_DUST=['#b7ad9e','#8f8577','#d4ccbf'],DPC={};
function dustPts(g,n,key){if(!n)return[];const id=n+'|'+(key||g.map(r=>r.map(v=>v?1:0).join('')).join(''));if(DPC[id])return DPC[id];const P=[];
 for(let y=4;y<g.length-4;y++)for(let x=2;x<g[y].length-2;x++)if(g[y][x]&&g[y-1][x]&&g[y+1][x]&&g[y][x-1]&&g[y][x+1]&&g[y+1][x+1])P.push([x,y]);
 const R=seedRng(1234),out=[];for(let i=0;i<n&&P.length;i++){const q=P[Math.floor(R()*P.length)];if(!out.some(([u,v])=>u===q[0]&&v===q[1]))out.push(q)}return DPC[id]=out}
const dustAt=(c,x,y,i)=>{dot(c,x,y,FUR_DUST[0]);dot(c,x+1,y,FUR_DUST[1]);dot(c,x,y+1,FUR_DUST[1]);if(i%2)dot(c,x+1,y+1,FUR_DUST[2])};
const sprite=(k,f,tm,coat,acc,idle)=>keep(SPR,[k,f,tm,coat,acc,idle,S.sp].join('|'),SPR_MAX,()=>{const v=document.createElement('canvas');v.width=W;v.height=H;draw(v.getContext('2d'),frame(k,f,tm,coat,acc,idle));return v});
// ---------- ผูกกับแอป ----------
// ท่าอารมณ์ตามเหตุการณ์: ถ้าแมวกำลังเดิน/หันตัวอยู่ให้รอจบก่อน (ไม่ให้ท่าสะดุด) แล้วค่อยเล่นตอนนั่งพัก
const CALM={sit:1,pose:1,shy:1,groom:1,wake:1,loaf:1,curl:1,nap:1,pet:1,notice:1,annoy:1,sblink:1,yawn:1,knead:1,bask:1,box:1},SLEEPM={curl:1,loaf:1,nap:1,wake:1},TAPM={shy:1,wake:1,pet:1,notice:1,annoy:1,sblink:1}; // TAPM = ท่าตอบการแตะ เดินต่อได้แม้ปิดแอนิเมชัน
// ---------- แตะแมว: แยกโซน + มาตรวัดความทน (รายงานพฤติกรรมข้อ 4) ----------
// แมวชอบให้ลูบหัว/ขมับที่สุด ไม่ชอบโคนหางที่สุด (Soennichsen & Chamove 2002, Ellis 2015) · ให้แมวได้เลือกเอง แตะถี่เกินไปแมวเตือนเป็นขั้นแล้วเดินหนี (Haywood 2021)
// ไม่มีงานวิจัยบอกว่าลูบได้กี่ครั้ง ตัวเลขทั้งหมดเป็นค่าของเกม: มาตรวัดเพิ่มตามน้ำหนักของโซน ลดลง 0.2 ต่อวิ
//   แตะหัวห่างกัน ~2 วิ: ราวครั้งที่ 6 เริ่มเตือน · แตะรัว: ครั้งที่ 4 เตือน ครั้งที่ 7 เดินหนี · โซนตัว/หางทนได้น้อยกว่า · ร่าง 2/3 (สนิทขึ้น) ทนได้มากขึ้น
// ท่าตอบการแตะ: docs/PET_PIXEL.md หัวข้อ "กติกาการออกแบบที่ test ตรวจไม่ได้"
const TAPW={head:1,body:1.5,tail:2.5,belly:2,sleep:.5,move:.5},TOL=[3.5,5,6.5],TOL_DECAY=.2,TOLK=[1,1,1.15,1.3],SHYP=[0,.4,.15,0]; // SHYP = โอกาสเขินแทนถูกลูบ ตามร่าง (ยังไม่สนิทเขินบ่อย)
cat.tol=0;cat.cool=0;cat.lv=0;
// ของที่แตะได้ในฉาก (ศาลเจ้า): กรอบ [x, y, กว้าง, สูง] ในพิกัดฉาก · แมวบังของ = แตะแมว (ในกรอบตัวแมวคืนค่า null)
const SPOTS={tokyo:{crepe:[3,45,36,29],shop:[50,38,46,36],tower:[100,0,25,56],post:[135,56,13,22]},shrine:{luck:[19,52,24,21],ema:[60,42,31,31],kuji:[91,52,14,21],oma:[104,43,28,30]},station:{ben:[34,46,42,34],tix:[77,51,17,29],stamp:[129,58,17,22]},
 onsen:{pet:[110,36,27,28],milk:[148,40,12,24],dango:[134,54,14,14],foot:[60,54,48,14],tix:[40,41,12,20]},konbini:{snack:[22,51,21,20],light:[46,12,19,59],cold:[66,12,40,59],reg:[139,27,16,25]},
 market:{rice:[2,38,37,34],fish:[40,36,42,32],veg:[116,38,44,34]}};
// กรอบแตะแมว: เฉพาะพิกเซลของภาพแมวเฟรมที่วาดอยู่ ณ ตำแหน่งแมวตอนนี้ (cat.x) เผื่อขอบ HIT px · ช่องว่างข้างหู ใต้คาง ข้างหาง = แตะของในฉากข้างหลัง
const HIT=2,MSK={};function onCat(x,y){if(!cur)return false;const key=[cur.k,cur.f,cur.tm,S.coat,S.acc,cur.idle,S.sp].join('|');let m=MSK[key];
 if(!m){const g=frame(cur.k,cur.f,cur.tm,S.coat,S.acc,cur.idle);m=MSK[key]=new Uint8Array(W*H);for(let y0=0;y0<H;y0++)for(let x0=0;x0<W;x0++)if(g[y0][x0])for(let j=-HIT;j<=HIT;j++)for(let i=-HIT;i<=HIT;i++){const u=x0+i,v=y0+j;if(u>=0&&v>=0&&u<W&&v<H)m[v*W+u]=1}}
 const lx=Math.floor(x-Math.round(cat.x)),ly=Math.floor(y-(baseY()+Math.round(cat.dy||0)-Math.round(cat.ey||0)));return lx>=0&&ly>=0&&lx<W&&ly<H&&!!m[ly*W+lx]}
function spotAt(x,y){const S=SPOTS[PLACE];if(!S)return null;if(onCat(x,y))return null;
 for(const id in S){const[rx,ry,rw,rh]=S[id];if(x>=rx&&x<rx+rw&&y>=ry&&y<ry+rh)return id}return null}
function zoneAt(x,y){const sx=x-Math.round(cat.x),sy=y-baseY()+Math.round(cat.ey||0),m=cat.mode;if(SLEEPM[m])return'sleep';if(!CALM[m])return'move';if(cat.on&&SX().toys)return'head';
 return partAt(sx,sy)||(SX().bare.includes(cat.k)?'belly':'body')}
// จุดนี้โดนส่วนไหนของภาพที่เห็นอยู่: ชิ้นที่อยู่บนสุดตรงนั้น หรือชิ้นที่ใกล้สุดเมื่อพ้นขอบตัว (หมวกและหูนับเป็นหัว) · ชนิดที่หางหลอมเป็นชิ้นเดียวกับตัว นับแถบขวาสุดเป็นหาง
function partAt(sx,sy){if(!cur)return null;return posed(cur.k,cur.f,cur.tm,S.coat,S.acc,cur.idle,S.sp,({parts})=>{let q=null,d=1e9,z=-1e9;for(const w of parts){const e=w.sdf(sx,sy);if(e<0?d>=0||w.z>=z:e<d){q=w;d=e;z=w.z}}
 return/^(head|ear)/.test(q.name)||q.wh?'head':q.name==='tail'||sx>=37&&!parts.some(w=>w.name==='tail')?'tail':null})}
const tolLv=()=>{const t=pk('tol'),k=(TOLK[S.stage]||1)*(Array.isArray(t)?t[S.stage-1]:t);return cat.tol>=TOL[2]*k?3:cat.tol>=TOL[1]*k?2:cat.tol>=TOL[0]*k?1:0};
// ตำแหน่งหัวในฉาก (กลางหัว ขอบบนสุดของหูหรือหมวก) ไว้วางเอฟเฟกต์
function headAt(){const c=cur||{k:'sit',f:0},b=headBox(c.k,c.f);return{x:Math.round(cat.x)+b.cx,y:baseY()+Math.round(cat.dy||0)-Math.round(cat.ey||0)+b.t}}
const forceIdle=(n,side)=>{cat.ev=cat.ev||{};cat.ev[n]=performance.now();if(side)cat.side=side}; // หูกระดิก/หางสะบัดทันที (ผ่าน idleAt)
// แตะแมว: z = โซน (head body tail belly sleep move) · x,y = จุดที่แตะในฉาก (ไม่ส่ง = กลางหัว เช่น กด Enter)
function poke(z,x,y){const m=cat.mode,h=headAt();cat.beg=0; // แตะระหว่างขออาหาร: ตอบการแตะแทน ไม่ถูหัวต่อ
 if(m==='box'||m==='boxin'||m==='boxout'){if(x==null){x=h.x;y=h.y+6}fx('tap',x,y);forceIdle('twitch',x<h.x?'L':'R');if(cat.bz&&m==='box'){cat.bz=false}if(!talking())say([['ニャ？',900]]);return} // อยู่ในกล่อง: หูกระดิก ลืมตา ไม่ออกมา (ที่หลบของแมว ไม่บังคับออก)
 z=z||(SLEEPM[m]?'sleep':CALM[m]?'head':'move');if(x==null){x=h.x;y=h.y+8}const side=x<h.x?'L':'R';
 if(cat.cool>0||cat.then==='leave'){fx('tap',x,y,{c:FX});if(!FXS.some(e=>e.type==='dots'))fx('dots',h.x>SW-34?h.x-22:h.x+13,h.y+6);return forceIdle('twitch',side)} // เพิ่งหนีไป: ยังไม่อยากเล่น แค่หูกระดิก …
 cat.tol+=TAPW[z]||1;const lv=tolLv();
 if(z==='sleep'){fx('tap',x,y);if(m!=='wake')setMode('wake',1400);return} // หลับ/งีบ: ตื่น
 if(z==='move')return fx('tap',x,y); // กำลังเดิน/วิ่ง/หันตัว: ไม่ตัดกลางก้าว
 if(lv>=3)return leave();
 if(lv>=1||z==='tail'||z==='belly'){fx('tap',x,y,{c:FX});if(cat.k==='belly'&&lv<2)return forceIdle('flick'); // แตะพุงตอนโชว์พุง: ปลายหางสะบัด (โชว์พุง = ทักทาย ไม่ใช่ให้ลูบพุง)
  const a=Math.max(1,lv);if(a>1&&!(m==='annoy'&&cat.lv>1)){fx('vein',h.x+15,h.y+3);say([['ムッ',1100]])}cat.lv=a;return setMode('annoy',a>1?1600:1300)}
 const busy=m==='pose'&&!['curious',...SX().calm].includes(cat.pose); // กำลังเล่นท่าตามเหตุการณ์ (กิน ดีใจ): ไม่ขัด มีแค่เอฟเฟกต์
 if(z==='head'){fx('tap',x,y,{c:HEART});hearts(h);if(++pets===3&&TIP)TIP('blink');if(busy)return;if(m==='pet'){cat.dur=cat.t+2200;return}
  if(Math.random()<Math.min(.8,(SHYP[S.stage]||0)*pk('shy')))return setMode('shy',1600);setMode('pet',2200);
  // ลูบหัวแล้วบางครั้งพูดต่อตามนิสัย (ช่อง pat ใน js/data/pet-lines.js) ความถี่ตาม voc: พลังล้นพูดบ่อยสุด เงียบสงบน้อยสุด (รายงานบทพูด: ความถี่การพูดต่างกันตามนิสัย)
  const ln=LINE&&Math.random()<Math.min(.9,.65*pk('voc'))?LINE('pat'):'';return say([['ゴロゴロ…',ln?1300:1800]],ln)}
 fx('tap',x,y);if(busy)return;if(m!=='notice')say([['ニャ？',900]],MAIN);setMode('notice',1300)} // แตะตัว: หันมอง หูกระดิก แล้วพูดประโยคหลักอีกครั้ง
// ขั้นที่ 3: ぷいっ แล้วเดินหนีไปอีกฝั่ง เลียขน (เลียขนหลังเครียด) พักราว 15–20 วิ · ปิดแอนิเมชัน: ไม่เดิน แค่ทำหน้ารำคาญแล้วพัก
function leave(){say([['ぷいっ',1300]]);cat.lv=0;cat.pend=null;
 if(!playing){cat.cool=rr(15000,20000)*pk('cool');return setMode('annoy',1300)}
 if(boxOn()&&Math.abs(cat.x-BOX.cx)>8)return goTo(BOX.cx,'boxhide'); // วันที่มีกล่อง: หนีไปมุดกล่องแทน (ที่หลบช่วยให้แมวฟื้นจากความเครียดเร็วขึ้น Vinke 2014)
 {const z=WK.zone(),R=cat.x<(z.xl+z.xr)/2,q=WK.pick(R?z.xr-20:z.xl,R?z.xr:z.xl+20,z.y0,z.y1,40);q?goTo(q.x,'leave',false,q.y):goTo(R?XMAX-rr(0,10):XMIN+rr(0,10),'leave')}}
// ---------- หยิบย้ายแมว (ลากเอง · docs/PET_PIXEL.md) ----------
// กดค้างที่ตัว (ตัว ขา หาง) LIFT ms → ยกจากหนังคอเป็นท่า hang ติดนิ้ว ระยะนิ้วถึงจุดจับคงที่ → ปล่อยนิ้ว = ตกอิสระ → ลงพื้นย่อตัว → นั่งที่ใหม่ STAY ms
// ตอนเริ่มยกตัวยืดก่อน เท้ายังแตะพื้น (fold) · ลากต่ำจนเท้าจมพื้นไม่ได้ · ปิดแอนิเมชันในระบบ = ไม่แกว่ง วางทันที ไม่สะดุ้ง ไม่ดิ้น
// หลับอยู่ (SLEEPM) ถูกหยิบ = สะดุ้งตื่น WAKE ms ก่อนห้อย · หน้าตามร่าง (HMOOD) · ร่าง 1 ดิ้นเมื่อเท้าพ้นพื้น ดิ้น KICK.ON ms สลับข้างทุก KICK.F ms ในทุกรอบ KICK.T ms
// ฟิสิกส์ 1 px ≈ 0.8 ซม. (ค่าเดียวกับ airT): g = 1225 px/วิ² · ลูกตุ้มมีแรงหน่วง θ'' = −(g/L) sinθ − (a/L) cosθ − 2ζω θ' · L 20 px (16 ซม. คาบ ≈ 0.8 วิ)
// X0 Y0 = จุดจับเทียบมุมซ้ายบนของภาพแมวนั่ง (หัวท่าห้อยทับหัวท่านั่งพอดี) · SEAT = ลงพื้นแล้วภาพแมวนั่งอยู่ที่ จุดจับ − SEAT (ลำตัวอยู่ใต้จุดจับ)
const LIFT=500,STAY=20000,WAKE=280,KICK={T:1500,ON:600,F:100},LIFTC='#f0a830',HANG={X:HANG_X,Y:HANG_Y,FEET:27,FOLD:8,SEAT:24,X0:29.5,Y0:26,G:1225,L:20,Z:.3,MAX:18};
let CARRY=null,CDRAW=null,noClick=false;
function hangKey(th,f=0,fold=0,mood=0,kick=0){const d=clamp(Math.round(th*180/Math.PI),-HANG.MAX,HANG.MAX),q=Math.round(fold*6)/6,k='hang'+f+'_'+d+'_'+q.toFixed(2)+(mood||kick?'_'+mood+'_'+kick:'')+(S.hold&&'_'+S.hold),h=S.hold;const P=SX().poses;if(!P[k])P[k]=()=>P.hang(f,d*Math.PI/180,q,mood,kick,h);return k}
function swing(C,ax,dt){const w=Math.sqrt(HANG.G/HANG.L);for(let t=0;t<dt;t+=2){const h=Math.min(2,dt-t)/1000;C.v+=(-(HANG.G/HANG.L)*Math.sin(C.th)-ax/HANG.L*Math.cos(C.th)-2*HANG.Z*w*C.v)*h;C.th+=C.v*h}C.th=clamp(C.th,-.6,.6)}
const seatX=gx=>{const z=WK.zone();return clamp(Math.round(gx-HANG.SEAT),z.xl,z.xr)};
// แถวพื้นใต้ตัวที่ถือ (เหนือเส้น FLOOR = ยกลอย ตกลงที่ FLOOR) · จุดลงที่ไม่ทับของ
const carryRow=C=>C.fl??clamp(Math.round(C.gy+HANG.FEET-HANG.FOLD-1),FLOOR,WK.zone().y1),dropAt=C=>WK.near(seatX(C.gx),carryRow(C));
const liftable=()=>!SX().off.lift&&!cat.on&&!cat.dy&&!CARRY&&!['boxin','box','boxout'].includes(cat.mode);
const moodNow=()=>clamp(S.stage||1,1,3);
function carryStart(fx,fy){if(CARRY)return;const H0=SX().hold||[HANG.X0,HANG.Y0],gx=Math.round(cat.x)+H0[0],gy=baseY()-Math.round(cat.ey||0)+H0[1],wake=playing&&!!SLEEPM[cat.mode];
 CARRY={ph:wake?'wake':'carry',gx,gy,ox:gx-fx,oy:gy-fy,tx:gx,ty:gy,vx:0,th:0,v:0,vy:0,t:0,fold:1,f:0,kick:0,kt:0,k:wake?'startle':hangKey(0,0,1,moodNow())};
 cat.pend=null;cat.then=null;cat.pose=null;cat.on=null;cat.ey=0;cat.beg=0;setMode('carry',1e9);clearTimeout(sayT);bhide(0);sLast='';if(TIP)TIP('carry');if(wake)say([['ビクッ！',900]])}
function carryMove(fx,fy){if(CARRY&&(CARRY.ph==='carry'||CARRY.ph==='wake')){CARRY.tx=fx+CARRY.ox;CARRY.ty=fy+CARRY.oy}}
function carryStep(dt){const C=CARRY;if(!C||dt<=0)return;sLast='';
 if(C.ph==='wake'){C.t+=dt;C.f=C.t<WAKE/2?0:1;if(C.t<WAKE)return; // สะดุ้งตื่น: กระโดดตัวลอย → ย่อตัว แล้วค่อยห้อย · ปล่อยนิ้วระหว่างนั้น = ลงนั่งที่เดิม
  if(C.rel){C.ph='land';C.lx=Math.round(cat.x);return carryEnd()}C.ph='carry';C.t=0;C.f=0;C.k=hangKey(0,0,1,moodNow())}
 if(C.ph==='carry'){const z=WK.zone(),nx=clamp(C.tx,z.xl+HANG.SEAT,z.xr+HANG.SEAT),ny=clamp(C.ty,HANG.Y,z.y1-HANG.FEET+HANG.FOLD),vx=(nx-C.gx)/dt*1000,ax=(vx-C.vx)/dt*1000;
  C.gx=nx;C.gy=ny;C.vx=vx;if(playing)swing(C,clamp(ax,-6000,6000),dt);else{C.th=0;C.v=0}
  C.fold=clamp((C.gy+HANG.FEET-carryRow(C))/HANG.FOLD,0,1);
  if(playing&&S.stage<=1&&C.fold<=0){C.kt+=dt;const c=C.kt%KICK.T;C.kick=c<KICK.ON?1+Math.floor(c/KICK.F)%2:0}else{C.kick=0;C.kt=0}
  C.k=hangKey(C.th,0,C.fold,moodNow(),C.kick);return}
 if(C.ph==='fall'){swing(C,0,dt);C.th*=Math.pow(.85,dt/33);C.vy+=HANG.G*dt/1000;C.gy+=C.vy*dt/1000;C.k=hangKey(C.th,C.vy>60?1:0,0,moodNow()); // ตกเร็วแล้วขาเหยียดหาพื้น
  if(C.gy+HANG.FEET>=C.fl){C.gy=C.fl-HANG.FEET;C.ph='land';C.t=0;C.k='land';C.f=0}return}
 C.t+=dt;C.f=C.t<90?0:1;if(C.t>=190)carryEnd()} // ลงพื้น: ย่อตัวรับแรง 90 ms คืนตัว 100 ms แล้วนั่ง
function carryDrop(){const C=CARRY;if(C&&C.ph==='wake'){noClick=true;C.rel=1;return}if(!C||C.ph!=='carry')return;noClick=true;C.kick=0;{const q=dropAt(C);C.lx=q.x;C.fl=cat.fy=q.y;WK.stop()}if(!playing)return carryEnd();C.ph='fall';C.vy=0;C.t=0}
// ปฏิกิริยาหลังวางตามร่าง (ไม่เปลี่ยนความสนิท Energy ภารกิจ): ร่าง 1 รำคาญ ย้ายซ้ำใน 1 นาที = 💢 เดินหนี · ร่าง 2 เลียขนจัดตัว · ร่าง 3 ครางพอใจ
function carryEnd(){const C=CARRY;CARRY=null;sLast='';cat.x=C.lx;cat.ey=0;cat.on=null;const again=cat.lift!=null&&AT_MS-cat.lift<60000;cat.lift=AT_MS;cat.stay=STAY;
 if(S.stage<=1){cat.tol+=2;if(again){const h=headAt();fx('vein',h.x+15,h.y+3);cat.stay=0;return leave()}act('annoyed',1600);return say([['フシャー！',1500]])}
 if(S.stage===2){cat.tol+=1;groom();return say([['…ぺろぺろ',1500]])}
 act('happy',1600);say([['ゴロゴロ♪',1500]])}
function carryAbort(){if(!CARRY)return;if(CARRY.ph==='wake')cat.x=Math.round(cat.x);else{const q=dropAt(CARRY);cat.x=q.x;cat.fy=q.y}WK.stop();cat.ey=0;CARRY=null;setMode('sit',rr(2500,5000))} // ออกจากหน้าระหว่างถือแมว: วางลงตรงนั้น
function carryDraw(){if(CDRAW)return CDRAW;const C=CARRY;if(!C)return null;if(C.ph==='land')return{k:'land'+(S.hold&&'_'+S.hold),f:C.f,x:C.lx,y:baseY()};if(C.ph==='wake')return{k:'startle',f:C.f,x:Math.round(cat.x),y:baseY()};
 const row=carryRow(C),h=Math.max(0,row-(C.gy+HANG.FEET-HANG.FOLD*C.fold));return{k:C.k,f:0,x:C.gx-HANG.X,y:C.gy-HANG.Y,sh:{y:row,cx:C.gx,w:Math.max(5,11-h*.09),a:Math.max(.3,1-h*.014)}}} // เงา: ยิ่งสูงยิ่งเล็กและจาง
// ---------- กะพริบตาช้า (รายงานพฤติกรรมข้อ 5) ----------
// แมวกะพริบตาช้าตอบเมื่อคนกะพริบตาช้าใส่ และเดินเข้าหาคนแปลกหน้าที่ทำแบบนี้มากขึ้น (Humphrey et al. 2020 หลักฐานแข็ง)
// ในแอป: กดค้างที่หัวแมว ~0.65 วิ (ผู้ใช้ "กะพริบตาช้า" ใส่แมว) → แมวกะพริบตาช้าตอบ + หัวใจหนึ่งดวงตอนหลับตา · ทำให้ใจเย็นลง: มาตรวัดความทนลด 1.5 และช่วงพักหลังเดินหนีสั้นลงครึ่งหนึ่ง
// แมวทำเองตอนนั่งหันหน้า (จบช่วงนั่ง) บ่อยขึ้นตามร่าง: ร่าง 1 4% ร่าง 2 8% ร่าง 3 14% (ค่าของเกม) · ไม่ผูกกับความสนิท/รางวัล
const SBP=[0,.04,.08,.14],HOLD=650;let pets=0,TIP=null,SPOT_CB=null;
function slowBlink(by){if(SLEEPM[cat.mode]||!CALM[cat.mode])return false;setMode('sblink',GT('slowBlink'));
 if(by){cat.tol=Math.max(0,cat.tol-1.5);if(cat.cool>0)cat.cool=Math.max(1,cat.cool/2);const h=headAt(),d=h.x>SW-40?-1:1;fx('heart',h.x+d*16,h.y+3,{d,t:-920})} // หัวใจขึ้นตอนหลับตา
 return true}
// ---------- เอฟเฟกต์พิกเซลตอนแตะ (พิกัดฉาก 160×90 วาดทับแมวและฉากหน้า) ----------
// tap = ประกายเล็กๆ ตรงจุดที่แตะ (หัว = ชมพู ตัว = ทอง รำคาญ = เทา) · heart = หัวใจลอยขึ้นข้างหัว (ไม่ให้กล่องคำพูดบัง) · vein = 💢 ขั้นที่ 2 · dots = … ข้างหัวตอนพักหลังเดินหนี
// ปิดแอนิเมชันในระบบ = ไม่มีเอฟเฟกต์ (เหลือฟองคำพูด)
const FXL={tap:240,heart:1300,vein:1000,dots:1200,hold:HOLD,lift:500};let FXS=[];
const FXP={plus:[[1,0],[0,1],[1,1],[2,1],[1,2]],ring:[[2,0],[0,2],[4,2],[2,4],[1,1],[3,1],[1,3],[3,3]],far:[[3,0],[0,3],[6,3],[3,6]],
 heart:[[1,0],[3,0],[0,1],[1,1],[2,1],[3,1],[4,1],[1,2],[2,2],[3,2],[2,3]],heartS:[[0,0],[2,0],[0,1],[1,1],[2,1],[1,2]],
 vein:[[1,0],[0,1],[1,1],[5,0],[5,1],[6,1],[0,5],[1,5],[1,6],[5,5],[6,5],[5,6]],veinS:[[1,0],[0,1],[3,0],[4,1],[0,3],[1,4],[4,3],[3,4]]};
function fx(type,x,y,o={}){if(!playing)return;FXS.push({type,x:Math.round(x),y:Math.round(y),t:0,s:Math.random()*6.28,...o});if(FXS.length>24)FXS.shift()}
function hearts(h){const n=FXS.filter(e=>e.type==='heart').length;if(n>=6)return;const d=Math.random()<.5?-1:1;fx('heart',h.x+d*rr(15,18),h.y+rr(1,4),{d});if(!n)fx('heart',h.x-d*rr(15,18),h.y+rr(3,6),{d:-d,t:-200})}
function fxStep(dt){if(!FXS.length)return;const n=FXS.length;FXS.forEach(e=>e.t+=dt);FXS=FXS.filter(e=>e.t<FXL[e.type]);if(FXS.length!==n)sLast=''}
function fxDraw(c,tm){const P=(pts,ox,oy,col)=>{c.fillStyle=col;pts.forEach(([u,v])=>c.fillRect(ox+u,oy+v,1,1))};
 for(const e of FXS){const t=e.t;if(t<0)continue;
  if(e.type==='tap'){const col=e.c||GOLD;if(t<80)P(FXP.plus,e.x-1,e.y-1,col);else if(t<160)P(FXP.ring,e.x-2,e.y-2,col);else P(FXP.far,e.x-3,e.y-3,col)}
  else if(e.type==='heart'){const L=FXL.heart;if(t>L-320&&Math.floor(t/70)%2)continue;const k=t/L,x=Math.round(e.x+e.d*k*4+Math.sin(t/170+e.s)),y=Math.round(e.y-k*13); // ลอยขึ้นเฉียงออกข้าง ส่ายเบาๆ กะพริบหายตอนท้าย
   if(t<110)P(FXP.heartS,x-1,y-1,HEART);else{P(FXP.heart,x-2,y-2,HEART);P([[1,1]],x-2,y-2,'#ffd3dc')}}
  else if(e.type==='vein'){if(t>FXL.vein-250&&Math.floor(t/70)%2)continue;if(Math.floor(t/140)%2)P(FXP.veinS,e.x-2,e.y-2,RED);else P(FXP.vein,e.x-3,e.y-3,RED)} // เต้นตุบๆ
  else if(e.type==='hold'){const n=Math.min(8,1+Math.floor(t/HOLD*8));P([[0,-3],[2,-2],[3,0],[2,2],[0,3],[-2,2],[-3,0],[-2,-2]].slice(0,n),e.x,e.y,HEART)} // วงแหวนค่อยๆ เต็มตอนกดค้าง
  else if(e.type==='lift'){const n=Math.min(12,1+Math.floor(t/LIFT*12));P([[0,-4],[2,-4],[3,-3],[4,-1],[4,1],[3,3],[1,4],[-1,4],[-3,3],[-4,1],[-4,-1],[-3,-3]].slice(0,n),e.x,e.y,LIFTC)} // กดค้างที่ตัว: วงแหวนส้มเต็มเมื่อยก
  else if(e.type==='dots'){const n=Math.min(3,1+Math.floor(t/220));for(let i=0;i<n;i++)P([[0,0],[1,0],[0,1],[1,1]],e.x+i*3,e.y,tm==='dark'?'#e3c9ab':'#86604c')}}} // … จุด 2×2 สีตามกลางวัน/กลางคืน
function doAct(k,ms){if(k==='beg'){if(CALM[cat.mode]){cat.pend=null;beg()}else cat.pend={k,ms};return} // ขออาหาร: ลำดับพฤติกรรม ไม่ใช่ท่าเดียว
 if(!SX().poses[k])return;if(CALM[cat.mode]){cat.pend=null;if(cat.on&&SX().toys&&!SX().toys.inside(k))return toyDown(()=>act(k,ms));act(k,ms)}else cat.pend={k,ms}}
let cv=null,io=null,raf=0,last=0,vis=true,sLast='',pending=null,booted=false;
// กลางวัน/กลางคืนของฉากตามเวลาจริงของเครื่อง (06:00–17:59 = กลางวัน) ไม่ผูกกับโหมดมืดของแอป (ไม่ให้เช้าแล้วห้องยังมืด)
// ภาพแมวใช้ชุดสีตามฉาก (กลางคืน = เส้นขอบสว่าง) หน้าแอปยังมืด/สว่างตามเครื่องเหมือนเดิม
// 4 ช่วง: รุ่งเช้า 05:00–06:59 · กลางวัน 07:00–16:59 · พลบค่ำ 17:00–18:59 · กลางคืน 19:00–04:59
let TOD=null;const tod=(d=new Date())=>{if(TOD)return TOD;const h=d.getHours();return h>=5&&h<7?'dawn':h>=7&&h<17?'day':h>=17&&h<19?'dusk':'night'};
const thm=()=>tod()==='night'?'dark':'light'; // ชุดสีของภาพแมว (กลางคืน = เส้นขอบสว่าง)
const skey=t=>t==='day'?'light':t==='night'?'dark':t; // ชุดสีฉาก
// ตัวสุ่มของทั้งหน้าแบบกำหนด seed (mulberry32) · _t.setRand(seed) ตั้งให้ Math.random ให้ผลเรียงเดิมทุกรอบ · _t.setRand(null) คืนตัวสุ่มจริง
const RAND0=Math.random,mb32=a=>()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
let NOW=null; // เวลาของสิ่งที่ขยับในฉาก (null = นาฬิกาจริง) ตั้งได้จาก _t.setNow() ไว้ทดสอบ/ทำภาพพรีวิว
function paint(){if(FXS.length)sLast='';const KT=SX().toys,acc=KT?KT.acc(S.acc):S.acc;const td=tod(),tm=thm(),sk=skey(td),[k,f]=catPose();cat.k=k;const now=performance.now(),idle=idleAt(cat,now),X=Math.round(cat.x),s=SCN(),
  A={t:now,ms:NOW??Date.now(),d:new Date(),P:playing,td,sk,toy:PLACE==='room'?toyA():null},key=[k,f,idle,X,sk,S.coat,acc,S.sp,PLACE,s.tick?s.tick(A):'',sk==='dark'?moonKey(A.ms):'',season(A.ms)+Object.entries(homeHas()||{}).map(([n,v])=>v?n:'').join(),cat.dy||0,Math.round(cat.ey||0),Math.round(cat.fy),EXT?[EXT.n,EXT.top,EXT.bot]:'',DUSTN,(D=>D?[D.k,D.f||0,Math.round(D.x),Math.round(D.y),D.sh?Math.round(D.sh.w)+'/'+D.sh.a.toFixed(2):''].join(','):'')(carryDraw()),...(KT?[KT.key(A)]:[])].join('|');
 cur={k,f,idle,X,tm};if(key===sLast)return;sLast=key;const dy=Math.round(cat.dy||0),w=WLD();
 const D=carryDraw(); // แมวที่ถูกยก/ลงพื้น วาดในชั้นเดียวกับแมวปกติ: แสงอุ่น ชุดสีกลางคืน ของแต่งตัว ฝุ่น ฉากหน้า เหมือนตอนนั่ง
 const body=(sx,out)=>{if(D){const cx=Math.round(D.x),cy=Math.round(D.y),f2=D.f||0;if(D.sh){sx.save();sx.globalAlpha=D.sh.a;sx.fillStyle=SHADOW;sx.beginPath();sx.ellipse(D.sh.cx,D.sh.y??FLOOR,D.sh.w,2.2,0,0,7);sx.fill();sx.restore()}
  sx.drawImage(sprite(D.k,f2,tm,S.coat,S.acc,null),cx,cy);if(DUSTN)dustPts(frame(D.k,f2,tm,S.coat,S.acc,null),DUSTN,[D.k,f2,tm,S.coat,S.acc,null,S.sp].join('|')).forEach(([x,y],i)=>dustAt(sx,cx+x,cy+y,i))}
 else{const cl=!out&&KT&&KT.clip(sx);sx.drawImage(sprite(k,f,tm,S.coat,acc,idle),X,baseY()+dy-Math.round(cat.ey||0));if(DUSTN)dustPts(frame(k,f,tm,S.coat,acc,idle),DUSTN,[k,f,tm,S.coat,acc,idle,S.sp].join('|')).forEach(([x,y],i)=>dustAt(sx,X+x,baseY()+dy-Math.round(cat.ey||0)+y,i));if(cl)KT.unclip(sx,sk)}};
 if(w)return paintWorld(w,{td,tm,sk,s,A,dy,KT,body});
 const sx=cv.getContext('2d'),pal=palOf(s,sk);sx.clearRect(0,0,SW,SH);
 if(s.far)sx.drawImage(layer('far',sk),0,0);if(s.air)s.air(sx,pal,A);if(s.mid)sx.drawImage(layer('mid',sk),0,0);if(s.back)s.back(sx,pal,A); // ไกล → เมฆ → ราง → รถไฟ
 sx.drawImage(layer('bg',sk),0,0);if(s.live)s.live(sx,pal,A);if(KT)KT.back(sx,sk,A);const near=petRow()>FRONT;if(near)sx.drawImage(sceneFg(sk),0,0);
 body(sx);if(KT)KT.front(sx,sk,A);if(!near)sx.drawImage(sceneFg(sk),0,0);if(s.front)s.front(sx,pal,A);if(FXS.length)fxDraw(sx,tm);
 if(WARM[td]){sx.save();sx.globalCompositeOperation='multiply';sx.fillStyle=WARM[td];sx.fillRect(0,0,SW,SH);sx.restore()} // แสงอุ่นทั้งภาพ
 zoneSet(sk,s,pal,A);if(EXT&&EXT.c.isConnected){extDraw(td,sk,s,pal,A);zoneSet(sk,s,pal,A);outDraw(body,near,td,tm)}}
// ฉากผืนเดียว: ฉากทั้งกรอบที่จอเห็น → ของเล่นของสัตว์ตัวนั้น (KT) → ของพื้นหน้ากับฉากหน้าที่อยู่หลังตัว → ตัว → ของที่ฐานใกล้ตากว่าเท้า → ฉากหน้า → ของปลิว แล้วตัดลง #petcv กับผืนต่อ
// ตัวและของเล่นวาดบนผืนโปร่ง (VB) ย้อมแสงอุ่น WARM และบวกแสงโคมของห้อง (w.glow) เท่าเดิม แล้วค่อยวางลงฉาก · dy = นั่งในกล่อง ตัดส่วนที่ต่ำกว่าปากกล่อง
let VC=null,VB=null,VM=null;
function paintWorld(w,{td,tm,sk,s,A,dy,KT,body}){const E=EXT&&EXT.c.isConnected?EXT:null,n=E?E.n:0,top=E?E.top:0,cw=SW+2*n,ch=top+SH+(E?E.bot:0),{setView,blit}=PixelWorld;
 if(!VC||VC.width!==cw||VC.height!==ch)[VC,VB,VM]=[newCv(cw,ch),newCv(cw,ch),newCv(cw,ch)];
 setView(n,top,ch-top-SH);zoneSet(sk,s,palOf(s,sk),A);const Q=worldA(w,A),c=VC.getContext('2d'),g=VB.getContext('2d'),m=VM.getContext('2d'),near=petRow()>FRONT,fg=w.fg&&w.fg(Q),items=w.items&&w.items(Q),gl=w.glow&&w.glow(Q);
 const paste=fn=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(1,0,0,1,n,top);fn(g);g.setTransform(1,0,0,1,0,0);
  if(WARM[td]){m.clearRect(0,0,cw,ch);m.drawImage(VB,0,0);g.globalCompositeOperation='multiply';g.fillStyle=WARM[td];g.fillRect(0,0,cw,ch);g.globalCompositeOperation='destination-in';g.drawImage(VM,0,0);g.globalCompositeOperation='source-over'}
  c.drawImage(VB,-n,-top);if(gl){m.clearRect(0,0,cw,ch);m.drawImage(gl,n,top);m.globalCompositeOperation='destination-in';m.drawImage(VB,0,0);m.globalCompositeOperation='source-over';c.globalCompositeOperation='lighter';c.drawImage(VM,-n,-top);c.globalCompositeOperation='source-over'}};
 c.setTransform(1,0,0,1,n,top);w.back(c,Q);if(KT)paste(g=>KT.back(g,sk,Q));if(items)blit(c,items);if(fg&&near)blit(c,fg);
 paste(g=>{if(dy){g.save();g.beginPath();g.rect(-n,-top,cw,top+BOX.top+1);g.clip()}body(g);if(dy)g.restore();if(KT)KT.front(g,sk,Q)});
 if(ITC)for(const q of WK.items())if(!q.flat&&q.b>petRow()){const a=q.x1-q.x0+1,b=q.b-q.t+1;c.drawImage(ITC,q.x0,q.t+top,a,b,q.x0,q.t,a,b)}
 if(fg&&!near)blit(c,fg);w.front(c,Q);if(FXS.length)fxDraw(c,tm);
 const p=cv.getContext('2d');p.setTransform(1,0,0,1,0,0);p.drawImage(VC,-n,-top);if(E){const e=E.c;if(e.width!==cw||e.height!==ch){e.width=cw;e.height=ch}const h=e.getContext('2d');h.setTransform(1,0,0,1,0,0);h.drawImage(VC,0,0)}}
// กล่องคำพูดลอยเหนือหัวสัตว์เลี้ยงและเลื่อนตามเวลาเดิน: หาขอบบนของภาพเฟรมปัจจุบัน แล้วค่อยๆ ไล่ตาม ไม่ให้กระตุก
// ไม่ให้ล้นขอบฉาก ถ้าชิดขอบ หางกล่องยังชี้ที่หัว · ไม่มีที่ว่างเหนือหัว (หัวสูง/กล่องสูง) จะชิดขอบบนแทน
// หัวของภาพ: cx กลางหัว t ขอบบนสุดเหนือหัวรวมหูและหมวก · วัดจากทรง ประกาย ? z z ที่ลอยรอบตัวกับหางไม่นับ
const HB={};function headBox(k,f){return HB[[k,f,S.acc,S.sp].join('|')]??=posed(k,f,'light',S.coat,S.acc,null,S.sp,({parts})=>{const h=parts.find(q=>/^head/.test(q.name)),hit=(q,x,y)=>q.sdf(x+.5,y+.5)<0;let l=W,r=-1,t=H;
 for(let x=0;x<W;x++)for(let y=0;y<H;y++)if(hit(h,x,y)){l=Math.min(l,x);r=x;break}
 for(let y=0;y<H&&t===H;y++)for(let x=l;x<=r;x++)if(parts.some(q=>hit(q,x,y))){t=y;break}return{cx:(l+r+1)/2,t}})}
// ---------- เดินหน้า–หลัง (js/petwalk.js) และตัวที่ยืนนอกฉากหลัก ----------
// #petcv วาดฉาก 160×90 กับส่วนของตัวที่อยู่ในนั้น · ส่วนที่เลยออกไปวาดบนผืนต่อ (EXT.c) ตำแหน่งเดียวกัน จึงเห็นต่อเป็นตัวเดียว
// cat.fy = แถวที่เท้าแตะพื้น · FRONT = ฐานของฉากหน้าเดิม ยืนต่ำกว่านี้ = อยู่หน้าของพวกนั้น
const FRONT=89,WK=PixelWalk({cat,FLOOR,XMIN,XMAX,SW,SH,clamp,rr}),baseY=()=>CY+Math.round(cat.fy)-FLOOR,petRow=()=>CARRY&&CARRY.ph!=='wake'?carryRow(CARRY):cat.fy;
const newCv=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v},extKey=(sk,A)=>[PLACE,sk,season(),new Date(A.ms).toDateString(),EXT.n,EXT.top,EXT.bot,EXT.vb].join('|'),hasItems=()=>WLD()?!!WLD().items:SEA.hasItems(PLACE);
let ITC=null,OVC=null,OVK='',ZNK='',ZNP='';
// ของตามฤดูของแนวตั้งบนผืนโปร่งใส วางทับพื้น/ฟ้าของแนวนอน · ของที่ยาวเลยขอบ (ตู้ไอศกรีม ตะกร้า) ต่อแถวล่างสุดลงไปใต้การ์ด
function overC(sk,s,pal,A){const id=extKey(sk,A);if(id===OVK)return OVC;OVK=id;OVC=null;if(!hasItems())return null;
 const{n,top,bot,vb}=EXT,v=newCv(SW+2*n,top+SH+bot),c=v.getContext('2d'),raw=c.fillRect.bind(c);c.translate(n,0);c.fillRect=(x,y,w,h)=>x===0&&w===SW?raw(-n,y,SW+2*n,h):raw(x,y,w,h); // แถบเต็มความกว้างยืดเต็มผืน
 SEA.over(PLACE,c,pal,top,vb,A,n,bot-vb);
 c.setTransform(1,0,0,1,0,0);const y=top+SH+vb-1;for(const o of itemsOf(sk,s,pal,A))if(o.cut)for(let j=y+1;j<v.height;j++)c.drawImage(v,o.x0+n,y-3+(j-y-1)%4,o.x1-o.x0+1,1,o.x0+n,j,o.x1-o.x0+1,1);
 return OVC=v}
// ของบนพื้นหน้าทีละชิ้น (แถวตามฉาก) · ITC = ภาพของล้วน ไว้วาดบังตัว
function itemsOf(sk,s,pal,A){ITC=null;if(!hasItems()||EXT.vb<8)return[];const{top,vb}=EXT,w=WLD();
 if(w){const v=newCv(SW,top+SH+vb+14),c=v.getContext('2d');c.translate(0,top);PixelWorld.blit(c,w.items(worldA(w,A)));c.clearRect(0,-top,SW,top+SH);ITC=v;return[...WK.solids(v,top+SH).map(o=>({...o,t:o.t-top,b:o.b-top})),...(w.blocks?w.blocks().map(o=>({...o,flat:1})):[])]} // flat = ห้ามเหยียบแต่ไม่บังตัว (บ่อน้ำ)
 const v=newCv(SW,top+SH+vb+(PLACE==='konbini'?0:14)),c=v.getContext('2d'); // ร้านสะดวกซื้อของยาวถึงขอบล่างพอดี ที่อื่นเผื่อขาของที่เลยขอบ
 SEA.items(PLACE,c,pal,top,vb,A);c.clearRect(0,0,SW,top+SH);ITC=v;return WK.solids(v,top+SH).map(o=>({...o,t:o.t-top,b:o.b-top}))}
// ตั้งเขตเดินใหม่เมื่อที่ ฤดู หรือขนาดผืนเปลี่ยน · ตัวที่อยู่นอกเขตย้ายไปจุดว่างใกล้สุด
function zoneSet(sk,s,pal,A){const id=EXT?extKey(sk,A):PLACE,f=EXT&&EXT.n&&!WLD()&&SEA.wide.front(),k=id+(f?'|f':'');if(k!==ZNK){ZNK=k;const F=WK.solids(sceneFg(sk),60,20);if(f)F.push(...WK.solids(f,60+EXT.top,20).map(o=>({...o,x0:o.x0-EXT.n,x1:o.x1-EXT.n,t:o.t-EXT.top,b:o.b-EXT.top})));WK.set(PLACE,EXT,EXT?itemsOf(sk,s,pal,A):[],F);ZNP=''}
 if(ZNP===ZNK||CARRY||cat.on||cat.mode==='play')return;ZNP=ZNK;if(WK.valid())return;const q=WK.near(cat.x,cat.fy);cat.x=q.x;cat.fy=q.y;WK.stop();if(cat.mode==='walk'||cat.mode==='run'){cat.then='sit';cat.target=q.x;setMode('halt',240)}sLast=''}
// ส่วนของตัวที่อยู่นอกฉากหลัก: ตัว → ฉากหน้าของผืน → ของที่ฐานใกล้ตากว่าเท้า → เอฟเฟกต์ แล้วย้อมแสงอุ่นเฉพาะที่วาด
let OUT=null,OUTM=null;
function outDraw(body,near,td,tm){const{c,n,top}=EXT,x=CARRY?CARRY.gx-24:cat.x,row=petRow();if(row<=SH-1&&x>=0&&x+48<=SW&&!CARRY)return;
 if(!OUT||OUT.width!==c.width||OUT.height!==c.height){OUT=newCv(c.width,c.height);OUTM=newCv(c.width,c.height)}const o=OUT.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,c.width,c.height);o.translate(n,top);
 body(o,true);const f=n&&SEA.wide.front();if(f&&!near)o.drawImage(f,-n,-top);if(ITC)for(const q of WK.items())if(q.b>row){const w=q.x1-q.x0+1,h=q.b-q.t+1;o.drawImage(ITC,q.x0,q.t+top,w,h,q.x0,q.t,w,h)}if(FXS.length)fxDraw(o,tm);
 if(WARM[td]){const m=OUTM.getContext('2d');m.clearRect(0,0,c.width,c.height);m.drawImage(OUT,0,0);o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='multiply';o.fillStyle=WARM[td];o.fillRect(0,0,c.width,c.height);o.globalCompositeOperation='destination-in';o.drawImage(OUTM,0,0);o.globalCompositeOperation='source-over'}
 const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(OUT,0,0);g.drawImage(cv,n,top)}

let cur=null,bub=null,bx=null,by=null,bg=null,bw=0,bh=0,bLast='',ro=null,sayT=0,hideT=0,MAIN='',mainUntil=0,LINE=null,RMS=0,pendGreet=0;
// กล่องคำพูดขึ้นเฉพาะตอนสัตว์เลี้ยงพูด แล้วค่อยๆ จางหายเอง เวลาตามความยาวประโยค 4–9 วิ
// ประโยคหลักของหน้าแรก (MAIN) ขึ้นตอนวาดหน้า ถ้าเพิ่งขึ้นประโยคเดิมไปไม่ถึง 2 นาที (เช่น วาดหน้าใหม่หลังให้อาหาร) ไม่ขึ้นซ้ำ · แตะตัวแมว = พูดประโยคหลักอีกครั้ง
const SEEN={t:'',at:0},readMs=h=>RMS||clamp(2600+h.replace(/<rt>.*?<\/rt>|<[^>]*>/g,'').length*80,4000,9000);
const talking=()=>!!bub&&bub.classList.contains('on');
function bhide(ms){clearTimeout(hideT);if(!bub)return;if(ms>0){hideT=setTimeout(()=>bhide(0),ms);return}bub.classList.remove('on')}
function talk(h,ms){if(!bub||!h)return;clearTimeout(sayT);bub.innerHTML=h;bw=0;bub.classList.add('on');bhide(ms||readMs(h))}
// ฟองคำพูดชั่วคราว (เสียงแมวภาษาญี่ปุ่น): seq = [[ข้อความ, ms], ...] · after = ประโยคที่พูดต่อ (ลูบหัว แตะตัว)
// ไม่มี after: คืนประโยคหลัก ถ้ายังอยู่ในช่วงแสดงประโยคหลักก็แสดงต่อ ไม่งั้นจางหาย
function say(seq,after){if(!bub)return;clearTimeout(sayT);clearTimeout(hideT);bub.classList.add('on');
 const next=i=>{if(!bub)return;if(i>=seq.length){if(after)return talk(after);bub.innerHTML=MAIN;bw=0;const left=mainUntil-Date.now();return bhide(left>500?Math.max(left,2500):0)}
  bub.textContent=SX().voice(seq[i][0]);bw=0;sayT=setTimeout(()=>next(i+1),seq[i][1])};next(0)}
// ฟองคำพูดเหนือหัว: อยู่ท่าเดิมที่เดิมฟองขยับขึ้นหลบหัวได้อย่างเดียว จึงนิ่งตอนหายใจหรือกระโดดดีใจ · เดิน เปลี่ยนท่า ขึ้นที่สูง = ตามไป
function bubble(dt){if(!bub||!cur||CARRY)return;const b=headBox(cur.k,cur.f),y0=baseY()+Math.round(cat.dy||0)-Math.round(cat.ey||0),tx=cur.X+b.cx,ty=y0+b.t-2;
 if(!bg)bg={x:tx,y:ty};const same=bg.k===cur.k&&bg.y0===y0;if(Math.abs(tx-bg.x)>2)bg.x=tx;if(same?ty<bg.y:Math.abs(ty-bg.y)>1)bg.y=ty;bg.k=cur.k;bg.y0=y0;
 if(bx==null){bx=bg.x;by=bg.y}else{const a=Math.min(1,dt/140);bx+=(bg.x-bx)*a;by+=(bg.y-by)*a}
 const W2=cv.clientWidth,H2=cv.clientHeight;if(!W2)return;const side=EXT&&EXT.n?EXT.n/SW*W2:0;if(!bw){bw=bub.offsetWidth;bh=bub.offsetHeight;bLast=''}
 const px=bx/SW*W2,L=clamp(px,bw/2+6-side,W2+side-bw/2-6),T=Math.max(by/SH*H2-8,bh+6),tl=clamp(px-L+bw/2,16,bw-16),oy=cv.offsetTop,key=Math.round(L)+'|'+Math.round(T)+'|'+Math.round(tl)+'|'+oy;
 if(key===bLast)return;bLast=key;bub.style.transform=`translate(${Math.round(L-bw/2)}px,${Math.round(T-bh+oy)}px)`;bub.style.setProperty('--tl',Math.round(tl)+'px');bub.classList.add('pl')} // oy = ฉากเดิมเลื่อนลงในกล่องที่สูงขึ้น (js/pet.js hTall) · pl = วางตำแหน่งแล้ว (ก่อนหน้านั้นซ่อนไว้ ไม่ให้กระพริบที่มุมซ้ายบน)
function loop(now){if(!cv||!cv.isConnected){stop();return}const dt=Math.min(now-last,100);last=now;
 if(vis&&!document.hidden){if(cat.pend&&CALM[cat.mode]){const p=cat.pend;cat.pend=null;doAct(p.k,p.ms)}step(dt);carryStep(dt);fxStep(dt);paint();bubble(dt)}
 raf=requestAnimationFrame(loop)}
let hold=null;const dropHold=()=>{FXS=FXS.filter(f=>f.type!=='hold'&&f.type!=='lift');sLast=''};
function endHold(tap){if(!hold)return;clearTimeout(hold.tm);const h=hold;hold=null;dropHold();if(tap&&!h.done)poke(h.lf?h.z:'head',h.x,h.y)} // ปล่อยก่อนครบเวลา = แตะตามโซนเดิม
function stop(){endHold(false);carryAbort();clearTimeout(sayT);clearTimeout(hideT);cancelAnimationFrame(raf);raf=0;if(io){io.disconnect();io=null}if(ro){ro.disconnect();ro=null}cv=null;bub=null}
function fit(){if(!cv||!cv.parentElement||cv.closest('.scn'))return; // อยู่ในฉากสถานที่: CSS ขยายเต็มการ์ดเอง
 const w=cv.parentElement.clientWidth||SW*2,s=w>=SW*2?Math.min(5,Math.floor(w/SW)):w/SW;cv.style.width=SW*s+'px';cv.style.height=SH*s+'px'}
// ใส่แมวลงผืนผ้าใบ (เรียกทุกครั้งที่วาดหน้าหลักใหม่ สถานะแมวต่อเนื่องจากครั้งก่อน)
function mount(canvas,o={}){stop();CDRAW=null;cv=canvas;{const sp=SPS[o.sp]?+o.sp:0;if(sp!==S.sp){toyReset();S.sp=sp;cat.tr=cat.tk=cat.then=null;setMode('sit',2500)}}S.hold=(SX().holds||{})[o.hold]?o.hold:'';S.coat=SX().coats[o.coat]?o.coat:SX().coat;S.acc=o.acc||'none';DUSTN=o.dust|0;S.stage=o.stage||1;PS=PERS[o.trait]||{};FXS=[];TIP=o.onTip||null;SPOT_CB=o.onSpot||null;pets=0;hold=null;{const np=SCENES[o.place]?o.place:'room';if(np!==PLACE){AT_MS=0;if(SX().toys)toyReset()}PLACE=np}if(PLACE!=='room'&&!SX().toys)toyReset();FAM=o.fam||99;CHR=o.chrono||0;sLast='';vis=true;clearTimeout(sayT);clearTimeout(hideT);bub=o.bubble||null;MAIN=bub?bub.innerHTML:'';LINE=o.line||null;mainUntil=0;bx=by=bg=null;bw=0;cur=null;
 if(bub&&'ResizeObserver'in window){ro=new ResizeObserver(()=>{bw=0});ro.observe(bub);ro.observe(cv)} // ขนาดกล่อง/ฉากเปลี่ยน (ฟอนต์โหลดเสร็จ หมุนจอ) วัดใหม่
 cv.width=SW;cv.height=SH;cv.tabIndex=0;cv.setAttribute('role','button');cv.setAttribute('aria-label',(o.label||'แมว')+' แตะหัวเพื่อลูบ กดค้างที่หัวเพื่อกะพริบตาช้าใส่ กดค้างที่ตัวแล้วลากเพื่อยกย้าย');
 // นิ้ว เมาส์ Apple Pencil ใช้ pointer event เดียวกัน · โซนอื่นตอบทันทีตอนแตะลง · หัวรอดูว่าแตะ (ลูบหัวตอนยกนิ้ว) หรือกดค้าง (กะพริบตาช้า) มีวงแหวนชมพูค่อยๆ เต็มให้รู้ว่ากำลังกดค้าง
 const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*SW,(e.clientY-r.top)/r.height*SH]};
 const down=e=>{noClick=false;const[x,y]=pt(e);if(!onCat(x,y))return;const z=zoneAt(x,y),lf=z!=='head'&&liftable();
  if(!lf&&(z!=='head'||cat.k==='belly'||cat.cool>0))return poke(z,x,y);
  endHold(false);
  if(lf){fx('lift',x,y);hold={x,y,z,lf:1,cx:x,cy:y,tm:setTimeout(()=>{if(!hold)return;hold.done=1;dropHold();carryStart(hold.cx,hold.cy)},LIFT)}} // กดค้างที่ตัว = หยิบย้าย · ปล่อยก่อนครบ = แตะตัว
  else{fx('hold',x,y);hold={x,y,tm:setTimeout(()=>{if(!hold)return;hold.done=1;dropHold();if(!slowBlink(1))poke('head',hold.x,hold.y)},HOLD)}}
  try{cv.setPointerCapture(e.pointerId)}catch(err){console.warn('จับนิ้วไว้ที่ฉากแมวไม่ได้',err)}};cv.addEventListener('pointerdown',down);
 // ตัวที่ยืนบนผืนต่อรอบฉาก (นอก #petcv): รับนิ้วจากหน้าแรก ยกเว้นปุ่มและการ์ด · เริ่มแล้ว cv จับนิ้วต่อเอง · ลากตัวแล้วปล่อยไม่นับเป็นปัดเปลี่ยนแท็บ (touchend ไม่ถึง js/core.js)
 const host=cv.closest('.hhome')||cv.parentElement||cv,off=e=>e.target===cv||e.target.closest('button,a,input,.hpet,.hcta,.bgmask,.pzb');host.addEventListener('pointerdown',e=>{if(e.target===cv)return;noClick=false;if(EXT&&!off(e))down(e)});host.addEventListener('touchend',e=>{if(e.target!==cv&&(noClick||CARRY))e.stopPropagation()});
 host.addEventListener('touchmove',e=>{if(e.target!==cv&&(CARRY||(hold&&hold.lf)))e.preventDefault()},{passive:false});host.addEventListener('contextmenu',e=>{if(CARRY||hold)e.preventDefault()});
 cv.addEventListener('click',e=>{if(noClick){noClick=false;return}if(!SPOT_CB)return;const id=spotAt(...pt(e));if(id)SPOT_CB(id)}); // ปล่อยแมวบนของในฉากไม่เปิดของนั้น
 cv.addEventListener('pointerup',()=>{carryDrop();endHold(true)});cv.addEventListener('pointercancel',()=>{carryDrop();endHold(false)});
 cv.addEventListener('pointermove',e=>{const[x,y]=pt(e);if(CARRY)return carryMove(x,y);if(!hold||hold.done)return;if(Math.hypot(x-hold.x,y-hold.y)>6)endHold(true)}); // ลากออกไปก่อนครบเวลา = นับเป็นแตะ
 cv.addEventListener('touchmove',e=>{if(CARRY||(hold&&hold.lf))e.preventDefault()},{passive:false}); // นิ้วกดค้างที่ตัวหรือกำลังยกแมว = หน้าจอไม่เลื่อนตาม (test e2e.js "นิ้วกดค้างแล้วลาก")
 cv.addEventListener('contextmenu',e=>e.preventDefault()); // กดค้างไม่ให้เมนูของระบบเด้ง
 cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();poke()}});
 if('IntersectionObserver'in window){io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;sLast=''});io.observe(cv)} // ไม่อยู่บนจอ = ไม่คำนวณ ไม่วาด
 if(!booted){booted=true;if(o.sleepy){if(SCN().bed!=null){cat.x=SCN().bed;cat.fy=FLOOR;cat.dir=1;setMode('curl',rr(24000,36000))}else setMode('nap',rr(8000,14000))}} // เปิดแอปดึกๆ: ในห้องหลับอยู่บนเบาะ ที่อื่นงีบหมอบ
 fit();paint();bubble(0);
 if(bub){const now=Date.now();if(SEEN.t!==MAIN||now-SEEN.at>=12e4){SEEN.t=MAIN;SEEN.at=now;const ms=readMs(MAIN);mainUntil=now+ms;talk(MAIN,ms)}}
 if(pendGreet){const g=pendGreet;pendGreet=0;greet(g)}
 if(pending&&Date.now()-pending.t<6e5){doAct(pending.k,pending.ms)}pending=null; // ท่าอารมณ์ที่เกิดตอนไม่ได้อยู่หน้าหลัก เล่นให้ดูตอนกลับมา (ไม่เกิน 10 นาที)
 last=performance.now();raf=requestAnimationFrame(loop)}
// ส่งท่าตามเหตุการณ์ในแอป: อยู่หน้าหลักเล่นทันที ไม่อยู่ก็เก็บไว้เล่นตอนกลับมา
function cue(k,ms=1800){if(cv&&cv.isConnected)doAct(k,ms);else pending={k,ms,t:Date.now()}}
addEventListener('resize',fit);
document.addEventListener('visibilitychange',()=>{last=performance.now();sLast=''});
// frame/fall ใช้ในแผนที่เมือง (js/town.js): frame = ภาพแมวหนึ่งเฟรมเป็นตาราง 48×48 สี (ไม่ต้อง mount) · fall = ของตกตามฤดูลงผืนผ้าใบใดก็ได้ (หิมะเฉพาะวันที่หิมะตก)
window.PixelCat={wide:id=>!!PixelWorld.scenes[id]||SEA.wide.has(id),still:(id,o)=>PixelWorld.scenes[id]?worldStill(PixelWorld.scenes[id],o):null,ext:(c,top,bot,side,vb)=>{EXT=c?{c,top:top|0,bot:bot|0,n:side|0,vb:vb??(bot|0)}:null;EXK='';sLast=''},mount,footGo,bathGo,wash:(cv,o)=>spOf(o.sp).toys.wash(cv,o),unmount:stop,cue,act:doAct,decor:list=>{const n=new Set(list||[]);if([...n].join()!==[...DECOR].join()){DECOR=n;sLast='';if(!n.has('daruma')){DARU.a=0;DARU.v=0}}},parcel:v=>{v=!!v;if(PARCEL!==v){PARCEL=v;sLast=''}},lamp:v=>{v=!!v;if(LAMP!==v){LAMP=v;sLast=''}},toys:list=>{const n=new Set(list||[]);if([...n].join()!==[...TOYS].join()){TOYS=n;sLast='';if(!n.has('tower'))toyReset()}},poke,greet,say,tod,season:ms=>season(ms),seasonOf,pal:(id,sk)=>palOf(SCENES[id]||SCENES.room,sk),falling:(ms=NOW??Date.now())=>falling(season(ms),ms),fallC:(se,sk)=>FALLC[se]&&FALLC[se][sk==='dark'?1:0],
 // แมวตัวใหญ่ท่านั่งบนผืนผ้าใบ 48×48 พร้อมฝุ่น n จุด (gone = เลขจุดที่ปัดออกแล้ว) · คืนตำแหน่งจุดฝุ่นทั้งหมด [[x, y]] บนตาราง 48×48
 dust:(c,g,n,x0,y0,s=1)=>dustPts(g,n).forEach(([x,y],i)=>s>1?dot(c,x0+Math.floor(x/s),y0+Math.floor(y/s),FUR_DUST[i%2]):dustAt(c,x0+x,y0+y,i)), // ฝุ่นบนขนของภาพแมว g ที่วางไว้ที่ (x0,y0) · s = ย่อ (แผนที่เมืองย่อครึ่ง ฝุ่นจุดละ 1 px)
 portrait:(cv,{coat,acc,dust=0,gone=new Set(),sp=0}={})=>{const g=frame('sit',0,'light',spOf(sp).coats[coat]?coat:spOf(sp).coat,acc||'none',null,sp),c=cv.getContext('2d'),P=dustPts(g,dust);draw(c,g);P.forEach(([x,y],i)=>{if(!gone.has(i))dustAt(c,x,y,i)});return P},coats:Object.keys(COATS),poses:KEYS,places:Object.keys(SCENES),
 frame:(k,f,tm,coat,acc,sp=0)=>frame(k,f,tm,spOf(sp).coats[coat]?coat:spOf(sp).coat,acc||'none',null,sp),species,fall:(c,se,R,n,ms=Date.now(),sk='light')=>fall(c,{P:true,ms,sk},se,R,n),
 _t:{walk:{zone:WK.zone,items:WK.items,free:WK.free,rest:WK.rest,path:WK.path,mask:()=>ITC,to:(x,y,run)=>{const q=WK.near(x,y);goTo(q.x,'sit',run,q.y)}},lampOn,FOOT_X,carry:()=>CARRY&&{...CARRY},carryStart,carryMove,carryStep,carryDrop,carrySet:v=>{CDRAW=v;sLast=''},setStage:n=>{S.stage=n},HANG,hangKey,LIFT,FUR_DUST,step,cat,sceneBg,sceneFg,SW,SH,CY,headBox,bubblePos:()=>bub&&bub.style.transform,seen:SEEN,setReadMs:v=>{RMS=v},talking,XMIN,XMAX,frame,draw,W,H,COATS,KEYS,IDLE_NAMES,setPlaying:v=>{playing=v},setPart:v=>{PART=v},dayPart,setTod:v=>{TOD=v},setTrait:i=>{PS=PERS[i]||{}},PERS,setFam:(n,ms=0)=>{FAM=n;AT_MS=ms},wary,PLW,slowBlink,zoneAt,tolLv,headAt,idle:()=>cur&&cur.idle,fxs:()=>FXS,TOL,TOLK,palOf:(id,sk)=>palOf(SCENES[id],sk),layer,scenes:SCENES,trainX,birdAt,shishiA,setNow:v=>{NOW=v;sLast=''},setSeason:v=>{SEAS=v;sLast=''},sniffGo,novel,circleSteps,setBox:v=>{BOXF=v;sLast=''},toys:()=>[...TOYS],SPOTS,spotAt,TOY,BALL,WAND,decor:()=>[...DECOR],DEC,DARU,daruGo,airT,arcY,toyGo,boxOn:()=>boxOn(),setChrono:v=>{CHR=v},setJit:v=>{JITF=v!==false},setRand:v=>{Math.random=v==null?RAND0:mb32(v>>>0)},boxDay,BOX,setBoxSeen:v=>{BOX_SEEN=v?boxKey():''},leave,poke,decide,catPose,setSnow:v=>{SNOWF=v;sLast=''},setLat:d=>{LAT=d*Math.PI/180;MOON=moonAt(NOW??Date.now());for(const k in bgC)delete bgC[k];sLast=''},latOf,lat:()=>LAT*180/Math.PI,snowDay,season,fall,moonAt,moonKey,moonIdx,moonBmp,moonGlow,DUR,bflyAt,baskX,sunSkew,BIRD_ON,TRAIN_T,hunt,birdSeen,trainSeen,goTo,sceneW,
  // ตัวช่วยวาดสำหรับร่างท่าในหน้าพรีวิว/ไฟล์ร่างใน docs/ (เพิ่มท่าร่างลง POSES แล้วเรียก frame ได้) และตัวสั่งลูกเล่น แอปไม่ได้ใช้
  trick,setMode,kept:()=>[PICS.size,PIC_MAX,SPR.size,SPR_MAX],POSES,speciesOf:spOf,liftable,lib:LIB}};
})();
