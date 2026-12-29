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
 *   - the brief may never name the literal event, a person, a face, a body part or a crowd;
 *   - no person and no lettering may appear in the picture. ONE REAL ANIMAL may, since 25 Dec 2026 (David picked it on
 *     the review page): only when the story's own headline is about that animal, seen whole, calm and unhurt, and the
 *     finished painting is compared with the headline before it is kept (`looksRight`);
 *   - EVERY drawing is looked at by eye before it prints, and rejecting all of them is a correct outcome;
 *   - the page labels it "CyPress Studio · Made with AI" - David's wording, 2026-12-09 (was "CyPress Studio · Made with AI", 2026-11-27).
 * The Obituary is the page where this is thinnest: a drawn object beside a named person who has just died.
 * It is allowed because he said every section, but it is the first one to look hard at.
 *
 * The gate is held in two places on purpose: here, and again in the app (`WE_ART_NO`), so a bad edition file
 * cannot put a drawing on a page this repo has decided against.
 *
 * THE STYLE IS LOCKED, because a model left to itself makes the glossy rendered thing everyone recognises on
 * sight, and that would be worse than a bare page. Since 8 Dec 2026 it is a GOUACHE PAINTING in the manner of a
 * literary magazine (David, choosing it over the flat two-colour print and a woodcut: 'I like painting because
 * colors are limitless' - each picture brings its own colours, which the cover's colour match is made from).
 * Still no faces, no people, no lettering.
 *
 * Every one of them is labelled on the page: "CyPress Studio · Made with AI" - David's wording, 2026-12-09 (was "CyPress Studio · Made with AI", 2026-11-27).
 *
 * Drawn at BUILD TIME, here, never by a phone. The file is written to docs/app/we-art/ and served from the
 * site like any other picture, so it is NOT carried inside the app and the download does not grow.
 *
 *   node scripts/edition/draw.js --edition world-edition.json            # what it would draw, nothing written
 *   node scripts/edition/draw.js --edition world-edition.json --write    # asks YOU for the picture ideas first (tmp-ideas.json), then
 *                                                                       # --ideas tmp-ideas.json --write paints them and writes them in
 *   node scripts/edition/draw.js --sample 4 --out dir                    # draw 4, one per section, into dir;
 *                                                                       # the issue is NOT touched. For judging
 *                                                                       # a model or a prompt by eye first.
 *   node scripts/edition/draw.js --edition f --cover --list ideas.json      # every page that will be painted, for the EDITOR to
 *                                                                       # write the picture idea of (see THE EDITOR WRITES THE IDEA)
 *   node scripts/edition/draw.js --edition f --cover --ideas ideas.json     # check those ideas; add --write to paint them
 *   node scripts/edition/draw.js --plate picture.jpg                     # ONLY the finishing step, on a picture
 *                                                                       # already on disk. No model, no allowance.
 */
const fs=require('fs'),path=require('path'),https=require('https'),ED=require('./twin');

const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
function WRITE0(){return process.argv.includes('--write')&&!arg('--plate')&&!arg('--sample')}
const NOED=process.argv.includes('--no-editor'),ASK=WRITE0()&&!arg('--ideas')&&!NOED,SHEET=arg('--list')||(ASK?path.resolve('tmp-ideas.json'):null),IDEAS=arg('--ideas');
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
/* THE MIX (David, 8 Dec 2026, from six inside stories painted by both: https://claude.ai/artifact/BLgjLXxE5MCGBXnuF8uMeB).
   The full model gets the object right (a real astrolabe where the flash model painted a ship's wheel) at five
   times the price, 35 credits against 7. It paints where a picture is seen biggest: the cover and the story a
   section opens on. Everything else is the flash model. About 14 of 33 a night, ~$16 a month. */
const MODEL_BIG='recraftv4_1';
const DRAW_URL='https://external.api.recraft.ai/v1/images/generations';
const DRAW_SIZE='1280x832';

/* WHICH PAGES MAY CARRY A DRAWING - WIDENED BY DAVID, 30 Nov 2026: 'any section with no picture including
   news is fine to get a drawing'. It was Explainer, Long read, Review, From the archive and Back page only,
   on the 27 Nov rule that a machine-made picture beside a real event is a picture of something that did not
   happen. He has taken that call; a bare page is now the worse of the two. WHAT STILL HOLDS, and what the
   27 Nov rule now rests on entirely: a drawing is only ever made when there is NO photograph, the brief may
   never name the literal event or any person, nothing living or lettered may be in it, every one is looked
   at by eye before it prints, and the page labels it 'CyPress Studio · Made with AI'. To narrow it again,
   name sections here. */
const NEVER=new Set(['In pictures']);/* the pictures ARE the story there: a painting instead of them is an empty page (22 Dec 2026) */

/* The style, word for word on every prompt. The negative half matters more than the positive half. */
/* The style, word for word on every prompt. Tested 27 Nov: the model obeys the SHAPE instructions well and
   ignores the COLOUR ones about half the time - a plate came back pink and pale blue however many times the
   prompt said otherwise. That was when the colours were imposed afterwards; a painting chooses its own now.
   What the prompt is still for is composition: one subject, high in the frame, no text, nobody in it. */
