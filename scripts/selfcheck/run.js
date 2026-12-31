/* THE NIGHTLY SELF-CHECK, PART 1: LOOK AT THE APP.
 *
 * Opens the app in a handful of awkward situations (a small phone, larger text, night, an unusual theme,
 * "Smoother scrolling" on and off, one site only, no sites at all, no connection), walks the main screens in
 * each, photographs every screen and notes what a script can measure for itself: an error, a page that slides
 * sideways, a picture that did not arrive, a screen with nothing on it.
 *
 * It only reports. Nothing here changes the app. `look.js` then shows the photographs to a model, and
 * `page.js` writes the plain-English page.
 *
 *   node scripts/selfcheck/run.js            tonight's eight situations -> selfcheck-out/
 *   DAY=3 node scripts/selfcheck/run.js      the situations of another night (they rotate by the day)
 *   ONLY=2 node scripts/selfcheck/run.js     one situation
 *   PICS=a.jpg,b.jpg ...                    other test pictures (a tall one found the empty first page of 6 Dec 2026)
 *   PROBE='js' ...                           also prints that expression's value on every screen (for chasing a finding)
 */
const fs=require('fs'),path=require('path'),http=require('http');
const {bigText,ROOT}=require('../edition/app');
const PW=require('child_process').execSync('npm root -g').toString().trim()+'/playwright';
const {chromium}=require(PW);
const R=path.resolve(__dirname,'../..'),OUT=path.resolve(process.env.OUT||R+'/selfcheck-out');
const APP=fs.readFileSync(ROOT+'/index.html','utf8');
const VER=(APP.match(/const APP_VERSION='([^']+)'/)||[])[1]||'',LABEL=(APP.match(/APP_LABEL='([^']+)'/)||[])[1]||'';
/* only the themes a reader can still pick: a retired name quietly becomes another theme */
const GONE=new Set([...APP.matchAll(/RETIRED=\{([^}]*)\}/g)].flatMap(m=>[...m[1].matchAll(/(\w+):/g)].map(x=>x[1])));
/* ...and of those, only the ones the PICKER still offers (THEME_KEEP: Cypress, Newsprint, Sepia Rosewood, Black & White) plus High Contrast, the switch under
   Black & White. Slate, Coast, Aurora and Velvet are kept for readers already on them but nobody can choose them any more: until 7 Dec 2026 half of each
   night's situations were photographed in those four, and their findings (a Coast headline, a Coast letter) were chased as if readers saw them. */
const KEEP=eval((APP.match(/THEME_KEEP=(\[[^\]]*\]);/)||[])[1]||'[]');
const THEMES=eval((APP.match(/THEME_NAMES=(\[\[.*?\]\]);/)||[])[1]||'[]').filter(t=>t[0]&&!GONE.has(t[0])&&(!KEEP.length||KEEP.includes(t[0])||t[0]==='contrast'));
const DAY=process.env.DAY!==undefined?+process.env.DAY:Math.floor(Date.now()/864e5);

/* ---- tonight's situations: every night has Smoother scrolling on four times and off four times ---- */
const SCREENS=[['a phone',412,915,2],['a small phone',360,640,2],['the unfolded Fold',859,847,1.5]];
const ZOOMS=[1,1,1.15,1.3];
const SITS=Array.from({length:8},(_,i)=>{const sc=SCREENS[(i+DAY)%3],zoom=ZOOMS[(i*3+DAY)%4],th=THEMES[(DAY*8+i)%THEMES.length];
 return{n:i+1,screen:sc,zoom,dark:(i>>1)%2===1,theme:th,smooth:i%2===0,data:i===6?'one':i===7?'none':'full',offline:i===5}});
const say=s=>s.screen[0]+', '+(s.zoom>1?'text at '+Math.round(s.zoom*100)+'%':'normal text')+', '+(s.dark?'night':'day')+', '+s.theme[1]+' theme, Smoother scrolling '+(s.smooth?'on':'off')
 +(s.data==='one'?', only one site':s.data==='none'?', no sites yet':'')+(s.offline?', then the connection is lost':'');

