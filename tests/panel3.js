/* 27 Dec 2026, panel review, round 5: the days a reader was away come from the back issues, All Stories is built before it is asked for, the split view's right page follows the page on the left,
   the magazine's name fits the page at large text, and the morning page says what to do when the report box cannot be read. */
const {APP}=require('./env');const {mock,seed,PW}=require('./mock');const {chromium}=require(PW);const fs=require('fs'),path=require('path');
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:412,height:915}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await mock(p,{n:6});
 await p.addInitScript(s=>{if(!localStorage.getItem('folio'))localStorage.setItem('folio',JSON.stringify(s))},{...seed(['Alpha','Beta']),sel:'today',scroll:'pages'});
 await p.goto('file://'+APP);await p.waitForFunction(()=>typeof items!=='undefined'&&Object.values(items).flat().length>8);await p.waitForTimeout(800);
 const a=await p.evaluate(()=>{const key=n=>new Date(Date.now()-n*864e5).toLocaleDateString('en-CA'),W=['harbor bridge reopens','senate passes budget','volcano wakes again','museum finds painting','rail strike ends','probe reaches comet'];
  for(const n of [4,3,2])WEKP.push({date:key(n),rev:key(n)+'T12:00',editions:[{id:'us',sections:[{name:'World',stories:[0,1].map(i=>({t:W[(n-2)*2+i]+' after a long wait',l:'https://desk.test/'+n+'-'+i,o:'The Desk '+n+i,n:9-i,dek:'What happened.'}))}]}]});
  DOLK='';S.away={f:Date.now()-5*864e5,t:Date.now()};const l=awayList();return{days:[...deskOld().keys()].length,back:l.filter(x=>x.wed).length,top:l.filter(x=>x.wed).every(x=>/-0$/.test(x.link)),html:/9 outlets/.test(awayHtml()),find:!!deskFind('https://desk.test/3-0')}});
 ck('days away are filled from the back issues, the biggest story of each',a.days>=3&&a.back>=3&&a.html&&a.find,JSON.stringify(a));
 const w=await p.evaluate(()=>{S.away=null;S.sel=_lastSel='today';render();const g=document.querySelector('#grid').className;const before=document.querySelector('#grid').innerHTML.length;allWarm();return{sel:S.sel,same:document.querySelector('#grid').className===g,html:Math.abs(document.querySelector('#grid').innerHTML.length-before)}});
 ck('All Stories is built ahead and The Daily stays put',w.sel==='today'&&w.same&&w.html<400,JSON.stringify(w));
 const s=await p.evaluate(()=>{S.sel='all';const c=speList()[0];S.sel='today';const d=speList()[0];return{all:c&&c.link,day:d&&d.link}});
 ck('beside The Daily the right page leads with another story',s.day&&s.day!==s.all,JSON.stringify(s));
 const f=await p.evaluate(()=>{const d=document.createElement('div');d.className='we-sc';d.innerHTML='<section class="we-pg we-cv" style="width:300px"><h2 class="we-m" style="font-size:200px;white-space:nowrap;display:block">CyPress</h2></section>';document.body.append(d);weFitAll();const m=d.querySelector('.we-m'),r=document.createRange();r.selectNodeContents(m);const w=r.getBoundingClientRect().width;d.remove();return Math.round(w)});
 ck('the magazine’s name fits a narrow cover',f>0&&f<=300,f);
 /* the self-check's three leftovers, 27 Dec: a byline in the story's own language, a wrapped footer lined up, the cover inside its column on the Fold */
 const l=await p.evaluate(()=>{const n=new Date();return{ar:rdWhen(n,rtlLg('مجلس المدينة')),he:rtlLg('הגשר הישן'),fa:rtlLg('گزارش'),en:rdWhen(n,rtlLg('The bridge'))}});
 ck('a story in Arabic says its time in Arabic, one in English in English',/^اليوم، /.test(l.ar)&&!/Today|AM|PM/.test(l.ar)&&l.he==='he'&&l.fa==='fa'&&/^Today, /.test(l.en),JSON.stringify(l));
 await p.setViewportSize({width:859,height:847});await p.waitForTimeout(900);
 const o=await p.evaluate(()=>{const g=document.querySelector('#grid').getBoundingClientRect(),c=document.querySelector('.dcov').getBoundingClientRect(),t=document.createElement('article');t.className='card';t.innerHTML='<div class="tx"><div class="cfoot"><time>1 hr ago</time><span class="pw tr">+13 more sites</span></div></div>';document.querySelector('#grid').append(t);const f=t.querySelector('.cfoot'),r=[getComputedStyle(f).rowGap,getComputedStyle(f.lastChild).columnGap];t.remove();return{l:c.left-g.left,r:g.right-c.right,f:r}});
 ck('on the Fold the cover stays inside its column',o.l>-1&&o.r>-1&&Math.abs(o.l-o.r)<2,JSON.stringify(o));ck('a footer in two lines sits close and starts level',o.f[0]==='4px'&&/^0|normal/.test(o.f[1]),o.f);
 /* David, 28 Dec (Fold, Dynamic): three text stories side by side, one a solid box and two bare */
 const k=await p.evaluate(()=>{const d=document.createElement('div');d.className='fd-decks';d.style.cssText='--n:3';d.innerHTML='<a class="cvlead fd-deck" href="#"><small><i>Alpha</i> · <time>1 hr ago</time></small><b>One</b></a>'.repeat(3);document.querySelector('#grid').append(d);const r=[...d.children].map(e=>{const g=getComputedStyle(e);return g.backgroundImage+g.backgroundColor+g.color+g.paddingLeft+g.borderTopColor});d.remove();return r});
 ck('text stories side by side all look alike',k.length===3&&new Set(k).size===1&&/^none/.test(k[0]),k);
 ck('no page errors',!errs.length,errs[0]);await b.close();
 const now=fs.readFileSync(path.resolve(__dirname,'../scripts/now.js'),'utf8');ck('the morning page tells what to do about the report box',/To do:/.test(now)&&/INSIGHTS_COUNT_KEY/.test(now));
 /* the worker's second key opens counts, nothing else */
 const tmp=path.join(require('os').tmpdir(),'sw-'+process.pid+'.mjs');fs.copyFileSync(path.resolve(__dirname,'../docs/worker/share-worker.js'),tmp);const wk=(await import(tmp)).default;fs.unlinkSync(tmp);
 const kv={'r:1:a':'{"st":"fixed","text":"SECRETWORDS"}','r:2:b':'{"text":"SECRETWORDS"}'},env={INSIGHTS_KEY:'full',INSIGHTS_COUNT_KEY:'count',STATS:{list:async({prefix})=>({keys:Object.keys(kv).filter(k=>k.startsWith(prefix)).map(name=>({name})),list_complete:true}),get:async k=>kv[k]||null,put:async()=>{throw new Error('wrote')}}};
 const ask=(k,o)=>wk.fetch(new Request('https://cypressreader.com/api/insights',{headers:{authorization:'Bearer '+k},...o}),env,{waitUntil(){}});
 const c=await ask('count'),t=await c.text();ck('the count key reads how many reports are open, not what they say',c.status===200&&JSON.parse(t).reports.length===2&&JSON.parse(t).reports[1].st==='new'&&!/SECRET/.test(t),c.status+' '+t.slice(0,120));
 ck('a wrong key, and the count key trying to change something, are refused',(await ask('nope')).status===401&&(await ask('count',{method:'POST',body:'{"t":1,"st":"fixed"}'})).status===401);
 console.log(bad?'panel3 '+bad+' FAILED':'panel3 all passed');process.exit(bad?1:0)})();
