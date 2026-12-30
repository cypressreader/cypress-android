# A second look at the app change

Read Dec 29, 4:22 PM Pacific, against `origin/main` (25,415 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** With a two-word query the threshold becomes 2, which equals every word, so the 'most of the words' fallback can never show anything beyond the exact search that already returned nothing.  
  `nd=Math.max(2,Math.ceil(QW.re.length/2));cur=qAll.map`
