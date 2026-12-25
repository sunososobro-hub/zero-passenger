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
/* ---------- 船：四層甲板。零件來自 meshmoor（models.jovenven.com），抓不到就用素色方塊頂著。
   載模型、批次繪圖、室內燈光、操作、暫停、自動畫質都是 partmoor 的共用零件（全域 Partmoor），要改去那邊改 ---------- */
const PM=Partmoor;
const HTS=[3.3,3.7,3.7,3.4],P3=(o,y=0)=>new T.Vector3(o.x,heightAt(o.x,o.z)+y,o.z-deckOf(o.z)*OFF); // 遊戲座標 → 畫面座標
const decks=DECKY.map(()=>{const g=new T.Group();S.add(g);return g}),inner=DECKY.map((_,d)=>{const g=new T.Group();decks[d].add(g);return g}); // inner：從挑高那邊看不到的零件，隔層時不畫
const atrium=(x,z,d)=>(d===1||d===2)&&x>11*C-.2&&x<44*C+.2&&z>7*C-.3&&z<16*C+.3;
/* 光：每格先算好亮度和顏色，乘進每個零件，不用即時燈 */
const AMB=[[.36,.41,.44],[.46,.36,.25],[.42,.34,.25],[.26,.32,.44]],WARM=[1.15,.78,.44],COLD=[1.05,1.2,1.28],lampAt={push:l=>lamps.add({x:l.x,z:l.z,level:l.d,room:l.r,power:l.k,color:l.c})},lamps=PM.createLampLight({ambient:d=>AMB[d]});
const open=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&grid[I(x,y)]!==WALL&&room[I(x,y)]>=0;
const lit=(x,z,d)=>{const rm=room[I(ci(x),Math.min(H-1,ci(z+d*OFF)))];return lamps.at(x,z,d,rm<0?undefined:rm)}; // 某個位置有多亮
const batch=PM.createBatch(T,{light:i=>lit(i.x+Math.sin(i.turn)*.5,i.z+Math.cos(i.turn)*.5,i.d)});
const item=(n,d,x,y,z,ry=0,s=[1,1,1])=>batch.add(n,{parent:atrium(x,z,d)?decks[d]:inner[d],d,x,y,z,turn:ry,scale:s});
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
const KIT={closet:['wardrobe',.38],wardrobe:['wardrobe',.38],trash:['trash_cart',.1],duct:['air_duct',.3],luggage:['luggage_pile',0],board:['ad_board',0],piano:['grand_piano',0],hedge:['hedge_box',0],cabin:['beach_cabin',.1],shower:['shower_stall_mid',.12],locker:['staff_locker',.5],cupboard:['kitchen_cupboard',.42],counter:['kitchen_counter',0],table:['round_table_mid',0],crate:['prop_trunk_mid',.1],crates:['cargo_crates',0],cage:['roll_cage_mid',.1],laundry:['laundry_cart_mid',.1],
  rack:['costume_rack_mid',0],curtain:['stage_curtain_mid',.3,1.15],seat:['theatre_seat_mid',.1,1.15],flat:['stage_flat_mid',0],screen:['folding_screen_mid',0],buffet:['buffet_table_mid',0],slot:['slot_machine_mid',.2,1.15],roulette:['roulette_table',0],bar:['bar_counter',0],shelf:['bar_shelf',.5],vitrine:['display_case',0],bookcase:['bookcase',.3],
  plant:['potted_palm_mid',0,1.3],kiosk:['round_planter',0],planter:['planter_tree',0],lounger:['sun_lounger',.2],towel:['towel_cart',0],washer:['washing_machine',.3],bed:['double_bed_mid',0],lifeboat:['lifeboat',.15],engine:['engine_block',0],divider:['balcony_divider',0]};
const pil=new Map(props.filter(p=>p.k==='pillow').map(p=>[I(p.x,p.y),1])),spotI=[];
const place=(k,x,y,fx,fy)=>{const q=KIT[k];if(!q)return -1;const d=y/DH|0,s=q[2]||1;let ry=Math.atan2(fx,fy),X=cc(x)-fx*q[1],Z=cc(y)-d*OFF-fy*q[1];
  if(k==='bed'){const u=pil.has(I(x,y-1));ry=u?0:Math.PI;Z+=u?-.95:.95}if(k==='lifeboat')ry+=Math.PI/2;if(k==='divider')ry=Math.PI/2;if(k==='engine')X+=.8;
  return item(q[0],d,X,DECKY[d],Z,ry,[s,s,s])};
for(const p of props)if(p.k!=='pillow'&&p.k!=='boat'&&!(p.k==='engine'&&p.dx===1))place(p.k,p.x,p.y,p.dx||0,p.dy===undefined?1:p.dy);
const SKIRT={bed:'bed_skirt_mid',roulette:'roulette_skirt_mid',lounger:'lounger_towel_mid'},skirtI=[],spotAt=new Map(spotDefs.map((s,i)=>[I(s.x,s.y),i])); // skirtI：床裙、賭桌布、躺椅毛巾。這幾種只有布會動，家具本身不用換
spotDefs.forEach((s,i)=>{spotI[i]=place(s.k,s.x,s.y,Math.sign(s.ax-s.x),Math.sign(s.ay-s.y));const sk=SKIRT[s.k];if(sk){const b=batch.items[spotI[i]];skirtI[i]=item(sk,b.d,b.x,b.y,b.z,b.turn)}});
/* 頂著用的方塊：[寬,高,深,顏色,底離地] */
const FB={wall_crew:[1.6,3.4,.04,'#cdd0ca'],wall_tile:[1.6,3.4,.04,'#ded6c4'],wall_cream:[1.6,3.4,.04,'#d9ccaf'],wall_cream_rail:[1.6,3.4,.04,'#d9ccaf'],wall_mahogany:[1.6,3.4,.04,'#5c2418'],wall_deck:[1.6,3.4,.04,'#cfc8b6'],gallery_edge:[1.6,1.6,.1,'#b9904a',-.6],balcony_railing_mid:[1.6,1.1,.08,'#b9904a'],skylight:[8,.1,4.8,'#f0d79a'],swimming_pool:[11.2,.5,11.2,'#3aa8b4'],helipad:[9,.02,9,'#8a8a80'],
  grand_stair:[4.8,.1,6.4,'#8a1a26'],service_stair:[1.5,.1,6.4,'#555'],funnel:[6,13,8,'#e6dfcc'],water_slide:[5,9,5,'#1f6a70'],hot_tub:[3,.7,3,'#8f6238'],curb:[1.6,.45,1.6,'#cfc4b0'],roof:[11.4,.12,8.2,'#cfc8b6'],double_bed_mid:[1.6,.36,2.1,'#8c2030',.34],bed_skirt_mid:[1.5,.34,1.96,'#e6dfd2'],roulette_skirt_mid:[1.46,.72,.92,'#7c1424'],lounger_towel_mid:[.84,.46,1.34,'#dfe6dc'],sun_lounger:[.84,.1,1.9,'#a9794c',.4],hedge_box:[1.5,1.8,.6,'#4c6b35'],beach_cabin:[1.4,2.4,1.3,'#8fb09a'],air_duct:[1.3,3.2,.9,'#8c9296'],ad_board:[1.3,2.1,.2,'#5c2418'],grand_piano:[1.5,.95,1.3,'#16110f'],trash_cart:[1.2,1.1,.8,'#2f4a38'],luggage_pile:[1.45,1.2,.5,'#6b3d20'],wardrobe:[1.5,2.2,.72,'#5c2418'],tube_lamp:[1.2,.1,.15,'#eef6ff',-.15],chandelier:[.8,.4,.8,'#ffdf9c',-1],ceiling_lamp_mid:[.5,.1,.5,'#ffe2a6',-.1],pipe_rack:[1.6,.15,2.4,'#8c8f8c',-.25],lamp_post:[.1,2.6,.1,'#8f6238'],column:[.4,3.4,.4,'#e0d8c8'],dropped_luggage:[.6,.4,.2,'#6b3d20'],round_table_mid:[1.6,.85,1.6,'#eee6d6'],lifeboat:[1.6,1.2,4.6,'#d8622a',1.2]};
