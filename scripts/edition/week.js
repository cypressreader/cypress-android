/* THE WEEK IN REVIEW (David, 7 Dec 2026: "Start on smart cropping, week in review").
 *
 * The World Edition forgets: each issue is today's news, and a reader who missed three days has no way to catch up. But the
 * desk keeps a list of every story it has printed (.github/edition/memory.json: date, headline, outlet, address - nothing else).
 * Once an issue, this asks which of the LAST SEVEN DAYS' printed stories a reader should not have missed:
 *
 *   given    the week's printed stories, each with a number, its date, headline and outlet
 *   asked    for up to ten numbers, most important first, and for which of them are the SAME running story (a thread)
 *   checked  by a plain script: a number that is not on the list is dropped, a story is used once, at most ten, at most
 *            three from one thread and three from one outlet, at least five or nothing is written
 *   written  into the issue as `week`: {from, to, stories:[{d,t,o,l,th}]} - headlines the desk already printed, in the outlets'
 *            own words. NOT ONE WORD here is written by the model; it only chooses and groups.
 *
 * One call an issue, about a cent. With no key, or on any failure, the issue keeps whatever `week` it had (or none) and the
 * edition goes out as before. The app draws `week` when it is there (WORLD-EDITION-FORMAT.md).
 *
 *   node scripts/edition/week.js [--edition file] [--memory file] [--write] [--reply file] [--payload] [--selfcheck]
 */
