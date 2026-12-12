# A second look at the app change

Read Dec 12, 11:55 AM Pacific, against `origin/main` (9,112 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The Undo copy is JSON.stringify(S), which holds the four big library parts only if they are loaded. Restoring it later with libDrop() and no _split flag will not bring back saved/hl/read/hist stored under separate keys. The undo of a backup restore loses data.  
  `localStorage.setItem('folio-prev',JSON.stringify(S));localStorage.setItem('folio-undo','1');kept=true`
