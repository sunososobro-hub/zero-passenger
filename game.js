{
let meI=PEOPLE;const L0={dash:0,stam:6},me=()=>actor(meI);
const $=i=>document.getElementById(i),T=THREE,TAU=Math.PI*2;
const calmMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R;try{R=new T.WebGLRenderer({canvas:$('view'),antialias:true})}catch{ // 沒有 3D 顯示：講清楚，選單與房間照常
  R={setPixelRatio(){},setSize(){},render(){}};const w=document.createElement('p');w.textContent='這個瀏覽器沒開 3D 顯示，看不到畫面。請換 Chrome 或 Safari，或到瀏覽器設定打開硬體加速。';w.style.cssText='font-weight:900;color:#ffb3a7';document.querySelector('#menu h1').after(w)}
R.setPixelRatio(Math.min(devicePixelRatio,1.75));
R.outputEncoding=T.sRGBEncoding;
const S=new T.Scene(),cam=new T.PerspectiveCamera(74,1,.05,1900);S.background=new T.Color('#0a0d14').convertSRGBToLinear();S.fog=new T.Fog(new T.Color('#120d0c').convertSRGBToLinear(),22,95);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;S.add(cam);cam.rotation.order='YXZ';
const hemi=new T.HemisphereLight('#fff1dc','#8a6a58',.62),sun=new T.DirectionalLight('#fff0d8',.3);sun.position.set(.5,1,.25);S.add(hemi,sun);
const lin=c=>new T.Color(c).convertSRGBToLinear(),L=(c,o)=>new T.MeshLambertMaterial({color:lin(c),...o}),BC=c=>new T.MeshBasicMaterial({color:lin(c)}),B=new T.BoxGeometry(1,1,1);
const box=(p,m,x,y,z,w,h,d)=>{const o=new T.Mesh(B,m);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o};
function tex(w,h,f,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t}

const brass=L('#d2a352'),m={red:L('#b3263a')};
/* ---------- 船：四層甲板。零件來自 meshmoor（models.jovenven.com），抓不到就用素色方塊頂著 ---------- */
const CDN='https://models.jovenven.com/',SET='styles/modern-realistic/';
const HTS=[3.3,3.7,3.7,3.4],P3=(o,y=0)=>new T.Vector3(o.x,heightAt(o.x,o.z)+y,o.z-deckOf(o.z)*OFF); // 遊戲座標 → 畫面座標
const decks=DECKY.map(()=>{const g=new T.Group();S.add(g);return g}),inner=DECKY.map((_,d)=>{const g=new T.Group();decks[d].add(g);return g}); // inner：從挑高那邊看不到的零件，隔層時不畫
const atrium=(x,z,d)=>(d===1||d===2)&&x>11*C-.2&&x<44*C+.2&&z>7*C-.3&&z<16*C+.3;
/* 光：每格先算好亮度和顏色，乘進每個零件，不用即時燈 */
const AMB=[[.36,.41,.44],[.46,.36,.25],[.42,.34,.25],[.26,.32,.44]],WARM=[1.15,.78,.44],COLD=[1.05,1.2,1.28],lampAt=[];
const open=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&grid[I(x,y)]!==WALL&&room[I(x,y)]>=0;
const put3=[]; // [零件, 層, x, y, z, 轉角, sx, sy, sz, 亮度]
const lit=(x,z,d)=>{const c=[...AMB[d]],rm=room[I(ci(x),Math.min(H-1,ci(z+d*OFF)))];for(const l of lampAt){if(l.d!==d)continue;const q=(l.x-x)**2+(l.z-z)**2;if(q>90)continue;const k=l.k*(l.r===rm||rm<0?1:.4)/(1+q/3.2);for(let i=0;i<3;i++)c[i]+=l.c[i]*k}return c};
const item=(n,d,x,y,z,ry=0,s=[1,1,1])=>put3.push([n,d,x,y,z,ry,...s]);
const lamp=(n,x,y,r,k=1,c=WARM,dy=0)=>{const d=y/DH|0,X=cc(x),Z=cc(y)-d*OFF;lampAt.push({d,x:X,z:Z,k,c,r});if(n)item(n,d,X,DECKY[d]+HTS[d]+dy,Z)};
const CREWR=[1,4,8,9,10,11,12],isOpenSea=(x,y)=>{const l=y%DH,d=y/DH|0;return d===3?!(x>38&&x<46&&l>8&&l<14):d===2&&(l===0||l===22)&&x>11&&x<43};
/* 燈 */
for(const[a,b,c,e,r]of zones){const d=b/DH|0;if(d===3||r===21||r===6||(a===c&&b===e))continue;const crew=CREWR.includes(r);
  if(r===7&&c-a>20){for(let x=a+2;x<=c;x+=4)for(const y of[b+.5,e-.5])lamp('chandelier',x,y,7,.95);for(let x=a;x<=c;x+=2)for(const y of[b-.4,e+.4])lamp(null,x,y,7,.4);continue}
  const nx=Math.max(1,Math.round((c-a+1)/(crew?5:4))),ny=Math.max(1,Math.round((e-b+1)/5));
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=a-.5+(i+.5)*(c-a+1)/nx,y=b-.5+(j+.5)*(e-b+1)/ny,k=I(Math.round(x),Math.round(y));if(grid[k]===HOLE||room[k]===21)continue;const dead=crew&&(i*7+j*3+a)%4===3;lamp(crew?'tube_lamp':r===3||r===18?'chandelier':'ceiling_lamp_mid',x,y,r,dead?.12:crew?.95:1.05,crew?COLD:WARM)}}
for(const s of stairs){lamp(null,s.x-s.s,(s.a+s.b)/2,21,.6);lamp(null,s.x+s.s*2,(s.a+s.b)/2,21,.6);lamp(null,s.x+s.s*4,(s.a+s.b)/2+DH,20,.7)}
{const o=3*DH;for(const[x,y]of[[17,8],[17,14],[13,11],[21,11]])lampAt.push({d:3,x:cc(x),z:cc(y),k:.8,c:[.2,.75,.85],r:20});for(const[x,y]of[[26,11],[30,11],[34,11]])lampAt.push({d:3,x:cc(x),z:cc(y),k:.9,c:WARM,r:20});
  for(let x=6;x<52;x+=3)for(const y of[4.5,17.5]){item('lamp_post',3,cc(x),DECKY[3],cc(y));lampAt.push({d:3,x:cc(x+1.5),z:cc(y),k:.55,c:WARM,r:20})}for(const x of[39,42,45])for(const y of[8,14])lampAt.push({d:3,x:cc(x),z:cc(y),k:.6,c:WARM,r:20})}
/* 牆：開著的格子碰到牆就貼一片，看是什麼房間 */
const PANEL={1:'wall_crew',9:'wall_crew',10:'wall_crew',11:'wall_crew',12:'wall_crew',4:'wall_tile',8:'wall_tile',2:'wall_cream',17:'wall_cream_rail',21:'wall_cream',6:'wall_deck',20:'wall_deck'},SHOP=['jewels','clothes','perfume','bar'];
const doorSet=new Map(doorDefs.map(d=>[I(d.x,d.y),d])),stairHole=new Set(),grandCells=new Set();
for(const s of stairs)for(let y=s.a;y<=s.b;y++)for(let i=0;i<4;i++)if(!s.grand)stairHole.add(I(s.x+i*s.s,y+DH));
for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!open(x,y))continue;const k=I(x,y),d=y/DH|0,r=room[k],yy=DECKY[d];if(portal[k]>=0&&stairHole.has(k))continue;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||nx>=W||ny<0||ny>=H)continue;const q=I(nx,ny),wx=cc(x)+dx*C/2,wz=cc(y)-d*OFF+dy*C/2,ry=Math.atan2(-dx,-dy);
    if(grid[q]===WALL){if(isOpenSea(nx,ny)){item('balcony_railing_mid',d,wx-dx*.08,yy,wz-dy*.08,ry);continue}
      let n=PANEL[r]||'wall_mahogany';if(d===0&&r===21)n='wall_crew';if(r===7&&dy){const e=(ny+dy)%DH<11?0:1;n='shop_window_'+SHOP[(x*3+e+(x>>2))%4]}
      item(n,d,wx,yy,wz,ry,[1.03,HTS[d]/3.4,1])}
    else if(grid[q]===HOLE&&grid[k]!==HOLE&&d<3&&d>0&&portal[k]<0&&room[k]!==21||(stairHole.has(q)&&d===3&&grid[k]===FLOOR&&portal[k]<0&&portal[q]<0))item('gallery_edge',d,wx,yy,wz,ry+Math.PI)}
  if(grid[k]===LOW&&!props.some(p=>p.x===x&&p.y===y)&&!spotDefs.some(p=>p.x===x&&p.y===y)&&!(d===3&&x>46&&y%DH<8)){const st=r===7;if(st)item('curb',d,cc(x),yy,cc(y)-d*OFF);item(d===3?'planter_tree':'potted_palm_mid',d,cc(x),yy+(st?.45:0),cc(y)-d*OFF,x*1.3,st?[.8,.8,.8]:[1.1,1.1,1.1])}}