const fs=require('fs'),path=require('path'),ED=require('./twin'),{ask,spent}=require('../ai/ask.js');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null},WRITE=process.argv.includes('--write');
const SYSTEM=`You are the weekend editor of a general news magazine. You are given every story the magazine printed in the last seven days: a number, the date, the headline and the outlet.
Choose up to ten that a reader who was away all week should not have missed, most important first. Prefer what will still matter next week (decisions, results, turning points, discoveries) over what was merely loud for a day. Cover different subjects and parts of the world; include something that is not politics or conflict if the week had it.
Several entries are often the same running story on different days: give those the same "thread" number (1, 2, 3...) and choose at most the two or three that tell it best, the latest development first. A story on its own gets thread 0.
Answer only with numbers from the list.`;
const SCHEMA={type:'object',additionalProperties:false,required:['picks'],properties:{picks:{type:'array',items:{type:'object',additionalProperties:false,required:['n','thread'],properties:{n:{type:'integer'},thread:{type:'integer'}}}}}};
const weekOf=(mem,today)=>{const lim=new Date(new Date(today+'T12:00:00Z')-7*864e5).toISOString().slice(0,10);const seen=new Set();
 return mem.filter(m=>m&&m.d&&m.d>lim&&m.d<=today&&m.t&&m.l&&/^https?:\/\//.test(m.l)&&!seen.has(m.l)&&seen.add(m.l))};
function gate(r,list){const out=[],used=new Set(),th={},by={};
 for(const p of (r&&r.picks)||[]){const m=list[p&&p.n];if(!m||!Number.isInteger(p.n)||used.has(p.n))continue;const t=Number.isInteger(p.thread)&&p.thread>0&&p.thread<50?p.thread:0;
  if(t&&(th[t]=(th[t]||0)+1)>3)continue;if((by[m.o]=(by[m.o]||0)+1)>3)continue;used.add(p.n);out.push({d:m.d,...(m.pd?{pd:m.pd}:{}),t:String(m.t).replace(/^(?:[\p{Extended_Pictographic}\u25A0-\u25FF\u2022\uFE0F]+\s*)+/u,''),o:m.o||'',l:m.l,...(t?{th:t}:{})});if(out.length>=10)break}
 return out.length>=5?out:null}
(async()=>{
 if(process.argv.includes('--selfcheck')){let bad=0;const t=(n,g,w)=>{if(JSON.stringify(g)!==JSON.stringify(w)){bad++;console.log('FAIL '+n+': '+JSON.stringify(g)+' not '+JSON.stringify(w))}};
  const L=Array.from({length:20},(_,i)=>({d:'2026-12-0'+(1+i%6),t:'Story '+i,o:'Outlet '+(i%7),l:'https://x.example/'+i}));
  const P=a=>({picks:a.map(x=>Array.isArray(x)?{n:x[0],thread:x[1]}:{n:x,thread:0})});
  t('five good picks are kept, in order',gate(P([3,1,4,0,5]),L).map(x=>x.t),['Story 3','Story 1','Story 4','Story 0','Story 5']);
  t('fewer than five is nothing',gate(P([3,1,4,0]),L),null);
  t('a number off the list is dropped',gate(P([3,1,4,0,5,99,-1]),L).length,5);
  t('a story is used once',gate(P([3,3,1,4,0,5]),L).length,5);
  t('at most ten',gate(P([0,1,2,3,4,5,6,8,9,10,11,12,13]),L).length,10);
  t('at most three from one thread',gate(P([[0,1],[1,1],[2,1],[3,1],[4,0],[5,0],[6,0]]),L).map(x=>x.t),['Story 0','Story 1','Story 2','Story 4','Story 5','Story 6']);
  t('at most three from one outlet',gate(P([0,7,14,1,2,3,4].concat([])),Object.assign([],L,{})).filter(x=>x.o==='Outlet 0').length,3);
  t('a thread number is kept, a silly one is not',gate(P([[0,2],[1,0],[2,777],[3,0],[4,0]]),L).map(x=>x.th||0),[2,0,0,0,0]);
  t('a broken reply is nothing',gate(null,L),null);
  t('the week is seven days, each address once',weekOf([{d:'2026-11-29',t:'old',l:'https://a/1'},{d:'2026-11-30',t:'in',l:'https://a/2'},{d:'2026-12-06',t:'in',l:'https://a/3'},{d:'2026-12-06',t:'twice',l:'https://a/3'},{d:'2026-12-07',t:'tomorrow',l:'https://a/4'}],'2026-12-06').map(x=>x.t),['in','in']);
  console.log(bad?'week selfcheck: '+bad+' failed':'week selfcheck: all passed');process.exit(bad?1:0)}
 const EDITION=arg('--edition')||ED.live(),MEM=arg('--memory')||path.resolve(__dirname,'../../.github/edition/memory.json');
 let f,mem;try{f=JSON.parse(fs.readFileSync(EDITION,'utf8'));mem=JSON.parse(fs.readFileSync(MEM,'utf8'))}catch(e){console.log('week: could not read the issue or the memory ('+String(e.message).slice(0,100)+'), so nothing is changed.');return}
 const today=f.date||new Date().toISOString().slice(0,10),list=weekOf(Array.isArray(mem)?mem:[],today);
 if(list.length<20){console.log('week: only '+list.length+' stories printed in the last seven days, too few to review; nothing is changed.');return}
 const payload={week_ending:today,stories:list.map((m,i)=>({n:i,date:m.d,headline:m.t,outlet:m.o||''}))};
 if(process.argv.includes('--payload')){console.log(JSON.stringify(payload,null,1));return}
 const r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('week',SYSTEM,SCHEMA,payload,{model:process.env.DESK_MODEL});if(!r)return;
 const picks=gate(r,list);if(!picks){console.log('week: the answer did not give five usable stories, so nothing is changed.');return}
 const days=picks.map(p=>p.d).sort();
 console.log('week: '+picks.length+' of '+list.length+' printed stories chosen, '+new Set(picks.map(p=>p.th).filter(Boolean)).size+' running stories'+(spent.dollars?' (about $'+spent.dollars.toFixed(2)+')':'')+'.');
 for(const p of picks)console.log('  '+p.d.slice(5)+'  '+p.t.slice(0,90)+'  ('+p.o+')'+(p.th?'  [thread '+p.th+']':''));
 if(!WRITE){console.log('week: not written (no --write).');return}
 f.week={from:days[0],to:today,stories:picks};ED.write(EDITION,f);
})();
