/* The Daily prints a story once (31 Dec 2026). A story several sites carry stands on the page as a copy of its own; looked up afresh it was another object, so it was printed in Also Today and again in its chapter. And "Still developing" on the end page never says one headline twice. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:412,height:915}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await mock(p,{n:2});await p.goto('file://'+APP);await p.waitForTimeout(1000);await p.click('text=Get started').catch(()=>{});
 const r=await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),now=Date.now();document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  /* three events carried by every site, then stories of each site's own */
  const EV=[['Volcano erupts near Lisandria, thousands flee homes','Thousands flee homes as volcano erupts near Lisandria','Volcano near Lisandria erupts and thousands flee','Lisandria volcano erupts, forcing thousands to flee homes'],
   ['Ferry sinks off Marrowby coast, at least 40 people killed','At least 40 people killed as ferry sinks off Marrowby coast','Ferry sinks off Marrowby, killing at least 40 people','Marrowby ferry sinks, at least 40 people killed'],
   ['Earthquake in Tolvania kills 120 people, officials say','Tolvania earthquake kills 120 people','At least 120 people killed in Tolvania earthquake','Earthquake kills 120 people in Tolvania, rescue under way']],
   OWN=['Senate passes a budget bill after a long night','Court blocks a new rule on water rights','Scientists map the floor of a hidden lake','Phone maker shows a battery that lasts a week','Orchestra returns to its rebuilt concert hall','Farmers count the cost of a dry autumn','Astronomers find a planet with two suns','City votes to keep its night trains running'];
  S.feeds.slice(0,4).forEach((f,fi)=>{items[f.id]=[...EV.map((e,i)=>e[fi]),...OWN.map((t,i)=>['','In the north, ','This winter, ','After years, '][fi]+t+' '+['Alder','Birch','Cedar','Dogwood'][fi])].map((t,i)=>({feedId:f.id,title:t,link:'https://s'+fi+'.test/'+i,date:now-(i+1)*24e5-fi*6e4,summary:'A line about it that is long enough to stand on the page as a summary of the story.',img:'data:image/gif;base64,R0lGODlhAQABAAAAACw=',cats:[]}));state[f.id]='ok'});
  S.theme='halcyon';S.twin=0;applyTheme();S.edn=null;S.edprev=null;for(const q in DAYORD)delete DAYORD[q];S.welcome=0;S.dmore=edKey();S.sel='today';render();await w(900);
  /* both the first drawing and one with the chosen stories already kept; every kept one is a story with a copy */
  const look=()=>{const c={};for(const e of document.querySelectorAll('#grid .edc'))(c[e.dataset.href]=c[e.dataset.href]||[]).push((e.closest('.eds')||e).textContent.slice(0,20));return {n:Object.keys(c).length,dbl:Object.entries(c).filter(x=>x[1].length>1)}};
  const a=look();const copies=cur.filter(x=>findStory(x.link)&&findStory(x.link)!==x).map(x=>x.link);
  S.edn.hd=copies.filter(l=>l!==cur[0].link).slice(0,3);render();await w(700);const b2=look();
  const m=(t,i)=>({feedId:S.feeds[0].id,title:t,link:'https://z.test/'+i,date:now-i,summary:'',cats:[],cov:3}),q=m('At least 40 people killed as ferry sinks off Marrowby coast',1),e={dev:1,s:[q]};
  const h=backCoverHtml(9,[e,{dev:1,s:[q]}]);
  return {a,b2,copies:copies.length,hd:(S.edn.hd||[]).length,still:(h.match(/Marrowby/g)||[]).length}});
 const j=JSON.stringify(r).slice(0,700);ck('the issue is drawn',r.a.n>=12,j);ck('it holds stories that stand as a copy',r.copies>=2&&r.hd>=1,j);
 ck('no story printed twice',!r.a.dbl.length,j);ck('nor with the kept choice',!r.b2.dbl.length&&r.b2.n>=12,j);ck('Still developing names a story once',r.still===1,j);ck('no page errors',!errs.length,errs[0]);
 await b.close();console.log('one_place',bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})();
