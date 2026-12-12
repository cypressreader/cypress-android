# A second look at the app change

Read Dec 12, 1:31 PM Pacific, against `origin/main` (13,166 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The backup used to be a copy of the stored text, and the undo restores it with setItem('folio',prev). Now it is JSON.stringify(S), which still includes saved, hl, read and hist. After the undo, libJoin may overwrite or mix these with stale split keys, so the restored library can be wrong.  
  `kept=false;try{flushSave();localStorage.setItem('folio-prev',JSON.stringify(S));localStorage.setItem('folio-undo','1');kept=true}`
- **Likely wrong:** With min and max both 11px the clamp always returns 11px, so the font scale and container width are ignored. The text cannot scale with the reader's setting.  
  `clamp(11px,calc(2.1cqw*var(--wfs,1)),11px)/1`
- **Likely wrong:** While the toast holds focus, go() re-arms itself every ms. This is intended, but the focusout handler also sets its own timer and calls toast.q.shift() directly instead of next(). Two paths can both dismiss the toast and advance the queue, which can skip or double-show queued messages.  
  `if(t.contains(document.activeElement)){go();return}t.className='';next()},ms)};go();`
