# A second look at the app change

Read Dec 11, 1:20 PM Pacific, against `origin/main` (15,551 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** This expression is concatenated inside a template literal's string using d.brief, which may not be an array when the briefing button is absent, and it sits in a conditional string where d.brief can be undefined, raising a TypeError.  
  `One line on each top story, about '+Math.max(1,Math.round(d.brief.map(x=>String(x&&x.say||'')).join(' ').split(/\s+/).length/150))+' min</small>`
