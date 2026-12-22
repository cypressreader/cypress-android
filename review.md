# A second look at the app change

Read Dec 22, 2:07 PM Pacific, against `origin/main` (3,558 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** a.effect can be null for some animations (e.g. CSS transitions or animations whose effect was cleared), so reading getTiming() would throw a TypeError.  
  `const A=d.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===1);A.forEach(a=>a.pause());`
