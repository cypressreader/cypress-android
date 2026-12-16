/* David 15 Dec 2026 (Fold video): tapping a card opened a different story. The list behind the cards (cur) had been
   rebuilt in the background while the cards on screen stayed, and the tap looked its story up by number. The card's own
   address must decide. This reshuffles cur under the drawn cards, taps, and checks the story that opens. */
const {APP}=require('./env');const {mock,seed,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:860},hasTouch:true,isMobile:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await mock(p,{n:6});
 await p.addInitScript(sd=>{try{localStorage.setItem('folio',JSON.stringify(sd))}catch(e){}},seed(['Alpha','Beta','Gamma']));
 await p.goto('file://'+APP);await p.waitForTimeout(2200);await p.click('text=Get started').catch(()=>{});
 const r=await p.evaluate(async()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const w=ms=>new Promise(r=>setTimeout(r,ms));
  S.sel='all';render();await w(1500);
  const c=[...document.querySelectorAll('#grid .card[data-i]')].find(x=>chref(x)&&cur[+x.dataset.i]);if(!c)return {err:'no card'};
  const want=chref(c);cur.reverse();/* the list is rebuilt, the cards are not */
  const sw=cur.find(x=>x.link!==want);if(cur[+c.dataset.i].link===want)return {err:'reverse did not move the story'};
  let got=null;const o=window.openTx;window.openTx=(el,a)=>{got=a&&a.link};try{cardTap(c)}finally{window.openTx=o}
  const st=c.querySelector('.star[data-star]');let saved=null;if(st){const before=S.saved.length;st.click();await w(100);saved=S.saved.slice(before).map(x=>x.link)}
  return {want,got,saved}});
 ck('card opens its own story after the list is rebuilt',r.got&&r.got===r.want,JSON.stringify(r));
 if(r.saved&&r.saved.length)ck('the star saves the card\'s own story',r.saved[0]===r.want,JSON.stringify(r.saved));
 ck('no errors',!errs.length,errs.join('|'));
 await b.close();console.log(bad?bad+' failed':'card_tap_link all passed');process.exit(bad?1:0)})();