/* 地板、天花板：角落顏色取平均，光暈才會連續 */
const TX={street:['marble_floor_c',4.8,'#d9cdb8'],carpet:['carpet_red_c',2.2,'#701019'],teak:['teak_c',1.9,'#8f6238'],plate:['deckplate_c',1.2,'#4b5052'],tile:['tile_c',1.6,'#d8d0bc'],wood:['mahogany_c',1.4,'#5c2816'],marble:['white_marble_c',3.2,'#ddd5c6'],ceil:['cream_panel_c',3,'#d8ccb0'],crewceil:['crew_white_c',3.4,'#5a5e5e']};
const FLOORT={0:'marble',1:'plate',2:'carpet',3:'carpet',4:'tile',5:'carpet',6:'teak',7:'street',8:'tile',9:'plate',10:'plate',11:'plate',12:'tile',13:'wood',14:'marble',15:'carpet',16:'wood',17:'carpet',18:'wood',19:'carpet',20:'teak',21:'plate'};
const texL=new T.TextureLoader();texL.setCrossOrigin('anonymous');const surfM={};
{const buf={},push=(t,d,x,y,h,up)=>{const b=buf[t+d]=buf[t+d]||{t,d,p:[],n:[],u:[],c:[],i:[]},s=TX[t][1],o=b.p.length/3;
    for(const[i,j]of[[0,0],[1,0],[1,1],[0,1]]){const X=(x+i)*C,Z=(y+j)*C-d*OFF;let c=[0,0,0],m=0;for(const[a,e]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){const gx=ci(X+a),gy=ci(Z+e)+d*DH;if(open(gx,gy)||(gx>=0&&gy>=0&&gx<W&&gy<H&&grid[I(gx,gy)]===HOLE)){const l=lit(X+a,Z+e,d);m++;for(let q=0;q<3;q++)c[q]+=l[q]}}const kk=(up?1:.8)/(m||1);b.p.push(X,h,Z);b.n.push(0,up?1:-1,0);b.u.push(X/s,Z/s);b.c.push(c[0]*kk,c[1]*kk,c[2]*kk)}
    b.i.push(...(up?[o,o+2,o+1,o,o+3,o+2]:[o,o+1,o+2,o,o+2,o+3]))};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!open(x,y)&&!(grid[I(x,y)]===HOLE))continue;const k=I(x,y),d=y/DH|0,r=room[k],up=k+W*DH;
    const sky=d===3&&x>22&&x<37&&grid[k]===HOLE,hole=(grid[k]===HOLE&&d<3)||stairHole.has(k)||sky||(portal[k]>=0&&deckOf(cc(y))>deckOf(cc(portal[k]/W|0)));
    if(!hole)push(r===21&&d>0?(d===1?'street':'carpet'):FLOORT[r]||'teak',d,x,y,DECKY[d],true);
    if(d<3){const v=grid[up]===HOLE&&(d+1<3||stairHole.has(up)||(x>22&&x<37))||stairHole.has(up)||(portal[up]>=0&&portal[up]<up);if(!v)push(CREWR.includes(r)||d===0?'crewceil':'ceil',d,x,y,DECKY[d]+HTS[d],false)}}
  for(const k in buf){const b=buf[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.i);
    const mt=surfM[b.t]=surfM[b.t]||new T.MeshStandardMaterial({color:lin(TX[b.t][2]),vertexColors:true,roughness:b.t==='street'||b.t==='marble'?.32:b.t==='tile'||b.t==='wood'?.45:.9,metalness:0});decks[b.d].add(new T.Mesh(g,mt))}}
/* 樓板側面：樓梯口和天窗的洞，兩層之間那一截 */
{const f=new T.MeshLambertMaterial({color:lin('#b9a888')});const edge=(d,x,y,dx,dy)=>{const h=DECKY[d]-DECKY[d-1]-HTS[d-1]+.02,o=new T.Mesh(new T.PlaneGeometry(C,h),f);o.position.set(cc(x)+dx*C/2,DECKY[d]-h/2,cc(y)-d*OFF+dy*C/2);o.rotation.y=Math.atan2(-dx,-dy);decks[d-1].add(o)};
  for(let y=DH;y<H;y++)for(let x=0;x<W;x++){const k=I(x,y),d=y/DH|0,sk=q=>stairHole.has(q)||(d===3&&grid[q]===HOLE&&q%W>22&&q%W<37);if(sk(k))for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(!sk(I(x+dx,y+dy)))edge(d,x,y,dx,dy)}}
/* 天窗兩端的半圓牆 */
{const sh=new T.Shape();sh.moveTo(-4,0);for(let i=0;i<=20;i++){const a=i/20;sh.lineTo(-4+8*a,1.1*Math.pow(Math.sin(Math.PI*Math.min(a,.9999)),.7))}const g=new T.ShapeGeometry(sh),mt=new T.MeshStandardMaterial({color:lin('#b8a882'),side:T.DoubleSide,roughness:.7});for(const d of[2,3])for(const x of[23*C,37*C]){const o=new T.Mesh(g,mt);o.position.set(x,DECKY[3]+.02,cc(11));o.rotation.y=Math.PI/2;decks[d].add(o)}}
/* 樓梯、天窗、泳池、煙囪這些大件 */
for(const s of stairs){const d=s.d,x=cc(s.x+s.s*1.5),z=cc((s.a+s.b)/2)-d*OFF;item(s.grand?'grand_stair':'service_stair',d,x,DECKY[d],z,s.s>0?-Math.PI/2:Math.PI/2,[1,(DECKY[d+1]-DECKY[d])/4,1])}
for(const d of[2,3])for(let i=0;i<4;i++)item('skylight',d,cc(23)-C/2+22.4*(i+.5)/4,DECKY[3]+.02,cc(11),Math.PI/2,[1,1,5.6/4.8]);
item('swimming_pool',3,cc(17),DECKY[3],cc(11));item('helipad',3,cc(9),DECKY[3]+.01,cc(11),Math.PI/2);item('water_slide',3,cc(48.5),DECKY[3],cc(5.5));
for(const y of[10,12])item('hot_tub',3,cc(47.5),DECKY[3],cc(y),y<11?Math.PI:0);item('funnel',3,cc(42),DECKY[3]+3.3,cc(11),Math.PI/2,[1,1,.95]);item('roof',3,cc(42),DECKY[3]+3.3,cc(11));
for(let x=0;x<W;x++)if(open(x,11)&&room[I(x,11)]===1)item('pipe_rack',0,cc(x),DECKY[0]+HTS[0],cc(11));
for(let x=6;x<50;x+=1){const y=x%2?9:13;if(grid[I(x,y)]===WALL&&x%9<2)item('fire_box',0,cc(x),DECKY[0],y===9?10*C+.05:13*C-.05,y===9?0:Math.PI)}
for(let x=20;x<=37;x+=4)for(const y of[9,14])item('column',1,x*C,DECKY[1],y*C,0,[1,HTS[1]/3.4,1]);
for(const d of[1,2])item('elevator_door',d,11*C-.04,DECKY[d],cc(11),-Math.PI/2,[1,HTS[d]/3.4,1]);
for(let i=0;i<34;i++){const c=free[(i*379+57)%free.length],r=room[I(c[0],c[1])];if([7,17,18,1,20].includes(r)){const d=c[1]/DH|0;item('dropped_luggage',d,cc(c[0])+((i*7)%5-2)*.12,DECKY[d],cc(c[1])-d*OFF+((i*11)%5-2)*.12,i*1.7)}}
/* 家具：k → [零件, 靠牆往後推多少, 縮放] */
const KIT={closet:['wardrobe',.38],wardrobe:['wardrobe',.38],shower:['shower_stall_mid',.12],locker:['staff_locker',.5],cupboard:['kitchen_cupboard',.42],counter:['kitchen_counter',0],table:['round_table_mid',0],crate:['prop_trunk_mid',.1],crates:['cargo_crates',0],cage:['roll_cage_mid',.1],laundry:['laundry_cart_mid',.1],
  rack:['costume_rack_mid',0],curtain:['stage_curtain_mid',.3,1.15],seat:['theatre_seat_mid',.1,1.15],flat:['stage_flat_mid',0],screen:['folding_screen_mid',0],buffet:['buffet_table_mid',0],slot:['slot_machine_mid',.2,1.15],roulette:['roulette_table',0],bar:['bar_counter',0],shelf:['bar_shelf',.5],vitrine:['display_case',0],bookcase:['bookcase',.3],
  plant:['potted_palm_mid',0,1.3],kiosk:['round_planter',0],planter:['planter_tree',0],lounger:['sun_lounger',.2],towel:['towel_cart',0],washer:['washing_machine',.3],bed:['double_bed_mid',0],lifeboat:['lifeboat',.15],engine:['engine_block',0],divider:['balcony_divider',0]};
const pil=new Map(props.filter(p=>p.k==='pillow').map(p=>[I(p.x,p.y),1])),spotI=[];
const place=(k,x,y,fx,fy)=>{const q=KIT[k];if(!q)return -1;const d=y/DH|0,s=q[2]||1;let ry=Math.atan2(fx,fy),X=cc(x)-fx*q[1],Z=cc(y)-d*OFF-fy*q[1];
  if(k==='bed'){const u=pil.has(I(x,y-1));ry=u?0:Math.PI;Z+=u?-.95:.95}if(k==='lifeboat')ry+=Math.PI/2;if(k==='divider')ry=Math.PI/2;if(k==='engine')X+=.8;
  item(q[0],d,X,DECKY[d],Z,ry,[s,s,s]);return put3.length-1};
for(const p of props)if(p.k!=='pillow'&&p.k!=='boat'&&!(p.k==='engine'&&p.dx===1))place(p.k,p.x,p.y,p.dx||0,p.dy===undefined?1:p.dy);
spotDefs.forEach((s,i)=>spotI[i]=place(s.k,s.x,s.y,Math.sign(s.ax-s.x),Math.sign(s.ay-s.y)));
/* 頂著用的方塊：[寬,高,深,顏色,底離地] */
const FB={wall_crew:[1.6,3.4,.04,'#cdd0ca'],wall_tile:[1.6,3.4,.04,'#ded6c4'],wall_cream:[1.6,3.4,.04,'#d9ccaf'],wall_cream_rail:[1.6,3.4,.04,'#d9ccaf'],wall_mahogany:[1.6,3.4,.04,'#5c2418'],wall_deck:[1.6,3.4,.04,'#cfc8b6'],gallery_edge:[1.6,1.6,.1,'#b9904a',-.6],balcony_railing_mid:[1.6,1.1,.08,'#b9904a'],skylight:[8,.1,4.8,'#f0d79a'],swimming_pool:[11.2,.5,11.2,'#3aa8b4'],helipad:[9,.02,9,'#8a8a80'],
  grand_stair:[4.8,.1,6.4,'#8a1a26'],service_stair:[1.5,.1,6.4,'#555'],funnel:[6,13,8,'#e6dfcc'],water_slide:[5,9,5,'#1f6a70'],hot_tub:[3,.7,3,'#8f6238'],curb:[1.6,.45,1.6,'#cfc4b0'],roof:[11.4,.12,8.2,'#cfc8b6'],double_bed_mid:[1.6,.7,2.1,'#8c2030'],tube_lamp:[1.2,.1,.15,'#eef6ff',-.15],chandelier:[.8,.4,.8,'#ffdf9c',-1],ceiling_lamp_mid:[.5,.1,.5,'#ffe2a6',-.1],pipe_rack:[1.6,.15,2.4,'#8c8f8c',-.25],lamp_post:[.1,2.6,.1,'#8f6238'],column:[.4,3.4,.4,'#e0d8c8'],dropped_luggage:[.6,.4,.2,'#6b3d20'],round_table_mid:[1.6,.85,1.6,'#eee6d6'],lifeboat:[1.6,1.2,4.6,'#d8622a',1.2]};
