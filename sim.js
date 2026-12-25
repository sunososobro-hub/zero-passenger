/* ---------- 模擬：不碰畫面，單位公尺 ---------- */
const DW=56,DH=23,DECKS=4,W=DW,H=DH*DECKS,C=1.6,PEOPLE=50,LIMIT=420,SOS_CUT=40;
/* 殭屍一律比逃跑的人慢；玩家靠撲咬補最後一段 */
const SPEED={player:3.3,run:4.1,tired:3.45,walk:1.3,zom:2.75,prowl:1.8},POUNCE={speed:8,time:.2,miss:1.5};
/* 翻躲藏點（秒）：bite 那一刻才判定裡面有沒有人，翻的人到那時才能動；shut 開始關，end 關好 */
const FLIP={bite:.65,shut:1.15,end:1.5};
const FLOOR=0,WALL=1,LOW=2,TALL=3,CLIMB=4,HOLE=5; // CLIMB：陽台隔板，活人翻得過、殭屍不行。HOLE：挑高、泳池，過不去但看得過去
/* 四層甲板上下疊在同一張格子圖：第 d 層佔第 d*DH 到 d*DH+22 列。DECKY 是地板高度（公尺） */
const DECKN=['員工層','大街','客房層','頂樓'],DECKY=[0,3.6,7.6,11.6],OFF=DH*C;
const ROOM=['自助餐廳','員工通道','客房','賭場','廚房','劇院','陽台','大街','洗衣房','倉庫','機艙','員工宿舍','員工餐廳','酒吧','珠寶店','服飾店','咖啡廳','客房走廊','交誼廳','圖書室','甲板','樓梯間'];
const grid=new Uint8Array(W*H).fill(WALL),room=new Int8Array(W*H).fill(-1),portal=new Int32Array(W*H).fill(-1),props=[],spotDefs=[],doorDefs=[],stairs=[],zones=[];
const I=(x,y)=>y*W+x;
let D=0; // 正在畫哪一層，下面的 y 都是該層自己的 0–22
const deckOf=z=>Math.floor(z/OFF),Y=y=>y+D*DH;
const carve=(a,b,c,d,r)=>{zones.push([a,Y(b),c,Y(d),r]);for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){grid[I(x,Y(y))]=FLOOR;room[I(x,Y(y))]=r}};
const block=(a,b,c,d,g)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)grid[I(x,Y(y))]=g};
const put=(k,x,y,tall,dx=0,dy=1)=>{grid[I(x,Y(y))]=tall?TALL:LOW;props.push({k,x,y:Y(y),dx,dy})};
const spot=(k,x,y,ax,ay,tall)=>{grid[I(x,Y(y))]=tall?TALL:LOW;spotDefs.push({k,x,y:Y(y),ax,ay:Y(ay)})};
const door=(x,y,r,o)=>{grid[I(x,Y(y))]=FLOOR;room[I(x,Y(y))]=r;zones.push([x,Y(y),x,Y(y),r]);doorDefs.push({x,y:Y(y),...o})};
const gap=(a,b,c,d,r)=>carve(a,b,c,d,r); // 沒有門板的開口
/* 樓梯：在第 D 層，從 x 往 s 方向 4 格斜坡，第 5 格接到上一層同一個位置。a–b 是佔的列 */
const stair=(x,a,b,s,grand)=>{const d=D;stairs.push({d,x,a:Y(a),b:Y(b),s,grand:!!grand});
  for(let y=a-1;y<=b+1;y++)for(let i=0;i<=5;i++){const X=x+s*i,on=y>=a&&y<=b;if(X<0||X>=W)continue;
    const k=I(X,y+d*DH),u=I(X,y+(d+1)*DH);
    if(on&&i<5){grid[k]=FLOOR;room[k]=21}else if(grid[k]!==WALL||grand)grid[k]=grand&&i<4?LOW:WALL;
    if(i<4)grid[u]=on?HOLE:grand?HOLE:LOW;
    if(on&&i===3){grid[u]=FLOOR;room[u]=21;portal[u]=k}
    if(on&&i===4)portal[k]=u}};
/* 高度：斜坡格子照走了多遠往上抬 */
const heightAt=(x,z)=>{const d=deckOf(z),gx=x/C,gy=Math.floor(z/C);
  for(const s of stairs)if(s.d===d&&gy>=s.a&&gy<=s.b){const t=s.s>0?gx-s.x:s.x+1-gx;if(t>0&&t<=4.6)return DECKY[d]+(DECKY[d+1]-DECKY[d])*Math.min(1,t/4)}
  return DECKY[d]};

