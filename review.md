# A second look at the app change

Read Dec 13, 11:42 PM Pacific, against `origin/main` (3,378 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** This hides the last two children of the date line, which may remove the date itself rather than only the issue number, so the date line can lose real content.  
  `.we .we-cv.we-np .we-dl>:nth-last-child(-n+2){display:none}`
