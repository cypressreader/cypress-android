# A second look at the app change

Read Dec 25, 10:23 AM Pacific, against `origin/main` (408,643 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** __CYB is set to an empty string, so the spare-page guard never activates and the crash counter never counts anything.  
  `window.__CYB='';window.__cyBad=function(){if(!window.__CYB||window.__cyCounted)return;`
