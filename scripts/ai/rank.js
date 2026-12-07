/* THE SCOUT'S LIST, PUT IN ORDER (David, 7 Dec 2026: the scout finds sites; a model can say which are worth a look first).
 *
 * The weekly site scout (report.json) lists sites the app does not offer yet and has checked that the app can follow and read.
 * Its checks say "can", not "should": a shopping-deal site and a newsroom look alike. This puts the list in a sensible order.
 *
 *   given    the scout's "good" list from --json: name, host, topics, times and weeks seen, the reading result - never a story
 *   asked    to order them best-first as additions to a general-interest, magazine-style reader (original reporting, a clear
 *            subject, readable full stories first; aggregators, press-release mills, local TV copies, deal sites last), with one
 *            plain sentence each saying why
 *   checked  by a plain script: an unknown or repeated number is dropped; a sentence that is not 8 to 110 characters, has a digit
 *            or a web address is blanked; any site the model left out is added at the end - nothing is ever lost
 *   written  as a numbered section appended to --md (the scout's page). The scout's own checks are unchanged and NOTHING IS ADDED
 *            TO THE APP: sites go in only through a normal change and David's `build`.
 * A few cents a week.
 *
 *   node scripts/ai/rank.js --json report.json --md README.md [--reply r.json] [--selfcheck]
 */
const fs=require('fs'),{ask,spent}=require('./ask.js');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const SYSTEM=`You help choose which new sites a general-interest, magazine-style reader app should add to its catalog. You are given sites a scout found and checked: "n" is a number to answer with, "seen" is how many times the day's news lists named it, "weeks" how many weeks, "read" the result of reading one story from it.
ORDER them best first. Prefer original reporting, a clear subject and full stories that read well. Rank down aggregators, press-release mills, local TV stations that repeat the wire, and shopping or deal sites. Mark keep false for a site you would skip altogether.
For each, "why" is one plain sentence of at most 110 characters, with no digits and no web addresses. Use every number once.`;
const SCHEMA={type:'object',additionalProperties:false,required:['order'],properties:{order:{type:'array',items:{type:'object',additionalProperties:false,required:['n','why','keep'],properties:{n:{type:'integer'},why:{type:'string'},keep:{type:'boolean'}}}}}};
function gate(r,good){const seen=new Set(),out=[];
 for(const o of (r&&r.order)||[]){const g=good[o&&o.n];if(!g||seen.has(o.n))continue;seen.add(o.n);
  let w=String(o.why||'').replace(/\s+/g,' ').trim();if(w.length<8||w.length>110||/\d|https?:|www\.|\.(com|org|net)\b/i.test(w))w='';
  out.push({name:g.name,host:g.host,why:w,keep:o.keep!==false})}
 good.forEach((g,i)=>{if(!seen.has(i))out.push({name:g.name,host:g.host,why:'',keep:true})});return out}
if(process.argv.includes('--selfcheck')){let bad=0;const G=[0,1,2,3].map(i=>({name:'S'+i,host:'s'+i+'.test'})),W='Original local reporting with clear stories';
 const t=(n,got,want)=>{if(JSON.stringify(got)!==JSON.stringify(want)){bad++;console.log('FAIL '+n+': '+JSON.stringify(got)+' not '+JSON.stringify(want))}};
 const o=gate({order:[{n:2,why:W,keep:true},{n:0,why:W,keep:false}]},G);
 t('order is the model\'s',o.map(x=>x.name),['S2','S0','S1','S3']);
 t('left-out sites are appended, kept, no why',[o[2].why,o[2].keep,o[3].keep],['',true,true]);
 t('keep false is carried',o[1].keep,false);
 t('bad and repeated numbers dropped',gate({order:[{n:9,why:W,keep:true},{n:-1,why:W,keep:true},{n:1,why:W,keep:true},{n:1,why:W,keep:false}]},G).map(x=>x.name),['S1','S0','S2','S3']);
 t('a digit blanks the why',gate({order:[{n:0,why:'Has 3 good stories every week',keep:true}]},G)[0].why,'');
 t('a web address blanks the why',gate({order:[{n:0,why:'Read it at www.example.com instead',keep:true}]},G)[0].why,'');
 t('too short or too long blanks the why',[gate({order:[{n:0,why:'Good',keep:true}]},G)[0].why,gate({order:[{n:0,why:'x'.repeat(111),keep:true}]},G)[0].why],['','']);
 t('a broken reply loses nothing',gate(null,G).length,4);
 console.log(bad?'FAIL rank selfcheck: '+bad+' failed':'rank selfcheck: all passed');process.exit(bad?1:0)}
(async()=>{
 let good=[];try{good=JSON.parse(fs.readFileSync(arg('--json'),'utf8')).good||[]}catch(e){}
 if(good.length<2){console.log('rank: the scout found '+good.length+' site(s) this week; nothing to put in order.');return}
 const r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('rank',SYSTEM,SCHEMA,{sites:good.map((g,n)=>({n,name:g.name,host:g.host,topics:g.topics,seen:g.n,weeks:g.weeks,read:g.read}))});if(!r)return;
 const list=gate(r,good),skip=list.filter(x=>!x.keep).length;
 if(arg('--md'))fs.appendFileSync(arg('--md'),'\n## The scout\'s list, ranked\n\nA model put the sites the scout found in order, best first, for a general-interest magazine reader. The scout\'s own checks are unchanged, and nothing is added to the app by this.\n\n'+list.map((x,i)=>(i+1)+'. **'+x.name+'** ('+x.host+')'+(x.why?' - '+x.why:'')+(x.keep?'':' *(would skip)*')).join('\n')+'\n');
 console.log('rank: '+list.length+' sites ranked, '+skip+' marked skip'+(spent.dollars>0?' (about $'+spent.dollars.toFixed(2)+')':''));
})();
