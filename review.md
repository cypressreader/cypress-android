# A second look at the app change

Read Dec 6, 10:14 PM Pacific, against `origin/main` (1,336 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Stories that are paywalled are always counted as missing, while untried free stories are kept, which looks inverted or inconsistent with the stated rule of dropping only tried stories.  
  `(isPay(a)||((WE.try||{})[a.link]||0)>=3)`
