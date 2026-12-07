/* STORY TOOLS (made once per issue, for everybody).
 *
 * A reader of a news story often meets a figure or a word that needs a second of explaining. Once an issue, this asks the
 * model, for every story with enough text to go on, for up to three KEY NUMBERS (a figure from the text and what it is, in
 * a few plain words) and up to three TERMS EXPLAINED (an agency, an acronym, a legal or scientific word, with a general
 * one-line meaning that says nothing about the story's events).
 *
 *   given    each story's number, headline and its summary text (only stories with at least 80 characters of text)
 *   asked    for the figures and terms, in one call
 *   checked  by a plain script: a figure or term must appear word for word in that story; the explanations must be short, one
 *            line, with no digits and no links; no repeats; at most three of each. A story with nothing valid gets nothing.
 *   written  into each story as `tools`: {nums:[{n,what}], terms:[{w,means}]} (an empty list is left out)
 *
 * One call an issue. With no key, or on any failure, one line is printed and nothing is changed.
 *
 *   node scripts/edition/tools.js [--edition file] [--write] [--reply file] [--payload] [--selfcheck]
 */
const fs=require('fs'),ED=require('./twin'),{ask,spent}=require('../ai/ask.js');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null},WRITE=process.argv.includes('--write');
const SYSTEM=`You are a plain-English news editor. For each story you are given a number, a headline and its text.
Pick up to three figures that appear in the text exactly as written, and say in at most 12 plain words what each one is.
Pick up to three words or names a general reader may not know (an agency, a legal or scientific term, an acronym) that appear in the text exactly as written, and explain each in at most 20 plain words using general knowledge only: no opinions, and nothing about the story's events.
Return nothing for a story that has neither.`;
const SCHEMA={type:'object',additionalProperties:false,required:['stories'],properties:{stories:{type:'array',items:{type:'object',additionalProperties:false,required:['n','nums','terms'],properties:{n:{type:'integer'},nums:{type:'array',items:{type:'object',additionalProperties:false,required:['n','what'],properties:{n:{type:'string'},what:{type:'string'}}}},terms:{type:'array',items:{type:'object',additionalProperties:false,required:['w','means'],properties:{w:{type:'string'},means:{type:'string'}}}}}}}}};
const textOf=s=>((s.sum||'')+' '+(s.dek||'')).trim();
const ok1=(x,a,b)=>typeof x==='string'&&x.length>=a&&x.length<=b&&!/[\r\n]/.test(x);
function gate(r,list){const out={};
 for(const e of (r&&r.stories)||[]){const s=list[e&&e.n];if(!s||!Number.isInteger(e.n)||out[e.n])continue;const hay=(s.t+' '+textOf(s)).toLowerCase(),seen=new Set(),nums=[],terms=[];
  for(const x of Array.isArray(e.nums)?e.nums:[]){if(nums.length>=3)break;if(!x||!ok1(x.n,1,24)||!/\d/.test(x.n)||!hay.includes(x.n.toLowerCase())||!ok1(x.what,3,90)||/\d/.test(x.what)||seen.has(x.n))continue;seen.add(x.n);nums.push({n:x.n,what:x.what})}
  for(const x of Array.isArray(e.terms)?e.terms:[]){if(terms.length>=3)break;if(!x||!ok1(x.w,2,40)||!hay.includes(x.w.toLowerCase())||!ok1(x.means,10,160)||/\d|https?:|www\./i.test(x.means)||seen.has(x.w.toLowerCase()))continue;
   if(x.means.toLowerCase().replace(/[^a-z]/g,'')===x.w.toLowerCase().replace(/[^a-z]/g,''))continue;seen.add(x.w.toLowerCase());terms.push({w:x.w,means:x.means})}
  if(nums.length||terms.length)out[e.n]={...(nums.length?{nums}:{}),...(terms.length?{terms}:{})}}
 return out}
