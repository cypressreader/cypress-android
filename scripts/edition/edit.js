/* World Edition: the reading pass - every story is read before it is printed, against STYLEBOOK.md.
 *
 * David, 2026-11-28: "have it set up to be everything automatic done by Claude. Set up the rules."
 *
 * WHY THIS EXISTS. Every editorial rule the pipeline had matched WORDS IN A HEADLINE (pick.js). That is a
 * sieve, and each live run found what it lets through: a rapper called Stove God Cooks in Food, because of
 * the word "cooks"; a blog announcing its own contest leading the Review page, because of the word
 * "review"; "Rumer Willis shares touching moment" in Business, because of the word "shares". Rules like
 * that are never finished. A reader is: the same Claude session that already looks at every photograph now
 * READS every story - its headline, its summary and its opening - and answers the five questions in
 * STYLEBOOK.md section 2.
 *
 * IT ONLY EVER REFUSES. It cannot add a story, move one, reorder a section or change a word, so the promise
 * on the method page - nobody hand-picks the news - stays true. It works exactly like the picture pass
 * (photos.js / clear.js): this lays the stories out, an eye reads them and writes verdicts, this writes
 * the verdicts down.
 *
 *   node scripts/edition/edit.js --gathered got.json --out tmp-edit
 *        writes tmp-edit/sheet.md (read this) and tmp-edit/sheet.json (the numbers)
 *   node scripts/edition/edit.js --sheet tmp-edit/sheet.json --verdicts v.json           # say what it would do
 *   node scripts/edition/edit.js --sheet tmp-edit/sheet.json --verdicts v.json --write   # do it
 *   node scripts/edition/edit.js --selfcheck
 *   --edition f.json   another edition file; never mirrored over the live copy
 *
 * THE VERDICT FILE: {"3":{"keep":true},"7":{"keep":false,"rule":"2.2","why":"a column"},"12":{"keep":true,"dek":false},
 *                    "2":{"keep":true,"except":["US Edition"],"rule":"2.3","why":"a Canadian ruling is not Home news"}}
 * `except` names the editions a kept story is taken OUT of. Found on the first real reading (28 November): the
 * two editions give the same story different pages, and a story can be on the right page in one and the
 * wrong page in the other. Without this the only choices were to print it wrongly or lose it from both.
 *
 * A LINE A MACHINE WROTE IS PRINTED ONLY WITH ITS PROOF (David picked it on the review page, 25 Dec 2026). The desk's line, the
 * spoken briefing's line and each key number carry one sentence copied from the story that says the same thing:
 *   "proof":{"sum":"The sentence.","say":"The sentence.","nums":["The sentence.",""]}
 * The sentence must stand in the story word for word. None, or one that is less sure than the line ('could', 'likely', 'police
 * said'), and the line comes off: the publisher's own line stands. The app shows the sentence under "From the story".
 * "notsame":[2,3] takes out the listed reports that are about a different event, and the count goes down with them.
 *
 * WHAT IT REFUSES TO DO, so a mistake cannot empty the magazine or print something unread:
 *   - a story with no verdict, or whose `keep` is not exactly true, is REMOVED: unread is not printed;
 *   - a story the sheet marks STAND-BY is not in the issue yet. Read it and give it a verdict like any other:
 *     one you keep is printed only if a story on its page is refused, in that story's place; the rest are
 *     left out, and that is not a refusal;
 *   - a verdict for a number that is not on the sheet stops everything, nothing written - the sheet and the
 *     reading have come apart;
 *   - if the verdicts would leave an edition with fewer than 10 stories it writes NOTHING and says so. An
 *     editor who refuses most of an issue has misread the stylebook, and the unedited issue is the safer one.
 */
const fs=require('fs'),path=require('path'),ED=require('./twin');
let LAST=null;/* the issue before this one, set when verdicts are written */
const {remember}=require('./remember');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const WRITE=process.argv.includes('--write'),GIVEN=arg('--edition');
const EDITION=GIVEN||ED.live();
const MIN=10,TOPUP=30,WHOLE=7000;
/* does this sentence prove this line? '' when it does, else why not */
const flat=x=>String(x||'').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\s+/g,' ').trim();
const UNSURE=/\b(could|may|might|likely|probably|possibly|reportedly|allegedly|alleged|suspected|accused|appears? to|expected to|according to|(?:police|officials?|prosecutors?|authorities|sources|a spokes\w+) (?:said|says?|told|believe))\b/i,OWNS=/\b(could|may|might|likely|probably|possibly|reportedly|allegedly|alleged|suspected|accused|appears?|expected|according|said|says?|told|believe|plans?|would|claims?|report(?:s|ed)?)\b/i;
const unproven=(line,p,text)=>{p=flat(p);if(!p)return 'no sentence from the story proves it';if(p.length<15||p.length>320)return 'the proof is not one sentence';
 if(!flat(text).toLowerCase().includes(p.toLowerCase()))return 'the proof is not in the story word for word';
 return UNSURE.test(p)&&!OWNS.test(line)?'the story is less sure than the line ("'+(p.match(UNSURE)||[])[0]+'")':''};

