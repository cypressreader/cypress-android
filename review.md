# A second look at the app change

Read Dec 7, 8:01 AM Pacific, against `origin/main` (12,664 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** `chg` is not defined anywhere in the shown code, and `.smore` can be null if a page with smon has none, which would throw an error when switching pages.  
  `if(chg)document.querySelectorAll('#setpane .spage.smon').forEach(g=>{g.classList.remove('smon');g.querySelector(':scope>.smore').open=false});`
- **Likely wrong:** A `const` declaration is placed in an else-if branch before a template string. If the preceding statement is an `else body=` without braces, this is a syntax error.  
  `const own=OB.own||OB.rerun||OB.topics.size;
  body='<h2>Pick`
- **Likely wrong:** With Data Saver off, the first forty images get `loading="eager"`, which makes 40 pictures load at start-up. This is heavy on start-up, and the intent was prefetching ahead rather than eager loading.  
  `loading="${i<(DEV.dataSaver?2:40)/* the first forty pictures are fetched with the page:`
