# A second look at the app change

Read Dec 30, 9:12 PM Pacific, against `origin/main` (275,553 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** `T` is assigned without a declaration (the previous statement ends a `const` list with a semicolon), creating an implicit global and throwing in strict mode.  
  `T=new Set(sigW(a.title));if(P.length<4)return null;`
- **Likely wrong:** The attribute selector `[data-foliol]` is a typo for `data-folio`, so the page-number style never applies to the ::before element.  
  `html:is([data-theme=halcyon],[data-theme=halcyond]) body #rd#rd#rd#rd:not(.vert) .book[data-foliol]::before`
- **Likely wrong:** `dt` is `mv&&m.querySelector(...)` and may be false or null; `clr(dt)` is called with a falsy value, which will throw if `clr` does not guard against it.  
  `if(TP<=0||TP>=1){if(tp)tp.classList.toggle('keep',dkeep(m));clr(tb);clr(tp);clr(dt);`
