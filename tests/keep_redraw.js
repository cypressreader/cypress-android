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
  S.edn=null;S.sel='today';render();await new Promise(r=>setTimeout(r,700));
  const g=document.querySelector('#grid'),kids=()=>[...g.children],quiet=()=>{SBQ=1;try{render()}finally{SBQ=0}};
  const strip=h=>h.replace(/ class="([^"]*)"/g,(m,c)=>' class="'+c.split(/\s+/).filter(x=>x&&!/^(ok|lo|fresh|in|seen|hz-\w+)$/.test(x)).sort().join(' ')+'"').replace(/ style="[^"]*"/g,'').replace(/<i class="tbi"[^>]*><\/i>/g,'').replace(/<h2 class="cfit( wrv)?"([^>]*)>(.*?)<\/h2>/,(m,w,at,x)=>'<h2'+at+'>'+x.replace(/<[^>]+>/g,'')+'</h2>').replace(/dcv-num cnt/,'dcv-num').replace(/ data-(tr|o|pq|fit|hz\w*)="[^"]*"/g,'');
  const wait=()=>new Promise(r=>setTimeout(r,400));const cv0=g.querySelector('.dcov');quiet();await wait();const cvA=g.querySelector('.dcov')===cv0;await new Promise(r=>setTimeout(r,2400));quiet();await wait();const cvB=g.querySelector('.dcov')===cv0;/* the cover is drawn ONCE: a redraw in its opening seconds (headline still rising in, issue number counting up) and one after they are over both leave it be */
  const d0=DGL.length,before=kids(),n0=before.length,inB=L=>L.filter(e=>before.includes(e)).length;
  /* 1: nothing changed */
  quiet();await wait();const a1=kids(),same1=inB(a1);
  /* 2: a site that is not in the issue brings new stories (the issue is full: 40) */
  const f9=S.feeds[S.feeds.length-1];items[f9.id]=Array.from({length:5},(_,i)=>({feedId:f9.id,title:'Late arrival '+i+' from somewhere else',link:'https://late.test/'+i,date:now-60e3-i,summary:'x '.repeat(20),img:''}));state[f9.id]='ok';items[f9.id].forEach(x=>S.read[x.link]=now);/* already read, so they take no place in the issue - but they are newer, so every card's place in the list moves */
  quiet();await wait();const d2=DGL.length,a2=kids(),same2=inB(a2),cover2=g.querySelector('.dcov')===before.find(e=>e.matches&&e.matches('.dcov'));
  /* 3: a story that IS printed changes its headline */
  const victim=g.querySelector('.card[data-href]:not(.dcv-lead)'),href=victim&&victim.dataset.href;let art=null;for(const f of S.feeds)for(const x of items[f.id]||[])if(x.link===href)art=x;
  const top3=victim&&[...g.children].find(e=>e.contains(victim));if(art)art.title='A headline that was corrected by the publisher';
  quiet();await wait();const a3=kids(),swapped=top3&&!top3.isConnected,shows=g.textContent.includes('A headline that was corrected by the publisher'),same3=inB(a3);
  /* 4: what is on the page now is what a full redraw makes */
  const patched=strip(g.innerHTML);render();await wait();const full=strip(g.innerHTML);let at=-1;if(patched!==full)for(let i=0;i<Math.min(patched.length,full.length);i++)if(patched[i]!==full[i]){at=i;break}
  /* 5: only the Daily keeps its pieces. All Stories does not come out the same twice running even when written whole (its layouts differ from one draw to the next), so there is nothing to hold it to yet */
  const other={};for(const v of ['all',S.feeds[0].id]){S.sel=v;render();await wait();quiet();await wait();const k0=kids();quiet();await wait();const st=kids().filter(e=>k0.includes(e)).length,pa=strip(g.innerHTML);render();await wait();const fu=strip(g.innerHTML);let at=-1;if(pa!==fu)for(let i=0;i<Math.min(pa.length,fu.length);i++)if(pa[i]!==fu[i]){at=i;break}other[v==='all'?'all':'site']={n:k0.length,st,eq:pa===fu,diff:at<0?(pa===fu?'':'length '+pa.length+' vs '+fu.length):pa.slice(Math.max(0,at-90),at+110).replace(/data:image[^"]*/g,'PIC')+'  ||  '+fu.slice(Math.max(0,at-90),at+110).replace(/data:image[^"]*/g,'PIC')}}
  return {cvA,cvB,other,d0,d2,n0,same1,n1:a1.length,same2,cover2,swapped,shows,same3,equal:patched===full,diff:at<0?'':patched.slice(Math.max(0,at-80),at+120)+'  ||  '+full.slice(Math.max(0,at-80),at+120),kept:SBKEPT}});
 ck(W+' a redraw with nothing new leaves every piece of the page in place',r.n0>5&&r.same1===r.n0&&r.n1===r.n0,JSON.stringify({n0:r.n0,same1:r.same1,n1:r.n1}));
 ck(W+' the cover is drawn once: redraws during and after its opening seconds leave it be',r.cvA&&r.cvB,JSON.stringify({during:r.cvA,after:r.cvB}));
 ck(W+' stories arriving for another site leave the cover in place',r.cover2&&r.same2>=r.n0-3,JSON.stringify({same2:r.same2,n0:r.n0,cover2:r.cover2,issue:[r.d0,r.d2]}));
 ck(W+' a changed headline is swapped in',r.swapped&&r.shows&&r.same3>=1,JSON.stringify({swapped:r.swapped,shows:r.shows,same3:r.same3}));
 ck(W+' the page ends up exactly what a full redraw makes',r.equal,r.diff);
 for(const v in r.other)ck(W+' the '+v+' page is still written whole (only the Daily keeps its pieces)',r.other[v].st===0&&r.other[v].n>0,JSON.stringify(r.other[v]));
 ck(W+' no page errors',!errs.length,errs[0]);
 await b.close()}
 console.log('keep_redraw',bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
})();