/* ---- made-up sites: headlines of every awkward length, some stories with no picture ---- */
const NAMES='Harbor Ledger Signal Courier Beacon Dispatch Tribune Herald Gazette Monitor Observer Sentinel Chronicle Journal Panels'.split(' ');/* Panels is a comic: every item is one picture and a caption, and its pages hold no article */
const HEADS=['Council approves the harbor plan after a night of debate','Rain','A very long headline about a regional transport authority that reconsidered its timetable for the third time this year, and what riders in four counties said about it afterwards',
 'Museum reopens its east wing','Why the price of bread moved twice in one month','Q&A: the engineer who rebuilt the bridge','Schools to close early on Friday','Internationalization-heavy Bundesverfassungsgericht ruling surprises observers',
 'Team wins','The quiet return of the night train','Markets steady as talks continue into a second week','“We did not expect this many people,” organizers say'];
/* pictures that look like news pictures: three of the magazine's own paintings (always in the checkout, nothing extra committed). Until
   11 Dec these were screenshots of the app itself, and the model kept reporting the 'cropped title bar' of a screenshot as a fault. */
const ART=(()=>{try{return fs.readdirSync(R+'/docs/app/we-art').filter(f=>/\.jpe?g$/.test(f)).sort().slice(0,3).map(f=>'docs/app/we-art/'+f)}catch(e){return[]}})();
const pics=(process.env.PICS?process.env.PICS.split(','):ART.length===3?ART:['docs/shots/tablet-daily.jpg','docs/shots/tablet-daily.jpg','docs/shots/tablet-daily.jpg'])/* wide pictures, the shape news photographs come in */.map(f=>fs.readFileSync(R+'/'+f));
const para=j=>`<p>Officials said the plan would move ahead despite questions about cost and timing, and several people close to the talks described paragraph ${j} of the agreement as the hardest to settle.</p>`;
const comicXml=nm=>`<?xml version="1.0"?><rss><channel><title>${nm}</title>${Array.from({length:6},(_,i)=>`<item><title>${['Mondays','The Meeting','Deadline','Coffee','Standup','Refactor'][i]}</title><link>https://${nm.toLowerCase()}.test/story-${i}</link><pubDate>${new Date(Date.now()-(i*1440+50)*6e4).toUTCString()}</pubDate><description><![CDATA[<img src="https://${nm.toLowerCase()}.test/img-${i%3}.jpg" alt="A four-panel strip" width="1360" height="850"><p>It was funnier on Friday.</p>]]></description></item>`).join('')}</channel></rss>`;
const feedXml=(nm,k)=>nm==='Panels'?comicXml(nm):`<?xml version="1.0"?><rss xmlns:media="http://search.yahoo.com/mrss/"><channel><title>${nm}</title>${Array.from({length:14},(_,i)=>{const h=HEADS[(i+k*5)%HEADS.length];
 return `<item><title>${h}${i>=HEADS.length?' ('+nm+')':''}</title><link>https://${nm.toLowerCase()}.test/story-${i}</link><pubDate>${new Date(Date.now()-(i*47+k*13)*6e4).toUTCString()}</pubDate><description>${h}. A short summary the site wrote for its own list of stories.</description>${(i+k)%4===3?'':`<media:content url="https://${nm.toLowerCase()}.test/img-${(i+k)%3}.jpg" medium="image" width="1600" height="900"/>`}</item>`}).join('')}</channel></rss>`;
/* the article page carries the SAME headline as its feed item, as real sites do (the app then drops the duplicate). Until 11 Dec it said
   'harbor story-0': that stray heading had to stay with the picture under it, both jumped to page 2 and page 1 of every story looked half blank. */
const headOf=(nm,st)=>{const k=NAMES.findIndex(n=>n.toLowerCase()===nm),i=+String(st).split('-')[1];if(k<0||!(i>=0))return nm+' '+st;const N=NAMES[k];return HEADS[(i+k*5)%HEADS.length]+(i>=HEADS.length?' ('+N+')':'')};
const artHtml=t=>`<html><head><title>${t}</title></head><body><article><h1>${t}</h1><img src="/img-0.jpg" width="1600" height="900">${Array.from({length:18},(_,j)=>para(j)+(j===7?'<h2>What comes next</h2><blockquote>Nobody expected it to take this long.</blockquote>':'')).join('')}</article></body></html>`;

let ZOOM=1;
const serve=()=>new Promise(res=>{const s=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':{'.html':'text/html','.json':'application/json','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});
 if(f.endsWith('index.html'))return r.end(ZOOM>1?bigText(APP,ZOOM):APP);
 fs.createReadStream(f).pipe(r)});s.listen(0,'localhost',()=>res(s))});