const STYLE='Gouache editorial painting in the manner of a classic literary magazine illustration: visible '
 +'brush strokes, rich colour chosen to suit the scene, soft natural light, painterly, calm and thoughtful. '
 +'ONE subject, seen whole and drawn large, in a simple everyday setting. No clutter, no many small objects. '
 +'Never leave bare paper or an unfinished edge. Square corners, full bleed, the painting runs to all four edges. '
 +'Absolutely no people, no human figures, no faces, no hands, no crowds, '
 +'no text, no letters, no numbers, no logos, no watermark, no signature, no border, no frame, no margin. ';
const NOLIFE='NO LIVING THING in it whatsoever, no animals. ';
const ALIVE='The animal is the only living thing: one, seen whole from nose to tail, true to its kind, calm, unhurt, in its own place. ';
/* only a cover sets type over its painting, so only a cover's subject is pushed up over an empty lower third (25 Dec 2026) */
const COVERCOMP='Composition: the main subject sits in the UPPER HALF of the picture; the lower third is a quiet, fully '
 +'painted continuation of the scene - floor, water, ground or shadow - with no important detail, because the '
 +'page sets type over it. ';
/* ...and every other painting is handed a view, the next one along each time, so two neighbors never look alike (about ten lone
   buildings among 30 paintings on 24 Dec) */
const VIEW=['seen at street level, from where a person would stand','seen from high above, looking down','seen very close, filling the picture','seen from far away, small in a wide scene','seen through a window or a doorway'];
/* WHY 'UPPER HALF': on the Fold and tablet cover the picture runs the full height and the lower part sits under
   the type. The first painting tried had its microphone low in the frame and it vanished under the headline;
   asked for the subject up top, the second kept it. */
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
/* THE BRIEF, REWRITTEN FOR PAINTINGS (8 Dec 2026). The flat-print brief allowed one object on a surface and no
   word about light; painted from it, three stories in a row came back as one object on a brown workbench. The
   samples David chose were SCENES with a place and a time of day - a projector throwing light in a dark room, a
   lake at dawn, a recorder on a cliff under stars - so the brief now asks for that: one subject a reader ties to
   the story at once, in a specific place, with the light and time of day that give the painting its colour.
   Every prohibition on what may appear is unchanged. */
/* CLOSER TO THE STORY (David, 13 Dec 2026: 'make sure it's relevant to the story. Closer to the story than what we
   currently have. I've seen a lock more times than anything almost every issue'). Three causes, three changes:
   - the brief writer saw only the headline and the standfirst, and half the stories have no standfirst, so it
     reached for a symbol of the TOPIC (security, a ban, a deal -> a padlock). It is now handed the section, the
     summary, the tags, the other newsrooms' headlines and the story so far (`facts`), and must take its subject
     and its place FROM those: a thing the story names, or one physically part of what happened, where it happened;
   - one of the three examples was a bank vault door, which taught the lock. Gone; the examples now show a subject
     lifted from the story's own facts;
   - the stock symbols are named and refused (`STOCK`), in the brief and again on the answer: one more go, then no
     drawing, unless the story itself is about such a thing. */
const BRIEF='You are a magazine picture editor briefing a painter. You are given a story: its section, headline, '
 +'standfirst, summary and tags. Reply with ONE sentence of at most 36 words naming a single concrete '
 +'subject, the specific place it is in, and the light. '
 +'THE SUBJECT COMES FROM THIS STORY AND NO OTHER: a physical thing the story names, or one that is plainly part '
 +'of what happened - the spacecraft\'s dish antenna, the grain silo behind the tariff, the for-sale house, the '
 +'herb itself, the studio stage. Ask yourself: shown this painting beside five other headlines, would a reader '
 +'pick this one? If the same picture could sit on any story about the same topic, choose again. '
 +'THE PLACE IS THE STORY\'S OWN: the city, country, building or landscape it happens in, made recognisable by its '
 +'architecture, terrain or weather (a Tokyo zoo gate, the Capitol dome beyond, a California feedlot valley, a '
 +'Miami waterfront) - never a generic room, never a desk, a table or a workbench unless the story is about one, '
 +'never a void. '
 +'NEVER A STOCK SYMBOL OR A METAPHOR FOR THE TOPIC: no lock, padlock, key, keyhole, chain, vault, safe, shield, '
 +'hourglass, scales, gavel, chess piece, lightbulb, compass, maze, crossroads, bridge, tightrope, domino, '
 +'puzzle piece, broken or unplugged cable, door left ajar, empty chair, prism, sphere, cube, crystal, orb or '
 +'abstract shape - unless that very object is what the story is about. '
 +'The subject must be close and dominant, seen whole and the right way up. Never a person, a face, a body part, '
 +'a crowd, a weapon, a flag or a logo - AND NEVER AN OBJECT THAT DEPICTS ONE: no statue, no carving, '
 +'no portrait, no figurine, no award statuette, because a painter paints the living thing and not the trinket. '
 +'AN ANIMAL ONLY WHEN THE HEADLINE IS TRULY ABOUT THAT REAL ANIMAL (a zoo\'s tiger, a stranded whale) - never for a '
 +'team, a market, a nickname or a figure of speech: then it is one animal, alive, calm and unhurt, seen whole in its own place. '
 +'Never the emblem of a film, a team or a company. Never anything carrying writing, and nothing that is normally '
 +'PRINTED ON: no sign, no book cover, no screen showing text, no newspaper, no label, no ticket, no receipt, no '
 +'card, no poster, no banknote - a painter hands those back covered in invented lettering. Never the literal '
 +'event itself. Three examples of the kind of answer wanted. A seabird\'s call recorded on a remote Pacific '
 +'island: "A single small field recorder rests on a rocky cliff edge above the Pacific under a deep starry sky '
 +'at blue dusk." Two countries agree lower tariffs on lentils and wheat: "A single red grain elevator stands '
 +'beside a rail siding on the flat Saskatchewan prairie, wheat stubble running to the horizon in late-afternoon '
 +'gold." An agency disconnects state computer systems after a hack: "A single rack of server cabinets stands '
 +'dark in a government data hall, one aisle lit by a pale overcast morning through high windows." '
 +'Begin with "A single". No preamble, no quotation marks, no explanation.';
