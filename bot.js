const s=require('fs').readFileSync(__dirname+'/sim.js','utf8');
const run=new Function(s+`
for(const s of spotDefs)if(grid[I(s.ax,s.ay)]!==0)throw 'bad spot '+JSON.stringify(s);
for(const p of phoneDefs)if(grid[I(p.x,p.y)]!==0)throw 'bad phone';
newGame();for(const x of Object.keys(byRoom))if(!byRoom[x].length&&x!=='21')throw 'empty room '+ROOM[x];for(const[x,y]of free)if(!route(G.p,x,y))throw 'no route '+x+','+y;
function play(skill){newGame();G.p.ctl=0;const L={dash:0,stam:6};const d=1/30;let path=null,pi=0,th=0,tg=null;
 const bb=()=>{if(G.p.cd<=0&&!aim(G.p))L.dash=POUNCE.time;bite(G.p)};while(!G.over){let mx=0,mz=0;const p=G.p;
  if(skill>0){th-=d;
   if(th<0){th=.4/skill;tg=null;let b=1e9;const smell=left()<=8?999:18;
    for(const n of G.n)if(alive(n)){const q=dist(n,p);if(q<b&&(n.st!=='hide'||q<smell)&&(q<smell||los(p,n))){b=q;tg=n}}
    const g=tg?(tg.spot?[tg.spot.ax,tg.spot.ay]:[ci(tg.x),ci(tg.z)]):pick(free);
    if(tg||!path||pi>=path.length){path=route(p,g[0],g[1]);pi=0}}
   if(path&&pi<path.length){const dr=G.doorAt.get(I(path[pi][0],path[pi][1])),dx=cc(path[pi][0])-p.x,dz=cc(path[pi][1])+(deckOf(p.z)-(path[pi][1]/DH|0))*OFF-p.z,l=Math.hypot(dx,dz);
     if(l<.25)pi++;else{mx=dx/l;mz=dz/l;p.a=Math.atan2(dx,dz)}if(dr&&dr.closed)bb()}
   if(tg&&dist(p,tg)<(tg.st==='hide'?2.2:3.2)&&(tg.st==='hide'||los(p,tg))){p.a=Math.atan2(tg.x-p.x,tg.z-p.z);bb()}}
  else if(G.t>1&&!p.bites){infect(G.n[0],G.p)}
  moveLocal(p,d,mx,mz,1,L);step(d);const hh=G.n.filter(n=>n.st==='hide').length;G.mh=Math.max(G.mh||0,hh)}
 return [G.over,+G.t.toFixed(0),left(),p=G.p.bites,G.sos,G.mh]}
var p;console.log('spots',spotDefs.length);return play`)();
for(const k of[0,.4,1]){const r=[];for(let i=0;i<25;i++)r.push(run(k));
console.log('maxhide',(r.reduce((a,x)=>a+x[5],0)/25).toFixed(1),'skill',k,'win',r.filter(x=>x[0]==='win').length+'/25','times',r.filter(x=>x[0]==='win').map(x=>x[1]).sort((a,b)=>a-b).join(),'| left',r.map(x=>x[2]).join(),'| bites',(r.reduce((a,x)=>a+x[3],0)/25).toFixed(0),'sos',(r.reduce((a,x)=>a+x[4],0)/25).toFixed(1))}