/* ---- 第 0 層：員工層 ---- */
D=0;
carve(1,10,54,12,1);
carve(1,3,13,8,4);door(7,9,4);door(11,9,4);
carve(15,3,24,8,8);door(19,9,8);
carve(26,3,37,8,9);door(28,9,9);door(35,9,9);
carve(39,3,54,8,10);door(42,9,10);door(48,9,10);
for(const x of[1,8,15]){carve(x,14,x+5,18,11);door(x===1?6:x+2,13,11);spot('bed',x,16,x+1,16);put('pillow',x,17);spot('locker',x+5,18,x+4,18,1)}
carve(22,14,33,19,12);door(24,13,12);door(31,13,12);
carve(35,14,54,19,10);door(38,13,10);door(48,13,10);
for(const x of[3,4,5,7,8,9])if(x===4||x===8)spot('counter',x,6,x,7);else put('counter',x,6);
spot('cupboard',1,4,2,4,1);spot('cupboard',13,4,12,4,1);spot('cupboard',1,7,2,7,1);put('cupboard',6,3,1);put('cupboard',7,3,1);
for(const x of[16,18,21,23])put('washer',x,3,1);spot('laundry',17,6,17,7);spot('laundry',22,6,22,7);spot('laundry',20,4,20,5);
for(const y of[4,7]){for(const x of[30,31,32,33])if(x===31)spot('crate',x,y,x,y===4?5:6);else put('crates',x,y,1)}spot('cage',26,3,27,3);spot('cage',37,3,36,3);
for(const x of[41,45,49])for(const y of[5])put('engine',x,y,1),put('engine',x+1,y,1,1);
spot('locker',39,3,39,4,1);spot('locker',54,3,54,4,1);
for(const x of[24,28,32])for(const y of[16])spot('table',x,y,x,y-1);spot('locker',22,19,22,18,1);spot('locker',33,19,33,18,1);put('counter',27,19);put('counter',28,19);
for(const x of[38,42,46])put('engine',x,17,1),put('engine',x+1,17,1,1);spot('crate',35,19,35,18);spot('locker',54,19,53,19,1);spot('crate',50,17,51,17);
for(const[x,y]of[[15,10],[37,12]])spot('laundry',x,y,x,11);for(const[x,y]of[[22,12],[41,10]])spot('cage',x,y,x,11);

/* ---- 第 1 層：大街 ---- */
D=1;
carve(1,2,10,20,0);carve(12,7,43,15,7);carve(45,2,54,20,3);
gap(11,8,11,9,7);gap(11,13,11,14,7);gap(44,8,44,9,7);gap(44,13,44,14,7);
carve(12,1,20,5,13);door(14,6,13);door(18,6,13);
carve(22,1,28,5,14);door(25,6,14);
carve(30,1,43,5,15);door(32,6,15);door(41,6,15);
carve(12,17,24,21,16);door(14,16,16);door(22,16,16);
carve(26,17,43,21,5);door(28,16,5);door(41,16,5);
for(const x of[3,7])for(const y of[4,18])spot('table',x,y,x,y+(y<11?1:-1));for(const y of[4,5,17,18])put('screen',10,y,1,-1,0);
for(let x=3;x<=8;x++)for(const y of[7,15])if(x===4||x===7)spot('buffet',x,y,x,y<11?y-1:y+1);else put('buffet',x,y,0,0,y<11?-1:1);
put('plant',1,2,1);put('plant',1,20,1);
for(const x of[13,14,15,17,18,19])put('bar',x,3);spot('bar',16,3,16,2);put('shelf',12,1,1);put('shelf',20,1,1);spot('cupboard',16,1,17,1,1);
for(const x of[23,24,26,27])put('vitrine',x,3);spot('cupboard',22,1,23,1,1);spot('curtain',28,1,27,1,1);
for(const x of[33,36,39])spot('rack',x,3,x,4,1);spot('curtain',30,1,31,1,1);spot('wardrobe',43,1,42,1,1);put('vitrine',35,1);put('vitrine',38,1);
for(const x of[15,18,21])spot('table',x,19,x,18);put('bar',12,21);put('bar',13,21);spot('bar',14,21,14,20);put('plant',24,21,1);
for(const x of[31,33,35])for(let y=18;y<=20;y++)if(y===19)spot('seat',x,y,x+1,y);else put('seat',x,y,0,1,0);
spot('curtain',43,18,42,18,1);spot('curtain',43,20,42,20,1);put('flat',39,17,1,-1,0);put('flat',39,21,1,-1,0);spot('crate',26,21,27,21);
for(const y of[4,18])for(const x of[47,48,51,52])put('slot',x,y,1,0,y<11?1:-1);
spot('roulette',48,8,47,8);spot('roulette',52,8,51,8);spot('roulette',48,14,47,14);spot('roulette',52,14,51,14);
put('plant',45,2,1);put('plant',45,20,1);spot('locker',54,2,54,3,1);spot('locker',54,20,54,19,1);
for(const x of[21,28,34])for(const y of[11])put('kiosk',x,y);

/* ---- 第 2 層：客房 ---- */
D=2;
carve(1,2,10,20,18);carve(45,2,54,20,19);carve(12,7,43,8,17);carve(12,14,43,15,17);carve(12,9,13,13,17);carve(42,9,43,13,17);
gap(11,7,11,8,17);gap(11,14,11,15,17);gap(44,7,44,8,17);gap(44,14,44,15,17);
block(14,9,41,13,HOLE);
for(let i=0;i<8;i++){const x=12+4*i;
  for(const n of[1,0]){const y=n?3:17,far=n?3:19,nr=n?5:17,b=n?4:18;
    carve(x,y,x+2,y+2,2);door(x+1,n?6:16,2);
    put('pillow',x,far);spot('bed',x,b,x+1,b);if((i+n)%2)spot('closet',x+2,far,x+2,b,1);else spot('shower',x+2,nr,x+1,nr,1)}}
