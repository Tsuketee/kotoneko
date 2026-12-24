// แมวพิกเซล (สัตว์เลี้ยงตัวแรก) · ไฟล์นี้คือต้นฉบับ (ร่างเก่าลบแล้ว ดู docs/PET_PIXEL.md หัวข้อ "ร่างเก่าที่ลบแล้ว") — เอนจินวาด + ตัวควบคุมฉากห้อง 160×90
// ห่อใน IIFE เพื่อไม่ให้ชื่อตัวแปรชนกับสคริปต์อื่น (classic script ใช้ global ร่วมกัน) · ส่งออกเฉพาะ window.PixelCat
// ใช้: PixelCat.mount(canvas, {coat, acc, place, fam, stage, trait, onTip}) · PixelCat.act('happy', 1800) · PixelCat.cue(...) · PixelCat.unmount()
(function(){
const W=48,H=48;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// ---------- รูปทรงแบบระยะห่าง (SDF) ทำให้ขอบโค้งมนและหลอมรวมกันนุ่มๆ ----------
const sdEll=(px,py,cx,cy,rx,ry)=>{const x=px-cx,y=py-cy,k0=Math.hypot(x/rx,y/ry),k1=Math.hypot(x/(rx*rx),y/(ry*ry));return k1<1e-6?-Math.min(rx,ry):k0*(k0-1)/k1};
const sdCap=(px,py,ax,ay,bx,by,ra,rb)=>{const pax=px-ax,pay=py-ay,bax=bx-ax,bay=by-ay,h=clamp((pax*bax+pay*bay)/(bax*bax+bay*bay||1),0,1);return Math.hypot(pax-bax*h,pay-bay*h)-(ra+(rb-ra)*h)};
const sdTri=(px,py,a,b,c)=>{const e0=[b[0]-a[0],b[1]-a[1]],e1=[c[0]-b[0],c[1]-b[1]],e2=[a[0]-c[0],a[1]-c[1]],v0=[px-a[0],py-a[1]],v1=[px-b[0],py-b[1]],v2=[px-c[0],py-c[1]];
 const pq=(v,e)=>{const h=clamp((v[0]*e[0]+v[1]*e[1])/(e[0]*e[0]+e[1]*e[1]),0,1);return[v[0]-e[0]*h,v[1]-e[1]*h]};
 const q0=pq(v0,e0),q1=pq(v1,e1),q2=pq(v2,e2),s=Math.sign(e0[0]*e2[1]-e0[1]*e2[0]);
 const d=[[q0[0]**2+q0[1]**2,s*(v0[0]*e0[1]-v0[1]*e0[0])],[q1[0]**2+q1[1]**2,s*(v1[0]*e1[1]-v1[1]*e1[0])],[q2[0]**2+q2[1]**2,s*(v2[0]*e2[1]-v2[1]*e2[0])]];
 const m=[Math.min(d[0][0],d[1][0],d[2][0]),Math.min(d[0][1],d[1][1],d[2][1])];return -Math.sqrt(m[0])*Math.sign(m[1])};
const smin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)};
const ear=(px,py,a,b,c,r=1.3)=>sdTri(px,py,a,b,c)-r;
function spline(P,n=8){const o=[];for(let i=0;i<P.length-1;i++){const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||P[i+1];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}}o.push(P[P.length-1]);return o}
// หางเรียว: เส้นโค้งเรียบ ความหนาค่อยๆ เล็กลงถึงปลาย ปลายหางสีครีม
function tail(ctrl,r0,r1,z,o={}){const pts=spline(ctrl,8),L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=L[L.length-1];
 const near=(x,y)=>{let best=1e9,bu=0;for(let i=0;i<pts.length-1;i++){const[ax,ay]=pts[i],[bx,by]=pts[i+1],ra=r0+(r1-r0)*L[i]/T,rb=r0+(r1-r0)*L[i+1]/T,bax=bx-ax,bay=by-ay,pax=x-ax,pay=y-ay,h=clamp((pax*bax+pay*bay)/(bax*bax+bay*bay||1),0,1),d=Math.hypot(pax-bax*h,pay-bay*h)-(ra+(rb-ra)*h);if(d<best){best=d;bu=(L[i]+(L[i+1]-L[i])*h)/T}}return[best,bu]};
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
// under อกและท้อง, paw อุ้งเท้า, limb ขา (ท่านอนหงาย มือแตะแก้ม), tail หาง, tip ปลายหาง, stripe สีลายเสือ, eye สีตา
const COATS={
 cream:{name:'ครีมแต้มส้ม',fur:'cream',patch:'orange',earR:'orange',tail:'orange',tip:'cream',under:'belly',paw:'belly'},
 orange:{name:'ส้มลายเสือ',fur:'tabby',stripe:'tabbyS',under:'cream',paw:'cream'},
 silver:{name:'เทาลายเสือ',fur:'silver',stripe:'silverS',under:'white',paw:'white',eye:'#7fae5b'},
 white:{name:'ขาวล้วน',fur:'white',under:'belly',paw:'white'},
 black:{name:'ดำล้วน',fur:'black',inner:'pinkD',eye:'#f2d55e'},
 tuxedo:{name:'ขาวดำ',fur:'black',under:'white',paw:'white',mask:'white',maskShape:'muzzle',inner:'pinkD',eye:'#d5e36c'},
 siamese:{name:'วิเชียรมาศ',fur:'fawn',ear:'seal',earRim:true,mask:'seal',maskShape:'point',paw:'seal',limb:'seal',tail:'seal',inner:'pinkD',eye:'#5aa2e6'},
 calico:{name:'สามสี',fur:'white',patch:'orange',patchL:'black',earR:'orange',earL:'black',earRim:true,tail:'black',under:'white',paw:'white'},
 korat:{name:'สีสวาด',fur:'korat',inner:'pinkD',eye:'#93c96b'}};
let CO=COATS.cream;
const fr=v=>v-Math.floor(v);
// ช่อง → ชุดสี ตามลายขนปัจจุบัน (st = จุดนี้อยู่บนแถบลายเสือ ใช้ได้กับขนหลัก แต้ม และหาง)
const P=(slot,st)=>{if(st&&CO.stripe&&(slot==='fur'||slot==='patch'||slot==='patchL'||slot==='tail'))return CO.stripe;
 switch(slot){case'patch':return CO.patch||CO.fur;case'patchL':return CO.patchL||CO.fur;case'earR':return CO.earR||CO.ear||CO.fur;case'earL':return CO.earL||CO.ear||CO.fur;
 case'tail':return CO.tail||CO.fur;case'tip':return CO.tip||CO.tail||CO.fur;case'under':return CO.under||CO.fur;case'paw':return CO.paw||CO.under||CO.fur;
 case'limb':return CO.limb||CO.fur;case'inner':return CO.inner||'pink';default:return CO.fur}};
// วัสดุของหัว: ในหู → หูนอก → หน้ากาก → ลายหน้าผาก/แก้ม → แต้มขวา/ซ้าย → ขนหลัก (u,v = พิกัดหัวตั้งตรง)
function headMat(u,v,hx,hy,E,pt){
 if(sdTri(u,v,...E.li)<0||sdTri(u,v,...E.ri)<0)return P('inner');
 const rim=CO.earRim?.9:-.2; // earRim: หูทั้งใบรวมขอบเป็นสีหู (วิเชียรมาศ สามสี)
 if(sdTri(u,v,...E.ro)<rim)return P('earR');
 if(sdTri(u,v,...E.lo)<rim)return P('earL');
 if(CO.mask){const m=CO.maskShape==='point'?sdEll(u,v,hx,hy+2.4,7.6,5.6):Math.min(sdEll(u,v,hx,hy+4.6,4.8,3.2),sdBox(u,v,hx,hy-.6,1.1,3.6,.6));if(m<0)return CO.mask}
 if(CO.stripe){const brow=v>hy-9.6&&v<hy-5.6&&[-2.6,0,2.6].some(o=>Math.abs(u-hx-o)<.55),cheek=Math.abs(u-hx)>8.8&&[1.2,3.2].some(o=>Math.abs(v-hy-o)<.5);if(brow||cheek)return CO.stripe}
 if(sdEll(u,v,...pt)<0)return P('patch');
 if(sdEll(u,v,2*hx-pt[0],pt[1],pt[2],pt[3])<0)return P('patchL');
 return CO.fur}
// ตาสีตามลาย และเส้นหน้า (ปาก ตาปิด คิ้ว) เปลี่ยนเป็นสีอ่อนเองเมื่ออยู่บนขนสีเข้ม
const IRIS='iris',LINE_L='#ddd3e3';
// ขอบแขน/อุ้งเท้าบนขนสีเข้ม (ดำ): ใช้ขั้นสว่างสุดของชุดสี ไม่ให้จมหายไปกับตัว
const darkRamp=r=>lumHex(RAMP[r][2])<.06,edge=slot=>darkRamp(P(slot))?RAMP[P(slot)][0]:null;
const lumHex=h=>{if(!h||h[0]!=='#')return 1;const c=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
let ACC='none',IDLE=null; // IDLE: ท่าย่อยชั่วครู่ (blink กะพริบ, twitch หูกระดิก, flick สะบัดหาง)
const L3=(()=>{const v=[-.5,-.72,.62],n=Math.hypot(...v);return v.map(a=>a/n)})();
// ---------- ตัววาด: เลือกชิ้นที่อยู่บนสุด ลงเงานูน เงาตกกระทบ เส้นขอบเลือกสี ----------
function render(pose){
 const parts=pose.parts.slice().sort((a,b)=>a.z-b.z),top=Array.from({length:H},()=>Array(W).fill(-1)),out=Array.from({length:H},()=>Array(W).fill(null));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let i=parts.length-1;i>=0;i--)if(parts[i].sdf(x+.5,y+.5)<0){top[y][x]=i;break}
 if(pose.shadow){const[cx,cy,rx,ry]=pose.shadow;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(top[y][x]<0&&((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)out[y][x]=SHADOW}
 const LV=Array.from({length:H},()=>Array(W).fill(-1));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=top[y][x];if(i<0)continue;const p=parts[i],cx=x+.5,cy=y+.5,d=p.sdf(cx,cy);
  let gx=p.sdf(cx+.5,cy)-p.sdf(cx-.5,cy),gy=p.sdf(cx,cy+.5)-p.sdf(cx,cy-.5);const gl=Math.hypot(gx,gy)||1;gx/=gl;gy/=gl;
  const s=clamp(1+d/p.R,0,1),nz=Math.sqrt(1-s*s),lum=gx*s*L3[0]+gy*s*L3[1]+nz*L3[2];
  let lv=lum>.9?0:lum>.56?1:lum>.22?2:3;
  if((y>0&&top[y-1][x]>i&&parts[top[y-1][x]].shade!==false)||(y>1&&top[y-2][x]>i&&parts[top[y-2][x]].cast!==false))lv++; // เงาจากชิ้นที่ทับอยู่ด้านบน
  if(pose.ground&&y>=pose.ground-1&&(p.ground!==false))lv++; // เงาใกล้พื้น
  if(p.dim)lv+=p.dim; // ชิ้นที่อยู่ไกล (ขาฝั่งไกลในท่ามุมข้าง) เข้มลงให้เห็นความลึก
  LV[y][x]=Math.min(3,lv)}
 // ลบจุดเงาเดี่ยวที่ดูเป็นฝุ่น
 for(let pass=0;pass<2;pass++)for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=top[y][x];if(i<0)continue;const n=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>top[y+dy][x+dx]===i).map(([dx,dy])=>LV[y+dy][x+dx]);
  if(n.length>=3&&!n.includes(LV[y][x])){const c={};n.forEach(v=>c[v]=(c[v]||0)+1);const best=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(c[best]>=3||n.length===3&&c[best]>=2)LV[y][x]=best}}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=top[y][x];if(i<0)continue;const p=parts[i],ramp=p.mat?p.mat(x+.5,y+.5):p.ramp||'cream';let col=RAMP[ramp][LV[y][x]];
  const cc=typeof p.contour==='function'?p.contour(x+.5,y+.5):p.contour;
  if(cc!==false)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(p.skipUp&&dy===-1)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const q=top[Y][X];if(q>=0&&parts[q].z<p.z){col=cc||RAMP[ramp][p.cIdx??4];break}}
  out[y][x]=col}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(top[y][x]>=0)continue;let lit=false,dark=false;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H||top[Y][X]<0)continue;if(dy===1||dx===1)lit=true;else dark=true}
  if(lit||dark)out[y][x]=dark?INK:SOFT}
 const base=out.map(r=>r.slice());
 (pose.decals||[]).forEach(([x,y,c])=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const dk=lumHex(base[y][x])<.09&&!(top[y][x]>=0&&parts[top[y][x]].ac); // ขนเข้ม: ตาเป็นเส้นสีอ่อน · บนของตกแต่ง (กรอบแว่น) ตาคงสีเดิม ไม่เป็นจุดสีอ่อน
  if(c===IRIS)c=CO.eye||(dk?LINE_L:EYE);else if(c===EYE&&dk)c=LINE_L;out[y][x]=c});
 return out}
// ---------- หน้าตา ----------
const put=(a,x,y,pts,c)=>pts.forEach(([u,v])=>a.push([x+u,y+v,c]));
const eyeClosed=(a,x,y)=>put(a,x,y,[[0,0],[1,1],[2,1],[3,0]],EYE);           // ‿ หลับสบาย
const eyeSleepy=(a,x,y)=>put(a,x,y,[[0,0],[1,0],[2,0],[3,0],[1,1],[2,1]],EYE); // ตาปรือ
const eyeHappy=(a,x,y)=>put(a,x,y,[[0,1],[1,0],[2,0],[3,1]],EYE);            // ⌒ ยิ้มตาปิด
const mouth=(a,x,y)=>{put(a,x,y,[[0,0],[1,1],[2,0],[3,1],[4,0]],EYE);a.push([x+2,y-1,NOSE])}; // ω + จมูก
const blush=(a,x,y)=>put(a,x,y,[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],BLUSH);
const zz=(a,x,y,big)=>put(a,x,y,big?[[0,0],[1,0],[2,0],[3,0],[2,1],[1,2],[0,3],[1,3],[2,3],[3,3]]:[[0,0],[1,0],[2,0],[1,1],[0,2],[1,2],[2,2]],FX);
const heart=(a,x,y)=>put(a,x,y,[[1,0],[3,0],[0,1],[1,1],[2,1],[3,1],[4,1],[1,2],[2,2],[3,2],[2,3]],HEART);
// ---------- ท่าทาง ----------
// หัวท่านั่งที่เอียงและย่อ (ใช้กับท่านอน) พร้อมตัวช่วยวางหน้า A(dx,dy) และโบว์ที่หมุนตามหัว
function tiltHead(hx,hy,th,sc){const EL=earPts(hx,hy,IDLE==='twitchL'?.8:0,false),ER=earPts(hx,hy,IDLE==='twitchR'?.8:0,true);
 const T=(x,y)=>{const c=Math.cos(-th),s=Math.sin(-th),X=(x-hx)/sc,Y=(y-hy)/sc;return[hx+X*c-Y*s,hy+X*s+Y*c]};
 return{T,head:{z:2,R:7.5,sdf:(x,y)=>{const[u,v]=T(x,y);return sc*smin(sdEll(u,v,hx,hy,12.4,10),Math.min(ear(u,v,...EL.o),ear(u,v,...ER.o)),1.8)},
  mat:(x,y)=>{const[u,v]=T(x,y);return headMat(u,v,hx,hy,{lo:EL.o,ro:ER.o,li:EL.i,ri:ER.i},[hx+5.6,hy-7.6,5.6,3.6])}},
  A:(dx,dy)=>[Math.round(hx+sc*(dx*Math.cos(th)-dy*Math.sin(th))),Math.round(hy+sc*(dx*Math.sin(th)+dy*Math.cos(th)))],
  bow:()=>{const bp=bowPart(hx+7.4,hy-5.6,Math.atan2(5,7.8));return{...bp,sdf:(x,y)=>{const[u,v]=T(x,y);return sc*bp.sdf(u,v)}}}}}
// หน้าอิ่มใจ ⌒ ω ⌒ แก้มแดง (ท่ารัก)
const loveFace=(a,A)=>{eyeHappy(a,...A(-8.2,.4));eyeHappy(a,...A(4,.4));{const[nx,ny]=A(-.2,3.4);a.push([nx,ny,NOSE])}mouth(a,...A(-2.4,4.6));blush(a,...A(-11.6,3.2));blush(a,...A(8.6,3.2))};
const POSES={
 // นอนขดเป็นโดนัท: คางวางบนอุ้งเท้า หางพันมาปิดเท้า ท้องพองยุบ หูกระดิก
 curl(f){const br=[0,.45,.8,.45][f],tw=IDLE==='flick'?1:0,et=IDLE==='twitchR'?1:0,lt=IDLE==='twitchL'?1:0,hy=31+br*.25;const a=[];
  const LO=[[5.6,hy-3],[6.4-lt*1.4,hy-11.2+lt*1.6],[12.2,hy-6.4]],RO=[[17.4,hy-6.6],[22.6+et*1.4,hy-11.4+et*1.6],[23.6,hy-2.6]],LI=[[7.3,hy-4.4],[7.6-lt*1.2,hy-9.2+lt*1.4],[11,hy-6.4]],RI=[[18.9,hy-6.3],[21.8+et*1.2,hy-9.5+et*1.4],[22.3,hy-4.4]];
  const body={z:0,R:9,name:'body',sdf:(x,y)=>Math.max(smin(sdEll(x,y,28.5,33.6-br*.5,15,9.3+br*.5),sdEll(x,y,35,36,10.5,6.8),3),y-41.6),mat:(x,y)=>{const st=y<35&&fr(x/3.2)<.34;return sdEll(x,y,31,25.5,8,4.3)<0?P('patch',st):P('fur',st)}};
  const haunch={z:1,R:5,name:'haunch',ground:false,contour:null,cIdx:3,sdf:(x,y)=>Math.max(sdEll(x,y,35.6,35.8,6.6,5.3),body.sdf(x,y)+.6),mat:(x,y)=>{const d=Math.hypot((x-35.6)/1.1,y-35.8);return P('fur',d>1.3&&fr(d/2.4)<.36)}};
  const foot={z:1.5,R:2,sdf:(x,y)=>sdEll(x,y,30.8,40.3,2.6,1.6),mat:()=>P('paw'),contour:null};
  const paws={z:1.6,R:2,ground:false,sdf:(x,y)=>Math.max(Math.min(sdEll(x,y,12.8,39.9,2.8,2.2),sdEll(x,y,18.6,39.9,2.8,2.2)),y-41.6),mat:()=>P('paw'),contour:null};
  const head={z:2,R:7.5,name:'head',sdf:(x,y)=>smin(sdEll(x,y,15.2,hy,10.4,8.5),Math.min(ear(x,y,...LO),ear(x,y,...RO)),1.6),
   mat:(x,y)=>headMat(x,y,15.2,hy,{lo:LO,ro:RO,li:LI,ri:RI},[20,hy-6.4,5.4,3.6])};
  const tl=tail([[42.4,32.6],[45.4,36],[45.6,40.2],[42.6,43.8],[37.4,45.4],[31.4-tw*.8,45.2-tw*1.8]],2,1.3,3,{tip:.8,base:.16}); // ปลายหางกระตุกขึ้นตอนหลับ (นานๆ ที)
  put(a,8,hy+1,[[0,0],[1,0],[2,0],[3,0]],EYE);put(a,17,hy+1,[[0,0],[1,0],[2,0],[3,0]],EYE);a.push([15,hy+2.8,NOSE]);a.push([15,hy+3.8,EYE]);blush(a,6,hy+2.6);blush(a,21,hy+2.4);
  const t=f%4;zz(a,25+t,15-t,false);if(t>=2)zz(a,31,8,true);
  const parts=[body,haunch,foot,paws,head,tl];
  if(AH(ACC,'scarf'))parts.push({z:1.9,R:2.3,ground:false,sdf:(x,y)=>sdCap(x,y,23.2,hy-2.4,25.2,hy+6.6,2.4,2.4),ramp:'scarf',contour:RAMP.scarf[4]}); // ผ้าพันคอโผล่ที่คอหลังหัว
  if(omaK(ACC))parts.push(...omaP(23.2,hy-2.4,25.2,hy+6.6,omaK(ACC)));
  if(AH(ACC,'bow'))parts.push(bowPart(20.5+et*.3,hy-4.6,.57,3,.9));
  parts.push(...accWear(ACC,{H:{T:(x,y)=>[(x-15.2)/.84,(y-hy)/.85],sc:.84},N:{a:[23.2,hy-2.4],b:[25.2,hy+6.6],short:1},
   B:{S:body.sdf,top:0,bot:40,cx:31,view:'lie',pack:[32,26.6,10,7],cape:[[23.6,26],[35.6,25.4],[42.6,33.4],[24,31.6]]}}));
  return{parts,decals:a,shadow:[26,43.4,21,3],ground:42}},
 // หมอบแบบขนมปัง: หัวทรงเดียวกับท่านั่ง วางต่ำบนตัวทรงขนมปังที่กว้างกว่าหัว เห็นสะโพกกลมสองข้างและอกสีอ่อน
 // อุ้งเท้าหน้าซุกโผล่แค่ปลาย หางโอบข้างตัวมาด้านหน้า ตาปรือ สัปหงกแล้วสะดุ้ง
 loaf(f){const nod=[0,.6,1.6,0][f],a=[],lt=IDLE==='twitchL'?1:0,rt=IDLE==='twitchR'?1:0,fl=IDLE==='flick'?1:0,hx=24,hy=25.2+nod,hyF=25+Math.round(nod);
  const EL=earPts(hx,hy,.05+lt*.8,false),ER=earPts(hx,hy,.05+rt*.8,true);
  const bodyS=(x,y)=>Math.max(sdBox(x,y,24,36.2,16.4,6.6,5.8),y-42.4);
  const body={z:0,R:9,sdf:bodyS,mat:(x,y)=>{const st=y<36&&Math.abs(x-24)>9&&fr(x/3.2+.3)<.34;return sdEll(x,y,36.4,31.6,5,3.6)<0?P('patch',st):P('fur',st)}};
  const hips={z:.5,R:5,ground:false,contour:null,cIdx:3,sdf:(x,y)=>Math.max(Math.min(sdEll(x,y,12.4,37.6,5.4,4.6),sdEll(x,y,35.6,37.6,5.4,4.6)),bodyS(x,y)+.4),
   mat:(x,y)=>{const c=x<24?12.4:35.6,d=Math.hypot((x-c)/1.15,y-37.6);return P('fur',d>1.5&&fr(d/2.4)<.38)}};
  const chest={z:1,R:5,ground:false,contour:false,sdf:(x,y)=>Math.max(sdEll(x,y,24,38.8,7.4,4.6),bodyS(x,y)+.5),mat:()=>P('under')};
  const paws={z:1.5,R:2,ground:false,contour:null,sdf:(x,y)=>Math.max(Math.min(sdEll(x,y,20.2,41.6,2.7,1.9),sdEll(x,y,27.8,41.6,2.7,1.9)),y-42.6),mat:()=>P('paw')};
  const head={z:2,R:8.5,sdf:(x,y)=>smin(sdEll(x,y,hx,hy,12.4,10),Math.min(ear(x,y,...EL.o),ear(x,y,...ER.o)),1.8),mat:(x,y)=>headMat(x,y,hx,hy,{lo:EL.o,ro:ER.o,li:EL.i,ri:ER.i},[hx+5.6,hy-7.6,5.6,3.6])};
  const tl=tail([[38.6,33.4],[41.6,36.6],[41.4,40.6],[38,43],[33.2-fl*.6,43.4-fl*1.8]],2,1.2,3,{tip:.78,base:.14});
  if(f===2){eyeClosed(a,16.8,hyF+1.4);eyeClosed(a,27.6,hyF+1.4)}else{eyeSleepy(a,16.8,hyF+1.2);eyeSleepy(a,27.6,hyF+1.2)}
  mouth(a,22,hyF+4.6);blush(a,13,hyF+3.4);blush(a,32,hyF+3.4);if(f===1||f===2)zz(a,39,6-f,false); // Zz ห่างจากปลายหู
  const parts=[body,hips,chest,paws,head,tl],sy=hy+10.4;
  if(omaK(ACC))parts.push(...omaP(hx-8.6,sy-.4,hx+8.6,sy-.4,omaK(ACC)));
  if(AH(ACC,'scarf'))parts.push({z:1.9,R:2.4,ground:false,sdf:(x,y)=>sdCap(x,y,hx-8.6,sy-.4,hx+8.6,sy-.4,2.5,2.5),ramp:'scarf',contour:RAMP.scarf[4]},
   {z:1.95,R:2,ground:false,skipUp:true,sdf:(x,y)=>sdCap(x,y,hx+5.6,sy+.8,hx+7,sy+4.4,1.9,1.5),ramp:'scarf',contour:RAMP.scarf[4]});
  if(AH(ACC,'bow'))parts.push(bowPart(hx+7.4,hy-5.6,Math.atan2(5,7.8)));
  parts.push(...accWear(ACC,{H:{T:(x,y)=>[x-hx,y-hy],sc:1},N:{a:[hx-8.6,sy-.4],b:[hx+8.6,sy-.4]},B:{S:bodyS,top:sy-1.4,bot:40.6,cx:24,view:'front',a:[hx-8.6,sy-.4],b:[hx+8.6,sy-.4],pack:[24,28.6,31,8]}}));
  return{parts,decals:a,shadow:[24,43.6,19,2.6],ground:43}},
 // รัก ไว้ใจ: นอนตะแคงโชว์พุง แก้มวางบนพื้นหันมาหาผู้ชม ขาหน้ายื่นใต้คาง ข้างหนึ่งนวดเบาๆ
 // ขาหลังเหยียด เห็นอุ้งเท้าชมพู หางตั้งแกว่งช้าๆ หน้า ⌒ ω ⌒ อิ่มใจ
 belly(f){const k=[0,1,0,-1][f],br=[0,.4,.7,.4][f],a=[],fl=IDLE==='flick'?1:0,w=(A,l)=>A*Math.sin(2*Math.PI*(f/4-l));
  const body={z:0,R:9,sdf:(x,y)=>Math.max(sdEll(x,y,28.4,37.2-br*.2,13.6,6.2+br*.2),y-43.4),
   mat:(x,y)=>{if(sdEll(x,y,28.6,40.6,9.8,3.4)<0)return P('under');const st=y<36&&fr(x/3.2)<.34;return sdEll(x,y,33,33.4,5.4,3)<0?P('patch',st):P('fur',st)}};
  const H=tiltHead(12.8,33.2,-.3,.86);
  const fp=(cx,cy,z,dim)=>({z,R:2,dim,ground:false,cast:false,shade:false,contour:null,sdf:(x,y)=>Math.max(smin(sdCap(x,y,cx+4.8,cy-1.4,cx+.8,cy,2.2,2),sdEll(x,y,cx,cy,2.7,2),1),y-43.4),mat:(x,y)=>sdEll(x,y,cx,cy,2.7,2)<.3?P('paw'):P('limb')});
  const hip={z:1,R:5,ground:false,contour:null,cIdx:3,sdf:(x,y)=>Math.max(sdEll(x,y,37.2,37.4,5.8,4.8),body.sdf(x,y)+.3),mat:(x,y)=>{const d=Math.hypot((x-37.2)/1.15,y-37.4);return P('fur',d>1.5&&fr(d/2.4)<.38)}};
  const legN={z:1.5,R:2.2,ground:false,cast:false,shade:false,contour:null,sdf:(x,y)=>Math.max(smin(sdCap(x,y,38.4,39,42.6,41,2.3,2.1),sdEll(x,y,43.6,41.2,2.8,1.9),1),y-43.4),mat:(x,y)=>sdEll(x,y,43.6,41.2,2.8,1.9)<.3?P('paw'):P('limb')};
  const pads={z:1.6,R:1,ground:false,cast:false,contour:false,sdf:(x,y)=>sdEll(x,y,45.2,41,.9,1.2),mat:()=>P('inner')};
  const legF={z:-.4,R:2,dim:1,ground:false,sdf:(x,y)=>smin(sdCap(x,y,39,36,43.4,37.6,2.1,1.9),sdEll(x,y,44.2,37.8,2.5,1.8),1),mat:(x,y)=>sdEll(x,y,44.2,37.8,2.5,1.8)<.3?P('paw'):P('limb')};
  const tl=tail([[40.4,35],[43.6,32.6],[45+w(.3,0),28.4],[43.6+w(1.2,.15)+fl*1.4,24.8+w(.4,.25)-fl*1.2]],2,1.2,-.5,{tip:.78});
  loveFace(a,H.A);const t=f%4;heart(a,31+(t%2),18-t);
  const parts=[tl,legF,body,hip,legN,pads,H.head,fp(24.2,41.4,2.2,1),fp(19.6,41.4-(k>0?k:0),2.3,0)];
  if(AH(ACC,'scarf'))parts.push({z:1.9,R:2.4,ground:false,sdf:(x,y)=>sdCap(x,y,20.6,31.6,21.6,40.4,2.4,2.4),ramp:'scarf',contour:RAMP.scarf[4]});
  if(omaK(ACC))parts.push(...omaP(20.6,31.6,21.6,40.4,omaK(ACC)));
  if(AH(ACC,'bow'))parts.push(H.bow());
  parts.push(...accWear(ACC,{H:{T:(x,y)=>{const[u,v]=H.T(x,y);return[u-12.8,v-33.2]},sc:.86,eyes:[[-6.6,2.5],[5.5,2.6]]},N:{a:[20.6,31.6],b:[21.6,40.4],short:1},
   B:{S:body.sdf,top:0,bot:41.6,cx:30,view:'lie',pack:[33,31.4,9,6],cape:[[22,31.6],[36,30.6],[41.4,36],[24,35.6]]}}));
  return{parts,decals:a,shadow:[28,44,19,2.2],ground:43}},

};
// ---------- ตัวประกอบท่านั่งแบบปรับได้ (ใช้ทำอารมณ์ต่างๆ) ----------
RAMP.rice=['#ffffff','#fdfaf3','#f1ece0','#e2dccd','#cfc6b3'];RAMP.scarf=['#f28b82','#e2655d','#cc4d49','#b03d3d','#8f2f33'];RAMP.bow=['#b9d6f5','#97bfec','#78a5dc','#5c8bc4','#4572a8'];RAMP.book=['#8ccbc4','#6ab5ad','#4e9d96','#3b8780','#2d6e68'];
const sdBox=(px,py,cx,cy,hw,hh,r=1.2)=>{const qx=Math.abs(px-cx)-hw+r,qy=Math.abs(py-cy)-hh+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r};RAMP.nori=['#62735b','#4f5f49','#43513e','#374433','#2c3729'];
const TEAR='#8cc4ec',GOLD='#f0bb55',RED='#d9625c',SHY='#e7847f';
const sparkle=(a,x,y)=>put(a,x,y,[[0,-1],[-1,0],[0,0],[1,0],[0,1]],GOLD);
const bean=(a,x,y,h=4,hi=false)=>{for(let j=0;j<h;j++){a.push([x,y+j,IRIS]);a.push([x+1,y+j,IRIS])}if(hi)a.push([x,y,'#ffffff'])};
const chevL=(a,x,y)=>put(a,x,y,[[0,0],[1,1],[2,2],[1,3],[0,4],[1,0],[2,1],[3,2],[2,3],[1,4]],EYE);
const chevR=(a,x,y)=>put(a,x,y,[[3,0],[2,1],[1,2],[2,3],[3,4],[2,0],[1,1],[0,2],[1,3],[2,4]],EYE);
const openMouth=(a,x,y,w=5)=>{if(w===5){put(a,x,y,[[0,0],[1,0],[2,0],[3,0],[4,0],[0,1],[4,1],[1,2],[3,2],[2,3]],EYE);put(a,x,y,[[1,1],[2,1],[3,1],[2,2]],RED)}else{put(a,x,y,[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[0,1],[6,1],[1,2],[5,2],[2,3],[4,3],[3,4]],EYE);put(a,x,y,[[1,1],[2,1],[3,1],[4,1],[5,1],[2,2],[3,2],[4,2],[3,3]],RED)}};
function earPts(hx,hy,droop,right){const U=[[-11.6,-3.6],[-10.8,-13.4],[-3.8,-8.6]],F=[[-11.4,-2.8],[-13.6,-7.6],[-5.2,-8.8]],UI=[[-9.8,-4.8],[-9.2,-10.8],[-5.4,-8.2]],FI=[[-10.4,-4.2],[-12.2,-7.2],[-6.8,-8.2]];
 const m=(A,B)=>A.map((p,k)=>{const x=p[0]+(B[k][0]-p[0])*droop,y=p[1]+(B[k][1]-p[1])*droop;return[hx+(right?-x:x),hy+y]});return{o:m(U,F),i:m(UI,FI)}}
