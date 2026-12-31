/* Regression (David's recording, 6 Dec 2026, 1.464: 'Text on daily moving around and "translated" keeps appearing and disappearing'). THE SITUATION: translation is on,
   a headline's translation is already known, and the Daily redraws. The redraw printed the original again and the swap came a quarter of a second later, every few
   seconds. The translated headline must be on the page the moment render() returns. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{
 const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:860}})).newPage();
 await p.addInitScript(()=>{window.Capacitor={isNativePlatform:()=>true,Plugins:{CyNative:{info:async()=>({versionCode:99,versionName:'1.84'})},CyTranslate:{detect:async()=>({lang:'fr'}),translate:async o=>({texts:o.texts.map(x=>'EN '+x)})}}}});
 await mock(p,{n:10});await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started').catch(()=>{});
 const r=await p.evaluate(async()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const now=Date.now();
  S.feeds.slice(0,4).forEach((f,fi)=>{items[f.id]=Array.from({length:12},(_,i)=>({feedId:f.id,title:'Histoire '+fi+' '+i+' sur des choses diverses',link:'https://w.test/'+fi+'/'+i,date:now-(i*5+fi)*3600e3,summary:'texte '.repeat(30),img:''}));state[f.id]='ok'});
  S.trg='all';
  const C=trfC();for(const f of S.feeds.slice(0,4))for(const a of items[f.id])C[a.link]={l:'fr',t:'Translated '+a.title.slice(9,12),d:''};
  /* not the very first opening, which waits for the sites before it prints a cover */S.edprev={k:'',l:[]};S.edn=null;S.sel='today';render();
  const g=document.querySelector('#grid'),count=()=>({orig:[...g.querySelectorAll('h2,h3,h4,a,b,span,p,div,strong,em')].filter(e=>!e.firstElementChild&&/^Histoire \d/.test((e.textContent||'').trim())).length,tr:g.querySelectorAll('[data-tr="t"]').length});
  const first=count();render();const again=count();return {first,again}});
 ck('headlines whose translation is known are translated as the page is drawn',r.first.tr>0&&r.first.orig===0,JSON.stringify(r));
 ck('and again on a redraw, with no original showing',r.again.tr>0&&r.again.orig===0,JSON.stringify(r));
 await b.close();console.log('tr_redraw',bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
})();
