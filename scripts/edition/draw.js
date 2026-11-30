/* World Edition, pass 4d: the illustration, for the pages that are allowed one.
 *
 * David said yes to this on 2026-11-27 under a rule with a hard line down the middle of it - drawings on
 * Explainer, Long read, Review, From the archive and Back page only, never on a news page, because a
 * machine-made picture beside a news story is a picture of something that did not happen as shown and a
 * caption does not undo that: people remember pictures and forget captions.
 *
 * ON 30 NOVEMBER 2026 HE TOOK THAT LINE OUT: 'any section with no picture including news is fine to get a
 * drawing'. He had just been shown two bare pages carrying nothing but an abstract mark. So a bare page is
 * now judged the worse of the two, and `NEVER` below is empty.
 *
 * EVERYTHING THE OLD RULE RESTED ON NOW RESTS ON THESE, so do not quietly weaken one of them:
 *   - a drawing is made ONLY where there is no photograph, and a photograph always wins;
 *   - the brief may never name the literal event, a person, a face, a body part, a crowd or an animal;
 *   - nothing living and no lettering may appear in the picture;
 *   - EVERY drawing is looked at by eye before it prints, and rejecting all of them is a correct outcome;
 *   - the page labels it "Illustration made by a machine" - David's wording, 2026-11-27.
 * The Obituary is the page where this is thinnest: a drawn object beside a named person who has just died.
 * It is allowed because he said every section, but it is the first one to look hard at.
 *
 * The gate is held in two places on purpose: here, and again in the app (`WE_ART_NO`), so a bad edition file
 * cannot put a drawing on a page this repo has decided against.
 *
 * THE STYLE IS LOCKED, because a model left to itself makes the glossy rendered thing everyone recognises on
 * sight, and that would be worse than a bare page. Flat, two or three colours from the edition's own palette,
 * no gradients, no photographic rendering, no faces, no lettering. A printed cartoon or a paperback cover.
 *
 * Every one of them is labelled on the page: "Illustration made by a machine" - David's wording, 2026-11-27.
 *
 * Drawn at BUILD TIME, here, never by a phone. The file is written to docs/app/we-art/ and served from the
 * site like any other picture, so it is NOT carried inside the app and the download does not grow.
 *
 *   node scripts/edition/draw.js --edition world-edition.json            # what it would draw, nothing written
 *   node scripts/edition/draw.js --edition world-edition.json --write    # draw them and write them in
 *   node scripts/edition/draw.js --sample 4 --out dir                    # draw 4, one per section, into dir;
 *                                                                       # the issue is NOT touched. For judging
 *                                                                       # a model or a prompt by eye first.
 *   node scripts/edition/draw.js --plate picture.jpg                     # ONLY the finishing step, on a picture
 *                                                                       # already on disk. No model, no allowance.
 */
const fs=require('fs'),path=require('path'),https=require('https'),ED=require('./twin');

const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const EDITION=arg('--edition')||ED.live();
const WRITE=process.argv.includes('--write');
const SAMPLE=+arg('--sample')||0;
const REDRAW=process.argv.includes('--redraw');
const ART=path.resolve(__dirname,'../../docs/app/we-art');
/* THE PICTURE MODEL (David chose it on 30 Nov 2026 after looking at plates from five of them).
   The road here, so nobody re-walks it: flux-1-schnell (the original) ignored the composition half of the
   prompt completely - asked for ONE object filling the frame it drew a furnished ROOM with a thumbnail object
   in it, which is where the reviewer's 'jumble of cut-off objects' came from. flux-2-klein-4b was wired up but
   never drew a single picture, because the day's free allowance was spent before it could. Gemini 3 Pro Image
   draws beautifully but costs $0.134 a picture, about $129 a month at this rate. Recraft is built for flat
   vector illustration rather than photographs, which is exactly this magazine, and its CHEAPEST tier beat
   everything else on composition: full bleed, no rounded corners, no border, and it held a blank dial.
     $0.007 a picture - about $6.70 a month for every bare page in both editions.
   Sizes are a fixed list (1280x832 is the closest to the page's shape); 'vector_illustration' as a style
   returns real SVG and is billed at the dearer vector rate, so it is not used here - the plate is raster and
   the house palette is imposed below. */