const ONLYBOX=new Set(['curb','roof']);
/* 組成：同一層、同一種零件一次畫完 */
const Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),V1=new T.Vector3(),V2=new T.Vector3(),mtx=(a,m=new T.Matrix4())=>m.compose(V1.set(a[2],a[3],a[4]),Q.setFromAxisAngle(UP,a[5]),V2.set(a[6],a[7],a[8]));
const bySet=new Map();put3.forEach((a,i)=>{const k=a[1]+(atrium(a[2],a[4],a[1])?'a':'b')+a[0];if(!bySet.has(k))bySet.set(k,[]);bySet.get(k).push(i)});const live={};
function assemble(key,parts){const ids=bySet.get(key),d=+key[0];const home=key[1]==='a'?decks[d]:inner[d];for(const o of live[key]||[])home.remove(o);const col=new T.Color();
  live[key]=parts.map(({g,m})=>{const o=new T.InstancedMesh(g,m,ids.length);ids.forEach((id,i)=>{const a=put3[id];o.setMatrixAt(i,mtx(a,M));const f=.5,l=lit(a[2]+Math.sin(a[5])*f,a[4]+Math.cos(a[5])*f,d);o.setColorAt(i,col.setRGB(...l))});o.frustumCulled=false;home.add(o);return o});
  ids.forEach((id,i)=>{put3[id].at=[key,i]})}
