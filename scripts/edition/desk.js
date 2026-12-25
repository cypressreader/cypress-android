/* World Edition, pass 2: the editing desk. One call to Claude per build, and a plain checker behind it.
 *
 * AI-PLAN.md step 1 (David, 5 Dec 2026: "I definitely want to do at least phase 1"). The counting in pick.js
 * joins headlines only when they are nearly the same words, so "FCC says SpaceX can deploy..." and "SpaceX gets
 * FCC approval..." stayed two stories, each with half its newsrooms. And every story printed one outlet's own
 * summary line, however many outlets told it. This pass reads the day's candidates ONCE, before they are
 * gathered, and answers five things for each:
 *
 *   same    which other candidates, or stories left in the day's pool, are the SAME EVENT
 *   line    one calm sentence saying what happened, from what several outlets reported
 *   fmt     what kind of piece it is (news, analysis, interview...)
 *   tags    up to three short topic tags
 *   sofar   for a story that has been running for days: up to three lines of what earlier issues printed
 *
 * WHAT IT IS GIVEN. Headlines, and the summary lines publishers put in their own feeds. Never article text
 * (AI-PLAN.md rule 8). For `sofar` it is also given the headlines of the last week's issues
 * (.github/edition/memory.json), and nothing else: it has no other knowledge of the story that it may use.
 *
 * NOTHING IT SAYS IS TAKEN ON TRUST (AI-PLAN.md rule 2). Every answer goes through `gate()` below, a plain
 * script, and an answer that fails is dropped ON ITS OWN - that story simply goes out as it does today:
 *   - a line is only written where two or more outlets' words were on the table; a lone outlet keeps its own;
 *   - every number in a line, and every capitalised name, must be in the words it was given for THAT story;
 *   - a line is one sentence, 8 to 40 words, no quotation, no question, no exclamation;
 *   - two stories are only joined if their headlines share a real word or a name;
 *   - a `sofar` line is held to the same test against the earlier issues it cites.
 *
 * IF ANYTHING GOES WRONG, NOTHING CHANGES (rule 3). No key, a refused or cut-off reply, a network error, a
 * reply that does not parse: this exits 0 having written nothing, and the build goes on exactly as before.
 * It can never stop an edition.
 *
 *   node scripts/edition/desk.js --candidates cand.json --out desk.json            # say what it would do
 *   node scripts/edition/desk.js --candidates cand.json --out desk.json --write    # do it
 *   --reply r.json    use a saved reply instead of calling Claude (how this is tested without a key)
 *   --save r.json     keep the reply that came back
 *   --payload p.json  write out exactly what Claude is sent
 *   --selfcheck       run the checker over cases with a known answer
 *
 * WITH --write it changes two things and writes one:
 *   cand.json   joined stories become one (the better placed stays, the other becomes one of its `sibs`), the
 *               count `n` grows by the newsrooms the join found, and a section whose counts changed is put
 *               back in counting order;
 *   memory      this build's memory of the last seven days of printed headlines;
 *   desk.json   {byLink:{<story address>:{sum,sumN,fmt,tags,sofar}}} - compose.js copies these onto the story.
 * The app does not read the new fields until it is taught to (that waits for David's `build`).
 *
 * THE KEY is ANTHROPIC_API_KEY, a GitHub repository secret. It is never in the app and never in this repository.
 * THE MODEL is DESK_MODEL, or claude-sonnet-5-5 (David, 6 Dec 2026: 'Go cheaper, if it was opus go sonnet'; the first real build on Opus cost $0.65).
 */
const fs=require('fs'),path=require('path'),{company,distinct}=require('./company');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const WRITE=process.argv.includes('--write');
const MODEL=process.env.DESK_MODEL||'claude-sonnet-5-5';
const MEMORY=arg('--memory')||path.resolve(__dirname,'../../.github/edition/memory.json');
const LIVE=arg('--live')||require('./twin').live();/* the deployed copy (twin.js) */
const DAYS=7;
const FMT=['news','analysis','interview','explainer','feature','profile','review','obituary','opinion','pictures','live'];

/* ---------- the checker ---------- */
const STOP=new Set(('about after again against also amid among and are back been before being between both but can could '+
 'day days does down during each first for from had has have her here his how into its just last less more most new not now of off '+
 'one only other our out over said say says she should some than that the their them then there these they this those through '+
 'two under until was week were what when where which while who why will with would year years you your').split(' '));
