# A second look at the app change

Read Jan 1, 10:49 PM Pacific, against `origin/main` (30,097 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The toggle state is meant to use aria-pressed in this app, but this code sets aria-checked on the switch.  
  `b.setAttribute('aria-checked',String(on));if(k==='sep')b.hidden=/^(dynamic|eink)/.test(S.theme)`
