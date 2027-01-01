# A second look at the app change

Read Jan 1, 2:28 PM Pacific, against `origin/main` (56,293 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Syntax is wrong: a semicolon stands between the two delete statements, so the first 'delete f.dataset.fit' is missing its closing and 'f.dataset.fit;' deletes nothing; the fit attribute is never cleared.  
  `f.dataset.fit;delete f.dataset.op});`
- **Likely wrong:** Uses :has(), which the app's rules forbid in story-page CSS; this rule styles the story-page text sheet.  
  `body:has(#tmini:not([hidden])) #aapop#aapop{bottom:66px;border-radius:20px;border-bottom:1px solid var(--ln)}`