const ONLYBOX=new Set(['curb','roof']);
/* 先全部用方塊擺好，馬上能玩 */
const M=new T.Matrix4(),boxOf=n=>{const b=FB[n]||[1.2,1.1,1,'#7b4a2a'],g=new T.BoxGeometry(b[0],b[1],b[2]);g.translate(0,b[1]/2+(b[4]||0),/^wall|^shop/.test(n)?b[2]/2:0);if(n.endsWith('_stair'))g.applyMatrix4(new T.Matrix4().makeShear?new T.Matrix4().set(1,0,0,0,0,1,-4/6.4,2,0,0,1,0,0,0,0,1):M);return[{geometry:g,material:new T.MeshStandardMaterial({color:lin(b[3]),roughness:.8})}]};
for(const n of SHOP)FB['shop_window_'+n]=[1.6,3.4,.2,'#c98f4a'];
for(const n of batch.names())batch.build(n,boxOf(n));
if(R.capabilities)S.environment=PM.roomReflection(T,R);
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
/* 門、蓋子這些拆開的零件，平常不動時跟本體合成一塊，少畫好幾次；翻開時用的是另一份沒合的 */
function joined(parts){const by=new Map();for(const p of parts){const a=p.geometry.attributes,k=p.material.uuid+Object.keys(a).sort().map(n=>n+a[n].itemSize+a[n].array.constructor.name)+!!p.geometry.index;by.has(k)?by.get(k).push(p):by.set(k,[p])}
  return[...by.values()].map(l=>{if(l.length<2||!l[0].geometry.index)return l;const g=new T.BufferGeometry(),G0=l.map(p=>p.geometry);let at=0;
    for(const n in G0[0].attributes){const b=G0.map(q=>q.attributes[n]);if(b.some(x=>x.isInterleavedBufferAttribute))return l;const out=new b[0].array.constructor(b.reduce((t,x)=>t+x.array.length,0));let o=0;for(const x of b){out.set(x.array,o);o+=x.array.length}g.setAttribute(n,new T.BufferAttribute(out,b[0].itemSize,b[0].normalized))}
    const ix=[];for(const q of G0){for(const i of q.index.array)ix.push(i+at);at+=q.attributes.position.count}g.setIndex(ix);return[{geometry:g,material:l[0].material}]}).flat()}
/* 載入真的零件，一種好了就換一種 */
let ship=null;const S2=new T.Scene();
const LAMPY=/^(Lamp|Tube|Skylight)$/;
(async()=>{if(!R.capabilities)return;
  const store=PM.createModelStore(T,{game:'zero-passenger',folder:'styles/modern-realistic/',onMaterial:m=>{if(m.map)m.map.anisotropy=4;if(LAMPY.test(m.name))m.emissiveIntensity=1.6;if(m.name==='Brass')m.metalness=.75}});
  await store.open();
  for(const k in surfM)store.texture('tex/'+TX[k][0]+'.jpg').then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;surfM[k].map=t;surfM[k].color.set({carpet:'#b9a3a0',marble:'#c9bfae',crewceil:'#777b7b'}[k]||'#fff').convertSRGBToLinear();surfM[k].needsUpdate=true}).catch(()=>{});
  const load=n=>store.load(n),same=m=>{m.vertexColors=true;return store.shared(m)};
  load('ocean_liner').then(g=>{ship=g;ship.traverse(o=>{if(o.isMesh){o.material.vertexColors=true;if(/Lamp|Facade|Band|Pool|Tube/.test(o.material.name))o.material.emissiveIntensity=9}});S2.background=new T.Color('#050a12');const k=mkSky();k.sea.position.y=0;S2.add(k,ship,new T.HemisphereLight('#8fb0dc','#2a3a4a',.6));const mo=new T.DirectionalLight('#a9c4ea',.32);mo.position.set(200,220,140);S2.add(mo);S2.environment=S.environment;S2.traverse(o=>{if(o.material&&o.material.envMapIntensity!==undefined&&o!==k.sea)o.material.envMapIntensity=.16})}).catch(()=>{});
  const jobs=batch.names().filter(n=>!ONLYBOX.has(n)).map(n=>async()=>batch.build(n,joined(store.parts(await load(n)))));
  jobs.push(async()=>{for(const[n,want]of[['cabin_door',d=>!d.glass&&d.y>=DH],['balcony_door',d=>d.glass],['watertight_door',d=>d.y<DH]]){const s=await load(n);doorDefs.forEach((d,i)=>{if(!want(d))return;const g=doorM[i],c=s.clone();if(d.y>=DH)c.scale.x=1.33;while(g.children.length)g.remove(g.children[0]);const h=HTS[d.y/DH|0];
      c.traverse(o=>{if(o.isMesh){const m=o.material=same(o.material).clone();m.color.multiply(new T.Color(...g.light));if(o.name!=='body')g.leaf=o}});g.leafY=g.leaf.rotation.y;g.add(c);if(d.y>=DH)box(g,new T.MeshStandardMaterial({color:lin('#4a1d12').multiply(new T.Color(...g.light)),roughness:.6}),0,(h+2.25)/2,0,C,h-2.25,.12)})}});
  const flipJob=n=>async()=>{const g=await load(n);g.traverse(o=>{if(o.isMesh)o.material=same(o.material)});flipSrc[n]=g},first=['wardrobe','wardrobe_clothes','round_table','bed_skirt'];jobs.push(...first.map(flipJob));
  jobs.push(async()=>{const s=await load('emergency_phone_mid');phoneM.forEach(g=>{g.box.visible=false;const c=s.clone();c.position.y=0;const b=new T.Box3().setFromObject(c);if(b.max.y<1)c.position.y=1.5-(b.max.y+b.min.y)/2;g.add(c)})});
  await PM.runJobs(jobs);for(const i of batch.items)if(EXTRA.test(i.name))for(const m of i.set.meshes)m.visible=lite===0;
  await dress(store).catch(e=>console.warn('人物載不到，先用方塊人',e));
  // 先熱身：四層都編譯一次、貼圖先傳上去，之後走到新的一層才不會頓
  const warm=['wardrobe','table','bed'].map(k=>lidTake(spotDefs.findIndex(s=>s.k===k)));
  const was=[...decks,...inner].map(g=>[g,g.visible]);was.forEach(([g])=>g.visible=true);R.compile(S,cam);S.traverse(o=>{const m=o.material;if(m&&m.map&&m.map.image)R.initTexture(m.map)});was.forEach(([g,v])=>g.visible=v);warm.forEach(lidGive);if(crowd)for(const h of handM)if(h.dead)h.visible=false;window.shipReady=true;
  await PM.runJobs([...new Set(Object.values(LIDS).map(d=>d.model))].filter(n=>n&&!first.includes(n)).map(flipJob),{atOnce:2});window.flipReady=true})().catch(e=>console.warn('模型庫連不上，先用方塊',e));

