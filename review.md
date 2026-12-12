# A second look at the app change

Read Dec 12, 11:12 AM Pacific, against `origin/main` (2,877 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** libDrop removes the split keys before the setItem of prev, and if that setItem fails the user has lost their saved, highlight, read and history data with no way to recover it.  
  `restored',()=>{try{freezeApp();libDrop();localStorage.setItem('folio',prev);localStorage.removeItem('folio-prev')}catch(err){FROZEN=false;toast('There`
- **Will break:** libDrop deletes the four library parts before the restored library is written. If the write fails with a quota error, the current library parts are already gone and the folio-prev copy is then removed, so the user loses everything.  
  `try{libDrop();localStorage.setItem('folio',j)}catch(e1){/*`
- **Likely wrong:** The old code held the library text in lf, and code that follows may use lf as a string (for example lf.slice). A bare {length} object would break that use.  
  `lf={length:LIBSZ||(localStorage.getItem('folio')||'').length};let`
