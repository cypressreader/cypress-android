# A second look at the app change

Read Dec 7, 12:03 PM Pacific, against `origin/main` (4,390 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The old code assigned t with `const t=...` and the new filter line reassigns t (`t=t.filter`), which throws a TypeError if t is const.  
  `t=[];while(us.length&&t.length<3&&!us[0].more.length&&!ytId(us[0].head)&&!(t.length&&bad(us[0]))){why(us[0].head);t.push(us.shift())}`
- **Likely wrong:** The filter calls note() on each kept story and then restores f1/f2, but note() also pushes onto c.vf, so the feed ids get recorded twice or without the restore. The restored state also makes bad() compare against stale values for later items.  
  `{const s1=f1,s2=f2;t=t.filter(u=>bad(u)?0:(note(u.head),1));f1=s1;f2=s2}`
- **Likely wrong:** A complex selector inside :not() is unsupported in older Android WebViews, so the whole rule is dropped and the letter stays muddy.  
  `html[data-theme^=coast] body #grid .card.noimg:not(.card.noimg+.card.noimg)::after{color:#fff!important}`
- **Likely wrong:** `vf` is only emptied and filled in the non-FM branch shown; if it is undefined in this scope or `u` differs from the story used, the run check throws or reads the wrong position.  
  `{const at=us.indexOf(u),run3=t=>{const f=vf.slice(-2).concat(`
