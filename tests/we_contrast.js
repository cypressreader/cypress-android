/* Every kind of text in the magazine is readable against its page, by day and at night.
 *
 * David, 29 November 2026, the day the magazine took the CyPress colors: "Make sure contrast is high for both
 * day and night mode." Reading text was fine; the cover's small furniture (drawn at part strength) and the brass
 * accents on a story page at night were not. This walks every page and an opened story, on a phone and on a
 * fold, in both lights, and works out the contrast of each kind of text against what is really behind it
 * (opacity included). Text set over a photograph is left out: it is white on a darkened band by rule.
 *
 *   node tests/we_contrast.js          FAIL if any text is under 4.5:1, or any reading text (p, h1-h4) under 7:1
 */
const { openApp } = require('../scripts/edition/app');
(async()=>{let fails=0;for(const [dev,W,H] of [['phone',412,915],['fold',859,847]])for(const sch of ['light','dark']){const app=await openApp({viewport:{width:W,height:H},wake:false});const p=app.page;
await p.emulateMedia({colorScheme:sch});
await p.waitForTimeout(1200);await p.click('text=Get started',{timeout:1500}).catch(()=>{});
await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());S.theme='dynamic';S.sch='sys';applyTheme();S.sel='we';render()});
await p.waitForSelector('.we-sc .we-pg',{timeout:30000});await p.waitForTimeout(2500);
await p.evaluate(()=>{const B="<p>The first salmon in forty years turned up on a Tuesday, and nobody had a camera with them to prove it.</p><p>“We stopped counting at two hundred and we were still only halfway up the weir,” one of them said afterwards.</p><h2>A subheading in the story</h2>"+Array.from({length:8},(_,i)=>'<p>Body paragraph '+(i+3)+' carries the weight of ordinary reporting, so the page fills the way a real story fills it.</p>').join('');for(const a of WE.cur)acPut(a.link,B);WE.sig='';render()});await p.waitForTimeout(3500);
const scan=()=>p.evaluate(()=>{const lum=m=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};const num=c=>(c.match(/[\d.]+/g)||[0,0,0]).map(Number);
 const out={};const sc=document.querySelector('.we-sc');
 for(const pg of sc.children){const photo=pg.classList.contains('we-ng')||(pg.classList.contains('we-cv')&&pg.querySelector('.we-csf'));
  const w=document.createTreeWalker(pg,NodeFilter.SHOW_TEXT);let t;
  while((t=w.nextNode())){if(!t.nodeValue.trim())continue;const el=t.parentElement,cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;
   if(photo||el.closest('figure.we-fg figcaption')&&el.closest('.we-ng'))continue;
   let o=1,bg=null;for(let e=el;e&&e!==document.documentElement;e=e.parentElement){const c=getComputedStyle(e);o*=+c.opacity;if(!bg){const b=num(c.backgroundColor);if(b.length<4||b[3]>0)bg=b}}
   bg=bg||[255,255,255];const c=num(cs.color),a=(c[3]===undefined?1:c[3])*o,mix=[0,1,2].map(i=>c[i]*a+bg[i]*(1-a)),L1=lum(mix),L2=lum(bg),r=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
   const px=parseFloat(cs.fontSize),key=(pg.classList.contains('we-sp')?'story ':pg.classList.contains('we-cv')?'cover ':pg.classList.contains('we-toc')?'contents ':pg.classList.contains('we-lw')?'lastword ':pg.classList.contains('we-how')?'how ':pg.classList.contains('we-inv')?'green-page ':'page ')+el.tagName.toLowerCase()+'.'+(String(el.className).split(' ')[0]||(el.parentElement.className+'').split(' ')[0]+'>');
   if(!out[key]||r<out[key].r)out[key]={r:+r.toFixed(2),px:Math.round(px),s:t.nodeValue.trim().slice(0,26)}}}
 return out});
const a=await scan();
await p.evaluate(()=>{const sc=document.querySelector('.we-sc'),op=[...sc.children].findIndex(x=>x.classList.contains('we-op')&&x.classList.contains('we-tyo'));WE.go(op,1)});await p.waitForTimeout(500);await p.click('.we-sc>.we-pg.we-cur a[data-we]');await p.waitForTimeout(2500);
const b=await scan();const all=Object.assign({},a);for(const k in b)if(k.startsWith('story '))all[k]=b[k];
const name=dev+' '+(sch==='light'?'day':'night'),bad=Object.entries(all).filter(([k,v])=>v.r<4.5||(v.r<7&&/ (p|h1|h2|h3|h4)\./.test(k))).sort((x,y)=>x[1].r-y[1].r);
if(!Object.keys(all).length){fails++;console.log('FAIL '+name+': no text was found, so nothing was tested')}
else if(bad.length){for(const [k,v] of bad.slice(0,12)){fails++;console.log('FAIL '+name+': '+v.r+':1 at '+v.px+'px  '+k+'  "'+v.s+'"')}}
else console.log('ok   '+name+': '+Object.keys(all).length+' kinds of text, lowest '+Math.min(...Object.values(all).map(v=>v.r))+':1');
await app.close()}
console.log(fails?'\n'+fails+' FAIL'+(fails>1?'S':''):'\nall ok');process.exit(fails?1:0)})();
