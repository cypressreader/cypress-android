# A second look at the app change

Read Dec 9, 1:41 PM Pacific, against `origin/main` (3,967 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Because .finally() runs before .then(), WENR is cleared before the handler runs, and if getFull rejects, the chain rejects and the original rejection handling or catch may be skipped or changed.  
  `getFull(a.link,false).finally(()=>WENR.delete(a.link)).then(n=>{clearTimeout(late);`
