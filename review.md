# A second look at the app change

Read Dec 30, 5:13 PM Pacific, against `origin/main` (192,577 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The attribute selector `[data-foliol]` is a typo for `data-folio`, so the folio label's ::before rule never matches.  
  `html:is([data-theme=halcyon],[data-theme=halcyond]) body #rd#rd#rd#rd:not(.vert) .book[data-foliol]::before,`
- **Likely wrong:** The note is `hidden` and nothing visible in this change unhides it, so readers never see the translation disclaimer that used to be shown.  
  `<p class="sft" id="fstrn" hidden>Headlines and stories are translated on your phone.`