/* every story in the file once, however many editions and pages carry it */
function lay(f,got){
 const text=new Map();
 for(const k of (got&&got.kept)||[]){text.set(k.link,k);for(const s of k.sibs||[])if(s&&s.l&&!text.has(s.l))text.set(s.l,k);if(k.swap&&k.swap.l)text.set(k.swap.l,k)}
 const byTitle=new Map(((got&&got.kept)||[]).map(k=>[String(k.title||'').toLowerCase().slice(0,60),k]));
 const cards=[],seen=new Map(),SAY=new Map((Array.isArray(f.brief)?f.brief:[]).map(b=>[b.l,b.say]));
 for(const e of f.editions||[])(e.sections||[]).forEach(s=>[...(s.stories||[]),...(s.spare||[])].forEach((st,i)=>{
  let c=seen.get(st.l);
  if(!c){const g=text.get(st.l)||byTitle.get(String(st.t||'').toLowerCase().slice(0,60))||null;
   c={no:cards.length+1,link:st.l,title:st.h||st.t||'',outlet:st.o||'',dek:st.dek||'',sum:st.sum||'',sumN:st.sumN||0,sofar:st.sofar||[],words:g?g.words||0:0,
      say:SAY.get(st.l)||'',nums:((st.tools||{}).nums||[]).map(x=>x.n+': '+x.what),rep:(st.rep||[]).map(x=>x.o+': '+x.t),text:g&&(st.sum||SAY.has(st.l)||(st.tools||{}).nums)?String(g.text||''):'',
      opening:g?String(g.text||'').replace(/\s*\n\s*/g,' ¶ ').slice(0,900):'',where:[]};
   seen.set(st.l,c);cards.push(c)}
  c.where.push((e.name||e.id)+' / '+s.name+(i>=(s.stories||[]).length?' (STAND-BY: printed only if a story on this page is refused - judge it like any other)':i===0?' (opens the section)':''))}));
 return cards}

function sheet(cards,f){
 const L=['# Reading sheet - '+f.date+', No. '+f.issue,'',
  'Read STYLEBOOK.md first. For each story answer its five questions (section 2) and write a verdict.',
  'A LINE A MACHINE WROTE NEEDS ITS PROOF. Where a story shows the desk\u2019s line, a spoken line or key numbers, read the whole',
  'story and copy, word for word, the ONE sentence that says the same thing: "proof":{"sum":"...","say":"...","nums":["...","..."]}.',
  'Nothing in the story says it, or says it less surely (could, likely, police said)? Leave it "" and the line comes off, which is',
  'right: the publisher\u2019s own line stands. Check who, when, how many and in what order, not only the subject.',
  'A story with no verdict is removed. `¶` marks a paragraph break. '+cards.length+' stories.',
  'THEN, BEFORE THE PHOTOGRAPHS, THE VOICE\u2019S WORD LIST FOR THIS ISSUE - a required step, not a pointer.',
  'Many readers listen to the magazine. Write tmp-say.json from the stories you KEPT (STYLEBOOK.md section 8),',
  'then: node scripts/edition/say.js --list tmp-say.json --gathered "$PWD/tmp-got.json"   - read what it refuses,',
  'fix the file, run it again with --write, and say in your note how many entries it kept. If you are sure of no',
  'pronunciation, write an empty list and say that - passing over the step in silence is not one of the outcomes.',''];
 for(const c of cards){
  L.push('## '+c.no+'. '+c.title);
  L.push('- **where**: '+c.where.join('; '));
  L.push('- **outlet**: '+c.outlet+'   **length**: '+(c.words?c.words+' words':'NOT READ - the text is missing'));
  L.push('- **summary line**: '+(c.dek?c.dek:'(none)'));
  /* the editing desk's own words (desk.js): not the publisher's, so they are read against the opening below (STYLEBOOK.md 2.6) */
  if(c.sum)L.push('- **the desk\u2019s line** (written by the editing desk from '+c.sumN+' outlets\u2019 headlines, NOT by the publisher - check it against the opening; `"sum": false` drops it): '+c.sum);
  if(c.say)L.push('- **the spoken line** (the briefing reads it out): '+c.say);
  c.nums.forEach((x,i)=>L.push('- **key number '+(i+1)+'**: '+x));
  if(c.rep.length)L.push('- **reports counted** (`"notsame": [2]` takes out one about a different event): '+c.rep.map((x,i)=>(i+1)+') '+x).join('  '));
  if(c.sofar.length)L.push('- **the story so far** (written by the editing desk from earlier issues; `"sofar": false` drops it): '+c.sofar.join(' | '));
  if(c.text)L.push('- **the whole story**: '+c.text.replace(/\s*\n\s*/g,' ¶ ').slice(0,WHOLE));
  else L.push('- **opening**: '+(c.opening||'(no text was read for this story: refuse it under 2.1)'));
  L.push('')}
 return L.join('\n')}

