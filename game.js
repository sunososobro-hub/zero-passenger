{
let meI=PEOPLE;const L0={dash:0,stam:6},me=()=>actor(meI);
const $=i=>document.getElementById(i),T=THREE,TAU=Math.PI*2;
const calmMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R;try{R=new T.WebGLRenderer({canvas:$('view'),antialias:true})}catch{ // 沒有 3D 顯示：講清楚，選單與房間照常
  R={setPixelRatio(){},setSize(){},render(){}};const w=document.createElement('p');w.textContent='這個瀏覽器沒開 3D 顯示，看不到畫面。請換 Chrome 或 Safari，或到瀏覽器設定打開硬體加速。';w.style.cssText='font-weight:900;color:#ffb3a7';document.querySelector('#menu h1').after(w)}
R.setPixelRatio(Math.min(devicePixelRatio,1.75));
R.outputEncoding=T.sRGBEncoding;
const S=new T.Scene(),cam=new T.PerspectiveCamera(74,1,.05,90);S.background=new T.Color('#1c0a12').convertSRGBToLinear();S.fog=new T.Fog(S.background,12,60);S.add(cam);cam.rotation.order='YXZ';
const hemi=new T.HemisphereLight('#fff1dc','#8a5a50',1.0),sun=new T.DirectionalLight('#fff0d8',.55);sun.position.set(.5,1,.25);S.add(hemi,sun);
const lin=c=>new T.Color(c).convertSRGBToLinear(),L=(c,o)=>new T.MeshLambertMaterial({color:lin(c),...o}),BC=c=>new T.MeshBasicMaterial({color:lin(c)}),B=new T.BoxGeometry(1,1,1);
const box=(p,m,x,y,z,w,h,d)=>{const o=new T.Mesh(B,m);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o};
function tex(w,h,f,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t}

/* 地板與天花板 */
const carpet=(a,b,c)=>(g,w)=>{g.fillStyle=a;g.fillRect(0,0,w,w);g.strokeStyle=b;g.lineWidth=5;for(const r of[14,30,46])for(const[x,y]of[[0,0],[w,0],[0,w],[w,w],[w/2,w/2]]){g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}g.fillStyle=c;for(const[x,y]of[[w/2,0],[0,w/2],[w,w/2],[w/2,w]]){g.beginPath();g.arc(x,y,7,0,TAU);g.fill()}};
const check=(a,b)=>(g,w)=>{g.fillStyle=a;g.fillRect(0,0,w,w);g.fillStyle=b;g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2)};
const planks=(g,w)=>{for(let i=0;i<4;i++){g.fillStyle=['#a8713f','#9b6536','#b27a46','#a06a3b'][i];g.fillRect(0,i*w/4,w,w/4);g.fillStyle='#6d4322';g.fillRect(0,i*w/4,w,2);g.fillRect((i*53)%w,i*w/4,2,w/4)}};
const floors=[planks,carpet('#8a1a31','#a83a45','#e0b36a'),carpet('#2c5f66','#3c7479','#e0b36a'),carpet('#1f5a45','#2f7458','#e8c274'),check('#e9e6dc','#b9c4c2'),carpet('#5b1430','#74223f','#c98f57')];
const wallC=['#f0d9b0','#ecd2ae','#cfe0d8','#b5493f','#dfe8e6','#8d2a45','#f4f1e8'].map(c=>new T.Color(c).convertSRGBToLinear());
const zones=[[1,1,17,23,0],[19,1,41,1,6],[19,23,41,23,6],[18,7,42,8,1],[18,16,42,17,1],[30,9,31,15,1],[19,10,28,14,3],[33,10,41,14,4],[43,1,58,23,5],[23,9,24,9,3],[23,15,24,15,3],[37,9,37,9,4],[37,15,37,15,4]];
for(let i=0;i<6;i++){const x=19+4*i;zones.push([x,3,x+2,5,2],[x,19,x+2,21,2],[x+1,2,x+1,2,6],[x+1,22,x+1,22,6],[x+1,6,x+1,6,2],[x+1,18,x+1,18,2])}
const _f=floors.push(planks),base=floors.map(f=>tex(128,128,f,1,1)),HT=3.1;
const ceil=BC('#c9ae8a'),lampM=new T.MeshBasicMaterial({color:'#fff2cf'});
for(const[a,b,c,d,r]of zones){const w=(c-a+1)*C,h=(d-b+1)*C,t=base[r].clone();t.needsUpdate=true;t.repeat.set(w/2.4,h/2.4);
  const f=new T.Mesh(new T.PlaneGeometry(w,h),L('#fff',{map:t}));f.rotation.x=-Math.PI/2;f.position.set(a*C+w/2,0,b*C+h/2);S.add(f);
  const k=new T.Mesh(new T.PlaneGeometry(w,h),r===5?BC('#2a0b18'):r===3?BC('#5c1c22'):ceil);k.rotation.x=Math.PI/2;k.position.set(a*C+w/2,HT,b*C+h/2);S.add(k)}
