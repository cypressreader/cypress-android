/* World Edition: give the cover its picture - AFTER the pictures exist.
 *
 * David, 2026-11-28: "Make sure there's always a cover story. I mean a cover story with a picture or drawing."
 *
 * WHY THE COVER WAS ALWAYS BARE. compose.js chooses the cover photograph at the moment it writes the edition,
 * from the stories that carry a photograph. At that moment NONE do: a photograph is only printed after an eye
 * has cleared it, and the clearing (photos.js, clear.js) runs afterwards. Nothing ever went back to the cover,
 * so every edition the pipeline built by itself had a type cover - issue No. 4 went out bare with sixteen
 * cleared photographs inside it. This step is the going back. It runs LAST, after clear.js and draw.js.
 *
 * THE ORDER, and each step is tried only when the one above found nothing:
 *   1. BEST         the best-scored cover-size photograph (1,600px) on the lead story, a story within 3 newsrooms
 *                   of it, or any story in the news sections. Printed full-bleed. The lead keeps the cover on a
 *                   tie; a better picture elsewhere in the news pages takes it and the cover story MOVES to it
 *                   (David, 13 Dec 2026: 'Yes, use the best photo in the issue'). A soft picture counts last.
 *                   A story far from the lead needs a good picture (scored 4 or 5) and three newsrooms to do that
 *                   (David's pick, 27 Dec 2026: a one-site profile led the International Edition over the Nepal crash).
 *   2. NEAR, FRAMED the same stories with a photograph of 1,000px or more. Too small to fill the page, so it
 *                   is set as a framed picture above the headline (`frame: true`), which is how print runs a
 *                   photograph it cannot bleed.
 *   3. STRONG       any story reported by at least half as many newsrooms as the lead (and at least 2),
 *                   most-reported first. The cover story MOVES to it and the note on the method page says so.
 *   4. DRAWN        a drawing made for the lead story (draw.js --cover writes `cover.draw`), framed.
 *   5. ANY          any cleared photograph of 1,000px or more, most-reported story first. A cover with a
 *                   real picture of a lesser story beats a bare one.
 *   6. TYPE         nothing at all was cleared and nothing was drawn. Said plainly; exit code 3.
 *
 * WHAT IT NEVER DOES: print a photograph that was not cleared (all six marks), or one of an identifiable
 * person under a headline that accuses (the app refuses those too), or take the cover from a standing page
 * (the obituary, the archive, the back page, a review, an explainer) - same list as compose.js.
 *
 *   node scripts/edition/cover.js                 # say what it would do, both editions
 *   node scripts/edition/cover.js --write         # do it, and stamp a fresh rev so phones take the change
 *   node scripts/edition/cover.js --edition f.json [--write]   # another file; never mirrors to the live copy
 *   node scripts/edition/cover.js --selfcheck     # the order above, proved on made-up issues
 *
 * THE PICTURE'S OWN COLOURS (David, 8 Dec 2026: the plain green block under the cover picture 'looks out of
 * place because it's boring'; he chose a page coloured from the picture). Once the picture is chosen its colours
 * are read here and saved as `cover.tint` {g: page, a: accent}. The app takes it only if cream type reads at 7:1
 * on the page and the accent at 4.5:1 (`weTint`), so a bad reading falls back to the house green, never to an
 * unreadable cover. A grey picture gets no tint at all.
 */
const fs=require('fs'),path=require('path'),ED=require('./twin');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const WRITE=process.argv.includes('--write'),GIVEN=arg('--edition');
const EDITION=GIVEN||ED.live();

const NOT_COVER=new Set(['Obituary','From the archive','Back page','Review','Explainer']);/* compose.js's list */
const MARKS=['logo','text','child','body','grief','mugshot'];                               /* the app's WE_CLEAR */
const ACCUSE=/\b(scandal|charged|accused|alleged|allegedly|indicted|arrested|convicted|guilty|suspect|fraud)\b/i;/* the app's WE_ACCUSE */
const BIG=1600,FRAMED=1000;
/* A NEWS AGENCY'S PHOTOGRAPH IS NEVER PRINTED (David, 8 Dec 2026: 'Yes, swap agency photos for paintings'). Agency
   pictures are licensed to the publisher's own site, not to the magazine; the story gets its painting instead. The
   app's WE_AGENCY says the same, and draw.js paints these stories as if they had no photograph. */
