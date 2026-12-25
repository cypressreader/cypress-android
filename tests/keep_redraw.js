/* Regression (David, 6 Dec 2026, three recordings in one morning: the sunrise flashing behind the Daily's cover, 'translated' appearing and disappearing, text moving).
   THE SITUATION: the Daily is open and the app redraws it in the background because a site answered. What did not change must be the SAME elements afterwards;
   what changed must be swapped; and the page must end up exactly what a full redraw would have made. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{
 for(const W of [412,859]){
 const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:W,height:860}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await mock(p,{n:10});await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started').catch(()=>{});
 const r=await p.evaluate(async()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const now=Date.now();
  const cv=document.createElement('canvas');cv.width=800;cv.height=500;cv.getContext('2d').fillRect(0,0,800,500);const PIC=cv.toDataURL('image/jpeg',.6);
  for(let i=0;i<14;i++)S.feeds.push({id:'k'+i,title:'Site '+i,url:'https://site'+i+'.test/feed',folder:''});/* enough sites for a full issue, and one more that has not answered yet */
  S.feeds.slice(0,S.feeds.length-1).forEach((f,fi)=>{items[f.id]=Array.from({length:14},(_,i)=>({feedId:f.id,title:'Story '+fi+' '+i+' about a number of things',link:'https://w.test/'+fi+'/'+i,date:now-(i*5+fi)*3600e3,summary:'text '.repeat(40),img:i%2?PIC:''}));state[f.id]='ok'});
  /* the back page counts down to the next issue ('in 3 hr 12 min'), and that minute rightly redraws it: when it ticked between two snapshots this check failed with nothing wrong (12 Dec, twice, once on the phone build). The countdown is held still here, so 'nothing new' means nothing new. */
  {const nx=nextEdition();nextEdition=()=>nx}
  S.edn=null;S.dmore=edKey();/* the whole edition is open, so there is a long page to keep */S.sel='today';render();await new Promise(r=>setTimeout(r,700));
  const g=document.querySelector('#grid'),kids=()=>[...g.children],quiet=()=>{SBQ=1;try{render()}finally{SBQ=0}};
  const strip=h=>h.replace(/ class="([^"]*)"/g,(m,c)=>' class="'+c.split(/\s+/).filter(x=>x&&!/^(ok|lo|fresh|in|seen|hz-\w+)$/.test(x)).sort().join(' ')+'"').replace(/ style="[^"]*"/g,'').replace(/<i class="tbi"[^>]*><\/i>/g,'').replace(/<h2 class="cfit( wrv)?"([^>]*)>(.*?)<\/h2>/,(m,w,at,x)=>'<h2'+at+'>'+x.replace(/<[^>]+>/g,'')+'</h2>').replace(/dcv-num cnt|cnt dcv-num/,'dcv-num').replace(/ data-(tr|o|pq|fit|hz\w*)="[^"]*"/g,'').replace(/ draggable="true"/g,'').replace(/ decoding="sync"/g,'').replace(/ class=""/g,'')/* the cover picture is written two ways (first shown / already judged good) that are the same picture *//* set on a card once it has been in view; the test now scrolls */;
  const wait=()=>new Promise(r=>setTimeout(r,400));const cv0=g.querySelector('.dcov');quiet();await wait();const cvA=g.querySelector('.dcov')===cv0;await new Promise(r=>setTimeout(r,2400));quiet();await wait();const cvB=g.querySelector('.dcov')===cv0;/* the cover is drawn ONCE: a redraw in its opening seconds (headline still rising in, issue number counting up) and one after they are over both leave it be */
  const d0=DGL.length,before=kids(),n0=before.length,inB=L=>L.filter(e=>before.includes(e)).length;
  /* 1: nothing changed */
  quiet();await wait();const a1=kids(),same1=inB(a1),gone1=before.filter(e=>!a1.includes(e)).map(e=>String(e.className||e.tagName).slice(0,60)+' | '+e.textContent.replace(/\s+/g,' ').slice(0,80));/* flaked once on the phone build (12 Dec, 7 of 8 kept) and never here: name the piece that was swapped */
  /* 2: a site that is not in the issue brings new stories (the issue is full: 40) */
  const f9=S.feeds[S.feeds.length-1];items[f9.id]=Array.from({length:5},(_,i)=>({feedId:f9.id,title:'Late arrival '+i+' from somewhere else',link:'https://late.test/'+i,date:now-60e3-i,summary:'x '.repeat(20),img:''}));state[f9.id]='ok';items[f9.id].forEach(x=>S.read[x.link]=now);/* already read, so they take no place in the issue - but they are newer, so every card's place in the list moves */
  quiet();await wait();const d2=DGL.length,a2=kids(),same2=inB(a2),cover2=g.querySelector('.dcov')===before.find(e=>e.matches&&e.matches('.dcov'));
  /* 3: a story that IS printed changes its headline */
  const onCover=new Set([...g.querySelectorAll('.dcov [href]')].map(e=>e.getAttribute('href'))),cvTx=g.querySelector('.dcov').textContent,victim=[...g.querySelectorAll('.card[data-href]')].reverse().find(c=>{const h=c.querySelector('h3,h2');return !onCover.has(c.dataset.href)&&h&&!cvTx.includes(h.textContent.trim())})/* a story below the fold that the cover does not also print: a change to what is on screen is held back, which 3b checks */,href=victim&&victim.dataset.href;let art=null;for(const f of S.feeds)for(const x of items[f.id]||[])if(x.link===href)art=x;
  const top3=victim&&[...g.children].find(e=>e.contains(victim));if(art)art.title='A headline that was corrected by the publisher';
  quiet();await wait();const a3=kids(),swapped=top3&&!top3.isConnected,shows=g.textContent.includes('A headline that was corrected by the publisher'),same3=inB(a3);
  /* 4: what is on the page now is what a full redraw makes */
  /* the changed story made the issue one longer, which the cover prints - and the cover is on screen, so that is held back (3b). Putting the app away is the other
     moment nobody is looking: everything held is brought up to date at once */
  const heldCover=!!SBHOLD;Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;const putAway=!SBHOLD;await wait();/* a new cover picture is placed once it has loaded */
  /* places in the list are left out of the comparison: two stories of the same minute can swap numbers from one draw to the next (seen at 859 wide after the put-away redraw: 8,9,10 against 8,10,9, same cards in the same order), and a card is opened by its link */
  const noI=h=>h.replace(/<div class="[^"]*\btipin\b[\s\S]*?<\/div>/g,'')/* a first-time tip shows once, so it is in one drawing and not the next */.replace(/ data-(i|star)="\d+"/g,'').replace(/, in [\d hrmin]+\./g,'')/* and the back page counts the minutes to the next edition */,patched=noI(strip(g.innerHTML));render();await wait();const full=noI(strip(g.innerHTML));let at=-1;if(patched!==full)for(let i=0;i<Math.min(patched.length,full.length);i++)if(patched[i]!==full[i]){at=i;break}
  /* 3b (David, 6 Dec 2026: 'How do we minimize or eliminate the reader actually seeing it happen in real time?'): a story printed ON THE COVER changes while the
     cover is on screen. The cover must stay exactly as it is; once it has been scrolled out of view and the page is at rest, it is brought up to date - and the
     page does not move under the reader when that happens. */
  const mn=document.querySelector('main'),cvH=g.querySelector('.dcov'),lead=cvH.querySelector('.dcv-lead'),lh=lead&&lead.getAttribute('href');let la=null;for(const f of S.feeds)for(const x of items[f.id]||[])if(x.link===lh)la=x;
  if(la)la.title='The cover story was rewritten while you looked';quiet();await wait();
  const held=g.querySelector('.dcov')===cvH&&!cvH.textContent.includes('rewritten while you looked')&&!!SBHOLD,opens=!!la&&(cardStory(lead)||{}).link===lh;
  mn.scrollTop=2600;await new Promise(r=>setTimeout(r,300));const mark=[...g.querySelectorAll('.card,h2,h3,p')].find(c=>{const r=c.getBoundingClientRect();return r.height&&r.top>150&&r.top<700}),y0=mark&&mark.getBoundingClientRect().top;
  await new Promise(r=>setTimeout(r,5400));const freed=!SBHOLD&&g.querySelector('.dcov')!==cvH&&g.querySelector('.dcov').textContent.includes('rewritten while you looked'),moved=mark&&mark.isConnected?Math.abs(mark.getBoundingClientRect().top-y0):-1,top=mn.scrollTop;
  /* and the page is then what a full redraw makes, compared where it stands (scrolling back first would mark stories as seen and move the list) */
  UACT=Date.now();const p2=noI(strip(g.innerHTML));const mk2=[...g.querySelectorAll('.card[data-href]')].find(c=>{const r=c.getBoundingClientRect();return r.width&&r.top>150&&r.top<700}),h2=mk2&&mk2.dataset.href,y2=mk2&&mk2.getBoundingClientRect().top;render();await wait();const m2=h2&&[...g.querySelectorAll('.card[data-href]')].filter(c=>c.dataset.href===h2&&c.getBoundingClientRect().width).map(c=>Math.abs(c.getBoundingClientRect().top-y2)).sort((a,b)=>a-b)[0];const f2=noI(strip(g.innerHTML)),eq2=p2===f2;let at2=-1;if(!eq2)for(let i=0;i<Math.min(p2.length,f2.length);i++)if(p2[i]!==f2[i]){at2=i;break}const diff2=eq2?'':(p2.slice(Math.max(0,at2-80),at2+120)+'  ||  '+f2.slice(Math.max(0,at2-80),at2+120)).replace(/data:image[^"]*/g,'PIC');
  mn.scrollTop=0;await new Promise(r=>setTimeout(r,300));
  /* 5: All Stories keeps its pieces too, now that it comes out the same on every draw (the run of layouts used to carry on from where the last draw stopped). A single site's page is still written whole. */
  const other={};for(const v of ['all',S.feeds[0].id]){S.sel=v;render();await wait();quiet();await wait();const k0=kids();quiet();await wait();const st=kids().filter(e=>k0.includes(e)).length,lost=k0.filter(e=>!e.isConnected).map(e=>e.className+' '+e.outerHTML.replace(/data:image[^"]*/g,'PIC').slice(0,160)),pa=strip(g.innerHTML);render();await wait();const fu=strip(g.innerHTML);let at=-1;if(pa!==fu)for(let i=0;i<Math.min(pa.length,fu.length);i++)if(pa[i]!==fu[i]){at=i;break}other[v==='all'?'all':'site']={n:k0.length,st,lost,eq:pa===fu,diff:at<0?(pa===fu?'':'length '+pa.length+' vs '+fu.length):pa.slice(Math.max(0,at-90),at+110).replace(/data:image[^"]*/g,'PIC')+'  ||  '+fu.slice(Math.max(0,at-90),at+110).replace(/data:image[^"]*/g,'PIC')}}
  /* 6: All Stories, a story on screen changes its headline: held while it is looked at, applied when the app is put away */
  S.sel='all';render();await wait();quiet();await wait();const tv=[...g.querySelectorAll('[data-href],a[href]')].find(c=>{const r=c.getBoundingClientRect();return r.width&&r.bottom>120&&r.top<innerHeight-120&&/w\.test/.test(chref(c))}),th=tv&&chref(tv);let ta=null;for(const f of S.feeds)for(const x of items[f.id]||[])if(x.link===th)ta=x;
  if(ta)ta.title='All Stories headline corrected under your eyes';quiet();await wait();const allHeld=!!ta&&tv.isConnected&&!g.textContent.includes('corrected under your eyes')&&!!SBHOLD;
  Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;await wait();const allFreed=!SBHOLD&&g.textContent.includes('corrected under your eyes');
  /* 7: while that stretch is held, its story drops out of the page and a newer one arrives above: every held card must still point at its own story (David 15 Dec 2026, Fold: a card opened its neighbor's story) */
  let mis=null,heldN=0;{const tv2=[...g.querySelectorAll('[data-href],a[href]')].find(c=>{const r=c.getBoundingClientRect();return r.width&&r.bottom>120&&r.top<innerHeight-120&&/w\.test/.test(chref(c))});let tb=null;for(const f of S.feeds)for(const x of items[f.id]||[])if(x.link===chref(tv2))tb=x;if(tb){tb.title='Held again for step 7';quiet();await wait()}
   if(SBHOLD&&tb){const ta=tb;for(const f of S.feeds){const L=items[f.id]||[],k=L.indexOf(ta);if(k>=0)L.splice(k,1)}const f0=S.feeds[0];(items[f0.id]=items[f0.id]||[]).unshift({...ta,link:ta.link+'-newer',title:'A newer story arrives above',date:Date.now()});quiet();await wait();
   const hc=[...(SBHOLD||[])].flatMap(l=>l.matches('[data-i]')?[l,...l.querySelectorAll('[data-i]')]:[...l.querySelectorAll('[data-i]')]).filter(c=>c.isConnected&&chref(c));heldN=hc.length;/* a card whose story is gone from the app opens nothing, never a neighbor */mis=hc.filter(c=>{const s=cardStory(c),own=cur.find(x=>x.link===chref(c));return (s&&s.link!==chref(c))||(own&&cur[+c.dataset.i]!==own)}).map(chref)}}
  return {allHeld,allFreed,m2,heldCover,putAway,held,opens,freed,moved,top,eq2,diff2,cvA,cvB,other,d0,d2,n0,same1,gone1,n1:a1.length,same2,cover2,swapped,shows,same3,equal:patched===full,diff:at<0?'':patched.slice(Math.max(0,at-80),at+120)+'  ||  '+full.slice(Math.max(0,at-80),at+120),kept:SBKEPT,mis,heldN}});
 ck(W+' a redraw with nothing new leaves every piece of the page in place',r.n0>5&&r.same1===r.n0&&r.n1===r.n0,JSON.stringify({n0:r.n0,same1:r.same1,n1:r.n1,swapped:r.gone1}));
 ck(W+' the cover is drawn once: redraws during and after its opening seconds leave it be',r.cvA&&r.cvB,JSON.stringify({during:r.cvA,after:r.cvB}));
 ck(W+' stories arriving for another site leave the cover in place',r.cover2&&r.same2>=r.n0-3,JSON.stringify({same2:r.same2,n0:r.n0,cover2:r.cover2,issue:[r.d0,r.d2]}));
 ck(W+' a changed headline is swapped in',r.swapped&&r.shows&&r.same3>=1,JSON.stringify({swapped:r.swapped,shows:r.shows,same3:r.same3}));
 ck(W+' a change to the cover while it is on screen is held back, and its card still opens its own story',r.held&&r.opens,JSON.stringify({held:r.held,opens:r.opens}));
 ck(W+' the held cover is brought up to date once it is out of view, and the page does not move',r.freed&&r.moved>=0&&r.moved<2&&r.top>2000,JSON.stringify({freed:r.freed,moved:r.moved,top:r.top}));
 ck(W+' a full redraw far down the Daily leaves the story on screen where it was',r.m2!==undefined&&r.m2<2,JSON.stringify({moved:r.m2}));
 ck(W+' after catching up the page is exactly what a full redraw makes',r.eq2,r.diff2);
 ck(W+' putting the app away brings everything held up to date',r.putAway,JSON.stringify({heldCover:r.heldCover,putAway:r.putAway}));
 ck(W+' the page ends up exactly what a full redraw makes',r.equal,r.diff);
 ck(W+' All Stories keeps every piece on a redraw with nothing new, and is what a full redraw makes',r.other.all.n>3&&r.other.all.st>=r.other.all.n-1&&r.other.all.eq,JSON.stringify(r.other.all));
 ck(W+' a single site page is still written whole',r.other.site.st===0&&r.other.site.n>0,JSON.stringify(r.other.site));
 ck(W+' All Stories: a headline changing on screen is held back, and applied when the app is put away',r.allHeld&&r.allFreed,JSON.stringify({held:r.allHeld,freed:r.allFreed}));
 ck(W+' All Stories: cards held on screen still point at their own story after the list behind them changes',r.mis&&r.heldN>0&&!r.mis.length,JSON.stringify({heldN:r.heldN,mis:r.mis}));
 ck(W+' no page errors',!errs.length,errs[0]);
 await b.close()}
 console.log('keep_redraw',bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
})();
