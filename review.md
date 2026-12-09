# A second look at the app change

Read Dec 9, 1:18 PM Pacific, against `origin/main` (3,582 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** `WENR` is cleared as soon as `getFull` settles, but `weOwn` runs afterwards, so the own-copy pass is no longer covered by the rule that opened stories never go to a reader service.  
  `getFull(a.link,false).finally(()=>WENR.delete(a.link)).then(n=>{clearTimeout(late);`