const AGENCY={test:c=>/\b(AP|AFP|EFE|EPA-EFE|EPA)\b/.test(c)||/associated press|getty|reuters|agence france|shutterstock|alamy|bloomberg|xinhua|anadolu|\bpa (images|wire|media)\b|\bsipa\b|zuma|nurphoto|imagn|sopa images|kyodo|yonhap|jam press|wireimage|press association|picture alliance|\bdpa\b|\/pa\b/i.test(c)};
/* the 9 Dec 2026 desk: the publisher's own name in the credit hid Reuters, AP and Getty pictures - the photographer line and the file name are read too (the app's WE_AGFILE) */
const AGFILE=/getty|reuters|(^|[^a-z])(rtr[a-z0-9]{4,}|rc2[a-z0-9]{6,}|ap\d{5,}|afp|epa[_-]?efe|jmp\d{4,})([^a-z]|$)|shutterstock|alamy|xinhua|anadolu|nurphoto|zuma|sipa[_-]|jam[_-]?press/i;
const agency=p=>!!(p&&(AGENCY.test(String(p.credit||'')+' '+String(p.by||''))||AGFILE.test(String(p.url||'').split(/[?#]/)[0].split('/').pop())));

const usable=(st,min)=>{const p=st&&st.photo;
 return !!(p&&!agency(p)&&/^https:\/\//.test(p.url||'')&&String(p.credit||'').trim()&&(+p.w||0)>=min&&(+p.w||0)>=(+p.h||0)
  &&MARKS.every(k=>(p.clear||[]).includes(k))&&!(p.people!==false&&ACCUSE.test(String(st.h||st.t||'')))
  /* THE EYE'S SCORE (photos.js, 'THE SCORE AND THE COVER', 6 Dec 2026): a weak picture (q 1-2) is never the cover, nor one the eye said must not be (`cover:false`:
     a cheerful picture over a grim headline, a subject the cover crop would cut). No score = 3, so issues cleared before this behave as they did */
  &&p.cover!==false&&(p.q==null||+p.q>=3))};
const Q=x=>+((x.st||x).photo||{}).q||3;
/* widest first, and a proper landscape ahead of a near-square one: the same preference compose.js states */
const best=l=>l.slice().sort((a,b)=>(b.n-a.n)||(Q(b)-Q(a))||((b.st.photo.w*(b.st.photo.w/b.st.photo.h>=1.3?1.15:1))-(a.st.photo.w*(a.st.photo.w/a.st.photo.h>=1.3?1.15:1))));
const widest=l=>l.slice().sort((a,b)=>(Q(b)-Q(a))||(b.st.photo.w*(b.st.photo.w/b.st.photo.h>=1.3?1.15:1))-(a.st.photo.w*(a.st.photo.w/a.st.photo.h>=1.3?1.15:1)));

/* A SECTION OPENS ON ITS PICTURE (David, 2026-11-28: "And more pictures in the magazine? The ones there look
   good but they are rare"). They were rare because they were hidden, not because they were missing: issue
   No. 4 had sixteen cleared photographs and its Home, World, Business, Culture and Long read sections all
   opened on a bare page with a photograph sitting on a story further down. compose.js already says "the lead
   follows the picture" - and, like the cover, it says so before any picture exists. This is the same rule run
   when it can work: in each section, if the opening story has no picture and a later one does, the pictured
   story opens the section. The obituary page keeps its order; who is named first there is not a layout choice. */
const pictured=st=>{const p=st&&st.photo;return !!(p&&/^https:\/\//.test(p.url||'')&&String(p.credit||'').trim()&&Math.max(+p.w||0,+p.h||0)>=600
  &&MARKS.every(k=>(p.clear||[]).includes(k))&&!(p.people!==false&&ACCUSE.test(String(st.h||st.t||''))))||!!(st&&st.art&&st.art.url)};
/* a real photograph, not a painting: 59 of 163 sections opened on a painting while a good photograph sat further down (22 Dec 2026) */
const shot=st=>pictured(st)&&!!(st.photo&&st.photo.url)&&!agency(st.photo);
function openOnPicture(e){let moved=0;
 for(const s of e.sections||[]){const st=s.stories||[];if(st.length<2||s.name==='Obituary'||shot(st[0])||(st[0].n||1)>=8&&pictured(st[0])/* the day's biggest news opens its page on its painting (27 Dec 2026) */)continue;
  /* the best-scored picture opens the section; a weak one (q 1-2) stays where it is, small */
  const strong=x=>pictured(x)&&(!x.photo||x.photo.q==null||+x.photo.q>=3),good=st.filter(x=>strong(x)&&shot(x)),from=good.length?good:pictured(st[0])?[]:st.filter(strong),top=Math.max(0,...from.map(Q)),i=st.indexOf(from.find(x=>Q(x)===top));if(i<1)continue;
  const[x]=st.splice(i,1);st.unshift(x);moved++;
  /* the summary line was written for the story that used to open; it does not travel to another story */
 }
 return moved}

const FRONT_MIN=800,FRONT=['Home','World','Around the world','America','Business','Science & Health','Tech'];
/* THE DAY'S ONE BIG EVENT COMES FIRST (release exam news-4): with a story about it in the book, the cover is chosen among those; only when none of
   them has a picture or a drawing does the rest of the issue get its turn */
function choose(e){const ev=e.cover&&e.cover.event;if(ev){const r=choose0(e,ev);const g=r.pick||r.step==='drawn'||!r.top?null:choose0(e);/* and never a smaller story than the event's own: a NASA item from two newsrooms had the US cover on the day of the Cuba strikes (31 Dec 2026) */if(!g&&r.top||g&&(!g.pick||g.pick.n<r.top.n))return{...r,ev};return g||choose0(e)}return choose0(e)}
/* an event without a picture in one edition borrows the painting made for it in the other */
function lend(f){const E=f.editions||[],ab=(e,ev)=>{const st=((e.sections||[])[(e.cover.lead||[])[0]]||{stories:[]}).stories[(e.cover.lead||[])[1]];return st&&require('./event').about(st.h||st.t,ev)};for(const e of E){const ev=e.cover&&e.cover.event;if(!ev||(e.cover.draw||{}).url)continue;const r=choose0(e,ev);if(r.pick||!r.top)continue;const o=E.find(x=>x!==e&&x.cover&&(x.cover.draw||{}).url&&ab(x,ev));if(o)e.cover.draw={...o.cover.draw}}}
function choose0(e,ev){
 const all=[];
 (e.sections||[]).forEach((s,si)=>{if(NOT_COVER.has(s.name))return;
  (s.stories||[]).forEach((st,ti)=>{if(!ev||(st.n||1)>=3&&FRONT.includes(s.name)&&require('./event').about(st.h||st.t,ev))all.push({st,lead:[si,ti],n:st.n||1,sec:s.name})})});
 if(!all.length)return{step:'type',why:'the edition has no story that may lead'};
 {/* kept from the last issue only because its page had too few (both.js): never the cover while there is another */const k=all.filter(p=>!p.st.again);if(k.length)all.splice(0,all.length,...k)}
 all.sort((a,b)=>b.n-a.n);
 const top=all[0],near=all.filter(p=>p.n>=top.n-3);
 /* THE BEST PHOTOGRAPH IN THE NEWS PAGES (David, 13 Dec 2026, after a blurred video frame took the cover because it was the
    lead's: 'Yes, use the best photo in the issue'). The eye's score decides; the lead and its near neighbours win a tie, then
    the most-reported story. News sections only - 'the cover of a news magazine is a news story' (below) still holds. A picture
    already found soft (tintAll) counts below every other. */
 const S=p=>p.st.photo.soft?0:Q(p);
 /* a story further from the lead needs a GOOD picture (4 or 5) to take the cover - an ordinary one does not outrank the lead's smaller
    photograph or its drawing - unless the lead's own turned out soft */
 const nb=widest(near.filter(p=>usable(p.st,BIG))),softLead=nb.length&&nb.every(p=>p.st.photo.soft);
 let l=nb.concat(best(all.filter(p=>!near.includes(p)&&p.n>=Math.min(3,top.n)&&FRONT.includes(p.sec)&&usable(p.st,BIG)&&!p.st.photo.soft&&(Q(p)>=4||softLead)))).sort((a,b)=>S(b)-S(a));
 if(l.length)return{step:near.includes(l[0])?'near-big':'best',pick:l[0],top,frame:false};
 l=widest(near.filter(p=>usable(p.st,FRAMED)));
 if(l.length)return{step:'near-framed',pick:l[0],top,frame:true};
 l=best(all.filter(p=>p.n>=Math.max(2,Math.ceil(top.n/2))&&usable(p.st,FRAMED)));
 if(l.length)return{step:'strong',pick:l[0],top,frame:!usable(l[0].st,BIG)};
 const d=e.cover&&e.cover.draw;
 if(d&&d.url&&d.w&&d.h)return{step:'drawn',top,draw:d};
 /* THE COVER OF A NEWS MAGAZINE IS A NEWS STORY (David, 29 Nov 2026, after a parade performance led one day's
    US edition and a macaroni-cheese recipe the next: 'The word'). When neither the lead nor a widely reported
    story had a picture, the rule went straight to 'the best photograph anywhere in the issue', and the best
    photograph is usually in Culture or Food. Before that, it now takes the best one from the FRONT of the book -
    the news sections - in the order they are printed, and a framed picture there may be a little smaller (800px: it is set
    above the headline, not across the page). A drawing made for the lead story still comes first: that is the
    day's biggest story with a picture of its own. Only if the whole front has nothing does the back get the cover. */
 /* a story three newsrooms told, wherever it stands in the news pages, before one that a single site ran (27 Dec 2026) */
 l=best(all.filter(p=>p.n>=3&&FRONT.includes(p.sec)&&usable(p.st,FRONT_MIN)));
 if(l.length)return{step:'front',pick:l[0],top,frame:!usable(l[0].st,BIG)};
 for(const name of FRONT){l=best(all.filter(p=>p.sec===name&&usable(p.st,FRONT_MIN)));
  if(l.length)return{step:'front',pick:l[0],top,frame:!usable(l[0].st,BIG)}}
 l=best(all.filter(p=>usable(p.st,FRAMED)));
 if(l.length)return{step:'any',pick:l[0],top,frame:!usable(l[0].st,BIG)};
 return{step:'type',top,why:'no photograph in this edition has been cleared at 1,000px or more, and no cover drawing was kept'};
}

const NEAR=r=>r.pick===r.top||r.pick.n>=r.top.n?'The cover is the most reported story of the day'+(r.pick.n>1?', carried by '+r.pick.n+' newsrooms':'')+', with a photograph looked at before it was printed.'
 :'The cover is one of the most reported stories of the day, carried by '+r.pick.n+' newsroom'+(r.pick.n===1?'':'s')+' against '+r.top.n+' for the biggest, and it has a photograph good enough to print.';
const NOTE={
 'near-big':r=>NEAR(r),
 'near-framed':r=>NEAR(r),
 best:r=>'The cover carries the best photograph in the news pages: '+r.pick.sec+', a story reported by '+r.pick.n+' newsroom'+(r.pick.n===1?'':'s')+'. The most reported story of the day had '+r.top.n+'.',
 strong:r=>'The most reported story of the day had no photograph that could be printed, so the cover carries the next one that did: reported by '+r.pick.n+' newsrooms against '+r.top.n+'.',
 front:r=>'The most reported stories of the day had no photograph that could be printed, so the cover carries the best one from the news pages: '+r.pick.sec+', reported by '+r.pick.n+' newsroom'+(r.pick.n===1?'':'s')+'.',
 drawn:()=>'No photograph of the lead story could be printed, so the cover carries a drawing made for it by a machine and looked at before it was printed.',
 any:r=>'No story near the top of the day had a photograph that could be printed. The cover carries the best one in the issue, from a story reported by '+r.pick.n+' newsroom'+(r.pick.n===1?'':'s')+'.',
 type:()=>'No photograph on the cover: none in this edition had been looked at and was big enough, and no drawing was kept.'
};

function apply(e){
 const opened=openOnPicture(e);
 const r=choose(e);e.cover=e.cover||{};
 const same=r.pick&&e.cover.lead&&r.pick.lead[0]===e.cover.lead[0]&&r.pick.lead[1]===e.cover.lead[1];
 /* the cover story opens its own section, on the same photograph */
 if(r.pick&&r.pick.lead[1]>0){const st=e.sections[r.pick.lead[0]].stories,[x]=st.splice(r.pick.lead[1],1);st.unshift(x);r.pick.lead=[r.pick.lead[0],0]}
 if(r.pick){e.cover.lead=r.pick.lead;e.cover.photo=r.pick.st.photo;if(r.frame)e.cover.frame=true;else delete e.cover.frame}
 else{e.cover.photo=null;delete e.cover.frame;if(r.top){/* a drawn or bare cover's story opens its section too */const[si,ti]=r.top.lead,st=e.sections[si].stories;if(ti>0&&e.sections[si].name!=='Obituary')st.unshift(st.splice(ti,1)[0]);e.cover.lead=[si,e.sections[si].name==='Obituary'?ti:0]}}
 e.cover.photoNote=r.ev&&r.pick?'The cover goes to the biggest event of the day, which '+r.ev.k+' separate stories were about. This one was carried by '+r.pick.n+' newsrooms, with a photograph looked at before it was printed.':NOTE[r.step](r);
 return{...r,moved:!!(r.pick&&!same),opened};
}

module.exports={choose,lend,apply,usable,agency};
if(require.main!==module)return;/* draw.js asks `choose` whether a photograph will do before it draws one */
if(process.argv.includes('--selfcheck')){
 const ph=(w,h,extra)=>({url:'https://x.example/p.jpg',credit:'A. Photographer',w,h,clear:MARKS.slice(),people:false,...extra});
 const iss=(stories,draw)=>({cover:{lead:[0,0],...(draw?{draw:{url:'we-art/c.jpg',w:942,h:942}}:{})},sections:[{name:'Home',stories},{name:'Back page',stories:[{t:'A standing page',n:99,photo:ph(4000,2000)}]}]});
 /* the section opens on its pictured story first, so a pictured story is at index 0 by the time the cover is chosen */
 {const c=[{t:'Putin admits missile entered Finland',n:30,photo:ph(2400,1350)},{t:'Cuba condemns the strikes',n:12,photo:ph(1920,1080)}],a=iss(c);a.cover.event={w:'cuba',k:9,n:90};const b=iss([c[0],{t:'Cuba condemns the strikes',n:12}]);b.cover.event=a.cover.event;
  if(choose(a).pick.st.t!==c[1].t||choose(b).pick.st.t!==c[0].t){console.log('  FAIL the day\'s biggest event takes the cover when it has a picture');process.exit(1)}}
 const cases=[
  ['the lead has a cover-size photograph',iss([{t:'Lead',n:12,photo:ph(2400,1350)},{t:'Other',n:10}]),'near-big',[0,0],false],
  ['a story within three of the lead has one',iss([{t:'Lead',n:12},{t:'Close',n:9,photo:ph(1920,1080)}]),'near-big',[0,0],false],
  ['a weak picture on the lead is passed over for a good one close by',iss([{t:'Lead',n:12,photo:ph(2400,1350,{q:2})},{t:'Close',n:10,photo:ph(1920,1080,{q:4})}]),'near-big',[0,0],false],
  ['a better picture elsewhere in the news pages takes the cover',{cover:{lead:[0,0]},sections:[{name:'Home',stories:[{t:'Lead',n:12,photo:ph(2400,1350,{q:3})}]},{name:'Tech',stories:[{t:'Rocket',n:3,photo:ph(1920,1080,{q:5})}]},{name:'Food',stories:[{t:'Mac and cheese',n:1,photo:ph(2560,1440,{q:5})}]}]},'best',[1,0],false],
  ['a fine picture on a story one site ran does not take the cover from the day\'s news: the lead is painted',{cover:{lead:[0,0],draw:{url:'we-art/c.jpg',w:942,h:942}},sections:[{name:'Home',stories:[{t:'Lead',n:12}]},{name:'Business',stories:[{t:'Money advice',n:1,photo:ph(1920,1080,{q:5})}]}]},'drawn',[0,0],undefined],
  ['an equal picture elsewhere does not take it from the lead',{cover:{lead:[0,0]},sections:[{name:'Home',stories:[{t:'Lead',n:12,photo:ph(2400,1350,{q:4})}]},{name:'Tech',stories:[{t:'Rocket',n:2,photo:ph(3000,1600,{q:4})}]}]},'near-big',[0,0],false],
  ['a soft picture on the lead gives way to a sharp one',{cover:{lead:[0,0]},sections:[{name:'Home',stories:[{t:'Lead',n:12,photo:ph(2400,1350,{q:4,soft:true})}]},{name:'World',stories:[{t:'Flood',n:3,photo:ph(1920,1080,{q:3})}]}]},'best',[1,0],false],
  ['a good picture in the news pages beats the lead\'s smaller one',{cover:{lead:[0,0]},sections:[{name:'Home',stories:[{t:'Lead',n:12,photo:ph(1200,675)}]},{name:'World',stories:[{t:'Flood',n:3,photo:ph(1920,1080,{q:5})}]}]},'best',[1,0],false],
  ['a picture the eye kept off the cover is passed over',iss([{t:'Lead',n:12,photo:ph(2400,1350,{cover:false})},{t:'Close',n:10,photo:ph(1920,1080)}]),'near-big',[0,0],false],
  ['the lead has only a smaller photograph',iss([{t:'Lead',n:12,photo:ph(1200,675)},{t:'Other',n:2,photo:ph(3000,1500)}]),'near-framed',[0,0],true],
  ['nothing near, a strong story has one (issue No. 4)',iss([{t:'Lead',n:12},{t:'Second',n:10},{t:'Hack',n:8,photo:ph(1500,999)},{t:'Kitchen',n:1,photo:ph(2560,1440)}]),'strong',[0,0],true],
  ['nothing strong, a drawing was kept',iss([{t:'Lead',n:12},{t:'Kitchen',n:1,photo:ph(2560,1440)}],true),'drawn',[0,0],undefined],
  ['nothing strong and no drawing: the best picture on the news pages',iss([{t:'Lead',n:12},{t:'Kitchen',n:1,photo:ph(2560,1440)}]),'front',[0,0],false],
  ['a smaller news photograph beats a bigger one at the back',{cover:{lead:[0,0]},sections:[{name:'World',stories:[{t:'Court ruling',n:3,photo:ph(940,529)},{t:'Lead',n:12}]},{name:'Food',stories:[{t:'Mac and cheese',n:1,photo:ph(1600,899)}]}]},'front',[0,0],true],
  ['nothing on the news pages: the best in the issue',{cover:{lead:[0,0]},sections:[{name:'Home',stories:[{t:'Lead',n:12}]},{name:'Food',stories:[{t:'Mac and cheese',n:1,photo:ph(1600,899)}]}]},'any',[1,0],false],
  ['a photograph that was not fully cleared is never taken',iss([{t:'Lead',n:12,photo:ph(2400,1350,{clear:['logo','text']})}]),'type',[0,0],undefined],
  ['an identifiable person under an accusing headline is never taken',iss([{t:'Minister charged with fraud',n:12,photo:ph(2400,1350,{people:true})}]),'type',[0,0],undefined],
  ['a portrait-shaped photograph is never taken',iss([{t:'Lead',n:12,photo:ph(1400,2100)}]),'type',[0,0],undefined],
  ['a standing page never takes the cover, however big its picture',iss([{t:'Lead',n:1}]),'type',[0,0],undefined]
 ];
 let bad=0;
 for(const[name,e,step,lead,frame] of cases){const r=apply(e);
  const ok=r.step===step&&e.cover.lead[0]===lead[0]&&e.cover.lead[1]===lead[1]&&(frame===undefined||!!e.cover.frame===frame)&&(step==='type'||step==='drawn'?e.cover.photo===null:!!e.cover.photo);
  if(!ok)bad++;console.log((ok?'  ok   ':'  FAIL ')+name.padEnd(62)+' -> '+r.step+' '+JSON.stringify(e.cover.lead)+(e.cover.frame?' framed':''))}
 console.log(bad?bad+' case(s) wrong':'every case behaved');process.exit(bad?1:0);
}

/* the colours, read in a bare browser page: the picture's pixels counted into 4,096 colour boxes; the page is the
   box with the most COLOURFUL area (count x saturation, ignoring near-black and near-white), darkened until cream
   reads at 7.6:1; the accent is the most vivid box, lightened until it reads at 5:1 on that page */
async function readTint(tab,bytes){
 return await tab.evaluate(async b64=>await new Promise(res=>{const im=new Image();
  im.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,160/Math.max(im.naturalWidth,im.naturalHeight));
   c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
   const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data,bx=new Map();
   for(let i=0;i<d.length;i+=4){const q=(d[i]>>4)<<8|(d[i+1]>>4)<<4|d[i+2]>>4,o=bx.get(q)||[0,0,0,0];o[0]++;o[1]+=d[i];o[2]+=d[i+1];o[3]+=d[i+2];bx.set(q,o)}
   const N=d.length/4,hsv=([r,g,b])=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),dd=M-m;let h=0;
     if(dd)h=M===r?((g-b)/dd)%6:M===g?(b-r)/dd+2:(r-g)/dd+4;return[(h*60+360)%360,M?dd/M:0,M]},
    rgb=(h,s,v)=>{const f=n=>{const kk=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(kk,4-kk,1))))};return[f(5),f(3),f(1)]},
    L=c=>{const t=c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*t[0]+.7152*t[1]+.0722*t[2]},
    cr=(a,b)=>{const x1=L(a),x2=L(b);return(Math.max(x1,x2)+.05)/(Math.min(x1,x2)+.05)},hx=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
   const cols=[...bx.values()].map(o=>({n:o[0]/N,c:[o[1]/o[0],o[2]/o[0],o[3]/o[0]].map(Math.round)})).map(o=>({...o,h:hsv(o.c)}));
   const base=cols.filter(o=>o.h[1]>.12&&o.h[2]>.2&&o.h[2]<.95).sort((a,b)=>b.n*b.h[1]-a.n*a.h[1])[0];
   if(!base)return res(null);
   let[h,sa,v]=base.h;sa=Math.min(Math.max(sa,.35),.8);let g=rgb(h,sa,v);const CR=[243,236,220];
   while(cr(g,CR)<7.6&&v>.05){v-=.01;g=rgb(h,sa,v)}
   /* the accent: all the shades of one colour are added up before choosing (25 Dec 2026: the red and gold of a throne, spread over many small brush strokes,
      lost to the pale blue behind it), then the vivid end of the winning family speaks for it. Under 1.5% of the picture in real colour is no colour: the house green or brass stays */
   const fam=new Map();for(const o of cols)if(o.h[1]>.22&&o.h[2]>.2){const k=Math.round(o.h[0]/30)%12,q=fam.get(k)||{s:0,n:0,l:[]};q.s+=o.n*o.h[1]*o.h[1]*o.h[2];q.n+=o.n;q.l.push(o);fam.set(k,q)}
   const top=[...fam.values()].sort((a,b)=>b.s-a.s)[0],real=!!top&&top.n>.015;let ac=base;
   if(real){const l=top.l.sort((a,b)=>b.h[1]*b.h[2]-a.h[1]*a.h[2]);let m=0,w=[0,0,0];for(const o of l){if(m>top.n*.35)break;m+=o.n;o.c.forEach((v,i)=>w[i]+=v*o.n)}const c=w.map(v=>Math.round(v/m));ac={n:top.n,c,h:hsv(c)}}
   let[h2,s2,v2]=ac.h;s2=Math.min(s2,.6);let a=rgb(h2,s2,v2);
   while(cr(a,g)<5&&s2>.1){v2=Math.min(.97,v2+.03);if(v2>=.97)s2-=.02;a=rgb(h2,s2,v2)}
   /* the inside pages' accent (section.tint): the same vivid colour, at the lightest shade that reads at 4.5:1 on the cream
      day page and the darkest that reads at 4.5:1 on the green night story page, so it stays a colour, never near-black; a picture with no real colour in it gives none */
   let in2=null;if(real){const[h3]=ac.h,s3=Math.min(Math.max(ac.h[1],.35),.6);let vd=.9,vn=.45,dd=rgb(h3,s3,vd),nn=rgb(h3,s3,vn);
    while(cr(dd,CR)<4.6&&vd>.05){vd-=.01;dd=rgb(h3,s3,vd)}const NB=[18,53,36];while(cr(nn,NB)<4.6&&vn<1){vn=Math.min(1,vn+.01);nn=rgb(h3,Math.max(.2,s3-(vn>=1?.1:0)),vn)}
    if(cr(dd,CR)>=4.5&&cr(nn,NB)>=4.5)in2={d:hx(dd),n:hx(nn)}}
   res({g:hx(g),a:hx(a),in:in2})};
  im.onerror=()=>res(null);im.src='data:image/jpeg;base64,'+b64}),bytes.toString('base64'));
}
const fetchBytes=u=>new Promise(res=>{const c=require('child_process').spawn('curl',['-s','--max-time','60','-L',u]),ch=[];
 c.stdout.on('data',d=>ch.push(d));c.on('error',()=>res(null));c.on('close',()=>{const b=Buffer.concat(ch);res(b.length>1000?b:null)})});
