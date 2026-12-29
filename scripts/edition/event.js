/* THE DAY'S ONE BIG EVENT (release exam news-4, 28 Dec 2026). The strikes on Cuba were the story of the week, but every piece about them was counted alone
   (Democrats, the UN, the president, an explainer), so smaller single stories won the cover. This adds the pieces up by the name they share. It joins
   nothing and hides nothing: it only says which name leads the day, so the cover and the Explainer can prefer a story about it.
     bigEvent([{t,n}])  -> {w:'cuba', n:112, k:9} or null.   about(title, ev) -> does this headline name it
     node scripts/edition/event.js --selfcheck */
/* names in the news every day, days, and words that are capitalized without being the event */
const DAILY=/^(us|u\.s|usa|uk|eu|un|united|states|america|americans?|trump|trumps|president|white|house|congress|senate|democrats?|republicans?|gop|washington|new|york|times|news|ai|the|a|an|and|for|with|what|how|why|who|christmas|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|dec|nov|google|apple|amazon|meta|microsoft|openai|anthropic|chatgpt|bitcoin|premier|league|cup|north|south|east|west|minister|prime|foreign|secretary|security|council|supreme|court|police|world|day|year|live|watch|video|eve|nfl|nba|mlb|nhl|ufc|fifa|uefa)$/;
const names=t=>{const w=String(t||'').replace(/[’']s\b/g,'').split(/[^\p{L}\p{N}.]+/u).filter(Boolean),o=new Set();if(w.filter(x=>/^\p{Lu}/u.test(x)).length>w.length*.7)return o;
 w.forEach((x,i)=>{const l=x.toLowerCase().replace(/\.$/,'');if(i&&l.length>2&&/^\p{Lu}/u.test(x)&&!DAILY.test(l))o.add(l)});return o};
/* 'Cuba' also names 'Cuban' and 'Cubans'; only after a vowel, or 'war' would name 'warns' */
const about=(t,ev)=>!!ev&&new RegExp('(^|[^\\p{L}])'+ev.w.replace(/\./g,'\\.')+(/[aeiou]$/.test(ev.w)?'(n|ns|s|’s|\'s)?':'(s|’s|\'s)?')+'([^\\p{L}]|$)','iu').test(String(t||''));
/* the outlet's own name at the end of a headline ('... - Times of India') is not part of the news */
const bare=t=>String(t||'').replace(/ [-–|] [^-–|]{3,40}$/,'');
const small=t=>new Set(bare(t).replace(/[’']s\b/g,'').toLowerCase().split(/[^\p{L}]+/u).filter(w=>w.length>4&&!/^(after|before|about|their|there|which|where|would|could|should|under|during|against|report|reports|people|first|years?|today|latest)$/.test(w)).map(w=>w.replace(/(ings?|ers|ed|es|s)$/,'')));
/* Second exam, 29 Dec 2026: on 25 Dec this chose the word 'from' (headlines set in capitals make every word look like a name), on 24 Dec 'India' (an
   airline and a bus crash). So the word must be written as a name nearly everywhere in the day's own headlines, and its stories must have a second
   word in common. Guard: tests/edition_rehearsal.js, on the saved mornings. */
function bigEvent(list){
 const A=(list||[]).map(x=>({t:bare(x.t),n:x.n||1})),L=A.filter(x=>x.n>=3),W=new Set(),low={},cap={};for(const x of L)for(const w of names(x.t))W.add(w);
 for(const x of A)if(names(x.t).size||!/\p{Lu}.*\s\p{Lu}.*\s\p{Lu}/u.test(x.t))x.t.split(/[^\p{L}\p{N}.]+/u).filter(Boolean).forEach((w,i)=>{const l=w.toLowerCase().replace(/\.$/,'');if(W.has(l)){if(!/^\p{Lu}/u.test(w))low[l]=(low[l]||0)+1;else if(i)cap[l]=(cap[l]||0)+1}});
 const one=Math.max(0,...L.map(x=>x.n)),
 S=[...W].filter(w=>(low[w]||0)<=(cap[w]||0)*.1).map(w=>{const m=L.filter(x=>about(x.t,{w})),co={};for(const x of m)for(const o of small(x.t))if(!about(o,{w}))co[o]=(co[o]||0)+1;
  return{w,k:m.length,n:m.reduce((s,x)=>s+x.n,0),c:Math.max(0,...Object.values(co))}})
  /* four pieces or more, clearly more in all than the biggest single story, and a third of them (eight at most) share another word */
  .filter(x=>x.k>=4&&x.n>=one*1.5&&x.c>=Math.max(3,Math.min(8,x.k/3))).sort((a,b)=>b.n-a.n);
 return S.length?{w:S[0].w,k:S[0].k,n:S[0].n}:null}
module.exports={bigEvent,about};
if(require.main===module&&process.argv.includes('--selfcheck')){let bad=0;const t=(n,ok)=>{if(!ok)bad++;console.log((ok?'  ok   ':'  FAIL ')+n)};
 const e=bigEvent([['Democrats vow to restrain Trump after attack on Cuba',9],['UN council to meet over the attack on Cuba',23],['What to know about strikes on Cuba',10],['The Cuban president condemns attack',12],['Putin admits missile entered Finland',30],['Trump signs a chip bill',14]].map(([t,n])=>({t,n})));
 t('five pieces about one place outweigh one bigger story',e&&e.w==='cuba'&&e.n===54);t('a word inside another is not it',!about('Incubation of eggs',e)&&about('Cuban leader speaks',e));
 t('war is not in warns',!about('Google warns of outages',{w:'war'}));t('one name in unrelated stories is no event',bigEvent([['Air India doubles its flights',9],['Bus crash kills nine in north India',8],['India wins the second match',7],['Ruling party in India picks a leader',7],['Storm hits Leeds',9]].map(([t,n])=>({t,n})))===null);
 t('an ordinary day has no big event',bigEvent([['Storm hits Leeds',9],['A win for Leeds council',4],['Bridge opens in Oslo',8]].map(([t,n])=>({t,n})))===null);
 console.log(bad?'event selfcheck: '+bad+' FAILED':'event selfcheck: all passed');process.exit(bad?1:0)}