function sitCat(o={}){
 const by=o.dy||0,sq=o.sq||0,hx=24+(o.hxo||0),hy=22.5+by+(o.hy||0)+sq*.8,th=o.tilt||0;
 const hyF=22.5+Math.round(by+(o.hy||0)+sq*.8); // จุดยึดหน้า: ปัดเป็นพิกเซลเต็ม ตา/ปาก/แก้มจะไม่สั่นครึ่งพิกเซลระหว่างเฟรม
 const R=(x,y)=>{const c=Math.cos(-th),s=Math.sin(-th),X=x-hx,Y=y-hy;return[hx+X*c-Y*s,hy+X*s+Y*c]};
 const EL=earPts(hx,hy,(o.earL??o.ear??0)+(IDLE==='twitchL'?.8:0),false),ER=earPts(hx,hy,(o.earR??o.ear??0)+(IDLE==='twitchR'?.8:0),true); // หูกระดิกข้างเดียว: หูข้างนั้นลู่ลงชั่วครู่ (สองทีติดกัน)
 const body={z:0,R:9,sdf:(x,y)=>Math.max(smin(sdEll(x,y,24,35.6+by+sq*.4,12+sq,9.8-sq*.6),sdEll(x,y,24,30+by+sq*.6,8.4,6),3),y-(43.2+by)),mat:(x,y)=>{const st=Math.abs(x-24)>5.4&&fr((y-by)/2.7+.2)<.36;return sdEll(x,y,31.5,30.5+by,4.8,4)<0?P('patch',st):P('fur',st)}};
 const hips={z:1,R:5,ground:false,sdf:(x,y)=>Math.max(Math.min(sdEll(x,y,15.2-sq*.4,38.8+by,5.6,4.8),sdEll(x,y,32.8+sq*.4,38.8+by,5.6,4.8)),body.sdf(x,y)+.4),mat:(x,y)=>{const c=x<24?15.2-sq*.4:32.8+sq*.4,d=Math.hypot((x-c)/1.15,y-38.8-by);return P('fur',d>1.5&&fr(d/2.4)<.38)},contour:null,cIdx:3};
 const chest={z:1.2,R:5,ground:false,contour:false,sdf:(x,y)=>Math.max(sdEll(x,y,24,34.5+by,6.2,6.4),body.sdf(x,y)+.6),mat:()=>P('under')};
 const head={z:2,R:8.5,sdf:(x,y)=>{const[u,v]=R(x,y);return smin(sdEll(u,v,hx,hy,12.4,10),Math.min(ear(u,v,...EL.o),ear(u,v,...ER.o)),1.8)},
  mat:(x,y)=>{const[u,v]=R(x,y);return headMat(u,v,hx,hy,{lo:EL.o,ro:ER.o,li:EL.i,ri:ER.i},[hx+5.6,hy-7.6,5.6,3.6])}};
 const parts=[body,hips,chest,head];
 const acc=o.acc||ACC;
 if(omaK(acc)){const sy=hy+10.4;parts.push(...omaP(hx-8.6,sy-.4,hx+8.6,sy-.4,omaK(acc)))}
 if(AH(acc,'scarf')){const sy=hy+10.4;parts.push({z:1.9,R:2.4,ground:false,sdf:(x,y)=>sdCap(x,y,hx-8.6,sy-.4,hx+8.6,sy-.4,2.5,2.5),ramp:'scarf',contour:RAMP.scarf[4]});if(o.legs!=='cover')parts.push({z:1.95,R:2,ground:false,skipUp:true,sdf:(x,y)=>sdCap(x,y,hx+5.6,sy+.8,hx+7.6,sy+6.4,1.9,1.5),ramp:'scarf',contour:RAMP.scarf[4]})}
 if(AH(acc,'bow')){const cx=hx+7.4,cy=hy-5.6,ang=Math.atan2(5,7.8),ca=Math.cos(ang),sa=Math.sin(ang); // ตามแนวฐานหูขวา
  const wing=(u,v,o)=>{const X=u-cx-o*ca,Y=v-cy-o*sa;return sdEll(X*ca+Y*sa,-X*sa+Y*ca,0,0,2.5,1.8)};
  parts.push({z:3,R:2.2,ground:false,ramp:'bow',contour:RAMP.bow[4],sdf:(x,y)=>{const[u,v]=R(x,y);return Math.min(wing(u,v,-2.4),wing(u,v,2.4),sdEll(u,v,cx,cy,1.3,1.3))}})}
 const legs=o.legs||'sit',lift=o.lift||0;
 // ขาหน้า: โคนเล็กกลืนกับอก ปลายเป็นอุ้งเท้ากลมนูนพ้นเส้นพื้นหนึ่งแถว เส้นขอบใช้สีที่เข้มกว่าระหว่างอุ้งเท้ากับขน
 const paw=(cx,lf)=>(x,y)=>smin(smin(sdEll(x,y,cx,39.8+by-lf,2.9,3.4),sdEll(x,y,cx,37+by-lf,2.2,2.4),1.2),sdEll(x,y,cx,41.6+by-lf,3.1,2.4),1.0);
 const pawLine=()=>{const a=P('paw'),b=P('fur');if(darkRamp(a)&&darkRamp(b))return RAMP[a][0];return lumHex(RAMP[a][4])<lumHex(RAMP[b][4])?RAMP[a][4]:RAMP[b][4]};
 if(legs==='leglick'){const[lx,ly]=o.foot; // เลียขา: ขาหลังซ้ายจอชูขึ้นอยู่หน้าหัวด้านซ้าย ฝ่าเท้าหันมาหาผู้ชมระดับหน้าผาก หัวก้มเอียงเลียโคนขา
  // ตั้งสมดุล: ขาหน้าทั้งสองค้ำพื้นกางออกเล็กน้อย ขาหลังอีกข้างเหยียดออกไปทางขวาวางราบกับพื้น (ฐานกว้าง ตัวไม่ล้ม)
  parts.push({z:1.5,R:2.9,ground:false,skipUp:true,sdf:paw(21.4,0),mat:()=>P('paw'),contour:(x,y)=>y>39.2+by?pawLine():false},{z:1.55,R:2.9,ground:false,skipUp:true,sdf:paw(28.6,0),mat:()=>P('paw'),contour:(x,y)=>y>39.2+by?pawLine():false});
  const T2=(x,y)=>sdCap(x,y,31,38.8+by,37.2,40.8,4,2.6),F2=(x,y)=>sdEll(x,y,40.4,41.7,3,2);
  parts.push({z:1.45,R:2.8,ground:false,cast:false,shade:false,sdf:(x,y)=>Math.max(smin(T2(x,y),F2(x,y),1),y-43.8),mat:(x,y)=>F2(x,y)<.3?P('paw'):P('limb'),contour:(x,y)=>x>33&&y>37.6?(F2(x,y)<.3?pawLine():null):false});
  // ขาสามท่อนแบบขาแมวจริง: ต้นขาหนาที่สะโพก → แข้งเรียวลง → เท้าเล็ก (ขาแท่งเท่ากันดูแปลก)
  const kx=lx+3.6,ky=ly+9,Th=(x,y)=>sdCap(x,y,18.4,37.4+by,kx,ky,5,3.3),Sh=(x,y)=>sdCap(x,y,kx,ky,lx+.2,ly+2.2,2.6,1.7),Ft=(x,y)=>sdEll(x,y,lx,ly,2.5,2.8);
  parts.push({z:2.6,R:3,ground:false,cast:false,shade:false,sdf:(x,y)=>smin(smin(Th(x,y),Sh(x,y),1.2),Ft(x,y),1),
   mat:(x,y)=>{if(Ft(x,y)<.3)return P('paw');if(Th(x,y)<-.6&&y>ky+1.4){const d=Math.hypot(x-17,y-34-by);return P('fur',d>1.6&&fr(d/2.4)<.38)}return P('limb')},
   contour:(x,y)=>y>36+by?false:(darkRamp(P('limb'))?RAMP[P('limb')][0]:SOFT)}, // เส้นขอบเข้มตรงที่ขาทับหัว ให้แยกจากหัวชัด
   {z:2.65,R:1,ground:false,cast:false,contour:false,sdf:(x,y)=>sdEll(x,y,lx,ly+.9,1.5,1.2),mat:()=>P('inner')})}
 else if(legs==='groom'){const[gx,gy]=o.paw;parts.push({z:1.5,R:2.9,ground:false,skipUp:true,sdf:paw(21,0),mat:()=>P('paw'),contour:(x,y)=>y>39.2+by?pawLine():false}); // ขาหน้าอีกข้างยังนั่ง
  const A=(x,y)=>sdCap(x,y,28.6,36.6+by,gx+.4,gy+1.8,2.8,2.5),Pw=(x,y)=>sdEll(x,y,gx,gy,3,2.8);
  parts.push({z:2.55,R:2.7,ground:false,cast:false,shade:false,sdf:(x,y)=>smin(A(x,y),Pw(x,y),1.4),mat:(x,y)=>Pw(x,y)<.4?P('paw'):P('limb'),contour:(x,y)=>y>34.4+by?false:(Pw(x,y)<.4?edge('paw'):edge('limb'))});
  if(o.pads)parts.push({z:2.6,R:1.2,ground:false,cast:false,contour:false,sdf:(x,y)=>sdEll(x,y,gx-1.1,gy+.5,1.2,.9),mat:()=>P('inner')})}
 else if(legs==='knead'){const[l0,l1]=o.lift; // นวด: อุ้งเท้าหน้ายกสลับซ้ายขวา (ยกข้างหนึ่ง อีกข้างกดลง)
  parts.push({z:1.5,R:2.9,ground:false,skipUp:true,sdf:paw(21,l0),mat:()=>P('paw'),contour:(x,y)=>y>39.2+by-l0?pawLine():false},{z:1.55,R:2.9,ground:false,skipUp:true,sdf:paw(27,l1),mat:()=>P('paw'),contour:(x,y)=>y>39.2+by-l1?pawLine():false})}
 else if(legs==='sit'){parts.push({z:1.5,R:2.9,ground:false,skipUp:true,sdf:paw(21,0),mat:()=>P('paw'),contour:(x,y)=>y>39.2+by?pawLine():false},{z:1.55,R:2.9,ground:false,skipUp:true,sdf:paw(27,lift),mat:()=>P('paw'),contour:(x,y)=>y>39.2+by-lift?pawLine():false})}
 else{parts.push({z:1.5,R:2,ground:false,sdf:(x,y)=>Math.min(sdEll(x,y,18,41.9+by,3.1,2.2),sdEll(x,y,30,41.9+by,3.1,2.2)),mat:()=>P('paw'),contour:null})}
 if(legs==='cover'){const arm=sx=>{const bx=24+sx*4.8,px=24+sx*3.1,A=(x,y)=>sdCap(x,y,bx,36.4+by,px+sx*.2,31.8+by,2.8,2.6),Pw=(x,y)=>sdEll(x,y,px,30.2+by,3,2.8);
   return{z:sx>0?2.55:2.5,R:2.7,ground:false,cast:false,shade:false,sdf:(x,y)=>smin(A(x,y),Pw(x,y),1.4),mat:(x,y)=>Pw(x,y)<.4?P('paw'):P('limb'),
    contour:(x,y)=>y>34.4+by?false:(Pw(x,y)<.4?edge('paw'):edge('limb'))}};
  parts.push(arm(-1),arm(1))}
 if(legs==='book'){parts.push({z:2.6,R:3,ground:false,contour:INK,sdf:(x,y)=>sdBox(x,y,24,37.2+by,9.4,4.2),mat:(x,y)=>y>39.6+by?'rice':'book'},{z:2.7,R:2,ground:false,contour:null,sdf:(x,y)=>Math.min(sdEll(x,y,15.6,37.2+by,2.8,2.7),sdEll(x,y,32.4,37.2+by,2.8,2.7)),mat:()=>P('paw')})}
 if(legs==='hold'){const oy=by+(o.bite||0)*0;parts.push({z:2.6,R:3.5,ground:false,contour:INK,sdf:(x,y)=>Math.max(sdTri(x,y,[24,28.6+oy],[18.2,37.4+oy],[29.8,37.4+oy])-1.2,-sdEll(x,y,28.4,30,2.4,2.4)),mat:(x,y)=>y>34.4+oy?'nori':'rice'},
  {z:2.7,R:2,ground:false,contour:null,sdf:(x,y)=>Math.min(sdEll(x,y,18.2,35.6+oy,2.8,2.7),sdEll(x,y,29.8,35.6+oy,2.8,2.7)),mat:()=>P('paw')})}
 const fl=IDLE==='flick'&&o.tail?o.tail.length:0; // สะบัดหาง: ขยับสองจุดปลายหางออกด้านนอก
 if(o.tail)parts.push(tail(o.tail.map((p,i)=>[p[0]+(i>=fl-2&&fl?(i===fl-1?2.8:1.3):0),p[1]+by-(i===fl-1&&fl?1.6:0)]),o.tr0||2.1,o.tr1||1.15,o.tailFront?3:-.5,{tip:.8}));
 const a=[],f=[];(o.face||(()=>{}))(f,hx,hyF);
 if(IDLE==='blink'){ // กะพริบตา: แทนตาเม็ดถั่วแต่ละข้างด้วยเส้น 4 พิกเซลที่แถวล่างของตา
  const eyes=[[],[]];f.forEach(p=>{if(p[2]===IRIS)eyes[p[0]<hx?0:1].push(p)});
  const hi=new Set(eyes.flat().map(p=>Math.round(p[0])+','+Math.round(p[1])));
  for(let i=f.length-1;i>=0;i--){const p=f[i];if(p[2]===IRIS||(p[2]==='#ffffff'&&hi.has(Math.round(p[0])+','+Math.round(p[1]))))f.splice(i,1)}
  eyes.forEach(e=>{if(!e.length)return;const xs=e.map(p=>p[0]),ys=e.map(p=>p[1]),y=Math.max(...ys)-.6,x0=Math.min(...xs)-1;put(f,x0,y,[[0,0],[1,0],[2,0],[3,0]],EYE)})}
 f.forEach(([x,y,c])=>{const s=Math.sin(th),cc=Math.cos(th),X=x+.5-hx,Y=y+.5-hyF;a.push([hx+X*cc-Y*s-.5,hyF+X*s+Y*cc-.5,c])});
 (o.fx||(()=>{}))(a,by);
 {const sy=hy+10.4,sb=32.9+by+sq*.8,nA=[hx-8.6,sy-.4],nB=[hx+8.6,sy-.4];parts.push(...accWear(acc,{H:{T:(x,y)=>{const[u,v]=R(x,y);return[u-hx,v-hy]},sc:1,eyes:o.eyes},N:{a:nA,b:nB},B:{S:body.sdf,top:sb-1.4,bot:39.6+by,cx:24,view:'front',a:nA,b:nB,pack:[24,sb+1.4,29,10]}}))} // เสื้อกับกระเป๋ายึดกับตัว (sb) ไม่เลื่อนตามหัวที่ก้ม/สัปหงก
 const lifted=Math.max(0,-by);return{parts,decals:a,shadow:[24,44.4,15-lifted*1.1,2.4-lifted*.15],ground:lifted?0:44}}
// ท่าถูกหิ้วหนังคอ: จุดจับที่หนังคอหลัง (HANG_X, HANG_Y) เยื้องขวาของหัว
// คงสัดส่วนแมวในแอป: หัวเท่าท่านั่ง · ลำตัวกลมกว้างเกือบเท่าท่านั่ง หย่อนลงเล็กน้อยตามน้ำหนัก · แขนสั้นห้อยหน้าอก ข้อมืองอ · ขาหลังเป็นตอสั้นใต้สะโพกกลม · หางโค้งออกด้านหลัง
// หัวยื่นไปทางซ้าย ลำตัวอยู่ใต้จุดจับ (จุดศูนย์ถ่วงรวมหัวหนักอยู่ใต้จุดจับ)
// sw = มุมแกว่งลำตัว (เรเดียน บวก = ตัวไปทางขวา) หมุนเฉพาะลำตัวรอบจุดจับ · หัวตั้งตรง · ขาและหางห้อยดิ่งจากจุดต่อ
// sp = กางขาเตรียมลงพื้นตอนตก 0–1 · fold = เริ่มยก เท้ายังแตะพื้น 0–1: ท้องและขาขึ้นไปชิดตัว (เท้าสูงขึ้นราว 8 px)
// kick = ดิ้น (ร่าง 1): 1 = ขาหลังซ้ายถีบขึ้นกับแขนขวาตะกุย · 2 = สลับข้าง
const HANG_X=27,HANG_Y=20;
function hangCat(o={}){const kk=o.kick||0,sp=o.sp||0,sw=o.sw||0,fd=o.fold||0,c=Math.cos(sw),s=-Math.sin(sw),b=sitCat({...o,hxo:-2.5,hy:-5.5,legs:'none',tail:null}),keep=b.parts.filter((q,i)=>i>=3&&q.z!==1.5&&!q.wb);
 const W=(x,y)=>{const dx=x-HANG_X,dy=y-HANG_Y;return[HANG_X+dx*c-dy*s,HANG_Y+dx*s+dy*c]},L=(x,y)=>{const dx=x-HANG_X,dy=y-HANG_Y;return[HANG_X+dx*c+dy*s,HANG_Y-dx*s+dy*c]}; // W = จุดบนตัว → ภาพ · L = ภาพ → จุดบนตัว
 const line=sl=>{const a=P(sl),q=P('fur');if(darkRamp(a)&&darkRamp(q))return RAMP[a][0];return lumHex(RAMP[a][4])<lumHex(RAMP[q][4])?RAMP[a][4]:RAMP[q][4]}; // สีเส้นขอบขาแบบเดียวกับอุ้งเท้าท่านั่ง
 const by=-7.5*fd,st=(x,y)=>Math.abs(x-26.6)>5.2&&fr(y/2.7+.2)<.36; // ลายขวางด้านข้างตัวเหมือนท่านั่ง
 const tor=(x,y)=>smin(sdEll(x,y,27,29.6,9.4,6.6),sdEll(x,y,26.6,34.8+by,10.8,7+by*.12),3.4); // กลมแบบโมจิ: บนรับหัว ล่างท้องหย่อน
 const on=f=>(x,y)=>f(...L(x,y));
 const body={z:0,R:9,sdf:on(tor),mat:on((x,y)=>sdEll(x,y,32.4,31.4,4.4,4.2)<0?P('patch',st(x,y)):P('fur',st(x,y)))}; // แต้มลายตำแหน่งเดียวกับท่านั่ง
 const chest={z:1.2,R:5,ground:false,contour:false,sdf:on((x,y)=>Math.max(sdEll(x,y,23.6,31.6+by*.6,5.4,5.6),tor(x,y)+.6)),mat:()=>P('under')}; // แผงอกใต้คาง โผล่ระหว่างแขนสองข้างเหมือนท่านั่ง
 const hy0=38.6+by,ham=hx=>({z:1,R:5,ground:false,sdf:on((x,y)=>Math.max(sdEll(x,y,hx,hy0,4.8,4.4),tor(x,y)+.2)),mat:on((x,y)=>{const d=Math.hypot((x-hx)/1.1,y-hy0);return P('fur',d>1.5&&fr(d/2.4)<.36)})});
 const leg=(pts,r0,r1,pw,pz,cy,po)=>{const[x0,y0]=pts[0],[x1,y1]=pts[1],[px,py,prx,pry]=pw,A=(x,y)=>sdCap(x,y,x0,y0,x1,y1,r0,r1),Pw=(x,y)=>sdEll(x,y,px,py,prx,pry),c0=y0+cy;
  return{z:pz,R:2.6,ground:false,cast:false,shade:false,sdf:(x,y)=>smin(A(x,y),Pw(x,y),1.1),mat:(x,y)=>Pw(x,y)<.3?P('paw'):P('limb'),contour:(x,y)=>po?(y>py-.4?line('paw'):false):y<c0?false:line(Pw(x,y)<.3?'paw':'limb')}}; // po = เส้นขอบเฉพาะใต้อุ้งเท้า (แขนกลืนกับตัวเหมือนขาหน้าท่านั่ง)
 // แขน: สั้น ห้อยตรงจากหัวไหล่สองข้างของแผงอก อุ้งเท้ากลมห้อยปลายแขน · ตอนตกเหยียดลงหาพื้นอีกนิด
 const arm=(bx,bY,u=0,ox=0)=>{const[xa,y0]=W(bx,bY+by*.5),x0=xa+ox*u,y1=y0+4.2+sp*.8-1.8*u;const q=leg([[x0,y0],[x0,y1]],2.7,2.4,[x0,y1+1.4,2.8,2.1],1.6,0,1);q.mat=()=>P('paw');return q}; // ทั้งแขนใช้สีขาหน้าแบบท่านั่ง (ถุงเท้าขาว · แต้มสีเข้มของวิเชียรมาศ)
 // ขาหลัง: ตอสั้นห้อยจากสะโพก เท้ากลม · ตอนตกกางออก · ตอนแกว่ง ข้างที่ต่ำลงงอขาขึ้นเท่าระยะที่สะโพกต่ำลง (ปลายเท้าไม่ต่ำกว่าท่านิ่ง) เท้าจึงไม่ล้นกรอบ 48 px
 const hind=(bx,dx,u=0)=>{const[x0,yw]=W(bx,40.2+by),y0=Math.min(yw,40.2+by),x1=x0+dx,y1=y0+2.8*(1-fd*.6)-2.2*u;return leg([[x0,y0],[x1,y1]],2.8,2.4,[x1,y1+1.2,2.7,1.9],1.3,1.2)};
 const u1=kk===1?1:0,u2=kk===2?1:0,legs=[arm(18.8,28.8,u2,-.8),arm(28.4,29.2,u1,.8),hind(19.8,-.9-1.4*sp-1.6*u1,u1),hind(32,.4+1.4*sp+1.6*u2,u2)];
 // หาง: ห้อยจากโคนด้านหลังขวา โค้งออกแล้วลง ปลายกลมอยู่ในกรอบ 48 px
 const[tx,tw]=W(35.4,35.8+by),ty=Math.min(tw,35.8+by),tl=tail([[tx,ty],[tx+2.8,ty+2.2],[tx+4.4,ty+5.4],[tx+4.7,ty+7.8],[tx+3.8,ty+9.1]],1.9,1.2,-.5,{tip:.78}); // โค้งออกกว้างแล้วห้อยลง ปลายงอเข้า
 const none={z:-9,R:0,ground:false,cast:false,contour:false,sdf:()=>1e9,mat:()=>P('fur')},nA=[13,27],nB=[30.2,27]; // เสื้อของท่าห้อยใช้ทรงตัวที่ห้อย (ของหัวและคอมาจากท่านั่ง)
 const wear=accWear(o.acc||ACC,{B:{S:on(tor),top:25.6,bot:38.6+by,cx:23.8,view:'front',a:nA,b:nB,pack:[27,29,30,12]}});
 return{parts:[body,chest,keep[0],none,ham(20.4),ham(32),...legs,tl,...keep.slice(1),...wear],decals:b.decals,shadow:null,ground:0}}
// mood = หน้าระหว่างถูกหิ้วตามร่าง · 0 = หน้าเดิม (ใช้ในภาพพรีวิว) · 1 หูลู่มาก ตาหยี > < ปากอ้า · 2 หูเอน ตาเปิดมองรอบ · 3 หูตั้ง ตาหลับสบาย ‿ ‿
const HANGF=[{ear:.22,f:(a,hx,hy)=>{bean(a,hx-6.4,hy+.4,4);bean(a,hx+4.6,hy+.4,4);mouth(a,hx-2,hy+4.6)}},
 {ear:.95,f:(a,hx,hy)=>{put(a,hx-6.9,hy+.8,[[0,0],[1,0],[2,1],[1,2],[0,2]],EYE);put(a,hx+3.1,hy+.8,[[3,0],[2,0],[1,1],[2,2],[3,2]],EYE);a.push([hx,hy+3.6,NOSE]);put(a,hx-.6,hy+4.8,[[0,0],[1,0],[0,1],[1,1]],EYE)}},
 {ear:.6,f:(a,hx,hy)=>{bean(a,hx-6.4,hy+.4,4,true);bean(a,hx+4.6,hy+.4,4,true);a.push([hx,hy+3.6,NOSE]);put(a,hx-.4,hy+4.8,[[0,0],[1,0]],EYE)}},
 {ear:.22,f:(a,hx,hy)=>{eyeClosed(a,hx-7.4,hy+1.6);eyeClosed(a,hx+3.6,hy+1.6);mouth(a,hx-2,hy+4.6)}}];
