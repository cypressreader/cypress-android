# A second look at the app change

Read Dec 11, 3:20 PM Pacific, against `origin/main` (9,612 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Each 3-second tick after 15s without progress restarts a preload pass without resetting w.at, so it can launch repeated overlapping passes.  
  `if(left&&WE.on===false&&dpOk(1)&&S.sel==='we'&&Date.now()-w.at>15000)wePreload();`