function applyVerdicts(f,cards,vs){
 const nos=new Set(cards.map(c=>String(c.no)));
 const stray=Object.keys(vs).filter(k=>!nos.has(String(k)));
 if(stray.length)return{err:'verdicts for stories that are not on the sheet: '+stray.join(', ')+' - nothing written'};
 const out={kept:0,refused:[],dekless:[],sumless:[],partial:[],byRule:{}},drop=new Set(),nodek=new Set(),nosum=new Set(),nosofar=new Set(),part=new Map(),proofs=new Map(),heads=new Map(),SPOKEN=new Set((f.brief||[]).map(b=>b.l));
 for(const c of cards){const v=vs[c.no]||vs[String(c.no)];
  if(!v||v.keep!==true){drop.add(c.link);const rule=(v&&v.rule)||'unread';out.byRule[rule]=(out.byRule[rule]||0)+1;
   out.refused.push({no:c.no,title:c.title,where:c.where[0],rule,why:(v&&v.why)||'no verdict - a story nobody read is not printed'});continue}
  /* the reader's capitals: the printed headline again with letters raised or lowered, and nothing else changed */
  if(typeof v.head==='string'&&v.head!==c.title){if(v.head.toLowerCase()===String(c.title).toLowerCase())heads.set(c.link,v.head);else out.sumless.push({no:c.no,title:c.title,what:'the new capitals',why:'the words are not the same'})}
  out.kept++;if(v.dek===false&&c.dek){nodek.add(c.link);out.dekless.push({no:c.no,title:c.title,why:v.why||''})}
  {const p=v.proof||{},off=(what,why)=>out.sumless.push({no:c.no,title:c.title,what,why}),pr={nums:[],notsame:new Set((Array.isArray(v.notsame)?v.notsame:[]).map(Number))};proofs.set(c.link,pr);
   if(c.sum&&v.sum!==false){const w=unproven(c.sum,p.sum,c.text);if(w){nosum.add(c.link);off('the desk\u2019s line',w)}else pr.sum=flat(p.sum)}
   if(c.say){const w=unproven(c.say,p.say,c.text);if(w){pr.mute=1;off('the spoken line',w)}}
   (c.nums||[]).forEach((x,i)=>{const q=(p.nums||[])[i],n=x.split(': ')[0],w=unproven(x,q,c.text)||(flat(q).toLowerCase().includes(flat(n).toLowerCase())?'':'the proof does not hold the number');if(w)off('key number '+(i+1),w);else pr.nums[i]=flat(q)})}
  if(v.sum===false&&c.sum){nosum.add(c.link);out.sumless.push({no:c.no,title:c.title,what:'the desk\u2019s line',why:v.why||''})}
  if(v.sofar===false&&c.sofar&&c.sofar.length){nosofar.add(c.link);out.sumless.push({no:c.no,title:c.title,what:'the story so far',why:v.why||''})}
  if(Array.isArray(v.except)&&v.except.length){part.set(c.link,v.except.map(String));out.partial.push({no:c.no,title:c.title,except:v.except,rule:v.rule||'2.3',why:v.why||''});out.byRule[v.rule||'2.3']=(out.byRule[v.rule||'2.3']||0)+1}}
 const gone=(e,st)=>drop.has(st.l)||((part.get(st.l)||[]).some(x=>x===(e.name||'')||x===e.id));
 const counts=(f.editions||[]).map(e=>({name:e.name||e.id,left:(e.sections||[]).reduce((n,s)=>n+(s.stories||[]).filter(st=>!gone(e,st)).length,0)}));
 const thin=counts.filter(c=>c.left<MIN);
 if(thin.length)return{...out,err:'these verdicts would leave '+thin.map(c=>c.name+' with '+c.left+' stories').join(' and ')+' (the minimum is '+MIN+'). Nothing written: re-read STYLEBOOK.md section 2.4, "these are not reasons to refuse".',counts};
 /* the editing desk's words the editor would not print come off the story wherever it sits, stand-bys included */
 for(const e of f.editions||[])for(const sc of e.sections||[])for(const st of [...(sc.stories||[]),...(sc.spare||[])]){
  const pr=proofs.get(st.l);
  if(heads.has(st.l)){st.t=heads.get(st.l);out.recased=(out.recased||0)+1}
  if(pr){if(pr.sum)st.sumP=pr.sum;
   if(st.tools&&st.tools.nums){st.tools.nums=st.tools.nums.filter((x,i)=>pr.nums[i]&&(x.p=pr.nums[i]));if(!st.tools.nums.length)delete st.tools.nums;if(!st.tools.terms&&!st.tools.nums)delete st.tools}
   if(st.rep&&pr.notsame.size){const k=st.rep.filter((x,i)=>!i||!pr.notsame.has(i+1)),cut=st.rep.length-k.length;st.rep=k;if(cut){st.sumN=Math.max(k.length,(+st.sumN||0)-cut);if(st.n)st.n=Math.max(k.length,st.n-cut)}}}
  if(nosum.has(st.l)){delete st.sum;delete st.sumN;delete st.sumP}if(nosofar.has(st.l)){delete st.sofar;delete st.sofarFrom}}
 const shelve=[],backs=new Set((f.editions||[]).flatMap(e=>(e.sections||[]).filter(s=>SHELVED.has(s.name)).flatMap(s=>[...(s.stories||[]),...(s.spare||[])].map(st=>st.l))));
 for(const e of f.editions||[]){
  /* THE DESK'S SIZE, NOT THE COUNT THIS ISSUE HAPPENED TO CARRY (30 Nov 2026). `want` was the number of
     stories already in the section, so a refusal could only ever be made back up to the thin number the
     section arrived with - never to the places the desk asked for. compose.js now carries `places`. */
  for(const s of e.sections||[]){const want=+s.places||(s.stories||[]).length;s.stories=(s.stories||[]).filter(st=>!gone(e,st));
   /* a place a refusal opened goes to a stand-by that was read and kept; the stand-bys nobody needed are not printed */
   for(const st of s.spare||[]){if(s.stories.length>=want)break;if(!gone(e,st)&&!s.stories.some(x=>x.l===st.l)){s.stories.push(st);out.promoted=(out.promoted||0)+1}}
   s.left=(s.spare||[]).filter(st=>!gone(e,st)&&!s.stories.some(x=>x.l===st.l));delete s.spare;for(const st of s.stories)if(nodek.has(st.l))delete st.dek}
  /* A THIN ISSUE TAKES MORE FROM THE SECTIONS THAT HAVE IT (David, 30 Nov 2026: 'Shouldn't we have fall back sites
     or sections we can use if that happens?'). After every place a refusal opened has been filled, an edition
     still under TOPUP stories takes the stand-bys the editor read and KEPT but no place needed - one at a time,
     round the sections in order, at most two extra to any one section. Every one of them was read and passed;
     nothing unread is ever printed to make up a number. */
  {let n=(e.sections||[]).reduce((a,s)=>a+s.stories.length,0),extra=new Map(),moved=true;
   while(n<TOPUP&&moved){moved=false;for(const s of e.sections||[]){if(n>=TOPUP)break;const k=extra.get(s)||0;if(k>=2||!(s.left||[]).length||!s.stories.length)continue;
    const st=s.left.shift();if(nodek.has(st.l))delete st.dek;s.stories.push(st);extra.set(s,k+1);n++;moved=true;out.topped=(out.topped||0)+1}}
   for(const s of e.sections||[]){if(SHELVED.has(s.name))for(const st of s.left||[])shelve.push({sec:s.name,t:st.t,o:st.o,l:st.l,...(st.dek&&!nodek.has(st.l)?{dek:st.dek}:{}),...(st.by?{by:st.by}:{}),...(st.pd?{pd:st.pd}:{}),at:f.date});delete s.left}}
  /* the cover names a story by position; cover.js runs after this and chooses again, but never leave it dangling */
  const c=e.cover;if(c&&Array.isArray(c.lead)){const s=(e.sections||[])[c.lead[0]];if(!s||!(s.stories||[])[c.lead[1]]){const si=(e.sections||[]).findIndex(x=>(x.stories||[]).length);c.lead=[Math.max(0,si),0];c.photo=null;delete c.frame}}}
 if(Array.isArray(f.brief))f.brief=f.brief.filter(b=>!(proofs.get(b.l)||{}).mute);
 shelf(f,shelve);
 {/* a back-page piece the editor refused is not offered again */const h=require('./remember').h,no=[...drop].filter(l=>backs.has(l)).map(h);if(no.length)f.seen=[...new Set([...no,...(f.seen||[])])]}
 /* refused on one page as the wrong page (2.3) is not refused on the right one */const WR=new Map(cards.map(c=>[c.link,c.where])),wrong=new Set(out.partial.filter(p=>String(p.rule).startsWith('2.3')).map(p=>p.no)),WL=new Set(cards.filter(c=>wrong.has(c.no)).map(c=>c.link));
 out.both=require('./both').both(f,(e,st,page)=>gone(e,st)&&!(!drop.has(st.l)&&WL.has(st.l)&&!(WR.get(st.l)||[]).some(w=>w.startsWith((e.name||e.id)+' / '+page))));out.again=LAST?require('./both').again(f,LAST):[];out.missing=require('./both').missing(f);for(const e of f.editions||[])for(const s of e.sections||[])delete s.spare;
 Object.assign(out,prune(f));if(Array.isArray(f.brief)&&f.brief.length<4&&SPOKEN.size){delete f.brief;out.briefGone=1}if(Array.isArray(f.brief))f.brief=f.brief.slice(0,7);/* brief.js writes up to ten so that refusals leave enough */
 if(!f.brief&&Array.isArray(f.method))f.method=f.method.filter(x=>!/the spoken briefing/.test(x));
 return{...out,counts}}

