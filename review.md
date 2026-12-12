# A second look at the app change

Read Dec 12, 11:25 AM Pacific, against `origin/main` (4,488 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The backup copy is made from S, which no longer holds a correct library once libJoin removed _split. It also never calls libDrop first, so the undo path after reload may combine it with stale split parts, and the removed code had a different restore path.  
  `localStorage.setItem('folio-prev',JSON.stringify(S));localStorage.setItem('folio-undo','1');kept=true`
- **Likely wrong:** If _split is set but an individual key is missing, the part is skipped and S[k] stays undefined; the condition also drops split data for an older library that still has the parts inline. Library parts can be lost.  
  `if(v===null||!(sp||S[k]===undefined))continue;`
- **Likely wrong:** The replacement object only has length, but later code that used lf as a string (for example slicing or parsing) will break. When LIBSZ is 0 the size ignores the split parts.  
  `lf={length:LIBSZ||(localStorage.getItem('folio')||'').length};let`
