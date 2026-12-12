# A second look at the app change

Read Dec 12, 2:03 PM Pacific, against `origin/main` (16,187 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The undo copy is now the library JSON.stringify(S) with its own `_split` marker removed and no folio:* parts. When Undo later writes it back after libDrop(), libJoin sees no parts and may lose them, and the saved/hl/read/hist data is also dropped.  
  `localStorage.setItem('folio-prev',JSON.stringify(S));localStorage.setItem('folio-undo','1');kept=true`
