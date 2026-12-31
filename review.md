# A second look at the app change

Read Dec 30, 6:09 PM Pacific, against `origin/main` (219,918 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** `T` is assigned without a declaration, so under strict mode this throws a ReferenceError and the quote finder breaks. If the script is not strict, it silently creates a global.  
  `W=new Set([...sigW(a.title),...sigW(String(a.summary||'').replace(/<[^>]*>/g,' '))]);T=new Set(sigW(a.title));if(P.length<4)return null;`
- **Likely wrong:** The attribute selector `[data-foliol]` is a typo for `data-folio`, so the page-number styling never applies to the ::before half.  
  `body #rd#rd#rd#rd:not(.vert) .book[data-foliol]::before,html:is([data-theme=halcyon],[data-theme=halcyond])`
