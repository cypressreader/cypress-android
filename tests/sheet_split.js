/* 27 Dec 2026, panel review (live in 1.513): beside the list the More menu and the Text sheet ran under the list, so the menu showed lines and no words; and Back with the Text sheet open closed the story. */
const {APP}=require('./env');const {mock,seed,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{const b=await chromium.launch();
 for(const [W,H] of [[859,847],[1280,800],[412,915]]){
  const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage(),errs=[],t='['+W+'x'+H+'] ';p.on('pageerror',e=>errs.push(e.message));await mock(p,{n:6});
  await p.addInitScript(s=>{if(!localStorage.getItem('folio'))localStorage.setItem('folio',JSON.stringify(s))},{...seed(['Alpha','Beta']),sel:'all'});
  await p.goto('file://'+APP);await p.waitForFunction(()=>typeof items!=='undefined'&&Object.values(items).flat().length>8);await p.waitForTimeout(800);
  await p.evaluate(()=>openReader(Object.values(items).flat()[0]));await p.waitForTimeout(1800);
  const see=sel=>p.evaluate(sel=>{const m=document.querySelector(sel),r=m.getBoundingClientRect(),c=document.querySelector('#rd').getBoundingClientRect(),v=[...m.querySelectorAll('button')].filter(x=>{const q=x.getBoundingClientRect();return q.height&&q.top>=r.top&&q.bottom<=Math.min(r.bottom,innerHeight)});
   return{inside:r.left>=c.left-1&&r.right<=c.right+1&&r.bottom<=innerHeight+1&&r.top>=0,n:v.length,lost:v.filter(x=>{const q=x.getBoundingClientRect(),e=document.elementFromPoint(q.left+Math.min(24,q.width/2),q.top+q.height/2);return!e||!m.contains(e)}).length}},sel);
  const on=()=>p.evaluate(()=>document.querySelector('#rd').classList.contains('on'));
  await p.click('#mo');await p.waitForTimeout(400);let r=await see('#mn');ck(t+'More: inside the story column, and every row in sight takes a tap',r.inside&&r.n>5&&!r.lost,JSON.stringify(r));
  await p.evaluate(()=>history.back());await p.waitForTimeout(400);ck(t+'Back closes More and keeps the story',await p.evaluate(()=>document.querySelector('#mn').hidden)&&await on());
  const text=async()=>{await p.evaluate(()=>[...document.querySelectorAll('#rd button')].find(b=>b.textContent.trim()==='Text'&&b.getClientRects().length).click());await p.waitForTimeout(500)},shut=()=>p.evaluate(()=>document.querySelector('#aapop').hidden);
  await text();r=await see('#aapop');ck(t+'Text: inside the story column, and every button takes a tap',r.inside&&r.n>5&&!r.lost,JSON.stringify(r));
  await p.evaluate(()=>history.back());await p.waitForTimeout(400);ck(t+'Back closes Text and keeps the story',await shut()&&await on());
  await text();await p.click('#aax');await p.waitForTimeout(500);await text();await p.keyboard.press('Escape');await p.waitForTimeout(500);ck(t+'closed by its button and by Escape, the story is still open',await shut()&&await on());
  await p.evaluate(()=>history.back());await p.waitForTimeout(700);ck(t+'the next Back closes the story, with no step left over',!await on()&&await p.evaluate(()=>!LAYER.includes('aa')&&!LAYER.includes('reader')),await p.evaluate(()=>JSON.stringify(LAYER)));
  ck(t+'no page errors',!errs.length,errs[0]);await p.close()}
 await b.close();console.log(bad?'sheet_split '+bad+' FAILED':'sheet_split all passed');process.exit(bad?1:0)})();
