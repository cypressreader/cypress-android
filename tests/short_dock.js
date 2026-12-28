/* A SHORT OPENS BIG, AND SCROLLED AWAY KEEPS ITS BAR (David's Fold recording, 7 Dec 2026: "Shorts some times don't show the player
 * bars or the pip mode when scrolling ... small videos only stay in the video player mode and don't expand").
 * The Shorts tile is upright (aspect-ratio 9/16) and that rule also caught the docked player, so the 64px-tall bar
 * came out 36px wide: no title, no pause, nothing to tap to make it larger, just a stray x. Checked on the Fold and
 * a phone: the docked Short is as wide as a docked ordinary video, and a tap on it pops up an upright player.
 *   node tests/short_dock.js
 */
const {openApp}=require('../scripts/edition/app');
(async()=>{let fails=0;const bad=m=>{fails++;console.log('FAIL '+m)};
 for(const [nm,VW,VH] of [['Fold',859,847],['phone',412,915]]){
  const app=await openApp({viewport:{width:VW,height:VH},wake:false});const p=app.page;
  await p.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(u.hostname),(r,q)=>{const u=q.url();
   if(/ytimg/.test(u))return r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><rect width="480" height="360" fill="#38a"/></svg>'});
   if(/youtube-nocookie/.test(u))return r.fulfill({status:200,contentType:'text/html',body:'<body style="background:#a33">player</body>'});
   return r.abort().catch(()=>{})});
  await p.waitForTimeout(1100);await p.click('text=Get started',{timeout:1200}).catch(()=>{});
  await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const id='ytf';S.feeds.push({id,url:'https://www.youtube.com/feeds/videos.xml?channel_id=X',title:'Chan',folder:''});
   items[id]=Array.from({length:30},(_,i)=>{const sh=i%3===1,v='vid'+String(i).padStart(8,'0');return{feedId:id,title:(sh?'Short ':'Video ')+i,link:sh?'https://www.youtube.com/shorts/'+v:'https://www.youtube.com/watch?v='+v,date:Date.now()-i*36e5,summary:'',img:'https://i.ytimg.com/vi/'+v+'/hqdefault.jpg'}});
   S.sel='s:'+id;render0()});
  await p.waitForTimeout(800);
  const dock=async sel=>{await p.evaluate(s=>{const b=document.querySelector(s);b.scrollIntoView({block:'center'});b.click()},sel);await p.waitForTimeout(600);
   await p.evaluate(()=>{const m=document.querySelector('main');m.scrollTop+=2500;window.scrollBy(0,2500)});await p.waitForTimeout(800);
   return p.evaluate(()=>{const v=document.querySelector('div.cyv');return v?{d:v.classList.contains('cyd'),w:Math.round(v.getBoundingClientRect().width)}:null})};
  /* David, 8 Dec 2026: 'Yes it should' (a tapped Short opens big, in the screen at the top, like Up next) - upright there */
  {await p.evaluate(()=>{const b=document.querySelector('.vdsh .vdb');b.scrollIntoView({block:'center'});b.click()});await p.waitForTimeout(600);
   const b=await p.evaluate(()=>{const v=document.querySelector('div.cyv'),r=v.getBoundingClientRect();return{lead:v.parentElement.classList.contains('vdl'),w:r.width,h:r.height}});
   if(!b.lead||!(b.h>b.w*1.5)||b.h<VH*.5)bad(nm+': a tapped Short did not open big and upright at the top ('+JSON.stringify(b)+')');else console.log('ok '+nm+': Short opens at the top, '+Math.round(b.w)+'x'+Math.round(b.h));
   await p.evaluate(()=>{const x=document.querySelector('div.cyv .cyx');x&&x.click();render0()});await p.waitForTimeout(600)}
  const s=await dock('.vdsh .vdb');
  if(!s||!s.d)bad(nm+': the Short did not dock when scrolled away ('+JSON.stringify(s)+')');
  else if(s.w<VW*.5)bad(nm+': the docked Short bar is '+s.w+'px wide on a '+VW+'px screen');
  else{await p.click('div.cyv.cyd .cyo');await p.waitForTimeout(400);
   const f=await p.evaluate(()=>{const v=document.querySelector('div.cyv'),r=v.querySelector('iframe').getBoundingClientRect();return{e:v.classList.contains('cye'),w:r.width,h:r.height}});
   if(!f.e||!(f.h>f.w*1.5))bad(nm+': a tap on the docked Short did not pop up an upright player ('+JSON.stringify(f)+')');
   else console.log('ok '+nm+': docked bar '+s.w+'px, pops up '+Math.round(f.w)+'x'+Math.round(f.h))}
  await p.evaluate(()=>{const x=document.querySelector('div.cyv .cyx');x&&x.click()});
  const l=await dock('.vdl .vdb');if(!l||!l.d||l.w!==s.w)bad(nm+': an ordinary video docks differently ('+JSON.stringify(l)+' vs '+JSON.stringify(s)+')');
  /* David's All Stories recording, 11 Dec 2026: 'shouldn't it play if the picture is clicked anywhere?' and, once docked and popped up,
     'no way to get it back to the original rectangle view even when scrolling back to where the rectangle was' */
  {await p.evaluate(()=>{const x=document.querySelector('div.cyv .cyx');x&&x.click();S.sel='all';render0()});await p.waitForTimeout(900);
   const r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),c=[...document.querySelectorAll('#grid .card')].find(c=>c.querySelector(':scope>.mb[data-cyt]')&&c.querySelector(':scope>pf-i,:scope>img'));if(!c)return{err:'no video card with a picture'};
    c.scrollIntoView({block:'center'});await W(300);c.querySelector(':scope>pf-i,:scope>img').click();await W(600);const v=()=>document.querySelector('div.cyv'),o={pic:!!(v()&&c.contains(v()))};
    const m=document.querySelector('main');m.scrollTop+=2500;window.scrollBy(0,2500);await W(900);o.dock=!!(v()&&v().classList.contains('cyd'));if(o.dock){v().querySelector('.cyo').click();await W(300);o.pop=v().classList.contains('cye')}
    c.scrollIntoView({block:'center'});await W(900);o.back=!!(v()&&c.contains(v())&&!v().classList.contains('cyd')&&!v().classList.contains('cye'));return o});
   if(!r.pic||!r.dock||!r.pop||!r.back)bad(nm+': All Stories video card: picture tap plays / docks / pops up / returns to its card on scrolling back = '+JSON.stringify(r));else console.log('ok '+nm+': All Stories video: picture plays it, docks, pops up, comes back into its card')}
  /* 28 Dec 2026: after a scroll the tabs are tucked away, and opening a story then pushed the video's bar off the bottom of the screen (it played on, unseen) */
  if(VW<600){const r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),x=document.querySelector('div.cyv .cyx');x&&x.click();const m=document.querySelector('main');m.scrollTop=0;await W(400);const c=[...document.querySelectorAll('#grid .card')].find(c=>c.querySelector(':scope>.mb[data-cyt]'));c.querySelector(':scope>.mb[data-cyt]').click();await W(500);
    for(let i=0;i<30;i++){m.scrollTop+=40;await W(20)}await W(500);const tuck=document.body.classList.contains('tabtuck');openReader(items.ytf[20]);await W(1500);const b=document.querySelector('div.cyv'),q=b&&b.getBoundingClientRect();return{tuck,dock:!!(b&&b.classList.contains('cyd')),reading:document.body.classList.contains('reading'),seen:!!q&&q.bottom<=innerHeight+1}});
   if(!r.tuck||!r.dock||!r.reading||!r.seen)bad(nm+': video bar inside a story opened from a scrolled list = '+JSON.stringify(r));else console.log('ok '+nm+': the video bar stays on the screen inside a story')}
  await app.close?.()}
 console.log(fails?fails+' FAIL':'all pass');process.exit(fails?1:0)})();