const MODEL='recraftv4_1_flash_v2';
const DRAW_URL='https://external.api.recraft.ai/v1/images/generations';
const DRAW_SIZE='1280x832';

/* WHICH PAGES MAY CARRY A DRAWING - WIDENED BY DAVID, 30 Nov 2026: 'any section with no picture including
   news is fine to get a drawing'. It was Explainer, Long read, Review, From the archive and Back page only,
   on the 27 Nov rule that a machine-made picture beside a real event is a picture of something that did not
   happen. He has taken that call; a bare page is now the worse of the two. WHAT STILL HOLDS, and what the
   27 Nov rule now rests on entirely: a drawing is only ever made when there is NO photograph, the brief may
   never name the literal event or any person, nothing living or lettered may be in it, every one is looked
   at by eye before it prints, and the page labels it 'Illustration made by a machine'. To narrow it again,
   name sections here. */
const NEVER=new Set([]);

/* The style, word for word on every prompt. The negative half matters more than the positive half. */
/* The style, word for word on every prompt. Tested 27 Nov: the model obeys the SHAPE instructions well and
   ignores the COLOUR ones about half the time - a plate came back pink and pale blue however many times the
   prompt said otherwise. So the colours are not argued for here, they are imposed afterwards by housePalette.
   What this half of the prompt is for is composition: one object, centred, flat, no text, nobody in it. */
const STYLE='Two-colour screen print, flat vector editorial illustration in the style of a 1960s printed '
 +'newspaper cartoon. Solid flat fills, hard edges, bold poster shapes, no photographic rendering, no 3D, '
 +'no gradients, no soft shadows, no texture, no grain, no halftone, no distressed or weathered surface. '
 +'ONE subject, close to the viewer and drawn large, filling most of the frame and cropped by its edges. '
 +'Behind it a SIMPLE setting of two or three large flat shapes and nothing more - a sill, a horizon, a '
 +'window, a wall, a table. No clutter, no furnished room, no many small objects, no busy detail, and never '
 +'a small object floating alone in an empty field. ONE subject only, never two objects side by side. '
 +'Square corners, full bleed, the drawing runs to all four '
 +'edges. NO LIVING THING in it whatsoever. Absolutely no people, no human '
 +'figures, no faces, no hands, no crowds, no animals, no text, no letters, no numbers, no logos, no watermark, '
 +'no signature, no border, no frame, no margin.';
/* THREE ADDITIONS ON 30 NOV 2026, each for a fault seen on a real plate and not guessed at:
   - 'no texture, no grain, no halftone, no distressed surface': a model asked for a flat plate drew a
     deliberately weathered one, and a distressed texture survives the three-colour mapping as gold blotches
     all over the page. The despeckle pass below cannot help - the texture IS the drawing, at that scale.
   - 'no background scene, no room, no landscape behind it': the old model answered 'one lightbulb filling
     the frame' with a furnished room and a bulb the size of a thumbnail, which is where the reviewer's
     'jumble of cut-off objects' came from once the plate was trimmed.
   - 'no signature, no border, no frame, no margin': newer models sign their work in a corner and draw a
     border around it. Lettering of any kind is the one thing a page may never carry. */
/* "no people, no faces" alone does not hold. Asked for a Thanksgiving dinner on 27 Nov it drew a woman,
   face and all, for a story about a real named person - the breach this whole rule exists to prevent.
   Naming the KIND of picture wanted (an empty scene, a still life with nothing living in it) holds far
   better than forbidding a thing, but it is still the model's choice, so every drawing is looked at by eye
   before it prints. An automatic check needs a vision model, and the one on this account needs Meta's
   licence accepted, which is David's to accept and not mine. */
/* "generous empty space" was in here until 27 Nov and it did exactly what it says: a pumpkin the size of a
   postage stamp in the bottom third of an empty square, which a landscape crop would have cut in half. The
   page wants a picture, not a sticker. */

/* WHAT THE PICTURE IS OF - the one thing a machine should not improvise from a headline, and for a while here
   it did. Taking the concrete nouns out of 'The Bombmaker Next Door' and handing them to an illustrator got a
   picture with BOMBMAKER printed across the top in foot-high letters; 'Town Rewards a Woman...' got a shop
   sign reading TOWN REWARDS. Every drawing made from a mechanical idea was thrown away; both made from an
   idea written as a sentence were kept. So a picture editor writes the brief: a model reads the headline and
   the standfirst and names ONE concrete object. If it will not, NOTHING IS DRAWN - a bad picture is worse
   than a bare page, which is the whole rule of this file. */
