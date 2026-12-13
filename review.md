# A second look at the app change

Read Dec 13, 1:45 AM Pacific, against `origin/main` (1,885 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The computed margin can be negative or NaN when the padding string is empty or non-numeric, producing an invalid or overlapping margin on the drop cap.  
  `c.style.marginRight=(air-(m.width-m.actualBoundingBoxRight)-parseFloat(cs.paddingRight||0)).toFixed(1)+'px'`
