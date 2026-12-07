# A second look at the app change

Read Dec 7, 12:04 PM Pacific, against `origin/main` (5,065 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** Assigns to `t` inside a bare block, but `t` is declared with const in the shown code, which would throw a TypeError; also note() pushes to c.vf and then the f1/f2 restore leaves the vf state inconsistent.  
  `{const s1=f1,s2=f2;t=t.filter(u=>bad(u)?0:(note(u.head),1));f1=s1;f2=s2}`
- **Likely wrong:** Complex selectors inside :not() (a compound with a combinator) are unsupported in older WebViews, so the whole rule is dropped, and the intended selection is also unclear.  
  `html[data-theme^=coast] body #grid .card.noimg:not(.card.noimg+.card.noimg)::after{color:#fff!important}`
- **Likely wrong:** `d` is not shown anywhere in the added code and may be undefined, and getComputedStyle on every child during the walk is costly; a wrong condition would stop the walk at the wrong node.  
  `if(d&&/^(inline|contents|ruby)/.test(getComputedStyle(ch[i]).display))break;`
- **Likely wrong:** The block uses `vf`, `u` and `t` in a scope where `t` is later reassigned by pop, and `vf` is only defined where fedMods is called, so in other code paths vf may be undefined and throw.  
  `{const at=us.indexOf(u),run3=t=>{const f=vf.slice(-2)`