for(const y of[1,21]){carve(12,y,42,y,6);
  for(let i=0;i<8;i++){const x=13+4*i;door(x,y===1?2:20,6,{glass:1,shut:1});
    if(i<7){grid[I(x+2,Y(y))]=CLIMB;props.push({k:'divider',x:x+2,y:Y(y),dx:0,dy:1})}}}
for(const x of[3,7])for(const y of[4,18])spot('table',x,y,x,y+(y<11?1:-1));put('plant',1,2,1);put('plant',1,20,1);spot('locker',10,2,10,3,1);spot('locker',10,20,10,19,1);
for(const y of[4,6,16,18])for(const x of[47,48,49,51,52])if(x===49&&y%4===0)spot('bookcase',x,y,x,y<11?y-1:y+1,1);else put('bookcase',x,y,1,0,y<11?-1:1);
spot('curtain',54,2,54,3,1);spot('curtain',54,20,54,19,1);

/* ---- 第 3 層：頂樓 ---- */
D=3;
carve(1,2,54,20,20);
for(let i=0;i<5;i++){block(0,1,i,6-i,WALL);block(0,16+i,i,21,WALL)}
block(14,8,20,14,HOLE);block(23,9,36,13,HOLE);
block(39,9,45,13,WALL);
for(const y of[3,19])for(const x of[9,12,15,18,21,24])if(x%2)put('lounger',x,y,0,0,y<11?1:-1);else spot('lounger',x,y,x,y<11?4:18);
for(const y of[6,16])for(const x of[13,16,19])put('lounger',x,y,0,0,y<11?-1:1);
for(const y of[7,15])for(const x of[24,28,32,35])put('planter',x,y,1);
for(const x of[39,40,41,43,44])put('bar',x,16,0,0,1);spot('bar',42,16,42,15);
for(const y of[2,20])for(const x of[29,33,37,41,45,49])put('boat',x-1,y),put('boat',x+1,y),spot('lifeboat',x,y,x,y<11?3:19,1);
spot('locker',38,9,37,9,1);spot('locker',38,13,37,13,1);spot('towel',11,7,11,6);spot('towel',11,15,11,16);
for(const x of[48,51])spot('table',x,17,x,16);
block(47,4,50,7,LOW); // 滑水道
block(47,9,48,13,HOLE); // 按摩池

