/* A SECOND PAIR OF EYES ON EVERY CHANGE TO THE APP (David, 6 Dec 2026: use the Claude credit for things that do not grow with
 * the number of readers - "bug fixes" among them).
 *
 * The app is one file, and most bugs that reached a phone were a small slip in a change: a name used before it exists, a
 * condition the wrong way round, a button inside a button, a British spelling in a label. This reads what a branch CHANGED in
 * www/index.html (never the whole file) and lists what looks like a real mistake.
 *
 *   given    the change against --base (default origin/main), word by word, with long unchanged stretches cut short
 *   asked    for at most eight concrete mistakes, each QUOTING the added text it is about
 *   checked  by a plain script: a finding whose quote is not in the added text is dropped (so it cannot be about something
 *            that is not there), and so is anything that is taste and not a fault (severity 1)
 *   written  as a short page (--md, default ai-out/review.md). IT CHANGES NOTHING and can never stop a build: it is a note for
 *            the person (or the Claude session) about to say "build".
 *
 * A few cents a run. With no key it says so and writes nothing.
 *   node scripts/ai/review.js [--base origin/main] [--md file] [--reply file] [--selfcheck]
 */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),{ask,spent}=require('./ask.js');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null},R=path.resolve(__dirname,'../..');
const SYSTEM=`You review one change to CyPress Reader, a news-reader web app kept in a single HTML file (CSS, markup and one script), which also runs inside an Android wrapper.
You are given only what changed, word by word: lines starting "+" were added, "-" were removed, " " is unchanged text around them (cut short with "...").
List up to eight CONCRETE MISTAKES in the added text. A mistake is something that would misbehave on a reader's device: a script error (a name used that the change does not show and that looks misspelled, a missing bracket, a wrong condition, a value that can be null), a rule of the app broken, or text a reader sees that is wrong.
The app's rules: no interactive element inside another; every icon button has its own accessible name; dialogs have role="dialog"; state uses aria-pressed; story-page CSS must not use :has(); words a reader sees are plain US English (color, favorite, center) and never say "RSS", "rail" or "free"; nothing heavy on start-up.
Do NOT report style, naming, long lines, missing comments, missing tests, or "consider". You see a fragment: do not report a name as undefined just because its definition is not shown. If nothing is wrong, return an empty list - that is the usual, correct answer.
For each finding: "quote" is 10 to 120 characters copied EXACTLY from one added ("+") piece; "problem" is one plain sentence; "severity" is 3 (will break), 2 (likely wrong) or 1 (taste).`;
const SCHEMA={type:'object',additionalProperties:false,required:['findings'],properties:{findings:{type:'array',items:{type:'object',additionalProperties:false,required:['quote','problem','severity'],
 properties:{quote:{type:'string'},problem:{type:'string'},severity:{type:'integer'}}}}}};
/* keep a finding only if it points at text that was really added */
const gate=(r,added)=>((r&&r.findings)||[]).filter(f=>f&&typeof f.quote==='string'&&f.quote.length>=10&&f.quote.length<=160&&added.includes(f.quote)&&+f.severity>=2&&String(f.problem||'').trim()).slice(0,8)
 .map(f=>({quote:f.quote,problem:String(f.problem).replace(/\s+/g,' ').trim().slice(0,300),severity:+f.severity>=3?3:2}));
const cut=s=>s.length>260?s.slice(0,120)+' ... '+s.slice(-120):s;
function change(base){
 let d;try{d=execFileSync('git',['-C',R,'diff','--word-diff=porcelain','-U0',base+'...HEAD','--','www/index.html'],{maxBuffer:1<<28}).toString()}catch(e){return null}
 const out=[],added=[];
 for(const l of d.split('\n')){const c=l[0],t=l.slice(1);
  if(c==='+'&&!l.startsWith('+++')){out.push('+'+t);added.push(t)}else if(c==='-'&&!l.startsWith('---'))out.push('-'+cut(t));else if(c===' ')out.push(' '+cut(t));else if(c==='@')out.push('@@')}
 return{text:out.join('\n'),added:added.join('\n')}}
(async()=>{
 if(process.argv.includes('--selfcheck')){const A='const x=doc.querySelector(".a");x.textContent="colour";\n<button><a href="#">Go</a></button>';let bad=0;
  const t=(n,got,want)=>{if(got!==want){bad++;console.log('FAIL '+n+': '+got+' not '+want)}};
  t('a real quote is kept',gate({findings:[{quote:'x.textContent="colour"',problem:'British spelling',severity:2}]},A).length,1);
  t('a quote that is not in the change is dropped',gate({findings:[{quote:'y.textContent="colour"',problem:'x',severity:3}]},A).length,0);
  t('taste is dropped',gate({findings:[{quote:'x.textContent="colour"',problem:'rename',severity:1}]},A).length,0);
  t('a short quote is dropped',gate({findings:[{quote:'x.text',problem:'p',severity:3}]},A).length,0);
  t('no problem text is dropped',gate({findings:[{quote:'x.textContent="colour"',problem:' ',severity:3}]},A).length,0);
  t('at most eight',gate({findings:Array(12).fill({quote:'<button><a href="#">Go</a></button>',problem:'nested',severity:3})},A).length,8);
  t('nothing is fine',gate({findings:[]},A).length,0);t('a broken reply is nothing',gate(null,A).length,0);
  console.log(bad?'review selfcheck: '+bad+' failed':'review selfcheck: all passed');process.exit(bad?1:0)}
 const base=arg('--base')||'origin/main',md=path.resolve(arg('--md')||R+'/ai-out/review.md'),c=change(base);
 if(!c){console.log('review: could not read the change against '+base+', so nothing is written.');return}
 if(!c.added.trim()){console.log('review: the app is the same as '+base+', nothing to read.');return}
 const MAX=240000,part=c.text.length>MAX,r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('review',SYSTEM,SCHEMA,part?c.text.slice(0,MAX):c.text);if(!r)return;
 const keep=gate(r,c.added),dropped=((r.findings||[]).length-keep.length),day=new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' Pacific';
 let s='# A second look at the app change\n\nRead '+day+', against `'+base+'` ('+c.added.length.toLocaleString('en-US')+' characters added'+(part?'; ONLY THE FIRST PART was read, the change is too big for one look':'')+'). These are things to look at, not verdicts: each one quotes the added text it is about.\n\n';
 s+=keep.length?keep.sort((a,b)=>b.severity-a.severity).map(f=>'- **'+(f.severity===3?'Will break':'Likely wrong')+':** '+f.problem+'  \n  `'+f.quote.replace(/`/g,"'")+'`').join('\n')+'\n':'Nothing that looks like a mistake.\n';
 fs.mkdirSync(path.dirname(md),{recursive:true});fs.writeFileSync(md,s);
 console.log('review: '+keep.length+' to look at'+(dropped?', '+dropped+' dropped by the check':'')+(spent.dollars?' (about $'+spent.dollars.toFixed(2)+')':'')+' -> '+md);
})();