/* 角色 */
const sk0=['#f0c39c','#d99e74','#a86d48','#f6d3b3'],cl=['#d8432f','#2f7f8c','#e5a93a','#f1e7d5','#6b3b74','#3c6b45','#d9738a','#33506e'],hr=['#2a1712','#5a3420','#b98a4a','#d9d3c8','#7a2a1a'];
const Zs=L('#9db06a'),Zd=L('#6f7f45'),blood=L('#7d0b1f'),wht=new T.MeshBasicMaterial({color:'#fff'}),blk=new T.MeshBasicMaterial({color:'#1b0d0d'}),zeye=new T.MeshBasicMaterial({color:'#f2ff9c'});
const mats=c=>c.map(x=>L(x)),SK=mats(sk0),CL=mats(cl),HR=mats(hr),crewW=L('#fbfaf5'),navy=L('#23384d');
const gH=new T.SphereGeometry(.17,14,12),gHair=new T.SphereGeometry(.185,14,8,0,TAU,0,1.55),gT=new T.CylinderGeometry(.19,.24,.62,12),gA=new T.CylinderGeometry(.055,.05,.56,8),gL=new T.CylinderGeometry(.085,.07,.78,8),gE=new T.SphereGeometry(.026,6,6),gSk=new T.CylinderGeometry(.2,.36,.5,12),gSh=new T.CircleGeometry(.36,16);
gA.translate(0,-.26,0);gL.translate(0,-.39,0);
const shM=new T.MeshBasicMaterial({map:tex(64,64,g=>{const a=g.createRadialGradient(32,32,2,32,32,32);a.addColorStop(0,'#000c');a.addColorStop(.45,'#0007');a.addColorStop(1,'#0000');g.fillStyle=a;g.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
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
  const sh=q.sh=add(o,gSh,shM,0,.02,0);sh.rotation.x=-Math.PI/2;
  q.sc=new T.Sprite(scentM);q.sc.renderOrder=9;q.sc.visible=false;S.add(q.sc);
  q.size=.94+(i*37%11)/70;o.scale.setScalar(q.size);S.add(o);ppl.push(q)}
/* 殭屍：皮膚螢光綠、衣服頭髮全變髒黑綠，遠看和背影都認得出來 */
const Zglow=L('#8fe03a',{emissive:lin('#4f9a12')}),Zrag=L('#26301f');
function skinTo(q,z){if(q.a){q.a.wear(z?q.night:q.day);q.z=z;return}q.b.traverse(o=>{if(!o.isMesh||o===q.mouth)return;o.userData.m=o.userData.m||o.material;o.material=!z?o.userData.m:q.eyes.includes(o)?zeye:q.skin.includes(o)?Zglow:Zrag});
  for(const e of q.eyes)e.scale.setScalar(z?1.9:1);q.mouth.visible=z;q.z=z}
/* 真的人：八種長相各有活人和殭屍版，骨架、距離版本由 partmoor 的 crowd 管；載不到就留著上面的方塊人 */
let crowd=null;const handM=[],FAR=[[7,18],[5,13],[3,9]];
const GUEST=['guest_3','guest_2','guest_1','guest_6','guest_5','guest_4'],whoIs=i=>i%8===7?((i>>3)%2?'crew_woman':'crew_man'):GUEST[(i-(i>>3))%6];
const CLIP={walk:1.35,run:3.1,zwalk:1.05}; // 動作原本的速度（公尺／秒），照實際速度快轉或慢放，腳才不會滑
async function dress(store){
  const want=[...new Set(ppl.map((q,i)=>whoIs(i)))],get={};
  const jobs=['people_clips','hands_human','hands_zombie',...want.flatMap(n=>[n,n+'_mid',n+'_far',n+'_zombie'])].map(n=>async()=>{get[n]=await store.load(n)});
  let bad=null;await PM.runJobs(jobs,{onError:e=>bad=e});if(bad)throw bad;
  const c=PM.createCrowd(T,{clips:get.people_clips.animations,distances:FAR[lite]}),looks={};
  for(const n of want){const day=looks[n]=c.look([get[n],get[n+'_mid'],get[n+'_far']]),z=c.look([get[n+'_zombie']]);z.shapes=day.shapes;z.material.emissiveIntensity=1.5;looks[n+'Z']=z}
  ppl.forEach((q,i)=>{const n=whoIs(i);q.day=looks[n];q.night=looks[n+'Z'];q.a=c.actor(q.z?q.night:q.day);q.a.play('Idle');q.o.remove(q.b);q.o.add(q.a.object)});
  for(const g of hands){while(g.children.length)g.remove(g.children[0]);g.scale.set(g.s,1,1);for(const n of['hands_human','hands_zombie']){const h=get[n].clone();h.dead=n==='hands_zombie';h.visible=h.dead===!!g.dead;h.traverse(o=>{if(o.isMesh)o.frustumCulled=false});g.add(h);handM.push(h)}}
  crowd=c}
/* 一個人這一幀做什麼動作 */
function act(q,n,z,i,dt,far){
  const a=q.a,v=n.mv||0;q.sh.visible=n.st!=='down';q.bite=Math.max(0,(q.bite||0)-dt);
  if(n.st==='down')a.play('Turn',{at:2.6-n.down});
  else if(z)q.bite>0?a.play('ZBite'):v?a.play('ZWalk',{speed:Math.min(2.3,v/CLIP.zwalk)}):a.play('ZIdle');
  else if(v>2)a.play('Run',{speed:v/CLIP.run});else if(v)a.play('Walk',{speed:v/CLIP.walk});
  else a.play(n.st==='flee'||n.knows?'Fear':'Idle');
  const l=lit(n.x,n.z-deckOf(n.z)*OFF,deckOf(n.z)),k=z?1.15:1;a.tint(Math.min(1.5,.12+l[0]*k),Math.min(1.5,.12+l[1]*k),Math.min(1.5,.12+l[2]*k));a.update(dt,far)}
/* 自己的手 */
const hands=[-1,1].map(s=>{const g=new T.Group(),a=new T.Mesh(new T.CylinderGeometry(.034,.045,.42,10),CL[1]);a.rotation.x=-1.45;a.position.z=.17;g.add(a);g.scale.setScalar(.8);const h=box(g,Zs,0,.03,-.1,.1,.05,.13);for(let i=0;i<4;i++)box(g,i%2?Zd:Zs,-.039+i*.026,.035,-.2,.02,.03,.1).rotation.x=.4;g.position.set(s*.24,-.27,-.5);g.s=s;cam.add(g);return g});
/* ---------- 翻開躲藏點：翻的時候把批次裡那一個藏起來，換成一份門和布會動的，關好再換回去 ----------
   face：正面朝翻的人；eye、at：鏡頭移到哪裡、看哪裡；man：躲的人在哪（床底那個是腳的位置，頭朝外）。都是家具自己的座標，床的 x 以翻的那一側為正 */
const flipSrc={},lids=new Map(),spare={},ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* 一種家具一列。man：人在哪；pose：Press 站著貼緊、Cower 坐著縮、CowerLow 趴跪、CowerFlat 趴平；face：人轉幾度；look：臉轉向翻的人；rise：從多低冒出來；
   move：會動的零件 {r 轉, p 移, s:[不動的那一邊的 x, 縮成幾倍]}，'*' 是整個；cloth＋fold：掀布，R 布離中心多遠、H 布頂多高、win 掀開的寬度；hand：手怎麼動 */
const lift=(H,R,o)=>({cloth:/^cloth$/,fold:{H,R,win:[.62,.95],c:0,...o},hand:'lift'}),SIT=Math.PI/2;
const LIDS={wardrobe:{model:'wardrobe',extra:'wardrobe_clothes',eye:[0,1.28,1.62],at:[0,.72,0],man:[0,.17,-.04],pose:'Cower',hand:'pull',move:{door_L:{r:[0,-1.95,0]},door_R:{r:[0,1.95,0]}}},
  table:{model:'round_table',eye:[0,.74,1.72],at:[0,.44,0],man:[0,0,-.1],pose:'CowerLow',...lift(.766,.72,{round:1,win:[.5,1.02]})},
  bed:{model:'bed_skirt',eye:[1.6,.36,.32],at:[.3,.2,.24],man:[-.58,0,-.95],aim:[.45,.36],pose:'CowerFlat',look:1,...lift(.35,.742,{side:1,low:1,win:[.42,.92],c:.24}),cloth:/^cloth_[LR]$/},
  buffet:{model:'buffet_table',eye:[0,.72,1.6],at:[0,.44,0],man:[0,0,-.12],pose:'CowerLow',...lift(.885,.5)},
  roulette:{model:'roulette_skirt',eye:[0,.66,1.6],at:[0,.38,0],man:[0,0,-.1],pose:'CowerLow',size:.88,...lift(.735,.46)},
  piano:{model:'grand_piano',eye:[0,.56,1.75],at:[0,.34,0],man:[0,0,-.1],pose:'CowerLow',size:.8,...lift(.635,.55)},
  lounger:{model:'lounger_towel',eye:[0,.4,2.05],at:[0,.2,.4],man:[.1,0,-1.05],pose:'CowerFlat',...lift(.455,.92,{low:1,win:[.6,.9]})},
  seat:{model:null,eye:[0,1.85,-.2],at:[0,.5,-.78],man:[-.2,0,-.82],face:SIT,look:1,pose:'Cower',hand:'lean'},
  locker:{model:'staff_locker',eye:[-.12,1.55,1.5],at:[0,1.3,0],man:[-.01,.15,-.03],pose:'Press',size:.93,hand:'pull1',move:{door_1:{r:[0,1.95,0]}}},
  cupboard:{model:'kitchen_cupboard',eye:[-.2,.72,1.35],at:[-.3,.5,0],man:[-.33,.16,-.12],pose:'CowerLow',size:.84,hand:'side',move:{door_0:{p:[.64,0,.0]}}},
  shower:{model:'shower_stall',eye:[-.15,1.5,1.75],at:[-.1,1.15,0],man:[-.12,.11,-.12],pose:'Press',hand:'side',move:{curtain:{s:[.56,.22]}}},
  curtain:{model:'stage_curtain',eye:[0,1.5,1.6],at:[.1,1.2,0],man:[.1,0,-.2],pose:'Press',size:.9,hand:'side',move:{drape:{s:[.75,.18]}}},
  rack:{model:'costume_rack',eye:[.1,1.25,1.55],at:[.15,.75,0],man:[.2,0,-.12],pose:'Cower',hand:'pull',move:{costumes:{s:[-.64,.34]}}},
  crate:{model:'prop_trunk',eye:[0,1.5,1.35],at:[0,.62,0],man:[0,.12,-.1],pose:'Cower',size:.86,rise:-.42,hand:'lift',move:{lid:{r:[-1.75,0,0]}}},
  trash:{model:'trash_cart',eye:[0,1.72,1.45],at:[0,.95,0],man:[0,.3,-.1],pose:'Cower',rise:-.4,hand:'lift',move:{lid:{r:[-1.8,0,0]}}},
  laundry:{model:'laundry_cart',eye:[0,1.6,1.4],at:[0,.95,0],man:[0,.24,-.1],pose:'Cower',rise:-.4,hand:'lift',move:{sheets:{p:[0,.35,-.5],r:[-1.15,0,0]}}},
  cage:{model:'roll_cage',eye:[.1,1.45,1.75],at:[0,1.05,0],man:[-.02,.6,-.12],pose:'Cower',size:.84,rise:-.25,hand:'side',move:{gate:{r:[0,-1.9,0]},sheets:{p:[0,.62,-.3],r:[-.9,0,0]}}},
  lifeboat:{model:'lifeboat',rot:-SIT,eye:[0,2.65,1.75],at:[0,1.75,0],man:[0,1.18,-.25],pose:'Cower',rise:-.2,hand:'lift',move:{cover:{r:[0,0,-1.15]}}},
  towel:{model:'towel_cart',eye:[0,1.35,1.2],at:[0,.5,-.75],man:[0,0,-.8],pose:'Cower',hand:'side',move:{'*':{p:[1.35,0,0]}}},
  bookcase:{model:'bookcase',eye:[0,1.45,1.5],at:[0,1.05,-.5],man:[0,0,-.55],pose:'Press',hand:'side',move:{'*':{p:[1.3,0,0]}}},
  board:{model:'ad_board',eye:[.1,1.5,1.7],at:[0,1.15,-.3],man:[0,0,-.32],pose:'Press',hand:'side1',move:{board:{r:[0,-1.75,0]}}},
  hedge:{model:'hedge_box',eye:[0,1.5,1.45],at:[0,1.25,-.3],man:[0,0,-.4],pose:'Press',hand:'pull',move:{leaf_L:{p:[-.3,-.05,0],r:[0,0,.5]},leaf_R:{p:[.3,-.05,0],r:[0,0,-.5]}}},
  luggage:{model:'luggage_pile',eye:[0,1.35,1.5],at:[0,.55,-.35],man:[0,0,-.5],pose:'Cower',hand:'pull',move:{pile_L:{p:[-.42,0,.05],r:[0,.3,0]},pile_R:{p:[.42,0,.05],r:[0,-.3,0]}}},
  cabin:{model:'beach_cabin',eye:[0,1.5,1.95],at:[0,1.2,0],man:[0,.06,-.1],pose:'Press',hand:'pull',move:{door_L:{r:[0,-1.95,0]},door_R:{r:[0,1.95,0]}}},
  duct:{model:'air_duct',eye:[0,.8,1.7],at:[0,.5,0],man:[0,.08,-.1],pose:'CowerLow',hand:'lift',move:{grille:{r:[-1.75,0,0]}}},
  counter:{model:null,eye:[0,1.9,-.2],at:[0,.5,-.85],man:[-.2,0,-.88],face:SIT,look:1,pose:'Cower',hand:'lean'},
  bar:{model:null,eye:[0,2.0,-.12],at:[0,.5,-.68],man:[-.2,0,-.68],face:SIT,look:1,pose:'Cower',hand:'lean'}};LIDS.closet=LIDS.wardrobe;
const ONWORLDX=new Set(['bed','bookcase','towel']); // 這幾種左右照船的方向，不照家具的
const lidOf=i=>LIDS[spotDefs[i].k],lidItem=i=>batch.items[skirtI[i]!==undefined?skirtI[i]:spotI[i]],lidTurn=i=>lidItem(i).turn+(lidOf(i).rot||0);
const bedSide=i=>{const s=spotDefs[i];return ONWORLDX.has(s.k)?Math.sign(Math.cos(lidItem(i).turn)*(s.ax-s.x||1))||1:1};
/* 家具座標 → 畫面座標 */
const lidPoint=(i,[x,y,z],v=new T.Vector3())=>{const b=lidItem(i),t=lidTurn(i),c=Math.cos(t),n=Math.sin(t),k=b.scale[0];x*=bedSide(i)*k;y*=k;z*=k;return v.set(b.x+x*c+z*n,b.y+y,b.z-x*n+z*c)};
const openness=f=>f<0?0:f<FLIP.shut?ease(.08,.44,f):1-ease(FLIP.shut,FLIP.end,f);
function lidTake(i){const def=lidOf(i),k=def.model||'none',b=lidItem(i);let o=(spare[k]=spare[k]||[]).pop();
  const src=flipSrc[k],has=t=>{let y=false;src.traverse(q=>y=y||t(q.name));return y},ok=src&&(!def.cloth||has(n=>def.cloth.test(n)))&&Object.keys(def.move||{}).every(n=>n==='*'||has(q=>q===n));
  if(!o||o.real!==!!ok){o={k,real:!!ok,root:new T.Group(),in:new T.Group(),mats:[],cloth:[],move:[]};o.root.add(o.in);
    const own=m=>{const c=m.clone();c.userData.c=m.color.clone();o.mats.push(c);return c};
    if(ok){const known=new Map();for(const n of[k,def.extra])if(flipSrc[n]){const c=flipSrc[n].clone();c.traverse(q=>{if(!q.isMesh)return;if(!known.has(q.material))known.set(q.material,own(q.material));q.material=known.get(q.material)});o.in.add(c)}
      o.root.traverse(q=>{const v=(def.move||{})[q.name];if(v&&!(q.parent&&q.parent.name===q.name))o.move.push({q,v,p:q.position.clone()});
        if(def.cloth&&q.isMesh){let u=q;while(u&&!def.cloth.test(u.name))u=u.parent;if(u){q.geometry=q.geometry.clone();q.frustumCulled=false;const a=q.geometry.attributes;o.cloth.push({q,side:u.name==='cloth_L'?-1:1,p:a.position.array.slice(),n:a.normal.array.slice()})}}})}
    if(ok&&def.move&&def.move['*'])o.move.push({q:o.in,v:def.move['*'],p:new T.Vector3(),w:1});
    if(!ok){const p=boxOf(b.name)[0];o.root.add(o.box=new T.Mesh(p.geometry,own(p.material)))}}
  o.i=i;const l=lit(b.x+Math.sin(b.turn)*.5,b.z+Math.cos(b.turn)*.5,b.d);for(const m of o.mats)m.color.copy(m.userData.c).multiply(new T.Color(...l));
  o.root.position.set(b.x,b.y,b.z);o.root.rotation.set(0,b.turn,0);o.root.scale.set(...b.scale);decks[b.d].add(o.root);lidMove(o,0);return o}
const lidGive=o=>{o.root.parent.remove(o.root);spare[o.k].push(o)};
function lidMove(o,k){if(o.was===k&&o.wasI===o.i)return;o.was=k;o.wasI=o.i;
  if(o.box){o.box.position.y=k*(lidOf(o.i).pose==='Press'?1.9:1.1);o.box.rotation.x=-k*.35;return}
  const side=bedSide(o.i),f=lidOf(o.i).fold;for(const{q,v,p,w}of o.move){if(v.r)q.rotation.set(v.r[0]*k,v.r[1]*k,v.r[2]*k);
    if(v.p)q.position.set(p.x+v.p[0]*k*(w?side:1),p.y+v.p[1]*k,p.z+v.p[2]*k);if(v.s){const z=1-(1-v.s[1])*k;q.scale.x=z;q.position.x=v.s[0]+(p.x-v.s[0])*z}}
  for(const c of o.cloth)if(!f.side||c.side===side)fold(c,k,f);else if(c.bent)fold(c,0,f)}
/* 掀布：每個點照它離布頂多遠，沿著一條往外、往上翻的弧線走；離手越遠翻得越少 */
function fold(c,k,f){c.bent=k>0;const a=c.q.geometry.attributes,P=a.position.array,N=a.normal.array,p=c.p,n=c.n,{R,H,round,side,low,win,c:mid}=f;
  for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2],s=H-y;let ux=side?c.side:0,uz=side?0:1,off,w;
    if(round){const r=Math.hypot(x,z)||1;ux=x/r;uz=z/r;off=r-R;w=1-ease(win[0],win[1],Math.abs(Math.atan2(x,z)))}else{off=x*ux+z*uz-R;w=1-ease(win[0],win[1],Math.abs((side?z:x)-mid))}
    const g=k*w;if(s<=0||!g){for(let j=0;j<3;j++){P[i+j]=p[i+j];N[i+j]=n[i+j]}continue}
    const ang=t=>g*(low?1.6*ease(0,.05,t)+.85*ease(.1,.2,t):3.35*ease(0,.24,t));
    let o=0,h=0;const m=10,d=s/m;for(let j=0;j<m;j++){const t=ang((j+.5)*d);o+=Math.sin(t)*d;h-=Math.cos(t)*d}
    if(!low)o*=1-2.6*w*(1-w);const t=ang(s),cs=Math.cos(t),sn=Math.sin(t),out=R+o+off*cs,nr=n[i]*ux+n[i+2]*uz,tx=n[i]-nr*ux,tz=n[i+2]-nr*uz,nn=nr*cs-n[i+1]*sn;
    P[i]=ux*out+(uz&&!round?x:0);P[i+1]=H+h+off*sn;P[i+2]=uz*out+(ux&&!round?z:0);N[i]=ux*nn+tx;N[i+1]=nr*sn+n[i+1]*cs;N[i+2]=uz*nn+tz}
  a.position.needsUpdate=a.normal.needsUpdate=true}
function drawLids(p){G.spots.forEach((s,i)=>{let o=lids.get(i);const mine=p.st==='hide'&&Math.abs(p.x-s.X)+Math.abs(p.z-s.Z)<.1;
    if(s.flip>=0&&!mine&&LIDS[s.k].model){if(!o)lids.set(i,o=lidTake(i));lidMove(o,openness(s.flip))}else if(o){lids.delete(i);lidGive(o);o=null}
    const own=mode==='play'&&mine,bed=skirtI[i]!==undefined;
    batch.set(spotI[i],{tilt:s.shake>0?Math.sin(performance.now()*.045)*.035*s.shake/.6:0,hidden:own||!!o&&!bed});if(bed)batch.set(skirtI[i],{hidden:own||!!o})})}
/* 躲著的人：只有翻開時才畫。剛被咬到的那半秒還留在裡面，不然一翻開人就不見了 */
function drawHider(q,n,dt,d){const i=spotAt.get(I(ci(n.x),ci(n.z)));if(n.st==='hide'&&i!==undefined)q.si=i;
  const s=q.si===undefined?null:G.spots[q.si],on=s&&LIDS[s.k]&&s.flip>=0&&(n.st==='hide'||n.st==='down'&&n.down>2.1&&q.in);
  if(!on){if(q.in){q.in=false;q.o.scale.setScalar(q.size);q.out=n.st==='down';q.o.rotation.y=q.out?Math.atan2(s.X-n.x,s.Z-n.z)+Math.PI/2:n.a}
    if(n.st!=='down')q.out=false;if(q.out){const e=.48*ease(0,.7,n.down),y=q.o.rotation.y;q.o.position.x+=(s.X-n.x)*e+Math.sin(y)*1.7*e;q.o.position.z+=(s.Z-n.z)*e+Math.cos(y)*1.7*e} // 拖出來橫躺在家具前面，不要倒在翻的人臉上
    return false}
  const def=lidOf(q.si),b=lidItem(q.si),side=bedSide(q.si),fresh=!q.in;q.in=true;lidPoint(q.si,def.man,q.o.position);q.o.position.y+=(def.rise||0)*(1-openness(Math.min(s.flip,FLIP.bite)));
  let turn=(def.face||0)*side;if(def.aim)turn=Math.atan2((def.aim[0]-def.man[0])*side,def.aim[1]-def.man[2]);q.o.rotation.y=lidTurn(q.si)+turn;q.o.scale.setScalar(.94*(def.size||1));q.sh.visible=false;
  if(q.a){q.a.play(def.pose,{at:Math.max(0,Math.min(.99,s.flip-.1))});const l=lit(b.x+Math.sin(b.turn)*.5,b.z+Math.cos(b.turn)*.5,b.d);q.a.tint(...l.map(v=>Math.min(1.2,.1+v*.8)));q.a.update(fresh?.4:dt,fresh?0:d); // 剛出現時直接擺好姿勢，不然會從站著慢慢蹲下，頭穿過桌面和床
    if(def.look)faceTo(q,lidPoint(q.si,def.eye,pt),ease(.25,.6,s.flip),def.face)}
  else q.o.scale.y*={Press:.95,CowerFlat:.18}[def.pose]||.5;
  return true}
/* 翻的人：peek 是正在翻哪個、翻多久。鏡頭湊過去，看完再退回來 */
/* 把臉轉向鏡頭（動作只管低頭抬頭，左右在這裡補） */
const lookQ=new T.Quaternion(),lookP=new T.Quaternion(),lookA=new T.Vector3(),lookB=new T.Vector3(),lookC=new T.Vector3();
function faceTo(q,to,k,up){const h=q.headBone=q.headBone||(()=>{let b;q.a.object.traverse(o=>{if(o.name==='Head')b=o});return b})();q.o.updateMatrixWorld(true);h.getWorldPosition(lookA);h.getWorldQuaternion(lookQ);
  lookB.set(0,0,1).applyQuaternion(lookQ);const turn=near(Math.atan2(lookB.x,lookB.z),Math.atan2(to.x-lookA.x,to.z-lookA.z));
  if(up){const v=lookC.copy(to).sub(lookA).normalize(),an=lookB.angleTo(v);h.parent.getWorldQuaternion(lookP).invert(); // 從上面探頭：連抬頭一起補
    lookQ.setFromAxisAngle(lookB.cross(v).normalize().applyQuaternion(lookP),Math.min(1.5,an)*k);h.quaternion.premultiply(lookQ);return}
  h.parent.getWorldQuaternion(lookP);lookQ.setFromAxisAngle(lookA.set(0,1,0).applyQuaternion(lookP.invert()),Math.max(-1.25,Math.min(1.25,turn))*k);h.quaternion.premultiply(lookQ)}
let peek=null;const pv=new T.Vector3(),pt=new T.Vector3(),near=(a,b)=>((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;
const peekBite=()=>peek.got?ease(FLIP.bite,.76,peek.t)*(1-ease(.95,1.15,peek.t)):0; // 裡面有人：撲上去
function peekView(dt){if(!peek)return 0;peek.t+=dt;const k=ease(0,.26,peek.t)*(1-ease(.95,1.3,peek.t));if(peek.t>1.3){peek=null;return 0}
  const d=lidOf(peek.i);lidPoint(peek.i,d.eye,pv);lidPoint(peek.i,d.at,pt);const x=pt.x-pv.x,y=pt.y-pv.y,z=pt.z-pv.z;
  cam.position.lerp(pv.lerp(pt,.28*peekBite()),k);cam.rotation.x+=(Math.atan2(y,Math.hypot(x,z))-cam.rotation.x)*k;cam.rotation.y+=near(cam.rotation.y,Math.atan2(x,z)+Math.PI)*k;return k}
const HAND={pull:(s,o)=>[s*(.07+.5*o),-.16+.02*o,-.62+.1*o,.1+.6*o,-s*.25*o],lift:(s,o,wide)=>[s*(.22+(wide?.12:.05)*o),-.36+.33*o,-.6,.1+.85*o,s*.1],up:(s,o)=>[s*(.2+.2*o),-.34+.2*o,-.55,.1+.6*o,s*.1],
  side:(s,o)=>[-.12+.5*o+s*.09,-.2+.03*o,-.6,.75,-.35*o],side1:(s,o)=>[.2-.55*o+s*.09,-.2+.03*o,-.6,.75,.35*o],pull1:(s,o)=>s>0?[.26,-.42,-.5,.12,.1]:[-.02+.42*o,-.16,-.6,.8,-.3*o],lean:(s,o)=>[s*(.24+.12*o),-.3+.02*o,-.5,-.15,s*.2]};
function peekHands(k){const d=lidOf(peek.i),o=openness(peek.t),flip=d.hand[0]==='s'?bedSide(peek.i):1;for(const g of hands){const a=HAND[d.hand](g.s*flip,o,d.look);if(flip<0){a[0]*=-1;a[4]*=-1}
    g.position.x+=(a[0]-g.position.x)*k;g.position.y+=(a[1]-g.position.y)*k;g.position.z+=(a[2]-g.position.z)*k;g.rotation.x+=(a[3]-g.rotation.x)*k;g.rotation.y+=(a[4]-g.rotation.y)*k;
    const b=k*peekBite();g.position.x+=(g.s*.13-g.position.x)*b;g.position.y+=(-.25-g.position.y)*b;g.position.z+=(-.6-g.position.z)*b;g.rotation.x+=(.3-g.rotation.x)*b;g.rotation.y+=(g.s*.15-g.rotation.y)*b}}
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
/* 單人排行榜：開局先跟伺服器領號碼，贏了才交。連不上就當沒有榜，遊戲照玩 */
const PID='zero-passenger-id',NAME='zero-passenger-name';let run=null,board=null;
const api=(p,b)=>fetch('/api/'+p,b?{method:'POST',body:JSON.stringify(b),signal:AbortSignal.timeout(8000)}:{signal:AbortSignal.timeout(8000)}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error);return d});
const pid=()=>{let v='';try{v=localStorage.getItem(PID)||''}catch{}if(!/^[0-9a-f]{32}$/.test(v)){v=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem(PID,v)}catch{}}return v};
function drawBoard(d,me){board=d;for(const[box,list,note]of[['bd','bdl','bdn'],['bd2','bdl2','bdn2']]){$(box).hidden=false;$(list).textContent='';
    d.top.slice(0,me?20:10).forEach((r,i)=>{const li=document.createElement('li');if(me===i+1)li.className='me';for(const t of[i+1,r.name||'匿名',`生還 ${PEOPLE-(r.got??PEOPLE)}・${fmt(r.ms/1000)}`]){const s=document.createElement('span');s.textContent=t;li.append(s)}$(list).append(li)});
    $(note).textContent=!d.total?'還沒有人上榜，第一名空著。':`共 ${d.total} 人上榜`}}
