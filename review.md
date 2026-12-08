# A second look at the app change

Read Dec 7, 8:31 PM Pacific, against `origin/main` (2,139 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The rule uses :has() in CSS that applies to the story-page layout, which the app forbids.  
  `body.split .top:has(>#srch.open) #ttl,body.split .top:has(>#srch.open) #mr,body.split .top:has(>#srch.open) #vw{display:none!important}`