const lamps=[];for(const[a,b,c,d,r]of zones)for(let x=a+1;x<=c;x+=4)for(let y=b+(d-b>8?3:(d-b)/2);y<=d;y+=6)if(d>b)lamps.push([x,y]);
const lampI=new T.InstancedMesh(new T.CylinderGeometry(.38,.38,.06,14),lampM,lamps.length),M=new T.Matrix4();
lamps.forEach(([x,y],i)=>lampI.setMatrixAt(i,M.makeTranslation(cc(x),HT-.03,cc(y))));S.add(lampI);

const under=new T.Mesh(new T.PlaneGeometry(W*C,H*C),BC('#3a1712'));under.rotation.x=-Math.PI/2;under.position.set(W*C/2,-.02,H*C/2);S.add(under);
/* 牆：每格一塊，用鄰近房間上色 */
const wl=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[I(x,y)]===WALL){if((y===0||y===24)&&x>18&&x<42)continue;let r=-1;for(const[dx,dy]of DIR){const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<W&&b<H&&room[I(a,b)]>=0){const q=room[I(a,b)];if(r<0||q===1||(r===6&&q===2))r=q}}if(r>=0)wl.push([x,y,r])}
const wm=new T.InstancedMesh(B,L('#fff'),wl.length),sk=new T.InstancedMesh(B,L('#5b2a1c'),wl.length),rl=new T.InstancedMesh(B,L('#c99a4d'),wl.length);
const place=(m,i,x,y,z,w,h,d)=>{M.makeScale(w,h,d);M.setPosition(x,y,z);m.setMatrixAt(i,M)};
wl.forEach(([x,y,r],i)=>{place(wm,i,cc(x),HT/2,cc(y),C,HT,C);wm.setColorAt(i,wallC[r]);place(sk,i,cc(x),.42,cc(y),C+.05,.84,C+.05);place(rl,i,cc(x),.88,cc(y),C+.09,.07,C+.09)});S.add(wm,sk,rl);
/* 舷窗：外牆上的夜海 */
const sea=tex(128,128,(g,w)=>{const a=g.createLinearGradient(0,0,0,w);a.addColorStop(0,'#12324a');a.addColorStop(.55,'#2f6f86');a.addColorStop(.56,'#0d2b3c');a.addColorStop(1,'#08202e');g.fillStyle=a;g.fillRect(0,0,w,w);g.fillStyle='#f6efcf';g.beginPath();g.arc(88,34,12,0,TAU);g.fill();g.fillStyle='#bcd9d6';for(let i=0;i<7;i++)g.fillRect(88-14+i*2,76+i*7,26-i*3,2)});
const portG=new T.CircleGeometry(.44,24),ringG=new T.TorusGeometry(.46,.07,8,24),seaM=new T.MeshBasicMaterial({map:sea}),brass=L('#d2a352');
for(let x=2;x<58;x+=2)for(const y of[1,23]){if(grid[I(x,y)]===TALL||grid[I(x,y)]===WALL||(x>17&&x<43))continue;const z=y===1?C+.03:24*C-.03,g=new T.Group();g.add(new T.Mesh(portG,seaM),new T.Mesh(ringG,brass));g.position.set(cc(x),1.75,z);if(y===23)g.rotation.y=Math.PI;S.add(g)}

