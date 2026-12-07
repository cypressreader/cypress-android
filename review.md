# A second look at the app change

Read Dec 7, 7:51 AM Pacific, against `origin/main` (12,105 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Uses :has() in settings page CSS; the rule says :has() must not be used (and the other :has() rules in this change share the issue).  
  `#set .spage .sgw:not(:has(.sbox>:not([hidden]))){display:none}`
- **Likely wrong:** `chg` is not shown to be defined here, and querySelector(':scope>.smore') could be null for a page flagged smon, which would throw.  
  `if(chg)document.querySelectorAll('#setpane .spage.smon').forEach(g=>{g.classList.remove('smon');g.querySelector(':scope>.smore').open=false});`
- **Likely wrong:** A `const` declaration is placed in the middle of an if/else-if chain of statements (`else body=` branch structure), which is a syntax problem if it sits between an if and its else.  
  `const own=OB.own||OB.rerun||OB.topics.size;
  body='<h2>Pick`
- **Likely wrong:** Operator precedence: `i<(...)||!EIO&&i<6?'eager':'lazy'` now makes the first forty images eager, which is heavy on start-up and contradicts the 'nothing heavy on start-up' rule.  
  `loading="${i<(DEV.dataSaver?2:40)/* the first forty pictures are fetched with the page`