POSES.hang=(f,sw=0,fold=0,mood=0,kick=0)=>{const M=HANGF[mood]||HANGF[0];return hangCat({ear:M.ear,sw,fold,kick,sp:[0,1][f]||0,face:(a,hx,hy)=>{M.f(a,hx,hy);blush(a,hx-11,hy+3.4);blush(a,hx+8,hy+3.4)}})}; // หน้าตามตำแหน่งหัว (หัวเยื้องซ้าย)
// ลงพื้นหลังตก: ย่อตัวรับแรง (เฟรม 0 ย่อมาก · 1 คืนตัว) แล้วนั่ง
POSES.land=f=>sitCat({sq:[.7,.3][f],ear:.5,tail:[[33,40.6],[40,42],[44,38],[44.6,33]],face:(a,hx,hy)=>{bean(a,17.6,hy+.4,4);bean(a,28.6,hy+.4,4);mouth(a,22,hy+4.6);blush(a,13,hy+3.4);blush(a,32,hy+3.4)}});
Object.assign(POSES,{
 // นั่ง (ค่าเริ่มต้น): ใช้ sitCat ร่วมกับท่าอื่น หางแกว่งช้าๆ การกะพริบ หูกระดิก สะบัดหาง มาจากท่าย่อยแบบสุ่ม (IDLE)
 sit(f){const w=(A,l)=>A*Math.sin(2*Math.PI*(f/8-l)); // 8 เฟรม: หางแกว่งเป็นคลื่นช้าๆ ปลายหางม้วนเข้าออกตามหลังโคน
  return sitCat({tail:[[33,40.6],[40,42],[43.6+w(.25,0),37.4],[43.2+w(.7,.1),31+w(.25,.12)],[40.6+w(1.5,.22),28.6+w(.6,.3)]],
  face:(a,hx,hy)=>{bean(a,17.6,hy+.4,4);bean(a,28.6,hy+.4,4)
   mouth(a,22,hy+4.6);blush(a,13,hy+3.4);blush(a,32,hy+3.4)}})},
 // คิด: เอียงหัวนิดๆ ตามองขึ้นขวา จุดความคิดโผล่ทีละจุด (ระหว่างรอคำตอบควิซ)
 think(f){const n=[1,2,3,3][f];return sitCat({tilt:.1,earL:0,earR:.12,eyes:[[-5,1],[6,1]],
  tail:[[33,40.6],[39,41.6],[42,36.6],[41.4+(f%2)*.4,31.4]],
  face:(a,hx,hy)=>{bean(a,19,hy-1,4,true);bean(a,30,hy-1,4,true);a.push([24,hy+3.6,NOSE]);put(a,23.6,hy+4.8,[[0,0],[1,0]],EYE);blush(a,12.6,hy+3.6);blush(a,32.4,hy+3.6)},
  fx:(a)=>{for(let i=0;i<n;i++)put(a,[40,42.6,44.6][i],[15,11.4,7.6][i],[[1,0],[0,1],[1,1],[2,1],[1,2]],i===2&&f===3?GOLD:FX)}})}, // จุดความคิดทรงกลม 3×3
 // อ่านหนังสือ: ถือหนังสือสองมือ ตามองลงไล่จากซ้ายไปขวา กะพริบที่เฟรม 3 (เปิดบทเรียน)
 read(f){const ex=[0,.8,1.6,.8][f],b=f%2;return sitCat({hy:.4,legs:'book',
  tail:[[33,40.8],[39,42],[42.6,38.4],[42.4,33.6],[40.4+b*.6,31.6]],
  face:(a,hx,hy)=>{if(f===3){eyeSleepy(a,17.6,hy+1.8);eyeSleepy(a,28.6,hy+1.8)}else{bean(a,17.6+ex,hy+1.6,3);bean(a,28.6+ex,hy+1.6,3)}
   a.push([24,hy+3.8,NOSE]);put(a,23.2,hy+5,[[0,0],[1,0],[2,0]],EYE);blush(a,12.6,hy+3.8);blush(a,32.4,hy+3.8)},
  fx:(a,by)=>{put(a,20,35.2+by,[[0,0],[1,0],[2,0],[3,0],[4,0]],'#e9f6f4');put(a,20,37.2+by,[[0,0],[1,0],[2,0]],'#e9f6f4');if(f===2)put(a,34,34,[[0,0],[1,0],[0,1],[1,1]],FX)}})},
 // ดีใจ: กระโดดเบาๆ หางตั้งตรงปลายงอแกว่ง ตา > < ปากอ้า
 happy(f){const dy=[0,-1.5,-2.6,-1.2][f],sw=[0,1.2,2,1.2][f];return sitCat({dy,ear:-.08,
  tail:[[33,40.6],[38.6,41],[41.6,34.6],[42+sw*.5,27.2],[39.8+sw,24.4]],
  face:(a,hx,hy)=>{chevL(a,16,hy-.4);chevR(a,29,hy-.4);a.push([24,hy+3.6,NOSE]);openMouth(a,22,hy+4.6);blush(a,12.6,hy+3.8);blush(a,32.4,hy+3.8)},
  fx:(a,by)=>{(f%2?[[8,15],[40,11]]:[[6,11],[42,15]]).forEach(([x,y])=>sparkle(a,x,y+by*.5))}})},
 // เสียใจ: หูลู่ หัวก้ม หางแบนราบกับพื้น น้ำตาไหล คิ้วตก
 sad(f){const hy=1.2+(f===2?.6:0);return sitCat({hy,ear:1,eyes:[[-5.5,-5.4],[5.5,-5.4]], // eyes = ที่วางเลนส์แว่น: ท่าเศร้าดันแว่นขึ้นหน้าผากเหมือนยกแว่นเช็ดน้ำตา คิ้วตกไม่ทับกรอบ
  tail:[[33,41],[38.6,43.4],[43.6,43.8],[46.2,43.2-(f%2)*.5]],
  face:(a,hx,hy)=>{bean(a,18,hy+1.4,3);bean(a,29,hy+1.4,3);put(a,17,hy-.6,[[0,0],[1,-1]],EYE);put(a,30,hy-1.6,[[0,0],[1,1]],EYE);
   a.push([24,hy+4.4,NOSE]);put(a,23,hy+5.6,[[0,1],[1,0],[2,0],[3,1]],EYE);blush(a,12.8,hy+4);blush(a,32.2,hy+4);
   const t=f%4;a.push([18,hy+4.6+t,TEAR]);if(t>0)a.push([18,hy+3.6+t,TEAR]);if(f%2)a.push([30,hy+4.4,TEAR])}})},
 // กินข้าวปั้น: สองมือถือข้าวปั้น (โดนกัดไปคำหนึ่ง) เคี้ยวแก้มตุ่ย ตาปิดอร่อย
 eat(f){const chew=f%2;return sitCat({hy:chew*.6,legs:'hold',
  tail:[[33,40.8],[39,42],[42.6,38.4],[42.4,33.6],[40.4+chew*.6,31.6]],
  face:(a,hx,hy)=>{eyeHappy(a,16.6,hy+1.2);eyeHappy(a,28.6,hy+1.2);a.push([24,hy+3.6,NOSE]);
   if(chew)put(a,22.6,hy+4.8,[[0,0],[1,0],[2,0]],EYE);else mouth(a,22,hy+4.8);
   if(chew){put(a,11.6,hy+3.4,[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]],BLUSH);put(a,32.4,hy+3.4,[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]],BLUSH)}else{blush(a,12.6,hy+3.8);blush(a,32.4,hy+3.8)}},
  fx:(a)=>{if(f===1||f===2)heart(a,38+(f===2?1:0),10-f,0)}})},
 // เขินอาย: อุ้งเท้าสองข้างปิดปาก แก้มแดงมีขีด /// ตาเหลือบหลบ หางม้วนพันเท้า เหงื่อตก (ไม่วาดปาก เพราะถูกอุ้งเท้าบัง)
 shy(f){const d=f%2;return sitCat({hy:.6,ear:.08,legs:'cover',tailFront:true,
  tail:[[34,41],[38.4,43.2],[33,45],[25,45.2],[19.6+d*.6,44.2]],tr1:1.2,
  face:(a,hx,hy)=>{bean(a,19,hy+1.4,3);bean(a,30,hy+1.4,3);a.push([24,hy+3.8,NOSE]);
   put(a,13,hy+3.2,[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]],BLUSH);put(a,31,hy+3.2,[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]],BLUSH);
   [[13,hy+4.2],[14,hy+3.2],[15,hy+4.2],[16,hy+3.2]].forEach(([x,y])=>a.push([x,y,SHY]));[[31,hy+4.2],[32,hy+3.2],[33,hy+4.2],[34,hy+3.2]].forEach(([x,y])=>a.push([x,y,SHY]))},
  fx:(a)=>{put(a,10,13+d,[[1,0],[0,1],[1,1],[2,1],[1,2]],TEAR)}})},
 // สงสัย: เอียงหัว หูข้างหนึ่งเอน ยกเท้าหน้าแตะ หางเป็นรูป ?
 curious(f){const t=[.18,.24,.24,.18][f],bob=f===1||f===2?-1:0;return sitCat({tilt:t,earL:0,earR:.32,
  tail:[[33,40.6],[39,41],[41.8,35.4],[41.4,29.2],[38.4,26.8],[36.2,28.4]],tr1:1.2,
  face:(a,hx,hy)=>{bean(a,18,hy-.2,4,true);bean(a,29,hy-.2,4,true);a.push([24,hy+3.6,NOSE]);put(a,23.6,hy+4.8,[[0,0],[1,0]],EYE);blush(a,12.6,hy+3.6);blush(a,32.4,hy+3.6)},
  fx:(a)=>{put(a,38,4+bob,[[1,0],[2,0],[0,1],[3,1],[3,2],[2,3],[2,5]],GOLD)}})},
 // มองนก (ห้อง): เงยหน้ามองหน้าต่างขวาบน ตาเม็ดถั่วเหลือบขึ้น หูตั้งไปหน้า ปากสั่นแกะๆ (เปิดปิดเล็กๆ) (chattering ตอนเห็นเหยื่อที่เอื้อมไม่ถึง) ปลายหางกระตุก
 birdwatch(f){const ch=f%2,tw=[0,1,0,-1][f];return sitCat({hy:-2.2,ear:-.15,eyes:[[-5,1],[6,1]],
  tail:[[33,40.6],[39.4,42.2],[44.2,41.6],[47.2+tw*.4,39.6-tw*1.2]],
  face:(a,hx,hy)=>{bean(a,19,hy-1.2,4,true);bean(a,30,hy-1.2,4,true);a.push([24,hy+3.6,NOSE]); // ตาเม็ดถั่วแบบท่าอื่น เหลือบมองขึ้นขวา (ตากลมโตดูแปลก)
   if(ch)put(a,23,hy+4.8,[[0,0],[1,0],[2,0],[1,1]],EYE);else put(a,23.6,hy+4.8,[[0,0],[1,0]],EYE);blush(a,12.6,hy+3.6);blush(a,32.4,hy+3.6)}})},
 // สะดุ้ง (สถานี ตอนรถไฟผ่าน): กระโดดตัวลอย หูลู่ ตาโตกลม ปากอ้านิด หางพองตั้งเป็นแปรง มี ! → ลงมาย่อตัวนิ่ง 1 วิ → หูค่อยกลับ หางยุบ
 startle(f){const S=[{dy:-2.8,ear:.75,puff:1},{dy:.4,sq:.35,ear:.75,puff:1},{dy:.4,sq:.35,ear:.7,puff:.9},{dy:0,ear:.3,puff:.4}][f];return sitCat({dy:S.dy,sq:S.sq||0,ear:S.ear,
  tail:[[33,40.6],[38.4,40.4],[40.6,34.4],[41+S.puff*.4,27.6],[40.2+S.puff*.4,22.6+(1-S.puff)*3]],tr0:2.1+S.puff*1.3,tr1:1.15+S.puff*1.5,
  face:(a,hx,hy)=>{if(f<3){[[17.4,hy-.6],[28.4,hy-.6]].forEach(([x,y])=>{put(a,x,y,[[1,0],[2,0],[0,1],[3,1],[0,2],[3,2],[1,3],[2,3]],EYE);put(a,x+1,y+1,[[0,0],[1,0],[0,1],[1,1]],IRIS)});
    a.push([24,hy+3.6,NOSE]);put(a,23.4,hy+4.8,[[0,0],[1,0],[0,1],[1,1]],EYE)}else{bean(a,18,hy+.2,4,true);bean(a,29,hy+.2,4,true);a.push([24,hy+3.6,NOSE]);put(a,23.6,hy+4.8,[[0,0],[1,0]],EYE)}
   blush(a,12.6,hy+3.6);blush(a,32.4,hy+3.6)},
  fx:(a,by)=>{if(f<2){put(a,38,6+by,[[0,0],[0,1],[0,2],[0,4]],GOLD);put(a,39,6+by,[[0,0],[0,1],[0,2],[0,4]],GOLD)}if(f===0)[[8,14],[6,18],[40,14],[42,18]].forEach(([x,y],i)=>put(a,x,y+by,i%2?[[0,0],[1,0]]:[[0,0],[1,1]],FX))}})}, // เส้นสะดุ้งรอบหัว
});
// นอนอาบแดด (ห้อง): หมอบตะแคง ตัวกลมนุ่มไปทางซ้าย หัวตั้งตรงหันมาหาผู้ชม หลับตาเป็นขีด - - ระดับเดียวกัน อิ่มแดด
// ขาหน้าเหยียดไปข้างหน้าวางซ้อนกันบนพื้น ขาหลังพับใต้สะโพก หางโอบเลียบพื้นด้านหน้า หายใจช้า
POSES.bask=f=>{const br=[0,.4,.7,.4][f],a=[],fl=IDLE==='flick'?1:0;
 // ตัวทรงถั่วกลมนุ่ม ไม่มีแถบลาย (ตัวยาวและแถบลายดูแปลก)
 const bodyS=(x,y)=>Math.max(smin(sdEll(x,y,20.8,37.2-br*.2,11.6,6.6+br*.3),sdEll(x,y,28.4,35.4,6.4,6.4),3.4),y-43.4);
 const body={z:0,R:9,sdf:bodyS,mat:(x,y)=>{if(sdEll(x,y,29.6,40.8,4.6,2.4)<0)return P('under');return sdEll(x,y,17,33.2,5.2,3)<0?P('patch'):P('fur')}};
 const hip={z:.5,R:5,ground:false,contour:null,cIdx:3,sdf:(x,y)=>Math.max(sdEll(x,y,13,37.6,5.8,5.2),bodyS(x,y)+.3),mat:(x,y)=>{const d=Math.hypot((x-13)/1.15,y-37.6);return P('fur',d>1.6&&fr(d/2.4)<.36)}};
 const hpaw={z:.6,R:2,ground:false,contour:null,sdf:(x,y)=>Math.max(sdEll(x,y,18,42.4,2.6,1.6),y-43.6),mat:()=>P('paw')};
 // ขาหน้าเรียวสั้น ปลายอุ้งเท้ากลมวางซ้อนกัน
 const leg=(x0,y0,px,py,z,dim)=>({z,R:2,dim,ground:false,cast:false,shade:false,contour:null,sdf:(x,y)=>Math.max(smin(sdCap(x,y,x0,y0,px-1.2,py,1.9,1.6),sdEll(x,y,px,py,2.5,1.8),1),y-43.6),mat:(x,y)=>sdEll(x,y,px,py,2.5,1.8)<.3?P('paw'):P('limb')});
 const H=tiltHead(33,27.6,0,.88); // หัวตั้งตรง ตาสองข้างระดับเดียวกัน · x 33 ให้ขอบหูเรียบ: ปลายหูไม่เป็นพิกเซลเดี่ยว และไม่มีจุดนูนตรงโคนหูซ้าย
 // หางออกจากโคนก้นด้านล่าง โค้งกว้างแนบสะโพกลงพื้น แล้ววางเลียบพื้นมาด้านหน้า เรียวลงถึงปลาย
 const tl=tail([[9.6,40.8],[7,41.9],[5.8,43.4],[7.8,44.3],[12.6,44.2],[17.6,44.2],[21.6+fl*.6,43.6-fl*1.4]],1.6,.85,3,{tip:.78,base:.12});
 const A=H.A;put(a,...A(-8.6,1),[[0,0],[1,0],[2,0],[3,0]],EYE);put(a,...A(3.8,1),[[0,0],[1,0],[2,0],[3,0]],EYE); // หลับตาเป็นขีด - -
 {const[nx,ny]=A(-.2,3.6);a.push([nx,ny,NOSE])}put(a,...A(-1,4.8),[[0,0],[1,0]],EYE);blush(a,...A(-11.6,3.2));blush(a,...A(8.6,3.2));
 const parts=[leg(30.6,40.4,39.4,42.2,-.4,1),body,hip,hpaw,leg(28.6,41,35.8,42.6,1.6,0),H.head,tl];
 if(AH(ACC,'scarf'))parts.push({z:1.9,R:2.4,ground:false,sdf:(x,y)=>sdCap(x,y,27.2,34.8,36,36.2,2.4,2.4),ramp:'scarf',contour:RAMP.scarf[4]});
 if(omaK(ACC))parts.push(...omaP(27.2,34.8,36,36.2,omaK(ACC)));
 if(AH(ACC,'bow'))parts.push(H.bow());
 parts.push(...accWear(ACC,{H:{T:(x,y)=>{const[u,v]=H.T(x,y);return[u-33,v-27.6]},sc:.88},N:{a:[27.2,34.8],b:[36,36.2],short:1},
  B:{S:bodyS,top:0,bot:41.6,cx:22,view:'lie',pack:[17.6,31.2,9,6],cape:[[11.6,32.4],[26,30.8],[30,36.4],[10.4,38]]}}));
 return{parts,decals:a,shadow:[24,44,18,2.2],ground:43}};
// ---------- ท่ามุมข้าง: เดิน / ยืน ----------
// วาดในพิกัด "หันขวา" ชุดเดียว แล้วกลับรูปทรงเมื่อหันซ้าย แต่ "ช่องลายขน" เลือกตามข้างจริงของร่างกาย ลายที่ไม่สมมาตรจึงไม่สลับข้าง
// ในท่าหันหน้าตรง ช่อง earR/patch (ขวาจอ) คือข้างซ้ายของแมว ดังนั้น
//   หันขวา → ผู้ชมเห็นข้างขวาของแมว: หูใกล้ = earL แต้มใกล้ = patchL ส่วน earR/โบว์ อยู่หูฝั่งไกล
//   หันซ้าย → ผู้ชมเห็นข้างซ้ายของแมว: หูใกล้ = earR (แต้มส้มของลายครีม โบว์) แต้มใกล้ = patch
const flipPose=p=>({...p,parts:p.parts.map(q=>{const r={...q,sdf:(x,y)=>q.sdf(W-x,y)};if(q.mat)r.mat=(x,y)=>q.mat(W-x,y);if(typeof q.contour==='function')r.contour=(x,y)=>q.contour(W-x,y);return r}),
 decals:p.decals.map(([x,y,c])=>[W-1-Math.round(x),y,c]),shadow:p.shadow&&[W-p.shadow[0],...p.shadow.slice(1)]});
// ขาสั้นปลายกลม (ท่ายืน/เดินมุมข้างและสามส่วนสี่): โคนจมในตัว ปลายเป็นอุ้งเท้าทรงรีแตะเส้นพื้นพอดี ขาฝั่งไกลอยู่หลังตัวและเข้มลงหนึ่งขั้น
const pawLine=()=>{const a=P('paw'),b=P('fur');if(darkRamp(a)&&darkRamp(b))return RAMP[a][0];return lumHex(RAMP[a][4])<lumHex(RAMP[b][4])?RAMP[a][4]:RAMP[b][4]};
// ขาสั้นอวบปลายกลม: dx เลื่อนเท้าไปหน้า(+)/หลัง(-) · lift ยกเท้า · bend พับข้อเท้าไปด้านหลังจนเห็นอุ้งเท้าสีชมพู (0–1)
function sideLeg(sx,dx,lift,bend,z,dim,by=0,cy=by,ps=1,rp=0){ // ps = ขนาดอุ้งเท้า (ยืดตัว: ขาหน้าเรียวลง) · rp = ขาหลังตอนยืดตัว: อุ้งเท้ารีแบนกว้างกว่าข้อเท้านิดหน่อย มุมมน (มน ไม่กลม) ไม่เป็นแท่งตัดเหลี่ยม // cy = จุดเริ่มเส้นขอบ (ยืดตัว: ขาหลังยาวขึ้นแต่เส้นขอบเริ่มที่ใต้ท้องเท่าเดิม ไม่ลากขึ้นไปบนสะโพก)
 const th=bend*1.3,c=Math.cos(th),s=Math.sin(th),px=sx+dx+.5-bend*1.2,py=41.7-lift-bend*.5+rp*.4;
 const Pw=(x,y)=>{const X=x-px,Y=y-py;return[X*c+Y*s,-X*s+Y*c]},pawD=(x,y)=>{const[u,v]=Pw(x,y);return sdEll(u,v,0,0,3*ps+rp*.5,2.3*ps-rp*.4)};
 const L=(x,y)=>sdCap(x,y,sx,35.4+by,px+bend*.8,py-1.3*ps-rp*.3,2.7,2.4*ps-rp*.3);
 return{z,R:2.7,dim,ground:false,skipUp:true,shade:false,cast:false,sdf:(x,y)=>smin(L(x,y),pawD(x,y),1.1),
  mat:(x,y)=>pawD(x,y)<.35?(bend>.3&&Pw(x,y)[1]>.9?P('inner'):P('paw')):P('limb'),contour:(x,y)=>y>Math.min(38.6+cy,py-2.6)?pawLine():false}}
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
const mixHex=(a,b)=>'#'+[1,3,5].map(i=>Math.round((parseInt(a.slice(i,i+2),16)+parseInt(b.slice(i,i+2),16))/2).toString(16).padStart(2,'0')).join('');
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
 megane:H=>{const L=H.side?[[...(H.eyes?H.eyes[0]:[5.5,1.8]),3]]:(H.eyes||[[-5.5,2],[5.5,2]]).map(([x,y])=>[x,y,3.5]),[[lx,ly,r],[rx,ry]=[]]=L; // H.eyes = กลางตาของหน้าท่านั้น (ท่าโชว์พุงตาห่างกว่าท่านั่ง · ท่าเงยมองบน ก้มสัปหงก ยืดตัว ตา/ปากเลื่อนจากที่เดิม)
  const f=(u,v)=>Math.min(...L.map(([x,y,r])=>Math.abs(Math.hypot(u-x,v-y)-r)-.55),H.side?sdCap(u,v,lx-3.1,ly-.6,lx-9.5,ly-2.2,.45,.45):Math.min(sdCap(u,v,lx+r,(ly+ry)/2-.6,rx-r,(ly+ry)/2-.6,.45,.45),sdCap(u,v,lx-r,ly-.8,-12,ly-2,.45,.45),sdCap(u,v,rx+r,ry-.8,12,ry-2,.45,.45)));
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
 mant:B=>{const P=B.view==='front'?(()=>{const[a,b]=[B.a,B.b];const y1=Math.min(a[1]+13.6,B.bot+1.8);return[[a[0]-1,a[1]-.6],[b[0]+1,b[1]-.6],[b[0]+6,y1],[a[0]-6,y1]]})():B.cape;
  const cape=AP(B.view==='front'?-1.2:1.45,(x,y)=>sdPoly(x,y,P)-.4,'acred',{R:4,mat:x=>fr((x-B.cx)/4.4)<.16?'acredD':'acred'});
  if(B.view!=='front')return[cape];const[a,b]=[B.a,B.b],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  return[cape,AP(1.93,(x,y)=>sdCap(x,y,...a,...b,.6,.6),'acred',{R:1}),AP(1.97,(x,y)=>sdEll(x,y,m[0],m[1]+.4,1.6,1.4),'acgold',{R:1.4})]}};
function accWear(acc,{H,N,B}){const out=[];if(N)N.m=[(N.a[0]+N.b[0])/2,(N.a[1]+N.b[1])/2];
 for(const k of accL(acc)){if(H&&WEAR_HEAD[k])out.push(...WEAR_HEAD[k](H).map(q=>({...q,wh:1})));else if(N&&WEAR_NECK[k])out.push(...WEAR_NECK[k](N));else if(B&&WEAR_BODY[k])out.push(...WEAR_BODY[k](B).map(q=>({...q,wb:1})))}return out}
let SIDE_EAR='front'; // หูฝั่งไกลในท่าหันข้าง: front โผล่ด้านหน้า (ค่าเริ่มต้น) / back โผล่ด้านหลัง
// เดินแบบแมวจริง (4 จังหวะ ไม่ใช่ขาทแยงพร้อมกันแบบวิ่งเหยาะ): หลังใกล้ → หน้าใกล้ → หลังไกล → หน้าไกล ห่างกันหนึ่งในสี่รอบ
// แต่ละขาแตะพื้น 5 จาก 8 เฟรม เท้าที่แตะพื้นถอยหลังเฟรมละ WALK_STEP พิกเซล = ระยะที่ตัวเดินไป เท้าจึงไม่ไถล · ตอนยกเท้าพับข้อเท้าเห็นอุ้งเท้าชมพู
const WALK_N=8,WALK_D=.625,WALK_S=4.8,WALK_STEP=WALK_S/(WALK_D*WALK_N);
function walkLeg(ph,h){const p=fr(ph);if(p<WALK_D)return[WALK_S/2-WALK_S*p/WALK_D,0,0];const t=(p-WALK_D+.5/WALK_N)/(1-WALK_D),k=Math.sin(Math.PI*t);return[-WALK_S/2+WALK_S*t,k*h,k]}
// วิ่งดีด (ควบแบบแมว 6 เฟรม): ตัวหดรวบขา → เท้าหลังลง → ถีบ → ตัวยืดลอย → เท้าหน้าลง → ถีบหน้า · e = ตัวยืด(+)/หด(-), by = ลอยจากพื้น
// ขา: [dx, lift, bend] ของ หน้าใกล้ หน้าไกล หลังใกล้ หลังไกล
const RUN=[{e:-1.6,by:-2.2,L:[[-3,3.2,.9],[-2.2,3.6,.8],[3.4,2.6,.4],[2.6,2.8,.5]]},
 {e:-1.2,by:-1.2,L:[[-1.4,3.2,.6],[-.6,3.4,.5],[2.6,0,0],[1.6,.8,.2]],dust:1},
 {e:.4,by:-1.6,L:[[2.6,2.8,.2],[1.6,3,.3],[-1.6,0,0],[-.8,0,0]],dust:2,lines:1},
 {e:2,by:-3,L:[[4.4,3.4,0],[3.6,3.6,0],[-4.6,2.4,.7],[-3.8,2.8,.6]],lines:2},
 {e:1.2,by:-1.4,L:[[2.6,0,0],[3.4,.8,0],[-4,2.2,.8],[-3.2,2.6,.7]],lines:1},
 {e:-.4,by:-1.2,L:[[-1.6,0,0],[-.6,0,0],[0,3,.8],[.8,3.2,.7]]}],RUN_STEP=4.4;
