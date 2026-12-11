# A second look at the app change

Read Dec 11, 2:16 AM Pacific, against `origin/main` (7,246 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** ago(d) probably already returns a full string such as '5m ago', so appending ' ago' would show 'ago ago' in the age text.  
  `ago(d)+' ago'/* type review 11, Dec 2026: beside '2-min read', a bare '1 min' read as a length too */;const`