/* 加的躲藏點（種類,x,y,往哪邊站）：每層都有，擺在本來空著的地方 */
const HI=new Set(['duct','board','cabin','hedge']),more=(d,l)=>{D=d;for(const[k,x,y,a,b]of l)spot(k,x,y,x+a,y+b,HI.has(k)?1:0)};
more(0,[['trash',8,12,0,-1],['trash',29,12,0,-1],['trash',45,12,0,-1],['duct',43,14,0,1],['duct',30,14,0,1],['duct',45,3,0,1],['duct',52,3,0,1],['luggage',13,10,0,1],['luggage',33,10,0,1]]);
more(1,[['board',22,7,0,1],['board',36,15,0,-1],['board',49,2,0,1],['board',49,20,0,-1],['piano',39,19,-1,0],['piano',8,13,0,1],['luggage',29,7,0,1],['luggage',20,15,0,-1],['luggage',32,15,0,-1],['hedge',25,9,0,-1],['hedge',31,13,0,1],['trash',17,21,0,-1],['hedge',8,9,0,-1]]);
more(2,[['luggage',15,7,0,1],['luggage',27,7,0,1],['luggage',39,7,0,1],['luggage',19,15,0,-1],['luggage',35,15,0,-1],['piano',8,15,0,-1],['hedge',9,7,0,1],['hedge',47,14,0,-1],['board',49,8,0,1]]);
more(3,[['cabin',11,9,1,0],['cabin',11,13,1,0],['cabin',22,8,0,-1],['cabin',38,6,0,1],['hedge',31,17,0,1],['hedge',34,18,0,-1],['hedge',46,4,-1,0],['trash',46,16,0,-1],['luggage',8,7,0,1],['luggage',8,15,0,-1]]);
/* 樓梯放最後，會蓋掉路上的東西 */
D=0;stair(5,11,11,-1);stair(50,11,11,1);
D=1;stair(17,10,12,-1,1);stair(38,10,12,1,1);
D=2;stair(5,11,11,-1);stair(50,11,11,1);
const phoneDefs=[{x:25,y:10,d:0,w:0,f:-1,n:'員工通道'},{x:10,y:6,d:1,w:1,n:'餐廳'},{x:45,y:16,d:1,w:-1,n:'賭場'},{x:10,y:10,d:2,w:1,n:'交誼廳'}].map(p=>({...p,y:p.y+p.d*DH}));
const free=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[I(x,y)]===FLOOR&&portal[I(x,y)]<0&&room[I(x,y)]!==21)free.push([x,y]);
const byRoom=ROOM.map((_,r)=>free.filter(([x,y])=>room[I(x,y)]===r));
const cc=v=>(v+.5)*C,ci=v=>Math.floor(v/C),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
/* 距離：隔層樓就當成多走一段。gap2 給「格子座標」用 */
const far=(ax,az,bx,bz)=>{const p=deckOf(az),q=deckOf(bz);return p===q?Math.hypot(ax-bx,az-bz):Math.hypot(ax-bx,az-bz-(p-q)*OFF)+10*Math.abs(p-q)};
const dist=(a,b)=>far(a.x,a.z,b.x,b.z);
const cross=o=>{const k=portal[I(ci(o.x),ci(o.z))];if(k>=0)o.z+=((k/W|0)-ci(o.z))*C}; // 走到樓梯頂或底：換層，位置不跳
const start0=()=>pick(byRoom[0]);
let G;const CROWD=[0,0,0,1,2,2,2,3,3,4,5,7,7,7,8,12,13,13,14,15,16,16,17,18,19,20,20,20,20];
const body=()=>({ctl:null,a:0,cd:0,dash:0,slow:0,sniff:0,scd:0,bcd:0,ocd:0,bites:0,ep:0,T:null,mv:0,busy:0});
function newGame(mp){
  G={mp:!!mp,t:0,limit:LIMIT,over:null,ev:[],zoms:1,sos:0,caught:0,noise:null,
    p:{...body(),id:PEOPLE,st:'zero',x:cc(6),z:cc(DH+9)},
    spots:spotDefs.map(s=>({...s,X:cc(s.x),Z:cc(s.y),who:null,shake:0,hp:4,flip:-1,by:null})),
    doors:doorDefs.map(d=>({...d,closed:!!d.shut,broken:false,hp:3,bang:0})),
    phones:phoneDefs.map(p=>({...p,used:false,who:null})),n:[]};
  if(mp){const c=pick(byRoom[pick([0,3,7,17,20])]);G.p.x=cc(c[0]);G.p.z=cc(c[1])}
  G.doorAt=new Map(G.doors.map(d=>[I(d.x,d.y),d]));
  for(let i=0;i<PEOPLE;i++){
    let c;do{c=pick(byRoom[pick(CROWD)])}while(far(cc(c[0]),cc(c[1]),G.p.x,G.p.z)<4.8);
    G.n.push({...body(),id:i,x:cc(c[0]),z:cc(c[1]),a:rnd(0,6.28),st:'calm',crew:i%8===7,knows:false,path:null,pi:0,wait:rnd(0,5),stam:rnd(4,7),spot:null,phone:null,dial:0,think:rnd(0,.4),stun:0,down:0,hide:0,cough:0,tgt:null,ox:rnd(-.3,.3),oz:rnd(-.3,.3)});
  }
  return G;
}
const actor=i=>i===PEOPLE?G.p:G.n[i];
const undead=p=>p===G.p||p.st==='zom';
const ev=(k,o,x)=>G.ev.push({k,x:o.x,z:o.z,...x});
function opaque(x,y){const g=grid[I(x,y)];if(g===WALL||g===TALL||g===CLIMB)return true;const d=G.doorAt.get(I(x,y));return !!(d&&d.closed&&!d.glass)}
function solid(x,y){if(grid[I(x,y)]!==FLOOR)return true;const d=G.doorAt.get(I(x,y));return !!(d&&d.closed)}
const nearStair=(o,s)=>{const X=cc(s.x+s.s*2),e=(s.b-s.a)/2*C+2.2,d=deckOf(o.z);return(d===s.d||d===s.d+1)&&Math.abs(o.x-X)<7.5&&Math.abs(o.z-d*OFF-(cc((s.a+s.b)/2)-s.d*OFF))<e};
function los(a,b){if(deckOf(a.z)!==deckOf(b.z))return stairs.some(s=>nearStair(a,s)&&nearStair(b,s));
  const d=dist(a,b),n=Math.ceil(d/.35);for(let i=1;i<n;i++){const t=i/n;if(opaque(ci(a.x+(b.x-a.x)*t),ci(a.z+(b.z-a.z)*t)))return false}return true}
