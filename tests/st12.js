const {APP}=require('./env');
const {mock,seed,PW}=require('./mock');const {chromium}=require(PW);
let pass=0,fail=0;const log=[];const ck=(n,c,x='')=>{if(c)pass++;else{fail++;log.push(`FAIL ${n} ${x}`)}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
await mock(p,{n:6});await p.goto('file://'+APP);await p.waitForTimeout(1500);
const R=await p.evaluate(async()=>{
 const mk=(n,old,txt)=>Array.from({length:n},(_,i)=>({title:'Story '+i,link:'https://x.test/'+i,date:Date.now()-(old?400*864e5:3600e3*i),html:txt||'short'}));
 const frag=h=>{const d=document.createElement('div');d.innerHTML=h;const f=document.createDocumentFragment();while(d.firstChild)f.append(d.firstChild);return f};
 const long='<p>'+'A real paragraph of reporting with many words in it. '.repeat(20)+'</p>';
 const linkList='<p><a href="https://a.test">First great article</a> <a href="https://b.test">Second great article</a></p>'.repeat(8);
 const out={};const orig=window.getFull;
 window.getFull=async()=>frag(long);out.good=(await feedIssues(mk(6,false))).map(i=>i.k);
 window.getFull=async()=>frag(linkList);out.links=(await feedIssues(mk(6,false))).map(i=>i.k);
 window.getFull=async()=>frag('<p>Advertise here with Carbon Ads. Socials &amp; More. This site is made possible by member support. '+'x '.repeat(80)+'</p>');out.junk=(await feedIssues(mk(6,false))).map(i=>i.k);
 window.getFull=async()=>null;out.unread=(await feedIssues(mk(6,false))).map(i=>i.k);
 window.getFull=async()=>frag('<p>A line.</p>');out.thin=(await feedIssues(mk(6,false))).map(i=>i.k);
 window.getFull=async()=>frag(long);out.stale=(await feedIssues(mk(6,true))).map(i=>i.k);
 window.getFull=async()=>{throw new Error('x')};out.err=(await feedIssues(mk(6,false))).map(i=>i.k);
 window.getFull=async()=>null;out.richFeed=(await feedIssues(mk(6,false,'<p>'+'Full text in the feed itself. '.repeat(80)+'</p>'))).map(i=>i.k);
 window.getFull=orig;return out});
ck('normal site: no warning',R.good.length===0,JSON.stringify(R.good));
ck('list of links is flagged',R.links.includes('links'));
ck('footer page is flagged',R.junk.includes('junk'));
ck('unreadable articles flagged',R.unread.includes('unread'));
ck('very short posts flagged',R.thin.includes('thin'));
ck('stale site flagged',R.stale.includes('stale'));
ck('a failing check never warns',R.err.length===0,JSON.stringify(R.err));
ck('feed with full text in the feed is not tested against the page',R.richFeed.length===0,JSON.stringify(R.richFeed));
// flow: Add follows the site at once; what the check finds afterward is one quiet note with a way to remove it, never a question box
const R2=await p.evaluate(async()=>{const o=window.feedIssues,ff=window.findFeed,w=ms=>new Promise(r=>setTimeout(r,ms));window.feedIssues=async()=>[{k:'links'}];
 window.findFeed=async u=>({url:u,xml:'<rss version="2.0"><channel><title>Z</title>'+[1,2,3,4].map(i=>'<item><title>S'+i+'</title><link>https://zeta.test/'+i+'</link><pubDate>'+new Date().toUTCString()+'</pubDate></item>').join('')+'</channel></rss>'});
 const n0=S.feeds.length;addVerified('https://zeta.test/feed','Zeta','Tech',null);const now=S.feeds.length-n0;addVerified('https://zeta.test/feed','Zeta','Tech',null);const twice=S.feeds.length-n0;
 const say=await preCheck('https://zeta.test/feed','Zeta');await w(600);const ask=!!document.querySelector('#ask'),t=document.querySelector('#toast').textContent;
 S.fcheck=false;const off=await preCheck('https://zeta.test/feed','Zeta');S.fcheck=true;addVerified('https://www.reddit.com/r/x/.rss','X','Tech',null);const red=S.feeds.length-n0;window.feedIssues=o;window.findFeed=ff;return {now,twice,say,ask,t,off,red}});
ck('Add follows the site at once',R2.now===1,JSON.stringify(R2));ck('never the same site twice',R2.twice===1,JSON.stringify(R2));
ck('the check says what it found, with no question box',/links to other sites/.test(R2.say)&&!R2.ask,JSON.stringify(R2));ck('setting off skips the check',R2.off==='',JSON.stringify(R2));ck('Reddit is refused here too',R2.red===1,JSON.stringify(R2));
console.log(pass+' passed, '+fail+' failed');log.forEach(l=>console.log(l));await b.close()})()
