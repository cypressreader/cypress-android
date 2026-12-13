# A second look at the app change

Read Dec 13, 11:46 AM Pacific, against `origin/main` (12,398 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** cvSqP can be true only when fph exists, but the cover photo URL elsewhere is read from other fields (e.g. cvU, lead.l); fph.url may be undefined, so the blur background would load "undefined".  
  `cvSqP?cvBz(fph.url):''}${FO}</section>']).concat([`
- **Likely wrong:** The template literal expression closes with a stray quote/brace structure: the inserted ternary with string concatenation inside `${cvf?' ...':''}` leaves the original `${...` opening handled incorrectly, breaking the class string.  
  `we-fr we-np'+(cvSqP?' we-sq':'')+(String(lead.h||lead.t||'').length>44?' we-l1':''):''}`
