# A second look at the app change

Read Dec 29, 5:28 PM Pacific, against `origin/main` (56,269 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** With more than one query word the minimum match count is now 2, but for a 2-word query the fallback condition still allows it; fine, yet for QW.re.length>1 results require at least two words which equals every word, making the 'most of them' fallback pointless.  
  `nd=Math.max(2,Math.ceil(QW.re.length/2));cur=qAll.map`
- **Likely wrong:** Operator precedence is fine, but a topic with many stories is now labeled 'Developing' without the six-hour freshness check the comment says is required.  
  `if(e.n>=8&&e.f.size>=3||liv.some(x=>String(x.title||'').toLowerCase().includes(q)))e.dev=1`
