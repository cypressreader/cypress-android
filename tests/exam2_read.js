/* 29-30 Dec 2026, the second exam's reading picks: each fault as a small made-up page through the app's own extractor. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}else console.log('ok',n)};
const P=k=>'The committee met on '+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][k%6]+' to discuss the '+['harbor','bridge','library','market','railway','school'][k%6]+' plans, and members asked how the repairs would be paid for before the winter storms arrive on the coast. A vote is expected within weeks, officials said, once the engineers have finished their report.';
const ps=(a,b)=>Array.from({length:b-a},(_,i)=>'<p>'+P(a+i)+'</p>').join(''),page=(body,ld)=>'<html><head><title>Council weighs repairs</title>'+(ld?'<script type="application/ld+json">'+JSON.stringify(ld).replace(/<\//g,'<\\/')+'</script>':'')+'</head><body><article><h1>Council weighs repairs</h1>'+body+'</article></body></html>';
const C={
 code:page(ps(0,2)+'<p>window.videoEmbeds = window.videoEmbeds || [];</p><p>let data = {};</p><p>data.playListId = "683dd703";</p><p>window.videoEmbeds.push({</p><p>});</p>'+ps(2,6)),
 glued:page('<div>x</div>',{'@type':'NewsArticle',headline:'Council weighs repairs',articleBody:ps(0,3)+'<script>var a=1</script><h2>What comes next</h2>'+ps(3,6)}),
 tail:page(ps(0,6)+'<p>Learn more:</p>'),
 heading:page(ps(0,6)+'<h3>In other news…</h3>'),
 colon:page(ps(0,3)+'<p>Three things to know:</p><ul><li>The bridge closes at noon on Friday</li><li>Buses run every ten minutes</li><li>The vote is on Tuesday</li></ul>'+ps(3,6)),
 /* a round-up whose titles are links over two short sentences; the last ones sit in the page's tail, where a lone link is usually 'read more' */
 round:page(ps(0,2)+['Mulled Wine','Hot Toddy','Amaretto Sour','Cosmopolitan','French Martini','Moscow Mule','Whiskey Sour','Classic Mimosa'].map((t,i)=>'<h4><a href="/r'+i+'">'+t+'</a></h4><p>A festive glass for a cold evening by the fire. It takes five minutes, number '+i+'.</p>').join('')),
};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:860}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await mock(p,{n:3});await p.goto('file://'+APP);await p.waitForFunction(()=>typeof fromPage==='function');
 const go=(h,ti)=>p.evaluate(async([h,ti])=>{const f0=fetchText;fetchText=async(u,ok)=>{if(ok)ok(h);return h};S.offline=false;const u='https://w.test/'+Math.random();const f=await fromPage(u,[],'page via ',new AbortController().signal,()=>false);fetchText=f0;if(!f)return null;const n=capParas(cutAppeal(tidy(f.cloneNode(true))));junkClean(n,u);cutAppeal(n);if(typeof lastSweep==='function')lastSweep(n,{title:ti,link:u});return{t:n.textContent.replace(/\s+/g,' '),p:n.querySelectorAll('p').length,h:n.querySelectorAll('h2,h3').length,li:n.querySelectorAll('li').length}},[h,ti||'Council weighs repairs']);
 const r={};for(const k in C)r[k]=await go(C[k]);
 ck('a video player’s code is not part of the story',r.code&&!/videoEmbeds|playListId|\}\);/.test(r.code.t)&&r.code.p>=6,r.code);
 ck('a story that comes as marked-up text keeps its paragraphs',r.glued&&r.glued.p>=6&&/What comes next/.test(r.glued.t)&&!/var a/.test(r.glued.t),r.glued);
 ck('nothing ends on Learn more',r.tail&&!/Learn more/.test(r.tail.t)&&r.tail.p===6,r.tail);
 ck('nothing ends on a bare heading',r.heading&&!/other news/.test(r.heading.t)&&r.heading.p===6,r.heading);
 ck('a line that introduces a list stays',r.colon&&/Three things to know:/.test(r.colon.t)&&r.colon.li===3,r.colon);
 ck('every name in a round-up stays, the last ones too',r.round&&['Mulled Wine','Moscow Mule','Whiskey Sour','Classic Mimosa'].every(n=>r.round.t.includes(n)),r.round);
 /* a reader's report, 29 Dec 2026: a story opened from a bare address had the address as its headline, and a closing quote copied with it broke the link */
 const nt=await p.evaluate(async h=>{const f0=fetchText;fetchText=async(u,ok)=>{if(ok)ok(h);return h};S.offline=false;const l='https://w.test/news/council-weighs-harbor-repairs/';openLink({link:l+'\u201d',title:l+'\u201d'});const first=curA.title,link=curA.link;for(let i=0;i<40&&curA.nt;i++)await new Promise(r=>setTimeout(r,200));fetchText=f0;return{first,link,t:curA.title,tt:(document.querySelector('#rd .tt')||{}).textContent}},page(ps(0,6),{'@type':'NewsArticle',headline:'Council weighs the harbor&#39;s repairs'}));
 ck('a bare address opens as words, then as the page\u2019s own headline',nt.first==='Council weighs harbor repairs'&&nt.link==='https://w.test/news/council-weighs-harbor-repairs/'&&nt.t==="Council weighs the harbor's repairs"&&(nt.tt||"").replace("’","'")===nt.t,nt);
 ck('no errors',!errs.length,errs);
 console.log(bad?bad+' failed':'exam2_read all passed');await b.close();process.exit(bad?1:0)})();
