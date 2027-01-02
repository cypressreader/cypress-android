/* The World Edition's cover on The Daily, and the way back at every step of the magazine (David, 1 and 2 Jan 2027).
   node tests/we_daily_cover.js */
const fs=require('fs'),path=require('path'),{seed,mock,PW}=require('./mock2'),{APP}=require('./env');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{console.log((ok?'ok   ':'FAIL ')+n+(ok?'':' -> '+x));if(!ok)bad++};
const ISS=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/app/world-edition.json'),'utf8'));
(async()=>{const b=await chromium.launch();
 const open=async(w,h,fix)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<600}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await mock(p,{});
  const d=JSON.parse(JSON.stringify(ISS));d.rev=new Date(Date.now()-36e5).toISOString();d.date=d.rev.slice(0,10);if(fix)fix(d);
  await p.addInitScript(([s,d])=>{if(!localStorage.getItem('__k')){localStorage.setItem('__k','1');localStorage.setItem('folio',s);localStorage.setItem('we-ed',d)}},[JSON.stringify(seed(['Alpha','Bravo','Carol','Delta','Echoo'],{sel:'today'})),JSON.stringify(d)]);
  await p.route('**/we-art/**',r=>r.fulfill({contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="1200" height="900" fill="#467"/></svg>'}));await p.goto('file://'+APP);await p.waitForTimeout(3500);return p};
 const go=async(p,s)=>{await p.evaluate(s=>{S.sel=s;render()},s);await p.waitForTimeout(600)};
 const kind=p=>p.evaluate(()=>{const c=document.querySelector('#grid>.dcov');return !c?'none':c.classList.contains('dct-we')?'we':'own'});
 for(const [w,h] of [[412,915],[360,740],[884,1040]]){const N=w+'x'+h+': ',p=await open(w,h);
  ck(N+'a new issue has the cover',await kind(p)==='we',await kind(p));
  const m=await p.evaluate(()=>{const R=q=>{const e=document.querySelector(q);return e?e.getBoundingClientRect():{}},t=document.querySelector('#tabs'),vb=t&&t.offsetHeight?t.getBoundingClientRect().top:innerHeight,c=R('.dcov'),g=R('#grid>.dgp'),b=R('.wcv-b'),n=R('.wcv-new');
   return {btn:b.bottom<=vb,bar:g.top>=c.bottom&&g.top<vb,lab:n.top>=c.top&&n.width>0,name:document.querySelector('#grid>.dgp').textContent,play:!!document.querySelector('.dcov .dplay'),box:document.querySelectorAll('.weobj').length,top:(document.querySelector('.edld .edb')||{}).textContent||'',nest:!!document.querySelector('button button,a button,button a')}});
  ck(N+'its button is on the first screen',m.btn,JSON.stringify(m));ck(N+'the play bar stands under it and can be seen',m.bar&&!m.play,JSON.stringify(m));ck(N+'the bar names itself',/Your Daily/.test(m.name)&&/Play Daily|Keep listening/.test(m.name),m.name);
  ck(N+'New issue, the top story, and no second World Edition box',m.lab&&/top story/.test(m.top)&&!m.box&&!m.nest,JSON.stringify(m));
  await p.evaluate(()=>{LASTSIG='';quietRender();S.weCvS='9';render();S.weCvS='';});await p.waitForTimeout(400);ck(N+'it stays while it is looked at',await kind(p)==='we',await kind(p));
  await go(p,'all');await go(p,'today');ck(N+'not opened, not passed: still there',await kind(p)==='we',await kind(p));
  await p.evaluate(()=>{$('main').scrollTop=1400});await p.waitForTimeout(500);await p.evaluate(()=>{$('main').scrollTop=0});await p.waitForTimeout(300);ck(N+'scrolled past: no change under the eyes',await kind(p)==='we',await kind(p));
  await go(p,'all');await go(p,'today');ck(N+'and the own cover the next time, its bar under it',await kind(p)==='own'&&await p.evaluate(()=>!document.querySelector('.dcov .dgp')&&!!document.querySelector('#grid>.dgp')),await kind(p));
  await p.evaluate(()=>{S.weCvS='';S.sel='all';render();S.sel='today';render()});await p.waitForTimeout(600);
  await p.evaluate(()=>document.querySelector('.wcv-h').click());await p.waitForSelector('.we-sc .we-pg',{timeout:20000});await p.waitForTimeout(1500);ck(N+'a tap anywhere on it opens the magazine',await p.evaluate(()=>S.sel==='we'),'');
  /* the ways back: story, magazine, Contents, cover, out */
  const see=q=>p.evaluate(q=>{const e=[...document.querySelectorAll(q)].find(e=>{const r=e.getBoundingClientRect();return r.width&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight});if(!e)return '';const t=e.textContent.trim();return t},q),tap=async q=>{await p.evaluate(q=>{const e=[...document.querySelectorAll(q)].find(e=>{const r=e.getBoundingClientRect();return r.width&&r.left>=-1&&r.right<=innerWidth+1});if(e)e.click()},q);await p.waitForTimeout(900)},at=q=>p.evaluate(q=>{const e=document.querySelector(q);if(!e)return false;const r=e.getBoundingClientRect();return r.left>=-2&&r.left<innerWidth-2},q);
  ck(N+'the cover closes the book',/Close/.test(await see('.we-cv [data-wex]')),await see('.we-ex'));
  await p.evaluate(()=>{const c=[...document.querySelector('.we-sc').children];WE.go(c.findIndex(x=>x.classList.contains('we-op')),1)});await p.waitForTimeout(900);
  ck(N+'a page leads to Contents',/Contents/.test(await see('[data-wec]')),await see('.we-ex'));await tap('[data-wec]');ck(N+'Contents it is',await at('.we-toc'),'');
  ck(N+'Contents leads to the cover',/Cover/.test(await see('[data-wev]')),await see('.we-ex'));await tap('[data-wev]');ck(N+'the cover it is',await at('.we-cv'),'');
  await p.evaluate(()=>{const T='<p>'+'Words of a long story that goes on for a while. '.repeat(14)+'</p>';for(const x of WE.cur){x.html=T.repeat(14);acPut(x.link,x.html)}weRead(0,-1)});await p.waitForTimeout(1600);
  const s=await p.evaluate(()=>{const v=document.querySelector('.we-sx');if(v)v.scrollTop=700;return !!v});await p.waitForTimeout(300);
  ck(N+'a story leads to the magazine, '+(s?'also far down it':'on its page'),/Magazine/.test(await see('[data-werb]')),await see('.we-ex'));
  ck(N+'its bar fits',await p.evaluate(()=>{const b=document.querySelector('.we-sb').getBoundingClientRect();return [...document.querySelectorAll('.we-sb')][0].querySelectorAll('button').length>2&&[...document.querySelector('.we-sb').querySelectorAll('button')].every(e=>{const r=e.getBoundingClientRect();return !r.width||r.right<=b.right+12&&r.left>=b.left-6&&r.height<30})}),'');
  await tap('[data-werb]');ck(N+'the magazine it is',await p.evaluate(()=>S.sel==='we'&&WE.sp==null&&!document.querySelector('.we-sp')),'');
  await go(p,'today');ck(N+'opened: the own cover is back',await kind(p)==='own',await kind(p));
  await p.evaluate(()=>{S.weCvS='';S.cover=false;S.sel='all';render();S.sel='today';render()});await p.waitForTimeout(500);ck(N+'covers switched off stay off',await kind(p)==='none',await kind(p));
  ck(N+'no errors',!p.errs.length,p.errs.join());await p.context().close()}
 /* 2 Jan 2027: a cover story with a long headline and no picture pushed the button and the play bar off the first screen */
 const LONG='Officials say more strikes are possible as the island’s government acknowledges producing military drones for its own defense';
 for(const pic of [0,1])for(const n of [70,95,LONG.length])await Promise.all([[412,915],[412,820],[360,740],[884,1040]].map(async([w,h])=>{const p=await open(w,h,d=>{const c=e=>{const c=e.cover=e.cover||{},i=c.lead||[e.sections.findIndex(x=>x.stories.length),0],L=e.sections[i[0]].stories[i[1]];c.lead=i;c.mood=pic?'calm':'heavy';L.h=L.t=LONG.slice(0,n).trim();L.photo=null;c.photo=pic?{url:'https://cypressreader.com/app/we-art/x.jpg',credit:'Jane Doe, Wikimedia Commons',w:1600,h:1200,clear:['logo','text','child','body','grief','mugshot'],people:false}:null};Object.values(d.editions).forEach(c)}),N=w+'x'+h+', '+n+' letters, '+(pic?'picture':'no picture')+': ';
  const m=await p.evaluate(()=>{const R=q=>{const e=document.querySelector(q);return e?e.getBoundingClientRect():{}},t=document.querySelector('#tabs'),vb=t&&t.offsetHeight?t.getBoundingClientRect().top:innerHeight;return {no:!!document.querySelector('.dct-we.wcv-no'),we:!!document.querySelector('.dct-we'),btn:Math.round(R('.wcv-b').bottom),bar:Math.round(R('#grid>.dgp').top),vb:Math.round(vb),new:Math.round(R('.wcv-new').bottom),m:Math.round(R('.wcv-m').top),fs:getComputedStyle(document.querySelector('.wcv-h')).fontSize}});
  ck(N+'button and bar on the first screen',m.we&&m.no===!pic&&m.btn<=m.vb&&m.bar<m.vb&&m.m>=m.new,JSON.stringify(m));if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/c-'+w+'x'+h+'-'+n+'-'+pic+'.png'});await p.context().close()}))
 await b.close();console.log(bad?bad+' FAIL(s)':'we_daily_cover: all good');process.exit(bad?1:0)})();