function sideCat(o){
 const dir=o.dir,f=o.f,mode=o.mode||'stand',run=mode==='run',walk=mode==='walk',N=dir>0?'L':'R',F=dir>0?'R':'L',nP=dir>0?'patchL':'patch';
 const cr=o.cr||0,wig=o.wig||0,rch=o.reach||0,hs=o.hs||0,sn=o.sn||0; // hs = ยืดขาหลัง 0–1 (o.hl 0 ขาใกล้ 1 ขาไกล) · sn = ก้มดมพื้น 0–1 // cr = หมอบซุ่ม 0–1 (ตัวต่ำ ขาพับ หัวต่ำยื่นไปหน้า) · wig = ก้นส่ายก่อนกระโจน · reach = ขาหน้าเหยียดไปตะปบ
 const R=run?(o.R||RUN[f]):null,e=run?R.e:0,by=run?R.by:walk?[0,-.3,-.6,-.3,0,-.3,-.6,-.3][f]:cr*3.4;
 // bw = ยืดตัวโค้งคำนับ 0–1 (ท่ายืน): อกต่ำลงแนบพื้น ขาหน้าเหยียดไปข้างหน้า สะโพกยกขึ้น หัวต่ำลงเหนือขาหน้า หูเอนไปหลัง หางตั้ง · rb = สะโพกยก
 const bw=o.bow||0,rb=-bw*5-cr*1.4-wig*.9+hs*.6-sn*1.4,hd=bw*8.4+cr*1.6+rch*.4+sn*(9.4+(o.nb||0)*.5)+hs*1.2,sc=sn*2.4; // ดม: สะโพกยกนิด อกต่ำลง (ศอกงอ) หัวก้มต่ำกว่าไหล่ เส้นหลังลาดลงหาหัว · ก้นเป็นจุดสูงสุด ขาหลังยืดตรงยาว หลังลาดลงเป็นทางลาดถึงอก หัวต่ำระดับขาหน้า
 // หัวกลมโตเท่าท่าหันหน้า หูอยู่บนกลางหัว หูฝั่งไกลโผล่ด้านหน้าเล็กน้อย · ตอนเดินหัวนิ่ง (แมวจริงประคองหัวให้นิ่ง) ตอนวิ่งหูลู่ไปด้านหลัง
 const hx=33.4+e*.5-bw*.6+cr*2.4+sn*2.4+hs*1,hy=22.8+(run?by*.8:cr*3.4)+hd,hyF=23+Math.round((run?by*.8:cr*3.4)+hd),tw=IDLE==='twitch'+N?1:0,twF=IDLE==='twitch'+F?1:0,eb=run?.7:Math.max(tw,bw*1.1,hs*.8),back=SIDE_EAR==='back';
 const NE=[[hx-7,hy-5.6],[hx-3.6-eb*1.4,hy-15+eb*1.6],[hx+1.4,hy-9]],NI=[[hx-3.8,hy-7.6],[hx-3.4-eb*1.2,hy-12.4+eb*1.4],[hx+.2,hy-8.8]];
 const FE=back?[[hx-10.4,hy-3.6],[hx-9.4-twF*1.2,hy-13+twF*1.4],[hx-4.6,hy-8.6]]:[[hx-.4,hy-8.8],[hx+3.6-(run?.8:0)-bw*2+twF*1.2,hy-14.2+(run?.8:0)+bw*1.8+twF*1.4],[hx+6.6,hy-6.2]]; // ยืดตัว: หูลู่ไปด้านหลัง
 const bx=22.6-bw*5,brx=12.4+e*.6-bw*4.4,bry=7.2-e*.3-bw,cx=30.6+e*.5+cr*.8,hip=-e*.5+wig*.5; // ยืดตัว: ตัวส่วนหลังหดเหลือแค่ก้น
 const ccx=cx+bw*.6,ccy=32.4+by+bw*4.6+sc; // อก
 const bodyS=(x,y)=>Math.max(smin(smin(sdEll(x,y,bx,33.8+by+rb,brx,bry),sdEll(x,y,ccx,ccy,6.6,6.6-bw*1.4),3),sdCap(x,y,bx,33.8+by+rb,ccx,ccy,bw*5.6,bw*4.8),2),y-Math.min(42.6,41.6+by-Math.min(0,e)*.3)); // หมอบ: ท้องแตะพื้นแต่ไม่ล้นเส้นพื้น // ยืดตัว: แท่งเชื่อมก้นกับอกเป็นหลังลาด
 const flank=(x,y)=>sdEll(x,y,19+hip,30.4+by+rb,6,4.2)<0;
 const body={z:0,R:9,sdf:bodyS,mat:(x,y)=>{if(sdEll(x,y,24,40.6+by,10.5+e*.5,3.2)<0||sdEll(x,y,ccx+4.2,ccy+3,3.2,4.6-bw)<0)return P('under');
  const st=y<37.5+by&&x<cx+1.4&&fr(x/3.2+.15)<.34;return flank(x,y)?P(nP,st):P('fur',st)}};
 const haunch={z:1,R:5,ground:false,contour:false,sdf:(x,y)=>Math.max(sdEll(x,y,15.6+hip,35.4+by+rb,6.2,5.4),bodyS(x,y)+.5), // ไม่มีเส้นขอบรอบสะโพก (ดูเหมือนเอาขามาแปะ) ใช้แค่เงานูนให้เห็นต้นขา
  mat:(x,y)=>{const d=Math.hypot((x-15.6-hip)/1.15,y-35.4-by-rb),st=d>1.5&&fr(d/2.4)<.38;return flank(x,y)?P(nP,st):P('fur',st)}};
 const head={z:2,R:8.5,sdf:(x,y)=>smin(smin(sdEll(x,y,hx,hy,11.4,9.8),sdEll(x,y,hx+9.4,hy+3.6,2.9,2.5),2),ear(x,y,...NE),1.6),
  mat:(x,y)=>{if(sdTri(x,y,...NI)<0)return P('inner');if(sdTri(x,y,...NE)<(CO.earRim?.9:-.2))return P('ear'+N);
   if(CO.mask){const m=CO.maskShape==='point'?sdEll(x,y,hx+6.4,hy+2.4,6.8,5.8):sdEll(x,y,hx+8.6,hy+3.8,4,3.2);if(m<0)return CO.mask}
   if(CO.stripe){const brow=y>hy-9.4&&y<hy-5.4&&[-.2,2.2].some(d=>Math.abs(x-hx-d)<.55),cheek=x<hx-2&&x>hx-9.5&&[1.4,3.4].some(d=>Math.abs(y-hy-d)<.5);if(brow||cheek)return CO.stripe}
   if(sdEll(x,y,hx-3.2,hy-6.2,5.4,3.4)<0)return P(nP);return CO.fur}};
 const farEar={z:1.8,R:2.5,dim:back?0:1,ground:false,sdf:(x,y)=>ear(x,y,...FE),mat:(x,y)=>back||sdTri(x,y,[hx+.8,hy-8.8],[hx+3.6+twF,hy-12.2+twF*1.2],[hx+5.2,hy-7.2])>0?P('ear'+F):P('inner')};
 // ขา: หน้าใกล้ หน้าไกล หลังใกล้ หลังไกล (ฝั่งไกลอยู่หลังตัว เข้มลงหนึ่งขั้น)
 const ph=f/WALK_N,LG=run?R.L:walk?[walkLeg(ph-.25,2.2),walkLeg(ph-.75,2.2),walkLeg(ph,1.8),walkLeg(ph-.5,1.8)]:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
 if(bw)LG.forEach((g,i)=>{if(i<2)g[0]=bw*(i?10.4:11.4)}); // ขาหน้าเหยียดไปข้างหน้าเกือบราบกับพื้น
 if(cr&&!run)LG.forEach((g,i)=>{g[0]=i<2?rch*(i?.85:1)+cr*.8:-cr*1.2});
 if(o.bat)LG[0]=o.bat; // ยกเท้าแตะ: ขาหน้าข้างใกล้ = [ยื่นไปหน้า, ยกจากพื้น, งออุ้งเท้า]
 if(hs){const i=2+(o.hl||0);LG[i]=[-11*hs,4.6*hs,.4*hs];LG[5-i][0]+=.8*hs;LG[0][0]-=.5*hs;LG[1][0]-=.5*hs} // ยืดขาหลัง: ขาข้างหนึ่งเหยียดตรงไปด้านหลัง ปลายเท้าชี้ เห็นอุ้งเท้าชมพู ตัวโน้มไปหน้า // หมอบ: ขาหลังรวบใต้ตัว · ตะปบ: ขาหน้ายื่นไปข้างหน้า
 const legs=[[31.4+e*.5,1.5,0],[28.6+e*.5,-1,1],[16.4+hip+bw*.6,bw?.9:1.45,0],[13.6+hip-bw*.6,-1,1]].map( // ยืดตัว: ขาหลังกางออกนิดหน่อยให้เห็นทั้งสองข้าง และขาใกล้อยู่ใต้ต้นขา (z ต่ำกว่า haunch) โผล่ออกมาใต้สะโพกแบบขาแมวจริง ไม่เป็นแถบแปะทับสะโพก
 ([sx,z,dim],i)=>sideLeg(sx,LG[i][0],LG[i][1],LG[i][2],z,dim,by+(i<2?bw*3.4+sc:rb),i<2?by+bw*3.4+sc:by-bw*3.6,i<2?1-bw*.25:1,i<2?0:bw));
 if(o.bat)legs[0].z=2.4; // เท้าที่ยกอยู่หน้าอกและคาง (ใกล้กล้องกว่าหัว)
 // หาง: ยืน/เดินตั้งโค้งปลายแกว่งช้าๆ · วิ่งพองฟู (แมวตื่นเต้น) ชี้ไปด้านหลังเฉียงขึ้น
 const fl=IDLE==='flick'?1:0,tb=11.6+hip*1.2;let tl;const ty=by+rb; // หางยกตามสะโพก
 if(run){const s2=[0,.6,1,.6,0,-.4][f],lag=(RUN[(f+5)%6].by-by)*.9; // หางพองสะบัดตามหลังตัว: ตัวขึ้น ปลายหางยังค้างต่ำกว่าหนึ่งจังหวะ
  tl=tail([[tb,31.6+by],[tb-4.4,30+by+lag*.3],[tb-7.8,27.4+by+lag*.7],[tb-9.2+s2,23.6+by-s2+lag]],2.7,1.9,-.5,{tip:.8})}
 else if(cr){const t=o.tf||0; // หมอบซุ่ม: หางต่ำเหยียดไปด้านหลังเกือบติดพื้น ปลายหางกระตุก
  tl=tail([[tb,31.6+ty],[tb-4.4,33.4+ty],[tb-8.6,35+ty],[tb-11.8,35.6+ty-t*.8],[tb-13.6+t*.4,34.4+ty-t*2]],2.1,1.15,-.5,{tip:.8})}
 else if(hs){const w=(A,l)=>A*Math.sin(2*Math.PI*(f/8-l)); // ยืดขาหลัง: หางยกเหยียดไปด้านหลังเฉียงขึ้น ปลายงอนิดๆ
  tl=tail([[tb,31.6+ty],[tb-3.2,28.8+ty-hs*.4],[tb-5.8,25.4+ty-hs*.8],[tb-7.4+w(.2,0),21.6+ty-hs],[tb-7.6+w(.4,.15),18.4+ty-hs]],2.1,1.15,-.5,{tip:.8})}
 else if(o.up||bw){const w=(A,l)=>A*Math.sin(2*Math.PI*(ph-l)); // หางตั้ง (ทักทาย Cafazzo & Natoli 2009): ตั้งตรงเกือบดิ่ง ปลายงอไปทางหัว แกว่งเบาๆ
  tl=tail([[tb,31.6+ty],[tb-1.8,27.4+ty],[tb-2.4+w(.15,0),22+ty],[tb-1.8+w(.3,.12),16.6+ty],[tb+.4+w(.5,.22),13.2+ty],[tb+2.4+w(.6,.3),12.8+ty]],2.1,1.15,-.5,{tip:.8})}
 else{const q=walk?ph:f/8,k=walk?1.1:.85,w=(A,l)=>k*A*Math.sin(2*Math.PI*(q-l)); // คลื่นจากโคนไปปลาย ปลายหางตามหลัง
  tl=tail([[tb,31.6+ty],[tb-4,29.4+ty],[tb-6.4+w(.2,0),24.6+ty],[tb-5.8+w(.6,.1),19.6+ty+w(.2,.15)],[tb-3.4+w(1.2,.22)+fl*2.4,16.6+ty+w(.5,.3)-fl*1.4]],2.1,1.15,-.5,{tip:.8})}
 const parts=[body,haunch,head,farEar,...legs,tl];
 const acc=o.acc||ACC;
 if(AH(acc,'scarf')){const fw=run?.6+[0,.4,.8,1.2,.8,.3][f]:walk?.5+.5*Math.sin(2*Math.PI*ph):0,fu=run?1:0; // ชายผ้าปลิวไปด้านหลังตอนวิ่ง
  const sy=hy-sn*5.4-hs*.6; // ดม: ผ้าพันคออยู่ที่คอระหว่างอกกับหัว ไม่ห้อยลงใต้พื้น
  parts.push({z:1.9,R:2.4,ground:false,sdf:(x,y)=>sdCap(x,y,hx-6.4-sn*1.4,sy+6.6,hx+.4-sn*2,sy+8.8,2.4,2.4),ramp:'scarf',contour:RAMP.scarf[4]},
   {z:1.95,R:2,ground:false,skipUp:true,sdf:(x,y)=>sdCap(x,y,hx-5-sn*1.6,sy+9,hx-8.4-fw-fu-bw*1.8-sn*1.6,sy+13.4-fu-bw*2.6-sn*2.4,1.9,1.5),ramp:'scarf',contour:RAMP.scarf[4]})}
 if(AH(acc,'bow'))parts.push(N==='R'?bowPart(hx-4.8-eb*.4,hy-6.6,-.39):back?bowPart(hx-7.4,hy-6.4,-.5,1.85,.85):bowPart(hx+4.6,hy-8,.55,1.85,.85)); // โบว์อยู่หูซ้ายของแมวเสมอ: หันซ้ายอยู่หูใกล้ หันขวาอยู่หูไกล
 {const sy=hy-sn*5.4-hs*.6,lp=(p,q)=>[p[0]+(q[0]-p[0])*sn,p[1]+(q[1]-p[1])*sn],bk2=o.bat?2.6:0,nA=lp([hx-6.4-bk2,sy+6.6-bk2*.6],[hx-13,hy-5.4]),nB=lp([hx+.4-bk2,sy+8.8-bk2*.6],[hx-10.4,hy+4.2]),bt=33.8+by+rb-bry,bk=bx-brx;
  if(omaK(acc))parts.push(...omaP(...nA,...nB,omaK(acc)));
  parts.push(...accWear(acc,{H:{T:(x,y)=>[x-hx,y-hy],sc:1,side:1,eyes:o.eyes},N:{a:nA,b:nB},B:{S:bodyS,top:0,bot:39.4+by,cx:ccx+5,view:'side',pack:[bx+1.6,bt+1.4,11,8],
   cape:[[nA[0]-1.6,nA[1]-1.6],[nB[0]-.6,nB[1]+1],[bk+2.4,38.4+by+rb],[bk+1.4,bt+3.4]]}}))}
 const a=[];
 if(run||o.wide)put(a,hx+4.4,hyF-.4,[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2],[1,3]],IRIS),a.push([hx+4.4,hyF-.4,'#ffffff']); // ตาโตตื่นเต้น (วิ่ง ซุ่ม กระโจน)
 else if(o.shut)put(a,hx+4,hyF+2,[[0,0],[1,1],[2,1],[3,0]],EYE); // หลับตาอิ่มใจ (ยืดตัวสุด)
 else if(IDLE==='blink')put(a,hx+4.4,hyF+2.6,[[0,0],[1,0],[2,0]],EYE);else bean(a,hx+5,hyF,4,true); // ตาเม็ดถั่วเดียวกับท่าหันหน้า ค่อนไปทางหน้า
 a.push([hx+10.6,hyF+2,NOSE]);put(a,hx+9.6,hyF+3.2,[[1,0],[0,1]],EYE);blush(a,hx+2.2,hyF+3.6);
 if(sn)put(a,hx+11.4,hyF+4,o.nb?[[0,0],[0,2],[1,4]]:[[0,1],[1,3]],FX); // ดมฟุดฟิด: จุดเล็กใต้ปลายจมูกสลับตำแหน่ง   // จมูกที่ปลายหน้า ปากเล็กอยู่ในหน้า ไม่ยื่นออกนอกเส้น
 if(run&&R.lines&&!o.R)put(a,0,34,R.lines>1?[[0,0],[1,0],[2,0],[3,0],[1,3],[2,3],[3,3],[4,3],[5,3]]:[[1,0],[2,0],[3,0],[2,3],[3,3],[4,3]],FX); // เส้นความเร็ว
 if(run&&R.dust)put(a,R.dust>1?5:7,41,R.dust>1?[[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[5,1],[6,0]]:[[1,0],[0,1],[1,1],[2,1]],DUST); // ฝุ่นตอนเท้าหลังลงพื้น
 const pose={parts,decals:a,shadow:[24,44.4,16+by*1.3,2.4+by*.15],ground:by<-1?0:44};
 return dir>0?pose:flipPose(pose)}

// ท่าหันสามส่วนสี่: ยืนสี่ขา ตัวเฉียง หัวหันมาทางผู้ชมครึ่งหนึ่ง ใช้คั่นระหว่างท่าหันหน้าตรง (นั่ง หมอบ) กับท่าหันข้าง (ยืน เดิน)
// ตำแหน่งหูตรงกับท่าหันหน้า: หันขวา หูซ้ายจอ = earL (ใกล้ ใหญ่) หูขวาจอ = earR (ไกล แคบ) · หันซ้ายกลับรูปทรง สีตามข้างจริงเหมือน sideCat
function turnCat(o){
 const dir=o.dir,f=o.f,N=dir>0?'L':'R',F=dir>0?'R':'L',nP=dir>0?'patchL':'patch',fP=dir>0?'patch':'patchL';
 const hx=28.4,hy=22.8,hyF=23,tw=IDLE==='twitch'+N?1:0,twF=IDLE==='twitch'+F?1:0;
 const NE=[[hx-10.4,hy-4.2],[hx-9.4+tw*.6,hy-13.8+tw*2],[hx-2.6,hy-8.8]],NI=[[hx-8.8,hy-5.2],[hx-8.4+tw*.5,hy-11.2+tw*1.6],[hx-4.4,hy-8.4]];
 const FE=[[hx+4.6,hy-8.8],[hx+9.6+twF*1.2,hy-12.8+twF*1.6],[hx+10.2,hy-2.8]],FI=[[hx+6.2,hy-8.2],[hx+8.8+twF,hy-10.6+twF*1.4],[hx+9,hy-4.4]];
 const bodyS=(x,y)=>Math.max(smin(sdEll(x,y,21,35,11,7.8),sdEll(x,y,27.4,33.2,7.4,7),3),y-41.8);
 const flank=(x,y)=>sdEll(x,y,16.8,31.8,5.4,4)<0;
 const body={z:0,R:9,sdf:bodyS,mat:(x,y)=>{if(sdEll(x,y,29.4,36,4.6,5.8)<0||sdEll(x,y,21,41.2,8.6,2.6)<0)return P('under');
  const st=y<37.5&&x<25&&fr(x/3.2+.15)<.34;return flank(x,y)?P(nP,st):P('fur',st)}};
 const haunch={z:1,R:5,ground:false,contour:null,cIdx:3,sdf:(x,y)=>Math.max(sdEll(x,y,14.4,36.4,5.8,5.2),bodyS(x,y)+.5),
  mat:(x,y)=>{const d=Math.hypot((x-14.4)/1.15,y-36.4),st=d>1.5&&fr(d/2.4)<.38;return flank(x,y)?P(nP,st):P('fur',st)}};
 const head={z:2,R:8.5,sdf:(x,y)=>smin(sdEll(x,y,hx,hy,11.8,9.8),Math.min(ear(x,y,...NE),ear(x,y,...FE)),1.8),
  mat:(x,y)=>{if(sdTri(x,y,...NI)<0||sdTri(x,y,...FI)<0)return P('inner');const rim=CO.earRim?.9:-.2;
   if(sdTri(x,y,...NE)<rim)return P('ear'+N);if(sdTri(x,y,...FE)<rim)return P('ear'+F);
   if(CO.mask){const m=CO.maskShape==='point'?sdEll(x,y,hx+2.6,hy+2.4,7.2,5.6):Math.min(sdEll(x,y,hx+2.6,hy+4.6,4.6,3.2),sdBox(x,y,hx+1.8,hy-.6,1.1,3.6,.6));if(m<0)return CO.mask}
   if(CO.stripe){const brow=y>hy-9.6&&y<hy-5.6&&[-.6,1.6,3.6].some(d=>Math.abs(x-hx-d)<.55),cheek=(x<hx-7.6||x>hx+9.4)&&[1.2,3.2].some(d=>Math.abs(y-hy-d)<.5);if(brow||cheek)return CO.stripe}
   if(sdEll(x,y,hx+5.2,hy-7.2,4.8,3.4)<0)return P(fP);if(sdEll(x,y,hx-5.4,hy-7.4,5.6,3.6)<0)return P(nP);return CO.fur}};
 const fl=IDLE==='flick'?1:0,w=(A,l)=>A*Math.sin(2*Math.PI*(f/8-l)); // หางแกว่งเป็นคลื่นช้าๆ 8 เฟรม
 const parts=[body,haunch,head,sideLeg(27.2,0,0,0,1.5,0),sideLeg(31.8,0,0,0,-1,1),sideLeg(14.6,0,0,0,1.45,0),sideLeg(18.8,0,0,0,-1,1),
  tail([[10.8,33.6],[6.8,31.2],[5+w(.2,0),26.2],[5.8+w(.6,.1),21.2+w(.2,.15)],[8.2+w(1.2,.22)+fl*2.4,18.4+w(.5,.3)-fl*1.4]],2.1,1.15,-.5,{tip:.8})];
 const acc=o.acc||ACC;
 if(omaK(acc)){const sy=hy+10;parts.push(...omaP(hx-8.4,sy-.6,hx+7.4,sy+.2,omaK(acc)))}
 if(AH(acc,'scarf')){const sy=hy+10;parts.push({z:1.9,R:2.4,ground:false,sdf:(x,y)=>sdCap(x,y,hx-8.4,sy-.6,hx+7.4,sy+.2,2.5,2.5),ramp:'scarf',contour:RAMP.scarf[4]},
  {z:1.95,R:2,ground:false,skipUp:true,sdf:(x,y)=>sdCap(x,y,hx-5.6,sy+.8,hx-7,sy+6,1.9,1.5),ramp:'scarf',contour:RAMP.scarf[4]})}
 if(AH(acc,'bow'))parts.push(N==='R'?bowPart(hx-6.6,hy-6.6,-.52):bowPart(hx+7.4,hy-5.8,.86,3,.9)); // หูซ้ายของแมวเสมอ
 {const sy=hy+10,nA=[hx-8.4,sy-.6],nB=[hx+7.4,sy+.2];parts.push(...accWear(acc,{H:{T:(x,y)=>[(x-hx-1.05)/.885,y-hy],sc:.95},N:{a:nA,b:nB},B:{S:bodyS,top:sy-1.4,bot:39.4,cx:29.4,view:'front',a:nA,b:nB,pack:[16.4,28.4,14,9]}}))}
 const a=[];
 if(IDLE==='blink'){put(a,hx-5.6,hyF+3.2,[[0,0],[1,0],[2,0],[3,0]],EYE);put(a,hx+4.6,hyF+3.2,[[0,0],[1,0],[2,0]],EYE)}
 else{bean(a,hx-4.8,hyF+.4,4,true);bean(a,hx+5.4,hyF+.4,4,true)}
 mouth(a,hx-.2,hyF+4.6);blush(a,hx-10.2,hyF+3.4);put(a,hx+8.4,hyF+3.4,[[0,0],[1,0],[0,1],[1,1]],BLUSH);
 const pose={parts,decals:a,shadow:[23,44.4,15,2.4],ground:44};
 return dir>0?pose:flipPose(pose)}
// เลียขน (ให้เห็นลิ้นชัด): ยกอุ้งเท้าขึ้นชิดปาก อุ้งเท้าชมพูหันเข้าหาปาก แลบลิ้นชมพูเข้มยาวแตะอุ้งเท้า
// เลีย 2 รอบ (ลิ้นออก → ลากลิ้นขึ้นตามอุ้งเท้า → หุบปาก) แล้วเอาอุ้งเท้าเช็ดแก้มถึงโคนหู
const TONGUE='#ff8aa0',TONGUE_D='#d85c78';
const GL={paw:[27.2,31.4],hy:1,tilt:.1,pads:1},GU={paw:[27.4,29.8],hy:.6,tilt:.1,pads:1},GC={paw:[27.2,31.2],hy:.8,tilt:.08,pads:1};
const GROOM=[{...GL,lick:'out'},{...GU,lick:'up'},{...GC},{...GL,lick:'out'},{...GU,lick:'up'},{...GC},{paw:[30.6,25.4],wash:1,hy:0,tilt:.14},{paw:[31.2,20.8],wash:1,hy:0,tilt:.2,earR:.45}];
POSES.groom=f=>{const G=GROOM[f];return sitCat({legs:'groom',paw:G.paw,pads:G.pads,hy:G.hy,tilt:G.tilt,earR:G.earR||0,
  tail:[[33,40.8],[39,42],[42.6,38.4],[42.4,33.6],[40.4+(f%2)*.5,31.6]],
  face:(a,hx,hy)=>{eyeClosed(a,16.6,hy+1.6);if(!G.wash)eyeClosed(a,28.4,hy+1.6);a.push([24,hy+3.6,NOSE]);
   if(G.lick==='out'){put(a,22.6,hy+4.6,[[0,0],[1,0],[2,0]],EYE);put(a,23,hy+5.6,[[0,0],[1,0],[2,0],[1,1]],TONGUE);put(a,25,hy+6.6,[[0,0]],TONGUE_D)} // ปากอ้า แลบลิ้นสั้นๆ 2 แถว ปลายลิ้นแตะขอบอุ้งเท้า
   else if(G.lick==='up'){put(a,22.6,hy+4.6,[[0,0],[1,0],[2,0]],EYE);put(a,23.4,hy+5.6,[[0,0],[1,0]],TONGUE);put(a,25.4,hy+4.6,[[0,0]],TONGUE_D)} // ลิ้นสั้น ปลายม้วนขึ้นตามอุ้งเท้า
   else put(a,22.6,hy+4.8,[[0,0],[1,1],[2,0]],EYE);
   blush(a,12.8,hy+3.6);if(!G.wash)blush(a,32.2,hy+3.6)},
  fx:(a)=>{if(G.wash)put(a,36,7+f,[[1,0],[0,1],[1,1],[2,1],[1,2]],FX)}})};
// เลียขา (สลับกับเลียแขน · ขาซ้ายจอ ขาสั้น): นั่งก้น ยกขาหลังชูขึ้นข้างหัว เห็นอุ้งเท้าชมพูกับเม็ดถั่ว ก้มหน้าเอียงไปเลียโคนขา (ลิ้นสั้น 2 แถวเหมือนเลียแขน)
// เลีย 2 ที นิ้วเท้ากางหุบตามจังหวะ แล้วเงยหน้าลืมตามองแป๊บหนึ่ง
// จังหวะเลีย (หัวขยับด้วย ไม่ใช่แค่เอาลิ้นแตะ): ก้มลงแลบลิ้น → ลากลิ้นขึ้นตามต้นขา → เงยสุดหุบปาก → ก้มกลับ
const LSTROKE=[{hy:4.8,hxo:-.6,tilt:.48,lick:1,toe:0},{hy:3.4,hxo:-.2,tilt:.4,lick:1,toe:1},{hy:2,hxo:.4,tilt:.3,toe:1},{hy:3.4,hxo:0,tilt:.4,toe:0}];
const LEGLICK=[...LSTROKE,...LSTROKE,{hy:2.4,hxo:.4,tilt:.16,look:1},{hy:2.4,hxo:.4,tilt:.16,look:1}];
POSES.groomLeg=f=>{const G=LEGLICK[f],foot=[9.6,20.8-(G.toe||0)*.4];return sitCat({legs:'leglick',hxo:G.hxo,hy:G.hy,tilt:G.tilt,foot,
  tail:[[32,39.4],[37.8,38.8],[42.4,36.8],[44.8,33.4-(f%2)*.4],[45.2-(f%2)*.6,30.2-(f%2)*.4]], // หางโค้งต่ำด้านขวาหลังเท้าที่เหยียด ปลายงอขึ้น
  face:(a,hx,hy)=>{if(G.look){bean(a,hx-6.4,hy+.4,4,true);bean(a,hx+4.6,hy+.4,4,true)}else eyeClosed(a,hx+4.4,hy+1.6); // ตาซ้ายถูกขาบังตอนก้มเลีย
   a.push([hx,hy+3.6,NOSE]);
   if(G.lick){put(a,hx-1.4,hy+4.6,[[0,0],[1,0],[2,0]],EYE);put(a,hx-4.4,hy+5.6,[[0,0],[1,0],[2,0],[3,0]],TONGUE);put(a,hx-4.4,hy+5.6,[[0,0]],TONGUE_D)}else put(a,hx-1.4,hy+4.8,[[0,0],[1,1],[2,0]],EYE);
   blush(a,hx+8.2,hy+3.6)}, // แก้มซ้ายอยู่หลังขา
  fx:a=>{const c=RAMP[P('inner')][1],g=(G.toe||0)*.5;put(a,foot[0]-2-g,foot[1]-2.4,[[0,0]],c);put(a,foot[0],foot[1]-3,[[0,0]],c);put(a,foot[0]+2+g,foot[1]-2.4,[[0,0]],c)}})}; // เม็ดถั่วนิ้วเท้า
