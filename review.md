# A second look at the app change

Read Dec 11, 2:21 AM Pacific, against `origin/main` (9,413 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** q may be null (nrQuoteText can return null elsewhere in this change), so reading q.real throws a script error.  
  `if(!q.real){const t='<b class="dpq-t">${esc(a.title)}</b>';`
- **Likely wrong:** The relative-time string is now built as ago(d)+' ago', so if ago() already returns text such as '5m ago' the reader sees a doubled 'ago ago'.  
  `ago(d)+' ago'/* type review 11, Dec 2026: beside '2-min read', a bare '1 min' read as a length too */;const`
