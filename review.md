# A second look at the app change

Read Dec 31, 1:28 PM Pacific, against `origin/main` (147,760 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The More actions button lost aria-expanded and aria-controls, but it still toggles the actions menu, so its state is no longer exposed to assistive tech.  
  `aria-haspopup="dialog"><svg`
- **Likely wrong:** WEIN may be null when weInSet(d) did not create it, so setting WEIN.no throws inside the callback. The catch handler then also sets WEIN.no on a null WEIN and throws again.  
  `if(!d)weEdition().then(x=>{if(!x)WEIN.no=1;else if(!WEIN.L.length)weInSet(x)}).catch(()=>{WEIN.no=1})}`
- **Likely wrong:** TPEND is assigned before its `let` declaration, which appears later in the file. If this code runs before the declaration is evaluated, it throws a ReferenceError (temporal dead zone).  
  `{const o=RDANC;rdAnchorSave();TOPIC={w,sel:S.sel,y:($('main')||{}).scrollTop||0,an:RDANC};RDANC=o}TPEND=null;`
