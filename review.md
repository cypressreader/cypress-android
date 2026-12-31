# A second look at the app change

Read Dec 31, 1:02 PM Pacific, against `origin/main` (128,533 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** --dh, --ds and --dt are only set once dynIssue runs; until then the hsl() values are invalid and the Daily's colors, text and backgrounds fall back to unset/transparent.  
  `html[data-ed][data-theme=dynamic]{--dq:calc(var(--ds)*.45);--c1:hsl(var(--dh) 60% 99.2%)`
- **Likely wrong:** If the photo has no measured liveliest color (o.lc missing), nothing is ever applied and the page keeps the previous page's color forever.  
  `if(!o||!o.lc||dynLive.k!==k)return;const v=dynRead(o.lc);DYNH.set(k,v);if(day){S.dynh=v;saveSoon()}`