function slide(o,dx,dz,r){ // 圓對格子碰撞，兩軸分開走
  const hit=(x,z)=>{for(const i of[-r,r])for(const j of[-r,r])if(solid(ci(x+i),ci(z+j)))return true;return false};
  if(!hit(o.x+dx,o.z))o.x+=dx;if(!hit(o.x,o.z+dz))o.z+=dz;cross(o);
}
const prev=new Int32Array(W*H),queue=new Int32Array(W*H),DIR=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function route(o,gx,gy,avoid){
  const s=I(ci(o.x),ci(o.z)),g=I(gx,gy),z=undead(o),no=k=>grid[k]!==FLOOR&&(z||grid[k]!==CLIMB);if(s===g)return[[gx,gy]];
  prev.fill(-1);prev[s]=s;let h=0,t=0;queue[t++]=s;
  while(h<t){const c=queue[h++];if(c===g)break;const x=c%W,y=c/W|0;
    for(const[dx,dy]of DIR){const nx=x+dx,ny=y+dy;let k=I(nx,ny);if(no(k))continue;
      if(portal[k]>=0)k=portal[k];if(prev[k]>=0)continue;
      if(dx&&dy&&(no(I(nx,y))||no(I(x,ny))))continue;
      if(avoid&&avoid.some(q=>far(cc(nx),cc(ny),q.x,q.z)<2.6))continue;
      prev[k]=c;queue[t++]=k}}
  if(prev[g]<0)return avoid?route(o,gx,gy):null;
  const p=[];for(let c=g;c!==s;c=prev[c])p.push([c%W,c/W|0]);return p.reverse();
}
const goTo=(n,x,y,avoid)=>{n.path=route(n,x,y,avoid);n.pi=0;return n.path};
function follow(n,dt,sp){ // 回傳是否走完
  if(!n.path||n.pi>=n.path.length)return true;
  const[x,y]=n.path[n.pi],d=G.doorAt.get(I(x,y));
  if(d&&d.closed){
    if(n.st==='zom'){n.mv=0;d.bang-=dt;if(d.bang<=0){d.bang=1.3;hitDoor(d)}return false}
    d.closed=false;ev('door',{x:cc(x),z:cc(y)})}
  if(grid[I(x,y)]===CLIMB||grid[I(ci(n.x),ci(n.z))]===CLIMB)sp=Math.min(sp,1.5); // 翻隔板要時間
  const tight=room[I(x,y)]===2||room[I(x,y)]===6||room[I(x,y)]===21||d,tx=cc(x)+(tight?0:n.ox),tz=cc(y)+(tight?0:n.oz)+(deckOf(n.z)-(y/DH|0))*OFF,dx=tx-n.x,dz=tz-n.z,l=Math.hypot(dx,dz),s=sp*dt;
  if(l>.01)n.a=Math.atan2(dx,dz);
  n.mv=sp;
  if(l<=s+.05){n.x=tx;n.z=tz;n.pi++}else{n.x+=dx/l*s;n.z+=dz/l*s}cross(n);
  return n.pi>=n.path.length;
}
const startle=(o,r,p)=>{for(const m of G.n)if(m.st==='hide'&&m.ctl===null&&far(m.x,m.z,o.x,o.z)<r&&Math.random()<p){m.hide=Math.min(m.hide,rnd(.3,1.4));m.fear={x:o.x,z:o.z,t:G.t+5}}};
function hitDoor(d){const o={x:cc(d.x),z:cc(d.y)};d.hp--;startle(o,6.5,.45);ev('bang',o);if(d.hp<=0){d.closed=false;d.broken=true;ev('smash',o)}}
const alive=n=>n.st==='calm'||n.st==='flee'||n.st==='hide';
function leave(n){if(n.spot){n.spot.who=null;n.x=cc(n.spot.ax);n.z=cc(n.spot.ay);n.spot=null;n.ep++}if(n.phone){n.phone.who=null;n.phone=null}}
function infect(n,by){
  const seen=by===G.p;n.T=G.t;leave(n);n.st='down';n.down=2.6;n.path=null;n.mv=0;ev('bite',n,{by:by?by.ctl:null,v:n.ctl});
  G.noise={x:n.x,z:n.z,t:G.t};if(by)by.bites++;
  for(const m of G.n)if(m!==n&&(m.st==='calm'||m.st==='flee')&&dist(m,n)<15&&los(m,n)){
    const f=Math.sin(m.a)*(n.x-m.x)+Math.cos(m.a)*(n.z-m.z);
    if(f>-.3*dist(m,n)||dist(m,n)<3)scare(m,seen)}
}
function scare(n,player,quiet){
  if(player&&!n.knows){n.knows=true;if(!G.caught){G.caught=1;ev('caught',n)}}
  if(n.ctl!==null||n.st!=='calm')return;
  n.st='flee';n.path=null;n.think=0;
  if(!quiet){ev('scream',n);G.noise={x:n.x,z:n.z,t:G.t};
    for(const m of G.n)if(m!==n&&m.st==='calm'&&dist(m,n)<7)scare(m,n.knows,true)}
  if(Math.random()<(n.crew?.7:.22)){const ph=G.phones.filter(p=>!p.used&&!p.who).sort((a,b)=>far(cc(a.x),cc(a.y),n.x,n.z)-far(cc(b.x),cc(b.y),n.x,n.z))[0];
    if(ph){ph.who=n;n.phone=ph;n.dial=0;ev('caller',n,{n:ph.n})}}
}
function threats(n){const r=n.fear&&n.fear.t>G.t?[n.fear]:[];if((n.knows||(G.mp&&G.caught))&&dist(n,G.p)<13&&los(n,G.p))r.push(G.p);
  for(const z of G.n)if((z.st==='zom'||z.st==='down')&&dist(n,z)<12&&los(n,z))r.push(z);return r}
function chooseRefuge(n,th){
  let best=null,bs=-1e9;
  for(let i=0;i<14;i++){const s=pick(G.spots);if(s.who||s.flip>=0)continue;
    const o={x:s.X,z:s.Z};let sc=-dist(n,o)*1.1+rnd(0,8);for(const q of th)sc+=Math.min(dist(q,o),22)*(1.6/th.length);
    if(sc>bs){bs=sc;best=s}}
  n.goal=best;if(best)goTo(n,best.ax,best.ay,th);
}
function coughAt(n){const s=n.spot;s.shake=.6;ev('cough',{x:s.X,z:s.Z});
  for(const z of G.n)if(z.st==='zom'&&z.ctl===null&&!z.dig&&far(z.x,z.z,s.X,s.Z)<7&&Math.random()<.5){z.dig=s;z.digT=G.t+12;goTo(z,s.ax,s.ay)}}