const loadBoard=()=>ONLINE?api('top').then(d=>drawBoard(d)).catch(()=>{if(!board)$('bdn').textContent='榜讀不到，重新整理再試。'}):$('bd').hidden=true;
/* 打完（輸贏都算）馬上記一筆匿名的，再問要不要留名：不管他按什麼，成績都在 */
function askName(won){$('sub').hidden=true;$('sm').textContent='';$('bd2').hidden=!board;if(board)drawBoard(board);if(ONLINE&&run&&(won||run.got))sendScore(won);else loadBoard()}
async function sendScore(won){const s=run,ms=Math.round(s.t*1000);$('sm').textContent='記錄中';
  try{const id=await s.id;if(!id)throw new Error('run');const d=await api(won?'score':'lose',{id,pid:pid(),ms,bites:s.bites,got:s.got});if(run!==s)return;drawBoard(d,d.rank);
    const g=d.got??PEOPLE,old=g>s.got||(g===s.got&&d.ms<ms);$('sm').textContent=old?`你的最佳還是 ${g<PEOPLE?g+' 人':fmt(d.ms/1000)}，第 ${d.rank} 名`:`你排第 ${d.rank} 名`;try{$('sn2').value=localStorage.getItem(NAME)||''}catch{}$('sb').textContent='留名';$('sb').disabled=false;$('sub').hidden=false}
  catch(x){if(run===s)$('sm').textContent=x.message==='run'?'這局沒記到榜上，開局時沒連上伺服器':x.message==='bad'?'這個成績榜上不收':'沒連上伺服器，這局沒記到榜上'}}
