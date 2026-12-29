# A second look at the app change

Read Dec 29, 3:47 PM Pacific, against `origin/main` (19,846 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If the fetch failed earlier, the error message is longer than 99 characters so it is never retried and stays shown forever.  
  `if(p.textContent.length>99)return;p.textContent='Loading…'`
- **Likely wrong:** The weight range 200-900 is declared for a file named 400 (static weight), so the variable range is claimed for a file that is not variable, giving faux weights; the 600 face is also dropped.  
  `4';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/SourceSerif4-normal-400-latin-ext.woff2)`
