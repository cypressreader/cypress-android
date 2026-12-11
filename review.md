# A second look at the app change

Read Dec 11, 2:34 PM Pacific, against `origin/main` (1,222 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The regex expects a trailing space after "No.", but the attribute value ends in the issue number (or nothing), so it never strips the empty number, and the book title can end in "No." with no number.  
  `exKindle(l,b.dataset.wekd.replace(/, No\. $/,''))},true);`