async function tintAll(f){let br=null,tab=null;
 const bytesOf=u=>/^https:\/\//.test(u)?fetchBytes(u):(()=>{try{return fs.readFileSync(path.resolve(__dirname,'../../docs/app',u))}catch(x){return null}})(),
  read=async b=>{if(!tab){br=await require('playwright').chromium.launch();tab=await br.newPage()}return readTint(tab,b).catch(()=>null)};
 for(const e of f.editions||[]){const c=e.cover||{},u=(c.photo&&c.photo.url)||(c.draw&&c.draw.url)||'';delete c.tint;
  if(u){let b=await bytesOf(u);
   if(!b)console.log((e.name||e.id)+': the cover picture could not be read, so it keeps the house green');
   /* A SOFT PICTURE (David, 13 Dec 2026: a blurred video frame, 1350x1080 in 14 KB, stretched across the cover). A photograph that small
      for its size has no detail to enlarge: under 0.035 bytes a pixel the app sets it as a small square instead (.we-sq / .we-csq). */
   /* a soft cover picture: choose again, since `choose` now counts it last - up to 4 times, then the last one stands and prints small */
   for(let i=0;b&&c.photo;i++){const px=(+c.photo.w||0)*(+c.photo.h||0);
    if(!(px&&b.length/px<.035)){delete c.photo.soft;break}
    c.photo.soft=true;console.log((e.name||e.id)+': the cover photograph is soft ('+Math.round(b.length/1024)+' KB for '+c.photo.w+'x'+c.photo.h+')');
    const was=c.photo;if(i<4)apply(e);
    if(c.photo===was||!c.photo){console.log('   no sharper one to take its place, so it prints small');break}
    console.log('   the cover moves to a sharper one: '+String((e.sections[c.lead[0]].stories[c.lead[1]]||{}).h||'').slice(0,64));b=await bytesOf(c.photo.url)}
   if(b){const t=await read(b);delete (t||{}).in;
    if(t){c.tint=t;console.log((e.name||e.id)+': page '+t.g+', accent '+t.a+' (from the picture)')}
    else console.log((e.name||e.id)+': the picture has no colour to match, so it keeps the house green')}}
  /* each section's accent comes from its first picture - a painting first, since that is what was made for the page */
  let n=0;for(const sec of e.sections||[]){delete sec.tint;const st=(sec.stories||[]).find(x=>(x.art&&x.art.url)||(x.photo&&x.photo.url));if(!st)continue;
   const b=await bytesOf((st.art&&st.art.url)||st.photo.url);if(!b)continue;const t=await read(b);if(t&&t.in){sec.tint=t.in;n++;if(process.env.TINTS)console.log('   '+sec.name+': '+t.in.d+' / '+t.in.n)}}
  console.log((e.name||e.id)+': '+n+' section'+(n===1?'':'s')+' take their accent from a picture')}
 if(br)await br.close()}

