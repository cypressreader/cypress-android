# A second look at the app change

Read Dec 11, 11:51 AM Pacific, against `origin/main` (8,000 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If S.wefs is a value not in the list, indexOf returns -1 and the step computes from the wrong position, and d may arrive as a string-derived number that is not clamped to ±1.  
  `o=[3,0,1,2],i=Math.max(0,Math.min(3,o.indexOf(S.wefs|0)+d))`
- **Likely wrong:** The handler branch is left as an empty block with a comment, so the Aa button's click does nothing here and relies on another handler that may not run for this button.  
  `if(b.hasAttribute('data-wefs')){/* design review 13: "Aa" opens`