const M=new T.Matrix4(),boxOf=n=>{const b=FB[n]||[1.2,1.1,1,'#7b4a2a'],g=new T.BoxGeometry(b[0],b[1],b[2]);g.translate(0,b[1]/2+(b[4]||0),/^wall|^shop/.test(n)?b[2]/2:0);if(n.endsWith('_stair'))g.applyMatrix4(new T.Matrix4().makeShear?new T.Matrix4().set(1,0,0,0,0,1,-4/6.4,2,0,0,1,0,0,0,0,1):M);return[{g,m:new T.MeshStandardMaterial({color:lin(b[3]),roughness:.8})}]};
for(const n of SHOP)FB['shop_window_'+n]=[1.6,3.4,.2,'#c98f4a'];
for(const k of bySet.keys())assemble(k,boxOf(k.slice(2)));
/* 移動或藏起一件家具（撞櫃子會晃、自己躲進去要看不到） */
function nudge(id,rz,hide){const a=put3[id];if(!a||!a.at)return;const q=rz*1e3+(hide?1e6:0);if(a.q===q)return;a.q=q;mtx(a,M);if(hide)M.scale(V2.set(0,0,0));else if(rz)M.multiply(new T.Matrix4().makeRotationZ(rz));for(const o of live[a.at[0]]){o.setMatrixAt(a.at[1],M);o.instanceMatrix.needsUpdate=true}}
/* 環境反光：一間小小的暖色房間，黃銅和大理石才有東西可以映 */
const env=(c1,c2)=>{const s=new T.Scene(),g=new T.BoxGeometry(1,1,1),b=(c,x,y,z,w,h,d,k=1)=>{const o=new T.Mesh(g,new T.MeshBasicMaterial({color:lin(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);o.scale.set(w,h,d);s.add(o)};b(c1,0,0,0,20,10,20);for(const[x,z]of[[-5,-4],[5,-4],[-5,4],[5,4],[0,0]])b(c2,x,4.6,z,1.6,.2,1.6,9);b(c2,-9.7,0,0,.1,3,5,2.5);b(c2,9.7,0,3,.1,3,5,2.5);const p=new T.PMREMGenerator(R),t=p.fromScene(s,.03).texture;p.dispose();return t};
if(R.capabilities)S.environment=env('#5a4632','#ffdca8');
/* 夜空和海 */
const skyT=tex(1024,512,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#04070f');a.addColorStop(.42,'#0e2036');a.addColorStop(.5,'#2a4660');a.addColorStop(.505,'#0a1a28');a.addColorStop(1,'#050c14');g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.fillStyle=`rgba(255,250,235,${.25+(i*37%70)/100})`;const s=i%23?1:2;g.fillRect((i*197.3)%w,(i*i*7.7)%(h*.47),s,s)}g.fillStyle='#f6efcf';g.beginPath();g.arc(300,150,9,0,TAU);g.fill()});
const mkSky=()=>{const g=new T.Group(),dome=new T.Mesh(new T.SphereGeometry(900,32,16),new T.MeshBasicMaterial({map:skyT,side:T.BackSide,fog:false,toneMapped:false}));dome.renderOrder=-2;g.add(dome);
  const sea=new T.Mesh(new T.PlaneGeometry(1700,1700),new T.MeshStandardMaterial({color:lin('#0b2233'),roughness:.38,metalness:0,envMapIntensity:.06,normalScale:new T.Vector2(.55,.55),fog:false,normalMap:tex(256,256,(c,w)=>{const im=c.createImageData(w,w);for(let y=0;y<w;y++)for(let x=0;x<w;x++){const f=(a,b,p)=>Math.cos((a*x+b*y)*TAU/w+p),i=(y*w+x)*4;im.data[i]=128+26*(f(5,2,0)+f(9,-4,1)*.7+f(17,8,2)*.4);im.data[i+1]=128+26*(f(2,6,1)+f(-5,10,3)*.7+f(9,19,0)*.4);im.data[i+2]=235;im.data[i+3]=255}c.putImageData(im,0,0)},46,46)}));sea.material.normalMap.encoding=T.LinearEncoding;sea.material.normalMap.anisotropy=16;sea.rotation.x=-Math.PI/2;g.add(sea);g.sea=sea;return g};
const sky=mkSky();sky.sea.position.y=-14;sky.position.set(W*C/2,0,DH*C/2);S.add(sky);
/* 門：每扇自己動 */
const doorM=doorDefs.map(d=>{const g=new T.Group(),k=d.y/DH|0,h=HTS[k];const f=k===0?'#cdd0ca':'#5c2418',l=lit(cc(d.x),cc(d.y)-k*OFF,k),t=new T.MeshStandardMaterial({color:lin(f).multiply(new T.Color(...l)),roughness:.6});
  const leaf=new T.Group();leaf.position.x=-.5;box(leaf,new T.MeshStandardMaterial({color:lin(d.glass?'#9fd0d6':f),transparent:!!d.glass,opacity:d.glass?.35:1}),.5,1.05,0,1,2.1,.06);g.add(leaf);box(g,t,0,(h+2.45)/2,0,C,h-2.45,.14);g.leaf=leaf;g.light=l;g.position.set(cc(d.x),DECKY[k],cc(d.y)-k*OFF);
  if(open(d.x,d.y-1)&&open(d.x,d.y+1));else g.rotation.y=Math.PI/2;decks[k].add(g);return g});
const phoneM=phoneDefs.map(p=>{const g=new T.Group(),k=p.d;const l=box(g,new T.MeshBasicMaterial({color:'#ff5a4a'}),0,2.15,.1,.14,.1,.14);const b=box(g,L('#b3231d'),0,1.45,.1,.4,.6,.16);g.position.set(cc(p.x)+p.w*(C/2-.06),DECKY[k],cc(p.y)-k*OFF+(p.f||0)*(C/2-.06));g.rotation.y=Math.atan2(-p.w,-(p.f||0));decks[k].add(g);g.l=l;g.box=b;return g});
/* 招牌 */
function sign(t,d,x,y,z,ry,w=1.5){const k=tex(320,80,(g,a,h)=>{g.fillStyle='#2b0a12';g.fillRect(0,0,a,h);g.strokeStyle='#d2a352';g.lineWidth=6;g.strokeRect(5,5,a-10,h-10);g.fillStyle='#ffe9c4';g.font='900 40px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,a/2,h/2+3,a-30)});
  const p=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:k,side:ry===null?T.DoubleSide:T.FrontSide}));p.position.set(x,y,z);p.rotation.y=ry||0;decks[d].add(p);return p}
for(const d of doorDefs){const k=d.y/DH|0,r=room[I(d.x,d.y)];if(d.glass||r===2||r===11)continue;const u=room[I(d.x,d.y-1)]===r?1:-1;sign(ROOM[r],k,cc(d.x),DECKY[k]+2.72,cc(d.y)-k*OFF+u*(C/2+.02)*1,u>0?0:Math.PI,1.3)}
for(const s of stairs){const z=cc((s.a+s.b)/2)-s.d*OFF,ry=s.s>0?-Math.PI/2:Math.PI/2;sign('↑ '+DECKN[s.d+1],s.d,cc(s.x)-s.s*(C/2+.05),DECKY[s.d]+(s.grand?3.35:2.75),z,ry,1.5);
  const q=sign('↓ '+DECKN[s.d],s.d+1,cc(s.x+s.s*3)+s.s*(C/2-.05),DECKY[s.d+1]+(s.d===2?1.3:s.grand?3.2:2.75),z,ry+Math.PI,1.5);if(s.d===2)q.position.z+=1.5}
for(const y of[8.5,13.5])for(const[t,x,ry]of[['自助餐廳',11.5,Math.PI/2],['賭場',43.5,-Math.PI/2]])sign(t,1,x===11.5?12*C+.1:44*C-.1,DECKY[1]+2.95,cc(y),ry,2);
sign('電梯維修中',1,11*C-.2,DECKY[1]+1.6,cc(11),-Math.PI/2,.9);sign('電梯維修中',2,11*C-.2,DECKY[2]+1.6,cc(11),-Math.PI/2,.9);
/* 載入真的零件，一種好了就換一種 */
let ship=null;const S2=new T.Scene();
(async()=>{if(!T.GLTFLoader||!R.capabilities)return;const j=async u=>{const r=await fetch(CDN+u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw r.status;return r.json()};
  const{ref}=await j('v/zero-passenger/version.json'),{files}=await j(`r/${ref}.json`),mg=new T.LoadingManager();
  mg.setURLModifier(u=>{const h=CDN+ref+'/';if(!u.startsWith(h))return u;const f=files[decodeURIComponent(new URL(u).pathname).slice(ref.length+2)];return f?CDN+'o/'+f:u});
  const at=n=>CDN+ref+'/'+SET+n,find={};for(const f in files)if(f.startsWith(SET)&&f.endsWith('.glb'))find[f.split('/').pop().slice(0,-4)]=f.slice(SET.length);
  const tl=new T.TextureLoader(mg);tl.setCrossOrigin('anonymous');for(const k in surfM)tl.load(at('tex/'+TX[k][0]+'.jpg'),t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;surfM[k].map=t;surfM[k].color.set({carpet:'#b9a3a0',marble:'#c9bfae',crewceil:'#777b7b'}[k]||'#fff').convertSRGBToLinear();surfM[k].needsUpdate=true},undefined,()=>{});
  const gl=new T.GLTFLoader(mg),mats={},load=n=>find[n]?new Promise((y,no)=>gl.load(at(find[n]),y,undefined,no)):Promise.reject(n);
  const same=m=>{const k=m.name+(m.map?'':'x')+m.transparent;if(!mats[k]){mats[k]=m;m.vertexColors=true;if(m.map)m.map.anisotropy=4;if(m.name==='Lamp'||m.name==='Tube'||m.name==='Skylight')m.emissiveIntensity=1.6;if(m.name==='Brass'){m.metalness=.75}}return mats[k]};
  const flat=o=>{const out=[];o.updateMatrixWorld(true);o.traverse(q=>{if(q.isMesh){const g=q.geometry;g.applyMatrix4(q.matrixWorld);out.push({g,m:same(q.material)})}});return out};
  load('ocean_liner').then(g=>{ship=g.scene;ship.traverse(o=>{if(o.isMesh){o.material.vertexColors=true;if(/Lamp|Facade|Band|Pool|Tube/.test(o.material.name))o.material.emissiveIntensity=9}});S2.background=new T.Color('#050a12');const k=mkSky();k.sea.position.y=0;S2.add(k,ship,new T.HemisphereLight('#8fb0dc','#2a3a4a',.6));const mo=new T.DirectionalLight('#a9c4ea',.32);mo.position.set(200,220,140);S2.add(mo);S2.environment=S.environment;S2.traverse(o=>{if(o.material&&o.material.envMapIntensity!==undefined&&o!==k.sea)o.material.envMapIntensity=.16})}).catch(()=>{});
  const names=[...new Set(put3.map(a=>a[0]))].filter(n=>!ONLYBOX.has(n)),jobs=names.map(n=>async()=>{const p=flat((await load(n)).scene);for(const k of bySet.keys())if(k.slice(2)===n)assemble(k,p)});
  jobs.push(async()=>{for(const[n,want]of[['cabin_door',d=>!d.glass&&d.y>=DH],['balcony_door',d=>d.glass],['watertight_door',d=>d.y<DH]]){const s=(await load(n)).scene;doorDefs.forEach((d,i)=>{if(!want(d))return;const g=doorM[i],c=s.clone();if(d.y>=DH)c.scale.x=1.33;while(g.children.length)g.remove(g.children[0]);const h=HTS[d.y/DH|0];
      c.traverse(o=>{if(o.isMesh){const m=o.material=same(o.material).clone();m.color.multiply(new T.Color(...g.light));if(o.name!=='body')g.leaf=o}});g.leafY=g.leaf.rotation.y;g.add(c);if(d.y>=DH)box(g,new T.MeshStandardMaterial({color:lin('#4a1d12').multiply(new T.Color(...g.light)),roughness:.6}),0,(h+2.25)/2,0,C,h-2.25,.12)})}});
  jobs.push(async()=>{const s=(await load('emergency_phone_mid')).scene;phoneM.forEach(g=>{g.box.visible=false;const c=s.clone();c.position.y=0;const b=new T.Box3().setFromObject(c);if(b.max.y<1)c.position.y=1.5-(b.max.y+b.min.y)/2;g.add(c)})});
  let i=0;await Promise.all(Array.from({length:6},async()=>{while(i<jobs.length){const k=jobs[i++];try{await k()}catch(e){console.warn('零件沒載到',e)}}}));window.shipReady=true})().catch(e=>console.warn('模型庫連不上，先用方塊',e));

/* 角色 */
const sk0=['#f0c39c','#d99e74','#a86d48','#f6d3b3'],cl=['#d8432f','#2f7f8c','#e5a93a','#f1e7d5','#6b3b74','#3c6b45','#d9738a','#33506e'],hr=['#2a1712','#5a3420','#b98a4a','#d9d3c8','#7a2a1a'];
const Zs=L('#9db06a'),Zd=L('#6f7f45'),blood=L('#7d0b1f'),wht=new T.MeshBasicMaterial({color:'#fff'}),blk=new T.MeshBasicMaterial({color:'#1b0d0d'}),zeye=new T.MeshBasicMaterial({color:'#f2ff9c'});
const mats=c=>c.map(x=>L(x)),SK=mats(sk0),CL=mats(cl),HR=mats(hr),crewW=L('#fbfaf5'),navy=L('#23384d');
const gH=new T.SphereGeometry(.17,14,12),gHair=new T.SphereGeometry(.185,14,8,0,TAU,0,1.55),gT=new T.CylinderGeometry(.19,.24,.62,12),gA=new T.CylinderGeometry(.055,.05,.56,8),gL=new T.CylinderGeometry(.085,.07,.78,8),gE=new T.SphereGeometry(.026,6,6),gSk=new T.CylinderGeometry(.2,.36,.5,12),gSh=new T.CircleGeometry(.36,16);
gA.translate(0,-.26,0);gL.translate(0,-.39,0);
const shM=new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.28,depthWrite:false});
const add=(p,g,mt,x,y,z)=>{const o=new T.Mesh(g,mt);o.position.set(x,y,z);p.add(o);return o};
const scentM=new T.SpriteMaterial({map:tex(64,64,(g)=>{const a=g.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'#fff');a.addColorStop(.3,'#ff4b3a');a.addColorStop(1,'#ff2a2a00');g.fillStyle=a;g.fillRect(0,0,64,64)}),depthTest:false,transparent:true,fog:false});
const ppl=[];for(let i=0;i<=PEOPLE;i++){
  const o=new T.Group(),b=new T.Group(),crew=i%8===7,skin=SK[i*7%4],c=crew?crewW:CL[i*5%8],w=!crew&&i%3===1;o.add(b);
  const q={o,b,skin:[],eyes:[],s0:skin};
  add(b,gT,c,0,1.12,0);if(w)add(b,gSk,c,0,.68,0);
  q.head=new T.Group();q.head.position.y=1.6;b.add(q.head);q.skin.push(add(q.head,gH,skin,0,0,0));
  const h=add(q.head,gHair,HR[i*3%5],0,.025,-.02);if(w){h.scale.y=1.1;add(q.head,gT,HR[i*3%5],0,-.12,-.13).scale.set(.75,.5,.35)}
  if(crew){add(q.head,gT,navy,0,.17,0).scale.set(.98,.16,.98)}
  for(const s of[-1,1]){q.eyes.push(add(q.head,gE,blk,s*.065,.02,.155))}
  q.mouth=box(q.head,blood,0,-.08,.15,.09,.06,.05);q.mouth.visible=false;
  q.arm=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.26,1.38,0);add(g,gA,c,0,0,0).scale.y=.6;q.skin.push(add(g,gA,skin,0,-.12,0));g.children[1].scale.set(.85,.85,.85);b.add(g);return g});
  if(crew)box(q.arm[1],m.red,0,-.62,.1,.14,.4,.14);
  q.leg=[-1,1].map(s=>add(b,gL,w?skin:crew?navy:HR[(i+1)%2?0:4],s*.11,.8,0));if(w)q.skin.push(...q.leg);
  const sh=add(o,gSh,shM,0,.02,0);sh.rotation.x=-Math.PI/2;
  q.sc=new T.Sprite(scentM);q.sc.renderOrder=9;q.sc.visible=false;S.add(q.sc);
  o.scale.setScalar(.94+(i*37%11)/70);S.add(o);ppl.push(q)}
/* 殭屍：皮膚螢光綠、衣服頭髮全變髒黑綠，遠看和背影都認得出來 */
const Zglow=L('#8fe03a',{emissive:lin('#4f9a12')}),Zrag=L('#26301f');
function skinTo(q,z){q.b.traverse(o=>{if(!o.isMesh||o===q.mouth)return;o.userData.m=o.userData.m||o.material;o.material=!z?o.userData.m:q.eyes.includes(o)?zeye:q.skin.includes(o)?Zglow:Zrag});
  for(const e of q.eyes)e.scale.setScalar(z?1.9:1);q.mouth.visible=z;q.z=z}
/* 自己的手 */
const hands=[-1,1].map(s=>{const g=new T.Group(),a=new T.Mesh(new T.CylinderGeometry(.034,.045,.42,10),CL[1]);a.rotation.x=-1.45;a.position.z=.17;g.add(a);g.scale.setScalar(.8);const h=box(g,Zs,0,.03,-.1,.1,.05,.13);for(let i=0;i<4;i++)box(g,i%2?Zd:Zs,-.039+i*.026,.035,-.2,.02,.03,.1).rotation.x=.4;g.position.set(s*.24,-.27,-.5);g.s=s;cam.add(g);return g});
/* 噴霧粒子 */
const puffs=[];const pm=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.55,depthWrite:false});const pg=new T.SphereGeometry(.2,8,6);
function spray(e){for(let i=0;i<14;i++){const o=new T.Mesh(pg,pm);o.position.copy(P3(e,1.2));const a=e.a+(Math.random()-.5)*.8,v=2+Math.random()*3;o.v=[Math.sin(a)*v,Math.random()*.8,Math.cos(a)*v];o.l=.9;S.add(o);puffs.push(o)}}

