/* Triage + e-ink: While you were away, Send to Kindle, Calm preset, sidebar time labels. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:860}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await mock(p,{n:10});await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started').catch(()=>{});
 const r=await p.evaluate(async()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const w=ms=>new Promise(r=>setTimeout(r,ms));const now=Date.now();const o={};
  const f=S.feeds[0];
  items[f.id]=Array.from({length:12},(_,i)=>({feedId:f.id,title:'Story number '+i+' about topic '+i,link:'https://w.test/'+i,date:now-i*36e5,summary:'x',img:'',wc:690}));
  S.feeds.slice(1).forEach(x=>items[x.id]=[]);state[f.id]='ok';S.read={};
  /* sidebar */
  S.fcol=S.fcol||{};S.fcol._mf=0;S.fcol._un=0;S.folders.forEach(x=>{S.fcol[x.id]=0});/* My Feeds starts collapsed: open it so the rows are there */side();
  render();await w(500);{const row=document.querySelector('.fr[data-sel="s:'+f.id+'"]');o.count=((row&&row.querySelector('u'))||{}).textContent||'';o.mins=!!(row&&/\bmin\b/.test(row.textContent))}S.hideCount=true;render();await w(300);o.hidden=!/\d/.test((document.querySelector('.fr[data-sel="s:'+f.id+'"] u')||{}).textContent||'');S.hideCount=false;render();
  /* catch me up */
  S.sel='today';render();await w(800);o.btns=[...document.querySelectorAll('#grid .dexp')].map(x=>x.textContent);
  /* back after five days: one headline a day under the cover, and one button that reads them */
  const keep=items[f.id];items[f.id]=Array.from({length:70},(_,i)=>({...keep[0],title:'Tale '+['river','mountain','engine','garden','harbor'][i%5]+' chapter '+i,link:'https://w.test/a'+i,date:Date.now()-(1+i%4)*864e5}));S.away={f:Date.now()-6*864e5,t:Date.now()};DGL=[];S.edn=null;for(const k in state)state[k]='ok';render();await w(800);
  const nv=document.querySelector('.dawy');o.away=nv?nv.innerText:'';const cu=document.querySelector('[data-awr]');cu&&cu.click();await w(1200);o.gone=!S.away;
  o.reader=!!document.querySelector('#rd.on');o.ctx=(R.ctx||[]).length;o.ctxMin=(R.ctx||[]).reduce((n,a)=>n+(minsOf(a)||2),0);
  closeRd&&closeRd();await w(300);
  items[f.id]=keep;/* kindle */
  let got=null;const sv=saveFile;saveFile=async(n,bl,x)=>{got={n,x};return true};
  S.kindle='me@kindle.com';DGL=items[f.id].slice(0,3).map(a=>a.link);
  await exKindle([findStory(DGL[0])]);o.kindle=got;saveFile=sv;
  /* calm */
  document.querySelector('#tpre [data-tp="calm"]').click();await w(300);o.calm=document.documentElement.classList.contains('calm');o.font=S.font;
  document.querySelector('#tpre [data-tp="editorial"]').click();await w(300);o.calmOff=!document.documentElement.classList.contains('calm');
  return o});
 ck('a site row shows its new-story count and no minutes',r.count==='12'&&!r.mins,JSON.stringify(r));ck('the number goes with counts hidden',r.hidden);
 ck('While you were away stands under the cover',/^While you were away/.test(r.away),r.away+' '+JSON.stringify(r.btns));ck('its button opens the reader and the block goes',r.reader&&r.gone);
 ck('two to seven stories, one for each day where possible',r.ctx>=2&&r.ctx<=7,JSON.stringify(r));
 ck('Kindle send passes the address',r.kindle&&r.kindle.x&&r.kindle.x.email==='me@kindle.com',JSON.stringify(r.kindle));
 ck('Calm preset sets Atkinson + class',r.calm&&r.font==='hyper');ck('switching away clears Calm',r.calmOff);
 ck('no page errors',errs.length===0,errs.join('|'));
 await b.close();console.log(bad?'FAILED '+bad:'triage all passed');process.exit(bad?1:0);
})();
