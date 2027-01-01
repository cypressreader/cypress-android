/* THE NIGHTLY SELF-CHECK, PART 2: SOMEONE LOOKS AT THE PHOTOGRAPHS.
 *
 * Each situation's screens (from run.js) are shown to a model, one situation per request, with one question:
 * what on these screens would a careful reader call broken or ugly? The answers are added to run.json.
 * With no key in the build this step says so and leaves the measured findings as they are.
 *
 *   CHECK_MODEL=claude-sonnet-5-5 node scripts/selfcheck/look.js
 */
const fs=require('fs'),path=require('path');
const OUT=path.resolve(process.env.OUT||path.resolve(__dirname,'../..')+'/selfcheck-out'),F=path.join(OUT,'run.json');
const MODEL=process.env.CHECK_MODEL||'claude-sonnet-5-5';
const PRICE={'claude-opus-5-5':[4,20],'claude-sonnet-5-5':[2,10],'claude-haiku-5-5':[.1,.5]};/* dollars per million tokens read / written, as in scripts/edition/desk.js */
const SYSTEM=`You check screenshots of CyPress Reader, a magazine-style news reading app, the way a picky designer would before a release. The stories and site names are made up for the test, so ignore what the text SAYS (repeated headlines, placeholder summaries, odd names, a screenshot used as a story's picture) and judge only how the screen is DRAWN.

Report only faults you can actually see and point to: text cut off or running under something, words overlapping, text too faint to read against its background, a button or label pushed off the edge, a picture stretched or squashed, an empty hole where something should be, parts misaligned, a control too small to tap, a layout that falls apart at this screen or text size, something that plainly belongs to a different color theme. 

These are the design and are NOT faults, so never report them: the bar of buttons fixed at the foot of the screen covering the page behind it; the round back-to-top button floating over the list; a row of chips or tabs that runs off the right edge (it slides sideways); a headline or summary that ends in "…" after a few lines; the large faint letter drawn behind a card whose story has no picture; the big outlined issue number behind the Daily cover's headline; the Daily cover being dark while the theme around it is light; in All Stories, the opening story's text card lying over the lower part of its photo; a headline or a card passing under the row of tabs at the top while the page is scrolled; a colored banner with a site's name where a site has no picture; on the wide Fold screen, two columns side by side with the second one showing the cover story or the open story and some empty space around it; an empty Saved page or a "no sites yet" page that says so clearly.

Be strict about "broken": use it only when something cannot be read or used. Do not suggest features or matters of taste. If a screen looks right, report nothing for it. Most screens look right.

For each fault: the file it is on, how bad it is ("broken" = a reader is stopped or misled, "ugly" = it works but looks wrong, "small" = a detail), and one or two plain sentences a non-programmer can follow, saying where on the screen it is and what is wrong.`;
const SCHEMA={type:'object',properties:{faults:{type:'array',items:{type:'object',properties:{file:{type:'string'},how_bad:{type:'string',enum:['broken','ugly','small']},what:{type:'string'}},required:['file','how_bad','what'],additionalProperties:false}}},required:['faults'],additionalProperties:false};
(async()=>{
 const run=JSON.parse(fs.readFileSync(F,'utf8'));
 if(!process.env.ANTHROPIC_API_KEY){console.log('look: no Claude key in this build (ANTHROPIC_API_KEY), so nobody looked at the photographs.');return}
 let Anthropic;try{const m=require(require('child_process').execSync('npm root -g').toString().trim()+'/@anthropic-ai/sdk');Anthropic=m.default||m.Anthropic||m}
 catch(e){console.log('look: the Claude library is not installed (npm install -g @anthropic-ai/sdk), so nobody looked at the photographs.');return}
 const client=new Anthropic({maxRetries:3});let tin=0,tout=0,looked=0;
 for(const s of run.situations){
  const shots=run.shots.filter(x=>x.situation===s.n);if(!shots.length)continue;
  const content=[{type:'text',text:'The situation: '+s.says+'. '+shots.length+' screens follow, each named before its picture.'}];
  for(const x of shots)content.push({type:'text',text:x.file+' - '+x.screen},{type:'image',source:{type:'base64',media_type:'image/jpeg',data:fs.readFileSync(path.join(OUT,x.file)).toString('base64')}});
  try{
   /* the same call the edition desk makes (scripts/edition/desk.js), with pictures in it */
   const msg=await client.beta.messages.stream({model:MODEL,max_tokens:16000,system:SYSTEM,output_config:{effort:'medium',format:{type:'json_schema',schema:SCHEMA}},messages:[{role:'user',content}]}).finalMessage();
   tin+=msg.usage.input_tokens||0;tout+=msg.usage.output_tokens||0;
   const faults=JSON.parse(msg.content.filter(b=>b.type==='text').map(b=>b.text).join('')).faults||[];
   for(const x of shots)x.seen=faults.filter(f=>f.file===x.file).map(f=>({how_bad:f.how_bad,what:f.what}));
   looked+=shots.length;console.log('look: situation '+s.n+' - '+faults.length+' faults seen');
  }catch(e){console.log('look: situation '+s.n+' could not be looked at ('+String(e.message).slice(0,160)+').')}
 }
 const p=PRICE[MODEL];run.looked={model:MODEL,screens:looked,read:tin,wrote:tout,cost:p?+((tin*p[0]+tout*p[1])/1e6).toFixed(2):null};
 fs.writeFileSync(F,JSON.stringify(run,null,1));
 console.log('look: '+MODEL+' looked at '+looked+' screens, read '+tin+' tokens and wrote '+tout+(p?' (about $'+run.looked.cost+')':'')+'.');
})();
