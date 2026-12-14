# A second look at the app change

Read Dec 13, 6:46 PM Pacific, against `origin/main` (51,764 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** This closes a block with an extra `}` after the preceding `{const o=...` block, which was already closed by the original `}` and risks a syntax error.  
  `const t0=Date.now()-(o&&o.length?0:432e5);got.forEach((a,i)=>{if(!a.date){const p=o&&o.find(x=>x.link===a.link);a.date=p&&p.date?p.date:t0-i*6e4}})}`
