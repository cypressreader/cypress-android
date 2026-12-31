# A second look at the app change

Read Dec 31, 10:44 AM Pacific, against `origin/main` (104,470 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If `a.date` is missing or invalid, `now-a.date` is NaN, so `Math.max(0,NaN)` is NaN and the score becomes NaN, which breaks sorting.  
  `const wdMul=(a,now)=>{const q=wdOf(a);if(!q)return 1;const g=Math.max(0,now-a.date)/36e5;`
- **Likely wrong:** If the model has no entry for the empty key `b` is undefined and `b.map` throws; `q.length` of 0 also gives k=Infinity.  
  `const b=WDM.get(''),r=b.map(v=>v/20),k=1/Math.sqrt(q.length);`