const f=JSON.parse(fs.readFileSync(EDITION,'utf8'));
let bare=0;lend(f);
for(const e of f.editions||[]){
 const r=apply(e),st=r.pick?r.pick.st:(r.top&&r.top.st);
 console.log((e.name||e.id)+': '+({'near-big':'a full-page photograph',best:'the best photograph in the news pages','near-framed':'a framed photograph',strong:'a photograph from a strong story',front:'the best photograph on the news pages',drawn:'a drawing for the lead',any:'the best photograph in the issue',type:'NO PICTURE'})[r.step]
  +(st?'  -  '+String(st.h||st.t||'').slice(0,64)+' ('+(r.pick?r.pick.n:r.top.n)+' newsroom'+((r.pick?r.pick.n:r.top.n)===1?'':'s')+')':'')
  +(r.pick?'  '+r.pick.st.photo.w+'x'+r.pick.st.photo.h+(e.cover.frame?', framed':', full page')+', '+r.pick.st.photo.credit:'')
  +(r.moved?'  [the cover story moved]':'')+(r.why?'  - '+r.why:'')+(r.opened?'\n   '+r.opened+' section'+(r.opened===1?' now opens':'s now open')+' on a pictured story':''));
 if(r.step==='type')bare++;
}
tintAll(f).catch(x=>console.log('the cover colours could not be read ('+x.message+'), so the covers keep the house green')).then(()=>{
if(WRITE){f.rev=new Date().toISOString();
 /* `again` stays on the story: this runs twice a day, and the second run put the repeated cover back (the app does not read it) */
 ED.write(EDITION,f);/* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */
 console.log('written, rev '+f.rev)}
else console.log('(nothing written - add --write)');
/* the floor (floor.js): an issue far thinner or barer than usual is not to go out */const FL=require('./floor.js'),low=GIVEN&&!/docs\/app\/world-edition\.json$/.test(GIVEN)?[]:FL.short(f,FL.past());
if(low.length){console.log('\nHOLD THIS ISSUE BACK - do not publish it: '+low.join('; ')+'. STYLEBOOK.md section 7b says what to do.');process.exit(4)}
process.exit(bare?3:0)});
