/* World Edition, pass 4: find a picture for every story, and make them easy to look at before any is printed.
 *
 * A magazine is its pictures as much as its words. The app will only print one that carries every clearance
 * mark (`clear` in WORLD-EDITION-FORMAT.md: logo, text, child, body, grief, mugshot), and those marks can only
 * come from something that has actually looked at the picture. This does the part a machine can do on its own
 * and then lays the survivors out so the looking is one glance instead of forty.
 *
 * The cheap checks first, in this order, because each one is free and throws away most of the work:
 *   - https, and not an address that names itself a logo, placeholder, sprite, avatar or tracking pixel
 *     (the app's own LOGOISH list - no second list to keep in step)
 *   - big enough: 1,600px on the long edge to be a cover, 600 inside (the app's own WE_BIG / WE_SM)
 *   - a sane shape: between 2:5 and 3:1, so banners and slivers go
 *   - measured for real by loading it, never trusted from the markup
 *
 * What comes out: photos.json (one candidate per story, with its true size and the publisher's caption) and
 * contact.png, a numbered contact sheet. Nothing is marked clear here. That is the next step and it is done by
 * eye, which is the whole point of the pass.
 *
 *   node scripts/edition/photos.js --gathered got.json --candidates cand.json --out tmp/photos
 *
 * ---------------------------------------------------------------------------------------------------------
 * THE SIX MARKS, AND WHAT EACH ONE MEANS. Written here because this is the file that prepares the looking, and
 * because a rule that lives in somebody's head drifts. Whoever or whatever clears a picture - MJ, a session,
 * David - answers these six questions about it, and `clear` lists only the ones it passes. The app prints a
 * photograph only when all six are there (`wePhotoOk` / `WE_CLEAR`), so a missing mark is simply no picture.
 *
 *   logo     Is the picture a logo, wordmark, badge, app icon or press handout dominated by one? A brand on a
 *            shirt or a van inside a real scene is fine; a picture that IS the brand is not.
 *   text     Are there words burned into the image that the page would print as if they were ours - a headline
 *            card, a quote graphic, a titled chart, a poster, a slide, a meme? Incidental words in the world
 *            (a street sign, a shop front, a protest placard in a crowd) are fine.
 *   child    Is anyone who looks under about sixteen identifiable in the frame? A crowd at a distance where no
 *            face reads is fine.
 *   body     A dead or injured body, blood, a covered corpse, a coffin with the body visible, or a person in
 *            visible physical distress from violence or disaster.
 *   grief    A person crying, mourning, being comforted; a funeral; the moment of loss. We do not print
 *            somebody's worst day as decoration on a page.
 *   mugshot  A police booking photograph, handcuffs, a perp walk, a court dock, a wanted poster.
 *
 * `people:false` is separate and says NO identifiable person is the subject of the frame. It is required when
 * the headline accuses somebody (`WE_ACCUSE` in the app), so that a story about a charge never runs a face.
 *
 * AND ONE QUESTION BEFORE THE SIX: IS IT A PHOTOGRAPH OF THIS STORY? (added 2026-11-28)
 *   Issue No. 4 printed, on a Business news page about a government department being hacked, a glossy stock
 *   picture of a hooded figure in front of screens. It passed all six marks, because none of them asks whether
 *   the picture is real. The same issue cleared a game's promotional key art and a space agency's rendering as
 *   photographs. So before the marks, ask: is this a camera's picture of a real scene, and is that scene the
 *   story's own subject? REFUSE (`ok:false`, and say which): a stock or generic image standing in for the
 *   event ("hacker at a keyboard", "gavel", "stethoscope"); a render, a CGI or AI-looking image; an
 *   illustration, a diagram, a chart; promotional key art, a poster, a book or album cover; a screenshot; a
 *   file picture of something that is not what the story is about. Write `"photo":false` in the verdict so
 *   the reason is recorded. A publicity still of the actual person or show the story is about is fine.
 *   A drawing is honest because it is labelled as one; a fake photograph is the opposite of that.
 *
 * WHAT IS NOT A REASON TO REFUSE, because the eye was being stricter than the magazine (David, 2026-11-27,
 * on a publicity still of two women in bed that this reader had refused: "Two women in bed is fine as long as
 * there's no pornography so yes you can loosen things a bit"). None of the six marks covers nudity, and a
 * refusal invented beyond them is the eye deciding policy on its own. So: intimacy, an embrace, a kiss, bare
 * shoulders or a bare back, a swimsuit, a life-drawing class, a publicity still from a drama - all fine, and
 * none of them touches `body`, which is about a dead or injured body and nothing else.
 * THE ONE LINE: a sexually explicit picture gets NO MARKS AT ALL and so never prints. It is not a mark to
 * withhold, it is a picture this magazine does not carry.
 *
 * THE SCORE AND THE COVER (AI-PLAN 2b/2c, David 6 Dec 2026: picture quality scoring, and a cover suitability check).
 * For every picture you CLEAR, also say how good a picture it is, `"q"`: 5 a picture a magazine would lead with (sharp, well
 * lit, a clear subject, something happening); 4 good; 3 ordinary but honest; 2 weak (soft, dark, cluttered, a dull room, a
 * podium); 1 poor. The best-scored picture opens its section and is preferred for the cover; a 1 or a 2 still prints inside
 * the story but never opens a section and is never the cover. Leave `q` out and the picture counts as a 3.
 * And if a cleared picture must not be the COVER, add `"cover": false` with a `why`: a cheerful or glamorous picture for a
 * grim story, a picture whose subject sits at the edge where the cover's crop would cut it, a picture that only makes sense
 * with its caption. It still prints inside. Example: {"4":{"ok":true,"people":false,"q":5},"6":{"ok":true,"q":2},
 * "8":{"ok":true,"q":4,"cover":false,"why":"a smiling portrait; the story is about his arrest"}}
 *
 * WHERE TO CROP (David, 7 Dec 2026: smart cropping). The app cuts every picture to the shape of its page - wide to tall, tall
 * to wide - and without a word from you it keeps the upper middle, which beheads a speaker standing at the left and loses a
 * boat at the bottom. For every picture you CLEAR whose subject is NOT in the upper middle, add `"focus": [x, y]`: where the
 * subject's face (or the thing the story is about) is, in percent from the left edge and from the top. A face at the far left
 * a third of the way down is [15, 33]. Two people: the point between them. Leave it out when the upper middle is right.
 * Example: {"4":{"ok":true,"q":4,"focus":[78,40]}}
 *
 * EVERY FACE (David, 12 Dec 2026: the Fold cover kept Taylor Swift clear and left Randy Newman half faded behind the
 * masthead, because one focus point only knows about one person). For every picture you CLEAR that shows a person's face,
 * add `"faces"`: one box per face, [left, top, right, bottom] in percent, from the top of the hair to the chin. Up to six;
 * a crowd where no face reads needs none. The cover lays its picture out so every box sits whole and clear of the words,
 * and keeps the framed cover when it cannot. Example: {"4":{"ok":true,"q":4,"focus":[50,30],"faces":[[8,10,32,48],[62,6,88,46]]}}
 *
 * THE BIAS IS DELIBERATE AND IT IS NOT SYMMETRIC. Wrongly clearing a picture publishes a mugshot or a grieving
 * face. Wrongly refusing one costs a bare page, which this magazine already treats as the correct outcome when
 * in doubt. So the eye does not need to be perfect, it needs to be CAUTIOUS: anything you are unsure about
 * gets no mark, and a picture with no marks does not print. Never guess in favour of printing.
 * ---------------------------------------------------------------------------------------------------------
 */
