# A second look at the app change

Read Dec 25, 2:46 AM Pacific, against `origin/main` (36,330 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If `extra` is declared with const, assigning to it throws a TypeError. Even if it is a let, the line wipes `extra` for every @handle search, so the other results are lost.  
  `const at=(String(q||'').match(/^@([\w-]{2,})$/)||[])[1];if(at){if(!list.length)extra='';extra='';}`
