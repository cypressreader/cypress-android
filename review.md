# A second look at the app change

Read Dec 7, 12:56 PM Pacific, against `origin/main` (6,391 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** `t` is declared with `const` in the earlier lines, so reassigning it throws a TypeError; the filter also calls `bad` before `note` has updated f1/f2 for the items just kept.  
  `{const s1=f1,s2=f2;t=t.filter(u=>bad(u)?0:(note(u.head),1));f1=s1;f2=s2}`
- **Likely wrong:** The dedupe runs on `us[0]`, but `us` can be empty here, which makes `us[0].head` throw inside `bad`.  
  `if(bad(us[0])){const k=us.findIndex(u=>!bad(u));if(k>0)us.unshift(us.splice(k,1)[0])}`
- **Likely wrong:** `d` is not defined in the shown code and this walks over child nodes that may be text nodes, so `getComputedStyle` throws on non-elements.  
  `if(d&&/^(inline|contents|ruby)/.test(getComputedStyle(ch[i]).display))break;`
- **Likely wrong:** `vf` is only passed in as an argument on the fedMods path and is not visibly defined in this scope, so it may be undefined where this block runs.  
  `{const at=us.indexOf(u),run3=t=>{const f=vf.slice(-2)`