const STOCK=/\b(pad)?locks?\b|\blocked\b|\bkeys?\b|keyhole|\bchain(s|ed)?\b|\bvault|\bsafe\b|hourglass|\bscales\b|gavel|chess|light ?bulb|\bcompass\b|\bmaze\b|crossroads|tightrope|domino|puzzle|\bprism|\bsphere|\bcube\b|crystal\b|\borb\b/i;
/* everything the issue knows about the story, for the brief writer */
const facts=(st,sec)=>[sec&&sec!=='Cover'?'Section: '+sec:'','Headline: '+String(st.t||st.h||''),st.dek?'Standfirst: '+st.dek:'',
 st.sum?'Summary: '+st.sum:'',st.why?'Why it is in the magazine: '+st.why:'',(st.tags||[]).length?'Tags: '+st.tags.join(', '):'',
 (st.also||[]).length?'Other newsrooms\' headlines: '+st.also.slice(0,3).join(' | '):'',(st.sofar||[]).length?'The story so far: '+st.sofar.slice(0,2).join(' '):'']
 .filter(Boolean).join('\n').slice(0,1600);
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

/* Left to choose, the brief writer picked high noon for four stories in a row and every page came out the same
   sand colour. Each story is handed a light instead, the same one every time for the same story, so a magazine
   of paintings runs from dawn to night and the cover's colour match has something different to match each day. */
const LIGHT=['misty dawn','pale overcast morning','bright winter noon','late-afternoon gold','blue dusk','warm lamplight at night','rainy evening','moonlit night'];
/* A GRAVE STORY IS PAINTED, AND PAINTED WITH RESPECT (David, 8 Dec 2026: 'Painted art is about expression. It's ok
   to have it painted as long as it's respectful'). The first painted sample for a mass shooting was a chained
   padlock at dusk - a clever symbol, which is exactly what a grave story must not get. So a story about death,
   killing, disaster or war is briefed as a quiet memorial: soft light, muted colour, an object of mourning or of
   ordinary life left behind. Never the event, a weapon, damage, or a symbol that comments. The eye that reviews
   every picture rejects anything still wrong in tone. AND IT STAYS ABOUT THE STORY (David, same day, of the
   empty rocking chair that came next: 'there should still be some relevance to the story itself or else it just
   looks completely out of place'): the memorial is set in the story's own place - the shop where it happened,
   the courthouse where it is being tried - so a reader can tell which story the picture belongs to. */
/* 'war' alone left this list on 13 Dec 2026: 'Trump says Ukraine war needs to end' (talks, not a death) was briefed as a cenotaph with candles */
const GRAVE=/\b(kill(s|ed|ing)?|dead|death|deaths|died|dies|murder\w*|shoot(ing|ings)?|shot|massacre|gunman|victims?|funeral|mourn\w*|bomb\w*|attack(s|ed)?|crash(ed)?|disaster|earthquake|flood(s|ing)?|wildfire)\b/i;
/* 25 Dec 2026: 18 of 26 grave paintings were flowers and candles, and once the editor wrote the ideas they became scenery instead: a canoe under a
   blue sky for a flood that killed 115. So a grave story is shown by the mark it left on ordinary life, as the miners' empty boots did. */
const GRAVE_NOTE='This is a grave story about loss of life. The painting must be quiet and respectful AND plainly about '
 +'THIS story: set it in the story\'s own place - where it happened, or where the news is today - and show the mark it '
 +'left on ordinary life there: a brown waterline on a house wall after a flood, a road that stops under earth after a '
 +'landslide, a row of empty boots at a mine, a shop with its shutter down. A reader must be able to tell from the '
 +'picture which story it belongs to. Gray, even light under an overcast sky and muted color: no blue sky, no sunlight, '
 +'no pretty view. Ask yourself: could this picture sell a vacation? If so, choose again. Flowers, wreaths or candles on '
 +'at most ONE page of the whole issue. No sign or lettering on the building. Never the event as it happens, a weapon, '
 +'blood, police tape, a lock or chain, or any symbol that makes a point about it.';