// ---------- ท่าตอนถูกแตะ (รายงานพฤติกรรมข้อ 4) ----------
// ตาครึ่งปิดแบบเบื่อๆ: เปลือกตาเป็นเส้นทับครึ่งบนของตาเม็ดถั่ว
const eyeMeh=(a,x,y)=>{bean(a,x,y+1,2);put(a,x-1,y,[[0,0],[1,0],[2,0],[3,0]],EYE)};
Object.assign(POSES,{
 // ถูกลูบหัว: ดันหัวขึ้นหามือแล้วเอียงถูไปมา หูเอนนิดๆ ใต้มือ ตา ⌒ ปิดสบาย หางตั้งปลายงอ (หางตั้ง = เป็นมิตร)
 // เส้นโค้งเล็กๆ ข้างหูสองข้างสลับกันทุกเฟรม = ลูบ/คราง (นอกขอบหัว ไม่ดันกล่องคำพูด)
 pet(f){const t=[.04,.12,.16,.08][f],up=[-.4,-.9,-.9,-.4][f],sw=[0,.6,1,.6][f];return sitCat({hy:up,tilt:t,ear:.24,
  tail:[[33,40.6],[38.6,41],[41.4,34.6],[41.8+sw*.4,27.6],[39.8+sw,25]],
  face:(a,hx,hy)=>{eyeHappy(a,16.6,hy+.8);eyeHappy(a,28.6,hy+.8);mouth(a,22,hy+4.6);blush(a,12.6,hy+3.4);blush(a,32.4,hy+3.4)},
  fx:(a)=>{const o=f%2;put(a,6,15+o,[[1,0],[0,1],[0,2],[1,3]],FX);put(a,41,15+1-o,[[0,0],[1,1],[1,2],[0,3]],FX)}})},
 // ขั้นที่ 1 (แตะถี่/แตะหาง): หูเอนออกข้าง ตาครึ่งปิด ปากแบน ปลายหางสะบัดเร็ว (ยังนั่งอยู่ ไม่ขู่ ไม่โก่งหลัง)
 annoyed(f){const tip=[[43,30.8],[45.4,31.4],[43.2,30.6],[45.2,32.8]][f];return sitCat({ear:.3,
  tail:[[33,40.6],[40,42],[43.8,38],[44.6,34],tip],
  face:(a,hx,hy)=>{eyeMeh(a,17.6,hy+.6);eyeMeh(a,28.6,hy+.6);a.push([24,hy+3.6,NOSE]);put(a,23,hy+4.8,[[0,0],[1,0],[2,0]],EYE);blush(a,12.6,hy+3.6);blush(a,32.4,hy+3.6)}})},
 // ขั้นที่ 2: หูลู่ไปข้างหลังมากขึ้น คิ้วขมวด หางฟาดกว้างและเร็วจนกระทบพื้นมีฝุ่น (สัญญาณเตือนก่อนเดินหนี)
 lash(f){const T=[[[44,36.4],[45.2,30.8],[44.4,26.8]],[[44.2,39.6],[45.4,37.4],[45.2,34.4]],[[43.6,43.2],[45.2,42.2],[45.4,40.2]],[[44.2,39.6],[45.4,37.4],[45.2,34.4]]][f];
  return sitCat({ear:.55,tail:[[33,40.6],[40,41.8],...T],
  face:(a,hx,hy)=>{eyeMeh(a,17.6,hy+.8);eyeMeh(a,28.6,hy+.8);put(a,16,hy-1.4,[[0,0],[1,0],[2,1]],EYE);put(a,29,hy-.4,[[0,0],[1,-1],[2,-1]],EYE);
   a.push([24,hy+3.6,NOSE]);put(a,22.6,hy+5,[[0,1],[1,0],[2,0],[3,1]],EYE);blush(a,12.6,hy+3.6);blush(a,32.4,hy+3.6)},
  fx:(a)=>{if(f===2)put(a,40,43,[[0,0],[1,-1],[5,-1],[6,0]],DUST)}})},
 // กะพริบตาช้า (slow blink · Humphrey et al. 2020 · รายงานข้อ 5): หรี่ตาครึ่งหนึ่ง ลืม หรี่อีกครั้งแล้วหลับตาค้างราว 1 วิ ค่อยๆ ลืม หน้าอิ่มใจ หูตั้งสบาย หางแกว่งเบาๆ
 slowBlink(f){const E=['half','open','half','shut','half','open'][f],w=[0,.3,.6,.9,.6,.3][f];return sitCat({ear:.04,
  tail:[[33,40.6],[40,42],[43.6,37.4],[43.2+w*.4,31],[40.6+w*1.2,28.6+w*.4]],
  face:(a,hx,hy)=>{const eye=x=>E==='open'?bean(a,x,hy+.4,4):E==='half'?eyeSleepy(a,x-1,hy+1.6):eyeClosed(a,x-1,hy+1.6);eye(17.6);eye(28.6);
   mouth(a,22,hy+4.6);blush(a,13,hy+3.4);blush(a,32,hy+3.4)}})}});
// ---------- ตื่นนอน / ก่อนนอน (รายงานพฤติกรรมข้อ 6–7) ----------
// หาว: เงยหน้า หลับตาแน่น หูเอนไปหลัง อ้าปากเห็นลิ้น แล้วหุบปากเลียริมฝีปาก (หาว+ยืดตัวมักเกิดตอนเปลี่ยนจากหลับเป็นตื่น)
// ปากหาวกว้างสุดแค่ 5×4 (ปาก 7×6 เห็นเขี้ยวมากไป)
const YM={1:{l:[[1,0],[0,1],[2,1],[1,2]],r:[[1,1]]},2:{l:[[1,0],[2,0],[3,0],[0,1],[4,1],[0,2],[4,2],[1,3],[2,3],[3,3]],r:[[1,1],[2,1],[3,1]],t:[[1,2],[2,2],[3,2]]}};
const yawnMouth=(a,cx,y,n)=>{const m=YM[n],x=cx-(n===2?2:1);put(a,x,y,m.l,EYE);put(a,x,y,m.r,RED);if(m.t)put(a,x,y,m.t,TONGUE)};
const YAWN=[{m:1,e:'sl',up:-.4,ear:.1},{m:2,e:'sq',up:-1,ear:.25},{m:2,e:'sq',up:-.6,ear:.18},{m:0,e:'sl',up:0,ear:.05,lick:1}];
// นวด (ふみふみ): นั่งย่อตัวนิดๆ อุ้งเท้าหน้ายกกดสลับซ้ายขวา ตาหรี่อิ่มใจ คราง (ก่อนนอนบนเบาะนุ่ม หรือตอนสนิทกัน · ยังไม่มีงานวิจัยเชิงลึก ใช้เป็นลูกเล่นตอนผ่อนคลาย)
const KNEAD=[[3.4,0],[1,1],[0,3.4],[1,1]];
Object.assign(POSES,{
 yawn(f){const Y=YAWN[f],w=[0,.4,.8,.4][f];return sitCat({hy:Y.up,ear:Y.ear,tilt:Y.m>1?-.04:0,
  tail:[[33,40.6],[40,42],[43.6,37.4],[43.2+w*.4,31],[40.6+w*1.2,28.6+w*.4]],
  face:(a,hx,hy)=>{if(Y.e==='sl'){eyeSleepy(a,16.6,hy+1.6);eyeSleepy(a,27.6,hy+1.6)}else{put(a,16.6,hy+1,[[0,0],[1,0],[2,1],[3,1]],EYE);put(a,27.6,hy+1,[[0,1],[1,1],[2,0],[3,0]],EYE)} // หลับตาแน่นตอนอ้าปาก
   a.push([24,hy+3.6,NOSE]);if(Y.m)yawnMouth(a,24,hy+4.6,Y.m);else{mouth(a,22,hy+4.6);if(Y.lick)a.push([24,hy+5.8,TONGUE])}
   blush(a,12.6,hy+3.4);blush(a,32.4,hy+3.4)}})},
 knead(f){const[l0,l1]=KNEAD[f],b=f%2?.5:0;return sitCat({hy:.8+b,sq:.35,ear:.1,legs:'knead',lift:[l0,l1],
  tail:[[33,40.6],[40,42],[43.6,37.4],[43.4,31.4+b],[41.2,29+b]],
  face:(a,hx,hy)=>{eyeSleepy(a,16.6,hy+1.6);eyeSleepy(a,27.6,hy+1.6);mouth(a,22,hy+4.6);blush(a,12.6,hy+3.4);blush(a,32.4,hy+3.4)},
  fx:(a,by)=>{const o=f>>1;put(a,6,16+o,[[1,0],[0,1],[0,2],[1,3]],FX);put(a,41,17-o,[[0,0],[1,1],[1,2],[0,3]],FX); // เส้นโค้งข้างหู = คราง
   if(!(f%2)){const x=l0?27:21;put(a,x-4,43+by,[[0,0]],FX);put(a,x+4,43+by,[[0,0]],FX)}}})} // ขีดเล็กข้างอุ้งเท้าที่กำลังกดลง
});
// ง่วงเคลิ้ม = นั่งสัปหงก (แทนท่าหมอบ loaf ที่ตาและตัวดูใหญ่กว้างไป)
// นั่งตัวปกติ หางโค้งมนโอบมาหน้าเท้า หัวค่อยๆ ก้มทีละนิด ตาปรือเล็ก → เหลือแค่เปลือกตา → หลับ ‿ มี Zz → สะดุ้งเงยหน้าลืมตา → ปรือใหม่
// หัวไม่เอียง (เอียงแล้วหน้าที่หมุนทำให้ปากเบี้ยวที่ขนาดพิกเซลนี้) · ตาเล็ก 3 px (ตาปรือกว้าง 4 px หนา 2 แถวดูใหญ่)
const lid3=(a,x,y,o=1)=>{put(a,x,y,[[0,0],[1,0],[2,0]],EYE);if(o)put(a,x+1,y+1,[[0,0]],IRIS)},shut3=(a,x,y)=>put(a,x,y,[[0,0],[1,1],[2,0]],EYE);
const DOZE=[{hy:0,e:1,ear:.04},{hy:.4,e:1,ear:.06},{hy:.9,e:0,ear:.09},{hy:1.4,e:-1,ear:.12,z:1},{hy:1.9,e:-1,ear:.15,z:2},{hy:2.2,e:-1,ear:.17,z:3},{hy:-.4,e:2,ear:0},{hy:0,e:1,ear:.03}];
POSES.doze=f=>{const D=DOZE[f],sw=[0,.2,.4,.6,.8,.6,0,-.2][f];return sitCat({hy:D.hy,ear:D.ear,tailFront:true,eyes:[[-5.5,1.2],[5.5,1.2]],
  tail:[[35.4,41],[37.4,42.6],[37.2,44.4],[34.6,45.5],[29.6,45.8],[24.6+sw*.3,45.4],[20.8+sw*.6,44.6-sw*.3]],tr0:2,tr1:1.25, // โผล่จากหลังสะโพกที่ระดับพื้น โค้งมนเป็นเส้นเดียว ไม่หักที่โคน
  face:(a,hx,y)=>{[17,28].forEach(x=>D.e===2?bean(a,x+.6,y+.4,3):D.e<0?shut3(a,x,y+1.6):lid3(a,x,y+1,D.e)); // สะดุ้ง = ตาเม็ดถั่วสั้น
   mouth(a,22,y+4.6);blush(a,13,y+3.4);blush(a,32,y+3.4)},
  fx:a=>{if(D.z)zz(a,38+(D.z>2?1:0),10-D.z*1.6,D.z>2)}})};
// ยืดตัวโค้งคำนับ: จากท่ายืนหันข้าง ค่อยๆ ก้มอกลงแนบพื้น เหยียดขาหน้า สะโพกยก หลับตา (หาวไปด้วยตอนสุด) แล้วกลับมายืน · ต่อด้วยเดินได้เลย
const STRETCH=[0,.55,1,1,.55,0];
const stretchCat=(dir,f)=>{const b=STRETCH[f];return sideCat({dir,f:f+2,bow:b,shut:b>.9,eyes:[[5.5,2.6]]})}; // ส่ง dir ให้ sideCat เลือกช่องลายตามข้างจริง (หันซ้ายลายไม่สลับข้าง)
Object.assign(POSES,{stretchR:f=>stretchCat(1,f),stretchL:f=>stretchCat(-1,f)});
// ยืดขาหลัง (ต่อจากโค้งคำนับ · รายงานข้อ 6): ตัวโน้มไปหน้า เหยียดขาหลังทีละข้างตรงไปด้านหลัง ปลายเท้าชี้ เห็นอุ้งเท้าชมพู หลับตาตอนยืดสุด หางยกเหยียด · ขาใกล้ก่อนแล้วขาไกล
const HIND=[[.4,0],[.8,0],[1,0],[1,0],[.3,0],[.6,1],[1,1],[.4,1]];
const hindCat=(dir,f)=>{const[h,l]=HIND[f];return sideCat({dir,f,hs:h,hl:l,shut:h>.9})};
// ดม: ยืนหันข้าง ก้มหัวลงชิดพื้น จมูกฟุดฟิด (เดินไปดมของในฉาก · ดมเบาะก่อนนอน)
const sniffCat=(dir,f)=>sideCat({dir,f:f*2,sn:1,nb:f%2});
Object.assign(POSES,{hindR:f=>hindCat(1,f),hindL:f=>hindCat(-1,f),sniffR:f=>sniffCat(1,f),sniffL:f=>sniffCat(-1,f)});
// ---------- ท่าที่ใช้ของในฉาก ----------
// ซุ่มผีเสื้อ (สวน): หมอบต่ำ ตาโต ก้นส่ายซ้ายขวา ปลายหางกระตุก → กระโจน (ถีบขาหลัง ลอยยืดตัว) → ตะปบ ขาหน้าเหยียดกดพื้น หัวก้มดูใต้อุ้งเท้า
const PNC=[{e:1.2,by:-2,L:[[3,5.6,.2],[2.2,5.8,.2],[-1.6,2.4,0],[-.8,2.8,.2]]},{e:2.2,by:-6.4,L:[[3.6,9.4,0],[2.8,9.6,0],[-3.4,8.6,.4],[-2.6,9,.3]]}]; // ขายกตามตัว ขาจึงสั้นเท่าเดิม แค่ยื่นไปหน้า/หลัง (ขาไม่ยืดยาว)
Object.assign(POSES,{crouchR:f=>sideCat({dir:1,f,cr:1,wig:[0,1,0,-1][f],tf:f%2,wide:1}),crouchL:f=>sideCat({dir:-1,f,cr:1,wig:[0,1,0,-1][f],tf:f%2,wide:1}),
 pounceR:f=>sideCat({dir:1,f,mode:'run',R:PNC[f],wide:1}),pounceL:f=>sideCat({dir:-1,f,mode:'run',R:PNC[f],wide:1}),
 pinR:f=>sideCat({dir:1,f,cr:.85,reach:6.4,tf:f,wide:1}),pinL:f=>sideCat({dir:-1,f,cr:.85,reach:6.4,tf:f,wide:1})});
// ยกเท้าแตะ (แตะดารุมะ): หมอบ ยกเท้าหน้าข้างใกล้ขึ้นงออุ้งเท้า (เฟรม 0) แล้วเหยียดไปแตะของตรงหน้า (เฟรม 1)
const BAT=[[5,5.6,.9],[11,2.6,.1]];
Object.assign(POSES,{batR:f=>sideCat({dir:1,f,cr:.8,bat:BAT[f],tf:f,wide:1}),batL:f=>sideCat({dir:-1,f,cr:.8,bat:BAT[f],tf:f,wide:1})});
// ท่ากระโดดขึ้นที่สูง (ตัวเอียงขึ้น ขาหน้าเอื้อมไปที่ขอบชั้น) หมุนรูปทรงท่ากระโจนเดิมทั้งตัว ไม่วาดทรงแมวใหม่
// หัว หูไกล โบว์ และตา หมุนกลับ hk ส่วนรอบคอ (nx,ny) หน้าจึงเงยขึ้นนิดเดียว ไม่เอียงตามตัว · LEAP = [มุม, จุดหมุน x y, เลื่อน x y, hk, คอ x y] ต่อเฟรม: ถีบตัว · ลอยเอื้อม · ขาหน้าแตะขอบ
const rotPose=(p,deg,px,py,tx,ty,hk,nx,ny)=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),b=-a*hk,cb=Math.cos(b),sb=Math.sin(b);
 const B=(x,y)=>{x-=tx;y-=ty;const dx=x-px,dy=y-py;return[px+dx*c+dy*s,py-dx*s+dy*c]},Hd=(x,y)=>{const[u,v]=B(x,y),dx=u-nx,dy=v-ny;return[nx+dx*cb+dy*sb,ny-dx*sb+dy*cb]};
 const Bi=(x,y)=>{const dx=x-px,dy=y-py;return[px+dx*c-dy*s+tx,py+dx*s+dy*c+ty]},Hi=(x,y)=>{const dx=x-nx,dy=y-ny;return Bi(nx+dx*cb-dy*sb,ny+dx*sb+dy*cb)};
 return{...p,parts:p.parts.map((q,i)=>{const M=i===2||i===3||q.ramp==='bow'||q.wh?Hd:B,r={...q,sdf:q.ac?(x,y)=>EDGE(q.sdf(...M(x,y)),x,y):(x,y)=>q.sdf(...M(x,y))};if(q.mat)r.mat=(x,y)=>q.mat(...M(x,y));if(typeof q.contour==='function')r.contour=(x,y)=>q.contour(...M(x,y));return r}), // ลำดับชิ้นจาก sideCat: ตัว สะโพก หัว หูไกล ...
  decals:p.decals.map(([x,y,col])=>{const[u,v]=Hi(x,y);return[Math.round(u),Math.round(v),col]}),shadow:null,ground:0}};
const LEAP=[[-22,18,40,4,2,.5,30,27],[-38,22,34,4,2,.55,30,24],[-16,24,38,3,3,.4,30,25]];
POSES.leapUpR=f=>rotPose(POSES.pounceR(f?1:0),...LEAP[f]);POSES.leapUpL=f=>flipPose(POSES.leapUpR(f));
Object.assign(POSES,{turnR:f=>turnCat({dir:1,f}),turnL:f=>turnCat({dir:-1,f}),walkR:f=>sideCat({dir:1,f,mode:'walk'}),walkL:f=>sideCat({dir:-1,f,mode:'walk'}),walkUpR:f=>sideCat({dir:1,f,mode:'walk',up:1}),walkUpL:f=>sideCat({dir:-1,f,mode:'walk',up:1}),runR:f=>sideCat({dir:1,f,mode:'run'}),runL:f=>sideCat({dir:-1,f,mode:'run'}),standR:f=>sideCat({dir:1,f}),standL:f=>sideCat({dir:-1,f})});
const INFO=[['sit','นั่งรอ','สะโพกกลม ขาหน้า U U หางเรียวโค้งขึ้นปลายแกว่ง ตาเม็ดถั่ว กะพริบ หูกระดิก สะบัดหางแบบสุ่มจังหวะ (ค่าเริ่มต้น รอเรียนด้วยกัน)',Array(8).fill(340)],
 ['think','คิด รอคำตอบ','เอียงหัวนิดๆ ตามองขึ้น จุดความคิดโผล่ทีละจุด (ระหว่างทำควิซ รอผู้ใช้ตอบ)',[500,500,500,700]],
 ['read','อ่านหนังสือ','ถือหนังสือสองมือ ตามองลงไล่จากซ้ายไปขวา กะพริบเป็นระยะ (เปิดบทเรียน ไวยากรณ์)',[420,420,420,300]],
 ['happy','ดีใจ','กระโดดเบาๆ หางตั้งตรงปลายงอแกว่งไปมา (แมวดีใจหางจะตั้ง) ตา > < ปากอ้า (ตอบถูก ได้เหรียญ ครบสตรีค โตเป็นร่างใหม่)',[180,120,160,120]],
 ['sad','เสียใจ','หูลู่ หัวก้ม หางแบนราบกับพื้น น้ำตาไหล คิ้วตก (ตอบผิด หายไปนาน)',[450,450,550,450]],
 ['curl','นอนหลับ','นอนขดเป็นโดนัท คางวางบนอุ้งเท้า หางโค้งเลียบก้นมาด้านหน้า หน้า - . - ท้องพองยุบ (ดึก)',[650,650,650,650]],
 ['doze','ง่วง สัปหงก','นั่งตัวตรง หางโค้งโอบหน้าเท้า หัวค่อยๆ ก้ม ตาปรือเล็ก → หลับ มี Zz → สะดุ้งเงยหน้าลืมตา แล้วปรือใหม่ (งีบ ก่อนนอน ตอนตื่น · แทนท่าหมอบตั้งแต่ v86)',[620,480,420,420,460,640,260,520]],
 ['loaf','หมอบ (ไม่ได้ใช้แล้ว)','หมอบแบบขนมปัง ซุกเท้าใต้อก ตาปรือ สัปหงกแล้วสะดุ้ง (ใกล้ดึก ไม่ได้เรียนนาน)',[650,500,450,350]],
 ['eat','กินข้าวปั้น','สองมือถือข้าวปั้นที่ถูกกัดไปคำหนึ่ง เคี้ยวแก้มตุ่ย ตาปิดอร่อย (ตอนให้อาหาร)',[300,260,300,260]],
 ['shy','เขินอาย','อุ้งเท้าสองข้างปิดปาก แก้มแดงมีขีด /// ตาเหลือบหลบ หางม้วนพันเท้า เหงื่อตก (ถูกชม แตะเล่น)',[400,400,400,400]],
 ['curious','สงสัย','เอียงหัว หูข้างหนึ่งเอน นั่งขาหน้าเท่ากัน หางเป็นรูปเครื่องหมาย ? (เจอคำใหม่ เปิดบทไวยากรณ์)',[400,400,400,400]],
 ['belly','รัก ไว้ใจ','นอนตะแคงโชว์พุง แก้มวางพื้นหันมาหาผู้ชม หน้า ⌒ ω ⌒ ขาหน้านวดเบาๆ ขาหลังเหยียดเห็นอุ้งเท้าชมพู หางตั้งแกว่งช้า มีหัวใจลอย (ความสนิทเพิ่ม รัก)',[330,330,330,330]],
 ['groomLeg','เลียขา','นั่งก้น ยกขาหลังซ้ายชูเฉียงขึ้น ขาที่เหลือกางค้ำพื้นตั้งสมดุล หัวไล่เลียตามต้นขาขึ้นลงเป็นจังหวะ 2 รอบ แล้วเงยหน้ามอง (สลับกับเลียแขน)',[200,170,180,170,200,170,180,170,520,420]],
 ['groom','เลียแขน','ยกอุ้งเท้าขึ้นเลีย แลบลิ้น ตาปิด แล้วเอาอุ้งเท้าเช็ดแก้มถึงโคนหู (นานๆ ที และหลังตื่นนอน)',[240,200,220,240,200,220,340,380]],
 ['walkUpR','เดินหางตั้ง (ขวา)','ทักทายตอนเปิดแอป: หางตั้งตรง ปลายงอเป็นตะขอ (สัญญาณเป็นมิตร)',Array(8).fill(85)],
 ['walkUpL','เดินหางตั้ง (ซ้าย)','เหมือนหันขวา กลับด้าน ลายไม่สลับ',Array(8).fill(85)],
 ['walkR','เดิน (หันขวา)','เดิน 4 จังหวะแบบแมวจริง 8 เฟรม (หลังใกล้ → หน้าใกล้ → หลังไกล → หน้าไกล) ยกเท้าพับข้อเห็นอุ้งเท้าชมพู หัวนิ่ง หางตั้งแกว่งช้า เห็นข้างขวาของแมว',Array(8).fill(85)],
 ['walkL','เดิน (หันซ้าย)','รูปทรงเดียวกันกลับด้าน แต่สีเลือกตามข้างซ้ายของแมว แต้มหู แต้มตัว และโบว์จึงอยู่ข้างเดิม ไม่สลับ',Array(8).fill(85)],
 ['runR','วิ่งดีด (หันขวา)','ควบแบบแมว 6 เฟรม ตัวหดรวบขาแล้วยืดลอย ตาโต หูลู่ หางพองฟู มีเส้นความเร็วและฝุ่น (แมวดีดวิ่งรอบห้อง)',Array(6).fill(52)],
 ['runL','วิ่งดีด (หันซ้าย)','เหมือนวิ่งหันขวา ลายและเครื่องประดับอยู่ข้างเดิม',Array(6).fill(52)],
 ['turnR','หันสามส่วนสี่ (ขวา)','ท่าคั่นระหว่างนั่งหันหน้ากับยืนหันข้าง ตัวเฉียง หัวหันมาหาผู้ชมครึ่งหนึ่ง หูข้างไกลแคบลง ลายและโบว์อยู่ข้างเดิม',Array(8).fill(300)],
 ['turnL','หันสามส่วนสี่ (ซ้าย)','เหมือนหันขวา กลับรูปทรง สีตามข้างจริงของแมว',Array(8).fill(300)],
 ['standR','ยืนหันข้าง (ขวา)','ท่าเปลี่ยนระหว่างนั่งกับเดิน ยืนสี่ขา หางแกว่งช้า กะพริบ หูกระดิก สะบัดหางแบบสุ่ม',Array(8).fill(300)],
 ['standL','ยืนหันข้าง (ซ้าย)','เหมือนท่ายืนหันขวา แต่เห็นข้างซ้ายของแมว',Array(8).fill(300)],
 ['pet','ถูกลูบหัว','ดันหัวขึ้นหามือ เอียงถูไปมา ตา ⌒ หูเอนนิดๆ หางตั้งปลายงอ มีเส้นโค้งข้างหู (แตะโซนหัว + ฟอง ゴロゴロ)',[260,260,260,260]],
 ['annoyed','รำคาญ ขั้น 1','หูเอนออกข้าง ตาครึ่งปิด ปากแบน ปลายหางสะบัดเร็ว (แตะถี่เกินไป หรือแตะหาง)',[110,110,110,110]],
 ['slowBlink','กะพริบตาช้า','หรี่ตา ลืม หรี่อีกครั้งแล้วหลับตาค้างราว 1 วิ ค่อยๆ ลืม (แมวบอกว่าไว้ใจ · ตอบเมื่อผู้ใช้กดค้างที่หน้า และทำเองบ่อยขึ้นตามความสนิท)',[320,260,340,1100,380,500]],
 ['yawn','หาว','เงยหน้า หลับตาแน่น หูเอนไปหลัง อ้าปากเห็นลิ้น แล้วหุบปากเลียริมฝีปาก (ตื่นนอน งีบเสร็จ)',[280,760,400,460]],
 ['stretchR','ยืดตัว (ขวา)','จากท่ายืน ก้มอกแนบพื้น เหยียดขาหน้าไปข้างหน้า สะโพกยก หางตั้ง หลับตาตอนยืดสุด แล้วกลับมายืน (ตื่นนอนก่อนเดิน)',[240,300,900,820,300,240]],
 ['stretchL','ยืดตัว (ซ้าย)','เหมือนยืดตัวหันขวา กลับรูปทรง ลายไม่สลับ',[240,300,900,820,300,240]],
 ['hindR','ยืดขาหลัง (ขวา)','ต่อจากยืดตัว ตัวโน้มไปหน้า เหยียดขาหลังทีละข้างไปด้านหลัง ปลายเท้าชี้ เห็นอุ้งเท้าชมพู หลับตาตอนยืดสุด',[200,240,620,480,200,240,520,220]],
 ['hindL','ยืดขาหลัง (ซ้าย)','เหมือนยืดขาหลังหันขวา กลับรูปทรง ลายไม่สลับ',[200,240,620,480,200,240,520,220]],
 ['sniffR','ดม (ขวา)','ยืนก้มหัวลงชิดพื้น จมูกฟุดฟิด (ดมของในฉาก ดมเบาะก่อนนอน)',[220,160,220,160]],
 ['sniffL','ดม (ซ้าย)','เหมือนดมหันขวา กลับรูปทรง',[220,160,220,160]],
 ['knead','นวด ふみふみ','นั่งย่อตัว อุ้งเท้าหน้ายกกดสลับซ้ายขวา ตาหรี่อิ่มใจ คราง (ก่อนนอนบนเบาะ)',[260,200,260,200]],
 ['birdwatch','มองนก','เงยหน้ามองหน้าต่าง ตาโต หูตั้ง ปากสั่นแกะๆ ปลายหางกระตุก (นกชิมะเอนางะมาเกาะหน้าต่างห้อง)',[200,130,200,130]],
 ['startle','สะดุ้ง','กระโดดตัวลอย หูลู่ ตาโตกลม หางพองเป็นแปรง มี ! แล้วย่อตัวนิ่ง หูค่อยกลับ (รถไฟผ่านที่สถานี)',[180,260,900,600]],
 ['bask','นอนอาบแดด','หมอบตะแคงในแดดบนพื้น ตัวกลมนุ่ม หัวตั้งตรง หลับตาเป็นขีด - - ขาหน้าเรียววางซ้อนกัน หางโอบเลียบพื้น หายใจช้า (กลางวันในห้อง)',[900,900,900,900]],
 ['crouchR','หมอบซุ่ม (ขวา)','หมอบต่ำ ตาโต ก้นส่าย ปลายหางกระตุก (ซุ่มผีเสื้อในสวน)',[170,170,170,170]],
 ['crouchL','หมอบซุ่ม (ซ้าย)','เหมือนหมอบซุ่มหันขวา กลับรูปทรง',[170,170,170,170]],
 ['pounceR','กระโจน (ขวา)','ถีบขาหลังแล้วลอยยืดตัว ขาหน้าเหยียดไปข้างหน้า',[150,270]],
 ['pounceL','กระโจน (ซ้าย)','เหมือนกระโจนหันขวา กลับรูปทรง',[150,270]],
 ['pinR','ตะปบ (ขวา)','ลงพื้นหมอบ ขาหน้าเหยียดกดพื้น หัวก้มดูใต้อุ้งเท้า',[350,350]],
 ['pinL','ตะปบ (ซ้าย)','เหมือนตะปบหันขวา กลับรูปทรง',[350,350]],
 ['batR','ยกเท้าแตะ (ขวา)','หมอบ ยกเท้าหน้าข้างใกล้งออุ้งเท้า แล้วเหยียดไปแตะของตรงหน้า (แตะดารุมะ)',[260,380]],
 ['batL','ยกเท้าแตะ (ซ้าย)','เหมือนยกเท้าแตะหันขวา กลับรูปทรง',[260,380]],
 ['leapUpR','กระโดดขึ้นที่สูง (ขวา)','ถีบขาหลัง ตัวเอียงขึ้น ขาหน้าเอื้อมไปที่ขอบชั้น แล้วขาหน้าแตะขอบ (ขึ้นคอนโดแมว v195) หน้าเงยขึ้นนิดเดียว',[100,300,200]],
 ['leapUpL','กระโดดขึ้นที่สูง (ซ้าย)','เหมือนกระโดดขึ้นหันขวา กลับรูปทรง',[100,300,200]],
 ['lash','รำคาญ ขั้น 2','หูลู่ไปข้างหลัง คิ้วขมวด หางฟาดกว้างและเร็วจนกระทบพื้น (เตือนก่อนเดินหนี ไม่ขู่ ไม่โก่งหลัง)',[90,80,130,80]]];
