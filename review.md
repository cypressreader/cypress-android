# A second look at the app change

Read Dec 6, 10:10 PM Pacific, against `origin/main` (655 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The filter only drops a story if it is a pay story or tried 3 times, which is inverted relative to the comment: untried non-pay stories are kept, but pay stories are dropped without having been tried.  
  `(isPay(a)||((WE.try||{})[a.link]||0)>=3)`
