/* THE SPOKEN BRIEFING (David, 7 Dec 2026: "Spoken briefing in world edition including a Welcome to CyPress Reader comment").
 *
 * "Listen to this edition" reads every story in full - half an hour. This is the two-minute version: once an issue, a model
 * writes how a newsreader would SAY the top stories, from what the issue already prints about them (headline and summary line).
 * These are the only model-written words a reader hears, so the check is strict:
 *
 *   given    each section's lead story: a number, headline, summary, outlet
 *   asked    for eight to ten of them (the editor refuses some stories afterwards, and edit.js then keeps the first seven), most important first, each told in one or two spoken sentences
 *   checked  by a plain script, and a line that fails is dropped: its story is in the issue and used once; 10 to 60 words;
 *            plain characters only; EVERY FIGURE in it is in the story's printed text; EVERY NAME in it (a capitalised word
 *            that does not start a sentence) is in the printed text; fewer than four good lines and nothing is written
 *   written  as issue.brief = [{l, o, say}]. The app says the welcome, "From <outlet>" after each line and the sign-off itself.
 *
 * About 2 cents an issue. On any failure the issue has no briefing and the app shows no button.
 *   node scripts/edition/brief.js [--edition file] [--write] [--reply file] [--payload] [--selfcheck]
 */
const fs=require('fs'),ED=require('./twin'),{ask,spent}=require('../ai/ask.js');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null},WRITE=process.argv.includes('--write');
const SYSTEM=`You write the spoken morning briefing for a news magazine: what a calm radio newsreader would say. You are given the lead story of each section: a number, the headline, the summary line and the outlet.
Choose eight to ten (or all of them when there are fewer), the most important first, ending on something lighter if there is one. Tell each in one or two short spoken sentences (15 to 45 words) that a listener can follow without seeing the page: start with where or who, say what happened, stop.
Use ONLY facts, names and figures that are in that story's headline or summary. Add nothing you know from elsewhere, no opinion, no "reportedly" that is not there. Do not name the outlet (the app says it). Write figures the way they are printed. No quotation marks, no brackets, no abbreviations a voice would stumble on.`;
const SCHEMA={type:'object',additionalProperties:false,required:['lines'],properties:{lines:{type:'array',items:{type:'object',additionalProperties:false,required:['n','say'],properties:{n:{type:'integer'},say:{type:'string'}}}}}};
const leads=f=>{const e=(f.editions||[])[0]||{},out=[];/* each section's opener, then the next story of the news pages */for(const [s,st] of [...(e.sections||[]).map(s=>[s,(s.stories||[])[0]]),...(e.sections||[]).slice(0,6).map(s=>[s,(s.stories||[])[1]])]){if(st&&st.t&&st.l&&String(st.sum||st.dek||'').trim().length>=60)out.push({l:st.l,o:st.o||'',text:[st.t,st.sum||'',st.dek||''].join(' ')})}return out};
const OKW=new Set('i,the,a,an,in,on,at,and,but,he,she,they,it,this,that,there,monday,tuesday,wednesday,thursday,friday,saturday,sunday,january,february,march,april,may,june,july,august,september,october,november,december,president,prime,minister,mr,ms,dr,senator,king,queen,pope'.split(','));
function gate(r,list){const out=[],used=new Set();
 for(const x of (r&&r.lines)||[]){const m=list[x&&x.n],say=String(x&&x.say||'').replace(/\s+/g,' ').trim();if(!m||!Number.isInteger(x.n)||used.has(x.n))continue;
  const words=say.split(' ');if(words.length<10||words.length>60||!/^[A-Za-z0-9 .,;:'’\-%$€£]+$/.test(say)||!/[.!?]$/.test(say))continue;
  const src=m.text.toLowerCase().replace(/’/g,"'");
  if((say.match(/\d[\d.,]*\d|\d/g)||[]).some(n=>!src.includes(n.toLowerCase())))continue;
  let bad=false;for(let i=0;i<words.length;i++){const w=words[i].replace(/^[^A-Za-z]+|[^A-Za-z]+$/g,'').replace(/['’]s$/,'');if(!w||!/^[A-Z]/.test(w))continue;const start=i===0||/[.!?]$/.test(words[i-1]);
   /* a sentence's first word is capitalised whatever it is, so it is not judged */if(!start&&!src.includes(w.toLowerCase())&&!OKW.has(w.toLowerCase())){bad=true;break}}
  if(bad)continue;used.add(x.n);out.push({l:m.l,o:m.o,say});if(out.length>=10)break}
 return out.length>=4?out:null}
(async()=>{
 if(process.argv.includes('--selfcheck')){let bad=0;const t=(n,g,w)=>{if(JSON.stringify(g)!==JSON.stringify(w)){bad++;console.log('FAIL '+n+': '+JSON.stringify(g)+' not '+JSON.stringify(w))}};
  const L=Array.from({length:8},(_,i)=>({l:'https://x.example/'+i,o:'Outlet '+i,text:'France to halve tourist visas for Russians in 2027. France will issue half as many visas next year as in 2025, its foreign minister said, citing 14 sabotage cases.'}));
  const ok='In France, the foreign minister said the country will issue half as many tourist visas to Russians next year.',P=a=>({lines:a.map((s,i)=>({n:i,say:s}))});
  t('four good lines are kept',gate(P([ok,ok,ok,ok]),L).length,4);
  t('three is nothing',gate(P([ok,ok,ok]),L),null);
  t('a figure that is not printed drops the line',gate(P([ok,ok,ok,ok,'In France, the minister said 15 sabotage cases led the country to halve visas for Russians.']),L).length,4);
  t('a printed figure is fine',gate(P([ok,ok,ok,ok,'In France, the minister said 14 sabotage cases led the country to halve visas for Russians.']),L).length,5);
  t('a name that is not printed drops the line',gate(P([ok,ok,ok,ok,'In France, the minister told Emmanuel Macron the country will halve tourist visas for Russians.']),L).length,4);
  t('a quotation mark drops the line',gate(P([ok,ok,ok,ok,'In France, the minister said "half" as many tourist visas will go to Russians next year.']),L).length,4);
  t('too short drops the line',gate(P([ok,ok,ok,ok,'France will halve visas.']),L).length,4);
  t('a story is told once',gate({lines:[0,0,1,2,3].map(n=>({n,say:ok}))},L).length,4);
  t('a story off the list is dropped',gate({lines:[0,1,2,3,99].map(n=>({n,say:ok}))},L).length,4);
  t('at most ten',gate(P(Array(12).fill(ok)),Array.from({length:12},(_,i)=>({...L[0],l:'https://x.example/'+i}))).length,10);
  t('the outlet and address come from the issue',gate(P([ok,ok,ok,ok]),L)[1],{l:'https://x.example/1',o:'Outlet 1',say:ok});
  t('a broken reply is nothing',gate(null,L),null);
  console.log(bad?'brief selfcheck: '+bad+' failed':'brief selfcheck: all passed');process.exit(bad?1:0)}
 const EDITION=arg('--edition')||ED.live();let f;try{f=JSON.parse(fs.readFileSync(EDITION,'utf8'))}catch(e){console.log('brief: could not read the issue, so nothing is changed.');return}
 const list=leads(f);if(list.length<5){console.log('brief: only '+list.length+' lead stories with a summary, too few; nothing is changed.');return}
 const payload={stories:list.map((m,i)=>({n:i,outlet:m.o,text:m.text}))};if(process.argv.includes('--payload')){console.log(JSON.stringify(payload,null,1));return}
 const r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('brief',SYSTEM,SCHEMA,payload,{model:process.env.DESK_MODEL});if(!r)return;
 const lines=gate(r,list);if(!lines){delete f.brief;if(WRITE)ED.write(EDITION,f);console.log('brief: fewer than four lines passed the check ('+((r.lines||[]).length)+' offered), so this issue has no briefing.');return}
 console.log('brief: '+lines.length+' of '+((r.lines||[]).length)+' lines kept'+(spent.dollars?' (about $'+spent.dollars.toFixed(2)+')':'')+'.');for(const x of lines)console.log('  '+x.say+'  ['+x.o+']');
 if(!WRITE){console.log('brief: not written (no --write).');return}f.brief=lines;ED.write(EDITION,f);
})();