/* 聲音 */
let ac;const rumble=()=>{if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)()}catch{return}
  const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++)d[i]=l=l*.985+(Math.random()*2-1)*.06;ac.nb=b;n.buffer=b;n.loop=true;const f=ac.createBiquadFilter(),g=ac.createGain();f.frequency.value=110;g.gain.value=.35;n.connect(f).connect(g).connect(ac.destination);n.start()};
function out(e,vol){const g=ac.createGain(),p=me(),dx=e.x-p.x,dz=e.z-p.z-(deckOf(e.z)-deckOf(p.z))*OFF,d=far(e.x,e.z,p.x,p.z);g.gain.value=vol/(1+d*d*.03);let t=g;if(ac.createStereoPanner){const s=ac.createStereoPanner();s.pan.value=d<.5?0:Math.max(-.9,Math.min(.9,-(dx*Math.cos(p.a)-dz*Math.sin(p.a))/d));g.connect(s);t=s}t.connect(ac.destination);return g}
function tone(e,ty,a,b,len,vol){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out(e,vol));o.start();o.stop(t+len)}
function hiss(e,fq,len,vol){if(!ac)return;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;n.buffer=ac.nb;f.type='bandpass';f.frequency.value=fq;g.gain.setValueAtTime(4,t);g.gain.exponentialRampToValueAtTime(.001,t+len);n.connect(f).connect(g).connect(out(e,vol));n.start(t,Math.random());n.stop(t+len)}

/* 紀錄 */
const KEY='zero-passenger-times';let times=[];try{times=JSON.parse(localStorage.getItem(KEY))||[]}catch{}
const fmt=t=>{const d=Math.floor(t*10+1e-6);return(d/600|0)+':'+String((d%600)/10|0).padStart(2,'0')+'.'+d%10};
const ranks=()=>{for(const i of['rank','rank2'])$(i).innerHTML=times.map((t,k)=>`<li>${fmt(t)}${k?'':'　最快紀錄'}</li>`).join('')};
let mode='menu',yaw=0,pit=0,lun=0,shakeT=0,msgT=0,walk=0,locked=false;const key={},stick={x:0,y:0};
const say=(s,t=3)=>{$('msg').textContent=s;msgT=t};
function show(k){mode=k;for(const i of['menu','pause','end','lobby'])$(i).hidden=i!==k;$('hud').hidden=k!=='play'&&k!=='pause';$('pads').style.visibility=k==='play'?'':'hidden'}
function lock(){try{const r=$('view').requestPointerLock&&$('view').requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch{}}
function start(){newGame();G.p.ctl=0;meI=PEOPLE;L0.dash=0;L0.stam=6;ppl.forEach(q=>{skinTo(q,false);q.o.rotation.set(0,0,0)});yaw=Math.PI/2;pit=0;for(const k in key)key[k]=0;rumble();show('play');if(!document.body.classList.contains('touch'))lock();
  $('bst').textContent=times[0]?'最快 '+fmt(times[0]):'還沒有紀錄';say('先挑落單的下手',4)}
function finish(){if(document.pointerLockElement)document.exitPointerLock();const w=G.over==='win',l=left();let rec=false;
  if(w){rec=!times.length||G.t<times[0];times.push(G.t);times.sort((a,b)=>a-b);times=times.slice(0,5);try{localStorage.setItem(KEY,JSON.stringify(times))}catch{}}
  $('eh').textContent=w?fmt(G.t):`跑掉 ${l} 個`;$('ep').textContent=w?(rec?'新紀錄。海妃號全船感染，直升機看了一眼就飛走了。':`全船感染。離最快紀錄還差 ${(G.t-times[0]).toFixed(1)} 秒。`):'直升機到了，活口被接走，明天你會上新聞。';
  $('es').innerHTML=`<dt>你咬的</dt><dd>${G.p.bites} 人</dd><dt>手下咬的</dt><dd>${PEOPLE-l-G.p.bites} 人</dd><dt>求救電話</dt><dd>打通 ${G.sos} 次</dd>`;
  $('cp').textContent='複製成績';$('cp').onclick=()=>{const s=w?`零號乘客：我花 ${fmt(G.t)} 感染整艘船，親口咬了 ${G.p.bites} 個。`:`零號乘客：我讓 ${l} 個人跑了，丟臉。`;navigator.clipboard.writeText(s).then(()=>$('cp').textContent='已複製',()=>$('cp').textContent='這裡不給複製')};
  ranks();show('end')}
const pname=i=>net&&net.names[i]||'';
function events(){const my=me().ctl,dead=undead(me());for(const e of G.ev){if(e.to!==undefined&&e.to!==my)continue;
  if(e.k==='bite'&&G.mp){if(e.v===my){$('red').style.opacity=1;shakeT=.5;say('你被咬了',2)}else if(e.v!==null&&e.v!==undefined)say(`${pname(e.v)} 被咬了`)}
  if(e.k==='rise'&&e.v===my&&G.mp){say('你變殭屍了，換你去咬人',4)}
  if(e.k==='occ')say('裡面已經有人了',1.2);
  if(e.k==='jam')say('有人擋在門口，關不起來',1.2);
  if(e.k==='breath')say('憋住了',1);
  if(e.k==='cough'&&me().st==='hide'&&Math.hypot(me().x-e.x,me().z-e.z)<.1)say('你咳出聲了',1.2);
  if(e.k==='bite'){tone(e,'sawtooth',190,60,.3,.35);hiss(e,900,.25,.6);if(e.by===my){shakeT=.25;$('red').style.opacity=1}}
  if(e.k==='scream')tone(e,'sawtooth',rnd(620,900),rnd(380,520),.7,.16);
  if(e.k==='cough'){hiss(e,700,.12,1.6);setTimeout(()=>mode==='play'&&hiss(e,600,.14,1.3),190)}
  if(e.k==='bang')tone(e,'triangle',120,45,.2,1);
  if(e.k==='smash')hiss(e,400,.5,2);
  if(e.k==='door')tone(e,'triangle',220,90,.12,.4);
  if(e.k==='climb')tone(e,'triangle',160,90,.2,.4);
  if(e.k==='order'&&(e.by===my||dead)){tone(e,'sawtooth',90,55,.6,.5);say(`${e.c} 隻手下過去守了`,1.6);ring.position.copy(P3(e,.05));ring.w=e;ringT=15}
  if(e.k==='nobody')say('還沒有手下可以叫',1.2);
  if(e.k==='empty'){tone(e,'triangle',300,200,.15,.25);say('空的',.8)}
  if(e.k==='rise')tone(e,'sawtooth',70,115,.8,.28);
  if(e.k==='sniff')hiss(e,1600,.5,1);
  if(e.k==='spray'){hiss(e,2600,.7,1.6);spray(e)}
  if(e.k==='sprayed'){$('fogx').style.opacity=.85;say('被滅火器噴到',1.5)}
  if(e.k==='caught')say(!G.mp||me()===G.p?'穿幫了，有人看到你咬人':'零號病人被發現了，小心綠色的人',3.5);
  if(e.k==='caller'&&dead)say(`有人在${e.n}要打求救電話`,4);
  if(e.k==='sos'){say(`求救電話打通，直升機早 ${SOS_CUT} 秒到`,4);tone(G.p,'square',700,500,.9,.12)}
}G.ev.length=0}

const ring=new T.Mesh(new T.RingGeometry(.75,.95,32),new T.MeshBasicMaterial({color:lin('#b8f23c'),transparent:true,opacity:.8}));ring.rotation.x=-Math.PI/2;ring.visible=false;S.add(ring);let ringT=0;
/* 小地圖 */
const mp=$('map'),mc=mp.getContext('2d'),MS=7;mp.width=W*MS;mp.height=DH*MS;
const mapBg=document.createElement('canvas');mapBg.width=mp.width;mapBg.height=H*MS;{const g=mapBg.getContext('2d');for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=room[I(x,y)];if(r>=0){g.fillStyle=grid[I(x,y)]===HOLE?'#00000000':r===21?'#e8c274':grid[I(x,y)]?'#c7a98a66':['#b98a58','#7d8488','#3c7479','#2f7458','#b9c4c2','#74223f','#d8d2c4','#cdbf9f','#a9b8bb','#6f6a60','#5b6770','#8a8f86','#9aa39c','#8a5a35','#a8485a','#7a5a8a','#a07a4a','#a83a45','#7a6a4a','#5a7a5a','#a8794c'][r];g.fillRect(x*MS,y*MS,MS,MS)}}}
function drawMap(){const s=MS/C,D0=deckOf(me().z),oz=D0*OFF,oy=D0*DH,on=o=>deckOf(o.z)===D0;mc.clearRect(0,0,mp.width,mp.height);mc.drawImage(mapBg,0,-oy*MS);
  mc.fillStyle='#fff';for(const d of G.doors)if(d.closed&&(d.y/DH|0)===D0)mc.fillRect(d.x*MS,(d.y-oy)*MS,MS,MS);
  for(const p of G.phones){if(p.used||p.d!==D0)continue;mc.fillStyle=p.who&&G.t%.5<.25?'#fff':'#ff5a4a';mc.fillRect(p.x*MS-3,(p.y-oy)*MS-3,13,13)}
  if(ringT>0&&ring.w&&on(ring.w)){mc.strokeStyle='#d6f25e';mc.lineWidth=3;mc.beginPath();mc.arc(ring.position.x*s,ring.position.z*s,11,0,TAU);mc.stroke()}
  mc.fillStyle='#d6f25e';if(undead(me()))for(const n of G.n)if(n.st==='zom'&&on(n)){mc.beginPath();mc.arc(n.x*s,(n.z-oz)*s,4,0,TAU);mc.fill()}
  if(me().sniff>0){mc.fillStyle='#ff4b3a';for(const n of G.n)if(alive(n)&&on(n)&&dist(n,me())<scentR()){mc.beginPath();mc.arc(n.x*s,(n.z-oz)*s,5,0,TAU);mc.fill()}}
  mc.save();mc.translate(me().x*s,(me().z-oz)*s);mc.rotate(-me().a);mc.fillStyle='#fff';mc.beginPath();mc.moveTo(0,13);mc.lineTo(8,-8);mc.lineTo(-8,-8);mc.fill();mc.restore();
  const c=[0,0,0,0];for(const n of G.n)if(alive(n))c[deckOf(n.z)]++;const t=c.map((v,i)=>[i,v]).reverse();$('decks').innerHTML=t.map(([i,v])=>`<li${i===D0?' class=on':''}>${DECKN[i]}<b>${undead(me())?v:''}</b></li>`).join('')}