/* THE SHELF (25 Dec 2026): pieces read and kept with no place left, from the three pages that so often stood empty. Up to four a page, 30 days,
   never one tied to a day, never one already printed. pick.js offers them to the evening issue; the pages that take them are never news. */
const {SHELVED}=require('./edit-shelf'),DATED=/\b(christmas|thanksgiving|hanukkah|halloween|easter|valentine|new year|ramadan|this (?:week|month|weekend|winter|spring|summer|fall)|today|tonight|tomorrow|election|(?:best|books|year) (?:of|in) (?:20\d\d|the year))\b/i;
function shelf(f,add){const used=new Set((f.editions||[]).flatMap(e=>(e.sections||[]).flatMap(s=>(s.stories||[]).map(st=>st.l)))),n={},had=new Set();
 const L=[...(f.shelf||[]),...add.filter(x=>!DATED.test(x.t+' '+(x.dek||'')))].filter(x=>{if(!x||used.has(x.l)||had.has(x.l)||Date.parse(f.date)-Date.parse(x.at)>30*864e5||(n[x.sec]=(n[x.sec]||0)+1)>4)return false;had.add(x.l);return true});
 if(L.length)f.shelf=L;else delete f.shelf}

/* WHAT POINTS AT A STORY THAT IS NO LONGER PRINTED (No. 18, 12 Dec 2026): the spoken briefing (`brief`, brief.js) and
   the desk's picks for the Daily (`desk3`, extras.js) were written before the reading pass, and kept naming the
   stories it refused - the briefing read out the Milwaukee shooting the issue did not carry. Each entry whose story
   is in no edition comes off. A briefing left under four lines is no briefing (brief.js's own floor): it goes, and
   brief.js --write writes a new one. */
