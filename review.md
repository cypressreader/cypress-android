# A second look at the app change

Read Dec 12, 1:25 PM Pacific, against `origin/main` (12,296 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** folio-prev now holds the in-memory library, whose saved, hl, read and hist parts are stored in separate keys and marked _split. After libDrop, undoing the restore reloads with those parts gone, so the previous library comes back without its saved stories.  
  `localStorage.setItem('folio-prev',JSON.stringify(S));localStorage.setItem('folio-undo','1');kept=true`
- **Will break:** The previous library is restored after the separate folio:saved, hl, read and hist keys are dropped. If prev is a full copy with _split set, libJoin finds no parts, so saved stories and history are lost on undo.  
  `libDrop();localStorage.setItem('folio',prev);localStorage.removeItem('folio-prev')`
