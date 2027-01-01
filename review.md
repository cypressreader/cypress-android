# A second look at the app change

Read Jan 1, 7:37 AM Pacific, against `origin/main` (32,060 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** Story-page CSS uses :has(), which the app's rules forbid.  
  `.cols .note:not([data-wd],:has(.ngone)) .lnk[data-web]{display:block;width:fit-content;margin:8px 0 0}`
- **Likely wrong:** The attribute name 'data-foliol' looks misspelled (the rule above uses data-folio), so this selector never matches.  
  `html[data-ed] body #rd#rd:not(.vert):not(.focus) .book[data-foliol]::before{opacity:1!important}`
- **Likely wrong:** A button is placed inside a <details> that previously showed the logged reasons; the log text (LG) is no longer displayed, and the fixed message is shown even when the failure was for another reason.  
  `The site did not let the app read this page. <button type="button" class="lnk" data-diag="1">Copy details</button>`