/* 陽台外的夜海與欄杆 */
const night=tex(512,256,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#0c2136');a.addColorStop(.5,'#3b7286');a.addColorStop(.51,'#0e3142');a.addColorStop(1,'#061822');g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#f6efcf';g.beginPath();g.arc(330,60,15,0,TAU);g.fill();for(let i=0;i<60;i++)g.fillRect((i*97)%w,(i*41)%105,1.5,1.5);g.fillStyle='#9cc4c6';for(let i=0;i<14;i++)g.fillRect(330-22+(i*13)%17,134+i*8,34-i*2,2)});
for(const y of[0,24]){const p=new T.Mesh(new T.PlaneGeometry(90,24),new T.MeshBasicMaterial({map:night,fog:false}));p.position.set(cc(30),1.6,y?25*C+14:-14);if(y)p.rotation.y=Math.PI;S.add(p);
  const z=y?24*C-.05:C+.05;box(S,brass,cc(30),1.12,z,23*C,.07,.1);box(S,new T.MeshLambertMaterial({color:lin('#9fd0d6'),transparent:true,opacity:.28}),cc(30),.55,z,23*C,1,.04)}
/* 家具 */
const m={cloth:L('#fbf3e4'),wood:L('#7b4a2a'),dark:L('#3f2018'),red:L('#b3263a'),steel:L('#aebcbd'),steel2:L('#7f9092'),green:L('#1f7a55'),leaf:L('#3f7d3b'),sheet:L('#f4efe6'),blanket:L('#2f7a80'),curt:L('#9c1832'),curt2:L('#7c1027'),crate:L('#a9814f'),blue:L('#cfd9e0'),black:L('#241518'),locker:L('#c96a3a'),shower:L('#4fa3a6'),gold:brass};
const cyl=(p,mt,x,y,z,a,b,h,n=16)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,n),mt);o.position.set(x,y,z);p.add(o);return o};
const food=['#d9482f','#e9b23c','#7ba23f','#f0dcc0','#8a3c22'].map(c=>L(c));
const reel=new T.MeshBasicMaterial({map:tex(96,64,(g)=>{g.fillStyle='#fff6da';g.fillRect(0,0,96,64);g.font='900 34px sans-serif';g.textAlign='center';['7','7','4'].forEach((s,i)=>{g.fillStyle=i<2?'#c21f34':'#1f6b50';g.fillText(s,17+i*31,44)})})});
function build(k,x,y){const g=new T.Group(),top=y<12;
  if(k==='pillow'){box(g,m.dark,0,.62,top?-.7:.7,1.5,1.1,.12);box(g,m.wood,0,.32,0,1.5,.12,1.6);box(g,m.sheet,0,.48,0,1.46,.22,1.6);box(g,m.cloth,0,.64,top?-.3:.3,1.05,.16,.5)}
  if(k==='bed'){box(g,m.wood,0,.32,0,1.5,.12,1.6);box(g,m.blanket,0,.49,0,1.52,.24,1.6);for(const i of[-.66,.66])box(g,m.dark,i,.14,top?.7:-.7,.1,.28,.1);box(g,m.black,0,.02,0,1.4,.02,1.5)}
  if(k==='closet'||k==='cupboard'){const c=k==='closet'?m.wood:m.steel,e=k==='closet'?m.dark:m.steel2,f=k==='closet'?(top?1:-1):0,q=k==='cupboard'?(x<37?1:-1):0;
    box(g,c,0,1.15,0,1.5,2.3,1.5);for(const i of[-.36,.36]){box(g,e,f?i:q*.76,1.2,f?f*.76:i,f?.66:.04,2,f?.04:.66);box(g,m.gold,f?i*.3:q*.8,1.2,f?f*.8:i*.3,.05,.28,.05)}}
  if(k==='buffet'){box(g,m.cloth,0,.45,0,1.6,.9,1.1);box(g,m.red,0,.93,0,1.6,.06,1.2);for(const i of[-.4,.4]){cyl(g,m.steel,i,1,0,.32,.28,.1);cyl(g,food[(x*2+(i>0?1:0))%5],i,1.06,0,.27,.27,.08)}}
  if(k==='table'){cyl(g,m.cloth,0,.42,0,.72,.8,.84,20);cyl(g,m.red,0,.86,0,.74,.74,.04,20);cyl(g,m.gold,0,1.0,0,.03,.09,.26,8);for(const a of[0,2,4])cyl(g,m.sheet,Math.cos(a)*.45,.9,Math.sin(a)*.45,.16,.12,.04)}
  if(k==='plant'){cyl(g,m.gold,0,.35,0,.4,.28,.7);for(let i=0;i<7;i++){const o=new T.Mesh(new T.ConeGeometry(.2,1.7,5),m.leaf);o.position.set(Math.cos(i)*.28,1.4,Math.sin(i)*.28);o.rotation.set(Math.sin(i)*.45,0,-Math.cos(i)*.45);g.add(o)}}
  if(k==='slot'){const f=top?1:-1;box(g,m.red,0,1,0,1.1,2,1);box(g,m.gold,0,2.05,0,1.2,.16,1.08);box(g,m.dark,0,.75,f*.55,1.1,.12,.3);const p=new T.Mesh(new T.PlaneGeometry(.84,.5),reel);p.position.set(0,1.35,f*.51);if(f<0)p.rotation.y=Math.PI;g.add(p)}
  if(k==='roulette'){box(g,m.green,0,.88,0,1.56,.1,1.5);box(g,m.dark,0,.42,0,1.4,.84,1.34);cyl(g,m.gold,0,.97,0,.46,.46,.08,24);cyl(g,m.red,0,1.02,0,.38,.38,.04,24);cyl(g,m.gold,0,1.08,0,.06,.1,.14)}
  if(k==='counter'){box(g,m.steel2,0,.44,0,1.6,.88,1.2);box(g,m.steel,0,.92,0,1.6,.08,1.3);cyl(g,m.steel,0,1.1,0,.3,.28,.3);cyl(g,food[x%5],0,1.24,0,.27,.27,.04)}
  if(k==='seat'){box(g,m.curt,0,.42,0,.8,.22,1.2);box(g,m.curt2,-.42,.75,0,.18,.95,1.2);for(const i of[-.68,.68])box(g,m.dark,-.05,.4,i,.75,.8,.12)}
  if(k==='curtain')for(let i=0;i<6;i++)cyl(g,i%2?m.curt:m.curt2,-.35,1.5,-.67+i*.27,.17,.19,3,8);
  if(k==='crate'){box(g,m.crate,0,.55,0,1.3,1.1,1.3);for(const i of[-.6,.6]){box(g,m.wood,0,.55+i*.75,0,1.36,.12,1.36);box(g,m.wood,i,.55,0,.12,1.1,1.36)}}
  if(k==='locker'){if(y===9||y===15)box(g,L('#ecd2ae'),0,2.7,0,1.6,.82,1.6);const f=(y===9||y===22)?-1:1;box(g,m.steel2,0,1.15,0,1.56,2.3,1.5);for(const i of[-.5,0,.5]){box(g,m.locker,i,1.15,f*.77,.46,2.1,.04);for(const j of[1.75,1.85,1.95])box(g,m.black,i,j,f*.8,.26,.03,.02);box(g,m.gold,i+.15,1.1,f*.81,.04,.16,.04)}}
  if(k==='shower'){box(g,m.gold,-.7,2.2,0,.06,.06,1.6);for(let i=0;i<7;i++)cyl(g,i%2?m.sheet:m.shower,-.66,1.1,-.66+i*.22,.12,.14,2.15,8);box(g,m.sheet,.1,.08,0,1.4,.16,1.56)}
  if(k==='screen'){box(g,m.wood,0,.5,0,.24,1,1.6);box(g,m.dark,0,2.5,0,.28,.14,1.6);for(const i of[-.6,-.2,.2,.6])box(g,m.gold,0,1.7,i,.1,1.5,.07);box(g,m.curt2,0,1.7,0,.05,1.5,1.6)}
  if(k==='flat'){box(g,m.shower,0,1.35,0,.12,2.7,1.6);box(g,m.leaf,-.08,.6,0,.06,1.2,1.6);cyl(g,m.gold,-.1,2,.2,.3,.3,.04).rotation.z=Math.PI/2;box(g,m.wood,.3,.7,0,.08,1.6,.1).rotation.z=.4}
  if(k==='rack'){box(g,m.steel2,0,2,0,1.5,.06,.06);for(const i of[-.72,.72])box(g,m.steel2,i,1,0,.06,2,.5);for(let i=0;i<8;i++)box(g,[m.red,m.gold,m.shower,m.cloth][i%4],-.62+i*.177,1.15,0,.14,1.6,1.1)}
  if(k==='divider'){box(g,m.cloth,0,.95,0,.14,1.7,1.5);box(g,m.gold,0,1.83,0,.2,.07,1.56);box(g,m.gold,0,.08,0,.2,.07,1.56)}
  if(k==='laundry'){box(g,m.blue,0,.62,0,1.2,.85,1.4);box(g,m.steel2,0,1.05,0,1.26,.06,1.46);box(g,m.sheet,.1,1.1,.1,.9,.2,1);for(const i of[-.45,.45])for(const j of[-.55,.55])cyl(g,m.black,i,.1,j,.1,.1,.08)}
  g.position.set(cc(x),0,cc(y));S.add(g);return g}
