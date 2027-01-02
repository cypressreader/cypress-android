/* The seventh exam and David's three (2 Jan 2027): menus inside a story, list view, words searched, a story's own small print */
const {APP}=require('./env');const {mock,PW}=require('./mock2');const {chromium}=require(PW);
(async()=>{const b=await chromium.launch();let bad=0;const ck=(n,c,x='')=>{console.log((c?'ok':'FAIL')+' '+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};const er=[];
const open=async(w,h)=>{const p=await (await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<600})).newPage();p.on('pageerror',e=>er.push(e.message));await mock(p,{});await p.goto('file://'+APP);await p.waitForTimeout(3000);
 await p.evaluate(()=>{const F=S.feeds.map(f=>f.id);F.forEach(f=>items[f]=[]);const T='Ukraine and Iran reach deal|Canada wins the final|Harbor storm closes ferry|Copper mine opens again|Library saved by readers|Museum finds lost map|Orchard sells last apples|Comet seen over hills|River bridge is reopened|Lantern maker retires'.split('|');items[F[0]]=T.map((t,i)=>({title:t,link:'https://x.test/a'+i,date:Date.now()-i*72e5-(i>5?864e5:0),feedId:F[0],summary:'A plain summary of the story.',html:'<p>'+'Plain words for a page of the story. '.repeat(60)+'</p>'.repeat(1)}));S.scroll='paged';S.view='list';S.sel='all';render()});await p.waitForTimeout(500);return p};
let p=await open(412,842);const go=(f,a)=>p.evaluate(f,a),W=t=>p.waitForTimeout(t);
const w=await go(()=>['irann','ukrainne','cannada','iran','iranian','ukrainian','cuban','canadian'].map(x=>nearWord(x)));ck('a slip in a country is mended, a right name is left alone',w.slice(0,3).join()==='Iran,Ukraine,Canada'&&w.slice(3).every(x=>!x),w);
/* list view: the next story is the next row */
const o=await go(()=>{const L=[...document.querySelectorAll('#grid .list-row')].map(c=>c.dataset.href||(c.querySelector('a[href]')||{}).href);return [L.length,L.filter((l,i)=>!cur[i]||cur[i].link!==l).length]});ck('in the list, the next story is the next row',o[0]>5&&!o[1],o);
/* the time beside a name never runs off */
const s=await go(()=>[...document.querySelectorAll('#grid .list-row .src')].filter(e=>e.scrollWidth>e.clientWidth+1).length);ck('no name line is wider than its row',!s,s);
/* the Text menu: always from the top, slides out, closes for good */
await go(()=>openReader(cur[0]));await W(1200);
const t=await go(async()=>{const N=()=>new Promise(r=>setTimeout(r,350)),P=aaBuild();aaToggle();await N();P.scrollTop=400;const a=P.scrollTop;aaClose();const out=P.classList.contains('sout')&&getComputedStyle(P).display!=='none';await N();const gone=getComputedStyle(P).display;aaToggle();await N();const top=P.scrollTop,up=document.body.classList.contains('shup');aaClose();await N();return {a,out,gone,top,up,after:document.body.classList.contains('shup')}});
ck('the Text menu opens at the top each time, and slides away',t.a>50&&t.out&&t.gone==='none'&&t.top===0&&t.up&&!t.after,t);
const m=await go(async()=>{const N=()=>new Promise(r=>setTimeout(r,350)),M=document.querySelector('#mn');rdxMnOpen();await N();const a=!M.hidden;rdxMnClose();const h=M.hidden;await N();return [a,h,getComputedStyle(M).display]});ck('the story menu opens, and is closed at once though it still slides',m[0]&&m[1]&&m[2]==='none',m);
await go(()=>{const q=document.querySelector('#back');if(typeof closeReader==='function')closeReader();else q&&q.click()});await W(600);
/* opened from Settings it stays while you choose */
const z=await go(async()=>{const N=()=>new Promise(r=>setTimeout(r,350));$('#gear').onclick();setGo('read');document.querySelector('#aaopen').click();await N();const P=document.querySelector('#aapop'),x=P.querySelector('[data-fs="1"]');x.click();await N();const h=!P.hidden;aaClose();return h});ck('the Text menu opened from Settings stays open after a choice',z);
/* switches you change often: last, and only lately */
const u=await go(()=>{const k=[...new Set([...document.querySelectorAll('#setpane .tg[data-tg]')].map(x=>x.dataset.tg))],n=Date.now();S.suse={[k[0]]:3,[k[1]]:2,[k[2]]:9};S.sut={[k[0]]:n,[k[1]]:n,[k[2]]:n-40*864e5};const m=$('#setmu');m.dataset.sig='';muSync();return [m.hidden,m.querySelectorAll('.tg').length,m===m.parentNode.lastElementChild]});ck('switches you change often: two used lately, none from long ago, at the end',!u[0]&&u[1]===2&&u[2],u);
await p.close();
/* a tablet: a one-word name stays on one line */
p=await open(800,1280);const r=await go(()=>{S.feeds[0].title='MarketWatchDaily';S.feeds[1].title='Two words';render();const f=[...document.querySelectorAll('#side-list .frt')];return f.filter(e=>/^MarketWatchDaily/.test(e.textContent)).map(e=>[e.classList.contains('ns'),getComputedStyle(e).whiteSpace])});ck('a one-word site name never breaks',r.length&&r.every(x=>x[0]&&x[1]==='nowrap'),r);
ck('no page errors',!er.length,er);console.log(bad+' failed');await b.close();process.exit(bad?1:0)})()