/* ---- what a script can see for itself on the screen as drawn ---- */
function measure(){
 const out=[],W=innerWidth,H=innerHeight,se=document.scrollingElement;
 if(se.scrollWidth>W+1)out.push('The page slides sideways: it is '+(se.scrollWidth-W)+' px wider than the screen.');
 const seen=e=>{const b=e.getBoundingClientRect();return b.width>8&&b.height>8&&b.bottom>0&&b.top<H&&b.right>0&&b.left<W&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})};
 const dead=[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getAttribute('src')&&seen(i)).length;
 if(dead)out.push(dead+' picture'+(dead>1?'s':'')+' on screen did not arrive and left a hole.');
 let txt=0;const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;(n=tw.nextNode())&&txt<40;){const t=n.nodeValue.trim();if(t.length>1&&n.parentElement&&seen(n.parentElement))txt+=t.length}
 if(txt<40)out.push('The screen is nearly empty: almost no words are showing.');
 return out}

(async()=>{
 fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
 const srv=await serve(),url='http://localhost:'+srv.address().port+'/index.html',b=await chromium.launch({args:['--font-render-hinting=none']}),shots=[];/* 12 Dec 2026: the GitHub machine snapped letters to whole pixels ('storie s', bolder labels, 'Harb…'); a phone places them smoothly, and so does this */
 for(const s of SITS){
  if(process.env.ONLY&&+process.env.ONLY!==s.n)continue;
  ZOOM=s.zoom;const [,w,h,dsf]=s.screen,t0=Date.now();
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dsf,hasTouch:true,isMobile:w<600,colorScheme:s.dark?'dark':'light'}),p=await ctx.newPage();
  /* a phone's own status bar and gesture bar: without them the Daily's cut-off title was never in a photograph (31 Dec 2026) */await (await ctx.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride',{insets:{top:44,topMax:44,bottom:20,bottomMax:20}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e.message).slice(0,200)));
  let off=false;
  await p.route(/^https?:\/\/(?!localhost)/,r=>{if(off)return r.abort();const u=decodeURIComponent(r.request().url()),m=u.match(/https?:\/\/(\w+)\.test\/(feed|story-\d+|img-(\d))/);if(!m)return r.abort();
   if(m[2]==='feed')return r.fulfill({status:200,contentType:'text/xml',body:feedXml(m[1][0].toUpperCase()+m[1].slice(1),NAMES.findIndex(n=>n.toLowerCase()===m[1]))});
   if(m[3])return r.fulfill({status:200,contentType:'image/jpeg',body:pics[+m[3]%pics.length]});
   return r.fulfill({status:200,contentType:'text/html',body:m[1]==='panels'?'<html><head><title>Panels</title></head><body><div id="comic"><img src="/img-1.jpg" width="1360" height="850"></div><ul><li><a href="/">First</a></li><li><a href="/">Previous</a></li></ul></body></html>':artHtml(headOf(m[1],m[2]))})});
  const names=s.data==='none'?[]:s.data==='one'?NAMES.slice(0,1):NAMES;
  const sd={feeds:names.map((n,i)=>({id:'f'+i,title:n,url:`https://${n.toLowerCase()}.test/feed`,folder:i<4?'d1':''})),folders:names.length>1?[{id:'d1',name:'Tech'}]:[],sel:'today',scroll:'pages',ver:VER,smn:1,intro:false,setall:1,theme:s.theme[0],sch:'sys',smooth:s.smooth};
  await p.addInitScript(sd=>{try{if(!localStorage.getItem('folio'))localStorage.setItem('folio',JSON.stringify(sd))}catch(e){}addEventListener('load',()=>{try{TIPQ.shown=1}catch(e){}})},sd);
  await p.goto(url);await p.waitForTimeout(2500);await p.click('text=Get started',{timeout:800}).catch(()=>{});
  if(names.length)await p.waitForFunction(n=>typeof items!=='undefined'&&Object.keys(items).length>=n,names.length,{timeout:60000}).catch(()=>errs.push('The sites did not all load within a minute.'));
  await p.waitForTimeout(3500);
  const shot=async(key,what)=>{await p.waitForTimeout(1200);const f=String(s.n).padStart(2,'0')+'-'+key+'.jpg';if(process.env.PROBE){console.log(f+': '+JSON.stringify(await p.evaluate(process.env.PROBE).catch(e=>String(e.message))));await p.waitForTimeout(300)}await p.screenshot({path:path.join(OUT,f),type:'jpeg',quality:72});
   let found=[];try{found=await p.evaluate(measure)}catch(e){found=['The screen could not be measured: '+String(e.message).slice(0,120)]}
   shots.push({file:f,situation:s.n,screen:what,found});};
  const step=async(fn,...a)=>{try{await p.evaluate(fn,...a)}catch(e){errs.push('A step of the walk failed: '+String(e.message).slice(0,160))}};
  await step(()=>{S.sel='today';render();scrollTo(0,0)});await shot('daily','The Daily, at the top');
  if(names.length){
   await p.mouse.move(Math.min(w/2,150),h/2);/* on a wide screen the list is the left-hand column */for(let i=0;i<6;i++){await p.mouse.wheel(0,h*.3);await p.waitForTimeout(120)}await shot('daily-lower','The Daily, a screen or two down');
  }
  await step(()=>{S.sel='all';render();scrollTo(0,0)});await shot('all','All Stories');
  if(names.length){
   if(s.offline){off=true;await ctx.setOffline(true)}
   try{/* the first card may sit under the bar at the foot of the screen: bring one to the middle, then tap it */const at=await p.evaluate(()=>{const c=[...document.querySelectorAll('#grid .card')].find(c=>c.offsetHeight>40&&c.checkVisibility());c.scrollIntoView({block:'center'});const b=(c.querySelector('h2,h3,.tx')||c).getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]});await p.waitForTimeout(500);await p.touchscreen.tap(at[0],at[1]);await p.waitForFunction(()=>document.querySelector('#rd.on'),null,{timeout:4000});if(!s.offline)await p.waitForFunction(()=>document.querySelectorAll('#sheet p').length>3,null,{timeout:8000}).catch(()=>errs.push('The story\'s text had not arrived 8 seconds after it was opened.'));await p.waitForTimeout(2500);await shot('story',s.offline?'A story opened with no connection':'A story, first page');await step(()=>history.back());await p.waitForTimeout(900)}catch(e){errs.push('No story card could be tapped in All Stories.')}
   await step(()=>openSearch(true));await p.keyboard.type('council',{delay:30}).catch(()=>{});await shot('search','Search, looking for "council"');await step(()=>openSearch(false));
  }
  if(names.includes('Panels')&&!s.offline){await step(()=>{const a=Object.values(items).flat().find(a=>/panels\.test/.test(a.link));if(!a)throw new Error('no comic item');openReader(a)});await p.waitForTimeout(4500);await shot('comic','A comic strip opened (one picture and a caption; there is no article)');await step(()=>history.back());await p.waitForTimeout(900)}
  if(names.length&&!s.offline&&s.n%4===1){/* a right-to-left story: letters joined, lines from the right, the picture and the byline where they belong */
   await step(()=>{const b=Object.values(items).flat().find(a=>a.img&&!a.audio),p='<p>قال المتحدث باسم المجلس إن الاجتماع ناقش آخر التطورات في المدينة، وأكد ضرورة التوصل إلى اتفاق شامل يضمن حماية السكان وعودة الخدمات في أقرب وقت ممكن.</p>',a=Object.assign({},b,{link:'https://x.test/arabic',title:'مجلس المدينة يدعو إلى فتح الجسر القديم قبل نهاية العام',summary:'دعا المجلس في اجتماعه إلى تحرك عاجل لإصلاح الطريق.',by:'أحمد محمد',html:p.repeat(14)});acPut(a.link,a.html);items[a.feedId].unshift(a);openReader(a)});
   await p.waitForTimeout(4500);await shot('arabic','A story in Arabic, which reads from right to left');await step(()=>history.back());await p.waitForTimeout(900)}
  await step(()=>{S.sel='saved';render();scrollTo(0,0)});await shot('saved','Saved stories, with nothing saved');
  await step(()=>document.querySelector('#gear').click());await shot('settings','Settings');
  s.errors=[...new Set(errs)];s.says=say(s);s.secs=Math.round((Date.now()-t0)/1000);
  console.log('situation '+s.n+': '+s.says+' - '+shots.filter(x=>x.situation===s.n).length+' screens, '+s.errors.length+' errors, '+s.secs+' s');
  await ctx.close();
 }
 await b.close();srv.close();
 fs.writeFileSync(path.join(OUT,'run.json'),JSON.stringify({at:new Date().toISOString(),app:LABEL,web:VER,day:DAY,situations:SITS.filter(s=>s.says).map(s=>({n:s.n,says:s.says,errors:s.errors})),shots},null,1));
 console.log('self-check: '+shots.length+' screens photographed, '+shots.reduce((n,x)=>n+x.found.length,0)+' things measured wrong, '+SITS.reduce((n,s)=>n+(s.errors||[]).length,0)+' errors -> '+OUT);
})();
