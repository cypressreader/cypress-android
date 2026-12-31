# A second look at the app change

Read Dec 30, 8:41 PM Pacific, against `origin/main` (261,608 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The edSay function assigns `T=new Set(...)` without a declaration (`const W=...;T=new Set`), creating an implicit global, which throws a ReferenceError in strict mode.  
  `edNum=memoItem(a=>{
 if(graveItem(a)||noCover(a)||sportItem(a)||a.yt||a.audio||rtlT(a.title)`
- **Likely wrong:** The selector uses the attribute name `data-foliol`, which looks like a typo for `data-folio` (the paired ::after rule uses `data-folio`), so the folio rule never matches on ::before.  
  `html:is([data-theme=halcyon],[data-theme=halcyond]) body #rd#rd#rd#rd:not(.vert) .book[data-foliol]::before`
