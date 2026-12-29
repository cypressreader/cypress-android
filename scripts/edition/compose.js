/* World Edition, the writer: turn the day's gathered stories into the edition file.
 *
 * This is the pass that did not exist. `pick.js` chooses the candidates from the feeds by counting, `gather.js`
 * reads each one through the app's own extractor and drops what cannot be read, and this writes
 * `world-edition.json` in the format the app already reads (WORLD-EDITION-FORMAT.md). No model is involved:
 * every field here is either the publisher's own words, a number that was counted, or a house rule.
 *
 *   node scripts/edition/compose.js --candidates cand.json --gathered got.json          # print what it would write
 *   node scripts/edition/compose.js --candidates cand.json --gathered got.json --write  # write both copies
 *
 * What it does NOT do yet, on purpose:
 *  - No photographs. A picture may only be printed once a pair of eyes has cleared it (`clear` in the format,
 *    pass 4 of the plan). Until that pass exists, every page is type - which the app already renders as the
 *    cover's third state and a section's type opener.
 *  - One edition, the US desk. The International edition needs its own desk of outlets; writing it from the
 *    same feeds would be the same magazine with a different name on it.
 *  - No editorial judgement: no rewritten headlines, no standfirsts of our own, no pull quotes in the file.
 *    The app picks a pull quote from the stored story itself, word for word, which is the rule in the format.
 */
const fs=require('fs'),path=require('path'),{ROOT}=require('./app');

const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const CAND=arg('--candidates'),GOT=arg('--gathered'),WRITE=process.argv.includes('--write');
const CLEARED=arg('--photos'),DROP=arg('--drop');
/* what the editing desk (desk.js) wrote for each story, by address: its one line from several outlets, the kind of
   piece, topic tags and the story so far. No file, or a story it said nothing about, changes nothing. */
const agency=require('./cover').agency;
const DESK=(()=>{try{return JSON.parse(fs.readFileSync(arg('--desk'),'utf8')).byLink||{}}catch(e){return {}}})();
const OUT=arg('--out')||path.join(ROOT,'world-edition.json');
const DOCS=path.resolve(__dirname,'../../docs/app/world-edition.json');
if(!CAND){console.log('need --candidates <file from pick.js> (and --gathered <file from gather.js>)');process.exit(1)}

const cand=JSON.parse(fs.readFileSync(CAND,'utf8'));
/* Without a gathered file nothing has been read, so nothing can be printed: a hollow page is the one thing the
   gate exists to prevent. Run gather.js first. */
const got=GOT?JSON.parse(fs.readFileSync(GOT,'utf8')):null;
if(!got){console.log('need --gathered <file from gather.js>: a story that has not been read must not be printed');process.exit(1)}
const read=new Map((got.kept||[]).map(k=>[k.link,k]));
/* Pictures that have been looked at. A photo reaches the page ONLY from this file: the app refuses one that is
   missing any clearance mark, and a mark can only be made by something that saw the picture. */
const pics=new Map();
if(CLEARED)for(const p of (JSON.parse(fs.readFileSync(CLEARED,'utf8')).photos||[]))pics.set(p.link,p);
/* Stories left out by hand this time: a price deal, a paid showroom listing, a newsletter round-up. Each is a
   rule the picker should learn rather than a judgement to repeat here. */
const drop=new Set(DROP?JSON.parse(fs.readFileSync(DROP,'utf8')):[]);

/* The 24 shapes the app will draw on a type cover, in the format's own order. One is chosen by the date so that
   two editions running the same day look the same and consecutive days do not. */
const SHAPES='ring arc rise fall wave grid bar split cross plus tri square diamond peak dip ripple rays bars stack zigzag frame half spiral horizon'.split(' ');
const today=new Date(),iso=d=>d.toISOString().slice(0,10);
const DATE=arg('--date')||iso(today);
const dayN=Math.floor(Date.parse(DATE+'T12:00:00Z')/864e5);

const prev=(()=>{try{return JSON.parse(fs.readFileSync(OUT,'utf8'))}catch(e){return null}})();
const issue=(prev&&prev.date!==DATE&&prev.issue?prev.issue+1:(prev&&prev.issue)||1);

/* THE BACK HALF IS HELD TO A HIGHER BAR (STYLEBOOK.md section 3). The front is the news and a short front is
   a quiet day; the back is the reason to keep the magazine open, and these sections took whatever arrived
   first. A "long read" of 400 words is not one. These are the floors, on words that were actually read; the
   reading pass then asks whether a piece that clears its floor also deserves its page. */
/* THE EDITION IS IN ENGLISH (David, 29 Nov 2026, looking at 'Palmeiras vence a Estudiantes y es campeon de la Copa
   Libertadores' on the Sport page: 'it should either use the translator if possible or not use a story in a different
   language than the user'). The magazine never rewrites a publisher's words, so it does not translate; it does not
   print the story. English is told by its small words: in English prose about one word in four is one of these, in
   Spanish, Portuguese, French or German almost none. The body decides when there is one; a headline alone is refused
   only when it carries the other languages' small words and none of English's. */
