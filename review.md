# A second look at the app change

Read Dec 10, 8:37 PM Pacific, against `origin/main` (3,748 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The new dtabs check runs after the early `if(!o)return` on dynLive.io, so bars added while no observer exists never get the color. It also reapplies the color to every bar on each match.  
  `if(dynBars.v&&(n.matches('.dtabs')||n.querySelector('.dtabs')))dynBars(dynBars.v,1);if(n.matches('.card,[data-href]'))o.observe(n)`
