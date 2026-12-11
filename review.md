# A second look at the app change

Read Dec 11, 3:06 PM Pacific, against `origin/main` (9,539 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** WE.cur may be null/undefined when the tick or label runs after the edition is closed, causing a script error in the interval timer.  
  `const weKdLeft=()=>WE.cur.filter(x=>!acHas(x.link)&&!isPay(x));`