props.forEach(p=>build(p.k,p.x,p.y));const spotM=spotDefs.map(s=>build(s.k,s.x,s.y));
/* 舞台 */
box(S,m.wood,cc(56),.03,cc(12),C*4.6,.06,C*13);box(S,m.curt,59*C-.08,1.55,cc(12),.1,3,C*4.6);
const spotL=new T.Mesh(new T.CircleGeometry(2,28),new T.MeshBasicMaterial({color:'#ffe7b0',transparent:true,opacity:.35}));spotL.rotation.x=-Math.PI/2;spotL.position.set(cc(56),.07,cc(12));S.add(spotL);
/* 門、電話、招牌 */
const glassM=new T.MeshLambertMaterial({color:lin('#bfe6ea'),transparent:true,opacity:.35});
const doorM=doorDefs.map(d=>{const g=new T.Group();box(g,L('#f1ead9'),0,1.15,0,C,2.3,.12);box(g,m.gold,.55,1.05,0,.08,.08,.3);box(g,m.wood,0,2.72,0,C,.8,.16);if(d.glass){g.children[0].material=glassM}g.position.set(cc(d.x),0,cc(d.y));S.add(g);return g});
const phoneM=phoneDefs.map(p=>{const g=new T.Group();box(g,m.red,0,1.45,0,.16,.6,.42);const l=box(g,new T.MeshBasicMaterial({color:'#ff5a4a'}),0,1.9,0,.14,.14,.14);box(g,m.cloth,-p.w*.1,1.45,0,.06,.36,.12);g.position.set(cc(p.x)+p.w*(C/2-.1),0,cc(p.y));S.add(g);g.l=l;return g});
function sign(t,x,z,ry){const k=tex(320,80,(g,w,h)=>{g.fillStyle='#4a0d1d';g.fillRect(0,0,w,h);g.strokeStyle='#d2a352';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff3e2';g.font='900 42px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+3)});
  const p=new T.Mesh(new T.PlaneGeometry(1.9,.48),new T.MeshBasicMaterial({map:k}));p.position.set(x,2.68,z);p.rotation.y=ry;S.add(p)}
