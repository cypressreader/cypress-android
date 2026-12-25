# A second look at the app change

Read Dec 25, 12:21 AM Pacific, against `origin/main` (16,671 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When nothing fits the chosen time, it falls back to the shortest story, which still exceeds the length the reader picked.  
  `links=o.length?o:links.length?[links.reduce((p,x)=>lsnMin.sec([x])<lsnMin.sec([p])?x:p)]:[]}const`
- **Likely wrong:** The `.replace(...)` after the comment is chained on a value that may be an empty string, but more importantly `n` is no longer defined with const before use if quoteBy returns null, so .replace on null throws.  
  `if(n&&!/[’']s$|\.\s|\s[A-Z]$|^[A-Z]{2,6}$|`
