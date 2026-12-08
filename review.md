# A second look at the app change

Read Dec 7, 6:29 PM Pacific, against `origin/main` (4,075 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Hiding any link tagged utm_medium=display or banner or utm_source=...ads can remove legitimate article links whose publishers use such tracking tags, so real stories may disappear.  
  `/[?&]utm_medium=(paid|cpc|display|banner|ads?)\b|[?&]utm_source=[\w-]*ads\b/i.test(e.getAttribute('href')||'')`
- **Likely wrong:** The bare word 'leaderboard' matches any image or link URL containing it, such as sports leaderboards, so real content gets treated as ads.  
  `[-_](728x90|970x90|970x250|320x50|320x100|468x60|160x600|300x600)\b|leaderboard)/i;`
- **Likely wrong:** If the device was already offline when the app started, or the offline event never fired, OFF0 is 0 and out is 0, so a real outage never triggers a refresh; the out<3e4 check then blocks every online refresh.  
  `const out=OFF0?Date.now()-OFF0:0;OFF0=0;`
