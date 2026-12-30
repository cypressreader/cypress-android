# A second look at the app change

Read Dec 29, 11:38 PM Pacific, against `origin/main` (70,889 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If the Daily has no cover image, m is null and the function returns early without running the rest of the theming code for the Daily.  
  `if(S.sel==='today'){const m=g.querySelector('.dcov img'),u=m&&m.getAttribute('src')`
- **Likely wrong:** SENT is declared with const after earlier code that uses it in the same script scope; if that code runs before the declaration is evaluated, it throws a temporal-dead-zone error.  
  `const SENT=t=>t.split(' ').length>4&&/[.!?\u2026]["'\u201d\u2019)]*$/.test(t);`
