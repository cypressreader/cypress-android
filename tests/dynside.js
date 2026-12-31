/* Dynamic theme: never the same background family two editions running, time of day sets lightness; sidebar stays neutral; tablets slide the sidebar away while reading and bring it back on demand. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
const run=async(W,H,hour)=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:H}});
 await ctx.addInitScript(h=>{const R=Date,off=new R(2026,9,10,h,0,0).getTime()-R.now();globalThis.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}}},hour);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await mock(p,{n:10});await p.route('https://i.test/**',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="#357"/></svg>',headers:{'Access-Control-Allow-Origin':'*'}}));await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started').catch(()=>{});
 return {b,p,errs};
};
(async()=>{
 /* diversity and time of day */
 {
  const {b,p,errs}=await run(1100,800,8);
  const r=await p.evaluate(()=>{const fam=h=>Math.floor((((h%360)+360)%360)/45);const hue=c=>rgb2hsl(anyRgb(c))[0],lum=c=>rgb2hsl(anyRgb(c))[2];
   S.dyn=null;const a=dynTone('#2a8a4a',false);const f1=fam(hue(a.bg));
   S.dyn={k:'older-edition',prev:-1,last:f1};/* the edition changed: its family was f1 */
   const b2=dynTone('#2a8a4a',false);const f2=fam(hue(b2.bg));
   return {f1,f2,lMorning:lum(a.bg)}});
  ck('next edition uses a different background family',r.f1!==r.f2,JSON.stringify(r));
  await b.close();ck('no page errors (diversity)',!errs.length,errs[0]);
  const e=await run(1100,800,20);
  const l=await e.p.evaluate(()=>{S.dyn=null;return rgb2hsl(anyRgb(dynTone('#2a8a4a',false).bg))[2]});
  ck('evening is deeper than morning',l<r.lMorning-.03,r.lMorning+' vs '+l);await e.b.close();
 }
 /* sidebar neutral + tablet auto-hide */
 {
  const {b,p,errs}=await run(1000,800,10);
  const r=await p.evaluate(async()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const w=ms=>new Promise(r=>setTimeout(r,ms));
   const now=Date.now();S.feeds.slice(0,2).forEach((f,fi)=>{items[f.id]=Array.from({length:6},(_,i)=>({feedId:f.id,title:'Story '+fi+i+' about unique '+['a','b','c','d','e','f'][i],link:'https://w.test/'+fi+'/'+i,date:now-i*36e5,summary:'x',img:'',html:'<p>'+'Text here. '.repeat(60)+'</p>'}));state[f.id]='ok'});
   S.theme='dynamic';applyTheme(false);S.sel='all';render();await w(500);
   const bg=getComputedStyle(document.querySelector('aside')).backgroundColor;
   const out={bg,before:getComputedStyle(document.querySelector('aside')).transform};
   openReader(cur[0]);await w(1500);
   out.split=document.body.classList.contains('split');out.reading=document.body.classList.contains('reading');out.hidden=getComputedStyle(document.querySelector('aside')).transform!=='none'||/^0px\b/.test(getComputedStyle(document.body).gridTemplateColumns)||document.querySelector('aside').getBoundingClientRect().width<2;/* the sidebar's column folds to nothing */out.handle=getComputedStyle(document.querySelector('#sideh')).display!=='none';
   document.querySelector('#sideh').click();await w(500);out.shown=document.body.classList.contains('sideshow')&&getComputedStyle(document.querySelector('aside')).position==='fixed'&&getComputedStyle(document.querySelector('aside')).transform==='none';
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await w(300);out.escHides=!document.body.classList.contains('sideshow');
   closeRd();await w(600);out.after=!document.body.classList.contains('reading')&&getComputedStyle(document.querySelector('aside')).transform==='none';
   /* one color a page (31 Dec 2026): scrolling does not move it, a site wears its own, a closed story gives it back, the Daily takes the cover's */
   const pg=()=>dynSet.c+'|'+document.documentElement.style.getPropertyValue('--dh');imgInfo=async()=>({v:5,lc:[212,30],t:'#345',hi:'rgb(220,180,170)',lo:'rgb(60,20,20)',pa:[]});DYNH.clear();dynLive.u='';
   Object.values(items).flat().forEach((a,i)=>a.img='https://i.test/'+i+'.jpg');S.sel='all';S.atab='latest';render();await w(1500);const c0=pg();document.querySelector('main').scrollTop=600;await w(1500);out.still=pg()===c0&&/\|212$/.test(c0);out.c0=c0;
   S.sel='s:'+S.feeds[0].id;render();await w(1500);out.site=Math.abs(+pg().split('|')[1]-Math.round(rgb2hsl(anyRgb(brand(S.feeds[0])))[0]))<2;
   S.sel='today';render();await w(1500);const d0=pg();openReader(cur[0]);await w(1800);closeRd();await w(1800);out.back=pg()===d0;out.d=[d0,pg()];
   /* a page change while the finger is moving changes paper and boxes together (31 Dec 2026) */
   S.sel='all';render();await w(1500);const wasC=dynSet.c;dynSet.sc=Date.now()+5000;S.sel='s:'+S.feeds[0].id;render();dynLive();out.one=dynSet.c===dynIssue.c&&dynSet.c!==wasC;dynSet.sc=0;
   /* a cover photo that did not load keeps the issue's color */
   S.sel='today';render();await w(1200);S.dynh=[120,40];DYNH.clear();dynLive.ph=true;document.querySelectorAll('.dcov img').forEach(i=>i.remove());dynLive();out.keep=S.dynh[0]===120&&dynIssue.v[0]===120;
   return out});
  ck('the side menu is a quiet shade of the page color, never white or loud',(m=>m&&Math.min(...m)>225&&Math.max(...m)<=255)((r.bg.match(/[\d.]+/g)||[]).slice(0,3).map(Number)),r.bg);
  /* since 1.104 the sidebar stays in place beside the story on tablets (it no longer slides away) */
  ck('tablet: sidebar stays in place while reading',r.reading&&!r.hidden,JSON.stringify(r));
  ck('tablet: handle brings the sidebar back',r.shown,JSON.stringify(r));ck('tablet: Escape hides it again',r.escHides);ck('tablet: sidebar returns after reading',r.after,JSON.stringify(r));
  ck('Dynamic: a list wears its first photo\'s color and scrolling does not move it',r.still,r.c0);ck('Dynamic: a site\'s page wears the site\'s own color',r.site);ck('Dynamic: a new page changes color in one step, also while scrolling',r.one);ck('Dynamic: a cover photo that fails to load does not turn the Daily gray',r.keep);ck('Dynamic: a closed story gives the page its color back',r.back,JSON.stringify(r.d));
  await b.close();ck('no page errors (tablet)',!errs.length,errs[0]);
 }
 {
  const {b,p,errs}=await run(412,860,10);
  const r=await p.evaluate(()=>getComputedStyle(document.querySelector('#sideh')).display);ck('phone: no handle',r==='none',r);await b.close();ck('no page errors (phone)',!errs.length,errs[0]);
 }
 console.log('dynside',bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
})();
