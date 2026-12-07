/* World Edition, the editing desk's third look: SIX SMALL JUDGMENTS OVER THE FINISHED ISSUE, IN ONE CALL.
 *
 * AI-PLAN.md 2b / 2c (David, 6 Dec 2026: "start on the AI jobs remaining 1-7"). Run after set.js, before the page check.
 * The desk is shown what the issue prints - headlines, outlets, the feed's own summary line, how many newsrooms told
 * each story - and never article text. It answers:
 *
 *   good     "One Good Thing": up to five printed stories that are plainly good news, best first (or none today)
 *   number   "The Number": up to five stories whose HEADLINE carries a figure worth setting large, with that figure
 *   filler   stories that are advertising in disguise, deals posts or "10 best" lists
 *   order    within a section, the order of the stories AFTER its lead, for rhythm (heavy ones spaced, end lighter)
 *   breaks   for the cover and each section lead: where its headline may break, so no word is stranded and no name split
 *   moods    one mood per section from a fixed set (the page will take its accent and headline weight from it)
 *
 * IT MAY ONLY CHOOSE, MARK AND ORDER. It never writes a word a reader sees, never adds a story and never removes one.
 * Every answer goes through gate() - a plain script - and an answer that fails is dropped on its own:
 *   - an id that is not in the issue is refused;
 *   - a good-news pick whose headline has a death, an attack or a disaster in it is refused;
 *   - a figure must be in that story's headline, character for character, and have a digit in it;
 *   - filler can never be a section's lead, and if more than a fifth of the issue is called filler none of it is believed;
 *   - an order must name only that section's own stories; the lead never moves;
 *   - a marked headline, with the marks taken out, must BE the headline;
 *   - a mood must be one of the set.
 *
 * WHAT IT WRITES (with --write), into the issue file:
 *   desk3:{good:[{l,t}],num:[{l,t,n}],filler:[{l,t}]}   the phone's Daily uses these when it holds that story; its keyword pick stays as the fallback
 *   story.br     the lead's headline with "|" where a line may break        section.mood   calm | urgent | celebratory | somber | plain
 *   and the stories after each section's lead are put in the desk's order (filler goes last).
 *
 * IF ANYTHING GOES WRONG, NOTHING CHANGES: no key, a refusal, a cut-off or unreadable reply - exits 0 having written nothing.
 *
 *   node scripts/edition/extras.js [--edition file]              # say what it would do
 *   node scripts/edition/extras.js --write                        # do it
 *   --reply r.json   use a saved reply instead of calling Claude     --payload p.json   write out exactly what Claude is sent
 *   --selfcheck      run the checker over cases with a known answer
 */
const fs=require('fs'),ED=require('./twin');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const WRITE=process.argv.includes('--write'),MODEL=process.env.DESK_MODEL||'claude-sonnet-5-5';
const EDITION=arg('--edition')||ED.live();
const PRICE={'claude-opus-5-5':[4,20],'claude-sonnet-5-5':[2,10],'claude-haiku-5-5':[.1,.5]};
const MOODS=['calm','urgent','celebratory','somber','plain'];
const GRIM=/\b(dead|dies?|died|death|deaths|kill(s|ed|ing)?|murder\w*|shot|shooting|stabb\w+|attack\w*|bomb\w*|war|crash\w*|disaster|earthquake|flood\w*|wildfire|abus\w+|rape\w*|suicide|massacre|hostage\w*|cancer|collapse[sd]?|famine|genocide)\b/i;
const one=x=>String(x||'').replace(/\s+/g,' ').trim();

