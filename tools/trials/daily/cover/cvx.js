const B=require('./bench2/bench-new.js');const G=['#175038'];
const base=g=>`
.dcov{clip-path:inset(12px 14px 12px 14px round 18px)!important;margin-bottom:-6px!important;box-shadow:none!important}
.dcov::before{display:none!important}
.dcov::after{content:""!important;display:block!important;position:absolute!important;inset:12px 14px!important;border:4px solid ${g}!important;border-radius:18px!important;outline:1.5px solid ${g}!important;outline-offset:-9.5px!important;box-shadow:none!important;background:none!important;z-index:5!important;pointer-events:none!important}
.dcov .dcv-art{left:22.5px!important;width:auto!important;right:22.5px!important;margin:0!important}.dcov .dcv-art *{max-width:100%!important}
.dcov .dcv-lead{margin-inline:10px!important}.dcov .dgp{margin-inline:10px!important}
.dcov .cvlead small{font:800 16px/1.3 'AS Karla',sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#f0cf87!important}
.dcov *{text-shadow:none!important}
.dback{clip-path:inset(0 14px 40px 14px round 18px)!important}.dback::before{display:none!important}
.dback::after{content:""!important;display:block!important;position:absolute!important;inset:0 14px 40px!important;border:4px solid ${g}!important;border-radius:18px!important;outline:1.5px solid ${g}!important;outline-offset:-9.5px!important;box-shadow:none!important;background:none!important;z-index:5!important}
.dback .dbk-art,.dback .dbk-sh{display:none!important}.dback .dbk-k,.dback .dbk-colo b{font:800 15px/1.3 'AS Karla',sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#f0cf87!important}.dback .dbk-colo b{display:block!important;margin-bottom:4px!important}`;
const grn=n=>{const m=n?'#184a33':'#123524';return `.dcov{--cvc:${m}!important;background:${m}!important}.dcov .qp-bar{background:${n?'#256a4c':'#1f5a40'}!important;border-color:transparent!important}`},end=n=>`.dback{background:${n?'#184a33':'#123524'}!important}.dback button.tx2,.dcov .dplay{background:#fffdf6!important;color:#175038!important;border-color:transparent!important}`;
const CSS={now:()=>'',a:n=>base(n?'#f5dc9c':'#dbb45f')+grn(n)+end(n),b:n=>base(n?'#f5dc9c':'#dbb45f')+end(n)+`.dcov .qp-bar{background:#0000004d!important;border-color:transparent!important}`,
c:n=>n?CSS.a(n):base('#175038')+`.dcov{--cvc:#fffdf6!important;background:#fffdf6!important}.dcov :is(.dcv-mast,h2,h2 *,.dcv-ed,.dcv-ed *){color:#16170f!important}.dcov .dcv-mast{color:#175038!important}.dcov .cvlead small{color:#175038!important}.dcov .qp-bar{background:#175038!important;border-color:transparent!important}.dcov .dplay{background:#fffdf6!important;color:#175038!important}
.dback{background:#fffdf6!important}.dback :is(h3,p){color:#16170f!important}.dback .dbk-ed,.dback .dbk-k,.dback .dbk-colo b{color:#175038!important}.dback .edseal{--sbr:#175038!important}.dback button.tx2{background:#175038!important;color:#fffdf6!important}`};
(async()=>{const jobs=[];for(const n of [0,1])for(const ph of [1,2])jobs.push([n,ph]);await Promise.all(jobs.map(async([n,ph])=>{const b=await B.open({vw:[412,1500],dark:!!n,wait:7000,app:__dirname+'/snap.html',reduced:true}),p=b.page;
await p.evaluate(ph=>{S.sel='today';{const a=Object.values(items).flat().find(a=>(ph===2?/WORDS OF STORY 2/:/WORDS OF STORY 1/).test(a.title));S.ntc={k:edKey(),l:a.link}}render()},ph);await p.waitForTimeout(4000);await p.addStyleTag({content:'html body #grid#grid#grid#grid#grid .dcov.dcov{height:700px!important;min-height:0!important;max-height:none!important}'});
const f=await p.evaluate(()=>{[...document.querySelectorAll('body *')].forEach(e=>{const c=getComputedStyle(e);if((c.position==='fixed')&&e.offsetHeight<170&&!e.contains(document.querySelector('main')))e.style.setProperty('visibility','hidden','important')})});
for(const v of ['now','a','b','c']){const h=await p.addStyleTag({content:'html body #grid#grid#grid#grid#grid#grid#grid#grid{}'+CSS[v](n).replace(/(^|[,}\n])\.(dcov|dback)/g,(m,q,k)=>q+'html[data-theme] body #grid#grid#grid#grid#grid#grid#grid#grid#grid.paper .'+k)});
 await p.evaluate(()=>{document.querySelector('main').scrollTop=0});await p.waitForTimeout(500);const t=await p.evaluate(()=>{const r=document.querySelector('.dcov').getBoundingClientRect(),e=document.querySelector('.edev,.eds').getBoundingClientRect();return[Math.max(0,r.top-6),Math.min(e.bottom+90,1400),getComputedStyle(document.querySelector('.dcov')).backgroundColor]});
 await p.screenshot({path:`page18/${v}-${n?'night':'day'}-${ph}.jpg`,type:'jpeg',quality:84,clip:{x:0,y:t[0],width:412,height:t[1]-t[0]}});
 if(ph===1){await p.evaluate(()=>{document.querySelector('.dback').scrollIntoView({block:'start'})});await p.waitForTimeout(500);const r=await p.evaluate(()=>{const r=document.querySelector('.dback').getBoundingClientRect();return[r.top,r.height]});await p.screenshot({path:`page18/${v}-${n?'night':'day'}-end.jpg`,type:'jpeg',quality:84,clip:{x:0,y:Math.max(0,r[0]-30),width:412,height:r[1]+30}})}
 await h.evaluate(e=>e.remove())}
await b.close()}));
require('child_process').execFileSync('python3',['-c',`from PIL import Image
import glob
o=Image.new('RGB',(8*420,2100),(255,0,255));x=0
for m in('day','night'):
  for v in('now','a','b','c'):
    a=Image.open(f'page18/{v}-{m}-1.jpg').resize((412,int(412*Image.open(f'page18/{v}-{m}-1.jpg').height/824)));e=Image.open(f'page18/{v}-{m}-end.jpg');e=e.resize((412,e.height//2))
    o.paste(a,(x,0));o.paste(e,(x,1290));x+=420
o.resize((1990,1244)).save('CV.jpg',quality=88)`])})()
