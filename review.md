# A second look at the app change

Read Dec 11, 3:50 AM Pacific, against `origin/main` (17,347 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** q may be null (nrQuoteText can return null), so reading q.real throws and breaks the card list.  
  `if(!q.real){const t='<b class="dpq-t">${esc(a.title)}</b>'`
- **Likely wrong:** This syntax is invalid: a comment cannot sit between the expression and the semicolon inside an if-return statement like this, but more importantly `return\nago(d)+' ago'` parses fine only if on one line; the real problem is that ago(d) likely already returns a string ending in 'ago', producing 'ago  
  `ago(d)+' ago'/* type review 11, Dec 2026: beside '2-min read', a bare '1 min' read as a length too */;const`
- **Likely wrong:** acGet may return an object or other non-string, so calling .replace on it can throw inside the promise callback.  
  `if(!o||(acGet(a.link)||'').replace(/<[^>]+>/g,'').length>=(o.textContent||'').length)return;`