const FLOWERS=/\b(flowers?|bouquets?|wreaths?|candles?)\b/i;let flowered=0;/* one page an issue */
const VISUAL=/\b(painter|painters|painting|paintings|watercolou?rs?|artworks?|exhibitions?|sculpt(?:or|ors|ure|ures)|photograph(?:er|ers|s|y)?|illustrators?|illustrations?|murals?|cartoonist|comics?|graphic novel|portraits?|art museum|museum of (?:modern )?art|(?:visual|street|pop) artists?|films?|movies?|trailer|box office|animat(?:ed|ion|or)|architects?)\b/i;
/* A REAL ANIMAL: the word must stand in the story's own headline as well as in the idea, never on a sports page */
const CREATURE=/\b(tigers?|lions?|leopards?|cheetahs?|jaguars?|elephants?|rhinos?|hippos?|giraffes?|zebras?|bears?|pandas?|wol(?:f|ves)|fox(?:es)?|deer|moose|elk|bison|horses?|cows?|cattle|sheep|goats?|pigs?|dogs?|puppy|puppies|cats?|kittens?|rabbits?|squirrels?|beavers?|otters?|seals?|walrus(?:es)?|whales?|orcas?|dolphins?|sharks?|octopus(?:es)?|fish|salmon|eels?|crabs?|turtles?|tortoises?|crocodiles?|alligators?|lizards?|snakes?|frogs?|toads?|birds?|eagles?|hawks?|falcons?|owls?|crows?|ravens?|parrots?|penguins?|geese|goose|ducks?|swans?|chickens?|hens?|gulls?|seabirds?|storks?|flamingos?|monkeys?|apes?|gorillas?|chimpanzees?|orangutans?|lemurs?|koalas?|kangaroos?|camels?|llamas?|bats?|bees?|butterfl(?:y|ies)|moths?|beetles?|ants?|spiders?|snails?)\b/ig;
const root1=w=>w.toLowerCase().replace(/ves$/,'f').replace(/ies$/,'y').replace(/s$/,'');
const creatures=t=>(String(t||'').match(CREATURE)||[]).map(root1);
const HURT=/\b(dead|dying|wounded|injured|bleeding|blood\w*|carcass|caged|chained|skeleton|slaughter\w*)\b/i;
/* what the painter is told beside the idea: living or not, and where it is seen from */
let turn=0;const orders=(idea,cover)=>STYLE+(creatures(idea).length?ALIVE:NOLIFE)+(cover?COVERCOMP:'The scene is '+VIEW[turn++%VIEW.length]+'. ')+idea;
/* THE CAPTION (David, 9 Dec 2026: 'Some of them I understand what they mean. Others like this I have no idea. Would
   an artistic description of the picture and why it was chosen make sense?'). A model LOOKS at the finished painting -
   not the brief, which the painter does not always follow - and writes one line: what it shows, a colon, why it fits
   the story. Kept as art.cap; the page prints it above 'CyPress Studio · Made with AI'. No caption is no harm: the
   page prints the credit alone, as before. */
/* SHORTER, AND ONLY WHAT IT MEANS (David, 11 Dec 2026: 'shorten the description, just the meaning of the photo not
   what it is'). The reader can see what is in the picture; the line says why it is there, in a few words. */
const CAP='You write the caption under a painting in a print magazine. The painting illustrates a news story, and the '
 +'reader can already see what is in it. Write ONE short line, at most 10 words, saying only what the painting means '
 +'for the story - never what it shows. Tie it to ONE fact given to you: a date, a number, a place, what happens next. '
 +'Examples: No games until January 9. / The town library closes after 84 years. / Rates stay where they are until spring. '
 +'Claim nothing the facts do not say. Plain, US spelling. Never the words quiet, silent, silence, stillness, fragile, '
 +'delicate, whisper, echoes, lingering. No colon, no "this '
 +'painting", "depicts", "symbolizes", no quotation marks, no names of real people unless the headline has them. '
 +'Never make light of loss of life.';
/* a fact, not a mood (22 Dec 2026: 'quiet' stood in 119 of 432 captions): worn words are refused, a number or a name must be in the facts, and no
   two paintings in an issue say the same thing. Asked twice, then the page prints the credit alone. */
