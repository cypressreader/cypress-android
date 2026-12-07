/* THE CLEANER LEARNS NEW PHRASES (job 5's missing half, done the cheap way; David, 6 Dec 2026).
 *
 * The weekly reading check (scripts/rules/sample.js) says which sites still come out with page furniture in the story - a
 * newsletter box, a "read more" line, a rights notice. On 6 Dec those were mended by hand: look at the leftover lines, write a
 * phrase for the cleaner's list (TXT in www/index.html), check nothing broke. This does the looking and the writing:
 *
 *   given    the leftover lines of the week (--lines, written by sample.js: furniture only, at most 110 characters each, with
 *            the site each came from) - never a story
 *   asked    for up to ten GENERAL phrases, as patterns, each of which would remove several of those lines on any site
 *   checked  by a plain script, and a phrase that fails is dropped:
 *              - it is a valid pattern, under 200 characters, with at least two real words in it, and no ".*" that could eat a line;
 *              - it matches at least two of the leftover lines;
 *              - IT MATCHES NOT ONE of the ordinary sentences in today's World Edition (every headline, summary and desk line:
 *                a few hundred sentences of real reporting). A phrase that can hit a real sentence is not a phrase for the cleaner.
 *   written  as a short page of proposals (--md). NOTHING IS ADDED TO THE APP: a phrase goes into the cleaner only through a
 *            normal change, with tests/junk_text.js and tests/clean_extract.js, and David's `build`.
 * A few cents a week.
 *
 *   node scripts/ai/mend.js --lines left.json --md mend.md [--reply r.json]
 */
const fs=require('fs'),path=require('path'),{ask}=require('./ask');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
let left=[];try{left=JSON.parse(fs.readFileSync(arg('--lines'),'utf8'))}catch(e){}
const lines=[...new Map(left.map(x=>[x.host+'|'+x.line,x])).values()].slice(0,400);
/* ordinary sentences a phrase must never match */
const real=[];try{const f=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../docs/app/world-edition.json'),'utf8'));
 for(const e of f.editions||[])for(const s of e.sections||[])for(const st of s.stories||[])for(const k of ['t','dek','sum','pq'])if(st[k])real.push(String(st[k]));
 for(const st of (f.editions||[]).flatMap(e=>e.sections||[]).flatMap(s=>s.stories||[]))for(const t of st.also||[])real.push(t)}catch(e){}
function gate(props){const ok=[],no=[];
 for(const p of props||[]){const srcp=String(p&&p.pattern||'');let re=null;try{re=new RegExp(srcp,'i')}catch(e){}
  if(!re||srcp.length>200){no.push([srcp,'not a valid pattern']);continue}
  if(/\.\*|\.\+|\[\^[^\]]*\]\*/.test(srcp)||(srcp.match(/[a-z]{3,}/gi)||[]).length<2){no.push([srcp,'too loose: it needs two real words and nothing that swallows a whole line']);continue}
  const hits=lines.filter(x=>x.line.length<260&&re.test(x.line)),sites=new Set(hits.map(x=>x.host)),bad=real.find(t=>re.test(t));
  if(bad){no.push([srcp,'it would also remove a real sentence: "'+bad.slice(0,70)+'"']);continue}
  if(hits.length<2){no.push([srcp,'it matches fewer than two of the leftover lines']);continue}
  ok.push({pattern:srcp,why:String(p.why||'').slice(0,140),hits:hits.length,sites:[...sites].slice(0,6),eg:hits.slice(0,2).map(x=>x.line.slice(0,90))})}
 return{ok,no}}
const SYSTEM=`You maintain the clean-up list of a reading app. After the app extracts a story from a web page, a list of patterns removes short blocks that are page furniture rather than the story: newsletter sign-ups, "read more" lines, share rows, cookie and rights notices, app prompts. You are given leftover lines the list missed this week, each with the site it came from. Propose up to ten NEW patterns (JavaScript regular expression source, matched case-insensitively against one whole short block of text).
Rules: each pattern must be GENERAL - true furniture wording that would recur on other sites - not one site's name or one sentence. Anchor with ^ or \\b where you can. Never use .* or .+ ; bound every gap, like .{0,60}. A pattern must not be able to match an ordinary sentence of reporting (a story ABOUT newsletters, cookies or subscriptions must survive). Prefer one pattern that covers several of the lines over several that cover one each. If the lines are too few or too particular to generalise, propose nothing. For each: "pattern", and "why" - a few plain words on what kind of furniture it removes.`;
const SCHEMA={type:'object',additionalProperties:false,required:['patterns'],properties:{patterns:{type:'array',items:{type:'object',additionalProperties:false,required:['pattern','why'],properties:{pattern:{type:'string'},why:{type:'string'}}}}}};
if(process.argv.includes('--selfcheck')){lines.length=0;lines.push({host:'a.test',line:'Sign up for our Morning Brief newsletter'},{host:'b.test',line:'Sign up for the Weekend Read newsletter today'});real.length=0;real.push('Sign up for health insurance ends Friday, officials warn');
 const g=gate([{pattern:'^sign up for (our|the) .{0,40}newsletter',why:'x'},{pattern:'sign up.*',why:'x'},{pattern:'^sign up for',why:'x'},{pattern:'^(',why:'x'},{pattern:'^zebra crossing here',why:'x'}]);
 const pass=g.ok.length===1&&g.ok[0].hits===2&&g.no.length===4;console.log(pass?'mend selfcheck: all passed':'FAIL mend selfcheck '+JSON.stringify(g));process.exit(pass?0:1)}
(async()=>{
 if(lines.length<4){console.log('mend: only '+lines.length+' leftover lines this week; nothing to learn from.');return}
 const r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('mend',SYSTEM,SCHEMA,{leftover_lines:lines.map(x=>({site:x.host,line:x.line}))});if(!r)return;
 const g=gate(r.patterns);console.log('mend: '+lines.length+' leftover lines from '+new Set(lines.map(x=>x.host)).size+' sites; '+(r.patterns||[]).length+' phrases proposed, '+g.ok.length+' passed the checks (tested against '+real.length+' real sentences).');
 for(const [p,w] of g.no)console.log('  refused  '+p.slice(0,80)+'  - '+w);
 if(arg('--md')){let md='\n## Phrases the cleaner could learn\n\nFrom this week\'s leftover lines, a model proposed phrases for the app\'s clean-up list; a script kept only those that match several leftover lines and not one of '+real.length+' real sentences from today\'s World Edition. None is in the app: say the word and they are added, tested, and go out with the next build.\n\n';
  md+=g.ok.length?g.ok.map(o=>'- `'+o.pattern.replace(/\|/g,'\\|')+'`  \n  '+o.why+'. Would have removed '+o.hits+' lines on '+o.sites.join(', ')+'.').join('\n')+'\n':'Nothing worth adding this week.\n';
  fs.appendFileSync(arg('--md'),md)}
 if(arg('--json'))fs.writeFileSync(arg('--json'),JSON.stringify(g,null,1))})();
