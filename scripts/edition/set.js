/* World Edition, the editing desk's second look: WHICH quotation a story's page pulls, and WHICH of the three page shapes it is set in.
 *
 * AI-PLAN.md step 1.2 ("a choice among the layouts and pull quotes the edition already has"). Until now the phone decided both without
 * reading anything: the pull quote was the FIRST quoted sentence in the story, and the page shape was a coin-toss on the story's address.
 *
 * DAVID LOOSENED THE RULE FOR THIS, 6 Dec 2026 ("For number 7 loosen the rule"). The desk's first pass (desk.js) sees headlines and feed
 * summaries only. This pass is shown, for each story the issue prints, the QUOTED SENTENCES found in the story's own text, and the issue
 * file then carries the one it chose (`pq`). Nothing else from a story's text goes to Claude or into the file.
 *
 * IT MAY ONLY CHOOSE, NEVER WRITE. It answers with the NUMBER of a quotation from the list it was given and a shape 0, 1 or 2. A number
 * that is not on the list, or any other shape, is dropped and that story goes out as it always has. The phone then prints the chosen
 * sentence only if the story it stored itself has it, inside quotation marks, word for word (weQuote in the app).
 *
 * The three shapes (wePage in the app): 0 the quotation after the opening paragraphs; 1 the big picture, quotation mid-story;
 * 2 the quotation high on the opening page.
 *
 * IF ANYTHING GOES WRONG, NOTHING CHANGES: no key, a refusal, a cut-off or unreadable reply - exits 0 having written nothing.
 *
 *   node scripts/edition/set.js --gathered got.json [--edition file]            # say what it would do
 *   node scripts/edition/set.js --gathered got.json --write                      # do it
 *   --reply r.json   use a saved reply instead of calling Claude     --payload p.json   write out exactly what Claude is sent
 */
const fs=require('fs'),path=require('path'),ED=require('./twin');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const WRITE=process.argv.includes('--write'),MODEL=process.env.DESK_MODEL||'claude-sonnet-5-5';
const EDITION=arg('--edition')||ED.live();
const PRICE={'claude-opus-5-5':[4,20],'claude-sonnet-5-5':[2,10],'claude-haiku-5-5':[.1,.5]};