const KEYS=INFO.map(i=>i[0]);
function draw(ctx,g){ctx.clearRect(0,0,W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]){ctx.fillStyle=g[y][x];ctx.fillRect(x,y,1,1)}}
// ---------- แกนของแอป: ไม่มีปุ่มหรือหน้าเดโม ----------
// ตัวช่วยวาดที่ไฟล์ของแต่ละชนิดใช้ (PixelCat.species) และร่างท่าในหน้าพรีวิว (_t.lib)
const LIB={sitCat,sdBox,sdEll,sdCap,sdTri,smin,ear,earPts,headMat,tail,flipPose,P,put,bean,eyeClosed,eyeSleepy,eyeHappy,mouth,openMouth,chevL,chevR,blush,zz,heart,sparkle,bowPart,accWear,omaP,omaK,AH,RAMP,EYE,IRIS,NOSE,BLUSH,FX,HEART,GOLD,RED,TEAR,TONGUE,DUST:()=>DUST,fr,get ACC(){return ACC},get IDLE(){return IDLE},get CO(){return CO}};
const S={theme:'light',coat:'cream',acc:'none',stage:1,sp:0,hold:''}; // stage = ร่างตามความสนิท 1–3 (จาก js/pet.js)
const cache={};
// ---------- ชนิดสัตว์ (docs/split/pets.md หัวข้อโครงระยะ 2) ----------
// ฉาก ตัวควบคุม และการแตะใช้ร่วมกันทุกชนิด · แต่ละชนิดลงทะเบียนภาพและค่าประจำชนิดด้วย PixelCat.species(เลข M.pet.sp, lib => ({...}))
//   name ชื่อ · poses {ท่า: เฟรม → รูปทรง} (ใส่ท่า …R อย่างเดียวได้ ท่า …L กลับด้านให้) · dur {ท่า: [ms ต่อเฟรม]} · coats ลายขน · coat ลายเริ่มต้น · gait ระยะก้าว (hop = กระโดดแทนก้าว ดู hopStep) · draft = ยังวาดไม่ครบทุกท่า: ลงทะเบียนได้ แต่เรียกท่าที่ขาดแล้ว error
//   voice เสียงของแมว → เสียงของชนิดนี้ · beg ท่าตอนขออาหาร · hold [x, y] จุดจับตอนเริ่มยกเทียบมุมซ้ายบนของภาพท่านั่ง (ไม่ใส่ = ของแมว) ท่า hang(f, มุม, พับ, หน้า, ดิ้น, แบบ) หมุนรอบ HANG_X HANG_Y · holds ท่าอุ้มแบบพิเศษ { รหัส: ชื่อ } เลือกด้วย mount({ hold }) ต้องมีท่า land_<รหัส> · chase = เห็นผีเสื้อแล้ววิ่งไปดม แทนการซุ่มตะปบ · off พฤติกรรมที่ชนิดนี้ไม่มี (คีย์ของ BEHAV)
//   toys = ตัวตั้งของเล่นของชนิดนี้เอง toys(CTL) → { go arrive idle down reset step(dt) key(A) inside(ท่า) pose(ท่า) acc(ของที่ใส่) clip(c) unclip(c,sk) back(c,sk,A) front(c,sk,A) } และที่ออนเซ็น bath(อยู่ในถังเลยไหม) wash(ผืนผ้าใบ, ค่า) · มีช่องนี้ = ห้องไม่วาดของเล่นแมว และไม่ต้องมีท่าเล่นของแมว (คีย์ของที่ซื้อใช้ชุดเดียวกัน: ball wand tower)
// BEHAV = ท่าที่ใช้เฉพาะพฤติกรรมนั้น ปิดพฤติกรรมแล้วไม่ต้องมีท่า · ท่าอื่นทุกท่าใน KEYS ต้องมีครบ
const JUMP=['crouchR','crouchL','pounceR','pounceL','pinR','pinL'],BEHAV={hunt:JUMP,ball:JUMP,wand:['crouchR','pounceR','pinR'],tower:['crouchL','crouchR','pounceR','leapUpR','leapUpL'],daruma:['crouchR','batR','batL'],knead:['knead'],lift:['hang','land']},NOTUSED=['loaf'],OWNTOY=['ball','wand','tower'];
const SPS={0:{name:'แมว',poses:POSES,coats:COATS,coat:'cream',voice:t=>t,beg:'curious',off:{}}},spOf=n=>SPS[n]||SPS[0],SX=()=>spOf(S.sp);
function species(n,def){const X={beg:'curious',off:{},voice:t=>t,...def(LIB)},own=new Set(Object.values(BEHAV).flat()),need=new Set(KEYS.filter(k=>!own.has(k)&&!NOTUSED.includes(k)));
 Object.entries(BEHAV).forEach(([b,L])=>{if(!X.off[b]&&!(b==='hunt'&&X.chase)&&!(X.toys&&OWNTOY.includes(b)))L.forEach(k=>need.add(k))});need.add(X.beg);X.poses={...X.poses};X.dur={...X.dur};
 KEYS.filter(k=>/L$/.test(k)).forEach(k=>{const r=k.replace(/L$/,'R');if(!X.poses[k]&&X.poses[r]){X.poses[k]=f=>flipPose(X.poses[r](f));X.dur[k]=X.dur[r]}});
 const miss=[...need].filter(k=>!X.poses[k]);if(miss.length&&!X.draft)throw new Error(`ชนิดสัตว์ "${X.name}" ขาดท่า: ${miss.join(' ')} · วาดให้ครบ หรือปิดพฤติกรรมใน off`);
 const nd=[...need].filter(k=>X.poses[k]&&!BEHAV.lift.includes(k)&&!X.dur[k]);if(nd.length)throw new Error(`ชนิดสัตว์ "${X.name}" ขาดจังหวะเฟรม (dur) ของท่า: ${nd.join(' ')}`);
 if(!X.coats[X.coat])throw new Error(`ชนิดสัตว์ "${X.name}" ไม่มีลายเริ่มต้น "${X.coat}" ใน coats`);if(X.toys)X.toys=X.toys(CTL());SPS[n]=X}
function frame(k,f,tm,coat=S.coat,acc=S.acc,idle=null,sp=S.sp){const key=[tm,coat,acc,k,f,idle,sp].join('|');if(cache[key])return cache[key];const X=spOf(sp);
 if(!X.poses[k])throw new Error(`ชนิดสัตว์ "${X.name}" ไม่ได้ลงทะเบียนท่า "${k}"`);
 applyTheme(tm);CO=X.coats[coat]||X.coats[X.coat];ACC=acc;IDLE=idle;try{return cache[key]=render(X.poses[k](f))}finally{IDLE=null}}
const RM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches; // ผู้ใช้ปิดแอนิเมชันในระบบ: นั่งนิ่ง (ยังแตะได้)
let playing=!RM;
// ท่าที่ใช้ท่าย่อยแบบสุ่มได้ (สร้างจาก sitCat) และช่วงเวลาสุ่มของแต่ละท่าย่อย (ms)
// ท่าย่อยแบบสุ่ม: blink กะพริบ · twitchL/twitchR หูกระดิกข้างเดียว สองทีติดกันแบบแมวจริง (สุ่มข้าง) · flick สะบัดปลายหาง
// ตอนนอน (ขด หมอบ นอนหงาย) มีแค่หูกระดิกกับปลายหางกระตุก และนานกว่าตอนตื่น
const AWAKE=['sit','think','read','happy','sad','eat','shy','curious','standR','standL','turnR','turnL'],ASLEEP=['curl','loaf','belly','doze','bask'];
const IDLES={blink:{every:[2500,6500],len:140},twitch:{every:[9000,20000],sleep:[12000,28000],len:300,on:[[0,90],[170,280]]},flick:{every:[4500,10000],sleep:[15000,32000],len:320}};
const IDLE_FOR=Object.fromEntries([...AWAKE.map(k=>[k,['blink','twitch','flick']]),...ASLEEP.map(k=>[k,k==='doze'?['twitch']:['twitch','flick']])]),IDLE_NAMES=['blink','twitchL','twitchR','flick']; // สัปหงก: หางโอบหน้าเท้า ไม่สะบัด
const rnd=([a,b])=>a+Math.random()*(b-a);
// เลือกท่าย่อยของผืนผ้าใบนี้ตามเวลาจริง: แต่ละผืนสุ่มของตัวเอง แมวจึงไม่กะพริบพร้อมกันทุกตัว
function idleAt(o,now){const ok=IDLE_FOR[o.k];if(!ok||!playing)return null;const sl=ASLEEP.includes(o.k);o.ev=o.ev||{};
 const sched=n=>{o.ev[n]=now+rnd(sl&&IDLES[n].sleep||IDLES[n].every);if(n==='twitch')o.side=Math.random()<.5?'L':'R'};
 for(const n of ok){const c=IDLES[n];if(o.ev[n]==null)sched(n);const t=o.ev[n];
  if(now>=t+c.len){sched(n);if(n==='blink'&&Math.random()<.25)o.ev[n]=now+180}
  else if(now>=t){if(c.on&&!c.on.some(([a,b])=>now-t>=a&&now-t<b))continue;return n==='twitch'?'twitch'+o.side:n}}
 return null}
const frameAt=(dur,t)=>{const T=dur.reduce((a,b)=>a+b,0);t%=T;for(let i=0;i<dur.length;i++){if(t<dur[i])return i;t-=dur[i]}return 0};
const SW=160,SH=90,FLOOR=85,CY=FLOOR-44,XMIN=-2,XMAX=SW-46,CUSH=12,GAIT={walk:{v:12,step:WALK_STEP,n:WALK_N},run:{v:84,step:RUN_STEP,n:RUN.length}}; // step: ระยะต่อเฟรม (เดิน = ระยะที่เท้าบนพื้นถอย เท้าจึงไม่ไถล)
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
 boxOn=()=>PLACE==='room'&&(PARCEL||boxDay()),bkey=()=>(boxOn()?'|box':'')+(PLACE==='room'&&!LAMP?'|nolamp':'')+(toyOn('tower')?'|tower':'')+(PLACE==='room'?[...DECOR].filter(k=>k!=='daruma').sort().map(k=>'|'+k).join(''):''); // bkey ต่อท้ายรหัสแคชของฉาก (คอนโด พรม ต้นไม้ โปสเตอร์อยู่ในภาพฉากหลัง)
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
// CTL = ของในตัวควบคุมที่ช่อง toys ใช้ได้ · wall = ขอบขวาที่ของกลิ้งไปถึง (ดารุมะกั้น) · now = เวลาของฉาก (ms)
const CTL=()=>({cat,play,goTo,setMode,say,talking,rr,clamp,dayPart,groom,pose:catPose,has:toyHas,place:()=>PLACE,wearing:()=>S.acc,playing:()=>playing,frame,draw,dustPts,dustAt,redraw:()=>{sLast=''},wall:()=>decorOn('daruma')?DEC.daruma.x-9:136,now:()=>NOW??Date.now(),FLOOR,CY,XMIN,XMAX,rect,blob,dot,canv});
function toyStep(dt){if(BALL.v){const s=dt/1000,v=BALL.v,nv=Math.sign(v)*Math.max(0,Math.abs(v)-BALL_A*s),dx=(v+nv)/2*s;BALL.x+=dx;BALL.roll+=Math.abs(dx)/2;BALL.v=nv; // กลิ้งช้าลงเรื่อยๆ ชนขอบห้องแล้วเด้งกลับครึ่งหนึ่ง
  const R=decorOn('daruma')?DEC.daruma.x-9:136;if(BALL.x<8||BALL.x>R){if(BALL.x>R&&decorOn('daruma'))DARU.v+=BALL.v*.06;BALL.x=clamp(BALL.x,8,R);BALL.v=-BALL.v*.5}}
 if(DARU.a||DARU.v){for(let r=dt;r>0;r-=5){const h=Math.min(5,r)/1000;DARU.v+=(-DARU_W*DARU_W*DARU.a-2*DARU_Z*DARU_W*DARU.v)*h;DARU.a+=DARU.v*h} // หมุนกลับตั้งตรงแบบสปริงมีแรงหน่วง
  if(Math.abs(DARU.a)<.002&&Math.abs(DARU.v)<.01){DARU.a=0;DARU.v=0}}
 if(WAND.amp>.01){WAND.ph+=dt/1000*2*Math.PI*1.6;WAND.amp*=Math.exp(-dt/1400)}else WAND.amp=0}
const toyA=()=>({ball:toyOn('ball')?{x:BALL.x,b:TOY.ball.b,roll:Math.floor(BALL.roll)}:null,wand:toyOn('wand')?{...TOY.wand,sw:WAND.amp*Math.sin(WAND.ph),pull:WAND.pull}:null,dar:decorOn('daruma')?{...DEC.daruma,a:DARU.a}:null});
// ของที่ตกลงมาตามฤดู: กลีบซากุระ ใบเมเปิล หิมะ · เส้นทางคิดจากนาฬิกาฉากล้วน (ไม่เก็บสถานะ เปิดกี่ครั้งก็ตรงกัน) · ปิดแอนิเมชัน = ไม่มี
// R = [x, y, กว้าง, สูง] ช่วงที่ตก · ok(x,y) = วาดเฉพาะจุดที่ผ่าน (หน้าต่าง: เฉพาะพิกเซลที่เป็นฟ้า ไม่ทับกรอบ ม่าน เมฆ)
const FALLC={spring:[['#f7c4d2','#ec9fb5'],['#b98399','#9c6a80']],autumn:[['#e8735a','#c9533f','#f0a05a'],['#93473a','#76382e','#a0663e']],winter:[['#ffffff','#eef3f8'],['#dde5f0','#b8c4d6']]};
function fall(c,A,se,[x0,y0,w,h],n,ok){if(!A.P||!FALLC[se]||!falling(se,A.ms))return;const C=FALLC[se][A.sk==='dark'?1:0],wi=se==='winter';
 for(let i=0;i<n;i++){const T=(wi?11000:se==='spring'?13000:9000)+(i*7919)%6000,p=(A.ms/T+i*.618)%1,
  rx=(((i*37.7)%w+p*w*(wi?.1:.35)+Math.sin(A.ms/(650+i*53)+i)*(wi?1.3:2.6))%w+w)%w,x=Math.floor(x0+rx),y=Math.floor(y0+p*h),f=((A.ms/(wi?400:260))+i)|0;
  const P=wi?(i%5?[[0,0]]:[[0,0],[1,0],[0,1],[1,1]]):se==='spring'?(f%2?[[0,0],[1,0]]:[[0,0],[0,1]]):(f%2?[[0,0],[1,0],[0,1]]:[[1,0],[0,1],[1,1]]);
  c.fillStyle=C[i%C.length];P.forEach(([u,v])=>{if(!ok||ok(x+u,y+v))c.fillRect(x+u,y+v,1,1)})}}
// หน้ากากช่องฟ้าของภาพแคช: พิกเซลที่เป็นสี sky/sky2 พอดี (แคชต่อผืนผ้าใบ)
const MASKS=new WeakMap();function skyMask(v,k){let m=MASKS.get(v);if(m)return m;const d=v.getContext('2d').getImageData(0,0,SW,SH).data,S=[k.sky,k.sky2].filter(x=>x&&x[0]==='#').map(x=>parseInt(x.slice(1,7),16));
 m=new Uint8Array(SW*SH);for(let i=0;i<SW*SH;i++)if(d[i*4+3]===255&&S.includes((d[i*4]<<16)|(d[i*4+1]<<8)|d[i*4+2]))m[i]=1;MASKS.set(v,m);return m}
const fallIn=(c,k,A,se,R,n)=>{if(!A.P||!FALLC[se]||!falling(se,A.ms))return;const M=skyMask(layer('bg',A.sk),k);fall(c,A,se,R,n,(x,y)=>x>=0&&y>=0&&x<SW&&y<SH&&M[y*SW+x])};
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

const { SEA, MKCOL, mkBg, mkLive, mkFg, mkTick, RSEA, roomBg, roomFg, roomLive, roomTick, roomLight, roomExt, GCOL, GSEA, gardenFar, gardenMid, gardenBg, gardenLive, gardenFg, gardenFront, gardenTick, KCOL, KSEA, cafeBg, cafeLive, cafeFg, cafeFront, cafeTick, TCOL, TSEA, stationFar, stationMid, stationBack, stationBg, stationFg, stationFront, stationTick, KBCOL, KBSEA, kbBg, kbLive, kbFg, kbTick, CLCOL, CLSEA, clBg, clLive, clFg, clTick, JNCOL, JNSEA, jnFar, jnMid, jnBg, jnLive, jnFg, jnFront, jnTick, ONSCOL, ONSSEA, onsFar, onsMid, onsBg, onsLive, onsFg, onsFront, onsTick, birdAt, BIRD_ON, BIRD_T, trainX, TRAIN_T, sunSkew, bflyAt, shishiA, moonGlow , TKYCOL, TKYSEA, tkyMid, tkyBg, tkyFg } = PixelScenes({ dot, rect, SW, SH, blob, moonSky, moonXY, cloudImg, poly, stem, boxOn, toyOn, TOY, decorOn, lampOn, DEC, limb, BOX, clamp, moonAt, moonIdx, season, fallIn, falling, sky, wood, clumpPad, ring, fall, cloudKey, monLeaf, snowDay }); // ฉาก 8 สถานที่อยู่ js/scenes.js
// poi = จุดของในฉากระดับพื้นที่แมวเดินไปดม (x ของขอบของ จมูกจะแตะตรงนั้น)
const SCENES={room:{pal:SCOL,sea:RSEA,bg:roomBg,fg:roomFg,bed:CUSH,live:roomLive,tick:roomTick,over:roomLight,ext:roomExt,poi:[66,79,100,120,138]},
 garden:{pal:GCOL,sea:GSEA,far:gardenFar,air:clouds,mid:gardenMid,bg:gardenBg,live:gardenLive,fg:gardenFg,front:gardenFront,tick:gardenTick,bed:null,poi:[18,30,72,88,98,122,128]},
 cafe:{pal:KCOL,sea:KSEA,bg:cafeBg,live:cafeLive,fg:cafeFg,front:cafeFront,tick:cafeTick,bed:null,poi:[24,98,118,138]},
 station:{pal:TCOL,sea:TSEA,far:stationFar,air:clouds,mid:stationMid,back:stationBack,bg:stationBg,fg:stationFg,front:stationFront,tick:stationTick,bed:null,poi:[21,31,96,128,145]},
 konbini:{pal:KBCOL,sea:KBSEA,bg:kbBg,live:kbLive,fg:kbFg,tick:kbTick,bed:null,poi:[42,47,104,108,142]},
 classroom:{pal:CLCOL,sea:CLSEA,bg:clBg,live:clLive,fg:clFg,tick:clTick,bed:null,poi:[33,64,98,124,130]},
 shrine:{pal:JNCOL,sea:JNSEA,far:jnFar,air:clouds,mid:jnMid,bg:jnBg,live:jnLive,fg:jnFg,front:jnFront,tick:jnTick,bed:null,poi:[13,49,62,90,116,140]},
 onsen:{pal:ONSCOL,sea:ONSSEA,far:onsFar,air:clouds,mid:onsMid,bg:onsBg,live:onsLive,fg:onsFg,front:onsFront,tick:onsTick,bed:null,poi:[26,44,70,96,118,140]},
 market:{pal:MKCOL,sea:TSEA,far:stationFar,air:clouds,mid:stationMid,bg:mkBg,live:mkLive,fg:mkFg,tick:mkTick,bed:null,poi:[8,48,70,74,122]},
 tokyo:{pal:TKYCOL,sea:TKYSEA,far:stationFar,air:clouds,mid:tkyMid,bg:tkyBg,fg:tkyFg,bed:null,poi:[20,72,112,140]}};
