# A second look at the app change

Read Dec 12, 1:45 PM Pacific, against `origin/main` (14,265 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The restore-Undo copy now stores only JSON.stringify(S), but when Undo runs, libDrop deletes the split keys and the old 'folio' text is restored without the four big parts (saved, hl, read, hist), so those parts are lost.  
  `localStorage.setItem('folio-prev',JSON.stringify(S));localStorage.setItem('folio-undo','1');kept=true`
- **Likely wrong:** lf is replaced by a plain object with only length, so any later use of lf as a string (e.g. lf.slice or JSON.parse) will fail.  
  `lf={length:LIBSZ||(localStorage.getItem('folio')||'').length};let`