async function sendName(e){e.preventDefault();const s=run,name=clean($('sn2').value,'');if(!name){$('sn2').focus();return}
  $('sb').disabled=true;try{localStorage.setItem(NAME,name)}catch{}$('nm').value=name;
  try{const d=await api('name',{pid:pid(),name});if(run!==s)return;$('sub').hidden=true;drawBoard(d,d.rank)}catch{if(run===s){$('sb').disabled=false;$('sb').textContent='再送一次'}}}
let mode='menu',yaw=0,pit=0,lun=0,shakeT=0,msgT=0,walk=0;
const say=(s,t=3)=>{$('msg').textContent=s;msgT=t};
function show(k){mode=k;for(const i of['menu','pause','end','lobby'])$(i).hidden=i!==k;$('hud').hidden=k!=='play'&&k!=='pause';$('pads').style.visibility=k==='play'?'':'hidden';if(input)input.enabled=k==='play';document.body.classList.toggle('playing',k==='play')}
let input=null;const lock=()=>input.lock();
function start(){peek=null;newGame();run=ONLINE?{id:api('run',{}).then(d=>d.id).catch(()=>null)}:null;G.p.ctl=0;meI=PEOPLE;L0.dash=0;L0.stam=6;ppl.forEach(q=>{skinTo(q,false);q.o.rotation.set(0,0,0)});yaw=Math.PI/2;pit=0;pause.resume();rumble();show('play');if(!document.body.classList.contains('touch'))lock();
  $('bst').textContent=times[0]?'最快 '+fmt(times[0]):'還沒有紀錄';say('先挑落單的下手',4)}