const scentR=()=>left()<=8?999:18;

/* 看得到的層：自己這層；大街和客房層中間打通，一起畫；站在樓梯邊加上隔壁層 */
let myDeck=1,byStair=-1;const seen=d=>d===myDeck||(myDeck===1&&d===2)||(myDeck===2&&d===1)||d===byStair;
function lookDecks(p){myDeck=deckOf(p.z);byStair=-1;for(const s of stairs)if((s.d===myDeck||s.d+1===myDeck)&&Math.abs(p.x-cc(s.x+s.s*2))<9.5&&Math.abs(p.z-myDeck*OFF-cc(11))<7)byStair=s.d===myDeck?s.d+1:s.d;decks.forEach((g,i)=>{g.visible=seen(i);inner[i].visible=i===myDeck||i===byStair});sky.visible=myDeck>=2||byStair===3}
function draw(dt,now){
  const p=me(),wild=p.ctl!==null&&undead(p);lookDecks(p);ringT-=dt;ring.visible=ringT>0;
  [...G.n,G.p].forEach((n,i)=>{const q=ppl[i],z=n.st==='zom'||(n===G.p&&!!G.caught);
    const dk=deckOf(n.z),near=seen(dk);q.o.visible=near&&n.st!=='hide'&&n!==p&&(n!==G.p||G.mp);if(near)q.o.position.copy(P3(n));
    let da=((n.a-q.o.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI;q.o.rotation.y+=da*Math.min(1,dt*10);
    if((z||n.st==='down')!==!!q.z&&(z||n.down<1.2||n.st!=='down'))skinTo(q,z||n.st==='down');
    const ph=now*(z?7:n.mv>2?13:6)+i,s=n.mv?Math.sin(ph):0,amp=n.mv>2?.75:.4;
    q.leg[0].rotation.x=s*amp;q.leg[1].rotation.x=-s*amp;
    if(n.st==='down'){const k=Math.min(1,(2.6-n.down)*3)*Math.min(1,n.down*2.5);q.b.rotation.x=-1.5*k;q.b.position.y=.16*k;q.arm[0].rotation.x=q.arm[1].rotation.x=-.4+Math.sin(now*25)*.3}
    else{q.b.position.y=n.mv?Math.abs(s)*.04:0;q.b.rotation.x=z?.3:n.mv>2?.14:0;
      const a=z?-1.45:n.st==='flee'&&n.phone&&!n.mv?-2.2:0;q.arm[0].rotation.x=a-s*(z?.15:amp);q.arm[1].rotation.x=a*(z?.85:1)+s*(z?.15:amp)}
    q.b.rotation.z=z?Math.sin(ph*.5)*.1:0;q.head.rotation.z=z?.35*(i%2?1:-1):0;
    const sc=wild&&p.sniff>0&&alive(n)&&dist(n,p)<scentR();q.sc.visible=sc&&mode!=='menu';if(sc){q.sc.position.copy(P3(n,1.1));const k=(.8+Math.sin(now*7+i)*.12)*Math.max(1,dist(n,p)*.06);q.sc.scale.set(k,k*1.4,1)}});
  G.spots.forEach((s,i)=>nudge(spotI[i],s.shake>0?Math.sin(now*45)*.035*s.shake/.6:0,mode==='play'&&p.st==='hide'&&Math.abs(p.x-s.X)+Math.abs(p.z-s.Z)<.1));
  G.doors.forEach((d,i)=>{const g=doorM[i],l=g.leaf;l.visible=!d.broken;const k=(d.closed?0:-1.5)+(g.leafY||0);l.rotation.y+=(k-l.rotation.y)*Math.min(1,dt*9)});
  G.phones.forEach((f,i)=>phoneM[i].l.visible=!f.used&&(!f.who||now%.4<.2));
  for(let i=puffs.length;i--;){const o=puffs[i];o.l-=dt;o.position.x+=o.v[0]*dt;o.position.y+=o.v[1]*dt;o.position.z+=o.v[2]*dt;o.scale.setScalar(1+(1-o.l)*2.5);if(o.l<0){S.remove(o);puffs.splice(i,1)}}
  const al=G.sos&&!calmMotion?.5+.5*Math.sin(now*3):0;{const c=[[.82,.92,1],[1,.88,.7],[1,.88,.72],[.62,.75,1]][myDeck];hemi.color.setRGB(c[0]+.1*al,c[1]-.35*al,c[2]-.4*al)}
}
const sub=dt=>{for(let t=dt;t>1e-4;t-=.04)step(Math.min(t,.04))};
let last=0,eye=1.58,wasHid=false,net=null;
function frame(ms){requestAnimationFrame(frame);const now=ms/1000,dt=Math.min(.12,now-last||0);last=now;
  const w=innerWidth,h=innerHeight;if(R.w!==w||R.h!==h){R.w=w;R.h=h;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?84:74;cam.updateProjectionMatrix()}
  const p=me();if(mode!=='menu'&&cam.view&&cam.view.enabled)cam.clearViewOffset();
  const live=mode==='play'||(net&&net.on&&mode==='pause');
  if(live){
    if(key.ArrowLeft)yaw+=2.4*dt;if(key.ArrowRight)yaw-=2.4*dt;
    let f=(key.KeyW||key.ArrowUp?1:0)-(key.KeyS||key.ArrowDown?1:0)-stick.y,s=(key.KeyD?1:0)-(key.KeyA?1:0)+stick.x;const l=mode==='pause'?0:Math.hypot(f,s);if(l>1){f/=l;s/=l}else if(!l)f=s=0;
    p.a=yaw;const sn=Math.sin(yaw),cs=Math.cos(yaw),dead=undead(p),run=dead&&!G.mp||key.ShiftLeft||key.ShiftRight||(document.body.classList.contains('touch')&&l>.92);
    moveLocal(p,dt,sn*f-cs*s,cs*f+sn*s,run,L0);if(net)netTick(dt);else sub(dt);walk+=l>.1&&p.mv?dt*(p.mv>2.5?10:6):0;events();draw(dt,now);
    lun=Math.max(0,lun-dt*3.2);shakeT=Math.max(0,shakeT-dt);msgT-=dt;if(msgT<0)$('msg').textContent='';
    const hid=p.st==='hide',dn=p.st==='down',sp=hid&&G.spots.find(q=>Math.abs(p.x-q.X)+Math.abs(p.z-q.Z)<.1);
    if(hid&&!wasHid&&sp){yaw=Math.atan2(cc(sp.ax)-sp.X,cc(sp.ay)-sp.Z);pit=0}wasHid=hid;$('slit').style.display=hid?'block':'none';
    const tall=sp&&grid[I(sp.x,sp.y)]===TALL,ey=hid?(tall?1.45:.62):dn?.35:1.58;eye+=(ey-eye)*Math.min(1,dt*7);
    const w3=P3(p);cam.position.set(w3.x+(sp?(cc(sp.ax)-sp.X)*.42:0),w3.y+eye+(calmMotion?0:Math.sin(walk)*.035),w3.z+(sp?(cc(sp.ay)-sp.Z)*.42:0));cam.rotation.set(pit+(calmMotion?0:Math.random()*shakeT*.1),yaw+Math.PI,calmMotion?0:dn?.5:Math.sin(walk*.5)*.008);
    for(const g of hands){const k=Math.sin(lun*Math.PI);g.visible=!hid&&!dn;g.position.set(g.s*(.24-.1*k),(dead?-.27:-.33)+.1*k+Math.sin(walk+g.s)*.012,-.5-.28*k);g.rotation.z=-g.s*.25*k;if(g.dead!==dead){g.dead=dead;g.children.forEach((c,i)=>{if(i)c.material=dead?(i%2?Zs:Zd):SK[0]})}}
    const a=dn?null:aim(p),SEE={cage:'籠車',wardrobe:'衣櫃',bar:'吧台後面',bookcase:'書櫃後面',lounger:'躺椅底下',lifeboat:'救生艇',towel:'毛巾車',bed:'床底',closet:'衣櫃',cupboard:'櫥櫃',table:'桌巾底下',roulette:'賭桌底下',curtain:'布幕後面',crate:'道具箱',laundry:'洗衣籃',locker:'置物櫃',shower:'浴簾後面',buffet:'餐台布底下',counter:'料理台底下',seat:'座椅底下',rack:'戲服堆'};
    $('cross').className=a&&!hid?'hot':'';
    $('tip').textContent=dn?'你被咬了，快變了':hid?'躲好了，再按一次出來':!a?'':a.k==='n'?'咬':a.k==='c'?'翻過隔板':a.k==='p'?(p.phone?`打電話中 ${Math.min(3,Math.floor(p.dial))} / 3 秒，別走開`:'打求救電話'):a.k==='d'?(dead?`撞門（還要 ${a.o.hp} 下）`:a.o.closed?'開門':'關門'):(dead?'翻':'躲進')+SEE[a.o.k];
    $('tm').textContent=fmt(G.t);const lv=left();$('cnt').textContent=dead?`${G.zoms} / ${PEOPLE+1}`:`活人 ${lv}`;const r=Math.max(0,Math.ceil(G.limit-G.t));$('heli').textContent=(r/60|0)+':'+String(r%60).padStart(2,'0');$('heli').style.color=r<=30?'#ff8a7a':'';
    const k=G.n.filter(n=>alive(n)&&n.knows).length;$('cov').textContent=!dead?'撐到直升機來':p!==G.p?'你是殭屍，去咬人':(G.mp?G.caught:k)?(G.mp?'穿幫了，大家看得到你是殭屍':`${k} 個活人認得你`):'偽裝中，沒人發現你';
    const c=v=>Math.ceil(v),ski=dead?'聞':hid?'憋氣':'噴',cd=hid&&!dead?p.bcd:p.scd;
    $('sn').textContent=dead?`${cd>0?`聞 ${c(cd)} 秒`:'E 聞'}　${p.ocd>0?`下令 ${c(p.ocd)} 秒`:'Q 叫手下去守'}`:hid?(cd>0?`憋氣 ${c(cd)} 秒`:'E 憋氣，暫時不咳嗽'):(cd>0?`滅火器 ${c(cd)} 秒`:'E 滅火器')+'　Shift 跑';
    $('pq').textContent=p.ocd>0?c(p.ocd):'守';$('pq').style.display=dead?'':'none';$('psn').textContent=cd>0?c(cd):ski;$('pb').textContent=dead?'咬':hid?'出來':a&&a.k==='s'?'躲':'用';
    $('bar').hidden=dead;$('bar').firstChild.style.width=L0.stam/6*100+'%';
    for(const i of['red','fogx']){const o=+$(i).style.opacity||0;$(i).style.opacity=Math.max(0,o-dt*(i==='red'?2:.6))}
    drawMap();if(G.over&&!net)finish()
  }else if(mode==='menu'){step(dt);G.ev.length=0;G.t=0;draw(dt,now);const a=calmMotion?.6:.6+Math.sin(now*.1)*.35;if(ship){const t=calmMotion?.75:.75+now*.03;cam.position.set(Math.sin(t)*215,30+Math.sin(now*.07)*10,Math.cos(t)*290);cam.lookAt(0,32,0);if(w>h)cam.setViewOffset(w,h,-w*.2,0,w,h)}else{cam.position.set(cc(19),DECKY[1]+2.4,cc(11));cam.rotation.set(.05,-Math.PI/2+a*.3-.2,0)}hands.forEach(h=>h.visible=false)}
  const sea=mode==='menu'&&ship;for(const q of[sky.sea,sea&&S2.children[0].sea])if(q)q.material.normalMap.offset.set(now*.02,now*.013);R.render(sea?S2:S,cam)}

/* 操作 */
const V=$('view');let dragM=null;
const look=(x,y,k)=>{yaw-=x*k;pit=Math.max(-1.2,Math.min(1.2,pit-y*k))};
const doBite=()=>{if(mode!=='play'||G.over)return;const p=me();if(p.st==='down')return;
  if(undead(p)){if(p.cd>0)return;lun=1;if(!aim(p)&&p.slow<=0)L0.dash=POUNCE.time;if(net&&!net.host){p.cd=aim(p)?.5:POUNCE.miss;net.act('b')}else bite(p)}
  else{lun=.6;if(net&&!net.host)net.act('b');else use(p)}};
const sniff=()=>{if(mode==='play')net&&!net.host?net.act('e'):skill(me())},order=()=>{if(mode==='play'&&undead(me()))net&&!net.host?net.act('q'):command(me())};
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'){if(mode==='play'){if(document.pointerLockElement)document.exitPointerLock();show('pause')}return}
  if(mode!=='play')return;key[e.code]=1;if(e.code==='KeyE'&&!e.repeat)sniff();if(e.code==='KeyQ'&&!e.repeat)order();if(e.code==='Space'&&!e.repeat)doBite();if(/Arrow|Space/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>key[e.code]=0);
addEventListener('blur',()=>{for(const k in key)key[k]=0});
document.addEventListener('pointerlockchange',()=>{const on=document.pointerLockElement===V;if(locked&&!on&&mode==='play')show('pause');locked=on});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play'&&!net)show('pause')});
V.addEventListener('contextmenu',e=>e.preventDefault());
V.addEventListener('mousedown',e=>{if(mode!=='play'||document.body.classList.contains('touch'))return;if(e.button===2){sniff();return}if(!locked){lock();dragM=1;if(net)return}doBite()});
addEventListener('mouseup',()=>dragM=null);
addEventListener('mousemove',e=>{if(mode==='play'&&(locked||dragM))look(e.movementX,e.movementY,.0023)});
const tp={};
const touchMode=()=>{if(!document.body.classList.contains('touch')){document.body.classList.add('touch');$('keys').innerHTML='<dt>左半邊</dt><dd>拖曳走動</dd><dt>右半邊</dt><dd>拖曳轉頭</dd><dt>咬</dt><dd>咬人、翻床底、開衣櫃、撞門</dd><dt>聞</dt><dd>隔牆看到附近的活人</dd><dt>守</dt><dd>叫最近 4 隻手下去你看的地方守</dd>'}};
if(matchMedia('(pointer:coarse)').matches)touchMode();
V.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;touchMode();if(mode!=='play')return;const l=e.clientX<innerWidth/2;tp[e.pointerId]={l,x:e.clientX,y:e.clientY};if(l){const s=$('stick');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px'}});
addEventListener('pointermove',e=>{const t=tp[e.pointerId];if(!t)return;const dx=e.clientX-t.x,dy=e.clientY-t.y;
  if(t.l){const d=Math.max(48,Math.hypot(dx,dy));stick.x=dx/d;stick.y=dy/d;$('stick').firstChild.style.transform=`translate(${stick.x*34}px,${stick.y*34}px)`}else{look(dx,dy,.0065);t.x=e.clientX;t.y=e.clientY}});
const up=e=>{const t=tp[e.pointerId];if(t&&t.l){stick.x=stick.y=0;$('stick').hidden=true;$('stick').firstChild.style.transform=''}delete tp[e.pointerId]};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('pb').addEventListener('pointerdown',doBite);$('pq').addEventListener('pointerdown',order);$('psn').addEventListener('pointerdown',sniff);
$('go').onclick=start;$('re1').onclick=start;$('re2').onclick=()=>net?show('lobby'):start();$('qt').onclick=$('lv').onclick=()=>quit('');$('res').onclick=()=>{show('play');if(!document.body.classList.contains('touch'))lock()};

/* ---------- 連線：房主算，其他人送位置與動作 ---------- */
const HOME='https://zero-passenger.sunososobro.workers.dev/',ONLINE=!/claude/.test(location.hostname)&&/^http/.test(location.protocol);
const ST=['calm','flee','hide','down','zom','zero'],NC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',SNAP=1/12;
const lm=t=>$('lm').textContent=t||'',clean=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,10)||'乘客';
function quit(why){const n=net;net=null;if(n){n.ws.onclose=null;try{n.ws.close()}catch{}}if(document.pointerLockElement)document.exitPointerLock();
  $('qt').hidden=true;$('re1').hidden=false;$('re2').textContent='再來一次';$('slit').style.display='none';newGame();ppl.forEach(q=>skinTo(q,false));meI=PEOPLE;room0();show('lobby');lm(why)}
function room0(){$('lin').hidden=!!net;$('lrm').hidden=!net;if(!net)return;$('code').textContent=net.code;
  const ids=Object.keys(net.names);$('pls').textContent='';for(const i of ids){const li=document.createElement('li');li.textContent=net.names[i]+(+i===net.hostId?'（房主）':'')+(+i===net.id?'（你）':'');$('pls').append(li)}
  $('lst').textContent=net.on?'這局還在進行':`目前 ${ids.length} 人。`+(net.host?ids.length<2?'把連結傳給朋友，或先自己開始試玩。':'人到齊就開始。':'等房主開始。');$('st').hidden=!net.host;$('st').disabled=false}
const RETRY=3;
function connect(code,create,tries=0){lm(tries?`連線中，第 ${tries+1} 次嘗試`:'連線中');const ws=new WebSocket(location.origin.replace(/^http/,'ws')+`/ws?room=${code}`+(create?'&create=1':''));
  const n={ws,code,host:create,id:0,hostId:create?0:1,names:{},on:false,ps:{},ts:0,ti:0,ep:-1,evq:[],act:k=>ws.send(JSON.stringify({t:'a',k,a:+me().a.toFixed(3)})),
    all:o=>ws.send('*|'+JSON.stringify(o)),one:(i,o)=>ws.send(i+'|'+JSON.stringify(o))};
  const nm=clean($('nm').value);try{localStorage.setItem('zero-passenger-name',nm)}catch{}
  ws.onmessage=e=>{const m=e.data;if(m[0]==='!'){const d=JSON.parse(m.slice(1));
      if(d.t==='no'){ws.onclose=null;if(d.why==='taken'){connect(mkCode(),true);return}lm(d.why==='full'?'房間滿了（8 人）':'找不到這個房間，房主可能已經離開');return}
      if(d.t==='hi'){net=n;n.id=d.id;if(create){n.hostId=d.id;n.names[d.id]=nm}else ws.send(JSON.stringify({t:'n',n:nm}));$('qt').hidden=false;$('re1').hidden=true;$('re2').textContent='回房間';lm('');room0()}
      if(d.t==='hostgone')quit('房主離開了，房間關閉');
      if(d.t==='leave'){delete n.names[d.id];if(n.on&&n.ps[d.id]!==undefined){release(n.ps[d.id]);delete n.ps[d.id]}lobbyOut()}
      return}
    let d;try{if(create){const i=m.indexOf('|');hostHear(+m.slice(0,i),JSON.parse(m.slice(i+1)))}else guestHear(JSON.parse(m))}catch(x){console.error(x)}};
  ws.onclose=()=>{if(net===n)quit('連線斷了，再加入一次');else if(!net&&!n.id){if(tries<RETRY)setTimeout(()=>!net&&connect(code,create,tries+1),700*(tries+1));else lm('連不上，等一下再試')}}}
const lobbyOut=()=>{net.all({t:'l',names:net.names,host:net.hostId,on:net.on});room0()};
const mkCode=()=>Array.from({length:4},()=>pick(NC)).join('');
/* 房主 */
function hostHear(id,d){const n=net;if(!n)return;
  if(d.t==='n'){n.names[id]=clean(d.n);if(n.on&&!G.over){const c=G.n.filter(q=>q.ctl===null&&alive(q)&&q.st!=='hide'),v=pick(c.length?c:G.n.filter(q=>q.ctl===null&&q.st==='zom'));if(v){take(v,id);n.one(id,{t:'g'})}}lobbyOut();return}
  const i=n.ps[id];if(!n.on||i===undefined)return;const p=actor(i),ok=Number.isFinite;
  if(d.t==='i'&&ok(d.x)&&ok(d.z)&&ok(d.a)){p.a=d.a;if(p.st==='hide'||p.st==='down'||d.e!==p.ep)return;
    const dd=deckOf(d.z)-deckOf(p.z);if(Math.hypot(d.x-p.x,d.z-p.z-dd*OFF)<3&&(!dd||los({x:d.x,z:d.z},p))&&!solid(ci(d.x),ci(d.z))){p.x=d.x;p.z=d.z;p.mv=+d.m||0}else p.ep++}
  if(d.t==='a'&&ok(d.a)&&p.st!=='down'){p.a=d.a;if(d.k==='b')undead(p)?bite(p):use(p);if(d.k==='e')skill(p);if(d.k==='q')command(p)}}
function take(v,id){leave(v);v.ctl=id;v.path=null;v.order=v.dig=null;v.mv=0;v.ep++;if(v.st==='flee')v.st='calm';net.ps[id]=v.id}
function hostStart(){const n=net,ids=Object.keys(n.names).map(Number);newGame(true);n.ps={};const z=pick(ids);G.p.ctl=z;n.ps[z]=PEOPLE;
  const c=G.n.filter(q=>!q.crew).sort(()=>Math.random()-.5);ids.forEach((id,i)=>{if(id!==z)take(c[i],id)});
  n.on=true;n.ts=0;n.evq=[];n.all({t:'g'});lobbyOut();hostSnap();enter(n.ps[n.id])}
function enter(i){meI=i;L0.dash=0;L0.stam=6;yaw=me().a;pit=0;eye=1.58;ringT=0;for(const k in key)key[k]=0;ppl.forEach(q=>{q.o.rotation.set(0,0,0);skinTo(q,false)});rumble();show('play');$('bst').textContent='房間 '+net.code;
  if(!document.body.classList.contains('touch'))lock();say(me()===G.p?'你是零號病人。先裝正常人，挑落單的咬':undead(me())?'你是殭屍，去咬人':'你是乘客。有一個人不對勁，撐到直升機來',6)}
function hostSnap(){const n=net,R=Math.round,A=[];for(const p of[...G.n,G.p])A.push(R(p.x*50),R(p.z*50),R((p.a%TAU+TAU)%TAU*40),ST.indexOf(p.st)+8*(p.mv>2.4?2:p.mv?1:0)+(p.phone?32:0)+(p.knows?64:0));
  const c={};for(const id in n.ps){const p=actor(n.ps[id]);c[id]=[n.ps[id],p.ep,...[p.cd,p.slow,p.scd,p.sniff,p.bcd,p.ocd,p.dial].map(v=>R(Math.max(0,v||0)*10)),p.bites]}
  n.all({t:'s',A,c,T:+G.t.toFixed(2),L:G.limit,k:G.caught,o:G.sos,z:G.zoms,d:G.doors.map(d=>d.broken?9:d.closed?d.hp:0).join(''),h:G.phones.map(h=>h.used?2:h.who?1:0).join(''),w:G.spots.flatMap((s,i)=>s.shake>.2?[i]:[]),e:n.evq});n.evq=[]}
function hostStep(dt){if(!net.on)return;sub(dt);const n=net;for(const e of G.ev)if(n.evq.length<60){const q={...e};for(const k of['x','z','a'])if(q[k]!==undefined)q[k]=+q[k].toFixed(2);n.evq.push(q)}
  n.ts+=dt;if(n.ts>=SNAP||G.over){n.ts=0;hostSnap()}
  if(G.over){const rows=Object.keys(n.ps).map(id=>{const p=actor(n.ps[id]);return{n:n.names[id],z:p===G.p,T:p.T,b:p.bites,ok:p!==G.p&&alive(p)}});n.on=false;const d={t:'e',w:G.over==='win',T:G.t,l:left(),o:G.sos,rows};n.all(d);lobbyOut();netEnd(d)}}
/* 其他人 */
function guestHear(d){const n=net;if(!n)return;
  if(d.t==='l'){n.names=d.names;n.hostId=d.host;n.on=d.on;room0()}
  if(d.t==='g'){newGame(true);for(const p of[...G.n,G.p])p.ctl=null;n.wait=true;n.on=true}
  if(d.t==='e'){n.on=false;netEnd(d)}
  if(d.t==='s'&&n.on){const c=d.c[n.id];if(!c)return;
    const mine=c[0];[...G.n,G.p].forEach((p,i)=>{const o=i*4,x=d.A[o]/50,z=d.A[o+1]/50,k=d.A[o+3],st=ST[k&7];
      if(st==='down'&&p.st!=='down')p.down=2.6;p.st=st;p.knows=!!(k&64);p.phone=k&32?{}:null;
      if(i===mine&&!n.wait)return;p.tx=x;p.tz=z;p.a=d.A[o+2]/40;p.mv=[0,1.3,4][k>>3&3];if(n.wait||Math.hypot(p.x-x,p.z-z)>3){p.x=x;p.z=z}});
    G.p.ctl=null;for(const id in d.c)actor(d.c[id][0]).ctl=+id;
    const p=actor(mine);if(c[1]!==n.ep||n.wait){n.ep=c[1];p.x=d.A[mine*4]/50;p.z=d.A[mine*4+1]/50}
    p.cd=c[2]/10;p.slow=c[3]/10;p.scd=c[4]/10;p.sniff=c[5]/10;p.bcd=c[6]/10;p.ocd=c[7]/10;p.dial=c[8]/10;p.bites=c[9];
    G.t=d.T;G.limit=d.L;G.caught=d.k;G.sos=d.o;G.zoms=d.z;[...d.d].forEach((v,i)=>{const q=G.doors[i];q.broken=v==='9';q.closed=v>0&&v<9;q.hp=+v||3});
    [...d.h].forEach((v,i)=>{G.phones[i].used=v==='2';G.phones[i].who=v==='1'?{}:null});for(const i of d.w)G.spots[i].shake=.35;G.ev.push(...d.e);
    if(n.wait){n.wait=false;enter(mine)}}}
function guestStep(dt){const n=net,p=me();G.t+=dt;for(const q of[...G.n,G.p]){if(q!==p&&q.tx!==undefined){const k=Math.min(1,dt*11);q.x+=(q.tx-q.x)*k;q.z+=(q.tz-q.z)*k}if(q.st==='down')q.down-=dt}
  for(const s of G.spots)s.shake=Math.max(0,s.shake-dt);for(const k of['cd','slow','scd','sniff','bcd','ocd'])p[k]-=dt;
  n.ti+=dt;if(n.ti>1/15&&n.ws.readyState===1){n.ti=0;n.ws.send(JSON.stringify({t:'i',e:n.ep,x:+p.x.toFixed(2),z:+p.z.toFixed(2),a:+(yaw%TAU).toFixed(3),m:+p.mv.toFixed(1)}))}}
function netTick(dt){net.last=performance.now();net.host?hostStep(dt):guestStep(dt)}
function netEnd(d){if(document.pointerLockElement)document.exitPointerLock();$('slit').style.display='none';
  $('eh').textContent=d.w?'全船感染':`${d.l} 人獲救`;$('ep').textContent=d.w?`殭屍贏了，花了 ${fmt(d.T)}。`:'直升機到了，活人贏了。';$('es').textContent='';$('rank2').textContent='';
  for(const r of d.rows){const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=r.n;b.textContent=(r.z?'零號病人':r.ok?'活到最後':r.T===null?'殭屍':`撐了 ${fmt(r.T)}`)+(r.b?`，咬了 ${r.b} 個`:'');$('es').append(a,b)}
  $('cp').onclick=()=>navigator.clipboard.writeText(`零號乘客：${$('eh').textContent}\n`+d.rows.map(r=>`${r.n}　${r.z?'零號病人':r.ok?'活到最後':r.T===null?'殭屍':'撐了 '+fmt(r.T)}　咬 ${r.b}`).join('\n')).then(()=>$('cp').textContent='已複製',()=>$('cp').textContent='這裡不給複製');$('cp').textContent='複製成績';show('end')}
/* 房主切到別的分頁時，用 Worker 計時讓遊戲繼續 */
if(ONLINE)try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));w.onmessage=()=>{if(net&&net.host&&net.on&&performance.now()-(net.last||0)>200){let t=Math.min(1,(performance.now()-(net.bg||performance.now()-33))/1000);net.bg=performance.now();while(t>0){hostStep(Math.min(.033,t));t-=.033;G.ev.length=0;if(!net||!net.on)break}}else if(net)net.bg=performance.now()}}catch{}
try{$('nm').value=localStorage.getItem('zero-passenger-name')||''}catch{}
if(ONLINE)$('onl').onclick=()=>{room0();show('lobby');lm('')};else{const a=document.createElement('p');a.innerHTML=`連線版在這裡：<a href="${HOME}" style="color:var(--bile)">${HOME.slice(8,-1)}</a>`;$('onl').replaceWith(a)}
$('mk').onclick=()=>connect(mkCode(),true);$('jn').onclick=()=>{const c=$('rc').value.trim().toUpperCase();/^[A-Z2-9]{4}$/.test(c)?connect(c,false):lm('房號是 4 碼英數字')};
$('bk').onclick=()=>show('menu');$('st').onclick=hostStart;$('cl').onclick=()=>navigator.clipboard.writeText(location.origin+'/?room='+net.code).then(()=>lm('連結已複製'),()=>lm('複製失敗，直接報房號 '+net.code));
newGame();ranks();show('menu');requestAnimationFrame(frame);
{const c=new URLSearchParams(location.search).get('room');if(ONLINE&&c&&/^[A-Z2-9]{4}$/i.test(c)){room0();show('lobby');$('rc').value=c.toUpperCase();lm('填好名字按「加入」')}}
}
