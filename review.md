# A second look at the app change

Read Dec 9, 4:26 PM Pacific, against `origin/main` (2,694 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Each story pushes two entries into the same shared buffer, so the 8-entry cap holds only about four stories and the heading 'last N' misreports how many stories were opened.  
  `WEOL.push('  own copies: '+(said.join(', ')||'none answered in 12 s'));if(WEOL.length>8)WEOL.shift()`
