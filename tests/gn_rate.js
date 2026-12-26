/* Device report 2026-12-12: Google showed the phone its 'automated queries' page after CyPress looked up
   Google News addresses in bursts. Guards: background lookups are few and spaced, a block makes CyPress stop asking. */
const fs=require('fs'),src=fs.readFileSync(__dirname+'/../www/index.html','utf8');
const a=src.indexOf('let GNB='),b=src.indexOf('const isGnews=');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
if(a<0||b<a){console.log('FAIL Google News lookup block not found');process.exit(1)}
const st={};global.localStorage={getItem:k=>st[k]||null,setItem:(k,v)=>st[k]=String(v)};
Object.assign(global,{NATIVE:1,NHDR:{},GNC:{},GNF:new Map(),GNP:{},gnSave:()=>{},gnDecode:()=>''});
let calls=0,block=0,times=[];const t0=Date.now();
global.fetch=async u=>{calls++;times.push(Date.now()-t0);if(block)return{status:200,url:'https://www.google.com/sorry/index',text:async()=>'unusual traffic'};
 if(/rss\/articles/.test(u))return{status:200,url:u,text:async()=>'data-n-a-sg="s" data-n-a-ts="1"'};return{status:200,url:u,text:async()=>'garturlres\\",\\"https://pub.example/a\\"'}};
eval(src.slice(a,b)+';global.gnResolve=gnResolve;global.gnPrefetch=gnPrefetch;global.gnOff=gnOff;global.gnJunk=gnJunk;global.gnDrop=gnDrop');
(async()=>{
 const L=(n,p)=>Array.from({length:n},(_,i)=>({link:'https://news.google.com/rss/articles/'+p+i}));
 await gnPrefetch(L(24,'A'));ok(calls<=12,'a site of 24 news-search stories looks up at most 6 ahead ('+calls/2+')');
 const gaps=times.filter((_,i)=>i%2==0).map((t,i,x)=>i?t-x[i-1]:1200).slice(1);ok(gaps.every(g=>g>=1100),'lookups are spaced at least 1.1 s apart');
 ok(await gnResolve('https://news.google.com/rss/articles/Z')==='https://pub.example/a','a story you open still finds its real address');
 ok(['https://www.openculture.com/wp-content/plugins/*','https://theatlantic.com/stanford-login','https://x.test/login/','https://slashdot.org/~someone'].every(gnJunk),'a plug-in folder and a sign-in page are not stories');
 ok(!['https://x.test/2026/12/how-to-fix-a-broken-login','https://x.test/news/login-codes-explained','https://x.test/wp-story','https://x.test/'].some(gnJunk),'real stories about signing in stay');
 for(const u of ['https://www.404media.co/tag/comments/','https://accounts.theatlantic.com/accounts/library/'])ok(gnJunk(u),'no story: '+u);
 for(const u of ['https://x.test/category/news/2026/a-real-story','https://x.test/topics/a/b'])ok(!gnJunk(u),'a story: '+u);
 {const G='https://news.google.com/rss/articles/';global.fof=()=>({title:'The Atlantic'});const l=['Comments','the Atlantic','','Good Riddance','東京で大雪'].map((title,i)=>({link:G+i,title}));gnDrop(l);ok(l.map(x=>x.title).join()==='Good Riddance,東京で大雪','an entry with no headline of its own leaves the list: '+l.map(x=>x.title));delete global.fof}
 {GNC.j='https://x.test/stanford-login';GNC.k='https://x.test/news/a';const l=[{link:'j'},{link:'k'},{link:'https://news.google.com/rss/articles/q',title:'- Slashdot'},{link:'z'}];ok(gnDrop(l)===2&&l.map(x=>x.link).join()==='k,z','only the entry that is no story leaves the list')}
 block=1;await gnResolve('https://news.google.com/rss/articles/Q');ok(gnOff(),'Google’s refusal page makes CyPress rest');
 calls=0;await gnResolve('https://news.google.com/rss/articles/R');await gnPrefetch(L(10,'B'));ok(calls===0,'nothing is asked of Google while resting');
 console.log(fails?fails+' failed':'gn_rate all passed');process.exit(fails?1:0);
})();