/* the issue as the desk sees it: every printed story once, grouped by section name (the two editions share most stories) */
function lay(f){const S=new Map(),secs=new Map();
 for(const e of f.editions||[])for(const s of e.sections||[])(s.stories||[]).forEach((st,i)=>{
  let x=S.get(st.l);if(!x){x={id:'S'+(S.size+1),l:st.l,t:one(st.t),lead:false};S.set(st.l,x)}
  if(i===0)x.lead=true;
  const sec=secs.get(s.name)||secs.set(s.name,[]).get(s.name);
  if(!sec.some(y=>y.id===x.id))sec.push({id:x.id,headline:x.t,outlet:st.o||'',newsrooms:st.n||1,kind:st.fmt||'',summary:one(st.sum||st.dek).slice(0,240),lead:i===0})});
 const cover=new Set((f.editions||[]).map(e=>{const s=(e.sections||[])[0];return s&&s.stories&&s.stories[0]&&s.stories[0].l}).filter(Boolean));
 return{S,secs,cover}}

/* the checker. reply -> what may be written, and what was refused and why */
function gate(L,reply){const byId=new Map([...L.S.values()].map(x=>[x.id,x])),refused=[],r=reply||{};
 const known=(id,what)=>byId.has(id)||(refused.push(what+': '+id+' is not a story in this issue'),false);
 const good=[];for(const id of (r.good||[]).slice(0,5)){if(!known(id,'good'))continue;const x=byId.get(id);
  if(GRIM.test(x.t)){refused.push('good: "'+x.t.slice(0,60)+'" has grim news in its headline');continue}if(!good.includes(x.l))good.push(x.l)}
 const num=[];for(const a of (r.number||[]).slice(0,5)){if(!a||!known(a.id,'number'))continue;const x=byId.get(a.id),n=one(a.figure);
  const at=x.t.indexOf(n),whole=at>=0&&!/[\w$.,%]/.test(x.t[at-1]||' ')&&!/^(\w|[.,]\d|%|\s*(thousand|million|billion|trillion|percent|per cent)\b)/i.test(x.t.slice(at+n.length));/* '$25' out of '$25M' is not the figure */
  if(!/\d/.test(n)||n.length>24||!whole){refused.push('number: "'+n+'" is not in the headline "'+x.t.slice(0,60)+'"');continue}if(!num.some(y=>y.l===x.l))num.push({l:x.l,n})}
 let filler=[];for(const id of r.filler||[]){if(!known(id,'filler'))continue;const x=byId.get(id);
  if(x.lead){refused.push('filler: "'+x.t.slice(0,60)+'" leads a section, so it stays');continue}if(!filler.includes(x.l))filler.push(x.l)}
 if(filler.length>byId.size/5){refused.push('filler: '+filler.length+' of '+byId.size+' stories is too many to believe; none are marked');filler=[]}
 const order={};for(const o of r.order||[]){const sec=o&&L.secs.get(o.section);if(!sec){refused.push('order: no section called '+(o&&o.section));continue}
  const mine=new Set(sec.filter(y=>!y.lead).map(y=>y.id)),ids=[...new Set(o.ids||[])];
  if(!ids.every(id=>mine.has(id))){refused.push('order: '+o.section+' names a story that is not one of its own (or its lead)');continue}
  order[o.section]=ids.map(id=>byId.get(id).l)}
 const br={};for(const b of r.breaks||[]){if(!b||!known(b.id,'breaks'))continue;const x=byId.get(b.id),m=one(b.marked);
  if(!x.lead){refused.push('breaks: "'+x.t.slice(0,50)+'" is not a lead');continue}
  if(one(m.replace(/\|/g,' '))!==x.t||!m.includes('|')||/^\||\|$/.test(m)){refused.push('breaks: the marked headline is not the headline ("'+x.t.slice(0,50)+'")');continue}
  br[x.l]=m.replace(/\s*\|\s*/g,' | ')}
 const mood={};for(const m of r.moods||[]){if(!m||!L.secs.has(m.section)){refused.push('mood: no section called '+(m&&m.section));continue}
  if(!MOODS.includes(m.mood)){refused.push('mood: "'+m.mood+'" is not one of the set');continue}mood[m.section]=m.mood}
 return{good,num,filler,order,br,mood,refused}}

