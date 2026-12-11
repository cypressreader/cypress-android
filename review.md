# A second look at the app change

Read Dec 11, 2:50 AM Pacific, against `origin/main` (14,847 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** q can be null (nrQuoteText may return null, as the other call site guards with q?), so reading q.real throws a TypeError.  
  `if(!q.real){const t='<b class="dpq-t">${esc(a.title)}</b>';return`
- **Likely wrong:** If ago(d) already returns text ending in 'ago' (or a non-minutes form), this produces 'ago ago'.  
  `ago(d)+' ago'/* type review 11, Dec 2026: beside '2-min read', a bare '1 min' read as a length too */;const`
- **Likely wrong:** After the regex strip c can still be non-empty, but if o.cap is whitespace-only or the replacement yields an empty string, c[0] is undefined and toUpperCase throws.  
  `c[0].toUpperCase()+c.slice(1)`
