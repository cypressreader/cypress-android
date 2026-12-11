# A second look at the app change

Read Dec 11, 2:40 PM Pacific, against `origin/main` (3,638 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Re-running wePreload every tick after 15s without resetting w.at can start repeated passes every 3 seconds and the guard depends on WE.on being strictly false (undefined skips the retry).  
  `if(left&&WE.on===false&&dpOk(1)&&S.sel==='we'&&Date.now()-w.at>15000)wePreload();`