/* write what passed into the issue. Order: the lead stays; then the desk's order; then anything it did not name, as it was; filler last */
function apply(f,g){const fill=new Set(g.filler);let moved=0;
 for(const e of f.editions||[])for(const s of e.sections||[]){const st=s.stories||[];if(g.mood[s.name])s.mood=g.mood[s.name];
  for(const x of st){if(g.br[x.l])x.br=g.br[x.l]}
  if(st.length>2){const rank=new Map((g.order[s.name]||[]).map((l,i)=>[l,i])),rest=st.slice(1),was=rest.map(x=>x.l).join();
   const key=(x,i)=>(fill.has(x.l)?1e6:0)+(rank.has(x.l)?rank.get(x.l):1e3+i);
   const next=rest.map((x,i)=>[key(x,i),x]).sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
   if(next.map(x=>x.l).join()!==was){moved++;s.stories=[st[0],...next]}}}
 const T=new Map();for(const e of f.editions||[])for(const sc of e.sections||[])for(const x of sc.stories||[])T.set(x.l,x.t);
 /* each with its headline, so the phone can match a story it holds under a slightly different address */
 f.desk3={good:g.good.map(l=>({l,t:T.get(l)})),num:g.num.map(x=>({l:x.l,t:T.get(x.l),n:x.n})),filler:g.filler.map(l=>({l,t:T.get(l)}))};
 if(moved&&Array.isArray(f.method)&&!f.method.some(m=>/reading order/.test(m)))f.method.push('Within a section, the reading order of the stories after the first was arranged by an editing model, for rhythm. It added no story and removed none.');
 return moved}

const SYSTEM=`You are the finishing desk of a daily news magazine. You are given the finished issue: its sections, and for each story an id, the publisher's headline, the outlet, how many newsrooms reported it, the kind of piece, and a one-line summary. You see no article text and must not use outside knowledge of these stories. Make six small judgments. Every one is a choice, a mark or an order - you write nothing a reader will see.

"good": up to five ids of stories that are plainly GOOD NEWS for ordinary readers - a rescue, a cure, a recovery, a kindness, a real achievement - best first. Not "less bad" news, not a company's results, not a sports score, not a celebrity item, nothing with a death, an attack or a disaster in it. If nothing in the issue qualifies, give an empty list; an empty list is a fine answer.
"number": up to five stories whose HEADLINE contains a figure a reader would stop at (a sum of money, a percentage, a count, a record), best first. "figure" must be copied from the headline exactly, character for character, as short as carries the meaning ("$2.4 billion", "40%", "1,200"). Not a date, an age, a score or a model number. Empty is a fine answer.
"filler": ids of stories that are not journalism: advertorial or sponsored posts, shopping deals and discount round-ups, "10 best" product lists, gift guides, horoscopes, quizzes, a site promoting its own contest or newsletter. Be sparing; real reporting about a product or a sale is not filler. Never a section's lead.
"order": for each section with three or more stories, the ids of the stories AFTER its lead (those with lead:false) in the order they should be read: do not put two heavy stories back to back when a lighter one can sit between, and end the section on its lightest or most hopeful story. Use only that section's own ids. The lead is not yours to move.
"breaks": for each story with lead:true whose headline has seven words or more, the headline again with a "|" wherever a line could end well: after a complete phrase, never between a first name and surname, never inside a title or a place name, never leaving a single short word alone after the last mark. Change NOTHING else - every character of the headline stays, in order. Two to four marks.
"moods": for every section, one of: calm, urgent, celebratory, somber, plain - the mood of that section's news TODAY. "plain" when no mood stands out. Most sections on most days are plain or calm; urgent and somber are for days that earn them.`;
const SCHEMA={type:'object',additionalProperties:false,required:['good','number','filler','order','breaks','moods'],properties:{
 good:{type:'array',items:{type:'string'}},
 number:{type:'array',items:{type:'object',additionalProperties:false,required:['id','figure'],properties:{id:{type:'string'},figure:{type:'string'}}}},
 filler:{type:'array',items:{type:'string'}},
 order:{type:'array',items:{type:'object',additionalProperties:false,required:['section','ids'],properties:{section:{type:'string'},ids:{type:'array',items:{type:'string'}}}}},
 breaks:{type:'array',items:{type:'object',additionalProperties:false,required:['id','marked'],properties:{id:{type:'string'},marked:{type:'string'}}}},
 moods:{type:'array',items:{type:'object',additionalProperties:false,required:['section','mood'],properties:{section:{type:'string'},mood:{type:'string',enum:MOODS}}}}}};

