# A second look at the app change

Read Dec 13, 11:39 PM Pacific, against `origin/main` (2,724 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The deferred render re-enters this same check and can be deferred again while the chips keep being touched, and it happens before render.t is set, so the redraw can be starved or loop.  
  `if(S.sel===_lastSel&&Date.now()-CHS<1200&&Date.now()-UACT>800){clearTimeout(render.cw);render.cw=setTimeout(render,1300);return}`