// ของตามฤดู/เวลา (js/scenes-season.js): ผืนต่อของฉากสูงทุกที่ยกเว้นห้อง (ห้องใช้ roomExt) · deco วาดท้าย live (สถานีไม่มี live จึงใช้ deco แทน)
Object.entries(SEA.ext).forEach(([id,f])=>{if(SCENES[id]&&!SCENES[id].ext)SCENES[id].ext=f});
Object.entries(SEA.deco).forEach(([id,f])=>{const s=SCENES[id];if(!s)return;const o=s.live;s.deco=f;s.live=o?(c,k,A)=>{o(c,k,A);f(c,k,A)}:f});
let PLACE='room';const SCN=()=>SCENES[PLACE]||SCENES.room;
// ฉากสูงขึ้น (หน้าแรก iPad แนวตั้ง · js/pet.js hTall · เจ้าของเลือกแบบ ก รอบสอง 2026-12-17): ผืนต่อ 160×(top+90+bot) อยู่หลังฉากเดิม วาดใหม่เมื่อที่ ช่วงเวลา ฤดู ธีม เปลี่ยน
// ฉากที่มี ext วาดเอง (ห้อง) แล้วย้อมแสงอุ่นเหมือนฉาก · ที่อื่นต่อสีจากขอบฉากที่วาดเสร็จแล้ว (รวมแสงอุ่น/กลางคืนแล้ว): มีฟ้า (far) = ฟ้าบน เมฆ/ดาว ดินล่างเป็นจุด · ในอาคาร = ผนังบนมีบัวเพดาน พื้นล่างเป็นแผ่นไม้
let EXT=null,EXK='';
const extRgb=c=>c.match(/\d+/g).map(Number),extHex=(a,f=1)=>'rgb('+a.map(v=>Math.max(0,Math.min(255,Math.round(v*f)))).join(',')+')';
function extDraw(td,sk,s,pal,A){if(EXT.side!=null)return EXT.c.isConnected&&SEA.wide.draw(EXT.c,PLACE,s,pal,A,{n:EXT.side,top:EXT.top,bot:EXT.bot},cv,WARM[td],td+bkey());const{c,top,bot}=EXT,id=[PLACE,sk,season(),bkey(),top,bot,new Date(A.ms).toDateString()].join('|');if(id===EXK||!c.isConnected)return;EXK=id;const H=top+SH+bot;c.width=SW;c.height=H;const x=c.getContext('2d');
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
const LAST={};function layer(n,tm){const ms=NOW??Date.now(),base=PLACE+'|'+n+'|'+tm+'|'+season(ms)+bkey(),id=tm==='dark'?base+'|'+moonKey(ms):base;if(bgC[id])return bgC[id];
 if(LAST[base]&&LAST[base]!==id)delete bgC[LAST[base]];LAST[base]=id;MOON=moonAt(ms);const s=SCN(),v=canv();s[n](v.getContext('2d'),palOf(s,tm));return bgC[id]=v}
// ฉากหลังรวมทุกชั้นแบบนิ่ง (เมฆตำแหน่งเริ่ม ไม่มีรถไฟ) ใช้ในชุดทดสอบและภาพ Design System
function sceneBg(tm){const id=PLACE+'|all|'+tm+'|'+season()+bkey()+(tm==='dark'?'|'+moonKey(NOW??Date.now()):'');if(bgC[id])return bgC[id];const s=SCN(),v=canv(),c=v.getContext('2d'),A={t:0,ms:0,d:new Date(2026,0,1,12),P:false,td:'day',sk:tm};
 if(s.far)c.drawImage(layer('far',tm),0,0);if(s.air)s.air(c,palOf(s,tm),A);if(s.mid)c.drawImage(layer('mid',tm),0,0);c.drawImage(layer('bg',tm),0,0);return bgC[id]=v}
function sceneFg(tm){const id=PLACE+'|'+tm+'|'+season()+bkey();if(fgC[id])return fgC[id];const s=SCN(),k=palOf(s,tm),v=canv(),c=v.getContext('2d');s.fg(c,k);
 // เส้นขอบรอบฉากหน้า ให้เข้าชุดกับแมว
 const d=c.getImageData(0,0,SW,SH),A=(x,y)=>x>=0&&y>=0&&x<SW&&y<SH&&d.data[(y*SW+x)*4+3]>0,o=[];
 for(let y=0;y<SH;y++)for(let x=0;x<SW;x++)if(!A(x,y)&&(A(x+1,y)||A(x-1,y)||A(x,y+1)||A(x,y-1)))o.push([x,y]);o.forEach(([x,y])=>rect(c,x,y,1,1,k.line));return fgC[id]=v}
const cat={x:52,dir:1,mode:'sit',t:0,dur:2500,dist:0,target:52,then:null,k:'sit'};
const rr=(a,b)=>a+Math.random()*(b-a),DUR=Object.fromEntries(INFO.map(i=>[i[0],i[3]]));SPS[0].dur=DUR;SPS[0].gait=GAIT;
function setMode(m,dur=0){if(m==='sit')dur*=pk('sit');else if(m==='nap'||m==='curl')dur*=pk('nap');cat.mode=m;cat.t=0;cat.dur=dur;cat.ev=null} // นิสัยยืด/ย่อเวลานั่งและงีบ
function goTo(tx,then,run=false){if(cat.on){const a=[tx,then,run];return toyDown(()=>goTo(...a))} // อยู่บนคอนโด: กระโดดลงก่อนแล้วค่อยเดินไป
 cat.bs=0;cat.target=Math.round(clamp(tx,XMIN,XMAX));cat.then=then;cat.run=run;if(cat.target===Math.round(cat.x)){cat.x=cat.target;cat.str=0;arrive();return}cat.dir=cat.target>cat.x?1:-1;setMode('turnOut',run?120:260)}
// วิ่งดีด: วิ่งไปเกือบสุดอีกฝั่งของห้อง แล้ววิ่งกลับมาครึ่งทาง
function zoom(){const far=cat.x<(XMIN+XMAX)/2?XMAX-rr(0,8):XMIN+rr(0,8);goTo(far,'zoom2',true)}
function arrive(){if(cat.then==='foot'){cat.then='sit';cat.dir=-1;return play([{d:3200,k:'turnL',f:0,go:()=>say([['ぽかぽか…',1600]])}],()=>setMode('bask',rr(20000,32000)))} // บ่อแช่เท้า: หันหน้าเข้าบ่อ แล้วหมอบอุ่นๆ ข้างบ่อ
 if(cat.then==='ball'||cat.then==='wand'||cat.then==='tower'||cat.then==='daruma'||cat.then==='tub')return toyArrive();if(cat.then==='zoom2'){cat.then='sit';const tx=(XMIN+XMAX)/2+rr(-20,20);cat.target=Math.round(tx);cat.dir=cat.target>cat.x?1:-1;setMode('skid',220);return}
 if(cat.then==='beg'){cat.then='sit';cat.beg=1;cat.pose=SX().beg;setMode('pose',1300);return say([['ニャー',1200],['ゴロゴロ…',1800]])} // ขออาหาร: เงยหน้ามองแล้วร้อง จากนั้นถูหัวคราง (pose จบ → pet)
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
function rouse2(){cat.wk=0;const st=Math.random()<.6,pw=PLW[PLACE]||{},wy=wary(),tw=k=>((PS.w||{})[k]??1)*(pw[k]??1)*(1+((WARYW[k]??1)-1)*wy), // คิดตามนิสัย × สถานที่ × ช่วงปรับตัว เหมือน decide()
  zw=Math.min(2,tw('zoom')),cw=Math.min(2.5,tw('come')),r=Math.random()*(.75+.15*cw+.1*zw); // เลียขน .35 / เดินมาหา .15 / นั่ง .40 / วิ่งดีด .10 (ขี้อายแทบไม่เดินมาหา ขี้เซาแทบไม่วิ่ง)
 if(r<.35)return st?stretchHere('groom'):groom();
 if(r<.35+.15*cw){cat.str=st;return goTo((XMIN+XMAX)/2+rr(-10,10),'come')}
 if(r>=.75+.15*cw){cat.str=st;return zoom()}
 if(st)return stretchHere('sit');setMode('sit',rr(3000,6000))}
function yawn(){setMode('yawn',GT('yawn'));if(!talking()&&Math.random()<.5)say([['ふわぁ〜',1300]])}
// ยืดตัวอยู่กับที่: หันข้างไปทางกลางฉาก ยืดตัว แล้วหันกลับมานั่ง (turnIn → arrive)
function stretchHere(then){cat.then=then;cat.target=Math.round(cat.x);cat.str=1;cat.run=false;cat.dir=cat.x<(XMIN+XMAX)/2?1:-1;setMode('turnOut',260)}
// ทักทายตามเวลาที่หายไป (Eriksson 2017: หายนานทักแรงขึ้น · หางตั้งเดินเข้าหา = ทักทายเป็นมิตร)
// ไม่ถึง 30 นาที: ไม่ทำอะไรพิเศษ · 30 นาที–4 ชม.: เดินหางตั้งมากลางห้อง ดีใจ ฟอง ニャッ♪ (ถ้าหลับอยู่ ปล่อยหลับต่อ) · 4 ชม.ขึ้นไป: หลับอยู่ก็ตื่นก่อน แล้วเดินหางตั้งมา ดีใจนานขึ้น ニャー！→ゴロゴロ…
// ปิดแอนิเมชัน: ไม่เดิน แค่ขึ้นฟองคำพูด
function greet(ms){if(!(ms>=18e5))return;const g=ms>=144e5?2:1,asleep=cat.mode==='curl'||cat.mode==='loaf'||cat.mode==='nap';cat.greet=g;
 if(!cv||!cv.isConnected){pendGreet=ms;return}
 if(!playing)return say(g>1?[['ニャー！',1500]]:[['ニャッ♪',1500]]);
 if(asleep){if(g<2)return;cat.after='greet';return setMode('wake',1400)}greetGo()}
function greetGo(){goTo((XMIN+XMAX)/2+rr(-14,14),'greet')}
// ขออาหาร (รายงานพฤติกรรมข้อ 12): กดให้อาหารตอน Energy ไม่พอ แทนท่าเศร้า แมวเดินหางตั้งมานั่งกลางฉากใกล้ผู้ใช้ เงยหน้ามอง「ニャー」 แล้วถูหัวคราง「ゴロゴロ…」
// เหมียวของแมวโตส่วนใหญ่ส่งถึงคน (Nicastro 2004) · เสียงครางตอนขออาหารมีเสียงร้องแฝง (McComb 2009 หลักฐานแข็ง) · ไม่ใช้ท่าเศร้า เพราะความหิวของสัตว์เลี้ยงไม่ใช่ความผิดของผู้ใช้
// หลับอยู่ = ตื่นก่อน · ปิดแอนิเมชัน = ไม่เดิน แค่เงยหน้ามองกับฟองคำพูด
function beg(woke){if(!woke&&SLEEPM[cat.mode]){cat.after='beg';return cat.mode==='wake'?0:setMode('wake',1400)}cat.lv=0; // woke = เรียกจากตอนตื่นเสร็จ จึงข้ามการเช็กว่าหลับอยู่
 if(!playing){act(SX().beg,2600);return say([['ニャー',1200],['ゴロゴロ…',1400]])}
 goTo((XMIN+XMAX)/2+rr(-10,10),'beg')}
const GT=k=>SX().dur[k].reduce((a,b)=>a+b,0);function groom(k='groom'){cat.gk=k;setMode('groom',GT(k)*2)} // เริ่มที่อุ้งเท้าหน้า/หน้าเสมอ แล้วต่อขาหลัง 60% (เลียไล่จากหัวลงหาง Eckstein & Hart 2000)
// เล่นท่าใดก็ได้ใน INFO ตามเวลาที่กำหนด แล้วกลับมานั่ง (ไว้ผูกกับเหตุการณ์ในแอป เช่น ตอบถูก = act('happy',1600))
function act(k,ms){cat.pose=k;cat.beg=0;setMode('pose',ms)}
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
function sceneW(){const E=env(),o={};if(PLACE==='garden'){const b=bflyAt(E);if(b&&b.x<SW-6&&b.x>10)o.hunt=7}
 if(PLACE==='room'&&E.P&&E.td!=='night')o.bask=E.td==='day'?(dayPart()==='noon'?16:10):5;
 if(boxOn()){if(BOX_SEEN!==boxKey())o.boxsniff=14;else o.box=dayPart()==='noon'||dayPart()==='night'?8:6}
 if(PLACE==='room'&&E.P&&!cat.on){const dp=dayPart(),h=(PS.w||{}).hunt??1,tw=dp==='tw'?1.5:dp==='night'?.5:1; // ของเล่น: เล่นไล่จับคึกสุดเช้า/เย็น นิสัยชอบล่าเล่นบ่อย · ขึ้นคอนโดไปนั่ง/นอนที่สูงบ่อยตอนเที่ยงและกลางคืน
  if(toyHas('ball'))o.ball=5*h*tw;if(toyHas('wand'))o.wand=4*h*tw;if(toyHas('tower'))o.tower=dp==='noon'||dp==='night'?6:4;if(decorOn('daruma'))o.daruma=3*h*tw}
 return o} // กล่องใหม่วันนี้: ไปดมก่อน แล้วค่อยมุด
function hunt(){const b=bflyAt(env());if(!b||b.x>SW-6){return setMode('sit',rr(2500,4000))}const c=cat.x+24,d=b.x>c?1:-1;
 if(SX().chase){cat.sd=d;cat.str=0;return goTo(b.x-(d>0?46.5:1.5),'sniff',true)} // วิ่งไปหาผีเสื้อแล้วหยุดดม
 let T=clamp(d>0?b.x-62:b.x+14,XMIN,XMAX); // จุดซุ่ม: หัวห่างผีเสื้อราว 18 px (หันขวาหัวอยู่ที่ x+44 หันซ้ายที่ x+4)
 if(Math.abs(T-cat.x)<6){cat.dir=d;cat.hunt=1;cat.run=false;cat.str=0;return setMode('turnOut',220)} // อยู่ที่จุดซุ่มแล้ว: หันข้างแล้วหมอบเลย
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
 const W=Object.entries({...DAYW[dayPart()],...sceneW()}).filter(([k])=>!SX().off[k]).map(([k,v])=>[k,v*((PS.w||{})[k]??1)*(pw[k]??1)*(1+((WARYW[k]??1)-1)*wy)*jit(k)*(k==='sniff'?1+1.5*novel():1)]);let r=Math.random()*W.reduce((a,b)=>a+b[1],0); // น้ำหนักตามช่วงเวลา × นิสัย × สถานที่ × ช่วงปรับตัว × อารมณ์รายวัน
 for(const[k,v]of W){if((r-=v)>=0)continue;
  if(k==='come')return goTo((XMIN+XMAX)/2+rr(-10,10),'come');
  if(k==='bed'&&SCN().bed!=null)return goTo(SCN().bed,'sleep');if(k==='nap'||k==='bed')return setMode('nap',rr(8000,14000));if(k==='zoom')return zoom();if(k==='groom')return groom();
  if(k==='watch'){cat.pose='curious';return setMode('pose',rr(3000,6000))}
  if(k==='ball'||k==='wand'||k==='tower')return toyGo(k);if(k==='daruma')return daruGo();
  if(k==='hunt')return hunt();if(k==='bask')return goTo(baskX(),'bask');if(k==='sniff')return sniffGo();
  if(k==='boxsniff'){cat.sbx=1;return sniffGo([BOX.x0,BOX.x1])}if(k==='box')return goTo(BOX.cx,'box');
  if(k==='walk'){if(Math.random()<Math.max(pk('hide',0),.35*wy))return goTo(XMAX-rr(0,6),'sit'); // ขี้อาย/ที่ไม่คุ้น: ไปแอบหลังของฉากหน้าฝั่งขวา (กระถาง พุ่มไม้ โต๊ะ เสา) โผล่แค่หัว
   let tx,n=0;do tx=rr(XMIN,XMAX);while(Math.abs(tx-cat.x)<24&&++n<20);return goTo(tx,'sit')}break}
 setMode('sit',rr(2500,5000))}
// ---------- เล่นของเล่นในห้อง ----------
// ท่าเล่นเป็นเส้นเวลา cat.sq: { d ms, k ท่า, f เฟรม (fu(u) = เฟรมตามช่วงเวลา · ไม่ใส่ = เล่นตามจังหวะท่า), x1 จุดปลาย, y1 เส้นเท้าปลายทาง, pk จุดสูงสุดตอนลอย, go ทำตอนเริ่ม }
// ลอยตัว d = airT() เท่ากับเวลาที่ตกจริงตามความสูง (ไม่ค้างกลางอากาศ) · cat.ey = สูงจากพื้น · cat.on = 'tower' ตอนอยู่บนคอนโด
function play(sq,end){cat.sq=sq;cat.sqI=-1;cat.sqEnd=end;nextSq()}
function nextSq(){const q=cat.sq[++cat.sqI];if(!q){const e=cat.sqEnd;cat.sq=null;return e()}q.x0=cat.x;q.y0=FLOOR-(cat.ey||0);if(q.go)q.go();setMode('play',q.d)}
// ไปที่จุดเล่น: ลูกบอล = เท้าหน้าลงตรงลูกบอลพอดี (หันขวา x+47 หันซ้าย x+1) กระโจนมา 14 px · ไม้ตกแมว = ใต้ขนนก · คอนโด = ข้างคอนโดฝั่งขวา
function toyGo(k){if(!toyHas(k)||SX().off[k])return false;cat.str=0;if(SX().toys)return SX().toys.go(k);if(k==='ball'){const bx=Math.round(BALL.x),d=bx-61>=XMIN?1:-1,XL=d>0?bx-47:bx-1;cat.tb={d,XL};return goTo(XL-d*14,'ball')}
 if(k==='wand'){const XL=TOY.wand.fx-44;cat.tb={d:1,XL};return goTo(XL-10,'wand')}
 if(k==='tower'&&!cat.on)return goTo(TOY.tower.cx+2,'tower');setMode('sit',rr(2500,5000))}
// แตะดารุมะ: ไปหมอบหน้าดารุมะ ปลายเท้าที่เหยียดแตะขอบซ้ายของดารุมะพอดี
// แตะบ่อแช่เท้าออนเซ็น: เดินไปนั่งมุมขวาของบ่อ (หัวอยู่เหนือบ่อ SPOTS.onsen.foot)
const FOOT_X=86;function footGo(){if(PLACE!=='onsen')return false;cat.str=0;goTo(FOOT_X,'foot');return true}
// ออนเซ็นของชนิดที่มีถังอาบน้ำของตัวเอง (toys.bath): now = อยู่ในถังเลย (เพิ่งอาบเสร็จในหน้าต่าง) · ไม่ใส่ = เดินไปแล้วกระโดดลง
function bathGo(now){const T=SX().toys;return!!(PLACE==='onsen'&&T&&T.bath)&&T.bath(now)}
function daruGo(){cat.str=0;return goTo(DEC.daruma.x-48,'daruma')}
function toyArrive(){const k=cat.then,F=FLOOR;cat.then='sit';if(SX().toys&&k!=='daruma')return SX().toys.arrive(k);
 if(k==='daruma'){cat.dir=1; // หมอบเล็ง → ยกเท้างออุ้งเท้า → เหยียดแตะ ดารุมะเอนแล้วโยกกลับ → หมอบมองตาม
  return play([{d:rr(900,1400),k:'crouchR'},{d:260,k:'batR',f:0},{d:380,k:'batR',f:1,go:()=>{DARU.v+=DARU_KICK;if(!talking())say([['コロン',800]])}},{d:1500,k:'crouchR',f:0}],()=>setMode('turnIn',260))}
 if(k==='ball'){const{d,XL}=cat.tb,D=d>0?'R':'L',pk=F-5;cat.dir=d; // หมอบซุ่มก้นส่าย → ถีบ → ลอย 5 px → ตะปบโดน ลูกบอลกลิ้งออกไป → หมอบมองตาม
  return play([{d:rr(1300,1800),k:'crouch'+D},{d:100,k:'pounce'+D,f:0,x1:cat.x+d*2},{d:airT(F,F,pk)*1000,k:'pounce'+D,f:1,x1:XL,y1:F,pk},
   {d:1300,k:'pin'+D,go:()=>{BALL.v=d*BALL_V;if(!talking())say([['チリン♪',900]])}},{d:900,k:'crouch'+D}],()=>setMode('turnIn',260))}
 if(k==='wand'){const{XL}=cat.tb,pk=F-9;cat.dir=1;WAND.amp=Math.max(WAND.amp,.6); // ขนนกแกว่ง → เอียงหัวมอง → หมอบซุ่ม → กระโจนขึ้น 9 px → ตะปบขนนกลงพื้น → ปล่อย ขนนกเด้งแกว่ง
  return play([{d:1400,k:'curious',f:0},{d:1100,k:'crouchR'},{d:100,k:'pounceR',f:0},{d:airT(F,F,pk)*1000,k:'pounceR',f:1,x1:XL,y1:F,pk},{d:1300,k:'pinR',go:()=>{WAND.pull=1}}],
   ()=>{WAND.pull=0;WAND.amp=1;setMode('turnIn',260)})}
 const T=TOY.tower,top=T.b-T.top,xt=T.cx-24,pk=top-5;cat.dir=-1; // มองวัดระยะ → ย่อตัวสะสมแรง → ถีบ → ลอยเป็นเส้นโค้งเลยขอบ 5 px (ท่ากระโดดขึ้นที่สูง: ลอยเอื้อม แล้วขาหน้าแตะขอบ) → ลงแล้วย่อรับแรง → นั่ง
 play([{d:1200,k:'curious'},{d:700,k:'crouchL'},{d:100,k:'leapUpL',f:0},{d:airT(F,top,pk)*1000,k:'leapUpL',fu:u=>u<.72?1:2,x1:xt,y1:top,pk},{d:300,k:'crouchL',f:0,go:()=>{cat.on='tower'}}],
  ()=>{cat.x=T.cx-27;cat.dir=1;setMode('sit',rr(4000,8000))})}
// บนคอนโด: นอนที่สูง (เที่ยง/กลางคืนบ่อย) เลียขน นั่งมองต่อ หรือกระโดดลง
function topDecide(){if(SX().toys)return SX().toys.idle();const n=dayPart()==='noon'||dayPart()==='night',r=Math.random();if(r<(n?.45:.25))return setMode('curl',rr(20000,32000));if(r<(n?.6:.45))return groom();
 if(r<(n?.75:.7))return setMode('sit',rr(4000,8000));toyDown(()=>setMode('sit',rr(2500,5000)))}
// กระโดดลง: ย่อตัวที่ขอบ → ถีบ → ลอยขึ้นนิดแล้วตก (ท่ากระโจน) → ลงพื้นย่อรับแรง
function toyDown(then){if(SX().toys)return SX().toys.down(then);const T=TOY.tower,top=T.b-T.top,pk=top-3,F=FLOOR;cat.dir=1;
 play([{d:400,k:'crouchR',x1:T.cx-24},{d:100,k:'pounceR',f:0},{d:airT(top,F,pk)*1000,k:'pounceR',f:1,x1:T.cx-2,y1:F,pk,go:()=>{cat.on=null}},{d:250,k:'crouchR',f:0}],()=>{cat.ey=0;then()})}
function toyReset(){if(!cat.on&&cat.mode!=='play')return;cat.on=null;cat.ey=0;cat.sq=null;WAND.pull=0;if(SX().toys)SX().toys.reset();setMode('sit',rr(2500,5000))}
// กระโดดแทนการก้าว (gait.walk/run = { len, hop:[{ d ms, a } ก่อนลอย · { d } ลอย · { d, z } หลังลง] }): เท้าอยู่กับพื้นตัวเลื่อนทีละ px ตามภาพ (a จากจุดเริ่ม · z ก่อนถึงจุดลง) ช่วงลอยเลื่อนต่อเนื่อง
// แบ่งระยะที่เหลือเป็นจำนวนครั้งเต็ม ลงตรงเป้าพอดี ไม่หยุดกลางอากาศ · ระยะสั้นกว่า len ย่อ a z ตามส่วน
const hopX=(L,i,u,S,len)=>{const k=Math.min(1,S/len),q=L[i];if(q.a!=null)return q.a*k;if(q.z!=null)return S-q.z*k;const n=L.findIndex(v=>v.a==null),e=L.findIndex(v=>v.z!=null),x0=L[n-1].a*k,x1=S-L[e].z*k;let t=0,T=0;for(let j=n;j<e;j++){if(j<i)t+=L[j].d;T+=L[j].d}return x0+(x1-x0)*(t+u*q.d)/T};
function hopAt(L,t){let i=0;while(i<L.length-1&&t>=L[i].d)t-=L[i++].d;return[i,Math.min(1,t/L[i].d)]}
function hopStep(m,dt){const G=SX().gait[m],T=G.hop.reduce((n,q)=>n+q.d,0);if(!cat.hop||cat.t<=dt||cat.hop.m!==m)cat.hop=null;if(!cat.hop){const left=cat.target-cat.x,n=Math.max(1,Math.round(Math.abs(left)/G.len));cat.hop={m,t:0,n,x0:cat.x,s:left/n}}
 const h=cat.hop;h.t+=dt;while(h.t>=T&&h.n>0){h.t-=T;h.n--;h.x0+=h.s}if(h.n<1){cat.x=cat.target;cat.hop=null;if(m==='run'&&cat.then==='zoom2')arrive();else setMode('halt',m==='run'?240:300);return}
 const[i,u]=hopAt(G.hop,h.t),x=h.x0+Math.sign(h.s)*hopX(G.hop,i,u,Math.abs(h.s),G.len);cat.dist+=Math.abs(x-cat.x);cat.x=x}
function step(dt){if(playing)sceneEvents();const m=cat.mode;if(playing)AT_MS+=dt;if(cat.stay>0)cat.stay-=dt;if(cat.tol>0)cat.tol=Math.max(0,cat.tol-TOL_DECAY*dt/1000);if(cat.cool>0&&(cat.cool-=dt)<=0){cat.cool=0;cat.tol=0} // มาตรวัดความทนค่อยๆ ลด · พักครบแล้วกลับมาเล่นได้ตามปกติ
 if(!playing&&!TAPM[m])return;cat.t+=dt;if(playing)toyStep(dt);if(playing&&SX().toys)SX().toys.step(dt);
 if(m==='play'&&cat.sq){const q=cat.sq[cat.sqI],u=Math.min(1,cat.t/q.d);if(q.x1!=null)cat.x=q.x0+(q.x1-q.x0)*u;if(q.y1!=null)cat.ey=FLOOR-(q.pk!=null?arcY(q.y0,q.y1,q.pk,u):q.y0+(q.y1-q.y0)*u)}
 cat.dy=m==='boxin'?BOX.dy*Math.min(1,cat.t/360):m==='box'?BOX.dy:m==='boxout'?BOX.dy*Math.max(0,1-cat.t/300):0; // มุดลง/โผล่ขึ้นจากกล่อง
 if(m==='pounce')cat.x=clamp(cat.x+cat.dir*.04*dt,XMIN,XMAX); // กระโจนไปข้างหน้าราว 17 px
 if((m==='walk'||m==='run')&&SX().gait[m].hop)return hopStep(m,dt);if(m==='walk'||m==='run'){const d=SX().gait[m].v*dt/1000,left=cat.target-cat.x;if(Math.abs(left)<=d){cat.x=cat.target;if(m==='run'&&cat.then==='zoom2')arrive();else setMode('halt',m==='run'?240:300)}else{cat.x+=Math.sign(left)*d;cat.dist+=d}return}
 if(!cat.dur||cat.t<cat.dur)return;
 ({play:nextSq,sit:decide,turnOut:()=>{if(cat.hunt===1){cat.hunt=2;return setMode('crouch',rr(1800,3000))}if(cat.sniff){cat.sniff=0;return setMode('sniff',rr(1600,2600))}if(cat.str){cat.str=0;return setMode('stretch',GT('stretchR'))}cat.run?setMode('run'):setMode('rise',260)},
  crouch:()=>{setMode('pounce',GT('pounceR'));if(!talking()&&Math.random()<.4)say([['ニャッ',800]])},pounce:()=>setMode('pin',GT('pinR')*1.4),pin:()=>{cat.hunt=0;cat.then='hunted';setMode('turnIn',260)}, // ซุ่ม → กระโจน → ตะปบ → หันกลับมามอง
  bask:()=>{cat.wk=1;rouse()},
  stretch:()=>Math.random()<.5?setMode('hind',GT('hindR')):cat.target===Math.round(cat.x)?setMode('turnIn',260):setMode(cat.run?'run':'walk'), // ยืดตัวจบที่ท่ายืน เดินต่อได้เลย · ครึ่งหนึ่งยืดขาหลังต่อ
  hind:()=>cat.target===Math.round(cat.x)?setMode('turnIn',260):setMode(cat.run?'run':'walk'),
  boxin:()=>{setMode('box',cat.bt||10000);if(!talking()&&Math.random()<.4)say([[cat.bz?'…ぬくぬく':'ニャ♪',1300]])},box:()=>setMode('boxout',300),boxout:()=>{cat.dy=0;setMode('sit',rr(2500,5000))}, // นั่งในกล่อง: โผล่หัว (ง่วงก็สัปหงก) แล้วกระโดดออก
  sniff:()=>{if(cat.bs===1){cat.bs=2;cat.cs=circleSteps(cat.dir,Math.random()<.5?1:2);return setMode('circle',cat.cs.reduce((a,b)=>a+b[2],0))}setMode('turnIn',260)},
  circle:()=>{const L=cat.cs[cat.cs.length-1];cat.dir=L[1];cat.cs=null;setMode('turnIn',260)},
  yawn:()=>cat.wk?rouse2():setMode('sit',rr(2500,5000)),knead:()=>setMode('loaf',rr(3000,4500)),skid:()=>setMode('run'),rise:()=>setMode('walk'),halt:()=>{if(cat.then==='sniff'){cat.then='sniffed';cat.dir=cat.sd||cat.dir;return setMode('sniff',rr(1600,2600))}
   if(cat.then==='sleep'&&!cat.bs&&Math.random()<SNP){cat.bs=1;return setMode('sniff',rr(1100,1700))} // ก่อนนอน: ดมเบาะ → หมุนตัว
   if(cat.then==='stalk'){cat.then='sit';cat.hunt=2;const b=bflyAt(env());if(b)cat.dir=b.x>cat.x+24?1:-1;return setMode('crouch',rr(1800,3000))}setMode('turnIn',260)},turnIn:arrive,loaf:()=>setMode('curl',rr(24000,36000)),curl:()=>setMode('wake',1500),nap:()=>{cat.wk=0;Math.random()<.3?yawn():setMode('sit',rr(2500,5000))}, // งีบเสร็จบางทีหาว
  wake:()=>{if(cat.after==='greet'){cat.after=null;cat.str=1;return greetGo()}if(cat.after==='beg'){cat.after=null;return beg(true)}rouse()}, // หายไปนาน: ตื่นแล้วยืดตัวก่อนเดินมาทัก (Eriksson 2017)
  groom:()=>cat.gk==='groom'&&Math.random()<.6?groom('groomLeg'):setMode('sit',rr(2500,5000)),
  pose:()=>{if(cat.beg){cat.beg=0;return setMode('pet',2000)}if(cat.hideA){cat.hideA=0;return goTo(XMAX-rr(0,4),'sit')}if(cat.gA){cat.gA=0;return groom()}cat.pose==='eat'&&Math.random()<.6?groom():setMode('sit',rr(2500,5000))}, // หลังกินมักเลียขน · ขออาหาร: มองเสร็จแล้วถูหัว
  shy:()=>setMode('sit',rr(2000,4000)),pet:()=>setMode('sit',rr(2500,5000)),notice:()=>setMode('sit',rr(2000,4000)),annoy:()=>{cat.lv=0;setMode('sit',rr(2500,4500))},sblink:()=>setMode('sit',rr(2500,5000))})[m]()}
function catPose(){const m=cat.mode,D=cat.dir>0?'R':'L';if(m==='play'&&cat.sq){const q=cat.sq[cat.sqI],u=Math.min(1,cat.t/q.d);return[q.k,q.fu?q.fu(u):q.f!=null?q.f:playing?frameAt(SX().dur[q.k],cat.t):0]}if(m==='walk'||m==='run')return[(m==='walk'&&(cat.then==='greet'||cat.then==='come'||cat.then==='beg')?'walkUp':m)+D,SX().gait[m].hop?cat.hop&&cat.hop.m===m?hopAt(SX().gait[m].hop,cat.hop.t)[0]:0:Math.floor(cat.dist/SX().gait[m].step)%SX().gait[m].n];if(m==='skid')return['stand'+(cat.dir>0?'L':'R'),0]; // หยุดกึกยังหันทางเดิมก่อนกลับตัว
 if(m==='crouch'||m==='pounce'||m==='pin'){const k=m+D;return[k,playing?frameAt(SX().dur[k],cat.t):0]}
 if(m==='circle'&&cat.cs){let t=cat.t,i=0;while(i<cat.cs.length-1&&t>=cat.cs[i][2])t-=cat.cs[i++][2];const[q,d]=cat.cs[i],k=q+(d>0?'R':'L');return[k,playing?frameAt(SX().dur[k],t):0]} // หมุนตัวก่อนนอน
 const k0=m==='rise'||m==='halt'?'stand'+D:m==='turnOut'||m==='turnIn'?'turn'+D:m==='stretch'||m==='hind'||m==='sniff'?m+D:(m==='pose'?cat.pose:{sit:'sit',boxin:'sit',box:cat.bz?'doze':'sit',boxout:'sit',loaf:'doze',nap:'doze',wake:'doze',curl:'curl',shy:'shy',groom:cat.gk||'groom',carry:'sit',pet:'pet',notice:'curious',annoy:cat.lv>1?'lash':'annoyed',sblink:'slowBlink',yawn:'yawn',knead:'knead',bask:'bask'}[m]),k=cat.on&&SX().toys?SX().toys.pose(k0):k0;return[k,playing?frameAt(SX().dur[k],cat.t):0]}
// ฝุ่นบนขน (ออนเซ็น js/onsen.js บอกจำนวนจุด DUSTN ตามความสกปรก · 0 = ไม่มี): จุดเทาก้อน 2×2 บนพิกเซลขนด้านใน ตำแหน่งคงที่ต่อท่า · ใช้ทั้งในฉาก ภาพแมวตัวใหญ่ (PixelCat.portrait) แมวบนแผนที่เมืองและบนบัตรโปรไฟล์ (PixelCat.dust)
let DUSTN=0;const FUR_DUST=['#b7ad9e','#8f8577','#d4ccbf'],DPC={};
function dustPts(g,n,key){if(!n)return[];const id=n+'|'+(key||g.map(r=>r.map(v=>v?1:0).join('')).join(''));if(DPC[id])return DPC[id];const P=[];
 for(let y=4;y<g.length-4;y++)for(let x=2;x<g[y].length-2;x++)if(g[y][x]&&g[y-1][x]&&g[y+1][x]&&g[y][x-1]&&g[y][x+1]&&g[y+1][x+1])P.push([x,y]);
 const R=seedRng(1234),out=[];for(let i=0;i<n&&P.length;i++){const q=P[Math.floor(R()*P.length)];if(!out.some(([u,v])=>u===q[0]&&v===q[1]))out.push(q)}return DPC[id]=out}
const dustAt=(c,x,y,i)=>{dot(c,x,y,FUR_DUST[0]);dot(c,x+1,y,FUR_DUST[1]);dot(c,x,y+1,FUR_DUST[1]);if(i%2)dot(c,x+1,y+1,FUR_DUST[2])};
const sprC={};function sprite(k,f,tm,coat,acc,idle){const key=[k,f,tm,coat,acc,idle,S.sp].join('|');let v=sprC[key];if(!v){v=document.createElement('canvas');v.width=W;v.height=H;draw(v.getContext('2d'),frame(k,f,tm,coat,acc,idle));sprC[key]=v}return v}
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
// โซนจากจุดที่แตะ (พิกัดฉาก): ท่านั่งหันหน้า หัว = ครึ่งบน · หาง = ขอบขวา · ที่เหลือ = ตัว · ท่าโชว์พุง หัวอยู่ซ้าย
// ของที่แตะได้ในฉาก (ศาลเจ้า): กรอบ [x, y, กว้าง, สูง] ในพิกัดฉาก · แมวบังของ = แตะแมว (ในกรอบตัวแมวคืนค่า null)
const SPOTS={tokyo:{crepe:[3,45,36,29],shop:[50,38,46,36],tower:[100,0,25,56],post:[135,56,13,22]},shrine:{luck:[19,52,24,21],ema:[60,42,31,31],kuji:[91,52,14,21],oma:[104,43,28,30]},station:{ben:[34,46,42,34],tix:[77,51,17,29],stamp:[129,58,17,22]},
 onsen:{pet:[110,36,27,28],milk:[148,40,12,24],dango:[134,54,14,14],foot:[60,54,48,14],tix:[40,41,12,20]},konbini:{snack:[22,51,21,20],light:[46,12,19,59],cold:[66,12,40,59],reg:[139,27,16,25]},
 market:{rice:[2,38,37,34],fish:[40,36,42,32],veg:[116,38,44,34]}};
// กรอบแตะแมว: เฉพาะพิกเซลของภาพแมวเฟรมที่วาดอยู่ ณ ตำแหน่งแมวตอนนี้ (cat.x) เผื่อขอบ HIT px · ช่องว่างข้างหู ใต้คาง ข้างหาง = แตะของในฉากข้างหลัง
const HIT=2,MSK={};function onCat(x,y){if(!cur)return false;const key=[cur.k,cur.f,cur.tm,S.coat,S.acc,cur.idle,S.sp].join('|');let m=MSK[key];
 if(!m){const g=frame(cur.k,cur.f,cur.tm,S.coat,S.acc,cur.idle);m=MSK[key]=new Uint8Array(W*H);for(let y0=0;y0<H;y0++)for(let x0=0;x0<W;x0++)if(g[y0][x0])for(let j=-HIT;j<=HIT;j++)for(let i=-HIT;i<=HIT;i++){const u=x0+i,v=y0+j;if(u>=0&&v>=0&&u<W&&v<H)m[v*W+u]=1}}
 const lx=Math.floor(x-Math.round(cat.x)),ly=Math.floor(y-(CY+Math.round(cat.dy||0)-Math.round(cat.ey||0)));return lx>=0&&ly>=0&&lx<W&&ly<H&&!!m[ly*W+lx]}
function spotAt(x,y){const S=SPOTS[PLACE];if(!S)return null;if(onCat(x,y))return null;
 for(const id in S){const[rx,ry,rw,rh]=S[id];if(x>=rx&&x<rx+rw&&y>=ry&&y<ry+rh)return id}return null}
function zoneAt(x,y){const sx=x-Math.round(cat.x),sy=y-CY+Math.round(cat.ey||0),m=cat.mode;if(SLEEPM[m])return'sleep';if(!CALM[m])return'move';if(cat.on&&SX().toys)return'head';
 if(cat.k==='belly'||cat.k==='bask')return sx<20?'head':'belly';if(sy<31&&Math.abs(sx-24)<15)return'head';return sx>=37?'tail':'body'}
const tolLv=()=>{const t=pk('tol'),k=(TOLK[S.stage]||1)*(Array.isArray(t)?t[S.stage-1]:t);return cat.tol>=TOL[2]*k?3:cat.tol>=TOL[1]*k?2:cat.tol>=TOL[0]*k?1:0};
// ตำแหน่งหัวในฉาก (ขอบบนของภาพเฟรมปัจจุบัน) ไว้วางเอฟเฟกต์
function headAt(){const c=cur||{k:'sit',f:0,tm:'light',idle:null},b=bbox(c.k,c.f,c.tm,c.idle);return{x:Math.round(cat.x)+b.cx,y:CY+Math.round(cat.dy||0)-Math.round(cat.ey||0)+b.t}}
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
 const busy=m==='pose'&&cat.pose!=='curious'; // กำลังเล่นท่าตามเหตุการณ์ (กิน ดีใจ): ไม่ขัด มีแค่เอฟเฟกต์
 if(z==='head'){fx('tap',x,y,{c:HEART});hearts(h);if(++pets===3&&TIP)TIP('blink');if(busy)return;if(m==='pet'){cat.dur=cat.t+2200;return}
  if(Math.random()<Math.min(.8,(SHYP[S.stage]||0)*pk('shy')))return setMode('shy',1600);setMode('pet',2200);
  // ลูบหัวแล้วบางครั้งพูดต่อตามนิสัย (ช่อง pat ใน js/data/pet-lines.js) ความถี่ตาม voc: พลังล้นพูดบ่อยสุด เงียบสงบน้อยสุด (รายงานบทพูด: ความถี่การพูดต่างกันตามนิสัย)
  const ln=LINE&&Math.random()<Math.min(.9,.65*pk('voc'))?LINE('pat'):'';return say([['ゴロゴロ…',ln?1300:1800]],ln)}
 fx('tap',x,y);if(busy)return;if(m!=='notice')say([['ニャ？',900]],MAIN);setMode('notice',1300)} // แตะตัว: หันมอง หูกระดิก แล้วพูดประโยคหลักอีกครั้ง
// ขั้นที่ 3: ぷいっ แล้วเดินหนีไปอีกฝั่ง เลียขน (เลียขนหลังเครียด) พักราว 15–20 วิ · ปิดแอนิเมชัน: ไม่เดิน แค่ทำหน้ารำคาญแล้วพัก
function leave(){say([['ぷいっ',1300]]);cat.lv=0;cat.pend=null;
 if(!playing){cat.cool=rr(15000,20000)*pk('cool');return setMode('annoy',1300)}
 if(boxOn()&&Math.abs(cat.x-BOX.cx)>8)return goTo(BOX.cx,'boxhide'); // วันที่มีกล่อง: หนีไปมุดกล่องแทน (ที่หลบช่วยให้แมวฟื้นจากความเครียดเร็วขึ้น Vinke 2014)
 goTo(cat.x<(XMIN+XMAX)/2?XMAX-rr(0,10):XMIN+rr(0,10),'leave')}
// ---------- หยิบย้ายแมว (ลากเอง · docs/PET_PIXEL.md) ----------
// กดค้างที่ตัว (ตัว ขา หาง) LIFT ms → ยกจากหนังคอเป็นท่า hang ติดนิ้ว ระยะนิ้วถึงจุดจับคงที่ → ปล่อยนิ้ว = ตกอิสระ → ลงพื้นย่อตัว → นั่งที่ใหม่ STAY ms
// ตอนเริ่มยกตัวยืดก่อน เท้ายังแตะพื้น (fold) · ลากต่ำจนเท้าจมพื้นไม่ได้ · ปิดแอนิเมชันในระบบ = ไม่แกว่ง วางทันที ไม่สะดุ้ง ไม่ดิ้น
// หลับอยู่ (SLEEPM) ถูกหยิบ = สะดุ้งตื่น WAKE ms ก่อนห้อย · หน้าตามร่าง (HANGF) · ร่าง 1 ดิ้นเมื่อเท้าพ้นพื้น ดิ้น KICK.ON ms สลับข้างทุก KICK.F ms ในทุกรอบ KICK.T ms
// ฟิสิกส์ 1 px ≈ 0.8 ซม. (ค่าเดียวกับ airT): g = 1225 px/วิ² · ลูกตุ้มมีแรงหน่วง θ'' = −(g/L) sinθ − (a/L) cosθ − 2ζω θ' · L 20 px (16 ซม. คาบ ≈ 0.8 วิ)
// X0 Y0 = จุดจับเทียบมุมซ้ายบนของภาพแมวนั่ง (หัวท่าห้อยทับหัวท่านั่งพอดี) · SEAT = ลงพื้นแล้วภาพแมวนั่งอยู่ที่ จุดจับ − SEAT (ลำตัวอยู่ใต้จุดจับ)
const LIFT=500,STAY=20000,WAKE=280,KICK={T:1500,ON:600,F:100},LIFTC='#f0a830',HANG={X:HANG_X,Y:HANG_Y,FEET:27,FOLD:8,SEAT:24,X0:29.5,Y0:25.5,G:1225,L:20,Z:.3,MAX:18};
let CARRY=null,CDRAW=null,noClick=false;
function hangKey(th,f=0,fold=0,mood=0,kick=0){const d=clamp(Math.round(th*180/Math.PI),-HANG.MAX,HANG.MAX),q=Math.round(fold*6)/6,k='hang'+f+'_'+d+'_'+q.toFixed(2)+(mood||kick?'_'+mood+'_'+kick:'')+(S.hold&&'_'+S.hold),h=S.hold;const P=SX().poses;if(!P[k])P[k]=()=>P.hang(f,d*Math.PI/180,q,mood,kick,h);return k}
function swing(C,ax,dt){const w=Math.sqrt(HANG.G/HANG.L);for(let t=0;t<dt;t+=2){const h=Math.min(2,dt-t)/1000;C.v+=(-(HANG.G/HANG.L)*Math.sin(C.th)-ax/HANG.L*Math.cos(C.th)-2*HANG.Z*w*C.v)*h;C.th+=C.v*h}C.th=clamp(C.th,-.6,.6)}
const seatX=gx=>clamp(Math.round(gx-HANG.SEAT),XMIN,XMAX);
const liftable=()=>!SX().off.lift&&!cat.on&&!cat.dy&&!CARRY&&!['boxin','box','boxout'].includes(cat.mode);
const moodNow=()=>clamp(S.stage||1,1,3);
function carryStart(fx,fy){if(CARRY)return;const H0=SX().hold||[HANG.X0,HANG.Y0],gx=Math.round(cat.x)+H0[0],gy=CY-Math.round(cat.ey||0)+H0[1],wake=playing&&!!SLEEPM[cat.mode];
 CARRY={ph:wake?'wake':'carry',gx,gy,ox:gx-fx,oy:gy-fy,tx:gx,ty:gy,vx:0,th:0,v:0,vy:0,t:0,fold:1,f:0,kick:0,kt:0,k:wake?'startle':hangKey(0,0,1,moodNow())};
 cat.pend=null;cat.then=null;cat.pose=null;cat.on=null;cat.ey=0;cat.beg=0;setMode('carry',1e9);clearTimeout(sayT);bhide(0);sLast='';if(TIP)TIP('carry');if(wake)say([['ビクッ！',900]])}
function carryMove(fx,fy){if(CARRY&&(CARRY.ph==='carry'||CARRY.ph==='wake')){CARRY.tx=fx+CARRY.ox;CARRY.ty=fy+CARRY.oy}}
function carryStep(dt){const C=CARRY;if(!C||dt<=0)return;sLast='';
 if(C.ph==='wake'){C.t+=dt;C.f=C.t<WAKE/2?0:1;if(C.t<WAKE)return; // สะดุ้งตื่น: กระโดดตัวลอย → ย่อตัว แล้วค่อยห้อย · ปล่อยนิ้วระหว่างนั้น = ลงนั่งที่เดิม
  if(C.rel){C.ph='land';C.lx=Math.round(cat.x);return carryEnd()}C.ph='carry';C.t=0;C.f=0;C.k=hangKey(0,0,1,moodNow())}
 if(C.ph==='carry'){const nx=clamp(C.tx,XMIN+HANG.SEAT,XMAX+HANG.SEAT),ny=clamp(C.ty,HANG.Y,FLOOR-HANG.FEET+HANG.FOLD),vx=(nx-C.gx)/dt*1000,ax=(vx-C.vx)/dt*1000;
  C.gx=nx;C.gy=ny;C.vx=vx;if(playing)swing(C,clamp(ax,-6000,6000),dt);else{C.th=0;C.v=0}
  C.fold=clamp((C.gy+HANG.FEET-FLOOR)/HANG.FOLD,0,1);
  if(playing&&S.stage<=1&&C.fold<=0){C.kt+=dt;const c=C.kt%KICK.T;C.kick=c<KICK.ON?1+Math.floor(c/KICK.F)%2:0}else{C.kick=0;C.kt=0}
  C.k=hangKey(C.th,0,C.fold,moodNow(),C.kick);return}
 if(C.ph==='fall'){swing(C,0,dt);C.th*=Math.pow(.85,dt/33);C.vy+=HANG.G*dt/1000;C.gy+=C.vy*dt/1000;C.k=hangKey(C.th,C.vy>60?1:0,0,moodNow()); // ตกเร็วแล้วขาเหยียดหาพื้น
  if(C.gy+HANG.FEET>=FLOOR){C.gy=FLOOR-HANG.FEET;C.ph='land';C.t=0;C.lx=seatX(C.gx);C.k='land';C.f=0}return}
 C.t+=dt;C.f=C.t<90?0:1;if(C.t>=190)carryEnd()} // ลงพื้น: ย่อตัวรับแรง 90 ms คืนตัว 100 ms แล้วนั่ง
function carryDrop(){const C=CARRY;if(C&&C.ph==='wake'){noClick=true;C.rel=1;return}if(!C||C.ph!=='carry')return;noClick=true;C.kick=0;if(!playing){C.lx=seatX(C.gx);return carryEnd()}C.ph='fall';C.vy=0;C.t=0}
// ปฏิกิริยาหลังวางตามร่าง (ไม่เปลี่ยนความสนิท Energy ภารกิจ): ร่าง 1 รำคาญ ย้ายซ้ำใน 1 นาที = 💢 เดินหนี · ร่าง 2 เลียขนจัดตัว · ร่าง 3 ครางพอใจ
function carryEnd(){const C=CARRY;CARRY=null;sLast='';cat.x=C.lx;cat.ey=0;cat.on=null;const again=cat.lift!=null&&AT_MS-cat.lift<60000;cat.lift=AT_MS;cat.stay=STAY;
 if(S.stage<=1){cat.tol+=2;if(again){const h=headAt();fx('vein',h.x+15,h.y+3);cat.stay=0;return leave()}act('annoyed',1600);return say([['フシャー！',1500]])}
 if(S.stage===2){cat.tol+=1;groom();return say([['…ぺろぺろ',1500]])}
 act('happy',1600);say([['ゴロゴロ♪',1500]])}
function carryAbort(){if(!CARRY)return;cat.x=CARRY.ph==='wake'?Math.round(cat.x):seatX(CARRY.gx);cat.ey=0;CARRY=null;setMode('sit',rr(2500,5000))} // ออกจากหน้าระหว่างถือแมว: วางลงตรงนั้น
function carryDraw(){if(CDRAW)return CDRAW;const C=CARRY;if(!C)return null;if(C.ph==='land')return{k:'land'+(S.hold&&'_'+S.hold),f:C.f,x:C.lx,y:CY};if(C.ph==='wake')return{k:'startle',f:C.f,x:Math.round(cat.x),y:CY};
 const h=Math.max(0,FLOOR-(C.gy+HANG.FEET-HANG.FOLD*C.fold));return{k:C.k,f:0,x:C.gx-HANG.X,y:C.gy-HANG.Y,sh:{cx:C.gx,w:Math.max(5,11-h*.09),a:Math.max(.3,1-h*.014)}}} // เงา: ยิ่งสูงยิ่งเล็กและจาง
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
  A={t:now,ms:NOW??Date.now(),d:new Date(),P:playing,td,sk,toy:PLACE==='room'?toyA():null},key=[k,f,idle,X,sk,S.coat,acc,S.sp,PLACE,s.tick?s.tick(A):'',sk==='dark'?moonKey(A.ms):'',season(A.ms)+bkey(),cat.dy||0,Math.round(cat.ey||0),DUSTN,(D=>D?[D.k,D.f||0,Math.round(D.x),Math.round(D.y),D.sh?Math.round(D.sh.w)+'/'+D.sh.a.toFixed(2):''].join(','):'')(carryDraw()),...(KT?[KT.key(A)]:[])].join('|');
 cur={k,f,idle,X,tm};if(key===sLast)return;sLast=key;const sx=cv.getContext('2d'),pal=palOf(s,sk);sx.clearRect(0,0,SW,SH);
 if(s.far)sx.drawImage(layer('far',sk),0,0);if(s.air)s.air(sx,pal,A);if(s.mid)sx.drawImage(layer('mid',sk),0,0);if(s.back)s.back(sx,pal,A); // ไกล → เมฆ → ราง → รถไฟ
 sx.drawImage(layer('bg',sk),0,0);if(s.live)s.live(sx,pal,A);if(KT)KT.back(sx,sk,A);
 const dy=Math.round(cat.dy||0);if(dy){sx.save();sx.beginPath();sx.rect(0,0,SW,BOX.top+1);sx.clip()} // ในกล่อง: ตัดส่วนที่ต่ำกว่าขอบปากกล่อง (ขา หางที่ห้อยลง) ไม่ให้โผล่ใต้/ข้างกล่อง
 const D=carryDraw(); // แมวที่ถูกยก/ลงพื้น วาดในชั้นเดียวกับแมวปกติ: แสงอุ่น ชุดสีกลางคืน ของแต่งตัว ฝุ่น ฉากหน้า เหมือนตอนนั่ง
 if(D){const cx=Math.round(D.x),cy=Math.round(D.y),f2=D.f||0;if(D.sh){sx.save();sx.globalAlpha=D.sh.a;sx.fillStyle=SHADOW;sx.beginPath();sx.ellipse(D.sh.cx,FLOOR,D.sh.w,2.2,0,0,7);sx.fill();sx.restore()}
  sx.drawImage(sprite(D.k,f2,tm,S.coat,S.acc,null),cx,cy);if(DUSTN)dustPts(frame(D.k,f2,tm,S.coat,S.acc,null),DUSTN,[D.k,f2,tm,S.coat,S.acc,null,S.sp].join('|')).forEach(([x,y],i)=>dustAt(sx,cx+x,cy+y,i))}
 else{const cl=KT&&KT.clip(sx);sx.drawImage(sprite(k,f,tm,S.coat,acc,idle),X,CY+dy-Math.round(cat.ey||0));if(DUSTN)dustPts(frame(k,f,tm,S.coat,acc,idle),DUSTN,[k,f,tm,S.coat,acc,idle,S.sp].join('|')).forEach(([x,y],i)=>dustAt(sx,X+x,CY+dy-Math.round(cat.ey||0)+y,i));if(cl)KT.unclip(sx,sk)}if(dy)sx.restore();if(KT)KT.front(sx,sk,A);sx.drawImage(sceneFg(sk),0,0);if(s.front)s.front(sx,pal,A);if(FXS.length)fxDraw(sx,tm);
 if(WARM[td]){sx.save();sx.globalCompositeOperation='multiply';sx.fillStyle=WARM[td];sx.fillRect(0,0,SW,SH);sx.restore()} // แสงอุ่นทั้งภาพ
 if(s.over)s.over(sx,pal);if(EXT)extDraw(td,sk,s,pal,A)}