/* the app's own test for a sentence it may pull (weQuote), over every paragraph instead of stopping at the first */
const FURN=/\b(subscribe|newsletter|sign up|sign in|cookies?|advertis\w+|follow us|download (the|our) app|privacy policy|terms of (use|service)|all rights reserved)\b/i;
function quotes(text){const out=[];
 for(const p of String(text||'').split(/\n\n+/)){const t=p.replace(/\s+/g,' ');if(FURN.test(t))continue;
  for(const m of [...t.matchAll(/“([A-Za-z][^“”]{40,280}[.!?,;])”/g),...t.matchAll(/(?:^|[\s(])"([A-Za-z][^"]{40,280}[.!?,;])"/g)]){
   const q=m[1].replace(/[,;]$/,'.'),n=q.split(' ').length;
   if(n>=10&&n<=36&&/^[A-Z]/.test(q)&&q.split(' ').filter(w=>/^[A-Z‘’']/.test(w)).length/n<=.6&&!out.includes(q))out.push(q)}}
 return out.slice(0,8)}

const SYSTEM=`You are the layout desk of a daily news magazine. For each story you are given its headline, its section, whether it has a picture, its length in words, and a numbered list of sentences that people quoted in the story said, word for word.
For each story choose:
- "quote": the number of the ONE quotation to set large on the story's page. Choose the one a reader would remember: someone saying something that carries the story, clear on its own without the sentence before it. Prefer a person's own stake or judgment over a restatement of the headline, a statistic, or official boilerplate. Never choose a line that is cruel, mocking a victim, or needs context to not mislead.
- "shape": 0, 1 or 2. 0 = the quotation after the opening paragraphs (the plain default). 1 = the big picture, quotation mid-story (only for a story with a picture, when the picture is the draw). 2 = the quotation high on the opening page (only when the quotation is strong enough to be the way into the story).
Use all three shapes across the issue; do not give neighbouring stories in one section the same shape when another fits as well.
You may only choose from the numbers given. Answer for every story.`;
const SCHEMA={type:'object',additionalProperties:false,required:['stories'],properties:{stories:{type:'array',items:{type:'object',additionalProperties:false,
 required:['id','quote','shape'],properties:{id:{type:'string'},quote:{type:'integer'},shape:{type:'integer'}}}}}};

async function ask(payload){
 if(!process.env.ANTHROPIC_API_KEY){console.log('set: no Claude key in this build (ANTHROPIC_API_KEY), so nothing is changed.');return null}
 let Anthropic;
 try{const m=require(require('child_process').execSync('npm root -g').toString().trim()+'/@anthropic-ai/sdk');Anthropic=m.default||m.Anthropic||m}
 catch(e){console.log('set: the Claude library is not installed, so nothing is changed.');return null}
 try{
  const fb=/haiku/.test(MODEL)?{}:{betas:['server-side-fallback-2026-07-01'],fallbacks:'default'};
  const msg=await new Anthropic({maxRetries:3}).beta.messages.stream({model:MODEL,max_tokens:16000,...fb,system:SYSTEM,
   output_config:{effort:'medium',format:{type:'json_schema',schema:SCHEMA}},messages:[{role:'user',content:JSON.stringify(payload)}]}).finalMessage();
  const u=msg.usage||{},p=PRICE[MODEL];
  console.log('set: '+(msg.model||MODEL)+' read '+(u.input_tokens||0)+' tokens and wrote '+(u.output_tokens||0)+(p?' (about $'+(((u.input_tokens||0)*p[0]+(u.output_tokens||0)*p[1])/1e6).toFixed(2)+')':'')+'.');
  if(msg.stop_reason==='refusal'||msg.stop_reason==='max_tokens'){console.log('set: the reply was '+(msg.stop_reason==='refusal'?'declined':'cut off')+', so nothing is changed.');return null}
  return JSON.parse(msg.content.filter(b=>b.type==='text').map(b=>b.text).join(''));
 }catch(e){console.log('set: it failed ('+String(e&&e.message||e).slice(0,160)+'), so nothing is changed.');return null}
}

(async()=>{try{
 const f=JSON.parse(fs.readFileSync(EDITION,'utf8')),got=JSON.parse(fs.readFileSync(arg('--gathered'),'utf8'));
 const text=new Map((got.kept||[]).map(k=>[k.link,k]));
 const byLink=new Map();
 for(const e of f.editions||[])for(const s of e.sections||[])for(const st of s.stories||[]){
  if(byLink.has(st.l))continue;const g=text.get(st.l),qs=g?quotes(g.text):[];
  if(qs.length)byLink.set(st.l,{id:'S'+(byLink.size+1),headline:st.t||'',section:s.name,picture:!!st.photo,words:g.words||0,quotes:qs.map((q,i)=>(i+1)+'. '+q),qs})}
 const list=[...byLink.values()];
 if(!list.length){console.log('set: no story in this issue has a quotation to choose from; nothing to do.');return}
 const payload={stories:list.map(({qs,...x})=>x)};
 if(arg('--payload'))fs.writeFileSync(arg('--payload'),JSON.stringify(payload,null,1));
 const reply=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask(payload);
 if(!reply||!Array.isArray(reply.stories))return;
 const ans=new Map(reply.stories.map(a=>[a.id,a]));let nq=0,moved=0,ns=0,bad=0;const shapes=[0,0,0];
 for(const [link,x] of byLink){const a=ans.get(x.id);if(!a){bad++;continue}
  const okQ=Number.isInteger(a.quote)&&a.quote>=1&&a.quote<=x.qs.length,okS=(a.shape===0||a.shape===1||a.shape===2)&&(a.shape!==1||x.picture);
  if(!okQ||!okS){bad++;console.log('  refused '+x.id+': '+(!okQ?'quotation '+a.quote+' is not on its list':'shape '+a.shape+' is not allowed here'))}
  x.pq=okQ?x.qs[a.quote-1]:null;x.lv=okS?a.shape:null;
  if(okQ){nq++;if(a.quote>1){moved++;console.log('  '+x.id+' '+x.headline.slice(0,60)+'\n     not the first ("'+x.qs[0].slice(0,70)+'...") but: "'+x.pq+'"')}}
  if(okS){ns++;shapes[a.shape]++}}
 console.log('set: '+list.length+' stories had a quotation; '+nq+' chosen ('+moved+' are not the first one in the story), '+ns+' page shapes ('+shapes.join(' / ')+' of shapes 0 / 1 / 2); '+bad+' answers refused or missing.');
 if(!WRITE){console.log('(nothing written - add --write)');return}
 for(const e of f.editions||[])for(const s of e.sections||[])for(const st of s.stories||[]){const x=byLink.get(st.l);if(!x)continue;if(x.pq)st.pq=x.pq;if(x.lv!=null)st.lv=x.lv}
 ED.write(EDITION,f);/* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */
}catch(e){console.log('set: '+String(e&&e.message||e).slice(0,200)+' - nothing is changed.')}})();
