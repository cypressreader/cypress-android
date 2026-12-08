# A second look at the app change

Read Dec 7, 6:27 PM Pacific, against `origin/main` (3,527 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If the app starts offline or the 'offline' event never fires before 'online', out stays 0 and the reconnect refresh is always suppressed, so a real outage is never recovered by this path.  
  `const out=OFF0?Date.now()-OFF0:0;OFF0=0;`
- **Likely wrong:** The bare word 'leaderboard' matches any image URL containing it, such as sports leaderboard story images, and treats them as ads, so legitimate pictures get dropped.  
  `|leaderboard)/i;/* David 8 Dec (Valley News avocado banner)`
