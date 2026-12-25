import {fileURLToPath as _f} from 'node:url';const HOME=process.env.REPOS||_f(new URL('../..',import.meta.url)).replace(/\/$/,''),THREE_DIR=(process.env.THREE_DIR||HOME+'/three-r128/node_modules/three')+'/',PW=process.env.PLAYWRIGHT||'playwright';
// people in the game: node ppl.mjs out  -> line-up, bitten, zombies, first person
import fs from 'node:fs';let s=fs.readFileSync(HOME+'/zero-passenger/tools/play.mjs','utf8');s=s.slice(0,s.indexOf('let i=0;for(const v of views)'));
s=s.replace(/^import \{fileURLToPath[^\n]*\n/,m=>m);s+=`
const shot=async n=>{await p.screenshot({path:out+'_'+n+'.jpg',type:'jpeg',quality:88})};
const r=await p.evaluate(()=>{T3.start();const g=G.p;const x0=g.x,z0=g.z;window.pin=()=>{G.n.forEach((n,i)=>{n.x=g.x+Math.sin(T3.yaw)*(2.6+(i>>3)*1.5)+Math.cos(T3.yaw)*((i%8)-3.5)*.75;n.z=g.z+Math.cos(T3.yaw)*(2.6+(i>>3)*1.5)-Math.sin(T3.yaw)*((i%8)-3.5)*.75;n.a=T3.yaw+Math.PI;if(i>=8)n.x=9999;n.mv=0})};window.go=(k,f)=>{for(let i=0;i<k;i++){f&&f(i);window.now=(window.now||performance.now())+33;T3.frame(now)}};const st=window.step;window.step=()=>{};
 return [x0/1.6,z0/1.6]});console.log(r);
await p.evaluate(()=>{T3.yaw=Math.PI/2;T3.pit=-.12;go(12,()=>pin())});await shot('people');
await p.evaluate(()=>{go(20,()=>{pin();G.n.forEach((n,i)=>n.mv=i%2?1.3:3.3)})});await shot('move');
for(const t of [2.2,1.3,.45]){await p.evaluate(t=>{go(8,()=>{pin();G.n.forEach((n,i)=>{if(i<8){n.st='down';n.down=t}})})},t);await shot('down'+t)}
await p.evaluate(()=>{go(20,i=>{pin();G.n.forEach((n,i)=>{if(i<8){n.st='zom';n.mv=i%2?2.75:0}})})});await shot('zom');
await p.evaluate(()=>{go(12,i=>{pin();G.n.forEach((n,i)=>{if(i<8){n.x+=Math.sin(T3.yaw)*8;n.a=T3.yaw}})})});await shot('back');
console.log(await p.evaluate(()=>{const a=performance.now();go(20,()=>pin());return [T3.R.info.render.calls,T3.R.info.render.triangles,(performance.now()-a)/20]}));
await b.close();srv.close();`;fs.writeFileSync(HOME+'/zero-passenger/tools/_ppl.mjs',s);await import(HOME+'/zero-passenger/tools/_ppl.mjs');
