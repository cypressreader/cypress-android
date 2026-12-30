# A second look at the app change

Read Dec 29, 11:25 PM Pacific, against `origin/main` (69,864 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Picking any non-e-ink theme forces high contrast off, so a reader who turned on high contrast loses it silently, and hcWas is not cleared.  
  `if(S.theme!=='eink')S.hc=false;applyTheme.did=0;`
