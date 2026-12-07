/* THE STORE LISTING, PREPARED FOR WHEN THE APP GOES LIVE (David, 7 Dec 2026). A Google Play page needs a short line, a full
 * description, screenshot captions and a "what's new". This writes a first draft of all four.
 *
 *   given    the last eight sections of whats-new.txt and the visible words of docs/index.html (the marketing page, at most 6,000 characters)
 *   asked    for a short description (80 characters), a full one (600 to 2,500, plain paragraphs and a short list), exactly eight
 *            captions (40 each) and a "what's new" (500)
 *   checked  by a plain script: every limit; none of the words the copy rules forbid (jargon, "free", British spellings, file names
 *            or code, the product not written "CyPress Reader"); no "best", "#1", "number one", no emoji; the full text has no
 *            ALL CAPS word. A caption that fails is dropped; a short, full or "what's new" text that fails is dropped whole, with the word.
 *   written  as a page (--md, default ai-out/store.md). IT CHANGES NOTHING: a person reads it and pastes what they keep into the Play Console.
 *
 *   node scripts/ai/store.js [--md file] [--reply file] [--selfcheck]
 */
const fs=require('fs'),path=require('path'),{ask,spent}=require('./ask.js');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null},R=path.resolve(__dirname,'../..');
const SYSTEM=`You write the Google Play listing for CyPress Reader, a privacy-minded, magazine-style reader for stories, podcasts and videos. You are given the latest release notes and the words on the app's own web page.
Write: "short" (at most 80 characters); "full" (600 to 2,500 characters: plain paragraphs, then a short list of what it does, each item starting with "- "); "captions" (exactly eight screenshot captions, each at most 40 characters); "new" (a what's-new text, at most 500 characters).
Plain words for a general reader, US spelling, no emoji, no ALL CAPS words, no superlatives like "best" or "#1", no claim that it is free or has no ads, no publisher names, no file names or code. Write the product as "CyPress Reader". Only say what the sources say the app does.`;
const SCHEMA={type:'object',additionalProperties:false,required:['short','full','captions','new'],properties:{short:{type:'string'},full:{type:'string'},captions:{type:'array',items:{type:'string'}},new:{type:'string'}}};
const BAD=/\b(rss|rail|feed parser|regex|dom|css|api|json|cache[sd]?|refactor\w*|commit(s|ted)?|functions?|selectors?|halcyon|free|ad-free|no ads|best|number one|colour\w*|favourit\w*|centre[sd]?|catalogues?|grey|organis\w+|behaviour\w*|licence[sd]?|travell\w*|cancell\w*)\b|#1|\p{Extended_Pictographic}/iu;
const word=s=>{let m=s.match(BAD);if(m)return m[0];if(/`/.test(s))return'`';if(m=s.match(/\b[a-z]+[A-Z]\w*/))return m[0];if(m=s.match(/\S*\/\S*|\S+\.(js|html|css|json|md)\b/))return m[0];
 for(m of s.match(/cypress(\s+reader)?/gi)||[])if(m!=='CyPress Reader')return m;return null};
const text=(k,v,min,max)=>{v=String(v==null?'':v).trim();const w=v.length<min?'too short ('+v.length+')':v.length>max?'too long ('+v.length+', limit '+max+')':word(v)?'"'+word(v)+'"':k==='full'&&(v.match(/\b[A-Z]{4,}\b/)||[])[0]?'all caps "'+v.match(/\b[A-Z]{4,}\b/)[0]+'"':null;return w?[null,w]:[v,null]};
function gate(r){r=r||{};const no=[],out={};
 for(const [k,min,max] of [['short',1,80],['full',600,2500],['new',1,500]]){const [v,w]=text(k,r[k],min,max);if(w)no.push([k,w]);else out[k]=v}
 out.captions=[];for(const c of Array.isArray(r.captions)?r.captions:[]){const [v,w]=text('caption',c,1,40);if(w)no.push(['caption "'+String(c).slice(0,40)+'"',w]);else out.captions.push(v)}
 return{out,no}}
if(process.argv.includes('--selfcheck')){let bad=0;const t=(n,g,w)=>{if(g!==w){bad++;console.log('FAIL '+n+': '+g+' not '+w)}},P='CyPress Reader brings your stories, podcasts and videos together in one calm place. ',full=P.repeat(8),ok={short:'Stories, podcasts and videos in a calm magazine.',full,captions:['Your Daily cover'],new:'Search is easier.'};
 t('a good listing is kept',gate(ok).no.length,0);t('short too long',gate({...ok,short:'x'.repeat(81)}).out.short,undefined);t('full too short',gate({...ok,full:P}).out.full,undefined);
 t('full too long',gate({...ok,full:full.repeat(4)}).out.full,undefined);t('best is rejected',gate({...ok,short:'The best reader around'}).out.short,undefined);
 t('free is rejected',gate({...ok,new:'Free to use.'}).out.new,undefined);t('an emoji is rejected',gate({...ok,new:'Faster \u{1F680}'}).out.new,undefined);
 t('an ALL CAPS word in full',gate({...ok,full:full+'READ more.'}).out.full,undefined);
 t('a long caption is dropped alone',gate({...ok,captions:['x'.repeat(41),'Your Daily cover']}).out.captions.length,1);t('a British caption is dropped',gate({...ok,captions:['Pick a colour']}).out.captions.length,0);
 t('a broken reply',gate(null).no.length,3);console.log(bad?'store selfcheck: '+bad+' failed':'store selfcheck: all passed');process.exit(bad?1:0)}
(async()=>{
 const md=path.resolve(arg('--md')||R+'/ai-out/store.md'),secs=[];let cur=null;
 for(const l of fs.readFileSync(R+'/whats-new.txt','utf8').split('\n')){if(/^\d+\.\d+\s*$/.test(l)){cur=[l.trim()];secs.push(cur)}else if(cur&&l.trim())cur.push(l)}
 let page='';try{page=fs.readFileSync(R+'/docs/index.html','utf8').replace(/<(script|style)[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim().slice(0,6000)}catch(e){}
 const r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('store',SYSTEM,SCHEMA,{release_notes:secs.slice(-8).map(s=>s.join('\n')).join('\n\n'),marketing_page:page});if(!r)return;
 const {out,no}=gate(r),day=new Date().toLocaleDateString('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'long',day:'numeric'});
 const sec=(h,v,n,max)=>'## '+h+(v!=null?' ('+n+' of '+max+' characters)':'')+'\n\n'+(v!=null?v:'Dropped by the check, see below.')+'\n\n';
 let s='# Play Store listing, draft\n\nDrafted '+day+'. For when the app goes live: edit, then paste into the Play Console. Nothing here is in the app.\n\n'+sec('Short description',out.short,(out.short||'').length,80)+sec('Full description',out.full,(out.full||'').length,2500);
 s+='## Screenshot captions ('+out.captions.length+' kept, 8 wanted, 40 characters each)\n\n'+(out.captions.map((c,i)=>(i+1)+'. '+c+' ('+c.length+')').join('\n')||'None kept.')+'\n\n'+sec("What's new",out.new,(out.new||'').length,500);
 if(no.length)s+='## Dropped by the check\n\n'+no.map(([k,w])=>'- '+k+': '+w).join('\n')+'\n';
 fs.mkdirSync(path.dirname(md),{recursive:true});fs.writeFileSync(md,s);
 console.log('store: short '+(out.short?'ok':'dropped')+', full '+(out.full?'ok':'dropped')+', '+out.captions.length+' captions, new '+(out.new?'ok':'dropped')+(spent.dollars?' (about $'+spent.dollars.toFixed(2)+')':''));
})();
