# A second look at the app change

Read Dec 30, 10:16 PM Pacific, against `origin/main` (283,083 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Attribute selector `data-foliol` is a typo for `data-folio`, so the folio style never applies to the ::before page number.  
  `html:is([data-theme=halcyon],[data-theme=halcyond]) body #rd#rd#rd#rd:not(.vert) .book[data-foliol]::before`
- **Likely wrong:** If `S.sk` is undefined or the topic has an empty words array, this throws or passes undefined as the query.  
  `if(!q&&S.sel.startsWith('k:')&&cur.length<6){const k=S.sk.find(x=>'k:'+x.id===S.sel),l=k&&k.words&&siteList(k.words[0],0);`
