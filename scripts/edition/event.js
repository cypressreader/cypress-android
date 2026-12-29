/* THE DAY'S ONE BIG EVENT (release exam news-4, 28 Dec 2026). The strikes on Cuba were the story of the week, but every piece about them was counted alone
   (Democrats, the UN, the president, an explainer), so smaller single stories won the cover. This adds the pieces up by the name they share. It joins
   nothing and hides nothing: it only says which name leads the day, so the cover and the Explainer can prefer a story about it.
     bigEvent([{t,n}])  -> {w:'cuba', n:112, k:9} or null.   about(title, ev) -> does this headline name it
     node scripts/edition/event.js --selfcheck */
/* names in the news every day, days, and words that are capitalized without being the event */
const DAILY=/^(us|u\.s|usa|uk|eu|un|united|states|america|americans?|trump|trumps|president|white|house|congress|senate|democrats?|republicans?|gop|washington|new|york|times|news|ai|the|a|an|and|for|with|what|how|why|who|christmas|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|dec|nov|google|apple|amazon|meta|microsoft|openai|anthropic|chatgpt|bitcoin|premier|league|cup|north|south|east|west|minister|prime|foreign|secretary|security|council|supreme|court|police|world|day|year|live|watch|video)$/;
const names=t=>{const w=String(t||'').replace(/[’']s\b/g,'').split(/[^\p{L}\p{N}.]+/u).filter(Boolean),o=new Set();if(w.filter(x=>/^\p{Lu}/u.test(x)).length>w.length*.7)return o;
 w.forEach((x,i)=>{const l=x.toLowerCase().replace(/\.$/,'');if(i&&l.length>2&&/^\p{Lu}/u.test(x)&&!DAILY.test(l))o.add(l)});return o};
const about=(t,ev)=>!!ev&&new RegExp('(^|[^\\p{L}])'+ev.w+'(n|ns|s|’s|\'s)?([^\\p{L}]|$)','iu').test(String(t||''));
function bigEvent(list){
 const L=(list||[]).filter(x=>(x.n||1)>=3),W=new Set();for(const x of L)for(const w of names(x.t))W.add(w);
 const S=[...W].map(w=>{const m=L.filter(x=>about(x.t,{w}));return{w,k:m.length,n:m.reduce((s,x)=>s+x.n,0)}}).sort((a,b)=>b.n-a.n);
 const top=S[0],one=Math.max(0,...L.map(x=>x.n));
 /* four pieces or more, and clearly more in all than the biggest single story */
 return top&&top.k>=4&&top.n>=one*1.5?top:null}
module.exports={bigEvent,about};
if(require.main===module&&process.argv.includes('--selfcheck')){let bad=0;const t=(n,ok)=>{if(!ok)bad++;console.log((ok?'  ok   ':'  FAIL ')+n)};
 const e=bigEvent([['Democrats vow to restrain Trump on Cuba',9],['UN council to meet over the attack on Cuba',23],['What to know about strikes on Cuba',10],['The Cuban president condemns attack',12],['Putin admits missile entered Finland',30],['Trump signs a chip bill',14]].map(([t,n])=>({t,n})));
 t('five pieces about one place outweigh one bigger story',e&&e.w==='cuba'&&e.n===54);t('a word inside another is not it',!about('Incubation of eggs',e)&&about('Cuban leader speaks',e));
 t('an ordinary day has no big event',bigEvent([['Storm hits Leeds',9],['A win for Leeds council',4],['Bridge opens in Oslo',8]].map(([t,n])=>({t,n})))===null);
 console.log(bad?'event selfcheck: '+bad+' FAILED':'event selfcheck: all passed');process.exit(bad?1:0)}