function prune(f){
 const L=new Set();for(const e of f.editions||[])for(const s of e.sections||[])for(const st of s.stories||[])L.add(st.l);
 const r={pruned:0};
 if(Array.isArray(f.brief)){const k=f.brief.filter(b=>L.has(b.l));r.pruned+=f.brief.length-k.length;
  if(k.length<4&&k.length<f.brief.length){delete f.brief;r.briefGone=1}else f.brief=k}
 if(f.desk3&&typeof f.desk3==='object')for(const [n,v] of Object.entries(f.desk3))if(Array.isArray(v)){const k=v.filter(x=>L.has(x.l));r.pruned+=v.length-k.length;f.desk3[n]=k}
 return r}

if(process.argv.includes('--selfcheck')){
 const mk=()=>({date:'2026-01-01',issue:1,editions:[{name:'US',cover:{lead:[0,0]},sections:[
  {name:'Home',stories:Array.from({length:8},(_,i)=>({t:'Home story '+i,o:'Outlet',l:'https://x/h'+i,dek:i===1?'Home story 1':''}))},
  {name:'Food',stories:Array.from({length:6},(_,i)=>({t:'Food story '+i,o:'Outlet',l:'https://x/f'+i}))}]}]});
 const got={kept:[{link:'https://x/h0',title:'Home story 0',words:500,text:'One.\n\nTwo.'}]};
 let bad=0;const t=(name,ok)=>{if(!ok)bad++;console.log((ok?'  ok   ':'  FAIL ')+name)};
 {const f=mk(),c=lay(f,got);t('lays each story out once, with its text',c.length===14&&c[0].words===500&&/¶/.test(c[0].opening)&&c[1].words===0)}
 {const f=mk(),c=lay(f,got),all=Object.fromEntries(c.map(x=>[x.no,{keep:true}]));all[1]={keep:false,rule:'2.2',why:'a column'};all[2]={keep:true,dek:false};
  const r=applyVerdicts(f,c,all);t('a refused story is removed and a bad summary dropped',!r.err&&r.refused.length===1&&f.editions[0].sections[0].stories.length===7&&!f.editions[0].sections[0].stories[0].dek&&r.byRule['2.2']===1)}
 {const f=mk();Object.assign(f.editions[0].sections[0].stories[2],{sum:'A line.',sumN:3,sofar:['Before.'],sofarFrom:['2026-01-01']});Object.assign(f.editions[0].sections[0].stories[3],{sum:'Kept line.',sumN:2});
  const got2={kept:[...got.kept,{link:'https://x/h3',title:'Home story 3',words:9,text:'Before it.\n\nThe line was kept on Tuesday. Police said it could reach 40 people.'}]};f.editions[0].sections[0].stories[3].tools={nums:[{n:'40',what:'people reached'},{n:'12',what:'dogs'}],terms:[{w:'line',means:'a row of words'}]};
  const c=lay(f,got2),all=Object.fromEntries(c.map(x=>[x.no,{keep:true}]));all[3]={keep:true,sum:false,sofar:false,why:'says more than the story'};all[4]={keep:true,proof:{sum:'The line was kept on Tuesday.',nums:['Police said it could reach 40 people.','']}};
  {const g=JSON.parse(JSON.stringify(f)),r=applyVerdicts(g,c,{...all,4:{keep:true,proof:{sum:'The line was kept on Monday.'}}});t('a proof that is not in the story takes the line off',!r.err&&!g.editions[0].sections[0].stories[3].sum)}
  const r=applyVerdicts(f,c,all),h=f.editions[0].sections[0].stories;t('the desk\u2019s line and so-far are shown, and dropped only when refused',/the desk\u2019s line/.test(sheet(c,f))&&!r.err&&r.sumless.filter(x=>x.no===3).length===2&&!h[2].sum&&!h[2].sofar&&h[3].sum==='Kept line.'&&h[3].sumP==='The line was kept on Tuesday.');t('a key number less sure than its line comes off, the terms stay',!h[3].tools.nums&&h[3].tools.terms.length===1)}
 {const f=mk(),c=lay(f,got),some=Object.fromEntries(c.slice(0,12).map(x=>[x.no,{keep:true}]));
  const r=applyVerdicts(f,c,some);t('a story with no verdict is removed',!r.err&&r.refused.length===2&&r.refused[0].rule==='unread')}
 {const f=mk(),c=lay(f,got);const r=applyVerdicts(f,c,{'99':{keep:true}});t('a verdict for a story not on the sheet stops everything',!!r.err&&f.editions[0].sections[0].stories.length===8)}
 {const f=mk(),c=lay(f,got),few=Object.fromEntries(c.slice(0,5).map(x=>[x.no,{keep:true}]));
  const r=applyVerdicts(f,c,few);t('refusing most of an issue writes nothing',!!r.err&&f.editions[0].sections[0].stories.length===8)}
 {const f=mk(),c=lay(f,got),all=Object.fromEntries(c.map(x=>[x.no,{keep:x.no!==1}]));
  applyVerdicts(f,c,all);t('the cover never points at a removed story',!!f.editions[0].sections[f.editions[0].cover.lead[0]].stories[f.editions[0].cover.lead[1]])}
 {const f=mk();f.editions.push(JSON.parse(JSON.stringify(f.editions[0])));f.editions[1].name='INT';const c=lay(f,got),all=Object.fromEntries(c.map(x=>[x.no,{keep:true}]));all[1]={keep:true,except:['US']};
  applyVerdicts(f,c,all);t('a story can be kept in one edition and taken out of the other',f.editions[0].sections[0].stories.length===7&&f.editions[1].sections[0].stories.length===8)}
 /* THE HALF-EMPTY MAGAZINE (30 Nov 2026). A desk thinned before it got here could never be filled back up:
    `want` was the count the section arrived with, so its stand-bys stayed shelved however many there were.
    The picking had found 8 Home candidates for 5 places and Home printed 2. Guard the rule, not that page. */
 {const f=mk(),sec=f.editions[0].sections[1];
  sec.places=5;sec.stories=sec.stories.slice(0,2);
  sec.spare=[{t:'Stand-by A',o:'Other',l:'https://x/qa'},{t:'Stand-by B',o:'Other',l:'https://x/qb'},{t:'Stand-by C',o:'Other',l:'https://x/qc'}];
  const c=lay(f,got),all=Object.fromEntries(c.map(x=>[x.no,{keep:true}]));
  applyVerdicts(f,c,all);
  t('a desk that arrives thin is filled back up to the places it asked for',f.editions[0].sections[1].stories.length===5)}
 {const f=mk(),sec=f.editions[0].sections[1];
  sec.places=5;sec.stories=sec.stories.slice(0,2);
  sec.spare=[{t:'Only stand-by',o:'Other',l:'https://x/qz'}];
  const c=lay(f,got),all=Object.fromEntries(c.map(x=>[x.no,{keep:true}]));
  applyVerdicts(f,c,all);
  t('a desk with too few stand-bys takes what there is and no filler',f.editions[0].sections[1].stories.length===3)}
 {const f=mk();f.editions[0].sections[1].spare=[{t:'Food stand-by A',o:'Other',l:'https://x/sa'},{t:'Food stand-by B',o:'Other',l:'https://x/sb'},{t:'Food stand-by C',o:'Other',l:'https://x/sc'}];
  const c=lay(f,got),all=Object.fromEntries(c.map(x=>[x.no,{keep:true}])),no=l=>c.find(x=>x.link===l).no;all[no('https://x/f2')]={keep:false,rule:'2.2',why:'a column'};all[no('https://x/sa')]={keep:false,rule:'2.1',why:'not a story'};
  const r=applyVerdicts(f,c,all),fd=f.editions[0].sections[1];
  t('a kept stand-by takes a refused story\u2019s place, and an issue under 30 then takes the other kept one; a refused stand-by never',!r.err&&c.length===17&&fd.stories.length===7&&fd.stories[5].l==='https://x/sb'&&fd.stories[6].l==='https://x/sc'&&!('spare' in fd)&&!('left' in fd)&&r.promoted===1&&r.topped===1&&f.editions[0].sections[0].stories.length===8)}
 {const f=mk(),c=lay(f,got),all=Object.fromEntries(c.map(x=>[x.no,{keep:x.link!=='https://x/h3'}]));
  f.brief=['h0','h3','h4','f0','f1'].map(k=>({l:'https://x/'+k,o:'O',say:'x'}));f.desk3={good:[{l:'https://x/h3',t:'Home story 3'},{l:'https://x/f1',t:'Food story 1'}],num:[],filler:[]};
  applyVerdicts(f,c,all);t('the briefing and the desk picks lose a refused story and keep the rest',f.brief.length===4&&!f.brief.some(b=>/h3$/.test(b.l))&&f.desk3.good.length===1&&f.desk3.good[0].l==='https://x/f1');
  const g=mk(),c2=lay(g,got),all2=Object.fromEntries(c2.map(x=>[x.no,{keep:x.link!=='https://x/h3'}]));g.brief=['h0','h3','h4','f0'].map(k=>({l:'https://x/'+k,o:'O',say:'x'}));
  const r2=applyVerdicts(g,c2,all2);t('a briefing left under four lines goes',!g.brief&&r2.briefGone===1)}
 {const f=mk();f.editions[0].sections.push({name:'Ideas',places:1,stories:[{t:'Idea one',o:'O',l:'https://x/i1'}],spare:[{t:'Idea two',o:'P',l:'https://x/i2'},{t:'An idea for Christmas',o:'Q',l:'https://x/i3'}]});f.editions[0].sections[0].stories.push(...Array.from({length:20},(_,i)=>({t:'More '+i,o:'O',l:'https://x/m'+i})));f.shelf=[{sec:'Ideas',t:'Old',o:'R',l:'https://x/old',at:'2025-11-01'},{sec:'Ideas',t:'Kept',o:'R',l:'https://x/k',at:'2025-12-20'}];
  const c=lay(f,got),all=Object.fromEntries(c.map(x=>[x.no,{keep:true}]));applyVerdicts(f,c,all);t('a kept piece with no place goes on the shelf; a dated one and one past 30 days do not',JSON.stringify(f.shelf.map(x=>x.l))==='["https://x/k","https://x/i2"]')}
 {const f=mk(),c=lay(f,got),all=Object.fromEntries(c.map(x=>[x.no,{keep:true}])),no=l=>c.find(x=>x.link===l).no;all[no('https://x/h1')].head='HOME story 1';all[no('https://x/h2')].head='Another story';
  applyVerdicts(f,c,all);t('capitals are changed only when the letters are the same',f.editions[0].sections[0].stories[1].t==='HOME story 1'&&f.editions[0].sections[0].stories[2].t==='Home story 2')}
 {const R=require('./remember'),f={date:'2026-12-25',seen:['old'],back:[{o:'Up',at:'2026-12-10'},{o:'Good',at:'2026-12-22'}],editions:[{sections:[{name:'Obituary',stories:[{t:"'Jersey Boys' singer Frankie Valli dies at 92",o:'X',l:'https://x/v'}]},{name:'Back page',stories:[{t:'A',o:'Up',l:'https://x/b'}]}]}]};R.remember(f);
  t('every printed story is remembered, a death by its name, and the Back page by its site',f.seen.includes(R.h('https://x/v'))&&f.seen.includes('old')&&R.names('Frankie Valli, Four Seasons voice, dead at 92').some(n=>f.seen.includes(n))&&JSON.stringify(f.back)==='[{"o":"Up","at":"2026-12-25"},{"o":"Good","at":"2026-12-22"}]')}
 console.log(bad?bad+' case(s) wrong':'every case behaved');process.exit(bad?1:0)}