const BRIEF='You are a magazine picture editor briefing an illustrator. You are given a headline and a '
 +'standfirst. Reply with ONE sentence of at most 28 words: name a single concrete inanimate subject to draw, '
 +'say plainly how it is seen, and say WHERE IT SITS - a windowsill, a tabletop beside a window, a shelf, a '
 +'doorway, a roof, a stone step, a workbench. Name a real everyday place, not a bare floor and not a '
 +'nowhere; a floor on its own gives the page nothing to look at. A sill, a '
 +'tate, a window, a horizon, a wall, a floor. THE SETTING IS SURFACES AND ARCHITECTURE ONLY - never a '
 +'second object beside the subject, never "next to a" anything: one subject, and what it rests on or '
 +'stands against. The subject must be one a reader connects to the story the '
 +'moment they read the headline, and it must be close and dominant, not lost in its setting. Keep the setting '
 +'ordinary and specific; never an empty desert, a void or a vast nowhere. Never a person, a face, a body '
 +'part, an animal, a crowd, a weapon, a flag or a logo - AND NEVER AN OBJECT THAT DEPICTS ONE: no '
 +'statue, no carving, no portrait, no figurine, no animal-shaped pin or badge, because an illustrator '
 +'draws the living thing and not the trinket. Never the emblem of a film, a team or a company. Never '
 +'anything carrying writing, and nothing that is normally PRINTED ON: no sign, no book cover, no screen '
 +'showing text, no newspaper, no label, no ticket or stub, no receipt, no card, no poster, no banknote. '
 +'An illustrator hands those back covered in invented lettering. Never '
 +'the literal event. KEEP THE VIEWPOINT PLAIN: the subject seen whole and the right way up, as anyone '
 +'would come across it. Never "seen from behind", never "coiled", "folded", "shattered" or "tangled", and '
 +'never an adjective about texture, grain, focus or light. Those read as instructions to the illustrator '
 +'and come back as something a reader cannot name: asked for a dish seen from behind it drew a lid with a '
 +'knob on it, and asked for a tightly coiled pipe it drew a tangle of rings. '
 +'Begin with "A single". No preamble, no quotation marks, no explanation.';
/* THE BRIEF AND THE STYLE USED TO CONTRADICT EACH OTHER (fixed 30 Nov 2026, the first thing the real
   pipeline showed). The brief was asked for an object and nothing else, and the style forbade any setting at
   all - so when the brief wrote "a rusted iron key abandoned on a cracked stone table in the middle of a vast
   desert", the desert was thrown away and the page got a key on a flat ground. Meanwhile the two plates of
   that day that actually looked like magazine illustrations came from a brief describing a COHERENT SCENE
   the style allowed: a radio, a sill, a window, the sun low, a curtain at the edge. So both halves now ask
   for the same thing - one dominant subject, and a simple setting of two or three large flat shapes. The
   prohibitions did not move: nothing living, no lettering, never the literal event. */
/* THE BRIEF WRITER MOVED OFF CLOUDFLARE ON 30 NOV 2026. It ran on the free Workers AI allowance, which is
   10,000 neurons for the whole account for the whole day and is shared with the plates, the last word and the
   obituary note. Spend it and the magazine draws nothing - which is exactly what happened the day the picture
   model changed. A brief is about 60 words and costs a fraction of a cent here, and it no longer competes
   with anything. */
const WORDS='gemini-3.1-flash-lite';
const WORDS_URL='https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';