const EN_SMALL=new Set('the and of to in a is that for on with as was it by at from this are be has have he she they his her their were been not but which who will would said'.split(' '));
const FOREIGN_SMALL=/(^|\s)(el|la|los|las|del|una|uno|y|es|en|por|para|con|que|su|sus|al|como|pero|más|o|os|as|um|uma|do|da|dos|das|não|em|le|les|des|du|et|est|une|dans|pour|sur|der|die|das|und|ist|von|mit|für|auf|il|lo|gli|di|che|per|non)(?=\s|$)/gi;
const english=(title,text)=>{const w=String(text||'').toLowerCase().split(/[^a-zà-ÿ']+/).filter(Boolean).slice(0,400);
 if(w.length>=60)return w.filter(x=>EN_SMALL.has(x)).length/w.length>=.1;
 /* 'a', 'as', 'in', 'is', 'he' and 'has' are words in other languages too ('vence a Estudiantes'), so in a headline they do not count for English */
 const t=' '+String(title||'').toLowerCase()+' ',en=t.split(/[^a-zà-ÿ']+/).filter(x=>EN_SMALL.has(x)&&!/^(a|as|in|is|he|has|at|be)$/.test(x)).length,fo=(t.match(FOREIGN_SMALL)||[]).length;
 return !(fo>=2&&en===0)};
const MINW={'Long read':1200,'From the archive':400,'Explainer':400,'Back page':250,'Nature & Environment':400,'Life':400,'Ideas':600};
/* A REBUILD ON THE SAME DAY USED TO WIPE EVERY PICTURE (review of 2026-11-28). This file is written from
   nothing each time, so the second build of a day threw away every photograph that had been looked at and
   cleared, every drawing kept and every plate set - and stamped a fresh rev, so phones took the bare version
   until the review ran again an hour later. A story that is still in the issue keeps what was already
   decided about it: the clearance belongs to the picture, not to the build. */
const carried=new Map();
if(prev)for(const e of prev.editions||[])for(const sc of e.sections||[])for(const st of sc.stories||[])
 if(st&&st.l&&(st.photo||st.art||st.plate||st.inline||st.note)&&!carried.has(st.l))carried.set(st.l,st);

/* Build one edition's sections from what survived. Both editions draw on the same gathered stories, so this
   runs once per edition and the pictures and the drop list apply to both. */
let kept=[];
const tally=[];
function build(src){
 const sections=[];
 for(const s of src){
  /* a stand-by (pick.js) fills a place one of the desk's own choices left empty; the rest wait in `spare`
     for the editor's refusals (edit.js). The app reads `stories` and nothing else. */
  /* WHAT THE DESK ASKED FOR, NOT WHAT SURVIVED (30 Nov 2026). This read the number of first choices that
     made it through the gate, so a desk whose choices were thinned by the gate could never be filled back up:
     its stand-bys were gathered, were sitting right here, and were shelved into `spare` unread. On the 30 Nov
     issue the picking found 8 Home candidates for 5 places and Home printed 2. `places` has been carried from
     pick.js all along; nothing was reading it. */
  const asked=+s.places||0, survived=(s.stories||[]).filter(x=>!x.spare).length;
  const stories=[],spare=[],want=asked||survived;
  /* a gallery is asked for by how many photographs of it may be printed: the first one offered can have a single picture, and when that one is refused the section is lost */
  const shots=st=>((read.get(st.l)||{}).pics||[]).filter(p=>!agency({credit:(p.cap||'')+' '+(p.alt||''),url:p.src})).length;
  const offer=s.name==='In pictures'?(s.stories||[]).slice().sort((a,b)=>(shots(b)>=4)-(shots(a)>=4)):s.name==='Back page'?/* the magazine paints no animals: an animal story that brings its own photograph goes first */(s.stories||[]).slice().sort((a,b)=>(ANIMAL.test(a.t)&&!shots(a))-(ANIMAL.test(b.t)&&!shots(b))):s.stories||[];
  for(const st of offer){
   const r=read.get(st.l);if(!r)continue;            /* pass 1 dropped it: not read, too short, or gated */
   if(s.name==='In pictures'&&!(r.pics||[]).some(p=>!agency({credit:(p.cap||'')+' '+(p.alt||''),url:p.src})))continue;/* a gallery with no photograph we may print is not a gallery (22 Dec 2026): the next one that day takes the place */
   if(MINW[s.name]&&(r.words||0)<MINW[s.name])continue; /* too short for the page it was offered */
   if(!english(st.t,r.text))continue;                  /* the edition is in English; a story in another language is not printed */
   if(drop.has(st.l))continue;
   /* the swap rule: when the publisher's own page would not answer, another newsroom's version of the same
      story was read instead, so that is the one printed - its masthead, its headline, its address */
   const sw=r.swap&&r.swap.l?r.swap:null;
   const o={t:(sw&&sw.t)||st.t,o:(sw&&sw.o)||st.o,l:(sw&&sw.l)||st.l};
   /* the publisher's own label is taken off the headline and printed beside its name */
   {const k=/(?:\s[-\u2013\u2014|]\s(analysis|opinion)\s*$)|^(analysis|opinion)\s*[:|]\s/i.exec(o.t);if(k){o.kind=(k[1]||k[2]).replace(/^./,c=>c.toUpperCase()).replace(/.$/,c=>c.toLowerCase());o.t=o.t.replace(/^(analysis|opinion)\s*[:|]\s+/i,'')}}
   o.t=strayCaps(sentenceCase(tidyHead(o.t,o.o),r.text),r.text);
   o.o=OUTLET[String(o.o||'').toLowerCase()]||o.o;
   /* THE WRITER IS CREDITED BESIDE THE SITE (David, 9 Dec 2026: 'We need to make sure we give both the site and the
      author credit'). The feed's author, else the page's own (gather.js); for a swapped story only the page that was
      read. A name that is only the site's own, a desk, or a web address is no byline. */
   /* the story page's own name first: a 'By' line at the top of the text, then what the page shows; the list's name only when the page gives none (Forbes India and BusinessWorld printed a posting account, 25 Dec 2026) */
   {const top=(/^\s*By ([A-Z][\p{L}.’'-]*(?: (?:de|la|van|von|bin|al|[A-Z][\p{L}.’'-]*)){1,4})(?=\s*(?:,|\||\n|$| and ))/u.exec(String(r.text||'').split(/\n/)[0].slice(0,120))||[])[1];
    let w=byline(top||'',o.o)||byline(r.by,o.o)||(sw?'':byline(st.by,o.o));
    if(w&&w.length<=80&&!/^https?:|\/\//i.test(w)&&w.toLowerCase()!==String(o.o||'').toLowerCase()
     &&!/^(staff|staff writers?|editors?|editorial|admin(istrator)?|news ?desk|web ?desk|newsroom|guest|contributor)$/i.test(w))o.by=w}
   const ph=pics.get(st.l);
   if(ph)o.photo={url:ph.url,credit:ph.credit,w:ph.w,h:ph.h,people:ph.people!==false,
     clear:ph.clear,by:'Claude, looked at each one',...(ph.kb?{kb:ph.kb}:{})};
   /* the day the publisher put it out, in US Eastern time (the issue's own date is often the day after); a swapped story has none */
   if(!sw&&+st.date>0)o.pd=new Date(+st.date).toLocaleDateString('en-CA',{timeZone:'America/New_York'});
   if(st.n>1)o.n=st.n;                               /* "Reported by n of N outlets checked" */
   else o.why='The only outlet checked that carried it';
   /* the standfirst is the publisher's own summary FROM ITS FEED, never a sentence lifted out of the article */
   /* The publisher's summary, with the feed's own furniture off the end: "Read more", "Continue reading",
      "The post ... appeared first on ...". Seen on the page: "Linux Mint 27 Beta is here with a set of new
      features, and you can download it right now. See what's new: Read more..." */
   {const dk=DESK[st.l];if(dk)for(const k of ['sum','sumN','rep','fmt','tags','sofar','sofarFrom'])if(dk[k]!=null)o[k]=dk[k]}
   /* the other outlets' headlines for the SAME story (joined by the counting, and by the desk): the phone uses them to put a reader's own copies of this story together in All Stories and the Daily, where it only had shared words to go on. Headlines only, at most eight */
   {const al=[...new Set((st.sibs||[]).map(x=>String(x.t||'').replace(/\s+/g,' ').trim()).filter(t=>t&&t!==o.t))].slice(0,8);if(al.length)o.also=al}
   {const was=carried.get(o.l);if(was){for(const k of ['photo','art','plate','inline','note','noteBy'])if(was[k]&&!o[k])o[k]=was[k]}}
   /* EVERY STORY GETS ITS SUMMARY LINE, not only the one that opens the section (STYLEBOOK.md 2.5). The
      publisher's feed supplies one for nearly all of them and only the first was ever printed, which is why
      a "continued" page read as a list of headlines. The same cleaning and the same tests apply to each. */
   /* no summary in the list: the publisher's own one-line description of the story, from its page (David's pick, 27 Dec 2026: 8 of 22 stories printed none though all 8 had one) */
   /* release exam, 28 Dec 2026: a list's summary arrives cut at about 165 characters with '…' on the end. That counted as a finished sentence, so it was printed, the reviewer rightly struck it off as cut short, and the page's own whole description was never tried: 11 of 32 stories had none. A clipped line is now the last choice, and goes back to its last whole sentence */
   const clip=x=>/(\u2026|\.\.\.)\s*$/.test(x||''),dk0=st.dek&&!sw?st.dek:(r&&r.desc)||st.dek;
   if(dk0)for(const src of [...new Set([dk0,(r&&r.desc)||''])].sort((a,b)=>clip(a)-clip(b))){if(o.dek)break;if(!src)continue;
    /* stripped until nothing is left to strip: the furniture comes in layers ("...See what's new: Read more…") */
    let d=String(src).replace(/\s+/g,' ').trim();
    for(let i=0;i<4;i++){
     const was=d;
     d=d.replace(/\s*(the post\s+.*?\s+appeared first on\s+.*)$/i,'')
        .replace(/\s*[\u2013\u2014-]?\s*(read (more|on)|continue reading|see what'?s new|learn more|the post)\s*[.\u2026:]*\s*$/i,'')
        .replace(/\s*[:\u2013\u2014-]\s*$/,'').trim();
     if(d===was)break;
    }
    /* A SUMMARY THAT IS THE HEADLINE AGAIN IS NOT A SUMMARY (issue No. 4, 28 Nov). Tech's opener printed
       "AI Made Self-Hosting Fun Again (Just in Time) On November 26, a blog post titled..." under the headline
       "AI Made Self-Hosting Fun Again (Just in Time)", and the Long read printed "Americans Seen Granta" under
       "Americans Seen": the feed's summary was the title, then the outlet. dekFits passes both - they share
       every word. So the headline and the outlet's name come OFF THE FRONT first, and what is left has to be
       a sentence of its own: six words or more, and not made of the headline's words. */
    {const low=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
     const strip=(x,lead)=>{const a=low(x),b=low(lead);if(!b||!a.startsWith(b))return x;
      let n=0,i=0;const want=b.replace(/ /g,'').length;for(;i<x.length&&n<want;i++)if(/[a-z0-9]/i.test(x[i]))n++;
      return x.slice(i).replace(/^[\s:;,.\u2013\u2014|)\]-]+/,'')};
     d=strip(d,o.t);d=strip(d,o.o);d=d.replace(/\s+/g,' ').trim();
     const words=low(d).split(' ').filter(Boolean),hw=new Set(low(o.t).split(' ').concat(low(o.o).split(' ')));
     const fresh=words.filter(w=>!hw.has(w)).length;
     if(words.length<6||fresh<Math.max(4,Math.ceil(words.length*.3)))d='';
     else d=d.replace(/^([a-z])/,c=>c.toUpperCase())}
    /* A SUMMARY LINE ENDS ON A SENTENCE OR IT IS NOT PRINTED. This line used to be cut at 170 characters
       wherever that fell, and feeds cut their own at about 165, so lines ended 'as the U.S' and 'a central
       plank' - the reading pass dropped eight in one issue (28 Nov). A short line is taken whole; a long one
       is taken back to its last full sentence inside 200 characters; with no sentence end, there is no line. */
    if(d.length>150||clip(d)){const m=d.slice(0,clip(d)?200:240).match(/^[\s\S]*[.!?]["\u201d\u2019)]?(?=\s|$)/);d=m&&m[0].length>=25&&!/\b(U\.S|U\.K|Mr|Mrs|Ms|Dr|St|vs)\.$/.test(m[0])?m[0].trim():''}
    if(d&&dekFits(o.t,d,r&&r.text))o.dek=d;
   }
   /* `kind` is left out rather than guessed */
   if(st.spare&&stories.length>=want){spare.push(o);continue}
   stories.push(o);kept.push({...st,section:s.name,words:r.words});
  }
  /* A STORY ALONE ON ITS PAGE NEEDS SOMETHING TO PRINT (2 Dec 2026). A section with one story gives that story a page of its own, and the page
     prints the headline, the outlet, and then a photograph, a drawing or plate, or the summary line - whichever the story has. Granta's feed
     gives 'title + outlet' as its summary, which is rightly stripped above, so 'Sea Never Dry' reached its Long read page with nothing: 39
     characters on an empty page. The layout check refused the page, the workflow refused the ISSUE, twice in one day, and the unread issue
     with no pictures went out in its place. The same thing happened on 28 Nov with 'Americans Seen', also Granta. So: a story with nothing to
     show does not open a section alone. A stand-by that has something takes its place; if there is none the section runs empty for this
     issue, which the app and the check already treat as an ordinary day. The story is not thrown away - it waits with the stand-bys, where
     the editor can still give it a picture or a plate and print it. */
  /* ONLY WHEN THE PAGE WOULD REALLY BE A VOID. The first cut of this held back every lone story without a summary, and replaying the
     2 Dec inputs it also swapped out the Life and In pictures stories - pages the check had passed, and that the editor fills with pictures
     an hour later - for stand-bys nobody had asked for. The check refuses a page with under 50 characters of text and no picture; this
     counts the same text (the page's number, the section's name, the headline and the outlet) and steps in under 60. */
  {const bare=x=>!x.dek&&!x.photo&&!x.art&&!x.plate&&(3+s.name.length+String(x.t||'').length+String(x.o||'').length)<60;
   if(stories.length===1&&bare(stories[0])){
    const held=stories.pop(),i=spare.findIndex(x=>!bare(x));
    if(i>=0)stories.push(spare.splice(i,1)[0]);
    spare.push(held);
    for(let k=kept.length-1;k>=0;k--)if(kept[k].l===held.l&&kept[k].section===s.name){kept.splice(k,1);break}
    console.log('  held back: "'+held.t.slice(0,60)+'" ('+held.o+') would have stood alone on the '+s.name+' page with no summary, picture or drawing'+(i>=0?'; "'+stories[0].t.slice(0,50)+'" takes its place':'; the section runs empty'));
   }}
  /* The lead follows the picture. A section opens on a page of its own, and that page is a photograph when its
     lead has one, so among the stories that survived, one with a cleared picture leads and the counting order
     decides the rest. This is how magazines have always chosen what opens a section. */
  const li=stories.findIndex(x=>x.photo);
  if(li>0)stories.unshift(stories.splice(li,1)[0]);
  /* `places` travels on so edit.js can fill a refused story's place from the desk's size too, not from
     whatever this pass happened to print. The app reads `stories` and ignores the rest. */
  sections.push(Object.assign({name:s.name},asked?{places:asked}:{},{stories},spare.length?{spare}:{}));
  tally.push({name:s.name,asked:asked||survived,offered:(s.stories||[]).length,printed:stories.length,held:spare.length});
 }
 return sections;
}

/* The cover story is the most reported story of the day. Nobody picks it - that is the promise on the method
   page, and it is the whole reason the counting exists. */
/* THE COVER. The lead is the most reported story of the day - nobody picks it, which is the promise on the
   method page. But a magazine chooses its cover from among the stories strong enough to lead, and among those
   it takes the one with a photograph worth the front page; that is how covers have always been chosen, and it
   is in the pipeline plan as "the lead follows the picture". So: the top story by counting leads, unless
   another story within one newsroom of it has a cover-size picture and the top one does not. */
/* The cover names the day's lead story, and the standing pages are not it. An obituary, the archive page, the
   last-page good news, a review and an explainer each have their own place in the book and a magazine does not
   put them on the front - David, looking at the built issue: "Still showing the Duran duran story as the cover
   is that correct". Moving the death to the obituary page was only half of it; the cover was still pointing at
   it, because it was still the most reported story in the edition. */
const NOT_COVER=new Set(['Obituary','From the archive','Back page','Review','Explainer','Life','Ideas']);
function coverOf(sections){
 const all=[];
 sections.forEach((s,si)=>{if(NOT_COVER.has(s.name))return;
  s.stories.forEach((st,ti)=>all.push({st,lead:[si,ti],n:st.n||1}))});
 if(!all.length)return{lead:[0,0],story:null};
 all.sort((a,b)=>b.n-a.n);
 /* the day's one big event leads when it is in the book (event.js) */
 const ev=cand.event,on=all.filter(p=>p.n>=3&&require('./event').about(p.st.t,ev));if(on.length)all.splice(0,all.length,...on);
 const top=all[0];
 const coverable=p=>p.st.photo&&p.st.photo.w>=1600&&p.st.photo.h&&p.st.photo.w>=p.st.photo.h;
 /* How far the cover may step down to find a photograph. One newsroom was too tight: on 26 November the lead
    had a picture 1,024px wide - too small for a front page - and the magazine ran a type cover while a 6,978px
    photograph sat on a story three newsrooms behind it. Three is the limit; below that a story is not one of
    the day's leads any more and the type cover is the honest answer. */
 if(!coverable(top)){
  /* among the stories close enough to lead, the one with the best photograph for a front page - the widest,
     and landscape ahead of square. Taking the first in counting order picked a 1,920px picture while a
     6,978px one sat on a story with the same number of newsrooms. */
  const near=all.filter(p=>p.n>=top.n-3&&coverable(p))
    .sort((a,b)=>(b.st.photo.w*(b.st.photo.w/b.st.photo.h>=1.3?1.15:1))-(a.st.photo.w*(a.st.photo.w/a.st.photo.h>=1.3?1.15:1)));
  if(near.length)return{lead:near[0].lead,story:near[0].st,followedPicture:true};
 }
 return{lead:top.lead,story:top.st};
}

/* The words a headline is ABOUT: lower case, four letters or more, plurals folded, and none of the words every
   headline uses. Shared by the summary test below. */
const STOPW=new Set('that this with from have will were been says said after over into about their they them what when where which while would could should than then there these those more most some only just also amid amid first last year years week weeks today news report reports reportedly according being because before under again still every other'.split(' '));
const about=t=>new Set(String(t||'').toLowerCase().replace(/[‘’']s\b/g,'').replace(/[^a-z0-9\s-]/g,' ').split(/[\s-]+/)
 .filter(w=>w.length>=4&&!STOPW.has(w)).map(w=>w.replace(/(ies)$/,'y').replace(/s$/,'')));
/* A SUMMARY MUST BE ABOUT ITS HEADLINE (review of 2026-11-27). The Obituary opener for Anita DeFrantz printed
   "Jerry Jones says he still believes Brian Schottenheimer is the right coach for the Dallas Cowboys" under
   her name: the outlet's feed had attached another story's summary, and nothing asked. A summary now has to
   share at least one word of substance with the headline it sits under. A good summary that happens to share
   none is lost with the bad ones, which costs a line of type; the alternative cost an obituary. */
/* ...or with the opening of the article it belongs to, because a good summary often PARAPHRASES its headline
   and repeats none of it: "The group's co-founding guitarist says doctors gave him a 40% chance of survival"
   shares no word with "The Killers' Dave Keuning Reveals He Suffered 'Major Stroke'", and the headline-only
   test threw it away. Two shared words with the first 200 words of the story it was read from is the same
   proof by another route - and the Cowboys line shares none with an obituary. */
const dekFits=(head,dek,text)=>{const d=about(dek),h=about(head);for(const w of d)if(h.has(w))return true;
 const t=about(String(text||'').split(/\s+/).slice(0,200).join(' '));let n=0;for(const w of d)if(t.has(w))n++;return n>=2};
/* FURNITURE OFF A HEADLINE, AND NOTHING ELSE. The method page promises the publisher's own words, so nothing
   here rewrites one. Four things are not words: a label hung on the end ("... on Earth, space? - explainer"),
   the outlet's own name hung on the end, a trailing ellipsis or dash, and a first letter the feed left in
   lower case. */
/* THE TRAILING ELLIPSIS BLOCKED A WHOLE EDITION (1 Dec 2026, run 22 of the World Edition: FAIL, 6 problems,
   all of them one headline). Some publishers end every headline that way as house style - Drudge Report
   does - so the story arrived as "White House Christmas features hologram tree...". Nothing had been cut,
   but the page check cannot tell a house style from a clipped line and rightly refuses a headline that ends
   on an ellipsis, so the edition did not publish at all and the previous day's issue stayed live. It is
   punctuation, not words: the headline reads whole without it. A trailing dash goes the same way. */
/* labels a site hangs on the FRONT say nothing the page does not (22 Dec 2026: 'PHOTO GALLERY: Cardinal...', a leading emoji);
   'Interview:', 'Review:' and 'Opinion:' tell the reader what the piece is, so they stay */
/* THE WRITERS' NAMES AND NOTHING ELSE: the site's own name off the front ('Cointelegraph by A B'), a photographer's credit
   or the agency's name off the end, and a line the app had already cut at 60 letters loses the half word */
const byline=(v,outlet)=>{let w=String(v||'').replace(/\s+/g,' ').trim();const cut=w.length===60,o=String(outlet||'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 w=w.replace(/^by\s+/i,'');if(o)w=w.replace(new RegExp('^(?:the )?'+o+'\\s+(?:by|staff:?)\\s*','i'),'').replace(new RegExp('^(?:the )?'+o+'(?:\\s+(?:staff|team|desk|editors?|newsroom|reporters?))?$','i'),'');
 w=w.replace(/[\s,;|.\u2013\u2014-]*\b(?:photos?|photographs?|pictures?|images?|video)\b(?:\s+by\b|:).*$/i,'').replace(/\s+(?:The )?(?:Associated Press|Assoc\w*|Reuters|AFP)\.?$/,'').replace(/\s+The$/,'');
 if(cut&&w.length>=58){const i=Math.max(w.lastIndexOf(','),w.lastIndexOf(' and '),w.lastIndexOf(' And '));if(i>8)w=w.slice(0,i)}
 w=w.replace(/\s+And\s+/g,' and ').replace(/,(?=\S)/g,', ').replace(/([A-Za-z])- (?=[A-Z])/g,'$1 ').replace(/\s+and (?:other )?agencies$/i,'').replace(/[\s,;|-]+$/,'').trim();
 /* A CREDIT THAT NAMES NOBODY IS LEFT OFF (24 Dec 2026): a desk, a wire, the site itself in other words ('The FRANCE 24 Observers', 'RTÉ Entertainment', 'CNA'), or a sign-in name */
 const bare=x=>String(x||'').toLowerCase().replace(/^the /,'').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim(),bo=bare(outlet),core=bo.replace(/ (news|world|us|uk|politics|technology|business|entertainment|online|asia|canada)\b.*$/,''),bw=bare(w),init=bo.split(' ').map(x=>x[0]).join('');
 if(/\b(news service|staff reporters?|web desk|news desk|online desk|correspondents?|bureau|associated press|agencies|staff)$/i.test(w)||/^(the )?editors?$/i.test(w)||/^[A-Z]{3,}[a-z]+[A-Z]/.test(w)||/^[a-z0-9]*\d[a-z0-9]*$/i.test(w))return '';
 if(core&&(bw===core||bw.startsWith(core+' '))||init.length>2&&bw===init)return '';
 return /^[^a-z]+$/.test(w)&&/ /.test(w)?w.replace(/[\p{L}’']+/gu,x=>x[0]+x.slice(1).toLowerCase()):w};
/* a site's name made out of its web address */
const OUTLET={ibtimes:'International Business Times',theweek:'The Week',theblaze:'The Blaze',nbcdfw:'NBC DFW',gbnews:'GB News',deccanchronicle:'Deccan Chronicle',hindustantimes:'Hindustan Times',nypost:'New York Post',usatoday:'USA Today',cbsnews:'CBS News',abcnews:'ABC News',nbcnews:'NBC News',foxnews:'Fox News',skynews:'Sky News',straitstimes:'The Straits Times',scmp:'South China Morning Post',dailymail:'Daily Mail',latimes:'Los Angeles Times',sfgate:'SFGate'};
const FRONTL=/^(?:photo gallery|photo essay|photos?|in pictures|in photos|gallery|video|watch|breaking(?: news)?|exclusive|just in|update[sd]?|live(?: updates?)?|news|big story|bt big story|must[- ]read|listen|podcast)\s*[:|\u2013\u2014]\s+/i;
const tidyHead=(t,outlet)=>{let x=String(t||'').replace(/\s+/g,' ').trim();
 for(let i=0;i<3;i++){const y=x.replace(/^(?:[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D\u25A0-\u25FF\u2022|]+\s*)+/u,'').replace(FRONTL,'').trim();if(y===x||y.split(' ').length<3)break;x=y}
 x=x.replace(/([\p{L}\p{N}.!?,])“(?=[\s:;,.!?)]|$)/gu,'$1”');/* an opening quote mark where a closing one belongs */
 x=x.replace(/\s+[-–—|]\s+(explainer|analysis|opinion|review|video|watch|live|update[sd]?|exclusive|podcast)\s*$/i,'');
 x=x.replace(/\s*(?:\u2026|\.\s*\.\s*\.)\s*$/,'').replace(/\s*[-\u2013\u2014]\s*$/,'').trim();
 if(outlet){const o=String(outlet).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');x=x.replace(new RegExp('\\s+[-\\u2013\\u2014|]\\s+'+o+'\\s*$','i'),'')}
 return x.replace(/^([a-z])/,c=>c.toUpperCase())};

/* ONE CASE STYLE FOR HEADLINES: SENTENCE CASE (type review point 4, David, 11 Dec 2026; STYLEBOOK.md 'Headlines').
   Some newsrooms send Title Case ("NASA and Italian Space Agency Partner to Build Lunar Base"), most send sentence
   case, and the Contents page printed both. A Title Case headline is lowered word by word, except a word the
   article itself capitalizes in the middle of a sentence (a name: Italian Space Agency, Cisco Secure Email Gateway),
   anything with a second capital or a digit (NASA, iPhone, F-35), the first word, and the word after a colon. With
   no article text nothing is changed: a name lowered by guesswork is worse than a capital too many. */
const ANIMAL=/\b(dogs?|pupp(?:y|ies)|cats?|kittens?|horses?|birds?|owls?|bears?|wolves|wolf|whales?|dolphins?|seals?|otters?|foxe?s?|elephants?|tigers?|lions?|pandas?|penguins?|turtles?|tortoises?|sharks?|octopus|rabbits?|deer|goats?|sheep|cows?|pigs?|parrots?|animals?|zoo)\b/i;
const SMALL=/^(a|an|the|to|of|in|on|for|and|or|but|nor|at|by|as|is|are|be|with|from|into|its|it|so|if|than|that|vs)$/i;
const sentenceCase=(t,text)=>{const w=String(t||'').split(' '),body=String(text||'').split(t).join(' ');
 const long=w.slice(1).filter(x=>/^[A-Za-zÀ-ɏ]{4,}/.test(x));
 if(body.length<200||long.length<3||long.filter(x=>/^[A-Z]/.test(x)).length/long.length<.8)return t;
 const bare=x=>x.replace(/^[^A-Za-zÀ-ɏ]+|[^A-Za-zÀ-ɏ]+$/g,'').replace(/['’]s$/,''),rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 /* capitalized by the article itself in the middle of a sentence: a name */
 const named=s=>new RegExp('[a-z\\u00e0-\\u024f,;]\\s+'+rx(s)+'(?![\\w\\u00c0-\\u024f])').test(body);
 const low=x=>x[0].toLowerCase()+x.slice(1);
 /* inside quotation marks the words are a title or somebody's own: left as they are */
 const q=[];{let close='';w.forEach((x,i)=>{const o=/^[("“‘']*?(["“‘'])(?=[A-Za-z0-9])/.exec(x);if(!close&&o){const c={'“':'”','‘':'’','"':'"',"'":"'"}[o[1]];if(w.slice(i).some(y=>y.replace(/[.,;:!?)]+$/,'').endsWith(c)&&(y!==x||y.length>2)))close=c}q[i]=!!close;if(close&&x.replace(/[.,;:!?)]+$/,'').endsWith(close))close=''})}
 /* the word before ends a sentence, or is an initial or a title (Michael B. Jordan, Dr. King). U.S. and D.C. end nothing. */
 const after=p=>!/^\W*(Jr|Sr)\.["”’)]?$/.test(p)&&/[:?!…]["”’)]?$/.test(p)||(/\.["”’)]?$/.test(p)&&!/^\W*([A-Za-z]\.){2,}\W*$/.test(p)&&!/^(vs|no|v)\.$/i.test(p));
 const one=(x,i)=>{
  if(/^\([A-Z]/.test(x)&&i&&!q[i])return '('+one(x.slice(1),i);/* a word after an opening bracket is a word like any other */
  if(i===0||q[i]||after(w[i-1])||!/^([A-Z]|\d+-[A-Z])/.test(x)||/^(Mrs?|Ms|Mx|Dr|St|Sen|Gov|Rep|Prof|Gen|Sgt|Lt|Capt|Rev|Jr|Sr)\./.test(x))return x;
  const c=bare(x);
  if(SMALL.test(c)&&!/^(vitamin|plan|serie|grade|hepatitis|class|section|group|type|title)$/i.test(w[i-1])&&w[i+1])return named(x+' '+bare(w[i+1]))?x:low(x);
  if(!c||c.length<2)return x;
  if(/^[A-Z0-9][a-z0-9]*(-[A-Za-z0-9][a-z0-9]*)+$/.test(c)&&!named(c))/* Drought-Prone, 35-Year-Old; Merriam-Webster and the Belgium of Belgium-Sized are names */
   return x.split('-').map(p=>/^[A-Z][a-z]/.test(p)&&!named(bare(p))?low(p):p).join('-');
  if(/[A-Z].*[A-Z]|\d/.test(x)||named(c))return x;
  return low(x)};
 return w.map(one).join(' ')};

/* A CAPITAL LEFT IN THE MIDDLE OF A PLAIN SENTENCE ('a remarkable Telescope breakthrough', 'Update your iPhone Now') is lowered when the story itself
   writes the word small more often than large; 'TESLA' is written the way the story writes it. A capital beside another capital is a name and stays. */
const NAMEY=/^(May|March|Will|Mark|Rose|Bill|Turkey|Polish|Chase|Grant|Frank|Drew|Jack|Pat|Rob|Sue|Hope|Grace|Joy|Faith|Dawn|Summer|Apple|Amazon|Target|Gap|Meta|Visa|Shell|Ford|Swift|Nice|Reading|US|Us|It|X|God|Earth|Moon|Sun|Mars|Congress|Senate|House|Parliament|President|Pope|King|Queen|I)$/;
const strayCaps=(t,text)=>{const w=String(t||'').split(' '),body=String(text||'').split(t).join(' ');if(body.length<200)return t;
 const bare=x=>x.replace(/^[^A-Za-zÀ-ɏ]+|[^A-Za-zÀ-ɏ]+$/g,'').replace(/['’]s$/,''),rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),n=(s,b)=>(body.match(new RegExp((b||'(?<![\\w\\u00c0-\\u024f])')+rx(s)+'(?![\\w\\u00c0-\\u024f])','g'))||[]).length,cap=x=>/^[^A-Za-zÀ-ɏ]*[A-ZÀ-Þ]/.test(x||'');
 return w.map((x,i)=>{const c=bare(x);if(!c)return x;
  if(/^[A-Z]{4,}$/.test(c)){const y=c[0]+c.slice(1).toLowerCase();return !n(c)&&n(y)?x.replace(c,y):x}
  /* the other way: a family name left small after its first name ('Janet jackson') */
  if(i&&/^[a-z]{3,}$/.test(c)&&cap(w[i-1])&&!n(c)&&n(bare(w[i-1])+' '+c[0].toUpperCase()+c.slice(1)))return x.replace(c,c[0].toUpperCase()+c.slice(1));
  if(!i||!/^[A-Z][a-z]+$/.test(c)||NAMEY.test(c)||/[:?!.…]["”’)]?$/.test(w[i-1])||(i>1||w.length>2)&&cap(w[i+1])||i>1&&cap(w[i-1])||/["“‘']/.test(x)&&!/^["“‘'][A-Za-z]+["”’'][.,]?$/.test(x))return x;
  const lo=c[0].toLowerCase()+c.slice(1);return n(lo)>n(c,'(?<=[a-z,;] )')?x.replace(c,lo):x}).join(' ')};

const srcEds=(cand.editions&&cand.editions.length)?cand.editions
 :[{id:'us',name:'US Edition',regions:['US'],fallback:true,sections:cand.sections||[]}];
const built=srcEds.map(e=>{
 const sections=build(e.sections||[]);
 const{lead,story,followedPicture}=coverOf(sections);
 return{...e,sections,lead,leadStory:story,followedPicture,count:sections.reduce((n,s)=>n+s.stories.length,0)};
});
/* EVERY EDITION IS HELD TO THE MINIMUM, not only the first (review of 2026-11-27). The stop below looked at
   built[0] alone, so a one-story International edition would have been published beside a full US one - and
   had the US edition come out empty, International would have slid into its place and been treated as it.
   An edition under the bar is left out; the fallback edition being under the bar stops the whole build. */
const MINED=Number(arg('--min')||10);
const thin=built.filter(e=>e.count<MINED);
for(const e of thin)console.log('left out: '+e.name+' has only '+e.count+' stories');
const fb=built.find(e=>e.fallback)||built[0];
built.splice(0,built.length,...built.filter(e=>e.count>=MINED||e===fb));
if(fb&&built[0]!==fb){built.splice(built.indexOf(fb),1);built.unshift(fb)}
for(const e of built)console.log('  no summary under '+require('./both').bare(e)+' of '+e.sections.reduce((n,s)=>n+s.stories.length,0)+' stories in the '+e.name);
for(const m of require('./both').both({editions:built}))console.log('  also in '+m.to+', '+m.page+': '+m.t.slice(0,60)+' ('+m.n+' newsrooms)');
for(const m of require('./both').missing({editions:built}))console.log('  NOT IN '+m.from+': '+m.t.slice(0,70)+' ('+m.n+' newsrooms)');
/* and any story of fifteen newsrooms that no edition carries */{const {same,HUGE}=require('./both'),on=built.flatMap(e=>e.sections.flatMap(s=>s.stories));for(const x of (cand.pool||[]).filter(x=>x.n>=HUGE&&!on.some(y=>same(x,y))).slice(0,8))console.log('  IN NEITHER EDITION: '+x.t.slice(0,70)+' ('+x.n+' newsrooms)')}
for(const e of built){const c=coverOf(e.sections);e.lead=c.lead;e.leadStory=c.story;e.count=e.sections.reduce((n,s)=>n+s.stories.length,0)}
const total=built[0]?built[0].count:0;
const sections=built[0]?built[0].sections:[];
const lead=built[0]?built[0].lead:[0,0];
const leadStory=built[0]?built[0].leadStory:null;

const shape=e=>({
 id:e.id,name:e.name,regions:e.regions||[],fallback:!!e.fallback,
 cover:{...(cand.event?{event:cand.event}:{}),lead:e.lead,mood:'ordinary',shape:SHAPES[dayN%SHAPES.length],accent:null,
  photo:(()=>{const p=e.leadStory&&e.leadStory.photo;return p&&p.w>=1600?p:null})(),
  logo:dayN%2?'ghost':'top',
  photoNote:(e.leadStory&&e.leadStory.photo&&e.leadStory.photo.w>=1600)
   ?'The lead story\u2019s own photograph, looked at before it was printed.'
   :'No photograph on the cover: no story close enough to lead had one big enough that had been looked at.'},
 sections:e.sections
});

/* edit.js writes the memory last, after the final check (remember.js); until then the last issue's travels on */
const seen=(()=>{try{return JSON.parse(fs.readFileSync(DOCS,'utf8')).seen||[]}catch(e){return []}})(),back=(()=>{try{return JSON.parse(fs.readFileSync(DOCS,'utf8')).back||[]}catch(e){return []}})();
/* the method page names the desk's line only in an issue that carries one (the app labels it and has a switch for it) */
/* corrections (scripts/edition/correct.js) are printed for a day and a half: an edition lasts half a day, so one made late is carried into the next */
const fixes=(()=>{try{return (JSON.parse(fs.readFileSync(DOCS,'utf8')).corrections||[]).filter(x=>x&&x.text&&Date.now()-Date.parse(x.at)<36*3600e3)}catch(e){return []}})();
/* the shelf travels from issue to issue (edit.js adds to it and prunes it) */
const shelf=(()=>{try{return JSON.parse(fs.readFileSync(DOCS,'utf8')).shelf||[]}catch(e){return []}})();
const hasSum=built.some(e=>e.sections.some(s=>s.stories.some(st=>st.sum)));
/* WHAT WAS OFFERED AND COULD NOT BE PRINTED IS NOT OFFERED AGAIN (27 Dec 2026). The back pages look back a week or a month, and nothing remembered a
   piece that would not open, sat behind a sign-in or was too short: the same three Long reads were offered to eight issues running and none was ever printed. */
{const SH=require('./edit-shelf').SHELVED,h=require('./remember').h,on=new Set(built.flatMap(e=>e.sections.flatMap(s=>[...s.stories,...(s.spare||[])].map(x=>x.l))));
 for(const e of srcEds)for(const s of e.sections||[])if(SH.has(s.name))for(const st of s.stories||[]){const r=read.get(st.l);if(!on.has(st.l)&&!(r&&r.swap&&on.has(r.swap.l))&&!seen.includes(h(st.l)))seen.unshift(h(st.l))}}
const file={
 ...(fixes.length?{corrections:fixes}:{}),seen,...(back.length?{back}:{}),...(shelf.length?{shelf}:{}),format:1,date:DATE,issue,rev:new Date().toISOString(),sampled:cand.sampled||0,
 /* THE RULES, IN FULL: one short line for each fact (25 Dec 2026, David's pick; it was 480 words of report). The app prints them under a short letter
    signed Cy. Every machine-made thing is still named here, and each is labeled where it appears. */
 method:[
  'A story is big when separate news companies report it. Two desks of one company count once, and so does the same headline printed twice.',
  'When many reports are about one event, they are added up, and the cover goes to a story about it.',
  'The cover goes to a big story of the day with a photograph good enough to print, or to the biggest one with a painting made for it.',
  'The sections: '+(built[0]?built[0].sections.filter(x=>x.stories.length).map(x=>x.name).join(', '):'')+'.',
  'Each section has a fixed number of places. On a quiet day it runs short, and a section with more to say may take the place.',
  'As a rule, no news company is printed more than twice in an edition.',
  'An automatic editor opens and reads every story before it is printed, by written rules. It may only refuse a story, never rewrite one.',
  'A story that cannot be read, is behind a paywall or a sign-in, or has fewer than three paragraphs or 120 words is left out.',
  'A headline is the publisher’s own. Only a label or the site’s name hung on it is taken off, and one sent With Every Word Capitalized is set like the others.',
  'A summary line is the publisher’s own'+(hasSum?', unless it is marked Made with AI':'')+'.',
  'A photograph is the publisher’s, and each one is looked at before it is printed.',
  'Each story links to a site that lets you read it. The app never goes past a paywall and never keeps a publisher’s story on a server.',
  'Two editions a day, morning and evening. After it is out, an edition changes only to add a picture or to correct a mistake.',
  'No opinion columns, no games, no weather.',
  ...(hasSum?['Made by a machine: the one-line summary of a story several sites reported. Each stands only when a sentence in the story proves it. Tap the line under it to see that sentence and the reports; Settings can switch these off.']:[]),
  'Made by a machine: the spoken briefing.',
  'Made by a machine: the key numbers and terms behind the Explain button.',
  'Made by a machine: the short note on the Obituary page saying who the person was, put together from that publisher’s obituary and Wikipedia’s summary.',
  'Made by a machine: a painting on a page with no photograph, and the line under it.',
  'A figure or a line set large is checked word for word against the story.'
 ],
 editions:built.map(shape)
};

console.log('EDITION '+DATE+'  No. '+issue+'  '+(cand.sampled||0)+' outlets read');
for(const s of sections)console.log('  '+s.name.padEnd(18)+s.stories.length+(s.stories.length?'  '+s.stories.map(x=>x.o).join(', '):''));
for(const e of built.slice(1))console.log('  + '+e.name+': '+e.count+' stories');
console.log('\n'+total+' stories printed, '+((got.dropped||[]).length)+' dropped at the gate.');
/* THE FUNNEL, PER DESK. Printed against what the desk asked for, so a desk that cannot fill itself is visible
   in the run that made it rather than three days later in a screenshot of a half-empty page. */
if(tally.length){
 const short=tally.filter(t=>t.printed<t.asked);
 console.log('\ndesk'.padEnd(21)+'asked  offered  printed  held back');
 for(const t of tally)console.log('  '+t.name.padEnd(18)+String(t.asked).padEnd(7)+String(t.offered).padEnd(9)+String(t.printed).padEnd(9)+t.held);
 console.log(short.length?'\n'+short.length+' desk'+(short.length===1?'':'s')+' could not be filled: '+short.map(t=>t.name+' '+t.printed+'/'+t.asked).join(', ')
   :'\nevery desk filled.');
}
if(leadStory)console.log('cover: '+leadStory.t.slice(0,70)+'  ('+(leadStory.n||1)+' newsrooms, '+leadStory.o+')'
  +(built[0]&&built[0].followedPicture?'  [chosen over a story with the same count because it has a cover photograph]':''));
{const c=file.editions[0].cover;
 console.log('cover state: '+(c.photo?'photograph '+c.photo.w+'x'+c.photo.h+' ('+c.photo.credit+')':'type, '+c.shape+' shape')+', masthead '+c.logo);}

/* The stop condition from the plan, and the one rule that makes going away safe: a thin edition never replaces
   a good one. The edition already live stays live. */
const MIN=Number(arg('--min')||10);   /* --min is for trying the writer out in a cloud session, where publishers refuse us and only a handful of stories can be read. The scheduled Action leaves it alone. */
if(total<MIN){console.log('\nSTOP: only '+total+' stories survived, so the edition already live is kept. Nothing written.');process.exit(2)}

if(!WRITE){console.log('\nNothing written (no --write). Pass --write to replace '+path.relative(process.cwd(),OUT)+' and the copy in docs/app/.');process.exit(0)}
fs.writeFileSync(OUT,JSON.stringify(file,null,1));
fs.writeFileSync(DOCS,JSON.stringify(file,null,1));   /* the app is served from www/ and the site from docs/ */
console.log('\nwritten: '+path.relative(process.cwd(),OUT)+' and '+path.relative(process.cwd(),DOCS));
console.log('Now check it before it goes anywhere: node tests/layout/check.js && node tests/layout/paint.js');
