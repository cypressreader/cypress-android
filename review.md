# A second look at the app change

Read Dec 13, 12:57 PM Pacific, against `origin/main` (12,377 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The photo object is read as `.url` here, while the other code uses `cvU` for the cover picture URL; if `fph` has no `url` property the blurred backdrop gets 'undefined' and fails.  
  `cvSqP?cvBz(fph.url):''`
