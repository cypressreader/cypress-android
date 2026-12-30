# A second look at the app change

Read Dec 30, 1:08 PM Pacific, against `origin/main` (122,792 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Picking any other theme clears hc but not hcWas, so a later High contrast toggle restores a stale theme instead of the one the reader chose.  
  `if(S.theme!=='eink')S.hc=false;applyTheme.did=0;`