function human(n,dt){
  n.cd-=dt;n.think-=dt;n.mv=0;
  if(n.st==='hide'){if(n.spot.flip>=0)return;n.hide-=dt;n.cough-=dt;
    if(n.cough<0){n.cough=rnd(5,11);coughAt(n)}
    if(n.hide<0){leave(n);n.st='flee';n.goal=null;n.path=null}return}
  if(n.st==='calm'){
    if(n.think<0){n.think=.3;const t=threats(n);if(t.length){scare(n,t.includes(G.p));return}}
    if(!n.path){n.wait-=dt;if(n.wait<0){const c=pick(byRoom[pick(CROWD)]);goTo(n,c[0],c[1])}}
    else if(follow(n,dt,SPEED.walk)){n.path=null;n.wait=rnd(2,9);n.a=rnd(0,6.28)}
    return}
  // flee
  if(n.think<0){n.think=.35;n.th=threats(n);
    const near=n.th.filter(q=>q.st!=='down').sort((a,b)=>dist(a,n)-dist(b,n))[0];
    if(near&&n.crew&&n.cd<=0&&dist(near,n)<3.4){n.cd=6;n.a=Math.atan2(near.x-n.x,near.z-n.z);ev('spray',n,{a:n.a});
      for(const z of G.n)if(z.st==='zom'&&dist(z,n)<3.8)z.stun=2.4;
      if(near===G.p||near.ctl!==null){near.slow=1.7;ev('sprayed',n,{to:near.ctl})}}
    if(near&&dist(near,n)<4.5&&n.path&&n.pi<n.path.length){const[x,y]=n.path[n.pi];if(far(cc(x),cc(y),near.x,near.z)<dist(n,near)-.3){n.path=null;if(n.phone){n.phone.who=null;n.phone=null}}}
    if(!n.path){if(n.phone)goTo(n,n.phone.x,n.phone.y,n.th);else chooseRefuge(n,n.th)}}
  if(!n.path)return;
  const hot=n.th&&n.th.length;n.stam=hot?Math.max(0,n.stam-dt):Math.min(6,n.stam+dt*.5);
  if(follow(n,dt,n.stam>0?SPEED.run:SPEED.tired)){
    if(n.phone){n.mv=0;n.dial+=dt;if(n.dial>3){const p=n.phone;p.used=true;p.who=null;n.phone=null;n.path=null;G.sos++;G.limit-=SOS_CUT;
        for(const m of G.n)if(alive(m)){m.knows=true;if(m.st==='calm'&&m.ctl===null){m.st='flee';m.path=null}}G.caught=1;ev('sos',n)}return}
    const s=n.goal;n.path=null;
    if(s&&!s.who&&s.flip<0&&!(n.th||[]).some(q=>dist(q,n)<5.5)){s.who=n;n.spot=s;n.st='hide';n.hide=rnd(35,80);n.cough=rnd(3,9);s.hp=4;n.x=s.X;n.z=s.Z;
      if(room[I(s.ax,s.ay)]===2){const d=G.doors.find(d=>Math.abs(d.x-s.ax)<=1&&Math.abs(d.y-s.ay)<=4);
        if(d&&!d.broken&&!d.closed&&!G.n.some(m=>m!==n&&ci(m.x)===d.x&&ci(m.z)===d.y)&&!(ci(G.p.x)===d.x&&Math.abs(cc(d.y)-G.p.z)<1.3)){d.closed=true;d.hp=3;ev('door',{x:cc(d.x),z:cc(d.y)})}}}
  }
}
const wander=n=>{const d=deckOf(n.z);let c;for(let i=0;i<4;i++){c=pick(byRoom[pick(CROWD)]);if((c[1]/DH|0)===d||Math.random()<.25)break}return c};
function zombie(n,dt){
  n.cd-=dt;n.think-=dt;n.mv=0;
  if(n.stun>0){n.stun-=dt;return}
  if(n.order&&G.t>n.order.t)n.order=null;
  if(n.dig&&(G.t>n.digT||!n.dig.who))n.dig=null;
  if(n.think<0){n.think=.3;let b=null,bd=n.order?6:15;
    for(const m of G.n)if(m.st==='calm'||m.st==='flee'){const d=dist(m,n);if(d<bd&&los(n,m)){bd=d;b=m}}
    if(!b&&n.tgt&&n.tgt.st==='hide'&&n.tgt.spot){n.dig=n.tgt.spot;n.digT=G.t+12;goTo(n,n.dig.ax,n.dig.ay)} // 親眼看到人躲進去
    n.tgt=b;
    if(b){n.dig=null;n.hunt=G.t+4;goTo(n,ci(b.x),ci(b.z))}
    else if(!n.dig&&n.order)goTo(n,n.order.x,n.order.y);
    else if(!n.dig&&G.noise&&G.t-G.noise.t<1&&dist(n,G.noise)<22&&Math.random()<.5)goTo(n,ci(G.noise.x),ci(G.noise.z))}
  const t=n.tgt;
  if(t&&(t.st==='calm'||t.st==='flee')){const d=dist(t,n);
    if(d<1.05&&n.cd<=0){n.cd=1.6;n.tgt=null;infect(t,false);return}
    if(d<2&&los(n,t)){n.a=Math.atan2(t.x-n.x,t.z-n.z);n.mv=SPEED.zom;slide(n,Math.sin(n.a)*SPEED.zom*dt,Math.cos(n.a)*SPEED.zom*dt,.2);return}
    follow(n,dt,SPEED.zom);return}
  if(n.dig&&follow(n,dt,SPEED.prowl)){n.a=Math.atan2(n.dig.X-n.x,n.dig.Z-n.z);
    if(n.cd<=0){n.cd=1.4;n.dig.shake=.5;ev('bang',{x:n.dig.X,z:n.dig.Z});if(--n.dig.hp<=0&&n.dig.who){n.dig.hp=4;infect(n.dig.who,false)}}return}
  if(n.order&&!n.dig){follow(n,dt,SPEED.zom);return}
  if(!n.dig&&follow(n,dt,n.hunt>G.t?SPEED.zom:SPEED.prowl)){const c=wander(n);goTo(n,c[0],c[1])}
}
/* ---------- 玩家操作：殭屍與活人 ---------- */
function facing(p){const fx=Math.sin(p.a),fz=Math.cos(p.a),o={r:null,b:9};
  o.test=(x,z,max,cos,v)=>{const d=Math.hypot(x-p.x,z-p.z);if(d<max&&d<o.b&&(fx*(x-p.x)+fz*(z-p.z))/Math.max(d,.01)>cos){o.b=d;o.r=v}};return o}