const WORN=/\b(quiet(ly|er)?|silen(t|ce|tly)|still(ness)|fragil\w+|delicate|whisper\w*|echo(es|ing)?|linger\w*|solitary|hush\w*)\b/i,capSeen=new Set();
const OPENING=(()=>{try{return new Map((JSON.parse(fs.readFileSync(arg('--gathered'),'utf8')).kept||[]).map(k=>[k.link,String(k.text||'').split(/\n\n+/).slice(0,4).join(' ').slice(0,1400)]))}catch(e){return new Map()}})();
const capBad=(t,F)=>WORN.test(t)||capSeen.has(t.toLowerCase())||(t.match(/\d[\d,.]*\d|\d/g)||[]).some(n=>!F.includes(n))||t.split(' ').slice(1).some(w=>/^[A-Z][a-z]{2,}/.test(w)&&!F.toLowerCase().includes(w.replace(/[^A-Za-z]+.*$/,'').toLowerCase()));
async function askCap(st,buf,again){const F='Headline: '+String(st.t||st.h||'')+(st.dek?'\nStandfirst: '+String(st.dek):'')+(st.sum?'\nSummary: '+String(st.sum):'')+(OPENING.get(st.l)?'\nHow the story opens: '+OPENING.get(st.l):'');
 const r=await post(WORDS_URL,{model:WORDS,max_tokens:40,temperature:.5,messages:[{role:'system',content:CAP},
  {role:'user',content:[{type:'text',text:F+(again?'\nNot this, it is a mood or a claim the facts do not make: '+again:'')},
   {type:'image_url',image_url:{url:'data:image/jpeg;base64,'+buf.toString('base64')}}]}]});
 let t=String(((((r.json||{}).choices||[])[0]||{}).message||{}).content||'').replace(/\s+/g,' ').trim().replace(/^["\u201c']+|["\u201d']+$/g,'');
 return /^[^:]{12,90}[.!?]?$/.test(t)&&t.split(' ').length<=12&&!/\b(depicts|symboli[sz]es|this painting)\b/i.test(t)?(capBad(t,F)?(again?'':askCap(st,buf,t)):(capSeen.add(t.toLowerCase()),t)):'';
}
/* THE EDITOR WRITES THE IDEA (David, 23 Dec 2026, shown six stories painted from both writers' ideas: 'Yes'). Claude's ideas were
   closer to the story in five of six; the small model below wrote one lone container for a trade truce and an office chair for
   Eurovision. The reviewer of each issue IS Claude and has just read every story, so it writes them: --list hands it the pages,
   the facts and the rules, --ideas reads its answers back. An idea that breaks a rule is refused and named; a page left without
   one still gets the small model's, so a missed line is never a bare page.
   PEOPLE is new and came out of the same test: 'a child's tablet lies on a bed' was painted with a crying child beside it. A
   painter adds whoever the sentence implies, so the words themselves are refused. */
const PEOPLE=/\b(child(ren)?|kids?|bab(y|ies)|toddlers?|boys?|girls?|m[ae]n|wom[ae]n|persons?|people|crowds?|soldiers?|players?|workers?|famil(y|ies)|mothers?|fathers?|figures?|silhouettes?|faces?|hands?)\b/i;
const light=st=>GRAVE.test(st.t+' '+(st.dek||''))?GRAVE_NOTE:'Light for this one: '+LIGHT[parseInt(key(st.l||st.t),36)%LIGHT.length];
/* ...AND THE LINE UNDER THE PAINTING (David, 24 Dec 2026: 'Yes'). The small model's lines said things the stories did not: one had the
   government's case against Roblox 'target children'. The editor has read the story. A refused or missing line prints the credit alone. */
const CAPRULE='"cap" is the line printed under the painting: at most 10 words, plain US spelling, ending in a full stop. Say one useful fact the '
 +'headline does not already say - a date, a number, a place, what happens next - and claim nothing "facts" does not say. Never describe the painting. '
 +'No colon, no quotation marks, no mood words (quiet, silent, fragile, echoes). Never light about loss of life. Leave it "" when there is no good line.';
const capWhy=(t,F)=>{t=String(t||'').trim();return !t?'':!/^[^:"\u201c\u201d]{12,90}[.!?]$/.test(t)?'12 to 90 letters, no colon or quotation marks, ending in a full stop':t.split(/\s+/).length>12?'longer than 10 words'
 :/\b(depicts|symboli[sz]es|this painting)\b/i.test(t)?'describes the painting':WORN.test(t)?'a mood word':capBad(t,F)?'a number or a name that is not in the facts, or a line already used':''};
const ideaBad=(t,F)=>{t=String(t||'').trim();if(!t)return'no idea written';if(!/^A single/.test(t))return'must begin "A single"';if(t.split(/\s+/).length>40)return'longer than 36 words';
 const w=(t.match(PEOPLE)||[])[0];if(w)return'names or implies a person ("'+w+'"), and the painter will add one';
 const s=(t.match(STOCK)||[])[0];if(s&&!new RegExp('\\b'+s.replace(/s$/,''),'i').test(F))return'a stock symbol ("'+s+'") the story does not mention';
 const c=creatures(t),hl=creatures((F.match(/^Headline: (.*)$/m)||[])[1]);if(c.length&&(/^Section: Sport/m.test(F)||c.some(x=>!hl.includes(x))))return'an animal ("'+c[0]+'") the headline is not about';
 if(c.length&&HURT.test(t))return'a hurt animal';return''};
/* THE FINISHED PAINTING IS LOOKED AT where a mistake would be worst: an animal painted as the wrong one, a disaster painted as a holiday.
   A small model answers one question; anything but a plain yes means it is painted once more, then the page is left to its type. */
async function looksRight(st,idea,buf){const c=creatures(idea),g=GRAVE.test(st.t+' '+(st.dek||''));if(!c.length&&!g)return true;
 const q=(c.length?'Is the animal in this painting plainly a '+c[0]+', the one this headline is about, whole, with the right number of legs, and unhurt?':'')
  +(g?' Is it free of anything that could sell a vacation (blue sky, sunshine, a pretty view), and quiet enough to stand beside this news of a death?':'');
 const r=await post(WORDS_URL,{model:WORDS,max_tokens:12,temperature:0,messages:[{role:'user',content:[{type:'text',text:'Headline: '+String(st.t||st.h||'')+'\n'+q.trim()+' Answer with one word, yes or no. If you are not sure, answer no.'},
  {type:'image_url',image_url:{url:'data:image/jpeg;base64,'+buf.toString('base64')}}]}]});
 return /^\W*yes\b/i.test(String((((((r.json||{}).choices||[])[0]||{}).message||{}).content)||''))}
async function askIdea(st,sec,again){
 const F=facts(st,sec);
 const r=await post(WORDS_URL,{model:WORDS,max_tokens:90,temperature:.6,
  messages:[{role:'system',content:BRIEF},
   {role:'user',content:F+(GRAVE.test(st.t+' '+(st.dek||''))?'\n'+GRAVE_NOTE:'\nLight for this one: '+LIGHT[parseInt(key(st.l||st.t),36)%LIGHT.length])
    +(again?'\nYour last answer was "'+again+'" - not allowed (a stock symbol, a person, an animal the headline is not about, or flowers again). Name a physical thing from the facts above instead.':'')}]});
 if(r.code!==200||!r.json||r.json.error||!r.json.choices){
  const why=(r.json&&r.json.error&&r.json.error.message)||r.raw||('HTTP '+r.code);
  return{err:why};
 }
 let t=String((((r.json.choices||[])[0]||{}).message||{}).content||'').replace(/\s+/g,' ').trim();
 t=t.replace(/^["\u201c\u2018']+|["\u201d\u2019']+$/g,'').trim();
 const m=t.match(/^(.{10,300}?[.!?])(\s|$)/);if(m)t=m[1];/* one sentence was asked for; hold it to one */
 if(!/^A single/i.test(t)||t.length<12)return{err:'the brief came back in a shape I did not ask for: '+t.slice(0,70)};
 /* a stock symbol, a person or the wrong animal: asked once more, then no drawing (a bare page beats another padlock) */
 const bad=ideaBad(t,F);if(bad)return again?{err:bad+': '+t.slice(0,70)}:askIdea(st,sec,t);
 if(FLOWERS.test(t)&&flowered)return again?{err:'a second page of flowers: '+t.slice(0,70)}:askIdea(st,sec,t);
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
async function draw(prompt,model){
 const r=await post(DRAW_URL,{prompt,model:model||MODEL,size:DRAW_SIZE,n:1});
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
async function drawTwice(prompt,model){
 const a=await draw(prompt,model);
 if(!a.err)return a;
 await new Promise(r=>setTimeout(r,1500));
 return await draw(prompt,model);
}

/* THE FINISHING STEP. Until 8 Dec 2026 every pixel was forced to the house cream, evergreen and brass here,
   because the flat print model would not hold a palette. A painting keeps its own colours - they are the point -
   so all that is left is the page's shape: the model paints 1280x832 and the page wants 5:3, so a thin band is
   cut off, mostly from the BOTTOM (the subject is asked for in the upper half), with a small inset on the sides
   where models leave a signature. Done on the canvas of the browser the pipeline already runs. */
const ART_W=1200,ART_H=720;
async function finish(tab,bytes){
 const mime=(bytes[0]===0xFF&&bytes[1]===0xD8)?'image/jpeg':'image/png';
 const out=await tab.evaluate(async ([d,m,AW,AH])=>await new Promise(res=>{
  const im=new Image();
  im.onload=()=>{const c0=document.createElement('canvas');c0.width=im.naturalWidth;c0.height=im.naturalHeight;
   const x0=c0.getContext('2d');x0.drawImage(im,0,0);const px=x0.getImageData(0,0,c0.width,c0.height).data,CW=c0.width,CH=c0.height;
   /* a painter sometimes leaves a band of bare white paper round the edge (the first respectful painting of a grave
      story had one on three sides). A line that is almost all near-white is paper, not painting: trimmed, up to
      15% a side, before the picture is cut to the page's shape. */
   const blank=(x1,y1,x2,y2)=>{let w=0,n=0;for(let y=y1;y<=y2;y+=2)for(let xx=x1;xx<=x2;xx+=2){const i=(y*CW+xx)*4;n++;if(px[i]>232&&px[i+1]>228&&px[i+2]>220)w++}return w/n>.96};
   let L=0,T=0,Rt=CW-1,B=CH-1;const mx=Math.round(CW*.15),my=Math.round(CH*.15);
   while(L<mx&&blank(L,T,L,B))L+=2;while(CW-1-Rt<mx&&blank(Rt,T,Rt,B))Rt-=2;
   while(T<my&&blank(L,T,Rt,T))T+=2;while(CH-1-B<my&&blank(L,B,Rt,B))B-=2;
   const W0=Rt-L+1,H0=B-T+1,ins=Math.round(Math.min(W0,H0)*.02);
   let W=W0-ins*2,H=Math.round(W*AH/AW);if(H>H0-ins){H=H0-ins;W=Math.round(H*AW/AH)}
   const ox=L+Math.round((W0-W)/2),oy=T+Math.round((H0-H)*.3);
   const o=document.createElement('canvas');o.width=AW;o.height=AH;
   o.getContext('2d').drawImage(im,ox,oy,W,H,0,0,o.width,o.height);
   res({u:o.toDataURL('image/jpeg',.88),w:o.width,h:o.height})};
  im.onerror=()=>res(null);
  im.src='data:'+m+';base64,'+d;
 }),[bytes.toString('base64'),mime,ART_W,ART_H]);
 return out?{buf:Buffer.from(out.u.split(',')[1],'base64'),w:out.w,h:out.h}:null;
}
const key=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36)};

(async()=>{
 /* --plate <picture> : run ONLY the finishing step over a picture already on disk, and write the plate beside
    it. No model, no allowance spent. This exists because the finishing step has had two faults of its own that
    had nothing to do with the drawing - a centre crop that cut the subject out, and a three-way threshold that
    turned soft shading into grit - and both could only be seen by eye on a real picture. Keep a few awkward
    ones around and check this after touching finish. */
 if(arg('--plate')){
  const src=arg('--plate');
  const {openApp}=require('./app');
  const app=await openApp(),tab=await app.ctx.newPage();
  const jp=await finish(tab,fs.readFileSync(src));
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
  if(st.photo&&st.photo.url&&!require('./cover').agency(st.photo))continue;/* a real photograph always wins - unless a news agency's (cover.js AGENCY): that story is painted */
  /* NEVER A PAINTING OF OURS BESIDE SOMEBODY'S ART (release exam news-7: a page about the painter Charles Burchfield carried a machine's painting, and a reader
     takes it for his). A story about a visual work or its maker prints the publisher's picture or none; one painted before the rule loses it */
  if(VISUAL.test(st.h||st.t||'')||(st.tags||[]).some(t=>/^(art|arts|painting|photography|film|movies|sculpture|illustration|design|architecture)$/i.test(t))||VISUAL.test(st.dek||'')&&/^(Culture|Review|From the archive|Life|Ideas|Obituary)$/.test(s.name)){delete st.art;continue}
  if(st.art&&st.art.url&&!REDRAW)continue;/* a drawing already passed an eye: do not spend it again */
  jobs.push({e:e.id,section:s.name,st,big:s.stories[0]===st});/* the story the section opens on */
 }
 /* A DRAWING FOR THE COVER (David, 2026-11-28: "always a cover story with a picture or drawing"). Asked for
    with --cover. cover.js is the one place that decides what the cover carries; it is asked here whether a
    photograph will do, and only when none will - not the lead's, not a near story's, not a strong story's -
    is the day's lead drawn. The drawing is kept or thrown away by the same eye and the same rules as any
    other, and the app labels it "CyPress Studio · Made with AI". */
 if(process.argv.includes('--cover')){const{choose}=require('./cover');
  for(const e of f.editions||[]){const had=e.cover&&e.cover.draw;if(had)delete e.cover.draw;const r=choose(e);if(had)e.cover.draw=had;
   if(!r.top||['near-big','best','near-framed','strong'].includes(r.step))continue;
   if(had&&had.url&&!REDRAW)continue;
   jobs.push({e:e.id,section:'Cover',st:r.top.st,cover:e,big:true})}}
 console.log('pages that may carry an illustration and have no photograph: '+jobs.length);
 for(const j of jobs)console.log('  '+j.e+'  '+j.section.padEnd(17)+j.st.t.slice(0,54));
 if(SHEET&&jobs.length){const seen=new Set(),pages=[];
  for(const j of jobs){const l=j.st.l||j.st.t;if(seen.has(l)){if(j.cover)pages.find(p=>p.l===l).cover=true;continue}seen.add(l);
   pages.push({l,...(j.cover?{cover:true}:{}),facts:facts(j.st,j.section),light:light(j.st),idea:'',cap:''})}
  fs.writeFileSync(SHEET,JSON.stringify({rules:BRIEF+' The painter adds whoever the sentence implies: never write child, bed, crowd, worker or any word for a person, and never an object being held, worn or slept in.',captions:CAPRULE,pages},null,1));
  console.log(pages.length+' pages to write an idea and a caption for, in '+SHEET);
  console.log((ASK?'\nNOTHING PAINTED YET. The editor writes the picture ideas and the captions, and that is you:':'\nNext:')
   +'\n 1. Read the "rules" at the top of that file and hold to them, then write "idea" for EVERY page from its own facts, and "cap" by the "captions" rule. "light" is a'
   +'\n    suggestion for variety; the respectful note is picked by a word list, so set it aside where the story is not about loss of life.'
   +'\n 2. Check them:  node scripts/edition/draw.js --edition '+EDITION+(process.argv.includes('--cover')?' --cover':'')+' --ideas '+SHEET+'   and rewrite any it refuses.'
   +'\n 3. Paint them:  the same command with --write. It paints one after another, about 12 seconds each: run it in the background or with a ten-minute limit, and if it is cut off run step 3 again. The file is deleted afterwards.'
   +'\n (--no-editor paints from the small model\'s ideas instead: only if you cannot write them.)');
  process.exit(ASK?4:0)}
 if(IDEAS){const by=new Map(JSON.parse(fs.readFileSync(IDEAS,'utf8')).pages.map(p=>[p.l,p])),told=new Set();let good=0,caps=0;
  for(const j of jobs){const l=j.st.l||j.st.t,p=by.get(l)||{},t=p.idea,F=facts(j.st,j.section),bad=ideaBad(t,F)||(FLOWERS.test(t)&&!told.has(l)&&flowered++?'a second page of flowers or candles':'');if(!bad)j.idea=String(t).trim();
   if(!told.has(l)){told.add(l);if(bad)console.log('  REFUSED '+j.st.t.slice(0,60)+' - '+bad);else good++;
    const c=String(p.cap||'').trim(),cb=capWhy(c,F);if(cb){console.log('  CAPTION REFUSED '+j.st.t.slice(0,50)+' - '+cb);p.cap=''}else if(c){capSeen.add(c.toLowerCase());caps++}}
   j.cap=String(p.cap||'').trim()}
  console.log(good+' of '+told.size+' ideas are the editor\'s, the rest will be written by the small model; '+caps+' captions, the rest print the credit alone');
  if(!WRITE)process.exit(0)}
 const noCap=()=>(f.editions||[]).some(e=>(e.sections||[]).some(sc=>(sc.stories||[]).some(st=>st.art&&st.art.url&&!st.art.cap))||(e.cover&&e.cover.draw&&e.cover.draw.url&&!e.cover.draw.cap));
 if(!jobs.length&&!noCap())process.exit(0);/* nothing to draw - but a painting printed before captions still gets its line */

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
   const bb=await askIdea(j.st,j.section);
   if(bb.err){console.log('  no brief - '+bb.err.slice(0,90));continue}
   console.log('  brief: '+bb.idea);
   const r=await drawTwice(orders(bb.idea,!!j.cover),j.big?MODEL_BIG:MODEL);
   if(r.err){console.log('  not drawn - '+String(r.err).slice(0,90));continue}
   const jp=await finish(tab,r.png);
   if(!jp){console.log('  the finishing step could not read it');continue}
   const f=path.join(out,j.section.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'.jpg');
   fs.writeFileSync(f,jp.buf);console.log('  -> '+f+'  ('+jp.w+'x'+jp.h+')');ok++;
  }
  await app.close();
  console.log('\n'+ok+' of '+pick.length+' drawn. The issue was not touched.');
  process.exit(ok?0:1);
 }

 /* --briefs : the brief for every page, nothing drawn - for judging the brief writer by reading (with --redraw, pages already painted too) */
 if(process.argv.includes('--briefs')){const seen=new Set();
  for(const j of jobs){const k=j.st.l||j.st.t;if(seen.has(k))continue;seen.add(k);const b=await askIdea(j.st,j.section);
   console.log('\n['+j.section+'] '+j.st.t.slice(0,70)+'\n  '+(b.idea||'NO BRIEF - '+b.err))}
  process.exit(0)}
 if(!WRITE){
  const b=await askIdea(jobs[0].st,jobs[0].section);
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
  let idea=j.idea;
  if(!idea){const b=await askIdea(j.st,j.section);if(b.err){failed++;why=why||b.err;process.stdout.write('b');continue}idea=b.idea}
  briefs.push(j.section+': '+idea);
  if(!j.idea&&FLOWERS.test(idea))flowered++;
  const say=orders(idea,!!j.cover);let jp=null,no='';
  for(let go=0;go<2&&!jp;go++){const r=await drawTwice(say,j.big?MODEL_BIG:MODEL);if(r.err){no=r.err;break}
   jp=await finish(tab,r.png);if(jp&&!await looksRight(j.st,idea,jp.buf)){jp=null;no='the painting did not fit the headline'}}
  if(!jp){failed++;why=why||no;process.stdout.write('x');continue}
  const name=key(j.st.l||j.st.t)+(j.cover?'-c':'')+'.jpg';
  fs.writeFileSync(path.join(ART,name),jp.buf);
  const art={url:'we-art/'+name,w:jp.w,h:jp.h};const cap=IDEAS?j.cap:await askCap(j.cover?{t:j.st.t||j.st.h,dek:j.st.dek}:j.st,jp.buf);if(cap)art.cap=cap;done.set(kk,art);
  if(j.cover){j.cover.cover=j.cover.cover||{};j.cover.cover.draw={...art}}else j.st.art={...art};
  live.add(name);made++;process.stdout.write('.');
 }
 process.stdout.write('\n');
 /* paintings already printed, from the days before captions: each gets its line the first time it is seen */
 let capped=0;
 if(!IDEAS)for(const e of f.editions||[]){
  const ld=e.cover&&Array.isArray(e.cover.lead)?((e.sections||[])[e.cover.lead[0]]||{stories:[]}).stories[e.cover.lead[1]]:null;
  const all=[...(e.sections||[]).flatMap(sc=>(sc.stories||[]).map(st=>[st.art,st])),[e.cover&&e.cover.draw,ld]];
  for(const [a,st] of all){if(!a||a.cap||!a.url)continue;const fp=path.join(ART,String(a.url).replace(/^.*\//,''));if(!fs.existsSync(fp))continue;
   const c=await askCap(st||{},fs.readFileSync(fp));if(c){a.cap=c;capped++}}
 }
 if(capped)console.log(capped+' paintings captioned');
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

 if(made||capped){
  f.rev=new Date().toISOString();/* an issue corrected during its own day must still reach a phone that already has it */
  ED.write(EDITION,f);/* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */
 }
 for(const b of briefs)console.log('  '+b);
 if(IDEAS)try{fs.unlinkSync(IDEAS)}catch(e){}
 console.log(made+' drawn, '+failed+' not'+(why?' ('+why+')':''));
 if(failed&&/neurons|allocation/i.test(why))console.log('The account has spent its Workers AI allowance for today. It resets daily.');
 if(failed&&/auth/i.test(why))console.log('The Cloudflare token cannot run Workers AI. Add the "Workers AI" permission to it in the Cloudflare dashboard.');
 await app.close();
})();
