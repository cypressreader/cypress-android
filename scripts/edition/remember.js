/* WHAT HAS BEEN PRINTED (David's pick, 25 Dec 2026: 'Never print the same back-page piece twice'). Written last, by edit.js, after refusals and
   stand-bys, for every story on every page. `seen` holds short marks, newest first: one per address, and for a death one per name in the headline,
   because other outlets carry the same death. `back` holds which site the Back page used, and when: one site at most twice in seven days. */
const h=l=>{let h=5381;for(const c of String(l))h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const NOTNAME=/^(New York|Los Angeles|San Francisco|United States|Hall Fame|White House|Supreme Court|South Africa|New Zealand|Prime Minister|World Cup|World War|Air Force|Star Wars)$/;
const names=t=>{const w=String(t||'').replace(/[‘’']s\b/g,'').split(/[^\p{L}.’'-]+/u),o=[];for(let i=0;i<w.length-1;i++)if(/^\p{Lu}[\p{Ll}’'-]+$/u.test(w[i])&&/^\p{Lu}[\p{L}’'-]+$/u.test(w[i+1])&&!NOTNAME.test(w[i]+' '+w[i+1]))o.push(h('n:'+(w[i]+' '+w[i+1]).toLowerCase()));return o};
function remember(f){const now=[],back=[];
 for(const e of f.editions||[])for(const s of e.sections||[])for(const st of s.stories||[]){now.push(h(st.l));if(s.name==='Obituary')now.push(...names(st.t));if(s.name==='Back page')back.push({o:st.o,at:f.date})}
 f.seen=[...new Set([...now,...(f.seen||[])])].slice(0,1500);
 const k=new Set();f.back=[...back,...(f.back||[])].filter(x=>x&&x.o&&!k.has(x.o+x.at)&&k.add(x.o+x.at)&&Date.parse(f.date)-Date.parse(x.at)<7*864e5);if(!f.back.length)delete f.back}
module.exports={h,names,remember};
