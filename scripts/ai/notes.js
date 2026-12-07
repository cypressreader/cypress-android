/* A DRAFT OF THE NEXT "WHAT'S NEW" (AI-PLAN, David 7 Dec 2026). The notes in whats-new.txt are written by hand after each change.
 * This writes a first draft for a person to edit.
 *
 *   given    what the commit messages on this branch say since --base (default origin/main, at most 12,000 characters), and the
 *            last three sections of whats-new.txt as examples of the voice
 *   asked    for up to eight bullets, each one thing a READER would notice, plainly, at most 240 characters; nothing internal
 *   checked  by a plain script: 20 to 260 characters, one line, none of the words the copy rules forbid (jargon, "free", British
 *            spellings, file names or code, the product not written "CyPress Reader"), no repeats. A bullet that fails is dropped.
 *   written  as a short page (--md, default ai-out/notes.md). IT CHANGES NOTHING: a person edits it and puts it in whats-new.txt.
 *
 *   node scripts/ai/notes.js [--base origin/main] [--md file] [--reply file] [--selfcheck]
 */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),{ask,spent}=require('./ask.js');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null},R=path.resolve(__dirname,'../..');
const SYSTEM=`You draft the "What's new" notes for CyPress Reader, a news reader app. You are given the change messages since the last release, and the last three release notes as examples of the voice.
Write up to eight bullets for the next version. Each is ONE thing a reader would notice, said plainly, in at most 240 characters, starting with what changed for them. Skip anything internal: tests, scripts, checks, tooling, build steps. Plain words for a general reader, US spelling, no file names or code, never say "free" or promise anything about ads. Write the product as "CyPress Reader". If nothing here is visible to a reader, return an empty list.`;
const SCHEMA={type:'object',additionalProperties:false,required:['bullets'],properties:{bullets:{type:'array',items:{type:'string'}}}};
const BAD=/\b(rss|rail|feed parser|regex|dom|css|api|json|cache[sd]?|refactor\w*|commit(s|ted)?|functions?|selectors?|halcyon|free|ad-free|no ads|colour\w*|favourit\w*|centre[sd]?|catalogues?|grey|organis\w+|behaviour\w*|licence[sd]?|travell\w*|cancell\w*)\b/i;
const word=s=>{let m=s.match(BAD);if(m)return m[0];if(/`/.test(s))return'`';if(m=s.match(/\b[a-z]+[A-Z]\w*/))return m[0];if(m=s.match(/\S*\/\S*|\S+\.(js|html|css|json|md)\b/))return m[0];
 for(m of s.match(/cypress(\s+reader)?/gi)||[])if(m!=='CyPress Reader')return m;return null};
function gate(r){const ok=[],no=[],seen=new Set();
 for(const b0 of (r&&r.bullets)||[]){const b=String(b0).trim(),k=b.toLowerCase();let why=null;
  if(b.length<20||b.length>260)why='length '+b.length;else if(/\n/.test(b0.trim()))why='more than one line';else if(word(b))why='"'+word(b)+'"';else if(seen.has(k))why='repeat';
  if(why)no.push([b.slice(0,60),why]);else if(ok.length<8){ok.push(b);seen.add(k)}else no.push([b.slice(0,60),'more than eight'])}
 return{ok,no}}
if(process.argv.includes('--selfcheck')){let bad=0;const t=(n,g,w)=>{if(g!==w){bad++;console.log('FAIL '+n+': '+g+' not '+w)}},one=s=>gate({bullets:[s]}).ok.length,L='The search box now stays inside its bar on a folding screen.';
 t('a plain bullet is kept',one(L),1);t('too short',one('Fixes things.'),0);t('too long',one(L+' x'.repeat(130)),0);t('jargon',one('Stories load faster because the cache is smarter now.'),0);
 t('British spelling',one('Pick a new favourite color for the Daily cover today.'),0);t('free',one('Reading offline is free for everyone using the app.'),0);
 t('a name in code',one('The openReader step no longer shows a blank first page.'),0);t('a file name',one('A bug in www/index.html no longer hides your stories.'),0);
 t('two lines',one(L+'\nAnd more.'),0);t('product name',one('CyPress now opens faster when you tap a story from a link.'),0);
 t('duplicates',gate({bullets:[L,L.toUpperCase()]}).ok.length,1);t('at most eight',gate({bullets:Array.from({length:10},(_,i)=>L+' '+'ab'.repeat(i+1))}).ok.length,8);t('a broken reply',gate(null).ok.length,0);
 console.log(bad?'notes selfcheck: '+bad+' failed':'notes selfcheck: all passed');process.exit(bad?1:0)}
(async()=>{
 const base=arg('--base')||'origin/main',md=path.resolve(arg('--md')||R+'/ai-out/notes.md');let log;
 try{log=execFileSync('git',['-C',R,'log','--no-merges','--format=%s%n%b',base+'..HEAD']).toString().trim().slice(0,12000)}catch(e){console.log('notes: could not read the changes against '+base+', so nothing is written.');return}
 if(!log){console.log('notes: nothing new since '+base+'.');return}
 const secs=[];let cur=null;for(const l of fs.readFileSync(R+'/whats-new.txt','utf8').split('\n')){if(/^\d+\.\d+\s*$/.test(l)){cur=[l.trim()];secs.push(cur)}else if(cur&&l.trim())cur.push(l)}
 const r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('notes',SYSTEM,SCHEMA,{changes:log,example_notes:secs.slice(-3).map(s=>s.join('\n')).join('\n\n')});if(!r)return;
 const g=gate(r);let s='# What\'s new, draft\n\nThis is a draft to edit, not to paste blindly: check each line against the app, then put the ones you keep in whats-new.txt.\n\n';
 s+=g.ok.length?g.ok.map(b=>'- '+b).join('\n')+'\n':'Nothing a reader would notice.\n';
 fs.mkdirSync(path.dirname(md),{recursive:true});fs.writeFileSync(md,s);
 for(const [b,w] of g.no)console.log('  dropped  '+b+'  - '+w);
 console.log('notes: '+g.ok.length+' bullets kept, '+g.no.length+' dropped by the check'+(spent.dollars?' (about $'+spent.dollars.toFixed(2)+')':''));
})();