async function askIdea(st){
 const r=await post(WORDS_URL,{model:WORDS,max_tokens:60,temperature:.4,
  messages:[{role:'system',content:BRIEF},
   {role:'user',content:'Headline: '+String(st.t||'')+'\nStandfirst: '+String(st.dek||'')}]});
 if(r.code!==200||!r.json||r.json.error||!r.json.choices){
  const why=(r.json&&r.json.error&&r.json.error.message)||r.raw||('HTTP '+r.code);
  return{err:why};
 }
 let t=String((((r.json.choices||[])[0]||{}).message||{}).content||'').replace(/\s+/g,' ').trim();
 t=t.replace(/^["\u201c\u2018']+|["\u201d\u2019']+$/g,'').trim();
 const m=t.match(/^(.{10,240}?[.!?])(\s|$)/);if(m)t=m[1];/* one sentence was asked for; hold it to one */
 if(!/^A single/i.test(t)||t.length<12)return{err:'the brief came back in a shape I did not ask for: '+t.slice(0,70)};
 return{idea:t};
}

/* THE REQUEST GOES THROUGH curl, NOT node's own https, and that is not a style choice. The Cloudflare key
   is injected by this environment's outbound proxy, and node's https client ignores the proxy settings
   entirely: it connected straight out, arrived at Cloudflare with no credential, and every drawing came
   back 'Authentication error' long after the token itself was working. curl honours the proxy, so the key
   is attached. Nothing here ever sees or stores the key. */
const {spawn}=require('child_process');
const post=(url,body)=>new Promise(res=>{
 const c=spawn('curl',['-s','--max-time','120','-X','POST',url,'-H','content-type: application/json','--data-binary','@-']);
 let out='',bad='';
 c.stdout.setEncoding('utf8');c.stdout.on('data',d=>out+=d);
 c.stderr.setEncoding('utf8');c.stderr.on('data',d=>bad+=d);
 c.on('error',e=>res({code:0,json:null,raw:String(e.message).slice(0,200)}));
 c.on('close',()=>{try{res({code:200,json:JSON.parse(out)})}catch(e){res({code:0,json:null,raw:(bad||out||'empty answer').slice(0,200)})}});
 c.stdin.end(JSON.stringify(body));
});

/* the picture comes back as a URL that expires, so it is fetched straight away and in bytes, not text */
const getBytes=url=>new Promise(res=>{
 const c=spawn('curl',['-s','--max-time','120','-L',url]);
 const ch=[];c.stdout.on('data',d=>ch.push(d));
 c.on('error',()=>res(null));
 c.on('close',()=>res(Buffer.concat(ch)));
});
async function draw(prompt){
 const r=await post(DRAW_URL,{prompt,model:MODEL,size:DRAW_SIZE,n:1});
 if(r.code!==200||!r.json||r.json.error||!r.json.data){
  const why=(r.json&&(r.json.error||r.json.message))||r.raw||('HTTP '+r.code);
  return{err:typeof why==='string'?why:JSON.stringify(why).slice(0,160)};
 }
 const d=(r.json.data||[])[0]||{};
 if(d.b64_json)return{png:Buffer.from(d.b64_json,'base64')};
 /* it answers with a URL unless b64 is asked for, and that URL expires - fetch it now, not later */
 if(d.url){const b=await getBytes(d.url);return b&&b.length>1000?{png:b}:{err:'the picture could not be fetched from '+d.url}}
 return{err:'the service answered without a picture'};
}
/* The safety filter refuses about one prompt in five, and it is not reading the subject: the same story
   drew fine in the other edition on the same run. It is a coin toss, so it is tossed twice. */
async function drawTwice(prompt){
 const a=await draw(prompt);
 if(!a.err)return a;
 await new Promise(r=>setTimeout(r,1500));
 return await draw(prompt);
}

/* THE HOUSE PALETTE, IMPOSED. The model will not hold a palette on instruction, so every pixel is mapped to
   one of the edition's three colours by brightness: light becomes the paper, dark becomes the ink, and a
   midtone becomes the red if it is warm and the ink if it is cool. It cannot drift, whatever the model does
   on the day, and the result reads as a real two-colour print rather than a flat render.
   Done on the canvas of the browser the pipeline already runs, so there is no new dependency and nothing
   extra has to exist on the machine that runs the scheduled build. */
const PAPER=[243,236,220],INK=[18,53,36],RED=[201,162,74];/* the CyPress colors since 30 Nov 2026: cream, evergreen, brass (they were cream, navy and red) */
/* THE PAGE'S SHAPE, ASKED FOR UP FRONT (30 Nov 2026). This used to draw a square and then cut a 3:5 band out
   of the MIDDLE of it, which threw the subject away whenever the subject sat high: a lightbulb hanging from a
   flex came back as the cone of light with no bulb in it. The picture is now requested at the page's shape, so
   there is nothing to cut. */
const ART_W=1200,ART_H=720;
async function housePalette(tab,bytes){
 const mime=(bytes[0]===0xFF&&bytes[1]===0xD8)?'image/jpeg':'image/png';
 const out=await tab.evaluate(async ([d,m,P,I,R,AW,AH])=>await new Promise(res=>{
  const im=new Image();
  im.onload=()=>{
   const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
   const x=c.getContext('2d');x.drawImage(im,0,0);
   const g=x.getImageData(0,0,c.width,c.height),a=g.data,W0=c.width,H0=c.height,N=W0*H0;
   /* 1. every pixel to one of the three house colours, by brightness. The model will not hold a palette on
         instruction, so it is imposed here and cannot drift. */
   const ix=new Uint8Array(N);
   for(let i=0,j=0;i<a.length;i+=4,j++){
    const r=a[i],gg=a[i+1],b=a[i+2],l=.299*r+.587*gg+.114*b,warm=r-(gg+b)/2;
    ix[j]=l>188?0:(l<92?1:(warm>8?2:1));
   }
   /* 2. DESPECKLE (30 Nov 2026). A hard three-way threshold turns any soft shading into salt-and-pepper: a
         gradient whose brightness crosses a threshold mid-sweep came out as gold grit sprayed over the whole
         plate. Two passes of a 3x3 majority vote: an isolated speck is outvoted by its neighbours and goes,
         while a real edge keeps its own side's majority and stays hard - which is what flat poster art wants. */
   const vote=src=>{const o=new Uint8Array(src);
    for(let y=1;y<H0-1;y++)for(let xx=1;xx<W0-1;xx++){
     const k=y*W0+xx,n=[0,0,0];
     for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)n[src[k+dy*W0+dx]]++;
     let best=0;for(let t=1;t<3;t++)if(n[t]>n[best])best=t;
     if(n[best]>=6&&best!==src[k])o[k]=best;
    }
    return o};
   let q=vote(vote(ix));
   for(let i=0,j=0;i<a.length;i+=4,j++){const t=[P,I,R][q[j]];a[i]=t[0];a[i+1]=t[1];a[i+2]=t[2];a[i+3]=255}
   x.putImageData(g,0,0);
   /* 3. Trim the outer margin, where the model leaves its strays - a signature, a stray glyph, a drawn border.
         The window is the page's shape; where the picture is not that shape already, its vertical position is
         chosen to hold the most DRAWING rather than blindly centred, so a high subject is no longer cut off.
         'Most drawing' is measured as edges - pixels whose neighbour is a different colour - and NOT as 'how
         much of it is not the paper colour'. That was tried first and picked the emptiest band of the picture,
         because a plate whose background maps to the brass is entirely 'not paper': it cropped a hanging bulb
         down to bare background with the model's signature in the corner. Flat ground has no edges whatever
         colour it is; a drawn object has nothing but. */
   const ins=Math.round(Math.min(W0,H0)*.03);
   let W=W0-ins*2,H=Math.round(W*AH/AW);
   if(H>H0-ins*2){H=H0-ins*2;W=Math.round(H*AW/AH)}
   const ox=Math.round((W0-W)/2);
   let oy=Math.round((H0-H)/2),bestInk=-1;
   if(H<H0-ins*2){
    const rowEdge=new Float64Array(H0);
    for(let y=0;y<H0-1;y++){let s=0;const k0=y*W0;
     for(let xx=ox;xx<ox+W-1;xx++){const v=q[k0+xx];if(v!==q[k0+xx+1]||v!==q[k0+W0+xx])s++}
     rowEdge[y]=s}
    let run=0;for(let y=ins;y<ins+H;y++)run+=rowEdge[y];
    bestInk=run;oy=ins;
    for(let y=ins+H;y<H0-ins;y++){run+=rowEdge[y]-rowEdge[y-H];if(run>bestInk){bestInk=run;oy=y-H+1}}
   }
   const o=document.createElement('canvas');o.width=W;o.height=H;
   o.getContext('2d').drawImage(c,ox,oy,W,H,0,0,W,H);
   res({u:o.toDataURL('image/jpeg',.9),w:W,h:H});
  };
  im.onerror=()=>res(null);
  im.src='data:'+m+';base64,'+d;
 }),[bytes.toString('base64'),mime,PAPER,INK,RED,ART_W,ART_H]);
 return out?{buf:Buffer.from(out.u.split(',')[1],'base64'),w:out.w,h:out.h}:null;
}
const key=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36)};