// กล่องคำพูดลอยเหนือหัวสัตว์เลี้ยงและเลื่อนตามเวลาเดิน: หาขอบบนของภาพเฟรมปัจจุบัน แล้วค่อยๆ ไล่ตาม ไม่ให้กระตุก
// ไม่ให้ล้นขอบฉาก ถ้าชิดขอบ หางกล่องยังชี้ที่หัว · ไม่มีที่ว่างเหนือหัว (หัวสูง/กล่องสูง) จะชิดขอบบนแทน
const BB={};function bbox(k,f,tm,idle){const key=[k,f,tm,S.coat,S.acc,idle,S.sp].join('|');if(BB[key])return BB[key];const g=frame(k,f,tm,S.coat,S.acc,idle);let t=H,l=W,r=-1;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]){if(y<t)t=y;if(x<l)l=x;if(x>r)r=x}return BB[key]={t:t<H?t:20,cx:r>=0?(l+r+1)/2:24}}
let cur=null,bub=null,bx=null,by=null,bw=0,bh=0,bLast='',ro=null,sayT=0,hideT=0,MAIN='',mainUntil=0,LINE=null,RMS=0,pendGreet=0;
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
function bubble(dt){if(!bub||!cur||CARRY)return;const b=bbox(cur.k,cur.f,cur.tm,cur.idle),tx=cur.X+b.cx,ty=CY+Math.round(cat.dy||0)-Math.round(cat.ey||0)+b.t-2;
 if(bx==null){bx=tx;by=ty}else{const a=Math.min(1,dt/140);bx+=(tx-bx)*a;by+=(ty-by)*a}
 const W2=cv.clientWidth,H2=cv.clientHeight;if(!W2)return;if(!bw){bw=bub.offsetWidth;bh=bub.offsetHeight;bLast=''}
 const px=bx/SW*W2,L=clamp(px,bw/2+6,W2-bw/2-6),T=Math.max(by/SH*H2-8,bh+6),tl=clamp(px-L+bw/2,16,bw-16),oy=cv.offsetTop,key=Math.round(L)+'|'+Math.round(T)+'|'+Math.round(tl)+'|'+oy;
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
function mount(canvas,o={}){stop();CDRAW=null;cv=canvas;{const sp=SPS[o.sp]?+o.sp:0;if(sp!==S.sp)toyReset();S.sp=sp}S.hold=(SX().holds||{})[o.hold]?o.hold:'';S.coat=SX().coats[o.coat]?o.coat:SX().coat;S.acc=o.acc||'none';DUSTN=o.dust|0;S.stage=o.stage||1;PS=PERS[o.trait]||{};FXS=[];TIP=o.onTip||null;SPOT_CB=o.onSpot||null;pets=0;hold=null;{const np=SCENES[o.place]?o.place:'room';if(np!==PLACE){AT_MS=0;if(SX().toys)toyReset()}PLACE=np}if(PLACE!=='room'&&!SX().toys)toyReset();FAM=o.fam||99;CHR=o.chrono||0;sLast='';vis=true;clearTimeout(sayT);clearTimeout(hideT);bub=o.bubble||null;MAIN=bub?bub.innerHTML:'';LINE=o.line||null;mainUntil=0;bx=by=null;bw=0;cur=null;
 if(bub&&'ResizeObserver'in window){ro=new ResizeObserver(()=>{bw=0});ro.observe(bub);ro.observe(cv)} // ขนาดกล่อง/ฉากเปลี่ยน (ฟอนต์โหลดเสร็จ หมุนจอ) วัดใหม่
 cv.width=SW;cv.height=SH;cv.tabIndex=0;cv.setAttribute('role','button');cv.setAttribute('aria-label',(o.label||'แมว')+' แตะหัวเพื่อลูบ กดค้างที่หัวเพื่อกะพริบตาช้าใส่ กดค้างที่ตัวแล้วลากเพื่อยกย้าย');
 // นิ้ว เมาส์ Apple Pencil ใช้ pointer event เดียวกัน · โซนอื่นตอบทันทีตอนแตะลง · หัวรอดูว่าแตะ (ลูบหัวตอนยกนิ้ว) หรือกดค้าง (กะพริบตาช้า) มีวงแหวนชมพูค่อยๆ เต็มให้รู้ว่ากำลังกดค้าง
 const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*SW,(e.clientY-r.top)/r.height*SH]};
 cv.addEventListener('pointerdown',e=>{noClick=false;const[x,y]=pt(e);if(!onCat(x,y))return;const z=zoneAt(x,y),lf=z!=='head'&&liftable();
  if(!lf&&(z!=='head'||cat.k==='belly'||cat.cool>0))return poke(z,x,y);
  endHold(false);
  if(lf){fx('lift',x,y);hold={x,y,z,lf:1,cx:x,cy:y,tm:setTimeout(()=>{if(!hold)return;hold.done=1;dropHold();carryStart(hold.cx,hold.cy)},LIFT)}} // กดค้างที่ตัว = หยิบย้าย · ปล่อยก่อนครบ = แตะตัว
  else{fx('hold',x,y);hold={x,y,tm:setTimeout(()=>{if(!hold)return;hold.done=1;dropHold();if(!slowBlink(1))poke('head',hold.x,hold.y)},HOLD)}}
  try{cv.setPointerCapture(e.pointerId)}catch(err){console.warn('จับนิ้วไว้ที่ฉากแมวไม่ได้',err)}});
 cv.addEventListener('click',e=>{if(noClick){noClick=false;return}if(!SPOT_CB)return;const id=spotAt(...pt(e));if(id)SPOT_CB(id)}); // ปล่อยแมวบนของในฉากไม่เปิดของนั้น
 cv.addEventListener('pointerup',()=>{carryDrop();endHold(true)});cv.addEventListener('pointercancel',()=>{carryDrop();endHold(false)});
 cv.addEventListener('pointermove',e=>{const[x,y]=pt(e);if(CARRY)return carryMove(x,y);if(!hold||hold.done)return;if(Math.hypot(x-hold.x,y-hold.y)>6)endHold(true)}); // ลากออกไปก่อนครบเวลา = นับเป็นแตะ
 cv.addEventListener('touchmove',e=>{if(CARRY||(hold&&hold.lf))e.preventDefault()},{passive:false}); // นิ้วกดค้างที่ตัวหรือกำลังยกแมว = หน้าจอไม่เลื่อนตาม (test e2e.js "นิ้วกดค้างแล้วลาก")
 cv.addEventListener('contextmenu',e=>e.preventDefault()); // กดค้างไม่ให้เมนูของระบบเด้ง
 cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();poke()}});
 if('IntersectionObserver'in window){io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;sLast=''});io.observe(cv)} // ไม่อยู่บนจอ = ไม่คำนวณ ไม่วาด
 if(!booted){booted=true;if(o.sleepy){if(SCN().bed!=null){cat.x=SCN().bed;cat.dir=1;setMode('curl',rr(24000,36000))}else setMode('nap',rr(8000,14000))}} // เปิดแอปดึกๆ: ในห้องหลับอยู่บนเบาะ ที่อื่นงีบหมอบ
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
window.PixelCat={wide:id=>SEA.wide.has(id),ext:(c,top,bot,side)=>{EXT=c?{c,top:top|0,bot:bot|0,side}:null;EXK='';sLast=''},mount,footGo,bathGo,wash:(cv,o)=>spOf(o.sp).toys.wash(cv,o),unmount:stop,cue,act:doAct,decor:list=>{const n=new Set(list||[]);if([...n].join()!==[...DECOR].join()){DECOR=n;sLast='';if(!n.has('daruma')){DARU.a=0;DARU.v=0}}},parcel:v=>{v=!!v;if(PARCEL!==v){PARCEL=v;sLast=''}},lamp:v=>{v=!!v;if(LAMP!==v){LAMP=v;sLast=''}},toys:list=>{const n=new Set(list||[]);if([...n].join()!==[...TOYS].join()){TOYS=n;sLast='';if(!n.has('tower'))toyReset()}},poke,greet,say,tod,season:ms=>season(ms),seasonOf,pal:(id,sk)=>palOf(SCENES[id]||SCENES.room,sk),falling:(ms=NOW??Date.now())=>falling(season(ms),ms),fallC:(se,sk)=>FALLC[se]&&FALLC[se][sk==='dark'?1:0],
 // แมวตัวใหญ่ท่านั่งบนผืนผ้าใบ 48×48 พร้อมฝุ่น n จุด (gone = เลขจุดที่ปัดออกแล้ว) · คืนตำแหน่งจุดฝุ่นทั้งหมด [[x, y]] บนตาราง 48×48
 dust:(c,g,n,x0,y0,s=1)=>dustPts(g,n).forEach(([x,y],i)=>s>1?dot(c,x0+Math.floor(x/s),y0+Math.floor(y/s),FUR_DUST[i%2]):dustAt(c,x0+x,y0+y,i)), // ฝุ่นบนขนของภาพแมว g ที่วางไว้ที่ (x0,y0) · s = ย่อ (แผนที่เมืองย่อครึ่ง ฝุ่นจุดละ 1 px)
 portrait:(cv,{coat,acc,dust=0,gone=new Set(),sp=0}={})=>{const g=frame('sit',0,'light',spOf(sp).coats[coat]?coat:spOf(sp).coat,acc||'none',null,sp),c=cv.getContext('2d'),P=dustPts(g,dust);draw(c,g);P.forEach(([x,y],i)=>{if(!gone.has(i))dustAt(c,x,y,i)});return P},coats:Object.keys(COATS),poses:KEYS,places:Object.keys(SCENES),
 frame:(k,f,tm,coat,acc,sp=0)=>frame(k,f,tm,spOf(sp).coats[coat]?coat:spOf(sp).coat,acc||'none',null,sp),species,fall:(c,se,R,n,ms=Date.now(),sk='light')=>fall(c,{P:true,ms,sk},se,R,n),
 _t:{lampOn,FOOT_X,carry:()=>CARRY&&{...CARRY},carryStart,carryMove,carryStep,carryDrop,carrySet:v=>{CDRAW=v;sLast=''},setStage:n=>{S.stage=n},HANG,hangKey,LIFT,FUR_DUST,step,cat,sceneBg,sceneFg,SW,SH,CY,bbox,bubblePos:()=>bub&&bub.style.transform,seen:SEEN,setReadMs:v=>{RMS=v},talking,XMIN,XMAX,frame,draw,W,H,COATS,KEYS,IDLE_NAMES,setPlaying:v=>{playing=v},setPart:v=>{PART=v},dayPart,setTod:v=>{TOD=v},setTrait:i=>{PS=PERS[i]||{}},PERS,setFam:(n,ms=0)=>{FAM=n;AT_MS=ms},wary,PLW,slowBlink,zoneAt,tolLv,headAt,fxs:()=>FXS,TOL,TOLK,palOf:(id,sk)=>palOf(SCENES[id],sk),layer,scenes:SCENES,trainX,birdAt,shishiA,setNow:v=>{NOW=v;sLast=''},setSeason:v=>{SEAS=v;sLast=''},sniffGo,novel,circleSteps,setBox:v=>{BOXF=v;sLast=''},toys:()=>[...TOYS],SPOTS,spotAt,TOY,BALL,WAND,decor:()=>[...DECOR],DEC,DARU,daruGo,airT,arcY,toyGo,boxOn:()=>boxOn(),setChrono:v=>{CHR=v},setJit:v=>{JITF=v!==false},setRand:v=>{Math.random=v==null?RAND0:mb32(v>>>0)},boxDay,BOX,setBoxSeen:v=>{BOX_SEEN=v?boxKey():''},leave,poke,decide,catPose,setSnow:v=>{SNOWF=v;sLast=''},setLat:d=>{LAT=d*Math.PI/180;MOON=moonAt(NOW??Date.now());for(const k in bgC)delete bgC[k];sLast=''},latOf,lat:()=>LAT*180/Math.PI,snowDay,season,fall,moonAt,moonKey,moonIdx,moonBmp,moonGlow,DUR,bflyAt,baskX,sunSkew,BIRD_ON,TRAIN_T,hunt,birdSeen,trainSeen,goTo,sceneW,
  // ตัวช่วยวาดสำหรับร่างท่าในหน้าพรีวิว/ไฟล์ร่างใน docs/ (เพิ่มท่าร่างลง POSES แล้วเรียก frame ได้) แอปไม่ได้ใช้
  POSES,speciesOf:spOf,liftable,lib:LIB}};
})();
