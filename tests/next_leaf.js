/* The next story's cover on the last spread (two-page screens). David's Fold recording, 22 Dec 2026: it says "Turn the page" but a swipe on it did nothing, and it could stand alone beside an empty page. Many story lengths, each swiped with a real finger. */
const {APP}=require('./env');const {PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,c,x='')=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)))};
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1000,height:1040},hasTouch:true,isMobile:true}),p=await ctx.newPage();p.on('pageerror',e=>ck('no page error',false,e.message));
 await ctx.route(/^https?:/,r=>r.abort());
 await p.addInitScript(require_ver=>{if(!localStorage.getItem('folio'))localStorage.setItem('folio',JSON.stringify({feeds:[{id:'p1',title:'Site',url:'https://s.test/rss',folder:''}],folders:[],ver:require_ver,smn:1,sel:'s:p1',onboarded:1,intro:false,setall:1,scroll:'pages',tips:{}}))},require('fs').readFileSync(APP,'utf8').match(/APP_VERSION='([^']+)'/)[1]);
 await p.goto('file://'+APP);await p.waitForTimeout(1500);const cdp=await ctx.newCDPSession(p);
 const swipe=async(x0,x1,y)=>{const t=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await t('touchStart',x0);for(let i=1;i<=8;i++){await t('touchMove',x0+(x1-x0)*i/8);await p.waitForTimeout(12)}await t('touchEnd')};
 const open=n=>p.evaluate(async n=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const w=ms=>new Promise(r=>setTimeout(r,ms));if(document.querySelector('#rd.on')){closeRd();await w(350)}S.scroll='page';S.read={};
  items.p1=[0,1,2].map(i=>({feedId:'p1',title:'Story '+n+' number '+i,link:'https://s.test/'+n+'/'+i,date:Date.now()-i*36e5,html:Array.from({length:i?12:n},(_,k)=>'<p>Paragraph '+k+' of the story, with words enough to fill three lines or so of the column. '+'More words here. '.repeat(6)+'</p>').join(''),summary:'S',img:''}));state.p1='ok';S.sel='s:p1';render();R.keepCtx=true;R.ctx=items.p1;openReader(items.p1[0]);await w(1300);
  /* a slow machine is still laying the story out: wait until its pages stop changing, as a reader would */let was='',same=0;for(let i=0;i<80&&same<8;i++){const x=[curA&&curA.link,R.np,R.pg,!!document.querySelector('.cols>.nxl'),R.busy].join();same=x===was?same+1:0;was=x;await w(100)}
  const c=document.querySelector('.cols');R.pg=R.np-1;show();await w(250);const v=document.querySelector('#rd .view').getBoundingClientRect(),mid=v.left+v.width/2,l=document.querySelector('.cols>.nxl');
  const inHalf=(a,z)=>[...c.querySelectorAll('.body>*,.body .rfoot *,:scope>.orig,:scope>.hsf,.tt')].some(e=>!e.closest('.nxl')&&[...e.getClientRects()].some(q=>q.width>4&&q.height>4&&q.left>=a-4&&q.left<z-20));
  const q=l&&l.getBoundingClientRect();return{leaf:!!l,left:inHalf(v.left,mid),np:R.np,cpv:R.cpv,vert:isVert(),on:l?[q.left,q.right,mid]:0}},n);
 let leaves=0,none=0,alone=[],stuck=[],flap=[];
 for(let n=4;n<=26;n+=2){const r=await open(n);if(n===4)ck('two pages side by side',r.cpv===2&&!r.vert,r);if(!r.left)alone.push([n,r]);
  const again=await p.evaluate(async()=>{const a=[R.np,!!document.querySelector('.cols>.nxl')];for(let i=0;i<3;i++){relayout();await new Promise(r=>setTimeout(r,60))}return JSON.stringify(a)===JSON.stringify([R.np,!!document.querySelector('.cols>.nxl')])});if(!again)flap.push(n);
  if(r.leaf){leaves++;if(leaves<=4){const b4=await p.evaluate(()=>[(R.pg=R.np-1,show(),0),R.busy,!!R.T,R.pg,R.np]);await swipe(860,600,500);await p.waitForFunction(u=>curA&&curA.link===u,'https://s.test/'+n+'/1',{timeout:3000}).catch(()=>{});const l=await p.evaluate(()=>curA.link);if(l!=='https://s.test/'+n+'/1')stuck.push([n,l,b4])}}else none++}
 console.log('     leaf on '+leaves+' of '+(leaves+none)+' story lengths');
 ck('the leaf was met',leaves>=3,leaves);ck('it never stands beside an empty page',!alone.length,alone);ck('a swipe on it opens the next story',!stuck.length,stuck);ck('laying out again changes nothing',!flap.length,flap);
 /* back, a key and a tap */
 /* the design of a story varies with what was opened before it, so opening the same one again may give it no leaf: each check acts on the opening that met one */
 const leafed=async()=>{for(let k=4;k<=30;k++)if((await open(k)).leaf)return k;ck('a story with a leaf was found',false)};await leafed();
 const pg=await p.evaluate(()=>R.pg);if(pg>0){await swipe(600,860,500);await p.waitForTimeout(1100);ck('a swipe the other way turns back a page',await p.evaluate(()=>R.pg)===pg-1&&await p.evaluate(()=>curA.link.endsWith('/0')),await p.evaluate(()=>[R.pg,curA.link]))}
 await leafed();await p.evaluate(()=>go(1));await p.waitForFunction(()=>curA.link.endsWith('/1'),null,{timeout:6000}).catch(()=>{});ck('one page turn by key opens it',await p.evaluate(()=>curA.link.endsWith('/1')));
 await leafed();await p.touchscreen.tap(760,500);await p.waitForFunction(()=>curA.link.endsWith('/1'),null,{timeout:6000}).catch(()=>{});ck('a tap still opens it',await p.evaluate(()=>curA.link.endsWith('/1')));
 /* 22 Dec 2026, 14 errors from a Fold on 1.504 ('mkBox: path gone'): a spread whose left half is blank must still make its turning copies */
 await open(14);const bl=await p.evaluate(()=>{const c=document.querySelector('.cols');c.querySelectorAll('.nxl').forEach(x=>x.remove());R.np++;const e=document.createElement('button');e.className='nxl';e.textContent='x';e.style.cssText=`left:${(R.np-1)*R.step+R.step/2}px;width:300px`;c.append(e);CUT={k:'',m:{}};try{const v=mkBox(R.np-1,0,0,'L');return v.querySelector('.nxl')?'shows the other half':'ok'}catch(x){return x.message}});ck('a blank half page turns too',bl==='ok',bl);
 console.log(bad?bad+' FAILED':'all ok');await b.close();process.exit(bad?1:0)})();