for(const y of[7.5,16.5]){sign('自助餐廳',19*C,cc(y),Math.PI/2);sign('劇院',42*C,cc(y),-Math.PI/2)}
for(const[t,x]of[['賭場',23.5],['廚房',37]]){sign(t,cc(x),9*C-.1,Math.PI);sign(t,cc(x),16*C+.1,0)}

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
function spray(e){for(let i=0;i<14;i++){const o=new T.Mesh(pg,pm);o.position.set(e.x,1.2,e.z);const a=e.a+(Math.random()-.5)*.8,v=2+Math.random()*3;o.v=[Math.sin(a)*v,Math.random()*.8,Math.cos(a)*v];o.l=.9;S.add(o);puffs.push(o)}}

/* 聲音 */
let ac;const rumble=()=>{if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)()}catch{return}
  const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++)d[i]=l=l*.985+(Math.random()*2-1)*.06;ac.nb=b;n.buffer=b;n.loop=true;const f=ac.createBiquadFilter(),g=ac.createGain();f.frequency.value=110;g.gain.value=.35;n.connect(f).connect(g).connect(ac.destination);n.start()};
function out(e,vol){const g=ac.createGain(),p=me(),dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);g.gain.value=vol/(1+d*d*.03);let t=g;if(ac.createStereoPanner){const s=ac.createStereoPanner();s.pan.value=d<.5?0:Math.max(-.9,Math.min(.9,-(dx*Math.cos(p.a)-dz*Math.sin(p.a))/d));g.connect(s);t=s}t.connect(ac.destination);return g}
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
  if(e.k==='order'&&(e.by===my||dead)){tone(e,'sawtooth',90,55,.6,.5);say(`${e.c} 隻手下過去守了`,1.6);ring.position.set(e.x,.05,e.z);ringT=15}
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
const mp=$('map'),mc=mp.getContext('2d'),MS=7;mp.width=W*MS;mp.height=H*MS;
const mapBg=document.createElement('canvas');mapBg.width=mp.width;mapBg.height=mp.height;{const g=mapBg.getContext('2d');for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=room[I(x,y)];if(r>=0){g.fillStyle=grid[I(x,y)]?'#c7a98a66':['#b98a58','#a83a45','#3c7479','#2f7458','#b9c4c2','#74223f','#d8d2c4'][r];g.fillRect(x*MS,y*MS,MS,MS)}}}
function drawMap(){const s=MS/C;mc.clearRect(0,0,mp.width,mp.height);mc.drawImage(mapBg,0,0);
  mc.fillStyle='#fff';for(const d of G.doors)if(d.closed)mc.fillRect(d.x*MS,d.y*MS,MS,MS);
  for(const p of G.phones){if(p.used)continue;mc.fillStyle=p.who&&G.t%.5<.25?'#fff':'#ff5a4a';mc.fillRect(p.x*MS-3,p.y*MS-3,13,13)}
  if(ringT>0){mc.strokeStyle='#d6f25e';mc.lineWidth=3;mc.beginPath();mc.arc(ring.position.x*s,ring.position.z*s,11,0,TAU);mc.stroke()}
  mc.fillStyle='#d6f25e';if(undead(me()))for(const n of G.n)if(n.st==='zom'){mc.beginPath();mc.arc(n.x*s,n.z*s,4,0,TAU);mc.fill()}
  if(me().sniff>0){mc.fillStyle='#ff4b3a';for(const n of G.n)if(alive(n)&&dist(n,me())<scentR()){mc.beginPath();mc.arc(n.x*s,n.z*s,5,0,TAU);mc.fill()}}
  mc.save();mc.translate(me().x*s,me().z*s);mc.rotate(-me().a);mc.fillStyle='#fff';mc.beginPath();mc.moveTo(0,13);mc.lineTo(8,-8);mc.lineTo(-8,-8);mc.fill();mc.restore()}