const reach=(p,s)=>far(s.X,s.Z,p.x,p.z)<2.7&&los(p,{x:cc(s.ax),z:cc(s.ay)});
function aim(p){const f=facing(p);
  if(undead(p)){
    for(const n of G.n)if((n.st==='calm'||n.st==='flee')&&dist(n,p)<2.3&&los(p,n))f.test(n.x,n.z,2.2,.72,{k:'n',o:n});
    if(f.r)return f.r}
  else for(const h of G.phones)if(!h.used)f.test(cc(h.x)+h.w*.7,cc(h.y)+(h.f||0)*.7,2.2,.6,{k:'p',o:h});
  for(const s of G.spots)if(reach(p,s))f.test(s.X,s.Z,2.6,.78,{k:'s',o:s});
  if(!undead(p))for(let k=-1;k<2;k+=2){const x=ci(p.x)+k,y=ci(p.z);if(grid[I(x,y)]===CLIMB)f.test(cc(x),cc(y),2.2,.6,{k:'c',o:{x:x+k,y}})}
  for(const d of G.doors)if(d.closed||(!undead(p)&&!d.broken))f.test(cc(d.x),cc(d.y),2.3,.7,{k:'d',o:d});
  return f.r}
function bite(p){if(p.cd>0||G.over)return;p.cd=.5;const a=aim(p);ev('lunge',p);
  if(!a){if(p.slow<=0){p.dash=POUNCE.time+.1;p.cd=POUNCE.miss}return}
  if(a.k==='n')infect(a.o,p);
  else if(a.k==='d')hitDoor(a.o);
  else{const s=a.o;if(s.flip>=0)return;s.flip=0;s.by=p;p.busy=FLIP.bite;p.cd=FLIP.bite+.15;p.dash=0;ev('flip',{x:s.X,z:s.Z},{s:s.k})}}
const found=(s,p)=>{if(s.who)infect(s.who,p);else ev('empty',{x:s.X,z:s.Z},{to:p.ctl})};
function flips(dt){for(const s of G.spots)if(s.flip>=0){const was=s.flip;s.flip+=dt;
  if(was<FLIP.bite&&s.flip>=FLIP.bite){const p=s.by;s.by=null;if(p&&p.ctl!==null&&undead(p))found(s,p)}
  if(s.flip>=FLIP.end)s.flip=-1}}
function command(p){ // 叫最近幾隻手下去看著的地方守
  if(!undead(p)||p.ocd>0||G.over)return;let x=ci(p.x),y=ci(p.z);
  for(let d=.5;d<20;d+=.4){const a=ci(p.x+Math.sin(p.a)*d),b=ci(p.z+Math.cos(p.a)*d);if(opaque(a,b))break;if(grid[I(a,b)]===FLOOR){x=a;y=b}}
  const o={x:cc(x),z:cc(y)},t=G.n.filter(n=>n.st==='zom'&&n.ctl===null&&dist(n,o)<35).sort((a,b)=>dist(a,o)-dist(b,o)).slice(0,4);
  if(!t.length){ev('nobody',p,{to:p.ctl});return}
  p.ocd=6;for(const n of t){n.order={x,y,t:G.t+15};n.dig=n.tgt=null;n.think=0}ev('order',o,{c:t.length,by:p.ctl})}
