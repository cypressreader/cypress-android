# A second look at the app change

Read Dec 11, 10:44 PM Pacific, against `origin/main` (9,752 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If elog is not declared, evaluating `elog&&` throws a ReferenceError inside the catch handler, aborting the loop for remaining covers.  
  `for(const c of q)try{weMelt(c)}catch(e){elog&&elog('weMelt',e)}`
