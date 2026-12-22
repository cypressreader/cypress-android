/* David, 22 Dec 2026: "In magazine view how can we have access to the side bar or the feeds?" and "how do I get back to the daily" from the 5-minute version. */
const {openApp}=require('../scripts/edition/app');
let bad=0;const ck=(n,c,x='')=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)))};
(async()=>{for(const [w,h] of [[884,982],[384,850]]){const app=await openApp({viewport:{width:w,height:h},wake:false}),p=app.page,T=n=>w+' '+n;p.on('pageerror',e=>ck(T('no page error'),false,e.message));
 const st=()=>p.evaluate(()=>({side:document.body.classList.contains('sideshow'),sel:S.sel,L:LAYER.join(),sp:WE.sp,pg:WE.pg})),shut=()=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 await p.waitForTimeout(1000);await shut();const mag=async()=>{await p.evaluate(()=>{S.sel='we';render()});await p.waitForSelector('.we-mn',{timeout:30000});await p.waitForTimeout(1500);await shut()};await mag();
 await p.evaluate(()=>WE.go(4,0));await p.waitForTimeout(700);const pg=(await st()).pg;await p.click('.we-mn');await p.waitForTimeout(400);
 ck(T('Menu opens the side bar, with the Daily and All Stories in it'),await p.evaluate(()=>['today','all'].every(k=>{const e=document.querySelector('body>aside [data-sel='+k+']'),r=e&&e.getBoundingClientRect();return r&&r.width>50&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})));
 await p.evaluate(()=>history.back());await p.waitForTimeout(500);let s=await st();ck(T('Back closes it and the page stays'),!s.side&&s.sel==='we'&&s.pg===pg,s);
 await p.evaluate(()=>weRead(0));await p.waitForTimeout(1200);await p.click('.we-tls [data-wemn]');await p.waitForTimeout(400);await p.click('aside [data-sel=all]');await p.waitForTimeout(900);s=await st();ck(T('from an open story, All Stories is two taps away'),!s.side&&s.sel==='all'&&s.sp==null&&s.L==='',s);
 /* a story whose text arrives after it was left stays closed */
 await mag();await p.evaluate(()=>{const g=getFull;window._g=g;window._late=null;getFull=(u,...r)=>new Promise(ok=>{window._late=()=>{getFull=g;ok({html:Array.from({length:12},()=>'<p>'+'Late words of the story. '.repeat(20)+'</p>').join('')})}});const i=WE.cur.findIndex(a=>!acHas(a.link)&&!isPay(a));weRead(i<0?1:i)});await p.waitForTimeout(500);
 await p.evaluate(()=>{document.querySelector('.we-mn')&&document.body.classList.add('sideshow')});await p.waitForTimeout(300);await p.click('aside [data-sel=all]');await p.waitForTimeout(500);await mag();const wl=await p.evaluate(()=>{const l=window._late;if(l)l();return !!l});await p.waitForTimeout(1500);s=await st();ck(T('a story left early does not reopen by itself'),wl&&s.sp==null&&await p.evaluate(()=>!document.querySelector('.we-mn').hidden),[wl,s]);
 await p.click('.we-mn');await p.waitForTimeout(400);const k=await p.evaluate(()=>{const e=[...document.querySelectorAll('body>aside [data-sel]')].find(e=>/^s:/.test(e.dataset.sel)&&e.getClientRects().length);if(e)e.click();return e&&e.dataset.sel});await p.waitForTimeout(900);s=await st();ck(T('a site opens from it'),!!k&&s.sel===k&&!s.side,[k,s]);
 /* the short version is a step inside the Daily */
 await p.evaluate(()=>{S.sel='today';render();S.sel='brief';render()});await p.waitForTimeout(700);s=await st();ck(T('the short version has a Back step'),s.L==='view',s);
 await p.evaluate(()=>history.back());await p.waitForTimeout(500);ck(T('Back returns to the Daily'),(await st()).sel==='today',await st());
 await p.evaluate(()=>{const f=S.feeds[0].id,n=Date.now();items[f]=[0,1,2].map(i=>({feedId:f,title:'Short version story '+i,link:'https://s.test/b'+i,date:n-i*6e5,html:'<p>x</p>',summary:'x',img:''}));state[f]='ok';S.brief=null;S.sel='brief';render()});await p.waitForTimeout(500);
 ck(T('and there is a button at the top and at the end'),await p.evaluate(()=>document.querySelectorAll('#grid .bbk').length)===2,await p.evaluate(()=>document.querySelector('#grid').innerText.slice(0,200)));await p.click('#grid .bbk',{timeout:3000}).catch(()=>{});await p.waitForTimeout(500);ck(T('which goes there'),(await st()).sel==='today');
 await app.close?.()}
 console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0)})();