function use(n){ // 活人玩家：躲、關門、打電話
  if(n.st==='hide'){if(n.spot.flip>=0)return;leave(n);n.st='calm';return}
  const a=aim(n);if(!a)return;
  if(a.k==='s'){const s=a.o;if(s.flip>=0)return;if(s.who){ev('occ',n,{to:n.ctl});return}
    if(n.phone){n.phone.who=null;n.phone=null}
    s.who=n;n.spot=s;n.st='hide';n.hide=1e9;n.cough=rnd(5,9);s.hp=4;n.x=s.X;n.z=s.Z;n.ep++;ev('in',n)}
  if(a.k==='c'){n.x=cc(a.o.x);n.z=cc(a.o.y);n.ep++;n.slow=.8;ev('climb',n)}
  if(a.k==='d'){const d=a.o,X=cc(d.x),Z=cc(d.y);
    if(!d.closed&&[G.p,...G.n].some(m=>m.st!=='hide'&&Math.max(Math.abs(m.x-X),Math.abs(m.z-Z))<C/2+.3)){ev('jam',n,{to:n.ctl});return}
    d.closed=!d.closed;ev('door',{x:X,z:Z})}
  if(a.k==='p'&&!a.o.who){a.o.who=n;n.phone=a.o;n.dial=0;ev('caller',n,{n:a.o.n})}}
function skill(p){if(p.scd>0||G.over||p.st==='down')return;
  if(undead(p)){p.scd=8;p.sniff=3;ev('sniff',p);return}
  if(p.st==='hide'){if(p.bcd>0)return;p.bcd=10;p.cough=Math.max(p.cough,7);ev('breath',p,{to:p.ctl});return}
  p.scd=20;ev('spray',p,{a:p.a});
  const inFront=q=>dist(p,q)<4&&(Math.sin(p.a)*(q.x-p.x)+Math.cos(p.a)*(q.z-p.z))>.5*dist(p,q);
  for(const q of[G.p,...G.n])if(undead(q)&&inFront(q)){if(q.ctl!==null){q.slow=1.8;ev('sprayed',q,{to:q.ctl})}else q.stun=3}}
function moveLocal(p,dt,mx,mz,run,L){ // 每個人只算自己的位置
  const m=Math.hypot(mx,mz)>.05;p.mv=0;L.dash-=dt;
  if(p.st==='down'||p.st==='hide'||p.busy>0){L.stam=Math.min(6,L.stam+dt*.6);return}
  let sp;if(undead(p))sp=p===G.p&&G.mp&&!G.caught&&!run?2:SPEED.player;
  else{sp=run&&L.stam>0?SPEED.run:run?2.9:2;L.stam=run&&m?Math.max(0,L.stam-dt):Math.min(6,L.stam+dt*.6)}
  if(p.slow>0)sp*=.35;if(m)p.mv=sp;slide(p,mx*sp*dt,mz*sp*dt,.3);
  if(L.dash>0)slide(p,Math.sin(p.a)*POUNCE.speed*dt,Math.cos(p.a)*POUNCE.speed*dt,.3)}
const left=()=>G.n.reduce((k,n)=>k+(alive(n)?1:0),0);
function player(p,dt){
  p.cd-=dt;p.scd-=dt;p.bcd-=dt;p.ocd-=dt;p.sniff-=dt;p.slow-=dt;p.busy-=dt;
  if(p.dash>0&&undead(p)){p.dash-=dt;const a=aim(p);if(a&&a.k==='n'){p.dash=0;p.cd=.5;infect(a.o,p)}}
  if(p.st==='hide'){p.cough-=dt;if(p.cough<0){p.cough=rnd(6,12);coughAt(p)}}
  if(p.phone){const h=p.phone;if(Math.hypot(p.x-cc(h.x),p.z-cc(h.y))>1.9){h.who=null;p.phone=null;return}
    p.dial+=dt;if(p.dial>3){h.used=true;h.who=null;p.phone=null;G.sos++;G.limit-=SOS_CUT;G.caught=1;
      for(const m of G.n)if(alive(m)){m.knows=true;if(m.st==='calm'&&m.ctl===null){m.st='flee';m.path=null}}ev('sos',p)}}}
function release(i){const p=actor(i);p.ctl=null;
  if(p===G.p){if(!p.bites){const v=G.n.filter(alive);if(v.length)infect(pick(v),p)}p.x=p.z=-40;return}
  p.path=null;p.goal=null;p.think=0;if(p.st==='hide')p.hide=20;else if(alive(p))p.st=G.caught?'flee':'calm'}
function step(dt){
  if(G.over)return;
  G.t+=dt;if(G.p.ctl!==null)player(G.p,dt);
  let z=1;
  for(const n of G.n){
    if(n.st==='down'){n.down-=dt;if(n.down<0){n.st='zom';n.think=0;n.cd=.6;n.scd=n.slow=n.sniff=0;n.path=null;ev('rise',n,{v:n.ctl})}}
    else if(n.ctl!==null)player(n,dt);
    else if(n.st==='zom')zombie(n,dt);else human(n,dt);
    if(!alive(n))z++}
  flips(dt);for(const s of G.spots)s.shake=Math.max(0,s.shake-dt);
  z=1;for(const n of G.n)if(!alive(n))z++; // 翻開那一刻咬到的也要算進來
  G.zoms=z;const l=PEOPLE+1-z;
  if(!l){G.over='win';ev('win',G.p)}else if(G.t>=G.limit){G.over='lose';ev('lose',G.p)}
}