(async()=>{
 /* --plate <picture> : run ONLY the finishing step over a picture already on disk, and write the plate beside
    it. No model, no allowance spent. This exists because the finishing step has had two faults of its own that
    had nothing to do with the drawing - a centre crop that cut the subject out, and a three-way threshold that
    turned soft shading into grit - and both could only be seen by eye on a real picture. Keep a few awkward
    ones around and check this after touching housePalette. */
 if(arg('--plate')){
  const src=arg('--plate');
  const {openApp}=require('./app');
  const app=await openApp(),tab=await app.ctx.newPage();
  const jp=await housePalette(tab,fs.readFileSync(src));
  await app.close();
  if(!jp){console.error('could not read '+src);process.exit(1)}
  const out=arg('--out')||src.replace(/\.(jpe?g|png)$/i,'')+'-plate.jpg';
  fs.writeFileSync(out,jp.buf);
  console.log('plate '+jp.w+'x'+jp.h+' written to '+out);
  process.exit(0);
 }
 const f=JSON.parse(fs.readFileSync(EDITION,'utf8'));
 const jobs=[];
 for(const e of f.editions||[])for(const s of e.sections||[])for(const st of s.stories||[]){
  if(NEVER.has(s.name))continue;
  if(st.photo&&st.photo.url)continue;/* a real photograph always wins */
  if(st.art&&st.art.url&&!REDRAW)continue;/* a drawing already passed an eye: do not spend it again */
  jobs.push({e:e.id,section:s.name,st});
 }
 /* A DRAWING FOR THE COVER (David, 2026-11-28: "always a cover story with a picture or drawing"). Asked for
    with --cover. cover.js is the one place that decides what the cover carries; it is asked here whether a
    photograph will do, and only when none will - not the lead's, not a near story's, not a strong story's -
    is the day's lead drawn. The drawing is kept or thrown away by the same eye and the same rules as any
    other, and the app labels it "Illustration made by a machine". */
 if(process.argv.includes('--cover')){const{choose}=require('./cover');
  for(const e of f.editions||[]){const had=e.cover&&e.cover.draw;if(had)delete e.cover.draw;const r=choose(e);if(had)e.cover.draw=had;
   if(!r.top||['near-big','near-framed','strong'].includes(r.step))continue;
   if(had&&had.url&&!REDRAW)continue;
   jobs.push({e:e.id,section:'Cover',st:r.top.st,cover:e})}}
 console.log('pages that may carry an illustration and have no photograph: '+jobs.length);
 for(const j of jobs)console.log('  '+j.e+'  '+j.section.padEnd(17)+j.st.t.slice(0,54));
 if(!jobs.length)process.exit(0);

 /* --sample N [--out dir] : draw N plates and put them in a folder, TOUCHING NOTHING. Same model, same
    brief, same style, same finishing step as a real run - the only difference is that the issue is not
    written and the art folder is not pruned. It exists so a picture model or a prompt can be judged by eye
    BEFORE an issue depends on it: when the model changed on 30 Nov the day's allowance was already spent, and
    the first anyone would have seen of its work was the published magazine. One per section, so the sample
    shows the range rather than four goes at the same page. */
 if(SAMPLE){
  const out=arg('--out')||'we-art-sample';
  fs.mkdirSync(out,{recursive:true});
  /* --only "Long read,Ideas" draws just those sections, so a page can be looked at without paying for a
     dozen others. */
  const want=(arg('--only')||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  const seen=new Set(),pick=[];
  for(const j of jobs){
   if(want.length&&!want.includes(j.section.toLowerCase()))continue;
   const k=j.e+'/'+j.section;if(seen.has(k))continue;seen.add(k);pick.push(j);if(pick.length>=SAMPLE)break}
  const {openApp}=require('./app');
  const app=await openApp(),tab=await app.ctx.newPage();
  let ok=0;
  for(const j of pick){
   console.log('\n['+j.section+'] '+j.st.t.slice(0,62));
   const bb=await askIdea(j.st);
   if(bb.err){console.log('  no brief - '+bb.err.slice(0,90));continue}
   console.log('  brief: '+bb.idea);
   const r=await drawTwice(STYLE+' '+bb.idea);
   if(r.err){console.log('  not drawn - '+String(r.err).slice(0,90));continue}
   const jp=await housePalette(tab,r.png);
   if(!jp){console.log('  the finishing step could not read it');continue}
   const f=path.join(out,j.section.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'.jpg');
   fs.writeFileSync(f,jp.buf);console.log('  -> '+f+'  ('+jp.w+'x'+jp.h+')');ok++;
  }
  await app.close();
  console.log('\n'+ok+' of '+pick.length+' drawn. The issue was not touched.');
  process.exit(ok?0:1);
 }

 if(!WRITE){
  const b=await askIdea(jobs[0].st);
  console.log('\nthe brief for the first one: '+(b.idea||'REFUSED - '+b.err));
  console.log('\nnothing drawn. Pass --write.');
  process.exit(0);
 }

 fs.mkdirSync(ART,{recursive:true});
 const {openApp}=require('./app');
 const app=await openApp(),tab=await app.ctx.newPage();
 let made=0,failed=0,why='';const briefs=[];
 const live=new Set(),done=new Map();
 for(const j of jobs){
  /* the brief first. No brief, no drawing - the mechanical idea is gone and is not coming back. */
  /* ONE STORY, ONE DRAWING. Both editions usually carry the same story, and each copy was briefed, drawn and
     paid for separately - then written to the same file name, so the first edition was left pointing at a
     picture made for the second. A story already drawn in this run is given the same picture. */
  const kk=(j.cover?'c:':'s:')+(j.st.l||j.st.t);
  if(done.has(kk)){const a=done.get(kk);if(j.cover)j.cover.cover.draw={...a};else j.st.art={...a};continue}
  let idea=j.st.idea;
  if(!idea){const b=await askIdea(j.st);if(b.err){failed++;why=why||b.err;process.stdout.write('b');continue}idea=b.idea}
  briefs.push(j.section+': '+idea);
  const r=await drawTwice(STYLE+' '+idea);
  if(r.err){failed++;why=why||r.err;process.stdout.write('x');continue}
  const jp=await housePalette(tab,r.png);
  if(!jp){failed++;process.stdout.write('x');continue}
  const name=key(j.st.l||j.st.t)+(j.cover?'-c':'')+'.jpg';
  fs.writeFileSync(path.join(ART,name),jp.buf);
  const art={url:'we-art/'+name,w:jp.w,h:jp.h};done.set(kk,art);
  if(j.cover){j.cover.cover=j.cover.cover||{};j.cover.cover.draw={...art}}else j.st.art={...art};
  live.add(name);made++;process.stdout.write('.');
 }
 process.stdout.write('\n');
 /* Keep the folder to what the editions still point AT - which is not the same as what was drawn just now.
    Pruning by 'drawn this run' deleted the one good drawing the moment a skip was added, because a drawing
    that was kept rather than redrawn is exactly the one nothing in this run touched. Read the file. */
 for(const e of f.editions||[])for(const sc of e.sections||[])for(const st of sc.stories||[])
  if(st.art&&st.art.url)live.add(String(st.art.url).replace(/^.*\//,''));
 for(const e of f.editions||[])if(e.cover&&e.cover.draw&&e.cover.draw.url)live.add(String(e.cover.draw.url).replace(/^.*\//,''));
 /* ONLY THE LIVE EDITION MAY EMPTY THE LIVE FOLDER. Run on a test file with --edition, this deleted every
    published drawing the test file did not mention, and then wrote the test file over the copy the site
    serves - the clear.js accident of 27 November, still open here. The folder is pruned, and the deployed
    copy mirrored, only when the file being written IS one of the two live copies. */
 const LIVE=ED.isLive(EDITION);
 if(LIVE)for(const old of fs.readdirSync(ART))if(/\.jpg$/.test(old)&&!live.has(old))fs.unlinkSync(path.join(ART,old));

 if(made){
  f.rev=new Date().toISOString();/* an issue corrected during its own day must still reach a phone that already has it */
  ED.write(EDITION,f);/* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */
 }
 for(const b of briefs)console.log('  '+b);
 console.log(made+' drawn, '+failed+' not'+(why?' ('+why+')':''));
 if(failed&&/neurons|allocation/i.test(why))console.log('The account has spent its Workers AI allowance for today. It resets daily.');
 if(failed&&/auth/i.test(why))console.log('The Cloudflare token cannot run Workers AI. Add the "Workers AI" permission to it in the Cloudflare dashboard.');
 await app.close();
})();
