# A second look at the app change

Read Dec 8, 7:44 PM Pacific, against `origin/main` (2,215 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The caption is built from fdr, but this branch shows the cover art, which may be a different object or undefined, so the wrong caption or none appears (weAc tolerates null, but the art may not be fdr).  
  `weAc(fdr)+'CyPress Studio · Made with AI'}</figcaption>',`
