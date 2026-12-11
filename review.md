# A second look at the app change

Read Dec 11, 5:15 AM Pacific, against `origin/main` (17,368 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** q can be null when no quote text is found, so reading q.real throws a TypeError, while the older code on the following line guarded for that case.  
  `if(!q.real){const t='<b class="dpq-t">${esc(a.title)}</b>';return '<div class="dpq dpq-s">`
- **Likely wrong:** If the caption regex leaves an empty string (e.g. cap is whitespace) c[0] is undefined and toUpperCase throws, breaking the figure rendering.  
  `c[0].toUpperCase()+c.slice(1)`
- **Likely wrong:** If ago() already returns a string ending in 'ago' (e.g. 'just now' or '5 min ago'), this produces 'ago ago' or 'just now ago'.  
  `ago(d)+' ago'/* type review 11, Dec 2026: beside '2-min read', a bare '1 min' read as a length too */`