async function ask(payload){
 if(!process.env.ANTHROPIC_API_KEY){console.log('extras: no Claude key in this build (ANTHROPIC_API_KEY), so nothing is changed.');return null}
 let Anthropic;try{const m=require(require('child_process').execSync('npm root -g').toString().trim()+'/@anthropic-ai/sdk');Anthropic=m.default||m.Anthropic||m}
 catch(e){console.log('extras: the Claude library is not installed, so nothing is changed.');return null}
 try{
  const fb=/haiku/.test(MODEL)?{}:{betas:['server-side-fallback-2026-07-01'],fallbacks:'default'};
  const msg=await new Anthropic({maxRetries:3}).beta.messages.stream({model:MODEL,max_tokens:16000,...fb,system:SYSTEM,
   output_config:{effort:'medium',format:{type:'json_schema',schema:SCHEMA}},messages:[{role:'user',content:JSON.stringify(payload)}]}).finalMessage();
  const u=msg.usage||{},p=PRICE[MODEL];
  console.log('extras: '+(msg.model||MODEL)+' read '+(u.input_tokens||0)+' tokens and wrote '+(u.output_tokens||0)+(p?' (about $'+(((u.input_tokens||0)*p[0]+(u.output_tokens||0)*p[1])/1e6).toFixed(2)+')':'')+'.');
  if(msg.stop_reason==='refusal'||msg.stop_reason==='max_tokens'){console.log('extras: the reply was '+(msg.stop_reason==='refusal'?'declined':'cut off')+', so nothing is changed.');return null}
  return JSON.parse(msg.content.filter(b=>b.type==='text').map(b=>b.text).join(''));
 }catch(e){console.log('extras: it failed ('+String(e&&e.message||e).slice(0,160)+'), so nothing is changed.');return null}
}

