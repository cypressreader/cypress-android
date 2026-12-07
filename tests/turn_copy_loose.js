const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
/* A turning page shows the same words as the page it lands on (David's Fold recording, 7 Dec 2026, a Vox story: every
   page turn showed one arrangement of the text, then jumped to another a moment later). Two things made the turn's
   copy differ from the real page, and both are in this made-up story: words left loose outside any paragraph (the
   label of a dropped tag list, "See More:"), and a paragraph whose words all sit inside italics and links. The story starts in the first column, under a
   wide cover: that is where a copy laid out without the cover comes out different.
   Checked on a two-page screen under a wide cover picture, on each side of pages two and three: the first words at
   the top of the copy are the first words at the top of the real page. */
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x||'')}else console.log('ok',n)};
(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:768,height:853}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await mock(p,{n:6});await p.route('https://img.test/**',r=>r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#468"/></svg>'}));await p.goto('file://'+APP);await p.waitForTimeout(1300);await p.click('text=Get started').catch(()=>{});await p.waitForTimeout(300);
const r=await p.evaluate(async()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const w=ms=>new Promise(r=>setTimeout(r,ms));const f=S.feeds[0];
 const words=(k,n)=>Array.from({length:n},(_,i)=>'w'+k+'x'+i).join(' ');
 const html=`<p>${words(9,16)}.</p><p><em><a href="https://w.test/a">Opening ${words(0,12)}</a> ${words(1,90)}</em><a href="https://w.test/b">${words(2,8)}</a><em> ${words(3,60)}</em></p>`+Array.from({length:14},(_,i)=>`<p>${words(10+i,70+i*9)}.</p>`).join('')+'<ul><li>'+words(40,30)+'</li></ul>See More:';
 S.scroll='paged';const a={feedId:f.id,title:'A turning page keeps its words',link:'https://w.test/loose',date:Date.now(),summary:'x',img:'https://img.test/hero.jpg',html};items[f.id]=[a];S.sel='all';render();await w(200);openReader(a);await w(2500);
 const real=()=>[...document.querySelectorAll('#rd .cols')].find(x=>!x.closest('.tl,.tl-leaf')),body=real().querySelector(':scope>.body');
 const loose=[...body.childNodes].filter(n=>n.nodeType===3&&n.data.trim()).map(n=>n.data.trim());
 const bk=document.querySelector('#rd .book'),br=bk.getBoundingClientRect(),cs=getComputedStyle(real()),colw=R.step/R.cpv;
 const at=(root,side)=>{const x0=br.left+(side==='R'?colw:0),x1=x0+colw,rg=document.createRange();let best=null;const tw=document.createTreeWalker(root,4);
  for(let n;(n=tw.nextNode());){if(!n.data.trim())continue;rg.selectNodeContents(n);for(const q of rg.getClientRects())if(q.width>0&&q.left>=x0-1&&q.left<x1&&q.top>=br.top&&(!best||q.top<best.top-1))best={n,top:q.top}}
  if(!best)return'(no words)';const n=best.n;for(const m of n.data.matchAll(/\S+/g)){rg.setStart(n,m.index);rg.setEnd(n,m.index+1);const q=rg.getBoundingClientRect();if(q.left>=x0-1&&q.left<x1&&Math.abs(q.top-best.top)<4)return n.data.slice(m.index).trim().split(/\s+/).slice(0,3).join(' ')}return'(no words)'};
 const out=[];
 for(const pg of [1,2])for(const sd of ['L','R']){
  for(let k=0;k<4&&R.pg<pg;k++){go(1);await w(1300)}
  const page=at(real(),sd);
  CUT={k:'',m:{}};const v=mkBox(pg,0,null,sd);bk.append(v);await w(50);
  const copy=at(v,sd);v.remove();out.push({pg,sd,page,copy});
 }
 return{loose,out,cpv:R.cpv,pg:R.pg}});
ck('two pages side by side, and the pages turned',r.cpv===2&&r.pg===2,JSON.stringify([r.cpv,r.pg]));
ck('no words are left loose in the story, outside a paragraph',!r.loose.length,JSON.stringify(r.loose));
for(const x of r.out)ck('page '+(x.pg+1)+' '+(x.sd==='L'?'left':'right')+': the turning copy starts on the same words as the page',x.page===x.copy&&/\w/.test(x.page)&&x.page!=='(no words)',JSON.stringify(x));
await b.close();console.log(bad?'turn_copy_loose '+bad+' FAILED':'turn_copy_loose all passed');process.exit(bad?1:0)})();