(async()=>{
 if(process.argv.includes('--selfcheck')){let bad=0;const t=(n,g,w)=>{if(JSON.stringify(g)!==JSON.stringify(w)){bad++;console.log('FAIL '+n+': '+JSON.stringify(g)+' not '+JSON.stringify(w))}};
  const L=[{t:'EU fines Acme 2.5 billion euros',sum:'The European Commission fined Acme 2.5 billion euros after an antitrust probe into its ads.',dek:''}];
  const G=(nums,terms)=>gate({stories:[{n:0,nums:nums||[],terms:terms||[]}]},L)[0];
  t('a good number is kept',G([{n:'2.5 billion euros',what:'the size of the fine'}]),{nums:[{n:'2.5 billion euros',what:'the size of the fine'}]});
  t('a number not in the text is dropped',G([{n:'3 billion',what:'the size of the fine'}]),undefined);
  t('a number with no digit is dropped',G([{n:'Acme',what:'the company fined'}]),undefined);
  t('digits in the explanation are dropped',G([{n:'2.5 billion euros',what:'a fine of 2.5 billion'}]),undefined);
  t('a duplicate number is dropped once',G([{n:'2.5 billion euros',what:'the size of the fine'},{n:'2.5 billion euros',what:'the amount again'}]).nums.length,1);
  t('at most three numbers',gate({stories:[{n:0,nums:['2.5','Acme','antitrust','probe','ads'].map(n=>({n:'2.5',what:'some amount'})),terms:[]}]},L)[0].nums.length,1);
  t('a good term is kept, matched in any case',G([],[{w:'antitrust',means:'laws that stop companies from unfairly crushing competition'}]).terms[0].w,'antitrust');
  t('a term not in the text is dropped',G([],[{w:'tariff',means:'a tax charged on goods brought into a country'}]),undefined);
  t('a link in the meaning is dropped',G([],[{w:'antitrust',means:'see https://x.example for what it means'}]),undefined);
  t('a meaning with digits is dropped',G([],[{w:'antitrust',means:'a rule from the 1890 act on competition'}]),undefined);
  t('a meaning that only repeats the term is dropped',G([],[{w:'antitrust',means:'antitrust.....'}]),undefined);
  t('a two-line meaning is dropped',G([],[{w:'antitrust',means:'laws that protect\ncompetition between firms'}]),undefined);
  t('a story off the list is dropped',gate({stories:[{n:5,nums:[{n:'2.5',what:'some amount'}],terms:[]}]},L),{});
  t('a broken reply is nothing',gate(null,L),{});
  console.log(bad?'tools selfcheck: '+bad+' failed':'tools selfcheck: all passed');process.exit(bad?1:0)}
 const EDITION=arg('--edition')||ED.live();let f;try{f=JSON.parse(fs.readFileSync(EDITION,'utf8'))}catch(e){console.log('tools: could not read the issue ('+String(e.message).slice(0,100)+'), so nothing is changed.');return}
 const all=((f.editions&&f.editions[0]&&f.editions[0].sections)||[]).flatMap(s=>s.stories||[]),list=all.filter(s=>s&&s.t&&textOf(s).length>=80);
 if(!list.length){console.log('tools: no story has enough text, so nothing is changed.');return}
 const payload={stories:list.map((s,i)=>({n:i,headline:s.t,text:textOf(s)}))};
 if(process.argv.includes('--payload')){console.log(JSON.stringify(payload,null,1));return}
 let r;try{r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('tools',SYSTEM,SCHEMA,payload,{model:process.env.DESK_MODEL})}catch(e){console.log('tools: the answer could not be used ('+String(e.message).slice(0,100)+'), so nothing is changed.');return}
 if(!r)return;
 const g=gate(r,list);
 list.forEach((s,i)=>{delete s.tools;if(g[i])s.tools=g[i]});
 const A=Object.values(g).reduce((a,x)=>a+(x.nums||[]).length,0),B=Object.values(g).reduce((a,x)=>a+(x.terms||[]).length,0);
 console.log('tools: '+Object.keys(g).length+' of '+list.length+' stories given tools ('+A+' numbers, '+B+' terms)'+(spent.dollars?' (about $'+spent.dollars.toFixed(2)+')':'')+'.');
 if(!WRITE){console.log('tools: not written (no --write).');return}
 ED.write(EDITION,f);
})();