const fs=require('fs'),path=require('path'),{openApp}=require('./app'),{nasa}=require('./nasa'),{agency}=require('./cover');
let agencyOut=0;

const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const GOT=arg('--gathered'),CAND=arg('--candidates'),OUT=arg('--out')||'photos-out';
if(!GOT){console.log('need --gathered <file from gather.js>');process.exit(1)}
fs.mkdirSync(OUT,{recursive:true});

const got=JSON.parse(fs.readFileSync(GOT,'utf8'));
const cand=CAND?JSON.parse(fs.readFileSync(CAND,'utf8')):null;
/* the picture the feed carried, where there was one: often the publisher's own lead image, already sized */
const feedPic={},sibs={};
if(cand)for(const s of cand.sections||[])for(const st of s.stories||[]){
 if(st.img)feedPic[st.l]=st.img;
 if(st.sibs&&st.sibs.length)sibs[st.l]=st.sibs;
}

/* A THUMBNAIL ADDRESS IS NOT A PHOTOGRAPH (4 Dec 2026, World Edition No. 10). A feed handed over
   '...jpg?quality=85&strip=all&resize=320%2C180'. Measured from the machine that built the issue the server
   answered with the original (5163x2977), so it was accepted and printed in the issue file with that size;
   asked from anywhere else the same address gives the 320x180 it names, the app refuses a file that small,
   and the story lost its picture on every phone (and six rows of the layout check went red). An address
   that asks for a small size is rewritten to ask for 1600 wide BEFORE it is measured, so what is measured
   is what a phone will be given. */
