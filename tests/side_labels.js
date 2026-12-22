/* Side menu rows: one line per site, its new-story count at the right; a long name wraps instead of being cut (the minutes went on 22 Dec 2026). */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{
 const b=await chromium.launch();
 for(const [W,sw] of [[1280,'330px'],[1280,'250px'],[1280,'205px'],[412,'320px'],[1280,'150px']]){
  const p=await (await b.newContext({viewport:{width:W,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await mock(p,{n:10});await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started').catch(()=>{});await p.waitForTimeout(300);
  const r=await p.evaluate(async([sw,W])=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const w=ms=>new Promise(r=>setTimeout(r,ms));const now=Date.now();
   document.documentElement.style.setProperty('--sw',sw);
   const names=['TechCrunch','The Verge Review Desk','Ars Technica','BBC World Service News','AP','Wired UK Magazine'];
   S.feeds.slice(0,4).forEach((f,i)=>{f.title=names[i];items[f.id]=Array.from({length:7},(_,k)=>({feedId:f.id,title:'S'+k,link:'https://w.test/'+i+'/'+k,date:now-k*36e5,summary:'x',wc:900}));state[f.id]='ok'});
   S.fcol=S.fcol||{};S.fcol._mf=0;S.fcol._un=0;S.folders.forEach(f=>{S.fcol[f.id]=0});/* My Feeds starts collapsed: open it so the feed rows are there to measure */side();S.sel='all';render();await w(500);if(W<700){try{drawer(true)}catch(e){}}await w(500);await w(200);
   return [...document.querySelectorAll('#side-list .fr')].map(r=>{const t=r.querySelector('.frt'),n=r.querySelector('u'),tr=t.getBoundingClientRect(),nr=n&&n.getBoundingClientRect(),bx=r.getBoundingClientRect();return {name:t.textContent.trim(),h:Math.round(bx.height),cut:t.scrollWidth>t.clientWidth+1,num:n?n.textContent:'',right:nr?Math.round(bx.right-nr.right):-1,over:!!nr&&nr.left<tr.right-1&&nr.top<tr.bottom&&nr.bottom>tr.top&&nr.width>0&&tr.right>nr.left+1}})},[sw,W]);
  const t='['+W+' '+sw+'] ',R=r.filter(x=>x.num);
  ck(t+'rows with a count exist',R.length>=3,JSON.stringify(r).slice(0,300));
  ck(t+'a name is never cut',r.every(x=>!x.cut),JSON.stringify(r.filter(x=>x.cut)));
  ck(t+'the counts line up at the right',new Set(R.map(x=>x.right)).size===1,JSON.stringify(R.map(x=>x.right)));
  ck(t+'a count never sits on a name',R.every(x=>!x.over),JSON.stringify(R.filter(x=>x.over)));
  if(sw!=='150px')ck(t+'a short name takes one line',r.filter(x=>x.name.length<=12).every(x=>x.h<=52),JSON.stringify(r.map(x=>[x.name,x.h])));
  ck(t+'no page errors',!errs.length,errs[0]);await p.close();
 }
 await b.close();console.log(bad?'side_labels '+bad+' FAILED':'side_labels all passed');process.exit(bad?1:0);
})();
