# A second look at the app change

Read Dec 10, 6:52 PM Pacific, against `origin/main` (1,717 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Only .dtabs trigger a recolor, so newly added .top or #tabs bars drawn later never receive the color, contrary to the comment's claim.  
  `if(dynBars.v&&(n.matches('.dtabs')||n.querySelector('.dtabs')))dynBars(dynBars.v,1);`