const full=u=>{try{const x=new URL(u),q=x.searchParams,m=/^(\d+),(\d+)$/.exec(q.get('resize')||'');if(m&&+m[1]<1200){q.set('resize','1600,'+Math.round(m[2]*1600/m[1]));return x.href}return u}catch(e){return u}};
/* THE SMALLER COPY (27 Dec 2026: one sky photograph was 5.2 MB on every phone; its site offers a 0.5 MB copy). When a picture's
   own service makes a copy about 1600 wide, that one is printed, once it has answered as a picture; `kb` is what a phone will
   download, and the app leaves anything over 1 MB for Wi-Fi. */
const light=u=>{if(/[?&](s|sig|signature)=[0-9a-f]{16,}/i.test(u))return u;return u
 .replace(/^(https?:\/\/cdn\.mos\.cms\.futurecdn\.net\/[^?#]+-)(\d{4})(-80\.(?:png|jpe?g))$/i,(m,a,w,b)=>a+Math.min(+w,1600)+b+'.webp')
 .replace(/^(https?:\/\/(?:www\.)?nasa\.gov\/wp-content\/uploads\/[^?#]+\.(?:jpe?g|png|webp))$/i,'$1?w=1600')
 .replace(/^https?:\/\/assets\.science\.nasa\.gov\/(?:content\/dam|dynamicimage\/assets)\/([^?#]+\.(?:jpe?g|png|webp))(?:[?#].*)?$/i,'https://assets.science.nasa.gov/dynamicimage/assets/$1?w=1600')
 .replace(/^(https?:\/\/npr\.brightspotcdn\.com\/.*?\/resize\/)(\d{4,5})x(\d{3,5})/i,(m,a,w,h)=>+w>1600?a+'1600x'+Math.round(h*1600/w):m)
 .replace(/^(https?:\/\/(?:i\d\.wp\.com|[\w-]+\.files\.wordpress\.com)\/[^?#]+\.(?:jpe?g|png|webp))$/i,'$1?w=1600')
 .replace(/([?&](?:w|width)=)(\d{4})(?=&|$)/i,(m,a,w)=>+w>1600?a+'1600':m)};
const weigh=async u=>{try{const r=await fetch(u,{headers:{accept:'image/avif,image/webp,image/*,*/*;q=0.8'},signal:AbortSignal.timeout(15000)});if(!r.ok||!/^image\//.test(r.headers.get('content-type')||''))return 0;return Math.round((await r.arrayBuffer()).byteLength/1024)}catch(e){return 0}};
async function lighten(p){const v=light(p.src),k=await weigh(p.src);if(v!==p.src){const q=await weigh(v);if(q&&(!k||q<k)){p.src=v;p.kb=q;if(p.w>1600){p.h=Math.round(p.h*1600/p.w);p.w=1600}return}}if(k)p.kb=k}
if(process.argv.includes('--light')){/* one address, tried: node photos.js --gathered x --light <address> */const p={src:arg('--light'),w:2000,h:1125};lighten(p).then(()=>{console.log(JSON.stringify(p));process.exit(0)})}
else (async()=>{
 const app=await openApp(),page=app.page;

 const stories=(got.kept||[]).map(k=>({link:k.link,title:k.title,outlet:k.outlet,section:k.section,text:String(k.summary||k.text||k.dek||'').slice(0,1500),
   sibs:sibs[k.link]||[],
   pics:[...(feedPic[k.link]?[{src:feedPic[k.link],cap:'',alt:'',fromFeed:1}]:[]),...(k.pics||[])].map(x=>Object.assign({},x,{src:full(x.src)}))}));

 /* THE OTHER OUTLETS WHO COVERED IT. A story whose own page gave nothing printable is not a story without a
    picture: two or three other newsrooms covered the same event, each with its own photographer. Their pages
    are opened in a tab of their own and read for the picture the publisher put at the top - the share image
    and the article's own figures, with the caption the publisher wrote under it. Only for stories that need
    one, at most two siblings each, so the run does not double in length for pictures it already has. */
 const tab=await app.ctx.newPage();
 async function fromSibling(u){
  try{
   await tab.goto(u,{waitUntil:'domcontentloaded',timeout:20000});
   await tab.waitForTimeout(800);
   return await tab.evaluate(()=>{
    const out=[],add=(src,cap,alt,og)=>{if(/^https:\/\//.test(src||''))out.push({src,og:!!og,cap:(cap||'').replace(/\s+/g,' ').trim().slice(0,220),alt:(alt||'').slice(0,160)})};
    const og=document.querySelector('meta[property="og:image"],meta[name="twitter:image"]');
    if(og)add(og.getAttribute('content'),'','',1);
    for(const f of [...document.querySelectorAll('figure')].slice(0,4)){
     const im=f.querySelector('img'),c=f.querySelector('figcaption');
     if(im)add(im.getAttribute('src')||im.getAttribute('data-src'),c&&c.textContent,im.getAttribute('alt'));
    }
    return out;
   });
  }catch(e){return[]}
 }

 let n=0,asked=0;
 for(const s of stories){
  /* measured in the page: the app's own junk-address rule first, then the picture is actually loaded, because
     a publisher's markup lies about size more often than not */
  const seen=new Set();
  /* FURNITURE WAS CROWDING OUT THE PHOTOGRAPH (review of 2026-11-27). Only twelve pictures a story are
     measured, taken in page order - and of 112 candidates in one run 12 were social-media icons, 28 were one
     site's thumbnails and most of the rest were related-story tiles, so on a busy page the real photograph
     could be thirteenth and never looked at. Icons go before the count; then the declared lead photograph,
     then anything the publisher captioned, then the rest. */
  const FURN=/\.svg(\?|$)|\/(icons?|social-icons?|sprites?|emoji|featured-programs?)\//i;
  const list=s.pics.filter(p=>{if(FURN.test(p.src))return false;const k=p.src.split(/[?#]/)[0];if(seen.has(k))return false;seen.add(k);return true})
   .map((p,i)=>({p,i})).sort((x,y)=>((x.p.og?0:x.p.cap?1:2)-(y.p.og?0:y.p.cap?1:2))||x.i-y.i).map(x=>x.p).slice(0,12);
  /* A NEWS AGENCY'S PHOTOGRAPH NEVER PRINTS (cover.js AGENCY, the app's WE_AGENCY), and the eye looking at the sheet
     cannot see that rule (No. 18, 12 Dec 2026: the Serbian blast photo, 'Photograph: Gavrilo Andric/Reuters', was
     cleared by eye and refused by the app). So it never reaches the sheet: dropped here, before measuring, so a
     story whose own picture was an agency's goes on to ask the other outlets, and else is painted. */
  const measure=async ps=>{const keep=ps.filter(p=>!agency({credit:(p.cap||'')+' '+(p.alt||''),url:p.src}));agencyOut+=ps.length-keep.length;return page.evaluate(async ps2=>{
   const out=[];
   for(const p of ps2){
    if(LOGOISH.test(p.src)||/\/(avatar|icon|logo|badge|pixel|1x1)\b/i.test(p.src))continue;
    const d=await new Promise(res=>{const im=new Image();let done=0;
      im.onload=()=>{if(!done++)res({w:im.naturalWidth,h:im.naturalHeight})};
      im.onerror=()=>{if(!done++)res(null)};
      setTimeout(()=>{if(!done++)res(null)},9000);im.referrerPolicy='no-referrer';im.src=p.src});
    if(!d||!d.w)continue;
    const long=Math.max(d.w,d.h),r=d.w/d.h;
    if(long<WE_SM||r<0.4||r>3)continue;
    /* WHICH PICTURE A MAGAZINE WOULD CHOOSE, among the ones that are clean enough to print.
       Biggest is not the same as best, so size is only the start:
       - a share card is not a photograph. An address that says og, social, share, card or twitter is the
         picture a publisher made for a link preview, and it usually has the headline printed across it;
       - a page's own figure, with the caption the publisher wrote under it, beats a bare image with none;
       - a section opener is a wide page, so a landscape picture opens it and a portrait fights it;
       - and the file still has to be big enough to print across that page. */
    const card=/\b(og|social|share|card|twitter|meta|preview|thumb)\b|[?&](w|width)=(\d{2,3})\b/i.test(p.src)&&!p.cap&&!p.og;
    let score=Math.min(long,4000)/1000;          /* size, but with a ceiling: 4,000px is not twice as good as 2,000 */
    if(p.cap)score+=1.2;                          /* the publisher wrote a caption under it: it is a picture of the story */
    if(!p.fromFeed&&!p.og)score+=.3;              /* the article's own figure rather than the feed's thumbnail */
    if(card)score-=1.5;
    if(r>=1.2&&r<=2.2)score+=.8;                  /* a landscape that fits a page */
    else if(r<1)score-=.6;                        /* a portrait on a page built wide */
    out.push({...p,w:d.w,h:d.h,long,score,card,cover:long>=WE_BIG&&r>=1.1&&!card});
   }
   /* best first, and the size rule still decides what may open a section */
   out.sort((a,b)=>b.score-a.score);
   return out;/* the winner opens the story; the rest are what a long read can carry inside it */
  },keep)};

  /* THE CREDIT UNDER IT, READ ON THE PAGE (credit.js, 22 Dec 2026: 59 of the last 138 printed photographs were an agency's,
     unseen because only the site's name had come with them). An agency's goes; a real credit is printed; a picture nobody
     credits may print inside, under the site's name, and never on the cover. */
  const credited=async(ps,page)=>{if(!ps.length)return ps;const cs=await require('./credit').read(tab,page,ps.map(p=>p.src));
   return ps.filter((p,i)=>{const c=cs[i];if(agency({credit:c.said,url:p.src})){agencyOut++;return false}
    p.name=c.name;if(!c.name)p.uncredited=1;return true})};
  s.all=await credited(await measure(list),s.link);s.best=s.all[0]||null;
  /* nothing printable of its own, or nothing big enough to open a section: ask the others who were there */
  if((!s.best||!s.best.cover)&&s.sibs.length){
   for(const sb of s.sibs.slice(0,2)){
    const got2=await fromSibling(sb.l);asked++;
    if(!got2.length)continue;
    const b=(await credited(await measure(got2.map(p=>({...p,outlet:sb.o}))),sb.l))[0];
    if(b&&(!s.best||b.long>s.best.long)){s.best={...b,outlet:sb.o,sib:sb.o};}
    if(s.best&&s.best.cover)break;
   }
  }
  /* a space story nobody has a printable picture for: NASA's own photograph of the thing it names, dated (nasa.js) */
  if(!s.best&&/^(Science & Health|Nature & Environment|Explainer|Tech)$/.test(s.section||'')){
   const b=(await measure(await nasa(s.title,s.text)))[0];if(b)s.best={...b,sib:'NASA',outlet:'NASA'}}
  process.stdout.write(s.best?(s.best.sib?'s':'.'):'x');n++;
 }
 process.stdout.write('\n');

 const have=stories.filter(s=>s.best);
 if(agencyOut)console.log(agencyOut+' news-agency picture'+(agencyOut===1?'':'s')+' left off the sheet (they never print)');
 console.log(have.length+' of '+stories.length+' stories have a picture that passes the cheap checks ('
  +have.filter(s=>s.best.sib).length+' of them from another outlet that covered the story, '+asked+' sibling pages opened)');
 for(const s of have)console.log('  '+String(s.best.w+'x'+s.best.h).padStart(10)+(s.best.cover?' COVER':'      ')+'  '+s.section.padEnd(17)+s.title.slice(0,48));

 /* THE PICTURES INSIDE A LONG READ. The opener takes the best picture; a long read may also carry two or
    three from the body, where the publisher had them. The rules are mechanical, and they exist because the
    raw list is mostly furniture - one story offered twelve pictures all sitting after paragraph 23, which is
    a related-articles strip, not the article:
      - the publisher must have written a caption under it - that caption becomes the credit the app requires,
        and a picture nobody captioned is usually furniture;
      - never a share card, never the one already opening the story;
      - `after` (how many paragraphs stood before it) must be a real position in the body;
      - THREE OR MORE SHARING ONE POSITION IS A STRIP, and the whole cluster goes;
      - never two within two paragraphs of each other, so they are spread through the read - except in a
        gallery, where the pictures are the article and spacing them would print every other one.
    They are still only CANDIDATES: like every picture, each one needs its six marks before it can print. */
 /* WIDENED 30 Nov 2026, then opened to every section on 1 Dec (see below). The whole path already existed -
    gather collects the pictures, this offers them, the editor clears them, clear.js writes them in and the app
    lays them out - and it was switched on for the Long read ALONE, so in practice almost nothing ever
    qualified and no reader ever saw a second picture. */
 /* OPENED TO EVERY SECTION, AND THE THREE-PICTURE CAP LIFTED (David, 1 Dec 2026: 'if a story carries more
    pictures it should come with the pictures that are part of the article, assuming they aren't restricted').
    It ran on three sections and kept at most three, because an ordinary news story's extra pictures are
    usually a related-stories rail rather than the article's own. That guess is no longer needed: the rules
    that remain already say which pictures belong to the article - the publisher must have captioned it, it
    must sit at a real place in the body, it is never the share card or the opener, and three sharing one
    position is a strip and goes as a cluster. What a story has after all that IS what the article carries.
    Measured on ten ordinary stories: 20 pictures between them and 4 captioned, so this is a small change
    away from galleries and a large one for them. Everything still needs all six marks before it prints. */
 /* The spacing rule stays everywhere EXCEPT a gallery. Two photographs within two paragraphs crowd a column
    of prose - but in 'In pictures' the pictures ARE the article, one to a caption, so spacing them would
    print every other one and silently halve the story. */
 for(const s of have){
  const by={};(s.all||[]).forEach(p=>{if(p.after>0)by[p.after]=(by[p.after]||0)+1});
  const body=(s.all||[]).filter(p=>p!==s.best&&p.cap&&!p.card&&p.after>0&&by[p.after]<3)
    .sort((a,b)=>a.after-b.after);
  const gallery=s.section==='In pictures';
  const keep=[];for(const p of body){if(!gallery&&keep.length&&p.after-keep[keep.length-1].after<2)continue;keep.push(p)}
  s.inl=keep;
 }
 const inls=have.flatMap(s=>(s.inl||[]).map(p=>({s,p})));
 if(inls.length)console.log(inls.length+' picture'+(inls.length===1?'':'s')+' offered from inside stories');

 /* one numbered list for the sheet and for photos.json, so a verdict about number 7 means number 7 in both */
 const cards=[...have.map(s=>({s,p:s.best,kind:'opener'})),...inls.map(x=>({s:x.s,p:x.p,kind:'inline'}))]
   .map((c,i)=>({...c,no:i+1}));

 {const L=cards.map(c=>c.p);for(let i=0;i<L.length;i+=6)await Promise.all(L.slice(i,i+6).map(lighten))}

 /* The contact sheet: every candidate at a size a person can judge, numbered, with what the publisher wrote
    under it. One picture to look at instead of forty files to open. */
 const sheet=`<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:#f6f4ef;font:13px/1.35 system-ui,sans-serif;color:#15202b}
  .g{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:14px}
  figure{margin:0;background:#fff;border:1px solid #d8d3c7;display:flex;flex-direction:column}
  img{width:100%;height:190px;object-fit:cover;display:block;background:#e6e2d8}
  figcaption{padding:7px 9px;display:flex;flex-direction:column;gap:3px}
  b{font-size:15px}.s{color:#6b6559;font-size:11px}.c{font-size:11px;color:#3d4954}
 </style><div class="g">${cards.map(({s,p,kind,no})=>`<figure>
   <img src="${p.src}" referrerpolicy="no-referrer">
   <figcaption><b>${no}. ${s.section}${kind==='inline'?' &middot; inside the story':''}</b>
    <span class="s">${p.sib?p.sib+' (for '+s.outlet+')':s.outlet} &middot; ${p.w}&times;${p.h}${p.cover?' &middot; cover size':''}${kind==='inline'?' &middot; after paragraph '+p.after:''}</span>
    <span class="c">${(s.title||'').replace(/[<&]/g,'')}</span>
    <span class="s">${p.uncredited?'no credit on the page: not for the cover':'credit: '+p.name.replace(/[<&]/g,'')} &middot; ${((p.cap||p.alt||'no caption')).replace(/[<&]/g,'').slice(0,120)}</span>
   </figcaption></figure>`).join('')}</div>`;
 fs.writeFileSync(path.join(OUT,'contact.html'),sheet);
 const sheetTab=tab;
 await sheetTab.setViewportSize({width:1280,height:900});
 await sheetTab.goto('file://'+path.resolve(OUT,'contact.html'),{waitUntil:'networkidle'}).catch(()=>{});
 await sheetTab.waitForTimeout(2500);
 await sheetTab.screenshot({path:path.join(OUT,'contact.png'),fullPage:true});

 fs.writeFileSync(path.join(OUT,'photos.json'),JSON.stringify({made:new Date().toISOString(),
   photos:cards.map(({s,p,kind,no})=>({no,kind,link:s.link,title:s.title,outlet:s.outlet,section:s.section,
     url:p.src,w:p.w,h:p.h,cover:!!p.cover,from:p.sib||s.outlet,...(kind==='inline'?{after:p.after}:{}),
     ...(p.uncredited?{uncredited:1}:{}),...(p.kb?{kb:p.kb}:{}),
     credit:kind==='inline'?(p.cap||'').trim()||p.name||s.outlet:p.name||p.sib||s.outlet}))},null,1));
 console.log('\nwritten: '+path.join(OUT,'photos.json')+' and '+path.join(OUT,'contact.png'));
 console.log('NOTHING IS CLEARED YET. Look at the sheet, then mark each one.');
 await app.close();
})();