function selfcheck(){
 const f=()=>({method:[],editions:[{sections:[
  {name:'Home',stories:[{t:'Senate passes the budget after a marathon vote that ran past midnight',l:'a',o:'A'},{t:'Storm kills four as floods spread',l:'b',o:'B'},{t:'Volunteers rebuild a burned library, raising $2.4 million',l:'c',o:'C'},{t:'The 10 best air fryers to buy this week',l:'d',o:'D'}]},
  {name:'Science',stories:[{t:'A new telescope opens',l:'e',o:'E'},{t:'Trial drug cuts relapse by 40%',l:'g',o:'G'}]}]}]});
 const R=r=>gate(lay(f()),r);let bad=0;
 const T=[
  ['a good pick is taken',()=>R({good:['S3']}).good.join()==='c'],
  ['a grim headline is never good news',()=>{const g=R({good:['S2']});return !g.good.length&&g.refused.length===1}],
  ['an unknown id is refused',()=>{const g=R({good:['S99']});return !g.good.length&&g.refused.length===1}],
  ['a figure in the headline is taken',()=>R({number:[{id:'S3',figure:'$2.4 million'}]}).num[0].n==='$2.4 million'],
  ['a figure that is not in the headline is refused',()=>!R({number:[{id:'S3',figure:'$3 million'}]}).num.length],
  ['half a figure is refused',()=>!R({number:[{id:'S3',figure:'$2.4'}]}).num.length&&!R({number:[{id:'S7',figure:'40'}]}).num.length&&R({number:[{id:'S6',figure:'40%'}]}).num.length===1],
  ['a figure with no digit is refused',()=>!R({number:[{id:'S3',figure:'million'}]}).num.length],
  ['filler is marked',()=>R({filler:['S4']}).filler.join()==='d'],
  ['a lead is never filler',()=>!R({filler:['S1']}).filler.length],
  ['too much filler is not believed',()=>!R({filler:['S2','S3','S4']}).filler.length],
  ['an order of the section\'s own stories is taken',()=>R({order:[{section:'Home',ids:['S3','S2','S4']}]}).order.Home.join()==='c,b,d'],
  ['an order that moves the lead is refused',()=>!R({order:[{section:'Home',ids:['S1','S2']}]}).order.Home],
  ['an order naming another section\'s story is refused',()=>!R({order:[{section:'Home',ids:['S6']}]}).order.Home],
  ['honest break marks are taken',()=>R({breaks:[{id:'S1',marked:'Senate passes the budget | after a marathon vote | that ran past midnight'}]}).br.a.includes(' | ')],
  ['marks that change a word are refused',()=>!R({breaks:[{id:'S1',marked:'Senate passes budget | after a marathon vote that ran past midnight'}]}).br.a],
  ['marks on a story that is not a lead are refused',()=>!R({breaks:[{id:'S2',marked:'Storm kills four | as floods spread'}]}).br.b],
  ['a mood from the set is taken',()=>R({moods:[{section:'Home',mood:'somber'}]}).mood.Home==='somber'],
  ['a mood outside the set is refused',()=>!R({moods:[{section:'Home',mood:'angry'}]}).mood.Home],
  ['applying: lead stays, order is used, filler goes last',()=>{const x=f(),g=gate(lay(x),{filler:['S4'],order:[{section:'Home',ids:['S4','S3','S2']}],moods:[{section:'Home',mood:'calm'}]});apply(x,g);const s=x.editions[0].sections[0];return s.stories.map(y=>y.l).join()==='a,c,b,d'&&s.mood==='calm'&&x.desk3.filler[0].l==='d'&&x.method.length===1}],
  ['applying nothing changes nothing but the empty lists',()=>{const x=f(),was=JSON.stringify(x.editions);apply(x,gate(lay(x),{}));return JSON.stringify(x.editions)===was&&!x.method.length}]];
 for(const [n,t] of T){let ok=false;try{ok=!!t()}catch(e){}if(!ok){bad++;console.log('FAIL '+n)}}
 console.log(bad?'extras selfcheck: '+bad+' failed':'extras selfcheck: all '+T.length+' passed');process.exit(bad?1:0)}

if(process.argv.includes('--selfcheck'))selfcheck();
else(async()=>{try{
 const f=JSON.parse(fs.readFileSync(EDITION,'utf8')),L=lay(f);
 if(L.S.size<6){console.log('extras: only '+L.S.size+' stories in this issue; nothing to do.');return}
 const payload={sections:[...L.secs].map(([name,stories])=>({name,stories}))};
 if(arg('--payload'))fs.writeFileSync(arg('--payload'),JSON.stringify(payload,null,1));
 const reply=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask(payload);
 if(!reply)return;
 const g=gate(L,reply),T=l=>'"'+((L.S.get(l)||{}).t||'').slice(0,70)+'"';
 console.log('extras: One Good Thing: '+(g.good.length?g.good.map(T).join('; '):'none today'));
 console.log('extras: The Number: '+(g.num.length?g.num.map(x=>x.n+' in '+T(x.l)).join('; '):'none today'));
 console.log('extras: filler: '+(g.filler.length?g.filler.map(T).join('; '):'none'));
 console.log('extras: '+Object.keys(g.order).length+' sections given a reading order, '+Object.keys(g.br).length+' lead headlines given break marks, moods: '+(Object.entries(g.mood).map(([k,v])=>k+' '+v).join(', ')||'none'));
 for(const x of g.refused)console.log('  refused - '+x);
 if(!WRITE){console.log('(nothing written - add --write)');return}
 const moved=apply(f,g);ED.write(EDITION,f);/* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */
 console.log('extras: written; '+moved+' sections changed their reading order.');
}catch(e){console.log('extras: '+String(e&&e.message||e).slice(0,200)+' - nothing is changed.')}})();
