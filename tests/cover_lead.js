/* Today cover follow-up: the cover leads full-bleed at every width, admin chrome is one quiet line beneath it, the cover story appears once. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{
 const b=await chromium.launch();
 for(const [W,H] of [[1180,820],[1024,768],[412,860]])for(const t of ['photo','type','min']){
  const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await mock(p,{n:10});await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started').catch(()=>{});await p.waitForTimeout(400);
  const r=await p.evaluate(async([t])=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const w=ms=>new Promise(r=>setTimeout(r,ms));const now=Date.now();
   S.feeds.slice(0,4).forEach((f,fi)=>{items[f.id]=Array.from({length:16},(_,i)=>({feedId:f.id,title:'Distinct headline '+i+' feed'+fi+' sub'+(i*7+fi),link:'https://w.test/'+fi+'/'+i,img:t!=='photo'?'':'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#468"/></svg>'),date:now-(i*55+fi*9)*6e4,summary:'A long enough summary of this story to count as a lede for sure here, with several words.'}))});
   const d0=new Date();if(d0.getHours()<5)d0.setDate(d0.getDate()-1);/* the app's day starts at 05:00 */const n=Math.floor(Date.UTC(d0.getFullYear(),d0.getMonth(),d0.getDate())/864e5);S.cvt={n,t,p:''};S.sel='today';render();await w(1300);
   const g=document.querySelector('#grid'),cv=g.querySelector(':scope>.dcov'),o={};
   o.cover=!!cv;o.noPane=!g.querySelector('.d2,.d2l,.d2r');
   const main=document.querySelector('main').getBoundingClientRect(),cr=cv?cv.getBoundingClientRect():{width:0,height:0};
   o.bleed=cr.width>=Math.min(main.width-(edOn()?32:0),720)-4;/* Cypress: a rounded card lined up with the story cards, 30 Dec 2026 *//* the cover is capped at 720px and centered on wide screens */o.tall=cr.height>=Math.min(innerHeight*.6,500);o.cls=cv&&cv.className.includes('dct-'+t);
   let nx=cv&&cv.nextElementSibling;while(nx&&nx.matches('.dcv-low,.dgp'))nx=nx.nextElementSibling;/* covers 1: on a phone the smaller headlines stand between the two *//* road to 9, 30 Dec 2026: the news comes right after the cover, and the quiet line stands after the front page's stories */const dm=g.querySelector(':scope>.dmeta');o.meta=!!(nx&&nx.matches('.dsec2,.eds')&&dm&&g.querySelectorAll('.dmeta').length===1&&nx.compareDocumentPosition(dm)&4);
   o.metaH=dm?dm.getBoundingClientRect().height:999;
   o.loose=[...g.querySelectorAll(':scope>.dateline,:scope>.dexp,:scope>.dtd')].length;/* the play bar stands under the cover by design (2 Jan 2027) */
   o.btns=[...g.querySelectorAll('.dmeta .dma .dexp')].filter(b=>{const r=b.getBoundingClientRect();return r.width>20&&r.height>10&&r.right<=innerWidth+1&&r.left>=0}).length;
   const lead=cur[0];o.once=[...g.querySelectorAll('.droy, .droy-k')].length===0&&[...g.querySelectorAll('a,h2,h3')].filter(a=>!cv.contains(a)&&a.textContent.trim()===lead.title).length===0;
   o.names=[...g.querySelectorAll('.dmeta .dma .dexp')].map(b=>b.textContent+'/'+(b.getAttribute('aria-label')||'')).join('|');const d=g.querySelector('.dmeta details');o.ed=edOn();o.ten=!!(d&&d.querySelector('[data-ten]'));d&&(d.open=true);await w(100);o.openOk=!d||d.querySelector('.dmb').children.length>=1;
   return o},[t]);
  const tag='['+W+' '+t+'] ';
  ck(tag+'cover is full-bleed and leads',r.cover&&r.bleed&&r.tall&&r.noPane&&r.cls,JSON.stringify(r));
  ck(tag+'admin chrome is one quiet line',r.meta&&r.metaH<200&&r.loose===0&&r.btns===(r.ed?0:1),JSON.stringify(r));/* one action on the line, the rest under More */
  ck(tag+'Share cover is still under More',await p.evaluate(()=>!!document.querySelector('.dmeta details [data-edshare]')));
  /* 30 Dec 2026, four experts: in the planned Daily (Cypress) it stands inside the closed line 'More in this edition' */ck(tag+'the 10-minute version is there'+(r.ed?' under More in this edition':' without opening anything: '+r.names),r.ed?r.ten:/10-minute version/.test(r.names));ck(tag+'rest folds away',r.openOk);ck(tag+'cover story appears once',r.once);ck(tag+'no page errors',errs.length===0,errs.join('|'));
  await p.close();
 }
 await b.close();console.log(bad?'FAILED '+bad:'cover_lead all passed');process.exit(bad?1:0);
})();