function finish(){const w=G.over==='win',l=left();window.gameStats?.event('end',w?'win':'lose');let rec=false;
  if(w){rec=!times.length||G.t<times[0];times.push(G.t);times.sort((a,b)=>a-b);times=times.slice(0,5);try{localStorage.setItem(KEY,JSON.stringify(times))}catch{}}
  $('eh').textContent=w?fmt(G.t):`跑掉 ${l} 個`;$('ep').textContent=w?(rec?'新紀錄。海妃號全船感染，直升機看了一眼就飛走了。':`全船感染。離最快紀錄還差 ${(G.t-times[0]).toFixed(1)} 秒。`):'直升機到了，活口被接走，明天你會上新聞。';
  $('es').innerHTML=`<dt>你咬的</dt><dd>${G.p.bites} 人</dd><dt>手下咬的</dt><dd>${PEOPLE-l-G.p.bites} 人</dd><dt>求救電話</dt><dd>打通 ${G.sos} 次</dd>`;
  $('cp').textContent='複製成績';$('cp').onclick=()=>{const s=w?`《壞生蠔》我花 ${fmt(G.t)} 感染整艘船，親口咬了 ${G.p.bites} 個。`:`《壞生蠔》我讓 ${l} 個人跑了，丟臉。`;navigator.clipboard.writeText(s).then(()=>$('cp').textContent='已複製',()=>$('cp').textContent='這裡不給複製')};
  if(run){run.t=G.t;run.bites=G.p.bites;run.got=PEOPLE-l}askName(w);ranks();show('end')}