const scentR=()=>left()<=8?999:18;

function draw(dt,now){
  const p=me(),wild=p.ctl!==null&&undead(p);ringT-=dt;ring.visible=ringT>0;
  [...G.n,G.p].forEach((n,i)=>{const q=ppl[i],z=n.st==='zom'||(n===G.p&&!!G.caught);
    q.o.visible=n.st!=='hide'&&n!==p&&(n!==G.p||G.mp);q.o.position.set(n.x,0,n.z);
    let da=((n.a-q.o.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI;q.o.rotation.y+=da*Math.min(1,dt*10);
    if((z||n.st==='down')!==!!q.z&&(z||n.down<1.2||n.st!=='down'))skinTo(q,z||n.st==='down');
    const ph=now*(z?7:n.mv>2?13:6)+i,s=n.mv?Math.sin(ph):0,amp=n.mv>2?.75:.4;
    q.leg[0].rotation.x=s*amp;q.leg[1].rotation.x=-s*amp;
    if(n.st==='down'){const k=Math.min(1,(2.6-n.down)*3)*Math.min(1,n.down*2.5);q.b.rotation.x=-1.5*k;q.b.position.y=.16*k;q.arm[0].rotation.x=q.arm[1].rotation.x=-.4+Math.sin(now*25)*.3}
    else{q.b.position.y=n.mv?Math.abs(s)*.04:0;q.b.rotation.x=z?.3:n.mv>2?.14:0;
      const a=z?-1.45:n.st==='flee'&&n.phone&&!n.mv?-2.2:0;q.arm[0].rotation.x=a-s*(z?.15:amp);q.arm[1].rotation.x=a*(z?.85:1)+s*(z?.15:amp)}
    q.b.rotation.z=z?Math.sin(ph*.5)*.1:0;q.head.rotation.z=z?.35*(i%2?1:-1):0;
    const sc=wild&&p.sniff>0&&alive(n)&&dist(n,p)<scentR();q.sc.visible=sc&&mode!=='menu';if(sc){q.sc.position.set(n.x,1.1,n.z);const k=(.8+Math.sin(now*7+i)*.12)*Math.max(1,dist(n,p)*.06);q.sc.scale.set(k,k*1.4,1)}});
  G.spots.forEach((s,i)=>{spotM[i].visible=!(mode==='play'&&p.st==='hide'&&Math.abs(p.x-s.X)+Math.abs(p.z-s.Z)<.1);spotM[i].rotation.z=s.shake>0?Math.sin(now*45)*.035*s.shake/.6:0});
  G.doors.forEach((d,i)=>{const g=doorM[i];g.children[0].visible=g.children[1].visible=!d.broken;const k=d.closed?0:1.42;for(let j=0;j<2;j++){const o=g.children[j];o.position.x+=((j?.55:0)-k-o.position.x)*Math.min(1,dt*9)}});
  G.phones.forEach((f,i)=>phoneM[i].l.visible=!f.used&&(!f.who||now%.4<.2));
  for(let i=puffs.length;i--;){const o=puffs[i];o.l-=dt;o.position.x+=o.v[0]*dt;o.position.y+=o.v[1]*dt;o.position.z+=o.v[2]*dt;o.scale.setScalar(1+(1-o.l)*2.5);if(o.l<0){S.remove(o);puffs.splice(i,1)}}
  const al=G.sos&&!calmMotion?.5+.5*Math.sin(now*3):0;hemi.color.setRGB(1,.9-.35*al,.78-.4*al);
}
const sub=dt=>{for(let t=dt;t>1e-4;t-=.04)step(Math.min(t,.04))};
let last=0,eye=1.58,wasHid=false,net=null;
function frame(ms){requestAnimationFrame(frame);const now=ms/1000,dt=Math.min(.12,now-last||0);last=now;
  const w=innerWidth,h=innerHeight;if(R.w!==w||R.h!==h){R.w=w;R.h=h;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?84:74;cam.updateProjectionMatrix()}
  const p=me();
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
    cam.position.set(p.x+(sp?(cc(sp.ax)-sp.X)*.42:0),eye+(calmMotion?0:Math.sin(walk)*.035),p.z+(sp?(cc(sp.ay)-sp.Z)*.42:0));cam.rotation.set(pit+(calmMotion?0:Math.random()*shakeT*.1),yaw+Math.PI,calmMotion?0:dn?.5:Math.sin(walk*.5)*.008);
    for(const g of hands){const k=Math.sin(lun*Math.PI);g.visible=!hid&&!dn;g.position.set(g.s*(.24-.1*k),(dead?-.27:-.33)+.1*k+Math.sin(walk+g.s)*.012,-.5-.28*k);g.rotation.z=-g.s*.25*k;if(g.dead!==dead){g.dead=dead;g.children.forEach((c,i)=>{if(i)c.material=dead?(i%2?Zs:Zd):SK[0]})}}
    const a=dn?null:aim(p),SEE={bed:'床底',closet:'衣櫃',cupboard:'櫥櫃',table:'桌巾底下',roulette:'賭桌底下',curtain:'布幕後面',crate:'道具箱',laundry:'洗衣籃',locker:'置物櫃',shower:'浴簾後面',buffet:'餐台布底下',counter:'料理台底下',seat:'座椅底下',rack:'戲服堆'};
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
  }else if(mode==='menu'){step(dt);G.ev.length=0;G.t=0;draw(dt,now);const a=calmMotion?.6:.6+Math.sin(now*.1)*.35;cam.position.set(cc(1.6),1.75,cc(12));cam.rotation.set(-.06,-Math.PI/2+.25+a*.3-.2,0);hands.forEach(h=>h.visible=false)}
  R.render(S,cam)}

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
    if(Math.hypot(d.x-p.x,d.z-p.z)<3&&!solid(ci(d.x),ci(d.z))){p.x=d.x;p.z=d.z;p.mv=+d.m||0}else p.ep++}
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
