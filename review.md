# A second look at the app change

Read Dec 6, 10:27 PM Pacific, against `origin/main` (1,853 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The replacement ternary leaves the original ' so far' text split across diff lines, and the nested template literal may be unbalanced, so the status string could be broken or yield a syntax error.  
  `ready${!WE.on&&!dpOk(1)?', the rest load as you open them':'`
- **Likely wrong:** The filter keeps only paywalled or thrice-tried stories as missing, so a story that was never tried is no longer dropped, which contradicts the intent that untried stories remain; isPay(a) being true drops paywalled stories without any tries, which is unexpected.  
  `&&(isPay(a)||((WE.try||{})[a.link]||0)>=3));`
