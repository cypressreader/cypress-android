# A second look at the app change

Read Dec 7, 12:31 AM Pacific, against `origin/main` (5,720 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** `chg` is not shown as defined in this function and likely a misspelled/undefined name; it would throw a ReferenceError when switching pages.  
  `if(chg)document.querySelectorAll('#setpane .spage.smon').forEach(g=>{g.classList.remove('smon');g.querySelector(':scope>.smore').open=false});`
