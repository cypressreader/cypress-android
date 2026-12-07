/* One question to Claude, answered as JSON that fits a schema - the same call the edition desk makes (scripts/edition/desk.js),
 * kept in one place for the small built-ahead jobs in this folder. It never throws: no key, no library, a refusal, a cut-off or an
 * unreadable reply all come back as null, with one line saying why, and the job that asked simply changes nothing.
 * The key is ANTHROPIC_API_KEY (a GitHub secret; never in the app or this repository). The model is AI_MODEL or claude-sonnet-5-5.
 * `spent` adds up what this run cost, at the prices in AI-PLAN.md. */
const PRICE={'claude-opus-5-5':[4,20],'claude-sonnet-5-5':[2,10],'claude-haiku-5-5':[.1,.5]};
const spent={read:0,wrote:0,dollars:0};
async function ask(who,system,schema,payload,opts){
 const MODEL=(opts&&opts.model)||process.env.AI_MODEL||'claude-sonnet-5-5';
 if(!process.env.ANTHROPIC_API_KEY){console.log(who+': no Claude key in this run (ANTHROPIC_API_KEY), so nothing is changed.');return null}
 let Anthropic;try{const m=require(require('child_process').execSync('npm root -g').toString().trim()+'/@anthropic-ai/sdk');Anthropic=m.default||m.Anthropic||m}
 catch(e){console.log(who+': the Claude library is not installed, so nothing is changed.');return null}
 try{
  const content=typeof payload==='string'||Array.isArray(payload)?payload:JSON.stringify(payload);
  const msg=await new Anthropic({maxRetries:3}).beta.messages.stream({model:MODEL,max_tokens:(opts&&opts.max)||16000,system,
   output_config:{effort:(opts&&opts.effort)||'medium',format:{type:'json_schema',schema}},messages:[{role:'user',content}]}).finalMessage();
  const u=msg.usage||{},p=PRICE[MODEL],c=p?((u.input_tokens||0)*p[0]+(u.output_tokens||0)*p[1])/1e6:0;
  spent.read+=u.input_tokens||0;spent.wrote+=u.output_tokens||0;spent.dollars+=c;
  console.log(who+': '+(msg.model||MODEL)+' read '+(u.input_tokens||0)+' tokens and wrote '+(u.output_tokens||0)+(p?' (about $'+c.toFixed(2)+')':'')+'.');
  if(msg.stop_reason==='refusal'||msg.stop_reason==='max_tokens'){console.log(who+': the reply was '+(msg.stop_reason==='refusal'?'declined':'cut off')+', so nothing is changed.');return null}
  return JSON.parse(msg.content.filter(b=>b.type==='text').map(b=>b.text).join(''));
 }catch(e){console.log(who+': it failed ('+String(e&&e.message||e).slice(0,160)+'), so nothing is changed.');return null}
}
module.exports={ask,spent,PRICE};
