# A second look at the app change

Read Dec 25, 5:39 AM Pacific, against `origin/main` (205,053 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** __CYB is set to an empty string, so the spare-page fallback never activates and the whole mechanism is dead code.  
  `window.__CYB='';window.__cyBad=function(){if(!window.__CYB||window.__cyCounted)return;`
- **Likely wrong:** A folder is auto-created and assigned for every YouTube feed even when the reader explicitly chose no folder, overriding their choice.  
  `if(!f.folder&&/youtube\.com\/feeds\//.test(url)){let vf=S.folders.find(o=>/^videos?$/i.test(o.name));`
