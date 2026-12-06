/* Regression (David's recording, 6 Dec 2026, 1.463: 'Daily flashing the background sun every few seconds'): a quiet redraw of the Daily rebuilt the cover's
   photograph at opacity 0 and faded it in again over the drawn sunrise. THE SITUATION: the Daily is open, its cover photograph is showing, and the page redraws.
   The rebuilt photograph must be marked shown (.ok) in the very markup, not after its load event. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{
 const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:860}})).newPage();
 await mock(p,{n:10});await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started').catch(()=>{});
 const r=await p.evaluate(async()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const now=Date.now();const cv=document.createElement('canvas');cv.width=800;cv.height=500;const x=cv.getContext('2d');x.fillStyle='#246';x.fillRect(0,0,800,500);const PIC=cv.toDataURL('image/jpeg',.6);/* the harness serves no pictures, and the cover refuses one under 240x160 */
  S.feeds.slice(0,4).forEach((f,fi)=>{items[f.id]=Array.from({length:12},(_,i)=>({feedId:f.id,title:'Story '+fi+' '+i+' about things',link:'https://w.test/'+fi+'/'+i,date:now-(i*5+fi)*3600e3,summary:'text '.repeat(30),img:PIC}));state[f.id]='ok'});
  S.edn=null;S.sel='today';render();
  const q=()=>document.querySelector('#grid .dcov .dcv-art>img');
  for(let i=0;i<60&&!(q()&&q().classList.contains('ok'));i++)await new Promise(r=>setTimeout(r,100));
  const first=q(),shown=!!first&&first.classList.contains('ok'),src=first&&first.getAttribute('src');
  render();const again=q();
  return {shown,src,rebuilt:!!again&&again!==first,same:!!again&&again.getAttribute('src')===src,okAtOnce:!!again&&again.classList.contains('ok')}});
 ck('the cover photograph shows',r.shown,JSON.stringify(r));
 ck('a redraw rebuilds it already shown (no fade over the drawn sunrise)',r.rebuilt&&r.same&&r.okAtOnce,JSON.stringify(r));
 await b.close();console.log('cover_redraw',bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
})();