const f=JSON.parse(fs.readFileSync(EDITION,'utf8'));
const GOT=arg('--gathered'),OUT=arg('--out'),SHEET=arg('--sheet'),VERD=arg('--verdicts');
/* WHEN THE LAYOUT CHECK REFUSES ONE PAGE, THE ISSUE GOES OUT WITHOUT THAT SECTION (David, 28 Nov 2026).
   The first unaided review found seven problems on a handful of pages and, by the rules it had, published
   nothing - so readers got an unread issue instead of a reviewed one short of a section. A section named
   here is emptied in every edition (or one, with --in); the app prints no page for an empty section.
   The same floor applies: nothing is written if an edition would fall under ten stories.
     node scripts/edition/edit.js --edition f.json --drop-section "Food" [--in "US Edition"] [--write] */
const DROPSEC=arg('--drop-section'),INED=arg('--in');
if(DROPSEC){let n=0;
 for(const e of f.editions||[]){if(INED&&INED!==e.name&&INED!==e.id)continue;
  for(const sc of e.sections||[])if(sc.name===DROPSEC){n+=(sc.stories||[]).length;sc.stories=[];delete sc.spare}
  const c=e.cover;if(c&&Array.isArray(c.lead)){const sc=(e.sections||[])[c.lead[0]];if(!sc||!(sc.stories||[])[c.lead[1]]){const si=(e.sections||[]).findIndex(x=>(x.stories||[]).length);c.lead=[Math.max(0,si),0];c.photo=null;delete c.frame}}}
 if(!n){console.error('no section named "'+DROPSEC+'"'+(INED?' in '+INED:'')+' has any story - nothing written');process.exit(1)}
 const counts=(f.editions||[]).map(e=>({name:e.name||e.id,left:(e.sections||[]).reduce((a,sc)=>a+(sc.stories||[]).length,0)}));
 for(const c of counts)console.log('  '+c.name+': '+c.left+' stories');
 const low=counts.find(c=>c.left<10);if(low){console.error(low.name+' would be left with '+low.left+' stories - nothing written');process.exit(2)}
 {const q=prune(f);if(q.pruned)console.log('  '+q.pruned+' briefing/desk pick'+(q.pruned===1?'':'s')+' named a dropped story and came off'+(q.briefGone?' (the briefing went: run brief.js --write)':''))}
 console.log('dropped "'+DROPSEC+'"'+(INED?' from '+INED:'')+': '+n+' stor'+(n===1?'y':'ies'));
 if(WRITE){remember(f);f.rev=new Date().toISOString();ED.write(EDITION,f);/* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */console.log('written, rev '+f.rev+' - run cover.js again')}
 else console.log('(nothing written - add --write)');
 process.exit(0)}
