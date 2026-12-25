// 排行榜：先跑 docs/next.md 裡 http.server 和 wrangler dev 那行，再 node tools/board.mjs [截圖路徑開頭]。約 2 分鐘（成績要真的過那麼久才收）
import {fileURLToPath as _f} from 'node:url';import fs from 'node:fs';import {createRequire} from 'node:module';
const HOME=process.env.REPOS||_f(new URL('../..',import.meta.url)).replace(/\/$/,''),NM=(process.env.THREE_DIR||HOME+'/three-r128/node_modules/three')+'/',B='http://127.0.0.1:8790',out=process.argv[2]||HOME+'/zero-passenger/tools/out/board';
const post=async(p,b,h={})=>{const r=await fetch(B+'/api/'+p,{method:'POST',body:typeof b==='string'?b:JSON.stringify(b),headers:{'cf-connecting-ip':'t'+Math.random(),...h}});return[r.status,await r.json()]};
let bad=0;const ok=(n,v)=>{console.log(v?'過':'沒過',n);if(!v)bad++};const P=n=>String(n).padStart(32,'0');
const ids=[];for(let i=0;i<6;i++)ids.push((await post('run',{}))[1].id);const s=(i,o)=>({id:ids[i],pid:P(i),name:'甲'+i,ms:95000,bites:20,...o});
ok('剛開局就交，不收',(await post('score',s(0)))[0]===409);ok('快過下限，不收',(await post('score',s(0,{ms:5000})))[0]===400);ok('假號碼，不收',(await post('score',s(0,{id:'x'})))[0]===409);
ok('壞掉的內容，不收',(await post('score','{'))[0]===400);ok('別的網站來的，不收',(await post('run',{},{origin:'https://evil.example'}))[0]===403);
const pw=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright');const b=await pw.chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const mk=async(w,h,off)=>{const p=await(await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
 await p.route(/jovenven|fonts\.g/,r=>r.abort());await p.route(/three\.min\.js/,r=>r.fulfill({body:fs.readFileSync(NM+'build/three.min.js'),contentType:'text/javascript'}));await p.route(/GLTFLoader/,r=>r.abort());
 await p.route(/game\.js/,r=>r.fulfill({body:fs.readFileSync(HOME+'/zero-passenger/game.js','utf8').replace('R.render(sea?S2:S,cam)','0').replace("let mode='menu'","window.T3=1;let mode='menu'"),contentType:'text/javascript'}));
 await p.route(/raw\.githubusercontent\.com/,r=>r.fulfill({headers:{'access-control-allow-origin':'*'},json:{default:null}}));await p.route(/jsdelivr.*partmoor@/,r=>r.fulfill({body:fs.readFileSync(HOME+'/partmoor/dist/'+r.request().url().split('/').pop()),contentType:'text/javascript'}));
 if(off)await p.route(/\/api\//,r=>r.abort());await p.goto(B+'/');await p.waitForFunction('window.T3');await p.waitForTimeout(700);return p};
const win=(p,t)=>p.evaluate(t=>{G.limit=420;G.t=t;G.p.bites=23;for(const n of G.n)n.st='zom'},t);
const A=await mk(1280,720),M=await mk(390,800),X=await mk(1280,720,true);ok('多人按鈕收起來',await A.locator('#onl').isHidden());ok('沒上榜的不能改名',(await post('name',{pid:P(99),name:'x'}))[0]===404);ok('空榜有說明',/第一名空著/.test(await A.textContent('#bdn')));
for(const p of[A,M,X])await p.click('#go');await X.waitForTimeout(500);await win(X,100);await X.waitForSelector('#end:not([hidden])');ok('連不上也能玩完，沒有榜',await X.evaluate(()=>document.getElementById('bd2').hidden));
await new Promise(r=>setTimeout(r,97000));
const names=['阿潮','<b>x</b>\u202e壞','小王','老陳','May'];for(let i=0;i<5;i++)ok('收 '+names[i],(await post('score',s(i,{name:names[i],ms:90500+i*1400})))[0]===200);
ok('同一個號碼交兩次，不收',(await post('score',s(0)))[0]===409);const again=await post('score',{...s(5),pid:P(2),name:'小王',ms:97000});ok('比自己慢，留最好的',again[1].ms===93300&&again[1].total===5);
for(const[p,t]of[[A,92.5],[M,94]]){await win(p,t);await p.waitForSelector('#sub:not([hidden])');ok('先記成匿名',/匿名/.test(await p.textContent('#bdl2 .me')));if(p===A)await p.screenshot({path:out+'_1.jpg',type:'jpeg'});await p.fill('#sn2',p===A?'so哥':'手機人');if(p===A){await p.click('#sb');await p.waitForFunction(()=>/so哥/.test(document.querySelector('#bdl2 .me').textContent))}console.log(await p.textContent('#sm'));ok('自己那行有標',await p.locator('#bdl2 .me').count()===1);await p.screenshot({path:out+(p===A?'_2':'_4')+'.jpg',type:'jpeg'})}
ok('名字當文字顯示',await A.evaluate(()=>!document.querySelector('#bdl2 b')));
await A.reload();await A.waitForFunction(()=>document.querySelectorAll('#bdl li').length>=7);await A.screenshot({path:out+'_3.jpg',type:'jpeg'});await M.reload();await M.waitForTimeout(1500);await M.screenshot({path:out+'_5.jpg',type:'jpeg',fullPage:true});
await b.close();console.log(bad?'有 '+bad+' 項沒過':'全過');process.exit(bad?1:0);
