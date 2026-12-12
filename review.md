# A second look at the app change

Read Dec 12, 1:51 PM Pacific, against `origin/main` (14,997 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The backup-restore Undo copy is now JSON.stringify(S), but the restored Undo runs libDrop() and writes only that single blob; this works only if S still holds the four split parts, and any part not loaded is lost.  
  `localStorage.setItem('folio-prev',JSON.stringify(S));localStorage.setItem('folio-undo','1');kept=true`
