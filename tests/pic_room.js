/* 27 Dec 2026, nightly photographs: (1) a one-line headline on the phone's Daily cover left an empty dark band between the picture and the words; (2) a short story's picture was a thin strip on the open Fold over half an empty page. Pictures take the room there is, and never push the story's text to another page. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="960"><rect width="100%" height="100%" fill="#3b6ea5"/><circle cx="60%" cy="38%" r="18%" fill="#fde9b8"/></svg>';
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,JSON.stringify(x))}else console.log('ok',n)};
(async()=>{const b=await chromium.launch();
 await Promise.all([[412,915],[360,780],[859,847]].map(async([W,H])=>{const T=W+'x'+H+': ';
  const p=await (await b.newContext({viewport:{width:W,height:H},hasTouch:true})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await mock(p,{n:10});await p.route('https://img.test/**',r=>r.fulfill({status:200,contentType:'image/svg+xml',body:svg}));
  await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started',{timeout:800}).catch(()=>{});await p.waitForTimeout(400);
  await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
  if(W<700)for(const [k,t] of [['a one-line headline','Mondays'],['a long headline','Council approves the harbor plan after a night of debate over cost']]){
   const r=await p.evaluate(async t=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),now=Date.now();
    S.feeds.slice(0,4).forEach((f,fi)=>{items[f.id]=Array.from({length:8},(_,i)=>({feedId:f.id,title:fi||i?['kestrel lantern orchard','violin meadow granite','harvest copper tide','saffron pebble canyon'][fi]+' number '+i+' of '+fi:t,link:'https://w.test/'+t.length+'/'+fi+'/'+i,date:now-(i*55+fi*9+(fi||i?200:1))*6e4,summary:'A standfirst.',img:'https://img.test/'+fi+i+'.svg',html:'<p>Text.</p>'}))});
    S.cvs='auto';S.sel='today';S.cvt={n:0,t:'photo',p:''};save();render();await w(1800);
    const c=document.querySelector('.dcov'),a=c&&c.querySelector('.dcv-art'),l=c&&c.querySelector('.dcv-lead small');if(!a||!l)return{none:1};
    const A=a.getBoundingClientRect(),L=l.getBoundingClientRect();return{t:c.querySelector('.dcv-lead h2').textContent.slice(0,30),wide:c.classList.contains('dcv-wide'),gap:Math.round(L.top-A.bottom),pic:[Math.round(A.width),Math.round(A.height)]}},t);
   ck(T+'cover, '+k+': the picture reaches down to the words, and stays clear of them',r.wide&&r.gap>=0&&r.gap<=56/* the photo melts into the green (30 Dec), so the words may start a little lower */,r)}
  for(const rtl of [0,1])for(const n of [1,4,7]){
   const r=await p.evaluate(async([rtl,n])=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),f=S.feeds[0],
     t=rtl?'قال المتحدث باسم المجلس إن الاجتماع ناقش آخر التطورات في المدينة وأكد ضرورة التوصل إلى اتفاق':'Officials said the plan would move ahead despite questions about cost and timing, and several people close to the talks agreed';
    S.scroll='pages';const a={feedId:f.id,title:rtl?'مجلس المدينة يدعو إلى فتح الجسر':'Council opens the old bridge',link:'https://w.test/b/'+rtl+n,date:Date.now()-6e4,summary:'',img:'https://img.test/b.svg',html:Array.from({length:n},(_,i)=>'<p>'+t+' '+(i+1)+'.</p>').join('')};
    acPut(a.link,a.html);S.sel='all';render();(items[a.feedId]=items[a.feedId]||[]).unshift(a);openReader(a);await w(2200);
    const c=document.querySelector('#rd .cols'),im=c.querySelector(':scope>img.hero'),end=()=>{const l=[...c.querySelectorAll(':scope>.body>p')].pop();return l?Math.round([...l.getClientRects()].pop().left):null};
    if(!im||!c.matches('.tplb')){const o={hero:!!im,cls:c.className};closeRd();await w(300);return o}
    const o={hero:true,brief:true,r:+(im.offsetWidth/im.offsetHeight).toFixed(2),end:end()};
    const m=im.style.maxHeight,sz=()=>c.scrollWidth+'|'+end();o.now=sz();im.style.maxHeight='';o.low=sz();im.style.maxHeight=Math.round(im.offsetWidth*9/16)+'px';o.full=sz();im.style.maxHeight=m;closeRd();await w(300);return o},[rtl,n]);
   const nm=T+(rtl?'Arabic':'English')+' short story, '+n+' paragraphs: ';
   if(!r.brief){if(rtl)ck(nm+'opens in the short-story layout',false,r);continue}
   ck(nm+'the picture opens to its own shape where that moves nothing, and moves nothing where it does not',r.now===r.low&&(r.r<=2.05||r.full!==r.low),r)}
  ck(T+'no page errors',!errs.length,errs[0])}));
 await b.close();console.log('pic_room',bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})();
