# A second look at the app change

Read Dec 21, 12:43 PM Pacific, against `origin/main` (1,383 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The set is filled with `base` but later checked with `url` and `src`; if these differ (for example after redirects or a resolved base), the bullet-story flag never matches.  
  `BULW.add(base)}}catch(e){}`