const low=x=>String(x||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'');
const words=x=>low(x).replace(/[’']s\b/g,'').split(/[^a-z0-9]+/).filter(Boolean);
/* the words of a headline that say what it is about: four letters or more and not grammar, or a number (F-16, 737) */
const keys=x=>new Set(words(x).filter(w=>(w.length>=4&&!STOP.has(w))||/^\d{2,}$/.test(w)));
const nums=x=>(String(x||'').match(/\d[\d,.]*\d|\d/g)||[]).map(n=>n.replace(/,/g,''));
/* capitalised words that are not simply the start of the sentence */
const names=x=>{const out=[],t=String(x||'').split(/\s+/);
 t.forEach((w,i)=>{const c=w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'').replace(/[’']s$/,'');
  if(i>0&&/^\p{Lu}/u.test(c))out.push(c)});return out};
/* is every number and every name of `text` somewhere in `src`? returns the first one that is not */
const stray=(text,src)=>{const S=low(src),W=new Set(words(src)),N=new Set(nums(src));
 for(const n of nums(text))if(!N.has(n))return n;
 for(const nm of names(text)){const ws=words(nm);if(ws.length&&!ws.every(w=>W.has(w))&&!S.includes(low(nm)))return nm}
 return ''};
const oneLine=(s,min,max)=>{s=String(s||'').replace(/\s+/g,' ').trim();const n=s.split(' ').filter(Boolean).length;
 if(n<min||n>max)return 'is '+n+' words';
 if(!/[.]$/.test(s))return 'does not end on a full stop';
 if(/["“”!?]/.test(s))return 'has a quotation, a question or an exclamation';
 if(/[.]\s+\p{Lu}/u.test(s.replace(/\b(U\.S|U\.K|U\.N|E\.U|Mr|Mrs|Ms|Dr|St|Gen|Sen|Rep|Gov|vs)\./g,'$1')))return 'is more than one sentence';
 return ''};

/* S: id -> {t,o,dek,sibs:[{o,t,d}],outlets}   P: id -> {t,outlets}   M: id -> {d,t,o,sum}
   reply: {stories:[{id,line,fmt,tags,same,sofar,past}]}
   returns {out:{id:{sum,sumN,fmt,tags,sofar}}, joins:[[id,id]], pools:[[id,pid]], refused:[text]} */
function gate(S,P,M,reply){
 const out={},joins=[],pools=[],refused=[];
 const no=(id,what,why)=>refused.push(id+' '+what+': '+why);
 const rows=(reply&&Array.isArray(reply.stories))?reply.stories:[];
 /* joins first: a kept story's line may lean on the words of the stories folded into it */
 for(const r of rows){const a=S[r.id];if(!a)continue;
  for(const b of Array.isArray(r.same)?r.same:[]){
   const other=S[b]||P[b];
   if(!other||b===r.id){no(r.id,'join','names '+b+', which is not on the list');continue}
   /* one real word shared by the two headlines, or two shared across everything given for them (headline,
      summary, the other outlets' words): 'US military investigating if friendly fire downed F-16 near Iran' and
      'Trump says pilot rescued after US F-16 crashes in Strait of Hormuz' share only 'F-16' as headlines */
   const hit=(A,B)=>[...B].filter(w=>A.has(w)||[...A].some(x=>x.length>=5&&w.length>=5&&x.slice(0,5)===w.slice(0,5))).length;
   const all=x=>keys([x.t,x.dek||''].concat((x.sibs||[]).map(z=>(z.t||'')+' '+(z.d||''))).join(' '));
   if(!hit(keys(a.t),keys(other.t))&&hit(all(a),all(other))<2){no(r.id,'join','"'+a.t.slice(0,50)+'" and "'+other.t.slice(0,50)+'" share no word');continue}
   if(S[b])joins.push([r.id,b]);else pools.push([r.id,b]);
  }}
 const folded={};for(const [a,b] of joins){(folded[a]=folded[a]||[]).push(b);(folded[b]=folded[b]||[]).push(a)}
 const pooled={};for(const [a,b] of pools)(pooled[a]=pooled[a]||[]).push(b);
 for(const r of rows){const a=S[r.id];if(!a){if(r&&r.id)no(r.id,'answer','is for a story that is not on the list');continue}
  const o={};
  /* what was on the table for this story, and from how many outlets */
  const src=[a.t,a.dek||''],voices=new Set([company(a.o)]);
  for(const s of a.sibs||[]){src.push(s.t||'',s.d||'');if(s.o&&(s.t||s.d))voices.add(company(s.o))}
  for(const b of folded[r.id]||[]){const x=S[b];src.push(x.t,x.dek||'');voices.add(company(x.o));for(const s of x.sibs||[]){src.push(s.t||'',s.d||'');if(s.o)voices.add(company(s.o))}}
  for(const b of pooled[r.id]||[]){src.push(P[b].t);for(const v of P[b].outlets||[])voices.add(company(v))}
  const SRC=src.join(' \n ');
  const line=String(r.line||'').replace(/\s+/g,' ').trim();
  if(line){
   const bad=voices.size<2?'only one outlet’s words were given, so its own line stands'
    :oneLine(line,8,40)||(src.some(x=>low(x).trim()===low(line))?'is a headline copied whole':'')
    ||(s=>s?'"'+s+'" is not in what the outlets said':'')(stray(line,SRC));
   if(bad)no(r.id,'line',bad);else{o.sum=line;o.sumN=voices.size;
    /* the reports behind the line, for a reader who wants to check it: outlet, its own headline, its link */
    const all=[],add=x=>{if(x&&x.o&&x.t&&/^https?:/.test(x.l||''))all.push({o:x.o,t:String(x.t).replace(/\s+/g,' ').trim().slice(0,160),l:x.l})};
    for(const x of [a,...(folded[r.id]||[]).map(b=>S[b])]){add(x);(x.sibs||[]).forEach(add)}
    const rep=distinct(all);/* one report from each company (company.js) */
    if(rep.length>1)o.rep=rep.slice(0,24)}
  }
  if(FMT.includes(r.fmt))o.fmt=r.fmt;else if(r.fmt)no(r.id,'kind','"'+r.fmt+'" is not one of the kinds');
  const tags=[];
  for(const t0 of Array.isArray(r.tags)?r.tags:[]){const t=String(t0||'').replace(/\s+/g,' ').trim();
   if(!t)continue;
   if(t.length>30||t.split(' ').length>4||!/^[\p{L}\p{N} &'’.-]+$/u.test(t)){no(r.id,'tag','"'+t.slice(0,40)+'" is not a short plain tag');continue}
   if(tags.length<3&&!tags.some(x=>low(x)===low(t)))tags.push(t)}
  if(tags.length)o.tags=tags;
  const past=(Array.isArray(r.past)?r.past:[]).filter(id=>M[id]),sf=(Array.isArray(r.sofar)?r.sofar:[]).map(x=>String(x||'').replace(/\s+/g,' ').trim()).filter(Boolean);
  if(sf.length){
   const PAST=past.map(id=>M[id].t+' '+(M[id].sum||'')).join(' \n ')+' \n '+SRC;
   const bad=!past.length?'cites no earlier issue':sf.length>3?'is more than three lines'
    :sf.map(x=>oneLine(x,4,26)||(s=>s?'"'+s+'" is not in the earlier issues':'')(stray(x,PAST))).find(Boolean);
   /* a weekday nobody printed is a guess: the line goes on without it, or not at all */
   {const DAY=/\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b/g,P=past.map(id=>M[id].t+' '+(M[id].sum||'')).join(' ');for(let i=sf.length-1;i>=0;i--){sf[i]=sf[i].replace(/^(\w+day): +(.)/,(m,d,c)=>P.includes(d)?m:c.toUpperCase());if((sf[i].match(DAY)||[]).some(d=>!P.includes(d)))sf.splice(i,1)}}
   if(!sf.length);else if(bad)no(r.id,'so far',bad);else{o.sofar=sf;o.sofarFrom=[...new Set(past.map(id=>M[id].d))].sort()}
  }
  if(Object.keys(o).length)out[r.id]=o;
 }
 return{out,joins,pools,refused};
}

/* ---------- joins, written back into the candidates ---------- */
function applyJoins(cand,idOf,S,P,joins,pools){
 const up={};const find=x=>up[x]&&up[x]!==x?(up[x]=find(up[x])):x;
 for(const [a,b] of joins){const ra=find(a),rb=find(b);if(ra!==rb)up[rb]=ra;up[ra]=up[ra]||ra}
 const pooled={};for(const [a,b] of pools)(pooled[find(a)]=pooled[find(a)]||new Set()).add(b);
 for(const [a,b] of pools)(pooled[a]=pooled[a]||new Set()).add(b);
 const said=[];
 for(const E of cand.editions||[]){
  const cluster=new Map();
  E.sections.forEach((sec,si)=>sec.stories.forEach((st,ti)=>{const id=idOf.get(st.l),r=find(id);
   if(!cluster.has(r))cluster.set(r,[]);cluster.get(r).push({st,sec,id,si,ti})}));
  const touched=new Set();
  for(const [r,ms] of cluster){
   /* the one that stays: a desk's own choice before a stand-by, then the most reported, then the first met */
   ms.sort((x,y)=>(!!x.st.spare-!!y.st.spare)||(y.st.n-x.st.n)||(x.si-y.si)||(x.ti-y.ti));
   const keep=ms[0],have=new Set((keep.st.outlets||[keep.st.o]).map(company));let add=0;
   for(const m of ms.slice(1)){
    for(const v of m.st.outlets||[m.st.o])if(!have.has(company(v))){have.add(company(v));(keep.st.outlets=keep.st.outlets||[keep.st.o]).push(v);add++}
    keep.st.sibs=(keep.st.sibs||[]).concat([{o:m.st.o,l:m.st.l,t:m.st.t,img:m.st.img||'',...(m.st.dek?{d:m.st.dek}:{})}],m.st.sibs||[])
     .filter((s,i,a)=>s.l!==keep.st.l&&a.findIndex(z=>z.l===s.l)===i).slice(0,4);
    m.sec.stories.splice(m.sec.stories.indexOf(m.st),1);
    said.push(E.name+': "'+m.st.t.slice(0,60)+'" ('+m.st.o+', '+m.sec.name+') is the same story as "'+keep.st.t.slice(0,60)+'" ('+keep.st.o+', '+keep.sec.name+')');
   }
   const ps=new Set();for(const m of ms)for(const p of pooled[m.id]||[])ps.add(p);
   for(const p of ps){let got=0;for(const v of P[p].outlets||[])if(!have.has(company(v))){have.add(company(v));(keep.st.outlets=keep.st.outlets||[keep.st.o]).push(v);got++}
    add+=Math.min(got,P[p].n||got);
    if(got)said.push(E.name+': "'+keep.st.t.slice(0,60)+'" was also told as "'+P[p].t.slice(0,60)+'" (+'+Math.min(got,P[p].n||got)+')')}
   if(add){keep.st.n=(keep.st.n||1)+add;touched.add(keep.sec)}
  }
  /* counting order again where a count moved; stand-bys stay behind the desk's own choices */
  for(const sec of touched)sec.stories=sec.stories.map((st,i)=>({st,i})).sort((x,y)=>(!!x.st.spare-!!y.st.spare)||(y.st.n-x.st.n)||(x.i-y.i)).map(x=>x.st);
 }
 return said;
}

/* ---------- what Claude is asked ---------- */
const SYSTEM=`You are the copy desk of CyPress Reader's World Edition, a calm daily magazine that is assembled by counting: the feeds of several hundred news outlets are read, headlines about the same event are grouped, and a story is big when many separate newsrooms report it. The grouping only matches headlines that use nearly the same words, so it misses the same event told differently, and each story currently prints one outlet's own summary line however many outlets told it. Your pass fixes both. Readers will see your lines printed under real publishers' headlines, so accuracy matters far more than polish, and a line left empty is always an acceptable answer.

You are given three lists as JSON.
- "stories": today's candidates. Each has an id, the headline "t", the outlet "o", that outlet's own feed summary "dek" when it has one, and "also": the same story as other outlets told it (their outlet, headline, and summary when there is one).
- "pool": other stories of the day that two or more newsrooms reported, headline only.
- "earlier": headlines printed in the magazine over the past week, with the date "d" and sometimes the line printed with them.

That is everything you know about these events. Use nothing from your own memory of the news: it may be out of date or wrong, and a plain script checks afterwards that every number and every capitalised name in what you write appears in the text you were given for that story. Anything that fails is thrown away.

For every story, answer:

"same": the ids of other entries in "stories" or "pool" that report the SAME EVENT - the same incident in the same news cycle, not merely the same subject, person or running saga. Reports of one incident are the same event even when their headlines lead on different details of it: the crash and the inquiry opened into it that day, the attack and its death toll, the appointment and the profile of the person appointed. A separate development on a later day is not the same event (the ruling, then the appeal; the shooting, then the victim being named days later), and neither are two different subjects raised in one speech or interview. Two match reports of one game are the same; two games are not. Never put an "earlier" id here. When in doubt, leave it out: a wrong join deletes a real story from the magazine.

"line": one sentence, 12 to 30 words, plain and calm, saying what happened, written from what the outlets reported between them. Only write one when at least two outlets' words are given for the story (its own plus "also", or entries you joined in "same"); otherwise return "". Feed summaries are sometimes junk - a dateline alone, a photo caption, the headline again, text about something else entirely; ignore those, and an outlet that gave nothing usable does not count toward the two. If all you could do is say the headline again in other words, return "". State only what the given text states. Prefer the facts several outlets agree on; where they differ on a figure, leave the figure out. No opinion, no adjectives the outlets did not earn, no question, no quotation marks, no "reportedly" stacked on an allegation the outlets attribute - keep the attribution instead ("prosecutors say"). Do not repeat the headline. Present tense or simple past, whichever reads naturally. US spelling.

"fmt": what kind of piece the headline and summary show it to be, one of: news, analysis, interview, explainer, feature, profile, review, obituary, opinion, pictures, live. Use "news" when unsure.

"tags": up to three topic tags of one to four words each, the sort a reader would use to find more on the subject ("Ukraine war", "Interest rates", "Formula 1"). Names and places are good tags. No tag that only repeats the section.

"past" and "sofar": only for a story that is a NEW DEVELOPMENT in something "earlier" already reported. An earlier entry that is simply the same event as today's story (the magazine prints twice a day, so the last issue often carries it) is not a reason: leave both empty. "past" lists the ids of those earlier entries; "sofar" is up to three short lines (each one sentence, 6 to 20 words, oldest first) saying what the magazine printed before, using only those earlier entries. Name a day only when the earlier entry's own headline or line names it; never work a day out yourself. Most stories have neither: return empty lists.

Return every story id exactly once, in the order given.`;
const SCHEMA={type:'object',additionalProperties:false,required:['stories'],properties:{stories:{type:'array',items:{type:'object',additionalProperties:false,
 required:['id','same','line','fmt','tags','past','sofar'],properties:{id:{type:'string'},same:{type:'array',items:{type:'string'}},line:{type:'string'},
  fmt:{type:'string',enum:FMT},tags:{type:'array',items:{type:'string'}},past:{type:'array',items:{type:'string'}},sofar:{type:'array',items:{type:'string'}}}}}}};
/* per million tokens, in and out; only used to print what the call cost */
const PRICE={'claude-opus-5-5':[4,20],'claude-sonnet-5-5':[2,10],'claude-haiku-5-5':[.1,.5]};

async function ask(payload){
 if(!process.env.ANTHROPIC_API_KEY){console.log('desk: no Claude key in this build (ANTHROPIC_API_KEY), so nothing is changed.');return null}
 let Anthropic;
 try{const m=require(require('child_process').execSync('npm root -g').toString().trim()+'/@anthropic-ai/sdk');Anthropic=m.default||m.Anthropic||m}
 catch(e){console.log('desk: the Claude library is not installed (npm install -g @anthropic-ai/sdk), so nothing is changed.');return null}
 const client=new Anthropic({maxRetries:3});
 /* a refusal by a safety filter is re-run on the model Anthropic recommends for it; Haiku has no such route */
 const fb=/haiku/.test(MODEL)?{}:{betas:['server-side-fallback-2026-07-01'],fallbacks:'default'};
 try{
  const msg=await client.beta.messages.stream({model:MODEL,max_tokens:64000,...fb,system:SYSTEM,
   output_config:{effort:'medium',format:{type:'json_schema',schema:SCHEMA}},
   messages:[{role:'user',content:JSON.stringify(payload)}]}).finalMessage();
  const u=msg.usage||{},p=PRICE[MODEL];
  console.log('desk: '+(msg.model||MODEL)+' read '+(u.input_tokens||0)+' tokens and wrote '+(u.output_tokens||0)
   +(p?' (about $'+(((u.input_tokens||0)*p[0]+(u.output_tokens||0)*p[1])/1e6).toFixed(2)+')':'')+'.');
  if(msg.stop_reason==='refusal'){console.log('desk: Claude declined the request'+(msg.stop_details&&msg.stop_details.category?' ('+msg.stop_details.category+')':'')+', so nothing is changed.');return null}
  if(msg.stop_reason==='max_tokens'){console.log('desk: the reply was cut off before it finished, so nothing is changed.');return null}
  const text=msg.content.filter(b=>b.type==='text').map(b=>b.text).join('');
  try{return JSON.parse(text)}catch(e){console.log('desk: the reply was not the list that was asked for, so nothing is changed.');return null}
 }catch(e){
  const why=e instanceof Anthropic.AuthenticationError?'the Claude key was refused (is the ANTHROPIC_API_KEY secret right?)'
   :e instanceof Anthropic.PermissionDeniedError?'the Claude key may not use '+MODEL
   :e instanceof Anthropic.RateLimitError?'Claude is rate-limiting this key'
   :e instanceof Anthropic.APIConnectionError?'Claude could not be reached'
   :e instanceof Anthropic.APIError?'Claude answered with error '+e.status+': '+String(e.message).slice(0,200)
   :'it failed: '+String(e&&e.message||e).slice(0,200);
  console.log('desk: '+why+', so nothing is changed.');return null}
}

/* ---------- memory: the last week of printed headlines ---------- */
function remember(today){
 let mem=[];try{mem=JSON.parse(fs.readFileSync(MEMORY,'utf8'))}catch(e){}
 if(!Array.isArray(mem))mem=[];
 try{const ed=JSON.parse(fs.readFileSync(LIVE,'utf8')),have=new Set(mem.map(m=>m.l));
  for(const E of ed.editions||[])for(const sec of E.sections||[])for(const st of sec.stories||[])
   if(st.l&&!have.has(st.l)){have.add(st.l);mem.push({d:ed.date,...(st.pd?{pd:st.pd}:{}),t:st.t,o:st.o,l:st.l,...(st.sum?{sum:st.sum}:{})})}
 }catch(e){}
 const cut=new Date(Date.parse(today+'T00:00:00Z')-DAYS*864e5).toISOString().slice(0,10);
 return mem.filter(m=>m.d&&m.d>=cut&&m.d<=today).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
}

/* ---------- the cases with a known answer ---------- */
function selfcheck(){
 const S={S1:{t:'FCC says SpaceX can deploy 7,500 more Starlink satellites',o:'AP',dek:'The Federal Communications Commission approved the request on Friday.',sibs:[{o:'Reuters',t:'US regulator clears SpaceX satellite expansion',d:'The FCC approved 7,500 second-generation Starlink satellites.'}]},
  S2:{t:'SpaceX gets FCC approval for Starlink expansion',o:'Engadget',dek:'',sibs:[]},
  S3:{t:'Bake sale raises record sum for village hall',o:'The Local',dek:'Volunteers sold 400 cakes.',sibs:[]}};
 const P={P1:{t:'Regulators approve thousands of new Starlink satellites',outlets:['BBC News','AP'],n:2},P2:{t:'Rain stops play at Lord’s',outlets:['Sky'],n:2}};
 const M={M1:{d:'2026-12-01',t:'SpaceX asks FCC to allow 7,500 more satellites',o:'AP'}};
 const R=(o)=>gate(S,P,M,{stories:[Object.assign({id:'S1',same:[],line:'',fmt:'news',tags:[],past:[],sofar:[]},o)]});
 const T=[
  ['a good line is kept',()=>R({line:'The FCC approved a SpaceX request to deploy 7,500 more Starlink satellites on Friday.'}).out.S1.sum],
  ['a number nobody reported is refused',()=>!R({line:'The FCC approved a SpaceX request to deploy 9,000 more Starlink satellites on Friday.'}).out.S1.sum],
  ['a name nobody reported is refused',()=>!R({line:'The FCC approved a request from Elon Musk to deploy more Starlink satellites on Friday.'}).out.S1.sum],
  ['two sentences are refused',()=>!R({line:'The FCC approved the SpaceX request on Friday. More Starlink satellites will follow soon after.'}).out.S1.sum],
  ['a quotation is refused',()=>!R({line:'The FCC approved what SpaceX called a “vital” request to deploy more Starlink satellites.'}).out.S1.sum],
  ['one outlet alone gets no line',()=>!gate(S,P,M,{stories:[{id:'S3',same:[],line:'Volunteers in the village sold 400 cakes to raise money for the hall.',fmt:'news',tags:[],past:[],sofar:[]}]}).out.S3.sum],
  ['a real join is taken',()=>{const g=R({same:['S2','P1']});return g.joins.length===1&&g.pools.length===1}],
  ['a join with no word in common is refused',()=>{const g=R({same:['S3','P2']});return !g.joins.length&&!g.pools.length&&g.refused.length===2}],
  ['a join to nothing is refused',()=>!R({same:['S9']}).joins.length],
  ['a joined story lends its outlet',()=>gate(S,P,M,{stories:[{id:'S2',same:['S1'],line:'The FCC approved a SpaceX request to deploy 7,500 more Starlink satellites.',fmt:'news',tags:[],past:[],sofar:[]}]}).out.S2.sumN>=2],
  ['tags are cleaned',()=>{const t=R({tags:['SpaceX','spacex','A tag that runs on far too long to be one','Starlink']}).out.S1.tags;return t.length===2}],
  ['an unknown kind is dropped',()=>!gate(S,P,M,{stories:[{id:'S1',same:[],line:'',fmt:'rumour',tags:['Space'],past:[],sofar:[]}]}).out.S1.fmt],
  ['so far needs an earlier issue',()=>!R({sofar:['SpaceX asked the FCC to allow 7,500 more satellites.']}).out.S1.sofar],
  ['so far from an earlier issue is kept',()=>R({past:['M1'],sofar:['SpaceX asked the FCC to allow 7,500 more satellites.']}).out.S1.sofar.length===1],
  ['so far with a stray number is refused',()=>!R({past:['M1'],sofar:['SpaceX asked the FCC to allow 12,000 more satellites.']}).out.S1.sofar],
 ];
 let bad=0;for(const [name,f] of T){let ok=false;try{ok=!!f()}catch(e){ok=false}if(!ok){bad++;console.log('FAIL '+name)}}
 /* and a join really does make one story of two */
 const cand={editions:[{name:'US Edition',sections:[{name:'Tech',stories:[{t:S.S2.t,o:'Engadget',l:'b',n:1,outlets:['Engadget']},{t:S.S1.t,o:'AP',l:'a',n:2,outlets:['AP','Reuters']}]}]}]};
 const said=applyJoins(cand,new Map([['a','S1'],['b','S2']]),S,P,[['S1','S2']],[['S1','P1']]);
 const st=cand.editions[0].sections[0].stories;
 if(!(st.length===1&&st[0].l==='a'&&st[0].n===4&&st[0].sibs[0].l==='b'&&said.length===2)){bad++;console.log('FAIL joining two stories: '+JSON.stringify(st))}
 console.log(bad?bad+' of '+(T.length+1)+' checks failed':'desk selfcheck ok ('+(T.length+1)+' checks)');
 process.exit(bad?1:0);
}

(async()=>{
 if(process.argv.includes('--selfcheck'))return selfcheck();
 const CAND=arg('--candidates'),OUT=arg('--out');
 if(!CAND||!OUT){console.log('desk: needs --candidates cand.json --out desk.json');process.exit(0)}
 let cand;try{cand=JSON.parse(fs.readFileSync(CAND,'utf8'))}catch(e){console.log('desk: could not read '+CAND+', so nothing is changed.');process.exit(0)}
 const today=(cand.picked||new Date().toISOString()).slice(0,10);
 /* one entry per story, however many editions and sections offer it */
 const S={},idOf=new Map(),secOf={};
 for(const E of cand.editions||[])for(const sec of E.sections||[])for(const st of sec.stories||[]){
  if(!st.l)continue;
  if(!idOf.has(st.l)){const id='S'+(idOf.size+1);idOf.set(st.l,id);S[id]={t:st.t,o:st.o,l:st.l,dek:String(st.dek||'').replace(/\s+/g,' ').trim().slice(0,400),sibs:st.sibs||[],outlets:st.outlets||[st.o]};secOf[id]=new Set()}
  secOf[idOf.get(st.l)].add(sec.name)}
 const taken=new Set();for(const id in S){taken.add(S[id].l);for(const s of S[id].sibs)taken.add(s.l)}
 const P={};let pi=0;for(const g of cand.pool||[])if(g.l&&!taken.has(g.l))P['P'+(++pi)]=g;
 const mem=remember(today),M={};mem.forEach((m,i)=>{if(!taken.has(m.l))M['M'+(i+1)]=m});
 const payload={today,
  stories:Object.keys(S).map(id=>({id,section:[...secOf[id]].join(' / '),t:S[id].t,o:S[id].o,...(S[id].dek?{dek:S[id].dek}:{}),
   ...(S[id].sibs.length?{also:S[id].sibs.map(s=>({o:s.o,t:s.t,...(s.d?{dek:s.d}:{})}))}:{})})),
  pool:Object.keys(P).map(id=>({id,t:P[id].t})),
  earlier:Object.keys(M).map(id=>({id,t:M[id].t,...(M[id].sum?{line:M[id].sum}:{})}))};
 console.log('desk: '+payload.stories.length+' candidates, '+payload.pool.length+' other stories of the day, '+payload.earlier.length+' headlines from the past week.');
 if(arg('--payload'))fs.writeFileSync(arg('--payload'),JSON.stringify({system:SYSTEM,schema:SCHEMA,user:payload},null,1));
 let reply=null;
 if(arg('--reply')){try{reply=JSON.parse(fs.readFileSync(arg('--reply'),'utf8'))}catch(e){console.log('desk: could not read the saved reply.')}}
 else reply=await ask(payload);
 if(!reply)process.exit(0);
 if(arg('--save'))fs.writeFileSync(arg('--save'),JSON.stringify(reply,null,1));
 const g=gate(S,P,M,reply);
 const answered=new Set((reply.stories||[]).map(r=>r&&r.id));
 const missing=Object.keys(S).filter(id=>!answered.has(id)).length;
 const said=applyJoins(cand,idOf,S,P,g.joins,g.pools);
 const byLink={};for(const id in g.out)byLink[S[id].l]=g.out[id];
 /* the line never claims more outlets than the story's own count */
 for(const E of cand.editions||[])for(const sec of E.sections||[])for(const st of sec.stories||[]){const o=byLink[st.l];if(o&&o.sumN&&st.n)o.sumN=Math.max(2,(o.rep||[]).length,Math.min(o.sumN,st.n))}
 const n=k=>Object.values(g.out).filter(o=>o[k]).length;
 console.log('desk: '+n('sum')+' lines written, '+n('sofar')+' with the story so far, '+n('tags')+' tagged, '+said.length+' joins'
  +(missing?', '+missing+' stories got no answer':'')+'; '+g.refused.length+' answers refused by the checker.');
 for(const s of said)console.log('  joined  '+s);
 for(const r of g.refused)console.log('  refused '+r);
 for(const id in g.out)if(g.out[id].sum)console.log('  '+id+' '+S[id].t.slice(0,70)+'\n     -> '+g.out[id].sum+' ('+g.out[id].sumN+' outlets)'+(g.out[id].sofar?'\n     so far: '+g.out[id].sofar.join(' | '):''));
 if(!WRITE){console.log('desk: this was a dry run; --write does it.');return}
 fs.writeFileSync(OUT,JSON.stringify({model:MODEL,at:new Date().toISOString(),byLink},null,1));
 fs.writeFileSync(CAND,JSON.stringify(cand,null,1));
 try{fs.writeFileSync(MEMORY,JSON.stringify(mem,null,1))}catch(e){console.log('desk: could not write the memory file ('+e.message+')')}
})().catch(e=>{console.log('desk: it failed ('+String(e&&e.message||e).slice(0,200)+'), so nothing is changed.');process.exit(0)});
