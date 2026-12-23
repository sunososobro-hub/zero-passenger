/* ---------- 模擬：不碰畫面，單位公尺 ---------- */
const W=60,H=25,C=1.6,PEOPLE=50,LIMIT=300,SOS_CUT=40;
/* 殭屍一律比逃跑的人慢；玩家靠撲咬補最後一段 */
const SPEED={player:3.3,run:4.1,tired:3.45,walk:1.3,zom:2.75,prowl:1.8},POUNCE={speed:8,time:.2,miss:1.5};
const FLOOR=0,WALL=1,LOW=2,TALL=3,CLIMB=4; // CLIMB：陽台隔板，活人翻得過、殭屍不行
const ROOM=['自助餐廳','走廊','客房','賭場','廚房','劇院','陽台'];
const grid=new Uint8Array(W*H).fill(WALL),room=new Int8Array(W*H).fill(-1),props=[],spotDefs=[],doorDefs=[];
const I=(x,y)=>y*W+x;
const carve=(a,b,c,d,r)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){grid[I(x,y)]=FLOOR;room[I(x,y)]=r}};
const put=(k,x,y,tall)=>{grid[I(x,y)]=tall?TALL:LOW;props.push({k,x,y})};
const spot=(k,x,y,ax,ay,tall)=>{grid[I(x,y)]=tall?TALL:LOW;spotDefs.push({k,x,y,ax,ay})};
carve(1,1,17,23,0);carve(18,7,42,8,1);carve(18,16,42,17,1);carve(30,9,31,15,1);
carve(19,10,28,14,3);carve(33,10,41,14,4);carve(43,1,58,23,5);
carve(23,9,24,9,3);carve(23,15,24,15,3);carve(37,9,37,9,4);carve(37,15,37,15,4);
for(let i=0;i<6;i++){const x=19+4*i;
  carve(x,3,x+2,5,2);carve(x,19,x+2,21,2);carve(x+1,6,x+1,6,2);carve(x+1,18,x+1,18,2);
  doorDefs.push({x:x+1,y:6},{x:x+1,y:18});
  put('pillow',x,3);spot('bed',x,4,x+1,4);spot('closet',x+2,3,x+2,4,1);spot('shower',x+2,5,x+1,5,1);
  put('pillow',x,21);spot('bed',x,20,x+1,20);spot('closet',x+2,21,x+2,20,1);spot('shower',x+2,19,x+1,19,1);}
for(const y of[1,23]){carve(19,y,41,y,6);
  for(let i=0;i<6;i++){const x=20+4*i,w=y===1?2:22;carve(x,w,x,w,6);doorDefs.push({x,y:w,glass:1,shut:1});
    if(i<5){grid[I(x+2,y)]=CLIMB;props.push({k:'divider',x:x+2,y})}}}
