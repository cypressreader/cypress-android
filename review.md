# A second look at the app change

Read Dec 12, 2:17 PM Pacific, against `origin/main` (18,088 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** libJoin runs at load as soon as the code is defined, but at that point S may not be assigned yet (the bad-library line that sets S comes after), so split parts may never be joined; also the _split flag is deleted so a later save may treat old data inconsistently.  
  `function libJoin(){if(!S||typeof S!=='object')return;const sp=S._split;delete S._split;for(const k of LIBK){`