if(GOT&&OUT){
 const cards=lay(f,JSON.parse(fs.readFileSync(GOT,'utf8')));
 fs.mkdirSync(OUT,{recursive:true});
 fs.writeFileSync(path.join(OUT,'sheet.md'),sheet(cards,f));
 fs.writeFileSync(path.join(OUT,'sheet.json'),JSON.stringify({date:f.date,issue:f.issue,cards:cards.map(c=>({text:c.text,say:c.say,nums:c.nums,no:c.no,link:c.link,title:c.title,where:c.where,dek:c.dek,sum:c.sum,sumN:c.sumN,sofar:c.sofar}))/* sum and sofar were left out until 6 Dec 2026: the first real issue with the desk's lines found `sum:false` ignored and `sofar:false` crashing, because the verdicts are applied to THIS file */},null,1));
 const unread=cards.filter(c=>!c.words).length;
 console.log(cards.length+' stories laid out for reading in '+path.join(OUT,'sheet.md')+(unread?' ('+unread+' have no text and cannot be kept)':''));
 process.exit(0)}
if(!SHEET||!VERD){console.error('need --gathered got.json --out dir   (to lay the stories out)\n  or --sheet dir/sheet.json --verdicts v.json [--write]   (to write the verdicts down)');process.exit(1)}
const sh=JSON.parse(fs.readFileSync(SHEET,'utf8'));
if(String(sh.date)!==String(f.date)||String(sh.issue)!==String(f.issue)){console.error('the sheet is for '+sh.date+' No. '+sh.issue+' and the edition is '+f.date+' No. '+f.issue+' - nothing written');process.exit(1)}
LAST=require('./floor').past().find(d=>String(d.issue)!==String(f.issue))||null;
const r=applyVerdicts(f,sh.cards,JSON.parse(fs.readFileSync(VERD,'utf8')));
for(const x of r.refused||[])console.log('  --  #'+x.no+' ['+x.rule+'] '+String(x.title).slice(0,58)+'  -  '+x.why);
for(const x of r.partial||[])console.log('  -/  #'+x.no+' ['+x.rule+'] taken out of '+x.except.join(', ')+': '+String(x.title).slice(0,46)+(x.why?'  -  '+x.why:''));
for(const x of r.dekless||[])console.log('  ~~  #'+x.no+' summary dropped: '+String(x.title).slice(0,50)+(x.why?'  -  '+x.why:''));
for(const x of r.sumless||[])console.log('  ~~  #'+x.no+' '+x.what+' dropped: '+String(x.title).slice(0,50)+(x.why?'  -  '+x.why:''));
if(r.err){console.error('\n'+r.err);process.exit(2)}
console.log('\nread '+sh.cards.length+', kept '+r.kept+', refused '+r.refused.length+(Object.keys(r.byRule).length?' ('+Object.entries(r.byRule).map(([k,n])=>n+' under '+k).join(', ')+')':'')+', summaries dropped '+r.dekless.length+', desk lines dropped '+(r.sumless||[]).length);
if(r.topped)console.log('  '+r.topped+' more kept stand-by stor'+(r.topped===1?'y':'ies')+' added to editions under '+TOPUP+' stories');
if(r.pruned)console.log('  '+r.pruned+' briefing line'+(r.pruned===1?'':'s')+' and desk picks named a refused story and came off'+(r.briefGone?'; under four briefing lines were left, so the briefing went - run brief.js --write for a new one':''));
if(r.promoted)console.log('  '+r.promoted+' stand-by stor'+(r.promoted===1?'y':'ies')+' took a refused story\u2019s place');
for(const m of r.again||[])console.log('  PRINTED LAST TIME, '+(m.kept?'kept, the page has too few: ':m.by?'replaced: ':'taken out: ')+m.in+', '+m.page+': '+m.t.slice(0,60));
for(const m of r.missing||[])console.log('  NOT IN '+m.from+': '+m.t.slice(0,70)+' ('+m.n+' newsrooms). Say why in the note, or print it');
for(const e of f.editions||[]){const b=require('./both').bare(e);if(b)console.log('  NO SUMMARY under '+b+' of '+(e.sections||[]).reduce((n,s)=>n+(s.stories||[]).length,0)+' stories in the '+(e.name||e.id))}
for(const m of r.both||[])console.log('  also printed in '+m.to+', '+m.page+': '+m.t.slice(0,60)+' ('+m.n+' newsroom'+(m.n===1?'':'s')+')');
if(!f.brief)console.log('  NO SPOKEN BRIEFING in this issue: say so in the note after the build');
for(const e of f.editions||[])if(!(e.sections||[]).some(s=>s.name==='Long read'&&(s.stories||[]).length))console.log('  NO LONG READ in the '+(e.name||e.id)+': say so in the note after an evening build');
console.log('  on the shelf: '+['Long read','From the archive','Ideas'].map(n=>n+' '+(f.shelf||[]).filter(x=>x.sec===n).length).join(', '));
for(const c of r.counts)console.log('  '+c.name+': '+c.left+' stories'+(r.promoted?' before the stand-bys':''));
if(WRITE){remember(f);f.rev=new Date().toISOString();
 ED.write(EDITION,f);/* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */
 console.log('written, rev '+f.rev)}
else console.log('(nothing written - add --write)');
