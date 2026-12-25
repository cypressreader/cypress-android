/* Reader toolbar: visible primaries are Back, Save, Listen (plus More, and Focus only in scroll mode); everything else is in the ... menu; one way out; accent only on kicker, its rule, pull quote and progress. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{
 for(const [W,H,mode] of [[412,860,'vertical'],[1100,800,'vertical'],[1100,800,'paged']]){
  const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await mock(p,{n:10});await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started').catch(()=>{});
  const r=await p.evaluate(async(mode)=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const w=ms=>new Promise(r=>setTimeout(r,ms));
   const now=Date.now();S.feeds.slice(0,4).forEach((f,fi)=>{items[f.id]=Array.from({length:8},(_,i)=>({feedId:f.id,title:'Story '+fi+' '+i+' about unique '+['a','b','c','d','e','f','g','h'][i],link:'https://w.test/'+fi+'/'+i,date:now-(i+fi)*36e5,summary:'A summary of the piece.',img:'',html:'<p>'+'Some article text here. '.repeat(60)+'</p>'}));state[f.id]='ok'});
   S.scroll=mode;S.sel='all';render();await w(500);openReader(cur[0]);await w(1800);
   const vis=[...document.querySelectorAll('#rd .bar button')].filter(b=>getComputedStyle(b).display!=='none'&&b.offsetWidth>0).map(b=>b.id);
   document.querySelector('#mo').click();await w(200);const menu=[...document.querySelectorAll('#mn button:not([data-ftag])')].filter(b=>b.offsetParent)/* R-08: Filed under tag chips live in the sheet now */.map(b=>b.textContent.trim());
   const kick=document.querySelector('.cols .kick'),cs=kick&&getComputedStyle(kick),lbl=(document.querySelector('#st .bl')||{}).textContent||'';
   return {vis,menu,kickRule:cs&&cs.borderBottomStyle,kickColor:cs&&cs.color,ink:getComputedStyle(document.body).color,lbl}},mode);
  {const f=await p.evaluate(()=>{const pc=document.getElementById('pc'),fl=[];for(const e of document.querySelectorAll('body *')){if(e.children.length||!/(\d+ ?min left|\bFinished\b|\bleft\b.*\bmin)/i.test(e.textContent||''))continue;const cs=getComputedStyle(e);let n=e,fx=false;while(n&&n!==document.body){const q=getComputedStyle(n).position;if(q==='fixed'||q==='sticky'){fx=true;break}n=n.parentElement}if(fx&&e.offsetParent!==null&&!e.closest('#toast,dialog'))fl.push((e.id||e.className||e.tagName)+':'+e.textContent.trim().slice(0,20))}return{inBar:!!pc&&!!pc.closest('#rd'),floating:fl}});
  ck(W+' '+mode+' reading progress lives in the reader bar, not in a separate floating pill (B52)',f.inBar&&f.floating.filter(x=>!/^pc:/.test(x)).length===0,JSON.stringify(f))}
  /* polish-2026-10 R-01: under 760px the bar keeps Back and More; Save and Listen live in the More sheet's quick row */
  /* David 2026-12-12: Text was hidden at 760px+, so the Fold had no way to Pages or scroll; it is on every width now */
  ck(W+' '+mode+' primaries are back, more (Listen and Text on the bar everywhere, Save too on wide screens)',(W<760?['cl','ra','aab','mo']:['cl','st','ra','aab','mo']).every(i=>r.vis.includes(i)),JSON.stringify(r.vis));
  ck(W+' '+mode+' no hamburger, X or page arrows in the bar',!r.vis.includes('fdn')&&!r.vis.includes('pv')&&!r.vis.includes('nx')&&!r.vis.includes('rp')&&!r.vis.includes('wb'),JSON.stringify(r.vis));
  ck(W+' '+mode+' focus button only in scroll mode on a wide screen; on a phone it is a line in the menu',mode==='vertical'&&W>=700?r.vis.includes('fcs'):!r.vis.includes('fcs'),JSON.stringify(r.vis));
  ck(W+' '+mode+' menu holds the rest',['Listening options','Share','Send to…','Something wrong?'].every(x=>r.menu.includes(x))/* FR16: Playback, Browser, PDF, Kindle and the two Report rows fold under one row each */&&!['Translate in browser','Full screen','Copy link','Show my feeds'].some(x=>r.menu.includes(x))&&r.menu.length<=21,JSON.stringify(r.menu));
  /* polish-2026-10 F1: the kicker is one brass line with no rule under it */
  ck(W+' '+mode+' kicker is a quiet line with no rule',r.kickRule==='none'&&r.kickColor!==r.ink,JSON.stringify(r));
  ck(W+' '+mode+' labels under icons',/Save/.test(r.lbl),r.lbl);
  ck(W+' '+mode+' no page errors',!errs.length,errs[0]);await b.close();
 }
 console.log('reader_bar',bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
})();
