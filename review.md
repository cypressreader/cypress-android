# A second look at the app change

Read Dec 11, 2:34 AM Pacific, against `origin/main` (14,817 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** q may be null (the card code checks for a null quote), so reading q.real here throws a TypeError when no quote exists.  
  `if(!q.real){const t='<b class="dpq-t">${esc(a.title)}</b>';return '<div class="dpq dpq-s">`
- **Likely wrong:** If the cleaned caption is empty, c[0] is undefined and toUpperCase throws; the regex also strips legitimate captions containing a colon.  
  `c[0].toUpperCase()+c.slice(1))+'</span>'};function`