const pname=i=>net&&net.names[i]||'';
function events(){const my=me().ctl,dead=undead(me());for(const e of G.ev){if(e.to!==undefined&&e.to!==my)continue;
  if(e.k==='bite'&&G.mp){if(e.v===my){$('red').style.opacity=1;shakeT=.5;say('你被咬了',2)}else if(e.v!==null&&e.v!==undefined)say(`${pname(e.v)} 被咬了`)}
  if(e.k==='rise'&&e.v===my&&G.mp){say('你變殭屍了，換你去咬人',4)}
  if(e.k==='occ')say('裡面已經有人了',1.2);
  if(e.k==='jam')say('有人擋在門口，關不起來',1.2);
  if(e.k==='breath')say('憋住了',1);
  if(e.k==='cough'&&me().st==='hide'&&Math.hypot(me().x-e.x,me().z-e.z)<.1)say('你咳出聲了',1.2);
  if(e.k==='bite'){tone(e,'sawtooth',190,60,.3,.35);hiss(e,900,.25,.6);if(e.by===my){if(peek)peek.got=true;shakeT=.25;$('red').style.opacity=1}}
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
  if(e.k==='flip'){if(/closet|wardrobe|locker|cupboard|cage|cabin|duct|crate|trash|board|bookcase/.test(e.s)){tone(e,'sawtooth',95,150,.35,.1);tone(e,'triangle',170,80,.12,.4)}else hiss(e,1900,.35,.7)}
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
  const c=[0,0,0,0];for(const n of G.n)if(alive(n))c[deckOf(n.z)]++;const t=c.map((v,i)=>[i,v]).reverse();const html=t.map(([i,v])=>`<li${i===D0?' class=on':''}>${DECKN[i]}<b>${undead(me())?v:''}</b></li>`).join('');if(html!==drawMap.last)$('decks').innerHTML=drawMap.last=html}
const scentR=()=>left()<=8?999:18;

/* 看得到的層：自己這層；大街和客房層中間打通，一起畫；站在樓梯邊加上隔壁層 */
let myDeck=1,byStair=-1;const seen=d=>d===myDeck||(myDeck===1&&d===2)||(myDeck===2&&d===1)||d===byStair;
function lookDecks(p){myDeck=deckOf(p.z);byStair=-1;for(const s of stairs)if((s.d===myDeck||s.d+1===myDeck)&&Math.abs(p.x-cc(s.x+s.s*2))<9.5&&Math.abs(p.z-myDeck*OFF-cc(11))<7)byStair=s.d===myDeck?s.d+1:s.d;decks.forEach((g,i)=>{g.visible=seen(i);inner[i].visible=i===myDeck||i===byStair});sky.visible=myDeck>=2||byStair===3}
function draw(dt,now){
  const p=me(),wild=p.ctl!==null&&undead(p);lookDecks(p);ringT-=dt;ring.visible=ringT>0;
  [...G.n,G.p].forEach((n,i)=>{const q=ppl[i],z=n.st==='zom'||(n===G.p&&!!G.caught);
    const dk=deckOf(n.z),near=seen(dk);q.o.visible=near&&Math.abs(n.x-p.x)<SEE_M[lite]&&n.st!=='hide'&&n!==p&&(n!==G.p||G.mp);if(near)q.o.position.copy(P3(n));
    const inside=n!==p&&near&&drawHider(q,n,dt,dist(n,p));if(inside)q.o.visible=true;
    let da=inside||q.out?0:((n.a-q.o.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI;q.o.rotation.y+=da*Math.min(1,dt*10);
    if(!inside&&(z||n.st==='down')!==!!q.z&&(z||n.down<1.2||n.st!=='down'))skinTo(q,z||n.st==='down');
    if(n.st==='down'&&q.st!=='down'){let b=null,bd=2.2;[...G.n,G.p].forEach((m,j)=>{const e=m!==n&&undead(m)?dist(m,n):9;if(e<bd){bd=e;b=ppl[j]}});if(b)b.bite=.5}q.st=n.st;
    if(inside);else if(q.a){if(q.o.visible)act(q,n,z,i,dt,dist(n,p))}else{const ph=now*(z?7:n.mv>2?13:6)+i,s=n.mv?Math.sin(ph):0,amp=n.mv>2?.75:.4;
    q.leg[0].rotation.x=s*amp;q.leg[1].rotation.x=-s*amp;
    if(n.st==='down'){const k=Math.min(1,(2.6-n.down)*3)*Math.min(1,n.down*2.5);q.b.rotation.x=-1.5*k;q.b.position.y=.16*k;q.arm[0].rotation.x=q.arm[1].rotation.x=-.4+Math.sin(now*25)*.3}
    else{q.b.position.y=n.mv?Math.abs(s)*.04:0;q.b.rotation.x=z?.3:n.mv>2?.14:0;
      const a=z?-1.45:n.st==='flee'&&n.phone&&!n.mv?-2.2:0;q.arm[0].rotation.x=a-s*(z?.15:amp);q.arm[1].rotation.x=a*(z?.85:1)+s*(z?.15:amp)}
    q.b.rotation.z=z?Math.sin(ph*.5)*.1:0;q.head.rotation.z=z?.35*(i%2?1:-1):0}
    const sc=wild&&p.sniff>0&&alive(n)&&dist(n,p)<scentR();q.sc.visible=sc&&mode!=='menu';if(sc){q.sc.position.copy(P3(n,1.1));const k=(.8+Math.sin(now*7+i)*.12)*Math.max(1,dist(n,p)*.06);q.sc.scale.set(k,k*1.4,1)}});
  drawLids(p);
  G.doors.forEach((d,i)=>{const g=doorM[i],l=g.leaf;l.visible=!d.broken;const k=(d.closed?0:-1.5)+(g.leafY||0);l.rotation.y+=(k-l.rotation.y)*Math.min(1,dt*9)});
  G.phones.forEach((f,i)=>phoneM[i].l.visible=!f.used&&(!f.who||now%.4<.2));
  for(let i=puffs.length;i--;){const o=puffs[i];o.l-=dt;o.position.x+=o.v[0]*dt;o.position.y+=o.v[1]*dt;o.position.z+=o.v[2]*dt;o.scale.setScalar(1+(1-o.l)*2.5);if(o.l<0){S.remove(o);puffs.splice(i,1)}}
  const al=G.sos&&!calmMotion?.5+.5*Math.sin(now*3):0;{const c=[[.82,.92,1],[1,.88,.7],[1,.88,.72],[.62,.75,1]][myDeck];hemi.color.setRGB(c[0]+.1*al,c[1]-.35*al,c[2]-.4*al)}
}
const sub=dt=>{for(let t=dt;t>1e-4;t-=.04)step(Math.min(t,.04))};
/* 太卡就自動換輕一點的畫面：0 完整，1 解析度降一級、少畫裝飾，2 再降、遠的人不畫 */
let lite=0;const RATIO=[1.75,1.25,.85],SEE_M=[99,45,28],EXTRA=/^(dropped_luggage|pipe_rack|chandelier|fire_box|lamp_post|column)$/;
const quality=PM.createQuality({storageKey:'zero-passenger-quality',apply(v){lite=v;if(crowd)crowd.setDistances(FAR[v]);R.setPixelRatio(Math.min(devicePixelRatio,RATIO[v]));for(const i of batch.items)if(EXTRA.test(i.name))for(const m of i.set.meshes)m.visible=v===0}});
const pause=PM.createPause({audio:()=>ac,whenHidden:()=>!net,onChange:p=>{if(p&&mode==='play')show('pause')}}),clock=PM.createClock(.12);
let eye=1.58,wasHid=false,net=null;
function frame(ms){requestAnimationFrame(frame);const now=ms/1000,dt=clock.tick(ms);
  const w=innerWidth,h=innerHeight;if(R.w!==w||R.h!==h){R.w=w;R.h=h;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?84:74;cam.updateProjectionMatrix()}
  const p=me();if(mode!=='menu'&&cam.view&&cam.view.enabled)cam.clearViewOffset();
  const live=mode==='play'||(net&&net.on&&mode==='pause');
  if(mode==='play')quality.tick(ms);
  if(live){
    const{x:s,y:f,amount:l}=input.move;
    p.a=yaw;const sn=Math.sin(yaw),cs=Math.cos(yaw),dead=undead(p),run=dead&&!G.mp||input.held('ShiftLeft')||input.held('ShiftRight')||(document.body.classList.contains('touch')&&l>.92);
    moveLocal(p,dt,sn*f-cs*s,cs*f+sn*s,run,L0);if(net)netTick(dt);else sub(dt);walk+=l>.1&&p.mv?dt*(p.mv>2.5?10:6):0;events();draw(dt,now);
    lun=Math.max(0,lun-dt*3.2);shakeT=Math.max(0,shakeT-dt);msgT-=dt;if(msgT<0)$('msg').textContent='';
    const hid=p.st==='hide',dn=p.st==='down',sp=hid&&G.spots.find(q=>Math.abs(p.x-q.X)+Math.abs(p.z-q.Z)<.1);
    if(hid&&!wasHid&&sp){yaw=Math.atan2(cc(sp.ax)-sp.X,cc(sp.ay)-sp.Z);pit=0}wasHid=hid;$('slit').style.display=hid?'block':'none';
    const tall=sp&&grid[I(sp.x,sp.y)]===TALL,ey=hid?(tall?1.45:.62):dn?.35:1.58;eye+=(ey-eye)*Math.min(1,dt*7);
    const w3=P3(p);cam.position.set(w3.x+(sp?(cc(sp.ax)-sp.X)*.42:0),w3.y+eye+(calmMotion?0:Math.sin(walk)*.035),w3.z+(sp?(cc(sp.ay)-sp.Z)*.42:0));cam.rotation.set(pit+(calmMotion?0:Math.random()*shakeT*.1),yaw+Math.PI,calmMotion?0:dn?.5:Math.sin(walk*.5)*.008);
    for(const g of hands){const k=Math.sin(lun*Math.PI);g.visible=!hid&&!dn;g.position.set(g.s*(.24-.1*k),(dead?-.27:-.33)+.1*k+Math.sin(walk+g.s)*.012,-.5-.28*k);g.rotation.z=-g.s*.25*k;if(crowd)g.rotation.set(.12-.25*k,g.s*(.10+.12*k),-g.s*.25*k);if(g.dead!==dead){g.dead=dead;if(crowd)g.children.forEach(c=>c.visible=c.dead===dead);else g.children.forEach((c,i)=>{if(i)c.material=dead?(i%2?Zs:Zd):SK[0]})}}
    if(peek){const k=peekView(dt);if(peek)peekHands(k)}
    let a=dn||p.busy>0?null:aim(p);if(a&&a.k==='s'&&a.o.flip>=0)a=null;const SEE={trash:'垃圾車',duct:'通風管',luggage:'行李堆後面',board:'看板後面',piano:'鋼琴底下',hedge:'樹籬後面',cabin:'更衣間',cage:'籠車',wardrobe:'衣櫃',bar:'吧台後面',bookcase:'書櫃後面',lounger:'躺椅底下',lifeboat:'救生艇',towel:'毛巾車',bed:'床底',closet:'衣櫃',cupboard:'櫥櫃',table:'桌巾底下',roulette:'賭桌底下',curtain:'布幕後面',crate:'道具箱',laundry:'洗衣籃',locker:'置物櫃',shower:'浴簾後面',buffet:'餐台布底下',counter:'料理台底下',seat:'座椅後面',rack:'戲服堆'};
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
const V=$('view');
const look=(x,y)=>{yaw-=x;pit=Math.max(-1.2,Math.min(1.2,pit-y))};
const doBite=()=>{if(mode!=='play'||G.over)return;const p=me();if(p.st==='down')return;
  if(undead(p)){if(p.cd>0||p.busy>0)return;const at=aim(p),flip=at&&at.k==='s';if(flip&&at.o.flip>=0)return;lun=flip?0:1;if(flip){peek={i:G.spots.indexOf(at.o),t:0};if(net&&!net.host)p.busy=FLIP.bite}if(!aim(p)&&p.slow<=0)L0.dash=POUNCE.time;if(net&&!net.host){p.cd=flip?FLIP.bite+.15:at?.5:POUNCE.miss;net.act('b')}else bite(p)}
  else{lun=.6;if(net&&!net.host)net.act('b');else use(p)}};
const sniff=()=>{if(mode==='play')net&&!net.host?net.act('e'):skill(me())},order=()=>{if(mode==='play'&&undead(me()))net&&!net.host?net.act('q'):command(me())};
const pauseGame=()=>{if(mode!=='play')return;if(net)show('pause');else pause.add('menu')};
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'){pauseGame();return}
  if(mode!=='play'||e.repeat)return;if(e.code==='KeyE')sniff();if(e.code==='KeyQ')order();if(e.code==='Space')doBite()});
V.addEventListener('contextmenu',e=>e.preventDefault());
V.addEventListener('mousedown',e=>{if(mode!=='play'||document.body.classList.contains('touch'))return;if(e.button===2){sniff();return}if(net&&!input.isLocked)return;doBite()});
const touchMode=()=>{if(!document.body.classList.contains('touch')){document.body.classList.add('touch');$('keys').innerHTML='<dt>左半邊</dt><dd>拖曳走動</dd><dt>右半邊</dt><dd>拖曳轉頭</dd><dt>咬</dt><dd>咬人、翻床底、開衣櫃、撞門</dd><dt>聞</dt><dd>隔牆看到附近的活人</dd><dt>守</dt><dd>叫最近 4 隻手下去你看的地方守</dd>'}};
if(matchMedia('(pointer:coarse)').matches)touchMode();
/* 搖桿、轉頭、滑鼠鎖定、鍵盤 */
input=PM.createInput(V,{leftFrac:.5,touchLook:.0065,mouseLook:.0023,onLook:look,onUnlock:pauseGame,onTouch:touchMode});input.enabled=false;
PM.guardTouch([$('pb'),$('pq'),$('psn')],{during:'playing'});
$('pb').addEventListener('pointerdown',doBite);$('pq').addEventListener('pointerdown',order);$('psn').addEventListener('pointerdown',sniff);
$('go').onclick=start;$('re1').onclick=start;$('re2').onclick=()=>net?show('lobby'):start();$('qt').onclick=$('lv').onclick=()=>quit('');$('res').onclick=()=>{pause.resume();show('play');if(!document.body.classList.contains('touch'))lock()};

/* ---------- 連線：房主算，其他人送位置與動作 ---------- */
const HOME='https://bad-oyster.sunososobro.workers.dev/',ONLINE=!/claude/.test(location.hostname)&&/^http/.test(location.protocol);
const ST=['calm','flee','hide','down','zom','zero'],NC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',SNAP=1/12;
const lm=t=>$('lm').textContent=t||'',clean=(t,none='乘客')=>String(t||'').replace(/\s+/g,' ').trim().slice(0,10)||none;
function quit(why){const n=net;net=null;if(n){n.ws.onclose=null;try{n.ws.close()}catch{}}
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
  if(d.t==='i'&&ok(d.x)&&ok(d.z)&&ok(d.a)){p.a=d.a;if(p.st==='hide'||p.st==='down'||p.busy>0||d.e!==p.ep)return;
    const dd=deckOf(d.z)-deckOf(p.z);if(Math.hypot(d.x-p.x,d.z-p.z-dd*OFF)<3&&(!dd||los({x:d.x,z:d.z},p))&&!solid(ci(d.x),ci(d.z))){p.x=d.x;p.z=d.z;p.mv=+d.m||0}else p.ep++}
  if(d.t==='a'&&ok(d.a)&&p.st!=='down'){p.a=d.a;if(d.k==='b')undead(p)?bite(p):use(p);if(d.k==='e')skill(p);if(d.k==='q')command(p)}}
function take(v,id){leave(v);v.ctl=id;v.path=null;v.order=v.dig=null;v.mv=0;v.ep++;if(v.st==='flee')v.st='calm';net.ps[id]=v.id}
function hostStart(){const n=net,ids=Object.keys(n.names).map(Number);newGame(true);n.ps={};const z=pick(ids);G.p.ctl=z;n.ps[z]=PEOPLE;
  const c=G.n.filter(q=>!q.crew).sort(()=>Math.random()-.5);ids.forEach((id,i)=>{if(id!==z)take(c[i],id)});
  n.on=true;n.ts=0;n.evq=[];n.all({t:'g'});lobbyOut();hostSnap();enter(n.ps[n.id])}
function enter(i){peek=null;meI=i;L0.dash=0;L0.stam=6;yaw=me().a;pit=0;eye=1.58;ringT=0;pause.resume();ppl.forEach(q=>{q.o.rotation.set(0,0,0);skinTo(q,false)});rumble();show('play');$('bst').textContent='房間 '+net.code;
  if(!document.body.classList.contains('touch'))lock();say(me()===G.p?'你是零號病人。先裝正常人，挑落單的咬':undead(me())?'你是殭屍，去咬人':'你是乘客。有一個人不對勁，撐到直升機來',6)}
function hostSnap(){const n=net,R=Math.round,A=[];for(const p of[...G.n,G.p])A.push(R(p.x*50),R(p.z*50),R((p.a%TAU+TAU)%TAU*40),ST.indexOf(p.st)+8*(p.mv>2.4?2:p.mv?1:0)+(p.phone?32:0)+(p.knows?64:0));
  const c={};for(const id in n.ps){const p=actor(n.ps[id]);c[id]=[n.ps[id],p.ep,...[p.cd,p.slow,p.scd,p.sniff,p.bcd,p.ocd,p.dial].map(v=>R(Math.max(0,v||0)*10)),p.bites]}
  n.all({t:'s',A,c,T:+G.t.toFixed(2),L:G.limit,k:G.caught,o:G.sos,z:G.zoms,d:G.doors.map(d=>d.broken?9:d.closed?d.hp:0).join(''),h:G.phones.map(h=>h.used?2:h.who?1:0).join(''),w:G.spots.flatMap((s,i)=>s.shake>.2?[i]:[]),f:G.spots.flatMap((s,i)=>s.flip>=0?[i,R(s.flip*100)]:[]),e:n.evq});n.evq=[]}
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
    [...d.h].forEach((v,i)=>{G.phones[i].used=v==='2';G.phones[i].who=v==='1'?{}:null});for(const i of d.w)G.spots[i].shake=.35;for(let i=0,f=d.f||[];i<f.length;i+=2){const s=G.spots[f[i]],t=f[i+1]/100;if(s.flip<0||Math.abs(s.flip-t)>.25)s.flip=t}G.ev.push(...d.e);
    if(n.wait){n.wait=false;enter(mine)}}}
function guestStep(dt){const n=net,p=me();G.t+=dt;for(const q of[...G.n,G.p]){if(q!==p&&q.tx!==undefined){const k=Math.min(1,dt*11);q.x+=(q.tx-q.x)*k;q.z+=(q.tz-q.z)*k}if(q.st==='down')q.down-=dt}
  for(const s of G.spots){s.shake=Math.max(0,s.shake-dt);if(s.flip>=0&&(s.flip+=dt)>=FLIP.end)s.flip=-1}for(const k of['busy','cd','slow','scd','sniff','bcd','ocd'])p[k]-=dt;
  n.ti+=dt;if(n.ti>1/15&&n.ws.readyState===1){n.ti=0;n.ws.send(JSON.stringify({t:'i',e:n.ep,x:+p.x.toFixed(2),z:+p.z.toFixed(2),a:+(yaw%TAU).toFixed(3),m:+p.mv.toFixed(1)}))}}
function netTick(dt){net.last=performance.now();net.host?hostStep(dt):guestStep(dt)}
function netEnd(d){$('slit').style.display='none';$('sub').hidden=$('bd2').hidden=true;$('sm').textContent='';
  $('eh').textContent=d.w?'全船感染':`${d.l} 人獲救`;$('ep').textContent=d.w?`殭屍贏了，花了 ${fmt(d.T)}。`:'直升機到了，活人贏了。';$('es').textContent='';$('rank2').textContent='';
  for(const r of d.rows){const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=r.n;b.textContent=(r.z?'零號病人':r.ok?'活到最後':r.T===null?'殭屍':`撐了 ${fmt(r.T)}`)+(r.b?`，咬了 ${r.b} 個`:'');$('es').append(a,b)}
  $('cp').onclick=()=>navigator.clipboard.writeText(`《壞生蠔》${$('eh').textContent}\n`+d.rows.map(r=>`${r.n}　${r.z?'零號病人':r.ok?'活到最後':r.T===null?'殭屍':'撐了 '+fmt(r.T)}　咬 ${r.b}`).join('\n')).then(()=>$('cp').textContent='已複製',()=>$('cp').textContent='這裡不給複製');$('cp').textContent='複製成績';show('end')}
/* 房主切到別的分頁時，用 Worker 計時讓遊戲繼續 */
if(ONLINE)try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));w.onmessage=()=>{if(net&&net.host&&net.on&&performance.now()-(net.last||0)>200){let t=Math.min(1,(performance.now()-(net.bg||performance.now()-33))/1000);net.bg=performance.now();while(t>0){hostStep(Math.min(.033,t));t-=.033;G.ev.length=0;if(!net||!net.on)break}}else if(net)net.bg=performance.now()}}catch{}
try{$('nm').value=localStorage.getItem('zero-passenger-name')||''}catch{}
/* 多人先不開放（作者 2026-12-25）：按鈕藏著，網址加 ?multi 才出來，測試用。舊的邀請連結還能進 */
if(/[?&]multi\b/.test(location.search))$('onl').hidden=false;
if(ONLINE)$('onl').onclick=()=>{room0();show('lobby');lm('')};else{const a=document.createElement('p');a.innerHTML=`連線版在這裡：<a href="${HOME}" style="color:var(--bile)">${HOME.slice(8,-1)}</a>`;if(!$('onl').hidden)$('onl').replaceWith(a)}
$('mk').onclick=()=>connect(mkCode(),true);$('jn').onclick=()=>{const c=$('rc').value.trim().toUpperCase();/^[A-Z2-9]{4}$/.test(c)?connect(c,false):lm('房號是 4 碼英數字')};
$('bk').onclick=()=>show('menu');$('st').onclick=hostStart;$('cl').onclick=()=>navigator.clipboard.writeText(location.origin+'/?room='+net.code).then(()=>lm('連結已複製'),()=>lm('複製失敗，直接報房號 '+net.code));
newGame();ranks();show('menu');requestAnimationFrame(frame);$('sub').onsubmit=sendName;loadBoard();
{const c=new URLSearchParams(location.search).get('room');if(ONLINE&&c&&/^[A-Z2-9]{4}$/i.test(c)){room0();show('lobby');$('rc').value=c.toUpperCase();lm('填好名字按「加入」')}}
}
