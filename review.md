# A second look at the app change

Read Dec 30, 4:24 PM Pacific, against `origin/main` (184,760 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The selector says data-foliol, a misspelling of data-folio (the ::after selector next to it uses data-folio), so the page-number styling never applies to the ::before folio.  
  `body #rd#rd#rd#rd:not(.vert) .book[data-foliol]::before,`
