// 翻躲藏點的連續畫面：node tools/flip.mjs tools/out/f 960x540 closet:1:.1,.35,.6 table:0:.6 ...（種類:有沒有人:第幾秒,…；人的長相可加 :編號）
import {fileURLToPath as _f} from 'node:url';import fs from 'node:fs';
const HOME=process.env.REPOS||_f(new URL('../..',import.meta.url)).replace(/\/$/,'');let s=fs.readFileSync(HOME+'/zero-passenger/tools/play.mjs','utf8');s=s.slice(0,s.indexOf('let i=0;for(const v of views)'));
s+=`
await p.waitForFunction('window.flipReady',null,{timeout:120000}).catch(()=>console.log('翻開用的模型沒載完'));
await p.evaluate(()=>{T3.start();window.now=performance.now();const real=T3.R.render.bind(T3.R);T3.R.render=(...a)=>{if(window.shoot)real(...a)};window.fr=k=>{for(let i=0;i<k;i++){window.shoot=i===k-1;now+=1000/60;T3.frame(now)}}});
for(const v of views){const[k,who,ts,id='2',nth='0']=v.split(':');
 await p.evaluate(({k,who,id,nth})=>{G.over=null;G.limit=9999;for(const n of G.n){n.st='calm';n.x=n.z=-50;n.ctl=99;n.mv=0;n.spot=null;n.down=0;n.phone=null}const l=G.spots.filter(s=>s.k===k);const s=l[+nth];for(const q of G.spots){q.who=null;q.flip=-1}
  if(+who){const n=G.n[+id];n.st='hide';n.spot=s;s.who=n;n.x=s.X;n.z=s.Z;n.hide=99;n.cough=99}
  G.p.x=(s.ax+.5)*1.6;G.p.z=(s.ay+.5)*1.6;G.p.cd=G.p.busy=0;T3.yaw=Math.atan2(s.X-G.p.x,s.Z-G.p.z);T3.pit=-.25;for(const d of G.doors)d.closed=true;fr(40)},{k,who,id,nth});
 let done=0,i=0;for(const t of ts.split(',').map(Number)){await p.evaluate(({n,first})=>{if(first)dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));fr(n)},{n:Math.round(t*60)-done,first:!i&&t>0});done=Math.round(t*60);
  await p.screenshot({path:out+'_'+k+who+(id!=='2'?'_'+id:'')+'_'+(i++)+'.jpg',type:'jpeg',quality:88})}
 console.log(v,await p.evaluate(()=>[document.getElementById('tip').textContent,document.getElementById('msg').textContent,G.p.bites,T3.R.info.render.calls].join('|')));await p.evaluate(()=>fr(120))}
await b.close();srv.close();`;fs.writeFileSync(HOME+'/zero-passenger/tools/_flip.mjs',s);await import(HOME+'/zero-passenger/tools/_flip.mjs');