for(let x=5;x<=13;x++){if(x===6||x===12){spot('buffet',x,4,x,5);spot('buffet',x,20,x,19)}else{put('buffet',x,4);put('buffet',x,20)}}
for(const x of[5,13])for(const y of[7,8,9,15,16,17])put('screen',x,y,1);
for(const y of[6,7,17,18])put('screen',9,y,1);
for(const y of[2,22])for(const x of[2,16])spot('locker',x,y,x,y<12?3:21,1);
for(const x of[20,27,34,40]){spot('locker',x,9,x,8,1);spot('locker',x,15,x,16,1)}
for(const x of[3,7,11,15])for(const y of[9,15])spot('table',x,y,x,y+(y<12?1:-1));
for(const x of[5,13])put('plant',x,12,1);
for(const x of[19,20,21,26,27,28])for(const y of[10,14])put('slot',x,y,1);
spot('roulette',21,12,22,12);spot('roulette',26,12,25,12);
for(const x of[34,35,36,38,39,40])if(x===35||x===39)spot('counter',x,12,x,13);else put('counter',x,12);
spot('cupboard',33,10,34,10,1);spot('cupboard',41,10,40,10,1);spot('cupboard',33,14,34,14,1);spot('cupboard',41,14,40,14,1);
for(const x of[46,48,50,52])for(let y=3;y<=21;y++)if(y<=10||y>=14){if(y===5||y===9||y===15||y===19)spot('seat',x,y,x+1,y);else put('seat',x,y)}
for(const y of[4,5,6,7,17,18,19,20])put('screen',44,y,1);
for(const y of[6,7,8,16,17,18])put('flat',54,y,1);
for(const x of[48,54])for(const y of[1,23])spot('rack',x,y,x+1,y,1);
spot('curtain',58,4,57,4,1);spot('curtain',58,20,57,20,1);spot('curtain',58,9,57,9,1);spot('curtain',58,15,57,15,1);
spot('crate',44,1,45,1);spot('crate',44,23,45,23);spot('laundry',31,12,30,12);
const phoneDefs=[{x:17,y:12,w:1,n:'餐廳'},{x:43,y:12,w:-1,n:'劇院'},{x:30,y:14,w:-1,n:'中央走廊'}];
const free=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[I(x,y)]===FLOOR)free.push([x,y]);
const byRoom=ROOM.map((_,r)=>free.filter(([x,y])=>room[I(x,y)]===r));
const cc=v=>(v+.5)*C,ci=v=>Math.floor(v/C),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let G;
const body=()=>({ctl:null,a:0,cd:0,dash:0,slow:0,sniff:0,scd:0,bcd:0,ocd:0,bites:0,ep:0,T:null,mv:0});
function newGame(mp){
  G={mp:!!mp,t:0,limit:LIMIT,over:null,ev:[],zoms:1,sos:0,caught:0,noise:null,
    p:{...body(),id:PEOPLE,st:'zero',x:cc(9),z:cc(12)},
    spots:spotDefs.map(s=>({...s,X:cc(s.x),Z:cc(s.y),who:null,shake:0,hp:4})),
    doors:doorDefs.map(d=>({...d,closed:!!d.shut,broken:false,hp:3,bang:0})),
    phones:phoneDefs.map(p=>({...p,used:false,who:null})),n:[]};
  if(mp){const c=pick(byRoom[pick([0,1,3,5])]);G.p.x=cc(c[0]);G.p.z=cc(c[1])}
  G.doorAt=new Map(G.doors.map(d=>[I(d.x,d.y),d]));
  for(let i=0;i<PEOPLE;i++){
    let c;do{c=pick(byRoom[pick([0,0,0,1,2,2,3,3,4,5,5])])}while(Math.hypot(cc(c[0])-G.p.x,cc(c[1])-G.p.z)<4.8);
    G.n.push({...body(),id:i,x:cc(c[0]),z:cc(c[1]),a:rnd(0,6.28),st:'calm',crew:i%8===7,knows:false,path:null,pi:0,wait:rnd(0,5),stam:rnd(4,7),spot:null,phone:null,dial:0,think:rnd(0,.4),stun:0,down:0,hide:0,cough:0,tgt:null,ox:rnd(-.3,.3),oz:rnd(-.3,.3)});
  }
  return G;
}
const actor=i=>i===PEOPLE?G.p:G.n[i];
const undead=p=>p===G.p||p.st==='zom';
const ev=(k,o,x)=>G.ev.push({k,x:o.x,z:o.z,...x});
function opaque(x,y){const g=grid[I(x,y)];if(g===WALL||g===TALL||g===CLIMB)return true;const d=G.doorAt.get(I(x,y));return !!(d&&d.closed&&!d.glass)}
function solid(x,y){if(grid[I(x,y)]!==FLOOR)return true;const d=G.doorAt.get(I(x,y));return !!(d&&d.closed)}
function los(a,b){const d=dist(a,b),n=Math.ceil(d/.35);for(let i=1;i<n;i++){const t=i/n;if(opaque(ci(a.x+(b.x-a.x)*t),ci(a.z+(b.z-a.z)*t)))return false}return true}
function slide(o,dx,dz,r){ // 圓對格子碰撞，兩軸分開走
  const hit=(x,z)=>{for(const i of[-r,r])for(const j of[-r,r])if(solid(ci(x+i),ci(z+j)))return true;return false};
  if(!hit(o.x+dx,o.z))o.x+=dx;if(!hit(o.x,o.z+dz))o.z+=dz;
}
const prev=new Int32Array(W*H),queue=new Int32Array(W*H),DIR=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function route(o,gx,gy,avoid){
  const s=I(ci(o.x),ci(o.z)),g=I(gx,gy),z=undead(o),no=k=>grid[k]!==FLOOR&&(z||grid[k]!==CLIMB);if(s===g)return[[gx,gy]];
  prev.fill(-1);prev[s]=s;let h=0,t=0;queue[t++]=s;
  while(h<t){const c=queue[h++];if(c===g)break;const x=c%W,y=c/W|0;
    for(const[dx,dy]of DIR){const nx=x+dx,ny=y+dy,k=I(nx,ny);
      if(no(k)||prev[k]>=0)continue;
      if(dx&&dy&&(no(I(nx,y))||no(I(x,ny))))continue;
      if(avoid&&avoid.some(q=>Math.hypot(cc(nx)-q.x,cc(ny)-q.z)<2.6))continue;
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
  const tight=room[I(x,y)]===2||room[I(x,y)]===6||d,tx=cc(x)+(tight?0:n.ox),tz=cc(y)+(tight?0:n.oz),dx=tx-n.x,dz=tz-n.z,l=Math.hypot(dx,dz),s=sp*dt;
  if(l>.01)n.a=Math.atan2(dx,dz);
  n.mv=sp;
  if(l<=s+.05){n.x=tx;n.z=tz;n.pi++}else{n.x+=dx/l*s;n.z+=dz/l*s}
  return n.pi>=n.path.length;
}
const startle=(o,r,p)=>{for(const m of G.n)if(m.st==='hide'&&m.ctl===null&&Math.hypot(m.x-o.x,m.z-o.z)<r&&Math.random()<p){m.hide=Math.min(m.hide,rnd(.3,1.4));m.fear={x:o.x,z:o.z,t:G.t+5}}};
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
  if(Math.random()<(n.crew?.7:.22)){const ph=G.phones.filter(p=>!p.used&&!p.who).sort((a,b)=>Math.hypot(cc(a.x)-n.x,cc(a.y)-n.z)-Math.hypot(cc(b.x)-n.x,cc(b.y)-n.z))[0];
    if(ph){ph.who=n;n.phone=ph;n.dial=0;ev('caller',n,{n:ph.n})}}
}
function threats(n){const r=n.fear&&n.fear.t>G.t?[n.fear]:[];if((n.knows||(G.mp&&G.caught))&&dist(n,G.p)<13&&los(n,G.p))r.push(G.p);
  for(const z of G.n)if((z.st==='zom'||z.st==='down')&&dist(n,z)<12&&los(n,z))r.push(z);return r}
function chooseRefuge(n,th){
  let best=null,bs=-1e9;
  for(let i=0;i<14;i++){const s=pick(G.spots);if(s.who)continue;
    const o={x:s.X,z:s.Z};let sc=-dist(n,o)*1.1+rnd(0,8);for(const q of th)sc+=Math.min(dist(q,o),22)*(1.6/th.length);
    if(sc>bs){bs=sc;best=s}}
  n.goal=best;if(best)goTo(n,best.ax,best.ay,th);
}
function coughAt(n){const s=n.spot;s.shake=.6;ev('cough',{x:s.X,z:s.Z});
  for(const z of G.n)if(z.st==='zom'&&z.ctl===null&&!z.dig&&Math.hypot(z.x-s.X,z.z-s.Z)<7&&Math.random()<.5){z.dig=s;z.digT=G.t+12;goTo(z,s.ax,s.ay)}}
function human(n,dt){
  n.cd-=dt;n.think-=dt;n.mv=0;
  if(n.st==='hide'){n.hide-=dt;n.cough-=dt;
    if(n.cough<0){n.cough=rnd(5,11);coughAt(n)}
    if(n.hide<0){leave(n);n.st='flee';n.goal=null;n.path=null}return}
  if(n.st==='calm'){
    if(n.think<0){n.think=.3;const t=threats(n);if(t.length){scare(n,t.includes(G.p));return}}
    if(!n.path){n.wait-=dt;if(n.wait<0){const c=pick(byRoom[pick([0,0,1,2,2,2,3,4,5])]);goTo(n,c[0],c[1])}}
    else if(follow(n,dt,SPEED.walk)){n.path=null;n.wait=rnd(2,9);n.a=rnd(0,6.28)}
    return}
  // flee
  if(n.think<0){n.think=.35;n.th=threats(n);
    const near=n.th.filter(q=>q.st!=='down').sort((a,b)=>dist(a,n)-dist(b,n))[0];
    if(near&&n.crew&&n.cd<=0&&dist(near,n)<3.4){n.cd=6;n.a=Math.atan2(near.x-n.x,near.z-n.z);ev('spray',n,{a:n.a});
      for(const z of G.n)if(z.st==='zom'&&dist(z,n)<3.8)z.stun=2.4;
      if(near===G.p||near.ctl!==null){near.slow=1.7;ev('sprayed',n,{to:near.ctl})}}
    if(near&&dist(near,n)<4.5&&n.path&&n.pi<n.path.length){const[x,y]=n.path[n.pi];if(Math.hypot(cc(x)-near.x,cc(y)-near.z)<dist(n,near)-.3){n.path=null;if(n.phone){n.phone.who=null;n.phone=null}}}
    if(!n.path){if(n.phone)goTo(n,n.phone.x,n.phone.y,n.th);else chooseRefuge(n,n.th)}}
  if(!n.path)return;
  const hot=n.th&&n.th.length;n.stam=hot?Math.max(0,n.stam-dt):Math.min(6,n.stam+dt*.5);
  if(follow(n,dt,n.stam>0?SPEED.run:SPEED.tired)){
    if(n.phone){n.mv=0;n.dial+=dt;if(n.dial>3){const p=n.phone;p.used=true;p.who=null;n.phone=null;n.path=null;G.sos++;G.limit-=SOS_CUT;
        for(const m of G.n)if(alive(m)){m.knows=true;if(m.st==='calm'&&m.ctl===null){m.st='flee';m.path=null}}G.caught=1;ev('sos',n)}return}
    const s=n.goal;n.path=null;
    if(s&&!s.who&&!(n.th||[]).some(q=>dist(q,n)<5.5)){s.who=n;n.spot=s;n.st='hide';n.hide=rnd(35,80);n.cough=rnd(3,9);s.hp=4;n.x=s.X;n.z=s.Z;
      if(room[I(s.ax,s.ay)]===2){const d=G.doors.find(d=>Math.abs(d.x-s.ax)<=1&&Math.abs(d.y-s.ay)<=4);
        if(d&&!d.broken&&!d.closed&&!G.n.some(m=>m!==n&&ci(m.x)===d.x&&ci(m.z)===d.y)&&!(ci(G.p.x)===d.x&&Math.abs(cc(d.y)-G.p.z)<1.3)){d.closed=true;d.hp=3;ev('door',{x:cc(d.x),z:cc(d.y)})}}}
  }
}
function zombie(n,dt){
  n.cd-=dt;n.think-=dt;n.mv=0;
  if(n.stun>0){n.stun-=dt;return}
  if(n.order&&G.t>n.order.t)n.order=null;
  if(n.dig&&(G.t>n.digT||!n.dig.who))n.dig=null;
  if(n.think<0){n.think=.3;let b=null,bd=n.order?6:15;
    for(const m of G.n)if(m.st==='calm'||m.st==='flee'){const d=dist(m,n);if(d<bd&&los(n,m)){bd=d;b=m}}
    if(!b&&n.tgt&&n.tgt.st==='hide'&&n.tgt.spot){n.dig=n.tgt.spot;n.digT=G.t+12;goTo(n,n.dig.ax,n.dig.ay)} // 親眼看到人躲進去
    n.tgt=b;
    if(b){n.dig=null;goTo(n,ci(b.x),ci(b.z))}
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
  if(!n.dig&&follow(n,dt,SPEED.prowl)){const c=pick(byRoom[pick([0,1,2,2,3,4,5])]);goTo(n,c[0],c[1])}
}
/* ---------- 玩家操作：殭屍與活人 ---------- */
function facing(p){const fx=Math.sin(p.a),fz=Math.cos(p.a),o={r:null,b:9};
  o.test=(x,z,max,cos,v)=>{const d=Math.hypot(x-p.x,z-p.z);if(d<max&&d<o.b&&(fx*(x-p.x)+fz*(z-p.z))/Math.max(d,.01)>cos){o.b=d;o.r=v}};return o}
const reach=(p,s)=>Math.hypot(s.X-p.x,s.Z-p.z)<2.7&&los(p,{x:cc(s.ax),z:cc(s.ay)});
function aim(p){const f=facing(p);
  if(undead(p)){
    for(const n of G.n)if((n.st==='calm'||n.st==='flee')&&dist(n,p)<2.3&&los(p,n))f.test(n.x,n.z,2.2,.72,{k:'n',o:n});
    if(f.r)return f.r}
  else for(const h of G.phones)if(!h.used)f.test(cc(h.x)+h.w*.7,cc(h.y),2.2,.6,{k:'p',o:h});
  for(const s of G.spots)if(reach(p,s))f.test(s.X,s.Z,2.6,.78,{k:'s',o:s});
  if(!undead(p))for(let k=-1;k<2;k+=2){const x=ci(p.x)+k,y=ci(p.z);if(grid[I(x,y)]===CLIMB)f.test(cc(x),cc(y),2.2,.6,{k:'c',o:{x:x+k,y}})}
  for(const d of G.doors)if(d.closed||(!undead(p)&&!d.broken))f.test(cc(d.x),cc(d.y),2.3,.7,{k:'d',o:d});
  return f.r}
function bite(p){if(p.cd>0||G.over)return;p.cd=.5;const a=aim(p);ev('lunge',p);
  if(!a){if(p.slow<=0){p.dash=POUNCE.time+.1;p.cd=POUNCE.miss}return}
  if(a.k==='n')infect(a.o,p);
  else if(a.k==='d')hitDoor(a.o);
  else{const s=a.o;s.shake=.5;if(s.who)infect(s.who,p);else ev('empty',{x:s.X,z:s.Z},{to:p.ctl})}}
function command(p){ // 叫最近幾隻手下去看著的地方守
  if(!undead(p)||p.ocd>0||G.over)return;let x=ci(p.x),y=ci(p.z);
  for(let d=.5;d<20;d+=.4){const a=ci(p.x+Math.sin(p.a)*d),b=ci(p.z+Math.cos(p.a)*d);if(opaque(a,b))break;if(grid[I(a,b)]===FLOOR){x=a;y=b}}
  const o={x:cc(x),z:cc(y)},t=G.n.filter(n=>n.st==='zom'&&n.ctl===null&&dist(n,o)<35).sort((a,b)=>dist(a,o)-dist(b,o)).slice(0,4);
  if(!t.length){ev('nobody',p,{to:p.ctl});return}
  p.ocd=6;for(const n of t){n.order={x,y,t:G.t+15};n.dig=n.tgt=null;n.think=0}ev('order',o,{c:t.length,by:p.ctl})}
function use(n){ // 活人玩家：躲、關門、打電話
  if(n.st==='hide'){leave(n);n.st='calm';return}
  const a=aim(n);if(!a)return;
  if(a.k==='s'){const s=a.o;if(s.who){ev('occ',n,{to:n.ctl});return}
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
  if(p.st==='down'||p.st==='hide'){L.stam=Math.min(6,L.stam+dt*.6);return}
  let sp;if(undead(p))sp=p===G.p&&G.mp&&!G.caught&&!run?2:SPEED.player;
  else{sp=run&&L.stam>0?SPEED.run:run?2.9:2;L.stam=run&&m?Math.max(0,L.stam-dt):Math.min(6,L.stam+dt*.6)}
  if(p.slow>0)sp*=.35;if(m)p.mv=sp;slide(p,mx*sp*dt,mz*sp*dt,.3);
  if(L.dash>0)slide(p,Math.sin(p.a)*POUNCE.speed*dt,Math.cos(p.a)*POUNCE.speed*dt,.3)}
const left=()=>G.n.reduce((k,n)=>k+(alive(n)?1:0),0);
function player(p,dt){
  p.cd-=dt;p.scd-=dt;p.bcd-=dt;p.ocd-=dt;p.sniff-=dt;p.slow-=dt;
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
  for(const s of G.spots)s.shake=Math.max(0,s.shake-dt);
  G.zoms=z;const l=PEOPLE+1-z;
  if(!l){G.over='win';ev('win',G.p)}else if(G.t>=G.limit){G.over='lose';ev('lose',G.p)}
}
